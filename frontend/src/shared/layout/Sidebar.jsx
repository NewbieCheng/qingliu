import React from "react";
import { Link } from "@/shared/router/index.js";
import { NavIcon, RailToggleIcon } from "@/shared/ui/icons.jsx";
import { toast } from "@/shared/ui/toast-api.js";
import { isQingliuAdmin } from "@/shared/lib/constants.js";
import { NAVIGATION, isNavItemActive } from "./navigation.js";
import { useI18n } from "@/shared/i18n/index.jsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/ui/Tooltip.jsx";

const TEAM_NAV_LOCKED = "nav.team_locked";

function NavItem({ item, pathname, collapsed, locked = false, label, t }) {
  const active = isNavItemActive(item, pathname);

  // 折叠态：文字被 CSS 隐藏（display:none 后移出无障碍树），故 rail-link 补
  // aria-label 保住可达名称，并用 Radix Tooltip 给提示（替代原生 title，键盘
  // 焦点同样可见）；展开态不挂 Tooltip、不重复弹。锁定项提示团队锁定原因，
  // 普通项提示导航名。aria-current 标当前页（与 .active 视觉态同源）。
  const tooltipText = locked ? t(TEAM_NAV_LOCKED) : label;
  const control = locked ? (
    <button
      type="button"
      className={`rail-link is-locked ${active ? "active" : ""}`}
      title={collapsed ? undefined : label}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      aria-disabled="true"
      onClick={() => toast(t(TEAM_NAV_LOCKED), "warning")}
    >
      <NavIcon kind={item.icon} />
      <span className="rail-link-text">{label}</span>
    </button>
  ) : (
    <Link
      to={item.to}
      className={`rail-link ${active ? "active" : ""}`}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
    >
      <NavIcon kind={item.icon} />
      <span className="rail-link-text">{label}</span>
    </Link>
  );

  if (!collapsed) return control;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent side="right">{tooltipText}</TooltipContent>
    </Tooltip>
  );
}

export function Sidebar({
  user,
  pathname,
  collapsed,
  onToggleRail = null,
  spaceSwitcher = null,
}) {
  const { t } = useI18n();
  const spaceKind = user?.kind || user?.space?.kind || "personal";
  const teamManaged = spaceKind === "team";
  const navLabel = (item) => {
    const key = { "/": "nav.clients", "/recharge": "nav.recharge", "/profile": "nav.profile", "/admin": "nav.admin" }[item.to];
    return key ? t(key) : item.label;
  };
  const groupLabel = (label) => {
    const key = { Workspace: "nav.group.workspace", Account: "nav.group.account", Admin: "nav.group.admin" }[label];
    return key ? t(key) : label;
  };

  // 品牌位：展开显示 logo+字标，收起只剩 logo 图标，名称靠悬停提示（同导航项模式）
  const brandLink = (
    <Link to="/" className="brand" aria-label={t("app.title_suffix")}>
      <img
        className="brand-mark"
        src="/qingliu/brand-mark.svg"
        alt=""
      />
      <span className="brand-word">{t("brand.short")}</span>
    </Link>
  );

  return (
    <TooltipProvider delayDuration={200}>
    <aside className="rail" id="ql-rail">
      <div className="rail-head">
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>{brandLink}</TooltipTrigger>
            <TooltipContent side="right">{t("app.title_suffix")}</TooltipContent>
          </Tooltip>
        ) : (
          brandLink
        )}
        {onToggleRail ? (
          <button
            type="button"
            className="rail-toggle"
            aria-label={collapsed ? t("topbar.expand_rail") : t("topbar.collapse_rail")}
            aria-expanded={!collapsed}
            aria-controls="ql-rail"
            title={collapsed ? t("topbar.expand_rail") : t("topbar.collapse_rail")}
            onClick={onToggleRail}
          >
            <RailToggleIcon collapsed={collapsed} />
          </button>
        ) : null}
      </div>
      <nav className="rail-nav" aria-label={t("nav.main")}>
        {NAVIGATION.filter(
          (group) => !group.adminOnly || isQingliuAdmin(user),
        ).map((group) => (
          <div className="rail-group" key={group.label}>
            <p className="rail-group-label">{groupLabel(group.label)}</p>
            {group.items.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                pathname={pathname}
                collapsed={collapsed}
                locked={item.to === "/admin" && !teamManaged}
                label={navLabel(item)}
                t={t}
              />
            ))}
          </div>
        ))}
      </nav>
      <div className="rail-user">
        {spaceSwitcher ? spaceSwitcher(collapsed) : null}
      </div>
    </aside>
    </TooltipProvider>
  );
}
