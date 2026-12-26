// Ibiza-Welt, Paket „nachtleben“ (Runde vom 26.12.2026): Ibiza-Stadt nach Sonnenuntergang. Zehn Bars mit Wirt, Karte, Stammgast und eigenem Dreh (bars.js),
// die Tanzbar „Es Soterrani“ mit Türsteher, Schlange, Kleiderregel, Keller und Notausgang (club.js), Parade, Verlauf der Nacht und der Morgen danach (nacht.js),
// Leuchtschrift und Lichtorgel als Bildschicht (bild.js). Bausteine: docs/ibiza-welt.md, Übergabe: docs/ibiza/nachtleben.md
import { fuege } from '../strand/hilfe.js';
import bars from './bars.js';
import club, { auswege } from './club.js';
import nacht, { gehoert } from './nacht.js';

const TEILE = [bars, club, nacht], p = fuege('nachtleben', ...TEILE);
export default { ...p, rufworte: nacht.rufworte, daten: TEILE.flatMap(t => t.daten || []), auswege, gehoert };
