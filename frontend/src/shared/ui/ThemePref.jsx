import React, { useEffect, useState } from "react";
import { SegmentedControl } from "@/shared/ui/SegmentedControl.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

const STORAGE_KEY = "ql.theme";

/**
 * 深色模式当前禁用（有变化 bug，待修，见 docs/待办清单.md）：
 * 偏好只剩浅色可选、深色置灰不可选，用户不能强制切换到深色；
 * 以前存过深色的老用户打开即强制浅色。
 */
function applyLight() {
  const root = document.documentElement;
  delete root.dataset.theme;
  root.style.colorScheme = "light";
}

/**
 * 外观偏好：仅浅色（深色禁用中）。
 * 首屏由 index.html 内联脚本先行恢复，避免闪白；这里负责切换与记忆。
 */
export function ThemePref() {
  const { t } = useI18n();
  const [pref] = useState("light");

  useEffect(() => {
    applyLight();
  }, []);

  function change(next) {
    if (next === "dark") return;
    applyLight();
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // 隐私模式写不进存储：本次切换仍然生效。
    }
  }

  return (
    <SegmentedControl
      aria-label={t("profile.prefs_theme")}
      className="account-prefs-control"
      value={pref}
      onChange={change}
      options={[
        { value: "light", label: t("profile.prefs_theme_light") },
        { value: "dark", label: t("profile.prefs_theme_dark"), disabled: true },
      ]}
    />
  );
}
