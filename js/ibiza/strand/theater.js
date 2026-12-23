// Ibiza-Welt, Paket „strand“, Punkt 15: Kinderclub (vier Bereiche, Tagesprogramm, Abgeben und Abholen) und Theater The Stage
// (Minidisco am Nachmittag, Einlass, je Wochentag eine andere Show am frühen Abend, Zuschauen, Zwischenrufe, Bühne, hinter der Bühne).
// Open Air nur bei schönem Wetter: Sonst zieht die Minidisco in den Kinderclub und die Show auf die Bühne in der Lobby.
import { BILD, DRAUSSEN, DRINNEN, jeTag, jeTagWirkung, vorn } from './hilfe.js';

const HEFT = 'strand-programmheft', AUTO = 'strand-autogramme', URK = 'strand-urkunden';
// Stellen als Felder (at): In Effekten filtert was die Stellen eines Orts, ort + platz + was: 'stern' fände also keine
// Vor dem Dach: Das Zeltdach der Bühne liegt als Deck-Ebene über den Figuren, auf den Podiumsstellen selbst wäre niemand zu sehen
const PODIUM = { karte: 'out', at: [100, 80] }, LOBBY = { karte: 'lobby-palace', at: [13, 12] };
const SHOW = { mo: 'zauber', di: 'musical', mi: 'gaeste', do: 'karaoke', fr: 'hypnose', sa: 'akrobatik', so: 'feuer' };
const SHOW_NAME = { mo: 'Zaubershow mit Magier Fabuloso', di: 'Musicalnacht: zwölf Musicals in vierzig Minuten', mi: 'Gästeshow: Talente aus Reihe eins bis vierunddreißig',
  do: 'Karaoke mit Tino', fr: 'Hypnose mit Doktor Trance', sa: 'Akrobatik mit dem Trio Salto', so: 'Feuershow mit Ignacio' };
// Streik und Sandsturm: keine Minidisco vor der Bühne (uhr.js sperrt), also tanzt dort auch niemand
const STREIK = { ereignis: 'weltlauf-streik' }, TANZ_DRAUSSEN = { ...DRAUSSEN, nicht: { ereignis: ['weltlauf-streik', 'weltlauf-sandsturm'] } };
const IM_THEATER = { ort: 'the-stage', wetter: 'schoen' };
// Effekte auf der Bühne: draußen am Podium, bei Regen auf der Lobby-Bühne; Ton und Text nur für die, die dabei sind
const buehne = (fx, extra = {}) => [
  { wenn: DRAUSSEN, wirkung: { effekt: fx.map(e => ({ ...PODIUM, ...e })) } }, { wenn: DRINNEN, wirkung: { effekt: fx.map(e => ({ ...LOBBY, ...e })) } },
  ...(Object.keys(extra).length ? [{ wenn: { ort: ['the-stage', 'lobby-palace.buehne'] }, wirkung: extra }] : []),
];
// auf die Bühne geholt: nur draußen, nur wer nah genug sitzt oder steht (vorn) bzw. sich eingetragen hat
const holen = (wenn, sagt, tagebuch) => [{ wenn: [IM_THEATER, wenn], wirkung: { versetze: { karte: 'out', at: [99, 81] }, zustand: { 'strand-rampenlicht': 15 }, sagt, tagebuch, zaehle: 'strand-buehne', effekt: { ...PODIUM, art: 'jubelt', r: 14 }, ton: 'special' } }];
const stempel = jeTagWirkung(Object.fromEntries(Object.entries(SHOW).map(([wt, s]) => [wt, { sammle: { [HEFT]: `strand-p-${s}` } }])));

// ---------- Künstler: warten an der Theaterbar, stehen auf der Bühne, sitzen danach wieder an der Bar ----------
// Wer auf der Bühne steht: Plätze vergibt der Rahmen für alle Wochentage auf einmal, drei Bühnenstellen reichen also nicht für sieben
// Shows, und sie liegen unter dem Zeltdach. Deshalb ist der Auftritt eine Schlange, die nie bedient wird: Wer heute dran ist, steht vorn am Podium, ein Trio nebeneinander.
const AUFTRITT = { ab: ['23:59', '00:30'], abstand: 1.75, richtung: [0.65, -0.76], ort: 'the-stage', laenge: 3 };
const schlangen = { 'strand-podium': { ...AUFTRITT, kopf: PODIUM }, 'strand-podium-trio': { ...AUFTRITT, kopf: { karte: 'out', at: [99, 82] } },
  'strand-podium-lobby': { ...AUFTRITT, ort: 'lobby-palace.buehne', richtung: [1, 0], abstand: 1.3, kopf: { ort: 'lobby-palace.buehne', platz: 'buehne' } } };
