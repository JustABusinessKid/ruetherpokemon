// Woche 4 (22.6.): „Mückenabwehr“. Mücken meiden Viktor, sein Geruch ist erstmals eine Team-Fähigkeit.
// Mücken (Gegnertyp m06-muecke) wissen immer, wo die Rüther sind, und stechen jeden, den sie erreichen (kurz festgehalten, danach
// etwas langsamer). Nur im Umkreis von dreieinhalb Kacheln um Viktor haben alle Ruhe (avoids, siehe a/garten.js und stalkStep der
// Engine). Fünf Fackeln aus dem Schuppen in die Halter stecken, bevor den Gästen die Geduld ausgeht (Ofen-Uhr als „Gäste“).
// Belohnung dazu: die Event-Fähigkeit „Dunstglocke“ für Viktor (missionen.js).
import { garten, LAYOUT, STUEMPFE, BASIS, BAEUME, art, R, lotse } from './garten.js';

const UHR = { ms: 75_000, add: 20_000, did: 'Fackel brennt!', labels: ['Gäste: entspannt', 'Gäste: kratzen sich', 'Gäste: schlagen um sich', 'Gäste: flüchten ins Haus!'] };
const M = (at, start = 0) => ({ type: 'm06-muecke', at, dir: 0, start });

export default {
  ...BASIS, id: 'm06-woche4', name: 'Mückenabwehr', theme: 'm06-abend', timeMs: null, finish: 'goal',
  oven: UHR,
  objective: { type: 'do', label: 'Fünf Fackeln aufstellen', art: art('q-fackel') },
  ohneUhr: 'Beeilung',
  intro: 'Abends stehen am Teich die Mücken in Wolken, und in acht Tagen sollen hier Gäste sitzen. Hildegard hat Gartenfackeln besorgt. Beim Aufstellen wird man gefressen. Alle, außer Viktor. Um den machen die Mücken einen Bogen.',
  hint: 'Bleibt alle dicht bei Viktor. Tippt unten auf „Alle“ und geht zusammen: erst Fackeln holen, dann in die fünf Halter stecken.',
  regie: lotse({ satt: 0, // die Mücken geben nie Ruhe
    ziele: st => {
      const offen = st.objs.filter(o => o.ch === 'h' && !o.count), tr = st.units.filter(u => u.thing === 'fackel');
      // Wer schon eine Fackel hat, wartet an der Kiste nicht: Die ganze Gruppe nimmt auf einmal (fertig, unten)
      return (tr.length ? offen : st.objs.filter(o => o.ch === 'f')).map(o => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, alle: true, text: tr.length ? 'Alle zusammen: Fackel aufstellen' : 'Alle zusammen: Fackeln holen, Schuppen' }));
    },
    mit: { fertig: (st, u, o) => { if (o.ch === 'f') for (const x of st.units) if (!x.down && !x.thing && Math.hypot(x.x - o.x - 0.5, x.y - o.y - 0.5) < 5) { x.thing = 'fackel'; x.thingFrom = o.id; } } },
  }),
  tipps: [
    R('alle', 'Unten „Alle“ antippen, dann das Ziel. So bleiben alle im Dunstkreis von Viktor.', { ab: 1200 }),
    R('kiste', 'Wer an der Kiste steht, nimmt gleich eine Fackel mit. Zu dritt sind das drei.', { hand: 'fackel' }),
    R('uhr', 'Oben läuft die Geduld der Gäste ab. Jede brennende Fackel bringt Zeit zurück.', { ab: 14_000 }),
    R('stich', 'Gestochen! Nur drei Schritte um Viktor herum ist Ruhe. Zusammenbleiben.', { erwischt: 1 }),
  ],
  texts: {
    success: 'Fünf Fackeln brennen, der Garten riecht nach Zitrone und ein bisschen nach Viktor. Die Mücken ziehen zum Nachbarn um. Hildegard stellt Viktor einen Stuhl mitten auf die Festwiese: „Da bleibst du sitzen bis zum Dreißigsten.“',
    fail: 'Die Mücken haben gewonnen.',
    burnt: 'Die Gäste der Generalprobe sind ins Haus geflüchtet und zählen ihre Stiche. Viktor sitzt als Einziger noch draußen. Ohne einen einzigen.',
  },
  things: { fackel: { art: art('q-fackel'), label: 'Fackel' } },
  legend: {
    f: { art: 'q-kiste', name: 'Kiste mit Gartenfackeln', ms: 1000, quiet: true, gives: 'fackel', say: 'Zitronenöl. Hält Mücken fern. Viktor hält alles fern.' },
    h: { art: art('q-halter'), name: 'Fackelhalter', ms: 4500, quiet: true, needs: 'fackel', goal: true, oven: true, n: 1, done: 'Brennt!', say: 'Steht. Die nächste.' },
    // Fundstücke (zählen nicht zum Ziel)
    l: { art: 'q-liege', name: 'Viktors Liegestuhl', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Hier liegt er sonst. Im Umkreis von drei Metern summt nichts.' },
    a: { art: 'q-hygieneset', name: 'Mückenspray von 2019', ms: 2000, quiet: true, done: 'Geschüttelt. Leer.', say: 'Abgelaufen. Ramona sagt: Das ist noch gut. Die Mücken sagen das auch.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze, abends', gate: [3, 22], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)
      .room(20, 7, 22, 9, 'P')                                       // Start auf der Terrasse
      .put('f', [36, 2])
      .put('h', [10, 12], [16, 19], [24, 23], [28, 13], [36, 22])
      .put('l', [8, 20]).put('a', [41, 6])
      .put('~', [14, 13], [15, 13], [22, 17], [23, 17], [26, 20], [12, 9], [33, 10], [40, 14], [34, 18], [27, 26], [20, 3], [26, 4], [8, 26], [3, 18], [19, 12], [29, 24])
      .put('T', [12, 17], [26, 16], [9, 5], [41, 12], [3, 11], [20, 21], [38, 27])
      .rows(),
    variants: [{
      id: 'daemmerung', name: 'In der Dämmerung', desc: 'Fünf Mücken, und sie kommen nacheinander: die erste vom Teich, die letzte aus der Einfahrt. Windstill, schwül, ideal. Für die Mücken.',
      enemies: [M([12, 19]), M([27, 27], 4000), M([40, 26], 8000), M([8, 3], 12_000), M([3, 26], 16_000)],
    }, {
      id: 'schwuel', name: 'Schwül vor dem Regen', desc: 'Sieben Mücken, und alle sind schon wach. Dafür haben die Gäste heute mehr Geduld: Es gibt Bowle.',
      over: { oven: { ...UHR, ms: 85_000 } },
      enemies: [M([12, 19]), M([16, 23]), M([27, 27]), M([40, 26], 3000), M([8, 3], 6000), M([3, 26], 9000), M([40, 9], 12_000)],
    }],
  }],
};
