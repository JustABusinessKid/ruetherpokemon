// Woche 3 (15.6.): „Die Rubberts kommen“. Stefan und Familie bringen eine Futterkutter-Fischplatte mit, die muss unauffällig
// verschwinden. Teller-Mechanik der Engine (Fundament 2): acht Portionen auf der Festtafel, jeder trägt eine, Ablageorte lassen sie
// verschwinden. Wer von einem Rubbert angesprochen wird, bekommt Nachschlag (eine Portion mehr); über vierzehn ist Schluss.
// Die Witze gehen auf den Geschmack der Rubberts, nie auf den Futterkutter: Der Fisch ist gut, die Rüthers wollten nur Bratwurst.
import { garten, LAYOUT, STUEMPFE, BASIS, BAEUME, art, R, lotse } from './garten.js';

const WEG = { ablage: true, needs: 'fisch', ms: 600, quiet: true };

// Die Rubberts sehen nur, wer Fisch trägt: Mit leeren Händen kann man sich überall in Ruhe umsehen und hinstellen
const FISCH = { nurSachen: ['fisch'] };
const WO = { g: 'Grill', c: 'Katze am Gartentor', k: 'Kompost, unten links', f: 'Truhe im Schuppen', b: 'Biotonne, Einfahrt' };

export default {
  ...BASIS, id: 'm06-woche3', name: 'Die Rubberts kommen', theme: 'm06-schanze', timeMs: null, finish: 'goal',
  objective: { type: 'teller', label: 'Fischplatte leeren', art: art('q-fisch') },
  teller: { n: 8, max: 14, thing: 'fisch', mitnehmen: { ramona: 1 }, more: 'Nachschlag! +1 Portion', mitText: 'Ramona packt eine ein. „Die ist noch gut. Die hält bis 2029.“' },
  takt: { a: 9000, b: 5000, at: [27, 12], label: 'Mutter Rubbert schaut nach dem Grill' },
  meter: { label: 'Nachschlag' }, ohneUhr: 'Unauffällig',
  intro: 'Die Rubberts kommen zum Probegrillen und bringen eine Fischplatte mit, acht Portionen, „für den kleinen Hunger“. Ihr hattet euch auf Bratwurst gefreut. Wegwerfen wäre unhöflich, aufessen will keiner.',
  hint: 'Lasst den Fisch Portion für Portion verschwinden. Sieht ein Rubbert jemanden mit Fisch in der Hand, gibt es Nachschlag.',
  regie: lotse({
    ziele: st => {
      const nah = o => st.enemies.some(e => Math.hypot(e.x - o.x, e.y - o.y) < 5), hand = st.units.filter(u => u.thing === 'fisch' && !u.down), leer = st.units.filter(u => !u.thing && !u.down);
      const ab = st.objs.filter(o => o.kind === 'obj' && WO[o.ch] && (o.count || 0) < st.legend[o.ch].n && o.cdUntil <= st.time), gut = ab.filter(o => !nah(o));
      const weg = hand.filter(u => u.intent?.obj == null && !u.busy).flatMap(u => (gut.length ? gut : ab).map(o => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i, text: `Fisch weg: ${WO[o.ch]}` })));
      // Schon unterwegs: Text und Spur bleiben stehen, bis die Portion weg ist
      const dran = st.units.map(u => ({ u, o: st.objs[u.intent?.obj ?? u.busy?.obj] })).filter(({ o }) => WO[o?.ch]).map(({ u, o }) => ({ x: o.x, y: o.y, ch: o.ch, id: o.id, wer: u.i, text: `Fisch weg: ${WO[o.ch]}` }));
      if (weg.length || st.teller.left <= hand.length) return weg.length ? weg : dran;
      const tk = st.mission.takt, rest = tk.a + tk.b - st.time % (tk.a + tk.b), jetzt = st.taktB && rest > 2500;
      return leer.filter(u => u.intent?.obj == null && !u.busy).flatMap(u => (jetzt
        ? st.objs.filter(o => o.ch === 't').map(o => ({ x: o.x, y: o.y, ch: 't', id: o.id, wer: u.i, text: 'Jetzt! Portion nehmen, Tafel' }))
        : [{ x: 20 + u.i, y: 16, wer: u.i, art: art('q-fischplatte'), text: 'an die Tafel und kurz warten' }]));
    },
    sonst: () => 'Der Fisch ist unterwegs',
    mit: { leiste: st => { const m = st.teller.more, frei = st.mission.teller.max - st.mission.teller.n; return { text: `Platte: noch ${st.teller.left} · Nachschlag ${m} von ${frei}`, k: m / frei, low: m >= frei - 2 }; } },
  }),
  tipps: [
    R('leer', 'Mit leeren Händen seid ihr nur Gäste, da fällt keinem etwas auf. Mit Fisch in der Hand schon.', { ab: 1200 }),
    R('warten', 'Mutter Rubbert bewacht die Platte. Alle paar Sekunden schaut sie zum Grill. Dann zugreifen.', { nah: 't', r: 4 }),
    R('spur', 'Weg damit, die Spur macht einen Bogen um die Blicke der Rubberts.', { hand: 'fisch' }),
    R('nachschlag', 'Nachschlag! Eine Portion mehr. Bei sechsmal Nachschlag ist noch Platz, beim siebten Mal ist Schluss.', { erwischt: 1 }),
    R('voll', 'In Grill, Kompost und Truhe passen je zwei Portionen. Die Katze braucht nach jeder eine Pause.', { nach: 'spur', wenn: st => st.objective.done > 1 }),
    R('kaffee', 'Die Kaffeemaschine piept nach drei Sekunden. Dann kommt Stefan gelaufen.', { nah: 'm' }),
    R('ramona', 'Ramona packt ihre erste Portion einfach ein. Die ist noch gut.', null, { nurListe: true }),
  ],
  texts: {
    success: 'Die Platte ist leer. Mutter Rubbert strahlt: „Seht ihr, es hat allen geschmeckt!“ Nächstes Jahr bringen sie zwei mit. Die Katze vom Nachbarn ist bei Rüthers eingezogen.',
    fail: 'Die Fischplatte steht noch.',
    teller: 'Die Tafel biegt sich. Mutter Rubbert hat so lange nachgelegt, bis die Kühlbox leer war. Bei Rüthers gibt es jetzt eine Woche lang Fisch.',
  },
  lines: {
    'mutter-rubbert': { nachschlag: ['Du hast ja gar nichts mehr! Nachschlag!', 'Nimm noch! Der Stefan hat extra viel geholt.', 'Bei uns steht keiner mit leeren Händen im Garten.'] },
    'vater-rubbert': { nachschlag: ['Leerer Teller? Nicht bei uns. Nachschlag!', 'Da geht noch eine Portion. Ich hatte auch zwei.'] },
    stefan: { nachschlag: ['Fisch ist für alle da. Für dich besonders.', 'Umverteilung: Du kriegst noch eine Portion.'] },
  },
  things: { fisch: { art: art('q-fisch'), label: 'Portion Fisch' } },
  legend: {
    t: { art: art('q-fischplatte'), name: 'Fischplatte', ms: 400, tisch: true, gives: 'fisch', quiet: true, say: 'Unauffällig. Ganz unauffällig.' },
    g: { ...WEG, art: art('q-grill'), name: 'Grill', n: 2, cd: 6000, done: 'Zischt. Jetzt ist es Grillgut.', say: 'Auf dem Grill fällt Fisch am wenigsten auf.' },
    c: { ...WEG, art: art('q-katze'), name: 'Nachbars Katze', n: 99, cd: 14_000, done: 'Die Katze trägt ihn weg.', say: 'Wenigstens eine, die sich freut.' },
    k: { ...WEG, art: art('q-kompost'), name: 'Kompost', n: 2, done: 'Untergegraben.', say: 'Das wird mal guter Dünger. Sagt man.' },
    f: { ...WEG, art: art('q-truhe'), name: 'Kühltruhe', n: 2, done: 'Eingefroren. Für schlechte Zeiten.', say: 'Ganz nach unten. Unter das Eis von 2021.' },
    b: { ...WEG, art: art('q-tonne'), name: 'Biotonne', n: 99, done: 'Deckel zu.', say: 'Donnerstag ist Abfuhr. Bis dahin weiß es keiner.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    m: { art: 'q-kaffee', name: 'Kaffeemaschine', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 13, text: 'PIEP! KAFFEE IST FERTIG!' }, done: 'Gleich piept sie.', say: 'Mit Butter. Dann kommt Stefan gelaufen.' },
    l: { art: 'q-liege', name: 'Liege mit Handtuch', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Reserviert. Seit sechs Uhr früh. Im Garten der Gastgeber.' },
    x: { art: art('q-kuehlbox'), name: 'Kühlbox der Rubberts', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Noch eine Platte. Für den großen Hunger.' },
  },
  layouts: [{
    id: 'garten', name: 'Garten der Schanze', gate: [3, 22], ...LAYOUT, stumpf: STUEMPFE,
    map: garten()
      .put('T', ...BAEUME)
      .room(14, 3, 16, 5, 'P')                                       // Start in der Küche
      .h('t', 15, 20, 22)                                            // die Festtafel; Mutter Rubbert sitzt am linken Kopfende und schaut die Tafel entlang
      .put('g', [27, 12]).put('c', [9, 18]).put('k', [8, 27]).put('f', [41, 2]).put('b', [3, 16])
      .put('m', [24, 8]).put('l', [25, 20]).put('x', [23, 14])
      .put('~', [19, 13], [19, 17], [23, 16], [12, 12], [13, 12], [10, 15], [15, 20], [27, 19], [28, 22], [24, 24], [25, 24], [33, 14], [36, 18], [38, 24], [34, 9], [8, 9], [9, 9], [20, 3], [26, 4], [38, 5], [3, 19], [28, 15], [14, 10])
      .put('T', [12, 17], [26, 26], [9, 5], [41, 12], [3, 11], [29, 11], [20, 22])
      .rows(),
    variants: [{
      id: 'kaffeetafel', name: 'Kaffeetafel', desc: 'Mutter Rubbert sitzt am Kopf der Tafel und passt auf, dass alle zugreifen. Vater Rubbert steht am Grill und erklärt ihn, Stefan dreht mit seinem Kaffee Runden um die ganze Festwiese.',
      enemies: [
        { type: 'mutter-rubbert', ...FISCH, at: [18, 15], dir: 0, takt: true },
        { type: 'vater-rubbert', ...FISCH, at: [26, 13], dir: 0, look: [0, 90, 180] },
        { type: 'stefan', ...FISCH, at: [24, 22], dir: 180, patrol: [[24, 22, 3000], [16, 21, 4000], [11, 11, 4000], [24, 11, 3000]] },
      ],
    }, {
      id: 'fuehrung', name: 'Gartenführung', desc: 'Vater Rubbert lässt sich von Stefan den Obstgarten zeigen, oder umgekehrt: Der Grill ist frei. Dafür steht in der Einfahrt neben der Biotonne eine Tante der Rubberts und wartet auf jemanden zum Reden. Mutter Rubbert hält an der Tafel die Stellung.',
      enemies: [
        { type: 'mutter-rubbert', ...FISCH, at: [18, 15], dir: 0, takt: true },
        { type: 'vater-rubbert', ...FISCH, at: [33, 12], dir: 90, patrol: [[33, 12, 4000, 90], [35, 22, 4000, 0], [40, 24, 4000, 270], [40, 12, 4000, 180]] },
        { type: 'stefan', ...FISCH, at: [34, 13], dir: 90, patrol: [[34, 13, 4000, 90], [36, 23, 4000, 0], [41, 23, 4000, 270], [41, 13, 4000, 180]] },
        { type: 'tante', ...FISCH, at: [4, 13], dir: 90, look: [90, 0] },
      ],
    }],
  }],
};
