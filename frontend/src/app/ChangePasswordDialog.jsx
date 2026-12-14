import React, { useState } from "react";
import { Field, Form } from "@/shared/ui/Form.jsx";
import { Modal } from "@/shared/ui/Modal.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { EyeIcon } from "@/shared/ui/icons.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";
import { useAuth } from "@/features/auth/index.js";
import { changePassword } from "@/features/profile/index.js";
import { navigate } from "@/shared/router/index.js";

/** 带眼睛切换的密码输入（与登录页同款式）。 */
function PasswordEyeInput({ name, autoComplete, minLength, maxLength }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <span className="auth-input-wrap">
      <input
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        maxLength={maxLength}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="auth-eye"
        aria-pressed={show}
        aria-label={show ? t("captcha.password_hide") : t("captcha.password_show")}
        onClick={() => setShow((current) => !current)}
      >
        <EyeIcon off={show} />
      </Button>
    </span>
  );
}

/**
 * 改密表单本体：弹窗与个人信息页共用同一逻辑。
 * split 为分栏模式（个人信息页右栏）：不渲染顶部说明段（由页面左栏承担）。
 */
export function ChangePasswordForm({ onClose, split = false }) {
  const { t } = useI18n();
  const { logout } = useAuth();

  return (
    <>
      {split ? null : <p className="account-dialog-lead">{t("auth.password_lead")}</p>}
      <Form
        success={t("auth.password_success")}
        onSave={async (form) => {
          await changePassword(Object.fromEntries(form));
          await logout();
          navigate("/login");
        }}
      >
        <Field label={t("auth.password_current")}>
          <PasswordEyeInput name="current_password" autoComplete="current-password" />
        </Field>
        <Field label={t("auth.password_new")}>
          <PasswordEyeInput
            name="new_password"
            autoComplete="new-password"
            minLength="10"
            maxLength="72"
          />
        </Field>
        <div className="account-dialog-actions">
          <button
            type="button"
            className="ghost"
            onClick={(event) => {
              event.currentTarget.form?.reset();
              onClose?.();
            }}
          >
            {t("common.cancel")}
          </button>
          <button className="primary">{t("auth.password_save")}</button>
        </div>
      </Form>
    </>
  );
}

export function ChangePasswordDialog({ onClose }) {
  const { t } = useI18n();

  return (
    <Modal title={t("auth.password_title")} onClose={onClose}>
      <ChangePasswordForm onClose={onClose} />
    </Modal>
  );
}
