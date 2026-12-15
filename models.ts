import * as T from "three";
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
  const key = r > 0 ? [w, h, d, r].join() : String(r);
  if (!shapes.has(key))
    shapes.set(
      key,
      r > 0
        ? new RoundedBoxGeometry(w, h, d, 2, r)
        : r === 0
          ? new T.BoxGeometry()
          : r == -1
            ? new T.SphereGeometry(0.5, 16, 12)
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
        const g = o.geometry.index
          ? o.geometry.toNonIndexed()
          : o.geometry.clone();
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
export function house(p: Parent, n: number) {
  const root = group(p),
    o = group(root, -0.79, -2.14, 0);
  o.rotation.y = -0.24;
  const wall = ["#bb4740", "#277784", "#81487a", "#bf6b39"][n];
  box(o, wall, 0, -1.87, 0, 4, 4, 3);
  for (let i = 0; i < 9; i++)
    box(o, "#682e46", 0, -i * 0.45, 1.505, 3.98, 0.034, 0.04);
  box(o, wall, 0, -0.17, 0, 2.83, 2.83, 2.98).rotation.z = Math.PI / 4;
  for (const i of [-1, 1]) {
    box(o, "#582940", i * 1.95, -1.7, 1.52, 0.18, 3.4, 0.17);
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
    for (const z of [-1, 0, 1])
      box(o, "!#ffbb57", i * 2.01, -1.08, z, 0.06, 1.16, 0.52);
  }
  for (const x of [-1.17, 0, 1.17]) {
    const y = x ? -1.17 : 0.44,
      w = x ? 0.94 : 0.75;
    box(o, "#532741", x, y, 1.53, w + 0.25, w + 0.36, 0.18, 0.08);
    box(o, "!#ffab3a", x, y, 1.64, w, w + 0.14, 0.06);
    box(o, "!#ffea94", x, y + 0.12, 1.68, w - 0.14, w - 0.18, 0.05);
    box(o, "#9b4628", x, y, 1.73, 0.085, w + 0.17, 0.07);
    box(o, "#9b4628", x, y, 1.73, w, 0.08, 0.07);
    box(o, snow, x, y - w * 0.5 - 0.14, 1.7, w + 0.28, 0.17, 0.38, 0.08);
  }
  box(o, "#15455a", 0, -2.05, 1.54, 0.93, 2.59, 0.18, 0.08);
  for (let j = 0; j < 12; j++)
    ball(
      o,
      j % 3 ? "#06714c" : red,
      0.31 * Math.cos(j * 0.524),
      -1.37 + 0.31 * Math.sin(j * 0.524),
      1.69,
      0.2,
    );
  box(root, "#8e3841", 0, -1, 0, 1.08, 1.83, 1.07);
  for (let j = 0; j < 5; j++)
    for (let i = -1; i <= 1; i++)
      box(
        root,
        j % 2 ? "#b74836" : "#ce6045",
        i * 0.36,
        -0.39 - j * 0.29,
        0.54,
        0.33,
        0.26,
        0.04,
      );
  box(root, "#632d41", 0, -0.24, 0, 1.39, 0.31, 1.37, 0.07);
  box(root, snow, 0, -0.08, 0, 1.47, 0.22, 1.45, 0.105);
  box(root, "#241636", 0, 0.041, 0, 1.08, 0.015, 1.05);
  return bake(root);
}
export function pine(p: Parent) {
  const o = group(p);
  for (let i = 0; i < 4; i++) {
    let w = 2.9 - i * 0.46;
    part(o, "#0c4e60", 0, 1 + i * 0.84, 0, w, 2, w, -2);

    part(o, snow, 0, 1.38 + i * 0.84, 0, w * 0.84, 1.76, w * 0.84, -2);
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 + i * 1.5,
        b = group(o, 0, i * 0.84, 0);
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
          -1,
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
