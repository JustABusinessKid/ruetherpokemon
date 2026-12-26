// Ibiza-Welt, Paket „ausflug“: Fahrpläne, Preise, Stand. Hin und zurück zwischen Hotel und Ibiza-Stadt mit Bus (Kreisel ↔ stadt.bushalt), Boot
// (Wassersport ↔ stadt.anleger) und Taxi (Vorfahrt ↔ stadt.taxistand). Alle Zeiten sind Urlaubsminuten. Stand: pakete.ausflug = { fahrt, daheim } (clean unten);
// Merker: ausflug-karte-tag (Tag, an dem die Tageskarte gilt), ausflug-taxi-stamm (Trinkgeld beim Taxifahrer).
import * as K from '../kern.js';

export const A = n => `ausflug-${n}`, B = n => `ibiza-welt/ausflug/${n}`;
export const STADT = ['stadt', 'stadt-kathedrale', 'stadt-museum', 'stadt-yacht', 'stadt-club', 'stadt-laden', 'stadt-lokal'];
export const IN_STADT = { raum: STADT }, IM_HOTEL = { nicht: IN_STADT };
export const inStadt = k => K.gilt(IN_STADT, k);
export const mein = k => (k.s.pakete.ausflug ||= {});
const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export const namen = l => und(l.map(K.rufname));
const RUETHER = ['christian', 'hildegard', 'viktor', 'micha', 'ramona'];
const ARTEN = ['bus', 'boot', 'taxi', 'nachtbus'];
export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, out = {};
  if (r.fahrt && ARTEN.includes(r.fahrt.art) && ['stadt', 'hotel'].includes(r.fahrt.nach)) out.fahrt = { art: r.fahrt.art, nach: r.fahrt.nach, schwarz: !!r.fahrt.schwarz };
  const wer = Array.isArray(r.daheim?.wer) ? [...new Set(r.daheim.wer.filter(w => RUETHER.includes(w)))] : [];
  if (wer.length) out.daheim = { wer, ort: 'lobby-palace', tag: Number.isFinite(r.daheim.tag) ? r.daheim.tag : 0, min: Number.isFinite(r.daheim.min) ? r.daheim.min : 600, da: Number.isFinite(r.daheim.da) ? r.daheim.da : 0 };
  return out;
}

// Wo es losgeht und wo man ankommt (Hotel: Orte aus orte.gen.js; Stadt: die drei Ankunftsorte des Stadtplans)
export const HOTEL = { bus: 'kreisel', boot: 'wassersport', taxi: 'vorfahrt-palace', nachtbus: 'kreisel' };
export const HAFEN = { bus: 'stadt.bushalt', boot: 'stadt.anleger', taxi: 'stadt.taxistand', nachtbus: 'stadt.bushalt' };
const reihe = (von, bis, takt) => { const l = []; for (let m = K.minuten(von); m <= K.minuten(bis) + 0.5; m += takt) l.push(m); return l; };
export const LETZTER_BUS = K.minuten('00:10'), LETZTES_BOOT = K.minuten('19:30'), NACHTBUS = K.minuten('02:30');
// min: Fahrzeit · preis: Sats für alle, die mitfahren (in der Stadt ist nichts inklusive, schon die Fahrt nicht)
export const FAHRT = {
  bus: { name: 'Bus', min: 25, preis: 120, beimFahrer: 150, hin: reihe('08:30', '23:30', 30), zurueck: reihe('06:10', '00:10', 30) },
  boot: { name: 'Boot', min: 35, preis: 450, hin: reihe('10:00', '19:00', 60), zurueck: reihe('10:30', '19:30', 60) },
  taxi: { name: 'Taxi', min: 12, preis: 900 },
  nachtbus: { name: 'Nachtbus', min: 40, preis: 200 },
};
export const TAGESKARTE = 300, STRAFE = 600, STREIFE_MIN = 15, EINSTIEG = 8; // der Bus steht so viele Minuten vor der Abfahrt da
export const naechste = (art, richtung, min) => FAHRT[art][richtung].find(m => m >= Math.floor(min)) ?? null;
export const steht = (art, richtung, min) => { const n = naechste(art, richtung, min); return n != null && n - min <= EINSTIEG; }; // Bus bzw. Boot ist gerade da
export const fenster = (art, richtung) => FAHRT[art][richtung].map(m => [K.hhmm(m - EINSTIEG), K.hhmm(m + 1)]); // Öffnungszeiten der Schlange
export const nachts = k => K.gilt({ zeit: ['00:00', '05:00'] }, k) || k.l.min < K.minuten('06:00');
// Was ausfällt: Flut im Hotel (die Straße am Kreisel steht unter Wasser) nimmt den Bus, Regen das Boot. Das Taxi fährt immer.
export const ausfall = (k, art) => ((art === 'bus' || art === 'nachtbus') && k.l.wetter?.flut ? 'flut' : art === 'boot' && (k.l.wetter?.regen || k.l.wetter?.flut) ? 'regen' : null);
export const karteGilt = k => K.hat(k.s, A('tageskarte')) > 0 && k.s.flags[A('karte-tag')] === k.l.tag;
export const taxiPreis = k => Math.max(300, FAHRT.taxi.preis * (nachts(k) ? 2 : 1) - (k.s.flags[A('taxi-stamm')] ? 150 : 0));
export const war = k => k.s.einmal[A('war-da')] != null;
export const tagesform = (k, salz, n) => Math.floor(K.rnd(k.l.tag * 97 + Math.floor(k.l.min / 30), salz) * n); // je Fahrt eine andere Szene, für beide Spieler dieselbe
