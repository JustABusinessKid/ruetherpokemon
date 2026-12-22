// Termin mit Krämers: die vier großen Solo-Missionen hinter den Absagen und das Finale „Das Treffen“ (Buchung in js/kraemer.js).
// Gleiche Datenform wie die anderen Missionen (js/quest/missions.js). Die Karten sind groß, deshalb werden sie aus Räumen gebaut
// (plan) statt als Zeilen getippt; test/kraemer-missions.test.mjs prüft Türen, Wege und Standorte.
// Alle fünf: nofight (Erwischtwerden = festgequatscht), keine Zeitgrenze, Ende mit dem Ziel (finish: 'goal').
// strikes: nach so vielen Verwarnungen geht es zurück zum letzten Speicherpunkt (Objekte mit cp: true), erledigte Schritte bleiben.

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
const BIG = { timeMs: null, nofight: true, mirror: false, finish: 'goal', strikes: 3 };

// ---------- 1: Notdienst in der Apotheke (72×52, Christian) ----------
// Kette: Kittel aus einem Spind (suchen) → Büroschlüssel vom Brett in der Rezeptur → Büro aufschließen (der Schlüssel bleibt stecken),
// Notdienstplan aus dem Schreibtisch
// → am Kopierer Jörg herauskopieren → in der Rezeptur stempeln → im Nachtdienstzimmer aushängen.
const apotheke = {
  ...BIG, id: 'kr-apotheke', name: 'Notdienst in der Apotheke', place: 'Apotheke Krämer', theme: 'apotheke', solo: 'christian', key: 'schluessel',
  takt: { a: 16000, b: 8000, at: [35, 32], label: 'Jörg hält einen Vortrag' },
  objective: { type: 'do', label: 'Notdienstplan ohne Jörg aushängen', art: 'q-plan' },
  intro: 'Krämers können nicht, weil Jörg Notdienst hat. Ohne ihn läuft die Apotheke nicht, sagt Jörg. Im Büro liegt der Notdienstplan, und in dem steht er an genau dem Abend. Christian besorgt sich einen Kittel, holt den Plan, kopiert ihn ohne Jörg, stempelt ihn ab und hängt ihn im Nachtdienstzimmer aus. Danach hat Jörg frei, ob er will oder nicht.',
  hint: 'Hinter den Verkaufstisch darf nur Personal: erst den Kittel aus einem der Spinde im Personalraum, hinten links. Wenn Jörg einen Vortrag hält, schauen im Verkaufsraum alle zu ihm. Der Kopierer ist laut. Nach drei Verwarnungen geht es zurück zum letzten Speicherpunkt.',
  texts: {
    success: 'Der neue Plan hängt. Notdienst hat die Apotheke am Markt, Jörg hat frei. Er steht davor, liest ihn zweimal und sagt: „Die schaffen das nie ohne mich.“ Meint aber die andere Apotheke.',
    fail: 'Der alte Plan hängt noch. Jörg hat Notdienst und erzählt es jedem.',
    thrown: 'Jörg bringt Christian persönlich zur Tür. Mit Vortrag.',
  },
  things: {
    kittel: { art: 'q-kittel', label: 'Kittel' }, schluessel: { art: 'q-key', label: 'Schlüssel' }, plan: { art: 'q-plan', label: 'Plan' },
    kopie: { art: 'q-plan', label: 'Kopie' }, gestempelt: { art: 'q-plan', label: 'Gestempelt' },
  },
  legend: {
    s: { art: 'q-spind', name: 'Spind', kind: 'search', hits: 1, traps: 2, ms: 2500, quiet: true, gives: 'kittel', cp: true, done: 'Ein Kittel! Größe L.', empty: 'Nur Brotdosen.', trap: 'Jörgs Golfschläger fallen raus!', trapMs: 5000, say: 'Steht mir. Wie bei der Deutschen Bank, nur in Weiß.' },
    h: { art: 'q-kasten', name: 'Schlüsselbrett', ms: 3000, quiet: true, needs: 'kittel', gives: 'schluessel', cp: true, say: 'Büro. Der mit dem goldenen Anhänger, natürlich.' },
    n: { art: 'q-schublade', name: 'Jörgs Schreibtisch', ms: 5000, quiet: true, gives: 'plan', say: 'Notdienst: Krämer, Krämer, Krämer. Den hat er selbst geschrieben.' },
    c: { art: 'q-kopierer', name: 'Kopierer', ms: 8000, noise: 5, needs: 'plan', gives: 'kopie', cp: true, done: 'Kopiert. Ohne Jörg.', say: 'Daumen auf den Namen, fertig. Plus 70 Prozent Freizeit.' },
    t: { art: 'q-stempel', name: 'Apothekenstempel', ms: 4000, quiet: true, needs: 'kopie', gives: 'gestempelt', say: 'Mit Stempel ist alles amtlich.' },
    a: { art: 'q-aushang', name: 'Aushang im Nachtdienstzimmer', ms: 5000, quiet: true, needs: 'gestempelt', goal: true, done: 'Ausgehängt!', say: 'Jörg hat frei. Er weiß es nur noch nicht.' },
  },
  layouts: [{
    id: 'apotheke', name: 'Apotheke Krämer', gate: [34, 47],
    map: plan(72, 52)
      .room(1, 1, 70, 7).room(1, 9, 14, 24).room(16, 9, 31, 24).room(33, 9, 54, 24).room(56, 9, 63, 24).room(65, 9, 70, 24)
      .room(1, 26, 70, 28).room(1, 30, 12, 44).room(14, 30, 57, 44).room(59, 30, 70, 44).room(1, 46, 70, 50)
      .put('D', [12, 8], [44, 8], [8, 25], [24, 25], [40, 25], [50, 25], [67, 25], [6, 29], [22, 29], [48, 29], [64, 29], [13, 38], [58, 37], [35, 45], [36, 45])
      .put('L', [60, 25])
      .room(33, 48, 35, 50, 'P')
      .h('s', 9, 2, 9).put('h', [17, 9]).put('t', [30, 24]).put('n', [62, 9]).put('c', [70, 9]).put('a', [69, 30])
      .h('~', 34, 18, 25).h('~', 34, 28, 43).h('~', 34, 46, 52)                       // Verkaufstisch mit zwei Durchgängen
      .block(20, 38, 21, 42).block(28, 38, 29, 42).block(40, 38, 41, 42).block(48, 38, 49, 42) // Freiwahl-Regale
      .h('T', 13, 36, 51).h('T', 19, 36, 51)                                           // Kommissionierautomat
      .put('~', [20, 14], [21, 14], [26, 18], [27, 18], [6, 16], [7, 16], [6, 17], [7, 17], [58, 14], [59, 14], [66, 18], [20, 3], [21, 3], [22, 3], [50, 4], [51, 4],
        [5, 36], [6, 36], [30, 27], [55, 27], [62, 40], [63, 40], [10, 47], [11, 47], [55, 49], [56, 49], [34, 16], [35, 16], [52, 16], [53, 16])
      .rows(),
    variants: [{
      id: 'vortrag', name: 'Vortragstag', desc: 'Jörg steht hinter dem Verkaufstisch und erklärt Stammkundinnen, warum es ohne ihn nicht geht. Finn sitzt an der Kasse, die PTAs halten den Laden am Laufen, und im Hof lädt der Großhandel ab.',
      enemies: [
        { type: 'joerg', at: [26, 32], dir: 90, patrol: [[26, 32, 7000, 90], [44, 32, 7000, 90]] },
        { type: 'finn', at: [50, 32], dir: 90, takt: true },
        { type: 'pta', at: [20, 32], dir: 90, look: [90, 45, 135], takt: true },
        { type: 'pta', at: [3, 27], dir: 0, patrol: [[3, 27, 2500], [68, 27, 2500]] },
        { type: 'pta', at: [19, 12], dir: 0, patrol: [[19, 12, 4000, 0], [28, 21, 4000, 180]] },
        { type: 'pta', at: [35, 11], dir: 0, patrol: [[35, 11, 1500], [52, 11, 1500], [52, 22, 1500], [35, 22, 1500]] },
        { type: 'pta', at: [11, 20], dir: 180, look: [180, 270] },
        { type: 'pta', at: [44, 16], dir: 0, look: [0, 180] },
        { type: 'kundin', at: [24, 40], dir: 270, look: [270, 0], takt: true },
        { type: 'kundin', at: [34, 39], dir: 270, look: [270, 225, 315], takt: true },
        { type: 'kundin', at: [45, 41], dir: 270, look: [270, 180], takt: true },
        { type: 'kundin', at: [62, 36], dir: 0, look: [0, 90] },
        { type: 'bote', at: [8, 4], dir: 0, patrol: [[8, 4, 3000], [62, 4, 3000]] },
        { type: 'jana', at: [7, 38], dir: 0 },
      ],
    }],
  }],
};

