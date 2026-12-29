// Haunebu-Quests: Kommando-Engine (Draufsicht wie Commandos 2). Rein, ohne DOM, deterministisch mit rng.
// Raster in Kacheln, Positionen als Fließkomma (Kachelmitte = x+0.5), Richtungen in Radiant (0 = Osten, π/2 = Süden), Zeiten in ms.
// tick() mutiert den Zustand und liefert Events für die Darstellung (Positionen, Ziele, Dauern für Animationen).
import { findPath, castRay, lineOfSight, distField } from './path.js';
import { MISSION_BY_ID, pickSetup, buildSetup, seeded } from './missions.js';
import { EVENT_BY_ID } from './advent-missions.js';
import { ABILITIES, FIXED, params, abilityDef, canUse } from './abilities.js';
// >>> ibiza:missionen  Warum: Flut in Innenräumen, Tore, schwere Last, Böen, Haunebu (alles über Missionsdaten, beschrieben in flut.js)
import { flutStart, flutStep, flutTempo, flutTrocken, gegnerTempo, torLauf, koeder, treibtLos, dabei, vorher, haunebuDa, packen, runde, unsichtbar } from './flut.js';
// <<<
export { ABILITIES, POOLS, FIXED, params, EVENT_ABILITIES, abilityDef, canUse, eventPool } from './abilities.js';

// Gegner-Typen (Spec §5.3, v9 §2.1). sight/angle: Kegel in Kacheln/Grad, speed Kacheln/s, dps Nahkampf pro s.
// coffee: Kaffeepause bzw. Videodreh (Kegel aus) und danach koffeiniert; catches: 'kieser' | 'video' (Pause + Cutscene) | 'caught' (sofort Ende mit fine);
// bark: Sichtung macht Geräusch; whistle: Alarm-Schritt; fire: bemerkt brennende Bäume und läuft löschen.
export const ENEMY_TYPES = {
  pinguin: {
    name: 'Wachpinguin', sight: 5, angle: 90, speed: 2.2, hp: 60, dps: 6, sprite: 'q-pinguin',
    lines: { sus: ['Quäk?', 'Hat da wer gehustet?', 'Riecht nach Dosenbier ...'], alert: ['QUÄÄÄK! Eindringling!', 'Alarm! Die Münzen!'], calm: ['War wohl nur ein Eisbär.', 'Zurück zum Watscheln.'], wake: ['Wo ist mein Fisch?', 'Watt war dat denn?'] },
  },
  drohne: {
    name: 'Tachionen-Drohne', sight: 7, angle: 60, speed: 3.4, hp: 40, dps: 4, flying: true, sprite: 'q-drohne',
    lines: { sus: ['*surr* Unbekannter Hash?', '*piep?*'], alert: ['BIEP BIEP. Unbefugter Zugriff!', 'FEHLER 418: Rüther erkannt.'], calm: ['*surr* Fehlalarm.', 'Neustart abgeschlossen.'], wake: ['*rebootet*', 'Firmware 0.0.1 geladen.'] },
  },
  goebbels: {
    name: 'Goebbels', sight: 5, angle: 100, speed: 2.4, hp: 80, dps: 5, megafon: true, sprite: 'boss-goebbels',
    lines: { sus: ['Wer flüstert da ohne Megafon?', 'Das hab ich gehört!'], alert: ['*Megafon quietscht* ALAAARM!', '*Rückkopplung* ALLE HERKOMMEN!'], calm: ['Hmpf. Batterie leer.', 'Ich hab nur geübt.'], wake: ['Mein Megafon! Wo ist mein Megafon?'] },
  },
  himmler: {
    name: 'Himmler', sight: 4, angle: 140, speed: 1.8, hp: 70, dps: 5, clipboard: true, sprite: 'boss-himmler',
    lines: { sus: ['Das steht nicht auf meinem Klemmbrett.', 'Moment, ich zähle nach ...'], alert: ['Besuch ohne Formular! ALARM!', 'Das gibt einen Eintrag!'], calm: ['Ich hake das mal ab.', 'Strich gemacht. Weiter.'], wake: ['Wo war ich? Ach ja, Seite 412.'] },
  },
  detektiv: {
    name: 'Ladendetektiv', sight: 6, angle: 80, speed: 2.8, hp: 70, dps: 7, sprite: 'q-detektiv',
    lines: { sus: ['Moment mal, Freundchen ...', 'Hab ich dich nicht schon mal gesehen?'], alert: ['Taschenkontrolle! SOFORT!', 'Halt! Der Kassenbon!'], calm: ['Nur ein Kunde. Kauft eh nix.', 'Ich behalt dich im Auge.'], wake: ['Wer hat das Licht ausgemacht?'] },
  },
  bernd: {
    name: 'Stefan', sight: 6, angle: 70, speed: 2.3, hp: 150, dps: 5, sprite: 'q-bernd', catches: 'kieser',
    coffee: { every: [20_000, 30_000], ms: 5000, boost: 10_000, speed: 1.5, sight: 1.3, angle: 1.2 },
    lines: { sus: ['Moment … ich pass grad nicht durch die Tür.', 'Wer schleicht da? Ich bin zu breit zum Umdrehen.'], alert: ['HALT! Erst Kieser, dann Kaffee!', 'Nach Kieser bin ich so breit, ich pass durch keine Tür!'], coffee: ['*schlürf* … mit Butter.', 'Bulletproof. Wie mein Rücken.'], buzz: ['Puls 180. Weiter geht’s!', 'JETZT bin ich wach!'], calm: ['Erst mal ’n Bulletproof Coffee.', 'Zu breit zum Hinterherlaufen.', 'Muss der Koffeinschock gewesen sein.'], wake: ['Wo ist mein Kaffee?'],
      // v10: eigene Sprüche statt der allgemeinen Fähigkeits-Sprüche (own); [kind] je Aufgabe, task/taskEnd für den Rest, heard fürs Klappern
      crash: ['Depot? Mein Depot ist die Beinpresse.', 'Rot? Rot ist nur mein Kopf nach Kieser.'], panik: ['Schnell zu Kieser, bevor einer meine Beinpresse nimmt!'],
      insider: ['Gratis Bulletproof Coffee? Bin unterwegs.'], task: ['Moment, nach Kieser bin ich zu breit für so was.', 'Mach ich. Nach meinem Bulletproof Coffee.'],
      taskEnd: ['Egal. Nach Kieser ist mir alles egal.', 'Kein Kaffee da? Dann halt Kieser.'], heard: ['Klappert da wer mit meinen Hantelscheiben?'],
      talk: ['Nach Kieser bin ich so breit, ich pass durch keine Tür!', 'Kennst du Bulletproof Coffee? Mit Butter.', 'Komm mit zu Kieser. Danach bist du breit.'] }, // v18: Festquatschen
    labels: { crash: '+20 kg', panik: 'ZU KIESER!', insider: 'Kaffee?' }, // Ansicht: statt Depot-Kursen, VERKAUFEN! und Freibier?
  },
  camper: {
    name: 'Dauercamper', sight: 5, angle: 90, speed: 2.2, hp: 70, dps: 6, sprite: 'q-camper',
    lines: { sus: ['Wer latscht da über meine Parzelle?', 'Ey, das ist mein Stellplatz!'], alert: ['Grillzange raus! Einer ohne Platzkarte!', 'ALARM am Vorzelt!'], calm: ['Wohl nur ein Igel.', 'Zurück zum Grill, die Würstchen.'], wake: ['Wer hat meine Sandalen geklaut?'] },
  },
  dackel: {
    name: 'Dackel', sight: 3, angle: 120, speed: 3.6, hp: 30, dps: 4, bark: true, sprite: 'q-dackel',
    lines: { sus: ['*schnüffel*', 'Wuff?'], alert: ['WAU! WAU! WAU!', 'Grrrr ... WAU!'], calm: ['*kratzt sich am Ohr*', '*schnüffelt am Grill*'], wake: ['*jault*', 'Wuff ...'] },
  },
  platzwart: {
    name: 'Platzwart', sight: 6, angle: 70, speed: 2.4, hp: 80, dps: 6, whistle: 0.5, sprite: 'q-platzwart',
    lines: { sus: ['Haben Sie eine Platzkarte?', 'Nach 22 Uhr ist Ruhe!'], alert: ['*TRIIIIL* Platzverweis!', '*Trillerpfeife* Sofort stehen bleiben!'], calm: ['Ich schreib das ins Platzbuch.', 'Ruhe auf dem Platz.'], wake: ['Wo ist meine Pfeife?'] },
  },
  ranger: {
    name: 'Ranger vom Bruch', sight: 8, angle: 50, speed: 2.3, hp: 80, dps: 6, catches: 'caught', fine: 10_000, fire: true, sprite: 'q-ranger',
    lines: { sus: ['Moment, das ist kein Reiher ...', 'Hier ist Betreten verboten.'], alert: ['Halt! Naturschutzgebiet!', 'Personalien, aber zackig!'], caught: ['Das wird teuer!'], fire: ['FEUER! Wo ist die Feuerpatsche?', 'Es brennt im Bruch!'], calm: ['War wohl ein Wildschwein.', 'Ich zähl weiter Kraniche.'], wake: ['Wo ist mein Fernglas?'] },
  },
  // v12 §4: Rabino Empire. Berater mit Headset (normale Wache, kündbar); Moshe wie Stefan: catches 'video' (Pause, Videoszene, resume,
  // eigener Zähler st.videos), coffee = Videodreh (Kegel aus, danach schneller und weiter sehend), eigene Sprüche und Beschriftungen
  berater: {
    name: 'Berater', sight: 6, angle: 70, speed: 2.4, hp: 60, dps: 5, sprite: 'q-berater',
    lines: { sus: ['Haben Sie kurz Zeit?', 'Ihr Berater ist gleich bei Ihnen.', 'Das Angebot gilt nur heute.'], alert: ['Ein Interessent!', 'Das Angebot gilt nur heute!'], calm: ['Kein Interesse. Schade.', 'Der ruft bestimmt zurück.'], wake: ['Wo ist mein Headset?'] },
  },
  moshe: {
    name: 'Moshe Hillel', sight: 6, angle: 70, speed: 2.2, hp: 150, dps: 5, sprite: 'q-moshe', catches: 'video',
    coffee: { every: [20_000, 30_000], ms: 5000, boost: 10_000, speed: 1.5, sight: 1.3, angle: 1.2 },
    lines: { sus: ['Haben Sie schon bestellt?', 'Moment, Sie kommen mir bekannt vor.'], alert: ['Sie haben bestellt. Jetzt gucken Sie.', 'Mein neues Video! Nur für Sie!'], coffee: ['Hallo Freunde, heute zeige ich euch …', 'Drei Tricks, die keiner kennt …'], buzz: ['Video ist online! Weiter geht’s!', '1.000 Aufrufe! Jetzt bin ich wach!'], calm: ['Wahrscheinlich ein Kunde.', 'Zurück zum Dreh.'], wake: ['Wo ist mein Handy?'],
      crash: ['Rot? Mein Depot ist aus Videos.', 'Egal. Ich dreh ein Video darüber.'], panik: ['Angebot! Nur noch heute!'], insider: ['Code? Schreib CODE in die Kommentare.'],
      task: ['Nach dem Video. Erst das Video.', 'Moment, ich bin noch im Dreh.'], taskEnd: ['Schnitt. Weiter geht’s.', 'Das kommt nicht ins Video.'], heard: ['Klappert da jemand mit meinen Säcken?'] },
    labels: { crash: '+1 Video', panik: 'ANGEBOT!', insider: 'Code?' },
  },
  // v18 §1.1: Rüther als Hindernis. face = echtes Gesicht sprites/<id>.png (kein gemaltes Sprite); opt = Vorgaben für die
  // Eigenschaften je Gegner (talks, tag, cost, confiscate, resets …, siehe addEnemy). Sie kämpfen nie, sie quatschen fest.
  hildegard: {
    name: 'Hildegard', sight: 6, angle: 90, speed: 2, hp: 120, dps: 4, face: 'hildegard', opt: { talks: 6000 },
    lines: { sus: ['Junge? Bist du das?', 'Wer schleicht da durch meinen Flur?'], talk: ['Junge, komm mal her!', 'Hast du schon gehört? Die von nebenan …', 'Nimm dir Plätzchen mit, du bist so dünn!', 'Setz dich. Ich muss dir was erzählen.'],
      take: ['Das kommt erst zur Bescherung! Und du deckst den Tisch.', 'Was schleppst du da? Gib her. Tisch decken!'], help: ['Du stehst gerade so schön. Deck mal den Tisch!', 'Junge, komm mal her! Die Servietten falten sich nicht von allein.'], reset: ['Wer hat das denn wieder rausgezogen?', 'Das gehört so nicht!'],
      calm: ['Na, dann eben nicht.', 'Ich sag ja nix. Aber ich denk mir meinen Teil.'], wake: ['Ich hab nur kurz die Augen zugemacht!'], sleep: ['Zzz … Junge …'], task: ['Gleich. Erst erzähl ich das noch zu Ende.'] },
  },
  viktor: {
    name: 'Viktor', sight: 4, angle: 120, speed: 2.8, hp: 120, dps: 4, face: 'viktor', opt: { talks: 6000 },
    lines: { sus: ['Moment. Das muss man erst mal ausdiskutieren.'], talk: ['Duschen ist eine Erfindung der Seifenindustrie.', 'Ungeschlagen logisch: Wer nicht schwitzt, muss nicht duschen.', 'Lass uns das mal in Ruhe ausdiskutieren.', 'Früher hat man sich auch nur samstags gewaschen.'],
      calm: ['Siehst du. Keine Argumente mehr.'], wake: ['Hab ich gewonnen?'], gas: ['*pfffft*', 'Das war ich nicht.'], cornered: ['Na gut. Aber nur kalt und kurz.', 'Ich geh ja schon. Unter Protest!'], give: ['Kalt. Und ohne Seife. Das ist mein letztes Wort.'], soap: ['SEIFE! Da geh ich nicht vorbei!'] },
  },
  ramona: {
    name: 'Ramona', sight: 6, angle: 80, speed: 2.4, hp: 120, dps: 4, face: 'ramona', opt: { talks: 5000 },
    lines: { sus: ['Kunde oder nur gucken?'], talk: ['Feierabend! Die Kasse ist zu!', 'Alles muss raus! Du auch!', 'Das ist noch gut. Das ist erst seit 2019 abgelaufen.', 'Zwei Lose zum Preis von dreien!'], reset: ['Das hängt da nicht. Sale mach ich selber.'], calm: ['Dann nicht. Der Sale ist eh gleich vorbei.'], wake: ['Ist schon Feierabend?'] },
  },
  micha: {
    name: 'Micha', sight: 4, angle: 70, speed: 2.2, hp: 120, dps: 4, face: 'micha', opt: { talks: 5000 },
    lines: { sus: ['Lag? Oder schleicht da wer?'], talk: ['Warte. Nur noch die eine Runde.', 'Halt mal den Controller. Nur kurz.', 'Hast du meine PS3 gesehen?', 'Ich steh hier seit fünf Uhr. Hinten anstellen.'], calm: ['Egal. Respawn.'], wake: ['Wer hat pausiert?'] },
  },
  christian: {
    name: 'Christian', sight: 6, angle: 80, speed: 2.3, hp: 120, dps: 4, face: 'christian', opt: { talks: 7000 },
    lines: { sus: ['Moment, ein Interessent?'], talk: ['Plus 70 Prozent. Hast du schon Bitcoin?', 'Ich war Vice President. Hör mir kurz zu.', 'Wer jetzt nicht kauft, kauft später teurer.', 'Das hab ich bei der Deutschen Bank gelernt.'], calm: ['Der kauft noch. Später. Teurer.'], wake: ['Wie steht der Kurs?'] },
  },
  // v18 §3.4: anonyme Figuren der neuen Schauplätze (Sprites art/<sprite>.png, 64×64)
  trinker: {
    name: 'Glühwein-Trinker', sight: 4, angle: 100, speed: 1.6, hp: 60, dps: 3, sprite: 'q-trinker', opt: { torkel: true, talks: 4000 },
    lines: { sus: ['Hicks. Wer bist du denn?'], talk: ['Noch einen mit Schuss! Du auch?', 'Ich hab dich lieb, Kollege.', 'Früher war mehr Lametta.'], calm: ['Wo ist mein Becher?'], wake: ['Hicks.'] },
  },
  security: {
    name: 'Security', sight: 7, angle: 60, speed: 2.6, hp: 90, dps: 6, sprite: 'q-security',
    lines: { sus: ['Stehen bleiben. Tasche auf.'], talk: ['Taschenkontrolle. Dauert nur einen Moment.', 'Glasflaschen sind hier verboten.'], alert: ['Halt! Sicherheitsdienst!'], calm: ['Weitergehen.'], wake: ['Funkspruch verpasst.'] },
  },
  nikolaus: {
    name: 'Nikolaus-Darsteller', sight: 5, angle: 160, speed: 1.8, hp: 70, dps: 4, sprite: 'q-nikolaus', opt: { talks: 5000 },
    lines: { sus: ['Ho? Wer kommt denn da?'], talk: ['Ho ho ho! Warst du auch artig?', 'Sag erst mal ein Gedicht auf!', 'Ich mach das nur nebenbei. Eigentlich bin ich Schauspieler.'], calm: ['Der Nächste, bitte.'], wake: ['Der Bart juckt.'] },
  },
  budenmann: {
    name: 'Budenbesitzer', sight: 5, angle: 100, speed: 2, hp: 80, dps: 5, sprite: 'q-budenmann',
    lines: { sus: ['Was machst du da an meiner Bude?'], talk: ['Probieren! Drei Reibekuchen, fünf Euro!', 'Finger weg von meiner Bude!', 'Bitcoin? Hier gibt’s nur Bares.'], reset: ['Wer hängt hier Schilder auf?'], alert: ['Finger weg von meiner Bude!'], calm: ['Kundschaft heutzutage.'], wake: ['Das Fett ist kalt.'] },
  },
  tante: {
    name: 'Tante', sight: 5, angle: 110, speed: 1.8, hp: 70, dps: 3, sprite: 'q-tante', opt: { talks: 6000 },
    lines: { sus: ['Ist das nicht der Kleine von der Hildegard?'], talk: ['Bist du groß geworden! Komm mal her!', 'Und, hast du schon eine Freundin?', 'Hast du gehört, was die Hildegard erzählt?', 'Früher warst du so ein süßes Kind.'], calm: ['Die Jugend. Immer in Eile.'], wake: ['Gibt es schon Kuchen?'] },
  },
  kollege: {
    name: 'Kollege', sight: 5, angle: 90, speed: 2, hp: 70, dps: 4, sprite: 'q-kollege', opt: { talks: 5000 },
    lines: { sus: ['Ach, der Rüther?'], talk: ['Hast du die Zinsen gesehen?', 'Bei 3,5 Prozent hätte ich festgemacht.', 'Tagesgeld oder Festgeld, was meinst du?', 'Und, wie läuft’s in der Abteilung?'], calm: ['Na dann. Man sieht sich am Buffet.'], wake: ['Ist das Buffet eröffnet?'] },
  },
  chef: {
    name: 'Abteilungsleiter', sight: 7, angle: 70, speed: 2.4, hp: 90, dps: 5, sprite: 'q-chef', opt: { talks: 8000 },
    lines: { sus: ['Rüther? Sind Sie das?'], talk: ['Rüther! Gut, dass ich Sie treffe.', 'Kurzes Feedback-Gespräch. Jetzt.', 'Wir müssen über Ihre Ziele reden.'], calm: ['Wir sprechen im neuen Jahr.'], wake: ['Wo war ich? Synergien.'] },
  },
  wachmann: {
    name: 'Sicherheitsdienst', sight: 7, angle: 60, speed: 2.6, hp: 90, dps: 6, sprite: 'q-wachmann',
    lines: { sus: ['Ihren Hausausweis, bitte.'], talk: ['Besucher nur in Begleitung.', 'Ich begleite Sie zurück zum Empfang.'], alert: ['Halt! Hausausweis!'], calm: ['Etage ist sauber.'], wake: ['Schichtwechsel?'] },
  },
  putzkraft: {
    name: 'Putzkolonne', sight: 4, angle: 120, speed: 1.8, hp: 60, dps: 3, sprite: 'q-putzkraft',
    lines: { sus: ['Wer läuft da über den nassen Boden?'], talk: ['Nicht über den nassen Boden!', 'Hier wird gerade gewischt. Warten.'], reset: ['Wer verstellt hier alles?'], alert: ['Nicht über den nassen Boden!'], calm: ['Alles noch mal wischen.'], wake: ['Der Eimer!'] },
  },
  xmasberater: {
    name: 'Berater im Weihnachtspulli', sight: 6, angle: 70, speed: 2.4, hp: 60, dps: 5, sprite: 'q-berater-xmas',
    lines: { sus: ['Haben Sie kurz Zeit?', 'Das Weihnachtsangebot gilt nur heute.'], talk: ['Das Premium-Upgrade. Nur noch 12 Personen bestellen.', 'Zu Weihnachten schenke ich Ihnen 0,00 € Rabatt.', 'Unterschreiben Sie hier. Und hier. Und hier.'], alert: ['Ein Interessent!'], calm: ['Kein Interesse. Schade.'], wake: ['Wo ist mein Headset?'] },
  },
  // v19: Böllerverkauf. Ordnungsamt kontrolliert jeden und nimmt Ware ab; der Kunde steht in der Schlange und hält Vordrängler auf
  ordnungsamt: {
    name: 'Ordnungsamt', sight: 7, angle: 70, speed: 2.4, hp: 90, dps: 5, sprite: 'q-ordnungsamt', opt: { confiscate: true, always: true, talks: 5000 },
    lines: { sus: ['Moment. Was haben wir denn da?', 'Allgemeine Verkehrskontrolle. Auch für Fußgänger.'], talk: ['Kategorie F2 erst ab 18. Ausweis.', 'Das Abbrennen ist erst ab Mitternacht gestattet.', 'Haben Sie dafür einen Kassenbon?'], take: ['Das ist beschlagnahmt. Quittung kommt per Post.', 'Ohne CE-Zeichen. Das bleibt hier.'], help: ['Ausweis, bitte. Dauert nur einen Moment.', 'Sie parken nicht zufällig in der Feuerwehrzufahrt?'], calm: ['Weitergehen.', 'Ich schreib das auf.'], wake: ['Wo ist mein Block?'] },
  },
  kunde: {
    name: 'Kunde in der Schlange', sight: 4, angle: 120, speed: 1.8, hp: 60, dps: 3, sprite: 'q-kunde', opt: { talks: 4000 },
    lines: { sus: ['Ey. Hinten anstellen.'], talk: ['Hinten anstellen! Ich steh hier seit sechs.', 'Vordrängeln? Nicht mit mir.', 'Die Schlange fängt da hinten an.'], calm: ['Unverschämtheit.'], wake: ['Bin ich schon dran?'] },
  },
  // v25: Viktors Schule (Tür 20). Eigene Sprüche, Bilder von Abteilungsleiter, Trollkid, Platzwart und Tante.
  lehrer: {
    name: 'Klassenlehrer', sight: 6, angle: 80, speed: 2.2, hp: 80, dps: 4, sprite: 'q-chef', opt: { talks: 7000 },
    lines: { sus: ['Entschuldigung? Sind Sie ein Elternteil?'], talk: ['Elternsprechtag ist erst im Februar.', 'Gut, dass Sie da sind. Wir müssen über Viktor reden.', 'Er diskutiert jede Note aus. Auch die Eins.', 'Haben Sie den Zettel für den Wandertag unterschrieben?'], calm: ['Ich schreibe es ins Klassenbuch.'], wake: ['Wo war ich? Ach ja, Wichteln.'] },
  },
  mitschueler: {
    name: 'Mitschüler', sight: 4, angle: 110, speed: 2.4, hp: 40, dps: 2, sprite: 'q-trollkid', opt: { talks: 4000 },
    lines: { sus: ['Ey, wer sind Sie denn?'], talk: ['Was haben Sie gewichtelt? Ich hab Socken.', 'Viktor hat die Hausaufgaben wieder ausdiskutiert.', 'Darf man hier überhaupt rein?', 'Sind Sie die Vertretung?'], calm: ['Egal.'], wake: ['Ist schon Pause?'] },
  },
  hausmeister: {
    name: 'Hausmeister', sight: 6, angle: 70, speed: 2.2, hp: 90, dps: 5, sprite: 'q-platzwart', opt: { talks: 5000 },
    lines: { sus: ['Moment. Besucher melden sich im Sekretariat.'], talk: ['Der Flur ist frisch gebohnert. Schuhe aus.', 'Ohne Besucherausweis läuft hier keiner rum.', 'Wer hat den Spind 14 verklebt? Sie?'], calm: ['Ich hab hier alles im Blick.'], wake: ['Wo ist mein Schlüsselbund?'] },
  },
  sekretaerin: {
    name: 'Schulsekretärin', sight: 5, angle: 110, speed: 1.8, hp: 70, dps: 3, sprite: 'q-tante', opt: { talks: 6000 },
    lines: { sus: ['Ja bitte? Haben Sie einen Termin?'], talk: ['Das Formular bitte in dreifacher Ausfertigung.', 'Der Direktor ist bis Januar nicht zu sprechen.', 'Pakete nur gegen Unterschrift. Und Ausweis.'], calm: ['Wo war ich? Ach, die Zeugnisse.'], wake: ['Kaffeepause schon vorbei?'] },
  },
  // Termin mit Krämers (js/quest/kraemer-missions.js): Krämers quatschen fest, sie kämpfen nie. Maita hat ihr echtes Gesicht
  // (sprites/maita.png) und einen schmalen, weiten Blick, der sich nicht dreht; Jana und Finn sind Statisten und sehen kaum etwas.
  joerg: {
    name: 'Jörg Krämer', sight: 6, angle: 80, speed: 2.2, hp: 120, dps: 4, sprite: 'q-joerg', opt: { talks: 9000 },
    lines: { sus: ['Moment. Sind Sie Kunde oder Kollege?'], talk: ['Ich hab ja meine eigene Apotheke. Das wissen Sie, oder?', 'Ohne mich läuft der Laden nicht. Fragen Sie mal die Mädels.', 'Das Resort hat fünf Sterne. Landeskategorie, aber fünf.', 'Wir würden ja gern. Aber der Notdienst. Sie verstehen.', 'Der Wein lagert bei genau zwölf Grad. Zwölf.'],
      reset: ['Wer hat das denn verstellt?'], calm: ['Ich muss dann auch wieder. Der Laden.'], wake: ['Wer steht an der Kasse?'] },
  },
  maita: {
    name: 'Maita Krämer', sight: 8, angle: 40, speed: 1.8, hp: 120, dps: 4, face: 'maita', opt: { talks: 7000 },
    lines: { sus: ['Ach. Ihr seid auch hier?'], talk: ['Wir müssen uns unbedingt mal treffen. Wir melden uns!', 'Wir sind gerade total im Stress, ihr kennt das ja nicht.', 'Das ist kein Botox. Das ist gute Genetik.', 'Die Liegen sind reserviert. Alle.', 'Wie, ihr fliegt nur einmal im Jahr?'],
      reset: ['Die Serviette lag anders. Ich sehe das.', 'Wer hat hier eingedeckt? So geht das nicht.'], calm: ['Ich muss weiter. Termine.'], wake: ['Seh ich müde aus? Ich sehe nie müde aus.'] },
  },
  jana: {
    name: 'Jana Krämer', sight: 2.5, angle: 60, speed: 1.8, hp: 60, dps: 2, sprite: 'q-jana', opt: { talks: 4000 },
    lines: { sus: ['Kannst du kurz aus dem Bild?'], talk: ['Kannst du mal ein Foto von mir machen? Nee, höher.', 'Du stehst im Licht.', 'Wie viele Follower hast du so?'], calm: ['Egal. Ich nehm das andere.'], wake: ['Hab ich Empfang?'] },
  },
  finn: {
    name: 'Finn Krämer', sight: 2, angle: 50, speed: 1.8, hp: 60, dps: 2, sprite: 'q-finn', opt: { talks: 3000 },
    lines: { sus: ['Hm?'], talk: ['Hm? Ja. Keine Ahnung. Frag Papa.', 'WLAN-Passwort weiß ich nicht.', 'Bin gleich AFK.'], calm: ['Ok.'], wake: ['Was?'] },
  },
  pta: {
    name: 'PTA', sight: 6, angle: 90, speed: 2.2, hp: 70, dps: 3, sprite: 'q-pta', opt: { talks: 5000 },
    lines: { sus: ['Entschuldigung, Sie dürfen hier nicht hinter.'], talk: ['Hinter den HV-Tisch darf nur Personal.', 'Haben Sie ein Rezept? Dann bitte vorn anstellen.', 'Der Chef erklärt das gleich. Ausführlich.', 'Neu hier? Davon hat der Chef nichts gesagt.'], calm: ['Ich muss an die Rezeptur.'], wake: ['Hat es geklingelt?'] },
  },
  kundin: {
    name: 'Stammkundin', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: 'q-tante', opt: { talks: 6000 },
    lines: { sus: ['Junger Mann, arbeiten Sie hier?'], talk: ['Ich nehm die immer morgens, aber die sind jetzt gelb. Früher waren die weiß.', 'Haben Sie die Umschau schon? Die neue?', 'Mein Mann verträgt die nicht. Was nehmen Sie denn so?'], calm: ['Dann frag ich den Herrn Krämer.'], wake: ['Bin ich dran?'] },
  },
  bote: {
    name: 'Fahrer vom Großhandel', sight: 6, angle: 70, speed: 2.6, hp: 80, dps: 4, sprite: 'q-kunde', opt: { talks: 5000 },
    lines: { sus: ['Sie da. Wannen annehmen?'], talk: ['Einmal unterschreiben. Hier. Und hier.', 'Sieben Wannen, drei Kühlware. Wohin damit?', 'Ich steh in zweiter Reihe, das muss schnell gehen.'], calm: ['Dann stell ich es halt in den Hof.'], wake: ['Wo ist der Lieferschein?'] },
  },
  arzt: {
    name: 'Arzt', sight: 6, angle: 70, speed: 2.2, hp: 90, dps: 4, sprite: 'q-arzt', opt: { talks: 7000 },
    lines: { sus: ['Sind Sie die Elf-Uhr-Patientin?'], talk: ['Die Stirn würde ich machen. Und wenn wir schon dabei sind, die Lippen.', 'Das ist reine Vorsorge. Nur sieht man sie eben.', 'Setzen Sie sich. Das zwickt nur kurz.'], calm: ['Die Nächste, bitte.'], wake: ['Wo ist meine Assistenz?'] },
  },
  helferin: {
    name: 'Arzthelferin', sight: 6, angle: 90, speed: 2.2, hp: 70, dps: 3, sprite: 'q-helferin', opt: { talks: 5000 },
    lines: { sus: ['Haben Sie einen Termin?'], talk: ['Ohne Termin geht hier gar nichts. Der nächste freie ist im März.', 'Versichertenkarte, bitte. Die andere Seite.', 'Bitte im Wartezimmer Platz nehmen. In dem anderen.', 'Frau Krämer ist Stammpatientin. Sie nicht.'], calm: ['Das Telefon. Schon wieder.'], wake: ['Praxis Doktor … Moment.'] },
  },
  patientin: {
    name: 'Patientin', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: 'q-tante', opt: { talks: 5000 },
    lines: { sus: ['Sind Sie vor mir oder nach mir?'], talk: ['Sind Sie auch wegen der Stirn hier?', 'Ich lasse das nur ganz dezent machen. Sieht man gar nicht.', 'Die Krämer kommt immer vor mir dran. Immer.'], calm: ['Ich sitze hier seit zehn.'], wake: ['Wurde ich aufgerufen?'] },
  },
  kellner: {
    name: 'Kellner', sight: 6, angle: 80, speed: 2.4, hp: 80, dps: 4, sprite: 'q-kellner', opt: { talks: 5000 },
    lines: { sus: ['Darf ich Ihr Bändchen sehen?'], talk: ['Ohne Bändchen kein Buffet. Zimmernummer, bitte.', 'Der Herr Krämer hat schon für alle bestellt. Für alle anderen.', 'Darf es noch ein Wasser sein? Das kostet extra.'], calm: ['Tisch zwölf wartet.'], wake: ['Die Bestellung!'] },
  },
  animateur: {
    name: 'Animateur', sight: 7, angle: 100, speed: 2.8, hp: 80, dps: 4, sprite: 'q-animateur', opt: { talks: 12000 },
    lines: { sus: ['Hey! Du da! Bock auf Bewegung?'], talk: ['Wassergymnastik! Und eins! Und zwei! Und alle!', 'Nicht so schüchtern! Die Arme hoch!', 'Nachher ist Bingo. Du bist dabei. Ich hab dich eingetragen.'], calm: ['Wer will noch mal, wer hat noch nicht?'], wake: ['Und eins! Und … wo sind alle?'] },
  },
  gast: {
    name: 'Großhändler', sight: 5, angle: 80, speed: 1.8, hp: 80, dps: 3, sprite: 'q-gast', opt: { talks: 6000 },
    lines: { sus: ['Gehören Sie zum Service?'], talk: ['Wir beliefern vierhundert Apotheken. Vierhundert.', 'Der Jörg hat uns den Weinklimaschrank gezeigt. Zweimal.', 'Sagen Sie, wo ist hier das Gäste-WC?'], calm: ['Na dann. Zum Wohl.'], wake: ['Ist schon Nachtisch?'] },
  },
  gaestin: {
    name: 'Frau vom Großhändler', sight: 5, angle: 90, speed: 1.8, hp: 70, dps: 3, sprite: 'q-gaestin', opt: { talks: 6000 },
    lines: { sus: ['Ach, noch ein Gast?'], talk: ['Wir waren ja letztes Jahr auf den Malediven. Und Sie?', 'Die Maita sieht so frisch aus. Wie macht sie das nur.', 'Sind Sie auch aus der Branche?'], calm: ['Ich such mal meinen Mann.'], wake: ['Hab ich was verpasst?'] },
  },
  urlauber: {
    name: 'Gast mit Bändchen', sight: 4, angle: 100, speed: 1.6, hp: 60, dps: 3, sprite: 'q-trinker', opt: { torkel: true, talks: 4000 },
    lines: { sus: ['Kollege! Auch all inclusive?'], talk: ['Alles umsonst hier! Also, bezahlt. Aber umsonst!', 'Der Krämer von Liege vier hat mir die Preise erklärt. Zwei Stunden.', 'Noch einen! Kostet ja nix!'], calm: ['Wo war die Bar?'], wake: ['Ist schon Abendessen?'] },
  },
  // Krämer-Mission „Die neue Küche“ (js/quest/kraemer/kueche.js): Wer Micha nicht kennt, hält ihn im Blaumann für einen Monteur
  kuechenmonteur: {
    name: 'Küchenmonteur', sight: 6, angle: 80, speed: 2.2, hp: 80, dps: 4, sprite: 'q-kuechenmonteur', opt: { talks: 5000 },
    lines: { sus: ['Moin. Sind Sie der Kunde?'], talk: ['Wir fangen um sieben an. Keine Minute früher.', 'Vier Meter Insel. Die kriegen wir nie um die Ecke.', 'Erst Frühstück, dann Anfahrt aufschreiben, dann gucken wir mal.', 'Haben Sie Starkstrom? Sonst wird das heute nichts.'], calm: ['Mahlzeit.'], wake: ['Ist schon sieben?'] },
  },
  hundenachbar: {
    name: 'Nachbar mit Hund', sight: 5, angle: 90, speed: 1.8, hp: 70, dps: 3, sprite: 'q-hundenachbar', opt: { talks: 6000 },
    lines: { sus: ['Na? Zu wem wollen Sie denn?'], talk: ['Bei Krämers wird wieder angeliefert. Zum dritten Mal dieses Jahr.', 'Der tut nichts. Der will nur wissen, wer Sie sind. Ich auch.', 'Die Küche soll mehr kosten als mein Auto. Hat er mir selbst erzählt. Zweimal.', 'Um die Uhrzeit? Ich geh ja nur wegen dem Hund.'], calm: ['Komm, Bruno. Weiter.'], wake: ['Bruno? Wo ist er hin?'] },
  },
  // kr-vortrag (js/quest/kraemer/vortrag.js): Bürgerhaus beim Gewerbeverein. Personal und frühe Gäste, alle erfunden
  vorsitz: {
    name: 'Vorsitzender vom Gewerbeverein', sight: 6, angle: 80, speed: 2, hp: 90, dps: 4, sprite: 'q-vorsitz', opt: { talks: 7000 },
    lines: { sus: ['Sind Sie angemeldet?'], talk: ['Mitglied sind Sie nicht. Das wüsste ich, wir sind elf.', 'Herr Krämer spricht zwei Stunden. Mit Fragerunde, sagt er.', 'Tragen Sie sich in die Liste ein. Leserlich, bitte.', 'Punkt sieben der Tagesordnung ist „Verschiedenes“. Das zieht sich.'], calm: ['Wo ist eigentlich die Glocke?'], wake: ['Ist die Sitzung eröffnet?'] },
  },
  wirtin: {
    name: 'Wirtin', sight: 6, angle: 90, speed: 2.2, hp: 80, dps: 4, sprite: 'q-wirtin', opt: { talks: 5000 },
    lines: { sus: ['Die Küche ist noch zu, junger Mann.'], talk: ['Schnittchen gibt es nach dem Vortrag. Also gegen Mitternacht.', 'Finger weg von der Mettplatte.', 'Der Saal ist bis zehn gemietet. Danach kostet er extra.', 'Herr Krämer hat stilles Wasser bestellt. Für alle.'], calm: ['Die Eier werden hart.'], wake: ['Hat einer bestellt?'] },
  },
  saalwart: {
    name: 'Hausmeister vom Bürgerhaus', sight: 6, angle: 70, speed: 2.2, hp: 90, dps: 5, sprite: 'q-saalwart', opt: { talks: 5000 },
    lines: { sus: ['Moment. Wer hat Sie reingelassen?'], talk: ['Die Stühle bleiben so. Die hab ich mit der Schnur ausgerichtet.', 'Den Beamer fasst nur die Technik an.', 'Um zehn schließ ich ab. Egal, bei welcher Folie er ist.'], calm: ['Ich muss noch die Heizung entlüften.'], wake: ['Wer hat das Licht angelassen?'] },
  },
  zuhoerer: {
    name: 'Zuhörer, zu früh da', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 3, sprite: 'q-zuhoerer', opt: { talks: 5000 },
    lines: { sus: ['Ist hier noch frei?'], talk: ['Ich bin nur wegen der Schnittchen hier. Und Sie?', 'Letztes Jahr ging es um Parkplätze. Das war lebhafter.', 'Zwei Stunden, heißt es. Ich hab mir was zu lesen mitgebracht.'], calm: ['Ich setz mich an den Rand.'], wake: ['Hat er schon angefangen?'] },
  },
  // Termin mit Krämers, „Der neue Wagen“ (js/quest/kraemer/wagen.js): Leute im Autohaus. Der Verkaufsleiter kennt seine Leute, ihn täuscht kein Klemmbrett.
  autoverkaeufer: {
    name: 'Verkäufer', sight: 6, angle: 90, speed: 2.4, hp: 70, dps: 3, sprite: 'q-autoverkaeufer', opt: { talks: 6000 },
    lines: { sus: ['Guten Tag! Schon mal Probe gesessen?'], talk: ['Eine Probefahrt verpflichtet zu nichts. Fast nichts.', 'Die Sonderlackierung heißt Vulkangrau. Das ist Grau. 1.900.', 'Die Leasingrate ist niedriger als Ihr Handyvertrag. Am Anfang.', 'Nur heute gilt noch der Preis von gestern.'], calm: ['Ich lasse Ihnen meine Karte da.'], wake: ['Wo ist der Kunde hin?'] },
  },
  verkaufsleiter: {
    name: 'Verkaufsleiter', sight: 7, angle: 70, speed: 2.4, hp: 90, dps: 4, sprite: 'q-chef', opt: { talks: 8000 },
    lines: { sus: ['Moment. Sie kenne ich nicht.'], talk: ['Neu im Team? Dann üben wir jetzt den Abschluss.', 'Wie viele Einheiten haben Sie diesen Monat? Ich höre.', 'Ein Klemmbrett verkauft keine Autos. Ich schon.'], calm: ['Zahlen. Ich brauche Zahlen.'], wake: ['Ist schon Monatsende?'] },
  },
  kfzmeister: {
    name: 'Werkstattmeister', sight: 6, angle: 80, speed: 2.2, hp: 90, dps: 4, sprite: 'q-kfzmeister', opt: { talks: 6000 },
    lines: { sus: ['Kunden haben in der Werkstatt nichts verloren.'], talk: ['Das wird teurer. Das sage ich Ihnen gleich.', 'Wer hat Ihnen denn das eingebaut?', 'Für die Lampe muss die ganze Stoßstange ab.', 'Hören Sie das? Ich auch nicht. Das ist das Problem.'], calm: ['Ich schreibe mal einen Kostenvoranschlag.'], wake: ['Wo ist der Zehner-Schlüssel?'] },
  },
  autokasse: {
    name: 'Dame an der Kasse', sight: 5, angle: 100, speed: 1.8, hp: 70, dps: 3, sprite: 'q-helferin', opt: { talks: 5000 },
    lines: { sus: ['Haben Sie eine Nummer gezogen?'], talk: ['Ohne Stempel kein Schlüssel. Ohne Schein kein Stempel.', 'Aufgerufen wird die 47. Sie haben die 112.', 'Die Zulassung dauert. Das Wunschkennzeichen dauert länger.'], calm: ['Die Nächste, bitte. Also die 48.'], wake: ['Welche Nummer war dran?'] },
  },
  wartekundin: {
    name: 'Kundin im Wartebereich', sight: 4, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: 'q-tante', opt: { talks: 6000 },
    lines: { sus: ['Arbeiten Sie hier? Endlich.'], talk: ['Ich warte seit neun. Auf einen Ölwechsel.', 'Es war nur eine Lampe. Jetzt sind es 900 Euro.', 'Der Kaffee ist gratis. So schmeckt er auch.'], calm: ['Dann warte ich eben weiter.'], wake: ['Ist mein Wagen fertig?'] },
  },
  // Krämer-Mission „Das Wellness-Wochenende“ (js/quest/kraemer/wellness.js): Das Personal übersieht jeden im Bademantel. Die Liegenwächter sind
  // selbst Gäste und wachen über ihre Liegen, egal, was einer anhat.
  bademeister: {
    name: 'Bademeister', sight: 6, angle: 80, speed: 2.2, hp: 90, dps: 4, sprite: 'q-bademeister', opt: { talks: 5000 },
    lines: { sus: ['Moment. Sind das Straßenschuhe?'], talk: ['Im Nassbereich nur mit Badeschlappen. Die gibt es in der Umkleide.', 'Aufguss ist um drei. Wer zu spät kommt, bleibt draußen.', 'Nicht vom Beckenrand springen. Hinsetzen auch nicht.'], calm: ['Ich muss an die Kelle.'], wake: ['Ist schon drei?'] },
  },
  masseurin: {
    name: 'Masseurin', sight: 5, angle: 90, speed: 2, hp: 70, dps: 3, sprite: 'q-masseurin', opt: { talks: 5000 },
    lines: { sus: ['Sind Sie mein Halb-drei-Termin?'], talk: ['Sie sind ja völlig verspannt. Das sehe ich von hier.', 'Bitte auf den Bauch. Nein, andersherum.', 'Ohne Termin gibt es nur die Fußreflexzonen.'], calm: ['Der Nächste wartet schon.'], wake: ['Hat es geklopft?'] },
  },
  kurempfang: {
    name: 'Dame am Empfang', sight: 6, angle: 90, speed: 2, hp: 70, dps: 3, sprite: 'q-kurempfang', opt: { talks: 5000 },
    lines: { sus: ['Guten Tag. Haben Sie reserviert?'], talk: ['Der Wellnessbereich ist nur für Hausgäste. Und für Gutscheine.', 'Bademantel und Schlappen gibt es in der Umkleide. Gegen Pfand.', 'Die Kurtaxe ist nicht im Preis enthalten.'], calm: ['Schönen Aufenthalt.'], wake: ['Empfang, guten Tag?'] },
  },
  liegengast: {
    name: 'Liegenwächter', sight: 5, angle: 110, speed: 1.6, hp: 60, dps: 2, sprite: 'q-liegengast', opt: { talks: 6000 },
    lines: { sus: ['Entschuldigung. Die Liege ist besetzt.'], talk: ['Da liegt ein Handtuch. Seit sieben Uhr.', 'Die am Fenster ist meine. Die daneben auch, für die Tasche.', 'Im Ruheraum wird geflüstert. Steht auf dem Schild.', 'Sie haben eben geschnarcht. Ich habe mitgezählt.'], calm: ['Ich lege mich wieder hin. Auf meine.'], wake: ['Wer liegt auf meiner Liege?'] },
  },
  trollkid: {
    name: 'Trollkid', sight: 0, angle: 0, speed: 2.6, hp: 30, dps: 0, sprite: 'q-trollkid', opt: { runner: true },
    lines: { talk: ['Ey, der Controller gehört uns!', 'Ich hab nix gemacht!'], wake: ['Los, weiter!'] },
  },
};

