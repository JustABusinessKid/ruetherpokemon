// Ibiza-Welt, Paket „missionen“, Gruppe „essen“: Buffet um sechs, Lange Hose Pflicht (drei Abschnitte), Nur noch Bier. Übergabe: docs/ibiza/missionen-essen.md
import enemies from './essen/typen.js';
import buffet from './essen/buffet.js';
import hose from './essen/hose.js';
import bier from './essen/bier.js';

export default {
  missions: [buffet, ...hose, bier], enemies, themes: {},
  starts: [
    { id: 'missionen-buffet', mission: 'iw-buffet', name: 'Buffet um sechs', text: 'Hildegard zählt den Nachtisch. Es wird weniger. Vier fehlen noch am Tisch.', at: [50, 55],
      wenn: { zeit: ['16:00', '20:00'], nicht: { wetter: ['regen', 'flut'] } }, sperre: 'Den Nachtisch bauen sie erst ab 16 Uhr auf, und nur wenn es trocken ist.', sats: 4000,
      wirkung: { ruf: { familie: 5 }, flag: { 'missionen-buffet': true }, satt: 35, laune: 10 }, tagebuch: 'Hildegard hat alle vier an den Nachtisch gebracht. Rechtzeitig.' },
    // Lange Hose Pflicht: drei Abschnitte. Wer einen schafft, steht am Anfang des nächsten; zusammen 4.000 Sats.
    { id: 'missionen-hose-karte', mission: 'iw-hose-karte', name: 'Lange Hose Pflicht', text: 'Viktor steht in Bermuda vor dem Il Palazzo. Der Oberkellner steht davor.', ort: 'il-palazzo-terrasse', platz: 'tisch', i: 0,
      wenn: { zeit: ['18:00', '23:30'] }, sperre: 'Der Oberkellner fängt um 18 Uhr an. Vorher ist es ihm egal.', sats: 1000,
      wirkung: { flag: { 'missionen-hose-karte': true }, versetze: { ort: 'wing-3000.halle', platz: 'geraet', i: 0 } }, tagebuch: 'Viktor hat die Zimmerkarte aus Hildegards Handtasche. In Bermuda.' },
    { id: 'missionen-hose-flur', mission: 'iw-hose-flur', name: 'Lange Hose Pflicht: Die Wäsche', text: 'Im Flur quietscht ein Wäschewagen. Es riecht sauber. Viktor bleibt stehen.', ort: 'wing-3000.halle', platz: 'geraet', i: 0,
      zeige: { mission: 'missionen-hose-karte' }, wenn: { mission: 'missionen-hose-karte' }, sperre: 'Ohne Zimmerkarte kommt Viktor nicht ins Zimmer. Die hat Hildegard, und die sitzt im Il Palazzo.', sats: 1000,
      wirkung: { flag: { 'missionen-hose-flur': true }, versetze: { karte: 'out', at: [74, 117] } }, tagebuch: 'Die lange Hose war in der Wäsche. Viktor hat sie sich vom Wagen geholt.' },
    { id: 'missionen-hose', mission: 'iw-hose-trocken', name: 'Lange Hose Pflicht: Trocken bleiben', text: 'Die Hose sitzt. Zwischen Viktor und dem Abendessen liegen elf Rasensprenger.', at: [75, 116],
      zeige: { mission: 'missionen-hose-flur' }, wenn: { mission: 'missionen-hose-flur' }, sperre: 'Erst braucht Viktor die Hose.', sats: 2000,
      wirkung: { ruf: { personal: 4, familie: 3 }, flag: { 'missionen-hose': true }, gib: 'zimmer-hose', trage: 'zimmer-hose', laune: 8, versetze: { ort: 'il-palazzo-terrasse', platz: 'tisch', i: 0 } }, tagebuch: 'Viktor kam in langer, trockener Hose ins Il Palazzo. Der Oberkellner hat genickt.' },
    { id: 'missionen-bier', mission: 'iw-bier', name: 'Nur noch Bier', text: 'Von eins bis sieben gibt es nur Bier. Ein Fass steht noch da. Die Familie hat Durst, die Engländer auch.', ort: 'xtra-time.bar', platz: 'theke', i: 3,
      wenn: { zeit: ['05:30', '07:00'] }, sperre: 'Nur noch Bier gibt es hier zwischen 1 und 7 Uhr. Jetzt gibt es alles. Christian findet das unübersichtlich.', sats: 4000,
      wirkung: { ruf: { englaender: 6, familie: 3 }, flag: { 'missionen-bier': true }, pegel: 14, laune: 8 }, tagebuch: 'Ein Fass, zwanzig Krüge für die Familie, einer für den Vorstand. Christian hat geliefert.' },
  ],
  // Was die Missionen in der Welt hinterlassen (Merker: missionen-buffet, missionen-hose, missionen-bier)
  punkte: [
    { id: 'missionen-nachtischplatte', at: [50, 57], name: 'Nachtischplatte', zeichen: 'teller', wenn: { flag: 'missionen-buffet', zeit: ['16:00', '21:30'], nicht: { wetter: ['regen', 'flut'] } }, rede: [
      { einmal: 'tag', sagt: 'Ein Flan mit Zettel: „Für den, der die Familie geholt hat. Nicht für Christian. Hildegard.“', wirkung: { satt: 18, laune: 6, tagebuch: 'Hildegard hat einen Flan aufgehoben.' } },
      { sagt: 'Leer. Unter Hildegards Zettel steht jetzt in anderer Schrift: „War lecker. Plus 70 Prozent.“' }] },
    { id: 'missionen-kniefoto', ort: 'il-palazzo-terrasse', platz: 'tisch', i: 1, name: 'Aushang am Eingang', zeichen: 'lupe', wenn: { flag: 'missionen-hose-karte' }, rede: [
      { wenn: { flag: 'missionen-hose' }, einmal: 'tag', sagt: 'Ein Foto von zwei Knien, durchgestrichen. Darunter neu: „Dieser Herr besitzt eine Hose.“ Der Oberkellner nickt dir zu.', wirkung: { laune: 4, ruf: { personal: 1 } } },
      { wenn: { flag: 'missionen-hose' }, sagt: '„Dieser Herr besitzt eine Hose.“ Jemand hat einen Stern danebengemalt.' },
      { sagt: 'Ein Foto von zwei Knien. „Zutritt nur bedeckt.“ Die Knie kommen dir bekannt vor.', wirkung: { laune: 1 } }] },
    { id: 'missionen-stammkrug', ort: 'xtra-time.bar', platz: 'theke', i: 3, name: 'Krug mit Gravur', zeichen: 'glas', wenn: { flag: 'missionen-bier', nicht: { zeit: ['05:30', '07:00'] } }, rede: [
      { einmal: 'tag', sagt: '„C. Rüther, Vorstand Bier.“ Der Krug ist voll, und dahinter steht eine Dose für unterwegs.', wirkung: { pegel: 12, laune: 5, gib: { dosenbier: 1 } } },
      { sagt: 'Leer. In der Schlange dahinter sagt jemand leise: „That’s him.“', wirkung: { ruf: { englaender: 1 } } }] },
  ],
};
