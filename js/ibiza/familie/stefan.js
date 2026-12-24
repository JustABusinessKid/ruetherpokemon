// Ibiza-Welt, Paket „familie“, Punkt 5 (erste Hälfte): Stefan macht im Fitnessraum Kieser-Ersatz, trinkt am Buffet Kaffee mit Butter und
// hat zu allem eine Trainingsmeinung. Seine Übungen und Ernährungstipps wirken: heute auf den Zustand, morgen als Muskelkater oder Form.
// Projektregel: Stefan redet nie darüber, wie Viktor daherkommt. Zu Viktor sagt er nur etwas über Haltung und Grundspannung.
import { wirke } from '../kern.js';
import { plan, figur, bilder, SCHOEN, REGEN, FLUT, NACHFLUT, NASS, an, war, TSCHUESS } from './hilfe.js';

const ST = 'familie-stefan';
const IM_GYM = ['läuft sich auf dem Laufband warm', 'macht Kieser-Ersatz an der Hantelbank', 'trainiert bei Regen doppelt', 'drückt in der Kraftecke die letzte Serie', 'dehnt sich auf der Matte', 'trainiert den Rücken nach Plan'];
const AM_KAFFEE = ['rührt am Buffet Butter in den Kaffee', 'trinkt den zweiten Kaffee mit Butter'];

// ---------- Training: drei Übungen, je mit eigener Wirkung; höchstens zwei Sätze am Tag, der dritte rächt sich am nächsten Morgen ----------
const satz = (name, text, x, form) => ({ form: 'dauer', name, text, haltung: 'steht', min: 15, sek: 8, fertig: 'Neunzig Sekunden. Langsam hoch, langsam runter.', ...x,
  ende: [{ wirkung: { zaehle: 'familie-satz', ruf: { familie: 1 }, ...form } }, { wirkung: trainiert }], abbruch: { laune: -3, sagt: 'Stefan: „Abbrechen ist auch eine Bewegung. Aber keine gute.“' } });
// Trainingstage zählen: je Urlaubstag einer; wer drei Tage hat, gehört dazu
export function trainiert(k) {
  const m = (k.s.merk[ST] ||= {});
  if (m.zuletzt !== k.l.tag) { m.tage = (m.zuletzt === k.l.tag - 1 ? m.tage || 0 : 0) + 1; m.zuletzt = k.l.tag; }
  wirke({ zustand: { 'familie-breit': 240 }, tagebuch: `Mit Stefan trainiert. Tag ${m.tage} in Folge.` }, k);
}
export const stefanAkt = {
  'familie-zug': satz('Latzug, neunzig Sekunden', 'Ohne Schwung. Stefan zählt. Er zählt langsam.', { ort: 'gym', wirkt: { satt: -40, erholung: -20 } }, { laune: 6 }),
  'familie-druecken': satz('Bankdrücken, bis nichts mehr geht', 'Stefan steht daneben und sagt „noch eine“. Seit vier Minuten.', { ort: 'gym', wirkt: { satt: -80, pegel: -60, erholung: -30 } }, { laune: 4, kater: -15 }),
  'familie-dehnen': satz('Dehnen auf der Matte', 'Zieh, aber zieh nicht. Stefan erklärt den Unterschied.', { ort: 'gym', haltung: 'liegt', wirkt: { erholung: 60 } }, { laune: 2, ende: 'familie-muskelkater' }),
  'familie-liegestuetze': satz('Zwanzig Liegestütze', 'Mitten in der Anlage. Es gucken Leute. Das ist Teil der Übung.', { haltung: 'liegt', wirkt: { satt: -40, sonne: 10 } }, { laune: 5, ruf: { familie: 1, englaender: 1 } }),
  'familie-butter-bringen': { form: 'weg', name: 'Butter zu Stefan bringen', text: 'In den Fitnessraum, bevor sie schmilzt. Butter darf offiziell nicht aus dem La Sal.', start: { gib: { 'familie-butter': 1 }, einmal: 'familie-butter-weg' }, ziel: 'gym', waechter: ['kellner'], r: 2.2, sek: 150, tempo: 0.95, traegt: { form: 'teller', farbe: '#FFE278' },
    erwischt: { nimm: { 'familie-butter': 1 }, ruf: { personal: -1 }, merkeBei: { [ST]: { butter: -1 } }, laune: -2 }, erwischtText: 'Der Kellner nimmt die Butter zurück. Einzeln abgezählt.',
    geschafft: { nimm: { 'familie-butter': 1 }, merkeBei: { [ST]: { butter: 1 } }, ruf: { familie: 2 }, gib: { 'familie-butterkaffee': 2 }, tagebuch: 'Butter in den Fitnessraum geschmuggelt. Stefan war gerührt. Der Kaffee auch.' }, geschafftText: 'Stefan teilt gerecht: zwei Becher für dich.',
    abbruch: { nimm: { 'familie-butter': 1 }, merkeBei: { [ST]: { butter: -1 } }, sagt: 'Die Butter ist geschmolzen. Jetzt ist sie Soße.' } },
};

