// Ibiza-Welt, Paket „lokale“: vierzehn der fünfzehn Lokale von Ibiza-Stadt (das feine Lokal an der Plaça de Vila mit seinem Innenraum steht in fein.js).
// Alle Namen, Wirte, Karten und Preise sind erfunden. Jedes Lokal: Beschreibung → bau.lokal(). Der eigene Dreh steht je Lokal dabei.
import { REG, wirke } from '../kern.js';
import { L, ORT, BILD, po, st, summe, zettel, streiche, stamm, flag, fmt } from './bau.js';

const KUEHL = { zustand: { 'gastro-kuehl': 30 } }, DURST = { zustand: { 'gastro-durst': 30 } };
const sats = k => k.env?.sats?.get?.() ?? 0;
const personen = k => Math.max(1, k.team?.length || 1);
const P = Lk => (...a) => po(Lk, ...a);

// ---------- 01 · Mirador del Capità: die Touristenfalle am Kai (Bildkarte, Gedeck auf der Rechnung, Schlepper davor) ----------
const L01 = { nn: '01', name: 'Mirador del Capità', tab: true, viertel: 'hafen', offen: [['11:00', '00:30']], zu: 'Der Mirador macht um elf auf. Die Fotos auf der Karte sind schon wach.',
  text: 'Laminiert, mit Fotos, in sieben Sprachen. Keine davon ist die der Küche.',
  gedeck: k => [['Gedeck', 250 * personen(k)], ['Brot und Oliven', 320], ['Meerblick', 280], ['Rundung', 190]], gedeckNamen: ['Gedeck', 'Brot und Oliven', 'Meerblick'],
  aushang: 'Im Fenster hängt eine Karte mit Fotos. Ganz unten, in Grau auf Grau: „Gedeck, Brot und Meerblick werden berechnet.“',
  wirt: { name: 'Nelo', look: { haar: '#2B2B2B', hemd: '#FFFFFF', hand: 'tablett' }, ruft: 'Amigo! La cuenta! Die Rechnung, Amigo!',
    gruss: ['„Amigos! Bester Tisch am ganzen Kai. Karte mit Fotos, da kann nichts schiefgehen.“', '„Setzen, setzen. Brot kommt sofort.“ Es kommt sofort. Keiner hat es bestellt.'],
    haus: ['„Hier isst der Kapitän.“ Er sagt nicht, welcher.', '„Alles frisch. Auch die Fotos.“'], tipp: ['„Die Fischplatte. Wie auf dem Foto. Fast.“', '„Sangria im Stiefel. Alle nehmen den Stiefel.“'],
    dank: 'Nelo verbeugt sich. Das hat hier seit 2019 keiner gemacht: stimmt so.', hunger: 'Amigo! Du hast Hunger. Ich sehe das von hier.' } };
const p01 = P(L01);
L01.posten = [
  p01('fischplatte', 'Fischplatte „Capitán“', 'Auf dem Foto: sieben Sorten Fisch. Auf dem Teller: drei, eine davon ist Zitrone.', 2400, { satt: 24, laune: -2 }, { bild: `${BILD}foto-fisch`, sagt: 'Es sieht nicht aus wie auf dem Foto. Das Foto hatte mehr Fisch.' }),
  p01('paella', 'Paella „Fotografía“', 'Gelb wie auf dem Bild. Das ist die einzige Übereinstimmung.', 1900, { satt: 26, laune: -1 }, { bild: `${BILD}foto-paella`, sagt: 'Der Reis kommt in vier Minuten. Das ist kein gutes Zeichen.' }),
  p01('ringe', 'Tintenfischringe', 'Zwölf Ringe auf dem Foto. Gezählt: acht.', 1100, { satt: 14, laune: 1 }, { bild: `${BILD}foto-ringe` }),
  p01('stiefel', 'Sangria im Glasstiefel', 'Ein Liter. Der Stiefel ist Pfand. Das Pfand steht nicht auf der Karte.', 1500, { pegel: 30, laune: 8, 'gastro-zucker': 15 }, { bild: `${BILD}foto-stiefel`, sagt: 'Der Stiefel gluckst beim letzten Schluck. Jeder am Kai dreht sich um.' }),
  p01('bier', 'Bier „grande“', 'Grande heißt hier: mit Griff.', 700, { pegel: 16, laune: 4 }, { bild: `${BILD}foto-bier` }),
  p01('wasser', 'Wasser, still', 'Hier kostet das Wasser Geld. Dieses hier besonders.', 450, { kater: -8, erholung: 2 }, { bild: `${BILD}foto-wasser` }),
  p01('becher', 'Eisbecher mit Wunderkerze', 'Die Wunderkerze ist echt. Das Foto vom Becher ist von 1998.', 950, { satt: 6, 'gastro-zucker': 22, laune: 7, effekt: { art: 'steigt', was: 'stern', n: 5 } }, { bild: `${BILD}foto-becher` }),
];
L01.tisch = { rechnung: [{ text: 'Hildegard erinnert an das geschenkte Brot', wenn: { alle: [{ team: 'hildegard' }, { flag: 'lokale-brot-01' }, k => zettel(k, '01').some(p => p[0] === 'Brot und Oliven')] }, wirkung: k => streiche(k, '01', p => p[0] === 'Brot und Oliven'), sagt: 'Hildegard: „Der Herr vor der Tür hat gesagt: Brot ist Geschenk.“ Sie sagt es dreimal, jedes Mal etwas lauter. Das Brot verschwindet vom Zettel.', weiter: 'rechnung' },
  { text: 'Über das Gedeck diskutieren', wenn: { alle: [k => zettel(k, '01').some(p => L01.gedeckNamen.includes(p[0])), { einmal: 'lokale-gedeck-streit' }] }, dauert: 10, wirkung: { einmal: 'lokale-gedeck-streit' },
  chance: { kunst: 'ausdauer', basis: 0.3, zustand: { betrunken: -0.15 } },
  gut: { sagt: 'Nelo hört zu, bis ihm die Füße wehtun. Dann streicht er den Meerblick. Das Meer bleibt.', wirkung: k => streiche(k, '01', p => p[0] === 'Meerblick'), weiter: 'rechnung' },
  schlecht: { sagt: '„Steht im Fenster, Amigo. Ganz unten.“ Es steht ganz unten.', wirkung: { laune: -3 }, weiter: 'rechnung' } }] };

// ---------- 02 · Arròs a Banda: Reis nur ab zwei Personen und mit vierzig Minuten Geduld ----------
const ZU_ZWEIT = { wenn: k => personen(k) >= 2, sperre: 'Reis aus der Pfanne gibt es nur ab zwei Personen. Catalina zählt nach.' };
const L02 = { nn: '02', name: 'Arròs a Banda', tab: true, viertel: 'hafen', offen: [['13:00', '16:30'], ['19:30', '23:30']], zu: 'Catalina kocht von eins bis halb fünf und abends ab halb acht. Dazwischen schläft die Pfanne.',
  text: 'Eine Seite, handgeschrieben. Oben steht: „Reis braucht 40 Minuten. Wer es eilig hat, hat keinen Hunger.“',
  wirt: { name: 'Señora Catalina', look: { haar: '#8A8A8A', hemd: '#3B5B7A', hose: '#28282F', brille: true }, ruft: 'Die Pfanne ist nicht bezahlt!',
    gruss: ['Catalina legt die Karte hin wie ein Urteil. „Reis. Vierzig Minuten.“', '„Abends Reis?“ Sie sieht dich an. „Na gut. Aber ich sage es deiner Mutter.“'],
    haus: ['„Paella isst man mittags. Abends isst man, was vom Mittag fehlt.“', '„Wer die Zitrone über den Reis drückt, zahlt die Zitrone extra.“'], tipp: ['„Arròs a banda. Der Reis hier, der Fisch daneben. So hat es der Fischer gegessen, so isst du es auch.“'],
    dank: 'Catalina nickt. Bei ihr ist das ein Feuerwerk.' } };
