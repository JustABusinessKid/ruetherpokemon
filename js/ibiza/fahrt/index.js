// Ibiza-Welt, Paket „fahrt“ (Punkte 5 und 14): Golfwagen (golfwagen.js), Tretboot und Schwimmen (meer.js), Roller und Wäschewagen (rollen.js), Balkone (klettern.js),
// Lüftung (schacht.js), offizielle und dämliche Wege (wege.js). beiseite.js ist eine Bildschicht: Gäste springen zur Seite, der Roller stürzt.
// Datenformen und Regeln: docs/ibiza-welt.md, Übergabe: docs/ibiza/fahrt.md. Jede Kennung beginnt mit „fahrt-“.
import { clean } from './hilfe.js';
import * as golfwagen from './golfwagen.js';
import * as meer from './meer.js';
import * as rollen from './rollen.js';
import * as klettern from './klettern.js';
import * as schacht from './schacht.js';
import * as wege from './wege.js';

const TEILE = [golfwagen, meer, rollen, klettern, schacht, wege];
const liste = key => TEILE.flatMap(T => T[key] || []), objekt = key => Object.assign({}, ...TEILE.map(T => T[key] || {}));
const haken = Object.fromEntries(['tag', 'ort', 'minute', 'entkommen', 'gefasst'].map(h => [h, (...a) => { for (const T of TEILE) T.on?.[h]?.(...a); }]));

export default {
  id: 'fahrt', clean, on: haken,
  figuren: liste('figuren'), punkte: liste('punkte'), ereignisse: liste('ereignisse'), anhang: liste('anhang'), sprueche: liste('sprueche'), umwelt: liste('umwelt'),
  fahrzeuge: objekt('fahrzeuge'), dinge: objekt('dinge'), zustaende: objekt('zustaende'), sammlungen: objekt('sammlungen'),
};
