// Ibiza-Welt, Paket „gastro“, Punkte 7 und 19: die Bars mit ihren eigenen Cocktailkarten. Jede hat einen Hauscharakter, einen Wirt mit
// Schicht, eigene Geräusche, eigene Regeln und eine Belohnung für die ganze Karte. Alles inklusive (blaues Bändchen).
import { gilt } from '../kern.js';
import { po, lokal, wirt, service, mische, ausschank, ALARM, DRAUSSEN, NUECHTERN, schauRede } from './bau.js';

const RAUS = NUECHTERN('In dem Zustand gibt es hier nur noch einen Stuhl. Draußen.');
const theke = (ort, n = 1) => ({ ort, platz: 'theke', n, name: 'Theke' });
const tische = (k, ort, x = {}) => ({ k, ort, platz: 'tisch', jede: true, name: 'Tisch', zeichen: 'glas', bringt: ['kellner', 'barkeeper'], ...x });

// ---------- Salinas Lobby Bar: die alte Dame des Hauses. Messing, Piano, die Rüthers als Cocktails ----------
const salinas = lokal('salinas', {
  karte: { name: 'Salinas Lobby Bar', text: 'Messing, Samt, ein Piano. Ramón mixt seit 1987 und hat noch nie „gern“ gesagt.', warteText: 'Ramón schüttelt. Langsam. Mit Blick ins Leere.' },
  posten: [
    po('vicepresident', 'Der Vice President', 'Whisky, Zigarrenrauch, ein Eiswürfel mit Titel. Er war mal wichtig.', { pegel: 24, laune: 3, 'gastro-mut': 22, zustand: { 'gastro-grossspurig': 90 } }, { g: 'g-tumbler', sagt: 'Man trägt ihn mit der linken Hand. Die rechte braucht man zum Erklären.' }),
    po('plus70', 'Plus 70 Prozent', 'Das Glas ist zu 70 Prozent voll. Christian sagt: Das kommt noch.', { pegel: 25, laune: 7, zustand: { 'gastro-plus70': 70 } }, { g: 'g-gold', sagt: 'Alles, was dir ab jetzt gefällt, gefällt dir 70 Prozent mehr.' }),
    po('yellowlight', 'Yellow Light of Death', 'Gelb. Blinkt, wenn man es schüttelt. Danach geht kurz nichts mehr.', { pegel: 28, 'gastro-saeure': 10, zustand: { 'gastro-goldblick': 45, 'gastro-schluckauf': 20 } }, { g: 'g-gelb', sagt: 'Micha sagt: Fön drauf, dann geht es wieder.' }),
    po('mm2019', 'M&M 2019', 'Sieben Jahre gereift, im Glas aufgelöst. Die Farbe ist ehrlich.', { pegel: 14, 'gastro-zucker': 34, zufall: [{ p: 0.4, wirkung: { laune: 12, sagt: 'Die waren noch gut.' } }, { p: 0.4, wirkung: { laune: -6, erholung: -4, sagt: 'Die blaue war nicht mehr gut.' } }] }, { g: 'g-rot' }),
    po('familientreffen', 'Familientreffen', 'Fünf Sorten Schnaps, die sich nicht verstehen. Hildegard rührt um.', { pegel: 34, laune: -2, erholung: -5, ruf: { familie: 2 }, zustand: { 'gastro-redselig': 60 } }, { g: 'g-schicht', sagt: 'Erst reden alle. Dann reden alle gleichzeitig.' }),
    po('rueckansicht', 'Die Rückansicht', 'Olivenlake, Gin, eine Note, die im Raum bleibt. Viktor zu Ehren.', { pegel: 23, laune: 2, zustand: { 'gastro-abstand': 120 } }, { g: 'g-martini', sagt: 'Links und rechts werden Hocker frei. Von selbst.' }),
    po('schirmchen', 'Schirmchen Royal', 'Mehr Schirm als Drink. Den Schirm darf man behalten.', { pegel: 18, laune: 6, 'gastro-zucker': 10, gib: { 'gastro-schirmchen': 1 } }, { g: 'g-schirm', sagt: 'Hinters Ohr damit. Ramón schaut weg.' }),
    po('salzsee', 'Salinas Spezial', 'Salz am Rand, Salz im Glas, Salz auf der Theke. Nebenan wird es geerntet.', { pegel: 21, erholung: 3, zustand: { 'gastro-durst': 80 } }, { g: 'g-weiss', sagt: 'Danach bestellt man noch einen. Das ist das Geschäftsmodell.' }),
    po('lobbykater', 'Lobby-Kater', 'Tomate, Sellerie, Schärfe. Schmeckt wie eine Entschuldigung.', { pegel: 8, kater: -28, satt: 6, 'gastro-schaerfe': 20 }, { g: 'g-tomate', wenn: { zeit: ['10:00', '15:00'] }, sperre: 'Den gibt es nur bis 15 Uhr. Danach ist man selbst schuld.' }),
    po('regentropfen', 'Hundert Liter pro Quadratmeter', 'Nur bei Regen. Aufgefangen unter der undichten Stelle, sagt Ramón. Er lacht nicht.', { pegel: 26, erholung: 8, laune: 5, zustand: { 'gastro-schwarzweiss': 40 } }, { g: 'g-blau', wenn: { wetter: ['regen', 'flut', 'nachflut'] }, sperre: 'Nur bei Regen und nach der Flut. Ramón besteht darauf.', sagt: 'Draußen läuft die Welt voll. Drinnen das Glas.' }),
    po('nachtportier', 'Der Nachtportier', 'Kaffeelikör und ein Schlüssel als Rührstab. Den Schlüssel bitte zurück.', { pegel: 20, 'gastro-koffein': 26, erholung: -4, laune: 4 }, { g: 'g-kaffee', wenn: { zeit: ['21:00', '00:30'] }, sperre: 'Der Nachtportier fängt um 21 Uhr an.' }),
  ],
  an: [theke('lobby-palace.bar', 8), tische('halle', 'lobby-palace.salinas'), tische('lounge', 'lobby-palace.lounge')],
  runde: { gib: { dosenbier: 2 }, ruf: { personal: 4 }, tagebuch: 'Die ganze Karte der Salinas Bar getrunken. Ramón hat genickt. Einmal.', sagt: 'Salinas: ganze Karte. Ramón nickt. Das macht er sonst nie.' },
  orte: {
    'lobby-palace.bar': { offen: [['10:00', '00:30']], zu: 'Die Salinas Bar öffnet um zehn. Ramón poliert noch.', zugang: [ALARM],
      klang: [{ wenn: { ereignis: 'gastro-piano' }, rauschen: { laut: 0.2, tief: 1600 }, musik: { bpm: 92, noten: [60, 64, 67, 71, 69, 67, 64, 0, 62, 65, 69, 72, 71, 69, 65, 0], form: 'triangle', laut: 0.42 } }, { rauschen: { laut: 0.28, tief: 1500 }, musik: { bpm: 76, noten: [57, 0, 64, 60, 0, 64, 62, 0], form: 'sine', laut: 0.16 } }] },
    'lobby-palace.salinas': { offen: [['10:00', '00:30']], zu: 'In der Salinas-Halle wird ab zehn bedient.', klang: [{ wenn: { ereignis: 'gastro-piano' }, rauschen: { laut: 0.3, tief: 1400 }, musik: { bpm: 92, noten: [60, 64, 67, 71, 69, 67, 64, 0, 62, 65, 69, 72, 71, 69, 65, 0], form: 'triangle', laut: 0.36 } }, { rauschen: { laut: 0.32, tief: 1300 } }] },
    'lobby-palace.lounge': { offen: [['10:00', '00:30']], zu: 'In der Lounge wird ab zehn bedient.' },
  },
  ereignisse: [{ id: 'gastro-piano', name: 'Piano in der Salinas Bar', text: 'In der Salinas-Halle klappt jemand das Piano auf.', tage: ['mo', 'mi', 'fr', 'so'], um: '21:00', dauer: 75, tagebuch: 'Pianoabend in der Lobby.',
    darin: [{ id: 'gastro-pianowunsch', name: 'Applaus am Piano', n: [2, 3], dauer: 1, wirkung: [{ wirkung: { effekt: { art: 'steigt', was: 'note', ort: 'lobby-palace.buehne', platz: 'buehne', n: 6 } } }, { wenn: { ort: 'lobby-palace.salinas' }, wirkung: { laune: 3, erholung: 3 } }] }] }],
  figuren: [
    wirt('ramon', 'Ramón', { haar: '#C9C9C9', hemd: '#FFFFFF' }, { ort: 'lobby-palace.bar', platz: 'personal' }, ['09:45', '00:30'], { karte: 'gastro-salinas', flag: 'gastro-karte-salinas',
      haus: ['Bitte.', 'Sie wünschen. Ich höre.', 'Seit 1987 stehe ich hier. Der Hocker da ist älter.'],
      tipp: ['Den Vice President. Er überschätzt sich. Aber er wirkt.', 'Bei Regen das mit den hundert Litern. Sonst den Salinas Spezial.', 'Ich empfehle nichts. Ich serviere.'],
      nah: [{ wenn: { zustand: 'gastro-abstand' }, r: 3, sagt: 'Ah. Die Rückansicht. Fenster ist auf.', einmal: 'tag' }, { wenn: { zustand: 'verkatert' }, r: 3, sagt: 'Lobby-Kater. Steht schon da.', einmal: 'tag' }],
      wahl: [{ text: 'Eine Geschichte von früher?', dauert: 5, wenn: { merk: { tip: 1 } }, zeige: 'immer', sperre: 'Ramón erzählt nur Leuten, die Trinkgeld geben.', sagt: ['1994 saß hier ein Mann drei Tage lang. Es war sein Urlaub. Wir haben ihn mitgezählt.', 'In dieser Lobby stand das Wasser schon einmal bis zur zweiten Schublade. Wir haben weiter ausgeschenkt.'], wirkung: { laune: 4, erholung: 3, zaehle: 'gastro-ramon' } }] }),
    { id: 'gastro-pianist', name: 'Der Pianist', zeigName: true, tags: ['kuenstler'], look: { hemd: '#28282F', hose: '#28282F', haar: '#28282F' }, tag: [{ von: '05:30', weg: true }, { von: '20:45', ort: 'lobby-palace.buehne', platz: 'buehne', tut: 'spielt', als: { bewegt: 'wippt' }, wenn: { tag: ['mo', 'mi', 'fr', 'so'] } }, { von: '20:45', weg: true }, { von: '22:30', weg: true }],
      nah: [{ wenn: { zustand: 'gastro-tanzlaune' }, r: 4, sagt: 'Für dich spiel ich schneller.', einmal: 'tag', wirkung: { laune: 3 } }],
      rede: [{ sagt: ['Ich nehme Wünsche an. Ich spiele dann trotzdem das andere.', 'Das nächste Stück heißt: das vorige, aber langsamer.'], wahl: [
        { text: 'Etwas Romantisches', dauert: 5, wirkung: { erholung: 6, laune: 2, effekt: { art: 'steigt', was: 'herz' } }, sagt: 'Drei Töne, und die halbe Lobby hält Händchen.' },
        { text: 'Das Lied vom Bitcoin (200 Sats)', dauert: 5, kostet: { sats: 200 }, zeige: 'immer', pleite: 'Ohne Sats kein Bitcoin-Lied.', wirkung: { laune: 8, merke: { lied: '+1' }, effekt: { art: 'steigt', was: 'note', n: 9 } }, sagt: 'Er spielt eine Tonleiter. Aufwärts. Nur aufwärts. Um 70 Prozent.' },
        { text: 'Selbst mal kurz spielen', dauert: 5, chance: { basis: 0.25, zustand: { 'gastro-mutig': 0.35, betrunken: -0.15, 'gastro-tanzlaune': 0.15 } }, gut: { sagt: 'Der Flohwalzer. Fehlerfrei. Applaus von zwei Tischen.', wirkung: { laune: 12, ruf: { personal: 2 }, tagebuch: 'In der Lobby den Flohwalzer gespielt. Mit Applaus.', effekt: { art: 'jubelt', r: 7 } } }, schlecht: { sagt: 'Der Deckel fällt zu. Auf die Finger. Im Takt.', wirkung: { laune: -4, ruf: { personal: -1 }, ton: 'warn' } } },
        { text: 'Nur zuhören' }] }] },
    service('salinas', 'Kellner', ['lobby-palace.salinas', 'lobby-palace.lounge', 'lobby-palace.salinas'], [['10:00', '00:30']], { n: 3, hemd: '#6B2B2B', plausch: [['Tisch acht hat Milch zum Whisky bestellt.', 'Ramón weiß es noch nicht.', 'Sag du es ihm.']], sagt: ['Ein Schirmchen Royal? Kommt. Der Drink auch.', 'Setzen Sie sich ruhig. Die Sessel geben Sie nur ungern wieder her.'] }),
  ],
});

