// Probemonat (nur für Tests, im Spiel nie eingehängt): Seite A = Missionen. Nutzt jeden Erweiterungspunkt von A einmal.
// Gleiche Form wie js/jahr/<monat>/missionen.js. Bilder: vorhandene aus art/, damit der Probemonat keine eigenen braucht.
const raum = (extra = '..........') => [
  '############',
  '#PP........#',
  `#${extra}#`,
  '#..........#',
  '############',
];

// ---------- Fundament 2 ----------
// Teller-Mechanik: Tisch (t) gibt Teller, Ablageorte Blumenkübel (b, 2 Plätze), Reling (r, beliebig viele), Möwe (m, Pause 4 s).
// Wachen sind die gemeinsamen Figuren (js/jahr/figuren.js). Variante „ruhig“: alle schauen weg; „voll“: Mutter Rubbert schaut auf den Tisch.
const lokal = [
  '################',
  '#PPP...........#',
  '#PP....t.......#',
  '#..............#',
  '#b....~~.....r.#',
  '#.......m......#',
  '################',
];
const tuer = n => ({ id: `m99-tuer-${String(n).padStart(2, '0')}`, name: `Probe-Tür ${n}`, place: 'Probe', theme: 'm99-parkett', timeMs: null, nofight: true, mirror: false, finish: 'goal',
  objective: { type: 'do', label: 'Klingeln' }, intro: '', hint: '', texts: { success: 'Auf.', fail: 'Zu.' }, legend: { g: { art: 'q-sign', name: 'Klingel', ms: 500, goal: true, quiet: true } },
  layouts: [{ id: 'saal', name: 'Saal', gate: [1, 1], map: raum('..g.......'), variants: [{ id: 'v', name: 'Tür', desc: '', enemies: [] }] }] });
const TUEREN = Array.from({ length: 24 }, (_, i) => tuer(i + 1));

