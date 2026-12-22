// „Abreise“, das Finale: alle fünf Rüthers, vier Abschnitte auf echten Karten (Flügel 3000, Außenkarte, Personalbereich, Dach der Lobby),
// verbunden über start.weiter (regen.js). Der Koffer mit 70 Prozent mehr Inhalt ist die Mechanik: packen und gemeinsam zudrücken, zu
// mehreren tragen (im tiefen Wasser schwimmt er), durch zwei Rolltore bringen, die jemand offen halten muss, und im Sturm aufs Landekreuz.
import { buehne } from '../buehne.js';
import { INNEN } from './innen.gen.js';
import { AUSSEN } from './aussen.gen.js';
import { A, felder } from './land-unter.js';

export const ALLE = ['christian', 'hildegard', 'micha', 'viktor', 'ramona'];
const GRUND = { timeMs: null, nofight: true, units: 5, besetzung: ALLE };
const KOFFER = { art: A('q-koffer70'), label: 'Der Koffer', last: { r: 2.3, mal: [0.28, 0.5, 0.7, 0.88, 1], schwimmt: 0.95 } };
const KRAEMER = {
  maita: { sus: ['Ach. Ihr reist auch ab?'], talk: ['Wir haben einen Transfer. Privat. Er kommt nur gerade nicht.', 'Unser Gepäck ist schon geflogen. Mit eigenem Sitzplatz.', 'Das ist EIN Koffer? Mutig.', 'Wir müssen uns unbedingt mal treffen. Zu Hause. Wir melden uns!'], calm: ['Ich muss weiter. Termine.'] },
  joerg: { sus: ['Moment. Sind Sie hier zuständig?'], talk: ['Das Zimmer kostet normalerweise vierhundert. Die Nacht. Trocken.', 'Ich habe in der Apotheke angerufen. Die sagen, das Wasser geht zurück.', 'Business hat Vorrang. Auch beim Schwimmen.'], calm: ['Ich muss dann auch wieder.'] },
};

