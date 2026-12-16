import {
  routes,
  heights,
  rating,
  stopAt,
  readStars,
  chapterAt,
  breeze,
  chapterSize,
  chapters,
  hints,
  parisScale,
} from "./routes";
import { flights, dailyFlight, bestKey, bestFor, type Flight } from "./flights";
import * as T from "three";
import "./style.css";
import { backdrop } from "./sky";
import {
  house,
  gift,
  pine,
  sleigh,
  lamp,
  snowman,
  snowbank,
  resident,
  marketTree,
  gondolaLift,
} from "./models";
const $ = (id: string) => document.getElementById(id)!;
const renderer = new T.WebGLRenderer({ canvas: $("world"), antialias: true });
const scene = new T.Scene(),
  cam = new T.OrthographicCamera();
const ctx = ($("fx") as HTMLCanvasElement).getContext("2d")!;
const sun = new T.DirectionalLight(0xffeed9, 2.25);
sun.position.set(6, 9, 5);
const rim = new T.DirectionalLight(0x9ddfff, 3);
rim.position.set(-4, 5, -4);
scene.add(sun, rim, new T.HemisphereLight(0xd0eaff, 0xffb7da, 1.66));
const deliveryLight = new T.PointLight(0xffaa43, 0, 5);
const magicLight = new T.PointLight(0x66edff, 0, 7);
scene.add(deliveryLight, magicLight);
const hero = sleigh(scene);
const spruce = marketTree(scene);
const cable = gondolaLift(scene);
const library = new T.Group();
const children = Array.from({ length: 4 }, (_, i) => resident(library, i));
const buildings = new Map<number, T.Group[]>();
function facade(chapter: number, index: number) {
  const style = chapter < 0 || chapter === 2 ? 0 : chapter;
  if (!buildings.has(style))
    buildings.set(
      style,
      Array.from({ length: 4 }, (_, i) => house(library, i, style)),
    );
  return buildings.get(style)![index % 4].clone();
}
const drift = snowbank(library),
  streetLamp = lamp(library),
  frosty = snowman(library);
const houses = Array.from({ length: 10 }, (_, i) => {
  const o = new T.Group();
  const building = facade(0, i);
  o.add(building);
  const child = children[i % 4].clone();
  child.position.set(-1.22, -2.16, 1.94);
  child.rotation.y = -0.24;
  o.add(child);
  const street = drift.clone();
  const hasLamp = i % 2 === 1;
  const decoration = (hasLamp ? streetLamp : frosty).clone();
  decoration.position.set(2.36, 0.117, 0);
  street.add(decoration);
  o.add(street);
  return {
    o,
    building,
    child,
    index: i,
    street,
    hasLamp,
    childArm: child.getObjectByName("mitten")!,
    snowArm: decoration.getObjectByName("mitten"),
    good: true,
    done: false,
    flash: 0,
  };
});
const enchantedPack = gift(scene, "#ffc132");
scene.add(...houses.map((h) => h.o));
const tree = pine(scene),
  trees = Array.from({ length: 24 }, () => {
    const o = tree.clone();
    scene.add(o);
    return o;
  });
tree.visible = false;
const packs = Array.from({ length: 9 }, (_, i) => ({
  o: gift(scene, ["#ff1637", "#02af88", "#ad37dc"][i % 3]),
  v: 0,
  vy: 0,
  ax: 0,
}));
let level = -1,
  skyLevel = -1;
let W = 24,
  H = 14,
  S = 1,
  A = 4,
  Y = 9,
  mode = "home",
  t = 0,
  dist = 0,
  speed = 5,
  boost = 0,
  pitch = 0,
  wind = 0,
  driftX = 0,
  combo = 0,
  lives = 3,
  score = 0,
  record = 0,
  cool = 0,
  magic = 0,
  magicTime = 0,
  bonus = "",
  timer = 0,
  throwTime = 0;
let touch = matchMedia("(pointer:coarse)").matches;
const bonusObj = gift(scene, "#25def2");
let redraw = true;
function resize() {
  redraw = true;
  const prev = A;
  const w = innerWidth,
    h = innerHeight,
    d = Math.min(devicePixelRatio, 1.65);
  S = Math.min(h / 14, w / 15);
  W = w / S;
  H = h / S;
  A = Math.min(W * 0.205, 5.2);

  if (mode != "home" && mode != "help" && mode != "map" && mode != "choices") {
    for (const { o } of [...houses, ...packs]) o.position.x += A - prev;
    bonusObj.position.x += A - prev;
  } else houses.forEach((h, i) => (h.o.position.x = W * 0.127 + i * 6.65));
  renderer.setPixelRatio(d);
  renderer.setSize(w, h);
  ctx.canvas.width = w * d;
  ctx.canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  Object.assign(cam, {
    left: 0,
    right: W,
    top: H / 2,
    bottom: -H / 2,
    near: 0.1,
    far: 100,
  });
  cam.position.set(0, H / 2 + 6, 30);
  cam.rotation.x = -Math.atan(0.2);
  cam.updateProjectionMatrix();
  refreshSky();
}
function refreshSky() {
  skyLevel = level;
  if (scene.background instanceof T.Texture) scene.background.dispose();
  const tex = new T.CanvasTexture(backdrop(level, chapterAt(level)));
  tex.colorSpace = T.SRGBColorSpace;
  scene.background = tex;
}
resize();
window.onresize = resize;
let audio: AudioContext | undefined,
  mute = false,
  note = 0,
  next = 0;
