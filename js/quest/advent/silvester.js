// v19: Silvester- und Neujahrsmissionen „moon“ (To the Moon, 30./31.12.) und „kieser-neujahr“ (2.–6.1.). Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md
//
// Kartenbau, damit es beim Ändern so bleibt:
// - moon: Der Container ist ein 3×3-Block aus # (höchstens 8 Kacheln, sonst malt die Ansicht ein Zelt): links die Tür L, in der Mitte
//   die Rakete. Nur von der Türkachel aus kommt man an die Rakete. Alle anderen Container sind massive Blöcke bis 8 Kacheln.
// - moon: Was Micha bewacht (Schlüsselbrett bzw. Werkzeugkiste), sitzt in der Zeltwand und hat genau EINE Kachel davor. Auf die schaut
//   er aus einer Kachel Abstand, links davon ist zu (Gitter bzw. Laterne). Ohne Weglocken (Blindgänger, Hupe) kommt dort niemand hin.
//   Legenden-Zeichen: nie i oder k (Eis, Diele), deshalb heißt das Schlüsselbrett e.
// - moon: Autos sind ~~ nebeneinander (begehbare Deckung: wer zwischen den Autos hockt, ist unsichtbar), ein einzelnes ~ ist ein
//   Einkaufswagen. Die Plattform (Christians Auto) steht in einer Parklücke zwischen Autos, davor die Reihe y 18.
// - kieser: Neben einem Trainingsgerät liegt nie Deckung (~), sonst trainiert man unsichtbar. Wer ein Gerät besetzt, steht direkt
//   daneben (Abstand ≤ 1,6) und schaut vom Gerät weg, damit es eine Seite im toten Winkel gibt.
// - kieser: Die Dose lockt 12 s lang (throw.ms), ein Gerät dauert 6 s. Das ist die Luft für „hinlaufen, trainieren, weggehen“.
// - kieser: Das Mikrofon s hat nur hinter dem Tresen Nachbarkacheln (Personalgang bzw. Wand hinter der Theke), nie davor.

// ---------- To the Moon ----------
const BLINDGAENGER = { art: 'q-boeller-alt', name: 'Ramonas Restposten', gives: 'blindgaenger', ms: 800, quiet: true, say: 'Von 2019. Die zischen noch.' };
const RAKETE = { art: 'q-rakete', name: 'Die größte Rakete', gives: 'rakete', n: 1, ms: 3000, done: '„Mondfahrt 3000“. Anderthalb Meter Vorfreude.', say: 'To the moon!' };
const MOON_LEGEND = {
  r: BLINDGAENGER, m: RAKETE,
  e: { art: 'q-key', name: 'Schlüsselbrett an der Kasse', gives: 'schluessel', n: 1, ms: 1500, quiet: true, done: 'Der Containerschlüssel. Hing direkt neben dem Pfandbon-Eimer.', say: 'Den leih ich mir. Plus 70 Prozent Rückgabewahrscheinlichkeit.' },
  b: { art: 'q-bolzenschneider', name: 'Werkzeugkiste an der Rampe', gives: 'bolzenschneider', n: 1, ms: 2000, quiet: true, done: 'Ein Bolzenschneider. Gehört dem Hausmeister, also quasi allen.', say: 'Nur geliehen.' },
  g: { art: 'q-gabelstapler', name: 'Gabelstapler (Hupe)', ms: 1200, n: 99, cd: 12_000, noise: 8, done: 'TÜÜÜT!', say: 'Wer hupt, hat Vorfahrt.' },
};
// Variante „Kontrolle“ bzw. „Bewegungsmelder“: Der Bolzenschneider liegt in einer von drei Kisten. n: 1, damit eine abgenommene Zange wieder in ihrer Kiste liegt.
const KISTEN = {
  kind: 'search', art: 'q-kiste', name: 'Werkzeugkiste', ms: 2500, hits: 1, traps: 1, trapMs: 4000, n: 1, gives: 'bolzenschneider', quiet: true,
  done: 'Ein Bolzenschneider! Zwischen drei Rollen Panzerband.', empty: 'Nur Kabelbinder. In allen Größen.', trap: 'Eine Kiste voll Knallerbsen. Peng. Peng. Peng. Peng.',
};
const HILDE_MOON = { type: 'hildegard', confiscate: true, talks: 6000 }; // sie will nur die Ware: wer nichts trägt, darf weiter

