// Park-Welt, Paket „hotels“: wer in den beiden Hotels arbeitet und wohnt. Personal mit Dienstplan, dreißig Gäste mit eigenem Zimmer und Tageslauf,
// bewohnte Zimmer (Zahl aus der Simulation), Klopfen und der Zimmerservice, den ihr selbst macht.
import { ORT_IST, HAUS, POLAR, SUITE, P, parkName, rechnung, inSats, bezahle, fuerAlle } from './gemein.js';
import { wirke, hat, hashStr } from '../../ibiza/kern.js';
import { park, stoerfaelle, licht } from '../simwelt.js';

const og = n => `${HAUS}-og${n}`, deck = n => `${POLAR}-og${n}`, nrVon = o => +o.split('-').at(-1);
const ZIMMER = Object.keys(ORT_IST).filter(o => ORT_IST[o].kind === 'zimmer' && o !== SUITE && ORT_IST[o].spots.bett), hausVon = o => (o.startsWith(HAUS) ? 'hafenhotel' : 'polarhotel');

// ---------- Gäste mit Zimmer ----------
const HEMD = ['#3FC1B0', '#E0634C', '#4A6FA5', '#F2C94C', '#8A5D9E', '#5B8C5A', '#C9A24A'];
const wahlZimmer = (haus, n) => { const l = ZIMMER.filter(o => hausVon(o) === haus); return Array.from({ length: n }, (_, i) => l[Math.floor((i + 0.5) * l.length / n)]); };
const bett = (von, o, x) => ({ von, ort: o, platz: 'bett', haltung: 'liegt', tut: 'schläft', ...x });
const TROCKEN = { wetter: 'schoen', nicht: { wetter: 'schnee' } };
const show = o => [{ von: '19:18', ort: `${HAUS}.terrasse`, platz: 'sitz', tut: 'sieht die Abendshow', wenn: TROCKEN, voll: { ort: o.replace(/\.zimmer.*/, '.galerie'), platz: 'sitz' } }, { von: '19:18', ort: o.replace(/\.zimmer.*/, '.galerie'), platz: 'sitz', tut: 'sieht die Abendshow' }];
const PLAN = {
  hafenhotel: [
    o => [bett('05:30', o), { von: '06:50', ort: `${HAUS}.lobby`, platz: 'sitz', tut: 'wartet aufs Frühstück' }, { von: '08:35', weg: true }, { von: '17:50', ort: `${HAUS}.wandelgang`, platz: 'sitz', tut: 'zieht die Schuhe aus' }, ...show(o), { von: '20:00', ort: `${HAUS}.hotelbar`, platz: 'sitz', tut: 'trinkt noch etwas', als: { hand: 'glas' } }, bett('22:40', o)],
    o => [bett('05:30', o), { von: '09:40', ort: `${HAUS}.halle`, platz: 'sitz', tut: 'sucht den anderen Handschuh' }, { von: '10:20', weg: true }, { von: '18:20', ort: `${HAUS}.hotelbar`, platz: 'theke', tut: 'trinkt noch etwas', als: { hand: 'glas' } }, ...show(o), { von: '20:10', ort: `${HAUS}.lobby`, platz: 'sitz', tut: 'zählt Schritte' }, bett('22:50', o)],
    o => [bett('05:30', o), { von: '08:30', ort: o, platz: 'sitz', tut: 'ist erkältet' }, { von: '10:00', ort: `${og(2)}.salon`, platz: 'sitz', tut: 'liest', als: { hand: 'buch' } }, { von: '13:00', ort: `${og(2)}.hafenstube`, platz: 'sitz', tut: 'trinkt Tee', als: { hand: 'glas' } }, bett('15:30', o, { tut: 'ruht' }), { von: '17:30', ort: `${HAUS}.lobby`, platz: 'sitz', tut: 'liest', als: { hand: 'zeitung' } }, { von: '19:18', ort: o.replace(/\.zimmer.*/, '.galerie'), platz: 'sitz', tut: 'sieht die Abendshow' }, bett('20:50', o)],
  ],
  polarhotel: [
    o => [bett('05:30', o), { von: '06:45', ort: `${POLAR}.aufenthaltsraum`, platz: 'sitz', tut: 'wartet aufs Frühstück' }, { von: '08:30', weg: true }, { von: '18:00', ort: `${POLAR}.aufenthaltsraum`, platz: 'sitz', tut: 'taut auf', als: { hand: 'glas' } }, { von: '20:30', ort: `${deck(3)}.ostgang`, platz: 'liege', haltung: 'liegt', tut: 'wartet auf das Polarlicht', voll: { ort: `${POLAR}.kartenraum`, platz: 'sitz' } }, bett('22:45', o)],
    o => [bett('05:30', o), { von: '09:30', ort: `${POLAR}.kartenraum`, platz: 'sitz', tut: 'liest', als: { hand: 'buch' } }, { von: '11:00', weg: true }, { von: '17:30', ort: `${POLAR}.kartenraum`, platz: 'sitz', tut: 'liest', als: { hand: 'buch' } }, { von: '20:00', ort: `${POLAR}.aufenthaltsraum`, platz: 'sitz', tut: 'hört Funk' }, bett('22:30', o)],
  ],
};
const SAETZE = {
  'wartet aufs Frühstück': ['Frühstück gibt es gleich, sagt meine Frau. Das sagt sie, seit wir hier sitzen.', 'Im Zimmer war ich als Erster wach. Hier bin ich Vierter.'],
  'zieht die Schuhe aus': ['Elf Kilometer heute. Mein Telefon hat mir gratuliert.', 'Nicht hinsehen. Die Füße haben Feierabend.'],
  'sieht die Abendshow': ['Pst. Gleich kommt das Schiff.', 'Fünfzehn Minuten. Danach kommt noch eine kurze. Wir bleiben immer für die kurze.'],
  'trinkt noch etwas': ['Um elf ist Schluss. Der Barkeeper sagt es freundlich. Einmal.', 'Eins noch. Das sagen hier alle. Er schreibt es dann auf.'],
  'sucht den anderen Handschuh': ['Den linken habe ich. Rechts friert es immer mehr.', 'Handschuhe gehen einzeln. Nie zusammen.'],
  'zählt Schritte': ['Noch dreihundert bis zum Ziel. Ich gehe gleich einmal um das Sofa.', 'Zwölftausend. Davon viertausend auf der Suche nach dem Auto.'],
  'ist erkältet': ['Bleiben Sie da stehen. Ich bin ansteckend und schlecht gelaunt.', 'Drei Tage Freizeitpark. Ich kenne die Decke.'],
  liest: ['Ich habe das Buch seit drei Urlauben. Seite 41.', 'Hier ist es schön. Hier fährt nichts.'], 'trinkt Tee': ['Mit Rum. Das ist Medizin.', 'Die Teestube kennt keiner. Bitte lassen Sie es dabei.'], ruht: ['Ich schlafe nicht. Ich ruhe.'],
  'taut auf': ['Meine Nase kommt gerade zurück.', 'Innen warm, außen Gefrierfach. Umgekehrt wie zu Hause.'], 'wartet auf das Polarlicht': ['Es kommt, wenn man nicht hinsieht. Ich sehe seit einer Stunde nicht hin.', 'Gestern war es grün. Vorgestern auch. Ich beschwere mich nicht.'],
  'hört Funk': ['Einer hat eben „Frühstück“ gefunkt. Verschlüsselt.', 'Kanal vier rauscht am schönsten.'], schläft: ['(schläft)', '(murmelt etwas von einer Einschienenbahn)'],
};
const REDE = Object.entries(SAETZE).map(([tut, sagt]) => ({ wenn: { tut }, sagt }));
const BEWOHNT = {}; // Zimmer → Figur, die darin wohnt
const gastFiguren = [['hafenhotel', 21], ['polarhotel', 10]].flatMap(([haus, n]) => wahlZimmer(haus, n).map((o, i) => {
  const id = `hotels-gast-${nrVon(o)}${haus === 'polarhotel' ? '-p' : ''}`, tag = PLAN[haus][i % PLAN[haus].length](o); BEWOHNT[o] = { id, tag };
  return { id, name: `Gast aus ${nrVon(o)}`, nachts: true, tags: ['hotels-gast'], look: { hemd: HEMD[i % HEMD.length] }, tag, rede: [{ wenn: k => versorgt(k).includes(o), sagt: ['Das Kissen war genau richtig. Sagen Sie Ihrem Chef, Sie sind gut.', 'Ah, der Zimmerservice. Außer Dienst?'] }, ...REDE] };
}));
// Ist er gerade im Zimmer? Aus seinem Plan gelesen, so stimmt es auch, wenn man auf einer anderen Karte steht
const minuten = t => { const [h, m] = t.split(':').map(Number), x = h * 60 + m; return x < 330 ? x + 1440 : x; };
const daheim = (k, o) => { const e = BEWOHNT[o]?.tag.filter(e => minuten(e.von) <= k.l.min).at(-1); return e?.ort === o ? e : null; };

