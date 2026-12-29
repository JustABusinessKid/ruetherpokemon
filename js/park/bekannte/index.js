// Park-Welt, Paket „bekannte“: die Leute, die man kennt. Übergabe: docs/park/bekannte.md; Gewohnheiten der Alleingelassenen: leben.js (über WELT.eigenleben)
import { RUETHERS, TISCH, CH, HI, auftrag, ruetherZustaende } from './ruethers.js';
import { moshe } from './moshe.js';
import { RUBBERTS, rubbertAkt, rubbertDinge, rubbertZustaende } from './rubberts.js';
import { KRAEMERS, kraemerAkt } from './kraemers.js';
import { FIGUREN as KAEUFER, zustaende, clean, minute, neuerTag, ort } from './fuehrung.js';
import { schicht } from './leute.js';
import { ereignisse, zeichen } from './zeichen.js';
import { ANKUNFT, FAMILIE, schritt, stunde } from '../einzug/schritt.js';
import { bild, dabei, jetzt, merkTag, war } from './hilfe.js';

const geladen = k => k.team.includes('hildegard') || war(HI, 'auftrag')(k) || war(HI, 'tisch')(k); // dieselben Merker liest Madame Zineb (js/park/kueche/lokale/dschungel.js)

const dinge = {
  'bekannte-stulle': { name: 'Stulle von Hildegard', text: 'In Alufolie. Mit Butter bis in die Ecken.', stapel: 4, bild: 'ibiza-welt/familie/stulle', benutzen: { wirkung: { satt: 25, laune: 3, dauert: 10 }, sagt: 'Schmeckt wie früher. Auf dem Papier steht: Mütze auf.' } },
  'bekannte-mms': { name: 'M&Ms von 2019', text: 'Aus Viktors Jacke. Mit so einer Tüte fing das alles an.', stapel: 3, bild: 'ibiza-welt/familie/mms', benutzen: { wirkung: { satt: 5, laune: 4 }, sagt: 'Knackig. Zu knackig.' } },
  'bekannte-schneekugel': { name: 'Schneekugel', text: 'Ein Park in Klein. Wenn man schüttelt, schneit es auf den Eigentümer.', stapel: 5, bild: bild('schneekugel'), benutzen: { bleibt: true, wenn: { einmal: 'bekannte-kugel' }, sperre: 'Für heute hat es genug geschneit.', wirkung: { einmal: 'bekannte-kugel', laune: 3 }, sagt: 'Es schneit. Auf den Eigentümer.' } },
  'bekannte-fahrtfoto': { name: 'Foto von einem Foto', text: 'Drei Fremde auf „Volldampf“. Einer schreit, zwei halten die Mütze. Von Micha gesichert.', stapel: 3, bild: bild('fahrtfoto') },
  'bekannte-vip-paket': { name: 'VIP-Paket Diamant', text: 'Laminiert. Berechtigt zu allem, was man ohnehin darf.', stapel: 1, bild: bild('vip-paket') },
  ...rubbertDinge,
};

const aktivitaeten = {
  ...rubbertAkt, ...kraemerAkt,
  // Hildegard bezahlt im eigenen Restaurant nichts und bestellt auch nichts: Es gibt, was in der Tasche ist. Darum keine Rechnung
  'bekannte-abendessen': { form: 'dauer', name: 'Abendessen mit der Familie', text: 'Punkt sechs, der lange Tisch im Tempelsaal. Hildegard teilt aus.', knopf: 'Dazusetzen', ort: TISCH.ort, platz: 'sitz', min: 35, sek: 8,
    wenn: { zeit: ['17:55', '18:30'], einmal: 'bekannte-tisch' }, sperre: 'Gegessen wird um sechs, nicht um halb sieben. Einmal am Tag.', wirkt: { satt: 105, laune: 14, erholung: 20 } /* je Stunde */,
    ende: [{ wirkung: { einmal: 'bekannte-tisch', ruf: { familie: 2 }, zaehle: 'bekannte-tisch', tagebuch: 'Um sechs mit der Familie am langen Tisch gesessen. Es gab, was in Hildegards Tasche war.' } }, { wenn: k => dabei(k, CH, 6), wirkung: { ruf: { familie: 1 }, tagebuch: 'Alle fünf saßen da. Christian hat nur zweimal auf den Kurs gesehen.' } },
      { wenn: { zaehler: { 'bekannte-tisch': 3 } }, wirkung: { sammle: { 'bekannte-album': 'bekannte-a-tisch' } } }] },
};

