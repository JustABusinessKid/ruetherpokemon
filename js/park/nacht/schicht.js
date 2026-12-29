// Park-Welt, Paket „nacht“: die Nachtschicht zu Fuß. Herr Lüttich am Tor weiß, was los ist, und liest um 02:40 im Funk vor; Wilko stellt die Laternen klein und lässt
// einen Platz hell; Rosis Kolonne schrubbt und findet; Addi fährt den Müll. Swantje, Dörte, Kalle, Enno und Frau Brandmeier stehen bei ihrer Sache.
import { wirke, hat } from '../../ibiza/kern.js';
import { park, parkuhr } from '../simwelt.js';
import { N, nur, merk, heuteNacht, satz, parkname, FUNDE, fundDing, zurueck, TSCHUESS, heute, HELL, oleDran, OFFEN, SPAET, ZU, NOCH_NICHT, schluss, uhr } from './nacht.js';

export const STULLE = N('stulle'), JACKE = N('jacke');
// ---------- Herr Lüttich, Tor ----------
// Die Fortsetzung kommt jede Nacht um 02:40. Wer zuhört, hört den nächsten Teil
const ROMAN = [
  ['Kapitel 11. „Der Zug kam pünktlich, und das machte ihn verdächtig.“', 'Im Funk atmen vierzig Leute gleichzeitig ein.'],
  ['Kapitel 12. „Der Kommissar hatte zwei Leichen und einen Handschuh. Links.“', 'Addi meldet sich: Er sei es nicht gewesen.'],
  ['Kapitel 13. „Niemand verlässt das Hotel“, sagte sie, und das Hotel hatte achtzig Zimmer.', 'Rosi fragt, wer die putzt.'],
  ['Kapitel 14. „Es war nicht der Gärtner. Es gab keinen Gärtner. Das war der Fehler.“', 'Swantje hält eine Bahn an. Aus Rührung, schreibt sie.'],
  ['Letztes Kapitel. „Er machte das Licht aus, und zum ersten Mal war es im Haus wirklich still.“ Ende.', 'Eine Minute Funkstille. Dann sagt Enno: „Noch mal von vorn?“ Und alle sagen ja.'],
];
const teil = k => Math.min(ROMAN.length - 1, k.s.zaehler[N('funk')] || 0);
const LOS = { text: 'Was ist heute Nacht los?', sagt: k => heuteNacht(k).slice(0, 4).map(satz).join(' ') || 'Nichts mehr. Gleich kommen die Bäcker, dann ist es vorbei.', wirkung: k => wirke({ kennt: heuteNacht(k).map(z => z.ort) }, k) };
const luettich = {
  id: N('luettich'), name: 'Herr Lüttich', zeigName: true, look: { hemd: '#33405A', hose: '#28282F', haar: '#DADDE2', brille: true, hut: 'kappe', hand: 'buch' }, tags: ['personal', 'nachtschicht'], nachts: true,
  // at: ein festes Feld in der Toröffnung; der Treff des Tors liegt unter dem großen Zahnrad, dort sieht man ihn nicht
  tag: [{ von: '05:30', weg: true }, ...[['20:00', 'wacht'], ['02:40', 'liest vor'], ['03:10', 'wacht']].map(([von, tut]) => ({ von, ort: 'park.tor', at: [281, 388], tut }))],
  nah: [{ wenn: { tut: 'liest vor' }, r: 7, sagt: 'Achtung, an alle. Kapitel. Wer schrubbt, schrubbt leise.', einmal: 'tag' }, { wenn: { ereignis: OFFEN }, r: 5, sagt: 'Noch ist auf. Ich stehe nur schon mal hier.', einmal: 'tag' }, { wenn: ZU, r: 5, sagt: ['Draußen ist zu. Drinnen gehört es euch.', 'Guten Abend, Chef. Oder guten Morgen. Es ist beides.'], einmal: 'tag' }],
  rede: [
    { wenn: [{ tut: 'liest vor' }, { einmal: N('funk') }], sagt: 'Er drückt die Sprechtaste mit dem Daumen fest und blättert um. Im ganzen Park bleiben die Besen stehen.', wahl: [
      { text: 'Zuhören', sagt: k => ROMAN[teil(k)].join(' '), wirkung: k => { const t = teil(k); wirke({ einmal: N('funk'), zaehle: N('funk'), dauert: 8, erholung: 6, laune: 6, ...nur('funk'), ...(t === ROMAN.length - 1 && !merk(k, 'luettich').roman && { sats: 1200, merke: { roman: 1 }, tagebuch: 'Herr Lüttich hat den Roman zu Ende gelesen. Um kurz vor drei hat der ganze Park geschwiegen.' }) }, k); } },
      { text: 'Später' }] },
    { wenn: { ereignis: OFFEN }, sagt: k => `Heute hat ${parkname(k)} bis ${uhr(schluss(k))} auf. Ich fange trotzdem um acht an. Einer muss die Leute sortieren, die nicht nach Hause wollen. Die Nacht beginnt, wenn der Letzte draußen ist.`, wahl: [zurueck('luettich'), LOS, TSCHUESS] },
    { sagt: k => [`Bis ${uhr(parkuhr(k)?.auf ?? 540)} Uhr früh kommt hier keiner herein. ${parkname(k)} hat dann nur noch sechzig Leute, und die kenne ich alle an der Stimme.`, 'Der Zaun ist zwei Meter achtzig hoch und an keiner Stelle interessant. Drinnen ist mehr los.', 'Tagsüber ist das ein Park. Nachts ist es ein Dorf, in dem alle arbeiten.'][k.l.tag % 3], wahl: [zurueck('luettich'),
      LOS,
      { text: 'Was liest du da?', sagt: 'Einen Krimi. Um zwanzig vor drei lese ich ein Stück in den Funk. Verboten ist das nicht, es hat nur nie einer gefragt.' }, TSCHUESS] }],
};