const p02 = P(L02);
L02.posten = [
  p02('banda', 'Arròs a banda', 'Reis im Fischsud, der Fisch kommt daneben. Für zwei, sagt die Karte. Für vier, sagt die Pfanne.', 3200, { satt: 55, laune: 10, erholung: 4 }, { ...ZU_ZWEIT, dauert: 40, insel: 'arros', sagt: 'Vierzig Minuten. Dann steht die Pfanne da, und keiner redet mehr.' }),
  p02('negre', 'Schwarzer Reis', 'Mit Tinte. Die Zähne sind danach für Fotos nicht mehr zu gebrauchen.', 2900, { satt: 48, laune: 6, zustand: { 'lokale-schwarzzahn': 120 } }, { ...ZU_ZWEIT, dauert: 40 }),
  p02('expres', 'Paella exprés', 'Für eine Person, in vier Minuten. Man hört die Mikrowelle bis zum Kai.', 1200, { satt: 30, laune: -4, zustand: { 'lokale-reisbauch': 120 }, ton: 'glas' }, { dauert: 15, sagt: 'Pling. Catalina stellt den Teller hin und schaut weg. Sie schämt sich für dich mit.' }),
  p02('allioli', 'Brot mit Allioli', 'Knoblauch mit etwas Öl. Die nächsten Gespräche führst du auf Abstand.', 380, { satt: 9, laune: 3, zustand: { 'lokale-knoblauch': 90 } }),
  p02('krug', 'Weißwein im Krug', 'Der Krug hat einen Sprung. Der Wein nicht.', 520, { pegel: 15, laune: 5 }),
  p02('brause', 'Rotwein mit Brause', 'Trinken die Einheimischen. Keiner weiß, warum. Es schmeckt.', 400, { pegel: 9, erholung: 3, kater: -2 }),
  p02('flan', 'Flan der Señora', 'Wackelt. Sie nicht.', 420, { satt: 7, 'gastro-zucker': 14, laune: 5 }),
];

// ---------- 03 · Es Palillo: abgerechnet wird nach Zahnstochern ----------
const L03 = { nn: '03', name: 'Es Palillo', tab: true, viertel: 'hafen', offen: [['12:00', '16:00'], ['19:00', '01:00']], zu: 'Es Palillo: mittags zwölf bis vier, abends ab sieben. Die Spieße liegen schon unter Glas.',
  text: 'Keine Karte. Die Spieße stehen auf der Theke, jeder mit Zahnstocher. Am Ende zählt Iñaki die Zahnstocher.',
  wirt: { name: 'Iñaki', look: { haar: '#4A3526', hemd: '#B0392E', hut: 'kappe' }, ruft: 'Elf Teller! Elf! Ich hab gezählt!',
    gruss: ['„Nimm, was du willst. Den Zahnstocher lässt du auf dem Teller. Ich zähle am Schluss.“', 'Iñaki stellt wortlos zwei Spieße hin. Bestellt hat keiner. Sie zählen trotzdem.'],
    haus: ['„Im Norden machen wir das seit hundert Jahren so. Hier seit drei.“', '„Wer die Stäbchen in die Tasche steckt, dem zähle ich die Teller.“'], tipp: ['„Die Gilda. Olive, Sardelle, Peperoni. Mehr Charakter als mancher Gast.“'],
    dank: 'Iñaki legt einen Spieß obendrauf. Ohne Zahnstocher.' } };
const p03 = P(L03);
L03.posten = [
  p03('tortilla', 'Tortilla am Spieß', 'Ein Würfel Kartoffel und Ei. Innen noch weich, wie es sich gehört.', 300, { satt: 10, laune: 3 }),
  p03('sobrassada', 'Sobrassada mit Honig', 'Streichwurst, rot wie ein Sonnenbrand, mit Honig. Klingt falsch, ist richtig.', 380, { satt: 9, laune: 6, 'gastro-zucker': 4 }, { insel: 'sobrassada' }),
  p03('paprika', 'Bratpaprika', 'Eine von zehn ist scharf. Es ist immer deine.', 340, { satt: 6, 'gastro-schaerfe': 18, laune: 2 }),
  p03('pop', 'Tintenfisch auf Kartoffel', 'Mit Paprikapulver und einem Öl, das mehr gekostet hat als der Hocker.', 420, { satt: 11, erholung: 3 }),
  p03('feige', 'Ziegenkäse mit Feige', 'Die Feige ist vom Baum hinter dem Haus. Sagt Iñaki. Hinter dem Haus ist der Hafen.', 360, { satt: 8, laune: 5 }),
  p03('gilda', 'Gilda', 'Olive, Sardelle, Peperoni an einem Zahnstocher. Benannt nach einer Frau, die auch salzig war.', 260, { satt: 4, 'gastro-schaerfe': 8, ...DURST }),
  p03('canya', 'Kleines Bier', 'Null Komma zwei. Man bestellt es fünfmal.', 300, { pegel: 10, laune: 3 }),
  p03('wermut', 'Wermut vom Hahn', 'Mit Olive und Orangenscheibe. Die richtige Uhrzeit dafür ist: jetzt.', 380, { pegel: 16, laune: 6 }),
];
L03.tisch = { wahl: [{ text: 'Ein paar Zahnstocher verschwinden lassen', wenn: k => zettel(k, '03').length >= 3, zeige: 'immer', sperre: 'Dafür liegen zu wenige auf dem Teller. Das fiele auf.', chance: { kunst: 'bluff', basis: 0.5, zustand: { betrunken: -0.2, angeheitert: -0.05 } },
  gut: { sagt: 'Zwei Stäbchen wandern in die Hosentasche. Iñaki zählt später, was auf den Tellern liegt.', wirkung: k => { const z = [...zettel(k, '03')].sort((a, b) => a[1] - b[1]).slice(0, 2); st(k).zettel['03'] = zettel(k, '03').filter(p => !z.includes(p)); wirke({ tat: { was: 'Zahnstocher unterschlagen (Es Palillo)', schwere: 5, zeuge: false }, zaehle: 'lokale-staebchen' }, k); } },
  schlecht: { sagt: 'Iñaki zählt nicht die Stäbchen. Er zählt die Teller. „Elf Teller, drei Stäbchen?“ Er schreibt etwas dazu.', wirkung: k => { st(k).zettel['03'].push(['Zählfehler des Gastes', 500]); wirke({ ruf: { wirte: -3 }, laune: -3, merkeBei: { 'lokale-wirt-03': { gezaehlt: '+1' } } }, k); } } }] };

// ---------- 04 · Forn de Mitjanit: Pizza bis vier Uhr früh, nach zwölf mit Nachtzuschlag ----------
const NACHTS = [{ wenn: { zeit: ['23:00', '05:00'] }, wirkung: { zaehle: 'lokale-nachtpizza' } }];
const L04 = { nn: '04', name: 'Forn de Mitjanit', tab: true, viertel: 'hafen', offen: [['18:00', '04:00']], zu: 'Der Mitternachtsofen brennt von sechs bis vier Uhr früh. Tagsüber schläft Gino. Angeblich.',
  text: 'An der Wand mit Kreide: „Nach zwölf: Nachtzuschlag. Der Ofen schläft auch nicht.“', faktor: k => (k.l.min >= 1440 ? 1.5 : 1),
  wirt: { name: 'Gino', look: { haar: '#2B2B2B', hemd: '#FFFFFF', hose: '#7A7A7A', hut: 'kappe' }, ruft: 'Ehi! Die Pizza hat einen Preis!',
    gruss: ['„Rund oder vom Blech? Rund dauert. Vom Blech ist jetzt.“', k => (k.l.min >= 1440 ? '„Nach zwölf kostet es die Hälfte mehr. Der Ofen will auch leben.“' : '„Setz dich. Um Mitternacht wird es hier erst voll.“')],
    haus: ['„Ich schlafe, wenn die anderen frühstücken.“', '„Die mit Ananas mache ich. Aber ich schaue nicht hin.“'], tipp: ['„Die Einfache. Wer drei Zutaten nicht kann, kann auch zehn nicht.“'],
    dank: 'Gino wirft den Teig einmal höher als sonst.' } };
