// Park-Welt, Paket „einzug“: vom Gewinnlos bis zum Festakt. Die Gespräche der Schritte 1, 2, 7 und 8 (3 bis 6 führt das Paket lounge) und wer dabei zu sehen ist.
import { gib, nimm, wirke } from '../../ibiza/kern.js';
import { AN, ST, LETZTER, MIT, PERSONEN, SZENEN, aktuell, oeffne, parkName, redeZu, schritt, szeneAn, taufe, weiter } from './schritt.js';

const B = n => `park/einzug/${n}`, vor = von => k => { weiter(k, von); };
export const PFIFF = [{ f: 880, t: 0.12, type: 'sine' }, { f: 1175, f2: 1100, t: 0.6, type: 'sine' }], RATTERN = Array.from({ length: 8 }, (_, i) => ({ f: 95 + (i % 2) * 40, t: 0.09, type: 'square', g: 0.12 }));

// ---------- Ankunft überspringen: alles so, als wäre man durch ----------
const zeile = (k, l) => l[Math.floor(k.l.min / 7) % l.length];
const zumTor = k => (k.karte === 'park-lounge' || !k.karte ? wirke({ versetze: { karte: 'park', at: [280, 392] } }, k) : k);
export const ueberspringen = { text: 'Ankunft überspringen', wirkung: k => {
  if (!schritt(k)) return;
  gib(k.s, 'generalschluessel', 1); gib(k.s, 'einzug-urkunde', 1); gib(k.s, 'einzug-mappe', 1); nimm(k.s, 'einzug-los', 1);
  const alt = aktuell(k); delete k.s.flags[AN]; delete k.s.flags['ziel-ort'];
  k.s.flags['eigentuemer-umbenannt'] = true; k.s.flags['einzug-schild'] = 1; k.s.flags[ST] = 1; taufe(k);
  wirke({ kennt: ['park.tor', 'park.kesselplatz', '@zimmer'], tagebuch: 'Einen Freizeitpark gewonnen, umgetauft und eröffnet. Ging schnell.', ...(alt?.szene && { loese: { [alt.szene]: 3 } }) }, k); zumTor(k);
}, sagt: 'Gewonnen, unterschrieben, umgetauft. Der Park heißt jetzt Rütherland und ist offen. Der Generalschlüssel steckt in der Tasche.' };

// ---------- 1: Ramonas Packung ----------
const LOS = { name: 'Ramona', gesicht: 'ramona', ohneMerk: true, rede: [
  { sagt: 'Flughafen Frankfurt, Lounge. Auf Ramonas M&M-Packung stand: „Großes Gewinnspiel. Ziehung heute, Getränke frei.“ Christian hat nur das Ende gelesen. „Das Los soll in der Packung sein“, sagt Ramona. „Ich bin gerade bei den gelben.“', wahl: [
    { text: 'Auskippen und suchen', weiter: 'los', dauert: 1, wirkung: { gib: { 'einzug-mms': 1 }, laune: 3, ton: 'throw', effekt: ['#F2C94C', '#3F8EF5', '#E0634C'].map(farbe => ({ art: 'fliegt', gruppe: true, was: 'ball', farbe, n: 6, r: 2, pfuetze: false })) } },
    { text: 'Aufessen, bis das Los kommt', weiter: 'los', dauert: 4, wirkung: { satt: 25, laune: 2, zaehle: 'einzug-aufgegessen' } },
    ueberspringen] },
  { id: 'los', nur: true, wirkung: { gib: { 'einzug-los': 1 }, ton: 'coin' }, sagt: k => `${k.s.zaehler['einzug-aufgegessen'] ? 'Ganz unten in der leeren Packung' : 'Zwischen zwei blauen, unter dem Couchtisch,'} klebt ein Los. Nummer 274. Hauptgewinn: ein Freizeitpark, ein Februar lang. Trostpreis: ein Schlüsselanhänger. Hildegard: „Junge, hoffentlich der Anhänger. Den kann man wenigstens abstauben.“`, wahl: [
    { text: 'Zur Losfee, da vorn am Modell', wirkung: [{ wirkung: vor(1) }, { wirkung: { reise: { ort: 'park-lounge.parkmodell', name: 'Ziehung', at: { karte: 'park-lounge', x: 10.5, y: 9.5 } } } }] },
    { text: 'Nur kurz sitzen bleiben', wirkung: vor(1), sagt: 'Die Losfee klopft auf ihre Trommel. Sie hat Zeit. Oben links steht, wie es weitergeht.' }] }] };