// ---------- Bewohnte Zimmer: so viele, wie die Leitung des Parks heute belegt hat ----------
const RANG = {}; for (const h of ['hafenhotel', 'polarhotel']) ZIMMER.filter(o => hausVon(o) === h).sort((a, b) => !BEWOHNT[a] - !BEWOHNT[b] || hashStr(a) - hashStr(b)).forEach((o, i) => { RANG[o] = i; });
export const haeuser = k => park(k)?.lies('leitung')?.hotels ?? null;
export const belegt = (k, o) => !!BEWOHNT[o] || RANG[o] < (haeuser(k)?.[hausVon(o)]?.belegt ?? (hausVon(o) === 'hafenhotel' ? 120 : 64)); // ohne Simulation: gut gebucht
const orte = Object.fromEntries(ZIMMER.map(o => [o, { dicht: true, zugang: [{ wenn: k => !belegt(k, o), sonst: BEWOHNT[o] ? `${ORT_IST[o].name}. Hier wohnt jemand.` : `${ORT_IST[o].name}. Am Griff hängt ein Schild: „Bitte nicht stören.“ Der Generalschlüssel passt. Der Anstand nicht.` }] }]));

// Klopfen: Wer da ist, macht auf und hält euch für den Zimmerservice. Das Kissen liegt in jeder Wäschekammer
export const KISSEN = 'hotels-kissen', KISSEN_AM_TAG = 3; // mehr verteilt an einem Tag keiner: Es gibt Trinkgeld dafür, und das Klopfen kostet keine Zeit
const versorgt = k => (P(k).kissen.tag === k.l.tag ? P(k).kissen.orte : []), wartet = k => (P(k).wunsch?.tag === k.l.tag ? P(k).wunsch.ort : null);
const nachtruhe = k => k.l.min >= 1320 || k.l.min < 420;
export function auswege(ort, z, k) {
  if (!BEWOHNT[ort]) return [];
  const e = daheim(k, ort), fig = BEWOHNT[ort].id, W = wartet(k), ruft = text => ({ effekt: { art: 'ruft', bei: fig, text, ms: 3500 } });
  if (W === ort && hat(k.s, KISSEN)) return [{ text: 'Kissen abgeben', kostet: { [KISSEN]: 1 }, sagt: 'Ein Arm kommt heraus, nimmt das Kissen und gibt euch Trinkgeld. Für den Zimmerservice, sagt er. Euch gehört das Hotel. Ihr nehmt es trotzdem.', wirkung: [{ wirkung: { sats: 250, ruf: { hotel: 5 }, laune: 5, zaehle: 'hotels-kissen', tagebuch: `Ein Kissen nach ${ORT_IST[ort].name} gebracht und Trinkgeld bekommen. Christian hat sich verbeugt.` } }, { wirkung: k => { P(k).kissen = { tag: k.l.tag, orte: [...versorgt(k), ort] }; P(k).wunsch = null; } }] }];
  return [{ text: 'Klopfen', ...(!e ? { sagt: 'Keiner da. Drinnen tickt ein Wecker.' }
    : nachtruhe(k) ? { sagt: 'Es dauert. Dann geht die Tür einen Spalt auf, und jemand sieht euch sehr lange an.', wirkung: { ruf: { hotel: -3 }, laune: -2, zaehle: 'hotels-geweckt', tagebuch: `Nachts bei ${ORT_IST[ort].name} geklopft. Es war niemandem recht.`, ...ruft('Wissen Sie, wie spät es ist?') } }
      : versorgt(k).includes(ort) ? { sagt: 'Die Tür geht auf. „Schon wieder Sie? Das Kissen ist wunderbar. Mehr als eins passt nicht unter einen Kopf.“', wirkung: ruft('Danke, ich habe eins.') }
      : versorgt(k).length >= KISSEN_AM_TAG ? { sagt: 'Die Tür geht auf. „Danke, alles da.“ Es hat sich herumgesprochen, dass heute die Direktion die Kissen bringt. Morgen wieder.', wirkung: ruft('Alles da, danke.') }
      : W && W !== ort ? { sagt: `Die Tür geht auf. „Bei mir eilt es nicht. ${ORT_IST[W].name} wartet schon auf ein Kissen, das hört man durch die Wand.“`, wirkung: ruft('Erst die anderen.') }
      : { sagt: 'Die Tür geht auf. „Ah, der Zimmerservice. Ich bräuchte noch ein Kissen.“ Kissen liegen in der Wäschekammer am Treppenhaus.', wirkung: [{ wirkung: k => { P(k).wunsch = { ort, tag: k.l.tag }; } }, { wirkung: ruft('Noch ein Kissen, bitte.') }] }) }];
}
const regale = [1, 2, 3, 4, 5].map(n => [`${og(n)}.waeschekammer`, 'regal']).concat([[`${POLAR}.waeschelager`, 'regal']]).map(([ort, platz], i) => ({ id: `hotels-kissenregal-${i + 1}`, ort, platz, name: 'Kissenregal', zeichen: 'hand', klein: true,
  rede: [{ sagt: k => (wartet(k) ? `Kissen, sortiert nach Müdigkeit. ${ORT_IST[wartet(k)].name} wartet auf eins.` : 'Kissen, sortiert nach Müdigkeit. Unten liegen die ganz weichen.'), wahl: [{ text: 'Ein Kissen nehmen', wenn: { nicht: { hat: KISSEN } }, zeige: 'immer', sperre: 'Ihr habt schon eins.', wirkung: { gib: { [KISSEN]: 1 } }, sagt: 'Eins, frisch bezogen.' }, { text: 'Liegen lassen' }] }] }));

