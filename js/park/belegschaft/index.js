// Park-Welt, Paket „belegschaft“: das Personal der Simulation als Figuren. Übergabe: docs/park/belegschaft.md
import bild, { poolFiguren } from './bild.js';
import { clean } from './stand.js';

export default { id: 'belegschaft', clean, figuren: [...poolFiguren], schichten: [bild] };