// ---------- 2: Ziehung ----------
const FEE = { name: 'Gitti Glück, Losfee', bild: B('losfee'), ohneMerk: true, rede: [
  { sagt: '„Gitti Glück, Losfee, seit 22 Jahren. Drei Kugeln, eine Nummer, ein Freizeitpark. Wer hat ein Los?“ In der Lounge sitzen vier Leute. Drei schlafen.', wahl: [{ text: 'Wir. Nummer 274.', weiter: 'eins' }, { text: 'Und wenn keiner gewinnt?', weiter: 'keiner' }, ueberspringen] },
  { id: 'keiner', nur: true, sagt: '„Dann ziehe ich nächstes Jahr wieder. Das geht seit 22 Jahren so. Ich hätte gern mal Feierabend.“', wahl: [{ text: 'Dann drehen Sie mal.', weiter: 'eins' }] },
  { id: 'eins', nur: true, wirkung: { ton: RATTERN, effekt: { art: 'steigt', was: 'stern', at: [10, 8], karte: 'park-lounge', n: 3 } }, sagt: 'Die Trommel rattert. Klack. „Erste Kugel: die Zwei.“ Viktor schaut kurz vom Handy hoch.', wahl: [{ text: 'Weiter', weiter: 'zwei' }] },
  { id: 'zwei', nur: true, wirkung: { ton: RATTERN, effekt: { art: 'steigt', was: 'stern', at: [10, 8], karte: 'park-lounge', n: 6 } }, sagt: '„Zweite Kugel: die Sieben.“ Ramona hat aufgehört zu kauen. Das kommt sonst nur nachts vor.', wahl: [{ text: 'Weiter', weiter: 'drei' }] },
  { id: 'drei', nur: true, wirkung: { ton: [{ f: 620, f2: 300, t: 0.2, type: 'sine' }, { f: 420, f2: 220, t: 0.2, type: 'sine' }, { f: 260, f2: 160, t: 0.3, type: 'sine' }], effekt: { art: 'fliegt', at: [10, 8], karte: 'park-lounge', was: 'ball', farbe: '#FFFFFF', n: 1, r: 3, pfuetze: false } }, sagt: 'Die dritte Kugel springt aus der Trommel, hüpft über den Teppich und rollt unter das Parkmodell. „Moment“, sagt Gitti. „Das ist in 22 Jahren nicht passiert.“', wahl: [
    { text: 'Unter das Modell kriechen', dauert: 2, weiter: 'vier', wirkung: { laune: 3, zaehle: 'einzug-gekrochen' } },
    { text: 'Hildegard angelt sie mit dem Regenschirm', dauert: 1, weiter: 'vier' }] },
  { id: 'vier', nur: true, wirkung: { ton: 'win', laune: 8, nimm: { 'einzug-los': 1 }, effekt: [{ art: 'jubelt', gruppe: true, r: 8 }, { art: 'steigt', was: 'stern', gruppe: true, n: 12 }] }, sagt: k => `${k.s.zaehler['einzug-gekrochen'] ? 'Staub, ein Keks von 2014 und die Kugel.' : 'Ein Haken, ein Ruck. Sie hat das schon öfter gemacht.'} Die Vier. „274! Der Freizeitpark Imaginelane! Vier Welten, vierzehn Fahrgeschäfte, zwei Hotels, 395 Angestellte. Einen Februar lang!“ Eine Frau in Reihe zwei wacht auf und klatscht.`, wahl: [
    { text: 'Christian unterschreibt', weiter: 'unterschrift', wirkung: { gib: { 'einzug-urkunde': 1 } } }] },
  { id: 'unterschrift', nur: true, sagt: 'Christian unterschreibt, ohne die Rückseite zu lesen. Damit ist er Parkleiter. „Was kostet das im Unterhalt?“ – „Das steht hinten drauf.“ Gitti packt die Trommel ein. „Sehen Sie sich die vier Nischen da oben an. Das gehört jetzt alles Ihnen.“', wirkung: { tagebuch: 'Los Nummer 274. Wir haben einen Freizeitpark gewonnen. Christian hat unterschrieben, ohne umzudrehen.' }, wahl: [{ text: 'Zu den vier Welten', wirkung: vor(2) }] }] };

