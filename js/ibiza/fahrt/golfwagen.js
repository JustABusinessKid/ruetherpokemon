// Ibiza-Welt, Paket „fahrt“, Punkt 5: Golfwagen des Hauses. Kurzschließen, Schlüssel klauen, den Fahrer weglocken oder ehrlich leihen; fahren, hupen, Mitfahrer
// mitnehmen, liegen bleiben, zurückstellen. Und in den Pool: Der Wagen liegt dort bis zur Bergung am nächsten Vormittag, danach steht ein Schild.
import { wirke, REG, minuten } from '../kern.js';
import { BILD, auftritt, mein, nahBei, laeuft, erwischt, weg } from './hilfe.js';
import { hupe } from './beiseite.js';

const MIN = 3, ROT = 20; // Akku je Urlaubsminute, ab hier leuchtet die Lampe
export const WAGEN = [
  { id: 'fahrt-golfwagen', nr: 1, at: [90, 61], wo: 'an der Vorfahrt', fahrer: 'fahrt-tono', sagt: 'Golfwagen 1, Gepäck. Auf der Ladefläche stehen zwei Koffer, die keiner vermisst.' },
  { id: 'fahrt-golfwagen-hof', nr: 2, at: [133, 49], wo: 'im Wirtschaftshof', leicht: 0.12, sagt: 'Golfwagen 2, Haustechnik. Die Verkleidung ist schon ab. Vermutlich seit 2019.', haken: 'im Schuppen, am Haken neben der Heckenschere' },
  { id: 'fahrt-golfwagen-bruecke', nr: 3, at: [119, 118], wo: 'an der Brücke', fahrer: 'fahrt-salva', sagt: 'Golfwagen 3, Shuttle. Für Gäste, denen die Brücke zu lang ist.' },
  { id: 'fahrt-golfwagen-insel', nr: 4, at: [177, 109], wo: 'vor der Rezeption White Island', leicht: -0.1, sagt: 'Golfwagen 4, Direktion. Ledersitze. Ein Duftbaum in Form einer Palme.', haken: 'hinter dem Duftbaum. Im Ernst' },
];
export const IDS = WAGEN.map(w => w.id), IM_WAGEN = { fahrzeug: IDS };
// rampe: hier kippt er hinein · wasser: hier liegt er · rand: hier stehen die Ratlosen
export const POOLS = {
  palace: { ort: 'pool-palace', name: 'Pool Palace', rampe: [45, 97], wasser: [48, 101], schild: [43, 97] },
  ovalada: { ort: 'pool-ovalada', name: 'ovalen Pool', rampe: [76, 121], wasser: [81, 121], schild: [75, 119] },
  insel: { ort: 'pool-white-island', name: 'Pool White Island', rampe: [160, 137], wasser: [164, 139], schild: [159, 135] },
};
const def = id => WAGEN.find(w => w.id === id), stand = (k, id) => (mein(k).wagen[id] ||= { akku: 100, auf: null, wie: null, vermisst: false });
export const imPool = (k, id) => mein(k).pool?.id === id && k.s.fzg[id]?.art === 'pool';
const auf = (k, id) => stand(k, id).auf === k.l.tag, fort = w => `${w.fahrer}-weg`, steckt = (k, w) => !!w.fahrer && laeuft(k, fort(w));

