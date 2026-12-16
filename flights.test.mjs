import assert from "node:assert/strict";
import { dailyFlight } from "./flights.ts";
import { playScenario } from "./play-scenario.mjs";
await playScenario(async ({ page, advance, click, snap, errors }) => {
  const read = (selector) =>
    page.evaluate((s) => document.querySelector(s).textContent, selector);
  const paused = async () => {
    await page.keyboard.press("Escape");
    assert.equal(await read("h2"), "Przerwa");
  };
  await click("#flights");
  await snap("flights");
  await click("#cozy");
  await advance(16000);
  assert.equal(await read("#lives"), "∞");
  assert.equal(await read("#wind"), "→ 0 m/s");
  await paused();
  await click("#finish");
  assert.equal(await read("h2"), "Spokojny lot");
  await click("#map");
  await click("#precision");
  await advance(315);
  for (let i = 0; i < 11; i++) {
    await page.keyboard.press("Space");
    await advance(405);
  }
  assert.equal(await read("#progress"), "Prezenty • 1");
  await page.keyboard.press("Space");
  await advance(1200);
  assert.equal(await read("h2"), "Próba celności");
  await click("#map");
  await click("#rush");
  await advance(1200);
  await page.keyboard.press("Space");
  await advance(1050);
  assert.equal(await read("#progress"), "Czas • 89 s");
  await paused();
  await advance(1100);
  await click("#resume");
  await advance(120);
  assert.equal(await read("#progress"), "Czas • 89 s");
  await advance(88900);
  assert.equal(await read("h2"), "Wyścig z czasem");
  assert.ok(
    Number(
      await page.evaluate(() => localStorage.getItem("santa.best.rush")),
    ) >= 200,
  );
  await click("#map");
  await click("#daily");
  await advance(1000);
  assert.match(await read("#progress"), /Trasa dnia.*24/);
  await advance(17000);
  assert.equal(await read("h2"), "Trasa dnia");
  const date = "2026-12-15";
  assert.deepEqual(dailyFlight(date), dailyFlight(date));
  assert.notEqual(dailyFlight(date).street, dailyFlight("2026-12-16").street);
  assert.equal(dailyFlight(date).street.replace(/[a-z]/g, "").length, 16);
  assert.deepEqual(errors, []);
  console.log("Cozy, precision, timed and daily flights OK");
});
