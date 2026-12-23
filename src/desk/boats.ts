import * as T from "three";
import { box, mesh, paper, std } from "./objects";

/**
 * Real 3D traffic for the Istanbul view. Everything is modelled in metres and rendered
 * from the room's camera into its own target; the window shader lays it over the water.
 */
const DEPTH = -8;

/** Hull lofted from plan-view stations: pointed bow at +x, transom stern, flared sides. */
function hull(len: number, half: number, low: number, high: number, sheer: number, flare = 0.62) {
  const n = 44, m = 8, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const width = (t: number) => half * (t > 0 ? Math.pow(1 - Math.pow(t, 2.3), 0.85) : 1 - 0.28 * Math.pow(-t, 4));
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 2 - 1, top = high + sheer * Math.pow(Math.max(0, t), 2.4) + sheer * 0.25 * Math.pow(Math.max(0, -t), 3);
      for (let k = 0; k <= m; k++) {
        const v = k / m, w = width(t) * (flare + (1 - flare) * Math.pow(v, 0.6));
        pos.push((t * len) / 2 + Math.max(0, t) ** 3 * v * len * 0.035, low + (top - low) * v, side * w);
        uv.push(i / n, v);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
      const a = base + i * (m + 1) + k, b = a + m + 1;
      if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const row = (m + 1), other = (n + 1) * row; // transom and deck close the shell
  for (let k = 0; k < m; k++) idx.push(k, k + 1, other + k, other + k, k + 1, other + k + 1);
  for (let i = 0; i < n; i++) { const a = i * row + m, b = a + row; idx.push(a, b, other + a, b, other + b, other + a); }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Deck house: rounded plan extruded upwards, one window bay every `pitch` metres. */
function house(x0: number, x1: number, half: number, h: number, round: number) {
  const s = new T.Shape();
  s.moveTo(x0 + 0.6, -half); s.lineTo(x1 - round, -half); s.quadraticCurveTo(x1, -half, x1, 0); s.quadraticCurveTo(x1, half, x1 - round, half); s.lineTo(x0 + 0.6, half); s.quadraticCurveTo(x0, half, x0, half - 0.6); s.lineTo(x0, -half + 0.6); s.quadraticCurveTo(x0, -half, x0 + 0.6, -half);
  const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  return g;
}
function bays(pitch: number, h: number, wall: string, glass: string, tall: number, lamps: T.MeshStandardMaterial[]) {
  const W = 512, H = 128, lit = [1, 0.8, 0, 1, 0.55, 1, 0, 0.9];
  const paint = (night: boolean) => paper(W, H, (c) => {
    c.fillStyle = night ? "#000" : wall; c.fillRect(0, 0, W, H);
    if (!night) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(20,24,34,.55)"); g.addColorStop(0.22, "rgba(20,24,34,0)"); g.addColorStop(0.9, "rgba(20,24,34,0)"); g.addColorStop(1, "rgba(20,24,34,.35)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    for (let i = 0; i < 8; i++) {
      const x = i * 64 + 9, y = H * 0.2, hh = H * tall;
      if (night) c.fillStyle = `rgb(${255 * lit[i]},${186 * lit[i]},${104 * lit[i]})`;
      else { const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, "#64798a"); g.addColorStop(0.45, glass); g.addColorStop(1, "#1a232c"); c.fillStyle = g; }
      c.beginPath(); c.roundRect(x, y, 46, hh, 6); c.fill();
    }
  }).tex;
  const set = (t: T.CanvasTexture) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / (pitch * 8), -1 / h); t.offset.y = 1 / h; return t; };
  const mat = std({ map: set(paint(false)), emissive: 0xffffff, emissiveMap: set(paint(true)), emissiveIntensity: 0, roughness: 0.45 });
  lamps.push(mat);
  return mat;
}
const stripes = (bands: [number, string][]) => paper(8, 256, (c, a, b) => { let y = b; for (const [to, col] of bands) { c.fillStyle = col; c.fillRect(0, b - to * b, a, y - (b - to * b)); y = b - to * b; } }).tex;