const p04 = P(L04);
L04.posten = [
  p04('blech', 'Stück vom Blech', 'Rechteckig. Rund ist für Leute mit Zeit.', 450, { satt: 18, laune: 4 }, { dazu: NACHTS, dauert: 8 }),
  p04('einfache', 'Die Einfache', 'Tomate, Käse, Basilikum. Gino sagt, alles andere ist Dekoration.', 1300, { satt: 38, laune: 8 }, { dazu: NACHTS }),
  p04('teuflische', 'Die Teuflische', 'Scharf genug, dass Viktor kurz nichts sagt.', 1500, { satt: 36, 'gastro-schaerfe': 30, laune: 5 }, { dazu: NACHTS }),
  p04('ananas', 'Die mit Ananas', 'Gino macht sie. Er schaut dabei nicht hin.', 1500, { satt: 36, 'gastro-zucker': 8, laune: 2 }, { dazu: NACHTS, sagt: 'Gino stellt sie hin und geht sofort. Er will nicht dabei sein.' }),
  p04('zugeklappte', 'Die Zugeklappte', 'Innen heißer als das Bollwerk um drei.', 1600, { satt: 44, laune: 6 }, { dazu: NACHTS }),
  p04('flasche', 'Flaschenbier', 'Kalt. Das Etikett löst sich. Das ist das Zeichen.', 500, { pegel: 14, laune: 3 }),
  p04('limo', 'Zitronenlimo vom Haus', 'Gino presst selbst. Man sieht es an seinen Unterarmen.', 350, { erholung: 4, kater: -6, 'gastro-zucker': 8 }),
];

// ---------- 05 · Quaranta: die Eisdiele mit vierzig Sorten ----------
const L05 = { nn: '05', name: 'Quaranta', viertel: 'marina', offen: [['10:30', '01:00']], zu: 'Quaranta macht um halb elf auf. Vierzig Sorten müssen erst einzeln begrüßt werden.',
  text: 'Vierzig Sorten hinter Glas. Nummer 37 bis 40 gibt es, weil vierzig eine schönere Zahl ist als sechsunddreißig.', karte: { sammlung: 'lokale-eis', art: 'eis', warte: 0.8 },
  wirt: { name: 'Aina', look: { haar: '#6B3F2A', hemd: '#F2B5C8', hand: 'eis' }, ruft: 'Die Kugel war nicht geschenkt!',
    haus: ['„Vierzig Sorten. Die meisten Leute nehmen Vanille. Ich sage nichts dazu.“', '„Probieren darfst du eine. Am Tag. Ich merke mir Gesichter.“'], tipp: ['„Geröstete Mandel. Die Bäume stehen im Norden der Insel.“', '„Die Vierzig nimmt nur, wer etwas beweisen muss.“'],
    wahl: [{ text: 'Eine Sorte probieren', wenn: { einmal: 'lokale-probiert' }, zeige: 'immer', sperre: 'Ein Löffel am Tag. Aina merkt sich Gesichter.', wirkung: { einmal: 'lokale-probiert', laune: 3, 'gastro-zucker': 3, ...KUEHL }, sagt: ['Ein rosa Löffelchen. Es ist Tomate. Aina lächelt.', 'Ein Löffelchen Safran. Kostet nichts und schmeckt nach viel.', 'Ein Löffelchen von der Vierzig. Aina tritt einen Schritt zurück.'] },
      { text: 'Der Ehrenlöffel! Eine Kugel aufs Haus.', wenn: { hat: 'lokale-ehrenloeffel', einmal: 'lokale-ehrenkugel' }, wirkung: { einmal: 'lokale-ehrenkugel', satt: 4, 'gastro-zucker': 10, laune: 6, ...KUEHL }, sagt: 'Aina salutiert vor dem Löffel. Eine Kugel, welche du willst. Du nimmst die, die du immer nimmst.' }] } };
const SORTEN = [
  ['vanille', 'Vanille', 'Die Sorte für Leute, die auch im Urlaub Leitungswasser bestellen.', { erholung: 3 }],
  ['schoko', 'Schokolade', 'Dunkel. Macht Flecken, die bleiben.', { laune: 5 }],
  ['erdbeer', 'Erdbeere', 'Rosa wie die Engländer ab dem zweiten Tag.', { laune: 3, sonne: -2 }],
  ['zitrone', 'Zitrone', 'Zieht alles zusammen. Auch das Gesicht.', { 'gastro-saeure': 12, kater: -4 }],
  ['haselnuss', 'Haselnuss', 'Macht satt. Fast.', { satt: 4 }],
  ['pistazie', 'Pistazie', 'Die echte ist nicht so grün. Diese hier ist sehr grün.', { laune: 4, erholung: 1 }],
  ['stracciatella', 'Stracciatella', 'Vanille mit Hindernissen.', { erholung: 2, laune: 2 }],
  ['mandel', 'Geröstete Mandel', 'Von der Insel. Die Bäume blühen im Februar, sagt Aina. Jetzt ist August.', { satt: 5, laune: 4 }],
  ['feige', 'Feige', 'Schmeckt nach dem Baum hinter dem Haus von irgendjemandes Großmutter.', { erholung: 4 }],
  ['johannisbrot', 'Johannisbrot', 'Wächst hier überall. Schmeckt wie Kakao, der aufgegeben hat.', { laune: -1, satt: 4 }],
  ['kraeuter', 'Kräuterlikör', 'Mit Umdrehungen. Aina fragt nach dem Alter. Bei Viktor nicht.', { pegel: 6, laune: 4 }],
  ['flao', 'Flaó', 'Der Käsekuchen der Insel mit Minze, als Kugel.', { laune: 6 }],
  ['erdmandel', 'Erdmandelmilch', 'Kalt, weiß, ein bisschen wie Ferien bei Leuten, die man nicht kennt.', { erholung: 4, kater: -3 }],
  ['mango', 'Mango', 'Gelb und laut.', { sonne: -3, laune: 3 }],
  ['melone', 'Melone', 'Schmeckt nach Melone. Das ist bei Melone nicht selbstverständlich.', { erholung: 3, kater: -2 }],
  ['kokos', 'Kokos', 'Mit Raspeln, die man bis Donnerstag findet.', { laune: 3 }],
  ['kaffee', 'Kaffee', 'Für alle, die um vier noch etwas vorhaben.', { 'gastro-koffein': 14 }],
  ['karamell', 'Salzkaramell', 'Süß, salzig, und danach hat man Durst.', { laune: 5, zustand: { 'gastro-durst': 20, 'gastro-kuehl': 20 } }],
  ['joghurt', 'Joghurt', 'Die Sorte, mit der man sich einredet, es sei Frühstück.', { erholung: 3, satt: 2 }],
  ['minze', 'Minze', 'Wie Zähneputzen, nur mit Waffel.', { sonne: -4 }],
  ['blutorange', 'Blutorange', 'Rot und ein bisschen beleidigt.', { 'gastro-saeure': 8, laune: 3 }],
  ['nougat', 'Nougat', 'Klebt an allem, auch an der Erinnerung.', { satt: 4, laune: 3, 'gastro-zucker': 13 }],
  ['kirsche', 'Schwarzkirsche', 'Mit ganzen Kirschen. Eine hat immer einen Kern.', { laune: 4, 'gastro-saeure': 4 }],
  ['zimt', 'Zimt', 'Weihnachten bei 34 Grad.', { laune: 2, erholung: 2 }],
  ['rosine', 'Rum-Rosine', 'Die Rosinen waren lange im Rum. Sehr lange.', { pegel: 5, laune: 3 }],
  ['basilikum', 'Basilikum', 'Aina sagt, das sei modern. Es schmeckt nach Pizza ohne Pizza.', { laune: -2, erholung: 3 }],
  ['olivenoel', 'Olivenöl', 'Mit einer Prise Salz. Christian nennt es eine Wertanlage.', { laune: 2, satt: 3 }],
  ['safran', 'Safran', 'Die teuerste Sorte. Kostet dasselbe. Aina hat nicht nachgerechnet.', { laune: 7 }],
  ['kaktus', 'Kaktusfeige', 'Pink. Die Kerne bleiben als Erinnerung.', { sonne: -3, laune: 2 }],
  ['lavendel', 'Lavendel', 'Schmeckt wie Hildegards Kleiderschrank. Sie nimmt zwei.', { erholung: 5 }],
  ['ziege', 'Ziegenkäse mit Honig', 'Ein Abendessen, das sich als Nachtisch verkleidet hat.', { satt: 5, laune: 1 }],
  ['sesam', 'Schwarzer Sesam', 'Grau. Sieht aus wie Beton, schmeckt wie Beton mit Nuss.', { laune: -1, satt: 5, erholung: 1 }],
  ['chili', 'Schoko-Chili', 'Erst süß, dann eine Meinung.', { 'gastro-schaerfe': 14, laune: 3 }],
  ['wassermelone', 'Wassermelone', 'Zu neunzig Prozent Wasser. Der Rest ist August.', { kater: -5, sonne: -2 }],
  ['keks', 'Keks', 'Mit ganzen Stücken. Micha zählt sie.', { satt: 6, laune: 3 }],
  ['blau', 'Blauer Himmel', 'Blau. Schmeckt blau. Die Zunge ist bis zum Abend blau.', { laune: 4, zustand: { 'lokale-blauzunge': 180, 'gastro-kuehl': 20 } }],
  ['tomate', 'Tomate', 'Nummer 37. Sie weiß, dass sie nur Füllung ist.', { laune: -3, erholung: 2 }],
  ['meersalz', 'Meersalz', 'Aus den Salinen. Wie ein Schluck Meer, nur mit Absicht.', { laune: 1, zustand: { 'gastro-durst': 30, 'gastro-kuehl': 20 } }],
  ['sekt', 'Sekt-Sorbet', 'Prickelt. Die Kugel hält sich für etwas Besseres.', { pegel: 5, laune: 5 }],
  ['knoblauch', 'Knoblauch', 'Nummer 40. Eine Mutprobe. Wer sie bestellt, bekommt Applaus und Abstand.', { laune: -4, zustand: { 'lokale-knoblauch': 180, 'gastro-kuehl': 20 }, effekt: { art: 'jubelt', r: 6 } }],
];
L05.posten = SORTEN.map(([id, name, text, w], i) => po(L05, id, `${i + 1} · ${name}`, text, 220, { satt: 3, 'gastro-zucker': 9, ...KUEHL, ...w }, { dauert: 5 }));

