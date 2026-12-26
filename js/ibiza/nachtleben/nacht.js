// Ibiza-Welt, Paket „nachtleben“: der Verlauf einer Nacht in der Stadt. Parade um 22:00 durch La Marina zum Hafen (Stelzen, Trommler, Zettelverteiler, Menge,
// ein Langfinger), was „Man hört“ je Stunde sagt, was der Pegel anrichtet (singen, verlieren, falscher Bus) und was der nächste Morgen davon weiß.
import { N, B, ALBUM, stempel, STADT, IN_STADT, TUER, CLUB, heute, gestern, hat, wirke, hhmm0 } from './gemein.js';
import { verliere, BAR_LISTE } from './bars.js';

const PARADE = N('parade'), ROUTE = ['stadt.mercat-vell', 'stadt.hippiemarkt', 'stadt.bar-09', 'stadt.obelisk'], LAEUFT = { ereignis: PARADE };
const TROCKEN = { nicht: { wetter: ['regen', 'flut'] } }; // wann die Parade zieht. Der Zettelverteiler hängt daran statt am Ereignis: Sonst gilt er um 22:40 als nie mitgelaufen und springt vom Obelisken zurück zum Mercat Vell
const START = ROUTE[0]; // Ort der Parade im Tagesprogramm: wo sie losgeht (am Hippiemarkt steht um diese Zeit schon der Markt selbst im Programm)
const BAND = N('bandchen'), sats = k => k.env?.sats?.get?.() ?? 0, inStadt = k => STADT.includes(k.karte);
// neben: Wer vorangeht, bricht wie seine Begleiter sofort auf (figuren.js abschnitt). Sonst wartet er bis zu zwölf Urlaubsminuten, der Zug läuft ihm davon, und er springt hinterher
const zug = (x = {}) => [{ von: '05:30', weg: true }, { von: '22:00', runde: ROUTE, takt: 10, wenn: LAEUFT, neben: N('vortaenzer'), tut: 'zieht mit der Parade', ...x }, { von: '22:00', weg: true }, { von: '22:40', weg: true }];
// Alle anderen halten sich an den ersten Stelzenläufer: So bleibt der Zug ein Zug (und ein Gedränge), statt sich über den Platz zu verteilen
const mit = (x = {}) => [{ von: '05:30', weg: true }, { von: '22:00', mit: N('vortaenzer'), wenn: LAEUFT, tut: 'zieht mit der Parade', ...x }, { von: '22:00', weg: true }, { von: '22:40', weg: true }];