// ---------- 7: Übergabe am Stahltor ----------
const ROST = { name: 'Eberhard von Rost, Direktion', bild: B('rost'), ohneMerk: true, rede: [
  { sagt: '„Familie Rüther?“ Er schaut an euch vorbei, ob noch jemand kommt. „Eberhard von Rost, Direktion, 41 Jahre. Frau Kessel, Herr Kolben. Ein Februar, bitte sehr.“', wahl: [
    { text: 'Und der Schlüssel?', weiter: 'schluessel' }, { text: 'Warum verlost man einen Park?', weiter: 'warum' }, ueberspringen] },
  { id: 'warum', nur: true, sagt: 'Von Rost sieht zu Frau Kessel. Frau Kessel sieht auf den Boden. „Wir verlosen den Februar“, sagt sie. „Den Februar.“', wahl: [{ text: 'Und der Schlüssel?', weiter: 'schluessel' }] },
  { id: 'schluessel', nur: true, wirkung: k => { if (!k.s.tasche.generalschluessel) wirke({ gib: { generalschluessel: 1 }, ton: 'coin' }, k); }, sagt: 'Frau Kessel legt Christian den Generalschlüssel in die Hand. „Öffnet jede Tür. Auch die, die wie Felsen aussehen. Bitte nicht an Gäste verleihen.“ Viktor hat ihn schon fotografiert.', wahl: [{ text: 'Dann schließen wir auf.', weiter: 'wartung' }] },
  { id: 'wartung', nur: true, sagt: 'Herr Kolben schlägt ein dickes Buch auf. „Aufschließen? Im Februar ist Wartung. Der Park ist zu. 28 Tage Öl, Fett und Ruhe, jedes Jahr. Was dachten Sie, warum der Februar zu gewinnen war?“ Hinter euch stehen schon Leute mit Eintrittskarten. Irgendwer hat die Kasse angelassen.', wahl: [
    { text: '„Wartung ist Umsatzverlust.“', weiter: 'hebel', wirkung: { flag: { 'einzug-wartung': 'gestrichen' } }, sagt: 'Christian streicht den Februar durch. Mit Kugelschreiber, in einem gebundenen Buch. Herr Kolben muss sich setzen.' },
    { text: '„Wartung machen wir nachts.“', weiter: 'hebel', wirkung: { flag: { 'einzug-wartung': 'nachts' } }, sagt: 'Micha schreibt „nachts“ neben jeden der 28 Tage. Herr Kolben zählt mit. „Nachts“, sagt er. „Das hat noch keiner gesagt.“' },
    { text: '„Was genau muss denn gewartet werden?“', weiter: 'liste' }] },
  { id: 'liste', nur: true, sagt: '„Alles.“ Er blättert. Er blättert lange. „Es läuft aber auch so“, sagt Frau Kessel leise.', wahl: [{ text: '„Dann ist die Wartung abgesagt.“', weiter: 'hebel', wirkung: { flag: { 'einzug-wartung': 'gelesen' } }, sagt: 'Christian klappt das Buch zu. Es staubt.' }] },
  { id: 'hebel', nur: true, sagt: 'Von Rost zeigt auf einen Hebel am linken Turm. „Dann machen Sie auf. Sechs Sekunden. Finger weg von den Zahnrädern.“', wahl: [{ text: 'Hebel umlegen', weiter: 'auf', wirkung: [{ wirkung: k => { k.s.flags['einzug-tor'] = Math.round(k.l.ms); } }, { wirkung: { ton: [...RATTERN, ...PFIFF], effekt: { art: 'bebt', ms: 900 }, laune: 6 } }] }] },
  { id: 'auf', nur: true, sagt: 'Sieben Zahnräder drehen sich. Dampf zischt aus beiden Türmen, irgendwo pfeift ein Kessel. Der Park ist offen. Im Februar. Von Rost nimmt den Hut ab. „Am Kesselplatz wartet das Personal. Es gibt einen Festakt. Und einen Zettel mit Namen.“', wirkung: k => { wirke({ tagebuch: `Wartung abgesagt, Stahltor geöffnet. ${parkName(k)} hat im Februar auf.`, kennt: ['park.tor', 'park.kesselplatz'] }, k); }, wahl: [
    { text: 'Zum Kesselplatz laufen', wirkung: [{ wirkung: vor(7) }, { wirkung: { reise: { ort: 'park.kesselplatz', name: 'Festakt', at: { karte: 'park', x: 255.5, y: 299.5 } } } }] },
    { text: 'Erst mal schauen', wirkung: vor(7), sagt: 'Der Festakt fängt ohne euch nicht an. Die goldenen Fußspuren führen hin.' }] }] };