// ---------- nehmen, zurückgeben ----------
export function nimm(k, id, wie) {
  const m = stand(k, id), w = def(id);
  Object.assign(m, { auf: k.l.tag, wie, vermisst: false });
  wirke({ steig: id, laune: 6, ton: 'click', zaehle: 'fahrt-wagen', tagebuch: wie === 'geliehen' ? `Golfwagen ${w.nr} geliehen. Mit Erlaubnis. Fühlt sich langsamer an.` : `Golfwagen ${w.nr} ${wie === 'kabel' ? 'kurzgeschlossen' : 'mit fremdem Schlüssel gefahren'}.` }, k);
  if (wie !== 'geliehen') erwischt(k, `Golfwagen ${w.nr} geklaut`, 20, { ruft: 'Das ist unser Wagen!' });
}
function zurueck(k, id) { // steht wieder an seinem Platz
  const m = stand(k, id), w = def(id);
  if (m.auf == null) return;
  const geklaut = m.wie !== 'geliehen';
  m.auf = null; m.wie = null; delete k.s.fzg[id];
  if (w.fahrer) wirke({ merkeBei: { [w.fahrer]: geklaut ? { zurueck: k.l.tag } : { brav: '+1' } } }, k);
  wirke({ zaehle: 'fahrt-wagen-zurueck', ruf: { personal: 2 }, ...(geklaut && { fahndung: -12 }), sagt: geklaut ? 'Der Wagen steht wieder da. Fast genau da.' : 'Schlüssel zurück, Wagen zurück. Man nickt dir zu. Ungewohnt.', tagebuch: `Golfwagen ${w.nr} zurückgestellt.` }, k);
}
// ---------- in den Pool ----------
export const inDenPool = wo => k => {
  const id = k.s.in, P = POOLS[wo], w = def(id), m = mein(k), s = k.s, gast = s.flags['fahrt-gast'];
  if (!w || m.pool) return;
  s.in = null; // kein Aussteigen: Der Wagen bleibt da liegen, nicht am Rand
  s.fzg[id] = { tag: k.l.tag, karte: 'out', x: P.wasser[0] + 0.5, y: P.wasser[1] + 0.5, bis: k.l.tag + 1, art: 'pool' };
  Object.assign(stand(k, id), { akku: 0, auf: null, wie: null });
  m.pool = { id, wo, tag: k.l.tag, stufe: 0 };
  if (gast) { wirke({ merkeBei: { [gast]: { getaucht: k.l.tag } }, flagWeg: 'fahrt-gast', loeseAus: `${gast}-mit` }, k); }
  if (w.fahrer) wirke({ merkeBei: { [w.fahrer]: { pool: k.l.tag } } }, k);
  wirke({ steig: 'fahrt-schwimmen', effekt: [{ art: 'spritzt', gruppe: true, n: 48, r: 3.4 }, { art: 'bebt', gruppe: true, ms: 500 }, { art: 'jubelt', gruppe: true, r: 8 }], ton: 'wave', laune: 14, nass: 100, ruf: { personal: -5 }, zaehle: 'fahrt-pool',
    loese: { [`fahrt-wagen-${wo}`]: 9999 }, sagt: `Der Wagen schwimmt. Kurz. ${gast ? 'Der Mitfahrer auch. Länger.' : 'Dann schwimmen nur noch die anderen. Hinaus.'}`, tagebuch: `Golfwagen ${w.nr} im ${P.name} geparkt. Er liegt noch da.` }, k);
  if (k.team.includes('viktor')) wirke({ sprich: { wer: 'viktor', sagt: 'Ich bin nass. Ich bin NASS!' } }, k);
  erwischt(k, `Golfwagen ${w.nr} im Pool versenkt`, 25, { zeuge: true, n: 1, ruft: 'Der ist … der ist im …' });
  weg(k, 'pool');
};
// Der Tag danach: Personal ratlos, ab halb elf Bergung, danach das Schild. Wer später kommt, sieht die Bergung trotzdem (sie beginnt, wenn man da ist, bis 18 Uhr)
function bergung(k) {
  const m = mein(k), p = m.pool, l = k.l;
  if (!p || l.tag === p.tag) return;
  const fertig = () => { delete k.s.fzg[p.id]; m.pool = null; Object.assign(stand(k, p.id), { akku: 100, auf: null, wie: null }); wirke({ flag: { [`fahrt-schild-${p.wo}`]: l.tag }, loeseAus: [`fahrt-wagen-${p.wo}`, `fahrt-bergung-${p.wo}`], tagebuch: `Der Wagen ist raus aus dem ${POOLS[p.wo].name}. Es gibt jetzt ein Schild.` }, k); };
  if (l.tag > p.tag + 1 || (l.min > minuten('18:00') && p.stufe < 2)) return fertig();
  if (p.stufe === 0 && l.min >= minuten('07:00')) { p.stufe = 1; wirke({ loese: { [`fahrt-wagen-${p.wo}`]: 9999 } }, k); }
  if (p.stufe === 1 && l.min >= minuten('10:30')) { p.stufe = 2; wirke({ loese: `fahrt-bergung-${p.wo}`, ton: 'alarm' }, k); }
  else if (p.stufe === 2 && !laeuft(k, `fahrt-bergung-${p.wo}`)) { fertig(); wirke({ ton: 'win', sagt: 'Der Golfwagen hängt am Haken. Er tropft. Die Leute klatschen.' }, k); }
}

