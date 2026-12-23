import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { QUESTIONS } from "./monitor";
import { wrapText } from "./monitor";

type Pos = [number, number, number];
export const std = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial(o);
export const phys = (o: T.MeshPhysicalMaterialParameters) => new T.MeshPhysicalMaterial(o);
export const box = (w: number, h: number, d: number, r = 0.002) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export function mesh(g: T.BufferGeometry, m: T.Material, parent: T.Object3D, p: Pos = [0, 0, 0]) {
  const o = new T.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  o.position.set(...p);
  parent.add(o);
  return o;
}
/** A decal lying flat on something */
export function flat(w: number, h: number, m: T.Material, parent: T.Object3D, p: Pos) {
  const o = mesh(new T.PlaneGeometry(w, h), m, parent, p);
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
  return o;
}
export type Paint = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function paper(w: number, h: number, paint?: Paint) {
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  const c = el.getContext("2d")!;
  const tex = new T.CanvasTexture(el);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  const redraw = (f: Paint) => { c.save(); f(c, w, h); c.restore(); tex.needsUpdate = true; };
  if (paint) redraw(paint);
  return { tex, c, redraw };
}
const hand = "JarFont, cursive", serif = "Georgia, 'Times New Roman', serif";

/** A book that can be opened: cover hinged on the left edge. */
export function openable(w: number, d: number, h: number, colour: number, cover: Paint, page: Paint, pageW = 720) {
  const g = new T.Group(), cloth = std({ color: colour, roughness: 0.72 }), t = Math.min(0.004, h * 0.18);
  mesh(box(w, t, d, t / 2), cloth, g, [0, t / 2, 0]);
  mesh(box(t, h, d, t / 2), cloth, g, [-w / 2, h / 2, 0]);
  const edge = paper(32, 256, (c, a, b) => { for (let i = 0; i < b; i++) { c.fillStyle = `hsl(42 26% ${74 + Math.random() * 16}%)`; c.fillRect(0, i, a, 1); } });
  mesh(new T.BoxGeometry(w - 0.008, h - 2 * t, d - 0.008), std({ map: edge.tex, roughness: 1 }), g, [-0.001, h / 2, 0]);
  const sheet = paper(pageW, Math.round((pageW * d) / w), page);
  flat(w - 0.009, d - 0.009, std({ map: sheet.tex, roughness: 0.95 }), g, [-0.001, h - t + 0.0004, 0]);
  const hinge = new T.Group();
  hinge.position.set(-w / 2, h, 0);
  g.add(hinge);
  mesh(box(w, t, d, t / 2), cloth, hinge, [w / 2, 0, 0]);
  const inside = mesh(new T.PlaneGeometry(w * 0.96, d * 0.96), std({ color: 0xe9dfc6, roughness: 1 }), hinge, [w / 2, -t / 2 - 0.0004, 0]);
  inside.rotation.x = Math.PI / 2;
  const front = paper(512, Math.round((512 * d) / w), cover);
  flat(w * 0.94, d * 0.94, std({ map: front.tex, transparent: true, metalness: 0.6, roughness: 0.4 }), hinge, [w / 2, t / 2 + 0.0004, 0]);
  return { g, hinge, sheet };
}

