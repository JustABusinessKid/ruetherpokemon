// Ibiza-Welt, Paket „hafen“: das Wasser und was drumherum steht. Angler an der Mole, ins Hafenbecken springen oder fallen (verboten: Hafenpolizei im Boot),
// Dinge, die im Becken treiben, der Weg vom Wasser und nachts über die Festmacher auf die Yacht; dazu Obelisk, Mole mit Leuchtfeuer und Kaipromenade als Orte,
// an denen man etwas tut. Schwimmen: eigenes Fahrzeug hafen-schwimmen nach dem Muster fahrt-schwimmen (jenes gilt nur auf der Resort-Karte).
import { wirke, rnd, hashStr, gilt } from '../kern.js';
import { H, B, SCHWIMMEN, YACHT, STEG, FAEHRE, klebe, lerne, weiss } from './hilfe.js';

const MOLE = 'stadt.mole', OBELISK = 'stadt.obelisk', WEST = 'stadt.kai-west', OST = 'stadt.kai-ost', POLIZEI = H('polizei'), GLAS = H('fernglas'), POST = H('flaschenpost'), FENDER = H('fender');
const IM_WASSER = { fahrzeug: SCHWIMMEN }, KAIS = [WEST, OST, STEG, 'stadt.yachtsteg-1', 'stadt.yachtsteg-3', 'stadt.fischerkai', MOLE, 'stadt.faehrterminal'];
const NACHT = { zeit: ['22:00', '05:00'] };
// Treibgut: jeden Urlaubstag an einer anderen Stelle im Becken (Wasserfelder vor Westkai, Ostkai und Steg 2)
const TREIBT = [[280, 303], [262, 306], [310, 300], [252, 308], [200, 296], [170, 290], [296, 318], [312, 322]];
const treibgut = (id, name, text, form, farbe, wirkung, i) => ({ id: H(`treib-${id}`), karte: 'stadt', at: [...TREIBT.slice(i * 2), ...TREIBT.slice(0, i * 2)], wechselt: true, name, zeichen: 'lupe', zeichne: { form, farbe }, wenn: { einmal: H(`treib-${id}`) }, ohneMerk: true,
  rede: [{ wenn: { nicht: IM_WASSER }, sagt: `${text} Vom Kai aus kommt man nicht heran. Man müsste hinschwimmen. Schwimmen ist hier verboten.`, wahl: [{ text: 'Stehen lassen' }] },
    { sagt: text, wahl: [{ text: 'Herausfischen', sagt: 'Tropfend, aber eures.', wirkung: [{ wirkung: { einmal: H(`treib-${id}`), sammle: klebe(`treib-${id}`), laune: 3 } }, { wirkung }] }, { text: 'Treiben lassen' }] }] });

const anselmo = {
  id: H('anselmo'), name: 'Don Anselmo', zeigName: true, tags: ['hafen-angler'], look: { hemd: '#6B8E4E', hose: '#8A6A45', kurz: false, hut: 'stroh', haar: '#FFFFFF', hand: 'besen', handFarbe: '#8A6A45' },
  tag: [{ von: '05:30', ort: MOLE, platz: 'sitz', tut: 'angelt' }, { von: '11:00', weg: true }, { von: '17:00', ort: MOLE, platz: 'sitz', tut: 'angelt' }, { von: '21:30', weg: true }],
  nah: [{ r: 3, sagt: ['Pst. Sie beißen gleich.', 'Seit 1994 beißen sie gleich.'], einmal: 'tag' }],
  rede: [{ sagt: k => `Ich angle hier seit dreißig Jahren. Gefangen habe ich: einen Schuh, eine Flasche, einmal einen Engländer.${k.s.merk[H('anselmo')]?.geangelt ? ' Und ihr habt meine zweite Rute schon gehalten. Ihr dürft wieder.' : ' Ich habe eine zweite Rute. Sie ist nicht besser.'}`, wahl: [
    { text: 'Die zweite Rute nehmen', wenn: { einmal: H('geangelt') }, zeige: 'immer', sperre: 'Einmal am Tag reicht. Sagt Don Anselmo. Die Fische sagen nichts.', tun: { aktivitaet: H('angeln') } },
    { text: 'Viktor setzt sich dazu', wenn: [{ team: 'viktor' }, { einmal: H('gesessen') }], dauert: 30, sagt: 'Viktor sitzt. Don Anselmo sitzt. Dreißig Minuten sagt keiner etwas. „Guter Mann“, sagt Don Anselmo danach. Viktor nickt. Es war das längste Gespräch seines Urlaubs.', wirkung: { einmal: H('gesessen'), erholung: 18, laune: 6, merke: { viktor: '+1' }, ruf: { hafen: 2 }, sammle: klebe('schweigen') } },
    { text: 'Petri Heil.' }] }],
};
const angler = { id: H('angler'), name: 'Angler', n: 2, tags: ['hafen-angler'], look: { hut: 'kappe', hand: 'besen', handFarbe: '#8A6A45' },
  tag: [{ von: '05:30', ort: MOLE, tut: 'angelt' }, { von: '10:00', weg: true }, { von: '18:00', ort: MOLE, tut: 'angelt' }, { von: '22:00', weg: true }],
  plausch: [['Was beißt?', 'Nichts.', 'Wie gestern.', 'Besser als gestern. Gestern hat es geregnet.']],
  rede: [{ sagt: 'Wenn ihr ins Becken springt, vertreibt ihr die Fische. Welche Fische, fragt der andere.', wahl: [{ text: 'Verstanden.' }] }] };
