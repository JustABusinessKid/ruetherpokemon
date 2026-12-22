// Lichterkrieg mit den Rubberts: fünf der sechs Missionen des Monats (die sechste, „Glühwein gegen Bitcoin“, spielt auf dem
// Weihnachtsmarkt: a/gluehwein.js; das Finale: a/heiligabend.js). Alle fünf spielen auf derselben Grundkarte (a/bau.js nachbarn):
// Hildegards Haus, das Nachbarhaus, in das die Rubberts für den Dezember gezogen sind, zwei Vorgärten, eine Straße.
// Jede Karte: zwei Varianten, mehrere Wege (Straße, Gärten, Gasse mit den Seiteneingängen), eine Ablenkung, zwei Fundstücke,
// Speicherpunkte (strikes: 3 = nach drei Verwarnungen zurück zum letzten).
import { nachbarn, LAYOUT, BASIS, art, fremd, laerm, fund } from './bau.js';

const ORT = 'Hagen, Hüttenbergstraße: Hildegards Haus und das Nachbarhaus';
const karte = (id, name, bau, variants) => [{ id, name, gate: [6, 26], ...LAYOUT, map: bau(nachbarn()).rows(), variants }];

// ---------- 28.11. Stromkasten: Micha und Christian zapfen den Rubberts Strom ab ----------
const stromkasten = {
  ...BASIS, id: 'm12-stromkasten', name: 'Stromkasten', place: ORT, theme: 'm12-nachbarn', strikes: 3, key: 'vierkant',
  objective: { type: 'do', label: 'Drei Leitungen bei den Rubberts anzapfen', art: art('kabeltrommel') },
  intro: 'Seit die Rubberts nebenan eingezogen sind, leuchtet ihr Vorgarten bis Dortmund, und bei Hildegard fliegt die Sicherung, sobald die zweite Lichterkette brennt. Christian hat nachgerechnet: Der Strom der Rubberts kostet Hildegard nichts. Micha hat drei Kabeltrommeln in der Diele stehen. Der Plan steht: drei Leitungen anzapfen, am Stromkasten in der Gasse, an der Steckdose neben der Haustür der Rubberts und am Verteiler unter dem Aufblas-Rentier.',
  hint: 'Kabeltrommeln stehen in Hildegards Diele, jeder trägt eine. Wer länger am Stück rennt, rattert damit: in Etappen laufen. Der Stromkasten in der Gasse hängt hinter einer Gittertür: Der Vierkantschlüssel liegt in Hildegards Küche (Christian kriegt die Tür auch so auf). Vater Rubbert dreht Runden um seine Lichter, Stefan protestiert auf der Straße mit Schild. Die Zeitschaltuhr hinten im Garten der Rubberts lässt kurz alles ausgehen: Dann laufen alle hin. Jede angezapfte Leitung ist ein Speicherpunkt.',
  texts: {
    success: 'Drei Kabel verschwinden unter der Hecke. Bei Hildegard brennen jetzt vierzehn Lichterketten, bei den Rubberts wundert man sich über den Zähler. Christian nennt es „Plus 70 Prozent Helligkeit bei null Kosten“. Micha hat eine Trommel übrig und schließt die PS3 mit an.',
    fail: 'Bei Hildegard bleibt es bei einer Lichterkette.',
    thrown: 'Dreimal erwischt. Vater Rubbert bringt euch persönlich zum Gartentor und erklärt auf dem Weg jedes Lämpchen.',
  },
  lines: {
    'mutter-rubbert': { talk: ['Huhu! Wollt ihr gucken kommen? Wir haben auch hinten geschmückt!', 'Was tragt ihr denn da? Ach, ihr helft dem Papa beim Verkabeln!', 'Bei Hildegard ist es ja so dunkel. Soll ich ihr eine Kerze rüberbringen?'] },
    'm07-nachbar': { talk: ['Seit die da wohnen, brauch ich nachts eine Schlafmaske.', 'Zwölftausend Lämpchen. Ich hab beim Ordnungsamt angerufen. Die fanden es schön.', 'Und was machen Sie da mit dem Kabel?'] },
  },
  things: {
    kabel: { art: art('kabeltrommel'), label: 'Kabeltrommel', slow: 0.85, clink: { ms: 2600, r: 6, rest: 600 } },
    vierkant: { art: 'q-key', label: 'Vierkantschlüssel' },
  },
  legend: {
    k: { art: art('kabeltrommel'), name: 'Michas Kabeltrommeln', ms: 1200, gives: 'kabel', quiet: true, say: 'Fünfzig Meter. Reicht bis zu den Rubberts und zurück.' },
    x: { art: 'q-key', name: 'Schlüsselbrett', ms: 1500, gives: 'vierkant', n: 1, quiet: true, done: 'Vierkant gefunden.', say: 'Hängt zwischen Kellerschlüssel und „weiß keiner mehr“.' },
    s: { art: art('stromkasten'), name: 'Stromkasten der Rubberts', ms: 5000, needs: 'kabel', goal: true, cp: true, done: 'Angezapft!', say: 'Der Zähler dreht sich wie Christians Depot. Nur schneller.' },
    a: { art: art('steckdose'), name: 'Steckdose an der Haustür', ms: 4000, needs: 'kabel', goal: true, cp: true, quiet: true, done: 'Angezapft!', say: 'Da hing nur eine Lichterkette dran. Eine von neunzig.' },
    v: { art: art('steckerturm'), name: 'Verteiler unter dem Rentier', ms: 4000, needs: 'kabel', goal: true, cp: true, quiet: true, done: 'Angezapft!', say: 'Sieben Mehrfachstecker hintereinander. Der achte ist jetzt unserer.' },
    r: { art: art('rentier'), name: 'Aufblas-Rentier', n: 0, tall: true },
    z: laerm(art('zeitschaltuhr'), 'Zeitschaltuhr der Rubberts', 'KLACK! Bei Rubberts ist alles dunkel!', 'Auf „aus“. Für genau drei Sekunden gehört die Straße wieder Hildegard.', 16),
    f: fund('q-zettel', 'Stefans Flugblätter', '„Lichter sind Klassenkampf.“ Darunter, kleiner: „Bulletproof Coffee für alle.“'),
    g: fund('q-postfach', 'Briefkasten der Rubberts', 'Post vom Versorger: der neue Abschlag. Vierstellig. Im Monat.'),
  },
  layouts: karte('nachbarn', 'Zwei Häuser, zwei Vorgärten', P => P
    .h('#', 5, 22, 25).put('L', [23, 5]).put('s', [25, 2])                            // Verschlag mit dem Stromkasten oben in der Gasse
    .put('k', [19, 12]).put('x', [8, 2]).put('a', [33, 15]).put('r', [38, 19]).put('v', [39, 19]).put('z', [45, 17]).put('f', [20, 26]).put('g', [37, 23])
    .put('~', [6, 18], [7, 18], [15, 20], [19, 17], [3, 21], [30, 19], [34, 20], [42, 20], [26, 17], [39, 22], [33, 17], [9, 26], [17, 27], [28, 26], [29, 26], [41, 27], [8, 11], [14, 10], [24, 9], [22, 13])
    .put('T', [9, 16], [17, 22], [2, 17]), [{
    id: 'feierabend', name: 'Feierabend', desc: 'Vater Rubbert dreht seine Abendrunde um alle zwölftausend Lämpchen. Mutter Rubbert steht in der Diele und schaut durch die offene Haustür, Stefan läuft mit seinem Schild die Straße auf und ab.',
    enemies: [
      { type: 'm12-vater-licht', at: [29, 18], dir: 0, patrol: [[29, 18, 2500], [43, 18, 2500], [43, 21, 2500], [29, 21, 2500]] },
      { type: 'mutter-rubbert', at: [35, 11], dir: 90, look: [90, 180, 0] },
      { type: 'm12-stefan-schild', at: [15, 27], dir: 0, patrol: [[15, 27, 3000, 0], [43, 27, 3000, 180]] },
    ],
  }, {
    id: 'lichtprobe', name: 'Lichtprobe', desc: 'Vater Rubbert testet vor dem Rentier alle neun Blinkmodi und geht dabei kaum einen Schritt weg. Mutter Rubbert läuft zwischen Haustür und Gartentor hin und her, Stefan hat sich direkt vor ihrem Tor aufgebaut. Dafür schaut auf Hildegards Seite der Nachbar von gegenüber nach dem Rechten.',
    enemies: [
      { type: 'm12-vater-licht', at: [36, 17], dir: 90, patrol: [[36, 17, 5000, 90], [42, 17, 5000, 90]] },
      { type: 'mutter-rubbert', at: [35, 16], dir: 90, patrol: [[35, 16, 3000, 90], [35, 22, 3000, 270]] },
      { type: 'm12-stefan-schild', at: [33, 26], dir: 0, look: [0, 90, 180] },
      { type: 'm07-nachbar', at: [12, 27], dir: 0, patrol: [[12, 27, 4000, 0], [21, 27, 4000, 180]] },
    ],
  }]),
};

