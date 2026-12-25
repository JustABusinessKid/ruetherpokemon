// Ibiza-Welt, Paket „strand“, Punkt 16: Kongresszentrum. Moshes Seminar im Saal Es Vedrà (fester Wochenplan, man kann reinplatzen:
// mitmachen, stören, fragen, das Buffet im Foyer plündern, auf die Bühne gezerrt werden, unterschreiben), die anderen vier Säle mit
// eigenem Programm und einem Saaldiener, an dem man vorbeikommt oder nicht. Die Figur familie-moshe gehört dem Paket „familie“:
// Hier spricht Moshe durchs Saalmikrofon (Punkt mit seinem Gesicht) und stellt einen in der Lobby (Wache mit figur).
// Witze nur über Geschäft und Genre: Ferienwohnrechte, Erfolgsseminare, Stufenmodelle.
import { wirke } from '../kern.js';
import { BILD, jeTag, jeTagWirkung } from './hilfe.js';
import { foto } from './shows.js';

const HEFT = 'strand-programmheft', URK = 'strand-urkunden', MOSHE = 'familie-moshe', SAAL = 'kongress.es-vedra';
const WERKTAGS = ['mo', 'di', 'mi', 'do', 'fr', 'sa'], SEMINAR = { ereignis: 'strand-seminar' };
const PODIUM = { ort: SAAL, platz: 'buehne', was: 'podium' }, FOYER = { ort: 'kongress.foyer', platz: 'theke', i: 5 };
const THEMA = {
  mo: ['Ferienwohnrecht für Einsteiger', 'Zwei Wochen im Jahr, für immer. Welche zwei? Das ist die falsche Frage. Die richtige ist: bar oder in Raten?'],
  di: ['Das Stufenmodell', 'Bronze, Silber, Gold, Platin, Diamant. Jede Stufe kostet mehr. Daran erkennt man, dass sie mehr wert ist.'],
  mi: ['Denk dich reich', 'Schließ die Augen. Stell dir dein Konto vor. Jetzt stell es dir bei mir vor.'],
  do: ['Passives Einkommen', 'Passives Einkommen heißt: Du tust nichts, und das Geld kommt. Bei mir klappt das schon.'],
  fr: ['Abschlusstechnik', 'Fragen Sie nie, ob jemand kaufen will. Fragen Sie, mit welchem Stift.'],
  sa: ['Masterclass Ibiza', 'Die Masterclass. Wer heute bucht, bekommt die Stufe von gestern zum Preis von morgen.'],
};
const STUFE = n => ({ flag: { 'strand-stufe': { ist: n } } }), OHNE = { flag: { 'strand-stufe': { bis: 0 } } }, PARTNER = { flag: { 'strand-stufe': 1 } };
const kuendigen = [{ wirkung: { dauert: 10, flag: { 'strand-stufe': 0 }, nimm: { 'strand-wohnrecht': 1 }, sammle: { [URK]: 'strand-u-aussteiger' }, merkeBei: { [MOSHE]: { gekuendigt: '+1' } }, laune: 6, tagebuch: 'Ferienwohnrecht gekündigt. Es hat nur drei Formulare gebraucht.' } },
  { wenn: { flag: 'strand-band-geliehen' }, wirkung: { band: 'blau', flagWeg: 'strand-band-geliehen' } }];
const RUHE = { nicht: { einmal: 'strand-diener-ruhe' } }; // der Saaldiener lässt einen heute in Ruhe
const raus = { versetze: FOYER, ruf: { personal: -2 }, laune: -2 };