export const lawCover: Paint = (c, a, b) => {
  c.strokeStyle = c.fillStyle = "#e0b45c"; c.lineWidth = 7; c.strokeRect(18, 18, a - 36, b - 36); c.lineWidth = 2; c.strokeRect(34, 34, a - 68, b - 68);
  c.textAlign = "center"; c.font = `600 74px ${serif}`; c.fillText("LEGAL", a / 2, b * 0.4); c.fillText("ATLAS", a / 2, b * 0.4 + 84);
  c.font = `30px ${serif}`; c.fillText("Peraturan Indonesia", a / 2, b * 0.4 + 160);
};
export const lawPage = (q?: (typeof QUESTIONS)[number]): Paint => (c, a, b) => {
  c.fillStyle = "#f3ead4"; c.fillRect(0, 0, a, b);
  if (!q) return;
  c.fillStyle = "#6b5d49"; c.font = `26px ${serif}`; c.textAlign = "center"; c.fillText(q.doc, a / 2, 70);
  c.fillStyle = "#2b2016"; c.font = `600 46px ${serif}`; c.fillText(q.pasal, a / 2, 150);
  c.textAlign = "left"; c.font = `27px ${serif}`;
  let y = 220;
  if (q.before) y = wrapText(c, q.before, 58, y, a - 116, 39) + 22;
  wrapText(c, q.text, 58, y, a - 116, 39, (line, ly) => {
    c.fillStyle = "#ffe36e"; c.fillRect(52, ly - 28, c.measureText(line).width + 12, 38); c.fillStyle = "#2b2016";
  });
};
export const passCover: Paint = (c, a, b) => {
  c.fillStyle = c.strokeStyle = "#e6c06a"; c.textAlign = "center"; c.lineWidth = 6;
  c.beginPath(); c.arc(a / 2, b * 0.42, 92, 0, 7); c.stroke();
  c.lineWidth = 3; for (const r of [30, 62]) { c.beginPath(); c.ellipse(a / 2, b * 0.42, r, 92, 0, 0, 7); c.stroke(); }
  c.beginPath(); c.moveTo(a / 2 - 92, b * 0.42); c.lineTo(a / 2 + 92, b * 0.42); c.stroke();
  c.font = `600 50px ${serif}`; c.fillText("SAFARLY", a / 2, b * 0.17); c.font = `36px ${serif}`; c.fillText("travel book", a / 2, b * 0.78);
};
export const passPage = (stamp: number): Paint => (c, a, b) => {
  c.fillStyle = "#efeadb"; c.fillRect(0, 0, a, b);
  c.strokeStyle = "#cfd9cf"; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(a / 2, b * 1.1, 60 + i * 46, 0, 7); c.stroke(); }
  c.fillStyle = "#6b6657"; c.font = `28px ${serif}`; c.fillText("VISAS", 44, 64);
  if (stamp <= 0) return;
  c.translate(a / 2, b * 0.48); c.rotate(-0.16); c.scale(2.2 - 1.2 * stamp, 2.2 - 1.2 * stamp); c.globalAlpha = stamp * 0.88;
  c.strokeStyle = c.fillStyle = "#a8322a"; c.lineWidth = 9; c.beginPath(); c.roundRect(-215, -130, 430, 260, 26); c.stroke(); c.lineWidth = 3; c.beginPath(); c.roundRect(-198, -113, 396, 226, 18); c.stroke();
  c.textAlign = "center"; c.font = `700 66px ${serif}`; c.fillText("ISTANBUL", 0, 8); c.font = `28px ${serif}`; c.fillText("ARRIVED BY WINDOW", 0, 60); c.fillText(new Date().toLocaleDateString("en-GB"), 0, -62);
};
export const ticket: Paint = (c, a, b) => {
  c.fillStyle = "#fffdf6"; c.fillRect(0, 0, a, b); c.fillStyle = "#1f6f63"; c.fillRect(0, 0, a, 62);
  c.fillStyle = "#fff"; c.font = "600 32px sans-serif"; c.fillText("BOARDING PASS", 26, 43); c.fillStyle = "#141210"; c.font = "700 96px sans-serif"; c.fillText("CGK", 26, 178); c.fillText("IST", a - 330, 178);
  c.font = "60px sans-serif"; c.fillText("→", a / 2 - 80, 168); c.font = `44px ${hand}`; c.fillText("Alfajar", 28, 254); c.font = "26px sans-serif"; c.fillText("SEAT 1A · WINDOW", a - 360, 250);
  for (let x = 0; x < 100; x += 3) if (Math.random() > 0.4) c.fillRect(a - 116 + x, 80, 2, b - 100);
};
export const phoneScreen = (n: number): Paint => (c, a, b) => {
  c.fillStyle = "#fdfcf8"; c.fillRect(0, 0, a, b); c.textAlign = "center"; c.fillStyle = "#141210"; c.font = `66px ${hand}`;
  c.fillText("What brings", a / 2, 230); c.fillText("you here?", a / 2, 302);
  c.lineWidth = 16; c.strokeStyle = "#e4e2dc"; c.beginPath(); c.arc(a / 2, 550, 130, 0, 7); c.stroke();
  c.strokeStyle = "#b5704e"; c.beginPath(); c.arc(a / 2, 550, 130, -1.57, -1.57 + 6.283 * (1 - n / 10)); c.stroke();
  c.font = "600 100px 'IBM Plex Sans', sans-serif"; c.fillText(n > 0 ? String(Math.ceil(n)) : "✓", a / 2, 586);
  c.font = `46px ${hand}`; c.fillStyle = "#5b5b5b"; c.fillText(n > 0 ? "just breathe" : "thanks for waiting", a / 2, 810);
};

