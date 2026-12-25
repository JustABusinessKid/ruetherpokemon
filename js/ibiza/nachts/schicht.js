// Ibiza-Welt, Paket „nachts“, Punkt 1: die Nachtschicht. Fünf, die man tagsüber nur schlafend trifft: Portier, Bäcker, Poolreiniger, Bohnertrupp und
// Nachtwache. Jeder hat etwas, das es nur bei ihm gibt (Schlüssel und Mütze, warme Brötchen, den Fang des Tages, die Bohnermaschine, den Nachtfunk).
import { WT, wirke, hat, beende } from '../kern.js';
import { stoffe } from '../zimmer/stoff.js';
import { HINWEISE, VERMERK } from '../entdecken/hilfen.js';
import { N, B, TIEF, TROCKEN, NASS, heute, gestern, jeNacht, heuteNacht, satz, findetStatt, SCHMUGGEL_ORT } from './nacht.js';

const PO = N('portier'), BA = N('baecker'), PR = N('poolreiniger'), BO = N('bohnertrupp'), WA = N('wache');
export const SCHLUESSEL = N('schluessel'), MUETZE = N('muetze'), BROETCHEN = N('broetchen'), GEBISS = N('gebiss'), TOUPET = N('toupet'), FUNK = N('funk');
const NUR = N('nur'), WEG = { von: '05:30', weg: true }, TSCHUESS = { text: 'Gute Nacht.' };
const wach = heute('portier-wach');
const nurNachts = id => ({ sammle: { [NUR]: N(`o-${id}`) } });

