import { chromium } from "playwright-core";
const exe =
  process.env.QL_CHROMIUM_PATH ||
  "C:/Users/Administrator/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const ADMIN = {
  id: 2, display: "清流管理员", email: "qingliu-admin@bujiaban.cn", role: "admin",
  permissions: ["qingliu.admin"], service_role: "admin", kind: "team",
  space: { kind: "team", id: 2 }, space_name: "清流内部账号", role_label: "团队成员",
};
const CASE = {
  customer: { id: 1, name: "1215", created: "2026-12-14T10:00:00Z" },
  fields: {}, source: "bank", start: "2026-01-01", end: "2026-12-10", choices: ["bank"],
  docs: [{ id: 1, name: "a.pdf", row_count: 10, meta: { subject_name: "李红星", pages: 1, rows: 10, status: "success" } }],
  row_count: 1071,
  problems: [
    "资料归属未确认：6230399991052854896-202611130927519.pdf",
    "资料归属未确认：6230399991052854896-202611131123190.pdf",
    "当前范围无可用交易",
    "统计期间与资料完整性未确认",
    "持有关系未确认：6230399991052854896-202611130927519.pdf",
    "复核规则尚未确认",
  ],
  summary: {
    total: 0, original_income: 0, scope_excluded_income: 0, quarantined_income: 0,
    income: 0, included: 0, invalid_income: 0,
    average: 0, month_count: 12, complete_month_average: null, complete_month_count: 10,
    quarters: {}, monthly: [],
  },
  transactions: [], accounts: [], periods: [], rows: [], reports: [],
};
const ROUTES = [
  [/\/api\/me/, { csrf: "test", user: ADMIN }],
  [/\/api\/spaces/, { items: [{ kind: "team", id: 2, name: "清流内部账号", current: true, status: "active" }] }],
  [/\/api\/balance/, { points_balance: 4000, period_points_balance: 496 }],
  [/\/api\/clients\/[^/?]+(\?|$)/, CASE],
];
const browser = await chromium.launch({ executablePath: exe, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 160)));
await page.route((u) => u.pathname.startsWith("/api/"), async (route) => {
  const url = route.request().url();
  const hit = ROUTES.find(([re]) => re.test(url));
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(hit ? hit[1] : {}) });
});
await page.goto("http://127.0.0.1:5173/clients/c1?step=report", { waitUntil: "networkidle" });
await page.waitForSelector(".report-panel", { timeout: 9000 }).catch(() => console.log("no panel"));
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  const box = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height) };
  };
  const actions = box(".report-submit-actions");
  const formal = box(".report-formal");
  return {
    panel: box(".report-panel"),
    notice: box(".report-notice"),
    list: box(".report-notice-list"),
    actions,
    formal,
    actionsToFormalGap: actions && formal ? Math.round(formal.top - actions.bottom) : null,
    activeTab: document.querySelector(".report-tab.is-active")?.innerText?.replace(/\s+/g, " "),
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "../.local/shots/report-void-fixed.png", clip: { x: 180, y: 0, width: 1260, height: 900 } });
await context.close();
await browser.close();
console.log("done");