// ---------- 06 · Forn de sa Plaça: die Bäckerei, die als Erste aufmacht und um elf ausverkauft ist ----------
const FRUEH = { wenn: { zeit: ['05:30', '11:00'] }, sperre: 'Ausverkauft. Seit elf. Margalida backt nicht nach, sie backt morgen.' };
const L06 = { nn: '06', name: 'Forn de sa Plaça', viertel: 'tor', offen: [['05:30', '14:00'], ['17:00', '20:00']], zu: 'Die Bäckerei hat von halb sechs bis zwei und von fünf bis acht auf. Dazwischen schläft der Teig.',
  text: 'Hinter Glas, was der Ofen seit vier Uhr früh hergegeben hat. Was weg ist, ist weg.', karte: { art: 'baeckerei' },
  wirt: { name: 'Margalida', look: { haar: '#C9C9C9', hemd: '#FFFFFF', hose: '#6B8FB5' }, ruft: 'Das Brot! Dieb! Das Brot!',
    haus: ['„Um vier stehe ich auf. Um elf ist das Gute weg. Wer später kommt, isst Erinnerung.“', '„Die Ensaïmada trägt man waagerecht. Wer sie kippt, hat sie nicht verdient.“'], tipp: ['„Flaó. Käsekuchen mit Minze. Die Minze ist aus meinem Hof.“', '„Für den Weg nach oben nimmst du ein Brot mit. Oben kostet es das Dreifache.“'],
    nah: [{ wenn: { hat: 'liegen-broetchen' }, r: 3, sagt: 'Was ist das denn für ein Brötchen? Vom Hotel? Zeig her. … Aha.', einmal: 'tag' }],
    wahl: [{ text: 'Hildegard vergleicht die Brötchen', wenn: { team: 'hildegard', einmal: 'lokale-broetchenvergleich' }, wirkung: { einmal: 'lokale-broetchenvergleich', laune: 4, flag: { 'lokale-stamm-06': '+1' }, gib: { 'lokale-bocata': 1 } }, sagt: 'Hildegard und Margalida reden zehn Minuten über Krusten. Keine versteht die Sprache der anderen. Sie sind sich einig. Es gibt ein Brot geschenkt.', dauert: 10 }] } };
const p06 = P(L06);
L06.posten = [
  p06('ensaimada', 'Ensaïmada', 'Schnecke aus Schmalzteig mit Puderzucker. Der Zucker ist danach überall.', 320, { satt: 14, 'gastro-zucker': 14, laune: 6 }, { ...FRUEH, insel: 'ensaimada' }),
  p06('flao', 'Flaó', 'Käsekuchen mit Minze und Anis. Schmeckt, als hätte jemand lange nachgedacht.', 380, { satt: 12, laune: 8, erholung: 2 }, { insel: 'flao' }),
  p06('orelletes', 'Orelletes', '„Öhrchen“: Anisgebäck in Ohrform. Man isst sie paarweise.', 240, { satt: 6, 'gastro-zucker': 10, laune: 4 }, { insel: 'orelletes' }),
  p06('mandelkuchen', 'Mandelkuchen', 'Ohne Mehl, nur Mandeln, Eier, Zucker und Zitrone. Margalida verrät das Rezept jedem. Es gelingt keinem.', 360, { satt: 11, 'gastro-zucker': 12, laune: 7 }, { ...FRUEH, insel: 'mandelkuchen' }),
  p06('brot', 'Belegtes Brot mit Tomate und Schinken', 'Das Brot wird mit der Tomate eingerieben. Mehr ist es nicht. Mehr braucht es nicht.', 480, { satt: 26, laune: 4 }, { insel: 'brot' }),
  p06('coca', 'Coca mit Paprika', 'Kalter Gemüsekuchen ohne Käse. Die Insel besteht darauf, dass das so gehört.', 360, { satt: 16, erholung: 2 }),
  p06('kaffee', 'Milchkaffee im Glas', 'Zu heiß zum Halten. Man hält ihn trotzdem.', 250, { 'gastro-koffein': 22, kater: -6, laune: 2 }),
  p06('saft', 'Orangensaft, gepresst', 'Die Maschine ist lauter als der Markt.', 330, { erholung: 4, kater: -8, zustand: { 'gastro-vitamin': 60 } }),
  p06('tuete', 'Tüte „von heute Morgen“', 'Ab fünf. Halber Preis, doppelt trocken.', 200, { satt: 20, laune: -3, zustand: { 'gastro-durst': 40 } }, { wenn: { zeit: ['17:00', '20:00'] }, sperre: 'Die Tüte gibt es abends ab fünf. Morgens ist alles noch etwas wert.' }),
  p06('schachtel', 'Ensaïmada in der Schachtel', 'Achteckig, mit Schnur. So trägt man sie durch jeden Flughafen der Welt.', 900, { gib: { 'lokale-ensaimada': 1 }, laune: 3 }, FRUEH),
  p06('proviant', 'Brot zum Mitnehmen', 'In Papier gewickelt. Für den Weg nach oben.', 520, { gib: { 'lokale-bocata': 1 } }),
];

// ---------- 08 · Sa Taula Coixa: mittags das Menü, abends die Karte, und der Tisch wackelt ----------
const L08 = { nn: '08', name: 'Sa Taula Coixa', tab: true, viertel: 'tor', offen: [['12:30', '16:30'], ['19:30', '00:00']], zu: 'Sa Taula Coixa: mittags halb eins bis halb fünf, abends ab halb acht.',
  text: 'Mittags steht eine Tafel vor der Tür: Menü des Tages. Abends ist die Tafel weg und die Karte da.',
  wirt: { name: 'Biel', look: { haar: '#7A5A3A', hemd: '#6C8E5A' }, ruft: 'He! Der Tisch wackelt, aber die Rechnung steht!',
    gruss: ['„Der Tisch wackelt. Alle Tische wackeln. Der Platz ist schief, nicht der Tisch.“', k => (k.l.min < 990 ? '„Mittags gibt es das Menü. Drei Gänge. Frag nicht, welche, sie sind gut.“' : '„Das Menü war mittags. Jetzt gibt es die Karte. Die Karte ist ehrlich, aber teurer.“')],
    haus: ['„Sa Taula Coixa heißt: der hinkende Tisch. Mein Großvater fand das lustig.“', '„Unter jedem Tischbein liegt ein Bierdeckel von 1987.“'], tipp: ['„Mittags das Menü. Hildegard würde es nehmen.“ Er kennt Hildegard nicht. Er kennt den Typ.'],
    dank: 'Biel klopft auf den Tisch. Der Tisch wackelt zustimmend.' } };
