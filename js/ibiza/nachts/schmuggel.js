// Ibiza-Welt, Paket „nachts“, Punkt 3: das Boot ohne Licht. Dienstag, Donnerstag, Sonntag, trocken und nicht stürmisch, jedes Mal ein anderer Strand.
// Was geschmuggelt wird, ist harmlos und je Nacht verschieden (Hummus, Leberwurst, Strohhüte, Enten, Gartenzwerge). Zuschauen, tragen, verpfeifen,
// klauen oder bestellen: Das Vertrauen (merk v bei Tito) wächst über die Nächte und zeigt sich am Tag.
import { WT, wirke, hat } from '../kern.js';
import { N, B, TROCKEN, heute, gestern, jeNacht, SCHMUGGEL_ORT, KISTEN, findetStatt } from './nacht.js';
import { BROETCHEN } from './schicht.js';

const TI = N('schmuggler'), TR = N('traeger'), EV = N('schmuggel'), KISTE = N('kiste'), FR = N('fracht'), DA = { ereignis: EV }, WEG = { von: '05:30', weg: true };
export const LEBERWURST = N('leberwurst');
export const LIEFERN = 3, MITFAHREN = 6; // ab diesem Vertrauen
const v = k => k.s.merk[TI]?.v || 0, stueck = id => ({ [FR]: N(`f-${id}`) });
// id = Ding, das in der Kiste liegt
export const INHALT = [
  { id: N('hummus'), kurz: 'Hummus. Zwölf Gläser, handbeschriftet: „Für M.“', gib: { [N('hummus')]: 1 } },
  { id: LEBERWURST, kurz: 'Leberwurst. Deutsche. Grobe. Auf der Insel gibt es nur feine.', gib: { [LEBERWURST]: 2 } },
  { id: N('strohhut'), kurz: 'Strohhüte. „Original Ibiza“, steht drin. Darunter: „Made in Bottrop“.', gib: { [N('strohhut')]: 2 } },
  { id: N('ente'), kurz: 'Quietscheenten. Vierzig Stück. Sie quietschen bei jedem Schritt, darum geht es so langsam.', gib: { [N('ente')]: 5 } },
  { id: N('zwerg'), kurz: 'Gartenzwerge. Sie gucken alle in dieselbe Richtung.', gib: { [N('zwerg')]: 1 } },
];
export const inhalt = k => jeNacht(INHALT, k, 'fracht');
const oeffne = (k, i = inhalt(k)) => wirke([{ wirkung: { gib: i.gib, sammle: stueck(i.id.slice(7)) } }, { wirkung: { sagt: `In der Kiste: ${i.kurz}`, tagebuch: `Eine Kiste vom Boot ohne Licht. ${i.kurz}` } }], k);
const vertraue = (k, n) => wirke({ merkeBei: { [TI]: { v: `${n < 0 ? '' : '+'}${n}` } } }, k);