// Wirkungen, die aus Funktionen heraus laufen (on.minute, on.ort, on.tag): hier als Daten, damit die Prüfung des Rahmens sie sieht
const F = {
  sonne: { einmal: N('a-sonne'), sagt: 'Die Sonne ist weg. In den Gassen gehen die Lichter an, die Rollläden hoch.' },
  voll: { einmal: N('a-voll'), sagt: 'Elf Uhr. Jetzt ist es voll. In den Gassen geht man seitwärts.' },
  bald: { einmal: N('a-bald'), sagt: 'Noch zwanzig Minuten bis zum letzten Bus (00:10, Haltestelle am Hafen).', kennt: 'stadt.bushalt' },
  gleich: { einmal: N('a-bald'), sagt: 'Der letzte Bus fährt gleich: 00:10, Haltestelle am Hafen.', kennt: 'stadt.bushalt' }, // wer erst nach 23:53 in die Stadt kommt: Die zwanzig Minuten stimmen dann nicht mehr
  weg: { einmal: [N('a-weg'), N('geblieben')], ...stempel('geblieben'), sagt: 'Zehn nach zwölf. Der letzte Bus ist weg. Wer jetzt noch hier ist, bleibt, bis um 02:30 der Nachtbus kommt. Oder nimmt das Taxi.', kennt: 'stadt.taxistand', tagebuch: 'Den letzten Bus fahren lassen. Die Nacht in der Stadt geblieben.' },
  singt: { einmal: [N('gesungen'), N('gesungen-strasse')], laune: 3, ruf: { nachtleben: -1 }, effekt: { art: 'steigt', was: 'note', gruppe: true, n: 6 }, ...stempel('gesungen'), tagebuch: 'Nachts in der Gasse gesungen. Zwei Strophen. Die zweite gibt es nicht.' },
  bus: { einmal: N('falschbus'), dauert: 25, laune: -3, versetze: { ort: 'stadt.taxistand', platz: 'treff' }, ...stempel('bus'), sagt: 'Ein Bus hält. Ihr steigt ein. Es ist der mit der Drei im Fenster. Er fährt im Kreis. Endstation: Taxistand.', tagebuch: 'In den falschen Bus gestiegen. Eine Runde um die Altstadt, Endstation Taxistand.' },
  gewarnt: { einmal: N('falschbus'), laune: 2, sagt: 'Der Bus mit der Drei im Fenster hält. Ihr winkt ab. Kapitän Rufus hatte recht.' },
  bandWeg: { nimm: { [BAND]: 1 }, sagt: 'Das Bändchen von gestern Nacht gilt nicht mehr. Es klebt trotzdem.' },
  morgenLied: { merkeBei: { 'familie-hildegard': { nachtlied: '+1' }, 'gaeste-rezeption': { nachtlied: '+1' } }, tagebuch: 'Der Busfahrer hat erzählt, wer gestern Nacht in der Stadt gesungen hat. Das Hotel weiß es jetzt auch.' },
  morgenRaus: { merkeBei: { [N('tuersteher')]: { raus: '+1' } }, tagebuch: 'Gestern aus dem Soterrani geflogen. Der Türsteher merkt sich so etwas.' },
  morgenHeld: { ruf: { nachtleben: 1 }, tagebuch: 'In Sa Penya summen sie heute den Refrain von gestern.' },
  stehlen: { einmal: N('bestohlen'), laune: -3, sagt: 'Später merkst du es: Die Münzen aus der Hosentasche sind weg. Der Mann mit dem „Perdón“ auch.', tagebuch: 'In der Parade angerempelt worden. Danach fehlte Geld.' },
};
const singSatz = k => (k.team.includes('hildegard') ? 'Hildegard singt vor. Alle Strophen.' : k.team.includes('viktor') ? 'Viktor singt die Hausordnung. Auf die Melodie von nichts.' : k.team.includes('christian') ? 'Christian singt „plus siebzig Prozent“. Als Kanon. Allein.' : 'Es wird gesungen. Laut, falsch und gern.');

// Der Verlauf: [von, bis, Ort, Satz]. gehoert() zeigt daraus, was jetzt gilt und was als Nächstes kommt
const VERLAUF = [
  ['19:00', '20:12', 'stadt.bar-06', 'Sonnenuntergang um 20:12. Von der Dachterrasse Es Terrat in Dalt Vila sieht man ihn am besten.'],
  ['19:00', '22:00', 'stadt.bar-01', 'Erste Runde: Bis zehn gelten in allen Bars die kleinen Preise.'],
  ['22:00', '22:40', START, 'Parade: Stelzen und Trommler ziehen vom Mercat Vell durch La Marina zum Hafen. Dahinter verteilt einer Bändchen.'],
  ['22:00', '04:00', TUER, 'Die Tanzbar Es Soterrani in Sa Penya hat auf. Lange Hose, kein Hut vom Stand (mittwochs umgekehrt).'],
  ['23:00', '00:10', 'stadt.bushalt', 'Der letzte Bus zum Hotel fährt um 00:10. Danach bleiben das Taxi und um 02:30 der Nachtbus.'],
  ['00:10', '04:00', 'stadt.taxistand', 'Der Bus ist weg. Jetzt sind die da, die bleiben. Die Preise auch.'],
];
export function gehoert(k) {
  if (k.l.min < 1020) return [];                                                    // vor fünf Uhr nachmittags weiß es keiner
  if (!inStadt(k)) return k.l.min < 1440 ? [{ id: N('stadt'), ort: 'stadt.hippiemarkt', jetzt: k.l.min >= 1140, wann: '19:00 bis 04:00', text: 'In Ibiza-Stadt machen um sieben die Bars auf, um zehn zieht die Parade durch La Marina. Der letzte Bus zurück fährt um 00:10.' }] : [];
  return VERLAUF.map(([von, bis, ort, text]) => ({ id: N(`v-${von}`), ort, von: hhmm0(von), bis: hhmm0(bis), wann: `${von} bis ${bis}`, text })).filter(z => z.bis > k.l.min && (z.ort !== START || k.l.ereignisse.includes(PARADE) || k.l.min < 1320))
    .map(z => ({ ...z, jetzt: k.l.min >= z.von })).slice(0, 3);
}