const WARTET = 'wartet auf den Auftritt', SPIELT = 'steht auf der Bühne', REGEN = 'spielt in der Lobby', DANACH = 'sitzt nach der Show an der Bar';
// vor und nach dem Auftritt: draußen an der Theaterbar, bei Regen (dann hat sie zu) in der Lounge der Lobby
const anDerBar = (von, t, tut) => [{ von, ort: 'gavina', platz: 'sitz', wenn: { ...t, ...DRAUSSEN }, tut }, { von, ort: 'lobby-palace.lounge', platz: 'sitz', wenn: t, tut }];
function kuenstler({ id, name, bild, tage, n, bewegt, licht = [], vorher, oben, lobby, danach, groll }) {
  const t = { tag: tage };
  return { id: `strand-${id}`, name, bild: BILD(bild), zeigName: true, tags: ['strand-kuenstler'], ...(n && { n, zusammen: true }),
    tag: [{ von: '05:30', weg: true }, ...anDerBar('19:15', t, WARTET),
      { von: '19:50', schlange: n ? 'strand-podium-trio' : 'strand-podium', wenn: { ...t, ...DRAUSSEN }, als: { bewegt }, tut: SPIELT }, { von: '19:50', schlange: 'strand-podium-lobby', wenn: t, als: { bewegt }, tut: REGEN },
      ...anDerBar('21:14', t, DANACH), // aus einer Schlange ruft erst der übernächste Eintrag: um 21:15 ist Schluss
      ...anDerBar('21:15', t, DANACH), { von: '22:30', weg: true }],
    nah: [{ wenn: { zustand: 'strand-rampenlicht', tut: SPIELT }, r: 5, sagt: 'Näher! Ich beiße nicht. Selten.', einmal: 'besuch' }, { wenn: { tut: DANACH, merk: { buehne: 1 } }, r: 3, sagt: 'Da ist ja mein Freiwilliger!', einmal: 'tag' }],
    rede: [...licht,
      ...(groll ? [{ wenn: { tut: DANACH, merk: { [groll.key]: 1 } }, sagt: groll.sagt, wahl: [
        { text: 'Dosenbier geben', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Verziehen. Bitte sehr, mit Widmung.', wirkung: { sammle: { [AUTO]: `strand-a-${id}` }, merke: { [groll.key]: 0 } } },
        { text: 'Dann eben nicht.' }] }] : []),
      { wenn: { tut: DANACH }, sagt: danach, wahl: [{ text: 'Autogramm nehmen', sagt: 'Mit Datum. Das steigert den Wert. Sagt er.', wirkung: { sammle: { [AUTO]: `strand-a-${id}` }, laune: 3 } }, { text: 'Nur Hallo sagen' }] },
      { wenn: { tut: WARTET }, sagt: vorher, wahl: [{ text: 'Ich setz mich nach vorn.', sagt: 'Mutig.', wirkung: { merke: { tipp: true } } }, { text: 'Dann lieber nach hinten.' }] },
      { wenn: { tut: REGEN }, sagt: lobby },
      { sagt: oben }] };
}
const LICHT = { zustand: 'strand-rampenlicht' }, AB = { ende: 'strand-rampenlicht', merke: { buehne: '+1' } };

const figuren = [
  kuenstler({ id: 'zauberer', name: 'Magier Fabuloso', bild: 'zauberer', tage: 'mo', bewegt: 'winkt',
    vorher: 'Heute brauche ich einen Freiwilligen. Wer vorn sitzt, ist dran. Wer hinten sitzt, sieht wenigstens die Fäden nicht.', oben: 'Pst. Nicht jetzt. Die Taube ist nervös.',
    lobby: 'Regenprogramm. Die Taube bleibt im Koffer, Kartentricks gehen immer.', danach: 'Ein Autogramm? Gern. Ich unterschreibe mit unsichtbarer Tinte. Kleiner Scherz. Halb.',
    groll: { key: 'entlarvt', sagt: 'Sie. Der mit dem Ärmel. Für ein Dosenbier vergesse ich viel.' },
    licht: [{ wenn: LICHT, sagt: 'Ein Freiwilliger! Applaus! Denken Sie an eine Karte. Nicht an diese. An die andere.', wahl: [
      { text: 'Mitspielen', sagt: 'Er zieht dir hundert Sats hinter dem Ohr hervor. Sie sind echt. Er wirkt selbst überrascht.', wirkung: { ...AB, sats: 100, laune: 8 } },
      { text: 'Den Trick verraten', chance: { basis: 0.4, zustand: { betrunken: 0.2, 'strand-hypnotisiert': -0.3 } },
        gut: { sagt: 'Die Karte steckt im Ärmel. Das Publikum johlt. Fabuloso lächelt, wie man lächelt, wenn man sich ein Gesicht merkt.', wirkung: { ...AB, laune: 12, ruf: { englaender: 2 }, merke: { buehne: '+1', entlarvt: '+1' } } },
        schlecht: { sagt: 'Falscher Ärmel. Zur Strafe wirst du zersägt. Es zieht ein bisschen.', wirkung: { ...AB, zustand: { 'strand-zersaegt': 60 }, laune: -4 } } }] }] }),
  kuenstler({ id: 'musical', name: 'Musical-Ensemble', bild: 'saengerin', tage: 'di', n: 3, bewegt: 'tanzt',
    vorher: 'Zwölf Musicals in vierzig Minuten. Irgendwas mit Katzen, irgendwas mit einer Maske, irgendwas mit einem Löwen. Die Übergänge sind hart.',
    oben: 'Wir singen, du hörst zu. So ist die Abmachung.', lobby: 'In der Lobby singen wir leiser. Sagen wir. Tun wir nicht.', danach: 'Autogramm? Von allen dreien? Das kostet drei Mal Applaus.' }),
  kuenstler({ id: 'moderator', name: 'Tino', bild: 'moderator', tage: ['mi', 'do'], bewegt: 'winkt',
    vorher: 'Die Liste liegt am Bühnenrand. Wer sich einträgt, kommt dran. Wer sich nicht einträgt, klatscht.', oben: 'Gleich. Erst Nummer vier. Die jongliert mit Buffetbrötchen.',
    lobby: 'Regen heißt: gleiche Show, nasse Schuhe, halbes Publikum.', danach: 'Du warst gut. Oder du warst nicht dran. Ich verwechsle das abends.',
    licht: [
      { wenn: { ...LICHT, tag: 'mi' }, sagt: 'Unsere Nummer sieben! Was zeigt ihr uns?', wahl: [
        { text: 'Hildegard singt', wenn: { team: 'hildegard' }, sagt: 'Hildegard singt das Lied von der Schanze. Alle sieben Strophen. Bei der vierten weint ein Engländer.', wirkung: { ...AB, laune: 12, sats: 300, ruf: { familie: 2, englaender: 1 }, sammle: { [URK]: 'strand-u-talent' } } },
        { text: 'Christian erklärt den Kurs', wenn: { team: 'christian' }, sagt: 'Plus 70 Prozent, sagt Christian. Nach acht Minuten sitzt noch ein Mann da. Er will investieren.', wirkung: { ...AB, laune: -3, sats: 200 } },
        { text: 'Viktor hält eine Rede', wenn: { team: 'viktor' }, sagt: 'Ungeschlagene Argumentationslogik. Die ersten drei Reihen rücken nach hinten. Widersprochen hat keiner.', wirkung: { ...AB, laune: 6, ruf: { englaender: -1 } } },
        { text: 'Micha zeigt einen Trick', wenn: { team: 'micha' }, sagt: 'Micha macht aus einer PS3 eine Hardware-Wallet. Auf der Bühne. Es dauert. Am Ende läuft der Lüfter, und das zählt.', wirkung: { ...AB, laune: 8, ruf: { familie: 1 } } },
        { text: 'Ramona verteilt M&Ms', wenn: { team: 'ramona' }, sagt: 'M&Ms von 2019, eine Runde für alle. Das Publikum ist höflich. Die Möwen nicht.', wirkung: { ...AB, laune: 5 } },
        { text: 'Urlaubsfotos zeigen', wenn: { gesammelt: { 'entdecken-fotos': 5 } }, sagt: 'Dein Fotoalbum auf der großen Leinwand. Beim Pool im Regen gibt es Szenenapplaus.', wirkung: { ...AB, laune: 14, sats: 300, sammle: { [URK]: 'strand-u-talent' } } },
        { text: 'Selbst singen', chance: { basis: 0.3, zustand: { angeheitert: 0.2, betrunken: 0.3, voll: -0.3 } },
          gut: { sagt: 'Der Ton sitzt. Niemand ist so überrascht wie du. Erster Platz, ein Gutschein über 300 Sats.', wirkung: { ...AB, laune: 14, sats: 300, sammle: { [URK]: 'strand-u-talent' } } },
          schlecht: { sagt: 'Höflicher Applaus. Der schlimmste, den es gibt.', wirkung: { ...AB, laune: -6 } } }] },
      { wenn: LICHT, sagt: 'Mikro ist an. Was singst du?', wahl: ['Sangria für alle', 'Die Liege ist mein', 'Halbpension im Herzen'].map(lied => ({ text: `„${lied}“`,
        chance: { basis: 0.35, zustand: { angeheitert: 0.2, betrunken: 0.3, voll: -0.25, 'strand-ohrwurm': 0.1 } },
        gut: { sagt: `„${lied}“. Die Engländer singen den Refrain mit, obwohl sie ihn nicht kennen.`, wirkung: { ...AB, laune: 14, ruf: { englaender: 2 }, effekt: { ...PODIUM, art: 'jubelt', r: 14 } } },
        schlecht: { sagt: 'Der Ton war da. Nur woanders. Tino klatscht als Einziger, und der wird dafür bezahlt.', wirkung: { ...AB, laune: -5 } } })) }] }),
  kuenstler({ id: 'hypnotiseur', name: 'Doktor Trance', bild: 'hypnotiseur', tage: 'fr', bewegt: 'wippt',
    vorher: 'Ich hypnotisiere nur Freiwillige. Freiwillig ist, wer in den ersten Reihen sitzt.', oben: 'Schau nicht aufs Pendel. Zu spät.',
    lobby: 'In der Lobby hypnotisiere ich notfalls den Pianisten.', danach: 'Du willst ein Autogramm. Das wolltest du schon, bevor du es wusstest.',
    licht: [{ wenn: LICHT, sagt: 'Schau auf das Pendel. Deine Augen werden schwer. Dein Portemonnaie wird leicht. Das zweite war ein Scherz.', wahl: [
      { text: 'Hinsehen', sagt: 'Drei, zwei, eins. Du bist ein Huhn. Das Publikum weiß es. Du noch nicht.', wirkung: { ...AB, zustand: { 'strand-hypnotisiert': 90 }, laune: 4, tagebuch: 'Hypnotisiert worden. Angeblich gegackert.' } },
      { text: 'Widerstehen', chance: { basis: 0.35, zustand: { betrunken: -0.2, verkatert: 0.1 }, hat: { 'strand-pendel': 0.5 } },
        gut: { sagt: 'Du gähnst nur. Das Pendel bleibt stehen. Doktor Trance schwitzt, das Publikum tobt.', wirkung: { ...AB, laune: 12, ruf: { englaender: 2 } } },
        schlecht: { sagt: 'Du wolltest widerstehen. Dann hast du gegackert. Laut.', wirkung: { ...AB, zustand: { 'strand-hypnotisiert': 90 }, laune: -3, tagebuch: 'Der Hypnose widerstanden. Fast.' } } }] }] }),
  kuenstler({ id: 'akrobaten', name: 'Trio Salto', bild: 'akrobat', tage: 'sa', n: 3, bewegt: 'jubelt',
    vorher: 'Wir sind zu dritt. Früher waren wir vier. Frag nicht.', oben: 'Nicht ansprechen. Wir zählen.', lobby: 'In der Lobby ist die Decke zu niedrig. Heute nur Bodenturnen.',
    danach: 'Autogramm, klar. Mit links, die rechte Hand ist getapt.' }),
  kuenstler({ id: 'feuerspucker', name: 'Ignacio', bild: 'feuerspucker', tage: 'so', bewegt: 'wippt',
    vorher: 'Wer vorn sitzt, geht mit Ruß im Gesicht nach Hause. Das ist kein Versehen, das ist die Show.', oben: 'Abstand. Ich habe den Mund voll.',
    lobby: 'In der Lobby darf ich nur Wunderkerzen. Die Sprinkleranlage und ich hatten einen Zwischenfall.', danach: 'Das Autogramm ist leicht angesengt. So erkennt man die echten.' }),
  // Publikum: strömt ab halb acht von den Plätzen der Anlage in die Reihen, danach wieder hinaus. Die Reihen 2 bis 4, 11 bis 13 und 27 bis 29
  // bleiben frei: Dort sitzt die Reisegruppe (Punkte strand-reihe-…), nie auf dem Platz einer Figur.
  ...[[1, 7], [5, 14], [6, 14], [7, 12], [9, 12], [15, 12], [18, 10], [21, 10], [24, 8], [31, 8], [33, 6]].map(([reihe, n], i) => ({ id: `strand-publikum-${reihe}`, n, versatz: 20, look: {}, tags: ['strand-publikum'], tag: [
    { von: '05:30', weg: true }, { von: '19:20', ort: ['baumplatz', 'rondell', 'platz-lobby-west', 'gavina'][i % 4], wenn: DRAUSSEN }, { von: '19:20', weg: true },
    { von: '19:32', ort: 'the-stage', platz: 'sitz', reihe, wenn: DRAUSSEN }, ...(reihe < 6 ? [{ von: '19:32', ort: 'lobby-palace.sitzgruppe', platz: 'sitz' }] : [{ von: '19:32', weg: true }]),
    { von: '21:15', ort: ['gavina', 'baumplatz', 'rondell', 'platz-lobby-west'][i % 4], wenn: DRAUSSEN }, { von: '21:15', weg: true }, { von: '21:40', weg: true }] })),
  // Die Abordnung der Engländer: legt vor dem Einlass Handtücher in die erste Reihe, verschwindet und kommt zu spät zur Show
  { id: 'strand-platzhalter', name: 'Engländer', n: 6, zusammen: true, tags: ['englaender'], look: { hemd: '#FFFFFF', rot: 0.6 },
    tag: [{ von: '05:30', weg: true },
      { von: '18:40', ort: 'the-stage', platz: 'sitz', reihe: 1, wenn: DRAUSSEN, tut: 'legt ein Handtuch auf den Sitz',
        legt: { form: 'handtuch', farbe: '#E0634C', bis: '20:10', name: 'Handtuch der Engländer', nimm: { knopf: 'Einstecken', sagt: 'Ein Handtuch mehr. Und ein freier Platz in Reihe eins.', wirkung: { gib: { handtuch: 1 }, ruf: { englaender: -3 }, merke: { tuch: '+1' } } } } },
      { von: '18:55', weg: true },
      { von: '20:05', ort: 'the-stage', platz: 'sitz', reihe: 1, wenn: DRAUSSEN, als: { hand: 'krug', rot: 0.8 }, tut: 'kommt zu spät und sitzt trotzdem vorn' }, { von: '21:15', weg: true }],
    nah: [{ wenn: { merk: { tuch: 1 } }, r: 3, sagt: 'Oi! Wo ist mein Handtuch, mate?', einmal: 'tag' }, { wenn: { ruf: { englaender: 6 } }, r: 3, sagt: 'Setz dich zu uns, mate!', einmal: 'tag', wirkung: { einmal: 'strand-platz-frei' } }],
    rede: [
      { wenn: { merk: { tuch: 1 } }, sagt: 'Hier lag ein Handtuch. Ein rotes. Seit zwanzig vor sieben. So steht das bei uns in der Hymne.', wahl: [
        { text: 'Handtuch zurückgeben', kostet: { handtuch: 1 }, zeige: 'immer', pleite: 'Du hast kein Handtuch.', sagt: 'Fair play. Setz dich dazu.', wirkung: { merke: { tuch: 0 }, ruf: { englaender: 4 }, einmal: 'strand-platz-frei' } },
        { text: 'Dosenbier anbieten', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Ein Bier ist auch ein Handtuch. Irgendwie.', wirkung: { merke: { tuch: 0 }, ruf: { englaender: 3 } } },
        { text: 'Keine Ahnung.', chance: { basis: 0.35, zustand: { betrunken: -0.2 }, traegt: { sonnenbrille: 0.2 } }, gut: { sagt: 'Hm. Muss der Wind gewesen sein.', wirkung: { merke: { tuch: 0 } } }, schlecht: { sagt: 'Du wirst rot. Und nicht von der Sonne.', wirkung: { ruf: { englaender: -2 }, laune: -3 } } }] },
      { sagt: ['Wir sitzen immer vorn. Auch wenn wir nicht da sind.', 'Die Show fängt an, wenn wir sitzen. So haben wir das gebucht.'], wahl: [
        { text: 'Dosenbier gegen Platz', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Cheers. Der Platz neben uns ist deiner. Den ganzen Urlaub.', wirkung: { ruf: { englaender: 2 }, einmal: 'strand-platz-frei', merke: { bier: '+1' } } },
        { text: 'Viel Spaß.' }] }] },
  // Kinderclub: Betreuerin, Maskottchen, Kinder, Eltern
  { id: 'strand-betreuerin', name: 'Nuria', bild: BILD('betreuerin'), zeigName: true, tags: ['personal', 'animateur'],
    tag: [{ von: '05:30', weg: true }, { von: '08:45', ort: 'kids.anmeldung', platz: 'personal', tut: 'nimmt Kinder an' }, { von: '10:00', ort: 'kids.mini-club', platz: 'geraet', was: 'basteltisch', tut: 'bastelt Muschelketten' },
      { von: '12:00', ort: 'kids.junior-club', tut: 'startet das Kino' }, { von: '13:00', weg: true }, { von: '15:00', ort: 'kids.mini-club', platz: 'geraet', was: 'staffelei', tut: 'schminkt Kinder' },
      { von: '16:30', ort: 'kids.anmeldung', tut: 'probt die Minidisco' },
      { von: '16:55', ort: 'gavina', wenn: STREIK, als: { hand: 'schild' }, tut: 'streikt mit' }, { von: '16:55', schlange: 'strand-podium-trio', wenn: TANZ_DRAUSSEN, als: { bewegt: 'tanzt' }, tut: 'tanzt die Minidisco vor' }, { von: '16:55', ort: 'kids.anmeldung', als: { bewegt: 'tanzt' }, tut: 'tanzt die Minidisco vor' },
      { von: '18:04', ort: 'kids.anmeldung', platz: 'personal', tut: 'gibt Kinder zurück' }, { von: '18:05', ort: 'kids.anmeldung', platz: 'personal', tut: 'gibt Kinder zurück' }, { von: '19:15', weg: true }],
    nah: [{ wenn: { flag: 'strand-viktor-da', tut: 'gibt Kinder zurück' }, r: 5, sagt: 'Sie holen den Großen ab? Er wartet schon.', einmal: 'tag' },
      { wenn: { zustand: 'betrunken', bei: 'kids' }, r: 4, sagt: 'Die Bar ist drüben. Hier gibt es Apfelschorle.', einmal: 'tag', wirkung: { ruf: { personal: -1 } } }],
    plausch: [['Wer hat den Kleber gegessen?', '*winkt ab*'], { wenn: { ereignis: 'strand-minidisco' }, zeilen: ['Und links! Und rechts!', '*wackelt mit dem Schnabel*'] }],
    rede: [
      // Abholen (Pointe): Viktor wurde als Kind abgegeben
      { wenn: { flag: 'strand-viktor-da', bei: 'kids' }, sagt: 'Der Große? Der hat sich gut gemacht.', wahl: [
        { text: 'Viktor abholen', kostet: { 'strand-abholzettel': 1 }, zeige: 'immer', pleite: 'Ohne Abholzettel kein Kind. Auch kein großes.',
          sagt: ['Er hat im Bällebad argumentiert. Die Kinder haben verloren. Hier ist noch sein Bild.', 'Er wollte nicht schlafen, er wollte Recht haben. Beides hat geklappt. Hier ist noch sein Bild.'],
          wirkung: { flagWeg: 'strand-viktor-da', ende: 'strand-kinderfrei', gib: { 'strand-viktorbild': 1 }, laune: 6, ruf: { familie: 1 }, tagebuch: 'Viktor aus dem Kinderclub abgeholt. Er hat ein Bild gemalt: die Börse, von außen.' } },
        { text: 'Er kann noch bleiben.', sagt: 'Bis Viertel nach sieben. Danach kostet es.' }] },
      { wenn: { tut: 'nimmt Kinder an' }, sagt: 'Kinderclub, guten Morgen. Wen geben wir ab?', wahl: [
        { text: 'Viktor', wenn: { team: 'viktor' }, sagt: 'Alter? Ach was. Lange Hose hat er keine an, dann gilt er hier als Kind. Abholen bis Viertel nach sieben, nur mit Zettel.',
          wirkung: { flag: 'strand-viktor-da', zustand: { 'strand-kinderfrei': 600 }, gib: { 'strand-abholzettel': 1 }, laune: 5, merke: { viktor: '+1' }, tagebuch: 'Viktor im Kinderclub abgegeben. Er hat nicht widersprochen.' } },
        { text: 'Mich selbst', chance: { basis: 0.1, zustand: { 'strand-geschminkt': 0.5, 'strand-zoepfe': 0.2 } },
          gut: { sagt: 'Mit dem Gesicht gehst du als Tiger durch. Eine Stunde Bällebad, aber du räumst mit auf.', wirkung: { laune: 6, zustand: { 'strand-kinderfrei': 60 } } },
          schlecht: { sagt: 'Wir nehmen bis zwölf Jahre. Gefühlt zählt nicht.', wirkung: { laune: -1 } } },
        { text: 'Was läuft heute?', tun: { rede: [{ sagt: 'Neun Uhr Malen, zehn Uhr Muschelketten, zwölf Uhr Kino, drei Uhr Schminken, halb fünf Probe, Viertel nach fünf Minidisco im Theater. Bei Regen alles hier drin.', wahl: [{ text: 'Programmzettel mitnehmen', wirkung: { gib: { 'strand-programmzettel': 1 } } }] }] } }] },
      { wenn: { tut: 'bastelt Muschelketten' }, sagt: 'Muschelketten. Drei Muscheln, ein Faden, viel Geduld. Die Muscheln bringst du mit, der Strand ist voll davon.', wahl: [
        { text: 'Kette basteln', kostet: { 'strand-muschel': 3 }, zeige: 'immer', pleite: 'Dafür brauchst du drei Muscheln.', sagt: 'Schön. Schöner als die von den Kindern, aber sag das nicht laut.', wirkung: { gib: { 'strand-muschelkette': 1 }, laune: 5, erholung: 3, zaehle: 'strand-gebastelt' } },
        { text: 'Nur zusehen', wirkung: { erholung: 1 } }] },
      { wenn: { tut: 'schminkt Kinder' }, sagt: 'Kinderschminken. Tiger, Schmetterling oder Pirat. Erwachsene zahlen mit Würde.', wahl: [
        { text: 'Als Tiger schminken lassen', wenn: { ohne: 'strand-geschminkt' }, zeige: 'immer', sperre: 'Du bist schon ein Tiger.', sagt: 'Stillhalten. So. Jetzt fauchen.', wirkung: { zustand: { 'strand-geschminkt': 240 }, laune: 6, tagebuch: 'Als Tiger geschminkt worden. Es hält bis zum Abendessen.' } },
        { text: 'Lieber nicht' }] },
      { wenn: { tut: 'streikt mit' }, sagt: 'Heute keine Minidisco. Ich habe es den Kindern erklärt. Sie wollen jetzt auch streiken. Gegen Brokkoli.', wahl: [{ text: 'Solidarität!', wirkung: { ruf: { personal: 1 } } }, { text: 'Und wer tanzt jetzt?', sagt: 'Keiner. Hörst du das? Das ist Ruhe. Unheimlich.', wirkung: { erholung: 2 } }] },
      { wenn: { tut: 'tanzt die Minidisco vor' }, sagt: 'Mitmachen! Die Tanzfläche ist da, wo die Kinder sind.' },
      { wenn: { tut: 'probt die Minidisco' }, sagt: 'Gleich ist Minidisco. Vier Bewegungen. Die Kinder können sie, die Eltern filmen sie.' },
      { wenn: { tut: 'startet das Kino' }, sagt: 'Kino ist um zwölf im Junior Club. Eine Qualle erklärt einem Krebs das Sparen. Pädagogisch wertvoll.' },
      { sagt: 'Abholen bis Viertel nach sieben. Wer zu spät kommt, zahlt und singt.' }] },
  { id: 'strand-maskottchen', name: 'Flamingo Flo', bild: BILD('flamingo'), zeigName: true, tags: ['personal', 'animateur'],
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'kids.anmeldung', platz: 'geraet', was: 'maskottchen', als: { bewegt: 'winkt' }, tut: 'winkt am Eingang' },
      { von: '11:00', runde: ['kinder-terrasse', 'spielplatz', 'kinder-liegewiese'], takt: 20, wenn: DRAUSSEN, als: { bewegt: 'winkt' }, tut: 'verteilt Programmzettel' }, { von: '11:00', ort: 'kids.mini-club', als: { bewegt: 'winkt' }, tut: 'winkt im Mini Club' },
      { von: '13:00', weg: true }, { von: '15:30', ort: 'kids.anmeldung', platz: 'geraet', was: 'maskottchen', als: { bewegt: 'winkt' }, tut: 'winkt am Eingang' },
      { von: '16:55', ort: 'gavina', wenn: STREIK, als: { bewegt: 'winkt' }, tut: 'streikt mit' }, { von: '16:55', schlange: 'strand-podium-trio', wenn: TANZ_DRAUSSEN, als: { bewegt: 'tanzt' }, tut: 'tanzt die Minidisco' }, { von: '16:55', ort: 'kids.anmeldung', als: { bewegt: 'tanzt' }, tut: 'tanzt die Minidisco' }, { von: '18:04', weg: true }, { von: '18:05', weg: true }],
    nah: [{ wenn: { zustand: ['betrunken', 'voll'] }, r: 3, flieht: 5, sagt: '*weicht aus*', einmal: 'besuch' }, { wenn: { tut: 'verteilt Programmzettel' }, r: 4, kommt: true, sagt: '*winkt mit einem Zettel*', einmal: 'tag', wirkung: { gib: { 'strand-programmzettel': 1 } } },
      { r: 3, sagt: '*winkt*', einmal: 'besuch' }],
    rede: [{ sagt: 'Der Flamingo sagt nichts. Er winkt. Aus dem Bauch schaut ein Gesicht, das seit sechs Stunden schwitzt.', wahl: [
      { text: 'Umarmen', wenn: { einmal: 'strand-flo' }, zeige: 'immer', sperre: 'Einmal am Tag reicht. Findet der Flamingo.', sagt: 'Plüsch, Schweiß, ein Hauch Sonnenmilch. Trotzdem schön.', wirkung: { laune: 6, einmal: 'strand-flo' } },
      { text: 'Am Schnabel ziehen', chance: { basis: 0.5, zustand: { betrunken: 0.2 } },
        gut: { sagt: 'Der Kopf sitzt fest. Der Flamingo droht mit dem Flügel. Die Kinder lachen.', wirkung: { laune: 4 } },
        schlecht: { sagt: 'Der Kopf geht ab. Darunter: ein Animateur. Ein Kind fängt an zu weinen, dann alle.', wirkung: { laune: -6, ruf: { personal: -3 }, merke: { kopf: '+1' }, tagebuch: 'Dem Flamingo den Kopf abgezogen. Vor Kindern.' } } },
      { text: 'Programmzettel nehmen', wirkung: { gib: { 'strand-programmzettel': 1 } }, sagt: 'Er zieht einen Zettel aus dem Gefieder. Warm.' }] }] },
  ...[['a', 8, 2], ['b', 6, 1]].map(([x, n, reihe]) => ({ id: `strand-kinder-${x}`, name: 'Kind', n, versatz: 8, bild: BILD(`kind-${x}`), tags: ['strand-kind'],
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'kids.mini-club', tut: 'malt' }, { von: '12:00', ort: 'kids.junior-club', tut: 'schaut Kino' }, { von: '13:00', weg: true },
      { von: '15:00', ort: 'spielplatz', wenn: DRAUSSEN, tut: 'tobt auf dem Spielplatz' }, { von: '15:00', ort: 'kids.mini-club', tut: 'wartet aufs Schminken' }, { von: '16:30', ort: 'kids.anmeldung', tut: 'probt die Minidisco' },
      { von: '16:55', ort: 'spielplatz', wenn: { ...STREIK, ...DRAUSSEN }, tut: 'tobt auf dem Spielplatz' }, { von: '16:55', ort: 'the-stage', platz: 'sitz', reihe, haltung: 'steht', wenn: TANZ_DRAUSSEN, als: { bewegt: 'tanzt' }, tut: 'tanzt Minidisco' }, { von: '16:55', ort: 'kids.anmeldung', als: { bewegt: 'tanzt' }, tut: 'tanzt Minidisco' }, { von: '18:00', weg: true }],
    nah: [{ wenn: { zustand: 'strand-geschminkt' }, r: 3, sagt: 'Bist du auch ein Tiger?', einmal: 'tag', wirkung: { laune: 3 } }, { wenn: { zustand: 'strand-zoepfe' }, r: 3, sagt: 'Die hat Zöpfe wie meine Schwester!', einmal: 'tag' }],
    rede: [{ wenn: { tut: 'tanzt Minidisco' }, sagt: 'Du musst mitmachen! Alle müssen mitmachen!' },
      { sagt: ['Kannst du den Flamingo-Tanz?', 'Mein Papa liegt seit sechs am Pool.', 'Ich bin fünf. Und du?'], wahl: [
        { text: 'Abklatschen', wenn: { einmal: 'strand-abklatschen' }, zeige: 'immer', sperre: 'Heute schon abgeklatscht.', sagt: 'Patsch. Klebrig.', wirkung: { laune: 3, einmal: 'strand-abklatschen' } },
        { text: 'Muschel schenken', kostet: { 'strand-muschel': 1 }, zeige: 'immer', pleite: 'Du hast keine Muschel.', sagt: 'Die schönste Muschel der Welt. Bis zur nächsten.', wirkung: { laune: 5, ruf: { personal: 1 } } }] }] })),
  { id: 'strand-eltern', n: 8, versatz: 6, look: { hand: 'handy' }, tags: ['strand-publikum'],
    tag: [{ von: '05:30', weg: true }, { von: '08:50', ort: 'kids.anmeldung' }, { von: '09:15', weg: true }, { von: '16:55', ort: 'the-stage', platz: 'sitz', reihe: 6, wenn: TANZ_DRAUSSEN }, { von: '16:55', ort: 'kids.anmeldung' }, { von: '18:05', weg: true }] },
  // Ordner am Einlass (Tisch am Aufgang): lässt hinter die Bühne oder nicht, bringt Störer hinaus
  { id: 'strand-ordner', name: 'Ordner', look: { hemd: '#28282F', hose: '#28282F', kurz: false, hut: 'kappe', hand: 'klemmbrett' }, zeigName: true, tags: ['personal', 'security', 'strand-ordner'],
    tag: [{ von: '05:30', weg: true }, { von: '16:50', ort: 'the-stage', platz: 'tisch', wenn: DRAUSSEN, tut: 'steht am Aufgang' }, { von: '16:50', ort: 'lobby-palace.eingang', tut: 'steht am Aufgang' }, { von: '21:30', weg: true }],
    rede: [{ wenn: { nicht: { einmal: 'strand-backstage' } }, sagt: 'Sie dürfen durch. Aber nichts anfassen. Vor allem nicht das Lichtpult.' },
      { sagt: 'Hinter die Bühne? Nur für Künstler und für Leute, die so aussehen.', wahl: [
        { text: 'Ich gehöre zur Show.', chance: { basis: 0.2, zustand: { 'strand-rampenlicht': 0.6, 'strand-geschminkt': 0.3, betrunken: -0.15, 'strand-russ': 0.2 }, traegt: { schick: 0.2, 'strand-zylinder': 0.3, 'strand-federboa': 0.3 }, ruf: { personal: 0.02 } },
          gut: { sagt: 'Dann mal los. Garderobe links, Buffet rechts. Das Lichtpult fasst keiner an.', wirkung: { einmal: 'strand-backstage', versetze: { karte: 'out', at: [105, 84] }, tagebuch: 'Hinter die Bühne gekommen. Mit Behauptung.' } },
          schlecht: { sagt: 'Die Show hat sieben Leute. Ich kenne alle sieben.', wirkung: { ruf: { personal: -1 } } } },
        { text: 'Pendeln', wenn: { hat: 'strand-pendel' }, sagt: 'Du bist ganz ruhig. Du siehst keinen Gast. Du siehst einen Künstler. Er nickt langsam.', wirkung: { einmal: 'strand-backstage', versetze: { karte: 'out', at: [105, 84] } } },
        { text: 'Schon gut.' }] }] },
];

