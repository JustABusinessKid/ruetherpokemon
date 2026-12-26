// Ibiza-Welt, Paket „hafen“: an Bord der „Gran Dividendo“ (Karte stadt-yacht, erfunden). Wer nicht eingeladen, verkleidet oder geduldet ist, fliegt auf:
// Die Besatzung stellt einen, und wer keine gute Ausrede hat, landet im Hafenbecken (hilfe.js rauswurf, wasser.js on.ort). Buffet, Whirlpool, Brücke mit Horn,
// Tresor in der Kabine des Besitzers. Beute trägt das Merkmal diebesgut und einen hohen Hehlerpreis (Paket markt kauft sie, Paket fahndung zieht sie ein).
import { wirke } from '../kern.js';
import { H, B, FEST, HORN, YACHT, DARF, EINGELADEN, PERSONAL, klebe, rauswurf, weiss, lerne } from './hilfe.js';

const Y = n => `${YACHT}.${n}`, UHR = H('uhr'), AKTIEN = H('aktien'), KAVIAR = H('kaviar'), GLAS = H('fernglas');
const tresorZu = k => (k.s.flags[H('tresor-tag')] ?? -99) > k.l.tag - 5; // nach einem Griff ist fünf Tage nichts drin
const leeren = k => wirke([{ wirkung: { flag: { [H('tresor-tag')]: k.l.tag }, gib: { [UHR]: 1, [AKTIEN]: 1 }, sats: 1500, tat: { was: 'Tresor der Gran Dividendo ausgeräumt', schwere: 25, r: 5 }, sammle: klebe('tresor'), zaehle: H('tresor'), ton: 'steal' } },
  { wirkung: { tagebuch: 'Der Tresor auf der Yacht war mit dem Geburtsjahr des Besitzers gesichert. Darin: eine Uhr, Aktien und Bargeld.' } }], k);
const alarm = (k, text) => { wirke({ sagt: text, ton: 'alarm' }, k); rauswurf(k, 'Am Tresor der Gran Dividendo erwischt'); };
const TON_HORN = [{ f: 110, t: 0.9, type: 'sawtooth' }, { f: 104, t: 1.2, type: 'sawtooth' }];
const hupe = (min, text) => ({ loese: { [HORN]: min }, ton: TON_HORN, effekt: [{ art: 'bebt', ms: 900 }, { art: 'ruft', text: 'TUUUUUUT', ms: 2600 }, { art: 'jubelt', r: 12 }], tat: { was: 'Schiffshorn der Gran Dividendo gedrückt', schwere: 6 }, zaehle: H('horn'), sammle: klebe('horn'), komm: ['hafen-crew'], tagebuch: text });

