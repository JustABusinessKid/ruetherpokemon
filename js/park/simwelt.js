// Park-Welt: die Brücke zur Simulation (js/park/sim/, Vertrag docs/park/sim.md), eingehängt als Paket „sim“. Sie rechnet die Parkminute aus der Urlaubszeit,
// treibt die Simulation in on.minute, hält ihren Stand in s.pakete.sim und sagt in der Welt, was wichtig ist. Pakete fragen sie über:
//   park(k)            → { lies(modul), befehl(modul, b), z, pruefe() } auf dem Stand dieser Minute (null, wenn es kein Modul gibt)
//   modus(k)           → 'casual' | 'simulation' · umschalten mit der Wirkung { flag: { 'sim-modus': 'simulation' } }
//   vorfaelle(k)       → die letzten Ereignisse [{ tag, minute, modul, art, ort, schwere, text }], das jüngste zuletzt
//   parkzeit(l, tag0)  → { tag, minute } der Simulation zur Lage l
import { PARK } from './daten.gen.js';
import { simulation, MODULE } from './sim/index.js';
import { GEWITTER_KM } from './sim/sicherheit/regeln.js';
import { nochBlitze } from './wetter.js';

const TAG = 1440, SEED = 2027, STUNDE = 60, GROB = 30, MELDE_AB = 3, MERKT = 60;
export const MODUS = 'sim-modus';
export const modus = k => (k.s.flags[MODUS] === 'simulation' ? 'simulation' : 'casual'); // Casual: Der Park führt sich selbst, bis jemand ihn übernimmt

// Ein Urlaubstag geht von 05:30 bis 05:00 (Minuten 330 bis 1740), ein Parktag von 0 bis 24 Uhr: Ab Mitternacht zählt die Simulation schon den nächsten Tag.
// Tag 1 der Simulation ist ein Montag wie dort (1.2.2027): tag0 ist der Montag der Woche, in der die Gruppe zum ersten Mal da ist. Die halbe Stunde von 05:00 bis
// 05:30, in der die Anlieferung kommt, gibt es auf der Weltuhr nicht; beim Tageswechsel (04:59 → 05:30) rechnet schritt() sie mit.
export const parkzeit = (l, tag0) => { const m = Math.floor(l.min); return { tag: l.tag - tag0 + 1 + Math.floor(m / TAG), minute: m % TAG }; };
const wetterVon = ({ regen, gewitter, schnee, gewitterKm }) => ({ sorte: gewitter ? 'gewitter' : regen ? 'regen' : schnee ? 'schnee' : 'sonne', gewitterKm: gewitterKm != null ? Math.round(gewitterKm) : gewitter ? 3 : null }); // es gilt das Wetter der Welt (WELT.wetter)

