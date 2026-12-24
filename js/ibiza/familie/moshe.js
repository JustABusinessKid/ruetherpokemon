// Ibiza-Welt, Paket „familie“, Punkt 5 (zweite Hälfte): Moshe steht in der Lobby und verkauft Ferienwohnrechte. Ein richtiges Verkaufs-
// gespräch über fünf Stufen (Türöffner, Angebot, Kleingedrucktes, Countdown, Anruf beim Chef): Man kann hereinfallen, ihn abwimmeln oder
// es gegen ihn wenden. Alles hat Folgen: Sats, Nebenkosten jeden Morgen, Merker, Ruf und was er beim nächsten Mal sagt.
// Witze gehen nur über das Geschäft und das Genre (Countdown seit Jahren, Versand aus Zypern, 4,9 von 5). Sein Seminar im Saal Es Vedrà
// (Ereignis strand-seminar) gehört dem Paket „strand“, hier steht er dann nur auf der Bühne.
import { wirke } from '../kern.js';
import { plan, figur, SCHOEN, REGEN, FLUT, NACHFLUT, NASS, an, war, merkTag, TSCHUESS } from './hilfe.js';

const MO = 'familie-moshe';
const EIGEN = { hat: 'familie-wohnrecht' }; // die Gruppe ist Eigentümer
const ZURUECK = { wirkung: { sammle: { 'familie-album': 'familie-a-zurueck' } } };
const kauf = (preis, text = 'Unterschreiben') => ({ text: `${text} (${preis} Sats)`, kostet: { sats: preis }, dauert: 5, zeige: 'immer', pleite: 'Moshe sieht dein Konto. „Wir machen auch Raten.“ Er sieht noch mal hin. „Nein. Machen wir nicht.“',
  sagt: 'Herzlichen Glückwunsch! Woche 47 gehört Ihnen. Jedes Jahr. Ob Sie wollen oder nicht.',
  wirkung: [{ wirkung: { gib: { 'familie-wohnrecht': 1 }, flag: { 'familie-vermittler': true }, merke: { bezahlt: preis, heiss: 0 }, ruf: { familie: -2 }, laune: 4, effekt: { art: 'fliegt', was: 'brief', n: 5, r: 2 }, ton: 'coin', sammle: { 'familie-album': 'familie-a-eigentum' }, tagebuch: `Ein Ferienwohnrecht gekauft. Woche 47, ${preis} Sats. Im Kleingedruckten steht noch mehr.` } }] });
// Abwimmeln: Je Stufe schwerer oder leichter; wer den Prospekt gelesen hat, breite Schultern oder einen klaren Kopf hat, kommt eher weg
const nein = (text, basis, gut, schlecht, weiter) => ({ text, chance: { kunst: 'ausdauer', basis, zustand: { betrunken: -0.3, voll: -0.45, angeheitert: -0.1, 'familie-breit': 0.2, verkatert: 0.1 }, traegt: { sonnenbrille: 0.1, 'familie-stirnband': 0.1 }, hat: { 'familie-rechnung': 0.15 }, ruf: { personal: 0.004 } },
  gut: { sagt: gut, wirkung: [{ wirkung: { merke: { nein: '+1' }, laune: 5, tagebuch: 'Moshe abgewimmelt.' } }, { wirkung: merkTag(MO, 'neinTag') }, { wenn: { merk: { nein: 3 } }, wirkung: { sammle: { 'familie-album': 'familie-a-nein' }, ruf: { personal: 2 } } }] },
  schlecht: { sagt: schlecht, weiter, wirkung: { dauert: 4 } } });

const mosheWahl = [
  { text: 'Worum geht es denn?', wenn: { nicht: EIGEN }, weiter: 'tuer' },
  { ...nein('Kein Interesse.', 0.35, 'Kein Interesse, notiert. Morgen ist ein neuer Tag. Das Angebot ist dann das alte.', 'Kein Interesse, das sagen alle Millionäre am Anfang.', 'tuer'), wenn: { nicht: EIGEN, einmal: 'familie-moshe-nein' }, wirkung: { einmal: 'familie-moshe-nein' } },
  { text: 'Christian hat das mal durchgerechnet.', wenn: { hat: 'familie-rechnung' }, weiter: 'konter' },
  { text: 'Ich will mein Geld zurück.', wenn: { hat: 'familie-wohnrecht', einmal: 'familie-reklamation' }, wirkung: { einmal: 'familie-reklamation' }, weiter: 'widerruf' },
  { text: 'Was bringt mir das Wohnrecht eigentlich?', wenn: { hat: 'familie-wohnrecht', nicht: { flag: 'familie-wohnrecht-plus' } }, weiter: 'upgrade' },
  { text: 'Ich hab Ihnen jemanden geschickt. Meine Provision?', wenn: { merk: { prov: 1 } }, sagt: 'Ein Herr mit drei Spielkonsolen. Er hat nicht einmal nach dem Fenster gefragt. Hier. Sie haben Talent. Leider.', wirkung: { merke: { prov: 0 }, sats: 400, ruf: { familie: -1 }, tagebuch: 'Provision von Moshe kassiert. Für Micha. Das bleibt unter uns.' } },
  { text: 'Einen Prospekt, bitte.', wenn: { nicht: { hat: 'familie-prospekt' } }, sagt: 'Hochglanz. Nicht ins Kleingedruckte sehen, das verdirbt den Glanz.', wirkung: { gib: { 'familie-prospekt': 1 } } },
  { text: 'Ich hole die Security.', wenn: { ruf: { personal: 4 }, einmal: 'familie-moshe-security' }, sagt: 'Nicht nötig, nicht nötig. Ich gehe ja schon. Zwei Meter weiter.', wirkung: { einmal: 'familie-moshe-security', komm: ['security'], ruf: { personal: 1 }, laune: 3, merke: { sauer: 1 } } },
  TSCHUESS,
];

