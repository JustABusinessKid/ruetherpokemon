// Park-Welt, Paket „einzug“: das Finale am 28.2. Die alte Direktion kommt zurück, liest die Bilanz des Monats vor (js/park/sim/leitung) und nimmt den Schlüssel entgegen.
// Je nach Bilanz andere Sätze, nie ein Scheitern; danach läuft der Park weiter.
import { wirke } from '../../ibiza/kern.js';
import { park, parkuhr } from '../simwelt.js';
import { finaleAn, finaleAus, redeZu, schritt, FIN } from './schritt.js';
import { PFIFF, rost } from './auftakt.js';

const zahl = n => Math.round(n).toLocaleString('de-DE'), mio = n => (n >= 1e6 ? `${(n / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Millionen Euro` : `${zahl(n)} Euro`);
const STUFEN = ['Parkleiter mit Auszeichnung', 'Solide geführt', 'Der Park lief', 'Der Februar ist geschafft'];
/** Die Bilanz: nach 28 gerechneten Tagen die der Leitung, vorher das, was bis heute zusammenkam; ohne Simulation null */
export function bilanz(k) {
  const L = park(k)?.lies('leitung'); if (!L) return null;
  const b = L.bilanz; if (b) return { tage: b.tage, umsatz: b.umsatz, gaeste: b.gaeste, zuf: b.zufriedenheit, stufe: Math.max(0, STUFEN.indexOf(b.wertung.titel)), faelle: b.stoerfaelle, selbst: b.entscheidungen.selbst, vertreter: b.entscheidungen.stellvertreter };
  const zuf = L.zufriedenheit.heute; return { tage: null, umsatz: L.umsatz.monat, gaeste: null, zuf, stufe: zuf >= 88 ? 0 : zuf >= 75 ? 1 : zuf >= 60 ? 2 : 3, faelle: null, selbst: null, vertreter: null, tag: parkuhr(k)?.tag };
}
const stufe = k => bilanz(k)?.stufe ?? 2;
const ZAHLEN = k => { const b = bilanz(k); if (!b) return 'Frau Kessel schlägt die Bücher auf. Alle Seiten sind voll. „Es war jeden Tag jemand da“, sagt sie. „Im Februar.“';
  return `Frau Kessel liest vor. „${b.gaeste ? `${zahl(b.gaeste)} Gäste in ${b.tage} Tagen. ` : ''}Umsatz ${mio(b.umsatz)}. Zufriedenheit ${zahl(b.zuf)} von 100.${b.faelle != null ? ` ${zahl(b.faelle)} Störfälle, alle überstanden.` : ''}“${b.selbst ? ` ${zahl(b.selbst)} Entscheidungen hat Christian selbst getroffen${b.vertreter ? `, ${zahl(b.vertreter)} der Stellvertreter` : ''}.` : ''} Unten steht: „${STUFEN[b.stufe]}.“`; };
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
  { sagt: k => `28. Februar. Die alte Direktion steht wieder am Tor, im selben Mantel. Die ganze Familie ist gekommen. „Ein Februar war ausgemacht“, sagt von Rost. Er schaut hoch zum Schild. „${k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane'}. Es quietscht nicht mal.“`, wahl: [{ text: 'Die Bilanz, bitte', weiter: 'bilanz' }] },
  { id: 'bilanz', nur: true, sagt: ZAHLEN, wirkung: { ton: 'quest' }, wahl: [{ text: 'Und? Was heißt das?', weiter: 'urteil' }] },
  { id: 'urteil', nur: true, sagt: k => URTEIL[stufe(k)], wahl: [{ text: 'Und Herr Kolben?', weiter: 'kolben' }] },
  { id: 'kolben', nur: true, sagt: k => KOLBEN[k.s.flags['einzug-wartung']] || 'Herr Kolben hat das dicke Buch mitgebracht. Zwischen Januar und März klebt jetzt eine leere Seite. „Da schreibe ich euch rein“, sagt er.', wahl: [{ text: 'Den Schlüssel übergeben', weiter: 'schluessel', wirkung: { ton: 'coin' } }] },
  { id: 'schluessel', nur: true, wirkung: { gib: { 'einzug-goldschluessel': 1 } }, sagt: 'Christian legt den Generalschlüssel in von Rosts Hand. Es fällt ihm nicht leicht, Hildegard hilft. Von Rost wiegt ihn, lächelt und gibt ihn zurück. „Nächstes Jahr ist wieder Wartung. Einer muss sie ja absagen.“ Dann legt er einen kleinen goldenen dazu. „Der erste. Passt in kein Schloss mehr. Öffnet trotzdem alles.“', wahl: [{ text: 'Und wer bekommt den zweiten Bund?', weiter: 'wer' }] },
  { id: 'wer', nur: true, sagt: 'Ein zweiter Schlüsselbund, für den Fall, dass Christian verschläft. Alle strecken die Hand aus. Moshe streckt beide aus. Er darf nicht.', wahl: Object.entries(ZWEITER).map(([p, [text, sagt]]) => ({ text, sagt, weiter: 'ende', wirkung: { flag: { 'einzug-zweitschluessel': p }, laune: 5 } })) },
  { id: 'ende', nur: true, wirkung: k => { k.s.flags['einzug-feuerwerk'] = Math.round(k.l.ms); k.s.flags['einzug-tor'] = Math.round(k.l.ms); wirke({ ton: PFIFF, laune: 15, effekt: [{ art: 'jubelt', at: [280, 391], karte: 'park', r: 12, ms: 8000 }] }, k); }, sagt: 'Von Rost legt den Hebel um. Sieben Zahnräder, ein Pfiff, und über dem Tor geht das Feuerwerk hoch. Der Februar ist vorbei. Der Park nicht.', wahl: [
    { text: 'Zuschauen', wirkung: k => { finaleAus(k); wirke({ nie: 'einzug-finale-fertig', tagebuch: `28. Februar: Schlüssel übergeben, Schlüssel zurückbekommen. ${STUFEN[stufe(k)]}.` }, k); }, sagt: 'Hildegard hat Stullen dabei. Natürlich hat sie Stullen dabei.' }] }] };
