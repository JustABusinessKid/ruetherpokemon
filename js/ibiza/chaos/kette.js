// Ibiza-Welt, Paket „chaos“, Punkt 18: die Kettenreaktion. Sie rechnet: Strom weg → nach vier Minuten Küche zu → nach fünf Minuten Durst, alle an die Theke
// (die Schlange wächst in vier Schüben, Figuren ziehen wirklich um) → das Fass wird je Minute um die leerer, die dort stehen → leer → Wut → Engländer-Aufstand.
// Jede Stufe hängt an Zahlen im Spielstand (stand.js: bier, wut), an denen man drehen kann: rationieren, Fass holen, selbst verkaufen, aufhetzen, Strom wieder an.
import { wirke, SPERRSTUNDE, minuten, hat, nimm } from '../kern.js';
import { TON, auftritt } from '../weltlauf/hilfe.js';
import { GAESTE, teil, an, seit, sag, starte, stoppe, heute, uhr } from './stand.js';

const DURST = ['chaos-kueche-zu', 'chaos-wasser-weg', 'chaos-hitze', 'chaos-freibier'], THEKE = { 'chaos-durst': 'bossa', 'chaos-durst-abend': 'lobby-palace.bar' }, ABEND = minuten('18:30');
export const durst = k => Object.keys(THEKE).find(id => an(k, id)) || null;
const DU = { eins: [{ ereignis: 'chaos-durst' }, { ereignis: 'chaos-durst-abend' }] }, LEER = { ereignis: 'chaos-bier-leer' }, AUF = { ereignis: 'chaos-aufstand' }, BLOCK = { ereignis: 'chaos-zug-3' };
const plus = (k, was, n) => { const p = teil(k); p[was] = Math.max(0, Math.min(was === 'bier' ? 200 : 100, p[was] + n)); };
const kette = (was, n) => k => plus(k, was, n);

// Feste Felder der Schlange, vom Tresen nach hinten (gerechnet: der Weg von der Theke zum Haupthaus, ein Feld Abstand). Schub 1 steht nach zwei Minuten, Schub 4 nach 32
const SCHUB = [8, 20, 34, 99], schub = (l, id) => l.map(([x, y], i) => [x, y, { ereignis: `${id}-${SCHUB.findIndex(n => i < n) + 1}` }]);
const POOLBAR = schub([[46, 119], [46.8, 118.3], [47.5, 117.5], [48.3, 116.8], [49, 116], [49.8, 115.3], [50.5, 114.5], [51.3, 113.8], [52, 113], [52.8, 112.3], [53.5, 111.5], [54.3, 110.8], [55, 110], [55.8, 109.3], [56.5, 108.5], [57.3, 107.8], [58, 107], [58.8, 106.3], [59.5, 105.5], [60, 104.6], [60, 103.6], [60, 102.6], [60.4, 101.7], [61, 100.8],
  [61.1, 99.8], [61.9, 99.1], [62, 98.1], [62, 97.1], [62, 96.1], [62, 95.1], [62, 94.1], [62, 93.1], [62, 92.1], [62, 91.1], [62, 90.1], [62, 89.1], [62, 88.1], [62, 87.1], [62, 86.1], [62, 85.1], [62, 84.1], [62, 83.1], [62, 82.1], [62, 81.1], [62, 80.1], [62.7, 79.3], [63.5, 78.5], [64.2, 77.8]], 'chaos-andrang');
const LOBBYBAR = schub([[9, 27], [9.8, 26.3], [10.8, 26], [11.8, 26], [12.8, 26], [13.8, 26], [14.8, 26], [15.8, 26], [16.8, 26], [17.8, 26], [18.8, 26], [19.8, 26], [20.8, 26], [21.8, 26], [22.8, 26], [23, 25], [23.8, 24.3], [24, 23.3], [24, 22.3], [24, 21.3], [24, 20.3], [24, 19.3], [24, 18.3], [24, 17.3], [24, 16.3], [24, 15.3], [24, 14.3], [24.6, 13.4], [25.4, 12.7], [26.1, 11.9], [26.9, 11.2], [27, 10.2], [27, 9.2], [28, 9], [29, 9], [30, 9], [30, 8], [30, 7]], 'chaos-gedraenge');
const SCHUEBE = id => [2, 10, 20, 32].map((ab, i) => ({ id: `${id}-${i + 1}`, name: 'Schlange', ab, dauer: 400 }));

// Was es ohne Strom und ohne Fass nicht mehr gibt (kern.js engpaesse): an jeder Karte des Hotels
const KALT = /salat|brot|käse|schinken|obst|eis|kuchen|kalt|joghurt|oliven|carpaccio|sushi|lachs|torte|aufschnitt|melone|gazpacho|tiramisu|creme|sorbet|pudding|chips|nüsse/i, WARM = ['gastro-ls-warm', 'gastro-ls-pizza', 'gastro-ls-grill', 'gastro-sp-insel'];
const BIER = /bier|pint|\bca[nñ]a|radler|lager\b|\bale\b|michelada/i, KEINBIER = /milch|ingwer|dose/i, KAFFEE = /kaffee|cortado|espresso|cappuccino|latte|\btee\b|americano/i, text = p => `${p.name} ${typeof p.text === 'string' ? p.text : ''}`;
export const istWarm = (p, K) => p.id !== 'chaos-pommes' && (WARM.includes(K.id) || (K.art === 'essen' && !KALT.test(p.name))), istBier = p => p.id.startsWith('chaos-fass') || (BIER.test(text(p)) && !KEINBIER.test(text(p)));
const engpaesse = [
  { wenn: { ereignis: 'chaos-kueche-zu' }, trifft: istWarm, grund: k => { const p = teil(k); return p.warm > k.l.min ? `Die Küche ist kalt, voraussichtlich bis ${uhr(p.warm)}. Es gibt nur, was kalt schmeckt.` : 'Ohne Strom kein Herd. Wer die Sicherung im Personalgang findet, bekommt wieder Warmes.'; } },
  { wenn: LEER, trifft: istBier, grund: 'Das Bier ist alle. Im Lieferhof steht noch ein Fass, sagt Dani.' },
  { wenn: BLOCK, trifft: (p, K) => K.ort === 'bossa', grund: 'Vor der Theke steht eine Barrikade aus Liegen. Erst muss verhandelt werden.' },
  { wenn: { ereignis: 'chaos-wasser-weg' }, trifft: p => KAFFEE.test(p.name), grund: 'Ohne Wasser kein Kaffee. Der Haupthahn ist im Wirtschaftshof.' },
];