/** Drawn retina: an illustration, never a patient scan. */
export const retina: Paint = (x, w) => {
  x.fillStyle = "#050302"; x.fillRect(0, 0, w, w); x.beginPath(); x.arc(512, 512, 470, 0, 7); x.clip();
  let g = x.createRadialGradient(560, 500, 40, 512, 512, 480);
  g.addColorStop(0, "#b8431c"); g.addColorStop(0.55, "#c95a22"); g.addColorStop(1, "#64200c"); x.fillStyle = g; x.fillRect(0, 0, w, w);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const vein = (a: number, b: number, ang: number, len: number, wd: number) => {
    if (wd < 0.8) return;
    const kids: [number, number, number, number, number][] = [];
    x.strokeStyle = `rgba(112,14,10,${0.55 + wd / 40})`; x.lineWidth = wd; x.lineCap = "round"; x.beginPath(); x.moveTo(a, b);
    for (let i = 0; i < len; i++) { ang += (rnd() - 0.5) * 0.26; a += Math.cos(ang) * 13; b += Math.sin(ang) * 13; x.lineTo(a, b); if (i > 4 && rnd() < 0.13) kids.push([a, b, ang + (rnd() < 0.5 ? -0.6 : 0.6), (len * 0.6) | 0, wd * 0.6]); }
    x.stroke(); kids.forEach((k) => vein(...k));
  };
  for (const q of [-1.9, -1.2, -2.5, 1.9, 1.2, 2.5, -0.4, 0.5, 3.1]) vein(300, 500, q, 42, 11);
  g = x.createRadialGradient(300, 500, 5, 300, 500, 78); g.addColorStop(0, "#fff3c4"); g.addColorStop(0.6, "#f6c46b"); g.addColorStop(1, "#f6c46b00"); x.fillStyle = g; x.fillRect(200, 400, 200, 200);
  g = x.createRadialGradient(620, 520, 5, 620, 520, 100); g.addColorStop(0, "#5a1408cc"); g.addColorStop(1, "#5a140800"); x.fillStyle = g; x.fillRect(500, 400, 240, 240);
  for (let i = 0; i < 34; i++) { x.fillStyle = i % 3 ? "#f7dc83dd" : "#6d0c08cc"; x.beginPath(); x.arc(730 + (rnd() - 0.5) * 150, 330 + (rnd() - 0.5) * 130, 2 + rnd() * 7, 0, 7); x.fill(); }
};
/** Where the spots are on the retina, in texture coordinates */
export const SPOT = new T.Vector2(0.713, 0.678);
export function lensMaterial(map: T.Texture) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { m: { value: map }, c: { value: new T.Vector2(0.5, 0.5) }, heat: { value: 0 }, on: { value: 0 }, dim: { value: 1 }, spot: { value: SPOT } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D m;uniform vec2 c,spot;uniform float heat,dim,on;varying vec2 v;void main(){vec2 d=v-.5;float r=length(d)*2.;vec2 q=c+d*.24*(1.+.35*r*r);vec3 k=texture2D(m,q).rgb;
      float h=exp(-dot(q-spot,q-spot)*130.);vec3 j=mix(vec3(.05,.15,.8),mix(vec3(.1,.9,.6),vec3(1.,.25,.05),smoothstep(.5,1.,h)),smoothstep(.1,.6,h));k=mix(k,j,heat*.6*smoothstep(.04,.3,h));
      k*=1.-.45*smoothstep(.8,1.,r);k+=.12*smoothstep(.25,0.,length(d-vec2(-.2,.24)));
      // Off the print it is just clear glass: a faint rim and a glint
      float glint=smoothstep(.2,0.,length(d-vec2(-.2,.24)))*.35+smoothstep(.75,1.,r)*.12;gl_FragColor=mix(vec4(vec3(dim),glint),vec4(k*dim,1.),on);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
}

export function keyboard() {
  const g = new T.Group();
  mesh(box(0.31, 0.014, 0.112, 0.006), std({ color: 0xd8d4ca, roughness: 0.55 }), g, [0, 0.009, 0]);
  const rows = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5], [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25], [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75], [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]];
  const names = ["Escape 1 2 3 4 5 6 7 8 9 0 - = Backspace", "Tab q w e r t y u i o p [ ] \\", "CapsLock a s d f g h j k l ; ' Enter", "Shift z x c v b n m , . / Shift", "Control Alt Meta Space Alt Fn Menu Control"].map((r) => r.split(" "));
  const u = 0.0198, by: Record<string, { p: Pos; key: string }[]> = {};
  rows.forEach((r, z) => { let x = -7.5 * u; r.forEach((w, i) => { const accent = (z === 0 && i === 0) || (z === 2 && i === r.length - 1); (by[`${w}|${accent ? 2 : w > 1 && w < 6 ? 1 : 0}`] ??= []).push({ p: [x + (w * u) / 2, 0.021, (z - 2) * u], key: names[z][i] }); x += w * u; }); });
  const cols = [0xf6f3ea, 0xb9b3a6, 0xb5704e], m = new T.Matrix4(), caps: T.InstancedMesh[] = [];
  const find = new Map<string, { inst: T.InstancedMesh; i: number; p: Pos }>();
  for (const [k, ks] of Object.entries(by)) {
    const [w, c] = k.split("|").map(Number);
    const inst = new T.InstancedMesh(box(w * u - 0.0022, 0.0085, u - 0.0022, 0.0022), std({ color: cols[c], roughness: 0.6 }), ks.length);
    ks.forEach(({ p, key }, i) => { inst.setMatrixAt(i, m.makeTranslation(...p)); if (!find.has(key)) find.set(key, { inst, i, p }); });
    inst.userData.keys = ks.map((q) => q.key);
    inst.castShadow = inst.receiveShadow = true;
    caps.push(inst); g.add(inst);
  }
  g.rotation.x = 0.05;
  /** Push a keycap down by `k` (0 = up, 1 = bottomed out) */
  const press = (key: string, k: number) => { const f = find.get(key); if (!f) return; f.inst.setMatrixAt(f.i, m.makeTranslation(f.p[0], f.p[1] - 0.0042 * k, f.p[2])); f.inst.instanceMatrix.needsUpdate = true; };
  return { g, press, has: (key: string) => find.has(key) };
}