// ---------- Personal im Hafenhotel ----------
const uniform = '#7A1F2B', da = (von, ort, was, i, tut, x) => ({ von, ort, platz: 'personal', ...(was && { was }), ...(i != null && { i }), tut, ...x }), WEG = { von: '05:30', weg: true }, weg = von => ({ von, weg: true });
const F = (id, name, look, tag, rede, x) => ({ id: `hotels-${id}`, name, zeigName: true, tags: ['personal', 'hotels-personal'], look: { hut: null, ...look }, tag, rede, ...x });
const auslastung = k => { const h = haeuser(k)?.hafenhotel; return h ? `Heute sind ${h.belegt} von ${h.zimmer} Zimmern belegt.` : 'Das Haus ist gut gebucht.'; };
const petersen = [
  { wenn: k => licht(k, HAUS)?.licht === 'notlicht', sagt: 'Der Strom ist weg, Herr Direktor. Ich habe Kerzen, ein Gästebuch aus Papier und keine Angst.', wahl: [{ text: 'Weitermachen' }] },
  { sagt: k => { const S = stoerfaelle(k)[0], e = rechnung(k); return [k.l.min < 660 ? 'Guten Morgen, Familie Rüther.' : k.l.min < 1080 ? 'Guten Tag, Familie Rüther.' : 'Guten Abend, Familie Rüther.', S ? `Draußen im Park läuft gerade etwas: ${S.name}. Im Haus ist alles ruhig.` : auslastung(k), e ? `Auf Ihrer Zimmerrechnung stehen ${e} Euro.` : ''].filter(Boolean).join(' '); }, wahl: [
    { text: k => `Rechnung bezahlen (${rechnung(k)} Euro, ${inSats(k, rechnung(k)).toLocaleString('de-DE')} Sats)`, wenn: k => rechnung(k) > 0, wirkung: bezahle },
    { text: 'Was steht drauf?', wenn: k => rechnung(k) > 0, sagt: k => P(k).zettel.slice(-8).map(z => `${z.was}, ${z.euro} Euro.`).join(' '), weiter: 'petersen' },
    { text: 'Das Hotel gehört uns doch', wenn: k => rechnung(k) > 0, sagt: 'Das stimmt. Die Bar auch. Die Buchhaltung gehört niemandem.', weiter: 'petersen' },
    { text: 'Was ist das für ein Schlüsselbrett?', sagt: 'Elf Haken, elf Betten. In keinem Plan. Der Architekt fand das lustig. Das Brett hängt am Stehpult, sehen Sie es sich an.' }, { text: 'Danke, das war alles' }] },
  { id: 'petersen', nur: true, sagt: 'Sonst noch etwas?', wahl: [{ text: 'Rechnung bezahlen', wenn: k => rechnung(k) > 0, wirkung: bezahle }, { text: 'Nein, danke' }] },
];
const personal = [
  F('petersen', 'Frau Petersen', { hemd: uniform, haar: '#D9D2C5', brille: true }, [WEG, da('05:45', `${HAUS}.rezeption`, 'rezeption', 0, 'führt das Gästebuch'), weg('22:05')], petersen),
  F('nielsen', 'Herr Nielsen', { hemd: uniform, hand: 'schluessel', haar: '#8A5D36' }, [WEG, da('07:00', `${HAUS}.rezeption`, 'rezeption', 1, 'gibt Schlüssel aus'), weg('19:00')], [{ sagt: ['Zimmer mit Hafenblick kosten nichts extra. Es sagt nur keiner.', 'Der Schlüssel für 214 ist weg. Der Gast aus 214 auch. Wir sehen da einen Zusammenhang.'], wahl: [{ text: 'Gut gemacht', wirkung: { ruf: { hotel: 1 }, einmal: 'hotels-lob' }, wenn: { einmal: 'hotels-lob' }, sagt: 'Das schreibe ich auf.' }, { text: 'Weitermachen' }] }]),
  F('concierge', 'Herr Ahlers, Concierge', { hemd: '#28282F', haar: '#B8B0A0' }, [WEG, da('09:00', `${HAUS}.rezeption`, 'concierge', 0, 'weiß Bescheid', { platz: 'personal' }), weg('21:00')], [{ sagt: k => (k.l.wetter.regen ? 'Es regnet, meine Herrschaften. Ich habe Schirme. Ich habe immer Schirme.' : k.l.wetter.schnee ? 'Schnee. Die Terrasse ist offen, falls Sie das mögen.' : 'Womit darf ich Ihnen den Tag erleichtern?'), wahl: [
    { text: 'Einen Schirm leihen', wenn: { nicht: { hat: 'hotels-schirm' } }, wirkung: { gib: { 'hotels-schirm': 1 }, trage: 'hotels-schirm' }, sagt: 'Schwarz, groß, mit Holzgriff. Er kennt den Weg zurück.' },
    { text: 'Schirm zurückgeben', wenn: { hat: 'hotels-schirm' }, kostet: { 'hotels-schirm': 1 }, wirkung: [{ wenn: { einmal: 'hotels-schirm-zurueck' }, wirkung: { einmal: 'hotels-schirm-zurueck', ruf: { hotel: 2 } } }], sagt: 'Sie sind der Erste, der einen zurückbringt.' },
    { text: 'Wo sieht man die Abendshow am besten?', sagt: 'Halb acht. Von der Terrasse, wenn es trocken ist. Aus Ihrem Büro in der Suite, wenn Sie klug sind.' }, { text: 'Wo wird abends etwas geboten?', sagt: 'In der Hotelbar, ab vier. Dort hängen drei Kordeln. Dahinter sitzt man nur, wenn man eingeladen ist.', wirkung: { kennt: `${HAUS}.hotelbar` } }, { text: 'Danke' }] }]),
  F('page', 'Ole, der Page', { hemd: uniform, hut: 'kappe', hand: 'koffer' }, [WEG, { von: '07:30', runde: [`${HAUS}.lobby`, `${HAUS}.halle`, `${HAUS}.gepaeckraum`, `${HAUS}.rezeption`], takt: 12, tut: 'trägt Koffer' }, { von: '22:40', ort: `${HAUS}.halle`, platz: 'treff', tut: 'schlägt den Gong', als: { hand: 'glas', bewegt: 'winkt' } }, weg('23:20')],
    [{ wenn: { tut: 'schlägt den Gong' }, sagt: 'Um Viertel vor elf den Gong. Um elf ist Ruhe. Ich darf nur einmal, hat Frau Petersen gesagt.' }, { sagt: ['Der hier ist leer. Den trage ich zum Üben.', 'Zweiundzwanzig Kilo. Laut Gast: Badesachen.', 'Der Gepäckwagen zieht nach links. Ich inzwischen auch.'] }]),
  F('nachtportier', 'Herr Voss, Nachtportier', { hemd: '#28282F', haar: '#5A5048', hand: 'zeitung' }, [da('05:30', `${HAUS}.rezeption`, 'rezeption', 2, 'macht das Licht aus'), weg('06:30'), da('21:50', `${HAUS}.rezeption`, 'rezeption', 2, 'liest die Zeitung von morgen'), da('22:50', `${HAUS}.lobby`, null, null, 'sitzt an der Haustür, den Schlüssel in der Hand', { platz: 'sitz', i: 6 })], [
    { wenn: { zaehler: { 'hotels-spaet': 3 } }, sagt: 'Das dritte Mal nach elf. Ich schreibe es nicht mehr auf. Ich habe eine eigene Seite für Sie.', wahl: [{ text: 'Gute Nacht' }] },
    { sagt: ['Um elf gehen die Türen nach draußen zu. Für Sie mache ich auf. Ich seufze dabei.', 'Nachts gehören die Flure den Uhren. Elf Stück, keine einig.', 'Wer schläft, sündigt nicht. Wer nicht schläft, kommt zu mir.'], wahl: [
      { text: 'Ein Glas Milch?', wenn: { einmal: 'hotels-milch' }, wirkung: { einmal: 'hotels-milch', satt: 6, erholung: 3, laune: 3 }, sagt: 'Warm, mit Honig. Er hat sie schon fertig gehabt.' }, { text: 'Gute Nacht' }] }], { nachts: true, tags: ['personal', 'hotels-nacht'], nah: [{ r: 5, wenn: { zeit: ['23:00', '05:00'] }, sagt: ['Leise, bitte. Der dritte Stock schläft dünn.', 'Nach elf. Ich habe nichts gesehen.'], einmal: 'besuch' }] }),
  F('nachtwaesche', 'Telse, Nachtwäsche', { hemd: '#4A3A5A', haar: '#8A5D36', hand: 'wagen', handFarbe: '#F4EFE4' }, [WEG, { von: '22:20', runde: [`${HAUS}.halle`, `${HAUS}.wandelgang`, `${HAUS}.lobby`], takt: 18, tut: 'holt die Nachtwäsche' }],
    [{ sagt: ['Vierzig Bademäntel jede Nacht. In einem steckt immer ein Löffel.', 'Nachts sind wir zu viert für zwei Hotels. Einer sitzt, eine steht, einer schweigt, eine schiebt. Ich schiebe.'] }], { nachts: true }),
  F('hausdame', 'Frau Wulff, Hausdame', { hemd: '#4A3A5A', haar: '#D9D2C5', hand: 'klemmbrett' }, [WEG, { von: '07:00', ort: `${HAUS}.hausdame`, platz: 'sitz', tut: 'teilt ein' }, { von: '09:30', runde: [1, 2, 3, 4, 5].map(n => `${og(n)}.flur-mitte`), takt: 40, tut: 'fährt mit dem Finger über Kanten' }, { von: '15:00', ort: `${HAUS}.hausdame`, platz: 'sitz', tut: 'zählt Garnituren' }, weg('18:30')],
    [{ sagt: 'Bettwäsche für zweihundertneunundzwanzig Zimmer und eine Suite. Und elf Garnituren ohne Zimmernummer. Die gehen jeden Morgen hinaus und kommen klamm, sandig oder gefroren zurück. Ich frage nicht.', wahl: [
      { text: 'Wohin gehen die elf?', sagt: 'Jeder Sack steht vor einer Tür, die keiner kennt. Am Griff hängt ein Zettel. Übersicht: das Schlüsselbrett an der Rezeption.', wirkung: { flag: 'hotels-elf-gehoert' } }, { text: 'Ist unsere Suite gemacht?', sagt: k => (P(k).gemacht === k.l.tag ? 'Seit elf. Mit Betthupferl.' : k.s.flags['hotels-schild'] ? 'Bei Ihnen hängt das Schild. Dann machen wir nichts. Das können wir auch sehr gut.' : 'Swantje kommt gegen elf.') }, { text: 'Weitermachen' }] }]),
  F('janosch', 'Janosch vom Etagenservice', { hemd: '#28282F', hand: 'tablett' }, [WEG, { von: '06:30', ort: `${og(5)}.flur-sued`, tut: 'wartet auf die Klingel' }, weg('23:10')], [{ sagt: ['Sie klingeln, ich bringe. So einfach ist das. Bis elf.', 'Zimmer 528 bestellt am meisten. Das sind Sie.'], wahl: [{ text: 'Karte zeigen', tun: { karte: 'hotels-etage' } }, { text: 'Später' }] }], { tags: ['personal', 'hotels-janosch'] }),
  ...[1, 2, 3, 4, 5].map(n => F(`maid-${n}`, n === 5 ? 'Swantje, Zimmermädchen' : ['', 'Inken', 'Maren', 'Gesa', 'Tomke'][n] + ', Zimmermädchen', { hemd: '#28282F', hand: 'wagen', handFarbe: '#F4EFE4' }, [WEG, da('08:40', `${og(n)}.etagenservice`, 'lastenaufzug', 0, 'belädt den Wagen'), { von: '09:00', runde: [`${og(n)}.flur-nord`, `${og(n)}.halle`, `${og(n)}.flur-mitte`, `${og(n)}.galerie`, `${og(n)}.flur-sued`], takt: 25, tut: 'macht die Zimmer' }, weg('14:30')],
    [{ sagt: ['Dreißig Zimmer, dreißig Kopfkissen, ein Rücken.', 'In 312 schläft einer im Schrank. Das Bett ist unberührt. Ich ziehe es trotzdem ab.', 'Handtücher auf dem Boden heißt neu. Handtücher an der Lampe heißt auch neu.'], wahl: [{ text: 'Ein Kissen, bitte', wenn: { nicht: { hat: KISSEN } }, wirkung: { gib: { [KISSEN]: 1 } }, sagt: 'Bitte. Es hat noch nie jemand Bitte gesagt.' }, { text: 'Weitermachen' }] }], { tags: ['personal', `hotels-maid${n}`] })),
];