function bell(f: number, len = 0.32, vol = 0.09) {
  if (!audio || mute) return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.frequency.value = f;
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + len);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start();
  osc.stop(now + len);
}
function soundIcon() {
  $("sound").innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="white" d="M2 9h4l6-5v16l-6-5H2z"/><path stroke="white" stroke-width="2" fill="none" d="' +
    (mute ? "M15 9l7 7m0-7l-7 7" : "M15 8q4 4 0 8m3-11q7 7 0 14") +
    '"/></svg>';
}
soundIcon();
$("sound").onclick = () => {
  audio ??= new AudioContext();
  mute = !mute;
  soundIcon();
  bell(784);
};

const keys = new Set<string>();
let flight: Flight = "endless";
let daily = dailyFlight(),
  dailyBonus = 0,
  seconds = 90;
const limit = 12;
function currentRoute() {
  return flight === "daily" ? daily : routes[level];
}
function chooseFlight() {
  reset(true);
  display("choices");
  daily = dailyFlight();
  document.querySelector("h2")!.textContent = "Tryby gry";
  $("message").textContent = "Wybierz rodzaj lotu";
  const choices = $("choices");
  choices.replaceChildren();
  for (const key of Object.keys(flights) as (keyof typeof flights)[]) {
    const option = document.createElement("button"),
      item = flights[key];
    option.id = key;
    const high = bestFor(key, daily.day);
    option.innerHTML =
      "<span>" +
      item.icon +
      " " +
      item.name +
      "</span><small>" +
      item.detail +
      "</small>" +
      (high ? "<em>Rekord " + high + "</em>" : "");
    option.onclick = () => {
      flight = key;
      start();
    };
    choices.append(option);
  }
}
const stars = readStars();
let passed = 0,
  deliveries = 0,
  perfectCount = 0,
  bestCombo = 0,
  throws = 0,
  manualHits = 0;
function starRow(n: number) {
  return "★".repeat(n) + "☆".repeat(3 - n);
}
function showMap(chapter = chapterAt(Math.max(0, level))) {
  reset(true);
  display("map");
  const first = chapter * chapterSize;
  const heading = document.querySelector("h2")!;
  heading.textContent = chapters[chapter];
  for (const direction of [-1, 1]) {
    const arrow = document.createElement("button");
    arrow.className = "chapter";
    arrow.disabled = !chapters[chapter + direction];
    arrow.textContent = direction < 0 ? "‹" : "›";
    arrow.setAttribute(
      "aria-label",
      direction < 0 ? "Poprzednia kraina" : "Następna kraina",
    );
    arrow.onclick = () => showMap(chapter + direction);
    if (direction < 0) heading.prepend(arrow);
    else heading.append(arrow);
  }
  $("message").textContent =
    "Wybierz poziom   •   " +
    stars.slice(first, first + chapterSize).reduce((a, b) => a + b, 0) +
    " / " +
    chapterSize * 3 +
    " ★";
  const list = $("levels");
  list.replaceChildren();
  routes.forEach((route, i) => {
    if (chapterAt(i) !== chapter) return;
    const button = document.createElement("button");
    button.disabled = i > 0 && !stars[i - 1];
    button.title = route.name;
    button.setAttribute(
      "aria-label",
      i + 1 + ". " + route.name + " • " + stars[i] + " / 3",
    );
    button.innerHTML =
      i +
      1 +
      "<small>" +
      (button.disabled ? "—" : starRow(stars[i])) +
      "</small>";
    button.onclick = () => {
      level = i;
      start();
    };
    list.append(button);
  });
  const info = document.createElement("p");
  info.textContent =
    hints[chapter] +
    " " +
    (first > 0 && !stars[first - 1]
      ? "Ukończ poprzednią krainę, by odblokować ten rozdział."
      : "Aby zdobyć trzy gwiazdki, zachowaj trzy serca i traf idealnie w co najmniej połowę zielonych kominów.");
  list.append(info);
}
function finish() {
  const route = routes[level];
  const award = route ? rating(lives, perfectCount, route.street) : 0;
  if (route) {
    stars[level] = Math.max(award, stars[level]);
    try {
      localStorage.setItem("santa.stars", JSON.stringify(stars));
    } catch {}
  } else {
    record = Math.max(score, record);
    try {
      localStorage.setItem(bestKey(flight, daily.day), String(record));
    } catch {}
  }
  display("end");
  if (flight !== "endless")
    document.querySelector("h2")!.textContent = flights[flight].name;
  const success = award > 0;
  if (success) {
    bell(784, 0.7);
    bell(1175, 0.85, 0.05);
    document.querySelector("h2")!.textContent =
      (level + 1) % chapterSize === 0
        ? "Ukończono • " + chapters[chapterAt(level)]
        : "Trasa ukończona!";
    $("resume").textContent =
      level === routes.length - 1
        ? "Do mapy"
        : (level + 1) % chapterSize === 0
          ? chapters[chapterAt(level + 1)] + " ▶"
          : "Dalej ▶";
  }
  const accuracy = throws ? Math.round((100 * manualHits) / throws) + "%" : "—";
  $("message").innerHTML =
    (route
      ? '<div class="stars">' +
        starRow(award) +
        "</div>" +
        route.name +
        " • " +
        score +
        " pkt"
      : "Wynik " + score + "   •   Rekord " + record) +
    "<br>Dostawy " +
    deliveries +
    "   •   Idealne " +
    perfectCount +
    "<br>Celność " +
    accuracy +
    "   •   Najlepsza seria " +
    bestCombo;
}