// ---------- 8: Festakt ----------
const heisstJetzt = { weiter: 'enthuellt' };
const enthuellen = k => { k.s.flags['eigentuemer-umbenannt'] = true; taufe(k); wirke({ ton: 'win', laune: 10, kennt: '@zimmer', tagebuch: 'Der Park heißt jetzt Rütherland. Das R ist größer als der Rest.', effekt: [{ art: 'jubelt', at: [255, 298], karte: 'park', r: 14, ms: 5000 }, ...['#F2C94C', '#E0634C', '#3FC1B0'].map(farbe => ({ art: 'fliegt', at: [255, 296], karte: 'park', was: 'ball', farbe, n: 10, r: 6, ms: 3400, pfuetze: false }))] }, k); };
const FESTAKT = { name: 'Festakt', bild: B('rost'), ohneMerk: true, rede: [
  { sagt: 'Eine Bühne, eine Kapelle, das halbe Personal. Von Rost am Mikrofon: „Der neue Eigentümer sagt traditionell ein paar Worte. Traditionell wenige.“', wahl: [
    { text: 'Christian redet über Umsatz', weiter: 'name', wirkung: { flag: { 'einzug-rede': 'umsatz' }, effekt: { art: 'ruft', at: [255, 295], karte: 'park', text: 'Geschenke zahlen Eintritt!' } }, sagt: '„Dieser Park ist ein Geschenk. Der Eintritt ist es nicht.“ Die Kapelle spielt aus Versehen an der richtigen Stelle.' },
    { text: 'Christian redet über Familie', weiter: 'name', wirkung: { flag: { 'einzug-rede': 'familie' }, laune: 3, effekt: { art: 'steigt', was: 'herz', at: [255, 295], karte: 'park', n: 6 } }, sagt: '„Ohne meine Familie stünde ich nicht hier.“ Er schaut zu Viktor. „Ohne einige schon eine Stunde früher.“ Hildegard ruft, er soll die Jacke zumachen.' },
    { text: 'Christian sagt nur „Auf.“', weiter: 'name', wirkung: { flag: { 'einzug-rede': 'auf' }, ton: 'bells', effekt: { art: 'jubelt', at: [255, 298], karte: 'park', r: 12 } }, sagt: '„Auf.“ Das war die ganze Rede. Sie bekommt den längsten Applaus in 41 Jahren.' },
    ueberspringen] },
  { id: 'name', nur: true, sagt: 'Dann der Zettel. „Imaginelane“, sagt Christian. „Das kann hier keiner aussprechen. Wie heißt der Laden ab heute?“', wahl: [
    { text: 'Rütherland', ...heisstJetzt },
    { text: 'Christianopolis', weiter: 'nein', wirkung: { flag: { 'einzug-vorschlag': 'christianopolis' } } },
    { text: 'Ramonas Schokoparadies', weiter: 'nein', wirkung: { flag: { 'einzug-vorschlag': 'schoko' } } },
    { text: 'Imaginelane bleibt', weiter: 'nein', wirkung: { flag: { 'einzug-vorschlag': 'alt' } } }] },
  { id: 'nein', nur: true, sagt: k => ({ christianopolis: 'Hildegard: „Setz dich hin.“ Der Vorschlag ist vom Tisch.', schoko: 'Ramona ist dafür. Micha rechnet aus, was allein die Buchstaben kosten. Ramona ist nicht mehr dafür.', alt: 'Christian versucht es noch dreimal. Imä. Imatsch. Imagi. „Siehst du“, sagt er.' })[k.s.flags['einzug-vorschlag']] || 'Keiner klatscht.', wahl: [{ text: 'Dann eben Rütherland', ...heisstJetzt }] },
  { id: 'enthuellt', nur: true, wirkung: enthuellen, sagt: 'Das Tuch fällt: RÜTHERLAND. Das R ist größer als der Rest, darauf hat Christian bestanden. Von Rost wischt sich etwas aus dem Auge. „Dampf“, sagt er.', wahl: [{ text: 'Und das Schild am Tor?', weiter: 'schild' }] },
  { id: 'schild', nur: true, wirkung: k => { k.s.flags['einzug-schild'] = Math.round(k.l.ms); wirke({ ton: [{ f: 220, t: 0.15, type: 'square', g: 0.12 }, { f: 220, t: 0.15, type: 'square', g: 0.12 }, ...PFIFF] }, k); }, sagt: 'Am Stahltor lassen zwei Monteure das alte Schild an Ketten herunter und ziehen das neue hoch. Ab jetzt steht es überall. Moshe hat das alte schon gekauft. Er verkauft es einzeln.', wahl: [
    { text: 'Erst mal in die Suite. Uwe fährt euch.', wirkung: [{ wirkung: vor(LETZTER) }, { wirkung: { dauert: 4, versetze: { karte: 'park', at: [156, 141] } } }], sagt: 'Uwe hält vor dem Hafenhotel. Zimmer 528, fünfter Stock, die ganze Etage ist für euch.' },
    { text: 'Wir laufen, einmal quer durch', wirkung: vor(LETZTER), sagt: 'Den Fußspuren nach, durch die Hafenstadt zum Hafenhotel. Zimmer 528, fünfter Stock.' }] }] };