// Fähigkeiten einer Einheit (st.units[i]) mit Stufe, zusammengeführten Werten (params) und Text der Stufe.
// Mit einer Rüther-id statt Einheit: die 2 festen auf Stufe 1 (Spielstand ohne Loadout).
// Jahr 2027: Gegnertypen eines Monats (js/jahr/kern.js ruft das beim Einhängen). Gleiche Felder wie oben; sprite darf einen Ordner
// tragen ('jahr/m01-wallstreet/a/q-broker' → art/jahr/m01-wallstreet/a/q-broker.png). special: true = gilt als Spezialgegner
// (Fähigkeiten wirken kürzer), quits: true = lässt sich mit „Feierabend!“ kündigen, fire: true = löscht Feuer.
export function addEnemyTypes(defs) {
  for (const [id, T] of Object.entries(defs || {})) {
    if (ENEMY_TYPES[id] && ENEMY_TYPES[id] !== T) throw new Error(`Gegnertyp ${id} gibt es schon`);
    for (const k of ['sight', 'angle', 'speed', 'hp', 'dps']) if (!Number.isFinite(T[k])) throw new Error(`Gegnertyp ${id}: ${k} fehlt`);
    if (!T.name || !(T.sprite || T.face)) throw new Error(`Gegnertyp ${id}: name und sprite oder face nötig`);
    T.lines ||= {};
    ENEMY_TYPES[id] = T;
    if (T.special) SPECIAL.add(id);
    if (T.quits) QUITS.add(id);
  }
}

export function abilitiesFor(u, st = null) { // st: mit den Werten dieser Mission (ibiza:missionen)
  const list = typeof u === 'string' ? (FIXED[u] || []).map(id => ({ id, level: 1 })) : u?.abilities || [];
  return list.map(({ id, level }) => ({ ...abilityDef(id), ...params(id, level), level, text: abilityDef(id).texts[level - 1], ...st?.mission.faehigkeiten?.[id] }));
}

const SPEED = 3, SPEED_SLOW = { viktor: 2.6 }, ITEM_SLOW = 0.6, CARRY_MAX = 2;
const ACT = { vault: 'steal', sabotage: 'sabotage', item: 'fetch', plug: 'unplug', valve: 'valve', tree: 'ignite' };
const ACT_MS = { steal: 3000, sabotage: 4000, fetch: 5000, unplug: 4000, valve: 4000, ignite: 3000, revive: 3000 };
// Ziele, die einzeln zählen (objective.type → Objektart)
const COUNTED = { sabotage: 'sabotage', valve: 'valve', ignite: 'tree' };
const OBJ_TILE = { C: 'vault', S: 'sabotage', K: 'plug', X: 'item', V: 'valve', B: 'tree' };
const FIRE_MS = 5000, FIRE_R = 10, DOUSE_MS = 8000, BARK_R = 6, BARK_CD = 4000;
const REACH = 1.5, REVIVE_HP = 0.4;
const SUS_SHOW = 0.3, SUS_DECAY = 0.15, TOUCH = 0.9;
const ALARM_STEP = 0.34, ALARM_DECAY = 0.02, ALARM_OFF = 0.5, FULL_CONE = 1.25;
const REINFORCE_MS = 15_000, REINFORCE_N = 2, REINFORCE_MAX = 8;
const MELEE = 1.3, SWING_MS = 1000, DEFEND = 5, HUNT_SPEED = 1.1;
// Gegnerschaden wächst linear mit der Teamstärke (Ø maxBtc / DMG_REF). Linear, nicht × power: sonst wüchse er quadratisch, und eine Wache
// legte einen Lv.-20-Legendären in 1 s um. Ziel §4: 1 Wache kostet über die Hälfte der HP, 2 Wachen legen ihn in ein paar Sekunden um.
// v10 §4: Nahkampf ist gefährlich (dps ×2,5, HP ×1,6) und wächst je Fähigkeits-Stufe über 1 im Team (+3 % dps, +2 % HP).
const DMG_REF = 170, MELEE_DPS = 2.5, MELEE_HP = 1.6, LV_DPS = 0.03, LV_HP = 0.02;
const SHOUT_R = 8, LOST_MS = 8000, LOOK_MS = 3000, POST_LOOK_MS = 2500, NOISE_MS = 6000, TURN = 4;
const BAIT_MS = 30_000, PHONE_WALK = 5000, PUDDLE_R = 1.5, HORDE_SPEED = 2, QUIT_MS = 40_000;
// Arbeitsgeräusch: Klauen, Sabotieren, Abdrehen usw. hören ruhige Wachen in WORK_R Kacheln (Misstrauen pro s, bis sie nachsehen)
const WORK_R = 2, WORK_SUS = 0.3;
const ARGUE = 'Deutsche Bank ist kein Geringverdiener.';
const SPECIAL = new Set(['bernd', 'goebbels', 'himmler', 'ranger', 'moshe', 'berater']); // v13 §2: special-Dauer auch für Moshe und Berater
const QUITS = new Set(['pinguin', 'detektiv', 'camper', 'dackel', 'platzwart', 'berater']); // „Feierabend!“: normale Wachen, keine Drohnen
const stealMs = st => st.mission.stealMs || ACT_MS.steal; // v12: Rabino-Tresore dauern 6 s
const TASKY = new Set(['junge', 'mutter', 'insider', 'vibra', 'geschenk']); // Verhalten statt Betäubung: nicht auf schon Betäubte
const NOISY = new Set(['steal', 'sabotage', 'valve', 'unplug', 'ignite']);
const TASK_END = {
  junge: 'Ja, Frau Rüther …', mutter: 'Mama sagt, ich soll lieb sein.', crash: 'Puh. Nur ein Gerücht.', tratsch: 'Mit dir red ich nicht mehr.',
  insider: 'Hier ist ja gar nix.', kursalarm: 'Der Kurs war auch schon mal besser.', sale: 'Kein Geld dabei.', vp: 'Netter Mann, der Vizepräsident.',
  mittag: 'Ausgeschlafen.', horde: 'Endlich weg, die Bande.', panik: 'Zu spät. Alles weg.', raubkopie: 'Wo ist der hin?',
  // v13 §2 (Moshe)
  neuesvideo: 'Komisch. Die Lippen passen nicht zum Ton.', schlange: 'Ausverkauft. Nächste Lieferung aus Zypern.', geschenk: 'Boden optional, steht hier.',
};
// v13 §2: Der Investment-Code, Sprüche der lesenden Wache; Schlange: Wachen stellen sich bis QUEUE_NEAR Kacheln an
const BUCH = ['4,9 von 5 Sternen?', 'Über 1.000 Millionäre …', 'Kein Füllmaterial, steht hier.'];
const QUEUE_NEAR = 2.3;

// V Wasseranschluss (fest, Sicht frei), B Baum zum Anzünden und T Baum/Deko (fest, blockieren Sicht), W Wasser (nicht begehbar, Sicht frei)
// v18: Z Zielbereich, k knarzende Diele, i Eisplatte (nur Rüther, bricht nach dem Betreten zu W); O/Q Objekt aus der Legende (Q blockiert Sicht)
// v21: , : = _ + sind Rasen, Sand, Holzdeck, Asphalt, Sportplatz (Ibiza-Welt: nur noch für Kollision und Übersicht, die Karte ist gebacken)
const WALK = new Set('.DPX~Zki,:=_+°'), BOAT = new Set('.DPX~Zki,:=_+W°'), OPAQUE = new Set('#LCSK~BTQ'), SOLID = new Set('#LCSKVBTOQ');
// v18 §6: Werte der neuen Mechaniken (Mission kann die meisten überschreiben)
const USE_MS = 3000, SEARCH_MS = 2500, TRAP_MS = 4000, NOISE_EVERY = 1500, CAUGHT_MS = 4000, GRACE_MS = 4000, IMMUNE_MS = 2500;
const CREAK_COST = 6, WAKE_STEP = 0.34, WAKE_DECAY = 0.02, RESET_R = 1.6, RESET_MS = 1500, RUN_HOLD = 3000, RUN_FREE = 5000, SOAP_MS = 600;
// Fliehender Viktor: fear = ab diesem Wegabstand weicht er aus, panic = näher kommt ihm keiner (sonst gibt er auf), talkR/pairR/talkMs Diskussion,
// stay = so lange im Ziel, bis es zählt
const FLEE = { fear: 6, panic: 1.6, talkR: 2.2, pairR: 4, talkMs: 4000, stay: 1500 };
const BASE = new Set(['flee', 'run', 'hunting', 'sleep', 'stalk', 'regie' /* ibiza:missionen */]); // Grundzustände statt Patrouille
const OPT_KEYS = ['always', 'talks', 'tag', 'cost', 'confiscate', 'resets', 'resetAfter', 'sleeps', 'takt', 'torkel', 'flee', 'runner', 'to', 'start', 'hunts', 'blocker', 'thermal', 'stalks', 'blind', 'tore', 'koeder', 'resetMax', 'nurSachen', 'regie', 'freund', 'ansprechbar' /* ibiza:missionen: siehe REGIE; freund = heller Rahmen, ansprechbar = Tippen läuft hin (view.js) */];
const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const CONE_ON = new Set(['patrol', 'suspicious', 'investigate', 'alert', 'distracted']);
const CALM = new Set(['patrol', 'suspicious', 'investigate', 'distracted']); // ablenkbar
const TIMED = new Set(['stunned', 'eating', 'bribed']);

const FAIL = {
  down: 'Liegt flach.', cd: 'Noch nicht bereit.', carry: 'Mit der PS3 im Arm geht das nicht.', target: 'Kein gültiges Ziel.',
  path: 'Da komm ich nicht hin.', full: 'Taschen voll.', empty: 'Leer. Nur ein Zettel: „Bin beim Halving.“', done: 'Schon erledigt.',
  taken: 'Die trägt schon jemand.', noEnemy: 'Kein Gegner in der Nähe. Die Familie bleibt zu Hause.', sight: 'Keine Sichtlinie.',
  ability: 'Das kann der nicht.', extract: 'Abheben geht erst, wenn das Ziel erfüllt ist und alle auf der Plattform stehen.',
  noPair: 'Zum Tratschen braucht es zwei.', charges: 'Für heute ist Feierabend aufgebraucht.', quits: 'Der kündigt nicht.', far: 'Zu weit weg.',
  noDoze: 'Keine Wache in der Nähe, die ein Nickerchen braucht.', noRumor: 'Keine Wache in der Nähe, die das Gerücht hört.', noWay: 'Da kommt die Wache nicht hin.',
  notYours: 'Das ist nicht dein Rüther.', // v11 Koop: Befehl an die Einheit des Partners
  // v18
  occupied: 'Besetzt. Erst muss der da weg.', noThrow: 'Damit lässt sich nichts werfen.', held: 'Kommt gerade nicht weg.', needs: 'Dafür fehlt noch was.', hands: 'Hände voll.', wait: 'Noch nicht wieder.', noSoap: 'Keine Seife mehr.',
  blocked: 'Da steht jemand in der Tür.', noDoor: 'Die Tür bleibt, wie sie ist.', locked: 'Abgeschlossen. Dafür braucht es den Schlüssel.',
  noViewer: 'Keine Wache in der Nähe, die das Video sieht.', noLoot: 'Nichts zu verzinsen.', // v13 Moshe
  noPlate: 'Kein Teller mehr auf dem Tisch.', // Jahr 2027: Teller-Mechanik (eine gesperrte Fähigkeit bringt ihren Grund selbst mit: createQuest locked)
};
const NO_TARGET = { family: 'noEnemy', mittag: 'noDoze', crash: 'noRumor', neuesvideo: 'noViewer' }; // self-Fähigkeiten ohne Gegner im Umkreis
const END_TEXT = { allDown: 'Alle liegen flach. Die Haunebu fliegt ohne euch.', soloDown: 'liegt flach. Die Haunebu fliegt ohne dich.', time: 'Die Zeit ist um.', wake: 'Aufgewacht!', burnt: 'Verbrannt!', race: 'Zu langsam.', late: 'Die Zeit ist um. Ziel erfüllt, aber die Haunebu ist ohne euch abgehoben.', abort: 'Abgebrochen. Die Haunebu sammelt euch ein.', caught: 'Erwischt! „Das wird teuer!“', meter: 'Das war zu viel.', flut: 'Alles unter Wasser.', verlust: 'Zu viel weggetrieben.', teller: 'Der Tisch biegt sich. Mehr geht nicht.' };

const rad = d => d * Math.PI / 180;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { const d = (b - a) % (2 * Math.PI); return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d; };
const mid = o => ({ x: o.x + 0.5, y: o.y + 0.5 });
// v19: Sprüche überschreibbar: am Gegner (lines), an der Mission (lines[typ]), sonst die des Typs; je Spruchart einzeln
const linesOf = (st, e, kind) => e.lines?.[kind] || st.mission.lines?.[e.type]?.[kind] || ENEMY_TYPES[e.type].lines[kind];
const line = (st, e, kind) => { const l = linesOf(st, e, kind); return l?.length ? l[Math.floor(st.rng() * l.length) % l.length] : null; };
// Stefan redet nur über Kieser und Bulletproof Coffee (§0): hat der Typ eigene Sprüche unter einem der keys, gelten die statt fallback
const own = (st, e, keys, fallback) => { const k = keys.find(x => linesOf(st, e, x)); return k ? line(st, e, k) : fallback; };