// ---------- 2.12. Plätzchenschmuggel: Viktor bringt Hildegards Plätzchen zu den Rubberts ----------
const TELLER = { ms: 2500, needs: 'dose', goal: true, cp: true, quiet: true, done: 'Abgestellt.' };
const plaetzchen = {
  ...BASIS, id: 'm12-plaetzchen', name: 'Plätzchenschmuggel', place: ORT, theme: 'm12-nachbarn', solo: 'viktor', strikes: 3,
  objective: { type: 'do', label: 'Drei Dosen Plätzchen bei den Rubberts abstellen', art: art('plaetzchen') },
  intro: 'Hildegard hat gebacken, und weil man das unter Nachbarn so macht, bekommen die Rubberts drei Dosen. Bringen soll sie Viktor. Das Problem ist Mutter Rubbert: Wer bei ihr mit etwas Essbarem in der Hand auftaucht, bekommt es abgenommen und dafür eine Fischplatte vom Futterkutter in den Arm gedrückt, „was Richtiges“. Die Dosen müssen also an ihr vorbei: auf den Gabenteller im Wohnzimmer, auf den Küchentisch und auf die Kommode in der Diele.',
  hint: 'Die Dosen stehen auf dem Blech in Hildegards Küche, Viktor trägt immer eine. Mutter Rubbert beachtet ihn nur, wenn er eine Dose trägt: Dann tauscht sie um, und die Dose steht wieder bei Hildegard. Vater Rubbert quatscht jeden fest, Dose oder nicht. Zu den Rubberts geht es durch den Vorgarten oder durch die Gasse und den Seiteneingang. Die Türklingel der Rubberts lockt alle in Hörweite an die Haustür. Jede abgestellte Dose ist ein Speicherpunkt.',
  texts: {
    success: 'Drei Dosen stehen bei den Rubberts, keine einzige Fischplatte bei Hildegard. Mutter Rubbert findet die Plätzchen am Abend und ist gerührt. Am nächsten Morgen steht eine Fischplatte vor Hildegards Tür. Mit Schleife.',
    fail: 'Die Plätzchen bleiben in Hildegards Küche.',
    thrown: 'Dreimal erwischt. Viktor wird hinausbegleitet, im Arm eine Fischplatte für vier Personen.',
  },
  lines: {
    'mutter-rubbert': { take: ['Plätzchen? Die nehm ich. Du kriegst was Richtiges dafür: Fischplatte!', 'Ach, selbst gebacken! Gib her. Dafür gibt es bei uns Matjes.', 'Süßes vor dem Essen? Nicht bei uns. Hier, eine Platte vom Futterkutter.'],
      talk: ['Der Stefan mochte als Kind auch keine Plätzchen. Nur Fisch.'] },
    'vater-rubbert': { talk: ['Setz dich. Ich erklär dir kurz den Blinkmodus.', 'Du bist doch der von nebenan. Sag deiner Oma, bei uns ist es heller.', 'Nachschlag? Wir haben noch Platte von gestern.'] },
    hildegard: { sus: ['Junge? Bist du das?'], talk: ['Junge, komm mal her! Zeig mal die Hände. Hast du genascht?', 'Die sind für die Nachbarn. Für die NACHBARN.', 'Und sag schön Guten Tag drüben. Und wasch dir vorher die Hände.'] },
    tante: { talk: ['Ach, der Viktor! Du bist aber … groß geworden.', 'Bei den Rubberts gibt es immer so reichlich. Man kommt gar nicht mehr weg.'] },
  },
  things: { dose: { art: art('plaetzchen'), label: 'Plätzchendose', slow: 0.9 } },
  legend: {
    p: { art: art('plaetzchen'), name: 'Hildegards Plätzchenblech', ms: 1500, gives: 'dose', quiet: true, say: 'Vanillekipferl. Abgezählt. Hildegard merkt jedes einzelne.' },
    a: { ...TELLER, art: art('gabenteller'), name: 'Gabenteller im Wohnzimmer', say: 'Zwischen Marzipanfisch und Schokoladenhering. Fällt kaum auf.' },
    b: { ...TELLER, art: 'q-gedeck', name: 'Küchentisch der Rubberts', say: 'Gedeckt für zwölf. Sie sind zu dritt.' },
    c: { ...TELLER, art: 'q-schublade', name: 'Kommode in der Diele', say: 'Neben dem Katalog vom Küstenbengel. Mit Eselsohren.' },
    t: laerm(art('klingel'), 'Türklingel der Rubberts', 'DING DONG! Spielt „Jingle Bells“. Alle vier Strophen.', 'Geklingelt und weg. Statistisch gesehen bin ich nie hier gewesen.', 12),
    f: fund(fremd('m11-blackout', 'q-kuehlschrank'), 'Kühlschrank der Rubberts', 'Fischplatte. Auf jedem Fach. Beschriftet bis Ostern.'),
    g: fund(fremd('m02-alaaf', 'q-handtuch'), 'Sofa mit Handtuch', 'Reserviert. Im eigenen Wohnzimmer. Seit sechs Uhr früh.'),
  },
  layouts: karte('nachbarn', 'Zwei Häuser, zwei Vorgärten', P => P
    .put('p', [4, 2]).put('a', [28, 2]).put('b', [44, 2]).put('c', [44, 12]).put('t', [37, 15]).put('f', [45, 6]).put('g', [28, 6])
    .put('~', [30, 4], [33, 3], [40, 3], [42, 6], [30, 11], [38, 10], [42, 11], [7, 5], [14, 4], [9, 11], [15, 12], [6, 18], [16, 19], [29, 19], [40, 20], [33, 18], [23, 8], [24, 4], [20, 26], [21, 26])
    .put('T', [9, 17], [18, 22], [3, 21], [39, 17]), [{
    id: 'kaffeezeit', name: 'Kaffeezeit', desc: 'Mutter Rubbert pendelt zwischen Küche und Wohnzimmer und deckt nach. Vater Rubbert sitzt im Wohnzimmer und schaut mal zum Fenster, mal zum Gabenteller. Hildegard steht drüben im Wohnzimmer und passt auf, dass keiner nascht.',
    enemies: [
      { type: 'mutter-rubbert', at: [40, 5], dir: 180, confiscate: true, patrol: [[40, 5, 3500], [41, 11, 1500], [32, 11, 1500], [31, 5, 3500]] },
      { type: 'vater-rubbert', at: [34, 6], dir: 180, look: [180, 270, 90] },
      { type: 'hildegard', at: [14, 6], dir: 0, look: [0, 90, 180] },
    ],
  }, {
    id: 'backtag', name: 'Backtag', desc: 'Hildegard steht selbst in der Küche und backt nach: Alle paar Sekunden schaut sie in den Ofen. Mutter Rubbert hält in ihrer Diele die Stellung und schaut den Flur hinauf und hinunter, Vater Rubbert läuft zwischen Wohnzimmer und Küche, im Vorgarten wartet eine Tante der Rubberts auf Gesellschaft.',
    enemies: [
      { type: 'hildegard', at: [8, 6], dir: 270, takt: { a: 6000, b: 5000, dir: 0 } },
      { type: 'mutter-rubbert', at: [36, 11], dir: 180, confiscate: true, look: [180, 0] },
      { type: 'vater-rubbert', at: [29, 5], dir: 0, patrol: [[29, 5, 3000, 180], [43, 5, 3000, 0]] },
      { type: 'tante', at: [35, 19], dir: 90, look: [90, 180] },
    ],
  }]),
};