const p08 = P(L08);
L08.posten = [
  p08('menu', 'Menü des Tages', 'Drei Gänge, Brot, Wein, Nachtisch. Nur mittags. Hildegard hat das Schild schon von der Rampe aus gesehen.', 900, { satt: 50, pegel: 8, laune: 8 }, { wenn: { zeit: ['12:30', '16:30'] }, sperre: 'Das Menü gibt es mittags. Abends gibt es die Karte.', dauert: 45 }),
  p08('kroketten', 'Kroketten', 'Sechs Stück. Innen flüssig, außen eine Warnung.', 520, { satt: 14, laune: 4 }),
  p08('braves', 'Kartoffeln mit scharfer Soße', 'Die Soße ist das Rezept. Die Kartoffeln sind der Löffel.', 480, { satt: 16, 'gastro-schaerfe': 16 }),
  p08('schinken', 'Schinkenteller', 'Hauchdünn. Der Preis nicht.', 1400, { satt: 18, laune: 8 }),
  p08('salat', 'Bauernsalat mit Trockenfisch', 'Mit Zwieback und Fisch, der an der Leine hing. Ein Salat, der arbeitet.', 780, { satt: 14, erholung: 5, ...DURST }, { insel: 'bauernsalat' }),
  p08('greixonera', 'Greixonera', 'Pudding aus den Ensaïmadas von gestern. Auf der Insel wird nichts weggeworfen.', 450, { satt: 10, 'gastro-zucker': 16, laune: 6 }, { insel: 'greixonera' }),
  p08('landwein', 'Rotwein vom Land', 'Dunkel, kühl, ohne Etikett.', 480, { pegel: 16, laune: 5 }),
  p08('clara', 'Bier mit Zitrone', 'Halb Bier, halb Limo, ganz Mittag.', 380, { pegel: 8, erholung: 3 }),
];
L08.tisch = { wahl: [{ text: 'Micha klemmt etwas unter das Tischbein', wenn: { team: 'micha', nie: 'lokale-tisch-fest' }, dauert: 5, chance: { kunst: 'technik', basis: 0.6 },
  gut: { sagt: 'Micha faltet die Getränkekarte viermal. Der Tisch steht. Biel schaut, als hätte jemand den Platz gerade gerückt.', wirkung: { nie: 'lokale-tisch-fest', flag: { 'lokale-stamm-08': '+2' }, ruf: { wirte: 2 }, laune: 5, tagebuch: 'Micha hat in der Taula Coixa den Tisch repariert. Seit 1987 hat das keiner geschafft.' } },
  schlecht: { sagt: 'Jetzt wackelt er in die andere Richtung. Ein Glas geht mit.', wirkung: k => { st(k).zettel['08'] = [...zettel(k, '08'), ['Glasbruch', 150]]; wirke({ nass: 15, laune: -2, ton: 'glas' }, k); } } }] };

// ---------- 09 · Celler Can Pola: Touristen bekommen die eine Karte, Stammgäste die richtige ----------
const eingeweiht = k => stamm(k, '09') || flag(k, L('besuch-09')) >= 3 || !!k.s.flags[L('pola')];
const L09 = { nn: '09', name: 'Celler Can Pola', tab: true, viertel: 'tor', offen: [['12:00', '15:30'], ['19:00', '01:30']], zu: 'Die Bodega macht mittags um zwölf und abends um sieben auf. Pola schließt, wenn der Letzte den Faden verliert.',
  text: 'Handgeschrieben, ohne Übersetzung. Die Preise stehen in einer Spalte, die keiner unterstreichen musste.',
  wirt: { name: 'Na Pola', look: { haar: '#3A3A3A', hemd: '#5A3E6B', hose: '#28282F' }, ruft: 'Der Zettel! Der Zettel ist nicht bezahlt!',
    gruss: [k => (eingeweiht(k) ? 'Pola stellt Oliven hin, ohne zu fragen. Die richtige Karte liegt schon da.' : 'Pola mustert euch. Dann legt sie eine Karte hin. Laminiert, mit Flaggen. „Para turistas.“')],
    stamm: 'Pola schiebt die Oliven herüber und zieht den Stuhl am Fass zurecht. Der gehört jetzt euch.',
    haus: ['„Hier trinkt man, was im Fass ist. Was im Karton ist, trinken die anderen.“', '„Meine Großmutter hat die Kräuter gesammelt. Ich sammle sie auch. Die Flasche ist dieselbe.“'], tipp: [k => (eingeweiht(k) ? '„Kräuterlikör. Aus der großen Flasche mit dem Gestrüpp.“' : '„Sangria.“ Sie sagt es ohne Überzeugung.')],
    dank: 'Pola stellt eine Flasche ohne Etikett auf den Tisch und zwei Gläser. „Das zählt nicht.“', hunger: 'Hunger? Ich habe Wurst. Die gute ist für Leute, die ich kenne.' } };
const p09 = P(L09);
L09.posten = [
  p09('hierbas', 'Hierbas ibicencas', 'Kräuterlikör aus der großen Flasche mit dem Gestrüpp. Jede Familie hat ein Rezept, jedes ist das richtige.', 320, { pegel: 14, laune: 8, erholung: 3 }, { insel: 'hierbas' }),
  p09('frigola', 'Frígola', 'Thymianlikör. Hilft gegen alles, sagt Pola. Sie fragt nicht, wogegen.', 300, { pegel: 12, kater: -6, laune: 5 }, { insel: 'frigola' }),
  p09('fass', 'Bauernwein vom Fass', 'Das Glas ist ein Wasserglas. Mit Absicht.', 260, { pegel: 13, laune: 5 }),
  p09('siphon', 'Wermut mit Siphon', 'Der Siphon ist älter als die Bodega. Er zischt beleidigt.', 280, { pegel: 11, erholung: 3 }),
  p09('wurst', 'Sobrassada, Butifarra, Brot', 'Die rote und die schwarze Wurst, vom Schlachtfest im Winter. Das Brot ist von heute.', 520, { satt: 20, laune: 7 }, { insel: 'sobrassada' }),
  p09('kaese', 'Käse von der Nachbarinsel', 'Ziege. Trocken wie der Humor der Wirtin.', 480, { satt: 12, laune: 5 }),
  p09('oliven', 'Zerdrückte Oliven', 'Mit Fenchel und Knoblauch. Bitter, wie es sich gehört.', 200, { satt: 5, erholung: 2, ...DURST }),
  p09('caleta', 'Café caleta', 'Kaffee mit Rum, Zimt und Zitronenschale, angezündet. Die Fischer haben ihn erfunden, weil ihnen kalt war. Sagen sie.', 420, { pegel: 10, 'gastro-koffein': 16, laune: 7, effekt: { art: 'steigt', was: 'rauch', n: 4 } }, { insel: 'caleta' }),
];
const TURI = [
  p09('t-sangria', 'Sangria „Tradición“', 'Aus dem Karton. Der Karton steht hinter der Theke, mit dem Rücken zu dir.', 900, { pegel: 18, 'gastro-zucker': 20, laune: 2 }),
  p09('t-tapas', 'Tapas-Teller „Típico“', 'Oliven, Chips, drei Würfel Käse. Die Chips sind aus der Tüte. Die Tüte liegt daneben.', 1200, { satt: 10, laune: -2 }),
  p09('t-paella', 'Paella für eine Person', 'Die Bodega hat keine Küche. Die Paella weiß das nicht.', 1600, { satt: 22, laune: -4, zustand: { 'lokale-reisbauch': 60 } }),
  p09('t-wasser', 'Wasser', 'Vierhundert Sats. Pola verzieht keine Miene.', 400, { kater: -6 }),
];
const kannPola = k => (eingeweiht(k) ? L('09') : L('09-turi'));
L09.tisch = { karte: kannPola, karten: [
  { text: 'Die Karte, bitte.', wenn: k => !eingeweiht(k), tun: { karte: L('09-turi') } },
  { text: 'Die Karte, bitte. Die richtige.', wenn: eingeweiht, tun: { karte: L('09') } },
  { text: '„Unes herbes, sense gel.“', wenn: k => !eingeweiht(k) && !!k.s.flags['lokale-wissen-herbes'], wirkung: { flag: { [L('pola')]: true }, ruf: { wirte: 2 }, tagebuch: 'In der Bodega den richtigen Satz gesagt. Es gibt eine zweite Karte.' }, sagt: 'Pola schaut dich lange an. Dann nimmt sie die Karte mit den Flaggen weg und holt eine andere. Handgeschrieben.', tun: { karte: L('09') } },
  { text: 'Fragen, was die Einheimischen trinken', wenn: k => !eingeweiht(k), sagt: '„Dasselbe wie du.“ Am Nebentisch steht etwas Grünes in einem kleinen Glas. Auf deiner Karte steht es nicht. Vielleicht weiß ein anderer Wirt, wie man es bestellt.' }] };

