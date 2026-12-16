import assert from "node:assert/strict";
import {
  routes,
  stopAt,
  rating,
  chapters,
  chapterAt,
  breeze,
  chapterSize,
} from "./routes.ts";
import { playScenario } from "./play-scenario.mjs";
await playScenario(async ({ page, advance, click, snap, errors }) => {
  await click("#routes");
  await advance(1);
  assert.equal(await page.locator("#levels button:enabled").count(), 1);
  assert.equal(await page.locator("#levels button").count(), chapterSize);
  await click(".chapter:last-child");
  assert.equal(await page.locator("#levels button:enabled").count(), 0);
  await click(".chapter:first-child");
  await snap("lapland");
  await click("#levels button");
  await page.keyboard.down("Shift");
  await advance(1800);
  assert.match(await page.textContent("#progress"), /1 \/ 6/);
  await page.keyboard.up("Shift");
  await advance(1200);
  assert.equal(await page.getAttribute("#boost", "aria-pressed"), "false");
  await advance(7000);
  assert.equal(await page.textContent("h2"), "Koniec trasy");
  await click("#map");
  assert.equal(await page.locator("#levels button:enabled").count(), 1);
  await click("#levels button");
  for (const [i, route] of routes.entries()) {
    const { speed, street, wind } = route;
    assert.match(street, /^[A-Fa-f]+$/);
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
          0.5 * breeze(i, x, wind) * flight * flight;
      await to(Math.round((x / speed) * 1000));
      await page.keyboard.press("Space");
      if (i === chapterSize && j === 0) await snap("rynek");
      if (i === 2 * chapterSize && j === 0) await snap("alps");
      if (i === 3 * chapterSize && j === 0) await snap("london");
      if (i === 4 * chapterSize && j === 0) await snap("paris");
      if (i === 0 && j === 0) {
        await to(elapsed + 875);
        await snap("first-delivery");
      }
    }
    await to(Math.ceil(((10 + 6.65 * (street.length - 1)) / speed) * 1000));
    console.log(i + 1, await page.textContent("#message"));
    assert.equal(
      await page.textContent("h2"),
      (i + 1) % chapterSize === 0
        ? "Ukończono • " + chapters[chapterAt(i)]
        : "Trasa ukończona!",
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
      if (!process.env.PREVIEW)
        await page.setViewportSize({ width: 400, height: 225 });
    } else await click("#resume");
  }
  assert.equal(
    await page.locator("#levels button:enabled").count(),
    chapterSize,
  );
  // Simulate an existing Lapland player upgrading from the first save format.
  await page.evaluate(() => {
    localStorage.removeItem("santa.stars");
    localStorage.setItem("santa.lapland", JSON.stringify(Array(10).fill(2)));
  });
  await page.reload();
  await advance(90);
  await click("#routes");
  assert.match(await page.textContent("h2"), /Polska/);
  assert.equal(await page.locator("#levels button:enabled").count(), 1);
  await click(".chapter:first-child");
  assert.match(await page.textContent("#message"), /20 \/ 30/);
  assert.deepEqual(errors, []);
});
