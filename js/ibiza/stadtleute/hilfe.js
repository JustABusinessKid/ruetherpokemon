// Ibiza-Welt, Paket „stadtleute“: Kennungen, der eigene Teil im Spielstand und was alle Teile brauchen. Ohne DOM.
import { hat, wirke, rnd, hashStr, minuten, MIN_MS } from '../kern.js';
import { figur as bauFigur } from '../gaeste/bau.js';
import { LOKALE } from '../lokale/lokale.js';
import { L07 } from '../lokale/fein.js';
import { BAR_LISTE } from '../nachtleben/bars.js';

export const S = n => `stadtleute-${n}`, B = n => `ibiza-welt/stadtleute/${n}`, O = n => `stadt.${n}`;
export const STADT = { raum: 'stadt' };                                   // „in der Stadt“ (feste Kennung der Runde)
export const SIESTA = S('siesta'), KONTROLLE = S('kontrolle'), KREUZ = 'hafen-kreuzfahrt'; // KREUZ baut das Paket hafen
export const ALBUM = S('leute');
export const WEG = von => ({ von, weg: true });
export const RUETHER = ['christian', 'hildegard', 'micha', 'ramona', 'viktor'];
export const sammle = id => ({ [ALBUM]: S(`a-${id}`) });
export const jeTag = (k, salz, n) => Math.floor(rnd(k.l.tag, hashStr(salz)) * n);   // je Urlaubstag fest, für beide Spieler gleich
export const jetzt = k => k.l.tag * 1440 + Math.floor(k.l.min);

// Alle Figuren der Stadt bleiben nachts, wo ihr Plan sie hinstellt (ohne nachts: true gingen sie um halb eins in einen Hotelflügel).
// Kein Merkmal „gast“: Das würde sie zwischendurch durch das Resort bummeln lassen.
// Eine Runde führt nur durch Lokale und Bars, die in ihrer ganzen Zeit offen haben (Öffnungszeiten der Pakete lokale und nachtleben). Die Zeit einer Runde reicht
// bis zum nächsten Planeintrag, in einer Gruppe um die Streuung (versatz) länger. Was zu hat, fällt aus der Runde; vor einer verschlossenen Tür steht keiner herum.
// Ausnahme `liefert: true` (Lieferanten, Bäckerjunge): Die bringen ihre Kisten gerade dann, wenn noch zu ist.
// ponytail: ganz offen oder gar nicht. Wer ein Lokal nur einen Teil der Runde offen hat, teilt den Planeintrag an der Öffnungszeit (Muster: der Mann mit den Rosen).
export const AUF = Object.fromEntries([...[...LOKALE, L07].map(l => [O(`lokal-${l.nn}`), l.offen]), ...BAR_LISTE.map(b => [b.ort, [b.auf]])]);
export const offenIn = (ort, von, bis) => !AUF[ort] || AUF[ort].some(([a, z]) => minuten(a) <= von && bis <= minuten(z));
function nurOffen(x) {
  const zeiten = [...new Set(x.plan.map(e => minuten(e.von)))].sort((a, b) => a - b), streu = x.n > 1 && !x.zusammen ? x.versatz ?? 10 : 0;
  return x.plan.map(e => { if (!e.runde) return e; const von = minuten(e.von), bis = (zeiten.find(z => z > von) ?? von) + streu, runde = e.runde.filter(o => offenIn(o, von, bis)); return runde.length ? { ...e, runde } : e; });
}
export const figur = ({ liefert, ...x }) => bauFigur({ nachts: true, sonst: '…', ...x, ...(x.plan && !liefert && { plan: nurOffen(x) }) });

// ---------- Spielstand ----------
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, a, b, d = 0) => (Number.isFinite(+v) && v !== null && typeof v !== 'object' ? Math.max(a, Math.min(b, +v)) : d);
const kennung = v => (typeof v === 'string' && /^[a-z0-9-]{1,48}$/.test(v) ? v : '');
export function clean(raw) {
  const r = plain(raw) ? raw : {}, b = plain(r.beute) ? r.beute : null, h = plain(r.hut) ? r.hut : {};
  return {
    // Was ein Taschendieb gerade hat: Sats oder ein Ding. bemerkt: Die Gruppe weiß es. runden: so oft ist er schon weggerannt. Verfällt am nächsten Morgen
    beute: b ? { sats: num(b.sats, 0, 5000), ding: kennung(b.ding), tag: num(b.tag, 0, 1e7), ab: num(b.ab, 0, 1e10), bemerkt: num(b.bemerkt, 0, 1), runden: num(b.runden, 0, 9) } : null,
    klau: { tag: num(r.klau?.tag, 0, 1e7), n: num(r.klau?.n, 0, 9), eng: num(r.klau?.eng, 0, 99) },          // heute bestohlen · Minuten im Gedränge neben einem Dieb
    hut: { tag: num(h.tag, 0, 1e7), gesehen: num(h.gesehen, 0, 9), verloren: num(h.verloren, 0, 5000), klar: num(h.klar, 0, 1), gewonnen: num(h.gewonnen, 0, 1) }, // Hütchenspiel heute: wie lange zugesehen · Einsatz verloren · Komplize erkannt · mitgewonnen
    kari: (Array.isArray(r.kari) ? r.kari : []).map(kennung).filter(Boolean).slice(-6),                        // wen der Karikaturist schon gezeichnet hat (der letzte hängt)
  };
}
export const P = k => (k.s.pakete.stadtleute ||= clean());
export const sag = (k, text) => text && wirke({ sagt: text }, k);
export const heutig = (k, o) => { if (o.tag !== k.l.tag) { for (const key of Object.keys(o)) o[key] = 0; o.tag = k.l.tag; } return o; }; // Zähler, die je Urlaubstag neu beginnen
export { hat, wirke, rnd, hashStr, MIN_MS };
