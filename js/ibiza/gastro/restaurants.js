// Ibiza-Welt, Paket „gastro“, Punkt 20: die Bestellrestaurants. Tisch (La Doña und Il Palazzo mit Reservierung), Karte in Gängen, der
// Kellner bringt es, jedes Gericht wirkt anders, am Ende die Rechnung (inklusive, mit Unterschrift und Trinkgeld). Wer drei Gänge schafft,
// ist im Zustand „Drei Gänge“. La Doña (Mexiko), Il Palazzo (Italien, Dresscode), Portofino (Strand), Sa Figuera (Tapas unterm Feigenbaum).
import { wirke, nimm, hat, WT } from '../kern.js';
import { hosen, ohneHose } from '../wege.js';
import { merkeAn } from '../zimmer/gemein.js';
import { po, service, mische, stempel, ALARM, DRAUSSEN, HOSE, TROCKEN, NUECHTERN } from './bau.js';
import { st } from './stand.js';

const GANG = { v: 'Vorspeise', h: 'Hauptgang', d: 'Dessert', g: 'Dazu' };
// Ein Posten der Speisekarte: Gang zählen (gastro-<lokal>-v/h/d), Hauptgang stempelt den Buffet-Pass, der dritte Gang schließt das Menü ab
export function gang(lokal, art, id, name, text, wirkung, x = {}) {
  const alkohol = wirkung.pegel >= 10, z = `gastro-${lokal}-`;
  const p = po(id, `${GANG[art]}: ${name}`, text, [{ wirkung: { ...wirkung, ...(alkohol && { zaehle: 'gastro-drink' }), ...(art === 'h' && x.pass !== false && stempel(x.pass || lokal)) } },
    ...(art === 'g' ? [] : [{ wirkung: { zaehle: `${z}${art}` } }, { wenn: { heute: { [`${z}v`]: 1, [`${z}h`]: 1, [`${z}d`]: 1 }, einmal: `gastro-menue-${lokal}` }, wirkung: { einmal: `gastro-menue-${lokal}`, zaehle: ['gastro-mahl', 'gastro-menue'], zustand: { 'gastro-menue': 180 }, laune: 5, tagebuch: 'Drei Gänge, ein Tisch, kein Buffet. So geht Urlaub.' } }])],
  x);
  delete p.pass;
  return alkohol ? { ...p, wenn: p.wenn ? { alle: [p.wenn, { ohne: 'voll' }] } : { ohne: 'voll' }, sperre: p.sperre || 'Der Kellner stellt dir ein Wasser hin. Das ist die Antwort.' } : p;
}
const heuteTisch = l => ({ nicht: { einmal: `gastro-tisch-${l}` } }); // Merker steht auf heute: der Tisch ist reserviert
const speisekarte = (lokal, name, text, posten, orte, x = {}) => Object.fromEntries(orte.map(([k, ort]) => [`gastro-${lokal}${k ? `-${k}` : ''}`, { name, text, ort, ai: true, warte: 2.5, ruf: 'personal', art: 'essen', sammlung: 'gastro-speisen', platz: 'sitz', bringt: [`kellner-${lokal}`], ...x, posten }]));
// Gespräch am Tisch: Reservierung, Karte, Eigenheit des Hauses, Rechnung mit Trinkgeld
const tisch = (lokal, k, ort, { sagt, extra = [], frei = null, rechnung, x = {} }) => ({ id: `gastro-${lokal}-t${k}`, ort, platz: 'tisch', jede: true, klein: true, name: 'Tisch', zeichen: 'teller', ohneMerk: true, ...x, rede: [
  ...(frei || []),
  { sagt, wahl: [{ text: 'Die Karte, bitte', tun: { karte: `gastro-${lokal}${k ? `-${k}` : ''}` } }, ...extra,
    { text: 'Die Rechnung, bitte', wenn: { heute: { [`gastro-${lokal}-h`]: 1 }, einmal: `gastro-rechnung-${lokal}` }, zeige: 'immer', sperre: 'Erst essen, dann zahlen. Beides einmal am Tag.', weiter: 'rechnung' }, { text: 'Doch nicht' }] },
  { id: 'rechnung', nur: true, sagt: rechnung, wirkung: { einmal: `gastro-rechnung-${lokal}` }, wahl: [
    { text: 'Unterschreiben und 300 Sats dazulegen', kostet: { sats: 300 }, zeige: 'immer', pleite: 'Die Geste zählt. Aber sie kostet 300 Sats.', wirkung: { ruf: { personal: 4 }, laune: 3, zaehle: 'trinkgeld' }, sagt: 'Der Kellner verbeugt sich genau so tief wie der Betrag.' },
    { text: 'Unterschreiben: „Moshe Hillel, Zimmer 1“', chance: { kunst: 'bluff', basis: 0.55, zustand: { 'gastro-mutig': 0.15, betrunken: -0.2 } }, gut: { sagt: 'Er schaut auf die Unterschrift. „Grüße an den Herrn.“', wirkung: { laune: 7, merkeBei: { 'familie-moshe': { rechnung: '+1' } } } }, schlecht: { sagt: '„Der Herr sitzt da drüben.“ Tut er. Er winkt.', wirkung: { ruf: { personal: -3 }, laune: -3 } } },
    { text: 'Unterschreiben. Nur unterschreiben.', wirkung: { ruf: { personal: -1 } }, sagt: 'Er schaut auf das leere Tablett. Dann auf dich. Dann noch einmal.' }] }] });
