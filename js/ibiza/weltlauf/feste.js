// Ibiza-Welt, Paket „weltlauf“, Punkt 31, erster Teil: Ereignisse, die Leute bringen. Reisebus (donnerstags und sonntags, wie überall Bettenwechsel),
// Shuttle, Junggesellenabschied (freitags) und am Tag darauf die Hochzeit desselben Bräutigams, Promi-Gerücht, Sternschnuppennacht.
// Bus, Abschied und Hochzeit hängen am Wochentag: So kennen auch die Tagesabläufe den Tag danach (tag: 'so'), ohne dass die Welt ein Gestern braucht.
// Jeder Block: Ansage, Figuren, sichtbare Änderung, Mitmachen mit Folge, Nachwirkung (Merker weltlauf-h-… heute → weltlauf-g-… morgen, Post, nacht).
import { BILD, TON, auftritt, gross, vereine } from './hilfe.js';
import { NICHT_IM_PROGRAMM } from '../wege.js';
import { fahrer } from '../ausflug/fahrten.js';

const NASS = ['regen', 'flut'], TROCKEN = { nicht: { wetter: NASS } };
const waehrend = id => ({ ereignis: `weltlauf-${id}` });
const HILFE = { zaehle: 'weltlauf-geholfen' };

// ---------- Reisebus: vierzehn Neue mit Koffern, anstehen an der Rezeption, am nächsten Tag stehen sie planlos am Buffet und sind mittags rot ----------
const AN = ['do', 'so'], DANACH = ['fr', 'mo'], BEIDE = [...AN, ...DANACH];
const reisebus = {
  ereignisse: [{ id: 'weltlauf-reisebus', name: 'Reisebus', tage: AN, um: '10:15', dauer: 75, text: 'Ein Reisebus hält an der Vorfahrt. Vierzehn Koffer, vierzehn Fragen.', tagebuch: 'Ein Reisebus kam an. Die Neuen waren sehr weiß.', wirkung: { ton: TON.hupe } }],
  schlangen: { 'weltlauf-checkin': { kopf: { ort: 'lobby-palace.rezeption', platz: 'theke', i: 1 }, ort: 'lobby-palace.rezeption', ab: '10:20', takt: 3, richtung: [0, 1], laenge: 10, abstand: 1 } },
  figuren: [
    { id: 'weltlauf-neuling', name: 'Neuankömmling', n: 14, versatz: 6, look: { haut: '#F6C9A8' }, tag: [{ von: '05:30', weg: true },
      { von: '10:17', ort: 'vorfahrt-palace', wenn: { tag: AN }, als: { hand: 'koffer' }, tut: 'steigt aus dem Bus' },
      { von: '10:26', schlange: 'weltlauf-checkin', wenn: { tag: AN }, als: { hand: 'koffer' }, tut: 'wartet auf die Zimmerkarte' },
      { von: '11:25', ort: 'pool-palace', wenn: { tag: AN, wetter: 'schoen' }, als: { hand: 'handtuch' }, tut: 'sucht eine Liege in Reihe eins' },
      { von: '11:25', ort: 'lobby-palace.salinas', haltung: 'sitzt', wenn: { tag: AN }, tut: 'sitzt auf dem Koffer' },
      { von: '07:30', ort: 'la-sal', platz: 'sitz', wenn: { tag: DANACH }, als: { hand: 'teller' }, tut: 'steht zum ersten Mal vor dem Buffet' },
      { von: '11:00', ort: 'pool-palace', haltung: 'liegt', wenn: { tag: DANACH, wetter: 'schoen' }, als: { rot: 0.35 }, tut: 'liegt ohne Creme in der Sonne' },
      { von: '15:00', ort: 'bossa', wenn: { tag: DANACH, wetter: 'schoen' }, als: { rot: 0.95, hand: 'krug' }, tut: 'ist seit Mittag rot' },
      { von: '15:00', ort: 'lobby-palace.salinas', wenn: { tag: DANACH }, tut: 'hatte sich das anders vorgestellt' },
      { von: '19:00', ort: 'la-sal', platz: 'sitz', wenn: { tag: BEIDE }, als: { hand: 'teller' }, tut: 'isst alles gleichzeitig' }, { von: '21:30', weg: true }],
      nah: [
        { wenn: { traegt: { tag: 'kittel' } }, r: 4, sagt: ['Sie sind vom Haus! Mein Koffer!', 'Entschuldigung, wo ist hier alles?'], einmal: 'tag', wirkung: { laune: -1 } },
        { wenn: { merk: { koffer: 1 }, tag: DANACH }, r: 4, sagt: 'Da! Die haben unsere Koffer getragen!', einmal: 'tag', wirkung: { laune: 5, 'weltlauf-stimmung': 3 } },
        { wenn: { merk: { tipp: 'falsch' }, tag: DANACH }, r: 4, sagt: 'Um fünf war da niemand. NIEMAND.', einmal: 'tag', wirkung: { laune: -3 } },
        { wenn: { tut: 'steigt aus dem Bus' }, r: 3.5, sagt: ['Ist das hier alles inklusive?', 'Wo ist das Meer?', 'Gibt es hier WLAN?'], einmal: 'besuch' },
        { wenn: { tut: 'ist seit Mittag rot' }, r: 3, sagt: ['Nicht anfassen. Bitte.', 'Ich creme morgen.'], einmal: 'besuch' }],
      plausch: [['Hast du die Pässe?', 'Du hast die Pässe.'], ['Der Prospekt war anders.', 'Der Prospekt war von oben.'], { wenn: { tag: DANACH }, zeilen: ['Wie lange stehst du schon an?', 'Ich dachte, DU stehst an.'] }],
      rede: [
        { wenn: { merk: { tipp: 'falsch' }, tag: DANACH }, einmal: 'tag', sagt: '„Buffet um fünf, durch die hintere Tür.“ Da war der Müllcontainer. Dafür hab ich heute Ihre Liege genommen.', wirkung: { laune: -4, ruf: { personal: -1 } } },
        { wenn: { merk: { tipp: 'gut' }, tag: DANACH }, einmal: 'tag', sagt: 'Viertel vor sechs, wie Sie gesagt haben. Wir waren Vierte! Hier, das ist noch aus dem Bus.', wirkung: { gib: { dosenbier: 2 }, laune: 5, 'weltlauf-stimmung': 4 } },
        { wenn: { tag: DANACH }, sagt: ['Ich hab drei Teller. Ist das zu viel oder zu wenig?', 'Wir sind seit gestern hier. Es fühlt sich an wie seit gestern.', 'Wo stellt man sich hier fürs Anstehen an?'], wahl: [{ text: 'Reihe eins gibt es ab sechs.', sagt: 'Abends?' }, { text: 'Schönen Urlaub.' }] },
        { sagt: ['Vierzehn Stunden Bus. Ich spüre meine Beine nicht. Ist das inklusive?', 'Wissen Sie, wann es Essen gibt? Und wo? Und was?', 'Der Fahrer hat dreimal denselben Film gezeigt.'], wahl: [
          { text: 'Einen guten Tipp geben', wenn: { merk: { tipp: false } }, sagt: '„Viertel vor sechs vor dem La Sal. Nicht fragen. Da sein.“ Er schreibt es sich auf die Hand.', wirkung: { merke: { tipp: 'gut' }, ruf: { personal: 1 } } },
          { text: 'Einen falschen Tipp geben', wenn: { merk: { tipp: false } }, sagt: '„Buffet um fünf, durch die hintere Tür.“ Er bedankt sich. Mehrmals.', wirkung: { merke: { tipp: 'falsch' }, laune: 6, zaehle: 'weltlauf-frech' } },
          { text: 'Willkommen.' }] }] },
    { id: 'weltlauf-reiseleiterin', name: 'Frau Sommer', zeigName: true, tags: ['personal'], look: { haar: '#C9A24A', hemd: '#3FC1B0', hose: '#28282F', hand: 'klemmbrett' },
      tag: [{ von: '05:30', weg: true }, { von: '10:12', ort: 'vorfahrt-palace', platz: 'treff', wenn: { tag: AN }, als: { bewegt: 'winkt' }, tut: 'zählt Gäste' }, { von: '11:35', weg: true }],
      nah: [{ r: 5, sagt: ['Gruppe Sommer! Hierher!', 'Dreizehn. Es waren vierzehn.'], einmal: 'tag' }], plausch: [['Wo ist Herr Pohl?', 'Der ist im falschen Bus.']],
      rede: [{ sagt: 'Vierzehn Gäste, siebzehn Koffer. Fragen Sie nicht. Können Sie tragen?', wahl: [
        { text: 'Koffer tragen', wenn: { einmal: 'weltlauf-koffer' }, zeige: 'immer', sperre: 'Alle Koffer sind oben. Fast alle.', tun: { aktivitaet: 'weltlauf-koffer' } },
        { text: 'Wer ist der Vierzehnte?', sagt: 'Herr Pohl. Er sitzt in einem Bus nach Portugal.' }, { text: 'Lieber nicht.' }] }] },
    { id: 'weltlauf-busfahrer', name: 'Kalle, Busfahrer', zeigName: true, look: { hemd: '#9fd0ea', hose: '#28282F', hut: 'kappe', hand: 'glas', handFarbe: '#8A5D36' },
      tag: [{ von: '05:30', weg: true }, { von: '10:14', ort: 'vorfahrt-palace', wenn: { tag: AN }, tut: 'macht Pause' }, { von: '11:32', weg: true }],
      nah: [{ r: 3, sagt: ['Motor ist noch warm. Ich auch.', 'Nicht an den Bus lehnen.'], einmal: 'tag' }],
      rede: [{ sagt: 'Zwölfhundert Kilometer. Einmal falsch abgebogen, das waren die zwölfhundert.', wahl: [
        { text: 'Darf ich mal hupen?', wenn: { einmal: 'weltlauf-hupe' }, zeige: 'immer', sperre: 'Einmal hupen reicht. Sagt die Rezeption.', sagt: 'Die ganze Vorfahrt dreht sich um. Schön.', wirkung: { ton: TON.hupe, laune: 6, einmal: 'weltlauf-hupe', ruf: { personal: -1 }, effekt: { art: 'ruft', text: 'TRÖÖÖT', ms: 2000 } } },
        { text: 'Was liegt noch im Kofferraum?', wenn: { einmal: 'weltlauf-kofferraum' }, chance: { basis: 0.5, ruf: { personal: 0.03 } }, wirkung: { einmal: 'weltlauf-kofferraum' }, gut: { sagt: 'Zwei Dosen. Offiziell nie dagewesen.', wirkung: { gib: { dosenbier: 2 } } }, schlecht: { sagt: 'Herr Pohls Koffer. Finger weg.' } },
        { text: 'Gute Fahrt.' }] }] },
  ],
  punkte: gross('weltlauf-bus', 'bus', 4, [84, 50], { wenn: waehrend('reisebus') }),
  aktivitaeten: {
    'weltlauf-koffer': { form: 'weg', name: 'Koffer tragen', text: 'Vom Bus an die Rezeption. Die Rollen drehen sich, nur nicht in diese Richtung.', wenn: waehrend('reisebus'), sperre: 'Der Bus ist weg.', ziel: 'lobby-palace.rezeption', sek: 90, traegt: { form: 'koffer', farbe: '#E0634C' }, tempo: 0.75,
      geschafft: { sats: 250, ruf: { personal: 1 }, merkeBei: { 'weltlauf-neuling': { koffer: '+1' } }, einmal: 'weltlauf-koffer', flag: { 'weltlauf-h-koffer': true }, erholung: -4, ...HILFE, tagebuch: 'Einen fremden Koffer getragen. Er war voller Konserven.' }, geschafftText: 'Abgestellt. Es klirrt. Trinkgeld gibt es trotzdem.',
      abbruch: { laune: -2, tagebuch: 'Einen fremden Koffer stehen lassen. Er stand dort bis mittags.' } },
  },
  sprueche: [{ wenn: waehrend('reisebus'), wer: 'christian', sagt: 'Neue Nachfrage. Gleiche Anzahl Liegen. Ihr versteht das Problem.' }, { wenn: waehrend('reisebus'), wer: 'hildegard', sagt: 'Die sind ja ganz blass. Haben die nichts gegessen?' }],
  ende: { 'weltlauf-reisebus': { text: 'Der Bus fährt ab. Ein Koffer bleibt stehen. Er gehört Herrn Pohl.' } },
};

