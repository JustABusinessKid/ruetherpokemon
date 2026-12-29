// Park-Welt, Paket „bekannte“: Die Schicht führt Moshes Käufer (wohin sie gehören, sagt fuehrung.js platzVon) zu Fuß durch den Park, bei einer Führung im Gänsemarsch hinter der Gruppe her,
// und malt Maitas Stuhlreihe. Alle anderen haben einen Tagesplan, auch für Besuch und Verabredung (stille Ereignisse, zeichen.js). Die Käufer benutzen fig.lokal des Figurenbaus: gezeichnet, beschriftet und antippbar wie jede Figur.
import * as F from '../../ibiza/figuren.js';
import { Z, FIGUREN, UNTERWEGS, platzVon } from './fuehrung.js';
import { MA, REIHE, trocken } from './kraemers.js';
import { war } from './hilfe.js';

const ABSTAND = 0.95, IDS = FIGUREN.map(f => f.id), platzFrei = war(MA, 'platz');
const SPRUNG = 10; // Parkminuten zwischen zwei Takten: Wer geschlafen oder gewartet hat, trifft sie dort, wo sie inzwischen sind
let spur = [], spurKarte = null, redeAb = 0, uhr = null;
const wo = new Map();   // Käufer → { karte, x, y }: Nach einem Gespräch vergisst der Figurenbau, wo er stand
const gang = new Map(); // Käufer → { ziel, legs }: wohin er gerade geht und was vom Weg noch vor ihm liegt

const setze = (fig, q, e) => { F.setze(fig, q.karte, q.x, q.y, e); wo.set(fig.def.id, { karte: q.karte, x: q.x, y: q.y }); };
const weg = fig => { if (fig.lokal) fig.lokal = fig.q = fig.c = null; wo.delete(fig.def.id); gang.delete(fig.def.id); };
const nah = (c, p) => !!c.u && p.karte === c.karte && Math.hypot(p.x - c.u.x, p.y - c.u.y) < 14;

// Ein Käufer geht dorthin, wo er jetzt hingehört, auch durch Türen; gesprungen = es ist viel Zeit vergangen
function schicke(c, z, fig, gesprungen) {
  const id = fig.def.id, soll = platzVon(z, id, c.L), da = wo.get(id);
  if (!soll) { if (da && (gesprungen || !nah(c, da))) weg(fig); return; } // er fährt erst weg, wenn keiner mehr hinsieht
  const ziel = { karte: 'park', x: soll.at[0] + 0.5, y: soll.at[1] + 0.5 }, e = { ort: soll.ort, tut: soll.tut }, key = `${soll.at} ${soll.tut}`;
  if (gesprungen || !da) { gang.set(id, { ziel: key, legs: [] }); return setze(fig, ziel, e); }
  let g = gang.get(id);
  if (g?.ziel !== key) { gang.set(id, g = { ziel: key, legs: F.reiseweg(c.W, da, ziel) }); setze(fig, da, e); }
  else if (!fig.lokal) { g.legs = F.reiseweg(c.W, da, ziel); setze(fig, da, e); } // das Gespräch ist zu Ende: weiter
  if (fig.lokal.leg && c.L.ms < fig.lokal.start + fig.lokal.leg.ms) return;
  const l = g.legs.shift(); if (!l) return;
  setze(fig, { karte: l.karte, x: l.x0 + 0.5, y: l.y0 + 0.5 }, e); F.hole(c.W, fig, c.L, l.x1 + 0.5, l.y1 + 0.5);
}