const figuren = [
  // Zuhörer: kommen zehn Minuten vorher, sitzen, jubeln auf Kommando, stehen danach am Buffet
  { id: 'strand-zuhoerer', name: 'Seminarteilnehmer', n: 28, versatz: 8, look: { kurz: false }, tags: ['strand-zuhoerer'],
    tag: [{ von: '05:30', weg: true }, ...['10:20', '15:20'].map(von => ({ von, ort: 'parkplatz-kongress', wenn: { tag: WERKTAGS, ereignis: 'weltlauf-feueralarm' }, als: { hand: 'klemmbrett' }, tut: 'wartet draußen auf das Ende des Alarms' })), ...[['10:20', '12:00', '12:40'], ['15:20', '17:00', '17:40']].flatMap(([von, nach, weg]) => [
      { von, ort: SAAL, platz: 'sitz', wenn: { tag: WERKTAGS }, als: { hand: 'klemmbrett' }, tut: 'sitzt im Seminar' }, { von: nach, ort: 'kongress.foyer', wenn: { tag: WERKTAGS }, als: { hand: 'glas' }, tut: 'steht am Buffet' }, { von: weg, weg: true }])],
    nah: [{ wenn: { hat: 'strand-namensschild', tut: 'steht am Buffet' }, r: 2.5, sagt: 'Ah, ein Kollege! Welche Stufe?', einmal: 'tag' }],
    plausch: [['Ich bin seit Montag hier.', 'Ich seit Silber.'], ['Hast du schon jemanden geworben?', 'Meine Mutter. Sie spricht nicht mehr mit mir.'], { wenn: SEMINAR, zeilen: ['Pst.', 'Er meint mich. Er meint immer mich.'] }],
    rede: [{ wenn: { tut: 'wartet draußen auf das Ende des Alarms' }, sagt: 'Moshe sagt, der Alarm ist eine Übung in Loslassen. Kostet nichts extra. Noch.' }, { wenn: { tut: 'sitzt im Seminar' }, sagt: ['Pst. Gleich kommt der Teil mit dem Abbuchungsauftrag.', 'Ich schreibe mit. Bisher steht da: „Erfolg“.'], wahl: [{ text: 'Daneben hinsetzen', tun: { aktivitaet: 'strand-zuhoeren' } }, { text: 'Weitergehen' }] },
      { sagt: ['Ich bin jetzt Silber. Es fühlt sich an wie Bronze, nur teurer.', 'Zwei Wochen im Jahr gehören mir. Welche, erfahre ich im Herbst.', 'Mein Schwager ist Gold. Wir reden nicht mehr.'], wahl: [
        { text: 'Zum Aussteigen raten', dauert: 5, chance: { basis: 0.3, hat: { 'strand-flipchartblatt': 0.3 }, zustand: { 'strand-motiviert': -0.2 } },
          gut: { sagt: 'Stimmt eigentlich. Er legt sein Namensschild aufs Buffet und geht zum Strand.', wirkung: { laune: 6, zaehle: 'strand-befreit', merkeBei: { [MOSHE]: { abgeworben: '+1' } } } },
          schlecht: { sagt: 'Du denkst wie ein Bronze.', wirkung: { laune: -2 } } },
        { text: 'Viel Erfolg.' }] }] },
  { id: 'strand-assistent', name: 'Kevin', bild: BILD('assistent'), zeigName: true, tags: ['personal', 'strand-assistent'],
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'kongress.foyer', platz: 'personal', tut: 'sammelt Unterschriften' }, { von: '18:30', weg: true }],
    nah: [{ wenn: { zustand: 'strand-hypnotisiert', ...OHNE }, r: 5, kommt: true, sagt: 'Sie schauen so einverstanden!', einmal: 'tag' }, { wenn: { ...OHNE, nicht: { hat: 'strand-namensschild' } }, r: 3, sagt: 'Schon registriert?', einmal: 'tag' }],
    rede: [
      { wenn: { zustand: 'strand-hypnotisiert', ...OHNE }, sagt: 'Sie nicken ja schon. Hier, hier und hier. Fertig. Willkommen in Woche 47.', wirkung: { flag: { 'strand-stufe': 1 }, gib: { 'strand-wohnrecht': 1, 'strand-namensschild': 1 }, sammle: { [URK]: 'strand-u-bronze' }, merkeBei: { [MOSHE]: { stufe: 1 } }, tagebuch: 'Unter Hypnose ein Ferienwohnrecht unterschrieben. Woche 47.' }, wahl: [{ text: 'Gack.' }] },
      { wenn: { hat: 'familie-wohnrecht', ...OHNE }, einmal: 'immer', sagt: 'Moment, die Liste. Sie haben Woche 47 schon? Vom Chef persönlich, aus der Lobby? Dann fehlt Ihnen nur noch die andere Hälfte von Woche 47.', wahl: [
        { text: 'Bronze zum Eigentümerpreis (250 Sats)', dauert: 10, kostet: { sats: 250 }, zeige: 'immer', pleite: 'Nicht einmal der halbe Preis ist drin.', sagt: 'Zweimal Woche 47. Sie sind jetzt Ihr eigener Nachbar.', wirkung: { flag: { 'strand-stufe': 1 }, gib: { 'strand-wohnrecht': 1, 'strand-namensschild': 1 }, sammle: { [URK]: 'strand-u-bronze' }, merkeBei: { [MOSHE]: { stufe: 1 } }, tagebuch: 'Woche 47 zum zweiten Mal gekauft. Diesmal mit Blick auf den Lieferhof.' } },
        { text: 'Wie oft ist Woche 47 schon verkauft?', dauert: 10, sagt: 'Das ist eine sehr gute Frage. Kevin blättert. Kevin blättert sehr lange. Kevin geht Kaffee holen und lässt 100 Sats liegen.', wirkung: { sats: 100, laune: 4 } }, { text: 'Eine reicht mir.' }] },
      { wenn: { tag: 'so', ...PARTNER }, sagt: 'Sonntags nehme ich Kündigungen an. Theoretisch.', wahl: [
        { text: 'Kündigen', chance: { basis: 0.6, hat: { 'strand-flipchartblatt': 0.3 }, zustand: { 'strand-motiviert': -0.3 } },
          gut: { sagt: 'Dreifach ausgefüllt, zweifach gestempelt. Sie sind frei. Ich darf Sie trotzdem weiter anrufen.', wirkung: kuendigen },
          schlecht: { sagt: 'Das Formular ist aus. Nächsten Sonntag wieder.', wirkung: { laune: -3 } } },
        { text: 'Ich überlege noch.', sagt: 'Überlegen ist die Vorstufe von Verlängern.' }] },
      { sagt: jeTag({ so: 'Heute ist kein Seminar. Ich bin trotzdem da. Der Erfolg ruht, das Kleingedruckte nicht.', sonst: 'Interesse an zwei garantierten Wochen im Jahr? Seminar um halb elf und um halb vier, Saal Es Vedrà. Der Eintritt ist frei. Noch.' }), wahl: [
        { text: 'Bronze unterschreiben (500 Sats)', dauert: 10, wenn: OHNE, kostet: { sats: 500 }, zeige: 'immer', sperre: 'Unterschrieben hast du schon.', pleite: 'Dafür reichen die Sats nicht. Ratenzahlung gibt es erst ab Silber.',
          sagt: 'Glückwunsch! Woche 47, Zimmer mit Blick auf den Lieferhof. Das Namensschild gehört dazu.', wirkung: { flag: { 'strand-stufe': 1 }, gib: { 'strand-wohnrecht': 1, 'strand-namensschild': 1 }, sammle: { [URK]: 'strand-u-bronze' }, merkeBei: { [MOSHE]: { stufe: 1 } }, tagebuch: 'Ferienwohnrecht unterschrieben: Woche 47, Blick auf den Lieferhof.' } },
        { text: 'Auf Silber erhöhen (1.500 Sats)', dauert: 5, wenn: STUFE(1), kostet: { sats: 1500 }, pleite: 'Silber kostet 1.500 Sats.', sagt: 'Silber! Jetzt mit Partner-Handtuch. Der Lieferhof bleibt, aber Sie sehen ihn mit anderen Augen.',
          wirkung: { flag: { 'strand-stufe': 2 }, gib: { handtuch: 1 }, sammle: { [URK]: 'strand-u-silber' }, merkeBei: { [MOSHE]: { stufe: 2 } }, tagebuch: 'Auf Silber erhöht. Es gab ein Handtuch.' } },
        { text: 'Auf Gold erhöhen (4.000 Sats)', dauert: 5, wenn: STUFE(2), kostet: { sats: 4000 }, pleite: 'Gold kostet 4.000 Sats.', sagt: 'Gold. Dazu gehört das goldene Partnerbändchen. Tragen Sie es sichtbar, es ist Werbung.',
          wirkung: [{ wirkung: { flag: { 'strand-stufe': 3 }, sammle: { [URK]: 'strand-u-gold' }, merkeBei: { [MOSHE]: { stufe: 3 } }, tagebuch: 'Auf Gold erhöht. Das Bändchen ist echt, der Rest wird sich zeigen.' } }, { wenn: { nicht: { band: 'gold' } }, wirkung: { band: 'gold', flag: 'strand-band-geliehen' } }] },
        { text: 'Nur ein Namensschild, bitte.', wenn: { nicht: { hat: 'strand-namensschild' } }, sagt: 'Gern. Als Interessent. Das verpflichtet zu nichts außer zu Anrufen.', wirkung: { gib: { 'strand-namensschild': 1 }, flag: 'strand-interessent', merkeBei: { [MOSHE]: { interessent: 1 } } } },
        { text: 'Das Kleingedruckte lesen', dauert: 5, sagt: 'Verwaltungsgebühr täglich, abgebucht um 05:29: Bronze 50, Silber 100, Gold 200 Sats. Kündigung nur sonntags, persönlich, in dreifacher Ausfertigung. Oder sofort gegen 300 Sats Bearbeitung.' },
        { text: 'Sofort kündigen (300 Sats)', wenn: PARTNER, kostet: { sats: 300 }, pleite: 'Nicht einmal die Kündigung kannst du dir leisten.', sagt: 'Bearbeitet. Schade. Sie hatten Potenzial bis mindestens Platin.', wirkung: kuendigen },
        { text: 'Kein Interesse.', sagt: 'Kein Interesse ist auch ein Interesse. Ich notiere das.' }] }] },
  { id: 'strand-saaldiener', name: 'Saaldiener', look: { hemd: '#B03B2B', hose: '#28282F', kurz: false, hand: 'schluessel' }, zeigName: true, tags: ['personal', 'strand-saaldiener'],
    tag: [{ von: '05:30', weg: true }, { von: '08:00', runde: ['kongress.foyer', 'kongress.sa-conillera', 'kongress.foyer', 'kongress.tagomago', 'kongress.foyer', 'kongress.s-espalmador'], takt: 5, tut: 'dreht seine Runde' }, { von: '20:00', weg: true }],
    rede: [{ sagt: 'Ich drehe meine Runde. Sa Conillera, Tagomago, S’Espalmador, dazwischen das Foyer. Immer in der Reihenfolge. Seit elf Jahren.', wahl: [
      { text: 'Trinkgeld (200 Sats)', kostet: { sats: 200 }, pleite: 'So viel hast du nicht.', sagt: 'Heute sehe ich schlecht. Bis morgen früh.', wirkung: { einmal: 'strand-diener-ruhe', ruf: { personal: 1 } } },
      { text: 'Pendeln', wenn: { hat: 'strand-pendel' }, sagt: 'Du siehst keinen Gast. Du siehst einen Stuhl. Er nickt und geht um dich herum.', wirkung: { einmal: 'strand-diener-ruhe' } },
      { text: 'Was ist in den Sälen?', sagt: 'Sa Conillera: die Frühreservierer, werktags. Tagomago: am Wochenende die Hochzeit. S’Espalmador: nachmittags die Engländer mit ihren Pfeilen. Formentera: nichts. Dafür bin ich dankbar.' },
      { text: 'Schönen Tag.' }] }] },
  { id: 'strand-tagung', name: 'Frühreservierer', n: 4, look: { hemd: '#9fd0ea', kurz: false, hand: 'klemmbrett', brille: true }, tags: ['strand-tagung'],
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'kongress.sa-conillera', platz: 'sitz', wenn: { tag: ['mo', 'di', 'mi', 'do', 'fr'] }, tut: 'tagt' }, { von: '12:30', weg: true },
      { von: '14:00', ort: 'kongress.sa-conillera', platz: 'sitz', wenn: { tag: ['mo', 'di', 'mi', 'do', 'fr'] }, tut: 'tagt' }, { von: '17:00', weg: true }],
    plausch: [['Antrag vier: das Zweithandtuch.', 'Vertagt. Wie letztes Jahr.'], ['Wer hat um fünf Uhr vierzig die Liege zwölf belegt?', 'Das war ein Engländer. Wir prüfen Sanktionen.']],
    rede: [{ wenn: { gesammelt: { [URK]: ['strand-u-ehrenmitglied'] } }, sagt: 'Unser Ehrenmitglied! Setzen Sie sich. Der Platz ist seit sechs Uhr für Sie reserviert.', wahl: [{ text: 'Danke.', dauert: 5, wirkung: { erholung: 2 } }] },
      { sagt: ['Punkt eins der Tagesordnung: das Handtuch im Wandel der Zeit.', 'Sechs Uhr ist das neue Sieben. Wer das nicht versteht, liegt in Reihe drei.', 'Wir sind kein Verein. Wir sind eine Haltung.'], wahl: [
        { text: 'Mitdiskutieren', chance: { kunst: 'ausdauer', basis: 0.3, hat: { handtuch: 0.25 }, zustand: { 'strand-motiviert': 0.15, betrunken: -0.2 } },
          gut: { sagt: 'Dein Antrag „Ein Handtuch für das Handtuch“ wird einstimmig angenommen. Du bist Ehrenmitglied. Es gibt 500 Sats aus der Vereinskasse.', wirkung: { dauert: 20, sammle: { [URK]: 'strand-u-ehrenmitglied' }, sats: 500, laune: 8, tagebuch: 'Ehrenmitglied im Verband der Frühreservierer.' } },
          schlecht: { sagt: 'Zur Geschäftsordnung: Gäste haben kein Rederecht.', wirkung: { laune: -2 } } },
        { text: 'Leise wieder gehen' }] }] },
  { id: 'strand-hochzeitsgast', name: 'Hochzeitsgast', n: 6, look: { hemd: '#FFFFFF', hose: '#28282F', kurz: false, hand: 'glas' }, tags: ['strand-hochzeit'],
    tag: [{ von: '05:30', weg: true }, { von: '11:00', weg: true, wenn: { ereignis: 'weltlauf-hochzeit' } }, { von: '11:00', ort: 'kongress.tagomago', wenn: { tag: ['sa', 'so'] }, tut: 'feiert' }, { von: '19:30', weg: true }],
    plausch: [['Wie lange hält das?', 'Länger als das Buffet.'], ['Von welcher Seite sind Sie?', 'Von der mit dem Sekt.']],
    rede: [{ sagt: ['Sind Sie von der Seite des Bräutigams? Oder von der Bank?', 'Die Trauung ist am Strand. Hier ist der Sekt. Ich habe mich entschieden.', 'Tante Gerda hat schon zweimal den Strauß gefangen. Geworfen wurde noch nicht.'], wahl: [
      { text: 'Anstoßen', dauert: 10, wenn: { einmal: 'strand-anstossen' }, zeige: 'immer', sperre: 'Du hast heute schon angestoßen. Mit allen.', sagt: 'Auf das Brautpaar! Wie hießen die noch?', wirkung: { pegel: 12, laune: 5, einmal: 'strand-anstossen' } },
      { text: 'Muschelkette schenken', dauert: 5, kostet: { 'strand-muschelkette': 1 }, zeige: 'immer', pleite: 'Du hast kein Geschenk. Im Kinderclub bastelt man Muschelketten.', sagt: 'Das Brautpaar ist gerührt. Du musst mit aufs Foto: ganz außen, aber drauf.', wirkung: { sammle: { [URK]: 'strand-u-hochzeitsfoto' }, laune: 10, ruf: { personal: 2 }, tagebuch: 'Auf einem fremden Hochzeitsfoto gelandet.' } },
      { text: 'Glückwunsch.' }] }] },
  { id: 'strand-dart', name: 'Engländer', n: 5, tags: ['englaender'], look: { hemd: '#FFFFFF', rot: 0.7, hand: 'krug' },
    tag: [{ von: '05:30', weg: true }, { von: '14:00', ort: 'kongress.s-espalmador', tut: 'wirft Pfeile' }, { von: '18:00', weg: true }],
    plausch: [['Hundertachtzig!', 'Das war die Wand, mate.']],
    rede: [{ sagt: ['Jahreshauptversammlung. Bier ist Tagesordnungspunkt eins bis neun.', 'Das ist kein Urlaub. Das ist ein Trainingslager.', 'Die Scheibe hängt schief. Das Hotel auch.'], wahl: [
      { text: 'Dosenbier ausgeben', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Cheers! Du bist jetzt förderndes Mitglied.', wirkung: { ruf: { englaender: 2 }, merke: { bier: '+1' }, einmal: 'strand-dart-gast' } },
      { text: 'Ein Ferienwohnrecht anbieten', dauert: 10, wenn: PARTNER, chance: { basis: 0.15, ruf: { englaender: 0.03 }, hat: { dosenbier: 0.15 }, zustand: { 'strand-motiviert': 0.2 } },
        gut: { sagt: 'Er unterschreibt auf einem Bierdeckel. Kevin nimmt auch Bierdeckel. 600 Sats Provision.', wirkung: { sats: 600, ruf: { englaender: -2 }, zaehle: 'strand-geworben', merkeBei: { [MOSHE]: { geworben: '+1' } }, tagebuch: 'Einem Engländer ein Ferienwohnrecht verkauft. Provision kassiert.' } },
        schlecht: { sagt: 'Zwei Wochen im Jahr? Wir sind schon elf Wochen hier, mate.', wirkung: { ruf: { englaender: -1 } } } },
      { text: 'Gut Pfeil.' }] }] },
];

