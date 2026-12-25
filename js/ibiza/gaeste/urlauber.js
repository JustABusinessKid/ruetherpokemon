// Ibiza-Welt, Paket „gaeste“, Punkt 2: die übrigen Gäste, damit die Anlage zu jeder Phase voll ist. Rentnerpaare, Familien,
// Frühschwimmer, Paare, Leser, Selfie-Jäger, Sportler, Kongressgäste, An- und Abreisende, Strandgäste, Nachtschwärmer.
// Jede Sorte hat einen ganzen Tag (Wetter, Wochentag, Ereignisse), eigene Sprüche je Ort und Phase und etwas, das man mit ihr tun kann.
// Gleiche Sorten teilen ihr Gedächtnis unter der Kennung der ersten Figur (merkeBei).
import { figur, einer, wetter, bei, am, WEG, SONNE, NIESEL, heute, heim, nurAm } from './bau.js';
import { minuten, hhmm } from '../kern.js';
import { wann } from './programm.js';

const TUCH_HEUTE = heute('gaeste-tuch-heute');
const alarm = (ort, sag) => ({ wenn: { ereignis: 'weltlauf-feueralarm' }, ort, tut: 'steht beim Feueralarm am Sammelplatz', sag });
const SAMMEL = { p: 'vorfahrt-palace', w: 'vorfahrt-white-island' };
const CHIP = { gib: { 'gaeste-chip': 1 } };
const BROT = (sagt, wirkung) => ({ text: 'Ein Brötchen abgeben', wenn: { hat: 'liegen-broetchen' }, kostet: { 'liegen-broetchen': 1 }, sagt, wirkung });
const TASCHEN = { text: 'Kurz auf die Sachen aufpassen', wenn: { einmal: 'gaeste-taschen-heute' }, sagt: 'Würden Sie? Fünf Minuten. Höchstens fünfzehn.', wirkung: { einmal: 'gaeste-taschen-heute' }, tun: { aktivitaet: 'gaeste-taschenwache' } };

