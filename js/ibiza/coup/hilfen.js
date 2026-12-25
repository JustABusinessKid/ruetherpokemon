// Ibiza-Welt, Paket „coup“: Kennungen, eigener Teil im Spielstand, wer ist wann wo. Ohne DOM.
// Flags (bleiben gespeichert, auch für andere Pakete lesbar): coup-schritt 0 nichts · 1 Plan da, Vorbereitung · 2 alles beisammen · 3 die Nacht läuft ·
// 4 gelungen, das Haus redet · 5 zweite Beute, Vorbereitung · 6 auch die ist weg · 7 der Tresor steht offen. coup-fluchtweg 'hof' | 'waesche' | 'lobby',
// coup-rolle-<rolle> '<person>', coup-dabei-<person>, coup-tag (Urlaubstag der Beute), coup-spur '<verdächtig>', coup-code (drei Ziffern).
import { REG, TAG0, TAG1, SPERRSTUNDE, minuten, hhmm, gilt, rnd, wirke } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { SCHLUESSEL as GENERAL } from '../entdecken/hilfen.js';

export const C = n => `coup-${n}`;
export const PLAN = C('plan'), DIENST = C('schichtplan'), KEY = C('schluessel'), KASSETTE = C('kassette'), BAND = C('goldband'), SCHRITT = C('schritt'), WEG = C('fluchtweg'), OFFEN = C('tuer-auf'), VERSUCH = C('versuch');
export { GENERAL };
export const GRUND = 'Der große Coup', KITTEL = { traegt: { tag: 'kittel' } };
export const SA = 'weltlauf-stromausfall', FA = 'weltlauf-feueralarm';