// ---------- Shuttle in die Altstadt: jeden Tag zweimal am Kreisel. Er fährt wirklich: Seine Tür ist der Linienbus des Pakets ausflug (Fahrschein, Fahrt, Ankunft am Hafen
// von Ibiza-Stadt). Im Tagesprogramm steht er nicht mehr, die Fahrt nennt „Man hört“ des Pakets ausflug. Den Balken „Ausflug in die Altstadt“ startet nur noch das Taxi (strasse.js) ----------
NICHT_IM_PROGRAMM.add('weltlauf-shuttle');
const shuttle = {
  ereignisse: [{ id: 'weltlauf-shuttle', name: 'Shuttle am Kreisel', um: ['09:00', '17:05'], dauer: 25, wenn: { nicht: { wetter: 'flut' } }, text: 'Der Shuttle in die Altstadt wartet am Kreisel.' }],
  figuren: [{ id: 'weltlauf-ausfluegler', name: 'Ausflügler', n: 6, versatz: 5, look: { hut: 'stroh' }, tag: [{ von: '05:30', weg: true }, { von: '08:48', ort: 'kreisel', wenn: TROCKEN, als: { hand: 'kamera' }, tut: 'wartet auf den Shuttle' }, { von: '09:24', weg: true },
    { von: '17:06', ort: 'kreisel', wenn: TROCKEN, als: { hand: 'tuete' }, tut: 'kommt voll bepackt zurück' }, { von: '17:30', ort: 'bossa', wenn: TROCKEN, als: { hand: 'glas' }, tut: 'zeigt Fotos vom Ausflug' }, { von: '19:00', weg: true }],
    nah: [{ wenn: { tut: 'kommt voll bepackt zurück' }, r: 3, sagt: ['Achtzehn Magneten. Alle gleich.', 'Schön war es. Voll war es.'], einmal: 'tag' }, { r: 3, sagt: ['Fährt der hier ab?', 'Der kommt gleich. Seit zehn Minuten.'], einmal: 'tag' }], plausch: [['Hast du Wasser mit?', 'Ich hab Wein mit.']] }],
  punkte: [...gross('weltlauf-shuttlebus', 'bus', 4, [130, 101], { wenn: waehrend('shuttle') }),
    { id: 'weltlauf-shuttle-tuer', karte: 'out', at: [134, 105], name: 'Shuttle in die Altstadt', zeichen: 'tuer', ohneMerk: true, wenn: waehrend('shuttle'), rede: fahrer('hin').rede }],
  aktivitaeten: { 'weltlauf-ausflug': { form: 'dauer', name: 'Ausflug in die Altstadt', text: 'Gassen, Treppen, eine Festung. Und jeder Laden hat denselben Magneten.', haltung: 'sitzt', min: 60, sek: 9, wirkt: { 'weltlauf-stimmung': 16, 'weltlauf-heimweh': -14, sonne: 8, satt: -10, erholung: -4 },
    ende: { einmal: 'weltlauf-ausflug', gib: { 'weltlauf-magnet': 1 }, sammle: { 'weltlauf-momente': 'weltlauf-m-ausflug' }, tagebuch: 'In der Altstadt gewesen. Viele Treppen. Ein Magnet.' } } },
  dinge: { 'weltlauf-magnet': { name: 'Kühlschrankmagnet', text: 'Zu Hause wartet ein Kühlschrank darauf. Anschauen hilft gegen Heimweh.', stapel: 9, zeichen: 'stern', benutzen: { wirkung: { 'weltlauf-heimweh': -6, 'weltlauf-stimmung': 2 }, sagt: 'Eine kleine Festung. Sie hält schon jetzt nicht.', bleibt: true, wenn: { wert: { 'weltlauf-heimweh': 20 } }, sperre: 'Heimweh hast du gerade nicht. Heb ihn auf.' } } },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-ausflug', name: 'Altstadt gesehen', text: 'Alles steil. Alles schön. Alles voller Magneten.', hinweis: 'An der Vorfahrt hält ab und zu ein Taxi.' }] } },
};

