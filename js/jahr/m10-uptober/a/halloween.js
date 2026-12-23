// Halloween (25.–31.10.2027), Agent A: „Süßes oder Saures“, „Hildegards Hexenküche“ und das Finale „Halloween-Party auf der Schanze“.
// Datenform wie js/quest/missions.js und die Anleitung v18. Alle drei: nofight, keine Zeitgrenze, Ende mit dem Ziel.
import { haus, worringen, schanze, HOF } from './karte.js';
import { fuehrung } from '../../../quest/schritte.js';

const A = 'jahr/m10-uptober/a/';
const BASIS = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };

// Trollkids im Kostüm: sehen nichts, wissen aber immer, wo die M&Ms sind (stalks), und laufen hinterher
export const GEGNER = {
  'm10-trollkid': {
    name: 'Trollkid im Kostüm', sight: 0, angle: 0, speed: 2.4, hp: 30, dps: 0, sprite: `${A}q-trollkid-geist`, opt: { stalks: true, talks: 4000 },
    lines: {
      talk: ['Die sind ja von 2019! Wir wollen echte!', 'Süßes oder Saures! Das hier ist beides!', 'Das Haltbarkeitsdatum ist älter als ich!', 'Wir sagen das unserer Mutter!', 'Umtausch! Umtausch!'],
      calm: ['Hinterher!', 'Die hat noch mehr davon!'], wake: ['Los, weiter!'],
    },
  },
};