function ferry(lamps: T.MeshStandardMaterial[]) {
  const g = new T.Group(), white = std({ color: 0xe9e8e2, roughness: 0.55 }), deck = std({ color: 0x9a8a74, roughness: 0.9 });
  mesh(hull(60, 6.4, -1.2, 3.1, 1.5), std({ map: stripes([[0.36, "#5a1f1c"], [0.44, "#e9e8e2"], [0.8, "#1c2b45"], [0.86, "#d9b04a"], [1, "#efeee8"]]), roughness: 0.4, side: T.DoubleSide }), g);
  const low = bays(2.1, 3, "#ecebe4", "#31424f", 0.56, lamps), up = bays(1.7, 2.7, "#f1f0ea", "#2c3b47", 0.52, lamps), wheel = bays(1.1, 2.4, "#f3f2ec", "#22303b", 0.5, lamps);
  mesh(house(-26, 21, 5.7, 3, 7), [white, low] as any, g, [0, 3, 0]);
  mesh(house(-27.5, 22.5, 6.3, 0.28, 7.5), white, g, [0, 6, 0]);
  mesh(house(-20, 15, 4.9, 2.7, 5), [white, up] as any, g, [0, 6.28, 0]);
  mesh(house(-24, 17, 5.7, 0.26, 6), white, g, [0, 8.98, 0]);
  mesh(house(-23.4, 16.4, 5.3, 0.05, 5.6), deck, g, [0, 9.22, 0]);
  mesh(house(8.2, 14.2, 3.1, 2.4, 2.2), [white, wheel] as any, g, [0, 9.24, 0]);
  mesh(house(7.6, 15, 3.6, 0.2, 2.6), white, g, [0, 11.64, 0]);
  // open after deck: posts under the canopy
  const post = new T.CylinderGeometry(0.09, 0.09, 2.7, 6); for (const x of [-27, -24.2, -21.5]) for (const z of [-5.6, 5.6]) mesh(post, white, g, [x + 4, 7.6, z]);
  // funnel in the old steamer yellow, black cap
  const f = new T.Group(); f.position.set(-3, 9.2, 0); f.rotation.z = 0.09; f.scale.set(1.35, 1, 0.85); g.add(f);
  mesh(new T.CylinderGeometry(1.45, 1.6, 4.6, 28), std({ color: 0xe0a12a, roughness: 0.45 }), f, [0, 2.3, 0]); mesh(new T.CylinderGeometry(1.47, 1.47, 1.1, 28), std({ color: 0x17181b, roughness: 0.6 }), f, [0, 5.1, 0]); mesh(new T.CylinderGeometry(1.5, 1.5, 0.35, 28), std({ color: 0xb3261e, roughness: 0.5 }), f, [0, 4.1, 0]);
  const steel = std({ color: 0xcfd0cd, roughness: 0.4, metalness: 0.3 });
  mesh(new T.CylinderGeometry(0.08, 0.14, 7, 8), steel, g, [6.6, 13, 0]); mesh(new T.CylinderGeometry(0.05, 0.05, 3.4, 6), steel, g, [6.6, 14.6, 0]).rotation.x = Math.PI / 2; mesh(new T.CylinderGeometry(0.06, 0.09, 4, 8), steel, g, [-26, 8.2, 0]);
  const flag = mesh(new T.PlaneGeometry(2.6, 1.6, 8, 1), std({ color: 0xc8202a, roughness: 0.8, side: T.DoubleSide }), g, [-27.4, 9.4, 0]); flag.name = "flag";
  const boat = new T.CapsuleGeometry(0.75, 3.2, 6, 14); for (const x of [-15, -9]) for (const z of [-4.7, 4.7]) mesh(boat, std({ color: 0xe06a1f, roughness: 0.5 }), g, [x, 10.2, z]).rotation.z = Math.PI / 2;
  const ring = new T.TorusGeometry(0.42, 0.13, 8, 18), red = std({ color: 0xd8432c, roughness: 0.6 }); for (const x of [-22, -12, -2, 8]) for (const z of [-1, 1]) mesh(ring, red, g, [x, 7.05, z * 5.75]);
  const rail = (y: number, h: number, x0: number, x1: number, w: number) => { const p = [[x0, -w], [x1 - 5, -w], [x1 - 1, -w * 0.6], [x1, 0], [x1 - 1, w * 0.6], [x1 - 5, w], [x0, w]].map(([x, z]) => new T.Vector3(x, y + h, z)); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p, true, "catmullrom", 0.1), 80, 0.055, 5), white, g); };
  rail(9.2, 1.05, -23.6, 16.6, 5.5); rail(9.2, 0.55, -23.6, 16.6, 5.5); rail(3.4, 1.1, 20, 29, 2.8);
  for (const z of [-3.6, 0, 3.6]) mesh(box(11, 0.5, 0.7, 0.1), std({ color: 0x7a5636, roughness: 0.8 }), g, [-15, 9.6, z * 0.5]);
  return g;
}
function trawler(lamps: T.MeshStandardMaterial[]) {
  const g = new T.Group(), wood = std({ color: 0x8a5a33, roughness: 0.65 }), white = std({ color: 0xeeece4, roughness: 0.55 });
  mesh(hull(13, 2.1, -0.5, 1.3, 1.5, 0.5), std({ map: stripes([[0.3, "#7a2a22"], [0.78, "#f0eee6"], [0.92, "#23608f"], [1, "#8a5a33"]]), roughness: 0.5, side: T.DoubleSide }), g);
  mesh(house(-3.6, 1.4, 1.25, 2.1, 1), [white, bays(0.95, 2.1, "#f1efe7", "#2b3a45", 0.42, lamps)] as any, g, [0, 1.2, 0]); mesh(house(-4.3, 1.9, 1.55, 0.14, 1.2), wood, g, [0, 3.3, 0]);
  mesh(new T.CylinderGeometry(0.05, 0.08, 4.6, 8), wood, g, [-0.6, 5.5, 0]); const boom = mesh(new T.CylinderGeometry(0.04, 0.05, 4.2, 8), wood, g, [-2.5, 5, 0]); boom.rotation.z = 1.05;
  for (const x of [-4.6, -2, 2.8, 4.4]) for (const z of [-1, 1]) mesh(new T.TorusGeometry(0.28, 0.12, 8, 14), std({ color: 0x1a1a1a, roughness: 0.9 }), g, [x, 0.75, z * (x > 4 ? 1.55 : 2.08)]);
  return g;
}
function yacht() {
  const g = new T.Group(), white = std({ color: 0xf4f3ee, roughness: 0.35 }), teak = std({ color: 0xa27850, roughness: 0.8 });
  mesh(hull(13, 1.9, -0.4, 1.15, 0.55, 0.45), std({ map: stripes([[0.3, "#1d3557"], [0.82, "#f6f5f0"], [0.92, "#1d3557"], [1, "#f6f5f0"]]), roughness: 0.3, side: T.DoubleSide }), g);
  mesh(house(-1.6, 3, 1.05, 0.6, 1.8), white, g, [0, 1.15, 0]); mesh(house(-5.6, -1.8, 1.2, 0.08, 0.4), teak, g, [0, 1.2, 0]);
  const alu = std({ color: 0xc9ccd0, metalness: 0.6, roughness: 0.35 }); mesh(new T.CylinderGeometry(0.07, 0.1, 16, 10), alu, g, [0.9, 9.2, 0]); mesh(new T.CylinderGeometry(0.07, 0.07, 5.8, 8), alu, g, [-2, 2.3, 0.35]).rotation.z = Math.PI / 2;
  const cloth = std({ color: 0xf7f3e8, roughness: 0.9, side: T.DoubleSide, emissive: 0xf7f3e8, emissiveIntensity: 0.06 });
  const sail = (a: number[], b: number[], c: number[], belly: number) => { // tack, clew, head
    const n = 16, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) { const v = i / n, u = (k / n) * (1 - v); pos.push(...[0, 1, 2].map((d) => a[d] + (b[d] - a[d]) * u + (c[d] - a[d]) * v + (d === 2 ? belly * Math.sin(Math.PI * Math.min(1, u / Math.max(1 - v, 0.001))) * (1 - v) ** 0.7 : 0))); }
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const q = i * (n + 1) + k; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
    const s = new T.BufferGeometry(); s.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); s.setIndex(idx); s.computeVertexNormals(); mesh(s, cloth, g);
  };
  sail([0.75, 2.5, 0.02], [-4.8, 2.5, 0.7], [0.85, 16.8, 0], 0.75); sail([6.2, 2, 0], [1.3, 2.4, 0.9], [1.05, 14.4, 0], 0.9);
  return g;
}

