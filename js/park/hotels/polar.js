// Park-Welt, Paket „hotels“: Polarforschungsstation. Funk, Sternführung, Logbuch, Parkas, und der Gang zur Halle, der um elf zugeht.
import { POLAR, P, fuerAlle, ORT_IST as ORTE } from './gemein.js';
import { wirke } from '../../ibiza/kern.js';

const HALLE = 'park-polarhalle', GANG = `${POLAR}.gang`, OBS = `${POLAR}-og3.observatorium`;
const FUNK = [
  ['„Station, hier Station. Wer ist da?“', [['„Auch Station.“', '„Dann sind wir schon zwei.“ Pause. „Gut zu wissen.“'], ['„Hier ist Christian Rüther.“', '„Der Kurs steht gut“, sagt die Stimme. Dann knackt es. Christian ist blass.']]],
  ['Eine Stimme liest den Wetterbericht vor. Für gestern.', [['„Stimmt“, bestätigen', '„Danke“, sagt sie. Es klingt, als hätte sie lange darauf gewartet.'], ['„Und morgen?“', 'Papier raschelt. „Auch.“']]],
  ['Es rauscht. Dann, sehr klar: „Ist noch Suppe da?“', [['„Ja“', '„Ich komme.“ Zwanzig Minuten später steht jemand im Aufenthaltsraum und isst wortlos Suppe.'], ['„Nein“', 'Lange Stille. „Over.“ Selten klang ein Wort so endgültig.']]],
];
const funk = { id: 'hotels-funk', ort: `${POLAR}.aufenthaltsraum`, platz: 'funk', name: 'Funkgerät', zeichen: 'musik', rede: [
  { wenn: k => P(k).abend.eishoehle > 0 && k.s.einmal['hotels-funk-eis'] == null, sagt: 'Am Gerät hängt ein Zettel in Dr. Nordins Schrift: „Nachts hat jemand AUS DEM EIS gefunkt. Minus zwei Grad gemeldet. Wir forschen jetzt wirklich.“', wahl: [{ text: 'Nichts sagen', wirkung: { nie: 'hotels-funk-eis', laune: 8, ruf: { hotel: 2 }, tagebuch: 'Die Station forscht jetzt an unserem Funkspruch. Wir sind Wissenschaft.' }, sagt: 'Ihr geht sehr langsam und sehr unschuldig weiter.' }] },
  ...FUNK.map(([sagt, l], i) => ({ wenn: k => k.s.einmal['hotels-funk'] !== k.l.tag && k.l.tag % FUNK.length === i, sagt, wahl: l.map(([text, antwort]) => ({ text, sagt: antwort, wirkung: { einmal: 'hotels-funk', laune: 5, zaehle: 'hotels-funk', ton: [{ f: 900, t: 0.06 }, { f: 1200, t: 0.06 }] } })) })),
  { sagt: 'Rauschen. Heute hat keiner mehr etwas zu sagen. Es ist kein schlechtes Rauschen.' }] };
const logbuch = { id: 'hotels-logbuch', ort: `${POLAR}.kartenraum`, platz: 'logbuch', name: 'Logbuch', zeichen: 'karte', rede: [
  { wenn: { einmal: 'hotels-logbuch' }, sagt: k => `Das Stationslogbuch. Letzter Eintrag: „${['Wind aus Nord. Suppe aus Dose.', 'Nichts entdeckt. Erneut.', 'Gast fragt nach Eisbären. Haben ihm den Koch gezeigt.', 'Minus elf. Handschuh gefunden, links.'][k.l.tag % 4]}“ Darunter ist Platz.`, wahl: [
    { text: 'Hildegard schreibt', wenn: { team: 'hildegard' }, sagt: '„Hier müsste mal gelüftet werden.“ Mit Datum und Unterschrift.', wirkung: 'x' }, { text: 'Viktor schreibt', wenn: { team: 'viktor' }, sagt: '„Heizung geprüft. Lauwarm. Habe daran gedreht.“ Seitdem ist es in Kabine 104 sehr schön.', wirkung: 'x' }, { text: 'Christian schreibt', wenn: { team: 'christian' }, sagt: 'Nur eine Zahl. Eine große. Dr. Nordin wird sie für einen Messwert halten.', wirkung: 'x' }, { text: 'Einfach unterschreiben', sagt: 'Rüther. Mit Ü. Sauber, sachlich, für die Nachwelt.', wirkung: 'x' }].map(o => ({ ...o, wirkung: { einmal: 'hotels-logbuch', zaehle: 'hotels-logbuch', laune: 4, tagebuch: 'Im Logbuch der Polarstation verewigt. Mit Tinte, sie war zum Glück aufgetaut.' } })) },
  { sagt: 'Euer Eintrag trocknet noch. Morgen ist wieder eine Zeile frei.' }] };