// ---------- Junggesellenabschied (freitags): Torben im Hasenkostüm zieht mit sechs Freunden durch die Bars. Morgen heiratet er. ----------
const DABEI = 'weltlauf-jga-dabei';
const jga = {
  ereignisse: [{ id: 'weltlauf-jga', name: 'Junggesellenabschied', tage: ['fr'], um: '17:00', dauer: 390, text: 'Ein Junggesellenabschied zieht durch die Bars. Der Bräutigam ist ein Hase.', tagebuch: 'Junggesellenabschied im Haus. Sechs rosa Hemden und ein Hase.', wirkung: { ton: 'pfeifen', 'weltlauf-trubel': 8 },
    darin: [{ id: 'weltlauf-jga-aufgabe', name: 'Aufgabe für den Bräutigam', n: 4, dauer: 14, text: '„AUFGABE! AUFGABE!“ Der Hase braucht Hilfe.', wirkung: { ton: 'pfeifen' } }] }],
  figuren: [
    { id: 'weltlauf-jga', name: 'Trauzeugen in Rosa', n: 6, zusammen: true, look: { hemd: '#F28FB0', hand: 'dose' }, tag: [{ von: '05:30', weg: true }, { von: '17:00', runde: ['bossa', 'gavina', 'xtra-time-terrasse', 'lobby-palace.bar', 'xtra-time'], takt: 40, wenn: waehrend('jga'), als: { bewegt: 'jubelt' }, tut: 'zieht durch die Bars' }, { von: '23:30', weg: true }],
      nah: [{ wenn: { traegt: { tag: 'weltlauf-jga' } }, r: 4, sagt: ['NOCH EIN HASE!', 'Da sind die Ohren wieder!'], einmal: 'besuch', wirkung: { laune: 3, 'weltlauf-trubel': 6 } }, { r: 3, sagt: ['Auf Torben!', 'Prost, Fremder!', 'Er weiß noch nichts von morgen!'], einmal: 'besuch' }],
      plausch: [['Wo ist der Ring?', 'Welcher Ring?'], ['Wie viele Bars noch?', 'Alle.'], ['Wer passt auf Torben auf?', 'Torben.']],
      rede: [{ sagt: 'Heute Torben, morgen Ehemann. Ziehst du mit? Nächste Station: Xtra Time.', wahl: [{ text: 'Mitziehen', tun: { aktivitaet: 'weltlauf-mitziehen' } }, { text: 'Wer hat die Ringe?', sagt: 'Alle gucken in alle Taschen. Es dauert.', wirkung: { laune: 2, dauert: 5 } }, { text: 'Viel Glück.' }] }] },
    { id: 'weltlauf-junggeselle', name: 'Torben', bild: BILD('junggeselle'), zeigName: true, tag: [{ von: '05:30', weg: true }, { von: '17:00', mit: 'weltlauf-jga', wenn: waehrend('jga'), tut: 'ist heute ein Hase' }, { von: '23:30', weg: true }],
      nah: [{ r: 3, sagt: ['Küsschen, Kurzer oder Kaugummi?', 'Das juckt überall.'], einmal: 'besuch' }],
      rede: [
        { wenn: { ereignis: 'weltlauf-jga-aufgabe', einmal: 'weltlauf-aufgabe' }, sagt: 'Aufgabe! Ich brauche ein fremdes Handtuch oder jemanden, der laut für mich singt. Bitte. Die lassen mich sonst nicht aufs Klo.', wahl: [
          { text: 'Ein Handtuch geben', wenn: { hat: 'handtuch' }, zeige: 'immer', sperre: 'Du hast keins dabei.', kostet: { handtuch: 1 }, sagt: 'Ein HANDTUCH! Die Gruppe tobt. Jemand drückt dir Sats in die Hand.', wirkung: { sats: 400, einmal: 'weltlauf-aufgabe', merke: { hilfe: '+1' }, ruf: { englaender: 1 }, effekt: { art: 'jubelt', r: 6 }, laune: 5 } },
          { text: 'Laut singen', dauert: 5, chance: { basis: 0.5, zustand: { angeheitert: 0.2, betrunken: 0.2, voll: -0.2 } }, wirkung: { einmal: 'weltlauf-aufgabe' }, gut: { sagt: 'Dein Lied hat keine zweite Strophe. Es braucht keine.', wirkung: { merke: { hilfe: '+1' }, sats: 200, effekt: [{ art: 'steigt', was: 'note', n: 6 }, { art: 'jubelt', r: 6 }], 'weltlauf-stimmung': 5 } }, schlecht: { sagt: 'Stille. Dann Mitleidsapplaus. Von einem.', wirkung: { laune: -3 } } },
          { text: 'Da musst du allein durch.', wirkung: { merke: { hilfe: '-1' } } }] },
        { sagt: ['Ich heirate morgen. Glaub ich. Hier, der Bauchladen muss leer werden.', 'Hinter mir steht mein Trauzeuge. Der hat die Ringe. Oder?', 'Seit fünf Uhr Hase. Man gewöhnt sich an nichts.'], wahl: [
          { text: 'Zeig den Bauchladen', tun: { karte: 'weltlauf-bauchladen' } },
          { text: 'Ihm ein großes Wasser hinstellen', wenn: { merk: { wasser: false } }, sagt: 'Er guckt es an wie ein Wunder. „Du bist der Erste heute.“', wirkung: { merke: { wasser: true }, ruf: { personal: 1 } } },
          { text: 'Noch ein Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: 'Die Gruppe grölt. Der Hase schwankt.', wirkung: { merke: { suff: '+1' }, ruf: { englaender: 1 }, laune: 3 } },
          { text: 'Alles Gute für morgen.' }] }] },
  ],
  karten: { 'weltlauf-bauchladen': { name: 'Torbens Bauchladen', text: 'Alles muss raus. Die Ehe fängt schuldenfrei an.', warte: 1, art: 'bauchladen', posten: [
    { id: 'weltlauf-klopfer', name: 'Kurzer', text: 'Erst klopfen, dann trinken, dann bereuen.', preis: 100, dauert: 3, wirkung: { pegel: 12, laune: 4 }, sagt: 'Klopf, klopf. Weg.' },
    { id: 'weltlauf-kaugummi', name: 'Ein einzelner Kaugummi', text: 'Aus einer Hosentasche. Welche, bleibt offen.', preis: 50, wirkung: { laune: 1, satt: 1 }, sagt: 'Minze. Einmal gewesen.' },
    { id: 'weltlauf-ohren', name: 'Hasenohren, Ersatzpaar', text: 'Wer sie trägt, gehört dazu. Ob er will oder nicht.', preis: 300, ohneEintrag: true, wirkung: { gib: { 'weltlauf-hasenohren': 1 }, trage: 'weltlauf-hasenohren' }, sagt: 'Sitzt. Leider.' },
    { id: 'weltlauf-kuesschen', name: 'Küsschen auf die Wange', text: 'Der Hase meint es ernst.', preis: 80, wirkung: { laune: 6, effekt: { art: 'steigt', was: 'herz', gruppe: true } }, sagt: 'Schminke. Überall Schminke.' }] } },
  dinge: { 'weltlauf-hasenohren': { name: 'Hasenohren', text: 'Vom Junggesellenabschied. Im First kommt man damit nicht rein.', platz: 'kopf', tags: ['weltlauf-jga'], zeichne: { bild: BILD('hasenohren') } } },
  aktivitaeten: { 'weltlauf-mitziehen': { form: 'weg', name: 'Mitziehen zum Xtra Time', text: 'Alle singen. Keiner dasselbe. Die Security schaut schon.', wenn: [waehrend('jga'), { nicht: { ort: 'xtra-time-terrasse' } }], sperre: 'Ihr steht schon da. Oder der Hase schläft.', start: { zustand: { [DABEI]: 180 }, pegel: 12, 'weltlauf-trubel': 20 }, ziel: 'xtra-time-terrasse', waechter: ['security'], r: 2.5, sek: 240, traegt: { form: 'krug' }, tempo: 0.85,
    erwischt: { ende: DABEI, ruf: { personal: -2 }, laune: -4, zaehle: 'erwischt', tagebuch: 'Mit dem Junggesellenabschied erwischt worden. Der Hase war schneller.' }, erwischtText: 'Security: „Sie auch, ja?“ Der Hase ist schon um die Ecke.',
    geschafft: { pegel: 18, laune: 14, ruf: { englaender: 2 }, 'weltlauf-stimmung': 10, flag: { 'weltlauf-h-jga': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-jga' }, merkeBei: { 'weltlauf-junggeselle': { hilfe: '+1' } }, effekt: { art: 'jubelt', gruppe: true, r: 8 }, tagebuch: 'Mit dem Junggesellenabschied mitgezogen. Bis zum Xtra Time. Und dann noch weiter.' }, geschafftText: 'Angekommen. Man nennt dich jetzt beim Vornamen. Beim falschen.', abbruch: { ende: DABEI } } },
  zustaende: { [DABEI]: { name: 'Teil der Gruppe', art: 'gut', wirkt: { laune: 5, 'weltlauf-trubel': 20 }, warte: 0.75, sprueche: { alle: ['Wer ist eigentlich dieser Torben?', 'AUF TORBEN!'], hildegard: ['Morgen heiratet der. Guckt ihn euch an.'], viktor: ['Ich singe nicht. Ich bewege nur den Mund.'] } } },
  orte: { 'first-wine': { zugang: [{ wenn: { nicht: { traegt: { tag: 'weltlauf-jga' } } }, sonst: 'Mit Hasenohren nicht. Auch nicht mit schönen.' }] } },
  nacht: [{ wenn: { flag: 'weltlauf-h-jga' }, wirkung: { kater: 25, gib: { 'weltlauf-hasenohren': 1 }, tagebuch: 'Filmriss. In der Tasche: Hasenohren. Auf dem Arm: eine Telefonnummer, der drei Ziffern fehlen.' } }],
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-jga', name: 'Mit Torben unterwegs', text: 'Ein Hase, sechs Freunde und ihr.', hinweis: 'Freitags zieht jemand durch die Bars.' }] } },
  post: [{ id: 'jga', wenn: { flag: 'weltlauf-g-jga' }, text: 'Ein Bierdeckel unter der Tür: „DANKE FÜR GESTERN. WER BIST DU? Torben (heiratet heute, 17 Uhr, Strand). Bring dich mit.“', wirkung: { einmal: 'weltlauf-eingeladen', gib: { 'weltlauf-einladung': 1 }, laune: 4 } }],
  sprueche: [{ wenn: waehrend('jga'), wer: 'christian', sagt: 'Heiraten. Lange Haltedauer, keine Sicherheiten.' }, { wenn: waehrend('jga'), wer: 'micha', sagt: 'Ich hab auf dem Handtuch noch Rohlinge. Für die Hochzeitsfotos.' }, { wenn: waehrend('jga'), wer: 'ramona', sagt: 'Rosa steht denen besser als dem Hasen.' }],
  ende: { 'weltlauf-jga': { text: 'Irgendwo geht das letzte „Auf Torben!“ aus. Morgen ist Hochzeit.' } },
};

// ---------- Hochzeit am Strand (samstags, bei Regen in der Lobby): Torben und Jasmin. Gäste stehen Spalier, Sven passt auf, wer nicht dazugehört ----------
const GAST = 'weltlauf-hochzeitsgast', SA = waehrend('hochzeit'), INNEN = { ...SA, wetter: NASS }, NIE = ['00:20', '00:29'];
const amAltar = { karte: 'out', at: [98, 174] };
// dasselbe Ding am Strand und, wenn es regnet, in der Halle
const drinDraussen = (id, aussen, innen, wenn, p) => [{ ...p, id, karte: 'out', at: aussen, wenn: { ...wenn, ...TROCKEN } }, { ...p, id: `${id}-innen`, karte: 'lobby-palace', at: innen, wenn: { ...wenn, wetter: NASS } }];
const steht = (schlange, innen, x) => [{ schlange: innen, wenn: INNEN, ...x }, { schlange, wenn: SA, ...x }];
const hochzeit = {
  ereignisse: [
    { id: 'weltlauf-hochzeit', name: 'Hochzeit am Strand', sperrt: { grund: 'Hochzeit in der Lobby', ereignisse: ['gaeste-tanzkurs'], wenn: { wetter: NASS } }, tage: ['sa'], um: '17:00', dauer: 165, text: 'Gläser klingen, jemand weint, jemand sucht die Ringe. Hochzeit am Strand!', tagebuch: 'Am Strand wurde geheiratet.', wirkung: { ton: 'bells' } },
    { id: 'weltlauf-jawort', name: 'Das Jawort', tage: ['sa'], um: '17:45', dauer: 8, text: '„Ja.“ Beide. Fast gleichzeitig.', wirkung: [{ wirkung: { ton: 'bells' } }, { wenn: TROCKEN, wirkung: { effekt: [{ art: 'fliegt', ...amAltar, was: 'blumen', farbe: '#F28FB0', n: 10, r: 4 }, { art: 'jubelt', ...amAltar, r: 10 }, { art: 'steigt', ...amAltar, was: 'herz', n: 8 }] } }, { wenn: { wetter: NASS }, wirkung: { effekt: [{ art: 'jubelt', ort: 'lobby-palace.buehne', r: 9 }, { art: 'steigt', ort: 'lobby-palace.buehne', was: 'herz', n: 8 }] } }, { wenn: { zustand: GAST }, wirkung: { 'weltlauf-stimmung': 10, laune: 6, tagebuch: 'Beim Jawort dabei gewesen. Hildegard hätte geweint. Alle haben geweint.' } }] },
    { id: 'weltlauf-brautstrauss', name: 'Der Brautstrauß', tage: ['sa'], um: '18:45', dauer: 12, text: 'Die Braut dreht sich um. Gleich fliegt der Strauß.', wirkung: { ton: TON.tusch } },
  ],
  schlangen: {
    'weltlauf-altar': { kopf: amAltar, ort: 'strand-mitte', ab: NIE, takt: 1, richtung: [1, 0], laenge: 3, abstand: 1.3 }, 'weltlauf-altar-innen': { kopf: { karte: 'lobby-palace', at: [13, 12] }, ort: 'lobby-palace.buehne', ab: NIE, takt: 1, richtung: [1, 0], laenge: 3, abstand: 1.3 },
    'weltlauf-spalier-a': { kopf: { karte: 'out', at: [96, 176] }, ort: 'strand-mitte', ab: NIE, takt: 1, richtung: [0, 1], laenge: 6, abstand: 1 }, 'weltlauf-spalier-b': { kopf: { karte: 'out', at: [101, 176] }, ort: 'strand-mitte', ab: NIE, takt: 1, richtung: [0, 1], laenge: 6, abstand: 1 },
  },
  figuren: [
    { id: 'weltlauf-braeutigam', name: 'Torben', bild: BILD('braeutigam'), zeigName: true, tag: [{ von: '05:30', weg: true },
      { von: '09:30', ort: 'la-sal', platz: 'sitz', wenn: { tag: 'so' }, tut: 'frühstückt als Ehemann' }, { von: '11:30', ort: 'lobby-palace.salinas', platz: 'sitz', wenn: { tag: 'so' }, tut: 'zählt Umschläge' }, { von: '16:00', weg: true }, ...steht('weltlauf-altar', 'weltlauf-altar-innen', { von: '16:01', tut: 'heiratet' })],
      nah: [{ wenn: { merk: { 'weltlauf-junggeselle.wasser': true }, tag: 'sa' }, r: 5, sagt: 'Das Wasser! Du bist das Wasser!', einmal: 'tag' }, { wenn: { traegt: { tag: 'weltlauf-jga' } }, r: 4, sagt: 'Bitte. Nicht die Ohren.', einmal: 'tag', wirkung: { laune: 3 } }, { wenn: { tag: 'so' }, r: 3, sagt: 'Morgen! Ehemann. Hallo.', einmal: 'tag' }],
      rede: [
        { wenn: { tag: 'so', flag: 'weltlauf-g-gast' }, sagt: 'Meine Frau sagt, du bist auf jedem Foto. Niemand kennt dich. Danke, dass du da warst.', wahl: [{ text: 'Gern geschehen.', wenn: { einmal: 'weltlauf-dankwein' }, wirkung: { einmal: 'weltlauf-dankwein', gib: { 'weltlauf-torte': 1 }, sagt: 'Reste. Vom untersten Stock.' } }, { text: 'Welche Hochzeit?', sagt: 'Er lacht. Dann nicht mehr. Dann wieder.' }] },
        { wenn: { tag: 'so' }, sagt: 'Verheiratet. Seit gestern. Am Finger ein Ring, überall sonst Sand.' },
        { wenn: { merk: { 'weltlauf-junggeselle.wasser': true }, einmal: 'weltlauf-eingeladen2' }, sagt: 'Ohne dein Wasser läge ich jetzt am Pool. Du gehörst dazu. Sven! Der gehört dazu!', wirkung: { zustand: { [GAST]: 240 }, einmal: 'weltlauf-eingeladen2', 'weltlauf-stimmung': 8, flag: { 'weltlauf-h-gast': true } } },
        { wenn: { merk: { 'weltlauf-junggeselle.suff': 2 } }, sagt: 'Nicht so laut. Das Meer reicht schon. Wer hat mir gestern noch eins gegeben? Du?', wahl: [{ text: 'Niemals.', chance: 0.5, gut: { sagt: '„Dann war es Sven.“ Sven guckt.' }, schlecht: { sagt: '„Doch. Du.“ Er muss sich setzen. Es gibt keinen Stuhl.', wirkung: { laune: -3, ruf: { personal: -1 } } } }, { text: 'Alles Gute euch.' }] },
        { sagt: ['Gleich. Gleich sag ich es. Was sag ich noch mal?', 'Ich hab die Ringe. Sven hat die Ringe. Einer von uns hat sie.'], wahl: [{ text: '„Ja“ sagst du.', sagt: 'Ja. Stimmt. Kurz und gut.' , wirkung: { laune: 2 } }, { text: 'Einfach atmen.' }] }] },
    { id: 'weltlauf-braut', name: 'Jasmin', bild: BILD('braut'), zeigName: true, tag: [{ von: '05:30', weg: true },
      { von: '09:30', mit: 'weltlauf-braeutigam', wenn: { tag: 'so' } }, { von: '16:00', weg: true }, ...steht('weltlauf-altar', 'weltlauf-altar-innen', { von: '16:02', tut: 'heiratet' })],
      nah: [{ wenn: { tag: 'sa', ohne: GAST }, r: 3, sagt: 'Torben? Kennst du die?', einmal: 'tag' }, { r: 3, sagt: ['Sitzt der Schleier?', 'Barfuß war eine gute Idee.'], einmal: 'tag' }], plausch: [['Hast du geweint?', 'Das war Sand.'], ['Wer sind die da hinten?', 'Deine Seite.']],
      rede: [
        { wenn: { tag: 'so' }, sagt: 'Das Kleid ist voller Sand. Der Mann auch. Schöner Tag.' },
        { wenn: { zustand: GAST }, sagt: 'Schön, dass du da bist. Bleib bis zum Strauß! Und iss was. Es ist Torte für hundert da, wir sind zwölf.' },
        { sagt: 'Kennen wir uns?', wahl: [
          { text: 'Einladung zeigen', wenn: { hat: 'weltlauf-einladung' }, kostet: { 'weltlauf-einladung': 1 }, sagt: '„Ein Bierdeckel.“ Sie dreht ihn um. „Das ist Torbens Schrift. Na dann.“', wirkung: { zustand: { [GAST]: 240 }, flag: { 'weltlauf-h-gast': true }, laune: 6 } },
          { text: 'Cousin dritten Grades', wenn: { einmal: 'weltlauf-cousin' }, zeige: 'immer', sperre: 'Den Cousin hattest du heute schon.', chance: { kunst: 'bluff', basis: 0.35, traegt: { schick: 0.3, 'weltlauf-jga': -0.3 }, zustand: { angeheitert: 0.05, betrunken: -0.2, voll: -0.4, nass: -0.15 } }, wirkung: { einmal: 'weltlauf-cousin' },
            gut: { sagt: '„Ach, DU bist das!“ Sie umarmt euch. Es gibt jetzt einen Cousin.', wirkung: { zustand: { [GAST]: 240 }, flag: { 'weltlauf-h-gast': true, 'weltlauf-h-cousin': true }, laune: 8 } }, schlecht: { sagt: '„Welche Seite?“ Zu lange überlegt. Sie winkt Sven.', wirkung: { komm: ['weltlauf-ordner'], laune: -3 } } },
          { text: 'Nur vorbeigelaufen. Glückwunsch!', wirkung: { laune: 2 } }] }] },
    { id: 'weltlauf-trauzeuge', name: 'Sven', zeigName: true, tags: ['weltlauf-ordner'], look: { hemd: '#28282F', hose: '#28282F', kurz: false, brille: true, hand: 'ring' }, tag: [{ von: '05:30', weg: true }, { von: '16:03', ort: 'lobby-palace.buehne', wenn: INNEN, tut: 'passt auf' }, { von: '16:03', schlange: 'weltlauf-altar', wenn: SA, tut: 'passt auf' }],
      nah: [{ wenn: { zustand: GAST }, r: 3, sagt: 'Du stehst auf der Liste. Jetzt.', einmal: 'tag' }],
      rede: [{ wenn: { zustand: GAST }, sagt: 'Ich hab die Ringe. Glaub ich. Sag Torben nichts.' }, { sagt: 'Ich bin Trauzeuge. Und Türsteher. Es gibt nur keine Tür.' }] },
    ...['a', 'b'].map((s, i) => ({ id: `weltlauf-gast-${s}`, name: 'Hochzeitsgast', n: 6, versatz: 2, look: { hemd: i ? '#F28FB0' : '#FFFFFF', hand: 'glas' }, tag: auftritt({ ort: 'lobby-palace.salinas', wenn: INNEN, tut: 'feiert in der Halle' }, { schlange: `weltlauf-spalier-${s}`, wenn: SA, tut: 'steht Spalier' }),
      nah: [{ wenn: { zustand: GAST }, r: 3, sagt: ['Welche Seite bist du?', 'Du hast doch gestern gesungen!', 'Schöne Rede war das. War das deine?'], einmal: 'tag' }, { r: 2.5, sagt: ['Psst. Die sagen gleich Ja.', 'Geschlossene Gesellschaft.'], einmal: 'tag' }],
      plausch: [['Wie lange geben wir denen?', 'Bis zum Nachtisch.'], ['Das Kleid ist ein Traum.', 'Der Sand auch.'], ['Wer ist der Cousin?', 'Welcher Cousin?']] })),
    { id: 'weltlauf-brautmutter', name: 'Frau Kessler, Brautmutter', zeigName: true, look: { haar: '#E8E0D0', hemd: '#9B6BDF', hose: '#9B6BDF', hand: 'blumen' }, tag: [{ von: '05:30', weg: true }, { von: '16:30', ort: 'lobby-palace.buehne', wenn: INNEN, tut: 'weint' }, { von: '16:30', schlange: 'weltlauf-spalier-a', wenn: SA, tut: 'weint' }, { von: '09:45', ort: 'la-sal', platz: 'sitz', wenn: { tag: 'so' }, tut: 'sucht den Cousin' }, { von: '12:00', weg: true }],
      nah: [{ wenn: { tag: 'so', flag: 'weltlauf-g-cousin' }, r: 6, sagt: 'DER COUSIN! Hiergeblieben!', einmal: 'tag' }, { wenn: { tag: 'so', flag: 'weltlauf-g-tortendieb' }, r: 5, sagt: 'Da fehlte ein Stück. Vom obersten Stock.', einmal: 'tag', wirkung: { laune: -3, ruf: { personal: -1 } } }],
      rede: [
        { wenn: { tag: 'so', flag: 'weltlauf-g-cousin' }, einmal: 'tag', sagt: 'Ich hab die ganze Nacht im Stammbaum gesucht. Es gibt keinen Cousin. Wer sind Sie?', wahl: [
          { text: 'Die Wahrheit sagen', sagt: 'Sie lacht, bis der Kellner guckt. „Sie waren der netteste Verwandte seit Jahren.“ Es gibt einen Umschlag.', wirkung: { sats: 500, 'weltlauf-stimmung': 10, laune: 6, tagebuch: 'Der Brautmutter die Wahrheit gesagt. Wir gehören jetzt offiziell dazu.' } },
          { text: 'Dritten Grades!', chance: { kunst: 'bluff', basis: 0.3, traegt: { schick: 0.2 }, zustand: { verkatert: -0.2 } }, gut: { sagt: '„Ach. Von der Seite.“ Sie nickt sehr langsam.', wirkung: { laune: 4 } }, schlecht: { sagt: '„Dritten Grades von WEM?“ Der ganze Tisch dreht sich um.', wirkung: { laune: -6, ruf: { personal: -2 } } } }] },
        { wenn: { tag: 'so' }, sagt: 'Mein Kind ist verheiratet. Mit einem Hasen, wenn ich die Fotos richtig verstehe.' }, { sagt: 'Ich weine nicht. Das ist die Seeluft.' }] },
  ],
  zustaende: { [GAST]: { name: 'Hochzeitsgast', art: 'gut', wirkt: { laune: 4, 'weltlauf-stimmung': 5 }, warte: 0.8, sprueche: { hildegard: ['So eine schöne Torte. Hat die jemand selbst gemacht?'], viktor: ['Ich kenne hier niemanden. Das ist angenehm.'], christian: ['Freie Kost auf einer fremden Hochzeit. Beste Rendite der Woche.'], alle: ['Welche Seite sind wir noch mal?'] } } },
  wachen: [{ id: 'weltlauf-geschlossen', tags: ['weltlauf-ordner'], wenn: { ...SA, ...TROCKEN, ohne: GAST }, r: 3.4, frist: 2.5, pause: 60, ruft: 'Moment mal.', folge: { rede: [{ sagt: 'Geschlossene Gesellschaft. Braut oder Bräutigam?', wahl: [
    { text: 'Bräutigam! Torben kennt mich.', chance: { basis: 0.3, traegt: { schick: 0.25, 'weltlauf-jga': 0.35 }, zustand: { voll: -0.4, betrunken: -0.15 }, hat: { 'weltlauf-einladung': 0.6 } }, gut: { sagt: '„Stimmt. Du warst gestern der mit dem Lied.“ Er macht Platz.', wirkung: { zustand: { [GAST]: 240 }, flag: { 'weltlauf-h-gast': true } } }, schlecht: { sagt: '„Torben kennt heute nicht mal sich selbst.“ Er begleitet euch zum Weg.', wirkung: { versetze: { ort: 'strand-mitte', platz: 'verkauf', i: 1 }, laune: -3, zaehle: 'erwischt' } } },
    { text: 'Personal. Ich bringe das Eis.', chance: { basis: 0.15, traegt: { kittel: 0.7 } }, gut: { sagt: '„Endlich! Neben die Torte.“', wirkung: { zustand: { [GAST]: 120 }, flag: { 'weltlauf-h-gast': true } } }, schlecht: { sagt: '„In Badehose?“ Nein.', wirkung: { versetze: { ort: 'strand-mitte', platz: 'verkauf', i: 1 }, laune: -2, zaehle: 'erwischt' } } },
    { text: 'Schon weg.', wirkung: { versetze: { ort: 'strand-mitte', platz: 'verkauf', i: 1 } } }] }] } }],
  punkte: [
    ...gross('weltlauf-bogen', 'bogen', 3, [97.4, 170.6], { wenn: { ...SA, ...TROCKEN } }), { id: 'weltlauf-bogen-innen', karte: 'lobby-palace', at: [12, 12], passiv: true, bild: BILD('bogen'), wenn: INNEN },
    ...[[95, 175], [102, 175], [95, 181], [102, 181]].map((at, i) => ({ id: `weltlauf-blumen-${i}`, karte: 'out', at, passiv: true, zeichne: { form: 'blumen', farbe: i % 2 ? '#FFFFFF' : '#F28FB0' }, wenn: { ...SA, ...TROCKEN } })),
    ...drinDraussen('weltlauf-hochzeitstafel', [104, 175], [11, 14], SA, { name: 'Hochzeitstafel', bild: BILD('torte'), zeichen: 'teller', tun: { karte: 'weltlauf-tafel' } }),
    ...drinDraussen('weltlauf-gaestebuch', [103, 177], [10, 13], SA, { name: 'Gästebuch', zeichen: 'karte', zeichne: { form: 'buch', farbe: '#F28FB0' }, rede: [{ sagt: 'Das Gästebuch. Die letzte Seite ist frei. Der Stift hängt an einer Schnur.', wahl: [
      { text: '„Alles Gute, die Rüthers“', wenn: { einmal: 'weltlauf-gaestebuch' }, zeige: 'immer', sperre: 'Du stehst schon drin.', sagt: 'Schön geschrieben. Fast lesbar.', wirkung: { einmal: 'weltlauf-gaestebuch', flag: { 'weltlauf-h-gaestebuch': true }, 'weltlauf-stimmung': 4, dauert: 3 } },
      { text: '„Plus 70 Prozent Glück“', wenn: { einmal: 'weltlauf-gaestebuch' }, sagt: 'Christian würde es rahmen.', wirkung: { einmal: 'weltlauf-gaestebuch', flag: { 'weltlauf-h-gaestebuch': true }, laune: 4, dauert: 3 } }, { text: 'Nur blättern', sagt: 'Drei Gedichte. Eins davon reimt sich.', dauert: 3 }] }] }),
    ...drinDraussen('weltlauf-strauss', [99, 177], [15, 14], { ereignis: 'weltlauf-brautstrauss' }, { name: 'Der Brautstrauß fliegt', zeichen: 'stern', rede: [{ sagt: 'Alle stellen sich auf. Manche mit Anlauf.', wahl: [
      { text: 'Fangen', wenn: { einmal: 'weltlauf-strauss' }, dauert: 3, zeige: 'immer', sperre: 'Der ist geflogen.', chance: { basis: 0.4, zustand: { betrunken: -0.2, voll: -0.35, [GAST]: 0.15, 'weltlauf-ausgeruht': 0.1 } }, wirkung: { einmal: 'weltlauf-strauss', effekt: { art: 'fliegt', was: 'blumen', farbe: '#F28FB0', n: 1, r: 3 } },
        gut: { sagt: 'Gefangen! Zwölf Leute klatschen. Eine nicht.', wirkung: { gib: { 'weltlauf-brautstrauss': 1 }, trage: 'weltlauf-brautstrauss', sammle: { 'weltlauf-momente': 'weltlauf-m-strauss' }, 'weltlauf-stimmung': 8, tagebuch: 'Den Brautstrauß gefangen. Es war Reflex.' } },
        schlecht: { sagt: k => (k.team.includes('viktor') ? 'Er landet in Viktors Armen. Viktor wollte nur vorbei.' : 'Eine Tante war schneller. Mit dem Ellbogen.'), wirkung: { laune: -1 } } },
      { text: 'In Deckung gehen', wirkung: { laune: 1 } }] }] }),
  ],
  karten: { 'weltlauf-tafel': { name: 'Hochzeitstafel', text: 'Torte für hundert, Gäste für zwölf.', warte: 1, art: 'hochzeit', posten: [
    { id: 'weltlauf-hochzeitstorte', name: 'Hochzeitstorte, drei Stöcke', text: 'Oben stehen zwei Figuren. Eine hat Ohren.', wenn: { zustand: GAST }, sperre: 'Nur für Hochzeitsgäste.', dauert: 15, wirkung: { satt: 28, laune: 8 }, sagt: 'Buttercreme. Bis zum Anschlag.' },
    { id: 'weltlauf-rosensekt', name: 'Sekt mit Rosenblatt', text: 'Das Blatt nicht mittrinken.', wenn: { zustand: GAST }, sperre: 'Nur für Hochzeitsgäste.', wirkung: { pegel: 14, laune: 7, 'weltlauf-stimmung': 4 }, sagt: 'Auf Jasmin. Und den Hasen.' },
    { id: 'weltlauf-tortenstueck', name: 'Ein Stück einstecken', text: 'Vom obersten Stock. Es sieht niemand hin. Fast niemand.', ohneEintrag: true, wenn: [{ einmal: 'weltlauf-tortenstueck' }], sperre: 'Das oberste Stock ist schon schief.', wirkung: { einmal: 'weltlauf-tortenstueck', gib: { 'weltlauf-torte': 1 }, zufall: [{ p: 0.5, wirkung: { flag: { 'weltlauf-h-tortendieb': true }, sagt: 'Die Brautmutter hat kurz hergesehen.' } }] }, tagebuch: 'Ein Stück Hochzeitstorte eingesteckt.' }] } },
  dinge: {
    'weltlauf-einladung': { name: 'Einladung auf einem Bierdeckel', text: 'Von Torben. Samstag, 17 Uhr, Strand.', stapel: 1, zeichen: 'karte' },
    'weltlauf-torte': { name: 'Stück Torte', text: 'In einer Serviette. Hält einen Tag. Knapp.', stapel: 4, bild: BILD('torte'), zeichen: 'teller', benutzen: { wirkung: { satt: 24, laune: 6, dauert: 10 }, sagt: 'Buttercreme. Kein Bedauern.' } },
    'weltlauf-brautstrauss': { name: 'Brautstrauß', text: 'Gefangen. Man wird jetzt anders angesehen.', platz: 'hand', tags: ['schick'], zeichne: { form: 'blumen', farbe: '#F28FB0' } },
  },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-strauss', name: 'Brautstrauß gefangen', text: 'Reflex. Kein Plan.', hinweis: 'Samstagabend am Strand aufstellen.' }] } },
  nacht: [{ wenn: { flag: 'weltlauf-h-gast' }, wirkung: { 'weltlauf-stimmung': 6, 'weltlauf-heimweh': -10, tagebuch: 'Auf einer fremden Hochzeit gewesen. Besser als die meisten eigenen.' } }],
  post: [
    { id: 'gast', wenn: { flag: 'weltlauf-g-gast' }, text: 'Eine Karte mit Foto: Torben, Jasmin und ihr. Ihr seid scharf, das Paar nicht. „Danke! Wer seid ihr?“', wirkung: { gib: { 'weltlauf-gutschein': 1 }, laune: 5 } },
    { id: 'gaestebuch', wenn: { flag: 'weltlauf-g-gaestebuch', nicht: { flag: 'weltlauf-g-gast' } }, text: 'Ein Zettel: „Im Gästebuch steht Rüther. Wir kennen keine Rüthers. Trotzdem danke.“', wirkung: { laune: 3 } },
    { id: 'tortendieb', wenn: { flag: 'weltlauf-g-tortendieb' }, text: 'Eine Rechnung: „1 Stück Hochzeitstorte, oberster Stock, 200 Sats. Mit freundlichen Grüßen, Fam. Kessler.“', wirkung: { sats: -200, laune: -2 } }],
  sprueche: [{ wenn: SA, wer: 'hildegard', sagt: ['Barfuß heiraten. Na ja. Hauptsache, sie essen ordentlich.', 'Hach. Ich hab nur Sand im Auge.'] }, { wenn: SA, wer: 'viktor', sagt: 'Direkt am Wasser heiraten. Das nenn ich Risiko.' }, { wenn: SA, wer: 'ramona', sagt: 'Das Kleid war im Angebot. Das seh ich.' }],
  orte: { 'strand-mitte': { klang: [{ vor: true, wenn: { ...SA, ...TROCKEN }, musik: { bpm: 84, noten: [60, 64, 67, 72, 71, 67, 65, 69, 72, 77, 76, 72], form: 'sine', laut: 0.35 }, rauschen: { laut: 0.35, tief: 700, welle: 0.18 } }] } },
  ende: { 'weltlauf-hochzeit': { text: 'Die Hochzeit zieht an die Bar um. Der Bogen bleibt eine Weile stehen.' } },
};

// ---------- Promi-Gerücht: Ein Mann mit Kappe, fünf Leute mit Kamera, eine falsche Fährte ----------
const promi = {
  ereignisse: [{ id: 'weltlauf-promi', name: 'Promi-Gerücht', chance: 0.13, von: ['11:00', '17:30'], dauer: 150, text: 'Gerücht: Ein Prominenter ist im Haus. Niemand weiß, welcher.', tagebuch: 'Alle suchten einen Prominenten. Mit Kamera.' }],
  figuren: [
    { id: 'weltlauf-promi', name: 'Mann mit Kappe', zeigName: true, look: { hemd: '#28282F', hose: '#28282F', hut: 'kappe', brille: true, hand: 'zeitung' }, tag: auftritt({ runde: ['zierbecken', 'lobby-palace.lounge', 'gavina', 'baumplatz'], takt: 45, wenn: waehrend('promi'), tut: 'will nicht erkannt werden' }),
      nah: [{ wenn: { traegt: { tag: 'sonnenbrille' } }, r: 3, sagt: 'Gute Brille. Hält leider nichts ab.', einmal: 'tag' }, { wenn: { merk: { weiss: false } }, r: 2.5, sagt: 'Keine Fotos. Bitte.', einmal: 'tag' }],
      rede: [
        { wenn: { merk: { verrat: true } }, sagt: 'Du hast es ihnen gesagt. Fünfzehn Leute wollten eine Wurzelbehandlung.' },
        { wenn: { merk: { weiss: true } }, sagt: 'Psst. Für die bin ich jetzt ein Schauspieler. Einer von früher.' },
        { sagt: 'Ich bin nicht der, für den du mich hältst.', wahl: [{ text: 'Wer bist du denn?', weiter: 'beichte' }, { text: 'Ein Autogramm, bitte!', wenn: { einmal: 'weltlauf-autogramm' }, sagt: 'Er seufzt und unterschreibt. Man kann es nicht lesen. Umso besser.', wirkung: { gib: { 'weltlauf-autogramm': 1 }, einmal: 'weltlauf-autogramm' } }, { text: 'Klar. Schönen Tag.' }] },
        { id: 'beichte', nur: true, sagt: '„Herbert. Zahnarzt aus Wuppertal. Ich hab nur eine Kappe aufgesetzt, und plötzlich rannten alle.“', wirkung: { merke: { weiss: true } }, wahl: [
          { text: 'Dein Geheimnis ist sicher', sagt: 'Er drückt dir einen Gutschein in die Hand. „Vom Hotel. Die denken das auch.“', wirkung: { gib: { 'weltlauf-gutschein': 1 }, ruf: { personal: 2 }, flag: { 'weltlauf-h-promi-schutz': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-promi' } } },
          { text: 'Ich hab da so einen Zahn …', wirkung: { laune: 5, erholung: 2 }, sagt: '„Weniger Bowle.“ Er hat nicht mal hingesehen.' }] }] },
    { id: 'weltlauf-paparazzo', name: 'Hobbyfotograf', n: 5, versatz: 12, look: { hand: 'kamera' }, tag: auftritt({ runde: ['lobby-palace.eingang', 'platz-lobby-west', 'pool-palace', 'gavina'], takt: 20, wenn: waehrend('promi'), tut: 'jagt ein Gerücht' }),
      nah: [{ wenn: { zustand: 'weltlauf-beruehmt' }, r: 6, kommt: true, bleibt: 5, sagt: ['HIER! HIER HERSCHAUEN!', 'Noch eins! Mit Handtuch!'], einmal: 'besuch', wirkung: { effekt: { art: 'blitzt' }, 'weltlauf-trubel': 6 } }, { wenn: { traegt: { tag: 'sonnenbrille' } }, r: 3.5, sagt: ['Brille … Moment mal.', 'Bist DU es?'], einmal: 'tag', wirkung: { effekt: { art: 'blitzt', ms: 250 } } }, { r: 3, sagt: ['Hast du ihn gesehen?', 'Angeblich war er am Pool!'], einmal: 'tag' }],
      plausch: [['Ist er das?', 'Das ist der Hausmeister.'], ['Ich hab ihn von hinten!', 'Das ist ein Schirm.']],
      rede: [{ sagt: 'Wo ist er? Ich hab eine Speicherkarte voll mit Kellnern.', wahl: [
        { text: 'Herberts Versteck verraten (500 Sats)', wenn: { merk: { 'weltlauf-promi.weiss': true, 'weltlauf-promi.verrat': false } }, sagt: '„Der mit der Kappe?!“ Sie rennen los. Es klimpert.', wirkung: { sats: 500, ruf: { personal: -3 }, merkeBei: { 'weltlauf-promi': { verrat: true } }, flag: { 'weltlauf-h-promi-verrat': true }, flagWeg: 'weltlauf-h-promi-schutz', laune: -2 } },
        { text: 'Das Autogramm verkaufen (300 Sats)', wenn: { hat: 'weltlauf-autogramm' }, kostet: { 'weltlauf-autogramm': 1 }, sagt: '„Man kann es nicht lesen!“ Er ist begeistert.', wirkung: { sats: 300, laune: 3 } },
        { text: 'Ich bin es selbst', wenn: { einmal: 'weltlauf-ichbins' }, chance: { kunst: 'bluff', basis: 0.15, traegt: { sonnenbrille: 0.4, schick: 0.15 }, zustand: { betrunken: 0.1, voll: -0.1 } }, wirkung: { einmal: 'weltlauf-ichbins' }, gut: { sagt: '„ICH WUSSTE ES!“ Es blitzt aus fünf Richtungen.', wirkung: { zustand: { 'weltlauf-beruehmt': 180 }, effekt: [{ art: 'blitzt' }, { art: 'jubelt', r: 5 }], 'weltlauf-stimmung': 8, tagebuch: 'Für einen Prominenten gehalten worden. Nicht widersprochen.' } }, schlecht: { sagt: 'Er sieht dich lange an. „Nein.“', wirkung: { laune: -3 } } },
        { text: 'Der Kellner war es.', sagt: 'Zehn Minuten später gibt der Kellner Autogramme.', wirkung: { laune: 3, dauert: 10 } }] }] },
  ],
  zustaende: { 'weltlauf-beruehmt': { name: 'Berühmt', art: 'gut', wirkt: { laune: 5, 'weltlauf-trubel': 22 }, warte: 0.5, tagebuch: 'Berühmt gewesen. Für drei Stunden.', sprueche: { christian: ['Fotos ab jetzt nur gegen Honorar.'], hildegard: ['Warum gucken die alle? Hab ich was im Gesicht?'], micha: ['Auf der Raubkopie steh ich als Regisseur.'], viktor: ['Von hinten bitte. Nur von hinten.'], alle: ['Ich heiße heute anders.'] } } },
  dinge: { 'weltlauf-autogramm': { name: 'Autogramm', text: 'Unleserlich. Jemand zahlt bestimmt dafür.', stapel: 3, zeichen: 'karte' } },
  orte: { 'first-wine': { zugang: [{ wenn: { eins: [{ nicht: waehrend('promi') }, { band: 'gold' }, { zustand: 'weltlauf-beruehmt' }, { merk: { 'weltlauf-promi.weiss': true } }] }, sonst: 'Heute geschlossene Gesellschaft. Angeblich sitzt da jemand.' }] } },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-promi', name: 'Herberts Geheimnis', text: 'Zahnarzt. Wuppertal. Kappe.', hinweis: 'Wenn alle einen Prominenten suchen: den fragen, der keiner sein will.', geheim: true }] } },
  post: [{ id: 'promi-schutz', wenn: { flag: 'weltlauf-g-promi-schutz' }, text: 'Ein Umschlag ohne Absender: „Danke für nichts. Also für das Nichtssagen. H.“ Darin: Sats und Zahnseide.', wirkung: { sats: 600, laune: 5 } }, { id: 'promi-verrat', wenn: { flag: 'weltlauf-g-promi-verrat' }, text: 'Das Hotel schreibt: „Diskretion ist bei uns inklusive. Das galt auch für Sie.“', wirkung: { laune: -4, ruf: { personal: -1 } } }],
  sprueche: [{ wenn: waehrend('promi'), wer: 'christian', sagt: 'Gerüchte kaufen, Fakten verkaufen.' }, { wenn: waehrend('promi'), wer: 'ramona', sagt: 'Wenn der Promi im Shop ist, war ich zuerst da.' }],
  ende: { 'weltlauf-promi': { text: 'Das Gerücht ist weitergezogen. Es soll jetzt am Flughafen sein.' } },
};

// ---------- Sternschnuppennacht: das Fernrohr am Rettungsturm, ein Wunsch je Nacht, der am Morgen ankommt ----------
const KLARNACHT = waehrend('sternschnuppen');
const schnuppen = {
  ereignisse: [{ id: 'weltlauf-sternschnuppen', name: 'Sternschnuppennacht', schnuppen: true, chance: 0.18, um: '22:00', dauer: 110, wenn: { wetter: 'klar' }, text: 'Durchsage: „Heute Nacht Sternschnuppen. Wir machen am Strand das Licht aus.“', tagebuch: 'Sternschnuppennacht am Strand.', wirkung: { ton: TON.durchsage },
    darin: [{ id: 'weltlauf-schnuppe', name: 'Eine Sternschnuppe', n: [5, 8], dauer: 5, text: 'Eine Sternschnuppe!', wirkung: [{ wenn: { draussen: true }, wirkung: { ton: TON.schnuppe, effekt: [{ art: 'blitzt', farbe: '#cfe2ff', ms: 420 }, { art: 'steigt', was: 'stern', gruppe: true, n: 6 }] } }, { wenn: { ort: 'tag:strand' }, wirkung: { 'weltlauf-stimmung': 3, laune: 2 } }] }] }],
  figuren: [
    { id: 'weltlauf-sterngucker', name: 'Sterngucker', n: 9, versatz: 15, look: {}, tag: [{ von: '05:30', weg: true }, { von: '21:50', ort: 'rettungsturm', haltung: 'liegt', wenn: KLARNACHT, tut: 'zählt Sternschnuppen' }, { von: '23:52', weg: true }], nah: [{ r: 2, sagt: ['Psst. Da oben.', 'Vier. Nein, das war ein Flugzeug.', 'Nicht auf die Finger treten.'], einmal: 'tag' }], plausch: [['Was hast du dir gewünscht?', 'Sag ich nicht. Eine Liege.'], ['Das war eine!', 'Das war mein Handy.']] },
    { id: 'weltlauf-astronom', name: 'Frau Dr. Lenz', zeigName: true, look: { haar: '#E8E0D0', hemd: '#345CA0', kurz: false, brille: true, hand: 'buch' }, tag: [{ von: '05:30', weg: true }, { von: '21:55', ort: 'rettungsturm', platz: 'turm', wenn: KLARNACHT, tut: 'erklärt den Himmel' }, { von: '23:52', weg: true }],
      nah: [{ r: 3.5, sagt: 'Bitte kein Licht. Auch kein inneres.', einmal: 'tag' }], rede: [{ sagt: ['Sternschnuppen sind Staub, so groß wie ein Brötchenkrümel. Trotzdem wünschen sich alle was.', 'Der da oben? Jupiter. Der daneben? Der Leuchtturm.'], wahl: [{ text: 'Wann kommt die nächste?', sagt: 'Bald. Schauen Sie durchs Fernrohr, wenn es so weit ist. Dann wirkt es. Sagt meine Mutter.' }, { text: 'Danke.' }] }] },
  ],
  punkte: [{ id: 'weltlauf-teleskop', karte: 'out', at: [124, 183], name: 'Fernrohr', bild: BILD('teleskop'), zeichen: 'stern', wenn: KLARNACHT, rede: [
    { wenn: { ereignis: 'weltlauf-schnuppe', einmal: 'weltlauf-wunsch' }, sagt: 'JETZT. Eine Sternschnuppe, quer durchs Bild. Wünsch dir was.', wahl: [
      ['Eine Liege in Reihe eins', 'liege', 'Kurz ist alles still. Dann lacht irgendwo eine Möwe.'], ['Plus 70 Prozent', 'kurs', 'Sie glüht noch einmal auf. Bullisch.'], ['Morgen kein Kater', 'kater', 'Ein bescheidener Wunsch. Und ein großer.'], ['Dass der Urlaub nie aufhört', 'urlaub', 'Einer der Sterngucker seufzt. „Den hatte ich auch.“']]
      .map(([text, w, sagt]) => ({ text, sagt, wirkung: { einmal: 'weltlauf-wunsch', flag: { [`weltlauf-h-wunsch-${w}`]: true }, sammle: { 'weltlauf-momente': 'weltlauf-m-wunsch' }, 'weltlauf-stimmung': 8, tagebuch: 'Sich etwas gewünscht. Verraten wird es nicht.' } })) },
    { wenn: { nicht: { einmal: 'weltlauf-wunsch' } }, sagt: 'Der Wunsch ist raus. Mehr als einer pro Nacht geht nicht. Himmlische Hausordnung.' },
    { sagt: ['Der Saturn. Mit Ring. Oder ein Fleck auf der Linse.', 'Der Mond. Man sieht jeden Krater. Und keinen einzigen Engländer.'], wirkung: { 'weltlauf-stimmung': 1 }, wahl: [{ text: 'Auf eine Sternschnuppe warten', sagt: 'Dranbleiben. Es kommen heute noch welche.', dauert: 5 }, { text: 'Weitergehen' }] }] }],
  zustaende: { 'weltlauf-sternennacht': { name: 'Sternennacht', art: 'gut', wenn: { ...KLARNACHT, draussen: true }, wirkt: { 'weltlauf-stimmung': 6, erholung: 4, 'weltlauf-heimweh': -4 }, sicht: { hell: 0.9, saett: 0.9 }, sprueche: { alle: ['Da! Nein. Doch. Da!'], christian: ['Ich wünsch mir was mit sieben Nullen.'], hildegard: ['Zieh dir was über, die Sterne wärmen nicht.'], micha: ['Die Auflösung ist besser als auf der PS3.'] } } },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-wunsch', name: 'Etwas gewünscht', text: 'Staub, so groß wie ein Brötchenkrümel.', hinweis: 'In einer Sternschnuppennacht im richtigen Augenblick ans Fernrohr.', geheim: true }] } },
  nacht: [{ wenn: { flag: 'weltlauf-h-wunsch-kater' }, wirkung: { setze: { kater: 0 }, tagebuch: 'Kein Kater. Die Sternschnuppe hat geliefert.' } }],
  post: [
    { id: 'wunsch-liege', wenn: { flag: 'weltlauf-g-wunsch-liege' }, text: 'Vor der Tür: ein frisches Handtuch und ein Zettel vom Poolboy. „Reihe eins. Hab nichts gesagt.“', wirkung: { gib: { handtuch: 1 }, zustand: { 'weltlauf-ausgeruht': 180 }, 'weltlauf-stimmung': 5 } },
    { id: 'wunsch-kurs', wenn: { flag: 'weltlauf-g-wunsch-kurs' }, text: 'Ein Kontoauszug: plus 70 Prozent. Auf sehr wenig.', wirkung: { sats: 700, laune: 5 } },
    { id: 'wunsch-urlaub', wenn: { flag: 'weltlauf-g-wunsch-urlaub' }, text: 'Ein Brief vom Himmel oder vom Hotel: „Ihr Urlaub geht weiter. Vorerst.“', wirkung: { 'weltlauf-stimmung': 12, 'weltlauf-heimweh': -20 } }],
  ende: { 'weltlauf-sternschnuppen': { text: 'Am Strand geht das Licht wieder an. Alle blinzeln.' } },
};

export default vereine(reisebus, shuttle, jga, hochzeit, promi, schnuppen);
