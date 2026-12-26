// Ibiza-Welt, Paket „tauchen“ (Punkt 42), Kern: abtauchen, wo man schwimmt, Luft je Rüther, auftauchen, wo Wasser über einem ist. Unter Wasser ist die Karte
// „meer“ (tools/ibiza/meer.py): gleiche Felder wie „out“. Wer unten ist, den sieht oben keiner; wer zu lange bleibt, kommt hustend hoch. Übergabe: docs/ibiza/tauchen.md
import { wirke, REG, gilt, hat, jeder, leibVon, aktivVon } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { LAGE } from './lage.gen.js';

export const T = n => `tauchen-${n}`, BILD = n => `ibiza-welt/tauchen/${n}`;
export const NOT = T('atemnot'), SCHWIMMEN = 'fahrt-schwimmen', ALBUM = T('unten');
export const MASKE = T('maske'), SCHNORCHEL = T('schnorchel'), FLOSSEN = T('flossen'), LAMPE = T('lampe');
const BECKEN = { palace: 'pool-palace', ovalada: 'pool-ovalada', insel: 'pool-white-island' };
const drin = (r, x, y, m = 0) => !!r && x >= r[0] - m && x <= r[2] + m && y >= r[1] - m && y <= r[3] + m;
export const wo = k => k.stehen?.()[0] || null;
// ---------- eigener Teil im Spielstand (k.s.pakete.tauchen) ----------
// ab: der laufende Tauchgang { x, y, wo, tag, min, jagd, zeuge, ms } · auf: was oben noch aussteht { art: 'jagd' | 'zaehler', sek } · netz: Beute unter dem Boot { ding: n } ·
// rekord: längster Tauchgang in Sekunden · leih: geliehene Dinge { ding: Tag } · weg: was heute schon geholt ist, je Stelle { id: Tag }
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, TAG = [-1e7, 1e7];
export function clean(raw) {
  const r = obj(raw), out = { ab: null, auf: null, netz: {}, rekord: gz(r.rekord, 0, 9999) ?? 0, leih: {}, weg: {} };
  const a = obj(r.ab); if (gz(a.x, 0, 300) != null && gz(a.y, 0, 300) != null && typeof a.wo === 'string' && KENN.test(a.wo)) out.ab = { x: gz(a.x, 0, 300), y: gz(a.y, 0, 300), wo: a.wo, tag: gz(a.tag, ...TAG) ?? 0, min: gz(a.min, 0, 2000) ?? 0, jagd: !!a.jagd, zeuge: !!a.zeuge, ms: gz(a.ms, 0, 3.6e6) ?? 0 };
  const u = obj(r.auf); if (['jagd', 'zaehler'].includes(u.art)) out.auf = { art: u.art, sek: gz(u.sek, 0, 9999) ?? 0 };
  for (const [d, n] of Object.entries(obj(r.netz)).slice(0, 24)) if (KENN.test(d) && gz(n, 1, 99)) out.netz[d] = gz(n, 1, 99);
  for (const [d, t] of Object.entries(obj(r.leih)).slice(0, 8)) if (KENN.test(d) && gz(t, ...TAG) != null) out.leih[d] = gz(t, ...TAG);
  for (const [d, t] of Object.entries(obj(r.weg)).slice(0, 40)) if (KENN.test(d) && gz(t, ...TAG) != null) out.weg[d] = gz(t, ...TAG);
  return out;
}
export const mein = k => (k.s.pakete.tauchen ||= clean(null));
export const heute = (k, id) => mein(k).weg[id] === k.l.tag, nimmHeute = (k, id) => { const w = mein(k).weg; for (const i of Object.keys(w)) if (w[i] < k.l.tag - 3) delete w[i]; w[id] = k.l.tag; };