// Die Spur des Anführers: Punkte mit Weg dazwischen; der n-te Käufer steht ABSTAND · n dahinter, hinter den eigenen Leuten
function marsch(c, dt, z, figs) {
  const u = c.v.st.units.find(q => q.id === z.fuehrt); if (!u) return; // der Anführer ist nicht auf dieser Karte: Sie stehen, wo sie standen
  const l = spur[0], d = l ? Math.hypot(u.x - l.x, u.y - l.y) : 0;
  if (spurKarte !== c.karte || !l || d > 3) { spurKarte = c.karte; spur = [{ x: u.x, y: u.y, s: 0 }]; } // Tür, Fahrt oder versetzt: Sie kommen gleich hinterher
  else if (d > 0.12) { spur.unshift({ x: u.x, y: u.y, s: l.s + d }); if (spur.length > 160) spur.pop(); }
  const s0 = spur[0].s + Math.min(0.12, Math.hypot(u.x - spur[0].x, u.y - spur[0].y)), vorn = c.v.st.units.length * 0.8;
  figs.forEach((fig, n) => {
    if (fig.lokal?.zu) return; // man spricht gerade mit ihm
    const ziel = s0 - vorn - n * ABSTAND, i = spur.findIndex(q => q.s <= ziel), a = i < 0 ? spur.at(-1) : spur[i], b = i > 0 ? spur[i - 1] : a, t = b.s > a.s ? Math.min(1, Math.max(0, (ziel - a.s) / (b.s - a.s))) : 0;
    const zx = a.x + (b.x - a.x) * t, zy = a.y + (b.y - a.y) * t, alt = wo.get(fig.def.id), hier = alt?.karte === c.karte ? alt : { x: zx, y: zy }, fehlt = Math.hypot(zx - hier.x, zy - hier.y);
    const f = fehlt > 12 ? 1 : Math.min(1, dt / 1000 * Math.max(5, 2.5 * fehlt) / (fehlt || 1)), x = hier.x + (zx - hier.x) * f, y = hier.y + (zy - hier.y) * f, geht = fehlt * f > 0.004; // sie holen auf, statt zu springen
    if (!fig.lokal || fig.lokal.leg || fig.lokal.p.karte !== c.karte) F.setze(fig, c.karte, x, y, { ort: c.karte, tut: 'läuft euch hinterher' });
    Object.assign(fig.lokal.p, { x, y, haltung: geht ? 'geht' : 'steht', geht, ...(geht && { dx: zx - hier.x, dy: zy - hier.y }) }); wo.set(fig.def.id, { karte: c.karte, x, y });
  });
  if (c.echt > redeAb && figs.length && figs[0].lokal?.p.karte === c.karte) { redeAb = c.echt + 9000; const l2 = UNTERWEGS[c.karte === 'park-gaenge' ? 'unten' : 'oben'][z.stimmung >= 45 ? 0 : 1], i = Math.floor(c.echt / 9000), p = figs[i % figs.length].lokal.p; c.blase({ x: p.x, y: p.y }, l2[i % l2.length]); }
}

// Wie viele Stühle stehen: Maita stellt alle vier Minuten einen hin, nach der Show kommt jede Minute einer weg, die Taschenstühle zuerst
export const stuehle = k => { const m = k.l.min; if (!trocken(k) || m < REIHE.ab || m > REIHE.bis + 8) return 0; const alle = k.s.merk[MA]?.taschen > 0 ? 8 : 6; return Math.max(0, Math.min(alle, Math.floor((m - REIHE.ab) / 4) + 1, alle - Math.max(0, Math.floor(m - REIHE.bis)))); };

export const schicht = {
  id: 'bekannte',
  // Maitas Reihe: auf den letzten Stühlen liegen Taschen; einer davon wird frei, wenn sie jemandem Platz macht
  boden(g, c) {
    const k = { s: c.s, l: c.L }, n = c.karte === 'park' ? stuehle(k) : 0, T = c.TILE; if (!n) return;
    if (c.L.min < REIHE.ab + 30 && c.W) { const p = F.stand(c.W, F.figur(c.W, MA), c.L); if (p?.karte !== 'park' || Math.abs(p.x - REIHE.x) > 12) return; } // sie ist noch nicht da: Dann steht auch kein Stuhl da
    for (let i = 0; i < n; i++) { const x = (REIHE.x + i + 0.5) * T, y = (REIHE.y + 0.5) * T; F.maleDing(g, 'stuhl', '#F4F1E4', x, y - 4, 3.2); if (i > 3 && c.L.min >= 1055 && !(i === 4 && platzFrei(k))) F.maleDing(g, i % 2 ? 'koffer' : 'tasche', i % 2 ? '#8A5D36' : '#C2456E', x, y - 10, 2.2); }
    F.maleDing(g, 'schild', '#F2C94C', (REIHE.x - 0.4) * T, (REIHE.y + 0.5) * T - 8, 2.6);
  },
  takt(c, dt = 0) {
    if (!c.W) return;
    const z = Z({ s: c.s }), gesprungen = !uhr || uhr.W !== c.W || uhr.s !== c.s || uhr.tag !== c.L.tag || Math.abs(c.L.min - uhr.min) > SPRUNG; uhr = { W: c.W, s: c.s, tag: c.L.tag, min: c.L.min };
    if (gesprungen) wo.clear();
    const figs = IDS.map(id => F.figur(c.W, id)).filter(Boolean), laufen = z.phase === 'laeuft' ? z.wer.map(id => figs.find(f => f.def.id === id)).filter(Boolean) : [];
    for (const fig of figs) { const p = fig.lokal && F.stand(c.W, fig, c.L); if (p) wo.set(fig.def.id, { karte: p.karte, x: p.x, y: p.y }); }
    if (laufen.length) marsch(c, dt, z, laufen); else spur = [];
    for (const fig of figs) if (!laufen.includes(fig) && !fig.lokal?.zu) schicke(c, z, fig, gesprungen);
  },
};