// Hat Jonte Feierabend, nimmt man sich die Parkas selbst: Nachts will man in die Eishöhle
const haken = { id: 'hotels-parkas-haken', ort: `${POLAR}.ausruestung`, platz: 'regal', was: 'parkas', name: 'Parkas', zeichen: 'hand', wenn: [{ nicht: { zeit: ['08:00', '22:00'] } }, { nicht: { hat: 'hotels-parka' } }], rede: [{ sagt: 'Jonte hat Feierabend. An den Parkas hängt ein Zettel: „Nehmen. Eintragen. Zurückhängen. Zwei von drei reichen mir.“', wahl: [{ text: 'Parkas für alle nehmen', wirkung: fuerAlle('hotels-parka'), sagt: 'Eingetragen. Jetzt seht ihr aus wie Forschung.' }, { text: 'Hängen lassen' }] }] };
const aktivitaeten = { 'hotels-sterne': { form: 'dauer', name: 'Sternführung', text: 'Dr. Holm löscht das Licht. Man sieht erst nichts, dann zu viel.', min: 25, haltung: 'steht', ort: OBS, wenn: { zeit: ['19:30', '22:50'], einmal: 'hotels-sterne' }, sperre: 'Die Sternführung läuft von halb acht bis kurz vor elf.', wirkt: { erholung: 18, laune: 22 },
  ende: k => wirke({ einmal: 'hotels-sterne', zaehle: 'hotels-sterne', zustand: { 'hotels-klar': 180 }, tagebuch: k.l.wetter.klar ? 'Sternführung. Der hellste war ein Flugzeug. Dr. Holm hat es uns zuliebe nicht gesagt.' : 'Sternführung bei Wolken. Dr. Holm hat sie einzeln vorgestellt. Es war erstaunlich persönlich.', effekt: { art: 'steigt', was: 'stern', n: 8, gruppe: true } }, k), fertig: 'Licht an. Alle blinzeln, als wären sie weit weg gewesen.' } };

// Der Gang zur Halle: ab elf steht Ragna davor. Nur dieser Weg in die Halle ist zu, die anderen gehören anderen
const nachts = k => k.l.min >= 1380 || k.l.min < 360;
// In jeder Kabine mit Funkgerät und im Funkraum rauscht es, und alle paar Sekunden morst jemand „Suppe“
const MORSE = { s: '...', u: '..-', p: '.--.', e: '.' }, morse = [...'suppe'].flatMap(c => [...[...MORSE[c]].flatMap(z => (z === '-' ? [86, 86, 86, 0] : [86, 0])), 0, 0]);
const FUNKT = { rauschen: { laut: 0.12, hoch: 1500, welle: 0.3 }, musik: { bpm: 300, form: 'sine', laut: 0.1, noten: [...morse, ...Array(60).fill(0)] } };
const kabinen = Object.fromEntries(Object.entries(ORTE).filter(([id, o]) => id.startsWith(`${POLAR}-og`) && o.spots?.klang?.some(s => s[2] === 'funk')).map(([id]) => [id, { klang: [FUNKT] }]));
const orte = { ...kabinen, [HALLE]: { zugang: [{ wenn: k => k.karte !== POLAR || !nachts(k) || k.s.einmal['hotels-ragna'] === k.l.tag, sonst: 'Elf Uhr. Der Gang zur Halle ist zu. Hausordnung, Absatz vier. Unterschrieben: Rüther.', wer: 'hotels-ragna' }] },
  [`${POLAR}.aufenthaltsraum`]: { klang: [{ rauschen: { laut: 0.16, hoch: 1400, welle: 0.4 } }], wirkt: { nass: -40, erholung: 2 } }, [`${POLAR}.kartenraum`]: { klang: [{ rauschen: { laut: 0.06, tief: 300 } }] },
  ...Object.fromEntries([1, 2, 3].flatMap(n => ['flur-nord', 'flur-sued'].map((f, i) => [`${POLAR}-og${n}.${f}`, { klang: [{ rauschen: { laut: 0.1, hoch: i ? 1600 : 1100, welle: 0.25 } }] }]))) };
export function auswege(ort, z, k) {
  if (ort !== HALLE || k.karte !== POLAR) return [];
  return [{ text: '„Wir sind die Rüthers.“', sagt: '„Dann haben Sie das ja unterschrieben.“ Sie rückt keinen Zentimeter. Man muss ihr das lassen.' },
    { text: 'Kontrollgang anbieten: einmal durch die Halle, nichts anfassen', chance: { basis: 0.35, ruf: { hotel: 0.03 } }, gut: { sagt: '„Zu zweit sieht man mehr“, sagt sie und schließt auf. „Zehn Minuten.“', wirkung: { einmal: 'hotels-ragna', ruf: { hotel: 1 }, tagebuch: 'Nachts durch die Polarhalle gegangen. Dienstlich. Die Kunststoffpinguine haben sich nicht bewegt. Vermutlich.' } }, schlecht: { sagt: '„Ich gehe allein. Seit neun Jahren. Es fehlt nie einer.“' } },
    { text: 'Dann ins Bett: zur Suite', wirkung: { reise: '@zimmer' }, sagt: '„Um sechs mache ich auf“, sagt sie. „Gute Nacht.“' }];
}
const sprueche = [{ wenn: { ort: GANG, zeit: ['23:00', '05:00'] }, wer: 'hildegard', sagt: 'Die Frau an der Tür hat recht. Ihr gehört alle ins Bett.' }];
export default { punkte: [funk, logbuch, haken], aktivitaeten, orte, sprueche };
