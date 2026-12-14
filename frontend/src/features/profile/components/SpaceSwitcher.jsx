import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "@/shared/ui/toast-api.js";
import {
  BuildingIcon,
  CheckIcon,
  ChevronDownIcon,
  LockIcon,
  LogOutIcon,
  UserIcon,
  WalletIcon,
} from "@/shared/ui/icons.jsx";
import { navigate } from "@/shared/router/index.js";
import { useI18n } from "@/shared/i18n/index.jsx";
import { invalidateAll, invalidateBalance, queryBalance, querySpaces } from "@/app/queries/index.js";
import {
  availablePoints,
  periodExpiresAt,
  periodPoints,
  permanentPoints,
} from "@/shared/lib/billing.js";
import { enableSpace, switchSpace } from "../api.js";
import { LogoutConfirmDialog } from "../LogoutConfirmDialog.jsx";

const SPACE_KIND = {
  personal: {
    label: "space.personal",
    short: "space.personal_short",
    hint: "space.personal_hint",
  },
  team: {
    label: "space.team",
    short: "space.team_short",
    hint: "space.team_hint",
  },
  platform: {
    label: "space.platform",
    short: "space.platform_short",
    hint: "space.platform_hint",
  },
};

function spaceTitle(item, t) {
  if (item?.name) return item.name;
  return t(SPACE_KIND[item?.kind]?.label || "space.generic");
}

function spaceDetail(item, t) {
  if (!item || item.kind === "personal") return t(SPACE_KIND.personal.hint);
  if (item.kind === "platform") return t(SPACE_KIND.platform.hint);
  const role = item.role_label || t("space.member");
  return `${role} · ${t(SPACE_KIND.team.hint)}`;
}

function SpaceGlyph({ kind }) {
  if (kind === "team") return <BuildingIcon size={15} />;
  return <UserIcon size={15} />;
}

function formatPoints(value) {
  return Number(value).toLocaleString();
}

/**
 * 侧栏底部空间入口（下拉菜单，向上展开）：
 * - 展开：头像 + 姓名 + 当前空间名 + 可用积分（种类进弹层/悬停，触发器不重复徽标）
 * - 收栏：只留圆形缩写，避免挤出栏宽遮挡主区；悬停看空间名与积分明细
 * - 点开为锚定菜单：账号头 + 空间选项（当前打勾）+ 修改密码/去充值/退出登录
 */
