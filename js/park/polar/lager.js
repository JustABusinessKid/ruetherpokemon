// Park-Welt, Paket „polar“: das Forschungslager mit vier Mitmachstationen (Detailbuch: „Eisbohrkern untersuchen, Funkgerät bedienen, Polarlicht mit den Händen steuern, Spuren lesen“).
// Bohrkern: bohren und die Schicht deuten · Funk: vier Kanäle, einer bringt Schokolade, einer liest die Zentrale vor · Polarlicht: Gesten stellen die echte Decke (decke.js) ·
// Spuren: vier Fährten bestimmen, dann findet sich eine fünfte. Wer alles kann, bekommt von Dr. Edda Frost Ausweis und Jacken.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { tagesart } from '../wetter.js';
import { stoerfaelle, dichte, parkuhr } from '../simwelt.js';
import { heutezeit, imBetrieb, uhrwort } from '../oeffnung.js';
import { P, BILD, ALBUM, FARBEN, fund, st, strich, grad, wirke } from './grund.js';
import { KALT } from './kaelte.js';
import { decke, stelleDecke } from './decke.js';

const H = 'park-polarhalle', L = `${H}.forschungslager`;
export const TEILE = ['bohrkern', 'funk', 'krone', 'spurenleser'];
const NAME = { bohrkern: 'der Bohrkern', funk: 'das Funkgerät', krone: 'das Polarlicht', spurenleser: 'die Spuren' };
const kann = (k, t) => k.s.alben[ALBUM]?.[P(`e-${t}`)] != null;
export const offene = k => TEILE.filter(t => !kann(k, t));
export const zeig = { bohrt: 0, geste: null, gesteAb: 0, fuchs: null }; // was die Bildschicht zeigen soll, nicht gespeichert. bohrt: zählt Bohrungen, geste mit gesteAb (ms der Welt), fuchs: 'weg' (erschrocken) | 'bleibt'

// ---------- Eisbohrkern ----------
const KERN = {
  1: { m: 'zwei', jahr: '30 Jahre', frage: 'Weißer Schnee, dann eine klare Schicht wie Glas, dann wieder Weiß.', wahl: [['Im Sommer angetaut, wieder gefroren', true, 'Richtig. Ein warmer Sommer, eingefroren und aufgehoben.'], ['Da hat jemand Wasser verschüttet', false, 'Edda sieht euch lange an. „In zwei Metern Tiefe. Vor dreißig Jahren.“'], ['Das ist wirklich Glas', false, 'Es ist kein Glas. Edda hat beides schon einmal verwechselt. Beim Trinken.']] },
  2: { m: 'neun', jahr: '240 Jahre', frage: 'Mitten im Weiß liegt ein schmaler schwarzer Streifen.', wahl: [['Asche von einem Vulkan', true, 'Richtig. Ein Ausbruch, tausend Kilometer weit weg, und hier liegt er als Strich.'], ['Kohlenstaub aus dem Reich der Maschinen', false, '„Der liegt oben“, sagt Edda. „Den wische ich jeden Morgen weg.“'], ['Lakritz', false, 'Edda schreibt „Lakritz“ in die Liste. Darüber stehen noch sieben andere.']] },
  3: { m: 'dreißig', jahr: '1.100 Jahre', frage: 'Das Eis ist klar und voller winziger Blasen. Es knistert, wenn man es ans Ohr hält.', wahl: [['Luft von damals, die herauskommt', true, 'Richtig. Tausend Jahre alte Luft. Ihr seid die Ersten, die sie einatmen.'], ['Kohlensäure', false, 'Edda hält das Glas dagegen. „Nein. Aber man kann es so benutzen.“'], ['Es lebt etwas darin', false, 'Alle treten einen Schritt zurück. Edda auch, aus Höflichkeit.']] },
};
export const BOHRT = { 1: 3, 2: 6, 3: 12 }; // Urlaubsminuten je Tiefe: So lange läuft die Uhr im Zeitraffer
const heute = k => { const b = st(k).bohrung; if (b.tag !== k.l.tag) { b.tag = k.l.tag; b.tiefe = []; } return b.tiefe; };
const bohren = n => ({ text: `${{ 1: 'Zwei', 2: 'Neun', 3: 'Dreißig' }[n]} Meter tief bohren${k0(n)}`, wenn: k => !heute(k).includes(n), zeige: 'immer', sperre: 'Das Loch ist heute schon gebohrt.', wirkung: k => { heute(k).push(n); zeig.bohrt++; wirke({ ton: 'spin', effekt: { art: 'bebt' }, dauert: BOHRT[n], zaehle: P('gebohrt'), [KALT]: 5 }, k); }, weiter: `kern-${n}` });
function k0(n) { return { 1: ' (geht schnell)', 2: '', 3: ' (dauert)' }[n]; }
const gedeutet = n => k => { wirke({ flag: P(`kern-${n}`), laune: 4, ton: 'win' }, k); if ([1, 2, 3].every(x => k.s.flags[P(`kern-${x}`)])) wirke(fund('bohrkern'), k); };
const bohrRede = [
  { id: 'anfang', sagt: k => { const n = [1, 2, 3].filter(x => k.s.flags[P(`kern-${x}`)]).length; return n === 3 ? 'Drei Tiefen, drei Rätsel gelöst. Der Bohrer geht trotzdem immer wieder gern.' : `Der Bohrer steht über dem Loch. Je tiefer, desto älter das Eis. ${n ? `Gedeutet: ${n} von 3 Tiefen.` : 'Wer den Kern richtig liest, darf ihn beschriften.'}`; }, wahl: [bohren(1), bohren(2), bohren(3), { text: 'Fertig' }] },
  ...[1, 2, 3].map(n => ({ id: `kern-${n}`, nur: true, sagt: `Der Kern kommt aus ${KERN[n].m} Metern Tiefe, ungefähr ${KERN[n].jahr} alt. ${KERN[n].frage} Was ist das?`, wahl: KERN[n].wahl.map(([text, gut, sagt]) => ({ text, sagt, ...(gut ? { wirkung: gedeutet(n) } : { wirkung: { laune: 1 } }), weiter: 'anfang' })) })),
];

