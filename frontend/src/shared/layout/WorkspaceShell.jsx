import React, { useEffect, useState } from "react";
import { LazyMotion, domAnimation, motion, useReducedMotion } from "motion/react";
import { useStoredFlag } from "@/shared/hooks/useStoredFlag.js";
import { Sidebar } from "./Sidebar.jsx";
import { Topbar } from "./Topbar.jsx";
import { MobileTabBar } from "./MobileTabBar.jsx";
import { ChromeTitleProvider } from "./ChromeTitle.jsx";
import { useI18n } from "@/shared/i18n/index.jsx";

const RAIL_KEY = "ql.rail.collapsed";
const NARROW_QUERY = "(max-width: 1000px)";
const PHONE_QUERY = "(max-width: 680px)";

/**
 * 窄屏（≤1000px）自动收侧栏；宽屏恢复用户记忆的展开/收起。
 * 手机（≤680px）隐藏侧栏，改用底部 Tab，不再走顶部横条挤压。
 */
export function WorkspaceShell({
  user,
  pathname,
  title = "",
  onPassword,
  onLogout,
  spaceSwitcher = null,
  children,
}) {
  const { t } = useI18n();
  const [railCollapsed, setRailCollapsed] = useStoredFlag(RAIL_KEY);

  // 打开原件对照时自动收起侧栏，给内容让出宽度；关闭后不自动展开，
  // 因为用户可能正想继续用收起态。只做"收起"这一个方向，不来回拨。
  React.useEffect(() => {
    function onAutoCollapse() {
      setRailCollapsed(true);
    }
    window.addEventListener("ql:rail-autocollapse", onAutoCollapse);
    return () => window.removeEventListener("ql:rail-autocollapse", onAutoCollapse);
  }, [setRailCollapsed]);
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(NARROW_QUERY).matches
      : false,
  );
  const [phone, setPhone] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(PHONE_QUERY).matches
      : false,
  );
  const [forceExpand, setForceExpand] = useState(false);

  useEffect(() => {
    const narrowMedia = window.matchMedia(NARROW_QUERY);
    const phoneMedia = window.matchMedia(PHONE_QUERY);

    function syncNarrow(event) {
      const matches = event?.matches ?? narrowMedia.matches;
      setNarrow(matches);
      if (!matches) setForceExpand(false);
    }

    function syncPhone(event) {
      setPhone(event?.matches ?? phoneMedia.matches);
    }

    syncNarrow();
    syncPhone();
    narrowMedia.addEventListener("change", syncNarrow);
    phoneMedia.addEventListener("change", syncPhone);
    return () => {
      narrowMedia.removeEventListener("change", syncNarrow);
      phoneMedia.removeEventListener("change", syncPhone);
    };
  }, []);

  const effectiveCollapsed = phone ? true : narrow ? !forceExpand : railCollapsed;
  // 页面过渡：路径变化时内容区短暂上浮淡入（motion 接线，尊重 reduced-motion）。
  const reduceMotion = useReducedMotion();

  function toggleRail() {
    if (phone) return;
    if (narrow) {
      setForceExpand((value) => !value);
      return;
    }
    setRailCollapsed((value) => !value);
  }

  return (
    <ChromeTitleProvider defaultTitle={title}>
      <div
        className={`workspace ${effectiveCollapsed ? "rail-collapsed" : ""}${
          phone ? " is-phone" : ""
        }`}
      >
        {!phone ? (
        <Sidebar
          user={user}
          pathname={pathname}
          collapsed={effectiveCollapsed}
          onToggleRail={toggleRail}
          spaceSwitcher={spaceSwitcher}
        />
      ) : null}
      <div className="main">
        <Topbar
          railCollapsed={effectiveCollapsed}
          onToggleRail={toggleRail}
          hideRailToggle={phone}
        />
          <LazyMotion features={domAnimation} strict={false}>
            <motion.div
              key={pathname}
              className="page-wrap"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </LazyMotion>
          <footer>{t("layout.footer_disclaimer")}</footer>
        </div>
        {phone ? (
          <MobileTabBar
            user={user}
            pathname={pathname}
            onPassword={onPassword}
            onLogout={onLogout}
            spaceSwitcher={spaceSwitcher}
          />
        ) : null}
      </div>
    </ChromeTitleProvider>
  );
}
