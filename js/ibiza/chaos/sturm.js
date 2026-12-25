// Ibiza-Welt, Paket „chaos“, Punkt 22: der Sturm und das Fliegen mit dem Sonnenschirm. Der Sturm steht zweimal die Woche im Programm (er braucht keinen echten Regen,
// wind.js liest sturm: true), dazu hebt der Schirm an jedem windigen Tag ab (Wind ab Stufe 2, auch wenn es zuzieht oder regnet).
// Fliegen: Start am Schirmständer (Böe abwarten = höher), Fahrzeug chaos-schirm (auf: 'luft'); solange man hängt, treibt flug() die Gruppe mit L.wind, die Höhe sinkt nach Gewicht.
// Gelandet wird, wo man ist: Dach der Lobby, fremder Balkon, Badeinsel, Pool, Hecke, Hof hinter der Mauer. Die Weite steht an der Tafel.
import { wirke, hhmm, rnd, hashStr, gib, nimm, als } from '../kern.js';
import { ereignisseAm } from '../uhr.js';
import { windTag } from '../wind.js';
import { TON } from '../weltlauf/hilfe.js';
import { teil, an, sag, wer } from './stand.js';

const LUFTIG = { wind: 2 }, STURM = { ereignis: 'chaos-sturm' };
const TRAGE = { viktor: 0.55, christian: 0.92, hildegard: 1.05, ramona: 1.12, micha: 1 }; // wie gut der Schirm wen trägt
const naechster = k => { for (let d = 0; d < 7; d++) for (const { E, z } of ereignisseAm(k.l.tag + d, 1)) if (E.id === 'chaos-sturm' && (d || z.von > k.l.min)) return `${['heute', 'morgen'][d] || ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][(((k.l.tag + d) % 7) + 7) % 7]} ab ${hhmm(z.von)}`; return 'bald'; };
const wannWind = k => { const V = windTag(k.l.tag); return V.ab != null && k.l.min < V.ab ? `Heute ab etwa ${hhmm(V.ab)} wird es windig genug.` : `Der nächste angesagte Sturm: ${naechster(k)}.`; };

// ---------- Start ----------
// Der Satz kommt als Meldung: Mit dem Abheben geht das Gesprächsblatt zu
const LOS = '„Aussteigen“ heißt hier Loslassen: Ihr landet, wo ihr gerade seid. Antippen lenkt ein wenig.';
const start = (bonus, text) => k => { sag(k, `${text} ${LOS}`); teil(k).flug = Math.min(9, (2 + (k.l.wind.st > 2 ? 1.4 : 0) + bonus) * trag(k)); wirke({ einmal: 'chaos-geflogen', zaehle: 'chaos-flug', steig: 'chaos-schirm', ton: TON.schnuppe, effekt: { art: 'fliegt', gruppe: true, was: 'handtuch', n: 3, r: 3, pfuetze: false } }, k); };
export function trag(k) { const l = k.team.filter(p => p !== '*'); return l.length ? (l.reduce((a, p) => a + (TRAGE[p] ?? 1), 0) / l.length) * (1 - 0.06 * (l.length - 1)) : 1; }
const staender = (id, at, name, ort) => ({ id, karte: 'out', at, name, zeichen: 'hand', zeichne: { form: 'schirm', farbe: '#E0634C', gross: 3.5 }, rede: [
  { wenn: { nicht: LUFTIG }, sagt: k => `Ein großer Sonnenschirm, ${ort}. Bei richtigem Wind würde er abheben, und wer dranhängt, auch. ${wannWind(k)}` },
  { sagt: k => `Der Schirm zerrt am Ständer. Es weht nach ${windTag(k.l.tag).nach}, ${k.l.wind.st > 2 ? 'und zwar sehr' : 'aber ordentlich'}. Er will weg. Ihr könntet mit.`, wahl: [
    { text: 'Böe abwarten, dann springen', dauert: 3, chance: { basis: 0.72, kunst: 'ausdauer' }, gut: { wirkung: start(1.8, 'Eins. Zwei. JETZT. Der Boden wird klein.') }, schlecht: { wirkung: start(0, 'Es war die Böe vor der Böe. Ihr hebt ab, aber mit Zögern.') } },
    { text: 'Sofort losrennen', wirkung: start(0.6, 'Sechs Schritte, dann sind es keine Schritte mehr.') },
    { text: 'Zwei Schirme zusammenbinden (trägt auch Viktor)', chance: { basis: 0.6, kunst: 'technik' }, dauert: 5, gut: { wirkung: k => start(1.8 / Math.max(0.4, trag(k)) + 0.8, 'Mit einem Bademantelgürtel. Es sieht aus wie Luftfahrt.')(k) }, schlecht: { wirkung: start(0.2, 'Der Knoten hält. Der zweite Schirm nicht. Er fliegt schon mal vor.') } },
    { text: 'Festhalten und hierbleiben' }] }] });
