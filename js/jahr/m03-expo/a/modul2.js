// Rabino Expo, Modul 2 (ab 8.3.2027): der Dropshipping-Guru. Missionen „Das Lager in Zypern“ und „Paketflut“.
import { plan, BASIS, A, obj, offen, traegt, tragen, hinterher, wo } from './karte.js';
import { fuehrung } from '../../../quest/schritte.js';

// ---------- Das Lager in Zypern (44×28, Micha) ----------
// Drei Paletten mit gefälschten PS3 bekommen das ehrliche Etikett. Alle drei müssen gleichzeitig kleben: Ramona kauft sich mit Unlimited
// Credits durch die Halle, und was sie gekauft hat, wird neu aufgefüllt (Zurücksetzer). Ihre Runde führt an jeder Palette vorbei.
const zypern = {
  ...BASIS, id: 'm03-zypern', name: 'Das Lager in Zypern', place: 'Limassol, Halle 7', theme: 'm03-lager', solo: 'micha', finish: 'goal',
  takt: { a: 15000, b: 6000, at: [22, 14], label: 'Unboxing-Video' },
  objective: { type: 'do', label: 'Drei Paletten ehrlich etikettieren', art: A('q-etikett') },
  regie: fuehrung({ schritte: [
    { text: 'Etiketten drucken: Packstation, Mitte', ziele: st => offen(st, 'e'), fertig: st => traegt(st, 'etikett') },
    { fertig: st => !offen(st, 'p').length, ziele: st => hinterher(st, 'ramona', offen(st, 'p')), text: (st, z) => (z ? `Etikett aufkleben: Palette ${wo(st, z)}` : 'Kurz warten: Ramona steht noch davor') },
  ] }),
  labels: [[22.5, 10.6, 'Packstation'], [5, 1.4, 'Rampe 2']],
  intro: 'Modul 2: „Verkaufen ohne Lager“. Das Lager steht in Zypern und ist voll: drei Paletten „PolyStation 3, Original“. Micha kennt jede PS3 persönlich, und das sind keine.',
  hint: 'Druck die Etiketten „Attrappe“ und kleb sie auf alle drei Paletten, immer hinter Ramona her.',
  tipps: [
    { id: 'runde', sagt: 'Was Ramona kauft, wird neu aufgefüllt, ohne Etikett. Sie läuft immer dieselbe Runde: kleben, wo sie gerade war.', wann: { getan: 'e' } },
    { id: 'gekauft', sagt: 'Ramona hat eine beklebte Palette gekauft. Die neue braucht wieder ein Etikett.', wann: { wenn: st => st.enemies.some(e => e.resetN > 0) } },
    { id: 'durchsage', sagt: 'Die Durchsage lockt Ramona und alle in Hörweite zur Rampe.', wann: { nah: 'd' } },
    { id: 'video', sagt: 'Unboxing-Video: Die Lagerarbeiter halten die Kamera und sehen nichts.', wann: { wenn: st => st.taktB, nach: 'runde' }, variante: 'einkauf' },
  ],
  texts: {
    success: 'Drei Paletten, drei ehrliche Etiketten: „Attrappe, ohne Laufwerk, zwei Controller aufgemalt“. Der Zoll liest mit. Ramona kauft trotzdem alle drei. „Das ist noch gut. Das ist nur gefälscht.“',
    fail: 'Die Paletten gehen als Original raus. Lieferzeit sechs bis acht Wochen.',
  },
  lines: {
    ramona: { sus: ['Micha? Kaufst du auch ein?'], talk: ['Die nehm ich. Und die. Und die ganze Palette.', 'Unlimited Credits! Was kostet eigentlich die Halle?', 'Das ist noch gut. Das ist nur gefälscht.', 'Micha, halt mal die Tüten. Alle.'], reset: ['Gekauft! Mit Unlimited Credits.', 'Neues Etikett? Dann kauf ich die gleich noch mal.'], calm: ['Dann eben nicht. Ich kauf weiter.'] },
  },
  things: { etikett: { art: A('q-etikett'), label: 'Rolle Etiketten' } },
  legend: {
    e: { art: A('q-drucker'), name: 'Etikettendrucker', ms: 2500, quiet: true, gives: 'etikett', done: 'Eine ganze Rolle.', say: '„Attrappe, ohne Laufwerk.“ Schriftgröße 72.' },
    p: { art: A('q-palette'), name: 'Palette „PolyStation 3“', ms: 4000, quiet: true, needs: 'etikett', keep: true, goal: true, done: 'Ehrlich beklebt!', say: 'Ich hab vierzehn echte. Die hier hat nicht mal einen Lüfter.' },
    // Ablenkung und Fundstücke
    d: { art: A('q-knopf'), name: 'Durchsage an der Rampe', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'DURCHSAGE: SALE AN RAMPE 2!' }, done: 'Gleich knackt der Lautsprecher.', say: 'Sale an Rampe 2. Das hört sie durch drei Wände.' },
    l: { art: 'q-zettel', name: 'Lieferschein', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Absender: Shenzhen. Empfänger: „Dubai“, durchgestrichen. Limassol.' },
    x: { art: 'q-kiste', name: 'Offener Karton', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Ein Ziegelstein und ein Controller ohne Kabel. Immerhin ehrlich schwer.' },
  },
  layouts: [{
    id: 'halle', name: 'Halle 7', gate: [6, 24],
    map: plan(44, 28)
      .room(1, 1, 42, 26)
      .block(8, 5, 9, 11).block(15, 5, 16, 11).block(27, 5, 28, 11).block(34, 5, 35, 11)       // Regalzeilen oben
      .block(8, 17, 9, 22).block(15, 17, 16, 22).block(27, 17, 28, 22).block(34, 17, 35, 22)   // Regalzeilen unten
      .h('T', 3, 19, 25).v('T', 40, 6, 20)                                                     // Förderbänder
      .room(2, 23, 4, 25, 'P')
      .put('e', [22, 12]).put('p', [12, 7], [31, 20], [38, 4])
      .put('d', [2, 2]).put('l', [41, 24]).put('x', [20, 24])
      .put('~', [21, 15], [22, 15], [23, 15], [4, 8], [5, 8], [12, 13], [13, 13], [19, 8], [24, 8], [31, 8], [32, 8], [11, 19], [12, 20], [20, 19], [23, 20], [31, 14], [32, 14], [38, 14], [38, 23], [37, 23],
        [5, 15], [4, 19], [18, 2], [26, 2], [33, 2], [11, 25], [12, 25], [25, 25], [26, 25], [33, 25], [18, 13], [26, 13], [3, 12], [38, 9], [12, 3])
      .rows(),
    variants: [{
      id: 'einkauf', name: 'Großeinkauf', desc: 'Ramona zieht mit Unlimited Credits ihre Runde von Palette zu Palette. Der Dropshipping-Guru dreht an der Packstation ein Unboxing-Video, drei Lagerarbeiter scannen in den Gängen.',
      enemies: [
        { type: 'ramona', at: [12, 8], dir: 270, resets: 'p', patrol: [[12, 8, 7000, 270], [22, 16, 1000], [31, 19, 7000, 90], [38, 13, 1000], [38, 5, 7000, 270], [22, 2, 1000]] },
        { type: 'm03-drop-guru', at: [24, 13], dir: 180, look: [180, 90, 270] },
        { type: 'm03-lagerist', at: [5, 3], dir: 0, takt: true, patrol: [[5, 3, 2500], [16, 3, 2500]] },
        { type: 'm03-lagerist', at: [20, 21], dir: 90, takt: true, patrol: [[20, 21, 3000], [20, 17, 1000], [24, 17, 3000], [24, 22, 1000]] },
        { type: 'm03-lagerist', at: [31, 24], dir: 0, takt: true, patrol: [[31, 24, 2500], [41, 22, 2500]] },
        { type: 'm03-lagerist', at: [31, 4], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'inventur', name: 'Inventur', desc: 'Der Guru zählt nach, was er angeblich nicht lagert. Die Paletten stehen heute anders, Ramona kauft in umgekehrter Richtung, und an jeder Regalzeile steht jemand mit Scanner.',
      over: { takt: null },
      patch: [[12, 7, '.'], [5, 5, 'p'], [31, 20, '.'], [19, 21, 'p']],
      enemies: [
        { type: 'ramona', at: [38, 5], dir: 270, resets: 'p', patrol: [[38, 5, 7000, 270], [22, 16, 4000], [19, 20, 7000, 90], [6, 14, 2000], [5, 6, 7000, 270], [22, 2, 4000]] },
        { type: 'm03-drop-guru', at: [30, 14], dir: 0, patrol: [[30, 14, 6000, 90], [25, 14, 6000, 90]] },
        { type: 'm03-lagerist', at: [12, 10], dir: 270, look: [270, 315] },
        { type: 'm03-lagerist', at: [24, 20], dir: 0, look: [0, 45] },
        { type: 'm03-lagerist', at: [31, 9], dir: 270, look: [270, 225] },
        { type: 'm03-lagerist', at: [10, 24], dir: 0, patrol: [[10, 24, 2500], [36, 24, 2500]] },
        { type: 'm03-lagerist', at: [30, 2], dir: 180, patrol: [[30, 2, 2500], [20, 2, 2500]] },
      ],
    }],
  }],
};

// ---------- Paketflut (44×28, Ramona) ----------
// Fünf Retouren aus dem Kofferraum zurück in fünf Regalfächer. Die Kontrolleure (confiscate: Rampe, oberer Gang, Pausenraum) nehmen
// das Paket wieder ab („Rückgabe ausgeschlossen“), dann liegt es wieder am Auto; die übrigen Lagerarbeiter halten nur auf. Am Rolltor piept die Lichtschranke im Takt, wenn sich jemand bewegt; Haupttor und Seitentür sind frei.
const paketflut = {
  ...BASIS, id: 'm03-paketflut', name: 'Paketflut', place: 'Limassol, Laderampe', theme: 'm03-lager', solo: 'ramona', finish: 'goal', padArt: 'q-auto',
  objective: { type: 'do', label: 'Fünf Retouren ins Regal schmuggeln', art: 'q-paket' },
  regie: fuehrung({ schritte: [{
    fertig: st => !offen(st, 'r').length, ziele: st => tragen(st, 'paket', obj(st, 'b'), offen(st, 'r')),
    text: (st, z) => (z?.ch === 'r' ? `Ins leere Fach stellen: ${wo(st, z)}` : 'Paket holen: Kofferraum, unten links'),
  }] }),
  labels: [[9.5, 21.6, 'Haupttor'], [23.5, 21.6, 'Rolltor'], [39.5, 21.6, 'Seitentür'], [38.5, 14.4, 'Pausenraum']],
  intro: 'Ramona hat bestellt. Nach acht Wochen kamen fünf Pakete, und in keinem war, was auf dem Bild war. Rückgabe ausgeschlossen, also bringt sie alles persönlich zurück.',
  hint: 'Trag die fünf Pakete einzeln vom Auto in die fünf leeren Fächer. Das ist dann halt so.',
  tipps: [
    { id: 'schranke', sagt: 'Lichtschranke: Leuchtet der Kreis, piept sie bei jeder Bewegung. Stehen bleiben, bis er ausgeht, oder durchs Haupttor.', wann: { nah: 's', r: 6 } },
    { id: 'kontrolle', sagt: 'Kontrolleure nehmen dir das Paket ab. Dann liegt es wieder am Auto.', wann: { hand: 'paket' } },
    { id: 'glocke', sagt: 'Die Schichtglocke lockt alle in Hörweite in den Pausenraum.', wann: { nah: 'g', r: 6 } },
  ],
  texts: {
    success: 'Fünf Fächer, fünf Retouren, sauber einsortiert. Im System steht: Bestand plus fünf, Herkunft unbekannt. Ramona klebt an jedes ein Schild. „Alles muss rein.“',
    fail: 'Die Pakete liegen wieder im Kofferraum. Rückgabe ausgeschlossen.',
  },
  things: { paket: { art: 'q-paket', label: 'Retoure' } },
  legend: {
    b: { art: A('q-paketberg'), name: 'Ramonas Retouren', ms: 1500, quiet: true, gives: 'paket', done: 'Ein Paket.', say: 'Bestellt: Heißluftfritteuse. Geliefert: ein Foto von einer.' },
    r: { art: A('q-fach'), name: 'Leeres Regalfach', ms: 3500, quiet: true, needs: 'paket', goal: true, done: 'Zurückgegeben!', say: 'Steht im Regal, also gilt es. Feierabend für das Paket.' },
    s: { art: 'q-router', name: 'Lichtschranke am Rolltor', n: 0, zone: { r: 2.6, a: 5000, b: 4000, noise: 9, moving: true, text: 'PIEP! PIEP!' } },
    // Ablenkung und Fundstücke
    g: { art: A('q-knopf'), name: 'Schichtglocke', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'RRRING! PAUSE!' }, done: 'Gleich schrillt es.', say: 'Pause! Bei mir heißt das Feierabend.' },
    z: { art: 'q-zettel', name: 'Retourenschein', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Grund der Rückgabe: „Ist nie angekommen.“ Hab ich trotzdem angekreuzt.' },
    t: { art: A('q-schild'), name: 'Schild am Tor', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Rückgabe ausgeschlossen. Umtausch ausgeschlossen. Fragen ausgeschlossen.' },
  },
  layouts: [{
    id: 'rampe', name: 'Laderampe und Halle', gate: [8, 24],
    map: plan(44, 28)
      .room(1, 1, 42, 19).room(1, 21, 42, 26)
      .put('D', [9, 20], [10, 20], [23, 20], [39, 20])
      .block(6, 4, 7, 9).block(13, 4, 14, 9).block(20, 4, 21, 9).block(27, 4, 28, 9).block(34, 4, 35, 9)   // Regalzeilen
      .block(13, 13, 20, 14).block(27, 13, 34, 14)                                                          // Querregale
      .room(36, 13, 41, 18).block(36, 12, 41, 12).block(35, 12, 35, 19).put('D', [35, 16])                  // Pausenraum
      .h('T', 11, 2, 9)                                                                                     // Förderband
      .room(2, 23, 4, 25, 'P')
      .put('b', [6, 24]).put('r', [3, 3], [17, 2], [24, 7], [38, 5], [30, 16])
      .put('s', [24, 18]).put('g', [41, 13]).put('z', [14, 25]).put('t', [7, 22])
      .put('~', [10, 6], [10, 7], [17, 6], [17, 7], [24, 4], [31, 6], [31, 7], [38, 8], [39, 8], [3, 14], [4, 14], [8, 16], [16, 17], [17, 17], [23, 15], [24, 15], [30, 11], [22, 11], [10, 2], [28, 2], [40, 2],
        [18, 23], [19, 23], [27, 24], [28, 24], [34, 22], [35, 22], [40, 25], [22, 17], [32, 18], [2, 7], [11, 13])
      .rows(),
    variants: [{
      id: 'tagschicht', name: 'Tagschicht', desc: 'Volle Besetzung: An der Rampe, im oberen Gang und im Pausenraum passt jemand auf, was hereinkommt. Die anderen scannen nur, und der Dropshipping-Guru erklärt im Mittelgang, warum er kein Lager hat.',
      enemies: [
        { type: 'm03-lagerist', at: [16, 22], dir: 0, confiscate: true, patrol: [[16, 22, 2500], [36, 23, 2500]] },
        { type: 'm03-lagerist', at: [3, 16], dir: 0, patrol: [[3, 16, 2500], [3, 8, 2500]] },
        { type: 'm03-lagerist', at: [10, 3], dir: 0, confiscate: true, patrol: [[10, 3, 2500], [24, 3, 2500]] },
        { type: 'm03-lagerist', at: [24, 11], dir: 0, patrol: [[24, 11, 2500], [32, 11, 1000], [32, 5, 2500], [24, 11, 1000]] },
        { type: 'm03-lagerist', at: [38, 16], dir: 180, confiscate: true, look: [180, 90] },
        { type: 'm03-drop-guru', at: [22, 16], dir: 90, patrol: [[22, 16, 5000, 90], [26, 16, 5000, 270]] },
      ],
    }, {
      id: 'inventur', name: 'Inventur', desc: 'Heute wird gezählt: Zwei Fächer sind schon belegt, dafür sind hinten zwei frei geworden. An der Rampe und im oberen Gang wird kontrolliert, der Guru zählt persönlich mit und steht jedem im Weg.',
      patch: [[17, 2, '~'], [41, 2, 'r'], [30, 16, '.'], [16, 11, 'r']],
      enemies: [
        { type: 'm03-lagerist', at: [36, 23], dir: 180, confiscate: true, patrol: [[36, 23, 2500], [14, 22, 2500]] },
        { type: 'm03-lagerist', at: [17, 5], dir: 90, patrol: [[17, 5, 3000], [17, 9, 3000]] },
        { type: 'm03-lagerist', at: [31, 3], dir: 180, confiscate: true, patrol: [[31, 3, 2500], [10, 3, 2500]] },
        { type: 'm03-lagerist', at: [30, 17], dir: 180, patrol: [[30, 17, 2500], [24, 17, 2500]] },
        { type: 'm03-lagerist', at: [38, 16], dir: 180, look: [180, 270] },
        { type: 'm03-drop-guru', at: [22, 16], dir: 90, patrol: [[22, 16, 5000, 90], [24, 11, 5000, 0], [33, 10, 5000, 270]] },
      ],
    }],
  }],
};

export default [zypern, paketflut];
