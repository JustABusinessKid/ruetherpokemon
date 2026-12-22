// Jahresplan 2027: gemeinsame Figuren. Stefan und seine Familie, die Rubberts, als Gegnertypen der Quest-Engine und als Boss-Figuren.
// Februar (Zingst), Juni (Grillplatz der Rubberts) und Dezember (Lichterkrieg) nutzen sie, ohne sie selbst anzulegen:
//   Missionen: enemies: [{ type: 'stefan' | 'mutter-rubbert' | 'vater-rubbert', at, dir, … }]
//   Arenen:    bosses: ['vater-rubbert', 'mutter-rubbert', 'stefan']  (Stefan ist der vorhandene Boss aus js/data.js)
//   eigene Bosse eines Monats (z. B. Vater Rubbert in Lichterkette): art und Sprüche von hier nehmen (BILD, SPRUECHE)
// Bilder gezeichnet (art/rubberts.py), es gibt keine Fotos. Ton: Die Rubberts sind herzlich, laut und begeistert von allem, was sie
// bestellen; die Witze gehen auf ihren Geschmack, nie auf Sauberkeit oder Qualität echter Restaurants (das Repo ist öffentlich).
// Stefan: zweimal durch die Steuerfachprüfung, zum dritten Termin nicht erschienen, seitdem immer weiter links, Kieser und Bulletproof
// Coffee, war mit an der Mosel campen. Über Viktors Geruch sagt er nie etwas.
import { BOSSES, LINES } from '../data.js';
import { addEnemyTypes } from '../quest/engine.js';

export const BILD = { vater: 'art/boss-vater-rubbert.png', mutter: 'art/boss-mutter-rubbert.png', stefan: 'art/boss-stefan.png',
  qVater: 'q-vater-rubbert', qMutter: 'q-mutter-rubbert', qStefan: 'q-bernd', teller: 'q-teller', kuebel: 'q-kuebel', moewe: 'q-moewe', reling: 'q-reling' };

// Gegnertypen der Quest-Engine: quatschen fest (talks), kämpfen nie. Eigene Sprüche je Mission weiter über mission.lines.
export const GEGNER = {
  stefan: {
    name: 'Stefan', sight: 6, angle: 70, speed: 2.3, hp: 150, dps: 5, sprite: BILD.qStefan, special: true, opt: { talks: 5000 },
    lines: {
      sus: ['Moment. Das riecht nach Privateigentum.', 'Wer schleicht da? Ich bin gewerkschaftlich organisiert.'],
      talk: ['Zum dritten Termin bin ich aus Prinzip nicht gegangen.', 'Setz dich. Ich erklär dir kurz den Mehrwert.', 'Weißt du noch, Mosel? Da haben wir alles geteilt.', 'Heute Abend Küstenbengel? Ich lad ein. Also, das Kollektiv.'],
      take: ['Das wird umverteilt.', 'Eigentum ist Diebstahl. Gib her.'], help: ['Du stehst gerade so solidarisch da. Halt mal.'],
      reset: ['Das stand anders. Ich hab ein Protokoll.'], calm: ['Erst mal ’n Bulletproof Coffee.', 'Die Prüfung war eh ein Werkzeug der herrschenden Klasse.'], wake: ['Wo ist mein Kaffee?'],
      task: ['Mach ich. Nach meinem Bulletproof Coffee.'], taskEnd: ['Egal. Nach Kieser ist mir alles egal.'],
    },
  },
  'mutter-rubbert': {
    name: 'Mutter Rubbert', sight: 6, angle: 110, speed: 1.9, hp: 110, dps: 4, sprite: BILD.qMutter, opt: { talks: 5000 },
    lines: {
      sus: ['Huhu! Wer kommt denn da?', 'Ach, ihr seid das! Setzt euch doch!'],
      talk: ['Ihr esst ja gar nichts! Ich bestell noch was.', 'Die Fischplatte müsst ihr probieren. Wir nehmen sie jedes Jahr.', 'Hier ist reserviert. Für uns. Seit 1998.', 'Der Stefan hätte ja fast Steuerfach gemacht. Fast!'],
      take: ['Das nehm ich. Ihr kriegt was Richtiges dafür.', 'Nicht doch! Dafür gibt es bei uns Fischplatte.'], help: ['Du stehst gerade so schön. Halt mal mein Handtuch.'],
      reset: ['Das Handtuch lag hier zuerst.', 'Reserviert ist reserviert.'], calm: ['Die sind satt. Glaub ich.', 'Dann eben Nachtisch.'], wake: ['Ich hab nur kurz die Augen ausgeruht.'],
      task: ['Gleich, ich bestell nur noch schnell.'], taskEnd: ['Wo war ich? Ach ja, beim Nachtisch.'],
    },
  },
  'vater-rubbert': {
    name: 'Vater Rubbert', sight: 5, angle: 90, speed: 2, hp: 130, dps: 5, sprite: BILD.qVater, opt: { talks: 6000 },
    lines: {
      sus: ['Na, wer drückt sich denn da rum?', 'Da fehlt doch einer am Tisch.'],
      talk: ['Nachschlag! Bei uns geht keiner hungrig.', 'Das ist die Empfehlung des Hauses. Die nehmen wir immer.', 'Früher war die Portion kleiner. Da haben wir zwei genommen.', 'Ich grill dir was. Ob du willst oder nicht.'],
      take: ['Das lässt du stehen? Dann pack ich dir noch was drauf.'], help: ['Halt mal die Zange. Aber richtig.'],
      reset: ['Wer hat hier umgeräumt? So stand das nicht.'], calm: ['Der kommt wieder. Spätestens zum Nachtisch.'], wake: ['Ist der Grill schon an?'],
      task: ['Moment, das Fleisch muss ruhen.'], taskEnd: ['So. Wer will noch?'],
    },
  },
};

