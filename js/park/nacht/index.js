// Park-Welt, Paket „nacht“ (Idee 10): Nach Schluss gehört der Park der Familie. Übergabe: docs/park/nacht.md.
import { N, gehoert, minute, OFFEN, SPAET } from './nacht.js';
import fahrten from './fahrten.js';
import rennen from './rennen.js';
import uebung, { schlusswort } from './uebung.js';
import schicht from './schicht.js';
import nurnachts from './nurnachts.js';

const TEILE = [fahrten, rennen, uebung, schicht, nurnachts], alle = f => TEILE.flatMap(t => t[f] || []), eins = f => Object.assign({}, ...TEILE.map(t => t[f]));
export default {
  id: 'nacht', gehoert,
  figuren: alle('figuren'), punkte: alle('punkte'), schichten: alle('schichten'),
  ereignisse: [...alle('ereignisse'), { id: OFFEN, name: 'Der Park hat noch auf', still: true, chance: 0, dauer: 180 }, { id: SPAET, name: 'Der Park hatte länger auf', still: true, chance: 0, dauer: 540 }],
  daten: [...alle('daten'), { loese: { [OFFEN]: 180, [SPAET]: 540 } }],
  on: { minute(k) { minute(k); schlusswort(k); } },
  aktivitaeten: eins('aktivitaeten'), dinge: eins('dinge'), fahrzeuge: eins('fahrzeuge'), sammlungen: eins('sammlungen'),
  clean: r => ({ ...(+r?.best > 0 && { best: Math.min(999, +r.best) }), ...(+r?.uebung > 0 && { uebung: Math.min(99, Math.round(+r.uebung)) }) }), // Bestzeiten: Runde (Sekunden), Übung (Minuten)
};