// Was Moshe durchs Saalmikrofon sagt (das Gedächtnis landet bei familie-moshe, damit es auch in der Lobby wirkt)
const pult = [
  { wenn: { zustand: 'strand-rampenlicht' }, sagt: 'Da ist er, unser Freiwilliger! Sag es. Laut. Für alle: Ich bin ein Gewinner.', wahl: [
    { text: '„Ich bin ein Gewinner!“', sagt: 'Der Saal jubelt. Du auch, kurz. Dann fällt dir auf, dass du nichts gewonnen hast.', wirkung: { ende: 'strand-rampenlicht', zustand: { 'strand-motiviert': 120 }, laune: 8, merkeBei: { [MOSHE]: { buehne: '+1' } }, effekt: { ...PODIUM, art: 'jubelt', r: 12 } } },
    { text: '„Ich bin Bronze und bleibe Bronze.“', chance: { basis: 0.5, zustand: { betrunken: 0.2 } },
      gut: { sagt: 'Gelächter. Echtes. Moshe lacht mit, eine halbe Sekunde zu spät.', wirkung: { ende: 'strand-rampenlicht', laune: 10, merkeBei: { [MOSHE]: { kritisch: '+1' } } } },
      schlecht: { sagt: 'Humor ist Stufe zwei, sagt Moshe. Kostet extra. Kevin steht schon neben dir.', wirkung: { ende: 'strand-rampenlicht', laune: -3, komm: ['strand-assistent'] } } },
    { text: 'Flüstern', sagt: 'Lauter, sagt Moshe. Der Erfolg ist schwerhörig. Du darfst dich wieder setzen.', wirkung: { ende: 'strand-rampenlicht', laune: -2 } }] },
  { id: 'fragen', nur: true, sagt: 'Eine Frage! Fragen sind Kaufsignale. Bitte.', wahl: [
    { text: 'Was kostet das?', sagt: 'Die Frage ist nicht, was es kostet. Die Frage ist, was es dich kostet, es nicht zu tun. Nächste Frage.', wirkung: { laune: 2, zaehle: 'strand-frage' } },
    { text: 'Ist das ein Schneeballsystem?', sagt: 'Schneeball ist Winter. Wir sind auf Ibiza. Das hier ist ein Sandburgsystem: Oben sitzt einer, unten rieselt es.', wirkung: { laune: 5, zaehle: 'strand-frage' } },
    { text: 'Kann ich das Wohnrecht zurückgeben?', sagt: 'Zurückgeben kann man Pfandflaschen. Ein Wohnrecht gibt man weiter. An Freunde. Gegen Provision.', wirkung: { zaehle: 'strand-frage' } },
    { text: 'Christian fragen lassen', wenn: { team: 'christian' }, sagt: 'Christian fragt nach der Rendite. Siebzig Prozent, sagt Moshe. Christian nickt. Zum ersten Mal sind sich zwei im Saal einig.', wirkung: { laune: 6, zaehle: 'strand-frage' } },
    { text: 'Wo stehen die Wohnungen eigentlich?', chance: { basis: 0.3, hat: { 'strand-flipchartblatt': 0.4 }, zustand: { 'strand-motiviert': -0.2, betrunken: 0.1 } },
      gut: { sagt: 'Stille. Moshe blättert. „Die Wohnungen sind in Planung. Wie alles Große.“ Im Saal stehen vier Leute auf.', wirkung: { laune: 10, zaehle: ['strand-frage', 'strand-kritisch'], merkeBei: { [MOSHE]: { kritisch: '+1' } }, tagebuch: 'Im Seminar die falsche Frage gestellt. Also die richtige.' } },
      schlecht: { sagt: 'Sehr gute Frage! Wer so fragt, ist reif für Silber. Kevin!', wirkung: { laune: -2, komm: ['strand-assistent'] } } }] },
  { sagt: jeTag(Object.fromEntries(Object.entries(THEMA).map(([wt, t]) => [wt, t[1]]))), wahl: [
    { text: 'Hinsetzen und zuhören', tun: { aktivitaet: 'strand-zuhoeren' } },
    { text: 'Eine Frage stellen', sagt: 'Du hebst die Hand.', weiter: 'fragen' },
    { text: 'Stören', chance: { basis: 0.35, zustand: { betrunken: 0.25, 'strand-motiviert': -0.2 }, hat: { 'strand-flipchartblatt': 0.3 } },
      gut: { sagt: '„Und wer wohnt in Woche 53?“ Die Hälfte des Saals schaut auf die Uhr. Drei gehen. Moshe redet schneller.', wirkung: { laune: 10, ruf: { personal: -1 }, zaehle: 'strand-gestoert', merkeBei: { [MOSHE]: { stoerer: '+1' } }, effekt: { ...PODIUM, art: 'ruft', text: 'Ruhe bitte!' }, tagebuch: 'Moshes Seminar gestört. Mit Erfolg, also ohne.' } },
      schlecht: { sagt: 'Zwei Saaldiener, vier Hände, eine Tür.', wirkung: { ...raus, zaehle: 'strand-gestoert', merkeBei: { [MOSHE]: { stoerer: '+1' } } } } },
    { text: 'Unterschreiben', sagt: 'Das macht Kevin im Foyer. Ich mache nur die Träume.' },
    { text: 'Wieder gehen' }] }];
