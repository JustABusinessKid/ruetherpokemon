// Ibiza-Welt, Paket „fahndung“ (Punkte 1, 6, 19): Fahndung im ganzen Resort (suche.js), Señora Falcó und ihre Räume (chef.js), Phantombild (bild.js,
// phantom.js), Verstecke und Hindernisse (verstecke.js), Verhör und Strafe (verhoer.js), Gegenüberstellung (reihe.js), was davon gezeichnet wird (schicht.js).
// Hier wird nur zusammengesetzt. Übergabe: docs/ibiza/fahndung.md. Kein DOM und kein window auf oberster Ebene.
import suche, { anrufSchritt, entkommen, tat as tatGesehen, gehoert as gesucht } from './suche.js';
import chef from './chef.js';
import bild, { aushang } from './bild.js';
import verstecke, { wacklig } from './verstecke.js';
import verhoer, { gefasst, haftSchritt, ort, tag, tat as tatKaution, gehoert as vorgeladen } from './verhoer.js';
import reihe, { gehoert as gestellt, tag as tagReihe } from './reihe.js';
import schicht from './schicht.js';
import { SCHICHTEN } from '../bild/index.js';
import { clean } from './stand.js';

SCHICHTEN.push(schicht);

const TEILE = [suche, chef, bild, verstecke, verhoer, reihe];
const liste = key => TEILE.flatMap(t => t[key] || []), objekt = key => Object.assign({}, ...TEILE.map(t => t[key]));

export default {
  id: 'fahndung', clean,
  figuren: liste('figuren'), punkte: liste('punkte'), wachen: liste('wachen'), anhang: liste('anhang'), ereignisse: liste('ereignisse'), umwelt: liste('umwelt'), sprueche: liste('sprueche'),
  orte: objekt('orte'), dinge: objekt('dinge'), zustaende: objekt('zustaende'), aktivitaeten: objekt('aktivitaeten'),
  gehoert: k => [...vorgeladen(k), ...gestellt(k), ...gesucht(k)],
  on: {
    minute(k) { haftSchritt(k); anrufSchritt(k); wacklig(k); aushang(k); },
    ort, entkommen, gefasst,
    tag(k) { tag(k); tagReihe(k); },
    tat(k, x) { tatGesehen(k, x); tatKaution(k, x); },
  },
};
