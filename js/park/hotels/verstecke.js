// Park-Welt, Paket „hotels“, Idee 6 „Elf Nächte, elf Betten“: die Daten der elf versteckten Unterkünfte. Karten und Morgen-Kennungen: docs/park/innen-unterkunft.md.
// sack: [Karte, x, y] des Wäschesacks vor dem Versteck · zettel: was daran hängt (der Hinweis) · davor: Feld neben dem Sack, auf das der Weg vom Brett führt; Sack und Tür sind von dort im Bild
// tor: Woran man an der Tür scheitert: sonst (Text), wenn (Bedingung, unter der sie auch ohne Handgriff aufgeht), wahl(k) → Handgriffe; auf(k) merkt sich die Tür für immer, durch(k) nur dieses Mal
// abend, frueh: je eine Beschäftigung mit eigener Stelle · um: Aufwachen; der Morgen dauert von da an FRUEH Minuten, so lange zeigt ihn auch das Bild (bild.js) · ruhe: Erholung einer langen Nacht · nacht: was in der Nacht war (je Nacht eines; um: nur, wenn man da schon lag) · tag: Zustand des Tages danach
import { wirke, traeger, als, minuten, hhmm } from '../../ibiza/kern.js';
import { oeffnet, schluss } from '../simwelt.js';
import { P, uhr } from './gemein.js';

export const FRUEH = 90, weckzeit = id => minuten(VERSTECK[id].um);
export const hin = (karte, x, y, name) => ({ reise: { at: { karte, x: x + 0.5, y: y + 0.5 }, name } }); // genau auf dieses Feld: Die Mitte eines Orts liegt oft so, dass das Ziel nicht im Bild ist
const WERKBANK = hin('park-gaenge', 174, 315, 'zur Werkbank'), offenBis20 = k => k.l.min < 1200;
const warte = bis => ({ text: `Warten bis ${+bis.slice(0, 2)}${bis.endsWith('00') ? '' : `:${bis.slice(3)}`} Uhr`, wirkung: { warte: { bis } } });
const offen = id => ({ wirkung: k => { P(k).auf[id] ||= k.l.tag; } }), einmal = id => ({ wirkung: k => { P(k).durch = { wo: id, tag: k.l.tag, min: Math.floor(k.l.min) }; } }), rein = id => ({ wirkung: { reise: `park-u-${id}` } });
const auf = (id, w = {}) => [offen(id), { wirkung: w }, rein(id)], durch = (id, w = {}) => [einmal(id), { wirkung: w }, rein(id)];

