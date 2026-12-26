// Ibiza-Welt, Paket „lokale“: El Bastió Daurat, das feine Lokal an der Plaça de Vila (Parzelle stadt.lokal-07), mit seinem Innenraum stadt-lokal
// (tools/lokale/raeume.py: Gastraum, Küche hinter Glas, Toilette, Weinkeller). Alles erfunden. Reservierung und Kleiderregel an der Tür,
// drinnen das Menü; die Zeche prellt man hier durch das Küchenfenster, wenn der Koch um halb im Keller raucht.
import { wirke } from '../kern.js';
import { L, ORT, WIRT, po, prelle, tisch, summe, stamm, verbot } from './bau.js';

export const RAUM = 'stadt-lokal', GAST = `${RAUM}.gastraum`, KUECHE = `${RAUM}.kueche`, KELLER = `${RAUM}.keller`, WC = `${RAUM}.wc`;
const ANSELM = WIRT('07'), KOCH = L('koch'), DRAUSSEN = { ort: 'stadt.bastion-sant-joan', platz: 'treff' };
const pause = k => !k.zaehle(KUECHE); // der Koch raucht jede Stunde um halb im Keller (er geht um fünf vor halb los und ist gegen Viertel vor zurück): Dann steht in der Küche keiner

export const L07 = { nn: '07', name: 'El Bastió Daurat', tab: true, viertel: 'tor', offen: [['13:00', '16:00'], ['20:00', '00:30']], zu: 'El Bastió Daurat öffnet mittags um eins und abends um acht. Davor poliert Don Anselm das Besteck. Jedes Teil einzeln.',
  text: 'Schweres Papier, keine Preise auf der Karte für die Dame. Auf der anderen stehen sie. Leider.', warte: 4,
  wirt: { name: 'Don Anselm', look: { haar: '#C9C9C9', hemd: '#28282F', hose: '#28282F', brille: true, hand: 'buch' }, ruft: 'Herrschaften! Die Rechnung! Das hat es hier seit 1974 nicht gegeben!',
    gruss: ['Don Anselm rückt den Stuhl zurecht, bevor man sitzt. Danach noch einmal.', '„Auf der Terrasse servieren wir die kleine Karte. Das Menü gibt es drinnen. Mit Reservierung. Und langer Hose.“'],
    stamm: 'Don Anselm verbeugt sich einen Zentimeter tiefer als bei anderen. Der Tisch am Fenster zur Küche ist gedeckt.',
    haus: ['„Haben die Herrschaften reserviert?“ Er weiß die Antwort. Er fragt trotzdem.', '„Mittags nehmen wir Gäste ohne Reservierung. Abends nehmen wir Gäste mit Reservierung. Kurze Hosen nehmen wir nie.“'],
    tipp: ['„Das Menü. Sieben Gänge. Der vierte ist ein Punkt auf einem Teller. Er ist der beste.“'], dank: 'Don Anselm nimmt das Trinkgeld entgegen wie einen Orden.',
    verbot: 'Don Anselm sieht durch dich hindurch. „Wir sind ausgebucht. Für Sie bis auf Weiteres.“ Im Reservierungsbuch steht dein Name. Durchgestrichen. Mit Lineal.',
    rede: [{ id: 'voll', nur: true, sagt: '„Für heute Abend? Wir sind ausgebucht. Seit März.“ Er klappt das Buch zu. Nicht ganz.', wahl: [
      { text: 'Einen Schein ins Buch legen (600 Sats)', kostet: { sats: 600 }, pleite: 'Für das Buch von Don Anselm braucht es 600 Sats.', wirkung: { einmal: 'lokale-reserviert', ruf: { wirte: 1 } }, sagt: 'Das Buch geht wieder auf. „Ich sehe gerade: Tisch vier ist frei geworden. Ein Todesfall. Im übertragenen Sinn.“' },
      { text: 'So tun, als wäre man jemand', chance: { kunst: 'bluff', basis: 0.3, traegt: { schick: 0.15 }, zustand: { betrunken: -0.2 } },
        gut: { sagt: '„Selbstverständlich. Verzeihen Sie. Ihr Tisch ist seit Wochen vorbereitet.“ Er hat keine Ahnung, wer du bist. Du auch nicht mehr.', wirkung: { einmal: 'lokale-reserviert', laune: 5 } },
        schlecht: { sagt: '„Vice President.“ Don Anselm schreibt es auf. „Wovon?“ Es fällt dir nichts ein.', wirkung: { laune: -3, ruf: { wirte: -1 } } } },
      { text: 'Viktor will das Buch sehen', wenn: { team: 'viktor' }, dauert: 15, chance: { kunst: 'ausdauer', basis: 0.3 },
        gut: { sagt: 'Viktor liest das Buch. Seite für Seite. Auf Seite neun ist ein Tisch doppelt vergeben, auf Seite zwölf keiner. Don Anselm gibt auf.', wirkung: { einmal: 'lokale-reserviert', laune: 4 } },
        schlecht: { sagt: '„Das Buch ist Betriebsgeheimnis.“ Viktor bestreitet das. Es hilft nicht.', wirkung: { laune: -2 } } },
      { text: 'Morgen wiederkommen' }] }],
    wahl: [
      { text: 'Einen Tisch für heute Abend reservieren', wenn: { zeit: ['05:30', '17:00'], einmal: 'lokale-reserviert' }, wirkung: { einmal: 'lokale-reserviert', tagebuch: 'Tisch im Bastió Daurat reserviert. Lange Hose nicht vergessen.' }, sagt: '„Heute Abend. Ab acht.“ Er trägt es ein, mit Füller. „Die Herren tragen lange Hosen. Die Damen, was sie möchten.“' },
      { text: 'Einen Tisch für heute Abend', wenn: { zeit: ['17:00', '05:00'], einmal: 'lokale-reserviert' }, weiter: 'voll' },
      { text: 'Wie ist das mit der Kleidung?', sagt: '„Lange Hose oder etwas, das ich schick nennen kann. Im Hotel gibt es Boutiquen. In La Marina auch.“' }] } };
