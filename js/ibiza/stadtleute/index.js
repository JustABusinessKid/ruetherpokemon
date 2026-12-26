// Ibiza-Welt, Paket „stadtleute“: wer in Ibiza-Stadt lebt und herumläuft. Der Tag der Stadt (tag.js), Touristen (touristen.js), Einheimische (einheimische.js),
// Straßenkünstler (kuenstler.js, karikatur.js), Hütchenspieler (huetchen.js), Taschendiebe, Rosen, Umfrage (dieb.js, gauner.js), Streife und fliegende Händler
// (streife.js), die Rüthers und Bekannte in der Stadt (ruethers.js). Übergabe: docs/ibiza/stadtleute.md.
import { fuege } from '../strand/hilfe.js';
import { S, O, P, clean, ALBUM, SIESTA, KONTROLLE, hat } from './hilfe.js';
import tag, { wasLos } from './tag.js';
import touristen from './touristen.js';
import einheimische from './einheimische.js';
import kuenstler from './kuenstler.js';
import huetchen, { klar } from './huetchen.js';
import gauner from './gauner.js';
import streife, { WARE } from './streife.js';
import ruethers from './ruethers.js';
import * as Dieb from './dieb.js';

const TEILE = [tag, touristen, einheimische, kuenstler, huetchen, gauner, streife, ruethers], p = fuege('stadtleute', ...TEILE);
const A = (id, name, text, hinweis, geheim = false) => ({ id: S(`a-${id}`), name, text, hinweis, geheim });
p.sammlungen[ALBUM] = { name: 'Stadtmenschen', text: 'Wen man in Ibiza-Stadt trifft und was man mit ihnen erlebt.', eintraege: [
  A('siesta', 'Siesta', 'Zwei bis fünf: alles zu, alles still.', 'Um zwei in der Stadt sein.'), A('frueh', 'Frühschicht', 'Um sieben gehört die Stadt den Lieferanten.', 'Vor neun in der Stadt sein und jemandem im Weg stehen.'), A('katze', 'Stadtkatze', 'Sie kennt euch jetzt.', 'Eine Katze füttern. Tante Pepita hat Futter.'),
  A('reisegruppe', 'Gruppe Sonnenschein', 'Drei Jahreszahlen gelernt, zwei behalten.', 'Bei einer Reisegruppe mitlaufen.'), A('paar', 'Paar mit Stadtplan', 'Der Plan war im Hotel umsonst.', 'Einem Paar den Weg erklären. Richtig oder falsch.'), A('familie', 'Kinderwagen', 'Vierzig Stufen, bezahlt mit einem Luftballon.', 'Einer Familie in der Altstadt helfen.'),
  A('kreuzfahrer', 'Gruppe 7', 'Jetzt gehört ihr dazu.', 'An Kreuzfahrttagen: einen Aufkleber abstauben.'), A('lunch', 'Lunchpaket vom Schiff', 'Das einzige Gratisessen der Stadt.', 'Mit Aufkleber mittags zum Fährterminal.'), A('rucksack', 'Rucksackreisende', 'Sie wissen alles, was nichts kostet.', 'Ein Dosenbier teilen.'), A('selfie', 'Im Bild', 'Versuch vierundvierzig.', 'An einer Aussicht steht immer eine mit Stab.'),
  A('bank', 'Die Bank an der Vara de Rey', 'Man muss nur sitzen können.', 'Sich zu den drei Herren setzen.'), A('catalina', 'Doña Catalina', 'Sie sieht alles und vergisst nichts.', 'In Sa Penya nach oben schauen.'), A('post', 'Einschreiben', 'Die Post zahlt schlecht, aber sie zahlt.', 'Dem Postboten einen Weg abnehmen.'), A('kinder', 'Kinder aus dem Viertel', 'Sie pfeifen, wenn einer klaut.', 'Den Ball zurückschießen oder etwas teilen.'),
  A('pepita', 'Tante Pepita', 'Zwölf Katzen, zwölf Namen.', 'Morgens oder abends um sieben in Sa Penya.'), A('moped', 'Juanito', 'Vierhundert Stufen in zwei Minuten.', 'Hinten aufsteigen.'),
  A('karikatur', 'Karikatur', 'Das Kinn ist eine Unterstellung.', 'An der Vara de Rey sitzt ein Zeichner.'), A('kari-haengt', 'An der Wand', 'Über dem Schreibtisch, mit Pflaster.', 'Die Karikatur im Zimmer aufhängen.'), A('kari-geschenk', 'Das Kinn vom Opa', 'Hängt jetzt über Hildegards Bett.', 'Die Karikatur verschenken.'),
  A('statue', 'Münze = Leben', 'Ein Handkuss in vier Teilen.', 'Der silbernen Statue etwas in den Hut werfen.'), A('statue-besiegt', 'Sie hat geblinzelt', 'Gegen eine Frau, die damit ihr Geld verdient.', 'Wer zuerst blinzelt. Einer in der Familie kann sehr lange stillhalten.'), A('gitarre', 'Das eine Lied', 'Er kann vierhundert.', 'Abends an der Plaça del Parc.'), A('trommel', 'Sonne untergetrommelt', 'Bisher hat es jeden Abend geklappt.', 'Zum Sonnenuntergang an die Plaça de sa Riba.'), A('zopf', 'Zopf mit Perlen', 'Klackert drei Wochen.', 'Aisha flicht am Hafen.'),
  A('durchschaut', 'Der Lockvogel', 'Einer gewinnt immer. Jeden Tag ein anderer.', 'Beim Hütchenspiel erst zusehen. Oder jemanden fragen, der alles sieht.'), A('gewonnen', 'Mit dem Lockvogel gesetzt', 'Er musste gewinnen. Ihr also auch.', 'Wissen, wer dazugehört, und dann setzen.', true), A('bestohlen', 'Eine fremde Hand', 'Der Mann mit der Zeitung geht schneller als alle anderen.', 'Im Gedränge abgelenkt stehen. Das passiert von allein.'), A('gestellt', 'Gestellt', 'Dreimal um den Block, dann konnte er nicht mehr.', 'Dem Mann mit der Zeitung nachlaufen.'),
  A('rose', 'Rose', 'Die zweitwelkste aus dem Strauß.', 'Abends kommt er an jeden Tisch.'), A('umfrage', 'Taubstumme Delfine', 'Nur zwei Minuten.', 'Die Frau mit dem Klemmbrett findet euch.'), A('pfiff', 'Der Pfiff', 'Vier Schnüre, ein Ruck.', 'Am Kai sein, wenn die Streife kommt.'), A('haendler', 'Vierzig Brillen', 'Keine fehlt.', 'Einem fliegenden Händler helfen.'), A('streife', 'Die Streife', 'Einer hat aus Versehen salutiert.', 'Mit der Streife reden, mit den Richtigen dabei.'), A('bekannte', 'Bekannte auf Ausflug', 'Die Welt ist klein, die Insel kleiner.', 'An manchen Tagen sind Leute aus dem Hotel in der Stadt.'),
], belohnung: [{ ab: 8, text: 'Kennt ein paar Leute', wirkung: { sats: 600 } }, { ab: 20, text: 'Stadtbekannt', wirkung: { sats: 1500, ruf: { familie: 2 } } }, { alle: true, text: 'Gehört zum Inventar', wirkung: { sats: 4000, tagebuch: 'In Ibiza-Stadt kennt uns jetzt jeder. Die Herren auf der Bank rücken von allein.' } }] };