// ---------- 10 · Suc i Prou: Saft, und für Verkaterte die Reparatur ----------
const VITAMIN = n => ({ zustand: { 'gastro-vitamin': n } });
const L10 = { nn: '10', name: 'Suc i Prou', viertel: 'marina', offen: [['08:00', '21:00']], zu: 'Die Saftbar presst von acht bis neun Uhr abends. Nachts schläft das Obst.',
  text: 'Eine Tafel, acht Säfte. Darunter: „Kein Alkohol. Frag nicht.“', karte: { art: 'saft', warte: 1.5 },
  wirt: { name: 'Estel', look: { haar: '#D9A441', hemd: '#F29E38', kurz: true }, ruft: 'Der Becher ist nicht bezahlt!',
    haus: ['„Suc i prou. Saft und Schluss. Wer Rum will, geht nach Sa Penya.“', '„Ich sehe an den Augen, was einer gestern hatte.“'], tipp: ['„Die Reparatur. Wenn du fragen musst, brauchst du sie.“'],
    nah: [{ wenn: { zustand: 'verkatert' }, r: 4, kommt: true, sagt: 'Du. Komm her. Ich habe da was.', einmal: 'tag' }],
    rede: [{ wenn: { zustand: 'verkatert', einmal: 'lokale-kur' }, sagt: '„Setz dich. Nicht reden.“ Estel stellt etwas Rotes hin. „Das geht aufs Haus. Ich kann das nicht mit ansehen.“', wirkung: { einmal: 'lokale-kur', kater: -22, erholung: 4, zaehle: 'lokale-kur', dauert: 10 } }] } };
const p10 = P(L10);
L10.posten = [
  p10('orange', 'Orange, nur Orange', 'Vier Orangen, ein Glas. Die Schalen liegen noch da und schauen zu.', 380, { erholung: 4, kater: -8, ...VITAMIN(60) }),
  p10('gruen', 'Der Grüne', 'Spinat, Apfel, Gurke. Schmeckt nach Vorsatz.', 450, { erholung: 6, laune: -2, ...VITAMIN(120) }),
  p10('reparatur', 'Die Reparatur', 'Tomate, Sellerie, Pfeffer, ein rohes Ei. Estel fragt nicht, was gestern war.', 520, { kater: -30, laune: -1, 'gastro-schaerfe': 10 }),
  p10('melone', 'Wassermelone mit Minze', 'Rosa, kalt, in einem Glas so groß wie ein Blumentopf.', 400, { sonne: -6, erholung: 4, kater: -4, ...KUEHL }),
  p10('ingwer', 'Ingwer, klein', 'Ein Schluck. Danach ist man wach und ein bisschen beleidigt.', 280, { 'gastro-schaerfe': 26, kater: -10 }, { dauert: 3 }),
  p10('mandel', 'Mandelmilch-Shake', 'Mandeln von der Insel, Datteln von woanders.', 480, { satt: 12, 'gastro-zucker': 10, erholung: 3 }),
  p10('granizado', 'Zitronen-Granizado', 'Gestoßenes Eis mit Zitrone. Der Kopf friert zuerst.', 350, { sonne: -8, 'gastro-saeure': 10, zustand: { 'gastro-kuehl': 45 } }),
  p10('wasser', 'Wasser, groß und kalt', 'Zweihundert Sats. Für die Stadt ist das geschenkt.', 200, { kater: -10, erholung: 2, zaehle: 'lokale-wasser' }),
];

// ---------- 11 · Bocata Ràpid: der Imbiss mit der Schlange ----------
const L11 = { nn: '11', name: 'Bocata Ràpid', viertel: 'west', offen: [['11:00', '03:00']], zu: 'Der Imbiss macht um elf auf und um drei Uhr früh zu. Dazwischen steht immer einer an.', thekeTun: { aktivitaet: 'lokale-anstehen' }, ohneKarte: true,
  text: 'Sechs Brote, eine Fritteuse. Über der Luke steht „Ràpid“. Darunter steht die Schlange.', karte: { art: 'imbiss', warte: 0.8 },
  wirt: { name: 'Kiko', look: { haar: '#2B2B2B', hemd: '#E0C23C', hut: 'kappe', kurz: true }, ruft: 'He! Hinten anstellen und vorne zahlen!',
    haus: ['„Ràpid heißt schnell. Ich bin schnell. Die Schlange ist langsam.“', '„Wer drängelt, bekommt das Brot von gestern.“'], tipp: ['„Lende mit Käse. Das nehmen die Taxifahrer. Die kennen sich aus.“'],
    wahl: [{ text: 'Anstellen', tun: { aktivitaet: 'lokale-anstehen' } }] } };
const p11 = P(L11);
L11.posten = [
  p11('lende', 'Brot mit Lende und Käse', 'Heiß, schwer, in Papier. Das nehmen die Taxifahrer.', 520, { satt: 32, laune: 5 }, { insel: 'brot' }),
  p11('tintenfisch', 'Brot mit Tintenfisch', 'Frittierte Ringe im Brot. Wer das erfunden hat, hatte recht.', 560, { satt: 30, laune: 6 }),
  p11('vegetal', 'Brot „vegetal“', 'Mit Thunfisch und Ei. Vegetal heißt hier: Es liegt ein Salatblatt drauf.', 480, { satt: 26, laune: 2 }),
  p11('pommes', 'Pommes, große Tüte', 'Zu heiß, zu salzig, zu schnell leer.', 380, { satt: 18, laune: 5, ...DURST }),
  p11('spiess', 'Fleischspieß', 'Maurisch gewürzt. Der Spieß ist aus Holz und will zurück.', 420, { satt: 16, 'gastro-schaerfe': 8 }),
  p11('limo', 'Dose Limo', 'Kalt aus der Truhe. Die Truhe summt.', 220, { 'gastro-zucker': 14, erholung: 2 }),
  p11('dose', 'Dosenbier über die Luke', 'Zum Mitnehmen. Auf der Kaimauer schmeckt es am besten. Und kostet am wenigsten.', 280, { gib: { dosenbier: 1 } }),
];

// ---------- 12 · Can Vicent: Es gibt, was es gibt ----------
const HEUTE = t => ({ wenn: { tag: t }, sperre: 'Das gibt es an einem anderen Tag. Heute gibt es, was es gibt.' });
const L12 = { nn: '12', name: 'Can Vicent', tab: true, viertel: 'west', offen: [['13:00', '16:30']], zu: 'Vicent kocht mittags von eins bis halb fünf. Abends ist er müde. Das steht so an der Tür.',
  text: 'Es gibt keine Karte. Es gibt einen Topf. Was im Topf ist, hängt vom Wochentag ab.', warte: 1.5,
  zugang: [{ wenn: { einmal: 'lokale-vicent-beleidigt' }, sonst: 'Vicent bedient dich heute nicht mehr. Du hast gefragt, was es sonst gibt.', wer: 'lokale-wirt-12' }],
  wirt: { name: 'Vicent', look: { haar: '#EFEFEF', hemd: '#FFFFFF', hose: '#3B5B7A' }, ruft: 'Ich koche seit vierzig Jahren, und du rennst weg?',
    gruss: ['Vicent stellt Brot, Oliven und Allioli hin. Das kostet nichts. Er wartet, ob jemand etwas sagt.', '„Heute gibt es das von heute. Setzt euch.“'],
    haus: ['„Karte? Ich habe einen Topf.“', '„Montags Linsen. Das war schon so, als die Mauer neu war.“'], tipp: ['„Das von heute.“'],
    dank: 'Vicent bringt Nachschlag. Er fragt nicht, ob jemand will.' } };
