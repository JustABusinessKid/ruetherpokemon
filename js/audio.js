// Synthetische Effekte per Web Audio, keine Dateien. Lautstärke 0,25.
// sfx.play(name) · sfx.setEnabled(bool) · sfx.unlock() · haptic(pattern) · setHapticsEnabled(bool)

// touched: erste Geste war da. Vorher keine Töne und kein Vibrieren: Töne in einem stummen AudioContext stauen sich
// und laufen beim ersten Tipp alle auf einmal los, vibrate wirft vorher Konsolenfehler.
let ctx = null, enabled = true, hapticsOn = true, touched = false, festive = false; // festive: Glöckchen-Schicht (v18)
function ac() {
  if (!touched) return null;
  if (!ctx) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === 'running') return ctx;
  ctx.resume().catch(() => {}); // stumm (Hintergrund, iOS-Unterbrechung): nichts einplanen, die nächste Geste weckt ihn
  return null;
}
// v14: Ist der Context gerade nicht 'running' (Firefox startet ihn suspended, Hintergrund, Unterbrechung durch ein Video), ging der
// Ton bisher verloren; jetzt läuft er nach dem resume() nach, wenn das sofort klappt (sonst wie vorher weg)
function withCtx(fn) {
  if (!touched || !enabled) return;
  if (!ctx) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return; ctx = new AC(); }
  if (ctx.state === 'running') return fn(ctx);
  const c = ctx;
  c.resume().then(() => { if (c.state === 'running') fn(c); }).catch(() => {});
}
// >>> ibiza:welt  Klangfarbe für alles (Ibiza-Welt: verkatert klingt die Welt dumpf). Ohne klang() geht jeder Ton wie bisher direkt hinaus.
let klangNode = null; // { c, lp }
const out = c => (klangNode?.c === c ? klangNode.lp : c.destination);
function klang({ dumpf = 0 } = {}) {
  if (!(dumpf > 0.02)) { const k = klangNode; klangNode = null; if (k) umhaengen(k.c); try { k?.lp.disconnect(); } catch { /* egal */ } return; }
  withCtx(c => {
    if (klangNode?.c !== c) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(c.destination); klangNode = { c, lp }; umhaengen(c); }
    klangNode.lp.frequency.setTargetAtTime(9000 - 8200 * Math.min(1, dumpf), c.currentTime, 0.4);
  });
}
// <<<
function tone({ f = 440, f2 = null, type = 'square', t = 0.08, g = 0.25, delay = 0 }) { withCtx(c => {
  const o = c.createOscillator(), v = c.createGain(), t0 = c.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t);
  v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(0.001, t0 + t);
  o.connect(v).connect(out(c)); o.start(t0); o.stop(t0 + t + 0.02);
}); }
const seq = (freqs, opts, gap) => freqs.forEach((f, i) => tone({ ...opts, f, delay: i * gap, ...(opts.last && i === freqs.length - 1 ? opts.last : {}) }));