// Im Seminar sitzen: Zu jeder Nummer des Vormittags kommt eine Szene (Aktivität strand-zuhoeren). Was man hier tut, weiß Moshe in der Lobby noch
const M = m => ({ merkeBei: { [MOSHE]: m } }), SAALJUBEL = { effekt: { ...PODIUM, art: 'jubelt', r: 12 } }, HOCH = { auftritt: PODIUM };
const w = (...l) => l.map(x => (typeof x === 'function' ? x : { wirkung: x }));
const SZENEN = [
  { nummer: 'strand-seminar-applaus', name: 'Moshe', gesicht: 'moshe', rede: [{ sagt: '„Alle aufstehen! Sagen Sie Ihrem Nachbarn: Ich bin ein Gewinner!“ Achtundzwanzig Leute stehen auf. Der Nachbar links schaut euch erwartungsvoll an.', wahl: [
    { text: '„Ich bin ein Gewinner.“', sagt: '„Ich auch“, sagt er und weint. Er heißt Uwe. Uwe ist seit Dienstag hier.', wirkung: w({ laune: 5, zaehle: 'strand-mitgemacht' }, SAALJUBEL) },
    { text: '„Du schuldest mir noch zwanzig Euro.“', chance: { basis: 0.35, zustand: { 'strand-motiviert': 0.2 } }, gut: { sagt: 'Uwe zahlt. Er denkt, es gehört dazu.', wirkung: { sats: 300, laune: 8 } }, schlecht: { sagt: '„Erfolg schuldet niemandem etwas“, sagt Uwe. Er macht das schon länger.', wirkung: { laune: 2 } } },
    { text: 'Sitzen bleiben', sagt: 'Ihr seid der Einzige, der sitzt. Moshe schaut euch an wie einen Kontostand.', wirkung: w({ erholung: 3 }, M({ kritisch: '+1' })) },
    { text: 'Christian sagt es zu Moshe', wenn: { team: 'christian' }, sagt: '„Plus 70 Prozent. DAS ist ein Gewinner.“ Moshe schreibt „70 %“ ans Flipchart und unterstreicht es. Es steht jetzt auch in den Unterlagen.', wirkung: w({ laune: 9, sats: 170, ruf: { familie: 1 } }, SAALJUBEL) }] }] },
  { nummer: 'strand-seminar-formular', name: 'Kevin', bild: BILD('assistent'), rede: [{ sagt: 'Ein Klemmbrett geht durch die Reihen. Oben steht „Anwesenheit“. Weiter unten steht etwas anderes, in sehr kleiner Schrift. Es ist bei euch angekommen.', wahl: [
    { text: 'Mit „Dave, Zimmer 2107“ unterschreiben', sagt: 'Dave bekommt morgen Post. Und übermorgen. Und bis an sein Lebensende im November.', wirkung: w({ laune: 9, merkeBei: { 'gaeste-englaender': { post: '+1' } }, tagebuch: 'Dave ist jetzt Ferienwohnrecht-Interessent. Er weiß es noch nicht.' }) },
    { text: 'Das Kleingedruckte vorlesen, laut', chance: { basis: 0.5, traegt: { 'zimmer-designerbrille': 0.1 }, hat: { 'familie-lesebrille': 0.3 }, zustand: { betrunken: -0.2 } }, gut: { sagt: '„… sowie die Niere.“ Nein, „die Miete“. Zu spät. Vier Leute sind schon weg.', wirkung: w({ laune: 11, zaehle: 'strand-kritisch' }, M({ kritisch: '+1' })) }, schlecht: { sagt: 'Es ist zu klein. Ihr lest: „Milben, Wiener, Haftpflicht.“ Klingt fair.', wirkung: { laune: 3 } } },
    { text: 'Ein Papierflugzeug daraus falten', chance: 0.6, gut: { sagt: 'Es fliegt. Es fliegt sehr schön. Es landet auf Moshes Pult, Spitze voran, genau auf „Gold“.', wirkung: w({ laune: 10 }, M({ stoerer: '+1' }), SAALJUBEL) }, schlecht: { sagt: 'Es landet bei Kevin. Kevin faltet es auf. „Unterschrift fehlt.“', wirkung: { laune: -1 } } },
    { text: 'Einfach weitergeben', wirkung: { erholung: 2 } }] }] },
  { nummer: 'strand-seminar-freiwillig', name: 'Moshe', gesicht: 'moshe', rede: [{ sagt: 'Moshe zeigt auf euch. „Sie da! Kommen Sie hoch!“ Zwei Zuhörer schieben von hinten. Uwe schiebt am meisten.', wahl: [
    { text: 'Hochgehen', sagt: 'Von oben sieht man, dass alle dasselbe mitgeschrieben haben: „Erfolg“.', wirkung: w(HOCH, { zustand: { 'strand-rampenlicht': 15 }, zaehle: 'strand-gezerrt', tagebuch: 'In Moshes Seminar auf die Bühne gezerrt worden.' }, SAALJUBEL), weiter: 'oben' },
    { text: 'Viktor vorschicken', wenn: { team: 'viktor' }, sagt: '„Was hindert Sie am Erfolg?“ „Nichts. Ich habe ihn abgelehnt.“ Moshe hat dafür keine Folie. Er blättert. Er blättert lange.', wirkung: w({ auftritt: { ...PODIUM, wer: 'viktor' } }, { laune: 13, ruf: { familie: 1 } }, M({ kritisch: '+1', buehne: '+1' }), foto('seminar'), SAALJUBEL) },
    { text: 'Uwe hochschieben', sagt: 'Uwe hat darauf gewartet. Uwe hat eine Rede vorbereitet. Uwe hat Karteikarten.', wirkung: { laune: 7 } }] },
    { id: 'oben', nur: true, sagt: '„Sagen Sie es. Laut. Für alle: Ich bin ein Gewinner!“ Das Mikro ist an. Kevin hält einen Stift bereit. Nur so.', wahl: [
      { text: '„Ich bin ein Gewinner!“', sagt: 'Der Saal jubelt. Ihr auch, kurz. Dann fällt euch auf, dass ihr nichts gewonnen habt.', wirkung: w({ laune: 8, zaehle: 'strand-mitgemacht' }, M({ buehne: '+1' }), foto('seminar'), SAALJUBEL) },
      { text: '„Ich bin Bronze und bleibe Bronze.“', chance: { basis: 0.5, zustand: { betrunken: 0.2 } }, gut: { sagt: 'Gelächter. Echtes. Moshe lacht mit, eine halbe Sekunde zu spät.', wirkung: w({ laune: 10 }, M({ kritisch: '+1' }), foto('seminar')) }, schlecht: { sagt: 'Humor ist Stufe zwei, sagt Moshe. Kostet extra.', wirkung: { laune: -3 } } },
      { text: 'Das Mikro behalten und Handtücher verkaufen', kostet: { handtuch: 1 }, zeige: 'immer', pleite: 'Ihr habt kein Handtuch dabei.', chance: { basis: 0.45, zustand: { 'strand-motiviert': 0.2 }, traegt: { schick: 0.15 } }, gut: { sagt: '„Wer heute kauft, liegt morgen vorn!“ Sechs Hände gehen hoch. Moshe macht sich Notizen. Zum ersten Mal er.', wirkung: w({ sats: 600, laune: 13 }, M({ konkurrenz: '+1' }), foto('seminar'), SAALJUBEL) }, schlecht: { sagt: 'Einer fragt nach der Rendite. Ihr habt keine Folie dafür.', wirkung: w({ laune: -2, gib: { handtuch: 1 } }) } }] }] },
  { nummer: 'strand-seminar-heute', name: 'Moshe', gesicht: 'moshe', rede: [{ sagt: '„Und das alles nur HEUTE! Nur für die nächsten zehn Minuten! Die Türen gehen jetzt …“ Kevin steht an der Tür. Kevin ist die Tür.', wahl: [
    { text: 'Zehn Minuten einfach sitzen bleiben', sagt: 'Um Minute elf senkt sich der Preis. Um Minute zwölf gibt es einen Kugelschreiber dazu. Um Minute dreizehn schwitzt er.', wirkung: w({ laune: 9, einmal: 'strand-ausgesessen' }, M({ kritisch: '+1' })) },
    { text: 'Uwe aufhalten', chance: { basis: 0.4, zustand: { 'strand-motiviert': -0.1 }, hat: { 'strand-flipchartblatt': 0.3 } }, gut: { sagt: '„Uwe. Woche 47.“ Uwe schaut auf seinen Vertrag. Auf seinen anderen Vertrag. Uwe geht jetzt schwimmen.', wirkung: w({ laune: 11, zaehle: 'strand-befreit', ruf: { personal: 1 } }, M({ abgeworben: '+1' }), { tagebuch: 'Uwe vor dem vierten Ferienwohnrecht bewahrt.' }) }, schlecht: { sagt: 'Uwe ist jetzt Platin. Er sieht glücklich aus. Es ist nicht die Aufgabe von Leuten im Urlaub, das zu ändern.', wirkung: { laune: -1 } } },
    { text: 'Zum Buffet, bevor die anderen kommen', sagt: 'Kevin lässt euch durch, wer Hunger hat, ist gleich wieder da. Ihr habt vier Minuten Vorsprung auf achtundzwanzig Teller.', wirkung: { satt: 18, laune: 4, zaehle: 'strand-buffet' } }] }] },
];
const buffet = (id, was, name, wirkung, sagt, zeichen = 'teller') => ({ id: `strand-buffet-${id}`, ort: 'kongress.foyer', platz: 'buffet', was, jede: true, name, zeichen, klein: true, wenn: { tag: WERKTAGS, zeit: ['09:30', '18:00'] },
  tun: { wirkung: { dauert: 5, ...wirkung, zaehle: 'strand-buffet' }, sagt } });

