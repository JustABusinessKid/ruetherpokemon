// Park-Welt, Paket „nacht“: das Kartrennen in den Servicegängen. Eine Runde sind 599 Felder unter dem ganzen Park. Gegner ist Kalle (Nachtlogistik) im eigenen
// Kart. Gefahren wird wie überall mit Antippen; Pfeile am Boden zeigen den Weg, grüne Ladeschleifen schieben an, frisch gewischte Stellen bremsen (jede Nacht
// woanders). Wer gewinnt, bekommt beim nächsten Mal einen schnelleren Kalle. Nachts stehen die Karts auch ohne Rennen frei.
import { wirke, rnd, hashStr } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import GAENGE from '../karten/park-gaenge.gen.js';
import { N, nur, merk, TSCHUESS, zurueck, kasten, imBild } from './nacht.js';

export const KART = N('kart'), KARTE = 'park-gaenge', START = [365.5, 371.5], ZEIT = { zeit: ['21:00', '04:30'] };
const DO = N('doerte'), KA = N('kalle'), S0 = hashStr(N('rennen')), TEMPO = 3.9; // mal 3 Felder je Sekunde
// ---------- Strecke: aus den Mittellinien der Gänge (netz.gaenge der Karte), Punkt für Punkt aneinandergehängt ----------
const FOLGE = [[367.2, 371.9], [351.2, 371.9], [279.7, 360.1], [259.4, 330.4], [280.7, 226.2], [262.5, 187.5], [318.6, 194.5], [385.1, 194.5], [389.7, 214.5], [390.6, 218.7], [393.7, 282], [391.9, 350.9], [390.6, 361.7], [367.2, 371.8]];
const nah = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.2;
export const STRECKE = FOLGE.slice(1).reduce((pts, ziel, i) => {
  const von = FOLGE[i], g = GAENGE.netz.gaenge.map(q => q.linie).find(l => (nah(l[0], von) && nah(l.at(-1), ziel)) || (nah(l[0], ziel) && nah(l.at(-1), von)));
  if (!g) throw new Error(`nacht: kein Gang von ${von} nach ${ziel}`);
  return [...pts, ...(nah(g[0], von) ? g : [...g].reverse())];
}, []).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.3);
const LAENGE = STRECKE.map((p, i, a) => (i ? Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0)).reduce((s, d) => [...s, (s.at(-1) || 0) + d], []);
export const RUNDE = LAENGE.at(-1);
export function punkt(d) { // Feld und Richtung nach d Feldern
  d = Math.max(0, Math.min(RUNDE - 0.01, d)); let i = 1; while (LAENGE[i] < d) i++;
  const a = STRECKE[i - 1], b = STRECKE[i], l = LAENGE[i] - LAENGE[i - 1], f = (d - LAENGE[i - 1]) / l, r = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, r };
}
// wie weit ist einer, der bei (x, y) steht? Gesucht nur in der Nähe des letzten Werts: Wer abkürzt, kommt nicht voran
export function weit(x, y, d0) { let b = d0, w = 9; for (let d = Math.max(0, d0 - 8); d < Math.min(RUNDE, d0 + 34); d += 0.5) { const p = punkt(d), q = Math.hypot(p.x - x, p.y - y); if (q < w) { w = q; b = d; } } return w < 4 ? b : d0; }
const TORE = [['Verteiler', 89], ['Kreuzung M4', 125], ['Sicherheitszentrale', 275], ['Kreuzung D2', 332], ['Kreuzung D3', 398], ['Kreuzung P1', 423], ['Polarlichterhalle', 486], ['Kantine', 566]];
// Schleifen und Pfützen dieser Nacht: Strecke in 24 Stücke, zwei von dreien haben etwas
export const belag = tag => Array.from({ length: 24 }, (_, i) => ({ d: 30 + i * 23 + rnd(tag, S0 + i) * 9, seite: Math.floor(rnd(tag, S0 + i, 2) * 3) - 1, art: rnd(tag, S0 + i, 3) < 0.36 ? 'nass' : rnd(tag, S0 + i, 3) < 0.8 ? 'schub' : null })).filter(b => b.art).map(b => { const p = punkt(b.d), [v, z] = [punkt(b.d - 5).r, punkt(b.d + 5).r]; if (v[0] * z[0] + v[1] * z[1] < 0.995) b.seite = 0; /* in der Kurve liegt es in der Mitte, sonst läge es in der Wand */ return { ...b, x: p.x - p.r[1] * b.seite * 0.8, y: p.y + p.r[0] * b.seite * 0.8 }; });
// Kalle: Felder nach t Sekunden. Stufe 0 bis 3; an den Kreuzungen geht er vom Gas, auf gerader Strecke zieht er an
const KALLE = [7.2, 8.1, 8.9, 9.6];
export const kalle = (t, stufe) => Math.min(RUNDE, Math.max(0, KALLE[stufe] * (t - 0.9 + Math.sin(t * 0.55) * 0.5)));
export const stufe = s => Math.min(3, s.merk[DO]?.siege || 0);

