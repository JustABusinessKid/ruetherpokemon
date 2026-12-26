// Ibiza-Welt, Paket „stadtleute“: die Streife (feste Kennung stadtleute-streife, Merkmale security und polizei: Damit greifen Fahndung und Jagd des Pakets
// fahndung auch in der Stadt) und die fliegenden Händler, die vor ihr wegrennen. Dreimal am Tag kommt die Streife an den Kai (Ereignis stadtleute-kontrolle):
// Wer das Merkmal stadt-fliegend trägt, ist dann nicht da. Wer einem Händler solange die Ware hält, sollte der Streife nicht begegnen.
import { S, B, O, WEG, P, STADT, KONTROLLE, figur, sammle, wirke } from './hilfe.js';
import { bemerkt, RUNDEN, VERSTECK } from './dieb.js';

const STREIFE = S('streife'), HAENDLER = S('haendler'), WARE = S('ware'), BRILLE = S('brille');
const BEI_KONTROLLE = { ereignis: KONTROLLE }, ZEITEN = [700, 1120, 1330]; // 11:40, 18:40, 22:10
const gleich = k => ZEITEN.some(z => k.l.min >= z - 15 && k.l.min < z);
const polizist = { hemd: '#1F3A5F', hose: '#28282F', kurz: false, hut: 'kappe' };
const streifeWahl = [
  { text: 'Einen Taschendiebstahl melden', wenn: bemerkt, sagt: '„Mann, mittelgroß, Zeitung über dem Arm? Den kennen wir. Der rennt dreimal um den Block, dann geht ihm die Luft aus. Seine Mutter wohnt in Sa Penya, Nummer 14. Gehen Sie hin, er kommt da vorbei. Wir schreiben es auf.“ Sie schreiben es nicht auf.', wirkung: k => { const b = P(k).beute; if (b) b.runden = Math.max(b.runden, RUNDEN - 1); wirke({ kennt: VERSTECK, merke: { anzeige: '+1' } }, k); } },
  { text: 'Wo fährt der Bus zum Hotel?', sagt: 'Westkai, die Haltestelle am Wasser. Der letzte fährt früher, als Sie denken. Das sagen wir jedem. Jeder denkt, wir meinen die anderen.', wirkung: { kennt: O('bushalt') } },
  { text: 'Viktor fragt nach der Rechtsgrundlage der Fußgängerzone', wenn: { team: 'viktor', einmal: S('rechtsgrundlage') }, sagt: 'Die beiden sehen sich an. Der eine kennt die Verordnung. Viktor kennt die Fassung davor. Nach zehn Minuten salutiert einer aus Versehen.', dauert: 10, wirkung: { einmal: S('rechtsgrundlage'), laune: 5, merke: { viktor: '+1' }, sammle: sammle('streife') } },
  { text: 'Hildegard fragt, ob die beiden genug trinken bei der Hitze', wenn: { team: 'hildegard', einmal: S('streife-trinken') }, sagt: 'Sie drückt jedem eine Wasserflasche vom Hotel in die Hand. „Und die Mütze auflassen.“ Sie lassen die Mütze auf.', wirkung: { einmal: S('streife-trinken'), laune: 3, merke: { wasser: '+1' }, sammle: sammle('streife') } }];
const streifeNah = [
  { wenn: { zustand: 'voll' }, r: 4, sagt: 'Alles in Ordnung bei Ihnen? Sie stehen schief.', einmal: 'tag' },
  { wenn: { merk: { [`${STREIFE}.viktor`]: 1 }, team: 'viktor' }, r: 4, sagt: 'Der Herr mit den Verordnungen. Guten Tag. Wir müssen weiter.', einmal: 'tag' },
  { wenn: { merk: { [`${STREIFE}.wasser`]: 1 } }, r: 3, sagt: 'Die Mütze ist auf, Señora.', einmal: 'tag' }];
const streife = (id, n, tag, nacht, x = {}) => figur({ id, name: 'Streife', n, zusammen: n > 1, zeigName: true, tags: ['security', 'polizei', 'stadt-streife'], look: polizist, sonst: 'Buenas.', wahl: streifeWahl, nah: streifeNah,
  plausch: [['Ruhig heute.', 'Sag das nicht.'], ['Der mit den Bechern ist wieder da.', 'Welcher mit den Bechern?', 'Eben.']],
  ueberall: x.kai ? [] : [{ wenn: BEI_KONTROLLE, ort: O('kai-west'), tut: 'kontrolliert am Kai, wo eben noch Decken lagen', sag: ['Hier lagen eben vierzig Sonnenbrillen. Jetzt liegt hier ein Kronkorken. Wir nehmen den Kronkorken auf.', 'Jeden Tag dreimal. Die sind schneller als wir. Wir sind dafür pünktlicher.'] }],
  plan: [WEG('05:30'),
    { von: '08:00', runde: tag, takt: 15, tut: 'geht die Runde durch die Stadt', sag: ['Tagsüber Taschendiebe und Falschparker. Abends dasselbe, nur lauter.', 'Wenn Sie etwas sehen: sagen Sie es uns. Wenn Sie etwas waren: auch.'] },
    { von: '21:00', runde: nacht, takt: 15, tut: 'geht die Nachtrunde', sag: ['Ab neun zählen wir nicht mehr die Leute, nur noch die Gläser auf der Straße.', 'Um drei ist Ruhe. Sagen die Anwohner. Seit vierzig Jahren.'] },
    WEG('03:00')] });
