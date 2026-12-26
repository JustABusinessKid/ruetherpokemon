// Ibiza-Welt, Paket „stadtleute“: Straßenkünstler. Der Karikaturist zeichnet das echte Pixelgesicht des Rüthers verzerrt (karikatur.js, zur Laufzeit); das Blatt
// ist ein Ding fürs Zimmer oder ein Geschenk. Dazu die silberne Statue, Paco mit der Gitarre, die Trommler bei Sonnenuntergang und Aisha, die Zöpfe flicht.
// Wo Künstler stehen, stehen Leute und schauen. Wo Leute schauen, stehen die mit der Zeitung über dem Arm (dieb.js).
import { rufname } from '../kern.js';
import { S, B, O, WEG, P, RUETHER, figur, sammle, wirke } from './hilfe.js';
import { male } from './karikatur.js';
import { stiehl } from './dieb.js';

const K = ['stadt-kuenstler'], REGEN = { wetter: 'regen' };
const KARI = S('karikatur'), ZOPF = S('zopf'), PREIS = 600;

// ---------- Maestro Benet, Karikaturist ----------
const ZE = S('zeichner');
const SITZT = {
  christian: 'Christian sitzt zwanzig Minuten still, weil der Maestro gesagt hat, Bewegung koste extra. Auf dem Blatt hält er eine Münze. „Die Nase ist zu groß.“ „Die Nase ist die Rendite, Señor.“',
  hildegard: 'Hildegard sitzt kerzengerade, die Handtasche auf dem Schoß, und korrigiert ihn zweimal. Auf dem Blatt ist die Handtasche größer als sie. „So sehe ich nicht aus.“ Sie steckt es sofort ein.',
  micha: 'Micha fragt, warum er das nicht einfach fotografiert. Dann, welche Auflösung das Blatt hat. Auf dem Blatt hält er einen Schraubenzieher und sieht aus wie ein Toaster mit Meinung.',
  ramona: 'Ramona rechnet nach: sechshundert Sats für zwanzig Minuten. Sie will wissen, was das Papier im Einkauf kostet. Auf dem Blatt hält sie einen Kassenzettel, der bis zum Boden reicht.',
  viktor: 'Viktor sitzt. Darin ist er gut. Nach zwanzig Minuten will er nicht mehr aufstehen. Auf dem Blatt sitzt er auch, auf einem Stuhl, der ihm zu klein ist. „Das Kinn ist eine Unterstellung.“',
};
const zeig = k => { if (k.f) { const w = P(k).kari.at(-1); k.f.zeigt = w ? { wer: w, name: rufname(w) } : null; } return true; };
const zeichne = (k, wer) => { const st = P(k); st.kari = [...st.kari.filter(w => w !== wer), wer].slice(-6); zeig(k); if (k.s.einmal[S('kari-billig')] === k.l.tag) wirke({ sats: 250 }, k); wirke({ gib: { [KARI]: 1 }, laune: 6, sammle: sammle('karikatur'), zaehle: S('karikaturen'), tagebuch: `${rufname(wer)} hat sich in der Stadt zeichnen lassen. Das Kinn ist eine Unterstellung.` }, k); stiehl(k, { p: 0.35 }); };
const zeichner = figur({ id: ZE, name: 'Maestro Benet, Karikaturist', zeigName: true, tags: K, look: { hemd: '#FFFFFF', hut: 'stroh', kurz: false, hand: 'klemmbrett' }, sonst: 'Zwanzig Minuten, und Sie erkennen sich nicht wieder.',
  male(cv) { male(cv, this.zeigt); },
  vor: [{ wenn: k => !zeig(k), sagt: '…' }],
  wahl: [
    ...RUETHER.map(wer => ({ text: k => `${rufname(wer)} zeichnen lassen (${k.s.einmal[S('kari-billig')] === k.l.tag ? PREIS - 250 : PREIS} Sats)`, wenn: { team: wer }, kostet: { sats: PREIS }, pleite: 'Kunst kostet. Karikatur kostet genau sechshundert.', dauert: 20, sagt: SITZT[wer], wirkung: k => zeichne(k, wer) })),
    { text: 'Hildegard handelt den Preis herunter', wenn: { team: 'hildegard', einmal: S('kari-gefragt') }, chance: { kunst: 'handeln', basis: 0.65 }, wirkung: { einmal: S('kari-gefragt') },
      gut: { sagt: '„Sechshundert für ein Gesicht, das wir schon haben?“ Er schluckt. Dreihundertfünfzig, heute, für die ganze Familie.', wirkung: { einmal: S('kari-billig'), laune: 3 } },
      schlecht: { sagt: '„Señora, Kunst hat keinen Rabatt.“ Sie sieht ihn an. Er schaut auf seine Schuhe. Es bleibt bei sechshundert, aber er spitzt für euch den Stift neu.', wirkung: { laune: 1 } } },
    { text: 'Nur zusehen, wie er jemand anderen zeichnet', dauert: 8, wenn: { einmal: S('kari-zugesehen') }, sagt: 'Ein Mann aus Gelsenkirchen wird zur Kartoffel. Er zahlt, lacht nicht und rollt das Blatt sehr fest zusammen.', wirkung: k => { wirke({ einmal: S('kari-zugesehen'), laune: 3 }, k); stiehl(k, { p: 0.4 }); } }],
  nah: [{ r: 3, sagt: ['Ein Gesicht wie Ihres! Das zeichnet sich von allein!', 'Zwanzig Minuten! Das Kinn mache ich gratis größer!'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '10:30', weg: true, wenn: REGEN }, { von: '10:30', ort: O('vara-de-rey'), tut: 'zeichnet an der Vara de Rey Touristen', sag: ['Jedes Gesicht hat eine Stelle, die es verrät. Bei Ihnen sehe ich mehrere.', 'Ich zeichne seit dreißig Jahren hier. Beschwert haben sich alle. Mitgenommen hat es jeder.'] },
    WEG('13:45'),
    { von: '18:00', weg: true, wenn: REGEN }, { von: '18:00', ort: O('vara-de-rey'), tut: 'zeichnet am Abend an der Vara de Rey', sag: ['Abends sind die Gesichter weicher. Und die Brieftaschen.', 'Setzen Sie sich. Nicht lächeln. Das mache ich.'] },
    { von: '20:40', weg: true, wenn: REGEN }, { von: '20:40', ort: O('kai-west'), tut: 'zeichnet am Hafen unter einer Laterne', sag: ['Unter der Laterne sieht jeder aus wie ein Kapitän. Ich korrigiere das dann.', 'Die von den Yachten wollen immer schlanker. Die zahlen das Doppelte.'] },
    WEG('00:10')] });
const wand = { id: S('kari-wand'), ort: '@zimmer', platz: 'tisch', name: 'Karikatur an der Wand', zeichen: 'karte', ohneMerk: true, wenn: { flag: S('kari-haengt') }, male(cv) { male(cv, this.zeigt); },
  rede: [{ wenn: k => !zeig(k), sagt: '…' }, { sagt: k => { const w = P(k).kari.at(-1); return w ? `${rufname(w)}, gezeichnet von Maestro Benet. Das Kinn füllt das halbe Blatt. Wer morgens hier vorbeigeht, fängt den Tag mit einem Grinsen an. Außer ${rufname(w)}.` : 'Ein leerer Nagel.'; }, wahl: [{ text: 'Geraderücken', wenn: { einmal: S('kari-gerade') }, sagt: 'Hängt gerade. Sieht dadurch nicht besser aus.', wirkung: { einmal: S('kari-gerade'), laune: 2 } }, { text: 'Hängen lassen' }] }] };

// ---------- Die silberne Statue ----------
const ST = S('statue');
const statue = figur({ id: ST, name: 'Die silberne Statue', zeigName: true, bild: B('statue'), tags: K, sonst: '…',
  wahl: [
    { text: 'Eine Münze in den Hut werfen (50 Sats)', kostet: { sats: 50 }, sagt: 'Klimper. Sie erwacht: ein Zwinkern, eine Verbeugung in vier Teilen, ein Handkuss in die Luft. Dann ist sie wieder aus Blech.', wirkung: { laune: 4, merke: { muenze: '+1' }, effekt: { art: 'steigt', was: 'stern', n: 4 }, sammle: sammle('statue') } },
    { text: 'Wer zuerst blinzelt', wenn: { einmal: S('gestarrt') }, zeige: 'immer', sperre: 'Einmal am Tag. Die Augen brauchen bis morgen.', tun: { aktivitaet: S('starren') } },
    { text: 'Micha sucht den Schalter', wenn: { team: 'micha', einmal: S('schalter') }, sagt: 'Er klopft ihr vorsichtig gegen das Schienbein. „Gute Mechanik. Wo ist der Akku?“ Die Statue tritt ihn. In Zeitlupe, aber gründlich.', wirkung: { einmal: S('schalter'), laune: 5, merke: { getreten: '+1' } } }],
  nah: [{ wenn: { merk: { besiegt: 1 } }, r: 3, sagt: '… (Sie blinzelt. Mit Absicht.)', einmal: 'tag' }],
  plan: [WEG('05:30'),
    { von: '10:00', weg: true, wenn: REGEN }, { von: '10:00', ort: O('obelisk'), tut: 'steht silbern und reglos am Obelisken', sag: '… (Nichts. Nicht einmal ein Atmen. Auf dem Karton vor ihr steht: „Münze = Leben“.)' },
    WEG('13:50'),
    { von: '17:30', weg: true, wenn: REGEN }, { von: '17:30', ort: O('placa-constitucio'), tut: 'steht silbern und reglos vor dem alten Markt', sag: '… (Eine Taube sitzt auf ihrer Schulter. Die Taube glaubt es auch.)' },
    { von: '21:00', weg: true, wenn: REGEN }, { von: '21:00', ort: O('kai-west'), tut: 'steht silbern und reglos am Kai', sag: '… (Im Laternenlicht sieht man die Schweißnähte der Farbe. Sie steht seit vier Stunden.)' },
    WEG('00:00')] });
const starren = { form: 'dauer', name: 'Wer zuerst blinzelt', text: 'Ihr gegen eine Frau, die damit ihr Geld verdient. Nicht bewegen. Nicht lachen. Nicht an die Tasche denken.', haltung: 'steht', min: 10, sek: 7, wirkt: { erholung: -1 },
  ende: k => { const sieg = k.team.includes('viktor') || k.rng() < 0.4; wirke({ einmal: S('gestarrt') }, k);
    if (sieg) wirke({ sats: 120, laune: 8, merkeBei: { [ST]: { besiegt: '+1' } }, sammle: sammle('statue-besiegt'), sagt: k.team.includes('viktor') ? 'Viktor steht. Die Statue steht. Nach zehn Minuten blinzelt sie. Viktor nicht. Er hat nicht einmal gemerkt, dass es ein Wettkampf war. Sie zahlt 120 Sats aus dem eigenen Hut.' : 'Zehn Minuten. Dann zuckt ihr linkes Lid. Gewonnen. Sie zahlt 120 Sats aus dem eigenen Hut, ohne den Arm schneller zu bewegen als nötig.', tagebuch: 'Eine lebende Statue im Anstarren besiegt.' }, k);
    else wirke({ laune: -1, sagt: 'Neun Minuten. Dann fliegt euch etwas ins Auge. Die Statue bewegt genau einen Mundwinkel.' }, k);
    stiehl(k, { p: 0.45 }); }, abbruch: { einmal: S('gestarrt'), laune: -1 } };

// ---------- Paco mit der Gitarre ----------
const GI = S('gitarrist'), SPIELT = { zeit: ['19:30', '00:30'], nicht: REGEN };
const gitarrist = figur({ id: GI, name: 'Paco mit der Gitarre', zeigName: true, tags: K, look: { hemd: '#28282F', haar: '#1E1E22', kurz: false, hut: 'stroh' }, sonst: 'Das eine Lied? Immer.',
  wahl: [
    { text: 'Ein Lied wünschen (100 Sats)', kostet: { sats: 100 }, sagt: 'Ihr wünscht euch etwas. Er nickt ernst und spielt das eine Lied, das er immer spielt. Es passt trotzdem.', wirkung: { laune: 6, zustand: { [S('ohrwurm')]: 150 }, merke: { lied: '+1' }, sammle: sammle('gitarre') } },
    { text: 'Zuhören', tun: { aktivitaet: S('zuhoeren') } },
    { text: 'Hildegard singt mit', wenn: { team: 'hildegard', einmal: S('gesungen') }, sagt: 'Sie kennt den Text nicht. Sie singt einen anderen, auf dieselbe Melodie, über einen Jäger aus Kurpfalz. Der halbe Platz klatscht. Münzen fallen. Paco teilt.', wirkung: { einmal: S('gesungen'), sats: 120, laune: 8, ruf: { familie: 1 }, merke: { duett: '+1' }, sammle: sammle('gitarre'), effekt: { art: 'steigt', was: 'note', n: 5 } } }],
  nah: [{ wenn: { merk: { duett: 1 }, team: 'hildegard' }, r: 4, sagt: 'La Señora! Noch einmal den Jäger!', einmal: 'tag' }, { r: 3, sagt: ['♪ … und noch einmal von vorn …', '♪'], einmal: 'besuch' }],
  plan: [WEG('05:30'), { von: '19:30', weg: true, wenn: REGEN }, { von: '19:30', ort: O('placa-parc'), platz: 'brunnen', tut: 'spielt am Brunnen das eine Lied', sag: ['Ich kann vierhundert Lieder. Die Leute wollen eins. Also spiele ich eins, vierhundertmal.', 'Im Winter spiele ich für die Tauben. Die geben weniger, aber sie bleiben bis zum Schluss.'] }, WEG('00:30')] });
const zuhoeren = { form: 'dauer', name: 'Paco zuhören', text: 'Ein Platz, eine Gitarre, ein Lied. Es fängt gerade wieder von vorn an.', ort: O('placa-parc'), platz: 'sitz', min: 15, sek: 6, wirkt: { erholung: 10, laune: 6 }, wenn: SPIELT, sperre: 'Paco spielt abends ab halb acht, wenn es nicht regnet.',
  ende: { zustand: { [S('ohrwurm')]: 150 }, sammle: sammle('gitarre'), tagebuch: 'An der Plaça del Parc einem Gitarristen zugehört. Er kann vierhundert Lieder und spielt eins.' } };

// ---------- Die Trommler bei Sonnenuntergang ----------
const TR = S('trommler'), TROMMELT = { zeit: ['19:00', '21:30'], nicht: REGEN };
const trommler = figur({ id: TR, name: 'Trommler', n: 5, zusammen: true, tags: K, look: { kurz: true, hemd: '#F2994A', hand: 'eimer', handFarbe: '#8A5D36' }, sonst: 'Bumm. Tack. Bumm.',
  wahl: [
    { text: 'Mittrommeln', wenn: { einmal: S('getrommelt') }, zeige: 'immer', sperre: 'Die Hände sind für heute durch.', tun: { aktivitaet: S('trommeln') } },
    { text: 'Viktor setzt sich dazu und klatscht', wenn: { team: 'viktor', einmal: S('geklatscht') }, sagt: 'Er klatscht auf die Eins und die Drei. Alle anderen trommeln auf die Zwei und die Vier. Nach einer Minute trommeln alle auf die Eins und die Drei. Er merkt es nicht.', wirkung: { einmal: S('geklatscht'), laune: 6, erholung: 4, sammle: sammle('trommel') } }],
  nah: [{ wenn: { merk: { [`${TR}.dabei`]: 1 } }, r: 4, sagt: 'Die mit dem Rhythmus! Hier ist noch ein Eimer frei.', einmal: 'tag' }],
  plausch: [['Schneller.', 'Das ist schon schnell.', 'Dann lauter.']],
  plan: [WEG('05:30'), { von: '19:00', weg: true, wenn: REGEN }, { von: '19:00', ort: O('placa-riba'), tut: 'trommelt an der Plaça de sa Riba die Sonne unter', sag: ['Wir trommeln, bis sie weg ist. Bisher hat es jeden Abend geklappt.', 'Jeder darf. Eimer liegen da. Rhythmus bringt man mit oder nicht.'] }, WEG('21:40')] });
const trommeln = { form: 'dauer', name: 'Mittrommeln', text: 'Ein umgedrehter Eimer, zwei Hände, fünf Leute, die es können, und ihr.', haltung: 'steht', min: 15, sek: 7, wirkt: { laune: 12, erholung: -3 }, wenn: TROMMELT, sperre: 'Getrommelt wird zum Sonnenuntergang, ab sieben, wenn es nicht regnet.',
  ende: k => { wirke({ einmal: S('getrommelt'), zustand: { [S('ohrwurm')]: 120 }, merkeBei: { [TR]: { dabei: '+1' } }, sammle: sammle('trommel'), tagebuch: 'Am Hafen auf einem Eimer die Sonne untergetrommelt. Die Hände glühen noch.' }, k); stiehl(k, { p: 0.4 }); }, abbruch: { laune: -1 } };

// ---------- Aisha flicht Zöpfe ----------
const AI = S('zopf-frau');
const flechte = (k, preis) => wirke({ sats: 450 - preis, gib: { [ZOPF]: 1 }, trage: ZOPF, laune: 4, merke: { kunde: '+1' }, sammle: sammle('zopf'), tagebuch: 'Einen Zopf mit Perlen flechten lassen. Er klackert bei jedem Schritt.' }, k);
const flechterin = figur({ id: AI, name: 'Aisha flicht Zöpfe', zeigName: true, tags: K, look: { hemd: '#9B6BDF', haar: '#1E1E22', haut: '#B9774E' }, sonst: 'Mit Perlen oder ohne?',
  wahl: [
    { text: 'Einen Zopf mit Perlen flechten lassen (450 Sats)', kostet: { sats: 450 }, pleite: 'Ohne Sats bleibt das Haar, wie es ist.', dauert: 30, wenn: { nicht: { hat: ZOPF } }, zeige: 'immer', sperre: 'Einer klackert schon. Zwei wären ein Instrument.', sagt: 'Dreißig Minuten stillhalten. Sie flicht schneller, als man hinsehen kann, und redet dabei mit drei anderen Kundinnen. Am Ende klackert es bei jeder Kopfbewegung.', wirkung: k => { flechte(k, 450); stiehl(k, { p: 0.3 }); } },
    { text: 'Hildegard handelt: einer zum Kinderpreis', wenn: [{ team: 'hildegard' }, { nicht: { hat: ZOPF } }], kostet: { sats: 450 }, dauert: 30, sagt: '„Bei dem bisschen Haar.“ Aisha sieht sich das Haar an und muss ihr recht geben. Zweihundertfünfzig.', wirkung: k => flechte(k, 250) },
    { text: 'Christian will die Perlen in Orange', wenn: { team: 'christian', hat: ZOPF, einmal: S('orange') }, sagt: '„Orange. Wie die Münze.“ Sie hat Orange. Sie hat sogar eine Perle mit einem B. „Das ist für Barcelona.“ „Nein“, sagt Christian. „Ist es nicht.“', wirkung: { einmal: S('orange'), laune: 5 } }],
  nah: [{ wenn: { traegt: ZOPF }, r: 3, sagt: 'Hält er noch? Nicht waschen. Drei Wochen.', einmal: 'tag' }, { r: 3, sagt: ['Zopf? Mit Perlen? Für den Herrn auch!', 'Zehn Minuten! Also dreißig.'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '11:00', weg: true, wenn: REGEN }, { von: '11:00', ort: O('kai-west'), tut: 'flicht am Kai Zöpfe mit Perlen', sag: ['Kinder zahlen die Hälfte und schreien das Doppelte.', 'Ich flechte seit ich fünf bin. Erst meine Schwestern, dann die halbe Insel.'] },
    WEG('13:50'),
    { von: '18:00', weg: true, wenn: REGEN }, { von: '18:00', ort: O('hippiemarkt'), tut: 'flicht am Abendmarkt Zöpfe mit Perlen', sag: ['Abends kommen die Männer. Nach dem dritten Glas will jeder einen.', 'Der Zopf hält drei Wochen. Die Entscheidung bereut man nach einer.'] },
    WEG('00:10')] });

export default {
  figuren: [zeichner, statue, gitarrist, trommler, flechterin],
  punkte: [wand],
  aktivitaeten: { [S('starren')]: starren, [S('zuhoeren')]: zuhoeren, [S('trommeln')]: trommeln },
  orte: {
    'stadt.placa-parc': { klang: [{ wenn: SPIELT, musik: { bpm: 84, noten: [64, 0, 67, 69, 0, 67, 64, 62, 60, 0, 62, 64], form: 'triangle', laut: 0.35 }, rauschen: { laut: 0.25, tief: 1400 } }] },
    'stadt.placa-riba': { klang: [{ wenn: TROMMELT, musik: { bpm: 132, noten: [36, 0, 43, 36, 0, 43, 36, 43], form: 'square', laut: 0.3, oktave: -1 }, rauschen: { laut: 0.3, tief: 700, welle: 0.2 } }] },
  },
  dinge: {
    [KARI]: { name: 'Karikatur', text: 'Von Maestro Benet an der Vara de Rey. Aufhängen auf dem Zimmer oder verschenken: Hildegard nimmt jede.', stapel: 6, tags: ['souvenir'], bild: B('d-karikatur'),
      benutzen: { wenn: { ort: '@zimmer' }, sperre: 'Die gehört an die Wand über dem Schreibtisch im Zimmer. Oder in die Hände von jemandem, der sich darüber ärgert.', wirkung: { flag: { [S('kari-haengt')]: 1 }, laune: 5, sammle: sammle('kari-haengt'), tagebuch: 'Die Karikatur aus der Stadt hängt jetzt über dem Schreibtisch.' }, sagt: 'Hängt. Über dem Schreibtisch, mit einem Streifen Pflaster aus Hildegards Handtasche.' } },
    [ZOPF]: { name: 'Zopf mit Perlen', text: 'Von Aisha am Hafen geflochten. Klackert. Hält drei Wochen. Leute in der Stadt haben eine Meinung dazu.', platz: 'kopf', tags: ['souvenir', 'stadt-zopf'], zeichne: { bild: B('k-zopf') }, bild: B('d-zopf') },
  },
  zustaende: { [S('ohrwurm')]: { name: 'Ohrwurm', art: 'gut', erklaert: 'Das eine Lied aus der Stadt. Es geht von allein wieder weg. In zwei, drei Stunden.', wirkt: { laune: 2 }, sprueche: { hildegard: ['♪ Ein Jäger aus Kurpfalz …'], viktor: ['Das Lied hat nur drei Akkorde. Ich habe mitgezählt.'], christian: ['Dadada plus siebzig dadada.'], micha: ['Das läuft bei mir jetzt in Schleife. Ohne Aus-Knopf.'], ramona: ['Hundert Sats für ein Lied, das jetzt nicht mehr weggeht.'] } } },
  anhang: [{ figur: 'familie-hildegard', wahl: [{ text: 'Die Karikatur aus der Stadt schenken', wenn: { hat: KARI }, kostet: { [KARI]: 1 }, sagt: 'Sie sieht es lange an. „Das Kinn. Das ist doch kein Kinn.“ Sie holt die Lesebrille. „Doch. Das ist das Kinn von eurem Opa.“ Sie hängt es über ihr Bett.', wirkung: { ruf: { familie: 5 }, laune: 6, sammle: sammle('kari-geschenk'), tagebuch: 'Hildegard die Karikatur geschenkt. Sie sagt, das Kinn sei vom Opa.' } }] }],
  nacht: [{ wenn: { flag: S('kari-haengt') }, wirkung: { laune: 2 } }],
  daten: [{ gib: { [KARI]: 1, [ZOPF]: 1 }, sammle: { ...sammle('karikatur') } }, { sammle: sammle('statue-besiegt') }, { sammle: sammle('trommel'), zustand: { [S('ohrwurm')]: 1 } }, { sammle: sammle('zopf') }],
};
export { KARI, ZOPF, ZE };