redeZu('finale', FINALE);
export const figuren = [rost('einzug-rost-schluss', 'einzug-schluss', 'park.tor', [280, 390], 'wartet am Tor', 'finale', 'Da ist er ja. Und er hat noch alle Finger.', 5, FINALE)];

export const AB = new Date(2027, 1, 28).getTime(); // 28.2.2027, 0 Uhr (Ortszeit)
export const reif = k => (k.env?.now?.() ?? 0) >= AB && k.s.einmal['einzug-finale-fertig'] == null;
export const bald = k => { const t = k.env?.now?.() ?? 0; return t >= AB - 2 * 864e5 && t < AB; }; // zwei Tage vorher steht es unter „Heute“
export function minute(k) { // zwischen 9 und 23 Uhr der Parkuhr, sobald die Ankunft vorbei ist
  if (k.s.flags[FIN] || schritt(k) || !reif(k) || k.l.min < 540 || k.l.min > 1380 || k.karte === 'park-lounge') return;
  finaleAn(k); wirke({ kennt: 'park.tor', sagt: 'Der 28. Februar. Die alte Direktion wartet am Stahltor, die ganze Familie ist da.' }, k);
}
/** Der zweite Bund: Morgens hat jemand aufgeschlossen */
export function morgen(k) { const w = ZWEITER[k.s.flags['einzug-zweitschluessel']]; if (w) wirke({ laune: 2, tagebuch: w[2] }, k); }
export const dinge = { 'einzug-goldschluessel': { name: 'Der erste Schlüssel', text: 'Klein, golden, 41 Jahre alt. Passt in kein Schloss mehr. Öffnet trotzdem alles.', stapel: 1, bild: 'park/einzug/goldschluessel' } };