// ---------- je Urlaubsminute ----------
export function minute(k) {
  const p = teil(k), min = k.l.min, strom = seit(k, 'weltlauf-stromausfall'), hebel = heute(k, 'weltlauf-hebel'); // hebel: Einer hat den richtigen der drei umgelegt
  if (strom >= 0 && hebel && !p.held) { p.held = true; stoppe(k, 'weltlauf-stromausfall'); wirke({ sammle: { 'chaos-momente': 'chaos-m-held' }, zaehle: 'chaos-held' }, k); if (an(k, 'chaos-kueche-zu')) { p.warm = min + 15; sag(k, `Strom ist da. Die Küche heizt auf, um ${uhr(min + 15)} gibt es wieder Warmes.`); } }
  if (strom >= 4 && !hebel && !k.l.wetter.gewitter && !an(k, 'chaos-sturm') /* ein Blitz: gleich wieder da */ && !an(k, 'chaos-kueche-zu')) { p.warm = 0; starte(k, 'chaos-kueche-zu', 150); }
  if (an(k, 'chaos-kueche-zu') && strom < 0 && !p.warm) p.warm = min + 15; // der Strom kam von selbst wieder
  if (p.warm && min >= p.warm) { p.warm = 0; if (an(k, 'chaos-kueche-zu')) { stoppe(k, 'chaos-kueche-zu'); sag(k, 'Die Küche kocht wieder. Man riecht es bis zum Pool.'); } }

  const grund = DURST.find(id => seit(k, id) >= 5), d = durst(k), ruhig = min < minuten('10:30') || min > minuten('23:30') || an(k, 'weltlauf-feueralarm') || an(k, 'chaos-sturm') || k.l.wetter.flut;
  if (grund && !d && !ruhig && !heute(k, 'chaos-durst')) { wirke({ einmal: 'chaos-durst' }, k); starte(k, min < ABEND ? 'chaos-durst' : 'chaos-durst-abend', 180); }
  if (an(k, 'chaos-zapfhahn')) plus(k, 'bier', -1.5);
  if (d) {
    const n = k.zaehle?.(THEKE[d]) || 0, vor = p.bier;
    plus(k, 'bier', -n * 0.055 * (p.ration ? 0.45 : 1) * (an(k, 'chaos-freibier') ? 1.4 : 1));
    if (vor >= 40 && p.bier < 40 && !an(k, 'chaos-bier-leer')) sag(k, 'Das Fass an der Theke klingt schon hohl. Wer etwas tun will: Dani rationiert, im Lieferhof steht Ersatz.');
    if (!grund && !an(k, 'chaos-bier-leer')) { stoppe(k, d); sag(k, 'Die Schlange löst sich auf. Es gibt keinen Grund mehr zum Anstehen. Einige bleiben trotzdem kurz.'); }
  }
  if (p.bier <= 0 && !an(k, 'chaos-bier-leer') && !heute(k, 'chaos-leer')) { wirke({ einmal: 'chaos-leer' }, k); starte(k, 'chaos-bier-leer', 180); plus(k, 'wut', 20); }
  if (an(k, 'chaos-bier-leer') && p.bier > 0) { stoppe(k, 'chaos-bier-leer'); sag(k, 'Es zischt, es schäumt, es läuft wieder. An der Theke fallen sich Fremde in die Arme.'); }
  if (!p.aufstand) plus(k, 'wut', an(k, 'chaos-bier-leer') ? 1.6 + (p.ration ? 0 : 0.6) : d ? (p.ration ? 0.25 : 0.12) : -0.5);
  if (p.wut >= 70 && !p.aufstand && an(k, 'chaos-bier-leer') && !['weltlauf-feueralarm', 'chaos-sturm', 'nachts-party'].some(id => an(k, id)) && min < minuten('23:30')) { p.aufstand = 'kommt'; starte(k, 'chaos-aufstand', 110); } // Stufe einer laufenden Kette: zählt nicht als neues Großereignis
  else if (p.aufstand === 'kommt' && an(k, 'chaos-aufstand')) p.aufstand = 'laeuft';
  if (p.aufstand === 'laeuft' && !an(k, 'chaos-aufstand')) schluss(k);
  if (min >= SPERRSTUNDE) stoppe(k, 'chaos-aufstand', 'chaos-durst', 'chaos-durst-abend', 'chaos-bier-leer');
}
function schluss(k) { // der Aufstand ist vorbei: verhandelt oder vertagt
  const p = teil(k); p.aufstand = 'aus'; p.wut = 0; p.bier = Math.max(p.bier, 60);
  stoppe(k, 'chaos-bier-leer', 'chaos-durst', 'chaos-durst-abend', 'chaos-aufstand');
  if (!p.ergebnis) { p.ergebnis = 'vertagt'; sag(k, 'Der Aufstand ist vertagt. Es ist ein neues Fass gekommen, und jemand hat „Happy Hour“ gerufen.'); wirke({ tagebuch: 'Der Engländer-Aufstand endete, wie er begann: mit Bier.' }, k); }
}