let R = null, BE = null; // laufendes Rennen: { t, d, tor, schub, nass, stufe, ziel } · Belag der Nacht { tag, l }
export const rennen = () => R;
const zeit = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')},${Math.floor(t * 10 % 10)}`;
const kurz = t => zeit(t).slice(0, -2);
function los(k) {
  R = { t: -3.6, d: 0, tor: 0, schub: 0, nass: 0, stufe: stufe(k.s), rufe: 0 };
  wirke({ versetze: { karte: KARTE, at: [Math.floor(START[0]), Math.floor(START[1])] }, steig: KART }, k);
}
function ziel(c) {
  const k = c.kx({ f: { id: DO } }), t = R.t, sieg = kalle(t, R.stufe) < RUNDE, m = (k.s.merk[DO] ||= {}), P = (k.s.pakete.nacht ||= {}), best = !P.best || t < P.best;
  if (best) P.best = Math.round(t * 10) / 10;
  m.rennen = (m.rennen || 0) + 1; if (sieg) m.siege = (m.siege || 0) + 1; m.letztes = sieg ? 'sieg' : 'zweiter'; m.zeit = t;
  wirke({ laune: sieg ? 14 : 5, zaehle: N('rennen'), effekt: { art: sieg ? 'jubelt' : 'steigt', was: 'stern', gruppe: true }, tagebuch: `Kartrennen unter dem Park: ${sieg ? 'vor Kalle im Ziel' : 'Zweiter. Von zweien'}, ${zeit(t)} Minuten.`,
    sagt: sieg ? `Ziel! ${zeit(t)}. Kalle ist ${Math.max(1, Math.round((RUNDE - kalle(t, R.stufe)) / 9))} Sekunden hinter euch und hat Gründe.` : `Ziel. ${zeit(t)}. Kalle trinkt schon.${best ? ' Trotzdem eure beste Zeit.' : ''}` }, k);
  if (sieg) { wirke(nur('kart'), k); if (m.siege === 1) wirke({ gib: { [N('wimpel')]: 1 } }, k); if (m.siege === 4) wirke({ sats: 1500, sagt: 'Vier Siege. Dörte malt eine Startnummer auf euer Kart: die 1.' }, k); }
  R = null; c.fertig(k);
}
export const schicht = {
  id: 'nacht-rennen', karten: [KARTE],
  geht() { R = null; },
  tuer: () => (R ? 'Jetzt keine Tür. Kalle hält auch nicht an.' : null),
  takt(c, dt) {
    if (BE?.tag !== c.L.tag) BE = { tag: c.L.tag, l: belag(c.L.tag) };
    if (!R) return;
    const u = c.u, st = c.v.st;
    if (c.s.in !== KART) { if (R.t > -3) { R = null; c.sag('Ausgestiegen. Kalle hupt im Vorbeifahren.', 2600); } else if ((R.wartet = (R.wartet || 0) + dt) > 3000) R = null; else return; return; }
    const alt = R.t; R.t += dt / 1000;
    if (R.t < 0) { for (const q of st.units) { q.path = []; q.goal = null; } const n = Math.ceil(-R.t); if (n <= 3 && Math.ceil(-alt) !== n) c.sag(`${n} …`, 800); return; }
    if (alt < 0) c.sag('Los! Den Pfeilen nach.', 1600);
    R.d = weit(u.x, u.y, R.d); R.schub = Math.max(0, R.schub - dt); R.nass = Math.max(0, R.nass - dt);
    for (const b of BE.l) if (Math.hypot(b.x - u.x, b.y - u.y) < 1.15 && R.auf !== b) { R.auf = b; if (b.art === 'schub') { R.schub = 1500; c.effekt({ art: 'steigt', was: 'stern', n: 3, ms: 900, gruppe: true }); } else { R.nass = 1100; c.effekt({ art: 'spritzt', gruppe: true, farbe: '#9fd0ea' }); } }
    st.speedMult *= R.nass ? 0.5 : R.schub ? 1.5 : 1;
    while (R.tor < TORE.length && R.d > TORE[R.tor][1]) { const v = kalle(R.t, R.stufe) - R.d; c.sag(`${TORE[R.tor][0]}. ${v > 0 ? `Kalle liegt ${Math.max(1, Math.round(v * 1.28))} m vorn.` : `${Math.max(1, Math.round(-v * 1.28))} m Vorsprung.`}`, 1800); R.tor++; }
    if (R.d > RUNDE - 3) return ziel(c);
    if (R.t > 240) { R = null; c.sag('Vier Minuten. Kalle ist wieder bei der Arbeit. Das Rennen ist vorbei, das Kart gehört euch noch.', 3600); }
  },
  boden(g, c) {
    const T = c.TILE, V = c.view, nachts = c.L.min >= 1260 && c.L.min < 1710;
    if (!nachts) return;
    for (const b of BE?.l || []) if (imBild(V, b.x, b.y, 2)) { const K = kasten(g, T, b.x, b.y), p = 0.5 + 0.5 * Math.sin(c.t / 160 + b.d);
      if (b.art === 'schub') { K('#0E2A22', -15, -13, 30, 26); for (const [x, y, w, h] of [[-13, -11, 26, 3], [-13, 8, 26, 3], [-13, -11, 3, 22], [10, -11, 3, 22]]) K(`rgba(80,255,170,${0.45 + p * 0.5})`, x, y, w, h); K(`rgba(80,255,170,${0.3 + p * 0.6})`, -4, -4, 8, 8); }
      else { K('rgba(150,205,235,.55)', -16, -9, 32, 18); K('rgba(150,205,235,.4)', -11, -14, 22, 28); K('rgba(255,255,255,.75)', -9, -6, 9, 2); K('rgba(255,255,255,.6)', 3, 4, 7, 2); } }
    if (imBild(V, 363, 371.5, 3)) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) kasten(g, T, 363 + j * 0.25, 370 + i * 0.5)((i + j) % 2 ? '#F4EFE4' : '#1A1E22', 0, 0, 8, 16); // Start und Ziel, mit Kreide und Farbe
    if (R) for (let d = Math.floor(R.d / 3) * 3 + 3; d < Math.min(RUNDE, R.d + 32); d += 3) { const p = punkt(d), a = 0.85 - (d - R.d) / 44; if (!imBild(V, p.x, p.y, 1)) continue; g.save(); g.translate(p.x * T, p.y * T); g.rotate(Math.atan2(p.r[1], p.r[0])); for (const [f, z] of [['rgba(20,22,26,.55)', 2], [`rgba(255,214,60,${Math.max(0.55, 1.15 * a * (0.85 + 0.15 * Math.sin(c.t / 120 - d)))})`, 0]]) { g.fillStyle = f; for (let i = 0; i < 5; i++) { g.fillRect(-10 + i * 5 - z, -20 + i * 4 - z, 8 + z * 2, 5 + z * 2); g.fillRect(-10 + i * 5 - z, 15 - i * 4 - z, 8 + z * 2, 5 + z * 2); } } g.restore(); }
  },
  figuren(g, c) { // Kalle sitzt nachts immer in seinem Kart: am Start, oder er fährt gerade
    if (c.L.min < 1260 || c.L.min >= 1710) return;
    const p = R && R.t > 0 ? punkt(kalle(R.t, R.stufe)) : { x: 366.5, y: 370.4, r: [-1, 0] }, x = p.x - p.r[1] * 0.8, y = p.y + p.r[0] * 0.8; if (!imBild(c.view, x, y, 3)) return;
    const K = kasten(g, c.TILE, x, y), l = p.r[0] < 0 ? -1 : 1, w = R && R.t > 0 ? Math.sin(c.t / 40) : 0, q = (f, a, b, w, h) => K(f, l > 0 ? a : -a - w, b, w, h);
    K('rgba(6,10,14,.35)', -22, 9, 44, 7); q('#12181C', -22, -4, 44, 16); q('#C8452E', -20, -2 + w, 40, 10); q('#F4EFE4', 8, -2 + w, 11, 4); q('#12181C', -18, 8, 9, 9); q('#12181C', 9, 8, 9, 9); q('#9AA0A6', -15, 11, 3, 3); q('#9AA0A6', 12, 11, 3, 3); q('#FFF3C4', 20, 0, 4, 5);
    q('#12181C', -10, -20 + w, 16, 18); q('#F2994A', -8, -18 + w, 12, 14); q('#EDB48E', -7, -31 + w, 11, 12); q('#28282F', -8, -34 + w, 13, 6); q('#28282F', 4, -30 + w, 5, 2); q('#12181C', 0, -27 + w, 2, 2); q('#EDB48E', 4, -12 + w, 8, 4);
  },
  licht(c) { const o = c.hell?.dunkel > 0 && BE ? BE.l.filter(b => b.art === 'schub' && imBild(c.view, b.x, b.y, 3)).slice(0, 12).map(b => [b.x, b.y, 2, [0.4, 1, 0.7], 0.6]) : []; return o; },
  kronen(g, c) { if (R && c.u) c.v.label?.(c.u.x * c.TILE, c.u.y * c.TILE - 44, R.t < 0 ? 'Gleich geht es los' : `${kurz(R.t)} · ${kalle(R.t, R.stufe) > R.d ? 'Zweiter' : 'Vorn'} · noch ${Math.round((RUNDE - R.d) * 1.28)} m`, '#FFFFFF', 15); },
};