export const VERSTECK = {
  maschinenkammer: {
    klang: { rauschen: { laut: 0.35, tief: 240, welle: 1.1 } },
    nr: 1, name: 'Maschinenkammer', welt: 'Reich der Maschinen', preis: 1000, sack: ['park-gaenge', 164, 311], davor: [162, 311],
    zettel: 'Zwei Kissen, ein Laken, Ölflecken. Abgeben: Servicegang an der Achterbahnwerkstatt, Tür „WARTUNG“. Dahinter wird nichts gewartet. Ventil rechts herum.',
    tor: { sonst: 'Eine Stahltür: WARTUNG. Sie steht unter Dampf und rührt sich nicht. Daneben sitzt ein Ventil.', wahl: id => [
      { text: 'Ventil rechts herum', sagt: 'Es zischt, pfeift und ist still. Die Tür hat keinen Grund mehr.', wirkung: auf(id, { ton: 'gas', effekt: { art: 'steigt', was: 'rauch', n: 8, gruppe: true } }) },
      { text: 'Ventil links herum', sagt: 'Falsche Richtung. Jetzt seid ihr warm und feucht. Die Tür nicht.', wirkung: { nass: 45, laune: -2, ton: 'gas', effekt: { art: 'steigt', was: 'rauch', n: 14, gruppe: true } } }] },
    abend: { name: 'Kupferwanne einlassen', text: 'Das heiße Wasser kommt direkt aus dem Kessel. Nebenan läuft die Bahn, solange der Park offen ist.', ort: 'bad', platz: 'geraet', was: 'wanne', zeichen: 'tropfen', haltung: 'sitzt', min: 40, wirkt: { erholung: 16, laune: 6 }, ende: k => (offenBis20(k) ? 'Durchgeweicht und nach Kupfer riechend. Vierzehn Züge gezählt.' : 'Durchgeweicht und nach Kupfer riechend. Kein Zug mehr, nur das Rohr klopft. Vierzehn Mal.') },
    um: '08:00', ruhe: 44, tag: 'hotels-unter-dampf',
    nacht: [{ um: '02:00', text: 'Gegen zwei fuhr ein leerer Zug am Bullauge vorbei. In Reihe drei saß der Mechaniker und aß ein Brot.', laune: 3 }, { text: 'Das Manometer stand die ganze Nacht auf vier. Einer hat trotzdem dreimal nachgesehen.', erholung: -4 }, { text: 'Die Pumpe schlägt genau im Takt eines Herzens. Man gewöhnt sich daran und dann fehlt sie einem.', erholung: 6 }],
    frueh: { name: 'Leerfahrt am Bullauge', text: 'Um acht schickt die Werkstatt den ersten Zug leer auf die Strecke. Er fährt zwei Meter am Kopfkissen vorbei.', zeichen: 'lupe', haltung: 'steht', min: 10, wirkt: { laune: 10 }, ende: 'Erst zittert das Glas, dann das Bett, dann alle. Danach ist man wach.', wirkung: { ton: 'warn', effekt: { art: 'bebt', gruppe: true, ms: 1400 } } } },
  untergrundgrotte: {
    klang: { rauschen: { laut: 0.22, hoch: 1800, welle: 0.3 } },
    nr: 2, name: 'Untergrundgrotte', welt: 'Reich der Maschinen', preis: 800, sack: ['park', 216, 325], davor: [215, 323],
    zettel: 'Eine Garnitur, rostfest. Abgeben: Hinterhofgasse, der Werkzeugschrank an der Wand. Ihm fehlt der Dreizehner. Der liegt wie immer unten auf der Werkbank der Achterbahnwerkstatt.',
    tor: { sonst: 'Ein Werkzeugschrank. Jedes Werkzeug hat seinen Umriss, nur einer ist leer: ein Dreizehner. Die Werkbank der Achterbahnwerkstatt liegt genau darunter, im Servicegang.', wahl: id => [
      { text: 'Den Dreizehner einhängen', wenn: { hat: 'hotels-dreizehner' }, zeige: 'immer', sperre: 'Den habt ihr nicht.', kostet: { 'hotels-dreizehner': 1 }, sagt: 'Klick. Der Schrank dreht sich mitsamt der Wand.', wirkung: auf(id, { ton: 'click' }) },
      { text: 'Zur Achterbahnwerkstatt', wenn: { nicht: { hat: 'hotels-dreizehner' } }, wirkung: WERKBANK }] },
    abend: { name: 'Ventile stimmen', text: 'Vier Ventile, vier Töne. Wer sie in der richtigen Reihenfolge aufdreht, hat eine Orgel.', ort: 'ventile', platz: 'dampf', zeichen: 'musik', haltung: 'steht', min: 30, wirkt: { laune: 14 }, ende: 'Es war ein Lied. Welches, darüber wird noch gestritten.', wirkung: { ton: [{ f: 262, t: 0.3 }, { f: 330, t: 0.3 }, { f: 392, t: 0.3 }, { f: 523, t: 0.5 }], effekt: { art: 'steigt', was: 'note', n: 6, gruppe: true } } },
    um: '06:30', ruhe: 38, tag: 'hotels-geoelt',
    nacht: [{ text: 'Der Fels ist warm wie ein Kachelofen. Keiner hat die Decke gebraucht, einer hat sie trotzdem weggezogen.', erholung: 4 }, { um: '03:00', text: 'Um drei lief über der Decke die Reinigung mit der großen Maschine. Hin. Und zurück.', erholung: -5 }, { text: 'Irgendwo tropft es. Alle elf Sekunden. Man kann die Uhr danach stellen und nicht danach schlafen.', erholung: -3, laune: 2 }],
    frueh: { name: 'Zischende Ventile', text: 'Um halb sieben fährt oben der Kessel hoch. Hier unten merkt man es zuerst.', zeichen: 'lupe', haltung: 'steht', min: 10, wirkt: { laune: 8 }, ende: 'Erst eins, dann alle vier. So klingt ein Park, der Luft holt.', wirkung: { ton: 'gas', effekt: { art: 'steigt', was: 'rauch', n: 16, gruppe: true } } } },
  unterwasserkapsel: {
    klang: { rauschen: { laut: 0.3, tief: 300, welle: 0.12 } },
    nr: 3, name: 'Unterwasserkapsel', welt: 'Hafenstadt', preis: 3000, sack: ['park', 160, 225], davor: [162, 224], mitnehmen: true,
    zettel: 'Zwei Kissen, klamm. Abgeben: Weg am Schmugglertor, Kellerklappe „LAGER“. Geht nur auf, wenn man etwas zu liefern hat. Den Sack also mitnehmen, nicht danebenstellen.',
    tor: { sonst: 'Eine Kellerklappe: LAGER. Darunter, kleiner: Anlieferung nur mit Ware. Ein paar Schritte weiter steht ein Wäschesack, den noch keiner geliefert hat.', wahl: id => [
      { text: 'Den Wäschesack liefern', wenn: { hat: 'hotels-waesche' }, zeige: 'immer', sperre: 'Ihr habt nichts zu liefern.', kostet: { 'hotels-waesche': 1 }, sagt: 'Die Klappe geht auf. Es riecht nach See und frischer Wäsche.', wirkung: auf(id, { ton: 'click' }) }] },
    abend: { name: 'Am Kamin die Fische zählen', text: 'Feuer vor der Nase, der Hafen über dem Kopf. Wer zuerst einschläft, hat verloren.', ort: 'kamin', platz: 'sitz', zeichen: 'hand', haltung: 'sitzt', min: 45, wirkt: { erholung: 14, laune: 7 }, ende: 'Hundertvierzig Fische. Oder ein sehr schneller.' },
    um: '08:30', ruhe: 46, tag: 'hotels-tiefenruhe',
    nacht: [{ text: 'Die ganze Nacht zogen Schatten über die Decke. Einer hatte eine Schraube, die anderen hatten Flossen.', erholung: 4 }, { um: '04:00', text: 'Um vier stand ein Fisch am Glas und hat zugesehen. Er ist geblieben, bis alle wach waren.', laune: 4 }, { text: 'Unter Wasser schnarcht man lauter. Der Hafen hat es weitergesagt.', erholung: -3, laune: 2 }],
    frueh: { name: 'Boote über dem Bett', text: 'Um halb neun fahren sie die ersten Boote in Position. Man sieht sie von unten, das sieht sonst nur der Fisch.', zeichen: 'lupe', haltung: 'steht', min: 10, wirkt: { laune: 10 }, ende: 'Sieben Rümpfe gezählt. An einem klebt ein Kaugummi.', wirkung: { ton: 'wave' } } },
  kanalgrotte: {
    klang: { rauschen: { laut: 0.3, tief: 600, welle: 0.25 } },
    nr: 4, name: 'Kanalgrotte', welt: 'Hafenstadt', preis: 1200, sack: ['park-gaenge', 206, 147], davor: [205, 145],
    zettel: 'Eine Garnitur, riecht nach Teer. Abgeben: Servicegang, Teillager Hafen, die Bodenluke unter der Bootslaterne. Rot heißt: Es wird noch geputzt. Ab 15 Uhr ist sie grün.',
    tor: { sonst: 'Eine Bodenluke, darüber eine Bootslaterne. Sie brennt rot: Unten wird noch geputzt. Ab 15 Uhr ist sie grün.', wenn: { zeit: uhr('15:00', '10:00') }, wahl: id => [warte('15:00'),
      { text: 'Hinunter und mithelfen', sagt: 'Eine halbe Stunde wischen, zwei Laken falten, ein Lob von unten nach oben. Dann ist sie grün.', dauert: 30, wirkung: durch(id, { ruf: { hotel: 3 }, erholung: -3, tagebuch: 'In der Kanalgrotte mitgeputzt. Der Eimer war älter als das Hotel.' }) }] },
    abend: { name: 'Im Kahn sitzen', text: 'Er ist festgemacht. Trotzdem hat jeder sofort eine Hand am Ruder.', ort: 'kai', platz: 'boot', zeichen: 'hand', haltung: 'sitzt', min: 35, wirkt: { erholung: 12, laune: 7 }, ende: 'Eine halbe Stunde auf dem Wasser und keinen Meter gefahren. Christian nennt es Seitwärtsmarkt.' },
    um: '07:15', ruhe: 40, tag: 'hotels-schmuggler',
    nacht: [{ um: '01:30', text: 'Um halb zwei klopfte etwas ans Gitter. Es war ein Fass. Es kam aus der Küche und wollte weiter.', laune: 3 }, { text: 'Der Kahn hat die ganze Nacht an der Leine gezogen. Er weiß etwas, das wir nicht wissen.', erholung: 2 }, { text: 'Kanalwasser gluckert in drei Tonlagen. Die dritte ist unangenehm.', erholung: -4 }],
    frueh: { name: 'Wasser am Kai', text: 'Wenn oben die Pumpen anlaufen, steigt der Kanal um eine Handbreit. Dann ist er da, der Morgen.', zeichen: 'tropfen', haltung: 'steht', min: 10, wirkt: { laune: 8 }, ende: 'Füße ins Wasser gehalten. Vier Grad. Alle sagen, es geht.', wirkung: { ton: 'wave', effekt: { art: 'spritzt', gruppe: true, n: 8 } } } },
  wasserfall: {
    klang: { rauschen: { laut: 0.8, tief: 2400 } },
    nr: 5, name: 'Hinter dem Wasserfall', welt: 'Dschungelabenteuer', preis: 4000, sack: ['park', 262, 121], davor: [262, 123],
    zettel: 'Zwei Kissen, nass. Immer nass. Abgeben: Weg zum vergessenen Tempel, die Steinplatte neben dem Wasser. Wer trocken ankommen will, kommt nach halb neun: Dann läuft der Fall mit halber Kraft.',
    tor: { sonst: 'Hinter dem Wasser ist eine Steinplatte. Man kommt hin. Nur nicht trocken: Bis halb neun läuft der Wasserfall mit voller Kraft.', wenn: { zeit: uhr('20:30', '08:30') }, wahl: id => [
      { text: 'Augen zu und durch', sagt: 'Es ist kalt, es ist laut, und dann ist man dahinter.', wirkung: durch(id, { nass: 100, laune: 2, ton: 'wave', effekt: { art: 'spritzt', gruppe: true, n: 20 } }) }, warte('20:30')] },
    abend: { name: 'Stockbrot über der Feuerschale', text: 'Vorn fällt das Wasser grün und golden, davor brennt es. Teig ist im Korb.', ort: 'feuer', platz: 'feuer', zeichen: 'teller', haltung: 'sitzt', min: 40, wirkt: { satt: 22, laune: 9 }, ende: 'Außen schwarz, innen roh. So muss das.' },
    um: '07:45', ruhe: 45, tag: 'hotels-frisch',
    nacht: [{ text: 'Vier Tonnen Wasser in der Minute, einen Meter neben dem Bett. Nach zehn Minuten hört man nichts mehr. Morgens auch nicht. Das gibt sich.', erholung: 8 }, { text: 'Alle mussten nachts raus. Alle. Mehrmals. Es liegt am Rauschen.', erholung: -5, laune: 2 }, { um: '00:00', text: 'Um Mitternacht wechselte das Licht im Wasser von Grün auf Gold. Keiner hat es angeordnet.', laune: 5 }],
    frueh: { name: 'Bad an der Wasserwand', text: 'Die Steinwanne ist warm, der Wasserfall ist es nicht. Dazwischen liegen dreißig Zentimeter und ein Entschluss.', ort: 'wanne', platz: 'geraet', was: 'wanne', zeichen: 'tropfen', haltung: 'sitzt', min: 20, wirkt: { laune: 12, erholung: 6 }, ende: 'Eine Hand im Warmen, eine im Kalten. Mehr Urlaub geht nicht.' } },
  wasserfallgrotte: {
    klang: { rauschen: { laut: 0.5, tief: 1400 } },
    nr: 6, name: 'Wasserfallgrotte', welt: 'Dschungelabenteuer', preis: 1500, sack: ['park', 266, 149], davor: [268, 150],
    zettel: 'Eine Garnitur, Moos im Kopfkissen. Abgeben: Pfad der Ahnen, der Felsspalt. Seitlich hinein, Sack zuerst. Nicht nach dem Buffet.',
    tor: { sonst: 'Ein Spalt im Fels. Schmale Menschen passen hindurch, volle Mägen nicht.', wenn: { ohne: 'pappsatt' }, wahl: id => [
      { text: 'Bauch einziehen', chance: { basis: 0.5 }, gut: { sagt: 'Luft anhalten, seitlich, geschafft. Ein Knopf ist draußen geblieben.', wirkung: durch(id, { laune: 2 }) }, schlecht: { sagt: 'Steckt. Zehn Minuten lang. Dann hat jemand gelacht, und es ging wieder.', dauert: 10, wirkung: { laune: -3 } } },
      { text: 'Eine Stunde verdauen', wirkung: { warte: 60 } }] },
    abend: { name: 'Aus der Quelle trinken', text: 'Sie läuft, seit es den Fels gibt. Also seit der Eröffnung.', ort: '', platz: 'geraet', was: 'quelle', zeichen: 'glas', haltung: 'sitzt', min: 25, wirkt: { pegel: -20, erholung: 8, laune: 4 }, ende: 'Schmeckt nach Stein und nach Leitung. Hildegard hat zwei Flaschen abgefüllt.' },
    um: '07:30', ruhe: 42, tag: 'hotels-moosweich',
    nacht: [{ text: 'Moos ist weicher als jede Matratze. Dafür ist es morgens in jedem Ohr.', erholung: 6 }, { text: 'Vor der Scheibe fiel die ganze Nacht Wasser, und keiner musste es wegwischen. Ungewohnt.', laune: 3 }, { um: '03:00', text: 'Um drei hat jemand im Schlaf den Spalt gesucht und die Wand gefunden.', laune: 2, erholung: -3 }],
    frueh: { name: 'Wasserfall vor der Scheibe', text: 'Morgens steht die Sonne genau hinter dem Wasser. Dann laufen Regenbogen über das Bett.', zeichen: 'lupe', haltung: 'steht', min: 10, wirkt: { laune: 10 }, ende: 'Drei Regenbogen. Einer davon auf Viktors Unterhemd.' } },
  wurzelhoehle: {
    klang: { rauschen: { laut: 0.14, tief: 420, welle: 0.4 } },
    nr: 7, name: 'Wurzelhöhle', welt: 'Dschungelabenteuer', preis: 1000, sack: ['park', 302, 145], davor: [300, 145],
    zettel: 'Eine Garnitur, erdig. Abgeben: Pfad der Ahnen am Tempelring, der Gang zwischen den Wurzeln. Auf allen vieren. Dafür braucht man beide Hände.',
    tor: { sonst: 'Ein Gang zwischen Wurzeln, kniehoch. Da geht es nur auf allen vieren hinein, und dafür braucht jeder beide Hände.', wenn: k => !k.team.some(id => als(k.s, id, () => k.s.an.hand)), wahl: id => [
      { text: 'Hände frei machen und los', sagt: 'In die Tasche damit. Und jetzt Kopf runter.', wirkung: [{ wirkung: { lege: 'hand' } }, rein(id)] }] },
    abend: { name: 'Geschichten im Wurzelwerk', text: 'Kein Empfang, kein Fenster, drei Holzklötze. Hier erzählt man sich etwas.', ort: 'zugang', platz: 'sitz', zeichen: 'hand', haltung: 'sitzt', min: 45, wirkt: { laune: 13, erholung: 6 }, ende: 'Viktors Geschichte vom alten Wagen, zum ersten Mal mit Schluss. Er stimmt wahrscheinlich.' },
    um: '06:45', ruhe: 42, tag: 'hotels-geerdet',
    nacht: [{ text: 'Der Baum ist aus Beton. Er hat trotzdem die ganze Nacht geknarrt. Das macht ein Lautsprecher, und er macht es gut.', erholung: 4 }, { text: 'Etwas Kleines ist über die Decke gelaufen. Es hatte es eilig und einen Krümel.', laune: 3, erholung: -2 }, { text: 'Die Pilze leuchten, bis man einschläft. Dann auch noch, aber dann stört es keinen.', erholung: 5 }],
    frueh: { name: 'Tau im Wurzelwerk', text: 'Morgens sitzt an jeder Wurzel ein Tropfen. Er fällt, wenn man hinsieht.', zeichen: 'tropfen', haltung: 'steht', min: 10, wirkt: { laune: 9, nass: 8 }, ende: 'Einer pro Nacken. Sehr gerecht verteilt.' } },
  dschungelversteck: {
    klang: { rauschen: { laut: 0.2, tief: 900, welle: 0.15 } },
    nr: 8, name: 'Dschungelversteck', welt: 'Dschungelabenteuer', preis: 2000, sack: ['park', 386, 113], davor: [385, 111],
    zettel: 'Zwei Kissen, Mückennetz, Blätter im Laken. Abgeben: Tempelring, die Ruine mit der Leiter. Nach oben. Erst nach Parkschluss: Sonst wollen alle mit.',
    tor: { sonst: 'Eine Ruine, darin eine Leiter ins Blätterdach. Davor stehen Gäste und fotografieren. Wer jetzt hinaufsteigt, steigt nicht allein. Nach Parkschluss ist hier keiner mehr.', wenn: k => k.l.min >= schluss(k.s) || k.l.min < oeffnet(k.s), wahl: id => [{ text: k => `Warten bis ${hhmm(schluss(k.s))} Uhr`, wirkung: k => wirke({ warte: { bis: hhmm(schluss(k.s)) } }, k) },
      { text: 'Trotzdem hinauf', sagt: 'Zwölf Leute filmen. Ein Kind ruft: „Die dürfen das!“ Oben ist dann Ruhe.', wirkung: durch(id, { laune: -3, tagebuch: 'Vor Publikum ins Dschungelversteck geklettert. Jetzt ist es ein Geheimnis mit Video.' }) }] },
    abend: { name: 'In den Zuber unter den Sternen', text: 'Unten geht der Dschungel schlafen, oben dampft es.', ort: 'deck', platz: 'geraet', was: 'wanne', zeichen: 'tropfen', haltung: 'sitzt', min: 45, wirkt: { erholung: 18, laune: 9 }, ende: k => (k.l.wetter.schnee ? 'Schneeflocken auf dem Kopf, vierzig Grad am Hintern. So wird man alt.' : 'Man hört die Affen. Es sind Lautsprecher. Es ist einem egal.') },
    um: '07:45', ruhe: 47, tag: 'hotels-fruehwach',
    nacht: [{ um: '03:00', text: 'Um drei hat etwas auf dem Dach gesessen. Es war Nebel aus der Nebelanlage. Er atmet.', laune: 2 }, { text: 'Der Baum schwankt eine Handbreit nach links und eine nach rechts. Die Kinder in uns fanden es gut, die Mägen nicht.', erholung: 3 }, { text: 'Zwölf Meter über dem Boden schläft es sich wie unter dem Dach der Großeltern. Nur ohne den Staubsauger um sieben.', erholung: 7 }],
    frueh: { name: 'Sonnenaufgang über der Pyramide', text: 'Um Viertel vor acht kommt die Sonne hinter der Pyramide hoch. Das Bett steht genau richtig. Zufall war das nicht.', zeichen: 'stern', haltung: 'steht', min: 15, wirkt: { laune: 12 }, ende: k => (k.l.wetter.klar || k.l.wetter.schoen ? 'Erst die Spitze, dann die Stufen, dann das eigene Gesicht. Keiner hat etwas gesagt. Zwei Minuten lang.' : 'Man sieht keine Sonne, nur helleres Grau. Es war trotzdem feierlich.') } },
  grabkammer: {
    klang: { rauschen: { laut: 0.1, tief: 160 } },
    nr: 9, name: 'Grabkammer', welt: 'Dschungelabenteuer', preis: 2500, sack: ['park-pyramide', 15, 45], davor: [13, 43],
    zettel: 'Zwei Kissen, Sand. Abgeben: Pyramide, Zugang zur Wildwasserbahn, die Steinwand. Öffnet auf Druck. Alle Mann, sonst dauert es.',
    tor: { sonst: 'Eine Steinwand mit einem eingemeißelten Satz: Öffnet auf Druck. Wie viel Druck, steht nicht da.', wahl: id => [
      { text: 'Alle zusammen drücken', wenn: k => k.team.length > 1, sagt: 'Eins, zwei, und bei drei fällt man gemeinsam hinein.', wirkung: auf(id, { ton: 'knall', effekt: { art: 'bebt', gruppe: true, ms: 500 } }) },
      { text: 'Anlehnen und Geduld haben', wenn: k => k.team.length < 2, sagt: 'Nach zehn Minuten gibt sie nach. Der Klügere war hier der Stein.', dauert: 10, wirkung: auf(id, { ton: 'knall' }) }] },
    abend: { name: 'Grabbeigaben verteilen', text: 'In der Truhe liegen Schmuck, ein Zepter und ein Kartenspiel. Jeder nimmt sich, was ihm zusteht.', ort: 'beigaben', platz: 'geraet', was: 'truhe', zeichen: 'stern', haltung: 'steht', min: 30, wirkt: { laune: 13 }, ende: 'Hildegard ist Pharaonin auf Lebenszeit. Es gab eine Wahl. Sie hat sie geleitet.' },
    um: '09:15', ruhe: 48, tag: 'hotels-pharao',
    nacht: [{ text: 'Auf einem Sockel schläft man auf dem Rücken, die Arme über der Brust. Es geht gar nicht anders.', erholung: 6 }, { text: 'Einer hat im Schlaf geantwortet. Gefragt hatte keiner.', laune: 2, erholung: -3 }, { text: 'So dunkel ist es sonst nur im Portemonnaie am Monatsende.', erholung: 7 }],
    frueh: { name: 'Sonnenstrahl im Lichtschacht', text: 'Einmal am Tag, gegen Viertel nach neun, trifft die Sonne durch den Schacht genau das Kopfkissen.', zeichen: 'stern', haltung: 'steht', min: 10, wirkt: { laune: 11 }, ende: 'Er wandert vom Kissen zur Nase und bleibt dort. Ein Wecker ohne Batterie, seit viertausend Jahren. Oder seit April.' } },
  'herz-der-pyramide': {
    klang: { rauschen: { laut: 0.32, tief: 1100, welle: 0.05 } },
    nr: 10, name: 'Das Herz der Pyramide', welt: 'Dschungelabenteuer', preis: 5000, sack: ['park-pyramide', 32, 11], davor: [32, 13],
    zettel: 'Vier Kissen, gestärkt, Kante auf Kante. Abgeben: Pyramide, Laden Tempelwächter, das Bücherregal. An dem Buch ziehen, das keiner kaufen will. Der Butler nimmt den Sack an.',
    tor: { sonst: 'Ein Bücherregal. Drei Bücher stehen etwas vor. Eins davon ist kein Buch.', wahl: id => [
      { text: '„Pyramiden in 80 Minuten“', sagt: 'Doch, das ist ein Buch. Mit Bildern.' }, { text: '„Mein Leben als Mumie“', sagt: 'Ein Buch. Es war sogar schon einmal ausgeliehen.' },
      { text: '„Tragwerkslehre, Band 4“', sagt: 'Das Regal schwingt auf. Dahinter ist Licht, und jemand räuspert sich.', wirkung: auf(id, { ton: 'click' }) }] },
    abend: { name: 'Am Tisch Platz nehmen', text: 'Vier Gänge vor der Glaswand. Im Schacht fährt dazu das Wasser hinunter.', ort: 'salon', platz: 'sitz', zeichen: 'teller', haltung: 'sitzt', min: 60, wirkt: { satt: 45, laune: 12 }, ende: 'Der Butler hat zu jedem Gang geschwiegen. Jedes Mal passend.', euro: 120, was: 'Menü im Herz der Pyramide', bringt: true },
    um: '08:30', ruhe: 50, tag: 'hotels-koeniglich',
    nacht: [{ text: 'Mitten in der Pyramide hört man nur sich selbst. Christian hat im Schlaf gezählt. Er kam auf eine runde Summe.', erholung: 6 }, { um: '01:00', text: 'Um eins stand ein Glas Wasser am Bett. Keiner hat danach gerufen. Es war genau die richtige Zeit.', erholung: 7 }, { text: 'Das Bett ist so breit, dass zwei sich nachts gesucht und erst zum Frühstück gefunden haben.', laune: 4 }],
    frueh: { name: 'Frühstück vom Butler', text: 'Er steht schon da. Er stand vermutlich die ganze Nacht da.', zeichen: 'teller', haltung: 'steht', min: 25, wirkt: { satt: 50, laune: 11, pegel: -10 }, ende: 'Vier Minuten, das Ei. Auf die Sekunde. „Guten Morgen“ hat er gesagt, mehr war auch nicht nötig.', bringt: true } },
  eishoehle: {
    klang: { rauschen: { laut: 0.26, hoch: 900, welle: 0.08 } },
    nr: 11, name: 'Eishöhle', welt: 'Polarlichterwelt', preis: 2000, sack: ['park-polarhalle', 76, 81], davor: [78, 78],
    zettel: 'Eine Garnitur, gefroren. Bitte falten, bevor sie taut. Abgeben: Polarlichterhalle, die Klappe im Eis am Rand der Polarnacht. Minus zwei Grad. Parkas gibt es im Ausrüstungsraum der Polarforschungsstation.',
    tor: { sonst: 'Eine Stahlklappe im Eis. Heraus kommt Luft mit minus zwei Grad. Ohne Parka ist das kein Abend, sondern eine Strafe.', wenn: k => k.team.every(id => traeger(k.s, 'hotels-parka').includes(id)), wahl: id => [
      { text: 'Parkas überziehen', wenn: { hat: 'hotels-parka' }, wirkung: [{ wirkung: k => k.team.forEach(wer => wirke({ trage: 'hotels-parka' }, { ...k, fuer: [wer] })) }, rein(id)] },
      { text: 'Parkas holen: Ausrüstungsraum der Station', wenn: { nicht: { hat: 'hotels-parka' } }, wirkung: { reise: 'park-polarhotel.ausruestung' } },
      { text: 'Ohne hinunter', sagt: 'Man spürt erst die Ohren nicht mehr. Dann die Entscheidung.', wirkung: durch(id, { zustand: { 'hotels-durchgefroren': 120 } }) }] },
    abend: { name: 'Funkwache halten', text: 'Das Gerät rauscht. Irgendwo da draußen sitzt noch einer und hört zu.', ort: 'station', platz: 'geraet', was: 'funkgeraet', zeichen: 'musik', haltung: 'sitzt', min: 40, wirkt: { laune: 12 }, ende: 'Eine Stimme hat gefragt, wie das Wetter ist. „Minus zwei“, hat Viktor gefunkt. „Ihr Glücklichen“, kam zurück.' },
    um: '07:00', ruhe: 41, tag: 'hotels-klar',
    nacht: [{ text: 'Unten geheizt, oben minus zwei: Wer die Nase herausstreckt, hat sie morgens separat.', erholung: 3 }, { text: 'Das Eis arbeitet. Es klingt wie ein See, der sich umdreht.', laune: 3 }, { text: 'Einer hat im Schlaf die ganze Decke genommen. Es wurden Verhandlungen geführt. Bei minus zwei Grad geht das schnell.', erholung: -4, laune: 2 }],
    frueh: { name: 'Polarlicht über dem Bett', text: 'Um sieben läuft es noch einmal durch, bevor die Technik schläft. Nur für den, der liegen geblieben ist.', zeichen: 'stern', haltung: 'steht', min: 15, wirkt: { laune: 12 }, ende: 'Grün, dann violett, dann aus. Danach war es ein paar Minuten lang niemandem kalt.' } },
};
// Zustände des nächsten Tages: Wo man schläft, entscheidet, wie der Tag wird
const Z = (name, erklaert, x) => ({ name, art: 'gut', erklaert, ...x });
export const zustaende = {
  'hotels-unter-dampf': Z('Unter Dampf', 'Nach der Nacht neben dem Kessel lauft ihr schneller, als ihr wollt.', { tempo: 1.15 }),
  'hotels-geoelt': Z('Gut geölt', 'Nichts klemmt. Ihr lauft leichter und wartet kürzer.', { tempo: 1.06, warte: 0.92 }),
  'hotels-tiefenruhe': Z('Tiefenruhe', 'Wer unter Wasser geschlafen hat, den wirft an Land so schnell nichts um.', { mal: { pegel: 0.7 }, wirkt: { erholung: 1 } }),
  'hotels-schmuggler': Z('Schmugglerglück', 'Ihr habt heute ein Auge für das, was nicht herumliegen sollte.', { fund: 1.4 }),
  'hotels-frisch': Z('Frisch wie der Fall', 'So sauber wart ihr lange nicht. Das hebt die Laune.', { wirkt: { laune: 3 } }),
  'hotels-moosweich': Z('Moosweich', 'Ihr federt noch. Alles strengt weniger an.', { wirkt: { erholung: 3 } }),
  'hotels-geerdet': Z('Geerdet', 'Euch bringt heute nichts aus der Ruhe, auch kein Kater.', { wirkt: { kater: -8, laune: 1 } }),
  'hotels-fruehwach': Z('Früh wach', 'Vor allen anderen aufgestanden. Der Vorsprung hält eine Weile.', { warte: 0.9, wirkt: { laune: 1 } }),
  'hotels-pharao': Z('Pharaonisch', 'Etwas an eurer Haltung lässt die Leute zur Seite gehen.', { warte: 0.8 }),
  'hotels-koeniglich': Z('Königlich ausgeruht', 'Vier Kissen und ein Butler. Man bedient euch heute wie selbstverständlich zuerst.', { warte: 0.72, wirkt: { laune: 1 } }),
  'hotels-klar': Z('Klarer Kopf', 'Kalte Luft macht wach. Was gestern war, ist schneller verdunstet.', { wirkt: { pegel: -10, kater: -6 } }),
  'hotels-durchgefroren': { name: 'Durchgefroren', art: 'schlecht', erklaert: 'Ihr spürt die Ohren nicht. Drinnen wird es wieder.', wirkt: { laune: -4, erholung: -4 }, tempo: 0.9, sprueche: { alle: ['Sind meine Ohren noch da?'], viktor: ['Minus zwei. Dafür zahlen Leute.'] } },
};
