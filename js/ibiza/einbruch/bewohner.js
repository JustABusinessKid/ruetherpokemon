// Ibiza-Welt, Paket „einbruch“: wer in welchem Gästezimmer wohnt, was dort liegt, welche Zahl der Safe will und wann das Zimmer leer ist.
// Feste Regel der Belegung (einmal ausgerechnet, steht hier als Tabelle, damit sie sich nicht verschiebt, wenn ein Paket eine Figur dazubekommt):
// 1. Die acht Balkonbewohner des Pakets fahrt bleiben, wo sie sitzen. 2. Krämers haben die Suite 2104, die Junggesellen die Suite 5116, die Engländer 3112 und 6111,
// die Schlafwandler ein Zimmer in ihrem Haus. 3. Gäste, deren Tagesablauf an einer Flurtür beginnt (Paket gaeste), bekommen der Reihe nach die freien Zimmer dieses
// Flügels. 4. Was übrig ist, füllen Gäste mit Namen aus den anderen Paketen. 5. Drei Zimmer (3104, 7116, 9114) haben neue Bewohner dieses Pakets.
// 3102 ist das eigene Zimmer, 5102 die Suite des Hotelinspektors (Paket rollen): Beide bleiben außen vor. Zimmer „wird renoviert“ haben keine Tür, die aufgeht.
import { REG, gilt, minuten, hhmm, hashStr, SPERRSTUNDE, TAG1 } from '../kern.js';
import { E, raumVon, fluegel, lerne } from './stand.js';

const T = `2101:gaeste-rentner 2102:gaeste-familie-2 2104:familie-maita 2105:gaeste-fruehschwimmer 2108:gaeste-paar-4 2111:gaeste-paar-14 2113:gaeste-leser 2114:fahrt-bewohner-2000 2115:nachts-wandler-wendland 2116:familie-stefan
3101:gaeste-rentner-2 3104:einbruch-dombrowski 3108:gaeste-familie 3110:gaeste-paar-3 3111:gaeste-paar-7 3112:gaeste-englaender 3114:fahrt-bewohner-3000 3115:familie-moshe 3116:markt-dave
4102:gaeste-rentner-3 4104:gaeste-familie-3 4105:gaeste-paar 4106:fahrt-bewohner-4000 4108:gaeste-paar-5 4109:gaeste-selfie 4111:gaeste-kongress 4112:gaeste-sportfans 4113:gaeste-barry
5105:gaeste-rentner-4 5106:gaeste-familie-4 5107:gaeste-paar-2 5108:fahrt-bewohner-5000 5110:gaeste-paar-6 5114:gaeste-sportler 5115:gaeste-strandgast 5116:gaeste-junggesellen
6101:gaeste-rentner-8 6104:gaeste-familie-5 6105:gaeste-paar-11 6107:gaeste-leser-2 6108:fahrt-bewohner-6000 6111:gaeste-englaender-wi 6112:entdecken-petersen 6113:nachts-wandler-whitcombe 6115:entdecken-brinkmann
7104:gaeste-rentner-5 7106:gaeste-familie-6 7108:gaeste-paar-8 7110:fahrt-bewohner-7000 7111:nachts-wandler-bellini 7114:entdecken-okafor 7115:entdecken-tomas 7116:einbruch-hagen
8103:gaeste-rentner-6 8104:gaeste-familie-7 8105:gaeste-paar-9 8106:fahrt-bewohner-8000 8109:gaeste-paar-13 8111:nachts-wandler-albers 8113:entdecken-seidel 8116:entdecken-hein
9101:gaeste-rentner-7 9102:gaeste-familie-8 9105:gaeste-paar-10 9106:gaeste-paar-12 9108:gaeste-nachtschwaermer 9109:entdecken-solveig 9110:fahrt-bewohner-9000 9113:fahrt-wuttke 9114:einbruch-koslowski`;
export const BELEGUNG = Object.fromEntries(T.split(/\s+/).map(z => { const [n, id] = z.split(':'); return [+n, id]; }));
export const ZIMMER = Object.keys(BELEGUNG).map(Number);
export const ERSTES = 3104;                           // der Nachbarbalkon des eigenen Zimmers: Dorthin führt das Ziel unter „Man hört“