// ---------- Forderungen, Sprecher, Verhandlung ----------
export const FORDERUNG = { freibier: ['Ein Freibier für jeden, jeden Tag', 'Freibier'], pommes: ['Pommes rund um die Uhr', 'Pommes'], vorrecht: ['Wer aufsteht, steht nie wieder an', 'ein Vorrecht an jeder Theke'] };
const RIVALEN = ['Dave', 'Gary', 'Kev'], rivale = k => RIVALEN[Math.floor(k.l.tag % 3)];
const waehle = f => ({ text: `„${FORDERUNG[f][0]}!“`, sagt: 'Es wird auf ein Handtuch gemalt. Mit Sonnencreme. Man muss schräg schauen.', wirkung: k => { teil(k).forderung = f; } });
const einig = (f, gut) => k => { const p = teil(k); p.ergebnis = f; schluss(k); wirke({ ruf: { englaender: gut ? 8 : 3, personal: gut ? 0 : 4 }, laune: 8, sammle: { 'chaos-momente': p.rolle === 'vermittler' ? 'chaos-m-frieden' : 'chaos-m-anfuehrer' }, tagebuch: `Der Aufstand ist vorbei. Ergebnis: ${FORDERUNG[f]?.[1] || 'ein Handschlag'}. Unterschrieben auf einem Bierdeckel.`, effekt: { art: 'jubelt', gruppe: true, r: 9 }, ton: TON.tusch }, k); };
const gebot = (p, was) => p.rolle === was;

