// Ibiza-Welt, Paket „gegner“: Ihr zwei gegeneinander. Zwei Spieler ärgern sich zeitversetzt: einbrechen, unterschieben, melden, Hildegards Handtasche.
// tafeln.js feste Listen · online.js Art ibiza-gegner (Merge) · hilfe.js Gegner, Ausgang, Ersatzfach · zimmer.js Einbruch · faelle.js was beim Opfer
// ankommt · melden.js Rezeption und Kasten · tasche.js Handtasche · heft.js Stand, Frieden, nächster Schritt, Krämers. Übergabe: docs/ibiza/gegner.md
import { wirke, hat, fern } from '../kern.js';
import { BEUTE } from './tafeln.js';
import { KIND, ART } from './online.js';
import { P, clean, feind, ausgang, fehlt, rechnung, sag } from './hilfe.js';
import { EINLASS, REZEPTION as KARTE, punkteZimmer, minute as zimmerMinute } from './zimmer.js';
import { PUTZ, SECURITY, SECURITY_NAH, THEKE, KONTROLLE, punkteFaelle, post, heim, daheim, umgeraeumt, taschenfund, minute as faelleMinute, tag as faelleTag } from './faelle.js';
import { REZEPTION as MELDEN, punkteMelden } from './melden.js';
import { HILDEGARD, punkteTasche, weg, minute as taschenMinute, tag as taschenTag } from './tasche.js';
import { HEFT, gehoert, anwesend, kraemerZug, fremderFall } from './heft.js';

const NAME = ['', 'Fremde Fernbedienung', 'Fremdes Kopfkissen', 'Linke Badelatsche', 'Waschbeckenstöpsel', 'Kaffeekapseln'], HEHLER = [0, 60, 40, 15, 20, 70], FORM = [null, { form: 'handy', farbe: '#2E3338' }, { form: 'handtuch', farbe: '#FFFFFF' }, { form: 'tasche', farbe: '#E0634C' }, { form: 'ring', farbe: '#5B6670' }, { form: 'dose', farbe: '#6B4426' }];
const SATZ = ['', 'Aus einem fremden Zimmer. Sie schaltet hier nichts um.', 'Weich. Noch warm.', 'Links, Größe 43. Rechts steht woanders und wartet.', 'Mit Kettchen. Irgendwo läuft gerade ein Waschbecken leer.', 'Sechs Stück, kräftig. Der Bestohlene ist es morgens nicht mehr.'];
const umgestellt = (nr, x) => ({ art: 'schlecht', wenn: k => umgeraeumt(k) === nr, ...x });
const heftGeben = (k, text) => { wirke({ gib: { 'gegner-heft': 1 } }, k); sag(k, text); };
// Das Heft liegt unter der Zimmertür. In der Stadt gibt es die nicht: Dort wartet es, bis die Gruppe wieder auf der Anlage ist (die nächste Minute holt es nach)
function heftDa(k) {
  const p = P(k);
  if (hat(k.s, 'gegner-heft') || fern(k.karte)) return;
  if (p.los) heftGeben(k, 'Unter der Tür lag ein Heft: „Fehde, laufendes Jahr“. Es steckt jetzt in deiner Tasche.'); // auch wenn der andere angefangen hat
  else if (p.seit && k.l.tag > p.seit) heftGeben(k, 'Unter der Tür lag ein Heft: „Fehde, laufendes Jahr“. Aufschlagen: in der Tasche.');
}

