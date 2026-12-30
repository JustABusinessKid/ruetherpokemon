// Park-Welt, Paket „leitstand“: der Investorenflug (Auftrag Kapitel 17, Ansicht 8). Neunzig Sekunden über alle vier Welten und durch die Gänge darunter, Moshe spricht dazu.
// Kein Film, sondern dieselbe Welt: Die Kamera wandert (schicht.blick), die Gruppe steht. Was unterwegs fährt, kocht und schneit, passiert gerade wirklich.
import { wirke } from '../../ibiza/kern.js';
import { dichte } from '../simwelt.js';
import { fliegbar } from '../betriebshof/haus.js';
import { flug as aufWeg, laenge } from '../nacht/uebung.js';
import { KANTEN, FELD } from '../gaenge/netz.js';
import { R, UNTEN } from '../gaenge/kart.js';

export const FLUG = 'leitstand-flug', SEK = 90, OBEN = 57; // so lange über der Erde, der Rest darunter
const zahl = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), km = (KANTEN.reduce((n, k) => n + k.l, 0) * FELD / 1000).toFixed(1).replace('.', ',');
const voll = (n, viele, leer) => (n > 20 ? viele(zahl(n)) : leer);
// [x, y, Name, was Moshe dazu sagt (n: Gäste, die dort gerade sind), Welt der Gästezählung]
const WEGE = {
  park: [[265.5, 363, 'Verteilerplatz', () => 'Meine Damen und Herren Investoren! Neunzig Sekunden, vier Welten, ein Keller. Anschnallen muss sich nur Ihr Geld.'],
    [253, 301, 'Reich der Maschinen', n => voll(n, z => `Das Reich der Maschinen. ${z} Gäste, und jeder hat an der Kasse schon genickt.`, 'Das Reich der Maschinen. Gerade leer. Ich sage dazu: Luft nach oben.'), 'maschinen'], [173, 290, 'Reich der Maschinen'],
    [181, 212, 'Hafenstadt', n => voll(n, z => `Die Hafenstadt. ${z} Leute am Meer, und das Meer haben wir selbst gebaut.`, 'Die Hafenstadt. Ein Meer ohne Küste. Das spart die ganze Küste.'), 'hafen'], [200, 178, 'Hafenstadt'],
    [316, 181, 'Dschungel', n => voll(n, z => `Der Dschungel. ${z} Gäste, und er wächst von selbst. Zeigen Sie mir eine Anlage, die das auch tut.`, 'Der Dschungel. Der wächst nachts weiter, ohne Zuschlag.'), 'dschungel'], [350, 163, 'Dschungel'],
    [396, 238, 'Polarlichterwelt', n => voll(n, z => `Die Polarlichterwelt. ${z} Gäste. Hier ist alles eingefroren, nur die Preise nicht.`, 'Die Polarlichterwelt. Alles eingefroren, nur die Preise nicht.'), 'polar'], [393, 282, 'Polarlichterwelt'],
    [395.5, 336, 'Fahrzeuglift', () => 'Und jetzt dahin, wo der Prospekt aufhört: unter die Erde.']],
  [UNTEN]: [[394, 336, 'Servicegänge', () => `${km} Kilometer Gänge. Oben wird gelacht, unten wird geliefert. Ich verkaufe beides.`], [393.5, 282, 'Servicegänge'], [390.5, 219, 'Servicegänge'], [385, 194.5, 'Servicegänge'], [319, 194.5, 'Servicegänge'],
    [262.5, 187.5, 'Sicherheitszentrale', () => 'Die Sicherheitszentrale. Hier sieht man alles, was etwas kostet. Winken Sie. Oder unterschreiben Sie.']],
};
const HIN = { park: { karte: 'park', at: [265.5, 363.5] }, [UNTEN]: { karte: UNTEN, at: [258, 194.5] } }; // unten wartet die Gruppe schon in der Zentrale, wo der Flug endet: Auf der Fahrbahn stünde sie im Weg
/** Wo der Flug nach t Sekunden ist: { karte, x, y, nr (Station), S (ihr Eintrag) }. Am Anfang und am Ende jeder Karte steht die Kamera kurz: Man soll sehen, wo man ist, und lesen können, was Moshe sagt */
export function lage(t) {
  const karte = t < OBEN ? 'park' : UNTEN, r = WEGE[karte], T = karte === 'park' ? OBEN : SEK - OBEN, s = karte === 'park' ? t : t - OBEN, f = Math.max(0, Math.min(1, (s - 2) / (T - (karte === 'park' ? 5 : 7)))), q = aufWeg(r, f * laenge(r));
  return { karte, x: q.x, y: q.y, S: q.bei };
}
let F = null; // { t, heim, sagte, frisch }
export const flug = {
  form: 'dauer', name: 'Investorenflug', quer: true, haltung: 'steht', min: SEK / 5, sek: SEK, abKnopf: 'Landen', wenn: k => fliegbar(k.l), sperre: 'Bei dem Wetter bleiben die Drohnen am Boden. Und die Investoren auch.',
  start: { effekt: { art: 'blende', gruppe: true, ms: 700 } },
  weit: (k, ms, lauf) => { F = lauf.flug ||= { t: 0, heim: { ...k.s.ort }, kennt: k.s.kennt.length }; F.frisch = 30; if (k.karte === lage(F.t).karte) { F.t += ms / 1000; F.wartet = ''; } return F.t / SEK; }, // solange die andere Karte lädt, steht die Zeit
  stand: k => { const S = F && lage(F.t).S, n = S?.[4] && dichte(k, S[4])?.personen; return S ? `${S[2]}${n ? ` · ${zahl(n)} Gäste` : ''}` : ''; },
  ende: k => heim(k, { laune: 3, sagt: 'Gelandet. Moshe zählt die Hände, die oben sind. Es ist seine.', ...(k.s.einmal['nie:leitstand-flug'] == null && { nie: 'leitstand-flug', tagebuch: 'Investorenflug: neunzig Sekunden über vier Welten und durch den Keller. Investiert hat keiner. Gestaunt schon.' }) }),
  abbruch: k => heim(k, { sagt: 'Gelandet. Moshe nennt das eine Gewinnmitnahme.' }),
};
function heim(k, w) { const o = F?.heim; if (o) k.s.kennt.length = Math.min(k.s.kennt.length, F.kennt); /* wer nur geschaut hat, war nicht dort */ F = null; if (k.karte !== UNTEN || o?.karte === UNTEN) R.um = null; wirke([{ wirkung: w }, ...(o ? [{ versetze: { karte: o.karte, at: [o.x, o.y] } }] : [])], k); } // at zählt Felder: genau das, auf dem man stand
export const schicht = {
  id: 'leitstand-flug',
  takt(c) {
    if (!F) { if (R.um && c.karte !== UNTEN) R.um = null; return; } if (F.frisch-- < 0) { F = R.um = null; return; } // der Flug ist nicht mehr da (anderer Spielstand, Welt verlassen)
    const L = lage(F.t), k = c.kx(); R.um = L.karte === UNTEN ? [L.x, L.y] : null; // unten fährt der Verkehr um die Kamera, nicht um die Gruppe: Sie war nie dort (gaenge/kart.js)
    if (c.karte !== L.karte) { if (F.wartet !== L.karte) { F.wartet = L.karte; wirke({ versetze: HIN[L.karte] }, k); c.fertig(k); } return; }
    if (L.S[3] && F.sagte !== L.S[2]) { F.sagte = L.S[2]; c.sag(`Moshe, über Funk: „${L.S[3](L.S[4] ? dichte(k, L.S[4])?.personen ?? 0 : 0)}“`, 5200); }
  },
  blick: karte => { const L = F && lage(F.t); return L?.karte === karte ? { x: L.x, y: L.y, zoom: karte === UNTEN ? 0.7 : 0.55 } : null; },
};
