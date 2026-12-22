// Weinlese an der Mosel: Gegnertypen, Schauplätze und die Event-Fähigkeit des Monats.
// Stefan und die Rüther als Hindernis sind vorhandene Typen (stefan aus js/jahr/figuren.js, hildegard aus der Engine); ihre Sprüche
// für diesen Monat stehen je Mission unter lines. Stefan redet über Kieser, Bulletproof Coffee und Umverteilung, nie über Viktors Geruch.
import { A } from './bau.js';

export const ENEMIES = {
  // Duschkontrolle: seit „Nie wieder duschen“ gibt es sie auf dem Platz. Kündbar wie jede normale Wache.
  'm09-kontrolle': {
    name: 'Duschkontrolleur', sight: 6, angle: 80, speed: 2.4, hp: 80, dps: 5, sprite: A('q-kontrolle'), quits: true, opt: { talks: 5000 },
    lines: {
      sus: ['Moment. Ihre Haare sind trocken.', 'Duschmarke, bitte.'],
      talk: ['Duschpflicht laut Platzordnung Paragraf sieben. Aus gegebenem Anlass.', 'Die Marke gilt vierundzwanzig Stunden. Ihre ist von nie.', 'Wir hatten hier mal einen, der hat das Wasser abgedreht. Seitdem kontrollieren wir.', 'Einmal einseifen, einmal abspülen. Ich zähle mit.'],
      calm: ['Der kommt mir bekannt vor.', 'Ich trag das ins Duschbuch ein.'], wake: ['Wo ist meine Stempelkarte?'],
    },
  },
  'm09-kioskmann': {
    name: 'Kioskbesitzer', sight: 6, angle: 90, speed: 2, hp: 90, dps: 5, sprite: A('q-kioskmann'), special: true, opt: { talks: 6000 },
    lines: {
      sus: ['Moment mal. Was wird das denn?', 'Sie waren doch eben schon an der Kasse.'],
      talk: ['Unlimited? Auf der Karte steht „Bonuskarte Getränkemarkt“.', 'So viel Grillkohle kauft kein Mensch. Was haben Sie vor?', 'Die Brötchen sind abgezählt. Pro Wohnwagen vier.', 'Ich muss da kurz beim Kartenanbieter anrufen. Bleiben Sie mal stehen.'],
      calm: ['Na gut. Umsatz ist Umsatz.', 'Ich zähl das gleich nach.'], wake: ['Wer steht an der Kasse?'],
    },
  },
  'm09-aushilfe': {
    name: 'Aushilfe im Kiosk', sight: 4, angle: 100, speed: 2.2, hp: 60, dps: 3, sprite: A('q-aushilfe'), quits: true, opt: { talks: 4000, resets: 'abcfg' },
    lines: {
      sus: ['Suchen Sie was Bestimmtes?'],
      talk: ['Das Regal hab ich gerade erst aufgefüllt.', 'Pfand bitte nur am Automaten.', 'Der Chef sagt, ich soll auf die mit der Karte achten.'],
      reset: ['Schon wieder leer? Ich füll auf.', 'Nachschub kommt!'], calm: ['Ich bin im Lager.'], wake: ['Hab ich Pause?'],
    },
  },
  // Winzer: sieht weit und schmal die Rebzeilen entlang, nimmt die Trauben ab und stellt jeden zur Rede
  'm09-winzer': {
    name: 'Winzer', sight: 8, angle: 50, speed: 2.4, hp: 100, dps: 6, sprite: A('q-winzer'), special: true, opt: { confiscate: true, always: true, talks: 5000 },
    lines: {
      sus: ['Wer raschelt da in meinem Riesling?', 'Das ist kein Wanderweg.'],
      talk: ['Das ist Steillage. Hier liest nur, wer auch schneidet.', 'Wissen Sie, was so ein Stock im Jahr an Arbeit macht?', 'Zum Probieren kommen Sie bitte in die Straußwirtschaft. Mit Geld.'],
      take: ['„Lesen“? Die hängen wir schön wieder dran.', 'Das sind meine. Die erkenne ich am Öchsle.'], help: ['Hände vorzeigen. Blaue Finger?', 'Sie stehen in meinem Weinberg. Erklären Sie mal.'],
      calm: ['Stare. Bestimmt wieder die Stare.', 'Ich seh nach dem Traktor.'], wake: ['Ist die Kelter an?'],
    },
  },
  'm09-leser': {
    name: 'Erntehelfer', sight: 5, angle: 90, speed: 2, hp: 70, dps: 4, sprite: A('q-leser'), quits: true, opt: { confiscate: true, talks: 3000 },
    lines: {
      sus: ['Ey. Die Kiste gehört auf den Hänger.'], talk: ['Die Kiste gehört auf den Hänger.'],
      take: ['Die Kiste kommt auf den Hänger. Danke fürs Tragen.', 'Falsche Richtung. Der Hänger steht oben.'],
      calm: ['Weiter. Bis Mittag muss die Zeile leer sein.'], wake: ['Schon Vesper?'],
    },
  },
  'm09-weinkoenigin': {
    name: 'Weinkönigin', sight: 5, angle: 120, speed: 1.9, hp: 70, dps: 3, sprite: A('q-weinkoenigin'), opt: { talks: 6000 },
    lines: {
      sus: ['Huhu! Schon probiert?'],
      talk: ['Ein Foto mit der Weinkönigin? Bitte lächeln.', 'Der Federweißer ist dieses Jahr besonders spritzig. Sagt mein Vater. Der macht ihn.', 'Ich hab noch eine Schärpe übrig. Wollen Sie Weinprinz werden?'],
      calm: ['Ich muss weiter winken.'], wake: ['Sitzt die Krone?'],
    },
  },
  'm09-feuerwerker': {
    name: 'Feuerwerker', sight: 6, angle: 80, speed: 2.3, hp: 100, dps: 6, sprite: A('q-feuerwerker'), special: true, opt: { talks: 5000 },
    lines: {
      sus: ['Halt. Sperrbereich.', 'Wer läuft da durch die Abschusszone?'],
      talk: ['Der Wohnwagen steht ideal. Flaches Dach, freie Bahn. Der bleibt.', 'Abstand halten. Hier liegen vierhundert Schuss.', 'Rampe drei ist Rampe drei. Egal, wem sie gehört.', 'Unterschreiben Sie hier. Haftungsausschluss.'],
      reset: ['Die Stütze bleibt unten. Die Rampe muss stehen.', 'Wer kurbelt hier an meiner Rampe?'],
      calm: ['Zurück ans Zündpult.', 'Noch zwei Batterien aufs Dach.'], wake: ['Wo ist mein Zündschlüssel?'],
    },
  },
  'm09-angler': {
    name: 'Angler', sight: 5, angle: 70, speed: 1.6, hp: 70, dps: 3, sprite: A('q-angler'), quits: true, opt: { talks: 4000 },
    lines: {
      sus: ['Pssst! Die beißen gerade.'],
      talk: ['Sie fahren mir durch die Schnur!', 'Hier steht seit vier Uhr ein Zander. Jetzt nicht mehr.', 'Paddeln ist auch nur Lärm mit Stiel.'],
      calm: ['Wieder nichts.'], wake: ['Hat es gezupft?'],
    },
  },
  'm09-dampfer': {
    name: 'Ausflugsschiff', heldText: 'Aufgehalten!', sight: 3.5, angle: 200, speed: 1.5, hp: 300, dps: 0, sprite: A('q-dampfer'), special: true, opt: { talks: 4000 },
    lines: {
      sus: ['TUUUT!'], talk: ['TUUUT! Vorfahrt für die Fahrgastschifffahrt!', 'Durchsage: Links sehen Sie ein Kanu. Es hat keine Vorfahrt.', 'Bitte nicht am Rumpf festhalten. Kaffee und Kuchen nur für Fahrgäste.'],
      calm: ['Leinen los.'], wake: ['Maschine läuft.'],
    },
  },
  'm09-schwan': {
    name: 'Schwan', heldText: 'Angefaucht!', sight: 3, angle: 140, speed: 2.4, hp: 40, dps: 3, sprite: A('q-schwan'), opt: { talks: 3000 },
    lines: { sus: ['*zisch*'], talk: ['FAUCH!', '*schlägt mit den Flügeln*'], calm: ['*gründelt*'], wake: ['*schüttelt sich*'] },
  },
  // Gegner im Kanurennen: sehen nichts, paddeln nur zum Ziel. Wer zuerst da ist, gewinnt.
  'm09-kanu-stefan': {
    name: 'Stefan im Kanu', sight: 0, angle: 0, speed: 2.5, hp: 150, dps: 0, sprite: A('q-kanu-stefan'), special: true, opt: { runner: true },
    lines: { talk: ['Kurze Pause. Bulletproof Coffee.', 'Nach Kieser bin ich zu breit fürs Kanu.'], wake: ['Weiter. Paddeln ist auch Rücken.'] },
  },
  'm09-kanute': {
    name: 'Dauercamper im Kanu', sight: 0, angle: 0, speed: 2.3, hp: 70, dps: 0, sprite: A('q-kanute'), opt: { runner: true },
    lines: { talk: ['Ich paddel hier seit 1987. Das ist meine Bahn.'], wake: ['Weiter geht’s.'] },
  },
};

