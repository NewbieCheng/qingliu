import React, { useState } from "react";
import { Modal } from "@/shared/ui/Modal.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { useAuth } from "@/features/auth/index.js";

export function LogoutConfirmDialog({ onClose }) {
  const { t } = useI18n();
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);

  async function onConfirm() {
    if (busy) return;
    setBusy(true);
    try {
      // 统一走 AuthProvider 登出：清会话+缓存并跳登录页（此前直调接口不清状态会被守卫弹回首页）。
      await logout();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t("auth.sign_out_title")} onClose={onClose}>
      <p className="account-dialog-lead">{t("auth.sign_out_description")}</p>
      <div className="account-dialog-actions">
        <Button variant="outline" onClick={onClose} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button onClick={() => void onConfirm()} disabled={busy}>
          {busy ? t("auth.signing_out") : t("auth.confirm_sign_out")}
        </Button>
      </div>
    </Modal>
  );
}