export const tileAt = (st, x, y) => {
  x = Math.floor(x); y = Math.floor(y);
  return x < 0 || y < 0 || x >= st.w || y >= st.h ? '#' : st.tiles[y * st.w + x];
};
// v18: Viktors Giftgas-Wand (st.stink) hält Rüther auf
const walkable = st => (x, y) => { const i = y * st.w + x; return st.walk.has(st.tiles[i]) && !(st.stink[i] > st.time) && !(st.flut && flutTrocken(st, i)); }; // ibiza:missionen: Boote fahren nur, wo Wasser steht
// Gegner kommen nicht durch die Firewall (st.wall), Rüther schon
const walkE = st => (x, y) => { const i = y * st.w + x, c = st.tiles[i]; return st.walk.has(c) && c !== 'i' && !(st.wall[i] > st.time); };
// Sicht blockieren Wände/Deckung, Gas und Nebel (st.smoke: Deobombe); die blickdichte Firewall (st.fwOpaque) nur für Gegner (foe)
const blocker = (st, foe = false, thermal = false) => (x, y) => { // v21 thermal: Wärmebildkamera sieht durch Deckung ~
  if (x < 0 || y < 0 || x >= st.w || y >= st.h) return true;
  const i = y * st.w + x;
  return (OPAQUE.has(st.tiles[i]) && !(thermal && st.tiles[i] === '~')) || st.gas[i] > st.time || st.smoke[i] > st.time || (foe && st.fwOpaque[i] > st.time);
};
// Wer selbst in Gas, Nebel oder der blickdichten Firewall steht, sieht nichts (castRay/lineOfSight zählen die Startkachel nicht mit)
const blind = (st, e) => { const i = Math.floor(e.y) * st.w + Math.floor(e.x); return st.gas[i] > st.time || st.smoke[i] > st.time || st.fwOpaque[i] > st.time; };
// v18: mit wake.avoid meiden Rüther knarzende Dielen, wenn es einen anderen Weg gibt (jede Diele kostet CREAK_COST Kacheln Umweg).
// Wer auf eine Diele tippt oder keinen anderen Weg hat, geht trotzdem drüber.
const creaky = st => (x, y) => (st.tiles[y * st.w + x] === 'k' ? CREAK_COST : 0);
// >>> ibiza:missionen  Der Haken mission.regie: So bringt eine Mission ihre eigene Mechanik mit, statt dass jede einzeln in der Engine steht.
// Alles optional, ohne regie ändert sich nichts. R (letztes Argument) = Werkzeuge der Engine (REGIE unten), eigener Zustand am besten in st.regie.
//   start(st, R) einmal nach createQuest · vorab(st, dt, ev, R) je Tick vor den Figuren · schritt(st, dt, ev, R) je Tick nach allen Figuren (sieht
//   deren Ereignisse in ev), vor dem Ziel · ziel(st, R) → { done, total, min } für objective.type 'regie' (oder die Regie setzt st.objective selbst) ·
//   offen(st, R) → true = Ziel erreicht, zählt aber noch nicht
//   Befehle: befehl(st, u, c, ev, R) für { type: 'regel' } · weg(st, u, path, ev, R) → false = nicht laufen · kosten(st, ent, R) → (x, y) => Aufpreis je
//   Feld · darf(st, u, o, ev, R) → true | false statt der Prüfung · fertig(st, u, o, ev, R) → true = Objekt selbst erledigt ·
//   faehigkeit(st, u, id, stufe, p, ev, R) → != null = selbst erledigt · wurf(st, p, ev, R) → true = Landung einer Wurfsache selbst behandelt
//   Gegner: sieht(st, e, u, R) → false = fällt ihm nicht auf · gegner(st, e, dt, ev, R) → true statt Patrouille · gestellt(st, e, u, ev, R) → true statt
//   Festquatschen. Figuren mit regie: true bewegt nur die Regie (Zustand 'regie', ohne Kegel)
//   Ansicht (js/quest/view.js, V = Zeichenwerkzeuge): male(ebene, st, V), objekt, ereignis, leiste, knopf, auftrag, tippbar, tipp, gegnerTipp, sofort, bilder, gesichter
// Kein Bühnenwerk für andere: Flut, Koffer, Tore und schwere Lasten sind fertige Bausteine in js/quest/flut.js und laufen über Missionsdaten.
const regie = (st, name, ...a) => st.mission.regie?.[name]?.(st, ...a, REGIE);
// Werte einer Fähigkeit in dieser Mission: mission.faehigkeiten = { <id>: { ms, cd, texts … } } überschreibt einzelne Werte, wo eine
// Fähigkeit die Mission sonst aushebelt (Dauer länger als Abklingzeit). regie.faehigkeit übernimmt eine Fähigkeit ganz.
const werte = (st, id, level) => ({ ...params(id, level), ...st.mission.faehigkeiten?.[id] });
// <<<
const pathTo = (st, ent, tx, ty, near = 0) => findPath(st.w, st.h, ent.type && !ent.opt.tore ? walkE(st) : walkable(st), Math.floor(ent.x), Math.floor(ent.y), tx, ty, near, !ent.type && st.mission.wake?.avoid ? creaky(st) : !ent.type && st.mission.regie?.kosten ? regie(st, 'kosten', ent) : null /* ibiza:missionen */);
const rollMs = (st, [a, b]) => a + st.rng() * (b - a);
const buzzed = (st, e) => e.buzzUntil > st.time; // nach dem Kaffee
const enemySpeed = (st, e) => { const T = ENEMY_TYPES[e.type]; return T.speed * (buzzed(st, e) ? T.coffee.speed : 1) * gegnerTempo(st, e, T.flying); }; // ibiza:missionen: auch Gegner waten
const lvl = n => Math.min(3, Math.max(1, Math.floor(n) || 1));
const quitting = e => e.state === 'task' && e.task.kind === 'feierabend';
const isOut = e => e.state === 'ko' || quitting(e); // KO, gefesselt, gekündigt
const canTask = e => !isOut(e) && !TIMED.has(e.state);
const coneOn = e => !e.away && !e.opt.blind /* ibiza:missionen: opt.blind = sieht niemanden, auch nicht beim Anrempeln */ && (CONE_ON.has(e.state) || (e.state === 'task' && e.task.cone)); // v18: away = schaut im Takt weg
const nearest = (st, p, r, ok, n = Infinity) => st.enemies.filter(e => ok(e) && dist(e, p) <= r).sort((a, b) => dist(a, p) - dist(b, p)).slice(0, n);
const inRect = (f, x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= f.x0 && x <= f.x1 && y >= f.y0 && y <= f.y1; };
const zoneOf = (st, kind, p, flag) => st.effects.find(f => f.kind === kind && f.until > st.time && (!flag || f[flag]) && inRect(f, p.x, p.y));
const muted = (st, u) => st.effects.length > 0 && !!zoneOf(st, 'deo', u, 'mute'); // Deobombe Stufe 3: Geräusche gedämpft, Deckung

// ---------- Erzeugen ----------

// Setup → Karte. Neues Format (layouts): buildSetup aus missions.js; altes Format (map/variants direkt an der Mission,
// z. B. Test-Missionen): die Mission ist das einzige Layout, ungespiegelt, Variante per id/Objekt/Index oder rng.
function resolveSetup(m, setup, variant, rng) {
  if (!m.layouts) {
    const v = variant == null ? m.variants[Math.floor(rng() * m.variants.length) % m.variants.length]
      : typeof variant === 'object' ? variant
        : typeof variant === 'number' ? m.variants[variant] : m.variants.find(x => x.id === variant);
    if (!v) throw new Error('Unbekannte Variante');
    const rows = m.map.map(r => r.split(''));
    for (const [x, y, ch] of v.patch || []) rows[y][x] = ch;
    return { setup: { layoutId: null, variantId: v.id, mirror: false, seed: 0 }, built: { layout: m, variant: v, map: rows.map(r => r.join('')), gate: m.gate, enemies: v.enemies, coins: v.coins, mirror: false } };
  }
  if (!setup && variant != null) { // Kompatibilität: Variante (id/Objekt) ohne setup, ungespiegelt
    const id = typeof variant === 'object' ? variant.id : variant, l = m.layouts.find(x => x.variants.some(v => v.id === id));
    if (!l) throw new Error('Unbekannte Variante');
    setup = { layoutId: l.id, variantId: id, mirror: false, seed: Math.floor(rng() * 4294967296) };
  }
  setup ||= pickSetup(m, rng);
  const built = buildSetup(m, setup);
  if (!built?.map) throw new Error('Unbekanntes Layout oder Variante');
  return { setup, built };
}

// mission: Objekt oder id; setup: { layoutId, variantId, mirror, seed } (leer = pickSetup per rng);
// variant: nur Kompatibilität (id/Objekt); team: Kampfwerte (makeFighter), 1–3; bei mission.solo nur dieser Rüther.
// team[i].loadout (loadoutFor aus progress.js): [{id, level}, {id, level}, {id, level}|null]; fehlt es, gelten die 2 festen auf Stufe 1.
// v11 Koop: maxUnits (Koop 4, alle Karten haben 9 Plattform-Felder); team[i].owner 'host'|'guest' wird unit.owner (sonst null).
// v18: speedMult = Tempo-Faktor der eigenen Einheiten; Mission auch aus EVENT_BY_ID; layout.over und variant.over überschreiben Missionsfelder
// (z. B. Stromausfall: over: { dark: true }); legend = Objekte je Karten-Zeichen (Mission, vom Layout ergänzt).
// Jahr 2027 (Fundament 2): locked = { fähigkeit: Grund } sperrt einzelne Fähigkeiten für diese Runde (js/jahr/kern.js sperren);
// mission.units = Teamgröße der Mission (Vorgabe 3, z. B. 5 = alle Rüther; der Aufrufer reicht sie als maxUnits durch).
// Wie viele Rüther eine Mission höchstens mitnimmt: mission.units (1 bis 5), ohne Angabe 3. Die Ansicht (view.js) fragt hier,
// damit die Regel einen Test hat: Math.max(1, undefined | 0) || 3 ergab 1, jede Mission ohne units lief im Browser mit einem Rüther.
export const maxUnitsOf = m => Math.min(5, Math.max(1, (m?.units | 0) || 3));
export function createQuest({ mission, setup, variant, team, rng = Math.random, maxUnits = 3, speedMult = 1, locked = null }) {
  const m0 = typeof mission === 'string' ? MISSION_BY_ID[mission] || EVENT_BY_ID[mission] : mission;
  if (!m0) throw new Error('Unbekannte Mission');
  if (!team?.length) throw new Error('Kein Team');
  const { setup: su, built: b } = resolveSetup(m0, setup, variant, rng);
  const v = b.variant, rows = b.map;
  const lo = b.layout !== m0 ? b.layout?.over : null, m = lo || v.over ? { ...m0, ...lo, ...v.over } : m0;
  const legend = { ...m.legend, ...(b.layout !== m0 ? b.layout?.legend : null) };
  const h = rows.length, w = rows[0].length;
  const coinMap = b.coins && typeof b.coins === 'object' ? b.coins : null;
  const coins0 = typeof b.coins === 'number' ? b.coins : b.layout?.coins ?? m.coins ?? 2;
  const st = {
    missionId: m.id, variantId: v.id, layoutId: su.layoutId, mirror: !!b.mirror, setup: su, mission: m, variant: v, layout: b.layout,
    theme: m.theme, w, h, tiles: [], gas: new Float64Array(w * h), smoke: new Float64Array(w * h), wall: new Float64Array(w * h), fwOpaque: new Float64Array(w * h), paths: new Map(),
    time: 0, timeLimit: m.timeMs ?? null, alarm: 0, fullAlarm: false, alarmEver: false, contact: false, reinforceAt: 0, reinforced: 0,
    over: false, result: null, reason: null, paused: null, pausedBy: null, kieser: 0, videos: 0, fine: 0, solo: m.solo || null,
    units: [], enemies: [], objs: [], doors: [], pads: [], spots: [], effects: [], pending: [],
    delivered: 0, objective: null, gate: { x: b.gate[0], y: b.gate[1] }, lastSighting: null, nextId: 1, rng, dmgScale: 1, hpScale: 1,
    // v18
    legend, things: m.things || {}, zone: [], stink: new Float64Array(w * h), wake: 0, oven: m.oven ? { until: m.oven.ms, ms: m.oven.ms } : null,
    soap: m.soap || 0, laps: 0, brought: 0, cost: 0, caught: 0, strikes: 0, cp: null, thrown: 0, broken: [], taktB: false, fleeDone: false, dark: !!m.dark || !!m.light, winter: !!m.winter,
    speedMult: speedMult > 0 ? +speedMult : 1, lapK: m.objective.alert || 0, dyn: !!(m.closable || m.flee || m.key),
    // Jahr 2027: walk = begehbare Kacheln (mit Fahrzeug auf dem Wasser auch W), light = Lichtkegel mit Batterie, meter = Leiste der
    // Mission (nass …), siehe unten „Jahr 2027“
    walk: m.vehicle?.water ? BOAT : WALK, meter: 0,
    locked: locked && typeof locked === 'object' ? { ...locked } : {},
    // Teller-Mechanik (mission.teller, siehe unten): left = noch auf dem Tisch oder in der Hand, total = Ziel (wächst mit jedem Nachschlag)
    teller: m.teller ? { left: Math.max(1, m.teller.n | 0), total: Math.max(1, m.teller.n | 0), more: 0, taken: {} } : null,
    light: m.light ? { left: m.light.ms, ms: m.light.ms, r: m.light.r ?? 3, low: m.light.low ?? 1.2, used: 0 } : null,
    taktAt: m.takt?.at ? { x: (b.mirror ? w - 1 - m.takt.at[0] : m.takt.at[0]) + 0.5, y: m.takt.at[1] + 0.5 } : null,
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (legend[rows[y][x]]) { // Objekt aus der Legende: count = wie oft erledigt, open/content beim Suchen, cdUntil Sperre, free = Zutat schon bezahlt
      st.objs.push({ id: st.objs.length, kind: 'obj', ch: rows[y][x], x, y, count: 0, done: false, doneAt: 0, open: false, content: null, cdUntil: 0, free: false });
      st.tiles.push(legend[rows[y][x]].tall ? 'Q' : legend[rows[y][x]].enter ? '°' : 'O'); // ° = Türschild (offene Karte Ibiza): Man geht darüber (das am La Sal sperrte sonst den Gang zwischen Hecke und Haus), bleibt aber nicht darauf stehen
      continue;
    }
    if (rows[y][x] === 'Z') st.zone.push({ x, y });
    const ch = rows[y][x], kind = OBJ_TILE[ch], o = kind && { id: st.objs.length, kind, x, y };
    if (kind === 'vault') o.coins = coinMap?.[`${x},${y}`] ?? coins0;
    else if (kind === 'item') Object.assign(o, { taken: false, by: -1, delivered: false });
    else if (kind) o.done = false;
    if (kind === 'tree') Object.assign(o, { litAt: 0, spotted: false });
    if (o) st.objs.push(o);
    else if (ch === 'D' || ch === 'L') st.doors.push({ id: st.doors.length, x, y, locked: ch === 'L', opening: false, closed: false });
    else if (ch === 'P') st.pads.push({ x, y });
    st.tiles.push(ch === 'X' ? '.' : ch);
  }
  // v18 §6.5 Suchen: Inhalt je Gruppe (gleiches Zeichen) aus dem Missions-Seed: hits Treffer, traps Fallen, Rest leer
  const srng = seeded((su.seed ^ 0x9E3779B9) >>> 0);
  for (const ch of Object.keys(legend)) {
    const D = legend[ch], hits = D.hits ?? 1;
    if (D.kind !== 'search') continue;
    st.objs.filter(o => o.ch === ch).map(o => [srng(), o]).sort((p, q) => p[0] - q[0])
      .forEach(([, o], k) => { o.content = k < hits ? 'hit' : k < hits + (D.traps || 0) ? 'trap' : 'empty'; });
  }
  const type = m.objective.type;
  const total = type === 'steal' ? st.objs.reduce((s, o) => s + (o.coins || 0), 0) : COUNTED[type] ? st.objs.filter(o => o.kind === COUNTED[type]).length
    : type === 'do' ? st.objs.reduce((s, o) => s + goalN(st, o), 0) : type === 'laps' || type === 'bring' ? m.objective.n ?? 1 : type === 'teller' ? st.teller?.total ?? 1 : 1;
  st.objective = { type, label: m.objective.label, done: 0, total, min: m.objective.min ?? total, thing: m.objective.thing ?? null };
  // Start auf der Plattform, von der Mitte aus
  const cx = st.pads.reduce((s, p) => s + p.x, 0) / st.pads.length, cy = st.pads.reduce((s, p) => s + p.y, 0) / st.pads.length;
  st.spots = [...st.pads].sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy));
  const squad = m.solo ? [team.find(f => f.id === m.solo) || team[0]] : team.slice(0, maxUnits);
  squad.forEach((f, i) => {
    const p = st.spots[i % st.spots.length], seen = new Set();
    // Loadout kann im Koop vom Partner kommen: nur Listen gelten, der Filter prüft Fähigkeit, Rüther und Stufe
    const abilities = (Array.isArray(f.loadout) ? f.loadout : (FIXED[f.id] || []).map(id => ({ id, level: 1 })))
      .filter(a => a && canUse(a.id, f.id) && !seen.has(a.id) && seen.add(a.id)).map(a => ({ id: a.id, level: lvl(a.level) }));
    const charges = {};
    for (const a of abilities) { const c = params(a.id, a.level).charges; if (c != null) charges[a.id] = c; }
    st.units.push({
      i, id: f.id, name: f.name, rarity: f.rarity, level: f.level, power: f.power || 1, hp: f.maxBtc, maxHp: f.maxBtc,
      x: p.x + 0.5, y: p.y + 0.5, dir: 0, state: 'idle', path: [], goal: { x: p.x, y: p.y }, intent: null, busy: null,
      carry: 0, item: false, cd: {}, down: false, swingAt: 0,
      abilities, charges, disguiseUntil: 0, disguiseK: 1, vpSend: null, quickSteal: false, zins: null, interest: 0, // v13: Zinseszins
      // v18: thing = getragene Sache (Name aus mission.things), held = steht fest { until, by }, slowK/tags dauerhaft langsamer (Plätzchentüte),
      // clink = Klirr-Leiste 0…1, lap = läuft gerade durchs Bild, tile = Kachelindex (Eis, Dielen)
      thing: null, thingFrom: -1, held: null, immuneUntil: 0, slowK: 1, tags: [], clink: 0, lap: null, tile: p.y * w + p.x, start: { x: p.x + 0.5, y: p.y + 0.5 },

      owner: f.owner === 'host' || f.owner === 'guest' ? f.owner : null,
    });
  });
  const up = st.units.reduce((s, u) => s + u.abilities.reduce((t, a) => t + a.level - 1, 0), 0); // Stufen über 1 im Team
  st.dmgScale = st.units.reduce((s, u) => s + u.maxHp, 0) / st.units.length / DMG_REF * (1 + LV_DPS * up);
  st.hpScale = 1 + LV_HP * up;
  for (const d of b.enemies) addEnemy(st, d);
  flutStart(st); // ibiza:missionen
  regie(st, 'start'); // ibiza:missionen
  return st;
}

function addEnemy(st, d) {
  const T = ENEMY_TYPES[d.type];
  if (!T) throw new Error(`Unbekannter Gegner ${d.type}`);
  const dir = rad(d.dir ?? 0), patrol = (d.patrol || []).map(([x, y, wait = 0, wd]) => ({ x, y, wait, dir: wd == null ? null : rad(wd) }));
  const hp = Math.round(T.hp * MELEE_HP * st.hpScale);
  // task: Verhalten aus Fähigkeiten (state 'task'); *Until: Nachwirkungen; revealed: vom Spitzel aufgedeckt; melee: schlägt gerade zu; gone: gekündigt
  const e = {
    i: st.enemies.length, type: d.type, name: T.name, x: d.at[0] + 0.5, y: d.at[1] + 0.5, dir, hp, maxHp: hp,
    state: 'patrol', reason: null, until: 0, suspicion: 0, patrol,
    wp: 0, waitUntil: 0, waitDir: null, look: (d.look || []).map(rad), lookI: 0, lookAt: 0, lookDir: dir, home: { x: d.at[0], y: d.at[1], wait: 0, dir },
    path: [], goal: null, target: null, seen: -1, lastSeen: null, lostT: 0, swingAt: 0, repathAt: 0, bait: null, tied: false,
    reinforcement: !!d.reinforcement, coffeeAt: T.coffee ? st.time + rollMs(st, T.coffee.every) : 0, buzzUntil: 0, barkAt: 0,
    task: null, sightK: 1, tearyUntil: 0, grumpyUntil: 0, calmUntil: 0, spyUntil: 0, spyR: 0, saleAt: 0, revealed: false, melee: false, gone: false,
    // v18: opt = Eigenschaften (Typ-Vorgabe T.opt, vom Gegner in den Missionsdaten überschrieben); base = Grundzustand statt Patrouille;
    // away = schaut im Takt gerade weg
    opt: { ...T.opt }, lines: d.lines || null, lookMs: 0, base: null, away: false, gasAt: 0, freeUntil: 0, tk: 0, inZ: 0, cornered: false,
  };
  for (const k of OPT_KEYS) if (d[k] != null) e.opt[k] = d[k];
  e.base = e.opt.flee ? 'flee' : e.opt.runner ? 'run' : e.opt.hunts ? 'hunting' : e.opt.sleeps ? 'sleep' : e.opt.stalks ? 'stalk' : e.opt.regie ? 'regie' : null;
  if (e.base) e.state = e.base;
  st.enemies.push(e);
  return e;
}

// ---------- Abfragen für die Darstellung ----------

export function canExtract(st) {
  if (st.over || st.objective.done < st.objective.min) return false;
  const up = st.units.filter(u => !u.down);
  return up.length > 0 && up.every(u => tileAt(st, u.x, u.y) === 'P') && haunebuDa(st); // ibiza:missionen: erst wenn die Charter-Haunebu gelandet ist
}

