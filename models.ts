import * as T from "three";
import { parisScale } from "./routes";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
type Parent = T.Object3D;
export function group(p: Parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
const lit = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  bright = new T.MeshBasicMaterial({ vertexColors: true });
const shapes = new Map<string, T.BufferGeometry>();
function part(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r: number,
) {
  const diameter = Math.max(w, h, d);
  const segments =
    diameter < 0.2 ? 6 : diameter < 0.4 ? 8 : diameter < 0.68 ? 10 : 16;
  const key =
    r > 0 ? [w, h, d, r].join() : r === -1 ? "ball" + segments : String(r);
  if (!shapes.has(key))
    shapes.set(
      key,
      r > 0
        ? new RoundedBoxGeometry(w, h, d, r <= 0.12 ? 1 : 2, r)
        : r === 0
          ? new T.BoxGeometry()
          : r == -1
            ? new T.SphereGeometry(0.5, segments, Math.floor(segments * 0.75))
            : r === -3
              ? new T.SphereGeometry(0.5, 8, 5)
              : new T.ConeGeometry(0.5, 1, 10),
    );
  const o = new T.Mesh(shapes.get(key)!, c[0] == "!" ? bright : lit);
  o.userData.color = c.replace("!", "");
  p.add(o);
  o.position.set(x, y, z);
  if (r <= 0) o.scale.set(w, h, d);
  return o;
}
function box(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return part(p, c, x, y, z, w, h, d, r);
}
function ball(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  return part(p, c, x, y, z, w, h, d, -1);
}
function rod(
  p: Parent,
  c: string,
  x: number,
  y: number,
  z: number,
  X: number,
  Y: number,
  r: number,
) {
  const o = ball(
    p,
    c,
    (x + X) / 2,
    (y + Y) / 2,
    z,
    r,
    Math.hypot(X - x, Y - y) + r * 0.6,
    r,
  );
  o.rotation.z = -Math.atan2(X - x, Y - y);
  return o;
}
// Bake rigid parts into two draw calls, keeping animated joints independent.
function bake(p: T.Group) {
  p.updateWorldMatrix(true, true);
  const inv = p.matrixWorld.clone().invert();
  const result: T.Mesh[] = [];
  for (const m of [lit, bright]) {
    const parts: T.BufferGeometry[] = [];
    p.traverse((o) => {
      if (o instanceof T.Mesh && o.material === m) {
        const g = o.geometry.clone();
        if (!g.index)
          g.setIndex(
            Array.from({ length: g.attributes.position.count }, (_, i) => i),
          );
        g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
        g.deleteAttribute("uv");
        const a = new Float32Array(g.attributes.position.count * 3),
          color = new T.Color(o.userData.color);
        for (let i = 0; i < a.length; i += 3) color.toArray(a, i);
        g.setAttribute("color", new T.BufferAttribute(a, 3));
        parts.push(g);
      }
    });
    if (parts.length) result.push(new T.Mesh(mergeGeometries(parts), m));
  }
  p.clear();
  p.add(...result);
  return p;
}
const red = "#ee1435",
  white = "#fff9eb",
  gold = "#ffb329",
  dark = "#331936",
  skin = "#ffad7b",
  cream = "#ffdb94";
export function gift(p: Parent, c = red) {
  const o = group(p);
  box(o, c, 0, 0, 0, 0.49, 0.45, 0.49, 0.035);
  box(o, red == c ? gold : white, 0, 0, 0, 0.11, 0.47, 0.51);
  box(o, gold, 0, 0.01, 0, 0.5, 0.1, 0.51);
  for (const i of [-1, 1])
    ball(o, gold, i * 0.09, 0.27, 0, 0.22, 0.11, 0.1).rotation.z = i * 0.48;
  return bake(o);
}
export function sleigh(p: Parent) {
  const root = group(p),
    sled = group(root);
  for (const z of [-0.54, 0.54]) {
    rod(sled, gold, -1.45, -0.58, z, 1.26, -0.58, 0.11);
    rod(sled, gold, 1.23, -0.58, z, 1.61, -0.23, 0.115);
    ball(sled, gold, 1.6, -0.2, z, 0.2);
    for (const i of [-1, 1])
      rod(sled, gold, i * 0.88, -0.58, z, i * 0.7, -0.14, 0.12);
  }
  box(sled, "#a90c2d", 0, 0.14, 0, 2.52, 0.83, 1.17, 0.29);
  ball(sled, "#a23921", -0.97, 0.95, 0, 1.32, 1.45, 1.1);
  ball(sled, gold, -1.1, 1.56, 0, 0.48, 0.18, 0.6);
  ball(sled, "#b94620", -1.17, 1.72, 0, 0.65, 0.36, 0.69);
  for (const z of [-0.61, 0.61]) {
    box(sled, red, 0, 0.27, z, 2.65, 0.91, 0.15, 0.075);
    for (const i of [-1, 1]) {
      ball(sled, red, i * 1.18, 0.59, z, 0.58, 1.02, 0.18).rotation.z =
        -i * 0.42;
      rod(sled, gold, i * 0.78, 0.73, z, i * 1.36, 1.13, 0.115);
      ball(sled, gold, i * 1.36, 1.13, z, 0.19);
    }
    box(sled, gold, 0, 0.73, z, 1.72, 0.1, 0.18, 0.045);
    box(sled, gold, 0, -0.12, z, 2.41, 0.08, 0.18);
    for (let j = 0; j < 4; j++)
      ball(sled, "!#ffe579", 0, 0.3, z * 1.15, 0.095, 0.64, 0.06).rotation.z =
        (j * Math.PI) / 4;
  }
  ball(sled, red, 0.02, 1.03, 0, 1.24, 1.35, 1.04);
  bake(sled);
  const head = group(sled, 0.14, 1.91, 0);
  head.rotation.y = 0.62;
  ball(head, skin, 0, 0, 0, 1.15, 1.14, 1.12);
  for (let j = -4; j <= 4; j++)
    ball(
      head,
      white,
      0.49 * Math.sin(j * 0.39),
      -0.61 + 0.37 * Math.abs(j / 4),
      0.37,
      0.43,
      0.57,
      0.45,
    );
  for (const i of [-1, 1]) {
    ball(head, "#ff7461", i * 0.36, -0.09, 0.425, 0.26, 0.18, 0.13);
    ball(head, dark, i * 0.218, 0.064, 0.526, 0.102, 0.15, 0.08);
    ball(head, "!#ffffff", i * 0.218 + 0.014, 0.102, 0.563, 0.036);
    ball(head, white, i * 0.22, 0.213, 0.5, 0.25, 0.085, 0.11).rotation.z =
      i * 0.2;
    ball(head, white, i * 0.19, -0.23, 0.624, 0.49, 0.24, 0.25).rotation.z =
      i * -0.32;
  }
  ball(head, "#ff8764", 0, -0.076, 0.65, 0.32, 0.27, 0.25);
  ball(head, dark, 0, -0.365, 0.613, 0.18, 0.12, 0.08);
  ball(head, red, -0.04, 0.47, 0, 1.26, 0.94, 1.22);
  rod(head, red, -0.12, 0.73, 0, -0.86, 0.52, 0.45);
  for (let j = 0; j < 16; j++)
    ball(
      head,
      white,
      0.55 * Math.sin(j * 0.393),
      0.34,
      0.55 * Math.cos(j * 0.393),
      0.33,
      0.29,
      0.34,
    );
  bake(head);
  const pom = ball(head, white, -0.94, 0.39, 0, 0.42);
  pom.material = new T.MeshStandardMaterial({ color: white });
  const arm = group(sled, 0.02, 1.25, 0.51);
  rod(arm, red, 0, 0, 0, 0.52, -0.23, 0.39);
  ball(arm, white, 0.52, -0.22, 0, 0.29, 0.42, 0.4);
  ball(arm, "#137762", 0.72, -0.21, 0, 0.4);
  bake(arm);

  const rear = reindeer(root, false),
    leader = reindeer(root, true);
  const reinMaterial = new T.LineBasicMaterial({ color: gold });
  const cords = [-0.36, 0.36].map((z) => {
    const geometry = new T.BufferGeometry();
    const vertices = new T.BufferAttribute(new Float32Array(33 * 3), 3);
    geometry.setAttribute("position", vertices);
    const line = new T.Line(geometry, reinMaterial);
    line.frustumCulled = false;
    root.add(line);
    return { vertices, z };
  });
  const nose = new T.Vector3();

  return {
    root,
    nose,
    animate(t: number, k: number) {
      sled.rotation.z = 0.035 * Math.sin(t * 3) + k * 0.055;
      head.rotation.x = 0.07 * Math.cos(t * 4);
      pom.position.y = 0.36 + 0.1 * Math.sin(t * 6);
      arm.rotation.z = k + 0.12 * Math.sin(t * 4);

      rear.stride(t * 7 + 1.6);
      leader.stride(t * 7);
      leader.face.localToWorld(nose.copy(leader.tip));
      const pull = 1.04 + sled.rotation.z * 1.31;
      for (const { vertices, z } of cords) {
        for (let i = 0; i <= 32; i++) {
          const first = i <= 16;
          const f = first ? i / 16 : (i - 16) / 16;
          const start = first ? pull : rear.deer.position.y + 0.55;
          const end = first
            ? rear.deer.position.y + 0.55
            : leader.deer.position.y + 0.58;
          vertices.setXYZ(
            i,
            first ? 1.31 + 2.34 * f : 3.65 + 3 * f,
            start +
              (end - start) * f -
              (first ? 0.34 : 0.24) * Math.sin(f * Math.PI),
            z + (first ? 0.18 * f : 0.18 - 0.42 * f),
          );
        }
        vertices.needsUpdate = true;
      }
    },
  };
}

function reindeer(root: T.Group, lead: boolean) {
  const fur = lead ? "#bd5823" : "#8e4230";
  const deer = group(root, lead ? 6.08 : 3.08, 0, lead ? -0.24 : 0.18);
  ball(deer, fur, 0, 0.28, 0, 1.65, 0.94, 0.87);
  ball(deer, cream, 0.14, 0.12, 0, 1.32, 0.66, 0.82);
  ball(deer, cream, -0.81, 0.55, 0, 0.49, 0.28, 0.29).rotation.z = -0.66;
  rod(deer, fur, 0.4, 0.32, 0, 0.87, 1.15, 0.68);
  ball(
    deer,
    lead ? red : "#0f9981",
    0.68,
    0.78,
    0,
    0.85,
    0.25,
    0.87,
  ).rotation.z = -0.51;
  ball(deer, gold, 0.91, 0.59, 0.35, 0.23);
  box(deer, "#682939", -0.23, 0.32, 0, 0.18, 0.97, 0.9, 0.085);
  bake(deer);
  const face = group(deer, 0.98, 1.34, 0);
  face.rotation.y = -0.32;
  ball(face, fur, 0, 0, 0, 1.14, 1.06, 0.97);
  ball(face, cream, 0.41, -0.17, 0, 0.93, 0.6, 0.83);
  const nose = ball(face, lead ? "!#ff2135" : dark, 0.81, -0.055, 0, 0.39);
  ball(face, "!#ffd8bd", 0.934, 0.037, 0.113, 0.09);
  for (const i of [-1, 1]) {
    const z = i * 0.37;
    ball(face, dark, 0.24, 0.075, z, 0.18, 0.26, 0.15);
    ball(face, "!#ffffff", 0.28, 0.13, z * 1.16, 0.06);
    ball(face, fur, -0.42, 0.27, z, 0.68, 0.31, 0.32).rotation.z = -0.47;
    ball(face, "#ffad80", -0.46, 0.29, z * 1.3, 0.41, 0.16, 0.13).rotation.z =
      -0.47;
    rod(face, "#753522", -0.23, 0.38, z, -0.52, 1.11, 0.14);
    rod(face, "#753522", -0.4, 0.75, z, -0.81, 0.92, 0.13);
    rod(face, "#753522", -0.46, 0.96, z, -0.22, 1.32, 0.127);
  }
  const tip = nose.position.clone();
  bake(face);
  const legs: T.Group[] = [];
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const leg = group(deer, i * 0.51, 0.17, j * 0.26);
      rod(leg, fur, 0, 0, 0, 0.04, -0.52, 0.25);
      rod(leg, fur, 0.04, -0.49, 0, i * 0.29, -0.88, 0.18);
      ball(leg, dark, i * 0.3, -0.88, 0, 0.29, 0.26, 0.24);
      bake(leg);
      legs.push(leg);
    }

  deer.scale.setScalar(lead ? 0.88 : 0.81);
  return {
    deer,
    face,
    tip,
    stride(phase: number) {
      deer.position.y = (lead ? 0.58 : 0.1) + 0.16 * Math.sin(phase);
      deer.rotation.z = 0.055 * Math.cos(phase);
      face.rotation.z = 0.09 * Math.sin(phase + 0.9);
      legs.forEach((leg, i) => {
        leg.rotation.z =
          0.72 * Math.sin(phase + i * 2.35) + (i < 2 ? -0.32 : 0.32);
      });
    },
  };
}
const snow = "#daefff";
function shopRoof(o: T.Group, n: number) {
  const trim = n === 1 ? "#13425a" : "#a24938";
  box(o, n === 1 ? "#277784" : "#cb8249", 0, 0.43, 0, 4, 0.99, 3);
  box(o, trim, 0, 0.91, 0, 4.36, 0.18, 3.54, 0.072);
  box(o, snow, 0, 1.08, 0, 4.48, 0.29, 3.62, 0.142);
  for (let i = -6; i <= 6; i++) {
    const u = i * 0.31;
    ball(o, snow, u, 1.012, 1.764, 0.42, 0.27 + 0.09 * Math.sin(i), 0.282);
    if (n === 1) {
      // Scalloped candy-striped canvas over the shop windows.
      const cloth = i % 2 ? white : red;
      box(o, cloth, u, -0.25, 1.859, 0.312, 0.126, 0.805).rotation.x = 0.424;
      ball(o, cloth, u, -0.445, 2.185, 0.324, 0.331, 0.122);
    } else {
      ball(
        o,
        "#147355",
        u,
        -0.117 - 0.232 * Math.cos(i * 0.72),
        1.753,
        0.476,
        0.306,
        0.295,
      );
      ball(
        o,
        i % 2 ? red : "!#ffe181",
        u,
        -0.137 - 0.232 * Math.cos(i * 0.72),
        1.901,
        0.149,
      );
    }
  }
  for (const s of [-1, 1]) {
    if (n === 1) {
      box(o, trim, s * 1.41, 0.4, 1.52, 0.605, 0.765, 0.172, 0.07);
      box(o, "!#ffd881", s * 1.41, 0.4, 1.63, 0.465, 0.585, 0.075);
      box(o, trim, s * 1.41, 0.4, 1.69, 0.062, 0.61, 0.038);
    } else {
      box(o, trim, s * 1.733, 0.574, 0, 0.55, 1.926, 3.284, 0.06);
      box(o, snow, s * 1.733, 1.541, 0, 0.714, 0.234, 3.416, 0.116);
      ball(o, gold, s * 1.733, 1.761, 1.176, 0.274);
    }
  }
}
function townhouse(o: T.Group, n: number, wall: string) {
  const ivory = "#ffe0a6";
  const trim = ["#83324c", "#246879", "#b86031", "#524272"][n];
  // Stepped gables and projecting mouldings facing the market square.
  box(o, wall, 0, 0.4, 0, 4, 0.93, 3);
  for (let i = 0; i < 3; i++) {
    const w = 4 - i * (n % 2 ? 1.19 : 0.76);
    const y = 0.86 + i * 0.36;
    box(o, wall, 0, y, 0, w, 0.39, 3);
    box(o, ivory, 0, y + 0.142, 1.563, w + 0.12, 0.14, 0.192);
    box(o, snow, 0, y + 0.228, 0, w + 0.18, 0.135, 3.35, 0.06);
  }
  for (const s of [-1, 1]) {
    const x = s * 1.336;
    box(o, trim, x, 0.462, 1.523, 0.66, 0.823, 0.162, 0.061);
    ball(o, trim, x, 0.829, 1.521, 0.674, 0.54, 0.173);
    ball(o, "!#ffd577", x, 0.817, 1.61, 0.474, 0.405, 0.055);
    box(o, "!#ffbb48", x, 0.481, 1.61, 0.46, 0.704, 0.062);
    box(o, ivory, x, 0.518, 1.664, 0.055, 0.816, 0.046);
    for (let i = 0; i < 8; i++)
      box(o, ivory, s * 1.883, 0.73 - i * 0.39, 1.546, 0.243, 0.342, 0.167);
    ball(o, gold, s * 0.611, 1.923, 1.398, 0.197);
  }
  box(o, trim, 0, -0.223, 1.615, 4, 0.184, 0.284);
  box(o, ivory, 0, -0.35, 1.604, 4.14, 0.097, 0.319);
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * 0.224;
    const y = -0.382 + 0.126 * Math.cos(x * 3.7);
    ball(o, "#095a47", x, y, 1.78, 0.347, 0.213, 0.194);
    ball(o, i % 3 ? "!#ffe896" : red, x, y - 0.029, 1.899, 0.115);
  }
  for (const s of [-1, 1]) {
    box(o, ivory, s * 1.17, -1.827, 1.734, 1.399, 0.153, 0.553);
    for (let j = -3; j <= 3; j++)
      box(o, trim, s * 1.17 + j * 0.18, -1.647, 1.996, 0.044, 0.427, 0.051);
    box(o, trim, s * 1.17, -1.438, 1.996, 1.258, 0.074, 0.073);
  }
}
function capitalRoof(o: T.Group, wall: string, paris: boolean) {
  const trim = paris ? "#1b2c52" : "#653039";
  const cornice = paris ? "#ffedcb" : "#f2cfa0";
  if (paris) {
    box(o, trim, 0, 0.62, 0, 4.24, 1.58, 2.77, 0.16);
    box(o, snow, 0, 1.39, 0, 4.27, 0.21, 2.84, 0.1);
    box(o, "#364870", 0, 0.58, 1.31, 4.22, 1.65, 0.21).rotation.x = -0.36;
    for (let j = -5; j <= 5; j++)
      box(o, trim, j * 0.388, 0.58, 1.446, 0.035, 1.65, 0.035).rotation.x =
        -0.36;
  } else {
    box(o, wall, 0, 0.57, 0, 4, 1.21, 3);
    for (let j = 0; j < 15; j++) {
      box(o, trim, 0, 1.08 - j * 0.22, 1.508, 4, 0.02, 0.025);
      for (let i = 0; i < 6; i++)
        box(
          o,
          trim,
          -1.89 + i * 0.65 + (j % 2) * 0.32,
          0.97 - j * 0.22,
          1.51,
          0.02,
          0.22,
          0.025,
        );
    }
    box(o, trim, 0, 1.15, 0, 4.26, 0.19, 3.37);
    box(o, snow, 0, 1.29, 0, 4.34, 0.19, 3.42, 0.09);
    for (let j = 0; j < 7; j++)
      box(o, cornice, (j - 3) * 0.612, 0.989, 1.588, 0.13, 0.225, 0.15);
  }
  box(o, cornice, 0, -0.196, 1.55, 4.23, 0.143, 0.273);
  for (const x of [-1.25, 0, 1.25]) {
    box(o, cornice, x, 0.45, 1.521, 0.94, 1.03, 0.22, 0.07);
    if (paris) {
      for (const side of [-1, 1])
        box(
          o,
          snow,
          x + side * 0.258,
          1.102,
          1.445,
          0.671,
          0.123,
          0.87,
          0.06,
        ).rotation.z = -side * 0.53;
    }
    if (x) {
      box(o, "!#ffcd79", x, 0.475, 1.658, 0.7, 0.805, 0.07);
      box(o, trim, x, 0.475, 1.7, 0.06, 0.829, 0.047);
      box(o, trim, x, 0.47, 1.7, 0.748, 0.064, 0.045);
      if (paris) {
        box(o, cornice, x, -1.88, 1.713, 1.46, 0.17, 0.705);
        for (let j = -3; j <= 3; j++)
          box(o, trim, x + j * 0.202, -1.595, 2.026, 0.041, 0.5, 0.047);
        box(o, trim, x, -1.344, 2.03, 1.36, 0.055, 0.058);
      }
    }
  }
  for (let i = -9; i <= 9; i++) {
    const y = -0.35 + 0.091 * Math.cos(i * 0.677);
    ball(o, "#165248", i * 0.211, y, 1.79, 0.315, 0.21, 0.205);
    ball(o, i % 3 ? "!#ffdf84" : red, i * 0.211, y - 0.053, 1.89, 0.105);
  }
}
export function house(p: Parent, n: number, chapter = 0) {
  const city = chapter === 1 || chapter === 3 || chapter === 4;
  const root = group(p),
    o = group(root, -0.79, -2.14, 0);
  o.rotation.y = -0.24;
  const wall =
    chapter === 3
      ? ["#ac4e39", "#803a37", "#b45843", "#903d27"][n]
      : chapter === 4
        ? ["#ffce94", "#f6bb95", "#d8b695", "#e39676"][n]
        : city
          ? ["#cc5252", "#269785", "#dc8a47", "#8a6396"][n]
          : ["#bb4740", "#277784", "#81487a", "#bf6b39"][n];
  box(o, wall, 0, -1.87, 0, 4, 4, 3);
  if (!city)
    for (let i = 0; i < 9; i++)
      box(o, "#682e46", 0, -i * 0.45, 1.505, 3.98, 0.034, 0.04);
  const shop = city || n % 2 === 1;
  if (chapter === 3 || chapter === 4) capitalRoof(o, wall, chapter === 4);
  else if (city) townhouse(o, n, wall);
  else if (shop) shopRoof(o, n);
  else box(o, wall, 0, -0.17, 0, 2.83, 2.83, 2.98).rotation.z = Math.PI / 4;
  for (const i of [-1, 1]) {
    if (!city) box(o, "#582940", i * 1.95, -1.7, 1.52, 0.18, 3.4, 0.17);
    for (const z of [-1, 0, 1])
      box(o, "!#ffbb57", i * 2.01, -1.08, z, 0.06, 1.16, 0.52);
    if (shop) continue;
    const roof = group(o, 1.1 * i, 0.72, 0);
    roof.rotation.z = (-i * Math.PI) / 4;
    box(roof, "#512942", 0, 0, 0, 3.32, 0.37, 3.77, 0.08);
    box(roof, snow, 0, 0.24, 0, 3.5, 0.36, 3.92, 0.17);
    for (let j = 0; j < 10; j++) {
      const x = -1.52 + j * 0.34;
      ball(
        roof,
        snow,
        x,
        0.16,
        1.89,
        0.52,
        0.33 + 0.17 * Math.sin(j * 4 + n),
        0.3,
      );
      ball(
        roof,
        ["!#ffd467", "!#ff5868", "!#6bffeb"][j % 3],
        x,
        -0.21,
        1.93,
        0.115,
      );
    }
    if (n === 2) {
      rod(o, cream, i * 0.55, -0.33, 1.6, i * 1.388, 0.402, 0.131);
      for (let j = 0; j < 4; j++)
        ball(
          o,
          "!#fff69c",
          i * 0.95,
          0.395,
          1.699,
          0.075,
          0.53,
          0.08,
        ).rotation.z = (j * Math.PI) / 4;
    }
  }
  for (const x of [-1.17, 0, 1.17]) {
    const y = x ? -1.17 : 0.44,
      w = x ? 0.94 : 0.86;
    box(o, "#532741", x, y, 1.53, w + 0.25, w + 0.36, 0.18, 0.08);
    box(o, "!#ffab3a", x, y, 1.64, w, w + 0.14, 0.06);
    box(o, "!#ffea94", x, y + 0.12, 1.68, w - 0.14, w - 0.18, 0.05);
    box(o, "#9b4628", x, y, 1.73, 0.085, w + 0.17, 0.07);
    box(o, "#9b4628", x, y, 1.73, w, 0.08, 0.07);
    box(o, snow, x, y - w * 0.5 - 0.14, 1.7, w + 0.28, 0.17, 0.38, 0.08);
    if (x && !shop)
      for (const s of [-1, 1]) {
        box(
          o,
          n === 2 ? "#efb664" : "#197866",
          x + s * 0.655,
          y,
          1.619,
          0.2,
          1.108,
          0.103,
          0.038,
        );
        for (let k = -2; k <= 2; k++)
          box(
            o,
            n === 2 ? "#ab6734" : "#11554c",
            x + s * 0.655,
            y + 0.17 * k,
            1.675,
            0.178,
            0.044,
            0.035,
          );
      }
  }
  box(o, "#15455a", 0, -2.05, 1.54, 0.93, 2.59, 0.18, 0.08);
  if (city) {
    for (let i = 0; i < 4; i++) {
      box(
        o,
        "#79525a",
        0,
        -3.39 - i * 0.165,
        1.66 + i * 0.145,
        1.48 + i * 0.16,
        0.205,
        0.48,
      );
      box(
        o,
        snow,
        0,
        -3.29 - i * 0.165,
        1.66 + i * 0.145,
        1.53 + i * 0.16,
        0.069,
        0.51,
        0.034,
      );
    }
    for (const s of [-1, 1]) {
      box(o, "#543551", s * 1.339, -2.841, 1.56, 0.884, 1.476, 0.171, 0.075);
      box(o, "!#ffab3a", s * 1.339, -2.841, 1.659, 0.72, 1.273, 0.041);
      box(o, cream, s * 1.339, -2.841, 1.72, 0.07, 1.31, 0.048);
      box(o, cream, s * 1.339, -2.545, 1.72, 0.8, 0.07, 0.048);
    }
    ball(o, gold, 0.282, -2.594, 1.68, 0.112);
  }
  for (let j = 0; j < 12; j++)
    ball(
      o,
      j % 3 ? "#06714c" : red,
      0.31 * Math.cos(j * 0.524),
      -1.37 + 0.31 * Math.sin(j * 0.524),
      1.69,
      0.2,
    );
  const stack = group(root);
  if (chapter === 4) stack.scale.x = parisScale;
  box(stack, "#8e3841", 0, -1, 0, 1.08, 1.83, 1.07);
  for (let j = 0; j < 5; j++)
    for (let i = -1; i <= 1; i++)
      box(
        stack,
        j % 2 ? "#b74836" : "#ce6045",
        i * 0.36,
        -0.39 - j * 0.29,
        0.54,
        0.33,
        0.26,
        0.04,
      );
  box(stack, "#632d41", 0, -0.24, 0, 1.39, 0.31, 1.37, 0.07);
  box(stack, snow, 0, -0.08, 0, 1.47, 0.22, 1.45, 0.105);
  box(stack, "#241636", 0, 0.041, 0, 1.08, 0.015, 1.05);
  box(stack, snow, 0, 0.053, 0.577, 1.33, 0.115, 0.203, 0.055);
  return bake(root);
}
export function pine(p: Parent) {
  const o = group(p);
  for (let i = 0; i < 4; i++) {
    let w = 2.9 - i * 0.46;
    part(o, "#0c4e60", 0, 1 + i * 0.84, 0, w, 2, w, -2);

    part(o, snow, 0, 1.38 + i * 0.84, 0, w * 0.84, 1.76, w * 0.84, -2);
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 + i * 1.5;
      // Trees never rotate. Far-side boughs behind the trunk cannot be seen.
      if (Math.sin(a) > 0.72) continue;
      const b = group(o, 0, i * 0.84, 0);
      b.rotation.y = a;
      for (const [color, y, r] of [
        ["#14536a", 0.51, 0.23],
        [snow, 0.71, 0.217],
      ] as const) {
        const branch = part(
          b,
          color,
          w * 0.286,
          y + 0.09 * Math.sin(j * 8),
          0,
          w * 0.32,
          w * 0.56,
          w * r,
          -3,
        );
        branch.rotation.z = 0.87;
      }
      if (j % 2 == 0)
        ball(
          b,
          ["!#ffd587", "!#ff5a47", "!#55f9de"][(j + i) % 3],
          w * 0.45,
          0.45,
          0,
          0.097,
        );
    }
  }
  return bake(o);
}

