import React from "react";
import { CheckIcon, CircleIcon } from "./icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

// 带确认钮的输入框：框内右侧「未确认 / 已确认」状态切换钮，点后整框变绿表示"本行已确认"。
// 纯前端确认态（checked/onToggle 由调用方持有），不改变提交载荷。
export function InputWithCheck({
  checked = false,
  onToggle,
  checkLabel = "确认本行",
  confirmLabel,
  confirmedLabel,
  disabled = false,
  ...rest
}) {
  const { t } = useI18n();
  return (
    <span className={`ql-input-check${checked ? " is-checked" : ""}`}>
      <input disabled={disabled} {...rest} />
      <button
        type="button"
        className="ql-check-btn"
        aria-pressed={!!checked}
        aria-label={checkLabel}
        title={checkLabel}
        disabled={disabled}
        onClick={onToggle}
      >
        {checked ? <CheckIcon size={13} /> : <CircleIcon size={12} />}
        <span>{checked ? confirmedLabel ?? t("common.confirmed_action") : confirmLabel ?? t("common.confirm_action")}</span>
      </button>
    </span>
  );
}