// Tratsch: Treffpunkt der Streithähne auf ihrem Weg zueinander (Mitte des Wegs), nicht die Luftlinien-Mitte in der Wand.
// Ohne Weg (oder auf derselben Kachel) die Luftlinien-Mitte. Engine und Vorschau (view.js) nutzen dasselbe
export function tratschMeet(st, a, b) {
  const path = pathTo(st, a, Math.floor(b.x), Math.floor(b.y));
  return path?.length ? mid(path[Math.floor((path.length - 1) / 2)]) : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Ergebnis für onEnd und questResult(save, missionId, result, score, alarmFree, { kieser, videos, fine }).
// score = erfüllte Ziele (Raub: abgelieferte Münzen); jeder liegengelassene Rüther (down, nicht auf P) kostet 1.
export function questSummary(st) {
  const o = st.objective, alarmFree = !st.alarmEver;
  const leftBehind = st.units.filter(u => u.down && tileAt(st, u.x, u.y) !== 'P').length;
  return {
    result: st.result, reason: st.reason, missionId: st.missionId, layoutId: st.layoutId, variantId: st.variantId, mirror: st.mirror, setup: st.setup,
    score: Math.max(0, o.done - leftBehind), objective: { done: o.done, total: o.total, min: o.min }, timeMs: st.time, alarmFree,
    delivered: st.delivered, leftBehind, kieser: st.kieser, videos: st.videos, fine: st.fine,
    // v18: cost = Sats-Abzug durchs Festquatschen (wie fine vom Aufrufer abzuziehen), caught = wie oft festgequatscht; nur wenn es welche gab
    ...(st.cost || st.caught ? { cost: st.cost, caught: st.caught } : null),
    ...(st.thrown ? { thrown: st.thrown } : null),
    ...(st.light ? { light: { left: st.light.left, used: st.light.used } } : null), ...(st.mission.meter ? { meter: st.meter } : null), // Jahr 2027
    ...(st.teller ? { teller: { total: st.teller.total, more: st.teller.more } } : null),
  };
}

// ---------- v11 Koop: Schnappschuss (Host → Gast) ----------
// Alles außer dem Statischen (gleich aus createQuest mit gleichen Argumenten). Rasterflächen dünn als [i, bis, i, bis, …], nur aktive.
// ponytail: immer volle Schnappschüsse (ca. 6–8 KB); Deltas erst, wenn es über echtes Bluetooth ruckelt.
const STATIC = new Set(['tiles', 'paths', 'rng', 'mission', 'variant', 'layout', 'theme', 'w', 'h', 'gate', 'pads', 'spots', 'setup', 'legend', 'things', 'zone', 'taktAt', 'walk']);
const GRIDS = new Set(['gas', 'smoke', 'wall', 'fwOpaque', 'stink']);
const KEEP = new Set(['units', 'enemies', 'objs', 'doors']); // Objekt-Identität bleibt (die View hängt Interpolation per WeakMap daran)
// JSON-fest: Unendlich → ±MAX_VALUE (vergleicht sich gleich), undefined/NaN → null, Kommazahlen auf 3 Stellen, -0 → 0
function pack(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? (Number.isInteger(v) ? v : Math.round(v * 1000) / 1000) || 0 : v > 0 ? Number.MAX_VALUE : v < 0 ? -Number.MAX_VALUE : null;
  if (v === undefined) return null;
  if (!v || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(pack);
  const o = {};
  for (const k in v) o[k] = pack(v[k]);
  return o;
}
// Events für das Netz (dieselbe Regel wie der Schnappschuss)
export const packEvents = ev => pack(ev);

export function questSnapshot(st) {
  const s = {};
  for (const k in st) {
    if (STATIC.has(k)) continue;
    const v = st[k];
    if (GRIDS.has(k)) { const a = []; for (let i = 0; i < v.length; i++) if (v[i] > st.time) a.push(i, pack(v[i])); s[k] = a; } else s[k] = pack(v);
  }
  return s;
}

// Eingehende Daten: nur vorhandene eigene Schlüssel, keine __proto__-Zuweisung, Rasterindizes geprüft
const assign = (o, x, skip) => { for (const k of Object.keys(x)) if (k !== '__proto__' && !skip?.has(k)) o[k] = x[k]; return o; };
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
// Wer eine Einheit ist, setzt createQuest auf beiden Geräten mit gleichen Argumenten; der Schnappschuss ändert das nie
// (Spec §0: id, Seltenheit usw. landen beim Gast in Bildpfaden und Klassen, sie kommen nicht vom Host)
const UNIT_ID = new Set(['i', 'id', 'name', 'rarity', 'level', 'owner', 'abilities']);
export function applyQuestSnapshot(st, snap) {
  if (!isObj(snap)) return;
  for (const k of Object.keys(snap)) {
    if (STATIC.has(k) || !Object.hasOwn(st, k)) continue;
    const v = snap[k];
    if (GRIDS.has(k)) {
      const a = st[k];
      a.fill(0);
      if (Array.isArray(v)) for (let j = 0; j + 1 < v.length; j += 2) { const i = v[j]; if (Number.isInteger(i) && i >= 0 && i < a.length) a[i] = +v[j + 1] || 0; }
    } else if (KEEP.has(k)) {
      if (!Array.isArray(v)) continue;
      const arr = st[k];
      if (k === 'units') { v.forEach((x, i) => { if (isObj(arr[i]) && isObj(x)) assign(arr[i], x, UNIT_ID); }); continue; } // Anzahl fest
      v.forEach((x, i) => { if (isObj(arr[i]) && isObj(x)) assign(arr[i], x); else arr[i] = x; }); // neue Verstärkungen hängen sich an
      arr.length = v.length;
    } else if (k === 'effects') {
      if (!Array.isArray(v)) continue;
      const old = new Map(st.effects.map(f => [f.id, f]));
      st.effects = v.filter(isObj).map(f => (old.has(f.id) ? assign(old.get(f.id), f) : f));
    } else st[k] = v;
  }
  // Aufgebrochene Türen: die Kachel ist statisch, folgt aber den Türen (Sicht, Wege, Zeichnen)
  for (const d of st.doors) if (isObj(d) && !d.locked && !d.closed && tileAt(st, d.x, d.y) === 'L') st.tiles[Math.floor(d.y) * st.w + Math.floor(d.x)] = 'D';
  // v18: geschlossene Türen und gebrochene Eisplatten folgen ebenso
  for (const d of st.doors) if (isObj(d) && d.closed && tileAt(st, d.x, d.y) === 'D') st.tiles[Math.floor(d.y) * st.w + Math.floor(d.x)] = 'L';
  if (Array.isArray(st.broken)) for (const i of st.broken) if (Number.isInteger(i) && st.tiles[i] === 'i') st.tiles[i] = 'W';
}

// Kegelmaße; liefert ein geteiltes Objekt (Sichtprüfung je Gegner × Rüther × Schritt ohne Allokation), sofort auslesen
const CONE = { range: 0, half: 0 };
const coneOf = (st, e) => {
  const T = ENEMY_TYPES[e.type], c = buzzed(st, e) ? T.coffee : null;
  CONE.range = T.sight * (st.fullAlarm ? FULL_CONE : 1) * (c ? c.sight : 1) * e.sightK * (st.dark ? 0.5 : 1) * (st.mission.sight || 1) * (1 + st.lapK * st.laps); CONE.half = rad(T.angle * (c ? c.angle : 1)) / 2;
  return CONE;
};

// Sichtkegel als Polygon [Ursprung, Randpunkte …] in Kacheln, an Wänden, Deckung, Gas und Nebel abgeschnitten. [] = Kegel aus.
export function visibleCone(st, i) {
  const e = st.enemies[i];
  if (!e || !coneOn(e) || blind(st, e)) return [];
  const { range, half } = coneOf(st, e), blk = blocker(st, true, !!e.opt.thermal);
  const n = Math.max(8, Math.ceil(half * 2 / 0.07));
  const pts = [{ x: e.x, y: e.y }];
  for (let k = 0; k <= n; k++) {
    const a = e.dir - half + 2 * half * k / n, cx = Math.cos(a), cy = Math.sin(a);
    const d = castRay(blk, e.x, e.y, cx, cy, range);
    pts.push({ x: e.x + cx * d, y: e.y + cy * d });
  }
  return pts;
}

// Gültige Ziele einer Fähigkeit auf der Stufe der Einheit (zum Leuchten im Zielmodus). Reichweite egal, der Rüther läuft hin;
// inRange sagt, ob sofort. 'self': wer betroffen wäre; 'teammatePoint': die Teammitglieder (wessen Gesicht); reine Punktziele: [].
export function abilityTargets(st, unit, abilityId) {
  const u = st.units[unit], own = u?.abilities.find(a => a.id === abilityId);
  if (!own) return [];
  const id = own.id, p = werte(st, id, own.level), out = [], inR = (q, r) => dist(q, u) <= r;
  if (p.target === 'door') for (const d of st.doors) { if (d.locked && !d.opening) out.push({ door: d.id, ...mid(d), inRange: inR(mid(d), p.range) }); }
  if (p.target === 'enemy' || p.target === 'enemyThenPoint' || p.target === 'vaultOrDrone') for (const e of st.enemies) {
    if (enemyOk(id, e)) out.push({ enemy: e.i, x: e.x, y: e.y, inRange: inR(e, p.range) });
  }
  if (p.target === 'vaultOrDrone') for (const o of st.objs) { if (o.kind === 'vault' && o.coins > 0) out.push({ obj: o.id, ...mid(o), inRange: inR(mid(o), p.vaultRange) }); }
  if (p.target === 'teammatePoint') for (const t of st.units) out.push({ unit: t.i, x: t.x, y: t.y, inRange: true });
  if (p.target === 'self') for (const e of selfTargets(st, u, id, p)) out.push({ enemy: e.i, x: e.x, y: e.y, inRange: true });
  return out;
}

const enemyOk = (id, e) => !isOut(e) && (id !== 'wallet' || e.type === 'drohne') && (id !== 'feierabend' || QUITS.has(e.type)) && (!TASKY.has(id) || !TIMED.has(e.state));

// Wen trifft eine Fähigkeit ohne Ziel? Familie: die n nächsten (auch Betäubte); Tratsch: die 2 nächsten; Mittagsruhe/Crash/Video: alle im Umkreis
function selfTargets(st, u, id, p) {
  if (id === 'family') return nearest(st, u, p.range, e => !isOut(e), p.n);
  if (id === 'tratsch') return nearest(st, u, p.r, canTask, 2);
  if (id === 'mittag' || id === 'crash' || id === 'neuesvideo') return nearest(st, u, p.r, canTask);
  return [];
}

// ---------- Schritt ----------

// st.paused ('kieser' | 'video'): Zeit steht, nur {type:'resume'} und {type:'abort'} werden angenommen.
export function tick(st, dt, cmds = []) {
  const ev = [];
  if (st.over) return ev;
  for (const c of cmds) {
    if (st.paused && c.type !== 'resume' && c.type !== 'abort') continue;
    const n = ev.length;
    command(st, c, ev);
    if (c.by) for (let k = n; k < ev.length; k++) if (ev[k].type === 'fail') ev[k].by = c.by; // Koop: Meldung nur beim Absender
    if (st.over) return ev;
  }
  if (st.paused || !(dt > 0)) return ev; // taktische Pause: nur Befehle
  st.time += dt;
  st.contact = false;
  const done0 = st.objective.done;
  // v18: Weck-Leiste klingt ab, Takt der Mission (Karaoke, Kamera): Phase b
  if (st.wake > 0) st.wake = Math.max(0, st.wake - (st.mission.wake?.decay ?? WAKE_DECAY) * dt / 1000);
  const tk = st.mission.takt;
  if (tk) st.taktB = (st.time + (tk.offset || 0)) % (tk.a + tk.b) >= tk.a;
  // fällige Wurf-/Effekt-Folgen
  if (st.pending.length) {
    const due = st.pending.filter(p => p.at <= st.time);
    if (due.length) { st.pending = st.pending.filter(p => p.at > st.time); for (const p of due) resolve(st, p, ev); }
  }
  if (st.effects.length) {
    let walls = false;
    st.effects = st.effects.filter(f => {
      if (f.until > st.time) return true;
      ev.push({ type: 'effectEnd', effect: f.id, kind: f.kind, x: f.x, y: f.y });
      if (f.kind === 'firewall' || f.kind === 'wall') walls = true;
      if (f.alarmDrop) { st.alarm = Math.max(0, st.alarm - f.alarmDrop); ev.push({ type: 'alarmDrop', ability: 'kursalarm', effect: f.id, drop: f.alarmDrop, alarm: st.alarm }); }
      return false;
    });
    if (walls) wallChanged(st);
  }
  assignBaits(st, ev);
  spotFires(st, ev);
  fuses(st, ev);
  jahrStep(st, dt, ev); // Jahr 2027: Feuer breitet sich aus, Batterie, Zonen im Takt
  flutStep(st, dt, ev, HELFER); // ibiza:missionen
  if (!st.over) regie(st, 'vorab', dt, ev); // ibiza:missionen
  if (st.over) return ev;
  effectsStep(st, dt, ev);
  const blk = blocker(st), blkE = blocker(st, true);
  for (const u of st.units) updateUnit(st, u, dt, ev, blk);
  for (let k = 0, n = st.enemies.length; k < n && !st.paused && !st.over; k++) updateEnemy(st, st.enemies[k], dt, ev, blkE);
  if (st.over) return ev; // erwischt
  if (!st.paused) regie(st, 'schritt', dt, ev); // ibiza:missionen
  if (st.over) return ev;
  updateObjective(st);
  const o = st.objective;
  if (o.done !== done0) ev.push({ type: 'objective', kind: o.type, label: o.label, done: o.done, total: o.total, min: o.min, reached: o.done >= o.min });
  if (st.paused) return ev; // Kieser: Rest nach resume
  if (st.mission.finish === 'goal' && o.done >= o.min && !regie(st, 'offen') /* ibiza:missionen */) { end(st, 'success', 'goal', ev); return ev; } // v18: Türchen enden mit dem Ziel, ohne Abheben
  // globaler Alarm
  if (!st.contact) st.alarm = Math.max(0, st.alarm - ALARM_DECAY * dt / 1000);
  if (!st.fullAlarm && st.alarm >= 0.999) {
    st.fullAlarm = true; st.reinforceAt = st.time + REINFORCE_MS;
    ev.push({ type: 'fullAlarm', alarm: st.alarm, reinforceAt: st.reinforceAt });
  } else if (st.fullAlarm && st.alarm < ALARM_OFF) {
    st.fullAlarm = false;
    ev.push({ type: 'alarmOff', alarm: st.alarm });
  }
  if (st.fullAlarm && st.time >= st.reinforceAt) { st.reinforceAt += REINFORCE_MS; reinforce(st, ev); }
  if (st.units.every(u => u.down)) end(st, 'fail', 'allDown', ev);
  else if (st.timeLimit != null && st.time >= st.timeLimit) end(st, (o.type === 'steal' || o.type === 'survive') && o.done >= o.min ? 'success' : 'fail', 'time', ev);
  else if (st.oven && st.time >= st.oven.until) end(st, 'fail', 'burnt', ev); // v18 §6.9 Ofen-Uhr
  return ev;
}

// >>> ibiza:missionen  Bild eines Objekts: fertig = Bild, sobald es erledigt ist
export const objBild = (D, erledigt) => (erledigt && D.fertig) || D.art;
// <<<

// result: 'success' | 'fail' | 'abort' | 'half' (v18: Stefan war schneller, halbe Belohnung); texts[reason] geht vor dem Standardtext
function end(st, result, reason, ev) {
  if (st.over) return;
  st.over = true; st.result = result; st.reason = reason; st.paused = null;
  for (const u of st.units) { u.path = []; u.intent = null; u.busy = null; }
  const o = st.objective, t = st.mission.texts, late = reason === 'time' && o.done >= o.min; // Ziel geschafft, nur nicht abgehoben: kein „Heizung brummt weiter“
  const why = reason === 'allDown' && st.solo ? `${st.units[0].name} ${END_TEXT.soloDown}` : END_TEXT[reason];
  const text = result === 'success' ? t.success : result === 'half' ? t.half || t.success : result === 'abort' ? (t.abort || (st.mission.nofight ? 'Abgebrochen. Ihr geht nach Hause.' : END_TEXT.abort)) : late ? (st.mission.nofight ? 'Die Zeit ist um. Ziel erfüllt, aber zu spät.' : END_TEXT.late)
    : t[reason] ? t[reason] : `${why} ${t.fail}`;
  ev.push({ type: 'end', result, reason, text, setup: st.setup, fine: st.fine, kieser: st.kieser, videos: st.videos, summary: questSummary(st) });
}

const doneCount = (st, kind) => { let n = 0; for (const x of st.objs) if (x.kind === kind && x.done) n++; return n; };

function updateObjective(st) {
  const o = st.objective;
  if (o.type === 'steal') o.done = st.delivered;
  else if (COUNTED[o.type]) o.done = doneCount(st, COUNTED[o.type]);
  else if (o.type === 'fetch') o.done = st.objs.some(x => x.kind === 'item' && x.delivered) ? 1 : 0;
  // v18: do = erledigte Ziel-Objekte (zählt live: Zurücksetzer machen es wieder weniger), reach = alle im Zielbereich, laps, bring, flee
  else if (o.type === 'do') o.done = st.objs.reduce((s, x) => s + Math.min(x.count || 0, goalN(st, x)), 0);
  else if (o.type === 'reach') { const up = st.units.filter(u => !u.down); o.done = up.length && up.every(u => tileAt(st, u.x, u.y) === 'Z') ? 1 : 0; }
  else if (o.type === 'laps') o.done = st.laps;
  else if (o.type === 'bring') o.done = st.brought;
  else if (o.type === 'flee') o.done = st.fleeDone ? 1 : 0;
  else if (o.type === 'regie') Object.assign(o, regie(st, 'ziel')); // ibiza:missionen { done, total, min }; ohne ziel zählt die Regie selbst
  else if (o.type === 'koffer') o.done = st.koffer.fertig ? o.total : Math.min(st.koffer.voll, o.total - 1); // ibiza:missionen: voll zählt erst, wenn er zu ist
  else if (o.type === 'tore') o.done = st.tor; // ibiza:missionen: Tore einer Rennstrecke der Reihe nach
  else if (o.type === 'survive') o.done = st.time >= (st.mission.objective.ms ?? st.timeLimit ?? Infinity) ? 1 : 0; // Jahr 2027: durchhalten
  else if (o.type === 'teller') { const T = st.teller; o.total = o.min = T.total; o.done = T.total - T.left; } // Jahr 2027: Teller loswerden, das Ziel wächst mit jedem Nachschlag
  else o.done = st.objs.some(x => x.kind === 'plug' && x.done) ? 1 : 0;
}

const fail = (ev, u, action, reason, extra = {}) => { ev.push({ type: 'fail', unit: u ? u.i : null, action, reason, text: FAIL[reason], ...extra }); return false; };

// ---------- Befehle ----------

function command(st, c, ev) {
  if (c.type === 'abort') return end(st, 'abort', 'abort', ev);
  if (c.type === 'resume') return st.paused && resume(st, ev);
  if (c.type === 'catch') { // Debug „Stefan ruft“: Fänger (sonst der erste mit catches) erwischt die Einheit (sonst 0) sofort
    const e = st.enemies[c.enemy ?? st.enemies.findIndex(x => ENEMY_TYPES[x.type].catches)], u = st.units[c.unit ?? 0];
    return e && ENEMY_TYPES[e.type].catches && u && !u.down && catchUnit(st, e, u, ev);
  }
  if (c.type === 'extract') return canExtract(st) ? end(st, 'success', 'extract', ev) : fail(ev, null, 'extract', 'extract');
  const u = st.units[c.unit];
  if (!u) return;
  // v11 Koop: c.by ('host'|'guest') darf nur eigene Einheiten steuern; ohne by oder owner wie bisher. Wiederbeleben fremder geht (Ziel, nicht Täter)
  if (c.by && u.owner && u.owner !== c.by) return fail(ev, u, c.type, 'notYours');
  if (u.down) return fail(ev, u, c.type, 'down');
  if (u.held) return fail(ev, u, c.type, 'held'); // v18: festgequatscht
  u.soll = null; // ibiza:missionen: ein neuer Befehl geht vor dem Warten auf Wasser
  if (c.type === 'soap') return dropSoap(st, u, ev);
  if (c.type === 'regel') return regie(st, 'befehl', u, c, ev); // ibiza:missionen
  if (c.type === 'stop') { release(st, u, ev); cancelBusy(u, 'befehl', ev); u.path = []; u.intent = null; u.goal = null; return; }
  // Fähigkeiten: c.ability, c.target, dazu je Zieltyp c.target2 {x,y}, c.dir 'h'|'v', c.face (Index des Teammitglieds)
  if (c.type === 'move') {
    if (!c.to) return fail(ev, u, 'move', 'target');
    const t = freeNear(st, u, Math.floor(c.to.x), Math.floor(c.to.y));
    if (!t && st.flut?.boot && st.walk.has(tileAt(st, c.to.x, c.to.y))) { // ibiza:missionen: gerade zu flach: warten, bis der Schwall einen Weg öffnet
      release(st, u, ev); cancelBusy(u, 'befehl', ev);
      Object.assign(u, { intent: null, path: [], goal: null, soll: { x: Math.floor(c.to.x), y: Math.floor(c.to.y) } });
      return ev.push({ type: 'wartet', unit: u.i, text: 'Zu flach. Er wartet auf den Schwall.' });
    }
    if (!t) return fail(ev, u, 'move', 'path');
    const { path } = t, to = { x: t.x, y: t.y };
    if (regie(st, 'weg', u, path, ev) === false) return; // ibiza:missionen
    release(st, u, ev);
    cancelBusy(u, 'befehl', ev);
    u.intent = null; u.path = path; u.goal = to;
    return ev.push({ type: 'path', unit: u.i, to, path });
  }
  const it = c.type === 'interact' ? interactIntent(st, u, c.obj, ev) : c.type === 'ability' ? abilityIntent(st, u, c, ev) : c.type === 'door' ? doorIntent(st, u, c, ev) : c.type === 'throw' ? throwIntent(st, u, c, ev) : null;
  if (!it) return;
  // derselbe Auftrag noch mal (Tresor erneut angetippt): weiterarbeiten statt von vorn
  if (c.type === 'interact' && u.busy && (it.unit != null ? u.busy.unit === it.unit : u.busy.obj === it.obj)) return;
  release(st, u, ev);
  cancelBusy(u, 'befehl', ev);
  u.path = []; u.goal = null; u.intent = it;
  pursue(st, u, ev, blocker(st)); // sofort, wenn in Reichweite (auch in der Pause), sonst Weg berechnen
}

function interactIntent(st, u, obj, ev) {
  if (obj && typeof obj === 'object' && obj.unit != null) {
    const t = st.units[obj.unit];
    if (!t || t === u || !t.down) return fail(ev, u, 'interact', 'target');
    // Wer mitten im Schritt umfällt, liegt bis 0,71 neben der Kachelmitte; A* misst near aber von Mitte zu Mitte
    return { kind: 'interact', unit: t.i, range: REACH + 0.75, near: REACH };
  }
  const o = obj && typeof obj === 'object' ? st.objs.find(x => x.x === Math.floor(obj.x) && x.y === Math.floor(obj.y) && !x.gone) : st.objs[obj];
  if (!o) return fail(ev, u, 'interact', 'target');
  if (!checkObj(st, u, o, ev)) return null;
  return { kind: 'interact', obj: o.id, range: REACH, near: REACH };
}

function checkObj(st, u, o, ev) {
  if (o.kind === 'soap') return o.gone ? fail(ev, u, 'interact', 'target') : true;
  if (o.kind === 'obj') return checkUse(st, u, o, ev);
  if (o.kind === 'vault') {
    if (o.coins <= 0) return fail(ev, u, 'interact', 'empty', { obj: o.id });
    if (u.carry >= CARRY_MAX) return fail(ev, u, 'interact', 'full', { obj: o.id });
  }
  if (u.item) return fail(ev, u, 'interact', 'carry', { obj: o.id });
  if (o.done) return fail(ev, u, 'interact', 'done', { obj: o.id });
  if (o.kind === 'item' && (o.taken || o.delivered)) return fail(ev, u, 'interact', 'taken', { obj: o.id });
  return true;
}

const ON_GROUND = new Set(['mms', 'raubkopie', 'sale', 'horde', 'boeller']); // Startpunkt nur auf begehbarem Boden
// Insider-Tipp: Kommt die Wache zum Zielpunkt (Tür L, Wasser, Firewall)?
const guardWay = (st, e, q) => !!pathTo(st, e, Math.floor(q.x), Math.floor(q.y));
const notReady = (st, u, id, p) => (u.cd[id] || 0) > st.time ? 'cd' : p.charges != null && !(u.charges[id] > 0) ? 'charges' : null;

function abilityIntent(st, u, c, ev) {
  const own = u.abilities.find(a => a.id === c.ability), t = c.target || {};
  if (!own) return fail(ev, u, 'ability', 'ability', { ability: c.ability });
  const id = own.id, p = werte(st, id, own.level), kind = p.target, no = r => fail(ev, u, 'ability', r, { ability: id });
  if (st.locked[id]) return fail(ev, u, 'ability', 'locked', { ability: id, text: st.locked[id] }); // Jahr 2027: für einen Zeitraum gesperrt, mit Grund
  if (u.item) return no('carry');
  const why = notReady(st, u, id, p);
  if (why) return no(why);
  if (regie(st, 'faehigkeit', u, id, own.level, p, ev) != null) return null; // ibiza:missionen
  const it = { kind: 'ability', ability: id, range: p.range ?? 0, los: !!p.los, near: 0, target: null };
  const spot = q => q?.x != null && q.y != null && !SOLID.has(tileAt(st, q.x, q.y));
  const ground = q => spot(q) && WALK.has(tileAt(st, q.x, q.y)); // begehbar: Köder, Startpunkt der Kopie, Zielpunkte
  if (kind === 'self') {
    const n = selfTargets(st, u, id, p).length;
    if (id === 'tratsch' && n < 2) return no('noPair');
    if (NO_TARGET[id] && !n) return no(NO_TARGET[id]);
    it.target = {};
  } else if (kind === 'door') {
    const d = t.door != null ? st.doors[t.door] : st.doors.find(x => x.x === Math.floor(t.x) && x.y === Math.floor(t.y));
    if (!d || !d.locked || d.opening) return no('target');
    it.target = { door: d.id }; it.near = REACH;
  } else if (kind === 'vaultOrDrone' && t.enemy == null) {
    const o = t.obj != null ? st.objs[t.obj] : t.x != null ? st.objs.find(x => x.x === Math.floor(t.x) && x.y === Math.floor(t.y)) : null;
    if (!o || o.kind !== 'vault') return no('target');
    if (o.coins <= 0) return no('empty');
    if (u.carry >= CARRY_MAX) return no('full');
    Object.assign(it, { target: { obj: o.id }, range: p.vaultRange, near: REACH });
  } else if (kind === 'enemy' || kind === 'enemyThenPoint' || kind === 'vaultOrDrone') {
    const e = t.enemy != null ? st.enemies[t.enemy] : null;
    if (e && id === 'feierabend' && !isOut(e) && !QUITS.has(e.type)) return no('quits');
    if (!e || !enemyOk(id, e)) return no('target');
    if (kind === 'enemyThenPoint') {
      if (!ground(c.target2)) return no('target');
      if (dist(c.target2, e) > p.range2) return no('far');
      if (!guardWay(st, e, c.target2)) return no('noWay');
      it.target2 = { x: c.target2.x, y: c.target2.y };
    }
    it.target = { enemy: e.i }; it.near = p.range >= REACH ? REACH : 0;
  } else { // Punktziele: point, pointDir, pointThenPoint, teammatePoint
    if (!spot(t)) return no('target');
    if (ON_GROUND.has(id) && !ground(t)) return no('target'); // Köder ins Wasser frisst keiner, Schild und Horde stehen nicht im Fluss
    if (kind === 'pointThenPoint' || kind === 'teammatePoint') {
      if (!ground(c.target2)) return no('target');
      if (p.range2 && dist(c.target2, t) > p.range2) return no('far');
      it.target2 = { x: c.target2.x, y: c.target2.y };
    }
    if (kind === 'pointDir') it.dir = c.dir === 'v' ? 'v' : 'h';
    if (kind === 'teammatePoint') it.face = st.units[c.face] ? c.face : u.i;
    // Ziel darf hinter einer Wand liegen: hinlaufen nur bis sicher in Wurfweite
    it.target = { x: t.x, y: t.y }; it.near = Math.max(0, it.range - 1.42);
  }
  return it;
}

// Wo liegt das Ziel der Absicht gerade? null = ungültig geworden.
function intentPos(st, u, it) {
  if (it.kind === 'door') return mid(st.doors[it.door]);
  if (it.unit != null) { const t = st.units[it.unit]; return t.down ? t : null; }
  if (it.obj != null && it.kind === 'interact') return mid(st.objs[it.obj]);
  const t = it.target;
  if (!t) return null;
  if (t.door != null) { const d = st.doors[t.door]; return d.locked && !d.opening ? mid(d) : null; }
  if (t.enemy != null) { const e = st.enemies[t.enemy]; return e.state === 'ko' ? null : e; }
  if (t.obj != null) return mid(st.objs[t.obj]);
  if (t.x != null) return t;
  return u; // selbst
}

function pursue(st, u, ev, blk) {
  const it = u.intent, p = intentPos(st, u, it);
  if (!p) { u.intent = null; return fail(ev, u, it.kind, 'target', { ability: it.ability }); }
  const d = Math.hypot(p.x - u.x, p.y - u.y);
  const sight = !it.los || lineOfSight(blk, u.x, u.y, p.x, p.y);
  if (d <= it.range && sight) {
    u.intent = null; u.path = []; u.goal = null;
    return it.kind === 'ability' ? cast(st, u, it, ev, blk) : it.kind === 'door' ? toggleDoor(st, u, it, ev) : it.kind === 'throw' ? throwThing(st, u, it, ev) : begin(st, u, it, ev);
  }
  const tx = Math.floor(p.x), ty = Math.floor(p.y);
  if (u.path.length && it.tx === tx && it.ty === ty) return;
  // in Reichweite, aber ohne Sichtlinie (Regal an der Ecke): weiter auf das Ziel zu statt aufgeben
  let path = pathTo(st, u, tx, ty, it.los && d <= it.range && !sight ? 0 : it.near);
  // schon auf der Zielkachel, aber mitten im Schritt (Stopp oder neuer Befehl beim Laufen): erst in die Kachelmitte statt „Keine Sichtlinie.“
  const cx = Math.floor(u.x), cy = Math.floor(u.y);
  if (path && !path.length && Math.hypot(u.x - cx - 0.5, u.y - cy - 0.5) > 0.05) path = [{ x: cx, y: cy }];
  if (!path || !path.length) { u.intent = null; return fail(ev, u, it.kind, path ? 'sight' : 'path', { ability: it.ability }); }
  if (regie(st, 'weg', u, path, ev) === false) { u.intent = null; u.path = []; return; } // ibiza:missionen
  it.tx = tx; it.ty = ty; u.path = path;
}

// Nächste freie begehbare Kachel mit Weg (keine zwei Rüther auf demselben Ziel) → { x, y, path } oder null.
// Erst der nähere Ring, darin die nähere Kachel; Tipp auf die Plattform: P vor allem anderen, sonst geht Abheben nicht.
// Tipp auf Boden: nur die nächste Kachel (verschlossener Raum = „Da komm ich nicht hin.“); Tipp auf Wasser oder Wand:
// unerreichbare Kacheln (Schilfinsel) überspringen. ponytail: dann ein A* je Kandidat (≤ 49), reicht für einzelne Tipps
function freeNear(st, u, tx, ty) {
  const taken = new Set(st.units.filter(o => o !== u && !o.down).map(o => { const g = o.goal || o.path[o.path.length - 1] || { x: Math.floor(o.x), y: Math.floor(o.y) }; return g.y * st.w + g.x; }));
  const at = tileAt(st, tx, ty), pad = at === 'P', ground = st.walk.has(at), c = [];
  for (let y = ty - 3; y <= ty + 3; y++) for (let x = tx - 3; x <= tx + 3; x++) {
    const i = y * st.w + x;
    if (x < 0 || y < 0 || x >= st.w || y >= st.h || !st.walk.has(st.tiles[i]) || st.tiles[i] === '°' || taken.has(i)) continue;
    c.push({ x, y, p: pad && st.tiles[i] !== 'P' ? 1 : 0, r: Math.max(Math.abs(x - tx), Math.abs(y - ty)), d: Math.hypot(x - tx, y - ty) });
  }
  c.sort((a, b) => a.p - b.p || a.r - b.r || a.d - b.d);
  for (const t of c) {
    const path = pathTo(st, u, t.x, t.y);
    if (path) return { x: t.x, y: t.y, path };
    if (ground) return null;
  }
  return null;
}

// ---------- Rüther ----------

// v18: getragene Sache (things[name].slow), Plätzchentüte (slowK), Tempo-Faktor des Aufrufers (speedMult)
const speedRoh = (st, u) => (SPEED_SLOW[u.id] || SPEED) * (u.item ? ITEM_SLOW : 1) * (u.thing ? st.things[u.thing]?.slow ?? 1 : 1) * u.slowK * st.speedMult * (st.mission.vehicle?.speed ?? 1) * (1 - 0.4 * (u.wade || 0)); // v26: wade = Fluttiefe 0..1 (Ibiza-Unwetter)
// >>> ibiza:missionen  Warum: Schwimmen, Strömung und die Last zu mehreren ändern das Tempo (flut.js); HELFER = was flut.js aus der Engine braucht
const speedOf = (st, u) => flutTempo(st, u, speedRoh);
const HELFER = { end, pathTo, walk, line, reroute, cancelBusy, walkable, tempo: enemySpeed };
// <<<

// folgt ent.path (Kachelmitten); face=false lässt die Blickrichtung in Ruhe
function walk(ent, speed, dt, face = true) {
  let left = speed * dt / 1000;
  while (left > 0 && ent.path.length) {
    const n = ent.path[0], tx = n.x + 0.5, ty = n.y + 0.5, dx = tx - ent.x, dy = ty - ent.y, d = Math.hypot(dx, dy);
    if (face && d > 1e-6) ent.dir = Math.atan2(dy, dx);
    if (d <= left) { ent.x = tx; ent.y = ty; left -= d; ent.path.shift(); } else { ent.x += dx / d * left; ent.y += dy / d * left; left = 0; }
  }
}

// Rauswurf (mission.strikes): zurück zum letzten Speicherpunkt (st.cp, gesetzt von Objekten mit cp: true) bzw. zum Start.
// Was schon erledigt ist und was die Einheit trägt, bleibt; die Verwarnungen zählen wieder ab null.
function throwOut(st, u, ev) {
  const at = st.cp || u.start;
  Object.assign(u, { x: at.x, y: at.y, tile: Math.floor(at.y) * st.w + Math.floor(at.x), path: [], goal: null, intent: null, busy: null, immuneUntil: st.time + 6000 });
  st.strikes = 0; st.thrown++;
  for (const e of st.enemies) if (e.state === 'talk' || e.state === 'suspicious') Object.assign(e, { state: 'patrol', reason: null, suspicion: 0, path: [], goal: null, target: null, until: 0, calmUntil: st.time + GRACE_MS });
  ev.push({ type: 'thrown', unit: u.i, x: u.x, y: u.y, text: st.mission.texts?.thrown || 'Rausgeflogen.', cp: !!st.cp });
}

function updateUnit(st, u, dt, ev, blk) {
  if (u.disguiseUntil) disguise(st, u, ev);
  if (u.zins) compound(st, u, ev);
  if (u.held && st.time >= u.held.until) { // v18: Gespräch vorbei, kurz Ruhe vor dem nächsten
    const out = u.held.out;
    u.held = null; u.immuneUntil = st.time + IMMUNE_MS;
    if (out) return throwOut(st, u, ev);
    if (!u.intent && u.goal) u.path = pathTo(st, u, u.goal.x, u.goal.y) || []; // läuft danach weiter, wohin er wollte
    ev.push({ type: 'free', unit: u.i, x: u.x, y: u.y });
  }
  if (!u.down && !u.held) {
    if (u.busy) work(st, u, dt, ev);
    else {
      if (u.intent) pursue(st, u, ev, blk);
      if (u.path.length && !walkable(st)(u.path[0].x, u.path[0].y)) reroute(st, u); // v18: Gas-Wand, gebrochenes Eis, Tür zu
      if (u.path.length) walk(u, speedOf(st, u), dt);
      tileStep(st, u, ev);
      if (tileAt(st, u.x, u.y) === 'P') deliver(st, u, ev);
    }
    clinkStep(st, u, dt, ev);
    defend(st, u, ev);
  }
  u.state = u.down ? 'down' : u.held ? 'held' : u.busy ? 'busy' : u.path.length ? 'move' : 'idle';
}

function begin(st, u, it, ev) {
  let b, at;
  if (it.unit != null) {
    const t = st.units[it.unit];
    b = { kind: 'revive', unit: t.i, obj: null, t: 0, ms: ACT_MS.revive }; at = t;
  } else if (st.objs[it.obj].kind === 'soap' || st.objs[it.obj].kind === 'obj') { // v18: Seife aufheben, Objekt aus der Legende benutzen
    const o = st.objs[it.obj], D = st.legend[o.ch];
    if (!checkObj(st, u, o, ev)) return;
    b = D ? { kind: 'use', obj: o.id, unit: null, t: 0, ms: o.open ? SOAP_MS : D.ms ?? (D.kind === 'search' ? SEARCH_MS : USE_MS), hold: !!D.hold, ready: false, noiseAt: 0 }
      : { kind: 'soap', obj: o.id, unit: null, t: 0, ms: SOAP_MS };
    at = mid(o);
  } else {
    const o = st.objs[it.obj];
    if (!checkObj(st, u, o, ev)) return;
    const kind = ACT[o.kind];
    b = { kind, obj: o.id, unit: null, t: 0, ms: kind === 'fetch' ? st.mission.fetchMs || ACT_MS.fetch : kind === 'steal' ? stealMs(st) : ACT_MS[kind] }; at = mid(o);
    if (kind === 'steal' && u.quickSteal) { b.ms = 0; u.quickSteal = false; } // Plus 70 Prozent Stufe 3
    unmask(u, 'klau', ev);
  }
  u.busy = b; u.dir = angTo(u, at);
  ev.push({ type: 'interactStart', unit: u.i, kind: b.kind, obj: b.obj, target: b.unit, ms: b.ms, x: at.x, y: at.y });
}

function cancelBusy(u, reason, ev) {
  if (!u.busy) return;
  ev.push({ type: 'interactCancel', unit: u.i, kind: u.busy.kind, obj: u.busy.obj, target: u.busy.unit, reason, x: u.x, y: u.y });
  u.busy = null;
}

function work(st, u, dt, ev) {
  const b = u.busy;
  b.t += dt;
  if (b.kind === 'use') return useStep(st, u, b, dt, ev);
  if (b.kind === 'soap') return b.t >= b.ms && takeSoap(st, u, b, ev);
  if (NOISY.has(b.kind)) workNoise(st, u, dt, ev);
  if (b.t < b.ms) return;
  u.busy = null;
  if (b.kind === 'revive') {
    const t = st.units[b.unit];
    if (!t.down) return;
    t.down = false; t.hp = Math.max(1, Math.round(t.maxHp * REVIVE_HP)); t.state = 'idle'; t.goal = null;
    return ev.push({ type: 'revive', unit: u.i, target: t.i, hp: t.hp, x: t.x, y: t.y });
  }
  const o = st.objs[b.obj], at = mid(o);
  // ein zweiter Rüther am selben Objekt kann inzwischen fertig sein: neu prüfen statt doppelt verbuchen
  if (b.kind === 'steal' && o.coins <= 0) return fail(ev, u, 'interact', 'empty', { obj: o.id });
  if (o.done) return fail(ev, u, 'interact', 'done', { obj: o.id });
  if (b.kind === 'fetch' && o.taken) return fail(ev, u, 'interact', 'taken', { obj: o.id });
  if (b.kind === 'steal') {
    if (u.carry < CARRY_MAX) {
      o.coins--; u.carry++;
      ev.push({ type: 'steal', unit: u.i, obj: o.id, n: 1, coins: u.carry, left: o.coins, x: at.x, y: at.y });
    }
    if (o.coins > 0 && u.carry < CARRY_MAX) u.busy = { ...b, t: 0, ms: stealMs(st) }; // nächste Münze (wieder normal lang)
    else if (!o.coins) ev.push({ type: 'vaultEmpty', obj: o.id, x: at.x, y: at.y });
  } else if (b.kind === 'sabotage' || b.kind === 'valve' || b.kind === 'ignite') {
    o.done = true;
    if (b.kind === 'ignite') o.litAt = st.time; // brennt ab jetzt dauerhaft, Ranger bemerken es nach FIRE_MS
    ev.push({ type: b.kind, unit: u.i, obj: o.id, x: at.x, y: at.y, done: doneCount(st, o.kind), total: st.objective.total });
  } else if (b.kind === 'fetch') {
    o.taken = true; o.by = u.i; u.item = true;
    ev.push({ type: 'pickup', unit: u.i, obj: o.id, x: at.x, y: at.y });
    if (st.mission.pickupNoise && !muted(st, u)) noise(st, at.x, at.y, st.mission.pickupNoise, 'alarmanlage', ev);
  } else if (b.kind === 'unplug') {
    o.done = true;
    ev.push({ type: 'unplug', unit: u.i, obj: o.id, x: at.x, y: at.y });
  }
}

function deliver(st, u, ev) {
  if (u.carry) { // v13: der Zinseszins (u.interest) kommt mit an Bord; delivered darf objective.total übersteigen
    const n = u.carry + u.interest;
    st.delivered += n;
    ev.push({ type: 'deliver', unit: u.i, coins: n, interest: u.interest, item: false, total: st.delivered, x: u.x, y: u.y });
    u.carry = 0; u.interest = 0;
  }
  if (u.item) {
    const o = st.objs.find(x => x.kind === 'item' && x.by === u.i);
    u.item = false;
    if (o) { o.delivered = true; o.x = Math.floor(u.x); o.y = Math.floor(u.y); }
    ev.push({ type: 'deliver', unit: u.i, coins: 0, item: true, total: st.delivered, x: u.x, y: u.y });
  }
  if (u.thing && st.objective.type === 'bring' && u.thing === st.objective.thing) { // v18: Sache zur Plattform gebracht
    st.brought++;
    ev.push({ type: 'bring', unit: u.i, thing: u.thing, total: st.brought, x: u.x, y: u.y });
    u.thing = null; u.thingFrom = -1;
  }
}

// Klappern bei der Arbeit: ruhige Wachen in WORK_R Kacheln werden misstrauisch und sehen nach, Dösende wachen auf.
// Im Deo-Nebel Stufe 3 hört es keiner.
function workNoise(st, u, dt, ev) {
  if (muted(st, u)) return;
  for (const e of st.enemies) {
    if (dist(e, u) > WORK_R) continue;
    if (e.state === 'task' && e.task.kind === 'mittag') { wakeDozer(st, e, ev); continue; }
    if (!CALM.has(e.state) || e.bait != null || e.seen === u.i || e.calmUntil > st.time) continue;
    e.suspicion = Math.min(SUS_SHOW, e.suspicion + WORK_SUS * dt / 1000);
    if (e.suspicion >= SUS_SHOW && e.state !== 'investigate') {
      investigate(st, e, u, SUS_SHOW);
      ev.push({ type: 'heard', enemy: e.i, unit: u.i, x: e.x, y: e.y, say: own(st, e, ['heard'], 'Was klappert da?') });
    }
  }
}

// Vice-President-Auftritt: Ablauf und Stufe 3 („Gehen Sie mal zum Tor!“ an die erste ruhige Wache in sendR)
function disguise(st, u, ev) {
  if (st.time >= u.disguiseUntil || u.down) return unmask(u, u.down ? 'flach' : 'zeit', ev);
  if (!u.vpSend) return;
  const e = st.enemies.find(x => (CALM.has(x.state) || x.state === 'suspicious') && dist(x, u) <= u.vpSend.r);
  if (!e) return;
  ev.push({ type: 'vpSend', unit: u.i, enemy: e.i, ms: u.vpSend.ms, x: u.x, y: u.y, say: 'Gehen Sie mal zum Tor!' });
  setTask(st, e, { kind: 'vp', to: st.gate, near: REACH, ms: Infinity, end: st.time + u.vpSend.ms, cone: true }, ev, 'Sofort, Herr Vizepräsident!');
  u.vpSend = null;
}

// Der Zinseszins (v13 §2): zur Fälligkeit verdoppelt sich die getragene Beute als interest (times-mal); flach oder ohne Beute verfällt er,
// erwischt nullt ihn catchUnit. interest folgt der Beute: abgeliefert mit ihr (deliver), weg mit ihr.
function compound(st, u, ev) {
  const z = u.zins;
  if (u.down || !u.carry) { u.zins = null; return; }
  if (st.time < z.at) return;
  u.interest += u.carry;
  if (--z.left > 0) z.at += z.ms; else u.zins = null;
  ev.push({ type: 'zins', unit: u.i, amount: u.carry, interest: u.interest, left: Math.max(0, z.left), next: u.zins ? z.at : null, x: u.x, y: u.y });
}

// Tarnung bricht: Klauen/Sabotieren ('klau'), Prügeln ('angriff'), abgelaufen ('zeit'), umgefallen ('flach')
function unmask(u, reason, ev) {
  if (!u.disguiseUntil) return;
  u.disguiseUntil = 0; u.vpSend = null;
  ev.push({ type: 'disguiseEnd', unit: u.i, reason, x: u.x, y: u.y });
}

// Automatische Gegenwehr gegen angrenzende alarmierte Gegner: DEFEND × power pro s
function defend(st, u, ev) {
  if (st.time < u.swingAt) return;
  let foe = null, fd = MELEE;
  for (const e of st.enemies) if (e.state === 'alert') { const d = dist(u, e); if (d <= fd) { foe = e; fd = d; } }
  if (!foe) return;
  unmask(u, 'angriff', ev);
  u.swingAt = st.time + SWING_MS;
  const dmg = Math.max(1, Math.round(DEFEND * u.power));
  foe.hp = Math.max(0, foe.hp - dmg);
  ev.push({ type: 'hit', from: 'unit', unit: u.i, enemy: foe.i, damage: dmg, hp: foe.hp, x: foe.x, y: foe.y });
  if (!foe.hp) ko(st, foe, 'kampf', false, ev);
}

function hurtUnit(st, u, n, e, ev) {
  u.hp = Math.max(0, u.hp - n);
  ev.push({ type: 'hit', from: 'enemy', unit: u.i, enemy: e.i, damage: n, hp: u.hp, x: u.x, y: u.y });
  cancelBusy(u, 'treffer', ev);
  if (u.hp) return;
  u.down = true; u.path = []; u.intent = null; u.goal = null; u.state = 'down';
  ev.push({ type: 'down', unit: u.i, by: e.i, x: u.x, y: u.y });
}

// ---------- Fähigkeiten ----------

// Spezialgegner bekommen bei manchen Fähigkeiten nur special × Dauer
const dur = (e, p, ms = p.ms) => Math.round(ms * (p.special && SPECIAL.has(e.type) ? p.special : 1));
const second = (st, e, r, ok = canTask) => (r ? nearest(st, e, r, x => x !== e && ok(x), 1)[0] || null : null);

// Rechteck w×h um die Kachel von (x,y) als Effekt; tiles = die nicht festen Kacheln darin
function rectEffect(st, kind, x, y, w, h, ms, extra = {}) {
  const cx = Math.floor(x), cy = Math.floor(y), x0 = cx - Math.floor(w / 2), y0 = cy - Math.floor(h / 2), tiles = [];
  for (let ty = y0; ty < y0 + h; ty++) for (let tx = x0; tx < x0 + w; tx++) if (!SOLID.has(tileAt(st, tx, ty))) tiles.push({ x: tx, y: ty });
  const f = { id: st.nextId++, kind, x: cx + 0.5, y: cy + 0.5, x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, tiles, until: st.time + ms, ms, ...extra };
  st.effects.push(f);
  return f;
}
const paint = (st, arr, tiles, until) => { for (const q of tiles) { const i = q.y * st.w + q.x; arr[i] = Math.max(arr[i], until); } };
const rectOf = f => ({ x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1 });

function stun(st, e, reason, ms, ev, say, state = 'stunned', extra = {}) {
  timed(e, state, reason, st.time + ms);
  ev.push({ type: 'stun', enemy: e.i, reason, ms, x: e.x, y: e.y, say, ...extra });
}

function cast(st, u, it, ev) {
  const id = it.ability, own = u.abilities.find(a => a.id === id), p = werte(st, id, own.level), t = it.target;
  const no = r => fail(ev, u, 'ability', r, { ability: id });
  if (u.item) return no('carry');
  const why = notReady(st, u, id, p);
  if (why) return no(why);
  const e = t.enemy != null ? st.enemies[t.enemy] : null;
  if (e && !enemyOk(id, e)) return no('target');
  if (e) u.dir = angTo(u, e);
  const A = abilityDef(id); // Jahr 2027: as = Event-Fähigkeit eines Monats, die wie eine vorhandene wirkt (eigene Werte, Name, Spruch)
  const base = { type: 'ability', unit: u.i, ability: id, level: own.level, name: A.name, x: u.x, y: u.y, ...(A.as && { as: A.as }) };
  const flight = q => Math.round(350 + 70 * dist(u, q));
  switch (A.as || id) {
    case 'plus70': {
      const d = st.doors[t.door];
      d.opening = true;
      st.pending.push({ at: st.time + 900, kind: 'door', door: d.id, by: u.i, noise: p.noise || 0 });
      if (p.quickSteal) u.quickSteal = true;
      ev.push({ ...base, door: d.id, tx: d.x + 0.5, ty: d.y + 0.5, ms: 900, silent: !p.noise, quick: !!p.quickSteal });
      break;
    }
    case 'beer': case 'mms': case 'kursalarm': case 'schlange': { // Würfe: Wirkung bei der Landung (resolve)
      const ms = flight(t);
      st.pending.push({ at: st.time + ms, kind: id, x: t.x, y: t.y, by: u.i, p });
      const extra = id === 'beer' ? { item: 'can', puddle: !!p.puddle } : id === 'mms' ? { item: 'mms', portions: p.portions }
        : id === 'schlange' ? { item: 'queue', r: p.r, block: p.block || 0, say: '12 Personen schließen gerade ihre Bestellung ab.' } : { item: 'phone', stare: p.ms, r: p.r };
      ev.push({ ...base, ...extra, tx: t.x, ty: t.y, ms });
      break;
    }
    case 'boeller': { // v19: fliegt, liegt mit brennender Lunte (Effekt 'fuse'), knallt dann (resolve)
      const fly = flight(t), at = { x: Math.floor(t.x) + 0.5, y: Math.floor(t.y) + 0.5 };
      const f = { id: st.nextId++, kind: 'fuse', ...at, land: st.time + fly, until: st.time + fly + p.fuse, ms: fly + p.fuse };
      st.effects.push(f);
      st.pending.push({ at: f.until, kind: 'boeller', ...at, by: u.i, p });
      ev.push({ ...base, item: 'boeller', effect: f.id, tx: at.x, ty: at.y, ms: fly, fuse: p.fuse, r: p.r, say: 'Denkt an eure Finger!' });
      break;
    }
    case 'vp':
      Object.assign(u, { disguiseUntil: st.time + p.ms, disguiseK: p.himmler, vpSend: p.send ? { ms: p.send, r: p.sendR } : null });
      ev.push({ ...base, ms: p.ms, until: u.disguiseUntil, send: !!p.send, say: 'Rüther, Vice President. Ich bin angemeldet.' });
      break;
    case 'wlan': {
      const f = rectEffect(st, 'wlan', t.x, t.y, p.size, p.size, p.ms, { sight: p.sight, funkloch: !!p.funkloch });
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, size: p.size, rect: rectOf(f), tiles: f.tiles, ms: p.ms, funkloch: f.funkloch });
      break;
    }
    case 'family': {
      const targets = selfTargets(st, u, id, p);
      if (!targets.length) return no('noEnemy');
      const ms = 1500;
      for (const x of targets) timed(x, 'stunned', 'family', st.time + ms);
      st.pending.push({ at: st.time + ms, kind: 'family', targets: targets.map(x => x.i), by: u.i, x: u.x, y: u.y, noise: p.noise || 0 });
      // die echten Christian und Micha rennen vom nächsten Kartenrand heran
      const helpers = ['christian', 'micha'].map((hid, k) => {
        const x = targets[k % targets.length];
        return { id: hid, enemy: x.i, x: x.x < st.w / 2 ? 0 : st.w, y: x.y, tx: x.x, ty: x.y };
      });
      ev.push({ ...base, targets: targets.map(x => x.i), helpers, ms, silent: !p.noise });
      break;
    }
    case 'junge': {
      const ms = dur(e, p), at = { x: u.x, y: u.y };
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms, say: A.say || 'Junge, komm mal her!' });
      setTask(st, e, { kind: 'junge', to: at, near: REACH, ms, face: at, calm: p.calm || 0 }, ev, 'Ich hab doch gar nix gemacht!');
      break;
    }
    case 'mittag': case 'crash': {
      const hit = selfTargets(st, u, id, p);
      if (!hit.length) return no(NO_TARGET[id]);
      ev.push({ ...base, enemies: hit.map(x => x.i), r: p.r, ms: p.ms, say: id === 'mittag' ? 'Mittagsruhe! Alle mal hinlegen.' : 'Psst. Morgen crasht alles.' });
      for (const x of hit) {
        if (id === 'mittag') setTask(st, x, { kind: 'mittag', ms: p.ms, wakeR: p.wakeR, grumpy: p.grumpy }, ev, 'Zzz …');
        else setTask(st, x, { kind: 'crash', ms: dur(x, p), panic: p.panic || 0 }, ev, 'Mein Depot! Alles rot!');
      }
      break;
    }
    case 'tratsch': {
      const [a, b] = selfTargets(st, u, id, p);
      if (!b) return no('noPair');
      const meet = tratschMeet(st, a, b); // bis 1 Kachel heran (nicht schräg über eine Wandecke), damit sie sich sehen
      ev.push({ ...base, enemies: [a.i, b.i], meet, ms: p.ms, say: 'Habt ihr gehört, was der über dich erzählt?' });
      setTask(st, a, { kind: 'tratsch', to: meet, near: 1, ms: dur(a, p), cone: true, trust: u.i, faceEnemy: b.i, pair: b.i, swap: !!p.swap }, ev, 'Was hast du über mich gesagt?');
      setTask(st, b, { kind: 'tratsch', to: meet, near: 1, ms: dur(b, p), cone: true, trust: u.i, faceEnemy: a.i, pair: a.i, swap: !!p.swap }, ev, 'Ich? Du hast doch angefangen!');
      break;
    }
    case 'mutter': {
      const ms = dur(e, p);
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms, say: 'Ich ruf deine Mutter an!' });
      setTask(st, e, { kind: 'mutter', to: st.gate, near: REACH, ms: Infinity, end: st.time + ms, teary: p.teary || 0 }, ev, 'Mama? Nein, ich hab nix angestellt!');
      break;
    }
    case 'gas': { // Stufe 3: 3×5, dir 'h' = quer (5 breit), 'v' = längs (5 hoch)
      const [w, h] = it.dir === 'v' ? [p.w, p.h] : [p.h, p.w];
      const f = rectEffect(st, 'gas', t.x, t.y, w, h, p.ms, { dir: it.dir || null });
      paint(st, st.gas, f.tiles, f.until);
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, tiles: f.tiles, rect: rectOf(f), dir: f.dir, ms: p.ms });
      break;
    }
    case 'argue': {
      const two = second(st, e, p.second);
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms: p.ms, say: A.say || ARGUE, second: two ? two.i : -1 });
      stun(st, e, 'argue', p.ms, ev, '…');
      if (two) stun(st, two, 'argue', p.ms, ev, '…', 'stunned', { listener: true });
      break;
    }
    case 'insider': {
      const to = it.target2;
      if (!guardWay(st, e, to)) return no('noWay'); // inzwischen versperrt: keine Abklingzeit
      const two = second(st, e, p.second);
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, to, ms: dur(e, p), second: two ? two.i : -1, say: 'Psst. Da drüben gibt’s gleich Freibier.' });
      setTask(st, e, { kind: 'insider', to, ms: dur(e, p), cone: true, trust: u.i }, ev, 'Echt? Bin unterwegs.');
      if (two) setTask(st, two, { kind: 'insider', to, near: REACH, ms: dur(two, p), cone: true, trust: u.i }, ev, 'Warte, ich komm mit!');
      break;
    }
    case 'deo': {
      const f = rectEffect(st, 'deo', t.x, t.y, p.size, p.size, p.ms, { mute: !!p.mute });
      paint(st, st.smoke, f.tiles, f.until);
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, size: p.size, rect: rectOf(f), tiles: f.tiles, ms: p.ms, mute: f.mute });
      break;
    }
    case 'wallet': {
      if (t.obj != null) {
        const o = st.objs[t.obj], n = Math.min(CARRY_MAX - u.carry, o.coins), at = mid(o);
        if (!o.coins) return no('empty');
        if (n <= 0) return no('full');
        o.coins -= n; u.carry += n;
        const steals = [{ type: 'steal', unit: u.i, obj: o.id, n, coins: u.carry, left: o.coins, x: at.x, y: at.y, instant: true }], shared = [];
        // Stufe 3: Teamkameraden in share Kacheln bekommen am selben Tresor auch volle Taschen
        if (p.share) for (const m of st.units) {
          const k = Math.min(CARRY_MAX - m.carry, o.coins);
          if (m === u || m.down || m.item || k <= 0 || dist(m, u) > p.share) continue;
          o.coins -= k; m.carry += k;
          shared.push({ unit: m.i, coins: k });
          unmask(m, 'klau', ev);
          steals.push({ type: 'steal', unit: m.i, obj: o.id, n: k, coins: m.carry, left: o.coins, x: at.x, y: at.y, instant: true, shared: true });
        }
        steals[0].left = o.coins + shared.reduce((s, x) => s + x.coins, 0);
        ev.push({ ...base, mode: 'vault', obj: o.id, coins: n, shared, tx: at.x, ty: at.y, ms: 800 }, ...steals);
        if (!o.coins) ev.push({ type: 'vaultEmpty', obj: o.id, x: at.x, y: at.y });
      } else {
        ev.push({ ...base, mode: 'drone', enemy: e.i, tx: e.x, ty: e.y, ms: p.ms });
        stun(st, e, 'hack', p.ms, ev);
      }
      break;
    }
    case 'controller': {
      const ms = Math.round(300 + 60 * dist(u, e));
      st.pending.push({ at: st.time + ms, kind: 'controller', enemy: e.i, by: u.i, ms: p.ms, bounce: p.bounce || 0 });
      ev.push({ ...base, item: 'controller', enemy: e.i, tx: e.x, ty: e.y, ms, ko: p.ms, bounce: !!p.bounce });
      break;
    }
    case 'firewall': { // dir 'h' = quer (Reihe), 'v' = längs (Spalte)
      const f = rectEffect(st, 'firewall', t.x, t.y, it.dir === 'v' ? 1 : p.len, it.dir === 'v' ? p.len : 1, p.ms, { dir: it.dir, opaque: !!p.opaque });
      paint(st, st.wall, f.tiles, f.until);
      if (f.opaque) paint(st, st.fwOpaque, f.tiles, f.until); // nur Gegner sehen nicht durch, Rüther schon
      wallChanged(st);
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, tiles: f.tiles, rect: rectOf(f), dir: f.dir, ms: p.ms, opaque: f.opaque });
      break;
    }
    case 'raubkopie': {
      const sx = Math.floor(t.x), sy = Math.floor(t.y), to = { x: Math.floor(it.target2.x) + 0.5, y: Math.floor(it.target2.y) + 0.5 };
      const path = findPath(st.w, st.h, walkable(st), sx, sy, Math.floor(to.x), Math.floor(to.y));
      if (!path) return no('path');
      const face = st.units[it.face] || u;
      const f = { id: st.nextId++, kind: 'decoy', face: face.id, faceUnit: face.i, x: sx + 0.5, y: sy + 0.5, dir: 0, path, until: st.time + p.ms, ms: p.ms, confuse: p.confuse || 0, hit: [] };
      st.effects.push(f);
      ev.push({ ...base, effect: f.id, face: f.face, faceUnit: f.faceUnit, from: { x: f.x, y: f.y }, to, path: path.slice(), ms: p.ms, confuse: f.confuse });
      break;
    }
    case 'vibra': {
      const two = second(st, e, p.second);
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms: p.ms, second: two ? two.i : -1 });
      for (const x of two ? [e, two] : [e]) setTask(st, x, { kind: 'vibra', ms: p.ms }, ev, x === e ? '*brrr* Moment, Nachricht.' : '*brrr* Gruppen-Chat?');
      break;
    }
    case 'credits':
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms: p.ms, spy: p.spy || 0, spyR: p.spyR || 0 });
      stun(st, e, 'bribe', p.ms, ev, 'Für den Preis hab ich nix gesehen.', 'bribed');
      e.dir = angTo(u, e); // dreht sich weg und zählt Geld
      if (p.spy) { e.spyUntil = st.time + p.spy; e.spyR = p.spyR; }
      break;
    case 'horde': {
      const sx = Math.floor(t.x), sy = Math.floor(t.y);
      const path = it.target2 ? findPath(st.w, st.h, walkable(st), sx, sy, Math.floor(it.target2.x), Math.floor(it.target2.y)) || [] : [];
      const f = { id: st.nextId++, kind: 'horde', x: sx + 0.5, y: sy + 0.5, dir: 0, half: Math.floor(p.size / 2), path, until: st.time + p.ms, ms: p.ms };
      st.effects.push(f);
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, size: p.size, path: path.slice(), ms: p.ms });
      hordeStep(st, f, 0, ev);
      break;
    }
    case 'sale': {
      const mine = st.effects.filter(f => f.kind === 'sale' && f.by === u.i), old = mine.length >= p.max ? mine[0] : null;
      if (old) { st.effects.splice(st.effects.indexOf(old), 1); ev.push({ type: 'effectEnd', effect: old.id, kind: 'sale', x: old.x, y: old.y, reason: 'ersetzt' }); }
      const f = { id: st.nextId++, kind: 'sale', x: Math.floor(t.x) + 0.5, y: Math.floor(t.y) + 0.5, until: st.time + p.ms, ms: p.ms, r: p.r, stop: p.stop, every: p.every, by: u.i };
      st.effects.push(f);
      ev.push({ ...base, effect: f.id, tx: f.x, ty: f.y, ms: p.ms, r: p.r, stop: p.stop, removed: old ? old.id : null });
      break;
    }
    case 'feierabend': {
      const buddy = second(st, e, p.buddy, x => !isOut(x) && QUITS.has(x.type));
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, buddy: buddy ? buddy.i : -1, charges: u.charges[id] - 1, say: 'Mach doch mal Feierabend!' });
      for (const x of buddy ? [e, buddy] : [e]) setTask(st, x, { kind: 'feierabend', to: st.gate, near: REACH, ms: 1500, end: st.time + QUIT_MS }, ev, x === e ? 'Wissen Sie was? Ich kündige!' : 'Warte, ich komm mit!');
      break;
    }
    // ---------- v13 §2: Moshe Hillel ----------
    case 'buch': { // liest (bribed: Kegel aus, wacht als Patrouille auf, kein Alarm); Stufe 3: die nächste Wache in spread liest mit
      const two = second(st, e, p.spread), pick = () => BUCH[Math.floor(st.rng() * BUCH.length) % BUCH.length];
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms: dur(e, p), second: two ? two.i : -1, say: 'Hundert Seiten inklusive. Lesen Sie.' });
      stun(st, e, 'liest', dur(e, p), ev, pick(), 'bribed');
      if (two) stun(st, two, 'liest', dur(two, p), ev, pick(), 'bribed', { reader: e.i });
      break;
    }
    case 'neuesvideo': { // alle Wachen in r schauen (Kegel aus, Blick auf Moshe); Stufe 3: danach finger ms verwirrt (endTask)
      const hit = selfTargets(st, u, id, p);
      if (!hit.length) return no(NO_TARGET[id]);
      ev.push({ ...base, enemies: hit.map(x => x.i), r: p.r, ms: p.ms, finger: !!p.finger, say: 'Hallo Freunde, heute zeige ich euch …' });
      for (const x of hit) setTask(st, x, { kind: 'neuesvideo', ms: dur(x, p), face: { x: u.x, y: u.y }, finger: p.finger || 0 }, ev, p.finger ? 'Warum hat er sechs Finger?' : 'Ist das echt?');
      break;
    }
    case 'zinseszins': // nur mit Beute; die Fälligkeit rechnet compound() im Schritt
      if (!u.carry) return no('noLoot');
      u.zins = { at: st.time + p.ms, left: p.times, ms: p.ms };
      ev.push({ ...base, ms: p.ms, times: p.times, at: u.zins.at, carry: u.carry, say: 'Das achte Weltwunder. Einfach warten.' });
      break;
    case 'geschenk': { // Reihenhaus in Limassol: zum Tor, Prospekt anschauen (Kegel aus), danach Patrouille; Stufe 3 bringt die Familie mit
      const two = second(st, e, p.family);
      ev.push({ ...base, enemy: e.i, tx: e.x, ty: e.y, ms: dur(e, p), second: two ? two.i : -1, say: 'Glückwunsch! Sie haben gewonnen. 0,00 € statt 4,95 €.' });
      for (const x of two ? [e, two] : [e]) setTask(st, x, { kind: 'geschenk', to: st.gate, near: REACH, ms: dur(x, p) }, ev, x === e ? 'Ein Reihenhaus! In Limassol!' : 'Die Familie kommt mit.');
      break;
    }
  }
  u.cd[id] = st.time + (p.cd || 0);
  if (p.charges != null) u.charges[id]--;
  return true;
}

