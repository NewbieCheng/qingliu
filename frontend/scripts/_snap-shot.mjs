import { chromium } from "playwright-core";
const exe =
  process.env.QL_CHROMIUM_PATH ||
  "C:/Users/Administrator/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const browser = await chromium.launch({ executablePath: exe, headless: true });
const page = await browser.newPage({ viewport: { width: 1020, height: 1400 } });
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message.slice(0, 160)));
await page.goto("file:///F:/Dev/Desktop-Projects/qingliu-workspace/.local/shots/sample-report.html", { waitUntil: "load" });
await page.waitForTimeout(400);
const h = await page.evaluate(() => document.querySelector(".sheet")?.getBoundingClientRect().height);
console.log("sheetH", Math.round(h || 0));
await page.screenshot({ path: "../.local/shots/report-snapshot-new.png", fullPage: true });
await contextClose(browser);
async function contextClose(b) { await b.close(); }
console.log("done");