// ---------- Arten von Bewohnern: was herumliegt (zwei Stücke), was man besser liegen lässt, was im Safe ist, welche Zahl er will ----------
const D = n => E(n);
const ART = {
  rentner: { wer: 'ein Rentnerpaar', sachen: ['raetselheft', 'wecker'], heikel: 'tabletten', safe: 'kette', zahl: 'foto', bett: 'Zwei Betten, auseinandergerückt. Auf jedem liegt eine eigene Wolldecke von zu Hause.', schrank: 'Im Schrank hängen sieben Hemden, nach Wochentag. Der Sonntag ist gebügelt.', bord: 'Auf dem Sideboard stehen vierzehn Brötchen in Servietten. Sie sind nummeriert.', bad: 'Zwei Zahnbecher, beschriftet.', denkt: 'Wer vierzig Jahre verheiratet ist, vergisst ein Datum nie. Einer von beiden jedenfalls.' },
  englaender: { wer: 'Engländer', sachen: ['trikot', 'teebeutel'], heikel: 'pass', safe: 'uhr', zahl: 'trikot', bett: 'Vier Mann, zwei Betten, eine Luftmatratze. Auf dem Nachttisch steht eine Dose Bohnen mit Löffel.', schrank: 'Im Schrank hängt nichts. Es liegt alles davor.', bord: 'Auf dem Sideboard: ein Wasserkocher von zu Hause und ein Turm aus leeren Dosen. Er ist beschriftet: „Tuesday“.', bad: 'In der Dusche hängt eine Fahne zum Trocknen.', denkt: 'Innen an der Tür klebt ein Wimpel. Hier wohnt jemand, der eine Rückennummer für eine Glaubensfrage hält.' },
  familie: { wer: 'eine Familie', sachen: ['schwimmfluegel', 'foehn'], heikel: 'kuscheltier', safe: 'uhr', zahl: 'pass', bett: 'Ein Elternbett, ein Zustellbett, eine Höhle aus Decken. Auf dem Kopfkissen sitzt ein Kuscheltier, abgegriffen und sehr geliebt.', schrank: 'Im Schrank: Schwimmsachen für sechs Wochen. Sie bleiben eine.', bord: 'Auf dem Sideboard kleben Sticker. Auch am Sideboard.', bad: 'Die Wanne ist voller Gummitiere.', denkt: 'Auf dem Safe klebt ein Einhorn. Hier rechnet man in Kindergeburtstagen. Der Pass auf dem Nachttisch ist ein Kinderausweis.' },
  paar: { wer: 'ein Paar', sachen: ['parfuem', 'foehn'], heikel: 'pass', safe: 'kette', zahl: 'foto', bett: 'Das Bett ist gemacht, zwei Schokoladen liegen noch auf dem Kissen. Eine ist angebissen und zurückgelegt.', schrank: 'Im Schrank hängt ein Kleid für den letzten Abend. Der Bügel ist von zu Hause.', bord: 'Auf dem Sideboard steht eine Flasche Sekt im Waschbeckenstöpsel-Eis.', bad: 'Zwei Kulturbeutel. Einer ist dreimal so groß.', denkt: 'Am Spiegel im Flur steckt eine alte Eintrittskarte. Manche Tage vergisst man nicht, weil man sie nicht vergessen darf.' },
  sportler: { wer: 'Frühaufsteher', sachen: ['yogamatte', 'wecker'], heikel: 'pass', safe: 'uhr', zahl: 'spiegel', bett: 'Das Bett ist schon gemacht. Von den Bewohnern, nicht vom Haus.', schrank: 'Im Schrank hängen Funktionshemden, nach Farbe. Es sind drei Farben.', bord: 'Auf dem Sideboard: Eiweißpulver und ein Trainingsplan mit Unterschrift.', bad: 'Die Badehosen hängen auf Linie.', denkt: 'Neben dem Safe liegt der Trainingsplan. Wer so früh aufsteht, ist stolz auf die Uhrzeit.' },
  leser: { wer: 'Leute mit Büchern', sachen: ['krimi', 'wecker'], heikel: 'brille', safe: 'uhr', zahl: 'pass', bett: 'Auf dem Bett liegen elf Krimis. Aus allen ragt ein Lesezeichen auf derselben Höhe.', schrank: 'Im Schrank ist ein Fach nur für Bücher. Die Kleidung teilt sich den Rest.', bord: 'Auf dem Sideboard liegt eine Liste: „gelesen“, „angefangen“, „Mörder erraten“.', bad: 'Auch im Bad liegt ein Buch. Es ist gewellt.', denkt: 'Im Safe-Fach liegt ein Zettel: „Nicht wieder das Jahr von Agatha.“ Dann eben das eigene.' },
  kongress: { wer: 'Kongressgäste', sachen: ['laptop', 'wecker'], heikel: 'diensthandy', safe: 'uhr', zahl: 'werk', bett: 'Auf dem Bett liegen vier gleiche Tragetaschen vom Kongress. In jeder ein Kugelschreiber und ein Schlüsselband.', schrank: 'Im Schrank hängt ein Sakko. Das Namensschild steckt noch dran.', bord: 'Auf dem Sideboard: drei Ladekabel und ein Vortrag, ausgedruckt. Seite eins fehlt.', bad: 'Die Seife ist noch eingepackt.', denkt: 'Die Anleitung liegt eingeschweißt daneben. Gelesen hat sie hier niemand.' },
  selfie: { wer: 'Leute mit Stativ', sachen: ['selfiestab', 'parfuem'], heikel: 'diensthandy', safe: 'kette', zahl: 'pass', bett: 'Das Bett ist für ein Foto zurechtgelegt: Hut, Buch, Kaffee. Der Kaffee ist kalt, das Buch verkehrt herum.', schrank: 'Im Schrank hängt jedes Teil mit einem Zettel: „Tag 3, Abend, Story“.', bord: 'Auf dem Sideboard steht ein Ringlicht. Es ist an.', bad: 'Am Spiegel kleben Markierungen, wo man stehen muss.', denkt: 'Hier dreht sich alles um eine Person. Die Zahlen sicher auch.' },
  nacht: { wer: 'Nachtschwärmer', sachen: ['schlafmaske', 'parfuem'], heikel: 'pass', safe: 'uhr', zahl: 'spiegel', bett: 'Die Vorhänge sind zu, mit Wäscheklammern. Auf dem Bett liegt ein Hemd mit Glitzer, das noch nicht geschlafen hat.', schrank: 'Im Schrank hängt nichts für vor achtzehn Uhr.', bord: 'Auf dem Sideboard stehen sechs Stempel von sechs Einlassbändchen.', bad: 'Kopfschmerztabletten, sortiert nach Schwere.', denkt: 'Wer hier wohnt, lebt nach einer anderen Uhr. Sie hängt am Spiegel.' },
  gast: { wer: 'Gäste', sachen: ['foehn', 'wecker'], heikel: 'pass', safe: 'uhr', zahl: 'pass', bett: 'Ein Bett, ein Koffer, ein Reiseführer mit einem einzigen Knick: Seite „Strände“.', schrank: 'Im Schrank hängt, was man eben mitnimmt.', bord: 'Auf dem Sideboard liegen Prospekte für Ausflüge, die keiner bucht.', bad: 'Das Handtuch hängt ordentlich. Jemand hofft auf ein neues.', denkt: 'Ein gewöhnlicher Safe für gewöhnliche Leute. Die nehmen das Naheliegende.' },
};
// Gäste mit Namen: ihre Sachen aus ihren Geschichten. art = Grundlage, der Rest überschreibt
const EIGEN = {
  'fahrt-bewohner-2000': { art: 'rentner', wer: 'Herr Pohl', sachen: ['raetselheft', 'wecker'], heikel: 'brille', zahl: 'pass', bett: 'Auf dem Bett liegen vier Rätselhefte, alle bei Seite zwölf aufgeschlagen. Sieben waagerecht ist überall leer.', denkt: 'Herr Pohl löst Rätsel. Für die eigenen Zahlen nimmt so einer, was amtlich ist.' },
  'fahrt-bewohner-3000': { art: 'gast', wer: 'Frau Stamm', sachen: ['pflanze', 'foehn'], heikel: 'tabletten', zahl: 'spiegel', bett: 'Auf dem Nachttisch steht eine Gießkanne. Sie ist leer. Die Pflanze daneben ist aus Plastik und glänzt.', denkt: 'Frau Stamm gießt um Punkt. Die Uhrzeit hängt am Spiegel.' },
  'fahrt-bewohner-4000': { art: 'englaender', wer: 'Kegelbruder Uwe', sachen: ['pokal', 'trikot'], heikel: 'pass', zahl: 'trikot', bett: 'Auf dem Bett liegt ein Pokal, zugedeckt bis zum Henkel.', bord: 'Auf dem Sideboard stehen Flaschen in Zehnerreihen. Uwe hat mitgezählt, mit Kreide.', denkt: 'Uwe kegelt. Was auf dem Hemd steht, steht für ihn im Grundgesetz.' },
  'fahrt-bewohner-5000': { art: 'paar', wer: 'Ehepaar Lindner', sachen: ['krimi', 'wecker'], heikel: 'brille', zahl: 'foto', bett: 'Zwei Betthälften, zwei Leselampen, in der Mitte ein Kissen als Grenze.', denkt: 'Auf dem Foto lächeln beide. Das Datum dahinter weiß wenigstens der Safe noch.' },
  'fahrt-bewohner-6000': { art: 'sportler', wer: 'Frau Vogt', sachen: ['yogamatte', 'parfuem'], heikel: 'pass', zahl: 'spiegel', bett: 'Das Bett ist unberührt. Daneben liegt eine Matte, darauf der Abdruck eines Hundes, der nach unten schaut.', denkt: 'Frau Vogt grüßt die Sonne. Dafür steht man zu einer festen Zeit auf.' },
  'fahrt-bewohner-7000': { art: 'leser', wer: 'Herr Tamm', sachen: ['fernglas', 'krimi'], heikel: 'brille', zahl: 'pass', bett: 'Auf dem Bett liegt ein Vogelbuch. Seite vierzig hat ein Eselsohr und einen Eintrag mit Bleistift.', denkt: 'Herr Tamm führt Buch über Vögel. Über sich selbst steht nur eine Zahl im Pass.' },
  'fahrt-bewohner-8000': { art: 'rentner', wer: 'Oma Trude', sachen: ['wolle', 'bonbons'], heikel: 'tabletten', zahl: 'foto', bett: 'Auf dem Bett liegt ein Pullover mit einem Ärmel. Der zweite ist in Arbeit, die Nadeln stecken noch.', denkt: 'Oma Trude vergisst keinen Geburtstag und einen Tag erst recht nicht. Er steht hinter dem Foto.' },
  'fahrt-bewohner-9000': { art: 'kongress', wer: 'Herr Kunze', sachen: ['laptop', 'wecker'], heikel: 'diensthandy', zahl: 'werk', bett: 'Auf dem Bett liegt ein aufgeklappter Laptop. Auf dem Bildschirm: eine Tabelle namens „Urlaub_final_v7“.', denkt: 'Herr Kunze hat keine Zeit für Anleitungen. Das Büro ruft.' },
  'familie-maita': { art: 'paar', wer: 'Familie Krämer', sachen: ['parfuem', 'wecker'], heikel: 'tabletten', safe: 'kette', zahl: 'foto', bett: 'Vier Kopfkissen, nach Größe sortiert. Auf dem Nachttisch liegt der Hotelprospekt, die Suite ist angekreuzt, der Preis unterstrichen.', schrank: 'Im Schrank hängt für jeden Tag etwas, und für jeden Tag etwas zum Wechseln.', bord: 'Auf dem Sideboard steht eine Reiseapotheke, alphabetisch, mit Inhaltsverzeichnis. Daneben vier Liegen-Klammern in Reserve.', bad: 'Die Handtücher hängen nach Rang.', denkt: 'Jörg hat den Hochzeitstag in der Apotheke als Rabattaktion laufen. Den vergisst hier keiner.' },
  'familie-stefan': { art: 'sportler', wer: 'Stefan', sachen: ['wecker', 'foehn'], heikel: 'pass', zahl: 'spiegel', bett: 'Das Bett ist gemacht wie nach Vorschrift. Auf dem Boden liegt eine Matte, daneben ein laminierter Trainingsplan.', bord: 'Auf dem Sideboard steht eine Stoppuhr. Sie läuft.', denkt: 'Stefan trainiert nach der Uhr. Die Uhrzeit steht am Spiegel, mit Ausrufezeichen.' },
  'familie-moshe': { art: 'gast', wer: 'Moshe', sachen: ['film', 'wecker'], heikel: 'pass', zahl: 'pass', bett: 'Neben dem Bett steht ein Rollkoffer voller Filme in neutralen Hüllen, alphabetisch. Du liest keinen Titel vor.', bord: 'Auf dem Sideboard liegt ein Stapel Stempelkarten seines Ladens. Der zehnte Film ist gratis.', denkt: 'Moshe hat im Laden für alles ein System. Privat nimmt er, was im Ausweis steht.' },
  'markt-dave': { art: 'englaender', wer: 'Dave', sachen: ['trikot', 'wettschein'], bett: 'Auf dem Bett liegt ein Stapel Handtücher mit Preisschildern. Dave vermietet auch die.', denkt: 'Dave handelt mit allem. Nur seine Rückennummer ist nicht verkäuflich.' },
  'gaeste-barry': { art: 'englaender', wer: 'Barry', sachen: ['wettschein', 'wecker'], heikel: 'boerse', zahl: 'spiegel', bett: 'Auf dem Bett liegen Wettscheine, nach Quote sortiert. Auf dem Kissen der mit der schlechtesten.', denkt: 'Barry nimmt keine Zahl, auf die andere wetten könnten. Nur seine Weckzeit kennt keiner.' },
  'entdecken-petersen': { art: 'rentner', wer: 'Frau Petersen', sachen: ['wolle', 'teebeutel'], heikel: 'brille', bett: 'Auf dem Bett liegen drei Dosen Sardinen und eine Liste mit Katzennamen. Hinter jedem steht, was er mag.' },
  'entdecken-brinkmann': { art: 'rentner', wer: 'Herr Brinkmann', sachen: ['raetselheft', 'wecker'], zahl: 'pass', bett: 'Auf dem Nachttisch steht ein Glas mit Deckel. Es ist leer. Heute hat er alles dabei.' },
  'entdecken-okafor': { art: 'paar', wer: 'Herr und Frau Okafor', bett: 'Auf dem Bett liegen Rosenblätter vom Haus. Jemand hat sie nach Größe sortiert, aus Nervosität.', denkt: 'Die Ehe ist eine Woche alt. Das Datum ist das einzige, das beide sicher wissen.' },
  'entdecken-tomas': { art: 'sportler', wer: 'Tomás', sachen: ['fernglas', 'laptop'], bett: 'Auf dem Bett liegen neun Objektive auf einem Handtuch, wie Besteck.', denkt: 'Tomás steht für das Licht auf. Wann, hängt am Spiegel.' },
  'entdecken-seidel': { art: 'kongress', wer: 'Dr. Seidel' },
  'entdecken-hein': { art: 'gast', wer: 'Opa Hein', sachen: ['wecker', 'krimi'], heikel: 'tabletten', zahl: 'spiegel', bett: 'Auf dem Bett liegt eine Angelrute, zugedeckt. In der Minibar stehen Köder, beschriftet mit „NICHT ESSEN“.', denkt: 'Opa Hein angelt seit 1987 zur selben Stunde. Sie hängt am Spiegel.' },
  'entdecken-solveig': { art: 'sportler', wer: 'Solveig', sachen: ['yogamatte', 'teebeutel'], bett: 'Kein Bett. Es lehnt an der Wand. Auf dem Boden liegt eine Matte und eine Klangschale.' },
  'nachts-wandler-albers': { art: 'nacht', wer: 'Herr Albers', sachen: ['schlafmaske', 'wecker'], heikel: 'tabletten', bett: 'Am Bettpfosten hängt ein Glöckchen an einer Schnur. Die Schnur führt zum großen Zeh, wenn einer drin liegt.' },
  'nachts-wandler-wendland': { art: 'nacht', wer: 'Frau Wendland', sachen: ['schlafmaske', 'parfuem'], heikel: 'tabletten', bett: 'Vor dem Bett stehen Hausschuhe, mit Sand darin.' },
  'nachts-wandler-whitcombe': { art: 'englaender', wer: 'Mr. Whitcombe', sachen: ['schlafmaske', 'teebeutel'], bett: 'Auf dem Bett liegt ein Pyjama, gebügelt, mit Namensschild.' },
  'nachts-wandler-bellini': { art: 'nacht', wer: 'Signora Bellini', sachen: ['schlafmaske', 'parfuem'], heikel: 'brille', safe: 'kette', bett: 'Auf dem Kissen liegt ein Morgenmantel aus Seide. Am Saum hängt Gras.' },
  'fahrt-wuttke': { art: 'rentner', wer: 'Herr Wuttke' },
  'gaeste-junggesellen': { art: 'englaender', wer: 'die Junggesellen', sachen: ['trikot', 'pfeife'], bett: 'Im Jacuzzi schwimmt ein aufblasbarer Flamingo mit Schleier. Auf dem Bett schläft keiner, es ist voller Hüte.' },
  'gaeste-fruehschwimmer': { art: 'sportler', wer: 'Frühschwimmer' }, 'gaeste-sportler': { art: 'sportler', wer: 'Sportler' }, 'gaeste-strandgast': { art: 'gast', wer: 'Strandgäste' }, 'gaeste-sportfans': { art: 'englaender', wer: 'Leute vom Sportplatz' },
  'einbruch-dombrowski': { art: 'gast', wer: 'Herr Dombrowski', sachen: ['pokal', 'foehn'], heikel: 'brille', safe: 'uhr', zahl: 'trikot', hemd: 'ein Kegelhemd vom Club „Gut Holz“', bett: 'Auf dem Bett liegt ein Kassenbuch: „Gut Holz, Vereinskasse“. Die letzte Seite ist mit Bleistift geführt.', bord: 'Auf dem Sideboard steht ein Kegelpokal. Er ist für den dritten Platz und trotzdem poliert.', denkt: 'Herr Dombrowski ist Kassenwart. Was im Verein gilt, gilt überall: die Nummer auf dem Hemd und das Jahr dazu.' },
  'einbruch-hagen': { art: 'paar', wer: 'Frau von Hagen', sachen: ['parfuem', 'fernglas'], heikel: 'brille', safe: 'kette', zahl: 'pass', bett: 'Das Bett hat eine eigene Tagesdecke von zu Hause. Auf dem Nachttisch liegt ein Opernglas, obwohl hier nur Minidisco läuft.', denkt: 'Frau von Hagen sagt ihr Alter nicht. Dem Safe schon: Tag und Monat, das Jahr bleibt geheim.' },
  'einbruch-koslowski': { art: 'englaender', wer: 'die Brüder Koslowski', sachen: ['trikot', 'teebeutel'], heikel: 'pass', zahl: 'trikot', hemd: 'ein Trikot vom Dartverein', bett: 'Zwei Betten, dazwischen eine Dartscheibe an der Wand. Die Wand drumherum sieht aus wie ein Sieb.', denkt: 'Die Brüder streiten über alles. Nur über die Nummer auf dem Hemd nicht.' },
};
const TAG_ART = [['rentner', 'rentner'], ['familie-gast', 'familie'], ['paar', 'paar'], ['englaender', 'englaender'], ['sportlich', 'sportler'], ['leser', 'leser'], ['kongress', 'kongress'], ['selfie', 'selfie'], ['nacht', 'nacht']];
const zwei = n => String(n).padStart(2, '0');
// Die vier Zahlen eines Zimmers (aus der Nummer, also immer gleich): Geburtstag im Pass, Datum hinter dem Foto, Rückennummer mit Jahr, Weckzeit am Spiegel
export function zahlen(nr) {
  const h = s => hashStr(`${s}${nr}`), dm = s => [1 + h(s) % 28, 1 + h(`${s}m`) % 12];
  const [d1, m1] = dm('pass'); let [d2, m2] = dm('foto'); if (d2 === d1 && m2 === m1) d2 = d2 % 28 + 1;
  const n = 1 + h('nr') % 23, j = [66, 74, 82, 90, 96, 99][h('jahr') % 6], st = 5 + h('std') % 4, mi = [0, 15, 30, 45][h('min') % 4];
  return { pass: { code: zwei(d1) + zwei(m1), text: `${d1}.${m1}.` }, foto: { code: zwei(d2) + zwei(m2), text: `${d2}.${m2}.` }, trikot: { code: zwei(n) + zwei(j), text: `Nummer ${n}, Saison ${j}` }, spiegel: { code: zwei(st) + zwei(mi), text: `${zwei(st)}:${zwei(mi)}` }, werk: { code: '0000', text: '0000' } };
}
export const SPUR_NAME = { pass: 'der Geburtstag aus dem Pass', foto: 'das Datum hinter dem Foto', trikot: 'Rückennummer und Jahr vom Hemd', spiegel: 'die Weckzeit vom Spiegel', werk: 'vier Nullen, wie ab Werk' };
const memo = new Map();
export function bewohner(nr) {
  if (memo.has(nr)) return memo.get(nr);
  const fig = BELEGUNG[nr]; if (!fig) return null;
  const def = REG.figuren.get(fig) || null, X = EIGEN[fig] || {}, art = X.art || TAG_ART.find(([t]) => def?.tags?.includes(t))?.[1] || 'gast', A = { hemd: 'ein Vereinstrikot', ...ART[art], ...X };
  const h = hashStr(`safe${nr}`), B = { nr, raum: raumVon(nr), w: figW(nr), fig, def, art, name: X.wer || A.wer, ...A, sachen: A.sachen.map(D), heikel: D(A.heikel), safe: D(A.safe), sats: 150 + h % 8 * 50, zahlen: zahlen(nr), balkon: null };
  B.code = B.zahlen[A.zahl].code;
  if (def) memo.set(nr, B); // vor dem Einhängen aller Pakete nichts merken
  return B;
}
const figW = nr => fluegel(nr);
export const zimmerVon = figId => ZIMMER.find(n => BELEGUNG[n] === figId) ?? (KRAEMER.includes(figId) ? ZIMMER.find(n => BELEGUNG[n] === 'familie-maita') : null) ?? null;
const KRAEMER = ['familie-joerg', 'familie-jana', 'familie-finn'];

