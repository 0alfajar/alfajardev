// Draws hand-made annotations (wobbly circles and arrows) positioned from real element boxes,
// so plates stay correct when copy or layout changes.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "1600");
  svg.setAttribute("height", "1000");
  svg.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:visible";
  document.body.appendChild(svg);

  // Deterministic jitter so renders are repeatable
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280 - 0.5);

  const box = (sel) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  };
  const path = (d, cls) => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", d);
    p.setAttribute("class", cls);
    svg.appendChild(p);
  };

  // Loose crayon loop around an element, overshooting where it closes
  window.circle = (sel, pad = 18) => {
    const b = box(sel);
    const rx = b.w / 2 + pad, ry = b.h / 2 + pad * 0.8;
    let d = "";
    const steps = 44;
    for (let i = 0; i <= steps + 5; i++) {
      const t = (i / steps) * Math.PI * 2 - 2.4;
      const wob = 1 + rnd() * 0.04 + (i > steps ? 0.06 : 0);
      const x = b.cx + Math.cos(t) * rx * wob;
      const y = b.cy + Math.sin(t) * ry * wob;
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    path(d, "crayon");
  };

  // Pen arrow from an anchor on `fromSel` to an anchor on `toSel`.
  // Anchors: l, r, t, b, or c. bend: positive bows one way, negative the other.
  window.arrow = (fromSel, toSel, opts = {}) => {
    const { from = "l", to = "r", bend = 0.25, gap = 14 } = opts;
    const pt = (b, a) =>
      a === "l" ? [b.x - gap, b.cy] : a === "r" ? [b.x + b.w + gap, b.cy] :
      a === "t" ? [b.cx, b.y - gap] : a === "b" ? [b.cx, b.y + b.h + gap] : [b.cx, b.cy];
    const [x1, y1] = pt(box(fromSel), from);
    const [x2, y2] = pt(box(toSel), to);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const cx = mx - dy * bend, cy = my + dx * bend;
    path(`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, "pen");
    // arrowhead aligned with the curve's end tangent
    const ang = Math.atan2(y2 - cy, x2 - cx);
    const L = 22, s = 0.5;
    const a1 = [x2 - L * Math.cos(ang - s), y2 - L * Math.sin(ang - s)];
    const a2 = [x2 - L * Math.cos(ang + s), y2 - L * Math.sin(ang + s)];
    path(`M${a1[0]} ${a1[1]}L${x2} ${y2}L${a2[0]} ${a2[1]}`, "pen");
  };

  window.annotate = (fn) => (document.fonts ? document.fonts.ready.then(fn) : fn());
})();