const punkte = [
  { id: 'chaos-zapf', ort: 'bossa', platz: 'theke', i: 4, name: 'Fassbier', zeichen: 'glas', tun: { karte: 'chaos-zapf' } },
  { id: 'chaos-ersatzfass', karte: 'out', at: [66, 37], name: 'Ersatzfass', zeichen: 'hand', zeichne: { form: 'eimer', farbe: '#9AA0A6', gross: 3 }, wenn: { eins: [DU, LEER] }, rede: [
    { wenn: k => (k.s.heute.n['chaos-fass'] || 0) >= 2, sagt: 'Kein Fass mehr. Nur ein runder Abdruck und ein Lieferschein.' },
    { sagt: 'Ein volles Fass, fünfzig Liter. Es gehört an die Poolbar, unten am großen Pool. Es rollt nur bergab, und bergab ist es nicht.', wahl: [
      { text: 'Fass zur Poolbar rollen', tun: { aktivitaet: 'chaos-fass' }, sagt: 'Hüfte dran und los.' },
      { text: 'Fass hier verstecken', wenn: { einmal: 'chaos-versteckt' }, sagt: 'Hinter die Container damit. Das findet keiner. Vor allem kein Kellner.', wirkung: [{ wirkung: { einmal: 'chaos-versteckt', tat: { was: 'Bierfass versteckt', schwere: 10, r: 7 }, zaehle: ['chaos-fass', 'chaos-fass'] } }, { wirkung: kette('wut', 15) }] }, { text: 'Stehen lassen' }] }] },
  { id: 'chaos-kiste', karte: 'out', at: [51, 119], name: 'Bierkiste als Rednerpult', zeichen: 'hand', zeichne: { form: 'koffer', farbe: '#8A5D36', gross: 3 }, wenn: AUF, rede: [
    { wenn: k => gebot(teil(k), 'anfuehrer') && !teil(k).forderung, sagt: 'Ihr steht oben. Siebzig rote Gesichter schauen hoch. „WHAT DO WE WANT?“ Gute Frage.', wahl: Object.keys(FORDERUNG).map(waehle) },
    { wenn: k => gebot(teil(k), 'anfuehrer'), sagt: k => `Die Forderung steht: „${FORDERUNG[teil(k).forderung][0]}.“ ${an(k, 'chaos-zug-3') ? 'Frau Costa von der Direktion wartet an der Barrikade. Redet mit ihr.' : 'Der Zug muss erst zurück an der Poolbar sein, dann kommt die Direktion.'}`, wahl: [{ text: 'Noch eine Runde „OLÉ“', wenn: { einmal: 'chaos-ole' }, sagt: 'Es klappt beim dritten Mal. Gleichzeitig ist es nie.', wirkung: { einmal: 'chaos-ole', ruf: { englaender: 1 }, laune: 3, effekt: { art: 'jubelt', gruppe: true, r: 8 } } }, { text: 'Runter hier' }] },
    { wenn: k => !!teil(k).sprecher, sagt: k => `${teil(k).sprecher} steht oben und fordert „Freibier und ein eigenes Land“. Man kann nur noch vermitteln: Frau Costa kommt an die Barrikade.` },
    { sagt: k => `Gesucht wird ein Sprecher. ${rivale(k)} hat schon ein Bein auf der Kiste. Wer hier hochsteigt, spricht für siebzig Durstige.`, wahl: [
      { text: 'Hochsteigen und reden', chance: { basis: 0.42, kunst: 'ausdauer', ruf: { englaender: 0.012 }, zustand: { angeheitert: 0.1, voll: -0.3 } }, gut: { sagt: 'Keiner hat alles verstanden. Alle haben gejubelt. Gewählt.', weiter: 'was', wirkung: k => { teil(k).rolle = 'anfuehrer'; wirke({ zaehle: 'chaos-anfuehrer', effekt: { art: 'jubelt', gruppe: true, r: 9 } }, k); } }, schlecht: { sagt: 'Der dritte Satz war zu lang. Die Menge wählt den mit dem kürzeren.', wirkung: k => { teil(k).sprecher = rivale(k); } } },
      { text: 'Dosenbier in die Menge werfen, dann reden', wenn: { hat: { dosenbier: 2 } }, zeige: 'immer', sperre: 'Dafür braucht ihr zwei Dosenbier.', kostet: { dosenbier: 2 }, sagt: 'Zwei Dosen, siebzig Hände. Das Ergebnis ist einstimmig.', weiter: 'was', wirkung: k => { teil(k).rolle = 'anfuehrer'; wirke({ zaehle: 'chaos-anfuehrer', ruf: { englaender: 3 } }, k); } },
      { text: k => `„Wählt ${rivale(k)}!“`, sagt: 'Er weint kurz. Dann fordert er alles auf einmal.', wirkung: k => { teil(k).sprecher = rivale(k); wirke({ ruf: { englaender: 3 } }, k); } }, { text: 'Lieber unten bleiben' }] },
    { id: 'was', nur: true, sagt: '„WHAT DO WE WANT?“, ruft einer. Alle schauen euch an.', wahl: Object.keys(FORDERUNG).map(waehle) }] },
  { id: 'chaos-barrikade', karte: 'out', at: [49, 113], name: 'Barrikade', zeichen: 'hand', zeichne: { form: 'stuhl', farbe: '#FFFFFF', gross: 3.5 }, wenn: BLOCK, jagd: true, rede: [
    { sagt: k => `Elf Liegen, vier Schirme, ein Aufsteller „Heute Paella“. ${teil(k).bau > 1 ? 'Sie ist hoch geworden. Man ist fast stolz.' : teil(k).bau < -1 ? 'Sie wackelt. Ein Kellner schöpft Hoffnung.' : 'Dahinter liegt die Poolbar.'}`, wahl: [
      { text: 'Noch eine Liege drauf', wenn: { einmal: 'chaos-bau' }, sagt: 'Quer, nicht längs. Es wird applaudiert.', wirkung: k => { teil(k).bau += 2; wirke({ einmal: 'chaos-bau', dauert: 4, ruf: { englaender: 3, personal: -2 }, tat: { was: 'Barrikade gebaut', schwere: 5, r: 8 } }, k); } },
      { text: 'Heimlich eine Liege herausziehen', wenn: { einmal: 'chaos-bau' }, chance: { basis: 0.6, kunst: 'technik' }, wirkung: { einmal: 'chaos-bau', dauert: 4 }, gut: { sagt: 'Die unterste. Es rutscht. „Materialermüdung“, sagt einer.', wirkung: k => { teil(k).bau -= 2; wirke({ ruf: { personal: 3 } }, k); } }, schlecht: { sagt: 'Es scheppert. Siebzig Köpfe drehen sich. Ihr legt sie wieder hin.', wirkung: { ruf: { englaender: -3 } } } },
      { text: 'Untendurch kriechen (hält Verfolger auf)', sagt: 'Vorne rein, hinten raus. Hinter euch rutscht etwas nach.', wirkung: { hindernis: { r: 2.4, sek: 14, ruft: 'Wer hat hier LIEGEN …', form: 'stuhl', farbe: '#FFFFFF' }, versetze: { karte: 'out', at: [46, 119] } } }, { text: 'Weitergehen' }] }] },
  { id: 'chaos-trinkgeld', karte: 'out', at: [46, 116], name: 'Unbewachtes Trinkgeldglas', zeichen: 'hand', zeichne: { form: 'glas', farbe: '#F2C94C', gross: 2.5 }, wenn: { ...BLOCK, einmal: 'chaos-trinkgeld' }, rede: [
    { sagt: 'Danis Trinkgeldglas. Dani steht draußen und zählt Liegen. Das Glas ist voll, und keiner sieht her. Vermutlich.', wahl: [
      { text: 'Mitnehmen', sagt: 'Es klimpert bei jedem Schritt. Ab jetzt also: kleine Schritte.', wirkung: { einmal: 'chaos-trinkgeld', gib: { 'chaos-trinkgeldglas': 1 }, tat: { was: 'Trinkgeld der Poolbar gestohlen', schwere: 15, r: 6 } } },
      { text: 'Hinter die Theke stellen, wo es sicher ist', sagt: 'Dani hat es gesehen. Von draußen. Dani vergisst nichts.', wirkung: { einmal: 'chaos-trinkgeld', ruf: { personal: 5 }, merkeBei: { 'gastro-dani': { glas: 1 } } } }] }] },
  // Alarm → alle draußen → die Türen stehen offen. Die Haustüren sind dann zu (weltlauf/pannen.js), hinein geht es durch die Fluchttür daneben
  ...[['wing-2000', [53, 85]], ['wing-3000', [74, 118]], ['wing-4000', [102, 137]]].map(([karte, at], i) => ({ id: `chaos-flucht-${i}`, karte: 'out', at, name: 'Fluchttür', zeichen: 'hand', zeichne: { form: 'schild', farbe: '#3CA050', gross: 3 }, wenn: { ereignis: 'weltlauf-feueralarm' }, rede: [
    { sagt: 'Die Fluchttür steht sperrangelweit offen. Alles strömt heraus, im Bademantel, mit Kissen, einer mit Fernseher. Drinnen stehen die Zimmertüren offen.', wahl: [
      { text: 'Gegen den Strom hinein', chance: { basis: 0.7, kunst: 'bluff', traegt: { kittel: 0.2, badesachen: 0.1 } }, gut: { wirkung: [{ wirkung: { versetze: { karte, at: [22, 24] } } }, { wirkung: k => sag(k, '„Ich hab das Bügeleisen an!“ Alle machen Platz. Oben im Flur stehen Türen offen.') }] }, schlecht: { sagt: 'Der Strom ist stärker. Ihr steht wieder auf dem Rasen, neben jemandem mit Kissen.', wirkung: { laune: -1, dauert: 2 } } },
      { text: 'Tür aufhalten, wie sich das gehört', wenn: { einmal: 'chaos-tuerhalter' }, sagt: 'Vierzig Leute sagen Danke. In sechs Sprachen.', wirkung: { einmal: 'chaos-tuerhalter', dauert: 4, ruf: { personal: 3, englaender: 2 }, laune: 3 } }, { text: 'Draußen bleiben' }] }] })),
  ...[['wing-2000', 9], ['wing-3000', 28], ['wing-4000', 14]].map(([karte, x], i) => ({ id: `chaos-offen-${i}`, karte, at: [x, 13], name: 'Offene Zimmertür', zeichen: 'hand', zeichne: { form: 'schluessel', farbe: '#F2C94C', gross: 2.5 }, wenn: { ereignis: 'weltlauf-feueralarm', einmal: `chaos-offen-${i}` }, rede: [
    { sagt: ['Die Tür steht offen. Der Fernseher läuft, das Bett ist noch warm, auf dem Tisch liegt ein Reisewecker. Kein Mensch weit und breit.', 'Offen. Auf dem Stuhl ein Fernglas, im Bad brennt Licht. Der Bewohner steht unten in Reihe zwei.', 'Offen. Es riecht nach After-Sun. Auf dem Bett liegt ein sehr goldener Bademantelgürtel.'][i], wahl: [
      { text: 'Reingehen und zugreifen', sagt: 'Drei Schritte rein, ein Griff, drei Schritte raus.', wirkung: { einmal: `chaos-offen-${i}`, gib: { [['chaos-wecker', 'chaos-fernglas', 'chaos-guertel'][i]]: 1 }, tat: { was: 'Beim Alarm im fremden Zimmer gewesen', schwere: 25, r: 9 } } },
      { text: 'Tür zuziehen, wie es sich gehört', sagt: 'Klick. Unter der Tür schiebt später jemand einen Zettel durch: „Danke, wer immer das war.“', wirkung: { einmal: `chaos-offen-${i}`, ruf: { personal: 2 }, zaehle: 'chaos-tuer-zu', laune: 2 } }] }] })),
  { id: 'chaos-eisrest', karte: 'personal', at: [15, 18], name: 'Schmelzendes Eis', zeichen: 'teller', zeichne: { form: 'eis', farbe: '#F2A6C0', gross: 3 }, wenn: { ereignis: 'chaos-kueche-zu', einmal: 'chaos-eisrest' }, rede: [{ sagt: 'Zwölf Liter Vanille, Tendenz flüssig. Der Koch hält euch einen Löffel hin. Es ist ein Hilferuf.', wahl: [{ text: 'Helfen', dauert: 6, sagt: 'Nach dem vierten Liter wird es still in einem.', wirkung: { einmal: 'chaos-eisrest', satt: 22, sonne: -8, laune: 6, ruf: { personal: 2 } } }, { text: 'Kein Hunger' }] }] },
];