// ---------- 2: Maitas Termin (72×52, Ramona) ----------
// Kette: Kasack aus einem Spind im Treppenhaus (suchen) → Passwortzettel im Labor → Termin am Rechner im Arztzimmer vorverlegen (Laufzettel)
// → Behandlungsraum 3 herrichten (Karteikarte) → am Empfang Frau Krämer aufrufen.
const termin = {
  ...BIG, id: 'kr-termin', name: 'Maitas Termin', place: 'Praxis für ästhetische Medizin', theme: 'praxis', solo: 'ramona',
  takt: { a: 14000, b: 7000, at: [16, 3], label: 'Das Telefon klingelt' },
  objective: { type: 'do', label: 'Frau Krämer vorzeitig aufrufen', art: 'q-mikro' },
  intro: 'Krämers können nicht, weil Maita an dem Tag ihren Termin hat. Der ist seit Monaten ausgebucht und lässt sich nicht verlegen, sagt Maita. Ramona geht hin und verlegt ihn trotzdem: auf jetzt. Dafür braucht sie einen Kasack, das Passwort für den Praxisrechner, einen fertig hergerichteten Behandlungsraum und das Mikrofon am Empfang.',
  hint: 'Aus der Tiefgarage geht es durchs Treppenhaus in die Praxis, dort stehen auch die Spinde. Maita sitzt im ersten Wartezimmer und schaut starr geradeaus: Ihr Blick reicht weit, dreht sich aber nie. Am Empfang hebt immer jemand ab, wenn das Telefon klingelt. Nach drei Verwarnungen geht es zurück zum letzten Speicherpunkt.',
  texts: {
    success: '„Frau Krämer bitte in Raum 3.“ Maita steht auf, ohne eine Miene zu verziehen, was nichts heißen muss. Der Termin ist durch, der Tag ist frei. Sie wird einen neuen Grund finden.',
    fail: 'Maitas Termin bleibt, wo er ist. Seit Monaten ausgebucht.',
    thrown: 'Die Arzthelferin begleitet Ramona hinaus. Der nächste freie Termin ist im März.',
  },
  things: {
    kasack: { art: 'q-kittel', label: 'Kasack' }, passwort: { art: 'q-passwort', label: 'Passwort' },
    laufzettel: { art: 'q-zettel', label: 'Laufzettel' }, karteikarte: { art: 'q-plan', label: 'Karteikarte' },
  },
  legend: {
    s: { art: 'q-spind', name: 'Spind', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'kasack', cp: true, done: 'Ein Kasack in Rosa.', empty: 'Nur Hausschuhe.', trap: 'Ein Karton Probepackungen kippt!', trapMs: 5000, say: 'Passt. Hat sogar Taschen für M&Ms.' },
    w: { art: 'q-passwort', name: 'Zettel am Laborkühlschrank', ms: 3000, quiet: true, needs: 'kasack', gives: 'passwort', cp: true, say: 'Passwort: Falte123. Hätte ich auch erraten.' },
    p: { art: 'q-pc', name: 'Praxisrechner', ms: 7000, quiet: true, needs: 'passwort', gives: 'laufzettel', done: 'Termin verlegt: heute, jetzt.', say: 'Krämer, M. Alle sechs Wochen. Seit 2017.' },
    b: { art: 'q-tablett', name: 'Tablett in Raum 3', ms: 6000, quiet: true, needs: 'laufzettel', gives: 'karteikarte', cp: true, done: 'Raum 3 ist hergerichtet.', say: 'Alles aufgezogen. Das ist noch gut, das ist erst nächstes Jahr abgelaufen.' },
    m: { art: 'q-mikro', name: 'Mikrofon am Empfang', ms: 4000, quiet: true, needs: 'karteikarte', goal: true, done: 'Aufgerufen!', say: 'Frau Krämer bitte in Raum 3. Frau Krämer.' },
  },
  layouts: [{
    id: 'praxis', name: 'Praxis und Tiefgarage', gate: [4, 45],
    map: plan(72, 52)
      .room(1, 1, 18, 18).room(20, 1, 33, 18).room(35, 1, 48, 18).room(50, 1, 60, 18).room(62, 1, 70, 18)
      .room(1, 20, 70, 22)
      .room(1, 24, 12, 42).room(14, 24, 25, 42).room(27, 24, 38, 42).room(40, 24, 51, 42).room(53, 24, 62, 42).room(64, 24, 70, 42)
      .room(1, 44, 70, 50)
      .put('D', [9, 19], [26, 19], [41, 19], [55, 19], [66, 19], [6, 23], [19, 23], [32, 23], [45, 23], [57, 23], [67, 23], [67, 43])
      .room(3, 46, 5, 48, 'P')
      .v('s', 70, 30, 35).put('w', [70, 2]).put('p', [59, 1]).put('b', [51, 42]).put('m', [9, 1])
      .h('~', 8, 3, 15)                                                                // Empfangstresen
      .h('~', 4, 22, 31, 2).h('~', 15, 22, 31, 2).h('~', 4, 37, 46, 2).h('~', 15, 37, 46, 2) // Stühle in den Wartezimmern
      .put('T', [32, 2], [47, 2])                                                      // Wasserspender
      .put('~', [18, 30], [19, 30], [31, 30], [32, 30], [44, 32], [45, 32], [57, 32], [58, 32], [54, 6], [55, 6], [64, 8], [65, 8], [5, 32], [6, 32],
        [12, 49], [13, 49], [20, 49], [21, 49], [28, 49], [29, 49], [40, 49], [41, 49], [52, 49], [53, 49], [24, 45], [25, 45], [44, 45], [45, 45], [30, 21], [52, 21])
      .rows(),
    variants: [{
      id: 'sprechstunde', name: 'Volle Sprechstunde', desc: 'Beide Wartezimmer sind voll. Maita sitzt im ersten und schaut geradeaus, Jana macht daneben Selfies. Am Empfang klingelt alle paar Sekunden das Telefon.',
      enemies: [
        { type: 'maita', at: [22, 9], dir: 0 },
        { type: 'jana', at: [24, 12], dir: 270 },
        { type: 'helferin', at: [6, 5], dir: 90, takt: true },
        { type: 'helferin', at: [12, 5], dir: 90, takt: true },
        { type: 'helferin', at: [3, 21], dir: 0, patrol: [[3, 21, 2000], [68, 21, 2000]] },
        { type: 'helferin', at: [64, 12], dir: 0, look: [0, 270] },
        { type: 'helferin', at: [9, 30], dir: 180, look: [180, 90] },
        { type: 'arzt', at: [52, 4], dir: 0, patrol: [[52, 4, 5000, 0], [58, 14, 5000, 180]] },
        { type: 'arzt', at: [32, 34], dir: 90, look: [90, 0, 180] },
        { type: 'arzt', at: [45, 30], dir: 90, patrol: [[45, 30, 6000], [45, 21], [57, 21], [57, 30, 6000], [57, 21], [45, 21]] },
        { type: 'patientin', at: [30, 5], dir: 180, look: [180, 90] },
        { type: 'patientin', at: [31, 16], dir: 180, look: [180, 270] },
        { type: 'patientin', at: [38, 5], dir: 90, look: [90, 0] },
        { type: 'patientin', at: [45, 13], dir: 180, look: [180, 270] },
        { type: 'putzkraft', at: [66, 28], dir: 90, patrol: [[66, 28, 3000], [68, 40, 3000]] },
        { type: 'wachmann', at: [18, 47], dir: 0, patrol: [[18, 47, 2500], [62, 47, 2500]] },
      ],
    }],
  }],
};

