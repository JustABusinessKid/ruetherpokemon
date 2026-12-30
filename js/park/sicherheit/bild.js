// Paket sicherheit, Bildschicht: Fahrzeuge, Hubschrauber, Drohnen und alles, was bei einem Störfall herumliegt, raucht, spritzt und blinkt; dazu der Strom, wenn er nur an einzelnen Orten
// fehlt (den Ausfall im ganzen Park malt js/park/bild/licht.js). Wer wo steht, stellt buehne.js. prefers-reduced-motion: Blaulicht und Warnlampen leuchten ruhig, Rotoren stehen.
import { rnd } from '../../ibiza/kern.js';
import { lichtFuer } from '../../ibiza/licht.js';
import lichtSchicht, { FENSTERLOS } from '../bild/licht.js';
import { sanft } from '../bild/leben.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { licht as strom, imAmt } from '../simwelt.js';
import * as B from './buehne.js';
import { frageZu, faelle, fach, FELD } from './lage.js';
import { PARK } from '../daten.gen.js';
import { drohnen, takt as fliege } from './drohnen.js';
import { wand, maleWand } from './zentrale.js';

const T = 32, src = n => `art/park/sicherheit/${n}.png`, klemm = v => Math.max(0, Math.min(1, v)), R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const bild = (c, n) => { const im = c.v?.img?.(src(n)); if (!im) c.v?.loadImg?.(src(n)); return im || null; };
const imBild = (c, x, y, r = 5) => x > c.view.x0 - r && x < c.view.x1 + r && y > c.view.y0 - r && y < c.view.y1 + r;
const takt3 = (t, versatz = 0) => sanft() || Math.floor(t / 340 + versatz) % 2 === 0; // knapp drei Wechsel je Sekunde, mehr ist keinem zuzumuten