const streifen = [
  streife(STREIFE, 2, ['vara-de-rey', 'placa-parc', 'placa-constitucio', 'hippiemarkt', 'obelisk', 'kai-west', 'placa-constitucio', 'portal-taules', 'placa-vila'].map(O), ['hippiemarkt', 'kai-west', 'sa-penya', 'kai-ost', 'placa-riba', 'sa-penya', 'placa-constitucio', 'vara-de-rey'].map(O)),
  streife(`${STREIFE}-hafen`, 1, ['kai-west', 'obelisk', 'faehrterminal', 'kai-ost', 'fischerkai', 'kai-ost', 'obelisk'].map(O), ['kai-ost', 'obelisk', 'kai-west', 'faehrterminal'].map(O), { kai: true })];

// ---------- Fliegende Händler: Sonnenbrillen auf einer Decke, die Decke hat an jeder Ecke eine Schnur ----------
const haendler = figur({ id: HAENDLER, name: 'Fliegender Händler', n: 4, verteilt: true, versatz: 5, tags: ['stadt-fliegend', 'stadt-haendler'], look: { hemd: '#3CA050', kurz: false, hand: 'tasche', handFarbe: '#28282F' }, sonst: 'Brille? Uhr? Tasche?',
  ueberall: [{ wenn: BEI_KONTROLLE, ort: O('sa-penya'), tut: 'wartet mit der Decke unter dem Arm in einer Gasse, bis die Luft rein ist', sag: ['Pssst. Ist sie weg? Schau du. Du siehst aus wie ein Tourist.', 'Vierzig Brillen wiegen nichts. Vierzig Brillen und Rennen wiegt viel.'] }],
  vor: [{ wenn: [{ hat: WARE }, { nicht: BEI_KONTROLLE }], sagt: 'Meine Brillen! Alle vierzig? Du hast gezählt? Ich zähle noch mal. … Vierzig. Du bist ein Freund.', wahl: [
    { text: 'Die Ware zurückgeben', kostet: { [WARE]: 1 }, sagt: 'Er drückt euch 250 Sats in die Hand und eine Brille, „eine echte, also eine von den guten falschen“.', wirkung: { sats: 250, gib: { [BRILLE]: 1 }, merke: { freund: '+1' }, laune: 4, sammle: sammle('haendler'), tagebuch: 'Einem fliegenden Händler die Ware gehalten, bis die Streife weg war. Vierzig Brillen, keine fehlt.' } },
    { text: 'Welche Brillen?', sagt: 'Er lacht. Dann lacht er nicht mehr. „Die Insel ist klein, mein Freund.“', wirkung: { merke: { feind: '+1' }, laune: -1 } }] }],
  wahl: [
    { text: 'Eine Sonnenbrille kaufen (250 Sats)', kostet: { sats: 250 }, wenn: { nicht: { merk: { feind: 1 } } }, sagt: 'Echt! Steht drauf: „Echt“. Sie sitzt schief, aber auf beiden Ohren.', wirkung: { gib: { [BRILLE]: 1 }, trage: BRILLE, merke: { kunde: '+1' } } },
    { text: 'Hildegard feilscht', wenn: { team: 'hildegard', einmal: S('brille-feilschen') }, wirkung: { einmal: S('brille-feilschen') }, chance: { kunst: 'handeln', basis: 0.7 }, gut: { sagt: '„Zweihundertfünfzig? Für Plastik?“ „Hundert, Mama. Für dich achtzig.“ Sie nimmt zwei.', wirkung: { sats: -160, gib: { [BRILLE]: 2 }, merke: { kunde: '+1' } } }, schlecht: { sagt: 'Er geht auf zweihundert. Sie geht. Er ruft hundertfünfzig. Sie geht weiter. Er ruft nichts mehr. Sie auch nicht.', wirkung: { laune: -1 } } },
    { text: 'Die Streife kommt!', wenn: { einmal: S('gewarnt') }, sagt: k => (gleich(k) ? 'Er sieht euch an, dann die Ecke. Vier Schnüre, ein Ruck, die Decke ist ein Sack. „Danke, Bruder.“ Weg ist er. Zwei Minuten später biegt die Streife ein.' : '„Wo?“ Er packt alles zusammen. Niemand kommt. Er packt alles wieder aus und sieht euch dabei die ganze Zeit an.'), wirkung: k => wirke(gleich(k) ? { einmal: S('gewarnt'), merke: { freund: '+1', gewarnt: '+1' }, laune: 3, sammle: sammle('haendler') } : { einmal: S('gewarnt'), merke: { witzbold: '+1' }, laune: -1 }, k) },
    { text: 'Seine Ware halten, bis die Streife weg ist', wenn: [BEI_KONTROLLE, { nicht: { hat: WARE } }, { nicht: { merk: { feind: 1 } } }], sagt: 'Er drückt euch das Bündel in den Arm. Es klappert. „Du bist Tourist, dich fragt keiner. Ich bin gleich wieder da.“', wirkung: { gib: { [WARE]: 1 }, merke: { haelt: '+1' } } }],
  nah: [{ wenn: { merk: { feind: 1 } }, r: 4, sagt: 'Meine Brillen. Ich weiß, wer du bist.', einmal: 'tag' }, { wenn: { merk: { freund: 1 } }, r: 3, sagt: ['Bruder! Für dich heute Sonderpreis. Derselbe wie immer.', 'Mein Freund vom Hotel!'], einmal: 'tag' }, { wenn: { nicht: BEI_KONTROLLE }, r: 2.5, sagt: ['Brille? Uhr? Schöne Tasche?', 'Alles echt! Guck: „Echt“.'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '10:30', runde: ['kai-west', 'vara-de-rey', 'kai-ost', 'obelisk'].map(O), takt: 40, tut: 'verkauft Sonnenbrillen von einer Decke', sag: ['Die Decke hat an jeder Ecke eine Schnur. Das ist kein Zufall, das ist ein Geschäftsmodell.', 'Vierzig Brillen, vier Uhren, eine Tasche. Wenn die Streife kommt, ist es ein Paket.'] },
    WEG('13:50'),
    { von: '17:30', runde: ['kai-west', 'hippiemarkt', 'kai-ost', 'vara-de-rey'].map(O), takt: 40, tut: 'verkauft abends Sonnenbrillen von einer Decke', sag: ['Abends Sonnenbrillen? Abends gerade. Da sieht keiner die Kratzer.', 'Dreimal am Tag kommen sie. Zwanzig vor zwölf, zwanzig vor sieben, zehn nach zehn. Sag es nicht weiter.'] },
    WEG('00:30')] });

export default {
  figuren: [...streifen, haendler],
  wachen: [{ id: S('ware-gesehen'), tags: ['polizei'], wenn: [STADT, { hat: WARE }], r: 5, frist: 2, pause: 90, ruft: 'Moment. Was klappert da?',
    folge: { wirkung: { tat: { was: 'Ware eines fliegenden Händlers versteckt', schwere: 8, zeuge: true } }, rede: [{ sagt: 'Die Streife sieht auf das Bündel. Es ist eine Decke mit vier Schnüren. Aus einer Ecke schaut ein Bügel. „Das sind …?“', wahl: [
      { text: '„Meine. Alle. Ich habe empfindliche Augen.“', chance: { kunst: 'bluff', basis: 0.35, zustand: { betrunken: -0.2 } }, gut: { sagt: '„Vierzig Stück.“ „Sehr empfindliche.“ Sie sehen sich an. Es ist heiß, die Schicht ist lang. „Schönen Tag noch.“', wirkung: { laune: 6, sammle: sammle('haendler') } }, schlecht: { sagt: '„Vierzig Stück, alle mit Preisschild.“ Die Decke ist beschlagnahmt, das Bußgeld sind 300 Sats, und euer Name steht jetzt auf einem Zettel.', wirkung: { nimm: { [WARE]: 1 }, sats: -300, fahndung: 8, merkeBei: { [HAENDLER]: { feind: '+1' } } } } },
      { text: '„Die hat mir ein Mann gegeben.“', sagt: '„Ein Mann. Mit einer Decke. Am Kai.“ Sie nehmen das Bündel mit. Ihr dürft gehen. Am Kai wird heute Abend jemand vierzig Brillen vermissen und wissen, bei wem.', wirkung: { nimm: { [WARE]: 1 }, ruf: { personal: 1 }, merkeBei: { [HAENDLER]: { feind: '+1' } } } }] }] } }],
  dinge: {
    [WARE]: { name: 'Bündel mit vierzig Sonnenbrillen', text: 'Eine Decke mit vier Schnüren. Gehört einem fliegenden Händler. Zurückgeben, sobald die Streife weg ist. Oder auch nicht: Micha im Hotel nimmt so etwas.', tags: ['diebesgut'], hehler: 350, bild: B('d-ware') },
    [BRILLE]: { name: 'Sonnenbrille „Echt“', text: 'Vom Kai. Auf dem Bügel steht „Echt“. Sitzt schief, hält die Sonne ab.', platz: 'augen', tags: ['sonnenbrille', 'souvenir'], schutz: { sonne: 0.85 }, zeichne: { form: 'brille', farbe: '#28282F' }, bild: B('d-brille') },
  },
};
export { STREIFE, HAENDLER, WARE, BRILLE };
