// Ibiza-Welt, Paket „gaeste“, Punkt 2: die Engländer. Morgens Handtücher auf die erste Reihe, mittags Poolbar, nachmittags rot,
// abends Sportsbar. Mit Dosenbier bestechbar: Gedächtnis und Ruf (Kreis englaender) wirken später (Platz am Tisch, freie Liegen,
// sie decken einen bei der Aufsicht oder verpfeifen einen). Alle Engländer teilen ihr Gedächtnis unter der Kennung gaeste-englaender.
import { figur, wetter, bei, am, WEG, SONNE, REGEN, FLUT, heute } from './bau.js';
import { bleibt } from '../bild/fassaden.js';

export const E = 'gaeste-englaender';
const TUCH_HEUTE = heute('gaeste-tuch-heute');           // heute hat die Gruppe ein Handtuch aus Reihe eins eingesteckt
const BEKANNT = { eins: [{ merk: { [`${E}.bier`]: 1 } }, { ruf: { englaender: 5 } }] }; // wer Bier gegeben hat oder einen Ruf hat
const KUMPEL = { ruf: { englaender: 6 } };
const LIEGT = ['liegt rot in der Sonne', 'liegt am ersten Tag noch weiß in der Sonne'];

// Ein Handtuch der Engländer einstecken: heute ist es weg, der Ruf sinkt, die Engländer merken es sich und fragen mittags nach
const TUCH_FOLGE = { gib: { handtuch: 1 }, ruf: { englaender: -3 }, merkeBei: { [E]: { tuch: '+1' } }, einmal: 'gaeste-tuch-heute', zaehle: 'gaeste-tuch' };
// Das angetippte Handtuch verschwindet für heute (derselbe Merker, den der Rahmen beim Einstecken über das Platz-Blatt setzt)
const tuchWeg = k => { const id = k.f?.ablage?.id; if (id) k.s.einmal[`ab:${id}`] = k.l.tag; };
const HANDTUCH = { form: 'handtuch', farbe: '#B03B2B', bis: '17:30', name: 'Handtuch der Engländer',
  nimm: { knopf: 'Einstecken', sagt: 'Ein Handtuch mehr. Irgendwo zählt jemand nach.', wirkung: TUCH_FOLGE },
  rede: [{ sagt: ['Ein Handtuch mit Löwenwappen. Es liegt seit sechs hier. Sein Besitzer liegt woanders.', 'Ein Handtuch. Sorgfältig ausgebreitet, glatt gestrichen, nichts obendrauf. Von wem, sieht man nicht.', 'Reihe eins, bester Blick. Reserviert von jemandem, der gerade schläft.'], wahl: [
    { text: 'Einstecken', sagt: 'Ein Handtuch mehr. Irgendwo zählt jemand nach.', wirkung: [{ wirkung: TUCH_FOLGE }, { wirkung: tuchWeg }] },
    { text: 'Ein Dosenbier drunterlegen', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'Das Bier liegt jetzt unter dem Löwen. Er wird es finden.', wirkung: { merkeBei: { [E]: { bier: '+1', gruss: '+1' } }, ruf: { englaender: 2 } } },
    { text: 'Liegen lassen' }] }] };

// ---------- Gespräch: was alle Engländer gemeinsam haben ----------
const BIER_GEBEN = { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 },
  sagt: ['Warm. Perfect. Cheers, mate.', 'A tinny! You’re all right, you are.', 'He’s brought beer. He’s one of us now.'],
  wirkung: { merkeBei: { [E]: { bier: '+1' } }, ruf: { englaender: 3 }, laune: 2, effekt: { art: 'steigt', was: 'herz' } } };