// ---------- 5: Süßes oder Saures (Ramona solo, Worringen am Halloween-Abend) ----------
// Sechs Haustüren, an jeder eine Tüte M&Ms von 2019 abgeben (jede Tür ein Speicherpunkt). Die Trollkids starten nacheinander und
// laufen Ramona nach (umgekehrte Flucht); sie sind langsamer als sie, holen aber auf, sobald sie an einer Tür steht. Gartentore schließen
// hält sie auf.
const TUER = { art: `${A}q-haustuer`, ms: 3000, quiet: true, goal: true, cp: true, done: 'Süßes verteilt!' };
const suesses = {
  ...BASIS, id: 'm10-suesses', name: 'Süßes oder Saures', place: 'Worringen, Halloween', theme: 'm10-spuk', solo: 'ramona', strikes: 3, closable: true,
  objective: { type: 'do', label: 'M&Ms von 2019 an sechs Türen verteilen', art: `${A}q-mms` },
  regie: fuehrung({ schritte: [{ ch: 'abcdef', text: 'Tüte abgeben: ' }], reden: null }), // Reihenfolge frei, die Spur zeigt die nächste Tür
  intro: 'Halloween in Worringen, und Ramona hat noch drei Kartons M&Ms von 2019: endlich ein Anlass. Die Trollkids haben gemerkt, was in den Tüten ist, und wollen umtauschen.',
  hint: 'Leg vor sechs Haustüren je eine Tüte, die Reihenfolge ist frei. Die Spur zeigt die nächste Tür. Lauf den Trollkids davon.',
  tipps: [
    { id: 'm10-trollkid', wann: { gegner: 'm10-trollkid', r: 12 }, sagt: 'Trollkids wissen immer, wo Ramona ist, sind aber langsamer. Erst Abstand holen, dann abgeben: Jede Tür kostet drei Sekunden.' },
    { id: 'm10-gasse', wann: { wenn: st => { const u = st.units[0]; return st.doors.find(d => Math.hypot(d.x + 0.5 - u.x, d.y + 0.5 - u.y) < 5); } }, sagt: 'Ein Gartentor. Geh durch und tippe es an, dann ist es zu, und die Trollkids müssen außen herum.' },
    { id: 'm10-dreimal', wann: { erwischt: 1 }, sagt: 'Beim dritten Mal geht es zurück zur letzten Tür. Abgegebene Tüten bleiben abgegeben.' },
  ],
  texts: {
    success: 'Sechs Türen, sechs Tüten, kein einziges M&M von 2019 mehr im Haus. Ramona rechnet nach: „Nächstes Jahr sind die von 2020 dran.“ Hinter ihr geht in sechs Häusern gleichzeitig das Licht aus.',
    fail: 'Die M&Ms von 2019 bleiben im Vorrat. Sie werden nicht schlechter.',
    thrown: 'Die Trollkids haben Ramona umzingelt und fordern Umtausch. Sie rettet sich zurück zur letzten Tür.',
  },
  lines: {
    hildegard: { talk: ['Kind, komm mal her! Bei mir gibt es Äpfel statt Süßes.', 'Du verteilst die von 2019? Die hab ich dir doch damals geschenkt.', 'Die Kinder von heute. Früher gab es eine Mandarine, und gut war.'] },
    micha: { talk: ['Ich geh als Zombie. Also wie immer nach einer Nacht am Controller.', 'Hast du auch was für mich? Ich hab seit fünf nichts gegessen.', 'Warte. Nur noch die eine Runde.'] },
    viktor: { talk: ['Ich bin als ich selbst verkleidet. Das ist am logischsten.', 'M&Ms laufen nicht ab. Zucker ist ein Konservierungsmittel. Lass uns das ausdiskutieren.', 'Süßes oder Saures ist eine falsche Alternative.'] },
    stefan: { talk: ['Süßigkeiten gehören vergesellschaftet. Ich hab ein Flugblatt dazu.', 'Halloween ist ein Werkzeug der Zuckerindustrie. Unterschreib hier.', 'Verteilen ist gut. Aber wer kontrolliert die Verteilung?'] },
    tante: { talk: ['Die Ramona! Hast du auch was ohne Zucker?', 'Von 2019? Das war ein guter Jahrgang.', 'Komm rein, ich zeig dir meine Kürbisse.'] },
  },
  legend: {
    a: { ...TUER, name: 'Haustür Nr. 4', say: 'Für jeden zwei. Die sind von 2019, die haben Charakter.' },
    b: { ...TUER, name: 'Haustür Nr. 11', say: 'Alles muss raus. Auch an Halloween.' },
    c: { ...TUER, name: 'Haustür Nr. 17', say: 'Abgelaufen? Gereift. Wie guter Käse.' },
    d: { ...TUER, name: 'Haustür Nr. 23', say: 'Drei Tüten zum Preis von fünf. Heute geschenkt.' },
    e: { ...TUER, name: 'Haustür Nr. 30', say: 'Die Farbe geht nicht mehr ab. Das ist Qualität.' },
    f: { ...TUER, name: 'Haustür Nr. 38', say: 'Feierabend ist erst, wenn die Kartons leer sind.' },
    // Fundstücke (zählen nicht zum Ziel)
    u: { art: `${A}q-kuerbis`, name: 'Kürbis vor Hildegards Tür', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Hat Hildegard geschnitzt. Sieht aus wie Christian, wenn der Kurs fällt.' },
    v: { art: 'q-kiste', name: 'Ramonas Vorratskiste', ms: 2000, quiet: true, done: 'Nachgezählt.', say: '„Mindestens haltbar bis 03/2019.“ Mindestens. Da steht nicht höchstens.' },
  },
  layouts: [{
    id: 'worringen', name: 'Worringen', gate: [2, 35],
    map: worringen().room(1, 36, 3, 38, 'P')
      .put('a', [12, 11]).put('b', [27, 4]).put('c', [45, 9]).put('d', [56, 23]).put('e', [37, 27]).put('f', [19, 21])
      .put('u', [8, 23]).put('v', [4, 33])
      .rows(),
    variants: [{
      id: 'abend', name: 'Früher Abend', desc: 'Drei Trollkids, eins nach dem anderen: Das erste kommt von der Ecke unten rechts, das zweite von oben rechts, das dritte von oben links. Hildegard verteilt auf der Hauptstraße Äpfel, Micha steht als Zombie an der Hecke, und eine Nachbarin wartet an ihrer Ecke auf Besuch.',
      enemies: [
        { type: 'm10-trollkid', at: [61, 37], dir: 180, start: 8000 },
        { type: 'm10-trollkid', at: [61, 2], dir: 180, start: 30_000 },
        { type: 'm10-trollkid', at: [2, 2], dir: 0, start: 60_000 },
        { type: 'hildegard', at: [10, 25], dir: 0, patrol: [[10, 25, 3000, 0], [28, 25, 3000, 180]] },
        { type: 'micha', at: [33, 20], dir: 90, look: [90, 270] },
        { type: 'tante', at: [47, 5], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'bande', name: 'Die ganze Bande', desc: 'Vier Trollkids aus vier Richtungen, und zwei Familien sind umgezogen: Nr. 11 und Nr. 23 hängen jetzt an anderen Türen. Hildegard steht an der oberen Kreuzung, Viktor geht als er selbst, und Stefan verteilt Flugblätter gegen Süßigkeiten.',
      patch: [[27, 4, '#'], [21, 11, 'b'], [56, 23, '#'], [51, 15, 'd']],
      enemies: [
        { type: 'm10-trollkid', at: [61, 37], dir: 180, start: 8000 },
        { type: 'm10-trollkid', at: [61, 2], dir: 180, start: 20_000 },
        { type: 'm10-trollkid', at: [2, 2], dir: 0, start: 35_000 },
        { type: 'm10-trollkid', at: [31, 14], dir: 90, start: 50_000 },
        { type: 'hildegard', at: [40, 13], dir: 180, look: [180, 0, 90] },
        { type: 'viktor', at: [18, 33], dir: 270, look: [270, 90] },
        { type: 'stefan', at: [47, 26], dir: 180, look: [180, 0] },
      ],
    }],
  }],
};

// ---------- 6: Hildegards Hexenküche (bis zu vier Rüther, Hildegards Haus an Halloween) ----------
// Teller-Mechanik aus Zingst, mit Hildegard als Wache: Auf dem Esstisch steht Kürbissuppe, jeder trägt einen Teller. Wer gesehen wird,
// bekommt Nachschlag (+1 Teller). Ablageorte: Spüle und Gäste-WC (mit Pause), Blumenkübel und ausgehöhlter Kürbis (je zwei Teller),
// Regentonne im Hof (beliebig viele, aber weit). Viktor isst einen Teller einfach auf.
const ABLAGE = { ms: 600, ablage: true, needs: 'suppe', quiet: true };
const TELLER = { thing: 'suppe', mitnehmen: { viktor: 1 }, more: 'Nachschlag! +1 Teller', mitText: 'Viktor isst einen Teller einfach auf. Ungeschlagen logisch: Suppe ist Suppe.' };
// Tragen mehrere etwas, bleibt die Spur bei dem, den sie gerade führt, bis er es los ist
const einer = (st, l) => { const u = l.find(x => x.i === st.regie.wer); return u ? [u] : l; };
// Wer einen Teller trägt, wird zum nächsten freien Ablageort geführt, sonst geht es zum Esstisch. SICHER = Orte, zu denen der Weg nicht an
// einer Wache vorbeiführt; zu den anderen zeigt die Spur nur, wenn dort gerade nichts frei ist
const SICHER = { ersterGang: 'bclg', nachschlag: 'bc' };
const ablageFrei = (st, o) => st.legend[o.ch].ablage && o.cdUntil <= st.time && o.count < st.legend[o.ch].n;
const suppeOrte = st => { const frei = st.objs.filter(o => o.kind === 'obj' && ablageFrei(st, o)), ruhig = frei.filter(o => SICHER[st.variantId].includes(o.ch)); return ruhig.length ? ruhig : frei; };
const suppeZiele = st => { const traeger = einer(st, st.units.filter(u => u.thing === 'suppe')); return traeger.length ? traeger.flatMap(u => suppeOrte(st).map(o => ({ ...o, wer: u.i }))) : st.objs.filter(o => o.ch === 't'); };
const hexenkueche = {
  ...BASIS, id: 'm10-hexenkueche', name: 'Hildegards Hexenküche', place: 'Hildegards Haus, Halloween', theme: 'm10-hexenhaus', units: 4,
  objective: { type: 'teller', label: 'Kürbissuppe loswerden', art: `${A}q-suppe` },
  teller: { ...TELLER, n: 6, max: 12 },
  regie: fuehrung({ reden: null, schritte: [{ text: (st, z) => (z && z.ch !== 't' ? `Suppe loswerden: ${st.legend[z.ch].name}` : 'Teller holen: Esstisch'), ziele: suppeZiele, fertig: st => st.objective.done >= st.objective.min }] }),
  intro: 'Hildegard hat sich als Hexe verkleidet und Kürbissuppe gekocht, zwölf Liter. Sie schmeckt, wie sie riecht. Die Familie muss ihre Teller unauffällig loswerden.',
  hint: 'Teller am Esstisch holen und ungesehen auskippen, die Spur zeigt den nächsten Ort. Wer gesehen wird, bekommt Nachschlag.',
  tipps: [
    { id: 'm10-kessel', wann: { ab: 2000 }, sagt: 'Rührt Hildegard im Kessel, sieht sie nichts. Dann holen und los.' },
    { id: 'm10-ablage', wann: { hand: 'suppe' }, sagt: 'Spüle und Gäste-WC brauchen nach jedem Teller eine Pause, in Blumenkübel und Kürbis passen je zwei.' },
    { id: 'm10-viktorisst', wann: { wenn: st => { const u = st.units.find(x => x.id === 'viktor'); return u && !st.teller.taken.viktor && st.time > 6000 && { x: u.x, y: u.y }; } }, sagt: 'Viktor isst einen Teller am Tisch einfach auf.' },
    { id: 'm10-nachschlag', wann: { erwischt: 1 }, sagt: 'Nachschlag, ein Teller mehr. Bei zu viel Nachschlag biegt sich der Tisch, und die Mission ist vorbei.' },
  ],
  texts: {
    success: 'Alle Teller leer. Hildegard strahlt unter dem Hexenhut: „Seht ihr, es schmeckt euch doch!“ Nächstes Jahr kocht sie die doppelte Menge. Die Geranie im Flur ist seit heute orange.',
    fail: 'Es ist noch Suppe da.',
    teller: 'Der Tisch biegt sich unter den Tellern. Hildegard holt den zweiten Kessel: „Ich hab noch zwölf Liter eingefroren.“',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Schmeckt es dir nicht?', 'Wer läuft da mit dem guten Teller rum?'],
      nachschlag: ['Schon leer? Dann schmeckt es dir! Hier, noch eine Kelle.', 'Du hast ja gar nichts mehr! Nachschlag, Junge!', 'Kürbis ist gesund. Du kriegst noch was, du bist so dünn.'],
      talk: ['Junge, komm mal her! Probier mal, ob Salz fehlt.', 'Das Rezept ist von meiner Mutter. Die hat auch nie abgeschmeckt.'],
      calm: ['Ich rühr mal weiter.', 'Es ist genug für alle da. Für alle.'],
    },
    tante: { sus: ['Wo willst du denn mit dem Teller hin?'], nachschlag: ['Die Hildegard kocht so gut! Nimm noch, Kind!', 'Leerer Teller? Hildegard! Der Junge will noch!'], talk: ['Früher gab es das jeden Sonntag. Wir haben es geliebt. Mussten wir.'], calm: ['Ich nehm auch noch einen Löffel.'] },
  },
  things: { suppe: { art: `${A}q-suppe`, label: 'Teller Kürbissuppe' } },
  legend: {
    t: { art: `${A}q-suppe`, name: 'Esstisch mit Kürbissuppe', ms: 400, tisch: true, gives: 'suppe', quiet: true },
    s: { ...ABLAGE, art: `${A}q-spuele`, name: 'Spüle', n: 99, cd: 9000, done: 'Gluck, gluck.' },
    c: { ...ABLAGE, art: `${A}q-klo`, name: 'Gäste-WC', n: 99, cd: 7000, done: 'Gespült.' },
    b: { ...ABLAGE, art: 'q-kuebel', name: 'Blumenkübel im Flur', n: 2, done: 'Die Geranie wird orange.' },
    l: { ...ABLAGE, art: `${A}q-kuerbis`, name: 'Ausgehöhlter Kürbis', n: 2, done: 'Zurück in den Kürbis.' },
    g: { ...ABLAGE, art: `${A}q-regentonne`, name: 'Regentonne im Hof', n: 99, done: 'Platsch.' },
    // Fundstücke (zählen nicht zum Ziel)
    h: { art: `${A}q-kessel`, name: 'Hildegards Hexenkessel', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Zwölf Liter für fünf Personen. „Dann könnt ihr euch was mitnehmen.“' },
    f: { art: 'q-zettel', name: 'Rezeptbuch', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Kürbissuppe für zwölf: ein Kürbis, zwölf Liter Wasser, Liebe.“ Mehr steht da nicht.' },
  },
  layouts: [{
    id: 'haus', name: 'Hildegards Haus', gate: [28, 7], outdoor: HOF,
    map: haus().room(25, 1, 27, 3, 'P')
      .put('t', [17, 4]).put('s', [3, 1]).put('c', [12, 21]).put('b', [24, 10]).put('l', [33, 24]).put('g', [10, 30]).put('h', [9, 1]).put('f', [1, 5])
      .rows(),
    variants: [{
      id: 'ersterGang', name: 'Erster Gang', desc: 'Sechs Teller. Hildegard pendelt zwischen Kessel und Esstisch und rührt zwischendurch um. Eine Tante sitzt im Flur und passt auf, dass alle aufessen.',
      enemies: [
        { type: 'hildegard', at: [6, 4], dir: 0, takt: { a: 9000, b: 5000, dir: 270 }, patrol: [[6, 4, 4000, 0], [13, 7, 5000, 0]] },
        { type: 'tante', at: [40, 11], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'nachschlag', name: 'Nachschlag für alle', desc: 'Acht Teller. Hildegard steht am Kopf des Tischs und schaut reihum; nur wenn sie im Kessel rührt, schaut sie weg. Die Tante dreht im Hof ihre Runde und passt auf, dass keiner etwas wegschüttet.',
      over: { teller: { ...TELLER, n: 8, max: 14 } },
      enemies: [
        { type: 'hildegard', at: [13, 2], dir: 0, look: [0, 90, 0, 180], takt: { a: 8000, b: 5000, dir: 270 } },
        { type: 'tante', at: [8, 25], dir: 0, patrol: [[8, 25, 3000, 0], [38, 25, 3000, 180]] },
      ],
    }],
  }],
};

// ---------- 7: Finale am 31.10.: Halloween-Party auf der Schanze (alle fünf Rüther, Rütherschanze bei Nacht) ----------
// Acht Ziele, alle gleichzeitig (do zählt live): Hexenbowle ansetzen, drei Kürbislaternen an der Schanze anzünden, je zwei
// Feuerwerksbatterien in Grün und Lila auf dem Abschussfeld zünden (Batterie aus dem Bollerwagen holen, Lunte per fuse: der Knall
// lockt Wachen an). Stefan pustet Laternen wieder aus (resets), das Ordnungsamt nimmt Batterien ab (confiscate).
const ZUENDEN = { ms: 3500, quiet: true, needs: 'batterie', goal: true, done: 'Die Lunte brennt!' };
// Acht Ziele, die Reihenfolge der Anzeige: Bowle und Batterien, zuletzt die Laternen (Stefan pustet sie aus, höchstens zweimal)
const offen = (st, chs) => st.objs.filter(o => o.kind === 'obj' && chs.includes(o.ch) && !o.count);
const partyZiele = st => {
  const hin = u => u.intent?.obj ?? u.busy?.obj, hat = u => u.thing === 'batterie';
  // ein Ziel, zu dem schon ein anderer unterwegs ist, braucht keinen zweiten; wer läuft oder arbeitet, behält seines
  const fuer = (u, l) => { const eigen = l.filter(o => o.id === hin(u)), rest = l.filter(o => !st.units.some(x => x !== u && hin(x) === o.id)); return (eigen.length ? eigen : rest).map(o => ({ ...o, wer: u.i })); };
  const plaetze = offen(st, 'gl'), bowle = offen(st, 'b'), wagen = st.objs.filter(o => o.ch === 'c');
  const holen = st.units.filter(u => hat(u) || hin(u) === wagen[0].id).length < plaetze.length; // liegt noch keiner für jeden Platz bereit?
  const l = st.units.flatMap(u => (hat(u) && plaetze.length ? fuer(u, plaetze) : !plaetze.length && !bowle.length ? fuer(u, offen(st, 'q')) : [...fuer(u, bowle), ...(holen || hin(u) === wagen[0].id ? wagen.map(o => ({ ...o, wer: u.i })) : [])]));
  // geführt wird, wer gerade nichts zu tun hat, erst die mit einer Batterie: So bekommen alle nacheinander etwas in die Hand
  const steht = l.filter(o => { const u = st.units[o.wer]; return !u.path.length && !u.intent && !u.busy && !u.held; });
  return [steht.filter(o => hat(st.units[o.wer])), steht.filter(o => o.ch === 'b'), steht, l.filter(o => o.wer === st.regie.wer), l].find(x => x.length) || [];
};
const PARTY_TEXT = { b: 'Bowle ansetzen: Stehtisch, links oben', c: 'Batterie holen: Bollerwagen, Parkplatz', g: 'Batterie zünden: Platz Grün, ganz rechts', l: 'Batterie zünden: Platz Lila, ganz rechts', q: 'Laterne anzünden: vor der Schanze' };
const party = {
  ...BASIS, id: 'm10-party', name: 'Halloween-Party auf der Schanze', place: 'Rütherschanze, 31. Oktober', theme: 'm10-schanze', units: 5, dark: true, sight: 1.4,
  objective: { type: 'do', label: 'Party vorbereiten und das Feuerwerk zünden', art: `${A}q-batterie-gruen` },
  regie: fuehrung({ schritte: [{ text: (st, z) => PARTY_TEXT[z?.ch] || 'Party vorbereiten', ziele: partyZiele, fertig: st => st.objective.done >= st.objective.min }] }),
  intro: 'Halloween-Party auf der Schanze, alle im Kostüm, Viktor als er selbst. Bis Mitternacht fehlen noch die Hexenbowle, vier Batterien Feuerwerk in Grün und Lila und drei Kürbislaternen.',
  hint: 'Folgt der Spur: erst Bowle und Batterien, zum Schluss die Laternen. Teilt euch auf, sonst wird es Allerheiligen.',
  tipps: [
    { id: 'm10-batterie', wann: { hand: 'batterie' }, sagt: 'Das Ordnungsamt will nur Batterien. Schreibt es im Block, sieht es nichts. Im Bollerwagen liegt Nachschub.' },
    { id: 'm10-knall', wann: { getan: 'gl' }, sagt: 'Gleich knallt es, und der Knall lockt Wachen an. Weg da.' },
    { id: 'm10-stefan', wann: { getan: 'q' }, sagt: 'Stefan pustet Laternen aus, an denen er vorbeikommt. Zündet sie an, sobald er weg ist.' },
    { id: 'm10-nebel', wann: { nah: 'n' }, sagt: 'Die Nebelmaschine lockt alle in Hörweite an.' },
  ],
  texts: {
    success: 'Mitternacht. Zwei Batterien Grün, zwei Batterien Lila, und über der Schanze brennt der Himmel. Hildegard verteilt Bowle, Christian erklärt dem Ordnungsamt, dass Vampire nachts steuerfrei sind, und der Kostümpreis geht an Viktor. Er ist als er selbst gekommen.',
    fail: 'Die Schanze bleibt dunkel.',
  },
  lines: {
    stefan: {
      sus: ['Moment. Ist das offenes Feuer?'],
      talk: ['Feuerwerk ist Geldverbrennung. Das Geld könnte man umverteilen.', 'Ich bin als Gespenst des Kommunismus da. Das ist kein Kostüm.', 'Kerzen im Kürbis, während andere im Dunkeln sitzen. Denk mal drüber nach.'],
      reset: ['Kerzen im Kürbis sind Ressourcenverschwendung. Aus.', 'Offenes Feuer. Das bringe ich ins Plenum ein.'],
      calm: ['Erst mal ’n Bulletproof Coffee.'],
    },
    ordnungsamt: {
      sus: ['Moment. Was haben wir denn da?'],
      talk: ['Feuerwerk ist für Silvester zugelassen. Heute ist der 31. Oktober.', 'Ist die Veranstaltung angemeldet? Und der Nebel?', 'Kostüm oder nicht: Ausweis, bitte.'],
      take: ['Kategorie F2, im Oktober. Das ist beschlagnahmt.', 'Die Batterie bleibt hier. Quittung kommt per Post.'],
      help: ['Sind Sie der Veranstalter? Dann bleiben Sie mal stehen.', 'Der Bollerwagen parkt nicht zufällig in der Feuerwehrzufahrt?'],
      calm: ['Weitermachen. Aber leise.'],
    },
    tante: { talk: ['Das ist ja lauter als Silvester! Ich rufe das Ordnungsamt.', 'Die Hildegard als Hexe! Steht ihr gut.', 'Früher hat man an Halloween einfach das Licht ausgemacht.'] },
  },
  things: { batterie: { art: `${A}q-batterie-gruen`, label: 'Feuerwerksbatterie', slow: 0.85 } },
  legend: {
    c: { art: 'q-kiste', name: 'Bollerwagen mit Feuerwerk', ms: 1500, quiet: true, gives: 'batterie', say: 'Grün und Lila. Wie an Silvester, nur gruseliger.' },
    g: { ...ZUENDEN, art: `${A}q-batterie-gruen`, name: 'Abschussplatz Grün', fuse: { ms: 6000, r: 10, text: 'GRÜN!' } },
    l: { ...ZUENDEN, art: `${A}q-batterie-lila`, name: 'Abschussplatz Lila', fuse: { ms: 6000, r: 10, text: 'LILA!' } },
    q: { art: `${A}q-kuerbis`, name: 'Kürbislaterne', ms: 2500, quiet: true, goal: true, done: 'Brennt!' },
    b: { art: `${A}q-bowle`, name: 'Hexenbowle', ms: 3500, quiet: true, goal: true, done: 'Angesetzt!', say: 'Grün, blubbert, riecht nach Waldmeister. Hoffentlich.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    n: { art: `${A}q-nebel`, name: 'Nebelmaschine', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 21, text: 'PFFFFT! NEBEL!' }, done: 'Gleich nebelt es.', say: 'Im Nebel sieht das Ordnungsamt nur noch sich selbst.' },
    f: { art: 'q-zettel', name: 'Kostümliste an der Schanze', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Hexe, Vampir, Frankenstein, Mumie. Bei Viktor steht: „kommt als er selbst“.' },
    h: { art: 'q-schuessel', name: 'Hildegards Buffet', ms: 2000, quiet: true, done: 'Probiert.', say: 'Kürbissuppe. Schon wieder. Diesmal mit Spinnen aus Lakritz.' },
  },
  layouts: [{
    id: 'schanze', name: 'Rütherschanze', gate: [5, 26],
    map: schanze().room(2, 27, 4, 29, 'P')
      .put('c', [7, 28]).put('g', [40, 5], [44, 9]).put('l', [40, 26], [44, 22]).put('q', [19, 8], [24, 8], [28, 8]).put('b', [8, 13])
      .put('n', [14, 16]).put('f', [18, 7]).put('h', [6, 6])
      .rows(),
    variants: [{
      id: 'mitternacht', name: 'Kurz vor Mitternacht', desc: 'Stefan läuft vor der Schanze auf und ab und pustet Kerzen aus. Das Ordnungsamt dreht seine Runde über das Abschussfeld, und eine Nachbarin steht am Parkplatz und zählt Autos.',
      enemies: [
        { type: 'stefan', at: [16, 9], dir: 0, resets: 'q', resetMax: 2, patrol: [[16, 9, 3000, 0], [31, 9, 3000, 180]] },
        { type: 'ordnungsamt', at: [39, 6], dir: 0, always: false, takt: { a: 5000, b: 8000 }, patrol: [[39, 6, 2500, 90], [45, 6], [45, 25, 2500, 270], [39, 25]] },
        { type: 'tante', at: [14, 25], dir: 180, look: [180, 270], takt: { a: 3500, b: 8500, dir: 0 } },
      ],
    }, {
      id: 'nachbarn', name: 'Die Nachbarn beschweren sich', desc: 'Zwei Streifen vom Ordnungsamt: eine auf dem Abschussfeld, eine quer über die Wiese. Die Nachbarin läuft am Parkplatz auf und ab, Stefan pustet weiter Kerzen aus.',
      enemies: [
        { type: 'stefan', at: [31, 9], dir: 180, resets: 'q', resetMax: 2, patrol: [[31, 9, 3000, 180], [16, 9, 3000, 0]] },
        { type: 'ordnungsamt', at: [45, 25], dir: 270, always: false, takt: { a: 5000, b: 8000 }, patrol: [[45, 25, 2500, 270], [45, 6], [39, 6, 2500, 90], [39, 25]] },
        { type: 'ordnungsamt', at: [10, 14], dir: 0, always: false, takt: { a: 5000, b: 8000 }, patrol: [[10, 14, 3000, 0], [32, 18, 3000, 180]] },
        { type: 'tante', at: [9, 24], dir: 0, patrol: [[9, 24, 3000, 270], [18, 24, 3000, 270]], takt: { a: 3500, b: 8500, dir: 270 } },
      ],
    }],
  }],
};

export const HALLOWEEN = [suesses, hexenkueche, party];
