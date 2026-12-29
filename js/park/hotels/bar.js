// Park-Welt, Paket „hotels“: Hotelbar im Hafenhotel, drei Séparées auf Einladung, Sperrstunde um elf.
import { HAUS, SUITE, P, sag, schreibAn, parkName } from './gemein.js';
import { wirke, minuten } from '../../ibiza/kern.js';
import { VERSTECK, hin } from './verstecke.js';

const BAR = `${HAUS}.hotelbar`, TERRASSE = `${HAUS}.terrasse`, sep = n => `${HAUS}.separee-${n}`, EIN = n => `hotels-einladung-${n}`, eingeladen = (k, n) => k.s.einmal[EIN(n)] === k.l.tag;
const WEG = { von: '05:30', weg: true }, weg = von => ({ von, weg: true }), einmalJe = (id, w) => ({ wenn: { einmal: id }, wirkung: { einmal: id, ...w } }); // Laune gibt es dafür einmal am Tag, gespielt wird, sooft man will

// ---------- Karte: Angeschrieben wird auf die Zimmerrechnung ----------
const p = (id, name, text, euro, w, x) => ({ id: `hotels-${id}`, name, text, euro, wirkung: [{ wirkung: w }, { wirkung: schreibAn(name, euro) }], ...x });
const karten = { 'hotels-bar': { name: 'Hotelbar', ort: BAR, zettel: true, warte: 2, ruf: 'hotel', art: 'bar', sammlung: 'hotels-barkarte', platz: 'theke', bringt: ['hotels-barleute'], posten: [
  p('hafenglut', 'Hafenglut', 'Rum, Rauch, Orange. Brennt außen, wärmt innen.', 14, { pegel: 20, laune: 7 }, { sagt: 'Er zündet ihn an. Christian klatscht.' }),
  p('nachtfahrt', 'Nachtfahrt', 'Gin, Tonkabohne, etwas Blaues. Leuchtet leicht.', 15, { pegel: 22, laune: 7 }),
  p('kapitaenswort', 'Kapitänswort', 'Ein Whisky, der länger im Fass war als der Kapitän auf See.', 18, { pegel: 18, laune: 6 }),
  p('bier', 'Bier vom Fass', 'Ein kleines. Groß heißt hier: zwei kleine.', 6, { pegel: 12, laune: 3 }),
  p('windstille', 'Windstille', 'Ingwer, Limette, kein Alkohol. Man merkt es erst am Morgen. Angenehm.', 9, { pegel: -5, laune: 4 }),
  p('burger', 'Burger mit Hafenblick', 'Zwei Hände, eine Serviette, kein Gespräch.', 24, { satt: 45, laune: 5 }),
  p('austern', 'Sechs Austern', 'Kalt, nass, leben fast. Hildegard nimmt Zitrone. Viel.', 27, { satt: 10, laune: 4 }, { sagt: 'Viktor kaut. Das macht man nicht. Er weiß es jetzt auch.' }),
  p('kaviar', 'Kaviar, 30 Gramm', 'Auf Eis, mit Perlmuttlöffel. Der Löffel bleibt hier.', 95, { satt: 6, laune: 9 }, { sagt: 'Fünfundneunzig Euro. Micha hat nachgezählt: neun Cent je Kugel.' }),
] } };
const offen = [{ wenn: { nicht: { zeit: ['23:00', '05:00'] } }, sonst: 'Sperrstunde. Ab elf bleibt der Hahn zu.', wer: 'hotels-barkeeper' }, { wenn: { zeit: ['16:00', '05:00'] }, sonst: 'Die Bar macht um vier auf.' }];
const musik = (bpm, noten, laut = 0.3) => ({ bpm, noten, form: 'triangle', laut }), LIED = 'hotels-lied', abends = { zeit: ['19:50', '22:50'] };
const RUHIG = [60, 0, 64, 67, 0, 71, 67, 64, 57, 0, 60, 64, 0, 67, 64, 60], SCHNELL = [60, 64, 67, 72, 67, 64, 62, 65, 69, 74, 69, 65, 59, 62, 67, 71], TRAURIG = [57, 0, 0, 60, 64, 0, 0, 62, 60, 0, 0, 59, 57, 0, 0, 0];

