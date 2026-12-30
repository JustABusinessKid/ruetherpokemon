// Park-Welt, Paket „einzug“: die Familie. Drei gehen in der Gruppe, die anderen stehen bei jedem Schritt da, wo der Text sie etwas tun lässt (Ramona mit der Packung,
// Viktor im großen Bett). Je Ort eine Figur: So steht sie da, bevor man selbst da ist; innerhalb der Lounge und der Suite geht sie zu Fuß mit.
import { oeffne, aktuell, schritt, MIT, PERSONEN, WELTEN } from './schritt.js';

const HH = 'park-hafenhotel-og5';
// Je Auftritt (Ereignis) das Feld jeder Person: [x, y, Haltung]. Der spätere Auftritt steht vorn: Laufen kurz zwei, gilt er. Wer kein Feld hat, ist dort nicht dabei
const WO = {
  '-lounge': ['park-lounge', [
    ['einzug-transfer', { hildegard: [7, 9.7], christian: [13.2, 9.6], micha: [12.8, 8.4], viktor: [5.9, 9], ramona: [7.8, 8.4] }, 'wartet auf den Bus'],
    ['einzug-checkin', { hildegard: [13, 7.4], christian: [12.7, 9.5], micha: [17.4, 9.3], viktor: [18.6, 9.5], ramona: [12, 8.4] }, 'steht am Check-in'],
    ['einzug-buchung', { hildegard: [2, 7.4], christian: [5.6, 7.3], micha: [2.4, 8.8], viktor: [1, 10.95, 'sitzt'], ramona: [1.6, 9.8] }, 'steht an der Buchung'],
    ['einzug-nischen', { hildegard: [14.8, 3.5], christian: [5.4, 3.5], micha: [4.8, 4.8], viktor: [18.2, 3.4], ramona: [11.6, 4.6] }, 'schaut sich die Welten an'],
    ['einzug-ziehung', { hildegard: [12.3, 8.5], christian: [7.4, 8.3], micha: [13.5, 8.3], viktor: [13.4, 9.6], ramona: [8.1, 9.3] }, 'schaut der Losfee zu'],
    ['einzug-los', { hildegard: [3.3, 8.6], christian: [7.2, 9.3], micha: [5.4, 8.2], viktor: [1, 10.95, 'sitzt'], ramona: [2, 9.6] }, 'sitzt auf gepackten Koffern']]],
  '-tor': ['park.tor', [['einzug-uebergabe', { hildegard: [277, 392], christian: [284, 391], micha: [276, 391], viktor: [276, 393], ramona: [284, 393], moshe: [286, 392] }, 'schaut am Tor hoch']]],
  '': ['park.kesselplatz', [
    ['einzug-schluss', { hildegard: [277, 392], christian: [284, 391], micha: [276, 391], viktor: [276, 393], ramona: [284, 393], moshe: [286, 392] }, 'ist zur Übergabe gekommen', 'park.tor'],
    ['einzug-festakt', { hildegard: [252, 298], christian: [256.4, 296.4], micha: [251, 299], viktor: [258, 298], ramona: [259, 299], moshe: [248, 298] }, 'steht beim Festakt']]],
  '-suite': [`${HH}.suite-diele`, [
    ['einzug-leitstand', { hildegard: [12.2, 144.2], christian: [8.3, 144.3], micha: [12.4, 146], viktor: [13.5, 130.4, 'liegt'], ramona: [12, 137.1] }, 'sieht sich um'],
    ['einzug-suite', { hildegard: [13.9, 131.6], christian: [11.9, 131.9], micha: [7.2, 137], viktor: [13.5, 130.4, 'liegt'], ramona: [12, 137.1] }, 'sieht sich um']]],
  '-bahn': [null, [
    ['einzug-bahn-maschinen', { hildegard: [17, 8], christian: [21.7, 8], micha: [15.6, 9.7], viktor: [22.4, 9.8], ramona: [16.8, 9.4], moshe: [23.8, 8.6] }, 'will mitfahren', WELTEN.maschinen.ort],
    ['einzug-bahn-hafen', { hildegard: [1.9, 2.1], christian: [3.1, 2.1], micha: [1.9, 3], viktor: [3.1, 3], ramona: [4.5, 5.1], moshe: [2, 4.4] }, 'sitzt schon im Boot', WELTEN.hafen.ort],
    ['einzug-bahn-dschungel', { hildegard: [8.4, 6.4], christian: [7.1, 7], micha: [14.6, 6.4], viktor: [15.7, 7], ramona: [9.6, 7], moshe: [16.9, 6.4] }, 'will mitfahren', WELTEN.dschungel.ort],
    ['einzug-bahn-polar', { hildegard: [3.3, 12.6], christian: [7, 10.8], micha: [3.4, 14.6], viktor: [5, 11.6], ramona: [7, 15.4], moshe: [5, 15.4] }, 'will mitfahren', WELTEN.polar.ort]]],
  '-buero': ['park-gaenge.buero', [['einzug-buero', { hildegard: [271, 197.06, 'sitzt'], christian: [272, 194.25, 'sitzt'], micha: [274.9, 197.8] /* der rechte Stuhl steht hinter der Gruppe */ }, 'ist im Büro']]],
};
export const SZENEN_FAMILIE = [...new Set(Object.values(WO).flatMap(([, l]) => l.map(([szene]) => szene)))];

