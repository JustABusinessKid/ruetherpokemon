// Weinlese an der Mosel, Missionen 5 bis 8: Weinlese, Federweißer, Kanutour (Rennen auf dem Fluss) und das Finale „Mosel in Flammen“.
// Datenform wie js/quest/kraemer-missions.js; Karten aus dem Baukasten (bau.js).
import { fuehrung } from '../../../quest/schritte.js';
import { plan, GRUND, A, stellen, traeger, meide, rivale, pause } from './bau.js';

// ---------- 5: Weinlese (46×32, Christian und Micha) ----------
// Der Weinberg des Nachbarn: Rebzeilen (senkrechte ~-Reihen, begehbar, blickdicht), dazwischen Gassen mit freier Sicht nach oben und
// unten. Sechs Kisten Trauben müssen zum Bollerwagen (bring). Reife Stöcke sind Objekte (je eine Kiste); wer erwischt wird, gibt die
// Kiste ab, und die Trauben hängen wieder am Stock. Die volle Kiste klappert, wenn man zu lange am Stück rennt.
const STOCK = { art: A('q-rebe'), name: 'Reifer Rebstock', ms: 3500, quiet: true, tall: true, n: 1, gives: 'trauben', done: 'Eine Kiste voll.', say: 'Wir lesen nur. Lesen bildet.' };
const weinKarte = () => {
  const p = plan(46, 32).room(1, 1, 44, 30);
  for (let x = 6; x <= 40; x += 2) p.v('~', x, 5, 13).v('~', x, 17, 26);
  return p
    .block(2, 1, 5, 3)                                                       // Weinbergshäuschen mit Straußwirtschaft
    .put('T', [1, 14], [1, 16], [44, 14], [44, 16], [42, 30], [44, 28], [43, 5], [1, 5], [12, 30], [30, 29], [24, 1], [36, 2])
    .put('~', [9, 28], [10, 28], [20, 29], [21, 29], [34, 28], [42, 21], [42, 22], [3, 20], [3, 21], [12, 15], [31, 15])
    .room(2, 28, 4, 30, 'P')
    .put('r', [10, 7], [18, 11], [26, 6], [34, 10], [38, 12], [8, 21], [16, 24], [24, 19], [12, 19], [38, 18])
    .put('k', [43, 2]).put('p', [6, 2]).put('v', [22, 14]);
};
const weinlese = {
  ...GRUND, id: 'm09-weinlese', name: 'Weinlese', place: 'Weinberg neben dem Campingplatz', theme: 'm09-camp', padArt: A('q-bollerwagen'),
  objective: { type: 'bring', thing: 'trauben', n: 6, label: 'Sechs Kisten Trauben „lesen“', art: A('q-trauben') },
  regie: fuehrung({ schritte: [{
    ziele(st) {
      const voll = stellen(st, 'r').filter(o => !o.count);
      // Am Bollerwagen eine Stelle, an der kein anderer steht: Sonst trifft der Finger ihn statt den Wagen
      const platz = u => st.pads.filter(p => p.x < 5 && !st.units.some(v => v !== u && Math.hypot(v.x - p.x - 0.5, v.y - p.y - 0.5) < 1.4));
      return traeger(st.units).flatMap(u => (u.thing ? platz(u).map(p => ({ x: p.x, y: p.y, wer: u.i, art: A('q-bollerwagen') })) : voll.map(o => ({ ...o, wer: u.i }))));
    },
    fertig: () => false,
    text: (st, z) => (z?.ch ? `Trauben lesen: Stock ${z.y < 15 ? 'oben' : 'unten'} in den Reben` : z ? 'Kiste abliefern: Bollerwagen unten links' : 'Trauben lesen, sechs Kisten'),
  }] }),
  intro: 'Neben dem Campingplatz liegt ein Weinberg, und im September hängt er voll. Christian nennt es Weinlese, Micha nennt es Looten. Der Winzer nennt es anders.',
  hint: 'Tragt sechs Kisten Trauben zum Bollerwagen und haltet sie aus dem Blick von Winzer und Erntehelfern.',
  tipps: [
    { id: 'reben', sagt: 'Durch die Reben kann man gehen, hindurchsehen kann keiner. In den Gassen dazwischen sieht der Winzer weit.', wann: { ab: 2500 } },
    { id: 'kiste', sagt: 'Winzer und Helfer nehmen nur volle Kisten ab. Die Trauben hängen dann wieder am Stock, verloren ist nichts.', wann: { hand: 'trauben' } },
    { id: 'klappern', sagt: 'Mit Kiste zu lange am Stück rennen klappert. Kurz stehen bleiben, dann ist Ruhe.', wann: { getan: 'r', nach: 'kiste' } },
    { id: 'team', sagt: 'Die Spur beginnt bei dem, der als Nächstes dran ist. Unten auf sein Bild tippen wählt ihn aus.', wann: { ab: 9000, wenn: st => st.units.length > 1 } },
    { id: 'schreck', sagt: 'Der Starenschreck knallt und lockt alle an. Danach ist der Rest vom Weinberg frei.', wann: { nah: 'k', r: 7 } },
  ],
  texts: {
    success: 'Sechs Kisten im Bollerwagen. Christian rechnet: Das sind in zehn Jahren 300 Flaschen, plus 70 Prozent, wenn man sie liegen lässt. Micha hat schon zwei Kisten gegessen. Der Winzer zählt abends seine Stöcke und kommt auf einen Fehlbetrag.',
    fail: 'Die Trauben hängen noch. Es gibt Tafelwasser.',
  },
  lines: {
    dackel: { sus: ['*schnüffelt an der Kiste*'], talk: ['WAU! WAU! WAU!', '*verbellt den Bollerwagen*'] },
    stefan: { talk: ['Trauben vom Nachbarn sind Gemeineigentum. Sag ich immer. Aber leise.', 'Ich würd ja mittragen, aber nach Kieser krieg ich die Arme nicht mehr runter.', 'Der Winzer beutet die Reben aus. Ich schreib gerade was dazu.', 'Wartet, ich hol den Kocher. Zu Trauben passt Bulletproof Coffee.'] },
  },
  things: { trauben: { art: A('q-trauben'), label: 'Kiste Trauben', slow: 0.8, clink: { ms: 2600, r: 5, rest: 800 } } },
  legend: {
    r: STOCK,
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    k: { art: A('q-schreck'), name: 'Starenschreck', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 18, text: 'PENG! PENG! STARE!' }, done: 'Die Lunte glimmt.', say: 'Das Ding knallt alle zehn Minuten. Heute halt einmal öfter.' },
    p: { art: 'q-aushang', name: 'Preistafel der Straußwirtschaft', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Riesling, neun Euro die Flasche. In zehn Jahren ist das mehr wert. Oder Essig. Wie alles.' },
    v: { art: A('q-scheuche'), name: 'Vogelscheuche', ms: 2000, quiet: true, done: 'Gegrüßt.', say: 'Steht den ganzen Tag rum und guckt. Wie ich im Lager, nur mit Hut.' },
  },
  layouts: [{
    id: 'weinberg', name: 'Steillage', gate: [5, 28],
    map: weinKarte().rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittag im Weinberg', desc: 'Der Winzer geht den Mittelweg ab und schaut an jeder dritten Gasse hoch und runter. Erntehelfer arbeiten sich durch die Zeilen, der Hund läuft den Ostweg ab, und Stefan sitzt vor der Straußwirtschaft und erklärt jedem, wem die Trauben eigentlich gehören.',
      enemies: [
        { type: 'm09-winzer', at: [7, 15], dir: 90, patrol: [[7, 15, 2500, 90], [17, 15, 2500, 270], [27, 15, 2500, 90], [37, 15, 2500, 270], [27, 15, 2500, 270], [17, 15, 2500, 90]] },
        { type: 'm09-leser', at: [13, 6], dir: 90, patrol: [[13, 6, 3000, 90], [13, 12, 3000, 270]] },
        { type: 'm09-leser', at: [29, 25], dir: 270, patrol: [[29, 25, 3000, 270], [29, 18, 3000, 90]] },
        { type: 'm09-leser', at: [35, 3], dir: 180, patrol: [[35, 3, 3000, 180], [10, 3, 3000, 0]] },
        { type: 'dackel', at: [42, 8], dir: 90, patrol: [[42, 8], [42, 25]], talks: 3000 },
        { type: 'm09-leser', at: [21, 28], dir: 0, look: [0, 270, 180] },
        { type: 'stefan', at: [8, 2], dir: 90, look: [90, 0] },
      ],
    }, {
      id: 'lesefest', name: 'Großer Lesetag', desc: 'Heute liest die ganze Verwandtschaft mit. Der Winzer läuft außen um den Berg herum und steht dann lange am Häuschen, ein Helfer pendelt über den Mittelweg, der Hund hat sich den Bollerwagen-Weg ausgesucht, und Stefan steht am Ostweg Schmiere. Für wen, weiß er selbst nicht.',
      patch: [[43, 2, '.'], [2, 25, 'k']],
      enemies: [
        { type: 'm09-winzer', at: [8, 3], dir: 0, patrol: [[8, 3, 6000, 90], [41, 3, 2500, 90], [41, 28, 2500, 180], [14, 28, 2500, 270], [5, 15, 2500, 0]] },
        { type: 'm09-leser', at: [9, 15], dir: 0, patrol: [[9, 15, 2500, 0], [35, 15, 2500, 180]] },
        { type: 'm09-leser', at: [21, 6], dir: 90, patrol: [[21, 6, 3000, 90], [21, 12, 3000, 270]] },
        { type: 'm09-leser', at: [35, 25], dir: 270, patrol: [[35, 25, 3000, 270], [35, 18, 3000, 90]] },
        { type: 'dackel', at: [14, 30], dir: 0, patrol: [[14, 30], [28, 30], [28, 27], [14, 27]], talks: 3000 },
        { type: 'm09-leser', at: [5, 8], dir: 90, look: [90, 0] },
        { type: 'stefan', at: [43, 20], dir: 180, look: [180, 270, 90] },
      ],
    }],
  }],
};