const p07 = (...a) => po(L07, ...a);
const KLEIN = [
  p07('garnele', 'Rote Garnele, roh', 'Von der Nachbarinsel. Zwei Stück. Man isst sie langsam, damit es sich lohnt.', 2800, { satt: 8, laune: 15 }),
  p07('tomate', 'Tomate in drei Texturen', 'Eine Tomate. Dreimal.', 1600, { satt: 6, laune: 4 }),
  p07('flao', 'Flaó, zerlegt', 'Der Käsekuchen aus der Bäckerei unten am Markt, auseinandergenommen. Unten kostet er ein Drittel und hält zusammen.', 1200, { satt: 8, 'gastro-zucker': 10, laune: 7 }, { insel: 'flao' }),
  p07('glas', 'Glas vom Hauswein', 'Der Hauswein hat einen Namen, einen Jahrgang und eine Meinung.', 900, { pegel: 14, laune: 6 }),
  p07('wasser', 'Wasser, still oder mit Meinung', 'Hier kostet das Wasser Geld. Dafür hat es einen Jahrgang.', 700, { kater: -8, laune: -1 }),
  p07('caleta', 'Café caleta, am Tisch flambiert', 'Der Kellner zündet ihn an. Der Koch kommt aus der Küche, um zuzusehen. Alle sehen zu.', 950, { pegel: 10, 'gastro-koffein': 16, laune: 9, zustand: { 'lokale-ablenkung': 30 }, effekt: [{ art: 'steigt', was: 'rauch', n: 5 }, { art: 'blitzt', farbe: '#FFB040', ms: 300 }] }, { insel: 'caleta', sagt: 'Eine blaue Flamme. Der ganze Raum schaut her. Auch der Koch steht in der Schwingtür.' }),
];
const GROSS = [
  p07('menu', 'Menü, sieben Gänge', 'Sieben Teller. Auf jedem liegt etwas Kleines und daneben ein Punkt. Der Punkt ist auch ein Gang.', 6500, { satt: 45, laune: 20, erholung: 8, zustand: { 'lokale-fein': 180 } }, { dauert: 75, sagt: 'Nach dem siebten Gang legt Don Anselm ein Kärtchen hin. Darauf steht, was es war. Man hätte es nicht erraten.' }),
  p07('bullit', 'Bullit de peix in zwei Akten', 'Erst der Fisch, dann der Reis. Zwischen den Akten wird das Besteck gewechselt und die Tischdecke gebürstet.', 3900, { satt: 55, laune: 16 }, { dauert: 50, insel: 'bullit' }),
  p07('sofrit', 'Sofrit pagès, „neu gedacht“', 'Dieselben Zutaten wie beim Bauern, nur einzeln und mit Abstand.', 3200, { satt: 30, laune: 10 }, { insel: 'sofrit' }),
  p07('wein', 'Weinbegleitung', 'Zu jedem Gang ein Glas und ein Vortrag.', 2400, { pegel: 32, laune: 12 }, { dauert: 20 }),
];
L07.posten = KLEIN;
// Drinnen: Rennen geht (zwei Kellner hinterher), klüger ist das Küchenfenster
L07.tisch = { wahl: [{ text: 'Nach drinnen fragen', sagt: '„Drinnen gibt es das Menü. Abends mit Reservierung, immer mit langer Hose. Die Tür ist dort.“' }] };
const INNEN = { id: L('07-innen-tisch'), ort: GAST, platz: 'tisch', karte: L('07-innen'), gruss: ['Ein Kellner legt dir die Serviette auf den Schoß. Ungefragt. Er streicht sie glatt.', '„Das Menü hat heute sieben Gänge. Der vierte ist ein Punkt.“ Der Kellner sagt es ohne zu lächeln.'],
  wahl: [{ text: 'Zur Toilette gehen (und dabei an der Küche vorbei)', sagt: 'Die Toilette ist hinten rechts. Die Schwingtür zur Küche ist daneben. Durch die Glaswand sieht man den Herd.' }],
  prellen: { text: 'Don Anselm steht an der Tür. Zwei Kellner stehen dazwischen. Vorn hinaus heißt: rennen. Hinten hat die Küche ein Fenster zur Gasse.', wahl: [
    { text: 'Vorn hinaus. Rennen!', wirkung: k => prelle(k, L07, { von: ['lokale-kellner-07', 'lokale-k-07'], n: 2 }), sagt: 'Eine Serviette fliegt. Zwei Kellner auch.' },
    { text: 'Sitzen bleiben und auf die Küche warten', sagt: 'Durch die Glaswand sieht man, wann der Herd allein ist. Aufstehen kann man jederzeit. „Zur Toilette“ glaubt einem hier jeder.' }] } };

