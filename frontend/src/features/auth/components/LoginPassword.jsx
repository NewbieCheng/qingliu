import React, { useState } from "react";
import { EyeIcon, LockIcon } from "@/shared/ui/icons.jsx";
import { Button } from "@/shared/ui/Button.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

export function LoginPassword({ value, onChange, defaultValue = "" }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  const controlled = value !== undefined;
  return (
    <span className="auth-input-wrap auth-input-wrap--icon">
      <LockIcon size={16} className="auth-field-icon" />
      <input
        name="password"
        type={show ? "text" : "password"}
        autoComplete="current-password"
        {...(controlled
          ? { value, onChange }
          : { defaultValue })}
        required
        maxLength="72"
        placeholder={t("auth.password_placeholder")}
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