const stefanWahl = [
  { text: 'Trainierst du mit mir?', wenn: { ort: 'gym', heute: { 'familie-satz': { bis: 2 } } }, weiter: 'training' },
  { text: 'Zeig mir eine Übung für zwischendurch.', wenn: { nicht: { ort: 'gym' }, heute: { 'familie-satz': { bis: 2 } } }, sagt: ['Liegestütze. Zwanzig. Hier. Der Boden gehört allen.', 'Runter. Langsam. Der Boden läuft nicht weg.'], tun: { aktivitaet: 'familie-liegestuetze' } },
  { text: 'Was soll ich essen?', weiter: 'ernaehrung' },
  { text: 'Soll ich dir Butter holen?', wenn: { tut: IM_GYM, einmal: 'familie-butter' }, sagt: 'Würdest du? Am Buffet im La Sal, bei den Tellern. Aber die gute. Und lass dich nicht vom Kellner erwischen, der macht auch nur seine Arbeit.', wirkung: { einmal: 'familie-butter' } },
  { text: 'Einen Kaffee mit Butter, bitte.', wenn: { tut: AM_KAFFEE, einmal: 'familie-kaffee' }, sagt: ['Zwei Stück Butter, zwanzig Sekunden rühren. Nicht schlürfen. Aufnehmen.', 'Das ist kein Kaffee. Das ist eine Haltung. Hier.'], wirkung: { einmal: 'familie-kaffee', gib: { 'familie-butterkaffee': 1 } } },
  { text: 'Wie war das mit der Steuerprüfung?', wenn: { einmal: 'familie-steuer' }, wirkung: { einmal: 'familie-steuer' }, dauert: 5, chance: { basis: 0.5, ruf: { familie: 0.02 }, zustand: { 'familie-breit': 0.3, betrunken: -0.2 } },
    gut: { sagt: 'Zweimal war ich da. Paragraph 4 kann ich auswendig. Zum dritten Termin bin ich aus Prinzip nicht. Du verstehst das. Hier, aus der Solidarkasse.', wirkung: { sats: 120, ruf: { familie: 1 } } },
    schlecht: { sagt: 'Die Prüfung ist ein Werkzeug der herrschenden Klasse. Mehr sage ich nicht. Mach zehn Kniebeugen.', wirkung: { laune: -2 } } },
  TSCHUESS,
];
const stefan = figur({
  id: ST, name: 'Stefan', bild: 'ibiza-welt/familie/stefan', bilder: { ...bilder('stefan', 'sitzt', 'liegt', 'hantel'), frei: 'ibiza-welt/familie/stefan-steht' }, zeigName: true, tags: ['stefan'],
  tag: plan([
    ['05:30', { weg: true }],
    ['06:00', { ort: 'gym.cardio', platz: 'geraet', was: 'laufband', als: { ansicht: 'frei', bewegt: 'wippt' }, tut: 'läuft sich auf dem Laufband warm', spruch: ['Um sechs gehört der Fitnessraum mir. Also allen. Aber es kommt ja keiner.', 'Zehn Minuten Laufband. Man kommt nicht voran, aber das Gefühl kenne ich aus der Steuerfachprüfung.'] }],
    ['07:10', { ort: 'la-sal.getraenke', platz: 'buffet', was: 'coffee', tut: 'rührt am Buffet Butter in den Kaffee', spruch: ['Bulletproof Coffee. Kaffee, Butter, fertig. Die gucken alle. Sollen sie.', 'Die Butter hier ist abgepackt. Zwölf Gramm. Ich brauche acht Stück. Pro Tasse.', 'Nüchtern trainiert, dann Butter. So wird man breit. Und wach.'] }],
    ['08:00', { ort: 'la-sal', platz: 'sitz', tut: 'frühstückt acht Eier', spruch: ['Acht Eier. Das Gelbe auch. Das Gelbe ist das Fett, und das Fett ist der Freund.', 'Brötchen? Nein. Brötchen sind Luft mit Kruste. Nimm Rührei.'] }],
    ['09:00', { ort: 'gym.freihanteln', platz: 'geraet', was: 'hantelbank', als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'macht Kieser-Ersatz an der Hantelbank', spruch: ['Kieser haben die hier nicht. Also baue ich Kieser nach. Mit einer Hantelbank und Disziplin.', 'Neunzig Sekunden, ein Satz, bis nichts mehr geht. Der Rest ist Urlaub.', 'Langsam hoch, langsam runter. Wie der Mindestlohn.'] }],
    ['10:30', [
      { ort: 'beachouse.yoga', platz: 'geraet', was: 'matte', wenn: an('mi', 'schoen'), als: { ansicht: 'frei', bewegt: 'wippt' }, tut: 'macht auf dem Yoga-Deck Krafttraining', spruch: ['Das ist ein Yoga-Kurs. Ich mache mit. Nur schwerer.', 'Der herabschauende Hund ist im Grunde ein halber Liegestütz. Ich mache ihn ganz.'] },
      { ort: 'volleyball', wenn: an('sa', 'schoen'), als: { ansicht: 'frei', bewegt: 'jubelt' }, tut: 'spielt Beachvolleyball gegen vier', spruch: ['Ich gegen vier. Das ist unfair. Für die.', 'Sand ist das beste Trainingsgerät. Gibt nach, gibt nicht auf.'] },
      { ort: 'pool-palace', wenn: SCHOEN, als: { ansicht: 'frei', bewegt: 'wippt' }, tut: 'macht am Beckenrand Kniebeugen', spruch: ['Kniebeugen am Pool. Die liegen, ich beuge. Abends haben wir alle Muskelkater, ich vom Beugen.', 'Die Sonnenliege ist verstellbar. Vier Stufen. Man könnte so viel damit machen. Die liegen nur drauf.'] },
      { ort: 'gym.kraft', platz: 'geraet', was: 'hantelbank', wenn: REGEN, als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'trainiert bei Regen doppelt', spruch: ['Regen ist Trainingswetter. Alles andere ist auch Trainingswetter.', 'Bei Regen kommen Leute in den Fitnessraum. Sie fragen nach Handtüchern. Ich zeige ihnen die Hantelbank.'] },
      { ort: 'lobby-palace.eingang', wenn: FLUT, als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'stemmt in der Lobby Sandsäcke', spruch: ['Sandsäcke. Zwanzig Kilo das Stück. Endlich ordentliche Gewichte in diesem Hotel.', 'Alle packen an, alle werden breit. So stelle ich mir das vor.'] },
      { ort: 'pool-palace', wenn: NACHFLUT, als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'zieht Liegen aus dem Pool', spruch: ['Vierzig Liegen im Becken. Das sind vierzig Wiederholungen Kreuzheben. Danke, Unwetter.', 'Fass mit an. Aus den Beinen, nicht aus dem Rücken.'] }]],
    ['12:00', { ort: 'gym.kraft', platz: 'geraet', was: 'hantelbank', als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'drückt in der Kraftecke die letzte Serie', spruch: ['Letzte Serie. Das sage ich seit der vorletzten.', 'Der Spiegel lügt nicht. Der Spiegel sagt: breit.'] }],
    ['13:00', [{ ort: 'portofino', platz: 'sitz', wenn: SCHOEN, tut: 'isst Fisch ohne Beilage', spruch: ['Drei Fische, kein Reis. Der Koch hat nachgefragt. Ich hab es ihm erklärt. Zwanzig Minuten.', 'Beilage heißt so, weil sie daneben liegt. Da kann sie bleiben.'] },
      { ort: 'sa-prunera', platz: 'sitz', tut: 'isst die Eierstation leer', spruch: ['Die Eierstation hat zwölf Pfannen. Ich kenne inzwischen alle.', 'Heute sind es vierzehn Eier. Der Koch zählt mit. Er ist stolz auf mich.'] }]],
    ['14:15', { ort: 'lobby-palace.piacere', platz: 'theke', tut: 'trinkt den zweiten Kaffee mit Butter', spruch: ['Zwei Uhr. Zweiter Kaffee, zweites Stück Butter. Kuchen hab ich abgelehnt. Der Kuchen war enttäuscht.', 'Die Butter bringe ich selbst mit. Von einer Kooperative. Im Handgepäck gab es Fragen.'] }],
    ['15:00', [{ ort: 'strand-palace', platz: 'liege', wenn: SCHOEN, tut: 'regeneriert auf der Liege', spruch: ['Der Muskel wächst in der Pause. Ich liege nicht, ich wachse.', 'Eigentum ist Diebstahl. Die Liege hab ich trotzdem seit drei.'] },
      { ort: 'gym.freihanteln', platz: 'geraet', was: 'matte', haltung: 'liegt', tut: 'dehnt sich auf der Matte', spruch: ['Dehnen. Unterschätzt. Wie der Tarifvertrag.', 'Leg dich dazu. Die Matte ist für alle da. Es ist nur eine.'] }]],
    ['17:00', { ort: 'gym.kraft', platz: 'geraet', was: 'hantelbank', als: { ansicht: 'hantel', bewegt: 'wippt' }, tut: 'trainiert den Rücken nach Plan', spruch: ['Nachmittags Rücken. Ein starker Rücken kennt keinen Schmerz und keinen Chef.', 'Der Plan hängt an der Wand. Ich hab ihn da hingehängt. Der alte Plan war Werbung.'] }],
    ['18:30', { ort: 'la-sal', platz: 'sitz', tut: 'isst zu Abend, nur Eiweiß', spruch: ['Sechs Hähnchenbrüste. Der Teller ist nicht voll. Der Teller ist zu klein.', 'Das Buffet ist der einzige Ort, an dem Umverteilung funktioniert. Von der Schale auf meinen Teller.'] }],
    ['20:00', [{ ort: 'the-stage', platz: 'sitz', reihe: 5, wenn: an('do', 'schoen'), tut: 'bewertet in der Show die Tänzer', spruch: ['Die Hebefigur eben: sauber. Aus den Beinen. So trainiert man nicht für die Bühne, so trainiert man fürs Leben.', 'Der Zweite von links macht Kieser. Das sehe ich am Nacken.'] },
      { ort: 'savina.savina', platz: 'sitz', tut: 'gründet in der Savina-Bar einen Stammtisch', spruch: ['Stammtisch. Thema heute: Warum hat die Liege vier Stufen und der Lohn nur eine?', 'Bisher bin ich allein. Aber geschlossen.'] }]],
    ['21:45', { weg: true }],
  ], [
    { ab: '06:00', bis: '21:45', ort: 'vorfahrt-palace', als: { ansicht: 'hantel', bewegt: 'wippt' }, wenn: { ereignis: 'weltlauf-reisebus' }, tut: 'lädt als Training Koffer aus dem Bus', spruch: ['Fünfzig Koffer. Je dreiundzwanzig Kilo. Die Leute wollen mir Trinkgeld geben. Ich nehme den Koffer.', 'Der Fahrer macht das allein. Jeden Tag. Das ist kein Training, das ist ein Skandal. Ich helfe.'] },
    { ab: '06:00', bis: '21:45', ort: 'gym.cardio', platz: 'geraet', was: 'ergometer', als: { ansicht: 'frei', bewegt: 'wippt' }, wenn: { ereignis: 'weltlauf-stromausfall' }, tut: 'strampelt gegen den Stromausfall', spruch: ['Das Ergometer macht Strom. Zweihundert Watt. Damit läuft irgendwo eine Lampe. Für alle.', 'Wenn hundert Leute strampeln, brauchen wir kein Kraftwerk. Es strampelt nur keiner.'] },
    { ab: '06:00', bis: '21:45', ort: 'lobby-palace.eingang', als: { ansicht: 'frei', bewegt: 'wippt' }, wenn: { ereignis: 'weltlauf-feueralarm' }, tut: 'joggt beim Alarm auf der Stelle', spruch: ['Alarm. Puls hundertzwanzig. Besser wird das Aufwärmen heute nicht.', 'Ich hab zwei Leute die Treppe runtergetragen. Die wollten nicht. War trotzdem gut für die Beine.'] },
    { ab: '10:30', bis: '13:00', ort: 'pool-palace', im: 'wasser', als: { bewegt: 'jubelt' }, wenn: { ereignis: 'gaeste-wassergymnastik' }, tut: 'macht Wassergymnastik mit voller Härte', spruch: ['Wassergymnastik. Alle machen Kreise. Ich mache Widerstand.', 'Hildegard hält länger durch als ich. Das hat Gründe. Ich komme noch dahinter.'] },
  ]),
  vorweg: [
    { wenn: { merk: { butter: 1 } }, einmal: 'tag', sagt: 'Die Butter! Du bist erwischt worden und trotzdem gelaufen? Nicht erwischt? Noch besser. Das ist Solidarität mit Streichfett.', wirkung: { merke: { butter: 0 }, laune: 3 }, wahl: stefanWahl },
    { wenn: { merk: { butter: { bis: -1 } } }, einmal: 'tag', sagt: 'Keine Butter. Verstehe. Der Weg zum Fett ist weit. Trink den Kaffee schwarz und denk drüber nach.', wirkung: { merke: { butter: 0 }, laune: -2 }, wahl: stefanWahl },
    { wenn: { flag: 'familie-fasten-ok' }, einmal: 'tag', sagt: 'Du hast es durchgezogen. Einen ganzen Tag ohne Vollstopfen, und das hier, wo alles umsonst ist. Das schafft keiner. Hier, dafür gibt es Butter.', wirkung: { flagWeg: 'familie-fasten-ok', gib: { 'familie-butterkaffee': 1 }, sats: 250, ruf: { familie: 2 }, erholung: 10 } },
    { wenn: { flag: 'familie-fasten-pech' }, einmal: 'tag', sagt: 'Gestern pappsatt. Am Fastentag. Ich mache dir keinen Vorwurf. Das Buffet ist das System.', wirkung: { flagWeg: 'familie-fasten-pech', laune: -3 }, wahl: stefanWahl },
    { wenn: { merk: { tage: 3 } }, einmal: 'immer', sagt: 'Drei Tage am Stück. Du bist nicht mehr Gast, du bist Bewegung. Das ist mein Ersatz-Stirnband. Trag es mit Würde.', wirkung: { gib: { 'familie-stirnband': 1 }, trage: 'familie-stirnband', sammle: { 'familie-album': 'familie-a-breit' }, ruf: { familie: 3 }, tagebuch: 'Drei Tage bei Stefan trainiert. Stirnband verliehen bekommen.' } },
    { wenn: { zustand: 'familie-muskelkater' }, einmal: 'tag', sagt: 'Muskelkater. Glückwunsch. Das ist der Beweis, dass du einen Muskel hast. Heute nur dehnen.', wahl: stefanWahl },
    { wenn: [war(ST, 'zuletzt', 1), { tut: IM_GYM }], einmal: 'tag', sagt: 'Du bist wiedergekommen. Gestern Training, heute Training. Beim dritten Mal reden wir über Ausrüstung.', wahl: stefanWahl },
    { id: 'training', nur: true, sagt: 'Ein Satz. Kein Schwung. Such dir was aus.', wahl: [
      { text: 'Latzug, neunzig Sekunden', sagt: 'Rücken. Gute Wahl. Zieh, als hinge die Tarifrunde dran.', tun: { aktivitaet: 'familie-zug' } },
      { text: 'Bankdrücken, bis nichts mehr geht', wenn: { ohne: ['betrunken', 'voll', 'pappsatt'] }, zeige: 'immer', sperre: 'Stefan: „So lege ich dir keine Stange auf die Brust.“', sagt: 'Noch eine. Das sage ich gleich auch. Und danach noch mal.', tun: { aktivitaet: 'familie-druecken' } },
      { text: 'Dehnen', sagt: 'Auch Dehnen ist Arbeit. Unbezahlte.', tun: { aktivitaet: 'familie-dehnen' } },
      { text: 'Doch nicht.', sagt: 'Der innere Schweinehund ist auch nur ein Angestellter. Komm wieder.' }] },
    { id: 'ernaehrung', nur: true, sagt: 'Endlich fragt das mal einer. Was willst du?', wahl: [
      { text: 'Breit werden', wirkung: { satt: 18, laune: 1 }, dauert: 3, wenn: { einmal: 'familie-ei' }, zeige: 'immer', sperre: 'Heute hast du dein Ei schon.', chance: { basis: 0.85, zustand: { pappsatt: -0.6, betrunken: -0.3 } }, gut: { sagt: 'Eier. Und wenn du denkst, es reicht: noch ein Ei. Hier, eins hab ich immer dabei. Hartgekocht.', wirkung: { einmal: 'familie-ei', zustand: { 'familie-breit': 60 } } }, schlecht: { sagt: 'Schluck. … Schluck! Gut. Das war vielleicht ein Ei zu viel.', wirkung: { einmal: 'familie-ei', zustand: { 'familie-flau': 45 } } } },
      { text: 'Den Kater loswerden', wenn: { zustand: ['verkatert', 'angeheitert', 'betrunken', 'voll'] }, sagt: 'Nichts trinken wäre ein Anfang. Sonst: Kaffee, Butter, zwei Runden um den Pool. Die Runden zählen erst, wenn man sie läuft.', wirkung: { kater: -10, pegel: -6, laune: 1, dauert: 5 } },
      { text: 'Abnehmen, am Buffet', wenn: { nicht: { flag: 'familie-fasten' } }, sagt: 'Dann machen wir einen Fastentag. Du darfst essen, aber du wirst heute nicht pappsatt. Morgen früh sehe ich dir das an. Abgemacht.', wirkung: { flag: 'familie-fasten', tagebuch: 'Fastentag mit Stefan verabredet. Vor einem Buffet mit 44 Stationen.' } },
      { text: 'Nichts. Danke.', sagt: 'Nichts ist auch eine Diät. Hält man nur nicht durch.' }] },
  ],
  wahl: stefanWahl,
  sonst: ['Langsam hoch, langsam runter. Wie der Mindestlohn.', 'Ich bin breit. Und solidarisch.'],
  nah: [
    { wenn: { traegt: 'familie-stirnband' }, r: 4, sagt: 'Das Stirnband! Haltung, Genosse!', wirkung: { laune: 3 } },
    { wenn: { zustand: 'familie-breit' }, sagt: 'Man sieht es schon. Von der Seite.' },
    { wenn: { hat: 'familie-butter' }, r: 5, sagt: 'Ist das Butter? Schnell, sie leidet.' },
    { wenn: { traegt: 'gastro-teller' }, sagt: 'Zeig mal den Teller. Wo ist das Ei?' },
    { wenn: { hat: 'liegen-broetchen' }, sagt: 'Brötchen? Luft mit Kruste.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Bier hat keine Butter. Merkst du selbst.', wirkung: { laune: -1 } },
    { wenn: { zustand: 'pappsatt' }, sagt: 'Massephase. Respekt.' },
    { wenn: { zustand: 'hungrig' }, sagt: 'Hunger? Das ist nur der Muskel. Er ruft.' },
    { wenn: { zustand: 'verkatert' }, sagt: 'Kater? Zwei Kaffee, zwei Butter, zwei Sätze.' },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Rot ist schon mal die richtige Farbe.' },
    { wenn: { band: 'gold' }, einmal: 'immer', sagt: 'Goldenes Bändchen. Klassengesellschaft am Handgelenk.' },
    { wenn: { team: 'viktor' }, sagt: 'Viktor! Gute Grundspannung. Wie immer.' },
    { wenn: { team: 'hildegard' }, sagt: 'Hildegard steht drei Stunden an. Das ist Isometrie.' },
    { wenn: { team: 'christian' }, sagt: 'Christian. Seit Tagen hier und noch kein Satz gemacht.' },
    { wenn: { ereignis: 'gastro-spiel' }, sagt: 'Zweiundzwanzig laufen, tausend sitzen. Falsch rum.' },
    { wenn: { ereignis: 'strand-minidisco' }, sagt: 'Die Kinder hüpfen. Beste Cardio der Anlage.' },
    { wenn: { zeit: ['06:00', '07:00'] }, sagt: 'So früh? Du meinst es ernst.' },
    { r: 3, sagt: ['Langsam hoch, langsam runter.', 'Rücken gerade!', 'Hast du heute schon was gehoben?'], einmal: 'besuch' },
  ],
  plausch: [
    ['Machen Sie auch Sport?', 'I am on holiday.', 'Das sagen die Muskeln auch.'],
    ['Zwei Stück Butter?', 'Acht.', 'Acht?!'],
    { wenn: { wetter: 'nass' }, zeilen: ['Bei dem Wetter bleibt man drin.', 'Drin sind die Gewichte.', 'So war das nicht gemeint.'] },
    { wenn: { bei: 'gym' }, zeilen: ['Ist das Gerät frei?', 'In neunzig Sekunden.', 'Das haben Sie eben schon gesagt.'] },
  ],
});
export const stefans = [stefan];