// ---------- Portier: schläft, und davor liegen Klingel, Karten und das Schlüsselbrett ----------
const wecke = w => ({ einmal: N('portier-wach'), ...w });
const kartenEnde = k => { // drei Abende Karten, und man gehört dazu
  const m = (k.s.merk[PO] ||= {}); m.karten = (m.karten || 0) + 1;
  const sieg = k.rng() < 0.5 + Math.min(0.3, m.karten * 0.08);
  wirke({ zaehle: N('karten'), laune: 5, tagebuch: sieg ? 'Karten mit dem Nachtportier. Gewonnen. Er hat die Regeln erst danach erklärt.' : 'Karten mit dem Nachtportier. Verloren. Die Sieben war angeblich Trumpf.' }, k);
  if (m.karten === 3) return wirke({ flag: N('klopfzeichen'), ruf: { personal: 3 }, sagt: 'Don Eladio mischt nicht mehr. „Dreimal, einmal, zweimal. So klopft man bei uns.“ Das Klopfzeichen für die Personaltür.' }, k);
  if (sieg && !hat(k.s, SCHLUESSEL)) return wirke({ gib: { [SCHLUESSEL]: 1 }, sagt: 'Gewonnen. Sein Einsatz war der Nachtschlüssel. Er öffnet die Personaltür in der Lobby.' }, k);
  if (sieg) return wirke({ sats: 400, sagt: 'Gewonnen. Er zahlt aus der Trinkgeldkasse der Tagschicht.' }, k);
  wirke({ merkeBei: { [PO]: { schuld: 1 } }, sagt: 'Verloren. Ihr schuldet Don Eladio ein Dosenbier. Er schreibt es ins Gästebuch.' }, k);
};
const portierWahl = [
  { text: 'Das geschuldete Bier', wenn: { merk: { schuld: 1 }, hat: 'dosenbier' }, kostet: { dosenbier: 1 }, vorn: true, sagt: 'Schulden, die jemand bezahlt. Das habe ich 1998 zuletzt erlebt. Hier. Der hing sowieso lose.', wirkung: { merke: { schuld: 0 }, ruf: { personal: 2 }, gib: { [SCHLUESSEL]: 1 } } },
  { text: 'Eine Runde Karten', wenn: { einmal: N('karten') }, zeige: 'immer', sperre: 'Eine Partie je Nacht. Er braucht den Rest zum Schlafen.', tun: { aktivitaet: N('karten') } },
  { text: 'Was ist heute Nacht los?', sagt: k => heuteNacht(k).slice(0, 4).map(satz).join(' ') || 'Nichts mehr. In einer Stunde ist Morgen.', wirkung: k => wirke({ kennt: heuteNacht(k).map(z => z.ort) }, k) },
  { text: 'Die Mütze zurückgeben', wenn: { hat: MUETZE }, kostet: { [MUETZE]: 1 }, sagt: 'Da ist sie ja. Ich hatte schon Haare gekauft. Danke.', wirkung: { merke: { muetze: 0 }, ruf: { personal: 3 }, sats: 300 } },
  { text: 'Das Gebiss hier, kennen Sie das?', wenn: { hat: GEBISS }, sagt: 'Das ist von einem Engländer. Der isst seit gestern nur Suppe. Mittags am Pool, fragen Sie nach Zähnen.' },
  { text: 'Weiterschlafen lassen', sagt: 'Er nickt. Dann nickt er weiter.' },
];
const portier = {
  id: PO, name: 'Don Eladio', bild: B('g-portier'), zeigName: true, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [WEG, { von: '15:00', ort: 'garten-palace', platz: 'sitz', wenn: { wetter: 'schoen' }, tut: 'schläft in Zivil' }, { von: '15:00', weg: true }, { von: '18:00', weg: true },
    { von: '00:30', ort: 'lobby-palace.eingang', platz: 'sitz', tut: 'schläft im Dienst' }, { von: '04:20', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', als: { hand: 'glas' }, tut: 'trinkt seinen ersten Kaffee' }],
  nah: [{ wenn: { traegt: MUETZE }, r: 3, sagt: 'Schöne Mütze. So eine hatte ich auch.', einmal: 'tag' }, { wenn: { tut: 'schläft im Dienst' }, r: 3, sagt: ['Chrrr. Zimmer frei. Chrrr.', 'Chrrr. Frühstück ab sieben.', 'Chrrr. Kein Taxi. Chrrr.'], einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'schläft in Zivil' }, sagt: k => ((k.s.merk[PO]?.karten || 0) ? 'Don Eladio schiebt die Sonnenbrille hoch. „Tagsüber kennen wir uns nicht. Heute Nacht geben Sie.“' : 'Ein älterer Herr schläft im Sitzen, kerzengerade, als läge eine Klingel vor ihm. Ab halb eins sitzt er so in der Lobby.'), wahl: [{ text: 'Schlafen lassen' }] },
    { id: 'schlaf', wenn: [{ tut: 'schläft im Dienst' }, k => !wach(k)], sagt: k => `Der Nachtportier schläft im Sitzen. Vor ihm: die Klingel, ein Kartenspiel, das Schlüsselbrett.${(k.s.merk[PO]?.zugedeckt || 0) ? ' Über den Knien liegt euer Handtuch.' : ''}`, wahl: [
      { text: 'Leise ans Schlüsselbrett', wenn: [{ einmal: N('brett') }, k => !hat(k.s, SCHLUESSEL)], zeige: 'immer', sperre: 'Am Haken für die Personaltür hängt heute nichts mehr.', wirkung: { einmal: N('brett') }, chance: { basis: 0.55, zustand: { betrunken: -0.25, voll: -0.35, [N('geraedert')]: -0.15 }, traegt: { [MUETZE]: 0.2 } },
        gut: { sagt: 'Der Haken quietscht. Er schnarcht im selben Ton. Ihr habt den Nachtschlüssel: Er öffnet die Personaltür rechts neben der Rezeption.', wirkung: { gib: { [SCHLUESSEL]: 1 }, merke: { geklaut: '+1' }, tat: { was: 'Nachtschlüssel vom Brett genommen', schwere: 8, r: 5 }, tagebuch: 'Den Nachtschlüssel vom Brett genommen. Der Portier hat dazu gelächelt.' } },
        schlecht: { sagt: 'Vierzig Schlüssel fallen einzeln. „Womit kann ich helfen?“ Er hat die Augen noch zu.', wirkung: wecke({ ruf: { personal: -1 }, ton: 'glas' }), weiter: 'wach' } },
      { text: 'Die Mütze leihen', wenn: [{ nicht: { hat: MUETZE }, einmal: N('muetze') }], wirkung: { einmal: N('muetze') }, chance: { basis: 0.45, zustand: { betrunken: -0.2, voll: -0.3 } },
        gut: { sagt: 'Sie sitzt. Wer sie trägt, ist bis fünf Uhr der Portier: Die Personaltür geht auf, und Schlafende hören auf euch.', wirkung: { gib: { [MUETZE]: 1 }, trage: MUETZE, merke: { muetze: 1 }, tagebuch: 'Die Mütze des Nachtportiers geliehen. Er weiß es noch nicht.' } },
        schlecht: { sagt: 'Er hält sie fest. Im Schlaf. Mit beiden Händen.', wirkung: { laune: -1 } } },
      { text: 'Sanft wecken', sagt: 'Er hat nicht geschlafen. Er sagt es dreimal.', wirkung: wecke({ merke: { geweckt: '+1' } }), weiter: 'wach' },
      { text: 'Auf die Klingel hauen', sagt: '„ZIMMER VIERHUNDERT!“ Er steht. Irgendwo gehen drei Lichter an.', wirkung: wecke({ merke: { klingel: '+1' }, ruf: { personal: -1 }, laune: 3, ton: [{ f: 1568, t: 0.5, type: 'sine' }], tagebuch: 'Nachts in der Lobby geklingelt. Es war jemand da.' }), weiter: 'wach' },
      { text: 'Mit dem Handtuch zudecken', wenn: [{ hat: 'handtuch' }, k => !(k.s.merk[PO]?.zugedeckt)], kostet: { handtuch: 1 }, sagt: 'Bis zum Kinn. Er murmelt „Danke, Mama“ und vergisst es hoffentlich.', wirkung: { merke: { zugedeckt: 1 }, ruf: { personal: 2 }, laune: 3 } },
      { text: 'Weitergehen' }] },
    { wenn: { merk: { zugedeckt: 1 } }, einmal: 'immer', sagt: 'Jemand hat mich zugedeckt. In einunddreißig Dienstjahren der Erste. Ich habe Ihren Vermerk verlegt, falls Sie einen hatten. Und nehmen Sie den hier.', wirkung: [{ wirkung: { gib: { [SCHLUESSEL]: 1 }, ruf: { personal: 2 } } }, { wenn: { flag: { [VERMERK]: 1 } }, wirkung: { flag: { [VERMERK]: '-1' } } }], wahl: portierWahl },
    { id: 'wach', sagt: k => { const m = k.s.merk[PO] || {}; return (m.klingel || 0) > 1 ? 'Sie wieder. Die Klingel ist für Notfälle. Sind Sie einer?' : m.karten >= 3 ? 'Setzt euch. Die Karten sind schon gemischt. Von mir, leider.' : ['Willkommen. Das Haus ist geöffnet, der Rest ist geschlossen. Was darf es nicht sein?', 'Um die Zeit kommen nur drei Sorten: die Durstigen, die Verlaufenen und die Engländer.'][m.n % 2 || 0]; }, wahl: portierWahl },
  ],
};

// ---------- Bäcker ----------
const baecker = {
  id: BA, name: 'Fermín', bild: B('g-baecker'), zeigName: true, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [WEG, { von: '11:00', ort: 'strand-palace', platz: 'verkauf', i: 1, wenn: { wetter: 'schoen' }, haltung: 'liegt', tut: 'schläft im Sand' }, { von: '11:00', weg: true }, { von: '14:00', weg: true },
    { von: '02:00', ort: 'personal.kueche', platz: 'personal', was: 'koch', tut: 'knetet' }, { von: '02:35', ort: 'platz-lobby-west', wenn: TROCKEN, tut: 'kühlt sich ab' }, { von: '02:50', ort: 'personal.kueche', platz: 'personal', was: 'koch', tut: 'backt' }],
  nah: [{ wenn: { tut: 'knetet' }, r: 4, sagt: ['Leise. Der Teig schläft noch.', 'Vierhundert Brötchen. Und ein Bäcker.'], einmal: 'tag' }, { wenn: { tut: 'kühlt sich ab' }, r: 4, sagt: 'Drinnen sind es vierzig Grad. Hier nur dreißig.', einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'schläft im Sand' }, sagt: k => ((k.s.merk[BA]?.hilfe || 0) ? 'Mehl bis zum Ellbogen, Sand bis zum Knie. „Kollege. Um zwei fange ich an.“ Er schläft weiter.' : 'Ein Mann schläft im Sand, mit Mehl an den Armen. Er knetet im Schlaf das Handtuch. Ab zwei Uhr nachts knetet er in der Personalküche.'), wahl: [{ text: 'Schlafen lassen' }] },
    { wenn: { tut: 'kühlt sich ab' }, sagt: 'Eine Viertelstunde Luft. Dann in den Ofen, also davor. Kommst du mit rein? Hinten ist offen, solange ich vorgehe.', wahl: [{ text: 'Mitgehen', sagt: 'Durch die Tür, die für euch immer zu war. Sie ist gar nicht so schwer.', wirkung: { merke: { kennt: 1 }, versetze: { karte: 'personal', at: [9.5, 19.5], sauber: true } } }, { text: 'Lieber draußen bleiben' }] },
    { sagt: ['Um drei geht der Ofen auf. Um sieben beschwert sich der Erste, sie seien von gestern. Sind sie nicht. Sie sind von drei.', 'Ich habe seit elf Jahren keine Sonne gesehen. Nur Brötchen. Die sind auch rund.'], wahl: [
      { text: 'Brötchen formen helfen', wenn: { einmal: N('gebacken') }, zeige: 'immer', sperre: 'Für heute liegen alle auf dem Blech.', tun: { aktivitaet: N('backen') } },
      { text: 'Eins frisch vom Blech', wenn: { zeit: ['03:00', '05:00'], einmal: N('blech') }, zeige: 'immer', sperre: 'Der Ofen geht um drei auf. Und dann eins. Nicht siebzehn.', sagt: 'Heiß. Heiß! Heiß. So gut wird es um sieben nicht mehr.', wirkung: { einmal: N('blech'), satt: 14, laune: 8, ...nurNachts('blech') } },
      { text: 'Wer kommt sonst hier vorbei?', sagt: k => (findetStatt('party', k) ? 'Heute alle. Nebenan wird getanzt. Ortega auch. Ich habe es gesehen, ich kann es nicht mehr ungesehen machen.' : 'Ein Boot, manchmal. Dienstag, Donnerstag, Sonntag. Von wem ich die Leberwurst habe, weiß ich nicht.') },
      TSCHUESS] }],
};

