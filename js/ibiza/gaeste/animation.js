// Ibiza-Welt, Paket „gaeste“, Punkt 26: die Animation. Animateure mit ganzem Tag, das Maskottchen, die Ereignisse des Wochenplans (Daten in
// programm.js) mit Augenblicken, die Stempelkarte mit Belohnungen, Chips und Gewinnregal, Tafeln zum Eintragen. Mitgemacht wird in spiele.js.
// Der Animateur spricht einen ungefragt an, merkt sich jedes Nein und jedes „Später“ und lässt nicht locker (nah, on.minute).
import { wirke, minuten } from '../kern.js';
import { figur, wetter, bei, WEG, SONNE, heute } from './bau.js';
import { PROGRAMM, heuteText, laufend, gleich, naechstes, mitGemacht, dabei, hin } from './programm.js';
import { ANIM, MIT, punkteVon, aktivitaeten as MITMACHEN } from './spiele.js';

const E = 'gaeste-englaender', SC = 'gaeste-security', RUHE = 'gaeste-animation-ruhe', KROKO = 'gaeste-maskottchen';
const BILD = n => `ibiza-welt/gaeste/${n}`;
const m = k => k.s.merk[ANIM] || {};
const offenJetzt = k => { const p = laufend(k); return p && !mitGemacht(p, k) ? p : null; };
const STEMPEL_ALBUM = { text: 'Stempelkarte ansehen', tun: { album: 'gaeste-stempel' } };