// ---------- 3: Das Resort (96×64, Micha) ----------
// Erst die Schere aus einer Bastelkiste der Animation (suchen), dann die vier goldenen Bändchen: Janas am Buffet, Maitas an der Liege,
// Jörgs an der Poolbar, Finns im Spa. Jedes Bändchen ist ein Speicherpunkt.
const BAND = { art: 'q-baendchen', ms: 5000, quiet: true, needs: 'schere', keep: true, goal: true, cp: true, done: 'Abgeschnitten!' };
const resort = {
  ...BIG, id: 'kr-resort', name: 'Das Resort', place: 'Fünf Sterne (Landeskategorie), alles inklusive', theme: 'resort', solo: 'micha',
  objective: { type: 'do', label: 'Die vier goldenen Bändchen holen', art: 'q-baendchen' },
  intro: 'Krämers können nicht, weil sie schon im Resort sind. Fünf Sterne, alles inklusive, das kann man nicht stornieren, sagt Jörg. Ohne die goldenen Bändchen gibt es dort allerdings weder Buffet noch Liege noch Poolbar. Micha holt alle vier. Wer kein Bändchen hat, kann auch früher nach Hause fliegen.',
  hint: 'Die Bändchen gehen nur mit einer Schere ab: Die liegt in einer der Bastelkisten hinter der Animationsbühne. Jörg erklärt an der Poolbar die Zimmerpreise und sieht dabei nur seine Zuhörer. Maita läuft die reservierten Liegen ab. Wer dem Animateur in die Arme läuft, macht zwölf Sekunden Wassergymnastik.',
  texts: {
    success: 'Vier Bändchen, vier Krämers ohne Buffet. Jörg erklärt dem Kellner, was das Zimmer normalerweise kostet. Der Kellner möchte trotzdem das Bändchen sehen.',
    fail: 'Krämers bleiben im Resort. Alles inklusive.',
    thrown: 'Die Security bringt Micha zurück. Ohne Bändchen kein Zutritt.',
  },
  things: { schere: { art: 'q-schere', label: 'Schere' } },
  legend: {
    x: { art: 'q-kiste', name: 'Bastelkiste', kind: 'search', hits: 1, traps: 2, ms: 2500, quiet: true, gives: 'schere', cp: true, done: 'Eine Bastelschere!', empty: 'Nur Glitzer.', trap: 'Konfettikanone!', trapMs: 5000, say: 'Rund vorn. Kindersicher. Reicht.' },
    j: { ...BAND, name: 'Janas Bändchen am Buffet', say: 'Lag neben dem Teller. Den Teller hat sie nur fotografiert.' },
    b: { ...BAND, name: 'Maitas Bändchen an der Liege', say: 'Unter drei Handtüchern. Reserviert seit sechs Uhr.' },
    o: { ...BAND, name: 'Jörgs Bändchen an der Poolbar', say: 'Er hat es abgelegt, um beim Erklären besser gestikulieren zu können.' },
    f: { ...BAND, name: 'Finns Bändchen im Spa', say: 'Hing am Ladekabel.' },
  },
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
      .put('x', [5, 46], [9, 46], [13, 46], [17, 46], [21, 46], [5, 58]).put('j', [91, 4]).put('b', [46, 25]).put('o', [65, 33]).put('f', [91, 59])
      .h('~', 8, 64, 88, 4).h('~', 14, 64, 88, 4)      // Tische im Buffetsaal
      .put('T', [30, 22], [66, 24], [30, 50], [8, 26], [20, 34], [84, 26], [80, 38], [50, 54], [40, 20], [56, 55], [88, 30], [18, 40])
      .put('~', [8, 8], [9, 8], [18, 12], [19, 12], [76, 50], [77, 50], [84, 56], [85, 56], [10, 52], [11, 52], [16, 54], [74, 26], [75, 26], [24, 30], [24, 31])
      .rows(),
    variants: [{
      id: 'hochsaison', name: 'Hochsaison', desc: 'Jörg hält an der Poolbar Hof, Maita bewacht die reservierten Liegen, Jana fotografiert das Buffet und Finn lädt im Spa sein Handy. Dazwischen Kellner, Security und ein Animateur, der niemanden auslässt.',
      enemies: [
        { type: 'joerg', at: [64, 31], dir: 180, patrol: [[64, 31, 9000, 180], [64, 36, 9000, 180]] },
        { type: 'maita', at: [35, 23], dir: 0, patrol: [[35, 23, 6000, 0], [61, 23, 6000, 180]] },
        { type: 'jana', at: [88, 6], dir: 0 },
        { type: 'finn', at: [89, 57], dir: 90 },
        { type: 'animateur', at: [32, 27], dir: 0, patrol: [[32, 27, 2000], [64, 27, 2000], [64, 45, 2000], [32, 45, 2000]] },
        { type: 'animateur', at: [14, 50], dir: 0, look: [0, 45, 315] },
        { type: 'kellner', at: [62, 6], dir: 0, patrol: [[62, 6, 2000], [90, 16, 2000]] },
        { type: 'kellner', at: [6, 6], dir: 0, patrol: [[6, 6, 3000], [22, 13, 3000]] },
        { type: 'kellner', at: [30, 51], dir: 0, patrol: [[30, 51, 2500], [64, 51, 2500]] },
        { type: 'kellner', at: [60, 22], dir: 0, patrol: [[60, 22, 2500], [78, 22, 2500]] },
        { type: 'security', at: [8, 5], dir: 0, look: [0, 90] },
        { type: 'security', at: [73, 53], dir: 180, look: [180, 135, 225] },
        { type: 'urlauber', at: [28, 30], dir: 90, patrol: [[28, 30, 2000], [28, 44, 2000]] },
        { type: 'urlauber', at: [44, 21], dir: 0, patrol: [[44, 21, 2000], [56, 21, 2000]] },
        { type: 'urlauber', at: [44, 53], dir: 0, patrol: [[44, 53, 2000], [60, 57, 2000]] },
        { type: 'urlauber', at: [76, 40], dir: 0, patrol: [[76, 40, 2000], [90, 42, 2000]] },
        { type: 'gaestin', at: [10, 12], dir: 0, look: [0, 270] },
        { type: 'gast', at: [70, 12], dir: 0, look: [0, 180] },
      ],
    }],
  }],
};

