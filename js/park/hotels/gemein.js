// Park-Welt, Paket „hotels“: was alle Teile brauchen. Eigener Stand (s.pakete.hotels), Zimmerrechnung, Schlafen und die Rechnung des Morgens.
import { wirke, rnd, hashStr, satsJeEuro, hat, gib, minuten } from '../../ibiza/kern.js';
export { ZUSATZ_ORTE as ORT_IST } from '../orte/index.js';

export const SUITE = 'park-hafenhotel-og5.zimmer-528', HAUS = 'park-hafenhotel', POLAR = 'park-polarhotel';
export const VERSTECKE = ['maschinenkammer', 'untergrundgrotte', 'unterwasserkapsel', 'kanalgrotte', 'wasserfall', 'wasserfallgrotte', 'wurzelhoehle', 'dschungelversteck', 'grabkammer', 'herz-der-pyramide', 'eishoehle'];
export const parkName = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const sag = (k, text) => text && wirke({ sagt: text }, k);
export const jeTag = (k, l, salz) => l[Math.floor(rnd(k.l.tag, hashStr(String(salz))) * l.length)]; // je Urlaubstag ein anderer Eintrag, nach dem Laden derselbe
export const uhr = (von, bis) => (bis >= von ? [von, bis] : bis <= '05:00' ? [von, bis] : [[von, '05:00'], ['05:30', bis]]); // Zeitraum über Nacht: Der Urlaubstag endet um fünf

// ---------- Stand ----------
// auf: Versteck → Urlaubstag, an dem die Tür zum ersten Mal aufging · da: betreten · abend, frueh: Tag, an dem man den Abend bzw. Morgen dort erlebt hat · schlief: Zahl der Nächte
// nacht: gebuchte Nacht { wo, tag, von } · durch: einmal durch diese Tür { wo, tag, min } · zettel: Zimmerrechnung [{ tag, was, euro }] · bar: Minibar { posten: genommen }
// wunsch: Gast, der gerade auf ein Kissen wartet { ort, tag } · kissen: heute versorgte Zimmer { tag, orte } · gemacht: Tag, an dem Swantje in der Suite war · hupferl: Tag, an dem es gefunden wurde
const zahl = (v, max = 1e6) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : 0);
const ding = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const jeVersteck = v => Object.fromEntries(VERSTECKE.filter(id => zahl(ding(v)[id])).map(id => [id, zahl(ding(v)[id])]));
const wo = v => (v === 'suite' || VERSTECKE.includes(v) ? v : null);
export function clean(raw) {
  const r = ding(raw), n = ding(r.nacht), d = ding(r.durch), w = ding(r.wunsch), ort = v => (typeof v === 'string' && /^park-(hafen|polar)hotel-og\d\.zimmer-\d{3}$/.test(v) ? v : '');
  return {
    ...Object.fromEntries(['auf', 'da', 'abend', 'frueh', 'schlief', 'sack'].map(key => [key, jeVersteck(r[key])])),
    nacht: wo(n.wo) ? { wo: n.wo, tag: zahl(n.tag), von: zahl(n.von, 1740) } : null,
    durch: wo(d.wo) ? { wo: d.wo, tag: zahl(d.tag), min: zahl(d.min, 1740) } : null,
    zettel: (Array.isArray(r.zettel) ? r.zettel : []).filter(z => z && typeof z.was === 'string' && zahl(z.euro)).slice(-60).map(z => ({ tag: zahl(z.tag), was: z.was.slice(0, 60), euro: zahl(z.euro, 9999) })),
    wunsch: ort(w.ort) ? { ort: w.ort, tag: zahl(w.tag) } : null, kissen: { tag: zahl(ding(r.kissen).tag), orte: (Array.isArray(ding(r.kissen).orte) ? r.kissen.orte : []).filter(ort).slice(0, 9) }, gemacht: zahl(r.gemacht), hupferl: zahl(r.hupferl),
    bar: Object.fromEntries(Object.entries(ding(r.bar)).filter(([key, v]) => /^hotels-[a-z-]{1,40}$/.test(key) && zahl(v)).slice(0, 20).map(([key, v]) => [key, zahl(v, 9)])),
  };
}
export const P = k => (k.s.pakete.hotels = k.s.pakete.hotels?.zettel ? k.s.pakete.hotels : clean(k.s.pakete.hotels));

// ---------- Zimmerrechnung: Was man im Haus isst und trinkt, wird angeschrieben; bezahlt wird an der Rezeption, alles auf einmal ----------
export const schreibAn = (was, euro) => k => { const p = P(k); p.zettel = [...p.zettel, { tag: k.l.tag, was, euro }].slice(-60); };
export const rechnung = k => P(k).zettel.reduce((n, z) => n + z.euro, 0);
export const inSats = (k, euro) => Math.round(euro * satsJeEuro(k));
export function bezahle(k) {
  const euro = rechnung(k), sats = inSats(k, euro);
  if (!euro) return sag(k, 'Auf der Rechnung steht nichts.');
  if ((k.env.sats?.get?.() ?? 0) < sats) return sag(k, 'Dafür reichen die Sats nicht. Frau Petersen schreibt es weiter an. Sie schreibt schön.');
  k.env.sats.take(sats); P(k).zettel = [];
  wirke({ tagebuch: `Zimmerrechnung bezahlt: ${euro} Euro. Das Hotel gehört uns. Die Rechnung auch.`, ruf: { hotel: 2 }, ton: 'coin', zaehle: 'hotels-bezahlt' }, k);
}

// Eins für jeden, der gerade da ist, und gleich angezogen
export const fuerAlle = id => [{ wirkung: { gib: { [id]: 1 } } }, { wirkung: k => { while (hat(k.s, id) < k.team.length) gib(k.s, id, 1); wirke({ trage: id }, k); } }];

// ---------- Schlafen ----------
export const bucht = (k, wo, um, liegt) => wirke({ schlafe: { um, liegt, vorher: k => { P(k).nacht = { wo, tag: k.l.tag, von: Math.floor(k.l.min) }; } } }, k);
// Wer hat heute Nacht wo geschlafen? Das Grundpaket gibt jede Nacht 40 Erholung; hier zählt, wie lange und wie gut. ruhe: so viel gibt dieses Bett in einer langen Nacht
export const nachtVon = (k, l) => l.filter(e => !e.um || minuten(e.um) > P(k).nacht.von); // was um drei geschah, hat nur erlebt, wer da schon lag
export function ausgeschlafen(k, ruhe) {
  const N = P(k).nacht, h = (1440 - N.von + k.l.min) / 60;
  return { h, plus: Math.round(Math.min(1, h / 7) * ruhe - 40) };
}