// ---------- 1: Packen ----------
// Der Koffer fasst 100 Prozent. Mehr geht nur, solange Rüthers daraufsitzen, je 14 Prozent, zu fünft also 70. Wer sitzt, holt nichts mehr; wer
// aufsteht, dem fliegt das zuletzt Gepackte um die Ohren. Setzen tut sich nur, wer etwas Eigenes darin hat. Also: Reihenfolge planen, zuletzt
// fünf passende Stücke von fünf verschiedenen Rüthers. Das Wasser hebt das Gepäck an und trägt es an die Enden des Flurs.
const ENDEN = [[1, 15], [42, 15]];
const ZEUG = (art, name, vol, only, onlyText, say) => ({ art: A(art), name, vol, ms: 900, quiet: true, gives: `z-${art}`, n: 1, only, onlyText, treibt: { tempo: 0.3, nach: ENDEN }, done: `${vol} %`, say });
const VOR = { christian: 'Das ist Christians Bier. Er zählt es.', hildegard: 'Finger weg, das sind Hildegards Brötchen.', micha: 'Micha sagt, nur er darf die anfassen. Wegen der Antistatik.', ramona: 'Ramona sieht dich an. Du stellst die Tüte wieder hin.', viktor: 'Das trägt Viktor selbst. Als Beweisstück.' };
const packen = buehne('wing-3000', {
  ...GRUND, id: 'iw-abreise-1', name: 'Abreise: Der Koffer', finish: 'goal', padArt: 'q-aushang', bake: INNEN['wing-3000'], start: [21, 24],
  objective: { type: 'koffer', label: 'Packen: 70 % mehr', art: A('q-koffer70') },
  koffer: { ch: 'k', platz: 100, je: 14, ziel: 168, ruhe: 3500, zu: 3000, stur: {
    christian: 'Ohne mein Bier setz ich mich da nicht drauf.', hildegard: 'Erst die Brötchen, Junge. Dann setz ich mich.', micha: 'Da ist noch keine einzige Wallet drin. Ich steh hier nur.', ramona: 'Und wo sind MEINE Tüten?', viktor: 'Kein Duschgel, kein Sitzen. Das muss man ausdiskutieren.' } },
  intro: 'Letzter Tag. Check-out war um elf, jetzt ist es zwölf, und durch die Halle kommt Gabrielle. Ein Koffer für fünf Rüthers. Zurück ist es 70 Prozent mehr als auf der Hinreise. Christian nennt es Rendite, der Koffer nennt es Dehnungsfuge.',
  hint: 'Der Koffer fasst 100 %. Jeder Rüther, der danebensteht, sitzt drauf und drückt 14 % mehr hinein, zu fünft also 70. Steht einer auf, springt das Letzte wieder heraus. Setzen will sich nur, wer etwas Eigenes drin hat. Es passt nicht alles: erst möglichst genau auf 100 % füllen, dann bringt jeder seinen 14er und bleibt sitzen. Ab 168 % drei Sekunden draufbleiben. Bademäntel und Schwäne nimmt der Page wieder ab.',
  texts: {
    success: 'Klick. Er ist zu. Fünf Rüthers sitzen auf einem Koffer, und keiner traut sich aufzustehen. Plus 70 Prozent, Christian hat es nachgerechnet. Micha sagt, so fühlt sich ein volles Backup an.',
    fail: 'Der Koffer bleibt offen.',
    flut: 'Das Wasser war schneller. Im Flur treiben vierzig Brötchen, ein Schwan und ein Duschgel. Das Duschgel ist zum ersten Mal nass.',
  },
  lines: { maita: KRAEMER.maita, joerg: KRAEMER.joerg, 'iw-page': { sus: ['Moment. Ist das unser Bademantel?'], take: ['Der bleibt hier. Steht unser Name drin.', 'Das ist Inventar. Sie sind Gast. Gewesen.'] } },
  things: { 'z-q-palette': { art: A('q-palette'), label: 'Bier', slow: 0.8 }, 'z-q-broetchen': { art: A('q-broetchen'), label: 'Brötchen', slow: 0.9 }, 'z-q-wallet': { art: A('q-wallet'), label: 'Wallets', slow: 0.95 }, 'z-q-tueten': { art: A('q-tueten'), label: 'Tüten', slow: 0.85 },
    'z-q-duschgel': { art: A('q-duschgel'), label: 'Duschgel' }, 'z-q-schwan': { art: A('q-schwan'), label: 'Schwan' }, 'z-q-bademantel': { art: A('q-bademantel'), label: 'Bademantel' }, 'z-q-sangria': { art: A('q-sangria'), label: 'Krug', slow: 0.9 } },
  legend: {
    k: { art: A('q-koffer70'), gross: 46, name: 'Der Koffer', ms: 500, quiet: true, packt: true, n: 999, done: 'Passt noch.' },
    A: ZEUG('q-palette', 'Palette Dosenbier', 16, 'christian', VOR.christian, 'Vierundzwanzig Dosen. Zu Hause sind die 70 Prozent mehr wert.'), a: ZEUG('q-palette', 'Dosenbier, Restbestand', 14, 'christian', VOR.christian), 1: ZEUG('q-palette', 'Eine einzelne Dose', 6, 'christian', VOR.christian, 'Notreserve.'),
    B: ZEUG('q-broetchen', 'Hildegards Brötchen', 12, 'hildegard', VOR.hildegard, 'Vom Buffet. Vierzig Stück. Man weiß ja nie, was es im Flugzeug gibt.'), b: ZEUG('q-broetchen', 'Brötchen, belegt', 14, 'hildegard', VOR.hildegard), 2: ZEUG('q-broetchen', 'Brötchen von gestern', 6, 'hildegard', VOR.hildegard),
    M: ZEUG('q-wallet', 'PS3-Hardware-Wallets', 8, 'micha', VOR.micha, 'Restbestand. Der Strand war noch nicht so weit.'), m: ZEUG('q-wallet', 'Wallets, zweite Auflage', 14, 'micha', VOR.micha), 3: ZEUG('q-wallet', 'Ladekabel für die Wallets', 6, 'micha', VOR.micha, 'Passt nirgends rein. Kommt mit.'),
    T: ZEUG('q-tueten', 'Tüten aus der Boutique', 18, 'ramona', VOR.ramona, 'Unlimited Credits. Der Zettel hängt noch dran.'), t: ZEUG('q-tueten', 'Noch eine Tüte', 14, 'ramona', VOR.ramona), 4: ZEUG('q-tueten', 'Tüte mit Tüten', 6, 'ramona', VOR.ramona, 'Kann man immer brauchen.'),
    Q: ZEUG('q-duschgel', 'Duschgel, ungeöffnet', 4, 'viktor', VOR.viktor, 'Zwei Wochen, volle Flasche. Ungeschlagen logisch.'), q: ZEUG('q-duschgel', 'Duschgel, Familienflasche', 14, 'viktor', VOR.viktor, 'Hat ihm Hildegard eingepackt. Auch ungeöffnet.'), 5: ZEUG('q-duschgel', 'Shampoo-Pröbchen', 6, 'viktor', VOR.viktor),
    s: ZEUG('q-schwan', 'Handtuch-Schwan', 8, null, null, 'Der war im Preis drin.'), e: ZEUG('q-bademantel', 'Bademantel', 12, null, null, 'Da steht der Name vom Hotel drauf. Also gehört er zum Andenken.'), g: ZEUG('q-sangria', 'Sangria-Krug', 10, null, null, 'Andenken. Halb voll, aus Gründen.'),
    // Fundstücke
    f: { art: 'q-tuerschild', name: 'Schild an der Tür', ms: 1200, quiet: true, done: 'Gelesen.', say: '„Bitte nicht stören.“ Hing zwei Wochen. Viktor hat es ernst genommen.' },
    w: { art: 'q-zettel', name: 'Rechnung der Minibar', ms: 1200, quiet: true, done: 'Eingesteckt.', say: 'Ein Wasser, sechs Euro. Christian rechnet es in Sats um und muss sich setzen.' },
  },
  setze: { '.': [[13, 8], [31, 8], [7, 20], [7, 21], [31, 20], [41, 20]], /* hier standen gemalte Gäste, das Bild ist jetzt leer */ P: [[23, 24], [22, 23]], k: [[22, 19]], f: [[36, 13]], w: [[14, 15]] },
  flut: {
    start: 0.08, rate: 0.19, ende: 0.74, tief: 0.4, tiefMal: 0.85, tempo: { viktor: 0.85 },
    hoehe: { grund: 0.29, rau: 0.03, punkte: [[22, 25, 8, -0.2], [22, 14, 22, -0.1]] },
    strom: [{ r: [21, 16, 23, 23], v: [0, -0.2] }, { r: [2, 13, 20, 14], v: [-0.2, 0] }, { r: [24, 13, 42, 14], v: [0.2, 0] }],
    stufen: [{ ab: 0.16, text: 'Es kommt durch die Halle. Leise, aber es kommt.' }, { ab: 0.3, text: 'Der Flur steht unter Wasser. Die Pantoffeln sind schon abgereist.' }, { ab: 0.38, text: 'Es läuft in die Zimmer. Was noch da liegt, schwimmt Richtung Flurende.' }, { ab: 0.56, text: 'Jetzt aber.' }],
    wetter: { rain: 0.7, dark: 0.55, storm: 0.6 },
  },
  layout: { id: 'fluegel' },
  variants: [{
    id: 'checkout', name: 'Check-out war um elf', desc: 'Das Zeug liegt so, wie es zwei Wochen lang lag. Die Putzkolonne will den Flur haben, der Page schaut nach Bademänteln, Maita nach euch.',
    patch: felder({ A: [[2, 10]], 1: [[25, 25]], a: [[19, 19]], B: [[42, 10]], 2: [[6, 25]], b: [[26, 24]], M: [[32, 10]], 3: [[18, 13]], m: [[8, 19]], T: [[35, 25]], 4: [[1, 25]], t: [[28, 14]], Q: [[40, 25]], 5: [[30, 25]], q: [[16, 15]], s: [[36, 19], [10, 14]], e: [[43, 14], [2, 14]], g: [[33, 14]] }),
    enemies: [
      { type: 'iw-wischer', at: [6, 14], dir: 0, patrol: [[6, 14, 1500], [19, 14, 1500], [38, 14, 1500], [27, 15, 800]] },
      { type: 'iw-page', at: [26, 15], dir: 0, confiscate: true, nurSachen: ['z-q-bademantel', 'z-q-schwan'], talks: 3000, patrol: [[26, 15, 2500, 0], [40, 15, 2000, 180]] },
      { type: 'maita', at: [12, 13], dir: 180, look: [180, 0, 90], talks: 4500 },
    ],
  }, {
    id: 'geraeumt', name: 'Zimmer schon geräumt', desc: 'Die Kolonne war schneller: Alles liegt in anderen Zimmern, ordentlich nach Größe. Die passenden Stücke liegen am weitesten weg. Dafür erklärt Jörg im Flur, was so ein Zimmer normalerweise kostet.',
    patch: felder({ A: [[25, 25]], 1: [[18, 13]], a: [[42, 10]], B: [[19, 19]], 2: [[28, 14]], b: [[2, 10]], M: [[26, 24]], 3: [[8, 19]], m: [[40, 25]], T: [[30, 25]], 4: [[16, 15]], t: [[1, 25]], Q: [[6, 25]], 5: [[33, 13]], q: [[35, 25]], s: [[32, 10], [23, 13]], e: [[41, 14], [2, 14]], g: [[8, 14]] }),
    enemies: [
      { type: 'iw-wischer', at: [38, 13], dir: 180, patrol: [[38, 13, 1500], [24, 13, 1500], [5, 13, 1500]] },
      { type: 'iw-page', at: [12, 15], dir: 0, confiscate: true, nurSachen: ['z-q-bademantel', 'z-q-schwan'], talks: 3000, patrol: [[12, 15, 2000, 180], [4, 14, 2000, 0], [20, 14, 1500, 0]] },
      { type: 'joerg', at: [30, 14], dir: 0, look: [0, 180, 270], talks: 4500 },
    ],
  }],
});