export default {
  id: 'gegner', clean, gehoert,
  dinge: {
    'gegner-heft': { name: 'Fehdeheft', stapel: 1, text: 'Wer wem was angetan hat. Aufschlagen zeigt den Stand und was als Nächstes geht.', zeichne: { form: 'buch', farbe: '#B03B3B' }, benutzen: { bleibt: true, wirkung: { tun: { rede: HEFT } } } },
    'gegner-karte': { name: 'Zweitkarte', stapel: 1, text: 'Für ein Zimmer, das nicht deins ist. Öffnet einmal.', zeichne: { form: 'brief', farbe: '#DCE6EE' } },
    'gegner-handtasche': { name: 'Hildegards Handtasche', stapel: 1, text: 'Braun, mit Bügel. Verstecken oder zurückgeben, heute noch. Über Nacht findet sie sie.', zeichne: { form: 'tasche', farbe: '#8A5D36' } },
    'gegner-keks': { name: 'Hildegards Keks', text: 'Aus der Handtasche. Trocken, aber von Herzen.', stapel: 9, zeichne: { form: 'broetchen', farbe: '#C98F4E' }, benutzen: { sagt: 'Trocken wie ein Familienrat. Hilft trotzdem.', wirkung: { satt: 6, laune: 4 } } },
    'gegner-loeffel': { name: 'Vorlegelöffel', text: 'Silber, Gravur vom Haus. Am Buffet wird gezählt.', stapel: 9, tags: ['diebesgut'], hehler: 50, zeichne: { form: 'schluessel', farbe: '#C9CED6' } },
    ...Object.fromEntries(BEUTE.map((B, i) => B && [B.ding, { name: NAME[i], text: SATZ[i], stapel: 9, tags: ['diebesgut'], hehler: HEHLER[i], zeichne: FORM[i] }]).filter(Boolean)),
  },
  zustaende: {
    'gegner-drin': { name: 'Im falschen Zimmer', art: 'schlecht', erklaert: 'Nach einer halben Stunde kommt jemand. Hinaus geht es an jeder Stelle im Zimmer mit „Fertig, raus hier“.' },
    'gegner-rechnung': { name: 'Rechnung offen', art: 'gut', wenn: k => P(k).los && rechnung(feind(k)) > 0, erklaert: 'Der andere hat zuletzt zugeschlagen. Wer sich revanchiert, dem gelingt mehr, und es gibt einen Punkt extra.' },
    'gegner-beweis': { name: 'Beweis in der Hand', art: 'gut', erklaert: 'Du hast einen Täter überführt. Die nächste Meldung an der Rezeption oder im Beschwerdekasten wird geglaubt.' },
    'gegner-verleumder': { name: 'Schwätzer', art: 'schlecht', blick: 1.15, erklaert: 'Deine letzte Meldung war erfunden. Heute glaubt dir an der Rezeption keiner mehr, und man sieht genauer hin.' },
    'gegner-tasche-weg': { name: 'Handtasche vermisst', art: 'schlecht', wenn: weg, wirkt: { laune: -1.5 }, erklaert: 'Hildegards Handtasche ist weg. Keine Kekse, für niemanden, bis sie wieder da ist. Was zu tun ist, steht im Fehdeheft.', sprueche: { hildegard: ['Meine Handtasche ist weg. Ich fühle mich wie ohne Arm.', 'Wer sie hat, den finde ich. Ich finde jeden.'], alle: ['Keine Kekse. Seit Stunden.'] } },
    'gegner-bett': umgestellt(1, { name: 'Bett steht quer', wirkt: { erholung: -2 }, erklaert: 'Jemand hat in 3102 das Bett quer gestellt. So schläft keiner. Herrichten: im eigenen Zimmer bei „Hier war jemand“.' }),
    'gegner-klima': umgestellt(2, { name: '16 Grad in 3102', wirkt: { erholung: -2 }, erklaert: 'Jemand hat die Klimaanlage verstellt. Der Knopf liegt in der Seifenschale. Herrichten: im eigenen Zimmer bei „Hier war jemand“.' }),
    'gegner-schuhe': umgestellt(3, { name: 'Zwei linke Schuhe', tempo: 0.9, erklaert: 'Jemand hat in 3102 die Schuhe vertauscht. Man läuft langsamer. Herrichten: im eigenen Zimmer bei „Hier war jemand“.', sprueche: { alle: ['Ich gehe im Kreis. Das sind die Schuhe.'] } }),
    'gegner-alphabet': umgestellt(4, { name: 'Nach dem Alphabet', wirkt: { laune: -1 }, erklaert: 'Jemand hat in 3102 alles nach dem Alphabet sortiert. Man findet nichts. Herrichten: im eigenen Zimmer bei „Hier war jemand“.' }),
    'gegner-fehlt': { name: 'In 3102 fehlt etwas', art: 'schlecht', wenn: k => P(k).faelle.some(f => f.g && f.a === 'bruch' && f.st !== 'neu') && !!fehlt(k), wirkt: { laune: -0.8 }, erklaert: 'Jemand hat etwas mitgenommen. Zurück holt man es am Sideboard im Zimmer des anderen. Sonst bringt die Rezeption irgendwann Ersatz.' },
    'gegner-schwer': { name: 'Tasche schwerer als vorhin', art: 'schlecht', wenn: k => !!taschenfund(k), tempo: 0.97, erklaert: 'In deiner Tasche ist etwas, das nicht dir gehört. Fehdeheft aufschlagen, „Meine Tasche ausräumen“, bevor die Security fragt.' },
  },
  nacht: [{ wenn: k => [1, 2].includes(umgeraeumt(k)), wirkung: { erholung: -10, tagebuch: 'Schlecht geschlafen. 3102 ist immer noch nicht hergerichtet.' } }],
  ereignisse: [{ id: 'gegner-suche', name: 'Hildegard sucht ihre Handtasche', text: 'Alle helfen. Keiner freiwillig.', chance: 0, dauer: 60 }], // läuft nur, solange die Handtasche weg ist (tasche.js minute)
  sprueche: [
    { wenn: [{ zustand: 'gegner-drin' }], wer: 'christian', sagt: 'Wir sind nur kurz drin. Das hat noch jeder gesagt.' },
    { wenn: [{ zustand: 'gegner-drin' }], wer: 'viktor', sagt: 'Schönes Bett. Ich leg mich nur kurz hin.' },
    { wenn: [{ zustand: 'gegner-rechnung' }], wer: 'hildegard', sagt: 'Eine Rechnung bezahlt man. Sofort.' }],
  orte: { 'kind:zimmer': { einlass: EINLASS } },
  punkte: [...punkteZimmer, ...punkteFaelle, ...punkteMelden, ...punkteTasche],
  anhang: [HILDEGARD, { tags: ['rezeption'], wahl: [...KARTE, ...MELDEN.wahl, ...THEKE], rede: MELDEN.rede }, { tags: ['putzkolonne'], wahl: PUTZ }, { tags: ['security'], wahl: SECURITY, nah: SECURITY_NAH }],
  daten: { // was Funktionen verteilen, für die Prüfung der Verweise (test/ibiza-welt/hilfe.mjs)
    gib: Object.fromEntries(['gegner-heft', 'gegner-handtasche', ...BEUTE.filter(Boolean).map(B => B.ding)].map(d => [d, 1])), zustand: ['gegner-drin', 'gegner-beweis', 'gegner-verleumder'], rede: KONTROLLE },
  online: { kinds: { [KIND]: ART } },
  on: {
    minute(k) {
      ausgang(k); anwesend(k); post(k); if (daheim(k)) heim(k);
      zimmerMinute(k); faelleMinute(k); taschenMinute(k); kraemerZug(k);
      heftDa(k);
    },
    ort(k, ort) { if (ort === k.s.flags.zimmer) heim(k); },
    tag(k) {
      P(k).seit ||= k.l.tag; heftDa(k);
      taschenTag(k); faelleTag(k); fremderFall(k);
    },
  },
};
