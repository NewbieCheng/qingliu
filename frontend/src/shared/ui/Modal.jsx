import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "@/shared/ui/icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { cn } from "@/shared/lib/cn.js";

/**
 * Modal（对外 API 不变，内核已换 Radix Dialog）：
 * 焦点陷阱、Esc 光退、点击外层关闭、滚动锁定、ARIA 全由 Radix 托管；
 * 原手写 Portal + keydown + overflow 锁全部删除（modern-web-guidance: dialog）。
 * 视觉仍走 .overlay/.modal 旧类名 + redesign 覆盖（--r-lg/--shadow-lg/焦点环）。
 */
export function Modal({
  title,
  onClose,
  children,
  className = "",
  hideHeader = false,
}) {
  const { t } = useI18n();

  return (
    <DialogPrimitive.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="overlay" />
        <DialogPrimitive.Content
          className={cn("modal ql-modal-content", className)}
          aria-describedby={undefined}
        >
          {hideHeader ? (
            <DialogPrimitive.Title className="ql-sr-only">{title || t("common.close")}</DialogPrimitive.Title>
          ) : null}
          {hideHeader ? null : (
            <header className="modal-header">
              <DialogPrimitive.Title asChild>
                <h2>{title}</h2>
              </DialogPrimitive.Title>
              <DialogPrimitive.Close asChild>
                <button
                  type="button"
                  className="modal-close"
                  aria-label={t("common.close")}
                >
                  <XIcon size={16} />
                </button>
              </DialogPrimitive.Close>
            </header>
          )}
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
