/**
 * Every sound is synthesised in the browser, so there are no audio files to download.
 * `pan` runs from -1 (left) to 1 (right), taken from where the object is on screen.
 */
export type Sfx = "page" | "thud" | "buzz" | "switch" | "key" | "sip" | "curtain" | "thunder" | "gull" | "horn" | "chime";

export function createSound() {
  const Ctx = window.AudioContext ?? (window as any).webkitAudioContext;
  if (!Ctx) return { set() {}, rain() {}, sea() {}, play(_: Sfx, __ = 0) {}, close() {} };
  const ctx: AudioContext = new Ctx();
  const pink = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = pink.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.03; b1 = 0.963 * b1 + w * 0.08; b2 = 0.57 * b2 + w * 0.3; d[i] = (b0 + b1 + b2) * 0.5; }
  const master = ctx.createGain(), limit = ctx.createDynamicsCompressor(); master.gain.value = 0; master.connect(limit).connect(ctx.destination);
  let on = false;
  const layer = (type: BiquadFilterType, freq: number, gain: number, swell = 0) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), out = ctx.createGain();
    s.buffer = pink; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = gain; s.connect(f).connect(out).connect(g).connect(master); s.start(0, Math.random() * 3);
    if (swell) for (const hz of [0.11, 0.073]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = hz; a.gain.value = swell; o.connect(a).connect(out.gain); o.start(); }
    return g.gain;
  };
  layer("lowpass", 160, 0.5);
  const rain = layer("highpass", 1500, 0), sea = layer("lowpass", 620, 0, 0.38);
  const at = (pan: number, dest: AudioNode = master) => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(dest); return p; };
  /** Filtered noise burst: attack, then exponential decay */
  const noise = (to: AudioNode, t: number, len: number, type: BiquadFilterType, f0: number, f1: number, vol: number, q = 0.8, attack = 0.01) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = pink; s.loop = true; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(to); s.start(t, Math.random() * 3); s.stop(t + len + 0.05);
  };
  const tone = (to: AudioNode, t: number, len: number, type: OscillatorType, f: [number, number][], vol: number, attack = 0.005) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f[0][1], t); for (const [dt, hz] of f.slice(1)) o.frequency.exponentialRampToValueAtTime(hz, t + dt);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.05);
  };
  const kinds: Record<Sfx, (p: AudioNode, t: number) => void> = {
    page: (p, t) => { noise(p, t, 0.5, "bandpass", 900, 4200, 1.6, 0.7, 0.18); noise(p, t + 0.42, 0.16, "bandpass", 2600, 900, 1.5, 0.8); },
    thud: (p, t) => { tone(p, t, 0.2, "sine", [[0, 150], [0.12, 45]], 0.9); noise(p, t, 0.09, "lowpass", 900, 200, 1.4); },
    buzz: (p, t) => { for (const s of [0, 0.36]) { tone(p, t + s, 0.28, "triangle", [[0, 168], [0.25, 160]], 0.2, 0.02); noise(p, t + s, 0.28, "bandpass", 330, 300, 0.35, 6, 0.02); } },
    switch: (p, t) => { noise(p, t, 0.03, "highpass", 2500, 2500, 1.6, 0.8, 0.001); noise(p, t + 0.055, 0.04, "bandpass", 1500, 1100, 1.6, 2, 0.001); },
    key: (p, t) => { const k = 0.85 + Math.random() * 0.3; noise(p, t, 0.045, "bandpass", 1900 * k, 1200 * k, 1.5, 1.6, 0.001); tone(p, t, 0.05, "sine", [[0, 210 * k], [0.04, 120 * k]], 0.22, 0.001); },
    sip: (p, t) => { noise(p, t + 0.45, 0.75, "bandpass", 1300, 3600, 0.7, 3, 0.4); tone(p, t + 1.75, 0.14, "sine", [[0, 520], [0.1, 310]], 0.16); },
    curtain: (p, t) => { noise(p, t, 1.1, "bandpass", 700, 1900, 0.9, 0.7, 0.3); for (let i = 0; i < 7; i++) noise(p, t + 0.08 + i * 0.13, 0.05, "bandpass", 3600, 3000, 0.35, 5, 0.002); },
    thunder: (p, t) => { noise(p, t, 4.6, "lowpass", 420, 55, 3.6, 0.4, 0.12); noise(p, t + 0.5, 3.4, "lowpass", 180, 45, 3, 0.4, 0.3); noise(p, t, 0.5, "bandpass", 900, 200, 0.7, 0.5, 0.03); },
    gull: (p, t) => { for (let i = 0; i < 3 + Math.random() * 2; i++) { const s = t + i * 0.27, k = 0.92 + Math.random() * 0.16; tone(p, s, 0.22, "sawtooth", [[0, 1250 * k], [0.06, 1850 * k], [0.2, 1050 * k]], 0.022, 0.03); tone(p, s, 0.22, "sine", [[0, 1250 * k], [0.06, 1850 * k], [0.2, 1050 * k]], 0.05, 0.03); } },
    horn: (p, t) => { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 520; f.connect(p); for (const hz of [98, 123.5, 147]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = hz; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.085, t + 0.25); g.gain.setValueAtTime(0.085, t + 1.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.9); o.connect(g).connect(f); o.start(t); o.stop(t + 3); } },
    chime: (p, t) => { [659, 988].forEach((hz, i) => tone(p, t + i * 0.09, 0.9, "sine", [[0, hz]], 0.14)); },
  };
  const awake = () => { if (document.hidden) void ctx.suspend(); else if (on) void ctx.resume(); };
  document.addEventListener("visibilitychange", awake);
  return {
    set: (v: boolean) => { on = v; void ctx.resume(); master.gain.setTargetAtTime(v ? 0.4 : 0, ctx.currentTime, 0.4); },
    rain: (k: number) => rain.setTargetAtTime(k * 0.8, ctx.currentTime, 0.6),
    sea: (k: number) => sea.setTargetAtTime(k * 1.5, ctx.currentTime, 0.9),
    play: (name: Sfx, pan = 0) => { if (on && ctx.state === "running") kinds[name](at(pan), ctx.currentTime + 0.01); },
    close: () => { document.removeEventListener("visibilitychange", awake); void ctx.close(); },
  };
}