const polizei = {
  id: POLIZEI, name: 'Hafenpolizei', bild: B('g-polizeiboot'), zeigName: true, nachts: true, tags: ['hafenpolizei'],
  tag: [{ von: '05:30', ort: 'stadt.fischerkai', im: 'wasser', tut: 'fährt Streife im Becken' }, { von: '10:00', ort: 'stadt.yachtsteg-1', im: 'wasser', tut: 'fährt Streife im Becken' }, { von: '15:00', ort: WEST, im: 'wasser', tut: 'fährt Streife im Becken' }, { von: '20:00', ort: STEG, im: 'wasser', tut: 'fährt Streife im Becken' }, { von: '00:30', ort: 'stadt.faehrterminal', im: 'wasser', tut: 'fährt Streife im Becken' }],
  nah: [{ wenn: IM_WASSER, r: 8, kommt: true, sagt: 'Raus aus dem Becken! Sofort!', einmal: 'besuch' }],
  rede: [{ sagt: 'Zwei Beamte in einem Schlauchboot mit Blaulicht. Der eine steuert, der andere hält das Megafon. „Baden im Hafenbecken ist verboten. Füttern der Möwen auch. Hupen sowieso.“', wahl: [{ text: 'Jawohl.' }] }],
};
const STRAFE = { sats: -400, ruf: { hafen: -1 }, zaehle: H('strafe') };
const moewen = { id: H('moewe'), name: 'Möwe', n: 4, bild: B('g-moewe'), tags: ['tier'],
  tag: [{ von: '05:30', ort: 'stadt.fischerkai', platz: 'stadtmoewe' }, { von: '10:00', ort: MOLE, platz: 'stadtmoewe' }, { von: '14:00', ort: WEST, platz: 'stadtmoewe' }, { von: '18:00', ort: OST, platz: 'stadtmoewe' }, { von: '21:30', weg: true }],
  nah: [{ wenn: { ereignis: H('horn') }, r: 9, flieht: 9, einmal: 'besuch' }, { wenn: { eins: [{ hat: H('fisch-gestern') }, { hat: H('fang') }] }, r: 5, kommt: true, sagt: 'KRAAH.', einmal: 'besuch' }, { r: 2, flieht: 5, einmal: 'besuch' }],
  rede: [{ sagt: 'Die Möwe sieht euch an wie Kuhnert. Nur hungriger.', wahl: [
    { text: 'Hildegard füttert die Möwen', wenn: [{ team: 'hildegard' }, { hat: H('fisch-gestern') }], kostet: { [H('fisch-gestern')]: 1 }, sagt: 'Hildegard wirft. Eine Möwe wird zu vierzig. Auf der Mole bleibt kein Angler trocken. „Die haben doch auch Hunger“, sagt Hildegard.', wirkung: { laune: 8, tat: { was: 'Möwen im Hafen gefüttert', schwere: 3 }, sammle: klebe('moewen'), effekt: [{ art: 'fliegt', was: 'broetchen', n: 6, r: 3 }, { art: 'jubelt', r: 6 }] } },
    { text: 'Wegscheuchen', sagt: 'Sie geht einen Schritt zur Seite. Einen.' }] }] };