for (const [id, r] of [['an-1', LOS], ['an-2', FEE], ['an-7', ROST], ['an-8', FESTAKT]]) redeZu(id, r);

// ---------- Wer dabei zu sehen ist ----------
// Ein Auftritt: nur da, solange das Ereignis läuft, und dann sofort an seinem Feld (von 05:31: Bei gleicher Zeit gälte der erste Eintrag)
export const auftritt = (szene, ort, at, tut, mehr = {}) => [{ von: '05:30', weg: true }, { von: '05:31', wenn: { ereignis: szene }, ort, at, tut, ...mehr }];
const BAR = 'park-lounge.parkmodell', TOR = 'park.tor', PLATZ = 'park.kesselplatz';
// Wer auf einen wartet, ruft, wenn man in die Nähe kommt, und das Gespräch geht auf
export const ruft = (id, sagt, r = 4) => [{ r, einmal: 'besuch', wenn: k => aktuell(k)?.id === id, sagt, wirkung: k => oeffne(aktuell(k).rede, k) }];
// Eberhard von Rost, je Auftritt eine Figur: So steht er da, bevor man selbst da ist
export const rost = (id, szene, ort, at, tut, schrittId, sagt, r, rede) => ({ id, name: 'Eberhard von Rost', zeigName: true, nachts: true, bild: B('rost'), tag: auftritt(szene, ort, at, tut), nah: ruft(schrittId, sagt, r),
  rede: [{ wenn: k => aktuell(k)?.id === schrittId, sagt: 'Von Rost räuspert sich.', wahl: [{ text: 'Es kann losgehen.', tun: { rede } }, { text: 'Gleich' }] }, { sagt: '„Gehen Sie nur. Ich schaue noch einen Moment.“' }] });