// ---------- Wilko, Laternenwart (Kennung ole; der Ole im Schnee gehört dem Paket polar) ----------
export const hellId = ort => N(`hell-${ort.split('.')[1]}`);
const dran = k => (HELL[k.bei] ? k.bei : oleDran(k.l.min));
const ole = {
  id: N('ole'), name: 'Wilko', zeigName: true, look: { hemd: '#5E6B3A', hose: '#4A4038', haar: '#DADDE2', hut: 'kappe', hand: 'lampe' }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, ...Object.entries(HELL).map(([ort, [, von]]) => ({ von, ort, platz: 'treff', tut: 'stellt klein' })), { von: '22:45', ort: 'park.kesselplatz', at: [251, 299], tut: 'stellt klein', wenn: { ereignis: SPAET } }, { von: '22:45', weg: true }, { von: '00:30', weg: true }, NOCH_NICHT],
  nah: [{ r: 5, sagt: ['Eine nach der anderen. Sonst erschrecken die Fledermäuse.', 'Klein, nicht aus. Aus ist für Leute, die nichts vorhaben.'], einmal: 'tag' }],
  rede: [
    { wenn: k => merk(k, 'ole').tag === k.l.tag, sagt: k => `Bestellt ist bestellt. Heute bleibt es hier hell: ${HELL[merk(k, 'ole').ort]?.[0]}. Der Rest gehört den Sternen.`, wahl: [zurueck('ole'), TSCHUESS] },
    { sagt: k => `Vierhundertzwölf Laternen. Wenn die Gäste weg sind, stelle ich sie klein, dann sieht man, wie schön es ist. Einen Platz im Park lasse ich hell, meistens den, den ich vergesse. Jetzt ist der ${HELL[dran(k)][0]} dran. Darf es heute der sein?`, wahl: [zurueck('ole'),
      { text: 'Ja, den hell lassen', sagt: 'Dann kommt um eins die Kolonne zur Pause her. Die gehen immer dahin, wo es warm aussieht. Tiere gehen da nicht hin.', wirkung: k => { const ort = dran(k); wirke({ merkeBei: { [N('ole')]: { tag: k.l.tag, ort } }, loese: { [hellId(ort)]: 600 }, laune: 3, ...nur('laterne') }, k); } },
      { text: 'Lieber alles dunkel', sagt: 'Gute Leute. Dann sieht man heute alles, was sich sonst nicht hertraut.', wirkung: { laune: 1 } }, TSCHUESS] }],
};

