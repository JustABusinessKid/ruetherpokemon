// Park-Welt: das Wetter im Februar. Rein aus Tagesnummer, Uhr und rnd(): Beide Spieler und jeder Neustart haben dasselbe. Jede Woche (sieben Urlaubstage) hat einen Gewittertag, drei schöne
// Tage, dazu Regen und Schnee; gemischt wird je Woche. WELT.wetter(real, uhr) → { phase, rain, level: 0, dark, sun, storm, mehr } (js/ibiza/uhr.js wetter), mehr steht danach in L.wetter:
//   schnee: true, solange es schneit (auch als Bedingung wetter: 'schnee'; schoen bleibt wahr) · faellt 0..1: so dicht · decke 0..1: so viel liegt (Bild: ./bild/lagen.js)
//   frost: true am Frostmorgen · nebel 0..1 · naesse 0..1: so nass ist das Pflaster (Bild: ./bild/lagen.js) · gewitterKm: so weit weg blitzt es (null = gar nicht) · boe: Windkraft im Gewitter · name: Wort in der Anzeige
import { rnd, hashStr } from '../ibiza/kern.js';
import { uhr, festWetter, himmelIm, imPlan, blitze } from '../ibiza/uhr.js';

const H = hashStr('park-wetter'), klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rampe = (m, a, b) => klemm((m - a) / (b - a)), W = (tag, i) => rnd(tag, H, i);
export const FEST = ['schnee', 'frost', 'gewitter']; // zusätzlich zu den Lagen aus uhr.js von Hand zu stellen (Vorschau, Tests)

// ---------- Was für ein Tag ist heute? ----------
const wochen = new Map();
export function tagesart(tag) { // 'sonne' | 'regen' | 'schnee' | 'gewitter'
  const w = Math.floor(tag / 7);
  if (!wochen.has(w)) { const l = ['gewitter', 'sonne', 'sonne', 'sonne', 'regen', 'schnee', W(w, 1) < 0.5 ? 'regen' : 'schnee']; if (wochen.size > 20) wochen.clear(); wochen.set(w, l.map((a, i) => [W(w, 10 + i), a]).sort((a, b) => a[0] - b[0]).map(q => q[1])); }
  return wochen.get(w)[tag - 7 * w];
}
// Gewitter: Beginn des Aufzugs zwischen 13 und 19 Uhr, jedes dritte schon in der Dämmerung
export const gewitterZeiten = tag => (tagesart(tag) === 'gewitter' ? [{ von: Math.round(780 + W(tag, 2) * 360) }] : []);
// Schauer eines Regentags: [{ von, bis, kraft }], höchstens drei
export const schauer = (tag, n = 1 + Math.floor(W(tag, 3) * 3)) => (tagesart(tag) !== 'regen' ? [] : Array.from({ length: n }, (_, i) => { const feld = 780 / n, dauer = 60 + W(tag, 20 + i) * 80, von = Math.round(480 + feld * i + W(tag, 30 + i) * (feld - dauer - 20)); return { von, bis: von + dauer, kraft: 0.4 + 0.45 * W(tag, 40 + i) }; }));
export const schneefall = tag => (tagesart(tag) === 'schnee' ? { von: 350 + W(tag, 4) * 260, dauer: 300 + W(tag, 5) * 220 } : null);
export const frostmorgen = tag => tagesart(tag) === 'sonne' && (W(tag, 6) < 0.5 || tagesart(tag - 1) === 'schnee');

const nebelAm = (tag, m) => (frostmorgen(tag) ? 1 - rampe(m, 520, 640) : 0) + (frostmorgen(tag + 1) ? rampe(m, 1580, 1720) : 0); // er steigt in der Nacht davor auf
function deckeAm(tag, m) {
  const F = schneefall(tag), alt = schneefall(tag - 1) ? 1 : 0, reif = 0.42 * ((frostmorgen(tag) ? 1 - rampe(m, 570, 680) : 0) + (frostmorgen(tag + 1) ? rampe(m, 1600, 1730) : 0));
  if (F) return Math.max(alt, rampe(m, F.von + 20, F.von + 170));
  return Math.max(reif, alt * (1 - (tagesart(tag) === 'sonne' ? rampe(m, 660, 960) : rampe(m, 450, 640))));
}

// Nasses Pflaster: Es wird in einer Viertelstunde nass, bleibt es nach dem Schauer noch eine Weile und trocknet in gut einer Stunde
const naessePlan = (von, bis, kraft = 1) => m => kraft * rampe(m, von, von + 15) * (1 - rampe(m, bis + 10, bis + 80));
const naesseAm = (tag, m) => Math.max(0, ...schauer(tag).map(s => naessePlan(s.von, s.bis, Math.min(1, 0.45 + s.kraft * 0.7))(m)), ...gewitterZeiten(tag).map(({ von }) => naessePlan(von + 15, von + 84)(m)));

// ---------- Blitzortung ----------
// Kilometer bis zum Gewitter, solange es blitzt: vor dem ersten und nach dem letzten Blitz null. Bahnen und Zentrale rechnen beide damit (Regel: unter 20 Kilometern stehen die Bahnen im Freien)
const entfernung = ({ akt, q }) => (akt === 'aufzug' ? 26 - 17 * q : akt === 'front' ? 9 - 7 * q : akt === 'hoch' ? 1 : akt === 'abzug' ? 2 + 14 * q : 16 + 24 * q);
const ortung = G => { const B = G ? blitze(G) : []; return B.length && G.t >= B[0].t && G.t <= B.at(-1).t ? entfernung(G) : null; };