const LEUTE = [['kessel', 'Hedwig Kessel, Direktion', [282, 390], [257, 295], [282, 390]], ['kolben', 'Anton Kolben, Direktion', [278, 390], [253, 295], [278, 390]]]; // je Auftritt ihr Feld: Übergabe, Festakt, Finale
const SAETZE = {
  kessel: ['„Der Park läuft wie ein Uhrwerk. Sie dürfen ihn nur nicht aufziehen.“', '„Ich habe den Namen damals ausgesucht. Niemand konnte ihn aussprechen. Niemand hat etwas gesagt.“'],
  kolben: ['„28 Tage Wartung. Jedes Jahr. Seit 41 Jahren.“ Er streichelt das Buch.', '„Achten Sie auf Ventil neun. Mehr sage ich nicht. Achten Sie einfach drauf.“'],
};
const STEHT = { hildegard: [252, 298], christian: [255, 295], micha: [251, 299], viktor: [258, 298], ramona: [259, 299], moshe: [248, 298] }, AMTOR = { hildegard: [277, 392], christian: [284, 391], micha: [276, 391], viktor: [276, 393], ramona: [284, 393], moshe: [286, 392] };
const FAMILIE = {
  hildegard: ['Hildegard', '„Ein Freizeitpark. Und wer macht die Fenster?“', '„28 Tage, und keiner hat einmal Nein zu Kuchen gesagt. Ich bin zufrieden.“'],
  christian: ['Christian', '„Rütherland. Das klingt wie ein Land. Dann kann man auch Steuern nehmen.“', '„Ich habe das Schild behalten. Und den Hebel. Und das Tor, im Grunde.“'],
  micha: ['Micha', '„Ein Park zahlt sich nach elf Jahren ab. Oder in einem Monat, wenn man ihn nicht bezahlt hat.“', '„Ich habe eine Tabelle gemacht. Sie hat einen eigenen Ordner.“'],
  viktor: ['Viktor', '„WLAN geht im ganzen Park. Sogar im Wasserfall. Ich hab’s probiert.“', '„Ich war 28 Tage draußen. Also, in Hallen. Zählt.“'],
  ramona: ['Ramona', '„Ich hab noch eine Packung. Da ist bestimmt ein Schloss drin.“', '„Die Kassiererinnen kennen mich alle mit Namen. Das ist Heimat.“'],
  moshe: ['Moshe', '„Echte Buchstaben aus dem alten Schild. Das I ist schon weg, das L geht gleich.“', '„Ein Monat VIP-Pakete. Ich habe jetzt mehr Kunden als Geduld.“'],
};
const rnd = (i, n) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % n; // fester Platz und Kittel je Zuschauer
const GAESTE = Array.from({ length: 16 }, (_, i) => [(i % 2 ? 258 : 246) + (i >> 1) % 4 * 1.5 + rnd(i, 0.6), 299.4 + (i >> 3) * 1.3 + rnd(i + 40, 0.5)]).map((at, i) => ({ /* zwei Blöcke, dazwischen steht die Familie */ id: `einzug-personal-${i + 1}`, name: 'Personal', nachts: true, tags: ['einzug-fest'],
  look: { hemd: ['#6B4A2A', '#2F6B4F', '#3F8EF5', '#B03B2B', '#28282F', '#F2C94C'][i % 6], hose: '#28282F', kurz: false, hut: i % 5 === 0 ? 'kappe' : null }, tag: auftritt('einzug-festakt', PLATZ, at, 'steht beim Festakt', i % 4 === 1 ? { als: { bewegt: 'winkt' } } : {}),
  rede: [{ sagt: ['„Der alte Chef hat nie geredet. Der neue nur kurz. Ich mag beide.“', '„Februar. Offen. Meine Frau glaubt mir das nicht.“', '„Rütherland. Passt auf die Jacke, haben sie gesagt. Es passt nicht auf die Jacke.“', '„Ich mache hier die Ventile. Neun ist beleidigt.“'][i % 4], wahl: [{ text: 'Auf gute Zusammenarbeit', wirkung: { laune: 1, effekt: { art: 'steigt', was: 'herz' } }, sagt: 'Er nickt. Jemand vom Personal hat gerade zum ersten Mal genickt.' }, { text: 'Weitermachen' }] }] }));
