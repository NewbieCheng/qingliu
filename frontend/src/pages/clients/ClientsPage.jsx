import React, { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { Loading } from "@/shared/ui/Loading.jsx";
import { Pagination } from "@/shared/ui/Pagination.jsx";
import { SearchInput } from "@/shared/ui/SearchInput.jsx";
import { EmptyState } from "@/shared/ui/EmptyState.jsx";
import { SegmentedControl } from "@/shared/ui/SegmentedControl.jsx";
import { PageHeader } from "@/shared/ui/PageHeader.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { RefreshIcon } from "@/shared/ui/icons.jsx";
import { invalidateClients, queryClients } from "@/app/queries/index.js";
import { isQingliuAdmin } from "@/shared/lib/constants.js";
import {
  CLIENT_FILTERS,
  ClientsTable,
  CreateClientDialog,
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

  useEffect(() => {
    queryClients({ query, page, bucket: filter })
      .then(setData)
      .catch((requestError) => {
        setError(requestError.message);
      });
  }, [query, page, filter]);

  const visibleClients = useMemo(
    () => filterClients(data?.clients || [], filter),
    [data, filter],
  );
  // 底部统计条数据：总数为服务端筛选后计数，本页两项为当前页实际行
  const pageDocs = useMemo(
    () => visibleClients.reduce((sum, c) => sum + (Number(c.doc_count) || 0), 0),
    [visibleClients],
  );

  async function refresh() {
    setRefreshing(true);
    invalidateClients();
    try {
      setData(await queryClients({ query, page, bucket: filter, force: true }));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <main className="clients-page">
      <PageHeader
        title={t("clients.title")}
        description={data ? t("clients.count", { count: data.count }) : undefined}
        actions={
          <>
            <form
              className="toolbar-search"
              onSubmit={(event) => {
                event.preventDefault();
                setPage(1);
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
            <Button onClick={() => setCreating(true)}>{t("clients.create")}</Button>
          </>
        }
      />
      <div className="card">
        <div className="toolbar clients-toolbar">
          <div className="toolbar-start">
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
              }}
            />
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        {!data && !error && <Loading compact text={t("clients.loading")} />}
        {data && visibleClients.length > 0 && (
          <ClientsTable
            clients={visibleClients}
            // 删除档案会连原件一起清掉，属于不可撤销的破坏性操作：
            // 只对管理员开放，普通操作员看不到这个按钮。
            canDelete={isQingliuAdmin(user)}
            onDeleted={() => {
              invalidateClients();
              void refresh();
            }}
          />
        )}
        {data && data.clients.length === 0 ? (
          filter !== "all" || query ? (
            <EmptyState title={t("clients.filtered_empty_title")}>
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
          ) : (
            <EmptyState title={t("clients.empty_title")}>
              <p>{t("clients.empty_description")}</p>
              <Button onClick={() => setCreating(true)}>
                {t("clients.create")}
              </Button>
            </EmptyState>
          )
        ) : null}
        {data ? (
          <div className="clients-stats" aria-label={t("clients.stats_label")}>
            <span className="clients-stat">
              <strong>{data.count}</strong> {t("clients.stat_total")}
            </span>
            <span className="clients-stat">
              <strong>{visibleClients.length}</strong> {t("clients.stat_page_clients")}
            </span>
            <span className="clients-stat">
              <strong>{pageDocs}</strong> {t("clients.stat_page_docs")}
            </span>
          </div>
        ) : null}
        <Pagination
          page={page}
          canPrevious={page !== 1}
          canNext={Boolean(data) && page * 20 < data.count}
          onPrevious={() => setPage(page - 1)}
          onNext={() => setPage(page + 1)}
        />
      </div>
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
