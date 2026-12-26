// Ibiza-Welt, Paket „hafen“: die Fischer am Fischerkai. Sie laufen um halb sieben ein, sortieren, verkaufen bis zehn den Fang des Tages, flicken Netze und erzählen.
// Wer ihnen zweimal geholfen hat, darf im Boot schlafen und im Morgengrauen mit hinaus. Der Fang ist das Ding hafen-fang (Merkmal „fang“): Patró Pep in der Sa Barca Vella brät ihn
// (Absprache: Kennung hafen-fang; was heute im Netz war, sagt fangHeute(k)). Am nächsten Morgen ist er Fisch von gestern. Alles erfunden, auch die Lage der Boote.
import { wirke, hat, gib, nimm } from '../kern.js';
import { H, B, FANG, VOLL, klebe, wt, jeTag, preisOption } from './hilfe.js';

const KAI = 'stadt.fischerkai', MATEU = H('mateu'), BIEL = H('biel'), ALT = H('fisch-gestern');
// Was heute im Netz war: je Wochentag, sonntags bleiben die Boote drin
export const FAENGE = { mo: ['Sardinen', 350], di: ['Rotbarben', 450], mi: ['Tintenfisch', 500], do: ['Dorade', 550], fr: ['Zackenbarsch', 700], sa: ['Langusten', 1100], so: null };
export const fangHeute = k => FAENGE[wt(k)]?.[0] || null;
const SO = { tag: 'so' }, WERKTAG = { nicht: SO };
const vertrauen = k => k.s.merk[MATEU]?.hilfe || 0;
const GARN = [
  'Neunzehnhundertachtundachtzig. Ein Thunfisch, so lang wie das Boot. Er hat uns bis Formentera gezogen. Dort hat er uns losgelassen. Aus Mitleid.',
  'Mein Vater hat hier gefischt, als am Ostkai noch Netze hingen und keine Anwälte. Er hat einmal einen Engländer aus dem Becken gezogen. Der Engländer wollte Trinkgeld.',
  'Die große Weiße am Steg zwei ist in vier Jahren zweimal gefahren. Wir fahren jeden Tag und haben keinen Whirlpool. Dafür Fisch.',
  'Einmal war ein Koffer im Netz. Voll mit Tubenverschlüssen. Wir haben ihn zurückgeworfen. Am nächsten Tag war er wieder drin.',
  'Der Leuchtturm blinkt dreimal kurz, einmal lang. Das heißt: Hier ist Ibiza. Mein Bruder sagt, es heißt: Kommt essen.',
];
const kaufe = k => wirke([{ wirkung: { gib: { [FANG]: 1 }, flag: { [H('fang-tag')]: k.l.tag }, merke: { kunde: '+1' }, ruf: { hafen: 1 }, sammle: klebe('fang'), zaehle: H('fang') } }], k);
const verkauf = {
  wenn: { tut: 'verkauft den Fang' }, sagt: k => `Heute: ${fangHeute(k)}. Vor einer Stunde noch im Wasser. ${hat(k.s, FANG) ? 'Ihr habt schon welchen. Der wird nicht besser vom Tragen.' : 'Pep in der Sa Barca Vella brät ihn euch, mittags ab halb eins oder abends. Fürs Feuer nimmt er dreihundert.'}`, wahl: [
    ...Object.entries(FAENGE).filter(([, f]) => f).flatMap(([tag, [name, preis]]) => preisOption({ text: `${name} kaufen`, wenn: [{ tag }], pleite: 'Fisch gibt es gegen Geld. Geld gibt es am Automaten.', sagt: 'In Zeitung gewickelt. Die Zeitung ist von heute, der Fisch auch.', wirkung: kaufe }, preis, Math.round(preis * 1.5))),
    { text: 'Hildegard feilscht', wenn: [{ team: 'hildegard' }, { einmal: H('gefeilscht') }], chance: { basis: 0.55, kunst: 'handeln' },
      gut: { sagt: 'Hildegard drückt auf den Fisch, riecht daran und nennt einen Preis von 1974. Mateu lacht, dann nicht mehr. Sie bekommt ihn für die Hälfte und zwei Sardinen für die Katzen dazu.', wirkung: k => { wirke({ einmal: H('gefeilscht'), sats: -Math.round((FAENGE[wt(k)]?.[1] || 400) / 2), gib: { [ALT]: 1 } }, k); kaufe(k); } },
      schlecht: { sagt: '„Señora, der Fisch ist von heute, der Preis auch.“ Hildegard sagt, sie komme morgen wieder. Es klingt wie eine Drohung.', wirkung: { einmal: H('gefeilscht'), merke: { hildegard: '+1' } } } },
    { text: 'Wer kauft sonst bei euch?', sagt: 'Die Köchin von der großen Weißen kommt um zwanzig vor sieben und nimmt das Beste. Dann die Wirte. Dann ihr. Um zehn ist die Kiste leer.' },
    { text: 'Nur schauen.' }] };