const schild = l => [{ wenn: { einmal: `gastro-tisch-${l}` }, sagt: ['Auf dem Tisch steht ein Schild: „Reserviert“. Daneben noch eins: „Wirklich“.', 'Reserviert für „Familie Schmitz, 12 Personen“. Es ist ein Zweiertisch.'], wahl: [
  { text: 'Das Schild umdrehen', wenn: { einmal: 'gastro-schild' }, zeige: 'immer', sperre: 'Heute drehst du kein Schild mehr um. Sie haben sie festgeklebt.', chance: { basis: 0.3, zustand: { 'gastro-mutig': 0.3, 'gastro-grossspurig': 0.15, betrunken: -0.15 }, traegt: { schick: 0.15 }, ruf: { personal: 0.01 } }, wirkung: { einmal: 'gastro-schild' },
    gut: { sagt: 'Auf der Rückseite steht: „Frei“. Du bist jetzt Familie Schmitz.', wirkung: { einmal: `gastro-tisch-${l}`, laune: 6, tagebuch: 'Heute Abend waren wir Familie Schmitz.' } }, schlecht: { sagt: 'Eine Hand im weißen Handschuh dreht es zurück.', wirkung: { ruf: { personal: -2 }, zustand: { 'gastro-gemerkt': 90 } } } },
  { text: 'Am Pult nach einem Tisch fragen' }] }];