export function createBoats() {
  const S = new T.Scene(), lamps: T.MeshStandardMaterial[] = [];
  const sun = new T.DirectionalLight(0xffffff, 3), sky = new T.HemisphereLight(0xbfd6f2, 0x1d3a50, 1.4);
  sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 2.5, bottom: -2, near: 0.1, far: 14 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.006;
  sun.target.position.set(0, 0, DEPTH); S.add(sun, sun.target, sky);
  // x = start, y = waterline, k = metres -> backdrop units, v = speed, dir, yaw = how much of the bow we see
  const fleet = [
    { g: ferry(lamps), x: 1.5, y: 0.0, k: 0.031, v: 0.075, dir: -1, yaw: 0.3, len: 60, sway: 0.35 },
    { g: trawler(lamps), x: -2.3, y: -0.24, k: 0.05, v: 0.06, dir: 1, yaw: -0.38, len: 13, sway: 1.3 },
    { g: yacht(), x: 0.2, y: -0.5, k: 0.07, v: 0.045, dir: 1, yaw: 0.42, len: 13, sway: 1 },
  ];
  for (const b of fleet) { b.g.scale.setScalar(b.k); b.g.rotation.order = "YXZ"; S.add(b.g); }
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const g = new T.Group(), m = std({ color: 0xf2f2ef, roughness: 0.9, side: T.DoubleSide }), s = new T.Shape(); s.moveTo(0, -0.09); s.quadraticCurveTo(0.35, -0.12, 0.8, 0.1); s.quadraticCurveTo(0.35, 0.12, 0, 0.12);
    const wing = new T.ShapeGeometry(s), w = [1, -1].map((d) => { const h = new T.Group(), q = mesh(wing, m, h); q.rotation.x = -Math.PI / 2; h.scale.z = 1; h.rotation.y = d > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(h); return h; });
    const body = mesh(new T.CapsuleGeometry(0.07, 0.36, 4, 8), m, g); body.rotation.z = Math.PI / 2; g.scale.setScalar(0.12 + (i % 3) * 0.03); S.add(g); return { g, w, i };
  });
  let target: T.WebGLRenderTarget | null = null, drawn = 0; // shadows on the hulls refresh every third frame
  const info = fleet.map(() => new T.Vector4()), vp = new T.Matrix4(), old = new T.Color();
  return {
    info, vp, fleet,
    light(elev: number, x: number) {
      const day = T.MathUtils.smoothstep(elev, -6, 14), warm = Math.exp(-(((elev - 1) / 7) ** 2)), up = T.MathUtils.smoothstep(elev, -2, 4);
      sun.position.set(x * 1.1, 1.4 + Math.max(elev, 4) * 0.09, DEPTH + 4.2); sun.intensity = 2.9 * up; sun.color.set(0xfff4e4).lerp(new T.Color(0xff8f4d), warm * 0.8);
      sky.intensity = T.MathUtils.lerp(0.22, 1.25, day); sky.color.set(0x7f95cf).lerp(new T.Color(0xc9def5), day).lerp(new T.Color(0xffb79a), warm * 0.55);
      for (const m of lamps) m.emissiveIntensity = 1.5 * (1 - T.MathUtils.smoothstep(elev, -5, 2));
    },
    /** Draws the fleet as seen by `cam` and returns the texture to lay over the sea. */
    render(R: T.WebGLRenderer, cam: T.PerspectiveCamera, time: number) {
      const size = R.getDrawingBufferSize(new T.Vector2());
      if (!target) target = new T.WebGLRenderTarget(size.x, size.y, { samples: 4, type: T.HalfFloatType });
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
      fleet.forEach((b, i) => {
        const span = 11.5, x = ((((b.x + b.dir * b.v * time + span / 2) % span) + span) % span) - span / 2, near = b.sway;
        b.g.position.set(x, b.y + Math.sin(time * 0.9 + i * 2) * 0.006 * near, DEPTH);
        b.g.rotation.set((Math.sin(time * 0.8 + i) * 0.045 + Math.sin(time * 1.31 + i * 3) * 0.02) * near + (i === 2 ? 0.13 : 0), (b.dir < 0 ? Math.PI : 0) + b.yaw + Math.sin(time * 0.11 + i) * 0.06, (Math.sin(time * 1.05 + i * 1.7) * 0.03 + Math.sin(time * 1.7) * 0.012) * near);
        const f = b.g.getObjectByName("flag") as T.Mesh | undefined; if (f) { const p = f.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 2.2 + time * 7) * 0.16 * (1.3 - p.getX(k)) * 0.4); p.needsUpdate = true; }
        info[i].set(x, b.y, (b.len * b.k * Math.cos(b.yaw)) / 2, b.dir);
      });
      for (const { g, w, i } of gulls) {
        const a = time * (0.13 + i * 0.012) + i * 1.9; g.position.set(Math.cos(a) * (1.5 + i * 0.3) - 0.4, 1.35 + (i % 4) * 0.32 + Math.sin(a * 2.3) * 0.14, DEPTH + 1 + Math.sin(a) * 0.7); g.rotation.set(0, -a - Math.PI / 2, 0);
        const flap = Math.sin(time * 7 + i * 2) * 0.5 * Math.max(0.12, Math.sin(time * 0.5 + i * 1.3)) + 0.16; w[0].rotation.z = flap; w[1].rotation.z = flap;
      }
      cam.updateMatrixWorld(); vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const a0 = R.getClearAlpha(); R.getClearColor(old); R.setRenderTarget(target); R.setClearColor(0, 0); R.shadowMap.needsUpdate = ++drawn % 3 === 1; R.clear(); R.render(S, cam); R.setRenderTarget(null); R.setClearColor(old, a0);
      return target.texture;
    },
    dispose() { target?.dispose(); S.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { (x as T.MeshStandardMaterial).map?.dispose(); (x as T.MeshStandardMaterial).emissiveMap?.dispose(); x.dispose(); } }); sun.shadow.map?.dispose(); },
  };
}
