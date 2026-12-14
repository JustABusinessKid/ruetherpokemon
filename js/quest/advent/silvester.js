// v19: Silvester- und Neujahrsmissionen „moon“ (To the Moon, 30./31.12.) und „kieser-neujahr“ (2.–6.1.). Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md
//
// Kartenbau, damit es beim Ändern so bleibt:
// - moon (v21, Bruch): Batterien und Rakete kommen aus dem Kofferraum neben dem Auto (a, m). Die drei Zündstellen (h, t, b) und die
//   Startrampe (l) liegen weit auseinander: Ein Knall lockt die Ranger im Umkreis fuse.r an, er soll nie alle auf einmal wegholen.
//   Das Auto (P) liegt in keinem Sichtkegel, das Ordnungsamt läuft unten am Parkplatz, mit Abstand zum Auto.
// - kieser: Neben einem Trainingsgerät liegt nie Deckung (~), sonst trainiert man unsichtbar. Wer ein Gerät besetzt, steht direkt
//   daneben (Abstand ≤ 1,6) und schaut vom Gerät weg, damit es eine Seite im toten Winkel gibt.
// - kieser: Die Dose lockt 12 s lang (throw.ms), ein Gerät dauert 6 s. Das ist die Luft für „hinlaufen, trainieren, weggehen“.
// - kieser: Das Mikrofon s hat nur hinter dem Tresen Nachbarkacheln (Personalgang bzw. Wand hinter der Theke), nie davor.

// ---------- To the Moon (v21: Silvester im Bruch) ----------
const BLINDGAENGER = { art: 'q-boeller-alt', name: 'Ramonas Restposten', gives: 'blindgaenger', ms: 800, quiet: true, say: 'Von 2019. Die zischen noch.' };
const LUNTE = { ms: 3000, r: 10, text: 'KRAWUMM!' };
const zuenden = (art, name, done) => ({ art, name, needs: 'batterie', goal: true, ms: 3000, fuse: LUNTE, done, say: 'Lunte brennt. Weg hier!' });
const MOON_LEGEND = {
  a: { art: 'q-boeller', name: 'Kofferraum: Böller-Batterien', gives: 'batterie', ms: 1000, quiet: true, say: 'Plus 70 Prozent Schwarzpulver.' },
  m: { art: 'q-rakete', name: 'Kofferraum: die „Mondfahrt 3000“', gives: 'rakete', n: 1, ms: 1500, quiet: true, done: 'Anderthalb Meter Vorfreude.', say: 'To the moon!' },
  h: zuenden('q-hochsitz', 'Hochsitz der Ranger', 'Batterie unterm Hochsitz. Die Lunte zischt.'),
  t: zuenden('q-infotafel', 'Infotafel „Böllern verboten“', 'Batterie direkt vor dem Verbotsschild. Die Lunte zischt.'),
  b: zuenden('q-postfach', 'Briefkasten der Rangerstation', 'Batterie im Briefkasten. Die Lunte zischt.'),
  l: { art: 'q-kiste', name: 'Startrampe auf der Lichtung', needs: 'rakete', goal: true, ms: 3000, fuse: { ms: 2500, r: 16, text: 'TO THE MOON!' }, done: 'Die Mondfahrt 3000 steht. Die Lunte brennt.', say: 'Zehn, neun, ach, weg hier!' },
  r: BLINDGAENGER,
};
const HILDE_MOON = { type: 'hildegard', confiscate: true, talks: 6000 }; // sie will nur die Ware: wer nichts trägt, darf weiter
const RANGER_ALTARM = [
  { type: 'ranger', at: [4, 5], dir: 0, patrol: [[4, 5, 1500, 0], [13, 5, 1500, 90], [13, 10, 1500, 180], [4, 10, 1500, 270]] },
  { type: 'ranger', at: [25, 2], dir: 0, patrol: [[25, 2, 1500, 0], [33, 2, 1000, 90], [33, 13, 1500, 180], [25, 13, 1500, 270]] },
  { type: 'ranger', at: [24, 15], dir: 0, look: [0, 90, 180] },
];
const FAMILIE_ALTARM = [
  { ...HILDE_MOON, at: [8, 13], dir: 0, patrol: [[8, 13, 1500, 0], [16, 13, 1500, 90], [16, 16, 1500, 180], [8, 16, 1500, 270]] },
  { type: 'ordnungsamt', at: [9, 20], dir: 0, patrol: [[9, 20, 1500, 0], [17, 20, 1500, 180]] },
  { type: 'ramona', at: [16, 19], dir: 180, look: [180, 90] },
  { type: 'viktor', at: [29, 7], dir: 180, look: [180, 90, 270] },
];
const RANGER_DAMM = { type: 'ranger', at: [1, 13], dir: 0, patrol: [[1, 13, 1500, 0], [34, 13, 1500, 180]] };
const FAMILIE_DAMM = [
  { ...HILDE_MOON, at: [10, 17], dir: 0, patrol: [[10, 17, 1500, 0], [22, 17, 1500, 90], [22, 20, 1500, 180], [10, 20, 1500, 270]] },
  { type: 'ordnungsamt', at: [4, 8], dir: 0, patrol: [[4, 8, 1500, 0], [16, 8, 1500, 180]] },
  { type: 'ramona', at: [12, 19], dir: 0, look: [0, 90] },
  { type: 'viktor', at: [30, 17], dir: 180, look: [180, 270] },
];