// ---------- Piacere: Kaffee-Ecke. Koffein in Stufen, Kuchen im Glas ----------
const piacere = lokal('piacere', {
  karte: { name: 'Piacere', text: 'Eine Maschine wie ein Motorrad. Chiara fährt sie.', art: 'kaffee', warte: 1, warteText: 'Die Maschine faucht. Chiara faucht zurück.' },
  posten: [
    po('ristretto', 'Ristretto Notaria', 'Zwei Schlucke. Rechtskräftig.', { 'gastro-koffein': 34, kater: -12, laune: 1 }, { g: 'g-tasse', dauert: 3 }),
    po('cappuccino', 'Cappuccino nach elf', 'Chiara macht ihn. Sie sagt nur kurz etwas auf Italienisch.', { 'gastro-koffein': 20, satt: 5, laune: 4, ruf: { personal: -1 } }, { g: 'g-tasse', wenn: { zeit: ['11:00', '20:00'] }, sperre: 'Vor elf ist es kein Skandal. Komm später wieder.', sagt: 'Chiara stellt ihn ab, ohne hinzusehen.' }),
    po('marocchino', 'Marocchino Doppio Dramma', 'Kaffee, Kakao, Schaum, Seufzen.', { 'gastro-koffein': 24, 'gastro-zucker': 18, laune: 6 }, { g: 'g-kaffee' }),
    po('affogato', 'Affogato, ertrunken', 'Eine Kugel Eis wird mit Espresso übergossen. Sie hat nichts getan.', { 'gastro-koffein': 22, 'gastro-zucker': 22, zustand: { 'gastro-hirnfrost': 8, 'gastro-kuehl': 40 } }, { g: 'e-eis' }),
    po('viererespresso', 'Der Vierfache', 'Vier Espressi in einer Tasse. Die Tasse zittert auch.', { 'gastro-koffein': 72, kater: -20, erholung: -8, 'gastro-saeure': 14 }, { g: 'g-tasse', sagt: 'Chiara fragt nach deinem Notfallkontakt.' }),
    po('corretto', 'Caffè corretto', 'Korrigiert mit Grappa. Was vorher falsch war, bleibt offen.', { pegel: 13, 'gastro-koffein': 28, 'gastro-mut': 12 }, { g: 'g-tasse', dauert: 5 }),
    po('tiramisuglas', 'Tiramisu im Glas', 'Zählt als Getränk, solange man einen Strohhalm nimmt.', { satt: 14, 'gastro-zucker': 24, pegel: 6, laune: 7 }, { g: 'e-dessert', dauert: 10 }),
    po('entkoffeiniert', 'Entkoffeinierter', 'Für wen? Warum? Chiara schaut dich lange an.', { erholung: 6, 'gastro-koffein': -30, laune: -2 }, { g: 'g-tasse', sagt: 'Das Auge hört auf zu zucken.' }),
  ],
  an: [{ ort: 'lobby-palace.piacere', platz: 'theke', n: 1, name: 'Kaffeetheke', zeichen: 'glas' }],
  runde: { 'gastro-koffein': 30, gib: { 'gastro-becher': 1 }, tagebuch: 'Alle Kaffees im Piacere durch. Chiara sagt jetzt „ciao“.', sagt: 'Piacere: ganze Karte. Chiara lächelt mit einer Seite.' },
  orte: { 'lobby-palace.piacere': { offen: [['07:30', '20:00']], zu: 'Piacere hat zu. Kaffee gibt es von halb acht bis acht.', zugang: [ALARM], klang: [{ rauschen: { laut: 0.5, tief: 6000, hoch: 1500, welle: 0.3 } }] } },
  figuren: [wirt('chiara', 'Chiara', { hemd: '#2F6B4F', haar: '#5A3A22' }, { ort: 'lobby-palace.piacere', platz: 'personal' }, ['07:15', '20:10'], { karte: 'gastro-piacere', flag: 'gastro-karte-piacere', haus: ['Prego.', 'Kurz oder kürzer?'], tipp: ['Vor elf alles mit Milch. Nach elf mit Würde.', 'Den Vierfachen. Aber setz dich vorher.'],
    nah: [{ wenn: { zustand: 'gastro-koffeinrausch' }, r: 3, sagt: 'Du vibrierst. Bella macchina.', einmal: 'tag' }],
    wahl: [{ text: 'Kaffee mit Butter, wie Stefan?', dauert: 10, wenn: { einmal: 'gastro-butter' }, zeige: 'immer', sperre: 'Einmal am Tag reicht diese Frage.', sagt: 'Butter. In Kaffee. Sie geht kurz vor die Tür. Dann macht sie ihn. Unter Protest.', wirkung: { einmal: 'gastro-butter', 'gastro-koffein': 25, satt: 9, zustand: { 'gastro-aufgepumpt': 90 }, ruf: { personal: -1 } } }] })],
});