function display(m: string) {
  mode = m;
  redraw = true;
  keys.clear();
  for (const id of ["home", "guide", "help"]) $(id).hidden = m != "home";
  for (const id of ["hud", "pause"]) $(id).hidden = m != "play";
  $("controls").hidden = !touch || m != "play";
  $("overlay").hidden = ["play", "home"].includes(m);

  $("menu").hidden = m == "help";
  $("progress").hidden = m != "play" || (level < 0 && flight === "endless");
  $("levels").hidden = m != "map";
  $("choices").hidden = m != "choices";
  $("finish").hidden =
    m !== "pause" || flight === "endless" || flight === "daily";
  $("resume").hidden = m == "map" || m === "choices";
  $("map").hidden =
    (level < 0 && !(flight !== "endless" && m === "end")) ||
    m == "map" ||
    m == "home" ||
    (m == "end" && level == routes.length - 1 && lives > 0);

  $("map").textContent = flight === "endless" ? "Wybór poziomu" : "Inne tryby";
  document.querySelector("h2")!.textContent =
    m == "end" ? "Koniec trasy" : m == "help" ? "Jak grać?" : "Przerwa";
  $("message").innerHTML =
    m == "end" || m == "map"
      ? ""
      : "Dostarczaj prezenty do kominów z zieloną gwiazdką. Omijaj czerwone krzyżyki.<br><br>" +
        (touch
          ? "▲ ▼ &nbsp; Wysokość lotu<br>» &nbsp; Przytrzymaj, żeby przyspieszyć<br>Zrzuć &nbsp; Prezent"
          : "↑ ↓ lub W S &nbsp; Lot<br>Shift &nbsp; Przyspieszenie<br>Spacja lub kliknięcie &nbsp; Prezent<br>Esc &nbsp; Pauza") +
        "<br><br>" +
        (flight !== "endless"
          ? flights[flight].detail
          : (level < 0 ? "Zbieraj błękitne paczki. " : "") +
            "Pięć idealnych trafień uruchamia magię!");
  $("resume").textContent =
    m == "end" ? "Jeszcze raz" : m == "help" ? "Graj" : "Wznów";
}
const random = (a: number, b: number) => a + Math.random() * (b - a);
const sparks: {
    x: number;
    y: number;
    v: number;
    u: number;
    life: number;
    c: string;
  }[] = [],
  labels: { x: number; y: number; s: string; c: string; life: number }[] = [];