// ---------- La Doña: mexikanisch, laut, scharf ----------
const DONA = [
  gang('la-dona', 'v', 'guacamole', 'Guacamole am Tisch', 'Die Avocado wird vor deinen Augen zerdrückt. Sie wusste, worauf sie sich einlässt.', { satt: 10, laune: 6, erholung: 1 }, { g: 'e-dip' }),
  gang('la-dona', 'v', 'nachoturm', 'Nacho-Turm', 'Statik: Käse. Wer unten zieht, hat das Spiel verstanden.', { satt: 14, laune: 5, 'gastro-schaerfe': 10, zustand: { 'gastro-durst': 40 } }, { g: 'e-nachos' }),
  gang('la-dona', 'v', 'ceviche', 'Ceviche', 'Der Fisch ist roh, aber in Limette überredet worden.', { satt: 8, 'gastro-saeure': 14, zustand: { 'gastro-kuehl': 30, 'gastro-vitamin': 40 } }, { g: 'e-fisch' }),
  gang('la-dona', 'h', 'tacos', 'Drei Tacos', 'Grün, rot, still. Der stille ist der schlimme.', { satt: 26, 'gastro-schaerfe': 44, laune: 6 }, { g: 'e-taco', sagt: 'Der stille meldet sich. Laut.' }),
  gang('la-dona', 'h', 'mole', 'Huhn in Mole', 'Schokolade und Chili auf einem Huhn. 34 Zutaten, eine davon Geduld.', { satt: 31, 'gastro-zucker': 10, 'gastro-schaerfe': 18, erholung: 6 }, { g: 'e-steak' }),
  gang('la-dona', 'h', 'fajitas', 'Fajitas auf der Eisenplatte', 'Man hört sie, bevor man sie sieht. Danach riecht man sie bis Donnerstag.', { satt: 33, laune: 9, zustand: { 'gastro-abstand': 40 }, effekt: { art: 'steigt', was: 'rauch' } }, { g: 'e-fajita', sagt: 'Es zischt so laut, dass das ganze Lokal klatscht.' }),
  gang('la-dona', 'h', 'burritobaby', 'Burrito „El Bebé“', 'Wiegt 3.400 Gramm und wird im Tuch gereicht.', { satt: 58, erholung: 4, zustand: { 'gastro-fresskoma': 60 } }, { g: 'e-taco', dauert: 45, sagt: 'Der Kellner fragt, wie es heißen soll.' }),
  gang('la-dona', 'd', 'churrosdona', 'Churros mit Chilischokolade', 'Erst süß. Dann eine Nachricht aus der Küche.', { satt: 10, 'gastro-zucker': 26, 'gastro-schaerfe': 16, laune: 7 }, { g: 'e-dessert' }),
  gang('la-dona', 'd', 'tresleches', 'Tres Leches', 'Kuchen in drei Sorten Milch. Löscht jeden Brand.', { satt: 13, 'gastro-zucker': 22, 'gastro-schaerfe': -60, erholung: 3 }, { g: 'e-dessert' }),
  gang('la-dona', 'g', 'aguafresca', 'Agua fresca', 'Wassermelone, Limette, Vernunft.', { kater: -7, 'gastro-zucker': 5, 'gastro-schaerfe': -12, zaehle: 'gastro-wasser' }, { g: 'g-rosa' }),
  gang('la-dona', 'g', 'margaritakrug', 'Margarita im Krug', 'Der Krug hat zwei Henkel. Das ist ein Hinweis.', { pegel: 31, 'gastro-saeure': 10, laune: 8, zustand: { 'gastro-tanzlaune': 40 } }, { g: 'g-krug', dauert: 20 }),
  gang('la-dona', 'g', 'tequilaprobe', 'Tequila, drei Alter', 'Jung, mittel, weise. Der weise sagt nichts und fällt um.', { pegel: 38, 'gastro-mut': 30 }, { g: 'g-shot' }),
];
// ---------- Il Palazzo: italienisch, mit Dresscode und Nonna ----------
const PALAZZO = [
  gang('il-palazzo', 'v', 'carpaccio', 'Carpaccio', 'So dünn, dass man die Rechnung hindurchlesen könnte. Gäbe es eine.', { satt: 7, laune: 5, erholung: 3 }, { g: 'e-tapas' }),
  gang('il-palazzo', 'v', 'burrata', 'Burrata', 'Man schneidet sie an, und sie seufzt.', { satt: 13, erholung: 6 }, { g: 'e-salat' }),
  gang('il-palazzo', 'v', 'minestrone', 'Minestrone der Nonna', 'Alles, was der Garten hergab. Und ein Knopf.', { satt: 15, kater: -10, zustand: { 'gastro-nostalgie': 40 } }, { g: 'e-suppe', sagt: 'Den Knopf bitte zurück an die Küche.' }),
  gang('il-palazzo', 'h', 'carbonara', 'Carbonara ohne Sahne', 'Frag nicht nach Sahne. Der letzte, der fragte, spült noch.', { satt: 32, laune: 9, zustand: { 'gastro-grundlage': 150 } }, { g: 'e-pasta' }),
  gang('il-palazzo', 'h', 'lasagne', 'Lasagne, neun Schichten', 'Jede Schicht kennt die anderen und schweigt.', { satt: 40, erholung: 8, laune: 4 }, { g: 'e-pasta' }),
  gang('il-palazzo', 'h', 'ossobuco', 'Ossobuco', 'Schmort seit gestern. Es ist als Einziges hier pünktlich.', { satt: 36, erholung: 5, 'gastro-saeure': 6, zustand: { 'gastro-weinselig': 30 } }, { g: 'e-steak' }),
  gang('il-palazzo', 'h', 'pizzatartufo', 'Trüffelpizza', 'Der Trüffel wird gehobelt, bis du „stopp“ sagst. Christian sagt nie stopp.', { satt: 29, laune: 13, zustand: { 'gastro-hochnaesig': 90 } }, { g: 'e-pizza', sagt: k => (k.team.includes('christian') ? 'Christian sagt nicht stopp. Der Kellner hobelt inzwischen seine Uhr.' : 'Du sagst stopp. Der Kellner ist erleichtert.') }),
  gang('il-palazzo', 'd', 'tiramisu', 'Tiramisu', '„Zieh mich hoch“ heißt es. Es zieht nach unten. In den Stuhl.', { satt: 13, 'gastro-zucker': 21, 'gastro-koffein': 15, laune: 8 }, { g: 'e-dessert' }),
  gang('il-palazzo', 'd', 'pannacotta', 'Panna cotta', 'Zittert vor Vorfreude.', { satt: 9, 'gastro-zucker': 18, erholung: 5 }, { g: 'e-dessert' }),
  gang('il-palazzo', 'd', 'kaesewagen', 'Der Käsewagen', 'Er rollt von allein. Man folgt ihm.', { satt: 17, laune: 3, zustand: { 'gastro-abstand': 30, 'gastro-durst': 30 } }, { g: 'e-tapas' }),
  gang('il-palazzo', 'g', 'hausroter', 'Roter der Familie', 'Der Onkel stampft ihn. Mit Socken, wird versichert.', { pegel: 21, laune: 4, erholung: 4, zustand: { 'gastro-weinselig': 70 } }, { g: 'g-wein' }),
  gang('il-palazzo', 'g', 'limoncello', 'Limoncello aufs Haus', 'Wie alles hier. Aber er sagt es dazu.', { pegel: 19, 'gastro-zucker': 14, 'gastro-saeure': 7, laune: 6 }, { g: 'g-gelb', wenn: { heute: { 'gastro-il-palazzo-h': 1 } }, sperre: 'Der kommt erst nach dem Hauptgang. Sonst weint die Nonna.' }),
  gang('il-palazzo', 'g', 'stilleswasser', 'Stilles Wasser, sehr still', 'Es sagt gar nichts.', { kater: -9, erholung: 3, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
];
// ---------- Portofino: am Strand, mit Sand unterm Tisch und Möwen über dem Teller ----------
const MOEWE = [{ p: 0.3, wirkung: { satt: -8, laune: -4, sagt: 'Eine Möwe war schneller. Sie kaut mit Blickkontakt.', effekt: { art: 'steigt', was: 'stern' } } }];
const FANG = { mo: 'Dorade', di: 'Makrele', mi: 'Seeteufel', do: 'Tintenfisch', fr: 'Thunfisch', sa: 'Hummer, sagt der Koch. Krabbe, sagt der Teller', so: 'Fischstäbchen. Der Fischer hat sonntags frei' };
const PORTO = [
  gang('portofino', 'v', 'gambas', 'Gambas im Tontopf', 'Der Topf blubbert noch. Die Gambas nicht mehr.', { satt: 9, laune: 6, zustand: { 'gastro-knoblauch': 120 } }, { g: 'e-tapas' }),
  gang('portofino', 'v', 'muscheln', 'Muscheln in Weißwein', 'Die geschlossenen bitte liegen lassen. Sie haben ihre Gründe.', { satt: 11, pegel: 5, zustand: { 'gastro-meeresbrise': 60 } }, { g: 'e-auster' }),
  gang('portofino', 'v', 'sandsalat', 'Strandsalat', 'Knirscht. Es ist der Salat. Oder der Sand.', { satt: 6, erholung: 5, sonne: -3 }, { g: 'e-salat' }),
  gang('portofino', 'h', 'tagesfang', 'Der Fang des Tages', 'Jeden Tag ein anderer. Der Koch zeigt aufs Meer und nickt.', { satt: 27, erholung: 10, laune: 4 }, { g: 'e-fisch', sagt: k => `Heute: ${FANG[WT[k.l.wt]]}.` }),
  gang('portofino', 'h', 'paellaporto', 'Paella für zwei', 'Gibt es nur für zwei. Allein zu zweit essen geht auch.', { satt: 44, laune: 8, 'gastro-saeure': 5 }, { g: 'e-paella' }),
  gang('portofino', 'h', 'calamari', 'Calamari mit Pommes', 'Die Möwen kennen dieses Gericht. Beim Namen.', { satt: 28, laune: 6, zustand: { 'gastro-durst': 30 }, zufall: MOEWE }, { g: 'e-teller' }),
  gang('portofino', 'h', 'clubsandwich', 'Clubsandwich mit Flagge', 'Vier Etagen und eine Fahne. Souveräner Staat.', { satt: 30, erholung: 3, 'gastro-mut': 5 }, { g: 'e-toast' }),
  gang('portofino', 'd', 'zitronensorbet', 'Zitronensorbet in der Zitrone', 'Die Zitrone wurde ausgehöhlt und mit sich selbst gefüllt.', { satt: 4, 'gastro-zucker': 12, 'gastro-saeure': 11, zustand: { 'gastro-kuehl': 80 } }, { g: 'e-eis' }),
  gang('portofino', 'd', 'eisbecherporto', 'Eisbecher Sonnenuntergang', 'Rot, orange, gelb, weg.', { satt: 9, 'gastro-zucker': 27, laune: 11 }, { g: 'e-eis' }),
  gang('portofino', 'g', 'strandwein', 'Weißwein mit Eiswürfel', 'Der Sommelier vom Wine darf das nicht wissen.', { pegel: 20, sonne: -4, zustand: { 'gastro-rosabrille': 40 } }, { g: 'g-wein' }),
  gang('portofino', 'g', 'radlerstrand', 'Radler für Schwimmer', 'Halb Bier, halb Limo, ganz in Ordnung.', { pegel: 10, 'gastro-zucker': 8, erholung: 4 }, { g: 'g-bier' }),
  gang('portofino', 'g', 'kokoswasser', 'Kokoswasser ohne Ausweis', 'Die alkoholfreie Schwester der Nuss von der Bossa.', { kater: -12, sonne: -5, laune: 2, zaehle: 'gastro-wasser' }, { g: 'g-kokos' }),
];
// ---------- Sa Figuera: Tapas unter dem Feigenbaum, abgerechnet wird nach Zahnstochern ----------
const FIGUERA = [
  gang('sa-figuera', 'v', 'pan', 'Brot mit Tomate', 'Die Tomate wird gerieben, das Brot nicht gefragt.', { satt: 9, laune: 4, erholung: 2 }, { g: 'e-brot' }),
  gang('sa-figuera', 'v', 'datteln', 'Datteln im Speckmantel', 'Drei Stück. Man zählt in Runden.', { satt: 11, 'gastro-zucker': 9, laune: 7 }, { g: 'e-tapas' }),
  gang('sa-figuera', 'v', 'pimientos', 'Bratpaprika, eine davon scharf', 'Russisches Gemüse.', { satt: 6, laune: 3, zufall: [{ p: 0.25, wirkung: { 'gastro-schaerfe': 65, sagt: 'Es war deine.' } }, { p: 0.75, wirkung: { laune: 4, sagt: 'Es war die von nebenan. Der Mann weint schon.' } }] }, { g: 'e-tapas' }),
  gang('sa-figuera', 'h', 'tapasbrett', 'Das große Brett', 'Vierzehn Schälchen. Sie passen nicht auf den Tisch. Sie stehen trotzdem alle da.', { satt: 35, laune: 10, zustand: { 'gastro-redselig': 45 } }, { g: 'e-tapas', dauert: 45 }),
  gang('sa-figuera', 'h', 'pulpo', 'Pulpo auf Holz', 'Acht Arme, keiner davon beschwert sich.', { satt: 24, erholung: 7, 'gastro-schaerfe': 6 }, { g: 'e-fisch' }),
  gang('sa-figuera', 'h', 'sobrasada', 'Sobrasada mit Honig', 'Streichwurst trifft Biene. Eine Insel-Liebe.', { satt: 25, 'gastro-zucker': 11, 'gastro-saeure': 8, laune: 6 }, { g: 'e-brot' }),
  gang('sa-figuera', 'h', 'bohneneintopf', 'Eintopf vom Nachbarn', 'Der Nachbar kocht, das Restaurant serviert. Seit einem Streit 1981 redet keiner darüber.', { satt: 38, erholung: 6, zustand: { 'gastro-nostalgie': 50 } }, { g: 'e-suppe' }),
  gang('sa-figuera', 'd', 'feigentorte', 'Feigentorte', 'Die Feigen fallen vom Baum direkt in den Teig. Behauptet der Baum.', { satt: 10, 'gastro-zucker': 20, erholung: 4, laune: 4 }, { g: 'e-dessert' }),
  gang('sa-figuera', 'd', 'flao', 'Flaó', 'Käsekuchen mit Minze. Ibiza in einer Form, sagt die Köchin.', { satt: 12, 'gastro-zucker': 16, zustand: { 'gastro-zen': 45 } }, { g: 'e-dessert' }),
  gang('sa-figuera', 'g', 'landwein', 'Landwein aus dem Tonkrug', 'Man schenkt aus der Höhe ein. Der Tisch trinkt mit.', { pegel: 22, erholung: 5, laune: 3, nass: 8 }, { g: 'g-krug' }),
  gang('sa-figuera', 'g', 'sherry', 'Sherry, knochentrocken', 'Er macht den Mund zu. Von innen.', { pegel: 17, laune: -2, 'gastro-saeure': -9, zustand: { 'gastro-durst': 25 } }, { g: 'g-sekt' }),
  gang('sa-figuera', 'g', 'mandelmilch', 'Mandelmilch, eiskalt', 'Dafür musste keine Mandel gemolken werden.', { 'gastro-zucker': 7, erholung: 6, zustand: { 'gastro-kuehl': 20 } }, { g: 'g-weiss' }),
];

// ---------- Reservierung: am Pult oder morgens per Telefon aus dem Zimmer ----------
const VOLL_HEUTE = l => ({ zufall: [0.5, `gastro-voll-${l}`], zeit: ['12:00', '00:30'] }); // die Hälfte der Tage ab mittags ausgebucht; wer morgens anruft, bekommt immer einen
const reservier = (l, name) => [
  { text: `Tisch bei ${name} für heute`, wenn: { nicht: VOLL_HEUTE(l), einmal: `gastro-tisch-${l}` }, zeige: 'immer', sperre: 'Für heute geht da nichts mehr.', wirkung: { einmal: `gastro-tisch-${l}`, laune: 3, zaehle: 'gastro-reserviert', tagebuch: `Einen Tisch reserviert: ${name}.` }, sagt: `Notiert. ${name}, heute Abend, auf den Namen „Rüther mit H“.` },
  { text: `Tisch bei ${name} für morgen`, wenn: { nicht: { flag: `gastro-morgen-${l}` } }, zeige: 'immer', sperre: 'Für morgen steht ihr schon im Buch.', wirkung: [{ wirkung: { flag: { [`gastro-morgen-${l}`]: true }, laune: 2, zaehle: 'gastro-reserviert' } }], sagt: `Morgen Abend, ${name}. Es steht im Buch. Mit Tinte.` }];
// Neuer Urlaubstag: Was gestern für morgen reserviert wurde, gilt heute; Teller, Eimer, Kokosnuss und Leihhose sind über Nacht abgeräumt
export function neuerTag(k) { st(k).teller = []; for (const d of ['gastro-teller', 'gastro-eimer', 'gastro-kokosnuss', 'gastro-leihhose']) if (hat(k.s, d)) nimm(k.s, d, hat(k.s, d)); merkeAn(k); /* die Leihhose ist abgeholt, nicht ausgezogen */ for (const l of ['la-dona', 'il-palazzo']) if (k.s.flags[`gastro-morgen-${l}`]) wirke({ flagWeg: `gastro-morgen-${l}`, einmal: `gastro-tisch-${l}` }, k); }

const donaOrte = [['', 'dona-palazzo.la-dona-a'], ['b', 'dona-palazzo.la-dona-b'], ['c', 'dona-palazzo.la-dona-c']], palazzoOrte = [['', 'dona-palazzo.il-palazzo-bar'], ['saal', 'dona-palazzo.il-palazzo-saal'], ['nord', 'dona-palazzo.il-palazzo-nord'], ['ost', 'dona-palazzo.il-palazzo-ost']];
const TISCH_REGEL = (l, name) => ({ wenn: heuteTisch(l), sonst: `${name}: Ohne Tisch gibt es keine Karte. Das Pult steht am Eingang.` });
const FESCH = { ...HOSE('Nur mit langer Hose. Der Maître verleiht eine.', 'gastro-maitre'), wenn: { traegt: { tag: 'lange-hose' } } };
const mexiko = [{ rauschen: { laut: 0.45, tief: 2000, welle: 0.2 }, musik: { bpm: 138, noten: [60, 64, 67, 72, 0, 67, 64, 0, 59, 62, 67, 71, 0, 67, 62, 0], form: 'sawtooth', laut: 0.14 } }];
const italien = [{ rauschen: { laut: 0.3, tief: 1700 }, musik: { bpm: 84, noten: [64, 0, 63, 64, 0, 67, 0, 0, 62, 0, 61, 62, 0, 65, 0, 0], form: 'triangle', laut: 0.22 } }];

const teile = {
  karten: {
    ...speisekarte('la-dona', 'La Doña', 'Mexikanisch. Die Schärfe steht in Totenköpfen daneben. Alle haben welche.', DONA, donaOrte, { warteText: 'In der Küche schreit jemand „¡Ándale!“. Das bist du. Dein Essen.' }),
    ...speisekarte('il-palazzo', 'Il Palazzo', 'Italienisch. Tischdecken aus Stoff. Die Nonna sieht dich durch die Durchreiche.', PALAZZO, palazzoOrte, { warteText: 'Die Nonna probiert erst. Dann du.' }),
    ...speisekarte('portofino', 'Portofino', 'Strandrestaurant. Barfuß bis sechs, danach mit Schuhen und Haltung.', PORTO, [['', 'portofino.halle'], ['pergola', 'portofino.pergola'], ['terrasse', 'portofino-terrasse']], { warteText: 'Der Koch geht zum Meer. Er kommt mit einem Eimer wieder.' }),
    ...speisekarte('sa-figuera', 'Sa Figuera', 'Tapas unterm Feigenbaum. Jeder Happen hat einen Zahnstocher. Die Zahnstocher werden gezählt.', FIGUERA, [['', 'sa-figuera']], { warte: 2, warteText: 'Eine Feige fällt auf den Tisch. Das war noch nicht die Bestellung.' }),
  },
  orte: {
    'dona-palazzo': { offen: [['18:00', '23:45']], zu: 'La Doña und Il Palazzo öffnen um sechs. Die Nonna schläft noch.', zugang: [TROCKEN('gastro-maitre'), NUECHTERN('Der Maître schüttelt den Kopf. Langsam. Italienisch.'), ALARM], klang: italien },
    ...Object.fromEntries(donaOrte.map(([, o]) => [o, { offen: { do: false, sonst: [['18:00', '23:00']] }, zu: 'La Doña: Die Küche läuft von sechs bis elf. Donnerstag ist Ruhetag.', zugang: [TISCH_REGEL('la-dona', 'La Doña')], klang: mexiko }])),
    ...Object.fromEntries(palazzoOrte.map(([, o]) => [o, { dicht: true, offen: { mo: false, sonst: [['18:00', '23:00']] }, zu: 'Il Palazzo: Küche von sechs bis elf. Montag ruht die Nonna.', zugang: [FESCH], klang: italien }])),
    portofino: { offen: [['12:30', '16:30'], ['18:30', '22:30']], zu: 'Portofino: mittags von halb eins bis halb fünf, abends von halb sieben bis halb elf.', zugang: [{ wenn: { eins: [{ zeit: ['05:30', '18:00'] }, { ohne: 'nass' }] }, sonst: 'Portofino: Mittags gern in Badehose. Abends bitte trocken.' }, ALARM], klang: [{ wenn: { wetter: ['regen', 'flut'] }, rauschen: { laut: 0.6, tief: 3200 } }, { rauschen: { laut: 0.45, tief: 750, welle: 0.18 }, musik: { bpm: 88, noten: [67, 0, 71, 74, 0, 72, 71, 0], form: 'sine', laut: 0.16 } }] },
    'portofino-terrasse': { offen: [['12:30', '16:30'], ['18:30', '22:30']], zu: 'Auf der Terrasse vom Portofino wird mittags und abends bedient.', zugang: [DRAUSSEN], klang: [{ rauschen: { laut: 0.55, tief: 700, welle: 0.18 } }] },
    'sa-figuera': { offen: [['11:45', '16:00'], ['19:00', '23:00']], zu: 'Sa Figuera: von Viertel vor zwölf bis vier und ab sieben. Dazwischen hat der Baum frei.', zugang: [DRAUSSEN, ALARM], klang: [{ wenn: { ereignis: 'gastro-gitarre' }, rauschen: { laut: 0.25, tief: 4200, hoch: 1800, welle: 0.6 }, musik: { bpm: 116, noten: [52, 59, 64, 67, 64, 59, 53, 60, 65, 69, 65, 60], form: 'triangle', laut: 0.4 } }, { rauschen: { laut: 0.3, tief: 4600, hoch: 2200, welle: 0.6 } }] },
  },
  ereignisse: [{ id: 'gastro-gitarre', name: 'Gitarre unterm Feigenbaum', text: 'Unter dem Feigenbaum bei Sa Figuera stimmt jemand eine Gitarre.', tage: ['di', 'do', 'sa'], um: '20:15', dauer: 70, wenn: { nicht: { wetter: ['regen', 'flut'] } }, wirkung: [{ wenn: { ort: 'sa-figuera' }, wirkung: { laune: 6, erholung: 6, tagebuch: 'Gitarre unterm Feigenbaum. Eine Saite fehlte. Keiner merkte es.' } }] }],
  punkte: [
    ...donaOrte.map(([k, o]) => tisch('la-dona', k, o, { sagt: ['Bunte Decke, drei Soßen: Grün, Rot und „Unterschreiben Sie hier“.', 'Der Tisch wackelt im Takt der Trompete.'], frei: schild('la-dona'), rechnung: 'Die Rechnung kommt in einem Totenkopf aus Zucker. Darin ein Zettel: 0,00 €. Daneben ein Taschentuch.',
      extra: [{ text: 'Die Schärfeprobe (ohne Wasser)', wenn: { einmal: 'gastro-schaerfeprobe', heute: { 'gastro-la-dona-h': 1 } }, zeige: 'immer', sperre: 'Einmal am Tag, und nur mit etwas im Magen. Die Versicherung.', wirkung: { einmal: 'gastro-schaerfeprobe', 'gastro-schaerfe': 70 }, chance: { basis: 0.35, zustand: { 'gastro-mutig': 0.25, betrunken: 0.1 }, wert: { satt: 0.002 } },
        gut: { sagt: 'Du kaust. Du schluckst. Du siehst die Zukunft. Die Küche steht auf. 800 Sats und ein Platz an der Wand.', wirkung: { sats: 800, laune: 12, dauert: 5, zaehle: 'gastro-schaerfesieg', effekt: { art: 'jubelt', r: 8 }, tagebuch: 'Schärfeprobe bei La Doña bestanden. Sprache kommt morgen wieder.' } }, schlecht: { sagt: 'Nach vier Sekunden trinkst du die Blumenvase aus.', wirkung: { laune: -5, nass: 10, zaehle: 'gastro-blumenvase', tagebuch: 'Bei La Doña die Blumenvase ausgetrunken.' } } }] })),
    ...palazzoOrte.map(([k, o]) => tisch('il-palazzo', k, o, { sagt: ['Weiße Decke, drei Gabeln. Von außen nach innen. Oder von Mut nach Panik.', 'Die Kerze flackert. Die Nonna hat gepustet. Von da hinten.'], frei: schild('il-palazzo'), rechnung: 'Die Rechnung kommt in einer Ledermappe. Zwölf Posten, fein geschrieben. Darunter: „Inklusive.“ Der Kellner schluckt.',
      extra: [{ text: 'Nach Sahne in der Carbonara fragen', wenn: { einmal: 'gastro-sahne' }, zeige: 'immer', sperre: 'Einmal reicht. Die Nonna hat ein Gedächtnis.', wirkung: { einmal: 'gastro-sahne' }, chance: { basis: 0.2, zustand: { 'gastro-mutig': 0.2 }, traegt: { schick: 0.15 } }, gut: { sagt: 'Es wird still. Dann lacht die Nonna. Sie bringt dir ein Glas Sahne. Zum Trinken.', wirkung: { satt: 6, laune: 9, ruf: { personal: 2 }, dauert: 5 } }, schlecht: { sagt: 'Ein Teller fällt. In der Küche. Dann noch einer. Absichtlich.', wirkung: { ruf: { personal: -4 }, zustand: { 'gastro-gemerkt': 60 }, ton: 'glas' } } },
        { text: 'Den Rest einpacken lassen', dauert: 3, wenn: { heute: { 'gastro-il-palazzo-h': 1 }, einmal: 'gastro-einpacken' }, zeige: 'immer', sperre: 'Eingepackt wird einmal, und erst nach dem Hauptgang.', wirkung: { einmal: 'gastro-einpacken', gib: { 'gastro-doggybag': 1 }, laune: 2 }, sagt: 'Er kommt zurück mit einem Schwan aus Alufolie. In dem Schwan ist Lasagne.' }] })),
    ...[['', 'portofino.halle'], ['pergola', 'portofino.pergola'], ['terrasse', 'portofino-terrasse']].map(([k, o]) => tisch('portofino', k, o, { sagt: [...(k === 'terrasse' ? ['Der Tisch steht im Sand. Ein Bein tiefer. Alles rollt nach links.'] : []) /* drinnen liegen Fliesen */, 'Meerblick. Und Blick auf Leute, die Meerblick haben.'], rechnung: 'Die Rechnung ist in eine Muschel geritzt. „Null“. Es hat vermutlich länger gedauert als das Essen.', ...(k === 'terrasse' && { x: { wenn: { nicht: { wetter: ['regen', 'flut'] } } } }),
      extra: [{ text: 'Der Möwe etwas abgeben', wenn: { heute: { 'gastro-portofino-h': 1 }, einmal: 'gastro-moewe' }, zeige: 'immer', sperre: 'Dafür muss erst etwas auf dem Teller liegen. Und nur einmal, sonst kommen alle.', wirkung: { einmal: 'gastro-moewe', satt: -4, laune: 5, effekt: { art: 'steigt', was: 'herz' } }, sagt: 'Eine Möwe bedankt sich. Vierzig weitere haben es gesehen.' }] })),
    tisch('sa-figuera', '', 'sa-figuera', { sagt: ['Ein Holztisch unterm Feigenbaum. Die Feigen hängen tief und urteilen.', 'Auf dem Tisch ein Glas voller Zahnstocher. Leer wäre besser. Für dich.'], x: { wenn: { nicht: { wetter: ['regen', 'flut'] } } }, rechnung: 'Die Köchin zählt Zahnstocher. „Vierzehn.“ Sie schaut auf deine Hosentasche. „Und die in der Tasche.“',
      extra: [{ text: 'Zahnstocher verschwinden lassen', wenn: { heute: { 'gastro-sa-figuera-h': 1 }, einmal: 'gastro-stocher' }, zeige: 'immer', sperre: 'Erst essen, dann Beweise vernichten. Einmal am Tag.', wirkung: { einmal: 'gastro-stocher' }, chance: { basis: 0.5, zustand: { angeheitert: 0.1, betrunken: -0.25 } }, gut: { sagt: 'Sie stecken jetzt im Blumentopf. Der Kaktus wirkt gepflegt.', wirkung: { laune: 6, zaehle: 'gastro-stocher' } }, schlecht: { sagt: 'Einer steckt noch in deinem Ärmel. Und in dir.', wirkung: { laune: -3, ruf: { personal: -2 } } } }] }),
    { id: 'gastro-haengesessel', ort: 'portofino.halle', platz: 'tisch', i: 1, name: 'Hängesessel', zeichen: 'bett', tun: { aktivitaet: 'gastro-haengen' } },
    { id: 'gastro-telefon', ort: '@zimmer', platz: 'sitz', name: 'Zimmertelefon', zeichen: 'hand', klein: true, rede: [
      { wenn: { zeit: ['05:30', '08:00'] }, sagt: 'Es klingelt lange. Dann: „Die Reservierung ist ab acht besetzt. Also das Telefon. Also besetzt im Sinne von: jemand ist da.“' },
      { sagt: '„Reservierungen, guten Tag. La Doña oder Il Palazzo? Vor zwölf ist immer etwas frei.“', wahl: [...reservier('la-dona', 'La Doña'), ...reservier('il-palazzo', 'Il Palazzo'), { text: 'Und im First?', sagt: k => (k.s.band === 'gold' ? '„Für Gold ist immer ein Tisch da. Man bemüht sich ja.“' : '„Welche Farbe hat Ihr Bändchen?“ Pause. „Aha.“ Klick.') }, { text: 'Auflegen' }] }] },
  ],
  aktivitaeten: { 'gastro-haengen': { form: 'dauer', name: 'Hängesessel', text: 'Hinein kommt jeder. Heraus kommt man mit Anlauf.', ort: 'portofino', platz: 'sitz', min: 30, sek: 6, wirkt: { erholung: 36, laune: 8 }, ende: { zustand: { 'gastro-meeresbrise': 60 }, tagebuch: 'Im Hängesessel vom Portofino gehangen. Wort hält, was es verspricht.' }, abbruch: { laune: -1 } } },
  figuren: [
    { id: 'gastro-maitre', name: 'Maître Fausto', zeigName: true, tags: ['personal', 'maitre'], look: { hemd: '#FFFFFF', hose: '#28282F', haar: '#28282F', hand: 'klemmbrett' }, tag: [{ von: '05:30', weg: true }, { von: '17:45', ort: 'dona-palazzo.bar', tut: 'hütet das Reservierungsbuch' }, { von: '23:50', weg: true }],
      nah: [{ wenn: { traegt: 'gastro-leihhose' }, r: 4, sagt: 'Sie steht Ihnen. Sie steht allen. Gleich.', einmal: 'tag' }, { wenn: { nicht: { traegt: { tag: 'lange-hose' } } }, r: 4, sagt: 'Knie. Ich sehe Knie.', einmal: 'tag' }, { wenn: { zustand: 'gastro-knoblauch' }, r: 3, sagt: 'Aioli. Mittags. Im La Sal.', einmal: 'tag' }],
      rede: [
        { wenn: { alle: [heuteTisch('la-dona'), heuteTisch('il-palazzo')] }, sagt: 'Zwei Tische an einem Abend? Links und rechts? Ich habe Respekt. Und Angst.' },
        { sagt: k => `„Haben Sie reserviert?“ ${k.s.einmal['gastro-tisch-la-dona'] === k.l.tag ? 'La Doña: Ihr Tisch wartet links.' : k.s.einmal['gastro-tisch-il-palazzo'] === k.l.tag ? 'Il Palazzo: Ihr Tisch wartet rechts.' : 'Er blättert. Er blättert sehr lange.'}`, wahl: [...reservier('la-dona', 'La Doña'), ...reservier('il-palazzo', 'Il Palazzo'),
          { text: 'Ein Schein im Buch (500 Sats)', wenn: { eins: [{ einmal: 'gastro-tisch-la-dona' }, { einmal: 'gastro-tisch-il-palazzo' }] }, kostet: { sats: 500 }, zeige: 'immer', pleite: 'Das Buch bleibt zu.', sperre: 'Sie haben doch schon beide Tische.', wirkung: { einmal: ['gastro-tisch-la-dona', 'gastro-tisch-il-palazzo'], zaehle: 'trinkgeld', ruf: { personal: 1 }, laune: 3 }, sagt: 'Er schließt das Buch. Er öffnet es. „Ah. Hier. Zwei Tische. Wie konnte ich das übersehen.“' },
          { text: 'Haben Sie eine Hose für mich?', dauert: 5, wenn: k => ohneHose(k).length > 0, zeige: 'immer', sperre: 'Sie tragen bereits eine. Halten wir das fest.', wirkung: [{ wirkung: { gib: { 'gastro-leihhose': 1 } } }, { wirkung: k => hosen(k) }, { wirkung: { laune: -1, tagebuch: 'Eine Leihhose getragen. Größe 58. Mit Gummizug.' } }], sagt: 'Er reicht sie mit zwei Fingern. „Bis Mitternacht. Danach wird sie abgeholt.“' },
          { text: 'Nur schauen' }] }] },
    { id: 'gastro-nonna', name: 'Die Nonna', zeigName: true, tags: ['personal', 'koch'], look: { hemd: '#28282F', haar: '#EDEDED', brille: true, hand: 'teller' }, tag: [{ von: '05:30', weg: true }, { von: '18:00', runde: ['dona-palazzo.il-palazzo-flur', 'dona-palazzo.il-palazzo-saal'], takt: 25, tut: 'kontrolliert die Teller', wenn: { nicht: { tag: 'mo' } } }, { von: '18:00', weg: true }, { von: '23:15', weg: true }],
      nah: [{ wenn: { zustand: 'hungrig' }, r: 4, sagt: 'Mamma mia. Nur Knochen.', einmal: 'tag' }, { wenn: { zustand: 'pappsatt' }, r: 4, sagt: 'Bravo. Noch ein Löffel.', einmal: 'tag', wirkung: { laune: 3 } }],
      rede: [{ wenn: { team: 'hildegard' }, einmal: 'tag', sagt: 'Die Nonna und Hildegard schauen sich an. Keine blinzelt. Dann tauschen sie wortlos Rezepte.', wirkung: { ruf: { familie: 3, personal: 3 }, laune: 6, dauert: 5, tagebuch: 'Hildegard und die Nonna: Gipfeltreffen.' } },
        { wenn: { wert: { satt: { bis: 60 } }, einmal: 'gastro-nonnaloeffel' }, sagt: 'Sie hält dir einen Löffel hin. Das ist keine Frage.', wahl: [{ text: 'Mund auf', wirkung: { einmal: 'gastro-nonnaloeffel', satt: 12, erholung: 5, laune: 4 }, sagt: 'Du weißt nicht, was es war. Du willst es dein Leben lang wieder.' }, { text: 'Ich hab schon', wirkung: { ruf: { personal: -2 } }, sagt: 'Der Löffel bleibt in der Luft. Eine Minute. Zwei.' }] },
        { sagt: ['Mangia.', 'Sie zeigt auf deinen Teller. Dann auf dich. Dann auf den Teller.'] }] },
    service('la-dona', 'Kellner', ['dona-palazzo.la-dona-a', 'dona-palazzo.la-dona-b', 'dona-palazzo.la-dona-c'], [['18:00', '23:10']], { hemd: '#B03B2B', ruhetag: 'do', plausch: [['Tisch vier hat „mild“ gesagt.', 'Was ist „mild“?', 'Ich hab auch gelacht.']], sagt: ['¡Hola! Scharf oder normal? Normal ist auch scharf.', 'Die grüne Soße ist für Gäste. Die rote für Feinde.'] }),
    service('il-palazzo', 'Cameriere', ['dona-palazzo.il-palazzo-bar', 'dona-palazzo.il-palazzo-saal', 'dona-palazzo.il-palazzo-ost', 'dona-palazzo.il-palazzo-nord'], [['18:00', '23:10']], { hemd: '#FFFFFF', ruhetag: 'mo', nah: [{ wenn: { zustand: 'gastro-hochnaesig' }, r: 3, sagt: 'Endlich ein Kenner.', einmal: 'tag' }], sagt: ['Der Wein atmet noch. Bitte leise.', 'Parmesan? Sagen Sie einfach, wenn ich gehen soll.'] }),
    service('portofino', 'Strandkellner', ['portofino.halle', 'portofino.pergola', 'portofino-terrasse'], [['12:30', '16:30'], ['18:30', '22:30']], { hemd: '#9FD0EA', n: 3, sagt: ['Vorsicht, die Möwe da heißt Ingrid. Sie nimmt alles.', 'Fang des Tages? Ich frag das Meer.'] }),
    service('sa-figuera', 'Köchin', ['sa-figuera'], [['13:00', '16:00'], ['19:00', '23:00']], { hemd: '#8A9A5B', n: 2, ruhetag: 'mo', schoen: true, sagt: ['Noch ein Schälchen? Es steht schon da.', 'Die Zahnstocher bitte ins Glas. Nicht in den Blumentopf. Ich weiß Bescheid.'] }),
    { id: 'gastro-gitarrist', name: 'Nando mit fünf Saiten', zeigName: true, tags: ['kuenstler'], look: { hemd: '#8A5D36', hut: 'stroh' }, tag: [{ von: '05:30', weg: true }, { von: '20:00', ort: 'sa-figuera', tut: 'spielt Gitarre', als: { bewegt: 'wippt' }, wenn: { ereignis: 'gastro-gitarre' } }, { von: '20:00', weg: true }, { von: '21:30', weg: true }],
      rede: [{ sagt: 'Fünf Saiten. Die sechste ist auf Tournee.', wahl: [{ text: 'Ein Lied für die Liebe (200 Sats)', dauert: 5, kostet: { sats: 200 }, zeige: 'immer', pleite: 'Liebe ist umsonst. Das Lied nicht.', wirkung: { laune: 7, erholung: 5, effekt: { art: 'steigt', was: 'herz', n: 7 } }, sagt: 'Er spielt so schön, dass eine Feige fällt.' }, { text: 'Tanzen', dauert: 5, wirkung: { zustand: { 'gastro-tanzlaune': 45 }, erholung: -2, laune: 6 }, sagt: 'Du tanzt. Der Baum wackelt. Es war nicht der Baum.' }, { text: 'Weiter zuhören' }] }] },
  ],
  nacht: [{ wenn: { hat: 'gastro-leihhose' }, wirkung: k => { nimm(k.s, 'gastro-leihhose', hat(k.s, 'gastro-leihhose')); merkeAn(k); wirke({ tagebuch: 'Um Mitternacht hat jemand die Leihhose abgeholt. Ich habe geschlafen. Hoffentlich.' }, k); } }],
};
export default mische(teile);