// ---------- Gespräche am Wagen ----------
const TECHNIK = w => ({ kunst: 'technik', basis: 0.5 + (w.leicht || 0), zustand: { angeheitert: -0.05, betrunken: -0.25, voll: -0.4 }, hat: { 'entdecken-f-usb': 0.05 } });
const wahlDrin = w => [
  { text: 'Hupen', sagt: ['TRÖÖÖT. Ein Rentner springt weiter, als er es selbst für möglich hielt.', 'TRÖÖT. Drei Handtücher fliegen. Eine Liege wird frei.', 'Die Hupe spielt drei Töne. Der vierte fehlt seit Jahren.'], wirkung: k => { hupe.an = true; wirke({ ton: 'gas', effekt: { art: 'ruft', gruppe: true, text: 'TRÖÖÖT!' }, zaehle: 'fahrt-hupe', laune: 1, hindernis: { r: 1.6, sek: 5, halt: 1.6, ruft: 'Aus dem Weg!', form: 'handtuch', farbe: '#3F8EF5' } }, k); } },
  ...Object.entries(POOLS).map(([wo, P]) => ({ text: `Geradeaus. In den ${P.name}.`, wenn: k => nahBei(k, P.rampe, 5) && !mein(k).pool, wirkung: inDenPool(wo) })),
  { text: k => (stand(k, w.id).wie === 'geliehen' ? 'Zurückgeben' : 'Zurückstellen, als wäre nichts gewesen'), wenn: k => nahBei(k, w.at, 6), wirkung: k => { wirke({ steig: false }, k); wirke({ tun: { wirkung: q => zurueck(q, w.id) } }, k); } },
  { text: 'Aussteigen und stehen lassen', wirkung: { steig: false, sagt: 'Er steht da, als gehörte er dahin.' } },
  { text: 'Weiterfahren' }];
const redeVon = w => [
  { wenn: k => imPool(k, w.id), sagt: ['Er liegt auf dem Grund. Das Licht brennt noch. Eine Luftmatratze weicht ihm aus.', 'Golfwagen, gebraucht, Tiefgarage. Der Blinker geht. Links.'], wahl: [
    { text: 'Hupen', sagt: 'Blubb. Blubb. Er lebt.', wirkung: { ton: 'steam', effekt: { art: 'spritzt', n: 10 }, laune: 2 } },
    { text: 'Ins Handschuhfach greifen', wenn: { einmal: 'fahrt-handschuhfach' }, sagt: 'Eine Dose, kühl. Und ein Strafzettel, unleserlich.', wirkung: { einmal: 'fahrt-handschuhfach', gib: 'dosenbier' } }, { text: 'Weiter' }] },
  { wenn: { fahrzeug: w.id }, sagt: k => `${w.nr === 4 ? 'Die Ledersitze quietschen.' : 'Er summt.'} Akku: ${stand(k, w.id).akku} Prozent.${k.s.flags['fahrt-gast'] ? ` ${REG.figuren.get(k.s.flags['fahrt-gast'])?.name} hält sich fest.` : ''}`, wahl: wahlDrin(w) },
  { wenn: k => stand(k, w.id).akku <= 0, sagt: 'Der Akku ist leer. Der Wagen ist jetzt ein Sofa.', wahl: [
    { text: 'Die Lichterkette anzapfen', chance: { ...TECHNIK(w), basis: 0.6 }, gut: { sagt: 'Vierzig Prozent. Dafür ist es im Garten jetzt dunkler. Romantisch, sagt jemand.', wirkung: k => { stand(k, w.id).akku = 40; wirke({ dauert: 6, ton: 'coin' }, k); } }, schlecht: { sagt: 'Es macht Zapp. Jetzt blinkt die Lichterkette. Der Wagen nicht.', wirkung: { effekt: { art: 'blitzt' }, dauert: 3, laune: -1 } } },
    { text: `Zurückschieben, bis ${w.wo}`, sagt: 'Zwanzig Minuten. Jeder fragt, ob das Benzin alle ist.', dauert: 20, wirkung: k => { stand(k, w.id).akku = 60; stand(k, w.id).auf ??= k.l.tag; delete k.s.fzg[w.id]; wirke({ erholung: -6, versetze: { karte: 'out', at: w.at }, tun: { wirkung: q => zurueck(q, w.id) } }, k); } },
    { text: 'Stehen lassen. Morgen ist er geladen.' }] },
  { wenn: k => auf(k, w.id), sagt: k => (stand(k, w.id).wie === 'kabel' ? 'Zwei Kabel hängen unter dem Lenkrad. Sie kennen sich inzwischen.' : 'Der Schlüssel steckt noch.'), wahl: [{ text: 'Einsteigen', wirkung: { steig: w.id, ton: 'click' } }, { text: 'Gerade nicht' }] },
  { sagt: k => `${w.sagt} ${steckt(k, w) ? 'Der Schlüssel steckt. Er wollte nur kurz weg.' : 'Kein Schlüssel.'}`, wahl: [
    { text: 'Der Schlüssel steckt. Losfahren.', wenn: k => steckt(k, w), wirkung: k => nimm(k, w.id, 'schluessel') },
    { text: 'Kurzschließen', wenn: k => !steckt(k, w), chance: TECHNIK(w), gut: { sagt: 'Rot an Blau. Er summt. Ihr auch.', wirkung: k => nimm(k, w.id, 'kabel') }, schlecht: { sagt: 'Das war der Scheibenwischer. Er hat keine Scheibe.', wirkung: k => { wirke({ effekt: { art: 'blitzt' }, laune: -1, dauert: 2 }, k); erwischt(k, `An Golfwagen ${w.nr} gefummelt`, 6); } } },
    ...(w.haken ? [{ text: 'Den Schlüssel suchen', wenn: { einmal: `${w.id}-haken` }, zeige: 'immer', sperre: 'Hier habt ihr heute schon gesucht.', chance: { basis: 0.45, ruf: { personal: 0.005 }, zustand: { betrunken: -0.2 } }, wirkung: { einmal: `${w.id}-haken`, dauert: 3 }, gut: { sagt: `Er hängt ${w.haken}.`, wirkung: k => nimm(k, w.id, 'schluessel') }, schlecht: { sagt: 'Elf Schlüssel. Keiner passt. Einer ist für ein Fahrrad.' } }]
      : [{ text: k => `Und wenn ${REG.figuren.get(w.fahrer).name} kurz weg wäre?`, wenn: k => !steckt(k, w), sagt: k => `${REG.figuren.get(w.fahrer).name} steht daneben, der Schlüssel hängt am Gürtel. Wer telefonisch verlangt wird, lässt ihn meistens stecken.` }]),
    { text: 'Gibt es die auch offiziell?', sagt: 'An beiden Vorfahrten steht ein Miet-Wagen: 150 Sats, 100 davon Pfand. Wer beim Personal gut angesehen ist, fragt den Fahrer.' }, { text: 'Nichts anfassen' }] },
];
export const fahrzeuge = Object.fromEntries(WAGEN.map(w => [w.id, { name: `Golfwagen ${w.nr}`, karte: 'out', at: w.at, auf: 'land', tempo: 2.1, jagd: true, bild: BILD('golfwagen'), wenn: { nicht: { wetter: 'flut' } }, sperre: 'Bei dem Wasserstand ist er ein Boot. Ein schlechtes.',
  zeichne: [{ wenn: k => imPool(k, w.id), bild: BILD('golfwagen-nass') }, { wenn: k => !!k.s.flags['fahrt-gast'] && k.s.in === w.id, bild: BILD('golfwagen-gast') }, { bild: BILD('golfwagen') }],
  tun: { rede: { id: w.id, name: `Golfwagen ${w.nr}`, ohneMerk: true, rede: redeVon(w) } }, zurueck: k => zurueck(k, w.id) }]));

