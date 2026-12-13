import React from "react";
import { formatDate } from "@/shared/lib/format.js";
import { StatusBadge } from "@/shared/ui/Badge.jsx";
import { ChromeAccessory, useChromeTitleValue } from "@/shared/layout/ChromeTitle.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { Link } from "@/shared/router/index.js";
import { ArrowLeftIcon } from "@/shared/ui/icons.jsx";

/**
 * 底稿页头已并入顶栏（标题右侧配件区）：返回钮 + 公司元信息 + 状态事实 + 授权钮同行，
 * 页面正文直接从步骤条开始，不再多占一条横幅。窄屏按 redesign 规则逐级隐藏元信息/计数，
 * 返回钮在手机端只留箭头（无障碍名仍为「返回客户档案」）。
 */
export function CaseHeader({ data, adminAction = null }) {
  const { t } = useI18n();
  useChromeTitleValue(data.customer.name);

  return (
    <ChromeAccessory>
      <div className="case-chrome-cluster">
        <Link
          className="case-back"
          to="/"
          aria-label={t("route.back_customers")}
        >
          <ArrowLeftIcon />
          <span className="case-back-text">{t("route.back_customers")}</span>
        </Link>
        <p className="case-page-meta muted case-chrome-meta">
          {data.fields.company || t("case.unnamed_company")}
          {" · "}
          {t("case.created_at", { date: formatDate(data.customer.created) })}
        </p>
        <div className="case-facts case-chrome-facts">
          <StatusBadge tone={data.busy ? "amber" : "default"}>
            {data.busy
              ? t("case.busy")
              : data.submitted_current
                ? t("case.submitted")
                : t("case.needs_check")}
          </StatusBadge>
          <span>{t("case.docs_stat", { n: data.docs.length })}</span>
          <span>{t("case.tx_stat", { n: data.row_count })}</span>
        </div>
        {adminAction}
      </div>
    </ChromeAccessory>
  );
}