// nacht: { tag, von, bis (Urlaubsminute, bis zu der man draußen sein muss), laerm 0..100, kamera 1 = aus, film 1 = gefilmt, offen, beute, alarm 1 = Jagd ausgelöst,
// still 1 = jeder Ausgang ist leise, tuerAb = ab dann macht einer von innen auf, naechster = nächster Zwischenfall, warn = zuletzt angesagte Restzeit, r1..r3 Räder }
const FELDER = ['tag', 'von', 'bis', 'laerm', 'kamera', 'film', 'offen', 'beute', 'alarm', 'still', 'tuerAb', 'naechster', 'warn', 'r1', 'r2', 'r3'];
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), zahl = v => (Number.isFinite(v) ? Math.floor(v) : 0);
const worte = (v, n) => (Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string' && /^[a-z0-9-]{1,24}$/.test(x)))].slice(0, n) : []);
export function clean(raw) {
  const r = obj(raw), N = obj(r.nacht);
  return { wissen: worte(r.wissen, 3), nacht: Number.isFinite(N.tag) ? { ...Object.fromEntries(FELDER.map(f => [f, zahl(N[f])])), war: worte(N.war, 16) } : null };
}
export const mein = k => (k.s.pakete.coup ||= clean(null));
export const nachtVon = k => mein(k).nacht;
export const schritt = k => k.s.flags[SCHRITT] || 0;
export const vorher = { flag: { [SCHRITT]: { ab: 1, bis: 2 } } };       // der erste Coup wird vorbereitet
export const nachts = k => !!nachtVon(k);
export const tageDanach = k => (schritt(k) >= 4 ? k.l.tag - (k.s.flags[C('tag')] ?? k.l.tag) : -1);
export const text = (k, t, vorn = false) => k.meld.push({ art: 'text', text: t, vorn });

// Der Code: Sport, Urlaub, Ärger (nacht.js HINWEISE). Einmal gezogen, bleibt er bis zur Beute
export const code = k => { const s = k.s.flags[C('code')] ||= [1, 2, 3].reduce((n, i) => n * 10 + 2 + Math.floor(rnd(k.l.tag, 71 * i) * 8), 0); return [Math.floor(s / 100), Math.floor(s / 10) % 10, s % 10]; };

// Anstoß: Alle Wege enden hier. Plan in der Tasche, Schritt 1; OEFFNE schlägt ihn danach auf (plan.js trägt das Gespräch ein)
export const OEFFNE = { rede: null };
export const ANSTOSS = [{ wenn: k => !schritt(k), wirkung: { gib: { [PLAN]: 1 }, flag: { [SCHRITT]: 1 }, ton: 'quest', kennt: ['personal', 'personal.direktion'], tagebuch: 'Im Tresor der Direktion liegen vierzig goldene Bändchen. Wir haben etwas auf einen Bierdeckel geschrieben. Nur so.' } }, { wirkung: k => { code(k); } }];
export const DECKEL = 'Ihr schreibt auf einen Bierdeckel, was ihr braucht. Er liegt ab jetzt in der Tasche.';

// ---------- Wer ist wann wo (aus den Tagesplänen gerechnet) ----------
export const ortName = id => ORTE[id]?.name?.split(' · ').pop() || id;
const zuhaus = (F, min) => min >= SPERRSTUNDE && !F.nachts && !F.tags?.includes('tier') && !F.tag.some(e => minuten(e.von) >= SPERRSTUNDE); // wie figuren.js mitNacht
export function woIst(id, k, min = k.l.min) {
  const F = REG.figuren.get(id), kk = { ...k, l: { ...k.l, min } };
  if (!F || zuhaus(F, min)) return null;
  let e = null;
  for (const x of F.tag) { const v = minuten(x.von); if (v <= min && (!e || v > minuten(e.von)) && gilt(x.wenn, kk)) e = x; }
  if (!e || e.weg) return null;
  return e.runde ? e.runde[Math.floor((min - minuten(e.von)) / (e.takt || 20)) % e.runde.length] : e.ort || null;
}
// { ort, jetzt, text }: jetzt, später heute oder morgen früh
export function wann(id, k) {
  const da = woIst(id, k), suche = (a, b) => { for (let m = a; m < b; m += 15) { const o = woIst(id, k, m); if (o) return [m, o]; } return null; };
  if (da) return { ort: da, jetzt: true, text: `jetzt: ${ortName(da)}` };
  const heute = suche(Math.ceil(k.l.min / 15) * 15, TAG1), l = heute || suche(TAG0, TAG1);
  return l ? { ort: l[1], jetzt: false, text: `${heute ? '' : 'morgen '}ab ${hhmm(l[0])}: ${ortName(l[1])}` } : { ort: null, jetzt: false, text: 'gerade nicht im Haus' };
}
// Personal im Personalbereich um diese Zeit: [[Name, Ort], …]
const personalUm = (k, m) => { const da = new Map(); for (const F of REG.figuren.values()) if (F.tags?.includes('personal')) { const o = woIst(F.id, k, m); if (o && ORTE[o]?.map === 'personal') da.set(F.name, ortName(o)); } return [...da]; };
// die längste Zeit ab 22 Uhr, in der dort keiner ist: [von, bis] oder null
export function luecke(k) {
  let best = null, von = null;
  for (let m = 1320; m <= TAG1; m += 10) { const frei = m < TAG1 && !personalUm(k, m).length; if (frei) von ??= m; else if (von != null) { if (!best || m - von > best[1] - best[0]) best = [von, m]; von = null; } }
  return best;
}
export function dienstText(k) {
  const zeilen = []; let alt = '';
  for (let m = 1320; m < TAG1; m += 30) { const da = personalUm(k, m), s = da.map(([n, o]) => `${n} (${o})`).join(', '), key = da.map(([n]) => n).join(); if (key !== alt) { zeilen.push(`${hhmm(m)} ${s || 'niemand'}`); alt = key; } }
  const l = luecke(k), feier = REG.ereignisse.get('nachts-party');
  return `Nachtschicht im Personalbereich: ${zeilen.slice(0, 5).join(' · ')}. ${l ? `Leer ist es von ${hhmm(l[0])} bis ${hhmm(l[1] >= TAG1 ? 300 : l[1])}.` : 'Ganz leer ist es nie. Kittel an und schnell sein.'}${feier && gilt({ tag: feier.tage }, k) ? ` Ab ${feier.um} feiert das Personal hinten im Personalraum. Bei der Musik hört keiner, wenn vorne etwas umfällt.` : ''}`;
}

// kennt einen schon (Merker der Figur, um die es geht), oder eben nicht
export const freund = (...m) => ({ eins: m.map(x => ({ merk: x })) }), fremd = (...m) => ({ nicht: freund(...m) });
export const kittelDa = k => Object.entries(k.s.tasche).some(([d, n]) => n > 0 && REG.dinge.get(d)?.tags?.includes('kittel'));
// Pfeil dorthin (Wegweiser des Rahmens) und Ort auf dem Hotelplan
export const zeig = (k, ort) => { if (ort && ORTE[ort]) wirke({ kennt: ort, flag: { 'ziel-ort': ort } }, k); };
