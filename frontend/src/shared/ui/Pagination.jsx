import React from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { ChevronLeftIcon, ChevronRightIcon } from "@/shared/ui/icons.jsx";

export function Pagination({ page, onPrevious, onNext, canPrevious, canNext, label }) {
  const { t } = useI18n();
  return (
    <div className="pager">
      <button
        type="button"
        className="pager-btn"
        disabled={!canPrevious}
        onClick={onPrevious}
        aria-label={t("common.previous")}
        title={t("common.previous")}
      >
        <ChevronLeftIcon size={16} />
      </button>
      <span>{label ?? t("common.page", { page })}</span>
      <button
        type="button"
        className="pager-btn"
        disabled={!canNext}
        onClick={onNext}
        aria-label={t("common.next")}
        title={t("common.next")}
      >
        <ChevronRightIcon size={16} />
      </button>
    </div>
  );
}