// ---------- Funkgerät ----------
const gehoert = n => ({ flag: P(`kanal-${n}`), zaehle: P('gefunkt'), ton: 'click' });
const allesGehoert = k => { if ([1, 2, 3, 4].every(n => k.s.flags[P(`kanal-${n}`)])) wirke(fund('funk'), k); };
export function meldung(k) { // Kanal 1: was die Zentrale gerade wirklich weiß
  const S = stoerfaelle(k), u = parkuhr(k), d = dichte(k, 'polar');
  if (S.length) return `„Zentrale an alle: ${S[0].name}, ${S[0].ort.name || 'Ort folgt'}. ${S[0].text} Ende.“`;
  if (u && d) return `„Hier Zentrale, ${u.zeit} Uhr. Polarlichterwelt: ${d.personen.toLocaleString('de-DE')} Gäste, Halle ${Math.round(grad(k))} Grad. Keine Störung. Ende.“`;
  return '„Hier Zentrale. Alles ruhig. Verdächtig ruhig. Ende.“';
}
const MORGEN = { sonne: 'Morgen klar und kalt. Sonne ohne Wirkung.', regen: 'Morgen Schauer. Nehmen Sie etwas mit, das wasserdicht ist. Oder Humor.', schnee: 'Morgen Schnee, lange und in groß.', gewitter: 'Morgen Nachmittag Gewitter. Wer dann auf dem Turm steht, steht dort nicht lange.' };
const STURMWIND = ['„Hier Kapitän Sturmwind, Position Hafenbecken. Tiefgang ein Meter. Lage: dramatisch.“', '„Sturmwind an Polar: Habe Eis gesichtet. Steuerbord. In der Waffel. Ende.“', '„Ein Kapitän verlässt sein Schiff nie. Außer zur Mittagspause. Ende.“'];
const funkRede = [
  { id: 'funk', sagt: k => { const n = [1, 2, 3, 4].filter(x => k.s.flags[P(`kanal-${x}`)]).length; return n < 4 ? `Es rauscht. Vier Kanäle, ${n} davon habt ihr gehört.` : 'Es rauscht. Vier Kanäle, und bei allen kennt man jetzt eure Stimme.'; }, wahl: [
    { text: 'Kanal 1: Zentrale', wirkung: [{ wirkung: gehoert(1) }, { wirkung: allesGehoert }], sagt: meldung, weiter: 'funk' },
    { text: 'Kanal 2: Wetterwarte', wirkung: [{ wirkung: gehoert(2) }, { wirkung: allesGehoert }], sagt: k => `„Wetterwarte. ${MORGEN[tagesart(k.l.tag + 1)]} Ende.“`, weiter: 'funk' },
    { text: 'Kanal 3: Hafen', wirkung: [{ wirkung: gehoert(3) }, { wirkung: allesGehoert }], sagt: k => STURMWIND[k.l.tag % 3], weiter: 'funk' },
    { text: 'Kanal 4: Bruna, drei heiße Schokoladen', wenn: imBetrieb(570, 1195), zeige: 'immer', sperre: () => `Bruna funkt von ${uhrwort(heutezeit(570))} bis ${uhrwort(heutezeit(1200))}.`, wirkung: [{ wirkung: gehoert(4) }, { wirkung: allesGehoert }, { wirkung: strich('Schokolade ins Lager', 4.5, 3) }, { wirkung: { zaehle: P('schoko'), besuch: { figur: P('nils'), ruft: 'Kanne kommt! Dreimal heiß!', rede: [
      { sagt: 'Bruna sagt, ich soll sagen: Es steht auf dem Deckel. Und dass ihr die Tassen zurückbringt. Das sagt sie immer.', wirkung: { [KALT]: -60, laune: 6, satt: 6, zustand: { [P('aufgewaermt')]: 90 }, ...fund('kanne') }, wahl: [{ text: 'Danke, Nils' }] }] } } }] },
    { text: 'Am Knopf drehen, bis etwas kommt', chance: { kunst: 'technik', basis: 0.4 }, gut: { sagt: 'Ganz unten, zwischen zwei Kanälen: Atmen. Ein Schnuppern. Dann ein kurzes, helles Bellen. Nils schwört, dass da kein Sender ist.', wirkung: { flag: P('bellen'), ...fund('bellen') }, weiter: 'funk' }, schlecht: { sagt: 'Rauschen. Dann Rauschen. Dann eine Frau, die „Vanille“ sagt. Dann Rauschen.', weiter: 'funk' } },
    { text: 'Auflegen' }] },
];