const START = [['chaos-schirm-pool', [56, 109], 'Schirmständer am Pool', 'am großen Pool'], ['chaos-schirm-strand', [96, 180], 'Schirmständer am Strand', 'am Strand'], ['chaos-schirm-buehne', [92, 90], 'Schirmständer an der Bühne', 'hinter der Bühne']];

// ---------- Landen ----------
const ZIMMER = { 'wing-2000': ['wing-2000.zimmer-2102', 'wing-2000.zimmer-2108', 'wing-2000.zimmer-2114', 'wing-2000.zimmer-2116'], 'wing-3000': ['wing-3000.zimmer-3110', 'wing-3000.zimmer-3114'] };
const FLUEGEL = [['wing-2000', 29, 67, 65, 97], ['wing-3000', 56, 100, 81, 134]];
export const INSEL = [86, 203];
const drin = (x, y, a, b, c, d) => x >= a && x <= c && y >= b && y <= d;
// Wo kommt man herunter? Rein aus Karte und Stelle → { art, ... }
export function landeplatz(G, x, y, zahl = 0) {
  if (Math.hypot(x - INSEL[0], y - INSEL[1]) < 12 && G.wasser(x, y)) return { art: 'insel' };
  if (G.wasser(x, y)) return { art: y > 186 ? 'meer' : 'pool' };
  if (G.frei(x, y)) return { art: drin(x, y, 118, 36, 138, 56) || drin(x, y, 59, 30, 81, 45) ? 'hof' : 'frei' };
  if (drin(x, y, 55, 40, 83, 70)) return { art: 'dach', at: [Math.max(10, Math.min(36, Math.round(x - 45))), Math.max(4, Math.min(28, y > 62 ? 26 : Math.round(y - 38)))] };
  const F = FLUEGEL.find(([, a, b, c, d]) => drin(x, y, a, b, c, d));
  if (F) return { art: 'balkon', ort: ZIMMER[F[0]][zahl % ZIMMER[F[0]].length] };
  return { art: 'hecke' };
}
const WAS = {
  frei: [['Gelandet. Auf den Füßen. Es war keiner da, der es gesehen hat. Natürlich.', { laune: 6 }], ['Gelandet. Erst auf den Füßen, dann auf allem anderen. Der Schirm liegt obenauf.', { laune: 3, erholung: -4, zustand: { 'chaos-verwirbelt': 25 }, effekt: { art: 'bebt', gruppe: true, ms: 300 } }]],
  hof: [['Über die Mauer. Ihr steht auf einem Hof, auf dem Gäste nicht stehen. Ab hier: lässig gehen.', { laune: 8, sammle: { 'chaos-landungen': 'chaos-l-hof' } }]],
  dach: [['Auf dem Dach der Lobby. Das Personal braucht dafür einen Schlüssel. Ihr hattet einen Schirm.', { laune: 9, sammle: { 'chaos-landungen': 'chaos-l-dach' } }]],
  balkon: [['Ein fremder Balkon. Auf der Liege ein Handtuch, dahinter ein fremdes Zimmer. Zur Tür geht es mittendurch.', { laune: 5, sammle: { 'chaos-landungen': 'chaos-l-balkon' }, tat: { was: 'Auf einem fremden Balkon gelandet', schwere: 5, r: 5 } }]],
  insel: [['Platsch, dann Holz. Die alte Badeinsel. Seit Jahren abgetrieben, seit Jahren war keiner hier. Sie schwimmt noch: Man kann mit ihr zum Strand paddeln.', { laune: 12, nass: 60, sammle: { 'chaos-landungen': 'chaos-l-insel' } }]],
  meer: [['Im Meer. Der Schirm schwimmt besser als ihr.', { nass: 200, laune: 2, effekt: { art: 'spritzt', gruppe: true, n: 26, r: 3 }, sammle: { 'chaos-landungen': 'chaos-l-meer' } }]],
  pool: [['Mitten im Pool. Eine Zehn von der Dame auf Liege vier. Eine Zwei vom Poolboy.', { nass: 200, laune: 7, ruf: { englaender: 3 }, effekt: { art: 'spritzt', gruppe: true, n: 26, r: 3 }, sammle: { 'chaos-landungen': 'chaos-l-pool' } }]],
  hecke: [['In der Hecke. Sie war weich, dann nicht mehr. Ihr klettert auf der Seite heraus, die näher ist.', { laune: -2, erholung: -5, zustand: { 'chaos-verwirbelt': 30 }, effekt: { art: 'fliegt', gruppe: true, was: 'blatt', farbe: '#3CA050', n: 14, r: 2, pfuetze: false }, sammle: { 'chaos-landungen': 'chaos-l-hecke' } }]],
};
export const TAFEL = [['Ein Handtuch, unbemannt', 118], ['Herr Brinkmann (mit Hut)', 64], ['Kev', 47], ['Herr Brinkmann (ohne Hut)', 38], ['Dave, aus Versehen', 21]];
export const meter = felder => Math.round(felder * 1.4);
function gelandet(k, G, x, y, weite) {
  const p = teil(k), P = landeplatz(G, x, y, k.l.tag), m = meter(weite), bruch = P.art === 'frei' && rnd(k.l.tag, hashStr(`bruch${Math.round(x)}:${Math.round(y)}`)) < (k.l.wind.st > 2 ? 0.55 : 0.35), l = WAS[P.art], [text, W] = l[bruch ? 1 : 0];
  p.flug = 0;
  wirke({ steig: false }, k);
  if (P.art === 'dach') wirke({ versetze: { karte: 'dach-lobby', at: P.at } }, k);
  if (P.art === 'balkon') wirke({ versetze: { ort: P.ort, platz: 'liege' } }, k);
  sag(k, `${text} ${m} Meter.`); wirke(W, k);
  const alt = p.rekord.schirm.wert;
  if (m > alt) { p.rekord.schirm = { wert: m, wer: wer(k) }; const vor = TAFEL.filter(([, n]) => n >= m).length; wirke({ tagebuch: `${m} Meter mit dem Sonnenschirm geflogen. ${vor ? `Platz ${vor + 1} auf der Tafel.` : 'Rekord. Vor dem Handtuch.'}`, ...(m > 64 && { sammle: { 'chaos-momente': 'chaos-m-flug' } }) }, k); if (alt) sag(k, `Eigener Rekord: ${m} statt ${alt} Meter. Steht schon an der Tafel am großen Pool.`); }
  return P;
}
// Je Bild, solange die Gruppe am Schirm hängt (bild.js ruft auf): c.u wird mit dem Wind getragen, Antippen lenkt nur ein wenig. F = Zustand dieses Flugs, zx/zy = wo man zuletzt war
export function flug(c, dt, F) {
  const w = c.L.wind, u = c.u, G = c.W?.N?.G?.out;
  if (!u || !w || !G) return F;
  F ||= { x: u.x, y: u.y, h: teil({ s: c.s }).flug || 1.5, t: 0 };
  F.t += dt;
  const s = dt / 1000, boe = Math.max(0, Math.sin(F.t / 900)) * (w.st > 2 ? 0.5 : 0.25), v = (1.6 + w.st * 1.25) * (1 + boe), nx = u.x + w.x * v * s, ny = u.y + w.y * v * s;
  const rand = nx < 2 || ny < 2 || nx > G.w - 3 || ny > G.h - 3;
  if (!rand) { u.x = nx; u.y = ny; }
  F.h -= s * (0.5 - boe * 0.3) * (rand ? 4 : 1);
  F.zx = u.x; F.zy = u.y;
  if (F.h > 0) return F;
  lande(c, F);
  return null;
}
export function lande(c, F) { // von selbst, oder weil jemand losgelassen hat (ausgestiegen: Dann stehen alle schon auf dem nächsten freien Feld)
  const k = c.kx(), u = c.u, P = gelandet(k, c.W.N.G.out, Math.floor(F.zx), Math.floor(F.zy), Math.hypot(F.zx - F.x, F.zy - F.y));
  c.fertig(k);
  if (P.art === 'insel') { u.x = INSEL[0] + 0.5; u.y = INSEL[1] + 0.5; const q = c.kx(); wirke({ steig: 'chaos-badeinsel' }, q); c.fertig(q); } // das Aussteigen setzte alle ans Ufer
}

