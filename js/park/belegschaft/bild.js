// Belegschaft: die Leute der Simulation als Figuren im Bild. Neunzig Figuren reichen: Wer nah genug ist, bekommt eine, geht mit ihr an seinen Platz, dreht seine Runde
// und gibt sie her, wenn er durch die Tür ist. Wo jemand steht, sagt stellen.js, wie er aussieht kleidung.js, was er sagt reden.js.
// Die Figuren haben keinen Tagesplan (weg: true). Diese Schicht stellt sie über figuren.js setze und hole; ein Gespräch hält sie an wie jede andere Figur (lokal.zu).
import { hashStr } from '../../ibiza/kern.js';
import * as F from '../../ibiza/figuren.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { park, personal, parkuhr } from '../simwelt.js';
import { aufstellung, stationBei, verstaerkt, zaehltZu } from './stellen.js';
import { anzug, nameVon } from './kleidung.js';
import { rede, nah, plausch } from './reden.js';
import { fehlt, bahn } from './stand.js';

export const POOL = 90, WER = new Map(); // Figur → Person, die sie gerade ist
const VOR = 'belegschaft-p', GROSS = new Set(['park', 'park-gaenge']), RAND = 6;
export const poolFiguren = Array.from({ length: POOL }, (_, i) => ({ id: `${VOR}${i}`, name: 'Personal', tags: ['personal'], nachts: true, pool: true, ohneMerk: true, look: { hut: '', brille: false }, tag: [{ von: '05:30', weg: true }], rede: rede(WER), nah: nah(WER), plausch: plausch(i) }));
export const person = k => WER.get(k.f?.id) ?? null;

// Wo jemand herkommt und hingeht: die Tür in die Servicegänge, sonst die Haustür; draußen die nächste Kulissentür, in den Gängen der Ausgang der Umkleiden
const KULISSEN = Object.values(ORTE).filter(o => o.map === 'park' && o.kind === 'kulissentuer').flatMap(o => o.spots.davor || o.spots.tuer);
const TUEREN = {}; for (const o of Object.values(ORTE)) if (!GROSS.has(o.map)) for (const p of [...(o.spots?.tuer || []), ...(o.spots?.kulissentuer || [])]) (TUEREN[o.map] ||= []).push(p);
const naechste = (l, x, y) => l.reduce((a, b) => (Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a));
export function tuer(karte, x, y) {
  if (karte === 'park-gaenge') return x > 345 && x < 372 && y > 372 && y < 388 ? [367.5, 374.5] : null;
  if (karte !== 'park') { const l = TUEREN[karte] || [], unten = l.filter(p => p[2] === 'park-gaenge'), raus = l.filter(p => p[2] === 'back'); return unten.length || raus.length || l.length ? naechste(unten.length ? unten : raus.length ? raus : l, x, y) : null; }
  const [a, b] = naechste(KULISSEN, x, y), d = Math.hypot(a - x, b - y); return d <= 14 ? [a, b] : [x + (a - x) / d * 14, y + (b - y) / d * 14];
}

let M = null;
const NUMMER = new WeakMap(), nummern = W => NUMMER.get(W) || NUMMER.set(W, new Map()).get(W); // wer welche Stelle hat, gilt über alle Karten: Sonst stünde derselbe in zwei Stockwerken
const neu = (W, karte) => ({ W, karte, an: new Map(), geher: [], frei: W.figs.filter(f => f.def.pool).reverse(), namhaft: W.figs.filter(f => !f.def.pool && (f.def.station || f.def.tags?.includes('personal'))), liste: [], vorher: null, alt: nummern(W), minute: -1, ab: 0 });
export const lage = () => M; // nur Tests
function frei(M, a) { if (a.fig.lokal) a.fig.lokal = null; a.fig.c = null; WER.delete(a.fig.def.id); M.frei.push(a.fig); }
export function geht() { if (M) { for (const a of [...M.an.values(), ...M.geher]) frei(M, a); M = null; } }

