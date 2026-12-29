// Park-Welt, Paket „bekannte“: Die Krämers sind VIP-Gäste. Jörg (Apotheke) erklärt, was hier alles normalerweise kostet, Maita (echtes Gesicht) belegt für die Abendshow die erste Reihe
// am Nordkai mit sechs Stühlen für vier Leute. Jana und Finn sind Statisten. Die Stühle malt und besetzt leute.js.
import { plan, figur, bild, bilder, SCHOEN, merkTag, war, TSCHUESS, preis, zahl, teurer, billiger, stoert } from './hilfe.js';

export const JO = 'bekannte-joerg', MA = 'bekannte-maita', JA = 'bekannte-jana', FI = 'bekannte-finn', KAI = 'park.hafenbecken';
export const REIHE = { karte: 'park', x: 179.2, y: 177.45, ab: 1065, bis: 1205 }; // sechs Stühle nebeneinander, 17:45 bis 20:05, bei Regen keiner
export const SUITE = { ort: 'park-hafenhotel-og5.suite-wohnraum', ab: 1245, bis: 1320 }; // eingeladen kommt Jörg um 20:45 für gut eine Stunde
const REIHENZEIT = ['17:45', '19:44'];

const joergWahl = [
  { text: 'Was kostet denn so eine Suite?', sagt: ['Eine Suite im Hafenhotel kostet normalerweise 780 die Nacht. Wir zahlen 765. Man muss nur drei Tage am Telefon bleiben.', 'Die in der Pyramide kostet 5.000 Euro. Normalerweise. Mit Butler. Ich habe gefragt, was sie ohne kostet. 5.000.'], wahl: [
    { text: 'Wir haben die mit eigenem Aufzug.', wenn: { flag: 'zimmer', nicht: { merk: { sprachlos: 1 } } }, sagt: 'Die Eigentümersuite? Die steht gar nicht im Prospekt. Was kostet die denn? Normalerweise?', wahl: [
      { text: 'Nichts. Die gehört uns.', sagt: 'Nichts. … Nichts? … Maita. Maita, komm mal. Sie zahlen nichts.', wirkung: { merke: { sprachlos: 1 }, ruf: { kraemer: 3 }, laune: 8, sammle: { 'bekannte-album': 'bekannte-a-suite' }, tagebuch: 'Jörg gefragt, was eine Suite kostet, die einem gehört. Er hatte keinen Vergleich.' } },
      { text: 'Das willst du nicht wissen.', sagt: 'Doch. Ich will das immer wissen. Das ist das Einzige, was ich will.', wirkung: { ruf: { kraemer: 1 } } }] },
    { text: 'Komm sie dir doch mal ansehen.', wenn: [k => k.l.min < 1230, { flag: 'zimmer', einmal: 'bekannte-suite' }], sagt: 'Heute? Um Viertel vor neun. Ich bringe einen Zollstock mit.', wirkung: [merkTag(JO, 'besuch'), { wirkung: { einmal: 'bekannte-suite', ruf: { kraemer: 2 }, tagebuch: 'Jörg kommt um Viertel vor neun in die Suite. Mit Zollstock.' } }] },
    { text: 'Aha.', sagt: 'Ja. Aha. Das sagen alle, die zu viel bezahlt haben.' }] },
  { text: 'Was kostet der VIP-Pass?', wenn: k => !!preis(k, 'vip'), sagt: k => `Heute ${zahl(preis(k, 'vip'))}. Unserer lief über einen Bekannten. Der Bekannte bist du. Ich wollte es nur erwähnt haben.` },
  { text: 'Ich hab Kopfschmerzen.', sagt: 'Normalerweise 4,95. Bei uns in der Apotheke. Hier gebe ich dir ein Glas Wasser und sage nichts über den Alkohol.', wirkung: { kater: -8, ruf: { kraemer: 1 } }, wenn: { wert: { kater: 5 } } },
  TSCHUESS,
];
const joerg = figur({
  id: JO, name: 'Jörg', bild: bild('joerg'), bilder: bilder('joerg-sitzt'), zeigName: true, tags: ['kraemer'], wahl: joergWahl, sonst: 'Normalerweise kostet das hier mehr.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:30', { ort: 'park-hafenhotel.lobby', tut: 'erklärt in der Hotelhalle, was die Suite normalerweise kostet', spruch: ['Normalerweise 780. Mit Frühstück. Das Frühstück allein wäre 34. Ich habe es nachgewogen.', 'Wir wohnen im fünften Stock. Nicht im vierten. Im fünften. Das sind sechs Stufen Unterschied. Im Preis.'] }],
    ['10:15', { ort: 'park.leuchtturm', tut: 'steht am Leuchtturm und rechnet ihn um', spruch: ['So ein Turm kostet normalerweise achtzehn Millionen. Ohne Aussicht. Die berechnen sie extra.', 'Als VIP fährt man hier ohne Anstehen. Ich stehe trotzdem kurz an. Damit man es sieht.'] }],
    ['11:45', { ort: 'park-premium-lounge.bar', platz: 'theke', nr: 1, tut: 'erklärt in der Lounge, was die Lounge normalerweise kostet', spruch: ['Der Zugang hier: normalerweise 45. Bei uns dabei. Ich esse also gerade 45 Euro Nüsse.', 'Der Herr am Kamin sagt, er sei auch VIP. Er hat ein Armband aus Papier. Ich sage nichts.'] }],
    ['13:30', { ort: 'park-expeditionscafe.gastraum', platz: 'sitz', nr: 6, als: { ansicht: 'sitzt' }, tut: 'prüft im Expeditions-Café die Rechnung', spruch: ['Kakao, 5,90. Normalerweise 3,20. Der Unterschied ist der Dschungel.', 'Ich habe nichts gegen den Preis. Ich möchte nur, dass er weiß, dass ich es weiß.'] }],
    ['15:15', { ort: 'park-pyramide.empfang', platz: 'theke', nr: 2, tut: 'verhandelt am Tempelsaal um einen besseren Tisch', spruch: ['Der lange links ist angeblich vergeben. An eine ältere Dame. Jeden Tag. Um sechs.', 'Ich habe gefragt, was der Tisch normalerweise kostet. Der Herr sagt: einen Anruf. Ich habe angerufen. Er ist drangegangen.'] }],
    ['16:45', [{ ort: 'park-hafenhotel.terrasse', platz: 'sitz', nr: 2, wenn: SCHOEN, als: { ansicht: 'sitzt' }, tut: 'sitzt auf der Hotelterrasse und hat den Hafenblick im Preis drin', spruch: ['Hafenblick: normalerweise plus vierzig. Ich gucke jetzt für vierzig Euro.', 'Der Februar ist Nebensaison. Kalt, aber günstiger. Also warm.'] },
      { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 2, als: { ansicht: 'sitzt' }, tut: 'rechnet in der Hotelhalle das Wetter vom Preis ab', spruch: ['Regen. Dafür gibt es normalerweise zehn Prozent. Ich habe das Formular schon.', 'Bei Hafenblick mit Regen zahlt man für Wasser hinter Wasser.'] }]],
    ['18:20', [{ ort: KAI, platz: 'aussicht', nr: 1, wenn: SCHOEN, tut: 'geht zu seinem Stuhl in der ersten Reihe', spruch: ['Stuhl zwei. Stuhl eins ist Maita. Drei und vier die Kinder. Fünf und sechs die Taschen.', 'So eine Fontäne kostet pro Abend normalerweise … Maita sagt, ich soll jetzt mal gucken.'] },
      { ort: 'park-hafenhotel.hotelbar', platz: 'sitz', nr: 8, als: { ansicht: 'sitzt' }, tut: 'sitzt für die Abendshow hinter Glas', spruch: ['Von hier sieht man es auch. Trocken. Das kostet normalerweise Aufpreis.', 'Der Fensterplatz war frei. Maita hatte ihn seit gestern frei.'] }]],
    ['20:10', { ort: 'park-hafenhotel.hotelbar', platz: 'theke', nr: 5, tut: 'erklärt an der Hotelbar, was das Glas normalerweise kostet', spruch: ['Zwölf Jahre alt, normalerweise 14 das Glas. Hier 16. Dafür steht der Eigentümer daneben und nickt.', 'Der Herr mit dem Schild hat mir ein Paket angeboten. Ich habe ihm erklärt, was es normalerweise kostet. Er hat mitgeschrieben.'] }],
    ['22:45', { weg: true }],
  ]),
  vorweg: [
    { wenn: { tut: 'misst die Suite aus' }, einmal: 'tag', sagt: 'Der Globus: 900. Das Klavier: 11.000. Der Kamin brennt mit echtem Holz, da sage ich nichts. Und das alles für nichts. Ich habe mir das aufgeschrieben. Hier, das ist für die Führung. Ich bleibe ungern etwas schuldig.',
      wirkung: [{ wirkung: { sats: 350, ruf: { kraemer: 4 }, laune: 6, merke: { gesehen: 1 }, tagebuch: 'Jörg war in der Suite. Er hat alles gemessen, auch die Höhe vom Teppich.' } }], wahl: [{ text: 'Willst du mal am Globus drehen?', sagt: 'Darf man das? … Oh. … Das war jetzt, glaube ich, der Urlaub.', wirkung: { ruf: { kraemer: 1 }, laune: 3 } }, TSCHUESS] },
    { wenn: { tut: 'misst die Suite aus' }, sagt: 'Sechsundfünfzig Quadratmeter. Im Plan stehen fünfundfünfzig. Ich würde nichts sagen.', wahl: joergWahl },
    { wenn: [war(JO, 'besuch', 1), { nicht: { merk: { gesehen: 1 } } }], einmal: 'tag', sagt: 'Ich stand gestern in deiner Suite. Allein. Vierzig Minuten. Ich habe den Teppich gemessen. Es war sehr schön. Und sehr still.', wirkung: { ruf: { kraemer: -1 } }, wahl: joergWahl },
    { wenn: teurer('vip'), einmal: 'tag', sagt: k => `Der VIP-Pass kostet jetzt ${zahl(preis(k, 'vip'))}? Dann war unserer ein Schnäppchen. Maita! Wir haben gespart! Rückwirkend!`, wirkung: { ruf: { kraemer: 1 } }, wahl: joergWahl },
    { wenn: billiger('vip'), einmal: 'tag', sagt: k => `${zahl(preis(k, 'vip'))} für den VIP-Pass? Heute? Ich möchte die Differenz nicht. Ich möchte nur, dass man es weiß.`, wirkung: { ruf: { kraemer: -1 } }, wahl: joergWahl },
    { wenn: stoert('notfall'), einmal: 'tag', sagt: 'Ein Notfall? Ich bin Apotheker. Ich stehe bereit. Ich stehe hier. Falls jemand fragt, wo.', wahl: joergWahl },
  ],
  nah: [{ wenn: { team: 'christian' }, sagt: 'Christian. Schöner Park. Was kostet so was? Normalerweise?' }, { r: 2.5, sagt: ['Normalerweise kostet das hier mehr.', 'Weißt du, was wir für das Zimmer zahlen? Rate mal.'] }],
  plausch: [
    ['Was kostet bei Ihnen das Paket Diamant?', 'Zweihundert.', 'Und normalerweise?', 'Das ist normalerweise.'], ['Das Glas war letztes Jahr günstiger.', 'Letztes Jahr war das hier noch ein anderer Laden.', 'Eben.'],
    { wenn: { bei: KAI }, zeilen: ['Sitzt du gut?', 'Ich hatte reserviert.', 'Ich weiß. Ich war dabei.'] }, ['Zimmer 501. Fünfter Stock.', 'Ich weiß.', 'Ich sag es nur.']],
});

