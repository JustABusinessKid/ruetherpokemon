// Isolierung für Tests, die genau zählen (Figuren, Ereignisse, Sammlungen, Geräusche): Danach steht in der Registry nur noch das Grundpaket
// und was hier genannt ist, so als wären alle anderen Pakete leer. Im Spiel und in den Prüfungen der Pakete läuft immer alles zusammen.
//   allein()          nur das Grundpaket            allein('liegen')   Grundpaket und das echte Paket „liegen“
//   nurProbe()        Grundpaket und Probe-Paket
import { REG, PAKETE, installPaket, installiere } from '../../../js/ibiza/index.js';
import probe from './paket.js';

export function allein(...ids) {
  for (const v of Object.values(REG)) if (v instanceof Map) v.clear(); else if (Array.isArray(v)) v.length = 0; else if (v && typeof v === 'object') for (const key of Object.keys(v)) delete v[key];
  for (const p of PAKETE) if (p.id === 'basis' || ids.includes(p.id)) installPaket(p); // Online-Arten und Missionen sind beim Laden schon angemeldet
}
export function nurProbe() { allein(); return installiere(probe); }