// ---------- Polarlicht mit den Händen ----------
let folge = []; // die letzten Gesten
const FOLGE = ['heben', 'wiegen', 'hoch'];
const geste = (id, text, x, sagt) => ({ text, wirkung: k => {
  folge = [...folge, id].slice(-3); zeig.geste = id; zeig.gesteAb = k.l.ms;
  const krone = folge.join() === FOLGE.join();
  stelleDecke(st(k), k.l, krone ? { form: 'krone', farbe: 'gruen' } : x);
  wirke({ zaehle: P('geste'), ton: krone ? 'levelup' : 'wave', laune: 1 }, k);
  if (krone) { folge = []; wirke([{ wirkung: { laune: 8, tagebuch: 'In der Polarhalle eine Krone aus Polarlicht gemacht. Mit den Händen.', effekt: [{ art: 'jubelt', r: 9 }, { art: 'steigt', was: 'stern', gruppe: true, n: 8 }] } }, { wirkung: fund('krone') }], k); }
  k.polarKrone = krone;
}, sagt: k => (k.polarKrone ? 'Die Vorhänge laufen über euch zusammen, Strahlen in alle Richtungen: eine Krone. Die ganze Halle schaut nach oben. Dann schaut sie zu euch.' : sagt), weiter: 'licht' });
const FN = { gruen: 'Grün', blau: 'Blau', violett: 'Violett' }, FS = { gruen: 'Grün. So sieht es am häufigsten aus, wenn es echt ist.', blau: 'Blau, tief und kalt. Es sieht aus wie das Geräusch von Schnee.', violett: 'Violett. Das gibt es selten. Hier gibt es das auf Wunsch.' };
const naechste = k => FARBEN[(FARBEN.indexOf(decke(k.l, st(k).decke).farbe) + 1) % 3];
const gesten = [
  geste('heben', 'Langsam die Arme heben', { form: 'vorhang' }, 'Die Decke zieht sich hoch, ein Vorhang aus Licht.'),
  geste('wiegen', 'Hin und her wiegen', { form: 'welle' }, 'Das Licht wiegt mit, eine halbe Sekunde später. Wie ein Tanzpartner, der gut zuhört.'),
  geste('hoch', 'Beide Arme hoch', { form: 'ruhig' }, 'Alles fließt auseinander und wird still. Da fehlte noch etwas davor.'),
  { text: k => `An die nächste Säule fassen: ${FN[naechste(k)]}`, wirkung: k => { const f = naechste(k); folge = []; zeig.geste = f; zeig.gesteAb = k.l.ms; stelleDecke(st(k), k.l, { farbe: f }); k.polarFarbe = f; wirke({ zaehle: P('geste'), ton: 'wave', laune: 1 }, k); }, sagt: k => FS[k.polarFarbe], weiter: 'licht' },
  { text: 'Hände in die Taschen' }];
