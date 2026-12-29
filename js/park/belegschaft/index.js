// Park-Welt, Paket „belegschaft“: das Personal der Simulation als Figuren, dazu 24 Leute mit Namen. Übergabe: docs/park/belegschaft.md
import bild, { poolFiguren } from './bild.js';
import { clean } from './stand.js';
import * as T from './tag.js';

export default { id: 'belegschaft', clean, figuren: [...T.figuren, ...poolFiguren], punkte: T.punkte, karten: T.karten, dinge: T.dinge, sammlungen: T.sammlungen, zustaende: T.zustaende, aktivitaeten: T.aktivitaeten, ereignisse: T.ereignisse,
  on: { minute: T.minute }, schichten: [bild] };
