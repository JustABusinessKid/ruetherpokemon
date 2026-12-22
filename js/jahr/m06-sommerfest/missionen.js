// Sommerfest auf der Schanze (2027-06-01 bis 2027-06-30): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Die Missionen selbst stehen je in einer Datei unter a/,
// der gemeinsame Garten, die Schauplätze und die Gegnertypen in a/garten.js.
import { THEMES, THEME_BG, ENEMIES } from './a/garten.js';
import grillkohle from './a/grillkohle.js';
import planschbecken from './a/planschbecken.js';
import rubberts from './a/rubberts.js';
import muecken from './a/muecken.js';
import gewitter from './a/gewitter.js';
import finale, { GEDULD } from './a/finale.js';

// Für den Schanzen-Ausbau (System von Agent B): Jede Wochen-Mission bringt beim ersten Erfolg die Baupläne ihrer Stücke und zwei
// Materialkisten. Welche Mission welches Stück freischaltet: Grillkohle Grill und Pavillon, Das Planschbecken Planschbecken und
// DJ-Pult (die PS3), Die Rubberts kommen den Bierwagen, Mückenabwehr die Lichterkette. Macht sechs Baupläne für sechs Stücke.
const KISTEN = 'Materialkisten';
const woche = (from, plaene, extra = {}) => ({ from, sats: 4000, ...extra,
  once: { give: { bauplan: plaene.length, material: 2 }, names: { bauplan: `${plaene.length > 1 ? 'Baupläne' : 'Bauplan'}: ${plaene.join(' und ')}`, material: KISTEN }, ...extra.once } });

export default {
  missions: [grillkohle, planschbecken, rubberts, muecken, gewitter, finale],
  enemies: ENEMIES,
  themes: THEMES,
  themeBg: THEME_BG,
  abilities: {
    // Belohnung der Mückenabwehr: Viktors Geruch als Fähigkeit für das Team. Wirkt wie die Giftgas-Wand (as: 'gas'), aber als Glocke
    // um einen Punkt direkt bei ihm: Darunter sieht niemand das Team, und wer hineinläuft, hustet.
    'm06-dunst': { as: 'gas', units: ['viktor'], name: 'Dunstglocke', icon: 'jahr/m06-sommerfest/a/ab-dunst', say: 'Kommt näher. Noch näher.',
      stages: [{ target: 'point', range: 2, w: 5, h: 5, ms: 12_000, cd: 30_000 }, { ms: 16_000, cd: 25_000 }, { w: 7, h: 7 }],
      texts: ['Dunstglocke 5×5 um einen Punkt bis 2 Kacheln, 12 s: Niemand sieht hinein, und wer hineinläuft, hustet. Abklingzeit 30 s.', 'Hält 16 s, Abklingzeit 25 s.', 'Die Glocke wächst auf 7×7 Kacheln. Viktor hat seit Dienstag nicht geduscht.'] },
  },
  events: [{
    id: 'm06-sommerfest', title: 'Sommerfest auf der Schanze', face: 'hildegard',
    intro: 'Am 30. Juni steigt das große Sommerfest. Jede Woche wird ein Teil besorgt.',
    chapters: [
      { id: 'vorbereitung', title: 'Die Vorbereitung', text: 'Jede Wochen-Mission bringt Baupläne für den Festplatz.', missions: ['m06-woche1', 'm06-woche2', 'm06-woche3', 'm06-woche4'],
        reward: { ruether: { rarity: 'episch', skin: 'sommerfest', id: 'random' } } },
      { id: 'fest', title: 'Das Fest', missions: ['m06-gewitter', 'm06-finale'], reward: { sats: 6000, coins: 3 } },
    ],
    missions: {
      'm06-woche1': woche('2027-06-01', ['Grill', 'Pavillon'], { solo: 'christian' }),
      'm06-woche2': woche('2027-06-08', ['Planschbecken', 'DJ-Pult'], { solo: 'micha' }),
      'm06-woche3': woche('2027-06-15', ['Bierwagen'], { team: { min: 1, max: 3, hint: 'Bis zu 3 Rüther. Ramona packt eine Portion ein.' }, recommend: 'ramona' }),
      'm06-woche4': woche('2027-06-22', ['Lichterkette'], { team: { fixed: ['viktor', 'hildegard', 'ramona'] }, face: 'viktor', once: { ability: 'm06-dunst' } }),
      'm06-gewitter': { from: '2027-06-26', sats: 6000, team: { min: 2, max: 3, exclude: ['ramona', 'hildegard'], hint: 'Zwei oder drei Rüther: Einer hält den Pavillon, die anderen retten die Kette. Ramona und Hildegard sind schon draußen.' }, recommend: 'micha',
        once: { give: { material: 3 }, names: { material: KISTEN } } },
      // Finale: alle fünf. Wie viel Geduld die Gäste mitbringen, hängt an den Bauplänen (0 bis 6): je Bauplan 10 Sekunden mehr.
      'm06-finale': { from: '2027-06-30', nach: 3, sats: 12_000, face: 'hildegard', team: { fixed: ['christian', 'hildegard', 'micha', 'viktor', 'ramona'] },
        scale: c => { const n = Math.min(6, c.inv('bauplan')); return n ? { over: { oven: { ...GEDULD, ms: GEDULD.ms + 10_000 * n } } } : null; } },
    },
    final: { text: 'Alle sechs Missionen geschafft: Das Sommerfest steht im Familienalbum.', reward: { ruether: { rarity: 'legendaer', skin: 'sommerfest', id: 'choice' } } },
  }],
};