const lichtRede = [ // nach der ersten Bewegung bleibt das Blatt klein: Die Decke soll man sehen
  { id: 'start', sagt: k => (kann(k, 'krone') ? 'Vier Säulen, ein Ring. Über euch wartet die Decke auf die nächste Bewegung.' : 'Vier Säulen, ein Ring am Boden, darüber die Decke. Sie folgt euren Händen. Auf dem Schild steht: „Heben. Wiegen. Beide Arme hoch.“'), wahl: gesten },
  { id: 'licht', nur: true, sagt: k => (kann(k, 'krone') || !folge.length ? '' : folge.at(-1) === 'heben' ? 'Und jetzt wiegen.' : folge.slice(-2).join() === 'heben,wiegen' ? 'Und jetzt beide Arme hoch.' : ''), wahl: gesten },
];

// ---------- Spuren lesen ----------
const TIER = { fuchs: 'Polarfuchs', baer: 'Eisbär', hase: 'Schneehase', rentier: 'Rentier' };
const SPUR = {
  fuchs: ['Vier Zehen, klein, wie an einer Schnur aufgereiht: Jeder Fuß tritt genau in den davor.', 'Richtig. Der Fuchs schnürt. Eine Spur wie mit dem Lineal.'],
  baer: ['Fünf Zehen, so breit wie ein Backblech. Der Abstand zum nächsten Abdruck ist größer als Micha.', 'Richtig. Fünf Zehen hat hier nur der Bär. Man sollte die Spur in die andere Richtung lesen.'],
  hase: ['Zwei kleine Tupfen, davor zwei lange. Dann nichts, dann wieder dasselbe.', 'Richtig. Er landet vorne klein und setzt hinten die großen davor. Der Hase überholt sich selbst.'],
  rentier: ['Zwei halbe Monde nebeneinander, dahinter zwei Punkte.', 'Richtig. Breite Hufe, damit es nicht einsinkt. Schneeschuhe ab Werk.'],
};
const FALSCH = ['Ein guter Tipp. Leider für ein anderes Tier.', 'Das Tier würde sich beschweren.', 'Juni schüttelt den Kopf, bis der Bommel fliegt.'];
const reihe = (id, tag) => Object.keys(TIER).sort((a, b) => rnd(hashStr(id + a), tag) - rnd(hashStr(id + b), tag));
const bestimmt = id => k => { wirke({ flag: P(`spur-${id}`), laune: 4, ton: 'win' }, k); if (Object.keys(TIER).every(t => k.s.flags[P(`spur-${t}`)]) && !k.s.flags[P('fuenfte-da')]) wirke([{ wirkung: { flag: P('fuenfte-da'), sagt: 'Beim Wettermast ist noch eine Fährte. Die steht nicht im Heft.' } }, { wirkung: fund('spurenleser') }], k); };
const spurPunkt = (id, was) => ({ id: P(`spur-${id}`), ort: `${H}.station-spuren`, platz: 'mitmachen', was, name: 'Fährte', zeichen: 'ansehen', ohneMerk: true, rede: [
  { wenn: { flag: P(`spur-${id}`) }, sagt: `${TIER[id]}. ${SPUR[id][1].replace('Richtig. ', '')}` },
  { id: 'frage', sagt: `${SPUR[id][0]} Wer war das?`, wahl: [0, 1, 2, 3].map(i => ({ text: k => TIER[reihe(id, k.l.tag)[i]], wirkung: k => { const t = reihe(id, k.l.tag)[i]; if (t === id) bestimmt(id)(k); k.polarSpur = t === id; }, sagt: k => (k.polarSpur ? SPUR[id][1] : `${TIER[reihe(id, k.l.tag)[i]]}? ${FALSCH[(k.l.tag + i) % 3]}`) })) }] });