const moon = {
  id: 'moon', name: 'To the Moon', place: 'Böllerverkauf am Supermarkt, Silvester', theme: 'parkplatz',
  timeMs: 330_000, nofight: true, dark: true, finish: 'goal', padArt: 'q-auto', key: 'bolzenschneider',
  objective: { type: 'bring', thing: 'rakete', label: 'Die größte Rakete zum Auto', art: 'q-rakete' },
  intro: 'Christian will die größte Rakete, die es gibt: die „Mondfahrt 3000“. Im Verkaufszelt ist sie seit dem Vormittag weg, aber eine liegt noch im verschlossenen Container. Auf dem Parkplatz ist die halbe Familie unterwegs: Hildegard sammelt allen die Böller ab, Ramona verkauft ihre eigenen von 2019, und Micha steht seit fünf Uhr früh in der Schlange. Container aufmachen, Rakete raus, ungesehen zum Auto.',
  hint: 'Erst den Schlüssel oder den Bolzenschneider besorgen, dann den Container öffnen. Ramonas Böller zischen nur: werfen, und alle in der Nähe gehen nachsehen. Wer mit Ware gesehen wird, ist sie los, und die Rakete liegt wieder im Container.',
  texts: {
    success: 'Die Rakete liegt quer auf der Rückbank, die Spitze guckt aus dem Fenster. Christian rechnet schon: anderthalb Meter Rakete, plus 70 Prozent Flughöhe. To the moon! Hildegard ruft über den ganzen Parkplatz: „Denkt an eure Finger!“',
    fail: 'Die „Mondfahrt 3000“ bleibt im Container. Christian zündet um Mitternacht eine Wunderkerze an und nennt es Seitwärtsbewegung.',
    time: 'Feierabend! Das Zelt macht dicht, das Ordnungsamt schließt den Parkplatz ab, und die größte Rakete des Jahres bleibt im Container. Christian sagt, er habe ohnehin auf nächstes Silvester spekuliert.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Was hast du da unter der Jacke?', 'Das sieht mir nach Böllern aus.'],
      talk: ['Denkt an eure Finger!', 'Früher gab es zu Silvester Bleigießen. Das hat auch gereicht.'],
      take: ['Böller? Die sammel ich ein. Denkt an eure Finger!', 'Gib her. Der Sohn von der Gisela hat seit 1998 nur noch neun.', 'Das kommt in meine Handtasche. Denkt an eure Finger!'],
      calm: ['Ich hab euch alle im Blick.', 'Zehn Finger. Die will ich um Mitternacht nachzählen.'],
    },
    ramona: {
      sus: ['Kunde oder nur gucken?', 'Suchst du Böller? Ich hab welche. Gereift.'],
      talk: ['Böller von 2019, drei zum Preis von fünf!', 'Abgelaufen? Die sind gereift.', 'Alles muss raus! Um Mitternacht ist Feierabend!', 'Die zischen nur ein bisschen. Dafür gibt es Rabatt.'],
      calm: ['Dann nicht. Der Sale ist eh gleich vorbei.'],
    },
    micha: {
      sus: ['Ey. Willst du dich vordrängeln?'],
      talk: ['Ich steh hier seit fünf Uhr. Hinten anstellen.', 'Ich hab in der Schlange drei Akkus leer gespielt. Hinten anstellen.', 'Erster in der Schlange. Seit fünf Uhr. Du nicht.'],
      calm: ['Egal. Ich bin immer noch Erster.'],
    },
    viktor: {
      sus: ['Moment. Haben Sie kurz Zeit für den Feinstaub?'],
      talk: ['Eine Rakete macht so viel Feinstaub wie 80 Kilometer Autofahrt. Das diskutieren wir jetzt aus.', 'Ungeschlagen logisch: Wer nicht böllert, muss nicht lüften.', 'Feinstaub ist auch nur Staub, der sich Mühe gibt. Bleib stehen, ich erklär das.'],
      calm: ['Siehst du. Keine Argumente mehr.'],
    },
  },
  legend: MOON_LEGEND,
  things: {
    blindgaenger: { art: 'q-boeller-alt', label: 'Böller von 2019', throw: { range: 5, r: 5, ms: 5000, text: 'Pfffft …' } },
    schluessel: { art: 'q-key', label: 'Containerschlüssel' },
    bolzenschneider: { art: 'q-bolzenschneider', label: 'Bolzenschneider' },
    rakete: { art: 'q-rakete', label: 'Rakete „Mondfahrt 3000“', slow: 0.5 },
  },
  layouts: [
    {
      // Oben die Lieferzone hinter dem Zelt (Container mit der Rakete rechts, ein zweiter links), in der Mitte das Verkaufszelt mit der
      // Kasse e. Davor die Schlange: eine Gasse aus Absperrgittern, links zu, mit einer Lücke im Gitter direkt unter der Kasse. Unten der
      // Parkplatz mit drei Reihen Autos; Christians Auto (P) steht in der Parklücke unten in der Mitte, Ramonas Stand unten rechts.
      // Wege zum Container: links oder rechts am Zelt vorbei. Zurück mit der Rakete: quer über Hildegards beide Gänge (y 13 und y 17).
      id: 'parkplatz', name: 'Parkplatz bei Nacht', gate: [34, 20], over: { key: 'schluessel' },
      map: [
        '####################################',
        '#..........~................###....#',
        '#..####........~~...........Lm#....#',
        '#..####...............T.....###..~.#',
        '#..................................#',
        '#.......##################.........#',
        '#..~....##################....T....#',
        '#.......##e###############.........#',
        '#........T.........................#',
        '#........T.........................#',
        '#........T.TTTTTTTTTTTTTTTT........#',
        '#..................................#',
        '#..~~.~~....~~....T....~~.~~...~~..#',
        '#..................................#',
        '#......~.............~.............#',
        '#....~~.~~......~~.~~......~~......#',
        '#............T.................T...#',
        '#..................................#',
        '#.....~~.......~~~~....~~...~~..r..#',
        '#.............~~PP~~...........~~..#',
        '#...............PP.................#',
        '####################################',
      ],
      variants: [
        {
          id: 'ladenschluss', name: 'Kurz vor Ladenschluss', desc: 'Der Containerschlüssel hängt am Brett neben der Kasse, und an der Kasse steht Micha. Seit fünf Uhr früh, als Erster, mit Blick auf jeden, der sich vordrängelt. Ein zischender Böller von 2019 ist das Einzige, wofür er seinen Platz verlässt. Hildegard dreht derweil ihre Runde über den Parkplatz und füllt die Handtasche.',
          enemies: [
            { type: 'micha', at: [11, 8], dir: 180 },
            { type: 'kunde', at: [14, 9], dir: 180, look: [180, 0] },
            { type: 'kunde', at: [17, 8], dir: 180 },
            { type: 'kunde', at: [20, 9], dir: 180, look: [180, 0] },
            { type: 'kunde', at: [23, 8], dir: 180 },
            { ...HILDE_MOON, at: [8, 13], dir: 0, patrol: [[8, 13, 2000, 0], [30, 13, 2500, 90], [29, 17, 1500, 180], [9, 17, 2500, 270]] },
            { type: 'ordnungsamt', at: [4, 9], dir: 90, patrol: [[4, 9, 1500, 90], [2, 4, 1500, 0], [16, 4, 1000, 0], [32, 4, 1500, 90], [31, 9, 2000, 180], [20, 11, 1000, 180]] },
            { type: 'ramona', at: [31, 18], dir: 180, look: [180, 270, 90] },
          ],
        },
        {
          id: 'kontrolle', name: 'Kontrolle', desc: 'Das Ordnungsamt ist zu zweit da: Einer läuft die Lieferzone hinter dem Zelt ab, die andere den Parkplatz. Den Schlüssel haben sie gleich mitgenommen. Bleibt der Bolzenschneider vom Hausmeister, und der liegt in einer von drei Werkzeugkisten: hinter dem Container, am Zaun oder unter der Theke, direkt vor Michas Füßen. Viktor hält der Schlange am Eingang einen Vortrag über Feinstaub.',
          over: { key: 'bolzenschneider', legend: { ...MOON_LEGEND, w: KISTEN } },
          patch: [[10, 7, 'w'], [1, 2, 'w'], [34, 14, 'w']],
          enemies: [
            { type: 'micha', at: [11, 8], dir: 180 },
            { type: 'kunde', at: [16, 9], dir: 180, look: [180, 0] },
            { type: 'kunde', at: [21, 8], dir: 180 },
            { type: 'viktor', at: [28, 9], dir: 180, look: [180, 90, 180, 270] },
            { ...HILDE_MOON, at: [8, 13], dir: 0, patrol: [[8, 13, 2000, 0], [30, 13, 2500, 90], [29, 17, 1500, 180], [9, 17, 2500, 270]] },
            { type: 'ordnungsamt', at: [4, 8], dir: 90, patrol: [[4, 8, 1500, 90], [2, 4, 1500, 0], [32, 4, 1500, 90], [31, 8, 2000, 180], [32, 4, 0, 180], [2, 4, 0, 90]] },
            { type: 'ordnungsamt', at: [3, 11], dir: 90, patrol: [[3, 11, 2500, 90], [27, 11, 2500, 90]] },
            { type: 'ramona', at: [31, 18], dir: 180, look: [180, 270, 90] },
          ],
        },
      ],
    },
    {
      // Hinter dem Markt: oben rechts der Container mit der Rakete, über den Hof verteilt fünf weitere, dazwischen Lieferwagen, Paletten
      // und der Gabelstapler g. Unten die Rückwand vom Zelt mit der Laderampe: eine Gasse hinter Absperrgittern, in der Micha am
      // Lieferanteneingang ansteht (falsche Tür, aber Erster). Die Werkzeugkiste b sitzt in der Wand direkt vor ihm.
      // Die Hupe vom Gabelstapler trägt 8 Kacheln und holt ihn von der Rampe: Er kommt rechts um den Container D herum, man selbst links.
      id: 'hinterhof', name: 'Hinterhof', gate: [2, 20],
      map: [
        '##################################',
        '#........~..........~.....###....#',
        '#..####.......~~..........Lm#..~.#',
        '#..####...............T...###....#',
        '#................................#',
        '#...........####.................#',
        '#...~.......####......##.........#',
        '#.....................##....~~...#',
        '#......T..............##.........#',
        '#~...............~...............#',
        '#..####......................T...#',
        '#..####.....g....................#',
        '#................####............#',
        '#.~.......####...####.....~......#',
        '#.........####...................#',
        '#.....~..................T.......#',
        '#..............TTTTTTTT......~~..#',
        '#PP..........T..............r....#',
        '#PP.....######b###########...~~..#',
        '#.......##################.......#',
        '#.......##################.......#',
        '##################################',
      ],
      variants: [
        {
          id: 'stromsparen', name: 'Stromsparlaternen', desc: 'Der Marktleiter spart Strom, die Laternen im Hof funzeln nur noch vor sich hin. Man sieht die Hand vor Augen nicht, das Ordnungsamt allerdings auch nicht. Der Bolzenschneider liegt in der Werkzeugkiste an der Laderampe, und davor steht Micha: seit fünf Uhr früh, am Lieferanteneingang, weil dort die Schlange kürzer war. Wenn der Gabelstapler hupt, guckt er nach.',
          enemies: [
            { type: 'micha', at: [15, 17], dir: 180, lines: { talk: ['Ich steh hier seit fünf Uhr. Hinten anstellen.', 'Das ist der Geheimtipp: hinten rum. Hier bin ich seit fünf Uhr Erster.'] } },
            { type: 'kunde', at: [18, 17], dir: 180, look: [180, 0] },
            { type: 'kunde', at: [21, 17], dir: 180 },
            { ...HILDE_MOON, at: [7, 12], dir: 0, patrol: [[7, 12, 2000, 0], [23, 10, 2000, 0], [24, 14, 2500, 180], [9, 16, 2000, 270]] },
            { type: 'ordnungsamt', at: [8, 4], dir: 0, patrol: [[8, 4, 1500, 180], [24, 4, 2000, 0], [25, 9, 1500, 90], [8, 8, 1500, 180]] },
            { type: 'ramona', at: [27, 17], dir: 180, look: [180, 270] },
          ],
        },
        {
          id: 'bewegungsmelder', name: 'Bewegungsmelder', desc: 'Der Hausmeister hat Bewegungsmelder montiert, und seit Hildegard ihre Runde dreht, ist der ganze Hof taghell: Alle sehen doppelt so weit. Die Werkzeugkiste von der Rampe hat er vorsichtshalber weggeräumt, der Bolzenschneider liegt jetzt in einer von drei Kisten irgendwo im Hof. An der Rampe erklärt Viktor Micha den Feinstaub. Micha hört nicht zu, er hat Kopfhörer auf.',
          over: { dark: false, legend: { ...MOON_LEGEND, w: KISTEN } },
          patch: [[14, 18, '#'], [1, 5, 'w'], [31, 10, 'w'], [16, 9, 'w']],
          enemies: [
            { type: 'micha', at: [15, 17], dir: 0 },
            { type: 'viktor', at: [17, 17], dir: 180, look: [180, 180, 0] },
            { ...HILDE_MOON, at: [7, 12], dir: 0, patrol: [[7, 12, 2000, 0], [23, 10, 2000, 0], [24, 14, 2500, 180], [9, 16, 2000, 270]] },
            { type: 'ordnungsamt', at: [8, 4], dir: 0, patrol: [[8, 4, 1500, 180], [24, 4, 2000, 0], [25, 9, 1500, 90], [8, 8, 1500, 180]] },
            { type: 'ramona', at: [27, 17], dir: 180, look: [180, 270] },
          ],
        },
      ],
    },
  ],
};

