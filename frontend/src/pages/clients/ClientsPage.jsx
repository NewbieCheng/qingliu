import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { Loading } from "@/shared/ui/Loading.jsx";
import { Pagination } from "@/shared/ui/Pagination.jsx";
import { Select } from "@/shared/ui/Select.jsx";
import { SearchInput } from "@/shared/ui/SearchInput.jsx";
import { EmptyState } from "@/shared/ui/EmptyState.jsx";
import { SegmentedControl } from "@/shared/ui/SegmentedControl.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { Modal } from "@/shared/ui/Modal.jsx";
import { ModalActions } from "@/shared/ui/ModalActions.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import {
  LayoutGridIcon,
  ListChecksIcon,
  ListIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  TrashIcon,
  UserPlusIcon,
} from "@/shared/ui/icons.jsx";
import { ChromeRight } from "@/shared/layout/ChromeTitle.jsx";
import { invalidateClients, queryClients } from "@/app/queries/index.js";
import { isQingliuAdmin } from "@/shared/lib/constants.js";
import {
  ClientAccessDialog,
  CLIENT_FILTERS,
  ClientsTable,
  CreateClientDialog,
  deleteClient,
  filterClients,
} from "@/features/clients/index.js";

export function ClientsPage({ user }) {
  const { t } = useI18n();
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pageSize, setPageSize] = useState(() => {
    const saved = Number(localStorage.getItem("ql.clients.pageSize"));
    return [10, 20, 50].includes(saved) ? saved : 20;
  });
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [selectionMode, setSelectionMode] = useState(false);
  const [accessDialog, setAccessDialog] = useState(null);
  const [batchDeleteOpen, setBatchDeleteOpen] = useState(false);
  const [batchBusy, setBatchBusy] = useState(false);
  const isAdmin = isQingliuAdmin(user);
  const canGrant = isAdmin && (user.kind || user.space?.kind) === "team";
  // 展示模式：默认卡片网格，可切列表整行；选择本地记忆
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem("ql.clients.view") === "list" ? "list" : "card";
    } catch {
      return "card";
    }
  });

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function toggleSelectionMode() {
    if (selectionMode) clearSelection();
    setSelectionMode(!selectionMode);
  }

  function changePageSize(next) {
    setPageSize(next);
    try {
      localStorage.setItem("ql.clients.pageSize", String(next));
    } catch {
      // 存储不可用时静默跳过，仅丢本次记忆
    }
    setPage(1);
    clearSelection();
  }

  function toggleSelect(client, checked) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const id = String(client.id);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAll(checked) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      visibleClients.forEach((client) => {
        const id = String(client.id);
        if (checked) next.add(id);
        else next.delete(id);
      });
      return next;
    });
  }

  function toggleView() {
    setViewMode((mode) => {
      const next = mode === "card" ? "list" : "card";
      try {
        localStorage.setItem("ql.clients.view", next);
      } catch {
        // 本地存储不可用时静默跳过记忆
      }
      return next;
    });
  }

  useEffect(() => {
    queryClients({ query, page, pageSize, bucket: filter })
      .then(setData)
      .catch((requestError) => {
        setError(requestError.message);
      });
  }, [query, page, pageSize, filter]);

  const visibleClients = useMemo(
    () => filterClients(data?.clients || [], filter),
    [data, filter],
  );
  // 底部统计条数据：总数为服务端筛选后计数，资料数为当前页实际行（两项不重复）
  const pageDocs = useMemo(
    () => visibleClients.reduce((sum, c) => sum + (Number(c.doc_count) || 0), 0),
    [visibleClients],
  );

  async function refresh() {
    setRefreshing(true);
    invalidateClients();
    try {
      setData(await queryClients({ query, page, pageSize, bucket: filter, force: true }));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
    }
  }

  const selectedClients = visibleClients.filter((client) =>
    selectedIds.has(String(client.id)),
  );
  const allPageSelected =
    visibleClients.length > 0 &&
    visibleClients.every((client) => selectedIds.has(String(client.id)));
  const somePageSelected =
    !allPageSelected &&
    visibleClients.some((client) => selectedIds.has(String(client.id)));

  async function submitBatchDelete() {
    setBatchBusy(true);
    let ok = 0;
    let fail = 0;
    for (const client of selectedClients) {
      try {
        await deleteClient(client.id);
        ok += 1;
      } catch {
        fail += 1;
      }
    }
    setBatchBusy(false);
    setBatchDeleteOpen(false);
    clearSelection();
    if (fail === 0) toast(t("clients.batch_delete_done", { n: ok }), "success");
    else toast(t("clients.access_partial_failed", { ok, fail }), "error");
    void refresh();
  }

  return (
    <main className="clients-page">
      <ChromeRight>
        <SegmentedControl
          aria-label={t("clients.filter_aria_label")}
          options={CLIENT_FILTERS.map((option) => ({
            ...option,
            label: t(option.labelKey),
          }))}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
            clearSelection();
          }}
        />
      </ChromeRight>
      <div className="clients-list">
        <div className="toolbar clients-toolbar">
          <div className="toolbar-actions">
            <form
              className="toolbar-search"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
                clearSelection();
                setQuery(search.trim());
              }}
            >
              <SearchInput
                aria-label={t("clients.search_aria_label")}
                placeholder={t("clients.search_placeholder")}
                value={search}
                onChange={setSearch}
                onSearch={(value) => {
                  setPage(1);
                  clearSelection();
                  setQuery(value);
                }}
              />
            </form>
            <Button
              variant="ghost"
              type="button"
              className="icon-btn"
              disabled={refreshing}
              aria-label={t(refreshing ? "clients.refreshing" : "clients.refresh")}
              title={t(refreshing ? "clients.refreshing" : "clients.refresh")}
              onClick={() => void refresh()}
            >
              <RefreshIcon size={15} />
            </Button>
            <Button
              variant="ghost"
              type="button"
              className="icon-btn"
              aria-pressed={viewMode === "card"}
              aria-label={t(viewMode === "card" ? "clients.view_list" : "clients.view_card")}
              title={t(viewMode === "card" ? "clients.view_list" : "clients.view_card")}
              onClick={toggleView}
            >
              {viewMode === "card" ? <ListIcon size={15} /> : <LayoutGridIcon size={15} />}
            </Button>
            {isAdmin ? (
              <Button
                variant="outline"
                type="button"
                className="clients-batch-toggle"
                aria-pressed={selectionMode}
                onClick={toggleSelectionMode}
              >
                <ListChecksIcon size={15} />
                {t("clients.batch_select")}
              </Button>
            ) : null}
            <Button onClick={() => setCreating(true)}>{t("clients.create")}</Button>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        {!data && !error && (
          <div className="clients-empty-fill">
            <Loading compact text={t("clients.loading")} />
          </div>
        )}
        {data && visibleClients.length > 0 && (
          <ClientsTable
            clients={visibleClients}
            mode={viewMode}
            // 删除档案会连原件一起清掉，属于不可撤销的破坏性操作：
            // 只对管理员开放，普通操作员看不到这个按钮。
            canDelete={isAdmin}
            canSelect={selectionMode}
            selectionMode={selectionMode}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            canGrant={canGrant}
            onGrant={(client) =>
              setAccessDialog({ clients: [client], mode: "grant" })
            }
            onDeleted={() => {
              invalidateClients();
              void refresh();
            }}
          />
        )}
        {data && data.clients.length === 0 ? (
          filter !== "all" || query ? (
            <div className="clients-empty-fill">
            <EmptyState title={t("clients.filtered_empty_title")}>
              <span className="clients-empty-icon" aria-hidden="true">
                <SearchIcon size={22} />
              </span>
              <p>{t("clients.filtered_empty_description")}</p>
              <Button
                variant="outline"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                  setSearch("");
                  setPage(1);
                }}
              >
                {t("clients.show_all")}
              </Button>
            </EmptyState>
            </div>
          ) : (
            <div className="clients-empty-fill">
            <EmptyState title={t("clients.empty_title")}>
              <span className="clients-empty-icon" aria-hidden="true">
                <SearchIcon size={22} />
              </span>
              <p>{t("clients.empty_description")}</p>
              <Button onClick={() => setCreating(true)}>
                {t("clients.create")}
              </Button>
            </EmptyState>
            </div>
          )
        ) : null}
        <div className="clients-footerbar">
          {isAdmin && selectionMode ? (
            <div className="clients-batchbar" role="group" aria-label={t("clients.selected_count", { n: selectedIds.size })}>
              <label className="clients-batch-selectall">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = somePageSelected;
                  }}
                  onChange={(event) => toggleSelectAll(event.target.checked)}
                />
                {t("clients.select_all_page")}
              </label>
              <span className="clients-batch-count">
                {t("clients.selected_count", { n: selectedIds.size })}
              </span>
              {canGrant ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={selectedClients.length === 0}
                    onClick={() =>
                      setAccessDialog({ clients: selectedClients, mode: "grant" })
                    }
                  >
                    <ShieldIcon size={13} />
                    {t("clients.batch_grant")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={selectedClients.length === 0}
                    onClick={() =>
                      setAccessDialog({ clients: selectedClients, mode: "assign" })
                    }
                  >
                    <UserPlusIcon size={13} />
                    {t("clients.batch_assign")}
                  </Button>
                </>
              ) : null}
              <Button
                variant="danger"
                size="sm"
                disabled={selectedClients.length === 0}
                onClick={() => setBatchDeleteOpen(true)}
              >
                <TrashIcon size={13} />
                {t("clients.batch_delete")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearSelection();
                  setSelectionMode(false);
                }}
              >
                {t("clients.clear_selection")}
              </Button>
            </div>
          ) : null}
          <div className="clients-pager-bar">
            {data ? (
              <div className="clients-stats" aria-label={t("clients.stats_label")}>
                <span className="clients-stat">
                  <strong>{data.count}</strong> {t("clients.stat_total")}
                </span>
                <span className="clients-stat">
                  <strong>{pageDocs}</strong> {t("clients.stat_page_docs")}
                </span>
              </div>
            ) : null}
            <div className="clients-pager-tools">
              <label className="page-size-select">
                {t("clients.per_page")}
                <Select
                  aria-label={t("clients.per_page")}
                  value={pageSize}
                  onChange={(event) => changePageSize(Number(event.target.value))}
                >
                  {[10, 20, 50].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </Select>
              </label>
              <Pagination
                page={page}
                canPrevious={page !== 1}
                canNext={Boolean(data) && page * pageSize < data.count}
                onPrevious={() => {
                  setPage(page - 1);
                  clearSelection();
                }}
                onNext={() => {
                  setPage(page + 1);
                  clearSelection();
                }}
              />
            </div>
          </div>
        </div>
      </div>
      {accessDialog ? (
        <ClientAccessDialog
          clients={accessDialog.clients}
          mode={accessDialog.mode}
          onClose={() => setAccessDialog(null)}
          onDone={() => {
            invalidateClients();
            clearSelection();
            void refresh();
          }}
        />
      ) : null}
      {batchDeleteOpen ? (
        <Modal
          title={t("clients.batch_delete_title")}
          onClose={() => setBatchDeleteOpen(false)}
          className="modal--sm"
        >
          <p className="muted clients-batch-delete-body">
            {t("clients.batch_delete_body", { n: selectedClients.length })}
          </p>
          <ModalActions>
            <Button
              variant="ghost"
              disabled={batchBusy}
              onClick={() => setBatchDeleteOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              disabled={batchBusy}
              onClick={() => void submitBatchDelete()}
            >
              {batchBusy ? t("clients.access_applying") : t("clients.batch_delete")}
            </Button>
          </ModalActions>
        </Modal>
      ) : null}
      {creating && (
        <CreateClientDialog
          onClose={() => {
            invalidateClients();
            setCreating(false);
          }}
        />
      )}
    </main>
  );
}