export const punkte = [
  { id: P('bohrer'), ort: `${H}.station-bohrkern`, platz: 'geraet', was: 'eisbohrer', name: 'Eisbohrer', zeichen: 'machen', ohneMerk: true, rede: bohrRede },
  { id: P('kernregal'), ort: `${H}.station-bohrkern`, platz: 'mitmachen', name: 'Eisbohrkerne', zeichen: 'ansehen', klein: true, ohneMerk: true, rede: [{ sagt: 'Vier Kerne in Halterungen, mit Zettel. „30 Jahre“, „240 Jahre“, „1.100 Jahre“, „Nils, nicht lecken“.', wahl: [{ text: 'Selbst einen bohren', weiter: 'hin' }, { text: 'Ansehen reicht' }] }, { id: 'hin', nur: true, sagt: 'Der Bohrer steht links daneben, das Dreibein über dem Loch.' }] },
  { id: P('funkgeraet'), ort: `${H}.station-funk`, platz: 'mitmachen', name: 'Funkgerät', zeichen: 'machen', ohneMerk: true, rede: funkRede },
  { id: P('haende'), karte: H, at: [70, 70], name: 'Polarlicht steuern', zeichen: 'machen', ohneMerk: true, rede: lichtRede },
  spurPunkt('fuchs', 'spur-fuchs'), spurPunkt('baer', 'spur-baer'), spurPunkt('hase', 'spur-hase'), spurPunkt('rentier', 'spur-rentier'),
  { id: P('spur-frisch'), karte: H, at: [70, 62], name: 'Frische Fährte', zeichen: 'ansehen', wenn: { flag: P('fuenfte-da') }, rede: [
    { wenn: { flag: P('fuchs-zahm') }, sagt: 'Frisch, wie jede Nacht. Ihr wisst, von wem.' },
    { sagt: 'Vier Zehen, wie an der Schnur. Ein Polarfuchs, und der Schnee ist noch lose. Der Polarfuchs der Ausstellung ist aus Plüsch und festgeschraubt.', wirkung: { flag: P('fuenfte-spur'), ...fund('fuenfte') }, wahl: [{ text: 'Wem gehört die?', sagt: 'Keinem hier. Die Fährte kommt aus der Lichtung und läuft durchs Lager. Tagsüber sind zu viele Leute da. Nach halb neun am Abend wird es still.' }] }] },
];