// ---------- Wetter in diesem Augenblick ----------
const KLAR = { phase: 'clear', rain: 0, level: 0, dark: 0, sun: 0, storm: 0, ohneRegen: true }; // ohneRegen: Strähnen und Wolkenschatten sind eigene Flächen (./bild/wetter.js)
const NAMEN = [['faellt', 0.15, 'Schneefall'], ['nebel', 0.35, 'Frostnebel'], ['decke', 0.6, 'Schnee']];
function lage(w, m) { // Kennung für die Lage: ändert sich nur, wenn sich etwas ändert, das man merkt (js/ibiza/uhr.js sig)
  const name = w.rain > 0.15 || w.phase === 'build' ? null : NAMEN.find(([k, ab]) => (m[k] || 0) > ab)?.[2];
  return { ...KLAR, ...w, mehr: { faellt: 0, decke: 0, nebel: 0, naesse: 0, gewitterKm: null, ...m, schnee: (m.faellt || 0) > 0.15, frost: (m.nebel || 0) > 0.35, ...(name && { name }), key: `${(m.faellt || 0) > 0.15 ? 's' : ''}${(m.decke || 0) > 0.6 ? 'w' : ''}${(m.nebel || 0) > 0.35 ? 'o' : ''}` } };
}
const VON_HAND = {
  schoen: () => lage({}, {}), nachflut: () => lage({}, {}), regen: () => lage({ phase: 'pour', rain: 0.9, dark: 0.62 }, { naesse: 1 }), aufzug: () => lage({ phase: 'build', rain: 0.1, dark: 0.5 }, {}),
  schnee: () => lage({ dark: 0.28 }, { faellt: 1, decke: 1 }), frost: () => lage({ dark: 0.08 }, { nebel: 1, decke: 0.42 }), gewitter: () => lage({ phase: 'pour', rain: 1, dark: 0.9, storm: 1 }, { gewitterKm: 1, boe: 0.86, naesse: 1 }),
};
VON_HAND.flut = VON_HAND.regen; // Hochwasser gibt es hier nicht
let bestellt = null; // Planspiel im Leitstand: { tag, name } gilt bis zum Ende dieses Urlaubstags, danach wieder der Plan. Der Merker steht im Spielstand (leitstand/index.js)
export const bestelle = (tag, name) => { bestellt = VON_HAND[name] ? { tag, name } : null; };
export function wetter(real, u = uhr(real)) {
  const fest = festWetter() || (bestellt?.tag === u.tag && bestellt.name); if (fest) { const w = VON_HAND[fest](); w.mehr.vonHand = true; return w; }
  const { tag, min: m } = u, decke = deckeAm(tag, m), nebel = nebelAm(tag, m), naesse = naesseAm(tag, m), art = tagesart(tag);
  if (art === 'gewitter') {
    const h = himmelIm(tag, m), G = h && imPlan(tag, m), km = ortung(G);
    if (h?.phase) return lage({ phase: h.phase, rain: h.rain, storm: h.storm, dark: G.akt === 'aufzug' ? 0.9 * G.q : G.akt === 'abzug' ? 0.9 - 0.4 * G.q : 0.9 }, { decke, naesse, boe: h.boe, gewitterKm: km });
    if (h) return lage({ dark: 0.5 * (1 - rampe(G.q, 0, 0.3)), sun: rampe(G.q, 0.06, 0.16) * (1 - rampe(G.q, 0.45, 0.7)) * rampe(1050 - m, 0, 40) }, { decke, nebel, naesse, boe: h.boe, gewitterKm: km });
    return lage({}, { decke, nebel, naesse });
  }
  if (art === 'schnee') {
    const F = schneefall(tag), k = rampe(m, F.von, F.von + 45) * (1 - rampe(m, F.von + F.dauer - 45, F.von + F.dauer)), dicht = k * (0.78 + 0.22 * Math.sin(m / 23 + tag)); // Schauer: mal dichter, mal lichter
    return lage({ dark: 0.28 * Math.max(k, 0.6 * rampe(m, F.von - 60, F.von) * (1 - rampe(m, F.von + F.dauer, F.von + F.dauer + 80))) }, { faellt: dicht, decke, nebel });
  }
  if (art === 'regen') {
    const S = schauer(tag).findLast(s => m >= s.von - 12 && m < s.bis + 45), grau = 0.32 * rampe(m, 400, 470) * (1 - rampe(m, 1290, 1380));
    if (!S) return lage({ dark: grau }, { decke, nebel, naesse });
    const k = rampe(m, S.von, S.von + 14) * (1 - rampe(m, S.bis - 14, S.bis)), rain = m < S.von ? 0.12 * rampe(m, S.von - 6, S.von) : S.kraft * k, wolken = rampe(m, S.von - 12, S.von) * (1 - rampe(m, S.bis - 14, S.bis + 15));
    return lage({ phase: m < S.von ? 'build' : k > 0 ? 'pour' : 'clear', rain, dark: grau + (0.62 - grau) * wolken, sun: m > S.bis && m < 1010 ? rampe(m, S.bis, S.bis + 8) * (1 - rampe(m, S.bis + 25, S.bis + 45)) : 0 }, { decke, nebel, naesse });
  }
  return lage({ dark: 0.08 * nebel }, { decke, nebel });
}
