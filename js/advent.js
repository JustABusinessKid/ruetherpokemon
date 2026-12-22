// Adventskalender (Spec v18 §3): die 24 Türen, ihr Zustand und die Belohnung. Reine Logik, die Missionen selbst
// (Karten, Gegner) kommen über dieselbe id aus js/quest/advent-missions.js.
// ruether = empfohlener Rüther (null = frei), solo = nur dieser eine, notfalls als Leih-Exemplar.
import { RUETHERS } from './data.js';
import { newUid } from './progress.js';
import { EXT } from './ext.js';

const D = (id, title, theme, place, ruether = null, solo = false) => ({ id, title, theme, place, ruether, solo });
export const DOORS = [
  D('komm-her', 'Junge, komm mal her!', 'markt', 'Weihnachtsmarkt Worringen'),
  D('dritte-kiste', 'Dritte Kiste von links', 'keller', 'Keller der Rütherschanze', 'micha'),
  D('alles-raus', 'Alles muss raus', 'pcsale', 'PC Sale', 'ramona'),
  D('plus-70', 'Plus 70 Prozent', 'bruch', 'Tannenbaumverkauf im Bruch', 'christian'),
  D('frostschutz', 'Frostschutz', 'mosel', 'Campingplatz an der Mosel', 'viktor'),
  D('zwoelf-personen', 'Nur noch 12 Personen bestellen', 'lager', 'Rabino-Versandlager', 'ramona'),
  D('mittagsruhe', 'Mittagsruhe', 'haus', 'Hildegards Haus', 'micha'),
  D('auftritt', 'Der Auftritt', 'bank', 'Betriebsfeier der Deutschen Bank', 'christian', true),
  D('hauptgewinn', 'Hauptgewinn', 'markt', 'Weihnachtsmarkt Worringen', 'micha'),
  D('hashrate', 'Hashrate', 'keller', 'Keller der Rütherschanze', 'christian'),
  D('selbstgebrannt', 'Selbstgebrannt', 'pcsale', 'PC Sale', 'micha'),
  D('schief', 'Der ist schief', 'bruch', 'Schonung im Bruch', 'hildegard'),
  D('kuendigung', 'Kündigung', 'lager', 'Rabino-Versandlager', 'hildegard'),
  D('geheimzutat', 'Geheimzutat', 'haus', 'Hildegards Küche', 'ramona'),
  D('schrottwichteln', 'Schrottwichteln', 'bank', 'Betriebsfeier der Deutschen Bank', 'christian', true),
  D('eisbaden', 'Eisbaden', 'mosel', 'Altarm an der Mosel'),
  D('hier-bitcoin', 'Hier Bitcoin', 'markt', 'Weihnachtsmarkt Worringen', 'christian'),
  D('gluehbier', 'Glühbier', 'keller', 'Heizungsraum der Rütherschanze', 'christian'),
  D('letzter-controller', 'Der letzte Controller', 'pcsale', 'PC Sale'),
  D('schulwichteln', 'Schulwichteln', 'schule', 'Viktors Schule', 'hildegard'), // v25: spontan gegen „Sein neues Video“ getauscht
  D('passwort', 'Passwort', 'mosel', 'Büro des Platzwarts', 'micha'),
  D('vice-president', 'Vice President', 'bank', 'Vorstandsetage der Deutschen Bank', 'christian', true),
  D('vergessen', 'Vergessen', 'bruch', 'Rangerstation im Bruch', 'micha'),
  D('wunschzettel', 'Wunschzettel', 'haus', 'Hildegards Obergeschoss', 'christian'),
].map((d, i) => ({ ...d, day: i + 1 }));

// Jahr 2027: Im Dezember 2027 ersetzen 24 neue Türen eines Monats die des Vorjahrs im selben Screen (EXT.doors, js/jahr/kern.js kalender).
// Alles im Spiel fragt doorList(): die Türen des laufenden Kalenders.
export const doorList = () => EXT.doors()?.doors || DOORS;
export const DOOR_SATS = 2000, DOOR_XP = 60, DOOR_COINS = 3; // Super-Münzen an den Türen 6, 12, 18

export const doorsDone = save => Object.keys(save.event?.doors || {}).length;
// s = season(): 'locked' (Tag kommt noch), 'done', 'today' (heute und offen), 'open' (verpasst, nachspielbar)
export const doorState = (save, day, s) =>
  day > s.doorMax ? 'locked' : save.event?.doors?.[day] ? 'done' : day === s.today ? 'today' : 'open';

// Mission der Tür geschafft. Belohnt nur beim ersten Mal (null bei Wiederholung oder verschlossener Tür); XP gibt der Aufrufer.
// grand: alle 24 geschafft, dafür liegt ein Festlicher Rüther in Legendär in der Box.
export function completeDoor(save, day, s, rng = Math.random) {
  if (!(day >= 1 && day <= 24) || doorState(save, day, s) === 'locked' || save.event.doors[day]) return null;
  save.event.doors[day] = true;
  const coins = day % 6 === 0 && day < 24 ? DOOR_COINS : 0;
  save.sats += DOOR_SATS;
  save.items.supercoin += coins;
  let grand = null;
  if (doorsDone(save) === 24) {
    const k = EXT.doors(); // Jahr 2: die Belohnung für alle 24 bestimmt der Kalender des Monats (z. B. „Rüther des Jahres“)
    if (k) return { sats: DOOR_SATS, xp: DOOR_XP, coins, grand: k.grand(save, rng) || { pick: true } };
    const id = RUETHERS[Math.floor(rng() * RUETHERS.length) % RUETHERS.length].id;
    grand = { uid: newUid(save), id, rarity: 'legendaer', level: 1, caughtAt: 0, skin: 'fest' };
    save.box.push(grand);
    save.dex[`${id}:legendaer`] = true;
  }
  return { sats: DOOR_SATS, xp: DOOR_XP, coins, grand };
}
