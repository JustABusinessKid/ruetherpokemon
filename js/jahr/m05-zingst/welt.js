// Ostsee-Kur in Zingst (2027-05-11 bis 2027-05-28): die Welt. Der Block stand im ersten Plan im Februar hinter dem Karneval (m02-alaaf)
// und ist in den Mai gezogen; er läuft dort neben m05-mai und steht in der Registry davor (seine Fischbuden gelten vor dem Bierzelt).
// Seebrücke mit der Möwe (bleibt), Charter-Haunebu, Friesennerz, Fischbuden, Möwen; dauerhaft die Stefan-Ergänzungen und „Stefan ruft“.
// Daten der Kämpfe: b/kampf.js, System: b/system.js, Optik: css/jahr/m05-zingst.css. Übergabe: docs/jahr/m05-zingst.md.
import { ART, BOSSE, SPRUECHE_BOSSE, ARENEN, PATCHES } from './b/kampf.js';
import { system } from './b/system.js';

// Punkt n Meter nördlich und o Meter östlich von pos
const weg = (pos, n, o) => ({ lat: pos.lat + n / 111_320, lon: pos.lon + o / (111_320 * Math.cos((pos.lat * Math.PI) / 180)) });

const NEWS = ['Ostsee-Kur: Stefan hat für alle gebucht. Halbpension.', 'Die Rubberts haben reserviert. Gleicher Tisch wie 1998.', 'Möwen-Warnung an der Seebrücke: Fischbrötchen festhalten.',
  'Kurtaxe in Zingst: Christian nennt es eine Übergewinnsteuer.', 'Windstärke 7 in Zingst. Hildegard: „Zieht euch was an!“'];
const MIX = {
  christian: { fight: ['Die Kurtaxe setz ich ab.'] },
  hildegard: { appear: ['Zieht euch was an, hier zieht es!'] },
  micha: { fight: ['Im Strandkorb ist WLAN. Fast.'] },
  viktor: { appear: ['Die Möwen mögen mich.'] },
  ramona: { fight: ['Der Friesennerz war im Sale.'] },
};

export default {
  look: () => 'ostsee',
  banner: () => ({ title: 'Ostsee-Kur in Zingst', face: 'art/boss-stefan.png' }), // ohne eigene Zeile: Der Rahmen meldet „Neu: <Mission>“

  bosses: BOSSE, lines: SPRUECHE_BOSSE, arenas: ARENEN, patches: PATCHES,

  // Friesennerz: Overlay über dem echten Gesicht (css/jahr/m05-zingst.css), ein Viertel der neuen Spawns im Fenster
  skins: [{ id: 'ostsee', name: 'Ostsee', share: 0.25 }],

  stops: () => ({ name: 'Fischbude', icon: `${ART}icon-fischbude.png`, cooling: 'Der Backfisch brutzelt noch.',
    say: ['Mit Zwiebeln. Mit vielen Zwiebeln.', 'Die Rubberts waren schon da. Zweimal.', 'Festhalten. Die Möwe guckt schon.', 'Stefan sagt, das ist die Empfehlung des Hauses.'] }),

  // Kartendeko: drei Möwen kreisen um den Spieler
  deco: (z, pos) => [[60, 40], [-35, 75], [20, -80]].map(([n, o], i) => ({ id: `m02-moewe${i}`, ...weg(pos, n, o), html: '<i></i>', cls: `m05z-moewe m05z-m${i}`, size: 32 })),
  news: () => NEWS,
  mix: () => MIX,

  wrapped: () => [], // der Jahresrückblick hat keine Karte der Kur (die zwei Karten des Karnevals bleiben in m02-alaaf)

  achievements: [
    { id: 'm02-strandkorbkoenig', name: 'Strandkorb-König', desc: 'Gewinne den Strandkorb-Krieg', icon: 'trophy', when: (save, c) => c.done('m02-strandkorb') },
    { id: 'm02-satt', name: 'Satt geworden (gelogen)', desc: 'Überstehe das Abschiedsessen', icon: 'quest', when: (save, c) => c.done('m02-abschied') },
    { id: 'm02-moewenfutter', name: 'Möwenfutter', desc: 'Meistere die Seebrücke Zingst: Besiege die Möwe auf Level 5', icon: 'trophy', when: (save, c) => c.arena('m02-seebruecke').mastered },
  ],

  system,
};