// ---------- Poolreiniger ----------
const FANG = [
  { text: 'ein Gebiss. Oben. „Der Rest vom Mann sitzt morgens am Pool.“', wirkung: { gib: { [GEBISS]: 1 } } },
  { text: 'ein Toupet. „Schwarz, gepflegt, Größe Hausinspektor. Ich sage nichts.“', wirkung: { gib: { [TOUPET]: 1 } } },
  { text: 'ein Pfund Münzen. „Wünsche. Die meisten waren wohl billig.“', wirkung: { sats: 350 } },
  { text: 'drei Schwimmnudeln, verknotet. „Das war Absicht. Das waren Kinder. Oder Engländer.“', wirkung: { laune: 4, ruf: { englaender: 1 } } },
  { text: 'eine Dose Bier, zu, eiskalt. „Vergessen. Oder gelagert.“', wirkung: { gib: { dosenbier: 1 } } },
];
const poolreiniger = {
  id: PR, name: 'Quique', bild: B('g-pool'), zeigName: true, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [WEG, { von: '16:00', ort: 'pool-white-island', wenn: { wetter: 'schoen' }, tut: 'zählt fremde Haare' }, { von: '16:00', weg: true }, { von: '18:30', weg: true },
    { von: '00:40', runde: ['pool-palace', 'pool-ovalada', 'kinderpool-palace', 'pool-white-island', 'pool-ovalada'], takt: 28, wenn: TROCKEN, tut: 'fischt mit dem Kescher' }, { von: '00:40', ort: 'savina.halle', platz: 'sitz', wenn: NASS, tut: 'wartet, bis der Regen den Pool füllt' }],
  nah: [{ wenn: { tut: 'fischt mit dem Kescher' }, r: 4, sagt: ['Heute beißen die Pflaster.', 'Pst. Da unten bewegt sich ein Schwimmreif.'], einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'zählt fremde Haare' }, sagt: 'Quique sieht aufs Wasser und wird blass. „Nachts ist es sauber. Dann kommt ihr alle.“ Er fischt ab halb eins.', wahl: [{ text: 'Weitergehen' }] },
    { sagt: ['Tags schwimmen sie drin, nachts hole ich sie raus. Teile davon.', 'Der Pool ist gesperrt, weil hier Chemie wirkt. Die Chemie bin ich.'], wahl: [
      { text: 'Was war heute drin?', wenn: { einmal: N('fang') }, zeige: 'immer', sperre: 'Einen Fang gibt es je Nacht. Meistens reicht es.', sagt: k => `Im Netz: ${jeNacht(FANG, k, 'fang').text}`, wirkung: k => { wirke({ einmal: N('fang') }, k); wirke(jeNacht(FANG, k, 'fang').wirkung, k); } },
      { text: 'Den Kescher halten', wenn: { einmal: N('gekeschert') }, zeige: 'immer', sperre: 'Heute habt ihr schon gefischt.', tun: { aktivitaet: N('keschern') } },
      { text: 'Dürfen wir schwimmen?', sagt: k => ((k.s.merk[PR]?.hilfe || 0) ? 'Kollegen dürfen. Im ovalen Pool, ohne Bombe. Ich fische um euch herum.' : 'Gäste nicht. Kollegen schon. Wer keschert, ist Kollege.') },
      TSCHUESS] }],
};