// ---------- Maita: erste Reihe, sechs Stühle, vier Leute, zwei Taschen ----------
const platzFrei = war(MA, 'platz');
const maitaWahl = [
  { text: 'Hinsetzen und zusehen.', wenn: [platzFrei, { zeit: ['19:22', '19:44'], bei: KAI }], sagt: 'Aber leise. Die Taschen hält jetzt Jörg. Da sind Taschen drin.', wirkung: { versetze: { karte: 'park', at: [183, 176] } }, tun: { aktivitaet: 'bekannte-reihe' } },
  { text: 'Ist hier noch frei?', wenn: [k => !platzFrei(k), { bei: KAI, zeit: REIHENZEIT, einmal: 'bekannte-frei' }], chance: { kunst: 'bluff', basis: 0.3, ruf: { kraemer: 0.04 }, zustand: { betrunken: -0.2 } }, wirkung: { einmal: 'bekannte-frei' },
    gut: { sagt: 'Für die Eigentümer … Jörg, nimm die Taschen auf den Schoß. Beide. Um halb acht geht es los, seid pünktlich.', wirkung: merkTag(MA, 'platz') }, schlecht: { sagt: 'Ich hatte reserviert. Für sechs. Wir sind vier und zwei Taschen. Die Taschen sehen auch gern Shows.', wirkung: { laune: -2 } } },
  { text: 'Das ist unser Hafen.', wenn: [k => !platzFrei(k), { bei: KAI, zeit: REIHENZEIT, team: 'christian' }], sagt: 'Und das ist meine Reihe. … Christian? Du hier? Persönlich? Jörg, mach Platz. Der Eigentümer setzt sich zu UNS. Alle gucken.', wirkung: [merkTag(MA, 'platz'), { wirkung: { ruf: { kraemer: 2 } } }] },
  { text: 'Die Taschen hochheben und hinsetzen.', wenn: [k => !platzFrei(k), { bei: KAI, zeit: REIHENZEIT, einmal: 'bekannte-taschen' }], chance: 0.55, wirkung: { einmal: 'bekannte-taschen', merke: { taschen: '+1' } },
    gut: { sagt: 'Das … das ist … da stand … Setz dich. Alle gucken schon.', wirkung: [merkTag(MA, 'platz'), { wirkung: { ruf: { kraemer: -3 }, laune: 3, tagebuch: 'Zwei Taschen von der ersten Reihe gehoben. Maita hat eingeatmet. Sehr lange.' } }] },
    schlecht: { sagt: 'FINGER WEG! Das ist LEDER! … Haben das alle gesehen? Gut.', wirkung: { ruf: { kraemer: -4 }, laune: -4 } } },
  { text: 'Wie bist du an sechs Stühle gekommen?', wenn: { bei: KAI }, sagt: 'Bestellt. Auf Jörg. Er weiß es noch nicht. Normalerweise kosten die drei Euro das Stück.' },
  TSCHUESS,
];
const maita = figur({
  id: MA, name: 'Maita', gesicht: 'maita', rahmen: '#E8B8C8', tags: ['kraemer'], look: { hemd: '#E8E2D6', hose: '#6b4a3a', kurz: false }, wahl: maitaWahl, sonst: 'Wir haben reserviert. Generell.',
  tag: plan([
    ['05:30', { weg: true }],
    ['08:30', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 8, als: { hand: 'glas', handFarbe: '#8A5D36' }, tut: 'sitzt in der Hotelhalle und sieht, wer in welchem Stock wohnt', spruch: ['Der Aufzug zeigt den Stock an. Da weiß man gleich, mit wem man redet.', 'Wir sind im fünften. Das Zimmer mit dem eigenen Aufzug war angeblich belegt. Von wem denn?'] }],
    ['10:15', { ort: 'park.info-ha', als: { hand: 'handy' }, tut: 'fragt am Informationspunkt nach dem Eingang für VIPs', spruch: ['Es gibt einen Eingang für VIPs. Er ist derselbe. Aber man geht anders hindurch.', 'Ich habe gefragt, wo die anderen VIPs sind. Der junge Mann sagt: überall. Das kann nicht sein.'] }],
    ['11:45', { ort: 'park-premium-lounge.kamin', platz: 'sitz', nr: 0, als: { hand: 'glas', handFarbe: '#F0C23C' }, tut: 'sitzt in der Lounge und trinkt den Willkommensgruß', spruch: ['Der erste ist gratis. Der zweite auch, wenn man sich umsetzt.', 'Eine ältere Dame schläft hier jeden Nachmittag am Kamin. Im Mantel. Sie muss sehr reich sein.'] }],
    ['13:30', { ort: 'park-expeditionscafe.gastraum', platz: 'sitz', nr: 7, als: { hand: 'teller' }, tut: 'fotografiert im Expeditions-Café ihr Essen', spruch: ['Erst das Foto. Dann kalt essen. Das ist der Preis.', 'Jörg redet mit dem Kellner. Ich kenne den Kellner nicht. Ich kenne auch Jörg gerade nicht.'] }],
    ['15:15', { ort: 'park-schiffskammer.schaustuecke', tut: 'sieht sich in der Schiffskammer die Sachen ohne Preisschild an', spruch: ['Wo kein Preis dransteht, ist es richtig. Wo einer dransteht, war schon jemand.', 'Im Regal steht ein Pokal. „Vize-Dorfmeister“. Wer kauft so was? Und warum steht Christian drauf?'] }],
    ['17:00', [{ ort: KAI, platz: 'aussicht', nr: 1, wenn: SCHOEN, als: { hand: 'stuhl' }, tut: 'belegt die erste Reihe für die Abendshow', spruch: ['Halb acht geht es los. Ich bin seit fünf hier. Das war knapp.', 'Sechs Stühle. Für vier. Wer fragt, bekommt eine Antwort. Sie lautet: nein.', 'Mitte, erste Reihe, leicht links vom Turm. Rechts spritzt es.'] },
      { ort: 'park-hafenhotel.hotelbar', platz: 'sitz', nr: 9, als: { hand: 'tasche' }, tut: 'belegt in der Hotelbar das Fenster zur Abendshow', spruch: ['Bei Regen ist die erste Reihe innen. Das wissen nur wir und jetzt leider auch du.', 'Vier Plätze, zwei Taschen, ein Fenster. Mehr ist hier nicht frei. Dafür habe ich gesorgt.'] }]],
    ['20:10', { ort: 'park-hafenhotel.hotelbar', platz: 'sitz', nr: 9, als: { hand: 'glas', handFarbe: '#F0C23C' }, tut: 'erzählt an der Hotelbar, dass sie ganz vorn saß', spruch: ['Ganz vorn. Wir haben die Tropfen gezählt. Es waren unsere.', 'Morgen wieder. Ich habe schon mit dem Stuhl gesprochen. Mit dem Mann vom Stuhl.'] }],
    ['22:45', { weg: true }],
  ], [
    { ab: '10:15', bis: '20:10', ort: 'park.verteilerplatz', als: { hand: 'tasche' }, wenn: { ereignis: 'sicherheit-raeumung' }, tut: 'lässt sich bei der Räumung nicht räumen', spruch: ['Ich hatte reserviert. Man räumt keine Reservierung.', 'Alle sollen raus. Alle. Ich habe gefragt, ob das auch für uns gilt. Sie haben Alle gesagt.'] },
  ]),
  vorweg: [
    { wenn: [war(MA, 'gesessen', 1)], einmal: 'tag', sagt: 'Gestern saß jemand bei uns in der ersten Reihe. Man hat uns heute beim Frühstück gegrüßt. Ihr könnt wiederkommen.', wirkung: { ruf: { kraemer: 2 } }, wahl: maitaWahl },
    { wenn: [k => k.s.merk[MA]?.taschen > 0 && k.l.min >= 1020, { bei: KAI }], einmal: 'tag', sagt: 'Heute sind es acht Stühle. Für vier Personen, zwei Taschen und eine Erfahrung.', wahl: maitaWahl },
    { wenn: stoert('stromausfall'), einmal: 'tag', sagt: 'Das Licht ist aus. Überall. In der ersten Reihe sieht man auch im Dunkeln am besten nichts.', wahl: maitaWahl },
    { wenn: stoert('gewitter'), einmal: 'tag', sagt: 'Bei Gewitter fällt die Show aus? Ich habe reserviert! Mit wem kann man da reden? Mit dem Wetter?', wahl: maitaWahl },
  ],
  nah: [
    { wenn: { bei: KAI, zeit: REIHENZEIT }, r: 3.5, sagt: ['Hier ist besetzt!', 'Das sind unsere. Alle.'] },
    { r: 2.5, sagt: ['Ach. Ihr auch hier? In welchem Stock?', 'Wir sind ja als VIPs da. Nur so.'] }],
  plausch: [['Ist der Platz noch frei?', 'Nein.', 'Und der daneben?', 'Da steht die Tasche.'], ['Jörg, sag nichts.', 'Ich wollte nur sagen, was der Stuhl …', 'Jörg.'], { wenn: { bei: 'park-hafenhotel.hotelbar' }, zeilen: ['Wir saßen ganz vorn.', 'Ich weiß. Ich saß dahinter.', 'Eben.'] }],
});