const E = (id, name, text, hinweis, b, geheim) => ({ id: `bekannte-a-${id}`, name, text, hinweis, bild: b, ...(geheim && { geheim }) });
const sammlungen = {
  'bekannte-album': { name: 'Bekannte im Park', text: 'Was man nur erlebt, wenn man die Leute kennt.', eintraege: [
    E('sechs', 'Punkt sechs', 'Christian saß pünktlich am Tisch. Es gibt keinen Zeugen außer allen.', 'Hildegard fragen, ob sie etwas zu tun hat.', 'ibiza-welt/familie/stulle'),
    E('tisch', 'Stammplatz', 'Dreimal pünktlich am langen Tisch. Der Stuhl gehört jetzt dir.', 'Um sechs in den Tempelsaal. Mehr als einmal.', 'ibiza-welt/familie/stulle'),
    E('viktor', 'Bis zum Ende', 'Viktor dreimal ausreden lassen.', 'Viktor fragen, warum er nicht auf die Wasserbahn geht.', 'ibiza-welt/familie/mms'),
    E('fuehrung', 'Diamant', 'Eine Führung gegeben, die es nicht gibt. Alle vier waren begeistert.', 'Moshes Käufer durch die Gänge führen. Und zwar gut.', bild('vip-paket')),
    E('ehrlich', 'Nicht laminiert', 'Moshes Käufern gesagt, dass es das Paket nicht gibt.', 'Man kann es den Leuten auch einfach sagen.', bild('kaeufer-1')),
    E('buegel', 'Dreimal neunzig', 'Der Schoßbügel hat nicht nachgegeben. Du auch nicht.', 'Stefan trainiert dort, wo andere einsteigen.', bild('stefan-buegel')),
    E('platz', 'Vor den Rubberts', 'Ganz vorn gestanden. Neben Stefan. Er zählt das.', 'Stefan steht zuerst an. Man kann ihn fragen.', bild('kissen')),
    E('suite', 'Kein Vergleich', 'Jörg gesagt, was eine Suite kostet, die einem gehört.', 'Jörg weiß, was alles kostet. Fast alles.', bild('joerg')),
    E('reihe', 'Erste Reihe', 'Die Abendshow zwischen Jörg und einer Tasche gesehen.', 'Maita hat am Hafen reserviert. Für sechs.', bild('jana-sitzt')),
    E('moshe', 'Geschäftsaufsicht', 'Entschieden, was aus Moshes VIP-Geschäft wird.', 'Mit Moshe über sein Geschäft reden.', bild('vip-paket')),
  ], belohnung: [{ alle: true, text: 'Alle Bekannten', wirkung: { sats: 900 } }] },
};

const ohne = (ereignis, l) => l.map(f => ({ ...f, tag: [{ von: '05:30', weg: true, vorrang: true, wenn: { ereignis } }, ...f.tag] }));

export default {
  id: 'bekannte',
  // Spielt das Paket einzug eine Szene mit der Familie, ist sie dort und nicht auch noch hier; Rubberts und Krämers kommen erst nach dem Festakt. Moshes Käufer: fuehrung.js
  figuren: [...ohne(FAMILIE, [...RUETHERS, moshe]), ...KAEUFER, ...ohne(ANKUNFT, [...RUBBERTS, ...KRAEMERS])],
  dinge, aktivitaeten, sammlungen, zustaende: { ...zustaende, ...ruetherZustaende, ...rubbertZustaende }, ereignisse, schichten: [schicht],
  // Geht Hildegard in der Gruppe mit, sitzt sie noch nicht dort und kann keinen dazubitten: Dann setzt man sich selbst
  punkte: [{ id: 'bekannte-tafel', ort: TISCH.ort, platz: 'tisch', i: 20, name: 'Der lange Tisch', art: 'essen', wenn: { team: 'hildegard', zeit: ['17:55', '18:30'], einmal: 'bekannte-tisch' }, tun: { aktivitaet: 'bekannte-abendessen' } }],
  // „Man hört“: Wer eingeladen ist (Frau Ordner sagt es am ersten Tag, sonst Hildegard selbst), liest, wo gedeckt ist, die anderen ab halb fünf, wen sie fragen
  gehoert: k => { if (schritt(k) || stunde(k) || k.l.min >= 1110 || k.s.einmal['bekannte-tisch'] === k.l.tag) return []; const da = geladen(k); return da || k.l.min >= 990 ? [{ id: 'bekannte-tisch', jetzt: k.l.min >= 1065, text: `Um sechs isst die ganze Familie im Tempelsaal, am langen Tisch.${da ? ' Hildegard teilt aus' : ' Wer mitessen will, sagt es vorher Hildegard'}`, ort: da ? TISCH.ort : jetzt(k, HI)?.ort }] : []; },
  clean, on: { tag: neuerTag, minute: k => { minute(k); auftrag(k); zeichen(k); if (k.l.min >= 1065 && k.l.min < 1085 && k.team.includes('hildegard')) merkTag(HI, 'tisch')(k) /* wer um sechs mit ihr unterwegs ist, isst mit */; }, ort },
};