const punkte = [
  { id: 'strand-pult', ...PODIUM, name: 'Moshe', gesicht: 'moshe', zeichen: 'musik', wenn: SEMINAR, rede: pult },
  { id: 'strand-leinwand', ort: SAAL, platz: 'bildschirm', name: 'Leinwand', schirm: [
    { wenn: { ...SEMINAR, tag: ['mo', 'do'] }, zeigt: 'kurs', text: 'Eine Kurve. Sie geht nach oben. Eine Achsenbeschriftung gibt es nicht.' },
    { wenn: SEMINAR, zeigt: 'text', farbe: '#B03B2B', text: jeTag(Object.fromEntries(Object.entries(THEMA).map(([wt, t]) => [wt, `Folie 3 von 94: „${t[0]}“. Darunter eine Telefonnummer.`]))) },
    { zeigt: 'aus', text: 'Die Leinwand ist aus. Am Rand klebt ein Zettel: „Sonntags ruht der Erfolg.“' }] },
  { id: 'strand-stufenmodell', ort: SAAL, platz: 'geraet', was: 'flipchart', name: 'Flipchart', zeichen: 'karte', klein: true, rede: [
    { wenn: { ...PARTNER, einmal: 'strand-gemogelt' }, sagt: 'Die Pyramide. Dein Name steht in der untersten Reihe, mit Kugelschreiber. Der Stift liegt noch da.', wahl: [
      { text: 'Namen eine Reihe höher schreiben', chance: { basis: 0.5, zustand: { betrunken: -0.2 } },
        gut: { sagt: 'Niemand merkt es. Auf dem Papier bist du jetzt eine Stufe weiter. Fühlt sich genauso an.', wirkung: { einmal: 'strand-gemogelt', laune: 6, merkeBei: { [MOSHE]: { gemogelt: '+1' } } } },
        schlecht: { sagt: 'Kevin hat es gesehen. Er notiert: „eigeninitiativ, aber unbezahlt“.', wirkung: { einmal: 'strand-gemogelt', ruf: { personal: -1 } } } },
      { text: 'Lassen' }] },
    { sagt: 'Eine Pyramide. Unten steht „Du“. Oben steht „Auch du (später)“. Dazwischen stehen Preise.' }] },
  { id: 'strand-aufsteller', ort: 'kongress.foyer', platz: 'tisch', i: 0, name: 'Wochenplan', zeichen: 'karte', rede: [{
    sagt: k => { const t = THEMA[WERKTAGS[k.l.wt]]; return `Kongresszentrum, heute: ${t ? `Saal Es Vedrà, 10:30 und 15:30: „${t[0]}“.` : 'kein Seminar (Sonntag).'} Sa Conillera: Verband der Frühreservierer (Mo bis Fr). Tagomago: Hochzeitsgesellschaft (Sa, So). S’Espalmador: Dartverband, ab 14 Uhr. Formentera: frei.`; },
    wahl: [{ text: 'Die ganze Woche lesen', sagt: Object.entries(THEMA).map(([wt, t]) => `${wt[0].toUpperCase()}${wt[1]}: ${t[0]}`).join(' · ') + ' · So: Der Erfolg ruht.' }, { text: 'Weiter' }] }] },
  buffet('kaffee', 'coffee', 'Seminarkaffee', { kater: -14, erholung: 3, dauert: 10 }, 'Seminarkaffee. Dünn, heiß, gratis. Zwei von drei stimmen.', 'glas'),
  buffet('saft', 'juice', 'Saft', { satt: 5, laune: 1, pegel: -3 }, 'Orangensaft aus dem Spender. Er war einmal in der Nähe einer Orange.', 'glas'),
  buffet('obst', 'fruit', 'Obst', { satt: 9, laune: 1 }, 'Eine Banane mit Namensschild-Aufkleber.'),
  { id: 'strand-buffet-kuchen', ort: 'kongress.foyer', platz: 'buffet', was: 'cake', name: 'Kuchen', zeichen: 'teller', klein: true, wenn: { tag: WERKTAGS, zeit: ['09:30', '18:00'] }, rede: [{ sagt: 'Blechkuchen für Teilnehmer. Sehr viel Blechkuchen.', wahl: [
    { text: 'Ein Stück essen', dauert: 10, sagt: 'Trocken. Der Kaffee hat einen Zweck.', wirkung: { satt: 18, laune: 2, zaehle: 'strand-buffet' } },
    { text: 'Drei Stück einstecken', sagt: 'In die Serviette, in die Tasche, unauffällig wie ein Reisebus.', wirkung: { gib: { 'strand-kuchen': 3 }, zaehle: ['strand-buffet', 'strand-buffet'] } },
    { text: 'Brötchen aus dem Korb daneben', sagt: 'Die liegen hier einfach so. Hildegard würde weinen vor Glück.', wirkung: { gib: { 'liegen-broetchen': 2 }, zaehle: 'strand-buffet' } },
    { text: 'Nichts' }] }] },
  // Sa Conillera, Tagomago, S’Espalmador, Formentera
  { id: 'strand-tagungsmappe', ort: 'kongress.sa-conillera', platz: 'tisch', i: 0, name: 'Tagungsmappe', zeichen: 'karte', klein: true, rede: [
    { wenn: { nie: 'strand-mappe' }, sagt: 'Die Tagungsmappe der Frühreservierer: ein Liegeplan des Pools mit Uhrzeiten, wann welche Reihe „fällt“. Und ein Werbegeschenk.', wahl: [
      { text: 'Werbegeschenk einstecken', sagt: 'Ein Handtuch mit Aufdruck: „Belegt seit 05:45“.', wirkung: { gib: { handtuch: 1 }, nie: 'strand-mappe', tagebuch: 'Den Frühreservierern ein Handtuch abgenommen.' } }, { text: 'Liegen lassen' }] },
    { sagt: 'Die Mappe ist leer bis auf die Tagesordnung. Punkt neun: Verschiedenes (Handtücher).' }] },
  { id: 'strand-torte', ort: 'kongress.tagomago', platz: 'tisch', i: 0, name: 'Hochzeitstorte', zeichen: 'teller', wenn: { tag: ['sa', 'so', 'mo'] }, rede: [
    { wenn: { nicht: { einmal: 'strand-torte' } }, sagt: 'Dein Stück fehlt schon. Man sieht es. Alle sehen es.' },
    { wenn: { tag: 'mo' }, sagt: 'Die Torte von gestern. Das Marzipan-Brautpaar liegt auf der Seite.', wahl: [{ text: 'Reste essen', dauert: 10, sagt: 'Süß, weich, leicht durchgezogen.', wirkung: { satt: 16, einmal: 'strand-torte', zufall: [{ p: 0.4, wirkung: { zustand: { 'strand-magen': 60 } } }] } }, { text: 'Lieber nicht' }] },
    { sagt: 'Vier Stockwerke Torte. Oben ein Brautpaar aus Marzipan, unten ein Kind mit einem Löffel.', wahl: [{ text: 'Ein Stück nehmen', dauert: 10, sagt: 'Buttercreme. Du lächelst wie ein Verwandter.', wirkung: { satt: 22, laune: 6, einmal: 'strand-torte' } }, { text: 'Nur schauen' }] }] },
  { id: 'strand-dartscheibe', karte: 'kongress', at: [29, 4], name: 'Dartscheibe', zeichen: 'stern', wenn: { zeit: ['14:00', '18:00'] }, rede: [{ sagt: 'Die Scheibe hängt am Flipchart-Ständer. Drei Pfeile, ein Einsatz von 100 Sats.', wahl: [
    { text: 'Mitwerfen (100 Sats)', dauert: 10, kostet: { sats: 100 }, pleite: 'Ohne Einsatz kein Pfeil.', chance: { basis: 0.3, zustand: { angeheitert: 0.2, betrunken: -0.1, voll: -0.3, 'strand-motiviert': 0.1 }, ruf: { englaender: 0.01 } },
      gut: { sagt: 'Hundertachtzig! Die Engländer singen. Du verstehst kein Wort und alles.', wirkung: { sats: 300, laune: 12, ruf: { englaender: 3 }, sammle: { [URK]: 'strand-u-dart' }, effekt: { art: 'jubelt', r: 6 } } },
      schlecht: { sagt: 'Ein Pfeil steckt in der Wand, einer im Teppich, einer ist weg.', wirkung: { laune: -2, ruf: { englaender: 1 } } } },
    { text: 'Nur zuschauen' }] }] },
  { id: 'strand-flipchart', ort: 'kongress.formentera', platz: 'geraet', was: 'flipchart', name: 'Flipchart', zeichen: 'karte', rede: [
    { wenn: { nie: 'strand-blatt' }, sagt: 'Im leeren Saal steht noch das Flipchart vom letzten Seminar. Eine Pyramide. In jeder Etage steht ein Betrag, unten steht „Bekannte fragen“.', wahl: [
      { text: 'Blatt abreißen und einstecken', sagt: 'Ratsch. Das Beweisstück ist gesichert.', wirkung: { gib: { 'strand-flipchartblatt': 1 }, nie: 'strand-blatt', merkeBei: { [MOSHE]: { flipchart: 1 } }, tagebuch: 'Im Saal Formentera ein Flipchartblatt mitgenommen. Die Pyramide ist vollständig.' } },
      { text: 'Hängen lassen' }] },
    { sagt: 'Das Flipchart ist leer. Jemand hat das letzte Blatt abgerissen. Du.' }] },
  { id: 'strand-leinwand-formentera', ort: 'kongress.formentera', platz: 'bildschirm', name: 'Leinwand', schirm: [{ zeigt: 'rauschen', text: 'Kein Signal. Der Beamer läuft seit Dienstag.' }] },
  { id: 'strand-saalschlaf', ort: 'kongress.formentera', platz: 'tisch', i: 4, name: 'Runder Tisch', zeichen: 'bett', rede: [{ sagt: 'Ein leerer Saal, neun runde Tische, Klimaanlage. Der Saaldiener kommt hier nie vorbei.', wahl: [{ text: 'Ein Nickerchen am Tisch', tun: { aktivitaet: 'strand-saalschlaf' } }, { text: 'Weiter' }] }] },
  { id: 'strand-fundschild', karte: 'kongress', at: [[34, 7], [38, 10], [41, 6], [35, 12]], wechselt: true, name: 'Etwas unter dem Tisch', zeichen: 'lupe', klein: true, wenn: { nicht: { hat: 'strand-namensschild' }, zufall: [0.6, 'strand-fundschild', 'fund'] },
    tun: { wirkung: { gib: { 'strand-namensschild': 1 }, tagebuch: 'Ein fremdes Namensschild gefunden. Ab jetzt Dr. Liegnitz.' }, sagt: 'Ein liegen gebliebenes Namensschild: „Dr. H. Liegnitz, Frühreservierer“. Passt zu jedem Gesicht.' } },
];

