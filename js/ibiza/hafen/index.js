// Ibiza-Welt, Paket „hafen“ (Runde vom 26.12.2026): Yachthafen von Ibiza-Stadt. Yachten mit Besatzung und Besitzern, an Bord der „Gran Dividendo“ (Karte stadt-yacht),
// Fischer am Morgen, Fähre, Hafenrundfahrt, Kreuzfahrttag, Angler, Hafenbecken, Obelisk, Mole, Kaipromenade, Sammlung „Hafen“. Übergabe: docs/ibiza/hafen.md.
import { fuege } from '../strand/hilfe.js';
import { hhmm, minuten, gilt } from '../kern.js';
import { H, ALBUM, FEST, KREUZ, STEG, EINGELADEN, verbannt, wt } from './hilfe.js';
import yachten from './yachten.js';
import bord from './bord.js';
import fischer, { fangHeute } from './fischer.js';
import faehre, { FAHRPLAN } from './faehre.js';
import wasser from './wasser.js';

const TEILE = [yachten, bord, fischer, faehre, wasser], p = fuege('hafen', ...TEILE);
// [Kennung, Name, Text, Hinweis, geheim]
const EINTRAEGE = [
  ['gebuehr', 'Liegegebühren', 'Nach Vereinbarung und Anzahlung.', 'Die Tafel des Hafenmeisters am Westkai.'],
  ['gucken', 'Yachten geguckt', 'Mehr Geld im Wasser, als das Hotel wert ist.', 'Eine Bank am Westkai.'],
  ['hecks', 'Heckparade', 'Kein Name ohne Geld darin.', 'An den Stegen und am Westkai stehen die Namen am Heck. Sechs lesen.'],
  ['feierabend', 'Filterkaffee auf der „Feierabend“', 'Das Einzige im Hafen, das nichts kostet.', 'Am Westkai liegt das kleinste Schiff. Vormittags gibt es Kaffee.'],
  ['pumpe', 'Die Lenzpumpe', 'Es war die Sicherung.', 'Frau Koslowski braucht jemanden, der der Technik misstraut.'],
  ['gisela', 'Tante Gisela', 'Sechs Jahre geputzt, falls sie kommt.', 'Die Besatzung am Ostkai wartet auf eine ältere Dame.'],
  ['gisela-frage', 'Falls sie kommt', 'Das sauberste Schiff, auf dem nie jemand war.', 'Die Besatzung der längsten Yacht fragen.'],
  ['sinprisa', 'Eine Runde mit Doña Remedios', 'Sie hat immer vier Asse.', 'Am Ostkai wird Karten gespielt, vormittags und abends.'],
  ['aktenzeichen', 'Zwei Zentimeter Name', 'Das Heck liegt tiefer als der Bug.', 'Früh am Ostkai malt einer am Heck.'],
  ['namen', 'Drei Namen, ein Schiff', 'Unpfändbar.', 'An drei verschiedenen Werktagen das Heck am Ostkai lesen.'],
  ['doktor', 'Kognak über Fristen', 'Viktors schönster Abend.', 'Abends liest am Ostkai ein Anwalt Urteile. Er sucht einen Kenner.'],
  ['einladung', 'Auf der Liste', 'Eingeladen vom Besitzer persönlich.', 'Ab sieben steht der Besitzer der größten Yacht am Westkai.'],
  ['lieferant', 'Lieferung für die Kombüse', 'Mit einer Kiste in der Hand fragt keiner.', 'Die Köchin der großen Yacht sucht Träger: früh am Fischerkai, um vier am Steg.'],
  ['fest', 'Fest auf der Gran Dividendo', 'Das größte im Hafen. Sagt er.', 'Ab neun an der Gangway anstehen.'],
  ['visitenkarte', 'Visitenkarte', 'Ein kleines Schiff. Dreißig Meter.', 'Auf dem Fest mit Gästen reden.'],
  ['whirlpool', 'Whirlpool mit Hafenblick', 'Geheizt. Im August.', 'Auf dem Sonnendeck, wenn man an Bord sein darf.'],
  ['steuer', 'Hart Backbord', 'Der Hafen blieb, wo er war.', 'Auf der Brücke der Yacht.'],
  ['horn', 'Der rote Knopf', 'Hundertachtzehn Dezibel.', 'Auf der Brücke. Mittags ist sie leer.', true],
  ['dauerton', 'Zehn Minuten Horn', 'Ein bekannter Fehler bei dem Modell.', 'Micha und ein roter Knopf.', true],
  ['tresor', 'Der Tresor des Besitzers', 'Vier Rädchen, ein Geburtsjahr.', 'Vom Wasser aus sieht man durchs Bullauge.', true],
  ['heck', 'Über die Badeleiter', 'Tropfend aufs Teak.', 'Vom Wasser her kommt man ans Heck.', true],
  ['festmacher', 'Über die Festmacher', 'Hand über Hand.', 'Nachts am Kopf von Steg 2.', true],
  ['baden', 'Von Bord geflogen', 'Im Wortsinn.', 'Ungebeten an Bord erwischt werden.', true],
  ['fang', 'Fang des Tages', 'Vor einer Stunde noch im Wasser.', 'Am Fischerkai, werktags von sieben bis zehn.'],
  ['netze', 'Netze geflickt', 'Der Knoten hält.', 'Am Fischerkai, vormittags ab zehn.'],
  ['garn', 'Seemannsgarn', 'Der Thunfisch hat sie aus Mitleid losgelassen.', 'Mateu dreimal erzählen lassen.'],
  ['ausfahrt', 'Im Morgengrauen draußen', 'Halb sechs, der Himmel hinter der Mole wird rosa.', 'Zweimal Netze flicken, dann im Boot schlafen.'],
  ['katzen', 'Die Kaikatzen', 'Sie folgen ihr jetzt.', 'Fisch von gestern mögen nur noch drei.'],
  ['moewen', 'Vierzig Möwen', 'Kein Angler blieb trocken.', 'Hildegard, eine Möwe und ein Fisch von gestern.'],
  ['faehre', 'Die Fähre legt an', 'Leute steigen aus. Niemand steigt ein.', 'Zur Ankunft am Fährterminal stehen.'],
  ['ausgebucht', 'Ausgebucht', 'Aus einem guten Grund.', 'Am Schalter im Fährterminal fragen.'],
  ['gruende', 'Alle sieben Gründe', 'Ein Ticket gibt es trotzdem nicht.', 'An jedem Wochentag einmal am Schalter fragen.'],
  ['nachgerechnet', 'Reserviert für Ausgebuchte', 'Mit Datum und Uhrzeit.', 'Ramona zählt nach, Viktor verlangt das Beschwerdebuch.'],
  ['rundfahrt', 'Hafenrundfahrt', 'Nichts davon stimmt.', 'Kapitän Baltasar ruft am Westkai vor seinem Holzboot, zehn bis sieben.'],
  ['akkord', 'Führung im Akkord', 'Vierzehn Sehenswürdigkeiten in zwölf Minuten.', 'Nur am Kreuzfahrttag (Mittwoch und Samstag).'],
  ['bug', 'Der Bug am Pier', 'Vierzehn Decks winken zurück.', 'Am Kreuzfahrttag neben dem Fährterminal.'],
  ['becken', 'Im Hafenbecken', 'Diesel und Sonnencreme.', 'Baden verboten. Auch Ihnen.', true],
  ['gefallen', 'Der Kai war zu Ende', 'Ihr nicht.', 'Betrunken an der Kante stehen.', true],
  ['polizei', 'Hafenpolizei', 'Megafon, aus einem Meter.', 'Im Becken dauert es nicht lange.', true],
  ['treib-sandale', 'Sandale, Größe 46', 'Mit Socke.', 'Treibt im Becken. Jeden Tag woanders.'],
  ['treib-flasche', 'Flasche mit Zettel', 'Zugekorkt.', 'Treibt im Becken.'],
  ['treib-fender', 'Fender „G. D.“', 'Abgetrieben.', 'Treibt im Becken.'],
  ['treib-hut', 'Strohhut ohne Kopf', 'Er hat Haltung.', 'Treibt im Becken.'],
  ['flaschenpost', 'Flaschenpost', 'Gezeichnet: ein Nachbar vom Ostkai.', 'Eine Flasche aufmachen.'],
  ['angeln', 'Geangelt', 'So ist das hier.', 'Don Anselmo hat eine zweite Rute.'],
  ['schweigen', 'Dreißig Minuten Schweigen', 'Das längste Gespräch seines Urlaubs.', 'Viktor und ein Angler.'],
  ['mole', 'Auf der Mole', 'Hinter euch die Stadt, vor euch nichts.', 'Bis ans Ende der Mole gehen und sitzen.'],
  ['abendmole', 'Abend auf der Mole', 'Erst gold, dann rosa, dann teuer beleuchtet.', 'Zwischen halb acht und halb neun dort sitzen.'],
  ['leuchtfeuer', 'Drei kurz, eins lang', 'Hier ist Ibiza. Oder: Kommt essen.', 'Nachts am Leuchtfeuer.'],
  ['obelisk', 'Obelisk der Korsaren', 'Seeräuber mit Erlaubnis.', 'Am Kai, mitten auf der Promenade.'],
];
p.sammlungen[ALBUM] = { name: 'Hafen', text: 'Yachten, Fischer, Fähre und alles, was im Becken treibt.', eintraege: EINTRAEGE.map(([id, name, text, hinweis, geheim]) => ({ id: H(`a-${id}`), name, text, hinweis, ...(geheim && { geheim: true }) })),
  belohnung: [{ ab: 10, text: 'Kennt den Hafen', wirkung: { sats: 600 } }, { ab: 25, text: 'Gehört zum Hafen', wirkung: { gib: { [H('muetze')]: 1 }, ruf: { hafen: 5 } } }, { alle: true, text: 'Hafenmeister ehrenhalber', wirkung: { sats: 5000, tagebuch: 'Im Hafen von Ibiza-Stadt gibt es nichts mehr, was wir nicht gesehen, gegessen oder hineingeworfen hätten.' } }] };