// ---------- Bossa: die laute Poolbar. Eimer, Kokosnüsse, die Engländer ab Mittag ----------
const bossa = lokal('bossa', {
  karte: { name: 'Bossa', text: 'Poolbar. Alles kommt groß, bunt oder im Eimer. Badehose ist hier Abendgarderobe.', warteText: 'Dani wirft eine Flasche hoch. Er fängt sie meistens.' },
  posten: [
    po('eimer', 'Sangria im Eimer', 'Fünf Liter, fünf Strohhalme. Zum Mitnehmen, weil man danach nicht mehr stehen bleibt.', { pegel: 22, 'gastro-zucker': 18, laune: 9, gib: { 'gastro-eimer': 1 }, trage: 'gastro-eimer' }, { g: 'g-eimer', dauert: 3, sagt: 'Du trägst jetzt einen Eimer. Er hat einen Henkel und keinen Boden. Gefühlt.' }),
    po('kokos', 'Kokosnuss mit Ausweis', 'Rum in der Nuss. Die Nuss gehört jetzt zu dir.', { pegel: 21, laune: 6, zustand: { 'gastro-vitamin': 50 }, gib: { 'gastro-kokosnuss': 1 }, trage: 'gastro-kokosnuss' }, { g: 'g-kokos' }),
    po('bauchklatscher', 'Der Bauchklatscher', 'Drei Schichten. Alle landen gleichzeitig.', { pegel: 32, nass: 45, laune: 5, effekt: { art: 'spritzt', gruppe: true, n: 22 } }, { g: 'g-blau', sagt: 'Dani serviert ihn aus zwei Metern Höhe.' }),
    po('erstereihe', 'Erste Reihe', 'Wer ihn trinkt, traut sich an jedes Handtuch.', { pegel: 20, 'gastro-mut': 46 }, { g: 'g-rot', sagt: 'Plötzlich sehen fremde Handtücher aus wie Vorschläge.' }),
    po('piratenmix', 'Pirat mit Rechnung', 'Rum, Rum und ein Holzbein aus Zimt.', { pegel: 29, erholung: 2, zustand: { 'gastro-seegang': 40 } }, { g: 'g-tumbler' }),
    po('lebensretter', 'Der Bademeister', 'Pfeift beim Trinken. Danach pfeifst du.', { pegel: 19, sonne: -8, laune: 4, ton: 'pfeifen' }, { g: 'g-gelb' }),
    po('gruenerfrosch', 'Grüner Frosch', 'Minze, Limette, etwas Lebendiges. Es ist ein Gummitier.', { pegel: 23, 'gastro-saeure': 12, zustand: { 'gastro-huepfer': 40 } }, { g: 'g-gruen', sagt: 'Der Frosch schaut dich an. Du hüpfst zuerst.' }),
    po('doppelte', 'Die doppelte Runde', 'Happy Hour: Zwei zum Preis von nichts. Rechnerisch dasselbe.', { pegel: 40, laune: 10 }, { g: 'g-schirm', dauert: 20, wenn: { ereignis: 'gastro-happyhour' }, sperre: 'Nur zur Happy Hour, 17 bis 18 Uhr. Alles ist gratis. Aber dann doppelt gratis.' }),
    po('wassermelonenschuss', 'Melone mit Schuss', 'Die Melone hat drei Tage nachgedacht und dann Wodka gesagt.', { pegel: 18, satt: 4, zustand: { 'gastro-kuehl': 60, 'gastro-rosabrille': 30 } }, { g: 'g-rosa' }),
    po('mitnehmbecher', 'Becher für die Liege', 'Deckel drauf, Strohhalm rein, weg.', { gib: { 'gastro-becher': 1 }, laune: 3 }, { g: 'g-becher' }),
    po('poolwasser', 'Poolwasser', 'Blau, klar, alkoholfrei. Name nicht wörtlich. Hoffentlich.', { kater: -10, sonne: -6, 'gastro-zucker': 6, zaehle: 'gastro-wasser' }, { g: 'g-blau' }),
  ],
  an: [{ ...theke('bossa', 1), name: 'Hocker im Schatten' }, { ...theke('bossa', 9), k: 'west', name: 'Tresen' }],
  runde: { gib: { dosenbier: 3 }, ruf: { englaender: 4 }, tagebuch: 'Bossa: die ganze Karte. Die Engländer haben mitgezählt.', sagt: 'Bossa: ganze Karte. Die Engländer klatschen im Takt.' },
  orte: { bossa: { offen: [['10:00', '19:10']], zu: 'Bossa hat zu. Die Poolbars schenken von zehn bis sieben aus.', zugang: [DRAUSSEN, RAUS, ALARM], klang: [{ wenn: { ereignis: 'gastro-happyhour' }, rauschen: { laut: 0.7, tief: 2200 }, musik: { bpm: 126, noten: [48, 0, 60, 55, 48, 0, 63, 60], form: 'square', laut: 0.32 } }, { rauschen: { laut: 0.5, tief: 1800, welle: 0.2 }, musik: { bpm: 112, noten: [60, 0, 63, 67, 0, 63, 65, 0], form: 'square', laut: 0.2 } }] } },
  ereignisse: [{ id: 'gastro-happyhour', name: 'Happy Hour an der Bossa', text: 'Happy Hour an der Bossa. Alles bleibt gratis, aber doppelt.', um: '17:00', dauer: 60, wenn: { nicht: { wetter: ['regen', 'flut'] } } }],
  figuren: [wirt('dani', 'Dani', { hemd: '#F2994A', kurz: true, brille: true }, { ort: 'bossa', platz: 'personal' }, ['09:45', '19:15'], { karte: 'gastro-bossa', flag: 'gastro-karte-bossa', schoen: true, regen: { ort: 'lobby-palace.salinas' },
    haus: ['Was darf es sein? Groß oder Eimer?', 'Fünf Strohhalme oder einer? Ich urteile nicht.', 'Hinter dir ist frei. Der mit dem Sonnenbrand sitzt da nur noch aus Prinzip.'],
    tipp: ['Fang mit der Melone an. Der Eimer läuft nicht weg. Du auch nicht mehr.', 'Willst du eine fremde Liege? Dann erst eine Erste Reihe.', 'Um fünf ist Happy Hour. Da verdopple ich das Nichts.'],
    nah: [{ wenn: { traegt: 'gastro-kokosnuss' }, r: 3, sagt: 'Die Nuss lebt noch. Gut.', einmal: 'tag' }, { wenn: { zustand: 'nass' }, r: 3, sagt: 'Nass ist hier Dresscode.', einmal: 'tag' }],
    wahl: [{ text: 'Mitwerfen: Flasche fangen', chance: { basis: 0.45, zustand: { betrunken: -0.25, 'gastro-koffeinrausch': 0.2, 'gastro-mutig': 0.1 } }, gut: { sagt: 'Gefangen. Der halbe Pool johlt.', wirkung: { laune: 9, ruf: { englaender: 2 }, effekt: { art: 'jubelt', r: 8 } } }, schlecht: { sagt: 'Klirr. Dani fegt schon. Er fegt oft.', wirkung: { ruf: { personal: -1 }, laune: -2, ton: 'glas' } } }] })],
});