// ---------- Gespräche an Stellen ----------
// Die drei Blöcke im Zuschauerraum: früh da sein lohnt (vorn ist nach zehn vor acht zu), hinten ruft es sich leichter dazwischen
const block = (id, name, at, { spaet, ruf, text }) => ({ id: `strand-reihe-${id}`, karte: 'out', at, name, zeichen: 'karte', wenn: { ereignis: ['strand-einlass', 'strand-show'], wetter: 'schoen' }, rede: [
  ...(spaet ? [{ wenn: { zeit: ['19:50', '21:15'], einmal: 'strand-platz-frei', nicht: { flag: 'strand-stammgast' } }, sagt: 'Reihe eins bis acht ist voll oder mit Handtüchern belegt. Wer vorn sitzen will, kommt zum Einlass. Oder kennt die Engländer.', wahl: [
    { text: 'Trotzdem dazwischenquetschen', chance: { basis: 0.25, zustand: { betrunken: 0.15 }, traegt: { schick: 0.1 }, ruf: { englaender: 0.03 } },
      gut: { sagt: 'Eine Lücke. Schmal, aber deine.', tun: { aktivitaet: 'strand-zuschauen' } }, schlecht: { sagt: 'Vier Knie, zwei Ellbogen, ein „Sorry, mate“. Du stehst wieder im Gang.', wirkung: { laune: -3, ruf: { englaender: -1 } } } },
    { text: 'Weiter hinten suchen' }] }] : []),
  { wenn: { ereignis: 'strand-show' }, sagt: text, wahl: [
    { text: 'Hinsetzen und zuschauen', tun: { aktivitaet: 'strand-zuschauen' } },
    { text: 'Zwischenruf', chance: { basis: ruf, zustand: { angeheitert: 0.1, betrunken: 0.2, voll: -0.2, 'strand-motiviert': 0.1 } },
      gut: { sagt: jeTag({ mo: '„Im Ärmel!“ Der Saal lacht. Der Magier sucht dich im Dunkeln und findet dich nicht.', di: '„Zugabe! Aber ein anderes Lied!“ Sogar die Truppe grinst.', fr: '„Gack!“ Drei Hypnotisierte antworten. Der Saal liegt flach.', so: '„Mehr Feuer!“ Er liefert. Die erste Reihe bereut es.', sonst: '„Lauter!“ Der Saal lacht mit dir, nicht über dich. Glaubst du.' }),
        wirkung: { laune: 8, ruf: { englaender: 1 }, zaehle: 'strand-zwischenruf' } },
      schlecht: { sagt: 'Auf der Bühne hat jemand ein Mikrofon. Du nicht. Der Ordner schaut her.', wirkung: { laune: -5, ruf: { personal: -1 }, zaehle: 'strand-zwischenruf', komm: ['strand-ordner'] } } },
    { text: 'Weitergehen' }] },
  { sagt: `${name}. Noch ist Einlass. ${spaet ? 'In Reihe eins liegen schon Handtücher. Um zehn vor acht ist hier vorn alles dicht.' : 'Hier ist immer frei.'}`, wahl: [{ text: 'Hinsetzen und warten', tun: { aktivitaet: 'strand-warten' } }, { text: 'Noch nicht' }] }] });