export function mug() {
  const g = new T.Group(), m = phys({ color: 0x2f4f6b, roughness: 0.32, clearcoat: 0.6, side: T.DoubleSide });
  const pts = [[0, 0], [0.034, 0], [0.038, 0.004], [0.039, 0.09], [0.0375, 0.092], [0.036, 0.09], [0.035, 0.008], [0, 0.007]].map((p) => new T.Vector2(p[0], p[1]));
  mesh(new T.LatheGeometry(pts, 48), m, g);
  const h = mesh(new T.TorusGeometry(0.024, 0.005, 12, 28, Math.PI * 1.1), m, g, [0.036, 0.047, 0]); h.rotation.z = -Math.PI * 0.55;
  const c = mesh(new T.CircleGeometry(0.0352, 40), phys({ color: 0x1d0d05, roughness: 0.08, clearcoat: 1 }), g, [0, 0.08, 0]); c.rotation.x = -Math.PI / 2;
  return { g, coffee: c };
}

export function curtain(w: number, h: number) {
  const g = new T.PlaneGeometry(w, h, 90, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / w + 0.5, y = p.getY(i) / h + 0.5, a = 0.015 + 0.007 * (1 - y);
    p.setZ(i, Math.sin(x * 34 + Math.sin(y * 3) * 0.5) * a + Math.sin(x * 13 + 1) * 0.007);
  }
  g.computeVertexNormals();
  return g;
}