// ---------- 9.12. Ramonas Geschenkeberg: alles mit Credits gekauft, alles muss bis Heiligabend versteckt sein ----------
const VERSTECK = { ms: 3000, needs: 'paket', goal: true, cp: true, quiet: true, done: 'Versteckt.' };
const geschenkeberg = {
  ...BASIS, id: 'm12-geschenkeberg', name: 'Ramonas Geschenkeberg', place: 'Hagen, Hüttenbergstraße: Hildegards Haus', theme: 'm12-nachbarn', solo: 'ramona', strikes: 3,
  objective: { type: 'do', label: 'Sechs Geschenke verstecken', art: 'q-gift' },
  intro: 'Ramona hat Geschenke bestellt. Für alle. Mit Unlimited Credits, also ohne Obergrenze. Der Paketbote hat den Berg vor Hildegards Haustür abgeladen und ist rückwärts vom Hof gefahren. Bis Heiligabend darf keiner sein Geschenk sehen, und die ganze Familie ist im Haus. Sechs Pakete brauchen ein Versteck: Kleiderschrank, Truhe, Vorratsregal, Wäschekorb, Regentonne und der Schneemann im Vorgarten.',
  hint: 'Ramona trägt immer ein Paket vom Berg vor der Haustür. Geschenkpapier knistert: Wer länger am Stück rennt, wird gehört, also in Etappen. In jedes Versteck passt genau eines. Hildegard nimmt jedes Paket ab, das sie sieht („Ist das für mich?“), dann liegt es wieder auf dem Berg. Die anderen quatschen nur fest. Die Klingel am Seiteneingang lockt alle in Hörweite in die Gasse. Jedes versteckte Geschenk ist ein Speicherpunkt.',
  texts: {
    success: 'Sechs Geschenke, sechs Verstecke, und keiner hat etwas gesehen. Ramona macht Feierabend. Am Heiligabend findet sie selbst nur noch vier davon wieder. Das fünfte taucht Ostern auf, das sechste hat der Schneemann mitgenommen.',
    fail: 'Der Geschenkeberg liegt noch vor der Tür. Jeder kann ihn sehen.',
    thrown: 'Dreimal erwischt. Hildegard schickt Ramona vor die Tür: „Bis Heiligabend wird hier nichts mehr hereingetragen!“',
  },
  lines: {
    hildegard: { sus: ['Raschelt da Geschenkpapier?'], take: ['Ist das für mich? Zeig mal! Das kommt zurück vor die Tür, bis Heiligabend.', 'Schon wieder ein Paket? Kind, wer soll das alles auspacken?', 'Das nehm ich. Sonst packt der Junge es heimlich aus.'], talk: ['Wer hat das alles bezahlt? Credits? Was sind Credits?'] },
    micha: { talk: ['Ist da eine PS3 drin? Schüttel mal.', 'Warte. Ich bin gleich durch mit dem Level. Bleib stehen.', 'Wenn es Socken sind, sag es lieber gleich.'] },
    viktor: { talk: ['Statistisch gesehen ist eins davon für mich. Welches?', 'Geschenke verstecken ist Täuschung. Darüber müssen wir reden.', 'Ich rate. Sag nur warm oder kalt. Deo? Kalt?'] },
    christian: { talk: ['Hast du die mit Bitcoin bezahlt? Nein? Dann waren sie zu teuer.', 'Plus 70 Prozent mehr Geschenke als letztes Jahr. Ich hab mitgezählt.', 'Warte kurz, der Kurs bewegt sich.'] },
  },
  things: { paket: { art: 'q-gift', label: 'Geschenk', slow: 0.85, clink: { ms: 2200, r: 6, rest: 600 } } },
  legend: {
    p: { art: art('geschenkberg'), name: 'Geschenkeberg', ms: 1200, gives: 'paket', quiet: true, tall: true, say: 'Bestellt in einer Nacht. Der Warenkorb hatte am Ende eine eigene Postleitzahl.' },
    a: { ...VERSTECK, art: art('schrank'), name: 'Kleiderschrank in der Diele', tall: true, say: 'Hinter den Wintermänteln. Da schaut bis März keiner.' },
    b: { ...VERSTECK, art: fremd('m10-uptober', 'q-truhe'), name: 'Truhe im Wohnzimmer', say: 'Unter den Tischdecken von 1987.' },
    c: { ...VERSTECK, art: fremd('m11-blackout', 'q-regal'), name: 'Vorratsregal in der Küche', tall: true, say: 'Zwischen Einmachgläsern. Etikett drauf: „Rote Bete“.' },
    d: { ...VERSTECK, art: fremd('m10-uptober', 'q-waeschekorb'), name: 'Wäschekorb', say: 'Ganz unten. Da fasst freiwillig keiner rein.' },
    e: { ...VERSTECK, art: fremd('m10-uptober', 'q-regentonne'), name: 'Regentonne', say: 'Wasserdicht verpackt. Hoffentlich.' },
    s: { ...VERSTECK, art: art('schneemann'), name: 'Schneemann im Vorgarten', say: 'Bauch auf, Paket rein, Bauch zu. Der verrät nichts.' },
    t: laerm(art('klingel'), 'Klingel am Seiteneingang', 'DING DONG! „Paket für Rüther!“', 'Noch ein Bote. Den gibt es gar nicht, aber alle laufen hin.', 12),
    f: fund('q-zettel', 'Lieferschein', '47 Positionen. Summe: 0,00 Euro. Bezahlt mit Unlimited Credits.'),
    g: fund(fremd('m04-ostern', 'q-mms'), 'M&Ms von 2019', 'Mindestens haltbar bis 2019. Ramona verschenkt sie dieses Jahr trotzdem. An Stefan.'),
  },
  layouts: karte('haus', 'Hildegards Haus und Vorgarten', P => P
    .put('p', [14, 17]).put('a', [2, 12]).put('b', [20, 2]).put('c', [2, 2]).put('d', [20, 13]).put('e', [2, 18]).put('s', [20, 21]).put('t', [22, 8]).put('f', [16, 17]).put('g', [9, 2])
    .put('~', [7, 4], [4, 6], [14, 4], [15, 4], [18, 5], [6, 11], [13, 10], [17, 12], [5, 20], [9, 19], [16, 21], [18, 18], [24, 12], [23, 3], [30, 19], [40, 20], [15, 26], [16, 26], [30, 27])
    .put('T', [8, 16], [3, 22], [12, 21]), [{
    id: 'vorabend', name: 'Der Abend davor', desc: 'Hildegard räumt zwischen Küche, Diele und Wohnzimmer auf und sieht alles. Micha zockt im Wohnzimmer und schaut nur zwischen zwei Leveln hoch, Viktor steht in der Küche am Kühlschrank und will diskutieren, Christian läuft telefonierend durch den Vorgarten.',
    enemies: [
      { type: 'hildegard', at: [6, 5], dir: 0, confiscate: true, patrol: [[6, 5, 3000], [6, 11, 2000], [15, 11, 2000], [15, 6, 3000]] },
      { type: 'micha', at: [18, 7], dir: 180, takt: { a: 3000, b: 6000, dir: 0 } },
      { type: 'viktor', at: [8, 7], dir: 180, look: [180, 270] },
      { type: 'christian', at: [5, 21], dir: 0, patrol: [[5, 21, 4000, 0], [18, 20, 4000, 180]] },
    ],
  }, {
    id: 'kekse', name: 'Kekse im Wohnzimmer', desc: 'Hildegard sitzt mit den Plätzchen im Wohnzimmer und hat die Tür im Blick. Viktor pendelt zwischen Küche und Diele, weil er Hunger hat, Micha lehnt mit dem Handy am Seiteneingang, Christian rechnet in der Küche Kurse.',
    enemies: [
      { type: 'hildegard', at: [13, 6], dir: 0, confiscate: true, look: [0, 90] },
      { type: 'viktor', at: [5, 4], dir: 90, patrol: [[5, 4, 3000], [5, 11, 2500], [12, 11, 3000]] },
      { type: 'micha', at: [19, 10], dir: 180, takt: { a: 3000, b: 6000, dir: 90 } },
      { type: 'christian', at: [8, 6], dir: 180, look: [180, 270] },
    ],
  }]),
};