export default {
  figuren: [anselmo, angler, polizei, moewen],
  fahrzeuge: {
    [SCHWIMMEN]: { name: 'Im Hafenbecken', karte: 'stadt', at: [284, 300], auf: 'wasser', schwimmt: true, tempo: 0.55, zeichne: { form: 'keins' }, zeige: () => false, wenn: { raum: 'stadt', nicht: { zustand: 'voll' } }, sperre: 'Nicht mit dem Pegel. Nicht in dieses Wasser.',
      ein: [{ wirkung: { nass: 100, tat: { was: 'Im Hafenbecken gebadet', schwere: 5, r: 10 }, effekt: { art: 'spritzt', gruppe: true, n: 20, r: 2.5 }, ton: 'wave', zaehle: H('gebadet'), sammle: klebe('becken') } },
        { wenn: { einmal: H('becken-satz') }, wirkung: { einmal: H('becken-satz'), sagt: 'Platsch. Das Wasser schmeckt nach Diesel und Sonnencreme. Baden ist hier verboten: Das Schlauchboot mit dem Blaulicht dreht schon bei. Ans Ufer tippen, um auszusteigen.' } }],
      aus: { effekt: { art: 'spritzt', gruppe: true, n: 8 }, ton: 'wave', sagt: 'Wieder an Land. Ihr riecht jetzt wie der Hafen.', zustand: { [H('hafenwasser')]: 90 } } },
  },
  zustaende: {
    [H('hafenwasser')]: { name: 'Riecht nach Hafen', art: 'schlecht', warte: 1.3, erklaert: 'Ihr wart im Hafenbecken und riecht nach Diesel. Bedient werdet ihr später als die anderen. Es verfliegt von selbst.', tagebuch: 'Im Hafenbecken gewesen. Man riecht es.', sprueche: { hildegard: ['Du gehst so in kein Lokal.'], viktor: ['Diesel. Ehrlicher Geruch.'], christian: ['Das war das teuerste Bad meines Lebens, wenn die uns kriegen.'] } },
  },
  dinge: {
    [POST]: { name: 'Flaschenpost', text: 'Eine Sektflasche mit Zettel. Aufmachen.', bild: B('d-flaschenpost'), benutzen: { wirkung: { sats: 150, laune: 5, sammle: klebe('flaschenpost') }, sagt: '„Wer das findet: Die Gran Dividendo ist NICHT die größte. Gez. ein Nachbar vom Ostkai.“ Dazu 150 Sats Finderlohn, in bar, feucht.' } },
    [FENDER]: { name: 'Fender', text: 'Ein dicker weißer Puffer, von einer Yacht abgetrieben. „G. D.“ steht darauf. Kuhnert zahlt Finderlohn. Micha zahlt mehr.', tags: ['diebesgut', 'markt-g-deko'], hehler: 450, bild: B('d-fender') },
  },
  aktivitaeten: {
    [H('angeln')]: { form: 'dauer', name: 'Angeln an der Mole', text: 'Die zweite Rute von Don Anselmo. Der Schwimmer steht still. Sehr still.', ort: MOLE, platz: 'sitz', haltung: 'sitzt', min: 30, sek: 7, wirkt: { erholung: 14, sonne: 4 },
      ende: [{ wirkung: { einmal: H('geangelt'), merkeBei: { [H('anselmo')]: { geangelt: '+1' } }, sammle: klebe('angeln'), zaehle: H('geangelt') } },
        { wirkung: { zufall: [{ p: 0.3, wirkung: { gib: { [H('fang')]: 1 }, sagt: 'Es zuckt. Es zieht. Ein Fisch! Don Anselmo sieht ihn lange an. „Dreißig Jahre“, sagt er. „Dreißig Jahre.“', ruf: { hafen: 1 } } },
          { p: 0.2, wirkung: { gib: { [POST]: 1 }, sagt: 'Am Haken hängt eine Flasche. Mit Zettel.' } }, { p: 0.5, wirkung: { sagt: 'Nichts. „So ist das hier“, sagt Don Anselmo zufrieden.' } }] } },
        { wenn: { team: 'viktor' }, wirkung: { erholung: 6, sagt: 'Viktor hat gesessen. Für ihn war es ein Erfolg.' } }] },
    [H('molesitzen')]: { form: 'dauer', name: 'Aufs Meer schauen', text: 'Hinter euch die Stadt, vor euch nichts. Das Leuchtfeuer tickt.', ort: MOLE, platz: 'sitz', haltung: 'sitzt', min: 20, sek: 5, wirkt: { erholung: 16, laune: 6 },
      ende: [{ wirkung: { sammle: klebe('mole') } }, { wenn: { zeit: ['19:30', '20:40'] }, wirkung: { sammle: klebe('abendmole'), laune: 6, tagebuch: 'Abends auf der Mole gesessen. Die Burg wurde erst gold, dann rosa, dann teuer beleuchtet.' } }] },
    [H('stufen')]: { form: 'dauer', name: 'Auf den Stufen sitzen', text: 'Die Stufen am Obelisken. Vor euch der Kai, hinter euch die Korsaren.', ort: OBELISK, platz: 'sitz', haltung: 'sitzt', min: 15, sek: 4, wirkt: { erholung: 10 }, ende: [{ wenn: { team: 'viktor' }, wirkung: { laune: 4, sagt: 'Viktor sitzt. „Hier bleibe ich.“ Er meint es.' } }] },
    [H('gucken')]: { form: 'dauer', name: 'Yachten gucken', text: 'Eine Bank am Kai. Vor euch liegt mehr Geld im Wasser, als das Hotel wert ist.', ort: WEST, platz: 'sitz', haltung: 'sitzt', min: 15, sek: 4, wirkt: { erholung: 8, laune: 3 },
      ende: [{ wirkung: { sammle: klebe('gucken') } },
        { wenn: { hat: GLAS }, wirkung: { flag: [H('w-tresor'), H('w-wache')], sagt: 'Durchs Fernglas: Der Besitzer dreht an seinem Tresor und spricht die Zahl mit. Der Mann an der Gangway sieht auf die Uhr. Halb zwei isst er.' } },
        { wenn: { nicht: { hat: GLAS } }, wirkung: { ...lerne('heck'), sagt: 'Mit bloßem Auge: Am Heck der großen Weißen hängt eine Leiter ins Wasser, und eine Leine hängt durch. Für mehr bräuchte man ein Fernglas. Auf der Brücke liegt eins.' } }] },
  },
  punkte: [
    { id: H('obelisk'), ort: OBELISK, platz: 'denkmal', name: 'Obelisk der Korsaren', zeichen: 'lupe', rede: [{ sagt: 'Ein Obelisk aus hellem Stein. Die Stadt dankt ihren Korsaren: Seeräubern mit Erlaubnis. Es ist das einzige Denkmal weit und breit für Leute, die anderen etwas weggenommen haben.', wahl: [
      { text: 'Die Inschrift lesen', sagt: '„Ibiza ihren Korsaren.“ Darunter ein Name, den keiner in der Familie aussprechen kann.', wirkung: { sammle: klebe('obelisk'), kennt: OBELISK } },
      { text: 'Viktor erklärt die Rechtslage', wenn: { team: 'viktor' }, dauert: 10, sagt: 'Kaperbrief. Staatlich genehmigtes Wegnehmen, mit Abgabe an die Krone. „Im Grunde wie Kurtaxe“, sagt Viktor, „nur andersherum.“ Zwei Kreuzfahrer hören zu und schreiben mit.', wirkung: { laune: 5, ruf: { familie: 1 }, sammle: klebe('obelisk') } },
      { text: 'Auf die Stufen setzen', tun: { aktivitaet: H('stufen') } }, { text: 'Weitergehen' }] }] },
    { id: H('leuchtfeuer'), ort: MOLE, platz: 'leuchtfeuer', name: 'Leuchtfeuer', zeichen: 'stern', rede: [{ sagt: k => (gilt(NACHT, k) ? 'Drei kurz, eins lang. Das grüne Licht wischt über das Becken und über jede Yacht einmal.' : 'Ein kleiner Turm am Ende der Mole, rot und weiß geringelt. Tagsüber steht er nur da.'), wahl: [
      { text: 'Den Takt mitzählen', wenn: NACHT, zeige: 'immer', sperre: 'Es blinkt erst, wenn es dunkel ist: ab zehn.', sagt: 'Drei kurz, eins lang. Drei kurz, eins lang. Man wird ruhig davon.', wirkung: { erholung: 4, sammle: klebe('leuchtfeuer') } },
      { text: 'Micha sieht sich die Lampe an', wenn: { team: 'micha' }, sagt: '„LED. Mit Dämmerungsschalter. Früher war da Feuer, und einer, der aufgepasst hat.“ Micha klopft gegen das Gehäuse. Es blinkt einmal außer der Reihe. Er geht schnell weiter.', wirkung: { laune: 2, sammle: klebe('leuchtfeuer') } },
      { text: 'Hinsetzen und aufs Meer schauen', tun: { aktivitaet: H('molesitzen') } }, { text: 'Zurück' }] }] },
    { id: H('molebank'), ort: MOLE, platz: 'sitz', i: 1, name: 'Bank auf der Mole', zeichen: 'hand', klein: true, tun: { aktivitaet: H('molesitzen') } },
    { id: H('kaibank'), ort: WEST, platz: 'sitz', i: 0, name: 'Bank am Kai', zeichen: 'hand', klein: true, tun: { aktivitaet: H('gucken') } },
    { id: H('aussicht'), ort: WEST, platz: 'aussicht', name: 'Kaikante', zeichen: 'tropfen', klein: true, rede: [{ sagt: 'Die Kaikante. Unten das Becken, einen Meter tiefer und sehr grün. Ein Schild: „Baden verboten. Auch Ihnen.“', wahl: [
      { text: 'Hineinspringen', wenn: { nicht: { zustand: 'voll' } }, zeige: 'immer', sperre: 'Nicht mit dem Pegel.', wirkung: { steig: SCHWIMMEN } }, { text: 'Trocken bleiben' }] }] },
    { id: H('festmacher'), karte: 'stadt', at: [304, 333], name: 'Festmacher der Gran Dividendo', zeichen: 'hand', klein: true, wenn: NACHT, rede: [{ sagt: k => `Eine armdicke Leine vom Poller zum Heck der Yacht. ${weiss(k, 'heck') ? 'Ihr wisst: Die hintere hängt durch und endet neben der Badeleiter.' : 'Sie ist straff. Unten das Wasser.'} Kuhnert steht drei Meter weiter.`, wahl: [
      { text: 'Hinüberhangeln', chance: { basis: 0.35, zustand: { betrunken: -0.25, voll: -0.4 } }, wenn: k => !weiss(k, 'heck'),
        gut: { sagt: 'Hand über Hand. Niemand sieht her. Ihr steht auf dem Achterdeck.', wirkung: { zustand: { [H('geduldet')]: 12 }, sammle: klebe('festmacher'), versetze: { karte: YACHT, at: [17, 31], fest: true } } },
        schlecht: { sagt: 'Auf halbem Weg dreht sich die Leine. Ihr auch.', wirkung: { steig: SCHWIMMEN } } },
      { text: 'Über die durchhängende Leine am Heck', wenn: k => weiss(k, 'heck'), chance: { basis: 0.75, zustand: { betrunken: -0.25, voll: -0.4 } },
        gut: { sagt: 'Die Leine hängt so tief, dass man fast gehen kann. Ihr steht auf dem Achterdeck, hinter Kuhnerts Rücken.', wirkung: { zustand: { [H('geduldet')]: 20 }, sammle: klebe('festmacher'), versetze: { karte: YACHT, at: [17, 31], fest: true } } },
        schlecht: { sagt: 'Die Leine hängt durch. Jetzt noch mehr.', wirkung: { steig: SCHWIMMEN } } },
      { text: 'Lieber nicht' }] }] },
    { id: H('heckleiter'), karte: 'stadt', at: [306, 338] /* Wasser neben dem Heck: Der gezeichnete Rumpf reicht von 337 bis 357, weit über die vier Wandfelder hinaus */, name: 'Badeleiter am Heck', zeichen: 'tuer', jagd: true, wenn: IM_WASSER, rede: [{ sagt: 'Vom Wasser aus ist die Gran Dividendo eine weiße Wand. Am Heck hängt die Badeleiter herunter. Oben Musik oder Stille, je nach Uhrzeit.', wahl: [
      { text: 'Hinaufklettern', sagt: 'Tropfend aufs Teak. Yannick wird weinen.', wirkung: { steig: false, jagd: false, zustand: { [H('geduldet')]: 10 }, sammle: klebe('heck'), tat: { was: 'Vom Wasser aus auf die Gran Dividendo geklettert', schwere: 8, r: 4 }, versetze: { karte: YACHT, at: [2, 31], fest: true } } },
      { text: 'Weiterschwimmen' }] }] },
    treibgut('sandale', 'Treibende Sandale', 'Eine einzelne Sandale, Größe 46, mit Socke.', 'tasche', '#8A6A45', { sagt: 'Der Besitzer steht vermutlich noch auf einer Yacht und sucht.' }, 0),
    treibgut('flasche', 'Treibende Flasche', 'Eine Sektflasche, zugekorkt. Innen ein Zettel.', 'dose', '#2E7D4F', { gib: { [POST]: 1 } }, 1),
    treibgut('fender', 'Treibender Fender', 'Ein weißer Fender mit den Buchstaben „G. D.“', 'ball', '#FFFFFF', { gib: { [FENDER]: 1 }, tat: { was: 'Fender aus dem Hafenbecken mitgenommen', schwere: 4, zeuge: false } }, 2),
    treibgut('hut', 'Treibender Strohhut', 'Ein Strohhut dreht sich langsam im Kreis. Darunter ist niemand.', 'ball', '#EFD9A0', { laune: 2, sagt: 'Nass, aber er hat Haltung.' }, 3),
  ],
  wachen: [
    { id: H('becken'), figur: POLIZEI, wenn: IM_WASSER, r: 11, frist: 3, pause: 40, ruft: 'Raus aus dem Becken!',
      folge: { rede: [{ sagt: 'Das Schlauchboot stoppt neben euch. Megafon, aus einem Meter: „BADEN IM HAFENBECKEN IST VERBOTEN. VIERHUNDERT SATS.“', wahl: [
        { text: 'Bezahlen', kostet: { sats: 400 }, pleite: 'So viel habt ihr nicht dabei. Es ist nass geworden.', sagt: 'Sie stellen eine Quittung aus. Sie löst sich im Wasser auf.', wirkung: { ruf: { hafen: -1 }, zaehle: H('strafe'), sammle: klebe('polizei') } },
        { text: 'Wir sind hineingefallen.', chance: { basis: 0.4, kunst: 'mitleid', zustand: { betrunken: 0.15 } }, gut: { sagt: '„Alle?“ „Nacheinander.“ Sie sehen sich an. „Raus da. Und passen Sie auf Ihre Familie auf.“', wirkung: { sammle: klebe('polizei') } },
          schlecht: { sagt: '„Hineingefallen. Mit Anlauf.“ Vierhundert Sats, und sie schreiben es auf.', wirkung: [{ wirkung: STRAFE }, { wirkung: { tat: { was: 'Hafenpolizei angelogen', schwere: 4, zeuge: true }, sammle: klebe('polizei') } }] } },
        { text: 'Viktor: Nach Hafenordnung gilt das Verbot nur für Wasserfahrzeuge.', wenn: { team: 'viktor' }, chance: { basis: 0.6 }, gut: { sagt: 'Sie blättern in einem nassen Heft. Lange. „Er hat recht.“ „Er hat nicht recht.“ „Hier steht es.“ Sie fahren streitend davon.', wirkung: { laune: 6, sammle: klebe('polizei'), tagebuch: 'Viktor hat der Hafenpolizei die Hafenordnung erklärt. Aus dem Wasser heraus.' } },
          schlecht: { sagt: '„Sie sind ein Wasserfahrzeug, wenn Sie schwimmen.“ Dagegen fällt selbst Viktor nichts ein.', wirkung: STRAFE } },
        { text: 'Abtauchen und wegschwimmen', chance: { basis: 0.45, kunst: 'ausdauer' }, gut: { sagt: 'Unter dem Steg durch. Das Blaulicht kreist an der falschen Stelle.', wirkung: { laune: 5, sammle: klebe('polizei') } },
          schlecht: { sagt: 'Sie warten einfach, bis ihr Luft holt.', wirkung: [{ wirkung: STRAFE }, { wirkung: { festnahme: 'Vor der Hafenpolizei weggeschwommen' } }] } }] }] } },
  ],
  sprueche: [
    { wenn: { ort: WEST }, wer: 'christian', sagt: ['Jede von denen kostet am Tag mehr als unser ganzer Urlaub.', 'Liegegebühr in Sats: Da wird einem schwindlig. Mir nicht. Mir ist schon schwindlig.'] },
    { wenn: { ort: OST }, wer: 'hildegard', sagt: ['Und wer putzt das alles? Eben.', 'Zweiundsechzig Meter. Da braucht man lange zum Staubsaugen.'] },
    { wenn: { ort: 'kind:steg' }, wer: 'micha', sagt: ['Landstrom für eine Yacht: Damit läuft die PS3 neunhundert Jahre.', 'Die Stege schwimmen. Ich traue dem nicht.'] },
    { wenn: { ort: MOLE }, wer: 'viktor', sagt: ['Wie weit noch? Da vorn ist eine Bank.', 'Auf einer Mole gilt Hafenrecht. Ich darf hier sitzen.'] },
    { wenn: { ort: 'stadt.faehrterminal' }, wer: 'ramona', sagt: ['Fünf Fähren am Tag, alle ausgebucht, die Halle ist voll. Da stimmt eine Zahl nicht.'] },
    { wenn: { ort: 'stadt.fischerkai' }, wer: 'hildegard', sagt: ['Der Fisch guckt noch. Den nehmen wir.', 'Früher hat der die Hälfte gekostet. Überall.'] },
    { wenn: IM_WASSER, wer: 'viktor', sagt: ['Das Wasser ist verboten. Ich bin trotzdem drin. Notiert das.'] }, { wenn: IM_WASSER, wer: 'micha', sagt: ['Hier liegen Kabel im Wasser. Dicke.'] },
    { wenn: [{ raum: 'stadt' }, { ereignis: FAEHRE }], wer: 'christian', sagt: ['Ausgebucht heißt: Der Preis ist zu niedrig.'] },
  ],
  on: {
    // Von Bord geflogen oder die Badeleiter hinunter: Wer mit dem Merker auf dem Steg ankommt, liegt im Wasser
    ort(k, ort) { if (k.s.flags[H('platsch')] && k.karte === 'stadt') wirke({ flagWeg: H('platsch'), steig: SCHWIMMEN }, k); },
    // Wer betrunken an der Kante steht, fällt irgendwann hinein
    minute(k) {
      if (k.karte !== 'stadt' || k.s.in || !gilt({ zustand: 'betrunken' }, k) && !gilt({ zustand: 'voll' }, k)) return;
      if (!KAIS.some(o => k.orte.has(o)) || rnd(k.l.tag, Math.floor(k.l.min), hashStr('hafen-kante')) > 0.06) return;
      wirke({ steig: SCHWIMMEN, sagt: 'Der Kai war zu Ende. Ihr nicht.', sammle: klebe('gefallen'), tagebuch: 'Betrunken ins Hafenbecken gefallen. Es stand ein Schild da.' }, k);
    },
  },
  daten: [{ sammle: { [H('album')]: ['becken', 'polizei', 'angeln', 'schweigen', 'mole', 'abendmole', 'gucken', 'obelisk', 'leuchtfeuer', 'festmacher', 'heck', 'gefallen', 'moewen', 'flaschenpost', 'treib-sandale', 'treib-flasche', 'treib-fender', 'treib-hut'].map(x => H(`a-${x}`)) } },
    { steig: SCHWIMMEN }, { gib: { [POST]: 1, [FENDER]: 1 } }],
};