const boese = k => (k.s.merk[TI]?.beklaut || 0) + (k.s.merk[TI]?.gepetzt || 0) > 0;
const versoehnt = { merke: { beklaut: 0, gepetzt: 0, v: 1 } };
const tito = {
  id: TI, name: 'Tito', bild: B('g-tito'), zeigName: true, tags: ['verkaeufer'], nachts: true,
  tag: [WEG, { von: '10:30', ort: 'strand-ost', platz: 'verkauf', i: 1, wenn: { wetter: 'schoen' }, als: { hand: 'tasche' }, tut: 'verkauft Strohhüte' }, { von: '10:30', weg: true }, { von: '14:30', weg: true },
    ...Object.entries(SCHMUGGEL_ORT).map(([tag, ort]) => ({ von: '01:40', wenn: { ...DA, tag }, ort, platz: 'verkauf', i: 3, tut: 'wartet auf nichts Bestimmtes' })), { von: '01:40', weg: true }],
  nah: [{ wenn: { tut: 'wartet auf nichts Bestimmtes' }, r: 5, sagt: ['Psst. Wir sind Fischer.', 'Kein Licht. Das Boot ist schüchtern.', 'Ihr seht nichts. Es ist ja dunkel.'], einmal: 'tag' }],
  rede: [
    { wenn: [{ tut: 'verkauft Strohhüte' }], sagt: k => (k.s.merk[TI]?.gepetzt ? 'Kennen wir uns? Nein. Heute Nacht kam einer mit Taschenlampe. Den kannte ich auch nicht.' : v(k) >= 4 ? 'Guten Tag, fremde Leute. Er zwinkert so lange, bis es auffällt.' : v(k) > 0 ? 'Wir haben uns nie gesehen. Schon gar nicht nachts. Hut?' : 'Echte Strohhüte! Original Ibiza! Fragen Sie nicht, wo Ibiza liegt.'), wahl: [
      { text: 'Einen Hut kaufen', kostet: { sats: 250 }, wirkung: { gib: { [N('strohhut')]: 1 } }, sagt: 'Steht Ihnen. Nicht nass werden lassen. Oder feucht. Oder tragen.' },
      { text: 'Wann kommt das nächste Boot?', wenn: k => v(k) > 0, sagt: k => `Welches Boot? … ${findetStatt('schmuggel', k) ? `Heute. Zwanzig vor zwei. ${ORTSATZ[SCHMUGGEL_ORT[WT[k.l.wt]]]}` : 'Dienstag, Donnerstag, Sonntag. Wenn es trocken ist und kein Sturm.'}` },
      { text: 'Weitergehen' }] },
    { wenn: boese, sagt: k => `Da sind sie. ${k.s.merk[TI].beklaut ? 'Uns fehlt eine Kiste.' : 'Uns fehlt ein ganzes Boot voll.'} Wir sind nicht böse. Wir sind enttäuscht. Das ist schlimmer, sagt meine Mutter.`, wahl: [
      { text: 'Den Schaden bezahlen', kostet: { sats: 800 }, wirkung: versoehnt, sagt: 'Vergessen. Ihr dürft wieder tragen. Von vorn.' },
      { text: 'Warme Brötchen für alle', wenn: { hat: BROETCHEN }, zeige: 'immer', sperre: 'Fermín backt welche. Nachts um drei, in der Personalküche.', kostet: { [BROETCHEN]: 1 }, wirkung: versoehnt, sagt: 'Noch warm. … Das ist unfair. Verziehen.' },
      { text: 'Rückwärts gehen' }] },
    { sagt: k => (v(k) > 0 ? `(Vertrauen ${v(k)}) ` : '') + (v(k) >= MITFAHREN ? 'Kollegen! Heute ist es leicht. Danach fahren wir eine Runde, wenn ihr wollt.' : v(k) >= LIEFERN ? 'Ihr wieder. Gut. Braucht ihr was? Wir liefern auch. An die Tür.' : v(k) > 0 ? 'Die von neulich. Gute Augen, schlechtes Gedächtnis. So mag ich das.' : 'Ein Boot, kein Licht, drei Männer, viele Kisten. „Wir angeln“, sagt der mit dem Hut. „Kisten.“'), wahl: [
      { text: 'Beim Tragen helfen', wenn: { einmal: N('getragen') }, zeige: 'immer', sperre: 'Eine Fuhre je Nacht. Wer zweimal geht, wird gesehen.', tun: { aktivitaet: N('tragen') } },
      { text: 'Was ist da drin?', sagt: k => (v(k) > 0 ? inhalt(k).kurz : 'Fisch. Eckiger.') },
      { text: 'Etwas bestellen', wenn: [k => v(k) >= LIEFERN, k => !k.s.flags[N('bestellt')]], zeige: 'immer', sperre: `Geliefert wird an Freunde, ab Vertrauen ${LIEFERN}, eine Kiste zur Zeit. Tragen hilft.`, weiter: 'liste' },
      { text: 'Eine Runde mitfahren', wenn: [k => v(k) >= MITFAHREN, { einmal: N('mitgefahren') }], zeige: 'immer', sperre: `Ins Boot dürfen nur Kollegen, ab Vertrauen ${MITFAHREN}, eine Runde je Nacht.`, tun: { aktivitaet: N('bootsfahrt') } },
      { text: 'Wir haben nichts gesehen.', wenn: { einmal: N('nichts-gesehen') }, sagt: 'Er drückt euch 200 Sats in die Hand. „Dann habt ihr das auch nicht gesehen.“', wirkung: k => { wirke({ einmal: N('nichts-gesehen'), sats: 200 }, k); if (!v(k)) vertraue(k, 1); } },
      { text: 'Weitergehen' }] },
    { id: 'liste', nur: true, sagt: 'Sechshundert Sats, morgen früh vor eurer Tür. Ohne Rechnung, ohne Klopfen. Was darf es sein?', wahl: [...INHALT.map((x, i) => ({ text: ['Hummus', 'Leberwurst', 'Strohhüte', 'Quietscheenten', 'Ein Gartenzwerg'][i], kostet: { sats: 600 }, wirkung: { flag: { [N('bestellt')]: i + 1, [N('bestellt-tag')]: 0 } }, sagt: 'Notiert. Also: gemerkt. Aufschreiben tun wir nichts.' })), { text: 'Doch nichts' }] },
  ],
};
const ORTSATZ = { 'strand-ost': 'Ganz hinten, Oststrand.', 'strand-palace': 'Vorn, am Strand vom Palace.', 'strand-mitte': 'Mittlerer Strand, beim Turm.' };
const traeger = {
  id: TR, name: 'Träger', n: 2, zusammen: true, tags: ['schmuggel'], nachts: true, look: { hemd: '#28282F', hose: '#28282F', kurz: false, hut: 'kappe', hand: 'koffer', handFarbe: '#8A6A45' },
  tag: [WEG, { von: '01:40', wenn: DA, mit: TI, tut: 'trägt Kisten' }, { von: '01:40', weg: true }],
  plausch: [['Was ist drin?', 'Es quietscht. Mehr weiß ich nicht.'], ['Licht aus!', 'Das ist der Mond.'], ['Links rum oder rechts?', 'Leise rum.']],
  rede: [{ sagt: 'Wir sprechen kein Deutsch. „Nein“, sagt der andere. „Wir sprechen kein Deutsch.“', wahl: [{ text: 'Verstanden.' }] }],
};