export default {
  figuren, punkte,
  orte: {
    kongress: { offen: [['08:00', '20:00']], zu: 'Das Kongresszentrum hat von acht bis acht auf. Erfolg hat Öffnungszeiten.', klang: [{ rauschen: { laut: 0.15, tief: 900 } }] },
    [SAAL]: { klang: [{ wenn: SEMINAR, musik: { bpm: 96, noten: [60, 64, 67, 72, 0, 67, 72, 76], form: 'sawtooth', laut: 0.2 }, rauschen: { laut: 0.3, tief: 1500 } }] },
    'kongress.s-espalmador': { klang: [{ wenn: { zeit: ['14:00', '18:00'] }, rauschen: { laut: 0.5, tief: 1300 } }] },
  },
  zustaende: {
    'strand-motiviert': { name: 'Motiviert', art: 'gut', wirkt: { laune: 4 }, tempo: 1.15, warte: 0.9, tagebuch: 'Aus dem Seminar gekommen. Motiviert, wozu auch immer.',
      sprueche: { alle: ['Ich bin ein Gewinner. Sagt der Mann.', 'Heute Bronze, morgen Diamant.'], christian: ['Der redet von Rendite wie ich. Nur ohne Zahlen.'], viktor: ['Motivation ist Argumentation ohne Logik.'] } },
  },
  nacht: [50, 100, 200].map((sats, i) => ({ wenn: STUFE(i + 1), wirkung: { sats: -sats, tagebuch: `Verwaltungsgebühr fürs Ferienwohnrecht: ${sats} Sats. Abgebucht um 05:29.` } })),
  sprueche: [
    { wenn: { ort: SAAL, ...SEMINAR }, wer: 'christian', sagt: 'Der Mann hat ein Stufenmodell. Ich hab plus 70 Prozent. Wir sollten reden.' },
    { wenn: { ort: SAAL, ...SEMINAR }, wer: 'viktor', sagt: 'Ungeschlagene Argumentationslogik sieht anders aus.' },
    { wenn: { ort: 'kongress.foyer' }, wer: 'hildegard', sagt: 'Kuchen am Vormittag. Hier weiß jemand, wie man Leute hält.' },
    { wenn: PARTNER, wer: 'ramona', sagt: 'Woche 47? Da hat doch nichts Sale.' },
  ],
  dinge: {
    'strand-wohnrecht': { name: 'Ferienwohnrecht', text: 'Urkunde über Woche 47. Zimmer mit Blick auf den Lieferhof, vorbehaltlich Fertigstellung.', stapel: 1, bild: BILD('urkunde'), benutzen: { bleibt: true, wirkung: { laune: -1, dauert: 3 }, sagt: 'Im Kleingedruckten steht ein Wort sehr oft: „unwiderruflich“.' } },
    'strand-namensschild': { name: 'Namensschild', text: 'Wer eins trägt, gehört dazu. Wozu, fragt keiner.', stapel: 1, bild: BILD('schild') },
    'strand-flipchartblatt': { name: 'Flipchartblatt', text: 'Eine Pyramide mit Beträgen. Unten steht „Bekannte fragen“.', stapel: 1, bild: BILD('blatt') },
    'strand-kuchen': { name: 'Blechkuchen', text: 'Vom Seminarbuffet, in Serviette.', stapel: 6, bild: BILD('kuchen'), benutzen: { wirkung: { satt: 14, laune: 1, dauert: 5 }, sagt: 'Trocken, aber deiner.' } },
  },
  sammlungen: {
    [HEFT]: { eintraege: Object.entries(THEMA).map(([wt, t]) => ({ id: `strand-p-seminar-${wt}`, name: `Seminar: ${t[0]}`, text: t[1], hinweis: `${{ mo: 'Montags', di: 'Dienstags', mi: 'Mittwochs', do: 'Donnerstags', fr: 'Freitags', sa: 'Samstags' }[wt]} im Saal Es Vedrà. Hinsetzen und zuhören.` })) },
    [URK]: { eintraege: [
      { id: 'strand-u-bronze', name: 'Bronze-Partner', text: 'Woche 47 gehört dir. Vorbehaltlich.', hinweis: 'Im Foyer des Kongresszentrums unterschreiben.' }, { id: 'strand-u-silber', name: 'Silber-Partner', text: 'Wie Bronze, nur teurer.', hinweis: 'Erhöhen.' },
      { id: 'strand-u-gold', name: 'Gold-Partner', text: 'Mit Bändchen.', hinweis: 'Noch einmal erhöhen.' }, { id: 'strand-u-aussteiger', name: 'Aussteiger', text: 'Dreifach ausgefüllt, zweifach gestempelt.', hinweis: 'Kündigen. Sonntags oder gegen Gebühr.' },
      { id: 'strand-u-ehrenmitglied', name: 'Ehrenmitglied der Frühreservierer', text: 'Ein Handtuch für das Handtuch.', hinweis: 'Im Saal Sa Conillera mitdiskutieren.', geheim: true },
      { id: 'strand-u-hochzeitsfoto', name: 'Auf dem Hochzeitsfoto', text: 'Ganz außen, aber drauf.', hinweis: 'Am Wochenende im Saal Tagomago. Mit Geschenk.', geheim: true },
      { id: 'strand-u-dart', name: 'Hundertachtzig', text: 'Drei Pfeile, drei Mal Triple 20.', hinweis: 'Nachmittags im Saal S’Espalmador.', geheim: true }] },
  },
  aktivitaeten: {
    'strand-zuhoeren': { form: 'dauer', bis: 'strand-seminar', tempo: 7, ab: 25, szenen: SZENEN, blick: PODIUM, name: 'Im Seminar sitzen', text: 'Zuhören, nicken, nichts unterschreiben.', ort: SAAL, platz: 'sitz', wenn: SEMINAR, sperre: 'Gerade ist kein Seminar.', wirkt: { erholung: -5, laune: 4 }, umzug: 'Alarm. Der Saal leert sich. Moshe nennt es eine Pause mit Mehrwert.', fertig: 'Applaus. Draußen steht Kevin mit dem Stift.',
      ende: [...jeTagWirkung(Object.fromEntries(Object.keys(THEMA).map(wt => [wt, { sammle: { [HEFT]: `strand-p-seminar-${wt}` } }]))),
        { wirkung: { zustand: { 'strand-motiviert': 120 }, merkeBei: { [MOSHE]: { gehoert: '+1' } }, zaehle: 'strand-seminar', tagebuch: 'Eine halbe Stunde Seminar. Das Buffet war besser.' } }] },
    'strand-saalschlaf': { form: 'dauer', name: 'Nickerchen im leeren Saal', text: 'Kopf auf den Tisch. Die Klimaanlage summt.', ort: 'kongress.formentera', platz: 'sitz', min: 60, sek: 8, wirkt: { erholung: 45, sonne: -10 },
      ende: { tagebuch: 'Im Saal Formentera geschlafen. Niemand hat es gemerkt, auch die Klimaanlage nicht.', effekt: { art: 'steigt', was: 'z', gruppe: true } } },
  },
  ereignisse: [
    { id: 'strand-seminar', dach: true, name: 'Moshes Seminar', tage: WERKTAGS, um: ['10:30', '15:30'], dauer: 90, text: 'Im Saal Es Vedrà beginnt Moshes Seminar. Der Eintritt ist frei. Noch.', darin: [
      { id: 'strand-seminar-applaus', name: 'Ich bin ein Gewinner', ab: 8, dauer: 10, wirkung: [{ wirkung: { effekt: [{ ...PODIUM, art: 'jubelt', r: 12 }, { ...PODIUM, art: 'ruft', text: 'Ich bin ein Gewinner!' }] } }, { wenn: { ort: SAAL }, wirkung: { laune: 2, ton: 'win' } }] },
      { id: 'strand-seminar-freiwillig', name: 'Freiwilliger gesucht', ab: 50, dauer: 10, wirkung: [{ wirkung: { effekt: [{ ...PODIUM, art: 'jubelt', r: 12 }, { ...PODIUM, art: 'ruft', text: 'Sie da! Kommen Sie hoch!' }] } }] },
      { id: 'strand-seminar-formular', name: 'Die Anwesenheitsliste', ab: 28, dauer: 10, wirkung: { effekt: { ...PODIUM, art: 'ruft', text: 'Bitte alle eintragen!' } } },
      { id: 'strand-seminar-heute', name: 'Nur heute', ab: 72, dauer: 10, wirkung: { effekt: [{ ...PODIUM, art: 'ruft', text: 'NUR HEUTE!' }, { ...PODIUM, art: 'steigt', was: 'stern', n: 8 }] } }] },
    ...Object.entries(THEMA).map(([wt, t]) => ({ id: `strand-thema-${wt}`, name: `Seminar: ${t[0]}`, tage: [wt], um: ['10:30', '15:30'], dauer: 90, text: `Heute im Seminar: „${t[0]}“.` })),
  ],
  wachen: [
    { id: 'strand-wache-tagung', tags: ['strand-saaldiener'], orte: ['kongress.sa-conillera'], wenn: { tag: ['mo', 'di', 'mi', 'do', 'fr'] }, ausser: { eins: [{ hat: 'strand-namensschild' }, RUHE] }, r: 5, frist: 1.5, ruft: 'Geschlossene Gesellschaft!',
      folge: { rede: [{ sagt: 'Verband der Frühreservierer, Jahrestagung. Ihr Namensschild?', wahl: [
        { text: 'Ich bin der Gastredner.', chance: { basis: 0.25, traegt: { schick: 0.25, 'strand-zylinder': 0.2 }, zustand: { betrunken: -0.2, 'strand-motiviert': 0.15 }, ruf: { personal: 0.02 } },
          gut: { sagt: 'Dann sind Sie spät dran. Bitte.', wirkung: { einmal: 'strand-diener-ruhe' } }, schlecht: { sagt: 'Der Gastredner ist seit sechs Uhr da. Wie alle hier.', wirkung: raus } },
        { text: 'Schon gut, ich gehe.', wirkung: { versetze: FOYER } }] }] } },
    { id: 'strand-wache-hochzeit', tags: ['strand-saaldiener'], orte: ['kongress.tagomago'], wenn: { tag: ['sa', 'so'] }, ausser: { eins: [{ traegt: { tag: 'schick' } }, { hat: 'strand-muschelkette' }, RUHE] }, r: 5, frist: 1.5, ruft: 'Sind Sie geladen?',
      folge: { rede: [{ sagt: 'Hochzeitsgesellschaft. Braut oder Bräutigam?', wahl: [
        { text: 'Braut.', chance: { basis: 0.5, zustand: { betrunken: -0.15, 'strand-geschminkt': -0.3 } }, gut: { sagt: 'Dann herzlichen Glückwunsch. Zur Verwandtschaft.', wirkung: { einmal: 'strand-diener-ruhe' } },
          schlecht: { sagt: 'Die Braut hat vierzig Gäste. Ich kenne alle vierzig, die reden seit Freitag.', wirkung: raus } },
        { text: 'Falsche Tür.', wirkung: { versetze: FOYER } }] }] } },
    { id: 'strand-wache-dart', tags: ['strand-saaldiener'], orte: ['kongress.s-espalmador'], wenn: { zeit: ['14:00', '18:00'] }, ausser: { eins: [{ ruf: { englaender: 5 } }, { nicht: { einmal: 'strand-dart-gast' } }, RUHE] }, r: 5, frist: 1.5, ruft: 'Vereinssitzung!',
      folge: { rede: [{ sagt: 'Jahreshauptversammlung des Dartverbands. Nur Mitglieder. Die Herren bestehen darauf.', wahl: [
        { text: 'Bier für die Runde (2 Dosenbier)', kostet: { dosenbier: 2 }, zeige: 'immer', pleite: 'Dafür brauchst du zwei Dosenbier.', sagt: 'Aus dem Saal ruft es: „Lass ihn rein!“', wirkung: { einmal: 'strand-dart-gast', ruf: { englaender: 3 } } },
        { text: 'Ich bin Schriftführer.', chance: { basis: 0.3, ruf: { englaender: 0.04 }, zustand: { angeheitert: 0.15 } }, gut: { sagt: 'Dann schreiben Sie mal.', wirkung: { einmal: 'strand-dart-gast' } }, schlecht: { sagt: 'Der Schriftführer liegt unter dem Tisch. Den habe ich eben gesehen.', wirkung: raus } },
        { text: 'Dann nicht.', wirkung: { versetze: FOYER } }] }] } },
    { id: 'strand-buffetwache', figur: 'strand-assistent', orte: ['kongress.foyer'], wenn: { heute: { 'strand-buffet': 4 }, einmal: 'strand-buffet-erwischt' }, ausser: { hat: 'strand-namensschild' }, r: 9, frist: 1.2, ruft: 'Das Buffet ist für Teilnehmer!',
      folge: { wirkung: { einmal: 'strand-buffet-erwischt' }, rede: [{ sagt: 'Vier Mal am Buffet, null Mal im Saal. Sind Sie Teilnehmer?', wahl: [
        { text: 'Ja. Mein Namensschild fehlt noch.', sagt: 'Kein Problem. Hier ist eins. Sie sind jetzt Interessent, ich rufe Sie an.', wirkung: { gib: { 'strand-namensschild': 1 }, flag: 'strand-interessent', merkeBei: { [MOSHE]: { interessent: 1 } } } },
        { text: 'Ich wollte nur Kaffee.', chance: { basis: 0.4, zustand: { verkatert: 0.3, betrunken: -0.2 } }, gut: { sagt: 'Kaffee ist der erste Schritt. Nehmen Sie.', wirkung: { laune: 2 } },
          schlecht: { sagt: 'Dann wird die Tagungspauschale fällig: 150 Sats.', wirkung: { sats: -150, ruf: { personal: -1 } } } },
        { text: 'Weglaufen', sagt: 'Du läufst. Er ruft dir die Nummer der Hotline hinterher.', wirkung: { versetze: { karte: 'out', at: [97, 105] }, ruf: { personal: -1 } } }] }] } },
    // Moshe gehört „familie“. Was im Seminar geschah, sagt er einem beim nächsten Mal in der Lobby: Er kommt her und spricht einen an.
    { id: 'strand-moshe-lobby', nebenbei: true, figur: MOSHE, tags: ['familie'], orte: ['lobby-palace'], r: 6, frist: 0.8, pause: 40, ruft: 'Moment! Wir kennen uns!',
      wenn: { einmal: 'strand-moshe-lobby', eins: [PARTNER, { flag: 'strand-interessent' }, { merk: { [`${MOSHE}.stoerer`]: 1 } }, { merk: { [`${MOSHE}.kritisch`]: 1 } }, { merk: { [`${MOSHE}.buehne`]: 1 } }, { merk: { [`${MOSHE}.gekuendigt`]: 1 } }] },
      folge: { wirkung: [{ wirkung: { einmal: 'strand-moshe-lobby' } }], rede: [
        { wenn: { merk: { stoerer: 1 } }, sagt: 'Sie waren das mit dem Zwischenruf. Kritische Geister sind meine besten Kunden. Nach dem dritten Seminar.', wirkung: { merke: { stoerer: 0 } }, wahl: [{ text: 'Ich komme wieder. Zum Stören.', sagt: 'Kommen Sie. Jeder Besuch zählt. Ich zähle mit.' }, { text: 'Nie im Leben.', sagt: 'Nie ist auch nur ein langes Noch-nicht.' }] },
        { wenn: { merk: { gekuendigt: 1 } }, sagt: 'Sie haben gekündigt. Ich bin nicht böse. Ich bin enttäuscht. Das ist teurer.', wirkung: { merke: { gekuendigt: 0 } }, wahl: [{ text: 'Es war die beste Entscheidung des Urlaubs.', sagt: 'Die zweitbeste. Die beste wäre Platin gewesen.', wirkung: { laune: 4 } }] },
        { wenn: { merk: { kritisch: 1 } }, sagt: 'Die Frage nach den Wohnungen. Ich habe darüber nachgedacht. Die Antwort kostet 500 Sats und heißt Bronze.', wirkung: { merke: { kritisch: 0 } }, wahl: [{ text: 'Und wo stehen sie nun?', sagt: 'In Ihrer Vorstellung. Das ist die beste Lage.', wirkung: { laune: 3 } }] },
        { wenn: [PARTNER, { hat: 'familie-wohnrecht' }, { nie: 'strand-doppelt' }], sagt: 'Zweimal Woche 47! Einmal Lieferhof, einmal Innenlage. Wissen Sie, was das heißt? Sie können sich selbst besuchen.', wirkung: { nie: 'strand-doppelt' }, wahl: [
          { text: 'Ich verlange Mengenrabatt.', chance: { basis: 0.45, zustand: { betrunken: -0.2 }, traegt: { schick: 0.15 } }, gut: { sagt: 'Mengenrabatt. Das hat noch keiner gesagt. Ich bin fast stolz. 300 Sats, und wir reden nie wieder darüber.', wirkung: { sats: 300, laune: 5 } }, schlecht: { sagt: 'Rabatt gibt es ab drei. Ich habe da noch Woche 47.', wirkung: { laune: -2 } } },
          { text: 'Dann ziehe ich bei mir aus.', sagt: 'Nur sonntags. In dreifacher Ausfertigung. Von beiden.', wirkung: { laune: 2 } }] },
        { wenn: STUFE(3), sagt: 'Mein Gold-Partner! Für Sie habe ich etwas Neues: Platin. Es ist wie Gold, nur teurer.', wahl: [{ text: 'Was kann Platin?', sagt: 'Es kostet mehr. Das ist das Feature.' }, { text: 'Ich bleibe bei Gold.', sagt: 'Bleiben ist Rückschritt. Aber bitte.' }] },
        { wenn: PARTNER, sagt: 'Mein Partner! Wie fühlt sich Woche 47 an? Man spürt sie schon, oder?', wahl: [{ text: 'Ich will kündigen.', sagt: 'Kündigen ist ein Wort für Leute ohne Vision. Kevin. Sonntags.' }, { text: 'Großartig.', sagt: 'So klingt Silber. Kevin wartet im Foyer.', wirkung: { laune: 1 } }] },
        { wenn: { merk: { buehne: 1 } }, sagt: 'Der Gewinner von der Bühne! Sie haben Präsenz. Präsenz gibt es bei mir ab Silber.', wirkung: { merke: { buehne: 0 } }, wahl: [{ text: 'Ich war nicht freiwillig oben.', sagt: 'Die Besten sind es nie.' }] },
        { sagt: 'Das Namensschild steht Ihnen. Mit Vertrag stünde es Ihnen besser.', wahl: [{ text: 'Ich habe nur Kaffee getrunken.', sagt: 'So fängt es an. Bei allen.' }] }] } },
  ],
  on: {
    // Reinplatzen: Wer während des Seminars in den Saal kommt, wird begrüßt. Jeder sieht es, Moshe merkt es sich.
    ort(k, ort) {
      if (ort !== SAAL || !k.l.ereignisse.includes('strand-seminar')) return;
      wirke([{ wenn: { einmal: 'strand-geplatzt' }, wirkung: { einmal: 'strand-geplatzt', zaehle: 'strand-geplatzt', merkeBei: { [MOSHE]: { geplatzt: '+1' } }, laune: -1,
        effekt: [{ ...PODIUM, art: 'ruft', text: 'Ein Spätentschlossener!' }], sagt: 'Die Tür knallt. Achtundzwanzig Köpfe drehen sich. Moshe breitet die Arme aus: „Ein Spätentschlossener! Vorn ist noch frei.“' } }], k);
    },
  },
};