// ---------- Sperrstunde: Der Barkeeper kommt herüber, auch auf die Terrasse und hinter die Kordeln, statt dass die Tür still zufällt ----------
const FEIERABEND = { name: 'Enno, Barkeeper', rede: [
  { wenn: { ruf: { hotel: 15 } }, sagt: 'Elf Uhr. Ich mache zu. Sie dürfen sitzen bleiben. Hier ist die Liste: Was Sie sich nehmen, schreiben Sie auf. Ich zähle morgen nach. Aus Höflichkeit nur einmal.', wahl: [
    { text: 'Liste nehmen, ein letztes Glas', sagt: 'Ihr habt euch selbst eingeschenkt. Großzügig. Und ehrlich angeschrieben. Fast.', wirkung: [{ wirkung: { pegel: 14, laune: 8, zaehle: 'hotels-vertrauensliste', tagebuch: 'Nach der Sperrstunde in der eigenen Hotelbar gesessen. Auf Vertrauensbasis. Es war sehr still.' } }, { wirkung: schreibAn('Vertrauensliste', 20) }] }, { text: 'Gute Nacht', wirkung: { ruf: { hotel: 1 } }, sagt: 'Gute Nacht. Und Vorsicht auf der Treppe, die ist frisch gebohnert.' }] },
  { sagt: 'Elf Uhr, die Herrschaften. Sperrstunde. Die gilt für alle, auch für die, denen sie gehört. Steht in Ihrer eigenen Hausordnung.', wahl: [
    { text: 'Gute Nacht', wirkung: { ruf: { hotel: 2 }, reise: SUITE }, sagt: 'Schlafen Sie gut.' }, { text: 'Noch eins, bitte', chance: { basis: 0.25, ruf: { hotel: 0.04 } }, gut: { sagt: 'Eins. Und ich habe es nicht gesehen.', wirkung: [{ wirkung: { pegel: 12, laune: 5 } }, { wirkung: schreibAn('Letztes Glas', 14) }] }, schlecht: { sagt: 'Er dreht das Licht aus. Eins nach dem anderen. Ihr sitzt im Dunkeln und versteht.', wirkung: { laune: -2, ruf: { hotel: -1 }, effekt: { art: 'blende', gruppe: true } } } }] }] };
const RAEUME = [BAR, TERRASSE, sep(1), sep(2), sep(3)];
export function minute(k) {
  const m = Math.floor(k.l.min), hier = k.karte.startsWith('park-hafenhotel') || k.karte.startsWith('park-polarhotel');
  if (hier && m === 1365) { wirke({ ton: 'bells' }, k); sag(k, 'Der Gong. Noch eine Viertelstunde, dann ist Ruhe im Haus.'); }
  if (m >= 1380 && m < 1385 && RAEUME.some(o => k.orte.has(o)) && k.s.einmal['hotels-feierabend'] !== k.l.tag) wirke({ einmal: 'hotels-feierabend', komm: ['hotels-barkeeper-1'], tun: { frei: true, gleich: true, rede: FEIERABEND } }, k);
}
const UHR = k => `${Math.floor(k.l.min / 60) % 24} Uhr ${String(Math.floor(k.l.min % 60)).padStart(2, '0')}`;
const VOSS = { name: 'Herr Voss, Nachtportier', rede: [{ sagt: k => `Er schließt auf, sieht auf die Uhr, dann auf euch, dann in sein Buch. „${UHR(k)}. ${(k.s.zaehler['hotels-spaet'] || 0) > 2 ? 'Familie Rüther. Ich habe die Zeile schon vorgeschrieben.' : 'Familie Rüther. Grund der Verspätung?'}“`, wahl: [
  { text: '„Dienstlich.“', wirkung: { ruf: { hotel: 1 } }, sagt: 'Er schreibt: „Dienstlich.“ Dahinter ein Fragezeichen. Ein sehr kleines.' }, { text: '„Es war schön draußen.“', wirkung: { laune: 3 }, sagt: 'Er schreibt lange. Dann: „Das nehme ich so auf. Kommt selten vor.“' }, { text: 'Auf Zehenspitzen vorbei', wirkung: { ruf: { hotel: -1 } }, sagt: '„Ich sehe Sie“, sagt er. „Alle.“' }] }] };
