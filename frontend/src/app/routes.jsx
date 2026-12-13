import React, { lazy } from "react";
import { LoginPage } from "@/pages/login/LoginPage.jsx";
import { ClientsPage } from "@/pages/clients/ClientsPage.jsx";

// 路由懒加载：登录与客户列表是首屏入口保持直载；其余页面（尤其底稿重组件群）
// 按路由拆 chunk，首屏只下当前页代码。命名导出统一转 default 供 React.lazy 使用。
const CasePage = lazy(() =>
  import("@/pages/case/CasePage.jsx").then((m) => ({ default: m.CasePage })),
);
const ParsePage = lazy(() =>
  import("@/pages/parse/ParsePage.jsx").then((m) => ({ default: m.ParsePage })),
);
const RechargePage = lazy(() =>
  import("@/pages/recharge/RechargePage.jsx").then((m) => ({ default: m.RechargePage })),
);
const ProfilePage = lazy(() =>
  import("@/pages/profile/ProfilePage.jsx").then((m) => ({ default: m.ProfilePage })),
);
const AdminPage = lazy(() =>
  import("@/pages/admin/AdminPage.jsx").then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found/NotFoundPage.jsx").then((m) => ({ default: m.NotFoundPage })),
);

export const ROUTES = [
  {
    path: "/login",
    page: LoginPage,
    public: true,
    chrome: false,
    titleKey: "route.login",
  },
  {
    path: "/",
    page: ClientsPage,
    titleKey: "nav.clients",
  },
  {
    path: "/clients/:cid",
    page: CasePage,
    titleKey: "route.case",
  },
  {
    path: "/clients/:cid/parse",
    page: ParsePage,
    titleKey: "route.parse",
  },
  {
    path: "/recharge",
    page: RechargePage,
    titleKey: "nav.recharge",
  },
  {
    path: "/profile",
    page: ProfilePage,
    titleKey: "nav.profile",
  },
  {
    path: "/admin",
    page: AdminPage,
    titleKey: "nav.admin",
    roles: ["admin"],
  },
  {
    path: "*",
    page: NotFoundPage,
    titleKey: "route.not_found",
  },
];
