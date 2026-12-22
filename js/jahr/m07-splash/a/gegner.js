// Hagener Summer Splash: Gegnertypen. Niemand kämpft, alle quatschen fest (nofight). Gezeichnete Figuren sind Statisten ohne Foto;
// Ramona und Hildegard treten mit ihrem echten Gesicht auf (face). Stefan selbst ist die gemeinsame Figur „stefan“ (js/jahr/figuren.js).
import { BILD } from '../../figuren.js';
import { A } from './bau.js';

export const GEGNER = {
  // Anwohner der Hüttenbergstraße: parkt, wo er immer parkt. Als Zurücksetzer (resets) stellt er sich wieder auf die Plane.
  'm07-nachbar': {
    name: 'Nachbar', sight: 5, angle: 90, speed: 2, hp: 80, dps: 4, sprite: A('q-nachbar'), quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Moment mal. Was wird das hier?', 'Liegt das da auf meinem Stellplatz?'],
      talk: ['Ich park hier seit 1987. Da gab es Sie noch gar nicht.', 'Haben Sie dafür eine Genehmigung? Ich frag ja nur.', 'Das ist ein Anwohnerparkplatz und kein Freibad.', 'Wenn mein Lack nass wird, hören Sie von mir.'],
      reset: ['So. Der steht jetzt wieder da. Gewohnheitsrecht.', 'Plane hin oder her, hier parke ich.'],
      calm: ['Ich behalte das im Auge.', 'Ich schreib mir das Kennzeichen auf. Irgendeins.'], wake: ['Wer steht auf meinem Platz?'],
      task: ['Abgeschleppt? Mein Wagen? Wo steht das?'], taskEnd: ['Hier stand doch gar kein Schild.'],
    },
  },
  // Kinder mit Wasserpistole: einzeln auf Streife oder als Verfolger (stalks). Die Banden an den Kreuzungen sind Zonen (Objekte).
  'm07-kid': {
    name: 'Kind mit Wasserpistole', sight: 5, angle: 100, speed: 2.3, hp: 40, dps: 2, sprite: A('q-wasserkid'), opt: { talks: 3000 }, heldText: 'Getroffen!',   // statt „Festgequatscht!“ aus der Ansicht
    lines: {
      sus: ['Da! Ist das der, der nie duscht?', 'Ziel erfasst!'],
      talk: ['Volltreffer! Der ist jetzt sauber!', 'Nachladen! Der läuft noch!', 'Meine Mama sagt, einmal im Jahr muss jeder.', 'Summer Splash! Keiner bleibt trocken!'],
      calm: ['Tank leer. Zum Brunnen!', 'Der ist weg. Wir kriegen ihn noch.'], wake: ['Wo ist er hin?'],
    },
  },
  // Ramona auf dem Weg zur Kasse (Wettläuferin, langsam: drei Einkaufswagen): kommt sie an, kauft sie alles. Wer sie sieht, hält sie kurz auf.
  'm07-ramona': {
    name: 'Ramona mit Unlimited Credits', sight: 0, angle: 0, speed: 0.7, hp: 100, dps: 0, face: 'ramona', opt: { runner: true },
    lines: {
      talk: ['Ich will nur kurz alle kaufen. Alle fünfzig.', 'Unlimited Credits! Das Limit bin ich.', 'Was ich nicht brauche, verkauf ich weiter. Alles muss raus.', 'Gibt es die auch als Palette?'],
      wake: ['Wo war ich? Ach ja. Alle.'],
    },
  },
  // Schwan am Hengsteysee: gehört der Steg ihm, gehört er ihm. Auf dem Wasser hält er Tretboote auf.
  'm07-schwan': {
    name: 'Schwan', heldText: 'Angefaucht!', sight: 4, angle: 140, speed: 2, hp: 50, dps: 3, sprite: A('q-schwan'), opt: { talks: 3500 },
    lines: {
      sus: ['*Der Schwan hebt den Kopf.*'], talk: ['*ZISCH!*', '*Der Schwan stellt sich quer. Das ist sein See.*', '*Flügel breit. Hier kommt keiner vorbei.*'],
      calm: ['*Der Schwan putzt sich, als wäre nichts gewesen.*'], wake: ['*Zisch?*'],
    },
  },
  'm07-dlrg': {
    name: 'Rettungsschwimmer', sight: 7, angle: 60, speed: 2.6, hp: 90, dps: 4, sprite: A('q-dlrg'), quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Hallo? Der Steg ist nur für Kursteilnehmer.', 'Sie da! Nicht vom Beckenrand … vom Seerand springen!'],
      talk: ['Haben Sie Seepferdchen? Zeigen Sie mal das Abzeichen.', 'Am Steg wird nicht gerannt.', 'Schwimmwesten-Kontrolle. Reine Routine.', 'Ich hab hier alles im Blick. Seit sechs Uhr.'],
      calm: ['Ich bin auf dem Turm.', 'Weitermachen. Aber langsam.'], wake: ['Hat einer gepfiffen?'],
    },
  },
  'm07-kursler': {
    name: 'Kursteilnehmerin', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: A('q-kursler'), opt: { talks: 4000 },
    lines: {
      sus: ['Sind Sie auch im Aqua-Kieser?', 'Huhu! Hier ist die Gruppe!'],
      talk: ['Der Stefan sagt, im Wasser wiegt die Hantel nur die Hälfte. Kostet aber das Gleiche.', 'Haben Sie auch die Zehnerkarte? Die gilt nur dienstags.', 'Nach dem Kurs gibt es Kaffee mit Butter drin. Man gewöhnt sich dran.', 'Welche Schwimmnudel ist Ihre? Die gelbe ist meine.'],
      calm: ['Ich geh mich schon mal eincremen.'], wake: ['Geht es los?'],
    },
  },
  // Aqua-Kieser: Stefan auf dem Weg zur Anmeldung (Wettläufer), beladen mit Schwimmnudeln und Kurslisten, deshalb langsam. Gleiche
  // Figur wie der gemeinsame Stefan (js/jahr/figuren.js); er sieht niemanden und redet nur, wenn ihn jemand aufhält.
  'm07-stefan': {
    name: 'Stefan mit Kursmaterial', sight: 0, angle: 0, speed: 0.55, hp: 150, dps: 0, sprite: BILD.qStefan, special: true, opt: { runner: true },
    lines: {
      talk: ['Gute Frage. Im Wasser wiegt alles weniger, nur der Beitrag nicht.', 'Erst anmelden, dann fragen. Ich bin auf dem Weg.', 'Nach dem Kurs ist man breit. Das ist der Sinn.', 'Die Zehnerkarte gilt auch im Wasser. Zahlung an das Kollektiv.'],
      wake: ['Wo war ich? Anmeldung. Richtig.'],
    },
  },
  // Tretboot-Rennen: Stefan strampelt im Schwanenboot zum Ziel (Wettläufer), die DLRG kontrolliert vom Boot aus.
  'm07-stefan-boot': {
    name: 'Stefan im Schwanenboot', sight: 0, angle: 0, speed: 1, hp: 150, dps: 0, sprite: A('q-stefan-boot'), special: true, opt: { runner: true },
    lines: {
      talk: ['Kontrolle? Das Boot gehört dem Kollektiv.', 'Treten ist auch Kieser. Nur nasser.', 'Moment, mein Bulletproof Coffee schwappt.', 'Ich fahr nicht langsam. Ich fahr solidarisch.'],
      wake: ['Weiter. Die Beine sind eh schon breit.'],
    },
  },
  'm07-dlrg-boot': {
    name: 'DLRG-Boot', heldText: 'Aufgehalten!', sight: 6, angle: 70, speed: 2.4, hp: 90, dps: 4, sprite: A('q-dlrg-boot'), opt: { talks: 4000 },
    lines: {
      sus: ['Tretboot! Beidrehen!'], talk: ['Schwimmwesten-Kontrolle. Wie viele Personen an Bord?', 'Auf dem See gilt rechts vor links. Meistens.', 'Führerschein und Bootspapiere. War ein Witz. Trotzdem anhalten.'],
      calm: ['Gute Fahrt. Und nicht so spritzen.'], wake: ['Wo ist die Boje hin?'],
    },
  },
  // Finale: Hildegard rutscht als Erste (läuft die Plane hinunter und sieht niemanden)
  'm07-rutscherin': {
    name: 'Hildegard auf der Rutsche', sight: 0, angle: 0, speed: 0.28, hp: 100, dps: 0, face: 'hildegard',
    lines: { talk: ['Junge, das läuft!'], wake: ['Huiii!'], calm: ['Ich rutsch dann mal weiter.'] },
  },
};
