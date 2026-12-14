import React from "react";
import { ChromeAccessory, ChromeRight, useChromeTitleValue } from "@/shared/layout/ChromeTitle.jsx";
import { formatDate } from "@/shared/lib/format.js";
import { StatusBadge } from "@/shared/ui/Badge.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { Link } from "@/shared/router/index.js";
import { DoorOpenIcon } from "@/shared/ui/icons.jsx";

/**
 * 底稿页头并入顶栏：标题旁元信息（企业全称/创建日期/状态/资料与交易计数），
 * 返回钮 + 授权钮在顶栏右上角；页面正文直接从步骤条开始，不再多占一条横幅。
 * 窄屏返回钮只留箭头（无障碍名仍为「返回客户档案」）。
 */
export function CaseHeader({ data }) {
  const { t } = useI18n();
  useChromeTitleValue(data.customer.name);

  const company = data.fields?.company || t("case.unnamed_company");
  const statusText = data.busy
    ? t("case.busy")
    : data.submitted_current
      ? t("case.submitted")
      : t("case.needs_check");

  return (
    <>
      <ChromeAccessory>
        <span className="case-chrome-meta">
          <span className="case-chrome-company">{company}</span>
          {data.customer.created ? (
            <span className="case-chrome-created">
              {t("case.created_at", { date: formatDate(data.customer.created) })}
            </span>
          ) : null}
        </span>
        <span className="case-chrome-facts">
          <StatusBadge tone={data.busy ? "amber" : "default"}>{statusText}</StatusBadge>
          <span>{t("case.docs_stat", { n: data.docs?.length ?? 0 })}</span>
          <span>{t("case.tx_stat", { n: data.row_count ?? 0 })}</span>
        </span>
      </ChromeAccessory>
      <ChromeRight>
        <div className="case-chrome-cluster">
          <Link
            className="case-back"
            to="/"
            aria-label={t("route.back_customers")}
          >
            <DoorOpenIcon size={15} />
            <span className="case-back-text">{t("route.back_customers")}</span>
          </Link>
        </div>
      </ChromeRight>
    </>
  );
}
