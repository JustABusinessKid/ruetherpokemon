// Park-Welt, Paket „bekannte“: Die Schicht stellt hin, wen kein fester Tagesplan führt: Moshes Käufer (bei ihm, vor dem Felsen, im Gänsemarsch hinter der Gruppe, am Informationspunkt)
// und Christian am Familientisch, wenn ihm einer Bescheid gesagt hat. Sie benutzt fig.lokal des Figurenbaus: gezeichnet, beschriftet und antippbar wie jede Figur.
import * as F from '../../ibiza/figuren.js';
import { Z, FIGUREN, UNTERWEGS, INFO, KASSE, TREFF, klagt } from './fuehrung.js';
import { CH, PLATZ, TISCH } from './ruethers.js';
import { war } from './hilfe.js';
import { stellen } from '../../ibiza/kern.js';

const KAUFT = [[267.3, 363.9], [268.4, 363.4], [269.5, 363.9], [270.6, 363.4]], FELSEN = [[287.6, 191.4], [286.4, 192.4], [285.2, 191.3], [288.3, 190.4]], INFO_PL = [[335.6, 193.4], [336.7, 193.7]]; // Felder
const ABSTAND = 0.95, IDS = FIGUREN.map(f => f.id), beschied = war(CH, 'bescheid');
let spur = [], spurKarte = null, redeAb = 0;

const stell = (fig, karte, [x, y], e, dx = 1) => { const p = fig.lokal?.p; if (p?.bekannte && p.karte === karte && p.x === x && p.y === y && !fig.lokal.leg) return; F.setze(fig, karte, x, y, e); Object.assign(fig.lokal.p, { bekannte: true, dx }); };
const frei = fig => { if (fig.lokal?.p.bekannte) fig.lokal = fig.q = fig.c = null; };

// Die Spur des Anführers: Punkte mit Weg dazwischen; der n-te Käufer steht ABSTAND · n dahinter, hinter den eigenen Leuten
function marsch(c, z, figs) {
  const u = c.v.st.units.find(q => q.id === z.fuehrt); if (!u) return; // der Anführer ist nicht auf dieser Karte: Sie stehen, wo sie standen
  const l = spur[0], d = l ? Math.hypot(u.x - l.x, u.y - l.y) : 0;
  if (spurKarte !== c.karte || !l || d > 3) { spurKarte = c.karte; spur = [{ x: u.x, y: u.y, s: 0 }]; } // Tür, Fahrt oder versetzt: Sie kommen gleich hinterher
  else if (d > 0.12) { spur.unshift({ x: u.x, y: u.y, s: l.s + d }); if (spur.length > 160) spur.pop(); }
  const s0 = spur[0].s + Math.min(0.12, Math.hypot(u.x - spur[0].x, u.y - spur[0].y)), vorn = c.v.st.units.length * 0.8;
  figs.forEach((fig, n) => {
    const ziel = s0 - vorn - n * ABSTAND, i = spur.findIndex(q => q.s <= ziel), a = i < 0 ? spur.at(-1) : spur[i], b = i > 0 ? spur[i - 1] : a, t = b.s > a.s ? Math.min(1, Math.max(0, (ziel - a.s) / (b.s - a.s))) : 0;
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, p = fig.lokal?.p, alt = p?.bekannte && p.karte === c.karte ? p : null, weg = alt ? Math.hypot(x - alt.x, y - alt.y) : 0;
    if (fig.lokal?.zu) return; // man spricht gerade mit ihm
    if (!alt) F.setze(fig, c.karte, x, y, { ort: c.karte, tut: 'läuft euch hinterher' });
    Object.assign(fig.lokal.p, { bekannte: true, x, y, haltung: weg > 0.004 ? 'geht' : 'steht', geht: weg > 0.004, ...(alt && weg > 0.004 && { dx: x - alt.x, dy: y - alt.y }) });
  });
  if (c.echt > redeAb && figs.length) { redeAb = c.echt + 9000; const l2 = UNTERWEGS[z.stimmung >= 45 ? 0 : 1], i = Math.floor(c.echt / 9000), p = figs[i % figs.length].lokal.p; c.blase({ x: p.x, y: p.y }, l2[i % l2.length]); }
}

export const schicht = {
  id: 'bekannte',
  takt(c) {
    if (!c.W) return;
    const k = { s: c.s, l: c.L }, z = Z(k), figs = z.wer.map(id => F.figur(c.W, id)).filter(Boolean);
    const reihe = (plaetze, ort, tut) => figs.forEach((f, i) => (plaetze[i] ? stell(f, 'park', plaetze[i], { ort, tut }, -1) : frei(f)));
    if (z.phase === 'laeuft') marsch(c, z, figs);
    else { spur = [];
      if (z.phase === 'kauft' && k.l.min >= 525) reihe(KAUFT, KASSE, 'steht bei Moshe an');
      else if (z.phase === 'wartet' || z.phase === 'kauft') z.phase === 'wartet' && reihe(FELSEN, TREFF, 'wartet vor einer Felswand auf die Führung');
      else if (klagt(k) && z.kommen.length) z.kommen.forEach((id, i) => { const f = F.figur(c.W, id); if (f) stell(f, 'park', INFO_PL[i], { ort: INFO, tut: 'beschwert sich am Informationspunkt' }); });
      else for (const id of IDS) { const f = F.figur(c.W, id), p = f?.lokal?.p; if (p?.bekannte && !(c.u && p.karte === c.karte && Math.hypot(p.x - c.u.x, p.y - c.u.y) < 14)) frei(f); } // sie gehen erst, wenn keiner mehr hinsieht
    }
    // Christian: um sechs am runden Tisch, wenn er Bescheid weiß; er geht los, während keiner zusieht
    const ch = F.figur(c.W, CH), p = ch?.lokal?.p, da = beschied(k) && k.l.min >= 1080 && k.l.min < 1165;
    if (da && !p && c.karte !== 'park-gaenge') { const s = stellen(TISCH.ort, 'sitz')[PLATZ[CH]]; stell(ch, TISCH.karte, s, { ort: TISCH.ort, tut: 'sitzt pünktlich am Tisch', als: { hand: 'krug' } }); ch.lokal.p.haltung = 'sitzt'; }
    else if (!da && p?.bekannte && c.karte !== TISCH.karte) frei(ch);
  },
};
