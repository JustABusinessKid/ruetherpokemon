// Park-Welt, Paket „einzug“: das Finale am 28.2. Die alte Direktion kommt zurück, liest die Bilanz des Monats vor (js/park/sim/leitung) und nimmt den Schlüssel entgegen.
// Je nach Bilanz andere Sätze, nie ein Scheitern; danach läuft der Park weiter.
import { wirke } from '../../ibiza/kern.js';
import { park } from '../simwelt.js';
import { aktuell, finaleAn, finaleAus, geh, redeZu, schritt, FIN } from './schritt.js';
import { PFIFF, rost } from './auftakt.js';

const zahl = n => Math.round(n).toLocaleString('de-DE'), mio = n => (n >= 1e6 ? `${(n / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Millionen Euro` : `${zahl(n)} Euro`);
const STUFEN = ['Parkleiter mit Auszeichnung', 'Solide geführt', 'Der Park lief', 'Der Februar ist geschafft'], AB_ZUF = [88, 75, 60, 0]; // die Wertungen der Leitung (WERTUNG in js/park/sim/leitung)
/** Die Bilanz: nach 28 gerechneten Tagen die der Leitung. Wer weniger gespielt hat, bekommt sie nach derselben Regel über die abgeschlossenen Tage (nach Gästen gewichtet; am ersten Tag
 *  zählt der laufende). Sie hängt also nie daran, wie spät es heute gerade ist. Ohne Simulation null */
export function bilanz(k) {
  const S = park(k), L = S?.lies('leitung'); if (!L) return null;
  const b = L.bilanz; if (b) return { tage: b.tage, umsatz: b.umsatz, gaeste: b.gaeste, zuf: b.zufriedenheit, stufe: Math.max(0, STUFEN.indexOf(b.wertung.titel)), faelle: b.stoerfaelle, selbst: b.entscheidungen.selbst, klemm: b.entscheidungen.automatik + b.entscheidungen.stellvertreter };
  const fertig = S.z?.m?.leitung?.tage, T = fertig?.length ? fertig : [{ gaeste: L.gaeste.heute, umsatz: L.umsatz.heute, zufriedenheit: L.zufriedenheit.heute, stoerfaelle: L.stoerfaelle, selbst: 0, automatik: 0, stellvertreter: L.stellvertreter?.heute || 0 }];
  const sum = f => T.reduce((a, t) => a + f(t), 0), gaeste = sum(t => t.gaeste), zuf = gaeste ? sum(t => t.zufriedenheit * t.gaeste) / gaeste : 100, selbst = sum(t => t.selbst), vertreter = sum(t => t.stellvertreter);
  const hoechstens = vertreter <= T.length ? 0 : vertreter <= selbst + sum(t => t.automatik) ? 1 : 2; // sprang der Stellvertreter zu oft ein, gibt es wie dort keine Auszeichnung
  return { tage: T.length, umsatz: sum(t => t.umsatz), gaeste, zuf, stufe: Math.max(hoechstens, AB_ZUF.findIndex(ab => zuf >= ab)), faelle: sum(t => t.stoerfaelle), selbst, klemm: vertreter + sum(t => t.automatik) };
}
const stufe = k => bilanz(k)?.stufe ?? 2;
const ZAHLEN = k => { const b = bilanz(k); if (!b) return 'Frau Kessel schlägt die Bücher auf. Alle Seiten sind voll. „Es war jeden Tag jemand da“, sagt sie. „Im Februar.“';
  return `Frau Kessel liest vor. „${zahl(b.gaeste)} Gäste ${b.tage === 1 ? 'an einem Tag' : b.tage === 28 ? 'in den 28 Tagen, die ausgemacht waren' /* wer mehr Parktage hat, sieht die übrigen im Februar-Bildschirm (js/jahr/park.js) */ : `in ${b.tage} Tagen`}. Umsatz ${mio(b.umsatz)}. Zufriedenheit ${zahl(b.zuf)} von 100. ${b.faelle === 1 ? 'Ein Störfall, überstanden' : b.faelle ? `${zahl(b.faelle)} Störfälle, alle überstanden` : 'Kein Störfall. Sie blättert noch mal zurück. Keiner'}.“${b.selbst ? ` ${b.selbst === 1 ? 'Eine Entscheidung' : `${zahl(b.selbst)} Entscheidungen`} hat Christian selbst getroffen${b.klemm ? `, ${zahl(b.klemm)} Herr Klemm` : ''}.` : b.klemm ? ` ${b.klemm === 1 ? 'Eine Entscheidung' : `${zahl(b.klemm)} Entscheidungen`} hat Herr Klemm getroffen. Christian nennt das Delegieren.` : ''} Unten steht: „${STUFEN[b.stufe]}.“`; };