// ---------- Shake It!: Zucker, Farbe, Schaum. Hier wechselt das Bild die Farbe ----------
const shake = lokal('shake', {
  karte: { name: 'Shake It!', text: 'Poolbar mit neun Mixern. Alles ist geschüttelt, auch die Barfrau.', warteText: 'Neun Mixer laufen. Einer davon für dich.' },
  posten: [
    po('blauelagune', 'Blaues Irgendwas', 'Blau. Einfach blau. Die Zunge auch, bis morgen.', { pegel: 22, 'gastro-zucker': 24, zustand: { 'gastro-blaustich': 60 } }, { g: 'g-blau', sagt: 'Die Welt hat jetzt einen Stich. Ins Blaue.' }),
    po('einhorn', 'Einhornunfall', 'Rosa, Glitzer, Streusel. Ein Horn aus Waffel. Keine Überlebenden.', { pegel: 16, 'gastro-zucker': 52, laune: 9, effekt: { art: 'steigt', was: 'stern', gruppe: true } }, { g: 'g-rosa' }),
    po('gruenefee', 'Grüne Fee im Schwimmring', 'Kräuter, 60 Umdrehungen, eine Kirsche mit Rettungsring.', { pegel: 33, zustand: { 'gastro-gruenefee': 50 } }, { g: 'g-gruen', sagt: 'Die Palmen grüßen zurück.' }),
    po('gehirnfrost', 'Slush Stufe vier', 'Eis, Eis, Schnaps, Eis. Der Strohhalm ist zu dick. Das ist die Falle.', { pegel: 17, sonne: -10, zustand: { 'gastro-hirnfrost': 14 } }, { g: 'g-slush', sagt: 'Langsam trinken. Zu spät.' }),
    po('milchbart', 'Der Milchbart', 'Bananenmilch für Erwachsene. Steht im Ausweis, nicht im Gesicht.', { pegel: 12, satt: 16, 'gastro-zucker': 20, erholung: 4 }, { g: 'g-shake', dauert: 10 }),
    po('raubkopie', 'Die Raubkopie', 'Sieht aus wie das Original von nebenan. Fast. Micha hat das Rezept gebrannt.', { pegel: 24, laune: 3, zufall: [{ p: 0.34, wirkung: { zustand: { 'gastro-blaustich': 40 }, sagt: 'Die Kopie hat einen Farbfehler: blau.' } }, { p: 0.33, wirkung: { zustand: { 'gastro-schwarzweiss': 40 }, sagt: 'Die Kopie läuft nur in Schwarzweiß.' } }, { p: 0.33, wirkung: { zustand: { 'gastro-gruenefee': 25 }, sagt: 'Die Kopie hat einen Grünstich und ruckelt.' } }] }, { g: 'g-gelb' }),
    po('sonnenmilch', 'Trinkbare Sonnenmilch', 'Kokos, Vanille, Faktor 50. Nur innerlich.', { pegel: 15, sonne: -20, 'gastro-zucker': 12, zustand: { 'gastro-kuehl': 90 } }, { g: 'g-weiss' }),
    po('discokugel', 'Discokugel', 'Funkelt. Unten liegt ein Beat.', { pegel: 25, 'gastro-koffein': 18, zustand: { 'gastro-tanzlaune': 90 } }, { g: 'g-gold', sagt: 'Der linke Fuß fängt an. Der rechte will auch.' }),
    po('protein', 'Eiweiß-Shake „Drei Sätze“', 'Schmeckt nach Gerät. Stefan trinkt ihn mit Butter und Klassenbewusstsein.', { satt: 20, erholung: 5, zustand: { 'gastro-aufgepumpt': 100 } }, { g: 'g-shake', dauert: 10 }),
    po('resteshake', 'Was noch da war', 'Aus allen neun Mixern der letzte Rest. Zum Feierabend.', { pegel: 27, 'gastro-zucker': 30, 'gastro-saeure': 20, laune: -3 }, { g: 'g-schicht', wenn: { zeit: ['17:00', '18:30'] }, sperre: 'Reste gibt es erst ab 17 Uhr. Vorher heißen sie noch Zutaten.' }),
  ],
  an: [{ ...theke('shake-it', 1), name: 'Hocker' }, { ...theke('shake-it', 8), k: 'pool', name: 'Tresen zum Pool' }],
  runde: { 'gastro-zucker': 20, gib: { 'gastro-eis': 2 }, laune: 8, tagebuch: 'Shake It!: alle Mixer einmal. Die Zunge ist jetzt eine Farbkarte.', sagt: 'Shake It!: ganze Karte. Es gibt Eis dazu.' },
  orte: { 'shake-it': { offen: [['10:30', '19:10']], zu: 'Shake It! hat zu. Die Mixer kühlen ab.', zugang: [DRAUSSEN, RAUS, ALARM], klang: [{ rauschen: { laut: 0.55, tief: 3400, hoch: 500, welle: 0.6 }, musik: { bpm: 132, noten: [72, 76, 79, 76, 74, 77, 81, 0], form: 'square', laut: 0.18 } }] } },
  figuren: [wirt('bea', 'Bea', { hemd: '#F28FB0', haar: '#3FC1B0', kurz: true }, { ort: 'shake-it', platz: 'personal' }, ['10:15', '19:15'], { karte: 'gastro-shake', flag: 'gastro-karte-shake', schoen: true, regen: { ort: 'savina.savina' },
    haus: ['GESCHÜTTELT ODER GESCHÜTTELT?', 'WAS? DIE MIXER SIND SO LAUT.', 'BLAU IST AUS. SCHERZ. BLAU IST NIE AUS.'], tipp: ['DER EINHORNUNFALL. BRING EINEN FREUND MIT.', 'WENN DU ROT BIST: SONNENMILCH. TRINKBAR.'],
    nah: [{ wenn: { zustand: 'gastro-blaustich' }, r: 3, sagt: 'ZEIG DIE ZUNGE. SCHÖN BLAU.', einmal: 'tag', wirkung: { laune: 2 } }, { wenn: { zustand: 'gastro-zuckerschock' }, r: 3, sagt: 'DU REDEST GAR NICHT. DU SUMMST.', einmal: 'tag' }] })],
});

