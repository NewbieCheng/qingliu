import React, { useEffect, useState } from "react";
import { XIcon } from "@/shared/ui/icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

function ToastIcon({ type }) {
  if (type === "error") {
    return (
      <svg
        viewBox="0 0 20 20"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7.2" />
        <path d="M10 6.5v4.2M10 13.5h.01" />
      </svg>
    );
  }
  if (type === "info") {
    return (
      <svg
        viewBox="0 0 20 20"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7.2" />
        <path d="M10 9v4.5M10 6.5h.01" />
      </svg>
    );
  }
  if (type === "warning") {
    return (
      <svg
        viewBox="0 0 20 20"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10 3.8 18 17H2Z" />
        <path d="M10 8.6v3.6M10 14.8h.01" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m4.5 10.5 3.2 3.2 7.8-7.8" />
    </svg>
  );
}

export function ToastHost() {
  const { t } = useI18n();
  const [items, setItems] = useState([]);

  function dismiss(id) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  useEffect(() => {
    // 默认不做自动消失倒计时：横幅常驻，靠右侧 ✗ 关闭（最多 3 条）；
    // 显式带 autoCloseMs 的瞬时提示（如登录成功）才倒计时自动消失。
    const onToast = (event) => {
      const next = event.detail;
      setItems((current) => [...current.slice(-2), next]);
      if (next.autoCloseMs > 0) {
        setTimeout(() => dismiss(next.id), next.autoCloseMs);
      }
    };
    window.addEventListener("ql:toast", onToast);
    return () => {
      window.removeEventListener("ql:toast", onToast);
    };
  }, []);

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {items.map((item) => (
        <div
          className={`toast toast-${item.type}`}
          key={item.id}
          role={item.type === "error" || item.type === "warning" ? "alert" : "status"}
        >
          <ToastIcon type={item.type} />
          <span className="toast-message">{item.message}</span>
          <button
            type="button"
            className="toast-close"
            aria-label={t("common.close")}
            onClick={() => dismiss(item.id)}
          >
            <XIcon size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}
