// Ibiza-Welt, Paket „hafen“: die Yachten am Kai und an den Stegen. Fünf Schiffe, jedes mit Besitzer, Besatzung und einer Geschichte, die man vom Kai aus mitbekommt.
// Alle Namen, Personen und Geschichten sind erfunden. Die „Gran Dividendo“ am Kopf von Steg 2 ist die einzige, die man betritt (bord.js).
import { wirke, gilt } from '../kern.js';
import { H, B, FEST, HORN, STEG, YACHT, KISTE, EINGELADEN, PERSONAL, WEG, klebe, verbannt, lerne, weiss, wt, jeTag, preisOption } from './hilfe.js';

const DIV = `${YACHT}.`, NASS = { wetter: ['regen', 'flut', 'nachflut'] };
const lade = (text, tagebuch) => ({ einmal: H('einladung'), ruf: { hafen: 2 }, sammle: klebe('einladung'), tagebuch, sagt: text });
const EIN = 'Kuhnert an der Gangway bekommt ein Zeichen. Heute Abend seid ihr Gäste der Gran Dividendo.';

// ---------- Gran Dividendo (Steg 2, Kopf): Besitzer, Kapitänin, Matrose, Köchin, Wache ----------
const quast = {
  id: H('quast'), name: 'Bodo von Quast', zeigName: true, tags: ['hafen-crew', 'hafen-besitzer'], look: { hemd: '#FFFFFF', hose: '#1F3A5F', kurz: false, hut: 'kappe', haar: '#D8D8D8', brille: true },
  tag: [WEG, { von: '19:00', ort: 'stadt.kai-west', platz: 'sitz', tut: 'betrachtet sein Schiff' }, { von: '20:30', ort: `${DIV}achterdeck`, platz: 'sitz', tut: 'empfängt' },
    { von: '21:00', ort: `${DIV}sonnendeck`, platz: 'theke', wenn: { ereignis: FEST }, tut: 'feiert' }, { von: '21:00', ort: `${DIV}salon`, platz: 'sitz', tut: 'sitzt im Salon' },
    { von: '00:30', ort: `${DIV}kabine`, platz: 'bett', haltung: 'liegt', tut: 'schläft' }],
  nah: [{ wenn: { tut: 'betrachtet sein Schiff' }, r: 4, sagt: ['Zweiundvierzig Meter. Mit Beiboot dreiundvierzig.', 'Die am Ostkai ist nicht länger. Die liegt nur schräg.'], einmal: 'tag' },
    { wenn: { bei: `${DIV}sonnendeck`, ...EINGELADEN }, r: 3, sagt: 'Da sind Sie ja! Greifen Sie zu. Es ist alles abgesetzt.', einmal: 'tag' }],
  plausch: [['Die größte im Hafen.', 'Sagen Sie, Chef. Sagen Sie.'], ['Was kostet der Liegeplatz?', 'Fragen Sie nicht. Ich frage auch nicht.']],
  rede: [
    { wenn: { tut: 'schläft' }, sagt: 'Er schläft mit Kapitänsmütze. Auf dem Nachttisch liegt eine Uhr, die mehr wiegt als der Wecker.', wahl: [{ text: 'Leise weiter' }] },
    { wenn: { tut: 'betrachtet sein Schiff' }, sagt: k => (gilt(EINGELADEN, k) ? 'Bis nachher an Bord. Ab neun wird es laut.' : 'Er steht am Kai und sieht sein Schiff an wie andere Leute einen Kontoauszug. „Schön, nicht? Die größte im Hafen.“'), wahl: [
      { text: 'Guten Abend. Ein herrliches Schiff.', wenn: EINGELADEN.nicht, chance: { basis: 0.3, traegt: { schick: 0.35 }, ruf: { hafen: 0.03 }, zustand: { betrunken: -0.25, nass: -0.2 } },
        gut: { sagt: `Endlich jemand mit Augen. Kommen Sie heute Abend. ${EIN}`, wirkung: lade('', 'Von Bodo von Quast auf seine Yacht eingeladen. Es hat genügt, das Schiff zu loben.') },
        schlecht: { sagt: 'Ja. … Kennen wir uns? Nein. Er sieht wieder aufs Schiff. Mit langer Hose und Hemd hätte er vielleicht länger hingesehen.', wirkung: { laune: -1 } } },
      { text: 'Christian: Was wirft so ein Schiff ab? In Sats.', wenn: [EINGELADEN.nicht, { team: 'christian' }], dauert: 15,
        sagt: `Abwerfen? Junger Mann, es frisst. Vier Millionen Sats am Tag, nur im Hafen. Er strahlt. Sie verstehen das. Sie kommen heute Abend. ${EIN}`, wirkung: [{ wirkung: lade('', 'Christian hat einen Yachtbesitzer nach der Rendite gefragt. Sie ist negativ. Er war begeistert.') }, { wirkung: { laune: 2 } }] },
      { text: 'Viktor: Ihre Flagge hängt verkehrt herum.', wenn: [EINGELADEN.nicht, { team: 'viktor' }],
        sagt: `Verkehrt … Kuhnert! Die Flagge! Seit Mai! Er wird blass, dann rot. Sie kennen sich aus. Solche Leute brauche ich an Bord. ${EIN}`, wirkung: lade('', 'Viktor kannte das Flaggenrecht. Dafür gab es eine Einladung auf die Yacht.') },
      { text: 'Hildegard: Sie sehen dünn aus. Essen Sie genug?', wenn: [EINGELADEN.nicht, { team: 'hildegard' }],
        sagt: `Das hat mich seit 1987 keiner gefragt. Er schluckt. Kommen Sie heute Abend. Es gibt Buffet. Sie dürfen nachsehen, ob ich esse. ${EIN}`, wirkung: lade('', 'Hildegard hat einen Yachtbesitzer gefragt, ob er genug isst. Jetzt sind wir eingeladen.') },
      { text: 'Micha: Ihr Radar dreht sich falsch herum.', wenn: [EINGELADEN.nicht, { team: 'micha' }],
        sagt: `Falsch … das dreht sich seit drei Jahren so! Können Sie das? Sie können das. Kommen Sie an Bord, wann Sie wollen. ${EIN}`, wirkung: [{ wirkung: lade('', 'Micha traut dem Radar der Gran Dividendo nicht. Der Besitzer jetzt auch nicht mehr.') }, { wirkung: { zustand: { [H('geduldet')]: 240 } } }] },
      { text: 'Ramona: Auf der Tafel steht Ihre Liegegebühr. Sie zahlen vierzig zu viel.', wenn: [EINGELADEN.nicht, { team: 'ramona' }],
        sagt: `Vierzig. Am Tag. Seit Mai. Er rechnet mit den Lippen. Sie kommen heute Abend und rechnen mir den Rest nach. ${EIN}`, wirkung: lade('', 'Ramona hat die Liegegebühr nachgerechnet. Der Hafen schuldet einem Millionär Geld.') },
      { text: 'Weitergehen' }] },
    { sagt: k => (gilt(EINGELADEN, k) ? ['Trinken Sie! Es ist bezahlt. Von mir. Also von der Firma. Also von niemandem.', 'Haben Sie den Whirlpool gesehen? Der ist geheizt. Im August.'] : 'Kennen wir uns? … Kuhnert?'), wahl: [
      { text: 'Womit haben Sie Ihr Geld gemacht?', wenn: EINGELADEN, sagt: 'Schraubkappen. Für Tuben. Jede Tube auf der Welt geht einmal zu. Er sagt es wie ein Gedicht.', wirkung: { merke: { kappen: 1 }, laune: 1 } },
      { text: 'Schönes Fest.', wenn: EINGELADEN, sagt: 'Das größte im Hafen.' }, { text: 'Wir wollten gerade gehen.' }] }],
};
const kapitaenin = {
  id: H('kapitaenin'), name: 'Kapitänin Brodersen', zeigName: true, tags: ['hafen-crew'], look: { hemd: '#FFFFFF', hose: '#1F3A5F', kurz: false, hut: 'kappe', haar: '#8A5D36' },
  tag: [{ von: '05:30', ort: `${DIV}bruecke`, platz: 'personal', was: 'kapitaen', tut: 'wacht auf der Brücke' }, { von: '13:00', ort: `${DIV}bruecke`, platz: 'personal', was: 'kapitaen', wenn: { ereignis: HORN }, tut: 'rennt zur Brücke' },
    { von: '13:00', ort: 'stadt.kai-west', platz: 'sitz', als: { hand: 'zeitung' }, tut: 'macht Mittag' }, { von: '14:00', ort: `${DIV}bruecke`, platz: 'personal', was: 'kapitaen', tut: 'wacht auf der Brücke' },
    { von: '22:00', ort: `${DIV}achterdeck`, platz: 'sitz', tut: 'sieht dem Fest zu' }, { von: '00:20', weg: true }],
  nah: [{ wenn: { tut: 'wacht auf der Brücke' }, r: 3, sagt: ['Finger vom roten Knopf.', 'Wir fahren nie. Aber wir könnten.'], einmal: 'besuch' }],
  rede: [
    { wenn: { tut: 'macht Mittag' }, sagt: 'Eine Stunde Mittag, jeden Tag um eins. In der Zeit ist die Brücke leer. Das sage ich Ihnen nicht, das sehen Sie selbst.', wahl: [
      { text: 'Fahren Sie eigentlich mal raus?', sagt: 'Zweimal im Jahr. Zum Tanken. Der Chef wird seekrank, sobald die Leinen los sind.', wirkung: { merke: { see: 1 }, ...lerne('bruecke') } }, { text: 'Guten Appetit.' }] },
    { sagt: 'Brodersen. Ich habe ein Patent für alle Meere und fahre einen Liegeplatz.', wahl: [
      { text: 'Was macht der rote Knopf?', sagt: 'Das Horn. Hundertachtzehn Dezibel. Der Chef hat es einmal gedrückt, bei der Taufe. Seitdem ist der Hund vom Hafenmeister taub.' }, { text: 'Gute Wache.' }] }],
};
const matrose = {
  id: H('matrose'), name: 'Yannick', zeigName: true, tags: ['hafen-crew'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', haar: '#E8C36A' },
  tag: [WEG, { von: '07:00', ort: `${DIV}achterdeck`, platz: 'personal', was: 'matrose', als: { hand: 'besen' }, tut: 'schrubbt das Deck' }, { von: '10:00', ort: STEG, platz: 'treff', als: { hand: 'eimer' }, tut: 'poliert die Reling' },
    { von: '12:00', ort: `${DIV}sonnendeck`, platz: 'becken', als: { hand: 'eimer' }, tut: 'putzt den Whirlpool' }, { von: '15:00', ort: 'stadt.kai-west', platz: 'aussicht', tut: 'macht Pause' },
    { von: '17:00', ort: `${DIV}achterdeck`, platz: 'personal', was: 'matrose', als: { hand: 'besen' }, tut: 'schrubbt das Deck' }, { von: '21:00', ort: `${DIV}sonnendeck`, platz: 'personal', was: 'bar', als: { hand: 'tablett' }, wenn: { ereignis: FEST }, tut: 'schenkt aus' },
    { von: '21:00', ort: `${DIV}achterdeck`, platz: 'personal', was: 'matrose', als: { hand: 'besen' }, tut: 'schrubbt das Deck' }, { von: '00:20', weg: true }],
  nah: [{ wenn: { tut: 'poliert die Reling' }, r: 3, sagt: ['Nicht anfassen. Ich war gerade fertig.', 'Dieselbe Stange wie gestern. Sie war sauber.'], einmal: 'tag' }],
  plausch: [['Gestern hat einer das Deck betreten.', 'Mit Schuhen?', 'Mit Schuhen.']],
  rede: [
    { wenn: { tut: 'macht Pause' }, sagt: 'Halbe Stunde Pause. Ich schaue mir Schiffe an, die fahren. Er zeigt auf die Fähre.', wahl: [
      { text: 'Dosenbier?', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Mit einem Dosenbier wäre er gesprächiger.', kostet: { dosenbier: 1 }, sagt: 'Danke. … Wollt ihr was wissen? Kuhnert isst um halb zwei in der Kombüse, eine halbe Stunde. Dann steht keiner an der Gangway. Und nachts um drei schläft er im Stehen.', wirkung: { merke: { bier: '+1' }, ruf: { hafen: 2 }, ...lerne('wache') } },
      { text: 'Schönen Feierabend.' }] },
    { sagt: ['Ich putze ein Schiff, das nie nass wird.', 'Teak. Vierhundert Quadratmeter. Jeden Tag.'], wahl: [{ text: 'Sieht gut aus.', sagt: 'Sagen Sie es dem Chef. Er sieht nur, was fehlt.' }] }],
};
const koechin = {
  id: H('koechin'), name: 'Paquita', zeigName: true, tags: ['hafen-crew'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, haar: '#28282F' },
  tag: [WEG, { von: '06:40', ort: 'stadt.fischerkai', platz: 'treff', als: { hand: 'tuete' }, tut: 'kauft Fisch' }, { von: '08:00', ort: `${DIV}kombuese`, platz: 'personal', was: 'koch', tut: 'kocht' },
    { von: '10:00', ort: 'stadt.mercat-vell', als: { hand: 'tuete' }, tut: 'kauft Gemüse' }, { von: '11:30', ort: `${DIV}kombuese`, platz: 'personal', was: 'koch', tut: 'kocht' },
    { von: '16:00', ort: STEG, platz: 'treff', als: { hand: 'klemmbrett' }, tut: 'wartet auf die Lieferung' }, { von: '17:00', ort: `${DIV}kombuese`, platz: 'personal', was: 'koch', tut: 'kocht' }, { von: '23:30', weg: true }],
  nah: [{ wenn: { tut: 'wartet auf die Lieferung' }, r: 4, sagt: ['Seid ihr die mit dem Eis? Nein. Schade.', 'Der Lieferant kommt um vier. Es ist zehn nach.'], einmal: 'tag' }],
  rede: [
    { wenn: [{ bei: `${DIV}kombuese` }, { hat: KISTE }], sagt: 'Da ist sie ja. Stellt sie zu den anderen. Nichts anfassen, nichts probieren. Na gut, probieren.', wahl: [
      { text: 'Die Kiste abstellen', kostet: { [KISTE]: 1 }, sagt: 'Zweihundert für den Weg. Bleibt ruhig einen Moment, ihr gehört jetzt zur Lieferung. Kuhnert zählt nicht nach, wer wieder geht.', wirkung: { sats: 200, satt: 10, zustand: { [H('geduldet')]: 45 }, merke: { kiste: '+1' }, ruf: { hafen: 2 }, sammle: klebe('lieferant'), tagebuch: 'Als Lieferanten auf die Yacht gekommen. Mit einer Kiste in der Hand fragt keiner.' } }] },
    { wenn: { eins: [{ tut: 'kauft Fisch' }, { tut: 'wartet auf die Lieferung' }] }, sagt: k => (gilt({ tut: 'kauft Fisch' }, k) ? 'Ich nehme das Beste, bevor die Lokale kommen. Dann muss es nur noch aufs Schiff. Zu Fuß. Mit meinem Rücken.' : 'Der Lieferant ist wieder nicht da. Im Lager am Fischerkai steht die Kiste. Wer sie holt, den küsse ich nicht, aber ich zahle.'), wahl: [
      { text: 'Wir tragen die Kiste.', wenn: { nicht: { hat: KISTE } }, zeige: 'immer', sperre: 'Ihr tragt schon eine.', sagt: 'Gran Dividendo, Steg zwei, ganz vorn. In die Kombüse. Sagt Kuhnert, ihr kommt von Paquita.', wirkung: { gib: { [KISTE]: 1 }, trage: KISTE, merke: { traeger: '+1' } } },
      { text: 'Was gibt es heute an Bord?', sagt: k => `${jeTag(['Langusten', 'Dorade in Salz', 'Tintenfisch', 'Zackenbarsch', 'Rotbarben', 'Thunfisch, roh', 'Fischeintopf'], k)}. Und für den Chef ein Schnitzel. Er isst keinen Fisch. Er wohnt auf einem Schiff.` },
      { text: 'Viel Erfolg.' }] },
    { sagt: ['Raus aus meiner Küche. Außer ihr tragt etwas.', 'Hier drin ist es enger als in seinem Schuhschrank.'], wahl: [{ text: 'Schon weg.' }] }],
};
const steward = {
  id: H('steward'), name: 'Steward Ignacio', zeigName: true, tags: ['hafen-crew'], look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, haar: '#28282F', hand: 'tablett' },
  tag: [WEG, { von: '08:00', ort: `${DIV}salon`, platz: 'personal', was: 'steward', tut: 'bewacht den Salon' }, { von: '13:00', weg: true }, { von: '14:00', ort: `${DIV}salon`, platz: 'personal', was: 'steward', tut: 'bewacht den Salon' },
    { von: '22:00', ort: `${DIV}sonnendeck`, platz: 'theke', wenn: { ereignis: FEST }, tut: 'bringt Nachschub nach oben' }, { von: '22:00', ort: `${DIV}salon`, platz: 'personal', was: 'steward', tut: 'bewacht den Salon' },
    { von: '22:30', ort: `${DIV}salon`, platz: 'personal', was: 'steward', tut: 'bewacht den Salon' }, { von: '00:20', weg: true }],
  nah: [{ wenn: { tut: 'bewacht den Salon' }, r: 3, sagt: ['Die Tür rechts ist privat.', 'Gläser bitte nicht auf den Flügel.'], einmal: 'besuch' }],
  rede: [{ sagt: 'Ignacio. Ich stehe hier und sehe die Tür zur Kabine. Mittags bin ich eine Stunde an Land, und um zehn trage ich Eis nach oben. Sonst sehe ich die Tür.', wahl: [
    { text: 'Was ist hinter der Tür?', sagt: 'Vierzehn Mützen und ein Tresor. Ich habe nichts gesagt.', wirkung: { merke: { tuer: 1 } } }, { text: 'Danke.' }] }],
};
const wache = {
  id: H('wache'), name: 'Kuhnert', zeigName: true, nachts: true, tags: ['hafen-gangway'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, brille: true, haar: '#3A3A3A' },
  tag: [{ von: '05:30', ort: STEG, platz: 'tuer', tut: 'bewacht die Gangway' }, { von: '13:30', ort: `${DIV}kombuese`, tut: 'isst' }, { von: '14:00', ort: STEG, platz: 'tuer', tut: 'bewacht die Gangway' },
    { von: '03:00', ort: STEG, platz: 'tuer', tut: 'schläft im Stehen' }],
  nah: [{ wenn: [{ tut: 'bewacht die Gangway' }, k => verbannt(k)], r: 5, sagt: 'Ihr schon wieder. Hausverbot. Ich habe ein Foto.', einmal: 'besuch' },
    { wenn: [{ tut: 'bewacht die Gangway' }, { hat: KISTE }], r: 4, sagt: 'Lieferung? Kombüse, links. Füße abtreten.', einmal: 'besuch' },
    { wenn: { tut: 'bewacht die Gangway' }, r: 3, sagt: ['Privat.', 'Weitergehen. Hier gibt es nichts zu sehen. Außer dem Schiff.'], einmal: 'besuch' }],
  rede: [
    { wenn: { tut: 'schläft im Stehen' }, sagt: 'Er steht. Er atmet sehr gleichmäßig. Die Sonnenbrille hat er auf.', wahl: [{ text: 'Auf Zehenspitzen weiter' }] },
    { wenn: k => verbannt(k), sagt: 'Hausverbot heißt Hausverbot. Übermorgen dürft ihr wieder fragen. Fragen.', wahl: [
      { text: 'Fünfhundert Sats für ein schlechtes Gedächtnis', kostet: { sats: 500 }, pleite: 'So viel habt ihr nicht.', sagt: 'Welches Foto? Er zerreißt etwas. Es war eine Speisekarte.', wirkung: { flagWeg: H('hausverbot'), merke: { geschmiert: '+1' } } }, { text: 'Schon gut.' }] },
    { sagt: k => (gilt(EINGELADEN, k) ? 'Stehen auf der Liste. Schuhe aus an Deck.' : gilt(PERSONAL, k) ? 'Personal und Lieferung: links zur Kombüse.' : 'Privat. Einladung vom Chef, Lieferung für die Köchin oder Dienstkleidung. Alles andere schwimmt.'), wahl: [
      { text: 'Wie kommt man auf die Liste?', sagt: 'Der Chef steht ab sieben am Westkai und sieht sein Schiff an. Wer das Schiff lobt und ordentlich angezogen ist, hat Chancen. Ich habe nichts gesagt.', wirkung: { kennt: 'stadt.kai-west' } },
      { text: 'Wir sind die Band.', wenn: [{ ereignis: FEST }, EINGELADEN.nicht], chance: { basis: 0.25, kunst: 'bluff' }, gut: { sagt: 'Die Band. Zu … wie vielen seid ihr? Egal. Rein. Der DJ freut sich bestimmt.', wirkung: { zustand: { [H('geduldet')]: 60 } } }, schlecht: { sagt: 'Die Band ist ein Mann mit einem Laptop. Er ist schon drin.', wirkung: { ruf: { hafen: -1 } } } },
      { text: 'Schönen Tag noch.' }] }],
};

// ---------- Die anderen vier: eine Geschichte je Schiff, vom Kai aus ----------
const gisela = {
  id: H('gisela-crew'), name: 'Besatzung der „Tante Gisela“', n: 3, zusammen: true, tags: ['hafen-yachtleute'], look: { hemd: '#F2C94C', hose: '#FFFFFF', hand: 'besen' },
  tag: [WEG, { von: '07:00', ort: 'stadt.kai-ost', platz: 'liegeplatz', was: 62, tut: 'putzt für Tante Gisela' }, { von: '13:00', ort: 'stadt.kai-ost', platz: 'sitz', als: { hand: 'broetchen' }, tut: 'macht Mittag' },
    { von: '14:00', ort: 'stadt.kai-ost', platz: 'liegeplatz', was: 62, tut: 'putzt für Tante Gisela' }, { von: '19:00', ort: 'stadt.kai-ost', platz: 'liegeplatz', was: 62, als: { hand: 'blumen' }, tut: 'wartet mit Blumen' }, { von: '20:30', weg: true }],
  nah: [{ wenn: [{ team: 'hildegard' }, { einmal: H('gisela-gruss') }], r: 5, kommt: true, sagt: 'Tante Gisela! Sie ist es! Sechs Jahre!', einmal: 'tag' },
    { wenn: { tut: 'wartet mit Blumen' }, r: 4, sagt: ['Falls sie heute kommt.', 'Jeden Abend um sieben. Seit sechs Jahren.'], einmal: 'tag' }],
  plausch: [['Kommt sie heute?', 'Das Geld ist gekommen.', 'Dann kommt sie auch.'], ['Hast du sie je gesehen?', 'Mein Vorgänger kannte einen, der sie gesehen hat.']],
  rede: [
    { wenn: [{ team: 'hildegard' }, { einmal: H('gisela') }], sagt: 'Drei Mann stehen stramm. Der Älteste hält Hildegard Blumen hin. „Tante Gisela. Zweiundsechzig Meter, alles geputzt. Jeden Tag. Sechs Jahre.“', wahl: [
      { text: 'Hildegard: Natürlich bin ich Gisela. Wo ist mein Tee?', sagt: 'Tee, Gebäck und ein Stuhl mit Kissen, mitten auf dem Kai. „Sie sehen genau aus wie auf dem Ölbild.“ Hildegard sagt, das Messing könnte glänzender sein. Sie weinen vor Glück.',
        wirkung: { einmal: [H('gisela'), H('gisela-gruss')], satt: 18, laune: 10, erholung: 6, ruf: { hafen: 3 }, merke: { gisela: '+1' }, sammle: klebe('gisela'), tagebuch: 'Die Besatzung der „Tante Gisela“ hält Hildegard für die Besitzerin. Hildegard hat das Messing bemängelt.', dauert: 20 } },
      { text: 'Hildegard: Ich bin nicht Gisela. Aber ihr putzt ordentlich.', sagt: 'Sie nicken. Sie glauben ihr kein Wort. „Wie Sie wünschen, Tante Gisela.“ Einer steckt ihr Kekse zu.', wirkung: { einmal: [H('gisela'), H('gisela-gruss')], satt: 6, laune: 4, merke: { gisela: '+1' }, sammle: klebe('gisela') } }] },
    { sagt: k => (k.s.merk[H('gisela-crew')]?.gisela ? 'Grüßen Sie die Tante. Wir putzen weiter.' : 'Die Besitzerin hat keiner je gesehen. Das Geld kommt am Ersten. Also putzen wir. Falls sie kommt.'), wahl: [
      { text: 'Und wenn sie nie kommt?', sagt: 'Dann war es das sauberste Schiff, auf dem nie jemand war.', wirkung: { sammle: klebe('gisela-frage'), ...lerne('gisela') } }, { text: 'Weiter so.' }] }],
};
const remedios = {
  id: H('remedios'), name: 'Doña Remedios', zeigName: true, tags: ['hafen-yachtleute', 'hafen-besitzer'], look: { hemd: '#9B51E0', hose: '#28282F', kurz: false, haar: '#FFFFFF', brille: true, hand: 'brief' },
  tag: [WEG, { von: '10:00', ort: 'stadt.kai-ost', platz: 'sitz', wenn: { nicht: NASS }, tut: 'spielt Karten' }, { von: '10:00', weg: true }, { von: '14:00', weg: true }, { von: '17:00', ort: 'stadt.kai-ost', platz: 'sitz', wenn: { nicht: NASS }, tut: 'spielt Karten' }, { von: '17:00', weg: true }, { von: '22:00', weg: true }],
  nah: [{ r: 3, sagt: ['Setzt euch. Ich nehme auch euer Geld.', 'Sin Prisa. Ohne Eile. So heißt das Schiff, so spiele ich.'], einmal: 'tag' }],
  plausch: [['Ich erhöhe.', 'Um meine Heuer?', 'Um deine Heuer.'], ['Noch eine Runde.', 'Ich habe nichts mehr.', 'Du hast nächsten Monat.']],
  rede: [{ sagt: k => `Die „Sin Prisa“ gehört mir. Die Mannschaft auch, seit ich mit ihr Karten spiele. Ich zahle am Ersten die Heuer und gewinne sie bis zum Zehnten zurück.${k.s.merk[H('remedios')]?.verloren >= 2 ? ' Ihr kommt wieder. Das mag ich.' : ''}`, wahl: [
    ...preisOption({ text: 'Eine Runde mitspielen', pleite: 'Ohne Einsatz keine Karten.', dauert: 12, chance: { basis: 0.3, kunst: 'bluff' },
      gut: { sagt: 'Sie legt die Karten hin und zählt nach. Zweimal. „Anfängerglück. Morgen wieder.“', wirkung: { sats: 900, merke: { gewonnen: '+1' }, laune: 6, sammle: klebe('sinprisa') } },
      schlecht: { sagt: 'Sie hatte vier Asse. Sie hat immer vier Asse. „Danke, Kinder.“', wirkung: { merke: { verloren: '+1' }, laune: -2, sammle: klebe('sinprisa') } } }, 300, 450),
    { text: 'Viktor: Darf ich mich dazusetzen?', wenn: { team: 'viktor' }, dauert: 20, sagt: 'Sie hat einen zweiten Klappstuhl. Viktor sitzt. Er spielt nicht, er zählt mit. Nach zwanzig Minuten weiß er, wie sie es macht, und sagt nichts.', wirkung: { erholung: 10, laune: 4, merke: { viktor: 1 }, ...lerne('karten') } },
    { text: 'Christian: Das ist ein geschlossener Kreislauf.', wenn: { team: 'christian' }, sagt: 'Heuer raus, Heuer rein, Rendite null, Risiko null. „Der Junge versteht es“, sagt sie. „Der Kapitän nach elf Jahren nicht.“', wirkung: { laune: 3, ruf: { hafen: 1 } } },
    { text: 'Lieber nicht.' }] }],
};
const kartenspieler = { id: H('kartenspieler'), name: 'Kapitän der „Sin Prisa“', look: { hemd: '#FFFFFF', hut: 'kappe', hand: 'brief' }, tags: ['hafen-yachtleute'],
  tag: [WEG, { von: '10:00', mit: H('remedios') }, { von: '14:00', weg: true }, { von: '17:00', mit: H('remedios') }, { von: '22:00', weg: true }],
  rede: [{ sagt: 'Elf Jahre. Ich habe ihr im Ganzen vierhundert Sats abgenommen. Die hat sie mir geliehen.', wahl: [{ text: 'Viel Glück.' }] }] };
const NAMEN = { mo: 'Aktenzeichen', di: 'Vergleich', mi: 'Nichtwissen', do: 'Einrede', fr: 'Verjährung', sa: 'Aktenzeichen II', so: 'Ruhetag' };
export const heckname = k => NAMEN[wt(k)];
const pinsel = {
  id: H('pinsel'), name: 'Matrose mit Pinsel', tags: ['hafen-yachtleute'], look: { hemd: '#3F8EF5', hose: '#FFFFFF', hand: 'eimer', handFarbe: '#FFFFFF' },
  tag: [WEG, { von: '06:30', ort: 'stadt.kai-ost', platz: 'liegeplatz', was: 38, tut: 'malt den Namen neu' }, { von: '09:00', ort: 'stadt.kai-ost', platz: 'sitz', tut: 'lässt trocknen' }, { von: '12:00', weg: true }],
  nah: [{ wenn: { tut: 'malt den Namen neu' }, r: 3, sagt: 'Vorsicht, frisch. Wie jeden Morgen.', einmal: 'tag' }],
  rede: [{ sagt: k => `Heute heißt sie „${heckname(k)}“. Gestern anders. Der Doktor sagt, ein Schiff, das jeden Tag anders heißt, kann man nicht pfänden. Ich male, ich frage nicht.`, wahl: [
    { text: 'Wie viele Schichten sind das?', sagt: 'Der Name ist inzwischen zwei Zentimeter dick. Das Heck liegt tiefer als der Bug.', wirkung: { sammle: klebe('aktenzeichen'), ...lerne('aktenzeichen') } }, { text: 'Schöne Schrift.' }] }],
};
const doktor = {
  id: H('doktor'), name: 'Dr. Eschenbach', zeigName: true, tags: ['hafen-yachtleute', 'hafen-besitzer'], look: { hemd: '#E8E0D0', hose: '#8A6A45', kurz: false, hut: 'stroh', brille: true, hand: 'zeitung' },
  tag: [WEG, { von: '18:00', ort: 'stadt.kai-ost', platz: 'sitz', tut: 'liest Urteile' }, { von: '21:00', weg: true }],
  nah: [{ wenn: { team: 'viktor' }, r: 4, sagt: 'Sie sehen aus wie ein Mann, der Paragrafen kennt.', einmal: 'tag' }],
  rede: [{ sagt: 'Eschenbach, Rechtsanwalt im Ruhestand. Das Schiff gehört einer Stiftung, die Stiftung einem Briefkasten, der Briefkasten meiner Frau. Meine Frau weiß von nichts. So ist es am saubersten.', wahl: [
    { text: 'Viktor: Der Name am Heck muss im Register stehen. Jeden Tag.', wenn: [{ team: 'viktor' }, { einmal: H('doktor') }], sagt: 'Er lässt die Zeitung sinken. „Paragraf?“ Viktor nennt ihn. Mit Absatz. Lange Pause. „Kognak?“ Sie reden eine Stunde über Fristen. Es ist Viktors schönster Abend auf der Insel.',
      wirkung: { einmal: H('doktor'), dauert: 60, pegel: 18, laune: 14, erholung: 8, ruf: { hafen: 4 }, merke: { viktor: '+1' }, sammle: klebe('doktor'), tagebuch: 'Viktor hat am Kai einen Anwalt gefunden, der über Fristen reden wollte. Sie haben sich gesiezt und es genossen.' } },
    { text: 'Warum heißt das Schiff jeden Tag anders?', sagt: 'Tut es das? Ich sehe es nie von hinten.' }, { text: 'Einen schönen Abend.' }] }],
};
const pumpe = k => !!k.s.flags[H('pumpe')];
const koslowski = {
  id: H('koslowski'), name: 'Rita Koslowski', zeigName: true, tags: ['hafen-yachtleute', 'hafen-besitzer'], look: { hemd: '#E0634C', hose: '#3F8EF5', haar: '#C9A24A', hand: 'eimer' },
  tag: [WEG, { von: '08:00', ort: 'stadt.kai-west', platz: 'liegeplatz', was: 18, tut: 'schrubbt selbst' }, { von: '11:00', ort: 'stadt.kai-west', platz: 'liegeplatz', was: 18, als: { hand: 'glas' }, tut: 'trinkt Kaffee' },
    { von: '15:00', ort: 'stadt.kai-west', platz: 'sitz', als: { hand: 'buch' }, tut: 'löst Kreuzworträtsel' }, { von: '18:30', ort: 'stadt.kai-west', platz: 'liegeplatz', was: 18, als: { hand: 'glas' }, tut: 'trinkt Kaffee' }, { von: '22:00', weg: true }],
  nah: [{ wenn: { tut: 'trinkt Kaffee' }, r: 4, sagt: ['Kaffee? Ist Filter. Kostet nichts.', 'Achtzehn Meter! Zwischen denen sieht sie aus wie ein Beiboot.'], einmal: 'tag' }],
  plausch: [['Heinz, die Pumpe.', 'Ich weiß.', 'Seit Pfingsten.', 'Ich weiß.']],
  rede: [{ sagt: k => (pumpe(k) ? 'Die Pumpe läuft! Heinz sitzt davor und hört zu. Kaffee? Und wenn ihr mal ans Wasser wollt: Heinz rudert.' : 'Die „Feierabend“. Achtzehn Meter, abbezahlt, wir putzen selbst. Nur die Lenzpumpe will nicht. Heinz sagt, er macht das. Seit Pfingsten.'), wahl: [
    { text: 'Einen Kaffee, gern.', wenn: { einmal: H('kaffee') }, zeige: 'immer', sperre: 'Die Kanne ist leer. Morgen wieder.', dauert: 10, sagt: 'Filterkaffee aus der Thermoskanne, auf dem Kai, zwischen vierzig Millionen fremdem Geld. Das Einzige im ganzen Hafen, das nichts kostet.', wirkung: { einmal: H('kaffee'), kater: -15, erholung: 5, laune: 4, merke: { kaffee: '+1' }, sammle: klebe('feierabend') } },
    { text: 'Micha: Zeigen Sie mal die Pumpe.', wenn: [{ team: 'micha' }, k => !pumpe(k)], dauert: 25, chance: { basis: 0.6, kunst: 'technik' },
      gut: { sagt: 'Micha traut der Pumpe nicht, der Sicherung nicht und Heinz nicht. Es war die Sicherung. Rita umarmt ihn. Heinz gibt ihm die Hand und sagt, er hätte das auch gemacht.', wirkung: { flag: H('pumpe'), ruf: { hafen: 5 }, laune: 8, sats: 300, sammle: klebe('pumpe'), tagebuch: 'Micha hat auf der „Feierabend“ die Lenzpumpe repariert. Heinz rudert uns seitdem, wohin wir wollen.' } },
      schlecht: { sagt: 'Micha hat jetzt drei Teile in der Hand, die vorher eins waren. „Die ist älter als die PS3.“ Er kommt wieder, sagt er.', wirkung: { laune: -1 } } },
    { text: 'Heinz, rudern Sie uns zur Gran Dividendo? Von hinten.', wenn: [k => pumpe(k), { zeit: ['19:30', '00:30'] }], zeige: 'immer', sperre: 'Heinz rudert nur für Freunde, und nur, wenn es dämmert: ab halb acht. Die Pumpe wäre ein Anfang.', dauert: 15,
      sagt: 'Heinz rudert ohne ein Wort um den Stegkopf. Am Heck der Gran Dividendo hängt die Badeleiter im Wasser. „Ich habe nichts gesehen“, sagt er. „Ich sehe abends schlecht.“',
      wirkung: { zustand: { [H('geduldet')]: 25 }, sammle: klebe('heck'), tagebuch: 'Im Ruderboot der Koslowskis ans Heck der großen Yacht. Die Badeleiter war unten.', versetze: { karte: YACHT, at: [2, 31], fest: true } } },
    { text: 'Tschüss, Frau Koslowski.' }] }],
};
const heinz = { id: H('heinz'), name: 'Heinz Koslowski', look: { hemd: '#FFFFFF', hose: '#8A6A45', hut: 'kappe', hand: 'zeitung' }, tags: ['hafen-yachtleute'],
  tag: [WEG, { von: '08:00', mit: H('koslowski') }, { von: '22:00', weg: true }],
  rede: [{ sagt: k => (pumpe(k) ? 'Läuft. Hätte ich auch gemacht.' : 'Die Pumpe. Ich weiß. Ich mache das.'), wahl: [{ text: 'Sicher.' }] }] };

// ---------- Das Fest (21:00 bis 00:20): Gäste stehen an der Gangway an, drinnen wird getanzt. Besatzung und Gäste gehen um 00:20, also vor der Sperrstunde:
// Der Rahmen zählt, wer um 00:30 einfach verschwindet (test/ibiza-welt/nacht.test.mjs) ----------
const gaeste = {
  id: H('gast'), name: 'Gast der Gran Dividendo', n: 10, versatz: 6, tags: ['hafen-gast'], look: { kurz: false },
  tag: [WEG, { von: '20:40', schlange: H('gangway'), tut: 'steht auf der Liste' }, { von: '21:00', ort: `${DIV}sonnendeck`, teil: 0.6, als: { bewegt: 'tanzt', hand: 'glas' }, tut: 'tanzt' }, { von: '21:00', ort: `${DIV}salon`, platz: 'sitz', als: { hand: 'glas' }, tut: 'steht am Buffet' }, { von: '00:20', weg: true }],
  nah: [{ wenn: [{ bei: YACHT }, { traegt: { tag: 'kittel' } }], r: 3, sagt: 'Noch einen Champagner, bitte. Und die Schuhe da weg.', einmal: 'besuch' },
    { wenn: { bei: YACHT }, r: 3, sagt: ['Und Sie? Auch Tuben?', 'Wir kennen Bodo vom Segeln. Er segelt nicht.', 'Das Buffet ist umsonst. Das macht mich misstrauisch.'], einmal: 'besuch' }],
  plausch: [['Wie lang ist sie nun?', 'Zweiundvierzig. Mit Beiboot.', 'Die am Ostkai hat zweiundsechzig.', 'Pst.'], ['Fährt sie auch?', 'Nach dem Tanken wieder zurück.']],
  rede: [
    { wenn: { tut: 'steht auf der Liste' }, sagt: 'Wir stehen auf der Liste. Seit zwanzig Minuten. Kuhnert liest langsam.', wahl: [{ text: 'Viel Erfolg.' }] },
    { sagt: ['Kennen wir uns? Von der Messe in Düsseldorf? Nein? Dann kennen wir uns jetzt.', 'Ich bin wegen des Buffets hier. Alle sind wegen des Buffets hier.'], wahl: [
      { text: 'Wir sind alte Freunde von Bodo.', chance: { basis: 0.5, kunst: 'bluff' }, gut: { sagt: 'Vom Internat? Er erzählt immer vom Internat! Hier, meine Karte. Rufen Sie an, wir haben auch ein Schiff. Ein kleines. Dreißig Meter.', wirkung: { ruf: { hafen: 1 }, laune: 3, sammle: klebe('visitenkarte') } }, schlecht: { sagt: 'Bodo hat keine alten Freunde. Er hat Gäste. Sie lächelt und sieht sich nach Kuhnert um.', wirkung: { ruf: { hafen: -1 }, ende: H('geduldet') } } },
      { text: 'Schönen Abend.' }] }],
};
const dj = { id: H('dj'), name: 'DJ', look: { hemd: '#28282F', hut: 'kappe', brille: true }, tags: ['hafen-gast'],
  tag: [WEG, { von: '21:00', ort: `${DIV}sonnendeck`, platz: 'personal', was: 'dj', wenn: { ereignis: FEST }, als: { bewegt: 'wippt' }, tut: 'legt auf' }, { von: '21:00', weg: true }, { von: '00:20', weg: true }],
  rede: [{ sagt: 'Der Chef will jeden Abend dasselbe Lied. Ich spiele es alle zwanzig Minuten und nenne es Konzept.', wahl: [{ text: 'Lauter!', sagt: 'Lauter geht nicht. Am Ostkai liegt ein Anwalt.' }] }] };

// ---------- Die übrigen Liegeplätze: ein Name am Heck und ein Satz dazu (je Punkt die beiden Boote links und rechts des Stegs) ----------
const HECKS = [
  ['stadt.yachtsteg-1', 0, 'Links „Liquidität“, rechts „Zweitwohnsitz“. Auf der einen wird Sekt getrunken, auf der anderen ein Kredit besprochen. Es ist dieselbe Familie.'],
  ['stadt.yachtsteg-1', 2, 'Links „Abfindung“, rechts „Abfindung II“. Der Besitzer der zweiten war der Chef des ersten.'],
  ['stadt.yachtsteg-1', 4, 'Links „Stille Reserve“: Plane drüber, seit Jahren. Rechts „Mamas Erbe“: Drei Geschwister streiten, wer diese Woche darf.'],
  ['stadt.yachtsteg-1', 6, 'Links „Schwarze Null“, rechts „Bonus III“. Die Skipper tauschen über die Reling Werkzeug und Gerüchte.'],
  ['stadt.yachtsteg-2', 0, 'Links „Kleine Flucht“, rechts „Große Flucht“. Die Besitzer grüßen sich nicht.'],
  ['stadt.yachtsteg-2', 2, 'Links „Vorruhestand“, rechts „Ruhestand“. Auf beiden schläft jemand im Liegestuhl. Auf der rechten tiefer.'],
  ['stadt.yachtsteg-2', 4, 'Links „Nettolohn“, ein Schlauchboot mit Außenborder. Rechts „Rückstellung“, zwanzig Meter. Der vom Schlauchboot hat die bessere Laune.'],
  ['stadt.yachtsteg-3', 0, '„Tante Erna“. Ein Zweimaster aus Holz. Der Skipper lackiert. Er lackiert immer.'],
  ['stadt.yachtsteg-3', 1, '„Vamos Ya“. Liegt seit elf Jahren hier. Der Name heißt: Los jetzt.'],
  ['stadt.yachtsteg-3', 2, '„Seepferdchen“. Am Heck hängt ein Schwimmabzeichen aus Blech. Der Besitzer kann nicht schwimmen, sagt der Nachbar.'],
  ['stadt.kai-west', 0, '„Sorgenfrei“. An der Reling hängt ein Zettel: „Zu verkaufen. Dringend.“'],
  ['stadt.kai-west', 2, '„Dritte Säule“. Ein Rentnerpaar frühstückt an Deck und zählt die Schiffe, die größer sind. Alle.'],
];
const gelesen = k => (k.s.flags[H('hecks')] || 0).toString(2).replace(/0/g, '').length;
const heckPunkt = ([ort, i, text], n) => ({ id: H(`heck-${n}`), ort, platz: 'liegeplatz', i, name: 'Name am Heck', zeichen: 'lupe', klein: true, ohneMerk: true, rede: [{ sagt: text, wahl: [
  { text: 'Merken', sagt: k => `${gelesen(k)} von ${HECKS.length} Hecks gelesen.`, wirkung: k => { const m = (k.s.flags[H('hecks')] || 0) | (1 << n); wirke([{ wirkung: { flag: { [H('hecks')]: m } } }, { wenn: () => gelesen({ s: { flags: { [H('hecks')]: m } } }) >= 6, wirkung: { sammle: klebe('hecks') } }], k); } }, { text: 'Weitergehen' }] }] });

export default {
  figuren: [quast, kapitaenin, matrose, koechin, steward, wache, gisela, remedios, kartenspieler, pinsel, doktor, koslowski, heinz, gaeste, dj],
  rufworte: { hafen: { name: 'Hafen', stufen: [[25, 'gehört zum Hafen'], [10, 'gern gesehen'], [0, 'Landratte'], [-10, 'schwimmt besser'], [-50, 'Hausverbot auf allen Stegen']] } },
  schlangen: { [H('gangway')]: { kopf: { ort: STEG, platz: 'schlange' }, ort: STEG, ab: '21:00', takt: 3, laenge: 12 } },
  ereignisse: [
    { id: FEST, name: 'Fest auf der Gran Dividendo', text: 'Auf der größten Yacht im Hafen geht das Licht an.', still: true, ort: STEG, um: '21:00', dauer: 200 },
    { id: HORN, name: 'Schiffshorn', still: true, chance: 0, um: '12:00', dauer: 3, ort: STEG }],
  dinge: {
    [KISTE]: { name: 'Lieferkiste für die Gran Dividendo', text: 'Eis, Fisch und etwas, das klirrt. Wer sie trägt, den fragt an der Gangway keiner. Gehört in die Kombüse.', platz: 'hand', zeichne: { form: 'koffer', farbe: '#8FB7D9' }, bild: B('d-kiste') },
  },
  aktivitaeten: {
    [H('anstehen')]: { form: 'anstehen', name: 'An der Gangway anstehen', text: 'Vor euch Leute in Leinen. Vorn Kuhnert mit der Liste.', ort: STEG, schlange: H('gangway'), wenn: { ereignis: FEST }, sperre: 'Angestanden wird ab neun, wenn das Fest beginnt.',
      dran: { rede: [{ sagt: k => (gilt(EINGELADEN, k) ? 'Kuhnert fährt mit dem Finger die Liste entlang. Lange. „Stehen drauf.“ Er tritt zur Seite.' : 'Kuhnert sieht auf die Liste, dann auf euch, dann auf die Liste. „Stehen nicht drauf.“'), wahl: [
        { text: 'An Bord gehen', wenn: EINGELADEN, wirkung: { versetze: { karte: YACHT, at: [10, 30], fest: true }, sammle: klebe('fest') } },
        { text: 'Wir gehören zu denen da vorn.', wenn: EINGELADEN.nicht, chance: { basis: 0.2, traegt: { schick: 0.3 }, kunst: 'bluff' }, gut: { sagt: 'Die vor euch drehen sich um und winken. Sie verwechseln euch. Kuhnert seufzt. „Rein.“', wirkung: { zustand: { [H('geduldet')]: 90 }, versetze: { karte: YACHT, at: [10, 30], fest: true }, sammle: klebe('fest') } },
          schlecht: { sagt: '„Die da vorn kennen euch nicht.“ „Doch“, sagt einer, „das sind die vom Bus.“ Kuhnert zeigt zum Kai.', wirkung: { ruf: { hafen: -1 }, laune: -2 } } },
        { text: 'Dann eben nicht.' }] }] } },
  },
  punkte: [
    ...HECKS.map(heckPunkt),
    { id: H('schlange'), ort: STEG, platz: 'schlange', name: 'Schlange an der Gangway', zeichen: 'hand', wenn: { ereignis: FEST }, tun: { aktivitaet: H('anstehen') } },
    { id: H('heck-tafel'), ort: 'stadt.kai-ost', platz: 'liegeplatz', i: 2, name: 'Heck der Yacht am Ostkai', zeichen: 'lupe', klein: true, rede: [{ sagt: k => `Am Heck steht in frischer Farbe: „${heckname(k)}“. Darunter schimmert ein anderer Name durch. Und darunter noch einer.`, wahl: [
      { text: 'Merken, wie sie heute heißt', wirkung: k => { const n = (k.s.flags[H('namen')] || 0) | (1 << k.l.wt); wirke([{ wirkung: { flag: { [H('namen')]: n } } }, { wenn: () => [0, 1, 2, 3, 4].filter(i => n & (1 << i)).length >= 3, wirkung: { sammle: klebe('namen') } }], k); }, sagt: 'Notiert. Morgen heißt sie anders.' }, { text: 'Weitergehen' }] }] },
    { id: H('tafel-gebuehr'), ort: 'stadt.kai-west', platz: 'treff', name: 'Tafel des Hafenmeisters', zeichen: 'karte', klein: true, rede: [{ sagt: 'LIEGEGEBÜHREN JE TAG. Bis 15 m: 180.000 Sats. Bis 30 m: 900.000. Über 40 m: nach Vereinbarung und Anzahlung. Schwimmen im Hafenbecken verboten. Darunter mit Kugelschreiber: „Beiboote zählen NICHT mit.“', wahl: [
      { text: 'Christian rechnet das aufs Jahr hoch', wenn: { team: 'christian' }, sagt: 'Dreihundertachtundzwanzig Millionen Sats im Jahr für Wasser, das einem nicht gehört. Christian muss sich setzen. Dann rechnet er es in Hotelnächte um und muss sich legen.', wirkung: { laune: -1, sammle: klebe('gebuehr') } },
      { text: 'Aha.', wirkung: { sammle: klebe('gebuehr') } }] }] },
  ],
  orte: {
    [YACHT]: { licht: 0.75, zugang: [
      { wenn: k => !verbannt(k), sonst: 'Hausverbot auf der Gran Dividendo. Kuhnert hat ein Foto von euch. Es ist ein gutes Foto. Übermorgen wieder, oder 500 Sats für sein Gedächtnis.', wer: H('wache') },
      { wenn: { eins: [EINGELADEN, PERSONAL, { zustand: H('geduldet') }, { zeit: ['13:30', '14:00'] }] }, sonst: 'Kuhnert sieht an euch herunter. „Privat.“ Einladung vom Besitzer (abends am Westkai), eine Lieferung für die Köchin oder Dienstkleidung wären etwas anderes. Um halb zwei isst er.', wer: H('wache') }],
      klang: [{ wenn: { ereignis: FEST }, musik: { bpm: 124, noten: [57, 0, 64, 57, 60, 0, 64, 62], form: 'square', laut: 0.35 }, rauschen: { laut: 0.35, tief: 1800 } }, { rauschen: { laut: 0.15, tief: 500, welle: 0.15 } }] },
    [STEG]: { klang: [{ wenn: { ereignis: FEST }, musik: { bpm: 124, noten: [57, 0, 64, 57, 60, 0, 64, 62], form: 'triangle', laut: 0.15 }, rauschen: { laut: 0.3, tief: 600, welle: 0.2 } }] },
    'kind:kai': { klang: [{ rauschen: { laut: 0.3, tief: 650, welle: 0.18 } }] }, 'kind:steg': { klang: [{ rauschen: { laut: 0.3, tief: 600, welle: 0.2 } }] }, 'kind:mole': { klang: [{ rauschen: { laut: 0.5, tief: 700, welle: 0.22 } }] },
  },
  daten: [{ sammle: { [H('album')]: ['einladung', 'lieferant', 'fest', 'gisela', 'gisela-frage', 'sinprisa', 'aktenzeichen', 'doktor', 'feierabend', 'pumpe', 'heck', 'visitenkarte', 'namen', 'gebuehr', 'hecks'].map(x => H(`a-${x}`)) } }, { versetze: { karte: YACHT, at: [2, 31], fest: true } }],
};
