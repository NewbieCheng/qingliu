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
await page.waitForSelector(".report-notice-list li", { timeout: 9000 }).catch(() => console.log("no list"));
await page.waitForTimeout(700);
const info = await page.evaluate(() => {
  const lis = [...document.querySelectorAll(".report-notice-list li")];
  return lis.slice(0, 3).map((li) => {
    const reason = li.querySelector(".report-notice-reason");
    const range = document.createRange();
    range.selectNodeContents(reason);
    const rr = range.getBoundingClientRect();
    const lr = li.getBoundingClientRect();
    const cs = getComputedStyle(li, "::before");
    return {
      liTopOffsetOfReason: Math.round(rr.top - lr.top),
      reasonCenterFromLiTop: Math.round(rr.top + rr.height / 2 - lr.top),
      dotPosition: cs.position,
      dotMarginTop: cs.marginTop,
    };
  });
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "../.local/shots/report-dot.png", clip: { x: 180, y: 90, width: 1260, height: 640 } });
await context.close();
await browser.close();
console.log("done");