// ---------- Dinge ----------
function schatten(g, x, y, w) { g.fillStyle = 'rgba(16,20,30,.22)'; g.beginPath(); g.ellipse(x, y - 2, w / 2, Math.max(4, w / 9), 0, 0, 7); g.fill(); }
const GEMALT = {
  wasser(g, c, o, x, y) { // Pfütze entlang des Gangs, mit Glanz, der wandert
    const [rx, ry] = o.richtung ?? [1, 0], r = o.r * T; g.save(); g.translate(x, y); g.rotate(Math.atan2(ry, rx));
    for (const [k, f] of [[1, 'rgba(38,74,104,.40)'], [0.82, 'rgba(58,112,150,.42)'], [0.5, 'rgba(96,160,196,.30)']]) { g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 22; i++) { const w = i / 22 * 6.283, q = r * k * (0.86 + 0.16 * Math.sin(w * 3 + 1) + 0.07 * Math.sin(w * 7)); g[i ? 'lineTo' : 'moveTo'](Math.cos(w) * q * 1.25, Math.sin(w) * Math.min(q * 0.55, 44)); } g.fill(); }
    for (let i = 0; i < 7; i++) { const w = (rnd(i, 4) - 0.5) * 2 * r, b = 8 + 10 * rnd(i, 5), z = sanft() ? 0 : Math.sin(c.t / 700 + i * 2) * 5; g.fillStyle = 'rgba(226,244,255,.55)'; g.fillRect(Math.round(w + z), Math.round((rnd(i, 6) - 0.5) * Math.min(r * 0.8, 60)), Math.round(b), 2); }
    g.restore();
  },
  strahl(g, c, o, x, y) { for (let i = 0; i < 26; i++) { const p = ((sanft() ? 0 : c.t / 620) + i / 26) % 1, s = rnd(i, 7) - 0.5; R(g, i % 3 ? '#BFE6F7' : '#FFFFFF', x + s * 14 + s * p * 62, y - 26 + p * p * 74 - Math.sin(p * 3.1) * 12, 3, 3 + 5 * p); } R(g, '#6E7A88', x - 30, y - 34, 60, 9); R(g, '#39424E', x - 5, y - 36, 10, 13); },
  rauch(g, c, o, x, y) { const n = Math.round(12 + 10 * o.stark); for (let i = 0; i < n; i++) { const p = ((sanft() ? 0.3 : c.t / 5200) + i / n) % 1, r = (12 + 30 * p) * (0.7 + 0.3 * o.stark), a = 0.62 * Math.min(1, p * 5) * (1 - p) * Math.min(1, 0.5 + o.stark / 2), d = o.warm ? [58, 54, 56] : [128, 130, 136]; g.fillStyle = `rgba(${d.map(v => v + Math.round(40 * p)).join()},${a.toFixed(2)})`; g.beginPath(); g.arc(x + (rnd(i, 1) - 0.5) * 60 + Math.sin(i + p * 4) * 10 + p * 46, y - p * 170 * (0.6 + 0.4 * o.stark), r, 0, 7); g.fill(); } if (o.warm) { g.fillStyle = `rgba(255,140,50,${0.16 + (sanft() ? 0 : 0.05 * Math.sin(c.t / 190))})`; g.beginPath(); g.ellipse(x, y - 4, 40, 20, 0, 0, 7); g.fill(); } },
  frost(g, c, o, x, y) { for (let i = 0; i < 12 * o.stark; i++) { const p = ((sanft() ? 0.4 : c.t / 4200) + i / (12 * o.stark)) % 1; g.fillStyle = `rgba(232,246,255,${(0.34 * Math.min(1, p * 4) * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(x + (rnd(i, 8) - 0.5) * 50 + p * 22 * (rnd(i, 9) - 0.5), y - 8 + p * 26, 8 + 14 * p, 0, 7); g.fill(); } },
  tropfen(g, c, o, x, y) { const p = ((sanft() ? 0.95 : c.t / 1500) + o.i * 0.27) % 1; if (p < 0.8) R(g, '#CFEFFC', x, y - 90 + (p / 0.8) ** 2 * 100, 3, 6); else { g.strokeStyle = 'rgba(207,239,252,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 12, (p - 0.8) * 70, (p - 0.8) * 26, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(70,120,150,.35)'; g.beginPath(); g.ellipse(x, y + 12, 15, 6, 0, 0, 7); g.fill(); },
  rucksack(g, c, o, x, y) { schatten(g, x, y + 10, 30); R(g, '#1E2A22', x - 11, y - 18, 22, 28); R(g, '#C8503C', x - 9, y - 16, 18, 24); R(g, '#E0705A', x - 9, y - 16, 18, 5); R(g, '#8E3426', x - 6, y - 3, 12, 9); R(g, '#F2C94C', x - 1, y - 3, 3, 3); R(g, '#1E2A22', x - 4, y - 22, 8, 3); R(g, '#8E3426', x - 14, y - 10, 4, 14); if (takt3(c.t / 2, o.x)) { R(g, '#1E2A22', x - 4, y - 42, 8, 15); R(g, '#F2C94C', x - 2, y - 40, 4, 7); R(g, '#F2C94C', x - 2, y - 31, 4, 3); } },
  warnlicht(g, c, o, x, y) { const an = takt3(c.t, o.x); R(g, '#1E2A22', x - 6, y - 8, 12, 8); R(g, an ? '#FFC04A' : '#B8741E', x - 5, y - 19, 10, 11); R(g, an ? '#FFF1C4' : '#D8923A', x - 3, y - 17, 3, 5); },
};
const vorn = new Set(['rauch', 'strahl', 'frost', 'tropfen']); // Luft und Wasser liegen über den Leuten
function maleDing(g, c, o) {
  const x = o.x * T, y = o.y * T; if (GEMALT[o.form]) return GEMALT[o.form](g, c, o, x, y);
  const im = bild(c, o.form); if (!im) return; const wackelt = o.wackelt && !sanft() ? Math.round(Math.sin(c.t / 45)) : 0; if (!o.richtung) schatten(g, x, y + 12, im.width * 0.8);
  if (o.richtung) { const [rx, ry] = o.richtung, w = Math.atan2(ry, rx); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.abs(w) > Math.PI / 2 ? w + Math.PI : w); g.fillStyle = 'rgba(16,20,30,.28)'; g.fillRect(-im.width / 2 + 4, -im.height / 2 + 6, im.width, im.height); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore(); return; } // liegt flach am Boden, längs im Gang
  if (o.links) { g.save(); g.translate(Math.round(x), 0); g.scale(-1, 1); g.drawImage(im, Math.round(-im.width / 2), Math.round(y + 12 - im.height)); g.restore(); } else g.drawImage(im, Math.round(x - im.width / 2) + wackelt, Math.round(y + 12 - im.height));
  if (o.rauch) GEMALT.rauch(g, c, { stark: o.rauch }, x + im.width * 0.3, y - im.height * 0.7);
}

// ---------- Fahrzeuge ----------
export function maleWagen(g, c, o) {
  const im = bild(c, o.form), w = Math.atan2(o.wy, o.wx), x = o.px * T, y = o.py * T; if (!im) return;
  g.save(); g.translate(Math.round(x + 5), Math.round(y + 7)); g.rotate(w); g.fillStyle = 'rgba(16,20,30,.28)'; g.fillRect(-im.width / 2 + 3, -im.height / 2 + 4, im.width - 6, im.height - 8); g.restore();
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(w); if (o.wy !== 0 || o.wx < 0) g.imageSmoothingEnabled = true; g.drawImage(im, -im.width / 2, -im.height / 2);
  if (o.blau) { const an = takt3(c.t), l = im.width * 0.24; for (const [q, s] of [[an, -1], [!an || sanft(), 1]]) { g.fillStyle = q ? '#8FC4FF' : '#1E49A8'; g.fillRect(l - 6, s * im.height * 0.2 - 5, 12, 10); if (q) { g.fillStyle = '#FFFFFF'; g.fillRect(l - 2, s * im.height * 0.2 - 2, 4, 4); } } }
  g.restore();
  if (o.nass && !sanft()) for (let i = 0; i < 8; i++) R(g, '#CFEFFC', x + (rnd(i, 2) - 0.5) * 90, y + 18 - ((c.t / 400 + i / 8) % 1) * 22, 3, 3);
}
const HEBT = 1.7; // Parkminuten für An- und Abflug
/** Wo der Hubschrauber ist: hoch 1 (am Horizont) bis 0 (am Boden), dx und dy in Feldern vom Landeplatz. null: noch nicht da oder schon fort. */
export function flug(o, um) {
  const k = um < o.landung ? (o.landung - um) / HEBT : um > o.ab ? (um - o.ab) / HEBT : 0; if (k >= 1) return null;
  const e = k * k * (3 - 2 * k), weit = um < o.landung ? [34, -30] : [38, -20]; return { hoch: Math.min(1, e * 1.6), dx: weit[0] * k * k, dy: weit[1] * k * k, dreht: um < o.landung ? 2.42 : -0.5 };
}
function maleHeli(g, c, o, um, unten) {
  const q = flug(o, um), im = bild(c, 'heli'), ro = bild(c, 'rotor'); if (!q || !im) return;
  const x = (o.x + q.dx) * T, y = (o.y + q.dy) * T, gr = 1 + 0.45 * q.hoch, tief = q.hoch * 150;
  if (unten) { // Schatten und aufgewirbelter Staub, dort wo er landet
    g.save(); g.translate(x - tief * 0.6, y + tief); g.rotate(q.dreht); g.fillStyle = `rgba(16,20,30,${(0.34 - 0.18 * q.hoch).toFixed(2)})`; g.beginPath(); g.ellipse(10, 0, 88, 30, 0, 0, 7); g.fill(); g.fillRect(-118, -5, 120, 10); g.restore();
    if (q.hoch < 0.5 && !sanft()) for (let i = 0; i < 16; i++) { const p = (c.t / 900 + i / 16) % 1, w = i * 2.4; g.fillStyle = `rgba(236,230,214,${(0.5 * (1 - p) * (1 - 2 * q.hoch)).toFixed(2)})`; g.beginPath(); g.arc(o.x * T + Math.cos(w) * (60 + 130 * p), o.y * T + Math.sin(w) * (40 + 90 * p), 5 + 9 * p, 0, 7); g.fill(); }
    return;
  }
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(gr, gr); g.rotate(q.dreht); g.imageSmoothingEnabled = true; g.drawImage(im, -im.width / 2 - 10, -im.height / 2);
  const an = takt3(c.t); g.fillStyle = an ? '#FF5A4A' : '#7A1F1A'; g.fillRect(-124, -4, 8, 8);
  if (ro) { g.translate(46, 0); if (!sanft()) { g.fillStyle = 'rgba(220,228,236,.16)'; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.fill(); g.rotate(c.t / 55); g.globalAlpha = 0.6; } g.drawImage(ro, -ro.width / 2, -ro.height / 2); }
  g.restore();
}

// ---------- Strom an einzelnen Orten ----------
// Ein eigener Weg zum dunklen Raum: js/park/bild/licht.js malt ihn, sobald ein Ereignis mit ohneStrom läuft. Es steht nie auf dem Programm (chance 0), hier wird es nur der Schicht gereicht
export const DUNKEL = 'sicherheit-dunkel';
let raum = null, andere = [], flur = true, dach = true, haeuser = [], geschaut = -1e9, schirme = [], umJetzt = 0, frage = new Set(), liste = [], tafel = null;
const WAND = (() => { const O = ORTE['park-gaenge.sicherheitszentrale'], [x, y] = O.spots.bildschirm[0]; return { karte: O.map, x, y: y - 0.45, b: 3.36, h: 1.68 }; })(); // das große Feld in der Mitte der gemalten Bildschirmwand
const HAUS = Object.entries(ORTE).filter(([, O]) => O.map === 'park' && O.spots?.tuer && O.rect[2] - O.rect[0] > 3).map(([id, O]) => ({ id, O, tuer: O.spots.tuer }));
const SCHIRME = Map.groupBy ? Map.groupBy(Object.values(ORTE).filter(O => O.spots?.bildschirm), O => O.map) : new Map();
if (!Map.groupBy) for (const O of Object.values(ORTE)) if (O.spots?.bildschirm) SCHIRME.set(O.map, [...(SCHIRME.get(O.map) ?? []), O]);
const RAEUME = Object.entries(ORTE).filter(([, O]) => O.map === 'park-gaenge' && O.teil && !/^(gang|kreuzung|brandabschnitt|leitung|zugang)/.test(O.kind)).map(([id, { rect: [a, b, c, d] }]) => ({ id, x0: a, y0: b, x1: c + 1, y1: d + 1 }));
// Schräge Gänge schneiden durch die Rechtecke der Räume: Der Raum endet an der Glaswand, gut zwei Felder neben der Mitte des Gangs
const GANG = PARK.gaenge.stuecke.map(([a, b]) => [a[0] / FELD, a[1] / FELD, b[0] / FELD, b[1] / FELD]), HALB = 2.1;
const imGang = (x, y) => GANG.some(([a, b, c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2 || 1, t = klemm(((x - a) * (c - a) + (y - b) * (d - b)) / l); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) < HALB; });
const raumBei = (x, y) => (imGang(x, y) ? null : RAEUME.find(r => r.x0 <= x && x < r.x1 && r.y0 <= y && y < r.y1)) ?? null;
function schaue(c) {
  if (c.echt - geschaut < 500 && c.echt >= geschaut) return; geschaut = c.echt; const k = c.kx();
  liste = faelle(k); tafel = c.karte === WAND.karte && imBild(c, WAND.x, WAND.y, 6) ? wand(k) : null;
  frage = new Set(liste.filter(f => { const q = frageZu(k, f); return q && !q.gewaehlt; }).map(f => f.id));
  dach = strom(k, 'park.zentrale')?.strom ?? true;
  const drin = c.karte === 'park-gaenge' && c.u ? raumBei(c.u.x, c.u.y) : null; // unten hat jeder Raum sein eigenes Netz: Die Zentrale hängt an der Batterie, die Flure nicht
  raum = c.karte === 'park' ? null : strom(k, drin?.id ?? c.karte);
  andere = c.karte === 'park-gaenge' && raum ? RAEUME.filter(r => r.x1 > c.view.x0 && r.x0 < c.view.x1 && r.y1 > c.view.y0 && r.y0 < c.view.y1 && strom(k, r.id)?.strom) : []; flur = c.karte !== 'park-gaenge' || strom(k, c.karte)?.strom !== false;
  haeuser = c.karte === 'park' ? HAUS.filter(h => { const [a, b, x, y] = h.O.rect; return x > c.view.x0 - 2 && a < c.view.x1 + 2 && y > c.view.y0 - 2 && b < c.view.y1 + 2; }).map(h => ({ ...h, st: strom(k, h.id) })).filter(h => h.st) : [];
  schirme = c.karte === 'park' ? [] : (SCHIRME.get(c.karte) ?? []).flatMap(O => { const st = c.karte === 'park-gaenge' ? strom(k, Object.keys(ORTE).find(i => ORTE[i] === O)) : raum; return st && !st.strom ? O.spots.bildschirm : []; });
}
function hell(l, L, karte) {
  if (!raum || karte === 'park' || !/^park-/.test(karte)) return l;
  if (!raum.strom) return l.ohneStrom ? l : lichtSchicht.hell(l, { ...L, ereignisse: [DUNKEL] }, karte);
  if (!l.ohneStrom) return l; // Ausfall im Park, aber hier ist er schon wieder da
  return FENSTERLOS.test(karte) ? { ...l, sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, ohneStrom: false } : { ...lichtFuer(L.min, { draussen: false }), ohneStrom: false };
}
function maleFlur(g, c) { // man steht in einem Raum mit Strom, draußen auf dem Gang ist keiner: Alles außer den hellen Räumen liegt im Notlicht
  const { x0, y0, x1, y1 } = c.view, NACHT = 'rgba(8,12,26,.74)';
  g.save(); g.beginPath(); for (const r of andere) g.rect(r.x0 * T, r.y0 * T, (r.x1 - r.x0) * T, (r.y1 - r.y0) * T); g.clip(); g.strokeStyle = NACHT; g.lineWidth = HALB * 2 * T; g.lineJoin = 'round'; g.beginPath(); for (const [a, b, c, d] of GANG) { g.moveTo(a * T, b * T); g.lineTo(c * T, d * T); } g.stroke(); g.restore();
  g.save(); g.beginPath(); g.rect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); for (const r of andere) g.rect(r.x0 * T, r.y0 * T, (r.x1 - r.x0) * T, (r.y1 - r.y0) * T); g.clip('evenodd');
  R(g, NACHT, x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); lichtSchicht.kronen(g, { ...c, hell: { ohneStrom: true } }); g.restore();
}
function maleStrom(g, c) {
  if (!flur && raum?.strom) maleFlur(g, c);
  const aus = !!c.hell?.ohneStrom, nacht = klemm(c.hell?.dunkel || 0);
  for (const h of haeuser) {
    const [x0, y0, x1, y1] = h.O.rect;
    if (!h.st.strom && !aus && nacht > 0.05) R(g, `rgba(10,14,30,${(0.5 * nacht).toFixed(2)})`, x0 * T, y0 * T, (x1 - x0 + 1) * T, (y1 - y0 + 1) * T); // die gebackenen Fenster dieses Hauses leuchten nicht
    if (!h.st.strom) for (const t of h.tuer) { const x = t[0] * T, y = t[1] * T - 40; R(g, '#0E3B26', x - 10, y - 6, 20, 12); R(g, '#3BE08A', x - 9, y - 5, 18, 10); R(g, '#EFFFF4', x - 5, y - 1, 8, 2); R(g, '#EFFFF4', x + 2, y - 3, 2, 6); } // Notleuchte über der Tür
  }
  for (const [x, y, , b = 1.2, h = 0.8] of schirme) { R(g, '#0A0E16', (x - b / 2) * T, (y - h / 2) * T, b * T, h * T); R(g, 'rgba(150,170,190,.18)', (x - b / 2) * T + 3, (y - h / 2) * T + 3, b * T * 0.3, 3); if (takt3(c.t / 3, x)) R(g, '#C8503C', (x + b / 2) * T - 6, (y + h / 2) * T - 6, 3, 3); } // Anzeigen stehen: schwarz, nur das Lämpchen lebt noch
}

export default {
  id: 'sicherheit', hell,
  takt(c, dt) {
    B.takt(c); schaue(c); const neu = fliege(dt, c.L, liste.filter(f => fach(c.s).laufend[f.id]) /* erst meldet sich der Funk, dann die Drohne */, c.t, dach); if (!neu.length) return;
    const k = c.kx(); if (imAmt(k)) for (const text of neu) k.meld.push({ art: 'text', text: `Funk: ${text}` }); c.fertig(k);
  },
  geht() { B.raeume(); geschaut = -1e9; raum = null; andere = []; flur = true; haeuser = []; schirme = []; },
  boden(g, c) {
    umJetzt = (B.stand.um ?? 0) + (c.L.ms - B.stand.seit) / 5000;
    const l = B.stand.dinge.filter(o => imBild(c, o.x, o.y, 6)).sort((a, b) => a.y - b.y); for (const o of l) if (o.form === 'wasser') maleDing(g, c, o);
    if (tafel) maleWand(g, tafel, (WAND.x - WAND.b / 2) * T, (WAND.y - WAND.h / 2) * T, WAND.b * T, WAND.h * T, sanft() ? 0 : c.t);
    for (const o of B.stand.fahrten) if (o.form === 'heli') maleHeli(g, c, o, umJetzt, true); else { const f = B.fahrt(o, c.L.ms); if (imBild(c, f.px, f.py)) maleWagen(g, c, f); }
    for (const o of l) if (o.form !== 'wasser' && !vorn.has(o.form)) maleDing(g, c, o);
    for (const d of drohnen.sicht(c)) { g.fillStyle = 'rgba(16,20,30,.25)'; g.beginPath(); g.ellipse(d.x * T - 18, d.y * T + 60, 20, 8, 0, 0, 7); g.fill(); }
  },
  figuren(g, c) { // Was vor den Leuten steht, noch einmal darüber: Wer hinter der Absperrung steht, steht dahinter
    const l = B.stand.dinge.filter(o => imBild(c, o.x, o.y, 6)); if (!l.length) return;
    const da = B.gestellt().map(q => (q.fig.lokal ? stelleVonFig(c, q.fig) : null)).filter(Boolean);
    for (const o of l) if (vorn.has(o.form)) maleDing(g, c, o); else if (!GEMALT[o.form]) { const im = bild(c, o.form), b = im ? im.width / T / 2 + 0.3 : 1; if (da.some(p => Math.abs(p.x - o.x) < b && p.y < o.y && p.y > o.y - 2) && !da.some(p => Math.abs(p.x - o.x) < b && p.y >= o.y && p.y < o.y + 1.4)) maleDing(g, c, o); }
  },
  kronen(g, c) {
    maleStrom(g, c);
    for (const o of B.stand.fahrten) if (o.form === 'heli') maleHeli(g, c, o, umJetzt, false);
    for (const d of drohnen.sicht(c)) { const im = bild(c, 'drohne'); if (im) g.drawImage(im, Math.round(d.x * T - im.width / 2), Math.round(d.y * T - im.height / 2 + (sanft() ? 0 : Math.sin(c.t / 400 + d.nr) * 3))); if (takt3(c.t, d.nr)) R(g, '#FF5A4A', d.x * T - 2, d.y * T + 10, 4, 4); }
    if (frage.size) for (const q of B.gestellt()) if (q.leiter && frage.has(q.fall)) { const p = stelleVonFig(c, q.fig); if (p && imBild(c, p.x, p.y, 1)) fragezeichen(g, p.x * T, p.y * T - 52, c.t); }
  },
  licht(c) {
    const l = [], an = takt3(c.t);
    for (const o of B.stand.dinge) if (o.form === 'strahler') l.push([o.x, o.y + 0.6, 6.5, [1, 0.95, 0.8], 1]); else if (o.form === 'warnlicht') l.push([o.x, o.y, 3.4, [1, 0.62, 0.2], an ? 0.9 : 0.45]); else if (o.form === 'rauch' && o.warm) l.push([o.x, o.y, 4, [1, 0.5, 0.2], 0.7]);
    for (const o of B.stand.fahrten) if (o.blau && o.px != null) { const f = B.fahrt(o, c.L.ms); l.push([f.px, f.py, 6, an ? [0.35, 0.55, 1] : [0.3, 0.42, 0.9], an ? 1 : 0.6]); } else if (o.form === 'heli') { const q = flug(o, umJetzt); if (q) l.push([o.x + q.dx, o.y + q.dy, 7, [1, 0.96, 0.86], 0.9]); }
    for (const q of B.gestellt()) if (q.fig.lokal?.p.e?.als?.hand === 'lampe' || q.fig.lokal?.p.e?.als?.hand === 'handy') { const p = stelleVonFig(c, q.fig); if (p) l.push([p.x, p.y, q.fig.lokal.p.e.als.hand === 'lampe' ? 3.6 : 1.6, [1, 0.92, 0.72], 0.8]); }
    if (c.hell?.ohneStrom) for (const h of haeuser) if (h.st.strom) for (const t of h.tuer) l.push([t[0], t[1] + 0.6, 5.5, [1, 0.84, 0.56], 1]); // Häuser, die schon wieder Strom haben, leuchten in den dunklen Park
    if (raum && !raum.strom) for (const r of andere) for (let y = r.y0 + 2; y < r.y1; y += 4) for (let x = r.x0 + 2; x < r.x1; x += 4) if (!imGang(x, y)) l.push([x, y, 5.6, [1, 0.94, 0.8], 1]); // vom dunklen Gang aus: die Räume, die noch Licht haben
    if (haeuser.length) for (const h of haeuser) if (!h.st.strom) for (const t of h.tuer) l.push([t[0], t[1], 2.6, [0.5, 1, 0.7], 0.6]);
    return l;
  },
};
const stelleVonFig = (c, fig) => { const z = fig.lokal; if (!z || z.p.karte !== c.karte) return null; return B.ort(fig, c.L); };
function fragezeichen(g, x, y, t) { const h = sanft() ? 0 : Math.round(Math.abs(Math.sin(t / 420)) * 4); y -= h; R(g, '#1E2A22', x - 11, y - 22, 22, 20); R(g, '#1E2A22', x - 4, y - 3, 8, 5); R(g, '#F2C94C', x - 9, y - 20, 18, 16); R(g, '#F2C94C', x - 2, y - 5, 4, 5); R(g, '#1E2A22', x - 4, y - 18, 8, 3); R(g, '#1E2A22', x + 2, y - 16, 3, 5); R(g, '#1E2A22', x - 1, y - 12, 4, 3); R(g, '#1E2A22', x - 1, y - 7, 3, 2); }