p.dinge[H('muetze')] = { name: 'Kapitänsmütze', text: 'Weiß, mit Anker. Wer sie trägt, wird am Kai gegrüßt und vom Besitzer der großen Yacht für seinesgleichen gehalten.', platz: 'kopf', tags: ['sonnenschutz', 'hafen-muetze'], schutz: { sonne: 0.5 }, zeichne: { form: 'kappe', farbe: '#FFFFFF' } };

const inStadt = k => /^stadt/.test(k.karte || '');
// „Man hört“: in der Stadt, was am Hafen gerade geht; im Hotel nur der Kreuzfahrttag
function gehoert(k) {
  const l = k.l, out = [], dazu = (id, ort, wann, text, jetzt = false) => out.push({ id: H(`h-${id}`), ort, wann, text, jetzt });
  if (l.ereignisse.includes(KREUZ)) dazu('kreuz', 'stadt.kai-ost', 'bis 17:00', 'In Ibiza-Stadt liegt ein Kreuzfahrtschiff am Pier: Die Stadt ist voll, alles kostet mehr, Führungen im Akkord.', true);
  if (!inStadt(k)) return out;
  if (verbannt(k)) dazu('verbot', STEG, 'bis übermorgen', 'Hausverbot auf der Gran Dividendo. Kuhnert an der Gangway vergisst es für 500 Sats.', true);
  if (k.s.flags[H('an-bord')]) dazu('ausfahrt', 'stadt.fischerkai', '05:30', 'Um halb sechs wirft Mateu die Leinen los. Ihr liegt schon im Boot.', l.min < 360);
  if (fangHeute(k) && l.min < 600) dazu('fang', 'stadt.fischerkai', '07:00 bis 10:00', `Am Fischerkai gibt es den Fang des Tages: ${fangHeute(k)}. Pep in der Sa Barca Vella brät ihn euch.`, l.min >= 420);
  if (l.min >= 600 && l.min < 780) dazu('netze', 'stadt.fischerkai', '10:00 bis 13:00', 'Die Fischer flicken Netze. Wer zweimal hilft, darf mit hinausfahren.', true);
  const f = FAHRPLAN.map(minuten).find(m => m > l.min);
  if (f != null) dazu('faehre', 'stadt.faehrterminal', hhmm(f), `Die nächste Fähre legt um ${hhmm(f)} an. Mitfahren: ausgebucht. Warum, sagt der Schalter. Heißt es.`);
  if (l.min >= 1020 && l.min < 1470) dazu('fest', l.ereignisse.includes(FEST) ? STEG : 'stadt.kai-west', 'ab 21:00', gilt(EINGELADEN, k) ? 'Ihr steht auf der Liste der Gran Dividendo: Steg 2, ganz vorn. Buffet und Whirlpool.' : 'Auf der Gran Dividendo ist ab neun Fest. Hinein: Einladung vom Besitzer (ab sieben am Westkai), als Lieferant, verkleidet, vom Wasser oder nachts über die Leine.', l.ereignisse.includes(FEST));
  if (l.min >= 600 && l.min < 1140 && !l.wetter.nass && out.length < 4) dazu('rundfahrt', 'stadt.kai-west', '10:00 bis 19:00', 'Hafenrundfahrt mit Kapitän Baltasar: 40 Minuten, vom Wasser sieht man in die Yachten.', true);
  return out.slice(0, 4);
}
export default { ...p, rufworte: yachten.rufworte, daten: TEILE.flatMap(t => t.daten || []), gehoert };
export { fangHeute };