const E = (id, name, text, hinweis, geheim = false) => ({ id: N(`s-${id}`), name, text, hinweis, ...(geheim && { geheim: true }) });
export default {
  ereignisse: [{ id: PARADE, name: 'Parade in Ibiza-Stadt', text: 'In Ibiza-Stadt zieht jetzt die Parade durch La Marina zum Hafen.', um: '22:00', dauer: 40, ort: START, wenn: TROCKEN,
    wirkung: [{ wenn: IN_STADT, wirkung: { ton: [{ f: 110, t: 0.12, type: 'square' }, { f: 110, t: 0.12, type: 'square' }, { f: 165, t: 0.2, type: 'square' }], sagt: 'Trommeln vom Mercat Vell her. Die Parade kommt.' } }] }],
  orte: {
    'stadt.hippiemarkt': { klang: [{ vor: true, wenn: LAEUFT, musik: { bpm: 126, noten: [36, 36, 43, 36, 0, 43, 36, 43], form: 'square', laut: 0.3 }, rauschen: { laut: 0.5, tief: 1800, welle: 0.4 } }] },
    'stadt.bar-09': { klang: [{ vor: true, wenn: { ereignis: PARADE, zeit: ['22:18', '22:32'] }, musik: { bpm: 126, noten: [36, 36, 43, 36, 52, 43, 36, 55], form: 'square', laut: 0.3 }, rauschen: { laut: 0.5, tief: 1900, welle: 0.4 } }] }, // vor dem Trasto spielt die Band mit
    'stadt.obelisk': { klang: [{ vor: true, wenn: LAEUFT, musik: { bpm: 126, noten: [36, 36, 43, 36, 0, 43, 36, 43], form: 'square', laut: 0.24 }, rauschen: { laut: 0.4, tief: 1800, welle: 0.4 } }] },
  },
  figuren: [
    { id: N('vortaenzer'), name: 'Tänzer auf Stelzen', bild: B('g-stelzen'), tags: ['stadt', N('parade')], tag: zug({ als: { bewegt: 'tanzt' } }),
      nah: [{ r: 6, einmal: 'tag', sagt: 'Vamos!', wirkung: { ...stempel('parade'), laune: 5, tagebuch: 'Die Parade gesehen: Stelzen, Federn, Trommeln, mitten durch La Marina.' } }] },
    { id: N('stelzen'), name: 'Tänzer auf Stelzen', n: 2, versatz: 1, bild: B('g-stelzen'), tags: ['stadt', N('parade')], tag: mit({ als: { bewegt: 'tanzt' } }) },
    { id: N('trommler'), name: 'Trommler', n: 4, versatz: 1, bild: B('g-trommler'), tags: ['stadt', N('parade')], tag: mit({ als: { bewegt: 'wippt' } }) },
    { id: N('menge'), n: 12, versatz: 1, tags: ['stadt', N('menge')], tag: mit({ tut: 'läuft der Parade nach' }) },
    // Bändchen: vor der Parade am Mercat Vell, mit ihr unterwegs, danach bis 00:20 am Obelisken. Bei Regen bleibt er unter den Säulen der Markthalle
    { id: N('verteiler'), name: 'Mann mit den Zetteln', zeigName: true, tags: ['stadt', N('parade')], look: { hemd: '#39FF8A', haar: '#111111', hut: 'kappe', hand: 'brief' }, nachts: true,
      tag: [{ von: '05:30', weg: true }, { von: '21:00', ort: 'stadt.mercat-vell', platz: 'treff', tut: 'verteilt Zettel' }, { von: '22:00', runde: ROUTE, takt: 10, wenn: TROCKEN, neben: N('vortaenzer'), tut: 'verteilt Zettel hinter der Parade' }, { von: '22:00', ort: 'stadt.mercat-vell', platz: 'treff', tut: 'verteilt Zettel' },
        { von: '22:40', ort: 'stadt.obelisk', platz: 'treff', tut: 'verteilt die letzten Zettel' }, { von: '00:20', weg: true }],
      nah: [{ wenn: { einmal: N('band') }, r: 4, kommt: true, sagt: 'Heute Nacht! Soterrani! Bändchen!', einmal: 'besuch' }],
      rede: [{ sagt: ['Heute Nacht im Keller. Mit Bändchen an allen vorbei. Ohne Bändchen an mir vorbei.', 'Nimm eins. Nimm zwei. Ich werde nach Stück bezahlt.'], wahl: [
        { text: 'Bändchen nehmen', wenn: { einmal: N('band') }, zeige: 'immer', sperre: 'Du hast heute schon eins.', sagt: 'Er knotet es dir selbst um. Fest. „Gilt nur heute. Morgen ist es Papier.“', wirkung: { einmal: N('band'), gib: { [BAND]: 1 }, ...stempel('band'), kennt: CLUB } },
        { text: 'Was ist das für ein Laden?', sagt: '„Keller in Sa Penya. Lange Hose, kein Strandzeug. Mittwochs Touristennacht, da kommst du nur mit Hut vom Souvenirstand gratis rein. Der Türsteher heißt Macià. Sag nicht, dass du das von mir hast.“', wirkung: { kennt: [CLUB, TUER], einmal: N('regeln') } },
        { text: 'Kein Interesse' }] }] },
    // Wo es eng ist, arbeitet einer. An Hildegards Handtasche kommt er nicht vorbei
    { id: N('langfinger'), tags: ['stadt', N('parade')], look: { hemd: '#8A8A8A', haar: '#3B2F2F', hut: 'kappe' }, tag: mit({ tut: 'läuft sehr dicht an den Leuten vorbei' }),
      nah: [{ wenn: { ereignis: PARADE, team: 'hildegard', nie: N('ertappt') }, r: 2, sagt: 'Perdón, Señora …', einmal: 'tag', wirkung: { nie: N('ertappt'), sprich: { wer: 'hildegard', sagt: 'Finger weg, junger Mann. Ich habe drei Söhne großgezogen.' }, ruf: { nachtleben: 1 }, ...stempel('langfinger'), tagebuch: 'Ein Langfinger hat es bei Hildegards Handtasche versucht. Einmal.' } },
        { wenn: { ereignis: PARADE, einmal: N('bestohlen'), nicht: { team: 'hildegard' } }, r: 2, sagt: 'Perdón.', einmal: 'tag', wirkung: [{ wirkung: F.stehlen }, { wirkung: k => wirke({ sats: -Math.min(400, sats(k)) }, k) }] }] },
  ],
  zustaende: {
    [N('mut')]: { name: 'Mut angetrunken', art: 'gut', wirkt: { laune: 3 }, erklaert: 'Hilft auf der Bühne, in der Schlange und überall, wo man sich etwas trauen muss.' },
    [N('lokalheld')]: { name: 'Stimme von der Bühne', art: 'gut', wirkt: { laune: 4 }, warte: 0.7, erklaert: 'Die Wirte kennen dich. Bedient wird schneller, und Guillem hebt die Kordel.', tagebuch: 'Auf der Bühne gesungen und gefeiert worden.' },
    [N('heiser')]: { name: 'Heiser', art: 'schlecht', wirkt: { laune: -2 }, warte: 1.3, klang: { dumpf: 0.3 }, erklaert: 'Die Stimme ist auf der Bühne geblieben. Bestellen dauert länger.', sprueche: { alle: ['…', '(krächzt)'], viktor: ['Ich sage dazu nichts. Ich kann nicht.'] } },
    [N('ohrwurm')]: { name: 'Ohrwurm', art: 'gut', wirkt: { laune: 4 }, erklaert: 'Ein Lied aus der Stadt geht nicht mehr aus dem Kopf. Es hebt die Laune, bis es von selbst aufhört.', sprueche: { alle: ['Dadadaa, da-da …'], hildegard: ['Das summe ich jetzt bis Weihnachten.'] } },
    [N('abendrot')]: { name: 'Abendrot im Kopf', art: 'gut', wirkt: { erholung: 5, laune: 3 }, erklaert: 'Von der Dachterrasse auf den Hafen geschaut. Das erholt noch drei Stunden lang.', sicht: { saett: 1.15, farbton: 8 } },
    [N('getanzt')]: { name: 'Durchgetanzt', art: 'gut', wirkt: { laune: 3, erholung: -3 }, mal: { pegel: 0.8 }, erklaert: 'Wer tanzt, verträgt mehr. Das Hemd nicht.' },
    [N('salz')]: { name: 'Salz auf der Haut', art: 'gut', wirkt: { erholung: 4, laune: 2 }, erklaert: 'Nachts im Meer gewesen. Das erholt und hebt die Laune, bis das Salz abgeduscht ist.' },
  },
  sammlungen: { [ALBUM]: { name: 'Nachtleben', text: 'Was man in Ibiza-Stadt nach Sonnenuntergang erlebt haben kann.', eintraege: [
    ...BAR_LISTE.map(b => E(`bar-${b.nr}`, b.name, `${b.art}. Einmal etwas bestellt.`, `Ibiza-Stadt, ${b.art}, ab ${b.auf[0]}.`)), E('bar-04', 'Es Soterrani', 'Tanzbar im Keller. An der Bar etwas bestellt.', 'Unten im Soterrani, ab 22:00.'),
    E('parade', 'Parade', 'Stelzen, Federn, Trommeln.', 'Um 22:00 in La Marina, nicht bei Regen.'), E('band', 'Bändchen', 'Neonpapier, das Türen öffnet.', 'Der Mann mit den Zetteln, ab 21:00 am Mercat Vell.'), E('langfinger', 'Nicht mit Hildegard', 'Er hat es einmal versucht.', 'Mit Hildegard in der Parade.', true),
    E('schlange', 'Angestanden', 'Bis ganz nach vorn.', 'Vor dem Soterrani hinten anstellen.'), E('drin', 'Unten', 'Die Treppe hinunter.', 'In den Soterrani kommen.'), E('tanz', 'Getanzt', 'Zwanzig Minuten im Takt.', 'Auf die Tanzfläche.'),
    E('liste', 'Von der Tante', 'Der Name steht auf der Liste.', 'Rosalia in der Guitarra Coixa kennt den DJ.'), E('stulle', 'Die Señora', 'Ein Türsteher isst.', 'Mit Hildegard an die Tür.', true), E('recht', 'Paragraph Tür', 'Zwölf Minuten Vertragsrecht.', 'Mit Viktor an die Tür.', true), E('pult', 'Masseschleife', 'Es brummt nicht mehr.', 'Mit Micha zum DJ.', true),
    E('vip', 'Hinter der Kordel', 'Samt, Sofas, Namen.', 'Flasche mit Wunderkerze, ein guter Auftritt oder ein Investor.'), E('yacht', 'Die Serviette', 'Vierzig Meter, sechs Mann, ein Koch.', 'Dem Mann hinter der Kordel zuhören.', true), E('schlaf', 'Im Sitzen', 'Aufrecht. Neben der Box.', 'Mit Viktor auf die Bank an der Wand.', true),
    E('raus', 'Paragraph Treppe', 'Hinaufgetragen.', 'Aus dem Soterrani fliegen.'), E('verkleidet', 'Neu hier?', 'Hut, Brille, zweiter Versuch.', 'Nach dem Rauswurf mit Hut und Brille wiederkommen.', true), E('luke', 'Die Luke', 'Zwölf Sprossen, kein Stempel.', 'Jemand in der Carrer Alt zeichnet den Weg auf einen Bierdeckel.'), E('notausgang', 'Notausgang', 'Grünes Schild, andere Gasse.', 'Im Soterrani die schwere Tür.'),
    E('runde', 'Haken 14', 'Vierzehn Leute sagen deinen Namen falsch.', 'Im Pub eine Lokalrunde geben.'), E('held', 'Applaus', 'Freiwillig.', 'Auf der offenen Bühne bestehen, ab 21:00.'), E('pasch', 'Sechserpasch', 'Quim wird blass.', 'Der Würfelbecher in der Lluna Torta.', true), E('abendrot', 'Alle klatschen', 'Die Sonne geht trotzdem.', 'Zum Sonnenuntergang an der Brüstung von Es Terrat sitzen.'),
    E('regal', 'Das Regal dahinter', 'Ohne Etikett.', 'Don Pep dreimal zuhören.'), E('verraten', 'Spielverderber', 'Alle zeigen zur Tür.', 'In La Prórroga sagen, wie es ausgeht.', true), E('wunsch', 'Wunschlied', 'Bezahlt ist bezahlt.', 'In El Trasto ein Lied wünschen.'), E('kenner', 'Kenner', 'Es war geraten.', 'Die Blindprobe in Es Celleret.'), E('fels', 'Vom Fels', 'Drei Meter, schwarzes Wasser.', 'In Sa Roca Calenta springen. Vorher austrinken.'),
    E('gesungen', 'Nachtgesang', 'Zwei Strophen. Die zweite gibt es nicht.', 'Passiert von selbst, wenn es genug war.', true), E('bus', 'Die Drei im Fenster', 'Der Bus, der im Kreis fährt.', 'Mit zu viel im Kopf an die Haltestelle.', true), E('geblieben', 'Die, die bleiben', 'Der letzte Bus ist weg.', 'Nach 00:10 noch in der Stadt sein.'),
  ], belohnung: [{ ab: 8, text: 'Acht Nächte im Kopf', wirkung: { sats: 1500, laune: 5 } }, { ab: 20, text: 'Zwanzig: Die Stadt kennt euch', wirkung: { sats: 4000, ruf: { nachtleben: 5 } } }, { alle: true, text: 'Alles gesehen', wirkung: { sats: 9000, gib: { [N('flasche')]: 2 } } }] } },
  rufworte: { nachtleben: { name: 'Wirte der Stadt', stufen: [[30, 'Legende der Nacht'], [15, 'Stammgast'], [5, 'gern gesehen'], [-4, 'Tourist'], [-15, 'laut'], [-50, 'Hausverbot in Aussicht']] } },
  // Der Morgen danach: Wer durch drei Bars gezogen ist, hat durcheinander getrunken
  nacht: [{ wenn: k => BAR_LISTE.filter(b => k.s.heute.n[N(`in-${b.nr}`)]).length + (k.s.heute.n[N('in-04')] ? 1 : 0) >= 3 && (k.s.heute.max.pegel || 0) >= 40, wirkung: { kater: 14, tagebuch: 'Drei Bars, drei Sorten. Der Kopf hat Buch geführt.' } }],
  anhang: [
    { figur: 'familie-hildegard', nah: [{ wenn: { merk: { nachtlied: 1 }, nicht: { raum: STADT } }, r: 3, sagt: 'Du hast heute Nacht gesungen.', einmal: 'tag', wirkung: { merke: { nachtlied: 0 }, laune: -1, sagt: 'Hildegard: „Der Busfahrer hat es der Rezeption erzählt. Die Rezeption mir.“' } }] },
    { tags: ['rezeption'], nah: [{ wenn: { merk: { nachtlied: 1 }, nicht: { raum: STADT } }, r: 3, sagt: 'Guten Morgen. Wir haben gehört, Sie singen.', einmal: 'tag', wirkung: { merke: { nachtlied: 0 } } }] },
  ],
  sprueche: [
    { wenn: { raum: 'stadt', zeit: ['22:00', '05:00'], team: 'christian' }, wer: 'christian', sagt: 'Nach zehn kostet alles ein Drittel mehr. Das nenne ich Inflation mit Ansage.' }, { wenn: { raum: 'stadt', zeit: ['23:00', '05:00'], team: 'viktor' }, wer: 'viktor', sagt: 'Ich hätte gern einen Stuhl. Irgendeinen. Sofort.' },
    { wenn: { raum: 'stadt', zeit: ['20:12', '05:00'], team: 'micha' }, wer: 'micha', sagt: 'Die Leuchtschrift da flackert. Das ist der Trafo. Ich sage nur: Trafo.' }, { wenn: { raum: 'stadt', zeit: ['23:30', '05:00'], team: 'hildegard' }, wer: 'hildegard', sagt: 'Wann fährt der letzte Bus? Ich frage nur. Zum dritten Mal.' },
    { wenn: { raum: 'stadt', zeit: ['00:10', '05:00'], team: 'ramona' }, wer: 'ramona', sagt: 'Taxi geteilt durch fünf ist billiger als fünfmal Bus. Aber der Bus ist weg.' }, { wenn: { ereignis: PARADE, raum: 'stadt', team: 'viktor' }, wer: 'viktor', sagt: 'Eine Parade ohne Anmeldung. Das würde ich prüfen.' },
  ],
  daten: [F],
  on: {
    minute(k) {
      if (!inStadt(k) || k.l.min < 1140) return;
      if (!heute(k, 'unterwegs')) wirke({ einmal: N('unterwegs') }, k);
      const m = k.l.min, einmal = (key, ab, bis, w) => { if (m >= ab && m < bis && !heute(k, key)) wirke(w, k); };
      einmal('a-sonne', 1212, 1260, F.sonne); einmal('a-voll', 1380, 1420, F.voll); einmal('a-bald', 1430, 1434, F.bald); einmal('a-bald', 1434, 1450, F.gleich); einmal('a-weg', 1451, 1500, F.weg);
      const voll = (k.s.werte.pegel || 0) >= 85, betrunken = (k.s.werte.pegel || 0) >= 60;
      if (betrunken && !heute(k, 'gesungen-strasse') && k.rng() < (voll ? 0.3 : 0.1)) wirke([{ wirkung: F.singt }, { wirkung: { sagt: singSatz(k) } }], k);
      if (voll && !heute(k, 'verloren') && k.rng() < 0.15) { wirke({ einmal: N('verloren') }, k); verliere(k, k.s.flags[N('zuletzt')] || 'stadt.bar-01'); }
    },
    ort(k, o) {
      if (o !== 'stadt.bushalt' || heute(k, 'falschbus') || k.l.min < 1350 || k.l.min >= 1450) return;
      const p = k.s.werte.pegel || 0;
      if (p < 60) return;
      if (heute(k, 'gewarnt')) wirke(F.gewarnt, k); else if (p >= 85 || k.rng() < 0.5) wirke(F.bus, k);
    },
    tag(k) {
      if (hat(k.s, BAND) > 0) wirke(F.bandWeg, k);
      if (!gestern(k, 'unterwegs')) return;
      if (gestern(k, 'gesungen')) wirke(F.morgenLied, k);
      if (gestern(k, 'raus')) wirke(F.morgenRaus, k);
      if (gestern(k, 'buehne') && (k.s.ruf.nachtleben || 0) > 0) wirke(F.morgenHeld, k);
    },
  },
};
