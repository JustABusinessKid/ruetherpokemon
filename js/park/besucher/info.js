// Park-Welt, Paket „besucher“: was an jedem der vier Informationspunkte umsonst ist (Auftrag Kapitel 12: Pflaster, Sonnencreme, Ladekabel, Regenponchos, dazu ein
// Kinderwarteraum mit Spielzeug und Snacks). Am Hafen geben es Frau Petersen, Sönke und Gesa aus (Paket hafenstadt); hier stehen Maschinen und Polar und die Ausgabe im Dschungel.
import { hhmm } from '../../ibiza/kern.js';
const PONCHOS = ['besucher-poncho', 'hafenstadt-poncho', 'dschungel-poncho'], einmal = (id, w) => ({ wenn: { einmal: `besucher-${id}` }, zeige: 'immer', wirkung: { einmal: `besucher-${id}`, ...w } });
export const dinge = { 'besucher-poncho': { name: 'Regenponcho', stapel: 5, platz: 'oben', zeichne: { form: 'hemd', farbe: '#E8D24A' }, schutz: { nass: 0.25 }, text: 'Gelb, gratis, eine Größe für alle. Keinem passt sie. Von der Information.' } };
const ausgabe = (wo, ort, platz, motiv) => ({ id: `besucher-gratis-${wo}`, ort, platz, name: 'Kostenlos', zeichen: 'hand', rede: [{ sagt: 'Vier Fächer, ein Schild: „Bitte nehmen. Kostet nichts.“ Darunter kleiner: „Wirklich nicht.“', wahl: [
  { text: 'Regenponchos für alle', wenn: k => !PONCHOS.some(p => k.s.tasche[p]), zeige: 'immer', sperre: 'Ihr habt schon welche. Zwei übereinander halten nicht trockener.', wirkung: { gib: { 'besucher-poncho': 5 }, trage: 'besucher-poncho' }, sagt: 'Fünf Stück, gelb. Von weitem seht ihr aus wie eine Baustelle.' },
  { text: 'Ein Pflaster', sperre: 'Heute klebt schon eins. Es hält noch.', sagt: `Mit ${motiv} drauf. Wer eins trägt, wird den ganzen Tag gefragt, was passiert ist.`, ...einmal('pflaster', { erholung: 4, laune: 2 }) },
  { text: 'Sonnencreme', sperre: 'Ihr glänzt noch.', sagt: 'Faktor fünfzig, im Februar. Riecht nach Ibiza. Kurz sagt keiner etwas.', ...einmal('creme', { laune: 3 }) },
  { text: 'Handy ans Ladekabel', sperre: 'Der Akku ist voll genug für heute.', sagt: k => `Eine Viertelstunde am Tresen. ${k.team.includes('micha') ? 'Micha steckt das Kabel zweimal um. Jetzt lädt es richtig, sagt er.' : 'Alle schauen auf die Prozente. Es ist erholsam.'}`, ...einmal('kabel', { dauert: 15, erholung: 6 }) },
  { text: 'Danke, wir haben alles.' }] }] });
export const punkte = [ausgabe('ma', 'park-info-ma.ausgabe', 'ausgabe', 'Zahnrad'), ausgabe('ds', 'park-info-ds.information', 'ausgabe', 'Tukan'), ausgabe('po', 'park-info-po.info', 'gratis', 'Eisbär')];