// Boss-Figuren: Attacken laut Plan (Grillplatz der Rubberts). Stefan bleibt der Boss 'stefan' aus js/data.js.
export const BOSSE = {
  'vater-rubbert': {
    id: 'vater-rubbert', name: 'Vater Rubbert', btc: 520,
    fast: { name: 'Grillzange', damage: 14, every: 2400, warn: 800 },
    charged: [
      { name: 'Fischplatte vom Futterkutter', damage: 12, warn: 1200, poison: { perSec: 4, ms: 6000 }, show: { src: 'art/q-teller.png', path: 'drop-on-me', ms: 700 } },
      { name: 'Nachschlag', damage: 8, warn: 1200, stun: 2200, show: { src: 'art/q-teller.png', path: 'arc-to-me', ms: 700, text: 'Du musst aufessen.' } },
    ],
  },
  'mutter-rubbert': {
    id: 'mutter-rubbert', name: 'Mutter Rubbert', btc: 480,
    fast: { name: 'Handtuch drauf', damage: 12, every: 2300, warn: 800 },
    charged: [
      { name: 'Kartoffelsalat', damage: 0, warn: 1200, heal: 45 },
      { name: 'Reserviert!', damage: 6, warn: 1200, strike: 5000 },
    ],
  },
};
export const SPRUECHE = {
  'vater-rubbert': {
    appear: ['Setzt euch! Es ist genug für alle da.', 'Ich hab den besten Platz. Wie jedes Jahr.'],
    fight: ['Nachschlag?', 'Die Fischplatte nehmen wir seit zwanzig Jahren.', 'Wer nicht aufisst, kriegt noch was drauf.', 'Bei uns wird gegessen, was bestellt ist.'],
    rage: ['Jetzt bestell ich für alle!'], defeat: ['Dann nehm ich den Rest eben mit.', 'Aber Nachtisch geht noch.'],
  },
  'mutter-rubbert': {
    appear: ['Huhu! Hier ist reserviert!', 'Das Handtuch liegt seit sechs Uhr da.'],
    fight: ['Ihr esst ja wie die Spatzen.', 'Probier den Kartoffelsalat. Rezept vom Küstenbengel.', 'Reserviert ist reserviert.', 'Wir haben Geschmack. Das sagt der Stefan auch.'],
    rage: ['Dann bestell ich eben nach!'], defeat: ['Na gut. Aber das Handtuch bleibt liegen.', 'Wir kommen nächstes Jahr wieder. Gleicher Tisch.'],
  },
  // Stefans Zusatz-Sprüche für Monate, die ihn mit den Rubberts auftreten lassen (welt.js mix bzw. patches.lines)
  stefan: {
    fight: ['Nach dem Training: Futterkutter. Ich lad ein.', 'Die Rubberts haben Geschmack. Ihr nicht.', 'Heute Abend Küstenbengel?'],
  },
};

// Einhängen: einmal beim Laden von js/jahr/index.js (vor den Monaten, damit deren Missionen und Arenen die Figuren kennen)
addEnemyTypes(GEGNER);
for (const [id, b] of Object.entries(BOSSE)) { BOSSES[id] ||= b; LINES[id] ||= SPRUECHE[id]; }