// Bake each rigid part separately so copies share geometry but wave independently.
export function resident(p: Parent, variant: number) {
  const child = group(p);
  const coat = ["#108d84", "#fc4b4d", "#5351ba", "#2494cf"][variant];
  const complexion = [skin, "#ad5d39", "#ffbe8e", "#d48759"][variant];
  const hair = ["#552338", "#351d31", "#b54723", "#412039"][variant];
  ball(child, coat, 0, 0.135, 0, 0.49, 0.33, 0.31);
  ball(child, hair, 0, 0.51, 0, 0.63, 0.63, 0.38);
  ball(child, complexion, 0, 0.46, 0.08, 0.56, 0.52, 0.33);
  for (const s of [-1, 1]) {
    ball(child, dark, s * 0.113, 0.47, 0.242, 0.051, 0.08, 0.04);
    ball(child, "#ff7862", s * 0.168, 0.385, 0.21, 0.08, 0.052, 0.04);
    ball(child, hair, s * 0.175, 0.68, 0.18, 0.3, 0.14, 0.12).rotation.z =
      -s * 0.51;
  }
  ball(child, dark, 0, 0.356, 0.24, 0.084, 0.052, 0.04);
  ball(child, coat, -0.026, 0.755, 0.035, 0.68, 0.36, 0.48);
  ball(child, white, 0, 0.69, 0.07, 0.718, 0.114, 0.48);
  ball(child, gold, -0.15, 0.924, 0.05, 0.164);
  bake(child);
  const arm = group(child, 0.19, 0.16, 0.17);
  rod(arm, coat, 0, 0, 0, 0.15, 0.23, 0.143);
  ball(arm, red, 0.16, 0.26, 0, 0.17, 0.22, 0.144);
  arm.name = "mitten";
  bake(arm);
  return child;
}