function resolve(st, p, ev) {
  if (p.kind === 'door') {
    const d = st.doors[p.door];
    d.locked = false; d.opening = false;
    st.tiles[d.y * st.w + d.x] = 'D';
    st.paths.clear();
    for (const e of st.enemies) if (e.state === 'patrol') e.goal = null; // Patrouillen planen über die neue Tür
    // laufende Wege neu planen, damit niemand den alten Umweg weiterläuft (Absichten plant pursue neu)
    for (const u of st.units) if (!u.down && u.path.length) { if (u.intent) u.intent.tx = null; else if (u.goal) u.path = pathTo(st, u, u.goal.x, u.goal.y) || u.path; }
    ev.push({ type: 'doorOpen', door: d.id, by: p.by, x: d.x + 0.5, y: d.y + 0.5, silent: !p.noise });
    if (p.noise) noise(st, d.x + 0.5, d.y + 0.5, p.noise, 'tuer', ev);
  } else if (p.kind === 'beer') {
    noise(st, p.x, p.y, p.p.r, 'can', ev);
    fireBoost(st, p, ev); // Jahr 2027: Dosenbier als Brandbeschleuniger
    if (p.p.puddle) {
      const f = { id: st.nextId++, kind: 'puddle', x: Math.floor(p.x) + 0.5, y: Math.floor(p.y) + 0.5, until: st.time + p.p.puddle, ms: p.p.puddle, slip: p.p.slip };
      st.effects.push(f);
      ev.push({ type: 'puddle', effect: f.id, x: f.x, y: f.y, ms: f.ms });
    }
  } else if (p.kind === 'mms') {
    const id = st.nextId++;
    st.effects.push({ id, kind: 'mms', x: p.x, y: p.y, until: st.time + BAIT_MS, enemy: -1, r: p.p.r, eat: p.p.ms, portions: p.p.portions });
    ev.push({ type: 'bait', effect: id, x: p.x, y: p.y, ms: BAIT_MS, portions: p.p.portions });
  } else if (p.kind === 'kursalarm') {
    const f = { id: st.nextId++, kind: 'phone', x: p.x, y: p.y, r: p.p.r, until: st.time + p.p.ms + PHONE_WALK, ms: p.p.ms + PHONE_WALK, alarmDrop: p.p.alarmDrop || 0 };
    st.effects.push(f);
    const hit = nearest(st, p, p.p.r, canTask), at = { x: p.x, y: p.y };
    ev.push({ type: 'phone', effect: f.id, x: p.x, y: p.y, r: p.p.r, ms: p.p.ms, enemies: hit.map(e => e.i) });
    for (const e of hit) setTask(st, e, { kind: 'kursalarm', to: at, near: REACH, ms: p.p.ms, face: at, effect: f.id, reset: !!p.p.reset }, ev, 'Was macht der Kurs?');
  } else if (p.kind === 'schlange') { // v13: Schlange aus Käufern; ruhige Wachen in r stellen sich dazu; Stufe 3: 3×3-Wand (Firewall-Semantik) für block ms
    const at = { x: Math.floor(p.x) + 0.5, y: Math.floor(p.y) + 0.5 };
    const f = { id: st.nextId++, kind: 'schlange', ...at, r: p.p.r, until: st.time + p.p.ms + PHONE_WALK, ms: p.p.ms + PHONE_WALK, block: p.p.block || 0 };
    st.effects.push(f);
    if (f.block) { const w = rectEffect(st, 'wall', at.x, at.y, 3, 3, f.block, { queue: f.id }); paint(st, st.wall, w.tiles, w.until); wallChanged(st); }
    const hit = nearest(st, at, p.p.r, e => canTask(e) && e.state !== 'alert');
    ev.push({ type: 'queue', effect: f.id, x: at.x, y: at.y, r: f.r, ms: p.p.ms, block: f.block, enemies: hit.map(e => e.i) });
    for (const e of hit) setTask(st, e, { kind: 'schlange', to: at, near: QUEUE_NEAR, ms: dur(e, p.p), face: at, effect: f.id }, ev, 'Hinten anstellen!');
  } else if (p.kind === 'controller') {
    const e = st.enemies[p.enemy];
    if (isOut(e)) return;
    stun(st, e, 'controller', p.ms, ev);
    const two = second(st, e, p.bounce, x => !isOut(x)); // Abpraller
    if (two) stun(st, two, 'controller', p.ms, ev, undefined, 'stunned', { bounce: e.i, fromX: e.x, fromY: e.y });
  } else if (p.kind === 'boeller') {
    boom(st, p, ev);
  } else if (p.kind === 'dud') { // v19 Blindgänger: zischt nur, lockt kurz
    if (regie(st, 'wurf', p, ev)) return; // ibiza:missionen: p.thing = was da landet
    noise(st, p.x, p.y, p.r, 'fizz', ev, null, true, p.ms);
    koeder(st, p, ev, HELFER); // ibiza:missionen: Rennfahrer halten an und fischen
  } else if (p.kind === 'family') {
    for (const i of p.targets) { const e = st.enemies[i]; if (!isOut(e)) ko(st, e, 'family', true, ev); }
    if (p.noise) noise(st, p.x, p.y, p.noise, 'familie', ev);
  }
}