// ---------- Fahrer, Mitfahrer, Ratlose ----------
const fahrer = (id, w, x) => ({ id, name: x.name, zeigName: true, bild: BILD(x.bild), tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, { von: '05:31', ort: x.weg, wenn: { ereignis: `${id}-weg` }, tut: 'sucht das Telefon' }, { von: '08:30', ort: w.ort, platz: 'treff', wenn: { nicht: { wetter: 'flut' } }, tut: 'wartet auf Fahrgäste' }, { von: '19:30', weg: true }],
  nah: [{ wenn: { fahrzeug: w.id }, r: 5, sagt: 'Das ist MEIN Wagen!', einmal: 'tag', wirkung: k => { if (stand(k, w.id).wie !== 'geliehen') { stand(k, w.id).vermisst = true; wirke({ merke: { geklaut: k.l.tag }, fahndung: 8 }, k); if (!k.jagd) wirke({ jagd: { von: 'security', n: 1, ruft: 'Anhalten!', grund: `Golfwagen ${w.nr} geklaut` } }, k); } } }],
  rede: [
    { wenn: k => (k.s.merk[id]?.pool ?? k.l.tag) < k.l.tag && k.s.merk[id].poolGesagt !== k.s.merk[id].pool, sagt: `Wagen ${w.nr} riecht nach Chlor. Er springt jetzt nur noch an, wenn man ihm gut zuredet. Ich weiß nicht, wer das war. Ich schaue Sie nur an.`, wirkung: k => { k.s.merk[id].poolGesagt = k.s.merk[id].pool; }, wahl: [
      { text: 'Das waren wir. Entschuldigung. (200 Sats)', kostet: { sats: 200 }, pleite: 'Dafür reicht es nicht.', sagt: 'Er zählt nach. „Dafür kaufe ich ihm Schwimmflügel.“', wirkung: { ruf: { personal: 6 }, fahndung: -15, merke: { ehrlich: 1 } } }, { text: 'Schrecklich. Bestimmt der Kegelclub.', chance: { kunst: 'bluff', basis: 0.4 }, gut: { sagt: '„Immer der Kegelclub“, sagt er. Er hatte da schon einen Verdacht.', wirkung: { laune: 3 } }, schlecht: { sagt: '„Der Sitz roch nach Hildegards Keksen.“', wirkung: { fahndung: 6, merke: { misstrauen: '+1' } } } }] },
    { wenn: k => (k.s.merk[id]?.geklaut ?? k.l.tag) < k.l.tag, einmal: 'tag', sagt: k => (k.s.merk[id].zurueck >= k.s.merk[id].geklaut ? 'Mein Wagen stand gestern drei Zentimeter weiter links. Ich sage nichts. Ich messe nur.' : 'Der Schlüssel hängt jetzt an einer Kette. Die Kette hängt am Gürtel. Der Gürtel hängt an mir.'), wirkung: k => { if (!(k.s.merk[id].zurueck >= k.s.merk[id].geklaut)) wirke({ merke: { misstrauen: '+1' } }, k); } },
    { sagt: x.sagt, wahl: [
      { text: 'Einmal zum Strand, bitte.', wenn: { nicht: { ereignis: `${id}-weg` } }, sagt: 'Er fährt. Du sitzt. Es dauert, aber es ist erlaubt.', dauert: 8, wirkung: { versetze: { ort: 'strand-palace' }, laune: 3, erholung: 3, tagebuch: 'Mit dem Shuttle gefahren. Ganz legal.' } },
      { text: 'Dürfen wir mal selbst?', wenn: { ruf: { personal: 15 } }, sagt: 'Weil Sie es sind. Um sechs steht er wieder hier. Und nicht in den Sand.', wirkung: k => nimm(k, w.id, 'geliehen') },
      { text: 'Dürfen wir mal selbst?', wenn: { nicht: { ruf: { personal: 15 } } }, sagt: 'Selbst fahren darf hier, wen das Personal mag. Fragen Sie in ein paar Tagen. Oder mieten Sie einen, vorn an der Vorfahrt.' },
      { text: 'Telefon für Sie. An der Rezeption.', wenn: { nicht: { ereignis: `${id}-weg` } }, chance: { kunst: 'bluff', basis: 0.55, ruf: { personal: 0.004 }, traegt: { kittel: 0.2 }, zustand: { betrunken: -0.2, voll: -0.35 }, hat: { 'coup-schichtplan': 0.1 } }, wirkung: { dauert: 1 },
        gut: { sagt: '„Meine Mutter?“ Er rennt. Der Schlüssel steckt.', wirkung: { loese: `${id}-weg`, merke: { gelockt: '+1' }, zaehle: 'fahrt-gelockt' } }, schlecht: { sagt: 'Er hebt sein Handy. „Die Rezeption hat meine Nummer.“', wirkung: { merke: { misstrauen: '+1' } } } },
      { text: 'Den Schlüssel vom Gürtel nehmen', wenn: k => !laeuft(k, `${id}-weg`), chance: { basis: 0.3, zustand: { betrunken: -0.15, 'entdecken-abgelenkt': 0.3 }, traegt: { kittel: 0.1 } }, gut: { sagt: 'Klick. Er kratzt sich nur.', wirkung: k => nimm(k, w.id, 'schluessel') }, schlecht: { sagt: 'Er schaut auf deine Hand. Deine Hand schaut zurück.', wirkung: k => { wirke({ merke: { misstrauen: '+1' } }, k); erwischt(k, 'Am Gürtel vom Fahrer erwischt', 8, { zeuge: true, n: 1 }); } } },
      { text: 'Schönen Tag.' }] }] });