const SFX = {
  tap: () => tone({ f: 900, f2: 500, t: 0.05, g: 0.15 }),
  hit: () => tone({ f: 220, f2: 60, type: 'sawtooth', t: 0.18, g: 0.3 }),
  special: () => seq([523, 659, 784], { t: 0.12 }, 0.08),
  dodge: () => tone({ f: 1800, f2: 150, type: 'sawtooth', t: 0.15, g: 0.12 }),
  warn: () => seq([1200, 1200], { t: 0.06, g: 0.15 }, 0.12),
  win: () => seq([523, 659, 784, 1047], { t: 0.15, last: { t: 0.45 } }, 0.13),
  lose: () => seq([440, 349, 262], { type: 'sawtooth', t: 0.25, g: 0.2 }, 0.22),
  throw: () => tone({ f: 300, f2: 1400, type: 'sine', t: 0.3, g: 0.2 }),
  catch: () => seq([1047, 1319, 1568, 2093], { type: 'sine', t: 0.3, g: 0.2 }, 0.09),
  breakout: () => tone({ f: 160, f2: 60, type: 'sine', t: 0.2, g: 0.35 }),
  levelup: () => seq([523, 659, 784, 1047, 1319], { t: 0.1, g: 0.2, last: { t: 0.5 } }, 0.09),
  quest: () => seq([880, 659], { type: 'sine', t: 0.35 }, 0.25),
  spin: () => seq(Array(8).fill(1500), { f2: 900, t: 0.03, g: 0.12 }, 0.25),
  click: () => tone({ f: 1500, t: 0.02, g: 0.1 }),
  rage: () => tone({ f: 70, f2: 50, type: 'sawtooth', t: 0.8, g: 0.3 }),
  coin: () => tone({ f: 1760, f2: 2200, t: 0.1, g: 0.15 }),
  ufo: theremin,
  // v8: Lockmodul-Welle und Quest-Modus (Schritt, Alarm, Klau, Gas)
  wave: () => seq([523, 784], { type: 'sine', t: 0.1, g: 0.12 }, 0.08),
  step: () => tone({ f: 140, f2: 90, type: 'triangle', t: 0.04, g: 0.08 }),
  alarm: () => seq([880, 660, 880, 660], { t: 0.12, g: 0.18 }, 0.14),
  steal: () => seq([1568, 2093], { type: 'sine', t: 0.08, g: 0.15 }, 0.06),
  gas: () => hiss(0.7, 0.12),
  // v18 Weihnachten: Glöckchen (Landung der Haunebu), Kugel zerspringt, zwei Melodien (Kalender, Tür)
  bells: () => bells(4),
  pfeifen: () => whistle(), knall: () => bang(0.6), knistern: () => crackle(), // v19 Feuerwerk
  glas: () => { seq([2600, 3400, 2100, 3900], { type: 'triangle', t: 0.05, g: 0.12 }, 0.035); hiss(0.18, 0.08); },
  stillenacht: () => melody(STILLE_NACHT, 0.2),
  tannenbaum: () => melody(O_TANNENBAUM, 0.085),
};