const verpfeife = { wirkung: k => {
  wirke([{ wirkung: { loese: { [EV]: 1 }, einmal: N('razzia'), merkeBei: { [TI]: { gepetzt: '+1' } }, ruf: { personal: 5 }, sats: 800, sammle: stueck('razzia'), ton: 'alarm' } }, { wirkung: { tagebuch: 'Das Boot ohne Licht gemeldet. Beschlagnahmt wurde alles Essbare.' } }], k); vertraue(k, -4); } };
const melden = { text: 'Am Strand liegt ein Boot ohne Licht.', wenn: DA, vorn: true, sagt: 'Ein Boot? Mit Kisten? Er pfeift, drei Taschenlampen gehen an, ein Motor heult auf. 800 Sats Finderlohn, und beim Frühstück gibt es morgen etwas Besonderes.', wirkung: verpfeife.wirkung };
const kistenAm = ([tag]) => ({
  id: N(`kisten-${tag}`), karte: 'out', at: KISTEN[tag], name: 'Kisten im Sand', zeichen: 'lupe', bild: B('d-kiste'), wenn: { ...DA, tag }, ohneMerk: true,
  rede: [{ sagt: 'Neun Kisten im Sand, daneben ein Boot ohne Licht. Die Männer schauen gerade alle aufs Meer. Oder tun so.', wahl: [
    { text: 'Hinhocken und zusehen', wenn: { einmal: N('beobachtet') }, zeige: 'immer', sperre: 'Mehr gibt es heute nicht zu sehen. Es ist wirklich sehr dunkel.', tun: { aktivitaet: N('beobachten') } },
    { text: 'Eine Kiste mitnehmen', wenn: { einmal: N('geklaut') }, zeige: 'immer', sperre: 'Sie zählen jetzt mit.', sagt: 'Schwerer als gedacht. „EY!“ Zwei Mann in Schwarz drehen sich um. Rennt! Um Ecken, hinter Hecken, durch Türen.', wirkung: k => {
      wirke({ einmal: N('geklaut'), gib: { [KISTE]: 1 }, merkeBei: { [TI]: { beklaut: '+1' } }, tat: { was: 'Schmugglern eine Kiste geklaut', schwere: 4, zeuge: false }, jagd: JAGD }, k); vertraue(k, -3); } },
    { text: 'Nichts gesehen haben', sagt: 'Ihr geht. Hinter euch atmet jemand aus.' }] }],
});
const JAGD = { von: TR, n: 2, sek: 8, ruft: 'EY! Die Kiste!', grund: 'Kistenklau', entkommen: { laune: 8, sammle: stueck('geklaut'), sagt: 'Abgehängt. Die Kiste ist eure. Aufmachen geht in der Tasche.', tagebuch: 'Schmugglern eine Kiste geklaut und entkommen. Wir sind jetzt Leute, die so etwas tun.' },
  gefasst: [{ wenn: { hat: KISTE }, wirkung: { nimm: KISTE } }, { wirkung: { nass: 80, laune: -3, sagt: 'Eingeholt. Sie nehmen die Kiste und tunken euch einmal ins Meer. Höflich, einer nach dem anderen.', tagebuch: 'Von Schmugglern ins Meer getunkt. Es war angemessen.' } }] };