// ---------- 6: Federweißer (36×24, Christian) ----------
// Das Fass steht frei auf dem Podest, Hildegard sitzt daneben am Ausschank und zählt mit. Jedes Glas braucht ein frisches Glas
// (zwei Quellen), danach schäumt das Fass kurz nach. Zapfen geht im toten Winkel hinter dem Fass oder während Hildegard tratscht.
// Sieht sie Christian mit Glas, ist das Glas weg.
const TRATSCH = { a: 8000, b: 6000 }, HILDE = pause(TRATSCH, 'Hildegard zählt mit, noch', 'Hildegard tratscht: jetzt zapfen!');
const festKarte = () => plan(36, 24)
  .room(1, 1, 34, 22)
  .block(24, 1, 31, 4).block(2, 1, 5, 2).block(8, 14, 11, 15).block(24, 14, 27, 15)       // Kelterhaus, Wagen, zwei Weinstände
  .put('~', [8, 5], [9, 5], [13, 11], [14, 11], [21, 12], [22, 12], [15, 4], [16, 4], [27, 9], [28, 9], [7, 9], [7, 10], [17, 16], [18, 16], [13, 19], [14, 19], [22, 19], [30, 12], [31, 12], [4, 15], [20, 2], [11, 8])
  .put('T', [1, 22], [34, 22], [1, 8], [34, 8], [17, 21], [10, 21], [26, 21], [33, 1], [12, 1])
  .room(2, 19, 4, 21, 'P')
  .put('f', [17, 8]).put('g', [4, 12], [30, 6]).put('z', [31, 19]).put('s', [20, 10]).put('x', [16, 5]);