// Nach elf durch die Haustür: Der Nachtportier schreibt es auf
export function betrete(k, ort) {
  if (ort !== HAUS || k.l.min < 1380 || k.s.einmal['hotels-spaet'] === k.l.tag) return;
  wirke({ einmal: 'hotels-spaet', zaehle: 'hotels-spaet', tagebuch: 'Nach elf ins Hotel gekommen. Herr Voss hat aufgeschlossen, geseufzt und es eingetragen.', komm: ['hotels-nachtportier'], tun: { frei: true, gleich: true, rede: VOSS } }, k);
}

// ---------- Drei Kordeln, drei Gastgeber ----------
// Wo der Gastgeber gerade ist, bis wann das stimmt und wie man hinkommt: Butler, Türschild und Barkeeper lesen dieselbe Tafel wie die Tagespläne der drei
const HARMS = 'hotels-harms', ADEBAR = 'hotels-adebar';
export const GASTGEBER = { 1: { wer: 'Kapitän Harms', fig: HARMS, ab: 'sieben', wann: [
  ['17:25', 'Kapitän Harms kommt um halb sechs an den Tresen.'], ['19:00', 'Kapitän Harms sitzt noch vorn am Tresen. Wer ihm zuhört, darf mit.', hin(HAUS, 10, 133, 'zu Kapitän Harms')],
  ['22:55', 'Kapitän Harms sitzt schon drin. Morgen ab halb sechs ist er wieder am Tresen, da lädt er ein.'], ['29:00', 'Kapitän Harms ist im Bett. Morgen ab halb sechs ist er wieder am Tresen.']] },
2: { wer: 'Ehepaar Brandt', fig: 'hotels-brandt-1', ab: 'acht', wann: [
  ['18:00', 'Ehepaar Brandt steht ab sechs im Wandelgang am Fenster.'], ['19:20', 'Ehepaar Brandt steht im Wandelgang am Fenster und sucht jemanden, der sie fotografiert.', hin(HAUS, 11, 109, 'zu Ehepaar Brandt')],
  ['20:05', 'Ehepaar Brandt sieht die Abendshow von der Galerie im ersten Stock und sucht jemanden, der sie fotografiert.', hin(`${HAUS}-og1`, 11, 116, 'zu Ehepaar Brandt')],
  ['22:45', 'Brandts feiern schon drin. Sie feiern die ganze Woche: Morgen ab sechs stehen sie wieder im Wandelgang.'], ['29:00', 'Brandts sind im Bett. Morgen ab sechs stehen sie wieder im Wandelgang.']] },
3: { wer: 'Frau Adebar', fig: ADEBAR, ab: 'acht', wann: [
  ['18:05', 'Frau Adebar kommt gegen sechs an den Tresen.'], ['20:00', 'Frau Adebar sitzt noch vorn am Tresen und zeichnet. Wer ein Bett gefunden hat, das auf keinem Plan steht, darf mit.', hin(HAUS, 11, 133, 'zu Frau Adebar')],
  ['22:50', 'Frau Adebar zeichnet schon drin. Morgen ab sechs ist sie wieder am Tresen, da lädt sie ein.'], ['29:00', 'Frau Adebar ist im Bett. Morgen ab sechs ist sie wieder am Tresen.']] } };
const jetzt = (n, m) => GASTGEBER[n].wann.find(([bis]) => m < minuten(bis)) || GASTGEBER[n].wann.at(-1);
const wege = n => GASTGEBER[n].wann.filter(w => w[2]).map(w => ({ text: `Hin ${w[2].reise.name}`, wenn: k => !eingeladen(k, n) && jetzt(n, k.l.min) === w, wirkung: [{ wirkung: w[2] }, { wirkung: { tun: { frei: true, wirkung: k => wirke({ effekt: { art: 'ruft', bei: GASTGEBER[n].fig, text: 'Hier drüben.' } }, k) } } }] }));
const auswege = o => { const n = [1, 2, 3].find(q => o === sep(q)); return n ? wege(n) : []; };
const butler = n => ({ id: `hotels-kordel-${n}`, name: 'Butler an der Kordel', tags: ['personal', 'hotels-kordel'], look: { hemd: '#28282F', hose: '#28282F', haar: ['#D9D2C5', '#5A5048', '#8A5D36'][n - 1], hut: null, kurz: false, hand: 'tablett' }, tag: [WEG, { von: '17:20', ort: sep(n), platz: 'personal', tut: 'hält die Kordel' }, weg('23:00')], rede: [
  { wenn: k => eingeladen(k, n), sagt: `Sie werden erwartet. Ab ${GASTGEBER[n].ab}.` }, { sagt: k => `Séparée ${n}. Nur auf Einladung. Auch für Eigentümer. ${jetzt(n, k.l.min)[1]}`, wahl: [...wege(n), { text: 'Schon gut' }] }] });