// ---------- Bohnertrupp ----------
const entflecke = k => { const l = Object.values(stoffe(k.s)).filter(x => x.f); for (const x of l) { delete x.f; delete x.ft; delete x.fest; } beende(k, 'weltlauf-fleck'); wirke({ nass: -60, sagt: l.length ? 'Einmal mit der Maschine drüber. Der Fleck ist weg, der Stoff ist dünner.' : 'Kein Fleck. Sie bohnern euch trotzdem, aus Gewohnheit.' }, k); };
const bohnertrupp = {
  id: BO, name: 'Bohnertrupp', bild: B('g-bohner'), n: 2, zusammen: true, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [WEG, { von: '01:00', runde: ['lobby-palace.eingang', 'lobby-palace.sitzgruppe', 'lobby-palace.lounge', 'lobby-palace.sitzgruppe'], takt: 30, tut: 'bohnert die Lobby' }],
  plausch: [['Links war ich schon.', 'Links bin ich.'], ['Um sieben laufen sie wieder drüber.', 'Mit Schuhen. MIT SCHUHEN.'], ['Hörst du das?', 'Das ist Eladio. Der schläft in Moll.']],
  rede: [{ sagt: ['Vorsicht, frisch. Wer jetzt rutscht, war schneller als das Schild.', 'Zweihundert Quadratmeter Marmor. Jede Nacht. Morgens spiegelt sich drin der Erste, der hinfällt.'], wahl: [
    { text: 'Einmal auf der Maschine mitfahren', wenn: { einmal: N('gebohnert') }, zeige: 'immer', sperre: 'Heute glänzt schon alles. Es wäre gefährlich, noch einmal.', tun: { aktivitaet: N('bohnern') } },
    { text: 'Kriegt ihr auch Hemden sauber?', sagt: 'Halt still.', wirkung: entflecke }, TSCHUESS] }],
};