const erzaehlen = { text: 'Erzähl was vom Meer', dauert: 8, sagt: k => jeTag(GARN, k, k.s.merk[MATEU]?.garn || 0), wirkung: k => { const n = (k.s.merk[MATEU]?.garn || 0) + 1; wirke([{ wirkung: { merke: { garn: n }, laune: 3 } }, { wenn: () => n >= 3, wirkung: { sammle: klebe('garn') } }], k); } };
const mateu = {
  id: MATEU, name: 'Mateu', zeigName: true, tags: ['hafen-fischer'], look: { hemd: '#3F6FA8', hose: '#28282F', kurz: false, hut: 'kappe', haut: '#B9773F', haar: '#D8D8D8' },
  tag: [WEGFRUEH(), { von: '06:30', ort: KAI, platz: 'liegeplatz', was: 10, wenn: WERKTAG, als: { hand: 'eimer' }, tut: 'sortiert den Fang' }, { von: '06:30', ort: KAI, platz: 'sitz', tut: 'hat Sonntag' },
    { von: '07:00', ort: KAI, platz: 'verkauf', wenn: WERKTAG, tut: 'verkauft den Fang' }, { von: '07:00', ort: KAI, platz: 'sitz', tut: 'hat Sonntag' },
    { von: '10:00', ort: KAI, platz: 'sitz', tut: 'flickt Netze' }, { von: '13:00', ort: KAI, platz: 'treff', tut: 'erzählt' }, { von: '15:00', weg: true },
    { von: '17:00', ort: KAI, platz: 'liegeplatz', was: 10, tut: 'macht das Boot klar' }, { von: '20:00', weg: true }],
  nah: [{ wenn: { tut: 'verkauft den Fang' }, r: 4, sagt: k => `${fangHeute(k)}! Frisch! Um zehn ist Schluss!`, einmal: 'tag' },
    { wenn: [{ tut: 'flickt Netze' }], r: 3, sagt: ['Loch an Loch und hält doch.', 'Wer zwei Hände hat, darf helfen.'], einmal: 'tag' }],
  plausch: [['Wie viel?', 'Drei Kisten.', 'Gestern vier.', 'Gestern war gestern.'], ['Die Weiße hat wieder gehupt.', 'Die fährt nicht. Die hupt nur.']],
  rede: [
    { wenn: { tut: 'sortiert den Fang' }, sagt: k => `Gerade eingelaufen. ${fangHeute(k)}, drei Kisten. Verkauft wird ab sieben, vorn am Tisch. Bis zehn.`, wahl: [{ text: 'Wir kommen um sieben.' }] },
    verkauf,
    { wenn: { tut: 'hat Sonntag' }, sagt: 'Sonntags fischt der liebe Gott. Wir flicken und reden. Fisch gibt es morgen.', wahl: [erzaehlen, { text: 'Schönen Sonntag.' }] },
    { wenn: { tut: 'flickt Netze' }, sagt: k => `Das Netz hat mehr Löcher als gestern. Das ist ein gutes Zeichen: Es war etwas drin.${vertrauen(k) ? ` Ihr habt ${vertrauen(k)}-mal geholfen. Ab zweimal nehme ich euch mit raus.` : ''}`, wahl: [
      { text: 'Beim Flicken helfen', wenn: { einmal: H('netze') }, zeige: 'immer', sperre: 'Für heute ist es geflickt. Morgen ist es wieder kaputt.', tun: { aktivitaet: H('netze') } }, erzaehlen, { text: 'Gutes Gelingen.' }] },
    { wenn: { tut: 'macht das Boot klar' }, sagt: k => (vertrauen(k) >= 2 ? 'Um halb sechs geht es raus. Wer mitwill, schläft im Boot: Auf den Netzen liegt man gut. Es riecht nur.' : 'Morgen um halb sechs geht es raus. Mit nehme ich nur Leute, die wissen, wie ein Netz von innen aussieht. Vormittags flicken wir.'), wahl: [
      { text: 'Im Boot schlafen und mit hinausfahren', wenn: [k => vertrauen(k) >= 2, WERKTAG_MORGEN()], zeige: 'immer', sperre: 'Erst zweimal beim Netzeflicken helfen (vormittags ab zehn). Und nicht in der Nacht auf Sonntag: Da bleiben die Boote drin.',
        sagt: 'Ihr legt euch auf die Netze. Über euch die Burg, unter euch das Becken.', wirkung: { flag: { [H('an-bord')]: 1 }, schlafe: { um: '05:30', vorher: k => wirke({ tagebuch: 'Auf einem Fischerboot übernachtet. Auf Netzen. Die Möwen wissen jetzt, wie wir heißen.' }, k) } } },
      erzaehlen, { text: 'Bis morgen.' }] },
    { sagt: ['Was das Meer nicht hergibt, erzählt man eben.', 'Setzt euch. Der Fisch ist weg, die Zeit ist da.'], wahl: [erzaehlen, { text: 'Wo liegt eigentlich der Fischereihafen?', sagt: 'Drüben, hinter der Fähre. Da ist es praktisch. Hier ist es schön. Mein Vater lag hier, also liege ich hier.' }, { text: 'Bis bald.' }] }],
};
function WEGFRUEH() { return { von: '05:30', weg: true }; }
function WERKTAG_MORGEN() { return { nicht: { tag: 'sa' } }; } // morgen ist nicht Sonntag
const biel = {
  id: BIEL, name: 'Biel', zeigName: true, tags: ['hafen-fischer'], look: { hemd: '#E0634C', hose: '#28282F', kurz: false, haut: '#B9773F', haar: '#28282F' },
  tag: [WEGFRUEH(), { von: '06:30', ort: KAI, platz: 'liegeplatz', was: 9, wenn: WERKTAG, als: { hand: 'eimer' }, tut: 'sortiert den Fang' }, { von: '06:30', weg: true },
    { von: '07:00', ort: KAI, platz: 'verkauf', wenn: WERKTAG, tut: 'verkauft den Fang' }, { von: '07:00', weg: true }, { von: '10:00', ort: KAI, platz: 'liegeplatz', was: 10, als: { hand: 'besen' }, tut: 'spritzt das Deck ab' },
    { von: '12:00', ort: 'stadt.mole', platz: 'sitz', tut: 'angelt nach Feierabend' }, { von: '15:00', weg: true }],
  rede: [verkauf,
    { wenn: { tut: 'angelt nach Feierabend' }, sagt: 'Den ganzen Morgen Fisch. Und was mache ich mittags? Er zuckt mit den Schultern und wirft aus.', wahl: [{ text: 'Petri Heil.' }] },
    { sagt: 'Mein Bruder redet. Ich arbeite. So war das schon im Kinderwagen.', wahl: [{ text: 'Verstehe.' }] }],
};
const katzen = { id: H('kaikatze'), name: 'Kaikatze', n: 3, bild: B('g-katze'), tags: ['tier'],
  tag: [{ von: '05:30', ort: KAI, platz: 'treff', tut: 'wartet auf die Boote' }, { von: '10:30', ort: 'stadt.placa-riba', tut: 'schläft' }, { von: '17:00', ort: KAI, platz: 'treff', tut: 'wartet auf die Boote' }],
  nah: [{ wenn: { eins: [{ hat: ALT }, { hat: FANG }] }, r: 5, kommt: true, sagt: 'Miau. Miau. MIAU.', einmal: 'besuch' }, { r: 2, flieht: 4, einmal: 'besuch' }],
  rede: [{ sagt: 'Drei Katzen, ein Blick: auf eure Tasche.', wahl: [
    { text: 'Hildegard füttert die Katzen', wenn: [{ team: 'hildegard' }, { eins: [{ hat: ALT }, { hat: FANG }] }], sagt: 'Hildegard zerteilt den Fisch gerecht in drei Teile und einen für die, die zu spät kommt. „Esst. Ihr seid viel zu dünn.“ Sie folgen ihr jetzt.',
      wirkung: k => wirke([{ wirkung: { nimm: hat(k.s, ALT) ? ALT : FANG, laune: 8, ruf: { hafen: 2 }, merke: { gefuettert: '+1' }, sammle: klebe('katzen'), effekt: { art: 'steigt', was: 'herz', n: 3 } } }], k) },
    { text: 'Fisch von gestern hinlegen', wenn: { hat: ALT }, kostet: { [ALT]: 1 }, sagt: 'Weg, bevor er den Boden berührt.', wirkung: { laune: 4, merke: { gefuettert: '+1' }, sammle: klebe('katzen') } },
    { text: 'Nichts für euch.' }] }] };

