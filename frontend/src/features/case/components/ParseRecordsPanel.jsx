import React, { useEffect, useMemo, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { DOCUMENT_STATUS, SOURCES } from "@/shared/lib/constants.js";
import { StatusBadge } from "@/shared/ui/Badge.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { Button } from "@/shared/ui/Button.jsx";
import { Pagination } from "@/shared/ui/Pagination.jsx";
import { Select } from "@/shared/ui/Select.jsx";
import { ChevronDownIcon, RefreshIcon } from "@/shared/ui/icons.jsx";
import { generalParse, reparseBatch } from "../api.js";
import { ParseDetailDialog } from "./ParseDetailDialog.jsx";
import "./parse-records.css";

const VERDICT_TONE = { ok: "green", suspect: "amber", fail: "red" };

function caseIdFromPath() {
  const m = window.location.pathname.match(/\/clients\/([^/?]+)/);
  return m ? m[1] : "";
}

// 解析记录快捷面板：编号列表 + 每页可调 + 全选 + 查看大弹窗 + 勾选后批量重新解析。
// 用户勾选历史资料 → 作为一批重新放回解析（复用 reparse），无需再次上传。
export function ParseRecordsPanel({ data, onReparsed }) {
  const { t } = useI18n();
  const docs = data?.docs || [];
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selected, setSelected] = useState(() => new Set());
  const [detail, setDetail] = useState(null);
  const [generalResult, setGeneralResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [busyDetail, setBusyDetail] = useState(false);
  // 高成本操作先确认：重新解析会真花钱，不能一点就跑。
  const [confirming, setConfirming] = useState(false);

  const totalPages = Math.max(1, Math.ceil(docs.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageDocs = useMemo(
    () => docs.slice((page - 1) * pageSize, page * pageSize),
    [docs, page, pageSize],
  );
  const pageSelectedCount = pageDocs.filter((d) => selected.has(d.id)).length;

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // 快捷选择菜单动作：全选 / 反选 / 取消（仅作用于本页条目）
  function applyPageSelection(mode) {
    setSelected((prev) => {
      const next = new Set(prev);
      pageDocs.forEach((d) => {
        if (mode === "clear") next.delete(d.id);
        else if (mode === "invert") {
          if (next.has(d.id)) next.delete(d.id);
          else next.add(d.id);
        } else next.add(d.id);
      });
      return next;
    });
  }

  async function handleBatchReparse() {
    const chosen = docs.filter((d) => selected.has(d.id));
    if (!chosen.length) {
      toast("请先勾选要重新解析的资料", "error");
      return;
    }
    setBusy(true);
    try {
      const results = await reparseBatch(caseIdFromPath(), chosen);
      const ok = results.filter((r) => r.ok).length;
      toast(`已将 ${ok}/${results.length} 份资料放回解析队列`);
      setSelected(new Set());
      setConfirming(false);
      if (onReparsed) onReparsed();
    } catch (e) {
      toast(e.message || "重新解析失败", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleGeneralParse(doc) {
    if (!doc) return;
    setBusyDetail(true);
    setGeneralResult(null);
    try {
      const r = await generalParse(caseIdFromPath(), doc.id, "key_facts", "提取关键信息");
      setGeneralResult(r.result);
    } catch (e) {
      toast(e.message || "AI 提取失败", "error");
    } finally {
      setBusyDetail(false);
    }
  }

  if (!docs.length) return null;

  return (
    <div className="pr-panel">
      <div className="pr-header">
        <div className="pr-header-copy">
          <h3 className="pr-title">解析记录</h3>
        </div>
        <div className="pr-actions">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger
              className="btn btn-outline btn-compact pr-action-trigger"
              aria-label="快捷选择本页资料"
            >
              快捷选择
              <ChevronDownIcon size={12} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="pr-action-menu" sideOffset={6} align="end">
                <DropdownMenu.Item
                  className="pr-action-menu-item"
                  disabled={pageSelectedCount === pageDocs.length}
                  onSelect={() => applyPageSelection("all")}
                >
                  全选本页
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="pr-action-menu-item"
                  disabled={pageSelectedCount === 0}
                  onSelect={() => applyPageSelection("invert")}
                >
                  反选本页
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  className="pr-action-menu-item"
                  disabled={pageSelectedCount === 0}
                  onSelect={() => applyPageSelection("clear")}
                >
                  取消全选
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
          {confirming ? (
            <span className="pr-confirm" role="alert">
              将消耗积分
              <Button variant="outline" size="sm" onClick={() => setConfirming(false)}>
                取消
              </Button>
              <Button
                variant="warning"
                size="sm"
                disabled={busy}
                onClick={handleBatchReparse}
              >
                <RefreshIcon size={13} />{busy ? "提交中…" : `确认 ${selected.size} 份`}
              </Button>
            </span>
          ) : (
            <Button
              variant="warning"
              size="sm"
              disabled={busy || selected.size === 0}
              title="重新调用 AI 解析，会消耗积分"
              onClick={() => setConfirming(true)}
            >
              <RefreshIcon size={13} />{`重新解析（${selected.size}份）`}
            </Button>
          )}
        </div>
      </div>

      <div className="pr-list">
        {pageDocs.map((doc) => {
          const meta = doc.meta || {};
          const verdict = meta.verdict;
          const checked = selected.has(doc.id);
          return (
            <div className={`pr-row${checked ? " is-selected" : ""}`} key={doc.id}>
              <label className={`pr-check${checked ? " is-checked" : ""}`}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(doc.id)}
                />
                <span className="pr-check-box" aria-hidden="true" />
              </label>
              <button
                type="button"
                className="pr-main"
                onClick={() => {
                  setDetail(doc);
                  setGeneralResult(null);
                }}
              >
                <span className="pr-name">{doc.name}</span>
                <span className="pr-meta">
                  {t(SOURCES[meta.source] || "source.other")} · {meta.pages || 0} 页 · {meta.rows || 0} 笔
                  {meta.doc_type === "form" ? " · 表单" : ""}
                </span>
              </button>
              <span className="pr-badges">
                {verdict ? (
                  <StatusBadge tone={VERDICT_TONE[verdict] || "default"}>
                    {verdict === "ok" ? "识别正常" : verdict === "suspect" ? "需核对" : "识别失败"}
                  </StatusBadge>
                ) : null}
                <StatusBadge tone={meta.status !== "success" ? "amber" : "default"}>
                  {t(DOCUMENT_STATUS[meta.status] || "doc.failed")}
                </StatusBadge>
              </span>
            </div>
          );
        })}
      </div>

      <div className="pr-footer">
        <div className="pr-pager">
          <label className="page-size-select">
            每页
            <Select
              aria-label="每页条数"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
            >
              {[5, 10, 20].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Select>
            条
          </label>
          <Pagination
            page={page}
            label={`${page} / ${totalPages}`}
            canPrevious={page > 1}
            canNext={page < totalPages}
            onPrevious={() => setPage((p) => p - 1)}
            onNext={() => setPage((p) => p + 1)}
          />
        </div>
      </div>

      {detail ? (
        <ParseDetailDialog
          cid={caseIdFromPath()}
          doc={detail}
          onClose={() => setDetail(null)}
          onGeneralParse={handleGeneralParse}
          onRequestReparse={async (target) => {
            // 导诊按钮「重新识别」：只重跑这一份，不走批量勾选。
            try {
              await reparseBatch(caseIdFromPath(), [target]);
              toast("已放回解析队列");
              setDetail(null);
              if (onReparsed) onReparsed();
            } catch (e) {
              toast(e.message || "重新解析失败", "error");
            }
          }}
          generalResult={generalResult}
          busy={busyDetail}
        />
      ) : null}
    </div>
  );
}
