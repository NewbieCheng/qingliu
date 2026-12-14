import React, { useState } from "react";
import { Field, Form } from "@/shared/ui/Form.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { Modal } from "@/shared/ui/Modal.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { formatCents, formatDateTime } from "@/shared/lib/format.js";
import { SOURCES } from "@/shared/lib/constants.js";
import { DownloadIcon, EyeIcon } from "@/shared/ui/icons.jsx";
import { FoldPanel } from "@/shared/ui/FoldPanel.jsx";
import { downloadReport, previewReport } from "../../api.js";
import { useI18n } from "@/shared/i18n/index.jsx";

const DOWNLOADS = [
  ["report.pdf", "PDF"],
  ["summary.xlsx", "case.report.summary_excel"],
  ["detail.xlsx", "Line-by-line draft"],
  ["report.html", "Web snapshot"],
];

const VISIBLE_QUARTERS = 4;

/** 服务端问题串多为「原因：文件名」；拆开便于长文件名截断。 */
function splitProblem(problem) {
  const raw = String(problem || "").trim();
  if (!raw) return { reason: "", detail: "" };
  const sep = raw.includes("：") ? "：" : raw.includes(":") ? ":" : "";
  if (!sep) return { reason: raw, detail: "" };
  const at = raw.indexOf(sep);
  const reason = raw.slice(0, at).trim();
  const detail = raw.slice(at + sep.length).trim();
  return { reason: reason || raw, detail };
}