// ---------- Rosis Kolonne ----------
const FOLGE = Object.keys(FUNDE), offen = k => FOLGE.filter(w => !merk(k, w).fund && !hat(k.s, fundDing(w)));
const fundGib = k => { const l = offen(k), w = l[(k.l.tag * 5) % l.length]; if (!w) return; wirke({ gib: { [fundDing(w)]: 1 }, einmal: N('fund'), ...nur('fundkiste'), sagt: `Heute: ${FUNDE[w][0]}. ${FUNDE[w][1]} Das gehört einem von uns, von der Nachtschicht. Fragt herum, wem es fehlt.` }, k); };
const pause = Object.keys(HELL).map(ort => ({ von: '01:00', ort, platz: 'sitz', tut: 'macht Pause', wenn: { ereignis: hellId(ort) }, als: { hand: 'glas' } }));
const kolonne = [{ von: '05:30', weg: true }, NOCH_NICHT, { von: '22:30', ort: 'park.hansaplatz', platz: 'treff', tut: 'schrubbt' }, { von: '23:50', ort: 'park.dorfplatz', platz: 'treff', tut: 'schrubbt' }, ...pause, { von: '01:00', ort: 'park.kantine', platz: 'treff', tut: 'macht Pause' }, { von: '02:00', ort: 'park.tempelplatz', platz: 'treff', tut: 'schrubbt' }, { von: '03:10', ort: 'park.kesselplatz', platz: 'treff', tut: 'schrubbt' }, { von: '04:30', weg: true }];
const rosi = {
  id: N('rosi'), name: 'Rosi', zeigName: true, look: { hemd: '#3FC1B0', hose: '#33405A', haar: '#B5532E', hand: 'besen' }, tags: ['personal', 'nachtschicht'], nachts: true, tag: kolonne,
  nah: [{ wenn: { tut: 'schrubbt' }, r: 5, sagt: ['Vorsicht, nass. Also: gleich Eis.', 'Achttausend Leute, und jeder lässt etwas da.'], einmal: 'tag' }, { wenn: { tut: 'macht Pause' }, r: 5, sagt: 'Setzt euch. Der Kaffee ist von gestern, aber gestern war vor einer Stunde.', einmal: 'tag' }],
  rede: [
    { wenn: [k => FOLGE.every(w => merk(k, w).fund), k => !merk(k, 'rosi').lohn], sagt: 'Sechs Sachen, sechs Leute, und alle erzählen es herum. Hier. Haben wir zusammengelegt. Wer die trägt, gehört zur Nacht.', wirkung: k => { wirke({ merkeBei: { [N('rosi')]: { lohn: 1 } }, tagebuch: 'Alle Fundstücke der Nachtschicht zurückgegeben. Rosi hat uns umarmt. Sie roch nach Zitrone.' }, k); wirke(hat(k.s, JACKE) ? { sats: 1500 } : { gib: { [JACKE]: 1 } }, k); }, wahl: [{ text: 'Danke, Rosi' }] },
    { wenn: { tut: 'macht Pause' }, sagt: 'Eine Viertelstunde sitzt die Kolonne. Danach ist der Tempel dran, und der hat Stufen.', wahl: [
      { text: 'Dazusetzen, Kaffee', wenn: { einmal: N('kaffee') }, zeige: 'immer', sperre: 'Die Kanne ist leer. Sie wird es jede Nacht um dieselbe Zeit.', sagt: 'Reihum aus dem Deckel. Einer erzählt vom Tag, alle anderen vom Rücken.', wirkung: { einmal: N('kaffee'), erholung: 12, laune: 5, dauert: 10 } },
      { text: 'Habt ihr etwas gefunden?', wenn: [k => offen(k).length > 0, { einmal: N('fund') }], sagt: 'Moment, in der Kiste.', wirkung: fundGib }, TSCHUESS] },
    { sagt: k => (offen(k).length ? 'Neun Leute, fünf Plätze, eine Kiste für alles, was liegen bleibt. Kinderschuhe meistens. Immer einer.' : 'Die Kiste ist leer. Entweder verliert keiner mehr etwas, oder ihr seid zu schnell.'), wahl: [
      { text: 'Was liegt heute in der Kiste?', wenn: [k => offen(k).length > 0, { einmal: N('fund') }], zeige: 'immer', sperre: 'Für heute nichts mehr für euch. Drei einzelne Kinderschuhe, die gehen ins Fundbüro.', sagt: 'Schauen wir mal.', wirkung: fundGib },
      { text: 'Beim Schrubben helfen', wenn: { einmal: N('schrubben') }, zeige: 'immer', sperre: 'Heute glänzt es schon. Noch mehr, und die Gäste rutschen.', sagt: 'Zu zweit am großen Besen. Nach zehn Minuten ist ein Stück Platz so sauber, dass man die Sterne darin sieht.', wirkung: { einmal: N('schrubben'), dauert: 10, erholung: -4, laune: 5, sats: 250 } }, TSCHUESS] }],
};
const truppe = { id: N('kolonne'), name: 'Kolonne', n: 3, zusammen: true, versatz: 6, look: { hemd: '#3FC1B0', hose: '#33405A', haar: '#3A2E28', hand: 'besen' }, tags: ['personal', 'nachtschicht'], nachts: true, tag: kolonne,
  rede: [{ sagt: ['Der Platz ist erst sauber, wenn Rosi nichts mehr sagt. Das ist noch nie passiert.', 'Nachts gibt es hier keine Schlangen. Nur Besen. Man hört sogar das Wasser.'], wahl: [{ text: 'Weitermachen' }] }] };

