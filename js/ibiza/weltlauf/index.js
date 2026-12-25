// Ibiza-Welt, Paket „weltlauf“ (Punkte 29, 30, 31, 32): der Puls der Welt. rhythmus.js (Tagesrhythmus), themen.js (Themenabende),
// feste.js und pannen.js (Zufallsereignisse), flut.js (Regen, Flut, danach), strasse.js (Taxi, Lieferwagen, Andrang). Hier werden die Teile zusammengesetzt, dazu das Gedächtnis des
// Pakets (was lief heute, was gestern, der wievielte Urlaubstag ist es), die Post am Morgen und die Haken. Übergabe: docs/ibiza/weltlauf.md.
import { REG, WT, TAG1, gilt, wirke, schreibe } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { teil, flaeche, vereine } from './hilfe.js';
import rhythmus, { erzaehle, bilanz } from './rhythmus.js';
import themen from './themen.js';
import feste from './feste.js';
import pannen from './pannen.js';
import flut, { FUNDE } from './flut.js';
import { mitDanach } from './danach.js';
import * as ausfall from './ausfall.js';
import strasse, { vorlassen, verpasst } from './strasse.js';
import ladenschluss, * as schluss from './schluss.js';

const T = vereine(rhythmus, themen, feste, pannen, flut, strasse, ladenschluss), { ende: ENDE, puls: PULS, wetterlage: WETTERLAGE, post: POST, sammlungen: SAMMLUNGEN, ...daten } = T;
export { ENDE, PULS, WETTERLAGE, POST };

// ---------- eigener Teil im Spielstand (k.s.pakete.weltlauf) ----------
// tage: der wievielte erlebte Urlaubstag · tag: Tagesnummer der Welt dazu · heute, gestern: was lief, während die Gruppe da war · jetzt: was gerade
// läuft (fällt etwas weg, ist es zu Ende) · zu: Ladenschluss, solange wir in dem Haus stehen (schluss.js) · wx: Wetter der letzten Minute · wo: Minuten je Ort in dieser Phase · n: Zähler zu Beginn der Phase
const zahl = (v, d = 0) => (Number.isFinite(+v) && v !== null && typeof v !== 'object' ? +v : d);
const ids = v => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && x.length <= 48).slice(0, 40);
const zahlen = v => Object.fromEntries(Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {}).filter(([key, x]) => key.length <= 64 && typeof x === 'number' && Number.isFinite(x)).slice(0, 100));
export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return { tage: Math.max(1, Math.min(1e6, Math.floor(zahl(r.tage, 1)))), tag: Math.floor(zahl(r.tag, -1)), heute: ids(r.heute), gestern: ids(r.gestern), jetzt: ids(r.jetzt), wx: typeof r.wx === 'string' ? r.wx.slice(0, 12) : '', wo: zahlen(r.wo), n: zahlen(r.n), zu: schluss.clean(r.zu) };
}
export const wetterWort = w => (w.flut ? 'flut' : w.regen ? 'regen' : w.nachflut ? 'nachflut' : w.aufzug ? 'aufzug' : 'klar');
const wort = (t, k) => { const x = typeof t === 'function' ? t(k) : t; return Array.isArray(x) ? x[Math.floor(k.rng() * x.length)] : x || ''; };
// Text ansagen (Meldung), ins Tagebuch schreiben, Wirkung anwenden: für das Ende von Ereignissen und den Wechsel des Wetters
function sage(A, k, id) { k.f = { id }; const t = wort(A.text, k); if (t) k.meld.unshift({ art: 'text', text: t }); if (A.tagebuch) schreibe(k.s, k.l, A.tagebuch); wirke(A.wirkung, k); }
const wochentag = p => (p.tage - 1) % 7 + 1; // Tag 1 bis 7 des Urlaubs