export const figuren = [
  { id: 'einzug-losfee', name: 'Gitti Glück, Losfee', zeigName: true, nachts: true, bild: B('losfee'), tag: auftritt('einzug-ziehung', BAR, [10, 8], 'dreht die Lostrommel'), nah: ruft('an-2', 'Ein Los? Hat hier jemand ein Los?', 3), rede: [{ wenn: k => schritt(k) === 2, sagt: '„Na endlich. Ein Los.“', wahl: [{ text: 'Zeigen', tun: { rede: FEE } }] }, { sagt: '„Erst das Los suchen. In der Packung, Schätzchen, nicht darunter.“' }] },
  rost('einzug-rost', 'einzug-uebergabe', TOR, [280, 390], 'wartet am Tor', 'an-7', 'Da kommt jemand. Pünktlich. Das fängt gut an.', 5, ROST),
  rost('einzug-rost-fest', 'einzug-festakt', PLATZ, [256, 295], 'steht am Mikrofon', 'an-8', 'Test. Test. Der Eigentümer ist da!', 6, FESTAKT),
  ...['einzug-uebergabe', 'einzug-festakt', 'einzug-schluss'].flatMap((szene, i) => LEUTE.map(([id, name, ...wo]) => ({ id: `einzug-${id}${['', '-fest', '-schluss'][i]}`, name, nachts: true, bild: B(id), tag: auftritt(szene, i === 1 ? PLATZ : TOR, wo[i], i === 1 ? 'steht auf der Bühne' : 'wartet am Tor'), rede: [{ sagt: SAETZE[id][i ? 1 : 0] }] }))),
  ...PERSONEN.map(p => ({ id: `einzug-f-${p}`, name: FAMILIE[p][0], gesicht: p, nachts: true, tag: [{ von: '05:30', weg: true }, { von: '05:31', wenn: { alle: [{ ereignis: MIT(p) }, { ereignis: 'einzug-schluss' }] }, ort: TOR, at: AMTOR[p], tut: 'ist zur Übergabe gekommen' }, { von: '05:31', wenn: { alle: [{ ereignis: MIT(p) }, { ereignis: 'einzug-festakt' }] }, ort: PLATZ, at: STEHT[p], tut: 'steht beim Festakt' }],
    rede: [{ wenn: { ereignis: 'einzug-schluss' }, sagt: FAMILIE[p][2] }, ...(p === 'moshe' ? [{ wenn: k => k.s.flags['eigentuemer-umbenannt'] && !k.s.tasche['einzug-buchstabe'], sagt: '„Echte Buchstaben vom alten Schild. Das I ist schon weg. Zwei sogar.“', wahl: [{ text: 'Das G, für 900 Sats', kostet: { sats: 900 }, wirkung: { gib: { 'einzug-buchstabe': 1 }, laune: 3 }, sagt: '„Guter Buchstabe. Steht auch für Gewährleistung. Gibt es keine.“' }, { text: 'Danke, wir haben jetzt ein eigenes' }] }] : []), { sagt: FAMILIE[p][1] }] })),
  ...[0, 1, 2, 3].map(i => ({ id: `einzug-kapelle-${i + 1}`, name: 'Werkskapelle', nachts: true, look: { hemd: '#B03B2B', hose: '#28282F', kurz: false, hut: 'kappe' }, tag: auftritt('einzug-festakt', PLATZ, [261 + i % 2 * 1.4, 295 + (i >> 1) * 1.2], 'spielt', { als: { bewegt: 'wippt' } }), rede: [{ sagt: '„Wir können zwei Stücke. Das zweite ist das erste, aber langsamer.“', wahl: [{ text: 'Das zweite, bitte', wirkung: { ton: [{ f: 392, t: 0.25 }, { f: 494, t: 0.25 }, { f: 587, t: 0.4 }, { f: 494, t: 0.25 }, { f: 392, t: 0.5 }], laune: 2, effekt: { art: 'steigt', was: 'note', n: 6 } }, sagt: 'Sie spielen. Es ist wirklich das erste.' }, { text: 'Danke' }] }] })),
  // Der Schilderwechsel hat Hände: Sie stehen an den Ketten, solange der Festakt läuft
  ...[276, 283].map((x, i) => ({ id: `einzug-monteur-${i + 1}`, name: 'Monteur', nachts: true, look: { hemd: '#F2C94C', hose: '#3F5E8C', kurz: false, hut: 'kappe' }, tag: auftritt('einzug-festakt', TOR, [x, 388], 'zieht an der Kette'), rede: [{ sagt: '„Elf Buchstaben runter, zehn rauf. Das nenn ich Fortschritt.“' }] })),
  ...GAESTE,
];
// Ramonas Packung liegt auf dem Couchtisch, bis das Los gefunden ist
export const punkte = [{ id: 'einzug-packung', karte: 'park-lounge', at: [3.5, 10.5], name: 'Ramonas M&M-Packung', art: 'ansehen', zeichen: 'lupe', wenn: k => schritt(k) === 1, rede: LOS.rede }];
export const ereignisse = [...SZENEN, ...PERSONEN.map(MIT)].map(id => ({ id, name: 'Auftritt', chance: 0, still: true, dauer: 900 }));
export const anreise = { zeit: '10:00', ort: { karte: 'park-lounge', x: 4, y: 9 }, wirkung: k => { nimm(k.s, 'generalschluessel', k.s.tasche.generalschluessel || 0); k.s.flags[AN] = 1; wirke({ nie: 'ankunft-da', kennt: 'park-lounge' }, k); szeneAn(k); } };
export const dinge = {
  'einzug-los': { name: 'Los Nummer 274', text: 'Klebt noch. Riecht nach Schokolade.', stapel: 1, bild: B('los') },
  'einzug-mms': { name: 'M&Ms, einmal ausgekippt', text: 'Nach Farben sortiert. Und nach Teppich.', stapel: 1, bild: B('mms'), benutzen: { wirkung: { satt: 14, laune: 4 }, sagt: 'Die blauen waren unter dem Couchtisch. Schmecken auch so.' } },
  'einzug-buchstabe': { name: 'Ein G vom alten Schild', text: 'Blass, rostig, echt. Moshe hat die Echtheit selbst bescheinigt.', stapel: 1, bild: B('buchstabe') },
  'einzug-urkunde': { name: 'Gewinnurkunde', text: 'Ein Freizeitpark, ein Februar. Die Rückseite ist sehr klein bedruckt.', stapel: 1, bild: B('urkunde'), benutzen: { bleibt: true, sagt: k => zeile(k, ['Rückseite, Absatz 41: „Der Gewinner haftet für Dampf.“', 'Rückseite, Absatz 12: „Tiere, Masken und Kapitäne sind Teil des Inventars.“', 'Rückseite, Absatz 7: „Der Februar endet am 28. Außer im Schaltjahr.“']) } },
};