const federweisser = {
  ...GRUND, id: 'm09-federweisser', name: 'Federweißer', place: 'Weinstand am Campingplatz', theme: 'm09-camp', solo: 'christian',
  meter: { label: 'Hildegard' },
  objective: { type: 'do', label: 'Das Fass leeren', art: A('q-fass') },
  regie: fuehrung({ schritte: [{
    ziele: st => stellen(st, st.units[0].thing === 'glas' ? 'f' : 'g'), fertig: st => stellen(st, 'f')[0].done,
    text(st, z) {
      if (z?.ch !== 'f') return `Frisches Glas: ${z && z.x > 18 ? 'Spülstand am Kelterhaus' : 'Gläserkiste links'}`;
      return z.cdUntil > st.time ? 'Kurz warten: Das Fass schäumt noch' : HILDE.weg(st, 1500) ? 'Jetzt zapfen: Hildegard tratscht' : 'Zapfen: von hinten ans Fass';
    },
  }], mit: { leiste: HILDE.leiste } }),
  intro: 'Am Weinstand ist das erste Fass Federweißer angestochen. Ein Fass lohnt sich nur, wenn man es allein leert, sagt Christian. Hildegard sitzt daneben und zählt mit. Laut.',
  hint: 'Zapf fünf Gläser, jedes in ein frisches. Hildegard darf Christian nicht mit Glas sehen.',
  tipps: [
    { id: 'blick', sagt: 'Hinter dem Fass sieht Hildegard nichts. Und solange sie mit der Nachbarin tratscht, sieht sie gar nichts. Das zeigt die Leiste oben.', wann: { hand: 'glas' } },
    { id: 'weg', sagt: 'Glas weg? Einfach ein neues holen. Was schon gezapft ist, zählt.', wann: { erwischt: 1 } },
    { id: 'schaum', sagt: 'Nach jedem Glas schäumt das Fass kurz nach. Das reicht, um das nächste Glas zu holen.', wann: { getan: 'f' } },
    { id: 'glocke', sagt: 'Die Glocke am Zwiebelkuchenstand unten rechts lockt alle hin, sogar Hildegard.', wann: { erwischt: 3 }, an: [31, 19] },
  ],
  texts: {
    success: 'Das Fass ist leer. Hildegard hat fünf Striche gemacht und sucht den Fehler, denn sie hat nur zwei gesehen. Christian erklärt dem Winzer, dass Federweißer eine Anlageklasse ist: gärt von allein und ist nach drei Tagen weg.',
    fail: 'Im Fass ist noch was drin. Das trinkt jetzt wer anders.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Was hast du da in der Hand?'],
      talk: ['Junge, komm mal her! Hauch mich mal an.', 'Das wievielte ist das? Ich hab mitgezählt.', 'Der Federweißer arbeitet im Bauch weiter. Das weißt du doch von Opa.', 'Setz dich. Iss erst mal ein Stück Zwiebelkuchen.'],
      take: ['Das war dein viertes. Gib her. Jetzt gibt es Schorle.', 'Das Glas nehm ich. Ich zähl nämlich mit.'], help: ['Zeig mal deine Hände. Und jetzt geradeaus gehen.', 'Junge, komm mal her! Hauch mich mal an.'],
      calm: ['Ich sag ja nix. Ich zähl nur.'],
    },
    tante: { sus: ['Ist das nicht der Christian?'], talk: ['Christian! Du hier? Die Hildegard hat gerade von dir erzählt.', 'Trink nicht so viel von dem Zeug. Der Ludwig hat danach drei Tage gelegen.', 'Bist du immer noch bei der Bank? Ach, nicht mehr?'], calm: ['Wo waren wir? Ach ja, die von Parzelle neun.'] },
    stefan: { talk: ['Wein ist Opium fürs Volk. Ich bleib bei Bulletproof Coffee.', 'Das Fass gehört eigentlich allen. Ich hab das mal durchgerechnet. Also fast.', 'Nach Kieser vertrag ich nichts mehr. Zu wenig Körperfett.'] },
    trinker: { sus: ['Hicks. Auch einen?'], talk: ['Der gärt noch! Der ist quasi lebendig!', 'Ich hab dich lieb, Kollege. Dich auch, Fass.', 'Zwiebelkuchen und Federweißer. Morgen bin ich krankgeschrieben.'], calm: ['Wo ist mein Glas?'] },
    'm09-winzer': { talk: ['Das Fass ist für alle gedacht. Für alle.', 'Glas zurück an den Spülstand, bitte.'], take: ['Gläser nur gegen Pfand. Das hier nehm ich.'], help: ['Hände weg vom Zapfhahn. Ich schenke aus.'] },
  },
  things: { glas: { art: A('q-glas'), label: 'Leeres Glas' } },
  legend: {
    f: { art: A('q-fass'), name: 'Fass Federweißer', ms: 3000, quiet: true, tall: true, needs: 'glas', goal: true, n: 5, cd: 5000, done: 'Ein Glas weniger im Fass.', say: 'Plus 70 Prozent Öchsle. Das ist kein Trinken, das ist Wertschöpfung.' },
    g: { art: A('q-glas'), name: 'Frische Gläser', ms: 1200, quiet: true, gives: 'glas', say: 'Ein Glas. Rein rechnerisch das erste.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    z: { art: A('q-glocke'), name: 'Glocke am Zwiebelkuchenstand', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 17, text: 'BIMM BIMM! Frischer Zwiebelkuchen!' }, done: 'Gleich bimmelt es.', say: 'Zwiebelkuchen. Da steht sogar die Hildegard auf.' },
    s: { art: 'q-zettel', name: 'Hildegards Strichliste', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Christian: vier Striche. Alle anderen zusammen: zwei. Das nennt man Marktführerschaft.' },
    x: { art: 'q-aushang', name: 'Schild am Stand', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Flasche nicht verschließen, gärt nach.“ Endlich mal ein Produkt ohne Haltefrist.' },
  },
  layouts: [{
    id: 'weinstand', name: 'Weinstand', gate: [5, 20],
    map: festKarte().rows(),
    variants: [{
      id: 'nachmittag', name: 'Nachmittag am Stand', desc: 'Hildegard sitzt rechts vom Fass am Ausschank, die Nachbarin daneben. Die Weinkönigin geht vor den Ständen auf und ab, Stefan steht mit seinem Kaffee am Stehtisch, und zwei haben schon genug.',
      patch: [[16, 7, '~'], [16, 9, '~']],   // Weinkisten auf der Rückseite vom Fass: Dort sieht Hildegard keinen
      enemies: [
        { type: 'hildegard', at: [20, 8], dir: 180, takt: { ...TRATSCH, dir: 0 }, confiscate: true, talks: 5000 },
        { type: 'tante', at: [22, 8], dir: 180, takt: { ...TRATSCH, dir: 0 }, talks: 5000 },
        { type: 'm09-weinkoenigin', at: [12, 13], dir: 0, patrol: [[12, 13, 2500, 0], [23, 13, 2500, 180]] },
        { type: 'stefan', at: [9, 3], dir: 0, look: [0, 180] },
        { type: 'trinker', at: [6, 17], dir: 0, patrol: [[6, 17, 1500], [21, 18, 1500]] },
        { type: 'trinker', at: [29, 17], dir: 180, patrol: [[29, 17, 1500], [29, 10, 1500]] },
      ],
    }, {
      id: 'abend', name: 'Abend am Stand', desc: 'Hildegard hat sich umgesetzt: Sie sitzt jetzt links vom Fass, weil dort die Lampe hängt. Der Winzer schenkt selbst aus und läuft vor den Weinständen auf und ab, die Weinkönigin macht Fotos am Eingang.',
      patch: [[18, 7, '~'], [18, 9, '~'], [4, 12, '.']],   // Gläser nur rechts am Spülstand: So kommt man von selbst von hinten ans Fass statt durch Hildegard und die Nachbarin
      enemies: [
        { type: 'hildegard', at: [14, 8], dir: 0, takt: { ...TRATSCH, dir: 180 }, confiscate: true, talks: 5000 },
        { type: 'tante', at: [12, 8], dir: 0, takt: { ...TRATSCH, dir: 180 }, talks: 5000 },
        { type: 'm09-winzer', at: [21, 13], dir: 180, always: false, patrol: [[21, 13, 5000, 180], [28, 12, 4000, 180]] },
        { type: 'm09-weinkoenigin', at: [6, 17], dir: 0, patrol: [[6, 17, 3000, 0], [16, 20, 3000, 0]] },
        { type: 'stefan', at: [29, 13], dir: 180, look: [180, 270, 90] },
        { type: 'trinker', at: [20, 17], dir: 0, patrol: [[20, 17, 1500], [31, 16, 1500]] },
        { type: 'trinker', at: [7, 6], dir: 0, patrol: [[7, 6, 1500], [7, 12, 1500]] },
      ],
    }],
  }],
};

// ---------- 7: Kanutour (84×26, ein oder zwei Rüther) ----------
// Rennen auf der Mosel: Kanu als Fahrzeug auf dem Wasser, fünf Bojen und das Ziel. Der Gegner im anderen Kanu paddelt geradewegs
// zum Ziel (Wettläufer); ist er zuerst da, ist das Rennen verloren. Inseln geben zwei Fahrrinnen, Angler und das Ausflugsschiff halten
// auf, Strudel halten fest (Zone im Takt). Gleiche Karte, gleicher Seed, zählbare Bojen: taugt auch für ein Rennen zweier Spieler.
const flussKarte = () => plan(84, 26)
  .room(1, 1, 82, 24, 'T').room(1, 3, 82, 22, 'W')                           // Ufer (Hecken) und Fluss
  .room(14, 9, 19, 15, 'T').room(30, 3, 33, 11, 'T').room(42, 13, 47, 22, 'T').room(56, 8, 61, 16, 'T').room(70, 3, 72, 9, 'T').room(70, 16, 72, 22, 'T')   // Inseln und Landzungen
  .put('.', [24, 3], [51, 22], [66, 3], [9, 22], [78, 22])                    // Stege der Angler
  .put('~', [10, 3], [11, 3], [10, 4], [26, 21], [27, 21], [27, 22], [36, 12], [37, 12], [49, 4], [50, 4], [64, 21], [65, 21], [65, 22], [75, 5], [76, 5], [22, 12], [53, 17])
  .room(2, 11, 4, 13, 'P')
  .put('b', [16, 19], [36, 5], [45, 6], [59, 19], [71, 12]).put('z', [81, 12])
  .put('s', [23, 18], [52, 9], [66, 14]).put('f', [8, 19]).put('w', [39, 20]);
const kanu = {
  ...GRUND, id: 'm09-kanu', name: 'Kanutour', place: 'Auf der Mosel', theme: 'm09-fluss', padArt: A('q-steg'),
  race: { from: '2027-09-22', to: '2027-09-30' }, // Zusammenführung: Quest-Rennen zweier Spieler laut Plan (js/lobby.js raceExtra), Termin der Mission bis Monatsende
  vehicle: { art: A('q-kanu'), water: true, speed: 1.4, size: 48 },
  objective: { type: 'do', label: 'Alle Bojen und das Ziel anfahren', art: A('q-boje') },
  ohneUhr: 'Rennen', meter: { label: 'Stefan' },
  regie: meide(fuehrung({
    schritte: [{
      // flussabwärts, eine Boje nach der anderen, zuletzt das Ziel; gezeigt wird das Kanu, das am nächsten dran ist
      ziele: st => [stellen(st, 'b').filter(o => !o.done).sort((p, q) => p.x - q.x)[0] || stellen(st, 'z')[0]],
      fertig: () => false,
      text: (st, z) => (z?.ch === 'z' ? 'Alle Bojen dran: ab ins Ziel, ganz rechts' : `Boje anschlagen: ${z ? stellen(st, 'b').filter(o => o.x <= z.x).length : 5}. von 5, ${z?.y > 12 ? 'unten' : 'oben'}`),
    }],
    mit: rivale(['m09-kanu-stefan', 'm09-kanute'], 'Start der anderen in', t => (t === 'm09-kanute' ? 'Dauercamper im Ziel in' : 'Stefan im Ziel in')),
  }), 's', { rand: 0.5 }),
  intro: 'Kanurennen vom Steg bis zur Zielboje, unterwegs muss man fünf Bojen anschlagen. Stefan schlägt keine an, weil Regeln ein Machtinstrument sind, und paddelt einfach geradeaus.',
  hint: 'Schlag alle fünf Bojen an und sei vor Stefan im Ziel. Die Leiste oben zeigt, wie lange er noch braucht.',
  tipps: [
    { id: 'vorsprung', sagt: 'Stefan trinkt erst seinen Kaffee aus. Bis dahin ist jede Boje geschenkt.', wann: { ab: 1000 } },
    { id: 'angler', sagt: 'Wer Anglern oder dem Ausflugsschiff vor die Nase paddelt, wird aufgehalten. Stefan übrigens auch.', wann: { gegner: ['m09-angler', 'm09-dampfer'], r: 7 } },
    { id: 'strudel', sagt: 'Strudel halten fest, solange sie drehen. Außen herum geht es schneller.', wann: { nah: 's', r: 6 } },
    { id: 'zweit', sagt: 'Zu zweit könnt ihr euch die Bojen teilen: einen antippen, dann seine Boje.', wann: { ab: 5000, wenn: st => st.units.length > 1 } },
  ],
  texts: {
    success: 'Erster an der Zielboje, alle Bojen angeschlagen. Stefan kommt nach und erklärt, er sei moralischer Sieger, weil er keine Boje geschlagen habe. Dann fragt er, ob jemand sein Kanu zurückpaddelt. Er sei zu breit geworden.',
    fail: 'Das Kanu treibt quer. Die Mosel gewinnt.',
    race: 'Stefan ist zuerst an der Zielboje. „Ohne Bojen geht es schneller. Das ist kein Schummeln, das ist Systemkritik.“',
  },
  legend: {
    b: { art: A('q-boje'), name: 'Wendeboje', ms: 700, quiet: true, goal: true, done: 'Angeschlagen!' },
    z: { art: A('q-ziel'), name: 'Zielboje', ms: 500, quiet: true, goal: true, done: 'Im Ziel!' },
    s: { art: A('q-strudel'), name: 'Strudel', n: 0, zone: { r: 1.7, a: 3500, b: 3000, hold: 2500, cd: 5000, text: 'Strudel!', color: '#bfe3f5' } },
    // Fundstücke (zählen nicht zum Ziel)
    f: { art: A('q-flaschenpost'), name: 'Flaschenpost', ms: 1500, quiet: true, done: 'Entkorkt.', say: '„Hilfe, ich bin auf einem Campingplatz. Hier muss man duschen.“ Kein Absender.' },
    w: { art: A('q-werbeboje'), name: 'Boje mit Werbung', ms: 1500, quiet: true, done: 'Gelesen.', say: '„Der Investment-Code: jetzt auch flussabwärts.“ Der Mann wirbt wirklich überall.' },
  },
  layouts: [{
    id: 'mosel', name: 'Flussabwärts', gate: [5, 12],
    map: flussKarte().rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittagsrennen', desc: 'Stefan legt ab, sobald sein Kaffee leer ist. Drei Angler sitzen an ihren Stegen, das Ausflugsschiff kreuzt hinter der ersten Landzunge, und an der großen Insel wohnt ein Schwan.',
      enemies: [
        { type: 'm09-kanu-stefan', at: [3, 16], dir: 0, to: [79, 12], start: 35_000 },
        { type: 'm09-angler', at: [24, 3], dir: 90, look: [90, 45, 135] },
        { type: 'm09-angler', at: [51, 22], dir: 270, look: [270, 225, 315] },
        { type: 'm09-angler', at: [66, 3], dir: 90, look: [90, 135, 45] },
        { type: 'm09-dampfer', at: [36, 16], dir: 0, patrol: [[36, 16, 2000, 270], [40, 8, 2000, 0], [53, 8, 2000, 90], [40, 8, 2000, 180]] },
        { type: 'm09-schwan', at: [55, 6], dir: 0, patrol: [[55, 6, 1500], [62, 6, 1500], [62, 18, 1500], [55, 18, 1500]] },
      ],
    }, {
      id: 'regatta', name: 'Regatta der Dauercamper', desc: 'Heute paddelt auch der Dauercamper von Parzelle 12 mit, und der kennt den Fluss seit 1987. Das Ausflugsschiff fährt die untere Rinne, der Schwan hat die Engstelle am Ende besetzt.',
      enemies: [
        { type: 'm09-kanu-stefan', at: [3, 16], dir: 0, to: [79, 12], start: 35_000 },
        { type: 'm09-kanute', at: [3, 8], dir: 0, to: [79, 13], start: 34_000 },
        { type: 'm09-angler', at: [24, 3], dir: 90, look: [90, 45, 135] },
        { type: 'm09-angler', at: [9, 22], dir: 270, look: [270, 315] },
        { type: 'm09-angler', at: [78, 22], dir: 270, look: [270, 225] },
        { type: 'm09-dampfer', at: [24, 19], dir: 0, patrol: [[24, 19, 2000, 0], [39, 17, 2000, 270], [24, 19, 2000, 180]] },
        { type: 'm09-schwan', at: [68, 11], dir: 0, patrol: [[68, 11, 1500], [74, 11, 1500], [74, 14, 1500], [68, 14, 1500]] },
      ],
    }],
  }],
};