const tanz = [
  { wenn: { nicht: { einmal: 'strand-minidisco' } }, sagt: 'Noch eine Runde? Du hast heute schon getanzt. Die Knie wissen es.', wahl: [{ text: 'Vom Rand aus klatschen', wirkung: { laune: 1 } }] },
  { sagt: 'Der Flamingo-Tanz. Vier Bewegungen, zwanzig Kinder, null Ausreden.', wahl: [
    { text: 'Mittanzen', chance: { basis: 0.45, zustand: { angeheitert: 0.15, betrunken: 0.25, voll: -0.4, sonnenbrand: -0.1, 'strand-geschminkt': 0.15, 'strand-zoepfe': 0.1 }, wert: { laune: 0.002 } },
      gut: { sagt: ['Flügel, Flügel, Schnabel, Drehung. Du kannst es. Schlimmer: Du magst es.', 'Die Kinder machen dir nach, was du ihnen nachmachst. Der Flamingo nickt anerkennend.'],
        wirkung: { laune: 14, erholung: 4, ruf: { personal: 1 }, zustand: { 'strand-ohrwurm': 120 }, sammle: { [HEFT]: 'strand-p-minidisco' }, zaehle: 'strand-getanzt', einmal: 'strand-minidisco', effekt: [{ art: 'jubelt', r: 8 }, { art: 'steigt', was: 'note', n: 6 }], tagebuch: 'Bei der Minidisco mitgetanzt. Freiwillig.' } },
      schlecht: { sagt: 'Links war das andere Links. Ein Vierjähriger korrigiert dich. Die Engländer filmen.',
        wirkung: { laune: -6, ruf: { englaender: -1 }, zustand: { 'strand-ohrwurm': 120 }, sammle: { [HEFT]: 'strand-p-minidisco' }, zaehle: 'strand-getanzt', einmal: 'strand-minidisco', tagebuch: 'Minidisco. Es gibt jetzt ein Video.' } } },
    ...[['hildegard', 'Hildegard kann alle vier Bewegungen. Sie konnte sie schon, bevor es den Tanz gab.', { laune: 10, ruf: { familie: 1 } }],
      ['viktor', 'Viktor tanzt nicht. Viktor steht. Die Kinder tanzen um ihn herum wie um einen Maibaum.', { laune: 9 }],
      ['christian', 'Christian tanzt den Kurs nach: erst hoch, dann seitwärts. Plus 70 Prozent Hüfte.', { laune: 9 }],
      ['micha', 'Micha sucht am Bühnenrand nach WLAN. Der Flamingo wertet das als Bewegung.', { laune: 7 }],
      ['ramona', 'Ramona tanzt mit drei Tüten in jeder Hand. Sie gibt keine ab.', { laune: 8 }]].map(([wer, sagt, w]) => ({ text: `${wer[0].toUpperCase()}${wer.slice(1)} vorschicken`, wenn: { team: wer }, sagt,
      wirkung: { ...w, sammle: { [HEFT]: 'strand-p-minidisco' }, zaehle: 'strand-getanzt', einmal: 'strand-minidisco', effekt: { art: 'steigt', was: 'note', n: 5 } } })),
    { text: 'Nur zusehen', wirkung: { laune: 2 } }] }];
