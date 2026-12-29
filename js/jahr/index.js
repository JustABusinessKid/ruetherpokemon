// Jahresplan 2027: die zwölf Monate und die Ostsee-Kur im Mai, fest verdrahtet. Wer die Monate braucht, lädt diese Datei (js/app.js, tools/online-sync.mjs,
// test/jahr/*): Sie hängt jeden Monat über js/jahr/kern.js ins Spiel. Fenster laut Plan; was innerhalb passiert (Teilfenster, Tage,
// Termine der Missionen), steht in den Dateien des Monats. Monats-Agenten fassen diese Datei nie an.
import { installMonth } from './kern.js';
import './figuren.js'; // Fundament 2: Stefan und die Rubberts als Gegnertypen und Bosse, vor den Monaten
import btc from './btc.js';
import park from './park.js'; // Februar: die zweite offene Welt, nur der Einstieg (Charter-Ziel, Banner, Kopf)
import { KURS_AB } from '../kurs.js';
import a01 from './m01-wallstreet/missionen.js';
import b01 from './m01-wallstreet/welt.js';
import a02 from './m02-alaaf/missionen.js';
import b02 from './m02-alaaf/welt.js';
import a03 from './m03-expo/missionen.js';
import b03 from './m03-expo/welt.js';
import a04 from './m04-ostern/missionen.js';
import b04 from './m04-ostern/welt.js';
import a05z from './m05-zingst/missionen.js';
import b05z from './m05-zingst/welt.js';
import a05 from './m05-mai/missionen.js';
import b05 from './m05-mai/welt.js';
import a06 from './m06-sommerfest/missionen.js';
import b06 from './m06-sommerfest/welt.js';
import a07 from './m07-splash/missionen.js';
import b07 from './m07-splash/welt.js';
import b08 from './m08-ibiza/welt.js'; // August: die Missionen stehen in der offenen Welt (js/ibiza/), hier nur Einstieg und Drumherum
import a09 from './m09-mosel/missionen.js';
import b09 from './m09-mosel/welt.js';
import a10 from './m10-uptober/missionen.js';
import b10 from './m10-uptober/welt.js';
import a11 from './m11-blackout/missionen.js';
import b11 from './m11-blackout/welt.js';
import a12 from './m12-lichterkrieg/missionen.js';
import b12 from './m12-lichterkrieg/welt.js';

export const MONATE = [
  { id: 'm01-wallstreet', name: 'Rüther GO × Wall Street', from: '2027-01-07', to: '2027-01-31', a: a01, b: b01 },
  { id: 'm02-alaaf', name: 'Alaaf', from: '2027-02-01', to: '2027-02-10', a: a02, b: b02 }, // nur Karneval; der Rest des Februars gehört einem anderen Inhalt
  { id: 'm03-expo', name: 'Rabino Expo', from: '2027-03-01', to: '2027-03-25', a: a03, b: b03 },
  { id: 'm04-ostern', name: 'Ostern und Frühjahrsputz', from: '2027-03-26', to: '2027-04-30', a: a04, b: b04 },
  // Die Ostsee-Kur stand im ersten Plan im Februar hinter dem Karneval und ist in den Mai gezogen: ein eigener Eintrag, der im Mai neben
  // m05-mai läuft. Er steht davor, damit in seinem Fenster seine Stops (Fischbude) vor dem Bierzelt des Mai gelten (kern.js firstOf).
  // kuerzel: Seine Kennungen behalten das Kürzel des Februars (m02-tisch, m02-seebruecke …). vorbei: Satz im Event-Screen seiner Nachfrist.
  { id: 'm05-zingst', name: 'Ostsee-Kur in Zingst', from: '2027-05-11', to: '2027-05-28', kuerzel: 'm02', vorbei: 'Die Kur ist vorbei.', a: a05z, b: b05z },
  { id: 'm05-mai', name: 'Mai: Vatertag und Bollerwagen', from: '2027-05-01', to: '2027-05-31', a: a05, b: b05 },
  { id: 'm06-sommerfest', name: 'Sommerfest auf der Schanze', from: '2027-06-01', to: '2027-06-30', a: a06, b: b06 },
  { id: 'm07-splash', name: 'Hagener Summer Splash', from: '2027-07-01', to: '2027-07-31', a: a07, b: b07 },
  { id: 'm08-ibiza', name: 'Playa Rüther', from: '2027-08-01', to: '2027-08-31', a: {}, b: b08 },
  { id: 'm09-mosel', name: 'Weinlese an der Mosel', from: '2027-09-01', to: '2027-09-30', a: a09, b: b09 },
  { id: 'm10-uptober', name: 'Uptober und Halloween', from: '2027-10-01', to: '2027-10-31', a: a10, b: b10 },
  { id: 'm11-blackout', name: 'Blackout', from: '2027-11-01', to: '2027-11-27', a: a11, b: b11 },
  { id: 'm12-lichterkrieg', name: 'Lichterkrieg mit den Rubberts', from: '2027-11-28', to: '2028-01-06', a: a12, b: b12 },
];
for (const m of MONATE) installMonth(m);
// Zweite offene Welt im Februar: eine eigene Zeile statt eines Eintrags in MONATE (kein Ordner, keine Hälften A und B, keine Arena; die Prüfungen
// der Monate des Plans gelten für ihn nicht). Kein Dauer-Baustein: monate() und schau() nennen ihn, er hat Banner und Event-Screen. Was er
// zeigt und was nicht: js/jahr/park.js, docs/park/rahmen-entwurf.md Punkt 3.
installMonth({ id: 'm02-park', name: 'Imaginelane', from: '2027-02-01', to: '2027-02-28', b: park });
// Fundament 2: echter BTC-Kurs ab 1.1.2027 als Dauer-Baustein (intern: kein Monat des Plans, nicht in monate()). Nach den Monaten,
// damit deren Shop-Kopfzeile und Spawn-Gewichte Vorrang haben.
installMonth({ id: 'm00-kurs', name: 'BTC-Kurs', from: KURS_AB, to: '2099-12-31', intern: true, b: btc });
export * from './kern.js';