// ---------- Was alle Animateure sagen und tun ----------
const bringHin = k => { const p = offenJetzt(k) || gleich(k, 60); if (p) wirke({ versetze: hin(p, k), dauert: 5, merkeBei: { [ANIM]: { mitgenommen: '+1' } } }, k); };
const verspreche = k => { const p = gleich(k, 2000); if (p) wirke({ merkeBei: { [ANIM]: { versprochen: p.id, vtag: k.l.tag } } }, k); };
const DRAENGEN = ['Komm! Fang mit einem Fuß an. Der andere kommt nach.', 'Nein sagt man bei der Steuer. Hier sagt man „Sí“.', 'Ich habe deinen Namen schon auf die Tafel geschrieben. Mit Herz.', 'Ich laufe dir nach. Ich habe Kondition. Ich mache das beruflich.', 'Weißt du, wer auch erst Nein gesagt hat? Alle. Guck sie dir jetzt an.'];
const JANEIN = [
  { text: 'Na gut. Bring mich hin.', sagt: k => `Festhalten! ${(offenJetzt(k) || gleich(k, 60))?.name || 'Es'} wartet nicht. Doch, auf dich schon.`, wirkung: k => bringHin(k) },
  { text: 'Später', sagt: k => { const p = gleich(k, 2000); return p ? `Später! Ich habe es gehört. ${p.um} Uhr, ${p.name}. Ich finde dich.` : 'Später ist heute vorbei. Morgen. Viertel nach acht. Ich stehe vor deiner Tür.'; }, wirkung: k => verspreche(k) },
  { text: 'Nein.', sagt: k => DRAENGEN[(m(k).nein || 0) % DRAENGEN.length], wirkung: { merkeBei: { [ANIM]: { nein: '+1' } } }, weiter: 'draengt' },
];
const A_WAHL = [
  { text: 'Was ist heute los?', sagt: heuteText },
  { text: 'Trag mich für das Nächste ein', wenn: k => !!naechstes(k), sagt: k => { const p = naechstes(k); return `${p.name}, ${p.um} Uhr, ${p.wo}. Eingetragen! Wer eingetragen ist, muss auch kommen. Das ist ein Naturgesetz.`; }, wirkung: k => verspreche(k) },
  STEMPEL_ALBUM,
  { text: 'Soll ich dir etwas tragen?', wenn: { einmal: 'gaeste-boxen-heute' }, sagt: 'Die Musikbox! Zum Theater! Du bist ein Engel. Sie wiegt vierzehn Kilo. Nicht fallen lassen, da wohnt der Bass drin.', wirkung: { einmal: 'gaeste-boxen-heute' }, tun: { aktivitaet: 'gaeste-boxen' } },
  { text: 'Lass mich heute in Ruhe (zwei Dosenbier)', wenn: { hat: { dosenbier: 2 }, einmal: RUHE }, zeige: 'immer', sperre: 'Dafür brauchst du zwei Dosenbier. Und Nerven.', kostet: { dosenbier: 2 }, sagt: 'Abgemacht. Ich sehe dich heute nicht. … Das Krokodil hat nichts unterschrieben.', wirkung: { einmal: RUHE, merkeBei: { [ANIM]: { bestochen: '+1', versprochen: '' } } } },
];
const A_VOR = [
  { id: 'draengt', nur: true, sagt: k => ((m(k).nein || 0) >= 5 ? 'Fünfmal Nein. Du bist gut. Weißt du was? Das ist auch eine Leistung. Dafür habe ich einen Stempel. Den hat hier noch keiner.' : ['Letztes Angebot. Also das letzte vor dem nächsten.', 'Allerletztes Angebot. Danach kommt nur noch eins.', 'Ich habe Zeit. Ich habe einen Saisonvertrag.'][(m(k).nein || 0) % 3]), wirkung: [{ wenn: { merk: { [`${ANIM}.nein`]: 5 } }, wirkung: { sammle: { 'gaeste-stempel': 'gaeste-stempel-standhaft' } } }],
    wahl: [{ text: 'Ist ja gut. Bring mich hin.', wenn: k => !!(offenJetzt(k) || gleich(k, 60)), sagt: 'SÍ! Ich wusste es! Ich sage das jedem, aber bei dir wusste ich es!', wirkung: k => bringHin(k) }, { text: 'Was springt dabei raus?', wenn: { einmal: 'gaeste-lockchip-heute' }, sagt: 'Ein Chip. Jetzt. In die Hand. Und du kommst. Wenn du nicht kommst, weine ich vor den Kindern.', wirkung: [{ wirkung: { gib: { 'gaeste-chip': 1 }, einmal: 'gaeste-lockchip-heute' } }, { wirkung: k => verspreche(k) }] },
      { text: 'Immer noch nein.', wenn: { merk: { [`${ANIM}.nein`]: { bis: 4 } } }, sagt: k => DRAENGEN[(m(k).nein || 0) % DRAENGEN.length], wirkung: { merkeBei: { [ANIM]: { nein: '+1' } } }, weiter: 'draengt' },
      { text: 'Danke für den Stempel. Nein.', wenn: { merk: { [`${ANIM}.nein`]: 5 } }, sagt: '(Er salutiert. Mit dem Megafon.)' }] },
  { id: 'voll', wenn: { zustand: 'voll' }, sagt: 'Du machst heute nur noch bei einem Kurs mit: Wasser trinken im Sitzen. Ich zähle. Eins. Und schlucken.', wahl: [{ text: 'Eins.', sagt: 'Sehr gut! Alle zusammen! Es ist nur einer, aber sehr gut!', wirkung: { pegel: -8, kater: -4, merkeBei: { [ANIM]: { wasser: '+1' } } } }] },
  { id: 'versetzt', wenn: { merk: { [`${ANIM}.versetzt`]: 1 } }, sagt: 'Du hast „später“ gesagt. Ich stand da. Mit Megafon. Ich habe deinen Namen gerufen. Zweimal. Dann hat ein Kind geantwortet.', wahl: [
    { text: 'Entschuldigung. Heute komme ich.', sagt: 'Heute! Ich schreibe es auf. Mit Edding.', wirkung: [{ wirkung: { merkeBei: { [ANIM]: { versetzt: 0 } } } }, { wirkung: k => verspreche(k) }] },
    { text: 'Ich war da. Ganz hinten.', chance: { kunst: 'bluff', basis: 0.35, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Der mit dem Handtuch auf dem Kopf? Das warst DU? Du warst großartig!', wirkung: { merkeBei: { [ANIM]: { versetzt: 0 } }, laune: 4 } }, schlecht: { sagt: 'Hinten war der Zaun. Ich habe auch mit dem Zaun geredet. Er kannte dich nicht.', wirkung: { merkeBei: { [ANIM]: { versetzt: 0, luegt: '+1' } }, laune: -2 } } }] },
  { id: 'gestern', wenn: { merk: { [`${ANIM}.gestern`]: 1 } }, sagt: 'GESTERN! Legendär! Ich habe es meiner Mutter erzählt. Sie hat gefragt, ob es dir gut geht.', wirkung: { merkeBei: { [ANIM]: { gestern: 0 } }, laune: -1 }, wahl: [{ text: 'Mir geht es gut.', sagt: 'Das ist die richtige Einstellung! Hier, ein Trostchip. Und heute dasselbe noch einmal. Mit Publikum.', wirkung: { gib: { 'gaeste-chip': 1 } } }, { text: 'Darüber reden wir nicht.', sagt: 'Nein. Aber ALLE anderen.' }] },
  { id: 'champion', wenn: { merk: { [`${ANIM}.siegGestern`]: 1 } }, sagt: 'Der Champion von gestern! Darf ich dich ausrufen? Zu spät. Ich habe dich ausgerufen.', wirkung: { merkeBei: { [ANIM]: { siegGestern: 0 } }, laune: 4, ruf: { englaender: 1 } }, wahl: A_WAHL },
  { id: 'laeuft', wenn: k => !!offenJetzt(k) && !dabei(offenJetzt(k), k), sagt: k => `${offenJetzt(k).name} läuft! Jetzt! ${offenJetzt(k).wo}! Und du stehst HIER!`, wahl: [...JANEIN, STEMPEL_ALBUM] },
  { id: 'laeufthier', wenn: k => !!offenJetzt(k), sagt: k => `Du bist da! Er ist da! ${offenJetzt(k).name}! Siehst du den Stern? Da stellst du dich hin!`, wahl: [{ text: 'Ich komme.', sagt: 'Ich habe Gänsehaut!', wirkung: { laune: 2 } }, JANEIN[2], STEMPEL_ALBUM] },
  { id: 'gleich', wenn: k => { const p = gleich(k, 40); return !!p && !mitGemacht(p, k) && m(k).versprochen !== p.id; }, sagt: k => { const p = gleich(k, 40); return `In ${Math.ceil(minuten(p.um) - k.l.min)} Minuten ${p.name}! ${p.wo}! Du siehst aus wie jemand, der das kann.`; }, wahl: [...JANEIN, ...A_WAHL.slice(0, 1), STEMPEL_ALBUM] },
];
const FREI = { einmal: RUHE };
const A_NAH = [
  { wenn: { alle: [FREI, k => { const p = offenJetzt(k); return !!p && !dabei(p, k) && (m(k).nein || 0) >= 3; }] }, r: 8, kommt: true, bleibt: 14, einmal: 'besuch', sagt: ['Dreimal Nein heißt bei mir Ja!', 'Du schon wieder! Ich auch schon wieder!', 'Ich gebe nicht auf! Das steht in meinem Vertrag!'], wirkung: { merkeBei: { [ANIM]: { nach: '+1' } } } },
  { wenn: { alle: [FREI, k => { const p = offenJetzt(k); return !!p && !dabei(p, k); }] }, r: 7, kommt: true, bleibt: 12, einmal: 'besuch', sagt: ['Du! Ja, du! Nicht umdrehen!', 'Wir haben schon angefangen! Komm!', 'Da fehlt noch einer! Rate mal, wer!'] },
  { wenn: { alle: [FREI, k => { const p = gleich(k, 40); return !!p && !mitGemacht(p, k); }] }, r: 6, kommt: true, bleibt: 10, einmal: 'besuch', sagt: k => [`Gleich: ${gleich(k, 40).name}! Und du?`.slice(0, 60), 'Hast du kurz Zeit? Du hast Urlaub. Also ja.', 'Du bist genau, was mir fehlt!'][(m(k).n || 0) % 3] },
  { wenn: heute(RUHE), r: 4, sagt: ['Ich sehe niemanden. Hier ist niemand.', '(pfeift und schaut in den Himmel)'], einmal: 'besuch' },
  { wenn: { traegt: 'gaeste-teamshirt' }, r: 4, sagt: 'Kollege! Du bist zu spät! Wie ich!', wirkung: { laune: 2 } },
  { wenn: { zustand: 'gaeste-blamiert' }, r: 5, sagt: 'APPLAUS für unseren Helden! Lauter!', wirkung: { effekt: { art: 'jubelt', gruppe: true, r: 6 } } },
  { wenn: { traegt: 'gaeste-pokal' }, r: 5, sagt: 'Der CHAMPION! Macht Platz! Macht Lärm!', wirkung: { laune: 3 } },
  { wenn: { traegt: 'gaeste-fluegel' }, r: 4, sagt: 'Schwimmflügel! Endlich nimmt es einer ernst!' },
  { wenn: { zustand: 'verkatert' }, r: 4, sagt: 'Kater? Den joggen wir weg! Im Wasser!' },
  { r: 4, sagt: ['HOLA! Wie geht es uns? Ich höre nichts!', 'Lächeln! Es ist Urlaub! LÄCHELN!'], einmal: 'tag' },
];
const A_PLAUSCH = [['Hast du noch Stimme?', '(krächzt)', 'Super. Zwei Stunden noch.'], ['Wie viele heute?', 'Vierzehn und ein Kind.', 'Schreib zwanzig.'], ['Wo ist das Krokodil?', 'Trinkt.', 'Mit dem Kopf auf?', 'Durch die Nase.'],
  { wenn: { wetter: 'regen' }, zeilen: ['Regen!', 'Dann machen wir es drinnen.', 'Alles?', 'ALLES.'] }];
const alarm = (ort, sag) => ({ wenn: { ereignis: 'weltlauf-feueralarm' }, ort, als: { bewegt: 'winkt' }, tut: 'macht beim Feueralarm Stimmung am Sammelplatz', sag });
const animateur = (id, name, hemd, x) => figur({ id, name, zeigName: true, n: 1, tags: ['personal', 'animateur', ...(x.tags || [])], look: { hemd, hose: '#FFFFFF', hut: 'kappe', ...x.look }, vor: A_VOR, wahl: A_WAHL, nah: A_NAH, plausch: A_PLAUSCH, sonst: 'Und ALLE!', warte: ['Gleich! Gleich geht es los! Ich spüre es! Spürst du es? Stell dich da hin!', 'Noch ein paar Minuten. Ich zähle die Leute. Ich zähle dich schon mit.'], frueher: 12,
  ueberall: [alarm(x.sammel, ['Alle da? Dann nutzen wir die Zeit! Wer kennt den Ententanz?', 'Das ist keine Übung! Doch, das ist eine Übung! Arme hoch!'])], plan: x.plan });

// Im Theater stehen alle vor der Bühne, nicht darauf: Das gebackene Dach der Bühne liegt über den Figuren und verdeckt sie
// ---------- Paco (Chef der Animation, bei jedem Programmpunkt), Lola (Wasser und Tanz), Enzo (White Island), Mila (Kinder) ----------
const P = 'gaeste-animateur', wo = id => PROGRAMM.find(p => p.id === id).stelle.ort;
const PACO = animateur(P, 'Paco', '#F2994A', { sammel: 'vorfahrt-palace', plan: [WEG('05:30'),
  { von: '07:20', ort: 'personal.personalraum', platz: 'spind', tut: 'zieht im Personalraum das orange Hemd an', sag: ['Noch bin ich privat. Privat bin ich sehr still. … So. HOLA!', 'Drei Hemden, alle orange. Mehr brauche ich nicht. Mehr habe ich nicht.'] },
  ...wetter('07:50', { ort: 'volleyball', als: { hand: 'ball' }, tut: 'legt am Strand Matten aus', sag: 'Zwanzig Matten. Es kommen sechs. Ich lege immer zwanzig. Das ist Glaube.' }, { ort: 'lobby-palace.salinas', tut: 'schiebt in der Halle Sofas zur Seite', sag: 'Die Sofas müssen weg. Die Leute auf den Sofas auch. Ich frage nur bei den Leuten.' }),
  bei('08:15', 'gaeste-fruehsport', { ort: 'volleyball', als: { bewegt: 'winkt' }, tut: 'leitet die Strandgymnastik', sag: ['Und links! Und rechts! Und bitte nicht auf die Möwe!', 'Atmen! Ihr dürft atmen! Das ist im Preis drin!'] }),
  ...wetter('08:55', { runde: ['la-sal-terrasse', 'lobby-palace.salinas', 'platz-lobby-west'], takt: 20, als: { hand: 'klemmbrett' }, tut: 'wirbt beim Frühstück für das Programm', sag: { 'la-sal-terrasse': 'Beim Frühstück können sie nicht weglaufen. Sie haben Teller.', 'lobby-palace.salinas': 'In der Halle verstecken sie sich hinter Zeitungen. Ich sehe die Füße.', 'platz-lobby-west': 'Hier müssen alle vorbei. Deshalb stehe ich hier. Taktik.' } },
    { runde: ['lobby-palace.salinas', 'la-sal.tische-ost'], takt: 25, als: { hand: 'klemmbrett' }, tut: 'wirbt bei Regen drinnen', sag: { 'lobby-palace.salinas': 'Regen ist gut für mich. Alle sitzen. Keiner hat eine Ausrede.', 'la-sal.tische-ost': 'Wer beim Rührei Nein sagt, meint das Rührei.' } }),
  ...['bogenschiessen', 'boccia', 'minigolf'].map(z => bei('09:50', `gaeste-${z}`, { ort: wo(`gaeste-${z}`), als: { hand: 'klemmbrett' }, tut: `leitet ${{ bogenschiessen: 'das Bogenschießen', boccia: 'die Boccia-Runde', minigolf: 'das Minigolf-Turnier' }[z]}`,
    sag: { bogenschiessen: ['Hinter der Linie bleiben! Die Linie ist die im Gras. Die unsichtbare.', 'Ich stehe hinter der Scheibe. Nein! NEBEN der Scheibe! WARTEN!'], boccia: ['Ich messe nach. Er misst auch nach. Wir haben verschiedene Maßbänder.', 'Bei Boccia schreit keiner. Es ist furchtbar.'], minigolf: ['Sechs Bahnen, elf Familien, ein Pokal. Es wird Tränen geben. Meistens bei den Vätern.', 'Wer den Vulkan trifft, darf ihn behalten. Nein, das war ein Scherz. NEIN, stell ihn hin!'] }[z] })),
  { von: '10:50', ort: 'lobby-palace.salinas', tut: 'sucht in der Halle nach Freiwilligen', sag: 'Ein Freiwilliger ist einer, der zu langsam aufsteht.' },
  bei('10:52', 'gaeste-wassergymnastik', { ort: 'pool-palace', platz: 'einstieg', als: { bewegt: 'winkt' }, tut: 'feuert vom Beckenrand die Wassergymnastik an', sag: ['Ich mache die Musik. Lola macht den Rest. So bleibt mein Hemd trocken.', 'Höher! Höher! Die Dame hinten, das war perfekt! War das ein Krampf? Trotzdem perfekt!'] }),
  bei('10:52', 'gaeste-trockengym', { ort: 'lobby-palace.salinas', als: { bewegt: 'winkt' }, tut: 'leitet die Gymnastik ohne Wasser', sag: ['Stellt euch das Wasser vor! Wärmer! Noch wärmer! Zu warm!', 'Das Klavier ist kein Geländer! Danke!'] }),
  { von: '11:45', ort: 'personal.personalraum', platz: 'sitz', als: { hand: 'glas' }, tut: 'gurgelt im Personalraum mit Kamillentee', sag: ['(flüstert) Pause. Stimme. Bitte leise.', '(flüstert) Ich rede hier hinten nie. Die anderen mögen mich deshalb.'] },
  ...wetter('13:00', { runde: ['pool-palace', 'bossa', 'pool-ovalada', 'shake-it'], takt: 22, als: { hand: 'klemmbrett' }, tut: 'jagt am Pool nach Mitspielern', sag: { 'pool-palace': 'Wer die Augen zumacht, schläft nicht. Er hofft.', bossa: 'An der Poolbar sagen alle Ja. Es kommt nur keiner.', 'pool-ovalada': 'Am ovalen Pool sagen sie „vielleicht“. Vielleicht ist mein Lieblingswort.', 'shake-it': 'Sieben in rosa Hemden. Die machen alles mit. Das ist das Problem.' } },
    { runde: ['lobby-palace.salinas', 'lobby-palace.sitzgruppe', 'xtra-time'], takt: 25, als: { hand: 'klemmbrett' }, tut: 'jagt in der Lobby nach Mitspielern', sag: { 'lobby-palace.salinas': 'Bei Regen habe ich zweihundert Leute in einer Halle. Das ist mein Weihnachten.', 'lobby-palace.sitzgruppe': 'Die Neuen wissen noch nicht, dass man wegguckt. Schnell.', 'xtra-time': 'In der Sportsbar frage ich nur, wer Dart spielt. Dann stehen alle auf.' } }),
  bei('14:22', 'gaeste-arschbombe', { ort: 'pool-palace', platz: 'einstieg', als: { hand: 'klemmbrett', bewegt: 'jubelt' }, tut: 'moderiert den Arschbomben-Wettbewerb', sag: ['Haltung: sieben. Welle: neun. Würde: wir geben keine Punkte für Würde.', 'Reihe eins, bitte die Handtücher festhalten! Ach so. Da ist ja keiner.'] }),
  bei('15:25', 'gaeste-dart', { ort: 'xtra-time.billard', als: { hand: 'klemmbrett' }, tut: 'zählt beim Dartturnier die Punkte', sag: ['Auf Englisch zählen, rückwärts, bei Lärm. Dafür habe ich studiert.', 'Der Pfeil im Kicker zählt nicht. Der im Fernseher auch nicht. Der im Dave … Moment.'] }),
  bei('16:05', 'gaeste-volleyball', { ort: 'volleyball', als: { hand: 'ball', bewegt: 'winkt' }, tut: 'pfeift das Volleyballspiel', sag: ['Vierzehn zu zwölf! Oder zwölf zu vierzehn! Weiter!', 'Kopfball ist erlaubt. Seit gestern. Ich hatte keine Wahl.'] }),
  bei('16:05', 'gaeste-aquajogging', { ort: 'pool-ovalada', platz: 'einstieg', als: { bewegt: 'winkt' }, tut: 'zählt am Beckenrand Aquajogger', sag: 'Und lauft! Und lauft! Ihr seid schon … genau da, wo ihr wart! Großartig!' }),
  ...wetter('16:50', { ort: 'platz-lobby-west', als: { hand: 'tasche' }, tut: 'schleppt Bingokarten in die Lobby', sag: 'Zweihundert Bingokarten und acht Stifte. Um die Stifte gibt es Streit. Jedes Mal.' }, { ort: 'lobby-palace.lounge', als: { hand: 'tasche' }, tut: 'sortiert Bingokarten', sag: 'Karte dreizehn will keiner. Karte dreizehn hat gestern gewonnen. Will trotzdem keiner.' }),
  bei('17:10', 'gaeste-bingo', { ort: 'lobby-palace.buehne', platz: 'buehne', als: { hand: 'klemmbrett' }, tut: 'dreht beim Bingo die Trommel', sag: ['Ich ziehe. Sie starren. Es ist der stillste Raum der Insel.', 'Die Dame ganz vorn hat fünf Karten. Und einen Talisman. Und einen Ersatztalisman.'] }),
  bei('17:55', 'gaeste-tanzkurs', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'zählt beim Tanzkurs den Takt', sag: ['Eins, zwei, drei, Hüfte! Eins, zwei, drei … das war das Knie!', 'Die Rentner tanzen Foxtrott. Ich sage nichts. Es sieht besser aus als Salsa.'] }),
  bei('17:55', 'gaeste-tanzkurs', { ort: 'lobby-palace.buehne', als: { bewegt: 'tanzt' }, tut: 'zählt beim Tanzkurs in der Halle den Takt', sag: 'Drinnen hallt es. Jede Eins ist zweimal da. Die Leute tanzen beide.' }),
  { von: '18:35', ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst zehn Minuten und winkt dabei', sag: ['Ich esse. Ich winke. Ich esse. Das geht gleichzeitig. Guck.', 'Beim Essen setze ich mich zu denen, die heute Nein gesagt haben. Zufall.'] },
  ...wetter('19:15', { ort: 'the-stage', als: { hand: 'tablett' }, tut: 'stellt im Theater die Bühne um', sag: 'Vier Teller zum Jonglieren. Gestern waren es fünf.' }, { ort: 'lobby-palace.buehne', tut: 'rückt in der Halle das Klavier', sag: 'Bei Regen ist die Show hier. Ohne Feuer. Das war der Kompromiss.' }),
  ...wetter('20:00', { ort: 'the-stage', als: { bewegt: 'winkt' }, tut: 'heizt im Theater das Publikum an', sag: ['Seid ihr da? Ich höre nichts! SEID IHR … danke, das reicht, die Kinder schlafen!', 'Gleich brauche ich einen Freiwilligen. Alle gucken jetzt auf ihre Schuhe. Herrlich.'] }, { ort: 'lobby-palace.salinas', als: { bewegt: 'winkt' }, tut: 'macht am Regenabend Stimmung in der Halle', sag: 'Draußen Weltuntergang, drinnen Polonaise. Wer will nach vorn?' }),
  bei('21:35', 'gaeste-quiz', { ort: 'lobby-palace.buehne', platz: 'buehne', als: { hand: 'klemmbrett' }, tut: 'stellt beim Quiz die Fragen', sag: ['Die Antwort ist nicht Geoff Hurst. Es ist NIE Geoff Hurst.', 'Handys weg! Ich sehe das Leuchten in den Gesichtern! Das ist kein Glück, das ist ein Bildschirm!'] }),
  { von: '22:35', ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'glas' }, tut: 'sitzt nach Feierabend still an der Bar', sag: ['(leise) Ein Wasser. Bitte nicht klatschen.', '(leise) Morgen um Viertel nach acht. Kommst du? … Du musst nicht. … Doch.'] },
  WEG('23:30')] });
const LOLA = animateur(`${P}-lola`, 'Lola', '#F28FB0', { sammel: 'vorfahrt-palace', look: { haar: '#3A2A1E', hut: '' }, plan: [WEG('05:30'),
  ...wetter('08:40', { ort: 'pool-palace', als: { hand: 'tasche' }, tut: 'pustet am Pool Schaumstoffnudeln trocken', sag: 'Zwanzig Nudeln. Achtzehn sind noch da. Zwei treiben Richtung Afrika.' }, { ort: 'gym.freihanteln', als: { bewegt: 'wippt' }, tut: 'übt bei Regen im Fitnessraum die Schritte', sag: 'Bei Regen übe ich vor dem Spiegel. Der Spiegel macht mit. Als Einziger.' }),
  ...wetter('09:40', { runde: ['pool-palace', 'kinderpool-palace', 'bossa'], takt: 22, als: { hand: 'klemmbrett' }, tut: 'sammelt am Pool Anmeldungen für elf Uhr', sag: { 'pool-palace': 'Vierzehn Badekappen haben zugesagt. Die Badekappen kommen immer.', 'kinderpool-palace': 'Die Mütter wollen. Die Kinder lassen sie nicht. Klassiker.', bossa: 'An der Bar sagen sie: „Nach dem hier.“ Seit Montag.' } }, { ort: 'lobby-palace.salinas', als: { hand: 'klemmbrett' }, tut: 'sammelt in der Halle Anmeldungen', sag: 'Gymnastik ohne Wasser. Die Hälfte fragt, wo das Wasser ist. Draußen. Überall.' }),
  bei('10:55', 'gaeste-wassergymnastik', { ort: 'pool-palace', im: 'wasser', als: { bewegt: 'winkt' }, tut: 'macht im Becken die Wassergymnastik vor', sag: ['Und hoch! Und runter! Und du da, das ist die Poolbar, dreh dich um!', 'Im Wasser wiegt jeder nur ein Zehntel. Das sage ich zuerst. Dann kommen alle rein.'] }),
  bei('10:55', 'gaeste-trockengym', { ort: 'lobby-palace.buehne', platz: 'buehne', als: { bewegt: 'winkt' }, tut: 'macht auf der Bühne die Gymnastik vor', sag: 'Arme wie im Wasser! Langsam! LANGSAM! Du ertrinkst nicht, du stehst neben einem Sofa!' }),
  { von: '11:45', ort: 'personal.personalraum', platz: 'sitz', als: { hand: 'glas' }, tut: 'föhnt sich im Personalraum die Haare', sag: ['Achtmal nass am Tag. Mein Haar hat gekündigt.', 'Zwanzig Minuten trocken sein. Das ist mein Hobby.'] },
  ...wetter('13:30', { runde: ['strand-palace', 'strand-mitte', 'garten-palace'], takt: 25, als: { hand: 'klemmbrett' }, tut: 'wirbt am Strand für den Nachmittag', sag: { 'strand-palace': 'Am Strand stellen sie sich schlafend. Ich setze mich daneben. Ich habe Zeit.', 'strand-mitte': 'Hier hinten denken sie, die Animation endet am Volleyballnetz. Süß.', 'garten-palace': 'Im Garten sitzt der Leser. Er hat gesagt: „Nein.“ Er hat dabei nicht aufgesehen. Profi.' } }, { ort: 'lobby-palace.lounge', als: { hand: 'klemmbrett' }, tut: 'malt in der Lounge Plakate', sag: '„TANZKURS“. Mit drei Ausrufezeichen. Paco sagt, vier wären aufdringlich.' }),
  bei('16:10', 'gaeste-aquajogging', { ort: 'pool-ovalada', im: 'wasser', als: { bewegt: 'winkt' }, tut: 'joggt im Wasser vorneweg', sag: ['Knie hoch! Wer den Boden berührt, holt mir einen Saft!', 'Der mit der Stoppuhr überholt mich gleich wieder. Er meint das ernst. Ich nicht.'] }),
  ...wetter('17:00', { ort: 'the-stage', als: { bewegt: 'tanzt' }, tut: 'probt im leeren Theater', sag: 'Tausend leere Stühle. Mein bestes Publikum. Keiner hustet.' }, { ort: 'lobby-palace.buehne', als: { bewegt: 'tanzt' }, tut: 'probt neben dem Klavier', sag: 'Zwischen Klavier und Palme sind es zwei Schritte. Salsa braucht drei.' }),
  bei('17:55', 'gaeste-tanzkurs', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'zeigt beim Tanzkurs die Schritte', sag: ['Die Hüfte weiß es schon. Der Kopf stört nur.', 'Ich brauche einen Partner. Paco zählt nicht. Paco zählt nur laut.'] }),
  bei('17:55', 'gaeste-tanzkurs', { ort: 'lobby-palace.buehne', platz: 'buehne', als: { bewegt: 'tanzt' }, tut: 'zeigt in der Halle die Tanzschritte', sag: 'Nasse Schuhe, glatter Marmor. Heute lernen wir die Rutschversion.' }),
  { von: '18:40', ort: 'personal.personalraum', platz: 'spind', tut: 'zieht im Personalraum das Glitzerkostüm an', sag: 'Vierhundert Pailletten. Im Sommer sind es im Oktober noch zweihundert.' },
  ...wetter('19:30', { ort: 'the-stage', als: { bewegt: 'tanzt' }, tut: 'tanzt abends im Theater', sag: ['Drei Kostüme, zwei Minuten zum Umziehen, ein Reißverschluss, der klemmt.', 'Die erste Reihe kennt die Choreografie. Sie zählt mit. Laut.'] }, { ort: 'lobby-palace.buehne', als: { bewegt: 'tanzt' }, tut: 'tanzt am Regenabend in der Halle', sag: 'Tanzfläche: vier Quadratmeter. Publikum: alle.' }),
  { von: '22:00', ort: 'lobby-palace.lounge', platz: 'sitz', wenn: { wetter: ['regen', 'flut'] }, als: { hand: 'glas' }, tut: 'sitzt nach der Show ohne Schuhe in der Lounge', sag: 'Draußen steht die Gavina unter Wasser. Hier steht nur mein Glas.' },
  { von: '22:00', ort: 'gavina', platz: 'sitz', als: { hand: 'glas' }, tut: 'sitzt nach der Show ohne Schuhe an der Gavina', sag: 'Meine Füße sind seit einer Stunde im Feierabend. Ich komme nach.' },
  WEG('23:00')] });
const ENZO = animateur(`${P}-enzo`, 'Enzo', '#3FC1B0', { sammel: 'vorfahrt-white-island', plan: [WEG('05:30'),
  { von: '09:00', ort: 'savina.halle', als: { hand: 'klemmbrett' }, tut: 'hängt in White Island das Tagesprogramm auf', sag: ['White Island hat auch Animation. Sie besteht aus mir.', 'Ich hänge das Programm auf Augenhöhe. Auf Kinderaugenhöhe. Die ziehen die Eltern her.'] },
  ...wetter('09:40', { runde: ['pool-white-island', 'sa-figuera', 'olivera'], takt: 25, als: { hand: 'klemmbrett' }, tut: 'dreht am White-Island-Pool seine Werberunde', sag: { 'pool-white-island': 'Vier Reihen Liegen. In Reihe vier glauben sie, ich komme nicht so weit.', 'sa-figuera': 'Unter dem Feigenbaum frage ich leise. Man fällt sonst auf Feigen aus.', olivera: 'Die Engländer hier sagen „maybe later, mate“. Ich schreibe: zwölf Zusagen.' } }, { ort: 'savina.savina', als: { hand: 'klemmbrett' }, tut: 'macht in der Savina-Bar ein Regenquiz', sag: 'Regenquiz. Erste Frage: Wann hört es auf? Keine zweite Frage.' }),
  { von: '13:00', ort: 'savina.savina', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst in der Savina-Bar ein Sandwich', sag: 'Paco isst nie. Ich esse. Deshalb bin ich der Ruhige.' },
  ...wetter('13:45', { runde: ['garten-white-island', 'minigolf', 'strand-ost'], takt: 30, als: { hand: 'ball' }, tut: 'sucht einen Gegner für irgendwas', sag: { 'garten-white-island': 'Hier liegen sie im Gras und tun, als wären sie Gras.', minigolf: 'Ich trainiere für Sonntag. Der Vulkan führt.', 'strand-ost': 'Ich habe einen Ball, zwei Schläger und keine Freunde. Noch nicht.' } }, { ort: 'savina.halle', als: { hand: 'ball' }, tut: 'spielt in der Halle Ball gegen die Wand', sag: 'Die Wand spielt sauber zurück. Besser als die meisten.' }),
  bei('16:10', 'gaeste-volleyball', { ort: 'volleyball', als: { bewegt: 'jubelt' }, tut: 'spielt beim Volleyball auf der schwächeren Seite', sag: ['Ich spiele immer bei denen, die verlieren. Das ist mein Beruf. Und mein Schicksal.', 'Guter Ball! Falsche Richtung! Trotzdem guter Ball!'] }),
  { von: '17:15', ort: 'savina.halle', als: { hand: 'klemmbrett' }, tut: 'schreibt die Liste für morgen', sag: 'Morgen kommen achtzehn. Auf der Liste. In echt kommen vier und ein Hund.' },
  { von: '18:45', ort: 'sa-prunera', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst bei den Familien mit', sag: 'Ich setze mich dazu, dann kennen sie mich, dann können sie morgen nicht Nein sagen.' },
  ...wetter('20:00', { ort: 'pool-white-island', als: { bewegt: 'tanzt' }, tut: 'macht am Pool von White Island die Abendmusik', sag: 'Eine Box, drei Lieder, ein Paar, das tanzt. Das ist mein Festival.' }, { ort: 'savina.savina', als: { bewegt: 'tanzt' }, tut: 'macht in der Savina-Bar die Abendmusik', sag: 'Gegen das Fußballspiel anzutanzen ist Leistungssport.' }),
  WEG('22:00')] });
const MILA = animateur(`${P}-mila`, 'Mila', '#9B6BDF', { sammel: 'kinder-terrasse', tags: ['kinder'], look: { haar: '#C9A24A' }, plan: [WEG('05:30'),
  { von: '09:00', ort: 'kids.baby-club', als: { hand: 'klemmbrett' }, tut: 'nimmt im Kinderclub Kinder an', sag: ['Name, Zimmer, Allergien, beißt es? Die letzte Frage ist neu.', 'Manche Eltern sind schon weg, bevor ich „Hallo“ sage. Man sieht nur noch Staub.'] },
  { von: '10:15', ort: 'kids.mini-club', als: { hand: 'eimer' }, tut: 'bastelt mit elf Kindern Quallen', sag: ['Quallen aus Papptellern. Elf Stück. Eine hat Zähne. Die ist von Finn-Luca.', 'Kleber im Haar. Nicht in meinem. Doch, auch in meinem.'] },
  ...wetter('11:45', { runde: ['spielplatz', 'wasserpark', 'kinder-liegewiese'], takt: 22, als: { bewegt: 'winkt' }, tut: 'zieht mit den Kindern über den Spielplatz', sag: { spielplatz: 'Zwölf Kinder, elf Mützen. Ich zähle Mützen. Das ist ein Fehler.', wasserpark: 'Die Rutsche ist ein Fisch. Vorn rein, hinten raus. Die Kinder finden das lustig. Alle vierzig Mal.', 'kinder-liegewiese': 'Hier ruhen wir uns aus. Sage ich. Sie bauen gerade einen Turm aus Liegen.' } }, { ort: 'kids.junior-club', tut: 'spielt mit den Kindern Reise nach Jerusalem', sag: 'Acht Stühle, neun Kinder, ein Drama.' }),
  { von: '13:30', ort: 'personal.personalraum', platz: 'sitz', tut: 'sitzt im Personalraum und hört einfach nur nichts', sag: ['Hören Sie das? Ich auch nicht. Wunderschön.', 'Noch acht Minuten Stille. Ich spare sie mir auf.'] },
  ...wetter('14:15', { ort: 'kinderpool-palace', als: { bewegt: 'winkt' }, tut: 'verteilt am Kinderbecken Schwimmflügel', sag: ['Größe zwei, orange, quietscht. Wer keine will, bekommt zwei Paar.', 'Alle Kinder im Wasser. Alle Väter an der Poolbar. Zufällig.'] }, { ort: 'kids.baby-club', tut: 'liest im Kinderclub vor', sag: 'Das Krokodil, das keine Zähne putzen wollte. Zum vierten Mal. Heute.' }),
  bei('15:15', 'strand-minidisco', { ort: 'the-stage', wenn: SONNE, als: { bewegt: 'tanzt' }, tut: 'tanzt bei der Minidisco vor', sag: ['Hände hoch, Popo runter, drehen! Die Väter hinten auch! ICH SEHE EUCH!', 'Vierzig Kinder, ein Lied, keine Fluchtwege.'] }),
  { von: '17:00', ort: 'kids.anmeldung', als: { hand: 'klemmbrett' }, tut: 'gibt die Kinder wieder ab', sag: ['Zwölf angenommen, zwölf abgegeben. Ob es dieselben sind, klären die Eltern.', 'Um fünf ist Abholung. Um halb sechs rufe ich an der Poolbar an.'] },
  { von: '18:15', ort: 'kids.mini-club', als: { hand: 'besen' }, tut: 'fegt im Kinderclub Glitzer zusammen', sag: 'Glitzer geht nie weg. Ich habe noch welchen von 2022.' },
  WEG('19:15')] });
MILA.rede = [{ id: 'fluegel', wenn: { nie: 'gaeste-fluegel-da', tut: ['verteilt am Kinderbecken Schwimmflügel', 'nimmt im Kinderclub Kinder an', 'gibt die Kinder wieder ab'] }, sagt: 'Wie alt ist das Kind? … Ach, SIE. Ich hätte noch Größe zwei.', wahl: [
  { text: 'Schwimmflügel nehmen und anziehen', dauert: 2, sagt: 'Orange steht Ihnen. Bitte nicht in die Sonne legen, die quietschen dann.', wirkung: { gib: { 'gaeste-fluegel': 1 }, trage: 'gaeste-fluegel', nie: 'gaeste-fluegel-da', laune: 3 } }, { text: 'Ich kann schwimmen.', sagt: 'Das sagen die Väter alle. Dann rutschen sie.' }] }, ...MILA.rede];

// ---------- Kroko, das Maskottchen: sagt nichts, schwitzt, kommt trotzdem ----------
const DRIN = { merk: { [`${KROKO}.stimme`]: 1 } };
const KROK = figur({ id: KROKO, name: 'Kroko', zeigName: true, n: 1, tags: ['personal', 'animateur', 'maskottchen'], bild: BILD('kroko'), sonst: '(Das Krokodil winkt.)',
  ueberall: [alarm('vorfahrt-palace', '(Das Krokodil zählt durch. Mit vier Fingern. Es kommt bis vier.)')],
  vor: [{ id: 'freund', wenn: { merk: { [`${KROKO}.wasser`]: 1 } }, einmal: 'tag', sagt: '(Aus dem Maul kommt eine Hand und gibt dir einen Chip.) „Danke für das Wasser neulich. Nicht weitersagen. Krokodile reden nicht.“', wirkung: { gib: { 'gaeste-chip': 1 } } }],
  wahl: [
    { text: 'Umarmen', wenn: { einmal: 'gaeste-umarmung-heute' }, sagt: ['Weich. Warm. Sehr warm. Es tropft. Es ist kein Wasser.', 'Das Krokodil lässt nicht los. Es braucht das auch.'], wirkung: { laune: 6, nass: 8, einmal: 'gaeste-umarmung-heute', effekt: { art: 'steigt', was: 'herz' }, merkeBei: { [KROKO]: { umarmt: '+1' } } } },
    { text: 'Ein Foto mit Kroko', dauert: 2, wenn: { nicht: { gesammelt: { 'gaeste-stempel': 'gaeste-stempel-kroko' } } }, sagt: 'Klick. Auf dem Bild lächelt nur einer. Es ist das Krokodil. Es kann nicht anders.', wirkung: { sammle: { 'gaeste-stempel': 'gaeste-stempel-kroko' }, effekt: { art: 'blitzt' }, laune: 3 } },
    { text: 'Da ist doch jemand drin.', wenn: { nicht: DRIN }, sagt: '(Pause. Dann, sehr leise:) „Semesterferien. BWL. Es sind sechzig Grad hier drin. Bitte sagen Sie nichts den Kindern.“', wirkung: { merkeBei: { [KROKO]: { stimme: 1 } } } },
    { text: 'Ein kaltes Dosenbier durch das Maul reichen', wenn: { hat: 'dosenbier', ...DRIN }, kostet: { dosenbier: 1 }, sagt: '(Zisch. Schluck. Stille.) „Sie sind ein guter Mensch. Wenn Sie mal etwas brauchen: Vor einem Krokodil hat hier jeder Respekt.“', wirkung: { merkeBei: { [KROKO]: { wasser: '+1' } }, laune: 3 } },
    { text: 'Lenk heute mal die Security ab', wenn: { merk: { [`${KROKO}.wasser`]: 1 }, einmal: 'gaeste-security-blind' }, sagt: '(Das Krokodil hebt den Daumen. Es geht zur Security und umarmt sie. Lange.) Heute guckt da keiner mehr.', wirkung: { einmal: 'gaeste-security-blind', merkeBei: { [SC]: { umarmt: '+1' } }, tagebuch: 'Ein Krokodil hat die Security umarmt. Für uns. Heute sind wir Luft.' } }],
  nah: [
    { wenn: heute(RUHE), r: 6, kommt: true, bleibt: 15, sagt: '(Es hat nichts unterschrieben.)', einmal: 'besuch' },
    { wenn: { traegt: 'gaeste-krokodil' }, r: 5, kommt: true, sagt: '(Es erkennt ein Familienmitglied.)', einmal: 'besuch', wirkung: { effekt: { art: 'steigt', was: 'herz' } } },
    { wenn: { merk: { [`${KROKO}.wasser`]: 1 } }, r: 5, kommt: true, sagt: '(Daumen hoch. Beide.)', einmal: 'tag' },
    { r: 4, kommt: true, bleibt: 7, sagt: ['(winkt)', '(winkt mit beiden Armen)', '(will eine Umarmung)'], einmal: 'tag' }],
  plausch: [['(winkt)', 'Der ist gruselig, oder?', '(winkt langsamer)']],
  plan: [WEG('05:30'),
    { von: '09:30', ort: 'kids.anmeldung', tut: 'steht im Kinderclub neben sich selbst aus Plastik', sag: ['(Neben ihm steht ein Krokodil aus Plastik. Man muss zweimal hinsehen, wer schwitzt.)', '(Es winkt. Ein Kind weint. Es winkt weiter.)'] },
    ...wetter('10:30', { runde: ['kinderpool-palace', 'pool-palace', 'kinder-terrasse'], takt: 25, tut: 'winkt am Pool', sag: { 'kinderpool-palace': '(Es darf nicht ins Wasser. Es saugt sich voll. Das stand 2021 im Unfallbericht.)', 'pool-palace': '(Es legt sich auf eine Liege in Reihe eins. Auf ein Handtuch. Niemand traut sich, etwas zu sagen.)', 'kinder-terrasse': '(Es gibt High Five. Mit vier Fingern.)' } }, { ort: 'lobby-palace.sitzgruppe', tut: 'winkt bei Regen in der Lobby', sag: '(Es steht neben der Rezeption und winkt den Neuen. Zwei drehen wieder um.)' }),
    { von: '12:45', ort: 'personal.anlieferung', tut: 'steht mit offenem Maul im Schatten der Anlieferung', sag: ['(Aus dem Maul dampft es.) „Bitte. Nur fünf Minuten.“', '(Eine Katze sitzt daneben. Sie traut dem Frieden nicht.)'] },
    ...wetter('14:20', { ort: 'strand-palace', tut: 'gräbt am Strand mit Kindern ein Loch', sag: '(Die Kinder graben es ein. Bis zum Hals. Es winkt mit dem Schwanz.)' }, { ort: 'kids.mini-club', tut: 'spielt bei Regen Verstecken', sag: '(Es versteckt sich hinter einer Staffelei. Man sieht alles.)' }),
    bei('15:20', 'strand-minidisco', { ort: 'the-stage', wenn: SONNE, tut: 'tanzt bei der Minidisco', sag: '(Es kann drei Schritte. Es macht sie alle gleichzeitig.)' }),
    { von: '17:30', ort: 'lobby-palace.salinas', tut: 'verabschiedet sich in der Halle von jedem einzeln', sag: '(Es verbeugt sich. Der Kopf bleibt unten. Jemand richtet ihn auf.)' },
    WEG('18:30')] });
export const figuren = [PACO, LOLA, ENZO, MILA, KROK];

// ---------- Ereignisse: der Wochenplan, mit Augenblicken darin (Wellen, Punktzahlen, Rufe aus dem Publikum) ----------
// Effekte mit was (Ball, Rauch, Note) stehen über at: Bei ort + platz filtert was die Stellen
const AUGENBLICKE = {
  wassergymnastik: [{ id: 'gaeste-wasserwelle', name: 'Arme hoch', n: 3, dauer: 2, wirkung: { effekt: [{ art: 'spritzt', ort: 'pool-palace', platz: 'einstieg', i: 0, n: 22, r: 3 }, { art: 'ruft', ort: 'pool-palace', platz: 'einstieg', i: 0, text: 'Und HOCH die Arme!' }] } }],
  trockengym: [{ id: 'gaeste-trockenwelle', name: 'Arme hoch ohne Wasser', n: 2, dauer: 2, wirkung: { effekt: { art: 'ruft', ort: 'lobby-palace.buehne', platz: 'buehne', text: 'Vorsicht, die Lampe!' } } }],
  arschbombe: [{ id: 'gaeste-bombe', name: 'Arschbombe', n: [4, 6], dauer: 2, wirkung: [{ wirkung: { effekt: [{ art: 'spritzt', ort: 'pool-palace', platz: 'einstieg', i: 1, n: 46, r: 5 }, { art: 'ruft', ort: 'pool-palace', platz: 'einstieg', i: 1, text: 'Neun Komma fünf!' }, { art: 'jubelt', ort: 'pool-palace', platz: 'einstieg', i: 1, r: 14 }] } }, { wenn: { ort: 'pool-palace' }, wirkung: { nass: 18, laune: 3 } }] }],
  bogenschiessen: [{ id: 'gaeste-pfeil-daneben', name: 'Pfeil daneben', n: 2, dauer: 2, wirkung: { effekt: { art: 'ruft', ort: 'multisport', platz: 'feld', text: 'KOPF RUNTER!' } } }],
  boccia: [{ id: 'gaeste-nachmessen', name: 'Nachmessen', n: 2, dauer: 2, wirkung: { effekt: { art: 'ruft', ort: 'volleyball', platz: 'feld', text: 'Zwei Millimeter!' } } }],
  minigolf: [{ id: 'gaeste-vulkan', name: 'Der Vulkan spuckt', n: 3, dauer: 2, wirkung: { effekt: [{ art: 'fliegt', at: [203, 138], was: 'ball', n: 2, pfuetze: false }, { art: 'steigt', at: [203, 138], was: 'rauch' }] } }],
  dart: [{ id: 'gaeste-dart-treffer', name: 'Treffer', n: [2, 4], dauer: 2, wirkung: [{ wirkung: { effekt: [{ art: 'ruft', ort: 'xtra-time.billard', text: 'ONE HUNDRED AND EIGHTY!' }, { art: 'jubelt', ort: 'xtra-time.billard', r: 8 }] } }, { wenn: { ort: 'xtra-time' }, wirkung: { laune: 3 } }] }],
  volleyball: [{ id: 'gaeste-ball-aus', name: 'Ball im Aus', n: 3, dauer: 2, wirkung: { effekt: [{ art: 'fliegt', at: [88, 179], was: 'ball', farbe: '#FFFFFF', n: 1, r: 6, pfuetze: false }, { art: 'ruft', ort: 'volleyball', platz: 'feld', text: 'Der war DRIN!' }] } }],
  bingo: [{ id: 'gaeste-bingo-ruf', name: 'Jemand ruft Bingo', n: 2, dauer: 2, wirkung: [{ wirkung: { effekt: [{ art: 'ruft', ort: 'lobby-palace.salinas', text: 'BINGO!' }, { art: 'jubelt', ort: 'lobby-palace.salinas', r: 5 }] } }, { wenn: { ort: 'lobby-palace.salinas' }, wirkung: { tagebuch: 'Jemand hat Bingo gerufen. Es war die Dame aus der ersten Reihe. Natürlich.' } }] }],
  quiz: [{ id: 'gaeste-quiz-ruf', name: 'England weiß es', n: 3, dauer: 2, wirkung: { effekt: { art: 'ruft', ort: 'lobby-palace.salinas', text: 'GEOFF HURST!' } } }],
  tanzkurs: [{ id: 'gaeste-hueftschwung', name: 'Hüfte', n: 3, dauer: 2, wirkung: { effekt: [{ art: 'steigt', at: [102, 82], was: 'note', n: 6 }, { art: 'steigt', karte: 'lobby-palace', at: [13, 12], was: 'note', n: 6 }] } }],
};
export const ereignisse = PROGRAMM.map(p => ({ id: p.id, name: p.name, text: p.text, tage: p.tage, um: p.um, dauer: p.dauer, ...(p.wenn && { wenn: p.wenn }), ...(AUGENBLICKE[p.kurz] && { darin: AUGENBLICKE[p.kurz].map(d => ({ ...d, wenn: p.wenn })) }), // Augenblicke erben die Wetterbedingung nicht von selbst
  wirkung: [{ wenn: { ort: p.stelle.ort.split('.')[0] }, wirkung: { ton: 'pfeifen', laune: 1 } }] }));
export const ansagen = [
  { phase: 'fruehstueck', text: k => { const p = naechstes(k); return p ? `Guten Morgen, Playa Rüther! Heute zuerst: ${p.name}, ${p.um} Uhr.` : 'Guten Morgen, Playa Rüther!'; } },
  { phase: 'mittag', wenn: { ort: ['pool-palace', 'pool-ovalada', 'pool-white-island'], wetter: ['regen', 'flut', 'aufzug'] }, text: 'Durchsage am Pool: „Hier ist jetzt zu. Gehen Sie hinein. Das ist das Programm.“' },
  { phase: 'mittag', wenn: { ort: ['pool-palace', 'pool-ovalada', 'pool-white-island'], wetter: 'klar' }, text: k => { const p = naechstes(k); return p ? `Durchsage am Pool: ${p.um} Uhr ${p.name}. Wer jetzt weghört, wird persönlich geholt.` : 'Durchsage am Pool: Für heute war es das. Bitte weiterliegen.'; } },
];

// ---------- Stempelkarte, Chips, Gewinne ----------
const stempel = (kurz, name, text, hinweis, x = {}) => ({ id: `gaeste-stempel-${kurz}`, name, text, hinweis, bild: BILD(`st-${kurz}`), ...x });
export const sammlungen = {
  'gaeste-stempel': { name: 'Stempelkarte', bild: BILD('stempelkarte'), text: 'Mitmachen gibt einen Stempel. Weglaufen gibt Paco.', eintraege: [
    stempel('fruehsport', 'Strandgymnastik', 'Arme gekreist. Vor neun.', 'Jeden Tag 08:15 am Volleyballfeld, bei Sonne.'), stempel('bogenschiessen', 'Bogenschießen', 'Drei Pfeile, ein Zaun.', 'Di, Do, Sa um 10:00 am Multisportplatz.'),
    stempel('boccia', 'Boccia', 'Gegen zwei Rentner und ein Maßband.', 'Mo, Mi, Fr um 10:00 im Sand am Volleyballfeld.'), stempel('minigolf', 'Minigolf-Turnier', 'Der Vulkan hat zugeschaut.', 'Sonntags um 10:00 hinter White Island.'),
    stempel('wassergymnastik', 'Wassergymnastik', 'Mit vierzehn Badekappen im Takt.', 'Jeden Tag um elf im Palace-Pool.'), stempel('trockengym', 'Gymnastik ohne Wasser', 'Das Wasser war nur gedacht.', 'Um elf in der Salinas-Halle, wenn es regnet.'),
    stempel('arschbombe', 'Arschbombe', 'Reihe eins war nass. Endlich.', 'Mi und Sa um 14:30 am Palace-Pool.'), stempel('dart', 'Dartturnier', 'Der Kicker hat jetzt Löcher.', 'Mo und Do um 15:30 im Xtra Time.'),
    stempel('aquajogging', 'Aquajogging', 'Strecke: null Meter.', 'Mo, Mi, Fr um 16:15 im ovalen Pool.'), stempel('volleyball', 'Beachvolleyball', 'Sand bis Weihnachten.', 'Di, Do, Sa, So um 16:15 am Strand.'),
    stempel('bingo', 'Bingo', 'Die erste Reihe hat genickt.', 'Mo, Mi, Fr, So um 17:15 in der Salinas-Halle.'), stempel('tanzkurs', 'Tanzkurs', 'Eins, zwei, drei, Hüfte.', 'Di, Do, Sa um 18:00 im Theater.'),
    stempel('quiz', 'Quizabend', 'Es war nicht Geoff Hurst.', 'Mo, Mi, Sa um 21:45 in der Salinas-Halle.'), stempel('kroko', 'Foto mit Kroko', 'Einer lächelt.', 'Es winkt am Pool und in der Lobby.'),
    stempel('blamage', 'Vor Publikum blamiert', 'Es gibt Zeugen. Und ein Video.', 'Passiert von selbst.', { geheim: true }), stempel('standhaft', 'Standhaft', 'Fünfmal Nein zu Paco.', 'Man muss es nur oft genug sagen.', { geheim: true })],
  belohnung: [{ ab: 3, text: 'Drei Stempel: drei Chips extra', wirkung: { gib: { 'gaeste-chip': 3 } } }, { ab: 6, text: 'Sechs Stempel: das Teamhemd (man hält dich für Personal)', wirkung: { gib: { 'gaeste-teamshirt': 1 }, tagebuch: 'Paco hat uns ein Teamhemd geschenkt. Jetzt fragen uns alle nach dem Weg.' } },
    { ab: 10, text: 'Zehn Stempel: 1.500 Sats und ein guter Ruf beim Personal', wirkung: { sats: 1500, ruf: { personal: 6 } } }, { alle: true, text: 'Alle Stempel: Ehrengast der Animation, goldenes Bändchen', wirkung: { band: 'gold', laune: 20, tagebuch: 'Die Stempelkarte ist voll. Paco hat geweint. Ins Megafon.' } }] },
};
export const dinge = {
  'gaeste-chip': { name: 'Animations-Chip', text: 'Gibt es fürs Mitmachen. Das Gewinnregal steht in der Salinas-Halle neben der Bühne.', stapel: 40, bild: BILD('chip') },
  'gaeste-ente': { name: 'Quietscheente', text: 'Guckt vorwurfsvoll. Kinder tauschen alles dagegen.', stapel: 5, bild: BILD('ente'), benutzen: { bleibt: true, wenn: { einmal: 'gaeste-quietsch-heute' }, sperre: 'Sie quietscht nicht mehr. Für heute hat sie alles gesagt.', wirkung: { laune: 3, einmal: 'gaeste-quietsch-heute', ton: [{ f: 900, f2: 1500, t: 0.12 }, { f: 1400, f2: 800, t: 0.14 }] }, sagt: 'Quietsch.' } },
  'gaeste-handtuchschwan': { name: 'Handtuch-Schwan', text: 'Zwei Handgriffe, ein Knick. Auseinandergefaltet ist er wieder ein Handtuch.', stapel: 3, bild: BILD('schwan'), benutzen: { wirkung: { gib: { handtuch: 1 } }, sagt: 'Aus dem Schwan wird ein Handtuch. Es fühlt sich falsch an.' } },
  'gaeste-blume': { name: 'Hibiskusblüte', text: 'Ist runtergefallen. Sagt der Gärtner. Das Personal freut sich darüber.', stapel: 3, bild: BILD('blume') },
  'gaeste-krimi': { name: 'Krimi', text: 'Der Gärtner war es. Man liest ihn trotzdem.', stapel: 1, bild: BILD('krimi'), benutzen: { bleibt: true, wenn: { einmal: 'gaeste-lesen-heute' }, sperre: 'Ein Kapitel am Tag. Sonst ist er durch, bevor der Urlaub vorbei ist.', wirkung: { erholung: 14, laune: 3, dauert: 20, einmal: 'gaeste-lesen-heute', zaehle: 'gaeste-kapitel' }, sagt: 'Ein Kapitel. Der Gärtner benimmt sich verdächtig.' } },
  'gaeste-teamshirt': { name: 'Teamhemd der Animation', text: 'Orange. Hinten steht TEAM. Neue Gäste halten einen für Personal, das Personal auch.', stapel: 1, bild: BILD('teamshirt'), platz: 'oben', tags: ['kittel'], zeichne: { form: 'hemd', farbe: '#F2994A' } },
  'gaeste-pokal': { name: 'Plastikpokal', text: '„Tagessieger“. Der Aufkleber löst sich.', stapel: 1, bild: BILD('pokal'), platz: 'hand', zeichne: { form: 'pokal', farbe: '#F2C94C' } },
  'gaeste-bademantel': { name: 'Bingo-Bademantel', text: 'Hauptgewinn. Einheitsgröße: zu groß. Ganz in Weiß.', stapel: 1, bild: BILD('bademantel'), platz: 'oben', tags: ['weiss', 'badesachen'], zeichne: { farbe: '#FFFFFF', bild: BILD('an-bademantel') } },
  'gaeste-krokodil': { name: 'Schwimmreifen-Krokodil', text: 'Aufgeblasen von Hand. Man trägt es um die Hüfte. Mit Haltung.', stapel: 1, bild: BILD('krokodil'), platz: 'beine', tags: ['badesachen'], zeichne: { farbe: '#3CA050', bild: BILD('an-krokodil') } },
  'gaeste-fluegel': { name: 'Schwimmflügel', text: 'Größe zwei, orange. Quietschen beim Winken.', stapel: 1, bild: BILD('fluegel'), platz: 'oben', tags: ['badesachen'], zeichne: { bild: BILD('an-fluegel') } },
};
export const zustaende = {
  'gaeste-blamiert': { name: 'Blamiert', art: 'schlecht', wirkt: { laune: -5 }, tempo: 1.12, warte: 1.1, sprueche: { alle: ['Nicht umdrehen. Die reden über uns.', 'Wir kennen den nicht.'], viktor: ['Deshalb mache ich nie mit.'], christian: ['Reputation minus 70 Prozent.'], hildegard: ['Junge, was sollen die Leute denken.'], micha: ['Das ist schon online. Bestimmt. Ich hab kein Netz.'], ramona: ['Ich hab nichts gesehen. Ich hab gefilmt.'] } },
};
export const karten = {
  'gaeste-gewinne': { name: 'Gewinnregal der Animation', ort: 'lobby-palace.buehne', warte: 0.5, art: 'gewinn', text: 'Bezahlt wird in Chips. Wer Sats anbietet, muss mittanzen.', posten: [
    { id: 'gaeste-gewinn-drueckt', name: 'Umarmung von Kroko', text: 'Wird sofort eingelöst.', bild: BILD('kroko'), kostet: { 'gaeste-chip': 1 }, wirkung: { laune: 9, nass: 8, effekt: { art: 'steigt', was: 'herz', gruppe: true }, merkeBei: { [KROKO]: { umarmt: '+1' } } }, sagt: 'Weich. Feucht. Unvergesslich.' },
    { id: 'gaeste-gewinn-lied', name: 'Wunschlied aus der Box', text: 'Für die Leute im Raum. Meistens wird es „Sweet“ irgendwas.', bild: BILD('musikbox'), dauert: 5, kostet: { 'gaeste-chip': 2 }, wirkung: { laune: 6, ruf: { englaender: 2 }, effekt: [{ art: 'steigt', was: 'note', n: 8, gruppe: true }, { art: 'jubelt', gruppe: true, r: 8 }], merkeBei: { [E]: { lied: '+1' } } }, sagt: 'Aus der Sportsbar kommt der Refrain. Durch zwei Wände.' },
    { id: 'gaeste-gewinn-dose', name: 'Dosenbier', text: 'Offiziell „Erfrischung“.', bild: BILD('dose'), kostet: { 'gaeste-chip': 2 }, wirkung: { gib: { dosenbier: 1 } }, sagt: 'Lauwarm. Wie es sich gehört.' },
    { id: 'gaeste-gewinn-ente', name: 'Quietscheente', text: 'Tauschwert unter Kindern: unbezahlbar.', bild: BILD('ente'), kostet: { 'gaeste-chip': 2 }, wirkung: { gib: { 'gaeste-ente': 1 } }, sagt: 'Sie guckt schon.' },
    { id: 'gaeste-gewinn-tuch', name: 'Handtuch', text: 'Ohne Löwe. Garantiert.', bild: BILD('schwan'), kostet: { 'gaeste-chip': 3 }, wirkung: { gib: { handtuch: 1 } }, sagt: 'Frisch gewaschen. Riecht nach Reihe eins.' },
    { id: 'gaeste-gewinn-krokodil', name: 'Schwimmreifen-Krokodil', text: 'Das letzte. Es ist immer das letzte.', bild: BILD('krokodil'), dauert: 5, kostet: { 'gaeste-chip': 6 }, wenn: { nicht: { hat: 'gaeste-krokodil' } }, sperre: 'Zwei Krokodile trägt hier keiner.', wirkung: { gib: { 'gaeste-krokodil': 1 }, laune: 5 }, sagt: 'Paco pustet es auf. Er wird blass. Er lächelt.' }] },
};

// ---------- Tafeln (Programm von heute, eintragen), Gewinnregal, Kulisse, solange etwas läuft ----------
const TAFEL = [
  { sagt: heuteText, wahl: [
    { text: 'Für das Nächste eintragen', wenn: k => !!naechstes(k) && m(k).versprochen !== naechstes(k).id, sagt: k => `Eingetragen für ${naechstes(k).name} um ${naechstes(k).um}. Irgendwo hört Paco einen Stift und lächelt.`, wirkung: k => verspreche(k) },
    { text: 'Sich wieder austragen', wenn: k => !!m(k).versprochen, chance: { basis: 0.5, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Radiert. Man sieht es kaum.', wirkung: { merkeBei: { [ANIM]: { versprochen: '' } } } }, schlecht: { sagt: 'Der Stift ist wasserfest. Jetzt stehst du zweimal da.', wirkung: { laune: -1 } } },
    { text: 'Die Engländer für die Gymnastik eintragen', wenn: { einmal: 'gaeste-streich-heute' }, dauert: 3, sagt: 'Zwölf Namen: Dave, Kev, Gary, Gary, Dave … Es sieht sehr echt aus.', wirkung: { einmal: 'gaeste-streich-heute', laune: 4, merkeBei: { [E]: { streich: '+1' } }, tagebuch: 'Die Engländer zur Wassergymnastik angemeldet. Zwölf Mann.' } },
    { text: 'Stempelkarte ansehen', tun: { album: 'gaeste-stempel' } }, { text: 'Weitergehen' }] }];
const tafel = (nr, stelle) => ({ id: `gaeste-tafel-${nr}`, name: 'Programm der Animation', bild: BILD('tafel'), ohneZeichen: true, ...stelle, rede: TAFEL });
const kulisse = (id, laeuft, bild, stelle, wenn = {}) => ({ id: `gaeste-kulisse-${id}`, passiv: true, bild: BILD(bild), wenn: { ereignis: laeuft, ...wenn }, ...stelle });
export const punkte = [
  ...punkteVon(PROGRAMM),
  tafel('platz', { ort: 'platz-lobby-west', platz: 'treff' }), tafel('kinder', { ort: 'kinder-terrasse', platz: 'treff' }), tafel('baum', { karte: 'out', at: [130, 141] }), tafel('strand', { ort: 'zufahrt-strand', platz: 'treff' }), tafel('wi', { ort: 'vorfahrt-white-island', platz: 'treff' }), tafel('lobby', { karte: 'lobby-palace', at: [34, 29] }), tafel('savina', { karte: 'savina', at: [1, 13] }),
  { id: 'gaeste-gewinnregal', name: 'Gewinnregal', bild: BILD('gewinnregal'), ohneZeichen: true, ort: 'lobby-palace.buehne', platz: 'tisch', tun: { karte: 'gaeste-gewinne' } },
  ...[[94, 15], [97, 15], [100, 15]].map((at, i) => kulisse(`scheibe-${i}`, 'gaeste-bogenschiessen', 'zielscheibe', { karte: 'out', at })), kulisse('bogen', 'gaeste-bogenschiessen', 'bogen', { karte: 'out', at: [93, 21] }),
  kulisse('kugeln', 'gaeste-boccia', 'boccia', { karte: 'out', at: [91, 177] }), kulisse('matte-1', 'gaeste-fruehsport', 'matte', { karte: 'out', at: [86, 178] }), kulisse('matte-2', 'gaeste-fruehsport', 'matte', { karte: 'out', at: [91, 178] }), kulisse('matte-3', 'gaeste-fruehsport', 'matte', { karte: 'out', at: [86, 181] }), kulisse('matte-4', 'gaeste-fruehsport', 'matte', { karte: 'out', at: [91, 181] }),
  kulisse('box-pool', ['gaeste-wassergymnastik', 'gaeste-arschbombe'], 'musikbox', { karte: 'out', at: [43, 102] }), kulisse('box-oval', 'gaeste-aquajogging', 'musikbox', { karte: 'out', at: [74, 127] }), kulisse('jury', 'gaeste-arschbombe', 'jury', { karte: 'out', at: [63, 96] }), kulisse('nudel', 'gaeste-wassergymnastik', 'nudel', { karte: 'out', at: [42, 106] }),
  kulisse('ball', 'gaeste-volleyball', 'volleyball', { karte: 'out', at: [86, 177] }), kulisse('scheibe-xtra', 'gaeste-dart', 'dart', { karte: 'xtra-time', at: [18, 14] }), kulisse('box-stage', 'gaeste-tanzkurs', 'musikbox', { karte: 'out', at: [98, 80] }, { wetter: 'schoen' }),
  kulisse('trommel', 'gaeste-bingo', 'bingotrommel', { karte: 'lobby-palace', at: [12, 12] }), kulisse('quiz', 'gaeste-quiz', 'quiz', { karte: 'lobby-palace', at: [12, 12] }), kulisse('box-halle', ['gaeste-trockengym', 'gaeste-tanzkurs'], 'musikbox', { karte: 'lobby-palace', at: [15, 12] }, { nicht: { wetter: 'schoen' } }),
];

export const aktivitaeten = { ...MITMACHEN,
  'gaeste-boxen': { form: 'weg', name: 'Die Musikbox zum Theater tragen', text: 'Vierzehn Kilo Bass. Paco sagt, es sind vierzig. Bis ins Theater.', ziel: 'the-stage', sek: 180, traegt: { form: 'koffer', farbe: '#28282F' }, tempo: 0.7, geschafft: { gib: { 'gaeste-chip': 2 }, ruf: { personal: 2 }, laune: 4, erholung: -4, merkeBei: { [ANIM]: { geholfen: '+1' } }, tagebuch: 'Die Musikbox ins Theater getragen. Ohne uns keine Show. Sagt Paco. Er sagt das jedem.' }, geschafftText: 'Die Box steht. Der Bass lebt. Paco umarmt erst die Box, dann dich.', abbruch: { laune: -2, merkeBei: { [ANIM]: { kaputt: '+1' } } } },
};

// ---------- Geräusche, Umwelt, Sprüche der eigenen Rüther, Nacht ----------
const LAUT = (laeuft, bpm, noten, x = {}) => ({ wenn: { ereignis: laeuft }, musik: { bpm, noten, form: 'square', laut: 0.3, ...x }, rauschen: { laut: 0.3, tief: 1500 } });
export const orte = {
  'pool-palace': { klang: [LAUT('gaeste-wassergymnastik', 126, [60, 64, 67, 64, 65, 69, 72, 69]), LAUT('gaeste-arschbombe', 140, [67, 0, 67, 0, 72, 72, 71, 67])] },
  'pool-ovalada': { klang: [LAUT('gaeste-aquajogging', 118, [57, 60, 64, 60, 57, 60, 65, 60])] }, volleyball: { klang: [LAUT('gaeste-fruehsport', 104, [60, 0, 64, 0, 67, 0, 64, 0]), LAUT('gaeste-volleyball', 132, [62, 66, 69, 66])] },
  'the-stage': { klang: [LAUT('gaeste-tanzkurs', 100, [57, 0, 60, 64, 0, 62, 60, 0], { form: 'triangle', laut: 0.4 })] }, 'lobby-palace.buehne': { klang: [LAUT('gaeste-tanzkurs', 100, [57, 0, 60, 64, 0, 62, 60, 0], { form: 'triangle', laut: 0.4 })] },
  'lobby-palace.salinas': { klang: [{ wenn: { ereignis: 'gaeste-bingo' }, rauschen: { laut: 0.35, tief: 700, welle: 0.15 } }, { wenn: { ereignis: 'gaeste-quiz' }, rauschen: { laut: 0.6, tief: 1300 } }, LAUT('gaeste-trockengym', 126, [60, 64, 67, 64, 65, 69, 72, 69])] },
};
export const sprueche = [
  { wenn: { ereignis: 'gaeste-wassergymnastik', ort: 'pool-palace' }, wer: 'viktor', sagt: 'Ich klatsche von hier. Von weit hier.' }, { wenn: { ereignis: 'gaeste-wassergymnastik', ort: 'pool-palace' }, wer: 'hildegard', sagt: 'Das habe ich in Bad Pyrmont besser gemacht.' },
  { wenn: { ereignis: 'gaeste-bingo', ort: 'lobby-palace' }, wer: 'christian', sagt: 'Ein Spiel mit festem Angebot. Gefällt mir.' }, { wenn: { ereignis: 'gaeste-bingo', ort: 'lobby-palace' }, wer: 'hildegard', sagt: 'Ruhe jetzt. Mir fehlt eine.' },
  { wenn: { ereignis: 'gaeste-dart', ort: 'xtra-time' }, wer: 'christian', sagt: 'Drei Bier, drei Pfeile. Das Verhältnis stimmt.' }, { wenn: { ereignis: 'gaeste-quiz', ort: 'lobby-palace' }, wer: 'micha', sagt: 'Ich könnte das nachgucken. Wenn ich Netz hätte.' },
  { wenn: { ereignis: 'gaeste-tanzkurs', ort: ['the-stage', 'lobby-palace.buehne'] }, wer: 'ramona', sagt: 'Mit den Schuhen? Moment, ich kaufe schnell andere.' }, { wenn: { ereignis: 'gaeste-arschbombe', ort: 'pool-palace' }, wer: 'viktor', sagt: 'Bis hierhin spritzt es. Ich gehe noch einen Schritt zurück.' },
  { wenn: { ereignis: 'gaeste-minigolf', ort: 'minigolf' }, wer: 'micha', sagt: 'Auf der PS3 bin ich da Weltmeister.' }, { wenn: { traegt: 'gaeste-teamshirt' }, wer: 'christian', sagt: 'Orange. Wie Bitcoin. Endlich ein Dresscode.' }, { wenn: { traegt: 'gaeste-krokodil' }, wer: 'hildegard', sagt: 'Das Ding kommt mir nicht mit ins Restaurant.' },
];
export const nacht = [
  { wenn: { merk: { [`${ANIM}.blamage`]: 1 } }, wirkung: { merkeBei: { [ANIM]: { gestern: '+1', blamage: 0 } }, tagebuch: 'Im Traum hat die ganze Reihe eins applaudiert. Sie hatte Handtücher an.' } },
  { wenn: { merk: { [`${ANIM}.sieg`]: 1 } }, wirkung: { merkeBei: { [ANIM]: { siegGestern: '+1', sieg: 0 } } } },
];

// Jede Urlaubsminute: Wer „später“ gesagt oder sich eingetragen hat, wird ausgerufen, wenn es so weit ist, und Paco holt ihn, wenn er auf
// derselben Karte ist. Wer nicht kommt, hat ihn versetzt (er spricht einen beim nächsten Mal darauf an).
export const on = {
  minute(k) {
    const M = k.s.merk[ANIM], p = M?.versprochen && PROGRAMM.find(x => x.id === M.versprochen);
    if (!p) return;
    const weg = M.vtag !== k.l.tag, um = minuten(p.um), ruf = `gaeste-ausgerufen-${p.kurz}`;
    if (mitGemacht(p, k)) { wirke({ merkeBei: { [ANIM]: { versprochen: '', gehalten: '+1' } }, gib: { 'gaeste-chip': 1 }, sagt: 'Versprochen und gekommen: ein Chip extra.' }, k); return; }
    if (weg || k.l.min >= um + p.dauer) { const lief = !weg && k.s.einmal[ruf] === k.l.tag; wirke({ merkeBei: { [ANIM]: { versprochen: '', ...(lief && { versetzt: '+1' }) } } }, k); return; }
    if (k.l.min >= um - 6 && k.s.einmal[ruf] !== k.l.tag && (k.l.min < um || k.l.ereignisse.includes(p.id))) {
      wirke({ einmal: ruf, komm: ['animateur'], sagt: `Durchsage: Zimmer 3102 bitte zu ${p.name}, ${p.wo}! Du hast es versprochen!`, tagebuch: `Ausgerufen worden: ${p.name}. Vor der ganzen Anlage.` }, k);
    }
  },
};
export { MIT };
