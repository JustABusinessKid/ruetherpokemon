// Gegnertypen der Missionsgruppe „essen“ (Datenform: js/quest/engine.js ENEMY_TYPES). Alle gezeichnet (art/ibiza-welt/missionen/essen/essen.py).
import { A } from './regie.js';
const englaender = sprite => ({
  name: 'Engländer', sight: 3, angle: 90, speed: 2.1, hp: 60, dps: 2, sprite: A(sprite), opt: { torkel: true, talks: 3500 },
  lines: { sus: ['Oi oi!'], talk: ['Nana! Cheers! Du bist die Beste!', 'Is this the queue? Ist das die Schlange?', 'Sun’s out, guns out! Hicks.', 'You all right, love? Setz dich, setz dich.'], calm: ['Wo war ich? Ah. Bier.'], wake: ['Hicks.'] },
});
export default {
  'iw-englaender': englaender('englaender'), 'iw-englaender-2': englaender('englaender-2'), 'iw-englaender-3': englaender('englaender-3'),
  'iw-braeutigam': { ...englaender('braeutigam'), name: 'Bräutigam' },
  'iw-rentner': {
    name: 'Reisegruppe', sight: 2, angle: 60, speed: 1.9, hp: 50, dps: 1, sprite: A('rentner'), opt: { talks: 3500 },
    lines: { sus: ['Ist das hier die Schlange?'], talk: ['Sind Sie die Reiseleitung?', 'Wir hatten Halbpension gebucht. Wo ist die andere Hälfte?'], calm: ['Erst der Pudding.'], wake: ['Sind wir schon da?'] },
  },
  'iw-verkaeufer': {
    name: 'Strandverkäufer', sight: 0, angle: 0, speed: 1.5, hp: 50, dps: 1, sprite: A('verkaeufer'),
    lines: { talk: ['Uhr? Brille? Beides?'], calm: ['Guter Preis!'], wake: ['Alles echt!'] },
  },
  'iw-kellner': {
    name: 'Kellner', sight: 4.4, angle: 64, speed: 1.8, hp: 70, dps: 2, sprite: 'q-kellner', opt: { talks: 2600 },
    lines: { sus: ['Moment. Sind das Knie?'], talk: ['Mein Herr. Die Hose. Es fehlt die Hälfte.', 'Bermuda ist eine Insel, keine Abendgarderobe.', 'Darf ich Ihnen die Tür empfehlen?'], calm: ['Tisch neun wartet.'], wake: ['Wo war ich? Der Wein.'], heard: ['Klirrt da was?'] },
  },
  'iw-oberkellner': {
    name: 'Oberkellner', sight: 4.8, angle: 60, speed: 1.8, hp: 90, dps: 2, sprite: A('oberkellner'), opt: { talks: 3000 },
    lines: { sus: ['Ich sehe Haut.'], talk: ['Lange. Hose. Zwei Wörter.', 'Wir hatten das Gespräch bereits. Vor vier Minuten.', 'Ihr Bein ist hier nicht reserviert.'], calm: ['Haltung.'], wake: ['Contenance.'] },
  },
  'iw-putzkraft': {
    name: 'Putzkraft', sight: 6, angle: 90, speed: 1.7, hp: 60, dps: 2, sprite: A('putzkraft'), opt: { talks: 3500 },
    lines: { sus: ['Señor?'], talk: ['Finger weg! Ist gewaschen!'], calm: ['Weiter, weiter.'], wake: ['Wo ist mein Wagen?'], heard: ['Wer wühlt da?'] },
  },
  'iw-putzaufsicht': {
    name: 'Etagendame', sight: 6, angle: 60, speed: 1.6, hp: 60, dps: 2, sprite: 'q-putzkraft', opt: { talks: 4000 },
    lines: { sus: ['Was tragen Sie da?'], talk: ['Das ist Hotelwäsche. Oder nicht? Dann weisen Sie sich aus.', 'Auf meinem Flur wird nicht gerannt. Und nicht in Unterwäsche.'], calm: ['Gut. Der Teppich liegt.'], wake: ['Etage drei, alles sauber.'] },
  },
  'iw-kind': {
    name: 'Kind mit Wasserpistole', sight: 0, angle: 0, speed: 2.8, hp: 30, dps: 1, sprite: A('kind'),
    lines: { talk: ['Peng!'], calm: ['Och.'], wake: ['Weiter!'] },
  },
  'iw-gaertner': {
    name: 'Gärtner', sight: 0, angle: 0, speed: 1.9, hp: 60, dps: 1, sprite: A('gaertner'),
    lines: { talk: ['Wer dreht hier dauernd ab?'], calm: ['Rasen trinkt auch.'], wake: ['Mein Schlüssel!'] },
  },
  'iw-spadame': {
    name: 'Frau vom Zentropia', sight: 0, angle: 0, speed: 2.2, hp: 60, dps: 1, sprite: A('spadame'),
    lines: { talk: ['Duschen. Vor allem.'], calm: ['Ich rieche Sie noch.'], wake: ['Wo ist mein Duschkopf?'] },
  },
};
