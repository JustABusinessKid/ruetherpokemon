// Termin mit Krämers: die vier Solo-Missionen hinter den Absagen und das Finale „Das Treffen“ (Buchung in js/kraemer.js).
// Gleiche Datenform wie die anderen Missionen (js/quest/missions.js). Die Karten sind groß, deshalb werden sie aus Räumen gebaut (plan) statt
// als Zeilen getippt; test/kraemer-missions.test.mjs prüft Türen, Wege und Standorte und spielt jede Mission nur nach der Anzeige durch.
// Umbau 2026-12-23 (Sebi: „ergeben keinen Sinn und man schafft sie nd“): Jede Mission läuft in wenigen Schritten, die oben stehen und zu denen
// eine Spur führt (js/quest/schritte.js). Nach dem ersten Schritt ist man verkleidet: Das Personal beachtet einen nicht mehr, nur wer einen kennt.
// Erwischtwerden heißt kurz festgequatscht, nie zurück zum Anfang. Keine Zeitgrenze, kein Rauswurf.
import { fuehrung } from './schritte.js';

// Raster aus Wand; room schneidet Boden hinein (Innenmaße, Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
function plan(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const P = {
    room(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; return P; },
    block(x0, y0, x1, y1) { return P.room(x0, y0, x1, y1, '#'); },
    put(ch, ...pts) { for (const [x, y] of pts) g[y][x] = ch; return P; },
    h(ch, y, x0, x1, step = 1) { for (let x = x0; x <= x1; x += step) g[y][x] = ch; return P; },
    v(ch, x, y0, y1, step = 1) { for (let y = y0; y <= y1; y += step) g[y][x] = ch; return P; },
    rows: () => g.map(r => r.join('')),
  };
  return P;
}
const BIG = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };

