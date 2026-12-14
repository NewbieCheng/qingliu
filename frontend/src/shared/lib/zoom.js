// 界面缩放（同工作台等比缩放逻辑）：--app-zoom 变量 + 根节点 zoom 属性；
// 满屏高度在 CSS 里统一用 calc(100dvh / var(--app-zoom)) 补偿，避免缩放后底部留白。
export const ZOOM_DEFAULT = 90;
export const ZOOM_MIN = 58;
export const ZOOM_MAX = 200;
const STORAGE_KEY = "ql.ui.zoom";

export function normalizeZoomPercent(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return ZOOM_DEFAULT;
  const percent = n > 0 && n <= 1 ? n * 100 : n;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(percent)));
}

export function readStoredZoom() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null || String(raw).trim() === "") return ZOOM_DEFAULT;
    const value = Number(raw);
    return Number.isFinite(value) && value >= ZOOM_MIN && value <= ZOOM_MAX
      ? Math.round(value)
      : ZOOM_DEFAULT;
  } catch {
    return ZOOM_DEFAULT;
  }
}

/** 应用并持久化缩放；返回归一化后的百分比。 */
export function applyZoomPercent(percent) {
  const next = normalizeZoomPercent(percent);
  const factor = next / 100;
  const root = document.documentElement;
  root.style.setProperty("--app-zoom", String(factor));
  root.style.zoom = String(factor);
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

/** 当前缩放因子（如 0.9）；浮层坐标换算用：布局坐标 = 视觉坐标 / 因子。 */
export function getZoomFactor() {
  const root = document.documentElement;
  const fromZoom = parseFloat(window.getComputedStyle(root).zoom);
  if (Number.isFinite(fromZoom) && fromZoom > 0) return fromZoom;
  const fromVar = parseFloat(
    window.getComputedStyle(root).getPropertyValue("--app-zoom"),
  );
  return Number.isFinite(fromVar) && fromVar > 0 ? fromVar : 1;
}

/** 入口初始化：读取存档并应用到根节点。 */
export function initZoom() {
  return applyZoomPercent(readStoredZoom());
}