const WAHL = [
  BIER_GEBEN,
  ...[['xtra-time', 'gaeste-tischplatz'], ['savina.savina', 'gaeste-tischplatz-wi']].map(([ort, akt]) => ({ text: 'Ist am Tisch noch Platz?', wenn: { bei: ort, ...BEKANNT }, sagt: 'Budge up, lads. Beer German’s here.', tun: { aktivitaet: akt } })),
  { text: 'Ist am Tisch noch Platz?', wenn: { bei: ['xtra-time', 'savina.savina'], nicht: BEKANNT }, sagt: 'No room, mate. Seats are taken. All of them. Till Friday.', wirkung: { laune: -1, merkeBei: { [E]: { abgeblitzt: '+1' } } } },
  ...[['pool-palace', 'gaeste-englische-reihe'], ['pool-white-island', 'gaeste-englische-reihe-wi']].map(([ort, akt]) => ({ text: 'Darf ich mich dazulegen?', wenn: { bei: ort, tut: LIEGT, ruf: { englaender: 3 } }, sagt: 'Go on then. Mind the sunburn, it’s contagious.', tun: { aktivitaet: akt } })),
  { text: 'Darf ich mich dazulegen?', wenn: { tut: LIEGT, nicht: { ruf: { englaender: 3 } } }, sagt: 'These are taken. Since six. There’s towels and everything.', wirkung: { laune: -1 } },
  { text: 'Haltet ihr mir morgen eine Liege frei?', wenn: { ...KUMPEL, nicht: { flag: 'gaeste-liege-deal' } }, sagt: 'Tomorrow. First row. Three beds, no towels. Don’t tell the Germans. Oh. Right.', wirkung: { flag: { 'gaeste-liege-deal': 'englaender' }, tagebuch: 'Die Engländer halten uns morgen drei Liegen frei. Sagen sie.' } },
  { text: 'Was trinkt ihr da?', wenn: { ruf: { englaender: 3 }, einmal: 'gaeste-runde-heute' }, sagt: 'Lager. Here, have one. Then lager. Then, for a change, lager.', wirkung: { pegel: 12, laune: 3, dauert: 10, einmal: 'gaeste-runde-heute', zaehle: 'gaeste-runde' } },
  { text: 'Woher kommt ihr?', sagt: ['Wolverhampton. It’s like this, but with rain. And without this.', 'Up north. Proper north. You wouldn’t last a winter.', 'Same place as the lads. We came on one bus. We’re leaving on one bus. Hopefully.'] },
];
const VOR = [
  // Das Handtuch ist weg: Bis die Sache geklärt ist, kommt jeder Engländer zuerst damit
  { id: 'tuch', wenn: { ...TUCH_HEUTE, einmal: 'gaeste-tuch-geklaert' }, sagt: 'Oi. Me towel’s gone. First row, lion on it. You seen it?', wahl: [
    { text: 'Hier. Ich habe es nur aufgehoben.', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Cheers. No hard feelings. Mostly.', wirkung: { ruf: { englaender: 2 }, einmal: 'gaeste-tuch-geklaert', merkeBei: { [E]: { ehrlich: '+1' } } } },
    { text: 'Zwei Dosenbier als Entschädigung', wenn: { hat: { dosenbier: 2 } }, zeige: 'immer', sperre: 'Dafür brauchst du zwei Dosenbier.', kostet: { dosenbier: 2 }, sagt: 'What towel? Never had a towel. Cheers.', wirkung: { ruf: { englaender: 5 }, merkeBei: { [E]: { bier: '+2' } }, einmal: 'gaeste-tuch-geklaert' } },
    { text: 'Keine Ahnung, wovon du redest.', chance: { basis: 0.35, ruf: { englaender: 0.04 }, zustand: { betrunken: -0.2, voll: -0.3 } },
      gut: { sagt: 'Must’ve been them lot from the other pool. Typical.', wirkung: { einmal: 'gaeste-tuch-geklaert' } },
      schlecht: { sagt: 'Right. I’m telling the pool lad. He likes a chat.', wirkung: { ruf: { englaender: -3 }, einmal: ['gaeste-tuch-geklaert', 'gaeste-verpfiffen'], tagebuch: 'Die Engländer haben uns beim Poolboy verpfiffen. Wegen eines Handtuchs.' } } }] },
  // Jemand hat diese Woche ihr Handtuch weggeräumt (das Paket liegen merkt es an der Figur: liege)
  { id: 'geraeumt', wenn: { eins: [{ merk: { [`${E}.liege`]: 1 } }, { merk: { [`${E}-wi.liege`]: 1 } }] }, einmal: 'tag', sagt: 'Someone moved me towel this week. Tall. German. Looked a lot like you.', wahl: [
    { text: 'Ein Dosenbier, und wir reden nicht mehr davon', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'What towel. Cheers.', wirkung: { merkeBei: { [E]: { liege: 0, bier: '+1' }, [`${E}-wi`]: { liege: 0 } }, ruf: { englaender: 3 } } },
    { text: 'Die Liege war frei.', sagt: 'It had a towel on it. That’s the law.', wirkung: { ruf: { englaender: -1 } } }] },
  // Sie haben der Gruppe die reservierte Liege weggenommen (minute unten): Das Handtuch gibt es zurück, die Liege nicht
  { id: 'geklaut', wenn: { merk: { [`${E}.klau`]: 1 } }, sagt: 'Your bed? Was empty, mate. Twenty minutes. That’s the law. We don’t make the law. We just get up at six for it.', wahl: [
    { text: 'Mein Handtuch, bitte.', sagt: 'Folded it for you. Sort of.', wirkung: { gib: { handtuch: 1 }, merkeBei: { [E]: { klau: 0 } } } },
    { text: 'Mein Handtuch gegen ein Dosenbier', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'Now you’re talking. Here. And nobody touches your bed no more. Dave! Nobody touches his bed!', wirkung: { gib: { handtuch: 1 }, merkeBei: { [E]: { klau: 0, bier: '+1' } }, ruf: { englaender: 6 } } },
    { text: 'RUNTER VON MEINER LIEGE!', chance: { basis: 0.25, ruf: { personal: 0.02 }, zustand: { betrunken: 0.1, sonnenbrand: 0.1 } }, gut: { sagt: 'All right, all right! Didn’t know you could shout. Respect.', wirkung: { gib: { handtuch: 1 }, merkeBei: { [E]: { klau: 0 } }, ruf: { englaender: 3 } } }, schlecht: { sagt: 'He’s doing the voice, lads. Do it again!', wirkung: { laune: -3, merkeBei: { [E]: { klau: 0, tuch: '+1' } }, gib: { handtuch: 1 }, zustand: { 'gaeste-blamiert': 40 } } } }] },
  { id: 'gruss', wenn: { merk: { [`${E}.gruss`]: 1 } }, einmal: 'tag', sagt: 'Someone left a tinny under me towel. That you? Absolute legend.', wirkung: { merkeBei: { [E]: { gruss: 0 } }, laune: 3 }, wahl: WAHL },
  { id: 'stamm', wenn: { merk: { [`${E}.bier`]: 4 } }, einmal: 'tag', sagt: 'It’s the beer German! Lads! Make room!', wirkung: { laune: 3 }, wahl: WAHL },
  { id: 'feind', wenn: { ruf: { englaender: { bis: -8 } } }, sagt: 'It’s the towel bloke. We’re not talking to the towel bloke.', wahl: [BIER_GEBEN, { text: 'Schon gut.' }] },
];
const NAH = [
  { wenn: { merk: { [`${E}.klau`]: 1 } }, r: 4, sagt: ['Lovely bed, this. Cheers.', 'Finders keepers, mate.'], einmal: 'besuch' },
  { wenn: { ...TUCH_HEUTE, einmal: 'gaeste-tuch-geklaert' }, r: 4, sagt: ['Oi! Where’s me towel?', 'That’s him. Ask him about the towel.'], einmal: 'besuch' },
  { wenn: { ruf: { englaender: { bis: -8 } }, einmal: 'gaeste-verpfiffen', ort: 'kind:pool' }, r: 4, sagt: 'Pool lad! That’s the one!', wirkung: { einmal: 'gaeste-verpfiffen' } },
  { wenn: { ereignis: 'gastro-tor' }, r: 6, sagt: ['GET IN!', 'YEEES!'], einmal: 'besuch' },
  { wenn: { zustand: 'gaeste-blamiert' }, r: 4, sagt: 'That was YOU! Brilliant! Do it again!', wirkung: { ruf: { englaender: 1 } } },
  { wenn: { traegt: 'gaeste-pokal' }, r: 4, sagt: 'Champion! Speech! Speech!', wirkung: { laune: 2 } },
  { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'One of us! One of us!', wirkung: { ruf: { englaender: 1 } } },
  { wenn: { hat: 'dosenbier', nicht: { merk: { [`${E}.bier`]: 1 } } }, r: 3, sagt: 'Is that a tinny, mate?' },
  { wenn: { merk: { [`${E}.bier`]: 2 } }, r: 3, sagt: ['All right, beer German!', 'Here he is!'], einmal: 'tag' },
  { wenn: { traegt: { tag: 'sonnenschutz' } }, r: 3, sagt: 'Hat? In this weather? Coward.' },
  { wenn: { tut: 'liegt rot in der Sonne' }, r: 2.5, sagt: 'It’s not burnt. It’s tanned.' },
];
const PLAUSCH = [
  ['Tea?', 'Lager.'], ['What time’s the footy?', 'Eight. Same as every night.'], ['You put cream on?', 'Factor four. I’m not made of money.'],
  ['Germans were out at half five.', 'We were out at six. With towels. That’s tactics.'],
  { wenn: { wetter: 'regen' }, zeilen: ['Just like home.', 'Lovely.'] }, { wenn: { wetter: 'nachflut' }, zeilen: ['Sunbed went past the bar earlier.', 'Did it have a towel on? Then it’s ours.'] },
  { wenn: { ereignis: 'gastro-spiel' }, zeilen: ['Referee!', 'He can’t hear you, Dave. It’s a telly.'] },
];
const ALARM = { wenn: { ereignis: 'weltlauf-feueralarm' }, als: { hand: 'krug', rot: 0.6 }, tut: 'steht beim Feueralarm am Sammelplatz', sag: ['Fire alarm? I saved the pints.', 'Is the bar on fire? No? Then why are we out here.'] };

// Regen: Gut die Hälfte bleibt an der Poolbar stehen, bei Flut noch jeder Vierte (stehend, bis zu den Knöcheln im Wasser)
const stur = (von, P) => [{ von, ort: P.bar, platz: 'theke', teil: 0.5, wenn: REGEN, als: { hand: 'krug', rot: 0.4 }, tut: 'bleibt im Regen stur an der Theke stehen', sag: ['Rain? This is drizzle. In Wolverhampton we call this July.', 'I’m not moving. I’ve got a pint and a roof.', 'It’ll pass. Same as Tuesday. Same as Wales.'] },
  { von, ort: P.pool, platz: 'schirm', teil: 0.85, wenn: REGEN, als: { hand: 'dose', rot: 0.4 }, tut: 'bewacht im Regen unterm Sonnenschirm die erste Reihe', sag: ['If I go in, a German gets the bed. Not happening.', 'It’s a parasol. Para-sol. For rain it’s a para-drizzle.'] },
  { von, ort: P.bar, platz: 'theke', teil: 0.25, wenn: FLUT, als: { hand: 'krug', rot: 0.4 }, tut: 'steht bis zu den Knöcheln im Wasser und trinkt weiter', sag: ['Pool’s come to us, mate. Service, that is.', 'Me flip-flops have gone. The pint hasn’t. Priorities.'] }];

// ---------- Tagesablauf: derselbe für beide Häuser, mit anderen Orten ----------
const plan = P => [
  WEG('05:30'),
  { von: '06:00', ort: P.pool, platz: 'liege', reihe: 1, wenn: { nicht: { wetter: 'nass' } }, legt: HANDTUCH, als: { hand: 'handtuch' }, tut: 'legt sein Handtuch auf die erste Reihe',
    sag: ['First row, mate. Been doing it since ’98.', 'Shh. Towel down, back to bed. That’s the system.'] },
  WEG('06:00'), WEG('06:25'),
  ...(P.schlange ? [{ von: '09:00', schlange: P.schlange, ort: P.vorEssen, tut: 'steht fürs Frühstück an', sag: 'Queueing. Only thing we do properly.' }] : []),
  { von: '09:20', ort: P.essen, platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt Bohnen auf Toast', sag: ['Beans. On toast. Proper breakfast.', 'They’ve got bacon. It’s the wrong bacon, but it’s bacon.'] },
  { von: '10:15', ort: P.shop, tut: 'kauft Sonnencreme mit Faktor vier', sag: ['Factor four. Anything more is just paint.', 'Fifty? What am I, a vampire?'] },
  WEG('10:50'),
  am('12:30', 'so', { ort: P.terrasse, platz: 'sitz', als: { hand: 'teller', rot: 0.4 }, wenn: SONNE, tut: 'isst Sonntagsbraten bei 34 Grad', sag: 'Sunday roast. In this heat. It’s tradition, innit.' }),
  { von: '12:30', ort: P.bar, platz: 'theke', voll: { ort: P.pool }, wenn: { wetter: 'nachflut' }, als: { hand: 'krug', rot: 0.3 }, tut: 'steht nach der Flut an der Poolbar', sag: 'Bar’s open. Pool’s got furniture in it. Lovely.' },
  ...stur('12:30', P),
  ...wetter('12:30', { unter: 0, ort: P.bar, platz: 'theke', voll: { ort: P.pool }, als: { hand: 'krug', rot: 0.35 }, tut: 'trinkt an der Poolbar', sag: ['All inclusive. Says so on the wristband. I’m including it all.', 'Third one. Or first one of the second three.'] },
    { ort: P.kneipe, platz: 'sitz', als: { hand: 'krug' }, tut: 'sitzt bei Regen in der Sportsbar', sag: ['Rain. Paid two grand for rain. Got that at home for free.', 'At least the bar’s got a roof.'] }),
  bei('14:30', 'gaeste-arschbombe', { ort: 'pool-palace', im: 'wasser', als: { bewegt: 'jubelt', rot: 0.6 }, tut: 'springt beim Arschbomben-Wettbewerb', sag: 'CANNONBALL! Did you see that? Did the judges see that?' }),
  am('15:00', 'mo', { ort: P.pool, platz: 'liege', reihe: 1, als: { rot: 0.45, hand: 'dose' }, wenn: SONNE, tut: 'liegt am ersten Tag noch weiß in der Sonne', sag: 'First day. Factor four. What could go wrong.' }),
  ...stur('15:00', P),
  ...wetter('15:00', { unter: 0, ort: P.pool, platz: 'liege', reihe: 1, als: { rot: 0.9, hand: 'dose' }, tut: 'liegt rot in der Sonne', sag: ['I’m not red. That’s the light.', 'Turn me over at four, will you.'] },
    { als: { hand: 'krug', rot: 0.5 }, ...P.regen }),
  bei('15:30', 'gaeste-dart', { ort: 'xtra-time.billard', als: { hand: 'krug', rot: 0.8 }, tut: 'wirft beim Dartturnier', sag: ['One hundred and eighty! Nearly. Twenty-six.', 'Mind your head, mate. Kev’s throwing.'] }),
  ...wetter('17:30', { ort: P.vor, platz: 'sitz', voll: { ort: P.kneipe }, als: { hand: 'krug', rot: 1 }, tut: 'glüht auf der Terrasse vor', sag: ['Pre-match. You don’t just walk in. You prepare.', 'Sun’s going down. Good. It’s had its fun.'] },
    { ort: P.kneipe, platz: 'sitz', als: { hand: 'krug', rot: 0.5 }, tut: 'sitzt am Abend immer noch in der Sportsbar', sag: 'Been here since one. I live here now.' }),
  { von: '18:45', ort: P.abendessen, platz: 'sitz', als: { hand: 'teller', rot: 1 }, tut: 'isst Pommes zu allem', sag: ['Chips with the paella. Chips with the chips.', 'Fish was looking at me. Had the chips.'] },
  bei('19:45', 'gastro-tor', { ort: P.kneipe, platz: 'sitz', als: { hand: 'krug', bewegt: 'jubelt', rot: 1 }, tut: 'feiert ein Tor', sag: 'GET IN! GET IN THERE!' }),
  bei('19:45', 'weltlauf-stromausfall', { ort: P.vor, als: { hand: 'krug', rot: 1 }, tut: 'singt beim Stromausfall im Dunkeln', sag: 'No telly, no problem. We know all the words.' }),
  { von: '19:45', ort: P.kneipe, platz: 'sitz', als: { hand: 'krug', rot: 1 }, tut: 'schaut Fußball in der Sportsbar', sag: ['Shh. It’s on.', 'He’s offside. He’s always offside. He was born offside.', 'This is why we came. That, and the towels.'] },
  ...(P.quiz ? [bei('21:45', 'gaeste-quiz', { ort: 'lobby-palace.salinas', platz: 'sitz', als: { hand: 'krug', rot: 1 }, tut: 'rät beim Quiz laut mit', sag: 'The answer’s Geoff Hurst. It’s always Geoff Hurst.' })] : []),
  { von: '23:40', ort: P.heimweg, als: { rot: 1, bewegt: 'tanzt' }, tut: 'singt auf dem Heimweg', sag: ['One more song! Same one!', 'Which way’s the room? Is it this hotel?'] },
  WEG('00:10'),
];
const PALACE = { pool: 'pool-palace', bar: 'bossa', kneipe: 'xtra-time', regen: { ort: 'xtra-time.billard', tut: 'spielt bei Regen Billard', sag: ['Pool’s closed, so we’re playing pool. Get it?', 'Loser buys. It’s free. Loser still buys.'] }, essen: 'la-sal', abendessen: 'la-sal', terrasse: 'la-sal-terrasse', vorEssen: 'la-sal-terrasse', schlange: 'gastro-la-sal',
  shop: 'shop.regale', vor: 'xtra-time-terrasse', heimweg: 'platz-lobby-west', sammel: 'vorfahrt-palace', quiz: true };
const WHITE = { pool: 'pool-white-island', bar: 'olivera', kneipe: 'savina.savina', regen: { ort: 'savina.halle', tut: 'wartet bei Regen in der Halle auf besseres Wetter', sag: ['Forecast says sun. Forecast’s a liar.', 'We’ve got cards. Nobody knows the rules.'] }, essen: 'sa-prunera', abendessen: 'sa-prunera', terrasse: 'sa-figuera',
  shop: 'shop-wi.regale', vor: 'first-wine-terrasse', heimweg: 'vorfahrt-white-island', sammel: 'vorfahrt-white-island' };

const gruppe = (id, n, P, x = {}) => figur({ id, name: 'Engländer', n, versatz: 20, bleibt, tags: ['englaender', 'gast'], look: { hemd: '#FFFFFF' }, plan: plan(P), vor: VOR, wahl: WAHL, nah: NAH, plausch: PLAUSCH,
  ueberall: [{ ...ALARM, ort: P.sammel }], sonst: 'All right?', warte: ['Here first. Again. It’s not a skill, it’s a calling.', 'When’s it start? Have we got time for one?'], ...x });

// Junggesellen: sieben in rosa Hemden, immer zusammen. Schlafen morgens am Strand, trinken ab mittags aus Eimern.
const JGA = figur({ id: 'gaeste-junggesellen', name: 'Junggeselle', n: 7, zusammen: true, tags: ['englaender', 'gast', 'jga'], look: { hemd: '#F28FB0', hut: 'kappe' }, vor: VOR, wahl: WAHL, nah: NAH, sonst: 'Stag do, mate. Don’t ask.', warte: ['Seven of us signed up. Six showed. Gary!', 'We’re stretching. This is stretching. With a bucket.'],
  plausch: [['Where’s Gary?', 'Which Gary?'], ['Who’s got the room key?', 'Who’s got the room?'], ['He’s getting married Saturday.', 'Does she know what he’s like?', 'That’s why it’s Saturday. Before she finds out.']],
  ueberall: [{ ...ALARM, ort: 'vorfahrt-palace' }, { wenn: { ereignis: 'weltlauf-jga', nicht: SONNE }, ort: 'xtra-time', als: { hand: 'krug', bewegt: 'jubelt', rot: 0.8 }, tut: 'feiert den Junggesellenabschied drinnen', sag: ['Rain? What rain? GARY!', 'We lost Gary. He went out for ice.'] }, { wenn: { ereignis: 'weltlauf-jga' }, ort: 'xtra-time-terrasse', als: { hand: 'krug', bewegt: 'jubelt', rot: 0.8 }, tut: 'feiert den Junggesellenabschied', sag: ['GARY! GARY! GARY!', 'He’s tied to a sunbed somewhere. It’s tradition.'] }],
  plan: [
    ...wetter('05:30', { ort: 'strand-palace', platz: 'liege', als: { rot: 0.3 }, tut: 'schläft am Strand den Rausch aus', sag: ['Don’t. Shout.', 'Is it morning or still yesterday?'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'schläft in der Lobby', sag: 'Room’s too far. This sofa’s fine.' }),
    WEG('08:30'),
    ...wetter('12:00', { ort: 'la-sal-terrasse', platz: 'sitz', als: { hand: 'glas' }, tut: 'frühstückt um zwölf', sag: ['Breakfast. Of champions. It’s a beer.', 'Sunglasses stay on. Doctor’s orders.'] },
      { ort: 'lobby-palace.piacere', platz: 'theke', als: { hand: 'glas' }, tut: 'trinkt bei Regen Kaffee gegen gestern', sag: 'Coffee. Black. Like me soul this morning.' }),
    ...wetter('13:30', { ort: 'shake-it', platz: 'theke', als: { hand: 'eimer', rot: 0.5 }, tut: 'trinkt an der Poolbar aus Eimern', sag: ['It’s a bucket. With straws. Seven straws.', 'Barman knows us. Barman fears us.'] },
      { ort: 'xtra-time.nischen', platz: 'sitz', als: { hand: 'krug' }, tut: 'hält bei Regen eine Nische besetzt', sag: 'This booth’s ours. There’s a Gary under the table.' }),
    bei('14:30', 'gaeste-arschbombe', { ort: 'pool-palace', im: 'wasser', als: { bewegt: 'jubelt', rot: 0.6 }, tut: 'springt zu siebt gleichzeitig', sag: 'Seven at once! That’s a record! Is that a record?' }),
    bei('16:15', 'gaeste-volleyball', { ort: 'volleyball', als: { bewegt: 'jubelt', rot: 0.8 }, tut: 'spielt Volleyball wie Fußball', sag: 'Header! … Apparently that’s allowed.' }),
    ...wetter('17:00', { ort: 'strand-palace', platz: 'liege', als: { rot: 0.9, hand: 'dose' }, tut: 'liegt am Strand und plant den Abend', sag: ['Plan’s simple. Same as last night. Whatever that was.', 'We lost Gary at four. He’ll turn up.'] },
      { ort: 'xtra-time.billard', als: { hand: 'krug' }, tut: 'spielt Kicker um Runden', sag: 'Loser wears the dress. Gary’s lost six times.' }),
    { von: '19:00', ort: 'portofino', platz: 'sitz', als: { hand: 'teller', rot: 1 }, tut: 'isst Burger am Strandrestaurant', sag: ['Seven burgers. And seven more for Gary.', 'Is there a kids’ menu? Asking for Gary.'] },
    ...wetter('20:30', { ort: 'gavina', platz: 'sitz', als: { hand: 'krug', rot: 1 }, tut: 'trinkt an der Bar neben dem Theater', sag: ['Show’s on. We’re the other show.', 'Speech! No, not you, Gary.'] },
      { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'krug', rot: 0.6 }, tut: 'belagert die Lobby-Bar', sag: 'Rain stopped play. Bar’s open.' }),
    ...wetter('23:00', { ort: 'strand-beachouse', platz: 'liege', als: { hand: 'dose', rot: 1, bewegt: 'tanzt' }, tut: 'feiert am Strand weiter', sag: ['Beach party! Bring your own beach.', 'Shh. The sea’s trying to sleep.'] },
      { ort: 'xtra-time', platz: 'sitz', als: { hand: 'krug', rot: 0.6 }, tut: 'macht die Sportsbar zu', sag: 'Last orders? There’s no last orders. It’s all inclusive.' }),
  ] });

export const figuren = [gruppe(E, 24, PALACE), gruppe('gaeste-englaender-wi', 14, WHITE), JGA];

// Handtücher, die morgen früh fehlen (Abmachung mit den Engländern oder dem Poolboy), bzw. die der Poolboy heute abräumt
const TUCH_EI = figuren[0].tag.findIndex(e => e.legt);
export const tuecher = (von, n) => Array.from({ length: n }, (_, i) => `ab:${E}#${von + i}:${TUCH_EI}:0`);

const tisch = ort => ({ form: 'dauer', name: 'Am Tisch der Engländer', text: 'Zwischen Dave und Kev. Einer von beiden singt.', ort, platz: 'sitz', min: 40, sek: 7, wirkt: { laune: 24, pegel: 26, erholung: 6 },
  ende: { merkeBei: { [E]: { tisch: '+1' } }, ruf: { englaender: 1 }, tagebuch: 'Am Tisch der Engländer gesessen. Drei Lieder gelernt. Alle über Fußball.' }, abbruch: { laune: -1 } });
const reihe = ort => ({ form: 'dauer', name: 'In der englischen Reihe', text: 'Erste Reihe. Jemand reicht ein Bier herüber.', ort, platz: 'liege', min: 50, sek: 7, wirkt: { sonne: 26, erholung: 22, pegel: 12 },
  ende: { merkeBei: { [E]: { reihe: '+1' } }, tagebuch: 'In Reihe eins gelegen, zwischen den Engländern. Niemand hat sich umgedreht. Auch nicht in der Sonne.' } });
export const aktivitaeten = { 'gaeste-tischplatz': tisch('xtra-time'), 'gaeste-tischplatz-wi': tisch('savina.savina'), 'gaeste-englische-reihe': reihe('pool-palace'), 'gaeste-englische-reihe-wi': reihe('pool-white-island') };
export const nacht = [
  { wenn: { flag: { 'gaeste-liege-deal': 'englaender' } }, wirkung: { einmal: tuecher(0, 3), flagWeg: 'gaeste-liege-deal', merkeBei: { [E]: { deal: '+1' } }, tagebuch: 'Die Engländer haben Wort gehalten: In Reihe eins fehlen heute drei Handtücher.' } },
  { wenn: { flag: { 'gaeste-liege-deal': 'poolboy' } }, wirkung: { einmal: tuecher(3, 2), flagWeg: 'gaeste-liege-deal', tagebuch: 'Der Poolboy hat zwei Handtücher aus Reihe eins verschwinden lassen. Für uns.' } },
];
export const umwelt = [
  // Wo viele Engländer sind, ist es laut: gut für die Laune, schlecht für die Erholung (außer die Rezeption hat für Ruhe gesorgt)
  { wenn: { ort: ['bossa', 'olivera'], andrang: { ort: 'bossa', ab: 10 }, einmal: 'gaeste-ruhe' }, wirkt: { laune: 3, erholung: -4 } },
  { wenn: { ort: 'xtra-time', ereignis: 'gastro-spiel' }, wirkt: { laune: 4, erholung: -3 } },
];
// Eine reservierte Liege nehmen sie der Gruppe weg, wenn sie allein daliegt: Das rechnet das Paket liegen (minute in liegen.js) und setzt hier merk.klau
