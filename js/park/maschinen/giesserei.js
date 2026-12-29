// Paket „maschinen“, Gießhalle innen: Alle halbe Stunde ist Abstich (takt.js abstich), fünf Minuten lang läuft das Eisen in die Kokillen. Meister Schmelz lässt an die Kette.
// Presshammer, Kran, Pfanne, Funken und Glut malt ../bild/maschinen-innen.js nach derselben Uhr.
import { M, B, finde, hatFund, warten, wirke, uhr } from './hilfe.js';
import { abstich, naechsterAbstich } from './takt.js';

const HALLE = 'park-giesshalle', WEG = 'park-giesshalle.ausgangsweg', GIESSEN = M('giessen');
const schmelz = { id: M('giesser'), name: 'Meister Schmelz', zeigName: true, bild: B('f-giesser'), tags: ['personal', M('personal')],
  tag: [{ von: '05:30', weg: true }, { von: '08:45', ort: WEG, at: [20, 25], tut: 'wartet auf die Farbe' }, { von: '20:10', weg: true }],
  nah: [{ wenn: k => abstich(k.l) != null, r: 9, sagt: 'Abstich! Augen auf, Gesicht weg!', einmal: 'besuch' }, { r: 4, sagt: 'Kirschrot ist kalt. Gelb ist fertig. Weiß ist zu spät.', einmal: 'tag' }],
  rede: [
    { wenn: k => abstich(k.l) != null, sagt: 'Jetzt läuft es. Wer hat zwei freie Hände?', wahl: [{ text: 'An die Kette', tun: { aktivitaet: GIESSEN } }, { text: 'Nur zusehen', sagt: 'Auch gut. Die Kette fragt euch in einer halben Stunde wieder.' }] },
    { sagt: k => (naechsterAbstich(k.l) == null ? 'Für heute ist alles gegossen. Morgen um Viertel nach neun wieder.' : `Nächster Abstich um ${uhr(naechsterAbstich(k.l))}. Vorher zieht hier keiner an irgendwas.`), wahl: [
      warten(k => naechsterAbstich(k.l), () => 'Auf den Abstich warten'),
      { text: 'Was wird gegossen?', sagt: 'Zahnräder. Es sind immer Zahnräder. Einmal war es eine Glocke, die hatte dann auch Zähne.' },
      { text: 'Und die Bahn dazwischen?', sagt: 'Fährt mitten durch. Ich winke jedes Mal. Zurück winkt keiner, die haben die Hände anders voll.' }, { text: 'Glück auf' }] }] };

export default {
  figuren: [schmelz],
  aktivitaeten: { [GIESSEN]: { form: 'dauer', name: 'Pfanne kippen', text: 'Alle Hände an die Kette, langsam ziehen, das Eisen läuft in die Rinne. Heiß genug, um jede nasse Jacke zu trocknen.', knopf: 'Ziehen', ort: HALLE, min: 5, sek: 8, wirkt: { erholung: -6, nass: -500 }, wenn: k => abstich(k.l) != null, sperre: 'Nur beim Abstich, um Viertel nach und Viertel vor.',
    ende: [{ wirkung: { laune: 5, zaehle: M('gegossen'), ruf: { personal: 1 }, zustand: { [M('russ')]: 40, [M('warm')]: 60 }, effekt: [{ art: 'steigt', was: 'feuer', n: 8, gruppe: true }, { art: 'bebt', ms: 300 }], tagebuch: 'Eine Pfanne Eisen gekippt. Es wurde ein Zahnrad.', sagt: 'Die Rinne steht voll, sie wird langsam rot. Es wird ein Zahnrad. Es war immer eins.' } }, { wirkung: finde('abstich') }], abbruch: { laune: -1 } } },
  minute(k) { if (k.karte === HALLE && abstich(k.l) != null && !hatFund(k, 'abstich')) wirke({ ...finde('abstich'), laune: 3, sagt: 'Abstich. Es wird so hell, dass alle gleichzeitig still sind.' }, k); },
};
