// Ibiza-Welt, Paket „gastro“, Punkt 6 und 20: die beiden Buffetrestaurants La Sal (Palace) und Sa Prunera (White Island).
// Ablauf: anstehen (La Sal, Schlange gastro-la-sal) → Teller holen (in der Hand zu sehen) → an den Stationen bis zu fünf Sachen
// auf den Teller (je Mahlzeit, Wochentag und Themenabend andere) → am Tisch hinsetzen und essen: erst dann wirkt, was drauf lag.
// Getränke gibt es an der Getränkestation (sofort) und am Tisch (ein Kellner bringt sie).
import { wirke, gilt, sammle, WT } from '../kern.js';
import { po, trank, ausschank, service, ALARM, HOSE, TROCKEN } from './bau.js';
import { GERICHT, TELLER_MAX, st } from './stand.js';

const FRUEH = ['07:00', '11:30'], MITTAG = ['13:00', '15:00'], ABEND = ['18:30', '21:30'], WARM = [MITTAG, ABEND];
const ANSTURM = [['07:00', '07:30'], ['18:30', '19:00']]; // die erste halbe Stunde: wer nicht angestanden hat, fällt auf
const F = { wenn: { zeit: FRUEH } }, M = { wenn: { zeit: MITTAG } }, A = { wenn: { zeit: ABEND } }, W = { wenn: { zeit: WARM } };
const am = tag => ({ wenn: { tag, zeit: ABEND } });

// ---------- Teller: drauflegen, am Tisch essen ----------
function aufTeller(k, p) {
  const t = st(k).teller;
  if (!k.s.tasche['gastro-teller']) { k.meld.push({ art: 'text', text: 'Erst einen Teller holen.' }); return; }
  if (t.length >= TELLER_MAX) { k.meld.push({ art: 'text', text: 'Der Teller ist voll. Höher stapelt nur Hildegard.' }); return; }
  t.push(p.id); k.meld.push({ art: 'text', text: `${p.name}: auf dem Teller (${t.length} von ${TELLER_MAX}).` });
}
// Posten vom Buffet: bestellen legt ihn auf den Teller, isst ist die Wirkung beim Essen (und erst dann steht er in der Sammlung). Mit Bedingung (Mahlzeit, Wochentag) steht er nur dann auf der Karte.
function bf(id, name, text, isst, x = {}) { const p = po(id, name, text, null, { isst, ohneEintrag: true, ...(x.wenn && { versteckt: true }), ...x }); p.wirkung = k => aufTeller(k, p); p.sagt = `${name}: liegt auf dem Teller. Oder daneben.`; GERICHT.set(p.id, p); return p; }
function verzehre(k) {
  const s = st(k), namen = [];
  for (const id of s.teller) { const p = GERICHT.get(id); if (p) { wirke(p.isst, k); sammle(k.s, 'gastro-speisen', id, k); namen.push(p.name); } }
  s.teller = [];
  if (namen.length) k.meld.push({ art: 'text', text: `Gegessen: ${namen.join(', ')}.` });
}
const essen = (ort, stempel) => ({ form: 'dauer', name: 'Essen', text: 'Hinsetzen. Essen. Zwischendurch atmen.', ort, platz: 'sitz', min: 25, sek: 6, wirkt: { erholung: 10 },
  wenn: k => st(k).teller.length > 0, sperre: 'Der Teller ist leer. Erst zu den Stationen.', fertig: 'Aufgegessen. Der Teller wird abgeräumt, bevor du die Gabel hinlegst.',
  ende: [{ wirkung: verzehre }, { wirkung: { nimm: 'gastro-teller', zaehle: 'gastro-mahl' } }, ...stempel,
    { wenn: { zeit: FRUEH }, wirkung: { zustand: { 'gastro-grundlage': 240 } } },
    { wenn: { wert: { satt: 96 } }, wirkung: { zustand: { 'gastro-fresskoma': 90 } } },
    { wenn: { heute: { 'gastro-mahl': 3 } }, wirkung: { zustand: { 'gastro-fresskoma': 120 }, tagebuch: 'Der dritte Teller des Tages. Niemand hat gefragt, warum.' } }] });
const tischRede = (essenId, trinken) => [
  { wenn: { hat: 'gastro-teller' }, sagt: k => { const t = st(k).teller.map(id => GERICHT.get(id)?.name).filter(Boolean); return t.length ? `Ein freier Tisch. Auf dem Teller: ${t.join(', ')}.` : 'Ein freier Tisch. Dein Teller ist noch leer. Die Stationen warten.'; },
    wahl: [{ text: 'Hinsetzen und essen', wenn: k => st(k).teller.length > 0, zeige: 'immer', sperre: 'Mit leerem Teller isst es sich schlecht.', tun: { aktivitaet: essenId } }, { text: 'Etwas zu trinken bestellen', tun: { karte: trinken } }, { text: 'Erst noch etwas holen' }] },
  { sagt: ['Ein freier Tisch. Fehlt nur der Teller.', 'Frisch eingedeckt. Die Serviette ist ein Fächer.', 'Vier Stühle, ein Salzstreuer, kein Pfeffer.'], wahl: [{ text: 'Etwas zu trinken bestellen', tun: { karte: trinken } }, { text: 'Weitergehen' }] }];
const tische = (id, ort, essenId, trinken, x = {}) => ({ id, ort, platz: 'tisch', jede: true, klein: true, name: 'Tisch', zeichen: 'teller', ohneMerk: true, ...x, rede: tischRede(essenId, trinken) });
const tellerStapel = (id, ort) => ({ id, ort, platz: 'buffet', was: 'plates', jede: true, klein: true, name: 'Teller', zeichen: 'teller', wenn: { nicht: { hat: 'gastro-teller' } },
  tun: { wirkung: { gib: { 'gastro-teller': 1 }, trage: 'gastro-teller' }, sagt: 'Ein Teller. Warm, frisch aus der Maschine. Jetzt zu den Stationen.' } });