function burst(x: number, y: number, s: string, c = "#ffe55e") {
  labels.push({ x, y, s, c, life: 1.24 });
  for (let i = 0; i < 24; i++)
    sparks.push({
      x,
      y,
      v: random(-3, 3),
      u: random(1, 6),
      life: random(0.3, 1),
      c,
    });
}
function reset(home = false) {
  if (home) {
    level = -1;
    flight = "endless";
  }
  if (flight === "daily") daily = dailyFlight();
  dailyBonus = 0;
  seconds = 90;
  if (level !== skyLevel) refreshSky();
  const route = currentRoute();
  passed = deliveries = perfectCount = bestCombo = throws = manualHits = 0;
  const chapter = chapterAt(level);
  const city = chapter === 1 || chapter >= 3;
  cable.lift.visible = chapterAt(level) === 2;
  spruce.visible = chapter === 1;
  spruce.position.set(5.4, -1.268, -3.3);

  dist =
    boost =
    pitch =
    combo =
    score =
    cool =
    wind =
    driftX =
    magic =
    magicTime =
    timer =
    throwTime =
      0;
  speed = route?.speed ?? 4.6;
  lives = 3;
  Y = 9;
  bonus = "";
  sparks.length = labels.length = 0;
  houses.forEach((h, i) => {
    h.o.remove(h.building);
    h.building = facade(chapter, i);
    h.o.add(h.building);
    h.index = i;
    h.done = false;

    const stop = route && stopAt(route.street, i);
    h.o.visible = !route || !!stop;
    h.good = stop?.good ?? i % 3 != 1;

    h.flash = 0;
    h.o.position.set(
      (home ? W * 0.127 : A + 8) + i * 6.65,
      stop?.height ?? heights[i % 4],
      0,
    );
  });
  trees.forEach((o, i) => {
    o.visible = !city || i % 4 === 1;
    o.position.set(i * 3 - 3, -1, i % 2 ? -4 : -2);
    o.scale.setScalar(i % 2 ? random(1.05, 1.66) : random(0.45, 0.82));
  });
  packs.forEach((p) => (p.o.visible = false));
  bonusObj.position.set(30, 9, 0);
  record = bestFor(flight, daily.day);
  bonusObj.visible = !home && level < 0 && flight !== "precision";
  if (flight === "daily") placeDailyBonus();
  display(home ? "home" : "play");
}
reset(true);
function start() {
  audio ??= new AudioContext();
  audio.resume();
  bell(660);

  if (mode == "map" && level < 0) return;
  if (mode == "end" && level >= 0 && lives > 0) {
    if (level === routes.length - 1) return showMap();
    level++;
  }
  if (mode == "pause") display("play");
  else reset();
}
$("start").onclick = $("resume").onclick = start;
$("routes").onclick = () => {
  const next = stars.findIndex((n) => !n);
  showMap(chapterAt(next < 0 ? routes.length - 1 : next));
};
$("flights").onclick = chooseFlight;
$("finish").onclick = finish;
$("map").onclick = () => (flight === "endless" ? showMap() : chooseFlight());
$("menu").onclick = () => reset(true);
$("help").onclick = () => display("help");
$("pause").onclick = () => display("pause");
window.onblur = () => {
  if (mode == "play") display("pause");
};
function drop() {
  if (mode != "play" || cool > 0 || (flight === "precision" && throws >= limit))
    return;
  const p = packs.find((p) => !p.o.visible);
  if (!p) return;
  throws++;
  p.o.visible = true;
  p.o.position.set(A, Y - 0.68, 0);
  p.v = speed * 0.84;
  p.vy = 0;
  p.ax = wind;
  cool = 0.35;
  throwTime = 0.4;
  bell(392, 0.18);
}
window.onkeydown = (e) => {
  if (mode === "map" || mode === "choices") {
    if (e.code === "Escape") reset(true);
    return;
  }
  if (
    mode !== "play" &&
    e.target instanceof HTMLButtonElement &&
    e.target.offsetWidth &&
    (e.code === "Enter" || e.code === "Space")
  )
    return;
  if (["Space", "ArrowUp", "ArrowDown", "Enter"].includes(e.code))
    e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code == "Escape" || e.code == "KeyP") {
    if (mode == "play") display("pause");
    else if (mode == "pause") start();
    else reset(true);
  }
  if (e.code == "Space" || e.code == "Enter") {
    if (mode == "play") drop();
    else start();
  }
};
window.onkeyup = (e) => keys.delete(e.code);
$("fx").onpointerdown = drop;
$("drop").onpointerdown = drop;
for (const [id, key] of [
  ["up", "KeyW"],
  ["down", "KeyS"],
  ["boost", "ShiftLeft"],
]) {
  $(id).onpointerdown = (e) => {
    $(id).setPointerCapture(e.pointerId);
    keys.add(key);
  };
  $(id).onlostpointercapture = () => keys.delete(key);
}
function miss(x: number, y: number) {
  if (flight === "cozy" || flight === "precision" || flight === "rush") {
    combo = 0;
    if (flight === "cozy") return;
    burst(x, y, "Pudło", "#ffb5a2");
    return;
  }
  if (bonus == "Tarcza" && timer > 0) {
    timer = 0;
    burst(x, y, "Tarcza!");
    return;
  }
  lives--;
  combo = 0;
  bell(147, 0.55);
  burst(x, y, "−1 ♥", "#ff8199");
  if (lives <= 0) finish();
}
function hit(h: (typeof houses)[number], err: number) {
  h.done = true;
  const { x, y } = h.o.position;
  if (!h.good) {
    miss(x, y);
    return;
  }
  deliveries++;
  bestCombo = Math.max(bestCombo, ++combo);
  h.flash = 1;
  const perfect = err < 0.24;
  if (perfect) perfectCount++;
  score +=
    (perfect ? 200 : 100) *
    Math.min(5, 1 + Math.floor(combo / 4)) *
    (timer > 0 && bonus == "Punkty ×2" ? 2 : 1);
  if (perfect && flight === "rush") seconds += 1;
  burst(x, y, perfect ? (flight === "rush" ? "+1 s" : "Idealnie!") : "Brawo!");
  bell(660 * 2 ** ((combo % 8) / 12));
  bell(990, 0.55, 0.04);
  if (perfect && flight !== "precision" && ++magic == 5) {
    magic = 0;
    magicTime = 7;
  }
}
function placeDailyBonus() {
  const item = daily.bonuses[dailyBonus];
  bonusObj.visible = !!item;
  if (item) bonusObj.position.set(A + item.distance - dist, item.height, 0);
}
function catchRadius(good: boolean) {
  return timer > 0 && bonus === "Magnes" && good
    ? 1.85
    : 0.7 * (chapterAt(level) === 4 ? parisScale : 1);
}
// Both gift and chimney scroll by dx. Predict in the chimney's frame of reference.
function canStillLand(chimney: T.Vector3, good: boolean, dx: number) {
  return packs.some((p) => {
    if (!p.o.visible || p.o.position.y < chimney.y) return false;
    const remaining =
      (p.vy + Math.sqrt(p.vy * p.vy + 36 * (p.o.position.y - chimney.y))) / 18;
    const landing =
      p.o.position.x + p.v * remaining + 0.5 * p.ax * remaining * remaining;
    return Math.abs(landing - (chimney.x + dx)) < catchRadius(good);
  });
}
function update(dt: number) {
  if (t > next) {
    next = t + 0.37;
    const f = [
      523, 659, 784, 988, 880, 784, 659, 587, 494, 587, 784, 880, 784, 659, 587,
      392,
    ][note++ % 16];
    bell(f, 1, 0.022);
    if (note % 4 == 1) bell(f / 4, 1.4, 0.035);
  }
  const route = currentRoute();
  if (flight === "rush") {
    seconds -= dt;
    if (seconds <= 0) return finish();
  }
  const accelerating = keys.has("ShiftLeft") || keys.has("ShiftRight");
  boost = T.MathUtils.damp(boost, accelerating ? 1 : 0, 5, dt);
  if (boost < 0.001) boost = 0;
  speed =
    (route?.speed ??
      (flight === "cozy"
        ? 3.35
        : flight === "precision"
          ? 5.1
          : Math.min(9, 4.6 + dist / 145))) *
    (1 + 0.36 * boost);
  const dx = speed * dt;
  if (spruce.visible) {
    spruce.position.x -= dx * 0.51;
    if (spruce.position.x < -2.5) spruce.position.x = W + 5;
  }
  dist += dx;
  wind = route
    ? breeze(level, dist, route.wind)
    : dist < 35 || flight === "cozy"
      ? 0
      : Math.round(3 * Math.sin(dist * 0.066));
  const previousY = Y;
  Y = T.MathUtils.clamp(
    Y +
      dt *
        6 *
        (Number(keys.has("KeyW") || keys.has("ArrowUp")) -
          Number(keys.has("KeyS") || keys.has("ArrowDown"))),
    chapterAt(level) === 1 || chapterAt(level) === 4 ? 8.44 : 7.25,
    Math.min(12.5, H - 3.12),
  );
  pitch = T.MathUtils.damp(pitch, Math.sign(Y - previousY) * 0.096, 8, dt);
  cool -= dt;
  timer -= dt;
  magicTime = Math.max(0, magicTime - dt);
  throwTime -= dt;
  for (const o of trees) {
    o.position.x -= dx * (o.position.z < -3 ? 0.64 : 0.84);
    if (o.position.x < -3) o.position.x += 72;
  }
  const b = bonusObj.position;
  b.x -= dx;
  bonusObj.rotation.y = t * 3;
  if (
    bonusObj.visible &&
    (b.x < A - 1.4 || Math.hypot(b.x - A, b.y - Y) < 1.32)
  ) {
    if (b.x >= A - 1.4) {
      bonus =
        flight === "daily"
          ? daily.bonuses[dailyBonus].name
          : ["Tarcza", "Punkty ×2", "Magnes"][
              Math.floor(random(flight === "endless" ? 0 : 1, 3))
            ];
      timer = 10;
      burst(A, Y, bonus);
      bell(1320);
    }
    if (flight === "daily") {
      dailyBonus++;
      placeDailyBonus();
    } else b.set(W + random(19, 31), random(7.5, 11), 0);
  }
  for (const h of houses) {
    if (!h.o.visible) continue;
    const a = h.o.position;
    a.x -= dx;
    h.flash = Math.max(0, h.flash - dt);

    if (!h.done && a.x < A - 1.65 && canStillLand(a, h.good, dx)) continue;
    if (route && a.x < A - 1.65) passed = Math.max(passed, h.index + 1);
    if (!h.done && a.x < A - 1.65) {
      h.done = true;
      if (h.good) {
        if (flight !== "precision") miss(a.x, a.y);
      } else if (flight !== "precision" && flight !== "rush") score += 25;
    }
    if (mode != "play") return;
    if (!h.done && h.good && magicTime > 0 && a.x < A + 2) hit(h, 0.28);
    if (a.x < -4) {
      if (route) {
        const index = (h.index += houses.length);
        const stop = stopAt(route.street, index);
        if (!stop) {
          h.o.visible = false;
          continue;
        }
        a.set(A + 8 + index * 6.65 - dist, stop.height, 0);
        h.done = false;
        h.good = stop.good;
        h.flash = 0;
        continue;
      }
      a.set(
        Math.max(...houses.map((v) => v.o.position.x)) + random(5.9, 7.8),
        random(3.55, 5.3),
        0,
      );
      h.done = false;
      h.flash = 0;
      h.good = Math.random() > 0.32;
    }
  }

  if (route && passed === route.street.length) return finish();
  for (const p of packs)
    if (p.o.visible) {
      const a = p.o.position,
        old = a.y;
      a.x += (p.v + (p.ax * dt) / 2) * dt - dx;
      p.v += p.ax * dt;
      a.y += (p.vy - 9 * dt) * dt;
      p.vy -= 18 * dt;
      p.o.rotation.z += dt * 5;
      for (const h of houses) {
        if (!h.o.visible) continue;
        const { x, y } = h.o.position;
        if (old < y || a.y > y) continue;
        const overshoot = ((a.y - y) / (old - a.y)) * dt;
        const err = Math.abs(
          a.x + p.v * overshoot + 0.5 * p.ax * overshoot * overshoot - x,
        );
        if (err < catchRadius(h.good)) {
          p.o.visible = false;
          if (!h.done) {
            if (h.good) manualHits++;
            hit(h, err);
          }
          break;
        }
      }
      if (a.y < 2 && p.o.visible) {
        p.o.visible = false;
        combo = 0;
      }
      if (mode != "play") return;
    }
  if (
    flight === "precision" &&
    throws >= limit &&
    !packs.some((p) => p.o.visible)
  )
    return finish();
}