const RUFE = ['BEER! NOW!', 'NO BEER, NO PEACE!', 'We want the manager!', 'Two, four, six, eight!'];
const figuren = [
  { id: 'chaos-costa', name: 'Frau Costa, Hoteldirektion', zeigName: true, tags: ['personal'], look: { haar: '#28282F', hemd: '#7A3B5E', hose: '#28282F', kurz: false, brille: true, hand: 'klemmbrett' },
    tag: auftritt({ ort: 'bossa', wenn: BLOCK, tut: 'verhandelt' }, { ort: 'lobby-palace.rezeption', wenn: { eins: ['weltlauf-stromausfall', 'weltlauf-feueralarm', 'chaos-wasser-weg', 'chaos-rohrbruch', 'chaos-hitze', 'chaos-aufstand', 'chaos-freibier', 'chaos-sprinkler'].map(gestern => ({ gestern })) }, tut: 'sucht den Schuldigen' }),
    nah: [{ wenn: BLOCK, r: 6, sagt: 'Wer spricht hier für wen? Einer. Nicht alle.', einmal: 'besuch' }],
    rede: [
      { wenn: k => an(k, 'chaos-zug-3') && gebot(teil(k), 'anfuehrer') && !!teil(k).forderung, sagt: k => `„Sie sind also der Sprecher.“ Sie schreibt es auf. „Und Sie wollen: ${FORDERUNG[teil(k).forderung][0]}.“ Sie schaut auf die Barrikade.`, wahl: [
        { text: 'Hart bleiben', chance: { basis: 0.45, kunst: 'handeln', ruf: { englaender: 0.006 } }, gut: { sagt: '„Gut. Ab morgen. Aber die Liegen räumen SIE weg.“', wirkung: k => einig(teil(k).forderung, true)(k) }, schlecht: { sagt: '„Nein.“ Hinter euch wird gebuht. Man weiß nicht, über wen.', wirkung: { laune: -2, dauert: 4 } } },
        { text: '„Sonst wird die Barrikade höher.“', wenn: k => teil(k).bau > 0, zeige: 'immer', sperre: 'Dafür ist sie zu niedrig. Legt erst eine Liege drauf.', sagt: 'Sie misst mit den Augen. Dann nickt sie. „Unterschreiben Sie hier. Und hier. Das ist ein Bierdeckel.“', wirkung: k => einig(teil(k).forderung, true)(k) },
        { text: 'Heimlich nachgeben: „Ein Handschlag reicht.“', sagt: 'Sie drückt euch die Hand und etwas hinein. 600 Sats. Die Menge jubelt, weil jemand gejubelt hat.', wirkung: k => { einig('handschlag', false)(k); wirke({ sats: 600, merke: { gekauft: k.l.tag } }, k); } }, { text: 'Bedenkzeit' }] },
      { wenn: k => an(k, 'chaos-zug-3') && !gebot(teil(k), 'anfuehrer'), sagt: '„Reden Sie mit denen? Ich komme mit ‚Beer now‘ nicht weiter. Was wollen die wirklich?“', wahl: [
        { text: 'Vermitteln: Fass heute, Entschuldigung morgen', dauert: 6, chance: { basis: 0.55, kunst: 'mitleid', ruf: { personal: 0.005, englaender: 0.005 } }, gut: { sagt: 'Sie bekommt Ruhe, die bekommen ein Fass, ihr bekommt Durst vom Reden. Frieden.', wirkung: k => { teil(k).rolle = 'vermittler'; einig('handschlag', false)(k); wirke({ sats: 400, ruf: { personal: 4 } }, k); } }, schlecht: { sagt: 'Ihr habt „Fass“ mit „bus“ übersetzt. Jetzt warten siebzig Leute auf einen Bus.', wirkung: { laune: -2 } } },
        { text: '„Freibier. Für alle. Sie haben es zuerst gesagt.“', chance: { basis: 0.35, kunst: 'bluff' }, gut: { sagt: 'Sie blättert im Vertrag. Sie findet die Stelle nicht. Sie unterschreibt.', wirkung: k => { teil(k).rolle = 'vermittler'; einig('freibier', true)(k); } }, schlecht: { sagt: '„Das habe ich NICHT gesagt.“ Sie hat es wirklich nicht gesagt.', wirkung: { ruf: { personal: -2 } } } }, { text: 'Ich verstehe auch nur „Beer“.' }] },
      { wenn: k => !!k.s.einmal['chaos-verhoert'] && heute(k, 'chaos-verhoert'), sagt: '„Danke, ich habe Ihre Aussage. Ich lese sie heute Abend noch einmal. Laut.“' },
      { sagt: k => { const t = teil(k).gestern.serie.map(x => x.id); return `„Gestern ist hier einiges passiert. ${t.length ? 'Jemand hat daran gedreht.' : 'Die Technik sagt: Zufall. Ich sage: Gast.'} Wo waren Sie?“ Ihr Stift ist rot.`; }, wahl: [
        { text: '„An der Bar. Den ganzen Tag.“', chance: { basis: 0.55, kunst: 'bluff', ruf: { personal: 0.006 } }, wirkung: { einmal: 'chaos-verhoert' }, gut: { sagt: '„Das haben alle gesagt.“ Sie streicht euch trotzdem durch.', wirkung: { fahndung: -12, laune: 2 } }, schlecht: { sagt: '„Welche Bar?“ Pause. Zu lange Pause.', wirkung: { fahndung: 15 } } },
        { text: 'Alles zugeben', wenn: k => teil(k).gestern.serie.length > 0, sagt: 'Sie ist so überrascht, dass sie nur die Reparatur berechnet. 500 Sats. „Und Sie wischen das nächste Mal selbst.“', wirkung: { einmal: 'chaos-verhoert', sats: -500, fahndung: -40, ruf: { personal: 4 }, sammle: { 'chaos-momente': 'chaos-m-gestanden' }, tagebuch: 'Alles zugegeben. Es war teuer und fühlte sich gut an. In dieser Reihenfolge.' } },
        { text: '„Es war der Wind.“', sagt: '„Der Wind.“ Sie schreibt „Wind“ und malt ein Kästchen drumherum.', wirkung: { einmal: 'chaos-verhoert', laune: 2, fahndung: -3 } }] }] },
];
const DOSE = k => Math.round((90 + teil(k).wut * 2.6) / 10) * 10;
const handel = { text: k => `Dosenbier verkaufen (${DOSE(k)} Sats)`, vorn: true, wenn: k => (durst(k) || an(k, 'chaos-bier-leer')) && hat(k.s, 'dosenbier') > 0, sagt: k => (teil(k).verkauft > 5 ? 'Es hat sich herumgesprochen. Hinter ihm stehen schon drei. „For you: any price.“' : '„You, my friend, are a GENTLEMAN.“ Er zahlt, ohne zu zählen.'),
  wirkung: k => { const p = teil(k), preis = DOSE(k); nimm(k.s, 'dosenbier', 1); p.verkauft++; plus(k, 'wut', -3); wirke({ sats: preis, ruf: { englaender: 1 }, zaehle: 'chaos-verkauft', ...(p.verkauft === 6 && { sammle: { 'chaos-momente': 'chaos-m-haendler' } }) }, k); } };