const p12 = P(L12);
L12.posten = [
  p12('mo', 'Montag: Linsen mit allem', 'Mit Wurst, Speck und einem Lorbeerblatt, das immer einer erwischt.', 700, { satt: 44, laune: 4 }, HEUTE('mo')),
  p12('di', 'Dienstag: Arròs de matança', 'Reis vom Schlachtfest: Fleisch, Pilze, Safran. Kein Fisch weit und breit.', 850, { satt: 50, laune: 9 }, { ...HEUTE('di'), insel: 'matanca' }),
  p12('mi', 'Mittwoch: Sofrit pagès', 'Bauerntopf mit Lamm, Huhn, Würsten und Kartoffeln. Danach braucht man keinen Abend mehr.', 900, { satt: 58, laune: 8, erholung: -3 }, { ...HEUTE('mi'), insel: 'sofrit' }),
  p12('do', 'Donnerstag: Kichererbsen mit Spinat', 'Vicent sagt, das sei leicht. Der Teller wiegt ein Kilo.', 680, { satt: 40, erholung: 4 }, HEUTE('do')),
  p12('fr', 'Freitag: Nudelpfanne mit Fisch', 'Wie Paella, nur mit Nudeln. Vicent sagt, das sei kein Kompromiss.', 850, { satt: 48, laune: 7 }, HEUTE('fr')),
  p12('sa', 'Samstag: Lamm aus dem Ofen', 'Vier Stunden im Ofen. Vicent hat in der Zeit Zeitung gelesen.', 950, { satt: 52, laune: 9 }, HEUTE('sa')),
  p12('so', 'Sonntag: Reis mit Kaninchen', 'Sonntags kommt die Familie. Es sind vierzig. Ihr seid Nummer 41 bis 43.', 900, { satt: 50, laune: 8 }, HEUTE('so')),
  p12('brot', 'Brot, Oliven, Allioli', 'Steht schon da. Kostet nichts. Im Mirador am Kai kostet es 320.', 0, { satt: 8, laune: 3 }),
  p12('krug', 'Krug Hauswein', 'Rot. Mehr weiß Vicent auch nicht.', 350, { pegel: 15, laune: 5 }),
  p12('nachtisch', 'Nachtisch: was da ist', 'Heute ist Melone da. Oder Flan. Man erfährt es, wenn es kommt.', 300, { satt: 8, 'gastro-zucker': 12, laune: 4 }),
];
L12.tisch = { wahl: [
  { text: 'Fragen, was es sonst noch gibt', wenn: { einmal: 'lokale-vicent-beleidigt' }, sagt: 'Vicent stellt den Topf ab. Langsam. „Sonst“, sagt er. „Sonst gibt es die Tür.“ Er nimmt das Brot wieder mit.', wirkung: { einmal: 'lokale-vicent-beleidigt', ruf: { wirte: -2 }, laune: -3, merkeBei: { 'lokale-wirt-12': { beleidigt: '+1' } } } },
  { text: 'Hildegard lobt die Küche', wenn: { team: 'hildegard', einmal: 'lokale-vicent-lob' }, sagt: 'Hildegard sagt, es schmecke wie früher. Vicent versteht kein Wort und alles. Es gibt Nachschlag, und er schreibt ihn nicht auf.', wirkung: { einmal: 'lokale-vicent-lob', satt: 15, laune: 6, flag: { 'lokale-stamm-12': '+1' } } }] };

// ---------- 13 · Cafè de s’Estona: ein Kaffee, drei Stunden ----------
const L13 = { nn: '13', name: 'Cafè de s’Estona', tab: true, viertel: 'west', offen: [['07:00', '00:00']], zu: 'Das Café macht um sieben auf und um Mitternacht zu. Bartomeu räumt dann die Stühle um die Sitzenden herum.',
  text: 'S’estona heißt: das Weilchen. Hier ist noch nie jemand gebeten worden zu gehen.', warte: 4,
  wirt: { name: 'Bartomeu', look: { haar: '#EFEFEF', hemd: '#FFFFFF', hose: '#28282F', brille: true, hand: 'tablett' }, ruft: 'Junger Mann! … Junger Mann! … Ach.',
    gruss: ['Bartomeu kommt. Es dauert. Er ist 71 und hat den Platz noch nie überquert, ohne jemanden zu grüßen.', '„Was darf es sein? Lasst euch Zeit. Ich lasse mir auch welche.“'],
    haus: ['„Hier saß schon mein Vater. Auf demselben Stuhl. Der Stuhl ist besser geworden.“', '„Die Rechnung bringe ich, wenn einer fragt. Meistens vergesse ich es dann.“'], tipp: ['„Ein Kaffee und die Zeitung. Die Zeitung ist von gestern, es steht dasselbe drin.“'],
    dank: 'Bartomeu verbeugt sich. Es dauert, bis er wieder oben ist.' } };
const p13 = P(L13);
L13.posten = [
  p13('solo', 'Kaffee, schwarz und klein', 'Zwei Schlucke. Der zweite ist Satz.', 220, { 'gastro-koffein': 20, kater: -4 }),
  p13('leche', 'Milchkaffee', 'Im Glas, mit einem Löffel, der zu lang ist.', 260, { 'gastro-koffein': 18, laune: 2, kater: -4 }),
  p13('schuss', 'Kaffee mit Schuss', 'Bartomeu fragt nicht, welcher Schuss. Er nimmt den großen.', 340, { pegel: 10, 'gastro-koffein': 16, laune: 5 }),
  p13('horchata', 'Erdmandelmilch, eiskalt', 'Weiß, süß, kalt. Die Alten auf der Bank trinken sie seit 1961.', 320, { erholung: 5, 'gastro-zucker': 10, sonne: -3 }),
  p13('granizado', 'Kaffee-Granizado', 'Kaffee als Schnee. Der Strohhalm verstopft, das gehört dazu.', 340, { 'gastro-koffein': 14, sonne: -6, ...KUEHL }),
  p13('churros', 'Churros mit Schokolade', 'Die Schokolade ist so dick, dass der Churro darin steht.', 520, { satt: 20, 'gastro-zucker': 22, laune: 8 }, { wenn: { zeit: ['07:00', '12:00'] }, sperre: 'Churros gibt es bis zwölf. Danach ist das Fett müde.' }),
  p13('brot', 'Geröstetes Brot mit Öl und Tomate', 'Dazu ein Schälchen Salz. Mehr Frühstück hat die Insel nie gebraucht.', 380, { satt: 16, erholung: 3 }, { insel: 'brot' }),
  p13('becher', 'Eisbecher „Vara de Rey“', 'Drei Kugeln, Sahne, eine Waffel, die wie der Obelisk aussieht.', 650, { satt: 8, 'gastro-zucker': 20, laune: 8, ...KUEHL }),
  p13('brand', 'Weinbrand zum Kaffee', 'Bartomeu schenkt ein, bis einer „halt“ sagt. Keiner sagt es.', 380, { pegel: 14, laune: 4 }),
];
L13.tisch = { rechnungDauert: 20, wahl: [
  { text: 'Sitzen bleiben', tun: { aktivitaet: 'lokale-sitzen' } },
  { text: k => `Geld auf den Tisch legen und gehen (${fmt(summe(k, '13'))} Sats)`, wenn: k => summe(k, '13') > 0 && sats(k) >= summe(k, '13'), wirkung: k => { const n = summe(k, '13'); delete st(k).zettel['13']; wirke({ sats: -n, flag: { 'lokale-besuch-13': '+1' }, zaehle: 'lokale-bezahlt', laune: 2 }, k); }, sagt: 'Die Münzen unter die Tasse, wie die Alten. Bartomeu hebt drüben die Hand, ohne herzusehen.' }] };

// ---------- 14 · Sa Barca Vella: Pep verkauft nur, was heute im Netz war ----------
const NETZ = (p, id) => ({ wenn: { zufall: [p, `lokale-netz-${id}`] }, sperre: 'War heute nicht im Netz.' });
const fang = k => Object.keys(k.s.tasche).find(d => k.s.tasche[d] > 0 && (d === 'hafen-fang' || REG.dinge.get(d)?.tags?.includes('hafen-fang'))); // Fisch vom Fischerkai: das Ding hafen-fang des Pakets hafen (nicht der Fisch von gestern)
const L14 = { nn: '14', name: 'Sa Barca Vella', tab: true, viertel: 'penya', offen: [['12:30', '16:00'], ['19:30', '22:30']], zu: 'Pep kocht mittags ab halb eins und abends ab halb acht. Vormittags ist er auf dem Wasser.',
  text: 'Eine Schiefertafel. Was durchgestrichen ist, war heute nicht im Netz. Heute ist viel durchgestrichen.',
  wirt: { name: 'Patró Pep', look: { haar: '#8A8A8A', hemd: '#3B5B7A', hut: 'kappe', haut: '#B9794F' }, ruft: 'Der Fisch war heute Morgen noch im Meer! Und du bist gleich drin!',
    gruss: ['„Ich sage, was im Netz war. Du sagst, was du willst. Wenn es dasselbe ist, essen wir.“', '„Heute war das Meer geizig. Es gibt trotzdem etwas.“'],
    haus: ['„Tiefkühlfisch? Das Wort kenne ich. Aus der Zeitung.“', '„Wer selbst etwas fängt, dem koche ich es. Für das Feuer nehme ich dreihundert.“'], tipp: ['„Bullit de peix, wenn er auf der Tafel steht. Erst der Fisch, dann der Reis aus dem Sud. Dafür kommen die Leute vom Festland.“'],
    dank: 'Pep legt eine Hand aufs Herz und die andere auf die Kasse.',
    wahl: [{ text: 'Ich habe Fisch dabei.', wenn: k => !!fang(k), zeige: 'immer', sperre: 'Du hast keinen Fisch dabei. Die Fischer am Kai verkaufen morgens bis zehn.', kostet: { sats: 300 }, pleite: 'Für das Feuer nimmt Pep dreihundert Sats.', dauert: 35,
      wirkung: [{ wirkung: { satt: 45, laune: 12, erholung: 4, sammle: { 'lokale-gegessen': ['lokale-in-14', 'lokale-g-fang'] }, flag: { 'lokale-stamm-14': '+1' }, zaehle: 'lokale-fang' } }, { wirkung: k => { const d = fang(k), name = REG.dinge.get(d)?.name || 'Fisch'; wirke({ nimm: { [d]: 1 }, tagebuch: `Pep hat den eigenen Fang gekocht: ${name}.` }, k); k.zt = `Pep dreht den Fang um. „${name}. Von heute. Gut.“ Zwanzig Minuten später liegt er auf dem Teller, mit Kartoffeln und Allioli. Pep setzt sich dazu.`; } }], sagt: k => k.zt }] } };