// ---------- 12.12. Das Aufblas-Rentier: Viktor sticht das Rentier der Rubberts unbemerkt an ----------
const blink = offset => ({ art: art('lichterkette'), name: 'Lichterkette im Blinkmodus', n: 0, zone: { r: 2.2, a: 4000, b: 3000, offset, noise: 9, text: 'BLINK! Mitten im Licht.', color: '#F2C94C' } });
const rentier = {
  ...BASIS, id: 'm12-rentier', name: 'Das Aufblas-Rentier', place: 'Hagen, Hüttenbergstraße: Vorgarten der Rubberts, nachts', theme: 'm12-nachbarn', solo: 'viktor', strikes: 3, dark: true,
  objective: { type: 'do', label: 'Drei Luftkammern anstechen und das Gebläse abklemmen', art: art('rentier') },
  intro: 'Vier Meter hoch, innen beleuchtet, mit Gebläse: Das Aufblas-Rentier der Rubberts schaut seit dem ersten Advent in Hildegards Schlafzimmer. Heute Nacht ist Schluss. Viktor hat sich gemeldet, freiwillig, und dafür Hildegards längste Stricknadel bekommen. Das Rentier hat drei Luftkammern, und solange das Gebläse läuft, pumpt es jede wieder auf.',
  hint: 'Erst die Stricknadel aus Hildegards Nähkasten im Wohnzimmer holen. Am Rentier dreimal stechen: stehen bleiben, bis es leise pfeift, dann sofort weg. Wer zu lange drinbleibt, sticht durch: Es knallt, und alle kommen. Das Gebläse daneben muss auch aus. Die Lichterketten im Blinkmodus leuchten im Takt den Rasen aus: Wer im Licht steht, wenn sie an sind, wird gehört. Es ist Nacht, alle sehen nur halb so weit. Der Lautsprecher am Zaun lockt alle in Hörweite an.',
  texts: {
    success: 'Das Rentier sinkt langsam in sich zusammen, erst das Geweih, dann der Rest, mit einem Geräusch wie ein müder Seufzer. Hildegard schläft zum ersten Mal seit Wochen im Dunkeln. Viktor behält die Stricknadel. Als Andenken.',
    fail: 'Das Rentier steht. Und leuchtet.',
    thrown: 'Dreimal erwischt. Vater Rubbert führt Viktor einmal um das ganze Rentier herum, mit Erklärung, und setzt ihn dann vor das Gartentor.',
  },
  lines: {
    'mutter-rubbert': { talk: ['Huhu! Wer ist denn da noch wach? Komm rein, es gibt noch Platte!', 'Das Rentier heißt Rudi. Der Papa hat ihn im Angebot bekommen.'] },
    'm07-nachbar': { talk: ['Sie wollen auch nicht schlafen können, was? Willkommen im Club.', 'Wenn dem Vieh was zustößt, ich hab nichts gesehen. Wirklich nicht. Es blendet.'] },
  },
  things: { nadel: { art: art('nadel'), label: 'Stricknadel' } },
  legend: {
    n: { art: art('naehkasten'), name: 'Hildegards Nähkasten', ms: 1500, gives: 'nadel', quiet: true, cp: true, say: 'Stärke acht. Damit hat sie mir mal einen Pullover gestrickt. Der kratzt bis heute.' },
    r: { art: art('rentier'), name: 'Aufblas-Rentier', ms: 3500, needs: 'nadel', keep: true, n: 3, goal: true, cp: true, quiet: true, tall: true,
      hold: { over: 2200, noise: 11, text: 'PENG! Das war zu tief.' }, done: 'Pfffff …', say: 'Eine Kammer weniger. Statistisch gesehen ist es jetzt ein Aufblas-Pony.' },
    g: { art: art('geblaese'), name: 'Gebläse', ms: 3000, goal: true, quiet: true, done: 'Stecker gezogen.', say: 'Ruhe. Man hört wieder, wie die Lichterketten summen.' },
    1: blink(0), 2: blink(2400), 3: blink(4700),
    u: laerm(art('lautsprecher'), 'Lautsprecher am Zaun', 'LAST CHRISTMAS! Volle Lautstärke.', 'Lauter. Noch lauter. Das Lied kennt jeder, hingehen tun sie trotzdem.', 13),
    f: fund(fremd('m07-splash', 'q-karton'), 'Karton vom Rentier', '„Rentier XXL, vier Meter, inklusive Gebläse. Das größte der Straße. Garantiert.“'),
    h: fund('q-zettel', 'Zettel am Verteiler', '„Blinkmodus 7: synchron zur Musik. NICHT UMSTELLEN! Papa“'),
  },
  layouts: karte('nachbarn', 'Zwei Häuser, zwei Vorgärten', P => P
    .put('n', [19, 7]).put('r', [38, 19]).put('g', [40, 20]).put('1', [33, 20]).put('2', [38, 16]).put('3', [43, 21]).put('u', [27, 22]).put('f', [45, 23]).put('h', [36, 21])
    .put('~', [14, 4], [8, 11], [15, 12], [6, 19], [16, 20], [20, 17], [30, 18], [35, 17], [41, 18], [42, 23], [36, 23], [26, 18], [29, 21], [22, 6], [25, 12], [14, 26], [15, 26], [27, 27], [40, 26])
    .put('T', [9, 17], [3, 21], [18, 22], [34, 22]), [{
    id: 'nachtwache', name: 'Nachtwache', desc: 'Vater Rubbert kann nicht schlafen und dreht seine Runde um den ganzen Vorgarten. Mutter Rubbert schaut aus der Diele durch die Haustür, auf der Straße führt der Nachbar von gegenüber seine Schlaflosigkeit spazieren.',
    enemies: [
      { type: 'm12-vater-licht', at: [32, 17], dir: 0, patrol: [[32, 17, 3000], [42, 17, 3000], [42, 22, 3000], [34, 21, 3000]] },
      { type: 'mutter-rubbert', at: [35, 12], dir: 90 },
      { type: 'm07-nachbar', at: [26, 27], dir: 0, patrol: [[26, 27, 4000, 0], [44, 27, 4000, 180]] },
    ],
  }, {
    id: 'synchron', name: 'Synchron zur Musik', desc: 'Vater Rubbert sitzt im Klappstuhl neben seinem Rentier und schaut abwechselnd zur Straße und zum Haus. Was er platt findet, flickt er und pumpt es wieder auf, spätestens nach einer Dreiviertelminute. Mutter Rubbert bringt ihm Tee und läuft zwischen Haustür und Gartentor, ein Dackel aus der Nachbarschaft schnüffelt an den Lichterketten.',
    enemies: [
      { type: 'm12-vater-licht', at: [41, 22], dir: 180, look: [180, 270, 90], resets: 'r', resetAfter: 45_000 },
      { type: 'mutter-rubbert', at: [35, 16], dir: 90, patrol: [[35, 16, 4000, 90], [35, 22, 4000, 270]] },
      { type: 'dackel', at: [28, 18], dir: 0, patrol: [[28, 18, 2500], [30, 23, 2500], [26, 22, 2500]] },
    ],
  }]),
};

