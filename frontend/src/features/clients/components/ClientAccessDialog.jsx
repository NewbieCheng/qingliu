import React, { useEffect, useState } from "react";
import { api } from "@/shared/api/client.js";
import { useI18n } from "@/shared/i18n/index.jsx";
import { Field, Form } from "@/shared/ui/Form.jsx";
import { Select } from "@/shared/ui/FormRow.jsx";
import { Modal } from "@/shared/ui/Modal.jsx";
import { ModalActions } from "@/shared/ui/ModalActions.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { grantClientAccess } from "../api.js";

/**
 * 客户授权弹窗（单个 / 批量共用）。
 * mode=grant：可选择授予或撤销访问权限；
 * mode=assign：把所选客户分配给成员（机制上即授予该成员查看权限，团队可见性走授权表）。
 * 批量时逐个调用 /grant，任一失败汇总提示，不会因为一条失败整批回滚。
 */
export function ClientAccessDialog({ clients = [], mode = "grant", onClose, onDone }) {
  const { t } = useI18n();
  const [users, setUsers] = useState(null);
  const [busy, setBusy] = useState(false);
  const isAssign = mode === "assign";
  const isBatch = clients.length > 1;

  useEffect(() => {
    let cancelled = false;
    // 每次打开都重拉：成员以工作台为准，缓存会漏掉新开户的人。
    api("/api/admin")
      .then((data) => {
        if (!cancelled) setUsers(data.users || []);
      })
      .catch((error) => {
        if (!cancelled) {
          toast(error.message, "error");
          onClose?.();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [onClose]);

  async function submit(form) {
    const workbenchUserId = Number(form.get("workbench_user_id"));
    const member = (users || []).find(
      (u) => Number(u.workbench_user_id) === workbenchUserId,
    );
    const revoke = !isAssign && form.get("action") === "revoke";
    setBusy(true);
    let ok = 0;
    let fail = 0;
    for (const client of clients) {
      try {
        await grantClientAccess(client.id, { workbenchUserId, revoke });
        ok += 1;
      } catch {
        fail += 1;
      }
    }
    setBusy(false);
    if (fail === 0) {
      toast(
        isAssign
          ? t("clients.assign_done", { n: ok, name: member?.display || "" })
          : revoke
            ? t("clients.grant_revoke_done", { n: ok })
            : t("clients.grant_done", { n: ok }),
        "success",
      );
    } else {
      toast(
        t("clients.access_partial_failed", { ok, fail }),
        "error",
      );
    }
    onDone?.();
    onClose?.();
  }

  const title = isAssign
    ? t("clients.assign_title")
    : isBatch
      ? t("clients.batch_grant")
      : t("case.grant.title");

  return (
    <Modal
      title={title}
      onClose={onClose}
      className="modal--sm clients-access-dialog"
    >
      <Form onSave={submit}>
        <p className="case-grant-desc">
          {isAssign ? t("clients.assign_desc") : t("case.grant.desc")}
        </p>
        <p className="muted clients-access-targets">
          {isBatch
            ? t("clients.access_targets", { n: clients.length })
            : clients[0]?.name}
        </p>
        <Field label={t("case.grant.select_member")}>
          <Select
            label={t("case.grant.select_member")}
            name="workbench_user_id"
            required
            disabled={busy || users === null}
          >
            <option value="">{t("case.grant.choose_member")}</option>
            {(users || []).map((member) => (
              <option
                key={member.workbench_user_id || member.id}
                value={member.workbench_user_id}
              >
                {member.display} ({t(`role.${member.role}`) === `role.${member.role}` ? member.role : t(`role.${member.role}`)})
              </option>
            ))}
          </Select>
        </Field>
        {isAssign ? null : (
          <Field label={t("case.grant.access_actions")}>
            <Select
              label={t("case.grant.access_actions")}
              name="action"
              defaultValue="grant"
              disabled={busy}
            >
              <option value="grant">{t("case.grant.grant_access")}</option>
              <option value="revoke">{t("case.grant.revoke_access")}</option>
            </Select>
          </Field>
        )}
        <ModalActions>
          <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={busy || users === null}>
            {busy
              ? t("clients.access_applying")
              : isAssign
                ? t("clients.assign_submit")
                : t("case.grant.save_permission")}
          </Button>
        </ModalActions>
      </Form>
    </Modal>
  );
}
