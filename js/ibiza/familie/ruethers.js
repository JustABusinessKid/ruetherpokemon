// Ibiza-Welt, Paket „familie“, Punkt 1: Die fünf Rüthers wohnen in der Anlage. Jeder hat einen eigenen Tag für jedes Wetter und jeden
// Wochentag, zu jedem Ort und jeder Phase einen eigenen Spruch, ein Gedächtnis, Aufträge und Reaktionen auf die Reisegruppe.
import { rnd, hashStr, wirke, satsJeEuro } from '../kern.js';
import { plan, figur, SCHOEN, REGEN, FLUT, NACHFLUT, NASS, an, merkTag, war, TSCHUESS } from './hilfe.js';

const HI = 'familie-hildegard', CH = 'familie-christian', MI = 'familie-micha', RA = 'familie-ramona', VI = 'familie-viktor';
const RAT = { ereignis: 'familie-familienrat' }, ALARM = { ereignis: 'weltlauf-feueralarm' }, DUNKEL = { ereignis: 'weltlauf-stromausfall' };
const TROCKEN = { nicht: FLUT };
const VERMITTELN = who => ({ flag: 'familie-vermittler', nicht: { merk: { moshe: 1 } }, ...who });

// ---------- Hildegard: um Viertel vor sechs vorn in der Schlange, hamstert, zählt die Familie durch ----------
const H_SCHLANGE = ['steht vorn in der Schlange', 'steht mit Schirm vorn in der Schlange', 'steht fürs Abendessen an'];
const hildegardWahl = [
  { text: 'Soll ich dir den Platz halten?', wenn: { tut: H_SCHLANGE, einmal: 'familie-platzhalten' }, sagt: 'Zwanzig Minuten. Du rührst dich nicht. Und lässt keinen Engländer vor.', tun: { aktivitaet: 'familie-platzhalten' } },
  { text: 'Brötchen abgeben', wenn: { hat: 'liegen-broetchen' }, kostet: { 'liegen-broetchen': 1 }, sagt: ['In die Handtasche. Schnell. Guck nicht so.', 'Noch warm. Du bist ein guter Junge.', 'Das reicht bis zum Abendessen. Fast.'],
    wirkung: { merke: { broetchen: '+1' }, ruf: { familie: 2 }, laune: 2 } },
  { text: 'Deine Lesebrille. Lag draußen.', wenn: { hat: 'familie-lesebrille' }, kostet: { 'familie-lesebrille': 1 }, sagt: 'Meine Brille! Jetzt sehe ich wieder, wer sich vordrängelt. Hier, nimm. Selbst geschmiert.',
    wirkung: { ruf: { familie: 3 }, gib: { 'familie-stulle': 1 }, flagWeg: 'familie-brille-suche', sammle: { 'familie-album': 'familie-a-brille' }, tagebuch: 'Hildegards Lesebrille gefunden und zurückgebracht.' } },
  { text: 'Was hab ich diese Woche für die Familie getan?', wenn: { tut: 'hält Familienrat', einmal: 'familie-rat' }, sagt: k => ((k.s.ruf.familie || 0) >= 20 ? 'Viel. Mehr als Christian in zehn Jahren. Das ist aus der Familienkasse.' : (k.s.ruf.familie || 0) >= 10 ? 'Einiges. Ich hab es mir aufgeschrieben. Hier.' : (k.s.ruf.familie || 0) >= 3 ? 'Ein bisschen. Für ein bisschen gibt es ein bisschen.' : 'Nichts. Aber du bist gekommen. Das zählt halb.'),
    wirkung: [{ wirkung: { einmal: 'familie-rat', sammle: { 'familie-album': 'familie-a-rat' }, tagebuch: 'Beim Familienrat gewesen. Hildegard führt Buch.', dauert: 15 } }, { wenn: { ruf: { familie: 20 } }, wirkung: { sats: 1500 } }, { wenn: { ruf: { familie: [10, 19.99] } }, wirkung: { sats: 700 } }, { wenn: { ruf: { familie: [3, 9.99] } }, wirkung: { sats: 200 } }] },
  { text: 'Ich hab schon gegessen.', chance: { basis: 0.35, wert: { satt: 0.006 }, zustand: { hungrig: -0.3, pappsatt: 0.3, betrunken: -0.15 }, ruf: { familie: 0.01 } },
    gut: { sagt: 'Gut. Dann iss noch was.', wirkung: { laune: 3, ruf: { familie: 1 } } }, schlecht: { weiter: 'predigt' } },
  { text: 'Hast du was für mich zu tun?', weiter: 'auftrag' },
  TSCHUESS,
];
const hildegard = figur({
  id: HI, name: 'Hildegard', gesicht: 'hildegard', tags: ['familie'], look: { hemd: '#B03B6B', hose: '#3b3b46', kurz: false },
  tag: plan([
    ['05:30', [{ ort: 'lobby-palace.rueckwand', wenn: FLUT, tut: 'wartet in der Lobby vor der Tür zum La Sal', spruch: ['Draußen steht das Wasser. Also stehe ich hier. Vorn ist vorn.', 'Die Tür geht um sieben auf. Ich war um halb sechs da. Wie immer.'] },
      { schlange: 'gastro-la-sal', ort: 'la-sal-terrasse', wenn: REGEN, als: { hand: 'schirm' }, tut: 'steht mit Schirm vorn in der Schlange', spruch: ['Regen ist kein Grund, das Frühstück zu verpassen. Regen ist ein Grund, früher zu kommen.', 'Die anderen schlafen. Selber schuld.'] },
      { schlange: 'gastro-la-sal', ort: 'la-sal-terrasse', tut: 'steht vorn in der Schlange', spruch: ['Um Viertel vor sechs stehen hier nur die, die es ernst meinen.', 'Vorn ist vorn. Das war auf der Schanze so, das ist hier so.', 'Wer um sieben kommt, kriegt das Rührei von halb sieben.'] }]],
    ['07:00', { ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'frühstückt und zählt die Familie durch', spruch: ['Christian fehlt. Micha fehlt. Ramona fehlt. Viktor rieche ich, also ist er da.', 'Ich habe einen Tisch für sechs. Wir sind eins. Das ist nicht mein Fehler.', 'Nimm dir. Ist bezahlt. Und steck was ein.'] }],
    ['09:00', [{ ort: 'la-sal-terrasse', platz: 'sitz', wenn: SCHOEN, tut: 'trinkt den zweiten Kaffee auf der Terrasse', spruch: ['Der zweite Kaffee ist der wichtige. Beim ersten gucke ich nur, wer fehlt.', 'Von hier sehe ich die Poolbar. Und wer um neun schon dort steht.'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'sitzt in der Lobby und führt Aufsicht', spruch: ['Bei dem Wetter bleibt die Familie drin. Ich hab es angeordnet. Es weiß nur noch keiner.', 'Von hier sehe ich beide Türen. Mir entgeht keiner.'] }]],
    ['10:30', [{ ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: SCHOEN, legt: { form: 'handtuch', farbe: '#F28FB0', bis: '18:00', name: 'Hildegards Handtuch',
        nimm: { knopf: 'Einstecken', sagt: 'Rosa, mit eingesticktem H. Das merkt sie.', wirkung: { gib: { handtuch: 1 }, merke: { tuch: '+1' }, ruf: { familie: -4 }, tagebuch: 'Hildegards Handtuch eingesteckt. Das gibt Ärger.' } } },
      tut: 'liegt in der ersten Reihe', spruch: ['Erste Reihe. Seit halb elf. Das Handtuch liegt bis sechs, auch wenn ich esse.', 'Die Engländer waren um sechs hier. Ich war um Viertel vor sechs beim Frühstück. Man muss Prioritäten setzen.'] },
      { ort: 'lobby-palace.salinas', platz: 'sitz', wenn: REGEN, als: { hand: 'zeitung' }, tut: 'sitzt den Regen im Salinas aus', spruch: ['Das zieht vorbei. Das hab ich am Dienstag auch gesagt, und am Donnerstag war es vorbei.', 'Im Regen bleibt meine Liege wenigstens frei.'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', wenn: FLUT, als: { hand: 'koffer' }, tut: 'bewacht die Koffer der Familie', spruch: ['Die Koffer stehen oben. Christian wollte sie aufs Dach laden. Ich hab nein gesagt.', 'Wenn das Wasser kommt, gehen erst die Koffer hoch. Dann Micha.'] },
      { ort: 'pool-palace', wenn: NACHFLUT, tut: 'sucht ihre Liege im Pool', spruch: ['Meine Liege treibt im Becken. Erste Reihe ist das nicht mehr.', 'Das Handtuch hab ich gerettet. Die Liege holt Micha. Er weiß es nur noch nicht.'] }]],
    ['13:00', [{ ort: 'portofino.pergola', platz: 'sitz', wenn: SCHOEN, als: { hand: 'teller' }, tut: 'isst zu Mittag mit Meerblick', spruch: ['Mittags am Meer. Das Handtuch hält solange die Liege.', 'Der Fisch ist von heute. Ich hab gefragt. Zweimal.'] },
      { ort: 'lobby-palace.piacere', platz: 'theke', wenn: NASS, tut: 'isst Kuchen, weil das Mittagessen nass ist', spruch: ['Bei dem Wetter gibt es Kuchen. Kuchen wird nicht nass.', 'Drei Stück. Eins für jetzt, zwei für die Handtasche.'] }]],
    ['15:00', [{ ort: 'pool-palace', platz: 'liege', reihe: 1, wenn: SCHOEN, tut: 'hält Siesta mit einem Auge', spruch: ['Ich schlafe nicht. Ich ruhe die Augen aus. Und ich sehe alles.', 'Siesta. Wer jetzt Krach macht, ist Engländer oder Micha.'] },
      { ort: 'lobby-palace.lounge', platz: 'sitz', wenn: NASS, tut: 'hält Siesta im Sessel', spruch: ['Im Sessel schläft es sich besser als auf der Liege. Sag das keinem.', 'Weck mich um fünf. Nicht vorher. Außer es gibt Kuchen.'] }]],
    ['17:00', [{ ort: 'garten-palace', platz: 'sitz', wenn: SCHOEN, tut: 'dreht ihre Runde durch den Garten', spruch: ['Der Gärtner gießt mittags. Mittags! Ich hab es ihm gesagt.', 'Einmal am Tag durch den Garten. Sonst rostet man. Und man sieht, wer wo sitzt.'] },
      { ort: 'shop.mode', platz: 'regal', was: 'postkarten', tut: 'schreibt Postkarten an die Schanze', spruch: ['Liebe Schanze, das Wetter ist nass, das Essen reichlich. Mehr passt nicht drauf.', 'Zwölf Karten. Alle mit demselben Text. Das ist gerecht.'] }]],
    ['18:15', [{ ort: 'lobby-palace.rueckwand', wenn: FLUT, tut: 'wartet in der Lobby aufs Abendessen', spruch: ['Abendessen ist um halb sieben. Hochwasser hin oder her.', 'Ich stehe vorn. Auch drinnen.'] },
      { schlange: 'gastro-la-sal', ort: 'la-sal-terrasse', tut: 'steht fürs Abendessen an', spruch: ['Abends ist die Schlange kürzer. Trotzdem steht man vorn.', 'Zieh dir was Langes an. Abends gucken die.'] }]],
    ['18:30', { ort: 'la-sal', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst zu Abend und packt ein', spruch: ['Was heute nicht gegessen wird, ist morgen Frühstück. Aufs Zimmer damit.', 'Die Kellner zählen die Brötchen nicht. Ich schon.'] }],
    ['20:00', [{ ort: 'the-stage', platz: 'sitz', reihe: 1, wenn: SCHOEN, tut: 'sitzt in der Show ganz vorn', spruch: ['Erste Reihe. Ich hab mittags ein Kissen hingelegt.', 'Die singen nicht schön. Aber laut. Das ist auch was.'] },
      { ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'sieht sich das Ersatzprogramm an', spruch: ['Die Show fällt ins Wasser. Jetzt spielt hier einer Klavier. Geht auch.', 'Früher hätte man bei Regen einfach lauter gesungen.'] }]],
    ['21:30', { ort: 'lobby-palace.rezeption', platz: 'theke', tut: 'gibt an der Rezeption die Beschwerden des Tages ab', spruch: ['Punkt eins: der Gärtner. Punkt zwei: die Engländer. Punkt drei: die Engländer.', 'Ich beschwere mich jeden Abend. Dann wissen sie, dass ich noch da bin.'] }],
    ['22:00', { weg: true }],
  ], [
    { ab: '17:00', bis: '18:15', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', wenn: RAT, tut: 'hält Familienrat', spruch: ['Familienrat. Wer fehlt, wird trotzdem besprochen.', 'Punkt eins: Christian trinkt. Punkt zwei: Micha telefoniert. Punkt drei: Viktor.'] },
    { ab: '10:30', bis: '13:00', ort: 'pool-palace', im: 'wasser', als: { bewegt: 'winkt' }, wenn: { ereignis: 'gaeste-wassergymnastik' }, tut: 'macht Wassergymnastik', spruch: ['Arme hoch, sagt die junge Frau. Ich hab die Arme hoch. Seit 1962.', 'Komm rein. Das Wasser ist warm. Das liegt an den Engländern.'] },
    { ab: '07:00', bis: '21:30', ort: 'lobby-palace.eingang', wenn: ALARM, tut: 'zählt beim Feueralarm die Familie durch', spruch: ['Eins, zwei … Christian fehlt. Der sitzt im Xtra Time und zahlt nicht aus.', 'Durchzählen! Wer nicht hier ist, kriegt kein Abendessen.'] },
    { ab: '10:30', bis: '20:00', ort: 'strand-palace', wenn: { ereignis: 'weltlauf-hochzeit' }, tut: 'sieht sich die Hochzeit an', spruch: ['Die Braut ist barfuß. Im Sand. Zu meiner Zeit hatte man Schuhe und einen Saal.', 'Ich kenne die nicht. Aber ich weine trotzdem. Das gehört sich so.'] },
  ]),
  vorweg: [
    { wenn: { merk: { tuch: 1 } }, einmal: 'tag', sagt: 'Mein Handtuch war weg. Rosa, mit einem H drauf. Du weißt nicht zufällig etwas?', wahl: [
      { text: 'Doch. Hier ist es.', wenn: { hat: 'handtuch' }, kostet: { handtuch: 1 }, sagt: 'Aha. Geliehen also. Dann ist ja gut. Frag das nächste Mal.', wirkung: { merke: { tuch: 0 }, ruf: { familie: 2 } } },
      { text: 'Keine Ahnung.', chance: { basis: 0.45, ruf: { familie: 0.02 }, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Hm. Dann waren es die Engländer. Ich hab es gewusst.', wirkung: { merke: { tuch: 0 }, ruf: { englaender: -1 } } },
        schlecht: { sagt: 'Du wirst rot. Genau wie Christian, wenn er vom Kurs redet.', wirkung: { merke: { tuch: 0 }, ruf: { familie: -3 }, laune: -4 } } }] },
    { wenn: { nicht: { einmal: 'familie-viktor-sauber' } }, einmal: 'tag', sagt: 'Was hast du mit Viktor gemacht? Er riecht nach nichts. Das gab es seit seiner Einschulung nicht. Hier.', wirkung: { gib: { 'familie-stulle': 1 }, ruf: { familie: 2 }, sats: 300 } },
    { wenn: { merk: { bote: 1 } }, sagt: 'Und? Hat Christian gegessen?', wahl: [
      { text: 'Ja. Alles.', chance: { basis: 0.5, ruf: { familie: 0.02 }, zustand: { betrunken: -0.3 } }, gut: { sagt: 'Gut. Dann kriegt er morgen wieder was.', wirkung: { merke: { bote: 0 }, ruf: { familie: 2 }, laune: 3 } },
        schlecht: { sagt: 'Du lügst. Er hat es gegen Bier getauscht. Ich kenne meinen Sohn.', wirkung: { merke: { bote: 0 }, ruf: { familie: -1 } } } },
      { text: 'Er hat es gegen Bier getauscht.', sagt: 'Wenigstens bist du ehrlich. Das hast du nicht von ihm.', wirkung: { merke: { bote: 0 }, ruf: { familie: 3 } } }] },
    { wenn: [war(HI, 'platz', 1), { tut: H_SCHLANGE }], einmal: 'tag', sagt: 'Gestern hast du mir den Platz gehalten. So was merke ich mir. Hier, für nach dem Frühstück.', wirkung: { gib: { 'familie-stulle': 1 }, ruf: { familie: 1 } }, wahl: hildegardWahl },
    { wenn: { merk: { broetchen: 5 } }, einmal: 'immer', sagt: 'Fünf Brötchen hast du mir gebracht. Fünf. Christian hat in vierzig Jahren keins gebracht. Das ist aus der Handtasche.', wirkung: { sats: 500, ruf: { familie: 3 } } },
    { wenn: { merk: { 'familie-micha.moshe': 1 } }, einmal: 'immer', sagt: 'Micha hat eine Wohnung gekauft. Ohne Fenster. Von einem Mann in der Lobby. Und du hast ihn hingeschickt, sagt er.', wirkung: { ruf: { familie: -3 } } },
    { wenn: { flag: 'familie-kraemer-treffen' }, einmal: 'immer', sagt: 'Ihr wart bei Krämers? Am Tisch? Uns haben die seit Jahren nicht eingeladen. Erzähl. Alles. Was gab es, und wer hat bezahlt?', wirkung: { ruf: { familie: 4 }, laune: 4, dauert: 10 } },
    { id: 'predigt', nur: true, sagt: 'Du hast nichts gegessen. Das sehe ich an den Ohren. Hier. Und aufessen.', wirkung: { gib: { 'familie-stulle': 1 }, laune: -2 }, wahl: [{ text: 'Ja, Hildegard.' }] },
    { id: 'auftrag', nur: true, sagt: 'Zu tun gibt es immer was. Die anderen tun ja nichts.', wahl: [
      { text: 'Die Lesebrille suchen', wenn: { nicht: { flag: 'familie-brille-suche' }, einmal: 'familie-brille' }, sagt: 'Meine Lesebrille ist weg. Irgendwo zwischen Terrasse und Pool. Goldener Rand. Wer sie aufsetzt, kriegt Ärger.', wirkung: { flag: 'familie-brille-suche', einmal: 'familie-brille' } },
      { text: 'Christian was zu essen bringen', wenn: { einmal: 'familie-essen-bringen' }, sagt: 'Der isst nichts, der trinkt nur. Bring ihm das ins Xtra Time. Und lass dich nicht von den Kellnern erwischen, Essen darf nicht raus.', tun: { aktivitaet: 'familie-essen-bringen' } },
      { text: 'Doch nicht.', sagt: 'Dann setz dich gerade hin. Das ist auch eine Aufgabe.' }] },
  ],
  wahl: hildegardWahl,
  sonst: ['Junge, hast du was gegessen?', 'Setz dich gerade hin.'],
  nah: [
    { wenn: { traegt: 'familie-lesebrille' }, r: 4, einmal: 'besuch', sagt: 'Das ist MEINE Brille! Runter damit.', wirkung: { nimm: { 'familie-lesebrille': 1 }, flagWeg: 'familie-brille-suche', ruf: { familie: -2 }, laune: -3 } },
    { wenn: { hat: 'liegen-broetchen' }, r: 4, sagt: 'Sind das Brötchen? Zeig mal. Leise.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Jetzt ist aber gut. Du trinkst ein Wasser.', wirkung: { ruf: { familie: -1 } } },
    { wenn: { zustand: 'hungrig' }, r: 5, kommt: true, sagt: 'Junge, du musst was essen! Komm her.', wirkung: { gib: { 'familie-stulle': 1 } } },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Hab ich nicht gesagt: eincremen!' },
    { wenn: { traegt: { tag: 'sonnenschutz' } }, sagt: 'Der Hut steht dir. Endlich.', wirkung: { laune: 2 } },
    { wenn: { traegt: 'gastro-teller' }, sagt: 'Nimm ruhig noch. Ist bezahlt.' },
    { wenn: { team: ['christian', 'micha'] }, r: 4, sagt: 'Christian! Micha! Kommt mal her!', wirkung: { laune: 1 } },
    { wenn: { ereignis: 'gaeste-bingo' }, sagt: 'Bingo! Nimm drei Karten. Ich hab sechs.' },
    { wenn: { ereignis: 'strand-show' }, sagt: 'Pst. Die singen gleich wieder falsch.' },
    { wenn: { zeit: ['21:00', '00:30'] }, sagt: 'Um die Zeit liegt man im Bett.' },
    { r: 3, sagt: ['Junge!', 'Da bist du ja.', 'Hast du was gegessen?'], einmal: 'besuch' },
  ],
  plausch: [
    { wenn: { tut: H_SCHLANGE }, zeilen: ['Ich stehe hier seit halb sechs.', 'Sorry?', 'Halb. Sechs.'] },
    { wenn: { bei: 'lobby-palace.sitzgruppe' }, zeilen: ['Christian, leg das Handy weg.', 'Der Kurs, Mutter.', 'Der Kurs kann warten. Ich nicht.'] },
    { wenn: { bei: 'pool-palace' }, zeilen: ['Ist die Liege neben mir frei?', 'Da liegt meine Handtasche.', 'Ach so.'] },
    ['Haben Sie gut gegessen?', 'Yes, yes.', 'Das sagen die immer.'],
  ],
});

// ---------- Christian: ab mittags im Xtra Time, plus 70 Prozent, rechnet alles in Sats um ----------
const bierKurs = k => 60 + Math.floor(rnd(k.l.tag, 4711) * 21) * 10; // Dosenbier-Kurs des Urlaubstags in Sats (60 bis 260)
const C_XTRA = ['sitzt seit zwölf an der Theke', 'hält Siesta vor der Leinwand', 'spielt Billard um Sats', 'isst im Xtra Time zu Abend', 'hält den Platz vor dem Bildschirm', 'guckt Fußball', 'jubelt über ein Tor', 'trinkt nur noch Bier'];
const auszahlung = (n, gut, schlecht, basis) => ({ text: 'Auszahlen', wenn: { flag: { 'familie-anlage': { ist: n } } }, chance: { basis, ruf: { familie: 0.005 } },
  gut: { sagt: 'Plus 70 Prozent. Wie immer. Ich hab es dir gesagt.', wirkung: { sats: gut, flagWeg: ['familie-anlage', 'familie-rendite'], ruf: { familie: 1 }, sammle: { 'familie-album': 'familie-a-rendite' }, tagebuch: `Christians Anlage ausgezahlt: ${gut} Sats.` } },
  schlecht: { sagt: 'Der Markt war nervös. Ich nicht. Der Rest ist Gebühr.', wirkung: { sats: schlecht, flagWeg: ['familie-anlage', 'familie-rendite'], laune: -4, tagebuch: `Christians Anlage ausgezahlt: ${schlecht} Sats. Der Markt war nervös.` } } });
const christianWahl = [
  { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: ['Dosenbier ist auch eine Anlageklasse. Du verstehst was vom Geschäft.', 'Lauwarm. Wie die Zinsen. Danke.', 'Das trage ich als Einlage ein.'], wirkung: { merke: { bier: '+1' }, ruf: { familie: 1 }, effekt: { art: 'steigt', was: 'herz' } } },
  { text: k => `Dosenbier verkaufen (Kurs heute: ${bierKurs(k)} Sats)`, wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: k => (bierKurs(k) >= 180 ? 'Zu dem Kurs kaufe ich. Morgen ist es mehr wert. Oder leer.' : 'Der Kurs ist im Keller. Ich nehme es trotzdem. Aus Mitleid.'), wirkung: k => wirke({ sats: bierKurs(k), zaehle: 'familie-bierhandel' }, k) },
  { text: '500 Sats anlegen', wenn: { nicht: { flag: 'familie-anlage' } }, kostet: { sats: 500 }, pleite: 'Dafür reichen deine Sats nicht.', zeige: 'immer', sperre: 'Liegt schon bei ihm. Es arbeitet.', sagt: 'Angelegt. Morgen früh sind es plus 70 Prozent. Wie immer. Frag nicht, worin.', wirkung: { flag: { 'familie-anlage': 1 }, tagebuch: '500 Sats bei Christian angelegt. Er sagt: plus 70 Prozent.' } },
  { text: 'Soll ich dir den Platz vor dem Bildschirm halten?', wenn: { tut: C_XTRA, ort: 'xtra-time', zeit: ['17:00', '20:00'], einmal: 'familie-platz-xtra' }, sagt: 'Mitte, dritte Reihe, freie Sicht. Wer sich da hinsetzt, zahlt Standgebühr. Ich hole Bier.', tun: { aktivitaet: 'familie-platz-xtra' } },
  { text: 'Was hältst du von Ferienwohnrechten?', wenn: { eins: [{ hat: 'familie-wohnrecht' }, { hat: 'familie-prospekt' }, { flag: 'familie-vermittler' }], nicht: { hat: 'familie-rechnung' } }, sagt: 'Ich war Vice President. Ich erkenne ein Schneeballsystem am Prospekt. Hier, ich rechne es dir auf den Bierdeckel. Zeig ihm das.', wirkung: { gib: { 'familie-rechnung': 1 }, merke: { moshe: 1 }, dauert: 5 } },
  TSCHUESS,
];
const christian = figur({
  id: CH, name: 'Christian', gesicht: 'christian', tags: ['familie'], look: { hemd: '#3F8EF5', hose: '#F0D48A' },
  tag: plan([
    ['05:30', { weg: true }],
    ['08:30', { ort: 'la-sal', platz: 'sitz', als: { hand: 'handy' }, tut: 'frühstückt Kaffee und Kurse', spruch: ['Kaffee schwarz. Der Kurs grün. Mehr brauche ich morgens nicht.', 'Mutter steht seit halb sechs an. Ich komme, wenn es sich rechnet.'] }],
    ['09:30', { ort: 'lobby-palace.eingang', platz: 'geraet', was: 'geldautomat', als: { hand: 'handy' }, tut: 'prüft am Geldautomaten den Kurs', spruch: [k => `Der Automat gibt Euro. Ein Euro sind heute ${satsJeEuro(k)} Sats. Wer hier abhebt, verliert.`, 'Ich hebe nichts ab. Ich gucke nur, ob er noch da ist.'] }],
    ['10:30', [{ ort: 'nassau.bar', platz: 'theke', wenn: an('fr'), als: { hand: 'glas' }, tut: 'rechnet im Nassau die Preise um', spruch: [k => `Vierzehn Euro für einen Drink. Das sind ${14 * satsJeEuro(k)} Sats. Für ein Glas mit Gras drin.`, k => `Die Flasche Wasser: neun Euro. ${9 * satsJeEuro(k)} Sats. Für Wasser. Viktor würde weinen.`] },
      { ort: 'vorfahrt-palace', wenn: FLUT, als: { hand: 'koffer' }, tut: 'will den Koffer aufs Dach laden', spruch: ['Der Koffer muss aufs Dach. Auf dem Dach ist er plus 70 Prozent sicherer.', 'Die Straße zum Flughafen ist weg. Ich bleibe ruhig. Ich bin diversifiziert.'] },
      { ort: 'lobby-palace.eingang', platz: 'geraet', was: 'koffer', wenn: NACHFLUT, tut: 'prüft, ob der Koffer trocken geblieben ist', spruch: ['Der Koffer ist trocken. Die Hardware-Wallet auch. Der Rest ist Deko.', 'Wasserschaden ist nur ein Kursrücksetzer.'] },
      { ort: 'bossa', platz: 'theke', wenn: SCHOEN, als: { hand: 'dose' }, tut: 'trinkt den Frühschoppen an der Poolbar', spruch: ['Halb elf ist nicht früh. Die Börse in Tokio hat längst zu.', 'Das erste ist Frühstück. Das zweite ist Strategie.'] },
      { ort: 'lobby-palace.bar', platz: 'theke', als: { hand: 'glas' }, tut: 'trinkt den Frühschoppen im Trockenen', spruch: ['Bei Regen trinkt man drinnen. Das nennt man Risikomanagement.', 'Die Lobby-Bar macht um zehn auf. Ich war um zehn da.'] }]],
    ['12:00', { ort: 'xtra-time.bar', platz: 'theke', als: { hand: 'krug' }, tut: 'sitzt seit zwölf an der Theke', spruch: ['Ab zwölf bin ich hier. Das ist kein Trinken, das ist Präsenz.', 'Im Xtra Time ist es egal, ob draußen Sonne ist. Deshalb bin ich hier.', 'Der Hocker ist meiner. Steht nicht dran, weiß aber jeder.'] }],
    ['15:00', { ort: 'xtra-time.lounge', platz: 'sitz', tut: 'hält Siesta vor der Leinwand', spruch: ['Ich schlafe nicht. Ich lasse das Geld arbeiten.', 'Siesta im Sessel. Die Leinwand zeigt die Wiederholung, ich kenne das Ergebnis.'] }],
    ['17:00', [{ ort: 'minigolf', platz: 'bahn', wenn: an('di', 'schoen'), tut: 'spielt Minigolf um Sats', spruch: ['Bahn drei, hundert Sats das Loch. Micha schuldet mir schon vierhundert.', 'Minigolf ist wie die Börse. Nur dass ich hier verliere.'] },
      { ort: 'xtra-time.billard', platz: 'geraet', was: 'billard', tut: 'spielt Billard um Sats', spruch: ['Fünfzig Sats die Kugel. Ich spiele gegen mich und führe.', 'Billard ist Geometrie. Geometrie ist Zins. Zins ist meins.'] }]],
    ['18:30', { ort: 'xtra-time.tische', platz: 'sitz', als: { hand: 'teller' }, tut: 'isst im Xtra Time zu Abend', spruch: ['Abendessen: Nüsse und was die Theke hergibt. Das Buffet ist mir zu weit.', 'Mutter schickt Essen rüber. Ich tausche es gegen Bier. Das ist Handel.'] }],
    ['19:30', { ort: 'xtra-time.bank', platz: 'sitz', als: { hand: 'krug' }, tut: 'hält den Platz vor dem Bildschirm', spruch: ['Der Platz ist seit halb acht besetzt. Von mir. Für mich.', 'Gleich läuft Fußball. Ich habe auf beide gesetzt.'] }],
    ['21:30', { ort: 'xtra-time.bar', platz: 'theke', als: { hand: 'krug' }, tut: 'trinkt nur noch Bier', spruch: ['Nach halb zehn nur noch Bier. Das ist Disziplin.', 'Ramona holt mich ab. Seit sieben. Jeden Abend.', 'Noch eins. Dann rechnen wir ab. Morgen.'] }],
  ], [
    { ab: '17:00', bis: '18:15', mit: HI, wenn: RAT, als: { hand: 'handy' }, tut: 'sitzt im Familienrat und guckt aufs Handy', spruch: ['Ich höre zu. Ich höre mit einem Ohr zu. Das andere ist am Markt.', 'Familienrat. Tagesordnungspunkt eins bin ich. Wie jede Woche.'] },
    { ab: '12:00', ort: 'xtra-time.bank', platz: 'sitz', als: { hand: 'krug', bewegt: 'jubelt' }, wenn: { ereignis: 'gastro-tor' }, tut: 'jubelt über ein Tor', spruch: ['TOR! Ich hab es gewusst! Ich hatte auf beide gesetzt!', 'Das Bier flog. Das war meins. Das zahle ich nicht noch mal.'] },
    { ab: '12:00', ort: 'xtra-time.bank', platz: 'sitz', als: { hand: 'krug' }, wenn: { ereignis: 'gastro-spiel' }, tut: 'guckt Fußball', spruch: ['Psst. Es läuft. Reden kostet hundert Sats die Minute.', 'Ich gucke nicht wegen des Spiels. Ich gucke wegen der Quote.'] },
    { ab: '09:30', ort: 'lobby-palace.eingang', platz: 'geraet', was: 'geldautomat', wenn: DUNKEL, tut: 'steht im Dunkeln vor dem Geldautomaten', spruch: ['Der Automat ist aus. Bitcoin läuft weiter. Merkst du was?', 'Stromausfall. Die Bank schläft. Die Blockchain nicht.'] },
    { ab: '10:30', bis: '19:30', ort: 'bossa', platz: 'theke', als: { hand: 'krug' }, wenn: { ereignis: 'weltlauf-jga' }, tut: 'trinkt mit dem Junggesellenabschied', spruch: ['Die Jungs zahlen jede Runde. Ich berate sie dafür. Mündlich.', 'Der Bräutigam hat kein Depot. Ich hab ihm eins aufgemalt.'] },
  ]),
  vorweg: [
    { wenn: { flag: 'familie-rendite' }, sagt: k => `Dein Geld hat gearbeitet. ${k.s.flags['familie-anlage'] > 1 ? `Schon ${k.s.flags['familie-anlage']} Nächte.` : 'Über Nacht.'} Auszahlen oder stehen lassen?`, wahl: [
      auszahlung(1, 850, 350, 0.7), auszahlung(2, 1450, 500, 0.6), auszahlung(3, 2450, 650, 0.5),
      { text: 'Stehen lassen', wenn: { flag: { 'familie-anlage': { bis: 2 } } }, zeige: 'immer', sperre: 'Christian: „Nach drei Nächten wird ausgezahlt. Das ist Disziplin.“', sagt: 'Mutig. Morgen ist es mehr. Oder interessanter.', wirkung: { flag: { 'familie-anlage': '+1' }, flagWeg: 'familie-rendite' } }] },
    { wenn: { merk: { essen: 1 } }, einmal: 'tag', sagt: 'Von Mutter? Stell es hin. Ich tausche es gleich gegen Bier. Sag ihr, ich hab gegessen. Hier, dein Anteil.', wirkung: { gib: { dosenbier: 1 }, merke: { essen: 0 } } },
    { wenn: [war(CH, 'platz'), { ereignis: ['gastro-spiel', 'gastro-tor'] }], einmal: 'tag', sagt: 'Bester Platz im Haus. Dein Verdienst. Das Bier geht auf mich. Also aufs Haus.', wirkung: { gib: { dosenbier: 1 }, laune: 5 } },
    { wenn: { merk: { bier: 3 } }, einmal: 'immer', sagt: 'Drei Dosen hast du mir gebracht. Dafür gibt es einen Tipp, der kostet sonst Honorar: Kauf nie, wenn ich es sage. Kauf vorher.', wirkung: { sats: 300, ruf: { familie: 2 } } },
  ],
  wahl: christianWahl,
  sonst: ['Plus 70 Prozent. Wie immer.', 'Der Kurs geht hoch, egal was der Markt sagt.'],
  nah: [
    { wenn: ALARM, r: 5, sagt: 'Ich geh nicht. Das Bier ist bezahlt.' },
    { wenn: { ereignis: 'gastro-spiel' }, sagt: 'Psst. Es läuft.' },
    { wenn: { hat: 'dosenbier' }, r: 4, sagt: 'Ist das Dosenbier? Das ist eine Anlageklasse.' },
    { wenn: { zustand: 'verkatert' }, sagt: 'Du siehst aus wie mein Depot im Winter.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Plus 70 Prozent im Blut. Respekt.' },
    { wenn: { band: 'gold' }, einmal: 'immer', sagt: 'Gold? Was hat das gekostet? In Sats.' },
    { wenn: { team: 'christian' }, sagt: 'Moment. Der sieht aus wie ich. Nur ärmer.' },
    { wenn: { team: 'ramona' }, sagt: 'Ramona! Ich wollte gerade gehen. In einer Stunde.' },
    { r: 3, sagt: ['Na?', 'Der Kurs steigt.', 'Setz dich. Aber nicht auf Michas Platz.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Bitcoin ist heute bei plus 70 Prozent.', 'Seit wann?', 'Seit ich es sage.'],
    ['Deine PS3 läuft heiß.', 'Die läuft nicht heiß. Die arbeitet.'],
    { wenn: { zeit: ['20:00', '00:30'] }, zeilen: ['Noch eins.', 'Das sagst du seit sieben.', 'Seit zwölf. Ich führe Buch.'] },
    { wenn: RAT, zeilen: ['Mutter, ich hab alles im Griff.', 'Das Glas hast du im Griff.'] },
  ],
});

// ---------- Micha: sucht WLAN und zieht dafür über die ganze Anlage; je Ort eine andere Signalstärke ----------
// Messpunkte für den Auftrag „Stelle mit Netz finden“. aussen = wo der Punkt auf der Außenkarte liegt (für den Abstand zur Stelle von heute)
export const WLAN = [
  { id: 'automat', name: 'am Geldautomaten', stelle: { ort: 'lobby-palace.eingang', platz: 'geraet', was: 'geldautomat' }, aussen: [77, 56] },
  { id: 'pool', name: 'am Beckenrand', stelle: { ort: 'pool-palace', platz: 'einstieg', i: 3 }, aussen: [51, 112] },
  { id: 'bruecke', name: 'auf der Brücke', stelle: { ort: 'bruecke', platz: 'treff' }, aussen: [114, 119] },
  { id: 'baumplatz', name: 'am Baumplatz', stelle: { ort: 'baumplatz', platz: 'treff' }, aussen: [127, 139] },
  { id: 'minigolf', name: 'an Bahn sechs', stelle: { ort: 'minigolf', platz: 'bahn', i: 5 }, aussen: [204, 142] },
  { id: 'turm', name: 'am Rettungsturm', stelle: { ort: 'rettungsturm', platz: 'turm' }, aussen: [126, 182] },
  { id: 'kongress', name: 'im Kongress-Foyer', stelle: { ort: 'kongress.foyer', platz: 'theke', i: 0 }, aussen: [97, 104] },
  { id: 'dach', name: 'an der Schüssel auf dem Dach', stelle: { ort: 'dach-lobby.glasdach', platz: 'geraet', was: 'schuessel' }, aussen: [72, 58] },
  { id: 'salinen', name: 'an den Salinen', stelle: { ort: 'salinen', platz: 'sitz' }, aussen: [38, 70] },
  { id: 'wi', name: 'an der zweiten Vorfahrt', stelle: { ort: 'vorfahrt-white-island', platz: 'treff' }, aussen: [166, 108] },
  { id: 'zierbecken', name: 'am Zierbecken', stelle: { ort: 'zierbecken', platz: 'treff' }, aussen: [119, 43] },
  { id: 'kicker', name: 'am Kicker im Xtra Time', stelle: { ort: 'xtra-time.billard', platz: 'geraet', was: 'kicker' }, aussen: [69, 79] },
];
export const wlanHeute = tag => Math.floor(rnd(tag, hashStr('familie-wlan')) * WLAN.length); // die eine Stelle, die heute Netz hat (für beide Spieler gleich)
export const balken = (i, tag) => { const h = WLAN[wlanHeute(tag)].aussen, a = WLAN[i].aussen, d = Math.hypot(a[0] - h[0], a[1] - h[1]); return i === wlanHeute(tag) ? 4 : d < 40 ? 3 : d < 75 ? 2 : d < 115 ? 1 : 0; };
const BALKEN_TEXT = ['Kein Balken. Hier ist das Internet noch nicht erfunden.', 'Ein Balken. Kalt. Weit weg von hier.', 'Zwei Balken. Wärmer.', 'Drei Balken. Die Stelle ist ganz in der Nähe.', 'Volle Balken! Das ist die Stelle. Sag es Micha.'];
function messen(k, i) {
  const b = balken(i, k.l.tag);
  k.meld.push({ art: 'text', text: BALKEN_TEXT[b] });
  if (b === 4 && k.s.einmal['familie-wlan-fund'] !== k.l.tag) wirke({ einmal: 'familie-wlan-fund', flag: { 'familie-wlan-ort': WLAN[i].name }, tagebuch: `Volle Balken ${WLAN[i].name}. Micha muss das wissen.`, effekt: { art: 'steigt', was: 'stern', gruppe: true }, ton: 'coin' }, k);
}
export const wlanPunkte = WLAN.map((w, i) => ({ id: `familie-wlan-${w.id}`, ...w.stelle, name: 'Netz messen', zeichen: 'frage', wenn: { nicht: { einmal: 'familie-wlan-auftrag' } },
  tun: { wirkung: [{ wirkung: k => messen(k, i) }, { wirkung: { sammle: { 'familie-wlan': `familie-wlan-${w.id}` }, zaehle: 'familie-wlan', dauert: 2 } }] } })); // erst die Balken: Es werden nur drei Meldungen auf einmal gezeigt
export const wlanEintraege = WLAN.map(w => ({ id: `familie-wlan-${w.id}`, name: `Messpunkt ${w.name}`, bild: w.id === 'dach' ? 'q-schuessel' : 'q-router', text: 'Gemessen. Micha hat es notiert.', hinweis: 'Micha sucht Netz. Frag ihn.' }));

const michaWahl = [
  { text: 'Soll ich dir eine Stelle mit Netz suchen?', wenn: { einmal: 'familie-wlan-auftrag' }, sagt: 'Irgendwo in der Anlage gibt es heute volle Balken. Jeden Tag woanders. Miss an den Stellen mit dem Fragezeichen: Je mehr Balken, desto näher. Ich suche seit dem Frühstück.', wirkung: { einmal: 'familie-wlan-auftrag', tagebuch: 'Micha sucht Netz. Zwölf Messpunkte, eine Stelle mit vollen Balken.' } },
  { text: k => `Volle Balken ${k.s.flags['familie-wlan-ort'] || ''}.`, wenn: { nicht: { einmal: 'familie-wlan-fund' }, einmal: 'familie-wlan-lohn' }, sagt: k => `${k.s.flags['familie-wlan-ort'] || 'Da'}? Da war ich noch nie. Heute Nacht lade ich das Update. Hier, selbst gebrannt. Die Hülle hab ich auch gedruckt.`,
    wirkung: { einmal: 'familie-wlan-lohn', ruf: { familie: 3 }, merke: { wlan: '+1' }, gib: { 'familie-raubkopie': 1 }, sats: 150, sammle: { 'familie-album': 'familie-a-netz' }, tagebuch: 'Micha die Stelle mit vollen Balken gezeigt.' } },
  { text: 'Der Mann in der Lobby verkauft Ferienwohnungen. Mit WLAN.', wenn: VERMITTELN(), sagt: 'Mit WLAN? In der Wohnung? Woche 47? Ich nehme sie. Für die PS3 brauche ich eh einen Zweitwohnsitz.', wirkung: { merke: { moshe: 1 }, merkeBei: { 'familie-moshe': { prov: '+1' } }, ruf: { familie: -1 }, tagebuch: 'Micha zu Moshe geschickt. Er hat unterschrieben.' } },
  TSCHUESS,
];
const michaTour = (von, ort, x, tut, ...spruch) => [von, { ort, ...x, wenn: SCHOEN, als: { hand: 'handy' }, tut, spruch }];
const micha = figur({
  id: MI, name: 'Onkel Micha', gesicht: 'micha', tags: ['familie'], look: { hemd: '#28282F', hose: '#5a6b52', hand: 'handy' },
  tag: plan([
    ['05:30', { weg: true }],
    ['07:30', { ort: 'la-sal', platz: 'sitz', tut: 'frühstückt mit dem Handy auf dem Tisch', spruch: ['Das Hotel-WLAN heißt Gast. Das Passwort auch. Es geht trotzdem nicht.', 'Im La Sal: ein Balken. Am Fenster zwei. Am Fenster sitzt aber Mutter.'] }],
    ['08:15', { ort: 'lobby-palace.rezeption', platz: 'theke', tut: 'fragt an der Rezeption nach dem WLAN-Passwort', spruch: ['Die sagen, das WLAN geht. Ich sage, ich hab drei PS3 zu Hause und weiß, wann etwas geht.', 'Rezeption: drei Balken. Aber nur, wenn keiner eincheckt.'] }],
    ['08:45', [{ ort: 'platz-lobby-west', platz: 'treff', wenn: SCHOEN, tut: 'sucht WLAN vor der Lobby', spruch: ['Vor der Lobby: zwei Balken. Einen Schritt nach links: keiner. Ich stehe hier genau richtig.', 'Das Signal kommt durch die Scheibe. Die Scheibe ist das Problem.'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'sucht WLAN in der Sitzgruppe', spruch: ['Sitzgruppe: zwei Balken, wenn ich den Arm so halte. Ich halte den Arm seit zwanzig Minuten so.', 'Bei Regen sind alle drin. Alle im selben WLAN. Ein Balken für hundert Leute.'] }]],
    michaTour('09:30', 'bruecke', { platz: 'treff' }, 'sucht WLAN auf der Brücke', 'Auf der Brücke: ein Balken. Aber ein stabiler. Für eine Mail reicht es, für die PS3 nicht.', 'Unter der Brücke ist Wasser. Wasser schluckt Signal. Physik.'),
    ['10:30', [{ ort: 'dach-lobby.glasdach', platz: 'geraet', was: 'schuessel', wenn: an('do', 'schoen'), tut: 'richtet auf dem Dach die Schüssel aus', spruch: ['Pst. Ich bin nicht hier. Ich richte nur die Schüssel aus. Zwei Grad nach Westen, dann hat die ganze Anlage Netz. Oder keiner.', 'Hier oben: vier Balken. Und drei Möwen. Die Möwen haben kein Passwort.'] },
      { ort: 'kids.junior-club', platz: 'geraet', was: 'konsole', wenn: an('sa'), tut: 'testet im Junior-Club die Konsole', spruch: ['Das ist keine PS3. Aber sie hat Netz. Die Kinder haben mich reingelassen, ich hab den Highscore.', 'Samstags ist hier Turnier. Ich bin Zweiter. Der Erste ist neun.'] },
      { ort: 'pool-palace', wenn: SCHOEN, als: { hand: 'handy' }, tut: 'sucht WLAN am Pool', spruch: ['Am Pool: ein Balken. Die Engländer streamen. Alle. Gleichzeitig.', 'Halt mal dein Handy hoch. Höher. Nein. Auch nichts.'] },
      { ort: 'kongress.foyer', platz: 'theke', wenn: REGEN, tut: 'sucht WLAN im Kongress-Foyer', spruch: ['Das Kongress-WLAN heißt Seminar. Das Passwort steht auf dem Flipchart. Vier Balken.', 'Hier drin regnet es nicht, und es gibt Kaffee. Ich bleibe bis zur Abreise.'] },
      { ort: 'lobby-palace.rezeption', platz: 'theke', wenn: FLUT, tut: 'fragt, wo der Router steht', spruch: ['Der Router steht im Keller. Stand. Jetzt schwimmt er.', 'Kein Netz, kein Strom, kein Router. Ich hab es der Rezeption erklärt. Zweimal.'] },
      { ort: 'lobby-palace.eingang', wenn: NACHFLUT, als: { hand: 'tasche' }, tut: 'trocknet seine Kabel', spruch: ['Die Kabel trocknen. Das Netzteil auch. Fass nichts an.', 'Wasserschaden ist kein Garantiefall. Bei mir im Laden schon gar nicht.'] }]],
    michaTour('11:15', 'garten-palace', { platz: 'sitz' }, 'sucht WLAN im Garten', 'Im Garten: kein Balken. Dafür Ruhe. Ruhe lädt aber nichts runter.', 'Hinter der Hecke soll ein Verstärker sein. Ich hab die Hecke abgesucht. Es ist eine Hecke.'),
    michaTour('12:00', 'minigolf', { platz: 'bahn' }, 'sucht WLAN auf dem Minigolfplatz', 'Bahn vier: zwei Balken. Ich spiele nicht. Ich stehe nur günstig.', 'Minigolf liegt am Rand der Anlage. Da fängt man manchmal das Netz vom Nachbarhotel.'),
    ['13:00', { mit: CH, tut: 'isst im Xtra Time neben Christian', spruch: ['Im Xtra Time gibt es WLAN. Aber nur für die Bildschirme. Ich hab gefragt.', 'Christian sagt, ich soll das Handy weglegen. Er guckt dabei auf seins.'] }],
    ['14:00', { ort: 'kongress.foyer', platz: 'theke', tut: 'zapft das Konferenz-WLAN an', spruch: ['Konferenz-WLAN: vier Balken, solange keiner fragt, zu welcher Konferenz ich gehöre.', 'Ich hab ein Namensschild gefunden. Ich heiße heute Dr. Wendt.'] }],
    ['15:00', [{ ort: 'strand-palace', platz: 'handtuch', haltung: 'sitzt', wenn: SCHOEN, als: { hand: 'tasche' }, tut: 'verkauft vom Handtuch aus', spruch: ['Filme, Spiele, alles selbst gebrannt. Die Preisliste liegt auf dem Handtuch. Nicht so laut.', 'Am Strand: kein Balken. Deshalb verkaufe ich hier. Wer kein Netz hat, kauft Scheiben.'] },
      { ort: 'kids.junior-club', platz: 'geraet', was: 'konsole', tut: 'spielt im Junior-Club Konsole', spruch: ['Bei Regen ist der Strand zu. Also bin ich hier. Die Kinder nennen mich Onkel.', 'Ich zeige ihnen, wie man die Konsole aufschraubt. Die Betreuerin weiß es noch nicht.'] }]],
    ['17:00', { ort: 'shop.regale', platz: 'regal', was: 'goods', tut: 'sucht im Shop nach Rohlingen', spruch: ['Die haben Sonnencreme in zwölf Sorten und keinen einzigen Rohling.', 'Ein Ladekabel kostet hier so viel wie bei mir ein Mainboard.'] }],
    ['18:30', { ort: 'la-sal', platz: 'sitz', tut: 'isst zu Abend und lädt das Handy an der Buffet-Steckdose', spruch: ['Die Steckdose ist hinter den Warmhalteplatten. Ich esse solange Nudeln.', 'Achtzig Prozent. Dann gehe ich. Der Nachtisch ist mir egal.'] }],
    ['19:30', { mit: CH, als: { hand: 'handy' }, tut: 'guckt neben Christian Fußball auf dem Handy', spruch: ['Ich streame das Spiel. Bei mir fällt das Tor vier Sekunden früher. Ich sag nichts. Ich lächle nur.', 'Christian wettet. Ich weiß es vier Sekunden vor ihm. Das ist ein Geschäftsmodell.'] }],
    ['21:30', { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'lädt nachts das Handy in der Lobby', spruch: ['Nachts schlafen alle. Dann gehört das WLAN mir. Drei Balken.', 'Um die Zeit lädt das Update. Elf Prozent. Gestern waren es zehn.'] }],
    ['23:00', { weg: true }],
  ], [
    { ab: '17:00', bis: '18:15', mit: HI, wenn: RAT, tut: 'sitzt im Familienrat und sucht Netz', spruch: ['Ich höre zu. Ich suche nur nebenbei Netz. Mutter sitzt auf dem besten Platz dafür.', 'Familienrat ist wie ein Update. Dauert, und danach geht irgendwas nicht mehr.'] },
    { ab: '07:30', ort: 'lobby-palace.sitzgruppe', wenn: DUNKEL, tut: 'sitzt ohne Strom und ohne Netz da', spruch: ['Kein Strom. Kein Netz. Ich hab noch 34 Prozent. Sprich mich nicht an, das kostet Akku.', 'Stromausfall. Jetzt merken es alle. Ich merke es seit Montag.'] },
    { ab: '07:30', ort: 'lobby-palace.eingang', wenn: ALARM, als: { hand: 'kamera' }, tut: 'filmt den Feueralarm', spruch: ['Ich filme das. Für die Versicherung. Ich hab keine, aber man weiß nie.', 'Der Alarm kommt aus einem Lautsprecher von 1998. Den würde ich gern aufschrauben.'] },
    { ab: '07:30', bis: '15:00', ort: 'kongress.foyer', platz: 'theke', wenn: { ereignis: 'strand-seminar' }, tut: 'nutzt das Seminar-WLAN', // nur vormittags: Am Nachmittag läuft das Seminar auch, da verkauft er am Strand (Paket strand, Michas Stand)
      spruch: ['Drinnen redet einer über Reichtum. Draußen hab ich vier Balken. Wer ist jetzt reich?', 'Solange das Seminar läuft, ist das WLAN offen. Ich hoffe, er redet lange.'] },
  ]),
  vorweg: [
    { wenn: { flag: { 'familie-update': 100 } }, einmal: 'immer', sagt: 'Das Update ist durch. Die PS3 ist jetzt eine Hardware-Wallet. Deine Sats lagen die ganze Zeit drauf. Hier sind sie zurück. Mit Zinsen. Glaub ich.', wirkung: { sats: 1000, ruf: { familie: 3 }, sammle: { 'familie-album': 'familie-a-wallet' }, tagebuch: 'Michas Update ist fertig. Die PS3 ist jetzt eine Wallet.' } },
    { wenn: [{ flag: { 'familie-update': 1 } }, war(MI, 'update')], einmal: 'tag', sagt: k => `Das Update ist bei ${Math.min(99, k.s.flags['familie-update'])} Prozent. Dank deiner Stelle von gestern. Heute ist das Netz natürlich wieder woanders.`, wahl: michaWahl },
  ],
  wahl: michaWahl,
  sonst: ['Hast du Netz?', 'Kein Balken. Nirgends.'],
  nah: [
    { wenn: DUNKEL, sagt: 'Nicht ansprechen. Akku.' },
    { wenn: { zustand: 'nass' }, sagt: 'Nicht tropfen. Elektronik.' },
    { wenn: { hat: 'familie-raubkopie' }, sagt: 'Pst. Die Hülle nicht offen tragen.' },
    { wenn: { nicht: { einmal: 'familie-wlan-fund' }, einmal: 'familie-wlan-lohn' }, r: 5, kommt: true, sagt: 'Du hast Balken gefunden? Ich seh es dir an!' },
    { wenn: { team: 'micha' }, sagt: 'Zwei von mir. Dann reicht das WLAN erst recht nicht.' },
    { wenn: { traegt: { tag: 'sonnenbrille' } }, sagt: 'Mit der Brille siehst du das Display nicht. Anfängerfehler.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Du schwankst. Oder ist das mein Display?' },
    { wenn: { ereignis: 'strand-seminar' }, sagt: 'Seminar läuft. WLAN offen. Nicht weitersagen.' },
    { r: 3, sagt: ['Hast du Netz?', 'Halt mal dein Handy hoch.', 'Ein Balken. Fast.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Hast du Netz?', 'Ich hab Bier.', 'Das ist keine Antwort.'],
    ['Ich brauche nur zwei Balken.', 'Ich brauche nur noch eins.'],
    { wenn: RAT, zeilen: ['Mutter, rück mal. Da ist Empfang.', 'Ich sitze hier seit fünf.'] },
  ],
});

// ---------- Ramona: pendelt zwischen den Shops, Tüten, M&Ms von 2019 ----------
const R_TRAGEN = ['probiert im zweiten Shop die Hüte', 'stöbert in der Boutique am Strand', 'isst zu Mittag und zählt Tüten', 'vergleicht Sonnencreme', 'hält Siesta neben ihren Tüten', 'handelt mit den Strandverkäufern'];
const R_LADEN = ['probiert im Shop alles an', 'probiert im zweiten Shop die Hüte', 'stöbert in der Boutique am Strand', 'steht an der Kasse', 'steht vor der Auslage in der Lobby', 'kauft im Zentropia Cremes'];
const ramonaWahl = [
  { text: 'Soll ich die Tüten zur Rezeption tragen?', wenn: { tut: R_TRAGEN, einmal: 'familie-tueten' }, sagt: 'Würdest du? Zur Rezeption im Haupthaus, die bringen sie aufs Zimmer. Aber zügig, da ist Eis drin. Also war.', tun: { aktivitaet: 'familie-tueten' } },
  { text: 'Das steht dir.', wenn: { tut: R_LADEN, einmal: 'familie-kompliment' }, chance: { basis: 0.45, traegt: { sonnenbrille: 0.15, schick: 0.15 }, zustand: { betrunken: -0.25 }, ruf: { familie: 0.01 } },
    wirkung: { einmal: 'familie-kompliment' },
    gut: { sagt: 'Findest du? Dann nehme ich es. In drei Farben. Und das hier kannst du haben, das war ein Fehlkauf.', wirkung: { ruf: { familie: 2 }, merke: { kompliment: '+1' }, gib: { 'familie-hemd': 1 }, laune: 3 } },
    schlecht: { sagt: 'Du guckst wie Christian, wenn er sagt, er trinkt nur noch eins.', wirkung: { ruf: { familie: -1 } } } },
  { text: 'Ein M&M nehmen', wenn: { einmal: 'familie-mms' }, sagt: ['Die sind noch gut. Die waren 2019 schon gut.', 'Nimm zwei. Die blauen sind am besten gereift.'], wirkung: { einmal: 'familie-mms', gib: { 'familie-mms': 1 } } },
  { text: 'Der Mann in der Lobby hat ein Angebot für dich.', wenn: VERMITTELN(), sagt: 'Kann man da einkaufen? Nein? Dann ist es kein Angebot.', wirkung: { merke: { moshe: 1 } } },
  TSCHUESS,
];
const ramona = figur({
  id: RA, name: 'Ramona', gesicht: 'ramona', tags: ['familie'], look: { hemd: '#F28FB0', hose: '#FFFFFF', hand: 'tuete', handFarbe: '#F2C94C' },
  tag: plan([
    ['05:30', { weg: true }],
    ['09:00', { ort: 'la-sal', platz: 'sitz', tut: 'frühstückt spät und plant die Läden', spruch: ['Erst der Shop im Haupthaus, dann der drüben, dann die Boutique. Wie gestern. Nur gründlicher.', 'Ich frühstücke leicht. Mit vollen Händen trägt es sich schlecht.'] }],
    ['10:00', [{ ort: 'lobby-palace.rezeption', platz: 'theke', wenn: an('mo'), tut: 'holt an der Rezeption ein Paket ab', spruch: ['Montags kommen die Bestellungen. Ich bestelle im Urlaub für zu Hause und zu Hause für den Urlaub.', 'Das Paket ist für mich. Die anderen vier auch.'] },
      { ort: 'spa.empfang', platz: 'regal', was: 'products', wenn: an('do'), tut: 'kauft im Zentropia Cremes', spruch: ['Die Creme kostet so viel wie ein Abendessen. Ich nehme zwei. Abendessen ist ja inklusive.', 'Donnerstags kommt neue Ware. Ich war vor der Ware da.'] },
      { ort: 'shop.mode', platz: 'regal', was: 'kleiderstaender', tut: 'probiert im Shop alles an', spruch: ['Ich probiere nur. Mit der Karte in der Hand probiert es sich leichter.', 'Der Ständer hier ist neu sortiert. Das muss ich alles noch mal durchsehen.', 'Unlimited Credits. Das steht nicht auf der Karte, aber ich glaube fest daran.'] }]],
    ['11:15', [{ ort: 'strand-mitte', platz: 'verkauf', wenn: an('sa', 'schoen'), tut: 'handelt mit den Strandverkäufern', spruch: ['Er wollte zwanzig. Ich hab fünfzehn gesagt. Wir haben uns auf zwei Stück für vierzig geeinigt.', 'Samstags kommen die mit den Tüchern. Ich habe schon acht. Das neunte ist anders blau.'] },
      { ort: 'shop-wi.mode', platz: 'regal', was: 'huete', wenn: SCHOEN, tut: 'probiert im zweiten Shop die Hüte', spruch: ['Der Shop drüben hat dieselben Hüte. Aber anderes Licht. Im anderen Licht brauche ich einen anderen Hut.', 'Den Strohhut hab ich in Beige und in Natur. Das ist nicht dasselbe.'] },
      { ort: 'shop.regale', platz: 'regal', was: 'goods', wenn: NACHFLUT, tut: 'sucht nach Wasserschaden-Rabatt', spruch: ['Nach der Flut müssen die reduzieren. Ich warte hier, bis sie es einsehen.', 'Das Regal war nass. Minus dreißig Prozent, sage ich. Die Kasse sagt noch nichts.'] },
      { ort: 'lobby-palace.rueckwand', platz: 'regal', was: 'goods', wenn: NASS, tut: 'steht vor der Auslage in der Lobby', spruch: ['Bei Regen ist der Laden voll. Mit mir.', 'Der Shop hat wegen Wasser zu. Zu! Im Urlaub! Ich gucke solange die Auslage leer.'] }]],
    ['12:15', { ort: 'nassau.boutique', platz: 'regal', was: 'kleiderstaender', wenn: SCHOEN, tut: 'stöbert in der Boutique am Strand', spruch: ['Die Boutique am Strand ist teurer. Dafür ist der Sand gratis.', 'Hier kostet ein Tuch so viel wie drüben drei. Ich nehme es als viertes.'] }],
    ['13:00', [{ ort: 'sa-prunera', platz: 'sitz', wenn: SCHOEN, tut: 'isst zu Mittag und zählt Tüten', spruch: ['Sechs Tüten. Heute früh waren es null. Das nenne ich einen Vormittag.', 'Ich esse nur Salat. Die Tüten brauchen den Stuhl.'] },
      { ort: 'lobby-palace.piacere', platz: 'theke', tut: 'trinkt Kaffee zwischen zwei Einkäufen', spruch: ['Kaffee, dann weiter. Der Shop macht mittags nicht zu. Ich auch nicht.', 'Hildegard isst Kuchen, ich trinke Kaffee. Wir reden nicht über Preise.'] }]],
    ['14:00', [{ ort: 'shop-wi.regale', platz: 'regal', was: 'sun', wenn: SCHOEN, tut: 'vergleicht Sonnencreme', spruch: ['Faktor dreißig für achtzehn, Faktor fünfzig für vierundzwanzig. Ich nehme beide und mische.', 'Sonnencreme läuft nicht ab. Das hab ich bei den M&Ms auch gesagt.'] },
      { ort: 'shop.regale', platz: 'regal', was: 'sun', tut: 'vergleicht Sonnencreme im Lobby-Shop', spruch: ['Bei Regen kaufe ich Sonnencreme. Antizyklisch. Das hab ich von Christian.', 'Heute braucht die keiner. Morgen brauchen sie alle. Dann hab ich sie.'] }]],
    ['15:00', [{ ort: 'pool-white-island', platz: 'liege', wenn: SCHOEN, legt: { form: 'tuete', farbe: '#F2C94C', bis: '16:30', name: 'Ramonas Tüten' }, tut: 'hält Siesta neben ihren Tüten', spruch: ['Ich liege. Die Tüten liegen. Wir erholen uns alle.', 'Siesta. In einer Stunde macht die zweite Lieferung auf.'] },
      { ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'hält Siesta im Salinas, die Tüten auf dem Schoß', spruch: ['Die Tüten bleiben auf dem Schoß. Hier laufen Leute rum.', 'Ich ruhe mich aus. Einkaufen bei Regen ist Arbeit.'] }]],
    ['16:30', { ort: 'shop.regale', platz: 'regal', was: 'snacks', tut: 'kauft Proviant für den Abend', spruch: ['Christian isst nichts. Also kaufe ich Nüsse. Nüsse isst er, wenn sie neben dem Bier stehen.', 'Chips kosten hier wie daheim das ganze Regal. Ich nehme drei.'] }],
    ['17:30', { ort: 'shop.kasse', platz: 'kasse', tut: 'steht an der Kasse', spruch: ['Alles aufs Zimmer. Welches Zimmer, wissen die inzwischen.', 'Die Kassiererin grüßt mich mit Namen. Wir duzen uns seit Dienstag.'] }],
    ['18:30', { ort: 'la-sal', platz: 'sitz', tut: 'isst zu Abend, die Tüten unterm Tisch', spruch: ['Unterm Tisch stehen vier Tüten. Der Kellner ist zweimal drübergefallen.', 'Christian kommt nicht zum Essen. Er sagt, das Xtra Time ist auch inklusive.'] }],
    ['20:00', { mit: CH, tut: 'will Christian aus dem Xtra Time abholen', spruch: ['Ich hole ihn ab. Seit acht. Er sagt jedes Mal: noch eins.', 'Wenn das Spiel aus ist, gehen wir. Das Spiel hat Verlängerung, sagt er. Jeden Abend.'] }],
    ['21:30', { ort: 'lobby-palace.salinas', platz: 'sitz', als: { hand: 'glas' }, tut: 'trinkt den Feierabend-Cocktail', spruch: ['Feierabend! Einkaufen ist auch Arbeit. Nur dass keiner zahlt. Außer Christian.', 'Morgen hat der Shop drüben neue Ware. Ich stelle mir den Wecker.'] }],
    ['22:30', { weg: true }],
  ], [
    { ab: '17:00', bis: '18:15', mit: HI, wenn: RAT, tut: 'sitzt im Familienrat mit drei Tüten', spruch: ['Ich sage nichts. Wenn ich was sage, geht es um die Tüten.', 'Familienrat. Hildegard fragt, was das gekostet hat. Ich sage: nichts, war reduziert.'] },
    { ab: '10:00', bis: '20:00', ort: 'strand-palace', wenn: { ereignis: 'weltlauf-hochzeit' }, tut: 'begutachtet das Brautkleid', spruch: ['Das Kleid ist von der Stange. Das sehe ich von hier. Aber eine gute Stange.', 'Barfuß heiraten spart die Schuhe. Die spart man dann am falschen Ende.'] },
    { ab: '10:00', bis: '17:30', ort: 'shop.kasse', platz: 'kasse', wenn: { ereignis: 'weltlauf-reisebus' }, tut: 'will vor dem Reisebus an der Kasse sein', spruch: ['Ein Bus! Fünfzig Leute! Die kaufen mir alles weg. Ich stehe schon mal.', 'Neue Gäste kaufen immer die Hüte zuerst. Die Hüte hab ich aber schon.'] },
    { ab: '10:00', ort: 'shop.kasse', platz: 'kasse', wenn: DUNKEL, tut: 'wartet, dass die Kasse wieder geht', spruch: ['Die Kasse geht nicht. Kein Strom. Das ist der schlimmste Tag des Urlaubs.', 'Ich würde ja bar zahlen. Aber wer hat denn Bargeld.'] },
  ]),
  vorweg: [
    { wenn: { merk: { fallen: 1 } }, einmal: 'tag', sagt: 'Meine Tüten sind nie angekommen. Du weißt, was da drin war? Ich auch nicht mehr. Das ist ja das Schlimme.', wirkung: { merke: { fallen: 0 }, ruf: { familie: -1 } } },
    { wenn: war(RA, 'traeger'), einmal: 'tag', sagt: 'Mein Träger! Die Tüten sind angekommen. Christian hat in zwanzig Jahren keine einzige getragen. Hier, die sind noch gut.', wirkung: { gib: { 'familie-mms': 2 }, laune: 3 }, wahl: ramonaWahl },
    { wenn: war(RA, 'traeger', 1), einmal: 'tag', sagt: 'Gestern hast du getragen. Heute hab ich extra mehr gekauft.', wahl: ramonaWahl },
  ],
  wahl: ramonaWahl,
  sonst: ['Willst du ein M&M? Die sind noch gut.', 'Ich muss gleich weiter, der Shop wartet.'],
  nah: [
    { wenn: { traegt: 'familie-hemd' }, sagt: 'Das Hemd hab ich gekauft! Steht dir besser als Christian.', wirkung: { laune: 2 } },
    { wenn: { traegt: 'zimmer-strohhut' }, sagt: 'Den Hut gibt es auch in Beige. Ich hab beide.' },
    { wenn: { traegt: 'zimmer-sonnenbrille' }, sagt: 'Die Brille war im Angebot! Hast du die Kundenkarte?' },
    { wenn: { traegt: { tag: 'lange-hose' } }, sagt: 'Lange Hose. Du willst ins Restaurant, gib es zu.' },
    { wenn: { traegt: { tag: 'weiss' } }, sagt: 'Ganz in Weiß. Mutig bei dem Buffet.' },
    { wenn: { hat: 'familie-mms' }, sagt: 'Die isst du aber auch. Die sind noch gut.' },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Ich hab vier Sorten Sonnencreme. Jetzt weißt du, warum.' },
    { wenn: { zustand: 'nass' }, sagt: 'Nicht an die Tüten! Da ist Leinen drin.' },
    { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Noch einer. Setz dich zu Christian.' },
    { wenn: { ereignis: 'weltlauf-reisebus' }, sagt: 'Ein ganzer Bus! Die kaufen mir alles weg.' },
    { wenn: { nicht: { traegt: { platz: ['kopf', 'augen', 'oben', 'beine', 'fuss'] } } }, sagt: 'So läufst du rum? Der Shop hat bis sechs offen.' },
    { wenn: { team: 'christian' }, sagt: 'Christian? Hier draußen? Bei Tageslicht?' },
    { r: 3, sagt: ['Halt mal kurz.', 'Hast du die neuen Hüte gesehen?', 'Ich hab keine Hand frei.'], einmal: 'besuch' },
  ],
  plausch: [
    { wenn: { bei: 'xtra-time' }, zeilen: ['Wir gehen jetzt.', 'Noch eins.', 'Das war vor einer Stunde auch noch eins.'] },
    ['Ist das neu?', 'Das hab ich schon ewig. Seit heute früh.'],
    { wenn: RAT, zeilen: ['Was war in den Tüten?', 'Luft. Reduziert.'] },
  ],
});

// ---------- Viktor: meidet alles mit Wasser, ungeschlagene Argumentationslogik ----------
const streit = (id, sagt, antwort, basis, weiter) => ({ id, nur: true, sagt, wahl: [
  { text: antwort, dauert: 5, chance: { basis, zustand: { 'zimmer-geduscht': 0.25, betrunken: -0.2, 'familie-zerredet': -0.3 }, ruf: { familie: 0.01 }, wert: { laune: 0.002 } }, gut: { weiter }, schlecht: { weiter: 'verloren' } },
  { text: 'Schon gut.', sagt: 'Siehst du. Ungeschlagen.' }] });
const viktorWahl = [
  { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: ['Bier ist kein Wasser. Bier ist Brot. Danke.', 'Ich stand vor der Börse in New York. Da gab es auch Bier. Daneben.', 'Das trinke ich. Trinken ist was anderes als nass werden.'], wirkung: { merke: { bier: '+1' }, ruf: { familie: 1 } } },
  { text: 'Du solltest duschen.', wenn: { einmal: 'familie-streit' }, wirkung: { einmal: 'familie-streit' }, weiter: 'streit1' },
  { text: 'Wo bleibt man hier trocken?', wenn: { wetter: 'nass', ohne: 'familie-trocken' }, sagt: 'Unter den Arkaden lang, links am Shop vorbei, nie über die Brücke. Ich laufe das seit Tagen. Kein Tropfen.', wirkung: { zustand: { 'familie-trocken': 120 }, tagebuch: 'Viktor kennt den trockenen Weg durch die Anlage.' } },
  { text: 'Erzähl von der Börse.', wenn: { einmal: 'familie-boerse' }, sagt: ['Ich stand davor. In New York. Die Tür war zu. Aber ich stand da. Das können die wenigsten von sich sagen.', 'Deutsche Bank ist kein Geringverdiener. Das hab ich dem Mann an der Tür gesagt. Er hat genickt. Auf Englisch.', 'Die Börse ist ein Gebäude. Ich hab es von vorn gesehen. Von hinten sieht es keiner. Außer mir, einmal.'], wirkung: { einmal: 'familie-boerse', merke: { boerse: '+1' }, ruf: { familie: 1 }, laune: -1, dauert: 10 } },
  { text: 'Der Mann in der Lobby sucht Investoren.', wenn: VERMITTELN(), sagt: 'Ein Investor. Endlich jemand auf Augenhöhe. Ich erkläre ihm die Börse. Von vorn.', wirkung: { merke: { moshe: 1 }, merkeBei: { 'familie-moshe': { viktor: 1 } }, tagebuch: 'Viktor zu Moshe geschickt. Er will ihm die Börse erklären.' } },
  TSCHUESS,
];
const viktor = figur({
  id: VI, name: 'Viktor', gesicht: 'viktor', tags: ['familie'], look: { hemd: '#5a6b52', hose: '#3b3b46', kurz: false },
  tag: plan([
    ['05:30', { weg: true }],
    ['08:00', { ort: 'la-sal', platz: 'sitz', tut: 'frühstückt weit weg vom Saftbrunnen', spruch: ['Ich sitze hinten. Vorn spritzt der Saft. Ich hab das beobachtet.', 'Trockenes Brötchen, trockener Kaffee. Na ja. Kaffee.'] }],
    ['09:30', [{ ort: 'garten-palace', platz: 'sitz', wenn: SCHOEN, tut: 'sitzt im Garten, wo kein Sprenger hinkommt', spruch: ['Die Sprenger gehen um neun, um zwölf und um vier. Diese Bank treffen sie nie. Ich hab gemessen.', 'Garten ist gut. Kein Pool, kein Meer, kein Brunnen. Nur der Gärtner mit dem Schlauch. Den behalte ich im Auge.'] },
      { ort: 'personal.waescherei', platz: 'geraet', was: 'mangel', wenn: REGEN, tut: 'steht in der Wäscherei bei den Trocknern', spruch: ['Pst. Hier ist es am trockensten. Vierzig Grad, null Prozent Regen. Sag keinem, dass ich hier bin.', 'Draußen ist Wasser. Hier drin wird Wasser entfernt. Ich weiß, auf welcher Seite ich stehe.'] },
      { ort: 'dach-lobby', platz: 'aussicht', wenn: FLUT, tut: 'sitzt auf dem Dach, weil unten Wasser ist', spruch: ['Unten steht das Wasser. Ich bin oben. Ungeschlagene Argumentationslogik.', 'Lieber nass von oben als nass von unten. Von oben hört es irgendwann auf.'] },
      { ort: 'dach-lobby.lichthof', platz: 'aussicht', wenn: NACHFLUT, tut: 'traut dem Boden noch nicht', spruch: ['Die sagen, das Wasser ist weg. Ich sehe von hier noch drei Pfützen. Ich warte.', 'Ich komme runter, wenn die Putzkolonne fertig ist. Und dann noch einen Tag.'] }]],
    ['10:30', [{ ort: 'kongress.tagomago', platz: 'sitz', wenn: [an('di'), TROCKEN], tut: 'hält im Saal Tagomago seinen Börsenvortrag', spruch: ['Mein Vortrag: Die Börse von außen. Dienstags, Saal Tagomago. Bisher kam keiner. Das ist exklusiv.', 'Setz dich. Du bist die Hälfte des Publikums.'] },
      { ort: 'minigolf', platz: 'bahn', i: 1, wenn: SCHOEN, tut: 'spielt Minigolf, den einzigen Sport ohne Wasser', spruch: ['Minigolf. Kein Becken, kein Schweiß, kein Risiko. Bahn vier hat einen Wassergraben. Die lasse ich aus.', 'Ich spiele fünf von sechs Bahnen. Das ist eine Quote, da würde Christian neidisch.'] }]],
    ['12:00', { ort: 'baumplatz', platz: 'treff', wenn: SCHOEN, tut: 'steht im Schatten am Baumplatz', spruch: ['Schatten ist trocken. Sonne macht Schweiß. Schweiß ist auch Wasser.', 'Vom Baumplatz sieht man keinen einzigen Pool. Deshalb stehe ich hier.'] }],
    ['13:00', [{ ort: 'dach-lobby.klimageraete', platz: 'geraet', was: 'klimageraet', wenn: FLUT, tut: 'isst auf dem Dach seine M&Ms', spruch: ['Mittagessen. M&Ms von 2019. Die waren wenigstens nie nass.', 'Die Klimageräte sind warm. Ich sitze gut. Ich bleibe.'] },
      { ort: 'xtra-time.nischen', platz: 'sitz', tut: 'erklärt in der Nische die Börse', spruch: ['In der Nische zieht es nicht, und keiner verschüttet was. Hier erkläre ich die Börse. Wem, ist egal.', 'Christian sitzt an der Theke. An der Theke wird gekleckert. Ich sitze hier.'] }]],
    ['15:00', { ort: 'kongress.foyer', platz: 'theke', wenn: TROCKEN, tut: 'hält Siesta im trockensten Gebäude', spruch: ['Das Kongresszentrum hat keine Fenster zum Meer. Bestes Gebäude der Anlage.', 'Hier gibt es Kaffee und Teppich. Teppich saugt. Ich bin sicher.'] }],
    ['17:00', [{ ort: 'dach-lobby', platz: 'aussicht', wenn: FLUT, tut: 'hält auf dem Dach Ausschau nach dem Pegel', spruch: ['Der Pegel fällt. Langsam. Ich hab einen Strich an die Wand gemacht.', 'Von hier oben sehe ich Christian mit dem Koffer. Der will auch aufs Dach. Hier ist besetzt.'] },
      { ort: 'spa.empfang', platz: 'sitz', tut: 'wartet vor dem Zentropia, bis die Duschpflicht fällt', spruch: ['Die lassen mich nur geduscht in die Sauna. Sauna ist heiß und trocken. Dusche ist nass. Das ist ein Widerspruch. Ich warte, bis sie es merken.', 'Ich sitze hier seit Montag jeden Nachmittag. Irgendwann geben die auf.'] }]],
    ['18:30', { ort: 'dona-palazzo.bar', platz: 'theke', wenn: TROCKEN, tut: 'steht in langer Hose an der Bar', spruch: ['Lange Hose. Ich trage nie was anderes. Hier nennen sie das Dresscode. Ich nenne es Standard.', 'Im Restaurant wird am Tisch nichts verschüttet. Deshalb esse ich hier.'] }],
    ['20:00', [{ ort: 'dach-lobby.lichthof', platz: 'aussicht', wenn: FLUT, tut: 'richtet sich auf dem Dach für die Nacht ein', spruch: ['Ich schlafe hier. Die Möwen haben nichts dagegen. Ich hab gefragt.', 'Nachts sieht man das Wasser nicht. Das macht es schlimmer.'] },
      { ort: 'the-stage', platz: 'sitz', reihe: 20, wenn: SCHOEN, tut: 'sitzt in der Show ganz hinten im Trockenen', spruch: ['Letzte Reihe. Vorn spritzen die Tänzer. Wasser, Schweiß, Konfetti. Hinten ist man sicher.', 'Ich höre von hier alles. Sehen muss ich es nicht.'] },
      { ort: 'lobby-palace.lounge', platz: 'sitz', tut: 'sitzt in der Lounge mit dem Rücken zum Regen', spruch: ['Ich gucke nicht raus. Was ich nicht sehe, macht mich nicht nass.', 'Die Lounge ist trocken. Der Cocktail daneben nicht. Ich halte Abstand.'] }]],
    ['21:30', { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', wenn: TROCKEN, als: { hand: 'zeitung' }, tut: 'liest nachts die Kurse von gestern', spruch: ['Die Zeitung ist von gestern. Die Kurse auch. So kann ich in Ruhe recht haben.', 'Nachts ist die Luft feucht. Deshalb bleibe ich drin.'] }],
    ['22:30', { weg: true }],
  ], [
    { ab: '17:00', bis: '18:15', mit: HI, wenn: RAT, tut: 'sitzt im Familienrat am Rand', spruch: ['Ich sitze am Rand. Am Rand hat man den Überblick. Und den Ausgang.', 'Tagesordnungspunkt drei bin ich. Jede Woche. Ich hab mich daran gewöhnt.'] },
    { ab: '08:00', bis: '22:30', ort: 'parkplatz-nord', wenn: ALARM, tut: 'flieht vor den Sprinklern auf den Parkplatz', spruch: ['Feueralarm heißt Sprinkler. Sprinkler heißt Wasser. Ich bin raus.', 'Auf dem Parkplatz gibt es keine Sprinkler. Ich hab nachgesehen. Vorher.'] },
    { ab: '08:00', bis: '22:30', ort: 'kongress.es-vedra', platz: 'sitz', wenn: { ereignis: 'strand-seminar' }, tut: 'sitzt in Moshes Seminar und stellt Fragen', spruch: ['Der Mann vorn versteht was von Geld. Er nimmt meins nicht. Das spricht für ihn.', 'Ich hab eine Frage gestellt. Zur Börse. Seitdem guckt er nicht mehr in meine Richtung.'] },
  ]),
  vorweg: [
    { wenn: war(VI, 'geduscht'), einmal: 'tag', sagt: 'Sprich mich nicht an. Ich bin nass gewesen. Freiwillig. Das verzeihe ich dir nie.', wahl: [TSCHUESS] },
    { wenn: war(VI, 'geduscht', 1), einmal: 'tag', sagt: 'Ich hab geduscht. Gestern. Das reicht bis Oktober.', wahl: viktorWahl },
    { wenn: { merk: { boerse: 3 } }, einmal: 'immer', sagt: 'Du hast dreimal zugehört. Das macht sonst keiner. Hier. Von 2019. Die hab ich für besondere Anlässe.', wirkung: { gib: { 'familie-mms': 3 }, ruf: { familie: 2 } } },
    streit('streit1', 'Duschen? Wasser entzieht der Haut das Fett. Fett ist Schutz. Schutz ist Kapital. Ungeschlagene Argumentationslogik.', 'Seife ist auch Kapital.', 0.5, 'streit2'),
    streit('streit2', 'Die Börse riecht auch nicht nach Rosen. Und wer stand davor? Ich.', 'Davor. Nicht drin.', 0.45, 'streit3'),
    streit('streit3', 'Hildegard duscht auch nur sonntags.', 'Hildegard steht hinter dir.', 0.5, 'gewonnen'),
    { id: 'gewonnen', nur: true, sagt: 'Wo? … Na gut. Einmal. Kalt. Kurz. Und du sagst es keinem.', wirkung: [{ wirkung: merkTag(VI, 'geduscht') }, { wirkung: { ruf: { familie: 4 }, einmal: 'familie-viktor-sauber', sammle: { 'familie-album': 'familie-a-dusche' }, tagebuch: 'Viktor hat geduscht. Zeugen gibt es keine.', effekt: { art: 'spritzt', n: 10 }, laune: 8 } }] },
    { id: 'verloren', nur: true, sagt: 'Und deshalb ist Wasser ein Verlustgeschäft. Noch Fragen? Nein. Siehst du.', wirkung: { zustand: { 'familie-zerredet': 40 }, laune: -4 } },
  ],
  wahl: viktorWahl,
  sonst: ['Ungeschlagene Argumentationslogik.', 'Ist es hier trocken? Gut.'],
  nah: [
    { wenn: { zustand: 'nass' }, r: 4, flieht: 6, einmal: 'besuch', sagt: 'Bleib weg! Du tropfst!' },
    { wenn: { zustand: 'zimmer-geduscht' }, r: 3.5, flieht: 3, einmal: 'besuch', sagt: 'Du riechst nach Seife. Abstand.' },
    { wenn: { wetter: 'regen' }, sagt: 'Ich hab es gesagt: Wasser.' },
    { wenn: { hat: 'dosenbier' }, sagt: 'Bier ist kein Wasser. Bier ist Brot. Her damit.' },
    { wenn: { traegt: { tag: 'badesachen' } }, sagt: 'Badehose. Du hast doch nichts vor?' },
    { wenn: { traegt: { tag: 'lange-hose' } }, sagt: 'Lange Hose. Endlich einer mit Niveau.' },
    { wenn: { team: 'viktor' }, sagt: 'Den kenne ich. Von hinten.' },
    { r: 3, sagt: ['Ist es hier trocken? Gut.', 'Ich stand vor der Börse. In New York.', 'Ungeschlagene Argumentationslogik.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Die Börse ist wie ein Pool.', 'Aha.', 'Ich gehe in keins von beiden rein.'],
    { wenn: RAT, zeilen: ['Tagesordnungspunkt drei.', 'Viktor.', 'Ich weiß.'] },
    { wenn: { wetter: 'nass' }, zeilen: ['Es tropft.', 'Wo?', 'Überall. Grundsätzlich.'] },
  ],
});

export const ruethers = [hildegard, christian, micha, ramona, viktor];
