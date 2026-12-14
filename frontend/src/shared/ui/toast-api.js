let sequence = 0;

export const TOAST_AUTO_CLOSE_MS = 4500;

export function toast(message, type = "success", opts) {
  if (typeof window === "undefined" || !message) return;
  const requested = opts?.autoCloseMs;
  window.dispatchEvent(
    new CustomEvent("ql:toast", {
      detail: {
        id: ++sequence,
        message: String(message),
        type,
        // 默认 4.5 秒自动消失；显式传 0 可常驻（保留手动关闭能力）。
        autoCloseMs:
          requested === undefined
            ? TOAST_AUTO_CLOSE_MS
            : Number(requested) > 0
              ? Number(requested)
              : 0,
      },
    }),
  );
}
