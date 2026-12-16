const palettes = [
  ["#09133e", "#193575", "#326cc2", "#91d7ef", "#5472af"],
  ["#211346", "#583989", "#b56392", "#ffcb98", "#7353aa"],
  ["#041b37", "#074a72", "#188895", "#88e6cf", "#337a99"],
  ["#100f42", "#36257c", "#7056bb", "#eab4fc", "#53598d"],
];
export function backdrop(level = -1, chapter = -1) {
  const city = chapter === 1 || chapter >= 3,
    alpine = chapter === 2;
  const c = document.createElement("canvas"),
    g = c.getContext("2d")!;
  const H = (c.height = 1200),
    W = (c.width = Math.round((H * innerWidth) / innerHeight));
  const phase =
    chapter === 3
      ? 2
      : chapter === 4
        ? level % 2
          ? 3
          : 1
        : alpine
          ? [2, 0, 3, 1][level % 4]
          : city
            ? [1, 3, 0, 1, 3][level % 5]
            : ([0, 1, 1, 2, 0, 3, 1, 2, 3, 2][level] ?? 0);
  let seed = 812 + level + 1;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let bg = g.createLinearGradient(0, 0, 0, H);
  palettes[phase].forEach((col, i) => bg.addColorStop(i / 4, col));
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  function dot(x: number, y: number, r: number, color: string) {
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fillStyle = color;
    g.fill();
  }
  for (let j = 0; j < 2; j++)
    for (let x = 0; x < W; x++) {
      const y =
        390 + 110 * Math.sin(x * 0.004 + j) + 60 * Math.sin(x * 0.006 + 2 * j);
      const a = g.createLinearGradient(0, y - 330, 0, y + 35);
      a.addColorStop(0, "#52ffed00");
      a.addColorStop(
        0.85,
        "rgba(63,255,213," +
          (0.105 +
            (level >= 8 ? 0.17 : 0) +
            0.07 * Math.sin(x * 0.019) +
            rand() * 0.04) +
          ")",
      );
      a.addColorStop(1, "#52ffed00");
      g.fillStyle = a;
      g.fillRect(x, y - 330, 1, 365);
    }
  for (let i = 0; i < W * 0.41; i++) {
    let x = rand() * W,
      y = rand() * 770,
      r = rand() ** 4 * 2 + 0.6;
    dot(x, y, r, "#e1faffaf");
    if (i % 21 == 0) {
      g.fillStyle = "#fffcec";
      g.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          b = j % 2 ? 2 : 9;
        g.lineTo(x + b * Math.cos(a), y + b * 1.43 * Math.sin(a));
      }
      g.fill();
    }
  }
  const x =
      W *
      (level < 0 || chapter >= 3 ? 0.83 : 0.74 + 0.11 * Math.cos(level * 2)),
    y = 268,
    R = Math.min(106, 0.098 * W);
  const halo = g.createRadialGradient(x, y, R * 0.8, x, y, 390);
  halo.addColorStop(0, "#fffada99");
  halo.addColorStop(0.26, "#9bdeff48");
  halo.addColorStop(1, "#93cbff00");
  g.fillStyle = halo;
  g.fillRect(0, 0, W, H);
  dot(x, y, R, "#fffad9");
  for (let i = 0; i < 20; i++) {
    const a = rand() * 7,
      b = rand() * R * 0.8;
    dot(
      x + Math.cos(a) * b,
      y + Math.sin(a) * b,
      rand() * R * 0.17,
      "#f3d9b346",
    );
  }
  if (city) {
    for (let k = 0; k < 3; k++) {
      const shade = ["#473c858f", "#34356cd9", "#182b56"][k];
      for (let x = -90; x < W + 130; x += 91) {
        const base = 671 + 109 * k + rand() * 124;
        const peak = base - 34 - rand() * 49;
        const flat = rand() < 0.42 ? 28 : 0;
        g.fillStyle = shade;
        g.fillRect(x, base, 93, H - base);
        g.beginPath();
        g.moveTo(x - 3, base);
        g.lineTo(x + 45 - flat, peak);
        g.lineTo(x + 45 + flat, peak);
        g.lineTo(x + 96, base);
        g.fill();
        g.fillRect(x + 22, peak - 7, 13, base - peak + 8);
        g.fillStyle = "#a5bbff70";
        g.fillRect(x + 20, peak - 10, 17, 5);
        g.fillRect(x - 2, base - 3, 95, 5);
        for (let l = 0; l < 3; l++)
          for (let r = 0; r < 5; r++) {
            g.fillStyle = rand() < 0.52 ? "#fff1a0ad" : "#26275b99";
            g.fillRect(x + 12 + l * 25, base + 12 + r * 30, 11, 18);
          }
      }
      if ((k === 1 && chapter === 3) || (k === 0 && chapter === 4)) {
        g.save();
        const gold = "#ffcf77",
          dark = "#29305a";
        function line(
          x: number,
          y: number,
          u: number,
          v: number,
          width: number,
          color: string,
        ) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(u, v);
          g.lineWidth = width;
          g.strokeStyle = color;
          g.stroke();
        }
        if (chapter === 3) {
          g.save();
          g.translate(W * 0.32, 602);
          for (const s of [-1, 1]) line(0, 0, s * 78, 243, 10, dark);
          for (const r of [148, 159]) {
            g.beginPath();
            g.arc(0, 0, r, 0, Math.PI * 2);
            g.strokeStyle = "#b6e4ff";
            g.lineWidth = 3;
            g.stroke();
          }
          for (let j = 0; j < 32; j++) {
            g.rotate(Math.PI / 16);
            line(0, 0, 0, 159, 1.8, "#b6e4ff88");
            dot(0, 160, 8, dark);
            dot(0, 160, 5, "#ffd7bc");
          }
          dot(0, 0, 15, "#ffdfb4");
          g.restore();
          g.translate(W * 0.64, 492);
          g.fillStyle = dark;
          g.fillRect(-53, -60, 106, 560);
          g.beginPath();
          for (const [x, y] of [
            [-65, -60],
            [-31, -120],
            [-31, -158],
            [0, -247],
            [31, -158],
            [31, -120],
            [65, -60],
          ])
            g.lineTo(x, y);
          g.fill();
          for (let i = -3; i <= 3; i++) {
            line(i * 14, 71, i * 14, 385, 6, "#aa8266");
            line(i * 8, -153, i * 8, -121, 4, gold);
          }
          for (const y of [-60, 59, 182, 302]) line(-60, y, 60, y, 7, gold);
          for (const s of [-1, 1]) line(s * 50, -96, s * 50, 70, 4, gold);
          dot(0, -247, 6, gold);
          g.shadowBlur = 22;
          g.shadowColor = gold;
          dot(0, 0, 45, "#fff4c2");
          g.shadowBlur = 0;
          for (let j = 0; j < 12; j++) {
            g.rotate(Math.PI / 6);
            line(0, 32, 0, 42, 4, dark);
          }
          line(0, 0, -18, -13, 6, dark);
          line(0, 0, 9, -31, 4, dark);
        } else {
          g.translate(W * 0.64, 295);
          g.scale(1, 1.16);
          const span = (i: number) => 10 + 5 * i + 130 * (i / 16) ** 3;
          for (const s of [-1, 1]) {
            for (let i = 0; i < 16; i++) {
              const a = s * span(i),
                b = s * span(i + 1),
                y = i * 33;
              line(a * 0.83, y, b * 0.83, y + 33, Math.abs(a) * 0.35 + 4, dark);
              for (const f of [0.66, 1]) {
                line(a * f, y, b * f, y + 33, 4, gold);
                line(a * f, y, b * (1.66 - f), y + 33, 2, "#f89d68");
              }
              dot(a, y, 3, "#fff5b4");
            }
          }
          g.beginPath();
          g.arc(0, 526, 108, Math.PI, 2 * Math.PI);
          g.strokeStyle = gold;
          g.lineWidth = 8;
          g.stroke();
          for (const [y, w] of [
            [0, 18],
            [297, 73],
            [396, 118],
          ]) {
            line(-w, y, w, y, 19, dark);
            line(-w, y - 8, w, y - 8, 5, gold);
            for (let i = -w; i <= w; i += 9) dot(i, y, 2, "#fff6b8");
          }
          line(0, 0, 0, -47, 5, gold);
          g.shadowColor = gold;
          g.shadowBlur = 24;
          dot(0, -47, 7, "#fffee2");
        }
        g.restore();
      } else if (k === 1 && chapter === 1) {
        const x = W * 0.666;
        for (const s of [-1, 1]) {
          const X = x + s * 48,
            y = s === 1 ? 550 : 470;
          g.fillStyle = "#30376e";
          g.fillRect(X - 33, y + 90, 66, H - y);
          g.beginPath();
          g.moveTo(X - 44, y + 98);
          g.lineTo(X - 15, y + 35);
          g.lineTo(X, y - 78);
          g.lineTo(X + 15, y + 35);
          g.lineTo(X + 44, y + 98);
          g.fill();
          if (s === 1) {
            dot(X, y + 43, 36, "#30376e");
            dot(X, y + 40, 30, "#364e74");
            g.fillStyle = "#818fc6";
            g.fillRect(X - 30, y + 39, 60, 6);
          } else {
            for (let j = -1; j <= 1; j++) {
              g.fillStyle = "#344575";
              g.beginPath();
              g.moveTo(X + j * 30 - 12, y + 94);
              g.lineTo(X + j * 30, y + 9);
              g.lineTo(X + j * 30 + 12, y + 94);
              g.fill();
              dot(X + j * 30, y + 9, 4, "#ffe99a");
            }
          }
          for (let j = -1; j < 2; j++) {
            g.fillStyle = "#ffcc74";
            g.fillRect(X + j * 17 - 4, y + 125, 8, 47);
            dot(X + j * 17, y + 125, 4, "#ffcc74");
          }
          for (const d of [94, 190]) {
            g.fillStyle = "#879cce";
            g.fillRect(X - 39, y + d, 78, 6);
          }
          dot(X, y - 78, 6, "#fff9b7");
          if (s === 1) continue;
          dot(X, y + 238, 30, "#97704d");
          dot(X, y + 238, 25, "#ffe398");
          for (let j = 0; j < 12; j++)
            dot(
              X + 21 * Math.cos((j * Math.PI) / 6),
              y + 238 + 21 * Math.sin((j * Math.PI) / 6),
              1.55,
              "#562952",
            );
          g.strokeStyle = "#3a2a57";
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(X - 13, y + 244);
          g.lineTo(X, y + 238);
          g.lineTo(X, y + 219);
          g.stroke();
        }
      }
    }
    return c;
  }
  for (let j = 0; j < 3; j++) {
    for (let x = -280; x < W + 260; x += 160 + rand() * 224) {
      const y = (alpine ? 296 : 482) + j * 110 + rand() * 176,
        h = H - y;
      function poly(col: string, ...pts: number[]) {
        g.beginPath();
        g.moveTo(x, y);
        const scale = alpine ? 0.61 : 1;
        for (let i = 0; i < pts.length; i += 2)
          g.lineTo(x + pts[i] * scale, y + pts[i + 1]);
        g.fillStyle = col;
        g.fill();
      }
      poly(["#527abe", "#375797", "#213c79"][j], -h * 1.25, h, h * 1.34, h);
      poly(["#689cd6", "#476fb1", "#2c4e8a"][j], -h * 1.25, h, -0.16 * h, h);
      if (alpine) {
        poly(
          ["#bde6ff", "#8fbeed", "#658dc3"][j],
          -297,
          238,
          -153,
          148,
          -111,
          208,
          -37,
          128,
          -23,
          239,
          57,
          99,
          156,
          182,
          115,
          127,
          290,
          217,
        );
        poly(
          ["#f1ffff", "#c9e6ff", "#8dafe3"][j],
          -297,
          238,
          -153,
          148,
          -111,
          208,
          -37,
          128,
        );
      } else
        poly(
          ["#9ecef0", "#709bd7", "#4972a7"][j],
          -135,
          108,
          -56,
          64,
          -36,
          83,
          -8,
          40,
          47,
          63,
          38,
          38,
          110,
          82,
        );
    }
  }
  for (let l = 0; l < 3; l++)
    for (let x = 0; x < W; x += 6 + rand() * 14) {
      const y = 787 + 85 * l + Math.sin(x * 0.006 + l * 3) * 58 + rand() * 38,
        h = 40 + rand() * 97;
      g.fillStyle = ["#203875", "#152e64", "#102350"][l];
      g.fillRect(x, y, 25, 500);
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        g.moveTo(x, y - h + j * h * 0.23);
        g.lineTo(x - h * 0.21, y - h * 0.39 + j * h * 0.23);
        g.lineTo(x + h * 0.21, y - h * 0.39 + j * h * 0.23);
        g.fill();
      }
      if (rand() < 0.18) {
        g.fillStyle = "#ffd176";
        g.fillRect(x, y + rand() * 30, 5, 6);
      }
    }
  return c;
}