// ---------- 1: Notdienst in der Apotheke (72×52, Christian) ----------
// Kittel (Personalraum) → Dienstplan aus Jörgs Büro → am Kopierer Jörg überkleben → im Nachtdienstzimmer aushängen.
const apotheke = {
  ...BIG, id: 'kr-apotheke', name: 'Notdienst in der Apotheke', place: 'Apotheke Krämer', theme: 'apotheke', solo: 'christian',
  objective: { type: 'regie', label: 'Jörg aus dem Notdienst streichen', art: 'q-plan' },
  regie: fuehrung({
    schritte: [
      { ch: 's', text: 'Kittel anziehen: Personalraum, oben links' },
      { ch: 'n', text: 'Dienstplan holen: Jörgs Büro, oben rechts' },
      { ch: 'c', text: 'Jörg herauskopieren: Kopierer nebenan' },
      { ch: 'a', text: 'Plan aushängen: Nachtdienstzimmer' },
    ],
    tarnung: { ab: 0, typen: ['pta', 'kundin', 'bote'], text: 'Mit Kittel gehört Christian dazu. Nur Krämers kennen ihn.' },
  }),
  intro: 'Krämers können nicht, weil Jörg an dem Abend Notdienst hat. Den Dienstplan schreibt er selbst. Christian schreibt einen neuen, ohne Jörg.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Bleib aus den Blickkegeln, sonst wird Christian festgequatscht.',
  texts: {
    success: 'Der neue Plan hängt: Jörg hat frei. Er liest ihn zweimal und sagt: „Die schaffen das nie ohne mich.“',
    fail: 'Der alte Plan hängt noch. Jörg hat Notdienst und erzählt es jedem.',
  },
  things: { kittel: { art: 'q-kittel', label: 'Kittel' }, plan: { art: 'q-plan', label: 'Dienstplan' }, kopie: { art: 'q-plan', label: 'Neuer Plan' } },
  legend: {
    s: { art: 'q-spind', name: 'Spind mit Kittel', ms: 2000, quiet: true, done: 'Kittel an!', say: 'Steht mir. Wie bei der Deutschen Bank, nur in Weiß.' },
    n: { art: 'q-schublade', name: 'Jörgs Schreibtisch', ms: 3000, quiet: true, gives: 'plan', done: 'Dienstplan!', say: 'Notdienst: Krämer, Krämer, Krämer. Den hat er selbst geschrieben.' },
    c: { art: 'q-kopierer', name: 'Kopierer', ms: 4000, quiet: true, needs: 'plan', gives: 'kopie', done: 'Kopiert. Ohne Jörg.', say: 'Daumen auf den Namen, fertig. Plus 70 Prozent Freizeit.' },
    a: { art: 'q-aushang', name: 'Schwarzes Brett', ms: 3000, quiet: true, needs: 'kopie', goal: true, done: 'Ausgehängt!', say: 'Jörg hat frei. Er weiß es nur noch nicht.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-phone', name: 'Kundenklingel', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'KLINGELING!' }, done: 'Gleich klingelt es.', say: 'Bedienung! Hier wartet ein Vice President.' },
    u: { art: 'q-aushang', name: 'Jörgs Urkundenwand', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Apotheker des Jahres“. Verliehen von: Jörg Krämer.' },
    j: { art: 'q-kiste', name: 'Jörgs Golfbag', ms: 2000, quiet: true, done: 'Durchgesehen.', say: 'Die Schläger sind noch eingeschweißt. Die Platzreife auch.' },
  },
  labels: [[8.5, 12.5, 'Personalraum'], [24, 18, 'Rezeptur'], [44, 18, 'Lager'], [59.5, 15, 'Jörgs Büro'], [67.5, 14, 'Kopierer'], [26, 27.4, 'Flur'], [35.5, 32, 'Verkaufsraum'], [65, 36, 'Nachtdienst'], [36, 4, 'Hof']],
  layouts: [{
    id: 'apotheke', name: 'Apotheke Krämer', gate: [34, 47],
    map: plan(72, 52)
      .room(1, 1, 70, 7).room(3, 9, 14, 24).room(16, 9, 31, 24).room(33, 9, 54, 24).room(56, 9, 63, 24).room(65, 9, 70, 24)
      .room(3, 26, 70, 28).room(3, 30, 12, 44).room(14, 30, 57, 44).room(59, 30, 70, 44).room(1, 46, 70, 50)
      .room(1, 8, 1, 45)                                                               // Lieferantengang: Straße – Flur – Hof
      .put('D', [2, 27], [12, 8], [44, 8], [8, 25], [24, 25], [40, 25], [50, 25], [67, 25], [6, 29], [22, 29], [48, 29], [64, 29], [13, 38], [58, 37], [35, 45], [36, 45])
      .put('D', [60, 25])
      .room(33, 48, 35, 50, 'P')
      .h('~', 9, 4, 11).put('s', [7, 9]).put('~', [17, 9], [30, 24]).put('n', [62, 9]).put('c', [70, 9]).put('a', [69, 30])
      .put('g', [17, 34]).put('u', [57, 9]).put('j', [14, 23])
      .h('~', 34, 18, 25).h('~', 34, 28, 43).h('~', 34, 46, 52)                       // Verkaufstisch mit zwei Durchgängen
      .block(20, 38, 21, 42).block(28, 38, 29, 42).block(40, 38, 41, 42).block(48, 38, 49, 42) // Freiwahl-Regale
      .h('T', 13, 36, 51).h('T', 19, 36, 51).block(38, 16, 49, 16)                     // Kommissionierautomat mit Regalzeile
      .h('~', 12, 19, 28, 3).h('~', 20, 19, 28, 3)                                     // Arbeitstische der Rezeptur
      .put('~', [20, 16], [21, 16], [26, 16], [27, 16], [6, 16], [7, 16], [6, 17], [7, 17], [12, 13], [13, 13], [58, 14], [59, 14], [58, 20], [66, 18], [68, 22],
        [20, 3], [21, 3], [22, 3], [50, 4], [51, 4], [36, 2], [37, 2], [64, 5], [65, 5], [1, 20], [1, 36], [5, 36], [6, 36], [9, 42], [10, 42],
        [12, 27], [30, 27], [44, 27], [55, 27], [62, 40], [63, 40], [66, 34], [16, 42], [17, 42], [54, 42], [55, 42], [34, 37], [35, 37],
        [10, 47], [11, 47], [55, 49], [56, 49], [22, 49], [23, 49], [46, 47], [34, 16], [35, 16], [52, 16], [53, 16], [34, 22], [53, 10])
      .rows(),
    variants: [{
      id: 'vortrag', name: 'Vortragstag', desc: 'Jörg läuft den Flur auf und ab und sucht jemanden, dem er etwas erklären kann.',
      enemies: [
        { type: 'joerg', at: [30, 27], dir: 0, patrol: [[30, 27, 3000, 0], [56, 27, 3500, 180]] },
        { type: 'finn', at: [50, 32], dir: 90 },
        { type: 'jana', at: [64, 38], dir: 0 },
        { type: 'pta', at: [20, 32], dir: 90, look: [90, 45, 135] },
        { type: 'pta', at: [19, 12], dir: 0, patrol: [[19, 12, 4000, 0], [28, 21, 4000, 180]] },
        { type: 'pta', at: [44, 21], dir: 0, look: [0, 180] },
        { type: 'kundin', at: [24, 40], dir: 270, look: [270, 0] },
        { type: 'kundin', at: [45, 41], dir: 270, look: [270, 180] },
        { type: 'bote', at: [30, 4], dir: 0, patrol: [[30, 4, 3000], [62, 4, 3000]] },
      ],
    }, {
      id: 'inventur', name: 'Inventur', desc: 'Jörg zählt im Lager nach, weil er niemandem traut. Zwischendurch sieht er in seinem Büro nach.',
      enemies: [
        { type: 'joerg', at: [44, 22], dir: 90, patrol: [[44, 22, 5000, 270], [50, 27, 500], [60, 22, 4000, 270], [50, 27, 500]] },
        { type: 'finn', at: [50, 32], dir: 90 },
        { type: 'jana', at: [28, 27], dir: 180 },
        { type: 'pta', at: [34, 32], dir: 90, look: [90, 45, 135] },
        { type: 'pta', at: [19, 13], dir: 0, look: [0, 90] },
        { type: 'pta', at: [38, 11], dir: 0, patrol: [[38, 11, 3000], [52, 11, 3000]] },
        { type: 'kundin', at: [24, 40], dir: 270, look: [270, 0] },
        { type: 'kundin', at: [45, 41], dir: 270, look: [270, 180] },
        { type: 'bote', at: [1, 30], dir: 270, patrol: [[1, 30, 3000], [1, 12, 3000]] },
      ],
    }],
  }],
};

