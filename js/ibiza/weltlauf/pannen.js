// Ibiza-Welt, Paket „weltlauf“, Punkt 31, zweiter Teil: Ereignisse, die etwas kaputt machen oder verschieben. Stromausfall, Feueralarm,
// Poolsperrung, Wespenplage, Sandsturm, Magenverstimmung, Streik der Animation, Fluglotsenstreik. Alle gewürfelt (chance je Urlaubstag).
// Jeder Block: Ansage, Figuren, sichtbare Änderung an Orten, geänderte Zugänge und Karten, Mitmachen mit Folge, Nachwirkung am nächsten Tag.
import { BILD, TON, INNEN, auftritt, gross, jeTag, lief, klangAn, zugangAn, orteDerArt, orteMitTag, vereine } from './hilfe.js';

const waehrend = id => ({ ereignis: `weltlauf-${id}` }), ohne = id => ({ nicht: waehrend(id) });
const HILFE = { zaehle: 'weltlauf-geholfen' };
const moment = (id, name, text, hinweis, x) => ({ 'weltlauf-momente': { eintraege: [{ id: `weltlauf-m-${id}`, name, text, hinweis, ...x }] } });

// ---------- Stromausfall: innen dunkel, Kerzen auf den Tischen, Bildschirme und Kühlung aus, drei Hebel im Personalgang ----------
const SA = waehrend('stromausfall'), AUS = { ...SA, einmal: 'weltlauf-hebel' }, HEBEL = ['Eis', 'Licht', 'Nicht anfassen'];
const heuteHebel = k => jeTag(HEBEL, k, 'hebel');
const strom = {
  ereignisse: [{ id: 'weltlauf-stromausfall', name: 'Stromausfall', ohneStrom: true, sperrt: { grund: 'Stromausfall', orte: ['spa', 'gym'], pausiert: ['gastro-spiel', 'gastro-quiz', 'gastro-boxen', 'gaeste-quiz', 'strand-show-musical', 'strand-show-gaeste', 'strand-show-karaoke'] }, chance: 0.16, von: ['18:45', '22:15'], dauer: 45, text: 'Stromausfall! Irgendwo sagt jemand: „Das war ich nicht.“', tagebuch: 'Stromausfall. Kerzen, warmes Bier, erstaunlich gute Gespräche.', wirkung: [{ wirkung: { ton: TON.klack, effekt: { art: 'blende', gruppe: true, ms: 1500 } } }, { wenn: { ereignis: 'gastro-spiel' }, wirkung: { ruf: { englaender: -1 }, sagt: 'Mitten im Spiel. Aus dem Xtra Time kommt ein Schrei.' } }] }],
  zustaende: {
    'weltlauf-dunkel': { name: 'Stromausfall', art: 'schlecht', wenn: { ...AUS, draussen: false }, wirkt: { 'weltlauf-trubel': -12, 'weltlauf-stimmung': 4 }, tempo: 0.8, warte: 1.3, tipp: 0.3, sicht: { hell: 0.52, saett: 0.6, kontrast: 1.1 }, klang: { dumpf: 0.15 },
      sprueche: { alle: ['Wer hat mich da gerade angefasst?', 'Kerzen. Fast romantisch. Fast.'], christian: ['Kalte Wallet, warmes Bier. Verkehrte Welt.'], micha: ['Ohne Strom ist eine PS3 nur ein Karton.'], hildegard: ['Früher hatten wir das jeden Abend. Und Rommé.'], viktor: ['Im Dunkeln ist alles gleich. Auch das Wasser.'], ramona: ['Die Kasse geht nicht. DIE KASSE GEHT NICHT.'] } },
    'weltlauf-notlicht': { name: 'Notstrom', art: 'gut', wenn: { ...SA, draussen: false, nicht: { einmal: 'weltlauf-hebel' } }, sicht: { hell: 0.85 }, wirkt: { laune: 4 } },
  },
  orte: [klangAn(INNEN, [{ vor: true, wenn: SA, rauschen: { laut: 0.14, hoch: 200, tief: 700, welle: 0.4 } }]), klangAn(['the-stage', 'gavina', 'xtra-time-terrasse'], [{ vor: true, wenn: SA, rauschen: { laut: 0.2, hoch: 250, tief: 1100, welle: 0.5 } }]),
    zugangAn(['spa', 'gym'], [{ wenn: ohne('stromausfall'), sonst: 'Ohne Strom bleibt hier zu. Das Laufband würde sowieso nur stehen.' }])],
  figuren: [
    { id: 'weltlauf-elektriker', name: 'Manolo, Haustechnik', zeigName: true, tags: ['personal'], look: { hemd: '#345CA0', hose: '#345CA0', kurz: false, hut: 'kappe', hand: 'schluessel' }, tag: auftritt({ runde: ['lobby-palace.rezeption', 'personal.gang', 'lobby-palace.salinas'], takt: 12, wenn: SA, tut: 'sucht die Sicherung' }),
      nah: [{ wenn: { nicht: { einmal: 'weltlauf-hebel' } }, r: 4, sagt: 'Du warst das! Mit dem Hebel!', einmal: 'tag', wirkung: { laune: 3 } }, { r: 3, sagt: ['Wer hat hier einen Föhn im Bad?', 'Gleich. Eine Minute. Oder zehn.'], einmal: 'tag' }], plausch: [['Welche Sicherung?', 'Die alte.'], ['Hast du eine Lampe?', 'Die braucht Strom.']],
      rede: [{ wenn: { nicht: { einmal: 'weltlauf-hebel' } }, sagt: 'Der halbe Flügel hat wieder Licht. Ich sage, ich war es. Einverstanden?', wahl: [{ text: 'Einverstanden.', sagt: 'Er zwinkert. Man sieht es kaum.', wirkung: { ruf: { personal: 1 } } }, { text: 'Auf keinen Fall.', sagt: 'Er seufzt. „Dann waren wir es.“' }] },
        { sagt: 'Der Kasten hängt im Personalgang, hinter der Rezeption. Drei Hebel. Einer ist heute richtig.', wahl: [
          { text: 'Dosenbier geben', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast kein Dosenbier.', kostet: { dosenbier: 1 }, sagt: k => `Er trinkt, wischt sich den Mund und flüstert: „Heute ist es ‚${heuteHebel(k)}‘. Aber das weißt du nicht von mir.“`, wirkung: { ruf: { personal: 1 }, merke: { tipp: true } } },
          { text: 'Und wenn man den falschen nimmt?', sagt: 'Dann riecht es kurz. Danach riecht man nichts mehr.' }, { text: 'Viel Erfolg.' }] }] },
    { id: 'weltlauf-kerzenkellner', name: 'Kellner mit Kerzen', n: 4, versatz: 3, tags: ['personal', 'kellner'], look: { hemd: '#28282F', hand: 'tablett' }, tag: auftritt({ runde: ['lobby-palace.bar', 'lobby-palace.salinas', 'la-sal.tische-ost', 'la-sal.tische-fenster'], takt: 10, wenn: SA, tut: 'verteilt Kerzen' }),
      nah: [{ r: 2.5, sagt: ['Vorsicht, heiß.', 'Die Karte lese ich Ihnen vor.', 'Candle-Light. Inklusive.'], einmal: 'tag' }], rede: [{ sagt: 'Das Eis schmilzt. An der Bar darf man helfen.', wahl: [{ text: 'Wir helfen.', tun: { karte: 'weltlauf-notbar' } }, { text: 'Danke.' }] }] },
  ],
  punkte: [
    ...[['a', 'lobby-palace.salinas'], ['b', 'la-sal.tische-fenster'], ['c', 'la-sal.tische-ost'], ['d', 'xtra-time.tische'], ['e', 'xtra-time.nischen'], ['f', 'lobby-palace.sitzgruppe']].map(([x, ort]) => ({ id: `weltlauf-kerze-${x}`, ort, platz: 'tisch', jede: true, passiv: true, bild: BILD('kerze'), wenn: SA })),
    { id: 'weltlauf-notbar', ort: 'lobby-palace.bar', platz: 'theke', i: 9, name: 'Alles muss raus', zeichen: 'glas', wenn: SA, tun: { karte: 'weltlauf-notbar' } },
    { id: 'weltlauf-sicherung', karte: 'personal', at: [12, 11], name: 'Sicherungskasten', bild: BILD('sicherung'), zeichen: 'hand', wenn: SA, rede: [
      { wenn: { nicht: { einmal: 'weltlauf-hebel' } }, sagt: 'Der Kasten summt zufrieden. Nicht mehr anfassen.' },
      { sagt: 'Drei Hebel. Beschriftet mit „Eis“, „Licht“ und „Nicht anfassen“. Alle drei stehen auf Aus.', wahl: [...HEBEL.map(h => ({ text: `„${h}“ umlegen`,
        wirkung: [{ wenn: k => heuteHebel(k) === h, wirkung: { einmal: 'weltlauf-hebel', sats: 400, ruf: { personal: 4 }, flag: { 'weltlauf-h-strom': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-strom' }, ton: TON.summen, effekt: { art: 'blitzt', ms: 300 }, ...HILFE, tagebuch: 'Den Strom wieder angeschaltet. Mit dem richtigen Hebel.' } }, { wenn: k => heuteHebel(k) !== h, wirkung: { laune: -4, erholung: -3, pegel: -10, ton: 'knall', effekt: [{ art: 'blitzt', farbe: '#9fd0ea' }, { art: 'bebt', gruppe: true }, { art: 'steigt', was: 'rauch', gruppe: true }] } }],
        sagt: k => (heuteHebel(k) === h ? 'Klack. Es summt. Irgendwo jubelt ein Kühlschrank.' : 'Es knallt. Die Haare stehen. Falscher Hebel.') })), { text: 'Finger weg' }] }] },
    { id: 'weltlauf-tauende-minibar', ort: '@zimmer', platz: 'minibar', name: 'Tauende Minibar', zeichen: 'tropfen', wenn: { ...SA, einmal: 'weltlauf-minibar' }, rede: [{ sagt: 'Die Minibar tropft. Drei Dosen, zwei Schokoriegel, eine Entscheidung.', wahl: [
      { text: 'Alles einpacken und runter an die Bar', sagt: 'Im Dunkeln, durchs Treppenhaus, mit Tasche.', wirkung: { einmal: 'weltlauf-minibar' }, tun: { aktivitaet: 'weltlauf-minibar' } },
      { text: 'Alles sofort essen und trinken', sagt: 'Es dauert elf Minuten. Es war nicht schön, aber gründlich.', wirkung: { einmal: 'weltlauf-minibar', satt: 26, pegel: 20, laune: 6, dauert: 11, flag: { 'weltlauf-h-minibar-leer': true } } },
      { text: 'Tür zu und hoffen', sagt: 'Hoffnung kühlt nicht.', wirkung: { einmal: 'weltlauf-minibar', flag: { 'weltlauf-h-minibar-zu': true } } }] }] },
  ],
  aktivitaeten: { 'weltlauf-minibar': { form: 'weg', name: 'Die Minibar retten', text: 'Kalte Dosen an die Bar bringen, solange sie kalt sind. Draußen wartet Eis. Angeblich.', start: { gib: { dosenbier: 3 } }, ziel: 'lobby-palace.bar', sek: 200, traegt: { form: 'tasche', farbe: '#9fd0ea' }, tempo: 0.9,
    geschafft: { ruf: { englaender: 4, personal: 1 }, sats: 300, laune: 8, flag: { 'weltlauf-h-minibar': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-minibar' }, effekt: { art: 'jubelt', gruppe: true, r: 8 }, tagebuch: 'Die Minibar gerettet. Die letzten kalten Dosen der Insel.' }, geschafftText: 'Drei kalte Dosen. Die Bar applaudiert im Dunkeln.', abbruch: { laune: -2, sagt: 'Jetzt ist alles lauwarm. Auch die Stimmung.' } } },
  karten: { 'weltlauf-notbar': { name: 'Alles muss raus', text: 'Bei Kerzenlicht. Was schmilzt, geht aufs Haus.', ort: 'lobby-palace.bar', ai: true, warte: 1, ruf: 'personal', art: 'bar', platz: 'theke', posten: [
    { id: 'weltlauf-schmelzeis', name: 'Eis, alle Sorten, sofort', text: 'Neun Kugeln. Es eilt.', dauert: 11, wirkung: { satt: 20, laune: 8, sonne: -6 }, sagt: 'Eine Farbe. Früher waren es neun.' },
    { id: 'weltlauf-warmbier', name: 'Warmes Bier', text: 'Die Engländer nennen es Zuhause.', wirkung: { pegel: 12, laune: -2, ruf: { englaender: 1 } } },
    { id: 'weltlauf-kerzenwein', name: 'Wein bei Kerzenlicht', text: 'Welcher, sieht man nicht.', wirkung: { pegel: 14, laune: 5, 'weltlauf-stimmung': 6 } },
    { id: 'weltlauf-letzteeis', name: 'Die letzten Eiswürfel', text: 'Zwölf Stück. In den Nacken oder ins Glas.', wirkung: { sonne: -15, erholung: 4 }, sagt: 'In den Nacken. Gute Wahl.' }] } },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-strom', name: 'Der richtige Hebel', text: 'Einer von dreien. Jeden Tag ein anderer.', hinweis: 'Bei Stromausfall hinter die Rezeption. Eigentlich verboten.', geheim: true }, { id: 'weltlauf-m-minibar', name: 'Minibar gerettet', text: 'Die letzten kalten Dosen der Insel.', hinweis: 'Bei Stromausfall ist im Zimmer etwas in Not.' }] } },
  post: [
    { id: 'strom', wenn: { flag: 'weltlauf-g-strom' }, text: 'Zettel, verschmiert: „Wir waren es beide. Manolo.“ Daran klebt ein Gutschein.', wirkung: { gib: { 'weltlauf-gutschein': 1 }, laune: 4 } },
    { id: 'minibar-leer', wenn: { flag: 'weltlauf-g-minibar-leer' }, text: 'Rechnung Minibar: „Alles. 350 Sats. Respekt.“', wirkung: { sats: -350, laune: -2 } },
    { id: 'minibar-zu', wenn: { flag: 'weltlauf-g-minibar-zu' }, text: 'Hinweis: „Unter Ihrer Minibar steht ein See. Bitte nicht darin baden.“', wirkung: { laune: -3, nass: 20 } },
    { id: 'minibar', wenn: { flag: 'weltlauf-g-minibar' }, text: 'Ein Dosenbier vor der Tür, sehr kalt. Dabei ein Zettel: „CHEERS MATE.“', wirkung: { gib: { dosenbier: 2 }, laune: 4 } }],
  ende: { 'weltlauf-stromausfall': { text: 'Das Licht geht an. Alle klatschen. Wie nach der Landung.', wirkung: { ton: TON.summen, effekt: { art: 'blitzt', gruppe: true, ms: 250 } } } },
};

// ---------- Feueralarm: alle stehen in Bademänteln in drei Reihen, die Feuerwehr läuft durch die Lobby, das Buffet ist unbewacht ----------
const FA = waehrend('feueralarm'), HAEUSER = INNEN.filter(m => !['personal', 'dach-lobby'].includes(m));
export const ALARMGRUND = ['Toast auf Zimmer 2107', 'eine Wunderkerze auf einer Torte', 'ein Lockenstab im Handtuch', 'die Fritteuse, die sich langweilte', 'Räucherstäbchen gegen Mücken'];
const alarm = {
  ereignisse: [{ id: 'weltlauf-feueralarm', name: 'Feueralarm', sperrt: { grund: 'Feueralarm', orte: HAEUSER }, chance: 0.14, von: ['10:00', '19:00'], dauer: 35, text: 'Feueralarm! Alle zum Sammelplatz vor der Lobby. Bademantel reicht.', tagebuch: 'Feueralarm. Alle draußen, viele im Bademantel.', wirkung: { laune: -3, 'weltlauf-trubel': 25, ton: 'alarm', effekt: { art: 'bebt', gruppe: true } } }],
  // Von draußen kommt keiner hinein; wer drinnen ist, kommt überall hinaus (nur bedient wird nicht: k.ziel ist dann der Ort der Karte, nicht der Raum)
  orte: [zugangAn(HAEUSER, [{ wenn: { eins: [{ nicht: FA }, { ziel: INNEN, nicht: { raum: 'out' } }] }, sonst: 'Feueralarm. Erst raus, dann rein. In dieser Reihenfolge.' }]), klangAn([...INNEN, 'platz-lobby-west'], [{ vor: true, wenn: FA, musik: { bpm: 220, noten: [79, 79, 0, 73, 73, 0], form: 'square', laut: 0.3 } }])],
  schlangen: Object.fromEntries([62, 64, 66].map((y, i) => [`weltlauf-sammel-${i}`, { kopf: { karte: 'out', at: [51, y] }, ort: 'platz-lobby-west', ab: ['00:20', '00:29'], takt: 1, richtung: [1, 0], laenge: 8, abstand: 1.2 }])),
  figuren: [
    ...[0, 1, 2].map(i => ({ id: `weltlauf-bademantel-${i}`, name: 'Gast im Bademantel', n: 7, versatz: 2, look: { hemd: '#FFFFFF', hose: '#FFFFFF', ...(i === 1 && { hand: 'handtuch' }), ...(i === 2 && { hand: 'zeitung' }) }, tag: auftritt({ schlange: `weltlauf-sammel-${i}`, wenn: FA, tut: 'steht am Sammelplatz' }),
      nah: [{ wenn: { hat: 'weltlauf-torte' }, r: 3, sagt: 'Ist das … Torte? WOHER?', einmal: 'tag' }, { r: 2.5, sagt: ['Ich war gerade in der Sauna.', 'Unter dem Mantel ist nichts.', 'Haben Sie Toast gemacht?', 'Meine Liege! Wer passt auf die Liege auf?'], einmal: 'tag' }],
      plausch: [['Wer war das?', 'Immer 2107.'], ['Wo ist dein Mann?', 'Der duscht noch.'], ['Ist das eine Übung?', 'Es riecht nicht nach Übung.']],
      rede: [{ sagt: ['Ich stehe hier im Bademantel. Fragen Sie nicht, was ich gerade gemacht habe.', 'Letztes Mal war es Toast. Vorletztes Mal auch.'], wahl: [{ text: 'Dosenbier anbieten', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, sagt: 'Er weint fast. „Sie sind ein guter Mensch.“', wirkung: { ruf: { englaender: 2 }, laune: 4 } }, { text: 'Schicker Mantel.', wirkung: { laune: 1 } }] }] })),
    { id: 'weltlauf-zaehlerin', name: 'Frau Brandt', zeigName: true, tags: ['personal'], look: { haar: '#B5532E', hemd: '#F2C94C', hose: '#28282F', kurz: false, hand: 'klemmbrett' }, tag: auftritt({ ort: 'platz-lobby-west', wenn: FA, tut: 'zählt durch' }),
      nah: [{ r: 5, sagt: ['Stehen bleiben! Ich zähle!', 'Zweiundzwanzig. Oder neunzehn.'], einmal: 'besuch' }],
      rede: [
        { wenn: { einmal: 'weltlauf-zaehlen' }, sagt: 'Vierhundert Gäste. Ich hab dreimal gezählt und vier Ergebnisse. Können Sie zählen?', wahl: [
          { text: 'Beim Zählen helfen', dauert: 10, chance: { basis: 0.65, zustand: { betrunken: -0.35, voll: -0.5, verkatert: -0.15 } }, wirkung: { einmal: 'weltlauf-zaehlen' }, gut: { sagt: '„Alle da. Bis auf den aus 2107.“ Sie stempelt eure Hand. Es ist eine Ehre.', wirkung: { ruf: { personal: 3 }, flag: { 'weltlauf-h-alarm': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-alarm' }, ...HILFE } }, schlecht: { sagt: 'Du hast dich selbst zweimal gezählt. Und eine Palme.', wirkung: { laune: -2 } } },
          { text: 'Ich weiß, wer es war', weiter: 'petze' }, { text: 'Ich zähle nur Liegen.', wirkung: { laune: 1 } }] },
        { id: 'petze', nur: true, sagt: '„Aha. Name?“ Der Stift liegt schon auf.', wahl: [
          { text: '„Micha. Er wollte Toast.“', sagt: 'Sie notiert es. Micha wird davon hören. Am Buffet. Laut.', wirkung: { ruf: { familie: -3, personal: 1 }, merkeBei: { 'familie-micha': { verpetzt: true } }, einmal: 'weltlauf-zaehlen' } },
          { text: '„Der Engländer mit dem Handtuch.“', sagt: '„Welcher?“ Guter Punkt.', wirkung: { ruf: { englaender: -2 }, einmal: 'weltlauf-zaehlen' } }, { text: '„Schon vergessen.“' }] },
        { sagt: 'Danke, ich hab jetzt eine Zahl. Ich bleibe bei der.' }] },
    { id: 'weltlauf-feuerwehrmann', name: 'Feuerwehr', bild: BILD('feuerwehr'), n: 3, versatz: 3, tags: ['weltlauf-feuerwehr'], tag: auftritt({ runde: ['vorfahrt-palace', 'lobby-palace.eingang', 'la-sal.buffet', 'lobby-palace.bar'], takt: 7, wenn: FA, tut: 'sucht den Rauch' }),
      nah: [{ r: 3, sagt: ['Haben Sie Rauch gesehen?', 'Zur Seite, bitte. Danke.'], einmal: 'tag' }], rede: [{ sagt: 'Vierter Einsatz diese Woche. Dreimal Toast. Wir nehmen inzwischen Butter mit.' }] },
  ],
  punkte: [...gross('weltlauf-loeschzug', 'feuerwehrauto', 4, [86, 58], { wenn: FA }),
    { id: 'weltlauf-sammelschild', karte: 'out', at: [53, 60], passiv: true, zeichne: { form: 'schild', farbe: '#3CA050', gross: 3.5 }, wenn: FA },
    { id: 'weltlauf-freies-buffet', ort: 'la-sal.buffet', platz: 'buffet', i: 28, name: 'Unbewachtes Buffet', zeichen: 'teller', wenn: { ...FA, einmal: 'weltlauf-freies-buffet' }, rede: [{ sagt: 'Niemand. Kein Kellner, keine Schlange. Nur ihr und eine ganze Torte. Irgendwo knarzt ein Funkgerät.', wahl: [
      { text: 'Torte mitnehmen', sagt: 'Eine halbe passt in die Tasche. Die andere Hälfte in euch.', wirkung: { einmal: 'weltlauf-freies-buffet', gib: { 'weltlauf-torte': 2 }, satt: 14, laune: 8, dauert: 4, flag: { 'weltlauf-h-torte': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-buffet' }, tagebuch: 'Beim Feueralarm allein am Buffet gewesen. Das vergisst man nicht.' } },
      { text: 'Brav rausgehen', sagt: 'Die Torte guckt euch nach.', wirkung: { einmal: 'weltlauf-freies-buffet', ruf: { personal: 1 } } }] }] }],
  wachen: [{ id: 'weltlauf-feuerwache', tags: ['weltlauf-feuerwehr'], orte: ['lobby-palace', 'la-sal'], wenn: FA, r: 5, frist: 1.8, pause: 40, ruft: 'Raus hier! Alarm!', folge: { sagt: 'Die Feuerwehr bringt euch raus. Mit Nachdruck und Helm.', wirkung: { versetze: { ort: 'platz-lobby-west', platz: 'treff' }, ruf: { personal: -1 }, laune: -2, tagebuch: 'Von der Feuerwehr hinausbegleitet worden. Zu Fuß.' } } }],
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-alarm', name: 'Durchgezählt', text: 'Alle da. Bis auf 2107.', hinweis: 'Beim Feueralarm am Sammelplatz helfen.' }, { id: 'weltlauf-m-buffet', name: 'Allein am Buffet', text: 'Das ganze La Sal. Für vier Minuten.', hinweis: 'Beim Feueralarm steht vorn keiner. Der Lieferhof ist auch eine Tür.', geheim: true }] } },
  post: [{ id: 'alarm', wenn: { flag: 'weltlauf-g-alarm' }, text: 'Eine Urkunde: „Brandschutzhelfer ehrenhalber.“ Unterschrift: Frau Brandt. Darunter noch eine Zahl, durchgestrichen.', wirkung: { ruf: { personal: 2 }, gib: { 'weltlauf-gutschein': 1 } } }, { id: 'torte', wenn: { flag: 'weltlauf-g-torte' }, text: 'Aushang als Kopie: „Vermisst: eine Torte. Zuletzt gesehen beim Alarm.“ Jemand hat ein Fragezeichen dahinter gemalt.', wirkung: { ruf: { personal: -1 }, laune: 2 } }],
  sprueche: [{ wenn: FA, wer: 'hildegard', sagt: 'Bademantel zu! Es gucken Leute.' }, { wenn: FA, wer: 'christian', sagt: 'Wenn alle rausrennen, muss man rein. Alte Regel.' }, { wenn: FA, wer: 'viktor', sagt: 'Wenn jetzt die Sprinkler angehen, bin ich weg.' }, { wenn: FA, wer: 'micha', sagt: 'Ich war das nicht. Diesmal nicht.' }],
  ende: { 'weltlauf-feueralarm': { text: k => `Entwarnung. Ursache: ${jeTag(ALARMGRUND, k, 'alarm')}.`, wirkung: { erholung: 2 } } },
};

// ---------- Poolsperrung ----------
const PS = waehrend('poolsperrung');
export const POOLGRUND = [['ein Gummikrokodil im Filter', 'Ein Krokodil aus Gummi. Es lächelt.'], ['ein Toupet im Abfluss', 'Es bewegt sich nicht. Gott sei Dank. Es ist ein Toupet.'], ['zu viel Chlor', 'Die Badehose des Tauchers war vorhin blau.'], ['eine ganze Pizza', 'Noch heiß in der Mitte. Fragen Sie nicht.'], ['drei Liegen auf dem Grund', 'Mit Handtuch. Reserviert.']];
const pool = {
  ereignisse: [{ id: 'weltlauf-poolsperrung', name: 'Poolsperrung', sperrt: { grund: 'Poolsperrung', orte: ['pool-palace'] }, chance: 0.14, von: ['10:45', '15:30'], dauer: 110, wenn: { wetter: 'klar' }, text: 'Durchsage: „Der Pool Palace ist bis auf Weiteres gesperrt. Bitte nicht fragen.“', tagebuch: 'Der große Pool war gesperrt. Niemand sagte, warum.', wirkung: { ton: TON.durchsage } }],
  orte: { 'pool-palace': { zugang: [{ wenn: { eins: [{ nicht: PS }, { nicht: { einmal: 'weltlauf-poolhilfe' } }] }, sonst: 'Gesperrt. Das ganze Becken samt Liegen. Hinter dem Band steht ein Taucher.', wer: 'weltlauf-taucher' }], klang: [{ vor: true, wenn: PS, rauschen: { laut: 0.18, hoch: 250, tief: 1200, welle: 0.4 } }] } },
  figuren: [
    { id: 'weltlauf-taucher', name: 'Taucher vom Haus', zeigName: true, tags: ['personal', 'poolboy'], look: { hemd: '#28282F', haar: '#28282F', brille: true }, tag: auftritt({ ort: 'pool-palace', im: 'wasser', wenn: PS, tut: 'taucht' }), nah: [{ r: 5, sagt: ['Blubb.', 'Ich seh was. Nein.'], einmal: 'besuch' }],
      rede: [{ wenn: { nicht: { einmal: 'weltlauf-poolhilfe' } }, sagt: 'Ihr zwei Minuten, ich zwei Stunden. Rein mit euch, der Pool gehört heute euch.' },
        { sagt: 'Da unten ist etwas. Es ist groß, es ist nicht von uns, und ich hab nur diese kleine Brille.', wahl: [
          { text: 'Reinspringen und helfen', wenn: { einmal: 'weltlauf-poolversuch' }, dauert: 2, zeige: 'immer', sperre: 'Heute springst du da nicht noch mal rein.', chance: { basis: 0.55, zustand: { betrunken: -0.25, voll: -0.45, erholt: 0.15 }, traegt: { badesachen: 0.2 } }, wirkung: { einmal: 'weltlauf-poolversuch', nass: 200, effekt: { art: 'spritzt', gruppe: true, n: 24, r: 2.4 } },
            gut: { sagt: k => `Ihr habt es. ${jeTag(POOLGRUND, k, 'pool')[1]}`, wirkung: { einmal: 'weltlauf-poolhilfe', ruf: { personal: 3 }, flag: { 'weltlauf-h-pool': true }, sammle: { 'weltlauf-momente': 'weltlauf-m-pool' }, 'weltlauf-stimmung': 6, ...HILFE, tagebuch: 'Den Pool gerettet. Mit angehaltener Luft.' } }, schlecht: { sagt: 'Ihr habt etwas. Es ist das Bein des Tauchers.', wirkung: { laune: -3 } } },
          { text: 'Tipp abgeben: ein Handtuch', sagt: '„Es ist IMMER auch ein Handtuch.“' }, { text: 'Weiter so.' }] }] },
    { id: 'weltlauf-ratlos', name: 'Ratloser Badegast', n: 6, versatz: 10, look: { hand: 'handtuch' }, tag: auftritt({ ort: 'pool-palace', wenn: PS, tut: 'steht am Absperrband' }), nah: [{ r: 3, sagt: ['Ich hab um sechs reserviert!', 'Es blubbert. Seit einer Stunde.', 'Angeblich ein Krokodil.'], einmal: 'tag' }], plausch: [['Was ist es?', 'Ich hab Zähne gesehen.'], ['Gehen wir ans Meer?', 'Da ist Sand.']] },
  ],
  punkte: [{ id: 'weltlauf-poolband', ort: 'pool-palace', platz: 'einstieg', jede: true, passiv: true, bild: BILD('absperrung'), wenn: PS }, ...[[43, 99], [53, 103], [42, 106], [56, 104]].map((at, i) => ({ id: `weltlauf-poolband-${i}`, karte: 'out', at, passiv: true, bild: BILD('absperrung'), wenn: PS }))],
  sammlungen: moment('pool', 'Den Pool gerettet', 'Es war nicht das, was alle dachten.', 'Wenn der große Pool gesperrt ist, dem Taucher helfen.'),
  post: [{ id: 'pool', wenn: { flag: 'weltlauf-g-pool' }, text: k => `Fundsache mit Schleife: „Fürs Rausholen.“ Gemeint ist ${jeTag(POOLGRUND, { l: { tag: k.l.tag - 1 } }, 'pool')[0]}. Es ist nur ein Foto davon. Glück gehabt.`, wirkung: { sats: 300, laune: 4 } }],
  sprueche: [{ wenn: PS, wer: 'viktor', sagt: ['Der Pool ist zu. Endlich hört hier jemand auf mich.', 'Gesperrt. Ein guter Tag.'] }, { wenn: PS, wer: 'christian', sagt: 'Ein Pool weniger. Das Angebot sinkt, die Liegen steigen.' }],
  ende: { 'weltlauf-poolsperrung': { text: k => `Der Pool ist wieder offen. Es war ${jeTag(POOLGRUND, k, 'pool')[0]}.` } },
};

// ---------- Wespenplage ----------
const WP = waehrend('wespen'), FALLE = { ...WP, einmal: 'weltlauf-falle' };
const STICH = { zustand: { 'weltlauf-gestochen': 160 }, laune: -6, zaehle: 'weltlauf-stich', effekt: { art: 'ruft', gruppe: true, text: 'AUA!' }, tagebuch: 'Von einer Wespe gestochen. Sie war zuerst da.' };
const wespen = {
  ereignisse: [{ id: 'weltlauf-wespen', name: 'Wespenplage', chance: 0.18, von: ['12:30', '18:00'], dauer: 80, wenn: { wetter: 'schoen' }, text: 'Wespen auf der Terrasse! Sie haben auch Halbpension.', tagebuch: 'Wespenplage auf der Terrasse. Sie mögen Marmelade. Und Limo. Und uns.' }],
  figuren: [
    { id: 'weltlauf-wespe', name: 'Wespenschwarm', bild: BILD('wespen'), n: 6, versatz: 8, tags: ['tier'], tag: auftritt({ runde: ['la-sal-terrasse', 'bossa', 'la-sal-terrasse', 'gavina'], takt: 15, wenn: WP, als: { bewegt: 'tanzt' }, tut: 'schwirrt' }),
      nah: [{ wenn: { einmal: 'weltlauf-falle', eins: [{ traegt: 'gastro-teller' }, { hat: 'weltlauf-torte' }, { hat: 'liegen-broetchen' }, { zustand: 'angeheitert' }] }, r: 6, kommt: true, bleibt: 7, sagt: 'Bssssssss!', einmal: 'besuch', wirkung: { zufall: [{ p: 0.4, wirkung: STICH }] } }, { wenn: { einmal: 'weltlauf-falle' }, r: 1.8, sagt: 'Bzz.', einmal: 'besuch', wirkung: { zufall: [{ p: 0.15, wirkung: STICH }] } }] },
    { id: 'weltlauf-wedler', name: 'Wedelnder Gast', n: 7, versatz: 12, look: { hand: 'zeitung' }, tag: auftritt({ ort: 'la-sal-terrasse', wenn: WP, als: { bewegt: 'jubelt' }, tut: 'wedelt' }), nah: [{ wenn: { zustand: 'weltlauf-gestochen' }, r: 4, sagt: 'Zwiebel! Es muss eine Zwiebel drauf!', einmal: 'tag' }, { r: 3, sagt: ['Nicht pusten! Das macht sie wütend!', 'Die sitzt auf meinem Schnitzel!', 'Ruhig bleiben! RUHIG BLEIBEN!'], einmal: 'tag' }], plausch: [['Ist sie weg?', 'Sie ist auf deinem Rücken.'], ['Einfach ignorieren.', 'Sie ignoriert mich nicht.']],
      rede: [{ wenn: { zustand: 'weltlauf-gestochen' }, sagt: 'Zeig her. Au. Ich hab eine halbe Zwiebel. Frag nicht, warum.', wahl: [{ text: 'Zwiebel drauf', sagt: 'Es brennt. Dann nicht mehr. Dafür riecht ihr jetzt nach Mett.', wirkung: { ende: 'weltlauf-gestochen', laune: 3, dauert: 3 } }, { text: 'Lieber leiden' }] }, { sagt: 'Mein Eis haben sie auch. Ich bin nur noch wegen der Aussicht hier.' }] },
  ],
  punkte: [{ id: 'weltlauf-marmelade', karte: 'out', at: [49, 44], name: 'Halbes Glas Marmelade', zeichen: 'hand', wenn: FALLE, rede: [{ sagt: 'Ein Glas Marmelade, halb voll, sehr beliebt. Man könnte eine Falle daraus machen.', wahl: [
    { text: 'Falle bauen', dauert: 10, chance: { basis: 0.6, zustand: { betrunken: -0.25, voll: -0.4, 'weltlauf-ausgeruht': 0.15 } }, gut: { sagt: 'Papier drauf, Loch rein, Abstand. Der ganze Schwarm zieht um. In Reihe eins.', wirkung: { einmal: 'weltlauf-falle', ruf: { personal: 2, familie: 1 }, sammle: { 'weltlauf-momente': 'weltlauf-m-wespen' }, flag: { 'weltlauf-h-wespen': true }, ...HILFE } }, schlecht: { sagt: 'Das Glas war offen. Eure Hand auch.', wirkung: STICH } },
    { text: 'Langsam rückwärts weggehen' }] }] },
    ...[[50, 42], [46, 46], [44, 48]].map((at, i) => ({ id: `weltlauf-wespentisch-${i}`, karte: 'out', at, passiv: true, bild: BILD('wespen'), wenn: FALLE }))],
  zustaende: { 'weltlauf-gestochen': { name: 'Gestochen', art: 'schlecht', wirkt: { laune: -5, erholung: -4 }, tempo: 0.9, tipp: 0.4, sicht: { rot: 0.2 }, sprueche: { alle: ['Es pocht.', 'Die Wespe hatte gute Laune. Jetzt hab ich keine.'], hildegard: ['Zwiebel drauf! Hört denn keiner zu?'], viktor: ['Und da sagen alle, das Wasser sei das Problem.'] } } },
  sammlungen: moment('wespen', 'Wespen umgesiedelt', 'Mit einem Glas Marmelade und sehr viel Mut.', 'Bei einer Wespenplage steht auf der Terrasse ein Glas.'),
  post: [{ id: 'wespen', wenn: { flag: 'weltlauf-g-wespen' }, text: 'Das La Sal dankt: ein frisches Glas Marmelade. Bitte nicht offen stehen lassen.', wirkung: { satt: 10, laune: 4, gib: { 'weltlauf-gutschein': 1 } } }],
  orte: { 'la-sal-terrasse': { klang: [{ vor: true, wenn: WP, musik: { bpm: 480, noten: [52, 53, 52, 51], form: 'sawtooth', laut: 0.12 }, rauschen: { laut: 0.25, hoch: 300, tief: 1800, welle: 0.6 } }] } },
  sprueche: [{ wenn: WP, wer: 'christian', sagt: 'Die essen mit und zahlen nichts. Respekt.' }, { wenn: WP, wer: 'ramona', sagt: 'Mein Parfüm war teuer. Die wissen das.' }],
  ende: { 'weltlauf-wespen': { text: 'Die Wespen sind satt. Sie kommen wieder.' } },
};

// ---------- Sandsturm: danach liegt bis zum Abend Sand auf der Anlage, und der Wind hat etwas freigelegt ----------
const SS = waehrend('sandsturm'), SAND = [[45, 94], [69, 91], [58, 95], [86, 70], [53, 110], [90, 184], [108, 184]], OFFEN = ['pool-palace', 'pool-ovalada', 'garten-palace', ...orteMitTag('strand'), ...orteDerArt('platz', 'poolbar')];
const nachSturm = k => lief('weltlauf-sandsturm')(k);
const sturm = {
  ereignisse: [{ id: 'weltlauf-sandsturm', name: 'Sandsturm', sperrt: { grund: 'Sandsturm', orte: ['pool-palace', 'pool-ovalada', 'volleyball', 'multisport', 'the-stage', 'strand-palace', 'bossa'] }, chance: 0.08, von: ['13:00', '18:00'], dauer: 45, wenn: { wetter: 'schoen' }, text: 'Der Himmel wird orange. Sandsturm! Alles, was nicht festgebunden ist, zieht um.', tagebuch: 'Sandsturm. Sand im Getränk, im Schuh, im Gespräch.', wirkung: [{ wenn: { draussen: true }, wirkung: { effekt: [{ art: 'fliegt', gruppe: true, was: 'handtuch', farbe: '#3F8EF5', n: 7, r: 7, pfuetze: false }, { art: 'bebt', gruppe: true }] } }] }],
  zustaende: {
    'weltlauf-sandig': { name: 'Sand in den Augen', art: 'schlecht', wenn: { ...SS, draussen: true, nicht: { traegt: { tag: 'sonnenbrille' } } }, wirkt: { laune: -8, erholung: -6 }, tempo: 0.75, tipp: 1, sicht: { saett: 0.7, hell: 0.95, farbton: -14, unscharf: 1, kontrast: 0.85 }, sprueche: { alle: ['Es knirscht. Zwischen den Zähnen.', 'Ich seh nichts. Ist das der Pool?'], hildegard: ['Mund zu und durch!'], viktor: ['Trocken ist es. Aber so hab ich das nicht gemeint.'], christian: ['Sand. Jemand hat hier zu viel gedruckt.'] } },
    'weltlauf-durchblick': { name: 'Durchblick', art: 'gut', wenn: { ...SS, draussen: true, traegt: { tag: 'sonnenbrille' } }, wirkt: { laune: 2 }, sicht: { saett: 0.8, farbton: -10 }, sprueche: { alle: ['Brille auf. Was für ein Sturm?'], ramona: ['Und ihr habt gesagt, die Brille sei zu groß.'] } },
  },
  orte: klangAn(OFFEN, [{ vor: true, wenn: SS, rauschen: { laut: 0.85, hoch: 350, tief: 1700, welle: 0.35 } }]),
  figuren: [{ id: 'weltlauf-schirmjaeger', name: 'Poolboy auf Schirmjagd', n: 4, versatz: 4, tags: ['personal', 'poolboy'], look: { hemd: '#FFFFFF', hand: 'schirm', handFarbe: '#E0634C' }, tag: auftritt({ runde: ['pool-palace', 'platz-lobby-west', 'bossa', 'xtra-time-terrasse'], takt: 6, wenn: SS, als: { bewegt: 'jubelt' }, tut: 'jagt Schirme' }), nah: [{ r: 4, sagt: ['DER SCHIRM! HALTET DEN SCHIRM!', 'Drinnen bleiben! Oder mitrennen!'], einmal: 'besuch' }], plausch: [['Wie viele fehlen?', 'Alle.']],
    rede: [{ sagt: 'Neunundfünfzig Schirme! Der hier wollte aufs Festland!', wahl: [{ text: 'Einen Schirm fangen', wenn: { einmal: 'weltlauf-schirm' }, dauert: 5, zeige: 'immer', sperre: 'Deiner steht schon wieder.', chance: { basis: 0.5, traegt: { sonnenbrille: 0.3 }, zustand: { betrunken: -0.2, voll: -0.4 } }, wirkung: { einmal: 'weltlauf-schirm' }, gut: { sagt: 'Gefangen! Er zieht noch zwei Meter.', wirkung: { ruf: { personal: 2 }, sats: 100, ...HILFE } }, schlecht: { sagt: 'Der Schirm hat euch gefangen.', wirkung: { laune: -3, erholung: -3 } } }, { text: 'Rein hier!' }] }] }],
  punkte: [
    ...SAND.map((at, i) => ({ id: `weltlauf-sandhaufen-${i}`, karte: 'out', at, name: 'Sandverwehung', bild: BILD('sand'), zeichen: 'hand', klein: true, wenn: k => (nachSturm(k) || k.l.ereignisse.includes('weltlauf-sandsturm')) && k.s.einmal[`weltlauf-sand-${i}`] !== k.l.tag,
      tun: i % 2 ? { wirkung: { einmal: `weltlauf-sand-${i}`, erholung: -2, ruf: { personal: 1 }, dauert: 5, ...HILFE, zufall: [{ p: 0.4, wirkung: { sats: 80, sagt: 'Darunter klimpert es.' } }] }, sagt: 'Weggeschoben. Der Weg heißt wieder Weg.' } : { wirkung: { einmal: `weltlauf-sand-${i}`, gib: { 'weltlauf-muschel': 1 }, sammle: { 'entdecken-fund': 'weltlauf-fund-muschel', 'weltlauf-momente': 'weltlauf-m-sand' } }, sagt: 'Der Wind hat etwas freigelegt. Eine Muschel, mitten in der Anlage.' } }))],
  sammlungen: moment('sand', 'Was der Wind freilegt', 'Eine Muschel, wo kein Meer ist.', 'Nach einem Sandsturm die Haufen durchsehen.'),
  nacht: [{ wenn: lief('weltlauf-sandsturm'), wirkung: { erholung: -4, tagebuch: 'Sand im Bett. Woher auch immer.' } }],
  ende: { 'weltlauf-sandsturm': { text: 'Der Wind legt sich. Der Sand auch. Überallhin.' } },
};

// ---------- Magenverstimmung: Hände desinfizieren, Schonkost, Attest ----------
const MV = waehrend('magen'), SAUBER = 'weltlauf-desinfiziert', GRUMMEL = 'weltlauf-grummeln';
const magen = {
  ereignisse: [{ id: 'weltlauf-magen', name: 'Der Magen geht um', chance: 0.1, um: '08:15', dauer: 560, text: 'Aushang: „Der Magen geht um. Bitte Hände desinfizieren. Und Abstand vom Eiersalat.“', tagebuch: 'Der Magen geht um. Man grüßt mit dem Ellbogen.', wirkung: { ton: TON.durchsage } }],
  orte: zugangAn(['la-sal', 'sa-prunera'], [{ wenn: { eins: [{ nicht: MV }, { zustand: SAUBER }] }, sonst: 'Erst die Hände. Der Spender steht neben der Tür.' }]),
  figuren: [
    { id: 'weltlauf-bleich', name: 'Blasser Gast', n: 8, versatz: 10, look: { haut: '#E4E8C8' }, tag: auftritt({ runde: ['lobby-palace.lounge', 'lobby-palace.eingang', 'lobby-palace.sitzgruppe', 'platz-lobby-west'], takt: 9, wenn: MV, tut: 'sucht eine Toilette' }),
      nah: [{ wenn: { ohne: [SAUBER, GRUMMEL] }, r: 1.6, sagt: ['Entschuldigung. ENTSCHULDIGUNG.', 'Nicht jetzt.'], einmal: 'besuch', wirkung: { zufall: [{ p: 0.25, wirkung: { zustand: { [GRUMMEL]: 240 }, flag: { 'weltlauf-h-magen': true }, sagt: 'Dein Bauch macht ein Geräusch. Kein gutes.' } }] } }, { r: 3, sagt: ['Es war der Eiersalat.', 'Wo ist hier … ach, egal.', 'Bitte nicht zum Lachen bringen.'], einmal: 'tag' }], plausch: [['Geht es wieder?', 'Es ging nie weg.'], ['Der Fisch?', 'Ich hatte keinen Fisch.']] },
    { id: 'weltlauf-arzt', name: 'Dr. Sastre', zeigName: true, tags: ['personal'], look: { hemd: '#FFFFFF', hose: '#FFFFFF', kurz: false, brille: true, hand: 'tasche', handFarbe: '#8A5D36' }, tag: auftritt({ ort: 'lobby-palace.lounge', wenn: MV, tut: 'hält Sprechstunde' }), nah: [{ wenn: { zustand: GRUMMEL }, r: 4, sagt: 'Sie. Herkommen. Zunge raus.', einmal: 'tag' }, { r: 2.5, sagt: 'Der Nächste. Mit oder ohne Eiersalat?', einmal: 'tag' }],
      rede: [{ wenn: { zustand: GRUMMEL }, sagt: 'Eiersalat, ja? Immer der Eiersalat.', wahl: [{ text: 'Kohletabletten (150 Sats)', kostet: { sats: 150 }, pleite: '„Dann Zwieback. Der ist inklusive.“', sagt: 'Schwarz, trocken, wirkt.', wirkung: { ende: GRUMMEL, flagWeg: 'weltlauf-h-magen', laune: 3 } }, { text: 'Ich halte durch' }] },
        { sagt: 'Vierzig Patienten, eine Tasche. Was fehlt Ihnen?', wahl: [
          { text: 'Ein Attest gegen Animation', wenn: { einmal: 'weltlauf-attest', nicht: { hat: 'weltlauf-attest' } }, dauert: 5, zeige: 'immer', sperre: 'Eins reicht. Sagt der Arzt.', chance: { kunst: 'mitleid', basis: 0.5, zustand: { 'weltlauf-reizueberflutet': 0.4, verkatert: 0.2 }, ruf: { personal: 0.02 } }, wirkung: { einmal: 'weltlauf-attest' }, gut: { sagt: '„Verstehe ich.“ Er unterschreibt sofort. Man kann es nicht lesen, also gilt es.', wirkung: { gib: { 'weltlauf-attest': 1 } } }, schlecht: { sagt: '„Tanzen ist gesund.“ Er lügt nicht gut.', wirkung: { laune: -1 } } },
          { text: 'Nichts. Noch.', sagt: 'Er schreibt „noch“ auf.' }] }] },
  ],
  punkte: [
    ...[['a', 'out', [53, 47]], ['b', 'la-sal', [5, 6]], ['c', 'lobby-palace', [33, 5]], ['d', 'out', [164, 124]], ['e', 'sa-prunera', [23, 27]]].map(([x, karte, at]) => ({ id: `weltlauf-spender-${x}`, karte, at, name: 'Desinfektion', bild: BILD('spender'), zeichen: 'tropfen', wenn: MV, tun: { wirkung: { zustand: { [SAUBER]: 180 }, ton: 'tap' }, sagt: 'Kalt, glitschig, vernünftig. Die Tür geht jetzt auf.' } })),
    { id: 'weltlauf-schonkost', ort: 'lobby-palace.piacere', platz: 'theke', i: 1, name: 'Schonkost', zeichen: 'teller', wenn: MV, tun: { karte: 'weltlauf-schonkost' } }],
  karten: { 'weltlauf-schonkost': { name: 'Schonkost', text: 'Alles beige. Alles leise.', ort: 'lobby-palace.piacere', ai: true, warte: 1, ruf: 'personal', art: 'essen', platz: 'theke', posten: [
    { id: 'weltlauf-zwieback', name: 'Zwieback', text: 'Klingt lauter, als er schmeckt.', dauert: 5, wirkung: { satt: 14, laune: -1 }, sagt: 'Staubt.' }, { id: 'weltlauf-kamille', name: 'Kamillentee', text: 'Hilft. Sagt Hildegard. Also hilft es.', dauert: 10, wirkung: { ende: GRUMMEL, flagWeg: 'weltlauf-h-magen', erholung: 4 }, sagt: 'Warm. Ruhig da drin. Endlich.' },
    { id: 'weltlauf-salzstangen', name: 'Salzstangen und Limo ohne Sprudel', text: 'Das Menü der Kindheit.', wirkung: { satt: 10, laune: 5, 'weltlauf-heimweh': 4 }, sagt: 'Schmeckt nach schulfrei.' }] } },
  zustaende: {
    [SAUBER]: { name: 'Saubere Hände', art: 'gut', wirkt: { laune: 0.5 } },
    [GRUMMEL]: { name: 'Grummeln im Bauch', art: 'schlecht', wirkt: { satt: -10, laune: -8, erholung: -6 }, tempo: 1.2, warte: 1.1, sicht: { farbton: 18, saett: 0.8 }, tagebuch: 'Der Magen meldet sich. Dringend.', sprueche: { alle: ['Wo ist die nächste Toilette? Nur so.', 'Ich setz mich lieber nicht.'], hildegard: ['Kamillentee! Und kein Eiersalat!'], viktor: ['Meine M&Ms von 2019 hab ich besser vertragen.'], micha: ['Auf dem Klo ist wenigstens WLAN.'] } },
  },
  dinge: { 'weltlauf-attest': { name: 'Attest gegen Animation', text: 'Von Dr. Sastre. Unleserlich, also gültig. Rico muss es anerkennen.', stapel: 2, zeichen: 'karte' } },
  nacht: [{ wenn: { flag: 'weltlauf-h-magen' }, wirkung: { erholung: -14, satt: -10, tagebuch: 'Die Nacht zwischen Bett und Bad verbracht. Mehr Bad.' } }],
  post: [{ id: 'magen', wenn: { flag: 'weltlauf-g-magen' }, text: 'Das Hotel entschuldigt sich: ein Gutschein und eine Packung Zwieback. Der Eiersalat hat gekündigt.', wirkung: { gib: { 'weltlauf-gutschein': 1 }, satt: 12, laune: 5 } }],
  sprueche: [{ wenn: MV, wer: 'hildegard', sagt: 'Ich hab den Eiersalat gleich nicht gemocht.' }, { wenn: MV, wer: 'christian', sagt: 'Eiersalat. Hohes Risiko, keine Rendite.' }],
  ende: { 'weltlauf-magen': { text: 'Durchsage: „Der Magen geht nicht mehr um. Der Eiersalat auch nicht.“' } },
};

// ---------- Streik der Animation: Solidarität oder Streikbruch, Rico vergisst beides nicht (rede in themen.js) ----------
const ST = waehrend('streik');
const streik = {
  ereignisse: [{ id: 'weltlauf-streik', name: 'Streik der Animation', sperrt: { grund: 'Streik', ereignisse: ['gaeste-', 'strand-minidisco'] }, chance: 0.1, um: '10:30', dauer: 450, text: 'Die Animation streikt! Heute kein Ententanz. Man hört Vögel.', tagebuch: 'Die Animateure streikten. Es war sehr ruhig. Fast zu ruhig.', wirkung: { ton: 'pfeifen', 'weltlauf-trubel': -10 } }],
  orte: { 'the-stage': { zugang: [{ wenn: ohne('streik'), sonst: 'Streikposten: „Hier wird heute nicht getanzt.“', wer: 'weltlauf-streikposten' }], klang: [{ vor: true, wenn: ST, rauschen: { laut: 0.3, hoch: 400, tief: 2200, welle: 0.7 }, musik: { bpm: 120, noten: [72, 0, 72, 0, 72, 72, 72, 0], form: 'square', laut: 0.14 } }] } },
  umwelt: [{ wenn: { ...ST, ort: 'kind:pool' }, wirkt: { erholung: 4, 'weltlauf-trubel': -15 } }],
  figuren: [{ id: 'weltlauf-streikposten', name: 'Streikposten', n: 6, versatz: 8, tags: ['personal', 'animateur'], look: { hemd: '#F2994A', hand: 'schild', handFarbe: '#E0634C' }, tag: auftritt({ ort: 'gavina', wenn: ST, als: { bewegt: 'jubelt' }, tut: 'streikt' }), nah: [{ r: 4, sagt: ['MEHR LOHN! WENIGER ENTENTANZ!', 'Animiert euch doch selbst!', 'Was wollen wir? Pause! Wann? Jetzt!'], einmal: 'besuch' }], plausch: [['Wie lange noch?', 'Bis zum Mittagessen.'], ['Fehlt dir das Tanzen?', 'Kein bisschen. Doch. Nein.']],
    rede: [{ sagt: 'Elf Jahre Ententanz. Wissen Sie, was das mit den Armen macht?', wahl: [{ text: 'Mitlaufen und rufen', wenn: { einmal: 'weltlauf-demo' }, zeige: 'immer', sperre: 'Du bist heute schon heiser.', tun: { aktivitaet: 'weltlauf-demo' } }, { text: 'Ihr macht das gut.', wirkung: { ruf: { personal: 1 } } }, { text: 'Und wer macht Bingo?', sagt: 'Alle schweigen. Das Bingo tut ihnen auch leid.' }] }] }],
  punkte: [{ id: 'weltlauf-ersatz', ort: 'pool-palace', platz: 'sitz', name: 'Verwaistes Mikrofon', zeichen: 'musik', wenn: { ...ST, einmal: 'weltlauf-ersatz' }, rede: [{ sagt: 'Das Mikrofon der Animation. Es liegt einfach da. Dreißig Gäste gucken erwartungsvoll.', wahl: [
    { text: 'Den Ententanz anleiten (Streikbruch)', dauert: 10, chance: { basis: 0.45, zustand: { angeheitert: 0.2, betrunken: 0.1, voll: -0.3 }, wert: { laune: 0.002 } }, wirkung: { einmal: 'weltlauf-ersatz', flag: { 'weltlauf-h-streikbrecher': true }, ruf: { personal: -4 }, 'weltlauf-trubel': 15 }, gut: { sagt: 'Dreißig Leute sind Enten. Du bist der Chef der Enten.', wirkung: { sats: 600, ruf: { englaender: 3 }, laune: 8, effekt: [{ art: 'jubelt', gruppe: true, r: 10 }, { art: 'steigt', was: 'note', gruppe: true, n: 7 }], sammle: { 'weltlauf-momente': 'weltlauf-m-ente' }, tagebuch: 'Den Ententanz angeleitet. Während des Streiks. Das hat jemand gesehen.' } }, schlecht: { sagt: 'Bei „Schnabel“ hört das Wissen auf. Bei den Gästen auch die Geduld.', wirkung: { laune: -4 } } },
    { text: 'Das Mikro zu den Streikenden bringen', sagt: 'Am Theater wird es sofort lauter.', dauert: 5, wirkung: { einmal: 'weltlauf-ersatz', flag: { 'weltlauf-h-soli': true }, ruf: { personal: 2 }, effekt: { art: 'ruft', ort: 'the-stage', text: 'PAUSE!' } } }, { text: 'Liegen lassen' }] }] }],
  aktivitaeten: { 'weltlauf-demo': { form: 'dauer', name: 'Demo am Theater', text: 'Schild hoch. „Was wollen wir?“ „PAUSE!“', haltung: 'steht', min: 25, sek: 6, wenn: ST, sperre: 'Der Streik ist vorbei.', wirkt: { erholung: -14, laune: 14 }, ende: { einmal: 'weltlauf-demo', flag: { 'weltlauf-h-soli': true }, ruf: { personal: 3 }, sammle: { 'weltlauf-momente': 'weltlauf-m-demo' }, ...HILFE, tagebuch: 'Für weniger Ententanz demonstriert. Heiser, aber stolz.' } } },
  sammlungen: { 'weltlauf-momente': { eintraege: [{ id: 'weltlauf-m-demo', name: 'Gegen den Ententanz', text: 'Was wollen wir? Pause!', hinweis: 'Wenn die Animation streikt, mitlaufen.' }, { id: 'weltlauf-m-ente', name: 'Chef der Enten', text: 'Dreißig Leute. Ein Schnabel.', hinweis: 'Beim Streik liegt am Pool ein Mikrofon.', geheim: true }] } },
  sprueche: [{ wenn: ST, wer: 'viktor', sagt: 'Keine Wassergymnastik. Ich bin für den Streik.' }, { wenn: ST, wer: 'christian', sagt: 'Weniger Arbeit bei gleichem Buffet. Klug.' }, { wenn: ST, wer: 'hildegard', sagt: 'Dann singen wir eben selbst. Micha, sing was.' }],
  ende: { 'weltlauf-streik': { text: 'Einigung! Drei Prozent mehr und eine Strophe weniger.', wirkung: { ton: TON.tusch } } },
};

// ---------- Fluglotsenstreik: vierzehn Gestrandete auf Koffern in der Lobby; wer am letzten Tag ist, bleibt einen Tag länger (Haken tag in index.js) ----------
const FL = waehrend('fluglotsen');
const lotsen = {
  ereignisse: [{ id: 'weltlauf-fluglotsen', name: 'Fluglotsenstreik', chance: 0.1, um: '08:30', dauer: 720, text: 'Fluglotsenstreik! Heute fliegt nichts. Nicht mal die Möwen, aus Solidarität.', tagebuch: 'Fluglotsenstreik. Die Lobby ist voller Koffer und Meinungen.', wirkung: { ton: TON.durchsage } }],
  figuren: [{ id: 'weltlauf-gestrandet', name: 'Gestrandeter Gast', n: 14, versatz: 40, look: { hand: 'koffer' }, tag: auftritt({ ort: 'lobby-palace.eingang', haltung: 'sitzt', wenn: FL, tut: 'wartet auf einen Flug' }),
    nah: [{ wenn: { merk: { handtuch: 1 } }, r: 3, sagt: 'Danke noch mal für das Handtuch!', einmal: 'tag', wirkung: { laune: 3 } }, { r: 2.5, sagt: ['Annulliert.', 'Hat jemand ein Ladegerät?', 'Ich hab schon ausgecheckt. Emotional.'], einmal: 'tag' }], plausch: [['Wann geht unserer?', 'Unserer ging nie.'], ['Schlafen wir hier?', 'Du schläfst doch schon.'], ['Ich hab keine frische Hose mehr.', 'Das wissen wir.']],
    rede: [{ wenn: { flag: { 'weltlauf-tag': { ist: 7 } } }, einmal: 'tag', sagt: 'Sie wollten heute auch nach Hause? Setzen Sie sich. Der Platz neben mir ist seit neun Uhr frei.', wirkung: { 'weltlauf-heimweh': 8 } },
      { sagt: ['Ich sitze auf meinem Koffer. Der Koffer sitzt auf meinen Nerven.', 'Die Hotline spielt seit zwei Stunden dieselben acht Takte.', 'Vier Stunden Verspätung. Das war gestern.'], wahl: [
        { text: 'Dosenbier verkaufen (250 Sats)', wenn: { hat: 'dosenbier' }, zeige: 'immer', sperre: 'Du hast nichts zu verkaufen.', kostet: { dosenbier: 1 }, sagt: 'Er zahlt, ohne zu blinzeln. Christian nickt stolz.', wirkung: { sats: 250, laune: 2, ruf: { personal: -1 }, zaehle: 'weltlauf-schwarzmarkt' } },
        { text: 'Handtuch zum Schlafen leihen', wenn: { hat: 'handtuch', einmal: 'weltlauf-leihtuch' }, kostet: { handtuch: 1 }, sagt: 'Er rollt es zusammen. Es ist jetzt ein Kissen.', wirkung: { einmal: 'weltlauf-leihtuch', merke: { handtuch: '+1' }, flag: { 'weltlauf-h-lotsen': true }, 'weltlauf-stimmung': 5, ...HILFE } },
        { text: 'Mut zusprechen', sagt: 'Er spricht zurück. Eine halbe Stunde.', wirkung: { 'weltlauf-heimweh': 3, laune: 1, dauert: 30 } }] }] }],
  punkte: [
    ...[[25, 27], [28, 29], [31, 28], [33, 27], [24, 26], [30, 31]].map((at, i) => ({ id: `weltlauf-kofferberg-${i}`, karte: 'lobby-palace', at, passiv: true, zeichne: { form: 'koffer', farbe: ['#8A5D36', '#345CA0', '#B22C28', '#3FC1B0', '#9B6BDF', '#F2C94C'][i] }, wenn: FL })),
    { id: 'weltlauf-hotline', ort: 'lobby-palace.rezeption', platz: 'theke', i: 6, name: 'Telefon: Hotline der Fluggesellschaft', zeichen: 'hand', wenn: FL, rede: [{ sagt: 'Der Hörer ist warm. „Ihr Anruf ist uns wichtig.“ Dahinter vierzehn Leute mit großen Augen.', wahl: [{ text: 'In die Warteschleife', wenn: { einmal: 'weltlauf-hotline' }, zeige: 'immer', sperre: 'Einmal am Tag. Mehr hält kein Ohr aus.', tun: { aktivitaet: 'weltlauf-warteschleife' } }, { text: 'Auflegen', sagt: 'Vierzehn Leute stöhnen.', wirkung: { laune: -1 } }] }] }],
  orte: { 'lobby-palace': { klang: [{ vor: true, wenn: FL, rauschen: { laut: 0.55, hoch: 260, tief: 1500, welle: 0.4 } }] } },
  aktivitaeten: { 'weltlauf-warteschleife': { form: 'dauer', name: 'Warteschleife', text: 'Acht Takte Panflöte. Dann wieder acht Takte Panflöte.', haltung: 'steht', min: 30, sek: 9, wenn: FL, sperre: 'Die Leitung ist tot.', wirkt: { laune: -24, 'weltlauf-trubel': 20 },
    ende: { einmal: 'weltlauf-hotline', zufall: [{ p: 0.55, wirkung: { sagt: 'Ein Mensch! Zwei Plätze für morgen! Die Lobby hebt dich hoch.', sats: 700, ruf: { personal: 3 }, 'weltlauf-stimmung': 8, effekt: { art: 'jubelt', gruppe: true, r: 14 }, sammle: { 'weltlauf-momente': 'weltlauf-m-hotline' }, flag: { 'weltlauf-h-lotsen': true }, tagebuch: 'In der Hotline einen Menschen erreicht. Es gibt Zeugen.' } }, { p: 0.45, wirkung: { sagt: 'Klick. Aufgelegt. Nach acht Takten Hoffnung.', laune: -4, sammle: { 'weltlauf-momente': 'weltlauf-m-hotline' }, tagebuch: 'Aus der Hotline geflogen. Als Einziger heute geflogen.' } }] }, abbruch: { laune: -1 } } },
  sammlungen: moment('hotline', 'Acht Takte Panflöte', 'Und dann wieder acht Takte Panflöte.', 'Beim Fluglotsenstreik steht an der Rezeption ein Telefon.'),
  post: [{ id: 'lotsen', wenn: { flag: 'weltlauf-g-lotsen' }, text: 'Ein gewaschenes Handtuch und ein Zettel: „Sind geflogen. Um vier. Mit Umweg über Portugal. Danke!“ Herr Pohl hat auch unterschrieben.', wirkung: { gib: { handtuch: 1, 'weltlauf-gutschein': 1 }, laune: 5 } }],
  sprueche: [{ wenn: FL, wer: 'christian', sagt: 'Der Markt für Kissen ist leergefegt. Wir haben Handtücher.' }, { wenn: FL, wer: 'hildegard', sagt: 'Haben die armen Leute was gegessen?' }, { wenn: FL, wer: 'micha', sagt: 'Vierzehn Leute im selben WLAN. VIERZEHN.' }],
  ende: { 'weltlauf-fluglotsen': { text: 'Der erste Flieger hebt ab. Die Lobby klatscht. Einer weint.' } },
};

export default vereine(strom, alarm, pool, wespen, sturm, magen, streik, lotsen);