// ---------- Olivera: die stille Poolbar unter Olivenbäumen. Kräuter, Säure, Langsamkeit ----------
const olivera = lokal('olivera', {
  karte: { name: 'Olivera', text: 'Unter alten Bäumen. Don Olivo misst nichts ab. Er erinnert sich.', warte: 2, warteText: 'Don Olivo pflückt erst noch etwas.' },
  posten: [
    po('hierbas', 'Hierbas vom Großvater', 'Neunzehn Kräuter. Der Großvater kannte zwanzig.', { pegel: 24, 'gastro-saeure': -18, erholung: 5 }, { g: 'g-gruen', sagt: 'Der Magen sagt danke. Der Kopf wird später gefragt.' }),
    po('olivenmartini', 'Trockener als der August', 'Gin, eine Olive, Schweigen.', { pegel: 27, laune: -1, zustand: { 'gastro-zeitlupe': 40 } }, { g: 'g-martini', sagt: 'Alles wird langsamer. Die Olive war es zuerst.' }),
    po('rosmarin', 'Rosmarin auf Rauch', 'Er zündet einen Zweig an. Man riecht danach nach Grill und Weisheit.', { pegel: 20, erholung: 7, zustand: { 'gastro-nostalgie': 60 }, effekt: { art: 'steigt', was: 'rauch' } }, { g: 'g-rauch' }),
    po('zitronenbaum', 'Halber Zitronenbaum', 'Die andere Hälfte steht noch.', { pegel: 18, 'gastro-saeure': 26, kater: -10, zustand: { 'gastro-vitamin': 80 } }, { g: 'g-gelb' }),
    po('siesta', 'Die Siesta', 'Lavendel, Honig, ein Kissen auf Wunsch.', { pegel: 14, erholung: 16, zustand: { 'gastro-zen': 90 } }, { g: 'g-lila', wenn: { phase: 'siesta' }, sperre: 'Die Siesta gibt es in der Siesta. Zwischen drei und fünf.' }),
    po('feigenbrand', 'Feigenbrand', 'Brennt zweimal: im Hals und in der Erinnerung.', { pegel: 30, 'gastro-mut': 18, 'gastro-saeure': 8 }, { g: 'g-shot', dauert: 3 }),
    po('tausendjahre', 'Tausend Jahre', 'So alt ist der Baum. So alt fühlt man sich danach.', { pegel: 26, erholung: -3, zustand: { 'gastro-nostalgie': 40, 'gastro-zeitlupe': 25 } }, { g: 'g-tumbler', sagt: 'Früher war hier alles Salz, sagt der Baum.' }),
    po('gurkenruhe', 'Gurke in Ruhe', 'Gurke, Minze, Wasser. Niemand redet dabei.', { kater: -13, erholung: 8, zustand: { 'gastro-kuehl': 45 }, zaehle: 'gastro-wasser' }, { g: 'g-wasser' }),
    po('honigwein', 'Honigwein der Imkerin', 'Süß, golden, summt leise.', { pegel: 19, 'gastro-zucker': 15, laune: 5, zustand: { 'gastro-goldblick': 40 } }, { g: 'g-wein' }),
  ],
  an: [{ ...theke('olivera', 1), name: 'Hocker unterm Olivenbaum' }, { ...theke('olivera', 10), k: 'pool', name: 'Tresen' }],
  runde: { erholung: 15, zustand: { 'gastro-zen': 180 }, tagebuch: 'Olivera: ganze Karte. Don Olivo hat das zwanzigste Kraut verraten. Vergessen.', sagt: 'Olivera: ganze Karte. Don Olivo flüstert dir das zwanzigste Kraut ins Ohr. Du hast es schon vergessen.' },
  orte: { olivera: { offen: [['11:00', '19:10']], zu: 'Olivera hat zu. Von elf bis sieben, dann schlafen die Bäume.', zugang: [DRAUSSEN, RAUS, ALARM], klang: [{ rauschen: { laut: 0.3, tief: 5200, hoch: 2600, welle: 0.7 } }] } },
  figuren: [wirt('olivo', 'Don Olivo', { hemd: '#8A9A5B', haar: '#EDEDED', hut: 'stroh' }, { ort: 'olivera', platz: 'personal' }, ['10:45', '19:15'], { karte: 'gastro-olivera', flag: 'gastro-karte-olivera', schoen: true, regen: { ort: 'savina.halle' },
    haus: ['Setz dich. Es dauert. Das ist das Gute daran.', 'Die Zikaden haben heute Mitgliederversammlung.'], tipp: ['Bei Sodbrennen: Hierbas. Bei Kummer: Hierbas. Bei Hierbas: Wasser.', 'Komm um drei wieder. Dann gibt es die Siesta.'],
    nah: [{ wenn: { zustand: 'gastro-koffeinrausch' }, r: 3, sagt: 'Langsam, Kind. Langsam.', einmal: 'tag', wirkung: { 'gastro-koffein': -10 } }, { wenn: { zustand: 'gastro-sodbrennen' }, r: 3, sagt: 'Der Magen. Ich sehe es. Hierbas.', einmal: 'tag' }],
    wahl: [{ text: 'Beim Olivenpflücken helfen', dauert: 10, wenn: { einmal: 'gastro-pfluecken' }, zeige: 'immer', sperre: 'Für heute ist gepflückt.', sagt: 'Ihr pflückt. Keiner redet. Nach zehn Minuten sind es vier Oliven. Er ist zufrieden.', wirkung: { einmal: 'gastro-pfluecken', erholung: 12, laune: 4, sonne: 4, ruf: { personal: 3 }, tagebuch: 'Mit Don Olivo Oliven gepflückt. Vier Stück.' } }] })],
});

