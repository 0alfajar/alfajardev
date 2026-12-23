import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import portraitUrl from "../imports/Home/portrait.webp";
import { FEATURED, LINKS, MORE_PROJECTS } from "../app/data";
import { box, curtain, flat, keyboard, lawCover, lawPage, lensMaterial, mesh, mug, openable, paper, passCover, passPage, phoneScreen, phys, retina, SPOT, std, ticket } from "./objects";
import { createMonitor, MH, MW, QUESTIONS } from "./monitor";
import { breeze, dust, steam } from "./alive";
import { createBoats } from "./boats";
import { createSound } from "./sound";
import { clock, istanbulSun, localSun, prayerTimes } from "./sun";
import { createView } from "./view";
import "./desk.css";

type Rect = { left: number; top: number; width: number; height: number };
type Id = "travel" | "law" | "eye" | "phone";
type Shot = { p: T.Vector3; l: T.Vector3 };
type Item = { piece: number; tag: string; kind: string; title: string; text: string; todo: string; done: string; link: { label: string; href: string }; at: T.Vector3; shot: () => Shot; run?: () => void; stop?: () => void };

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const lerp = T.MathUtils.lerp, clamp = T.MathUtils.clamp;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const project = (start: string) => FEATURED.find((p) => p.title.startsWith(start))!;

const MARKUP = `
<div class="desk-tag" aria-hidden="true"></div>
<div class="desk-tray" hidden><div></div><b aria-live="polite">0 / 4</b></div>
<div class="desk-top" hidden>
  <button class="desk-btn" data-do="time"></button><button class="desk-btn" data-do="rain" aria-pressed="false">Rain</button>
  <button class="desk-btn" data-do="sound" aria-pressed="true">Sound on</button><button class="desk-btn desk-ink" data-do="exit">Back to website</button>
</div>
<div class="desk-list" hidden></div>
<section class="desk-panel" aria-live="polite" hidden>
  <p class="kind"></p><h2></h2><p class="text"></p>
  <div class="plan" hidden><ul class="desk-plan"></ul><input type="range" min="0" max="1000" value="0" aria-label="Time of day in Istanbul"><small>Sample day. Prayer times are calculated for Istanbul today and approximate.</small></div>
  <p class="todo"></p><div class="desk-row"><button class="desk-btn desk-ink" data-do="back">Back to desk</button><a class="desk-btn" target="_blank" rel="noopener noreferrer"></a></div>
</section>
<p class="desk-say" aria-live="polite"></p>`;