const konsole = [{ sagt: 'Zwei Controller. Einer klebt. Auf dem Sofa sitzen Kinder, die nie verlieren.', wahl: [
  { text: 'Gegen die Kinder spielen', chance: { basis: 0.25, zustand: { betrunken: -0.15, 'strand-motiviert': 0.1 } },
    gut: { sagt: 'Gewonnen. Gegen einen Neunjährigen. Du jubelst trotzdem.', wirkung: { laune: 8, zaehle: 'strand-konsole' } }, schlecht: { sagt: 'Ein Neunjähriger nennt dich Opa. Zu Recht.', wirkung: { laune: -4 } } },
  { text: 'Micha spielen lassen', wenn: { team: 'micha' }, sagt: 'Micha gewinnt 9 zu 0 und erklärt danach zwanzig Minuten, warum die PS3 besser war. Die Kinder hören zu. Sie haben keine Wahl.', wirkung: { laune: 10, ruf: { familie: 1 }, zaehle: 'strand-konsole' } },
  { text: 'Gebrannte Scheibe einlegen', kostet: { 'strand-scheibe': 1 }, zeige: 'immer', pleite: 'Du hast keine Scheibe. Am Strand gibt es welche, vom Handtuch.', chance: 0.5,
    gut: { sagt: 'Läuft. Mit fremden Untertiteln und einem Mann, der im Bild hustet, aber läuft.', wirkung: { laune: 14, erholung: 8, zaehle: 'strand-scheibe-lief' } },
    schlecht: { sagt: 'Disc-Fehler. Die Konsole behält die Scheibe. Das Laufwerk klingt jetzt wie eine Kaffeemühle.', wirkung: { laune: -4, ruf: { personal: -1 } } } },
  { text: 'Weg hier' }] }];