export default {
  figuren: [mateu, biel, katzen],
  dinge: {
    [FANG]: { name: 'Fang des Tages', text: 'In Zeitung gewickelt, vom Fischerkai. Patró Pep in der Sa Barca Vella brät ihn euch, für 300 Sats. Morgen früh ist er Fisch von gestern.', stapel: 3, tags: ['fang', 'frisch', FANG /* Merkmal hafen-fang: daran erkennt das Paket lokale den Fisch (Pep kocht ihn) */], bild: B('d-fang') },
    [ALT]: { name: 'Fisch von gestern', text: 'Auch Pep nimmt ihn nicht mehr. Katzen und Möwen sehen das anders.', stapel: 3, tags: ['fang'], bild: B('d-fisch-alt'), benutzen: { wirkung: { laune: -2 }, sagt: 'Nein. Wirklich nicht.', bleibt: true } },
  },
  ereignisse: [{ id: H('fischmarkt'), name: 'Fischverkauf am Fischerkai', text: 'Die Boote sind da.', still: true, chance: 1 /* nicht im Tagesprogramm des Hotels, siehe „Man hört“ */, ort: KAI, tage: ['mo', 'di', 'mi', 'do', 'fr', 'sa'], um: '07:00', dauer: 180 }],
  aktivitaeten: {
    [H('netze')]: { form: 'dauer', name: 'Netze flicken', text: 'Mateu zeigt den Knoten einmal. Dann sieht er zu und sagt nichts. Das ist schlimmer.', ort: KAI, platz: 'sitz', haltung: 'sitzt', min: 30, sek: 7, wenn: { zeit: ['10:00', '13:00'] }, sperre: 'Geflickt wird vormittags, von zehn bis eins.', wirkt: { erholung: 6, laune: 4 },
      ende: { einmal: H('netze'), merkeBei: { [MATEU]: { hilfe: '+1' } }, ruf: { hafen: 3 }, sammle: klebe('netze'), sagt: 'Mateu zieht an eurem Knoten. Er hält. „Für einen vom Hotel.“', tagebuch: 'Am Fischerkai Netze geflickt. Die Finger riechen bis morgen.' }, abbruch: { laune: -1 } },
    [H('ausfahrt')]: { form: 'dauer', name: 'Mit hinausfahren', text: 'Halb sechs. Die Stadt ist grau, das Wasser auch, der Motor hustet. Dann wird der Himmel hinter der Mole rosa.', ort: KAI, haltung: 'steht', min: 55, sek: 10, wenn: [{ zeit: ['05:30', '05:50'] }, { flag: H('an-bord') }], sperre: 'Hinaus geht es um halb sechs, und nur für die, die im Boot geschlafen haben.',
      wirkt: { erholung: -8, laune: 14, sonne: 4 }, ende: [{ wirkung: { flagWeg: H('an-bord'), gib: { [FANG]: 2 }, sammle: klebe('ausfahrt'), ruf: { hafen: 4 }, zaehle: H('ausfahrt'), tagebuch: 'Im Morgengrauen mit den Fischern draußen gewesen. Zwei Fische sind unsere.' } },
        { wenn: { team: 'viktor' }, wirkung: { sagt: 'Viktor hing die ganze Fahrt über der Bordwand. „Nach Seerecht“, sagt er an Land, „war das Körperverletzung.“' } },
        { wirkung: k => wirke({ flag: { [H('fang-tag')]: k.l.tag }, sagt: `Halb sieben, wieder am Kai. Im Netz: ${fangHeute(k) || 'nichts, es ist Sonntag'}. Zwei Stück gehören euch. Mateu sagt, ihr habt nicht im Weg gestanden. Mehr Lob gibt es nicht.` }, k) }], abbruch: { flagWeg: H('an-bord') } },
  },
  punkte: [
    { id: H('fischerboot'), ort: KAI, platz: 'liegeplatz', was: 10, name: 'Fischerboot „Mare Nostra“', zeichen: 'hand', wenn: [{ flag: H('an-bord') }, { zeit: ['05:30', '06:00'] }], rede: [{ sagt: 'Mateu wirft die Leine los. „Wach? Dann los.“', wahl: [{ text: 'Leinen los', tun: { aktivitaet: H('ausfahrt') } }, { text: 'Doch an Land bleiben', wirkung: { flagWeg: H('an-bord') }, sagt: 'Er zuckt mit den Schultern und fährt.' }] }] },
    { id: H('fischtisch'), ort: KAI, platz: 'verkauf', i: 0, name: 'Tisch mit dem Fang', zeichen: 'teller', klein: true, passiv: true, wenn: { ereignis: H('fischmarkt') }, zeichne: { form: 'teller', farbe: '#8FB7D9' } },
  ],
  on: {
    tag(k) { // über Nacht wird der Fang zu Fisch von gestern
      const n = hat(k.s, FANG);
      if (n && (k.s.flags[H('fang-tag')] ?? -1) < k.l.tag) { nimm(k.s, FANG, n); gib(k.s, ALT, n); }
    },
  },
  daten: [{ gib: { [FANG]: 1, [ALT]: 1 }, nimm: [ALT, FANG] }, { sammle: { [H('album')]: ['fang', 'garn', 'netze', 'ausfahrt', 'katzen'].map(x => H(`a-${x}`)) } }, { ereignis: VOLL.ereignis }],
};