function ko(st, e, by, tied, ev) {
  e.state = 'ko'; e.reason = by; e.tied = tied; e.path = []; e.goal = null; e.bait = null; e.suspicion = 0; e.seen = -1; e.task = null;
  ev.push({ type: 'ko', enemy: e.i, by, tied, permanent: true, x: e.x, y: e.y });
}

function timed(e, state, reason, until) {
  e.state = state; e.reason = reason; e.until = until; e.path = []; e.goal = null; e.bait = null; e.seen = -1; e.task = null;
}

// ---------- Verhalten aus Fähigkeiten (state 'task') ----------
// task: { kind, phase 'go'|'stay', to {x,y}|null, near, ms (Bleiben nach Ankunft), until (Ende des Bleibens), end (Frist für alles),
//   cone (Kegel an), face {x,y} | faceEnemy, wasAlert, lastSeen, … je Art }. kind = Fähigkeits-id bzw. 'panik' (Crash Stufe 3).
function setTask(st, e, task, ev, say = null) {
  const prev = e.state === 'task' ? e.task : null, alert = e.state === 'alert';
  const k = { phase: 'go', to: null, near: 0, ms: 0, until: 0, end: null, cone: false, wasAlert: alert || !!prev?.wasAlert, lastSeen: alert ? e.lastSeen : prev?.lastSeen || null, ...task };
  Object.assign(e, { state: 'task', reason: k.kind, task: k, bait: null, goal: null, target: k.to, until: 0, seen: -1, repathAt: 0, lostT: 0 });
  e.path = k.to ? pathTo(st, e, Math.floor(k.to.x), Math.floor(k.to.y), k.near) || [] : [];
  if (!e.path.length) { k.phase = 'stay'; k.until = st.time + k.ms; }
  ev.push({ type: 'task', enemy: e.i, kind: k.kind, x: e.x, y: e.y, to: k.to, ms: k.ms, end: k.end, cone: k.cone, say: say && own(st, e, [k.kind, 'task'], say) });
}

// true = dieser Schritt ist erledigt; false = Aufgabe abgebrochen (Rüther gesehen), weiter wie sonst
function taskStep(st, e, dt, ev, blk) {
  const k = e.task;
  if (k.cone) {
    const s = lookFor(st, e, blk, k.trust ?? -1);
    e.seen = s ? s.u.i : -1;
    if (s) {
      const sus = e.suspicion + s.rate * dt / 1000;
      if (sus >= SUS_SHOW) { endTask(st, e, ev, 'gestört'); return false; }
      e.suspicion = sus; e.lastSeen = { x: s.u.x, y: s.u.y };
    }
  }
  if (k.kind === 'raubkopie') return chase(st, e, k, dt, ev);
  if ((k.end != null && st.time >= k.end) || (k.phase === 'stay' && st.time >= k.until)) { endTask(st, e, ev, 'fertig'); return true; }
  if (k.phase === 'go') {
    if (e.path.length) { walk(e, enemySpeed(st, e), dt); return true; }
    k.phase = 'stay'; k.until = st.time + k.ms;
  }
  const f = k.faceEnemy != null ? st.enemies[k.faceEnemy] : k.face;
  if (f) turnTo(e, angTo(e, f), dt);
  return true;
}

function endTask(st, e, ev, why) {
  const k = e.task;
  e.task = null;
  Object.assign(e, { state: 'patrol', reason: null, path: [], goal: null, target: null, until: 0, waitUntil: 0 });
  const say = why === 'wach' ? 'Wer stört meine Mittagsruhe?!' : why === 'fertig' ? TASK_END[k.kind] || null : null;
  ev.push({ type: 'taskEnd', enemy: e.i, kind: k.kind, reason: why, x: e.x, y: e.y, say: say && own(st, e, ['taskEnd'], say) });
  if (why === 'gestört') return;
  if (k.kind === 'feierabend') return vanish(st, e, ev);
  if (k.kind === 'leave') return vanish(st, e, ev, null); // v18: Tante räumt das Bad
  if (k.kind === 'reset') return resetObj(st, e, st.objs[k.obj], ev);
  if (k.kind === 'tratsch' && k.swap) { // Stufe 3: beleidigt Runden tauschen (einmal je Paar)
    const o = st.enemies[k.pair];
    if (o.task?.kind === 'tratsch' && o.task.pair === e.i && o.task.swap) {
      o.task.swap = false;
      for (const f of ['patrol', 'home', 'look']) [e[f], o[f]] = [o[f], e[f]];
      for (const x of [e, o]) Object.assign(x, { wp: 0, goal: null, waitUntil: 0 });
      ev.push({ type: 'routesSwapped', enemies: [e.i, o.i] });
    }
  }
  if (k.kind === 'crash' && k.panic) return setTask(st, e, { kind: 'panik', to: st.gate, near: REACH, ms: Infinity, end: st.time + k.panic, wasAlert: k.wasAlert, lastSeen: k.lastSeen }, ev, 'Verkaufen! Alles verkaufen!');
  if (k.kind === 'neuesvideo' && k.finger) return stun(st, e, 'finger', k.finger, ev, 'SECHS FINGER?!'); // v13 Stufe 3: verwirrt, sieht nichts
  if (k.kind === 'raubkopie') return investigate(st, e, k.last || e, 0.3);
  if (k.kind === 'kursalarm' && k.reset) { e.suspicion = 0; return; }
  if (k.kind === 'junge' && k.calm) { e.suspicion = 0; e.calmUntil = st.time + k.calm; return; }
  if (k.kind === 'mutter' && k.teary) e.tearyUntil = st.time + k.teary;
  if (k.wasAlert && k.lastSeen) investigate(st, e, k.lastSeen, 0.6); // hat dich aus den Augen verloren
}

// „Feierabend!“: am Tor (oder nach der Frist) weg für die Mission. state 'ko' mit gone, damit alles andere ihn ignoriert.
function vanish(st, e, ev, say = 'Schönen Feierabend noch!') {
  Object.assign(e, { state: 'ko', reason: 'feierabend', gone: true, tied: false, path: [], goal: null, bait: null, suspicion: 0, seen: -1 });
  ev.push({ type: 'gone', enemy: e.i, x: e.x, y: e.y, say, quit: say != null });
}

function wakeDozer(st, e, ev) {
  const g = e.task.grumpy;
  endTask(st, e, ev, 'wach');
  e.grumpyUntil = st.time + g;
}

// Raubkopie: hinterher, bis sie verpufft; Stufe 3 verwirrt jeden, der sie erreicht
function chase(st, e, k, dt, ev) {
  const d = st.effects.find(f => f.id === k.decoy && f.until > st.time);
  if (!d) { endTask(st, e, ev, 'fertig'); return true; }
  k.last = { x: d.x, y: d.y };
  if (dist(e, d) < TOUCH) {
    if (d.confuse && !d.hit.includes(e.i)) { d.hit.push(e.i); stun(st, e, 'lizenz', d.confuse, ev, 'Lizenz ungültig?!', 'stunned', { effect: d.id }); return true; }
    e.path = [];
    turnTo(e, angTo(e, d), dt);
    return true;
  }
  if (st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, Math.floor(d.x), Math.floor(d.y)) || []; }
  if (e.path.length) walk(e, enemySpeed(st, e) * HUNT_SPEED, dt);
  return true;
}

const decoySeen = (st, e, blk) => st.effects.find(f => f.kind === 'decoy' && f.until > st.time && seesAt(st, e, f.x, f.y, blk));

// Firewall auf- oder abgebaut: Patrouillen-Cache leeren, Wege durch die Wand neu planen
function wallChanged(st) {
  st.paths.clear();
  for (const e of st.enemies) {
    if (e.state === 'ko') continue;
    if (e.state === 'patrol') { e.goal = null; continue; }
    const last = e.path[e.path.length - 1];
    if (last && e.path.some(n => st.wall[n.y * st.w + n.x] > st.time)) e.path = pathTo(st, e, last.x, last.y) || [];
  }
}

// Effekte, die jeden Schritt wirken: Kopie und Horde laufen, Pfütze, Sale-Schild, Spitzel
function effectsStep(st, dt, ev) {
  let spy = false;
  for (const e of st.enemies) { e.revealed = false; if (e.spyUntil > st.time && e.state !== 'ko') spy = true; }
  if (spy) for (const s of st.enemies) {
    if (!(s.spyUntil > st.time) || s.state === 'ko') continue;
    for (const e of st.enemies) if (e !== s && e.state !== 'ko' && dist(e, s) <= s.spyR) e.revealed = true;
  }
  for (const f of st.effects) {
    if (f.until <= st.time) continue;
    if (f.kind === 'decoy') { if (f.path.length) walk(f, SPEED, dt); } else if (f.kind === 'horde') hordeStep(st, f, dt, ev);
    else if (f.kind === 'puddle') {
      const e = st.enemies.find(x => !ENEMY_TYPES[x.type].flying && canTask(x) && dist(x, f) <= PUDDLE_R);
      if (e) { stun(st, e, 'slip', f.slip, ev, 'Huch!', 'stunned', { effect: f.id }); f.until = st.time; } // leise, Pfütze verbraucht
    } else if (f.kind === 'sale') {
      for (const e of st.enemies) {
        if (!CALM.has(e.state) || e.bait != null || e.saleAt > st.time || dist(e, f) > f.r) continue;
        e.saleAt = st.time + f.every;
        setTask(st, e, { kind: 'sale', ms: f.stop, face: { x: f.x, y: f.y }, effect: f.id }, ev, 'SALE? Wie viel Prozent?');
      }
    }
  }
}

// Trollkids: alle Wachen im Quadrat stehen fest (Kegel aus), solange die Horde über ihnen ist
function hordeStep(st, f, dt, ev) {
  if (dt && f.path.length) walk(f, HORDE_SPEED, dt);
  const cx = Math.floor(f.x), cy = Math.floor(f.y), end = Math.min(f.until, st.time + 300);
  for (const e of st.enemies) {
    if (!canTask(e) || Math.abs(Math.floor(e.x) - cx) > f.half || Math.abs(Math.floor(e.y) - cy) > f.half) continue;
    if (e.state === 'task' && e.task.kind === 'horde') e.task.end = end;
    else setTask(st, e, { kind: 'horde', ms: Infinity, end, effect: f.id }, ev, 'Hilfe, Kinder!');
  }
}

// Geräusch: ablenkbare Gegner im Umkreis gehen nachsehen (außer der Quelle selbst), Dösende in ihrem Weckradius wachen gereizt auf.
// Liefert die Angelockten. emit=false: kein eigenes noise-Event (Bellen meldet sich selbst).
function noise(st, x, y, r, kind, ev, src = null, emit = true, ms = 0) { // ms: so lange suchen die Angelockten (sonst NOISE_MS)
  const hit = [];
  if (st.mission.wake && st.enemies.some(e => e.state === 'sleep' && Math.hypot(e.x - x, e.y - y) <= r)) addWake(st, x, y, -1, ev); // v18: Lärm neben der Schlafenden
  for (const e of st.enemies) {
    if (e.state === 'task' && e.task.kind === 'mittag' && Math.hypot(e.x - x, e.y - y) <= Math.min(r, e.task.wakeR)) wakeDozer(st, e, ev);
    if (e === src || !CALM.has(e.state) || e.bait != null || Math.hypot(e.x - x, e.y - y) > r) continue;
    e.state = 'distracted'; e.reason = 'noise'; e.target = { x, y }; e.until = 0; e.goal = null; e.lookMs = ms;
    e.path = pathTo(st, e, Math.floor(x), Math.floor(y), REACH) || [];
    hit.push(e.i);
  }
  if (emit) ev.push({ type: 'noise', kind, x, y, r, enemies: hit });
  return hit;
}

// Dackel: Sichtung = Bellen, lockt Kollegen im Umkreis zum Hund
function bark(st, e, ev) {
  if (!ENEMY_TYPES[e.type].bark || st.time < e.barkAt || funkloch(st, e)) return;
  e.barkAt = st.time + BARK_CD;
  const at = ev.length;
  const enemies = noise(st, e.x, e.y, BARK_R, 'bark', ev, e, false);
  ev.splice(at, 0, { type: 'bark', enemy: e.i, x: e.x, y: e.y, r: BARK_R, enemies, say: 'WAU!' });
}
const funkloch = (st, e) => st.effects.length > 0 && !!zoneOf(st, 'wlan', e, 'funkloch'); // WLAN-Störung Stufe 3

// Brennende Bäume: ruhige Ranger in FIRE_R Kacheln bemerken sie FIRE_MS nach dem Anzünden und laufen löschen (der Baum brennt weiter)
function spotFires(st, ev) {
  for (const o of st.objs) {
    if (o.kind !== 'tree' || !o.done || o.spotted || st.time < o.litAt + FIRE_MS) continue;
    const at = mid(o), hit = [], taken = new Set();
    const endOf = (e, p) => { const t = p[p.length - 1] || { x: Math.floor(e.x), y: Math.floor(e.y) }; return t.y * st.w + t.x; };
    for (const e of st.enemies) {
      if (!ENEMY_TYPES[e.type].fire || !CALM.has(e.state) || e.bait != null || dist(e, at) > FIRE_R) continue;
      // >>> jahr:m04-ostern-a  Warum: Mit fire.douse wurde, wer schon zum Löschen unterwegs war, auf jeden weiteren brennenden Baum
      // umgelenkt ('distracted' zählt als ruhig). Gelöscht wurde so nur der letzte, alle anderen galten für immer als bemerkt und
      // brannten weiter. Wer löscht, löscht jetzt erst zu Ende; die übrigen Bäume bleiben offen, bis jemand frei ist.
      if (st.mission.fire?.douse && e.state === 'distracted' && e.reason === 'fire') continue;
      // <<<
      let path = pathTo(st, e, o.x, o.y, REACH);
      if (!path) continue;
      if (taken.has(endOf(e, path))) { // Kollege steht schon dort: kürzester Weg zu einer freien Nachbarkachel des Baums
        let alt = null;
        for (let y = o.y - 1; y <= o.y + 1; y++) for (let x = o.x - 1; x <= o.x + 1; x++) {
          if (taken.has(y * st.w + x) || !WALK.has(tileAt(st, x, y))) continue;
          const p = pathTo(st, e, x, y);
          if (p && (!alt || p.length < alt.length)) alt = p;
        }
        if (alt) path = alt;
      }
      taken.add(endOf(e, path));
      Object.assign(e, { state: 'distracted', reason: 'fire', target: at, until: 0, goal: null, path });
      hit.push(e.i);
    }
    if (!hit.length) continue;
    o.spotted = true;
    ev.push({ type: 'fireSpotted', obj: o.id, x: at.x, y: at.y, enemies: hit, say: line(st, st.enemies[hit[0]], 'fire') });
  }
}

// v21: Zündschnur abgebrannt: Knall am Objekt, lockt alle Wachen im Umkreis fuse.r an (legend fuse: { ms, r, text })
function fuses(st, ev) {
  for (const o of st.objs) {
    if (!o.bangAt || st.time < o.bangAt) continue;
    const F = st.legend[o.ch].fuse, at = mid(o);
    o.bangAt = 0;
    noise(st, at.x, at.y, F.r ?? 10, 'bang', ev);
    ev.push({ type: 'bang', unit: -1, obj: o.id, ch: o.ch, x: at.x, y: at.y, text: F.text || 'KRAWUMM!' });
  }
}

// Erwischt: 'kieser' und 'video' pausieren bis resume (je eigener Zähler und Event), 'caught' beendet sofort mit Strafe
function catchUnit(st, e, u, ev) {
  const T = ENEMY_TYPES[e.type];
  cancelBusy(u, 'erwischt', ev);
  u.path = []; u.intent = null; u.goal = null; u.zins = null; // v13: der laufende Zinseszins verfällt
  if (T.catches === 'kieser' || T.catches === 'video') {
    const k = T.catches, count = k === 'video' ? ++st.videos : ++st.kieser;
    st.paused = k; st.pausedBy = { enemy: e.i, unit: u.i };
    return ev.push({ type: k, unit: u.i, enemy: e.i, count, x: u.x, y: u.y, say: line(st, e, 'alert') });
  }
  st.fine = T.fine || 0;
  ev.push({ type: 'caught', by: e.i, unit: u.i, fine: st.fine, x: u.x, y: u.y, say: line(st, e, 'caught') });
  end(st, 'fail', 'caught', ev);
}

// Nach der Kieser-Cutscene: Rüther mit voller HP auf die Plattform, der Fänger zurück auf Anfang seiner Runde,
// alle anderen beruhigen sich an Ort und Stelle, Alarm aus. Erledigte Ziele bleiben erledigt.
function resume(st, ev) {
  const reason = st.paused, by = st.pausedBy;
  st.paused = null; st.pausedBy = null;
  const u = st.units[by.unit];
  const busy = new Set(st.units.filter(o => o !== u && !o.down).map(o => Math.floor(o.y) * st.w + Math.floor(o.x)));
  const p = st.spots.find(s => !busy.has(s.y * st.w + s.x)) || st.spots[0];
  Object.assign(u, { x: p.x + 0.5, y: p.y + 0.5, dir: 0, hp: u.maxHp, down: false, state: 'idle', path: [], goal: { x: p.x, y: p.y }, intent: null, busy: null });
  for (const e of st.enemies) {
    if (isOut(e) || TIMED.has(e.state)) continue;
    Object.assign(e, { state: 'patrol', reason: null, suspicion: 0, path: [], goal: null, target: null, until: 0, bait: null, lostT: 0, seen: -1, lastSeen: null, waitUntil: 0, task: null });
    const T = ENEMY_TYPES[e.type];
    if (T.coffee) { e.buzzUntil = 0; e.coffeeAt = st.time + rollMs(st, T.coffee.every); }
    if (e.i === by.enemy) Object.assign(e, { x: e.home.x + 0.5, y: e.home.y + 0.5, dir: e.home.dir, wp: 0, hp: e.maxHp });
  }
  st.alarm = 0; st.contact = false; st.lastSighting = null;
  if (st.fullAlarm) { st.fullAlarm = false; ev.push({ type: 'alarmOff', alarm: 0 }); }
  ev.push({ type: 'resumed', reason, unit: u.i, enemy: by.enemy, x: u.x, y: u.y, hp: u.hp });
  return true;
}

// M&Ms: der nächste Wachgänger (patrol oder abgelenkt, keine Drohne) in b.r Kacheln geht hin
function assignBaits(st, ev) {
  for (const b of st.effects) {
    if (b.kind !== 'mms') continue;
    if (b.enemy >= 0 && st.enemies[b.enemy].bait === b.id) continue;
    b.enemy = -1;
    let best = null, bd = b.r, bp = null;
    for (const e of st.enemies) {
      if (!(e.state === 'patrol' || (e.state === 'distracted' && e.bait == null)) || ENEMY_TYPES[e.type].flying) continue;
      const d = Math.hypot(e.x - b.x, e.y - b.y);
      if (d > bd) continue;
      const path = pathTo(st, e, Math.floor(b.x), Math.floor(b.y), 0);
      if (path) { best = e; bd = d; bp = path; }
    }
    if (!best) continue;
    b.enemy = best.i;
    Object.assign(best, { state: 'distracted', reason: 'bait', bait: b.id, target: { x: b.x, y: b.y }, until: 0, goal: null, path: bp });
    ev.push({ type: 'baitTaken', effect: b.id, enemy: best.i, x: b.x, y: b.y, say: 'Oh, M&Ms!' });
  }
}

// ---------- Gegner ----------

// Wer im Deo-Nebel Stufe 3 steht, ist in Deckung: nicht einmal Anrempeln verrät ihn
function sees(st, e, u, blk) {
  if (u.down || !coneOn(e)) return false;
  return dist(e, u) < TOUCH ? !muted(st, u) : seesAt(st, e, u.x, u.y, e.opt.thermal ? blocker(st, true, true) : blk);
}

function seesAt(st, e, x, y, blk) {
  const d = Math.hypot(x - e.x, y - e.y);
  if (d < TOUCH) return true;
  if (blind(st, e)) return false;
  const { range, half } = coneOf(st, e);
  const near = e.state === 'alert' && d <= 2; // im Kampf spürt er dich auch seitlich
  if (!near && (d > range || Math.abs(angDiff(e.dir, Math.atan2(y - e.y, x - e.x))) > half)) return false;
  return lineOfSight(blk, e.x, e.y, x, y);
}

// Getarnte (Vice President) machen ruhige Wachen nicht misstrauisch, Himmler zählt mit disguiseK mit.
// Junge Stufe 3 (calmUntil): sieht niemanden; gereizt nach der Mittagsruhe: doppelt so schnell misstrauisch.
// skip: diese Einheit zählt nicht (Insider-Tipp, Tratsch: dem Tippgeber bzw. Hildegard glaubt die Wache)
function lookFor(st, e, blk, skip = -1) {
  if (e.calmUntil > st.time) return null;
  const T = ENEMY_TYPES[e.type];
  let best = null;
  for (const u of st.units) {
    if (regie(st, 'sieht', e, u) === false) continue; // ibiza:missionen: wem fällt wer auf
    if (u.i === skip || u.held || u.immuneUntil > st.time || (e.opt.confiscate && !e.opt.always && (typeof e.opt.confiscate === 'string' ? u.thing !== e.opt.confiscate : !u.thing) /* ibiza:missionen: confiscate: 'name' = sieht nur diese Sache */) || (e.opt.nurSachen && !e.opt.nurSachen.includes(u.thing)) /* ibiza:missionen */ || !sees(st, e, u, blk)) continue; // v18: wer festgequatscht ist, hat Ruhe; confiscate sieht nur Träger (mit always auch Leerhände)
    let k = 1;
    if (u.disguiseUntil > st.time && e.state !== 'alert') { if (!T.clipboard) continue; k = u.disguiseK; }
    const d = dist(e, u);
    if (!best || d < best.d) best = { u, d, k };
  }
  if (best) {
    const range = coneOf(st, e).range;
    best.rate = (best.d < TOUCH ? 3 : 0.4 + 1.6 * Math.max(0, 1 - best.d / range)) * (T.clipboard ? 2 : 1) * best.k * (e.grumpyUntil > st.time ? 2 : 1);
  }
  return best;
}

function turnTo(e, a, dt) {
  const d = angDiff(e.dir, a), m = TURN * dt / 1000;
  e.dir = Math.abs(d) <= m ? a : e.dir + Math.sign(d) * m;
}

function scan(st, e, dt, base) {
  if (st.time >= e.lookAt) { e.lookAt = st.time + 1200; e.lookDir = base + (st.rng() - 0.5) * 2.4; }
  turnTo(e, e.lookDir, dt);
}