// ---------- 2: Durch die Anlage ----------
const anlage = buehne('out', {
  ...GRUND, id: 'iw-abreise-2', wegweiser: true, name: 'Abreise: Der Flughafenbus', finish: 'goal', padArt: 'q-aushang', start: [75, 114],
  objective: { type: 'do', label: 'Den Koffer zum Flughafen', art: A('q-koffer70') },
  intro: 'Der Flughafenbus wartet an der Vorfahrt. Der Koffer wiegt so viel wie Christian und Micha zusammen. Dazwischen liegt die Anlage, und die Anlage liegt unter Wasser.',
  hint: 'Einer nimmt den Koffer, die anderen laufen mit: je mehr, desto schneller. Im tiefen Wasser schwimmt er, da reicht einer. Erst zum Bus. Gleichzeitig kann einer allein die Schrankenkarte für den Lieferhof besorgen: Der Portier steht westlich der Lobby und nimmt nur Dosenbier. Einzelne Gesichter antippen schickt sie los.',
  texts: {
    success: 'Die Küchentür am Lieferhof ist offen. Hinter euch fährt der Flughafenbus los. Seitwärts. Ohne Fahrer.',
    fail: 'Der Koffer bleibt, wo er ist.',
    burnt: 'Die Charter-Haunebu ist weg. Ihr verlängert um eine Nacht. Der Koffer verlängert auch. Er liegt im Pool.',
  },
  oven: { ms: 540_000, labels: ['Boarding: später', 'Boarding: bald', 'Boarding: jetzt', 'Boarding: letzter Aufruf!'] },
  lines: { maita: KRAEMER.maita, joerg: KRAEMER.joerg, animateur: { talk: ['Abschieds-Aquagym! Alle! Auch der Koffer!', 'Ihr wollt schon weg? Heute ist Bingo!'] } },
  things: { koffer: KOFFER, karte: { art: 'q-key', label: 'Schrankenkarte' }, bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 6, r: 6, ms: 12_000, text: 'Zisch!' } } },
  legend: {
    r: { art: A('q-page'), gross: 44, name: 'Portier unterm Vordach', ms: 2500, quiet: true, needs: 'bier', gives: 'karte', n: 1, cp: true, done: 'Getauscht!', say: '„Schrankenkarte? Hab ich nie gesehen.“ Er sieht das Bier. „Ach, die.“' },
    j: { art: A('q-schranke'), gross: 56, name: 'Schranke am Lieferhof', ms: 2500, quiet: true, needs: 'karte', goal: true, n: 1, done: 'Offen!', say: 'Sie geht hoch. Daneben war die ganze Zeit Platz. Es geht ums Prinzip.' },
    k: { art: A('q-koffer70'), gross: 46, name: 'Der Koffer', ms: 1200, quiet: true, gives: 'koffer', n: 1, verschwindet: true, zu: 2, zuText: 'Allein hebt den keiner an. Mindestens zu zweit.', say: 'Und hoch. Nein, HOCH.' },
    b: { art: A('q-bus'), gross: 100, name: 'Flughafenbus', ms: 3500, quiet: true, needs: 'koffer', keep: true, goal: true, cp: true, done: 'Straße gesperrt!', say: 'Der Fahrer sitzt auf dem Dach. „Flughafen? Straße ist weg. Aber auf der Lobby landet heute was. Hintenrum, durch den Lieferhof.“' },
    l: { art: A('q-tafel'), name: 'Tür am Lieferhof', ms: 2500, quiet: true, needs: 'koffer', goal: true, nach: 'bj', nachText: 'Erst zum Bus, und die Schranke davor muss offen sein.', done: 'Rein da!', say: '„Nur für Personal.“ Heute sind wir Personal.' },
    c: { art: 'q-dose', name: 'Kiste Dosenbier', ms: 700, quiet: true, gives: 'bier', say: 'Wegzehrung. Oder Verhandlungsmasse.' },
    g: { art: A('q-gully'), name: 'Gully', n: 0, zone: { r: 1.6, a: 4500, b: 3000, hold: 2200, cd: 5000, text: 'Strudel!', color: '#E8D3A6' } },
    f: { art: A('q-flamingo'), name: 'Flamingo', ms: 1200, quiet: true, done: 'Quietsch.', say: 'Er will mit. Der Koffer ist aber zu.' },
    p: { art: 'q-foto', name: 'Vergessenes Urlaubsfoto', ms: 1500, quiet: true, done: 'Eingesteckt.', say: 'Fünf Rüthers am Pool, erster Tag. Alle weiß. Einer im Schatten, trocken, dagegen.' },
  },
  setze: { P: [[77, 115]], k: [[79, 113]], c: [[71, 93]], f: [[84, 97]], p: [[80, 104]], l: [[67, 41]], r: [[63, 64]], j: [[65, 38]] },
  flut: {
    feld: 'art/ibiza/flood.png', hoehe: AUSSEN, start: 0.43, rate: 0.03, hoechst: 0.58, tief: 0.42, tiefMal: 0.8, tempo: { viktor: 0.8 },
    strom: [{ r: [77, 44, 87, 49], v: [0.3, 0.15] }, { r: [70, 36, 76, 43], v: [0.2, 0.2] }, { r: [89, 60, 95, 71], v: [-0.12, 0.3] }],
    stufen: [{ ab: 0.5, text: 'Auf der Straße fährt jetzt ein Tretboot. Es blinkt.' }],
    wetter: { rain: 1, dark: 0.85, storm: 0.9 },
  },
  layout: { id: 'anlage' },
  variants: [{
    id: 'vorfahrt', name: 'Bus an der Vorfahrt', desc: 'Der Bus steht am Rondell, bis zu den Fenstern. Security hat die Zufahrt zum Lieferhof gesperrt, und auf der Terrasse des Xtra Time feiern die Engländer das Wetter.',
    patch: felder({ b: [[86, 60]], g: [[84, 47], [92, 64]] }),
    enemies: [
      { type: 'iw-brite', at: [70, 90], dir: 0, patrol: [[70, 90, 1500], [79, 93, 1500], [84, 86, 1500]] },
      { type: 'iw-brite', at: [80, 100], dir: 180, patrol: [[80, 100, 1500], [74, 97, 1500], [82, 92, 1500]] },
      { type: 'animateur', at: [87, 80], dir: 180, look: [180, 90, 135], talks: 5000 },
      { type: 'maita', at: [83, 56], dir: 90, look: [90, 60, 120], talks: 4500 },
      { type: 'iw-security', at: [84, 49], dir: 90, patrol: [[84, 49, 1500], [78, 44, 1500], [72, 38, 2000]] },
      { type: 'iw-security', at: [68, 37], dir: 0, look: [0, 45, 90] },
      { type: 'iw-wischer', at: [60, 63], dir: 180, patrol: [[60, 63, 1500], [52, 60, 1500], [53, 50, 1500]] },
    ],
  }, {
    id: 'stichstrasse', name: 'Bus hinter dem Theater', desc: 'Der Bus ist bis in die Stichstraße am Freilichttheater getrieben und steckt dort quer. Mehr Wasser, mehr Strömung, und Jörg Krämer verhandelt mit dem Fahrer.',
    patch: felder({ b: [[90, 69]], g: [[84, 47], [88, 55]] }),
    over: { flut: { feld: 'art/ibiza/flood.png', hoehe: AUSSEN, start: 0.5, rate: 0.025, hoechst: 0.6, tief: 0.42, tiefMal: 0.8, tempo: { viktor: 0.8 },
      strom: [{ r: [77, 44, 87, 49], v: [0.4, 0.2] }, { r: [70, 36, 76, 43], v: [0.3, 0.3] }, { r: [89, 60, 95, 71], v: [-0.2, 0.45] }],
      stufen: [{ ab: 0.55, text: 'Die Liegen der ersten Reihe sind jetzt die letzte Reihe.' }], wetter: { rain: 1, dark: 1, storm: 1 } } },
    enemies: [
      { type: 'iw-brite', at: [76, 88], dir: 0, patrol: [[76, 88, 1500], [84, 84, 1500], [79, 94, 1500]] },
      { type: 'iw-page', at: [87, 74], dir: 90, patrol: [[87, 74, 1500], [87, 82, 1500]] },
      { type: 'joerg', at: [92, 66], dir: 90, look: [90, 120, 60], talks: 5500 },
      { type: 'animateur', at: [82, 57], dir: 0, look: [0, 90, 45], talks: 5000 },
      { type: 'iw-security', at: [80, 45], dir: 0, patrol: [[80, 45, 1500], [72, 38, 1500], [66, 37, 1500]] },
    ],
  }],
});