// ---------- Was der Sturm sonst mitnimmt ----------
// Hüte fliegen wirklich weg und liegen danach beim Strandgut (strandgut.js: die Stelle i); wer sie nicht findet, bekommt sie am nächsten Morgen an der Rezeption zurück
export function minute(k) {
  const p = teil(k);
  if (!(an(k, 'chaos-sturm') || k.l.wind.st > 2) || k.karte !== 'out' || k.s.in) return;
  for (const q of k.team.filter(x => x !== '*')) als(k.s, q, () => {
    const hut = k.s.an.kopf;
    if (!hut || p.hut.length >= 6 || k.rng() > 0.06) return;
    const i = Math.floor(rnd(k.l.tag, hashStr(hut), p.hut.length) * 12);
    nimm(k.s, hut, 1); p.hut.push({ ding: hut, i });
    sag(k, `${q[0].toUpperCase() + q.slice(1)}: „MEIN HUT!“ Er fliegt nach ${windTag(k.l.tag).nach}. Was der Sturm mitnimmt, liegt danach am Strand und in den Gärten.`);
    wirke({ effekt: { art: 'fliegt', gruppe: true, was: 'hut', n: 1, r: 7, pfuetze: false } }, k);
  });
}
export function hueteZurueck(k) { const p = teil(k), n = p.hut.length; for (const x of p.hut) gib(k.s, x.ding, 1); p.hut = []; if (n) sag(k, `An der Rezeption ${n > 1 ? 'liegen eure weggeflogenen Hüte' : 'liegt euer weggeflogener Hut'}. Jemand hat ${n > 1 ? 'sie' : 'ihn'} aus einer Palme geholt.`); }