// ---------- 8: Finale „Mosel in Flammen“ (56×36, bis zu drei Rüther) ----------
// Die Feuerwerker haben den Wohnwagen am Ufer zur Abschussrampe erklärt. Oben läuft der Countdown zum Feuerwerk (Ofen-Uhr); die
// Sicherung am Zündpult auf dem Ponton bringt Zeit zurück. Der Wohnwagen kommt frei, wenn beide Stützen oben sind, das Stromkabel
// gezogen, das Vorzelt abgebaut und das Auto angekuppelt ist (dafür den Autoschlüssel suchen). Ein Feuerwerker kurbelt die Stützen
// wieder herunter, sobald er daran vorbeikommt (Zurücksetzer).
const uferKarte = () => plan(56, 36)
  .room(1, 1, 54, 34)
  .room(1, 30, 54, 34, 'W').room(24, 30, 31, 31)                             // die Mosel, der Ponton der Feuerwerker
  .block(26, 26, 29, 27)                                                      // der Wohnwagen
  .block(8, 5, 11, 6).block(16, 5, 19, 6).block(24, 5, 27, 6).block(32, 5, 35, 6).block(40, 2, 47, 4)   // Weinstände und Bühne
  .h('T', 22, 1, 12).h('T', 22, 16, 22).h('T', 22, 33, 40).h('T', 22, 44, 54)  // Hecke vor dem Sperrbereich am Ufer
  .v('T', 48, 8, 20, 4)
  .put('~', [10, 9], [11, 9], [18, 10], [19, 10], [26, 9], [27, 9], [34, 10], [35, 10], [14, 12], [22, 13], [30, 12], [38, 13], [42, 8], [43, 8],
    [3, 13], [4, 13], [8, 16], [9, 16], [3, 19], [13, 18], [14, 18], [20, 17], [36, 17], [37, 17], [44, 16], [50, 9], [52, 19], [53, 19], [50, 20],
    [4, 25], [5, 25], [12, 27], [13, 27], [18, 24], [20, 28], [36, 24], [38, 27], [39, 27], [45, 25], [46, 25], [50, 27])
  .put('T', [1, 1], [54, 1], [6, 2], [30, 2], [38, 20], [29, 19], [1, 29], [54, 29], [16, 28], [42, 28])
  .room(50, 13, 52, 15, 'P')
  .put('k', [25, 27], [30, 27]).put('x', [27, 25]).put('e', [32, 26]).put('v', [28, 28]).put('u', [28, 31])
  .put('s', [5, 14], [15, 19], [23, 15], [40, 18], [47, 24]).put('q', [14, 27]).put('h', [44, 5]).put('f', [5, 17]).put('c', [6, 13]);
