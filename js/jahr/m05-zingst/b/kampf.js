// Ostsee-Kur in Zingst (m05-zingst): Arena und Boss. Nur Daten (Bausteine der Kampf-Engine: docs/jahr-2027.md, „Attacken-Bausteine“).
// Seebrücke Zingst (ab 11.5., bleibt): Die Möwe. Dazu die dauerhaften Stefan-Ergänzungen. Die Bilder liegen weiter beim Karneval, aus
// dessen Monat die Kur gezogen ist (art/jahr/m02-alaaf/b/, Skript alaaf.py).
import { SPRUECHE } from '../../figuren.js';

export const ART = 'art/jahr/m02-alaaf/b/';
const PLATTE = `${ART}fx-fischplatte.png`, MOEWE = 'art/q-moewe.png';

export const BOSSE = {
  'm02-moewe': { name: 'Die Möwe', btc: 560, art: `${ART}boss-moewe.png`,
    // Die Möwen folgen einem Geruch, und zwar dem von Viktor: Der Sturzflug trifft ihn härter
    fast: { name: 'Sturzflug', damage: 14, every: 2200, warn: 800, vs: { viktor: 1.5 }, show: { src: MOEWE, path: 'crash-at-me', ms: 550, size: 112 } },
    charged: [
      // nimmt echte Sats wie Moshes Investment-Code; die Arena gibt sie bei Sieg zurück (refund)
      { name: 'Fischbrötchen-Raub', damage: 12, warn: 1200, show: { src: `${ART}fx-fischbroetchen.png`, path: 'arc-to-me', ms: 800, size: 144 },
        sats: { pct: 0.1, max: 500, min: 50, cheap: 'Bei dir ist nichts zu holen. Kreisch.',
          notes: ['Ein Matjesbrötchen, weg', 'Ein Backfisch im Brötchen, weg', 'Ein Krabbenbrötchen, doppelt belegt, weg', 'Ein Bismarckbrötchen mit Zwiebeln, weg', 'Eine Tüte Pommes mit allem, weg'] } },
      { name: 'Schwarm', damage: 10, warn: 1200, stun: 2500, show: { src: MOEWE, path: 'drop-on-me', ms: 800, size: 176, text: 'Kreisch!' } },
      { name: 'Futterkutter-Reste', damage: 0, warn: 1200, heal: 50, show: { src: PLATTE, path: 'rise-at-enemy', ms: 900, size: 144, text: 'Die Rubberts füttern sie.' } },
    ] },
};

export const SPRUECHE_BOSSE = {
  'm02-moewe': {
    appear: ['Kreisch!', 'Die Möwe hat dich gesehen. Und dein Fischbrötchen.'],
    fight: ['Meins!', 'Kreisch! Das war mein Strandkorb.', 'Die Rubberts füttern mich jeden Tag.', 'Hast du noch was vom Futterkutter?'],
    rage: ['KREISCH!'],
    defeat: ['Kreisch …', 'Die Möwe holt Verstärkung. Morgen.'],
  },
};

// ohne from: sichtbar ab dem Start des Monats (11.5.), bleibt dauerhaft
export const ARENEN = [
  { id: 'm02-seebruecke', name: 'Seebrücke Zingst', address: 'Seebrücke, 18374 Zingst', boss: 'm02-moewe', bleibt: true, charter: true, lat: 54.4433, lon: 12.6853,
    refund: 0, bg: `${ART}bg-seebruecke.png`, levels: ['Flaute', 'Brise', 'Steife Brise', 'Sturmflut', 'Möwenfutter'],
    text: 'Stefan hat gebucht: Die Charter-Haunebu fliegt im Mai gratis an die Ostsee.' },
];

// Stefan-Ergänzungen, dauerhaft ab der Ostsee-Kur (ohne from: ab dem Start des Monats): fünfte Lade-Attacke in der Kieser-Arena und neue Sprüche
export const PATCHES = [{ boss: 'stefan',
  charged: [{ name: 'Empfehlung des Hauses', damage: 6, warn: 1200, poison: { perSec: 4, ms: 6000 }, show: { src: PLATTE, path: 'arc-to-me', ms: 900, size: 160, text: 'Die nimmt meine Familie immer.' } }],
  lines: { appear: ['Erst Training, dann Futterkutter. Ich lad ein.'],
    fight: [...SPRUECHE.stefan.fight, 'Die Empfehlung des Hauses. Die Rubberts nehmen sie seit zwanzig Jahren.', 'In Zingst sitzen wir immer am selben Tisch. Du jetzt auch.'] } }];