const URTEIL = [
  'Von Rost liest die Zeile zweimal. „Das hatten wir einmal fast. 1994. Da hatte es drei Wochen geregnet, und keiner wollte heim.“ Er gibt Christian die Hand und lässt sie nicht mehr los.',
  '„Solide“, sagt von Rost. Bei ihm ist das ein Wort für Feiertage. „Ich hatte mir Notizen gemacht, was schiefgeht. Ich brauche den Zettel nicht.“ Micha nimmt ihn trotzdem mit.',
  '„Er lief“, sagt von Rost. „Mal links herum, mal rechts herum, aber er lief. Wissen Sie, wie viele Parks im Februar laufen? Keiner. Und dieser hier.“',
  '„Er steht noch“, sagt von Rost und klopft gegen das Tor. „Ich hatte gewettet, dass Sie nach drei Tagen anrufen. Sie haben nicht angerufen. Das ist mehr, als ich von mir sagen kann.“',
];
const KOLBEN = { nachts: 'Herr Kolben kommt von Ventil neun zurück. „Nachts gewartet. Jede Nacht. Es schnurrt.“ Er hat Tränen in den Augen und Öl am Ärmel.', gestrichen: 'Herr Kolben hält das durchgestrichene Buch hoch. „Kein Öl, kein Fett, keine Ruhe. Und es dreht sich alles. Ich verstehe es nicht. Ich bin trotzdem gerührt.“' };
const ZWEITER = {
  hildegard: ['Hildegard', 'Sie hängt ihn an den Haken neben den Wohnungsschlüssel. „Um sechs schließe ich auf. Vorher wird gewischt.“', 'Hildegard hat aufgeschlossen. Um halb sechs. Vorher wurde gewischt.'],
  micha: ['Micha', 'Micha trägt ihn in eine Liste ein, Spalte „Schlüssel“, Zeile eins. Es gibt nur eine Zeile. Er ist zufrieden.', 'Micha hat aufgeschlossen. Zwei Minuten früher als gestern, sagt die Liste.'],
  viktor: ['Viktor', '„Cool. Geht damit auch die Achterbahn?“ Von Rost sagt nichts. Das ist ein Ja.', 'Viktor hat aufgeschlossen. Er war noch wach.'],
  ramona: ['Ramona', 'Er kommt an den Bund mit den Kundenkarten. Er ist der einzige, der nichts kostet.', 'Ramona hat aufgeschlossen. Der Andenkenladen zuerst, dann der Park.'],
};
const FINALE = { name: 'Eberhard von Rost', bild: 'park/einzug/rost', ohneMerk: true, rede: [
  { sagt: k => `${datum(k)}. Die alte Direktion steht wieder am Tor, im selben Mantel. Die ganze Familie ist gekommen. ${reif(k) ? '„Ein Februar war ausgemacht“, sagt von Rost.' : '„Früher als ausgemacht“, sagt von Rost. „Ich hatte den Mantel schon an.“'} Er schaut hoch zum Schild. „${k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane'}. Es quietscht nicht mal.“`, wahl: [{ text: 'Die Bilanz, bitte', weiter: 'bilanz' }] },
  { id: 'bilanz', nur: true, sagt: ZAHLEN, wirkung: { ton: 'quest' }, wahl: [{ text: 'Und? Was heißt das?', weiter: 'urteil' }] },
  { id: 'urteil', nur: true, sagt: k => URTEIL[stufe(k)], wahl: [{ text: 'Und Herr Kolben?', weiter: 'kolben' }] },
  { id: 'kolben', nur: true, sagt: k => KOLBEN[k.s.flags['einzug-wartung']] || 'Herr Kolben hat das dicke Buch mitgebracht. Zwischen Januar und März klebt jetzt eine leere Seite. „Da schreibe ich euch rein“, sagt er.', wahl: [{ text: 'Den Schlüssel übergeben', weiter: 'schluessel', wirkung: { ton: 'coin' } }] },
  { id: 'schluessel', nur: true, wirkung: { gib: { 'einzug-goldschluessel': 1 } }, sagt: 'Christian legt den Generalschlüssel in von Rosts Hand. Es fällt ihm nicht leicht, Hildegard hilft. Von Rost wiegt ihn, lächelt und gibt ihn zurück. „Nächstes Jahr ist wieder Wartung. Einer muss sie ja absagen.“ Dann legt er einen kleinen goldenen dazu. „Der erste. Passt in kein Schloss mehr. Öffnet trotzdem alles.“', wahl: [{ text: 'Und wer bekommt den zweiten Bund?', weiter: 'wer' }] },
  { id: 'wer', nur: true, sagt: 'Ein zweiter Schlüsselbund, für den Fall, dass Christian verschläft. Alle strecken die Hand aus. Moshe streckt beide aus. Er darf nicht.', wahl: Object.entries(ZWEITER).map(([p, [text, sagt]]) => ({ text, sagt, weiter: 'ende', wirkung: { flag: { 'einzug-zweitschluessel': p }, laune: 5 } })) },
  { id: 'ende', nur: true, wirkung: k => { k.s.flags['einzug-feuerwerk'] = Math.round(k.l.ms); k.s.flags['einzug-tor'] = Math.round(k.l.ms); wirke({ ton: PFIFF, laune: 15, effekt: [{ art: 'jubelt', at: [280, 391], karte: 'park', r: 12, ms: 8000 }] }, k); }, sagt: k => `Von Rost legt den Hebel um. Sieben Zahnräder, ein Pfiff, und über dem Tor geht das Feuerwerk hoch. ${reif(k) ? 'Der Februar ist vorbei' : 'Der Februar ist so gut wie vorbei'}. Der Park nicht.`, wahl: [
    { text: 'Zuschauen', wirkung: k => { finaleAus(k); wirke({ nie: 'einzug-finale-fertig', tagebuch: `${datum(k)}: Schlüssel übergeben, Schlüssel zurückbekommen. ${STUFEN[stufe(k)]}.` }, k); }, sagt: 'Hildegard hat Stullen dabei. Natürlich hat sie Stullen dabei.' }] }] };