// ---------- 2: Maitas Termin (72×52, Ramona) ----------
// Kasack (Personalraum) → Termin am Rechner im Arztzimmer vorverlegen → Raum 3 herrichten → am Empfang Frau Krämer aufrufen.
const termin = {
  ...BIG, id: 'kr-termin', name: 'Maitas Termin', place: 'Praxis für ästhetische Medizin', theme: 'praxis', solo: 'ramona',
  objective: { type: 'regie', label: 'Maitas Termin auf jetzt verlegen', art: 'q-mikro' },
  regie: fuehrung({
    schritte: [
      { ch: 's', text: 'Kasack anziehen: Personalraum, links' },
      { ch: 'p', text: 'Termin verlegen: Arztzimmer, oben rechts' },
      { ch: 'b', text: 'Raum 3 herrichten: Tablett, unten Mitte' },
      { ch: 'm', text: 'Maita aufrufen: Empfang, oben links' },
    ],
    tarnung: { ab: 0, typen: ['helferin', 'patientin', 'putzkraft', 'wachmann'], text: 'Im Kasack gehört Ramona zur Praxis. Nur der Arzt und Krämers merken etwas.' },
  }),
  intro: 'Krämers können nicht, weil Maita ihren Termin hat. Der lässt sich nicht verlegen, sagt Maita. Ramona verlegt ihn: auf jetzt sofort.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Maita sitzt am Empfang und schaut starr geradeaus: hinter ihr vorbei.',
  texts: {
    success: '„Frau Krämer bitte in Raum 3.“ Maita steht auf, ohne eine Miene zu verziehen, was nichts heißen muss. Der Termin ist durch, der Tag ist frei.',
    fail: 'Maitas Termin bleibt, wo er ist. Seit Monaten ausgebucht.',
  },
  things: { laufzettel: { art: 'q-zettel', label: 'Laufzettel' }, karteikarte: { art: 'q-plan', label: 'Karteikarte' } },
  legend: {
    s: { art: 'q-spind', name: 'Spind mit Kasack', ms: 2000, quiet: true, done: 'Kasack an!', say: 'Rosa. Passt. Hat sogar Taschen für M&Ms.' },
    p: { art: 'q-pc', name: 'Praxisrechner', ms: 4000, quiet: true, gives: 'laufzettel', done: 'Termin verlegt: jetzt.', say: 'Passwort Falte123. Krämer, M. Alle sechs Wochen. Seit 2017.' },
    b: { art: 'q-tablett', name: 'Tablett in Raum 3', ms: 4000, quiet: true, needs: 'laufzettel', gives: 'karteikarte', done: 'Raum 3 ist fertig.', say: 'Alles aufgezogen. Das ist noch gut, das ist erst nächstes Jahr abgelaufen.' },
    m: { art: 'q-mikro', name: 'Mikrofon am Empfang', ms: 3000, quiet: true, needs: 'karteikarte', goal: true, done: 'Aufgerufen!', say: 'Frau Krämer bitte in Raum 3. Frau Krämer.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    r: { art: 'q-phone', name: 'Rufknopf in Raum 1', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'DING DONG! RAUM 1!' }, done: 'Gleich blinkt die Lampe.', say: 'Notfall in Raum 1. Der Notfall bin ich.' },
    y: { art: 'q-foto', name: 'Vorher-Nachher-Wand', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Vorher, nachher. Ich seh den Unterschied nur am Preis.' },
    z: { art: 'q-zettel', name: 'Preisliste am Empfang', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Stirn 290, Lippen 350. Alles muss raus, aber nichts ist im Angebot.' },
  },
  labels: [[9.5, 5, 'Empfang'], [27, 9.5, 'Wartezimmer 1'], [42, 9.5, 'Wartezimmer 2'], [55.5, 9, 'Arztzimmer'], [66.5, 6, 'Labor'], [36, 21.4, 'Flur'], [6.5, 30, 'Personal'], [20, 27, 'Raum 1'], [33, 27, 'Raum 2'], [46, 27, 'Raum 3'], [58, 27, 'Raum 4'], [36, 47.4, 'Tiefgarage']],
  layouts: [{
    id: 'praxis', name: 'Praxis und Tiefgarage', gate: [4, 45],
    map: plan(72, 52)
      .room(1, 1, 18, 18).room(20, 1, 33, 18).room(35, 1, 48, 18).room(50, 1, 60, 18).room(62, 1, 70, 18)
      .room(1, 20, 70, 22)
      .room(1, 24, 12, 42).room(14, 24, 25, 42).room(27, 24, 38, 42).room(40, 24, 51, 42).room(53, 24, 62, 42).room(64, 24, 70, 42)
      .room(1, 44, 70, 50)
      .put('D', [9, 19], [26, 19], [41, 19], [55, 19], [66, 19], [6, 23], [19, 23], [32, 23], [45, 23], [57, 23], [67, 23], [67, 43], [6, 43])
      .room(3, 46, 5, 48, 'P')
      .v('~', 70, 30, 35).put('s', [12, 27]).put('~', [70, 2]).put('p', [59, 1]).put('b', [51, 42]).put('m', [9, 1])
      .put('r', [15, 42]).put('y', [48, 10]).put('z', [18, 12])
      .h('~', 8, 3, 15)                                                                // Empfangstresen
      .h('~', 4, 22, 31, 2).h('~', 15, 22, 31, 2).h('~', 4, 37, 46, 2).h('~', 15, 37, 46, 2) // Stühle in den Wartezimmern
      .put('T', [32, 2], [47, 2], [2, 21], [69, 21])                                  // Wasserspender
      .block(20, 30, 21, 36).block(33, 30, 34, 36).block(46, 30, 47, 36).block(58, 30, 59, 36) // Schränke in den Behandlungsräumen
      .put('~', [16, 30], [17, 30], [29, 30], [30, 30], [42, 32], [43, 32], [55, 32], [56, 32], [16, 38], [29, 38], [42, 38], [55, 38],
        [54, 6], [55, 6], [52, 14], [64, 8], [65, 8], [64, 15], [5, 32], [6, 32], [10, 38], [3, 27], [66, 38], [65, 26],
        [12, 49], [13, 49], [20, 49], [21, 49], [28, 49], [29, 49], [40, 49], [41, 49], [52, 49], [53, 49], [60, 49], [61, 49],
        [16, 45], [17, 45], [24, 45], [25, 45], [34, 45], [35, 45], [44, 45], [45, 45], [56, 45], [57, 45], [16, 21], [30, 21], [40, 21], [52, 21], [62, 21], [4, 14], [15, 13])
      .rows(),
    variants: [{
      id: 'sprechstunde', name: 'Volle Sprechstunde', desc: 'Maita wartet am Empfang, Jana macht daneben Selfies. Der Arzt pendelt zwischen den Räumen.',
      enemies: [
        { type: 'maita', at: [16, 15], dir: 180 },
        { type: 'jana', at: [14, 4], dir: 270 },
        { type: 'arzt', at: [45, 30], dir: 90, patrol: [[45, 30, 5000, 90], [45, 21], [57, 21], [57, 30, 5000, 90], [57, 21], [45, 21]] },
        { type: 'helferin', at: [6, 5], dir: 90 },
        { type: 'helferin', at: [20, 21], dir: 0, patrol: [[20, 21, 2000], [68, 21, 2000]] },
        { type: 'helferin', at: [64, 12], dir: 0, look: [0, 270] },
        { type: 'patientin', at: [30, 5], dir: 180, look: [180, 90] },
        { type: 'patientin', at: [38, 5], dir: 90, look: [90, 0] },
        { type: 'patientin', at: [45, 13], dir: 180, look: [180, 270] },
        { type: 'wachmann', at: [30, 47], dir: 0, patrol: [[30, 47, 2500], [62, 47, 2500]] },
      ],
    }, {
      id: 'mittag', name: 'Kurz vor der Mittagspause', desc: 'Der Arzt sitzt in seinem Zimmer und isst. Maita ist aufgestanden und liest am Empfang die Preisliste.',
      enemies: [
        { type: 'maita', at: [15, 11], dir: 90 },
        { type: 'jana', at: [26, 21], dir: 180, patrol: [[26, 21, 3000], [40, 21, 3000]] },
        { type: 'arzt', at: [53, 12], dir: 180, look: [180, 90, 180] },
        { type: 'helferin', at: [6, 5], dir: 90 },
        { type: 'helferin', at: [68, 21], dir: 180, patrol: [[68, 21, 3000], [48, 21, 3000]] },
        { type: 'patientin', at: [30, 5], dir: 180, look: [180, 90] },
        { type: 'patientin', at: [45, 13], dir: 180, look: [180, 270] },
        { type: 'putzkraft', at: [66, 10], dir: 90, patrol: [[66, 10, 3000], [68, 16, 3000]] },
        { type: 'wachmann', at: [40, 47], dir: 180, look: [180, 0] },
      ],
    }],
  }],
};

// ---------- 3: Das Resort (96×64, Micha) ----------
// Animateur-Shirt und Schere aus der Bastelkiste → die vier goldenen Bändchen: Maitas an der Liege, Jörgs an der Poolbar, Janas am Buffet, Finns im Spa.
const BAND = { art: 'q-baendchen', ms: 3000, quiet: true, needs: 'schere', keep: true, goal: true, done: 'Abgeschnitten!' };
const resort = {
  ...BIG, id: 'kr-resort', name: 'Das Resort', place: 'Fünf Sterne (Landeskategorie), alles inklusive', theme: 'resort', solo: 'micha',
  objective: { type: 'regie', label: 'Krämers goldene Bändchen abschneiden', art: 'q-baendchen' },
  regie: fuehrung({
    schritte: [
      { ch: 'x', text: 'Shirt und Schere: Animation, unten links' },
      { ch: 'b', text: 'Maitas Bändchen: ihre Liege am Pool' },
      { ch: 'o', text: 'Jörgs Bändchen: liegt neben ihm' },
      { ch: 'j', text: 'Janas Bändchen: Buffet, oben rechts' },
      { ch: 'f', text: 'Finns Bändchen: Spa, unten rechts' },
    ],
    tarnung: { ab: 0, typen: ['kellner', 'security', 'urlauber', 'gaestin', 'gast', 'animateur'], text: 'Im Animateur-Shirt gehen Micha alle aus dem Weg. Nur Krämers kennen ihn.' },
  }),
  intro: 'Krämers können nicht, weil sie im Resort sind. Alles inklusive, aber nur mit goldenem Bändchen. Micha schneidet alle vier ab, dann fliegen sie früher nach Hause.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Hinter Hecken sieht einen keiner.',
  texts: {
    success: 'Vier Bändchen, vier Krämers ohne Buffet. Jörg erklärt dem Kellner, was das Zimmer normalerweise kostet. Der Kellner möchte trotzdem das Bändchen sehen.',
    fail: 'Krämers bleiben im Resort. Alles inklusive.',
  },
  things: { schere: { art: 'q-schere', label: 'Schere' } },
  legend: {
    x: { art: 'q-kiste', name: 'Kiste der Animation', ms: 2000, quiet: true, gives: 'schere', done: 'Shirt an, Schere dabei!', say: 'Bastelschere. Rund vorn. Kindersicher. Reicht.' },
    b: { ...BAND, name: 'Maitas Bändchen', say: 'Unter drei Handtüchern. Reserviert seit sechs Uhr.' },
    o: { ...BAND, name: 'Jörgs Bändchen', say: 'Er hat es abgelegt, um beim Erklären besser gestikulieren zu können.' },
    j: { ...BAND, name: 'Janas Bändchen', say: 'Lag neben dem Teller. Den Teller hat sie nur fotografiert.' },
    f: { ...BAND, name: 'Finns Bändchen', say: 'Hing am Ladekabel.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-mikro', name: 'Bingo-Gong', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'BINGO! BINGO AM POOL!' }, done: 'Gleich ist Bingo.', say: 'Bingo. Da rennen sie alle. Wie bei mir, wenn Sale ist.' },
    p: { art: 'q-aushang', name: 'Preistafel der Poolbar', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Alles inklusive. Außer Wasser, Eis, Strohhalm, Liege und Schatten.' },
    h: { art: 'q-zettel', name: 'Schild am Buffet', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Hummer nur mit Platin-Bändchen.“ Gold ist hier die Raubkopie.' },
  },
  labels: [[14.5, 9, 'Lobby'], [48, 36, 'Pool'], [69, 29, 'Poolbar'], [76, 11, 'Buffet'], [13, 53, 'Animation'], [81, 53, 'Spa'], [48, 61, 'Meer']],
  layouts: [{
    id: 'resort', name: 'Anlage', gate: [13, 22], indoor: [[3, 3, 26, 16], [60, 3, 92, 18], [4, 46, 22, 58], [70, 46, 92, 60]],
    map: plan(96, 64)
      .room(1, 1, 94, 62)
      .block(2, 2, 27, 17).room(3, 3, 26, 16)          // Lobby
      .block(59, 2, 93, 19).room(60, 3, 92, 18)        // Buffetsaal
      .room(34, 28, 62, 44, 'W')                        // Pool
      .block(66, 30, 72, 36)                            // Poolbar
      .block(3, 45, 23, 59).room(4, 46, 22, 58)        // Animation
      .block(69, 45, 93, 61).room(70, 46, 92, 60)      // Spa
      .room(26, 60, 66, 62, 'W')                        // Meer
      .put('D', [14, 17], [27, 9], [59, 10], [76, 19], [23, 52], [69, 53])
      .room(12, 19, 14, 21, 'P')
      .h('~', 25, 34, 62, 4).h('~', 47, 34, 62, 4)     // Liegen
      .h('T', 22, 36, 46).h('T', 22, 50, 58).h('T', 49, 36, 46).h('T', 49, 50, 60) // Hecken hinter den Liegen
      .v('T', 18, 24, 34).v('T', 80, 28, 36).h('T', 40, 74, 80)                    // Hecken an den Wegen
      .put('~', [5, 46], [9, 46], [17, 46], [21, 46], [5, 58]).put('x', [13, 46]).put('j', [84, 4]).put('b', [46, 25]).put('o', [65, 33]).put('f', [91, 59])
      .put('g', [31, 36]).put('p', [73, 33]).put('h', [60, 17])
      .h('~', 8, 64, 88, 4).h('~', 14, 64, 88, 4)      // Tische im Buffetsaal
      .put('T', [30, 22], [66, 24], [30, 50], [8, 26], [22, 38], [84, 26], [86, 40], [50, 54], [40, 20], [56, 55], [88, 30], [12, 40], [26, 26], [66, 42], [24, 56], [68, 58])
      .put('~', [8, 8], [9, 8], [18, 12], [19, 12], [5, 14], [22, 5], [76, 50], [77, 50], [84, 56], [85, 56], [74, 58], [88, 48], [10, 52], [11, 52], [16, 54], [8, 56],
        [74, 26], [75, 26], [24, 30], [24, 31], [64, 38], [65, 38], [74, 38], [20, 42], [21, 42], [28, 54], [29, 54], [62, 56], [63, 56], [34, 20], [35, 20], [54, 24])
      .rows(),
    variants: [{
      id: 'hochsaison', name: 'Hochsaison', desc: 'Jörg hält an der Poolbar Hof, Maita bewacht die reservierten Liegen.',
      enemies: [
        { type: 'joerg', at: [64, 36], dir: 90, patrol: [[64, 36, 6000, 90], [64, 41, 6000, 90]] },
        { type: 'maita', at: [40, 23], dir: 0, patrol: [[40, 23, 4000, 180], [58, 23, 5000, 0]] },
        { type: 'jana', at: [87, 6], dir: 180 },
        { type: 'finn', at: [88, 57], dir: 180 },
        { type: 'animateur', at: [32, 27], dir: 0, patrol: [[32, 27, 2000], [64, 27, 2000]] },
        { type: 'kellner', at: [62, 6], dir: 0, patrol: [[62, 6, 2000], [90, 16, 2000]] },
        { type: 'kellner', at: [60, 22], dir: 0, patrol: [[60, 22, 2500], [78, 22, 2500]] },
        { type: 'security', at: [73, 53], dir: 180, look: [180, 135, 225] },
        { type: 'urlauber', at: [28, 30], dir: 90, patrol: [[28, 30, 2000], [28, 44, 2000]] },
        { type: 'urlauber', at: [44, 53], dir: 0, patrol: [[44, 53, 2000], [60, 57, 2000]] },
        { type: 'gaestin', at: [10, 12], dir: 0, look: [0, 270] },
        { type: 'gast', at: [70, 12], dir: 0, look: [0, 180] },
      ],
    }, {
      id: 'abreise', name: 'Abreisetag', desc: 'Maita hat ihre Liege an die Südseite verlegt, und Jörg erklärt die Preise heute im Buffetsaal.',
      patch: [[46, 25, '~'], [46, 47, 'b'], [65, 33, '.'], [62, 17, 'o']],
      enemies: [
        { type: 'joerg', at: [72, 11], dir: 0, patrol: [[72, 11, 5000, 0], [84, 11, 5000, 0]] },
        { type: 'maita', at: [38, 48], dir: 0, patrol: [[38, 48, 4000, 180], [58, 48, 5000, 0]] },
        { type: 'jana', at: [87, 6], dir: 180 },
        { type: 'finn', at: [88, 57], dir: 180 },
        { type: 'animateur', at: [32, 27], dir: 0, patrol: [[32, 27, 2000], [64, 27, 2000]] },
        { type: 'security', at: [36, 23], dir: 0, patrol: [[36, 23, 3000], [60, 23, 3000]] },
        { type: 'security', at: [73, 53], dir: 180, look: [180, 135, 225] },
        { type: 'kellner', at: [62, 6], dir: 0, patrol: [[62, 6, 2000], [90, 16, 2000]] },
        { type: 'urlauber', at: [76, 42], dir: 0, patrol: [[76, 42, 2000], [90, 43, 2000]] },
        { type: 'gaestin', at: [10, 12], dir: 0, look: [0, 270] },
      ],
    }],
  }],
};

// ---------- 4: Die besseren Gäste (64×56, Hildegard) ----------
// Drei Dinge, immer holen und hinbringen: Auflauf (Kofferraum → Ofen), Stuhl (Keller → Tisch), Tischkarte (Arbeitszimmer → Tisch).
const gaeste = {
  ...BIG, id: 'kr-gaeste', name: 'Die besseren Gäste', place: 'Bei Krämers zu Hause', theme: 'villa', solo: 'hildegard',
  objective: { type: 'regie', label: 'Hildegard an Krämers Tisch setzen', art: 'q-tischkarte' },
  regie: fuehrung({
    schritte: [
      { ch: 'u', text: 'Auflauf holen: Kofferraum, nebenan' },
      { ch: 'o', text: 'Auflauf in den Ofen: Küche' },
      { ch: 's', text: 'Stuhl holen: Weinkeller, unten links' },
      { ch: 'p', text: 'Stuhl an den Esstisch stellen' },
      { ch: 'w', text: 'Tischkarte schreiben: Arbeitszimmer' },
      { ch: 'n', text: 'Tischkarte auf den Esstisch stellen' },
    ],
    tarnung: { ab: 0, typen: ['kellner', 'putzkraft', 'bote', 'gast', 'gaestin'], text: 'Mit Auflauf halten alle Hildegard fürs Catering. Nur Krämers kennen sie.' },
  }),
  intro: 'Krämers können nicht, weil sie wichtige Gäste haben. Am Tisch ist leider kein Platz mehr, sagt Maita. Hildegard bringt sich den Platz mit: Auflauf, Stuhl, Tischkarte.',
  hint: 'Folge der goldenen Spur, oben steht der nächste Schritt. Maita umkreist den Esstisch: warten, bis sie auf der anderen Seite ist.',
  texts: {
    success: 'Sechs Stühle, sechs Tischkarten, auf der sechsten steht „Hildegard“. Aus der Küche riecht es nach Auflauf. Maita zählt dreimal nach und lächelt dann. Oder auch nicht, das weiß man bei ihr nie.',
    fail: 'Am Tisch ist leider kein Platz mehr.',
  },
  things: { auflauf: { art: 'q-auflauf', label: 'Auflauf' }, stuhl: { art: 'q-stuhl', label: 'Klappstuhl' }, tischkarte: { art: 'q-tischkarte', label: 'Tischkarte' } },
  legend: {
    u: { art: 'q-auto', name: 'Kofferraum', ms: 2000, quiet: true, gives: 'auflauf', done: 'Auflauf!', say: 'Junge, der ist noch warm. Der reicht für zwölf.' },
    o: { art: 'q-oven', name: 'Krämers Ofen', ms: 3000, quiet: true, needs: 'auflauf', goal: true, done: 'Der Auflauf ist drin!', say: 'Den Ofen haben die noch nie benutzt. Die Folie ist noch dran.' },
    s: { art: 'q-stuhl', name: 'Klappstuhl', ms: 2000, quiet: true, gives: 'stuhl', done: 'Stuhl!', say: 'Der stand hinter dem Wein. Wie die Verwandtschaft.' },
    p: { art: 'q-stuhl', name: 'Lücke am Tisch', ms: 3000, quiet: true, needs: 'stuhl', goal: true, done: 'Der Stuhl steht!', say: 'Rückt mal ein Stück. Geht doch.' },
    w: { art: 'q-tischkarte', name: 'Schreibtisch', ms: 3000, quiet: true, gives: 'tischkarte', done: 'Beschriftet.', say: 'Hildegard. Mit Schnörkel, damit es dazugehört.' },
    n: { art: 'q-tischkarte', name: 'Platz für die Tischkarte', ms: 2000, quiet: true, needs: 'tischkarte', goal: true, done: 'Die Tischkarte steht!', say: 'Wer eine Karte hat, sitzt. So sind die Regeln.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    b: { art: 'q-phone', name: 'Türklingel', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'DING DONG!' }, done: 'Gleich klingelt es.', say: 'Das ist bestimmt für die. Für mich klingelt hier keiner.' },
    q: { art: 'q-weinschrank', name: 'Weinklimaschrank', ms: 2000, quiet: true, done: 'Bewundert.', say: 'Zwölf Grad. Bei mir im Flur sind es elf, und das ohne Schrank.' },
    f: { art: 'q-foto', name: 'Familienporträt', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Alle vier in Weiß am Strand. Der Fotograf steht im Wasser.' },
  },
  labels: [[20, 4, 'Einfahrt'], [9.5, 12.5, 'Diele'], [30, 12, 'Küche'], [9.5, 27, 'Wohnzimmer'], [30, 22, 'Esszimmer'], [9.5, 45, 'Weinkeller'], [30, 45, 'Terrasse'], [53, 6, 'Arbeitszimmer'], [53, 21.6, 'Treppe']],
  layouts: [{
    id: 'haus', name: 'Erdgeschoss, Keller und Obergeschoss', gate: [4, 5],
    map: plan(64, 56)
      .room(1, 1, 40, 6).room(1, 8, 18, 16).room(20, 8, 40, 18).room(1, 18, 18, 36).room(20, 20, 40, 36).room(1, 38, 18, 54).room(20, 38, 40, 54)
      .room(44, 2, 62, 18).room(44, 20, 62, 24).room(44, 26, 52, 54).room(54, 26, 62, 54)
      .put('.', [42, 22])
      .put('D', [10, 7], [19, 12], [10, 17], [30, 19], [19, 28], [10, 37], [30, 37], [41, 22], [43, 22], [53, 19], [48, 25], [58, 25], [19, 46], [53, 40])
      .room(3, 2, 5, 4, 'P')
      .room(26, 26, 34, 30, '~')                        // Esstisch
      .put('u', [30, 3]).put('o', [22, 8]).put('~', [39, 8]).put('s', [2, 54]).put('p', [30, 31]).put('n', [32, 25])
      .h('~', 2, 46, 54, 2).put('w', [61, 18])
      .put('b', [12, 6]).put('q', [8, 54]).put('f', [2, 8])
      .block(2, 42, 3, 48).block(15, 42, 16, 48)        // Weinregale
      .block(16, 20, 17, 23).block(2, 24, 2, 28).block(46, 8, 47, 12).block(58, 8, 59, 12).block(56, 30, 56, 36).block(50, 46, 51, 50) // Regale und Schränke
      .put('T', [22, 40], [38, 40], [22, 52], [38, 52], [30, 53], [14, 2], [38, 2])
      .put('~', [28, 3], [29, 3], [36, 4], [37, 4], [20, 5], [21, 5], [4, 12], [15, 10], [15, 14], [4, 30], [5, 30], [6, 30], [4, 31], [12, 30], [13, 30], [12, 22], [13, 22], [7, 34],
        [6, 50], [12, 44], [12, 51], [29, 46], [30, 46], [24, 48], [25, 48], [34, 42], [35, 42], [28, 13], [29, 13], [30, 13], [31, 13], [22, 17], [23, 17], [24, 17], [36, 10], [37, 10],
        [22, 33], [38, 33], [37, 21], [50, 10], [51, 10], [54, 14], [55, 14], [46, 40], [47, 40], [46, 41], [47, 41], [46, 30], [58, 40], [60, 48], [50, 22], [57, 22])
      .rows(),
    variants: [{
      id: 'dinner', name: 'Kurz vor dem Hauptgang', desc: 'Jana und Finn sitzen schon und schauen auf ihre Handys. Maita umkreist den Tisch, Jörg zeigt den Gästen seinen Wein.',
      enemies: [
        { type: 'maita', at: [22, 23], dir: 0, patrol: [[22, 23, 3000, 0], [38, 23, 3000, 90], [38, 34, 3000, 180], [22, 34, 3000, 270]] },
        { type: 'joerg', at: [9, 24], dir: 90, patrol: [[9, 24, 3000, 90], [9, 40, 6000, 270], [9, 25, 3000, 270], [9, 14, 4000, 270]] },
        { type: 'gast', at: [8, 26], dir: 90, patrol: [[8, 26, 3000, 90], [8, 41, 6000, 270], [8, 27, 3000, 270], [8, 15, 4000, 270]] },
        { type: 'jana', at: [24, 28], dir: 0 },
        { type: 'finn', at: [36, 28], dir: 180 },
        { type: 'kellner', at: [24, 12], dir: 0, patrol: [[24, 12, 3000], [36, 16, 3000]] },
        { type: 'kellner', at: [22, 44], dir: 0, patrol: [[22, 44, 3000], [38, 50, 3000]] },
        { type: 'putzkraft', at: [46, 22], dir: 0, patrol: [[46, 22, 2000], [60, 22, 2000]] },
      ],
    }, {
      id: 'aperitif', name: 'Aperitif auf der Terrasse', desc: 'Jörg steht mit den Gästen auf der Terrasse und erklärt den Grill. Maita deckt drinnen nach.',
      enemies: [
        { type: 'maita', at: [22, 23], dir: 0, patrol: [[22, 23, 4000, 0], [38, 23, 4000, 90], [38, 34, 4000, 180], [38, 23, 1000]] },
        { type: 'joerg', at: [28, 44], dir: 0, patrol: [[28, 44, 8000, 0], [34, 50, 8000, 180]] },
        { type: 'gast', at: [31, 44], dir: 180, look: [180, 90] },
        { type: 'gaestin', at: [32, 48], dir: 180, look: [180, 270] },
        { type: 'jana', at: [24, 28], dir: 0 },
        { type: 'finn', at: [12, 33], dir: 0 },
        { type: 'kellner', at: [36, 16], dir: 180, patrol: [[36, 16, 3000], [14, 12, 3000]] },
        { type: 'putzkraft', at: [46, 22], dir: 0, patrol: [[46, 22, 2000], [60, 22, 2000]] },
      ],
    }],
  }],
};

// ---------- Finale: Das Treffen (30×18, Viktor) ----------
// Krämers Geduld läuft ab (Ofen-Uhr der Engine, hier „Geduld“). Jedes der fünf Gesprächsthemen bringt Zeit zurück; sind alle fünf
// durchgestanden, hat das Treffen offiziell stattgefunden. Läuft die Geduld vorher ab, müssen Krämers leider los.
const THEMA = { ms: 6000, quiet: true, goal: true, oven: true, n: 1 };
const treffen = {
  id: 'kr-treffen', name: 'Das Treffen', place: 'Bei Krämers, Wohnzimmer', theme: 'villa', solo: 'viktor', timeMs: null, nofight: true, mirror: false, finish: 'goal',
  oven: { ms: 75_000, add: 26_000, did: 'Thema überstanden!', labels: ['Krämers: sitzen noch', 'Krämers: schauen auf die Uhr', 'Krämers: „Wir müssten dann …“', 'Krämers: stehen auf!'] },
  objective: { type: 'regie', label: 'Fünf Gesprächsthemen durchstehen', art: 'q-kaffee' },
  regie: fuehrung({ schritte: [{ ch: 'faqhr', text: 'Nächstes Thema: ' }], reden: 3000 }),
  intro: 'Es ist so weit: Krämers haben Zeit. Eine Stunde, höchstens. Viktor sitzt für die Familie am Kaffeetisch und muss alle fünf Gesprächsthemen durchstehen, sonst zählt es nicht als Treffen.',
  hint: 'Lauf zu jedem der fünf Themen und hör zu, die goldene Spur zeigt das nächste. Oben läuft Krämers Geduld ab, jedes Thema bringt Zeit zurück.',
  texts: {
    success: 'Fünf Themen, eine Stunde, ein Treffen. Krämers stehen auf: „Das müssen wir unbedingt bald wiederholen. Wir melden uns!“ Viktor hat das ausdiskutiert: Nach der Statistik ist das nächste in ungefähr 35 Anfragen.',
    fail: 'Krämers müssen leider los.',
    burnt: 'Jörg schaut auf die Uhr, Maita steht schon. „Wir müssen leider los, ihr wisst ja. Wir melden uns!“ Das Treffen zählt nicht.',
  },
  legend: {
    f: { ...THEMA, art: 'q-foto', name: 'Urlaubsfotos', done: '900 Fotos gesehen.', say: 'Auf jedem Bild der Pool. Logisch: Am Pool muss man nicht duschen.' },
    a: { ...THEMA, art: 'q-aushang', name: 'Apotheken-Vortrag', done: 'Vortrag gehört.', say: 'Seife gibt es in der Apotheke auch. Das muss man mal ausdiskutieren.' },
    q: { ...THEMA, art: 'q-kuchen', name: 'Kuchen vom Konditor', done: 'Kuchen gelobt.', say: 'Vom Konditor. Hat Maita dreimal gesagt. Schmeckt wie vom Bäcker.' },
    h: { ...THEMA, art: 'q-weinschrank', name: 'Weinklimaschrank', done: 'Zwölf Grad bewundert.', say: 'Zwölf Grad. Bei der Temperatur dusche ich. Also theoretisch.' },
    r: { ...THEMA, art: 'q-plan', name: 'Resort-Prospekt', done: 'Prospekt durchgeblättert.', say: 'Fünf Sterne. Nach welcher Zählweise, steht nicht drin.' },
  },
  layouts: [{
    id: 'wohnzimmer', name: 'Wohnzimmer', gate: [14, 12],
    map: plan(30, 18)
      .room(1, 1, 28, 16).room(11, 7, 18, 9, '~').room(13, 13, 15, 15, 'P')
      .put('f', [4, 1]).put('a', [20, 1]).put('q', [14, 6]).put('h', [27, 16]).put('r', [2, 16])
      .put('~', [5, 5], [6, 5], [23, 12], [24, 12], [8, 13], [21, 4])
      .rows(),
    variants: [{
      id: 'kaffee', name: 'Kaffee und Kuchen', desc: 'Maita sitzt am Kopf des Tischs und schaut geradeaus. Jörg geht auf und ab und erklärt, Jana sucht das beste Licht, Finn sucht Empfang.',
      enemies: [
        { type: 'maita', at: [9, 8], dir: 180 },
        { type: 'joerg', at: [20, 4], dir: 180, patrol: [[20, 4, 6000, 180], [20, 12, 6000, 180]] },
        { type: 'jana', at: [4, 7], dir: 0, patrol: [[4, 7, 3000], [24, 14, 3000]] },
        { type: 'finn', at: [24, 6], dir: 180, patrol: [[24, 6, 4000], [5, 11, 4000]] },
      ],
    }],
  }],
};

export const KRAEMER_MISSIONS = [apotheke, termin, resort, gaeste, treffen];
