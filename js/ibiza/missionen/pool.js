// Ibiza-Welt, Paket „missionen“, Gruppe „pool“: Liegen-Krieg (Pool Palace), Duschpflicht vor der Sauna (Zentropia, Viktor solo) und
// Masterclass Ibiza (Kongresszentrum, Saal Es Vedrà). Hier: Startpunkte, Wirkung und was die Welt danach zeigt; die Missionen selbst in
// pool/*.js. Übergabe mit Merkern und Prüfstand: docs/ibiza/missionen-pool.md.
import '../../jahr/figuren.js'; // die Rubberts als Gegnertypen
import { THEMES } from '../../quest/draw.js';
import { A } from './pool/gemeinsam.js';
import { GEGNER } from './pool/figuren.js';
import { liegenkrieg } from './pool/liegen.js';
import { sauna } from './pool/sauna.js';
import { masterclass } from './pool/masterclass.js';

const TUCH = { passiv: true, karte: 'out', wenn: { flag: 'missionen-pool-koenig', wetter: 'schoen' } };

export default {
  starts: [{
    id: 'missionen-liegenkrieg', mission: 'iw-liegenkrieg', name: 'Liegen-Krieg', karte: 'out', at: [58, 109], sats: 4000,
    text: 'Acht gute Liegen, acht fremde Handtücher. In fünf Minuten zählt der Poolboy durch. Wer die Mehrheit hat, hat den Pool.',
    wenn: { zeit: ['07:00', '18:00'], wetter: 'schoen' }, sperre: 'Gerade will hier keiner liegen. Der Krieg geht bei Sonne weiter, zwischen sieben und achtzehn Uhr.',
    wirkung: { laune: 12, ruf: { familie: 4, englaender: -3, personal: 1 }, flag: { 'missionen-pool-koenig': true }, gib: { 'missionen-blumentuch': 1 } },
    tagebuch: 'Den Liegen-Krieg gewonnen. Der Poolboy hat „Rüther“ aufgeschrieben. Mutter Rubbert redet weiter mit uns, nur lauter.',
  }, {
    id: 'missionen-sauna', mission: 'iw-sauna', name: 'Duschpflicht vor der Sauna', ort: 'spa.empfang', at: [6, 21], sats: 4000,
    text: 'Viktor will in die Sauna. Das Personal will, dass er vorher duscht. Einer von beiden wird nass. Viktor geht allein.',
    wenn: { zeit: ['09:00', '20:00'] }, sperre: 'Die Sauna wird erst um neun angeheizt und ist um acht Uhr abends kalt.',
    wirkung: { erholung: 25, laune: 8, ruf: { personal: -3, familie: 2 }, flag: { 'missionen-sauna-trocken': true } },
    tagebuch: 'Viktor war in der Sauna. Vorher duschen: nein. Nachher duschen: wird noch ausdiskutiert.',
  }, {
    id: 'missionen-masterclass', mission: 'iw-masterclass', name: 'Masterclass Ibiza', ort: 'kongress.foyer', at: [19, 16], sats: 4000,
    text: 'Moshe hält im Saal Es Vedrà eine Masterclass für Urlauber. Nur noch zwölf Plätze, sagt das Banner. Im März waren es auch zwölf.',
    wenn: { zeit: ['10:00', '19:00'] }, sperre: 'Der Saal ist zu. Die nächste Masterclass beginnt um zehn. Es sind nur noch zwölf Plätze frei.',
    wirkung: { laune: 10, ruf: { familie: 3, englaender: 3, personal: 2 }, flag: { 'missionen-masterclass-voll': true }, gib: { 'missionen-kugelschreiber': 1 } },
    tagebuch: 'Die Masterclass war ausverkauft. Zum ersten Mal wirklich. Moshe ist früher gegangen.',
  }],
  missions: [liegenkrieg, sauna, masterclass],
  enemies: GEGNER,
  themes: { 'iw-zentropia': { ...THEMES.ibizain, cone: '#3F9FF5', coneK: 2.2 } }, // der Blickkegel ist hier Wasser
  dinge: {
    'missionen-blumentuch': { name: 'Blümchenhandtuch', text: 'Von Mutter Rubbert. Mit Namensschild und Zimmernummer.', stapel: 1, platz: 'hand', zeichne: { form: 'handtuch', farbe: '#3FC1B0' } },
    'missionen-kugelschreiber': { name: 'Kugelschreiber', text: '„Unterschreib deinen Erfolg.“ Schreibt nur bergab.', stapel: 3, bild: A('stifte'), benutzen: { wirkung: { laune: 3 }, sagt: 'Klick, klick, klick. Beruhigt.' } },
  },
  punkte: [
    // Nach dem Liegen-Krieg liegen am Pool fünf Rüther-Handtücher, und die Familie hat einen Stammplatz
    ...[[50, 96, 'a'], [57, 92, 'a'], [44, 106, 'a'], [60, 104, 'b'], [54, 110, 'b']].map(([x, y, l], i) => ({ ...TUCH, id: `missionen-pool-tuch${i + 1}`, at: [x, y], bild: A(`tuch-wir-${l}`) })),
    { id: 'missionen-stammplatz', karte: 'out', at: [61, 111], name: 'Stammplatz', bild: A('regeln'), wenn: { flag: 'missionen-pool-koenig' },
      rede: [
        { wenn: { wetter: 'nass' }, sagt: '„Reserviert: Familie Rüther.“ Die Schrift läuft. Hildegards Handtuch liegt trotzdem noch da.' },
        { wenn: { einmal: 'missionen-stammplatz' }, sagt: '„Reserviert: Familie Rüther.“ Unterschrieben vom Poolboy. Mutter Rubbert hat ein Fragezeichen dahinter gemalt.', wahl: [
          { text: 'Kurz hinlegen', sagt: 'Eine Viertelstunde König. Mehr braucht man nicht.', wirkung: { erholung: 14, sonne: 5, laune: 5, einmal: 'missionen-stammplatz' } },
          { text: 'Den Engländern überlassen', wenn: { nicht: { ruf: { englaender: 60 } } }, sagt: 'Cheers! Sie legen vier Handtücher auf eine Liege.', wirkung: { ruf: { englaender: 4, familie: -1 }, einmal: 'missionen-stammplatz' } },
          { text: 'Weitergehen' }] },
        { sagt: 'Für heute wart ihr dran. Jetzt liegt Hildegard. Die steht erst zum Abendessen wieder auf.' },
      ] },
    // Zentropia: Das Schild vor der Sauna hat einen Nachtrag
    { id: 'missionen-sauna-schild', ort: 'spa.umkleide', at: [30, 6], name: 'Neues Schild', bild: A('duschliste'), wenn: { flag: 'missionen-sauna-trocken' },
      rede: [
        { wenn: { team: 'viktor', einmal: 'missionen-schild' }, sagt: '„Duschpflicht. Gilt auch für Gäste mit Argumenten.“ Viktor liest es zweimal und ist gerührt.', wahl: [
          { text: 'Ausdiskutieren', chance: { basis: 0.45, ruf: { personal: 0.02 }, zustand: { betrunken: -0.2 } },
            gut: { sagt: 'Die Mitarbeiterin sucht das Gegenargument und findet keins. Viktor bekommt ein Handtuch geschenkt.', wirkung: { gib: { handtuch: 1 }, laune: 5, einmal: 'missionen-schild' } },
            schlecht: { sagt: 'Das Gegenargument hat einen Schlauch.', wirkung: { nass: 60, laune: -3, einmal: 'missionen-schild', effekt: { art: 'spritzt', gruppe: true } } } },
          { text: 'Gehen' }] },
        { sagt: '„Duschpflicht. Gilt auch für Gäste mit Argumenten.“ Darunter ein Strichmännchen mit großer Sprechblase, durchgestrichen.' },
      ] },
    // Kongresszentrum: Vor der Mission wirbt das Banner, danach ist zum ersten Mal wirklich ausverkauft
    { id: 'missionen-banner', ort: 'kongress.foyer', at: [18, 15], name: 'Banner der Masterclass', bild: A('banner'), passiv: true, wenn: { nicht: { flag: 'missionen-masterclass-voll' } } },
    { id: 'missionen-banner-voll', ort: 'kongress.foyer', at: [18, 15], name: 'Banner der Masterclass', bild: A('banner'), wenn: { flag: 'missionen-masterclass-voll' },
      rede: [
        { wenn: { einmal: 'missionen-warteliste' }, sagt: 'Über der Zwölf klebt ein Zettel: „Ausverkauft. Warteliste hier.“ Auf der Warteliste stehen der Kegelclub, viermal „Dave“ und ein Moshe.', wahl: [
          { text: 'Eintragen', kostet: { sats: 12 }, pleite: 'Nicht mal zwölf Sats. Genau die Zielgruppe.', sagt: 'Zwölf Sats Bearbeitungsgebühr. Dafür gibt es den Kugelschreiber.', wirkung: { gib: { 'missionen-kugelschreiber': 1 }, einmal: 'missionen-warteliste' } },
          { text: 'Der Kegelbahn wegen fragen', sagt: 'Der Portier zeigt nach draußen. Der Kegelclub ist seit Stunden unterwegs dorthin.', wirkung: { laune: 3, einmal: 'missionen-warteliste' } },
          { text: 'Weitergehen' }] },
        { sagt: '„Ausverkauft.“ Daneben neu, mit Klebeband: „Nächste Masterclass: nur noch zwölf Plätze.“' },
      ] },
  ],
};