export function snowman(p: Parent) {
  const o = group(p);
  ball(o, snow, 0, 0.5, 0, 1.21, 1.25, 1.18);
  ball(o, white, 0, 1.3, 0, 0.96, 0.89, 0.92);
  for (const s of [-1, 1]) {
    ball(o, dark, 0.17 * s, 1.38, 0.422, 0.091);
    for (let i = 1; i <= 2; i++)
      ball(o, dark, 0.09 * i * s, 1.16 + 0.025 * i * i, 0.425, 0.046);
  }
  ball(o, dark, 0, 1.16, 0.44, 0.046);
  part(o, "#ff6721", 0.132, 1.284, 0.51, 0.17, 0.46, 0.17, -2).rotation.z =
    -1.52;
  for (let i = 0; i < 3; i++) ball(o, dark, 0, 0.73 - i * 0.21, 0.585, 0.105);
  ball(o, red, 0, 1, 0, 1.016, 0.246, 1.034);
  box(o, red, -0.265, 0.75, 0.486, 0.22, 0.59, 0.133, 0.05).rotation.z = -0.31;
  box(o, gold, -0.327, 0.57, 0.554, 0.207, 0.048, 0.03).rotation.z = -0.31;
  const hat = group(o, -0.035, 1.671, 0);
  hat.rotation.z = 0.125;
  ball(hat, "#192244", 0, 0, 0, 1.07, 0.145, 1.024);
  box(hat, "#1b2b4a", 0, 0.224, 0, 0.69, 0.504, 0.68, 0.113);
  box(hat, "#198576", 0, 0.136, 0, 0.712, 0.137, 0.702, 0.065);
  ball(hat, snow, -0.04, 0.46, 0.015, 0.71, 0.166, 0.68);
  ball(hat, red, 0.206, 0.15, 0.36, 0.134);
  rod(o, "#682b1c", -0.39, 0.76, 0, -0.741, 0.62, 0.096);
  ball(o, red, -0.761, 0.624, 0, 0.247, 0.302, 0.227);
  bake(o);
  const arm = group(o, 0.41, 0.741, 0);
  arm.name = "mitten";
  rod(arm, "#682b1c", 0, 0, 0, 0.418, 0.42, 0.094);
  ball(arm, red, 0.437, 0.48, 0.008, 0.279, 0.343, 0.221);
  ball(arm, red, 0.321, 0.442, 0.071, 0.156, 0.168, 0.143);
  bake(arm);
  return o;
}

