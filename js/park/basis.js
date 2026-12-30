// Park-Welt: Grundausstattung, als Paket „basis“ (das einzige ohne Kürzel vor den Kennungen; docs/park/welt.md).
// Größen und Zustände des Körpers sind dieselben wie auf Ibiza, der Rahmen nennt sie beim Namen: Zahlen und Bildwirkung kommen aus js/ibiza/basis.js
// (nur Daten, die Datei hängt nichts ein). Hier steht, was im Park gilt, und die Texte, die sonst vom Hotelurlaub sprächen.
// Nicht im Park: sonne und Sonnenbrand, fahndung mit Aufgefallen bis Versteckt, Handtuch, Zimmerkarte, Lichtregeln der Resort-Räume, Sonnen- und Flutregeln.
import ibiza from '../ibiza/basis.js';
import { ZUSATZ_ORTE } from './orte/index.js';
import { figuren, wachen } from './personal.js'; // Posten in den Personalbereichen
import { roentgen } from './gaenge/stand.js';
import bild from './bild/index.js'; // Licht, Umland, Schnee, Rauch, Wasser und Wetter der Außenkarte

const nimm = (von, ...ids) => Object.fromEntries(ids.map(id => [id, von[id]]));
const G = ibiza.groessen, Z = ibiza.zustaende;

// Weltschild der Toiletten: ein Raum für 18 Anlagen; welche Scheibe im Leuchtkasten steckt, sagt die Tür, durch die man kam (Spielstand her). Ohne Tür: das Zahnrad (wc-ma)
export const wcWelt = her => { const o = her?.karte === 'park' && Object.entries(ZUSATZ_ORTE).find(([k, { rect: r }]) => k.startsWith('park.wc-') && her.x >= r[0] && her.x < r[2] + 1 && her.y >= r[1] && her.y < r[3] + 1)?.[1];
  return ['hafen', 'dschungel', 'polar'].find(w => o && o.tags.includes(w)) || 'maschinen'; };
const wcSchild = { id: 'wc-schild', karten: ['park-wc'], boden(g, { s, v, TILE }) {
  const src = `art/park/karte-park-wc/schild-${wcWelt(s.her)}.webp`, im = v.img?.(src), b = 39 / 32 * TILE; // 39 Pixel bei 32 je Feld, Mitte auf Feld 10; 5,84
  if (im) g.drawImage(im, 10 * TILE - b / 2, 5.84 * TILE - b / 2, b, b); else v.loadImg?.(src);
} };
// Verborgene Türen der Unterkünfte: Jede zeigt ihr Versteck (Legende bild: [Name, x, y], art/park/basis/versteck-<name>.webp aus tools/park/verstecke.py: 2 x 3 Felder, das Feld in der Mitte).
// Der Tipp aufs Bild meint die Tür (Legende tipp, js/quest/view.js)
const verstecke = { id: 'verstecke', boden(g, { v, view, TILE }) {
  for (const o of v.st.objs) { const [name, x, y] = v.st.legend[o.ch]?.bild || []; if (!name || x < view.x0 - 2 || x > view.x1 + 1 || y < view.y0 - 2 || y > view.y1 + 1) continue;
    const src = `art/park/basis/versteck-${name}.webp`, im = v.img?.(src); if (im) g.drawImage(im, (x - 0.5) * TILE, (y - 1) * TILE, 2 * TILE, 3 * TILE); else v.loadImg?.(src); }
} };
// Regal und Steinwand der Pyramide sind auf der Karte gemalt und sehen aus wie die Wand daneben: Wer bis auf drei Felder herankommt, sieht eine Fuge, durch die Licht fällt
const fuge = { id: 'fuge', boden(g, { u, v, t, TILE }) {
  if (u) for (const o of v.st.objs) if (Math.hypot(o.x + 0.5 - u.x, o.y + 0.5 - u.y) <= 3 && v.st.legend[o.ch]?.getarnt && !v.st.legend[o.ch].bild && !v.st.legend[o.ch].enter.startsWith('park-gaenge')) {
    const x = o.x * TILE + 5, y = o.y * TILE + 3, b = TILE - 10, h = TILE - 6;
    g.fillStyle = 'rgba(20,26,24,0.5)'; g.fillRect(x, y, b, 2); g.fillRect(x, y, 2, h); g.fillRect(x + b - 2, y, 2, h); g.fillRect(x, y + h - 2, b, 2);
    g.fillStyle = `rgba(255,216,130,${0.55 + 0.25 * Math.sin(t / 500)})`; g.fillRect(x + 2, y + 2, 2, h - 4); g.fillRect(x + 2, y + h - 4, b - 4, 2);
  }
} };