const TRACHT = { haut: '#F0C39A', hose: '#28282F', hut: false, kurz: false }, KINDER = [[570, 1170], [615, 1120]] /* wann das erste und das zweite Kind wartet */, da = k => KINDER.filter(([von, bis]) => k.l.min % 1440 >= von && k.l.min % 1440 < bis).length;
// sagt und spiel: Die Betreuung redet nur von Kindern, die auch dasitzen: { frueh, spaet: keins, eins, zwei }
function raum(wo, ort, name, look, platz, kinder, sagt, spiel) {
  const mit = (n, wem) => [
    { text: 'Eine Weile aufpassen', sperre: 'Einmal am Tag. Danach brauchen auch Kinder eine Pause.', sagt: spiel[n], ...einmal(`warten-${wo}`, { dauert: 15, laune: 6, ruf: { gaeste: 3 } }) },
    { text: 'Dürfen wir einen Apfelschnitz?', sperre: 'Einer pro Erwachsenem. Hier wird mitgezählt.', sagt: 'Snacks sind für Kinder. Ihr bekommt einen Schnitz und einen sehr langen Blick aus einem Meter Höhe.', ...einmal(`schnitz-${wo}`, { satt: 3 }) },
    { text: wem, sagt: 'Eltern, die sich verlaufen haben. Gerufen wird keiner. Die Zentrale sucht mit der Kamera, einer in Zivil bringt sie her. Meistens sind sie verlegen.' }, { text: 'Weiter so.' }], keins = [{ text: 'Weiter so.' }];
  return [{ id: `besucher-warten-${wo}`, name, zeigName: true, look: { ...TRACHT, ...look }, tags: ['personal'], versatz: 0, tag: [{ von: '05:30', weg: true }, { von: '08:45', ort, ...platz, tut: 'behält den Überblick' }, { von: '20:10', weg: true }],
    rede: [{ wenn: k => da(k) === 2, sagt: sagt.zwei, wahl: mit('zwei', 'Wem gehören die alle?') }, { wenn: k => da(k) === 1, sagt: sagt.eins, wahl: mit('eins', 'Wem gehört das Kind?') }, { wenn: k => k.l.min % 1440 < 720, sagt: sagt.frueh, wahl: keins }, { sagt: sagt.spaet, wahl: keins }] },
    ...kinder.map(([tut, was, art, ...worte], i) => ({ id: `besucher-kind-${wo}-${i + 1}`, name: 'Kind', bild: `ibiza-welt/strand/kind-${art}`, tags: ['kind'], versatz: 0, tag: [{ von: '05:30', weg: true }, { von: hhmm(KINDER[i][0]), ort, ...was, tut }, { von: hhmm(KINDER[i][1]), weg: true }], rede: [{ sagt: worte }] }))];
}
export const figuren = [
  ...raum('ma', 'park-info-ma.kinderwarteraum', 'Ilka, Kinderwarteraum', { hemd: '#C79A1E', haar: '#7A3B22' }, { at: [[5, 6]] }, [
    ['malt', { platz: 'sitz', i: 0 }, 'a', 'Das ist eine Lok. Das da ist Papa. Papa ist unter der Lok.', 'Ich darf hierbleiben, bis Mama den Plan richtig herum hält.'], ['baut Schienen', { at: [[4, 7]] }, 'b', 'Die Bahn fährt im Kreis. Wie der Papa.', 'Wenn der Kran umfällt, war ich es nicht.']],
  { frueh: 'Noch keiner da. Um neun geht das Tor auf, gegen halb zehn verläuft sich der Erste.', spaet: 'Alle abgeholt. Den Bahnhof lasse ich stehen. Morgen wird weitergebaut.', eins: 'Eins wartet. Es malt und fragt nicht nach der Uhr. Die Eltern schon, sagt die Zentrale.', zwei: ['Zwei warten, einer davon seit halb zehn. Er will nicht weg, wir haben die Holzeisenbahn.', 'Die Kinder verlaufen sich nie. Es sind immer die anderen.'] },
  { eins: 'Ihr malt zusammen eine Lok. Sie bekommt sechs Schornsteine. Fertig ist sie nicht, sagt das Kind.', zwei: 'Ihr baut einen Bahnhof. Nach zehn Minuten hat er Verspätung. Die Kinder nicken: Das kennen sie.' }),
  ...raum('po', 'park-info-po.kinderwarteraum', 'Silja, Kinderwarteraum', { hemd: '#4A7FA8', haar: '#E3C88A' }, { platz: 'personal', was: 'betreuung' }, [
    ['klebt einen Pinguin', { platz: 'sitz', i: 0 }, 'b', 'Pinguine wohnen gar nicht hier. Ich hab es denen gesagt.', 'Mir ist nicht kalt. Mama ist kalt. Darum muss ich die Mütze tragen.'], ['schaut Eisbären', { at: [[5, 6]] }, 'a', 'Pst. Gleich fällt er ins Wasser. Er fällt jedes Mal.', 'Meine Eltern stehen beim Kakao. Ich weiß das. Die wissen nur nicht, wo ich bin.']],
  { frueh: 'Noch keiner da. Die Haken für die Handschuhe hängen schon. Ab halb zehn hängt etwas daran.', spaet: 'Alle abgeholt. Drei Handschuhe sind geblieben. Keine zwei passen zusammen.', eins: 'Eins wartet und klebt Pinguine. Den Film will es nicht sehen, der Bär tut ihm leid.', zwei: ['Handschuhe hängen dort, Kinder sitzen hier. Beides wird abends abgeholt.', 'Der Film läuft zum vierten Mal. Der Bär fällt immer noch ins Wasser.'] },
  { eins: 'Ihr klebt einen Pinguin. Er hängt schief. Das Kind sagt, der steht auf Eis, das gehört so.', zwei: 'Ihr schaut den Film mit. Beim vierten Mal fällt der Bär ins Wasser, und ihr lacht lauter als die Kinder.' }),
];
