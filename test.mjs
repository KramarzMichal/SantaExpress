import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    let next, now;
    window.requestAnimationFrame = (fn) => {
      next = fn;
      return 1;
    };
    window.step = (n, dt = 80) => {
      now ??= performance.now();
      while (n--) next((now += dt));
    };
  });
  await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href);
  const step = (n) => page.evaluate((n) => window.step(n), n);
  await page.waitForTimeout(120);
  await step(1);
  await page.screenshot({ path: "phone.png" });
  await page.evaluate(() => document.querySelector("#start").click());
  await step(15);
  await page.dispatchEvent("#drop", "pointerdown");
  await step(9);
  console.log(await page.textContent("#points"));
  assert.match(await page.textContent("#points"), /200/);
  await page.keyboard.press("Escape");
  assert.equal(await page.textContent("h2"), "Przerwa");
  await page.keyboard.press("Escape");
  await step(9);
  await page.keyboard.press("Space");
  await step(10);
  assert.equal(await page.textContent("#lives"), "♥♥");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(120);
  await step(1);
  await page.screenshot({ path: "portrait.png" });
  await page.setViewportSize({ width: 400, height: 225 });
  // Fly above the random pickup so a shield cannot delay game over.
  await page.keyboard.down("ArrowUp");
  await step(6);
  await page.keyboard.up("ArrowUp");
  await step(49);
  assert.equal(await page.textContent("h2"), "Koniec trasy");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(120);
  await step(1);
  assert.equal(await page.textContent("#lives"), "♥♥♥");
  // Replay the first five green chimneys on the fixed opening stretch.
  let elapsed = 80;
  const advanceTo = async (ms) => {
    await page.evaluate((delta) => {
      window.step(Math.floor(delta / 80));
      if (delta % 80) window.step(1, delta % 80);
    }, ms - elapsed);
    elapsed = ms;
  };
  for (const ms of [1200, 4000, 5460, 8010, 9460]) {
    await advanceTo(ms);
    await page.keyboard.press("Space");
  }
  // The next green chimney must score without input, even with a pickup active.
  const score = async () =>
    Number((await page.textContent("#points")).split(" ")[1]);
  await advanceTo(12000);
  const before = await score();
  await advanceTo(12800);
  assert.ok((await score()) >= before + 200, "Magic delivery did not score");
  assert.equal(await page.textContent("#lives"), "♥♥♥");
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}