redeZu('finale', FINALE);
export const figuren = [rost('einzug-rost-schluss', 'einzug-schluss', 'park.tor', [280, 390], 'wartet am Tor', 'finale', 'Da ist er ja. Und er hat noch alle Finger.', 5, FINALE)];

export const AB = new Date(2027, 1, 28).getTime(); // 28.2.2027, 0 Uhr (Ortszeit)
const jetzt = k => k.env?.now?.() ?? 0, fertig = k => k.s.einmal['einzug-finale-fertig'] != null, VORHER = 2 * 864e5;
export const reif = k => jetzt(k) >= AB && !fertig(k);
export const bald = k => jetzt(k) >= AB - VORHER && jetzt(k) < AB && !fertig(k); // ab dem 26.2. steht es unter „Heute“, und wer am 28. keine Zeit hat, bestellt die Direktion früher (Herr Klemm, Leitstand unter „Park und Tag“)
const datum = k => (jetzt(k) < AB ? `${new Date(jetzt(k)).getDate()}. Februar` : '28. Februar');
export const bestellbar = k => !aktuell(k) && bald(k);
export const bestellen = k => { finaleAn(k); wirke({ kennt: 'park.tor', sagt: 'Christian ruft an. Es klingelt einmal. „Wir stehen schon am Stahltor“, sagt von Rost. Die Familie ist auch da.' }, k); geh(k); };
export function minute(k) { // am 28.2. zu jeder Parkstunde, sobald die Ankunft vorbei ist: Wer nur kurz hereinschaut, verpasst es sonst
  if (k.s.flags[FIN] || schritt(k) || !reif(k)) return;
  finaleAn(k); wirke({ kennt: 'park.tor', sagt: 'Der 28. Februar. Die alte Direktion wartet am Stahltor, die ganze Familie ist da.' }, k);
}
/** Der zweite Bund: Morgens hat jemand aufgeschlossen */
export function morgen(k) { const w = ZWEITER[k.s.flags['einzug-zweitschluessel']]; if (w) wirke({ laune: 2, tagebuch: w[2] }, k); }
export const dinge = { 'einzug-goldschluessel': { name: 'Der erste Schlüssel', text: 'Klein, golden, 41 Jahre alt. Passt in kein Schloss mehr. Öffnet trotzdem alles.', stapel: 1, bild: 'park/einzug/goldschluessel' } };