const punkte = [
  block('vorn', 'Reihe 1 bis 8', [99, 79], { spaet: true, ruf: 0.3, text: 'Reihe eins bis acht. Von hier sieht man den Schweiß, und wer hier sitzt, wird gesehen.' }),
  block('mitte', 'Reihe 9 bis 20', [97, 78], { ruf: 0.45, text: 'Die Mitte. Gute Sicht, kein Risiko. Der Platz für Leute mit Rückfahrkarte.' }),
  block('hinten', 'Reihe 21 bis 34', [93, 75], { ruf: 0.65, text: 'Ganz hinten. Die Bar ist nah, die Bühne weit, und niemand weiß, wer gerufen hat.' }),
  { id: 'strand-tanzflaeche', karte: 'out', at: [97, 82], name: 'Tanzfläche', zeichen: 'musik', wenn: { ereignis: 'strand-minidisco', wetter: 'schoen' }, rede: tanz },
  { id: 'strand-tanzflaeche-innen', ort: 'kids.anmeldung', platz: 'theke', i: 3, name: 'Tanzfläche', zeichen: 'musik', wenn: { ereignis: 'strand-minidisco', nicht: { wetter: 'schoen' } }, rede: tanz },
  { id: 'strand-anmeldeliste', karte: 'out', at: [97, 84], name: 'Liste am Bühnenrand', zeichen: 'karte', wenn: { ereignis: 'strand-einlass', tag: ['mi', 'do'], wetter: 'schoen', einmal: 'strand-angemeldet' },
    tun: { wirkung: { einmal: 'strand-angemeldet', tagebuch: 'In die Liste am Bühnenrand eingetragen.' }, sagt: 'Eingetragen. Nummer sieben von sieben. Zurück kann man nicht.' } },
  { id: 'strand-lobbyshow', ort: 'lobby-palace.buehne', platz: 'sitz', name: 'Regenprogramm', zeichen: 'musik', wenn: { ereignis: 'strand-show', nicht: { wetter: 'schoen' } },
    rede: [{ sagt: k => `Die Show ist wegen des Wetters in der Lobby. Heute: ${SHOW_NAME[['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'][k.l.wt]]}. Kleiner, lauter, trockener.`, wahl: [{ text: 'Zuschauen', tun: { aktivitaet: 'strand-zuschauen-lobby' } }, { text: 'Später' }] }] },
  // hinter der Bühne: nur zu sehen, wenn der Ordner einen heute durchgelassen hat
  { id: 'strand-requisiten', karte: 'out', at: [105, 83], name: 'Requisitenkiste', zeichne: { form: 'koffer', farbe: '#9B6BDF' }, zeichen: 'lupe', wenn: { nicht: { einmal: 'strand-backstage' } }, rede: [
    { wenn: { nicht: { einmal: 'strand-kiste' } }, sagt: 'Die Kiste ist für heute geplündert. Es bleibt ein einzelner Handschuh.' },
    { sagt: 'Die Requisitenkiste. Obenauf liegt, was heute keiner braucht.', wahl: [
      { text: 'Zylinder nehmen', wenn: { tag: ['di', 'mi', 'do', 'sa'] }, sagt: 'Sitzt. Darunter lag eine Taubenfeder.', wirkung: { gib: { 'strand-zylinder': 1 }, trage: 'strand-zylinder', einmal: 'strand-kiste' } },
      { text: 'Federboa nehmen', wenn: { tag: ['mo', 'mi', 'fr', 'so'] }, sagt: 'Rosa, lang, haart. Du trägst sie mit Haltung.', wirkung: { gib: { 'strand-federboa': 1 }, trage: 'strand-federboa', einmal: 'strand-kiste' } },
      { text: 'Pendel nehmen', wenn: { tag: ['mo', 'di', 'sa', 'so'] }, sagt: 'Das Ersatzpendel von Doktor Trance. Es schwingt schon, bevor du es anfasst.', wirkung: { gib: { 'strand-pendel': 1 }, einmal: 'strand-kiste' } },
      { text: 'Zumachen' }] }] },
  { id: 'strand-kuenstlerbuffet', karte: 'out', at: [106, 84], name: 'Künstlerbuffet', zeichen: 'teller', wenn: { nicht: { einmal: 'strand-backstage' } },
    rede: [{ wenn: { nicht: { einmal: 'strand-kbuffet' } }, sagt: 'Es sind nur noch die Gurkenscheiben da. Die Akrobaten essen streng.' },
      { sagt: 'Schnittchen, Sekt, ein Schild: „Nur Ensemble“. Heute bist du Ensemble.', wahl: [{ text: 'Zugreifen', sagt: 'Schnittchen mit Künstlersekt. So schmeckt Applaus.', wirkung: { satt: 30, pegel: 12, laune: 6, einmal: 'strand-kbuffet' } }, { text: 'Lieber nicht' }] }] },
  { id: 'strand-lichtpult', karte: 'out', at: [105, 85], name: 'Lichtpult', zeichen: 'stern', wenn: { nicht: { einmal: 'strand-backstage' } }, rede: [
    { wenn: { ereignis: ['strand-show', 'strand-minidisco'], einmal: 'strand-licht' }, sagt: 'Vierzig Regler, ein großer roter Hebel. Darüber ein Zettel: „NICHT“.', wahl: [
      { text: 'Den Hebel umlegen', chance: { basis: 0.5, zustand: { betrunken: -0.2 } },
        gut: { sagt: 'Alles wird pink. Die Bühne, die Künstler, die Möwen. Der Saal hält es für Absicht und klatscht.', wirkung: { einmal: 'strand-licht', laune: 10, effekt: [{ art: 'blitzt', farbe: '#F28FB0', ms: 900 }, { ...PODIUM, art: 'jubelt', r: 14 }], zaehle: 'strand-licht' } },
        schlecht: { sagt: 'Es wird dunkel. Ganz. Auf der Bühne fällt etwas um, das teuer klingt. Der Ordner kennt den Weg hierher.', wirkung: { einmal: 'strand-licht', laune: -4, ruf: { personal: -3 }, effekt: { art: 'blende', ms: 2200 }, ton: 'knall', versetze: 'gavina', zaehle: 'strand-licht', tagebuch: 'Im Theater das Licht ausgemacht. Für alle.' } } },
      { text: 'Finger weg' }] },
    { sagt: 'Das Lichtpult. Ohne Show ist es nur ein Tisch mit Reglern. Jemand hat „NICHT“ auf den Hebel geklebt.' }] },
  // Kinderclub
  { id: 'strand-programmtafel', ort: 'kids.anmeldung', platz: 'theke', i: 0, name: 'Programmtafel', zeichen: 'karte', rede: [{ sagt: 'Kinderclub: 9 Malen · 10 Muschelketten · 12 Kino im Junior Club · 15 Schminken · 16:30 Probe · 17:15 Minidisco im Theater (bei Regen hier). Abholen bis 19:15.',
    wahl: [{ text: 'Zettel mitnehmen', wirkung: { gib: { 'strand-programmzettel': 1 } }, sagt: 'Ein Zettel. Der Flamingo ist darauf zu dünn gezeichnet.' }, { text: 'Weiter' }] }] },
  { id: 'strand-wasserspender', ort: 'kids.anmeldung', platz: 'geraet', was: 'wasserspender', name: 'Wasserspender', zeichen: 'tropfen', klein: true, tun: { wirkung: { kater: -6, pegel: -4, laune: 1 }, sagt: 'Lauwarm, aus dem Pappbecher. Hilft trotzdem.' } },
  { id: 'strand-baellebad', ort: 'kids.baby-club', platz: 'geraet', was: 'baellebad', name: 'Bällebad', zeichen: 'ball', tun: { aktivitaet: 'strand-baellebad' } },
  { id: 'strand-gitterbett', ort: 'kids.baby-club', platz: 'geraet', was: 'gitterbett', name: 'Gitterbett', zeichen: 'bett', klein: true, rede: [
    { wenn: { zustand: 'strand-kinderfrei' }, sagt: 'Zu klein für fast alle. Aber gerade schaut keiner.', wahl: [{ text: 'Reinlegen', tun: { aktivitaet: 'strand-gitterbett' } }, { text: 'Besser nicht' }] },
    { sagt: 'Ein Gitterbett. Solange du kein Kind abgegeben hast, schaut Nuria sehr genau, wer sich hier hinlegt.' }] },
  { id: 'strand-rutsche', ort: 'kids.mini-club', platz: 'geraet', was: 'rutsche', name: 'Rutsche', zeichen: 'hand', klein: true, rede: [{ sagt: 'Eine Rutsche. Zugelassen bis 35 Kilo.', wahl: [
    { text: 'Rutschen', chance: { basis: 0.6, zustand: { pappsatt: -0.3, betrunken: -0.1 } }, gut: { sagt: 'Kurz. Schnell. Würdelos. Herrlich.', wirkung: { laune: 5 } },
      schlecht: { sagt: 'Auf halber Höhe ist Schluss. Zwei Kinder schieben, eins holt Nuria.', wirkung: { laune: -4, ruf: { personal: -1 }, tagebuch: 'In der Kinderrutsche stecken geblieben.' } } }, { text: 'Lassen' }] }] },
  { id: 'strand-konsole', ort: 'kids.junior-club', platz: 'geraet', was: 'konsole', jede: true, name: 'Konsole', zeichen: 'hand', rede: konsole },
  { id: 'strand-kino', ort: 'kids.junior-club', platz: 'bildschirm', i: 0, name: 'Kinoleinwand', tun: { aktivitaet: 'strand-kino' },
    schirm: [{ wenn: { zeit: ['12:00', '13:00'] }, zeigt: 'text', farbe: '#3F8EF5' }, { wenn: { ereignis: 'strand-minidisco', nicht: { wetter: 'schoen' } }, zeigt: 'musik' }, { zeigt: 'aus' }] },
  { id: 'strand-fernseher', ort: 'kids.junior-club', platz: 'bildschirm', i: 1, name: 'Fernseher',
    schirm: [{ wenn: { team: 'christian' }, zeigt: 'kurs', text: 'Christian hat umgeschaltet. Die Kinder schauen jetzt den Kurs. Einer fragt, wann die Linie wieder hochgeht.' }, { wenn: { zeit: ['05:30', '09:00'] }, zeigt: 'aus', text: 'Aus. Die Konsolen schlafen länger als die Kinder.' }, { zeigt: 'fussball', text: 'Ein Fußballspiel auf der Konsole. Es steht 14 zu 13.' }] },
];