// ---------- Edda und Nils ----------
const lagerZeit = k => k.orte.has(H);
export const eddaRede = [
  { wenn: k => !lagerZeit(k), sagt: k => (k.l.wetter?.faellt ? 'Schnee. Dahinter ist der Himmel. Ich warte.' : 'Das echte Polarlicht sieht man von hier vielleicht zweimal im Jahrhundert. Ich habe Zeit und eine Thermoskanne.') },
  { wenn: k => !offene(k).length && !k.s.tasche[P('ausweis')], sagt: 'Bohrkern gelesen, Funkgerät überlebt, eine Krone gemacht, vier Fährten bestimmt. Ich darf das nicht oft: Willkommen in der Station. Der Ausweis ist echt. Die Jacken auch.', wirkung: [{ wirkung: { gib: { [P('ausweis')]: 1, [P('jacke')]: 5 }, laune: 12, ton: 'levelup', zaehle: P('forscher'), tagebuch: 'Dr. Edda Frost hat uns in die Forschungsstation aufgenommen. Mit Ausweis und Jacken.' } }, { wirkung: fund('forscher') }], wahl: [{ text: 'Jacken gleich anziehen', wirkung: { trage: P('jacke') }, sagt: 'Sitzt. Jetzt frieren nur noch die anderen.' }, { text: 'Danke, Frau Doktor' }] },
  { sagt: k => { const o = offene(k); return o.length ? (o.length === 4 ? 'Dr. Edda Frost, Eisforschung. Der Name war zuerst da. Vier Stationen, alle zum Anfassen. Wer alle vier schafft, bekommt einen Ausweis und eine warme Jacke.' : `Es ${o.length === 1 ? 'fehlt' : 'fehlen'} noch: ${o.map(t => NAME[t]).join(', ')}. Dann reden wir über den Ausweis.`) : 'Kollegen. Es gibt nichts Neues aus dem Eis. Das ist das Schöne am Eis.'; }, wahl: [
    { text: 'Wie geht das mit dem Bohrkern?', wenn: k => !kann(k, 'bohrkern'), sagt: 'Links steht der Bohrer. Drei Tiefen, drei Rätsel. Klar heißt getaut, schwarz heißt Asche, Blasen heißen Luft.' },
    { text: 'Und das Funkgerät?', wenn: k => !kann(k, 'funk'), sagt: 'Rechts in der Hütte. Alle vier Kanäle einmal hören. Auf der Vier gibt es Schokolade, das ist Wissenschaft mit Anwendung.' },
    { text: 'Wie steuert man das Polarlicht?', wenn: k => !kann(k, 'krone'), sagt: 'In den Ring stellen. Erst die Arme heben, dann wiegen, dann beide Arme hoch. In dieser Reihenfolge macht es eine Krone.' },
    { text: 'Wie liest man Spuren?', wenn: k => !kann(k, 'spurenleser'), sagt: 'Zehen zählen. Vier: Fuchs. Fünf: Bär. Zwei halbe Monde: Rentier. Vorne klein, hinten groß: Hase. Wer Hund sagt, zahlt eine Runde.' },
    { text: 'Heißen Sie wirklich Frost?', sagt: 'Der Hund draußen heißt auch so. Er war zuerst da. Man hat uns einander nicht vorgestellt.' },
    { text: 'Bis später' }] },
];
export const eddaNah = [{ wenn: k => !offene(k).length && !k.s.tasche[P('ausweis')], r: 8, einmal: 'besuch', kommt: true, sagt: 'Einen Moment! Ich habe etwas für Sie.' }, { r: 4, einmal: 'tag', sagt: 'Anfassen erlaubt. Lecken nicht. Fragen Sie Nils.' }];
export const nilsRede = [
  { wenn: { flag: P('bellen') }, einmal: 'immer', sagt: 'Ihr habt es auch gehört, oder? Das Bellen? Edda sagt, das ist die Kühlung. Kühlungen bellen nicht.' },
  { sagt: ['Ich halte Funkwache. Meistens ist es der Kapitän. Er meldet jeden Tag Eis. In der Waffel.', 'Ja, ich habe einmal am Bohrkern geleckt. Er war elfhundert Jahre alt und schmeckte nach Eis.'], wahl: [
    { text: 'Was ist auf den Kanälen?', sagt: 'Eins ist die Zentrale, zwei das Wetter, drei der Kapitän, vier ist Bruna. Die Vier ist die wichtigste. Ich habe ihre Kanne im Zelt.' },
    { text: 'Und dazwischen?', sagt: 'Da ist nichts. Wenn man langsam dreht, ist da manchmal doch was. Nachts mehr als tags.' },
    { text: 'Danke' }] },
];
export const dinge = {
  [P('ausweis')]: { name: 'Forschungsausweis', text: 'Station Polarlicht, gültig, bis es taut. Auf dem Foto ist niemand zu erkennen, das liegt an der Kapuze.', stapel: 1, bild: BILD('ausweis') },
  [P('jacke')]: { name: 'Expeditionsjacke', text: 'Gelb, dick, Kapuze mit Fellrand. Gehört euch. In der Kälte merkt man sie, im Dschungel auch.', stapel: 5, bild: BILD('jacke'), platz: 'oben', schutz: { [KALT]: 0.2 }, zeichne: { bild: BILD('jacke-an') }, tags: ['warm', 'eigen'] },
};
