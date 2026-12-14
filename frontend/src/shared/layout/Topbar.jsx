import React from "react";
import { useChromeTitle } from "./ChromeTitle.jsx";

const TITLE_MAX_CHARS = 12;

function truncateTitle(value, max = TITLE_MAX_CHARS) {
  const chars = Array.from(String(value || "").trim());
  if (chars.length <= max) return chars.join("");
  return `${chars.slice(0, max).join("")}…`;
}

// 顶栏：标题 + 按需配件（如个人信息页签）；积分已迁到侧栏 SpaceSwitcher。
// 侧栏展开钮不在顶栏常驻：展开时在侧栏品牌右侧，收起时悬停 logo 才浮出（见 Sidebar）。
export function Topbar({ railCollapsed }) {
  const { title, accessoryHostRef, centerHostRef, rightHostRef } = useChromeTitle();
  const displayTitle = title ? truncateTitle(title) : "";

  return (
    <header className="topbar">
      <div className="topbar-copy" data-rail-collapsed={railCollapsed || undefined}>
        <div className="topbar-heading">
          {displayTitle ? (
            <h1 className="topbar-page-title" title={title}>
              {displayTitle}
            </h1>
          ) : null}
        </div>
        <div className="topbar-accessory" ref={accessoryHostRef} />
      </div>
      <div className="topbar-center" ref={centerHostRef} />
      <div className="topbar-links" ref={rightHostRef} />
    </header>
  );
}