// ---------- Tagesablauf: Wer laut Plan „weg“ ist (nicht in der Welt), ist auf dem Zimmer. Wer draußen zu sehen ist, dessen Zimmer ist leer ----------
const nachts = def => def.nachts || def.tags?.includes('tier') || def.tag.some(e => minuten(e.von) >= SPERRSTUNDE);
export function eintrag(def, k, min = k.l.min) { // wie figuren.js planIndex: der späteste Eintrag, dessen Zeit erreicht ist und dessen Bedingung gilt; bei gleicher Zeit der zuerst genannte
  if (!def) return null;
  if (min >= SPERRSTUNDE && !nachts(def)) return { weg: true };
  let best = null, bv = -1;
  for (const e of def.tag) { const v = minuten(e.von); if (v <= min && v > bv && (!e.wenn || gilt(e.wenn, k))) { best = e; bv = v; } }
  return best;
}
export const ALARM = 'weltlauf-feueralarm';
export function daheim(B, k, min = k.l.min) {
  if (k.l.ereignisse?.includes(ALARM) && min === k.l.min) return false; // Feueralarm: alle stehen am Sammelplatz
  const e = eintrag(B.def, k, min);
  return !e || !!e.weg || !!e.heim || e.ort === B.raum || /\.flur$/.test(e.ort || '');
}
// Wann sich das ändert (Minute des Urlaubstags), in Schritten von fünf Minuten; null = heute nicht mehr
export function wechsel(B, k) { const jetzt = daheim(B, k, k.l.min); for (let m = Math.floor(k.l.min / 5) * 5 + 5; m < TAG1; m += 5) if (daheim(B, k, m) !== jetzt) return m; return null; }
export const wo = (B, k) => { const e = eintrag(B.def, k); return e && !e.weg && e.ort ? e.ort : null; };
// Ein Satz über den Bewohner: wer, und bis wann das Zimmer leer bzw. besetzt ist
export function lage(B, k) {
  const da = daheim(B, k), w = wechsel(B, k);
  return da ? `${B.name}: auf dem Zimmer${w ? `, ab ${hhmm(w)} unterwegs` : ' bis morgen'}.` : `${B.name}: unterwegs${w ? `, zurück gegen ${hhmm(w)}` : ''}.`;
}