// ---------- 3: Nur für Personal ----------
const HEBEL = (name, x) => ({ art: A('q-hebel'), name, n: 0, tor: { felder: x, r: 1.6 } });
const personal = buehne('personal', {
  ...GRUND, id: 'iw-abreise-3', wegweiser: true, name: 'Abreise: Nur für Personal', finish: 'goal', padArt: 'q-aushang', bake: INNEN.personal, start: [40, 18],
  objective: { type: 'do', label: 'Koffer aufs Dach', art: A('q-treppe') },
  intro: 'Durch die Küche aufs Dach, hat der Busfahrer gesagt. Er hat nicht gesagt, dass die Rolltore zufallen, sobald man den Hebel loslässt. Und dass der Koch seit zwei Wochen einen Brötchendieb sucht.',
  hint: 'Ein Rolltor ist nur offen, solange jemand am Hebel steht: Einer hält innen, die anderen gehen mit dem Koffer durch, dann hält draußen einer für den Letzten. Der Lastenaufzug an der Treppe braucht seine Kurbel, die liegt in einer der Kisten. Davor sind zwei Tore mit zwei Hebeln in zwei Räumen: Zwei halten, drei tragen. Die Ofenklingel lockt den Koch weg.',
  texts: {
    success: 'Drei tragen, zwei halten, einer flucht. Das sind sechs, sagt Micha. Der Koffer ist auf dem Dach. Der Koch hat vierzig Brötchen erkannt. Am Geruch.',
    fail: 'Der Koffer bleibt im Personalbereich. Er bekommt einen Schichtplan.',
    flut: 'Die Küche ist vollgelaufen. Der Koch steht auf der Arbeitsplatte und ruft die Gerichte aus. Alles ist jetzt Suppe.',
  },
  things: { koffer: KOFFER, kurbel: { art: A('q-kurbel'), label: 'Kurbel' } },
  legend: {
    k: { art: A('q-koffer70'), gross: 46, name: 'Der Koffer', ms: 1200, quiet: true, gives: 'koffer', n: 1, verschwindet: true, zu: 2, zuText: 'Allein hebt den keiner an. Mindestens zu zweit.' },
    c: { art: 'q-kiste', name: 'Kiste', kind: 'search', hits: 1, traps: 2, ms: 2200, quiet: true, gives: 'kurbel', done: 'Die Kurbel!', empty: 'Servietten.', trap: 'Vierzig Tischdecken. Auf dem Kopf.', trapMs: 4000, say: 'Beschriftet mit „Nicht Kurbel“. Clever.' },
    x: { art: A('q-kurbelkasten'), name: 'Lastenaufzug', ms: 3500, noise: 5, needs: 'kurbel', goal: true, n: 1, done: 'Läuft!', say: 'Er läuft. Er klingt nicht so, aber er läuft.' },
    u: HEBEL('Hebel: Tor zur Anlieferung', [[37, 14], [38, 14]]),
    v: HEBEL('Hebel: Treppentor vorn', [[39, 10]]),
    q: HEBEL('Hebel: Treppentor hinten', [[39, 9]]),
    t: { art: A('q-treppe'), gross: 48, name: 'Lastenaufzug aufs Dach', ms: 6000, noise: 6, needs: 'koffer', goal: true, nach: 'x', nachText: 'Der Lastenaufzug steht. Erst die Kurbel.', zu: 3, zuText: 'Der muss zu dritt hoch. Mindestens.', done: 'Oben!' },
    o: { art: 'q-oven', name: 'Ofenklingel', ms: 1200, quiet: true, n: 99, cd: 25_000, fuse: { ms: 2500, r: 16, text: 'DING! DING! DING!' }, done: 'Aufgezogen.', say: 'Gleich klingelt es. Dann rennt jeder, der kochen kann. Und Hildegard.' },
    // Fundstücke
    f: { art: 'q-aushang', name: 'Dienstplan', ms: 1200, quiet: true, done: 'Gelesen.', say: '„Rüther, H.: Buffet, 05:45, täglich.“ Sie haben sie eingeplant.' },
    w: { art: 'q-weinschrank', name: 'Kühlschrank im Personalraum', ms: 1500, quiet: true, done: 'Zu. Schnell.', say: 'Vierzig Brötchen, beschriftet: „Beweismittel“.' },
    s: { art: 'q-box', name: 'Kiste im Fundbüro', ms: 1500, quiet: true, done: 'Durchgesehen.', say: 'Eine PS3, abgegeben am ersten Tag. „Defekt oder Kunst“, steht auf dem Zettel. Micha hat Tränen in den Augen.' },
  },
  setze: { P: [[42, 18], [41, 20]], k: [[37, 19]], u: [[33, 20], [35, 12]], t: [[40, 4]], x: [[37, 5]], c: [[11, 8], [20, 4], [30, 8], [12, 21], [24, 18], [1, 13]], o: [[19, 21]], f: [[28, 13]], w: [[33, 4]], s: [[6, 6]] },
  flut: {
    start: 0, rate: 0.07, ende: 0.62, tief: 0.4, tempo: { viktor: 0.8 },
    hoehe: { grund: 0.2, rau: 0.03, punkte: [[40, 19, 9, -0.12], [39, 5, 5, 0.25], [10, 19, 9, -0.05]] },
    stufen: [{ ab: 0.14, text: 'Es kommt vom Lieferhof nach. Die Zwiebeln schwimmen vor.' }, { ab: 0.32, text: 'In der Spülküche spült es sich jetzt von selbst.' }, { ab: 0.48, text: 'Klack. Notbeleuchtung.', dunkel: true }],
    wetter: { rain: 0.5, dark: 0.4, storm: 0.5 },
  },
  layout: { id: 'personal' },
  variants: [{
    id: 'kueche', name: 'Küche und Wäscherei', desc: 'Die Hebel für das Treppentor hängen in der Wäscherei und ganz hinten in der Küche. Die Küche gehört dem Koch.',
    patch: felder({ v: [[16, 8]], q: [[22, 17]] }),
    enemies: [
      { type: 'iw-koch', at: [6, 18], dir: 0, patrol: [[6, 18, 2000], [17, 18, 1500], [15, 21, 1500]] },
      { type: 'iw-wischer', at: [21, 7], dir: 180, patrol: [[21, 7, 1500], [16, 5, 1500]] },
      { type: 'iw-security', at: [3, 12], dir: 0, patrol: [[3, 12, 2000], [22, 12, 1500], [33, 12, 2000]] },
      { type: 'iw-page', at: [32, 7], dir: 90, look: [90, 180] },
    ],
  }, {
    id: 'fundbuero', name: 'Fundbüro und Spülküche', desc: 'Heute hängen die Hebel im Fundbüro und in der Spülküche, also an beiden Enden des Gangs. Der Koch macht Pause im Gang, und die Pause ist lang.',
    patch: felder({ v: [[2, 8]], q: [[25, 21]] }),
    enemies: [
      { type: 'iw-koch', at: [12, 12], dir: 0, patrol: [[12, 12, 2500], [26, 12, 1500], [27, 17, 1500]] },
      { type: 'iw-wischer', at: [30, 12], dir: 180, patrol: [[30, 12, 1500], [39, 12, 1500], [33, 13, 1000]] },
      { type: 'iw-page', at: [4, 5], dir: 90, look: [90, 0] },
      { type: 'iw-security', at: [29, 18], dir: 180, patrol: [[29, 18, 2500], [25, 18, 1500]] },
    ],
  }],
});

