// „Duschpflicht vor der Sauna“ im Zentropia (Viktor solo). Umgedrehtes Wasser: Das Personal quatscht nicht, es spritzt. Eigene Mechanik:
//   Der Blickkegel der Spa-Leute ist ein Wasserstrahl. Wer drinsteht, wird nass (Leiste „Geduscht“), und der Strahl läuft ihm nach, bis
//   er aus dem Blick ist. Volle Leiste = Viktor hat geduscht. Wärme trocknet: der Handtuchwärmer und der Saunaofen selbst.
//   Drei Aufgüsse muss er schaffen. Jeder braucht eine Zutat von einem anderen Ende des Spas (fünf liegen da, drei reichen), und nach
//   jedem Aufguss geht der Gong: Alle kommen nachsehen, und die Sauna ist eine Sackgasse. Das Dampfbad nebenan ist das Versteck.
//   Die Glut ist die Uhr: Ohne Aufguss wird der Ofen kalt, jeder Aufguss heizt ihn neu an. Nach dem zweiten ist Feierabend: Der Hausmeister zieht den Stecker,
//   die letzte Glut reicht für genau einen Aufguss, und die Duschen laufen durch. Wer nur dasteht, verliert nach dreieinhalb Minuten.
//   Der Haupthahn im Flur stellt alle Duschen für eine Weile ab.
import { buehne } from '../buehne.js';
import { A, BASIS, alle, sagt, melde, start, nachschub } from './gemeinsam.js';
import { ansage, nah, satt } from '../ansage.js';

const STRAHL = { 'iw-spa': 0.08, 'iw-saunameister': 0.11 }; // Leiste je Sekunde im Strahl (nah dran voll, am Rand die Hälfte)
export const GLUT = [210_000, 180_000, 120_000]; // so lange reicht die Glut am Anfang, nach dem ersten, nach dem zweiten Aufguss
const GLUT_RUFT = [[60_000, 'Der Ofen knackt. Noch eine Minute Glut.'], [30_000, 'Noch dreißig Sekunden. Der Ofen ist nur noch lauwarm beleidigt.'], [10_000, 'ZEHN SEKUNDEN!']];
export const HAHN_MS = 40_000; // die erste volle Leiste je Aufguss ist nur eine Verwarnung

// Was jetzt dran ist: Zutat holen, auf den Ofen, nach dem Gong ins Dampfbad, bis alle nachgesehen haben
const DAMPF = { x: 32, y: 14, art: A('ofen') }, VERSTECKT_MS = 9000;
const zeigt = st => {
  const u = st.units[0], S = st.iw, o = alle(st, 'o')[0];
  if (S.gong && st.time < S.gong + VERSTECKT_MS && o.count < 3) return { text: 'Der Gong! Verstecken: Dampfbad', zu: [DAMPF] };
  if (st.meter > 0.6) { const [w] = nah(st, u, alle(st, 'wo')); return { text: `Fast geduscht. Trocknen: ${w.ch === 'w' ? 'Handtuchwärmer' : 'Saunaofen'}`, zu: [w] }; }
  return u.thing ? { text: `Aufguss ${o.count + 1} von 3: Ofen in der Sauna`, zu: [o] } : { text: `Zutat holen (Aufguss ${o.count + 1} von 3)`, zu: alle(st, 'abcde').filter(z => !z.count) };
};
const RUHE = satt(40_000), regie = {
  sieht: (st, e) => !STRAHL[e.type] && RUHE.sieht(st, e) !== false, // den Strahl rechnet schritt, alle anderen sehen wie immer
  vorab(st, dt, ev, K) {
    RUHE.vorab(st);
    const S = start(st, () => ({ hahn: 0, bis: 0, jagt: {}, spruch: 0, guss: 0, ruft: 0 })), u = st.units[0];
    const h = alle(st, 'h')[0], ofen = alle(st, 'o')[0];
    if (h && h.count > S.hahn) { S.hahn = h.count; S.bis = st.time + HAHN_MS; melde(ev, 'Das Wasser ist weg. Bis es jemand merkt.'); }
    if (S.bis && st.time >= S.bis) { S.bis = 0; melde(ev, 'Es gluckert in den Rohren: Das Wasser läuft wieder.'); }
    for (const o of alle(st, 'sp')) o.done = S.bis > 0 || !!u.held; // Haupthahn zu; und wer gerade festgequatscht wird, steht nicht auch noch unter der Dusche
    if (ofen.count > S.guss) {
      S.guss = ofen.count; S.gong = st.time; S.verwarnt = false;
      st.timeLimit = Math.max(st.time + 1000, st.time + (GLUT[S.guss] ?? 0)); S.ruft = 0; // frisch angeheizt
      if (S.guss === 1) melde(ev, 'Der Ofen glüht wieder. Drei Minuten Glut.');
      if (S.guss === 2) melde(ev, 'Feierabend! Der Hausmeister zieht den Stecker. Die Glut reicht noch für einen Aufguss.');
      if (S.guss === 2) for (const n of S.spaeter) n.ab = st.time + 6000; // der Saunameister kommt persönlich, sobald zwei Aufgüsse gelaufen sind
    }
    const rest = st.timeLimit - st.time;
    while (GLUT_RUFT[S.ruft] && rest <= GLUT_RUFT[S.ruft][0]) melde(ev, GLUT_RUFT[S.ruft++][1]);
    nachschub(st, ev);
    st.meter = Math.max(0, st.meter); // Wärme trocknet nicht unter null
    for (const e of st.enemies) {
      const k = STRAHL[e.type];
      if (!k || e.calmUntil > st.time || u.held || u.immuneUntil > st.time || !K.sieht(st, e, u.x, u.y)) continue; // solange Hildegard redet, spritzt keine dazwischen
      st.meter = Math.min(1, st.meter + k * (1 - 0.5 * Math.min(1, K.dist(e, u) / 5)) * dt / 1000);
      if (st.time >= (S.jagt[e.i] || 0) && e.state !== 'task') { // hinterher, dorthin, wo sie ihn gerade sieht; nass macht nur, was der Kegel zeigt
        if (!S.jagt[e.i] || st.time > S.jagt[e.i] + 2500) sagt(ev, e, K.line(st, e, 'talk'));
        S.jagt[e.i] = st.time + 400;
        K.investigate(st, e, u, 0.4);
      }
      if (st.time >= S.spruch) { S.spruch = st.time + 900; ev.push({ type: 'zoneHit', unit: 0, x: u.x, y: u.y, text: 'Nass!' }); }
    }
    if (st.meter >= 1 && !S.verwarnt) {
      S.verwarnt = true; st.meter = 0.4;
      for (const e of st.enemies) if (STRAHL[e.type]) Object.assign(e, { calmUntil: st.time + 5000, ...(e.state === 'investigate' && { state: 'patrol', path: [], goal: null }) });
      melde(ev, 'Verwarnung! „Beim nächsten Mal gilt das als Dusche.“ Fünf Sekunden Ruhe.');
    }
    if (st.meter >= 1) K.end(st, 'fail', 'meter', ev);
  },
};