// ---------- 4: Die besseren Gäste (64×56, Hildegard) ----------
// Vier Ziele in beliebiger Reihenfolge: Klappstuhl aus dem Keller an den Tisch, Gedeck aus der Küche auflegen, Tischkarte (Karte suchen,
// oben beschriften, hinstellen), Hildegards Auflauf aus dem Auto in den Ofen. Maita räumt das Gedeck wieder ab, wenn sie es sieht.
const gaeste = {
  ...BIG, id: 'kr-gaeste', name: 'Die besseren Gäste', place: 'Bei Krämers zu Hause', theme: 'villa', solo: 'hildegard',
  objective: { type: 'do', label: 'Einen Platz am Tisch eindecken', art: 'q-tischkarte' },
  intro: 'Krämers können nicht, weil sie an dem Abend Gäste haben. Wichtige Gäste: Jörgs Großhändler mit Frau. Am Tisch ist leider kein Platz mehr, sagt Maita. Hildegard sieht das anders. Sie holt einen Stuhl aus dem Keller, deckt ein Gedeck auf, schreibt eine Tischkarte und schiebt ihren mitgebrachten Auflauf in den Ofen. Wer eine Tischkarte hat, sitzt.',
  hint: 'Der Auflauf liegt im Kofferraum in der Einfahrt, der Klappstuhl im Weinkeller, die Blanko-Karten in einer Schublade im Arbeitszimmer oben. Maita läuft um den Tisch und richtet Servietten nach: Sieht sie das neue Gedeck, räumt sie es ab. Das Gedeck also zuletzt. Jörg führt die Gäste zum Weinklimaschrank und zurück.',
  texts: {
    success: 'Sechs Stühle, sechs Gedecke, sechs Tischkarten. Auf der sechsten steht „Hildegard“, in Schönschrift. Aus der Küche riecht es nach Auflauf. Maita zählt dreimal nach und lächelt dann. Oder auch nicht, das weiß man bei ihr nie.',
    fail: 'Am Tisch ist leider kein Platz mehr.',
    thrown: 'Maita bringt Hildegard zur Tür. „Wir melden uns!“',
  },
  things: {
    stuhl: { art: 'q-stuhl', label: 'Klappstuhl' }, gedeck: { art: 'q-gedeck', label: 'Gedeck' }, karte: { art: 'q-tischkarte', label: 'Karte' },
    tischkarte: { art: 'q-tischkarte', label: 'Tischkarte' }, auflauf: { art: 'q-auflauf', label: 'Auflauf' },
  },
  legend: {
    u: { art: 'q-auto', name: 'Kofferraum', ms: 3000, quiet: true, gives: 'auflauf', say: 'Junge, der ist noch warm. Der reicht für zwölf.' },
    o: { art: 'q-oven', name: 'Krämers Ofen', ms: 5000, quiet: true, needs: 'auflauf', goal: true, cp: true, done: 'Der Auflauf ist drin!', say: 'Den Ofen haben die noch nie benutzt. Die Folie ist noch dran.' },
    s: { art: 'q-stuhl', name: 'Klappstuhl im Weinkeller', ms: 3000, quiet: true, gives: 'stuhl', say: 'Der stand hinter dem Wein. Wie die Verwandtschaft.' },
    p: { art: 'q-stuhl', name: 'Lücke am Tisch', ms: 4000, quiet: true, needs: 'stuhl', goal: true, cp: true, done: 'Der Stuhl steht!', say: 'Rückt mal ein Stück. Geht doch.' },
    g: { art: 'q-gedeck', name: 'Geschirrschrank', ms: 3000, quiet: true, gives: 'gedeck', say: 'Das gute Geschirr. Das nehmen die nur für andere.' },
    e: { art: 'q-gedeck', name: 'Platz für das Gedeck', ms: 5000, quiet: true, needs: 'gedeck', goal: true, done: 'Eingedeckt!', say: 'Gabel links, Messer rechts, Hildegard in die Mitte.' },
    c: { art: 'q-schublade', name: 'Schublade', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'karte', done: 'Blanko-Tischkarten!', empty: 'Nur Reiseprospekte.', trap: 'Ein Stapel Resort-Kataloge rutscht raus!', trapMs: 5000, say: 'Büttenpapier. Natürlich.' },
    w: { art: 'q-tischkarte', name: 'Schreibtisch', ms: 6000, quiet: true, needs: 'karte', gives: 'tischkarte', cp: true, done: 'Beschriftet.', say: 'Hildegard. Mit Schnörkel, damit es dazugehört.' },
    n: { art: 'q-tischkarte', name: 'Platz für die Tischkarte', ms: 3000, quiet: true, needs: 'tischkarte', goal: true, cp: true, done: 'Die Tischkarte steht!', say: 'Wer eine Karte hat, sitzt. So sind die Regeln.' },
  },
  layouts: [{
    id: 'haus', name: 'Erdgeschoss, Keller und Obergeschoss', gate: [4, 5],
    map: plan(64, 56)
      .room(1, 1, 40, 6).room(1, 8, 18, 16).room(20, 8, 40, 18).room(1, 18, 18, 36).room(20, 20, 40, 36).room(1, 38, 18, 54).room(20, 38, 40, 54)
      .room(44, 2, 62, 18).room(44, 20, 62, 24).room(44, 26, 52, 54).room(54, 26, 62, 54)
      .put('.', [42, 22])
      .put('D', [10, 7], [19, 12], [10, 17], [30, 19], [19, 28], [10, 37], [30, 37], [41, 22], [43, 22], [53, 19], [48, 25], [58, 25])
      .room(3, 2, 5, 4, 'P')
      .room(26, 26, 34, 30, '~')                        // Esstisch
      .put('u', [30, 3]).put('o', [22, 8]).put('g', [39, 8]).put('s', [2, 54]).put('p', [30, 31]).put('e', [28, 25]).put('n', [32, 25])
      .h('c', 2, 46, 54, 2).put('w', [61, 18])
      .block(2, 42, 3, 48).block(15, 42, 16, 48)        // Weinregale
      .put('T', [22, 40], [38, 40], [22, 52], [38, 52])
      .put('~', [28, 3], [29, 3], [4, 30], [5, 30], [6, 30], [4, 31], [6, 50], [29, 46], [30, 46], [28, 13], [29, 13], [30, 13], [31, 13], [4, 12],
        [50, 10], [51, 10], [46, 40], [47, 40], [46, 41], [47, 41], [58, 40], [36, 4], [37, 4])
      .rows(),
    variants: [{
      id: 'dinner', name: 'Kurz vor dem Hauptgang', desc: 'Jana und Finn sitzen schon und schauen auf ihre Handys. Maita umkreist den Tisch und richtet Servietten nach, Jörg zeigt dem Großhändler und dessen Frau den Weinklimaschrank. In der Küche arbeitet das Catering.',
      enemies: [
        { type: 'maita', at: [22, 22], dir: 0, resets: 'e', patrol: [[22, 22, 4000, 0], [38, 22, 4000, 90], [38, 34, 4000, 180], [22, 34, 4000, 270]] },
        { type: 'joerg', at: [9, 24], dir: 90, patrol: [[9, 24, 3000, 90], [9, 46, 9000, 90], [9, 25, 2000, 270], [9, 12, 4000, 270]] },
        { type: 'gast', at: [8, 26], dir: 90, patrol: [[8, 26, 3000, 90], [8, 47, 9000, 90], [8, 27, 2000, 270], [8, 13, 4000, 270]] },
        { type: 'gaestin', at: [10, 27], dir: 90, patrol: [[10, 27, 3000, 90], [10, 48, 9000, 90], [10, 28, 2000, 270], [10, 14, 4000, 270]] },
        { type: 'jana', at: [24, 28], dir: 0 },
        { type: 'finn', at: [36, 28], dir: 180 },
        { type: 'kellner', at: [24, 12], dir: 0, patrol: [[24, 12, 3000], [36, 16, 3000]] },
        { type: 'kellner', at: [30, 10], dir: 90, look: [90, 0, 180] },
        { type: 'kellner', at: [22, 44], dir: 0, patrol: [[22, 44, 3000], [38, 50, 3000]] },
        { type: 'putzkraft', at: [46, 22], dir: 0, patrol: [[46, 22, 2000], [60, 22, 2000], [58, 40, 3000], [60, 22], [46, 22], [48, 40, 3000]] },
        { type: 'gast', at: [5, 33], dir: 0, look: [0, 315] },
        { type: 'bote', at: [14, 3], dir: 0, patrol: [[14, 3, 3000], [36, 5, 3000]] },
      ],
    }],
  }],
};

