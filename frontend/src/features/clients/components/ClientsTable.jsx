import React, { useState } from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { navigate } from "@/shared/router/index.js";
import { formatRelativeTime } from "@/shared/lib/format.js";
import { StatusBadge } from "@/shared/ui/Badge.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { ShieldIcon, TrashIcon } from "@/shared/ui/icons.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { clientNextStep } from "../clientStatus.js";
import { deleteClient } from "../api.js";

function openClient(clientId) {
  navigate(`/clients/${clientId}`);
}

export function ClientsTable({
  clients,
  canDelete = false,
  onDeleted,
  mode = "card",
  canSelect = false,
  selectionMode = false,
  selectedIds,
  onToggleSelect,
  canGrant = false,
  onGrant,
}) {
  const { t } = useI18n();
  // 待确认删除的客户：二次确认，避免误点把整份档案连原件一起删掉。
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState("");
  const selected = selectedIds || new Set();

  async function confirmDelete() {
    if (!pending) return;
    setBusy(pending.id);
    try {
      await deleteClient(pending.id);
      toast(t("clients.delete_success", { name: pending.name }));
      setPending(null);
      onDeleted?.();
    } catch (error) {
      toast(error.message || t("clients.delete_failed"), "error");
    } finally {
      setBusy("");
    }
  }

  function renderProgress(step) {
    return (
      <div className="clients-progress">
        <StatusBadge tone={step.tone}>{t(step.labelKey)}</StatusBadge>
        {step.docs > 0 && (
          <span className="clients-progress-meta">
            {t("clients.docs_count", { n: step.docs })}
          </span>
        )}
        {step.action ? (
          <span className="clients-progress-action">{t(step.actionKey)}</span>
        ) : null}
      </div>
    );
  }

  // 删除按钮对所有角色可见，但只有管理员能点。
  // 只对管理员显示会让普通业务员以为"没有这个功能"；
  // 看到按钮 + 提示"需要管理员"，信息才完整。
  //
  // 提示挂在外层 span 上：disabled 按钮不派发鼠标事件，
  // 直接写在 button 上浏览器不会弹 title。
  function renderDelete(client) {
    return (
      <span
        className="btn-tip-wrap"
        title={
          canDelete ? t("clients.delete_hint") : t("clients.delete_admin_only")
        }
      >
        <Button
          variant="danger"
          size="sm"
          disabled={!canDelete || busy === client.id}
          aria-disabled={!canDelete}
          onClick={(event) => {
            event.stopPropagation();
            if (!canDelete) return;
            setPending(client);
          }}
        >
          <TrashIcon size={13} />
          {busy === client.id ? t("clients.deleting") : t("clients.delete")}
        </Button>
      </span>
    );
  }

  // 单行授权：只有管理员可见（与底稿页旧授权钮同一准入）。
  function renderGrant(client) {
    if (!canGrant) return null;
    return (
      <Button
        variant="outline"
        size="sm"
        title={t("clients.grant")}
        aria-label={t("clients.grant")}
        onClick={(event) => {
          event.stopPropagation();
          onGrant?.(client);
        }}
      >
        <ShieldIcon size={13} />
        {t("clients.grant")}
      </Button>
    );
  }

  function renderSelect(client) {
    if (!canSelect) return null;
    return (
      <span
        className="client-select"
        onClick={(event) => event.stopPropagation()}
      >
        <input
          type="checkbox"
          checked={selected.has(String(client.id))}
          aria-label={t("clients.select_client")}
          onChange={(event) => onToggleSelect?.(client, event.target.checked)}
        />
      </span>
    );
  }

  // 选择模式：点卡片/整行 = 切换选中（不跳转）；普通模式才是打开客户。
  function activate(client) {
    if (selectionMode) {
      onToggleSelect?.(client, !selected.has(String(client.id)));
    } else {
      openClient(client.id);
    }
  }

  function activateOnKeyDown(event, client) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate(client);
    }
  }

  return (
    <>
      {mode === "card" ? (
        <div className="clients-cards is-grid">
          {clients.map((client) => {
            const step = clientNextStep(client);
            return (
              <article
                key={client.id}
                className={`client-card${selected.has(String(client.id)) ? " is-selected" : ""}`}
                tabIndex={0}
                role="link"
                aria-label={t("clients.open_aria_label", { name: client.name })}
                onClick={() => activate(client)}
                onKeyDown={(event) => activateOnKeyDown(event, client)}
              >
                <div className="client-card-top">
                  <div className="client-card-main">
                    {renderSelect(client)}
                    <span className="client-name">{client.name}</span>
                  </div>
                  {selectionMode ? null : (
                    <span className="client-card-actions">
                      {renderGrant(client)}
                      {renderDelete(client)}
                    </span>
                  )}
                </div>
                <div className="client-card-foot">
                  <span className="muted client-updated">
                    {formatRelativeTime(client.created)}
                  </span>
                  <span className="client-card-progress">
                    {renderProgress(step)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap table-compact">
          <table className={`clients-table${canSelect ? " has-select" : ""}`}>
            <thead>
              <tr>
                {canSelect ? (
                  <th className="clients-col-select" aria-hidden="true" />
                ) : null}
                <th>{t("clients.col_customer")}</th>
                <th>{t("clients.col_progress")}</th>
                <th>{t("clients.col_updated")}</th>
                <th className="clients-col-actions">{t("clients.col_actions")}</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => {
                const step = clientNextStep(client);
                return (
                  <tr
                    key={client.id}
                    className={`clients-row is-clickable${selected.has(String(client.id)) ? " is-selected" : ""}`}
                    tabIndex={0}
                    role="link"
                    aria-label={t("clients.open_aria_label", { name: client.name })}
                    onClick={() => activate(client)}
                    onKeyDown={(event) => activateOnKeyDown(event, client)}
                  >
                    {canSelect ? (
                      <td className="clients-col-select">{renderSelect(client)}</td>
                    ) : null}
                    <td>
                      <span className="client-name">{client.name}</span>
                    </td>
                    <td>{renderProgress(step)}</td>
                    <td className="muted">{formatRelativeTime(client.created)}</td>
                    <td className="clients-col-actions">
                      {selectionMode ? null : (
                        <span className="clients-row-actions">
                          {renderGrant(client)}
                          {renderDelete(client)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pending ? (
        <div className="confirm-backdrop" role="dialog" aria-modal="true">
          <div className="confirm-card">
            <h3>{t("clients.delete_confirm_title", { name: pending.name })}</h3>
            <p>{t("clients.delete_confirm_body")}</p>
            <div className="confirm-actions">
              <Button variant="outline" onClick={() => setPending(null)}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                disabled={busy === pending.id}
                onClick={() => void confirmDelete()}
              >
                {busy === pending.id ? t("clients.deleting") : t("clients.delete_confirm")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
