// Park-Welt, Paket „belegschaft“: das Personal der Simulation als Figuren, dazu 24 Leute mit Namen. Übergabe: docs/park/belegschaft.md
import bild, { poolFiguren } from './bild.js';
import wagen from './wagen.js';
import { clean } from './stand.js';
import * as T from './tag.js';

export default { id: 'belegschaft', clean, figuren: [...T.figuren, ...poolFiguren], punkte: T.punkte, karten: T.karten, dinge: T.dinge, sammlungen: T.sammlungen, zustaende: T.zustaende, aktivitaeten: T.aktivitaeten, ereignisse: T.ereignisse,
  orte: { 'park-kantine.gastraum': { klang: [{ wenn: { ereignis: 'belegschaft-fest' }, musik: { bpm: 126, noten: [57, 60, 64, 60, 55, 59, 62, 0], form: 'square', laut: 0.35 }, rauschen: { laut: 0.35, tief: 1800 } }] } },
  on: { minute: T.minute }, schichten: [bild, wagen, T.schilder] };