// ---------- Wo ist Wasser, wo Luft ----------
export const inLuft = p => !!p && drin(LAGE.grotte.luft, Math.floor(p[0]), Math.floor(p[1]));
export const unten = k => k.karte === 'meer' && !inLuft(wo(k));
// Welches Wasser liegt auf „out“ an dieser Stelle: 'palace' | 'ovalada' | 'insel' | 'meer' | 'salz' (trägt, taucht nicht) | 'flach' (Kinderbecken, Zierbecken, Spa)
export function gewaesser(x, y) {
  for (const b of Object.keys(BECKEN)) if (drin(ORTE[`meer.${b}`]?.rect, x, y)) return b;
  if (y >= 184) return 'meer';
  return drin(ORTE.salinen?.rect, x, y, 45) && y < 82 ? 'salz' : 'flach';
}
const NASS = new Set((LAGE.grotte.nass || []).map(([x, y]) => `${x},${y}`)); // Gang und Becken der Grotte: darüber liegt Fels
const nachts = k => k.l.min >= 1260 || k.l.min < 360;
const sturm = k => !!k.l.wetter?.flut || !!k.l.wetter?.regen && (k.l.wind?.st ?? 0) > 2 || (k.l.wind?.st ?? 0) > 2 || k.l.ereignisse?.includes('chaos-sturm');
const VOM_HAUS = ['personal', 'poolboy', 'security'];

// ---------- Luft: je Rüther verschieden, Maske und Schnorchel strecken sie, die Strömung hinter der Kante frisst sie ----------
// Zahl = Sekunden bis zur Not (100) ohne alles. Hildegard hält am längsten durch, Viktor am kürzesten.
export const LUNGE = { hildegard: 55, christian: 42, micha: 48, ramona: 45, viktor: 24 };
export function sekunden(k, wer, p = wo(k)) {
  let s = LUNGE[wer] ?? 40; const y = p ? p[1] : 0, flach = k.karte === 'meer' && (y < LAGE.leine || gewaesser(Math.floor(p?.[0] ?? 0), Math.floor(y)) !== 'meer');
  if (hat(k.s, MASKE)) s *= 1.25;
  if (hat(k.s, SCHNORCHEL) && flach) s *= 1.6; // der Schnorchel reicht nur, wo es flach ist
  if (y >= LAGE.kante && !hat(k.s, FLOSSEN)) s *= 0.6; // Strömung an der Kante
  if (aktivVon(k.s, wer).includes('betrunken')) s *= 0.7;
  return s;
}
export const luft = (k, wer) => Math.max(0, 100 - (leibVon(k.s, wer).werte[NOT] || 0));
// Jeder Takt des Bildes (bild.js takt): unten wird die Luft knapp, oben und in der Grotte kommt sie zurück. → { knapp: Rüther, der jetzt japst } | null
export function atme(k, dt) {
  const m = mein(k), p = wo(k), sek = dt / 1000;
  if (k.karte === 'out' && m.auf && p) { oben(k); return { oben: true }; }
  if (!unten(k) || !p) { for (const wer of k.team) { const w = leibVon(k.s, wer).werte; if (w[NOT] > 0) w[NOT] = Math.max(0, w[NOT] - 22 * sek); } return null; }
  if (m.ab) m.ab.ms = Math.min(3.6e6, (m.ab.ms || 0) + dt);
  let voll = null, knapp = null;
  for (const wer of k.team) {
    const w = leibVon(k.s, wer).werte, alt = w[NOT] || 0, neu = Math.min(100, alt + 100 / sekunden(k, wer, p) * sek);
    w[NOT] = neu; if (alt < 70 && neu >= 70) knapp = wer; if (neu >= 100) voll ||= wer;
  }
  if (voll) return { hustet: voll, nach: husten(k, voll) };
  return knapp ? { knapp } : null;
}
export const JAPST = { hildegard: 'Mmpf! (Sie zeigt nach oben. Streng.)', christian: 'Blubb. (Noch dreißig Sekunden, überschlägig.)', micha: 'Blubb! (Er zeigt auf seinen Hals.)', ramona: 'Mmh! Mmh!', viktor: 'BLUBB. (Er ist schon lila.)' };
const HUSTET = { hildegard: 'Hildegard taucht auf und hustet einmal, damenhaft. „Das war Absicht.“', christian: 'Christian taucht hustend auf. „Kalkuliert. Knapp, aber kalkuliert.“', micha: 'Micha schießt hustend aus dem Wasser. „Ich hab was gesehen! Glaub ich!“', ramona: 'Ramona taucht hustend auf und sagt lange nichts.', viktor: 'Viktor kommt hoch wie ein Korken, hustet und spuckt etwas aus, das er für eine Qualle hält.' };