export default {
  id: 'basis',
  // Eigentümer vom ersten Tag an: Schlüssel, Ausweis, Suite im Hafenhotel (js/park/orte/, Zimmer 528; '@zimmer' = der Ort im Merker zimmer)
  erstes: { gib: { generalschluessel: 1 }, flag: { zimmer: 'park-hafenhotel-og5.zimmer-528' }, band: 'gold' },
  groessen: {
    ...nimm(G, 'satt', 'pegel', 'laune', 'nass', 'kater'),
    erholung: { ...G.erholung, morgen: (v, s) => v + 40 - (s.werte.kater || 0) * 0.4 }, // eine Nacht gibt 40; ein Zimmer-Paket mit eigener Nachtruhe gibt es hier nicht
  },
  zustaende: {
    ...nimm(Z, 'pappsatt', 'angeheitert', 'betrunken', 'voll', 'gutdrauf'),
    // erklaert: der Satz unter „Zustände“; ohne ihn gilt der aus js/ibiza/zustand.js
    nass: { ...Z.nass, erklaert: 'Tropfnass, so kommt ihr in kein Restaurant und keinen Laden. Drinnen trocknet es, draußen nur ohne Regen.' },
    verkatert: { ...Z.verkatert, erklaert: 'Gestern war lang. Alles ist grell und dumpf. Hilft nur Zeit. Und Frühstück.' },
    mies: { ...Z.mies, erklaert: 'Die Laune ist im Keller, man lässt euch länger warten. Essen, eine Fahrt oder ein Drink helfen.' },
    hungrig: { ...Z.hungrig, erklaert: 'Der Magen ist leer, das drückt die Laune. Essen hilft, und das gibt es hier an jeder Ecke.', tagebuch: 'Der Magen knurrt lauter als die Dampfpfeife.', sprueche: { ...Z.hungrig.sprueche, christian: ['Mir gehört der ganze Laden, und ich habe Hunger.'] } },
    erholt: { ...Z.erholt, sprueche: { alle: ['Wach. Ausgeruht. Verdächtig.'] } },
    urlaubsreif: { ...Z.urlaubsreif, erklaert: 'Völlig erledigt. Ein Park schläft nie, ihr schon. Sitzen, liegen oder eine Nacht im Bett helfen.', sprueche: { alle: ['Wer den Laden besitzt, hat nie frei.'] } },
  },
  umwelt: [
    { wenn: { draussen: true, wetter: 'schoen', zeit: ['10:00', '18:00'] }, wirkt: { nass: -60 } },
    { wenn: [{ draussen: true, schatten: false, wetter: 'regen' }, k => !k.gerade?.().some(t => t.akt?.fahrt?.b.dach && t.akt.fahrt.wer.includes(k.s.wer))], wirkt: { nass: 300 } },
  ],
  nacht: ibiza.nacht, // der Kater
  figuren, wachen, schichten: [...bild, wcSchild, verstecke, fuge],
  dinge: {
    generalschluessel: { name: 'Generalschlüssel', text: 'Öffnet jede Tür im Park. Auch die, die wie Felsen aussehen.', stapel: 1, zeichen: 'karte', benutzen: { name: 'Röntgenblick an oder aus', wenn: roentgen.kann, sperre: 'Durch den Boden sieht man nur draußen im Park, und nur, wer schon einmal unten in den Gängen war.', wirkung: roentgen.schalte, bleibt: true } },
    dosenbier: { ...ibiza.dinge.dosenbier, text: 'Kalt. Der Februar kann auch etwas.' },
  },
};
