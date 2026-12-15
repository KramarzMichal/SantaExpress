import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 608 } });
page.on("pageerror", console.log);
page.on("console", (m) => console.log(m.text().slice(0, 200)));
await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href);
await page.waitForTimeout(1100);
await page.screenshot({ path: "menu.png" });
await page.click("#start", { timeout: 5000 });
await page.waitForTimeout(650);
await page.keyboard.press("Space");
await page.screenshot({ path: "play.png" });
await browser.close();