const moon = {
  id: 'moon', name: 'To the Moon', place: 'Worringer Bruch, Silvester', theme: 'bruch', winter: true,
  timeMs: 360_000, nofight: true, fines: true, dark: true, padArt: 'q-auto', exitLabel: 'Abfahrt',
  objective: { type: 'do', label: 'Böllern im Bruch', art: 'q-boeller' },
  intro: 'Worringen hat dieses Jahr eine Böllerverbotszone, und Christian nennt das Planwirtschaft. Die „Mondfahrt 3000“ liegt im Kofferraum, dazu ein Stapel Böller-Batterien, und gezündet wird im Worringer Bruch: „Da hört uns keiner.“ Nur haben die Ranger Silvester-Nachtschicht, und Hildegard ist mitgekommen, um nachher die Finger zu zählen. Drei Batterien zünden, die Rakete von der Lichtung starten, zurück zum Auto.',
  hint: 'Batterien und Rakete aus dem Kofferraum holen. Nach dem Zünden brennt die Lunte noch kurz, dann knallt es, und alle Ranger in der Nähe laufen hin: Vorher weg sein, und den Knall als Ablenkung nutzen. Wen ein Ranger erwischt, der zahlt 10.000 Sats. Hildegard sammelt ein, was man trägt.',
  texts: {
    success: 'Die „Mondfahrt 3000“ steigt über dem Bruch auf und platzt grün und lila über dem Altarm. Christian ruft „To the moon!“, plus 70 Prozent Flughöhe. Hinter euch notiert ein Ranger im Dunkeln das Kennzeichen, aber da seid ihr schon auf der Landstraße.',
    fail: 'Die „Mondfahrt 3000“ bleibt im Kofferraum. Christian zündet um Mitternacht eine Wunderkerze an und nennt es Seitwärtsbewegung.',
    time: 'Feierabend! Die Ranger schließen den Parkplatz am Bruch ab, und die größte Rakete des Jahres bleibt im Kofferraum. Christian sagt, er habe ohnehin auf nächstes Silvester spekuliert.',
    caught: 'Der Ranger schreibt alles auf: Name, Kennzeichen, Anzahl der Finger. Die Rakete bleibt im Kofferraum.',
  },
  lines: {
    ranger: {
      sus: ['Hat da einer eine Lunte gezündet?', 'Moment, das ist kein Kranich ...', 'Riecht nach Schwarzpulver.'],
      alert: ['Halt! Böllerverbot im Naturschutzgebiet!', 'Personalien, aber zackig!'],
      caught: ['Das wird teuer!'],
      calm: ['War wohl Worringen.', 'Ich zähl weiter Kraniche. Frohes Neues.'],
    },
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
    viktor: {
      sus: ['Moment. Haben Sie kurz Zeit für den Feinstaub?'],
      talk: ['Eine Rakete macht so viel Feinstaub wie 80 Kilometer Autofahrt. Das diskutieren wir jetzt aus.', 'Ungeschlagen logisch: Wer nicht böllert, muss nicht lüften.', 'Feinstaub ist auch nur Staub, der sich Mühe gibt. Bleib stehen, ich erklär das.'],
      calm: ['Siehst du. Keine Argumente mehr.'],
    },
  },
  legend: MOON_LEGEND,
  things: {
    batterie: { art: 'q-boeller', label: 'Böller-Batterie' },
    rakete: { art: 'q-rakete', label: 'Rakete „Mondfahrt 3000“', slow: 0.8 }, // knapp schneller als ein Ranger: wer früh wegläuft, entkommt
    blindgaenger: { art: 'q-boeller-alt', label: 'Böller von 2019', throw: { range: 5, r: 5, ms: 5000, text: 'Pfffft …' } },
  },
  layouts: [
    {
      // Der Altarm läuft als zugefrorener Streifen mitten durch, rüber geht es nur oben (y 8) und unten (y 15). Links der Hochsitz (h)
      // und die Infotafel (t) im Wald, rechts der Briefkasten (b) am Weg und die Lichtung mit der Startrampe (l). Unten links das Auto.
      id: 'altarm', name: 'Am Altarm', gate: [1, 20],
      map: [
        '####################################',
        '#....T.....~~......WWWW.....T......#',
        '#..T...h...........WWWW.......~~...#',
        '#......~.....T.....WWWW..T.........#',
        '#.~~.........~.....WWWW......T.....#',
        '#.......T..........WWWW............#',
        '#...T.......~~.....WWWW.....~~..l..#',
        '#.........T........WWWW............#',
        '#..~.......................T.......#',
        '#TTT.TTT....T......WWWW......~.....#',
        '#......T....~......WWWW..T.....T...#',
        '#..~...T.....T.....WWWW............#',
        '#......T..t........WWWW....~~......#',
        '#...T........~.....WWWW.........T..#',
        '#.......~~.........WWWW......T.....#',
        '#..T...........T...........~.......#',
        '#.~....T..~~.......WWWW.......b....#',
        '#...........T......WWWW..T.........#',
        '#.PP.am.....~......WWWW....T....~..#',
        '#.PP........T..r...WWWW............#',
        '#..................WWWW......~.....#',
        '####################################',
      ],
      variants: [
        {
          id: 'mitternacht', name: 'Kurz vor Mitternacht', desc: 'Drei Ranger haben Nachtschicht: Einer dreht seine Runde um den Hochsitz, einer um die Lichtung, einer steht am unteren Übergang über den Altarm. Hildegard läuft zwischen Wald und Eis herum und sammelt Böller ein, am Parkplatz kontrolliert das Ordnungsamt.',
          enemies: [...RANGER_ALTARM, ...FAMILIE_ALTARM],
        },
        {
          id: 'nebel', name: 'Nebel', desc: 'Nebel über dem Altarm: Alle sehen nur halb so weit wie sonst in der Nacht. Dafür hat die Rangerstation einen vierten Ranger rausgeschickt, der hinter dem oberen Übergang auf und ab geht.',
          over: { sight: 0.5 },
          enemies: [
            ...RANGER_ALTARM,
            { type: 'ranger', at: [27, 4], dir: 90, patrol: [[27, 4, 1500, 90], [27, 11, 1500, 270]] },
            ...FAMILIE_ALTARM,
          ],
        },
      ],
    },
    {
      // Oben die Rangerstation (Tür unten D, Tür rechts D), davor der Briefkasten (b). Oben links der Hochsitz (h), oben rechts die
      // Lichtung (l). Quer durch die Mitte der Damm: eine Reihe Büsche (y 12), der Dammweg (y 13), darunter der Graben mit zwei Stegen
      // (x 9 und x 24). Unten das Auto, die Infotafel (t) und Ramonas Stand.
      id: 'station', name: 'Rangerstation am Damm', gate: [1, 20],
      map: [
        '####################################',
        '#...T......T........T.....~~.......#',
        '#.......~.....############.....T...#',
        '#..T........T.#..........#.........#',
        '#.....h.......#..........D.....l...#',
        '#.~~..........#..........#.........#',
        '#.........T...####D#######...~.....#',
        '#...T...............b........T.....#',
        '#.......~~.........................#',
        '#TTTTT..........~......T......~~...#',
        '#..................................#',
        '#..T....T.....~~..........T........#',
        '#~~~~~~~~~.~~~~~~~~~~.~~~~~~~~~.~~~#',
        '#..................................#',
        '#WWWWWWWW.WWWWWWWWWWWWWW.WWWWWWWWWW#',
        '#WWWWWWWW.WWWWWWWWWWWWWW.WWWWWWWWWW#',
        '#.......t...........~.......T......#',
        '#..T.........~~..........T.....~...#',
        '#.PP.am.......T........~...........#',
        '#.PP..........r.........T.....~....#',
        '#..................................#',
        '####################################',
      ],
      variants: [
        {
          id: 'silvesterwache', name: 'Silvesterwache', desc: 'Die Ranger feiern am Lagerfeuer vor der Station: Zwei stehen mit Punsch in der Mitte und schauen sich um, einer läuft den Dammweg ab. Hildegard sammelt unten am Graben ein, oben läuft das Ordnungsamt.',
          enemies: [
            { type: 'ranger', at: [27, 10], dir: 180, look: [180, 90] },
            { type: 'ranger', at: [30, 10], dir: 0, look: [0, 270] },
            RANGER_DAMM,
            ...FAMILIE_DAMM,
          ],
        },
        {
          id: 'waermebild', name: 'Wärmebildkamera', desc: 'Die Rangerstation hat eine Wärmebildkamera geschenkt bekommen, und der Ranger auf dem Dammweg probiert sie aus: Er sieht durch Büsche und Deckung. Am Lagerfeuer steht nur noch einer, der andere schläft in der Station am Fenster.',
          enemies: [
            { type: 'ranger', at: [28, 10], dir: 0, look: [0, 180, 90] },
            { ...RANGER_DAMM, thermal: true },
            { type: 'ranger', at: [20, 4], dir: 90, look: [90, 0] },
            ...FAMILIE_DAMM,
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
