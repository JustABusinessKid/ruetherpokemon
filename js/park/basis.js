// Park-Welt: Grundausstattung, als Paket „basis“ (das einzige ohne Kürzel vor den Kennungen; docs/park/welt.md).
// Größen und Zustände des Körpers sind dieselben wie auf Ibiza, der Rahmen nennt sie beim Namen: Zahlen und Bildwirkung kommen aus js/ibiza/basis.js
// (nur Daten, die Datei hängt nichts ein). Hier steht, was im Park gilt, und die Texte, die sonst vom Hotelurlaub sprächen.
// Nicht im Park: sonne und Sonnenbrand, fahndung mit Aufgefallen bis Versteckt, Handtuch, Zimmerkarte, Lichtregeln der Resort-Räume, Sonnen- und Flutregeln.
import ibiza from '../ibiza/basis.js';
import schichten from './bild/index.js';

const nimm = (von, ...ids) => Object.fromEntries(ids.map(id => [id, von[id]]));
const G = ibiza.groessen, Z = ibiza.zustaende;

export default {
  id: 'basis',
  schichten, // Licht, Umland, Schnee, Rauch und Wasser der Außenkarte (js/park/bild/)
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
    { wenn: { draussen: true, schatten: false, wetter: 'regen' }, wirkt: { nass: 300 } },
  ],
  nacht: ibiza.nacht, // der Kater
  dinge: {
    generalschluessel: { name: 'Generalschlüssel', text: 'Öffnet jede Tür im Park. Auch die, die wie Felsen aussehen.', stapel: 1, zeichen: 'karte' },
    dosenbier: { ...ibiza.dinge.dosenbier, text: 'Kalt. Der Februar kann auch etwas.' },
  },
};
