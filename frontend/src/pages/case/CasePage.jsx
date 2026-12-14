import React, { useMemo, useState } from "react";
import { useSearchParams } from "@/shared/router/index.js";
import { Loading } from "@/shared/ui/Loading.jsx";
import { CASE_STEPS } from "@/features/case/constants.js";
import { isInsufficientPointsError } from "@/shared/lib/billing.js";
import { RechargeTipDialog } from "@/features/profile/index.js";
import {
  CaseHeader,
  CaseSteps,
  OwnershipStep,
  ReportStep,
  ReviewStep,
  TaskList,
  UploadStep,
  uploadParsed,
  useCaseData,
} from "@/features/case/index.js";
import { invalidateCase } from "@/app/queries/index.js";
import { useI18n } from "@/shared/i18n/index.jsx";

const VALID_STEPS = new Set(CASE_STEPS.map(([key]) => key));

export function CasePage({ cid, user }) {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStep = searchParams.get("step");
  const step = VALID_STEPS.has(requestedStep) ? requestedStep : "upload";
  const [period, setPeriod] = useState(null);
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(() => {
    const saved = Number(localStorage.getItem("ql.review.pageSize"));
    return [10, 20, 50].includes(saved) ? saved : 50;
  });

  function changePageSize(next) {
    setPageSize(next);
    try {
      localStorage.setItem("ql.review.pageSize", String(next));
    } catch {
      // 存储不可用时静默跳过，仅丢本次记忆
    }
    setPage(1);
  }
  // 解析是计费入口：积分不足时后端回 402，这里直接拉起「前往充值」，
  // 不用让用户看着一行报错自己找充值页。
  const [rechargeOpen, setRechargeOpen] = useState(false);

  function upload(form) {
    return mutate("upload", form).catch((requestError) => {
      if (isInsufficientPointsError(requestError)) setRechargeOpen(true);
      throw requestError;
    });
  }

  async function commitParsed(payload) {
    try {
      await uploadParsed(cid, payload);
      invalidateCase(cid);
      return load({ force: true });
    } catch (requestError) {
      if (isInsufficientPointsError(requestError)) setRechargeOpen(true);
      throw requestError;
    }
  }

  const range = useMemo(
    () => (period ? new URLSearchParams(period).toString() : ""),
    [period],
  );

  const { data, error, selected, setSelected, load, mutate } = useCaseData(cid, {
    range,
    view,
    query,
    page,
    pageSize,
  });

  if (!data) {
    return (
      <main>
        <Loading text={t("common.loading")} error={error} onRetry={load} />
      </main>
    );
  }

  const summary = data.summary;

  function changeStep(next) {
    const params = new URLSearchParams(searchParams);
    params.set("step", next);
    setSearchParams(params);
  }

  // 「对照原件」入口已下线（用户反馈该功能无用）。后端 /original/ 路由保留，
  // 需要时可直接按文档 id + 页码访问原页，不再从核对表格里进入。

  return (
    <main className="case-page">
      <CaseHeader
        data={data}
      />
      <CaseSteps step={step} onChange={changeStep} />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <TaskList
        data={data}
        onRetry={(jobId) => mutate(`retry/${jobId}`, {})}
        onCancel={(jobId) => mutate(`jobs/${jobId}/cancel`, {})}
      />

      {step === "upload" && (
        <UploadStep
          data={data}
          onUpload={upload}
          onCommitParsed={commitParsed}
          onReparsed={() => load({ force: true })}
          onNext={() => changeStep("ownership")}
        />
      )}
      {step === "ownership" && (
        <OwnershipStep
          data={data}
          onSave={(payload) => mutate("ownership", payload)}
          onNext={() => changeStep("review")}
        />
      )}
      {step === "review" && (
        <ReviewStep
          cid={cid}
          data={data}
          summary={summary}
          selected={selected}
          onSelectedChange={setSelected}
          view={view}
          onViewChange={setView}
          query={query}
          onQueryChange={setQuery}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          onPageSizeChange={changePageSize}
          onRangeChange={(next) => {
            setPage(1);
            setPeriod(next);
          }}
          onReview={(payload) => mutate("review", payload)}
          onAIAdopt={() => mutate("ai-adopt", {})}
          onAIRevoke={(ids) => mutate("ai-revoke", { ids })}
          onRulesSave={(rules) => mutate("rules", rules)}
          onCoverage={(payload) => mutate("coverage", payload)}
          onStepChange={changeStep}
          onRefresh={() => mutate("refresh", {})}
        />
      )}
      {step === "report" && (
        <ReportStep
          cid={cid}
          data={data}
          user={user}
          summary={summary}
          onGenerate={(payload) => mutate("report", payload)}
          onSubmit={() => mutate("submit", {})}
          onFormal={(payload) => mutate("report", payload)}
          onStepChange={changeStep}
        />
      )}
      {rechargeOpen && <RechargeTipDialog onClose={() => setRechargeOpen(false)} />}
    </main>
  );
}