// ---------- Nachtwache im anderen Haus ----------
const RAETSEL = [
  ['Zehn Buchstaben, kommt nachts mit dem Boot.', 'Schmuggler', 'Makrele', 'Fährmann'], ['Sechs Buchstaben, schläft im Dienst.', 'Eladio', 'Viktor', 'Kellner'],
  ['Vier Buchstaben, um sechs auf jeder Liege.', 'Tuch', 'Sand', 'Dave'], ['Vier Buchstaben, isst nachts im Garten Schnecken.', 'Igel', 'Olmo', 'Esel'], ['Neun Buchstaben, tanzt nur mittwochs und samstags.', 'Inspektor', 'Animateur', 'Hildegard'],
];
const raetsel = k => jeNacht(RAETSEL, k, 'raetsel');
const loesung = i => ({ text: k => { const r = raetsel(k), v = k.l.tag % 3; return r[1 + (i + v) % 3]; }, sagt: k => k.zt, wirkung: k => {
  const ok = (i + k.l.tag % 3) % 3 === 0, m = (k.s.merk[WA] ||= {}); // zt: der Satz dazu, wie in zimmer/zuhause.js
  wirke({ einmal: N('raetsel') }, k);
  if (!ok) { k.zt = 'Sie schreibt es hin. Mit Kugelschreiber. „Passt nicht. Jetzt schreibe ich an den Verlag.“'; return wirke({ laune: -2 }, k); }
  m.raetsel = (m.raetsel || 0) + 1; wirke({ ruf: { personal: 2 }, laune: 4 }, k);
  if (hat(k.s, FUNK)) { k.zt = 'Passt. Sie radiert zur Feier des Tages nichts weg und schiebt 200 Sats Rätselgewinn herüber.'; return wirke({ sats: 200 }, k); }
  k.zt = 'Passt! „Nehmen Sie das zweite Funkgerät. Ich höre sowieso nur das hier.“ Der Nachtfunk verrät, was wo los ist.'; wirke({ gib: { [FUNK]: 1 }, ...nurNachts('funk') }, k);
} });
const wache = {
  id: WA, name: 'Begoña', bild: B('g-wache'), zeigName: true, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [WEG, { von: '10:00', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', als: { hand: 'zeitung' }, tut: 'löst das Rätsel vom Vortag' }, { von: '12:00', weg: true }, { von: '00:30', ort: 'savina.halle', platz: 'sitz', als: { hand: 'zeitung' }, tut: 'bewacht die Halle' }, { von: '02:30', runde: ['vorfahrt-white-island', 'garten-white-island', 'pool-white-island'], takt: 15, wenn: TROCKEN, tut: 'geht einmal ums Haus' }, { von: '03:20', ort: 'savina.halle', platz: 'sitz', als: { hand: 'zeitung' }, tut: 'bewacht die Halle' }],
  nah: [{ wenn: TIEF, r: 4, sagt: ['Wer da? Und wie viele Buchstaben?', 'Alles ruhig. Verdächtig ruhig. Rätsel ruhig.'], einmal: 'tag' }],
  rede: [
    { wenn: { tut: 'löst das Rätsel vom Vortag' }, sagt: 'Tags bin ich privat. Nachts sitze ich drüben im White Island und brauche ein Wort. Kommen Sie nach halb eins.', wahl: [{ text: 'Bis heute Nacht.' }] },
    { sagt: k => `Begoña, Nachtwache, drei Bleistifte. „${k.s.einmal[N('raetsel')] === k.l.tag ? 'Eins haben wir. Den Rest mache ich bis fünf.' : `Helfen Sie mal: ${raetsel(k)[0]}`}“`, wahl: [
      ...[0, 1, 2].map(i => ({ ...loesung(i), wenn: { einmal: N('raetsel') } })),
      { text: 'Haben Sie heute etwas gesehen?', sagt: k => (findetStatt('schmuggel', k) ? `Ein Licht, das keins war. ${({ 'strand-ost': 'Unten am Oststrand.', 'strand-palace': 'Drüben am Strand vom Palace.', 'strand-mitte': 'Am mittleren Strand.' })[SCHMUGGEL_ORT[WT[k.l.wt]]]} Ich habe es nicht aufgeschrieben. Passt nicht ins Raster.` : 'Einen im Schlafanzug. Er grüßte. Er schlief dabei.') },
      TSCHUESS] }],
};
const nachtfunk = k => { const l = heuteNacht(k); return k.l.phase === 'tief' ? `Krrk. ${l.length ? l.slice(0, 3).map(satz).join(' ') : 'Nichts. Schichtende.'} Krrk.` : HINWEISE.funk(k); };

export default {
  ereignisse: [{ id: N('offen'), name: 'Nachtstunden: alles begehbar. Wach bleiben, oder am Bett den Wecker stellen', still: true, ort: 'lobby-palace.eingang', um: '00:30', dauer: 270 }], // steht im Tagesprogramm und lässt sich merken
  daten: [FANG, { gib: { [FUNK]: 1 }, ...nurNachts('funk') }], // was in Funktionen vergeben wird (für die Prüfung)
  figuren: [portier, baecker, poolreiniger, bohnertrupp, wache],
  dinge: {
    [SCHLUESSEL]: { name: 'Nachtschlüssel', text: 'Öffnet nachts die Personaltür rechts neben der Rezeption im Palace. Tags steht sie sowieso offen.', stapel: 1, bild: 'ibiza-welt/entdecken/f-generalschluessel' },
    [MUETZE]: { name: 'Portiersmütze', text: 'Wer sie nachts trägt, gehört zum Haus. Don Eladio hätte sie gern zurück.', stapel: 1, platz: 'kopf', tags: ['nachtpersonal'], zeichne: { form: 'kappe', farbe: '#7A1F2B' }, bild: B('d-muetze') },
    [BROETCHEN]: { name: 'Nachtbrötchen', text: 'Selbst geformt, also schief. Noch warm. Türöffner bei allen, die nachts arbeiten.', bild: B('d-broetchen'), benutzen: { wirkung: { satt: 14, laune: 4 }, sagt: 'Schief, warm, weg.' } },
    [GEBISS]: { name: 'Gebiss aus dem Pool', text: 'Oberkiefer, Chlor, gute Arbeit. Gehört einem Engländer.', stapel: 1, bild: 'ibiza-welt/entdecken/f-gebiss' },
    [TOUPET]: { name: 'Toupet aus dem Pool', text: 'Schwarz, gepflegt. Señor Ortega trägt neuerdings Hut. Oder einer von euch das hier.', stapel: 1, platz: 'kopf', zeichne: { form: 'kappe', farbe: '#28242A' }, bild: B('d-toupet') },
    [FUNK]: { name: 'Nachtfunk', text: 'Nachts sagt er, was wo los ist. Am Tag, wo das Personal steckt.', stapel: 1, bild: 'ibiza-welt/entdecken/f-funkgeraet', benutzen: { bleibt: true, wirkung: { zaehle: N('gefunkt') }, sagt: nachtfunk } },
  },
  aktivitaeten: {
    [N('karten')]: { form: 'dauer', name: 'Karten mit dem Portier', text: 'Er gibt. Er erklärt nichts. Er schläft zwischen den Stichen.', ort: 'lobby-palace.eingang', platz: 'sitz', min: 25, sek: 7, wirkt: { laune: 6 }, ende: [{ wirkung: { einmal: N('karten') } }, { wirkung: kartenEnde }] },
    [N('backen')]: { form: 'dauer', name: 'Brötchen formen', text: 'Rund soll es sein. Es wird, was es wird.', haltung: 'steht', min: 30, sek: 8, solange: { ort: 'personal.kueche' }, umzug: 'Ohne Küche keine Brötchen.', wirkt: { erholung: -6, laune: 6 },
      ende: { gib: { [BROETCHEN]: 4 }, einmal: N('gebacken'), zaehle: N('gebacken'), merkeBei: { [BA]: { hilfe: '+1' } }, ruf: { personal: 3 }, ...nurNachts('backen'), tagebuch: 'Nachts um drei Brötchen geformt. Sie sind schief. Morgen liegen sie im La Sal.', sagt: 'Vierzig Stück, alle schief. Fermín legt sie nach ganz vorn aufs Blech. Vier dürft ihr behalten, der Rest liegt morgens im La Sal.' } },
    [N('keschern')]: { form: 'dauer', name: 'Mit dem Kescher fischen', text: 'Langsam durchs Wasser. Alles, was klebt, ist ein Pflaster.', haltung: 'steht', min: 20, sek: 6, solange: { ort: 'kind:pool' }, umzug: 'Der Kescher bleibt am Pool.', wirkt: { erholung: 6 },
      ende: { einmal: N('gekeschert'), merkeBei: { [PR]: { hilfe: '+1' } }, sats: 250, ruf: { personal: 2 }, tagebuch: 'Den Pool gekeschert. Neunzehn Pflaster, ein Eheversprechen.', sagt: 'Neunzehn Pflaster. Quique nickt. Ihr dürft ab jetzt nachts in den ovalen Pool.' } },
    [N('bohnern')]: { form: 'dauer', name: 'Auf der Bohnermaschine', text: 'Vier Stundenkilometer, gefühlt vierzig.', ort: 'lobby-palace', haltung: 'steht', min: 12, sek: 6, wirkt: { laune: 40 },
      ende: { einmal: N('gebohnert'), zaehle: N('gebohnert'), ruf: { personal: 1 }, ...nurNachts('bohnern'), tagebuch: 'Auf der Bohnermaschine durch die Lobby. Morgen früh ist es da glatt.', sagt: 'Der Marmor glänzt wie ein Eislaufplatz. Morgen früh laufen da alle drüber.' } },
  },
  // Am Morgen danach: die schiefen Brötchen liegen aus, die Lobby ist eine Rutschbahn
  punkte: [
    { id: N('schiefe'), ort: 'la-sal', platz: 'sitz', i: 0, name: 'Schiefe Brötchen', zeichen: 'teller', bild: B('d-broetchen'), wenn: [{ zeit: ['07:00', '10:30'] }, gestern('gebacken')], ohneMerk: true, rede: [{ sagt: 'Ein Korb mit vierzig schiefen Brötchen. Auf dem Schild: „Handgemacht“. Drei Gäste fotografieren sie. Es sind eure.', wahl: [
      { text: 'Vom eigenen Brötchen essen', wenn: { einmal: N('schief-gegessen') }, sagt: 'Schmeckt nach drei Uhr nachts. Sehr gut also.', wirkung: { einmal: N('schief-gegessen'), satt: 20, laune: 8 } },
      { text: 'Laut sagen, wer die gemacht hat', wenn: { einmal: N('schief-gelobt') }, sagt: 'Der Tisch klatscht. Der Oberkellner notiert eure Zimmernummer, diesmal freundlich.', wirkung: { einmal: N('schief-gelobt'), ruf: { personal: 2, englaender: 1 } } }, { text: 'Weitergehen' }] }] },
    { id: N('glatteis'), ort: 'lobby-palace.sitzgruppe', platz: 'tisch', i: 1, name: 'Frisch gebohnert', zeichen: 'hand', wenn: [{ zeit: ['05:30', '12:00'] }, gestern('gebohnert')], ohneMerk: true, rede: [{ sagt: 'Spiegelglatt. Von euch. Ein Koffer rollt vorbei, ohne dass ihn jemand zieht.', wahl: [
      { text: 'Anlauf nehmen', wenn: { einmal: N('gerutscht') }, wirkung: { einmal: N('gerutscht') }, chance: { basis: 0.6, zustand: { betrunken: -0.2, [N('geraedert')]: -0.2 } }, gut: { sagt: 'Vom Eingang bis zu den Sesseln, im Stehen. Eine Reisegruppe hält Schilder hoch: neun, neun, zehn.', wirkung: { laune: 12, sats: 150, effekt: { art: 'jubelt', gruppe: true }, tagebuch: 'Über den selbst gebohnerten Boden gerutscht. Haltungsnote zehn.' } }, schlecht: { sagt: 'Vom Eingang bis unter einen Gepäckwagen. Der Boden ist wirklich sehr gut geworden.', wirkung: { laune: 4, ruf: { personal: -1 }, zustand: { 'gaeste-zerrung': 60 }, tagebuch: 'Auf dem selbst gebohnerten Boden ausgerutscht. Gute Arbeit.' } } },
      { text: 'Außen herum gehen', sagt: 'Vernünftig. Hinter euch rutscht ein Reiseleiter.', wirkung: { laune: 2 } }] }] },
  ],
  anhang: [
    { figur: 'gaeste-rezeption', wahl: [
      { text: 'Schöne Grüße von Don Eladio', wenn: [{ merk: { [`${PO}.karten`]: 1 }, einmal: N('gruss'), nicht: TIEF }], sagt: 'Der Nachtportier? Er hat etwas ins Buch geschrieben: „Zimmer 3102 ist in Ordnung.“ Das schreibt er sonst über niemanden.', wirkung: [{ wirkung: { einmal: N('gruss'), ruf: { personal: 1 } } }, { wenn: { flag: { [VERMERK]: 1 } }, wirkung: { flag: { [VERMERK]: '-1' }, sagt: 'Ein Vermerk ist gestrichen.' } }] },
      { text: 'Diese Mütze lag herum', wenn: { hat: MUETZE, nicht: TIEF }, kostet: { [MUETZE]: 1 }, sagt: 'Don Eladio trägt seit heute früh einen Topfhut. Er wird weinen vor Glück.', wirkung: { merkeBei: { [PO]: { muetze: 0 } }, ruf: { personal: 2 } } }] },
    { tags: ['englaender'], wahl: [{ text: 'Sind das Ihre Zähne?', wenn: { hat: GEBISS }, kostet: { [GEBISS]: 1 }, sagt: 'Meine … MEINE ZÄHNE! Er setzt sie ein. „Mate. You’re a legend.“ Der ganze Tisch singt.', wirkung: { ruf: { englaender: 6 }, sats: 500, laune: 6, tagebuch: 'Ein Gebiss zurückgegeben. Es wurde sofort benutzt.' } }] },
    { figur: 'familie-hildegard', wahl: [{ text: 'Vier Brötchen, selbst gebacken', wenn: { hat: BROETCHEN, merk: { [`${BA}.hilfe`]: 1 } }, kostet: { [BROETCHEN]: 1 }, sagt: ['Die sind schief. Du hast um drei gebacken, statt zu schlafen? Setz dich. Gut gemacht. Setz dich trotzdem.', 'Schief. Wie bei deinem Großvater. Der hat auch nachts gebacken. Her damit.'], wirkung: { ruf: { familie: 4 }, laune: 4 } }] },
    { figur: 'entdecken-ortega', wahl: [{ text: 'Ihr Haar hat jemand gefunden', wenn: { hat: TOUPET }, kostet: { [TOUPET]: 1 }, sagt: 'Señor Ortega sieht nach links, nach rechts, in eure Tasche. „Das haben Sie nie gefunden. Und ich habe Sie nie gesehen. Vier Stunden lang.“', wirkung: { zustand: { 'entdecken-geduldet': 240 }, ruf: { personal: 4 }, merke: { haar: 1 }, tagebuch: 'Señor Ortega sein Haar zurückgegeben. Diskret, in einer Brötchentüte.' } }] },
  ],
  eintraege: [
    ['backen', 'Brötchen um drei', 'Rund wäre einfacher gewesen.', 'Nach zwei in der Personalküche. Klopfen.'], ['blech', 'Heiß vom Blech', 'Um sieben kennt das keiner mehr.', 'Der Bäcker macht um drei den Ofen auf.'],
    ['bohnern', 'Vier Stundenkilometer', 'Die Kurve bei den Sesseln: Vollgas.', 'Der Bohnertrupp in der Lobby lässt mitfahren.'], ['funk', 'Nachtfunk', 'Krrk.', 'Die Nachtwache im White Island braucht ein Wort.'],
  ],
};