function ReportNumbers({ summary, t }) {
  const [showAllQuarters, setShowAllQuarters] = useState(false);
  const quarterEntries = Object.entries(summary.quarters);
  const visibleQuarters = showAllQuarters
    ? quarterEntries
    : quarterEntries.slice(0, VISIBLE_QUARTERS);
  return (
    <>
      <div className="grid2 report-numbers">
        <div>
          <span>{t("case.report.period_average")}</span>
          <strong>
            {formatCents(summary.average)} <small>{t("summary.yuan")}</small>
          </strong>
          <p>{t("case.report.average_months", { count: summary.month_count })}</p>
        </div>
        <div>
          <span>{t("case.report.complete_month_average")}</span>
          <strong>
            {formatCents(summary.complete_month_average)}{" "}
            <small>
              {summary.complete_month_average == null
                ? t("case.report.no_full_month")
                : t("summary.yuan")}
            </small>
          </strong>
          <p>
            {t("case.report.complete_months", {
              count: summary.complete_month_count,
            })}
          </p>
        </div>
      </div>
      <FoldPanel
        title={t("case.report.interest_panel_title")}
        className="report-interest"
        defaultOpen={false}
      >
        <table>
          <thead>
            <tr>
              <th>{t("case.report.month")}</th>
              <th>{t("case.report.total_inflow_yuan")}</th>
              <th>{t("case.report.tentative_business_yuan")}</th>
              <th>{t("case.report.pending_yuan")}</th>
            </tr>
          </thead>
          <tbody>
            {summary.monthly.map((month) => (
              <tr key={month.month}>
                <td>{month.month}</td>
                <td>{formatCents(month.income)}</td>
                <td>{formatCents(month.included)}</td>
                <td>{formatCents(month.pending)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {visibleQuarters.map(([quarter, interest]) => (
          <p key={quarter}>
            {t("case.report.quarter_interest", { quarter })}
            {interest == null
              ? t("case.report.interest_not_found")
              : t("case.report.interest_amount", {
                  amount: formatCents(interest),
                })}
          </p>
        ))}
        {quarterEntries.length > VISIBLE_QUARTERS ? (
          <Button
            variant="ghost"
            className="task-toggle"
            onClick={() => setShowAllQuarters((value) => !value)}
          >
            {showAllQuarters
              ? t("common.collapse")
              : t("case.report.show_quarters", {
                  count: quarterEntries.length,
                })}
          </Button>
        ) : null}
      </FoldPanel>
    </>
  );
}

function SubmitPanel({ data, user, onGenerate, onSubmit, onFormal, onStepChange, t }) {
  const blocked = data.problems.length > 0;
  const canSign = user.role !== "sales" && user.role !== "readonly";
  const readyHint = canSign
    ? data.submitted_current
      ? t("case.report.ready_to_sign")
      : t("case.report.ready_await_submit")
    : t("case.report.ready_for_review");

  return (
    <>
      {!blocked ? <p className="success report-ready">{readyHint}</p> : null}
      {blocked ? (
        <div className="notice report-notice" role="status">
          <div className="report-notice-head">
            <strong>{t("case.report.formal_incomplete")}</strong>
            <span className="report-notice-head-end">
              <span className="report-notice-count">
                {t("case.report.blockers_count", { count: data.problems.length })}
              </span>
              {onStepChange ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onStepChange("review")}
                >
                  {t("case.report.fix_in_review")}
                </Button>
              ) : null}
            </span>
          </div>
          <ul className="report-notice-list">
            {data.problems.map((problem, index) => {
              const { reason, detail } = splitProblem(problem);
              return (
                <li key={index} title={problem}>
                  <span className="report-notice-text">
                    <span className="report-notice-reason">{reason}</span>
                    {detail ? (
                      <span className="report-notice-detail">{detail}</span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      <div className={`report-submit-actions${canSign ? " is-secondary" : ""}`}>
        <Form success="" onSave={() => onGenerate({ stage: "draft" })}>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={data.busy || !data.source}
          >
            {t("case.report.generate_draft")}
          </Button>
        </Form>
        <Form success="" onSave={() => onSubmit({})}>
          <Button
            type="submit"
            variant={canSign ? "outline" : "primary"}
            size="sm"
            disabled={data.busy || blocked}
          >
            {t("case.report.submit_for_review")}
          </Button>
        </Form>
      </div>
      {canSign ? (
        <Form
          className="report-formal"
          onSave={(form) =>
            onFormal({
              stage: "formal",
              statement: form.get("statement"),
              attest: form.has("attest"),
            })
          }
        >
          <Field label={t("case.report.review_statement")}>
            <textarea
              name="statement"
              required
              rows={3}
              placeholder={t("case.report.review_statement_placeholder")}
            />
          </Field>
          <div className="form-footer">
            <label className="check">
              <input type="checkbox" name="attest" required />
              {t("case.report.formal_attestation")}
            </label>
            <div className="actions-end">
              <Button
                type="submit"
                size="sm"
                disabled={data.busy || !data.submitted_current || blocked}
              >
                {t("case.report.issue_formal_version")}
              </Button>
            </div>
          </div>
        </Form>
      ) : null}
    </>
  );
}

const VISIBLE_REPORTS = 3;

function ReportVersions({ cid, data, t }) {
  const [showAll, setShowAll] = useState(false);
  const [downloading, setDownloading] = useState("");
  const [preview, setPreview] = useState({ open: false, title: "", html: "" });
  const visible = showAll ? data.reports : data.reports.slice(0, VISIBLE_REPORTS);

  async function onDownload(report, file) {
    const key = `${report.id}/${file}`;
    setDownloading(key);
    try {
      await downloadReport(cid, report.id, file);
    } catch (error) {
      toast(error.message || t("api.download_failed"), "error");
    } finally {
      setDownloading("");
    }
  }

  async function onPreview(report) {
    setPreview({ open: true, title: "", html: "" });
    try {
      const html = await previewReport(cid, report.id);
      setPreview({
        open: true,
        title: t("case.report.web_snapshot_title", { date: formatDateTime(report.created) }),
        html,
      });
    } catch (error) {
      setPreview({ open: false, title: "", html: "" });
      toast(error.message || t("case.report.snapshot_load_failed"), "error");
    }
  }

  if (data.reports.length === 0) {
    return (
      <div className="report-versions-empty">
        <p className="muted">{t("case.report.saved_versions_empty")}</p>
      </div>
    );
  }

  return (
    <>
      {visible.map((report) => (
        <div className="report-item" key={report.id}>
          <div className="report-item-copy">
            <strong>
              {report.info.stage === "formal"
                ? t("case.report.formal_version")
                : t("case.report.draft_version")}
            </strong>
            <small className="block">
              {formatDateTime(report.created)} ·{" "}
              {SOURCES[report.info.source]
                ? t(SOURCES[report.info.source])
                : report.info.source}{" "}
              · {report.info.start} – {report.info.end}
              {report.info.revision !== data.customer.revision
                ? ` · ${t("case.report.data_updated")}`
                : ""}
            </small>
          </div>
          <div className="downloads">
            {DOWNLOADS.map(([file, label]) =>
              file === "report.html" ? (
                <Button
                  key={file}
                  variant="ghost"
                  className="download-btn"
                  onClick={() => void onPreview(report)}
                >
                  <EyeIcon size={13} />
                  {t("case.report.preview", { label: t(label) })}
                </Button>
              ) : (
                <Button
                  key={file}
                  variant="ghost"
                  className="download-btn"
                  disabled={downloading === `${report.id}/${file}`}
                  onClick={() => void onDownload(report, file)}
                >
                  <DownloadIcon size={13} />
                  {downloading === `${report.id}/${file}`
                    ? t("case.report.downloading")
                    : t(label)}
                </Button>
              ),
            )}
          </div>
        </div>
      ))}
      {data.reports.length > VISIBLE_REPORTS ? (
        <Button
          variant="ghost"
          className="task-toggle"
          onClick={() => setShowAll((value) => !value)}
        >
          {showAll
            ? t("common.collapse")
            : t("case.report.show_versions", {
                count: data.reports.length,
              })}
        </Button>
      ) : null}
      {preview.open ? (
        <Modal
          title={preview.title || "Web snapshot"}
          onClose={() => setPreview({ open: false, title: "", html: "" })}
        >
          {preview.html ? (
            <iframe
              className="preview-frame"
              title={preview.title}
              sandbox=""
              srcDoc={preview.html}
            />
          ) : (
            <p className="muted">{t("case.report.snapshot_loading")}</p>
          )}
        </Modal>
      ) : null}
    </>
  );
}

export function ReportStep({
  cid,
  data,
  user,
  summary,
  onGenerate,
  onSubmit,
  onFormal,
  onStepChange,
}) {
  const { t } = useI18n();
  const blocked = data.problems.length > 0;
  const canSign = user.role !== "sales" && user.role !== "readonly";
  // 有待处理项时默认停在复核与签发页签；无阻塞先看测算依据。
  const [tab, setTab] = useState(() => (blocked ? "submit" : "basis"));
  const tabs = [
    { id: "basis", label: t("case.report.calculation_basis") },
    {
      id: "submit",
      label: canSign
        ? t("case.report.sign_title")
        : t("case.report.submit_generate_title"),
      count: blocked ? data.problems.length : 0,
      warn: blocked,
      countLabel: blocked
        ? t("case.report.blockers_count", { count: data.problems.length })
        : "",
    },
    {
      id: "versions",
      label: t("case.report.saved_versions"),
      count: data.reports.length,
      countLabel: t("case.report.saved_versions"),
    },
  ];
  return (
    <section className="card report-panel">
      <div className="report-tabs" role="tablist" aria-label={t("case.report.panel_tabs")}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`report-tab${tab === item.id ? " is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            <span>{item.label}</span>
            {item.count ? (
              <span
                className={`report-tab-count${item.warn ? " is-warn" : ""}`}
                title={item.countLabel}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <div className="report-tab-body" role="tabpanel">
        {tab === "basis" ? <ReportNumbers summary={summary} t={t} /> : null}
        {tab === "submit" ? (
          <SubmitPanel
            data={data}
            user={user}
            onGenerate={onGenerate}
            onSubmit={onSubmit}
            onFormal={onFormal}
            onStepChange={onStepChange}
            t={t}
          />
        ) : null}
        {tab === "versions" ? <ReportVersions cid={cid} data={data} t={t} /> : null}
      </div>
    </section>
  );
}
