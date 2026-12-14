import React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useI18n } from "@/shared/i18n/index.jsx";
import { CheckIcon, ChevronDownIcon, GlobeIcon } from "@/shared/ui/icons.jsx";

/**
 * 语言切换下拉：当前语言打勾可选（中文 / English）；
 * 暂未开放的语言置灰展示并标「暂未开放」，后续接入时去掉 disabled 即可。
 */
const OPTIONS = [
  { value: "zh-CN", labelKey: "topbar.lang.zh" },
  { value: "en-US", labelKey: "topbar.lang.en" },
  { value: "ja-JP", labelKey: "topbar.lang.ja", disabled: true },
  { value: "ko-KR", labelKey: "topbar.lang.ko", disabled: true },
];

export function LanguageSwitch({ className = "" }) {
  const { locale, setLocale, t } = useI18n();
  const currentLabel = locale === "en-US" ? t("topbar.lang.en") : t("topbar.lang.zh");
  const framed = Boolean(className);

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={`${framed ? "" : "ghost "}lang-switch-btn ${className}`.trim()}
          title={t("topbar.lang")}
          aria-label={t("topbar.lang")}
        >
          <GlobeIcon size={14} />
          <span>{currentLabel}</span>
          <ChevronDownIcon size={12} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="language-menu" sideOffset={6} align="end">
          {OPTIONS.map((option) => {
            const selected = locale === option.value;
            return (
              <DropdownMenu.Item
                key={option.value}
                className="language-menu-item"
                disabled={option.disabled}
                onSelect={() => {
                  if (!option.disabled) setLocale(option.value);
                }}
              >
                <span>{t(option.labelKey)}</span>
                {option.disabled ? (
                  <span className="language-menu-soon">{t("topbar.lang.coming_soon")}</span>
                ) : selected ? (
                  <CheckIcon size={14} className="language-menu-check" />
                ) : null}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