// ---------- Rentnerpaare: als Erste beim Frühstück, Reihe zwei, Kaffee um halb vier, Bingo ganz vorn ----------
const R = 'gaeste-rentner';
const rentner = (id, P) => figur({ id, name: 'Rentnerpaar', n: 2, zusammen: true, tags: ['gast', 'rentner'], look: { haar: '#E8E0D0', kurz: false, hut: 'stroh' }, sonst: 'Schönen Tag noch.', warte: ['Eine halbe Stunde vorher. Dann hat man die Wahl beim Platz.', 'Es fängt gleich an. Wir üben schon einmal das Stehen.'],
  ueberall: [alarm(SAMMEL[P.seite], ['Wir waren als Erste draußen. Wie beim Frühstück.', 'Im Notfall nicht den Aufzug benutzen. Steht da. Liest keiner.'])],
  vor: [{ id: 'komplize', wenn: TUCH_HEUTE, einmal: 'tag', sagt: 'Wir haben das gesehen. Mit dem Handtuch. … Gut so. Um zwanzig nach sechs sind die wieder im Bett, da guckt keiner.', wirkung: { laune: 3, merkeBei: { [R]: { komplize: '+1' } } } }],
  wahl: [
    { text: 'Beim Kreuzworträtsel helfen', dauert: 10, wenn: { einmal: 'gaeste-raetsel-heute' }, chance: { basis: 0.45, zustand: { betrunken: -0.25, voll: -0.4, verkatert: -0.15, erholt: 0.15 } }, wirkung: { einmal: 'gaeste-raetsel-heute' },
      gut: { sagt: 'Ibiza! Mit fünf Buchstaben! Darauf wären wir nie gekommen. Hier, den haben wir beim Boccia gewonnen.', wirkung: { ...CHIP, laune: 3, merkeBei: { [R]: { hilfe: '+1' } } } },
      schlecht: { sagt: 'Mit Ü. Nicht mit UE. Ach, lassen Sie.', wirkung: { laune: -2 } } },
    { text: 'Darf ich etwas Sonnencreme haben?', dauert: 3, wenn: { ohne: 'gaeste-eingecremt' }, sagt: ['Hier. Fünfziger. Darunter nehmen wir nichts. Auch hinter den Ohren!', 'Halten Sie still. Sie sehen aus wie die Herren aus Reihe eins.'], wirkung: { zustand: { 'gaeste-eingecremt': 180 }, merkeBei: { [R]: { creme: '+1' } } } },
    BROT('Für die Katzen hinter der Küche! Wir gehen jeden Morgen hin. Hier, kaufen Sie sich ein Eis.', { sats: 100, merkeBei: { [R]: { brot: '+1' } } }),
    { text: 'Wann ist Bingo?', sagt: k => `${wann('gaeste-bingo', k)} Wir sitzen vorn. Seit vier.` },
  ],
  nah: [
    { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Kind, Sie sind ja krebsrot! Kommen Sie mal her.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Um die Uhrzeit schon.' },
    { wenn: { zeit: ['05:30', '07:00'] }, r: 3, sagt: 'Auch schon wach? Respekt.', wirkung: { laune: 1 } },
    { wenn: { merk: { [`${R}.hilfe`]: 1 } }, r: 3, sagt: 'Der junge Mann mit dem Lösungswort!', einmal: 'tag' },
    { r: 2.5, sagt: k => (k.l.min < 720 ? 'Guten Morgen!' : k.l.min < 1080 ? 'Tag zusammen.' : 'Guten Abend.'), einmal: 'tag' }],
  plausch: [['Hast du die Tabletten?', 'In der anderen Tasche.', 'Welche andere Tasche?'], ['Früher war hier mehr Buffet.', 'Früher waren wir auch mehr.'], ['Reihe eins ist wieder voll.', 'Voll Handtücher. Menschen sehe ich keine.'],
    { wenn: { wetter: 'regen' }, zeilen: ['Auf Mallorca hat es nie geregnet.', 'Auf Mallorca waren wir nie.'] }, { wenn: { ereignis: 'gaeste-bingo' }, zeilen: ['Mir fehlt die Elf.', 'Dir fehlt immer die Elf.'] }],
  plan: [
    WEG('05:30'),
    heim('06:05', P.fluegel, 'schließt leise die Zimmertür ab', 'Zweimal abschließen. Man weiß ja nie.'),
    ...wetter('06:15', { ort: P.garten, tut: 'dreht die Morgenrunde durch den Garten', sag: ['Jeden Morgen dieselbe Runde. Der Gärtner grüßt schon.', 'Um die Zeit hört man noch die Vögel. Ab zehn nur noch Engländer.'] },
      { ort: P.lobby, platz: 'sitz', als: { hand: 'zeitung' }, tut: 'liest bei Regen die Zeitung von gestern', sag: 'Die ist von gestern. Bei uns zu Hause regnet es auch, steht hier.' }),
    ...(P.schlange ? [{ von: '06:40', schlange: 'gastro-la-sal', ort: 'la-sal-terrasse', tut: 'steht vor dem Frühstück an', sag: 'Um sieben machen die auf. Wir sind seit zwanzig vor da. Sicher ist sicher.' }] : []),
    { von: '07:00', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt pünktlich um sieben', sag: ['Um sieben ist das Rührei noch warm. Um acht nicht mehr.', 'Den Tisch am Fenster haben wir seit Montag. Das wissen hier alle.'] },
    bei('08:15', 'gaeste-fruehsport', { ort: 'volleyball', als: { bewegt: 'winkt' }, tut: 'macht bei der Strandgymnastik mit', sag: 'Arme kreisen geht. Bei den Knien kreist nur noch die Animateurin.' }),
    ...wetter('08:50', { ort: P.pool, platz: 'liege', reihe: 2, voll: { ort: P.garten }, legt: { form: 'zeitung', bis: '13:00', name: 'Zeitung von gestern' }, tut: 'liegt in Reihe zwei', sag: ['Reihe eins? Da liegen seit sechs Handtücher. Menschen haben wir noch keine gesehen.', 'Reihe zwei ist auch schön. Man sieht nur nichts.'] },
      { ort: P.lobby, platz: 'sitz', als: { hand: 'zeitung' }, tut: 'löst bei Regen Kreuzworträtsel', sag: 'Fluss in Italien mit zwei Buchstaben. Das kommt jedes Mal.' }),
    bei('10:00', 'gaeste-boccia', { ort: 'volleyball', als: { hand: 'ball' }, tut: 'spielt Boccia', sag: ['Das ist keine Kugel, das ist Präzisionsarbeit.', 'Er hat die Brille nicht auf. Deshalb gewinne ich.'] }),
    bei('11:00', 'gaeste-wassergymnastik', { ort: 'pool-palace', im: 'wasser', als: { bewegt: 'winkt' }, tut: 'macht Wassergymnastik', sag: ['Arme hoch! Das ist für die Schultern. Welche, hat sie nicht gesagt.', 'Seit zwölf Jahren jeden Tag. Deshalb sehen wir so aus.'] }),
    bei('11:00', 'gaeste-trockengym', { ort: 'lobby-palace.salinas', als: { bewegt: 'winkt' }, tut: 'macht Gymnastik ohne Wasser', sag: 'Ohne Wasser merkt man erst, wie schwer die Arme sind.' }),
    ...wetter('11:45', { ort: P.mittag, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst zu Mittag, bevor es voll wird', sag: ['Viertel vor zwölf. Danach kriegt man keinen Schatten mehr.', 'Suppe. Bei der Hitze. Er will es so.'] },
      { ort: P.kaffee, platz: P.kaffeePlatz, tut: 'isst bei Regen Kuchen statt Mittag', sag: 'Wenn es regnet, gibt es Kuchen. Das ist bei uns Gesetz.' }),
    ...wetter('13:15', { ort: P.ruhe, platz: P.ruhePlatz, voll: { ort: P.garten }, tut: 'hält Mittagsschlaf im Schatten', sag: ['Pst. Er schläft. Ich auch, eigentlich.', 'Von eins bis drei ist Ruhe. Das wissen nur die Engländer nicht.'] }, { weg: true }),
    { von: '15:30', ort: P.kaffee, platz: P.kaffeePlatz, als: { hand: 'glas' }, tut: 'trinkt um halb vier Kaffee', sag: ['Halb vier ist Kaffee. Auch im Urlaub. Gerade im Urlaub.', 'Der Kuchen ist von heute. Wir haben gefragt.'] },
    bei('16:15', 'gaeste-aquajogging', { ort: 'pool-ovalada', im: 'wasser', als: { bewegt: 'winkt' }, tut: 'joggt im Wasser', sag: 'Man läuft und läuft und bleibt, wo man ist. Wie im Büro damals.' }),
    bei('17:00', 'weltlauf-hochzeit', { ort: 'strand-mitte', tut: 'schaut bei der Hochzeit am Strand zu', sag: ['Die Braut ist barfuß. Im Sand. Das gibt Blasen.', 'Wir haben in einer Turnhalle geheiratet. Hat auch gehalten.'] }),
    bei('17:15', 'gaeste-bingo', { ort: 'lobby-palace.salinas', platz: 'sitz', als: { hand: 'klemmbrett' }, tut: 'spielt Bingo in der ersten Reihe', sag: ['Nicht ansprechen. Mir fehlt die Elf.', 'Letztes Jahr hat sie den Bademantel gewonnen. Er passt keinem.'] }),
    bei('18:00', 'gaeste-tanzkurs', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'tanzt beim Tanzkurs Foxtrott', sag: 'Die zeigt Salsa. Wir tanzen Foxtrott. Fällt keinem auf.' }),
    bei('18:00', 'gaeste-tanzkurs', { ort: 'lobby-palace.buehne', als: { bewegt: 'tanzt' }, tut: 'tanzt beim Tanzkurs Foxtrott', sag: 'Die zeigt Salsa. Wir tanzen Foxtrott. Fällt keinem auf.' }),
    { von: '18:30', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst um halb sieben zu Abend', sag: ['Halb sieben. Da sind die Platten noch voll und die Kinder noch nicht da.', 'Er nimmt wieder nur Kartoffeln. Dafür fliegen wir drei Stunden.'] },
    bei('19:45', 'strand-show', { ort: 'the-stage', platz: 'sitz', wenn: SONNE, tut: 'sitzt in der Show ganz vorn', sag: 'Die Nummer mit den Tellern kennen wir. Die ist seit 2014 dieselbe. Wir klatschen trotzdem.' }),
    ...wetter('19:45', { ort: 'the-stage', platz: 'sitz', tut: 'wartet im Theater auf die Show', sag: ['Wir sitzen lieber früh. Dann sitzt man vorn.', 'Erst kommt die Minidisco-Zugabe. Die überstehen wir auch.'] },
      { ort: 'lobby-palace.salinas', platz: 'sitz', als: { hand: 'glas' }, tut: 'hört in der Halle dem Regen und dem Klavier zu', sag: 'Ein Gläschen. Dann ist Schluss. Er sagt das auch immer.' }),
    heim('21:20', P.fluegel, 'geht früh schlafen', 'Halb zehn ist Licht aus. Morgen um zwanzig vor sieben stehen wir wieder vorn.'),
    WEG('21:35'),
  ] });
const RP = { seite: 'p', fluegel: 'wing-2000', garten: 'garten-palace', lobby: 'lobby-palace.salinas', schlange: true, essen: 'la-sal', pool: 'pool-palace', mittag: 'la-sal-terrasse', kaffee: 'lobby-palace.piacere', kaffeePlatz: 'theke', ruhe: 'pool-palace', ruhePlatz: 'tagesbett' };
const RW = { seite: 'w', fluegel: 'wing-7000', garten: 'garten-white-island', lobby: 'savina.halle', essen: 'sa-prunera', pool: 'pool-white-island', mittag: 'sa-figuera', kaffee: 'savina.savina', kaffeePlatz: 'sitz', ruhe: 'garten-white-island', ruhePlatz: 'liege' };
const RENTNER = [rentner(R, RP), rentner(`${R}-2`, { ...RP, fluegel: 'wing-3000', pool: 'pool-ovalada', ruhe: 'garten-palace', ruhePlatz: 'sitz' }), rentner(`${R}-3`, { ...RP, garten: 'salinen', fluegel: 'wing-4000', pool: 'pool-ovalada', ruhe: 'garten-palace', ruhePlatz: 'liege' }),
  rentner(`${R}-4`, { ...RP, fluegel: 'wing-5000', ruhe: 'zentropia-garten', ruhePlatz: 'liege' }), rentner(`${R}-5`, RW), rentner(`${R}-6`, { ...RW, fluegel: 'wing-8000' }), rentner(`${R}-7`, { ...RW, fluegel: 'wing-9000', mittag: 'first-wine-terrasse' }),
  rentner(`${R}-8`, { ...RW, fluegel: 'wing-6000', pool: 'strand-tanit', ruhe: 'strand-tanit', mittag: 'strand-tanit' })];

// ---------- Familien: vier Leute, immer zusammen, der Tag richtet sich nach den Kindern ----------
const FA = 'gaeste-familie';
const familie = (id, P) => figur({ id, name: 'Familie', n: 4, zusammen: true, tags: ['gast', 'familie-gast'], look: {}, sonst: 'Moment. Wo ist der Kleine?', warte: ['Gleich geht es los. Gleich. Nein, gleich heißt nicht jetzt.', 'Wer noch mal muss, muss jetzt. … Alle. Natürlich.'],
  ueberall: [alarm(SAMMEL[P.seite], ['Eins, zwei. Beide da. Der Rest ist mir egal.', 'Nein, das ist kein Spiel. Doch, ihr dürft die Feuerwehr angucken.'])],
  wahl: [TASCHEN,
    BROT('Danke! Die haben seit zwanzig Minuten nichts gegessen. Bei denen ist das eine Hungersnot. Hier, davon haben wir zu viele.', { ...CHIP, merkeBei: { [FA]: { brot: '+1' } } }),
    { text: 'Die Quietscheente verschenken', wenn: { hat: 'gaeste-ente', einmal: 'gaeste-ente-heute' }, kostet: { 'gaeste-ente': 1 }, sagt: 'Eine Ente! Jetzt streiten sie, wem sie gehört. Nehmen Sie das Handtuch hier, wir haben eins zu viel.', wirkung: { gib: { handtuch: 1 }, laune: 4, einmal: 'gaeste-ente-heute', merkeBei: { [FA]: { ente: '+1' } } } },
    { text: 'Den Handtuch-Schwan verschenken', wenn: { hat: 'gaeste-handtuchschwan' }, kostet: { 'gaeste-handtuchschwan': 1 }, sagt: 'Ein Schwan! Aus einem Handtuch! In zehn Sekunden ist er wieder ein Handtuch. Hier, für Sie.', wirkung: { gib: { 'gaeste-chip': 2 }, laune: 3 } },
    { text: 'Wann ist Minigolf?', sagt: k => `${wann('gaeste-minigolf', k)} Wir müssen hin. Es gibt einen Pokal.` }],
  nah: [
    { wenn: { hat: 'gaeste-ente' }, r: 4, sagt: 'Papa! Der hat eine Ente!', einmal: 'besuch' },
    { wenn: { traegt: 'gaeste-teamshirt' }, r: 3, sagt: 'Entschuldigung, wann ist Minidisco?' },
    { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Kommt, wir gehen da lang.' },
    { wenn: { zustand: 'nass' }, r: 3, sagt: 'Guck, der Mann ist auch reingefallen!' },
    { r: 2.5, sagt: ['Nicht rennen am Beckenrand!', 'Nein. Kein Eis. Das letzte klebt noch an Papa.', 'Hast du Sonnencreme im Auge? Zeig mal.'], einmal: 'tag' }],
  plausch: [['Hast du die Schwimmflügel?', 'Ich dachte, du.'], ['Ich brauche Urlaub.', 'Wir sind im Urlaub.', 'Eben.'], ['Wo ist der Kleine?', 'Bei dir.', 'Nein.'],
    { wenn: { wetter: 'regen' }, zeilen: ['Was machen wir jetzt?', 'Was wir zu Hause auch machen. Nur teurer.'] }],
  plan: [
    WEG('05:30'),
    heim('07:35', P.fluegel, 'zieht vier Leute durch eine Zimmertür', 'Schuhe! Beide! Nein, an die Füße.'),
    { von: '07:45', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt mit zwei Kindern und vier Tellern', sag: ['Nein, du isst jetzt keinen Schokokuchen. … Na gut.', 'Wir sind seit halb sechs wach. Freiwillig war das nicht.'] },
    ...wetter('09:15', { ort: P.kinder, platz: P.kinderPlatz, voll: { ort: P.kinder }, legt: { form: 'tasche', bis: '12:15', name: 'Strandtasche' }, tut: 'liegt am Kinderbecken und zählt Kinder', sag: ['Eins, zwei. Eins, zwei. Solange es zwei sind, ist Urlaub.', 'Das Wasser ist dreißig Zentimeter tief. Ich habe trotzdem Angst.'] },
      { ort: P.shop, tut: 'kauft bei Regen Spielzeug', sag: 'Ein Eimer, eine Schaufel, ein Krokodil. Vierzig Euro. Es regnet teuer.' }),
    bei('10:00', 'gaeste-minigolf', { ort: 'minigolf', platz: 'bahn', als: { hand: 'ball' }, tut: 'spielt beim Minigolf-Turnier', sag: ['Das war kein Schlag, das war ein Versehen. Zählt trotzdem.', 'Bahn vier hat einen Vulkan. Wir sind seit einer halben Stunde am Vulkan.'] }),
    ...wetter('12:15', { ort: P.mittag, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst Pommes mit Aussicht', sag: ['Vier mal Pommes. Ja, ich weiß, dass es Fisch gibt.', 'Ketchup ist aus. Wir reisen ab.'] },
      { ort: P.essen2, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst drinnen, weil draußen alles nass ist', sag: 'Drinnen hallt es. Man hört jedes Kind doppelt. Auch die eigenen.' }),
    heim('13:20', P.fluegel, 'bringt die Kinder zum Mittagsschlaf', 'Mittagsschlaf. Für die Kinder. Offiziell.'),
    WEG('13:40'),
    bei('14:30', 'gaeste-arschbombe', { ort: 'pool-palace', tut: 'schaut beim Arschbomben-Wettbewerb zu', sag: 'Die Kinder wollen auch. Ich habe Nein gesagt. Sie sind schon drin.' }),
    heim('15:00', P.fluegel, 'packt die Strandtasche zum zweiten Mal', 'Schaufel, Eimer, Wechselhose, zweite Wechselhose. Los.'),
    ...wetter('15:15', { ort: P.strand, platz: P.strandPlatz, voll: { ort: P.strand }, als: { hand: 'eimer' }, tut: 'baut am Wasser eine Burg', sag: ['Das ist keine Burg, das ist ein Resort. Mit Pool. Sagt sie.', 'Der Graben läuft nicht voll. Physik, sage ich. Sie sagt: schneller graben.'] },
      { ort: P.lobby, platz: 'sitz', tut: 'spielt bei Regen Karten in der Halle', sag: 'Mau-Mau, vierte Stunde. Ich verliere absichtlich. Glaube ich.' }),
    bei('15:20', 'strand-minidisco', { ort: 'kids', wenn: { nicht: SONNE }, als: { bewegt: 'tanzt' }, tut: 'tanzt bei Regen im Kinderclub mit', sag: ['Vierzig Kinder, ein Raum, ein Lied. Ich höre es noch im Flugzeug.', 'Drinnen ist es lauter. Dafür kommt keiner weit.'] }),
    bei('15:20', 'strand-minidisco', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'tanzt bei der Minidisco mit', sag: ['Ich kenne den Text. Alle Strophen. Fragen Sie nicht.', 'Hände hoch, drehen, klatschen. Ich mache das für die Kinder.'] }),
    ...(P.bingo ? [bei('17:15', 'gaeste-bingo', { ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'spielt Bingo um ein Kuscheltier', sag: 'Wenn wir das Krokodil nicht gewinnen, muss ich es kaufen.' })] : []),
    { von: '18:15', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst früh zu Abend, wegen der Kinder', sag: ['Nudeln ohne alles. Wie jeden Abend. Das Buffet hat vierzig Meter.', 'Einer schläft gleich im Teller ein. Ich hoffe, es ist ein Kind.'] },
    bei('19:30', 'strand-show', { ort: 'the-stage', platz: 'sitz', wenn: SONNE, tut: 'schaut die Show, ein Kind schläft schon', sag: 'Pst. Wenn er aufwacht, fängt der Tag von vorn an.' }),
    ...wetter('19:30', { ort: 'the-stage', platz: 'sitz', tut: 'sitzt früh im Theater, vorne Mitte', sag: ['Wir sitzen seit halb acht. Die Show ist um acht. Die Kinder wollten es so.', 'Wenn der Clown wieder mich holt, gehen wir.'] },
      { ort: P.lobby, platz: 'sitz', tut: 'wartet in der Halle, bis die Kinder müde sind', sag: 'Sie werden nicht müde. Ich schon.' }),
    heim('21:00', P.fluegel, 'trägt ein schlafendes Kind ins Zimmer', 'Leise. Bitte. Ich flehe Sie an.'),
    WEG('21:15'),
  ] });
const FP = { seite: 'p', fluegel: 'wing-3000', essen: 'la-sal', essen2: 'la-sal', kinder: 'kinderpool-palace', kinderPlatz: 'liege', shop: 'shop.regale', mittag: 'la-sal-terrasse', strand: 'strand-palace', strandPlatz: 'liege', lobby: 'lobby-palace.salinas', bingo: true };
const FW = { seite: 'w', fluegel: 'wing-6000', essen: 'sa-prunera', essen2: 'sa-prunera', kinder: 'kinder-liegewiese', kinderPlatz: 'liege', shop: 'shop-wi.regale', mittag: 'sa-figuera', strand: 'strand-ost', strandPlatz: 'handtuch', lobby: 'savina.halle' };
const FAMILIEN = [familie(FA, FP), familie(`${FA}-2`, { ...FP, fluegel: 'wing-2000', kinder: 'wasserpark', kinderPlatz: 'sitz', mittag: 'portofino-terrasse', strand: 'strand-mitte', strandPlatz: 'handtuch' }),
  familie(`${FA}-3`, { ...FP, fluegel: 'wing-4000', kinder: 'spielplatz', mittag: 'portofino-terrasse', bingo: false }), familie(`${FA}-4`, { ...FP, fluegel: 'wing-5000', kinder: 'kinder-liegewiese', strand: 'wassersport', strandPlatz: 'handtuch', bingo: false }),
  familie(`${FA}-5`, FW), familie(`${FA}-6`, { ...FW, fluegel: 'wing-7000', kinder: 'wasserpark', kinderPlatz: 'sitz' }), familie(`${FA}-7`, { ...FW, fluegel: 'wing-8000', kinder: 'pool-white-island', strand: 'strand-nassau', strandPlatz: 'liege' }),
  familie(`${FA}-8`, { ...FW, fluegel: 'wing-9000', kinder: 'spielplatz', mittag: 'first-wine-terrasse' })];

// ---------- Frühschwimmer: um sechs im Becken, dann Laufband, Salat, Aquajogging ----------
const FS = 'gaeste-fruehschwimmer';
// Wenn es regnet, gehen zwei erst recht ins Becken, bis der Rettungsschwimmer pfeift. Eine Viertelstunde später sind sie wieder drin. Bei Gewitter und Flut nie
const erstRecht = von => [{ von, ort: 'pool-palace', im: 'wasser', teil: 0.25, wenn: NIESEL, sonder: true, tut: 'geht im Regen erst recht schwimmen', sag: ['Nass werde ich sowieso. So habe ich wenigstens etwas davon.', 'Endlich eine freie Bahn. Alle.'] },
  { von: hhmm(minuten(von) + 30), ort: 'pool-palace', platz: 'einstieg', teil: 0.25, wenn: NIESEL, sonder: true, als: { hand: 'handtuch' }, tut: 'steht herausgepfiffen am Beckenrand', sag: ['Er hat gepfiffen. Wegen Regen. Im Wasser.', 'Ich warte, bis er wegschaut. Dann noch zwanzig Bahnen.'] }];
const FRUEH = figur({ id: FS, name: 'Frühschwimmer', n: 8, versatz: 12, tags: ['gast', 'sportlich'], look: { hose: '#3F8EF5', hut: '' }, sonst: 'Keine Zeit. Puls.', warte: ['Ich wärme mich auf. Die anderen reden. Man sieht den Unterschied.'],
  ueberall: [alarm('vorfahrt-palace', 'Alarm? Ich bin im Trainingspuls. Ich bleibe in Bewegung.')],
  wahl: [
    { text: 'Eine Bahn mitschwimmen', wenn: { tut: 'zieht Bahnen, bevor die Handtücher kommen' }, sagt: 'Dann los. Rechts schwimmen, links überholen. Wir sind hier nicht im Kinderbecken.', tun: { aktivitaet: 'gaeste-bahnen' } },
    { text: 'Um die Wette, eine Bahn (100 Sats)', dauert: 5, wenn: { tut: 'zieht Bahnen, bevor die Handtücher kommen', einmal: 'gaeste-wette-heute' }, kostet: { sats: 100 }, pleite: 'Ohne Einsatz keine Wette.', wirkung: { einmal: 'gaeste-wette-heute', nass: 60 },
      chance: { basis: 0.25, zustand: { erholt: 0.2, betrunken: -0.2, voll: -0.3, verkatert: -0.2, pappsatt: -0.15, 'gaeste-beschwingt': 0.1 } },
      gut: { sagt: 'Angeschlagen. Vor mir. Das ist seit drei Urlauben keinem passiert.', wirkung: { sats: 300, laune: 6, merkeBei: { [FS]: { sieg: '+1' } }, tagebuch: 'Einen Frühschwimmer auf einer Bahn geschlagen. Er hat nachgemessen.' } },
      schlecht: { sagt: 'Zweiter. Von zwei. Dafür ist das Frühstück inklusive.', wirkung: { laune: -2, erholung: -4 } } },
    { text: 'Was ist das Geheimnis?', sagt: ['Kein Zucker, kein Alkohol, um neun im Bett. Im Urlaub mache ich eine Ausnahme: um zehn.', 'Wassergymnastik ist kein Sport. Aquajogging auch nicht. Ich gehe trotzdem hin, wegen der Statistik.'] },
    { text: 'Wann ist Aquajogging?', sagt: k => wann('gaeste-aquajogging', k) }],
  nah: [
    { wenn: { zustand: 'verkatert' }, r: 3, sagt: 'Kater? Dagegen hilft nur Wasser. Von außen.', wirkung: { merkeBei: { [FS]: { kater: '+1' } } } },
    { wenn: { merk: { [`${FS}.sieg`]: 1 } }, r: 3, sagt: 'Revanche. Morgen. Sechs Uhr.', einmal: 'tag' },
    { wenn: { hat: 'dosenbier' }, r: 3, sagt: 'Wissen Sie, wie viele Bahnen eine Dose ist? Vierzehn.' },
    { r: 2.5, sagt: ['Morgen!', 'Schon geschwommen?'], einmal: 'tag' }],
  plausch: [['Wie viele heute?', 'Sechzig Bahnen.', 'Ich zweiundsechzig.'], ['Um sechs war das Wasser kälter.', 'Um sechs waren wir auch jünger.'], { wenn: { wetter: 'regen' }, zeilen: ['Nass ist nass.', 'Im Pool regnet es wenigstens nicht rein. Doch.'] }],
  plan: [
    WEG('05:30'),
    heim('05:45', 'wing-2000', 'geht im Bademantel zum Pool', 'Um sechs gehört der Pool mir.'),
    ...wetter('06:00', { ort: 'pool-palace', im: 'wasser', tut: 'zieht Bahnen, bevor die Handtücher kommen', sag: ['Um sechs gehört der Pool mir. Und denen mit den Handtüchern. Aber die gehen wieder.', 'Achtunddreißig. Neununddreißig. Nicht ansprechen. Vierzig.'] },
      { ort: 'spa.beckenhalle', im: 'wasser', tut: 'schwimmt bei Regen im Hallenbecken', sag: 'Zwölf Meter. Ich wende öfter, als ich schwimme.' }),
    { von: '07:15', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt Haferflocken mit Wasser', sag: ['Haferflocken. Mit Wasser. Das Buffet weint.', 'Vierzig Meter Buffet, und ich esse Flocken. Charakter.'] },
    bei('08:15', 'gaeste-fruehsport', { ort: 'volleyball', als: { bewegt: 'winkt' }, tut: 'dehnt sich bei der Strandgymnastik', sag: 'Das ist kein Sport, das ist Aufwärmen. Für das Aufwärmen.' }),
    { von: '08:50', ort: 'gym.cardio', platz: 'geraet', was: ['laufband', 'crosstrainer', 'ergometer'], als: { bewegt: 'wippt' }, tut: 'läuft auf dem Laufband', sag: ['Zehn Kilometer. Dann zweites Frühstück.', 'Draußen ist das Meer. Ich sehe es auf dem Bildschirm.'] },
    ...['10:30', '11:15', '12:00', '14:00', '14:45', '15:30', '16:15', '17:00'].flatMap(erstRecht),
    ...wetter('10:30', { unter: 0, ort: 'pool-ovalada', im: 'wasser', tut: 'schwimmt gegen die Luftmatratzen an', sag: ['Um die Zeit ist das kein Schwimmen mehr. Das ist Slalom.', 'Ein Krokodil hat mich geschnitten. Aufblasbar. Trotzdem.'] },
      { ort: 'spa.spinning', platz: 'geraet', was: 'spinning-rad', als: { bewegt: 'wippt' }, tut: 'fährt bei Regen Spinning', sag: 'Vierzig Kilometer. Ich bin immer noch im selben Raum.' }),
    ...wetter('12:30', { ort: 'portofino-terrasse', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst Salat ohne alles', sag: 'Salat. Ohne Dressing. Der Kellner hat zweimal nachgefragt.' },
      { ort: 'portofino.halle', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst bei Regen Salat mit Blick aufs graue Meer', sag: 'Bei dem Wetter schwimmt wenigstens keiner im Weg.' }),
    ...wetter('14:00', { ort: 'zentropia-garten', platz: 'liege', voll: { ort: 'garten-nord' }, tut: 'ruht im Spa-Garten', sag: ['Regeneration ist auch Training.', 'Ich schlafe nicht. Ich lade.'] },
      { ort: 'spa.ruheraum', platz: 'liege', voll: { ort: 'spa.flur' }, tut: 'ruht im Ruheraum', sag: 'Pst. Ruheraum. Sie atmen zu laut.' }),
    bei('16:15', 'gaeste-aquajogging', { ort: 'pool-ovalada', im: 'wasser', als: { bewegt: 'winkt' }, tut: 'joggt im Wasser allen davon', sag: 'Die anderen stehen. Ich jogge. Wir sind im selben Kurs.' }),
    ...wetter('17:30', { runde: ['strand-palace', 'strand-mitte', 'wassersport'], takt: 15, tut: 'joggt am Strand', sag: { 'strand-palace': 'Am Wasser ist der Sand fest. Da läuft es sich wie auf der Bahn.', 'strand-mitte': 'Vorsicht, Burg. Ich bin gestern durch eine durch. Es gab Tränen.', wassersport: 'Tretboot? Das ist Radfahren für Leute, die aufgegeben haben.' } },
      { ort: 'gym.kraft', als: { bewegt: 'wippt' }, tut: 'stemmt bei Regen Gewichte', sag: 'Draußen regnet es. Hier drin schwitze ich selbst.' }),
    { von: '18:45', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst Fisch und sonst nichts', sag: 'Fisch, Gemüse, Wasser. Das Dessert schaue ich mir nur an.' },
    ...wetter('20:15', { ort: 'gavina', platz: 'sitz', als: { hand: 'glas' }, tut: 'trinkt ein alkoholfreies Bier', sag: 'Alkoholfrei. Der Barmann hat gelacht. Morgen um sechs lache ich.' },
      { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'glas' }, tut: 'trinkt an der Bar ein Wasser', sag: 'Ein stilles Wasser. Groß. Ich lasse es heute krachen.' }),
    heim('21:40', 'wing-2000', 'geht früh schlafen', 'Zehn Uhr, Licht aus. Um sechs ist Becken.'),
    WEG('21:55'),
  ] });

// ---------- Paare: lange frühstücken, den ganzen Tag liegen, abends à la carte ----------
const PA = 'gaeste-paar';
const paar = (id, P) => figur({ id, name: 'Paar', n: 2, zusammen: true, tags: ['gast', 'paar'], look: {}, sonst: 'Wir sind im Urlaub.', warte: ['Er wollte nicht. Jetzt steht er hier. So läuft das bei uns.', 'Noch kann man gehen. Sie hält mich fest.'],
  ueberall: [alarm(SAMMEL[P.seite], ['Ist das eine Übung? Unsere Cocktails stehen noch am Pool.', 'Wenigstens stehen wir zusammen draußen.'])],
  wahl: [
    { text: 'Soll ich ein Foto von euch machen?', dauert: 2, wenn: { einmal: 'gaeste-foto-heute' }, wirkung: { einmal: 'gaeste-foto-heute' }, chance: { basis: 0.7, zustand: { betrunken: -0.35, voll: -0.5 } },
      gut: { sagt: 'Perfekt! Mit Sonnenuntergang und ohne Daumen. Hier, den brauchen wir nicht.', wirkung: { ...CHIP, laune: 2, merkeBei: { [PA]: { foto: '+1' } } } },
      schlecht: { sagt: 'Da ist ein Finger drauf. Auf allen zwölf.', wirkung: { laune: -1 } } },
    { text: 'Ist neben euch noch frei?', sagt: ['Da liegt seit heute Morgen ein Handtuch. Gesehen haben wir niemanden.', 'Die zwei daneben sind frei. Glauben wir. Da lag vorhin nur eine Zeitung.'] },
    { text: 'Wann ist Tanzkurs?', sagt: k => `${wann('gaeste-tanzkurs', k)} Er will nicht. Er kommt mit.` }],
  nah: [
    { wenn: { zustand: 'nass' }, r: 3, sagt: 'Der tropft.' },
    { wenn: { traegt: { tag: 'schick' } }, r: 3, sagt: 'Siehst du? So kann man auch zum Abendessen gehen.' },
    { wenn: { merk: { [`${PA}.foto`]: 1 } }, r: 3, sagt: 'Das Foto ist toll geworden!', einmal: 'tag' },
    { r: 2.5, sagt: ['Hallo!', 'Auch aus Deutschland?'], einmal: 'tag' }],
  plausch: [['Wollen wir was unternehmen?', 'Wir unternehmen doch was. Wir liegen.'], ['Hast du reserviert?', 'Ich dachte, du.'], ['Noch einen?', 'Es ist elf.', 'Also ja.'],
    { wenn: { wetter: 'regen' }, zeilen: ['Du wolltest ja unbedingt im Oktober.', 'Es war günstiger.', 'Eben.'] }],
  plan: [
    WEG('05:30'),
    heim('08:35', P.fluegel, 'kommt spät aus dem Zimmer', 'Wir haben verschlafen. Im Urlaub heißt das ausgeschlafen.'),
    { von: '08:45', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt lange', sag: ['Drei Gänge zum Frühstück. Der vierte ist Sekt.', 'Wir sitzen hier, bis sie abräumen. Dann sitzen wir draußen weiter.'] },
    ...wetter('09:50', { ort: P.liege, platz: 'liege', voll: { ort: P.liege }, legt: { form: 'handtuch', bis: '18:00', name: 'Handtuch' }, tut: 'liegt den ganzen Tag', sag: ['Wir haben ein Programm: liegen. Um eins: umdrehen.', 'Das Buch ist gut. Ich habe es seit drei Tagen auf derselben Seite.'] },
      { ort: P.drinnen, platz: 'sitz', tut: 'sitzt den Regen aus', sag: ['Regen im Urlaub ist auch Urlaub. Sagt er. Seit zwei Stunden.', 'Wir warten. Der Barmann wartet mit.'] }),
    ...(P.bogen ? [bei('10:00', 'gaeste-bogenschiessen', { ort: 'multisport', tut: 'schießt beim Bogenschießen', sag: ['Sie trifft. Ich treffe den Zaun. Wir reden nicht darüber.', 'Ich ziele auf die Mitte. Der Pfeil hat andere Pläne.'] })] : []),
    ...wetter('13:00', { ort: P.mittag, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst mittags eine Kleinigkeit', sag: 'Eine Kleinigkeit. Dreimal.' },
      { ort: P.drinnen, platz: 'sitz', als: { hand: 'teller' }, tut: 'isst, weil sonst nichts zu tun ist', sag: 'Wenn es regnet, essen wir. Es regnet seit dem Frühstück.' }),
    ...wetter('14:15', { ort: P.liege, platz: 'liege', voll: { ort: P.liege }, als: { rot: 0.4 }, tut: 'döst in der Mittagshitze', sag: ['Weck mich, wenn der Schatten weg ist. Oder der Urlaub.', 'Umdrehen. Jetzt. Sonst wird es einseitig.'] },
      { ort: 'spa.empfang', platz: 'sitz', voll: { ort: P.drinnen }, tut: 'wartet auf die Massage', sag: 'Die Massage war um zwei. Es ist drei. Entspannt bin ich schon vom Warten.' }),
    ...wetter('17:30', { ort: P.bar, platz: P.barPlatz, voll: { ort: P.liege }, als: { hand: 'glas', rot: 0.5 }, tut: 'trinkt den ersten Sundowner', sag: ['Die Sonne geht unter. Darauf muss man trinken. Das machen hier alle so.', 'Der mit dem Schirmchen. Nein, der andere mit dem Schirmchen.'] },
      { ort: P.drinnen, platz: 'sitz', als: { hand: 'glas' }, tut: 'trinkt einen Regen-Aperitif', sag: 'Ohne Sonne heißt er nur Aperitif.' }),
    ...(P.tanz ? [bei('18:00', 'gaeste-tanzkurs', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'zählt beim Tanzkurs laut mit', sag: 'Eins, zwei, drei, Hüfte. Bei ihm: eins, zwei, Fuß.' }),
      bei('18:00', 'gaeste-tanzkurs', { ort: 'lobby-palace.buehne', als: { bewegt: 'tanzt' }, tut: 'zählt beim Tanzkurs laut mit', sag: 'Eins, zwei, drei, Hüfte. Bei ihm: eins, zwei, Fuß.' })] : []),
    ...(P.abendRegen ? [{ von: '19:00', ort: P.abendRegen, platz: 'sitz', als: { hand: 'glas' }, wenn: { nicht: SONNE }, tut: 'isst drinnen statt auf der Terrasse', sag: 'Der Tisch war draußen. Mit Kerze. Die Kerze ist jetzt ein Aquarium.' }] : []),
    ...(P.abend === 'first-wine' ? [{ von: '19:00', ort: 'dona-palazzo', platz: 'sitz', als: { hand: 'glas' }, wenn: { tag: 'di' }, tut: 'isst dienstags auswärts', sag: 'Im First zählen sie dienstags das Silber. Also Italiener. Hier zählt keiner etwas. Man sieht es am Besteck.' }] : []),
    { von: '19:00', ort: P.abend, platz: 'sitz', als: { hand: 'glas' }, tut: 'isst zu zweit zu Abend', sag: ['Wir haben reserviert. Vor drei Tagen. Für den Tisch am Fenster. Das ist der am Gang.', 'Er hat die lange Hose an. Extra. Fotografieren Sie das ruhig.'] },
    bei('20:45', 'strand-show', { ort: 'the-stage', platz: 'sitz', wenn: SONNE, tut: 'schaut sich die Show an', sag: 'Gleich holen sie wieder einen auf die Bühne. Guck nicht hin.' }),
    ...wetter('20:45', { ort: 'the-stage', platz: 'sitz', tut: 'sitzt im Theater in der letzten Reihe', sag: ['Letzte Reihe. Da holt einen keiner auf die Bühne.', 'Wir bleiben für eine Nummer. Das sagen wir jeden Abend.'] },
      { ort: P.drinnen, platz: 'sitz', als: { hand: 'glas' }, tut: 'hört der Band in der Halle zu', sag: 'Die spielen jeden Abend dasselbe. Wir singen inzwischen mit.' }),
    ...(P.quiz ? [bei('21:45', 'gaeste-quiz', { ort: 'lobby-palace.salinas', platz: 'sitz', als: { hand: 'glas' }, tut: 'streitet beim Quiz über die Antwort', sag: 'Es ist Lissabon. Ich schreibe Lissabon. Sie schreibt Madrid drüber.' })] : []),
    { von: '22:40', ort: P.nachtbar, platz: 'theke', voll: { ort: P.drinnen }, als: { hand: 'glas' }, tut: 'nimmt einen letzten an der Bar', sag: ['Einen letzten. Das ist der dritte letzte.', 'Morgen liegen wir wieder. Das muss gefeiert werden.'] },
    heim('23:45', P.fluegel, 'sucht die Zimmerkarte', 'Du hast die Karte. Nein, du. Dann ist sie im Zimmer.'),
    WEG('23:59'),
  ] });
const PP = { seite: 'p', fluegel: 'wing-4000', essen: 'la-sal', liege: 'pool-ovalada', drinnen: 'lobby-palace.salinas', mittag: 'la-sal-terrasse', bar: 'shake-it', barPlatz: 'theke', abend: 'dona-palazzo', nachtbar: 'lobby-palace.bar', quiz: true };
const PW = { seite: 'w', fluegel: 'wing-7000', essen: 'sa-prunera', liege: 'pool-white-island', drinnen: 'savina.savina', mittag: 'sa-figuera', bar: 'olivera', barPlatz: 'theke', abend: 'first-wine', nachtbar: 'savina.savina' };
const PAARE = [paar(PA, PP), paar(`${PA}-2`, { ...PP, fluegel: 'wing-5000', liege: 'strand-palace', mittag: 'portofino-terrasse', abend: 'portofino', bogen: true }), paar(`${PA}-3`, { ...PP, fluegel: 'wing-3000', liege: 'pool-palace', bar: 'bossa', tanz: true }),
  paar(`${PA}-4`, { ...PP, fluegel: 'wing-2000', liege: 'garten-palace', bar: 'gavina', barPlatz: 'sitz', abend: 'il-palazzo-terrasse', abendRegen: 'dona-palazzo', tanz: true, quiz: false }), paar(`${PA}-5`, { ...PP, liege: 'strand-beachouse', mittag: 'portofino-terrasse', bar: 'strand-beachouse', barPlatz: 'liege', abend: 'beachouse', bogen: true, quiz: false }),
  paar(`${PA}-6`, { ...PP, fluegel: 'wing-5000', liege: 'zentropia-garten', bar: 'gavina', barPlatz: 'sitz', abend: 'dona-palazzo' }), paar(`${PA}-7`, { ...PP, fluegel: 'wing-3000', liege: 'pool-ovalada', mittag: 'xtra-time-terrasse', tanz: true }),
  paar(`${PA}-8`, PW), paar(`${PA}-9`, { ...PW, fluegel: 'wing-8000', liege: 'strand-tanit', mittag: 'strand-tanit', bar: 'strand-tanit', barPlatz: 'sitz', abend: 'nassau-tanit', nachtbar: 'nassau-tanit.bar' }),
  paar(`${PA}-10`, { ...PW, fluegel: 'wing-9000', liege: 'strand-nassau', mittag: 'strand-nassau', bar: 'strand-nassau', barPlatz: 'sitz', abend: 'nassau', nachtbar: 'nassau.bar' }), paar(`${PA}-11`, { ...PW, fluegel: 'wing-6000', liege: 'garten-white-island', abend: 'sa-prunera', bogen: true }),
  paar(`${PA}-12`, { ...PW, fluegel: 'wing-9000', mittag: 'first-wine-terrasse', tanz: true }), paar(`${PA}-13`, { ...PW, fluegel: 'wing-8000', liege: 'pool-white-island', abend: 'sa-prunera' }), paar(`${PA}-14`, { ...PP, fluegel: 'wing-2000', liege: 'pool-palace', abend: 'la-sal', bar: 'bossa' })];

// ---------- Leser: allein, mit Buch, an den stillen Orten der Anlage ----------
const LE = 'gaeste-leser';
const leser = (id, P) => figur({ id, name: 'Leser', n: 6, versatz: 30, tags: ['gast', 'leser'], look: { hand: 'buch', brille: true }, sonst: 'Mhm.', warte: ['Ich sitze hier nur. Dass gleich etwas anfängt, ist Zufall.'],
  ueberall: [alarm(SAMMEL[P.seite], 'Ich war an der besten Stelle. Der Mörder wollte gerade gestehen.')],
  wahl: [
    { text: 'Was lesen Sie da?', sagt: ['Mord im All-inclusive. Der Täter ist der Animateur. Das weiß ich seit Seite neun.', 'Die Frau am Pool. Achthundert Seiten. Sie liegt seit siebenhundert am Pool.', 'Einen Reiseführer über Ibiza. Ich war noch nicht draußen.'] },
    { text: 'Haben Sie ein Buch übrig?', wenn: { nie: 'gaeste-krimi' }, sagt: 'Den hier habe ich durch. Der Gärtner war es. Jetzt wissen Sie es, lesen müssen Sie ihn trotzdem.', wirkung: { gib: { 'gaeste-krimi': 1 }, nie: 'gaeste-krimi', merkeBei: { [LE]: { buch: '+1' } }, tagebuch: 'Einen Krimi geliehen bekommen. Das Ende gab es gratis dazu.' } },
    { text: 'Wo ist es hier ruhig?', sagt: ['An den Salinen. Da kommt keiner hin, weil es keine Bar gibt.', 'Im Garten hinter Zentropia. Und überall dort, wo die Animation gerade nicht ist.', 'Auf der Brücke zum Strand, morgens um sieben. Danach ist es eine Autobahn.'] },
    { text: 'Wann ist das Quiz?', sagt: k => `${wann('gaeste-quiz', k)} Ich gehe nicht hin. Ich gewinne nur zufällig.` }],
  nah: [
    { wenn: { ereignis: ['gaeste-wassergymnastik', 'gaeste-arschbombe'] }, r: 4, sagt: 'Bei dem Lärm liest man denselben Satz viermal.' },
    { wenn: { hat: 'gaeste-krimi' }, r: 3, sagt: 'Und? Schon beim Gärtner?', einmal: 'tag' },
    { wenn: { traegt: 'gaeste-teamshirt' }, r: 3, flieht: 4, sagt: 'Nein. Ich mache nicht mit.', einmal: 'besuch' },
    { r: 2, sagt: ['Pst.', 'Moment. Kapitelende.'], einmal: 'tag' }],
  plausch: [['Gut?', 'Mhm.'], ['Ist das der neue?', 'Das ist der alte. Der neue ist schlechter.'], { wenn: { wetter: 'regen' }, zeilen: ['Lesewetter.', 'Endlich.'] }],
  plan: [
    WEG('05:30'),
    heim('08:15', P.fluegel, 'kommt mit Buch aus dem Zimmer', 'Erst Kaffee. Dann Kapitel acht.'),
    ...wetter('08:30', { ort: P.fruehstueck, platz: 'sitz', tut: 'frühstückt mit Buch neben dem Teller', sag: 'Das Ei ist kalt. Das Kapitel war länger als gedacht.' },
      { ort: P.essen, platz: 'sitz', tut: 'frühstückt drinnen und liest dabei', sag: 'Drinnen ist es lauter. Ich lese lauter.' }),
    ...wetter('09:45', { ort: P.garten, platz: P.gartenPlatz, voll: { ort: P.garten }, tut: 'liest im Garten', sag: ['Kapitel sieben. Zum dritten Mal. Immer kommt jemand vorbei.', 'Hier hinten findet mich die Animation nicht. Bis jetzt.'] },
      { ort: P.lounge, platz: 'sitz', voll: { ort: P.lounge }, tut: 'liest bei Regen in der Lounge', sag: 'Regen ist das beste Lesezeichen. Man bleibt einfach sitzen.' }),
    { von: '12:45', ort: P.kaffee, platz: P.kaffeePlatz, tut: 'isst ein Sandwich, ohne aufzusehen', sag: 'War das Thunfisch? Ich habe nicht hingeguckt.' },
    ...wetter('13:45', { runde: P.runde, takt: 65, tut: 'sucht einen ruhigen Platz', sag: P.rundeSag },
      { ort: P.lounge, platz: 'sitz', voll: { ort: P.lounge }, tut: 'liest weiter, während es draußen schüttet', sag: 'Draußen geht die Welt unter. Im Buch auch. Passt.' }),
    ...wetter('17:00', { ort: P.strand, platz: P.strandPlatz, voll: { ort: P.strand }, tut: 'liest am Strand', sag: ['Sand zwischen den Seiten. Das gehört so.', 'Ich lese jeden Satz zweimal. Wegen der Tretboote.'] },
      { ort: P.lounge, platz: 'sitz', voll: { ort: P.lounge }, tut: 'fängt bei Regen das zweite Buch an', sag: 'Das erste ist durch. Der Urlaub hat sich gelohnt.' }),
    { von: '19:00', ort: P.abend, platz: 'sitz', tut: 'isst allein und zufrieden', sag: ['Tisch für eine Person. Ja. Mit Absicht.', 'Ich lese beim Essen. Der Kellner hat sich daran gewöhnt.'] },
    { von: '20:30', ort: P.lounge, platz: 'sitz', voll: { ort: P.lounge }, tut: 'liest in der Lounge, während die Band spielt', sag: 'Die Band stört nicht. Ich kenne die Lieder inzwischen auswendig. Das Buch auch.' },
    ...(P.quiz ? [bei('21:45', 'gaeste-quiz', { ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'gewinnt das Quiz, ohne es zu wollen', sag: 'Ich wollte nur lesen. Jetzt habe ich einen Pokal aus Plastik.' })] : []),
    heim('22:45', P.fluegel, 'liest im Gehen bis zur Zimmertür', 'Noch zwanzig Seiten. Die schaffe ich im Flur.'),
    WEG('23:00'),
  ] });
const LESER = [leser(LE, { seite: 'p', fluegel: 'wing-2000', fruehstueck: 'la-sal-terrasse', essen: 'la-sal', garten: 'garten-palace', gartenPlatz: 'sitz', lounge: 'lobby-palace.sitzgruppe', kaffee: 'lobby-palace.piacere', kaffeePlatz: 'theke',
  runde: ['salinen', 'zierbecken', 'bruecke'], rundeSag: { salinen: 'Flamingos. Die stehen einfach da und sagen nichts. Vorbildlich.', zierbecken: 'Am Zierbecken plätschert es. Das ist das einzige Geräusch, das ich dulde.', bruecke: 'Auf der Brücke zieht es. Dafür kommt hier keiner zum Reden vorbei. Außer Ihnen.' },
  strand: 'strand-palace', strandPlatz: 'liege', abend: 'portofino', quiz: true }),
leser(`${LE}-2`, { seite: 'w', fluegel: 'wing-6000', fruehstueck: 'sa-figuera', essen: 'sa-prunera', garten: 'garten-white-island', gartenPlatz: 'liege', lounge: 'savina.halle', kaffee: 'savina.savina', kaffeePlatz: 'sitz',
  runde: ['minigolf', 'garten-nord', 'rondell'], rundeSag: { minigolf: 'Beim Minigolf ist unter der Woche keiner. Bahn drei hat eine Bank.', 'garten-nord': 'Hier hört man nur die Tennisbälle. Plopp. Plopp. Wie eine Uhr.', rondell: 'Am Rondell sitzt man mitten im Weg und trotzdem allein.' },
  strand: 'strand-ost', strandPlatz: 'liege', abend: 'sa-prunera' })];

// ---------- Selfie-Jäger: den ganzen Tag unterwegs zu den Motiven der Anlage ----------
const SE = 'gaeste-selfie';
const MOTIVE = ['zierbecken', 'bruecke', 'rondell', 'baumplatz', 'pool-palace', 'strand-palace', 'rettungsturm', 'salinen'];
const SELFIE = figur({ id: SE, name: 'Selfie-Jäger', n: 5, versatz: 40, tags: ['gast', 'selfie'], look: { hand: 'handy', hut: 'stroh', brille: true }, sonst: 'Warte, ich bin gerade live.',
  ueberall: [alarm('vorfahrt-palace', 'Ich streame den Alarm. Vierzig Zuschauer. Das ist mein bester Tag.')],
  wahl: [
    { text: 'Soll ich das Foto machen?', dauert: 2, wenn: { einmal: 'gaeste-selfie-heute' }, wirkung: { einmal: 'gaeste-selfie-heute' }, chance: { basis: 0.5, zustand: { betrunken: -0.3, voll: -0.5 }, traegt: { sonnenbrille: 0.1 } },
      gut: { sagt: 'Oh. Mein. Gott. Das Licht! Das poste ich. Hier, vom Bingo, ich brauche den nicht.', wirkung: { ...CHIP, laune: 3, merkeBei: { [SE]: { foto: '+1' } } } },
      schlecht: { sagt: 'Das bin ich von unten. Niemand fotografiert mich von unten.', wirkung: { laune: -1, merkeBei: { [SE]: { unten: '+1' } } } } },
    { text: 'Wo ist das beste Motiv?', sagt: ['Auf der Brücke, kurz bevor die Sonne weg ist. Und bei Regen der Pool: Da ist dann keiner drauf.', 'Die Salinen, früh. Die Flamingos halten still. Die sind Profis.', 'Vom Tretboot aus. Sagt jeder. Ich werde seekrank.'] },
    { text: 'Darf ich mit aufs Bild?', dauert: 2, sagt: 'Klar! Stell dich da hin. Weiter. Noch weiter. Perfekt, jetzt bist du nicht mehr drauf.', wirkung: { laune: -1 } }],
  nah: [
    { wenn: { traegt: 'gaeste-pokal' }, r: 4, kommt: true, sagt: 'Ein Pokal! Halt ihn hoch. Höher!', einmal: 'besuch' },
    { wenn: { zustand: 'gaeste-blamiert' }, r: 4, sagt: 'Ich habe das gefilmt. Es hat schon Likes.', wirkung: { laune: -1 } },
    { wenn: { merk: { [`${SE}.unten`]: 1 } }, r: 3, sagt: 'Du machst keine Fotos mehr von mir.', einmal: 'tag' },
    { r: 2.5, sagt: ['Geh mal aus dem Bild.', 'Nicht bewegen! … Doch, bewegen.'], einmal: 'besuch' }],
  plausch: [['Wie viele Likes?', 'Zwölf. Elf davon von Mama.'], ['Ist das dein Ernst mit dem Filter?', 'Das ist mein Gesicht.'], { wenn: { wetter: 'regen' }, zeilen: ['Regen ist auch Content.', 'Regen ist kein Content.'] }],
  plan: [
    WEG('05:30'),
    heim('09:00', 'wing-4000', 'macht das erste Selfie im Flur', 'Outfit of the day. Vor der Zimmertür. Das Licht ist furchtbar.'),
    { von: '09:15', ort: 'lobby-palace.piacere', platz: 'theke', als: { hand: 'handy' }, tut: 'fotografiert den Kaffee, bis er kalt ist', sag: 'Erst das Foto. Dann der Kaffee. Dann noch ein Foto vom leeren Kaffee.' },
    ...wetter('10:00', { runde: MOTIVE, takt: 35, tut: 'macht Selfies', sag: { zierbecken: 'Das Zierbecken ist so underrated. Sag ich seit Montag.', bruecke: 'Die Brücke! Mit Meer hinten. Warte, da läuft einer durch.', rondell: 'Das Rondell ist symmetrisch. Symmetrie performt.',
      baumplatz: 'Unter dem Baum ist das Licht weich. Ich bin hier seit einer halben Stunde weich.', 'pool-palace': 'Pool-Content. Leider liegen überall Handtücher im Bild. Ohne Menschen. Gruselig.', 'strand-palace': 'Füße im Sand. Klassiker. Zwölf Versuche bis jetzt.',
      rettungsturm: 'Ich wollte auf den Turm. Der Rettungsschwimmer sagt, der Turm ist kein Fotostudio.', salinen: 'Flamingos! Die sind rosa! Ohne Filter! Ich bin fertig.' } },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', voll: { ort: 'lobby-palace.salinas' }, tut: 'bearbeitet bei Regen die Fotos von gestern', sag: 'Gestern war Sonne. Ich poste gestern einfach noch mal.' }),
    ...wetter('19:00', { ort: 'il-palazzo-terrasse', platz: 'sitz', als: { hand: 'handy' }, tut: 'fotografiert das Abendessen von oben', sag: 'Nicht anfangen! Erst alle Teller in die Mitte.' },
      { ort: 'dona-palazzo', platz: 'sitz', als: { hand: 'handy' }, tut: 'fotografiert das Essen bei Kerzenlicht', sag: 'Kerzenlicht macht alles besser. Auch die Paella.' }),
    ...wetter('20:45', { ort: 'nassau.terrasse', platz: 'sitz', voll: { ort: 'strand-nassau' }, als: { hand: 'handy' }, tut: 'filmt den Sonnenuntergang, der vorbei ist', sag: 'Der Sonnenuntergang war vor einer Stunde. Ich nehme den von gestern.' },
      { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'handy' }, tut: 'fotografiert Cocktails an der Bar', sag: 'Der Blaue sieht besser aus. Schmecken tut der Grüne. Ich nehme den Blauen.' }),
    heim('23:15', 'wing-4000', 'lädt im Flur das Handy', 'Zwei Prozent. Ich sterbe.'),
    WEG('23:30'),
  ] });

// ---------- Sportler: Korbball, Doppel, Playa-Cup, Volleyball (die Partien rechnet sport.js), bei Regen Fitnessraum ----------
// Die ersten vier sind die Cup-Mannschaft, die ersten sechs spielen Korbball, die letzten vier Doppel. SPIEL: Während einer Partie bummelt keiner davon
const SP = 'gaeste-sportler', SPIEL = { ...SONNE, nicht: { ereignis: 'weltlauf-feueralarm' } };
const SPORT = figur({ id: SP, name: 'Sportler', n: 10, versatz: 15, tags: ['gast', 'sportlich'], look: { hut: 'kappe', hemd: '#3CA050' }, sonst: 'Gleich. Satzball.', warte: ['Wir sind warm. Von uns aus kann es losgehen. Seit einer Stunde.', 'Ich dehne nur die Finger. Der Rest ist angeboren.'],
  ueberall: [alarm('vorfahrt-palace', 'Wir waren beim Stand von fünf zu vier. Das wird wiederholt.')],
  wahl: [
    { text: 'Darf ich mitspielen?', dauert: 30, wenn: { einmal: 'gaeste-mitspielen-heute', ohne: 'gaeste-zerrung' }, wirkung: k => einer({ einmal: 'gaeste-mitspielen-heute', satt: -8, zaehle: ['gaeste-sport-satz', `gaeste-satz-${k.s.wer}`] })(k),
      chance: { basis: 0.5, zustand: { erholt: 0.2, betrunken: -0.35, voll: -0.5, verkatert: -0.2, pappsatt: -0.15, 'gaeste-beschwingt': 0.1 } },
      gut: { sagt: 'Guter Schlag! Wo haben Sie das gelernt? Nirgends? Sieht man nicht.', wirkung: einer({ laune: 8, erholung: -5, zustand: { 'gaeste-beschwingt': 90 }, merkeBei: { [SP]: { spiel: '+1' } } }) },
      schlecht: { sagt: 'Das war die Wade. Setzen Sie sich. Nein, nicht da. Da ist das Netz.', wirkung: einer({ erholung: -10, laune: -3, zustand: { 'gaeste-zerrung': 120 }, tagebuch: 'Beim Mitspielen die Wade gezerrt. Die Sportler haben applaudiert, aus Mitleid.' }) } },
    { text: 'Wann ist Volleyball?', sagt: k => wann('gaeste-volleyball', k) },
    { text: 'Wann ist Bogenschießen?', sagt: k => wann('gaeste-bogenschiessen', k) }],
  nah: [
    { wenn: { zustand: 'gaeste-zerrung' }, r: 3, sagt: 'Kühlen. Hochlegen. Nicht wieder mitspielen.' },
    { wenn: { merk: { [`${SP}.spiel`]: 2 } }, r: 3, sagt: 'Wir brauchen noch einen fürs Doppel!', einmal: 'tag' },
    { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Der spielt heute nicht mit.' },
    { r: 2.5, sagt: ['Achtung, Ball!', 'Aus! Der war aus!'], einmal: 'besuch' }],
  plausch: [['Der war drin.', 'Der war aus.', 'Der war auf der Linie.'], ['Noch einen Satz?', 'Es sind vierzig Grad.', 'Also ja.'], { wenn: { wetter: 'regen' }, zeilen: ['Sandplatz bei Regen ist Schlammplatz.', 'Dann eben Fitnessraum.'] }],
  plan: [
    WEG('05:30'),
    heim('06:50', 'wing-5000', 'schnürt im Flur die Laufschuhe', 'Erst laufen. Dann Frühstück. Dann wieder laufen.'),
    ...wetter('07:00', { runde: ['garten-palace', 'garten-nord', 'salinen'], takt: 20, als: { bewegt: 'wippt' }, tut: 'joggt die Runde um die Anlage', sag: { 'garten-palace': 'Im Garten ist um die Zeit nur der Rasensprenger. Der ist schneller als ich.', 'garten-nord': 'Hinter den Tennisplätzen ist Schatten. Deshalb laufe ich da langsamer.', salinen: 'An den Salinen wende ich. Die Flamingos gucken jedes Mal.' } },
      { ort: 'gym.cardio', platz: 'geraet', was: ['laufband', 'crosstrainer'], als: { bewegt: 'wippt' }, tut: 'läuft bei Regen auf dem Crosstrainer', sag: 'Crosstrainer. Man bewegt alles und kommt nirgends hin.' }),
    { von: '08:30', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt für drei', sag: ['Das sind Kohlenhydrate. Die brauche ich. Alle.', 'Vier Eier. Das ist Sporternährung.'] },
    { von: '09:45', teil: 0.6, ort: 'multisport', wenn: SPIEL, als: { hand: 'ball' }, tut: 'spielt Korbball', sag: ['Drei gegen drei. Bis einer umknickt oder das Buffet öffnet.', 'Der Korb hängt schief. Ich ziele deshalb gerade.'] },
    ...wetter('09:45', { ort: 'tennis-nord', wenn: SPIEL, tut: 'spielt Doppel', sag: ['Sein Aufschlag ist illegal. In jedem Land.', 'Wir spielen seit Montag. Es steht eins zu eins. In Sätzen.'] },
      { ort: 'gym.freihanteln', platz: 'geraet', als: { bewegt: 'wippt' }, tut: 'stemmt Hanteln vor dem Spiegel', sag: 'Vor dem Spiegel hebt es sich leichter. Man hat Publikum.' }),
    bei('10:00', 'gaeste-bogenschiessen', { ort: 'multisport', tut: 'schießt beim Bogenschießen aufs Gold', sag: ['Gold. Gold. Rot. Das war der Wind.', 'Ich habe das im Verein gemacht. Zwei Wochen. 1998.'] }),
    ...wetter('12:30', { ort: 'la-sal-terrasse', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst Nudeln gegen den Hungerast', sag: 'Nudeln. Zweimal. Ich habe heute schon zwölf Kilometer.' },
      { ort: 'lobby-palace.piacere', platz: 'theke', tut: 'isst bei Regen drei Sandwiches', sag: 'Drei Sandwiches sind ein Mittagessen. Vier wären gierig.' }),
    ...wetter('14:00', { ort: 'garten-nord', tut: 'dehnt sich im Schatten der Pinien', sag: ['Siesta ist Regeneration. Ich regeneriere seit einer Stunde.', 'Um halb sechs ist Cup. Bis dahin bewege ich nur die Augen.'] },
      { ort: 'gym.kraft', als: { bewegt: 'wippt' }, tut: 'trainiert Beine, weil es regnet', sag: 'Beintag. Den gibt es nur bei Regen.' }),
    { von: '15:47', teil: 0.4, ort: 'garten-nord', wenn: SONNE, tut: 'dehnt sich im Schatten der Pinien', sag: 'Wir schonen uns für den Cup. Das sieht aus wie Liegen.' }, { von: '16:15', teil: 0.4, ort: 'garten-nord', wenn: SONNE, tut: 'dehnt sich im Schatten der Pinien', sag: 'Wir schonen uns für den Cup. Das sieht aus wie Liegen.' },
    bei('16:15', 'gaeste-volleyball', { ort: 'volleyball', tut: 'spielt Beachvolleyball', sag: ['Mein! … Deiner.', 'Der Animateur zählt falsch. Zu unseren Gunsten. Wir sagen nichts.'] }),
    { von: '16:55', teil: 0.4, ort: 'fussball', wenn: SPIEL, tut: 'spielt im Playa-Cup', sag: ['Vier gegen vier. Der Verlierer holt Wasser.', 'Das Tor ist zu klein. Sonst hätte ich getroffen.'] },
    ...wetter('16:55', { ort: 'fussball', wenn: SPIEL, tut: 'feuert beim Playa-Cup die eigenen Leute an', sag: 'Ich bin Ersatz. Ich wärme mich seit Montag auf.' },
      { ort: 'spa.spinning', platz: 'geraet', was: 'spinning-rad', als: { bewegt: 'wippt' }, tut: 'fährt Spinning im Dunkeln', sag: 'Der Trainer schreit vom Band. Ich schreie zurück.' }),
    { von: '18:45', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst zu Abend und redet über den Satzball', sag: 'Der Ball war drin. Ich erzähle das seit dem Mittagessen. Er war drin.' },
    am('19:40', 'so', { ort: 'fussball', wenn: SPIEL, tut: 'spielt im Playa-Cup', sag: ['Vier gegen vier. Der Verlierer holt Wasser.', 'Das Tor ist zu klein. Sonst hätte ich getroffen.'] }), am('20:15', 'so', { ort: 'fussball', wenn: SPIEL, tut: 'spielt im Playa-Cup', sag: ['Vier gegen vier. Der Verlierer holt Wasser.', 'Das Tor ist zu klein. Sonst hätte ich getroffen.'] }),
    ...wetter('20:15', { ort: 'xtra-time-terrasse', platz: 'sitz', voll: { ort: 'xtra-time' }, als: { hand: 'krug' }, tut: 'trinkt nach dem Sport ein Bier', sag: 'Ein Bier sind Elektrolyte. Zwei sind Regeneration.' },
      { ort: 'xtra-time.billard', als: { hand: 'krug' }, tut: 'spielt Kicker', sag: 'Kurbeln ist verboten. Er kurbelt.' }),
    heim('22:00', 'wing-5000', 'humpelt aufs Zimmer', 'Morgen um sieben wieder. Wenn die Wade will.'),
    WEG('22:15'),
  ] });

// ---------- Kongressgäste: Montag bis Freitag im Anzug, auch am Pool ----------
const KO = 'gaeste-kongress';
const KONGRESS = figur({ id: KO, name: 'Kongressgast', n: 14, versatz: 10, tags: ['gast', 'kongress'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hand: 'klemmbrett', hut: '' }, sonst: 'Wir sind gleich wieder im Plenum.',
  ueberall: [{ wenn: { ereignis: 'weltlauf-feueralarm', tag: ['mo', 'di', 'mi', 'do', 'fr'] }, ort: 'vorfahrt-palace', tut: 'steht beim Feueralarm am Sammelplatz', sag: 'Laut Tagesordnung war das nicht vorgesehen.' },
    { wenn: { ereignis: 'strand-seminar', tag: ['mo', 'di', 'mi', 'do', 'fr'] }, ort: 'kongress.es-vedra', platz: 'sitz', tut: 'sitzt im Seminar im Saal Es Vedrà', sag: ['Er sagt, mein Geld soll für mich arbeiten. Meins ist offenbar auch im Urlaub.', 'Ich wollte zum Workshop nebenan. Jetzt habe ich drei Prospekte.'] }],
  wahl: [
    { text: 'Gibt es im Foyer Kaffee?', wenn: { bei: 'kongress', einmal: 'gaeste-foyerkaffee-heute' }, wirkung: { einmal: 'gaeste-foyerkaffee-heute' }, chance: { basis: 0.4, traegt: { schick: 0.3, 'lange-hose': 0.15, 'gaeste-teamshirt': -0.2 }, zustand: { nass: -0.3, betrunken: -0.2 } },
      gut: { sagt: 'Sie sind doch von der Arbeitsgruppe zwei? Bedienen Sie sich. Die Kekse sind für alle.', wirkung: { kater: -15, erholung: 3, satt: 6, laune: 2, dauert: 10, merkeBei: { [KO]: { kaffee: '+1' } } } },
      schlecht: { sagt: 'Der Kaffee ist für Teilnehmer. Sie haben kein Namensschild. Und keine Schuhe.', wirkung: { ruf: { personal: -1 }, laune: -1 } } },
    { text: 'Worum geht es beim Kongress?', sagt: ['Um Synergien. Mehr darf ich nicht sagen. Mehr weiß ich nicht.', 'Vertrieb. Vier Tage. Der Pool ist dreißig Meter entfernt. Es ist Folter.', 'Ich bin für jemanden eingesprungen. Ich weiß nicht mal, für welche Firma.'] },
    { text: 'Im Anzug am Pool?', wenn: { tut: 'steht im Anzug am Pool' }, sagt: 'Ich habe nur den dabei. Die Firma hat gebucht. Niemand hat Badehose gesagt.' }],
  nah: [
    { wenn: { traegt: { tag: 'schick' } }, r: 3, sagt: 'Sind Sie auch im Panel um vier?' },
    { wenn: { zustand: 'nass' }, r: 3, sagt: 'Beneidenswert. Wir haben Folien.' },
    { wenn: { ereignis: 'strand-seminar' }, r: 3, sagt: 'Kommen Sie rein. Hinten ist frei. Vorn will keiner sitzen.' },
    { r: 2.5, sagt: ['Entschuldigung, wo ist Saal Formentera?', 'Haben Sie auch kein WLAN?'], einmal: 'tag' }],
  plausch: [['Hast du die Folien?', 'Ich dachte, du hast die Folien.'], ['Wie lange noch?', 'Laut Agenda zwanzig Minuten. Also zwei Stunden.'], ['Riechst du das? Das ist Sonnencreme.', 'Hör auf.']],
  plan: nurAm(['mo', 'di', 'mi', 'do', 'fr'], [
    WEG('05:30'),
    heim('07:45', 'wing-4000', 'bindet im Flur die Krawatte', 'Krawatte. Bei dreißig Grad. Dresscode der Veranstaltung.'),
    { von: '08:00', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt mit Namensschild', sag: ['Das Namensschild bleibt dran. Sonst kennt mich keiner. Mit auch nicht.', 'Arbeitsfrühstück. Wir arbeiten am Rührei.'] },
    { von: '09:00', ort: 'kongress.foyer', platz: 'theke', voll: { ort: 'kongress.foyer' }, als: { hand: 'glas' }, tut: 'holt im Foyer Kaffee', sag: 'Der dritte Kaffee. Die Begrüßung dauert noch.' },
    { von: '09:30', ort: 'kongress.formentera', platz: 'sitz', voll: { ort: 'kongress.foyer' }, tut: 'sitzt im Workshop über Synergien', sag: ['Wir sollen ein Tier malen, das unsere Abteilung beschreibt. Ich male einen Liegestuhl.', 'Gruppenarbeit. Meine Gruppe ist am Pool. Ich bin das Protokoll.'] },
    ...wetter('12:30', { ort: 'il-palazzo-terrasse', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst zu Mittag und nennt es Networking', sag: 'Das ist kein Mittagessen. Das ist ein informeller Austausch mit Nachtisch.' },
      { ort: 'dona-palazzo', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst drinnen und nennt es Networking', sag: 'Bei Regen fällt wenigstens der Neid auf die am Pool weg.' }),
    { von: '14:00', ort: 'kongress.tagomago', platz: 'sitz', voll: { ort: 'kongress.foyer' }, tut: 'kämpft im Nachmittagsvortrag gegen den Schlaf', sag: ['Folie vierzig von hundertzwölf.', 'Der Raum heißt Tagomago. Das ist eine Insel. Ich wäre gern dort.'] },
    { von: '16:30', ort: 'kongress.foyer', als: { hand: 'glas' }, tut: 'netzwerkt am Stehtisch', sag: 'Ich habe elf Visitenkarten bekommen und neun verteilt. Das ist Gewinn.' },
    ...wetter('18:00', { ort: 'pool-palace', tut: 'steht im Anzug am Pool', sag: ['Ich gucke nur. Das ist erlaubt. Ich habe gefragt.', 'Morgen bringe ich eine Badehose mit. Unter dem Anzug.'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', voll: { ort: 'lobby-palace.salinas' }, tut: 'beantwortet in der Lobby E-Mails', sag: 'Hundertvierzig ungelesene. Ich bin seit Montag hier.' }),
    { von: '19:30', ort: 'dona-palazzo.bar', platz: 'theke', voll: { ort: 'dona-palazzo' }, als: { hand: 'glas' }, tut: 'trinkt auf Spesen', sag: ['Das geht auf die Firma. Alles geht auf die Firma. Auch der Kater.', 'Ab dem zweiten Glas duzen wir uns alle. Morgen früh nicht mehr.'] },
    heim('22:00', 'wing-4000', 'geht mit Folien unter dem Arm schlafen', 'Morgen um neun geht es weiter. Synergien, Teil zwei.'),
    WEG('22:15'),
  ]) });

// ---------- An- und Abreise: Koffer, Bus, Schlange an der Rezeption ----------
const AN = 'gaeste-anreise', AB = 'gaeste-abreise';
const anreise = (id, t, fl) => figur({ id, name: 'Neuer Gast', n: 8, versatz: 12, tags: ['gast', 'anreise'], look: { hand: 'koffer', kurz: false }, sonst: 'Wir sind gerade erst angekommen.',
  wahl: [
    { text: 'Den Weg zum Zimmer zeigen', dauert: 3, wenn: { einmal: 'gaeste-weg-heute' }, sagt: k => (k.s.an.oben === 'gaeste-teamshirt' ? 'Danke! Sie arbeiten ja hier. Für Sie. Stimmt so.' : 'Danke! Sind Sie schon lange da? Man sieht es an der Farbe.'),
      wirkung: [{ wirkung: { einmal: 'gaeste-weg-heute', laune: 2, merkeBei: { [AN]: { weg: '+1' } } } }, { wenn: { traegt: 'gaeste-teamshirt' }, wirkung: { sats: 200 } }, { wenn: { nicht: { traegt: 'gaeste-teamshirt' } }, wirkung: { sats: 50 } }] },
    { text: 'Einen Rat geben: Handtücher um sechs', wenn: { nie: 'gaeste-rat' }, sagt: 'Um sechs? Handtuch auf die Liege und wieder ins Bett? Das ist ja … genial. Das machen wir.', wirkung: { nie: 'gaeste-rat', merkeBei: { [AN]: { rat: '+1' } }, ruf: { englaender: -1 }, tagebuch: 'Den Neuen das mit den Handtüchern verraten. Ab morgen wird Reihe eins noch enger.' } },
    { text: 'Wie war die Anreise?', sagt: ['Vier Stunden Flug, zwei Stunden Bus. Der Busfahrer kannte eine Abkürzung. Daher die zwei Stunden.', 'Der Koffer von meinem Mann ist in Lissabon. Er trägt jetzt meine Sachen.'] }],
  nah: [
    { wenn: { traegt: 'gaeste-teamshirt' }, r: 4, kommt: true, sagt: 'Entschuldigung! Wo geht es zum Zimmer?', einmal: 'besuch' },
    { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Guck. So sehen wir in drei Tagen aus.' },
    { r: 2.5, sagt: ['Ist das hier die Rezeption?', 'Wo gibt es das Bändchen?'], einmal: 'tag' }],
  plausch: [['Hast du die Pässe?', 'Im Koffer.', 'In welchem?'], ['Ist das unser Hotel?', 'Es ist ein Hotel. Das reicht mir.']],
  plan: [
    WEG('05:30'),
    { von: t[0], ort: 'kreisel', tut: 'steigt aus dem Bus', sag: ['Vier Stunden Flug, zwei Stunden Bus. Wo ist die Bar?', 'Es ist heiß. Ich habe eine Jacke an. Ich bin falsch gepackt.'] },
    { von: t[1], schlange: 'gaeste-checkin', tut: 'steht an der Rezeption an', sag: ['Seit zwanzig Minuten. Vorn diskutiert jemand über Meerblick.', 'Ich habe die Buchungsnummer. Irgendwo. In einer E-Mail. Von März.'] },
    { von: t[2], ort: 'lobby-palace.sitzgruppe', platz: 'sitz', voll: { ort: 'lobby-palace.eingang' }, legt: { form: 'koffer', bis: t[3], name: 'Koffer' }, tut: 'wartet in der Lobby auf das Zimmer', sag: ['Das Zimmer ist ab drei fertig. Ich sitze das aus.', 'Sie haben uns ein Glas Saft gegeben. Damit halten sie uns ruhig.'] },
    heim(t[3], fl, 'sucht das Zimmer', 'Viertausendeinhundertzwölf. Oder zwölfhundertvierzig. Die Karte sagt nichts.'),
    ...wetter(t[4], { ort: 'shake-it', platz: 'theke', voll: { ort: 'pool-ovalada' }, als: { hand: 'glas' }, tut: 'trinkt das erste Getränk des Urlaubs', sag: ['Das erste. Ich habe es nicht mal bestellt. Es stand einfach da. Urlaub.', 'All inclusive heißt: Ich muss das alles schaffen.'] },
      { ort: 'lobby-palace.bar', platz: 'theke', voll: { ort: 'lobby-palace.salinas' }, als: { hand: 'glas' }, tut: 'trinkt das erste Getränk bei Regen', sag: 'Wir fliegen in die Sonne, und die Sonne fliegt weg.' }),
    { von: '18:40', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst am ersten Abend alles', sag: ['Ich nehme von allem. Ich weiß ja noch nicht, was gut ist.', 'Vier Teller. Das ist Recherche.'] },
    ...wetter('20:30', { ort: 'the-stage', platz: 'sitz', tut: 'sieht zum ersten Mal die Show', sag: 'Machen die das jeden Abend? Jeden? Respekt.' },
      { ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'sitzt am ersten Abend in der Halle', sag: 'Morgen wird es schön. Sagt die App. Die App hat auch heute schön gesagt.' }),
    heim('22:00', fl, 'findet das Zimmer beim zweiten Versuch', 'Das war vorhin die falsche Etage. Glaube ich.'),
    WEG('22:15'),
  ] });
const ABREISE = figur({ id: AB, name: 'Abreisender Gast', n: 8, versatz: 12, tags: ['gast', 'abreise'], look: { hand: 'koffer', kurz: false, rot: 0.5 }, sonst: 'Wir müssen zum Bus.',
  wahl: [
    { text: 'Beim Koffer helfen (bis zum Bus)', wenn: { einmal: 'gaeste-koffer-heute', tut: ['wartet in der Lobby auf den Bus', 'steht zum Auschecken an'] }, sagt: 'Würden Sie? Der hat ein Rad verloren. Der Bus hält am Kreisel.', wirkung: { einmal: 'gaeste-koffer-heute' }, tun: { aktivitaet: 'gaeste-koffer' } },
    { text: 'Wie war der Urlaub?', sagt: ['Vier Sterne. Einer Abzug für die Handtücher in Reihe eins.', 'Zwei Kilo mehr und ein Bingo-Bademantel. Erfolgreich.', 'Zwei Tage Regen, fünf Tage Sonnenbrand. Ausgeglichen.'] },
    { text: 'Braucht ihr das Dosenbier noch?', wenn: { nie: 'gaeste-abreise-bier' }, sagt: 'Das darf nicht ins Handgepäck. Nehmen Sie. Trinken Sie es auf uns.', wirkung: { gib: { dosenbier: 2 }, nie: 'gaeste-abreise-bier', merkeBei: { [AB]: { bier: '+1' } } } }],
  nah: [
    { wenn: { tut: 'wartet in der Lobby auf den Bus' }, r: 3, sagt: 'Ist das unser Bus? Nein? Wann kommt unser Bus?', einmal: 'besuch' },
    { r: 2.5, sagt: ['Genießen Sie es. Wir müssen heim.', 'Zu Hause sind es acht Grad.'], einmal: 'tag' }],
  plausch: [['Hast du die Minibar bezahlt?', 'Welche Minibar?'], ['Nächstes Jahr wieder?', 'Erst mal nach Hause.', 'Also ja.']],
  plan: [
    WEG('05:30'),
    heim('07:15', 'wing-3000', 'zieht den Koffer über den Flur', 'Der Koffer geht nicht zu. Auf dem Hinweg ging er zu.'),
    { von: '07:30', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt zum letzten Mal', sag: ['Ein letztes Mal alles. Zu Hause gibt es Toast.', 'Ich nehme drei Brötchen mit. Für den Flug. Sagen Sie nichts.'] },
    { von: '08:45', schlange: 'gaeste-checkin', tut: 'steht zum Auschecken an', sag: ['Drei Wasser aus der Minibar. Die will ich sehen, die Rechnung.', 'Check-out bis zehn. Es ist neun. Vor mir stehen zwölf.'] },
    { von: '09:30', ort: 'lobby-palace.eingang', platz: 'sitz', voll: { ort: 'lobby-palace.eingang' }, legt: { form: 'koffer', bis: '10:45', name: 'Koffer' }, tut: 'wartet in der Lobby auf den Bus', sag: ['Der Bus kommt um halb elf. Oder elf. Oder er kommt.', 'Ich will nicht heim. Ich bleibe einfach sitzen. Merkt das einer?'] },
    { von: '10:45', ort: 'kreisel', tut: 'steigt in den Bus', sag: 'Fensterplatz. Damit ich weinen kann.' },
    WEG('11:15'),
  ] });

// ---------- Strandgäste: Liege am Meer, baden, Fisch mit Meerblick ----------
const ST = 'gaeste-strandgast';
const STRAND = figur({ id: ST, name: 'Strandgast', n: 18, versatz: 30, tags: ['gast', 'strandgast'], look: { hut: 'stroh' }, sonst: 'Schön hier.',
  ueberall: [alarm('zufahrt-strand', 'Feueralarm? Wir stehen am Meer. Das ist der sicherste Platz der Anlage.')],
  wahl: [TASCHEN,
    { text: 'Ist das Wasser warm?', sagt: k => (k.l.wetter?.schoen ? (k.l.min < 660 ? 'Morgens nicht. Morgens ist es ehrlich.' : 'Bis zu den Knien warm. Ab da ist es Meer.') : 'Bei dem Wetter ist das Wasser wärmer als die Luft. Rein gehe ich trotzdem nicht.') },
    BROT('Für die Möwen? Tun Sie das nicht. Die erzählen es weiter. Geben Sie her, ich esse es.', { laune: 2, merkeBei: { [ST]: { brot: '+1' } }, sats: 50 })],
  nah: [
    { wenn: { fahrzeug: true }, r: 6, sagt: ['Ahoi!', 'Nicht so nah an die Schwimmer!'], einmal: 'besuch' },
    { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Schatten. Sofort. Das ist ein Befehl.' },
    { r: 2.5, sagt: ['Moin.', 'Passen Sie auf, der Sand ist heiß.'], einmal: 'tag' }],
  plausch: [['Gehst du rein?', 'Geh du zuerst.'], ['War das eine Qualle?', 'Das war eine Tüte.', 'Sicher?'], { wenn: { wetter: 'regen' }, zeilen: ['Das Meer ist auch nass.', 'Aber freiwillig.'] }],
  plan: [
    WEG('05:30'),
    heim('09:15', 'wing-5000', 'geht mit Strandtasche los', 'Sonnencreme, Buch, Wasser, zweites Buch. Los.'),
    ...wetter('09:30', { ort: 'strand-palace', platz: 'liege', voll: { ort: 'strand-mitte' }, legt: { form: 'handtuch', bis: '18:00', name: 'Handtuch' }, tut: 'liegt am Strand', sag: ['Am Strand reserviert keiner um sechs. Hier kommt das Meer und räumt ab.', 'Reihe drei. Man hört das Meer und sieht die Leute. Beides beruhigt.'] },
      { ort: 'portofino.halle', platz: 'sitz', voll: { ort: 'portofino' }, tut: 'schaut dem Regen über dem Meer zu', sag: 'Regen auf dem Meer. Das Wasser merkt es gar nicht.' }),
    ...wetter('11:30', { ort: 'strand-mitte', im: 'wasser', tut: 'badet im Meer', sag: ['Herrlich! Kommen Sie rein! Es ist nur am Anfang kalt. Und in der Mitte.', 'Ich stehe hier seit zehn Minuten bis zum Bauch. Weiter gehe ich nicht.'] },
      { ort: 'portofino.halle', platz: 'sitz', voll: { ort: 'portofino' }, tut: 'spielt bei Regen Karten', sag: 'Skat zu zweit geht nicht. Wir machen es trotzdem.' }),
    ...wetter('13:00', { ort: 'portofino-terrasse', platz: 'sitz', voll: { ort: 'portofino' }, als: { hand: 'teller' }, tut: 'isst Fisch mit Meerblick', sag: ['Der Fisch kommt von da drüben. Sagt der Kellner. Er zeigt jedes Mal woandershin.', 'Mit Meerblick schmeckt sogar der Salat.'] },
      { ort: 'portofino.pergola', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst unter der Pergola, während es tropft', sag: 'Die Pergola hält dicht. Fast. Ich sitze unter dem Fast.' }),
    ...wetter('14:30', { ort: 'strand-palace', platz: 'liege', voll: { ort: 'strand-mitte' }, als: { rot: 0.5 }, tut: 'brät in der Nachmittagssonne', sag: ['Noch eine halbe Stunde. Dann bin ich durch.', 'Ich creme nach. Morgen. Bestimmt.'] },
      { ort: 'beachouse.restaurant', platz: 'sitz', tut: 'trinkt im Strandclub Tee', sag: 'Tee im Strandclub. Der DJ spielt trotzdem.' }),
    ...wetter('17:30', { ort: 'strand-beachouse', platz: 'liege', voll: { ort: 'strand-mitte' }, als: { hand: 'glas', rot: 0.6 }, tut: 'trinkt im Strandclub etwas mit Minze', sag: ['Das kostet extra. Es schmeckt auch extra. Nach Minze und Rechnung.', 'Hier liegen die, die nicht all inclusive sind. Oder es vergessen haben.'] },
      { ort: 'beachouse.restaurant', platz: 'sitz', als: { hand: 'glas' }, tut: 'wartet im Strandclub auf besseres Wetter', sag: 'Die Bar hat offen. Mehr Wetter brauche ich nicht.' }),
    { von: '19:30', ort: 'beachouse.restaurant', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst im Strandclub', sag: ['Die Preise stehen in Euro auf der Karte. Ich habe lange keine Euro mehr gesehen.', 'Hier bekommt man eine Rechnung. Richtig nostalgisch.'] },
    heim('21:30', 'wing-5000', 'schüttelt im Flur den Sand aus den Schuhen', 'Der Sand kommt mit nach Hause. Jedes Jahr. Bis Weihnachten.'),
    WEG('21:45'),
  ] });

// ---------- Nachtschwärmer: schlafen bis mittags, abends in den Strandclubs ----------
const NA = 'gaeste-nachtschwaermer';
const NACHT = figur({ id: NA, name: 'Nachtschwärmer', n: 12, versatz: 30, tags: ['gast', 'nacht'], look: { hemd: '#28282F', brille: true, hut: '' }, sonst: 'Später.',
  wahl: [
    { text: 'Mittanzen', wenn: { tut: ['steht vor dem DJ-Pult', 'tanzt, bis der Tag endet'] }, sagt: 'Komm rein. Nicht denken. Nur nicken.', tun: { aktivitaet: 'gaeste-tanzen' } },
    { text: 'Wo ist heute was los?', sagt: ['Ab neun im Tanit. Ab elf im Beachouse. Davor nirgends. Davor schlafe ich.', 'Im Nassau legt einer auf. Er spielt ein Lied. Seit drei Stunden. Es ist gut.', 'Hier drin gibt es um zehn Quiz. Das meinst du nicht, oder?'] },
    { text: 'Dosenbier?', wenn: { hat: 'dosenbier' }, sagt: 'Aus der Dose? Süß. Gib her.', kostet: { dosenbier: 1 }, wirkung: { laune: 2, merkeBei: { [NA]: { bier: '+1' } }, ...CHIP } }],
  nah: [
    { wenn: { zeit: ['05:30', '07:00'] }, r: 3, sagt: 'Du stehst auf? Wir gehen ins Bett. Schönen Tag.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, r: 3, sagt: 'Der ist bei uns richtig.', wirkung: { laune: 1 } },
    { wenn: { traegt: { tag: 'weiss' } }, r: 3, sagt: 'Ganz in Weiß. Mutig, bei der Bar.' },
    { r: 2.5, sagt: ['Hey.', 'Bist du auf der Liste?'], einmal: 'tag' }],
  plausch: [['Wie spät?', 'Früh.', 'Früh morgens oder früh abends?'], ['Kennst du den DJ?', 'Jeder kennt den DJ.', 'Wie heißt er?', 'Keine Ahnung.']],
  plan: [
    ...wetter('05:30', { ort: 'strand-mitte', als: { hand: 'glas' }, tut: 'sieht den Sonnenaufgang von der falschen Seite', sag: ['Das ist kein Morgen. Das ist die Verlängerung von gestern.', 'Die Sonne geht auf. Unhöflich.'] },
      { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'glas' }, tut: 'sitzt seit gestern an der Lobby-Bar', sag: 'Die Bar hat zu. Ich sitze aus Prinzip.' }),
    heim('06:30', 'wing-9000', 'geht schlafen, wenn andere aufstehen', 'Gute Nacht. Oder guten Morgen. Such dir was aus.'),
    WEG('06:45'),
    heim('12:30', 'wing-9000', 'kommt mittags aus dem Zimmer', 'Zu hell. Alles zu hell.'),
    { von: '12:45', ort: 'sa-prunera', platz: 'sitz', als: { hand: 'glas' }, tut: 'frühstückt Mittagessen', sag: ['Frühstück gibt es nicht mehr? Dann Paella. Und Kaffee. Gleichzeitig.', 'Sonnenbrille bleibt auf. Drinnen auch.'] },
    ...wetter('14:00', { ort: 'strand-nassau', platz: 'liege', als: { rot: 0.3 }, tut: 'liegt im teuren Strandclub', sag: ['Die Liege kostet extra. Dafür ist sie breiter. Ich liege quer.', 'Hier ist die Musik lauter als das Meer. So muss das.'] },
      { ort: 'nassau.lounge', platz: 'sitz', voll: { ort: 'nassau.restaurant' }, tut: 'liegt bei Regen auf dem Sofa im Club', sag: 'Regen ist egal. Ich bin sowieso erst abends wach.' }),
    { von: '17:30', ort: 'nassau.bar', platz: 'theke', voll: { ort: 'nassau.terrasse' }, als: { hand: 'glas' }, tut: 'bestellt Getränke, die leuchten', sag: ['Der kostet vierzehn Euro. Er leuchtet. Das ist fair.', 'Hier zahlt man. Das hält die mit den Bändchen draußen. Fast alle.'] },
    { von: '19:30', ort: 'nassau.restaurant', platz: 'sitz', voll: { ort: 'nassau.terrasse' }, als: { hand: 'teller' }, tut: 'isst Sushi', sag: ['Sushi am Strand. Der Fisch hatte es nicht weit.', 'Ich esse leicht. Die Nacht wird lang.'] },
    { von: '21:30', ort: 'nassau.bar', platz: 'theke', voll: { ort: 'nassau.lounge' }, wenn: { nicht: { tag: ['fr', 'sa'] } }, als: { hand: 'glas', bewegt: 'tanzt' }, tut: 'steht vor den Boxen', sag: ['Das Tanit macht unter der Woche um neun zu. Um NEUN. Da frühstücken andere.', 'Der Kellner fragt, ob wir noch essen. Wir haben noch nie gegessen.'] },
    { von: '21:30', ort: 'nassau-tanit.bar', platz: 'theke', voll: { ort: 'nassau-tanit.terrasse' }, als: { hand: 'glas', bewegt: 'tanzt' }, tut: 'steht vor dem DJ-Pult', sag: ['Was? … WAS? … Egal!', 'Gleich kommt der Drop. Er kommt seit zehn Minuten gleich.'] },
    { von: '23:15', ort: 'beachouse.bar', platz: 'theke', voll: { ort: 'beachouse.restaurant' }, als: { hand: 'glas', bewegt: 'tanzt' }, tut: 'tanzt, bis der Tag endet', sag: ['Die Nacht fängt gerade an. Für euch ist sie gleich vorbei.', 'Morgen? Morgen ist ab zwölf.'] },
  ] });

export const figuren = [...RENTNER, ...FAMILIEN, FRUEH, ...PAARE, ...LESER, SELFIE, SPORT, KONGRESS, anreise(AN, ['09:20', '09:40', '10:20', '11:30', '12:00'], 'wing-4000'), anreise(`${AN}-2`, ['15:20', '15:40', '16:15', '16:50', '17:20'], 'wing-8000'), ABREISE, STRAND, NACHT];

export const schlangen = { 'gaeste-checkin': { kopf: { ort: 'lobby-palace.rezeption', platz: 'theke', i: 4 }, ort: 'lobby-palace.rezeption', takt: 4, richtung: [0, 1], laenge: 10 } };

export const aktivitaeten = {
  'gaeste-taschenwache': { form: 'dauer', name: 'Auf die Sachen aufpassen', text: 'Zwei Taschen, ein aufblasbares Krokodil, vier Paar Schuhe.', haltung: 'sitzt', min: 15, sek: 6, wirkt: { erholung: 12 },
    ende: [{ wirkung: { ...CHIP, laune: 2, merkeBei: { [FA]: { wache: '+1' } }, sagt: 'Alles noch da. Zum Dank gibt es einen Chip von der Animation.' } }, { wirkung: { zufall: [{ p: 0.25, wirkung: { nass: 25, laune: -2, sagt: 'Ein fremdes Kind hat dir Eis aufs Hemd geschmiert.' } }] } }], abbruch: { laune: -2, merkeBei: { [FA]: { abgehauen: '+1' } } } },
  'gaeste-bahnen': { form: 'dauer', name: 'Bahnen schwimmen', text: 'Rechts schwimmen, links überholen.', ort: 'pool-palace', im: 'wasser', min: 20, sek: 7, wirkt: { erholung: 30, nass: 220, kater: -45, satt: -18 },
    ende: { zustand: { 'gaeste-beschwingt': 90 }, merkeBei: { [FS]: { bahnen: '+1' } }, effekt: { art: 'spritzt', gruppe: true }, tagebuch: 'Vor dem Frühstück Bahnen geschwommen. Freiwillig.' } },
  'gaeste-tanzen': { form: 'dauer', name: 'Mittanzen', text: 'Nicht denken. Nur nicken.', haltung: 'steht', min: 20, sek: 6, wirkt: { laune: 45, erholung: -20, satt: -15 }, ende: { zustand: { 'gaeste-beschwingt': 60 }, merkeBei: { [NA]: { tanz: '+1' } }, tagebuch: 'Im Strandclub getanzt. Der Drop kam nie.' } },
  'gaeste-koffer': { form: 'weg', name: 'Koffer zum Bus tragen', text: 'Bis zum Kreisel. Der Page sieht das nicht gern: Das ist sein Trinkgeld.', ziel: 'kreisel', waechter: ['page'], r: 3, sek: 150, traegt: { form: 'koffer', farbe: '#E0634C' }, tempo: 0.8,
    erwischt: { ruf: { personal: -1 }, laune: -1 }, erwischtText: 'Der Page nimmt dir den Koffer ab. Und das Trinkgeld.', geschafft: { sats: 250, laune: 4, merkeBei: { [AB]: { koffer: '+1' } }, tagebuch: 'Einen fremden Koffer zum Bus geschleppt. Er hatte nur noch drei Räder.' }, geschafftText: 'Geschafft. Es gibt Trinkgeld und einen feuchten Händedruck.', abbruch: { laune: -1 } },
};
export const zustaende = {
  'gaeste-eingecremt': { name: 'Eingecremt', art: 'gut', mal: { sonne: 0.35 }, tagebuch: 'Von einem Rentnerpaar eingecremt worden. Auch hinter den Ohren.' },
  'gaeste-beschwingt': { name: 'Beschwingt', art: 'gut', wirkt: { laune: 6 }, tempo: 1.1 },
  'gaeste-zerrung': { name: 'Zerrung', art: 'schlecht', wirkt: { erholung: -3 }, tempo: 0.75, tagebuch: 'Zerrung. Der Urlaub geht jetzt langsamer.', sprueche: { alle: ['Ich humple nicht. Ich gehe mit Bedacht.'], hildegard: ['Junge, was machst du auch Sport im Urlaub.'] } },
};