// ---------- Abtauchen ----------
// Darf man hier und jetzt? → { ok, text, tat } (tat: verboten, geht aber)
export function darf(k, art) {
  if (k.s.zust[T('fertig')] > k.l.ms || k.team.some(w => aktivVon(k.s, w).includes(T('fertig')))) return { ok: false, text: 'Erst wieder Luft kriegen. Das Husten sagt Bescheid, wenn es so weit ist.' };
  if (art === 'salz') return { ok: false, text: 'Im Salzsee geht keiner unter. Man liegt obenauf wie ein Korken und wird gepökelt.' };
  if (art === 'flach') return { ok: false, text: 'Hier ist es vierzig Zentimeter tief. Tauchen hieße: hinlegen.' };
  if (sturm(k)) return { ok: false, text: art === 'meer' ? 'Bei dem Seegang taucht nur, was nicht wieder hochkommt.' : 'Bei dem Wetter bleibt der Kopf über Wasser.' };
  if (gilt({ zustand: 'voll' }, k)) return { ok: false, text: 'Mit dem Pegel findest du unter Wasser oben nicht wieder.' };
  if (art === 'meer') return nachts(k) ? { ok: true, tat: { was: 'Nachts im Meer getaucht', schwere: 5, r: 9 } } : { ok: true };
  return { ok: true, tat: { was: 'Im Becken getaucht', schwere: 4, r: 8 } }; // im Becken verboten: zählt nur, wenn einer vom Haus hinsieht
}
export function ab(k) {
  const p = wo(k); if (!p || k.karte !== 'out') return false;
  const x = Math.floor(p[0]), y = Math.floor(p[1]), art = gewaesser(x, y), d = darf(k, art), m = mein(k);
  if (!d.ok) { wirke({ sagt: d.text }, k); return false; }
  const jagd = !!k.jagd; let zeuge = false;
  if (jagd) wirke({ jagd: false, sagt: 'Untergetaucht. Oben stehen sie am Rand und zeigen auf Blasen.' }, k); // keiner kommt nach; sie warten oben
  else if (d.tat) { const n = k.s.akte.length; wirke({ tat: d.tat }, k); zeuge = k.s.akte.length > n && !!k.s.akte.at(-1)?.zeuge; }
  m.ab = { x, y, wo: art, tag: k.l.tag, min: k.l.min, jagd, zeuge, ms: 0 }; m.auf = null;
  const erst = !k.s.zaehler?.[T('ab')];
  wirke({ zaehle: T('ab'), ton: 'wave', effekt: { art: 'spritzt', gruppe: true, n: 16 }, sammle: { [ALBUM]: [T(art === 'meer' ? 's-meer' : 's-becken'), ...(nachts(k) && hat(k.s, LAMPE) ? [T('s-nacht')] : [])] }, versetze: { karte: 'meer', at: [x, y] },
    ...(erst && { sagt: 'Unten. Die Balken über den Köpfen sind die Luft. „Auftauchen“ geht überall, wo Wasser über einem ist.', tagebuch: 'Zum ersten Mal abgetaucht. Unten ist es still. Oben nie.' }),
    ...(k.team.includes('viktor') && erst && { sprich: { wer: 'viktor', sagt: 'Ich mache das unter Protest. Der Protest ist luftdicht.' } }) }, k);
  return true;
}

