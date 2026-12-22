// Ibiza-Welt, Paket „missionen“, Gruppe „regen“: „Land unter in der Lobby“, „Lobby-Rafting“ (beide nur an Regentagen) und das Finale
// „Abreise“ in vier Abschnitten. Missionen unter js/ibiza/missionen/regen/, Bausteine dazu in js/quest/flut.js, Übergabe docs/ibiza/missionen-regen.md.
import { stand, danach } from './regen/rueckblick.js';
import landUnter from './regen/land-unter.js';
import rafting from './regen/rafting.js';
import abreise from './regen/abreise.js';
import { enemies } from './regen/figuren.js';

const NASS = { wetter: ['regen', 'flut', 'nachflut'] };
const VORHER = ['missionen-buffet', 'missionen-hose', 'missionen-bier', 'missionen-liegenkrieg', 'missionen-sauna', 'missionen-masterclass', 'missionen-strandverkauf', 'missionen-credits'];
const teil = (n, x) => ({ id: `missionen-abreise-${n}`, mission: `iw-abreise-${n}`, sats: 0, again: 0, ...x });

export default {
  missions: [landUnter, rafting, ...abreise], enemies, themes: {},
  starts: [
    { id: 'missionen-landunter', mission: 'iw-landunter', name: 'Land unter in der Lobby', ort: 'lobby-palace.rezeption', platz: 'theke', i: 3, wenn: NASS,
      text: 'Die Lobby läuft voll. Das ganze Gepäck und Hildegards Handtasche schwimmen Richtung Terrasse. Bis zu drei Rüthers.', sperre: 'Noch ist hier alles trocken. An einem Regentag sieht das anders aus.',
      sats: 4000, wirkung: { flag: { 'missionen-lobby-gerettet': true }, ruf: { personal: 5, familie: 6 }, nass: 60, laune: 8, gib: { 'missionen-gummistiefel': 1 } }, tagebuch: 'Hochwasser in der Lobby. Zehn Koffer gerettet und eine Handtasche voller Brötchen.' },
    { id: 'missionen-rafting', mission: 'iw-rafting', name: 'Lobby-Rafting', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'gepaeckwagen', wenn: NASS,
      text: 'Christian, eine Luftmatratze, vier Runden durch die Lobby. Allein gegen die Engländer oder zu zweit als Quest-Rennen.', sperre: 'Zum Raften fehlt noch etwas. Wasser. Komm an einem Regentag wieder.',
      sats: 4000, wirkung: { flag: { 'missionen-rafting-sieger': true }, ruf: { englaender: 6, personal: -1 }, nass: 80, laune: 12 }, tagebuch: 'Lobby-Rafting gewonnen. Christian besteht auf einem Pokal.' },
    teil(1, { name: 'Abreise', ort: 'wing-3000.zimmer-3102', platz: 'tisch', wenn: { mission: VORHER }, weiter: 'missionen-abreise-2',
      text: 'Das Finale. Alle fünf Rüthers packen, der Koffer hat 70 Prozent mehr Inhalt, und Gabrielle kommt zum Abschied. Vier Abschnitte; nach jedem kannst du Pause machen.',
      sperre: 'Der Koffer bleibt noch leer. Erst wollt ihr hier alles erlebt haben: Buffet, lange Hose, Bier, Liegen, Sauna, Masterclass, Strandverkauf und Boutique.',
      wirkung: { flag: { 'missionen-koffer-gepackt': true } }, tagebuch: 'Der Koffer ist zu. Alle fünf saßen drauf.' }),
    teil(2, { name: 'Abreise: Der Flughafenbus', karte: 'out', at: [75, 115], zeige: { mission: 'missionen-abreise-1' }, wenn: { mission: 'missionen-abreise-1' }, weiter: 'missionen-abreise-3',
      text: 'Mit dem Koffer durch die geflutete Anlage zum Bus.', sperre: 'Erst packen.', wirkung: { flag: { 'missionen-bus-weg': true }, nass: 60 }, tagebuch: 'Die Straße zum Flughafen ist weg. Der Bus auch.' }),
    teil(3, { name: 'Abreise: Nur für Personal', karte: 'out', at: [67, 40], zeige: { mission: 'missionen-abreise-2' }, wenn: { mission: 'missionen-abreise-2' }, weiter: 'missionen-abreise-4',
      text: 'Durch Küche und Wäscherei zur Treppe aufs Dach.', sperre: 'Erst zum Bus.', wirkung: { ruf: { personal: -2 } }, tagebuch: 'Den Koffer durch die Küche getragen. Der Koch hat die Brötchen erkannt.' }),
    teil(4, { name: 'Abreise: Die Charter-Haunebu', karte: 'dach-lobby', at: [12, 21], zeige: { mission: 'missionen-abreise-3' }, wenn: { mission: 'missionen-abreise-3' }, sats: 12_000, again: 1200,
      text: 'Landeplatz räumen, Feuer an, Koffer aufs Kreuz. Dann nach Hause.', sperre: 'Erst muss der Koffer hier hoch.',
      wirkung: { flag: { 'missionen-abgereist': true }, ruf: { familie: 10, personal: 5, englaender: 5 }, laune: 20, gib: { 'missionen-kofferanhaenger': 1 } }, tagebuch: 'Abreise mit der Charter-Haunebu, vom Dach der Lobby. Der Koffer flog zuerst.', danach }),
  ],
  dinge: {
    'missionen-gummistiefel': { name: 'Gummistiefel', text: 'Vom Personal, als Dank. Innen nass, außen gelb.', platz: 'fuss', tags: ['regenfest'], schutz: { nass: 0.5 }, zeichne: { form: 'schuhe', farbe: '#F2C94C' } },
    'missionen-kofferanhaenger': { name: 'Kofferanhänger', text: '„HGN“. Hagen hat keinen Flughafen. Der Koffer kam trotzdem an.', benutzen: { wirkung: { laune: 4 }, sagt: 'Einmal dran riechen. Chlor, Brötchen, Sommer.', bleibt: true } },
  },
  punkte: [ // die Welt danach
    { id: 'missionen-dankschild', ort: 'lobby-palace.rezeption', platz: 'geraet', name: 'Aushang der Rezeption', zeichen: 'stern', wenn: { flag: 'missionen-lobby-gerettet' },
      rede: [{ einmal: 'immer', sagt: '„Wir danken den Gästen Rüther für zehn Koffer. Der elfte bekommt eine eigene Suchmeldung.“ Darunter klebt ein Umschlag.', wahl: [{ text: 'Umschlag aufmachen', sagt: 'Trinkgeld. Rückwärts.', wirkung: { sats: 500, laune: 4 } }] },
        { sagt: '„Hochwasserstand“, darunter ein Strich an der Wand. Daneben hat jemand „Christian“ geschrieben, auf Kniehöhe.' }] },
    { id: 'missionen-siegerpodest', ort: 'lobby-palace.buehne', platz: 'buehne', name: 'Siegerpodest', zeichne: { form: 'pokal', farbe: '#F2C94C' }, wenn: { flag: 'missionen-rafting-sieger' },
      rede: [{ einmal: 'tag', sagt: 'Eine Dose auf einem Teller: der Lobby-Cup. Die Engländer haben unterschrieben. Alle mit „Kevin“.', wahl: [{ text: 'Auf den Sieg', wirkung: { pegel: 6, laune: 6, ruf: { englaender: 1 } }, sagt: 'Schmeckt nach Teppich und Ruhm.' }, { text: 'Stehen lassen', sagt: 'Er glänzt.' }] },
        { sagt: 'Der Lobby-Cup. Heute schon gefeiert.' }] },
    { id: 'missionen-album-abreise', ort: 'dach-lobby.glasdach', platz: 'aussicht', name: 'Rückblick', zeichen: 'kamera', wenn: { flag: 'missionen-abgereist' }, rede: stand },
  ],
};