// ---------- Am Tag danach ----------
const enten = k => !!k.s.flags[N('enten')];
export default {
  daten: [INHALT, { sammle: { [FR]: [...INHALT.map(i => i.id.slice(7)), 'gesehen', 'tragen', 'lieferung'].map(x => N(`f-${x}`)) } }, { gib: { [KISTE]: 1 } }, JAGD, verpfeife, { loese: { [EV]: 1 }, sammle: stueck('razzia') }],
  figuren: [tito, traeger],
  ereignisse: [{ id: EV, name: 'Boot ohne Licht', still: true, tage: Object.keys(SCHMUGGEL_ORT), um: '01:40', dauer: 110, chance: 1, wenn: { ...TROCKEN, wind: { bis: 2 } } }],
  dinge: {
    [KISTE]: { name: 'Kiste vom Boot', text: 'Zugenagelt, ohne Absender. Der Markt nimmt sie ungeöffnet. Aufmachen ist ehrlicher.', bild: B('d-kiste'), tags: ['diebesgut'], hehler: 700, benutzen: { wirkung: k => oeffne(k) } },
    [N('hummus')]: { name: 'Zwölf Gläser Hummus', text: 'Handbeschriftet: „Für M., keine Fragen“. Moshe verkauft tagsüber Wohnrechte und fragt nie.', stapel: 2, bild: B('d-hummus'), benutzen: { wirkung: { satt: 22, laune: 3 }, sagt: 'Ein ganzer Satz Hummus. Ohne Brot. Es war Nacht, es zählt nicht.' } },
    [LEBERWURST]: { name: 'Grobe Leberwurst', text: 'Deutsche. Hildegard sucht seit der Landung danach. Das Nachtpersonal nimmt sie als Eintrittskarte.', bild: B('d-leberwurst'), benutzen: { wirkung: { satt: 25, laune: 5 }, sagt: 'Grob. Endlich etwas auf dieser Insel, das nicht fein sein will.' } },
    [N('strohhut')]: { name: 'Strohhut „Original Ibiza“', text: 'Hält Sonne ab, bis er nass wird. Innen steht „Made in Bottrop“. Engländer zahlen dafür.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.6 }, zeichne: { form: 'strohhut', farbe: '#EFD9A0' }, bild: B('d-strohhut') },
    [N('ente')]: { name: 'Quietscheente', text: 'Gehört ins Wasser. Am besten in viel davon, wo Kinder sind: Kinderpool.', bild: B('d-ente'), benutzen: { bleibt: true, wirkung: { laune: 2, ton: [{ f: 1200, t: 0.08, type: 'square' }, { f: 900, t: 0.1, type: 'square' }] }, sagt: 'Quietsch.' } },
    [N('zwerg')]: { name: 'Gartenzwerg', text: 'Guckt streng. Im Garten am Palace ist zwischen den Beeten noch Platz.', stapel: 2, bild: B('d-zwerg') },
  },
  aktivitaeten: {
    [N('tragen')]: { form: 'weg', name: 'Kiste zum Lieferwagen tragen', text: 'Der Wagen steht oben an der Zufahrt zum Strand. Kein Licht, keine Security.', ziel: 'zufahrt-strand', waechter: ['security'], r: 4, sek: 240, tempo: 0.85, traegt: { form: 'koffer', farbe: '#8A6A45' },
      geschafft: k => { vertraue(k, 2); wirke([{ wirkung: { einmal: N('getragen'), sats: 700, gib: { [KISTE]: 1 }, sammle: stueck('tragen'), zaehle: N('getragen') } }, { wirkung: { tagebuch: 'Nachts eine Kiste getragen. Wir wissen nicht, für wen. Er weiß es auch nicht.' } }], k); }, geschafftText: 'Klappe zu. 700 Sats und eine Kiste für euch. „Ihr tragt schön.“ Sie vertrauen euch ein Stück mehr.',
      erwischt: { ruf: { personal: -3 }, einmal: N('getragen'), tat: { was: 'nachts mit fremder Kiste unterwegs', schwere: 8, zeuge: true } }, erwischtText: '„Was ist in der Kiste?“ „Fisch. Eckiger.“ Er schreibt es genau so auf.', abbruch: { einmal: N('getragen'), laune: -1 } },
    [N('beobachten')]: { form: 'dauer', name: 'Im Sand liegen und zusehen', text: 'Neun Kisten, drei Männer, ein Hut. Einer zählt laut und verzählt sich.', haltung: 'steht', min: 12, sek: 6, solange: DA, umzug: 'Das Boot legt ab.', wirkt: { laune: 10, erholung: 4 },
      ende: k => { wirke([{ wirkung: { einmal: N('beobachtet'), sammle: stueck('gesehen') } }, { wirkung: { sagt: `Jetzt wisst ihr, was drin ist: ${inhalt(k).kurz} Sie kommen dienstags, donnerstags und sonntags um zwanzig vor zwei.`, tagebuch: 'Ein Boot ohne Licht beobachtet. Der mit dem Hut hat zurückgewunken.' } }], k); if (!v(k)) vertraue(k, 1); } },
    [N('bootsfahrt')]: { form: 'dauer', name: 'Runde ohne Licht', text: 'Der Motor flüstert. Das Hotel sieht von hier aus wie ein Schiff, das vergessen hat abzulegen.', haltung: 'steht', min: 35, sek: 9, wirkt: { laune: 20, erholung: 15 },
      ende: { einmal: N('mitgefahren'), versetze: { ort: 'rettungsturm', sauber: true }, sammle: stueck('boot'), tagebuch: 'Mit Tito einmal um die Bucht, ohne Licht. Er hat uns am Rettungsturm abgesetzt und „Kollegen“ gesagt.', sagt: 'Abgesetzt am Rettungsturm. Tito gibt euch die Hand. „Ihr kriegt ab jetzt jede Nacht euren Teil.“' } },
  },
  punkte: [
    ...Object.entries(SCHMUGGEL_ORT).map(kistenAm),
    { id: N('lieferung'), karte: 'wing-3000', at: [5.5, 14.5], name: 'Kiste vor der Tür', zeichen: 'hand', bild: B('d-kiste'), ohneMerk: true, wenn: k => (k.s.flags[N('bestellt-tag')] || k.l.tag) < k.l.tag && !!k.s.flags[N('bestellt')], rede: [{ sagt: 'Eine Kiste vor eurer Tür. Kein Absender. Obendrauf: „Fisch“.', wahl: [
      { text: 'Aufmachen', wirkung: k => { const i = INHALT[k.s.flags[N('bestellt')] - 1]; wirke({ flagWeg: [N('bestellt'), N('bestellt-tag')] }, k); if (i) { oeffne(k, i); wirke({ sammle: stueck('lieferung') }, k); } } }, { text: 'Erst mal stehen lassen' }] }] },
    { id: N('razzia-buffet'), ort: 'la-sal', platz: 'sitz', i: 6, name: 'Beschlagnahmtes', zeichen: 'teller', bild: B('d-leberwurst'), ohneMerk: true, wenn: [{ zeit: ['07:00', '10:30'] }, gestern('razzia')], rede: [{ sagt: 'Ein Schild am Buffet: „Heute grobe Leberwurst, solange der Vorrat reicht.“ Woher sie kommt, steht nicht dabei. Ihr wisst es.', wahl: [
      { text: 'Zugreifen', wenn: { einmal: N('razzia-satt') }, wirkung: { einmal: N('razzia-satt'), satt: 25, laune: 4 }, sagt: 'Sie schmeckt. Ein bisschen nach Verrat.' }, { text: 'Weitergehen' }] }] },
    { id: N('enten'), ort: 'kinderpool-palace', platz: 'einstieg', i: 0, name: 'Entenpool', zeichen: 'ball', bild: B('d-ente'), ohneMerk: true, wenn: k => enten(k) || hat(k.s, N('ente')) >= 5, rede: [
      { wenn: enten, sagt: 'Der Kinderpool ist gelb. Alles quietscht. Ein Bademeister versucht, sie zu zählen, und fängt immer wieder von vorn an.', wahl: [{ text: 'Eine Ente retten', wenn: { einmal: N('ente-raus') }, wirkung: { einmal: N('ente-raus'), gib: { [N('ente')]: 1 }, laune: 3 }, sagt: 'Sie quietscht dankbar.' }, { text: 'Zusehen', wirkung: { laune: 1 } }] },
      { sagt: 'Ein leerer Kinderpool und fünf Enten in der Tasche. Es passt zusammen.', wahl: [{ text: 'Alle fünf aussetzen', wenn: { hat: { [N('ente')]: 5 } }, kostet: { [N('ente')]: 5 }, wirkung: { flag: N('enten'), laune: 10, ruf: { personal: 2 }, sammle: stueck('entenpool'), effekt: { art: 'spritzt', n: 10, r: 2 }, tagebuch: 'Fünf geschmuggelte Enten im Kinderpool ausgesetzt. Am Morgen waren es vierzig.' }, sagt: 'Sie schwimmen los. Tito muss davon gehört haben: Aus den Büschen kommen immer mehr.' }, { text: 'Behalten' }] }] },
    { id: N('zwerg'), ort: 'garten-palace', platz: 'sitz', i: 1, name: 'Platz zwischen den Beeten', zeichen: 'hand', ohneMerk: true, wenn: k => !k.s.flags[N('zwerg-steht')] && hat(k.s, N('zwerg')) > 0, rede: [{ sagt: 'Zwischen zwei Beeten ist genau so viel Platz, wie ein Zwerg breit ist.', wahl: [{ text: 'Den Zwerg hinstellen', kostet: { [N('zwerg')]: 1 }, wirkung: { flag: { [N('zwerg-steht')]: 1 }, laune: 5, sammle: stueck('zwerg-steht'), tagebuch: 'Einen Gartenzwerg in den Hotelgarten gestellt. Er guckt zum Pool.' }, sagt: 'Er steht. Er guckt streng zum Pool. Mal sehen, was der Gärtner sagt.' }, { text: 'Noch nicht' }] }] },
    { id: N('zwerg-da'), ort: 'garten-palace', platz: 'sitz', i: 1, name: 'Manfred', zeichen: 'lupe', bild: B('d-zwerg'), ohneMerk: true, wenn: { flag: N('zwerg-steht') }, rede: [{ sagt: k => (k.l.phase === 'tief' ? 'Der Zwerg steht drei Schritte weiter links als am Tag. Ganz sicher.' : 'Der Zwerg passt auf. Vor ihm liegt eine Münze. Gäste sind komisch.'), wahl: [{ text: 'Die Münzen einsammeln', wenn: { einmal: N('zwerg-geld') }, wirkung: { einmal: N('zwerg-geld'), sats: 90 }, sagt: '90 Sats. Er sieht weg. Er ist ein guter Partner.' }, { text: 'Salutieren', wirkung: { laune: 1 } }] }] },
  ],
  anhang: [
    ...['gaeste-security-nacht', 'weltlauf-nachtwache'].map(figur => ({ figur, wahl: [melden] })),
    { figur: 'familie-moshe', wahl: [{ text: 'Zwölf Gläser. Keine Fragen.', wenn: { hat: N('hummus') }, kostet: { [N('hummus')]: 1 }, sagt: 'Moshe sieht sich um. „Von meiner Tante. Sie wohnt auf einem Boot.“ Er zahlt, ohne zu handeln. Das hat noch keiner erlebt.', wirkung: { sats: 1400, merke: { hummus: '+1' }, ruf: { familie: 2 }, tagebuch: 'Moshe hat bezahlt, ohne zu handeln. Es ging um Hummus.' } }],
      nah: [{ wenn: { merk: { hummus: 1 } }, r: 4, sagt: ['Hausgemacht! Von meiner Tante! Sie kommt nachts!', 'Zu jedem Wohnrecht ein Glas Hummus. Ohne Rechnung.'], einmal: 'tag' }] },
    { figur: 'familie-hildegard', wahl: [{ text: 'Grobe Leberwurst. Deutsche.', wenn: { hat: LEBERWURST }, kostet: { [LEBERWURST]: 1 }, sagt: 'Grobe? … GROBE! Ich frage nicht, wo du sie herhast. Ich frage, wo der Rest ist. Hier, Kekse. Setz dich.', wirkung: { ruf: { familie: 6 }, laune: 6, satt: 8, tagebuch: 'Hildegard grobe Leberwurst besorgt. Sie hat uns umarmt. Und dann das Messer verlangt.' } }] },
    { tags: ['englaender'], wahl: [{ text: 'Original-Ibiza-Hut, 300 Sats', wenn: { hat: N('strohhut') }, kostet: { [N('strohhut')]: 1 }, chance: { basis: 0.7, kunst: 'handeln' }, gut: { sagt: '„Proper local, that!“ Er setzt ihn auf. Innen liest er „Bottrop“ und nickt. „Lovely village.“', wirkung: { sats: 300 } }, schlecht: { sagt: '„Bottrop? I’ve been to Bottrop.“ Er behält ihn trotzdem, aber für hundert.', wirkung: { sats: 100 } } }] },
    { figur: 'entdecken-olmo', wahl: [{ text: 'Der Zwerg? Welcher Zwerg?', wenn: [{ flag: N('zwerg-steht'), einmal: N('zwerg-olmo') }, { nicht: { merk: { zwerg: 1 } } }], sagt: 'Er stand heute früh da. Er guckt wie mein Vater. Er bleibt. Er heißt Manfred. Wer ihn gebracht hat, darf in meinen Garten.', wirkung: { einmal: N('zwerg-olmo'), merke: { zwerg: 1 }, ruf: { personal: 5 }, gib: { 'entdecken-strauss': 1 } } }] },
  ],
  sammlungen: { [FR]: { name: 'Fracht ohne Licht', text: 'Was nachts an den Strand kommt und wo es bleibt.', eintraege: [
    ['hummus', 'Hummus für M.', 'Von einer Tante auf einem Boot.', 'Kisten öffnen: Jede Nacht ist etwas anderes drin.'], ['leberwurst', 'Grobe Leberwurst', 'Auf dieser Insel gilt fein als Fortschritt.', 'Kisten öffnen. Oder bei Tito bestellen.'], ['strohhut', 'Hüte aus Bottrop', 'Original.', 'Kisten öffnen.'], ['ente', 'Quietscheenten', 'Der Grund, warum man sie hört.', 'Kisten öffnen.'], ['zwerg', 'Gartenzwerg', 'Er guckt streng.', 'Kisten öffnen.'],
    ['gesehen', 'Zugesehen', 'Der mit dem Hut hat zurückgewunken.', 'Dienstag, Donnerstag, Sonntag, zwanzig vor zwei am Strand.'], ['tragen', 'Mitgetragen', '„Fisch. Eckiger.“', 'Tito sucht Leute mit starken Armen.'], ['geklaut', 'Eine Kiste geklaut', 'Und schneller gewesen.', 'Man müsste nur rennen können.'], ['razzia', 'Verpfiffen', 'Beschlagnahmt wurde alles Essbare.', 'Der Nachtstreife vom Boot erzählen.'],
    ['lieferung', 'Lieferung an die Tür', 'Absender: Fisch.', `Tito liefert ab Vertrauen ${LIEFERN}.`], ['boot', 'Eine Runde ohne Licht', '„Kollegen.“', `Tito nimmt euch mit ab Vertrauen ${MITFAHREN}.`], ['entenpool', 'Vierzig Enten', 'Der Bademeister zählt noch.', 'Fünf Enten und ein Kinderpool.'], ['zwerg-steht', 'Manfred', 'Er darf bleiben.', 'Ein Zwerg, ein Garten, ein Gärtner.'],
  ].map(([id, name, text, hinweis]) => ({ id: N(`f-${id}`), name, text, hinweis })), belohnung: [{ ab: 5, text: 'Halbe Ladung', wirkung: { sats: 800 } }, { alle: true, text: 'Ganze Ladung', wirkung: { sats: 3000, tagebuch: 'Alles gesehen, was nachts an den Strand kommt. Wir sagen nichts.' } }] } },
  on: {
    tag(k) { if (k.s.flags[N('bestellt')] && !k.s.flags[N('bestellt-tag')]) wirke({ flag: { [N('bestellt-tag')]: k.l.tag - 1 } }, k); }, // bestellt gestern Nacht: steht ab heute früh da
    ort(k, neu) { if (neu === SCHMUGGEL_ORT[WT[k.l.wt]] && k.l.ereignisse.includes(EV) && !heute('boot-gehoert')(k)) wirke({ einmal: N('boot-gehoert'), sagt: 'Ein Motor, ganz leise. Dann keiner mehr. Am Wasser stehen drei Männer und ein Boot ohne Licht.' }, k); },
  },
  // Steht im Programm unter „Man hört“, sobald man Tito kennt: wo es weitergeht und wie weit man ist
  gehoert: k => [...(k.s.flags[N('bestellt')] && k.s.flags[N('bestellt-tag')] < k.l.tag && k.s.flags[N('bestellt-tag')] ? [{ id: N('kiste-da'), jetzt: true, text: 'Eure Bestellung ist da: eine Kiste vor der Tür, Flügel 3000.', wann: 'jetzt', ort: 'wing-3000.flur' }] : []),
    ...(boese(k) ? [{ id: N('tito'), jetzt: k.l.ereignisse.includes(EV), text: 'Tito ist enttäuscht von euch. 800 Sats oder ein Nachtbrötchen von Fermín, dann ist es vergessen.', wann: 'Di, Do, So ab 01:40, trocken', ort: SCHMUGGEL_ORT[WT[k.l.wt]] || 'strand-ost' }] : v(k) > 0 ? [{ id: N('tito'), jetzt: k.l.ereignisse.includes(EV), text: `Tito vertraut euch: ${Math.min(v(k), MITFAHREN)} von ${MITFAHREN}. Ab ${LIEFERN} liefert er, ab ${MITFAHREN} nimmt er euch mit. Tragen hilft.`, wann: 'Di, Do, So ab 01:40, trocken', ort: SCHMUGGEL_ORT[WT[k.l.wt]] || 'strand-ost' }] : [])],
};
