// Probemonat (nur für Tests, im Spiel nie eingehängt): Seite A = Missionen. Nutzt jeden Erweiterungspunkt von A einmal.
// Gleiche Form wie js/jahr/<monat>/missionen.js. Bilder: vorhandene aus art/, damit der Probemonat keine eigenen braucht.
const raum = (extra = '..........') => [
  '############',
  '#PP........#',
  `#${extra}#`,
  '#..........#',
  '############',
];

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
  ],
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
  }],
};
