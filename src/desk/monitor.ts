import { CERTIFICATES, EXPERIENCE, FEATURED, LINKS, MORE_PROJECTS } from "../app/data";

/** Text below is copied from the regulations as indexed in the indonesian-legal-rag repo. */
export const QUESTIONS = [
  {
    q: "Berapa lama maksimal jangka waktu PKWT?",
    doc: "PP Nomor 35 Tahun 2021", pasal: "Pasal 8", ayat: "ayat (2)",
    before: "(1) PKWT berdasarkan jangka waktu sebagaimana dimaksud dalam Pasal 5 ayat (1) dapat dibuat untuk paling lama 5 (lima) tahun.",
    text: "(2) Dalam hal jangka waktu PKWT sebagaimana dimaksud pada ayat (1) akan berakhir dan pekerjaan yang dilaksanakan belum selesai maka dapat dilakukan perpanjangan PKWT dengan jangka waktu sesuai kesepakatan antara Pengusaha dengan Pekerja/Buruh, dengan ketentuan jangka waktu keseluruhan PKWT beserta perpanjangannya tidak lebih dari 5 (lima) tahun.",
  },
  {
    q: "Kapan pekerja PKWT berhak memperoleh uang kompensasi?",
    doc: "PP Nomor 35 Tahun 2021", pasal: "Pasal 15", ayat: "ayat (3)",
    before: "(2) Pemberian uang kompensasi dilaksanakan pada saat berakhirnya PKWT.",
    text: "(3) Uang kompensasi sebagaimana dimaksud pada ayat (1) diberikan kepada Pekerja/Buruh yang telah mempunyai masa kerja paling sedikit 1 (satu) bulan secara terus menerus.",
  },
  {
    q: "Kegiatan usaha diklasifikasikan menjadi tingkat Risiko apa saja?",
    doc: "PP Nomor 5 Tahun 2021", pasal: "Pasal 10", ayat: "ayat (1)",
    before: "",
    text: "(1) Berdasarkan penilaian tingkat bahaya, penilaian potensi terjadinya bahaya, tingkat Risiko, dan peringkat skala usaha kegiatan usaha, kegiatan usaha diklasifikasikan menjadi: a. kegiatan usaha dengan tingkat Risiko rendah; b. kegiatan usaha dengan tingkat Risiko menengah; dan c. kegiatan usaha dengan tingkat Risiko tinggi.",
  },
];

export type Screen = "home" | "notes" | "legal" | "projects" | "experience" | "certificates";
type Hit = { x: number; y: number; w: number; h: number; run: () => void };
export const MW = 1600, MH = 900;

