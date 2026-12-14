import React from "react";
import { useI18n } from "@/shared/i18n/index.jsx";
import { ZapIcon } from "@/shared/ui/icons.jsx";

/**
 * 登录页左侧品牌面板：品牌标记 + 主张文案 + 玻璃底稿插画 + 产品胶囊。
 * 视觉素材复用 qingliu-login-kit（public/qingliu/*.svg）；文案走现有国际化。
 * 与表单区（LoginForm/RegisterForm）分离，本组件不持有任何认证状态。
 */
export function AuthBrandPanel() {
  const { t } = useI18n();

  return (
    <div className="auth-cover">
      <div className="auth-cover-inner">
        <header className="auth-brand">
          <img
            src="/qingliu/brand-mark.svg"
            alt=""
            aria-hidden="true"
            className="auth-brand-mark"
            width="54"
            height="54"
          />
          <span className="auth-brand-name">{t("app.name")}</span>
          <span className="auth-brand-tag">{t("auth.cover_tag")}</span>
        </header>

        <div className="auth-cover-copy">
          <p className="auth-cover-eyebrow">
            <span aria-hidden="true" />
            QINGLIU / INTELLIGENT LEDGER
          </p>
          <h1 className="auth-cover-headline">{t("auth.cover_headline_before")}<span className="auth-cover-accent">{t("auth.cover_headline_accent")}</span>{t("auth.cover_headline_after")}</h1>
          <p className="auth-cover-sub">{t("auth.cover_desc")}</p>
        </div>

        <div className="auth-cover-hero" aria-hidden="true">
          <img src="/qingliu/ledger-hero.svg" alt="" width="640" height="365" />
        </div>

        <footer className="auth-cover-foot">
          <span className="auth-cover-badge">
            <ZapIcon size={11} />
            {t("auth.cover_brand")}
            <span className="auth-cover-badge-div" aria-hidden="true" />
            {t("auth.cover_brand_role")}
          </span>
          <span className="auth-cover-pill">{t("auth.cover_feature_flow")}</span>
          <span className="auth-cover-pill">{t("auth.cover_feature_draft")}</span>
          <span className="auth-cover-pill">{t("auth.cover_feature_report")}</span>
        </footer>
      </div>
    </div>
  );
}