function setLabel(id: string, text: string) {
  const element = $(id);
  if (element.textContent !== text) element.textContent = text;
}
function showStats() {
  const route = currentRoute();
  if (route) {
    setLabel(
      "progress",
      (level >= 0 ? level + 1 + ". " : "") +
        route.name +
        "   •   " +
        passed +
        " / " +
        route.street.length,
    );
  } else if (flight !== "endless") {
    setLabel(
      "progress",
      flight === "rush"
        ? "Czas • " + Math.ceil(seconds) + " s"
        : flight === "precision"
          ? "Prezenty • " + (limit - throws)
          : "Spokojny lot",
    );
  }
  setLabel(
    "points",
    "★ " + score + "   ×" + Math.min(5, 1 + Math.floor(combo / 4)),
  );
  setLabel(
    "lives",
    flight === "endless" || flight === "daily" ? "♥".repeat(lives) : "∞",
  );
  setLabel("wind", (wind < 0 ? "← " : "→ ") + Math.abs(wind) + " m/s");
  $("boost").setAttribute("aria-pressed", String(boost > 0.1));
}

const flakes = Array.from({ length: 220 }, () => [
  Math.random(),
  Math.random(),
  random(0.4, 2.1),
]);
function draw(dt: number) {
  const home =
    mode == "home" || mode == "help" || mode == "map" || mode === "choices";
  const x =
      (home ? (W < 19 ? W * 0.34 : Math.min(3.35, W * 0.13)) : A) +
      (home ? 0.24 * Math.sin(t) : 0),
    y = home
      ? (W < 19 ? H * (H >= 20 ? 0.406 : 0.45) : H * 0.59) +
        0.22 * Math.sin(t * 2)
      : Y;
  hero.root.position.set(x, y, 0);
  hero.root.rotation.z = pitch;
  hero.root.scale.setScalar(Math.min(1, W / (home && W >= 19 ? 26 : 20)));
  hero.animate(
    t,
    home
      ? 0.3 + 0.33 * Math.sin(t * 4)
      : Math.sin(Math.max(0, throwTime) * 7.85),
  );

  const power = Math.min(1, magicTime * 2, (7 - magicTime) * 4);
  cable.move(W, t, wind);
  // Keep the guided flight inside the seven-second effect, even at low speed.
  const target =
    magicTime > 0 &&
    houses.find((h) => {
      const remaining = h.o.position.x - A - 2;
      return (
        h.o.visible &&
        h.good &&
        !h.done &&
        remaining >= 0 &&
        remaining < speed * Math.min(0.54, magicTime)
      );
    });
  enchantedPack.visible = !!target;
  if (target) {
    const chimney = target.o.position;
    const f = 1 - (chimney.x - A - 2) / (speed * 0.54);
    enchantedPack.position.set(
      A + f * 2,
      T.MathUtils.lerp(Y - 0.7, chimney.y, f * f),
      0,
    );
    enchantedPack.rotation.y = f * Math.PI * 2;
  }
  magicLight.position.set(x + 2 * hero.root.scale.x, y - 1, 2.1);
  magicLight.intensity = power * (15 + 3 * Math.sin(t * 5));
  const lit = houses.reduce((a, b) => (a.flash > b.flash ? a : b));
  deliveryLight.position.copy(lit.o.position);
  deliveryLight.position.x -= 1;
  deliveryLight.position.y -= 1.4;
  deliveryLight.position.z = 3.1;
  deliveryLight.intensity = lit.flash * 12;
  for (const h of houses) {
    const { x, y } = h.o.position;
    h.street.position.set(0, 0.29 - y, 2.84);
    if (h.snowArm)
      h.snowArm.rotation.z = 0.24 + 0.57 * Math.sin(t * 4 + x * 0.19);
    h.child.visible = home ? h.hasLamp : h.flash > 0;
    if (h.child.visible) {
      const rise = home ? 1 : Math.min(1, (1 - h.flash) * 7, h.flash * 5);
      h.child.scale.setScalar(0.91 * rise);
      h.childArm.rotation.z = 0.37 + 0.61 * Math.sin(t * 11 + x * 0.15);
    }
  }
  renderer.render(scene, cam);
  const g = ctx;
  g.clearRect(0, 0, innerWidth, innerHeight);
  g.save();
  g.scale(S, S);
  g.translate(0, H / 2);
  function sy(h: number) {
    return (H / 2 - h) * 0.98058;
  }
  function disc(x: number, y: number, r: number, c: string) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  function glow(x: number, y: number, r: number, c: string) {
    const a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, c + "90");
    a.addColorStop(1, c + "00");
    g.fillStyle = a;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const scale = hero.root.scale.x;
  const london = chapterAt(level) === 3;
  const fogDensity = (level % chapterSize) / chapterSize;
  if (london) {
    g.save();
    g.globalAlpha = 0.38 + fogDensity * 0.26;
    g.scale(2.6, 1);
    for (let i = 0; i < 14; i++) {
      const u =
        ((i * 0.618 + t * 0.021 * (1 + (i % 3)) * 0.51) % 1) * (W / 2.6 + 7) -
        3.5;
      glow(u, sy(4.55 + 1.4 * Math.cos(i * 13 + t * 0.55)), 3.3, "#d1ebfa");
    }
    g.restore();
  }

  glow(
    hero.nose.x,
    sy(hero.nose.y) + hero.nose.z * 0.196,
    0.58 * scale,
    "#ff4324",
  );
  function sparkle(x: number, y: number, r: number) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const radius = i % 2 ? r * 0.24 : r,
        angle = (i * Math.PI) / 4;
      g.lineTo(
        x + Math.cos(angle) * radius * 0.76,
        y + Math.sin(angle) * radius,
      );
    }
    g.fillStyle = "#fff6bb";
    g.fill();
  }
  if (spruce.visible)
    glow(
      spruce.position.x,
      sy(spruce.position.y + 6.54) - 0.647,
      1.08 + 0.22 * Math.sin(t * 5),
      "#ffe45f",
    );
  if (power) {
    if (enchantedPack.visible) {
      const { x, y } = enchantedPack.position;
      glow(x, sy(y), 0.84, "#fff286");
      sparkle(x + 0.27, sy(y) - 0.24, 0.17);
    }
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = power * 0.7;
    for (let j = 0; j < 52; j++) {
      const f = (t * 0.63 + j / 52) % 1;
      const u = x + scale * (7.6 - 13 * f);
      const v =
        sy(y) + scale * (0.95 + 0.42 * Math.sin(f * 9 - t * 3) - 0.7 * (1 - f));
      glow(u, v, 0.45 * scale, j % 2 ? "#249cff" : "#2af6c5");
      if (j % 3 === 0)
        sparkle(u, v + 0.32 * Math.sin(j * 23 + t * 5), 0.14 * scale);
    }
    g.restore();
  }
  if (boost > 0) {
    g.save();
    g.globalAlpha = boost * 0.83;
    g.lineCap = "round";
    g.strokeStyle = "#fff6ac";
    g.lineWidth = 0.043;
    for (let i = 0; i < 14; i++) {
      const f = (t * 2.7 + i * 0.37) % 1;
      const u = x - scale * (1.28 + f * 4);
      const v = sy(y) + scale * (0.48 + 0.38 * Math.sin(i * 37) + pitch * 1.3);
      g.beginPath();
      g.moveTo(u, v);
      g.lineTo(u - 0.82 * scale * boost, v);
      g.stroke();
    }
    g.restore();
  }
  for (let j = 0; j < 57; j++) {
    const f = (t * 1.35 + j / 57) % 1;
    disc(
      x - 1.23 * scale - f * 4,
      sy(y) + 0.53 * scale + f * 0.42 * Math.sin(j * 23 + f * 3),
      (0.064 - 0.056 * f) * (1 + 0.3 * Math.sin(j * 17)),
      "#ffda69",
    );
  }
  for (const h of houses) {
    const { x, y } = h.o.position;
    if (!h.o.visible || x > W + 4) continue;
    if (h.hasLamp) {
      const lampX = x + 2.36,
        lampY = sy(2.73) + 0.56;
      glow(lampX, lampY, 1.26 + 0.054 * Math.sin(t * 4 + x), "#ff9b27");
      glow(lampX, lampY, 0.61, "#fff9b8");
    }
    for (const a of [-1.17, 0, 1.17])
      glow(x - 1.18 + a, sy(y - (a ? 3.31 : 1.7)) + 0.35, 0.99, "#ffad29");

    if (h.flash) {
      const age = 1 - h.flash;
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = h.flash;
      glow(x, sy(y), 1.6, "#ffca50");
      for (let j = 0; j < 10; j++) {
        const angle = (j * Math.PI) / 5;
        const reach = 0.45 + 1.6 * Math.sqrt(age);
        sparkle(
          x + reach * Math.cos(angle),
          sy(y) + reach * Math.sin(angle) - age,
          0.2 * h.flash,
        );
      }
      for (const side of [-1, 0, 1]) {
        const strength = Math.sin(
          Math.PI * Math.max(0, age - (side ? 0.22 : 0.06)),
        );
        glow(
          x - 1.18 + side * 1.14,
          sy(y - (side ? 3.31 : 1.7)) + 0.35,
          1.9 * strength + 0.01,
          "#ffb235",
        );
      }
      g.restore();
    }
    if (h.done || home) continue;

    const flight = Math.sqrt((Y - 0.68 - y) / 9);
    const error = Math.abs(
      A + speed * 0.84 * flight + (wind * flight * flight) / 2 - x,
    );
    if (error < catchRadius(h.good)) {
      glow(x, sy(y), 1.25, h.good ? "#74ffae" : "#ff203c");
      g.strokeStyle = h.good ? "#8effc5" : "#ff5463";
      g.lineWidth = 0.07;
      g.beginPath();
      g.ellipse(
        x,
        sy(y),
        chapterAt(level) === 4 ? 0.76 * parisScale : 0.76,
        0.18,
        0,
        0,
        7,
      );
      g.stroke();
    }
    const z = sy(y) - 0.85 + 0.055 * Math.sin(t * 4 + x),
      c = h.good ? "#00ad78" : "#ee2146";
    g.save();
    if (london)
      g.globalAlpha = T.MathUtils.clamp(
        (A + 13 - 3 * fogDensity - x) / 3,
        0.06,
        1,
      );
    glow(x, z, 1.04, c);
    disc(x, z, 0.45, "#fffada");
    disc(x, z, 0.395, c);
    g.fillStyle = "#fffee1";
    g.beginPath();
    if (h.good) {
      for (let j = 0; j < 10; j++) {
        let a = j * 0.628,
          r = j % 2 ? 0.134 : 0.308;
        g.lineTo(x + r * Math.sin(a), z - r * Math.cos(a));
      }
      g.fill();
    } else {
      g.lineWidth = 0.107;
      g.lineCap = "round";
      g.strokeStyle = "white";
      for (let i of [-1, 1]) {
        g.beginPath();
        g.moveTo(x - 0.16, z - 0.16 * i);
        g.lineTo(x + 0.16, z + 0.16 * i);
        g.stroke();
      }
    }
    g.restore();
  }
  if (!home) {
    for (let f = 0.04; f < 1.2; f += 0.077) {
      const u = A + speed * 0.84 * f + 0.5 * wind * f * f,
        v = Y - 0.68 - 9 * f * f;
      if (v < (chapterAt(level) === 1 ? 2.98 : 3.6)) break;
      disc(u, sy(v), 0.064, "#fffcdddf");
    }
    const b = bonusObj.position;
    if (bonusObj.visible) glow(b.x, sy(b.y), 0.85, "#42fdff");
  }
  driftX += dt * (wind * 0.28 - 0.013 * W);
  for (const [a, b, r] of flakes)
    disc(
      ((a + 2e4 + (driftX * r) / W) % 1) * W + 0.21 * Math.sin(t + a * 43),
      (((b + t * 0.045 * r) % 1) - 0.5) * H,
      0.026 * r,
      "#ffffffaa",
    );
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.life -= dt;
    s.x += (s.v - speed * 0.58) * dt;
    s.y += s.u * dt;
    s.u -= 7 * dt;
    if (s.life <= 0) sparks.splice(i, 1);
    else disc(s.x, sy(s.y), s.life * 0.092, s.c);
  }
  g.restore();
  g.textAlign = "center";
  g.lineJoin = "round";
  function label(x: number, y: number, s: string, c: string) {
    g.font = "700 " + Math.max(14, 0.46 * S) + "px Fredoka";
    g.strokeStyle = "#142856";
    g.lineWidth = 5;
    g.strokeText(s, x, y);
    g.fillStyle = c;
    g.fillText(s, x, y);
  }
  for (let i = labels.length - 1; i >= 0; i--) {
    const a = labels[i];
    a.life -= dt;
    a.y += dt * 1.6;
    a.x -= dt * 1.2;
    if (a.life <= 0) labels.splice(i, 1);
    else label(a.x * S, (sy(a.y) + H / 2 - 1) * S, a.s, a.c);
  }
  if (!home)
    label(
      innerWidth * (W >= 19 ? 0.708 : 0.52),
      W >= 19 ? Math.max(59, 1.52 * S) : Math.max(80, S),
      [
        flight === "precision"
          ? "Trafienia " + manualHits
          : magicTime > 0
            ? "✦ Magia " + Math.ceil(magicTime) + " s"
            : "✦ " + magic + "/5",
        timer > 0 ? bonus + " " + Math.ceil(timer) + " s" : "Seria " + combo,
      ].join("   •   "),
      "#fff2b0",
    );
}
let last = performance.now();
function frame(now: number) {
  let dt = Math.min(0.09, (now - last) / 1000);
  last = now;
  if (mode == "play" || mode == "home") t += dt;
  else dt = 0;
  if (mode == "play") {
    let left = dt;
    while (left > 0 && mode == "play") {
      update(Math.min(left, 0.01));
      left -= 0.01;
    }
  }
  if (mode === "play") showStats();
  if (dt > 0 || redraw) {
    draw(dt);
    redraw = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
