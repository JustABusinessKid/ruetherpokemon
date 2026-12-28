// Ibiza-Welt, Paket „gastro“, Punkt 14: die Strandclubs hinter der Düne (Nassau mit Sushi-Bar, Nassau Tanit, Beachouse). Nicht all
// inclusive: Preise in Euro, bezahlt in Sats, und Christian rechnet mit. Alles, was man isst und trinkt, läuft auf einen Zettel (Stand zeche), dazu
// Gedeck und Service; gezahlt wird am Ende auf einmal, auch auf den Liegen vor dem Club. Wer geht, ohne zu zahlen, prellt die ganze Summe und hat
// beim nächsten Besuch den Geschäftsführer am Tisch. Notausgang: abspülen, schichtweise.
import { satsJeEuro, wirke } from '../kern.js';
import { po, wirt, service, mische, ausschank, stempel, ALARM, NUECHTERN } from './bau.js';
import { st, CLUBS } from './stand.js';

export const FAKTOR = 0.025; // Preisniveau fürs Spiel: 14 € kosten rund 525 Sats (Kurs 1.500 Sats je Euro)
export const inSats = (euro, k) => Math.round(euro * satsJeEuro(k) * FAKTOR);
const GEDECK = 6, SERVICE = 0.15, SCHICHT = 60, fmt = n => n.toLocaleString('de-DE'), cent = n => Math.round(n * 100) / 100; // SCHICHT: So viel Euro ist eine Runde Abwasch wert
// Christian ist dabei, wenn er mitreist oder danebensteht
export const christian = k => k.team.includes('christian') || !!k.nahe?.(['familie-christian'], 5); // auch vom Nachbartisch aus
const RECHNET = [
  (s, e) => `${e} Euro. Das sind ${s} Sats. Dafür bekam ich früher eine Krawatte.`,
  (s, e) => `${s} Sats! 2012 hätte man dafür den Club gekriegt.`,
  (s, e) => `Ich rechne kurz: ${s} Sats, plus 70 Prozent bis Weihnachten. Du trinkst gerade ein Fahrrad.`,
  (s, e) => `${e} Euro. Im La Sal gibt es dafür: alles. Seit gestern. ${s} Sats.`,
  (s, e) => `${s} Sats. Ich hab es zweimal gerechnet. Beim zweiten Mal war es teurer.`,
];
const TEUER = [(s, e) => `Christian setzt sich hin. ${e} Euro, ${s} Sats. Er sagt lange nichts. Dann: „Das war mein halbes Halving.“`, (s, e) => `Christian: „${s} Sats.“ Er hat Tränen in den Augen. Es ist nicht das Salz.`];
export function rechnet(k, euro, normal) {
  if (!christian(k)) return normal || 'Bitte sehr. Der Bon ist lang.';
  const s = fmt(inSats(euro, k)), e = fmt(euro), n = k.s.heute.n['gastro-euro'] || 0;
  return `${normal ? `${normal} ` : ''}${euro >= 40 ? TEUER[n % TEUER.length](s, e) : `Christian: „${RECHNET[n % RECHNET.length](s, e)}“`}`;
}
const PREIS = new Map(); // Kennung → [Name, Euro] aller Posten der Clubs
function anschreiben(k, club, id) { // der Posten selbst, dazu Service auf jeden Posten und das Gedeck einmal je offener Rechnung
  const z = (st(k).zeche[club] ||= { posten: {}, extra: GEDECK, ab: 0 });
  z.posten[id] = (z.posten[id] || 0) + 1; z.extra = cent(z.extra + PREIS.get(id)[1] * SERVICE);
  if (z.prell) z.neu = true;
}
const verzehrt = z => Object.entries(z?.posten || {}).reduce((s, [id, n]) => s + n * (PREIS.get(id)?.[1] || 0), 0);
export const offen = (k, club) => { const z = st(k).zeche[club]; return z ? Math.max(0, Math.ceil(cent(verzehrt(z) + z.extra - z.ab))) : 0; };
// Der Zettel als Satz: die letzten Posten, der Aufschlag, die Summe
function liste(k, club) {
  const z = st(k).zeche[club], l = Object.entries(z?.posten || {}).filter(([id]) => PREIS.has(id)).map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${PREIS.get(id)[0]} ${fmt(n * PREIS.get(id)[1])}`), mehr = l.length - 5;
  return `${[...(mehr > 0 ? [`${mehr} Posten von vorhin`] : []), ...l.slice(-5), `Gedeck, Service, Musikbeitrag, Meerblick ${fmt(Math.ceil(z?.extra || 0))}`, ...(z?.ab ? [`schon erledigt −${fmt(Math.floor(z.ab))}`] : [])].join(' · ')}. Macht ${fmt(offen(k, club))} €.`;
}
// Zum Club gehören auch seine Liegen: Wer dort liegt und bestellt, ist nicht gegangen
export const STRAND = { nassau: 'strand-nassau', 'nassau-tanit': 'strand-tanit', beachouse: 'strand-beachouse' };
const da = (k, club) => k.karte === club || k.orte.has(STRAND[club]);
// Posten in Euro: Wirkung, Anschreiben, Schmerz (nur mit Christian); der Text nach dem Servieren rechnet um
const eu = club => (id, name, text, euro, wirkung, x = {}) => { PREIS.set(`gastro-${id}`, [name, euro]); const alk = wirkung.pegel >= 10, { sagt = `${name}. Auf einem sehr großen Tablett.`, ...r } = x;
  return po(id, name, text, [{ wirkung: { ...wirkung, ...(alk && { zaehle: ['gastro-drink', 'gastro-euro'] }), ...(!alk && { zaehle: [].concat(wirkung.zaehle || [], 'gastro-euro') }) } }, { wirkung: k => anschreiben(k, club, `gastro-${id}`) }, { wenn: christian, wirkung: { laune: -2, zustand: { 'gastro-rechenschmerz': euro >= 40 ? 90 : 20 } } }],
    { ...r, euro, sagt: k => `${rechnet(k, euro, sagt)} Auf dem Zettel: ${fmt(offen(k, club))} €.`, ...(alk && { wenn: r.wenn ? { alle: [r.wenn, { ohne: 'voll' }] } : { ohne: 'voll' }, sperre: r.sperre || 'Der Barkeeper schiebt die Karte zurück. Ihr Umsatz ist für heute erreicht.' }) }); };

const N = eu('nassau'), T = eu('nassau-tanit'), B = eu('beachouse');
const nassau = [
  N('leitungswasser', 'Wasser, von einer Insel', 'Von dieser. Mit Etikett.', 9, { kater: -11, laune: -1, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
  N('nassaumule', 'Der Kupferbecher', 'Man bezahlt den Becher mit. Man darf ihn nicht mitnehmen.', 16, { pegel: 24, 'gastro-schaerfe': 12, laune: 5 }, { g: 'g-orange' }),
  N('sonnendeck', 'Sonnendeck für eine Person', 'Passionsfrucht, Vanille, Selbstbewusstsein.', 18, { pegel: 21, laune: 11, sonne: 3, zustand: { 'gastro-goldblick': 45 } }, { g: 'g-gelb' }),
  N('influencerin', 'Nur fürs Foto', 'Rosa Blüte, Trockeneis, Goldstaub. Getrunken wird er selten.', 22, { pegel: 12, laune: 16, effekt: { art: 'blitzt', ms: 250 } }, { g: 'g-rosa', sagt: 'Drei Leute fotografieren dein Glas. Eine davon kennst du nicht.' }),
  N('djwunsch', 'DJ-Wunsch mit Eis', 'Der Drink ist Nebensache. Der Song auch.', 20, { pegel: 23, 'gastro-koffein': 16, zustand: { 'gastro-tanzlaune': 120 }, effekt: { art: 'steigt', was: 'note', n: 6 } }, { g: 'g-lila' }),
  N('liquiditaet', 'Liquidität', 'Klar, kalt und schnell weg.', 15, { pegel: 27, erholung: 4, laune: -3 }, { g: 'g-martini' }),
  N('sundownernassau', 'Der Abendstern', 'Wird serviert, wenn die Sonne hinter der Düne verschwindet.', 19, { pegel: 20, erholung: 14, zustand: { 'gastro-nostalgie': 30 } }, { g: 'g-orange', wenn: { zeit: ['19:00', '21:30'] }, sperre: 'Nur zum Sonnenuntergang, zwischen sieben und halb zehn. Die Sonne macht mit.' }),
  N('mocktail', 'Tugend im Glas', 'Ohne Alkohol. Mit Preis.', 14, { 'gastro-zucker': 11, erholung: 5, zustand: { 'gastro-vitamin': 60 } }, { g: 'g-gruen' }),
];
const FLASCHE = N('grosseflasche', 'Die große Flasche mit Feuerwerk', 'Sechs Liter Schaumwein. Kommt mit Wunderkerzen, vier Kellnern und einer Trompete.', 890, { pegel: 40, laune: 40, zustand: { 'gastro-spendabel': 240 }, flag: { 'gastro-flasche': true }, ruf: { personal: 10, englaender: 5, kraemer: 5 }, tagebuch: 'Die große Flasche im Nassau bestellt. Man wird davon sprechen. Christian nicht.',
  effekt: [{ art: 'steigt', was: 'stern', gruppe: true, n: 16 }, { art: 'jubelt', gruppe: true, r: 14 }, { art: 'blitzt' }, { art: 'ruft', gruppe: true, text: 'DIE GROSSE FLASCHE!' }], ton: 'win' }, { g: 'g-flasche', dauert: 45, ohneEintrag: true, sagt: 'Vier Kellner, eine Trompete, Funken. Der ganze Club steht auf.' });
const nassauEssen = [
  N('ceasarnassau', 'Salat mit Nachnamen', 'Vier Blätter, einer davon mit Anführungszeichen.', 24, { satt: 11, erholung: 5, laune: 2 }, { g: 'e-salat' }),
  N('wagyu', 'Rind mit Massage', 'Es wurde massiert. Du nicht. Obwohl du bezahlst.', 48, { satt: 26, laune: 14, erholung: 8, ...stempel('nassau') }, { g: 'e-steak' }),
  N('seebarsch', 'Seebarsch im Salzmantel', 'Er wird mit einem Hammer geöffnet. Alle schauen.', 38, { satt: 22, erholung: 11, zustand: { 'gastro-meeresbrise': 90 }, ton: 'hit', ...stempel('nassau') }, { g: 'e-fisch' }),
  N('trueffelpommes', 'Pommes mit Titel', 'Dieselben wie im La Sal. Mit Trüffel. Und Titel.', 17, { satt: 16, laune: 9, zustand: { 'gastro-hochnaesig': 40 } }, { g: 'e-teller' }),
  N('schokoerde', 'Schokolade auf Erde', 'Die Erde ist auch Schokolade. Hoffentlich.', 16, { satt: 8, 'gastro-zucker': 25, laune: 9 }, { g: 'e-dessert' }),
];
const sushi = [
  N('nigiri', 'Zwei Nigiri', 'Zwei. Man zählt nach. Es bleiben zwei.', 12, { satt: 7, laune: 5, erholung: 2, ...stempel('sushi') }, { g: 'e-sushi', dauert: 5 }),
  N('drachenrolle', 'Die Drachenrolle', 'Acht Stück, eine Avocado-Schuppe, zwei Fühler aus Karotte.', 21, { satt: 19, laune: 8, 'gastro-schaerfe': 9, ...stempel('sushi') }, { g: 'e-sushi' }),
  N('wasabi', 'Wasabi-Kugel, versehentlich', 'Sah aus wie Avocado.', 5, { 'gastro-schaerfe': 80, kater: -15, laune: -3 }, { g: 'e-dip', dauert: 3, sagt: 'Die Nase ist jetzt auf der anderen Seite.' }),
  N('sashimiboot', 'Das Sashimi-Boot', 'Ein Holzboot voller Fisch. Viktor fragt, ob es schwimmt.', 46, { satt: 28, erholung: 9, laune: 10, zustand: { 'gastro-vitamin': 90 }, ...stempel('sushi') }, { g: 'e-sushi' }),
  N('misosuppe', 'Misosuppe', 'Warm, klar, freundlich. Das Einzige hier unter zehn Euro.', 8, { satt: 6, kater: -13, erholung: 4 }, { g: 'e-suppe' }),
  N('sake', 'Sake, warm', 'Aus dem Schälchen. Man schenkt immer dem anderen ein.', 13, { pegel: 18, erholung: 6, zustand: { 'gastro-zen': 60 } }, { g: 'g-shot' }),
];
const tanit = [
  T('tanitsour', 'Tanit Sauer', 'Benannt nach der Göttin. Sie ist es wirklich.', 15, { pegel: 22, 'gastro-saeure': 22, laune: 7 }, { g: 'g-gelb' }),
  T('barfuss', 'Barfuß im Sand', 'Rum, Ingwer, ein bisschen Strand am Boden.', 16, { pegel: 25, erholung: 6, zustand: { 'gastro-meeresbrise': 50 } }, { g: 'g-tumbler' }),
  T('frozentanit', 'Gefrorene Welle', 'Blau mit weißem Kamm. Bricht über einem zusammen.', 17, { pegel: 20, sonne: -9, nass: 12, zustand: { 'gastro-hirnfrost': 6, 'gastro-blaustich': 20 } }, { g: 'g-slush' }),
  T('trommler', 'Der Trommler', 'Sonntags wird hier getrommelt. Der Drink übt schon.', 18, { pegel: 28, 'gastro-koffein': 12, 'gastro-mut': 16, zustand: { 'gastro-tanzlaune': 60 } }, { g: 'g-rot' }),
  T('kokostanit', 'Kokos ohne Nuss', 'Die Nuss kostet extra.', 13, { pegel: 16, 'gastro-zucker': 13, erholung: 5 }, { g: 'g-weiss' }),
  T('nullnull', 'Null Komma null', 'Alkoholfrei. Der Preis nicht.', 9, { satt: 4, kater: -6, erholung: 2, zaehle: 'gastro-wasser' }, { g: 'g-bier' }),
];
const tanitEssen = [
  T('fischtacos', 'Fischtacos mit Mangosand', 'Kein echter Sand. Man fragt trotzdem.', 19, { satt: 23, laune: 7, 'gastro-schaerfe': 14, ...stempel('nassau-tanit') }, { g: 'e-taco' }),
  T('bowltanit', 'Die Schüssel', 'Alles, was gesund ist, nebeneinander. Es redet nicht miteinander.', 18, { satt: 20, erholung: 9, zustand: { 'gastro-vitamin': 110 }, ...stempel('nassau-tanit') }, { g: 'e-bowl' }),
  T('langusteneintopf', 'Langusteneintopf vom Fischer', 'Der Fischer sitzt am Nebentisch und nickt bei jedem Löffel.', 42, { satt: 37, laune: 12, erholung: 5, ...stempel('nassau-tanit') }, { g: 'e-hummer' }),
  T('eisammeer', 'Eis mit Meersalz', 'Süß, salzig, süß, Rechnung.', 11, { satt: 5, 'gastro-zucker': 17, zustand: { 'gastro-kuehl': 50, 'gastro-durst': 20 } }, { g: 'e-eis' }),
];
const beach = [
  B('ingwershot', 'Ingwer-Shot „Klarheit“', 'Zwei Zentiliter. Danach weiß man alles. Kurz.', 7, { kater: -24, 'gastro-schaerfe': 34, 'gastro-saeure': 6 }, { g: 'g-shot', dauert: 3 }),
  B('gruenersaft', 'Grüner Saft, kaltgepresst', 'Gurke, Spinat, Reue.', 12, { erholung: 7, laune: -3, zustand: { 'gastro-vitamin': 180 } }, { g: 'g-gruen', dauert: 10 }),
  B('kombucha', 'Kombucha, lebt noch', 'Bitte nicht erschrecken. Er arbeitet.', 9, { 'gastro-saeure': -14, erholung: 4, laune: 1 }, { g: 'g-orange' }),
  B('matcha', 'Matcha im Sitzen', 'Wird mit einem Besen gemacht und im Schweigen getrunken.', 10, { 'gastro-koffein': 32, zustand: { 'gastro-zen': 70 } }, { g: 'g-gruen' }),
  B('biogin', 'Bio-Gin mit Rosmarinzweig', 'Der Zweig ist zertifiziert. Der Kater auch.', 17, { pegel: 26, erholung: 5, kater: -4 }, { g: 'g-rauch' }),
  B('acaidrink', 'Açaí-Sprizz', 'Lila. Superfood mit Umdrehungen.', 16, { pegel: 18, 'gastro-zucker': 10, zustand: { 'gastro-vitamin': 40, 'gastro-goldblick': 20 } }, { g: 'g-lila' }),
  B('butterkaffeebeach', 'Butterkaffee „Performance“', 'Stefan hat ihn hier eingeführt und dann den Preis gesehen. Er nennt es Enteignung.', 11, { 'gastro-koffein': 40, satt: 13, zustand: { 'gastro-aufgepumpt': 140 } }, { g: 'g-kaffee', dauert: 10 }),
];
const beachEssen = [
  B('avocadobrot', 'Avocadobrot', 'Der Grund, warum Christian sagt, dass junge Leute kein Haus haben.', 16, { satt: 17, laune: 6, erholung: 3, ...stempel('beachouse') }, { g: 'e-toast' }),
  B('ofengemuese', 'Karotte, 14 Stunden gegart', 'Eine Karotte. Sie hatte mehr Aufmerksamkeit als du im ganzen Urlaub.', 19, { satt: 9, erholung: 13, ...stempel('beachouse') }, { g: 'e-salat' }),
  B('burgerbeach', 'Burger ohne alles', 'Ohne Fleisch, ohne Brot, ohne Ironie.', 21, { satt: 21, laune: -4, erholung: 6, zustand: { 'gastro-zen': 30 }, ...stempel('beachouse') }, { g: 'e-burger' }),
  B('acaibowl', 'Açaí-Schale mit Blüten', 'Man isst zuerst mit den Augen. Dann mit dem Konto.', 15, { satt: 14, 'gastro-zucker': 19, laune: 8, zustand: { 'gastro-vitamin': 100 } }, { g: 'e-bowl' }),
  B('energiekugeln', 'Drei Energiekugeln', 'Datteln, Nüsse, 4 Euro je Kugel.', 12, { satt: 8, 'gastro-zucker': 14, 'gastro-koffein': 9, zustand: { 'gastro-huepfer': 20 } }, { g: 'e-gross', dauert: 5 }),
];

const basis = { faktor: FAKTOR, zettel: 'auf den Zettel', warte: 1.6, ruf: 'personal', bringt: ['kellner', 'barkeeper'] };
const bar = { ...basis, art: 'bar', sammlung: 'gastro-cocktails' }, essen = { ...basis, warte: 3, art: 'essen', sammlung: 'gastro-speisen' };
const nurKarten = ({ karten, punkte }) => ({ karten, punkte });
const runde = (club, karte, wirkung) => ({ karte, flag: `gastro-karte-${club}`, wirkung: { flag: { [`gastro-karte-${club}`]: true }, sammle: { 'gastro-hausrunde': `gastro-runde-${club}` }, effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 8 }, ton: 'levelup', ...wirkung } });
// Rechnung verlangen: Gedeck und Service, bar oder mit großer Geste, Diskussion, Spüle
const zahlen = (club, zusatz = 0) => k => { const n = offen(k, club); wirke({ sats: -inSats(n * (1 + zusatz), k) }, k); delete st(k).zeche[club]; };
// Ladenschluss (weltlauf/schluss.js): Die Rechnung kommt mit hinaus, als Satz. Reicht das Geld nicht, bleibt der Rest als geprellte Zeche stehen
export function begleiche(club, k) {
  const n = CLUBS.includes(club) ? offen(k, club) : 0, hat = k.env.sats.get();
  if (!n) return '';
  if (hat >= inSats(n, k)) { zahlen(club)(k); return ` Die Rechnung kam mit: ${fmt(n)} €.`; }
  const z = st(k).zeche[club], an = Math.min(n - 1, Math.floor(hat / (satsJeEuro(k) * FAKTOR)));
  if (an > 0) { wirke({ sats: -inSats(an, k) }, k); z.ab = cent(z.ab + an); }
  z.prell = true; delete z.neu;
  return ` Die Rechnung kam mit: ${fmt(n)} €. Dein Geld reicht nicht, ${fmt(offen(k, club))} € bleiben auf dem Zettel.`;
}
export const rechnungRede = club => [
  { id: 'rechnung', nur: true, sagt: k => { const n = offen(k, club); return n ? `„${liste(k, club)}“ ${christian(k) ? `Christian: „${fmt(inSats(n, k))} Sats. Davon ein Teil für Blick. Der Blick war vorher da.“` : 'Der Zettel ist länger als der Abend.'}` : 'Der Zettel ist leer. Man sieht dich an, als wäre das ein Fehler.'; }, wahl: [
    { text: k => `Zahlen (${fmt(offen(k, club))} €, ${fmt(inSats(offen(k, club), k))} Sats)`, wenn: k => offen(k, club) > 0 && k.env.sats.get() >= inSats(offen(k, club), k), zeige: 'immer', sperre: 'Das Konto sagt nein. Die Spüle sagt ja.', wirkung: [{ wirkung: zahlen(club) }, { wirkung: { gib: { 'gastro-beleg': 1 }, zaehle: 'gastro-bezahlt' } }], sagt: 'Der Beleg ist so lang, dass er bis zum Wasser reicht.' },
    { text: 'Zahlen. „Stimmt so.“ (25 Prozent dazu)', wenn: k => offen(k, club) > 0 && k.env.sats.get() >= inSats(offen(k, club) * 1.25, k), zeige: 'immer', sperre: 'Für Großzügigkeit fehlt das Kleingeld.', wirkung: [{ wirkung: zahlen(club, 0.25) }, { wirkung: { gib: { 'gastro-beleg': 1 }, zaehle: ['gastro-bezahlt', 'trinkgeld'], ruf: { personal: 6 }, laune: 3 } }], sagt: k => (christian(k) ? 'Christian hält sich am Tisch fest. „Stimmt so“, flüstert er. „Stimmt SO.“' : 'Man bringt dir ungefragt eine Olive.') },
    { text: 'Über den Meerblick diskutieren', dauert: 10, wenn: { einmal: `gastro-diskussion-${club}` }, zeige: 'immer', sperre: 'Diskutiert wird einmal am Tag.', wirkung: { einmal: `gastro-diskussion-${club}` }, chance: { kunst: 'ausdauer', basis: 0.35, zustand: { 'gastro-redselig': 0.2, 'gastro-grossspurig': 0.2, betrunken: -0.2 }, ruf: { personal: 0.01 } }, gut: { sagt: '„Gut. Den Blick streichen wir.“ Er streicht ihn. Mit Lineal. Der halbe Aufschlag ist weg.', wirkung: k => { const z = st(k).zeche[club]; if (z) z.extra = cent(z.extra / 2); wirke({ laune: 6 }, k); }, weiter: 'rechnung' }, schlecht: { sagt: '„Dann drehen Sie sich um.“', wirkung: { laune: -3, ruf: { personal: -1 } }, weiter: 'rechnung' } },
    { text: k => `Abspülen statt zahlen (${offen(k, club) > SCHICHT ? `eine Schicht: ${SCHICHT} € weniger` : 'eine Schicht'})`, wenn: k => offen(k, club) > 0 && k.karte === club, zeige: 'immer', sperre: 'Die Spüle steht drinnen im Club.', tun: { aktivitaet: 'gastro-abwasch' } }, { text: 'Gleich. Erst noch sitzen.' }] }];
export const RECHNUNG = club => ({ text: k => (offen(k, club) ? `Die Rechnung, bitte (bisher ${fmt(offen(k, club))} €)` : 'Die Rechnung, bitte'), wenn: k => offen(k, club) > 0, zeige: 'immer', sperre: 'Noch steht nichts auf dem Zettel. Das ändert sich schnell.', weiter: 'rechnung' });
const tisch = (club, k, ort, sagt, getraenke, speisen, extra = [], x = {}) => ({ id: `gastro-${club}-t${k}`, ort, platz: 'tisch', jede: true, klein: true, name: 'Tisch', zeichen: 'teller', ohneMerk: true, ...x, rede: [{ sagt, wahl: [{ text: 'Getränkekarte (in Euro)', tun: { karte: getraenke } }, { text: 'Speisekarte (in Euro)', tun: { karte: speisen } }, RECHNUNG(club), ...extra, { text: 'Aufstehen, bevor es etwas kostet', wenn: k => !offen(k, club) }, { text: 'Aufstehen (der Zettel bleibt liegen)', wenn: k => offen(k, club) > 0 }] }, ...rechnungRede(club)] });
// Gegangen, ohne zu zahlen: Das merkt der Club, sobald die Gruppe draußen ist (jede Urlaubsminute geprüft)
export function minute(k) {
  for (const c of CLUBS) { const z = st(k).zeche[c], n = offen(k, c); if (!n || (z.prell && !z.neu) || da(k, c)) continue;
    z.prell = true; delete z.neu; // die ganze Summe; je größer, desto mehr spricht es sich herum
    wirke({ ruf: { personal: -Math.min(12, 4 + Math.floor(n / 100)) }, zaehle: 'gastro-zechprellerei', tagebuch: `Im Strandclub gegangen, ohne zu zahlen. ${fmt(n)} € offen.`, sagt: `Du bist gegangen, ohne zu zahlen. ${fmt(n)} € stehen noch auf dem Zettel. Jemand hat ihn eingerahmt.` }, k); }
}
export const gespuelt = k => { const c = k.karte, z = st(k).zeche[c]; if (!z) return; z.ab = cent(z.ab + SCHICHT); const n = offen(k, c); if (n) wirke({ sagt: `${SCHICHT} € sind abgespült. ${fmt(n)} € stehen noch auf dem Zettel. Und noch ein Berg Teller.` }, k); else { delete st(k).zeche[c]; wirke({ sagt: 'Die Rechnung ist abgewaschen. Der Koch bietet dir eine Stelle an.' }, k); } };
const wache = (club, wo) => ({ id: `gastro-inkasso-${club}`, tags: [`chef-${club}`], orte: [wo], wenn: k => !!st(k).zeche[club]?.prell && offen(k, club) > 0, r: 7, frist: 1, pause: 60, ruft: 'Da sind Sie ja wieder!',
  folge: { wirkung: { laune: -3 }, rede: [{ sagt: k => `Der Geschäftsführer hält einen gerahmten Zettel hoch. „Vom letzten Mal: ${fmt(offen(k, club))} €.“`, wahl: [{ text: 'Oh. Das. Natürlich.', weiter: 'rechnung' }, { text: '„Das war mein Bruder.“', wenn: { einmal: `gastro-bruder-${club}` }, zeige: 'immer', sperre: 'Den Bruder hatten wir heute schon.', wirkung: { einmal: `gastro-bruder-${club}` }, chance: { kunst: 'bluff', basis: 0.2, zustand: { 'gastro-mutig': 0.15, 'gastro-redselig': 0.15 } }, gut: { sagt: '„Der mit dem gleichen Gesicht?“ Er seufzt und zerreißt den Zettel.', wirkung: k => { delete st(k).zeche[club]; wirke({ laune: 8, tagebuch: 'Im Strandclub hatte ich plötzlich einen Bruder.' }, k); } }, schlecht: { sagt: '„Ihr Bruder steht auf dem Foto neben sich selbst.“', wirkung: { ruf: { personal: -2 } }, weiter: 'rechnung' } }] }, ...rechnungRede(club)] } });
const chef = (club, name, ort, von, bis, x) => ({ id: `gastro-chef-${club}`, name, zeigName: true, tags: ['personal', `chef-${club}`], look: { hemd: '#FFFFFF', hose: '#F0E6D0', brille: true, hand: 'klemmbrett', ...x.look }, tag: [{ von: '05:30', weg: true }, { von, runde: ort, takt: 20, tut: 'zählt Gedecke' }, ...(bis === '00:30' ? [] : [{ von: bis, weg: true }])],
  nah: [{ wenn: { flag: 'gastro-flasche' }, r: 4, sagt: 'Da ist er ja, unser Umsatz.', einmal: 'tag', wirkung: { laune: 3 } }], rede: [{ sagt: x.sagt, wahl: [RECHNUNG(club), { text: 'Ist hier wirklich nichts inklusive?', sagt: 'Er lacht. Er lacht wirklich lange. „Der Sand“, sagt er dann. „Der Sand ist inklusive.“', wirkung: { laune: 2 } }, { text: 'Weiter' }] }, ...rechnungRede(club)] });

const Nbar = nurKarten(ausschank('nassau', { ...bar, name: 'Nassau · Bar', text: 'Alles in Euro. Das Bändchen dürfen Sie gern ausziehen, es hilft hier nicht.', warteText: 'Der Barkeeper poliert den Preis.' }, [...nassau, FLASCHE], [{ ort: 'nassau.bar', platz: 'theke', n: 0, name: 'Bar (in Euro)' }, { k: 'tisch', ort: 'nassau', ohnePunkt: true, sitz: 'sitz' }]));
const Nessen = nurKarten(ausschank('nassau-kueche', { ...essen, name: 'Nassau · Restaurant', text: 'Die Preise stehen klein daneben. Aus Rücksicht.', warteText: 'Der Teller wird noch fotografiert. Vom Koch.' }, nassauEssen, [{ ort: 'nassau', ohnePunkt: true, sitz: 'sitz' }]));
const Nsushi = nurKarten(ausschank('sushi', { ...essen, warte: 2, name: 'Nassau · Sushi-Bar', text: 'Der Meister schneidet. Man spricht nur, wenn das Messer liegt.', warteText: 'Das Messer wird begrüßt. Dann der Fisch.' }, sushi, [{ ort: 'nassau.sushi', platz: 'theke', n: 0, name: 'Sushi-Bar (in Euro)', zeichen: 'teller' }]));
const Tbar = nurKarten(ausschank('tanit', { ...bar, name: 'Nassau Tanit · Bar', text: 'Kleiner, lauter, genauso teuer. Sonntags mit Trommeln.', warteText: 'Er schüttelt im Takt. Der Takt ist lang.' }, tanit, [{ ort: 'nassau-tanit.bar', platz: 'theke', n: 0, name: 'Bar (in Euro)' }, { k: 'tisch', ort: 'nassau-tanit', ohnePunkt: true, sitz: 'sitz' }]));
const Tessen = nurKarten(ausschank('tanit-kueche', { ...essen, name: 'Nassau Tanit · Küche', text: 'Fangfrisch. Auch die Preise.', warteText: 'Der Fischer legt gerade an.' }, tanitEssen, [{ ort: 'nassau-tanit', ohnePunkt: true, sitz: 'sitz' }]));
const Bbar = nurKarten(ausschank('beachouse', { ...bar, name: 'Beachouse · Bar', text: 'Alles ist gesund, regional und kostet, was die Region hergibt.', warteText: 'Der Entsafter meditiert kurz.' }, beach, [{ ort: 'beachouse.bar', platz: 'theke', n: 0, name: 'Saftbar (in Euro)' }, { k: 'tisch', ort: 'beachouse.restaurant', ohnePunkt: true, sitz: 'sitz' }]));
const Bessen = nurKarten(ausschank('beachouse-kueche', { ...essen, name: 'Beachouse · Küche', text: 'Ohne Gluten, ohne Zucker, ohne Eile.', warteText: 'Die Karotte ist noch nicht so weit. Emotional.' }, beachEssen, [{ ort: 'beachouse.restaurant', ohnePunkt: true, sitz: 'sitz' }]));
const VOLL = NUECHTERN('Der Türsteher schaut dich an, dann den Sand, dann dich. „Der Sand ist weicher.“');

export default mische(Nbar, Nessen, Nsushi, Tbar, Tessen, Bbar, Bessen, {
  abschluss: [runde('nassau', 'gastro-nassau', { laune: 10, ruf: { personal: 5 }, tagebuch: 'Alle Drinks im Nassau. Christian hat die Summe aufgeschrieben und verbrannt.', sagt: 'Nassau: ganze Karte. Christian will die Summe nicht hören. Er kennt sie.' }), runde('tanit', 'gastro-tanit', { zustand: { 'gastro-tanzlaune': 120 }, laune: 8, tagebuch: 'Alle Drinks im Tanit. Die Trommler haben gewartet.', sagt: 'Nassau Tanit: ganze Karte. Jemand trommelt deinen Namen.' }), runde('beachouse', 'gastro-beachouse', { erholung: 25, zustand: { 'gastro-zen': 240 }, tagebuch: 'Alle Säfte im Beachouse. Mein Körper ist ein Tempel. Mit Eintritt.', sagt: 'Beachouse: ganze Karte. Dein Körper ist ein Tempel. Mit Eintritt.' })],
  orte: {
    nassau: { offen: [['11:00', '00:30']], zu: 'Der Nassau Beach Club öffnet um elf.', zugang: [VOLL, ALARM], klang: [{ wenn: { zeit: ['18:00', '00:30'] }, rauschen: { laut: 0.35, tief: 1500 }, musik: { bpm: 122, noten: [45, 0, 57, 0, 45, 60, 57, 0, 43, 0, 55, 0, 43, 59, 55, 0], form: 'sawtooth', laut: 0.24 } }, { rauschen: { laut: 0.35, tief: 1000, welle: 0.2 }, musik: { bpm: 104, noten: [57, 0, 60, 64, 0, 62, 60, 0], form: 'triangle', laut: 0.2 } }] },
    'nassau.sushi': { offen: [['12:30', '23:30']], zu: 'Die Sushi-Bar schneidet ab halb eins.', klang: [{ rauschen: { laut: 0.18, tief: 3000 }, musik: { bpm: 66, noten: [62, 0, 63, 67, 0, 69, 0, 70], form: 'triangle', laut: 0.2 } }] },
    'nassau-tanit': { offen: { fr: [['10:00', '00:30']], sa: [['10:00', '00:30']], sonst: [['10:00', '21:00']] }, zu: 'Nassau Tanit: von zehn bis neun, freitags und samstags länger.', zugang: [VOLL, ALARM], klang: [{ wenn: { ereignis: 'gastro-trommeln' }, rauschen: { laut: 0.6, tief: 500, welle: 2.2 }, musik: { bpm: 128, noten: [36, 0, 36, 43, 0, 36, 43, 48], form: 'square', laut: 0.36 } }, { rauschen: { laut: 0.45, tief: 850, welle: 0.18 }, musik: { bpm: 110, noten: [55, 0, 62, 60, 0, 58, 55, 0], form: 'triangle', laut: 0.2 } }] },
    'beachouse.bar': { offen: [['09:00', '00:15']], zu: 'Die Bar im Beachouse öffnet um neun. Bis dahin gibt es Atem.' }, 'beachouse.restaurant': { offen: [['09:00', '23:00']], zu: 'Die Küche im Beachouse kocht von neun bis elf.' }, // das Deck öffnet mit der Sonne: Solveigs Yoga
    beachouse: { offen: [['05:30', '00:30']], zu: 'Das Beachouse hat zu.', zugang: [VOLL, ALARM], klang: [{ rauschen: { laut: 0.4, tief: 750, welle: 0.14 }, musik: { bpm: 54, noten: [60, 0, 67, 0, 72, 0, 67, 0], form: 'sine', laut: 0.24 } }] },
  },
  ereignisse: [{ id: 'gastro-trommeln', name: 'Trommeln am Tanit', text: 'Am Nassau Tanit wird getrommelt. Die Sonne geht vorsichtshalber unter.', tage: ['so'], um: '19:00', dauer: 75, wenn: { nicht: { wetter: ['regen', 'flut'] } }, wirkung: [{ wenn: { ort: 'nassau-tanit' }, wirkung: { laune: 6, zustand: { 'gastro-tanzlaune': 60 }, tagebuch: 'Trommeln zum Sonnenuntergang.' } }] }],
  punkte: [
    tisch('nassau', '', 'nassau.restaurant', ['Auf dem Tisch liegt eine Karte ohne Preise. Das ist die Damenkarte. Alle bekommen sie.', 'Stoffserviette. Wer sie entfaltet, hat bestellt. Rechtlich gesehen.'], 'gastro-nassau-tisch', 'gastro-nassau-kueche'),
    tisch('nassau', 'terrasse', 'nassau.terrasse', ['Unterm Sonnensegel, mit Buddha. Er lächelt. Er muss nicht zahlen.', 'Meerblick. Er steht später auf der Rechnung.'], 'gastro-nassau-tisch', 'gastro-nassau-kueche', [{ text: 'Zu Buddha schauen', dauert: 5, wenn: { einmal: 'gastro-buddha' }, wirkung: { einmal: 'gastro-buddha', erholung: 9, zustand: { 'gastro-zen': 30 } }, sagt: 'Er ruht in sich. Du ruhst in 9 Euro Wasser.' }]),
    tisch('nassau-tanit', '', 'nassau-tanit.restaurant', ['Ein Tisch aus Treibholz. Er ist teurer angetrieben als du.', 'Die Kerze steckt in einer Flasche für 90 Euro. Leer.'], 'gastro-tanit-tisch', 'gastro-tanit-kueche'),
    tisch('nassau-tanit', 'terrasse', 'nassau-tanit.terrasse', ['Unter dem Dach, vor dem Meer, neben dem Preis.'], 'gastro-tanit-tisch', 'gastro-tanit-kueche', [{ text: 'Mittrommeln', dauert: 10, wenn: { ereignis: 'gastro-trommeln' }, zeige: 'immer', sperre: 'Getrommelt wird sonntags ab sieben.', chance: { basis: 0.4, zustand: { 'gastro-tanzlaune': 0.3, 'gastro-koffeinrausch': 0.15 } }, gut: { sagt: 'Du findest den Takt. Der Takt findet dich auch gut.', wirkung: { laune: 13, erholung: 5, effekt: { art: 'jubelt', r: 9 }, tagebuch: 'Am Tanit mitgetrommelt.' } }, schlecht: { sagt: 'Vierzig Leute trommeln. Einer trommelt anders.', wirkung: { laune: -2 } } }]),
    tisch('beachouse', '', 'beachouse.restaurant', ['Auf dem Tisch steht ein Kaktus. Er heißt laut Schild „Achtsamkeit“.', 'Der Stuhl ist aus einem alten Boot. Das Boot war bequemer.'], 'gastro-beachouse-tisch', 'gastro-beachouse-kueche'),
    { id: 'gastro-yoga', ort: 'beachouse.yoga', platz: 'geraet', was: 'matte', jede: true, name: 'Yogamatte', zeichen: 'tuch', rede: [{ sagt: 'Eine Matte mit Meerblick. „Spende: 12 €“, steht daneben. Das Wort Spende ist unterstrichen.', wahl: [{ text: k => `Herabschauender Hund (12 €, ${fmt(inSats(12, k))} Sats)`, wenn: k => k.env.sats.get() >= inSats(12, k), zeige: 'immer', sperre: 'Ohne Spende schaut der Hund nicht herab.', wirkung: k => wirke({ sats: -inSats(12, k), zaehle: 'gastro-euro' }, k), sagt: k => rechnet(k, 12, 'Du kniest.'), tun: { aktivitaet: 'gastro-yogastunde' } }, { text: 'Nur danebenlegen', dauert: 5, wirkung: { erholung: 3, ruf: { personal: -1 } }, sagt: 'Man bemerkt es. Man atmet darüber hinweg.' }, { text: 'Weitergehen' }] }] },
  ],
  aktivitaeten: {
    'gastro-abwasch': { form: 'dauer', name: 'Abwasch', text: 'Hinter der Küchentür: ein Berg Teller. Du bist jetzt Mitarbeiter des Monats.', min: 40, sek: 8, wenn: k => CLUBS.includes(k.karte) && offen(k, k.karte) > 0, sperre: 'Hier gibt es nichts abzuspülen.', wirkt: { erholung: -14, laune: -4, nass: 60 }, ende: [{ wirkung: gespuelt }, { wirkung: { zaehle: 'gastro-abgespuelt', ruf: { personal: 3 }, tagebuch: 'Im Strandclub Teller gespült statt gezahlt. Hildegard wäre stolz.' } }] },
    'gastro-yogastunde': { form: 'dauer', name: 'Yoga', text: 'Einatmen. Ausatmen. Nicht an die Rechnung denken.', ort: 'beachouse', haltung: 'liegt', min: 40, sek: 8, wirkt: { erholung: 40, laune: 6, 'gastro-saeure': -20 }, ende: { zustand: { 'gastro-zen': 150 }, tagebuch: 'Yoga im Beachouse. Der Hund schaute herab. Auf mich.' }, abbruch: { laune: -2 } },
  },
  wachen: [wache('nassau', 'nassau'), wache('nassau-tanit', 'nassau-tanit'), wache('beachouse', 'beachouse')],
  figuren: [
    wirt('bruno', 'Bruno', { hemd: '#F0E6D0', haar: '#28282F' }, { ort: 'nassau.bar', platz: 'personal' }, ['10:45', '00:30'], { karte: 'gastro-nassau', flag: 'gastro-karte-nassau', wahl: [RECHNUNG('nassau')], rede: rechnungRede('nassau'), haus: ['Willkommen. Das Blaue am Arm ist ein hübsches Accessoire.', 'Möchten Sie die Karte oder erst einen Stuhl?'], tipp: ['Die große Flasche. Ich empfehle sie jedem. Seit Jahren.', 'Das Wasser. Es ist das Ehrlichste auf der Karte.'], nah: [{ wenn: { team: 'christian' }, r: 4, sagt: 'Der Herr rechnet wieder.', einmal: 'tag' }] }),
    { id: 'gastro-sushimeister', name: 'Der Sushi-Meister', zeigName: true, tags: ['personal', 'koch'], look: { hemd: '#FFFFFF', haar: '#28282F' }, tag: [{ von: '05:30', weg: true }, { von: '12:15', ort: 'nassau.sushi', platz: 'personal', tut: 'schneidet' }, { von: '23:40', weg: true }], nah: [{ wenn: { zustand: 'gastro-redselig' }, r: 3, sagt: 'Psst. Der Thunfisch.', einmal: 'tag' }], rede: [{ sagt: ['Er schneidet. Er sagt nichts. Es ist sehr deutlich.', '„Reis“, sagt er. Mehr nicht. Du verstehst alles.'], wahl: [{ text: 'Verbeugen', dauert: 2, wirkung: { ruf: { personal: 1 }, erholung: 2 }, sagt: 'Er verbeugt sich tiefer. Du auch. Es dauert eine Weile.' }, { text: 'Die Karte', tun: { karte: 'gastro-sushi' } }, RECHNUNG('nassau')] }, ...rechnungRede('nassau')] },
    wirt('nuria', 'Inma', { hemd: '#3FC1B0', haar: '#8A5D36', kurz: true }, { ort: 'nassau-tanit.bar', platz: 'personal', was: 'staff' }, ['09:45', '21:10'], { karte: 'gastro-tanit', flag: 'gastro-karte-tanit', wahl: [RECHNUNG('nassau-tanit')], rede: rechnungRede('nassau-tanit'), haus: ['Hallo. Schuhe aus, Karte raus.', 'Hier ist es wie im großen Nassau. Nur näher am Wasser und am Trommeln.'], tipp: ['Sonntag um sieben. Dann den Trommler.', 'Den Eintopf. Der Fischer schaut sonst traurig.'], nah: [{ wenn: { team: 'viktor' }, r: 4, sagt: 'Keine Angst. Das Meer bleibt draußen.', einmal: 'tag' }] }),
    wirt('sol', 'Sol', { hemd: '#FFFFFF', haar: '#F0D48A' }, { ort: 'beachouse.bar', platz: 'personal', was: 'staff' }, ['08:45', '00:30'], { karte: 'gastro-beachouse', flag: 'gastro-karte-beachouse', wahl: [RECHNUNG('beachouse')], rede: rechnungRede('beachouse'), haus: ['Namaste. Karte oder bar?', 'Wie geht es deinem Darm? Ich frage alle.'], tipp: ['Den Ingwer-Shot. Er sagt dir die Wahrheit.', 'Kombucha gegen Sodbrennen. Und gegen Gesellschaft.'], nah: [{ wenn: { zustand: 'verkatert' }, r: 4, sagt: 'Deine Aura hat Kopfweh.', einmal: 'tag' }] }),
    chef('nassau', 'Señor Prats', ['nassau.restaurant', 'nassau.bar', 'nassau.terrasse'], '11:00', '00:30', { sagt: ['Setzen Sie sich. Der Stuhl kostet nichts. Das Sitzen schon.', 'Alles zu Ihrer Zufriedenheit? Alles auf Ihrer Rechnung?'] }),
    chef('nassau-tanit', 'Señora Costa', ['nassau-tanit.restaurant', 'nassau-tanit.terrasse'], '10:00', '21:10', { sagt: ['Willkommen am Tanit. Den Sonnenuntergang berechnen wir anteilig.'] }),
    chef('beachouse', 'Lorenz aus Düsseldorf', ['beachouse.restaurant', 'beachouse.yoga', 'beachouse.bar'], '09:00', '23:30', { sagt: ['Ich hab früher Controlling gemacht. Jetzt mach ich Karotten. Es ist dasselbe.', 'Hier ist alles entschleunigt. Außer der Kasse.'] }),
    service('nassau', 'Kellnerin', ['nassau.terrasse', 'nassau.restaurant'], [['11:00', '00:30']], { hemd: '#F0E6D0', plausch: [['Tisch drei fragt, ob das Wasser gratis ist.', 'Und?', 'Er hat geweint.']], sagt: ['Das Brot? Vier Euro. Die Butter? Reden wir später.', 'Darf es noch etwas sein? Bitte sagen Sie ja.'] }),
    service('tanit', 'Kellner', ['nassau-tanit.restaurant', 'nassau-tanit.terrasse'], [['10:00', '21:00']], { n: 1, hemd: '#3FC1B0' }),
    service('beachouse', 'Bedienung', ['beachouse.restaurant'], [['09:00', '19:30']], { n: 1, hemd: '#FFFFFF', sagt: ['Ich spüre, dass du noch nicht weißt, was du willst.', 'Dein Essen kommt, wenn es bereit ist. Nicht wenn du es bist.'] }),
  ],
});