export default {
  dinge: {
    [UHR]: { name: 'Uhr des Besitzers', text: 'Schwerer als der Wecker daneben. Hinten eingraviert: „Für 40 Jahre Schraubkappen“. Micha zahlt dafür, die Hafenpolizei fragt danach.', tags: ['diebesgut', 'markt-g-metall'], hehler: 3200, bild: B('d-uhr') },
    [AKTIEN]: { name: 'Vorzugsaktien', text: 'Ein Bündel Papier mit Wasserzeichen. „Tubenverschluss Holding“. Christian sagt, die Dividende sei ordentlich. Für den, dem sie gehören.', tags: ['diebesgut'], hehler: 2600, bild: B('d-aktien') },
    [KAVIAR]: { name: 'Dose Kaviar', text: 'Vom Buffet der Gran Dividendo. Klein, schwarz, teurer als das Abendessen im Hotel, wenn es etwas kosten würde.', stapel: 3, tags: ['diebesgut', 'markt-g-essen'], hehler: 900, bild: B('d-kaviar'),
      benutzen: { wirkung: { satt: 8, laune: 6 }, sagt: 'Schmeckt nach Meer und nach Geld. Mehr nach Geld.' } },
    [GLAS]: { name: 'Fernglas von der Brücke', text: 'Zeigt, was auf den anderen Yachten los ist. Am Kai auf eine Bank setzen und hindurchsehen.', tags: ['diebesgut', 'markt-g-technik'], hehler: 700, bild: B('d-fernglas') },
  },
  zustaende: {
    [H('geduldet')]: { name: 'An Bord geduldet', art: 'gut', erklaert: 'Auf der Gran Dividendo fragt euch gerade keiner, was ihr hier wollt. Läuft die Zeit ab, fragt die Besatzung wieder.' },
  },
  karten: {
    [H('buffet')]: { name: 'Buffet der Gran Dividendo', ort: Y('salon'), art: 'essen', warte: 0, sammlung: H('buffetpass'), posten: [
      { id: H('b-languste'), name: 'Langustenschwanz', text: 'Liegt auf Eis. Kostet nichts. In dieser Stadt.', wenn: { ereignis: FEST }, sperre: 'Das Buffet steht erst zum Fest, ab neun.', wirkung: { satt: 30, laune: 6 } },
      { id: H('b-blini'), name: 'Blini mit Kaviar', text: 'Drei Bissen. Der Kellner sieht mit.', wenn: { ereignis: FEST }, sperre: 'Das Buffet steht erst zum Fest, ab neun.', wirkung: { satt: 12, laune: 8 } },
      { id: H('b-schnitzel'), name: 'Mini-Schnitzel', text: 'Eigentlich für den Chef. Er isst keinen Fisch.', wenn: { ereignis: FEST }, sperre: 'Das Buffet steht erst zum Fest, ab neun.', wirkung: { satt: 22, laune: 3 }, sagt: 'Paniert. Auf einer Yacht. Hildegard würde nicken.' },
      { id: H('b-champagner'), name: 'Champagner', text: 'Wird nachgeschenkt, bevor das Glas leer ist.', wenn: { ereignis: FEST }, sperre: 'Ausgeschenkt wird zum Fest, ab neun.', wirkung: { pegel: 20, laune: 8 }, sagt: 'Auf Bodo. Wer auch immer das ist.' },
      { id: H('b-wasser'), name: 'Wasser aus der Kombüse', text: 'Gibt es immer. Still.', ohneEintrag: true, wirkung: { kater: -6, erholung: 1 } }] },
  },
  sammlungen: { [H('buffetpass')]: { name: 'Buffet an Bord', text: 'Alles, was auf der Gran Dividendo nichts kostet.', eintraege: [], belohnung: [{ alle: true, text: 'Alles probiert', wirkung: { laune: 5, tagebuch: 'Das ganze Buffet der Yacht durchprobiert. Umsonst. In Ibiza-Stadt.' } }] } },
  aktivitaeten: {
    [H('whirlpool')]: { form: 'dauer', name: 'Whirlpool', text: 'Geheizt. Im August. Der Hafen sieht von hier oben aus wie ein Aquarium.', ort: Y('sonnendeck'), platz: 'becken', haltung: 'sitzt', min: 20, sek: 6, wenn: DARF, sperre: 'So weit kommt es noch. Erst eingeladen sein.',
      wirkt: { erholung: 28, nass: 120, laune: 8 }, ende: { sammle: klebe('whirlpool'), tagebuch: 'Im Whirlpool einer Yacht gesessen. Yannick hat ihn danach neu geputzt.', merkeBei: { [H('matrose')]: { pool: '+1' } } } },
  },
  punkte: [
    { id: H('buffet-theke'), ort: Y('salon'), platz: 'buffet', i: 0, name: 'Buffet', zeichen: 'teller', tun: { karte: H('buffet') } },
    { id: H('kaviardose'), ort: Y('salon'), platz: 'buffet', i: 3, name: 'Kaviardosen', zeichen: 'hand', klein: true, bild: B('d-kaviar'), wenn: { ereignis: FEST }, rede: [{ sagt: 'Ein Turm aus kleinen schwarzen Dosen. Noch zu. Jede kostet mehr als euer Bus hierher.', wahl: [
      { text: 'Eine einstecken', wenn: { einmal: H('kaviar') }, zeige: 'immer', sperre: 'Der Turm ist heute schon schief genug.', sagt: 'Der Turm ist jetzt eine Dose niedriger. Der Steward zählt. Noch hat er nicht gezählt.', wirkung: { einmal: H('kaviar'), gib: { [KAVIAR]: 1 }, tat: { was: 'Kaviar vom Buffet der Yacht eingesteckt', schwere: 10, r: 4 }, zaehle: H('kaviar') } },
      { text: 'Liegen lassen' }] }] },
    { id: H('whirlpool-rand'), ort: Y('sonnendeck'), platz: 'becken', name: 'Whirlpool', zeichen: 'tropfen', tun: { aktivitaet: H('whirlpool') } },
    { id: H('klavier'), ort: Y('salon'), platz: 'geraet', was: 'klavier', name: 'Flügel', zeichen: 'musik', klein: true, rede: [{ sagt: 'Ein Flügel auf einem Schiff. Gestimmt wird er monatlich, gespielt nie.', wahl: [
      { text: 'Eine Taste drücken', sagt: 'Ein einzelner Ton. Im Salon dreht sich jemand um.', wirkung: { ton: [{ f: 262, t: 0.5, type: 'triangle' }], laune: 1 } }, { text: 'Deckel zu lassen' }] }] },
    { id: H('steuerrad'), ort: Y('bruecke'), platz: 'geraet', was: 'steuerrad', name: 'Steuerrad', zeichen: 'hand', rede: [{ sagt: 'Das Rad dreht sich leicht. Das Schiff nicht: Es hängt an sechs Leinen und zwei Stromkabeln. Auf dem Pult liegt ein Fernglas.', wahl: [
      { text: 'Am Rad drehen', sagt: 'Hart Backbord. Der Hafen bleibt, wo er ist.', wirkung: { laune: 3, sammle: klebe('steuer') } },
      { text: 'Das Fernglas mitnehmen', wenn: { nicht: { hat: GLAS } }, sagt: 'Schwer, schwarz, gut. Damit sieht man vom Kai aus in jedes Bullauge.', wirkung: { gib: { [GLAS]: 1 }, tat: { was: 'Fernglas von der Brücke der Yacht mitgenommen', schwere: 10, r: 4 } } },
      { text: 'Micha: Dem Autopiloten ist nicht zu trauen.', wenn: { team: 'micha' }, sagt: 'Micha klappt eine Abdeckung auf. „Windows 98.“ Er klappt sie wieder zu und wäscht sich die Hände.', wirkung: { laune: 2, merkeBei: { [H('kapitaenin')]: { micha: 1 } } } },
      { text: 'Nichts anfassen' }] }] },
    { id: H('hornknopf'), ort: Y('bruecke'), platz: 'geraet', was: 'horn', name: 'Roter Knopf', zeichen: 'ausruf', rede: [{ sagt: 'Ein roter Knopf unter einer Klappe. Auf der Klappe klebt ein Zettel: „NEIN. (Brodersen)“', wahl: [
      { text: 'Drücken', sagt: 'TUUUUUUT. Hundertachtzehn Dezibel. Im Salon fällt ein Glas, am Kai fliegen alle Möwen gleichzeitig auf, in Dalt Vila bellt ein Hund zurück.', wirkung: hupe(3, 'Das Horn der Gran Dividendo gedrückt. Ganz Ibiza-Stadt weiß jetzt, dass wir da waren.') },
      { text: 'Micha schließt den Knopf kurz', wenn: { team: 'micha' }, sagt: 'Micha traut dem Knopf nicht und überbrückt ihn. Jetzt hupt es von allein. Zehn Minuten lang. Er sagt, das sei ein bekannter Fehler bei dem Modell.', wirkung: [{ wirkung: hupe(10, 'Micha hat das Schiffshorn überbrückt. Es hupte zehn Minuten. Die Fähre hat geantwortet.') }, { wirkung: { sammle: klebe('dauerton') } }] },
      { text: 'Klappe zu' }] }] },
    { id: H('tresor'), ort: Y('kabine'), platz: 'safe', name: 'Tresor', zeichen: 'safe', rede: [
      { wenn: tresorZu, sagt: 'Der Tresor steht offen und ist leer. Daneben liegt ein Prospekt für größere Tresore.', wahl: [{ text: 'Zumachen' }] },
      { sagt: k => `Ein Tresor mit vier Rädchen, in die Schrankwand geschraubt.${weiss(k, 'tresor') ? ' Vom Wasser aus habt ihr gesehen, wie er ihn öffnet: Er dreht sein Geburtsjahr. Das steht auf dem Wimpel im Salon.' : ' Vier Stellen. Zehntausend Möglichkeiten. Oder man wüsste, was er eindreht: Vom Wasser aus sieht man durchs Bullauge.'}`, wahl: [
        { text: 'Sein Geburtsjahr eindrehen', wenn: k => weiss(k, 'tresor'), zeige: 'immer', sperre: 'Ihr kennt die Zahl nicht. Die Hafenrundfahrt fährt nah am Bullauge vorbei.', sagt: 'Klack. Eine Uhr, ein Bündel Aktien, 1.500 Sats in bar. Und ein Foto von ihm vor einem kleineren Schiff. Das lasst ihr liegen.', wirkung: leeren },
        { text: 'Micha horcht am Schloss', wenn: { team: 'micha' }, dauert: 8, chance: { basis: 0.4, kunst: 'technik' }, gut: { sagt: 'Micha legt das Ohr an. „Mechanisch. Endlich etwas Ehrliches.“ Klack.', wirkung: leeren },
          schlecht: { sagt: '', wirkung: k => alarm(k, 'Micha dreht. Es piept. „Das ist kein mechanisches Schloss“, sagt Micha noch. Dann steht Kuhnert in der Tür.') } },
        { text: 'Irgendwas eindrehen', chance: { basis: 0.06 }, gut: { sagt: '1-2-3-4. Klack. Das darf nicht wahr sein.', wirkung: leeren }, schlecht: { sagt: '', wirkung: k => alarm(k, '1-2-3-4. Es piept. Lange. Schritte auf dem Gang.') } },
        { text: 'Finger weg' }] }] },
    { id: H('wimpel'), ort: Y('salon'), platz: 'tisch', name: 'Wimpel auf dem Tisch', zeichen: 'lupe', klein: true, rede: [{ sagt: 'Ein Tischwimpel: „Yachtclub der Tubenindustrie. Unserem Bodo zum Sechzigsten.“ Mit Jahreszahl.', wahl: [{ text: 'Zurückrechnen', sagt: 'Sein Geburtsjahr. Vier Ziffern.', wirkung: lerne('tresor') }, { text: 'Hinlegen' }] }] },
    { id: H('schrank'), ort: Y('kabine'), platz: 'geraet', was: 'schrank', name: 'Kleiderschrank', zeichen: 'tuer', jagd: true, rede: [{ sagt: 'Vierzehn gleiche weiße Hemden, vierzehn gleiche Kapitänsmützen. Dahinter ist Platz für drei.', wahl: [
      { text: 'Hineinstellen', sagt: 'Es riecht nach Stärke und Lavendel. Draußen geht jemand vorbei.', wirkung: { zustand: { versteckt: 4 } } }, { text: 'Tür zu' }] }] },
    { id: H('badeleiter'), ort: Y('achterdeck'), platz: 'geraet', was: 'badeleiter', name: 'Badeleiter', zeichen: 'tropfen', klein: true, jagd: true, rede: [{ sagt: 'Die Badeleiter am Heck. Unten das Hafenbecken, schwarz und still.', wahl: [
      { text: 'Hinunter und weg', sagt: 'Leise ins Wasser. Niemand ruft.', wirkung: { flag: { [H('platsch')]: 1 }, jagd: false, versetze: { karte: 'stadt', at: [303, 334], fest: true } } }, { text: 'Oben bleiben' }] }] },
    { id: H('kisten'), ort: Y('kombuese'), platz: 'geraet', was: 'kisten', i: 0, name: 'Lieferkisten', zeichen: 'lupe', klein: true, rede: [{ sagt: 'Eis, Fisch, Zitronen. Obenauf der Lieferschein: „42 m Yacht, 1 Schnitzel“.', wahl: [{ text: 'Eine Zitrone', wenn: { einmal: H('zitrone') }, wirkung: { einmal: H('zitrone'), kater: -4 }, sagt: 'Sauer. Hilft.' }, { text: 'Deckel zu' }] }] },
  ],
  wachen: [
    { id: H('bord'), tags: ['hafen-crew'], orte: [YACHT], ausser: DARF, r: 5, frist: 2.5, pause: 25, ruft: 'He! Wer sind Sie denn?',
      folge: { rede: [{ sagt: 'Wer sind Sie? Sie stehen auf keiner Liste. Ich kenne die Liste. Ich habe sie geschrieben.', wahl: [
        { text: 'Wir sind vom Catering.', chance: { basis: 0.35, kunst: 'bluff', zustand: { betrunken: -0.2, nass: -0.15 } }, gut: { sagt: 'Dann steht nicht im Weg. Kombüse ist links.', wirkung: { zustand: { [H('geduldet')]: 30 } } }, schlecht: { sagt: 'Das Catering trägt Schwarz und ist seit Mittag da.', wirkung: k => rauswurf(k) } },
        { text: 'Hildegard: Junger Mann, ich suche die Toilette.', wenn: { team: 'hildegard' }, sagt: 'Niemand wirft eine Dame über Bord, die die Toilette sucht. „Unter Deck, zweite links. Ich warte hier.“ Er wartet zwanzig Minuten.', wirkung: { zustand: { [H('geduldet')]: 20 }, merke: { hildegard: '+1' } } },
        { text: 'Viktor: Nach Hafenordnung dürfen Sie mich nicht anfassen.', wenn: { team: 'viktor' }, chance: { basis: 0.5 }, gut: { sagt: 'Welcher Paragraf? Viktor nennt drei. Der Mann rechnet nach, wie schwer Viktor ist, und geht einen Zettel holen.', wirkung: { zustand: { [H('geduldet')]: 15 } } }, schlecht: { sagt: 'Die Hafenordnung gilt an Land. Hier gilt Brodersen. Zu zweit schaffen sie auch Viktor.', wirkung: k => rauswurf(k) } },
        { text: 'Wir gehen ja schon.', sagt: 'Durch die Tür oder über die Reling. Diesmal durch die Tür.', wirkung: { versetze: { ort: 'stadt.yachtsteg-2', platz: 'treff' }, ruf: { hafen: -1 } } }] }] } },
    { id: H('kabine'), tags: ['hafen-crew'], orte: [Y('kabine')], ausser: { traegt: { tag: 'kittel' } }, r: 4, frist: 1.5, pause: 30, ruft: 'In der Kabine vom Chef?!',
      folge: { sagt: 'In der Kabine des Besitzers hat nicht einmal die Kapitänin etwas verloren. Zwei Mann, ein Schwung.', wirkung: k => rauswurf(k, 'In der Kabine des Besitzers der Gran Dividendo erwischt') } },
  ],
  sprueche: [
    { wenn: { raum: YACHT }, wer: 'christian', sagt: ['Das Schiff verliert am Tag mehr, als ich im Jahr spare.', 'Abschreibung über zwanzig Jahre. Er ist sechzig. Mutig.'] },
    { wenn: { raum: YACHT }, wer: 'hildegard', sagt: ['Schuhe aus! Das ist Teak.', 'Der Mann braucht eine Frau oder einen Staubsauger.'] },
    { wenn: { raum: YACHT }, wer: 'viktor', sagt: ['Hier schwankt nichts. Gut. Wo sitzt man?', 'Nach Seerecht gehört mir, was ich auf See finde. Wir sind nicht auf See. Schade.'] },
    { wenn: { raum: YACHT }, wer: 'micha', sagt: ['Drei Radargeräte. Für einen Liegeplatz.', 'Alles Touchscreen. Wenn das nass wird, fährt hier nichts mehr. Fährt eh nichts.'] },
    { wenn: { raum: YACHT }, wer: 'ramona', sagt: ['Vierhundert Quadratmeter Teak. Ich rechne das nicht in Miete um. Doch.'] },
  ],
  daten: [{ sammle: { [H('album')]: ['tresor', 'horn', 'dauerton', 'steuer', 'whirlpool', 'baden'].map(x => H(`a-${x}`)) } }, { gib: { [UHR]: 1, [AKTIEN]: 1 } }, { versetze: { karte: 'stadt', at: [303, 334], fest: true } }, { loese: { [HORN]: 3 } }],
};
