// Ibiza-Welt, Paket „ankunft“: der erste Tag und was den Weg durch den Urlaub leichter macht. Ankunft (Shuttle, Rezeption, Zimmer, Jörg klopft),
// Bummelzug und Golfwagen, Vorfälle in Schlangen, und was passiert, wenn ein Rüther aus der Gruppe auf sich selbst trifft.
// Übergabe: docs/ibiza-welt.md, „Bedienung und Spielfluss“.
import { wirke, gib, nimm, hhmm } from '../kern.js';
import { programm, HALTE } from '../wege.js';
import { doppelt } from './doppelt.js';
import { vorfaelle } from './schlange.js';

const SCHRITT = 'ankunft-schritt', FERTIG = { flagWeg: [SCHRITT, 'ziel-ort'], nie: 'ankunft-fertig', kennt: ['lobby-palace', '@zimmer', 'la-sal', 'pool-palace', 'bossa', 'shop', 'the-stage'] };
const schritt = k => +k.s.flags[SCHRITT] || 0;
const REZEPTION = ['lobby-palace.rezeption', 'savina.rezeption'];

// ---------- Ankunft: welt.js ruft anreise einmal, bevor die Welt zum ersten Mal erscheint ----------
// Anreise ist nachmittags um zwei: noch kein Bändchen, noch keine Karte, die Koffer in der Hand
const anreise = { zeit: '14:00', ort: { karte: 'out', x: 91, y: 58 }, wirkung: { band: 'ohne', nimm: 'zimmerkarte', gib: { 'ankunft-koffer': 1 }, trage: 'ankunft-koffer', flag: { [SCHRITT]: 1, 'ziel-ort': 'lobby-palace.rezeption' }, kennt: 'lobby-palace', nie: 'ankunft-da' } };
const ueberspringen = { text: 'Ankunft überspringen', wirkung: k => { gib(k.s, 'zimmerkarte', 1); nimm(k.s, 'ankunft-koffer', 1); k.s.band = 'blau'; wirke({ ...FERTIG, kennt: FERTIG.kennt }, k); }, sagt: 'Kalle bringt die Koffer aufs Zimmer. Bändchen und Karte habt ihr schon am Arm und in der Tasche.' };
const BUS = { name: 'Kalle, Shuttle', bild: null, ohneMerk: true, rede: [{ sagt: k => `Playa Rüther, Endstation. ${['Ein Gast', 'Zwei Leute', 'Drei Leute'][Math.min(3, k.team.length || 1) - 1]}, sieben Koffer. Rezeption ist die große Tür. Ich zähle bis drei, dann bin ich weg.`, wahl: [
  { text: 'Einchecken', wirkung: { tagebuch: 'Angekommen. Die Luft ist warm, der Koffer schwer.' }, sagt: 'Immer den goldenen Fußspuren nach. Die hat das Hotel verlegt. Glaube ich.' }, ueberspringen] }] };
const heuteText = k => { const l = programm(k).filter(z => !z.laeuft && (z.thema || /show-|bingo|spiel|minidisco/.test(z.id))).slice(0, 2); return l.length ? `Heute noch: ${l.map(z => `${hhmm(z.von)} ${z.name}`).join(', ')}. ` : ''; };
const CHECKIN = { name: 'Rezeption', ohneMerk: true, rede: [
  { sagt: '„Rüther? Ich habe heute siebenmal Rüther. Fünf davon sind schon da und streiten, wer zuerst da war.“', wahl: [{ text: 'Mit H.', weiter: 'band' }, { text: 'Wir sind die Netten.', weiter: 'band', wirkung: { ruf: { personal: 2 } } }, ueberspringen] },
  { id: 'band', nur: true, sagt: 'Klick, ein blaues Bändchen am Handgelenk. „Damit ist fast alles inklusive. Außer den Strandclubs. Und Ruhe.“', wirkung: k => { k.s.band = 'blau'; wirke({ laune: 4, effekt: { art: 'steigt', was: 'stern', gruppe: true } }, k); }, wahl: [{ text: 'Und das Zimmer?', weiter: 'karte', dauert: 5 }] },
  { id: 'karte', nur: true, sagt: k => `„3102, Flügel 3000. Karte, Hotelplan, Programm. ${heuteText(k)}Abends im La Sal bitte lange Hose. Leihhosen hängen an der Tür.“`,
    wirkung: k => { if (schritt(k) !== 1) return; gib(k.s, 'zimmerkarte', 1); wirke({ flag: { [SCHRITT]: 2, 'ziel-ort': '@zimmer' }, kennt: FERTIG.kennt, tagebuch: 'Eingecheckt: Zimmer 3102. Das Bändchen geht nur mit der Schere ab.' }, k); },
    wahl: [{ text: 'Der Page soll uns hinbringen', wirkung: { reise: '@zimmer' } }, { text: 'Wir laufen selbst', sagt: '„Raus, links, am Pool vorbei. Die goldenen Fußspuren sind von uns.“' }] }] };
const JOERG = { name: 'Jörg', bild: 'ibiza-welt/familie/joerg', ohneMerk: true, rede: [
  { sagt: 'Es klopft. Draußen steht Jörg im Tennishemd. „Ach. Rüthers. Ihr auch hier? Wir haben die Suite. Normalerweise 480 die Nacht.“', wahl: [
    { text: 'Normalerweise?', sagt: '„Wir zahlen natürlich weniger. Frag nicht. Frag ruhig. Wir liegen gleich am Pool Palace, erste Reihe. Bis dann, falls ihr es findet.“', wirkung: [{ wirkung: { ruf: { kraemer: 2 } } }, { wirkung: FERTIG }], tun: { heute: true } },
    { text: 'Wir haben Meerblick.', sagt: '„Schön. Wir haben Meer.“ Er schaut auf den Balkon. „Pool Palace, gleich. Maita hat Liegen. Vier.“', wirkung: [{ wirkung: { laune: 2, ruf: { kraemer: 1 } } }, { wirkung: FERTIG }], tun: { heute: true } }] }] };