// ---------- Finale: Das Treffen (30×18, Viktor) ----------
// Krämers Geduld läuft ab (Ofen-Uhr der Engine, hier „Geduld“). Jedes der fünf Gesprächsthemen bringt Zeit zurück; sind alle fünf
// durchgestanden, hat das Treffen offiziell stattgefunden. Läuft die Geduld vorher ab, müssen Krämers leider los.
const THEMA = { ms: 8000, quiet: true, goal: true, oven: true, n: 1 };
const treffen = {
  id: 'kr-treffen', name: 'Das Treffen', place: 'Bei Krämers, Wohnzimmer', theme: 'villa', solo: 'viktor', timeMs: null, nofight: true, mirror: false, finish: 'goal',
  oven: { ms: 45_000, add: 24_000, did: 'Thema überstanden!', labels: ['Krämers: sitzen noch', 'Krämers: schauen auf die Uhr', 'Krämers: „Wir müssten dann …“', 'Krämers: stehen auf!'] },
  objective: { type: 'do', label: 'Alle fünf Gesprächsthemen durchstehen', art: 'q-kaffee' },
  intro: 'Es ist so weit: Der Termin steht, Krämers haben Zeit. Eine Stunde, höchstens, sie müssen danach direkt los. Viktor sitzt für die Familie am Kaffeetisch. Damit das Treffen zählt, muss er alle fünf Gesprächsthemen durchstehen, bevor Krämers die Geduld verlieren: die Urlaubsfotos, die Apotheke, den Kuchen vom Konditor, den Weinklimaschrank und das Resort fürs nächste Jahr.',
  hint: 'Oben läuft Krämers Geduld ab. Jedes durchgestandene Thema bringt Zeit zurück. Wer Jana, Finn, Maita oder Jörg in die Arme läuft, wird festgequatscht, und die Geduld läuft trotzdem weiter.',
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
      .put('f', [2, 1]).put('a', [27, 1]).put('q', [14, 6]).put('h', [27, 16]).put('r', [2, 16])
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
