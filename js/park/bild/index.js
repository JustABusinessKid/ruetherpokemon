// Park-Welt: das Bild. Bildschichten der Park-Welt (Form: js/ibiza/bild/index.js), eingehängt über das Grundpaket (../basis.js): Licht nach der Uhr, Lagen (Umland, Schnee,
// Nachtlichter), Leben (Rauch, Dampf, Feuer, Wasser), Wetter (Schneefall, Nebel) und das Gewitter der Laufzeit (../gewitter.js sagt ihm, was hier gilt).
import licht from './licht.js';
import lagen from './lagen.js';
import leben from './leben.js';
import wetter from './wetter.js';
import gewitter from '../../ibiza/bild/gewitter.js';

export default [licht, lagen, leben, wetter, { ...gewitter, zuletzt: true }]; // zuletzt: über den Schichten aller Pakete (../index.js)