const ZIMMER = { name: 'Zimmer 3102', ohneMerk: true, rede: [
  { sagt: 'Tür auf, kalte Luft. Auf dem Bett sitzt ein Tier aus Handtuch. Es schaut zur Minibar.', wirkung: k => { nimm(k.s, 'ankunft-koffer', 1); wirke({ erholung: 8, laune: 5, flag: { [SCHRITT]: 3 }, tagebuch: 'Koffer aufs Bett. Balkontür auf. Urlaub.' }, k); }, wahl: [{ text: 'Koffer hin, Balkon auf', tun: { rede: JOERG } }] }] };
const oeffne = (rede, k) => wirke({ tun: { rede, frei: true } }, k);
const on = {
  ort(k, ort) {
    if (schritt(k) === 1 && ort === 'vorfahrt-palace' && k.s.einmal['ankunft-bus'] == null) { wirke({ nie: 'ankunft-bus' }, k); oeffne(BUS, k); }
    else if (schritt(k) === 1 && REZEPTION.includes(ort)) oeffne(CHECKIN, k);
    else if (schritt(k) === 2 && ort === k.s.flags.zimmer) oeffne(ZIMMER, k);
  },
  minute(k) { // das Gespräch weggetippt? Solange man noch dort steht, kommt es wieder
    if (schritt(k) === 1 && REZEPTION.some(o => (k.hier || k.orte).has(o))) oeffne(CHECKIN, k);
    else if (schritt(k) === 2 && (k.hier || k.orte).has(k.s.flags.zimmer)) oeffne(ZIMMER, k);
    else if (schritt(k) === 3) { nimm(k.s, 'ankunft-koffer', 1); wirke(FERTIG, k); } // Jörg stand vor verschlossener Tür: dann eben ohne ihn
  },
};

// ---------- Bummelzug ----------
const FAEHRT = { zeit: ['07:30', '00:00'] };
const halt = H => ({ id: `ankunft-halt-${H.id}`, karte: 'out', at: H.at, name: 'Bummelzug', art: 'fahren', zeichen: 'tuer', zeichne: { form: 'schild', farbe: '#B03B2B', gross: 4 }, rede: [
  { wenn: { wetter: 'flut' }, sagt: 'Ein Zettel am Schild: „Der Zug kann viel. Schwimmen nicht.“' },
  { wenn: { nicht: FAEHRT }, sagt: 'Der Zug schläft. Erste Fahrt um halb acht, letzte um Mitternacht.' },
  { sagt: [`Haltestelle ${H.name}. Der Zug bimmelt schon. „Einsteigen! Wir haben keine Eile, aber wir tun so.“`, `Haltestelle ${H.name}. Drei Wagen, eine Lok, ein Fahrer mit Strohhut. „Wohin?“`],
    wahl: [...HALTE.filter(z => z !== H).map(z => ({ text: z.name, wirkung: { reise: { art: 'zug', halt: z.id, ort: z.ort } } })), { text: 'Lieber laufen' }] }] });

export default {
  id: 'ankunft', anreise, on, vorfaelle, anhang: doppelt,
  dinge: { 'ankunft-koffer': { name: 'Koffer', text: 'Sieben Stück, gefühlt. Aufs Zimmer damit.', platz: 'hand', stapel: 1, zeichne: { form: 'koffer', farbe: '#B03B2B' } } },
  punkte: HALTE.map(halt),
  fahrzeuge: Object.fromEntries([['ankunft-caddy', [79, 60]], ['ankunft-caddy-insel', [173, 110]]].map(([id, at]) => [id, { name: 'Golfwagen', karte: 'out', at, auf: 'land', tempo: 2.4, text: 'Vier Räder, kein Führerschein, eine Hupe. Pfand 100 Sats.', zeichne: { form: 'caddy', farbe: '#F4E8C8' }, knopf: 'Losfahren',
    kostet: { sats: 150 }, pleite: 'Pfand 100, Miete 50. Das habt ihr gerade nicht.', wenn: { nicht: { wetter: 'flut' }, ohne: ['voll'] }, sperre: 'Der Schlüssel bleibt am Haken. Bei dem Wetter, oder bei dem Zustand.', ein: { laune: 5, ton: 'click', tagebuch: 'Mit dem Golfwagen durch die Anlage. Mit Hupe.' }, zurueck: { sats: 100, sagt: 'Pfand zurück.' } }])),
  umwelt: [{ wenn: { fahrzeug: ['ankunft-caddy', 'ankunft-caddy-insel'] }, wirkt: { erholung: 4, laune: 4 } }],
  // Der erste Abend hat eine Kleiderordnung: Wer keine lange Hose trägt, hört es rechtzeitig (einmal)
  ansagen: [{ phase: 'nachmittag', wenn: { nicht: { traegt: { tag: 'lange-hose' } }, nie: 'ankunft-hosentipp' }, text: 'Heute Abend gilt in den Restaurants: lange Hose. Leihhosen hängen an der Tür, der Laden in der Lobby hat bis zehn auf.', wirkung: { nie: 'ankunft-hosentipp', kennt: 'shop' } }],
};