const bestenliste = k => { const r = teil(k).rekord.schirm; return [...TAFEL, ...(r.wert ? [[`${r.wer} (ihr)`, r.wert]] : [])].sort((a, b) => b[1] - a[1]).map(([n, m], i) => `${i + 1}. ${n}: ${m} m`).join(' · '); };
export default {
  landung: WAS,
  punkte: [...START.map(([id, at, name, ort]) => staender(id, at, name, ort)),
    { id: 'chaos-flugtafel', karte: 'out', at: [59, 111], name: 'Tafel: Schirmflug', zeichen: 'karte', zeichne: { form: 'schild', farbe: '#3FC1B0', gross: 3 }, rede: [{ sagt: k => `„SCHIRMFLUG VERBOTEN.“ Darunter, von Hand, die Bestenliste. ${bestenliste(k)}.`, wahl: [{ text: 'Wann weht es das nächste Mal?', sagt: k => `${k.l.wind.st > 1 ? `Jetzt gerade. Nach ${windTag(k.l.tag).nach}.` : wannWind(k)} Schirme stehen am großen Pool, an der Bühne und am Strand.` }, { text: 'Wo kommt man da hin?', sagt: 'Darunter hat jemand eine Karte gemalt. Wind nach Norden, vom Pool aus: aufs Dach der Lobby. Nach Nordosten, von der Bühne: in den Wirtschaftshof. Nach Südwesten, von der Bühne: auf einen Balkon. Nach Süden, vom Strand: zur alten Badeinsel. Dick unterstrichen: „IM RICHTIGEN MOMENT LOSLASSEN.“' }, { text: 'Weitergehen' }] }] },
    { id: 'chaos-inselkiste', karte: 'out', at: [INSEL[0], INSEL[1] - 1], name: 'Kiste auf der Badeinsel', zeichen: 'hand', zeichne: { form: 'koffer', farbe: '#8A5D36', gross: 2.5 }, wenn: { fahrzeug: 'chaos-badeinsel', nicht: { gesammelt: { 'chaos-momente': 'chaos-m-insel' } } }, rede: [{ sagt: 'Eine Kiste, festgenagelt. Darin: ein Logbuch von 1998, eine Eröffnungsrede und 900 Sats in einer Socke.', wahl: [{ text: 'Alles mitnehmen', sagt: 'Die Rede ist gut. Sie dauert vier Seiten und erwähnt das Buffet elfmal.', wirkung: { sats: 900, sammle: { 'chaos-momente': 'chaos-m-insel' }, tagebuch: 'Auf der verschollenen Badeinsel gelandet. Aus der Luft. Mit einem Schirm.' } }, { text: 'Liegen lassen, für den Nächsten' }] }] }],
  ereignisse: [{ id: 'chaos-sturm', name: 'Sturm', sturm: true, ort: 'bossa', tage: ['do', 'so'], um: '12:45', dauer: 90, sperrt: { grund: 'Sturm', orte: ['pool-palace', 'pool-ovalada', 'volleyball', 'multisport', 'minigolf', 'strand-palace', 'strand-mitte', 'the-stage'] }, text: 'Sturm! Alles, was nicht festgebunden ist, fliegt. Schirme heben ab. Auch mit Gästen dran.', tagebuch: 'Sturm ohne einen Tropfen Regen. Dafür mit Sonnenschirmen.', wirkung: { ton: TON.durchsage, effekt: { art: 'bebt', gruppe: true } } }],
  ansagen: [{ phase: 'fruehstueck', wenn: { tag: ['do', 'so'] }, text: 'Sturmwarnung für heute, 12:45 bis 14:15 Uhr. Bitte halten Sie sich nicht an Sonnenschirmen fest. Oder gut.' }],
  fahrzeuge: {
    'chaos-schirm': { karte: 'out', at: [56, 109], name: 'Sonnenschirm im Flug', auf: 'luft', wenn: LUFTIG, zeige: () => false, weg: true, tempo: 0.35, sperre: 'Zu wenig Wind.', zeichne: { form: 'schirm', farbe: '#E0634C' } }, // gestartet wird am Schirmständer
    'chaos-badeinsel': { karte: 'out', at: INSEL, name: 'Die alte Badeinsel', auf: 'wasser', weg: true, tempo: 0.55, zeige: () => false, zeichne: { form: 'matratze', farbe: '#8A5D36' }, aus: { sagt: 'Die Badeinsel treibt wieder hinaus. Sie mag es ruhig.' } } },
  zustaende: { 'chaos-verwirbelt': { name: 'Verwirbelt', art: 'schlecht', erklaert: 'Bruchlandung. Alles dreht sich noch ein bisschen. Vergeht in einer halben Stunde.', tipp: 0.5, tempo: 0.9, sicht: { schwank: 0.3 }, sprueche: { alle: ['Wo ist unten?', 'Ich hab Blätter. Überall.'], viktor: ['Statistisch ist Fliegen sicher. Landen steht da nicht.'] } } },
  sprueche: [{ wenn: STURM, wer: 'hildegard', sagt: ['Haltet die Liegen fest! Und die Kekse!', 'Das war mein Handtuch. Das WAR mein Handtuch.'] }, { wenn: STURM, wer: 'viktor', sagt: 'Mich weht hier nichts um. Ich bin Kieser.' }, { wenn: STURM, wer: 'micha', sagt: 'Der Wind hat mehr Empfang als ich.' }, { wenn: STURM, wer: 'ramona', sagt: 'Da fliegt ein Schirm. Der war gratis. Hinterher!' }, { wenn: STURM, wer: 'christian', sagt: 'Auftrieb! Wie bei Bitcoin. Nur ehrlicher.' }],
};