const p14 = P(L14);
L14.posten = [
  p14('gerret', 'Kleine Fische, frittiert', 'Wie sie kommen. Mit Kopf. Der Kopf schaut.', 700, { satt: 24, laune: 5 }),
  p14('bullit', 'Bullit de peix', 'Erst der Fisch mit Kartoffeln und Allioli, dann der Reis aus dem Sud. Zwei Gänge, ein Topf.', 2600, { satt: 60, laune: 14, erholung: 5 }, { ...NETZ(0.6, 'bullit'), dauert: 50, insel: 'bullit' }),
  p14('guisat', 'Guisat de peix', 'Fischeintopf mit Safran. Pep sagt die Fische auf wie eine Mannschaftsaufstellung.', 2100, { satt: 50, laune: 10 }, { ...NETZ(0.5, 'guisat'), insel: 'guisat' }),
  p14('borrida', 'Borrida de ratjada', 'Rochen in Mandelsoße. Klingt nach Mutprobe, schmeckt nach Sonntag.', 1900, { satt: 42, laune: 9 }, { ...NETZ(0.4, 'borrida'), insel: 'borrida' }),
  p14('languste', 'Languste vom Grill', 'War heute im Netz. Pep sagt den Preis leise.', 4800, { satt: 34, laune: 18 }, NETZ(0.2, 'languste')),
  p14('tintenfisch', 'Tintenfisch, ganz, vom Blech', 'Mit Knoblauch und Petersilie. Er schaut nicht mehr, das ist ein Vorteil.', 1500, { satt: 30, laune: 7 }, NETZ(0.6, 'tintenfisch')),
  p14('makrele', 'Bernsteinmakrele, nur gegrillt', 'Salz, Feuer, Zitrone. Pep sagt, wer Soße will, kann zum Mirador gehen.', 1800, { satt: 36, erholung: 6, laune: 6 }, NETZ(0.5, 'makrele')),
  p14('raors', 'Raors', 'Kleine rosa Fische. Es gibt sie drei Wochen im Jahr, oder heute. Teurer als alles andere am Hafen.', 3600, { satt: 20, laune: 20 }, NETZ(0.12, 'raors')),
  p14('wein', 'Wein vom Nachbarn', 'Der Nachbar hat drei Reihen Reben und keine Geduld.', 400, { pegel: 14, laune: 5 }),
  p14('krug', 'Wasser aus dem Krug', 'Kostet nichts. Hildegard fragt zweimal nach.', 0, { kater: -8, erholung: 2 }),
];
L14.tisch = { wahl: [{ text: 'Pep den eigenen Fang zeigen', wenn: k => !!fang(k), sagt: 'Pep winkt dich an die Theke. Über Fisch redet man nicht im Sitzen.' }] };

// ---------- 15 · Vinya Alta: die Vinothek ohne Stühle am Carrer Major ----------
const L15 = { nn: '15', name: 'Vinya Alta', viertel: 'oben', offen: [['12:00', '15:00'], ['18:00', '23:30']], zu: 'Die Vinothek öffnet um zwölf und um sechs. Dazwischen atmet der Wein.',
  text: 'Sieben Weine, ein Brett, keine Stühle. Thibault sagt, im Sitzen schmecke man die Höhe nicht.', karte: { art: 'wein', warte: 2 },
  wirt: { name: 'Monsieur Thibault', look: { haar: '#2B2B2B', hemd: '#28282F', hose: '#28282F', brille: true, hand: 'glas' }, ruft: 'Das Glas! Das ist mundgeblasen!',
    haus: ['„Fünfundsechzig Meter über dem Meer. Das schmeckt man. Das bezahlt man auch.“', '„Stühle? Wein trinkt man stehend. Sitzend trinkt man Bier.“'], tipp: ['„Der Weiße von der Insel. Er schmeckt nach Salz. Sagen Sie nicht, er schmecke nach Wein.“'],
    wahl: [{ text: 'Etwas Kluges über den Wein sagen', wenn: { einmal: 'lokale-weinwort' }, zeige: 'immer', sperre: 'Für heute ist alles gesagt. Thibault hat mitgeschrieben.', dauert: 10, wirkung: { einmal: 'lokale-weinwort' }, chance: { kunst: 'bluff', basis: 0.35, zustand: { angeheitert: 0.1, betrunken: -0.2 }, traegt: { schick: 0.1 } },
      gut: { sagt: '„Mineralisch. Mit einer Idee von Mauer.“ Thibault erstarrt. Dann holt er die Flasche ohne Etikett und schenkt ein. „Das zahlen Sie nicht.“', wirkung: { pegel: 12, laune: 10, flag: { 'lokale-stamm-15': '+1' }, ruf: { wirte: 2 } } },
      schlecht: { sagt: '„Schmeckt nach Wein.“ Thibault schließt die Augen. Dann erklärt er den Unterschied zwischen Boden und Lage. Es dauert.', wirkung: { laune: -4, dauert: 15 } } }] } };
const p15 = P(L15);
L15.posten = [
  p15('weiss', 'Weißer von der Insel', 'Schmeckt nach Salz und nach dem Preis des Grundstücks.', 780, { pegel: 14, laune: 7 }),
  p15('rot', 'Roter aus dem Norden', 'Dunkel wie der Tunnel zur Kathedrale.', 850, { pegel: 16, laune: 7 }),
  p15('rose', 'Rosé „Sonnenuntergang“', 'Die Farbe stimmt genau. Thibault hat sie mit dem Himmel verglichen.', 720, { pegel: 13, laune: 8, erholung: 2 }),
  p15('schaum', 'Schaumwein, sehr trocken', 'So trocken, dass man danach etwas trinken möchte.', 900, { pegel: 14, laune: 9 }),
  p15('suess', 'Süßwein zum Abschluss', 'Ein kleines Glas. Es reicht für ein langes Schweigen.', 680, { pegel: 12, 'gastro-zucker': 12, laune: 6 }),
  p15('brett', 'Brett mit Käse und Feigenbrot', 'Man isst im Stehen. Thibault nennt das „Haltung“.', 1100, { satt: 16, laune: 6 }),
  p15('flasche', 'Flasche zum Mitnehmen', 'In Seidenpapier. Als Geschenk, sagt Thibault. Er sieht nicht aus, als glaube er das.', 2400, { gib: { 'lokale-wein': 1 } }),
  p15('wasser', 'Wasser mit Jahrgang', 'Aus einer Quelle im Norden, abgefüllt 2024. Thibault dekantiert es.', 600, { kater: -8, laune: -1 }),
];

export const LOKALE = [L01, L02, L03, L04, L05, L06, L08, L09, L10, L11, L12, L13, L14, L15];
export const TURISTEN = { [L('09-turi')]: { name: 'Celler Can Pola · Karte für Touristen', text: 'Laminiert, mit Flaggen. Alles darauf kostet doppelt und schmeckt halb.', ort: ORT('09'), warte: 3, ruf: 'wirte', art: 'essen', bringt: ['lokale-k-09'], zettel: 'auf den Zettel', platz: 'sitz', posten: TURI } };
