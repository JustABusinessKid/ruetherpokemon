// Alaaf, Agent B: Arena und Bosse. Nur Daten (Bausteine der Kampf-Engine: docs/jahr-2027.md, „Attacken-Bausteine“).
// Alter Markt (nur 4.–10.2.): das Dreigestirn als Boss-Rush, drei Gegner nacheinander. Moshe hat sich den Prinzentitel gekauft,
// Christian ist der Bauer, Viktor die Jungfrau (die Jungfrau ist im Dreigestirn traditionell ein Mann). Die Bilder tragen das echte
// Gesicht als Kopf (art/jahr/m02-alaaf/b/alaaf.py). Die Seebrücke Zingst mit der Möwe und die Stefan-Ergänzungen sind mit der
// Ostsee-Kur in den Mai gezogen: js/jahr/m05-zingst/b/kampf.js.

export const ART = 'art/jahr/m02-alaaf/b/';
const KAMELLE = `${ART}kamelle.png`;

export const BOSSE = {
  'm02-prinz': { name: 'Prinz Moshe I.', btc: 340, art: `${ART}boss-prinz.png`,
    fast: { name: 'Prinzen-Strüßjer', damage: 12, every: 2400, warn: 800, show: { src: `${ART}struessjer.png`, path: 'arc-to-me', ms: 500, size: 96 } },
    charged: [
      // „Kurs-Verkauf lähmt“: Wer nicht ausweicht, sitzt im Webinar fest
      { name: 'Kurs-Verkauf', damage: 8, warn: 1200, stun: 2500, show: { prop: 'book', path: 'arc-to-me', ms: 800, size: 144, text: 'Der Kamelle-Code!' } },
      { name: 'Titel gekauft', damage: 0, warn: 1200, heal: 40, show: { prop: 'contract', path: 'rise-at-enemy', ms: 900, size: 128, text: 'Gegen Aufpreis.' } },
    ],
    rules: [{ ruether: 'ramona', immune: ['Kurs-Verkauf'] }] }, // Unlimited Credits: Sie hat den Kurs schon dreimal gebucht
  'm02-bauer': { name: 'Bauer Christian', btc: 380, art: `${ART}boss-bauer.png`,
    fast: { name: 'Kamelle', damage: 11, every: 2300, warn: 800, show: { src: KAMELLE, path: 'arc-to-me', ms: 500, size: 80 } },
    charged: [
      // Kamelle-Salve: ein Treffer, danach fliegen die Kamelle 6 Sekunden lang alle 1,5 s statt alle 2,3 s (schneller lässt die Engine
      // keine Warnung zu; wirkt wie Stefans Kaffee immer, auch wenn man ausweicht)
      { name: 'Kamelle-Salve', damage: 18, warn: 1200, haste: { ms: 6000, every: 1500 }, show: { src: KAMELLE, path: 'drop-on-me', ms: 700, size: 160, text: 'Kamelle!' } },
      { name: 'Dreschflegel plus 70 Prozent', damage: 34, warn: 1200, show: { prop: 'chart-up', path: 'crash-at-me', ms: 700, size: 144 } },
    ],
    rules: [{ ruether: 'hildegard', dealt: 1.5 }] }, // „Junge, du hast genug!“
  'm02-jungfrau': { name: 'Jungfrau Viktor', btc: 420, art: `${ART}boss-jungfrau.png`,
    fast: { name: 'Zopf-Peitsche', damage: 12, every: 2500, warn: 800 },
    charged: [
      { name: 'Duftbaum-Giftgas', damage: 6, warn: 1200, poison: { perSec: 5, ms: 8000 }, show: { src: `${ART}fx-duftbaum.png`, path: 'arc-to-me', ms: 900, size: 160, text: 'Sorte Neuwagen.' } },
      { name: 'Blick in den Spiegel', damage: 0, warn: 1200, heal: 40, show: { prop: 'key', path: 'rise-at-enemy', ms: 900, size: 112 } },
    ],
    rules: [{ ruether: 'viktor', immune: ['Duftbaum-Giftgas'] }] }, // der eigene Viktor riecht den Baum nicht
};

export const SPRUECHE_BOSSE = {
  'm02-prinz': {
    appear: ['Prinz Moshe der Erste. Den Titel gab es im Paket mit dem Kurs.', 'Alaaf! Nur noch elf Plätze in dieser Session.'],
    fight: ['Der Kamelle-Code. Heute 40 Prozent Rabatt.', 'Über 1.000 Prinzen können nicht irren.', 'Wer jetzt bucht, bekommt den Orden dazu.', 'Strüßjer gibt es nur im Premium-Paket.'],
    rage: ['Das Angebot endet JETZT!'],
    defeat: ['Der Titel ist nicht erstattungsfähig.', 'Ich verkaufe die Kette. Gebraucht, ohne Tragespuren.'],
  },
  'm02-bauer': {
    appear: ['Kölle Alaaf! Ich war Vice-President der Deutschen Bank.', 'Der Bauer hält die Stadt. Und den Kurs.'],
    fight: ['Kamelle! Plus 70 Prozent!', 'Deutsche Bank ist kein Geringverdiener. Der Bauer auch nicht.', 'Noch e Kölsch, dann zeig ich dir den Chart.', 'Die Kamelle steigen. Hab ich vorher gesagt.'],
    rage: ['Jetzt gibt es die ganze Kiste!'],
    defeat: ['Der Kurs erholt sich. Der Bauer auch.', 'Am Aschermittwoch ist alles vorbei. Auch mein Dosenbier.'],
  },
  'm02-jungfrau': {
    appear: ['Ich bin die Jungfrau. Fragt nicht.', 'Der Duftbaum ist neu. Sorte Neuwagen.'],
    fight: ['Riecht ihr das? Das ist der Baum.', 'Ich hab vor der Börse in New York gestanden. Ohne Kleid.', 'Die Zöpfe sind echt. Fast.', 'Ein Baum reicht für die ganze Session.'],
    rage: ['Dann häng ich eben den zweiten Baum auf!'],
    defeat: ['Die Krone behalte ich.', 'Duschen ist erst nach Aschermittwoch geplant.'],
  },
};

export const ARENEN = [
  { id: 'm02-altermarkt', name: 'Alter Markt', address: 'Alter Markt, 50667 Köln', bosses: ['m02-prinz', 'm02-bauer', 'm02-jungfrau'], teil: 'session', bg: `${ART}bg-altermarkt.png`,
    levels: ['Sessionseröffnung', 'Weiberfastnacht', 'Prunksitzung', 'Rosenmontag', 'Nubbelverbrennung'],
    text: 'Das Dreigestirn: Prinz, Bauer und Jungfrau nacheinander. Nur bis Aschermittwoch.' },
];
