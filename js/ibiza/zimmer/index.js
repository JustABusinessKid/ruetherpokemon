// Ibiza-Welt, Paket „zimmer“ (Punkte 9, 10, 11, 12, 24): Zentropia und Fitnessraum (spa.js), Shops und Kleidung (shops.js), eigenes Zimmer
// und Flure (zuhause.js), Rezeption und Bändchen (rezeption.js), Handtuch-Tiere (tiere.js), Folgen der Kleidung (kleider.js), Nässe, Flecken und Wäsche (stoff.js). Gemeinsames: gemein.js, auskunft.js.
// Datenformen und Regeln: docs/ibiza-welt.md, Übergabe: docs/ibiza/zimmer.md. Jede Kennung beginnt mit „zimmer-“.
import { clean } from './gemein.js';
import * as shops from './shops.js';
import * as spa from './spa.js';
import * as tiere from './tiere.js';
import * as zuhause from './zuhause.js';
import * as rezeption from './rezeption.js';
import * as stoff from './stoff.js';
import * as schlaf from './schlaf.js';
import * as kleider from './kleider.js';

const TEILE = [shops, spa, tiere, zuhause, rezeption, stoff, schlaf, kleider];
const liste = key => TEILE.flatMap(T => T[key] || []), objekt = key => Object.assign({}, ...TEILE.map(T => T[key] || {}));

export default {
  id: 'zimmer',
  erstes: zuhause.erstes,
  clean: raw => ({ ...clean(raw), ...stoff.clean(raw) }),
  dinge: { ...shops.DINGE, ...stoff.dinge },
  anhang: stoff.anhang,
  figuren: liste('figuren'), punkte: liste('punkte'), ereignisse: liste('ereignisse'), wachen: liste('wachen'), umwelt: liste('umwelt'), nacht: liste('nacht'),
  orte: objekt('orte'), karten: objekt('karten'), sammlungen: objekt('sammlungen'), zustaende: objekt('zustaende'), aktivitaeten: objekt('aktivitaeten'),
  groessen: schlaf.groessen, daten: schlaf.daten,
  schlangen: rezeption.schlangen, fahrzeuge: rezeption.fahrzeuge,
  sprueche: [
    { wenn: { ort: '@zimmer', wetter: 'regen' }, wer: 'viktor', sagt: 'Drinnen trocken, draußen nass. So muss ein Tag sein.' },
    { wenn: { ort: '@zimmer', zeit: ['21:00', '05:00'] }, sagt: ['Wer schläft auf dem Zustellbett? Ich frage für mich.', 'Eine Folge noch. Dann Licht aus.'] },
    { wenn: { ort: 'shop' }, wer: 'ramona', sagt: ['Das nehm ich in Pink. Und in Pink.', 'Reduziert heißt: Man spart, wenn man kauft.'] },
    { wenn: { ort: 'shop' }, wer: 'hildegard', sagt: 'Dreißig Euro für einen Hut? Den häkel ich dir.' },
    { wenn: { ort: 'gym' }, wer: 'viktor', sagt: 'Ich trainiere mental. Ohne Schweiß, ohne Dusche.' },
    { wenn: { ort: 'gym' }, wer: 'christian', sagt: 'Ich stemme hier nichts. Ich halte.' },
    { wenn: { ort: 'spa' }, wer: 'micha', sagt: 'Kein Empfang im Ruheraum. Das ist kein Wellness, das ist ein Funkloch.' },
    { wenn: { ort: 'lobby-palace.rezeption' }, wer: 'hildegard', sagt: 'Rück gerade. Der Mann schaut schon.' },
    { wenn: { ort: 'kind:zimmerfluegel' }, wer: 'micha', sagt: 'Hinter einer dieser Türen steht ein Router. Ich spüre das.' },
  ],
  on: { ...zuhause.on, tag(k) { zuhause.on.tag(k); stoff.tag(k); schlaf.tag(k); }, ruhe: schlaf.ruhe, serviert: stoff.serviert, minute(k) { zuhause.on.minute(k); rezeption.minute(k); stoff.minute(k); schlaf.minute(k); kleider.minute(k); }, phase(k) { zuhause.on.phase(k); rezeption.phase(k); } },
};