// Schauplätze: der Campingplatz aus „Nie wieder duschen“ (Kachelarten wie das Thema mosel: Gras, Häuser und Wohnwagen, Zelte,
// Rebzeilen, Duschen, Hecken, Fluss), im September mit erstem Herbstlaub in den Baumkronen (ta). Abend = Dämmerung fürs Finale.
const MOSEL = { bg: '#1b2e1c', floor: 'grass', wall: 'camp', cover: 'tent', edge: true, cone: '#F4E8C8', coneK: 1.8, f1: '#86b552', f2: '#7aa94a', fd: '#5f8f3a', fl: '#e0a52b', w1: '#b8573d', w2: '#e8dcc0', w3: '#7e3426', wl: '#d98366', wf: '#bfae8c', v1: '#4e8a35', v2: '#b07a20', v3: '#6b3a7a', d1: '#9a8a70', d2: '#5e5240', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5', k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', ta: '#d98a2b', tr: '#6b4423', h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', c1: '#f1ece0', c2: '#cfc8b6', c3: '#9a9384' };
export const THEMES = {
  'm09-camp': { ...MOSEL },
  'm09-abend': { ...MOSEL, bg: '#141a2c', coneK: 2, f1: '#5f8f57', f2: '#568650', fd: '#42703f', q1: '#22406e', q2: '#2b4f84', q3: '#44689c', ql: '#f2c94c', t1: '#4f8a45', t2: '#2f6134', t3: '#1c4023', h1: '#2f6134', h2: '#244d2a', h3: '#17371d', hl: '#447a45', c1: '#d9d6cf', c2: '#b7b3aa', c3: '#86837b' },
  // Fluss: Deckung ist Schilf statt Zelt
  'm09-fluss': { ...MOSEL, cover: 'reed', v1: '#a8b85a', v2: '#6f8f3a', v3: '#8a7a3a' },
  // Kiosk: Linoleum, Regalwände, Kartons als Deckung
  'm09-kiosk': { bg: '#241c12', floor: 'lino', wall: 'shelf', cover: 'box', cone: '#3F8EF5', coneK: 1.3, f1: '#e3d6b4', f2: '#d8caa4', fd: '#b8a983', w1: '#9a6a3c', w2: '#6a4424', w3: '#452b14', wl: '#b98a58', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f' },
};
export const THEME_BG = { 'm09-camp': 'art/bg-mosel.png', 'm09-abend': 'art/bg-mosel.png', 'm09-fluss': 'art/bg-mosel.png', 'm09-kiosk': 'art/bg-mosel.png' };

// Event-Fähigkeit: Belohnung der Mission „Federweißer“, danach im dritten Slot von Christian (wirkt wie Viktors Argumentationslogik)
export const ABILITIES = {
  'm09-schoppen': {
    as: 'argue', units: ['christian'], name: 'Ein Schoppen Federweißer', icon: A('ab-schoppen'), say: 'Probier mal. Der gärt noch.',
    stages: [{ target: 'enemy', range: 3, los: true, ms: 7000, cd: 22_000 }, { ms: 10_000, range: 4 }, { second: 3 }],
    texts: ['Eine Wache bis 3 Kacheln trinkt 7 s lang einen Schoppen und merkt nichts. Abklingzeit 22 s.', '10 s, wirkt bis 4 Kacheln.', 'Eine zweite Wache daneben trinkt mit.'],
  },
};