const TOILETTE = s => (s.her?.karte === 'park' ? hashStr(`${Math.round(s.her.x)}`) % 20 : null);
function zaehle(M, c, k) {
  const { W, L, karte } = c, u = parkuhr(k); M.vorher = M.liste.length ? new Set(M.liste.map(q => q.p.id)) : null;
  if (!u) { M.liste = []; return; }
  const v = GROSS.has(karte) ? { x0: c.view.x0 - 14, y0: c.view.y0 - 14, x1: c.view.x1 + 14, y1: c.view.y1 + 14 } : null;
  const je = new Map(), andere = m => je.get(m) || je.set(m, F.sichtbar(W, L, m, m === 'park' ? v : null, { n: 0 }).filter(o => !o.fig.def.pool).map(o => ({ x: o.p.x, y: o.p.y, luft: o.fig.def.luft || 0 }))).get(m), wir = (c.v?.st.units || []).filter(q => !q.path?.length), auf = (l, x, y, r = 0.65) => l.some(p => Math.hypot(p.x - x, p.y - y) < Math.max(r, p.luft || 0) /* luft an der Figur: So viel Platz hält das Personal um sie, damit der Tipp sie trifft */), da = new Map();
  for (const f of M.namhaft) { const p = F.stand(W, f, L, { n: 0 }), id = p && (f.def.station || stationBei(p.karte, p.x, p.y)); if (id && zaehltZu(id, f)) da.set(id, (da.get(id) || 0) + 1); }
  M.liste = aufstellung(karte, verstaerkt(personal(k), park(k)?.lies('sicherheit')?.alarmstufe), { N: W.N, uhr: u.tag * 1440 + u.minute, alt: M.alt, wc: TOILETTE(c.s), fehlt: id => fehlt(k, id), bahn: id => bahn(k, id),
    besetzt: (x, y, m, r) => auf(andere(m), x, y, r), gruppe: (x, y) => auf(wir, x, y), benannt: id => da.get(id) || 0 });
}
const kleidFuer = q => (['zieht sich um', 'kleider-ausgabe'].includes(q.rolle) ? 'zivil' : q.p.kleid), HAND = { 'kleider-ausgabe': 'handtuch', 'kleider-rueckgabe': 'handtuch', wartet: null };
const eintrag = q => ({ tut: q.tut, ort: q.ort || null, als: { ...anzug(kleidFuer(q), q.p.id, q.p.station.startsWith('stand-') ? 'verkauf' : q.rolle), ...(q.rolle in HAND && { hand: HAND[q.rolle] }) } });
const gleich = (a, b) => a.rolle === b.rolle && a.tut === b.tut && a.haltung === b.haltung && a.fest === b.fest;

function stelle(a, W, karte) { const q = a.q; F.setze(a.fig, karte, q.x, q.y, a.e); Object.assign(a.fig.lokal.p, { haltung: q.haltung, pi: q.fest ? 0 : -1, dx: hashStr(q.p.id) % 2 ? 1 : -1 }); a.da = 0; a.p = a.fig.lokal.p; }
function gehe(a, c, x, y) { const { W, L } = c, l = F.hole(W, a.fig, L, x, y); a.da = l ? L.ms + l.leg.ms : 1; }

