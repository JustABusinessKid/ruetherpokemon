// Woche 1 (1.6.): „Grillkohle“. Christian zündet mit Dosenbier an, Hildegard löscht.
// Feuer-Baustein der Engine: Die acht alten Obstbäume (B) müssen gleichzeitig brennen. Sie stehen paarweise: ein trockener Baum und
// drei Kacheln daneben einer mitten im Rasensprenger (Zone im Takt, füllt die Leiste „Nass“: voll = Feuerzeug aus, gescheitert).
// Den nassen Baum zündet das Feuer selbst an (fire.spread), mit Christians Dosenbier daneben dreimal so schnell; oder Christian
// passt die Pause des Sprengers ab. Hildegard mit dem Schlauch (Gegnertyp mit fire: true) löscht einen Baum nach dem anderen,
// solange sie ruhig und in der Nähe ist. In der zweiten Variante löscht der Nachbar mit der Gießkanne mit.
import { garten, LAYOUT, BASIS, GLOCKE, BAEUME, art, R, lotse } from './garten.js';

// Rasensprenger: fünf Sekunden Pause, fünf Sekunden Wasser; die beiden Sorten laufen versetzt. Abstellen geht nicht (n: 0).
const SPRENGER = { art: art('q-sprenger'), name: 'Rasensprenger', n: 0 };
const NASS = { r: 2.4, a: 5000, b: 5000, meter: 0.3, color: '#5c9fcf' };