// ---------- Dörte (Fuhrpark Nacht), die Zeitentafel, Kalle ----------
const doerte = {
  id: DO, name: 'Dörte', zeigName: true, look: { hemd: '#3FC1B0', hose: '#28282F', haar: '#B5532E', brille: true, hand: 'klemmbrett', kurz: false }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, { von: '21:00', ort: 'park-gaenge.kart-depot', tut: 'lädt Karts' }, { von: '04:30', weg: true }],
  nah: [{ wenn: { traegt: N('jacke') }, r: 5, sagt: 'Schöne Jacke. Euch sieht man wenigstens, bevor man euch überfährt.', einmal: 'tag' }, { r: 5, sagt: ['Hier fährt keiner Rennen. Rennen fahren ist verboten. In vier Minuten geht das nächste los.', 'Karts laden. Finger weg vom roten Stecker.'], einmal: 'tag' }],
  rede: [
    { wenn: { merk: { letztes: 'sieg' }, einmal: N('sieg-gesehen') }, sagt: k => `${zeit(merk(k, 'doerte').zeit || 0)}. Kalle sucht den Fehler am Kart. ${stufe(k.s) < 3 ? 'Beim nächsten Mal dreht er die Drossel heraus, das hat er schon gesagt.' : 'Mehr gibt sein Motor nicht her. Er auch nicht.'}`, wirkung: { einmal: N('sieg-gesehen') }, wahl: [{ text: 'Revanche für ihn', wirkung: k => los(k), sagt: 'Aufstellung!' }, TSCHUESS] },
    { sagt: k => { const m = merk(k, 'doerte'); return !m.rennen ? 'Offiziell werden hier nachts Karts geladen. Inoffiziell: einmal unter dem ganzen Park herum, siebenhundertsiebzig Meter. Kalle fährt seit neun Jahren und hält das für eine Karriere.' : m.letztes === 'zweiter' ? 'Zweiter ist bei zwei Leuten ein starkes Wort. Noch mal?' : 'Da seid ihr ja. Kalle übt schon Kurven. Im Stehen.'; }, wahl: [
      zurueck('doerte'),
      { text: 'Gegen Kalle fahren', sagt: 'Aufstellung! Antippen, wohin. Je weiter vorn, desto schneller. Grüne Schleifen schieben, nasse Stellen nicht.', wirkung: k => los(k) },
      { text: 'Nur ein Kart leihen', sagt: 'Die 7 ist geladen. Hinten rechts zieht sie. Bringt sie bis halb fünf zurück, dann hat es sie nie gegeben.', wirkung: { versetze: { karte: KARTE, at: [369, 371] }, steig: KART } },
      { text: 'Suppe?', wenn: { einmal: N('suppe') }, zeige: 'immer', sperre: 'Leer. Morgen wieder. Linsen.', sagt: 'Aus der Thermoskanne, reihum, ein Becher für alle. Das ist die Kantine der Nacht. Kostet nichts, das ist ja das Verdächtige.', wirkung: { einmal: N('suppe'), satt: 28, erholung: 4, laune: 4, dauert: 6, ...nur('suppe') } },
      TSCHUESS] }],
};
export default {
  figuren: [doerte], schichten: [schicht],
  daten: [nur('kart'), { gib: { [N('wimpel')]: 1 } }],
  punkte: [
    { id: KA, name: 'Kalle, Nachtlogistik', karte: KARTE, at: [366, 370], wenn: [ZEIT, () => !R], rede: [
      { wenn: k => merk(k, 'doerte').letztes === 'sieg', sagt: ['Der linke Reifen. Es war der linke Reifen.', 'Ich habe euch gewinnen lassen. Ihr wart so spät dran.'], wahl: [{ text: 'Natürlich' }, { text: 'Fahren wir', sagt: 'Dörte! Kreide!', wirkung: k => los(k) }] },
      { sagt: ['Ich liefere nachts Mehl aus. Vierzig Säcke, sieben Küchen. Zwischen Sack zwölf und Sack dreizehn fahre ich Rennen.', 'Neun Jahre ungeschlagen. Gut, bis letztes Jahr fuhr ich allein.'], wahl: [{ text: 'Fahren wir', sagt: 'Dörte! Kreide!', wirkung: k => los(k) }, TSCHUESS] }] },
    { id: N('tafel'), name: 'Zeiten, mit Kreide', karte: KARTE, at: [372, 367], wenn: ZEIT, rede: [{ sagt: k => { const b = k.s.pakete.nacht?.best, l = [['Kalle', 58.4], ['Dörte (rückwärts)', 91], ['Mehl, 40 Säcke', 143.2], ...(b ? [['Ihr', b]] : [])].sort((a, c) => a[1] - c[1]); return `Runde unter dem Park, ${Math.round(RUNDE * 1.28)} Meter. ${l.map(([n, t], i) => `${i + 1}. ${n} ${zeit(t)}`).join('. ')}.${b ? '' : ' Darunter ist Platz.'}`; }, wahl: [{ text: 'Aha' }] }] },
  ],
  fahrzeuge: { [KART]: { name: 'Kart 7', karte: KARTE, at: [370, 371], auf: 'land', tempo: TEMPO, zeichne: { form: 'caddy', farbe: '#3FC1B0' }, zeige: ZEIT, wenn: ZEIT, text: 'Geladen. Hinten rechts zieht es. Elektrisch, leise, und schneller, als auf dem Schild steht.', sperre: 'Tagsüber fahren die Karts Mehl. Ab neun Uhr abends fahren sie euch.' } },
  dinge: { [N('wimpel')]: { name: 'Wimpel „Gangmeister“', text: 'Aus einer Warnweste genäht. Kalle möchte ihn zurück. Er sagt es nicht, er schaut nur.', stapel: 1, zeichen: 'karte' } },
};