// ---------- Statisten ----------
const jana = figur({
  id: JA, name: 'Jana', bild: bild('jana'), bilder: bilder('jana-sitzt'), zeigName: true, tags: ['kraemer'], sonst: 'Moment. Noch mal. Mit Turm.', wahl: [{ text: 'Soll ich euch fotografieren?', wenn: { einmal: 'bekannte-jana' }, sagt: 'Ja! Nein, von weiter unten. Nein, noch weiter. Leg dich mal hin.', wirkung: { einmal: 'bekannte-jana', laune: 2, ruf: { kraemer: 1 }, effekt: { art: 'blitzt' } } }, TSCHUESS],
  tag: plan([['05:30', { weg: true }],
    ['10:15', { ort: 'park.hansaplatz', tut: 'macht am Hansaplatz vierzig Bilder von einem Laternenpfahl', spruch: ['Das Licht ist gerade gut. Seit einer Stunde.', 'Vierzig Bilder. Eins davon ist ein Bild.'] }],
    ['12:00', { ort: 'park.dorfplatz', tut: 'filmt sich im Schnee', spruch: ['Der Schnee ist künstlich. Ich nicht. Das muss man dazusagen.', 'Nicht durchs Bild laufen. Zu spät. Na gut, bleib.'] }],
    ['14:30', { ort: 'park.tempelplatz', platz: 'sitz', nr: 1, als: { ansicht: 'sitzt' }, tut: 'sitzt am Tempelplatz und wartet auf das Laden der Bilder', spruch: ['Vier Prozent. Das Netz ist schlecht. Ein Mann mit Kamera hat gesagt, zwei Schritte links.', 'Papa erklärt wieder was. Ich hab Kopfhörer drin. Ohne Musik.'] }],
    ['18:20', [{ ort: KAI, platz: 'aussicht', nr: 1, wenn: SCHOEN, mit: MA, tut: 'filmt die Abendshow, bevor sie anfängt', spruch: ['Erste Reihe. Mama hat sechs Stühle. Es ist mir so peinlich. Der Blick ist super.', 'Ich film nur den Anfang. Den Rest denkt man sich.'] }, { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 11, als: { ansicht: 'sitzt' }, tut: 'schneidet in der Hotelhalle ihr Video', spruch: ['Regen ist auch Inhalt.', 'Zwölf Sekunden. Für zwei Stunden Arbeit. Das ist normal.'] }]],
    ['20:15', { weg: true }]]),
  nah: [{ r: 2, sagt: 'Kurz aus dem Bild? Danke.' }],
});
const finn = figur({
  id: FI, name: 'Finn', bild: bild('finn'), bilder: bilder('finn-sitzt'), zeigName: true, tags: ['kraemer'], sonst: '…', wahl: [{ text: 'Und, gefällt es dir?', sagt: ['Geht.', 'Ja. Glaub schon.', 'Hm.'] }, TSCHUESS],
  tag: plan([['05:30', { weg: true }],
    ['11:00', { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 11, als: { ansicht: 'sitzt' }, tut: 'ist wach', spruch: ['Morgen. … Ist noch Morgen?', 'Hier gibt es Netz. Mehr brauch ich nicht.'] }],
    ['13:30', { ort: 'park-expeditionscafe.gastraum', platz: 'sitz', nr: 8, als: { ansicht: 'sitzt' }, tut: 'isst zwei Portionen und sagt nichts', spruch: ['Schmeckt.', 'Papa hat gesagt, was es kostet. Schmeckt trotzdem.'] }],
    ['15:15', { ort: 'park.kontorhaus', tut: 'steht da', spruch: ['Ich warte.', 'Auf nichts Bestimmtes.'] }],
    ['18:20', [{ ort: KAI, platz: 'aussicht', nr: 1, wenn: SCHOEN, mit: MA, tut: 'sitzt in der ersten Reihe und sieht aufs Handy', spruch: ['Ist die Show schon?', 'Ich guck gleich hoch.'] }, { ort: 'park-hafenhotel.lobby', platz: 'sitz', nr: 12, als: { ansicht: 'sitzt' }, tut: 'sitzt wieder in der Hotelhalle', spruch: ['Regnet.', 'Hm.'] }]],
    ['20:15', { weg: true }]]),
  nah: [{ r: 1.8, sagt: 'Hi.' }],
});
export const KRAEMERS = [joerg, maita, jana, finn];
export const SITZEN = [MA, JO, JA, FI];
export const trocken = k => !!k.l.wetter?.schoen; // dieselbe Bedingung wie im Tageslauf
export const kraemerAkt = {
  'bekannte-reihe': { form: 'dauer', name: 'Abendshow in der ersten Reihe', text: 'Der Leuchtturm geht aus. Alle werden still. Jörg fast.', ort: KAI, haltung: 'sitzt', min: 18, sek: 14, blick: 'park.leuchtturm', wenn: [platzFrei, { zeit: ['19:15', '19:45'] }], sperre: 'Die erste Reihe hat Maita reserviert.', wirkt: { laune: 40, erholung: 20 },
    ende: [merkTag(MA, 'gesessen'), { wirkung: { ruf: { kraemer: 2 }, sammle: { 'bekannte-album': 'bekannte-a-reihe' }, tagebuch: 'Die Abendshow aus der ersten Reihe gesehen. Zwischen Jörg und einer Tasche.' } }] },
};