// ---------- Drei neue Bewohner (erfunden), mit ganzem Tag bei jedem Wetter ----------
const HEMD = zahlen(ERSTES).trikot.code; // was Herr Dombrowski am Pool erzählt, ist die Zahl seines Safes
const SCHOEN = { wetter: 'schoen' }, SALINAS = { ort: 'lobby-palace.salinas', platz: 'sitz' };
export const figuren = [
  { id: E('dombrowski'), name: 'Herr Dombrowski', zeigName: true, tags: ['gast'], look: { hemd: '#3F8EF5', haar: '#C9C9C9', hose: '#F4E8C8', brille: true },
    tag: [{ von: '05:30', weg: true }, { von: '08:30', ort: 'la-sal', platz: 'sitz', tut: 'frühstückt und rechnet dabei' },
      { von: '10:00', ort: 'pool-palace', platz: 'liege', haltung: 'liegt', wenn: SCHOEN, tut: 'liegt am Pool und zählt die Kegelkasse nach' }, { von: '10:00', ...SALINAS, tut: 'zählt bei Regen die Kegelkasse nach' },
      { von: '13:00', weg: true }, { von: '14:30', ort: 'pool-palace', platz: 'liege', haltung: 'liegt', wenn: SCHOEN, tut: 'schläft mit dem Kassenbuch auf dem Bauch' }, { von: '14:30', ...SALINAS, tut: 'liest das Kassenbuch noch einmal' },
      { von: '17:30', weg: true }, { von: '19:00', ort: 'la-sal', platz: 'sitz', tut: 'isst zu Abend' }, { von: '21:00', ...SALINAS, tut: 'trinkt ein Bier auf den Verein' }, { von: '22:30', weg: true }],
    rede: [{ wenn: { tut: 'schläft mit dem Kassenbuch auf dem Bauch' }, sagt: 'Er schnarcht im Dreivierteltakt. Unter der Liege liegt seine Zimmerkarte, auf dem Bauch das Kassenbuch.' },
      { wirkung: k => { lerne(k, 3104); }, sagt: ['Dombrowski, Kassenwart, Gut Holz. Wir haben die 3104, gleich neben Ihnen. Ich höre Ihren Fernseher. Gutes Programm.', 'Die Kasse stimmt. Auf den Pfennig. Den Pfennig gibt es nicht mehr, aber sie stimmt.', `Saison ${HEMD.slice(2)} war unser Jahr. Seitdem trage ich die ${+HEMD.slice(0, 2)}. Auf dem Hemd, im Herzen und überall, wo man eine Zahl braucht.`] }] },
  { id: E('hagen'), name: 'Frau von Hagen', zeigName: true, tags: ['gast'], look: { hemd: '#F4E8C8', haar: '#EDEDED', hut: 'stroh', brille: true },
    tag: [{ von: '05:30', weg: true }, { von: '09:30', ort: 'la-sal', platz: 'sitz', tut: 'frühstückt ein halbes Ei' }, { von: '11:00', ort: 'spa.empfang', platz: 'sitz', tut: 'wartet auf die Massage' }, { von: '13:00', weg: true },
      { von: '16:00', ...SALINAS, tut: 'trinkt Tee und beobachtet die Halle durchs Opernglas' }, { von: '18:00', weg: true }, { von: '20:00', ...SALINAS, tut: 'hört dem Pianisten zu' }, { von: '22:00', weg: true }],
    rede: [{ wirkung: k => { lerne(k, 7116); }, sagt: ['Von Hagen. Mit „von“. Ich wohne im Flügel siebentausend, ganz hinten, wegen der Ruhe. Es ist dort nicht ruhig.', 'Mein Alter? Der Tag und der Monat sind kein Geheimnis. Das Jahr geht niemanden etwas an.', 'Man hat mir die Perlen im Safe empfohlen. Ich trage sie also nicht. Wozu hat man sie dann.'] }] },
  { id: E('koslowski'), name: 'Brüder Koslowski', n: 2, zusammen: true, zeigName: true, tags: ['gast'], look: { hemd: '#2F6B4F', haar: '#6B4423' },
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'la-sal', platz: 'sitz', tut: 'frühstücken und streiten' }, { von: '10:30', weg: true }, { von: '15:00', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug' }, tut: 'schauen Dart und streiten' },
      { von: '18:30', weg: true }, { von: '19:30', ort: 'la-sal', platz: 'sitz', tut: 'essen und streiten' }, { von: '21:00', ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug' }, tut: 'werfen in Gedanken mit' }, { von: '23:30', weg: true }],
    plausch: [['Die Elf.', 'Die Elf trägt keiner. Wir tragen dieselbe, seit dem Jahr.'], ['Du hast den Safe zugemacht?', 'Mit unserer Nummer. Womit sonst.']],
    rede: [{ wirkung: k => { lerne(k, 9114); }, sagt: ['„Neuntausendeinhundertvierzehn. Er sagt immer vierzehn-neun.“ – „Weil es so auf dem Schlüssel steht.“', '„Vormittags sind wir auf dem Zimmer.“ – „Üben.“ – „Die Wand hält das aus.“'] }] },
];