const inStadt = k => /^stadt/.test(k.karte || '');
// „Man hört“ im Tagesprogramm, solange die Gruppe in der Stadt ist: was jetzt geht und wo
function gehoert(k) {
  if (!inStadt(k)) return [];
  const st = P(k), m = k.l.min, out = [], los = wasLos(k);
  if (Dieb.bemerkt(k)) out.push({ id: S('h-dieb'), jetzt: true, text: `Der Mann mit der Zeitung hat ${Dieb.beuteText(k)}. Er rennt dreimal weg, dann kann er nicht mehr. Die Streife, Tante Pepita und Doña Catalina wissen, wo er hinläuft.`, wann: 'bis heute Nacht', ort: Dieb.VERSTECK });
  if (hat(k.s, WARE)) out.push({ id: S('h-ware'), jetzt: true, text: 'Ihr tragt vierzig fremde Sonnenbrillen. Zurück zum Händler, sobald die Streife weg ist. Der Streife besser nicht begegnen.', wann: 'jetzt', ort: O('kai-west') });
  if (k.l.ereignisse.includes(SIESTA)) out.push({ id: S('h-siesta'), jetzt: true, text: 'Siesta: Läden zu, Gassen leer. Wach sind nur Katzen, Kinder und die Aussicht.', wann: 'bis 17:00', ort: O('sa-penya') });
  else if (m < 840) out.push({ id: S('h-siesta'), jetzt: false, text: 'Um zwei macht die Stadt zu. Was man kaufen oder zeichnen lassen will: vorher.', wann: '14:00 bis 17:00', ort: O('vara-de-rey') });
  if (m >= 660 && m < 1460 && !(m >= 830 && m < 1080)) out.push({ id: S('h-hut'), jetzt: true, text: klar(k) ? 'Beim Hütchenspiel wisst ihr, wer dazugehört: mit dem Lockvogel setzen oder ihn auffliegen lassen.' : 'Einer zieht mit drei Bechern Leute ab. Wer setzt, verliert. Wer erst zusieht oder die Herren auf der Bank fragt, sieht mehr.', wann: 'mittags am Obelisken, abends Vara de Rey und Markt', ort: O(m < 840 ? 'obelisk' : m < 1250 ? 'vara-de-rey' : 'hippiemarkt') });
  if (m >= 630 && m < 1450 && !(m >= 825 && m < 1080) && !st.kari.length) out.push({ id: S('h-kari'), jetzt: true, text: 'An der Vara de Rey zeichnet einer Karikaturen. Zwanzig Minuten, sechshundert Sats, das Blatt kann man aufhängen oder verschenken.', wann: 'vormittags und ab 18:00', ort: O(m < 1240 ? 'vara-de-rey' : 'kai-west') });
  if (m < 1260) out.push({ id: S('h-voll'), jetzt: false, text: 'Ab neun ist die Stadt voll: Markt am Hafen, Musik an der Plaça del Parc, Sa Penya bis nach eins. Im Gedränge auf die Tasche achten.', wann: 'ab 21:00', ort: O('hippiemarkt') });
  else out.push({ id: S('h-voll'), jetzt: true, text: los[2], wann: 'jetzt', ort: O(los[1]) });
  return out.slice(0, 4);
}

export default {
  ...p, clean, gehoert,
  // daten: was Funktionen geben und sammeln (die Prüfung des Rahmens liest Verweise nur aus Daten)
  daten: [...TEILE.flatMap(t => t.daten || []), { sammle: { [ALBUM]: p.sammlungen[ALBUM].eintraege.map(e => e.id) } }],
  on: {
    ...p.on,
    minute(k) { Dieb.minute(k); },
  },
};
export { KONTROLLE };