// ---------- Personal in der Polarforschungsstation ----------
const polarPersonal = [
  F('nordin', 'Dr. Nordin, Stationsleitung', { hemd: '#D9542B', haar: '#F0D48A', brille: true }, [WEG, da('06:30', `${POLAR}.empfang`, 'rezeption', 0, 'führt das Logbuch'), weg('22:50')], [{ sagt: k => { const h = haeuser(k)?.polarhotel; return `Willkommen auf Station, Herr Direktor. ${h ? `${h.belegt} von ${h.zimmer} Kabinen sind bemannt.` : 'Die Kabinen sind gut bemannt.'} Außen minus, innen Wolldecke.`; }, wahl: [
    { text: 'Was forschen Sie hier?', sagt: 'Wie lange Gäste brauchen, bis sie merken, dass niemand forscht. Rekord: vier Tage.' }, { text: 'Wo gibt es warme Sachen?', sagt: 'Im Ausrüstungsraum, hinten rechts. Parkas verleiht Jonte. Ohne fragt er, ob alles in Ordnung ist.', wirkung: { kennt: `${POLAR}.ausruestung` } }, { text: 'Der Gang zur Halle?', sagt: 'Offen bis elf. Danach steht Ragna davor. An Ragna ist noch keiner vorbeigekommen.' }, { text: 'Weitermachen' }] }]),
  F('gastgeber', 'Eike, Gastgeber', { hemd: '#4A6FA5', hand: 'krug' }, [WEG, da('09:00', `${POLAR}.aufenthaltsraum`, 'gastgeber', 0, 'schenkt aus'), weg('22:55')], [{ sagt: ['Tee, heiß, aufs Haus. Auf Ihres also.', 'Der Ofen ist echt. Die Eisbären auf der Tapete nicht.'], wahl: [{ text: 'Tee trinken', wenn: { einmal: 'hotels-tee' }, wirkung: { einmal: 'hotels-tee', nass: -30, erholung: 4, laune: 4, ende: 'hotels-durchgefroren' }, sagt: 'Die Finger melden sich zurück. Einer nach dem anderen.' }, { text: 'Später' }] }]),
  F('jonte', 'Jonte, Ausrüstung', { hemd: '#D9542B', hut: 'kappe' }, [WEG, da('08:00', `${POLAR}.ausruestung`, 'ausruestung', 0, 'sortiert Handschuhe'), weg('22:00')], [
    { wenn: { hat: 'hotels-parka' }, sagt: 'Die stehen euch. In Orange findet man jeden wieder.', wahl: [{ text: 'Parkas zurückgeben', wirkung: k => wirke({ nimm: { 'hotels-parka': hat(k.s, 'hotels-parka') } }, k), sagt: 'Alle da. Sogar trocken.' }, { text: 'Behalten' }] },
    { sagt: 'Parkas bis minus vierzig. Stiefel. Und Handschuhe, von denen nie zwei zusammenpassen.', wahl: [{ text: 'Parkas für alle leihen', sagt: 'Bitte sehr. Jetzt seht ihr aus wie Forschung.', wirkung: fuerAlle('hotels-parka') }, { text: 'Uns ist nicht kalt' }] }]),
  F('sternfuehrer', 'Dr. Holm, Sternführer', { hemd: '#2B2F4A', haar: '#F4EFE4', hand: 'lampe' }, [WEG, da('19:30', `${deck(3)}.observatorium`, 'sternfuehrer', 0, 'stellt das Teleskop ein'), weg('22:50')], [{ sagt: k => (k.l.wetter.klar ? 'Klarer Himmel. Setzen Sie sich, ich zeige Ihnen den Großen Wagen. Er hat Parkverbot.' : 'Bewölkt. Dann erkläre ich Ihnen die Wolken. Sie sind näher und haben mehr Zeit.'), wahl: [{ text: 'Sternführung mitmachen', wenn: { einmal: 'hotels-sterne' }, zeige: 'immer', sperre: 'Heute schon gesehen. Morgen stehen sie anders.', tun: { aktivitaet: 'hotels-sterne' } }, { text: 'Später' }] }]),
  F('ragna', 'Ragna, Nachtwache', { hemd: '#2B4C7E', hand: 'lampe', hut: 'kappe' }, [da('05:30', `${POLAR}.gang`, null, null, 'steht vor der Tür zur Halle', { platz: 'geraet', i: 1, haltung: 'steht' }), weg('06:00'), da('22:40', `${POLAR}.gang`, null, null, 'steht vor der Tür zur Halle', { platz: 'geraet', i: 1, haltung: 'steht' })], [{ sagt: ['Elf Uhr heißt elf Uhr. Auch auf der Uhr vom Chef.', 'Die Halle schläft. Die Pinguine sind aus Kunststoff. Trotzdem.'] }], { nachts: true }),
  F('kabinenservice', 'Fenja, Kabinenservice', { hemd: '#4A6FA5', hand: 'wagen' }, [WEG, { von: '09:00', runde: [1, 2, 3].flatMap(n => [`${deck(n)}.flur-nord`, `${deck(n)}.flur-sued`]), takt: 40, tut: 'macht die Kabinen' }, weg('14:00')], [{ sagt: ['Felle ausschütteln, Bullauge putzen, Funk leiser drehen. In dieser Reihenfolge.', 'In 217 hat jemand einen Schneemann im Waschbecken. Er hält sich gut.'] }]),
  // Sternführer und Butler, die nur dort stehen, wo man sie braucht
  F('butler', 'Der Butler', { hemd: '#28282F', hose: '#28282F', haar: '#D9D2C5', hand: 'tablett', kurz: false }, [da('05:30', 'park-u-herz-der-pyramide.butler', 'butler', 0, 'schweigt passend')], [{ wenn: { phase: ['frueh', 'fruehstueck'] }, sagt: 'Guten Morgen.' }, { sagt: ['Sehr wohl.', 'Gewiss.', 'Der Schacht führt heute besonders schönes Wasser, wenn ich das sagen darf.'], wahl: [{ text: 'Seit wann stehen Sie hier?', sagt: 'Seit der Eröffnung. Mit Pausen, von denen Sie nichts gemerkt haben.' }, { text: 'Nichts weiter' }] }], { nachts: true, tags: ['personal', 'hotels-butler'] }),
];