export default {
  ...BASIS, id: 'm06-woche1', name: 'Grillkohle', theme: 'm06-schanze', solo: 'christian', timeMs: 300_000, finish: 'goal',
  fire: { spread: 9000, r: 3.2, boost: 0.35, boostR: 2.5, douse: true },
  meter: { label: 'Nass', decay: 0.03 },
  objective: { type: 'ignite', label: 'Alle acht Bäume gleichzeitig anzünden', art: 'q-tree' },
  intro: 'Fürs Sommerfest fehlt die Grillkohle, und der Baumarkt hat zu. Christian rechnet: Holzkohle ist Holz, das gebrannt hat. Hinten stehen acht alte Obstbäume. Hildegard hält den Gartenschlauch schon in der Hand.',
  hint: 'Alle acht Bäume müssen gleichzeitig brennen. Die Spur führt zum nächsten. Der Nachbarbaum fängt nach ein paar Sekunden von allein Feuer.',
  regie: lotse({
    // Nur die trockenen: Den Baum im Rasensprenger steckt der Nachbar an. Erst die Paare, in denen noch keiner brennt
    ziele: st => {
      const T = st.objs.filter(o => o.kind === 'tree'), nass = o => st.objs.some(z => z.kind === 'obj' && st.legend[z.ch].zone && Math.hypot(z.x - o.x, z.y - o.y) < 1.5);
      const l = T.filter(o => !o.done && !nass(o)), kalt = l.filter(o => !T.some(p => p.done && Math.hypot(p.x - o.x, p.y - o.y) < 3.5));
      return (kalt.length ? kalt : l).map(o => ({ x: o.x, y: o.y, id: o.id, art: 'q-tree', text: `Baum anzünden, es fehlen noch ${T.filter(p => !p.done).length}` }));
    },
    sonst: st => `Kurz warten: Feuer springt auf ${st.objs.filter(o => o.kind === 'tree' && !o.done).length} über`,
    // Nach jedem gelöschten Baum ist der Schlauch verknotet: 25 s lang bemerkt niemand den nächsten. Sonst löscht Hildegard so schnell, wie Christian anzündet, und es endet nie
    mit: {
      start: st => { st.regie = { ruhe: 0, pause: [] }; },
      schritt: (st, dt, ev) => {
        const Z = st.regie;
        for (const e of ev) if (e.type === 'doused') {
          Z.ruhe = st.time + 25_000;
          for (const o of st.objs) if (o.kind === 'tree' && o.done && Math.hypot(o.x + 0.5 - e.x, o.y + 0.5 - e.y) < 3.5) Object.assign(o, { spread: false, litAt: st.time }); // der Nachbar steckt ihn wieder an (die Engine lässt jeden Baum nur einmal überspringen)
        }
        if (st.time < Z.ruhe) for (const o of st.objs) if (o.kind === 'tree' && o.done && !o.spotted) { o.spotted = true; Z.pause.push(o); }
        if (st.time >= Z.ruhe && Z.pause.length) { for (const o of Z.pause) o.spotted = false; Z.pause = []; }
      },
    },
  }),
  tipps: [
    R('weg', 'Der brennt. Ab zum nächsten, der Nachbarbaum fängt von allein Feuer.', { wenn: st => st.objective.done > 0 }),
    R('bier', 'Warten dauert? Christian antippen, „Werfen mit Dosenbier“ neben den brennenden Baum: dreimal so schnell.', { wenn: st => st.objective.done > 1 }),
    R('nass', 'Nicht in den Rasensprenger stellen. Oben läuft „Nass“ voll, und dann geht das Feuerzeug aus.', { leiste: 0.15 }),
    R('schlauch', 'Hildegard löscht, was sie brennen sieht. Danach muss sie erst den Schlauch entwirren, das ist deine Zeit.', { gegner: ['m06-hildegard', 'm06-nachbar'], r: 7 }),
    R('glocke', 'Die Essensglocke lockt Hildegard auf die Terrasse. Solange löscht sie nicht.', { nah: 'e' }),
  ],
  texts: {
    success: 'Acht Bäume, ein Eimer Holzkohle, selbst gemacht. Christian rechnet vor: plus 70 Prozent Brennwert gegenüber dem Baumarkt. Hildegard steht mit dem Schlauch daneben und sagt nichts. Das ist schlimmer als Schimpfen. Der Grill kann gebaut werden.',
    fail: 'Die Bäume stehen noch. Hildegard rollt zufrieden den Schlauch auf.',
    time: 'Zu spät: Hildegard hat alles gelöscht und den Schlauch quer über die Einfahrt gelegt. Kohle gibt es heute keine mehr.',
    meter: 'Christian ist nass bis auf die Socken, das Feuerzeug auch. „Bei der Deutschen Bank hatten wir dafür einen Regenschirm.“ Die Bäume stehen noch.',
    spread: 'Der Nachbarbaum brennt mit!', boost: 'Dosenbier! Plus 70 Prozent Flamme.', doused: 'Gelöscht!',
    spotted: 'Das Feuer ist entdeckt. Gleich kommt jemand mit Wasser. Weg da!',   // sonst meldet die Ansicht „Ein Ranger …“ (Feuer im Bruch)
  },
  lines: {
    viktor: { talk: ['Bäume anzünden ist unlogisch. Die spenden Schatten. Im Schatten schwitzt man nicht.', 'Ich lieg hier seit dem Frühstück. Das ist mein Liegestuhl.', 'Kohle kommt aus dem Bergwerk. Das muss man mal ausdiskutieren.'] },
  },
  legend: {
    s: { ...SPRENGER, zone: { ...NASS } },
    r: { ...SPRENGER, zone: { ...NASS, offset: 5000 } },
    g: { art: art('q-grill'), name: 'Der Grill (kalt)', n: 0 },
    e: { ...GLOCKE, say: 'Essen ist fertig! Also, bald. Sobald es Kohle gibt.' },
    // Fundstücke (zählen nicht zum Ziel)
    z: { art: 'q-infotafel', name: 'Hildegards Schild', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Rasen betreten verboten.“ Hängt seit 1994. Hält sich keiner dran.' },
    o: { art: 'q-zettel', name: 'Prospekt vom Baumarkt', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Grillkohle, drei Kilo, 4,99. Selber machen spart 70 Prozent. Mindestens.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze', gate: [3, 22], ...LAYOUT,
    map: garten()
      .room(2, 24, 4, 26, 'P')                                       // Start in der Einfahrt, am Auto mit dem Dosenbier
      .put('B', ...BAEUME)
      .put('s', [38, 12], [38, 25]).put('r', [39, 16], [21, 26])     // je ein Sprenger hinter dem nassen Baum eines Paars
      .put('g', [23, 11]).put('e', [30, 10]).put('z', [16, 10]).put('o', [4, 20])
      .h('~', 13, 19, 25, 3).put('~', [15, 19], [16, 19], [22, 21], [26, 23], [27, 23], [9, 12], [10, 12], [33, 9], [41, 10], [41, 22], [35, 28], [33, 16], [36, 21], [25, 9], [16, 8], [8, 27], [15, 2], [22, 3], [28, 4])
      .put('T', [10, 17], [26, 15], [24, 27], [33, 22], [9, 5], [3, 11], [36, 15])
      .rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittags im Garten', desc: 'Hildegard dreht mit dem Schlauch ihre Runde zwischen Festwiese und Obstgarten. Viktor liegt am Teich im Liegestuhl, und im Obstgarten schnüffelt der Dackel vom Nachbarn herum.',
      enemies: [
        { type: 'm06-hildegard', at: [27, 12], dir: 90, patrol: [[27, 12, 3000, 90], [35, 15, 3000, 0], [35, 22, 3000, 90], [26, 22, 3000, 180]] },
        { type: 'viktor', at: [15, 20], dir: 90, look: [90, 0] },
        { type: 'dackel', at: [33, 18], dir: 0, patrol: [[33, 18, 1500], [41, 23, 1500], [41, 13, 1500]] },
      ],
    }, {
      id: 'nachbar', name: 'Der Nachbar gießt', desc: 'Hildegard hängt im Obstgarten Wäsche auf und hat den Schlauch dabei. Am Zaun steht der Nachbar mit der Gießkanne und löscht mit, wenn es bei Rüthers brennt. Viktor ist auf die Terrasse umgezogen, der Dackel streunt über die Festwiese.',
      enemies: [
        { type: 'm06-hildegard', at: [35, 10], dir: 90, patrol: [[35, 10, 4000, 90], [33, 19, 4000, 0], [36, 23, 4000, 270]] },
        { type: 'm06-nachbar', at: [41, 19], dir: 180, look: [180, 90, 270] },
        { type: 'viktor', at: [24, 8], dir: 90, look: [90, 180] },
        { type: 'dackel', at: [12, 14], dir: 0, patrol: [[12, 14, 1500], [22, 22, 1500], [26, 12, 1500]] },
      ],
    }],
  }],
};