// ---------- Toni Go's Shack: die Kinderbar. Kein Tropfen Alkohol, dafür Zucker in Reinform und ein Basteltisch ----------
const toni = lokal('toni', {
  karte: { name: 'Toni Go\'s Shack', text: 'Kinderbar. Kein Alkohol. Erwachsene stehen hier nur „für den Kleinen“ an.', art: 'kinder', dauert: 5, warteText: 'Vor dir ist ein Pirat. Er ist vier und kann sich nicht entscheiden.' },
  posten: [
    po('quietschente', 'Quietscheente auf Eis', 'Gelb, süß, quietscht beim letzten Schluck.', { 'gastro-zucker': 28, laune: 8, ton: [{ f: 900, f2: 1400, t: 0.12 }, { f: 1300, f2: 800, t: 0.14 }] }, { g: 'g-gelb' }),
    po('piratenblut', 'Piratenblut', 'Kirschsaft. Aber sag das nicht dem Piraten.', { 'gastro-zucker': 22, 'gastro-mut': 24 }, { g: 'g-rot', sagt: 'Arrr. Das kam von allein.' }),
    po('dinosaft', 'Dinosaft', 'Grün und älter als die M&Ms.', { 'gastro-zucker': 20, satt: 5, zustand: { 'gastro-vitamin': 70 } }, { g: 'g-gruen' }),
    po('brausewand', 'Brause mit offener Tüte', 'Es knistert. Im Glas, im Mund, im Ohr.', { 'gastro-zucker': 30, 'gastro-saeure': 12, zustand: { 'gastro-schluckauf': 30 } }, { g: 'g-sekt' }),
    po('matschepampe', 'Matschepampe', 'Schokopudding, zum Trinken. Eigentlich.', { 'gastro-zucker': 26, satt: 15, laune: 5 }, { g: 'g-kaffee' }),
    po('kindersekt', 'Kindersekt, zwei Uhr nachmittags', 'Man stößt an. Auf den Mittagsschlaf der anderen.', { 'gastro-zucker': 14, laune: 10, zustand: { 'gastro-redselig': 30 } }, { g: 'g-sekt' }),
    po('waffeleis', 'Eis in der Waffel', 'Zum Mitnehmen. Tropft ab dem ersten Schritt.', { gib: { 'gastro-eis': 1 }, laune: 4 }, { g: 'e-eis', dauert: 3 }),
    po('regenbogen', 'Regenbogen im Becher', 'Sieben Farben. Am Ende sind sie braun. Wie im Leben, sagt Toni.', { 'gastro-zucker': 40, laune: 6, zustand: { 'gastro-huepfer': 50 } }, { g: 'g-schicht' }),
  ],
  an: [{ ort: 'toni-gos-shack', platz: null, name: 'Kinderbar', zeichen: 'glas' }],
  runde: { gib: { 'gastro-eis': 2 }, laune: 10, tagebuch: 'Toni Go\'s Shack: alles probiert. Eine Mutter hat gefragt, welches Kind meins ist.', sagt: 'Toni Go\'s Shack: ganze Karte. Du bekommst einen Aufkleber. Er hält.' },
  orte: { 'toni-gos-shack': { offen: [['10:00', '18:00']], zu: 'Toni hat zu. Die Kinder müssen auch mal müde werden.', zugang: [DRAUSSEN, { wenn: { ohne: ['betrunken', 'voll'] }, sonst: 'Hier sind Kinder. Schlaf erst deinen Rausch aus, sagt Toni.' }, ALARM], klang: [{ rauschen: { laut: 0.5, tief: 5000, hoch: 900, welle: 0.9 }, musik: { bpm: 140, noten: [72, 74, 76, 72, 79, 76, 74, 0], form: 'square', laut: 0.2 } }] } },
  punkte: [{ id: 'gastro-basteltisch', karte: 'out', at: [138, 75], ort: 'toni-gos-shack', name: 'Basteltisch', zeichen: 'hand', wenn: { zeit: ['10:00', '18:00'], nicht: { wetter: ['regen', 'flut'] } },
    rede: [{ wenn: { hat: 'gastro-bastelband' }, sagt: 'Goldpapier, Kleber, Glitzer. Dein Bändchen klebt noch. Ein Mädchen sagt: „Das ist krumm.“ Sie hat recht.' },
      { sagt: 'Ein niedriger Tisch voller Goldpapier. Heute basteln alle Kronen. Es liegt auch eine Schere ohne Spitze da.', wahl: [
        { text: 'Ein goldenes Bändchen basteln', dauert: 15, wenn: { ohne: 'betrunken' }, zeige: 'immer', sperre: 'Mit den Händen heute nicht.', sagt: 'Goldpapier, Kleber, Glitzer. Aus zwei Metern echt. Aus einem Meter Kindergeburtstag.', wirkung: { gib: { 'gastro-bastelband': 1 }, laune: 5, tagebuch: 'Bei Toni ein Goldbändchen gebastelt. Nur zum Spaß. Natürlich.' } },
        { text: 'Eine Krone basteln', dauert: 15, sagt: 'Sie passt genau. Auf eine Melone.', wirkung: { laune: 6, erholung: 3 } }, { text: 'Hinsetzen geht nicht. Die Stühle sind zu klein.' }] }] }],
  figuren: [wirt('toni', 'Toni', { hemd: '#F2C94C', kurz: true, hut: 'kappe' }, { ort: 'toni-gos-shack' }, ['09:50', '18:10'], { karte: 'gastro-toni', flag: 'gastro-karte-toni', schoen: true, tags: ['kinder'],
    haus: ['So groß und immer noch durstig? Wo ist dein Kind?', 'Bitte anstellen. Hinter dem Dinosaurier.'], tipp: ['Piratenblut. Danach traust du dich vom Einmeterbrett.', 'Der Regenbogen ist das Stärkste, was ich ausschenken darf.'],
    nah: [{ wenn: { hat: 'dosenbier' }, r: 3, sagt: 'Die Dose bleibt zu, ja?', einmal: 'tag' }] })],
});