// ---------- Kieser-Neujahrsansturm ----------
const geraet = (art, name, done) => ({ art, name, goal: true, ms: 6000, quiet: true, done, say: 'Zwölf Wiederholungen. Gefühlt hundert.' });
const KIESER_LEGEND = {
  a: geraet('q-beinpresse', 'Beinpresse', 'Beine: erledigt. Treppen gibt es morgen keine.'),
  b: geraet('q-brustpresse', 'Brustpresse', 'Brust: erledigt. Die Arme zittern noch.'),
  c: geraet('q-rueckenstrecker', 'Rückenstrecker', 'Rücken: erledigt. Gerade sitzen geht ab jetzt von allein.'),
  t: { art: 'q-tresen', name: 'Empfangstresen', n: 0 },
  s: { art: 'q-phone', name: 'Mikrofon für Durchsagen', ms: 2500, clears: true, quiet: true, done: '„Am Empfang gibt es Proteinriegel gratis. Abgelaufen, aber gratis.“', say: 'Bei gratis läuft in dieser Familie jeder los.', clearSay: 'Gratis? Ich komme!' },
  h: { art: 'q-dose', name: 'Kiste mit leeren Shake-Dosen', gives: 'dose', ms: 800, quiet: true, say: 'Die scheppert schön.' },
};
// Besetzer stehen direkt am Gerät. Hildegard tratscht (mit oder ohne Tante), Micha schaut nur aufs Handy (schmaler Kegel nach unten).
const HILDE_K = { type: 'hildegard', dir: 90, blocker: true, talks: 6000 };
const MICHA_K = { type: 'micha', dir: 90, blocker: true, talks: 5000 };
const VORSATZ = { type: 'kunde', blocker: true };
const CHRISTIAN_K = { type: 'christian', dir: 90, look: [90, 0, 90, 180], talks: 7000 };
const STEFAN = { type: 'bernd', talks: 7000 };