const kochPlan = () => { const t = [{ von: '05:30', weg: true }];
  for (const [a, b] of [[13, 16], [20, 24]]) { t.push({ von: `${a - 1}:40`, ort: KUECHE, platz: 'personal', was: 'koch', tut: 'kocht' }); for (let h = a; h < b; h++) t.push({ von: `${h}:25`, ort: KELLER, platz: 'personal', was: 'keller', tut: 'raucht im Keller' }, { von: `${h}:38`, ort: KUECHE, platz: 'personal', was: 'koch', tut: 'kocht' }); t.push({ von: b === 24 ? '00:40' : `${b}:10`, weg: true }); }
  return t; };
const zurueck = { versetze: { ort: GAST, platz: 'durchblick' } };

export default {
  orte: {
    [RAUM]: { name: 'El Bastió Daurat, drinnen', offen: L07.offen, zu: L07.zu, licht: 0.35, zugang: [
      { wenn: k => !verbot(k, '07'), sonst: 'Hausverbot im Bastió Daurat. Dein Name steht im Buch. Durchgestrichen.', wer: ANSELM },
      { wenn: { ohne: ['gesucht', 'grossfahndung'] }, sonst: '„Ausgebucht.“ Don Anselm sieht auf ein Blatt neben der Kasse. Darauf ist eine Zeichnung. Sie sieht dir ähnlich. Erst muss Gras über die Sache wachsen.', wer: ANSELM },
      { wenn: { eins: [{ zeit: ['13:00', '16:00'] }, { nicht: { einmal: 'lokale-reserviert' } }, k => stamm(k, '07')] }, sonst: '„Haben die Herrschaften reserviert?“ Abends kommt man nur mit Reservierung hinein. Don Anselm steht an der Tür und nimmt sie an.', wer: ANSELM },
      { wenn: { eins: [{ traegt: { tag: 'lange-hose' } }, { traegt: { tag: 'schick' } }] }, sonst: '„Mit kurzen Hosen bis zur Tür. Nicht weiter.“ Eine lange Hose oder etwas Schickes hilft.', wer: ANSELM }],
      klang: [{ musik: { bpm: 66, noten: [64, 0, 67, 0, 71, 0, 67, 0], form: 'sine', laut: 0.2 }, rauschen: { laut: 0.15, tief: 900 } }] },
    [KUECHE]: { klang: [{ rauschen: { laut: 0.5, tief: 2400, hoch: 400 } }] },
    [KELLER]: { licht: 0.1 },
  },
  karten: { [L('07-innen')]: { name: 'El Bastió Daurat', text: L07.text, ort: GAST, warte: 4, ruf: 'wirte', art: 'essen', bringt: ['lokale-kellner-07'], zettel: 'auf den Zettel', platz: 'sitz', posten: [...GROSS, ...KLEIN] } },
  figuren: [
    { id: L('kellner-07'), name: 'Kellner', n: 2, versatz: 3, tags: ['lokale-kellner', 'lokale-kellner-07'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hand: 'tablett' },
      tag: [{ von: '05:30', weg: true }, { von: '12:40', ort: GAST, platz: 'personal', was: 'kellner', tut: 'bedient' }, { von: '16:10', weg: true }, { von: '19:40', ort: GAST, platz: 'personal', was: 'kellner', tut: 'bedient' }, { von: '00:40', weg: true }],
      nah: [{ wenn: { zustand: 'lokale-blauzunge' }, r: 3, sagt: 'Der Herr hat da … etwas Blaues. Im Gesicht. Innen.', einmal: 'tag' }, { wenn: { zustand: 'lokale-knoblauch' }, r: 3, sagt: 'Ich lasse ein Fenster öffnen.', einmal: 'tag' }],
      plausch: [['Tisch vier fragt nach Ketchup.', 'Sag ihm, der Koch hat ein Messer.'], ['Wie viele Gänge hat das Menü heute?', 'Sieben. Der Punkt zählt mit.']],
      rede: [{ sagt: ['„Sehr wohl.“ Er sagt es zu allem.', '„Ich komme an Ihren Tisch.“ Er geht an einen anderen.', '„Die Toilette ist hinten rechts. Die Küche ist nicht die Toilette.“'] }] },
    { id: KOCH, name: 'Chef Ignasi', zeigName: true, tags: ['lokale-koch'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', kurz: false, haar: '#2B2B2B', hut: 'kappe' }, tag: kochPlan(),
      nah: [{ wenn: { bei: KELLER }, r: 3, sagt: 'Fünf Minuten. Ich habe fünf Minuten. Was willst du hier unten?', einmal: 'besuch' }],
      rede: [{ wenn: { tut: 'raucht im Keller' }, sagt: '„Um halb rauche ich. Zehn Minuten. In der Zeit kocht die Küche allein. Sie kann das besser, als man denkt.“' },
        { sagt: ['„Raus aus meiner Küche.“', '„Der Punkt auf dem Teller ist kein Fleck. Er ist ein Gang.“'], wahl: [{ text: 'Das Essen loben', wenn: { einmal: 'lokale-koch-lob' }, wirkung: { einmal: 'lokale-koch-lob', zustand: { 'lokale-ablenkung': 12 }, ruf: { wirte: 1 } }, sagt: 'Ignasi wischt sich die Hände ab. „Welcher Gang?“ Jetzt erklärt er ihn. Er schaut dabei auf den Teller, nicht auf dich.' }, { text: 'Gehen.' }] }] },
  ],
  punkte: [
    tisch(L07, INNEN),
    { id: L('durchblick'), ort: GAST, platz: 'durchblick', name: 'Glaswand zur Küche', zeichen: 'lupe', rede: [{ sagt: k => (pause(k) ? 'Der Herd ist allein. Ein Topf kocht vor sich hin. Die Tür zum Keller steht offen, es riecht nach Zigarette. Das Fenster zur Gasse steht auch offen.' : 'Chef Ignasi kocht. Er sieht nicht auf. An der Wand hängt ein Zettel: „Pause: immer um halb. Zehn Minuten. Nicht stören.“'),
      wirkung: { flag: { 'lokale-wissen-fenster': true } }, wahl: [{ text: 'Weiter zusehen', dauert: 10, sagt: 'Zehn Minuten Küche. Man lernt nichts über das Kochen und alles über den Koch.' }, { text: 'Genug gesehen' }] }] },
    { id: L('fenster'), ort: KUECHE, platz: 'fenster', name: 'Küchenfenster', zeichen: 'tuer', jagd: true, rede: [
      { wenn: { jagd: true }, sagt: 'Das Fenster! Ein Fuß auf den Herd, einer auf das Fensterbrett.', wahl: [{ text: 'Hinaus!', wirkung: { versetze: DRAUSSEN, jagd: false, laune: 6, zaehle: 'lokale-fenster' }, sagt: 'Draußen ist das Bollwerk. Drinnen flucht jemand in drei Sprachen.' }] },
      { sagt: k => `Das Fenster zur Gasse steht offen. Dahinter liegt das Bollwerk Sant Joan.${summe(k, '07') ? ` Auf dem Zettel am Tisch stehen ${Math.round(summe(k, '07')).toLocaleString('de-DE')} Sats.` : ''}`, wahl: [
        { text: 'Hinausklettern, ohne zu zahlen', wenn: k => summe(k, '07') > 0, wirkung: [{ wirkung: k => prelle(k, L07, { zeuge: false, jagd: false }) }, { wirkung: { versetze: DRAUSSEN, laune: 10, zaehle: 'lokale-fenster', sammle: { 'lokale-gegessen': 'lokale-g-fenster' } } }], sagt: 'Ein Fuß auf den Herd, einer auf das Fensterbrett. Keiner hat es gesehen. Im Buch steht trotzdem dein Name.' },
        { text: 'Hinausklettern', wenn: k => !summe(k, '07'), wirkung: { versetze: DRAUSSEN, laune: 3 }, sagt: 'Man hätte auch die Tür nehmen können. Das hier war schöner.' },
        { text: 'Lieber nicht' }] }] },
    { id: L('wc'), ort: WC, platz: 'wc', name: 'Toilette', zeichen: 'tropfen', rede: [{ sagt: 'Marmor, Stoffhandtücher, eine Kerze. An der Innenseite der Tür hat jemand mit Kugelschreiber geschrieben: „Der Koch raucht um halb. Fenster!“', wirkung: { flag: { 'lokale-wissen-fenster': true } },
      wahl: [{ text: 'Frisch machen', wenn: { einmal: 'lokale-wc' }, dauert: 5, wirkung: { einmal: 'lokale-wc', laune: 2, erholung: 2, ende: 'lokale-blauzunge' }, sagt: 'Kaltes Wasser, warmes Handtuch. Hier könnte man wohnen.' }, { text: 'Hinaus' }] }] },
    { id: L('regal'), ort: KELLER, platz: 'regal', i: 0, name: 'Weinregal', zeichen: 'glas', rede: [{ sagt: 'Flaschen bis unter die Decke. Auf manchen liegt Staub, auf manchen ein Preisschild. Auf den staubigen keins.', wahl: [
      { text: 'Eine staubige Flasche mitnehmen', wenn: { einmal: 'lokale-flasche-heute' }, zeige: 'immer', sperre: 'Eine am Tag fällt nicht auf. Zwei schon.', wirkung: { einmal: 'lokale-flasche-heute', gib: { 'lokale-flasche': 1 }, tat: { was: 'Flasche aus dem Weinkeller (Bastió Daurat)', schwere: 15, r: 7 }, zaehle: 'lokale-flasche' }, sagt: 'Jahrgang 1998. Sie klimpert nicht. Sie ist zu teuer, um zu klimpern.' },
      { text: 'Nur schauen', wirkung: { laune: 1 } }] }] },
  ],
  wachen: [{ id: L('kueche'), name: 'Der Koch', figur: KOCH, orte: [KUECHE, KELLER], ausser: { zustand: 'lokale-ablenkung' }, r: 7, frist: 1.5, pause: 30, ruft: 'He! Gäste raus aus der Küche!',
    folge: { wirkung: { zaehle: 'lokale-kueche-erwischt' }, rede: [{ sagt: 'Chef Ignasi hält einen Kochlöffel wie eine Waffe. „Die Toilette ist die andere Tür. Das wissen Sie. Das wissen alle.“', wahl: [
      { text: 'Ich wollte dem Koch danken.', chance: { kunst: 'mitleid', basis: 0.35, zustand: { 'lokale-fein': 0.25, betrunken: -0.15 } },
        gut: { sagt: '„Danken.“ Er lässt den Löffel sinken. „Welcher Gang?“ Solange er redet, schaut er nicht her.', wirkung: { zustand: { 'lokale-ablenkung': 12 } } },
        schlecht: { sagt: '„Gedankt wird auf der Rechnung.“ Er zeigt mit dem Löffel zur Tür.', wirkung: zurueck } },
      { text: 'Schon gut, ich gehe.', wirkung: zurueck }] }] } }],
};