const schild = (farbe, bewegt) => ({ hand: 'schild', handFarbe: farbe, bewegt }), liege = { hand: 'stuhl', handFarbe: '#FFFFFF' };
const anhang = [
  // Aufstand zuerst: Wer mitzieht, steht nicht mehr an
  { tags: ['englaender'], tag: [
    { ort: 'platz-lobby-west', wenn: { ereignis: 'chaos-zug-1' }, teil: 0.6, als: schild('#E0634C', 'jubelt'), tut: 'demonstriert' }, { ort: 'platz-lobby-west', wenn: { ereignis: 'chaos-zug-1' }, als: schild('#FFFFFF'), tut: 'demonstriert' },
    { ort: 'pool-palace', wenn: { ereignis: 'chaos-zug-2' }, als: liege, tut: 'trägt eine Liege' },
    { ort: 'bossa', wenn: BLOCK, teil: 0.5, als: schild('#E0634C', 'jubelt'), tut: 'hält die Barrikade' }, { ort: 'pool-palace', wenn: BLOCK, als: schild('#FFFFFF'), tut: 'singt' }],
    nah: [{ wenn: AUF, r: 3, sagt: RUFE, einmal: 'tag' }, { wenn: LEER, r: 3, sagt: ['It’s empty. EMPTY.', 'You got beer, mate?', 'Warm is fine. Anything is fine.'], einmal: 'tag' }, { wenn: k => ['freibier', 'pommes', 'vorrecht'].includes(teil(k).gestern.ergebnis) && teil(k).gestern.rolle === 'anfuehrer', r: 4, sagt: ['There he is! THE BOSS!', 'Legend. Absolute legend.'], einmal: 'tag' }],
    wahl: [handel, { text: 'Stimmung machen: „Und das lasst ihr euch gefallen?“', wenn: { ...LEER, einmal: 'chaos-hetze' }, chance: { basis: 0.6, kunst: 'bluff' }, wirkung: { einmal: 'chaos-hetze' }, gut: { sagt: 'Sein Gesicht wird erst rot, dann entschlossen. Er holt ein Schild.', wirkung: kette('wut', 25) }, schlecht: { sagt: '„Calm down, mate.“ Ausgerechnet.', wirkung: { laune: -1 } } },
      { text: 'Beruhigen: „Ein neues Fass ist unterwegs.“', wenn: { ...LEER, einmal: 'chaos-ruhe' }, chance: { basis: 0.55, kunst: 'mitleid' }, wirkung: { einmal: 'chaos-ruhe' }, gut: { sagt: 'Er glaubt es. Er sagt es weiter. Jetzt muss es nur noch stimmen.', wirkung: kette('wut', -30) }, schlecht: { sagt: '„They said that at ten.“', wirkung: kette('wut', 5) } }] },
  // Durst: Die Schlange besteht aus Gästen, die eben noch woanders waren
  // Wer ansteht, muss zu der Zeit auch da sein: mittags Familien und Sportler, abends Paare und Leser. Die Engländer stehen nicht an, sie stehen vorn
  { tags: ['familie-gast', 'sportlich', 'paar'], tag: [{ ort: 'bossa', at: POOLBAR, tut: 'steht für ein Bier an' }] }, { tags: ['paar', 'leser', 'selfie', 'sportlich'], tag: [{ ort: 'lobby-palace.bar', at: LOBBYBAR, tut: 'steht für ein Bier an' }] },
  { tags: ['englaender'], tag: [{ ort: 'bossa', teil: 0.35, wenn: { ereignis: 'chaos-durst' }, tut: 'wartet vorn' }, { ort: 'lobby-palace.bar', teil: 0.35, wenn: { ereignis: 'chaos-durst-abend' }, tut: 'wartet vorn' }] },
  { tags: GAESTE, nah: [{ wenn: DU, r: 2.5, sagt: ['Hinten anstellen!', 'Stehen Sie auch für Bier an?', 'Seit wann ist das hier so voll?', 'Ich weiß nicht, wofür das ist. Aber es ist eine Schlange.'], einmal: 'tag' }] },
  { figur: 'gastro-dani', nah: [{ wenn: k => teil(k).gestern.serie.some(x => x.id === 'chaos-zapfhahn' && x.gesehen), r: 4, sagt: 'Ihr. Vom Hahn weg. Drei Schritte.', einmal: 'tag' }], wahl: [
    { text: 'Rationieren: ein Bier pro Kopf', vorn: true, wenn: k => durst(k) && !teil(k).ration, chance: { basis: 0.7, kunst: 'handeln' }, gut: { sagt: '„Ein Bier. Pro Kopf. Kopf ist, wer einen Hals hat.“ Das Fass hält jetzt doppelt so lang. Die Stimmung nicht.', wirkung: k => { teil(k).ration = true; wirke({ ruf: { personal: 3, englaender: -2 } }, k); } }, schlecht: { sagt: '„Sag DU denen das.“', wirkung: { laune: -1 } } },
    { text: 'Wie viel ist noch im Fass?', wenn: k => !!durst(k) || an(k, 'chaos-bier-leer'), sagt: k => { const p = teil(k); return p.bier <= 0 ? 'Dani klopft. Es klingt wie eine Glocke. „Im Lieferhof, neben den Containern hinter dem Haupthaus, steht noch eins. Wer es herrollt, trinkt umsonst. Also wie immer.“' : `Dani klopft ans Fass. „${p.bier > 60 ? 'Mehr als halb voll.' : p.bier > 25 ? 'Weniger als halb.' : 'Fast nur noch Schaum.'} ${p.ration ? 'Dank der Ration.' : 'Bei der Schlange nicht mehr lang.'}“`; } },
    { text: 'Zwei Dosen hinten herum', wenn: { ...LEER, einmal: 'chaos-dosen' }, chance: { basis: 0.35, kunst: 'mitleid', ruf: { personal: 0.008 } }, wirkung: { einmal: 'chaos-dosen' }, gut: { sagt: 'Unter der Theke, in ein Handtuch gewickelt. „Das ist Shampoo.“', wirkung: { gib: { dosenbier: 2 } } }, schlecht: { sagt: '„Ich hab selber keins. Schau mich an.“' } }] },
];
export default {
  punkte, figuren, anhang, engpaesse,
  ereignisse: [
    { id: 'chaos-kueche-zu', name: 'Küche zu', dauer: 150, chance: 0, text: 'Die Küche ist kalt. In den Restaurants gibt es nichts Warmes. Es spricht sich herum.', tagebuch: 'Die Küche blieb kalt. Alle fanden, dann eben Bier.' },
    { id: 'chaos-durst', name: 'Andrang an der Poolbar', ort: 'bossa', dauer: 180, chance: 0, text: 'Alles strömt an die Bossa Bar am großen Pool. Die Schlange wächst.', darin: SCHUEBE('chaos-andrang') },
    { id: 'chaos-durst-abend', name: 'Andrang an der Lobbybar', ort: 'lobby-palace', dauer: 180, chance: 0, text: 'Alles drängt an die Lobbybar. Die Schlange reicht bald bis zur Rezeption.', darin: SCHUEBE('chaos-gedraenge') },
    { id: 'chaos-bier-leer', name: 'Bier alle', dauer: 180, chance: 0, text: 'Es ist still an der Theke. Zu still. Das Bier ist alle. Im ganzen Hotel.', tagebuch: 'Das Bier war alle. Man wird sich noch lange fragen, wo man da gerade stand.' },
    { id: 'chaos-aufstand', name: 'Der Engländer-Aufstand', dauer: 110, chance: 0, text: 'Es reicht! Die Engländer ziehen mit Schildern vor die Lobby. „NO BEER, NO PEACE!“ An der Poolbar wird ein Sprecher gewählt.', tagebuch: 'Ein Aufstand. Mit Schildern, Liegen und erstaunlich guter Laune.', wirkung: { 'weltlauf-trubel': 20 },
      darin: [{ id: 'chaos-zug-1', name: 'Demonstration vor der Lobby', ab: 0, dauer: 20 }, { id: 'chaos-zug-2', name: 'Liegen für die Barrikade', ab: 20, dauer: 16 }, { id: 'chaos-zug-3', name: 'Barrikade an der Poolbar', ab: 36, dauer: 400 }] },
  ],
  aktivitaeten: { 'chaos-fass': { form: 'weg', name: 'Das Fass zur Poolbar', text: 'Fünfzig Liter vom Lieferhof zur Bossa Bar am großen Pool. Es zieht nach links.', ziel: 'bossa', sek: 260, tempo: 0.8, traegt: { form: 'eimer', farbe: '#9AA0A6' },
    geschafft: k => { const p = teil(k); plus(k, 'bier', 70); plus(k, 'wut', -35); wirke({ zaehle: 'chaos-fass', ruf: { personal: 4, englaender: 4 }, laune: 6, sats: 200, gib: { dosenbier: 1 }, effekt: { art: 'jubelt', gruppe: true, r: 8 }, sammle: { 'chaos-momente': 'chaos-m-fass' }, tagebuch: 'Ein Bierfass durchs halbe Resort gerollt. Applaus von Leuten, die sonst nie klatschen.' }, k); if (p.bier > 0) stoppe(k, 'chaos-bier-leer'); }, geschafftText: 'Das Fass ist da. Dani küsst es. Euch auch fast.', abbruch: { laune: -2, sagt: 'Das Fass rollt allein weiter. In den Lieferhof zurück. Bergauf. Unheimlich.' } } },
  karten: { 'chaos-zapf': { name: 'Fassbier an der Poolbar', text: 'Vom Fass. Solange eins da ist.', ort: 'bossa', ai: true, warte: 2, ruf: 'personal', art: 'bar', platz: 'theke', posten: [
    { id: 'chaos-fass-klein', name: 'Kleines vom Fass', text: 'Zwei Schluck, sagt Christian.', wenn: k => !teil(k).ration || !k.s.heute.n['chaos-gezapft'], sperre: 'Rationiert. Ihr hattet schon eins. Dani merkt sich Gesichter.', wirkung: { pegel: 9, laune: 2, zaehle: 'chaos-gezapft' } },
    { id: 'chaos-fass-gross', name: 'Großes vom Fass', text: 'Mit Schaum bis Formentera.', wenn: k => !teil(k).ration, sperre: 'Rationiert. Große gibt es heute nicht.', wirkung: k => { plus(k, 'bier', -1); wirke({ pegel: 16, laune: 4, zaehle: 'chaos-gezapft' }, k); } },
    { id: 'chaos-krone', name: 'Das Freibier des Volkes', text: 'Erkämpft gestern. Ein ganzer Liter, mit Fähnchen.', wenn: k => teil(k).gestern.ergebnis === 'freibier' && !heute(k, 'chaos-krone'), sperre: 'Gibt es nur am Tag nach einem gewonnenen Aufstand.', wirkung: { einmal: 'chaos-krone', pegel: 22, laune: 14, ruf: { englaender: 2 } } },
    { id: 'chaos-pommes', name: 'Pommes rund um die Uhr', text: 'Erkämpft gestern. Heiß, auch wenn die Küche kalt ist.', wenn: k => teil(k).gestern.ergebnis === 'pommes', sperre: 'Gibt es nur am Tag nach einem gewonnenen Aufstand.', wirkung: { satt: 24, laune: 6 } }] } },
  zustaende: { 'chaos-vorrecht': { name: 'Vorrecht', art: 'gut', erklaert: 'Beim Aufstand erkämpft: Ihr kommt heute an jeder Theke viel schneller dran.', warte: 0.4, sprueche: { christian: ['Vordrängeln, aber mit Urkunde.'], ramona: ['Endlich steht es mir auch schriftlich zu.'] } } },
  dinge: {
    'chaos-trinkgeldglas': { name: 'Danis Trinkgeldglas', text: 'Klimpert. Klebt. Gehört Dani.', tags: ['diebesgut'], hehler: 420, zeichne: { form: 'glas', farbe: '#F2C94C' } },
    'chaos-wecker': { name: 'Fremder Reisewecker', text: 'Klingelt um 5:55 Uhr. Jeden Tag. Irgendwer will Liegen reservieren.', tags: ['diebesgut'], hehler: 260 },
    'chaos-fernglas': { name: 'Fremdes Fernglas', text: 'Eingestellt auf Reihe eins.', tags: ['diebesgut'], hehler: 480 },
    'chaos-guertel': { name: 'Goldener Bademantelgürtel', text: 'Ohne Bademantel wirkt er noch goldener.', tags: ['diebesgut'], hehler: 340 } },
  sprueche: [
    { wenn: { ereignis: 'chaos-kueche-zu' }, wer: 'hildegard', sagt: ['Ich hab noch Kekse. Für alle. Für fast alle.', 'Kalt ist auch gegessen.'] }, { wenn: { ereignis: 'chaos-kueche-zu' }, wer: 'ramona', sagt: 'Kalte Küche, voller Preis. Ich schreib das auf.' },
    { wenn: LEER, wer: 'christian', sagt: ['Angebot null. Wer jetzt Dosen hat, ist König.', 'Ich hab das kommen sehen. Mein Glas auch.'] }, { wenn: LEER, wer: 'micha', sagt: 'Im Laden gibt es Dosen. Ich sag nur: Marge.' },
    { wenn: AUF, wer: 'viktor', sagt: 'Endlich diskutiert hier mal jemand. Falsch, aber laut.' }, { wenn: AUF, wer: 'hildegard', sagt: 'Die nehmen LIEGEN dafür? Das geht zu weit.' }],
};
export const verkaufspreis = DOSE;