function updateEnemy(st, e, dt, ev, blk) {
  if (e.state === 'ko') return;
  const T = ENEMY_TYPES[e.type], fx = st.effects.length > 0;
  e.melee = false;
  if (e.opt.takt) taktStep(st, e, dt);
  if (st.dyn && e.path.length && !e.opt.flee && !walkE(st)(e.path[0].x, e.path[0].y)) { e.path = []; e.goal = null; } // v18: Tür inzwischen zu
  const gasEnd = T.flying || quitting(e) || e.opt.flee ? 0 : st.gas[Math.floor(e.y) * st.w + Math.floor(e.x)];
  if (gasEnd > st.time) {
    if (e.state === 'stunned' && e.reason === 'gas') e.until = Math.max(e.until, gasEnd);
    else if (!TIMED.has(e.state)) stun(st, e, 'gas', gasEnd - st.time, ev, '*hust*');
  }
  // WLAN-Störung: Sicht darin ×sight, Drohnen fallen aus; verheult (Mutter Stufe 3): halbe Sicht
  const wz = fx ? zoneOf(st, 'wlan', e) : null;
  e.sightK = (wz ? wz.sight : 1) * (e.tearyUntil > st.time ? 0.5 : 1);
  if (wz && T.flying && !TIMED.has(e.state)) stun(st, e, 'wlan', wz.until - st.time, ev, '*kein Netz*');
  if (TIMED.has(e.state)) {
    if (st.time < e.until) return;
    wake(st, e, ev);
  }
  if (e.state === 'task' && taskStep(st, e, dt, ev, blk)) return;
  if (regie(st, 'gegner', e, dt, ev)) return; // ibiza:missionen
  // v18: Grundzustände (fliehen, rennen, jagen, schlafen), Festquatschen, im Takt wegschauen
  if (e.base && e.state === 'patrol') e.state = e.base;
  if (BASE.has(e.state)) return baseStep(st, e, dt, ev, blk);
  if (e.state === 'talk') {
    if (st.time < e.until) return turnTo(e, angTo(e, e.target), dt * 2);
    calm(st, e, ev);
    e.calmUntil = st.time + GRACE_MS;
    return;
  }
  if (e.away) return;
  if (T.coffee && coffee(st, e, T.coffee, ev)) return;
  const seen = lookFor(st, e, blk);
  e.seen = seen ? seen.u.i : -1;
  if (e.state === 'alert') return hunt(st, e, seen, dt, ev);
  if (!seen && fx && e.bait == null && (CALM.has(e.state) || e.state === 'suspicious')) { // Raubkopie entdeckt: hinterher
    const d = decoySeen(st, e, blk);
    if (d) return setTask(st, e, { kind: 'raubkopie', decoy: d.id, cone: true, last: { x: d.x, y: d.y } }, ev, 'Da! Hinterher!');
  }
  if (seen) {
    e.suspicion = Math.min(1, e.suspicion + seen.rate * dt / 1000);
    e.lastSeen = { x: seen.u.x, y: seen.u.y };
    if (e.suspicion >= 1) return soft(st, e) ? confront(st, e, seen.u, ev) : raiseAlert(st, e, seen.u, ev);
    if (e.suspicion >= SUS_SHOW) {
      if (e.state !== 'suspicious') {
        e.state = 'suspicious'; e.reason = null; e.bait = null; e.repathAt = 0;
        ev.push({ type: 'suspicious', enemy: e.i, unit: seen.u.i, x: e.x, y: e.y, say: line(st, e, 'sus') });
        bark(st, e, ev);
      }
      // dreht sich zum Rüther und schleicht zur Sichtung
      if (st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, Math.floor(seen.u.x), Math.floor(seen.u.y)) || []; }
      walk(e, enemySpeed(st, e) * 0.5, dt, false);
      return turnTo(e, angTo(e, seen.u), dt * 2);
    }
  } else if (e.state === 'suspicious') {
    investigate(st, e, e.lastSeen, e.suspicion);
  } else if (e.state !== 'investigate') e.suspicion = Math.max(0, e.suspicion - SUS_DECAY * dt / 1000);

  const speed = enemySpeed(st, e);
  if (e.state === 'patrol') return e.opt.resets && resetStep(st, e, ev) ? undefined : patrol(st, e, dt);
  if (e.state === 'investigate') {
    if (e.path.length) return walk(e, speed, dt);
    if (!e.until) { e.until = st.time + LOOK_MS; e.lookBase = e.dir; }
    scan(st, e, dt, e.lookBase);
    if (st.time >= e.until) calm(st, e, ev);
    return;
  }
  if (e.state === 'distracted') {
    if (e.bait != null) {
      const b = st.effects.find(f => f.id === e.bait);
      if (!b) return calm(st, e, ev);
      if (e.path.length) return walk(e, speed, dt);
      if (Math.hypot(e.x - b.x, e.y - b.y) > REACH) { b.enemy = -1; return calm(st, e, ev); } // Weg versperrt (Firewall): nicht durch die Wand essen
      if (--b.portions > 0) b.enemy = -1; // Familienpackung: reicht für den Nächsten
      else st.effects.splice(st.effects.indexOf(b), 1);
      return stun(st, e, 'eat', b.eat, ev, 'Mmh ... Moment, die sind von 2017.', 'eating', { effect: b.id, left: Math.max(0, b.portions) });
    }
    if (e.path.length) return walk(e, speed, dt);
    // angekommen: Geräusch absuchen bzw. Feuer ausschlagen (reason 'fire', Blick auf den Baum)
    const fire = e.reason === 'fire';
    if (!e.until) e.until = st.time + (fire ? DOUSE_MS : e.lookMs || NOISE_MS);
    if (fire) turnTo(e, angTo(e, e.target), dt); else scan(st, e, dt, angTo(e, e.target));
    if (st.time >= e.until) { if (fire) doused(st, e, ev); calm(st, e, ev); }
  }
}

// Stefans Kaffeepause: alle every ms (ab Pausenbeginn) 5 s stehen und schlürfen (Kegel aus), danach boost ms koffeiniert.
// Nur aus der Patrouille heraus; true = diesen Schritt nichts weiter tun.
function coffee(st, e, C, ev) {
  if (e.state === 'coffee') {
    if (st.time < e.until) return true;
    Object.assign(e, { state: 'patrol', reason: null, until: 0, buzzUntil: st.time + C.boost });
    ev.push({ type: 'coffee', phase: 'end', enemy: e.i, x: e.x, y: e.y });
    ev.push({ type: 'caffeinated', enemy: e.i, ms: C.boost, until: e.buzzUntil, x: e.x, y: e.y, say: line(st, e, 'buzz') });
    return false;
  }
  if (e.state !== 'patrol' || st.time < e.coffeeAt) return false;
  Object.assign(e, { state: 'coffee', reason: 'coffee', until: st.time + C.ms, path: [], goal: null, suspicion: 0, seen: -1 });
  e.coffeeAt = st.time + rollMs(st, C.every);
  ev.push({ type: 'coffee', phase: 'start', enemy: e.i, ms: C.ms, x: e.x, y: e.y, say: line(st, e, 'coffee') });
  return true;
}

// Patrouillen-Wege zwischen festen Kacheln wiederholen sich: Cache je (Start, Ziel), geleert, wenn eine Tür aufgeht
function patrolPath(st, e, wp) {
  const k = (Math.floor(e.y) * st.w + Math.floor(e.x)) * st.w * st.h + wp.y * st.w + wp.x;
  let p = st.paths.get(k);
  if (p === undefined) {
    if (st.paths.size > 4000) st.paths.clear(); // ponytail: grob begrenzt, reicht für 15+ Wachen auf 64×48
    p = pathTo(st, e, wp.x, wp.y);
    st.paths.set(k, p);
  }
  return p ? p.slice() : [];
}

function patrol(st, e, dt) {
  const route = e.patrol.length ? e.patrol : [e.home], wp = route[e.wp % route.length];
  if (st.time < e.waitUntil) { if (e.waitDir != null) turnTo(e, e.waitDir, dt); return; } // Blick des erreichten Wegpunkts, nicht des nächsten
  if (!e.path.length && Math.floor(e.x) === wp.x && Math.floor(e.y) === wp.y) {
    if (route.length > 1) {
      e.wp = (e.wp + 1) % route.length; e.waitUntil = st.time + wp.wait; e.waitDir = wp.dir; e.goal = null;
      if (wp.dir != null && wp.wait) turnTo(e, wp.dir, dt);
      return;
    }
    // Posten: umsehen
    const dirs = e.look.length ? e.look : [wp.dir ?? e.home.dir];
    if (st.time >= e.lookAt) { e.lookI = (e.lookI + 1) % dirs.length; e.lookAt = st.time + POST_LOOK_MS; }
    return turnTo(e, dirs[e.lookI % dirs.length], dt);
  }
  if (e.goal !== wp) { e.path = e.opt.torkel ? torkelPath(st, e, wp) : patrolPath(st, e, wp); e.goal = wp; }
  if (!e.path.length) return; // Wegpunkt unerreichbar: stehen bleiben statt jeden Schritt neu suchen
  walk(e, enemySpeed(st, e), dt);
}

function investigate(st, e, pos, sus = 0) {
  Object.assign(e, { state: 'investigate', reason: null, target: { x: pos.x, y: pos.y }, until: 0, goal: null, bait: null, suspicion: Math.max(sus, 0) });
  e.path = pathTo(st, e, Math.floor(pos.x), Math.floor(pos.y)) || [];
}

function calm(st, e, ev) {
  Object.assign(e, { state: 'patrol', reason: null, suspicion: 0, path: [], goal: null, target: null, until: 0, bait: null, lostT: 0 });
  ev.push({ type: 'calm', enemy: e.i, x: e.x, y: e.y, say: line(st, e, 'calm') });
}

const WAKE = { eat: 'Mir ist schlecht ...', bribe: 'Das Geld ist alle.', slip: 'Wer kippt hier Bier aus?', lizenz: 'Lizenz … egal.', liest: 'Kapitel 3 ist stark.' };

function wake(st, e, ev) {
  const r = e.reason;
  ev.push({ type: 'wake', enemy: e.i, reason: r, x: e.x, y: e.y, say: WAKE[r] || line(st, e, 'wake') });
  if (e.base) return Object.assign(e, { state: e.base, reason: null, suspicion: 0, path: [], goal: null, until: 0 }); // v18: weiter fliehen/rennen
  if (r === 'eat' || r === 'bribe' || r === 'liest') Object.assign(e, { state: 'patrol', reason: null, suspicion: 0, path: [], goal: null, until: 0 });
  else investigate(st, e, e, 0.4); // nach KO, Gas oder Argument: misstrauisch umsehen
}

function raiseAlert(st, e, u, ev) {
  const T = ENEMY_TYPES[e.type];
  Object.assign(e, { state: 'alert', reason: null, suspicion: 1, lostT: 0, lastSeen: { x: u.x, y: u.y }, path: [], goal: null, bait: null, repathAt: 0 });
  st.alarmEver = true; st.contact = true; st.lastSighting = { x: u.x, y: u.y };
  // Funkloch (WLAN Stufe 3): der Alarm verbreitet sich nicht – kein Rufen, kein Megafon, keine Pfeife, kein Bellen
  const quiet = funkloch(st, e), called = [];
  if (!quiet) {
    st.alarm = T.megafon ? 1 : Math.min(1, st.alarm + (T.whistle || ALARM_STEP));
    // Ruf: Kollegen in der Nähe sehen nach
    for (const o of st.enemies) if (o !== e && CALM.has(o.state) && o.bait == null && dist(o, e) <= SHOUT_R) { investigate(st, o, e.lastSeen, 0.5); called.push(o.i); }
  }
  ev.push({ type: 'alert', enemy: e.i, unit: u.i, x: e.x, y: e.y, megafon: !!T.megafon && !quiet, muted: quiet, alarm: st.alarm, called, say: line(st, e, 'alert') });
  if (T.whistle && !quiet) ev.push({ type: 'whistle', enemy: e.i, x: e.x, y: e.y, alarm: st.alarm });
  if (!quiet) bark(st, e, ev);
  cancelBusy(u, 'entdeckt', ev);
  if (T.catches && dist(e, u) <= MELEE) catchUnit(st, e, u, ev); // Misstrauen voll direkt daneben: sofort erwischt
}

function hunt(st, e, seen, dt, ev) {
  const T = ENEMY_TYPES[e.type];
  if (seen) {
    e.lastSeen = { x: seen.u.x, y: seen.u.y }; e.lostT = 0;
    st.contact = true; st.lastSighting = { ...e.lastSeen };
    cancelBusy(seen.u, 'entdeckt', ev);
  } else e.lostT += dt;
  let foe = null, fd = MELEE;
  for (const u of st.units) if (!u.down) { const d = dist(u, e); if (d <= fd) { foe = u; fd = d; } }
  if (foe && T.catches) return catchUnit(st, e, foe, ev); // Stefan und Ranger schlagen nicht, sie greifen zu
  if (foe) { // Nahkampf: melee = roter Schadens-Indikator
    e.path = []; e.melee = true;
    turnTo(e, angTo(e, foe), dt * 3);
    if (st.time >= e.swingAt) { e.swingAt = st.time + SWING_MS; hurtUnit(st, foe, Math.max(1, Math.round(T.dps * MELEE_DPS * st.dmgScale)), e, ev); }
    return;
  }
  if (e.lostT > LOST_MS) {
    investigate(st, e, e.lastSeen, 0.6);
    return ev.push({ type: 'lost', enemy: e.i, x: e.x, y: e.y, say: 'Wo sind die hin?' });
  }
  if (st.time >= e.repathAt) {
    e.repathAt = st.time + 500;
    const to = seen ? seen.u : e.lastSeen;
    e.path = pathTo(st, e, Math.floor(to.x), Math.floor(to.y)) || [];
  }
  if (e.path.length) walk(e, enemySpeed(st, e) * HUNT_SPEED, dt);
  else scan(st, e, dt, e.dir);
}

function reinforce(st, ev) {
  const n = Math.min(REINFORCE_N, REINFORCE_MAX - st.reinforced);
  if (n <= 0) return;
  const g = st.gate, to = st.lastSighting || mid(st.pads[0]), spots = [];
  // nicht mitten in Michas Firewall auftauchen; liegt sie auf dem Tor, weiter außen suchen
  for (let r = 0; r <= 4 && spots.length < n; r++) for (let y = g.y - r; y <= g.y + r; y++) for (let x = g.x - r; x <= g.x + r; x++) {
    if (spots.length < n && Math.max(Math.abs(x - g.x), Math.abs(y - g.y)) === r && WALK.has(tileAt(st, x, y)) && !(st.wall[y * st.w + x] > st.time)) spots.push({ x, y });
  }
  if (!spots.length) return; // alles zu: die Welle fällt aus, die nächste kommt in 15 s
  const ids = [];
  for (const s of spots) {
    const e = addEnemy(st, { type: st.mission.reinforce || 'pinguin', at: [s.x, s.y], patrol: [[s.x, s.y, 2000], [Math.floor(to.x), Math.floor(to.y), 3000]], reinforcement: true });
    Object.assign(e, { state: 'alert', suspicion: 1, lastSeen: { x: to.x, y: to.y } });
    ids.push(e.i);
  }
  st.reinforced += ids.length;
  ev.push({ type: 'reinforce', enemies: ids, x: g.x + 0.5, y: g.y + 0.5 });
}

// ====================== v18 §6: neue Mechaniken ======================

const thingName = (st, n) => st.things[n]?.label || n;
// Wie oft lässt sich ein Objekt benutzen? Quellen (gives ohne goal) und der Ofen beliebig oft, sonst n (Vorgabe 1)
const useN = D => D.n ?? ((D.gives && !D.goal) || D.oven ? Infinity : 1);
// Anteil eines Objekts am Ziel 'do': Suchen zählt nur die Treffer
const goalN = (st, o) => { const D = st.legend[o.ch]; return !D?.goal ? 0 : D.kind === 'search' ? +(o.content === 'hit') : useN(D); };
// quatscht fest statt zu kämpfen; v21 fines: in nofight-Missionen jagen Fänger mit Strafe (Ranger) trotzdem und erwischen mit fine
const soft = (st, e) => !!((st.mission.nofight && !(st.mission.fines && ENEMY_TYPES[e.type].catches === 'caught')) || e.opt.talks || e.opt.confiscate);

// ---------- Objekte aus der Legende ----------
function checkUse(st, u, o, ev) {
  const D = st.legend[o.ch], no = (r, extra) => fail(ev, u, 'interact', r, { obj: o.id, ...extra });
  if (u.item) return no('carry');
  if (o.cdUntil > st.time) return no('wait');
  const eigen = regie(st, 'darf', u, o, ev); if (eigen != null) return eigen; // ibiza:missionen
  if (occupied(st, o)) return no('occupied'); // v19: ein blocker sitzt drauf
  // >>> jahr:m01-wallstreet-a  Warum: „Die Glocke läutet nur Viktor“. Ein Objekt, das nur bestimmte Rüther benutzen dürfen, gab es nicht
  // (Legende only: 'viktor' oder ['viktor', …], onlyText = Meldung für alle anderen). Ohne only bleibt alles, wie es war.
  if (D.only && ![].concat(D.only).includes(u.id)) return no('only', { text: D.onlyText || 'Das muss jemand anders machen.' });
  // <<<
  if (D.kind === 'search' ? o.open && !(o.content === 'hit' && D.gives && !o.count) : o.count >= useN(D)) return no('done');
  if (D.packt && !st.legend[st.objs[u.thingFrom]?.ch]?.vol) return no('needs', { text: 'Nichts in der Hand, was da rein soll.' }); // ibiza:missionen: der Koffer
  if (unsichtbar(st, o)) return no('done'); // in dieser Runde nicht da
  if (!vorher(st, D)) return no('needs', { text: D.nachText || 'Eins nach dem anderen.' }); // ibiza:missionen
  if (D.tisch && st.teller && tellerFrei(st) <= 0) return no('noPlate');
  if (D.needs && !o.free && u.thing !== D.needs) return no('needs', { text: `Dafür brauchst du: ${thingName(st, D.needs)}.` });
  if (D.gives && u.thing && (o.free || u.thing !== D.needs)) return no('hands');
  return true;
}

function useStep(st, u, b, dt, ev) {
  const o = st.objs[b.obj], D = st.legend[o.ch], at = mid(o);
  if (D.zu && dabei(st, o) < Math.min(D.zu, st.units.length)) { b.t = Math.max(0, b.t - 2 * dt); if (!b.wartet) { b.wartet = true; ev.push({ type: 'wartet', unit: u.i, obj: o.id, text: D.zuText || 'Dafür braucht es mehr Leute.' }); } return; } // ibiza:missionen: gemeinsam anpacken; wer zuerst da ist, wartet, lässt einer los, geht es zurück
  if (!D.quiet) workNoise(st, u, dt, ev);
  if (D.noise && st.time >= b.noiseAt && !muted(st, u)) { b.noiseAt = st.time + NOISE_EVERY; noise(st, at.x, at.y, D.noise, 'work', ev); } // §6.4 Lärm-Aktion (Sägen)
  if (st.over || b.t < b.ms) return;
  if (b.hold) { // Stehenbleiben: ab ms fertig (weggehen oder Stopp = geschafft), nach over ms mehr knallt es
    if (!b.ready) { b.ready = true; ev.push({ type: 'holdReady', unit: u.i, obj: o.id, x: at.x, y: at.y, over: D.hold.over }); }
    if (b.t < b.ms + D.hold.over) return;
    u.busy = null;
    if (D.needs && !o.free && u.thing === D.needs) { u.thing = null; u.thingFrom = -1; } // geplatzt: die Zutat ist weg, neu holen
    noise(st, at.x, at.y, D.hold.noise ?? 8, 'bang', ev);
    return ev.push({ type: 'bang', unit: u.i, obj: o.id, x: at.x, y: at.y, text: D.hold.text || 'KNALL!' });
  }
  u.busy = null;
  complete(st, u, o, ev);
}
// Stehenbleiben beenden: war die Aktion schon fertig, zählt sie jetzt
function release(st, u, ev) {
  const b = u.busy;
  if (!b?.hold || !b.ready) return;
  u.busy = null;
  complete(st, u, st.objs[b.obj], ev);
}

function complete(st, u, o, ev) {
  if (regie(st, 'fertig', u, o, ev)) return; // ibiza:missionen
  const D = st.legend[o.ch], at = mid(o), need = D.needs && !o.free;
  if (o.cdUntil > st.time || (need && u.thing !== D.needs)) return; // inzwischen abgenommen
  const e = { type: 'use', unit: u.i, obj: o.id, ch: o.ch, kind: D.kind || 'do', x: at.x, y: at.y, content: null, gives: null, text: D.done || null, say: D.say || null };
  if (D.kind === 'search' && !o.open) { // §6.5 Suchen: Treffer, Niete oder Falle (Zeitverlust)
    o.open = true; e.content = o.content;
    if (o.content === 'trap') { e.ms = D.trapMs ?? TRAP_MS; e.text = D.trap || 'Falle!'; u.held = { until: st.time + e.ms, by: -1 }; u.path = []; return ev.push(e); }
    if (o.content !== 'hit') { e.text = D.empty || 'Leer.'; return ev.push(e); }
    e.text = D.done || 'Gefunden!';
  } else if (D.kind !== 'search' && o.count >= useN(D)) return fail(ev, u, 'interact', 'done', { obj: o.id });
  if (D.tisch && st.teller && tellerFrei(st) <= 0) return fail(ev, u, 'interact', 'noPlate', { obj: o.id });
  if (need && !D.keep) { u.thing = null; u.thingFrom = -1; }
  if (D.packt) packen(st, u, ev); // ibiza:missionen
  o.count++; o.doneAt = st.time; o.done = D.kind === 'search' || o.count >= useN(D);
  if (D.gives) { u.thing = D.gives; u.thingFrom = o.id; e.gives = D.gives; }
  if (st.teller) tellerUse(st, u, o, D, e);
  if (D.cd) o.cdUntil = st.time + D.cd;
  if (D.cp) { st.cp = { x: u.x, y: u.y }; st.strikes = 0; e.cp = true; } // Speicherpunkt (Krämer-Missionen)
  if (D.fuse) { o.bangAt = st.time + D.fuse.ms; e.fuse = D.fuse.ms; } // v21: Zündschnur, der Knall kommt später (fuses)
  if (D.light && st.light) { st.light.left = Math.min(st.light.ms, st.light.left + D.light); st.light.used++; e.light = st.light.left; } // Jahr 2027: Batterie
  if (D.oven && st.oven) { st.oven.until = Math.min(st.time + st.oven.ms, st.oven.until + (D.add ?? st.mission.oven.add ?? 30_000)); e.oven = st.oven.until; } // §6.9 runterdrehen
  if (D.verschwindet && o.done && st.tiles[o.y * st.w + o.x] === 'O') { st.tiles[o.y * st.w + o.x] = '.'; st.paths.clear(); } // ibiza:missionen: weg heißt auch: kein unsichtbares Hindernis
  if (D.flut?.sofort && st.flut) st.flut.sog += D.flut.sofort; // ibiza:missionen: Gully auf, Tür auf
  if (D.clears) for (const x of st.enemies) if (x.opt.blocker && !isOut(x)) {
    setTask(st, x, { kind: 'leave', to: st.gate, near: REACH, ms: 500, end: st.time + QUIT_MS }, ev, 'Kuchen? Ich komme!');
    if (D.clearSay) ev[ev.length - 1].say = D.clearSay; // der Spruch des Objekts geht vor den Aufgaben-Sprüchen des Typs
  }
  e.count = o.count; e.n = useN(D);
  ev.push(e);
}

// Getragene Sache weg (abgenommen): Sie liegt wieder an ihrer Quelle, die Zutat dafür ist schon bezahlt (free)
function dropThing(st, u) {
  const o = st.objs[u.thingFrom], D = o && st.legend[o.ch];
  if (D && o.count > 0 && Number.isFinite(useN(D))) { o.count--; o.done = false; o.free = true; treibtLos(st, u, o); /* ibiza:missionen */ }
  u.thing = null; u.thingFrom = -1;
}

function resetObj(st, e, o, ev) { // §6.2 Zurücksetzer
  if (!o?.count || st.haunebu) return; // ibiza:missionen: ist die Haunebu gerufen, bleibt der Platz frei
  e.resetN = (e.resetN || 0) + 1; // ibiza:missionen
  o.count = 0; o.done = false; o.free = !!st.legend[o.ch].needs;
  ev.push({ type: 'reset', enemy: e.i, obj: o.id, x: o.x + 0.5, y: o.y + 0.5, say: line(st, e, 'reset') });
}
// Erledigtes Ziel in der Nähe (oder nach resetAfter ms überall): hingehen und rückgängig machen. true = unterwegs
function resetStep(st, e, ev) {
  if (e.opt.resetMax && (e.resetN || 0) >= e.opt.resetMax) return false; // ibiza:missionen: so oft kann er es rückgängig machen, danach hat er nichts mehr dabei
  let best = null, bd = Infinity;
  for (const o of st.objs) {
    const D = o.kind === 'obj' && o.count ? st.legend[o.ch] : null;
    if (!(D?.goal || D?.resetbar /* ibiza:missionen: Sandsäcke */) || D.kind === 'search' || (typeof e.opt.resets === 'string' && !e.opt.resets.includes(o.ch))) continue;
    const d = dist(e, mid(o));
    if ((d <= RESET_R || (e.opt.resetAfter != null && st.time - o.doneAt >= e.opt.resetAfter)) && d < bd) { best = o; bd = d; }
  }
  if (!best || !pathTo(st, e, best.x, best.y, REACH)) return false;
  setTask(st, e, { kind: 'reset', to: mid(best), near: REACH, ms: RESET_MS, obj: best.id, cone: true, face: mid(best) }, ev);
  return true;
}

// ---------- Seife, Türen ----------
function dropSoap(st, u, ev) {
  const x = Math.floor(u.x), y = Math.floor(u.y);
  if (!(st.soap > 0)) return fail(ev, u, 'soap', 'noSoap');
  if (st.objs.some(o => o.kind === 'soap' && !o.gone && o.x === x && o.y === y)) return fail(ev, u, 'soap', 'target');
  st.soap--;
  let o = st.objs.find(q => q.kind === 'soap' && q.gone);
  if (o) Object.assign(o, { x, y, gone: false }); else st.objs.push(o = { id: st.objs.length, kind: 'soap', x, y, gone: false });
  ev.push({ type: 'soap', unit: u.i, obj: o.id, x: x + 0.5, y: y + 0.5, placed: true, left: st.soap });
}
function takeSoap(st, u, b, ev) {
  const o = st.objs[b.obj];
  u.busy = null;
  if (o.gone) return;
  o.gone = true; st.soap++;
  ev.push({ type: 'soap', unit: u.i, obj: o.id, x: o.x + 0.5, y: o.y + 0.5, placed: false, left: st.soap });
}
// Tür auf/zu (mission.closable) bzw. mit dem Schlüssel (mission.key = Name der Sache) aufschließen
function doorIntent(st, u, c, ev) {
  const d = st.doors[c.door];
  if (!d) return fail(ev, u, 'door', 'target');
  if (d.locked ? !(st.mission.key && u.thing === st.mission.key) : !st.mission.closable) return fail(ev, u, 'door', d.locked ? 'locked' : 'noDoor');
  return { kind: 'door', door: d.id, range: REACH, near: REACH };
}
function toggleDoor(st, u, it, ev) {
  const d = st.doors[it.door], at = mid(d), was = d.locked;
  if (d.locked) {
    if (u.thing !== st.mission.key) return fail(ev, u, 'door', 'locked');
    u.thing = null; u.thingFrom = -1; d.locked = false; d.closed = false;
  } else {
    if (!d.closed && [...st.units, ...st.enemies].some(x => !x.gone && Math.floor(x.x) === d.x && Math.floor(x.y) === d.y)) return fail(ev, u, 'door', 'blocked');
    d.closed = !d.closed;
  }
  st.tiles[d.y * st.w + d.x] = d.closed ? 'L' : 'D';
  st.paths.clear();
  for (const e of st.enemies) if (e.state === 'patrol') e.goal = null;
  u.dir = angTo(u, at);
  ev.push({ type: 'doorToggle', door: d.id, unit: u.i, closed: !!d.closed, unlocked: was, x: at.x, y: at.y });
}

// ---------- Rüther: Kacheln (Eis, Dielen, Runden), Klirren, versperrte Wege ----------
function reroute(st, u) {
  if (st.flut?.boot && u.goal) u.soll = u.goal; // ibiza:missionen: aufgelaufen, weiter mit dem nächsten Schwall
  u.path = [];
  if (u.intent) u.intent.tx = null; // pursue plant neu
  else if (u.goal) { u.path = pathTo(st, u, u.goal.x, u.goal.y) || []; if (!u.path.length) u.goal = null; }
}
function addWake(st, x, y, unit, ev) { // §6.3 Weck-Leiste, voll = gescheitert
  st.wake = Math.min(1, st.wake + (st.mission.wake?.step ?? WAKE_STEP));
  ev.push({ type: 'creak', unit, x, y, wake: st.wake });
  if (st.wake >= 1) end(st, 'fail', 'wake', ev);
}
function tileStep(st, u, ev) {
  const x = Math.floor(u.x), y = Math.floor(u.y), i = y * st.w + x, was = u.tile;
  if (i === was) return;
  u.tile = i;
  if (st.tiles[was] === 'i') { // §6.8 Eisplatte trägt nur einmal
    st.tiles[was] = 'W'; st.broken.push(was); st.paths.clear();
    ev.push({ type: 'iceBreak', unit: u.i, x: was % st.w + 0.5, y: Math.floor(was / st.w) + 0.5 });
  }
  const ch = st.tiles[i];
  if (ch === 'k' && st.mission.wake) addWake(st, x + 0.5, y + 0.5, u.i, ev);
  if (st.objective.type !== 'laps') return;
  // „Durchs Bild laufen“: im Zielbereich Z rein und mindestens span Kacheln weiter wieder raus, die ganze Zeit bei laufender Kamera (Takt-Phase b)
  const on = !st.mission.objective.takt || st.taktB, L = u.lap;
  if (ch === 'Z') { if (!L) u.lap = { x, y, ok: on }; else if (!on) L.ok = false; return; }
  if (!L) return;
  u.lap = null;
  if (!L.ok || !on || Math.hypot(x - L.x, y - L.y) < (st.mission.objective.span ?? 2)) return ev.push({ type: 'lap', unit: u.i, n: st.laps, ok: false, x: u.x, y: u.y });
  st.laps++;
  ev.push({ type: 'lap', unit: u.i, n: st.laps, ok: true, x: u.x, y: u.y });
}
// §6.4 Rennen mit Tragelast: things[name].clink = { ms, r, rest }: wer länger als ms am Stück läuft, klirrt (Lärm im Umkreis r);
// Stehen baut die Leiste in rest ms wieder ab
function clinkStep(st, u, dt, ev) {
  const C = u.thing ? st.things[u.thing]?.clink : null;
  if (!C) { u.clink = 0; return; }
  u.clink = u.path.length && !u.busy ? u.clink + dt / C.ms : Math.max(0, u.clink - dt / (C.rest ?? 600));
  if (u.clink < 1) return;
  u.clink = 0;
  if (!muted(st, u)) noise(st, u.x, u.y, C.r ?? 6, 'clink', ev);
}

