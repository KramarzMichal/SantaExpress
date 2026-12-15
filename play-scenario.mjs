import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
export async function playScenario(run) {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: process.env.PREVIEW
        ? { width: 960, height: 540 }
        : { width: 400, height: 225 },
    });
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      let next, now;
      window.requestAnimationFrame = (fn) => {
        next = fn;
        return 1;
      };
      window.elapse = (ms) => {
        now ??= performance.now();
        while (ms > 0) {
          const delta = Math.min(90, ms);
          next((now += delta));
          ms -= delta;
        }
      };
    });
    const click = (selector) =>
      page.evaluate((s) => document.querySelector(s).click(), selector);
    // Give software WebGL a chance to drain its queue between bursts of frames.
    const advance = async (ms) => {
      while (ms > 0) {
        const batch = Math.min(900, ms);
        await page.evaluate((n) => window.elapse(n), batch);
        ms -= batch;
      }
    };
    const snap = async (name) => {
      if (process.env.PREVIEW) await page.screenshot({ path: name + ".png" });
    };
    await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href);
    await advance(90);
    await run({ page, advance, click, snap, errors });
  } finally {
    await browser.close();
  }
}