// ---------- v18: Glöckchen-Schicht und Chiptune-Melodien (gemeinfreie Lieder, selbst gesetzt; keine Audiodateien) ----------
// Glöckchen: kurze hohe Sinustöne mit Oberton, n Schläge im Schlittentakt
function bells(n = 2, delay = 0, g = 0.07) {
  for (let i = 0; i < n; i++) for (const f of [2637, 3951]) tone({ f, type: 'sine', t: 0.16, g: f > 3000 ? g * 0.5 : g, delay: delay + i * 0.11 });
}
// Im Event klingelt es auf diesen Tönen mit (delay = wann der Grundton seinen Höhepunkt hat)
const BELL_ON = { catch: 0.3, win: 0.4, levelup: 0.35, quest: 0.1, coin: 0, spin: 1.9, wave: 0 };
// Noten als [Name, Länge in Einheiten]; '-' = Pause
const NOTE = { C4: 261.63, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 466.16, H4: 493.88, C5: 523.25, D5: 587.33 }; // B4 = b, H4 = h (deutsch)
// „Stille Nacht“ (Gruber 1818), 6/8 in C, Einheit = Achtel: Stil-le Nacht, hei-li-ge Nacht, al-les schläft, ein-sam wacht
const STILLE_NACHT = [['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6], ['D5', 4], ['D5', 2], ['H4', 6], ['C5', 4], ['C5', 2], ['G4', 6]];
// „O Tannenbaum“ (Volksweise), 3/4 in F, Einheit = Sechzehntel: O Tan-nen-baum, o Tan-nen-baum, wie treu sind dei-ne Blät-ter
const O_TANNENBAUM = [['C4', 4], ['F4', 3], ['F4', 1], ['F4', 4], ['G4', 4], ['A4', 3], ['A4', 1], ['A4', 6], ['A4', 2], ['G4', 2], ['A4', 2], ['B4', 4], ['E4', 4], ['G4', 4], ['F4', 8]];
let melodyUntil = 0; // nie zwei Melodien übereinander
function melody(notes, unit) { withCtx(c => {
  if (c.currentTime < melodyUntil) return;
  let at = 0;
  for (const [n, len] of notes) {
    const f = NOTE[n], t = len * unit;
    if (f) {
      tone({ f, type: 'square', t: t * 0.92, g: 0.09, delay: at });
      tone({ f: f * 2, type: 'sine', t: Math.min(0.25, t), g: 0.05, delay: at }); // Glöckchen eine Oktave drüber
      if (len >= 4) tone({ f: f / 2, type: 'triangle', t: t * 0.9, g: 0.08, delay: at });
    }
    at += t;
  }
  melodyUntil = c.currentTime + at;
}); }
// v19 Feuerwerk (Rückrufe von js/fireworks.js, app.js): Pfeifen beim Aufstieg, Knall nach Stärke (0..1), Knistern
const whistle = () => { tone({ f: 700, f2: 2600, type: 'sine', t: 0.65, g: 0.05 }); tone({ f: 720, f2: 2700, type: 'triangle', t: 0.65, g: 0.02 }); };
function bang(power = 0.6) {
  const p = Math.min(1, Math.max(0.2, +power || 0.6));
  tone({ f: 150, f2: 38, type: 'sawtooth', t: 0.28 + 0.25 * p, g: 0.14 + 0.2 * p });
  tone({ f: 70, f2: 30, type: 'sine', t: 0.4 + 0.3 * p, g: 0.2 * p });
  hiss(0.25 + 0.35 * p, 0.06 + 0.14 * p);
}
const crackle = () => { for (let i = 0; i < 7; i++) tone({ f: 2800 + Math.random() * 3600, type: 'square', t: 0.015, g: 0.035, delay: i * 0.045 + Math.random() * 0.03 }); };
export const MELODIES = { stillenacht: STILLE_NACHT, tannenbaum: O_TANNENBAUM }; // für Tests

// Rauschen mit Abklingen (Giftgas-Zischen)
function hiss(t, g) { withCtx(c => {
  const n = Math.floor(c.sampleRate * t), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = c.createBufferSource(), v = c.createGain();
  src.buffer = buf; v.gain.value = g;
  src.connect(v).connect(out(c)); src.start();
}); }

// Haunebu: Theremin-Sweep, Sinus rauf und runter, Vibrato wird immer wabbeliger (~2,6 s)
function theremin() { withCtx(c => {
  const o = c.createOscillator(), lfo = c.createOscillator(), depth = c.createGain(), v = c.createGain(), t0 = c.currentTime;
  o.type = 'sine';
  o.frequency.setValueAtTime(320, t0);
  o.frequency.exponentialRampToValueAtTime(940, t0 + 1.1);
  o.frequency.exponentialRampToValueAtTime(410, t0 + 2.5);
  lfo.frequency.setValueAtTime(5, t0); lfo.frequency.linearRampToValueAtTime(8, t0 + 2.5);
  depth.gain.setValueAtTime(8, t0); depth.gain.linearRampToValueAtTime(45, t0 + 2.5);
  v.gain.setValueAtTime(0.001, t0); v.gain.exponentialRampToValueAtTime(0.2, t0 + 0.25);
  v.gain.setValueAtTime(0.2, t0 + 2.1); v.gain.exponentialRampToValueAtTime(0.001, t0 + 2.6);
  lfo.connect(depth).connect(o.frequency);
  o.connect(v).connect(out(c));
  o.start(t0); lfo.start(t0); o.stop(t0 + 2.65); lfo.stop(t0 + 2.65);
}); }

// v26: Ibiza-Unwetter. Regen = gefiltertes Rauschen in Schleife, Lautstärke folgt der Regenstärke (0 = aus); Donner = tiefes Grollen.
let rainNode = null;
function rain(level) {
  if (!(level > 0.01) || !enabled) {
    const r = rainNode; rainNode = null; klima(null); // ohne Regen und ohne Welt auch kein Dach, kein Hagel
    if (r) { try { r.v.gain.setTargetAtTime(0, r.c.currentTime, 0.3); } catch { /* egal */ } setTimeout(() => { try { r.src.stop(); } catch { /* egal */ } }, 2000); }
    return;
  }
  withCtx(c => {
    if (!rainNode || rainNode.c !== c) {
      const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), v = c.createGain();
      src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 700; lp.type = 'lowpass'; lp.frequency.value = 6500; v.gain.value = 0;
      src.connect(hp).connect(lp).connect(v).connect(out(c)); src.start();
      rainNode = { c, src, v, lp };
    }
    rainNode.v.gain.setTargetAtTime(0.1 * Math.min(1, level), c.currentTime, 0.5);
  });
}
function thunder(power = 0.7) { withCtx(c => {
  const p = Math.min(1, Math.max(0.2, +power || 0.7)), t = 2.6, n = Math.floor(c.sampleRate * t), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) { const k = i / n; last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 * (k < 0.03 ? k / 0.03 : Math.pow(1 - k, 1.7)) * (0.7 + 0.3 * Math.sin(k * 41)); }
  const src = c.createBufferSource(), lp = c.createBiquadFilter(), v = c.createGain();
  src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 180 + 520 * p; v.gain.value = 0.45 + 0.55 * p;
  src.connect(lp).connect(v).connect(out(c)); src.start();
}); }

