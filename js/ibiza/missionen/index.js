// Ibiza-Welt, Paket „missionen“ (Punkt 33): elf Missionen an ihren Orten. Setzt nur die vier Gruppen zusammen; gebaut wird dort.
// Startpunkte heißen „missionen-…“, Kennungen der Quest-Engine „iw-…“. Datenformen: docs/ibiza-welt.md (10), Karten: buehne.js.
import essen from './essen.js';      // Buffet um sechs, Lange Hose Pflicht, Nur noch Bier
import pool from './pool.js';        // Liegen-Krieg, Duschpflicht vor der Sauna, Masterclass Ibiza
import verkauf from './verkauf.js';  // Strandverkauf, Unlimited Credits
import regen from './regen.js';      // Land unter in der Lobby, Lobby-Rafting, Abreise
import { anhang, punkte, gehoert } from './folgen.js'; // wer worauf anspricht, Hinweise, Zettelwand

const G = [essen, pool, verkauf, regen], alle = k => G.flatMap(g => g[k] || []), eins = k => Object.assign({}, ...G.map(g => g[k] || {}));

export default {
  id: 'missionen', gehoert,
  starts: alle('starts'), punkte: [...alle('punkte'), ...punkte], anhang, dinge: eins('dinge'), figuren: alle('figuren'), sammlungen: eins('sammlungen'),
  quest: { missions: alle('missions'), enemies: eins('enemies'), themes: eins('themes') },
};