// ---------- 19.12. Der Lichter-TÜV: Stefan prüft Brandschutz und Lichterketten ----------
const KETTE = { art: art('lichterkette'), ms: 3000, needs: 'plakette', goal: true, cp: true, quiet: true, done: 'Plakette klebt.' };
const tuev = {
  ...BASIS, id: 'm12-tuev', name: 'Der Lichter-TÜV', place: 'Hagen, Hüttenbergstraße: Hildegards Haus', theme: 'm12-nachbarn', strikes: 3,
  objective: { type: 'do', label: 'Sechs Mängel beheben, alle gleichzeitig', art: art('plakette') },
  intro: 'Stefan hat sich selbst zum Prüfer ernannt. Mit Helm, Klemmbrett und einem Koffer voller Plaketten prüft er Brandschutz und Lichterketten, angefangen bei Hildegard, „weil man beim Kleinkapital anfangen muss“. Alles ohne Plakette legt er still. Die Lösung liegt in seinem Koffer, der unbeaufsichtigt auf der Straße steht: Plaketten kann man auch selbst kleben. Sechs Mängel müssen weg, bevor er die Liste abhakt: drei Lichterketten, der Feuerlöscher, der Steckerturm und der Rauchmelder.',
  hint: 'Plaketten gibt es im Prüfkoffer auf der Straße, jeder trägt eine. Drei Lichterketten brauchen je eine. Der Feuerlöscher steht in der Küche und gehört neben den Baum. Der Steckerturm in der Diele muss abgebaut werden, das klappert. Am Rauchmelder den Testknopf drücken, bis er grün blinkt, dann sofort loslassen: Zu lange, und er heult. Alles zählt nur, solange es gilt: Wo Stefan auf seiner Runde vorbeikommt, reißt er fremde Plaketten wieder ab. Die Thermoskanne im Vorgarten lockt alle in Hörweite an. Jeder behobene Mangel ist ein Speicherpunkt.',
  texts: {
    success: 'Sechs Haken auf Stefans Liste, alle sechs von fremder Hand. Er betrachtet die Plaketten lange. „Die sind echt“, sagt er schließlich. „Ich erkenne meine Arbeit.“ Hildegards Lichter bleiben an. Die Rubberts prüft er morgen. Sagt er.',
    fail: 'Stefan legt still. Bei Hildegard ist es dunkel.',
    thrown: 'Dreimal erwischt. Stefan stellt eine Verwarnung aus, in dreifacher Ausfertigung, und bringt euch zurück.',
  },
  lines: {
    'mutter-rubbert': { talk: ['Bei uns hat der Stefan schon alles abgenommen. Ohne hinzugucken!', 'Huhu! Habt ihr Mängel? Wir haben keine. Sagt der Stefan.'] },
    'm12-vater-licht': { talk: ['Bei mir gibt es nichts zu prüfen. Ich bin der Vater vom Prüfer.', 'Zwölftausend Lämpchen, null Mängel. Familienrabatt.'] },
    'm07-nachbar': { talk: ['Der prüft? Dann soll er mal nebenan prüfen. Mit Sonnenbrille.', 'Ich hab auch einen Mangel gemeldet. Den da drüben. Den ganzen Garten.'] },
    tante: { talk: ['Der Stefan ist so gewissenhaft. Er wäre ja fast Steuerberater geworden. Fast!'] },
  },
  things: { plakette: { art: art('plakette'), label: 'Prüfplakette' }, loescher: { art: art('feuerloescher'), label: 'Feuerlöscher', slow: 0.8 } },
  legend: {
    p: { art: art('pruefkoffer'), name: 'Stefans Prüfkoffer', ms: 1200, gives: 'plakette', quiet: true, say: 'Zweihundert Plaketten. Selbst gedruckt. Auf der Rückseite steht ein Kaffeerezept.' },
    a: { ...KETTE, name: 'Lichterkette am Gartenzaun', say: 'Geprüft. Von mir. Das muss reichen.' },
    b: { ...KETTE, name: 'Lichterkette an der Hauswand', say: 'Hängt gerade. Hildegard hat nachgemessen.' },
    c: { ...KETTE, name: 'Lichterkette am Baum', say: 'Abstand zur Tanne: null. Plakette drauf, dann stimmt es.' },
    l: { art: art('feuerloescher'), name: 'Feuerlöscher in der Küche', ms: 1500, gives: 'loescher', quiet: true, say: 'Geprüft bis 1998. Schwer ist er noch.' },
    d: { art: 'q-tanne-deko', name: 'Platz neben dem Baum', ms: 2500, needs: 'loescher', goal: true, cp: true, quiet: true, tall: true, done: 'Löscher steht.', say: 'Daneben sieht er fast festlich aus.' },
    e: { art: art('steckerturm'), name: 'Steckerturm in der Diele', ms: 6000, goal: true, cp: true, noise: 5, done: 'Abgebaut.', say: 'Elf Mehrfachstecker. Der unterste war warm.' },
    m: { art: fremd('m11-blackout', 'q-melder'), name: 'Rauchmelder', ms: 3000, goal: true, quiet: true, hold: { over: 2500, noise: 11, text: 'PIEEEEP! Zu lange gedrückt.' }, done: 'Blinkt grün.', say: 'Die Batterie ist von Micha. Aus einem Controller.' },
    g: laerm('q-kaffee', 'Stefans Thermoskanne', 'PFFFT! Der Bulletproof Coffee ist durch.', 'Deckel auf. Das riecht er drei Gärten weit.', 14),
    f: fund('q-zettel', 'Prüfprotokoll', '„Mangel 1: Lichterkette (zu viel Freude). Maßnahme: stilllegen. Mangel 2: siehe Mangel 1.“'),
    h: fund(art('schild'), 'Stefans Schild am Zaun', '„Lichter sind Klassenkampf.“ Heute abgestellt. Der Protest ist dienstlich unterwegs.'),
  },
  layouts: karte('haus', 'Hildegards Haus und Vorgarten', P => P
    .put('p', [22, 26]).put('a', [6, 23]).put('b', [17, 15]).put('c', [13, 2]).put('l', [2, 7]).put('d', [11, 7]).put('e', [9, 13]).put('m', [9, 2]).put('g', [21, 22]).put('f', [8, 27]).put('h', [14, 23])
    .put('~', [7, 4], [4, 5], [15, 4], [18, 6], [6, 11], [13, 10], [17, 12], [4, 19], [9, 20], [15, 19], [19, 18], [3, 16], [23, 9], [24, 3], [30, 19], [38, 20], [16, 26], [17, 26], [29, 27], [36, 26])
    .put('T', [9, 17], [2, 21], [12, 21]), [{
    id: 'erstpruefung', name: 'Erstprüfung', desc: 'Stefan geht seine Runde von außen nach innen: Gartenzaun, Hauswand, Diele, Wohnzimmer, überall mit Kaffeepause. Was draußen hängt, kontrolliert er dabei jedes Mal neu. Mutter Rubbert schaut über die Hecke zu, auf der Straße steht der Nachbar von gegenüber beim Prüfkoffer.',
    enemies: [
      { type: 'm12-stefan-tuev', at: [6, 22], dir: 90, patrol: [[6, 22, 5000, 90], [17, 16, 5000, 270], [12, 12, 6000], [15, 5, 8000]] },
      { type: 'mutter-rubbert', at: [25, 15], dir: 180, look: [180, 90] },
      { type: 'm07-nachbar', at: [26, 27], dir: 180, patrol: [[26, 27, 5000, 180], [38, 27, 5000, 0]] },
    ],
  }, {
    id: 'nachpruefung', name: 'Nachprüfung', desc: 'Heute prüft Stefan innen: Diele, Wohnzimmer, Küche, und nach einer Minute geht er von selbst noch einmal zu allem zurück, was er schon gesehen hat. Vater Rubbert steht an der Hecke und gibt Ratschläge, eine Tante der Rubberts wartet auf der Straße, ein Dackel läuft durch den Vorgarten.',
    enemies: [
      { type: 'm12-stefan-tuev', at: [9, 12], dir: 90, patrol: [[9, 12, 5000, 90], [13, 3, 5000, 270], [8, 3, 5000, 0]], resetAfter: 60_000 },
      { type: 'm12-vater-licht', at: [25, 16], dir: 180, look: [180, 90] },
      { type: 'tante', at: [30, 27], dir: 180, look: [180, 0] },
      { type: 'dackel', at: [5, 17], dir: 0, patrol: [[5, 17, 2500], [15, 21, 2500], [19, 16, 2500]] },
    ],
  }]),
};

export const LICHTERKRIEG = [stromkasten, plaetzchen, geschenkeberg, rentier, tuev];
