import { chromium } from "playwright-core";
const exe =
  process.env.QL_CHROMIUM_PATH ||
  "C:/Users/Administrator/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const ADMIN = {
  id: 2, display: "清流管理员", email: "qingliu-admin@bujiaban.cn", role: "admin",
  permissions: ["qingliu.admin"], service_role: "admin", kind: "team",
  space: { kind: "team", id: 2 }, space_name: "清流内部账号", role_label: "团队成员",
};
const ALL = [
  { id: "c1", name: "鲁家泉流水", created: "2026-12-14T20:37:00Z", doc_count: 5, running: 0 },
  { id: "c2", name: "客户2", created: "2026-12-14T20:37:00Z", doc_count: 3, running: 0 },
];
const MEMBERS = [
  { id: 11, workbench_user_id: 101, display: "陈小明", role: "sales" },
  { id: 12, workbench_user_id: 102, display: "王芳", role: "reviewer" },
  { id: 13, workbench_user_id: 103, display: "李强", role: "admin" },
];
async function fulfill(route, body, status = 200) {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}
async function mockApi(route) {
  const req = route.request();
  const url = new URL(req.url());
  const path = url.pathname;
  if (path === "/api/me") return fulfill(route, { csrf: "test", user: ADMIN });
  if (path === "/api/spaces") {
    return fulfill(route, { items: [{ kind: "team", id: 2, name: "清流内部账号", current: true, status: "active" }] });
  }
  if (path === "/api/balance") return fulfill(route, { points_balance: 4000, period_points_balance: 496 });
  if (path === "/api/admin") return fulfill(route, { users: MEMBERS });
  if (path === "/api/clients" && req.method() === "GET") {
    return fulfill(route, { clients: ALL, count: ALL.length, page: 1, page_size: 20 });
  }
  if (/^\/api\/clients\/[^/]+\/grant$/.test(path)) return fulfill(route, { ok: true });
  return fulfill(route, {});
}
const browser = await chromium.launch({ executablePath: exe, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 200)));
page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE:", m.text().slice(0, 200)); });
await page.route((u) => u.pathname.startsWith("/api/"), mockApi);
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.waitForSelector(".client-card .client-card-actions .btn", { timeout: 9000 }).catch(() => console.log("no grant btn"));
await page.locator(".client-card .client-card-actions .btn").first().click();
await page.waitForSelector(".clients-access-dialog", { timeout: 8000 }).catch(() => console.log("no dialog"));
await page.waitForSelector(".clients-member", { timeout: 8000 }).catch(() => console.log("no members"));
await page.waitForTimeout(500);
await page.locator(".clients-member").nth(1).click();
await page.waitForTimeout(300);
const info = await page.evaluate(() => {
  const checked = document.querySelector(".clients-member input:checked");
  const seg = document.querySelector(".clients-action-opt input:checked");
  const dlg = document.querySelector(".clients-access-dialog")?.getBoundingClientRect();
  return {
    checkedMember: checked?.closest(".clients-member")?.querySelector("strong")?.innerText,
    checkedAction: seg?.value,
    dialogW: dlg ? Math.round(dlg.width) : null,
    memberCount: document.querySelectorAll(".clients-member").length,
  };
});
console.log(JSON.stringify(info));
await page.screenshot({ path: "../.local/shots/auth-dialog-new.png" });
await context.close();
await browser.close();
console.log("done");