export function lamp(p: Parent) {
  const o = group(p),
    metal = "#19304b";
  box(o, metal, 0, 1, 0, 0.145, 2, 0.145);
  box(o, metal, 0, 0.246, 0, 0.32, 0.5, 0.32, 0.054);
  for (const y of [0.5, 1.51, 1.875])
    box(o, gold, 0, y, 0, 0.218, 0.088, 0.218);
  box(o, metal, 0, 1.988, 0, 0.64, 0.118, 0.64, 0.049);
  box(o, "!#ffbe4f", 0, 2.32, 0, 0.498, 0.606, 0.498);
  box(o, "!#fffad1", 0, 2.35, 0.258, 0.412, 0.466, 0.025);
  for (const i of [-1, 1]) {
    box(o, metal, 0.258 * i, 2.32, 0.259, 0.062, 0.64, 0.067);
    ball(o, red, 0.154 * i, 1.619, 0.114, 0.369, 0.23, 0.144).rotation.z =
      0.39 * i;
    box(o, red, 0.127 * i, 1.444, 0.117, 0.127, 0.361, 0.081).rotation.z =
      0.392 * i;
  }
  ball(o, gold, 0, 1.63, 0.213, 0.147);
  box(o, metal, 0, 2.667, 0, 0.778, 0.149, 0.778, 0.053);
  part(o, snow, 0, 2.851, 0, 1.03, 0.403, 1.03, -2);
  ball(o, gold, 0, 3.051, 0, 0.151);
  return bake(o);
}

