// Ibiza-Welt: Bildschichten. Jede Schicht zeichnet einen Teil der lebendigen Kulisse über die gebackene Karte und liegt in einer eigenen Datei.
// Eine Schicht ist { id, karten: ['out'] (sonst alle), takt?(c, dt), geht?() (die Karte wechselt: geführte Figuren hergeben), boden?(g, c), figuren?(g, c), kronen?(g, c), licht?(c) → [[x, y, r, [r, g, b] 0..1, Stärke 0..1], …], hell?(l, L, karte, v) → l (das Licht der Karte ändern, licht.js lichtFuer), tipp?(x, y, k) → [{ p: Punkt mit rede, x, y, d: Abstand zum Finger }, …] (antippbare Leute der Schicht), tippEng?(x, y, k) → dasselbe, wenn die eigene Gruppe unter dem Finger steht }
//   boden = unter den Figuren · figuren = über den Statisten, unter der Gruppe · kronen = über Baumkronen und Schirmen, unter Zeichen und Sprechblasen
// c = { L (Lage, mit L.wind), t (Bildzeit ms), echt (ms), view: { x0, y0, x1, y1 } Felder, TILE, US, karte, s (Spielstand), hell (licht.js lichtFuer), u (gesteuerter Rüther),
//       v (Ansicht), W (Figuren), ORTE, kx() (Kontext für K.gilt und K.wirke), fertig(k) (nach K.wirke: führt Effekte und Töne aus, zeigt Meldungen), effekt(e), sag(text, ms), blase({ x, y } in Feldern, text) }
// Regeln: nur kleine fillRect im Ausschnitt view, kein großes drawImage, nichts je Bild neu anlegen, was auch einmal je Sekunde reicht. Alles, was beide
// Spieler sehen, kommt aus Tag, Uhr und rnd(). Ohne Bilder und ohne Ansicht (Tests) darf keine Schicht werfen.
import garten from './garten.js';
import schirme from './schirme.js';
import strasse from './strasse.js';
import sport from './sport.js';
import fassaden from './fassaden.js';
import luft from './luft.js';
import leine from './leine.js';
import goldpool from './goldpool.js';
import chaos from './chaos.js';
import nachts from '../nachts/bild.js';
import stadt from './stadt.js';
import nachtleben from '../nachtleben/bild.js';
import hafen from '../hafen/bild.js';
import tunnel from '../tunnel/bild.js';
import tauchen from '../tauchen/bild.js';
import nachtwache from './nachtwache.js';
import gewitter from './gewitter.js';

export const SCHICHTEN = [goldpool, garten, strasse, sport, schirme, fassaden, luft, leine, chaos, nachts];
SCHICHTEN.push(stadt); // Runde vom 26.12.2026: eine Zeile je Schicht
SCHICHTEN.push(nachtleben); // Runde vom 26.12.2026: eine Zeile je Schicht
SCHICHTEN.push(hafen); // Runde vom 26.12.2026: eine Zeile je Schicht
SCHICHTEN.push(tunnel); // Runde vom 26.12.2026: eine Zeile je Schicht
SCHICHTEN.push(tauchen); // Runde vom 26.12.2026: eine Zeile je Schicht
SCHICHTEN.push(nachtwache);
SCHICHTEN.push(gewitter); // zuletzt: Der Blitz liegt über allem
export function schichten(was, karte, g, c) { for (const x of SCHICHTEN) if (x[was] && (!x.karten || x.karten.includes(karte))) x[was](g, c); }
export const schichtLicht = (karte, c) => SCHICHTEN.flatMap(x => (x.licht && (!x.karten || x.karten.includes(karte)) ? x.licht(c) || [] : []));