// ---------- Gewitter der Ibiza-Welt (js/ibiza/bild/gewitter.js, über ton): Donner nach Entfernung und Dauerklänge ----------
// Dauerklänge hängen fest an ihrem Ausgang: Wechselt die Klangfarbe (dumpf nach dem Einschlag), müssen sie mit umziehen, sonst verstummen sie
function umhaengen(c) { for (const v of [rainNode?.v, kul?.v, klimaNode?.aus, wirr?.v]) if (v?.context === c || v && !v.context) try { v.disconnect(); v.connect(out(c)); } catch { /* egal */ } }
let vorrat = null; // { c, weiss, braun, tropfen, korn }: Rauschen und Getrommel, einmal gewürfelt
function klangVorrat(c) {
  if (vorrat?.c === c) return vorrat;
  const mk = (t, fn) => { const n = Math.floor(c.sampleRate * t), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); fn(d, n, c.sampleRate); let m = 0.001; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.95 / m; return b; };
  const tupfer = (n0, f0, f1, len, leise) => (d, n, r) => { for (let q = 0; q < n0; q++) { const ab = Math.floor(Math.random() * n), f = f0 + Math.random() * (f1 - f0), g = leise + (1 - leise) * Math.random() ** 2, l = Math.floor(r * len * (0.5 + Math.random())); for (let i = 0; i < l; i++) d[(ab + i) % n] += g * Math.exp(-5 * i / l) * (0.6 * Math.sin(i / r * f * 6.283) + 0.4 * (Math.random() * 2 - 1)); } };
  return (vorrat = { c, weiss: mk(2, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }), braun: mk(7, (d, n) => { let z = 0; for (let i = 0; i < n; i++) { z = (z + 0.02 * (Math.random() * 2 - 1)) / 1.004; d[i] = z; } }),
    tropfen: mk(2.6, tupfer(210, 140, 520, 0.03, 0.25)), korn: mk(2.3, tupfer(120, 1700, 5200, 0.012, 0.2)) });
}
// art: 'nah' Peitschenknall, Riss, Schlag in den Bauch, dann Rollen · 'mittel' Schlag mit Echo · 'fern' nur noch Rollen. drin: durch Wände (dumpf). kraft 0..1
function donner({ art = 'mittel', kraft = 0.8, drin = false } = {}) { withCtx(c => {
  const t0 = c.currentTime + 0.01, V = klangVorrat(c), g0 = Math.max(0.15, Math.min(1, kraft)), wand = c.createBiquadFilter(), v = c.createGain(), k = c.createDynamicsCompressor(), tief = c.createBiquadFilter(), rund = c.createWaveShaper();
  tief.type = 'highpass'; tief.frequency.value = 48; rund.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2.2) * 0.92); // Handylautsprecher können unter 150 Hz nichts: Das Übersteuern macht den Bass als Obertöne hörbar
  wand.type = 'lowpass'; wand.frequency.value = drin ? (art === 'nah' ? 620 : 300) : 15_000; v.gain.value = drin ? 0.8 : 1; k.threshold.value = -9; k.ratio.value = 14; k.attack.value = 0.001; k.release.value = 0.2;
  wand.connect(tief).connect(v).connect(k).connect(rund).connect(out(c));
  const laut = (buf, ab, len, typ, f0, f1, huelle, g) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = buf; s.loop = true; f.type = typ; f.frequency.setValueAtTime(f0, t0 + ab); f.frequency.exponentialRampToValueAtTime(f1, t0 + ab + len); a.gain.value = 0; a.gain.setValueCurveAtTime(Float32Array.from(huelle, x => x * g), t0 + ab, len); s.connect(f).connect(a).connect(wand); s.start(t0 + ab, Math.random() * (buf.duration - 0.1)); s.stop(t0 + ab + len + 0.05); };
  const bauch = (f0, f1, len, g) => { const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + len); a.gain.setValueAtTime(0.0001, t0); a.gain.exponentialRampToValueAtTime(g, t0 + 0.012); a.gain.exponentialRampToValueAtTime(0.001, t0 + len); o.connect(a).connect(wand); o.start(t0); o.stop(t0 + len + 0.05); };
  // Rollen: Der Donner kommt in Stößen, weil der Kanal kilometerlang ist und jedes Stück eine andere Entfernung hat
  const rollt = (an, weg, stoesse) => { const st = Array.from({ length: stoesse }, () => [Math.random() * 0.85, 0.03 + Math.random() * 0.07, 0.35 + Math.random() * 0.65]); return Array.from({ length: 160 }, (_, i) => { const x = i / 159; let s = 0.32; for (const [m, b, h] of st) s = Math.max(s, h * Math.exp(-(((x - m) / b) ** 2))); return Math.min(1, x / an) * (1 - x) ** weg * s; }); }, fall = n => Array.from({ length: 24 }, (_, i) => (1 - i / 23) ** n);
  if (art === 'nah') {
    for (const [ab, g] of [[0, 1.5], [0.014, 0.9], [0.033, 1.1], [0.061, 0.7], [0.104, 0.8], [0.17, 0.4]]) laut(V.weiss, ab, 0.05, 'highpass', 2600, 900, fall(3), g * g0);
    laut(V.weiss, 0.02, 0.5, 'bandpass', 3600, 380, fall(2), 1.5 * g0); bauch(120, 30, 1.3, 1.1 * g0); const r = rollt(0.01, 1.9, 9); laut(V.braun, 0.05, 6, 'lowpass', 1500, 120, r, 2.2 * g0); laut(V.weiss, 0.05, 6, 'lowpass', 2400, 190, r, 0.5 * g0);
  } else if (art === 'mittel') { laut(V.weiss, 0, 0.7, 'lowpass', 1500, 240, fall(2.4), 0.32 * g0); bauch(78, 34, 1.1, 0.5 * g0); const r = rollt(0.02, 1.7, 8); laut(V.braun, 0, 6.5, 'lowpass', 560, 90, r, 1.7 * g0); laut(V.weiss, 0, 6.5, 'lowpass', 900, 150, r, 0.55 * g0); }
  else { const r = rollt(0.16, 1.4, 6); laut(V.braun, 0, 8.5, 'lowpass', 220, 80, r, 1.8 * g0); laut(V.weiss, 0, 8.5, 'lowpass', 330, 120, r, 0.75 * g0); }
}); }
// Dauerklänge 0..1: dach = Regen aufs Dach, von innen gehört · hagel = Körner auf Blech und Stein · wand = die Regenwand, solange sie näher kommt. null = aus
let klimaNode = null; // { c, aus, spur: { dach: [Quellen, Verstärker …], … } }
function klima(p) {
  if (!p || !enabled || !(p.dach > 0.01 || p.hagel > 0.01 || p.wand > 0.01)) { const k = klimaNode; klimaNode = null; if (k) { try { k.aus.gain.setTargetAtTime(0, k.c.currentTime, 0.4); } catch { /* egal */ } setTimeout(() => { for (const q of k.quellen) try { q.stop(); } catch { /* egal */ } }, 2500); } return; }
  withCtx(c => {
    if (klimaNode?.c !== c) {
      const V = klangVorrat(c), aus = c.createGain(), quellen = [], g = {}, spur = (name, buf, typ, f) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = buf; s.loop = true; b.type = typ; b.frequency.value = f; a.gain.value = 0; s.connect(b).connect(a).connect(aus); s.start(); quellen.push(s); g[name] = { a, b }; };
      aus.gain.value = 1; aus.connect(out(c)); spur('dach', V.weiss, 'lowpass', 900); spur('trommel', V.tropfen, 'lowpass', 1500); spur('hagel', V.korn, 'highpass', 900); spur('wand', V.weiss, 'lowpass', 300);
      klimaNode = { c, aus, quellen, g };
    }
    const { g } = klimaNode, z = (n, x, t = 0.35) => g[n].a.gain.setTargetAtTime(x, c.currentTime, t);
    z('dach', 0.1 * (p.dach || 0)); z('trommel', 0.42 * (p.dach || 0)); z('hagel', 0.4 * (p.hagel || 0)); z('wand', 0.3 * (p.wand || 0) ** 2, 0.25); g.wand.b.frequency.setTargetAtTime(240 + 2600 * (p.wand || 0) ** 2, c.currentTime, 0.25);
  });
}
// Stimmengewirr 0..1 (js/park/jahreszeit/klang.js): Viele reden, keiner ist zu verstehen. Wer nicht nachlegt, wird nach anderthalb Sekunden leise
let wirr = null; // { c, v }
function stimmen(x) {
  const p = enabled ? Math.max(0, Math.min(1, +x || 0)) : 0; if (p < 0.02 && !wirr) return;
  withCtx(c => {
    if (wirr?.c !== c) {
      const r = 16_000, n = r * 6, b = c.createBuffer(1, n, r), d = b.getChannelData(0), s = c.createBufferSource(), lp = c.createBiquadFilter(), v = c.createGain();
      for (let q = 0; q < 110; q++) { // Silben: Grundton zwischen Mann und Kind, zwei Formanten darüber, die Stimme hebt oder senkt sich
        const ab = Math.floor(Math.random() * n), l = Math.floor(r * (0.09 + Math.random() * 0.16)), f = 105 * 2 ** (Math.random() * 1.5), a = Math.round((350 + Math.random() * 450) / f) || 1, z = Math.round((1000 + Math.random() * 900) / f), g = 0.3 + 0.7 * Math.random(), k = (Math.random() - 0.5) * 0.3;
        for (let i = 0; i < l; i++) { const w = 6.283 * f * (i + k * i * i / l) / r; d[(ab + i) % n] += 0.16 * g * Math.sin(Math.PI * i / l) ** 2 * (0.5 * Math.sin(w) + 0.7 * Math.sin(w * a) + 0.3 * Math.sin(w * z)); }
      }
      s.buffer = b; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 2200; v.gain.value = 0; s.connect(lp).connect(v).connect(out(c)); s.start(); wirr = { c, v };
    }
    const G = wirr.v.gain, t = c.currentTime; G.cancelScheduledValues(t); G.setTargetAtTime(0.22 * p, t, 0.4); if (p) G.setTargetAtTime(0, t + 1.6, 0.5);
  });
}
// >>> ibiza:welt  Geräuschkulisse eines Ortes (Daten aus den Paketen, docs/ibiza-welt.md): Rauschen in Schleife (Meer, Stimmen, Küche)
// und eine kleine Tonfolge in Schleife (Musik). kulisse(null) = Stille. Alles läuft durch die Klangfarbe (out), also dumpf im Kater.
//   { rauschen: { laut: 0..1, tief: Hz (Tiefpass), hoch: Hz (Hochpass), welle: Hz (schwillt an und ab) },
//     musik: { bpm, noten: [MIDI-Nummer | 0 = Pause | [mehrere]], form: 'square' | 'triangle' | 'sine' | 'sawtooth', laut: 0..1, oktave } }
let kul = null; // { key, c, src, v, lfo, timer }
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function kulisseAus() {
  const k = kul; kul = null;
  if (!k) return;
  clearInterval(k.timer);
  try { k.v?.gain.setTargetAtTime(0, k.c.currentTime, 0.4); } catch { /* egal */ }
  setTimeout(() => { try { k.src?.stop(); k.lfo?.stop(); } catch { /* egal */ } }, 2500);
}
function kulisse(p) {
  const key = p && enabled ? JSON.stringify(p) : '';
  if (kul?.key === key) return;
  kulisseAus();
  if (!key) return;
  kul = { key, c: null, src: null, v: null, lfo: null, timer: 0 };
  const mein = kul, R = p.rauschen, M = p.musik;
  if (M?.noten?.length) { // die Tonfolge läuft über den Zeitgeber, jeder Ton durch tone() (also nur, solange der Ton an und frei ist)
    let i = 0;
    const schritt = 60 / Math.max(30, Math.min(300, M.bpm || 110));
    mein.timer = setInterval(() => {
      const n = M.noten[i++ % M.noten.length];
      for (const m of Array.isArray(n) ? n : [n]) if (m > 0) tone({ f: hz(m + 12 * (M.oktave || 0)), type: M.form || 'triangle', t: schritt * 0.9, g: 0.07 * Math.min(1, M.laut ?? 0.5) });
    }, schritt * 1000);
  }
  if (R) withCtx(c => {
    if (kul !== mein) return;
    const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), v = c.createGain(), laut = 0.09 * Math.min(1, R.laut ?? 0.5);
    src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = R.hoch || 150; lp.type = 'lowpass'; lp.frequency.value = R.tief || 1800; v.gain.value = 0;
    src.connect(hp).connect(lp).connect(v).connect(out(c)); src.start();
    v.gain.setTargetAtTime(laut, c.currentTime, 0.8);
    if (R.welle) { const lfo = c.createOscillator(), tiefe = c.createGain(); lfo.frequency.value = R.welle; tiefe.gain.value = laut * 0.7; lfo.connect(tiefe).connect(v.gain); lfo.start(); mein.lfo = lfo; }
    Object.assign(mein, { c, src, v });
  });
}
// Ton aus Daten: Name aus SFX oder { f, f2, type, t, g } bzw. eine Folge davon (im Abstand ihrer Dauer)
function ton(x) {
  if (typeof x === 'string') return SFX[x]?.();
  if (x?.donner) return donner(x.donner);
  if (x && 'klima' in x) return klima(x.klima);
  if (x && 'stimmen' in x) return stimmen(x.stimmen);
  let delay = 0;
  for (const o of Array.isArray(x) ? x : [x]) { if (o?.f > 0) tone({ g: 0.2, ...o, delay }); delay += (o?.t || 0.08) + 0.02; }
}
// <<<
export const sfx = {
  rain(level) { try { rain(level); } catch { /* kein Audio */ } },
  klang(k) { try { klang(k); } catch { /* kein Audio */ } }, // ibiza:welt
  kulisse(p) { try { kulisse(p); } catch { /* kein Audio */ } }, // ibiza:welt
  ton(x) { if (enabled) try { ton(x); } catch { /* kein Audio */ } }, // ibiza:welt
  thunder(power) { if (enabled) try { thunder(power); } catch { /* kein Audio */ } },
  play(name) { if (enabled) try { SFX[name]?.(); if (festive && name in BELL_ON) bells(2, BELL_ON[name]); } catch { /* kein Audio */ } },
  setFestive(b) { festive = !!b; },
  bang(power) { if (enabled) try { bang(power); } catch { /* kein Audio */ } }, // v19: Knall mit Stärke // v18: Glöckchen auf den vorhandenen Tönen, solange das Event läuft
  setEnabled(b) { enabled = !!b; if (!b) { klima(null); stimmen(0); } },
  enabled: () => enabled, // v13: Ton der Videoszene folgt der Sound-Einstellung
  // Touch: pointerdown zählt im Browser noch nicht als Geste (userActivation), erst pointerup; Safari < 16.4 kennt es nicht
  unlock() { touched ||= globalThis.navigator?.userActivation?.hasBeenActive ?? true; try { ac(); } catch { /* kein Audio */ } },
};
export function haptic(pattern) { if (hapticsOn && touched) try { globalThis.navigator?.vibrate?.(pattern); } catch { /* egal */ } }
export function setHapticsEnabled(b) { hapticsOn = !!b; }

// Gesten schalten den AudioContext frei bzw. wecken ihn wieder (Autoplay-Regeln; iOS nimmt nicht jede Geste)
for (const t of ['pointerdown', 'pointerup', 'keydown']) globalThis.addEventListener?.(t, sfx.unlock, { capture: true, passive: true });