export function snowbank(p: Parent) {
  const o = group(p);
  for (let i = 0; i < 5; i++) {
    ball(
      o,
      i % 2 ? snow : "#bbd8fb",
      i * 1.72 - 3.45,
      -0.18,
      0.05 * i,
      3.4,
      0.74 + 0.21 * Math.cos(i * 2),
      1.81,
    );
  }
  return bake(o);
}

export function marketTree(p: Parent) {
  const tree = group(p);
  for (let k = 0; k < 5; k++) {
    const height = 1.38 + k * 0.94,
      width = 4.16 - 0.62 * k;
    part(
      tree,
      k % 2 ? "#0c5d54" : "#0b7467",
      0,
      height,
      0,
      width,
      2.77,
      width,
      -2,
    );
    part(tree, snow, 0, height + 0.5, 0, width * 0.7, 2.07, width * 0.7, -2);
    for (let i = 0; i < 17; i++) {
      const a = (i / 16) * Math.PI;
      const b = group(tree, 0, height - 1.11 + 0.136 * Math.cos(a * 4), 0);
      b.rotation.y = a - Math.PI / 2;
      ball(
        b,
        ["!#ffe796", "!#ff5057", "!#72fff5", "!#ffad38"][(i + k) % 4],
        0,
        0,
        width * 0.475,
        0.162,
      );
      if (i % 3 === 0)
        ball(b, i % 2 ? red : gold, 0, 0.24, width * 0.427, 0.29);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = group(tree, 0, 6.543, 0);
    a.rotation.z = i * Math.PI * 0.4;
    part(a, "!#ffe579", 0, 0.212, 0, 0.409, 0.674, 0.32, -2);
  }
  return bake(tree);
}

export function gondolaLift(p: Parent) {
  const lift = group(p, 0, 0, -6);
  const wire = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: 0x293853 }),
  );
  lift.add(wire);
  const cars = [red, "#137d9d"].map((color) => {
    const pivot = group(lift);
    const cabin = group(pivot, 0, -1.47, 0);
    cabin.rotation.y = -0.31;
    box(cabin, color, 0, 0, 0, 1.56, 1.27, 1.25, 0.194);
    box(cabin, "#183955", 0, 0.137, 0, 1.59, 0.738, 1.272, 0.132);
    box(cabin, snow, 0, 0.607, 0, 1.688, 0.19, 1.386, 0.091);
    for (const s of [-1, 1]) {
      box(
        cabin,
        "!#ffcb71",
        s * 0.344,
        0.133,
        0.644,
        0.577,
        0.546,
        0.046,
        0.023,
      );
      box(cabin, "!#ffe79d", 0.797, 0.133, s * 0.277, 0.041, 0.556, 0.44, 0.02);
      ball(cabin, "!#ffe594", s * 0.545, -0.389, 0.626, 0.126);
    }
    for (const r of [0, Math.PI / 2])
      box(cabin, white, 0, -0.394, 0.637, 0.09, 0.38, 0.04).rotation.z = r;
    bake(cabin);
    const carriage = group(pivot);
    box(carriage, "#263251", 0, -0.361, 0, 0.114, 0.839, 0.113);
    box(carriage, "#23304e", 0, 0, 0, 0.633, 0.13, 0.142);
    bake(carriage);
    pivot.scale.setScalar(0.78);
    return pivot;
  });
  let previousWidth = 0;
  const height = (f: number) => 5.74 + 3.46 * f - 3 * f * (1 - f);
  return {
    lift,
    move(width: number, time: number, wind: number) {
      if (!lift.visible) return;
      if (width !== previousWidth) {
        wire.geometry.dispose();
        wire.geometry = new T.BufferGeometry().setFromPoints(
          Array.from({ length: 51 }, (_, i) => {
            const f = i / 50;
            return new T.Vector3(f * width, height(f), 0);
          }),
        );
        previousWidth = width;
      }
      cars.forEach((car, i) => {
        const f = ((time * 0.054 + i * 0.5 + 0.14) % 1) * 1.12 - 0.06;
        car.position.set(f * width, height(f), 0);
        car.rotation.z = 0.057 * Math.sin(time * 2.7 + i) + wind * 0.021;
      });
    },
  };
}