export default {
  figuren, punkte, schlangen,
  orte: {
    kids: { offen: [['08:45', '19:15']], zu: 'Der Kinderclub hat von Viertel vor neun bis Viertel nach sieben auf.',
      klang: [{ wenn: { ereignis: 'strand-minidisco', nicht: { wetter: 'schoen' } }, musik: { bpm: 138, noten: [72, 76, 79, 76, 72, 0, 67, 0], form: 'square', laut: 0.35 } }, { musik: { bpm: 100, noten: [67, 0, 72, 0, 71, 67], form: 'triangle', laut: 0.2 } }] },
    'the-stage': { offen: [['08:00', '23:00']], zu: 'Das Theater ist zu. Nur die Möwen proben.', klang: [
      { wenn: { ereignis: 'strand-minidisco', wetter: 'schoen' }, musik: { bpm: 138, noten: [72, 76, 79, 76, 72, 0, 67, 0], form: 'square', laut: 0.35 } },
      { wenn: { ereignis: 'strand-show-zauber', wetter: 'schoen' }, musik: { bpm: 84, noten: [57, 60, 64, 0, 63, 0], form: 'sine', laut: 0.3 } },
      { wenn: { ereignis: 'strand-show-musical', wetter: 'schoen' }, musik: { bpm: 120, noten: [60, 64, 67, 72, [64, 67], 0, 65, 69], form: 'triangle', laut: 0.35 } },
      { wenn: { ereignis: ['strand-show-gaeste', 'strand-show-karaoke'], wetter: 'schoen' }, musik: { bpm: 108, noten: [62, 0, 66, 69, 0, 66], form: 'square', laut: 0.25 }, rauschen: { laut: 0.35, tief: 1800 } },
      { wenn: { ereignis: 'strand-show-hypnose', wetter: 'schoen' }, musik: { bpm: 60, noten: [48, 0, 55, 0], form: 'sine', laut: 0.3 } },
      { wenn: { ereignis: 'strand-show-akrobatik', wetter: 'schoen' }, musik: { bpm: 150, noten: [60, 64, 67, 72, 67, 64], form: 'square', laut: 0.3 } },
      { wenn: { ereignis: 'strand-show-feuer', wetter: 'schoen' }, musik: { bpm: 126, noten: [36, 0, 36, 43], form: 'sawtooth', laut: 0.3 }, rauschen: { laut: 0.2, tief: 500 } },
      { wenn: { ereignis: 'strand-einlass', wetter: 'schoen' }, rauschen: { laut: 0.3, tief: 1800 } }] },
    'lobby-palace.buehne': { klang: [{ wenn: { ereignis: 'strand-show', nicht: { wetter: 'schoen' } }, musik: { bpm: 110, noten: [60, 64, 67, 0, 65, 62], form: 'triangle', laut: 0.3 }, rauschen: { laut: 0.3, tief: 1600 } }] },
  },
  zustaende: {
    'strand-rampenlicht': { name: 'Im Rampenlicht', art: 'gut', sicht: { hell: 1.15, kontrast: 1.1 }, sprueche: { alle: ['Alle schauen her.'], viktor: ['Die schauen. Sollen sie.'] } },
    'strand-ohrwurm': { name: 'Ohrwurm', art: 'gut', wirkt: { laune: 3 }, sprueche: { alle: ['Fla-min-go, Fla-min-go …', 'Ich krieg das Lied nicht mehr raus.'], hildegard: ['Flügel, Flügel, Schnabel, Drehung.'] } },
    'strand-geschminkt': { name: 'Tiger', art: 'gut', wirkt: { laune: 2 }, sprueche: { alle: ['Grr.'], christian: ['Mit dem Gesicht geh ich nicht an die Bar. Doch.'], hildegard: ['Junge, wasch dir das Gesicht.'] } },
    'strand-kinderfrei': { name: 'Kinderfrei', art: 'gut', wirkt: { laune: 4, erholung: 6 }, tempo: 1.1, sprueche: { christian: ['Ruhig hier. Verdächtig ruhig.'], hildegard: ['Hat der Junge was gegessen?'], viktor: ['Eigentlich bin ich im Kinderclub.'] } },
    'strand-hypnotisiert': { name: 'Hypnotisiert', art: 'schlecht', wirkt: { laune: 3 }, tipp: 0.6, sicht: { farbton: 25, saett: 1.2 }, tagebuch: 'Unter Hypnose. Wer jetzt etwas unterschreibt, ist selbst schuld.', sprueche: { alle: ['Gack.', 'Ich bin ganz ruhig. Gack.'] } },
    'strand-zersaegt': { name: 'Zersägt', art: 'schlecht', tempo: 0.9, sprueche: { alle: ['Oben und unten laufen noch nicht synchron.'] } },
    'strand-russ': { name: 'Rußgesicht', art: 'schlecht', sicht: { saett: 0.9 }, sprueche: { alle: ['Es riecht nach Lagerfeuer. Das bin ich.'], hildegard: ['Wie siehst du denn aus.'] } },
  },
  umwelt: [{ wenn: [{ ...IM_THEATER, ereignis: 'strand-show' }, vorn(6)], wirkt: { laune: 10 } }],
  nacht: [{ wenn: { flag: 'strand-viktor-da' }, wirkung: { flagWeg: 'strand-viktor-da', nimm: { 'strand-abholzettel': 1 }, sats: -300, tagebuch: 'Viktor wurde um Viertel nach sieben an der Rezeption abgegeben. Mit Luftballon. Spätabholung: 300 Sats.' } }],
  sprueche: [
    { wenn: { ort: 'the-stage', ereignis: 'strand-show' }, wer: 'christian', sagt: 'Was kostet so eine Show pro Kopf? Ich rechne das mal in Sats um.' },
    { wenn: { ort: 'the-stage', ereignis: 'strand-minidisco' }, wer: 'viktor', sagt: 'Ich tanze nicht. Ich habe Argumente.' },
    { wenn: { ort: 'kids' }, wer: 'ramona', sagt: 'Die haben hier einen Basteltisch. Unlimited Glitzer.' },
    { wenn: { ort: 'kids.junior-club' }, wer: 'micha', sagt: 'Die Konsole da ist keine PS3. Das sieht man am Lüfter.' },
    { wenn: { ort: 'the-stage', ereignis: 'strand-einlass' }, wer: 'hildegard', sagt: 'Wer zu spät kommt, sitzt hinten. Das war schon immer so.' },
  ],
  dinge: {
    'strand-abholzettel': { name: 'Abholzettel', text: 'Kinderclub, Nummer 31: „1 Kind, groß“.', stapel: 1, bild: BILD('zettel') },
    'strand-programmzettel': { name: 'Programmzettel', text: 'Kinderclub und Theater, eine Woche auf einem Blatt.', stapel: 1, bild: BILD('zettel'),
      benutzen: { bleibt: true, wirkung: { sagt: 'Mo Zauberei · Di Musical · Mi Gästeshow · Do Karaoke · Fr Hypnose · Sa Akrobatik · So Feuer. Einlass 19:30, Minidisco 17:15.' } } },
    'strand-viktorbild': { name: 'Viktors Bild', text: 'Wachsmalstift auf Tonpapier: die Börse, von außen. Signiert.', stapel: 3, bild: BILD('bild'), benutzen: { bleibt: true, wirkung: { laune: 2 }, sagt: 'Man erkennt die Börse. Und davor einen Mann, der steht.' } },
    'strand-zylinder': { name: 'Zylinder', text: 'Aus der Requisitenkiste. Macht jeden zum Direktor.', platz: 'kopf', tags: ['schick'], zeichne: { form: 'strohhut', farbe: '#28282F' } },
    'strand-federboa': { name: 'Federboa', text: 'Rosa. Haart. Wirkt.', platz: 'oben', tags: ['schick'], zeichne: { form: 'hemd', farbe: '#F28FB0' } },
    'strand-pendel': { name: 'Pendel', text: 'Ersatzpendel von Doktor Trance. Wer es hat, schaut nicht mehr hin.', stapel: 1, bild: BILD('pendel') },
    'strand-muschelkette': { name: 'Muschelkette', text: 'Selbst gebastelt. Drei Muscheln, ein Knoten zu viel.', stapel: 3, bild: BILD('kette') },
  },
  sammlungen: {
    [HEFT]: { name: 'Programmheft', text: 'Alles, was in der Anlage auf einer Bühne passiert. Einmal dabei gewesen: abgehakt.', bild: BILD('zettel'), eintraege: [
      { id: 'strand-p-minidisco', name: 'Minidisco', text: 'Flügel, Flügel, Schnabel, Drehung.', hinweis: 'Nachmittags vor der Bühne. Mittanzen.' },
      ...Object.entries(SHOW).map(([wt, s]) => ({ id: `strand-p-${s}`, name: SHOW_NAME[wt].split(/[:,]| mit /)[0], text: SHOW_NAME[wt], hinweis: `${{ mo: 'Montags', di: 'Dienstags', mi: 'Mittwochs', do: 'Donnerstags', fr: 'Freitags', sa: 'Samstags', so: 'Sonntags' }[wt]} um acht im Theater. Hinsetzen und zuschauen.` })),
      { id: 'strand-p-kino', name: 'Kinderkino', text: 'Eine Qualle erklärt einem Krebs das Sparen.', hinweis: 'Um zwölf im Junior Club.' }],
      belohnung: [{ ab: 4, text: 'Vier Mal dabei', wirkung: { sats: 600 } }, { ab: 9, text: 'Stammgast: vorn ist immer ein Platz frei', wirkung: { flag: 'strand-stammgast', sats: 1500 } }, { alle: true, text: 'Das ganze Heft', wirkung: { sats: 1500, laune: 10 } }] },
    [AUTO]: { name: 'Autogramme', text: 'Nach der Show sitzen die Künstler an der Theaterbar Gavina.', eintraege: [
      { id: 'strand-a-zauberer', name: 'Magier Fabuloso', hinweis: 'Montags nach der Show.' }, { id: 'strand-a-musical', name: 'Musical-Ensemble', hinweis: 'Dienstags nach der Show.' }, { id: 'strand-a-moderator', name: 'Tino', hinweis: 'Mittwochs und donnerstags nach der Show.' },
      { id: 'strand-a-hypnotiseur', name: 'Doktor Trance', hinweis: 'Freitags nach der Show.' }, { id: 'strand-a-akrobaten', name: 'Trio Salto', hinweis: 'Samstags nach der Show.' }, { id: 'strand-a-feuerspucker', name: 'Ignacio', hinweis: 'Sonntags nach der Show.' }],
      belohnung: [{ alle: true, text: 'Alle sechs', wirkung: { sats: 1200, ruf: { personal: 3 } } }] },
    [URK]: { name: 'Urkunden', text: 'Was man in diesem Urlaub geworden ist.', bild: BILD('urkunde'), eintraege: [{ id: 'strand-u-talent', name: 'Talent des Abends', text: 'Erster Platz bei der Gästeshow.', hinweis: 'Mittwochs: eintragen, auftreten, gewinnen.' }],
      belohnung: [{ ab: 3, text: 'Drei Urkunden', wirkung: { sats: 500 } }, { ab: 7, text: 'Lebenslauf aus einem Urlaub', wirkung: { sats: 1500, gib: { dosenbier: 3 } } }] },
  },
  aktivitaeten: {
    'strand-zuschauen': { form: 'dauer', name: 'Show ansehen', text: 'Sitzen, schauen, klatschen. Wer nah an der Bühne sitzt, hat mehr davon und mehr zu befürchten.', ort: 'the-stage', platz: 'sitz', min: 25, sek: 9,
      wenn: { ereignis: 'strand-show', wetter: 'schoen' }, sperre: 'Gerade läuft keine Show.', wirkt: { laune: 36, erholung: 24 }, ende: [...stempel, { wirkung: { zaehle: 'strand-show', tagebuch: 'Im Theater die Show gesehen.' } }], abbruch: { laune: -2 } },
    'strand-zuschauen-lobby': { form: 'dauer', name: 'Regenprogramm ansehen', text: 'Die Show in der Lobby. Kleiner, lauter, trockener.', ort: 'lobby-palace', platz: 'sitz', min: 20, sek: 8,
      wenn: { ereignis: 'strand-show', nicht: { wetter: 'schoen' } }, sperre: 'Gerade läuft keine Show.', wirkt: { laune: 24, erholung: 18 }, ende: [...stempel, { wirkung: { zaehle: 'strand-show', tagebuch: 'Die Show in der Lobby gesehen. Draußen regnete es.' } }] },
    'strand-warten': { form: 'dauer', name: 'Platz halten', text: 'Sitzen und warten, bis es losgeht.', ort: 'the-stage', platz: 'sitz', min: 15, sek: 6, wirkt: { erholung: 16 }, ende: { laune: 2 } },
    'strand-baellebad': { form: 'dauer', name: 'Bällebad', text: 'Tausend bunte Bälle. Darunter liegt, was Kinder und Eltern verloren haben.', ort: 'kids.baby-club', haltung: 'sitzt', min: 20, sek: 6, wirkt: { erholung: 30, laune: 20 },
      ende: { zufall: [{ p: 0.3, wirkung: [{ wenn: { nicht: { hat: 'zimmerkarte' } }, wirkung: { gib: { zimmerkarte: 1 }, sagt: 'Zwischen den Bällen: eine Zimmerkarte. Passt, wie alle hier, auf jede dritte Tür. Auch auf deine.' } }, { wenn: { hat: 'zimmerkarte' }, wirkung: { gib: { 'strand-muschel': 1 } } }] },
        { p: 0.3, wirkung: { gib: { dosenbier: 1 }, sagt: 'Unter den Bällen: ein Dosenbier. Kalt ist es nicht.' } }] } },
    'strand-gitterbett': { form: 'dauer', name: 'Mittagsschlaf im Gitterbett', ort: 'kids.baby-club', haltung: 'liegt', min: 45, sek: 7, wenn: { zustand: 'strand-kinderfrei' }, sperre: 'Nur, wenn gerade keiner schaut.', wirkt: { erholung: 50 }, ende: { tagebuch: 'Im Gitterbett geschlafen. Die Knie schauten oben heraus.', effekt: { art: 'steigt', was: 'z', gruppe: true } } },
    'strand-kino': { form: 'dauer', name: 'Kinderkino', text: 'Zeichentrick. Eine Qualle erklärt einem Krebs das Sparen.', ort: 'kids.junior-club', platz: 'sitz', min: 30, sek: 8, wenn: { zeit: ['12:00', '13:00'] }, sperre: 'Kino ist von zwölf bis eins.', wirkt: { erholung: 30, laune: 10 },
      ende: { sammle: { [HEFT]: 'strand-p-kino' }, tagebuch: 'Im Kinderkino gewesen. Der Krebs hat nichts gelernt.' } },
  },
  ereignisse: [
    { id: 'strand-minidisco', name: 'Minidisco', um: '17:15', dauer: 45, text: 'Minidisco! Vor der Bühne im Theater wird getanzt. Bei Regen im Kinderclub.', wirkung: [...buehne([{ art: 'steigt', was: 'note', n: 8, ms: 4000 }], { ton: 'bells' }),
      { wenn: { flag: 'strand-viktor-da' }, wirkung: { sagt: 'Minidisco. In der dritten Reihe, zwischen den Fünfjährigen: Viktor. Er steht.', laune: 6 } }],
      darin: [{ id: 'strand-polonaise', name: 'Polonaise', n: 1, dauer: 4, wirkung: [...buehne([{ art: 'jubelt', r: 10 }, { art: 'ruft', text: 'Polonaise!' }]),
        { wenn: { ort: 'the-stage', wetter: 'schoen' }, wirkung: { laune: 5, zaehle: 'strand-polonaise', sagt: 'Polonaise! Der Flamingo führt, eine kleine klebrige Hand greift nach deiner.', tagebuch: 'In die Polonaise geraten. Es gab kein Entkommen.' } }] }] },
    { id: 'strand-einlass', name: 'Einlass im Theater', um: '19:30', dauer: 30, text: 'Einlass im Theater. Wer vorn sitzen will, geht jetzt.' },
    { id: 'strand-show', dach: true, name: 'Show im Theater', um: '20:00', dauer: 75, text: 'Im Theater The Stage beginnt die Show. Bei Regen in der Lobby.', wirkung: buehne([{ art: 'steigt', was: 'stern', n: 6 }], { ton: 'levelup' }) },
    { id: 'strand-show-zauber', name: SHOW_NAME.mo, tage: ['mo'], um: '20:00', dauer: 75, text: 'Heute im Theater: Zaubershow mit Magier Fabuloso.', darin: [
      { id: 'strand-zauber-trick', name: 'Trick', n: [3, 4], wirkung: buehne([{ art: 'steigt', was: 'stern', n: 8 }, { art: 'ruft', text: 'Tadaa!' }], { ton: 'special' }) },
      { id: 'strand-zauber-freiwillig', name: 'Freiwilliger gesucht', n: 1, dauer: 6, wirkung: holen(vorn(5), 'Der Magier zeigt auf dich. Die Reihe hinter dir schiebt.', 'Auf die Bühne geholt. Der Magier brauchte einen Freiwilligen.') }] },
    { id: 'strand-show-musical', name: SHOW_NAME.di, tage: ['di'], um: '20:00', dauer: 75, text: 'Heute im Theater: Musicalnacht. Zwölf Musicals in vierzig Minuten.', darin: [
      { id: 'strand-musical-ton', name: 'Der hohe Ton', n: [2, 3], wirkung: buehne([{ art: 'steigt', was: 'note', n: 9 }], { ton: [{ f: 880, f2: 1320, type: 'sine', t: 0.5 }] }) },
      { id: 'strand-musical-mitsingen', name: 'Alle mitsingen', n: 1, dauer: 5, wirkung: [...buehne([{ art: 'jubelt', r: 14 }, { art: 'ruft', text: 'Und alle!' }]), { wenn: IM_THEATER, wirkung: { laune: 6, zustand: { 'strand-ohrwurm': 90 }, sagt: 'Alle singen mit. Du auch. Den Text kennt keiner, die Melodie jeder.' } }] }] },
    { id: 'strand-show-gaeste', name: SHOW_NAME.mi, tage: ['mi'], um: '20:00', dauer: 75, text: 'Heute im Theater: Gästeshow. Die Liste liegt beim Einlass am Bühnenrand.', darin: [
      { id: 'strand-gaeste-nummer', name: 'Nächste Nummer', n: [3, 4], wirkung: buehne([{ art: 'jubelt', r: 12 }, { art: 'ruft', text: 'Applaus!' }]) },
      { id: 'strand-gaeste-dran', name: 'Nummer sieben', n: 1, dauer: 6, wirkung: holen({ nicht: { einmal: 'strand-angemeldet' } }, 'Nummer sieben! Das bist du. Tino winkt dich hoch.', 'Bei der Gästeshow aufgetreten.') }] },
    { id: 'strand-show-karaoke', name: SHOW_NAME.do, tage: ['do'], um: '20:00', dauer: 75, text: 'Heute im Theater: Karaoke. Die Liste liegt beim Einlass am Bühnenrand.', darin: [
      { id: 'strand-karaoke-refrain', name: 'Refrain', n: [3, 4], wirkung: buehne([{ art: 'steigt', was: 'note', n: 8 }, { art: 'jubelt', r: 12 }]) },
      { id: 'strand-karaoke-dran', name: 'Dein Lied', n: 1, dauer: 6, wirkung: holen({ nicht: { einmal: 'strand-angemeldet' } }, 'Dein Name steht auf der Leinwand. Falsch geschrieben, aber gemeint bist du.', 'Beim Karaoke gesungen.') }] },
    { id: 'strand-show-hypnose', name: SHOW_NAME.fr, tage: ['fr'], um: '20:00', dauer: 75, text: 'Heute im Theater: Hypnose mit Doktor Trance. Wer vorn sitzt, schläft zuerst.', darin: [
      { id: 'strand-hypnose-huhn', name: 'Ein Huhn', n: [2, 3], wirkung: buehne([{ art: 'ruft', text: 'Gack!' }, { art: 'jubelt', r: 12 }]) },
      { id: 'strand-hypnose-freiwillig', name: 'Freiwilliger gesucht', n: 1, dauer: 6, wirkung: holen(vorn(5), 'Doktor Trance schaut dich an. Du stehst schon, bevor du es willst.', 'Auf die Bühne geholt. Vom Hypnotiseur.') }] },
    { id: 'strand-show-akrobatik', name: SHOW_NAME.sa, tage: ['sa'], um: '20:00', dauer: 75, text: 'Heute im Theater: Akrobatik mit dem Trio Salto.', darin: [
      { id: 'strand-akro-salto', name: 'Salto', n: [3, 4], wirkung: buehne([{ art: 'jubelt', r: 14 }, { art: 'ruft', text: 'Hepp!' }], { ton: 'throw' }) },
      { id: 'strand-akro-wurf', name: 'Ball ins Publikum', n: 1, dauer: 3, wirkung: [...buehne([{ art: 'fliegt', was: 'ball', farbe: '#E0634C', n: 5, r: 6, pfuetze: false }]),
        { wenn: [IM_THEATER, vorn(6)], wirkung: { zufall: [{ p: 0.6, wirkung: { gib: { 'strand-ball': 1 }, laune: 6, sagt: 'Ein Ball fliegt in die Reihen. Du fängst ihn. Zurückgeben will ihn keiner.' } }, { p: 0.4, wirkung: { laune: -3, sagt: 'Ein Ball fliegt in die Reihen. Du fängst ihn mit der Stirn.' } }] } }] }] },
    { id: 'strand-show-feuer', name: SHOW_NAME.so, tage: ['so'], um: '20:00', dauer: 75, text: 'Heute im Theater: Feuershow mit Ignacio. Die ersten Reihen auf eigene Gefahr.', darin: [
      { id: 'strand-feuer-stoss', name: 'Feuerstoß', n: [3, 4], wirkung: buehne([{ art: 'steigt', was: 'rauch', n: 8 }, { art: 'blitzt', farbe: '#F2994A', ms: 500 }], { ton: 'gas' }) },
      { id: 'strand-feuer-finale', name: 'Finale', n: 1, dauer: 3, wirkung: [...buehne([{ art: 'bebt', ms: 700 }, { art: 'blitzt', farbe: '#F2994A', ms: 900 }, { art: 'steigt', was: 'rauch', n: 12 }], { ton: 'knall' }),
        { wenn: [IM_THEATER, vorn(6)], wirkung: { zustand: { 'strand-russ': 120 }, laune: 4, sagt: 'Das Finale. Eine Wolke rollt über die ersten Reihen. Du siehst aus wie ein Schornsteinfeger im Urlaub.', tagebuch: 'Bei der Feuershow zu weit vorn gesessen.' } }] }] },
  ],
  ansagen: [
    { phase: 'nachmittag', text: 'Um Viertel nach fünf ist Minidisco. Der Flamingo wärmt sich schon auf.' },
    { phase: 'abendessen', text: jeTag(Object.fromEntries(Object.entries(SHOW_NAME).map(([wt, n]) => [wt, `Heute Abend im Theater: ${n}. Einlass ab halb acht.`]))) },
  ],
  wachen: [{ id: 'strand-saalverweis', tags: ['strand-ordner'], orte: ['the-stage'], wenn: { heute: { 'strand-zwischenruf': 3 }, einmal: 'strand-saalverweis' }, r: 12, frist: 1, ruft: 'Das war der dritte. Mitkommen.',
    folge: { wirkung: { einmal: 'strand-saalverweis', ruf: { personal: -2 }, laune: -4, versetze: 'gavina', tagebuch: 'Wegen Zwischenrufen aus dem Theater geführt worden.' }, sagt: 'Der Ordner bringt dich zur Bar. Dort darf man rufen.' } }],
};