const kieserNeujahr = {
  id: 'kieser-neujahr', name: 'Kieser-Neujahrsansturm', place: 'Kieser-Studio, Anfang Januar', theme: 'kieser',
  timeMs: 420_000, nofight: true, exitLabel: 'Ab nach Hause',
  objective: { type: 'do', label: 'An drei Geräten trainieren', art: 'q-beinpresse' },
  intro: 'Anfang Januar, das Studio ist voll mit guten Vorsätzen. Stefan hat zu Weihnachten Gutscheine fürs Probetraining verschenkt, und wer einen hat, zieht das jetzt durch: Beinpresse, Brustpresse, Rückenstrecker. Nur sind die Geräte besetzt. Hildegard tratscht an der Beinpresse, Micha sitzt auf der Brustpresse und spielt am Handy, und Christian erklärt am Empfang jedem Bitcoin.',
  hint: 'An jedem der drei Geräte 6 s stehen bleiben. Besetzer erst weglocken: eine leere Shake-Dose werfen (sie gehen nachsehen) oder am Empfang die Durchsage machen. Wen Stefan sieht, der sitzt im Beratungsgespräch und fängt sein Gerät von vorn an. Danach zurück zur Fußmatte.',
  texts: {
    success: 'Drei Geräte, drei Häkchen auf dem Trainingsplan. Stefan unterschreibt den Gutschein und fragt, ob man jetzt auch schon nicht mehr durch die Tür passt. Morgen kommt der Muskelkater, übermorgen der Vorsatz fürs nächste Jahr.',
    fail: 'Der Gutschein fürs Probetraining verfällt. Der Vorsatz gilt dann ab nächstem Januar.',
    time: 'Das Studio schließt. Auf dem Trainingsplan steht nichts, dafür weißt du jetzt alles über Bulletproof Coffee: Kaffee, Butter, und Stefan redet weiter, während er abschließt.',
  },
  lines: {
    bernd: {
      sus: ['Moment … ist das einer mit Gutschein?', 'Wer schleicht da? Ich bin zu breit zum Umdrehen.'],
      talk: ['Probetraining? Erst das Beratungsgespräch. Kennst du Bulletproof Coffee?', 'Bulletproof Coffee: Kaffee, Butter, fertig. Setz dich, ich erklär das in Ruhe.', 'Nach Kieser bin ich so breit, ich pass durch keine Tür. Das schaffst du auch.', 'Zwölf Wochen Kieser, und du brauchst breitere Türen. Dazu ein Bulletproof Coffee.'],
      calm: ['Erst mal ’n Bulletproof Coffee.', 'Zu breit zum Hinterherlaufen.'],
    },
    hildegard: {
      sus: ['Junge? Machst du jetzt auch Sport?'],
      talk: ['An der Beinpresse wird nicht gedrängelt. Hast du schon gehört …', 'Junge, komm mal her! Die Gisela hat sich fürs ganze Jahr angemeldet. Die Gisela!', 'Ich mach gleich weiter. Ich erzähl nur noch eben das von den Nachbarn zu Ende.'],
      calm: ['Wo war ich? Ach ja, die Gisela.'],
    },
    micha: {
      sus: ['Lag? Oder will da wer an mein Gerät?'],
      talk: ['Besetzt. Ich mach Satzpause. Seit vierzig Minuten.', 'Warte. Nur noch das eine Level.', 'Ich sitz hier nur, bis der Akku voll ist.'],
      calm: ['Egal. Weiter im Level.'],
    },
    christian: {
      sus: ['Moment, ein Interessent?'],
      talk: ['Plus 70 Prozent. Hast du schon Bitcoin?', 'Der Monatsbeitrag hier sind 0,0006 Bitcoin. Noch.', 'Gute Vorsätze halten bis Februar. Bitcoin hält ewig. To the moon!', 'Ich war Vice President. Hör mir kurz zu.'],
      calm: ['Der kauft noch. Später. Teurer.'],
    },
    kunde: {
      sus: ['Ey. Ich war zuerst hier.'],
      talk: ['Dieses Jahr zieh ich es durch. Ich bin schon seit zwei Tagen dabei.', 'Das Gerät ist besetzt. Ich mach gleich meinen ersten Satz.', 'Neues Jahr, neues Ich. Stell dich hinten an.'],
      calm: ['Wo war ich? Erster Satz.'],
    },
    tante: {
      talk: ['Hast du gehört, was die Hildegard erzählt?', 'Bist du groß geworden! Machst du jetzt Muskeln?', 'Ich bin nur wegen der Sauna hier. Gibt es hier eine Sauna?'],
    },
    viktor: {
      sus: ['Moment. Das muss man erst mal ausdiskutieren.'],
      talk: ['Ich trinke hier nur Wasser. Das zählt als Training.', 'Die Duschen sind mir zu voll. Seit Jahren. Diskutieren wir das aus.', 'Ungeschlagen logisch: Wer nicht schwitzt, muss nicht trainieren.'],
      calm: ['Siehst du. Keine Argumente mehr.'],
    },
  },
  legend: KIESER_LEGEND,
  things: { dose: { art: 'q-dose', label: 'Leere Shake-Dose', throw: { range: 5, r: 5, ms: 12_000, text: 'Klonk … schepper …' } } },
  layouts: [
    {
      // Unten links der Empfang: Windfang mit der Fußmatte (P), davor Christian am Tresen, dahinter der schmale Gang fürs Personal mit
      // dem Mikrofon s (Tür von der Halle aus). Oben die Halle: Beinpresse a links hinter einer Stellwand, Brustpresse b rechts,
      // in der Mitte eine lange Stellwand. Unten rechts der Rückenstrecker c, in der Mitte die Kiste mit den Dosen h.
      id: 'flaeche', name: 'Gerätefläche', gate: [5, 18],
      map: [
        '##################################',
        '#....a.....................b.....#',
        '#....#...........................#',
        '#....#.........~~................#',
        '#....#...........................#',
        '#.........~.................~....#',
        '#................................#',
        '#...~~......##########.......T...#',
        '#................................#',
        '#................................#',
        '########D###.....................#',
        '#s.........#.........~~..........#',
        '####tttt####.............~.......#',
        '#..........#....h~...............#',
        '#..........#.................c...#',
        '####.......D.......~.............#',
        '#PP#.....~.#.....................#',
        '#PPD..~....#.....................#',
        '#..#.......#.....~~..............#',
        '##################################',
      ],
      variants: [
        {
          id: 'zweiter-januar', name: 'Zweiter Januar', desc: 'Rappelvoll. An jedem Gerät steht jemand mit einem guten Vorsatz, an der Beinpresse gleich zwei: Hildegard und Tante Gisela, und die tratschen. Micha hält die Brustpresse besetzt, am Rückenstrecker macht einer seit einer Stunde „gleich den ersten Satz“. Stefan kommt vor lauter Beratung kaum durch die Halle.',
          enemies: [
            { ...HILDE_K, at: [6, 2] },
            { type: 'tante', at: [6, 4], dir: 270 },
            { ...MICHA_K, at: [27, 2] },
            { ...VORSATZ, at: [29, 15], dir: 180 },
            { type: 'kunde', at: [17, 5], dir: 90, look: [90, 0, 180] },
            { type: 'kunde', at: [22, 9], dir: 180, look: [180, 90] },
            { ...CHRISTIAN_K, at: [6, 14] },
            { ...STEFAN, at: [14, 4], dir: 0, patrol: [[14, 4, 2500, 180], [30, 4, 3000, 270], [30, 11, 2500, 90], [15, 17, 3000, 270]] },
          ],
        },
        {
          id: 'dreikoenig', name: 'Dreikönigstag', desc: 'Feiertag, die Vorsätze sind schon wieder zu Hause. Die Halle ist fast leer: Hildegard sitzt allein an der Beinpresse und sucht jemanden zum Erzählen, Micha lädt auf der Brustpresse sein Handy, Viktor steht am Wasserspender. Nur hat Stefan jetzt Zeit. Viel Zeit. Und frischen Kaffee.',
          enemies: [
            { ...HILDE_K, at: [6, 2], look: [90, 0] },
            { ...MICHA_K, at: [27, 2] },
            { type: 'viktor', at: [28, 7], dir: 180, look: [180, 90] },
            { ...CHRISTIAN_K, at: [6, 14] },
            { ...STEFAN, talks: 9000, at: [3, 8], dir: 270, patrol: [[3, 8, 1200, 270], [14, 4, 800, 0], [30, 4, 1200, 270], [30, 11, 800, 90], [26, 16, 1200, 0], [15, 17, 1200, 270]] },
          ],
        },
      ],
    },
    {
      // Links der Empfang (Fußmatte unten, Christian am Tresen), in der Mitte oben die Umkleide mit zwei Spind-Reihen, Bänken und dem
      // Wasserspender, darunter der Gang zur Fläche und die Abstellkammer mit den leeren Dosen. Rechts die Fläche: Die Beinpresse a liegt
      // gleich hinter der hinteren Umkleidetür, hinter einer Stellwand. Zwei Wege zur Fläche: durch den Gang (an Christian vorbei) oder
      // hinter dem Tresen entlang durch die Umkleide. Das Mikrofon erreicht man nur von hinter dem Tresen, in Christians Rücken.
      id: 'umkleide', name: 'Umkleide mit Empfang', gate: [3, 18],
      map: [
        '##################################',
        '#.........#..........#.....a.....#',
        '#.........#..........#.....#.....#',
        '#.........D..TTTTTT..D.....#.....#',
        '#.........#..........#.....#.....#',
        '#.........#...~~.~~..#...........#',
        '#.........#..........#...........#',
        '#s........#..TTTTTT..#...........#',
        '#.........#..........#...........#',
        '#ttttt....#.T........#...~~......#',
        '#.........#..........#.........b.#',
        '#.........#####D######...........#',
        '#.........#......................#',
        '#.........D......~...............#',
        '#.........#......................#',
        '#......~..######D#####...........#',
        '#PP.......#..........#...........#',
        '#PP.......#....h.....#.....c.....#',
        '#.........#..........#...........#',
        '##################################',
      ],
      variants: [
        {
          id: 'zweiter-januar-umkleide', name: 'Zweiter Januar', desc: 'Rappelvoll, auch in der Umkleide: Zwei mit guten Vorsätzen suchen seit einer halben Stunde ihren Spind. Auf der Fläche tratschen Hildegard und Tante Gisela an der Beinpresse, Micha blockiert die Brustpresse, und am Rückenstrecker steht einer und guckt sich das Gerät erst mal an. Christian erklärt am Empfang Bitcoin, mit Blick auf den Gang.',
          enemies: [
            { ...HILDE_K, at: [28, 2] },
            { type: 'tante', at: [28, 4], dir: 270 },
            { ...MICHA_K, at: [30, 10] },
            { ...VORSATZ, at: [27, 16], dir: 270 },
            { type: 'kunde', at: [12, 5], dir: 0, look: [0, 90] },
            { type: 'kunde', at: [19, 9], dir: 180, look: [180, 270] },
            { ...CHRISTIAN_K, at: [5, 10] },
            { ...STEFAN, at: [24, 6], dir: 90, patrol: [[24, 6, 2500, 0], [29, 14, 2500, 180], [24, 16, 2500, 0], [13, 13, 3000, 180]] },
          ],
        },
        {
          id: 'dreikoenig-umkleide', name: 'Dreikönigstag', desc: 'Feiertag, fast leer. Hildegard wartet an der Beinpresse auf Zuhörer, Micha sitzt auf der Brustpresse, weil dort eine Steckdose ist. Viktor steht in der Umkleide am Wasserspender und hält Abstand zu den Duschen. Stefan hat nichts zu tun und dreht seine Runde durch Fläche, Gang und Umkleide: Er sucht jemanden für ein Beratungsgespräch.',
          enemies: [
            { ...HILDE_K, at: [28, 2], look: [90, 0] },
            { ...MICHA_K, at: [30, 10] },
            { type: 'viktor', at: [13, 9], dir: 0, look: [0, 270, 90] },
            { ...CHRISTIAN_K, at: [5, 10] },
            { ...STEFAN, talks: 9000, at: [24, 6], dir: 90, patrol: [[24, 6, 1200, 0], [29, 14, 1200, 180], [24, 16, 1200, 0], [13, 13, 1200, 180], [16, 9, 1200, 0], [19, 2, 800, 0]] },
          ],
        },
      ],
    },
  ],
};

export default [moon, kieserNeujahr];
