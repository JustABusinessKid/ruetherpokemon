// Ibiza-Welt, Paket „entdecken“ (Punkte 18, 21, 22, 23): Fotoalbum (fotos.js, motive.js), Fundbüro (fund.js), verbotene Ecken
// (ecken.js), Tiere der Anlage (tiere.js), Fenster der Zimmerflügel (fassaden.js), Sprinkler am Morgen (sprinkler.js), Festquatschen (aufhalten.js) und Kleinigkeiten an den übrigen Orten (kleines*.js). Hier wird nur zusammengesetzt.
// Übergabe: docs/ibiza/entdecken.md. Kein DOM und kein window auf oberster Ebene.
import fund from './fund.js';
import tiere from './tiere.js';
import ecken, { STRAUSSWAHL, WEGKUNDIG, eckeWahl } from './ecken.js';
import fotos, { TOMAS, FIGUREN_MIT_TIPP, tippWahl } from './fotos.js';
import kleines from './kleines.js';
import sprinkler from './sprinkler.js';
import fassaden from './fassaden.js';
import aufhalten from './aufhalten.js';
import { E, clean } from './hilfen.js';

const TEILE = [fund, tiere, ecken, fotos, kleines, fassaden, sprinkler, aufhalten];
const liste = key => TEILE.flatMap(t => t[key] || []), objekt = key => Object.assign({}, ...TEILE.map(t => t[key]));
const haken = name => { const l = TEILE.map(t => t.on?.[name]).filter(Boolean); return (k, x) => { for (const f of l) f(k, x); }; };

// Gespräche ergänzen: Wer Motive kennt, gibt Tipps (mit Kamera in der Tasche); wer sich über Blumen freut, bekommt sie überreicht
const mitWahl = f => {
  if (f.id === E('tomas')) return { ...f, rede: [...f.rede, ...TOMAS] };
  const dazu = [STRAUSSWAHL[f.id], FIGUREN_MIT_TIPP[f.id] && tippWahl(f.id, FIGUREN_MIT_TIPP[f.id]), WEGKUNDIG.includes(f.id) && eckeWahl(f.id)].filter(Boolean);
  return dazu.length ? { ...f, rede: f.rede.map(e => ({ ...e, wahl: [...dazu, ...(e.wahl || [{ text: 'Bis später.' }])] })) } : f;
};

export default {
  id: 'entdecken',
  figuren: liste('figuren').map(mitWahl), punkte: liste('punkte'), ereignisse: liste('ereignisse'), wachen: liste('wachen'), nacht: liste('nacht'), umwelt: liste('umwelt'), sprueche: liste('sprueche'), anhang: liste('anhang'),
  orte: objekt('orte'), karten: objekt('karten'), dinge: objekt('dinge'), sammlungen: objekt('sammlungen'), zustaende: objekt('zustaende'), aktivitaeten: objekt('aktivitaeten'),
  kapitel: fotos.kapitel, // liest der Rahmen nicht: damit die Pflichtprüfung sieht, woher die Kapitel-Einträge kommen
  clean,
  on: { minute: haken('minute'), tag: haken('tag') },
};
