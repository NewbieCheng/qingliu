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
  problems: ["仍有交易疑点未处理", "统计期间与资料完整性未确认"],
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
  const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height) }; };
  const chain = {};
  for (const [n, s] of [["tabBody", ".report-tab-body"], ["form", ".report-formal"], ["fieldset", ".report-formal fieldset"], ["field", ".report-formal .field"]]) {
    const el = document.querySelector(s);
    if (el) { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); chain[n] = { h: Math.round(b.height), display: cs.display, flex: cs.flexGrow + "/" + cs.flexShrink + "/" + cs.flexBasis }; }
  }
  const fs = document.querySelector(".report-formal fieldset");
  const ff = document.querySelector(".report-formal .form-footer");
  const ffb = ff?.getBoundingClientRect();
  const fcs = ff ? getComputedStyle(ff) : null;
  return { notice: r(".report-notice"), list: r(".report-notice-list"), textarea: r(".report-formal textarea"), panel: r(".report-panel"), chain,
    fieldsetClientH: fs ? Math.round(fs.clientHeight) : null,
    formFooter: ffb ? { top: Math.round(ffb.top), bottom: Math.round(ffb.bottom), marginTop: fcs.marginTop } : null };
});
console.log(JSON.stringify(info));
const probe = await page.evaluate(() => {
  const fs = document.querySelector(".report-formal fieldset");
  const field = document.querySelector(".report-formal .field");
  const fcs = getComputedStyle(field);
  const scs = getComputedStyle(fs);
  const rowsBefore = scs.gridTemplateRows;
  field.style.height = "100%";
  const h100 = Math.round(field.getBoundingClientRect().height);
  field.style.height = "";
  return {
    fieldParent: field.parentElement === fs,
    gridTemplateRows: rowsBefore,
    fieldH100: h100,
    fsH: Math.round(fs.getBoundingClientRect().height),
  };
});
console.log("PROBE", JSON.stringify(probe));
await page.screenshot({ path: "../.local/shots/notice-cap.png", clip: { x: 180, y: 0, width: 1260, height: 900 } });
await context.close();
await browser.close();
console.log("done");