export function SpaceSwitcher({ user, collapsed = false, onPassword = null }) {
  const { t } = useI18n();
  const listId = useId();
  const hoverTimer = useRef(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [hoverDetail, setHoverDetail] = useState(false);
  const [items, setItems] = useState([]);
  const [warn, setWarn] = useState("");
  const [busy, setBusy] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [points, setPoints] = useState(null);
  const [balance, setBalance] = useState(null);

  const initials = (user?.display || t("space.user_initial")).slice(0, 1);
  const accountLine = user?.email || (user?.role ? t(`role.${user.role}`) : t("space.account"));

  const loadSpaces = useCallback(async () => {
    try {
      const payload = await querySpaces();
      // 清流不支持平台空间：后端切过去会 400，列表里露出只会让人狂点报错。
      const next = (payload?.items ?? []).filter(
        (item) => item?.kind !== "platform",
      );
      setItems(next);
      setWarn(payload?.warn ?? "");
    } catch (error) {
      setWarn(error.message || t("space.load_failed"));
      setItems([]);
    } finally {
      setLoaded(true);
    }
  }, [t]);

  const loadBalance = useCallback(async (force = false) => {
    try {
      if (force) invalidateBalance();
      const data = await queryBalance({ force });
      setPoints(availablePoints(data));
      setBalance(data);
    } catch {
      setPoints(null);
      setBalance(null);
    }
  }, []);

  useEffect(() => {
    void loadSpaces();
    void loadBalance();
    const onChanged = () => void loadBalance(true);
    window.addEventListener("ql:balance-changed", onChanged);
    return () => {
      window.removeEventListener("ql:balance-changed", onChanged);
      if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    };
  }, [loadSpaces, loadBalance]);

  useEffect(() => {
    if (!open) return undefined;
    void loadSpaces();
  }, [open, loadSpaces]);

  // 菜单在区外点击 / Escape 时关闭，焦点还给触发器
  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const current =
    items.find((item) => item.current) ||
    (user
      ? {
          kind: user.space?.kind || user.kind || "personal",
          id: user.space?.id || 0,
          name: user.space_name,
          role_label: user.role_label,
          current: true,
        }
      : null);

  const currentKind = current?.kind || "personal";
  const currentTitle = spaceTitle(current, t);
  const currentDetail = spaceDetail(current, t);
  const permanent = permanentPoints(balance);
  const period = periodPoints(balance);
  const expires = periodExpiresAt(balance);
  const hasPeriod = period > 0;
  const pointsLabel = points === null ? "—" : formatPoints(points);
  const showDetail = hoverDetail && !open && points !== null;

  function openDetailSoon() {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHoverDetail(true), 80);
  }

  function closeDetailSoon() {
    if (hoverTimer.current) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHoverDetail(false), 120);
  }

  async function onSwitch(item) {
    if (item.current || busy) return;
    const key = `switch:${item.kind}:${item.id}`;
    setBusy(key);
    try {
      await switchSpace(item.kind, item.id);
      invalidateAll();
      toast(t("space.switched"));
      window.location.reload();
    } catch (error) {
      toast(error.message, "error");
      setBusy("");
    }
  }

  async function onEnable(item) {
    if (busy) return;
    const key = `enable:${item.kind}:${item.id}`;
    setBusy(key);
    try {
      const payload = await enableSpace(item.kind, item.id);
      setItems(payload?.items ?? []);
      toast(t("space.enabled"));
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusy("");
    }
  }

  return (
    <div
      ref={rootRef}
      className={`rail-space${collapsed ? " is-compact" : ""}${open ? " is-open" : ""}${
        showDetail ? " is-detail" : ""
      }`}
      onMouseEnter={openDetailSoon}
      onMouseLeave={closeDetailSoon}
      onFocus={openDetailSoon}
      onBlur={closeDetailSoon}
    >
      <button
        ref={triggerRef}
        type="button"
        className="rail-space-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-describedby={showDetail ? `${listId}-points` : undefined}
        aria-label={t("space.open_switcher", { title: currentTitle })}
        title={
          collapsed
            ? `${currentTitle} · ${currentDetail} · ${t("topbar.points")} ${pointsLabel}`
            : `${currentTitle} · ${currentDetail}`
        }
        onClick={() => {
          setHoverDetail(false);
          setOpen((value) => !value);
        }}
      >
        <span className="rail-avatar" aria-hidden="true">
          {initials}
        </span>
        {!collapsed ? (
          <>
            <span className="rail-space-copy">
              <strong className="rail-space-user">{user?.display || t("space.user")}</strong>
              <span className="rail-space-now">{currentTitle}</span>
            </span>
            <span className="rail-space-side">
              <span className="rail-space-points" aria-hidden={showDetail ? "true" : undefined}>
                <span className="rail-space-points-label">{t("topbar.points")}</span>
                <strong>{pointsLabel}</strong>
              </span>
              <span className="rail-space-chevron" aria-hidden="true">
                <ChevronDownIcon size={12} />
              </span>
            </span>
          </>
        ) : null}
      </button>

      {showDetail ? (
        <div
          className="rail-points-pop"
          id={`${listId}-points`}
          role="tooltip"
          onMouseEnter={openDetailSoon}
          onMouseLeave={closeDetailSoon}
        >
          {collapsed ? (
            <p className="rail-points-pop-space">
              <em>{t(SPACE_KIND[currentKind]?.short || "space.generic")}</em>
              <span>{currentTitle}</span>
            </p>
          ) : null}
          <div className="rail-points-pop-head">
            <span>{t("billing.available_points")}</span>
            <strong>{formatPoints(points)}</strong>
          </div>
          <div className="rail-points-pop-buckets">
            <div className="rail-points-pop-bucket">
              <span>{t("billing.permanent")}</span>
              <strong>{formatPoints(permanent)}</strong>
              <em>{t("billing.no_expiry")}</em>
            </div>
            <div className={`rail-points-pop-bucket${hasPeriod ? "" : " is-empty"}`}>
              <span>{t("billing.temporary")}</span>
              <strong>{formatPoints(period)}</strong>
              <em>
                {hasPeriod && expires
                  ? t("rail.points.expire_at", { at: expires.toLocaleDateString() })
                  : t("billing.none")}
              </em>
            </div>
          </div>
          <p className="rail-points-pop-hint">
            {hasPeriod ? t("billing.hint_with_period") : t("billing.hint_no_period")}
          </p>
        </div>
      ) : null}

      {open ? (
        <div className="rail-space-menu" role="menu" aria-label={t("space.switch_title")}>
          <div className="rail-space-menu-account">
            <span className="rail-space-menu-email">{accountLine}</span>
            <span className="rail-space-menu-current">
              {t("space.current", {
                kind: t(SPACE_KIND[currentKind]?.short || "space.generic"),
                title: currentTitle,
              })}
            </span>
          </div>
          <div className="rail-space-menu-group" role="group" aria-label={t("space.available")}>
            {items.map((item) => {
              const key = `${item.kind}:${item.id}`;
              const selected = Boolean(item.current);
              const locked = item.status === "locked";
              const removed = item.status === "removed";
              const switching = busy === `switch:${key}`;
              const enabling = busy === `enable:${key}`;
              return (
                  <button
                    key={key}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    className={`rail-space-menu-item rail-space-menu-option${selected ? " is-current" : ""}${
                      locked || removed ? " is-muted" : ""
                    }`}
                    disabled={selected || removed || Boolean(busy)}
                    onClick={() => {
                      if (locked) {
                        void onEnable(item);
                        return;
                      }
                      void onSwitch(item);
                    }}
                  >
                    <span className="rail-space-menu-option-icon" aria-hidden="true">
                      <SpaceGlyph kind={item.kind} />
                    </span>
                    <span className="rail-space-menu-option-copy">
                      <strong>{spaceTitle(item, t)}</strong>
                      <span>{spaceDetail(item, t)}</span>
                    </span>
                    <span className="rail-space-menu-option-meta">
                      {selected ? (
                        <CheckIcon size={14} />
                      ) : removed ? (
                        t("space.removed")
                      ) : locked ? (
                        enabling ? t("space.enabling") : t("space.enable")
                      ) : switching ? (
                        t("space.switching")
                      ) : (
                        t(SPACE_KIND[item.kind]?.short || "space.generic")
                      )}
                    </span>
                  </button>
              );
            })}
          </div>
          {!loaded ? <p className="rail-space-menu-warn">{t("space.loading")}</p> : null}
          {loaded && items.length === 0 ? (
            <p className="rail-space-menu-warn">{warn || t("space.no_other")}</p>
          ) : null}
          {loaded && items.length > 0 && warn ? (
            <p className="rail-space-menu-warn">{warn}</p>
          ) : null}
          <div className="rail-space-menu-sep" role="separator" />
          <button
            type="button"
            className="rail-space-menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onPassword?.();
            }}
          >
            <LockIcon size={15} />
            {t("profile.change_password")}
          </button>
          <button
            type="button"
            className="rail-space-menu-item"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate("/recharge");
            }}
          >
            <WalletIcon size={15} />
            {t("profile.top_up")}
          </button>
          <div className="rail-space-menu-sep" role="separator" />
          <button
            type="button"
            className="rail-space-menu-item is-danger"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setLogoutOpen(true);
            }}
          >
            <LogOutIcon size={15} />
            {t("auth.sign_out")}
          </button>
        </div>
      ) : null}
      {logoutOpen ? (
        <LogoutConfirmDialog
          onClose={() => {
            setLogoutOpen(false);
            setOpen(true);
          }}
        />
      ) : null}
    </div>
  );
}