/** Opens the 3D desk over the page. Resolves once it is visible; `onExit` fires when the visitor leaves. */
export async function openDesk(opts: { from?: Rect; onExit: () => void }) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.createElement("div");
  root.className = "desk";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", "Alfajar’s desk, an interactive 3D scene");
  root.innerHTML = MARKUP;
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector<E>(s)!;
  const act = (n: string) => $<HTMLButtonElement>(`[data-do="${n}"]`);

  const R = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); // throws without WebGL: caller handles it
  const cv = R.domElement, small = Math.min(innerWidth, innerHeight) < 620;
  root.prepend(cv);
  let density = Math.min(devicePixelRatio, small ? 2 : 1.5);
  R.setPixelRatio(density);
  R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping;
  const S = new T.Scene(), C = new T.PerspectiveCamera(40, 1, 0.03, 30);

  // ---------- loading
  const man = new T.LoadingManager(), base = `${import.meta.env.BASE_URL}desk/`;
  const failed: string[] = [];
  man.onError = (u) => failed.push(u);
  const loaded = new Promise<void>((r) => { man.onLoad = () => r(); });
  const TL = new T.TextureLoader(man), GL = new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder);
  const tex = (f: string, srgb = true) => { const t = TL.load(f.startsWith("/") || f.startsWith("data:") || f.includes("://") ? f : base + f); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tiled = (f: string, x: number, y: number, srgb = true) => { const t = tex(f, srgb); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
  const model = (f: string, cb: (g: T.Group) => void) => GL.load(`${base}${f}.glb`, (x) => { x.scene.traverse((o) => { o.castShadow = o.receiveShadow = true; }); cb(x.scene); });
  await document.fonts.load("40px JarFont").catch(() => {});

  // ---------- tweens
  type Tw = { t: number; ms: number; f: (k: number) => void; r: () => void };
  const tw = new Set<Tw>();
  let dead = false;
  const tween = (ms: number, f: (k: number) => void, delay = 0) => new Promise<void>((r) => { tw.add({ t: -delay, ms: calm ? 1 : ms, f, r }); });
  const wait = (ms: number) => new Promise<void>((r) => { tw.add({ t: 0, ms, f() {}, r }); });

  // ---------- room
  const WALL = -0.53, WIN = { x: 0.7, y0: 0.1, y1: 1.45 };
  const plaster = std({ normalMap: tiled("plaster-n.webp", 1.6, 1.6, false), normalScale: new T.Vector2(0.35, 0.35), color: 0xcdbfa9, roughness: 1 });
  const paint = std({ color: 0xf1ede4, roughness: 0.45 });
  const wall = (x0: number, x1: number, y0: number, y1: number) => mesh(new T.BoxGeometry(x1 - x0, y1 - y0, 0.12), plaster, S, [(x0 + x1) / 2, (y0 + y1) / 2, WALL - 0.06]);
  wall(-3, -WIN.x, -1, 2.6); wall(WIN.x, 3, -1, 2.6); wall(-WIN.x, WIN.x, -1, WIN.y0); wall(-WIN.x, WIN.x, WIN.y1, 2.6);
  mesh(new T.BoxGeometry(6, 0.1, 5), plaster, S, [0, 2.65, 1.9]);
  mesh(new T.PlaneGeometry(6, 6), std({ color: 0x4a3a2e, roughness: 0.9 }), S, [0, -0.75, 1.5]).rotation.x = -Math.PI / 2;
  const winH = WIN.y1 - WIN.y0, winY = (WIN.y0 + WIN.y1) / 2, bar = (w: number, h: number, x: number, y: number, d = 0.05) => mesh(box(w, h, d, 0.004), paint, S, [x, y, WALL - 0.045]);
  for (const s of [-1, 1]) { bar(0.045, winH, s * (WIN.x - 0.022), winY, 0.08); bar(0.024, winH, s * 0.36, winY); }
  bar(WIN.x * 2, 0.045, 0, WIN.y1 - 0.022, 0.08); bar(WIN.x * 2, 0.045, 0, WIN.y0 + 0.022, 0.08); bar(WIN.x * 2, 0.024, 0, 1.26);
  mesh(box(WIN.x * 2 + 0.1, 0.022, 0.05, 0.005), paint, S, [0, WIN.y0 - 0.005, WALL]); // shallow, so closed curtains hang clear of it
  const view = createView((f, srgb) => tex(f, srgb), WIN.x * 2, winH), U = view.uniforms;
  view.glass.position.set(0, winY, WALL - 0.06); S.add(view.glass);
  const linen = std({ color: 0xe9dfcd, roughness: 1, side: T.DoubleSide });
  const wind = breeze(linen, 1.62), RAIL = WALL + 0.085;
  // each curtain hangs from its outer edge, so stretching it draws it towards the middle
  const drapes = [-1, 1].map((s) => { const g = new T.Group(); g.position.set(s * 0.91, 0.8, RAIL); mesh(curtain(0.24, 1.62), linen, g, [-s * 0.12, 0, 0]); S.add(g); return g; });
  const rod = mesh(new T.CylinderGeometry(0.009, 0.009, 2, 16), std({ color: 0x3a2a20, roughness: 0.4, metalness: 0.4 }), S, [0, 1.62, RAIL]); rod.rotation.z = Math.PI / 2;

  mesh(box(2.5, 0.045, 1.12, 0.006), std({ map: tiled("wood.webp", 1.6, 0.8), normalMap: tiled("wood-n.webp", 1.6, 0.8, false), roughnessMap: tiled("wood-r.webp", 1.6, 0.8, false), color: 0xb9a696 }), S, [0, -0.0225, 0.03]);
  mesh(box(0.62, 0.006, 0.52, 0.002), std({ color: 0x4d5a52, roughness: 0.95 }), S, [0.0, 0.003, 0.2]); // desk mat

  // ---------- light
  RectAreaLightUniformsLib.init();
  const sun = new T.DirectionalLight(0xffeedd, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.6, bottom: -1.2, near: 0.2, far: 7 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.003; sun.shadow.radius = 5; S.add(sun, sun.target);
  const skyLight = new T.RectAreaLight(0xcfe2ff, 4, WIN.x * 2, winH); skyLight.position.set(0, winY, WALL + 0.01); skyLight.lookAt(0, 0.2, 2); S.add(skyLight);
  const bulb = new T.SpotLight(0xffcf9c, 0, 3.5, 1.0, 0.75, 1.6); bulb.castShadow = true; bulb.shadow.mapSize.set(1024, 1024); bulb.shadow.bias = -0.0005; bulb.shadow.normalBias = 0.003; bulb.shadow.radius = 5; bulb.shadow.camera.near = 0.03; S.add(bulb, bulb.target);
  const glow = new T.PointLight(0xffc48a, 0, 2.4, 1.6); S.add(glow);
  const halo = new T.PointLight(0x7f9dff, 0, 1.6, 1.6); halo.position.set(0, 0.3, -0.36); S.add(halo); // cool light behind the monitor
  new HDRLoader(man).load(`${base}room.hdr`, (t) => { t.mapping = T.EquirectangularReflectionMapping; S.environment = t; });

  let bulbGlass: T.MeshStandardMaterial | null = null;
  const sky = { elev: localSun(new Date().getHours() + new Date().getMinutes() / 60), x: 0, rain: 0, shut: 0, lamp: null as number | null };
  const setSky = () => {
    const e = sky.elev, day = T.MathUtils.smoothstep(e, -6, 14), warm = Math.exp(-(((e - 2) / 8) ** 2)), up = T.MathUtils.smoothstep(e, -1.5, 5), dry = 1 - sky.rain * 0.92;
    U.elev.value = e; U.rain.value = sky.rain; U.sun.value.set(sky.x, 0.35 + e * 0.13);
    sun.position.set(sky.x * 0.55, 0.95 + clamp(e, 8, 55) * 0.022, -1.75).add(V(0, 0.2, 0)); sun.target.position.set(0, 0.05, 0.2);
    const open = 1 - sky.shut;
    sun.intensity = 2.6 * up * dry * (0.06 + 0.94 * open); sun.color.set(0xfff0e0).lerp(new T.Color(0xff8a45), warm * 0.85);
    skyLight.intensity = lerp(0.3, 1.9, day) * (1 - sky.rain * 0.45) * (0.14 + 0.86 * open); skyLight.color.set(0x6f86c8).lerp(new T.Color(0xd9e8ff), day).lerp(new T.Color(0xffb489), warm * 0.5);
    S.environmentIntensity = lerp(0.1, 0.34, day) * (1 - sky.rain * 0.3) * (0.45 + 0.55 * open);
    const lamp = sky.lamp ?? 1 - T.MathUtils.smoothstep(e, -2, 7 + sky.rain * 30); U.lamp.value = lamp;
    bulb.intensity = lamp * 3.1; glow.intensity = lamp * 0.3; halo.intensity = lamp * 0.16; if (bulbGlass) bulbGlass.emissiveIntensity = lamp * 5; os.dark(e < 1); boats.light(e, sky.x); motes.uniforms.lit.value = 0.55 * up * dry * open; vapour.uniforms.lit.value = lerp(0.5, 1, day);
    R.toneMappingExposure = lerp(1.15, 0.92, day);
  };

  // ---------- picking
  const hits: T.Object3D[] = [], items = {} as Record<Id, Item>;
  const pickable = (g: T.Object3D, id: string) => g.traverse((o) => { if ((o as T.Mesh).isMesh) { o.userData.id = id; hits.push(o); } });
  const proxy = (g: T.Object3D, w: number, h: number, d: number, p: [number, number, number]) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); o.position.set(...p); g.add(o); };

  const boats = createBoats(); U.fleet.value = boats.info; U.vp.value = boats.vp;
  const motes = dust(); S.add(motes.m);
  drapes.forEach((g) => pickable(g, "curtain"));

  // ---------- sketchbook with the portrait
  const PW = 0.36, PH = (PW * 10) / 16, book = new T.Group(); book.position.set(0, 0.006, 0.315); S.add(book);
  mesh(box(PW + 0.01, 0.008, PH + 0.01), std({ color: 0x2a2420, roughness: 0.8 }), book, [0, 0.004, 0]);
  mesh(box(PW, 0.005, PH, 0.001), std({ color: 0xf4f1e8, roughness: 0.95 }), book, [0, 0.0095, 0]);
  flat(PW, PH, std({ map: tex("page.webp"), roughness: 0.95 }), book, [0, 0.0123, 0]);
  { const m = std({ color: 0xb9b9b9, metalness: 1, roughness: 0.25 }), g = new T.TorusGeometry(0.0065, 0.0009, 8, 18); for (let i = 0; i < 24; i++) mesh(g, m, book, [-PW / 2 + 0.014 + (i * (PW - 0.028)) / 23, 0.008, -PH / 2 - 0.001]).rotation.y = Math.PI / 2; }
  const px = (v: number) => (v / 1600 - 0.5) * PW, pz = (v: number) => (v / 1000 - 0.5) * PH, pw = (600 / 1600) * PW, ph = (567 / 1000) * PH, centre = V(px(1200), 0.0126, pz(493.5));
  const PT = tex(portraitUrl), pieceMat = std({ map: PT, roughness: 0.95, side: T.DoubleSide }), pieces: T.Mesh[] = [], homes: T.Vector3[] = [];
  for (let i = 0; i < 4; i++) {
    const c = i % 2, r = (i / 2) | 0, g = new T.PlaneGeometry(pw / 2, ph / 2), uv = g.attributes.uv;
    for (let k = 0; k < 4; k++) uv.setXY(k, (uv.getX(k) + c) / 2, (uv.getY(k) + 1 - r) / 2);
    const o = flat(pw / 2, ph / 2, pieceMat, book, [centre.x + pw * (c * 0.5 - 0.25), 0.0127, centre.z + ph * (r * 0.5 - 0.25)]);
    o.geometry.dispose(); o.geometry = g; pieces.push(o); homes.push(o.position.clone());
  }
  $(".desk-tray div").innerHTML = pieces.map((_, i) => `<i data-pos="${(i % 2) * 100}% ${((i / 2) | 0) * 100}%"></i>`).join("");

  // ---------- desk things, left to right: reading, work, personal
  model("book_encyclopedia_set_01", (m) => {
    m.scale.setScalar(0.9); m.position.set(-1.17, 0, -0.36); S.add(m);
    const top = m.clone(); top.scale.setScalar(0.72); top.position.set(0.98, 0.945, -0.43); S.add(top);
  });
  // The light leaves from the model's own bulb, along the axis of its shade (both measured in model space)
  const lampAt = new T.Group(); lampAt.position.set(-0.64, 0, -0.14); lampAt.rotation.y = Math.PI + 0.78; lampAt.scale.setScalar(0.8); S.add(lampAt); lampAt.updateMatrixWorld(true);
  const bulbAt = V(-0.002, 0.691, -0.175), shadeAxis = V(-0.025, -0.11, -0.043).normalize(), alongShade = (d: number) => lampAt.localToWorld(bulbAt.clone().addScaledVector(shadeAxis, d));
  bulb.position.copy(alongShade(0)); bulb.target.position.copy(alongShade(0.7)); glow.position.copy(alongShade(0.1));
  mesh(new T.CylinderGeometry(0.066, 0.072, 0.018, 48), std({ color: 0x9c2413, roughness: 0.42 }), lampAt, [0, 0.009, 0.012]);
  model("desk_lamp_arm_01", (m) => {
    m.traverse((o) => {
      const x = o as T.Mesh, g = x.material as T.MeshStandardMaterial; if (!x.isMesh || !g.name.endsWith("_light")) return;
      x.castShadow = false; g.emissive.set(0xffc98a); g.emissiveMap = null; bulbGlass = g; // the bulb must not shade its own light
    });
    lampAt.add(m); pickable(lampAt, "lamp"); setSky();
  });
  model("potted_plant_04", (m) => { m.scale.setScalar(1.05); m.position.set(0.66, 0, -0.33); S.add(m); const b = m.clone(); b.scale.setScalar(0.7); b.position.set(1.42, 0.945, -0.43); S.add(b); });
  const walnut = std({ map: tiled("wood.webp", 1, 0.2), color: 0x8a6f5b, roughness: 0.6 });
  mesh(box(0.72, 0.02, 0.17, 0.003), walnut, S, [1.24, 0.935, WALL + 0.085]);
  mesh(box(0.185, 0.03, 0.25), std({ color: 0x33483f, roughness: 0.8 }), S, [-0.475, 0.015, 0.1]).rotation.y = -0.04;
  const { g: cup, coffee } = mug(); cup.position.set(0.43, 0, -0.07); cup.rotation.y = -0.5; S.add(cup); pickable(cup, "coffee");
  const vapour = steam(); vapour.m.position.set(0.43, 0.165, -0.07); S.add(vapour.m);
  const kb = keyboard(); kb.g.position.set(-0.02, 0.006, 0.105); S.add(kb.g); pickable(kb.g, "keys");
  const mouse = mesh(new T.SphereGeometry(1, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xe9e5da, roughness: 0.45 }), S, [0.225, 0.006, 0.11]); mouse.scale.set(0.029, 0.021, 0.05); mouse.material.color.set(0x2b2d30);
  mesh(box(0.004, 0.006, 0.012, 0.0018), std({ color: 0xb5704e, roughness: 0.6 }), S, [0.225, 0.0235, 0.087]);

  // soft contact shadows, so things sit on the desk without a costly screen-space pass
  const soft = paper(128, 128, (c, a) => { c.clearRect(0, 0, a, a); const g = c.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, "rgba(20,10,4,.62)"); g.addColorStop(0.55, "rgba(20,10,4,.28)"); g.addColorStop(1, "rgba(20,10,4,0)"); c.fillStyle = g; c.fillRect(0, 0, a, a); }).tex;
  const softMat = new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false });
  for (const [x, z, w, d, y] of [[-0.475, 0.1, 0.3, 0.38], [0.43, -0.07, 0.15, 0.15], [0.66, -0.33, 0.3, 0.3], [-1.0, -0.36, 0.52, 0.3], [0, -0.29, 0.32, 0.24], [-0.64, -0.14, 0.19, 0.19], [-0.4, 0.36, 0.15, 0.2], [0.35, 0.33, 0.13, 0.22], [-0.02, 0.105, 0.42, 0.19, 0.0066], [0.225, 0.11, 0.09, 0.14, 0.0066], [0, 0.315, 0.46, 0.32, 0.0066]]) { const o = flat(w, d, softMat, S, [x, y ?? 0.0006, z]); o.receiveShadow = false; }

  // monitor
  const screen = paper(MW, MH), black = std({ color: 0x1b1c1e, roughness: 0.42 }), mon = new T.Group(); mon.position.set(0, 0, -0.27); S.add(mon);
  mesh(box(0.2, 0.01, 0.15, 0.004), black, mon, [0, 0.005, -0.02]); mesh(box(0.045, 0.16, 0.018, 0.004), black, mon, [0, 0.08, -0.045]);
  mesh(box(0.53, 0.312, 0.022, 0.006), black, mon, [0, 0.245, 0]);
  const scr = mesh(new T.PlaneGeometry(0.512, 0.288), std({ color: 0x050505, emissive: 0xffffff, emissiveMap: screen.tex, emissiveIntensity: 1, roughness: 0.5 }), mon, [0, 0.248, 0.0113]); scr.castShadow = false;
  const os = createMonitor(screen.c, () => { screen.tex.needsUpdate = true; }, (i) => void readLaw(i)); pickable(mon, "screen");

  // law book
  const law = openable(0.165, 0.23, 0.04, 0x5c1a1b, lawCover, lawPage()); law.g.position.set(-0.47, 0.03, 0.1); law.g.rotation.y = 0.07; S.add(law.g); pickable(law.g, "law");
  // travel book + boarding pass
  const pass = openable(0.088, 0.125, 0.009, 0x173f3a, passCover, passPage(0), 620); pass.g.position.set(-0.4, 0, 0.36); pass.g.rotation.y = 0.12; S.add(pass.g);
  const card = flat(0.15, 0.062, std({ map: paper(720, 298, ticket).tex, roughness: 0.7, side: T.DoubleSide }), S, [-0.375, 0.0012, 0.352]); card.rotation.z = 1.42; card.position.set(-0.345, 0.0012, 0.355); proxy(pass.g, 0.17, 0.03, 0.17, [0.02, 0.015, 0]); pickable(pass.g, "travel"); pickable(card, "travel");
  // phone
  const phone = new T.Group(), flip = new T.Group(); phone.position.set(0.35, 0.006, 0.33); phone.rotation.y = -0.1; phone.add(flip); S.add(phone);
  mesh(box(0.072, 0.0082, 0.15, 0.004), phys({ color: 0x23272e, roughness: 0.28, metalness: 0.5, clearcoat: 0.6 }), flip);
  for (const z of [-0.057, -0.037]) mesh(new T.CylinderGeometry(0.0068, 0.0068, 0.002, 28), phys({ color: 0x07080a, roughness: 0.08, clearcoat: 1 }), flip, [-0.022, 0.0046, z]);
  const ps = paper(480, 1020, phoneScreen(10)), pm = std({ color: 0, emissive: 0xffffff, emissiveMap: ps.tex, emissiveIntensity: 0, roughness: 0.15, side: T.DoubleSide });
  { const s = mesh(new T.PlaneGeometry(0.067, 0.143), pm, flip, [0, -0.0043, 0]); s.rotation.x = Math.PI / 2; s.scale.set(-1, -1, 1); s.castShadow = false; } pickable(phone, "phone");
  // retina print on the wall, lens on the desk
  const print = new T.Group(); print.position.set(1.07, 0.52, WALL + 0.002); print.rotation.set(0, 0, -0.02); S.add(print);
  mesh(box(0.2, 0.235, 0.0016, 0.0006), std({ color: 0xf5f3ee, roughness: 0.5 }), print);
  const eyeTex = paper(1024, 1024, retina).tex, eyePlane = mesh(new T.PlaneGeometry(0.18, 0.18), phys({ map: eyeTex, roughness: 0.35, clearcoat: 0.4 }), print, [0, 0.016, 0.0011]);
  mesh(new T.PlaneGeometry(0.07, 0.022), std({ color: 0xf4e58f, transparent: true, opacity: 0.85 }), print, [0, 0.118, 0.0016]).rotation.z = 0.05; pickable(print, "eye");
  const lens = new T.Group(), lm = lensMaterial(eyeTex); S.add(lens);
  const lensDisc = new T.Mesh(new T.CircleGeometry(0.046, 48), lm); lensDisc.position.z = 0.012; lens.add(lensDisc);
  model("magnifying_glass_01", (m) => {
    m.scale.setScalar(0.82); const h = new T.Group(); h.add(m); m.position.set(0, -(0.272 * 0.82 - 0.0541), 0.012); h.rotation.z = 0.62; lens.add(h);
    h.traverse((o) => { const x = o as T.Mesh; if (x.isMesh && (x.material as T.Material).transparent) x.visible = false; }); pickable(lens, "eye");
  });
  const rest = { p: V(0.64, 0.002, 0.13), q: new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0.1)) };
  lens.position.copy(rest.p); lens.quaternion.copy(rest.q);
  const lensAt = V(-0.03, -0.03, 0); // on the print, local

  // ---------- what each thing says
  const legal = project("Legal"), deit = project("DeiT"), focus = project("Focus"), saf = MORE_PROJECTS.find((p) => p.title === "Safarly")!;
  const portraitView = () => innerWidth < innerHeight;
  const above = (x: number, y: number, z: number, h: number): Shot => { const k = portraitView() ? 1.5 : 1; return { p: V(x, y + h * k, z + h * k * 0.42), l: V(x, y, z) }; };
  items.travel = { piece: 0, tag: "Travel book", kind: saf.kind, title: saf.title, text: "A halal travel planner that builds your itinerary around prayer times. Pack nothing, look out of the window.", todo: "Stamping your travel book...", done: "Last light over the mosque. And a piece of the drawing!", link: { label: saf.link!.label, href: saf.link!.href }, at: V(-0.4, 0.02, 0.36),
    shot: () => (trip ? { p: V(0, portraitView() ? 0.74 : 0.7, portraitView() ? 1.15 : 0.98), l: V(0, 0.86, WALL) } : above(-0.4, 0, 0.36, 0.3)), run: () => void travel(), stop: () => void goHome() };
  items.law = { piece: 1, tag: "Law book", kind: legal.kind, title: legal.title, text: `Ask about Indonesian regulations, get the exact Pasal and ayat. ${legal.stats[0].value} ${legal.stats[0].label}.`, todo: "", done: "Every answer points at its source.", link: { label: legal.primary.label, href: legal.primary.href }, at: V(-0.47, 0.07, 0.1), shot: () => above(-0.455, 0.06, 0.1, 0.36), stop: () => { void tween(600, (k) => { law.hinge.rotation.z = Math.min(law.hinge.rotation.z, 2.9 * (1 - k)); }); } };
  items.eye = { piece: 2, tag: "Retina print", kind: deit.kind, title: deit.title, text: `A 5.5M-parameter vision transformer that sorts retina photos into six eye conditions. ${deit.stats[2].value} ${deit.stats[2].label}.`, todo: "Move the lens. Find what the model would look at.", done: "There it is. This one is a drawing, not a patient scan.", link: { label: deit.primary.label, href: deit.primary.href }, at: V(1.07, 0.52, WALL + 0.03), shot: () => ({ p: V(1.07, 0.5, WALL + (portraitView() ? 0.66 : 0.46)), l: V(1.07, 0.5, WALL) }), run: () => moveLens(true), stop: () => moveLens(false) };
  items.phone = { piece: 3, tag: "Buzzing phone", kind: focus.kind, title: focus.title, text: "A Chrome extension with one daily limit for Shorts, Reels and TikTok, and a ten-second pause before the feed.", todo: "You wanted a feed? Wait ten seconds. That’s the whole idea.", done: "See? You didn’t need the feed.", link: { label: "View the extension", href: focus.code ?? focus.primary.href }, at: V(0.35, 0.02, 0.33), shot: () => above(0.35, 0, 0.33, 0.33), run: () => void pause(), stop: () => { visit++; const a = flip.rotation.z; void tween(600, (k) => { flip.rotation.z = a * (1 - k); flip.position.y = Math.sin(k * Math.PI) * 0.04; pm.emissiveIntensity = 0.9 * (1 - k); }); } };

  // ---------- camera
  let mode: "page" | "busy" | "desk" = "page", cur: Id | "screen" | null = null, trip = false, finale = false, pan = 0, off = 0, flight = 0, visit = 0;
  const got = new Set<Id>(), look = V();
  const shot = (): Shot => {
    const a = innerWidth / innerHeight;
    if (mode === "page") {
      const half = Math.tan((C.fov * Math.PI) / 360), r = opts.from ?? { width: Math.min(460, innerWidth * 0.8), left: 0, top: 0, height: 0 };
      const cx = opts.from ? r.left + r.width / 2 : innerWidth / 2, cy = opts.from ? r.top + r.height / 2 : innerHeight / 2, wpp = pw / r.width;
      const x = book.position.x + centre.x - (cx - innerWidth / 2) * wpp, z = book.position.z + centre.z - (cy - innerHeight / 2) * wpp, y = book.position.y + centre.y;
      return { p: V(x, y + (innerHeight * wpp) / 2 / half, z + 0.0005), l: V(x, y, z) };
    }
    if (cur === "screen") return { p: V(0, 0.27, -0.25 + Math.max(0.52, 0.4 / (0.36397 * a) / 1.42)), l: V(0, 0.248, -0.26) };
    if (cur) return items[cur].shot();
    if (finale) return { p: V(0.07, 0.36, 1.02 + (a < 1 ? 0.25 : 0)), l: V(0.06, 0.11, 0.05) };
    return a < 1 ? { p: V(0, 0.72, 1.6), l: V(0, 0.26, -0.2) } : { p: V(0.02, 0.66, 1.4 * Math.max(1, 1.6 / a)), l: V(0.02, 0.225, -0.2) };
  };
  const fly = (ms = 1500) => {
    const f = ++flight, a = C.position.clone(), b = look.clone(), o0 = off, o1 = cur && cur !== "screen" ? 1 : 0;
    return tween(ms, (k) => { if (f !== flight) return; const v = shot(); C.position.lerpVectors(a, v.p, k); look.lerpVectors(b, v.l, k); off = lerp(o0, o1, k); });
  };

  // ---------- messages
  let sayT = 0;
  const say = (t: string, ms = 7000) => { $(".desk-say").textContent = t; clearTimeout(sayT); if (ms) sayT = window.setTimeout(() => { $(".desk-say").textContent = ""; }, ms); };
  const tag = (t: string, x = 0, y = 0) => { const e = $(".desk-tag"); e.style.opacity = t ? "1" : "0"; if (t) { e.textContent = t; e.style.left = `${x}px`; e.style.top = `${y}px`; } };
  const todo = (t: string) => { $(".todo").textContent = t; };

  const showPanel = (id: Id) => {
    const o = items[id];
    $(".kind").textContent = o.kind; $(".desk-panel h2").textContent = o.title; $(".text").textContent = o.text; $(".text").hidden = false; $(".plan").hidden = true;
    todo(got.has(id) ? o.done : o.todo); const a = $<HTMLAnchorElement>("a.desk-btn"); a.textContent = o.link.label; a.href = o.link.href;
    $(".desk-panel").hidden = false; act("back").focus({ preventScroll: true });
  };
  const open = async (id: Id | "screen") => {
    if (mode !== "desk" || cur || finale) return;
    tag(""); say("", 0); visit++;
    if (id === "law" || id === "screen") { os.go(id === "law" ? "legal" : "home"); cur = "screen"; act("exit").textContent = "Back to desk"; await fly(1300); return; }
    cur = id; showPanel(id); if (id === "travel") act("time").hidden = act("rain").hidden = true; items[id].run?.(); await fly(1300);
  };
  const close = () => {
    if (!cur) return;
    visit++;
    if (cur !== "screen") items[cur].stop?.();
    cur = null; $(".desk-panel").hidden = true; act("time").hidden = act("rain").hidden = false; act("exit").textContent = "Back to website";
    if (got.size === 4 && !finale) void ending(); else void fly(1300);
  };

  const found = async (id: Id) => {
    if (cur !== id) return;
    const o = items[id]; todo(o.done);
    if (got.has(id)) return;
    got.add(id); sound.play("chime");
    const p = pieces[o.piece], home = homes[o.piece], up = book.worldToLocal(o.at.clone()), to = book.worldToLocal(C.position.clone().lerp(look, 0.42));
    p.visible = true;
    await tween(900, (k) => { p.position.lerpVectors(up, to, k); p.quaternion.copy(C.quaternion); p.rotateZ((1 - k) * 4); p.scale.setScalar(0.15 + 0.5 * k); });
    await wait(550);
    const cell = $(".desk-tray div").children[o.piece] as HTMLElement; cell.style.backgroundImage = `url(${portraitUrl})`; cell.style.backgroundPosition = cell.dataset.pos!;
    $(".desk-tray b").textContent = `${got.size} / 4`;
    const a = p.position.clone(), q = p.quaternion.clone(), q2 = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
    await tween(1000, (k) => { p.position.lerpVectors(a, home, k); p.position.y += Math.sin(k * Math.PI) * 0.08; p.quaternion.slerpQuaternions(q, q2, k); p.scale.setScalar(0.65 + 0.35 * k); });
    if (got.size === 4) act("back").textContent = "See what happens";
  };

  // ---------- the four scenes
  const readLaw = async (i: number) => {
    const me = ++visit;
    law.sheet.redraw(lawPage(QUESTIONS[i])); cur = "law"; act("exit").textContent = "Back to website"; showPanel("law"); todo(`${QUESTIONS[i].pasal}, ${QUESTIONS[i].ayat.replace(/[()]/g, "")}...`);
    void fly(1300); await wait(900); if (me !== visit) return;
    sound.play("page", -0.5); await tween(1200, (k) => { if (me === visit) law.hinge.rotation.z = 2.9 * k; }); if (me === visit) void found("law");
  };
  const pause = async () => {
    const me = visit; ps.redraw(phoneScreen(10));
    await tween(900, (k) => { flip.rotation.z = Math.PI * k; flip.position.y = Math.sin(k * Math.PI) * 0.07; pm.emissiveIntensity = k * 0.9; });
    for (let i = 100; i >= 0; i--) { if (me !== visit) return; ps.redraw(phoneScreen(i / 10)); await wait(100); }
    void found("phone");
  };
  const lensPose = () => ({ p: print.localToWorld(lensAt.clone().add(V(0, 0.016, 0.004))), q: print.getWorldQuaternion(new T.Quaternion()) });
  let lensOn = 0, lensLock = false;
  const moveLens = (on: boolean) => {
    const a = lens.position.clone(), b = lens.quaternion.clone(); lensOn = 0;
    void tween(1100, (k) => { const t = on ? lensPose() : rest; lens.position.lerpVectors(a, t.p, k); lens.position.z += Math.sin(k * Math.PI) * 0.12; lens.quaternion.slerpQuaternions(b, t.q, k); }).then(() => { lensOn = on && cur === "eye" ? 1 : 0; });
  };

  // Safarly: the window becomes Istanbul for a day
  const today = new Date(), pt = prayerTimes(today), day0 = pt.fajr - 0.25, day1 = pt.maghrib + 0.9;
  const plan: [number, string][] = [[pt.fajr, "Fajr"], [9.5, "Süleymaniye Mosque"], [pt.dhuhr, "Dhuhr"], [(pt.dhuhr + pt.asr) / 2, "Lunch by the Galata Bridge"], [pt.asr, "Asr"], [(pt.asr + pt.maghrib) / 2, "Ferry across the Bosphorus"], [pt.maghrib, "Maghrib"]];
  plan.sort((a, b) => a[0] - b[0]);
  $(".desk-plan").innerHTML = plan.map(([h, n]) => `<li><time>${clock(h)}</time><span>${n}</span></li>`).join("");
  const range = $<HTMLInputElement>('input[type="range"]');
  let scrub = false;
  const setTrip = (k: number) => {
    const h = lerp(day0, day1, k); sky.elev = istanbulSun(today, h); sky.x = lerp(3.2, -2.6, clamp((h - 7) / 11, 0, 1)); setSky(); range.value = String(k * 1000); range.setAttribute("aria-valuetext", clock(h));
    let now = -1; plan.forEach(([t], i) => { if (h >= t) now = i; });
    [...$(".desk-plan").children].forEach((li, i) => li.classList.toggle("now", i === now));
    if (h >= pt.maghrib + 0.1 && trip) void found("travel");
  };
  range.oninput = () => { scrub = true; setTrip(Number(range.value) / 1000); };
  let before = { ...sky };
  const travel = async () => {
    const me = visit; before = { elev: hours[hourAt].elev(), x: hours[hourAt].x, rain: sky.rain }; scrub = false;
    pass.sheet.redraw(passPage(0)); await wait(800); if (me !== visit) return;
    sound.play("page", panOf(pass.g)); await tween(900, (k) => { pass.hinge.rotation.z = 2.95 * k; }); if (me !== visit) return;
    void tween(260, (k) => pass.sheet.redraw(passPage(k))).then(() => sound.play("thud", panOf(pass.g))); await wait(1100); if (me !== visit) return;
    trip = true; drawCurtains(false); void fly(2400); sound.sea(1); const e0 = sky.elev, x0 = sky.x, r0 = sky.rain, e1 = istanbulSun(today, day0); sound.rain(0);
    await tween(3600, (k) => { if (me !== visit) return; U.mixv.value = k; const j = clamp(k * 1.6 - 0.3, 0, 1); sky.elev = lerp(e0, e1, j); sky.x = lerp(x0, 3.2, j); sky.rain = r0 * (1 - j); setSky(); }); if (me !== visit) return;
    $(".text").hidden = true; $(".plan").hidden = false; todo("Drag the slider, or just watch the day go by.");
  };
  const goHome = () => {
    const wasOut = trip; trip = false; const h0 = pass.hinge.rotation.z, m0 = U.mixv.value, e0 = sky.elev, x0 = sky.x, r0 = sky.rain;
    void tween(700, (k) => { pass.hinge.rotation.z = h0 * (1 - k); }); sound.rain(before.rain); sound.sea(0);
    if (wasOut || m0 > 0) void tween(2200, (k) => { if (trip) return; U.mixv.value = m0 * (1 - k); sky.elev = lerp(e0, before.elev, k); sky.x = lerp(x0, before.x, k); sky.rain = lerp(r0, before.rain, k); setSky(); });
  };

  // ---------- time, rain, sound
  const hours = [{ label: "Now", elev: () => localSun(new Date().getHours() + new Date().getMinutes() / 60), x: 1.6 }, { label: "Morning", elev: () => 24, x: 1.8 }, { label: "Sunset", elev: () => 2.2, x: -1.5 }, { label: "Night", elev: () => -22, x: 0 }];
  let hourAt = 0;
  const timeLabel = () => { act("time").textContent = `Time: ${hours[hourAt].label}`; };
  const fadeSky = (to: Partial<typeof sky>, ms = 1500) => { const a = { ...sky }, b = { ...sky, ...to }; return tween(ms, (k) => { if (trip) return; sky.elev = lerp(a.elev, b.elev, k); sky.x = lerp(a.x, b.x, k); sky.rain = lerp(a.rain, b.rain, k); setSky(); }); };
  sky.x = hours[0].x; timeLabel();
  const nextTime = () => { if (trip) return; sky.lamp = null; hourAt = (hourAt + 1) % hours.length; timeLabel(); void fadeSky({ elev: hours[hourAt].elev(), x: hours[hourAt].x }); };
  const sound = createSound();
  let soundOn = true; try { soundOn = localStorage.getItem("desk-sound") !== "off"; } catch { /* storage blocked */ }
  const showSound = () => { act("sound").textContent = soundOn ? "Sound on" : "Sound off"; act("sound").setAttribute("aria-pressed", String(soundOn)); sound.set(soundOn); };
  let raining = false;
  const setRain = (on: boolean) => { if (trip) return; raining = on; act("rain").setAttribute("aria-pressed", String(on)); act("rain").textContent = on ? "Stop the rain" : "Make it rain"; sound.rain(on ? 1 : 0); void fadeSky({ rain: on ? 1 : 0 }, 1800); };
  act("rain").textContent = "Make it rain";

  setSky();

  // ---------- things to fiddle with
  /** Where something is on screen, as a stereo position */
  const panOf = (o: T.Object3D) => clamp(o.getWorldPosition(V()).project(C).x * 0.8, -0.9, 0.9);
  const flickLamp = () => { sky.lamp = U.lamp.value > 0.5 ? 0 : 1; sound.play("switch", -0.6); setSky(); };
  let shut = false;
  const drawCurtains = (to: boolean) => {
    if (to === shut) return; shut = to; sound.play("curtain"); const a = sky.shut;
    void tween(1500, (k) => { sky.shut = lerp(a, to ? 1 : 0, k); drapes.forEach((g) => { g.scale.x = 1 + 2.86 * sky.shut; }); if (!trip) setSky(); });
  };
  let sips = 0, sipping = false;
  const sip = async () => {
    if (sipping) return; sipping = true;
    if (sips === 4) { sips = 0; coffee.visible = true; say("Fresh pot. Careful, it's hot.", 3500); await tween(900, (k) => { coffee.position.y = lerp(0.012, 0.08, k); }); vapour.uniforms.heat.value = 1; sipping = false; return; }
    const a = cup.position.clone(), b = C.position.clone().lerp(look, 0.27).add(V(0.02, -0.12, 0)), r0 = cup.rotation.y, l0 = coffee.position.y, l1 = 0.08 - 0.017 * (sips + 1);
    vapour.m.visible = false; sound.play("sip", 0.1);
    await tween(900, (k) => { cup.position.lerpVectors(a, b, k); cup.rotation.set(0.75 * k * k, r0 * (1 - k), 0); });
    await tween(500, (k) => { coffee.position.y = lerp(l0, l1, k); }); sips++;
    await tween(850, (k) => { cup.position.lerpVectors(b, a, k); cup.rotation.set(0.75 * (1 - k) ** 2, r0 * k, 0); });
    sound.play("thud", 0.4); vapour.m.visible = sips < 4; vapour.uniforms.heat.value = 1 - sips * 0.22; coffee.visible = sips < 4;
    if (sips === 4) say("All gone. That was mine, by the way.", 4500); sipping = false;
  };
  const typeKey = (key: string) => {
    if (!kb.has(key) || finale || mode !== "desk" || (cur && cur !== "screen")) return false;
    sound.play("key", 0); void tween(60, (k) => kb.press(key, k)).then(() => tween(110, (k) => kb.press(key, 1 - k)));
    if (key.length > 1 && !["Space", "Enter", "Backspace"].includes(key)) return true;
    const word = os.type(key); if (word === null || key === "Backspace") return true;
    if (/rain$/i.test(word) && !raining) setRain(true);
    if (/night$/i.test(word)) { hourAt = 2; nextTime(); }
    if (/istanbul$/i.test(word)) { if (cur) close(); void open("travel"); }
    return true;
  };
  // thunder: a double flash, then the sound catches up
  let storm = 6, bolt = -1;
  const weather = (dt: number) => {
    if (!raining || trip || calm || finale) { if (bolt >= 0) { bolt = -1; U.flash.value = 0; setSky(); } return; }
    if ((storm -= dt) < 0) { storm = 11 + Math.random() * 14; bolt = 0; void wait(900 + Math.random() * 1700).then(() => sound.play("thunder", Math.random() - 0.5)); }
    if (bolt < 0) return;
    bolt += dt; const f = bolt < 0.9 ? Math.exp(-bolt * 16) * 0.8 + (bolt > 0.24 ? Math.exp(-(bolt - 0.24) * 7) : 0) : 0;
    U.flash.value = f; setSky(); skyLight.intensity += f * 4.5 * (1 - sky.shut); if (bolt > 0.9) { bolt = -1; U.flash.value = 0; }
  };
  let gullIn = 2, hornIn = 6, buzzed = false;
  const harbour = (dt: number) => {
    if (!trip) { gullIn = 2; hornIn = 6; return; }
    if ((gullIn -= dt) < 0) { gullIn = 5 + Math.random() * 8; sound.play("gull", Math.random() * 1.6 - 0.8); }
    if ((hornIn -= dt) < 0) { hornIn = 24 + Math.random() * 20; sound.play("horn", panOf(boats.fleet[0].g)); }
  };

  // ---------- ending: the drawing stands up
  let hero: { piv: T.Group; mat: T.MeshStandardMaterial; open: T.Texture; shut: T.Texture; up: boolean } | null = null;
  const ending = async () => {
    finale = true; $(".desk-tray").hidden = true; void fadeSky({ elev: 3, x: 1.2, rain: 0 }, 2500); sound.rain(0); await fly(2000);
    const img = PT.image as HTMLImageElement, w = img.width, h = img.height, cut = document.createElement("canvas"); cut.width = w; cut.height = h;
    const x = cut.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, w, h), D = d.data, seen = new Uint8Array(w * h), st: number[] = [];
    const white = (i: number) => D[i * 4] > 232 && D[i * 4 + 1] > 232 && D[i * 4 + 2] > 225;
    for (let i = 0; i < w; i++) st.push(i); for (let j = 0; j < h * 0.93; j++) st.push(j * w, j * w + w - 1);
    while (st.length) { const i = st.pop()!; if (seen[i] || !white(i)) continue; seen[i] = 1; D[i * 4 + 3] = 0; const X = i % w; if (X) st.push(i - 1); if (X < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < w * (h - 1)) st.push(i + w); }
    x.putImageData(d, 0, 0);
    const sil = document.createElement("canvas"); sil.width = w; sil.height = h; const z = sil.getContext("2d")!; z.drawImage(cut, 0, 0); z.globalCompositeOperation = "source-in"; z.fillStyle = "#fff"; z.fillRect(0, 0, w, h);
    const face = (shut: boolean) => paper(w, h, (y) => {
      for (let a = 0; a < 6.3; a += 0.3) y.drawImage(sil, Math.cos(a) * 9, Math.sin(a) * 9); y.drawImage(cut, 0, 0);
      if (shut) for (const [u, v] of [[0.318, 0.392], [0.572, 0.388]]) { y.fillStyle = "#fdf0bd"; y.beginPath(); y.ellipse(u * w, v * h, w * 0.034, h * 0.045, 0, 0, 7); y.fill(); y.strokeStyle = "#111"; y.lineWidth = 6; y.lineCap = "round"; y.beginPath(); y.arc(u * w, v * h - 6, w * 0.024, 0.35, 2.8); y.stroke(); }
    }).tex;
    const A = face(false), B = face(true), piv = new T.Group(), mat = std({ map: A, emissive: 0xffffff, emissiveMap: A, emissiveIntensity: 0.32, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.95 }); piv.position.set(centre.x, 0.0135, centre.z + ph / 2); book.add(piv);
    mesh(new T.PlaneGeometry(pw * 1.3, ph * 1.3), mat, piv, [0, ph * 0.65, 0]); piv.rotation.x = -Math.PI / 2; hero = { piv, mat, open: A, shut: B, up: false };
    pieces.forEach((p) => { p.visible = false; }); await tween(1500, (k) => { const b = k < 1 ? 1 - (1 - k) ** 2 * Math.cos(k * 9) : 1; piv.rotation.x = (-Math.PI / 2) * (1 - b); });
    hero.up = true; say(`Oh, hi! Thanks for putting me back together. Let’s talk: ${LINKS.email}`, 0);
  };

  // ---------- input
  const ptr = new T.Vector2(), ray = new T.Raycaster();
  const pick = (e: PointerEvent, list: T.Object3D[]) => { ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); ray.setFromCamera(ptr, C); return ray.intersectObjects(list, false)[0]; };
  const moveLensTo = (e: PointerEvent) => {
    if (!lensOn) return; const h = pick(e, [eyePlane]); if (!h) return;
    const p = print.worldToLocal(h.point.clone()); lensAt.set(p.x, p.y - 0.016, 0); lens.position.copy(lensPose().p);
    if (h.uv!.distanceTo(SPOT) < 0.09 && !lensLock) { lensLock = true; void wait(500).then(() => { lensLock = false; void found("eye"); }); }
  };
  const toys: Record<string, string> = { lamp: "Lamp", screen: "Computer", coffee: "Coffee", curtain: "Curtains", keys: "Go on, type" };
  let drag: { x: number; y: number; m: number; pan: number } | null = null;
  cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, m: 0, pan }; if (cur === "eye") moveLensTo(e); });
  cv.addEventListener("pointermove", (e) => {
    ptr.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    if (cur === "eye") return moveLensTo(e);
    if (drag) { drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); if (mode === "desk" && !cur && !finale) pan = clamp(drag.pan - ((e.clientX - drag.x) / innerWidth) * 1.1, portraitView() ? -0.85 : -0.3, portraitView() ? 0.95 : 0.3); return; }
    if (cur === "screen") { const h = pick(e, [scr]); cv.style.cursor = h?.uv && os.hover(h.uv.x, h.uv.y) ? "pointer" : ""; return; }
    if (mode === "desk" && !cur && !finale) { const id = pick(e, hits)?.object.userData.id as string | undefined; cv.style.cursor = id ? "pointer" : ""; tag(id ? toys[id] ?? items[id as Id].tag : "", e.clientX, e.clientY); }
  });
  cv.addEventListener("pointerup", (e) => {
    const d = drag; drag = null; if (!d || d.m > 8) return;
    if (cur === "screen") { const h = pick(e, [scr]); if (h?.uv) os.click(h.uv.x, h.uv.y); else close(); return; }
    if (mode === "desk" && !cur && !finale) { const h = pick(e, hits), id = h?.object.userData.id;
      if (id === "lamp") flickLamp(); else if (id === "coffee") void sip(); else if (id === "curtain") drawCurtains(!shut);
      else if (id === "keys") { const key = h!.object.userData.keys?.[h!.instanceId!]; if (key) typeKey(key); } else if (id) void open(id); }
  });
  cv.addEventListener("pointercancel", () => { drag = null; });
  cv.addEventListener("pointerleave", () => tag(""));
  $(".desk-list").innerHTML = `<button class="desk-btn" data-id="screen">Computer</button>${(Object.keys(items) as Id[]).map((k) => `<button class="desk-btn" data-id="${k}">${items[k].tag}</button>`).join("")}`;
  root.addEventListener("click", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-do],[data-id]"); if (!t) return;
    if (t.dataset.id) return void open(t.dataset.id as Id);
    switch (t.dataset.do) { case "back": return close(); case "exit": return cur === "screen" ? close() : opts.onExit(); case "time": return nextTime(); case "rain": return setRain(!raining); case "sound": soundOn = !soundOn; try { localStorage.setItem("desk-sound", soundOn ? "on" : "off"); } catch { /* storage blocked */ } return showSound(); }
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const onControl = (e.target as HTMLElement).closest?.("button,a,input"), key = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key !== "Tab" && !(onControl && (key === "Space" || key === "Enter")) && typeKey(key)) e.preventDefault();
    }
    if (e.key === "Escape") { if (cur) close(); else opts.onExit(); }
    if (cur === "eye" && lensOn && e.key.startsWith("Arrow")) { const s = 0.012; lensAt.x = clamp(lensAt.x + (e.key === "ArrowRight" ? s : e.key === "ArrowLeft" ? -s : 0), -0.09, 0.09); lensAt.y = clamp(lensAt.y + (e.key === "ArrowUp" ? s : e.key === "ArrowDown" ? -s : 0), -0.09, 0.09); lens.position.copy(lensPose().p); if (Math.hypot(lensAt.x / 0.18 + 0.5 - SPOT.x, lensAt.y / 0.18 + 0.5 - SPOT.y) < 0.09) void found("eye"); e.preventDefault(); }
  };
  addEventListener("keydown", onKey);

  // ---------- render
  const size = () => {
    R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix();
  };
  const place = () => { size(); if (mode !== "busy" && !tw.size) { const v = shot(); C.position.copy(v.p); look.copy(v.l); } };
  addEventListener("resize", place); place();
  let last = performance.now(), clockT = 0, shadowT = 0, raf = 0, dayK = 0, fresh = true, frames = 0, spent = 0; const sway = V();
  const frame = (now: number) => {
    if (dead) return;
    const raw = now - last, dt = Math.min(raw, 60); last = now;
    // Slow graphics: trade sharpness for smoothness, a step at a time
    if (raw < 250 && ++frames && (spent += raw) > 1200) { if (spent / frames > 26 && density > 0.7) { density = Math.max(0.7, density * 0.82); R.setPixelRatio(density); size(); } frames = spent = 0; } clockT += dt / 1000; U.time.value = clockT; motes.uniforms.time.value = vapour.uniforms.time.value = clockT; wind.time.value = calm ? 0 : clockT; wind.wind.value = calm ? 0 : 1 + sky.rain * 0.8; motes.uniforms.px.value = density;
    vapour.m.rotation.y = Math.atan2(C.position.x - vapour.m.position.x, C.position.z - vapour.m.position.z); weather(dt / 1000); harbour(dt / 1000);
    for (const t of [...tw]) { t.t += dt; if (t.t < 0) continue; const k = Math.min(t.t / t.ms, 1); t.f(ease(k)); if (k === 1) { tw.delete(t); t.r(); } }
    if (trip && !$(".plan").hidden) { if (!scrub && !calm && dayK < 1) { dayK = Math.min(1, dayK + dt / 17000); setTrip(dayK); } } else dayK = 0;
    const wide = innerWidth > 760;
    if (off > 0.001) C.setViewOffset(innerWidth, innerHeight, wide ? off * Math.min(200, innerWidth * 0.14) : 0, wide ? 0 : off * innerHeight * 0.2, innerWidth, innerHeight); else C.clearViewOffset();
    const keep = C.position.clone(), aim = look.clone(), idle = mode === "desk" && (!cur || trip);
    sway.x += ((idle && !calm ? ptr.x * 0.09 + Math.sin(clockT * 0.5) * 0.006 : 0) - sway.x) * 0.05; sway.y += ((idle && !calm ? ptr.y * 0.045 + Math.sin(clockT * 0.8) * 0.004 : 0) - sway.y) * 0.05;
    C.position.x += sway.x; C.position.y += sway.y;
    if (mode === "desk" && !cur && !finale) { C.position.x += pan * (portraitView() ? 1 : 0.6); aim.x += pan * 1.0; }
    C.lookAt(aim);
    lm.uniforms.c.value.set(lensAt.x / 0.18 + 0.5, lensAt.y / 0.18 + 0.5); lm.uniforms.on.value += ((lensOn && cur === "eye" ? 1 : 0) - lm.uniforms.on.value) * (lensOn ? 0.12 : 0.35); lm.uniforms.heat.value += ((lensOn && cur === "eye" ? 1 : 0) - lm.uniforms.heat.value) * 0.06; lm.uniforms.dim.value = lerp(0.35, 0.85, U.elev.value > 0 ? 1 : 0.3);
    if (!calm && idle && !got.has("phone")) flip.rotation.y = clockT % 9 < 0.7 ? Math.sin(clockT * 90) * 0.012 : 0;
    { const now9 = !calm && idle && !trip && !got.has("phone") && clockT % 9 < 0.7; if (now9 && !buzzed) sound.play("buzz", panOf(phone)); buzzed = now9; }
    if (hero?.up) { hero.mat.map = clockT % 3.4 < 0.14 ? hero.shut : hero.open; if (!calm) { hero.piv.rotation.z = Math.sin(clockT * 1.7) * 0.035; hero.piv.rotation.y = ptr.x * 0.4; hero.piv.scale.y = 1 + Math.sin(clockT * 3.4) * 0.012; } }
    if (tw.size || hero || clockT < 2 || now - shadowT > (trip ? 120 : 500)) { fresh = true; shadowT = now; } else fresh = false;
    if (U.mixv.value > 0.45) U.boatsT.value = boats.render(R, C, clockT);
    if (sun.castShadow && fresh) R.shadowMap.needsUpdate = true;
    R.render(S, C);
    C.position.copy(keep); raf = requestAnimationFrame(frame);
  };

  const destroy = () => {
    if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener("resize", place); removeEventListener("keydown", onKey); clearTimeout(sayT); sound.close();
    root.classList.remove("in"); window.setTimeout(() => {
      root.remove(); S.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof T.Texture) v.dispose(); x.dispose(); } });
      boats.dispose(); R.dispose(); R.forceContextLoss();
    }, 600);
  };

  await loaded;
  if (failed.length) { destroy(); throw new Error(`Desk assets failed to load: ${failed.join(", ")}`); }
  document.body.append(root);
  raf = requestAnimationFrame(frame);
  await new Promise((r) => setTimeout(r, 120)); // first frames compile shaders while still transparent
  root.classList.add("in"); showSound();
  void (async () => {
    await wait(opts.from ? 750 : 300); if (dead) return;
    mode = "busy"; const ids = Object.keys(items) as Id[];
    pieces.forEach((p, i) => {
      const o = items[ids.find((k) => items[k].piece === i)!], a = p.position.clone(), b = book.worldToLocal(o.at.clone());
      void tween(1500, (k) => { p.position.lerpVectors(a, b, k); p.position.y += Math.sin(k * Math.PI) * 0.2; p.rotation.z = k * (i % 2 ? 5 : -5); p.scale.setScalar(1 - k * 0.8); if (k === 1) p.visible = false; }, 700 + i * 130);
    });
    const v0 = C.position.clone(), l0 = look.clone(); mode = "desk"; const v1 = shot(); mode = "busy";
    await tween(3600, (k) => { C.position.lerpVectors(v0, v1.p, k); C.position.y += Math.sin(k * Math.PI) * 0.12; look.lerpVectors(l0, v1.l, k); });
    mode = "desk"; for (const s of [".desk-tray", ".desk-top", ".desk-list"]) $(s).hidden = false;
    say(`My portrait blew apart. Four things on this desk are hiding a piece.${portraitView() ? " Swipe to look around." : ""}`);
  })();
  if (import.meta.env.DEV) (window as any).__desk = { open, close, boats, sip, drawCurtains, flickLamp, setRain, storm: () => { storm = 0; }, items, C, os, print, state: () => ({ mode, cur, trip, finale, got: [...got], idle: mode === "desk" && !tw.size }), sky, setSky, U };
  return destroy;
}