const STUETZE = { art: A('q-stuetze'), name: 'Kurbelstütze', ms: 4000, quiet: true, goal: true, done: 'Stütze oben!', say: 'Hoch damit. Auf Stützen fährt keiner weg.' };
const flammen = {
  ...GRUND, id: 'm09-flammen', name: 'Mosel in Flammen', place: 'Moselufer am Campingplatz', theme: 'm09-abend', padArt: 'q-auto',
  oven: { ms: 240_000, add: 30_000, did: 'Sicherung raus! Die suchen jetzt den Fehler.', labels: ['Feuerwerk: Aufbau', 'Feuerwerk: Soundcheck', 'Feuerwerk: Countdown läuft', 'Feuerwerk: ZÜNDUNG!'] },
  objective: { type: 'do', label: 'Den Wohnwagen vom Ufer holen', art: A('q-wohnwagen') },
  regie: fuehrung({ schritte: [{
    ziele(st) {
      const auf = ch => stellen(st, ch).filter(o => !o.done), da = st.units.some(u => u.thing === 'schluessel'), knapp = st.oven.until - st.time < 70_000;
      const u = stellen(st, 'u').filter(o => o.cdUntil <= st.time), kisten = stellen(st, 's').filter(o => !o.open), rest = [...auf('e'), ...auf('v')];
      const l = knapp && u.length ? u : auf('x').length ? (da ? auf('x') : kisten) : rest.length ? rest : auf('k');
      return l;
    },
    fertig: () => false,
    text: (st, z) => ({
      u: 'Zeit holen: Sicherung auf dem Ponton', s: 'Autoschlüssel suchen: Kisten auf dem Platz', x: 'Auto ankuppeln: oben am Wohnwagen', e: 'Stromkabel ziehen: rechts am Wohnwagen',
      v: 'Vorzelt abbauen: unten am Wohnwagen', k: `Stütze hochkurbeln: ${z?.x > 27 ? 'rechts' : 'links'} am Wohnwagen`,
    }[z?.ch] || 'Zum Wohnwagen am Ufer'),
  }] }),
  intro: 'Letzter Abend, um zehn brennt die Mosel. Der Wohnwagen steht direkt am Ufer, und die Feuerwerker finden, er steht ideal: flaches Dach, freie Bahn, Rampe drei. Er muss weg, bevor gezündet wird.',
  hint: 'Such den Autoschlüssel und mach den Wohnwagen los, bevor der Countdown oben abläuft.',
  tipps: [
    { id: 'schluessel', sagt: 'Der Schlüssel liegt in einer der Kisten auf dem Platz. Leer? Dann die nächste, die Spur führt hin.', wann: { ab: 2500 } },
    { id: 'sicherung', sagt: 'Der Countdown läuft! Wer am Zündpult auf dem Ponton die Sicherung zieht, bekommt eine halbe Minute dazu.', wann: { wenn: st => st.oven.until - st.time < 80_000 }, an: [28, 31] },
    { id: 'stuetzen', sagt: 'Ein Feuerwerker kurbelt Stützen wieder herunter, wenn er vorbeikommt. Darum kommen sie zuletzt.', wann: { wenn: st => 'xev'.split('').every(c => stellen(st, c).every(o => o.done)) } },
    { id: 'froesche', sagt: 'Die Kiste mit den Knallfröschen lockt die Feuerwerker vom Wohnwagen weg.', wann: { gegner: 'm09-feuerwerker', r: 6 } },
    { id: 'team', sagt: 'Die Spur beginnt bei dem, der als Nächstes dran ist. Unten auf sein Bild tippen wählt ihn aus.', wann: { ab: 9000, wenn: st => st.units.length > 1 } },
  ],
  texts: {
    success: 'Der Wohnwagen rollt vom Ufer, mit vier Raketenbatterien auf dem Dach, die keiner mehr heruntergenommen hat. Um zehn brennt die Mosel. Um zehn nach zehn stellt die Familie fest, dass sie jetzt ein eigenes Feuerwerk besitzt. Christian will es halten, bis es mehr wert ist.',
    fail: 'Der Wohnwagen bleibt Rampe drei.',
    burnt: 'Zehn Uhr. Die Mosel brennt, und vom Dach des Wohnwagens steigen vierhundert Schuss in den Himmel. Schön sieht es aus. Die Dachluke war offen.',
  },
  lines: {
    stefan: { talk: ['Feuerwerk ist verbranntes Volksvermögen. Wörtlich.', 'Setz dich, ich hab Bulletproof Coffee auf dem Kocher.', 'Weißt du noch, damals hier? Da gab es kein Feuerwerk. Da gab es dich und mich und kein Wasser.', 'Ich würd ja helfen, aber nach Kieser pass ich unter keinen Wohnwagen.'] },
    trinker: { sus: ['Hicks. Geht es schon los?'], talk: ['Wann knallt es denn? Ich warte seit dem dritten Glas.', 'Ich hab dich lieb, Kollege. Und den Wohnwagen da auch.', 'Früher war mehr Feuerwerk. Und mehr Wein.'], calm: ['Wo ist mein Glas?'] },
    camper: { talk: ['Der Wohnwagen da unten? Der steht im Sperrbereich. Selber schuld.', 'Von hier sieht man am besten. Ich sitz hier seit vier.'] },
  },
  things: { schluessel: { art: 'q-key', label: 'Autoschlüssel' } },
  legend: {
    k: STUETZE,
    e: { art: 'q-kabel', name: 'Stromkabel am Verteiler', ms: 2500, quiet: true, goal: true, done: 'Kabel gezogen!', say: 'Ohne Strom keine Zündung über unseren Anschluss. Und der Kühlschrank ist auch aus.' },
    v: { art: A('q-vorzelt'), name: 'Vorzelt', ms: 5000, quiet: true, goal: true, done: 'Vorzelt abgebaut!', say: 'Zwölf Heringe. Elf davon krumm, seit dem Einparken.' },
    x: { art: A('q-wohnwagen'), name: 'Anhängerkupplung', ms: 5000, quiet: true, needs: 'schluessel', goal: true, done: 'Angekuppelt!', say: 'Klack. Das Geräusch von Freiheit.' },
    s: { art: 'q-kiste', name: 'Kiste', kind: 'search', hits: 2, traps: 1, ms: 2500, quiet: true, gives: 'schluessel', done: 'Der Autoschlüssel!', empty: 'Nur Zeltheringe.', trap: 'Die Kühlbox kippt. Alles voller Eiswürfel.', trapMs: 5000, say: 'Wer legt den Schlüssel in die Kiste mit den Heringen? Wir. Jedes Jahr.' },
    u: { art: A('q-zuendpult'), name: 'Sicherung am Zündpult', ms: 4000, quiet: true, oven: true, n: 99, cd: 40_000, done: 'Klick.', say: 'Eine Sicherung raus, zwanzig Leute suchen. Wie bei der Deutschen Bank.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    q: { art: 'q-boeller', name: 'Kiste Knallfrösche', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'PENG! PENG! Fehlzündung!' }, done: 'Die Lunte brennt.', say: 'Fehlzündung an Rampe zwei. Da müssen die alle hin.' },
    h: { art: 'q-aushang', name: 'Programm an der Bühne', ms: 2000, quiet: true, done: 'Gelesen.', say: '22 Uhr: „Mosel in Flammen“. Von „Wohnwagen in Flammen“ steht da nichts. Noch nicht.' },
    f: { art: 'q-zettel', name: 'Stefans Flugblatt', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Feuerwerk ist verbranntes Volksvermögen.“ Darunter, kleiner: „Bulletproof Coffee, 2 Euro.“' },
    c: { art: A('q-kocher'), name: 'Stefans Campingkocher', ms: 2000, quiet: true, done: 'Gewärmt.', say: 'Der Kocher läuft seit dem ersten September. Das ist kein Kaffee mehr, das ist ein Zustand.' },
  },
  layouts: [{
    id: 'ufer', name: 'Weinfest und Ufer', gate: [49, 14],
    map: uferKarte().rows(),
    variants: [{
      id: 'aufbau', name: 'Aufbau', desc: 'Die Feuerwerker bauen noch auf: Einer bewacht den Uferweg, einer pendelt zwischen Ponton und Rampe und prüft die Stützen, einer läuft das Ufer ab. Oben auf dem Weinfest ist die Stimmung besser als die Sicht.',
      enemies: [
        { type: 'm09-feuerwerker', at: [21, 26], dir: 180, look: [180, 270] },
        { type: 'm09-feuerwerker', at: [27, 31], dir: 270, resets: 'k', resetMax: 2, patrol: [[27, 31, 9000, 90], [24, 28, 2500, 0], [31, 28, 2500, 180]] },
        { type: 'm09-feuerwerker', at: [6, 24], dir: 0, patrol: [[6, 24, 3000, 0], [48, 24, 3000, 180]] },
        { type: 'm09-weinkoenigin', at: [9, 8], dir: 0, patrol: [[9, 8, 2500, 0], [36, 8, 2500, 180]] },
        { type: 'stefan', at: [7, 14], dir: 0, look: [0, 90, 270] },
        { type: 'trinker', at: [14, 14], dir: 0, patrol: [[14, 14, 1500], [30, 15, 1500]] },
        { type: 'trinker', at: [40, 11], dir: 180, patrol: [[40, 11, 1500], [22, 11, 1500]] },
        { type: 'camper', at: [20, 19], dir: 90, look: [90, 0, 180], talks: 4000 },
        { type: 'camper', at: [46, 12], dir: 180, look: [180, 270], talks: 4000 },
        { type: 'dackel', at: [10, 20], dir: 0, patrol: [[10, 20], [26, 20], [26, 17], [10, 17]], talks: 3000 },
      ],
    }, {
      id: 'countdown', name: 'Kurz vor zehn', desc: 'Der Countdown ist kürzer, die Feuerwerker sind nervös und einer mehr. Die Knallfrösche stehen heute am Parkplatz. Auf dem Weinfest singen sie schon.',
      over: { oven: { ms: 200_000, add: 30_000, did: 'Sicherung raus! Die suchen jetzt den Fehler.', labels: ['Feuerwerk: Soundcheck', 'Feuerwerk: letzte Durchsage', 'Feuerwerk: Countdown läuft', 'Feuerwerk: ZÜNDUNG!'] } },
      patch: [[14, 27, '.'], [42, 26, 'q']],
      enemies: [
        { type: 'm09-feuerwerker', at: [21, 26], dir: 180, look: [180, 270] },
        { type: 'm09-feuerwerker', at: [27, 31], dir: 270, resets: 'k', resetMax: 2, patrol: [[27, 31, 8000, 90], [31, 28, 2500, 180], [24, 28, 2500, 0]] },
        { type: 'm09-feuerwerker', at: [48, 24], dir: 180, patrol: [[48, 24, 3000, 180], [34, 24, 3000, 0]] },
        { type: 'm09-feuerwerker', at: [4, 27], dir: 0, patrol: [[4, 27, 3000, 0], [21, 25, 3000, 180]] },
        { type: 'm09-weinkoenigin', at: [36, 8], dir: 180, patrol: [[36, 8, 2500, 180], [9, 8, 2500, 0]] },
        { type: 'stefan', at: [7, 14], dir: 0, look: [0, 90, 270] },
        { type: 'trinker', at: [14, 14], dir: 0, patrol: [[14, 14, 1500], [30, 15, 1500]] },
        { type: 'trinker', at: [44, 11], dir: 180, patrol: [[44, 11, 1500], [44, 19, 1500]] },
        { type: 'camper', at: [20, 19], dir: 90, look: [90, 0, 180], talks: 4000 },
        { type: 'dackel', at: [30, 20], dir: 0, patrol: [[30, 20], [36, 20], [36, 15], [30, 15]], talks: 3000 },
      ],
    }],
  }],
};

export const WEIN = [weinlese, federweisser, kanu, flammen];
