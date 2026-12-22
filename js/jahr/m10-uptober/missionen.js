// Uptober und Halloween (2027-10-01 bis 2027-10-31): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten, Schauplätze und Missionsdaten liegen unter a/.
// Teil 1 „Uptober“ (1.–24.10.): vier Missionen. Am 28.10. (Schanzenfest) gibt es laut Plan keine Mission, nur Sonderperks (welt.js).
// Teil 2 Halloween (25.–31.10., nicht früher): zwei Missionen und das Finale am 31.10.
import { THEMEN, KULISSEN } from './a/themen.js';
import { UPTOBER, GEGNER as STEFAN } from './a/uptober.js';
import { HALLOWEEN, GEGNER as TROLLKIDS } from './a/halloween.js';

// Geisterfallen für die Geisterjagd (welt.js): nur erspielbar, deshalb erst ab dem 25.10. und nur aus Halloween-Missionen
const fallen = n => ({ give: { geisterfalle: n }, names: { geisterfalle: n === 1 ? 'Geisterfalle' : 'Geisterfallen' } });

export default {
  missions: [...UPTOBER, ...HALLOWEEN],
  enemies: { ...STEFAN, ...TROLLKIDS },
  themes: THEMEN,
  themeBg: KULISSEN,
  abilities: {}, // der Oktober vergibt laut Plan keine neue Fähigkeit: „Kursalarm um 3 Uhr“ spielt mit Christians vorhandenem Kurs-Alarm
  events: [{
    id: 'm10-uptober', title: 'Uptober', face: 'christian', from: '2027-10-01', to: '2027-10-24',
    intro: 'Christian ruft den Uptober aus: Im Oktober steigt Bitcoin immer. Sagt Christian. Vier Missionen rund um seine Coins.',
    chapters: [
      { id: 'kaufen', title: 'Kaufen', missions: ['m10-kursalarm', 'm10-seed'], reward: { coins: 2 } },
      { id: 'halten', title: 'Halten', missions: ['m10-steuer', 'm10-hodl'], reward: { coins: 2 } },
    ],
    missions: {
      'm10-kursalarm': { from: '2027-10-01', sats: 4000, solo: 'christian' },
      'm10-seed': { from: '2027-10-07', sats: 4000, solo: 'christian' },
      'm10-steuer': { from: '2027-10-13', sats: 4000, team: { fixed: ['christian', 'micha'] }, face: 'christian' },
      'm10-hodl': { from: '2027-10-19', sats: 12_000, solo: 'christian' },
    },
    final: { text: 'Gekauft, gefunden, versteckt, gehalten: Uptober geschafft.', reward: { ruether: { rarity: 'episch', skin: 'rakete', id: 'christian' } } },
  }, {
    id: 'm10-halloween', title: 'Halloween', face: 'hildegard', from: '2027-10-25', to: '2027-10-31',
    intro: 'In Worringen spukt es. Ramona verteilt Süßes von 2019, Hildegard kocht Kürbissuppe, und am 31. steigt die Party auf der Schanze.',
    chapters: [
      { id: 'spuk', title: 'Spuk in Worringen', missions: ['m10-suesses', 'm10-hexenkueche'], reward: fallen(1) },
      { id: 'party', title: 'Die Party', missions: ['m10-party'] },
    ],
    missions: {
      'm10-suesses': { from: '2027-10-25', sats: 4000, solo: 'ramona', once: fallen(2) },
      'm10-hexenkueche': { from: '2027-10-27', sats: 4000, team: { min: 1, max: 4, exclude: ['hildegard'], hint: 'Bis zu vier Rüther. Hildegard kocht.' }, recommend: 'viktor', once: fallen(2) },
      'm10-party': { from: '2027-10-31', nach: 3, sats: 12_000, team: { fixed: ['hildegard', 'christian', 'micha', 'ramona', 'viktor'] }, face: 'hildegard',
        needs: ['m10-suesses', 'm10-hexenkueche'], lock: 'Erst Süßes verteilen und die Suppe loswerden.', once: fallen(2) },
    },
    final: { text: 'Halloween überstanden.', reward: { ruether: { rarity: 'legendaer', skin: 'halloween', id: 'choice' } } },
  }],
};
