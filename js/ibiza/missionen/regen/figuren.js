// Gegnertypen der Gruppe „regen“ (Engländer, Putzkolonne, Personal). Echte Gesichter nur bei Rüthers, Moshe und Maita.
import { A } from './land-unter.js';
export const enemies = {
  'iw-wischer': { name: 'Putzkolonne', sight: 4.5, angle: 100, speed: 1.9, hp: 60, dps: 3, sprite: 'q-putzkraft', opt: { talks: 3500 },
    lines: { sus: ['Wer läuft da über den nassen Boden?'], talk: ['Nicht über den nassen Boden!', 'Hier wird gerade gewischt.', 'Schild gesehen? Da. Unter Wasser.'], reset: ['Wer legt hier Säcke in den Weg? So kann ich nicht wischen.'], calm: ['Noch mal von vorn.'], wake: ['Der Eimer!'] } },
  'iw-brite': { name: 'Engländer', sight: 4.5, angle: 110, speed: 1.7, hp: 70, dps: 3, sprite: A('q-brite'), opt: { talks: 4000, torkel: true },
    lines: { sus: ['Oi oi!'], talk: ['Best pool in the hotel, mate!', 'Is this the swim-up bar?', 'You look dry. We can fix that.', 'Kevin! KEVIN! He’s got no drink!'], calm: ['Where’s Kevin?'], wake: ['Another one!'] } },
  'iw-moshe': { name: 'Moshe Hillel', sight: 5, angle: 80, speed: 2, hp: 100, dps: 3, face: 'moshe', opt: { talks: 4500, tag: { id: 'mappe', slow: 0.92, label: 'Prospektmappe' } },
    lines: { sus: ['Sie sehen aus wie jemand, der investiert.'], talk: ['Ferienwohnrecht mit Wasserblick! Heute sogar von innen!', 'Sechs Schritte zur Trockenheit. Schritt eins: unterschreiben.', 'Das ist kein Hochwasser. Das ist Liquidität.'], calm: ['Der kommt wieder. Alle kommen wieder.'] } },
  'iw-flamingo': { name: 'Drei Engländer auf einem Flamingo', sight: 1, angle: 10, speed: 2.05, hp: 90, dps: 0, sprite: A('q-flamingo-crew'), opt: { runner: true },
    lines: { koeder: ['BEER! Hart rudern!', 'Kevin, get the can!', 'Man overboard! Beer first!'], talk: ['Oi!'], wake: ['Go go go!'] } },
  'iw-joerg-boot': { name: 'Jörg auf der Komfortmatratze', sight: 1, angle: 10, speed: 1.98, hp: 90, dps: 0, sprite: A('q-joerg-boot'), opt: { runner: true },
    lines: { talk: ['Sieben Zonen.'], wake: ['Weiter.'] } },
  'iw-security': { name: 'Security', sight: 6.5, angle: 60, speed: 2.4, hp: 90, dps: 5, sprite: 'q-security', opt: { talks: 4500 },
    lines: { sus: ['Moment mal.'], talk: ['Der Bereich ist gesperrt. Wegen Bereich.', 'Was ist in dem Koffer? Nein, sagen Sie nichts.', 'Alle Gäste bitte in die Lobby. Die Lobby ist zu.'], calm: ['Weitergehen.'], wake: ['Funkloch.'] } },
  'iw-koch': { name: 'Koch', sight: 5.5, angle: 80, speed: 2.2, hp: 90, dps: 4, sprite: A('q-koch'), opt: { talks: 4500 },
    lines: { sus: ['Wer ist da in meiner Küche?'], talk: ['Raus aus der Küche! Das Buffet ist vorne!', 'Hier fehlen vierzig Brötchen. Seit zwei Wochen. Jeden Tag.', 'Das ist eine Paella und kein Durchgang!'], calm: ['Die Paella!'], wake: ['Brennt da was?'] } },
  'iw-page': { name: 'Page', sight: 6, angle: 70, speed: 2.4, hp: 70, dps: 3, sprite: A('q-page'), opt: { talks: 4000 },
    lines: { sus: ['Darf ich das für Sie tragen?'], talk: ['Das ist kein Koffer. Das ist ein Umzug.', 'Übergepäck bitte dort drüben anmelden. Unter Wasser.', 'Check-out war um elf.'], calm: ['Der Nächste, bitte.'] } },
};
