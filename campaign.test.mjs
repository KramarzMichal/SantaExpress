import assert from "node:assert/strict";
import { chromium } from "playwright";
import { routes, stopAt, rating } from "./routes.ts";
import { pathToFileURL } from "node:url";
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
  await click("#routes");
  await advance(1);
  assert.equal(await page.locator("#levels button:enabled").count(), 1);
  assert.equal(await page.locator("#levels button").count(), routes.length);
  await snap("lapland");
  await click("#levels button");
  await advance(10000);
  assert.equal(await page.textContent("h2"), "Koniec trasy");
  await click("#map");
  assert.equal(await page.locator("#levels button:enabled").count(), 1);
  await click("#levels button");
  for (const [i, route] of routes.entries()) {
    const { speed, street, wind } = route;
    assert.match(street, /^[ABCDabcd]+$/);
    assert.equal(rating(0, 0, street), 0);
    assert.equal(rating(1, 0, street), 1);
    assert.equal(rating(3, 0, street), 2);
    let elapsed = 0;
    const to = async (ms) => {
      await advance(ms - elapsed);
      elapsed = ms;
    };
    // Aim using the horizontal speed of the gift and the wind at release.
    for (let j = 0; j < street.length; j++) {
      const stop = stopAt(street, j);
      if (!stop.good) continue;
      const flight = Math.sqrt((9 - 0.68 - stop.height) / 9);
      const target = 8 + j * 6.65;
      let x = target - speed * 0.84 * flight;
      for (let k = 0; k < 4; k++)
        x =
          target -
          speed * 0.84 * flight -
          0.5 * Math.round(wind * Math.sin(x * 0.066)) * flight * flight;
      await to(Math.round((x / speed) * 1000));
      await page.keyboard.press("Space");
      if (i === 0 && j === 0) {
        await to(elapsed + 875);
        await snap("first-delivery");
      }
    }
    await to(Math.ceil(((10 + 6.65 * (street.length - 1)) / speed) * 1000));
    console.log(i + 1, await page.textContent("#message"));
    assert.equal(
      await page.textContent("h2"),
      i === routes.length - 1 ? "Laponia ukończona!" : "Trasa ukończona!",
    );
    assert.equal(await page.textContent(".stars"), "★★★");
    if (i === 0) {
      await snap("results");
      await page.reload();
      await advance(90);
      await click("#routes");
      assert.equal(await page.locator("#levels button:enabled").count(), 2);
      assert.equal(
        await page.textContent("#levels button:first-child small"),
        "★★★",
      );
      await click("#levels button:nth-child(2)");
      await page.setViewportSize({ width: 400, height: 225 });
    } else await click("#resume");
  }
  assert.equal(
    await page.locator("#levels button:enabled").count(),
    routes.length,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
