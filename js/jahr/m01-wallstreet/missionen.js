// Rüther GO × Wall Street (2027-01-07 bis 2027-01-31): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten, Gegnertypen und Schauplätze: js/jahr/m01-wallstreet/a/.
// Ein Event „New York“ mit vier Kapiteln, je Woche eines (7., 14., 21., 28.1.), je Kapitel zwei Missionen. Verpasstes bleibt bis zum
// 31.1. spielbar (kein to). Je Mission 4.000 Sats, das Finale 12.000; ein Kapitel (beide Missionen) gibt einen Wall-Street-Rüther in Episch.
import { ENEMIES } from './a/typen.js';
import { THEMES, THEME_BG } from './a/orte.js';
import { dach, fifth } from './a/kap1.js';
import { meeting, wallet } from './a/kap2.js';
import { kontrolle, essen } from './a/kap3.js';
import { schichtplan, glocke } from './a/kap4.js';

const KAPITEL = { ruether: { rarity: 'episch', skin: 'wallstreet', id: 'random' } };

export default {
  missions: [dach, fifth, meeting, wallet, kontrolle, essen, schichtplan, glocke],
  enemies: ENEMIES,
  themes: THEMES,
  themeBg: THEME_BG,
  abilities: {},
  events: [{
    id: 'm01-newyork', title: 'New York', face: 'viktor',
    intro: 'Viktor hat damals nur vor der New Yorker Börse gestanden. Jetzt will er rein und die Eröffnungsglocke läuten. Die ganze Familie kommt mit.',
    chapters: [
      { id: 'k1', title: 'Anreise', missions: ['m01-dach', 'm01-fifth'], reward: KAPITEL },
      { id: 'k2', title: 'Hotel und Times Square', missions: ['m01-meeting', 'm01-wallet'], reward: KAPITEL },
      { id: 'k3', title: 'Börsenparkett', missions: ['m01-kontrolle', 'm01-essen'], reward: KAPITEL },
      { id: 'k4', title: 'Die Glocke', missions: ['m01-schichtplan', 'm01-glocke'], reward: KAPITEL },
    ],
    // team.lead = dieser Rüther ist gesetzt, der Rest wird gewählt („Christian + 1“; js/jahr/kern.js teamRule). Wer in jeder Variante als
    // Hindernis auf der Karte steht (Hildegard, Viktor, Ramona), fällt in der Team-Wahl von selbst weg (js/app.js pickEventTeam).
    missions: {
      'm01-dach': { from: '2027-01-07', sats: 4000, face: 'hildegard', text: 'Die Haunebu steht auf dem Hoteldach. Drei Planen drüber, bevor es jemand merkt.',
        team: { min: 1, max: 3, hint: 'Bis zu drei Rüther. Hildegard ist schon oben.' } },
      'm01-fifth': { from: '2027-01-07', sats: 4000, solo: 'ramona', text: 'Fünf Tüten mit Unlimited Credits ins Hotel. Christian hat die Kontoauszüge gefunden.' },
      'm01-meeting': { from: '2027-01-14', sats: 4000, face: 'christian', text: 'Im Meeting der Deutschen Bank drei Folien gegen Plus 70 Prozent tauschen. Viktor will mit.',
        team: { lead: ['christian'], min: 1, max: 2, hint: 'Christian ist dabei. Dazu höchstens ein weiterer Rüther.' } },
      'm01-wallet': { from: '2027-01-14', sats: 4000, face: 'micha', text: 'Drei PS3-Kartons in den Hedgefonds-Turm liefern, bevor Ramona Feierabend macht.',
        team: { lead: ['micha'], min: 1, max: 2, hint: 'Micha ist dabei. Dazu höchstens ein weiterer Rüther.' } },
      'm01-kontrolle': { from: '2027-01-21', sats: 4000, solo: 'viktor', text: 'Durch drei Kontrollpunkte in die Börse. Die Spürhunde riechen alles.' },
      // Micha, Viktor und Christian werden eingesammelt; als Hilfe bleibt Ramona
      'm01-essen': { from: '2027-01-21', sats: 4000, face: 'hildegard', text: 'Micha, Viktor und Christian einsammeln. Punkt sechs steht das Essen auf dem Tisch.',
        team: { lead: ['hildegard'], min: 1, max: 2, only: ['hildegard', 'ramona'], hint: 'Hildegard holt die Jungs. Ramona kann helfen.' } },
      'm01-schichtplan': { from: '2027-01-28', sats: 4000, face: 'viktor', text: 'Den Schichtplan der Security stehlen und die Kamera am Glockenbalkon abklemmen. Vor der Tür zeltet Stefan.',
        team: { min: 1, max: 3, hint: 'Bis zu drei Rüther.' } },
      'm01-glocke': { from: '2027-01-28', sats: 12_000, face: 'viktor', text: 'Finale: Viktor bis zur Eröffnungsglocke bringen. Läuten muss er selbst.',
        needs: ['m01-schichtplan'], lock: 'Erst der Schichtplan: Ohne ihn weiß niemand, wann der Balkon frei ist.',
        team: { lead: ['viktor'], min: 1, max: 3, hint: 'Viktor läutet. Dazu höchstens zwei weitere Rüther.' } },
    },
    final: { text: 'Viktor stand nicht mehr davor. Er stand drin, ganz oben, an der Glocke. Am 31. läutet er sie noch einmal, vor allen.' },
  }],
};