function minute(k) {
  const p = teil(k);
  if (!p) return;
  if (p.tag < 0) p.tag = k.l.tag;
  if (k.s.flags['weltlauf-tag'] == null) k.s.flags['weltlauf-tag'] = wochentag(p);
  const laeuft = [...k.l.ereignisse, k.l.thema].filter(Boolean);
  for (const id of laeuft) if (!p.heute.includes(id) && p.heute.length < 40) p.heute.push(id);
  for (const id of p.jetzt) if (!laeuft.includes(id) && ENDE[id]) sage(ENDE[id], k, `ende:${id}`);
  p.jetzt = laeuft.slice(0, 40);
  const wx = wetterWort(k.l.wetter);
  if (p.wx && p.wx !== wx) for (const W of WETTERLAGE) if (W.neu === wx) sage(W, k, `wetter:${wx}`);
  p.wx = wx;
  vorlassen(k); verpasst(k);
  const ort = [...k.orte].sort((a, b) => flaeche(a) - flaeche(b))[0];
  if (ort) p.wo[ort] = (p.wo[ort] || 0) + 1;
  for (const P of PULS) if (gilt(P.wenn, k)) { k.f = { id: 'puls' }; wirke({ ...P.wirkung, ...(P.effekt && { effekt: P.effekt }) }, k); }
  schluss.minute(k);
}
function phase(k, { alt }) { // die Phase, die gerade zu Ende ging, in einem Satz
  const p = teil(k);
  if (!p) return;
  const frueher = p.tag >= 0 && p.tag !== k.l.tag; // die Nacht gehört noch zum alten Urlaubstag
  schreibe(k.s, frueher ? { tag: p.tag, min: TAG1 - 1 } : k.l, erzaehle(k, alt, p));
  p.wo = {}; p.n = { ...k.s.heute.n };
}
// Neuer Urlaubstag: heute wird gestern (Listen und Merker weltlauf-h-… → weltlauf-g-…), der Urlaub zählt weiter
function tag(k) {
  const p = teil(k);
  if (!p) return;
  const F = k.s.flags, direkt = k.l.tag - p.tag === 1;
  p.gestern = direkt ? p.heute : []; p.heute = []; p.jetzt = []; p.n = {}; p.wo = {};
  for (const f of Object.keys(F)) if (f.startsWith('weltlauf-g-')) delete F[f];
  for (const f of Object.keys(F)) if (f.startsWith('weltlauf-h-')) { if (direkt) F[`weltlauf-g-${f.slice(11)}`] = F[f]; delete F[f]; }
  p.tag = k.l.tag;
  if (wochentag(p) === 7 && p.gestern.includes('weltlauf-fluglotsen')) schreibe(k.s, k.l, 'Kein Flug, keine Abreise. Noch ein letzter Tag.'); // gestrandet: der letzte Tag wiederholt sich
  else { p.tage++; if (wochentag(p) === 1) sage({ text: 'Abreisetag. Der Bus war voll. Also: noch eine Woche.', tagebuch: 'Eigentlich Abreise. Der Bus war voll. Noch eine Woche.', wirkung: { 'weltlauf-stimmung': -10, 'weltlauf-heimweh': 10, sats: 500, gib: { 'weltlauf-gutschein': 1 } } }, k, 'abreise'); }
  F['weltlauf-tag'] = wochentag(p);
}

// ---------- Post am Morgen: was die Welt zu gestern schreibt (im Zimmer unter der Tür und im Fach an der Rezeption) ----------
export const offenePost = k => POST.filter(b => k.s.einmal[`weltlauf-post-${b.id}`] !== k.l.tag && gilt(b.wenn, { ...k, f: { id: 'weltlauf-post' } }));
const briefe = [{ id: 'brief', sagt: k => { const b = offenePost(k)[0]; return b ? wort(b.text, k) : 'Das war alles. Für heute.'; },
  wirkung: k => { const b = offenePost(k)[0]; if (b) { k.s.einmal[`weltlauf-post-${b.id}`] = k.l.tag; wirke(b.wirkung, k); wirke({ zaehle: 'weltlauf-post' }, k); } },
  wahl: [{ text: 'Nächster Brief', wenn: k => offenePost(k).length > 0, sperre: 'Das war alles. Für heute.', weiter: 'brief' }, { text: 'Einstecken' }] }];
const postPunkte = [['weltlauf-post', { ort: '@zimmer', at: [3, 18] }, 'Post unter der Tür'], ['weltlauf-postfach', { ort: 'lobby-palace.rezeption', platz: 'theke', i: 7 }, 'Post im Fach 3102']]
  .map(([id, stelle, name]) => ({ id, ...stelle, name, zeichen: 'karte', zeichne: { form: 'brief', gross: 3 }, wenn: k => offenePost(k).length > 0, rede: briefe }));

export default {
  ...daten,
  id: 'weltlauf',
  figuren: daten.figuren.map(mitDanach),
  punkte: [...daten.punkte, ...postPunkte, ...ausfall.punkte],
  anhang: [...ausfall.anhang, ...strasse.anhang, ...schluss.anhang],
  nacht: [{ wirkung: bilanz }, ...daten.nacht],
  // Treibgut gehört ins Fundalbum von entdecken. Solange es das nicht gibt (Paket noch leer), bleibt der Fund ein Ding in der Tasche.
  get sammlungen() { return REG.sammlungen.has('entdecken-fund') ? { ...SAMMLUNGEN, 'entdecken-fund': { eintraege: FUNDE } } : SAMMLUNGEN; },
  // eigene Listen des Pakets; sie stehen hier, damit die Pflichtprüfung des Rahmens auch ihre Bedingungen, Wirkungen und Verweise liest
  ende: ENDE, puls: PULS, wetterlage: WETTERLAGE, post: POST,
  clean,
  on: { minute, phase, tag },
};