// ---------- Addi, Müll ----------
const zahlen = k => { const S = park(k), G = S?.lies('gaeste'), n = Math.round(G?.gekommen || 0); return n > 0 ? `${n.toLocaleString('de-DE')} Leute waren heute da. Ich kenne jeden einzelnen, vom Becher her.` : 'Wie viele heute da waren, sagen sie im Büro. Ich zähle Becher.'; };
const addi = {
  id: N('addi'), name: 'Addi', zeigName: true, look: { hemd: '#F2994A', hose: '#5E6B3A', haar: '#2A2420', hut: 'kappe', hand: 'wagen' }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, { von: '23:30', ort: 'park.fabrikhof', platz: 'treff', tut: 'leert' }, { von: '00:15', ort: 'park.hansaplatz', platz: 'treff', tut: 'leert' }, { von: '01:15', ort: 'park.dorfplatz', platz: 'treff', tut: 'leert' }, { von: '02:20', ort: 'park.verteilerplatz', platz: 'treff', tut: 'leert' }, { von: '03:30', ort: 'park.kantine', platz: 'treff', tut: 'isst' }, { von: '04:40', weg: true }],
  nah: [{ r: 5, sagt: ['Vorsicht, rückwärts. Ich piepe selbst: piep, piep.', 'Fünf Tonnen Müll am Tag. Drei davon sind Vorfreude.'], einmal: 'tag' }],
  rede: [{ sagt: k => zahlen(k), wahl: [zurueck('addi'),
    { text: 'Hast du etwas zu essen?', wenn: { einmal: N('stulle') }, zeige: 'immer', sperre: 'Eine pro Nacht. Sonst merkt sie, dass ich teile.', sagt: 'Meine Frau schmiert drei. Ich esse zwei. Die dritte ist für den, der fragt. Oder für den Roten am Hansaplatz, der fragt nie.', wirkung: { einmal: N('stulle'), gib: { [STULLE]: 1 } } },
    { text: 'Wohin kommt das alles?', sagt: 'Presse, unten am Betriebshof. Papier links, Glas rechts, Speisereste zur Biogasanlage. Eure Pommes machen morgen Strom für die Laternen.' }, TSCHUESS] }],
};
export default {
  figuren: [luettich, ole, rosi, truppe, addi],
  ereignisse: Object.keys(HELL).map(ort => ({ id: hellId(ort), name: `${HELL[ort][0]} bleibt hell`, still: true, chance: 0, dauer: 600 })),
  daten: [nur('funk'), nur('laterne'), nur('fundkiste'), { gib: { [JACKE]: 1 } }, ...FOLGE.map(w => ({ gib: { [fundDing(w)]: 1 } })), { loese: Object.fromEntries(Object.keys(HELL).map(o => [hellId(o), 600])) }],
  dinge: {
    [STULLE]: { name: 'Addis dritte Stulle', text: 'Leberwurst, Gurke, Liebe. In Papier.', stapel: 3, zeichen: 'karte', benutzen: { sagt: 'Kalt, gut, von jemandem geschmiert, der einen mag. Nur nicht euch.', wirkung: { satt: 18, laune: 3 } } },
    [JACKE]: { name: 'Jacke der Nachtschicht', text: 'Dunkelblau, Streifen, die im Dunkeln leuchten. Hinten steht nichts drauf. Das ist der Witz.', stapel: 1, platz: 'oben', zeichne: { form: 'hemd', farbe: '#33405A' } },
    ...Object.fromEntries(FOLGE.map(w => [fundDing(w), { name: FUNDE[w][0], text: `${FUNDE[w][1]} Aus Rosis Kiste. Gehört jemandem aus der Nachtschicht.`, stapel: 1, zeichen: 'karte' }])),
  },
};