const geschichte = (nr, sagt, a, b) => ({ wenn: k => k.s.einmal['hotels-harms-abend'] !== k.l.tag && (k.s.zaehler['hotels-harms'] || 0) % 3 === nr, sagt, wahl: [a, b].map(([text, antwort, w]) => ({ text, sagt: antwort, wirkung: [{ wirkung: { einmal: 'hotels-harms-abend', zaehle: 'hotels-harms', laune: 6, pegel: 12, ...w } }, { wenn: { zaehler: { 'hotels-harms': 3 }, nie: 'hotels-pfeife' }, wirkung: { nie: 'hotels-pfeife', gib: { 'hotels-pfeife': 1 }, tagebuch: 'Drei Abende beim Kapitän. Er hat uns seine Lotsenpfeife geschenkt. Wer sie bläst, wird gehört.' } }] })) });
const figuren = [
  { id: 'hotels-barkeeper', name: 'Enno, Barkeeper', zeigName: true, tags: ['personal', 'hotels-barleute', 'hotels-barkeeper-1'], look: { hemd: '#28282F', haar: '#5A5048', hand: 'glas', hut: null }, tag: [WEG, { von: '15:30', ort: BAR, platz: 'personal', was: 'barkeeper', tut: 'poliert Gläser' }, weg('23:25')], rede: [{ sagt: k => (k.l.min < 960 ? 'Um vier. Bis dahin sind die Gläser und ich unter uns.' : k.l.min >= 1380 ? 'Feierabend. Ich poliere nur noch für mich.' : k.l.wetter.schnee ? 'Draußen schneit es, drinnen wird geschüttelt. Was darf es sein?' : 'Was darf es sein? Ich schreibe es auf Ihr Zimmer.'), wahl: [
    { text: 'Karte, bitte', wenn: { zeit: ['16:00', '23:00'] }, tun: { karte: 'hotels-bar' } }, { text: 'Was sind das für Kordeln?', sagt: k => `Séparées. Eingeladen wird man. Oder nicht. ${[1, 2, 3].map(n => `${n}: ${eingeladen(k, n) ? `Sie sind eingeladen, ab ${GASTGEBER[n].ab}.` : jetzt(n, k.l.min)[1]}`).join(' ')}` }, { text: 'Danke' }] }] },
  { id: 'hotels-barkeeperin', name: 'Wiebke, Bar', zeigName: true, tags: ['personal', 'hotels-barleute'], look: { hemd: '#28282F', haar: '#C98A4A', hand: 'tablett', hut: null }, tag: [WEG, { von: '15:50', ort: BAR, platz: 'personal', was: 'barkeeper', tut: 'schneidet Zitronen' }, { von: '19:00', runde: [BAR, TERRASSE], takt: 8, tut: 'bringt Getränke' }, weg('23:05')], rede: [{ sagt: ['Terrasse im Februar. Drei Tische besetzt. Menschen sind erstaunlich.', 'Tisch vier sagt seit einer Stunde, er geht jetzt.'], wahl: [{ text: 'Karte, bitte', wenn: { zeit: ['16:00', '23:00'] }, tun: { karte: 'hotels-bar' } }, { text: 'Später' }] }] },
  { id: 'hotels-pianist', name: 'Herr Clausen am Klavier', zeigName: true, tags: ['personal'], look: { hemd: '#28282F', haar: '#F4EFE4', brille: true, hut: null }, tag: [WEG, { von: '19:50', ort: BAR, platz: 'buehne', haltung: 'sitzt', tut: 'spielt Klavier' }, weg('22:50')], rede: [{ sagt: 'Ich spiele alles. Außer dem einen, das alle wollen.', wahl: [
    { text: 'Etwas Schnelles', wirkung: [{ wirkung: { flag: { [LIED]: 'schnell' }, effekt: { art: 'jubelt', r: 9, ms: 2600 } } }, einmalJe('hotels-lied-schnell', { laune: 5 })], sagt: 'Er sieht euch an, zieht die Jacke aus und legt los. Tisch vier tanzt. Er wollte eigentlich gehen.' }, { text: 'Etwas Trauriges', wirkung: [{ wirkung: { flag: { [LIED]: 'traurig' } } }, einmalJe('hotels-lied-traurig', { laune: -2, erholung: 6 })], sagt: 'Es wird sehr still. Christian denkt an den Dezemberkurs.' },
    { text: 'Weiter wie bisher', wirkung: { flagWeg: LIED } }] }] },
  butler(1), butler(2), butler(3),
  { id: HARMS, name: 'Kapitän a. D. Harms', zeigName: true, tags: ['hotels-gast'], look: { hemd: '#2B2F4A', haar: '#F4EFE4', hut: 'kappe', hand: 'glas' }, tag: [WEG, { von: '17:25', ort: BAR, platz: 'theke', tut: 'sitzt am Tresen' }, { von: '19:00', ort: sep(1), platz: 'sitz', tut: 'erzählt' }, weg('22:55')], rede: [
    { wenn: { tut: 'sitzt am Tresen', einmal: EIN(1) }, sagt: 'Vierzig Jahre Kümo. Sie wissen nicht, was ein Kümo ist. Macht nichts, dafür bin ich da. Haben Sie einen Moment? Oder ein Glas?', wahl: [
      { text: 'Ein Kapitänswort für den Kapitän (18 Euro)', sagt: 'So. Sie sind in Ordnung. Ab sieben sitze ich hinter Kordel eins. Kommen Sie, sonst erzähle ich es der Wand.', wirkung: [{ wirkung: { einmal: EIN(1), ruf: { hotel: 2 } } }, { wirkung: schreibAn('Kapitänswort für den Kapitän', 18) }] }, { text: 'Ein andermal' }] },
    { wenn: { tut: 'sitzt am Tresen' }, sagt: 'Ab sieben, Kordel eins. Und nicht zu nüchtern.' },
    geschichte(0, 'Neunzehnhunderteinundachtzig. Nebel. Zwei Lichter voraus. Eins ist der Hafen, eins ist die Kneipe vom Hafen. Links oder rechts?', ['Links', 'Falsch. Das war die Kneipe. Wir sind trotzdem hin. Mit dem ganzen Schiff.', {}], ['Rechts', 'Richtig. Der Hafen. Die Kneipe hat es uns nie verziehen.', {}]),
    geschichte(1, 'Ladung: vierzehntausend Gummienten. Seegang: neun. Eine Luke geht auf. Was machen Sie?', ['Luke zu!', 'Hat der Steuermann auch gesagt. Sie finden heute noch welche. Eine schwimmt bei Ihnen im Kanal.', {}], ['Beiboot runter', 'Guter Mann. Wir haben neun gerettet. Man muss klein anfangen.', {}]),
    geschichte(2, 'Letzte Fahrt. Die ganze Mannschaft am Kai, keiner sagt ein Wort. Dann pfeift einer. Raten Sie, wer.', ['Der Koch', 'Der Koch. Falsch, laut und viel zu lang. Schönster Ton meines Lebens.', {}], ['Sie selbst', 'Ich konnte nicht. Ich hatte etwas im Auge. Ein Schiff.', {}]),
    { sagt: 'Eine Geschichte je Abend. Sonst nutzt sie sich ab. Kommen Sie morgen wieder.' }] },
  { id: 'hotels-maat', name: 'Alter Maat', n: 2, zusammen: true, tags: ['hotels-gast'], look: { hemd: '#4A6FA5', haar: '#B8B0A0', hand: 'krug' }, tag: [WEG, { von: '19:05', ort: sep(1), platz: 'sitz', tut: 'nickt' }, weg('22:55')], rede: [{ sagt: ['Stimmt alles. Nur das mit den Enten war schlimmer.', 'Ich war dabei. Ich widerspreche trotzdem.'] }] },
  ...[['Frau Brandt', {}], ['Herr Brandt', { neben: 'hotels-brandt-1' }]].map(([name, bei], i) => ({ id: `hotels-brandt-${i + 1}`, name, zeigName: true, tags: ['hotels-gast'], look: { hemd: i ? '#5B8C5A' : '#8A5D9E', haar: '#D9D2C5', hut: null }, tag: [WEG, { von: '18:00', ort: `${HAUS}.wandelgang`, platz: 'aussicht', ...bei, tut: 'hält Händchen' }, { von: '19:20', ort: `${HAUS}-og1.galerie`, platz: 'sitz', ...bei, tut: 'sieht die Abendshow' }, { von: '20:05', ort: sep(2), platz: 'sitz', ...bei, tut: 'feiert', als: { hand: 'glas' } }, weg('22:45')], rede: [
    { wenn: { tut: 'feiert', einmal: 'hotels-brandt-abend' }, sagt: 'Vierzig Jahre. Auf den Tag. Fast. Sagen Sie doch auch etwas. Sie sind doch eine Familie.', wahl: [
      { text: 'Christian hält eine Rede', wenn: { team: 'christian' }, sagt: '„Vierzig Jahre halten. Nie verkaufen. Das ist die Strategie.“ Frau Brandt weint. Herr Brandt auch, wegen der Zahlen.', wirkung: 'x' }, { text: 'Hildegard gibt einen Rat', wenn: { team: 'hildegard' }, sagt: '„Getrennte Decken.“ Beide sehen sich an. Vierzig Jahre, und keiner ist darauf gekommen.', wirkung: 'x' },
      { text: 'Viktor stößt an', wenn: { team: 'viktor' }, sagt: '„Auf den, der den Müll rausbringt.“ Es ist sofort klar, wer das ist. Es gibt Applaus.', wirkung: 'x' }, { text: 'Einfach anstoßen', sagt: 'Vier Gläser, ein Ton. Es war genau der richtige.', wirkung: 'x' }].map(o => ({ ...o, wirkung: { einmal: 'hotels-brandt-abend', zaehle: 'hotels-brandt', pegel: 12, laune: 10, ton: 'glas', effekt: { art: 'steigt', was: 'herz', n: 6 }, tagebuch: 'Mit Brandts im Séparée auf vierzig Jahre angestoßen. Danach war allen warm.' } })) },
    { wenn: { tut: 'feiert' }, sagt: 'Bleiben Sie sitzen. Es ist noch Kuchen da.' },
    { wenn: { einmal: EIN(2) }, sagt: 'Wir haben heute Hochzeitstag. Den vierzigsten. Würden Sie uns fotografieren? Mein Mann schneidet immer die Köpfe ab.', wahl: [
      { text: 'Foto machen', wirkung: { einmal: EIN(2), ruf: { hotel: 2 }, laune: 3, effekt: { art: 'blitzt' }, tagebuch: 'Das Ehepaar Brandt fotografiert. Mit Köpfen.' }, sagt: 'Beide drauf, beide Köpfe. „Ab acht sitzen wir hinter Kordel zwei. Sie müssen kommen.“' }, { text: 'Gerade keine Hand frei' }] },
    { sagt: 'Ab acht, Kordel zwei. Es gibt Torte.' }] })),
  { id: ADEBAR, name: 'Frau Adebar, Architektin', zeigName: true, tags: ['hotels-gast'], look: { hemd: '#E8E0D0', haar: '#28282F', brille: true, hand: 'buch', hut: null }, tag: [WEG, { von: '18:05', ort: BAR, platz: 'theke', tut: 'zeichnet auf Servietten' }, { von: '20:00', ort: sep(3), platz: 'sitz', tut: 'zeichnet' }, weg('22:50')], rede: [
    { wenn: { tut: 'zeichnet', einmal: 'hotels-adebar-abend' }, sagt: k => (naechstes(k) ? `Ich habe elf Räume gezeichnet, die nie auf einem Plan standen. Einen verrate ich pro Abend. Heute: ${VERSTECK[naechstes(k)].welt}.` : 'Alle elf. Sie haben sie alle gefunden. Dann muss ich wohl einen zwölften zeichnen.'), wahl: [
      { text: 'Zeigen Sie her', wenn: k => !!naechstes(k), sagt: k => `Sie schiebt euch eine Serviette hin. „${VERSTECK[naechstes(k)].zettel}“`, wirkung: k => { const id = naechstes(k); P(k).sack[id] ||= k.l.tag; wirke({ einmal: 'hotels-adebar-abend', zaehle: 'hotels-adebar', tagebuch: `Frau Adebar hat auf eine Serviette gezeichnet: „${VERSTECK[id].zettel}“` }, k); } },
      { text: 'Warum haben Sie die versteckt?', sagt: 'Weil im Plan stand: Technikraum. Und weil jeder irgendwo schlafen will, wo ihn keiner sucht.' }, { text: 'Gute Nacht' }] },
    { wenn: { tut: 'zeichnet' }, sagt: 'Eine Serviette pro Abend. Sonst merkt es die Buchhaltung.' },
    { wenn: k => Object.keys(P(k).da).length > 0, sagt: 'Ah. Sie sind falsch abgebogen und haben ein Bett gefunden. Dann dürfen Sie mitkommen. Ab acht, Kordel drei.', wirkung: { einmal: EIN(3) }, wahl: [{ text: 'Wir kommen' }] },
    { sagt: k => `${parkName(k)} habe ich gezeichnet. Das meiste steht auf dem Plan. Wenn Sie etwas finden, das nicht darauf steht, reden wir weiter. Fangen Sie am Schlüsselbrett an.` }] },
];
// Das nächste Versteck, von dem sie noch keinen Zettel haben, in der Reihenfolge des Bretts; sind alle gelesen, das erste nicht gefundene
const naechstes = k => { const p = P(k), l = Object.keys(VERSTECK).sort((a, b) => VERSTECK[a].nr - VERSTECK[b].nr).filter(id => !p.da[id]); return l.find(id => !p.sack[id]) || l[0]; };
const punkte = [
  { id: 'hotels-bar-karte', ort: BAR, platz: 'theke', i: 4, name: 'Tresen', zeichen: 'glas', tun: { karte: 'hotels-bar' } },
  { id: 'hotels-terrasse-karte', ort: TERRASSE, platz: 'tisch', i: 4, name: 'Tisch auf der Terrasse', zeichen: 'glas', klein: true, tun: { karte: 'hotels-bar' } },
];
const orte = { [BAR]: { zugang: offen, klang: [{ wenn: k => k.l.min >= 1190 && k.l.min < 1370 && k.s.flags[LIED] === 'schnell', musik: musik(168, SCHNELL), rauschen: { laut: 0.2, tief: 900 } }, { wenn: k => k.l.min >= 1190 && k.l.min < 1370 && k.s.flags[LIED] === 'traurig', musik: musik(66, TRAURIG) }, { wenn: abends, musik: musik(92, RUHIG), rauschen: { laut: 0.14, tief: 900 } }, { wenn: { zeit: ['16:00', '23:00'] }, rauschen: { laut: 0.14, tief: 900 } }] },
  ...Object.fromEntries([1, 2, 3].map(n => [sep(n), { dicht: true, zugang: [{ wenn: { nicht: { zeit: ['23:00', '05:00'] } }, sonst: 'Sperrstunde. Ab elf hängt die Kordel, für alle.' },
    ...GASTGEBER[n].wann.map((w, i) => ({ wenn: k => eingeladen(k, n) || jetzt(n, k.l.min) !== w, sonst: `Séparée ${n}. Nur auf Einladung. ${w[1]}`, ...(i && { wer: `hotels-kordel-${n}` }) }))] }])) };
const dinge = { 'hotels-pfeife': { name: 'Lotsenpfeife', text: 'Messing, von Kapitän Harms. Ein Ton, und alle drehen sich um.', stapel: 1, zeichen: 'musik', benutzen: { bleibt: true, sagt: 'Ein Ton wie ein Schiff, das Hunger hat. Im Umkreis von zehn Metern jubelt alles.', wirkung: [{ wirkung: { ton: 'pfeifen', effekt: { art: 'jubelt', gruppe: true, r: 10, ms: 2600 } } }, einmalJe('hotels-gepfiffen', { laune: 2 })] } } };
const sammlungen = { 'hotels-barkarte': { name: 'Barkarte des Hafenhotels', text: 'Einmal alles. Nicht an einem Abend.', eintraege: [], belohnung: [{ alle: true, text: 'Die ganze Karte', wirkung: { ruf: { hotel: 8 }, sats: 800 } }] } };
export const SCHLUSS = FEIERABEND;
export default { karten, figuren, punkte, orte, dinge, sammlungen, auswege, minute, betrete };