const moshe = figur({
  id: MO, name: 'Moshe', gesicht: 'moshe', rahmen: '#F2C94C', tags: ['verkaeufer'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, hand: 'klemmbrett' },
  tag: plan([
    ['05:30', { weg: true }],
    ['08:00', { ort: 'lobby-palace.eingang', als: { hand: 'schild', handFarbe: '#F2C94C' }, tut: 'baut am Eingang sein Schild auf', spruch: ['Nur noch drei Stück! Das Schild ist neu. Die drei Stück sind die von letztem Jahr.', 'Früh aufbauen, früh verkaufen. Vor dem Kaffee unterschreiben die Leute am schnellsten.'] }],
    ['09:30', { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', tut: 'berät in der Sitzgruppe', spruch: ['Setzen Sie sich. Der Stuhl ist gratis. Alles andere erkläre ich Ihnen.', 'Über tausend zufriedene Eigentümer. Die Bewertung: 4,9 von 5. Die 0,1 hat keiner gelesen.'] }],
    ['10:30', [
      { ort: 'lobby-palace.rezeption', wenn: an('mo'), tut: 'passt am Anreisetag die Neuen ab', spruch: ['Montag ist Anreise. Die Leute haben noch Geld und keinen Sonnenbrand. Die beste Stunde der Woche.', 'Willkommen! Sie haben gewonnen. Was, das klären wir im Sitzen.'] },
      { ort: 'garten-palace', wenn: an('sa', 'schoen'), als: { hand: 'schild', handFarbe: '#F2C94C' }, tut: 'führt samstags die Besichtigung durch den Garten', spruch: ['Rechts sehen Sie, was man vom Studio aus nicht sieht. Dafür kommen Sie hier jederzeit her. Zu den Öffnungszeiten.', 'Besichtigung. Wir besichtigen den Garten. Das Studio ist gerade belegt. Von Putzmitteln.'] },
      { ort: 'platz-lobby-west', wenn: SCHOEN, tut: 'verkauft vor der Lobby in der Sonne', spruch: ['Das Angebot endet in neun Minuten achtundfünfzig. Seit Jahren.', 'Sehen Sie das Meer? Von Ihrem Studio aus auch nicht. Aber die Luft ist dieselbe.'] },
      { ort: 'kongress.foyer', platz: 'theke', wenn: REGEN, tut: 'verkauft im Kongress-Foyer an die, die Schutz suchen', spruch: ['Bei Regen kommen sie von selbst. Und sie können nicht weg. Ideale Bedingungen.', 'Nass? Ein Eigentümer ist nie nass. Ein Eigentümer hat ein Dach. In Woche 47.'] },
      { ort: 'lobby-palace.sitzgruppe', platz: 'sitz', wenn: FLUT, als: { hand: 'schirm', handFarbe: '#F2C94C' }, tut: 'verkauft Wohnungen mit direktem Wasserzugang', spruch: ['Wasser bis zur Tür! Andere zahlen dafür extra. Bei uns heißt das heute Uferlage.', 'Das Hochwasser steigt. Die Preise auch. Das hängt nicht zusammen, aber sagen Sie es weiter.'] },
      { ort: 'lobby-palace.eingang', wenn: NACHFLUT, tut: 'nennt den Wasserschaden eine Kernsanierung', spruch: ['Frisch gespült. Kernsaniert. Einmal gründlich durchgelüftet. Das Studio ist wie neu.', 'Feuchte Wände sind kein Mangel. Das ist Raumklima.'] }]],
    ['13:00', { ort: 'lobby-palace.piacere', platz: 'theke', als: { hand: 'handy' }, tut: 'macht an der Kaffee-Ecke Mittag', spruch: ['Ich esse nichts. Ich verkaufe das Gefühl, satt zu sein.', 'Kaffee geht aufs Haus. Das Haus geht auf Raten.'] }],
    ['14:30', { ort: 'lobby-palace.eingang', platz: 'sitz', als: { hand: 'handy' }, tut: 'telefoniert mit der Zentrale in Limassol', spruch: ['Limassol fragt nach den Zahlen. Ich sage: steigend. Er fragt, welche. Ich lege auf.', 'Schreiben Sie CODE auf den Zettel. Ich weiß auch nicht, warum. Es funktioniert.'] }],
    ['16:00', [{ ort: 'strand-palace', platz: 'verkauf', wenn: SCHOEN, tut: 'verteilt am Strand Prospekte', spruch: ['Am Strand sind die Leute entspannt. Entspannte Leute lesen kein Kleingedrucktes.', 'Neben mir verkauft einer Tücher. Der hat wenigstens Tücher.'] },
      { ort: 'lobby-palace.lounge', tut: 'hält in der Lounge eine Beratung für einen', spruch: ['Exklusive Beratung. Heute sogar sehr exklusiv. Es ist keiner da.', 'Setzen Sie sich ans Fenster. Da hat man etwas zu sehen, während ich rede.'] }]],
    ['18:00', { ort: 'lobby-palace.rezeption', platz: 'theke', tut: 'verhandelt mit der Rezeption über seinen Stehplatz', spruch: ['Die Rezeption sagt, ich stehe hier ohne Genehmigung. Ich sage, ich stehe hier mit Leidenschaft.', 'Man hat mich gebeten zu gehen. Ich gehe. Im Kreis.'] }],
    ['19:00', { ort: 'lobby-palace.eingang', als: { hand: 'schild', handFarbe: '#F2C94C' }, tut: 'fängt die Leute nach dem Abendessen ab', spruch: ['Nach dem Essen sind alle großzügig. Vor allem die mit dem dritten Glas.', 'Guten Abend! Sie sehen aus wie jemand, der morgen Eigentümer ist.'] }],
    ['20:30', { ort: 'savina.savina', platz: 'theke', als: { hand: 'glas' }, tut: 'rechnet an der Bar vom White Island den Tag ab', spruch: ['Drüben kennt man mich schon. Hier noch nicht. Das ist der Vorteil von zwei Hotels.', 'Verkauft: null. Fast verkauft: elf. Fast ist in meiner Branche eine Kennzahl.', 'Ein Berater trinkt nie allein. Setzen Sie sich. Nein? Dann trinke ich allein.'] }],
    ['22:15', { weg: true }],
  ], [
    { ab: '08:00', bis: '22:15', ort: 'kongress.es-vedra', platz: 'buehne', was: 'rednerpult', als: { bewegt: 'winkt' }, wenn: { ereignis: 'strand-seminar' }, tut: 'hält im Saal Es Vedrà sein Seminar', spruch: ['Das Seminar ist kostenlos. Der Ausgang ist am Ende, hinter dem Verkaufstisch.', 'Regel eins des Reichtums: Sitzen bleiben. Regel zwei kommt nach der Kaffeepause.'] },
    { ab: '08:00', bis: '20:30', ort: 'vorfahrt-palace', als: { hand: 'schild', handFarbe: '#F2C94C' }, wenn: { ereignis: 'weltlauf-reisebus' }, tut: 'empfängt den Reisebus mit Prospekten', spruch: ['Fünfzig Leute, ein Bus, ein Ausgang. So stelle ich mir Urlaub vor.', 'Ich stehe genau zwischen Bus und Rezeption. Das ist kein Zufall, das ist Lage.'] },
    { ab: '08:00', bis: '22:15', ort: 'lobby-palace.eingang', wenn: { ereignis: 'weltlauf-feueralarm' }, tut: 'verkauft beim Feueralarm am Notausgang', spruch: ['Bleiben Sie ruhig! Und unterschreiben Sie hier. Danach gehen wir alle geordnet hinaus.', 'Alle Gäste an einem Ort. Ich sollte öfter Alarm haben.'] },
    { ab: '08:00', bis: '22:15', ort: 'lobby-palace.sitzgruppe', wenn: { ereignis: 'weltlauf-stromausfall' }, tut: 'verkauft im Dunkeln weiter', spruch: ['Im Dunkeln sieht das Studio genauso aus wie auf dem Bild.', 'Kartenzahlung geht gerade nicht. Bar geht immer. Unterschrift auch, zeigen Sie mal die Hand.'] },
  ]),
  vorweg: [
    { wenn: { merk: { viktor: 1 } }, einmal: 'immer', sagt: 'Sie haben mir den Herrn Viktor geschickt. Er hat mir die Börse erklärt. Von außen. Vier Stunden. Ich habe ihm am Ende Geld angeboten, damit er geht. Hier ist dasselbe für Sie, damit er nicht wiederkommt.', wirkung: { merke: { viktor: 2 }, sats: 600, laune: 8, ruf: { familie: 1 }, sammle: { 'familie-album': 'familie-a-viktor' }, tagebuch: 'Viktor hat Moshe die Börse erklärt. Moshe hat bezahlt, damit es aufhört.' } },
    { wenn: { flag: 'familie-wohnrecht-joerg' }, einmal: 'immer', sagt: 'Ihr Bekannter, der Apotheker, war hier. Er hat nach Woche 48 gefragt. Von sich aus! Ich habe zwanzig Jahre auf so einen gewartet. Ihre Provision.', wirkung: { sats: 500, tagebuch: 'Jörg will auch noch Woche 48. Moshe ist gerührt.' } },
    { wenn: { merk: { konter: 1 }, nicht: { hat: 'familie-wohnrecht' } }, sagt: ['Nicht so laut, bitte. Wir sind doch Kollegen. Sehen Sie mich einfach nicht an.', 'Sie schon wieder. Ich habe Pause. Ab jetzt. Immer, wenn Sie kommen.'], wahl: [
      { text: 'Wie laufen die Geschäfte?', wenn: { einmal: 'familie-schweigen' }, sagt: 'Besser, solange Sie nichts sagen. Hier. Für den Kaffee. Einen teuren.', wirkung: { einmal: 'familie-schweigen', sats: 60 } },
      { text: 'Ich hab Ihnen jemanden geschickt. Meine Provision?', wenn: { merk: { prov: 1 } }, sagt: 'Sie rechnen mir das Geschäft kaputt und schicken mir Kundschaft? Sie sind gut. Zu gut. Nehmen Sie.', wirkung: { merke: { prov: 0 }, sats: 400, ruf: { familie: -1 } } }, TSCHUESS] },
    // Wer im Kongresszentrum bei Kevin unterschrieben hat (Merker strand-stufe), hat Woche 47 schon einmal
    { wenn: { flag: { 'strand-stufe': 1 }, nicht: { hat: 'familie-wohnrecht' } }, einmal: 'immer', sagt: 'Herr Partner! Woche 47 mit Blick auf den Lieferhof, gekauft im Seminar. Darf ich Ihnen dazu etwas Passendes anbieten? Woche 47. Mit ruhiger Innenlage.', wahl: [
      { text: 'Das ist dieselbe Woche.', chance: { basis: 0.5, zustand: { betrunken: -0.25 }, traegt: { schick: 0.1 } }, gut: { sagt: 'Das ist in elf Jahren keinem aufgefallen. Hier, 400 Sats. Für Ihr gutes Auge. Und für Ihren geschlossenen Mund.', wirkung: { sats: 400, laune: 6, tagebuch: 'Moshe verkauft Woche 47 im Seminar und in der Lobby. 400 Sats dafür, dass wir es nur hier hineinschreiben.' } },
        schlecht: { sagt: 'Eben! Vormittags wohnen Sie hinten, nachmittags innen. Das nennt man Vielfalt.', wirkung: { merke: { heiss: 1 } } } }, ...mosheWahl] },
    { wenn: { hat: 'familie-wohnrecht', merk: { besen: 1 } }, einmal: 'immer', sagt: 'Herr Eigentümer! Sie haben das Studio gefunden? Von innen? Das macht sonst keiner. Setzen Sie sich. Bitte. Leise.', wahl: mosheWahl },
    { wenn: { hat: 'familie-wohnrecht' }, einmal: 'tag', sagt: ['Herr Eigentümer! Gut geschlafen? Nicht in Ihrem Studio, hoffe ich. Es ist ja nicht Woche 47.', 'Mein Lieblingseigentümer! Die Nebenkosten sind angekommen? Bei mir auch.'], wahl: mosheWahl },
    { wenn: [war(MO, 'neinTag', 1)], einmal: 'tag', sagt: 'Gestern haben Sie Nein gesagt. Ein Nein ist ein Ja, das noch schläft. Guten Morgen!', wahl: mosheWahl },
    { wenn: { merk: { sauer: 1 } }, einmal: 'immer', sagt: 'Die Security. Wegen mir. Ich habe dem Mann eine Garage angeboten, er überlegt noch.', wahl: mosheWahl },
    { wenn: [{ nicht: { merk: { n: 1 } } }], einmal: 'immer', sagt: 'Einen Moment! Sie haben so etwas im Gesicht. Eigentum. Das steht Ihnen. Kennen wir uns? Nein? Dann kennen Sie auch das Angebot noch nicht.', wahl: mosheWahl },

    // Stufe 1: der Türöffner. Jede Antwort ist die richtige, sie ändert nur, wie heiß er wird
    { id: 'tuer', nur: true, sagt: 'Drei Minuten. Eine einfache Frage: Wie oft machen Sie Urlaub?', wahl: [
      { text: 'Einmal im Jahr.', weiter: 'angebot', dauert: 3, wirkung: { merke: { heiss: 1 } }, sagt: 'Einmal! Und jedes Mal zahlen Sie. Wer besitzt, zahlt nur noch immer.' },
      { text: 'Seit Tagen. Es hört nicht auf.', weiter: 'angebot', dauert: 3, wirkung: { merke: { heiss: 2 } }, sagt: 'Dann wohnen Sie ja quasi schon hier. Es fehlt nur noch die Unterschrift.' },
      nein('Nie. Ich hab gar keinen Urlaub.', 0.45, 'Kein Urlaub. Hm. Dann … dann wünsche ich Ihnen gute Besserung.', 'Gerade dann! Man braucht ein Ziel, zu dem man nicht kommt.', 'angebot')] },
    // Stufe 2: das Angebot
    { id: 'angebot', nur: true, sagt: 'Woche 47. Studio Palace Superior, ruhige Innenlage, für immer Ihres. Listenpreis 9.000 Sats. Für Sie, weil Sie mir sympathisch sind: 3.000.', wahl: [
      kauf(3000),
      { text: 'Woche 47? Das ist November.', weiter: 'klein', dauert: 4, sagt: 'Nebensaison! Sie haben die ganze Insel für sich. Es hat ja sonst nichts offen.' },
      { text: 'Zu teuer.', weiter: 'countdown', dauert: 4 },
      { text: 'Mein Begleiter war Vice President. Christian?', wenn: { team: 'christian' }, sagt: 'Vice President? Von einer Bank? … Dann kennt er das Modell ja. Ich gehe direkt auf den Kollegenpreis.', weiter: 'chef', dauert: 4 },
      { text: 'Hildegard, was sagst du dazu?', wenn: { team: 'hildegard' }, chance: 0.9, dauert: 5, gut: { sagt: 'Hildegard sagt: „Junger Mann, haben Sie heute schon was gegessen?“ Moshe hat nichts gegessen. Moshe setzt sich hin. Das Gespräch ist vorbei.', wirkung: [{ wirkung: { merke: { nein: '+1' }, ruf: { familie: 2 }, laune: 6, tagebuch: 'Hildegard hat Moshe mit einer Stulle zum Schweigen gebracht.' } }, { wirkung: merkTag(MO, 'neinTag') }] }, schlecht: { sagt: 'Hildegard fragt, ob Bettwäsche dabei ist. Moshe sagt: „Selbstverständlich gegen Aufpreis.“', weiter: 'countdown' } }] },
    // Stufe 3: das Kleingedruckte. Wer den Prospekt gelesen hat, findet die Stelle sofort
    { id: 'klein', nur: true, sagt: 'Kleingedrucktes? Das ist nur klein, damit es nicht stört. Fragen Sie ruhig.', wahl: [
      { text: 'Seite vier, Absatz neun: „Fenster nicht enthalten.“', wenn: { flag: 'familie-kleingedruckt' }, sagt: 'Sie haben … gelesen. Das ist mir seit 2011 nicht passiert. Moment, ich muss jemanden anrufen.', wirkung: { merke: { heiss: 0 } }, weiter: 'chef', dauert: 4 },
      { text: 'Hat das Studio ein Fenster?', sagt: 'Es hat eine Aussicht. Auf ein Fenster. Im Lichthof, gegenüber.', weiter: 'countdown', dauert: 4 },
      { text: 'Was kostet es pro Jahr extra?', sagt: 'Nur die Nebenkosten. Die sind so nebenbei, die merken Sie erst morgens.', weiter: 'countdown', dauert: 4 },
      nein('Das klingt nach einem Besenschrank.', 0.4, 'Wer hat Ihnen … Einen schönen Tag noch! Der Ausgang ist dort. Schnell.', 'Ein Studio mit Reinigungskonzept, sagen wir dazu.', 'countdown')] },
    // Stufe 4: der Countdown
    { id: 'countdown', nur: true, sagt: 'Nur heute, nur jetzt: 1.800. Sehen Sie die Uhr? Neun Minuten achtundfünfzig. Danach ist das Angebot weg, und mit ihm Ihre Zukunft.', wahl: [
      kauf(1800, 'Schnell unterschreiben'),
      { text: 'Die Uhr ist aufgemalt.', sagt: 'Aufgemalt, damit sie nicht stehen bleibt. Das ist Qualität. Aber gut. Sie sind ein harter Verhandler. Ich rufe den Chef an.', weiter: 'chef', dauert: 4, wirkung: { laune: 2 } },
      { text: 'Warten wir die zehn Minuten doch ab.', wenn: { einmal: 'familie-moshe-warten' }, sagt: 'Abwarten. Zu zweit. … Wissen Sie, das hat noch nie jemand gemacht.', wirkung: { einmal: 'familie-moshe-warten' }, tun: { aktivitaet: 'familie-moshe-warten' } },
      nein('Ich muss weg. Meine Liege wird kalt.', 0.4, 'Eine Liege! Mieten Sie die etwa? … Er ist weg. Sie sind immer so schnell weg.', 'Eine Liege! Bei uns besitzen Sie eine. Halb. In Woche 47.', 'chef')] },
    // Stufe 5: der Anruf beim Chef
    { id: 'chef', nur: true, sagt: 'Er dreht sich um und spricht in seine leere Hand. „Ja, Chef. Nein, Chef. Er weint gleich, Chef.“ Dann: 900 Sats. Letztes Wort. Die Zentrale weint. Auf Raten.', wahl: [
      kauf(900, 'Na gut. Unterschreiben'),
      { text: 'Geben Sie mir mal den Chef.', dauert: 4, chance: { basis: 0.55, zustand: { betrunken: -0.2, 'familie-breit': 0.2 }, traegt: { sonnenbrille: 0.1 } }, wirkung: { einmal: 'familie-moshe-nein' },
        gut: { sagt: 'Du nimmst Moshes Hand und sprichst hinein. „Hallo, Chef? Er ist gefeuert.“ Moshe sieht die Hand an. Lange. Dann steckt er dir etwas zu, damit das keiner erfährt.', wirkung: [{ wirkung: { merke: { nein: '+1' }, sats: 250, laune: 10, sammle: { 'familie-album': 'familie-a-chef' }, tagebuch: 'Mit Moshes Hand telefoniert und ihn gefeuert.' } }, { wirkung: merkTag(MO, 'neinTag') }] },
        schlecht: { sagt: 'Er hält dir die Hand ans Ohr. Es rauscht. „Er sagt, 900 ist sein letztes Wort.“ Irgendwie hast du genickt.', weiter: 'genickt' } },
      nein('Endgültig nein.', 0.7, 'Ein starkes Nein. Darf ich das zitieren? Kundenstimme, 4,9 von 5.', 'Endgültig ist ein großes Wort. Der Stift ist klein. Hier.', 'genickt')] },
    { id: 'genickt', nur: true, sagt: 'Ein Nicken ist nach zypriotischem Prospektrecht eine Reservierung. Die kostet 150. Oder Sie nehmen gleich alles.', wahl: [
      kauf(900, 'Dann eben alles'),
      { text: 'Reservierung bezahlen (150 Sats)', kostet: { sats: 150 }, pleite: 'Dafür reicht es nicht. Moshe seufzt und schenkt dir einen Kugelschreiber ohne Mine.', zeige: 'immer', sagt: 'Reserviert! Verfällt um Mitternacht. Das Geld verfällt sofort.', wirkung: { merke: { nein: 0 }, laune: -5, tagebuch: '150 Sats für eine Reservierung bezahlt, die um Mitternacht verfällt.' } },
      { text: 'Wegrennen', sagt: 'Rennen Sie ruhig! Die Tür dreht sich. Sie kommen wieder hier raus!', wirkung: { ruf: { personal: -1 }, laune: 1, erholung: -3 } }] },

    // Nach dem Kauf: noch eine Woche dazu, zurückgeben oder den Bierdeckel auf den Tisch
    { id: 'upgrade', nur: true, sagt: 'Ruhe. Sicherheit. Einen Briefkasten in Limassol. Und jetzt neu: das Paket Plus. Mit Fenster. Also mit einem Bild von einem Fenster. 1.200 Sats.', wahl: [
      { text: 'Paket Plus nehmen (1.200 Sats)', kostet: { sats: 1200 }, zeige: 'immer', pleite: 'Dafür reichen deine Sats nicht. Moshe wartet. Er kann das.', sagt: 'Das Fenster kommt per Post. Versand aus Zypern, das dauert. Die Nebenkosten sinken dafür. Auf dem Papier.', wirkung: { flag: { 'familie-wohnrecht-plus': true }, laune: -2, ruf: { familie: -1 }, tagebuch: 'Paket Plus gekauft: ein Bild von einem Fenster.' } },
      { text: 'Kann ich das weiterverkaufen?', sagt: 'Jederzeit! Suchen Sie jemanden, der sich für etwas Besseres hält und gern davon erzählt. Sie kennen da niemanden, oder?', wirkung: { flag: { 'familie-vermittler': true } } },
      { text: 'Schon gut.' }] },
    { id: 'widerruf', nur: true, sagt: 'Zurück? Das Wort steht nicht im Vertrag. Rückgabe ausgeschlossen, Versand aus Zypern.', wahl: [
      { text: 'Ich war drin. Es ist ein Besenschrank.', wenn: { merk: { besen: 1 } }, dauert: 5, chance: { basis: 0.8, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Pst! Da drüben stehen Kunden. Hier, alles zurück. Und Sie haben nie einen Besen gesehen.', weiter: 'erstattet' }, schlecht: { sagt: 'Ein Studio mit Besen. Vollausstattung! Andere zahlen für die Reinigung extra.', wirkung: { laune: -4 } } },
      { text: 'Dann beschwere ich mich an der Rezeption.', dauert: 10, chance: { kunst: 'ausdauer', basis: 0.25, ruf: { personal: 0.03 }, zustand: { betrunken: -0.2, 'familie-breit': 0.15 } }, gut: { sagt: 'Rezeption? Die mögen Sie da? … Gut. Die Hälfte. Und kein Wort.', weiter: 'halb' }, schlecht: { sagt: 'Gehen Sie nur. Die beschweren sich dort auch immer. Über mich. Wir haben schon einen eigenen Ordner.', wirkung: { laune: -4 } } },
      { text: 'Na gut. Ich behalte es.', sagt: 'Eine reife Entscheidung. Woche 47 freut sich auf Sie.' }] },
    { id: 'erstattet', nur: true, sagt: 'Laut Prospekt dauert eine Rückabwicklung sechs Monate. Es dauert drei Sekunden.', wirkung: [ZURUECK, { wirkung: k => rueck(k, 1) }] },
    { id: 'halb', nur: true, sagt: 'Die eine Hälfte kommt sofort. Die andere heißt Bearbeitung. Den Kugelschreiber darfst du behalten.', wirkung: [ZURUECK, { wirkung: k => rueck(k, 0.5) }] },
    { id: 'konter', nur: true, sagt: 'Ein Bierdeckel? Lassen Sie sehen. … Rendite plus 70 Prozent, minus Nebenkosten, minus Verwaltung, minus Bild vom Fenster …', wahl: [
      { text: 'Unterm Strich: minus 340 Prozent.', dauert: 5, chance: { basis: 0.65, zustand: { betrunken: -0.25, 'familie-breit': 0.1 }, traegt: { schick: 0.1 } }, gut: { sagt: 'Minus … Sagen Sie das nicht so laut! Wissen Sie was? Sie arbeiten ab sofort für mich. Vermittler. Hier ist ein Vorschuss, und der Bierdeckel bleibt bei mir.', wirkung: [{ wirkung: { nimm: { 'familie-rechnung': 1 }, merke: { konter: 1 }, flag: { 'familie-vermittler': true }, sats: 1200, laune: 10, ruf: { familie: 3, personal: 2 }, sammle: { 'familie-album': 'familie-a-konter' }, tagebuch: 'Moshe mit Christians Bierdeckel ausgekontert. Er wollte mich einstellen.' } }, { ...ZURUECK, wenn: EIGEN }, { wenn: EIGEN, wirkung: k => rueck(k, 1) }] },
        schlecht: { sagt: 'Moment, da steht ein Bierfleck. Mit Bierfleck sind es plus 340. Danke für das Rechenbeispiel, das kommt in den Prospekt.', wirkung: { nimm: { 'familie-rechnung': 1 }, laune: -5 } } },
      { text: 'Christian sagt, es ist ein Schneeballsystem.', sagt: 'Schneeball? Auf Ibiza? Hier schneit es nicht. Also kann es keins sein.', wirkung: { laune: 1 } },
      { text: 'Vergessen Sie es.', sagt: 'Schon geschehen. Ich vergesse beruflich.' }] },
  ],
  wahl: mosheWahl,
  sonst: ['Nur noch drei Stück. Seit Jahren.', 'Das Angebot endet gleich. Bleiben Sie ruhig noch.'],
  nah: [
    { wenn: { merk: { konter: 1 } }, r: 4, flieht: 5, einmal: 'besuch', sagt: 'Ich bin gar nicht da.' },
    { wenn: { hat: 'familie-wohnrecht' }, r: 4, sagt: 'Herr Eigentümer! Alles in Ordnung mit Woche 47?', wirkung: { laune: -1 } },
    { wenn: { zustand: ['betrunken', 'voll'] }, r: 5, kommt: true, sagt: 'Sie sehen entscheidungsfreudig aus!' },
    { wenn: { sats: 20000 }, r: 5, kommt: true, sagt: 'Einen Moment! Ihre Zimmernummer hat gewonnen!' },
    { wenn: { band: 'gold' }, sagt: 'Gold! Darf ich Sie Großkunde nennen?' },
    { wenn: { nicht: { band: 'blau' } }, sagt: 'Ohne Bändchen? Dann brauchen Sie erst recht Eigentum.' },
    { wenn: { hat: 'familie-rechnung' }, sagt: 'Was steht da auf dem Bierdeckel? Nein, zeigen Sie nicht.' },
    { wenn: { zustand: 'nass' }, sagt: 'Nass? In Woche 47 regnet es drinnen nicht. Selten.' },
    { wenn: { zustand: 'sonnenbrand' }, sagt: 'Unser Studio hat garantiert keine Sonne.' },
    { wenn: { traegt: { tag: 'schick' } }, sagt: 'So kleidet sich ein Eigentümer.' },
    { wenn: { team: 'viktor' }, r: 4, flieht: 4, sagt: 'Der Herr von der Börse! Ich hab gerade Pause.' },
    { wenn: { team: 'christian' }, sagt: 'Ein Kollege! Welche Branche? Auch Rendite?' },
    { wenn: { ereignis: 'weltlauf-hochzeit' }, sagt: 'Eine Hochzeit! Zwei Unterschriften auf einmal.' },
    { wenn: { zeit: ['19:00', '22:15'] }, sagt: 'Abendpreis! Derselbe wie morgens, nur mit Kerze.' },
    { r: 3, sagt: ['Nur noch drei Stück!', 'Eine Minute Ihrer Zeit. Oder zehn Jahre.', 'Sie sehen aus wie Woche 47.'], einmal: 'besuch' },
  ],
  plausch: [
    ['Haben Sie schon Eigentum?', 'I have a towel.', 'Damit fängt es an.'],
    ['Wie lange gilt das Angebot?', 'Neun Minuten achtundfünfzig.', 'Das stand gestern auch da.'],
    { wenn: { wetter: 'nass' }, zeilen: ['Suchen Sie ein Dach über dem Kopf?', 'Ich warte nur auf den Regen.', 'Das sagen alle. Dann kaufen sie.'] },
    { wenn: { bei: 'lobby-palace.rezeption' }, zeilen: ['Sie dürfen hier nicht verkaufen.', 'Ich verkaufe nicht. Ich schwärme.'] },
  ],
});
// Rückabwicklung: der gezahlte Preis (anteilig) kommt zurück, das Wohnrecht geht
function rueck(k, teil) {
  const m = (k.s.merk[MO] ||= {});
  wirke({ nimm: { 'familie-wohnrecht': 1 }, flagWeg: ['familie-wohnrecht-plus'], sats: Math.round((m.bezahlt || 900) * teil), laune: 6, tagebuch: teil === 1 ? 'Das Ferienwohnrecht zurückgegeben. Moshe hat alles bezahlt.' : 'Das Ferienwohnrecht zurückgegeben. Die Hälfte vom Geld ist wieder da.' }, k);
  delete m.bezahlt; delete m.besen;
}
export const mosheAkt = {
  'familie-moshe-warten': { form: 'dauer', name: 'Den Countdown abwarten', text: 'Ihr steht beide vor der aufgemalten Uhr. Neun Minuten achtundfünfzig. Keiner sagt etwas.', haltung: 'steht', min: 10, sek: 9, wirkt: { laune: -6 }, fertig: 'Die zehn Minuten sind um. Moshe malt die Uhr neu.',
    ende: [{ wirkung: { merkeBei: { [MO]: { nein: '+1' } }, ruf: { personal: 1 }, gib: { 'familie-prospekt': 1 }, tagebuch: 'Moshes Countdown abgewartet. Danach fing er von vorn an.' } }, { wirkung: merkTag(MO, 'neinTag') }], abbruch: { sagt: 'Moshe: „Drei Minuten mehr, und Sie hätten gewonnen!“' } },
};
// Das Eigentum: Woche 47 ist der Besenschrank im Lager des Personalbereichs. Wer hinfindet, hat etwas in der Hand.
export const moshePunkte = [{ id: 'familie-studio', ort: 'personal.lager', platz: 'geraet', was: 'kisten', name: 'Studio Palace Superior', zeichen: 'tuer', wenn: { hat: 'familie-wohnrecht' },
  rede: [{ sagt: 'An der Tür klebt ein Zettel: „Studio Palace Superior, Woche 47“. Dahinter: zwei Besen, ein Eimer, ruhige Innenlage. Das gehört dir.', wirkung: { merkeBei: { [MO]: { besen: 1 } }, tagebuch: 'Das Ferienwohnrecht besichtigt. Es ist ein Besenschrank. Mit Besen.' }, wahl: [
    { text: 'Probewohnen', wenn: { einmal: 'familie-probewohnen' }, sagt: 'Du stehst zehn Minuten zwischen den Besen. Es ist ruhig. Es ist wirklich sehr ruhig.', wirkung: { einmal: 'familie-probewohnen', erholung: 8, laune: -1, dauert: 10 } }, { text: 'Tür wieder zu' }] }] }];
export const moshes = [moshe];
