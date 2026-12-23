// Mai 2027: die zwei Bollerwagen-Missionen. „Die Bollerwagen-Panne“ (Vatertag 6.5., Micha allein, Trödelmarkt an der Rheinwiese)
// und „Bollerwagen-Rennen“ (Pfingsten 16.5., Rheindeich): jeder Rüther fährt auf einem Bollerwagen (vehicle), drei Stempel und
// die Ziellinie, bevor der Wagen der Junggesellen im Ziel ist (Wettläufer). Das Rennen steht mit race: { from, to } auch im
// vorhandenen Quest-Rennen der Lobby (zwei Spieler, dieselbe Strecke; Notausgang in js/lobby.js, siehe docs/jahr/m05-mai-a.md).
import { plan, MAI, ART, R, lotse, dran } from './bau.js';

// ---------- Bollerwagen-Rennen (66×24, 1–3 Rüther) ----------
const rennen = {
  ...MAI, id: 'm05-rennen', name: 'Bollerwagen-Rennen', place: 'Rheindeich bei Worringen, Pfingsten', theme: 'm05-rhein',
  race: { from: '2027-05-16', to: '2027-05-31' },
  vehicle: { art: `${ART}q-bollerwagen`, speed: 1.3, size: 44 }, padArt: `${ART}q-ziel`,
  objective: { type: 'do', label: 'Drei Stempel holen und durchs Ziel', art: `${ART}q-ziel` },
  meter: { label: 'Die Junggesellen' }, ohneUhr: 'Rennen!',
  intro: 'Pfingsten, Bollerwagen-Rennen am Rheindeich. Ihr braucht drei Stempel, der Junggesellenverein fährt außer Konkurrenz und ohne. Dafür mit drei Kästen an Bord.',
  hint: 'Holt die drei Stempel und fahrt durchs Ziel, bevor der Wagen der Junggesellen dort ist. Teilt euch auf.',
  regie: lotse({
    ziele: st => dran(st, st.objs.some(o => o.ch === 's' && !o.count) ? 's' : 'z'),
    texte: { s: (st, z) => `Stempel holen, ${z.y < 5 ? 'oben am Deich' : z.y > 15 ? 'unten am Teich' : 'Kuchenbude'}`, z: 'ab ins Ziel, ganz rechts' },
    mit: { leiste: st => { // wie weit der Wagen der Junggesellen schon ist
      const e = st.enemies.find(x => x.opt.runner), weit = Math.max(0, Math.round(e.opt.to[0] - e.x));
      return { text: st.time < e.opt.start ? 'Die Junggesellen trinken noch' : `Junggesellen: noch ${weit} m`, k: 1 - weit / 58, low: weit < 22 };
    } },
  }),
  tipps: [
    R('teilen', 'Drei Stempel, mehrere Wagen: Gesicht antippen, Ziel antippen, nächstes Gesicht.', { ab: 1200 }),
    R('gegner', 'Oben seht ihr, wie weit die Junggesellen noch haben. Sind sie vor euch da, ist das Rennen verloren.', { wenn: st => st.time > (st.enemies.find(e => e.opt.runner)?.opt.start ?? 0) + 1000 }),
    R('auch', 'Wer euch anhält, hält auch die Junggesellen an. Gerecht ist er.', { erwischt: 1 }),
    R('glocke', 'Die Glocke vom Eiswagen lockt alle in Hörweite an.', { nah: 'e' }),
    R('hecke', 'Durch die Hecke geht es nur an den Lücken.', null, { nurListe: true }),
    R('zuzweit', 'Zu zweit gegeneinander: Profil, „Zusammen spielen“, Quest-Rennen.', null, { nurListe: true }),
  ],
  texts: {
    success: 'Drei Stempel, eine Ziellinie, ein Bollerwagen mit heißgelaufenen Rädern. Der Junggesellenverein rollt als Zweiter ein und legt Protest ein: Der Wagen der Rüther sei zu nüchtern gefahren.',
    fail: 'Das Rennen ist gelaufen. Ohne euch.',
    race: 'Der Wagen vom Junggesellenverein rollt durchs Ziel. Singend. Ihr habt noch nicht mal alle Stempel.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Fährst du da etwa im Bollerwagen?'],
      talk: ['Junge, komm mal her! Probier den Kuchen, ist mit Rhabarber.', 'Ihr rast ja wie die Wilden. Nehmt Kuchen mit.', 'Ein Stück für unterwegs. Und eins für den Micha. Und eins für danach.'],
      calm: ['Dann esst ihn eben kalt.'],
    },
    ordnungsamt: { sus: ['Moment. Ist das Fahrzeug zugelassen?'], talk: ['Fahrzeugkontrolle. Hat der Wagen eine Klingel?', 'Auf dem Deich gilt Schrittgeschwindigkeit. Auch für Bollerwagen.', 'Wer ist hier der Fahrzeugführer? Pusten, bitte.'], help: ['Fahrzeugkontrolle. Hat der Wagen eine Klingel?', 'Beleuchtung vorn und hinten? Nein? Dann schreib ich das auf.'] },
    trinker: { sus: ['Hicks. Ein Rennen?'], talk: ['Nehmt mich mit! Ich bin leicht!', 'Ich wette auf euch. Oder auf die anderen. Wer seid ihr?', 'Prost Pfingsten!'], calm: ['Wo ist mein Wagen?'] },
    tante: { sus: ['Huch! Was rollt denn da?'], talk: ['Bist du groß geworden! Und so schnell!', 'Früher sind wir hier zu Fuß gegangen. Das ging auch.', 'Grüß mir die Hildegard!'], calm: ['Immer diese Raserei.'] },
  },
  legend: {
    s: { art: `${ART}q-stempel`, name: 'Stempelstelle', ms: 1500, quiet: true, goal: true, done: 'Gestempelt!', say: 'Stempel drauf. Weiter!' },
    z: { art: `${ART}q-ziel`, name: 'Ziellinie', ms: 800, quiet: true, goal: true, done: 'Im Ziel!', say: 'Durch! Und der Wagen hat nur ein bisschen gequalmt.' },
    // Ablenkung und Fundstücke
    e: { art: `${ART}q-glocke`, name: 'Glocke vom Eiswagen', ms: 1200, quiet: true, n: 99, cd: 25_000, fuse: { ms: 2500, r: 11, text: 'BIMMELIMM! EIS!' }, done: 'Gleich bimmelt es.', say: 'Eis geht immer. Da rennen sie alle.' },
    r: { art: 'q-aushang', name: 'Tafel der Rennleitung', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Startgeld: ein Kasten. Preisgeld: derselbe Kasten, leer.' },
    w: { art: 'q-sign', name: 'Schild am Deich', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Bollerwagen frei.“ Das Schild hab ich letztes Jahr selbst aufgehängt.' },
  },
  layouts: [{
    id: 'deich', name: 'Deich und Rheinwiese', gate: [6, 10],
    map: plan(66, 24)
      .room(1, 1, 64, 22)
      .room(1, 21, 64, 22, 'W')                                              // Rhein
      .block(10, 6, 17, 10).block(24, 7, 29, 11).block(36, 5, 43, 9).block(50, 7, 56, 11) // Lauben und die Kuchenbude
      .h('T', 12, 6, 22).h('T', 12, 27, 40).h('T', 12, 45, 58)               // Hecke zwischen Deich und Wiese, vier Lücken
      .room(30, 15, 35, 18, 'W')                                             // Teich
      .room(2, 9, 4, 11, 'P')
      .put('s', [19, 1], [33, 19], [47, 10]).put('z', [62, 11]).put('e', [22, 5]).put('r', [7, 6]).put('w', [60, 6])
      .put('T', [26, 1], [48, 1], [5, 19], [62, 19], [46, 14], [18, 15])     // Pappeln
      .put('~', [20, 8], [21, 8], [31, 3], [32, 3], [46, 4], [47, 4], [8, 16], [9, 16], [22, 17], [23, 17], [40, 16], [41, 16], [52, 15], [53, 15], [58, 18],
        [14, 19], [15, 19], [44, 19], [45, 19], [60, 14], [34, 10], [9, 3], [57, 4], [26, 14])
      .rows(),
    variants: [{
      id: 'pfingstsonntag', name: 'Pfingstsonntag', desc: 'Auf dem Deich jagt ein Rennradfahrer seinem Schnitt hinterher, auf der Wiese kontrolliert das Ordnungsamt. Hildegard verkauft an der Kuchenbude Rhabarberkuchen, direkt neben der dritten Stempelstelle.',
      enemies: [
        { type: 'm05-rennwagen', at: [3, 14], dir: 0, runner: true, to: [61, 12], start: 13_000 },
        { type: 'm05-radler', at: [8, 3], dir: 0, patrol: [[8, 3, 800], [58, 3, 800]] },
        { type: 'hildegard', at: [46, 8], dir: 90, look: [90, 180], tag: { id: 'kuchen', slow: 0.85, label: 'Kuchenpaket' } },
        { type: 'ordnungsamt', at: [12, 16], dir: 0, patrol: [[12, 16, 1500], [26, 16, 1500]] },
        { type: 'trinker', at: [40, 14], dir: 0, patrol: [[40, 14, 1000], [56, 18, 1000]] },
        { type: 'tante', at: [36, 13], dir: 90, look: [90, 0, 180] },
      ],
    }, {
      id: 'gegenwind', name: 'Gegenwind', desc: 'Die Junggesellen sind früher losgerollt. Der Rennradfahrer nimmt heute den Uferweg, das Ordnungsamt steht oben auf dem Deich, Hildegard hat ihren Kuchentisch an die erste Stempelstelle gestellt, und in der Heckenlücke wartet ein Dackel.',
      enemies: [
        { type: 'm05-rennwagen', at: [3, 14], dir: 0, runner: true, to: [61, 12], start: 9000 },
        { type: 'm05-radler', at: [6, 20], dir: 0, patrol: [[6, 20, 800], [60, 20, 800]] },
        { type: 'hildegard', at: [23, 3], dir: 180, look: [180, 90], tag: { id: 'kuchen', slow: 0.85, label: 'Kuchenpaket' } },
        { type: 'ordnungsamt', at: [30, 4], dir: 0, patrol: [[30, 4, 1500], [48, 3, 1500]] },
        { type: 'dackel', at: [42, 14], dir: 90, patrol: [[42, 14, 1000], [42, 19, 1000]] },
        { type: 'trinker', at: [48, 16], dir: 0, patrol: [[48, 16, 1000], [58, 14, 1000]] },
      ],
    }],
  }],
};

// ---------- Die Bollerwagen-Panne (48×30, Micha) ----------
// Kette 1: PS3 aus einer Trödelkiste (suchen) → in der Fahrradwerkstatt zerlegen (laut) → Laufwerk-Achse am Wagen einbauen.
// Kette 2: Controller von Ramonas Stand → der Analogstick wird der Splint fürs Rad. Niemand wirft zurück, Reden kostet nur Zeit.
const panne = {
  ...MAI, id: 'm05-panne', name: 'Die Bollerwagen-Panne', place: 'Trödelmarkt an der Rheinwiese, Vatertag', theme: 'm05-rhein', solo: 'micha',
  padArt: `${ART}q-bollerwagen`,
  objective: { type: 'do', label: 'Achse und Rad mit PS3-Teilen reparieren', art: `${ART}q-achse` },
  intro: 'Vatertag, Kilometer drei, Achsbruch. Micha sagt den Satz, vor dem alle Angst hatten: „Das krieg ich mit PS3-Teilen hin.“ Zum Glück ist nebenan Trödelmarkt.',
  hint: 'Aus einer PS3 wird die Achse, aus einem Controller der Splint fürs Rad. Die goldene Spur zeigt, wo.',
  regie: lotse({ ziele: 'ar', texte: {
    x: 'PS3 suchen: Kisten an den Ständen', w: 'PS3 zerlegen: Werkstatt, ganz rechts', a: 'Achse einbauen: Bollerwagen, links',
    c: 'Controller holen: Ramonas Stand, unten', r: 'Rad festmachen: Bollerwagen, links',
  } }),
  tipps: [
    R('kisten', 'In einer der Kisten liegt eine PS3. In den anderen liegt, was andere für Musik hielten.', { nah: 'x' }),
    R('reden', 'Händler sehen dich und wollen verkaufen. Das kostet ein paar Sekunden.', { gegner: ['m05-troedler', 'trinker', 'hildegard'], r: 6 }),
    R('amt', 'Das Ordnungsamt nimmt Elektroschrott mit. Er liegt danach wieder da, wo du ihn herhast.', { gegner: 'ordnungsamt', r: 8 }, { variante: 'abbau' }),
    R('laut', 'Zerlegen ist laut. Wer es hört, kommt gucken.', { hand: 'ps3' }),
    R('ramona', 'Ramona verkauft Controller, drei zum Preis von fünf. Warte, bis sie wegschaut.', { nah: 'c', r: 7 }),
    R('glocke', 'Die Marktglocke heißt: alles die Hälfte. Da rennen sie alle hin.', { nah: 'g' }),
  ],
  texts: {
    success: 'Die Achse ist jetzt ein Blu-ray-Laufwerk, der Splint ein Analogstick. Der Bollerwagen rollt, summt leise und wirft bei jeder Bodenwelle die Schublade aus. Micha nennt das „Firmware-Update“. Christian nennt es „plus 70 Prozent Bodenfreiheit“.',
    fail: 'Der Bollerwagen bleibt liegen. Die Tour ist hier zu Ende.',
  },
  lines: {
    ramona: { sus: ['Kunde oder nur gucken?'], talk: ['Alles muss raus! Controller, drei zum Preis von fünf!', 'Der ist noch gut. Der driftet nur nach links.', 'Feierabend ist um vier. Bis dahin wird gekauft.'], calm: ['Der kommt wieder. Die kommen alle wieder.'] },
    hildegard: { sus: ['Micha? Bist du das?'], talk: ['Junge, komm mal her! Guck mal, die Vase. Drei Euro!', 'Was schleppst du denn da für Schrott?', 'Hast du was gegessen? Du siehst aus wie nach drei Kilometern.'], calm: ['Dann such eben weiter.'] },
    ordnungsamt: { sus: ['Moment. Was haben wir denn da?'], talk: ['Haben Sie für die Reparatur einen Gewerbeschein?', 'Elektroschrott gehört zum Wertstoffhof.'], take: ['Das ist Elektroschrott. Der wird fachgerecht zurückgestellt.', 'Ohne Kaufbeleg bleibt das hier.'], help: ['Liegt das Fahrzeug da hinten zu Ihnen? Das ist ein Hindernis.', 'Ausweis, bitte. Wegen des Wagens.'] },
    trinker: { sus: ['Hicks. Vatertag!'], talk: ['Vatertag! Trink einen mit!', 'Euer Wagen ist kaputt? Unserer ist weg. Wir suchen den seit zwölf.', 'Ich bin kein Vater. Aber ich übe.'], calm: ['Wo sind die anderen?'] },
  },
  things: {
    ps3: { art: 'q-ps3', label: 'PS3' }, teile: { art: `${ART}q-laufwerk`, label: 'PS3-Laufwerk' }, controller: { art: 'q-controller', label: 'Controller' },
  },
  legend: {
    // n: 1 an Kiste und Werkbank: Was das Ordnungsamt abnimmt, liegt wieder an seiner Quelle (ohne n wäre es weg und die Kette risse)
    x: { art: 'q-kiste', name: 'Trödelkiste', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2000, quiet: true, gives: 'ps3', done: 'Eine PS3!', empty: 'Nur Schallplatten.', trap: 'Eine Kiste VHS-Kassetten kippt um!', trapMs: 3000, say: 'Eine Fat Lady. Die schwere. Die hält was aus.' },
    w: { art: `${ART}q-werkzeug`, name: 'Werkbank in der Fahrradwerkstatt', ms: 5000, noise: 5, needs: 'ps3', gives: 'teile', n: 1, done: 'Zerlegt.', say: 'Das Laufwerk ist die Achse. Der Lüfter ist Deko.' },
    a: { art: `${ART}q-achse`, name: 'Gebrochene Achse', ms: 4000, quiet: true, needs: 'teile', goal: true, done: 'Die Achse hält!', say: 'Schublade auf, Rad drauf, Schublade zu. Sitzt.' },
    c: { art: 'q-controller', name: 'Controller an Ramonas Stand', ms: 2500, quiet: true, gives: 'controller', say: 'Der Stick links ist noch fest. Den brauch ich.' },
    r: { art: `${ART}q-bollerwagen`, name: 'Loses Rad', ms: 4000, quiet: true, needs: 'controller', goal: true, done: 'Das Rad sitzt!', say: 'Analogstick als Splint. Dafür wurde der gebaut.' },
    // Ablenkung und Fundstücke
    g: { art: `${ART}q-glocke`, name: 'Marktglocke', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 13, text: 'LETZTE STUNDE! ALLES DIE HÄLFTE!' }, done: 'Gleich läutet sie.', say: 'Halber Preis. Da rennen sie. Ich kenn das.' },
    f: { art: 'q-paket', name: 'Karton mit gebrannten Spielen', ms: 2000, quiet: true, done: 'Durchgesehen.', say: 'Selbstgebrannt, mit Edding beschriftet. Das ist MEINE Schrift. Wer verkauft hier meine Sammlung?' },
    p: { art: 'q-zettel', name: 'Preisschild', ms: 2000, quiet: true, done: 'Gelesen.', say: '„PS3, defekt, 50 Euro.“ Die ist nicht defekt. Die ist nur beleidigt.' },
  },
  layouts: [{
    id: 'troedel', name: 'Trödelmarkt', gate: [5, 12],
    map: plan(48, 30)
      .room(1, 1, 46, 28)
      .room(1, 27, 46, 28, 'W')                                              // Rhein
      .block(8, 4, 11, 5).block(16, 4, 19, 5).block(24, 4, 27, 5).block(32, 4, 35, 5)       // Verkaufswagen, Reihe 1
      .block(8, 12, 11, 13).block(16, 12, 19, 13).block(24, 12, 27, 13).block(32, 12, 35, 13) // Reihe 2
      .block(12, 20, 15, 21).block(22, 20, 25, 21).block(32, 20, 35, 21)                     // Reihe 3 (rechts: Ramonas Stand)
      .block(39, 8, 45, 14).room(40, 9, 44, 13).put('D', [39, 11])                           // Fahrradwerkstatt
      .room(2, 13, 4, 15, 'P')
      .put('x', [9, 6], [25, 6], [9, 14], [25, 14]).put('w', [44, 9]).put('c', [33, 22]).put('a', [6, 14]).put('r', [6, 16])
      .put('g', [20, 24]).put('f', [17, 14]).put('p', [33, 14])
      .put('T', [4, 6], [4, 22], [37, 3], [44, 22], [20, 2], [29, 22])
      .put('~', [13, 8], [14, 8], [21, 9], [29, 8], [30, 8], [13, 16], [14, 16], [21, 17], [29, 16], [37, 17], [38, 17], [6, 8], [6, 22], [7, 22], [18, 24],
        [28, 24], [41, 18], [42, 18], [41, 4], [42, 4], [36, 9], [36, 10], [22, 2], [10, 9], [26, 17], [38, 24], [39, 24], [12, 24])
      .rows(),
    variants: [{
      id: 'vatertag', name: 'Voller Markt', desc: 'Vor jedem zweiten Stand steht ein Händler, einer läuft Streife durch die Mittelgasse. Hildegard stöbert vor der Werkstatt nach Vasen, Ramona hat unten ihren Stand, und zwei Vatertags-Touren sind auf der Suche nach ihrem eigenen Wagen.',
      enemies: [
        { type: 'm05-troedler', at: [12, 6], dir: 180, look: [180, 90] },
        { type: 'm05-troedler', at: [28, 6], dir: 0, look: [0, 90] },
        { type: 'm05-troedler', at: [20, 14], dir: 0, look: [0, 180, 90] },
        { type: 'm05-troedler', at: [14, 10], dir: 0, patrol: [[14, 10, 2500], [34, 10, 2500]] },
        { type: 'ramona', at: [36, 23], dir: 180, look: [180, 90, 270] },
        { type: 'hildegard', at: [38, 6], dir: 180, look: [180, 90] },
        { type: 'trinker', at: [8, 18], dir: 0, patrol: [[8, 18, 1000], [30, 18, 1000]] },
        { type: 'trinker', at: [40, 22], dir: 180, patrol: [[40, 22, 1000], [22, 25, 1000]] },
        { type: 'tante', at: [30, 16], dir: 0, patrol: [[30, 16, 3000], [38, 16, 3000]] },
      ],
    }, {
      id: 'abbau', name: 'Kurz vor dem Abbau', desc: 'Die meisten Händler packen schon ein. Dafür dreht das Ordnungsamt seine Runde um den ganzen Markt und stellt Elektroschrott sicher: Eine abgenommene PS3 liegt wieder in ihrer Kiste. Ramona steht jetzt links von ihrem Stand, und der Dackel vom Fahrradflicker bewacht die Werkstatt.',
      enemies: [
        { type: 'ordnungsamt', at: [6, 10], dir: 0, patrol: [[6, 10, 2000], [36, 10, 2000], [36, 18, 2000], [6, 18, 2000]] },
        { type: 'm05-troedler', at: [12, 6], dir: 180, look: [180, 90] },
        { type: 'm05-troedler', at: [20, 14], dir: 0, look: [0, 180, 90] },
        { type: 'ramona', at: [30, 23], dir: 0, look: [0, 90] },
        { type: 'dackel', at: [38, 16], dir: 90, patrol: [[38, 16, 1500], [38, 24, 1500]] },
        { type: 'trinker', at: [8, 24], dir: 0, patrol: [[8, 24, 1000], [26, 25, 1000]] },
        { type: 'hildegard', at: [22, 8], dir: 0, look: [0, 180] },
      ],
    }],
  }],
};

export default [panne, rennen];