/** Je Bild: nachsehen, wer da ist; je Parkminute neu fragen, wer wo hingehört */
export function takt(c) {
  const { W, L, karte, u, view, echt } = c; if (!W || !u) return;
  if (M?.W !== W || M.karte !== karte) { geht(); M = neu(W, karte); }
  const gross = GROSS.has(karte), minute = Math.floor(L.min + 0.5), jetzt = minute !== M.minute; // eine halbe Minute versetzt: Zur vollen rechnen schon der Park und die Gäste, alles in einem Bild war ein Aussetzer
  if (jetzt) { M.minute = minute; zaehle(M, c, c.kx()); }
  if (jetzt || (gross && echt >= M.ab)) { M.ab = echt + 400; verteile(M, c, jetzt); }
  for (const a of M.an.values()) {
    const l = a.fig.lokal;
    if (!l) { if (a.p && Math.hypot(a.p.x - a.q.x, a.p.y - a.q.y) > 0.6) { F.setze(a.fig, karte, a.p.x, a.p.y, a.e); gehe(a, c, a.q.x, a.q.y); } else stelle(a, W, karte); continue; } // das Gespräch ist vorbei: zurück an die Arbeit
    if (l.zu) { if (l.leg) { F.halte(W, a.fig, L, l.zu); a.da = 0; } a.p = a.fig.lokal.p; continue; } // wer angesprochen wird, bleibt stehen
    if (a.da && L.ms >= a.da) stelle(a, W, karte); else if (!l.leg) a.p = l.p;
  }
  if (M.geher.length) M.geher = M.geher.filter(a => { if (a.fig.lokal && L.ms < a.da) return true; frei(M, a); return false; });
}
function verteile(M, c, jetzt) {
  const { W, L, karte, u, view } = c, gross = GROSS.has(karte), imBild = (q, r) => q.x > view.x0 - r && q.x < view.x1 + r && q.y > view.y0 - r && q.y < view.y1 + r;
  let l = gross ? M.liste.filter(q => imBild(q, RAND)) : M.liste;
  if (l.length > POOL) l = [...l].sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y)).slice(0, POOL);
  const will = new Map(l.map(q => [q.p.id, q])), noch = jetzt ? new Set(M.liste.map(q => q.p.id)) : null;
  for (const [id, a] of M.an) {
    if (will.has(id) || a.fig.lokal?.zu) continue;
    const p = F.stand(W, a.fig, L), T = noch && !noch.has(id) && p && imBild(p, 0) ? tuer(karte, p.x, p.y) : null; M.an.delete(id);
    if (T) { gehe(a, c, T[0], T[1]); M.geher.push(a); } else frei(M, a); // Dienst vorbei oder Pause: zur Tür hinaus. Nur aus dem Bild: weg
  }
  for (const [id, q] of will) {
    let a = M.an.get(id);
    if (a) {
      const d = Math.hypot(a.q.x - q.x, a.q.y - q.y), weit = d > 0.6, anders = !gleich(a.q, q) || d > 0.05; a.q = q; // der nächste Stuhl steht nur 0,49 Felder weiter
      if (anders) { a.e = eintrag(q); if (a.fig.lokal) { a.fig.lokal.p.e = a.e; if (a.fig.lokal.ziel) a.fig.lokal.ziel.e = a.e; } }
      if (a.fig.lokal?.zu) continue;
      if (weit) { const p = F.stand(W, a.fig, L); if (p && Math.hypot(p.x - q.x, p.y - q.y) < 45) gehe(a, c, q.x, q.y); else stelle(a, W, karte); } else if (anders && !a.da) stelle(a, W, karte);
      continue;
    }
    const fig = M.frei.pop(); if (!fig) continue; // alle neunzig sind vergeben; wer schon da ist, bekommt trotzdem seinen neuen Platz
    a = { fig, q, e: eintrag(q), da: 0, p: null }; M.an.set(id, a); WER.set(fig.def.id, { ...q.p, rolle: q.rolle, tut: q.tut, ganz: nameVon(q.p.id) });
    fig.def.name = nameVon(q.p.id); fig.look = fig.vorrat = null;
    const T = jetzt && M.vorher && !M.vorher.has(id) && imBild(q, 0) ? tuer(karte, q.x, q.y) : null; // eben erst zum Dienst gekommen: durch die Tür herein
    if (T) { const f = F.naheFrei(W.N.G[karte], T[0], T[1]); F.setze(fig, karte, f[0] + 0.5, f[1] + 0.5, a.e); gehe(a, c, q.x, q.y); } else stelle(a, W, karte);
  }
  for (const [id, a] of M.an) { const w = WER.get(a.fig.def.id); if (w) { w.rolle = a.q.rolle; w.tut = a.q.tut; w.status = a.q.p.status; } }
}
export default { id: 'belegschaft', takt, geht };