const WINTER = { kurz: false, aermel: true }; // Es ist Februar und liegt Schnee
// [Name, Kleidung, vor der Ziehung, nach dem Gewinn, nach der Taufe, am 28.2.]
const LEUTE = {
  hildegard: ['Hildegard', { hemd: '#7A4E8A', hose: '#3B3B46' }, '„Ein Los. In einer Süßigkeitentüte. Und wer wischt das nachher auf?“', '„Ein Freizeitpark. Und wer macht die Fenster?“', '„Ein Freizeitpark. Und wer macht die Fenster?“', '„Einen Februar lang, und keiner hat einmal Nein zu Kuchen gesagt. Ich bin zufrieden.“'],
  christian: ['Christian', { hemd: '#28282F', hose: '#28282F' }, '„Getränke frei. Dafür fliege ich überhaupt nur.“', '„Vier Welten, zwei Hotels, und unterschreiben musste nur ich. So mag ich das.“', '„Rütherland. Das klingt wie ein Land. Dann kann man auch Steuern nehmen.“', '„Ich habe das Schild behalten. Und den Hebel. Und das Tor, im Grunde.“'],
  micha: ['Micha', { hemd: '#3E5C76', hose: '#2F3644' }, '„Die Gewinnchance liegt bei eins zu ziemlich vielen. Ich hab’s überschlagen.“', '„Ein Park zahlt sich nach elf Jahren ab. Oder in einem Monat, wenn man ihn nicht bezahlt hat.“', '„Ein Park zahlt sich nach elf Jahren ab. Oder in einem Monat, wenn man ihn nicht bezahlt hat.“', '„Ich habe eine Tabelle gemacht. Sie hat einen eigenen Ordner.“'],
  viktor: ['Viktor', { hemd: '#5C4636', hose: '#3B3B46' }, '„Das WLAN hier heißt Lounge. Das Passwort auch.“', '„Gewonnen. Cool. Muss man da jetzt hin?“', '„WLAN geht im ganzen Park. Sogar im Wasserfall. Ich hab’s probiert.“', '„Ich war einen Monat draußen. Also, in Hallen. Zählt.“'],
  ramona: ['Ramona', { hemd: '#C2456E', hose: '#3B3B46' }, '„Das ist die Familienpackung. Für unterwegs. Für mich unterwegs.“', '„Ich hab noch eine Packung. Da ist bestimmt ein Schloss drin.“', '„Ich hab noch eine Packung. Da ist bestimmt ein Schloss drin.“', '„Die Kassiererinnen kennen mich alle mit Namen. Das ist Heimat.“'],
  moshe: ['Moshe', { hemd: '#28282F', hose: '#28282F' }, '„Ich war vor euch da. Ich bin immer vor euch da.“', '„Ich war vor euch da. Ich bin immer vor euch da.“', '„Echte Buchstaben aus dem alten Schild. Das I ist schon weg, das L geht gleich.“', '„Ein Monat VIP-Pakete. Ich habe jetzt mehr Kunden als Geduld.“'],
};
const BUCHSTABEN = { wenn: k => k.s.flags['eigentuemer-umbenannt'] && !k.s.tasche['einzug-buchstabe'], sagt: '„Echte Buchstaben vom alten Schild. Das I ist schon weg. Zwei sogar.“', wahl: [{ text: 'Das G, für 900 Sats', kostet: { sats: 900 }, wirkung: { gib: { 'einzug-buchstabe': 1 }, laune: 3 }, sagt: '„Guter Buchstabe. Steht auch für Gewährleistung. Gibt es keine.“' }, { text: 'Danke, wir haben jetzt ein eigenes' }] };
const PACKUNG = { wenn: k => schritt(k) === 1, sagt: '„Hier muss das Los drin sein. Ich bin gerade bei den gelben.“', wahl: [{ text: 'Zeig mal her', wirkung: k => oeffne(aktuell(k).rede, k, { gleich: true }) }, { text: 'Lass dir Zeit' }] };
const rede = (p, [, , vorher, gewonnen, getauft, schluss]) => [{ wenn: { ereignis: 'einzug-schluss' }, sagt: schluss }, ...(p === 'moshe' ? [BUCHSTABEN] : p === 'ramona' ? [PACKUNG] : []),
  { sagt: k => (k.s.flags['eigentuemer-umbenannt'] ? getauft : schritt(k) < 3 ? vorher : gewonnen) }];

export const figuren = Object.entries(WO).flatMap(([ort, [stelle, szenen]]) => PERSONEN.filter(p => szenen.some(([, wo]) => wo[p])).map(p => ({
  id: `einzug-f-${p}${ort}`, name: LEUTE[p][0], gesicht: p, nachts: true, look: { ...WINTER, ...LEUTE[p][1] }, rede: rede(p, LEUTE[p]),
  tag: [{ von: '05:30', weg: true }, ...szenen.filter(([, wo]) => wo[p]).map(([szene, { [p]: [x, y, haltung] }, tut, da]) => ({ von: '05:31', wenn: { alle: [{ ereignis: MIT(p) }, { ereignis: szene }] }, ort: da || stelle, at: [x - 0.9, y] /* wer mit neben geht, steht im Rahmen 0,9 Felder rechts von at */, tut,
    ...(haltung && { haltung }), neben: `einzug-f-hildegard${ort}` /* gemeinsam los: höchstens vier Sekunden nach der Gruppe */ }))],
})));