let bauer = Object.keys(MODULE).length ? simulation : null;
export const setSimulation = f => { bauer = f; lebt = null; }; // Tests: eine andere Simulation (ctx => { z, tick, lies, befehl, pruefe, speichern }), null: keine
let lebt = null; // { z: das Paketfach, zu dem sie gehört, S: die laufende Simulation, k: Kontext des letzten Schritts, laut: jetzt Gerechnetes wird auch gesagt }
function starte(z) {
  const mit = stand => bauer({ PARK, seed: SEED, stand, get modus() { return modus(lebt.k); }, lies: was => (was === 'wetter' ? wetterVon(lebt.k.l.wetter) : null), melde: e => ereignis(z, e) });
  if (z.stand) try { return mit(z.stand); } catch (e) { console.warn('Park-Simulation: Der gespeicherte Stand passt nicht mehr, sie beginnt neu.', e); }
  return mit(null);
}
function ereignis(z, { tag, minute, modul, art, ort, schwere = 1, text = '' }) {
  if (!text) return;
  z.log.push({ tag, minute, modul, art, ort: typeof ort === 'string' ? ort : '', schwere, text }); if (z.log.length > MERKT) z.log.shift();
  if (schwere >= MELDE_AB && lebt.laut) lebt.k.meld.push({ art: 'text', text });
}
const gueltig = z => z && Number.isInteger(z.tag0) && Number.isInteger(z.bis) && z.bis >= 0;
function schritt(k) { // bis: die nächste Parkminute, die noch zu rechnen ist (gezählt ab Tag 1, 0 Uhr)
  const { s, l } = k; let z = s.pakete.sim;
  const um = () => { const p = parkzeit(l, z.tag0); return (p.tag - 1) * TAG + p.minute; };
  if (!gueltig(z)) { z = s.pakete.sim = { v: 1, tag0: l.tag - l.wt, bis: 0, blitz: false, stand: null, log: [] }; z.bis = um() - um() % TAG; } // erster Besuch: der heutige Tag ab 0 Uhr
  if (lebt?.z !== z) { lebt = { z, S: null, k, laut: false }; lebt.S = starte(z); }
  lebt.k = k;
  // Die Module rechnen nur vorwärts, ein Tag zweimal zählte doppelt. Steht die Uhr hinter dem schon Gerechneten, wartet der Park bis zu einer Stunde, bis sie es einholt
  // (das Handy stellt seine Uhr nach). Ist es mehr (Event-Datum zurückgestellt), rückt tag0 um ganze Wochen: Es folgt der nächste Parktag mit diesem Wochentag
  let jetzt = um(); const voraus = z.bis - 1 - jetzt;
  if (voraus > STUNDE) { z.tag0 -= 7 * Math.ceil(voraus / (7 * TAG)); jetzt = um(); } else if (voraus >= 0) return lebt.S;
  const rechne = ende => { while (z.bis < ende) { // lange Strecken (Schlaf, erster Besuch) in halben Stunden, die letzte Stunde und den Alltag Minute für Minute
    const ab = z.bis, dt = ab % GROB === 0 && jetzt - ab >= STUNDE + GROB ? GROB : 1;
    z.bis += dt; // vor dem Takt: Wirft ein Modul, hängt die Simulation nicht für immer an dieser Minute
    lebt.laut = jetzt - ab < STUNDE; // was im Schlaf geschah, steht im Protokoll und wird nicht durchgesagt
    lebt.S.tick({ tag: Math.floor(ab / TAG) + 1, minute: ab % TAG, dt });
  } };
  if (jetzt - z.bis > TAG) { if (z.stand) rechne(Math.ceil(z.bis / TAG) * TAG); z.bis = jetzt - jetzt % TAG; } // länger als einen Tag weg: den angefangenen Tag zu Ende, dann mit dem heutigen um 0 Uhr weiter
  const km = wetterVon(l.wetter).gewitterKm, blitzt = km != null && km < GEWITTER_KM; // dieselbe Grenze wie bei den Bahnen: Sie sperren und die Zentrale warnt in derselben Minute
  if (blitzt !== z.blitz) { z.blitz = blitzt; const blitzMin = !l.fest && nochBlitze(l.tag, l.min); if (blitzt) lebt.S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gewitter', ...(blitzMin && { blitzMin }) }); }
  rechne(jetzt + 1);
  z.stand = lebt.S.speichern();
  return lebt.S;
}
export const park = k => (bauer ? schritt(k) : null);
export const vorfaelle = k => k.s.pakete.sim?.log ?? [];

const zahl = (v, d = 0) => (Number.isFinite(v) ? v : d), wort = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
export default {
  id: 'sim',
  on: { minute: k => { park(k); } },
  // Der Stand der Module gehört der Simulation: Passt er nicht, beginnt sie neu (starte). Geprüft wird hier nur die Hülle
  clean(raw) {
    if (!gueltig(raw)) return null;
    return { v: 1, tag0: raw.tag0, bis: raw.bis, blitz: raw.blitz === true, stand: raw.stand && typeof raw.stand === 'object' && !Array.isArray(raw.stand) ? raw.stand : null,
      log: (Array.isArray(raw.log) ? raw.log : []).filter(e => e && typeof e === 'object' && typeof e.text === 'string').slice(-MERKT).map(e => ({ tag: zahl(e.tag), minute: zahl(e.minute), modul: wort(e.modul, 24), art: wort(e.art, 48), ort: wort(e.ort, 64), schwere: zahl(e.schwere, 1), text: e.text.slice(0, 240) })) };
  },
};