// ---------- Gegner: Festquatschen, Takt, Torkeln ----------
// §6.1/§6.11: statt Alarm steht die Einheit fest (talks ms), der Gegner redet (state 'talk'); tag = dauerhaft langsamer, cost = Sats,
// confiscate = getragene Sache weg. Danach hat die Einheit kurz Ruhe (immuneUntil), der Gegner sieht GRACE_MS niemanden.
function confront(st, e, u, ev) {
  if (regie(st, 'gestellt', e, u, ev)) return; // ibiza:missionen
  const o = e.opt, ms = o.talks ?? st.mission.caughtMs ?? CAUGHT_MS, took = o.confiscate ? u.thing : null;
  st.alarmEver = true; st.caught++;
  cancelBusy(u, 'erwischt', ev);
  u.path = [];
  if (took) dropThing(st, u);
  const tag = o.tag && !u.tags.includes(o.tag.id) ? o.tag : null;
  if (tag) { u.tags.push(tag.id); u.slowK *= tag.slow ?? 0.75; }
  if (o.cost) st.cost += o.cost;
  u.held = { until: st.time + ms, by: e.i };
  // Krämer-Missionen: mission.strikes Verwarnungen, bei der letzten fliegt die Einheit nach dem Gespräch raus (throwOut)
  if (st.mission.strikes && ++st.strikes >= st.mission.strikes) u.held.out = true;
  Object.assign(e, { state: 'talk', reason: null, until: st.time + ms, suspicion: 0, path: [], goal: null, bait: null, seen: -1, target: { x: u.x, y: u.y } });
  const more = st.teller ? nachschlag(st) : 0; // Jahr 2027: gesehen = Nachschlag (+1 Teller) statt Verwarnung
  ev.push({ type: 'talk', enemy: e.i, unit: u.i, ms, took, strikes: st.strikes, of: st.mission.strikes || 0, tag: tag ? tag.id : null, tagLabel: tag?.label || null, cost: o.cost || 0, x: e.x, y: e.y, ...(more && { more, tellerLeft: st.teller.left, tellerTotal: st.teller.total }), say: (more && line(st, e, 'nachschlag')) || (took && line(st, e, 'take')) || (o.confiscate && !took && line(st, e, 'help')) || line(st, e, 'talk') || line(st, e, 'alert') });
  if (more && st.mission.teller.max && st.teller.total > st.mission.teller.max) end(st, 'fail', 'teller', ev);
}

// §6.10: takt { a, b, offset, dir } am Gegner oder true = Takt der Mission (mission.takt { a, b, at:[x,y], label }): a ms aufmerksam, b ms weg
function taktStep(st, e, dt) {
  const k = e.opt.takt === true ? st.mission.takt : e.opt.takt;
  if (!k) return;
  e.away = (st.time + (k.offset || 0)) % (k.a + k.b) >= k.a;
  if (!e.away || !CONE_ON.has(e.state)) return;
  turnTo(e, k.dir != null ? rad(k.dir) : e.opt.takt === true && st.taktAt ? angTo(e, st.taktAt) : e.home.dir + Math.PI, dt * 2);
}

// Glühwein-Trinker: Weg zum Wegpunkt mit einem Schlenker (Zufall aus dem Missions-Seed, je Gegner und Strecke)
function torkelPath(st, e, wp) {
  const direct = pathTo(st, e, wp.x, wp.y);
  if (!direct || direct.length < 4) return direct || [];
  const r = seeded((st.setup.seed ^ Math.imul(e.i + 1, 7919) ^ Math.imul(++e.tk, 104729)) >>> 0);
  const m = direct[1 + Math.floor(r() * (direct.length - 2))], vx = m.x + Math.round((r() - 0.5) * 4), vy = m.y + Math.round((r() - 0.5) * 4);
  if (vx < 0 || vy < 0 || vx >= st.w || vy >= st.h || !walkE(st)(vx, vy)) return direct;
  const a = pathTo(st, e, vx, vy), b = a && findPath(st.w, st.h, walkE(st), vx, vy, wp.x, wp.y);
  return a && b && a.length + b.length <= direct.length + 6 ? [...a, ...b] : direct;
}

// ---------- Grundzustände: schlafen, Wettrennen, Verstärkung, fliehender Viktor ----------
function baseStep(st, e, dt, ev, blk) {
  if (e.state === 'sleep' || e.state === 'regie' || st.time < (e.opt.start || 0)) return;
  if (e.state === 'run') return runStep(st, e, dt, ev, blk);
  if (e.state === 'hunting') return chaseFlee(st, e, dt, ev);
  if (e.state === 'stalk') return stalkStep(st, e, dt, ev);
  fleeStep(st, e, dt, ev);
}

// §6.6 Wettrennen: läuft zu opt.to; ist er dort, ist die Mission verloren. Wachen mit Kegel halten auch ihn auf.
function runStep(st, e, dt, ev, blk) {
  if (e.opt.tore) return torLauf(st, e, dt, ev, HELFER); // ibiza:missionen
  const to = e.opt.to;
  if (!to) return;
  if (!e.path.length && Math.floor(e.x) === to[0] && Math.floor(e.y) === to[1]) return end(st, 'fail', 'race', ev);
  if (st.time >= e.freeUntil) for (const g of st.enemies) {
    if (g === e || g.base || !coneOn(g) || !seesAt(st, g, e.x, e.y, blk)) continue;
    e.freeUntil = st.time + RUN_HOLD + RUN_FREE;
    ev.push({ type: 'runnerHeld', enemy: e.i, by: g.i, ms: RUN_HOLD, x: e.x, y: e.y, say: line(st, g, 'sus') });
    return stun(st, e, 'kontrolle', RUN_HOLD, ev, line(st, e, 'talk'));
  }
  if (!e.path.length && st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, to[0], to[1]) || []; }
  if (e.path.length) walk(e, enemySpeed(st, e), dt);
}

// §4.2 Verstärkung: Stefan (hunts) läuft dem Fliehenden nach; hat er ihn zuerst, endet die Mission 'half' (Kieser +1)
function chaseFlee(st, e, dt, ev) {
  const v = st.enemies.find(x => x.opt.flee && !isOut(x));
  if (!v || st.fleeDone) return;
  if (dist(e, v) <= MELEE) { st.kieser++; return end(st, 'half', 'kieser', ev); }
  if (st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, Math.floor(v.x), Math.floor(v.y)) || []; }
  if (e.path.length) walk(e, enemySpeed(st, e), dt);
}

// Wo kann der Fliehende hin? Nicht durch Rüther, nicht über Seife, nicht durch geschlossene Türen
function fleePass(st) {
  const occ = new Set(), wk = walkE(st);
  for (const u of st.units) if (!u.down) occ.add(Math.floor(u.y) * st.w + Math.floor(u.x));
  for (const o of st.objs) if (o.kind === 'soap' && !o.gone) occ.add(o.y * st.w + o.x);
  return (x, y) => x >= 0 && y >= 0 && x < st.w && y < st.h && wk(x, y) && !occ.has(y * st.w + x);
}
// Im Zielbereich eingeschlossen: Von seiner Kachel aus ist ohne geschlossene Tür nur Zielbereich erreichbar (Seife zählt nicht als Tür)
function shutIn(st, e) {
  const wk = walkE(st), seen = new Set([Math.floor(e.y) * st.w + Math.floor(e.x)]), todo = [...seen];
  while (todo.length) {
    const i = todo.pop(), x = i % st.w, y = (i - x) / st.w;
    if (st.tiles[i] !== 'Z') return false;
    for (const [dx, dy] of DIRS8.slice(0, 4)) {
      const nx = x + dx, ny = y + dy, n = ny * st.w + nx;
      if (nx >= 0 && ny >= 0 && nx < st.w && ny < st.h && !seen.has(n) && wk(nx, ny)) { seen.add(n); todo.push(n); }
    }
  }
  return true;
}

// §6.7 Fliehender Viktor. Steht er auf einer Kachelmitte, wählt er das Nachbarfeld mit dem größten Wegabstand zu allen Verfolgern
// (Rüther, die nicht festgequatscht sind). Den Zielbereich Z meidet er; erst wenn ihm überall jemand näher als panic käme (eingekreist),
// geht er hinein. Ohne Verfolger in fear Kacheln rührt er sich nicht, aus dem offenen Ziel läuft er dann wieder heraus.
function fleeStep(st, e, dt, ev) {
  if (st.fleeDone) return;
  const F = { ...FLEE, ...st.mission.flee }, inZ = tileAt(st, e.x, e.y) === 'Z';
  // Diskussion: eine einzelne Einheit in seiner Nähe steht fest
  // (wer schon festgequatscht daneben steht, zählt als zweite Einheit: Zwei neben ihm stellen ihn, statt abwechselnd zu diskutieren)
  const near = st.units.filter(u => !u.down && dist(u, e) <= F.pairR), sp = F.speed ?? enemySpeed(st, e); // flee.speed: Tempo je Mission
  if (near.length === 1 && !near[0].held && dist(near[0], e) <= F.talkR && !(near[0].immuneUntil > st.time)) {
    const u = near[0];
    cancelBusy(u, 'erwischt', ev);
    u.path = []; u.intent = null; u.goal = null; u.held = { until: st.time + F.talkMs, by: e.i }; // Viktor: nicht von selbst wieder hinterher
    st.caught++;
    ev.push({ type: 'talk', enemy: e.i, unit: u.i, ms: F.talkMs, took: null, tag: null, cost: 0, x: e.x, y: e.y, say: line(st, e, 'talk') });
  }
  // Ziel: steht im Zielbereich und kommt (bei Türen) nicht mehr heraus
  if (st.objective.type === 'flee' && inZ && !e.path.length && (st.mission.objective.door === false || shutIn(st, e))) {
    e.inZ += dt;
    if (e.inZ >= F.stay) { st.fleeDone = true; ev.push({ type: 'fleeDone', enemy: e.i, x: e.x, y: e.y, say: line(st, e, 'give') }); return; }
  } else e.inZ = 0;
  const pass = fleePass(st);
  if (e.path.length) { // unterwegs: Schritt zu Ende, außer das nächste Feld ist inzwischen versperrt
    if (!pass(e.path[0].x, e.path[0].y) && Math.hypot(e.path[0].x + 0.5 - e.x, e.path[0].y + 0.5 - e.y) > 0.6) { e.path = []; e.cornered = false; }
    else return walk(e, sp, dt);
  }
  const cx = Math.floor(e.x), cy = Math.floor(e.y);
  if (Math.hypot(e.x - cx - 0.5, e.y - cy - 0.5) > 0.05) { e.path = [{ x: cx, y: cy }]; return walk(e, sp, dt); } // erst in die Kachelmitte
  // Verfolger: wer nicht festgequatscht ist. Ein Einzelner, der gerade aus der Diskussion kommt, drängt ihn nicht (sonst triebe einer allein ihn ins Bad)
  // Zu zweit bei ihm drängt auch, wer gerade festgequatscht ist.
  const pur = st.units.filter(u => !u.down && (!u.held || (near.length > 1 && near.includes(u))) && !(near.length === 1 && near[0] === u && u.immuneUntil > st.time));
  const D = pur.length ? distField(st.w, st.h, walkable(st), pur) : null, dAt = (x, y) => (D ? D[y * st.w + x] : Infinity);
  const here = dAt(cx, cy);
  if (here > F.fear) { // keiner da: stehen bleiben; aus dem offenen Zielbereich zurück nach Hause
    e.cornered = false;
    if (inZ) { const p = findPath(st.w, st.h, pass, cx, cy, e.home.x, e.home.y); if (p?.length) e.path = [p[0]]; }
    return;
  }
  // Giftgas-Wand quer zu seinem Weg: hält die Rüther auf (st.stink), ihn selbst nicht
  if (F.gas && !inZ) {
    if (!e.gasAt) e.gasAt = st.time + rollMs(st, F.gas.every);
    else if (st.time >= e.gasAt) {
      e.gasAt = st.time + rollMs(st, F.gas.every);
      const hz = Math.abs(Math.cos(e.dir)) >= Math.abs(Math.sin(e.dir)), len = F.gas.len ?? 3;
      const f = rectEffect(st, 'gas', e.x, e.y, hz ? 1 : len, hz ? len : 1, F.gas.ms ?? 6000, { dir: hz ? 'v' : 'h', stink: true });
      paint(st, st.gas, f.tiles, f.until); paint(st, st.stink, f.tiles, f.until);
      ev.push({ type: 'stink', enemy: e.i, effect: f.id, x: f.x, y: f.y, tiles: f.tiles, rect: rectOf(f), ms: f.ms, say: line(st, e, 'gas') });
    }
  }
  let best = null, bd = here;
  for (const [dx, dy] of DIRS8) {
    const nx = cx + dx, ny = cy + dy;
    if (!pass(nx, ny) || (dx && dy && (!pass(cx + dx, cy) || !pass(cx, cy + dy)))) continue;
    if ((st.tiles[ny * st.w + nx] === 'Z') !== inZ) continue; // draußen meidet er das Ziel, drinnen bleibt er, solange jemand in der Nähe ist
    const d = dAt(nx, ny);
    if (d > bd + 1e-6) { best = { x: nx, y: ny }; bd = d; }
  }
  if (inZ) { if (best) e.path = [best]; return; }
  if (bd > F.panic) { e.cornered = false; if (best) e.path = [best]; return; } // weicht aus bzw. steht am besten Platz
  // eingekreist: ins Ziel, wenn der Weg frei und der Raum nicht besetzt ist (blocker), und zwar ans hintere Ende
  if (!st.enemies.some(x => x.opt.blocker && !isOut(x))) {
    const own = distField(st.w, st.h, pass, [{ x: cx, y: cy }]);
    let z = null, zd = -1;
    for (const q of st.zone) { const i = q.y * st.w + q.x; if (own[i] < Infinity && dAt(q.x, q.y) > zd) { z = q; zd = dAt(q.x, q.y); } }
    const p = z && findPath(st.w, st.h, pass, cx, cy, z.x, z.y);
    if (p?.length) {
      if (!e.cornered) ev.push({ type: 'cornered', enemy: e.i, x: e.x, y: e.y, say: line(st, e, 'cornered') });
      e.cornered = true; e.path = p;
      return;
    }
  }
  if (best) e.path = [best];
}

// ====================== v19: Silvester und Neujahr ======================

// Besetztes Gerät: Ein Gegner mit blocker, der in 1,6 Kacheln an einem Objekt steht, belegt es. Weglocken (Böller, Blindgänger,
// Fähigkeiten) macht es frei, bis er zurückkommt; ein Objekt mit clears räumt ihn ganz ab.
const occupied = (st, o) => st.enemies.some(e => e.opt.blocker && !isOut(e) && dist(e, mid(o)) <= RESET_R);

// Böller: ALLE Wachen in Hörweite lassen alles fallen und laufen zum Knall, auch alarmierte und abgelenkte (nicht: Betäubte, Fliehende,
// Wettläufer, Schlafende, wer gerade festquatscht oder geht). Stufe 3: Wer in dazeR steht, ist benommen. In Missionen mit Kampf: Alarm + p.alarm.
function boom(st, q, ev) {
  const p = q.p, hit = [], dazed = [];
  if (st.mission.wake && st.enemies.some(e => e.state === 'sleep' && Math.hypot(e.x - q.x, e.y - q.y) <= p.r)) addWake(st, q.x, q.y, -1, ev);
  for (const e of st.enemies) {
    const d = Math.hypot(e.x - q.x, e.y - q.y);
    if (isOut(e) || BASE.has(e.state) || e.state === 'talk' || d > p.r) continue;
    if (p.daze && d <= p.dazeR && !ENEMY_TYPES[e.type].flying) { stun(st, e, 'boeller', p.daze, ev, '*fiep*'); dazed.push(e.i); continue; }
    if (TIMED.has(e.state)) continue;
    if (e.state === 'task') {
      if (e.task.kind === 'mittag') { wakeDozer(st, e, ev); }
      else if (e.task.kind === 'feierabend' || e.task.kind === 'leave') continue;
      else endTask(st, e, ev, 'gestört');
    }
    Object.assign(e, { state: 'distracted', reason: 'noise', target: { x: q.x, y: q.y }, until: 0, goal: null, bait: null, lostT: 0, lookMs: p.ms, path: pathTo(st, e, Math.floor(q.x), Math.floor(q.y), REACH) || [] });
    hit.push(e.i);
  }
  if (!st.mission.nofight && p.alarm) st.alarm = Math.min(1, st.alarm + p.alarm);
  ev.push({ type: 'boom', by: q.by, x: q.x, y: q.y, r: p.r, enemies: hit, dazed, alarm: st.alarm });
}

// Blindgänger und andere Wurfsachen: things[name].throw = { range, r, ms }. Befehl { type: 'throw', unit, to: {x, y} }: Die Einheit läuft
// in Wurfweite und wirft; am Ziel zischt es nur (Lärm im Umkreis r, die Wachen suchen ms). Die Sache ist dann weg.
function throwIntent(st, u, c, ev) {
  const T = u.thing ? st.things[u.thing]?.throw : null;
  if (!T) return fail(ev, u, 'throw', 'noThrow');
  if (c.to?.x == null || !WALK.has(tileAt(st, c.to.x, c.to.y))) return fail(ev, u, 'throw', 'target');
  const range = T.range ?? 5;
  return { kind: 'throw', target: { x: Math.floor(c.to.x) + 0.5, y: Math.floor(c.to.y) + 0.5 }, range, near: Math.max(0, range - 1.42) };
}
function throwThing(st, u, it, ev) {
  const name = u.thing, T = name && st.things[name]?.throw;
  if (!T) return fail(ev, u, 'throw', 'noThrow');
  const t = it.target, ms = Math.round(350 + 70 * dist(u, t));
  const q = st.objs[u.thingFrom]; // ibiza:missionen: geworfenes Treibgut schwimmt am Ziel weiter (zuwerfen, Hände frei machen)
  if (q?.bahn && q.count) { q.count--; q.done = false; treibtLos(st, t, q); }
  u.thing = null; u.thingFrom = -1; u.dir = angTo(u, t);
  st.pending.push({ at: st.time + ms, kind: 'dud', x: t.x, y: t.y, r: T.r ?? 4, ms: T.ms ?? 4000, thing: name });
  ev.push({ type: 'throw', unit: u.i, thing: name, x: u.x, y: u.y, tx: t.x, ty: t.y, ms, text: T.text || 'Pfffft …' });
}

// ====================== Jahr 2027: Bausteine für die Monats-Missionen (alle über Missionsdaten) ======================

// Durchhalten, Leiste, Batterie, Feuer, Zonen: ein Schritt je Tick
function jahrStep(st, dt, ev) {
  const M = st.mission;
  if (M.meter && st.meter > 0) st.meter = Math.max(0, st.meter - (M.meter.decay ?? 0.02) * dt / 1000);
  // Lichtkegel mit Batterie: mission.light { ms, r, low, move }. Die Batterie läuft (mit move nur, solange jemand geht); leer = nur noch
  // der kleine Kreis low. Objekte mit light: ms laden nach. Wachen sehen wie bei dark halb so weit.
  const L = st.light;
  if (L && L.left > 0 && (!M.light.move || st.units.some(u => !u.down && u.path.length))) {
    L.left = Math.max(0, L.left - dt);
    if (!L.left) ev.push({ type: 'lightOut' });
  }
  if (M.fire?.spread) fireSpread(st, ev);
  zoneStep(st, dt, ev);
}

// Feuer breitet sich aus: mission.fire { spread: ms, r, boost, boostR, douse }. Ein brennender Baum (B) steckt spread ms nach dem
// Anzünden alle Bäume im Umkreis r an (Vorgabe 2,5), einmal je Baum. Dosenbier in boostR (Vorgabe 2) neben einem brennenden Baum
// kürzt seine Zeit auf boost (Vorgabe 0,5). Mit douse: true macht Löschen (Gegnertyp mit fire: true) den Baum wieder aus.
function fireSpread(st, ev) {
  const F = st.mission.fire;
  for (const o of st.objs) {
    if (o.kind !== 'tree' || !o.done || o.spread || st.time < o.litAt + F.spread * (o.fast ? F.boost ?? 0.5 : 1)) continue;
    o.spread = true;
    for (const q of st.objs) {
      if (q.kind !== 'tree' || q.done || dist(mid(o), mid(q)) > (F.r ?? 2.5)) continue;
      q.done = true; q.litAt = st.time; q.spotted = false; q.spread = false; q.fast = false;
      ev.push({ type: 'fireSpread', from: o.id, obj: q.id, x: q.x + 0.5, y: q.y + 0.5, done: doneCount(st, 'tree'), total: st.objective.total });
    }
  }
}
function fireBoost(st, p, ev) {
  const F = st.mission.fire;
  if (!F?.spread) return;
  for (const o of st.objs) if (o.kind === 'tree' && o.done && !o.spread && !o.fast && dist(mid(o), p) <= (F.boostR ?? 2)) { o.fast = true; ev.push({ type: 'fireBoost', obj: o.id, x: o.x + 0.5, y: o.y + 0.5 }); }
}
function doused(st, e, ev) {
  if (!st.mission.fire?.douse) return;
  const o = st.objs.find(q => q.kind === 'tree' && q.done && dist(mid(q), e.target) < 0.1);
  if (!o) return;
  Object.assign(o, { done: false, litAt: 0, spotted: false, spread: false, fast: false });
  ev.push({ type: 'doused', enemy: e.i, obj: o.id, x: o.x + 0.5, y: o.y + 0.5, done: doneCount(st, 'tree'), total: st.objective.total });
}

// Zone im Takt: Legenden-Objekt mit zone { r, a, b, offset, meter, noise, hold, moving, text }. Ohne a/b immer an, sonst a ms aus und
// b ms an. Solange sie an ist, trifft sie jede stehende Einheit im Umkreis r (mit moving nur, wer sich bewegt): meter füllt die
// Leiste der Mission je Sekunde (mission.meter { label, decay, text }; voll = gescheitert, Grund 'meter'), noise lockt Wachen im
// Umkreis an (Bewegungsmelder), hold hält die Einheit ms fest. Ein erledigtes Objekt (benutzt, n erreicht) schaltet seine Zone ab.
const ZONE_CD = 3000;
function zoneStep(st, dt, ev) {
  for (const o of st.objs) {
    const Z = o.kind === 'obj' ? st.legend[o.ch].zone : null;
    if (!Z || (st.legend[o.ch].runden && !st.legend[o.ch].runden.includes(runde(st)))) continue; // ibiza:missionen: runden
    const on = !o.done && (Z.a == null || (st.time + (Z.offset || 0)) % (Z.a + Z.b) >= Z.a), at = mid(o);
    if (on !== !!o.zoneOn) { o.zoneOn = on; ev.push({ type: 'zone', obj: o.id, on, x: at.x, y: at.y, r: Z.r }); }
    if (!on) continue;
    for (const u of st.units) {
      if (u.down || dist(u, at) > Z.r || (Z.moving && !u.path.length)) continue;
      if (Z.meter) {
        st.meter = Math.min(1, st.meter + Z.meter * dt / 1000);
        if (st.meter >= 1) return end(st, 'fail', 'meter', ev);
      }
      if ((Z.noise || Z.hold) && st.time >= (o.zoneCd || 0)) {
        o.zoneCd = st.time + (Z.cd ?? ZONE_CD);
        if (Z.noise) noise(st, at.x, at.y, Z.noise, 'sensor', ev);
        if (Z.hold && !u.held) { cancelBusy(u, 'erwischt', ev); u.path = []; u.held = { until: st.time + Z.hold, by: -1 }; }
        ev.push({ type: 'zoneHit', obj: o.id, unit: u.i, x: at.x, y: at.y, text: Z.text || null });
      }
    }
  }
}

// Umgekehrte Flucht: Gegner mit stalks: true (ab start ms) weiß immer, wo die Rüther sind, und läuft dem nächsten nach. Erreicht er
// ihn: festquatschen (nofight, talks) bzw. erwischt. Nach dem Gespräch lässt er GRACE_MS locker. Dazu passt das Ziel 'survive'.
function stalkStep(st, e, dt, ev) {
  if (st.time < e.calmUntil) return;
  // >>> jahr:m06-sommerfest-a  Warum: „Mücken meiden Viktor“ (Juni, Mückenabwehr). Ein Jäger mit opt.avoids = { unit: 'rüther', r: 3 }
  // lässt jeden in Ruhe, der im Umkreis r dieses Rüthers steht (ihn selbst auch), und weicht selbst aus dem Umkreis zurück.
  // Ohne avoids (oder ohne diesen Rüther im Team) läuft alles wie darunter.
  const A = e.opt.avoids, S = A && st.units.find(x => x.id === A.unit && !x.down);
  if (S) {
    const R = A.r ?? 3;
    if (dist(e, S) < R) { // zu nah dran: einen Schritt von ihm weg, wenn dort Boden ist
      const a = dist(e, S) > 1e-6 ? angTo(S, e) : 0, d = enemySpeed(st, e) * dt / 1000, nx = e.x + Math.cos(a) * d, ny = e.y + Math.sin(a) * d;
      e.path = [];
      if (walkE(st)(Math.floor(nx), Math.floor(ny))) { e.x = nx; e.y = ny; e.dir = a; }
      return;
    }
    const v = st.units.filter(x => !x.down && !x.held && st.time >= x.immuneUntil && dist(x, S) > R).sort((p, q) => dist(p, e) - dist(q, e))[0];
    if (!v) return;
    if (dist(e, v) <= MELEE) return soft(st, e) ? confront(st, e, v, ev) : catchUnit(st, e, v, ev);
    if (st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, Math.floor(v.x), Math.floor(v.y)) || []; }
    if (e.path.length) walk(e, enemySpeed(st, e), dt);
    return;
  }
  // <<<
  const u = st.units.filter(x => !x.down && !x.held && st.time >= x.immuneUntil).sort((a, b) => dist(a, e) - dist(b, e))[0];
  if (!u) return;
  if (dist(e, u) <= MELEE) return soft(st, e) ? confront(st, e, u, ev) : catchUnit(st, e, u, ev);
  if (st.time >= e.repathAt) { e.repathAt = st.time + 500; e.path = pathTo(st, e, Math.floor(u.x), Math.floor(u.y)) || []; }
  if (e.path.length) walk(e, enemySpeed(st, e), dt);
}

// ---------- Fundament 2: Teller-Mechanik (Zingst „Ein Tisch für die Rubberts“, „Das Abschiedsessen“, Dezember-Finale) ----------
// mission.teller = { n: 4 (Teller am Anfang), max: 10 (so viele darf das Ziel höchstens werden, sonst gescheitert; ohne max nie),
//   thing: 'teller' (Name der getragenen Sache aus mission.things), mitnehmen: { viktor: 1 } (dieser Rüther lässt so viele Teller direkt
//   am Tisch verschwinden: „Viktor nimmt mit“) }, objective: { type: 'teller', label }, finish: 'goal'.
// Legende: Tisch { tisch: true, gives: 'teller', ms } gibt einen Teller in die Hand, solange noch welche stehen; Ablageorte
//   { ablage: true, needs: 'teller', n: 2 (so viele passen hinein), cd: ms (Möwen: Pause bis zum nächsten), quiet, done: 'Platsch.' }
//   lassen ihn verschwinden. Wer von einer Wache angesprochen wird (gesehen, Festquatschen), bekommt Nachschlag: ein Teller mehr auf
//   dem Tisch, das Ziel wächst um 1 (statt Verwarnung oder Leben). Sprüche dazu: lines.nachschlag am Gegnertyp oder an der Mission.
const tellerFrei = st => st.teller.left - st.units.filter(u => u.thing === (st.mission.teller.thing || 'teller')).length;
function nachschlag(st) { const T = st.teller; T.left++; T.total++; T.more++; return 1; }
function tellerUse(st, u, o, D, e) {
  const T = st.teller, M = st.mission.teller, thing = M.thing || 'teller';
  if (D.ablage) { T.left = Math.max(0, T.left - 1); e.teller = T.left; e.tellerTotal = T.total; return; }
  if (!D.tisch || u.thing !== thing) return;
  const n = M.mitnehmen?.[u.id] || 0, had = T.taken[u.id] || 0;
  if (had >= n) return;
  // nimmt ihn mit: der Teller ist weg, die Hand bleibt frei
  T.taken[u.id] = had + 1; T.left = Math.max(0, T.left - 1);
  u.thing = null; u.thingFrom = -1; e.gives = null; e.teller = T.left; e.tellerTotal = T.total; e.text = M.mitText || `${u.name} nimmt einen mit.`;
}

// >>> ibiza:missionen  Warum: Werkzeuge R für mission.regie (oben), damit eigene Mechaniken die Bausteine der Engine nutzen statt sie nachzubauen.
const REGIE = {
  noise, addEnemy, setTask, vanish, calm, stun, release, confront, end, fail, walk, dist, mid, angTo, turnTo, investigate, tileAt, pathTo, enemySpeed, cancelBusy, updateObjective, line, isOut, REACH,
  frei: (st, x, y) => st.walk.has(tileAt(st, x, y)),
  sieht: (st, e, x, y) => coneOn(e) && seesAt(st, e, x, y, blocker(st, true)),
  sicht: (st, a, b) => lineOfSight(blocker(st), a.x, a.y, b.x, b.y),
  // Einheit ms festhalten und den Gegner so lange reden lassen (wie confront, ohne dessen Folgen)
  rede: (st, e, u, ms, ev, say, extra = {}) => {
    cancelBusy(u, 'erwischt', ev);
    Object.assign(u, { path: [], held: { until: st.time + ms, by: e.i } });
    Object.assign(e, { state: 'talk', reason: null, until: st.time + ms, suspicion: 0, path: [], goal: null, bait: null, seen: -1, target: { x: u.x, y: u.y } });
    st.caught++;
    ev.push({ type: 'talk', enemy: e.i, unit: u.i, ms, took: null, tag: null, cost: 0, x: e.x, y: e.y, say, ...extra });
  },
};
// <<<