const dinge = {
  [KISSEN]: { name: 'Kissen', text: 'Frisch bezogen. Wird irgendwo erwartet.', platz: 'hand', stapel: 1, zeichne: { form: 'handtuch', farbe: '#F4EFE4' } },
  'hotels-schirm': { name: 'Schirm vom Concierge', text: 'Schwarz, Holzgriff, eigenes Selbstbewusstsein.', platz: 'hand', stapel: 1, schutz: { nass: 0.1 }, zeichne: { form: 'schirm', farbe: '#28282F' } },
  'hotels-parka': { name: 'Parka der Station', text: 'Orange, bis minus vierzig. In der Tasche steckt ein fremder Kaugummi.', platz: 'oben', stapel: 6, tags: ['warm'], zeichne: { form: 'hemd', farbe: '#D9542B' }, schutz: { nass: 0.4 } },
};
// Gesprächskreis der Gäste: Was die Familie nachts erlebt hat, ist beim Frühstück schon herum
const sprueche = [
  { wenn: { ort: `${HAUS}.halle` }, wer: 'christian', sagt: k => `Fünf Stockwerke, eine Treppenhalle. Und ${parkName(k)} gibt es gratis dazu.` }, { wenn: { ort: [`${HAUS}.lobby`] }, wer: 'hildegard', sagt: 'Hier putzt einer richtig. Das sieht man an den Ecken.' }, { wenn: { ort: `${HAUS}.wandelgang` }, wer: 'viktor', sagt: 'Der Kanal ist künstlich. Der Rost ist echt gemalt.' },
  { wenn: { ort: `${POLAR}.aufenthaltsraum` }, wer: 'viktor', sagt: 'Funkgeräte. Endlich reden Leute, die etwas zu sagen haben.' }, { wenn: { ort: `${POLAR}.gang` }, wer: 'hildegard', sagt: 'Vorne warm, hinten kalt. Wie bei uns der Flur.' },
];
const rufworte = { hotel: { name: 'Hotels', stufen: [[60, 'Hausfreunde'], [30, 'gern gesehen'], [10, 'bekannt'], [-4, 'Gäste'], [-20, 'auffällig'], [-50, 'Seite drei im Nachtbuch']] } };
export default { figuren: [...personal, ...polarPersonal, ...gastFiguren], punkte: regale, orte, dinge, sprueche, rufworte };
export { BEWOHNT, ZIMMER, daheim };
