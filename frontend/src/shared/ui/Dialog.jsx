import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "@/shared/ui/icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { cn } from "@/shared/lib/cn.js";

/**
 * Radix Dialog（shadcn 范式）：焦点陷阱、Esc、ARIA、滚动锁定由 Radix 托管；
 * 视觉走清流令牌（--r-lg / --shadow-lg）。存量 Modal 保留不动，新弹层优先用本组件。
 */
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ className = "", children, ...rest }) {
  const { t } = useI18n();
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="ql-dialog-overlay" />
      <DialogPrimitive.Content className={cn("ql-dialog-content", className)} {...rest}>
        {children}
        <DialogPrimitive.Close className="ql-dialog-close" aria-label={t("common.close")}>
          <XIcon size={16} />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className = "", children }) {
  return <div className={cn("ql-dialog-header", className)}>{children}</div>;
}
export function DialogTitle({ className = "", children, ...rest }) {
  return (
    <DialogPrimitive.Title className={cn("ql-dialog-title", className)} {...rest}>
      {children}
    </DialogPrimitive.Title>
  );
}
export function DialogDescription({ className = "", children, ...rest }) {
  return (
    <DialogPrimitive.Description className={cn("ql-dialog-desc", className)} {...rest}>
      {children}
    </DialogPrimitive.Description>
  );
}
export function DialogFooter({ className = "", children }) {
  return <div className={cn("ql-dialog-footer", className)}>{children}</div>;
}