// ---------- Auftauchen ----------
// Wohin führt „nach oben“ von diesem Feld: { karte: 'out', at } | { fels: true }
export function drueber(x, y) {
  if (inLuft([x, y])) return { luft: true };
  if (NASS.has(`${x},${y}`)) return { fels: true };
  return { karte: 'out', at: [Math.max(1, Math.min(LAGE.breite - 2, x)), Math.min(LAGE.kante - 2, y)] };
}
// Die Gruppe schwimmt oben weiter (Paket fahrt). → Funktion, die NACH dem Versetzen läuft (versetze steigt erst aus allem aus): Sie stellt das Schwimmen an die
// Stelle, an der man auftaucht; beim Betreten der Karte setzt der Rahmen die Gruppe dann dort ins Wasser („man saß im Boot: weiter an Bord“).
function hoch(k, z, mehr = {}) {
  wirke({ versetze: { karte: 'out', at: z.at, fest: true }, ...mehr }, k);
  return q => { if (REG.fahrzeuge.has(SCHWIMMEN)) { q.s.in = SCHWIMMEN; q.s.fzg[SCHWIMMEN] = { tag: q.l.tag, karte: 'out', x: z.at[0] + 0.5, y: z.at[1] + 0.5 }; } };
}
export function auf(k, husten = null) { // → false (ging nicht) | true | Funktion für danach (siehe hoch)
  const p = wo(k); if (!p || k.karte !== 'meer') return false;
  const x = Math.floor(p[0]), y = Math.floor(p[1]), z = drueber(x, y), m = mein(k), a = m.ab;
  if (z.luft) { wirke({ sagt: 'Hier ist Luft. Atmen genügt.' }, k); return false; }
  if (z.fels && !husten) { wirke({ sagt: 'Über dir ist Fels. Vor in die Grotte oder zurück ins Meer.' }, k); return false; }
  const sek = Math.round((a?.ms || 0) / 1000);
  if (sek > m.rekord) m.rekord = sek;
  const alle = { nass: 100, zaehle: T('auf'), ton: 'wave', ...(sek >= 60 && { sammle: { [ALBUM]: T('s-minute') } }) };
  if (z.fels) { const g = LAGE.grotte; wirke({ ...alle, versetze: { karte: 'meer', at: g.start, fest: true } }, k); m.ab = null; return true; } // hustend in der Grotte: zur Luftblase gespült
  // was oben wartet: Verfolger am Rand (wer zu früh und zu nah wieder hochkommt), der Bademeister mit der Uhr
  const nah = a && Math.hypot(z.at[0] - a.x, z.at[1] - a.y) < 12, kurz = a && (k.l.tag === a.tag ? k.l.min - a.min : 99) < 6;
  m.auf = a?.jagd && nah && kurz ? { art: 'jagd', sek } : a?.zeuge && a.wo !== 'meer' && gewaesser(...z.at) === a.wo ? { art: 'zaehler', sek } : null;
  m.ab = null;
  return hoch(k, z, { ...alle, effekt: { art: 'spritzt', gruppe: true, n: 12 } });
}
function husten(k, wer) {
  wirke({ zustand: { [T('fertig')]: 20 }, erholung: -8, laune: -4, zaehle: T('gehustet'), sammle: { [ALBUM]: T('s-husten') }, sagt: HUSTET[wer] || 'Einer taucht hustend auf. Die anderen hinterher.', tagebuch: `${REG.figuren.get(`familie-${wer}`)?.name || 'Einer'} blieb zu lange unten und kam hustend hoch.` }, k);
  for (const w of k.team) leibVon(k.s, w).werte[NOT] = 60;
  return auf(k, wer);
}
// Oben angekommen (bild.js takt auf „out“): Erst jetzt stehen die Leute vom Haus da, die unten keiner sah
function oben(k) {
  const m = mein(k), u = m.auf; m.auf = null;
  if (u.art === 'jagd') return wirke({ jagd: { von: 'security', n: 1, ruft: 'Da! Da kommt er wieder hoch!', grund: 'Zu früh aufgetaucht' }, sagt: 'Sie haben am Rand gewartet. Länger unten bleiben oder weiter weg auftauchen.' }, k);
  wirke({ komm: ['poolboy'], tun: { rede: { id: T('zaehler'), name: 'Der Bademeister', ohneMerk: true, rede: [{ sagt: `${u.sek} Sekunden. Ich zähle immer mit. Tauchen ist im Becken verboten, das steht auf dem Schild, auf dem auch „Nicht springen“ steht.`, wahl: [
    { text: 'War das ein Rekord?', sagt: u.sek >= 45 ? 'Für Gäste: ja. Ich schreibe es an die Tafel. Unter „Verstöße“.' : 'Nein. Der Rekord liegt bei einem Herrn aus Bottrop. Wir haben ihn nie wiedergesehen.', wirkung: { laune: u.sek >= 45 ? 6 : 2, ...(u.sek >= 45 && { sammle: { [ALBUM]: T('s-rekord') } }) } },
    { text: 'Ich habe meinen Ring gesucht.', chance: { kunst: 'mitleid', basis: 0.5, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Dann sagen Sie das vorher. Ich hole den Kescher. Gefunden hat der noch nie was.', wirkung: { fahndung: -4, ruf: { personal: 1 } } }, schlecht: { sagt: 'Sie tragen ihn am Finger.', wirkung: { ruf: { personal: -2 } } } },
    { text: 'Kommt nicht wieder vor.', sagt: 'Das sagt der Herr aus Bottrop auch immer.', wirkung: { ruf: { personal: -1 } } }] }] } } }, k);
}

// ---------- Rahmen: Knöpfe, Größe, Zustände, Sprüche ----------
export const daten = [{ sammle: { [ALBUM]: [T('s-meer'), T('s-becken'), T('s-minute'), T('s-husten'), T('s-rekord'), T('s-nacht')] } }, { zustand: { [T('fertig')]: 20 } }, { zustand: { [T('gebrannt')]: 45 } }]; // was die Funktionen oben vergeben (für die Pflichtprüfung sichtbar)
export const knoepfe = [
  { id: T('ab'), name: 'Abtauchen', wenn: { fahrzeug: SCHWIMMEN }, wirkung: k => { ab(k); } },
  { id: T('auf'), name: 'Auftauchen', wenn: k => unten(k), wirkung: k => auf(k) }, // gibt die Funktion für danach zurück (Knopf des Rahmens ruft sie nach dem Versetzen)
];
export const groessen = { [NOT]: { leib: true, still: true, name: 'Luftnot', start: 0, h: 0, morgen: 0 } };
export const zustaende = {
  [T('unten')]: { name: 'Unter Wasser', art: 'gut', wenn: k => unten(k), tempo: 0.72, klang: { dumpf: 0.85 }, sicht: { saett: 0.92 }, erklaert: 'Still, langsam, blau. Die Luft reicht nicht ewig.' },
  [T('flott')]: { name: 'Mit Flossen', art: 'gut', wenn: k => unten(k) && hat(k.s, FLOSSEN) > 0, tempo: 1.45, erklaert: 'Mit Flossen so schnell wie an Land, und die Strömung an der Kante zieht nicht.' },
  [T('fertig')]: { name: 'Außer Atem', art: 'schlecht', tempo: 0.85, wirkt: { erholung: -3 }, erklaert: 'Zu lange unten gewesen. Erst wieder Luft kriegen, dann wieder tauchen.', tagebuch: 'Außer Atem. Das Meer hat gewonnen.',
    sprueche: { alle: ['Gleich. Ich atme noch.'], hildegard: ['Mir geht es gut. Hust.'], viktor: ['Ich habe das Licht gesehen. Es war eine Poollampe.'], christian: ['Sauerstoff ist auch nur eine Währung.'] } },
};
export const sprueche = [
  { wenn: { zustand: T('unten') }, wer: 'viktor', sagt: ['Blubb.', 'Blubb. (Das war ein Vorwurf.)'] }, { wenn: { zustand: T('unten') }, wer: 'hildegard', sagt: 'Mmh-mmh! (Sie zeigt auf eine Muschel und dann auf ihre Tasche.)' },
  { wenn: { zustand: T('unten') }, wer: 'christian', sagt: 'Blubb. (Er rechnet. Man sieht es an den Blasen.)' }, { wenn: { zustand: T('unten') }, wer: 'micha', sagt: 'Blubb! (Er zeigt auf alles.)' }, { wenn: { zustand: T('unten') }, wer: 'ramona', sagt: 'Mmh. (Sie winkt einem Fisch.)' },
];
export const on = {
  tag(k) { const m = mein(k); m.ab = null; m.auf = null; for (const w of k.team) leibVon(k.s, w).werte[NOT] = 0; },
  minute(k) { const m = mein(k); if (k.karte !== 'meer' && m.ab && (k.l.tag !== m.ab.tag || k.l.min - m.ab.min > 90)) m.ab = null; },
};