// Station: an jeder Stelle dieser Sorte ein Punkt; mit Teller in der Hand zeigen sich die Stationen fürs Essen
const station = (raum, haus, id, was, name, text, posten, x = {}) => ausschank(id, { name: `${haus} · ${name}`, text, ai: true, warte: x.warte ?? 0, art: 'buffet', sammlung: 'gastro-speisen', ...(x.warte && { ruf: 'personal', warteText: 'Der Koch nickt. Es zischt.' }) },
  posten.map(trank), [{ ort: raum, platz: 'buffet', was, jede: true, sitz: null, name, zeichen: x.zeichen || 'teller', ...(!x.ohneTeller && { wenn: { hat: 'gastro-teller' } }) }]);

// ---------- La Sal ----------
const LS = 'La Sal';
const laSal = [
  station('la-sal', LS, 'ls-warm', 'chafing', 'Warmes', 'Sechs Wärmebehälter. Unter jedem Deckel dasselbe Geräusch.', [
    bf('ruehrei', 'Rührei', 'Liegt seit sechs. Hildegard hatte die erste Kelle.', { satt: 18, laune: 2 }, { ...F, g: 'e-fruehstueck' }),
    bf('speck', 'Speck', 'Knusprig war er um sieben.', { satt: 12, laune: 4, 'gastro-saeure': 6, zustand: { 'gastro-durst': 40 } }, { ...F, g: 'e-fruehstueck' }),
    bf('bohnen', 'Bohnen in Tomatensoße', 'Die Engländer nehmen drei Kellen. Morgens.', { satt: 16, 'gastro-mut': 4 }, { ...F, g: 'e-suppe' }),
    bf('wuerstchen', 'Würstchen', 'Klein, blass, zahlreich.', { satt: 14, laune: 1 }, { ...F, g: 'e-fruehstueck' }),
    bf('paella-ls', 'Paella aus der Riesenpfanne', 'Unten ist das Beste. Unten kommt keiner hin.', { satt: 24, laune: 5 }, { ...M, g: 'e-paella' }),
    bf('pommes', 'Pommes', 'Die Schlange hier ist länger als die am Eingang.', { satt: 15, laune: 6, zustand: { 'gastro-durst': 50 } }, { ...M, g: 'e-teller' }),
    bf('haehnchen', 'Hähnchenschenkel', 'Einer für jeden. Die Engländer zählen anders.', { satt: 20, erholung: 2 }, { ...M, g: 'e-steak' }),
    bf('schmorbraten', 'Schmorbraten', 'Zerfällt beim Ansehen.', { satt: 26, erholung: 4, laune: 3 }, { ...A, g: 'e-steak' }),
    bf('fisch-ls', 'Fisch in Zitronensoße', 'Welcher Fisch, steht nicht dran. Er war aber einer.', { satt: 19, 'gastro-saeure': 5, erholung: 3 }, { ...A, g: 'e-fisch' }),
    bf('gemuesereis', 'Gemüsereis', 'Der Reis ist da, damit der Teller voll aussieht.', { satt: 13 }, { ...W, g: 'e-paella' }),
  ]),
  station('la-sal', LS, 'ls-kalt', 'food', 'Kaltes', 'Platten unter Glas. Die Zange liegt immer auf der falschen Seite.', [
    bf('aufschnitt', 'Aufschnitt', 'Drei Sorten Rosa.', { satt: 10, laune: 1 }, { ...F, g: 'e-tapas' }),
    bf('kaese', 'Käseplatte', 'Sechs Sorten. Fünf davon gelb.', { satt: 11, erholung: 1 }, { ...F, g: 'e-tapas' }),
    bf('lachs', 'Räucherlachs', 'Liegt ganz hinten. Mit Absicht.', { satt: 9, laune: 6 }, { ...F, g: 'e-fisch' }),
    bf('antipasti', 'Antipasti', 'In Öl. Das Öl gehört dazu, sagt der Koch.', { satt: 8, laune: 3, 'gastro-saeure': 4 }, { ...W, g: 'e-tapas' }),
    bf('tortilla', 'Tortilla', 'Kartoffel, Ei, Geduld.', { satt: 17, laune: 2 }, { ...W, g: 'e-tapas' }),
    bf('schinken', 'Schinken vom Bein', 'Ein Mann schneidet. Seit 1998. Dieselbe Keule, sagt Micha.', { satt: 7, laune: 8, zustand: { 'gastro-durst': 45 } }, { ...W, g: 'e-tapas' }),
  ]),
  station('la-sal', LS, 'ls-salat', 'salad', 'Salat', 'Zwölf Schüsseln. In elf ist etwas mit Mais.', [
    bf('salat', 'Grüner Salat', 'Für das Gewissen.', { satt: 5, erholung: 3 }, { g: 'e-salat' }),
    bf('tomate', 'Tomate mit Zwiebel', 'Die Tomate schmeckt nach Tomate. Das fällt auf.', { satt: 4, erholung: 2, laune: 1 }, { g: 'e-salat' }),
    bf('gazpacho', 'Gazpacho', 'Kalte Suppe. Absicht.', { satt: 6, erholung: 2, zustand: { 'gastro-kuehl': 40 } }, { ...W, g: 'e-suppe' }),
    bf('aioli', 'Aioli mit Brot', 'Danach kennt dich jeder. Am Atem.', { satt: 9, laune: 4, zustand: { 'gastro-knoblauch': 180 } }, { ...W, g: 'e-brot' }),
  ]),
  station('la-sal', LS, 'ls-pizza', 'pizza', 'Pizzaofen', 'Der Ofen glüht. Der Pizzabäcker nicht.', [
    bf('kaltepizza', 'Pizza von gestern', 'Kalt. Frühstück für Entschlossene.', { satt: 14, kater: -8, laune: 2 }, { ...F, g: 'e-pizza' }),
    bf('margherita', 'Pizza Margherita', 'Die erste vom Blech. Sie warten schon zu sechst.', { satt: 18, laune: 4 }, { ...W, g: 'e-pizza' }),
    bf('hawaii', 'Pizza mit Ananas', 'Micha findet das normal.', { satt: 17, 'gastro-zucker': 8, laune: 1 }, { ...W, g: 'e-pizza' }),
    bf('pizzaecke', 'Pizza vom Blech, Eckstück', 'Die Ecke hat den meisten Rand. Kenner nehmen die Ecke.', { satt: 21, 'gastro-saeure': 7 }, { ...W, g: 'e-pizza' }),
  ], { warte: 1.2 }),
  station('la-sal', LS, 'ls-grill', 'grill', 'Grill und Eierstation', 'Morgens Eier, abends jeden Tag etwas anderes. Der Koch wendet alles genau einmal.', [
    bf('omelett', 'Omelett vom Koch', 'Er fragt, du nickst. Was drin ist, erfährst du am Tisch.', { satt: 20, laune: 5, erholung: 2 }, { ...F, g: 'e-fruehstueck' }),
    bf('spiegelei', 'Spiegelei', 'Das Gelbe schaut dich an. Du schaust zurück.', { satt: 12, kater: -6 }, { ...F, g: 'e-fruehstueck' }),
    bf('grillwurst', 'Bratwurst vom Grill', 'Für die Deutschen. Die Deutschen wissen das.', { satt: 19, laune: 3, 'gastro-saeure': 6 }, { ...M, g: 'e-steak' }),
    bf('dorade', 'Montag: Dorade vom Grill', 'Ganz. Mit Kopf. Der Kopf bleibt übrig.', { satt: 22, erholung: 6 }, { ...am('mo'), g: 'e-fisch' }),
    bf('spiesse', 'Dienstag: Hähnchenspieße', 'Das Rote daran ist Paprika. Teilweise.', { satt: 23, laune: 4, 'gastro-schaerfe': 12 }, { ...am('di'), g: 'e-steak' }),
    bf('rippchen', 'Mittwoch: Rippchen', 'Mit den Händen. Die Serviette verliert.', { satt: 27, laune: 6, 'gastro-saeure': 10 }, { ...am('mi'), g: 'e-steak' }),
    bf('burger-ls', 'Donnerstag: Burger', 'Höher als breit. Kieferübung.', { satt: 25, laune: 7, zustand: { 'gastro-durst': 60 } }, { ...am('do'), g: 'e-burger' }),
    bf('steak-ls', 'Freitag: Steak', 'Medium gibt es nicht. Es gibt: durch.', { satt: 28, erholung: 5, 'gastro-mut': 6 }, { ...am('fr'), g: 'e-steak' }),
    bf('spanferkel', 'Samstag: Spanferkel', 'Es schaut dich an. Du schaust weg.', { satt: 30, laune: 5, 'gastro-saeure': 12 }, { ...am('sa'), g: 'e-steak' }),
    bf('lamm', 'Sonntag: Lammkeule', 'Hildegard sagt, ihre ist besser. Sie nimmt zweimal.', { satt: 26, erholung: 7, laune: 2 }, { ...am('so'), g: 'e-steak' }),
  ], { warte: 1.5 }),
  station('la-sal', LS, 'ls-obst', 'fruit', 'Obst', 'Geschnitten, gestapelt, geschnitzt.', [
    bf('melone', 'Melone', 'Kalt und ehrlich.', { satt: 5, laune: 2, zustand: { 'gastro-vitamin': 60 } }, { g: 'e-obst' }),
    bf('ananas', 'Ananas', 'Danach schmeckt alles nach Ananas.', { satt: 4, 'gastro-saeure': 8, 'gastro-zucker': 6, zustand: { 'gastro-vitamin': 45 } }, { g: 'e-obst' }),
    bf('obstsalat', 'Obstsalat', 'Aus der Dose. Mit einer echten Traube.', { satt: 6, 'gastro-zucker': 12 }, { g: 'e-obst' }),
    bf('dekomelone', 'Die Deko-Melone', 'Geschnitzt wie ein Schwan. Du isst den Flügel.', { satt: 3, laune: 9, ruf: { personal: -1 } }, { g: 'e-obst' }),
  ]),
  station('la-sal', LS, 'ls-brot', 'bread', 'Brotkorb', 'Der Korb ist immer voll. Niemand hat je gesehen, wer nachlegt.', [
    bf('broetchen-ls', 'Brötchen', 'Außen hart, innen Luft.', { satt: 10 }, { g: 'e-brot' }),
    bf('croissant', 'Croissant', 'Krümelt bis ins Zimmer.', { satt: 8, laune: 4, 'gastro-zucker': 5 }, { ...F, g: 'e-brot' }),
    bf('toast', 'Toast aus dem Durchlauftoaster', 'Zwei Runden: weiß. Drei Runden: schwarz.', { satt: 7, laune: -1 }, { ...F, g: 'e-brot' }),
    bf('knobibrot', 'Knoblauchbrot', 'Warm. Wirkt nach bis morgen.', { satt: 11, laune: 3, zustand: { 'gastro-knoblauch': 150 } }, { ...A, g: 'e-brot' }),
    po('hamster', 'Brötchen für später', 'In die Serviette. Hildegard macht das seit 1974.', { gib: { 'liegen-broetchen': 1 }, laune: 2, zaehle: 'gastro-hamster' }, { g: 'e-brot', ohneEintrag: true, wenn: { heute: { 'gastro-hamster': { bis: 2 } } }, sperre: 'Drei sind genug. Der Kellner zählt mit.' }),
  ]),
  station('la-sal', LS, 'ls-kuchen', 'cake', 'Kuchen und Eis', 'Alles sieht aus wie Schokolade. Manches ist es.', [
    bf('blechkuchen', 'Blechkuchen', 'Quadratisch. Die Sorte heißt: gelb.', { satt: 9, 'gastro-zucker': 18, laune: 4 }, { g: 'e-dessert' }),
    bf('flan', 'Flan', 'Wackelt. Wie du nach dem dritten.', { satt: 7, 'gastro-zucker': 14, laune: 3 }, { g: 'e-dessert' }),
    bf('softeis', 'Softeis aus der Maschine', 'Die Kinder stehen an. Du auch.', { satt: 5, 'gastro-zucker': 20, laune: 6, zustand: { 'gastro-kuehl': 30 } }, { ...W, g: 'e-eis' }),
    bf('toertchen', 'Mini-Törtchen, sechs Stück', 'Sie sind klein. Also zählen sie nicht.', { satt: 10, 'gastro-zucker': 26, laune: 7 }, { ...A, g: 'e-dessert' }),
    bf('schokobrunnen', 'Schokobrunnen', 'Nur am Themenabend. Unten steht ein Kind und hält den Kopf drunter.', { satt: 8, 'gastro-zucker': 34, laune: 10 }, { wenn: { thema: true, zeit: ABEND }, g: 'e-dessert' }),
  ]),
  station('la-sal', LS, 'ls-saft', ['juice', 'glasses'], 'Säfte', 'Vier Hähne, vier Farben. Schmecken tun sie nach zwei.', [
    po('osaft', 'Orangensaft', 'Aus der Maschine. Die Orange stand Modell.', { 'gastro-zucker': 14, kater: -5, zustand: { 'gastro-vitamin': 60 } }, { g: 'g-long' }),
    po('multi', 'Multivitaminsaft', 'Zwölf Früchte. Welche, weiß der Kanister.', { 'gastro-zucker': 18, erholung: 2, zustand: { 'gastro-vitamin': 90 } }, { g: 'g-long' }),
    po('sekt-ls', 'Frühstückssekt', 'Steht neben dem Saft. Niemand hat ihn hingestellt.', { pegel: 10, laune: 6, 'gastro-saeure': 5 }, { ...F, versteckt: true, g: 'g-sekt' }),
    po('wasser-ls', 'Wasser mit Gurke', 'Die Gurke ist von gestern. Das Wasser nicht.', { kater: -9, erholung: 1, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
  ], { ohneTeller: true, zeichen: 'glas' }),
  station('la-sal', LS, 'ls-kaffee', 'coffee', 'Kaffeemaschine', 'Ein Knopf für alles. Das Ergebnis ist Verhandlungssache.', [
    po('kaffee', 'Filterkaffee', 'Hilft gegen gestern.', { kater: -14, 'gastro-koffein': 22, erholung: 2 }, { g: 'g-tasse' }),
    po('espresso-ls', 'Espresso aus dem Automaten', 'Braun, heiß, schnell.', { 'gastro-koffein': 30, kater: -8, 'gastro-saeure': 6 }, { g: 'g-tasse' }),
    po('butterkaffee', 'Kaffee mit Butter', 'Stefan schwört drauf. Stefan schwört auf vieles.', { 'gastro-koffein': 26, satt: 10, erholung: 4, zustand: { 'gastro-aufgepumpt': 60 } }, { g: 'g-tasse' }),
    po('kakao', 'Kakao', 'Für Kinder. Und für dich.', { 'gastro-zucker': 16, laune: 5, satt: 4 }, { g: 'g-tasse' }),
    po('kamille', 'Kamillentee', 'Hildegard nickt.', { erholung: 5, 'gastro-saeure': -12, kater: -4 }, { g: 'g-tasse' }),
  ], { ohneTeller: true, zeichen: 'glas' }),
  ausschank('ls-tisch', { name: 'La Sal · am Tisch', text: 'Getränke bringt der Kellner. Essen holst du selbst.', ai: true, warte: 2, ruf: 'personal', art: 'tisch', sammlung: 'gastro-speisen', bringt: ['kellner'], warteText: 'Der Kellner hat genickt. Das war die Bestellung.' }, [
    po('hauswein-rot', 'Hauswein, rot', 'Kommt in der Karaffe. Die Karaffe kommt schnell.', { pegel: 16, laune: 4, zustand: { 'gastro-weinselig': 60 } }, { ...W, versteckt: true, g: 'g-wein' }),
    po('hauswein-weiss', 'Hauswein, weiß', 'Kalt. Das ist seine Stärke.', { pegel: 15, erholung: 3, 'gastro-saeure': 6 }, { ...W, versteckt: true, g: 'g-wein' }),
    po('sangria-ls', 'Sangria im Krug', 'Mit Obst. Das Obst hat am meisten getrunken.', { pegel: 18, 'gastro-zucker': 16, laune: 6 }, { ...W, versteckt: true, g: 'g-eimer' }),
    po('bier-ls', 'Bier vom Fass', 'Klein. Dafür oft.', { pegel: 13, laune: 3, satt: 3 }, { g: 'g-bier' }),
    po('tafelwasser', 'Tafelwasser', 'Die Flasche bleibt auf dem Tisch. Das ist hier Luxus.', { kater: -8, laune: 1, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
  ].map(trank), [{ ort: 'la-sal', ohnePunkt: true, sitz: 'sitz' }, { k: 'terrasse', ort: 'la-sal-terrasse', ohnePunkt: true, sitz: 'sitz' }]),
];
const stempelLaSal = [
  { wenn: { zeit: FRUEH }, wirkung: { sammle: { 'gastro-buffet': 'gastro-pass-la-sal-frueh' } } }, { wenn: { zeit: MITTAG }, wirkung: { sammle: { 'gastro-buffet': 'gastro-pass-la-sal-mittag' } } },
  { wenn: { zeit: ABEND }, wirkung: { sammle: { 'gastro-buffet': 'gastro-pass-la-sal-abend' } } }, { wenn: { zeit: ABEND, thema: true }, wirkung: { sammle: { 'gastro-buffet': 'gastro-pass-la-sal-thema' } } }];
const GRILL = { mo: 'Dorade', di: 'Hähnchenspieße', mi: 'Rippchen', do: 'Burger', fr: 'Steak', sa: 'Spanferkel', so: 'Lammkeule' };

// ---------- Sa Prunera: die ruhige Schwester, mit Show-Cooking-Insel statt Schlange ----------
const SP = 'Sa Prunera';
const saPrunera = [
  station('sa-prunera', SP, 'sp-insel', ['chafing', 'food'], 'Show-Cooking-Insel', 'Der Koch steht in der Mitte und kocht im Kreis. Applaus ist erlaubt.', [
    bf('tortilla-sp', 'Tortilla, frisch gewendet', 'Er wirft sie hoch. Sie kommt wieder.', { satt: 19, laune: 4, erholung: 1 }, { ...F, g: 'e-tapas' }),
    bf('crepe', 'Crêpe mit Zucker', 'Dünn wie die Ausrede von gestern.', { satt: 9, 'gastro-zucker': 22, laune: 6 }, { ...F, g: 'e-dessert' }),
    bf('pfannkuchen', 'Pfannkuchen-Turm', 'Vier hoch. Der Koch zählt mit.', { satt: 16, 'gastro-zucker': 15, laune: 3 }, { ...F, g: 'e-dessert' }),
    bf('wok', 'Wok nach Ansage', 'Du zeigst auf Gemüse. Er nimmt anderes.', { satt: 21, 'gastro-schaerfe': 18, laune: 3 }, { ...A, g: 'e-paella' }),
    bf('pasta-sp', 'Pasta aus der Pfanne', 'Die Flamme ist höher als der Koch.', { satt: 24, laune: 4, erholung: 2 }, { ...A, g: 'e-pasta' }),
    bf('plancha', 'Fisch von der Plancha', 'Zwei Minuten je Seite. Er schaut nicht auf die Uhr.', { satt: 20, erholung: 6, laune: 1 }, { ...A, g: 'e-fisch' }),
    bf('rind-sp', 'Rind, dünn geschnitten', 'Für jeden drei Scheiben. Wer vier will, muss lächeln.', { satt: 23, 'gastro-mut': 5, erholung: 3 }, { ...A, g: 'e-steak' }),
  ], { warte: 1.5 }),
  station('sa-prunera', SP, 'sp-salat', 'salad', 'Salat', 'Kleiner als drüben. Dafür ohne Mais.', [
    bf('salatbau', 'Salat zum Selberbauen', 'Du baust. Es wird ein Berg.', { satt: 6, erholung: 4 }, { g: 'e-salat' }),
    bf('oliven', 'Oliven', 'Mit Stein. Der Stein ist die Herausforderung.', { satt: 3, laune: 3, zustand: { 'gastro-durst': 30 } }, { g: 'e-tapas' }),
    bf('hummus', 'Hummus', 'Cremig. Der Knoblauch meldet sich später.', { satt: 8, erholung: 2, zustand: { 'gastro-knoblauch': 90 } }, { ...A, g: 'e-suppe' }),
  ]),
  station('sa-prunera', SP, 'sp-obst', 'fruit', 'Obst', 'Vom Pflaumenbaum im Hof ist nichts dabei. Der ist Deko.', [
    bf('feigen', 'Feigen', 'Von nebenan. Sagt das Schild.', { satt: 4, 'gastro-zucker': 9, laune: 3, zustand: { 'gastro-vitamin': 50 } }, { g: 'e-obst' }),
    bf('wassermelone', 'Wassermelone', 'Mehr Wasser als Melone. Bei der Hitze richtig.', { satt: 3, laune: 2, zustand: { 'gastro-kuehl': 25, 'gastro-vitamin': 30 } }, { g: 'e-obst' }),
  ]),
  station('sa-prunera', SP, 'sp-kuchen', 'cake', 'Süßes', 'Hier knackt, tropft und staubt alles.', [
    bf('mandelkuchen', 'Mandelkuchen', 'Trocken. Soll so.', { satt: 8, 'gastro-zucker': 17, erholung: 2 }, { g: 'e-dessert' }),
    bf('churros', 'Churros mit Schokolade', 'Fett, Zucker, Glück. In der Reihenfolge.', { satt: 11, 'gastro-zucker': 24, laune: 8, 'gastro-saeure': 5 }, { ...F, g: 'e-dessert' }),
    bf('crema', 'Crema Catalana', 'Der Zucker oben knackt. Das ist der ganze Sinn.', { satt: 6, 'gastro-zucker': 19, laune: 5 }, { ...A, g: 'e-dessert' }),
  ]),
  station('sa-prunera', SP, 'sp-brot', 'bread', 'Brot', 'Dunkles gibt es nicht. Frag nicht.', [
    bf('landbrot', 'Landbrot mit Tomate', 'Brot, Tomate, Öl. Mehr braucht es nicht, sagt der Kellner.', { satt: 12, laune: 3, erholung: 1 }, { g: 'e-brot' }),
    bf('ensaimada', 'Ensaimada', 'Schnecke aus Teig. Puderzucker bis zum Ellenbogen.', { satt: 9, 'gastro-zucker': 13, laune: 5 }, { ...F, g: 'e-brot' }),
  ]),
  station('sa-prunera', SP, 'sp-saft', ['juice', 'glasses'], 'Säfte', 'Karaffen statt Hähne. Man gönnt sich was.', [
    po('zitronenlimo', 'Zitronenlimo, hausgemacht', 'Sauer. Dann süß. Dann wieder sauer.', { 'gastro-zucker': 10, 'gastro-saeure': 9, laune: 3, zustand: { 'gastro-kuehl': 30 } }, { g: 'g-long' }),
    po('karotte', 'Karotte-Orange', 'Macht angeblich braun. Macht vor allem orange.', { kater: -7, sonne: -3, zustand: { 'gastro-vitamin': 120 } }, { g: 'g-long' }),
    po('wasser-sp', 'Wasser aus der Karaffe', 'Mit Minze. Die Minze schwimmt oben und stört.', { kater: -7, erholung: 2, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
  ], { ohneTeller: true, zeichen: 'glas' }),
  station('sa-prunera', SP, 'sp-kaffee', 'coffee', 'Kaffee', 'Eine echte Maschine. Mit einem echten Menschen davor.', [
    po('cortado', 'Cortado', 'Klein, stark, mit einem Schluck Milch als Entschuldigung.', { 'gastro-koffein': 24, laune: 3, kater: -6 }, { g: 'g-tasse' }),
    po('milchkaffee', 'Milchkaffee in der Schale', 'Die Schale hat keinen Henkel. Das ist Absicht und trotzdem falsch.', { 'gastro-koffein': 18, satt: 5, erholung: 3 }, { g: 'g-tasse' }),
    po('carajillo', 'Carajillo', 'Kaffee mit Schuss. Zum Frühstück. Hier normal.', { 'gastro-koffein': 20, pegel: 12, 'gastro-mut': 8 }, { g: 'g-tasse' }),
  ], { ohneTeller: true, zeichen: 'glas' }),
  ausschank('sp-tisch', { name: 'Sa Prunera · am Tisch', text: 'Der Kellner kommt von selbst. Das ist hier der Unterschied.', ai: true, warte: 1.5, ruf: 'personal', art: 'tisch', sammlung: 'gastro-speisen', bringt: ['kellner'] }, [
    po('cava-sp', 'Cava', 'Perlt. Du auch, nach dem zweiten.', { pegel: 14, laune: 7, zustand: { 'gastro-redselig': 40 } }, { ...A, versteckt: true, g: 'g-sekt' }),
    po('rosado', 'Rosado', 'Rosa im Glas, rosa im Blick.', { pegel: 15, laune: 5, zustand: { 'gastro-rosabrille': 50 } }, { ...A, versteckt: true, g: 'g-wein' }),
    po('clara', 'Clara', 'Bier mit Limo. Ein Kompromiss, der schmeckt.', { pegel: 8, 'gastro-zucker': 7, laune: 3 }, { g: 'g-bier' }),
    po('sprudel-sp', 'Wasser mit Sprudel', 'Beruhigt, was die Churros angerichtet haben.', { kater: -8, 'gastro-saeure': -6, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
  ].map(trank), [{ ort: 'sa-prunera', ohnePunkt: true, sitz: 'sitz' }]),
];

const koch = (id, name, ort, n, zeiten, sagt) => ({ id: `gastro-${id}`, name, n, tags: ['personal', 'koch'], look: { hemd: '#FFFFFF', hose: '#28282F', hut: 'kappe' },
  tag: [{ von: '05:30', weg: true }, ...zeiten.flatMap(([a, b]) => [{ von: a, ort, platz: 'personal', tut: 'kocht' }, { von: b, weg: true }])], rede: [{ sagt }] });

export default {
  schlangen: { 'gastro-la-sal': { kopf: { ort: 'haus-personal', platz: 'tuer', was: 'la-sal' }, ort: 'la-sal-terrasse', ab: [['07:00', '10:30'], MITTAG, ABEND], takt: 2, richtung: [0, 1] } },
  orte: {
    // Öffnungszeiten des La Sal stehen als Zugangsregel (nicht als offen): Das Probe-Paket der gemeinsamen Tests setzt offen für la-sal selbst.
    'la-sal': { zugang: [{ wenn: { eins: [{ zeit: [['07:00', '10:30'], MITTAG, ABEND] }, { tag: 'so', zeit: ['10:30', '11:30'] }] }, sonst: 'La Sal hat zu. Frühstück ab sieben, mittags ab eins, abends ab halb sieben. Sonntags Frühstück bis halb zwölf.' },
      TROCKEN(), HOSE('Abends nur mit langer Hose.'), ALARM], klang: [{ wenn: { zeit: FRUEH }, rauschen: { laut: 0.55, tief: 2600, hoch: 300 } }, { rauschen: { laut: 0.7, tief: 1900, hoch: 200 }, musik: { bpm: 84, noten: [64, 0, 67, 0, 71, 0, 67, 0], form: 'sine', laut: 0.12 } }] },
    'la-sal-terrasse': { klang: [{ wenn: { zeit: [['05:30', '07:00']] }, rauschen: { laut: 0.2, tief: 900 } }, { rauschen: { laut: 0.35, tief: 1600, welle: 0.25 } }] }, // ohne offen: Die Schlange steht hier schon um Viertel vor sechs
    'la-sal.kochstationen': { klang: [{ rauschen: { laut: 0.8, tief: 5200, hoch: 900 } }] },
    'sa-prunera': { offen: { mi: [['07:30', '10:30']], sonst: [['07:30', '10:30'], ABEND] }, zu: 'Sa Prunera hat zu. Frühstück ab halb acht, abends ab halb sieben. Mittwochabend ist Ruhetag.',
      zugang: [TROCKEN('gastro-kellner-prunera'), HOSE('Sa Prunera: abends nur mit langer Hose.', 'gastro-kellner-prunera'), ALARM], klang: [{ rauschen: { laut: 0.4, tief: 2200, hoch: 250 }, musik: { bpm: 72, noten: [57, 60, 64, 0, 62, 65, 69, 0], form: 'triangle', laut: 0.14 } }] },
  },
  punkte: [
    { id: 'gastro-schlange', karte: 'out', at: [56, 49], name: 'Schlange vor dem La Sal', zeichen: 'teller', wenn: { zeit: [['05:30', '10:30'], ['12:30', '15:00'], ['18:00', '21:30']] }, tun: { aktivitaet: 'gastro-anstehen' } },
    tellerStapel('gastro-ls-teller', 'la-sal'), tische('gastro-ls-tische', 'la-sal', 'gastro-essen-la-sal', 'gastro-ls-tisch'),
    tische('gastro-ls-terrasse', 'la-sal-terrasse', 'gastro-essen-terrasse', 'gastro-ls-tisch-terrasse', { wenn: { nicht: { wetter: ['regen', 'flut'] }, zeit: [['07:00', '11:30'], MITTAG, ABEND] } }),
    tellerStapel('gastro-sp-teller', 'sa-prunera'), tische('gastro-sp-tische', 'sa-prunera', 'gastro-essen-sa-prunera', 'gastro-sp-tisch'),
    { id: 'gastro-ls-brotwagen', ort: 'la-sal.kuechennische', platz: 'geraet', was: 'brotwagen', name: 'Brotwagen', zeichen: 'hand', klein: true,
      rede: [{ sagt: 'Der Brotwagen der Küche. Vierzig Brötchen, abgezählt. Ein Zettel: „Nicht für Gäste. Auch nicht für Mütter.“', wahl: [{ text: 'Eins nehmen', chance: { basis: 0.45, zustand: { 'gastro-mutig': 0.2, betrunken: -0.2 }, ruf: { personal: 0.02 } },
        gut: { sagt: 'Keiner hat es gesehen. Es ist noch warm.', wirkung: { satt: 9, laune: 4, gib: { 'liegen-broetchen': 1 } } }, schlecht: { sagt: 'Die Küchentür geht auf. Jemand zählt. Neununddreißig.', wirkung: { ruf: { personal: -2 }, zustand: { 'gastro-gemerkt': 90 } } } }, { text: 'Finger weg' }] }] },
    { id: 'gastro-sp-saeule', ort: 'sa-prunera.tische-ost', platz: 'geraet', was: 'infosaeule', name: 'Infosäule', zeichen: 'frage', klein: true, tun: { album: 'gastro-buffet' } },
  ],
  aktivitaeten: {
    'gastro-anstehen': { form: 'anstehen', name: 'Anstehen vor dem La Sal', text: 'Hinten anstellen. Vorn steht, wer um Viertel vor sechs da war.', ort: 'la-sal-terrasse', schlange: 'gastro-la-sal', min: 2, ruf: 'personal',
      dran: { wirkung: { einmal: 'gastro-dran', zustand: { 'gastro-frisch': 60 }, laune: 3, tagebuch: 'Vor dem La Sal angestanden. Und drangekommen.', versetze: { ort: 'la-sal.tische-fenster', platz: 'tuer' } }, sagt: 'Du bist dran. Guten Appetit.' },
      vor: { plaetze: 3, chance: { basis: 0.25, zustand: { 'gastro-mutig': 0.2, betrunken: -0.1, 'gastro-schluckauf': -0.15 }, ruf: { personal: 0.02 } },
        gut: { sagt: 'Drei Plätze weiter vorn. Keiner sagt etwas. Hildegard schaut.', wirkung: { ruf: { familie: -1 }, merkeBei: { 'familie-hildegard': { vorgedraengelt: '+1' } } } },
        schlecht: { sagt: 'Ey! Hinten ist da, wo hinten ist. Zurück ans Ende.', wirkung: { ruf: { personal: -2, englaender: -1 }, laune: -3, zustand: { 'gastro-gemerkt': 120 }, merkeBei: { 'familie-hildegard': { vorgedraengelt: '+1' } } } } } },
    'gastro-essen-la-sal': essen('la-sal', stempelLaSal),
    'gastro-essen-terrasse': { ...essen('la-sal-terrasse', stempelLaSal), text: 'Draußen, mit Blick auf die Salinen. Der Teller wird im Wind schneller kalt.', wirkt: { erholung: 16 } },
    'gastro-essen-sa-prunera': { ...essen('sa-prunera', [{ wirkung: { sammle: { 'gastro-buffet': 'gastro-pass-sa-prunera' } } }]), text: 'Hinsetzen. Es ist ruhiger als drüben. Man hört das eigene Kauen.', wirkt: { erholung: 14 } },
  },
  figuren: [
    { id: 'gastro-ober', name: 'Oberkellner', zeigName: true, tags: ['personal', 'kellner'], look: { hemd: '#FFFFFF', hose: '#28282F', hand: 'klemmbrett' },
      tag: [{ von: '05:30', weg: true }, { von: '06:50', ort: 'la-sal.zugang', tut: 'empfängt' }, { von: '10:45', weg: true }, { von: '12:50', ort: 'la-sal.zugang', tut: 'empfängt' }, { von: '15:10', weg: true }, { von: '18:20', ort: 'la-sal.zugang', tut: 'empfängt' }, { von: '21:40', weg: true }],
      rede: [{ wenn: { zustand: 'gastro-gemerkt' }, sagt: 'Sie kenne ich. Sie waren das an der Schlange. Tisch ganz hinten, bitte.' },
        { wenn: { zeit: ABEND }, sagt: k => `Guten Abend. Am Grill heute: ${GRILL[WT[k.l.wt]]}. Teller links, Besteck am Tisch, Ellenbogen bei sich.` },
        { sagt: ['Guten Morgen. Freie Platzwahl. Die Fensterplätze sind seit sechs vergeben, gedanklich.', 'Teller links. Nachschlag ist erlaubt. Stapeln auch, aber wir sehen es.'] }] },
    koch('koch-ls', 'Koch', 'la-sal.kochstationen', 3, [['06:45', '10:45'], ['12:45', '15:15'], ['18:15', '21:45']], ['Noch eins? Es ist genug da. Es ist immer genug da.', 'Omelett mit allem? Mit allem.', 'Am Grill wird nicht gedrängelt. Am Grill wird gewartet.']),
    koch('koch-sp', 'Koch an der Insel', 'sa-prunera.showcooking', 1, [['07:15', '10:45'], ['18:15', '21:45']], ['Schau zu. Jetzt kommt die Flamme.', 'Wer klatscht, bekommt die größere Portion. Das ist kein Witz.']),
    service('prunera', 'Kellner', ['sa-prunera.tische-nord', 'sa-prunera.tische-ost', 'sa-prunera.fluegel-ost', 'sa-prunera.tische-west'], [['07:20', '10:40'], ['18:20', '21:40']], { hemd: '#FFFFFF',
      nah: [{ wenn: { hat: 'gastro-teller' }, r: 3, sagt: 'Der Tisch am Fenster ist frei.', einmal: 'tag' }], plausch: [['Tisch zwölf will noch Brot.', 'Tisch zwölf will immer noch Brot.']],
      sagt: ['Wasser kommt. Brot kommt. Ich komme.', 'Hier ist es ruhiger als drüben im La Sal. Das sagen alle. Dann bleiben sie.'] }),
    // Gäste, die zu jeder Mahlzeit vor dem La Sal anstehen (morgens sind Hildegard und die Engländer vor ihnen da)
    { id: 'gastro-hungergast', name: 'Hungriger Gast', n: 5, versatz: 14, look: {}, tag: [{ von: '05:30', weg: true }, ...[['06:25', '07:00', '08:40', 'steht fürs Frühstück an'], ['12:38', '13:00', '14:20', 'steht fürs Mittagessen an'], ['18:02', '18:30', '20:10', 'steht fürs Abendessen an']].flatMap(([an, rein, weg, tut]) => [{ von: an, schlange: 'gastro-la-sal', tut }, { von: rein, ort: 'la-sal', platz: 'sitz', tut: 'isst' }, { von: weg, weg: true }])],
      nah: [{ wenn: { zustand: 'gastro-gemerkt' }, r: 3, sagt: 'Der da. Der war das.', einmal: 'tag' }],
      plausch: [['Bewegt sich was?', 'Einer hat das Bein gewechselt.'], { wenn: { ort: 'la-sal' }, zeilen: ['Das ist mein dritter Teller.', 'Das ist mein dritter Teller. Du hast meinen.'] }],
      rede: [{ wenn: { tut: 'steht fürs Frühstück an' }, sagt: ['Um sieben geht die Tür auf. Ich träume seit vier davon.', 'Die Dame ganz vorn war schon da, als die Sonne noch weg war.'] },
        { wenn: { tut: 'steht fürs Mittagessen an' }, sagt: 'Das Frühstück war um halb elf vorbei. Ich habe überlebt.' },
        { wenn: { tut: 'steht fürs Abendessen an' }, sagt: ['Um halb sieben machen sie auf. Wir stehen seit sechs.', 'Am Grill gibt es heute was Besonderes. Deshalb.'] },
        { sagt: ['Der Nachtisch ist da hinten. Ich war schon zweimal.', 'Nehmen Sie das Eckstück. Vertrauen Sie mir.'] }] },
  ],
  wachen: [{ id: 'gastro-tellerwache', tags: ['kellner'], wenn: { traegt: 'gastro-teller', nicht: { ort: ['la-sal', 'la-sal-terrasse', 'sa-prunera'] } }, r: 5, frist: 2, pause: 30, ruft: 'Der Teller bleibt bitte hier!',
    folge: { wirkung: [{ wirkung: k => { st(k).teller = []; } }, { wirkung: { nimm: 'gastro-teller', ruf: { personal: -1 }, laune: -2 } }], sagt: 'Der Kellner nimmt dir den Teller ab. Wortlos. Mit Blick.' } }],
  ansagen: [{ phase: 'fruehstueck', wenn: { ort: 'la-sal-terrasse' }, text: 'Sieben Uhr. Die Tür vom La Sal geht auf. Die Schlange strafft sich.' },
    { phase: 'abendessen', wenn: { ort: ['la-sal-terrasse', 'lobby-palace'] }, text: k => `Halb sieben. La Sal öffnet. Am Grill heute: ${GRILL[WT[k.l.wt]]}.` }],
  // Wer in der ersten halben Stunde hineingeht, ohne angestanden zu haben, hat sich vorgedrängelt (kein Türsteher, aber Folgen)
  onOrt(k, ort) {
    if (ort !== 'la-sal' || !gilt({ zeit: ANSTURM }, k) || k.s.einmal['gastro-dran'] === k.l.tag || (k.s.ruf.personal || 0) >= 10) return;
    wirke({ einmal: 'gastro-dran', ruf: { personal: -2, familie: -1 }, zustand: { 'gastro-gemerkt': 120 }, merkeBei: { 'familie-hildegard': { vorgedraengelt: '+1' } },
      tagebuch: 'An der Schlange vor dem La Sal vorbeigegangen. Alle haben es gesehen.', sagt: 'Du bist an der Schlange vorbei. Der Oberkellner hat es gesehen. Hildegard auch.' }, k);
  },
  teile: [...laSal, ...saPrunera],
};