const ZUTAT = { gives: 'aufguss', n: 1, ms: 2200, quiet: true };
const DUSCHE = { art: A('dusche'), name: 'Schwalldusche', n: 0, zone: { r: 1.7, a: 4500, b: 3000, meter: 0.28 } };
const SPRINKLER = { art: A('sprinkler'), name: 'Sprinkler', n: 0, tall: true, zone: { r: 1.7, a: 5000, b: 2600, meter: 0.28 } };

export const sauna = buehne('spa', {
  ...BASIS, id: 'iw-sauna', name: 'Duschpflicht vor der Sauna', place: 'Zentropia', theme: 'iw-zentropia', solo: 'viktor', timeMs: GLUT[0], ruftSelbst: true, regie: ansage(regie, zeigt),
  meter: { label: 'Geduscht', decay: 0.018 },
  labels: [[29.5, 11.6, 'Sauna'], [32.6, 13.4, 'Dampfbad']],
  objective: { type: 'do', label: 'Drei Aufgüsse in der Sauna', art: A('ofen') },
  texts: {
    success: 'Drei Aufgüsse, null Duschen. Das Personal steht mit den Schläuchen vor der Glastür und schaut zu. Viktor sitzt auf der obersten Bank und erklärt den drei anderen, dass Schweiß sich selbst reinigt. Nach vier Minuten hat er die Sauna für sich.',
    fail: 'Die Sauna bleibt zu.',
    time: 'Der Ofen ist kalt. Eine Sauna ohne Hitze ist ein Holzschrank, sagt der Saunameister. Viktor sagt: Dann war es ja gar keine Sauna, dann musste er auch nicht duschen. Ungeschlagen. Aber kalt.',
    meter: 'Nass von oben bis unten. Eine Spa-Mitarbeiterin reicht Viktor ein Handtuch, eine zweite macht einen Haken auf der Liste. „So, jetzt dürfen Sie.“ Jetzt will er nicht mehr.',
  },
  lines: {
    hildegard: { sus: ['Junge? Bist du etwa trocken?'], talk: ['Junge, komm mal her! Erst duschen, dann schwitzen!', 'Dreißig Euro kostet das am Tag. Da duscht man auch!', 'Setz dich nicht mit den Sachen auf das Holz!'], calm: ['Ich sag ja nix. Ich sag nur: Seife.'] },
  },
  things: { aufguss: { art: A('aufguss'), label: 'Aufguss' } },
  legend: {
    o: { art: A('ofen'), name: 'Saunaofen', ms: 5500, quiet: true, needs: 'aufguss', goal: true, n: 3, fuse: { ms: 3200, r: 60, text: 'GONG! AUFGUSS!' }, zone: { r: 2.6, meter: -0.16, color: '#F2994A' }, done: 'Zisch! Das war der Aufguss.', say: 'Schwitzen ist Duschen von innen. Gleich geht der Gong, also raus hier.' },
    a: { ...ZUTAT, art: A('oel'), name: 'Eukalyptus-Öl im Behandlungsraum', done: 'Eukalyptus.', say: 'Riecht nach Erkältung. Gesund ist, was in der Nase brennt.' },
    b: { ...ZUTAT, art: 'q-dose', name: 'Dosenbier hinterm Wasserspender', done: 'Bier-Aufguss.', say: 'Hat Christian hier gebunkert. Bier ist auch nur Wasser, das nachgedacht hat.' },
    c: { ...ZUTAT, art: A('kanne'), name: 'Kaffee mit Butter', done: 'Kaffee-Aufguss.', say: 'Stefans Kanne. Er ist beim Spinning, er merkt das erst nach der zweiten Einheit.' },
    d: { ...ZUTAT, art: A('rucksack'), name: 'Viktors Rucksack', done: 'M&Ms von 2019.', say: 'Auf heißem Stein schmelzen sie wieder. Das nennt man Schokoladentherapie.' },
    e: { ...ZUTAT, art: A('salz'), name: 'Badesalz im Ruheraum', done: 'Rosa Salz.', say: 'Salz konserviert. Bei Schinken fragt auch keiner nach der Dusche.' },
    s: DUSCHE, p: SPRINKLER,
    h: { art: A('hahn'), name: 'Haupthahn', ms: 3500, n: 99, cd: 70_000, quiet: true, done: 'Zugedreht.', say: 'Das hab ich am Campingplatz gelernt. Ohne Wasser keine Pflicht.' },
    w: { art: A('waermer'), name: 'Handtuchwärmer', n: 0, zone: { r: 1.8, meter: -0.14, color: '#F2994A' } },
    l: { art: A('duschliste'), name: 'Duschliste am Empfang', ms: 2500, quiet: true, done: 'Gelesen.', say: 'Hinter „Rüther, V.“ steht ein Fragezeichen. Seit gestern zwei.' },
    q: { art: A('regeln'), name: 'Saunaordnung', ms: 2000, quiet: true, done: 'Ausdiskutiert.', say: '„Bitte vorher duschen.“ Bitte. Also freiwillig. Damit ist das geklärt.' },
  },
  start: [4, 22],
  setze: { o: [[28, 9]], a: [[17, 3]], b: [[33, 24]], c: [[9, 20]], d: [[1, 14]], e: [[12, 18]], s: [[31, 6]], h: [[24, 3]], w: [[16, 23]], l: [[8, 22]], q: [[28, 3]] },
  layoutId: 'zentropia', layout: { name: 'Zentropia Spa' },
  variants: [{
    id: 'vormittag', name: 'Voller Vormittag', desc: 'Drei Mitarbeiterinnen mit Schläuchen drehen ihre Runden durch Flur, Ostflur und Umkleide. Nach dem zweiten Aufguss kommt der Saunameister persönlich, mit Kübel.',
    enemies: [
      { type: 'iw-spa', at: [12, 22], dir: 0, patrol: [[12, 22, 2500, 0], [23, 22, 2500, 180]] },
      { type: 'iw-spa', at: [24, 18], dir: 270, patrol: [[24, 19, 2500, 270], [24, 8, 2500, 90]] },
      { type: 'iw-spa', at: [30, 4], dir: 180, patrol: [[30, 4, 3000, 180], [25, 5, 2500, 180], [16, 6, 3000, 270], [25, 6, 1500, 90]] },
      { type: 'iw-spa', at: [9, 16], dir: 180, patrol: [[13, 16, 3500, 180], [3, 16, 3500, 0]] },
      { type: 'hildegard', at: [15, 19], dir: 180, talks: 4500, look: [180, 90] },
      { type: 'iw-saunameister', at: [24, 23], dir: 270, ab: 1e9, abText: 'Der Saunameister kommt persönlich. Mit Kübel.', fest: true, patrol: [[24, 23, 500], [29, 5, 4000, 90], [24, 12, 2500, 270]] },
    ],
  }, {
    id: 'grundreinigung', name: 'Grundreinigung', desc: 'Nur zwei Schläuche sind unterwegs, dafür testet die Haustechnik heute die Sprinkler: Im Flur und im Ostflur regnet es im Takt. Hildegard hat sich mit einem Handtuch in den Ostflur gesetzt und wartet.',
    patch: [[15, 21, 'p'], [20, 21, 'p'], [23, 18, 'p'], [23, 12, 'p']],
    enemies: [
      { type: 'iw-spa', at: [23, 22], dir: 180, patrol: [[23, 22, 2500, 180], [29, 21, 2500, 180], [24, 15, 2500, 90]] },
      { type: 'iw-spa', at: [29, 5], dir: 180, patrol: [[29, 5, 3000, 180], [24, 5, 3000, 90], [24, 14, 3000, 270]] },
      { type: 'putzkraft', at: [18, 22], dir: 0, talks: 4000, patrol: [[20, 23, 3000, 0], [14, 22, 3000, 180]] },
      { type: 'hildegard', at: [25, 9], dir: 90, talks: 4500, look: [90, 270] },
      { type: 'iw-saunameister', at: [24, 23], dir: 270, ab: 1e9, abText: 'Der Saunameister kommt persönlich. Mit Kübel.', fest: true, patrol: [[24, 23, 500], [29, 5, 4000, 90], [24, 12, 2500, 270]] },
    ],
  }],
});