export function wrapText(c: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, each?: (line: string, y: number) => void) {
  let line = "";
  const put = () => { each?.(line, y); c.fillText(line, x, y); y += lh; };
  for (const word of text.split(" ")) {
    if (line && c.measureText(`${line} ${word}`).width > w) { put(); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) put();
  return y;
}

/** JarFont has no brackets, ellipsis, plus signs or accented letters: keep them out of `hand` text. */
/** The desktop on the monitor: a canvas with click regions. */
export function createMonitor(c: CanvasRenderingContext2D, changed: () => void, onAnswer: (i: number) => void) {
  let night = false, screen: Screen = "home", hits: Hit[] = [], hover = -1, typed = "", note = "", busy = false, status = "", run = 0;
  const sans = "'IBM Plex Sans', system-ui, sans-serif", hand = "JarFont, cursive";
  const day = { bg: "#f7f6f2", card: "#ffffff", over: "#fbefa6", line: "#b9b4a8", ink: "#141210", soft: "#403d39", pen: "#2b4acb", brick: "#b5704e" };
  const evening: typeof day = { bg: "#191b20", card: "#25282f", over: "#3d3a26", line: "#434854", ink: "#f0ece2", soft: "#a9a69e", pen: "#9aacff", brick: "#e0a07c" };
  const P = () => (night ? evening : day);
  const link = (href: string) => () => { window.open(href, "_blank", "noopener"); };
  const go = (s: Screen) => () => { screen = s; run++; typed = status = ""; busy = false; hover = -1; draw(); };
  /** Dark strokes on a bright screen thin out when the texture shrinks, so daytime text gets extra weight. */
  const bolder = (t: string, x: number, y: number, w: number) => { if (night) return; c.strokeStyle = c.fillStyle; c.lineWidth = w; c.lineJoin = "round"; c.strokeText(t, x, y); };
  const text = (t: string, x: number, y: number, font: string, fill: string) => { c.font = font; c.fillStyle = fill; c.fillText(t, x, y); bolder(t, x, y, font.includes("JarFont") ? 3 : 1.6); };
  const card = (x: number, y: number, w: number, h: number, act: () => void) => {
    c.fillStyle = hover === hits.length ? P().over : P().card;
    c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill();
    c.strokeStyle = P().line; c.lineWidth = 3; c.stroke();
    hits.push({ x, y, w, h, run: act });
  };
  const rows = (items: { a: string; b: string; href?: string }[]) => {
    const h = Math.min(104, 640 / items.length - 12);
    items.forEach((it, i) => {
      const y = 190 + i * (h + 12);
      if (it.href) card(70, y, 1460, h, link(it.href));
      text(it.a, 100, y + h * 0.42, `600 29px ${sans}`, P().ink);
      text(it.b, 100, y + h * 0.78, `23px ${sans}`, P().soft);
      if (it.href) text("open ↗", 1410, y + h * 0.6, `500 24px ${sans}`, P().pen);
    });
  };
  function draw() {
    hits = [];
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    c.fillStyle = P().bg; c.fillRect(0, 0, MW, MH);
    if (screen === "notes") {
      card(70, 46, 130, 64, go("home")); text("← back", 92, 88, `500 25px ${sans}`, P().ink); text("Notes", 236, 102, `68px ${hand}`, P().ink);
      c.font = `46px ${sans}`; c.fillStyle = P().ink; wrapText(c, `${note}|`, 74, 230, 1450, 66, (line, y) => bolder(line, 74, y, 2));
      text("Your typing stays on this screen. Try the words rain, night or istanbul.", 74, 838, `25px ${sans}`, P().soft);
    } else if (screen === "home") {
      text("Alfajar’s computer", 100, 170, `96px ${hand}`, P().ink);
      text("feel free to look around", 104, 226, `42px ${hand}`, P().pen);
      const apps: [string, string, () => void][] = [
        ["Legal Atlas", "Ask an Indonesian regulation", go("legal")],
        ["More projects", "Ask LKY, CURVED and others", go("projects")],
        ["Experience", "Where I’ve worked", go("experience")],
        ["Certificates", "Courses and a copyright", go("certificates")],
      ];
      apps.forEach(([a, b, f], i) => {
        const x = 100 + (i % 2) * 715, y = 300 + Math.floor(i / 2) * 235;
        card(x, y, 685, 205, f);
        text(a, x + 40, y + 98, `64px ${hand}`, P().ink);
        text(b, x + 42, y + 148, `27px ${sans}`, P().soft);
      });
    } else {
      const title = { legal: "Legal Atlas", projects: "More projects", experience: "Experience", certificates: "Certificates" }[screen];
      card(70, 46, 130, 64, go("home"));
      text("← back", 92, 88, `500 25px ${sans}`, P().ink);
      text(title, 236, 102, `68px ${hand}`, P().ink);
      if (screen === "projects") {
        const lky = FEATURED.find((p) => p.title.startsWith("Ask Lee"))!;
        rows([{ a: lky.title, b: "A text chatbot grounded in 47 of his speeches and interviews, with sources", href: lky.primary.href },
          ...MORE_PROJECTS.filter((p) => p.title !== "Safarly").map((p) => ({ a: p.title, b: p.description, href: p.link?.href })),
          { a: "Everything else", b: "github.com/0alfajar", href: LINKS.github }]);
      } else if (screen === "experience") rows(EXPERIENCE.map((e) => ({ a: `${e.role}, ${e.org}`, b: `${e.start} – ${e.end}  ·  ${e.place}` })));
      else if (screen === "certificates") rows(CERTIFICATES.map((e) => ({ a: e.title, b: e.issuer, href: e.href })));
      else {
        text("Pick a question. The answer comes out of the book on the left.", 74, 188, `28px ${sans}`, P().soft);
        c.fillStyle = P().card; c.strokeStyle = P().ink; c.lineWidth = 3; c.beginPath(); c.roundRect(70, 222, 1460, 92, 46); c.fill(); c.stroke();
        text(typed || "Ask about a regulation…", 116, 280, `32px ${sans}`, typed ? P().ink : P().soft);
        if (status) text(status, 116, 380, `46px ${hand}`, P().brick);
        QUESTIONS.forEach((q, i) => {
          const y = 430 + i * 118;
          if (busy) { c.globalAlpha = 0.35; }
          card(70, y, 1460, 98, () => void ask(i));
          text(q.q, 112, y + 60, `500 31px ${sans}`, P().ink);
          c.globalAlpha = 1;
        });
        text("A scripted replay with real regulation text. The live demo runs the actual search.", 74, 838, `23px ${sans}`, P().soft);
      }
    }
    changed();
  }
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  async function ask(i: number) {
    if (busy) return;
    const me = ++run, q = QUESTIONS[i];
    busy = true;
    for (let k = 1; k <= q.q.length; k += 2) { typed = q.q.slice(0, k + 1); draw(); await wait(24); if (me !== run) return; }
    status = "looking through the regulations..."; draw(); await wait(700); if (me !== run) return;
    status = `found it: ${q.doc}, ${q.pasal} ${q.ayat.replace(/[()]/g, "")}`; draw(); await wait(900); if (me !== run) return;
    busy = false; onAnswer(i);
  }
  const at = (u: number, v: number) => hits.findIndex((h) => u * MW >= h.x && u * MW <= h.x + h.w && (1 - v) * MH >= h.y && (1 - v) * MH <= h.y + h.h);
  draw();
  return {
    go: (s: Screen) => go(s)(),
    draw,
    dark: (on: boolean) => { if (on !== night) { night = on; draw(); } },
    ask,
    /** Visitor typing. Returns the text so far, or null when the computer is busy with something else. */
    type: (key: string) => {
      if (busy) return null;
      if (screen !== "notes") { screen = "notes"; hover = -1; }
      note = key === "Backspace" ? note.slice(0, -1) : (note + (key === "Enter" || key === "Space" ? " " : key)).slice(-260);
      draw(); return note;
    },
    click: (u: number, v: number) => hits[at(u, v)]?.run(),
    hover: (u: number, v: number) => { const n = at(u, v); if (n !== hover) { hover = n; draw(); } return n >= 0; },
  };
}