const TONO = { ...WAGEN[0], ort: 'vorfahrt-palace' }, SALVA = { ...WAGEN[2], ort: 'bruecke' };
const gast = (id, x) => ({ id, name: x.name, zeigName: true, look: x.look, tags: ['gast'],
  tag: [{ von: '05:30', weg: true }, { von: '05:31', weg: true, wenn: { ereignis: `${id}-mit` } }, { von: '05:31', ort: x.ziel, wenn: { ereignis: `${id}-da` }, haltung: 'sitzt', tut: 'ist angekommen' }, { von: '10:00', ort: x.ort, wenn: { nicht: { wetter: ['regen', 'flut'] } }, tut: 'winkt nach dem Shuttle' }, { von: '18:30', weg: true }],
  nah: [{ wenn: IM_WAGEN, r: 6, sagt: 'Shuttle! Hier! Halt!', einmal: 'tag' }],
  rede: [
    { wenn: k => (k.s.merk[id]?.getaucht ?? k.l.tag) < k.l.tag, sagt: 'Danke, ich laufe. Ich habe gestern gelernt, dass ich laufen kann. Und schwimmen.', wahl: [{ text: 'Ein trockenes Handtuch anbieten', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Na gut. War ja auch lustig. Von außen.', wirkung: { merke: { getaucht: 9e6 }, laune: 3, ruf: { gaeste: 2 } } }, { text: 'Bis später.' }] },
    { wenn: k => (k.s.merk[id]?.gefahren ?? k.l.tag) < k.l.tag, einmal: 'tag', sagt: 'Das nette Shuttle von gestern! Die Security hat mich nach dem Fahrer gefragt. Ich habe gesagt: ein Mann mit Schnurrbart. Ein großer.', wirkung: { fahndung: -10, laune: 4, gib: 'dosenbier' } },
    { wenn: { ereignis: `${id}-da` }, sagt: 'Bester Fahrdienst der Insel. Kein Helm, kein Gurt, kein Wort zu viel.' },
    { wenn: [IM_WAGEN, { nicht: { flag: 'fahrt-gast' } }], sagt: x.sagt, wahl: [{ text: 'Einsteigen bitte!', sagt: `Dann los. ${x.wohin} Zwei Hände am Hut.`, wirkung: { flag: { 'fahrt-gast': id }, loese: { [`${id}-mit`]: 240 }, laune: 2, tagebuch: `${x.name} mitgenommen. ${x.wohin}` } }, { text: 'Das ist kein Shuttle.', sagt: 'Es sieht aus wie eins. Sie nicht.' }] },
    { sagt: 'Das Shuttle kommt alle zehn Minuten. Ich stehe hier seit vierzig. Wenn Sie zufällig eins hätten?' }] });
const GAESTE = [['fahrt-wuttke', { name: 'Herr Wuttke', look: { hemd: '#F2994A', haar: '#C9C9C9', hut: 'stroh' }, ort: 'bruecke', ziel: 'strand-palace', wohin: 'Zum Strand Palace.', sagt: 'Shuttle? Endlich. Zum Strand, bitte. Meine Knie sind schon da.' }], ['fahrt-adler', { name: 'Frau Adler', look: { hemd: '#9B6BDF', haar: '#8A5D36', brille: true }, ort: 'vorfahrt-palace', ziel: 'pool-white-island', wohin: 'Zum Pool White Island.', sagt: 'Ist das im Preis drin? Dann zum Pool auf der anderen Seite. Und langsam, ich halte ein Eis.' }]];
const ziel = Object.fromEntries(GAESTE.map(([id, x]) => [id, x.ziel]));
const amRand = (typ, x) => Object.entries(POOLS).map(([wo, P]) => ({ ort: P.ort, wenn: { ereignis: `fahrt-${typ}-${wo}` }, ...x }));
export const figuren = [
  fahrer('fahrt-tono', TONO, { name: 'Toño', bild: 'tono', weg: 'lobby-palace.rezeption', sagt: ['Gepäck und Gäste. In der Reihenfolge.', 'Neun Kilometer die Stunde. Bergab zehn. Dann bete ich.'] }),
  fahrer('fahrt-salva', SALVA, { name: 'Salva', bild: 'salva', weg: 'savina.rezeption', sagt: ['Über die Brücke und zurück. Seit vierzehn Jahren. Ich war noch nie am Meer.', 'Shuttle, bitte. Ich fahre, Sie sitzen. Das ist die Reihenfolge.'] }),
  ...GAESTE.map(([id, x]) => gast(id, x)),
  { id: 'fahrt-ratlos', name: 'Personal, ratlos', n: 3, versatz: 6, tags: ['personal'], look: { hemd: '#F4E8C8', hand: 'klemmbrett' }, tag: auftritt(...amRand('bergung', { tut: 'zieht am Seil' }), ...amRand('wagen', { tut: 'schaut ins Becken' })),
    nah: [{ r: 4, sagt: ['Der gehört da nicht hin.', 'Vielleicht verdunstet es.', 'Wer hat die Schicht? Du hast die Schicht.'], einmal: 'besuch' }],
    plausch: [['Kann der schwimmen?', 'Nein. Aber er ist sehr ruhig dabei.'], ['Hast du es gemeldet?', 'Ich habe gemeldet, dass du es meldest.'], ['Der Blinker geht noch.', 'Will er abbiegen?']],
    rede: [
      { wenn: { ereignis: Object.keys(POOLS).map(w => `fahrt-bergung-${w}`) }, sagt: 'Drei Mann, ein Seil, ein Golfwagen. Auf drei. Wir streiten noch, wer zählt.', wahl: [
        { text: 'Mitziehen', wenn: { einmal: 'fahrt-ziehen' }, zeige: 'immer', sperre: 'Du hast schon Seil an den Händen.', chance: { kunst: 'ausdauer', basis: 0.55, zustand: { erholt: 0.15, verkatert: -0.2, betrunken: -0.2 } }, wirkung: { einmal: 'fahrt-ziehen', dauert: 8 }, gut: { sagt: 'Hau ruck. Er kommt. Mit ihm: elf Haargummis, ein Schnorchel und eine Zimmerkarte. „Ohne euch lägen wir auch drin.“', wirkung: { ruf: { personal: 5 }, fahndung: -10, laune: 6, flag: 'fahrt-geborgen', zaehle: 'fahrt-geborgen' } }, schlecht: { sagt: 'Das Seil reißt nicht. Ihr schon. Alle sitzen im Wasser.', wirkung: { nass: 80, laune: 3, effekt: { art: 'spritzt', gruppe: true, n: 20 } } } },
        { text: 'Zugeben: Das waren wir. (250 Sats)', kostet: { sats: 250 }, pleite: 'Ehrlich sein muss man sich leisten können.', sagt: 'Stille. Dann lacht einer. Dann alle. „Der Chef will trotzdem ein Schild.“', wirkung: { ruf: { personal: 8 }, fahndung: -30, flag: 'fahrt-gestanden' } },
        { text: 'Zuschauen und nichts sagen' }] },
      { sagt: k => (mein(k).pool?.tag === k.l.tag ? 'Der Bergungsdienst kommt morgen. Um halb elf. Heute hat er Mittag.' : 'Um halb elf wird gehoben. Bis dahin schauen wir. Das können wir.'), wahl: [{ text: 'Wie ist der denn da reingekommen?', chance: { kunst: 'bluff', basis: 0.55 }, gut: { sagt: '„Rückwärts“, sagt einer. Die Theorie setzt sich durch.', wirkung: { fahndung: -6 } }, schlecht: { sagt: 'Drei Köpfe drehen sich zu deiner nassen Hose.', wirkung: { fahndung: 6 } } }, { text: 'Weiterschauen' }] }] },
  { id: 'fahrt-gaffer', name: 'Zuschauer', n: 8, versatz: 9, tags: ['gast'], look: { hand: 'handy' }, tag: auftritt(...amRand('bergung', { als: { bewegt: 'jubelt' }, tut: 'schaut bei der Bergung zu' }), ...amRand('wagen', { tut: 'filmt den Golfwagen' })),
    nah: [{ r: 3, sagt: ['Ist das ein Kunstwerk?', 'Ich wollte Bahn drei.', 'Bei uns im Freibad war es ein Moped.', 'Psst, der Blinker!'], einmal: 'tag' }], plausch: [['Seit wann liegt der da?', 'Ich habe um den herum reserviert.'], ['Zahlt das die Versicherung?', 'Welche? Haftpflicht oder Kasko?']] },
];
const je = fn => Object.entries(POOLS).flatMap(([wo, P]) => fn(wo, P));
export const punkte = [
  ...je((wo, P) => [
    { id: `fahrt-rampe-${wo}`, karte: 'out', at: P.rampe, name: 'Beckenrand, kein Geländer', zeichen: 'ausruf', jagd: true, ohneMerk: true, wenn: k => IDS.includes(k.s.in) && !mein(k).pool, rede: [{ sagt: 'Der Wagen rollt. Das Becken rollt nicht. Alle Schwimmer schauen.', wahl: [{ text: `Geradeaus. In den ${P.name}.`, wirkung: inDenPool(wo) }, { text: 'Bremsen', sagt: 'Die Bremse quietscht. Jemand wirkt enttäuscht.' }] }] },
    { id: `fahrt-kran-${wo}`, karte: 'out', at: [P.rampe[0] - 1, P.rampe[1] + 1], passiv: true, bild: BILD('kran'), wenn: { ereignis: `fahrt-bergung-${wo}` } },
    { id: `fahrt-parkschild-${wo}`, karte: 'out', at: P.schild, name: 'Neues Schild', zeichen: 'lupe', art: 'ansehen', bild: BILD('schild-parken'), wenn: { flag: `fahrt-schild-${wo}` }, ohneMerk: true, rede: [{ sagt: k => `„Kein Parkplatz.“ Darunter, von Hand: „Auch nicht kurz.“${k.s.flags['fahrt-gestanden'] ? ' Und kleiner: „Danke für die Ehrlichkeit, Familie R.“' : k.s.flags['fahrt-geborgen'] ? ' Und kleiner: „Danke fürs Ziehen.“' : ''}`, wirkung: { laune: 2 }, wahl: [{ text: 'Davor salutieren', sagt: 'Ein Kind salutiert mit.', wirkung: { laune: 2, zaehle: 'fahrt-schild-gegruesst' } }, { text: 'Weiter' }] }] }]),
  { id: 'fahrt-tempo', karte: 'out', at: [86, 63], name: 'Zettel am Laternenmast', zeichen: 'lupe', art: 'ansehen', bild: BILD('schild-tempo'), wenn: { flag: 'fahrt-tempo' }, ohneMerk: true, rede: [{ sagt: k => `„Bitte Schritttempo. ${k.s.flags['fahrt-tempo']} Gäste mussten gestern springen. Gemeint ist eine bestimmte Familie.“`, wahl: [{ text: 'Abnehmen', sagt: 'Darunter hängt derselbe noch mal.', wirkung: { laune: 2 } }, { text: 'Einsehen' }] }] },
];
export const ereignisse = [
  ...['fahrt-tono', 'fahrt-salva'].map(id => ({ id: `${id}-weg`, name: 'Ein Fahrer sucht ein Telefon', chance: 0, dauer: 35 })),
  ...GAESTE.flatMap(([id, x]) => [{ id: `${id}-mit`, name: `${x.name} fährt mit`, chance: 0, dauer: 240 }, { id: `${id}-da`, name: `${x.name} ist angekommen`, chance: 0, dauer: 300 }]),
  ...je((wo, P) => [
    { id: `fahrt-wagen-${wo}`, name: `Golfwagen im ${P.name}`, chance: 0, dauer: 600, leert: P.ort, rand: P.rampe, sperrt: { grund: 'Golfwagen im Becken', orte: [P.ort] }, text: `Durchsage: „Im ${P.name} steht ein Golfwagen. Der Halter möge ihn bitte umparken.“` },
    { id: `fahrt-bergung-${wo}`, name: `Bergung am ${P.name}`, chance: 0, dauer: 75, leert: P.ort, rand: P.rampe, text: `Durchsage: „Am ${P.name} wird gleich ein Golfwagen gehoben. Zuschauer bitte hinter die Liegen.“` }]),
];
export const sprueche = [
  { wenn: IM_WAGEN, wer: 'christian', sagt: ['Gratis tanken, gratis parken. All-inclusive.', 'So ein Ding hält den Wert. Plus 70 Prozent, mindestens.'] }, { wenn: IM_WAGEN, wer: 'hildegard', sagt: ['Langsam! Meine Kekse!', 'Links ist eine Liege frei. Halt an!'] }, { wenn: IM_WAGEN, wer: 'viktor', sagt: ['Er hängt auf meiner Seite. Das ist die Straße.', 'Endlich ein Verkehrsmittel ohne Wasser.'] },
  { wenn: IM_WAGEN, wer: 'micha', sagt: 'Da ist noch ein USB-Anschluss. Den nehm ich.' }, { wenn: IM_WAGEN, wer: 'ramona', sagt: 'Und der kostet wirklich nichts?' },
  { wenn: k => !!mein(k).pool, wer: 'viktor', sagt: 'Der Wagen ist freiwillig reingefahren. Ich verstehe ihn nicht.' }, { wenn: k => !!mein(k).pool, wer: 'christian', sagt: 'Der liegt unter Wasser. Wie mein Depot im Januar.' }, { wenn: k => !!mein(k).pool, wer: 'hildegard', sagt: 'Und wer trocknet jetzt die Sitze?' },
];
export const on = {
  tag(k) { const m = mein(k); for (const w of WAGEN) if (m.wagen[w.id] && m.pool?.id !== w.id) Object.assign(m.wagen[w.id], { akku: 100, auf: null, wie: null, vermisst: false }); delete k.s.flags['fahrt-gast']; bergung(k);
    const n = m.spruenge; m.spruenge = 0; if (n >= 5) wirke({ flag: { 'fahrt-tempo': n }, ruf: { gaeste: -1 } }, k); else delete k.s.flags['fahrt-tempo']; },
  minute(k) {
    const id = k.s.in, w = def(id); bergung(k);
    for (const q of WAGEN) { const z = mein(k).wagen[q.id]; if (q.fahrer && z?.auf === k.l.tag && z.wie !== 'geliehen' && !z.vermisst && !steckt(k, q) && k.l.min < minuten('19:30')) { z.vermisst = true; wirke({ merkeBei: { [q.fahrer]: { geklaut: k.l.tag } }, sagt: `Durchsage: „Der Fahrer von Wagen ${q.nr} wird gesucht. Also, der Fahrer ist da. Der Wagen nicht.“` }, k); } }
    if (!w) return;
    const m = stand(k, id); m.akku = Math.max(0, m.akku - MIN);
    if (m.akku <= ROT && m.akku > ROT - MIN) wirke({ ton: 'warn', sagt: 'Am Armaturenbrett leuchtet etwas Rotes. Der Akku.' }, k);
    if (!m.akku) wirke({ steig: false, ton: 'lose', sagt: 'Der Akku ist leer. Er rollt noch einen Meter. Aus Höflichkeit.', tagebuch: `Mit Golfwagen ${w.nr} liegen geblieben.` }, k);
  },
  ort(k, o) { const g = k.s.flags['fahrt-gast']; if (g && ziel[g] === o && IDS.includes(k.s.in)) wirke({ flagWeg: 'fahrt-gast', loeseAus: `${g}-mit`, loese: `${g}-da`, merkeBei: { [g]: { gefahren: k.l.tag } }, sats: 80, laune: 6, ruf: { gaeste: 3 }, zaehle: 'fahrt-gast', ton: 'coin', sagt: `${REG.figuren.get(g).name} steigt aus und gibt Trinkgeld. „Endlich mal pünktlich.“`, tagebuch: `${REG.figuren.get(g).name} abgeliefert. 80 Sats Trinkgeld.` }, k); },
};
