// Mai 2027, 1.5. Tag der Arbeit: „Maibaum klauen“ (Dorfplatz Worringen bei Nacht) und „Stefans Mai-Kundgebung“ (vor der Kieser-Filiale).
// Der Junggesellenverein und die Kieser-Filiale sind ausgedacht (kein echter Verein, kein echter Betrieb).
import { plan, MAI, ART, R, lotse, dran } from './bau.js';

// ---------- Maibaum klauen (46×30, 1–3 Rüther) ----------
// Kette: Säge aus dem Geräteschuppen → Maibaum absägen (laut, dauert) → den Baum zum Anhänger tragen (langsam, klappert).
// Die Maiwache schläft rund um den Baum: Kronkorken und Flaschen (k) klirren beim Drauftreten, Sägen und Klappern in Hörweite
// füllen die Weck-Leiste ebenfalls. Voll = der Verein ist wach. Wer wach ist (Streife, Stefan mit Kleister), quatscht fest.
const maibaum = {
  ...MAI, id: 'm05-maibaum', name: 'Maibaum klauen', place: 'Dorfplatz Worringen, Nacht auf den 1. Mai', theme: 'm05-dorf', dark: true,
  padArt: `${ART}q-bollerwagen`, wake: { step: 0.16, decay: 0.045 },
  objective: { type: 'bring', thing: 'maibaum', label: 'Den Maibaum zum Bollerwagen bringen', art: `${ART}q-maibaum` },
  intro: 'Wer in der Mainacht einen Maibaum klaut, bekommt ihn mit Bier ausgelöst. So ist das im Rheinland. Der Baum steht mitten auf dem Dorfplatz, die Maiwache liegt daneben und schläft. Noch.',
  hint: 'Erst die Säge, dann der Baum, dann ab zum Bollerwagen: immer der goldenen Spur nach. Und leise.',
  regie: lotse({
    ziele: st => { const u = st.units.find(x => x.thing === 'maibaum'), p = st.pads[4]; return u ? [{ x: p.x, y: p.y, wer: u.i, art: `${ART}q-bollerwagen`, text: 'Baum zum Wagen, unten links' }] : dran(st, 'm'); },
    texte: { s: 'Säge holen, Schuppen rechts', m: 'Maibaum absägen, Platzmitte' },
  }),
  tipps: [
    R('wach', 'Wer wach ist, quatscht euch kurz fest. Das kostet Zeit, sonst nichts.', { gegner: ['m05-junggeselle', 'trinker', 'viktor', 'stefan', 'hildegard'], r: 5 }),
    R('saege', 'Sägen ist laut. Oben füllt sich der Balken „Zzz“. Ist er voll, ist der ganze Verein wach.', { hand: 'saege' }),
    R('baum', 'Zwölf Meter Birke klappern beim Laufen. Steigt der Balken, kurz stehen bleiben, dann schlafen sie weiter.', { hand: 'maibaum' }),
    R('laut', 'Zu laut! Stehen bleiben, bis der Balken fällt.', { wenn: st => st.wake > 0.6 }),
    R('auto', 'Das Auto vom Vorsitzenden. Einmal rütteln, und jeder, der wach ist, rennt zur Alarmanlage.', { nah: 'a' }),
    R('korken', 'Kronkorken und Flaschen klirren, wenn man drauftritt. Die Spur führt drum herum.', null, { nurListe: true }),
  ],
  texts: {
    success: 'Der Baum liegt auf dem Bollerwagen und guckt hinten drei Meter raus. Morgen früh steht auf dem Dorfplatz nur noch ein Stumpf mit einem Zettel: „Auslöse: ein Kasten. Pro Meter.“ Tradition ist Tradition.',
    fail: 'Der Baum bleibt stehen. Der Verein feiert das als Sieg.',
    wake: 'Die Maiwache ist wach. Alle gleichzeitig. Für die Uhrzeit sind sie erstaunlich schnell, und ihr habt plötzlich eine Vereinssatzung in der Hand.',
  },
  lines: {
    stefan: { sus: ['Wer schleicht da? Plakatieren ist erlaubt!'], talk: ['Morgen, zehn Uhr, vor Kieser. Heraus zum ersten Mai!', 'Halt mal den Kleister. Solidarisch.', 'Der Baum gehört allen. Also eigentlich dem Kollektiv. Also mir.', 'Erst kleben, dann Bulletproof Coffee. Das ist die Reihenfolge.'], calm: ['Das Plakat hängt schief. Wie die Verhältnisse.'] },
    viktor: { sus: ['Moment. Wer schleicht, hat was vor.'], talk: ['Brauchtum muss man erst mal ausdiskutieren.', 'Ein Baum, der allen gehört, kann nicht geklaut werden. Ungeschlagen logisch.', 'Ich halte hier Wache. Für wen, ist noch offen.'], calm: ['Siehst du. Keine Argumente mehr.'] },
    hildegard: { sus: ['Junge? Bist du das da im Dunkeln?'], talk: ['Junge, komm mal her! Weißt du, wie spät es ist?', 'Tanz in den Mai, ja ja. Um halb drei.', 'Wo ist Christian? Der wollte um zwölf zu Hause sein.'], calm: ['Ich sag ja nix. Aber ich warte.'] },
    trinker: { sus: ['Hicks. Tanz in den Mai?'], talk: ['Tanz mit! Der Mai ist gekommen!', 'Ich such die Maiwache. Ich bin die Maiwache.', 'Noch ein Kölsch auf den Baum!'], calm: ['Wo ist mein Glas?'] },
  },
  things: {
    saege: { art: 'q-saw', label: 'Säge' },
    maibaum: { art: `${ART}q-maibaum-liegt`, label: 'Maibaum', slow: 0.55, clink: { ms: 1400, r: 5, rest: 700 } },
  },
  legend: {
    s: { art: 'q-saw', name: 'Säge im Geräteschuppen', ms: 2500, quiet: true, gives: 'saege', say: 'Eigentum der Freiwilligen Feuerwehr. Ich bring sie zurück. Irgendwann.' },
    m: { art: `${ART}q-maibaum`, name: 'Maibaum', ms: 4000, noise: 4, tall: true, needs: 'saege', gives: 'maibaum', n: 1, done: 'Baum fällt!', say: 'Zwölf Meter Birke. Und alle schlafen.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    a: { art: 'q-auto', name: 'Auto vom Vorsitzenden', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'TÜDELÜ! TÜDELÜ!' }, done: 'Gleich geht die Alarmanlage los.', say: 'Einmal am Türgriff rütteln reicht bei dem.' },
    f: { art: 'q-aushang', name: 'Vereinstafel', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Junggesellenverein, gegründet 1887. Verheiratete Mitglieder: null. Läuft.' },
    z: { art: 'q-dose', name: 'Zapfanlage am Bierwagen', ms: 2000, quiet: true, done: 'Abgedreht.', say: 'Der Hahn ist zu. Tradition hat Öffnungszeiten.' },
  },
  layouts: [{
    id: 'dorfplatz', name: 'Dorfplatz', gate: [6, 25],
    map: plan(46, 30)
      .room(1, 1, 44, 28)
      .block(5, 1, 12, 5).block(16, 1, 23, 4).block(28, 1, 35, 5)       // Häuser oben
      .block(1, 9, 4, 15).block(8, 11, 13, 14)                          // Haus links, Bierwagen
      .block(37, 8, 43, 13).room(38, 9, 42, 12).put('D', [37, 11])      // Geräteschuppen
      .block(30, 20, 36, 24).block(14, 22, 19, 25)                      // Häuser unten
      .room(2, 24, 4, 26, 'P')
      .put('m', [23, 13]).put('s', [42, 9]).put('a', [41, 26]).put('f', [14, 12]).put('z', [10, 15])
      .h('k', 10, 20, 22).h('k', 10, 24, 26).h('k', 16, 20, 22).h('k', 16, 24, 26)   // Kronkorken rund um den Baum, vier Lücken
      .v('k', 19, 10, 12).v('k', 19, 14, 16).v('k', 27, 10, 12).v('k', 27, 14, 16)
      .put('k', [30, 12], [31, 13], [16, 15], [17, 13], [33, 16], [26, 19], [21, 19], [36, 15], [35, 10])
      .put('T', [15, 8], [31, 8], [15, 19], [29, 18], [23, 21], [7, 21], [40, 16])    // Laternen
      .put('~', [17, 11], [18, 11], [28, 15], [29, 15], [21, 18], [22, 18], [26, 8], [27, 8], [10, 17], [11, 17], [34, 14], [35, 14],
        [12, 8], [13, 8], [40, 18], [41, 18], [24, 23], [25, 23], [8, 22], [9, 22], [25, 6], [38, 4], [39, 4], [3, 18], [4, 18], [38, 22], [39, 22])
      .rows(),
    variants: [{
      id: 'maiwache', name: 'Maiwache', desc: 'Drei Junggesellen schlafen rund um den Baum, einer dreht seine Runde um den Platz. Ein später Tänzer sucht noch den Tanz in den Mai, und oben am Weg zum Schuppen sitzt Viktor und hält Wache, er weiß nur noch nicht, für wen.',
      enemies: [
        { type: 'm05-junggeselle', at: [21, 12], dir: 0, sleeps: true },
        { type: 'm05-junggeselle', at: [25, 14], dir: 180, sleeps: true },
        { type: 'm05-junggeselle', at: [25, 11], dir: 90, sleeps: true },
        { type: 'm05-junggeselle', at: [7, 7], dir: 0, patrol: [[7, 7, 3000], [34, 7, 3000], [34, 18, 3000], [7, 18, 3000]] },
        { type: 'trinker', at: [16, 20], dir: 0, patrol: [[16, 20, 1500], [28, 20, 1500]] },
        { type: 'viktor', at: [35, 6], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'plakate', name: 'Stefan klebt Plakate', desc: 'Stefan plakatiert oben an den Häusern für seine Kundgebung und schaut dabei auf die Wand. Die Maiwache schläft diesmal näher am Bierwagen, einer sitzt wach am Tisch, und unten läuft Hildegard über den Platz und sucht ihren Jungen. Es ist halb drei.',
      enemies: [
        { type: 'm05-junggeselle', at: [22, 11], dir: 0, sleeps: true },
        { type: 'm05-junggeselle', at: [24, 15], dir: 180, sleeps: true },
        { type: 'm05-junggeselle', at: [20, 14], dir: 90, sleeps: true },
        { type: 'm05-junggeselle', at: [33, 17], dir: 180, look: [180, 90] },
        { type: 'stefan', at: [14, 7], dir: 270, patrol: [[14, 7, 5000, 270], [25, 6, 5000, 270], [36, 7, 5000, 270]] },
        { type: 'hildegard', at: [8, 19], dir: 0, patrol: [[8, 19, 3000], [26, 21, 3000]] },
      ],
    }],
  }],
};

// ---------- Stefans Mai-Kundgebung (64×28, 2–3 Rüther, alle müssen ins Foyer) ----------
// Die Kundgebung füllt die ganze Straße vor der Kieser-Filiale. Takt: Ruft Stefan eine Parole, schauen alle Demonstranten zur
// Bühne und sehen nichts, dafür hält das Megafon jeden fest, der näher als 4 Kacheln steht. Drei Wege ins Foyer: mitten durch
// die Menge zum Haupteingang (hinter dem Absperrgitter, von Norden: Stefan schaut nie dorthin), durch die Gasse hinter den
// Häusern im Norden zum Seiteneingang oder durch die Gasse im Süden zum Lieferanteneingang.
const SCHILD = { id: 'schild', slow: 0.8, label: 'Demo-Schild' };
const kundgebung = {
  ...MAI, id: 'm05-kundgebung', name: 'Stefans Mai-Kundgebung', place: 'Vor der Kieser-Filiale', theme: 'm05-dorf',
  takt: { a: 9000, b: 6000, at: [50, 13], label: 'Stefan ruft eine Parole' },
  objective: { type: 'reach', label: 'Durch die Demo ins Foyer', art: 'q-tresen' },
  intro: 'Tag der Arbeit. Stefan hat vor der Kieser-Filiale eine Kundgebung angemeldet, mit Megafon und dreißig Leuten, die eigentlich trainieren wollten. Ihr wollt auch nur rein.',
  hint: 'Bringt alle ins Foyer ganz rechts. Ruft Stefan eine Parole, schaut die Menge zur Bühne: Das ist eure Lücke.',
  regie: lotse({
    bilder: ['q-tresen'],
    ziele: st => {
      const drin = (x, y) => st.tiles[Math.floor(y) * st.w + Math.floor(x)] === 'Z', l = st.units.filter(u => !u.down && !drin(u.x, u.y)), steht = l.filter(u => !u.path.length || !drin(u.path.at(-1).x, u.path.at(-1).y));
      return (steht.length ? steht : l).map(u => { const z = st.zone[20 + u.i * 3]; return { x: z.x, y: z.y, wer: u.i, art: 'q-tresen', text: 'ins Foyer, ganz rechts' }; });
    },
  }),
  tipps: [
    R('alle', 'Tippt unten auf „Alle“, dann gehen alle zusammen.', { ab: 1200 }),
    R('demo', 'Wer euch sieht, will eine Unterschrift. Das dauert ein paar Sekunden, mehr passiert nicht.', { gegner: 'm05-demonstrant', r: 5 }),
    R('parole', 'Parole! Alle schauen zur Bühne, keiner zu euch. Jetzt durch.', { wenn: st => st.taktB }),
    R('megafon', 'Nicht zu nah ans Megafon, wenn Stefan ruft. Sonst steht ihr stramm.', { nah: 'g', r: 8 }),
    R('mischpult', 'Das Mischpult. Einmal ganz aufdrehen, und alle in Hörweite laufen zum Pfeifen.', { nah: 'r' }),
    R('hinten', 'Hinter den Häusern oben und unten laufen Gassen bis zum Seiteneingang.', null, { nurListe: true }),
  ],
  texts: {
    success: 'Drinnen ist es still. Draußen fordert Stefan den Sechsstundentag bei vollem Beitragsausgleich. Am Empfang fragt jemand, ob ihr zur Demo gehört. Ihr gehört zur Beinpresse.',
    fail: 'Die Rüther stehen noch in der Kundgebung. Einer hat jetzt ein Schild.',
  },
  lines: {
    stefan: {
      sus: ['Genosse? Wohin so eilig?', 'Halt. Streikposten.'],
      talk: ['Arbeit ist Training! Training ist Arbeit! Unterschreib hier.', 'Der Achtstundentag gilt auch an der Beinpresse.', 'Bulletproof Coffee für alle. Steht im Flugblatt, Punkt vier.', 'Nach Kieser ist man breit. Das ist der Mehrwert, den uns keiner nimmt.'],
      calm: ['Wo war ich? Ach ja: Enteignung der Hantelbank.'],
    },
    ramona: { sus: ['Auch frei heute?'], talk: ['Tag der Arbeit? Ich hab frei. Wie immer.', 'Feierabend! Schon seit 2019.', 'Ich demonstriere nicht. Ich guck nur, ob es was umsonst gibt.'], calm: ['Dann eben nicht. Ich hab Zeit.'] },
    ordnungsamt: { talk: ['Ist die Versammlung angemeldet? Sind SIE angemeldet?', 'Hier ist heute Halteverbot. Auch für Fußgänger.'], help: ['Ausweis, bitte. Wegen der Versammlung.', 'Gehören Sie zur Kundgebung? Dann bitte hinter das Gitter.'] },
    security: { sus: ['Ordner. Stehen bleiben.'], talk: ['Hier geht es nur für Redner durch.', 'Der Seiteneingang ist zu. Offiziell.'] },
    trinker: { sus: ['Hicks. Ist das der Tanz in den Mai?'], talk: ['Ich bin seit gestern auf dieser Demo. Glaub ich.', 'Wofür sind wir? Egal. Dafür!', 'Hoch die internationale … dings.'], calm: ['Wo ist das Bier?'] },
  },
  legend: {
    g: { art: `${ART}q-megafon`, name: 'Stefans Megafon', n: 0, zone: { r: 4, a: 9000, b: 6000, hold: 3000, text: 'ARBEIT IST TRAINING!' } },
    // Ablenkung und Fundstücke
    r: { art: 'q-mikro', name: 'Mischpult', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 2500, r: 12, text: 'FIIIIIIEP!' }, done: 'Gleich pfeift es.', say: 'Regler ganz nach rechts. Das nennt man Rückkopplung.' },
    u: { art: 'q-zettel', name: 'Unterschriftenliste', ms: 2000, quiet: true, done: 'Durchgezählt.', say: 'Dreißig Unterschriften. Neunundzwanzigmal dieselbe Handschrift.' },
    b: { art: 'q-paket', name: 'Karton mit Flugblättern', ms: 2000, quiet: true, done: 'Eins gelesen.', say: '„Butter in den Kaffee, Brot für die Welt.“ Das steht da wirklich.' },
  },
  layouts: [{
    id: 'strasse', name: 'Straße vor der Filiale', gate: [5, 16],
    map: plan(64, 28)
      .room(1, 1, 62, 26)
      .block(6, 3, 15, 6).block(18, 3, 27, 6).block(30, 3, 39, 6).block(42, 3, 49, 6)         // Häuser oben, dahinter die Gasse (y 1–2)
      .block(6, 21, 15, 24).block(18, 21, 27, 24).block(30, 21, 39, 24).block(42, 21, 49, 24) // Häuser unten, dahinter die Gasse (y 25–26)
      .block(53, 7, 61, 19).room(54, 8, 60, 18, 'Z').put('D', [53, 13], [57, 7], [57, 19])    // Kieser-Filiale: Foyer = Ziel, drei Eingänge
      .room(2, 12, 4, 14, 'P')
      .v('T', 47, 9, 17)                                                                       // Absperrgitter vor der Bühne
      .put('g', [50, 12]).put('r', [22, 8]).put('u', [34, 19]).put('b', [10, 19])
      .put('T', [9, 9], [28, 19], [40, 8], [51, 3], [51, 23], [17, 13])                        // Laternen
      .put('~', [10, 12], [11, 12], [14, 16], [15, 16], [22, 11], [23, 11], [21, 17], [22, 17], [34, 10], [35, 10], [33, 15], [34, 15], [40, 17], [41, 17], [44, 11], [45, 11],
        [7, 17], [8, 17], [28, 13], [29, 13], [16, 1], [28, 2], [40, 1], [17, 25], [29, 26], [41, 25], [55, 3], [56, 3], [55, 23], [56, 23], [3, 5], [3, 21], [49, 8], [49, 18])
      .rows(),
    variants: [{
      id: 'kundgebung', name: 'Hauptkundgebung', desc: 'Die Menge steht in drei dichten Blöcken die ganze Straße entlang. In der Gasse oben lehnt Ramona, vor dem Seiteneingang passt ein Ordner auf. In der Gasse unten kontrolliert das Ordnungsamt.',
      enemies: [
        { type: 'stefan', at: [50, 13], dir: 180, look: [180, 90] },
        { type: 'm05-demonstrant', at: [12, 10], dir: 90, look: [90, 180], takt: true },
        { type: 'm05-demonstrant', at: [14, 14], dir: 180, look: [180, 270], takt: true, tag: SCHILD },
        { type: 'm05-demonstrant', at: [13, 18], dir: 270, look: [270, 180], takt: true },
        { type: 'm05-demonstrant', at: [19, 12], dir: 180, look: [180, 90], takt: true },
        { type: 'm05-demonstrant', at: [20, 16], dir: 270, look: [270, 180], takt: true },
        { type: 'm05-demonstrant', at: [25, 9], dir: 90, look: [90, 180], takt: true },
        { type: 'm05-demonstrant', at: [26, 14], dir: 180, look: [180, 270, 90], takt: true },
        { type: 'm05-demonstrant', at: [25, 18], dir: 270, look: [270, 180], takt: true, tag: SCHILD },
        { type: 'm05-demonstrant', at: [31, 11], dir: 180, look: [180, 90], takt: true },
        { type: 'm05-demonstrant', at: [32, 17], dir: 180, look: [180, 270], takt: true },
        { type: 'm05-demonstrant', at: [37, 9], dir: 90, look: [90, 180], takt: true },
        { type: 'm05-demonstrant', at: [38, 13], dir: 180, look: [180, 270, 90], takt: true, tag: SCHILD },
        { type: 'm05-demonstrant', at: [37, 18], dir: 270, look: [270, 180], takt: true },
        { type: 'm05-demonstrant', at: [43, 13], dir: 180, look: [180, 90, 270], takt: true },
        { type: 'ramona', at: [30, 1], dir: 180, look: [180, 90] },
        { type: 'security', at: [54, 5], dir: 180, look: [180, 90, 0] },
        { type: 'ordnungsamt', at: [20, 25], dir: 0, patrol: [[20, 25, 2000], [46, 26, 2000]] },
        { type: 'trinker', at: [52, 25], dir: 0, patrol: [[52, 25, 1500], [60, 22, 1500]] },
      ],
    }, {
      id: 'abmarsch', name: 'Der Demozug setzt sich in Bewegung', desc: 'Die halbe Menge zieht schon die Straße rauf und runter, vor der Bühne stehen nur noch die Treuesten. Dafür läuft das Ordnungsamt jetzt durch die Gasse oben, der Ordner steht am Lieferanteneingang unten, und Ramona schaut sich das Ganze vom Straßenrand an.',
      enemies: [
        { type: 'stefan', at: [50, 13], dir: 180, look: [180, 90] },
        { type: 'm05-demonstrant', at: [31, 11], dir: 180, look: [180, 90], takt: true },
        { type: 'm05-demonstrant', at: [32, 17], dir: 180, look: [180, 270], takt: true },
        { type: 'm05-demonstrant', at: [37, 9], dir: 90, look: [90, 180], takt: true },
        { type: 'm05-demonstrant', at: [38, 13], dir: 180, look: [180, 270, 90], takt: true, tag: SCHILD },
        { type: 'm05-demonstrant', at: [37, 18], dir: 270, look: [270, 180], takt: true },
        { type: 'm05-demonstrant', at: [43, 13], dir: 180, look: [180, 90, 270], takt: true },
        { type: 'm05-demonstrant', at: [8, 10], dir: 0, patrol: [[8, 10, 1000], [44, 9, 1000]], tag: SCHILD },
        { type: 'm05-demonstrant', at: [44, 15], dir: 180, patrol: [[44, 15, 1000], [8, 14, 1000]] },
        { type: 'm05-demonstrant', at: [10, 18], dir: 0, patrol: [[10, 18, 1500], [44, 18, 1500]] },
        { type: 'm05-demonstrant', at: [26, 12], dir: 0, patrol: [[26, 12, 1500], [42, 12, 1500], [26, 16, 1500]] },
        { type: 'ramona', at: [16, 8], dir: 90, look: [90, 0, 180] },
        { type: 'ordnungsamt', at: [18, 1], dir: 0, patrol: [[18, 1, 2000], [48, 2, 2000]] },
        { type: 'security', at: [55, 22], dir: 180, look: [180, 270, 0] },
        { type: 'trinker', at: [8, 25], dir: 0, patrol: [[8, 25, 1500], [40, 26, 1500]] },
      ],
    }],
  }],
};

export default [maibaum, kundgebung];
