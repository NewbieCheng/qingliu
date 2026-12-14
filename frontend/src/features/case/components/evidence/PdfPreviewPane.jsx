import React, { useEffect, useRef, useState } from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { ScrollRegion } from "@/shared/ui/ScrollRegion.jsx";
import { SplitDock } from "@/shared/ui/SplitDock.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MinusIcon,
  PlusIcon,
} from "@/shared/ui/icons.jsx";
import { originalPageURL } from "../../api.js";
import { loadPageURL } from "@/shared/cache/pageCache.js";
import "./pdf-preview-pane.css";

// 原件 PDF 对照面板（右侧可拖拽浮窗）。
//
// 为什么不渲染 PDF：服务端已把每页渲染成图并带缓存，直接显示图片更快，
// 也不用引入 pdf.js 的体积。行定位靠解析时记录的归一化 bbox 叠加高亮框。
//
// 页图走三级缓存（内存 → IndexedDB → 服务器）：同一页第二次打开不再请求，
// 刷新页面后依然命中，只有真正没缓存过才打服务器。
function loadPage(cid, did, page, sha, signal) {
  return loadPageURL({
    cid,
    did,
    page,
    sha,
    buildURL: originalPageURL,
    signal,
  });
}

function Viewer({ cid, doc, row, totalPages, onClose, variant }) {
  const { t } = useI18n();
  const [page, setPage] = useState(Number(row?.page) || 1);
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState(1);
  const boxRef = useRef(null);

  const total = Math.max(Number(totalPages) || 1, 1);
  const bbox = row?.bbox;
  const rowPage = Number(row?.page) || 1;

  useEffect(() => {
    if (row) setPage(rowPage);
  }, [row?.id, rowPage]);

  useEffect(() => {
    if (!cid || !doc?.id) return undefined;
    const controller = new AbortController();
    setError("");
    setLoading(true);
    loadPage(cid, doc.id, page, doc.sha || "", controller.signal)
      .then((url) => setSrc(url))
      .catch((err) => {
        if (err.name === "AbortError") return;
        // pageCache 抛的是 `HTTP 500` 这类状态码；对用户改成可读说明
        const raw = String(err.message || "");
        if (/^HTTP 404$/.test(raw)) setError(t("pdf.not_found"));
        else if (/^HTTP 5\d\d$/.test(raw)) setError(t("pdf.load_failed"));
        else setError(raw || t("pdf.load_failed"));
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [cid, doc?.id, doc?.sha, page, t]);

  // 预取前后各一页：滚动跟随时会连续换页，不做预取每次都要等网络，
  // 跟随就会一顿一顿的。这里只预热缓存，失败静默。
  useEffect(() => {
    if (!cid || !doc?.id) return;
    for (const p of [page - 1, page + 1]) {
      if (p >= 1 && p <= total) {
        loadPage(cid, doc.id, p, doc.sha || "", undefined).catch(() => {});
      }
    }
  }, [cid, doc?.id, doc?.sha, page, total]);

  useEffect(() => {
    if (!bbox || page !== rowPage) return;
    boxRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [bbox, page, rowPage, src]);

  const showBox = bbox && page === rowPage && src;

  const toolbar = (
    <>
      <div className="pdf-zoom" role="group" aria-label={t("pdf.zoom_aria")}>
        <Button
          variant="outline"
          size="icon"
          className="btn-circle"
          disabled={zoom <= 0.5}
          title={t("pdf.zoom_out")}
          aria-label={t("pdf.zoom_out")}
          onClick={() => setZoom((z) => Math.max(0.5, Math.round((z - 0.25) * 100) / 100))}
        >
          <MinusIcon size={15} />
        </Button>
        <button
          type="button"
          className="pdf-zoom-value"
          title={t("pdf.zoom_reset")}
          onClick={() => setZoom(1)}
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button
          variant="outline"
          size="icon"
          className="btn-circle"
          disabled={zoom >= 4}
          title={t("pdf.zoom_in")}
          aria-label={t("pdf.zoom_in")}
          onClick={() => setZoom((z) => Math.min(4, Math.round((z + 0.25) * 100) / 100))}
        >
          <PlusIcon size={15} />
        </Button>
      </div>
      <Button
        variant="outline"
        size="icon"
        className="btn-circle"
        disabled={page <= 1}
        title={t("pdf.prev")}
        aria-label={t("pdf.prev")}
        onClick={() => setPage((p) => Math.max(1, p - 1))}
      >
        <ChevronLeftIcon size={15} />
      </Button>
      <span className="pdf-pane-page">{page} / {total}</span>
      <Button
        variant="outline"
        size="icon"
        className="btn-circle"
        disabled={page >= total}
        title={t("pdf.next")}
        aria-label={t("pdf.next")}
        onClick={() => setPage((p) => Math.min(total, p + 1))}
      >
        <ChevronRightIcon size={15} />
      </Button>
    </>
  );

  const body = (
    <ScrollRegion className="pdf-pane-viewport" axis="both">
      {error && !src ? (
        <p className="error pdf-pane-status" role="alert">{error}</p>
      ) : null}
      {loading && !src && !error ? <p className="muted pdf-pane-status">{t("pdf.loading")}</p> : null}
      {error && src ? <p className="error">{error}</p> : null}
      {src ? (
        <div className="pdf-page-wrap" style={{ width: `${Math.round(zoom * 100)}%` }}>
          <img
            className="pdf-page-img"
            src={src}
            alt={`${doc?.name} 第 ${page} 页`}
            onLoad={() => {
              // 图片还没加载完时高度是 0，scrollIntoView 算出来的位置是错的，
              // 于是"点了某行却没滚到那一行"。加载完成后再定位一次。
              if (showBox) boxRef.current?.scrollIntoView({ block: "center" });
            }}
          />
          {showBox ? (
            <div
              ref={boxRef}
              className="pdf-row-box"
              style={{
                top: `${bbox.y * 100}%`,
                height: `${Math.max(bbox.h * 100, 0.6)}%`,
                left: `${bbox.x * 100}%`,
                width: `${bbox.w * 100}%`,
              }}
              aria-hidden="true"
            />
          ) : null}
        </div>
      ) : null}
      {src && !showBox && row ? <p className="pdf-pane-hint">{t("pdf.no_box")}</p> : null}
    </ScrollRegion>
  );

  return (
    <SplitDock
      variant={variant}
      title={t("pdf.original")}
      subtitle={doc?.name}
      toolbar={toolbar}
      onClose={onClose}
    >
      {body}
    </SplitDock>
  );
}

export function PdfPreviewPane({ cid, doc, row, totalPages, onClose, variant = "fixed" }) {
  if (!doc?.id) return null;
  return (
    <Viewer
      cid={cid}
      doc={doc}
      row={row}
      totalPages={totalPages}
      onClose={onClose}

      variant={variant}
    />
  );
}