export default {
  enemies: {
    'm99-broker': { name: 'Broker', sight: 5, angle: 80, speed: 2.2, hp: 60, dps: 5, sprite: 'q-berater', quits: true, opt: { talks: 3000 },
      lines: { sus: ['Kaufen oder verkaufen?'], talk: ['Ich hab da einen Tipp.'], calm: ['Der Markt regelt das.'], wake: ['Wo ist mein Headset?'] } },
  },
  themes: {
    // Farbpalette aus vorhandenen Kachelarten, dazu ein eigener Kachelmaler für die Deko (T)
    'm99-parkett': { bg: '#10161f', floor: 'carpet', wall: 'glass', cover: 'buero', cone: '#F2C94C', coneK: 1.4, f1: '#5f7186', f2: '#586a7e', fd: '#48586a', w1: '#3d4856', w2: '#7fa3bd', w3: '#262f3a', wl: '#cfe6f3', wf: '#a9cfe6', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f',
      paint: { deco(g, t, st, x, y, K) { K.px(g, '#F2C94C', 6, 2, 4, 12); } } },
  },
  themeBg: { 'm99-parkett': 'art/bg-bank.png' },
  abilities: {
    'm99-kuss': { as: 'argue', units: ['hildegard'], name: 'Bützchen', icon: 'ab-junge', say: 'Bützchen!', stages: [{ target: 'enemy', range: 4, ms: 5000, cd: 20_000 }, { ms: 8000 }, { second: 3 }], texts: ['Eine Wache bis 4 Kacheln ist 5 s sprachlos.', '8 s.', 'Die nächste daneben auch.'] },
  },
  missions: [
    { id: 'm99-glocke', name: 'Die Glocke', place: 'Börsenparkett', theme: 'm99-parkett', timeMs: null, nofight: true, mirror: false, finish: 'goal',
      objective: { type: 'do', label: 'Glocke läuten' }, intro: 'Läute die Glocke.', hint: 'Der Broker quatscht dich fest.', texts: { success: 'Bimm.', fail: 'Still.' },
      legend: { g: { art: 'q-sign', name: 'Glocke', ms: 500, goal: true, quiet: true } },
      layouts: [{ id: 'saal', name: 'Saal', gate: [1, 1], map: raum('..g.......'), variants: [{ id: 'v', name: 'Handelsschluss', desc: '', enemies: [{ type: 'm99-broker', at: [9, 3], dir: 0 }] }] }] },
    { id: 'm99-flucht', name: 'HODL', place: 'Börsenparkett', theme: 'm99-parkett', timeMs: null, nofight: true, mirror: false, finish: 'goal', solo: 'christian',
      objective: { type: 'survive', ms: 2000, label: 'Durchhalten' }, intro: 'Viktor will die Wallet.', hint: 'Lauf.', texts: { success: 'Gehalten.', fail: 'Weg.' },
      layouts: [{ id: 'saal', name: 'Saal', gate: [1, 1], map: raum(), variants: [{ id: 'v', name: 'Jagd', desc: '', enemies: [{ type: 'viktor', at: [9, 3], dir: 180, stalks: true, start: 500 }] }] }] },
    { id: 'm99-dauer', name: 'Ein Tisch für die Probe', place: 'Zingst', theme: 'm99-parkett', timeMs: null, nofight: true, mirror: false, finish: 'goal',
      objective: { type: 'do', label: 'Klingeln' }, intro: 'Bleibt für immer in der Liste.', hint: '', texts: { success: 'Ja.', fail: 'Nein.' },
      legend: { g: { art: 'q-sign', name: 'Klingel', ms: 500, goal: true, quiet: true } },
      layouts: [{ id: 'saal', name: 'Saal', gate: [1, 1], map: raum('..g.......'), variants: [{ id: 'v', name: 'Abend', desc: '', enemies: [] }] }] },
    // Fundament 2: Teller loswerden, bis zu fünf Rüther, Schwierigkeit skaliert aus dem Inventar des Monats
    { id: 'm99-tisch', name: 'Ein Tisch für die Probe', place: 'Zingst', theme: 'm99-parkett', timeMs: null, nofight: true, mirror: false, finish: 'goal', units: 5,
      objective: { type: 'teller', label: 'Teller loswerden', art: 'q-teller' }, teller: { n: 3, max: 6, thing: 'teller', mitnehmen: { viktor: 1 } },
      things: { teller: { label: 'Teller', art: 'q-teller' } },
      intro: 'Die Teller müssen weg, ohne dass ein Rubbert es sieht.', hint: 'Gesehen werden heißt Nachschlag.', texts: { success: 'Satt geworden (gelogen).', fail: 'Noch ein Gang.' },
      legend: {
        t: { art: 'q-teller', name: 'Tisch', ms: 400, tisch: true, gives: 'teller', quiet: true },
        b: { art: 'q-kuebel', name: 'Blumenkübel', ms: 400, ablage: true, needs: 'teller', n: 2, quiet: true, done: 'Im Kübel.' },
        r: { art: 'q-reling', name: 'Reling', ms: 400, ablage: true, needs: 'teller', n: 99, quiet: true, done: 'Platsch.' },
        m: { art: 'q-moewe', name: 'Möwe', ms: 400, ablage: true, needs: 'teller', n: 99, cd: 4000, quiet: true, done: 'Die Möwe nimmt ihn.' },
      },
      lines: { 'mutter-rubbert': { nachschlag: ['Du hast ja gar nichts mehr! Nachschlag!'] } },
      layouts: [{ id: 'lokal', name: 'Lokal', gate: [1, 1], map: lokal, variants: [
        { id: 'ruhig', name: 'Ruhiger Abend', desc: '', enemies: [{ type: 'mutter-rubbert', at: [14, 1], dir: 0 }, { type: 'vater-rubbert', at: [14, 5], dir: 0 }, { type: 'stefan', at: [12, 1], dir: 0 }] },
        { id: 'voll', name: 'Volles Haus', desc: '', enemies: [{ type: 'mutter-rubbert', at: [10, 2], dir: 180 }, { type: 'vater-rubbert', at: [14, 5], dir: 0 }] },
      ] }] },
    ...TUEREN,
  ],
  // Fundament 2: Adventskalender Jahr 2 (im Probemonat ab 26.8.): 24 Türen, alle 24 = legendärer Rüther mit Variante
  kalender: { from: '2027-08-26', doors: TUEREN.map((q, i) => ({ id: q.id, title: q.name, place: 'Probe', ruether: i % 2 ? 'micha' : null })), grand: { ruether: { rarity: 'legendaer', skin: 'm99-anzug', id: 'micha' } }, grandText: 'Die letzte Tür: der Rüther des Jahres.', ohne: ['heiligabend'] },
  events: [{
    id: 'm99-story', title: 'Probe-Story', intro: 'Zwei Kapitel.', face: 'viktor',
    chapters: [
      { id: 'k1', title: 'Anreise', missions: ['m99-glocke'], reward: { ruether: { rarity: 'episch', skin: 'm99-anzug', id: 'random' } } },
      { id: 'k2', title: 'Parkett', from: '2027-08-05', missions: ['m99-flucht'], reward: { sats: 500 } },
    ],
    missions: {
      'm99-glocke': { from: '2027-08-02', sats: 4000, team: { min: 1, max: 2, exclude: ['viktor'] }, recommend: 'hildegard', once: { give: { batterie: 2 }, names: { batterie: 'Batterien' }, ability: 'm99-kuss', coins: 1 } },
      'm99-flucht': { from: '2027-08-05', sats: 12_000, again: 600, solo: 'christian', needs: ['m99-glocke'], lock: 'Erst die Glocke.' },
      'm99-dauer': { from: '2027-08-03', sats: 12_000, hq: true },
    },
    final: { text: 'Alles geschafft.', reward: { ruether: { rarity: 'legendaer', skin: 'm99-anzug', id: 'choice' } } },
  }, {
    // Fundament 2: eigenes Event, damit die Probe-Story oben bleibt, wie sie ist
    id: 'm99-f2', title: 'Probe-Lokal', intro: 'Fundament 2.', from: '2027-08-12',
    missions: {
      'm99-tisch': { from: '2027-08-12', sats: 12_000, team: { min: 1, max: 5 },
        // ab 2 Batterien im Inventar des Monats: ein Teller mehr, nur die volle Variante, dazu Stefan als weitere Wache
        scale: c => (c.inv('batterie') >= 2 ? { over: { teller: { n: 4, max: 6, thing: 'teller', mitnehmen: { viktor: 1 } } }, variants: ['voll'], enemies: [{ type: 'stefan', at: [12, 5], dir: 0 }] } : null) },
    },
  }],
};
