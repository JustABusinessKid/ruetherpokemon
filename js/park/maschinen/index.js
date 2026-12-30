// Paket „maschinen“: das Reich der Maschinen. Setzt die Teile zusammen; Übergabe: docs/park/maschinen.md
import bild from '../bild/maschinen.js';
import innen, { turbinen } from '../bild/maschinen-innen.js';
import { M } from './hilfe.js';
import platz from './platz.js';
import fabrik from './fabrik.js';
import klettern, { schicht as klettert } from './klettern.js';
import lore from './lore.js';
import wagen from './wagen.js';
import giesserei from './giesserei.js';
import nacht from './nacht.js';
import sammeln from './sammeln.js';
import klang from './klang.js';
import tafeln from './tafeln.js';

const TEILE = [platz, fabrik, klettern, lore, wagen, giesserei, nacht, sammeln, klang, tafeln];
const liste = f => TEILE.flatMap(t => t[f] || []), objekt = f => Object.assign({}, ...TEILE.map(t => t[f] || {}));
const alle = f => { const l = TEILE.map(t => t[f]).filter(Boolean); return (...a) => { for (const x of l) x(...a); }; };
// Wer die Schiebermütze trägt oder Ehrenheizer ist, wird vom Personal hier wie ein Kollege gegrüßt
const GRUSS = [{ wenn: { flag: M('ehrenheizer') }, r: 4, sagt: ['Ehrenheizer an Deck!', 'Glück auf, Kollegen.'], einmal: 'besuch' }, { wenn: { traegt: M('muetze') }, r: 4, sagt: ['Schichtwechsel?', 'Kollege.', 'Du bist neu, oder? Gute Mütze.'], einmal: 'tag' }];
const figuren = liste('figuren').map(f => (f.tags?.includes(M('personal')) ? { ...f, nah: [...(f.nah || []), ...GRUSS] } : f));

export default { id: 'maschinen', schichten: [bild, innen, turbinen, klettert], figuren,
  punkte: liste('punkte'), sprueche: liste('sprueche'), ereignisse: liste('ereignisse'), sammlungen: objekt('sammlungen'), karten: objekt('karten'), dinge: objekt('dinge'), zustaende: objekt('zustaende'),
  aktivitaeten: objekt('aktivitaeten'), orte: objekt('orte'), on: { tag: alle('tag'), minute: alle('minute'), ort: alle('ort') } };
