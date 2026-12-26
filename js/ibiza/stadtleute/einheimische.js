// Ibiza-Welt, Paket „stadtleute“: Einheimische mit Namen und Tagesablauf. Sie merken sich die Gruppe (Gedächtnis der Figur, beim nächsten Mal ein anderer
// Satz und eine Tür mehr): die Herren auf der Bank an der Vara de Rey, Doña Catalina am Fenster, Postbote Vicent, die Kinder in den Ferien,
// Tante Pepita mit dem Katzenfutter, Juanito mit dem Moped.
import STADTKARTE from '../../quest/karten/stadt.gen.js';
import { ORTE } from '../orte.gen.js';
import { S, B, O, WEG, SIESTA, P, figur, sammle, wirke, heutig } from './hilfe.js';
import { FUTTER } from './tag.js';
import { bemerkt, RUNDEN, VERSTECK } from './dieb.js';
import { tipp as hutTipp } from './huetchen.js';

const E = ['stadt-einheimisch'];

// ---------- Die Herren auf der Bank: drei, seit vierzig Jahren dieselbe Bank ----------
const BANK = S('bank');
const herren = figur({ id: BANK, name: 'Die Herren von der Bank', n: 3, zusammen: true, zeigName: true, tags: [...E, 'stadt-bank'], look: { haar: '#E8E0D0', kurz: false, hut: 'stroh', hemd: '#FFFFFF' }, sonst: 'Bon dia.',
  vor: [
    { wenn: { merk: { stamm: 1 }, team: 'viktor' }, einmal: 'tag', sagt: 'Der Philosoph! Rück mal, Pep. Der Mann hat gestern behauptet, die Bank stehe schief. Wir haben nachgemessen. Sie steht schief.', wirkung: { laune: 3 } },
    { wenn: { merk: { n: 4 } }, einmal: 'tag', sagt: 'Die vom Hotel. Zum wievielten Mal? Wir führen Buch. Also Toni führt Buch. Im Kopf. Es stimmt nie.' }],
  wahl: [
    { text: 'Dazusetzen', wenn: { einmal: S('bank-gesessen') }, zeige: 'immer', sperre: 'Zweimal am Tag auf der Bank, und man gehört zum Inventar. Morgen wieder.', tun: { aktivitaet: S('banksitzen') } },
    { text: 'Viktor diskutiert mit', wenn: { team: 'viktor', einmal: S('bank-streit') }, dauert: 25, wirkung: { einmal: S('bank-streit') }, chance: { kunst: 'ausdauer', basis: 0.5 },
      gut: { sagt: 'Es geht um Fußball, dann um Wasserpreise, dann darum, ob eine Bank ein Recht auf Schatten hat. Nach fünfundzwanzig Minuten rücken sie zusammen. Er darf wiederkommen. Höher ehrt diese Stadt niemanden.', wirkung: { merke: { stamm: '+1' }, laune: 8, erholung: 4, sammle: sammle('bank') } },
      schlecht: { sagt: 'Er hat recht. Das nehmen sie ihm übel. Drei Herren sehen gleichzeitig auf den Brunnen.', wirkung: { laune: 2 } } },
    { text: 'Wer zieht hier wen ab?', sagt: k => hutTipp(k, 'Die Herren'), wirkung: k => { P(k).hut = { ...heutig(k, P(k).hut), klar: 1 }; wirke({ merke: { gefragt: '+1' }, kennt: O('obelisk') }, k); } }],
  nah: [{ wenn: { merk: { stamm: 1 } }, r: 4, sagt: ['Da kommt unser Vierter!', 'Die Bank ist noch warm.'], einmal: 'tag' }, { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Rot wie ein Hummer. Toni, guck. Nein, der andere Toni.', einmal: 'tag' }, { r: 3, sagt: ['Touristen.', 'Die suchen den Hafen. Der Hafen ist da, wo das Wasser ist.'], einmal: 'besuch' }],
  plausch: [['Früher war hier ein Kino.', 'Früher war hier alles.', 'Du warst früher auch mehr.'], ['Der Bus kommt.', 'Der kommt immer.', 'Aber nie pünktlich.', 'Pünktlich für wen?'], ['Heiß heute.', 'August.', 'Gestern auch.', 'Auch August.'],
    { wenn: { ereignis: 'hafen-kreuzfahrt' }, zeilen: ['Das Schiff ist da.', 'Welches?', 'Das, das aussieht wie ein Wohnblock.', 'Dann wird der Kaffee wieder teurer.'] }],
  plan: [WEG('05:30'),
    { von: '09:00', ort: O('bar-08'), wenn: { wetter: 'regen' }, tut: 'sitzt bei Regen in der Bar und schaut auf die leere Bank', sag: 'Die Bank wird nass. Wir nicht. Das ist der ganze Unterschied zwischen einem Menschen und einer Bank.' },
    { von: '09:00', ort: O('vara-de-rey'), platz: 'sitz', tut: 'sitzt auf der Bank und kommentiert die Vara de Rey', sag: ['Wir sitzen hier seit neunundsechzig. Neunzehnhundert. Sagt Toni. Pep sagt, seit halb neun.', 'Alles, was in dieser Stadt passiert, kommt irgendwann hier vorbei. Man muss nur sitzen können.', 'Sie wollen etwas wissen? Setzen Sie sich. Im Stehen erzählen wir nichts.'] },
    WEG('13:30'),
    { von: '17:30', ort: O('bar-08'), wenn: { wetter: 'regen' }, tut: 'sitzt bei Regen in der Bar und schaut auf die leere Bank', sag: 'Die Bank wird nass. Wir nicht. Das ist der ganze Unterschied zwischen einem Menschen und einer Bank.' },
    { von: '17:30', ort: O('vara-de-rey'), platz: 'sitz', tut: 'sitzt am Abend wieder auf der Bank', sag: ['Um sechs kommt die ganze Stadt hier durch. Wir nehmen die Parade ab.', 'Abends zählen wir die mit Tüten und die ohne. Die ohne gewinnen nie.'] },
    WEG('22:15')] });
const banksitzen = { form: 'dauer', name: 'Auf der Bank sitzen', text: 'Drei Herren rücken einen halben Meter. Man sitzt, schaut, und irgendwann fängt einer an zu erzählen.', ort: O('vara-de-rey'), platz: 'sitz', min: 20, sek: 7, wirkt: { erholung: 14, laune: 6, sonne: -4 },
  ende: k => { P(k).hut = { ...heutig(k, P(k).hut), klar: 1 }; wirke({ einmal: S('bank-gesessen'), merkeBei: { [BANK]: { gesessen: '+1' } }, sammle: sammle('bank'), sagt: `Nach zwanzig Minuten wisst ihr, wer mit wem nicht mehr redet. Und: ${hutTipp(k, 'Pep')}`, tagebuch: 'An der Vara de Rey mit drei Herren auf der Bank gesessen. Jetzt wissen wir alles über Leute, die wir nicht kennen.' }, k); }, abbruch: { laune: -1 } };

// ---------- Doña Catalina: im Fenster über der Plaça de sa Drassaneta. Sie sieht alles und vergisst nichts ----------
// Ihr Fenster ist das begehbare Feld an einer Hauswand, das dem Treffpunkt von Sa Penya am nächsten liegt (aus dem Feldraster gesucht, nicht gesetzt)
function anWand(ort) {
  const Ort = ORTE[ort], rows = STADTKARTE.layouts[0].map, [tx, ty] = Ort.spots.treff[0], [x0, y0, x1, y1] = Ort.rect;
  let best = null, bd = 1e9;
  for (let y = Math.max(1, y0 - 3); y <= y1 + 3; y++) for (let x = Math.max(0, x0 - 3); x <= x1 + 3; x++) if ('.,_:=+'.includes(rows[y]?.[x]) && rows[y - 1]?.[x] === '#') { const d = Math.hypot(x + 0.5 - tx, y + 0.5 - ty); if (d < bd) { bd = d; best = [x + 0.5, y + 0.5]; } }
  return best || [tx, ty];
}
const CA = S('catalina'), FENSTER = anWand(O('sa-penya')), besuche = k => k.s.flags[CA] || 0;
const AM_FENSTER = { zeit: [['07:30', '13:45'], ['17:00', '23:45']] };
const catalina = { id: CA, karte: 'stadt', at: FENSTER, name: 'Doña Catalina am Fenster', bild: B('fenster'), ohneMerk: true, wenn: AM_FENSTER,
  rede: [{ sagt: k => { const T = k.s.akte?.at(-1), n = besuche(k); return (n === 0 ? 'Im ersten Stock lehnt eine Frau auf einem Kissen im Fenster. „Ihr seid nicht von hier. Das sehe ich. Ich sehe alles.“' : n < 3 ? '„Die vom Hotel. Ihr wart schon mal da. Ich vergesse kein Gesicht. Gesichter sind hier oben mein Fernsehen.“' : '„Meine Hotelgäste! Ich habe schon gewartet. Es ist viel passiert. Es ist immer viel passiert.“') + (T ? ` Sie senkt die Stimme: „Und das mit ‚${T.was}‘ habe ich auch gehört. Ich sage nichts. Ich sage nie etwas.“` : ''); },
    wirkung: { flag: { [CA]: '+1' }, sammle: sammle('catalina') },
    wahl: [
      { text: 'Was war heute los?', sagt: k => `„Los? Der Postbote war zu spät, Pepitas Katzen waren zu früh, und unten am Obelisken spielt wieder der mit den Bechern. ${hutTipp(k, 'Ich')}“`, wirkung: k => { P(k).hut = { ...heutig(k, P(k).hut), klar: 1 }; } },
      { text: 'Wo ist der Mann mit der Zeitung hin?', wenn: bemerkt, sagt: '„Der Lange? Der rennt immer dreimal um den Block und kommt dann hier unten vorbei, weil seine Mutter in Nummer 14 wohnt. Er kann nicht mehr. Er konnte noch nie. Wartet einfach.“', wirkung: k => { const b = P(k).beute; if (b) b.runden = Math.max(b.runden, RUNDEN - 1); wirke({ kennt: VERSTECK }, k); } },
      { text: 'Ein Brötchen hochwerfen', wenn: { hat: 'liegen-broetchen' }, kostet: { 'liegen-broetchen': 1 }, sagt: 'Sie fängt es mit einer Hand. An einer Schnur kommt ein Körbchen herunter. Darin: ein Stück Mandelkuchen und ein Zettel: „Nicht dem Dicken von Nummer 9 geben.“', wirkung: { satt: 14, laune: 5, flag: { [`${CA}-korb`]: '+1' } } },
      { text: 'Hildegard redet von unten nach oben', wenn: { team: 'hildegard', einmal: S('fenster-tratsch') }, dauert: 20, sagt: 'Zwanzig Minuten, zwei Sprachen, keine gemeinsame. Sie verstehen sich vollkommen. Hildegard weiß jetzt, wer hier wen betrogen hat, und Catalina kennt eure Zimmernummer.', wirkung: k => { P(k).hut = { ...heutig(k, P(k).hut), klar: 1 }; wirke({ einmal: S('fenster-tratsch'), laune: 6, ruf: { familie: 1 }, flag: { [CA]: '+2' } }, k); } },
      { text: 'Weitergehen' }] }] };
const laden = { id: S('fensterladen'), karte: 'stadt', at: FENSTER, name: 'Fensterladen', bild: B('fenster-zu'), ohneMerk: true, klein: true, wenn: { nicht: AM_FENSTER },
  tun: { sagt: 'Der Fensterladen ist zu. Dahinter läuft ein Radio, sehr leise. Um fünf geht er wieder auf, und dann weiß sie, dass ihr hier gestanden habt.' } };

// ---------- Vicent, der Postbote ----------
const PO = S('postbote');
const postbote = figur({ id: PO, name: 'Vicent, der Postbote', zeigName: true, tags: E, look: { hemd: '#F2C94C', hose: '#3F8EF5', kurz: false, hut: 'kappe', hand: 'brief' }, sonst: 'Post!',
  vor: [{ wenn: { merk: { getragen: 3 } }, einmal: 'tag', sagt: 'Meine Aushilfe! Die Post überlegt, euch einzustellen. Also ich überlege das. Die Post weiß von nichts.' }],
  wahl: [
    { text: 'Einen Brief nach oben tragen', wenn: { einmal: S('brief-heute') }, zeige: 'immer', sperre: 'Ein Brief am Tag. Mehr hat da oben keiner verdient.', sagt: 'Ein Einschreiben für den Küster der Kathedrale. „Da hoch? Ich? Mit dem Knie? Nehmt ihr den. Durch das Tor und dann immer bergauf.“', tun: { aktivitaet: S('brief') } },
    { text: 'Ist Post für Rüther da?', sagt: k => (k.s.merk[PO]?.getragen ? 'Eine Karte. Aus dem Hotel. An das Hotel. „Wetter gut, Essen gut, Mama.“ Ich stelle nur zu, ich urteile nicht.' : 'Rüther? Nein. Aber ich habe hier seit März einen Brief an „den Mann mit dem Hut, Hafen“. Wenn ihr ihn seht.') }],
  nah: [{ wenn: { merk: { getragen: 1 } }, r: 3, sagt: ['Die schnellen Beine vom Hotel!', 'Heute wieder einer für oben. Lust?'], einmal: 'tag' }, { r: 2.5, sagt: ['Post! Vorsicht!', 'Nummer zwölf, Nummer zwölf … hier gibt es keine zwölf.'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '08:00', runde: ['vara-de-rey', 'placa-parc', 'laden-10', 'laden-09', 'laden-07', 'laden-03', 'laden-01', 'placa-constitucio', 'laden-13', 'sa-penya', 'laden-15', 'laden-14', 'placa-riba', 'kai-ost', 'kai-west'].map(O), takt: 14, tut: 'trägt die Post durch die Gassen', sag: ['Die Hausnummern hier hat einer gewürfelt. Vor dreihundert Jahren. Im Dunkeln.', 'Im August kommt nur Werbung und Rechnungen. Die Liebesbriefe kommen im Winter.', 'Ich kenne jede Tür. Hinter den meisten will ich nicht wohnen.'] },
    WEG('13:40')] });
const brief = { form: 'weg', name: 'Einschreiben für den Küster', text: 'Hinauf zum Kathedralplatz: durch das Portal de ses Taules und dann jede Treppe, die nach oben führt.', ziel: O('kathedralplatz'), sek: 0, traegt: { form: 'brief', farbe: '#F4E8C8' },
  geschafft: { einmal: S('brief-heute'), sats: 280, laune: 4, merkeBei: { [PO]: { getragen: '+1' } }, sammle: sammle('post'), zaehle: S('briefe'), tagebuch: 'Für den Postboten einen Brief zur Kathedrale getragen. Die Post zahlt schlecht, aber sie zahlt.' }, geschafftText: 'Der Küster unterschreibt, ohne aufzusehen. Im Umschlag ist eine Rechnung für Kerzen. 280 Sats Botenlohn, Vicent zahlt morgen. Sagt der Küster. Er zahlt sofort.',
  abbruch: { einmal: S('brief-heute'), laune: -2, merkeBei: { [PO]: { verloren: '+1' } } } };

// ---------- Kinder in den Ferien: die Einzigen, die in der Siesta wach sind ----------
const KI = S('kinder');
const kinder = figur({ id: KI, name: 'Kinder aus dem Viertel', n: 8, verteilt: true, versatz: 6, tags: [...E, 'stadt-kinder'], look: { hemd: '#E0634C', kurz: true, hand: 'ball' }, sonst: 'Hast du Kaugummi?',
  wahl: [
    { text: 'Den Ball zurückschießen', wenn: { einmal: S('ball-heute') }, zeige: 'immer', sperre: 'Heute habt ihr schon geschossen. Sie reden noch darüber.', wirkung: { einmal: S('ball-heute') }, chance: { basis: 0.5, zustand: { betrunken: -0.3, erholt: 0.15 } },
      gut: { sagt: 'Volley, unter die Wäscheleine, zwischen zwei Mülltonnen. Tor. Acht Kinder schreien einen Namen, der nicht eurer ist, aber ab jetzt euch gehört.', wirkung: { laune: 7, merke: { tor: '+1' }, sammle: sammle('kinder'), effekt: { art: 'jubelt', r: 6 } } },
      schlecht: { sagt: 'Der Ball steigt, steigt, und landet auf einem Balkon. Eine Frau gibt ihn zurück. Sie hat eine Meinung über euch und sagt sie.', wirkung: { laune: -2, merke: { balkon: '+1' }, sammle: sammle('kinder') } } },
    { text: 'Ein Brötchen für alle teilen', wenn: { hat: 'liegen-broetchen' }, kostet: { 'liegen-broetchen': 1 }, sagt: 'Acht Hände, ein Brötchen, null Sekunden. „Wir passen auf euch auf“, sagt die Kleinste. „Hier klauen welche. Wir kennen die. Wir pfeifen.“', wirkung: { einmal: S('kinder-wache'), merke: { freund: '+1' }, laune: 3, sammle: sammle('kinder') } },
    { text: 'Hildegard fragt, ob alle gegessen haben', wenn: { team: 'hildegard', einmal: S('kinder-essen') }, sagt: 'Niemand hat gegessen. Angeblich seit Tagen. Sie verteilt alles aus der Handtasche, auch die Hustenbonbons. Ab jetzt heißt sie Abuela. Wer der Abuela etwas klaut, kriegt es mit acht Kindern zu tun.', wirkung: { einmal: [S('kinder-essen'), S('kinder-wache')], merke: { freund: '+2' }, laune: 5, ruf: { familie: 1 }, sammle: sammle('kinder') } }],
  nah: [{ wenn: { merk: { tor: 1 } }, r: 5, kommt: true, sagt: ['Der Torschütze! Du gehst ins Tor!', 'Noch mal! Noch mal!'], einmal: 'tag' }, { wenn: { merk: { freund: 1 } }, r: 4, sagt: 'Hola Abuela-Leute!', einmal: 'tag' }, { r: 3, kommt: true, sagt: ['Tienes chicle? Kaugummi?', 'Wo kommst du her? Hast du da ein Pferd?'], einmal: 'besuch' }],
  plausch: [['Du bist dran.', 'War ich gerade.', 'Das war vorhin.'], ['Meine Mutter schläft.', 'Meine auch.', 'Alle schlafen. Nur wir nicht.']],
  plan: [WEG('05:30'),
    { von: '10:00', ort: O('placa-parc'), tut: 'spielt auf dem Platz Fußball', sag: ['Der Brunnen ist das Tor. Wer reinschießt, holt ihn raus.', 'Ferien bis September. Wir wohnen jetzt hier draußen.'] },
    { von: '14:00', ort: O('sa-penya'), wenn: { ereignis: SIESTA }, tut: 'spielt in der Siesta als Einzige auf der Gasse', sag: ['Pssst. Alle schlafen. Deshalb dürfen wir hier.', 'Um fünf müssen wir so tun, als hätten wir auch geschlafen.'] },
    { von: '14:00', ort: O('sa-penya'), tut: 'spielt auf der Gasse', sag: 'Hier darf man. Da drüben schimpft eine.' },
    { von: '17:10', ort: O('vara-de-rey'), tut: 'rennt zwischen den Spaziergängern durch', sag: ['Fangen. Die Herren auf der Bank sind frei. Die sind immer frei.', 'Wir dürfen bis zehn. Im August bis elf. Ohne Uhr bis zwölf.'] },
    { von: '20:00', ort: O('placa-parc'), tut: 'spielt unter den Laternen Fußball', sag: 'Nachts sieht man den Ball schlecht. Dann zählt jedes Tor doppelt.' },
    WEG('22:40')] });

// ---------- Tante Pepita: füttert morgens und abends zwölf Katzen, die offiziell niemandem gehören ----------
const PE = S('pepita');
const pepita = figur({ id: PE, name: 'Tante Pepita', zeigName: true, tags: E, look: { haar: '#E8E0D0', hemd: '#9B6BDF', kurz: false, hand: 'tuete', handFarbe: '#8A6A45' }, sonst: 'Miez, miez, miez.',
  vor: [{ wenn: { merk: { hilfe: 3 } }, einmal: 'tag', sagt: 'Meine Helfer! Die Graue hat nach euch gefragt. Also sie hat an der Tür gesessen. Das ist bei der Grauen dasselbe.' }],
  wahl: [
    { text: 'Beim Füttern helfen', dauert: 15, wenn: { einmal: S('gefuettert') }, zeige: 'immer', sperre: 'Die Näpfe sind für heute voll. Morgens um sieben und abends um sieben, sagt Pepita.', sagt: 'Zwölf Näpfe, zwölf Namen, eine Reihenfolge, die man nicht ändern darf. Die Graue zuerst. Am Ende drückt sie euch einen Beutel in die Hand. „Für unterwegs. Die fressen überall.“', wirkung: { einmal: S('gefuettert'), gib: { [FUTTER]: 2 }, merke: { hilfe: '+1' }, laune: 5, sammle: sammle('pepita'), tagebuch: 'Mit Tante Pepita zwölf Katzen gefüttert, die niemandem gehören. Außer Pepita. Und umgekehrt.' } },
    { text: 'Einen Beutel Futter kaufen (90 Sats)', kostet: { sats: 90 }, sagt: 'Sie zählt das Geld nicht. „Das geht alles wieder in Katzen.“', wirkung: { gib: { [FUTTER]: 1 } } },
    { text: 'Wo ist der Mann mit der Zeitung?', wenn: bemerkt, sagt: '„Der Lange mit den schnellen Fingern? Die Katzen mögen ihn nicht. Wo die Katzen nicht sind, da ist er. Jetzt gerade: hinter Sa Penya, er schnauft. Den holt ihr.“', wirkung: k => { const b = P(k).beute; if (b) b.runden = Math.max(b.runden, RUNDEN - 1); wirke({ kennt: VERSTECK }, k); } },
    { text: 'Hildegard hat Wurst dabei', wenn: { team: 'hildegard', einmal: S('wurst-pepita') }, sagt: 'Zwei Frauen, eine Serviette vom Hotelbuffet, zwölf Katzen. Sie sprechen kein Wort derselben Sprache und reden zwanzig Minuten. Am Ende hat Hildegard drei Beutel Futter und ein Rezept für Kaninchen.', dauert: 20, wirkung: { einmal: S('wurst-pepita'), gib: { [FUTTER]: 3 }, merke: { hilfe: '+1' }, ruf: { familie: 1 }, laune: 6, sammle: sammle('pepita') } }],
  nah: [{ wenn: { merk: { hilfe: 1 } }, r: 4, sagt: ['Ah, meine Helfer!', 'Die Katzen haben euch schon gehört.'], einmal: 'tag' }, { r: 3, sagt: ['Miez, miez. Nicht Sie. Die Katze.', 'Nicht anfassen. Die Rote kratzt. Die Rote bin ich.'], einmal: 'besuch' }],
  plan: [WEG('05:30'),
    { von: '07:00', ort: O('sa-penya'), tut: 'füttert in Sa Penya die Katzen', sag: ['Zwölf Stück. Die Stadt sagt, die gehören keinem. Dann gehören sie eben mir.', 'Morgens um sieben und abends um sieben. Die Katzen haben eine Uhr. Ich nicht.'] },
    { von: '08:15', ort: O('burg'), tut: 'bringt der Katze an der Burg ihr Frühstück', sag: 'Der Alte hier oben kommt nicht mehr runter. Also komme ich rauf. Jeden Tag. Vierhundert Stufen für einen Kater.' },
    WEG('09:15'),
    { von: '19:00', ort: O('sa-penya'), tut: 'füttert in Sa Penya die Katzen', sag: ['Abends kommen auch die, die morgens zu stolz sind.', 'Wenn die Bars aufmachen, sind die Katzen satt. Das ist wichtig. Hungrige Katzen und betrunkene Leute, das geht nicht gut.'] },
    { von: '20:10', ort: O('fischerkai'), tut: 'holt am Fischerkai die Reste', sag: 'Die Fischer legen mir die Köpfe hin. Dafür halten meine Katzen ihnen die Ratten vom Boot.' },
    WEG('21:00')] });

// ---------- Juanito mit dem Moped: liefert alles, kennt jede Abkürzung, nimmt hinten einen mit ----------
const MO = S('moped');
const hoch = (k, frei) => wirke({ versetze: { ort: O('kathedralplatz') }, dauert: 4, laune: 4, erholung: 3, merke: { fahrten: '+1' }, sammle: sammle('moped'), tagebuch: frei ? 'Mit Juanito auf dem Moped zur Kathedrale. Umsonst. Er wollte nur, dass das Reden aufhört.' : 'Hinten auf einem Moped die Altstadt hinauf. Vierhundert Stufen in zwei Minuten und einer Kurve, über die wir nicht reden.' }, k);
const moped = figur({ id: MO, name: 'Juanito mit dem Moped', zeigName: true, bild: B('moped'), tags: E, sonst: 'Schnell, ich hab Pizza hinten drauf.',
  wahl: [
    { text: 'Hinten mitfahren zur Kathedrale (350 Sats)', kostet: { sats: 350 }, pleite: 'Umsonst fährt er nur Pizza.', wenn: { nicht: { merk: { frei: 1 } } }, sagt: 'Festhalten. Nicht da. Da. Er nimmt die Gasse, in die laut Schild nichts mit Motor darf. Das Schild meint andere Motoren.', wirkung: k => hoch(k) },
    { text: 'Freifahrt einlösen', wenn: { merk: { frei: 1 } }, sagt: 'Für den Mechaniker immer. Festhalten.', wirkung: k => { wirke({ merke: { frei: '-1' } }, k); hoch(k, true); } },
    { text: 'Viktor erklärt ihm die Helmpflicht', wenn: { team: 'viktor', einmal: S('helm') }, sagt: '„Zwei Personen, ein Helm, kein Kennzeichen, drei Pizzen. Das sind vier Ordnungswidrigkeiten und eine Mahlzeit.“ Juanito hört zu. Er hört lange zu. Dann fährt er euch umsonst hinauf, damit es aufhört.', wirkung: k => { wirke({ einmal: S('helm') }, k); hoch(k, true); } },
    { text: 'Micha stellt den Vergaser ein', wenn: { team: 'micha', einmal: S('vergaser') }, dauert: 12, wirkung: { einmal: S('vergaser') }, chance: { kunst: 'technik', basis: 0.55 },
      gut: { sagt: 'Ein Schraubenzieher, eine Viertelumdrehung. Das Moped klingt zum ersten Mal seit 1994 wie ein Moped. Juanito hat Tränen in den Augen. „Zwei Fahrten. Wann du willst.“', wirkung: { merke: { frei: '+2' }, laune: 6, sammle: sammle('moped') } },
      schlecht: { sagt: 'Es knallt. Es qualmt. Es läuft. „So war es vorher auch“, sagt Juanito. „Nur ohne Knall.“', wirkung: { laune: 1, effekt: { art: 'steigt', was: 'rauch', n: 5 }, ton: 'knall' } } }],
  nah: [{ wenn: { merk: { frei: 1 } }, r: 4, sagt: 'Mechaniker! Steig auf!', einmal: 'tag' }, { r: 3, sagt: 'Rängtängtäng!', einmal: 'besuch', wirkung: { ton: [{ f: 90, t: 0.06, type: 'sawtooth' }, { f: 110, t: 0.06, type: 'sawtooth' }, { f: 90, t: 0.06, type: 'sawtooth' }, { f: 120, t: 0.08, type: 'sawtooth' }] } }],
  plan: [WEG('05:30'),
    { von: '09:00', runde: ['kai-west', 'placa-constitucio', 'vara-de-rey', 'kai-ost', 'sa-penya', 'placa-vila', 'placa-parc', 'hippiemarkt', 'placa-riba'].map(O), takt: 8, tut: 'knattert mit einer Lieferung durch die Gassen', sag: ['Ich liefere alles. Pizza, Gasflaschen, Großmütter. Was hinten draufpasst.', 'Die Gassen sind für Autos zu eng. Für mich sind sie genau richtig. Für Fußgänger werden sie dann eng.'] },
    WEG('14:00'),
    { von: '17:00', runde: ['placa-parc', 'kai-west', 'hippiemarkt', 'sa-penya', 'kai-ost', 'placa-constitucio', 'placa-vila', 'vara-de-rey'].map(O), takt: 8, tut: 'knattert mit Pizza durch die Gassen', sag: ['Abends nur Pizza. Vierzig Stück bis Mitternacht. Die Hälfte kommt warm an.', 'Wollt ihr hoch? Ich fahr sowieso. Also fast sowieso.'] },
    WEG('23:50')] });

export default {
  figuren: [herren, postbote, kinder, pepita, moped],
  punkte: [catalina, laden],
  aktivitaeten: { [S('banksitzen')]: banksitzen, [S('brief')]: brief },
  daten: [{ kennt: [VERSTECK, O('obelisk')], versetze: { ort: O('kathedralplatz') }, sammle: { ...sammle('bank') }, merkeBei: { [BANK]: { gesessen: '+1' } } }, { sammle: sammle('moped') }],
};
export { BANK, KI, FENSTER };