const SAVINA_TV = [{ wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus', text: 'Dunkel. Wie alles.' }, { wenn: { ereignis: 'gastro-spiel' }, zeigt: 'fussball', text: 'Hier läuft dasselbe Spiel wie im Xtra Time. Nur ohne Geschrei.' }, { wenn: { zeit: ['12:00', '15:00'] }, zeigt: 'kurs', text: 'Der Bitcoin-Kurs. Der Balken geht nach oben. Christian sagt, das ist normal.' }, { zeigt: 'nachrichten', text: 'Nachrichten ohne Ton. Der Sprecher sieht besorgt aus. Vermutlich das Wetter.' }];
// ---------- Savina: Lobbybar White Island. Automaten, Nachrichten auf vier Fernsehern, WLAN in Bestform ----------
const savina = lokal('savina', {
  karte: { name: 'Savina', text: 'Lobbybar im White Island. Vier Fernseher, zwei Automaten, ein WLAN-Passwort auf Nachfrage.', warteText: 'Die Bestellung wird übertragen. 34 Prozent.' },
  posten: [
    po('drahtlos', 'Drahtlos, fünf Balken', 'Der einzige Drink mit Empfang. Micha kniet davor.', { pegel: 20, laune: 7, zustand: { 'gastro-empfang': 90 } }, { g: 'g-blau', sagt: 'Kurz sind alle Balken da. Du siehst Dinge, die andere übersehen.' }),
    po('firmware', 'Firmware 4.89', 'Bitte während des Trinkens nicht ausschalten.', { pegel: 23, zustand: { 'gastro-zeitlupe': 20, 'gastro-koffeinkick': 45 }, 'gastro-koffein': 20 }, { g: 'g-schicht', sagt: 'Neustart in drei, zwei, eins.' }),
    po('dreikirschen', 'Drei Kirschen', 'Wie am Automaten. Nur dass hier immer drei kommen.', { pegel: 17, 'gastro-zucker': 16, zustand: { 'gastro-gluecksstraehne': 90 } }, { g: 'g-rot', sagt: 'Bing, bing, bing.' }),
    po('checkin', 'Später Check-in', 'Für alle, deren Zimmer noch nicht fertig ist. Seit gestern.', { pegel: 22, erholung: -4, laune: 8, 'gastro-koffein': 10 }, { g: 'g-kaffee' }),
    po('weisseinsel', 'White Island Ice', 'Weiß, kalt, teuer aussehend. Alles inklusive.', { pegel: 28, sonne: -5, zustand: { 'gastro-kuehl': 30, 'gastro-schwarzweiss': 20 } }, { g: 'g-weiss' }),
    po('wechselstube', 'Die Wechselstube', 'Drei Währungen, ein Glas. Der Kurs steht unten auf dem Boden.', { pegel: 19, laune: 2, zufall: [{ p: 0.5, wirkung: [{ wenn: { einmal: 'gastro-wechselkurs' }, wirkung: { einmal: 'gastro-wechselkurs', sats: 150, sagt: 'Auf dem Boden steht: plus 150 Sats.' } }] }, { p: 0.3, wirkung: { laune: -4, sagt: 'Auf dem Boden steht: Kurs ausgesetzt.' } }] }, { g: 'g-gold' }),
    po('kofferdrink', 'Verlorener Koffer', 'Man weiß nie, was drin ist. Heute: Rum.', { pegel: 31, laune: -2, 'gastro-mut': 10, zustand: { 'gastro-redselig': 25 } }, { g: 'g-tumbler' }),
    po('nachrichtensprecher', 'Der Nachrichtensprecher', 'Klar, neutral, wirkt um Punkt acht.', { pegel: 25, zustand: { 'gastro-redselig': 110 }, erholung: 1 }, { g: 'g-martini' }),
    po('minibarrest', 'Minibar der Vormieter', 'Vier Fläschchen, die jemand mit Wasser aufgefüllt hatte. Mit Eis merkt man es nicht.', { pegel: 9, kater: -3, laune: 2 }, { g: 'g-shot' }),
  ],
  an: [theke('savina.savina', 1), tische('tisch', 'savina.savina')],
  runde: { sats: 500, laune: 5, tagebuch: 'Savina: ganze Karte. Das WLAN-Passwort ist jetzt auswendig gelernt.', sagt: 'Savina: ganze Karte. Der Automat spuckt aus Respekt 500 Sats aus.' },
  orte: { 'savina.savina': { offen: [['09:00', '00:30']], zu: 'Savina öffnet um neun.', zugang: [ALARM], klang: [{ rauschen: { laut: 0.35, tief: 2400 }, musik: { bpm: 150, noten: [79, 0, 84, 0, 0, 88, 0, 0, 0, 79, 84, 0, 0, 0, 0, 0], form: 'square', laut: 0.13 } }] } },
  punkte: [
    { id: 'gastro-savina-schirm', ort: 'savina.savina', platz: 'bildschirm', jede: true, name: 'Fernseher', schirm: SAVINA_TV, ohneMerk: true, rede: schauRede(SAVINA_TV, [
      { text: 'Inés um den Ton bitten', wenn: { einmal: 'gastro-savina-ton' }, wirkung: { einmal: 'gastro-savina-ton', ruf: { personal: -1 }, laune: 3, ton: 'click' }, sagt: 'Sie macht lauter. Drei Leute setzen sich um. Jetzt weiß man wenigstens, warum er besorgt aussieht.' }]) },
    { id: 'gastro-automat', ort: 'savina.savina', platz: 'geraet', was: 'automat', jede: true, name: 'Spielautomat', zeichen: 'stern', rede: [{ sagt: ['Drei Walzen. Kirsche, Glocke, PS3. Einsatz: 100 Sats.', 'Der Automat blinkt. Er hat Zeit. Du nicht.'], wahl: [
      { text: 'Hebel ziehen (100 Sats)', dauert: 2, wenn: { heute: { 'gastro-automat': { bis: 9 } } }, sperre: 'Zehnmal heute. Der Automat braucht Abkühlung. Inés auch.', kostet: { sats: 100 }, zeige: 'immer', pleite: 'Der Automat nimmt keine Versprechen.', chance: { basis: 0.3, zustand: { 'gastro-gluecksstraehne': 0.25 }, max: 0.6 }, gut: { sagt: 'Drei PS3. Es klimpert. Es hört nicht auf zu klimpern. 250 Sats.', wirkung: { sats: 250, laune: 6, zaehle: 'gastro-automat', ton: 'coin' } }, schlecht: { sagt: 'Kirsche, Glocke, Yellow Light. Nichts.', wirkung: { laune: -2, zaehle: 'gastro-automat' } } },
      { text: 'Dagegenhauen', chance: { basis: 0.2, zustand: { 'gastro-aufgepumpt': 0.3 } }, gut: { sagt: 'Es fällt ein Dosenbier heraus. Aus einem Spielautomaten. Keine Fragen.', wirkung: { gib: { dosenbier: 1 }, laune: 5 } }, schlecht: { sagt: 'Alarm. Der Automat petzt.', wirkung: { ruf: { personal: -2 }, ton: 'alarm' } } }, { text: 'Weitergehen' }] }] },
  ],
  figuren: [wirt('ines', 'Inés', { hemd: '#3F8EF5', haar: '#28282F' }, { ort: 'savina.savina', platz: 'personal' }, ['08:45', '00:30'], { karte: 'gastro-savina', flag: 'gastro-karte-savina',
    haus: ['Was darf es sein? Das Passwort steht auf dem Untersetzer.', 'Willkommen im White Island. Hier ist alles wie drüben, nur weißer.'], tipp: ['Vor dem Automaten: Drei Kirschen.', 'Wer etwas sucht, trinkt Drahtlos. Man sieht danach mehr.'],
    nah: [{ wenn: { team: 'micha' }, r: 3, sagt: 'Nein. Der Router bleibt zu.', einmal: 'tag' }],
    wahl: [{ text: 'Was läuft da oben?', sagt: k => SAVINA_TV.find(e => gilt(e.wenn, k)).text, wirkung: { laune: 1 } }, { text: 'Das WLAN-Passwort, bitte', sagt: k => (k.team.includes('micha') ? '„Das Passwort ist: passwort.“ Micha weint fast. Er verschlüsselt in Gedanken schon alles neu.' : '„Das Passwort ist: passwort.“ Sie sagt es, ohne rot zu werden.'), wirkung: { laune: 2, flag: { 'gastro-wlan': true } } }] }),
    service('savina', 'Kellnerin', ['savina.savina', 'savina.halle'], [['09:00', '00:30']], { n: 1, hemd: '#3F8EF5' })],
});

// ---------- Gavina: Bar am Freilichttheater. Jeder Drink ist ein Akt ----------
const gavina = lokal('gavina', {
  karte: { name: 'Gavina', text: 'Theaterbar. Vor der Vorstellung, in der Pause, statt der Vorstellung.', warteText: 'Hinter der Bar fällt ein kleiner Vorhang. Dann geht er wieder auf.' },
  posten: [
    po('ersterakt', 'Erster Akt', 'Prosecco und Vorfreude. Noch ist nichts passiert.', { pegel: 16, laune: 8 }, { g: 'g-sekt' }),
    po('tragoedie', 'Tragödie in Rot', 'Rotwein, Bitter, eine Träne vom Regisseur.', { pegel: 28, laune: -8, erholung: 6, zustand: { 'gastro-weinselig': 40 } }, { g: 'g-wein', sagt: 'Es endet schlecht. Aber schön.' }),
    po('komoedie', 'Komödie', 'Prickelt. Man lacht an den falschen Stellen.', { pegel: 19, laune: 14, zustand: { 'gastro-schluckauf': 15 } }, { g: 'g-schirm' }),
    po('lampenfieber', 'Lampenfieber', 'Kalt am Glas, warm im Gesicht. Danach traut man sich auf jede Bühne.', { pegel: 21, 'gastro-mut': 52, 'gastro-koffein': 8 }, { g: 'g-gelb' }),
    po('souffleur', 'Der Souffleur', 'Flüstert dir beim Trinken den nächsten Satz zu.', { pegel: 18, zustand: { 'gastro-redselig': 140 }, laune: 2 }, { g: 'g-lila', sagt: '„Sag: noch einen.“' }),
    po('buehnennebel', 'Bühnennebel', 'Trockeneis. Der Drink ist da irgendwo.', { pegel: 26, zustand: { 'gastro-zeitlupe': 15, 'gastro-schwarzweiss': 30 }, effekt: { art: 'steigt', was: 'rauch', gruppe: true, n: 9 } }, { g: 'g-rauch' }),
    po('zugabe', 'Zugabe', 'Derselbe Drink noch einmal. Alle klatschen.', { pegel: 24, laune: 6, erholung: 2, effekt: { art: 'jubelt', r: 6 } }, { g: 'g-gold', wenn: { heute: { 'gastro-drink': 1 } }, sperre: 'Eine Zugabe gibt es erst nach dem ersten Drink.' }),
    po('premiere', 'Premierenfeier', 'Nur solange die Show läuft oder gerade lief. Mit Häppchen.', { pegel: 20, satt: 12, laune: 9, ruf: { personal: 1 } }, { g: 'g-sekt', wenn: { zeit: ['20:00', '22:30'] }, sperre: 'Gefeiert wird ab acht. Vorher heißt es Probe.' }),
  ],
  an: [tische('', 'gavina', { name: 'Theatertisch' })],
  runde: { gib: { 'gastro-schirmchen': 1 }, laune: 10, tagebuch: 'Gavina: ganze Karte. Standing Ovations, soweit das Stehen noch ging.', sagt: 'Gavina: ganze Karte. Der kleine Vorhang fällt. Du verbeugst dich.' },
  orte: { gavina: { offen: [['17:30', '00:30']], zu: 'Gavina öffnet um halb sechs, lange vor der ersten Klingel.', zugang: [DRAUSSEN, RAUS, ALARM], klang: [{ rauschen: { laut: 0.35, tief: 1700, welle: 0.15 }, musik: { bpm: 104, noten: [55, 59, 62, 67, 0, 62, 59, 0], form: 'sawtooth', laut: 0.1 } }] } },
  figuren: [wirt('zoe', 'Zoé', { hemd: '#6B2B6B', haar: '#B03B2B' }, { ort: 'gavina' }, ['17:15', '00:30'], { karte: 'gastro-gavina', flag: 'gastro-karte-gavina', schoen: true, haus: ['Du kommst zu früh, zu spät oder genau richtig. Dramaturgisch.', 'Willkommen. Du spielst heute den Gast.'], tipp: ['Vor der Show Komödie, danach Tragödie. Nie umgekehrt.', 'Lampenfieber. Und dann ab auf die Bühne.'],
    nah: [{ wenn: { zustand: 'gastro-mutig' }, r: 3, sagt: 'Diese Haltung! Bühne ist da drüben.', einmal: 'tag' }],
    wahl: [{ text: 'Einen Monolog halten', dauert: 5, chance: { basis: 0.3, zustand: { 'gastro-redselig': 0.3, 'gastro-mutig': 0.2, 'gastro-schluckauf': -0.3 } }, gut: { sagt: 'Du sprichst über das Buffet. Drei Tische weinen. Zoé auch.', wirkung: { laune: 12, ruf: { personal: 3 }, effekt: { art: 'jubelt', r: 8 }, tagebuch: 'In der Gavina einen Monolog über das Buffet gehalten. Tränen.' } }, schlecht: { sagt: 'Text vergessen. Der Souffleur ist ausgetrunken.', wirkung: { laune: -5, zustand: { 'gastro-schluckauf': 15 } } } }] }),
    service('gavina', 'Platzanweiser', ['gavina'], [['18:00', '00:00']], { n: 1, hemd: '#6B2B6B', schoen: true, sagt: ['Reihe eins, Tisch vier. Die Sicht ist gut, der Stuhl nicht.'] })],
});

// ---------- Die Bar zwischen La Doña und Il Palazzo: links Mezcal, rechts Grappa ----------
const grenze = lokal('grenze', {
  karte: { name: 'Bar von La Doña und Il Palazzo', text: 'Links Mexiko, rechts Italien. In der Mitte steht Luca-Miguel und lässt sich nicht festlegen.', warteText: 'Luca-Miguel schaut nach links. Dann nach rechts. Dann in die Flasche.' },
  posten: [
    po('mezcalwurm', 'Mezcal mit Mitbewohner', 'Unten im Glas liegt einer. Er war zuerst da.', { pegel: 32, 'gastro-mut': 26, laune: 2 }, { g: 'g-shot', dauert: 3, sagt: 'Nicht kauen.' }),
    po('jalapenita', 'Margarita Jalapeñita', 'Salz, Limette, eine Schote mit Persönlichkeit.', { pegel: 22, 'gastro-schaerfe': 58, 'gastro-saeure': 8 }, { g: 'g-gruen', sagt: 'Erst kalt. Dann nicht mehr.' }),
    po('spritzhalb', 'Halb sieben in Orange', 'Bitter und orange. Der Drink, mit dem alle fotografiert werden.', { pegel: 17, laune: 7, zustand: { 'gastro-goldblick': 30 } }, { g: 'g-orange' }),
    po('grappa', 'Grappa der Nonna', 'Die Nonna brennt ihn selbst. Die Nonna darf das nicht.', { pegel: 35, 'gastro-saeure': -10, erholung: -2 }, { g: 'g-shot', dauert: 3 }),
    po('michelada', 'Bier mit Meinung', 'Bier, Limette, Chili, Salzrand. Mexikos Antwort auf eine Frage, die keiner stellte.', { pegel: 14, 'gastro-schaerfe': 24, satt: 5, kater: -8 }, { g: 'g-bier' }),
    po('negroni', 'Der Buchhalter', 'Ein Drittel, ein Drittel, ein Drittel. Er geht immer auf.', { pegel: 29, erholung: 3, 'gastro-saeure': 5, zustand: { 'gastro-weinselig': 20 } }, { g: 'g-tumbler' }),
    po('horchata', 'Horchata', 'Reismilch mit Zimt. Löscht, was die Küche anrichtet.', { 'gastro-schaerfe': -50, 'gastro-zucker': 12, erholung: 3 }, { g: 'g-weiss', sagt: 'Die Flamme im Mund wird zu einer Kerze.' }),
    po('grenzgaenger', 'Der Grenzgänger', 'Mezcal und Grappa im selben Glas. Beide Seiten beschweren sich.', { pegel: 45, laune: 4, zustand: { 'gastro-seegang': 30, 'gastro-tanzlaune': 30 } }, { g: 'g-schicht', wenn: { gesammelt: { 'gastro-cocktails': ['gastro-mezcalwurm', 'gastro-grappa'] } }, sperre: 'Erst beide Seiten einzeln: Mezcal und Grappa. So will es das Protokoll.' }),
  ],
  an: [theke('dona-palazzo.bar', 1)],
  runde: { ruf: { personal: 3 }, satt: 10, tagebuch: 'Die Bar zwischen Mexiko und Italien leergeprüft. Beide Botschaften sind informiert.', sagt: 'Grenzbar: ganze Karte. Luca-Miguel weint ein bisschen, zweisprachig.' },
  orte: { 'dona-palazzo.bar': { klang: [{ rauschen: { laut: 0.4, tief: 1800 }, musik: { bpm: 108, noten: [64, 0, 67, 64, 69, 0, 67, 0], form: 'triangle', laut: 0.2 } }] } },
  figuren: [wirt('lucamiguel', 'Luca-Miguel', { hemd: '#B03B2B', haar: '#28282F' }, { ort: 'dona-palazzo.bar', platz: 'personal' }, ['17:45', '23:40'], { karte: 'gastro-grenze', flag: 'gastro-karte-grenze', haus: ['Salute! Oder salud. Suchen Sie es sich aus.', 'Mein Vater ist von links, meine Mutter von rechts. Ich stehe in der Mitte. Beruflich.'], tipp: ['Vor La Doña: Horchata bereitstellen lassen.', 'Vor Il Palazzo: den Orangen. Nach Il Palazzo: Grappa.'],
    nah: [{ wenn: { zustand: 'gastro-feuer' }, r: 3, sagt: 'Horchata! Schnell! Für alle Beteiligten!', einmal: 'tag', wirkung: { 'gastro-schaerfe': -15 } }] })],
});

// ---------- Kaffeepause im Foyer des Kongresszentrums: der Raum gehört dem Paket strand, das Buffet steht da so herum ----------
const foyer = (() => { const { karten, punkte } = ausschank('foyer', { name: 'Kaffeepause im Foyer', text: 'Für Teilnehmer. Du nimmst teil. Am Kuchen.', ai: true, warte: 1, art: 'kaffee', sammlung: 'gastro-speisen' }, [
  po('kongresskaffee', 'Kaffee aus der Pumpkanne', 'Seit acht Uhr warm. Um elf schmeckt man es, um drei hört man es.', { 'gastro-koffein': 16, 'gastro-saeure': 15, laune: -1 }, { g: 'g-tasse' }),
  po('kongresskeks', 'Kekse, einzeln verpackt', 'Das Auspacken ist lauter als der Vortrag.', { satt: 5, 'gastro-zucker': 11, ruf: { personal: -1 } }, { g: 'e-dessert', dauert: 3 }),
  po('netzwerksaft', 'Netzwerksaft', 'Man hält ihn in der Hand und nickt. Dafür ist er da.', { 'gastro-zucker': 9, zustand: { 'gastro-redselig': 45 } }, { g: 'g-long' }),
  po('obstkorb', 'Der Apfel vom Obstkorb', 'Glänzt seit Montag.', { satt: 7, zustand: { 'gastro-vitamin': 25 } }, { g: 'e-obst', dauert: 5 })],
  [{ ort: 'kongress.foyer', platz: 'buffet', was: 'coffee', n: 0, sitz: null, name: 'Kaffeepause', zeichen: 'glas' }]); return { karten, punkte }; })();

export default mische(salinas, piacere, bossa, shake, olivera, toni, savina, gavina, grenze, foyer);