// ---------- 4: Das Dach ----------
const FEUER = [[10, 5], [35, 4], [35, 25], [10, 25]], TUECHER = [[31, 6], [26, 10], [23, 5], [29, 12], [20, 8], [33, 8], [28, 4], [31, 10], [24, 8], [17, 6]];
const dach = buehne('dach-lobby', {
  ...GRUND, id: 'iw-abreise-4', wegweiser: true, name: 'Abreise: Die Charter-Haunebu', padArt: A('q-landekreuz'), exitLabel: 'Abheben', start: [27, 6], antritt: [15, 27], frei: true,
  wetter: { rain: 0.9, dark: 0.8, storm: 0.8 },
  objective: { type: 'do', label: 'Landeplatz räumen', art: A('q-landekreuz') },
  haunebu: { kommt: 30_000, text: 'Da oben! Die Charter-Haunebu. Alle aufs Landekreuz!', da: 'Windstill. Die Engländer salutieren. Alle aufs Kreuz, dann Abheben.' },
  boeen: { a: 11_000, b: 3000, warn: 1800, v: [1.9, 0], lee: 2 },
  intro: 'Das Dach der Lobby, der höchste trockene Punkt der Insel. Hier landet gleich die Charter-Haunebu. Auf dem Landeplatz liegen Handtücher. Die Engländer waren schon um sechs hier.',
  hint: 'Zehn Handtücher weg, vier Landefeuer in den Ecken an (dafür Schnaps aus der Kiste holen) und den Koffer zu dritt aufs Kreuz. Teilt euch auf. Eine Bö schiebt jeden, der frei steht: in den Windschatten von Mauern und Lüftern oder an den Koffer, den bewegt nichts. Jeder Engländer hat drei Ersatzhandtücher und legt sie wieder hin. Ist die Haunebu gelandet: alle aufs Kreuz, Abheben.',
  texts: {
    success: 'Unter euch Playa Rüther: Der Pool ist braun, das Buffet hat noch auf, und auf dem Dach stehen zwei Engländer und salutieren. Mit Handtuch. Hildegard packt die Brötchen aus. Keiner sagt etwas. Dann sagt Christian: „Nächstes Jahr wieder. Kostet dann 70 Prozent mehr.“',
    fail: 'Die Haunebu dreht ab.',
    abort: 'Ihr geht noch mal runter. Vielleicht gibt es noch Kaffee.',
  },
  lines: { maita: { ...KRAEMER.maita, talk: ['Dieser Flug ist reserviert. Da liegt unser Handtuch.', 'Wir fliegen nur mit Fluggesellschaften, die man kennt.', 'Ist da oben WLAN? Jana braucht WLAN.'] }, joerg: { ...KRAEMER.joerg, talk: ['Business boardet zuerst. Wir haben Priority.', 'Eine Haunebu. Im Preis inbegriffen? Bei uns war das ein Aufpreis.', 'Ich kenne den Piloten. Er ist Kunde. Rücken.'] } },
  things: { koffer: KOFFER, schnaps: { art: A('q-schnaps'), label: 'Schnaps', slow: 0.9 }, bier: { art: 'q-dose', label: 'Letztes Dosenbier', throw: { range: 7, r: 7, ms: 14_000, text: 'Zisch!' } } },
  legend: {
    k: { art: A('q-koffer70'), gross: 46, name: 'Der Koffer', ms: 1200, quiet: true, gives: 'koffer', n: 1, verschwindet: true, zu: 2, zuText: 'Allein hebt den keiner an. Mindestens zu zweit.', say: 'Letztes Mal. Hebt aus den Knien.' },
    p: { art: A('q-landekreuz'), gross: 44, name: 'Landekreuz', ms: 3000, quiet: true, needs: 'koffer', fertig: A('q-koffer70'), anker: true, goal: true, zu: 3, zuText: 'Zum Abstellen braucht es drei. Sonst fällt er um, und dann bleibt er.', done: 'Steht!', say: 'Der Wind geht drum herum.' },
    h: { art: A('q-handtuch'), name: 'Handtuch', ms: 1400, quiet: true, goal: true, n: 1, verschwindet: true, done: 'Abgeräumt.' },
    f: { art: A('q-landefeuer-aus'), fertig: A('q-landefeuer'), licht: true, gross: 40, name: 'Landefeuer', ms: 2600, quiet: true, needs: 'schnaps', goal: true, n: 1, done: 'Brennt!' },
    o: { art: A('q-schnapskiste'), gross: 40, name: 'Schnapskiste vom Xtra Time', ms: 1000, quiet: true, gives: 'schnaps', say: '„Hierbas, Restposten.“ Brennt besser, als es schmeckt.' },
    b: { art: 'q-dose', name: 'Letztes Dosenbier', ms: 700, quiet: true, gives: 'bier', cd: 15_000, n: 99, say: 'Christian gibt es her. Freiwillig. Merkt euch den Tag.' },
    s: { art: 'q-tv', name: 'Schüssel', ms: 1800, quiet: true, done: 'Gedreht.', say: 'Unten im Xtra Time läuft jetzt Bob Ross. Man hört die Engländer weinen.' },
    m: { art: 'q-moewe', name: 'Möwe', ms: 1000, quiet: true, done: 'Sie bleibt.', say: 'Die Möwe schaut den Koffer an. Dann Hildegard. Dann fliegt sie lieber.' },
  },
  setze: { P: [[29, 6], [29, 7], [27, 8], [28, 8], [29, 8]], k: [[14, 26]], p: [[26, 7]], h: TUECHER, f: FEUER, o: [[12, 23], [33, 16]], b: [[12, 18]], s: [[13, 8]], m: [[32, 18]] },
  layout: { id: 'dach' },
  variants: [{
    id: 'westwind', name: 'Westwind', desc: 'Der Wind kommt vom Meer und schiebt alles nach rechts. Zwei Engländer bewachen die Handtücher, Maita hat den Flug reserviert.',
    enemies: [
      { type: 'iw-brite', at: [24, 7], dir: 0, resets: 'h', resetMax: 3, talks: 2500, patrol: [[24, 7, 1500], [32, 7, 1500], [30, 11, 1500]] },
      { type: 'iw-brite', at: [18, 10], dir: 180, resets: 'h', resetMax: 3, talks: 2500, patrol: [[18, 10, 1500], [25, 11, 1500], [19, 6, 1500]] },
      { type: 'maita', at: [31, 4], dir: 90, look: [90, 0, 60], talks: 3000 },
    ],
  }, {
    id: 'nordost', name: 'Nordostwind bei Nacht', desc: 'Der Strom ist weg, man sieht nur, wo ein Rüther steht oder ein Feuer brennt. Der Wind drückt vom Land her schräg über das Dach.',
    over: { dark: true, boeen: { a: 10_000, b: 3000, warn: 1800, v: [-1.6, 1.0], lee: 2 } },
    enemies: [
      { type: 'iw-brite', at: [28, 11], dir: 270, resets: 'h', resetMax: 3, talks: 2500, patrol: [[28, 11, 1500], [32, 5, 1500], [24, 6, 1500]] },
      { type: 'iw-brite', at: [13, 13], dir: 0, talks: 3000, patrol: [[13, 13, 1500], [20, 11, 1500], [12, 20, 1500]] },
      { type: 'joerg', at: [31, 9], dir: 180, look: [180, 90, 270], talks: 4500 },
      { type: 'iw-page', at: [34, 20], dir: 270, patrol: [[34, 20, 1500], [30, 25, 1500], [18, 25, 1500]] },
    ],
  }],
});
export default [packen, anlage, personal, dach];
