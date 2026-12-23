// Blackout, Agent A: die fünf Nebenmissionen zu Hause im Dunkeln (Plan Nummer 8, alte Liste). Sie bringen Batterien, keinen Stadtteil.
//   Kerzen für Hildegard        Viktor solo     Kerzen aus dem Keller holen, an Christians Farm vorbei          (1.11.)
//   Die Farm retten             Christian solo  drei Rig-Stränge wieder einstecken, Hildegard wartet mit der Lampe (5.11.)
//   Das Aggregat                Micha solo      Notstromaggregat aus PS3-Netzteilen, Ramona räumt für den Sale ab (10.11.)
//   Die M&Ms überleben alles    Ramona solo     die M&Ms von 2019 retten, bevor Hildegard den Kühlschrank ausmistet (14.11.)
//   Stefans Kerzenkommune       1 bis 3 Rüther  die versteckte Hauptsicherung aus der Kommune holen              (20.11.)
// Rüther als Hindernis kommen mit ihrem echten Gesicht (vorhandene Typen), mit eigenen Sprüchen je Mission.
// sight 1.5: Im Haus sind die Wege kurz, deshalb sehen hier alle anderthalbmal so weit wie in den Werken (im Dunkeln immer noch wenig).
import { plan, art, DUNKEL, batterien, laerm, fund, schilder, leite, suchPlan, TIPP } from './bau.js';

const HAUS = { ...DUNKEL, sight: 1.5 };
// Hildegards Haus in Hagen: oben Küche und Wohnzimmer, in der Mitte der Kellerflur, unten Vorratskeller und Christians Farm
const haus = () => plan(34, 24)
  .room(1, 1, 12, 8).room(14, 1, 32, 8).room(1, 10, 32, 12).room(1, 14, 14, 22).room(16, 14, 32, 22)
  .put('D', [6, 9], [22, 9], [7, 13], [24, 13], [15, 18]);

// ---------- Kerzen für Hildegard (34×24, Viktor) ----------
const SITZT = { type: 'hildegard', at: [6, 3], dir: 180, blind: true, freund: true }; // sie wartet in der Küche, zu ihr kommen die Kerzen
const kerzen = {
  ...HAUS, id: 'm11-kerzen', name: 'Kerzen für Hildegard', place: 'Hildegards Haus in Hagen, Küche und Keller', theme: 'm11-keller', solo: 'viktor',
  takt: { a: 10_000, b: 6000, at: [31, 15], label: 'Christian prüft die Hashrate' },
  objective: { type: 'bring', thing: 'kerzen', n: 2, label: 'Zwei Pakete Kerzen in die Küche bringen', art: art('kerzen') },
  things: { kerzen: { art: art('kerzen'), label: 'Kerzen' } },
  lines: {
    christian: { sus: ['Wer schleicht da an meinen Rigs vorbei?'], talk: ['Hashrate läuft aber.', 'Nichts anfassen! Die minen gerade.', 'Das ist keine Stromverschwendung, das ist Heizung mit Rendite.', 'Ganz Hagen dunkel, und mein Keller hat plus 70 Prozent.'], calm: ['War nur der Lüfter.'] },
    micha: { sus: ['Lag? Ohne Strom?'], talk: ['Die PS3 ist aus, aber ich kann die Level auswendig. Guck.', 'Halt mal den Controller. Ich tu so, als ob.', 'Seit drei Tagen kein Update. Ich bin nervlich am Ende.'], calm: ['Egal. Kopfkino.'] },
    ramona: { talk: ['Kerzen? Hab ich im Angebot. Zwei zum Preis von dreien.', 'Im Dunkeln sieht man das Verfallsdatum nicht. Ideal.'] },
  },
  intro: 'Erster Abend ohne Strom. Hildegard sitzt in der Küche und braucht Kerzen, die liegen im Vorratskeller. Viktor geht, weil ihn im Dunkeln ohnehin jeder findet.',
  hint: 'Folge der goldenen Spur und bring zwei Pakete Kerzen zu Hildegard in die Küche.',
  labels: schilder({ Küche: [6, 5, 12, 8], Wohnzimmer: [14, 1, 32, 8], Vorratskeller: [1, 14, 14, 22], 'Christians Farm': [16, 14, 32, 22] }),
  regie: leite(suchPlan({ ch: 'r', ding: 'kerzen', heim: [3, 3], bring: 'Kerzen zu Hildegard bringen: Küche', zurueck: 'Kerzen zurückholen: Vorratskeller',
    raeume: [{ feld: [1, 14, 14, 22], hin: 'Kerzen suchen: Vorratskeller', da: 'Regale unten an der Wand öffnen' }] })),
  tipps: [
    TIPP.kegel(['christian', 'micha', 'ramona'], 'Gelbe Kegel: So weit sehen die anderen. Wer hineinläuft, wird ein paar Sekunden vollgequatscht.'),
    { id: 'regal', sagt: 'In zwei Regalen liegen Kerzen, in einem kippt Christians Dosenbier um. Das kostet nur Zeit.', wann: { nah: 'r' } },
    { id: 'takt', sagt: 'Prüft Christian die Hashrate, sieht er nichts anderes. Oben steht, wann es so weit ist.', wann: { gegner: 'christian', r: 9 } },
    TIPP.laerm('Der Sicherungskasten'), TIPP.akku('im Wohnzimmer'), TIPP.erwischt('Wer erwischt wird, bekommt das Halving erklärt. Das kostet Zeit, mehr nicht.'),
  ],
  texts: {
    success: 'Zwei Pakete Kerzen stehen in der Küche. Hildegard zündet die erste an, schaut Viktor im Kerzenschein an und macht sie wieder aus. „Junge, setz dich mal ans Fenster.“ Aus dem Keller ruft Christian: „Hashrate läuft aber!“',
    fail: 'Hildegard sitzt weiter im Dunkeln.',
  },
  legend: {
    r: { art: art('regal'), name: 'Kellerregal', kind: 'search', hits: 2, traps: 1, ms: 2500, quiet: true, gives: 'kerzen', done: 'Ein Paket Kerzen!', empty: 'Nur Eingemachtes von 1998.', trap: 'Christians Dosenbier-Vorrat kippt um!', trapMs: 5000, say: 'Stumpenkerzen. Brennen acht Stunden, sagt die Packung. Das muss man mal ausdiskutieren.' },
    e: batterien('Aus der Fernbedienung. Der Fernseher braucht sie gerade nicht.'),
    s: laerm('q-kasten', 'Sicherungskasten', 'KLACK! KLACK! KLACK!', 'Einmal klackern, und er rennt. Wie beim Kurs.'),
    f: fund(art('regler'), 'Stromzähler', 'Der dreht so schnell, dass er Wind macht. Angenehm.'),
    g: fund('q-liege', 'Christians Feldbett', 'Er schläft neben den Rigs. Die Abwärme spart die Heizung, sagt er.'),
  },
  layouts: [{
    id: 'haus', name: 'Küche, Flur und Keller', gate: [30, 11],
    map: haus()
      .room(2, 2, 4, 4, 'P')
      .h('r', 22, 2, 12, 2)
      .put('e', [31, 1]).put('s', [16, 10]).put('f', [32, 10]).put('g', [32, 22])
      .h('T', 16, 19, 23).h('T', 16, 27, 30).h('T', 20, 19, 21).h('T', 20, 25, 30)      // Rig-Reihen der Farm
      .put('~', [9, 3], [10, 3], [10, 6], [17, 4], [18, 4], [24, 3], [25, 6], [28, 5], [12, 11], [20, 12], [27, 10], [4, 16], [5, 16], [10, 18], [11, 18], [6, 20],
        [17, 14], [26, 14], [31, 18], [23, 22], [17, 21])
      .rows(),
    variants: [{
      id: 'abend', name: 'Erster Abend', desc: 'Christian läuft zwischen den Rig-Reihen auf und ab und prüft alle paar Sekunden die Hashrate. Micha sitzt im Flur vor der Kellertür und drückt Knöpfe auf dem toten Controller. Ramona sortiert im Wohnzimmer im Dunkeln Restposten.',
      enemies: [
        { type: 'christian', at: [18, 18], dir: 0, takt: true, patrol: [[18, 18, 3000, 0], [30, 18, 3000, 180]] },
        { type: 'micha', at: [10, 11], dir: 180, takt: { a: 7000, b: 5000, dir: 0 } },
        { type: 'ramona', at: [22, 5], dir: 0, look: [0, 180] }, SITZT,
      ],
    }, {
      id: 'nacht', name: 'Mitten in der Nacht', desc: 'Christian traut dem Frieden nicht und läuft zwischen Flur und Farm hin und her. Micha hat sich mit dem Controller zwischen die Rigs gesetzt, weil es dort warm ist. Ramona sucht im Vorratskeller nach ihren M&Ms.',
      enemies: [
        { type: 'christian', at: [20, 11], dir: 0, takt: true, patrol: [[20, 11, 4000, 180], [24, 15, 3000, 90], [30, 18, 4000, 180], [24, 15, 0]] },
        { type: 'micha', at: [24, 18], dir: 180, takt: { a: 7000, b: 5000, dir: 90 } },
        { type: 'ramona', at: [3, 16], dir: 0, patrol: [[3, 16, 4000], [12, 20, 4000]] }, SITZT,
      ],
    }],
  }],
};

// ---------- Die Farm retten (34×24, Christian) ----------
// Hildegard hat die drei Rig-Stränge ausgesteckt. Je Strang ein Verlängerungskabel aus dem Vorratskeller (needs), alle drei müssen
// gleichzeitig stecken. Hildegard kommt auf ihrer Runde an einem der Stränge vorbei und zieht ihn wieder (resets): den zuletzt.
const strang = (name, say) => ({ art: art('rig'), name, ms: 5000, quiet: true, needs: 'kabel', keep: true, goal: true, done: 'Der Strang läuft wieder!', say });
const farm = {
  ...HAUS, id: 'm11-farm', name: 'Die Farm retten', place: 'Hildegards Keller in Hagen', theme: 'm11-keller', solo: 'christian',
  objective: { type: 'do', label: 'Alle drei Rig-Stränge wieder einstecken', art: art('rig') },
  things: { kabel: { art: 'q-kabel', label: 'Verlängerungskabel' } },
  lines: {
    hildegard: { sus: ['Junge? Bist du das da unten?'], talk: ['Junge, komm mal her! Weißt du, was das an Strom kostet?', 'Ganz Hagen ist dunkel, und bei dir im Keller blinkt es.', 'Ich schreib dir das auf. Alles. Mit Datum.', 'Die Nachbarn reden schon. Und zwar über mich!'], reset: ['Der Stecker bleibt draußen!', 'Nix da. Erst wenn Hagen wieder Licht hat.'], calm: ['Ich warte. Ich hab Zeit und eine Taschenlampe.'] },
    viktor: { talk: ['Ohne Strom kein warmes Wasser. Ich seh da kein Problem.', 'Rein logisch ist ein Blackout die sauberste Lösung. Das muss man mal ausdiskutieren.'] },
    micha: { talk: ['Wenn deine Rigs laufen, läuft meine PS3 nicht. Denk mal drüber nach.', 'Halt mal den Controller. Der ist eh aus.'] },
  },
  intro: 'Hildegard hat Christians Farm ausgesteckt, alle drei Stränge. Jetzt läuft sie mit der Taschenlampe durchs Haus und wartet auf ihn. Ein Rig, das nicht läuft, verliert jede Sekunde Geld, sagt er.',
  hint: 'Hol die Kabeltrommel aus dem Vorratskeller und steck alle drei Stränge wieder ein.',
  labels: schilder({ Küche: [1, 1, 12, 8], Wohnzimmer: [14, 1, 28, 8], Vorratskeller: [1, 14, 14, 22], 'Christians Farm': [16, 14, 32, 22] }),
  regie: leite(st => {
    if (!st.units[0].thing) return { ziel: st.objs.find(o => o.ch === 'q'), text: 'Kabeltrommel holen: Vorratskeller' };
    const gefahr = st.enemies.find(e => e.opt.resets).opt.resets, l = 'tur'.split('').map(ch => st.objs.find(o => o.ch === ch)).filter(o => !o.count), o = l.find(q => q.ch !== gefahr) || l[0];
    return { ziel: o, text: `Strang einstecken: ${{ t: 'Mitte der Farm', u: 'hinten in der Farm', r: 'an der Treppe' }[o?.ch]}` };
  }),
  tipps: [
    TIPP.kegel(['hildegard', 'viktor', 'micha'], 'Gelbe Kegel: So weit sehen die anderen. Wer hineinläuft, bekommt ein paar Sekunden etwas zu hören.'),
    { id: 'stecker', sagt: 'Einer läuft! Einen der drei Stecker zieht Hildegard auf ihrer Runde wieder. Den also zuletzt, die Spur weiß, welcher.', wann: { getan: 'rtu' } },
    TIPP.laerm('Die Türklingel'), TIPP.akku('in der Küche'), TIPP.erwischt('Fast hätte Hildegard ihn die Kellertreppe hochgebracht. Am Ohr. So kostet es nur Zeit.'),
  ],
  texts: {
    success: 'Drei Stränge, alle Lüfter drehen. Die Hashrate läuft. Hildegard steht oben an der Kellertreppe und hört es brummen. „Junge!“ Christian rechnet schon: Wenn der Kurs hält, zahlt die Farm ihre Stromrechnung in nur elf Jahren selbst.',
    fail: 'Die Farm steht still. Das hat Hagen gerade noch gefehlt, findet nur Christian.',
  },
  legend: {
    r: strang('Rig-Strang an der Treppe', 'Der an der Treppe. Den sieht sie als Erstes. Schnell jetzt.'),
    t: strang('Rig-Strang Mitte', 'Plus 70 Prozent Hashrate. Gefühlt.'),
    u: strang('Rig-Strang hinten', 'Läuft. Das ist kein Hobby, das ist Altersvorsorge.'),
    q: { art: 'q-kabel', name: 'Kabeltrommel', ms: 2000, quiet: true, gives: 'kabel', say: 'Fünfzig Meter. Die Deutsche Bank hatte längere.' },
    e: batterien('Für die Taschenlampe. Die brauch ich gleich, um den Kurs zu sehen.'),
    s: laerm('q-phone', 'Türklingel', 'DING DONG!', 'Batteriebetrieben. Geht auch ohne mich.', 14),
    f: fund('q-zettel', 'Hildegards Stromrechnung', 'Nachzahlung: vierstellig. Vor dem Komma steht noch eine fünfte Ziffer, aber die ist bestimmt ein Fleck.'),
    g: fund('q-heizluefter', 'Heizlüfter', 'Den hat sie danebengestellt. Als Vorwurf.'),
  },
  layouts: [{
    id: 'keller', name: 'Wohnzimmer, Flur und Keller', gate: [2, 11],
    map: haus()
      .room(29, 2, 31, 4, 'P')
      .put('r', [25, 15]).put('t', [22, 19]).put('u', [28, 21]).put('q', [2, 22])
      .put('e', [1, 1]).put('s', [1, 10]).put('f', [12, 1]).put('g', [32, 14])
      .h('T', 16, 18, 22).h('T', 16, 27, 31).h('T', 20, 18, 20).h('T', 20, 24, 26)
      .put('~', [8, 3], [9, 3], [5, 6], [17, 4], [18, 4], [23, 6], [24, 6], [14, 11], [28, 12], [4, 12], [5, 17], [6, 17], [10, 20], [11, 20], [3, 19],
        [17, 18], [30, 18], [21, 22], [19, 14])
      .rows(),
    variants: [{
      id: 'treppe', name: 'Hildegard an der Kellertreppe', desc: 'Hildegard pendelt mit der Taschenlampe zwischen der Kellertreppe und der Küche. An der Treppe bleibt sie stehen und schaut nach dem vorderen Strang. Viktor sortiert im Vorratskeller Kerzen, Micha sitzt im Flur.',
      enemies: [
        { type: 'hildegard', at: [24, 15], dir: 90, resets: 'r', resetMax: 2, patrol: [[24, 15, 6000, 90], [24, 11], [8, 11, 2000], [6, 5, 6000, 0], [8, 11], [24, 11]] },
        { type: 'viktor', at: [9, 16], dir: 180, look: [180, 90] },
        { type: 'micha', at: [17, 11], dir: 0, takt: { a: 7000, b: 5000, dir: 270 } },
      ],
    }, {
      id: 'kontrolle', name: 'Kontrollgang', desc: 'Hildegard hat sich einen Stuhl in die Farm gestellt und läuft von dort ihre Runde durch den Vorratskeller. Der hintere Strang liegt an ihrem Weg. Viktor steht im Flur, Micha sucht im Wohnzimmer nach Batterien.',
      enemies: [
        { type: 'hildegard', at: [27, 22], dir: 0, resets: 'u', resetMax: 2, patrol: [[27, 22, 6000, 0], [17, 19], [10, 16, 5000, 180], [17, 19]] },
        { type: 'viktor', at: [12, 12], dir: 0, look: [0, 180] },
        { type: 'micha', at: [20, 6], dir: 0, patrol: [[20, 6, 4000], [16, 2, 4000]] },
      ],
    }],
  }],
};

// ---------- Das Aggregat (34×24, Micha) ----------
// Drei PS3-Netzteile aus den Stapeln suchen und zur Werkbank bringen. Ramona räumt das Lager für ihren Sale aus und nimmt jedem,
// den sie sieht, das Netzteil wieder ab (confiscate): Es liegt dann wieder in seinem Stapel.
const aggregat = {
  ...HAUS, id: 'm11-aggregat', name: 'Das Aggregat', place: 'Michas PS3-Lager in der Garage', theme: 'm11-keller', solo: 'micha',
  objective: { type: 'do', label: 'Drei PS3-Netzteile an der Werkbank verbauen', art: art('aggregat') },
  things: { netzteil: { art: art('netzteil'), label: 'PS3-Netzteil' } },
  lines: {
    ramona: { sus: ['Kunde oder nur gucken?', 'Da klappert doch was im Regal.'], talk: ['Alles muss raus! Auch im Dunkeln.', 'Feierabend ist, wenn das Lager leer ist.', 'Eine PS3 ohne Strom ist ein Briefbeschwerer. Briefbeschwerer verkaufe ich auch.'], take: ['Netzteile? Die gehen in den Sale. Drei Euro das Stück.', 'Gib her. Gebraucht, ungeprüft, ohne Rückgabe. Das ist mein Sortiment.'], calm: ['Dann eben nicht. Der Sale läuft eh nur noch heute.'] },
    hildegard: { talk: ['Junge, komm mal her! Seit wann bastelst du freiwillig?', 'Wenn das brennt, erzähl ich es der ganzen Straße.', 'Du und dein Bruder. Der eine macht den Strom weg, der andere bastelt neuen.'] },
    viktor: { talk: ['Ein Aggregat macht Abgase. Das riecht man doch.', 'Notstrom ist rein logisch ein Widerspruch. Das muss man mal ausdiskutieren.'] },
  },
  intro: 'Tag zehn ohne Strom. In Michas Garage stehen vierzig kaputte PS3, und in jeder steckt ein Netzteil. Drei davon und ein Rasenmähermotor, fertig ist das Notstromaggregat.',
  hint: 'Such drei heile Netzteile und bau sie an der Werkbank ein, ohne dass Ramona dich damit sieht.',
  labels: schilder({ Garagentor: [1, 19, 5, 22], Werkbank: [27, 12, 31, 13] }),
  regie: leite(st => {
    const u = st.units[0], P = suchPlan({ ch: 'p', ding: 'netzteil', raeume: [], heim: 'w', bring: 'Netzteil einbauen: Werkbank rechts', zurueck: 'Netzteil zurückholen: alter Stapel' })(st);
    if (P.ziel) return P;
    const zu = st.objs.filter(o => o.ch === 'p' && !o.open), alt = st.objs[st.regie.stapel];
    const o = zu.includes(alt) ? alt : zu.sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
    st.regie.stapel = o?.id;
    return { ziel: o, text: 'Netzteil suchen: nächster PS3-Stapel' };
  }),
  tipps: [
    { id: 'stapel', sagt: 'Drei Stapel haben ein heiles Netzteil, zwei kippen um. Das kostet nur Zeit.', wann: { nah: 'p' } },
    { id: 'ramona', sagt: 'Ab jetzt nicht in Ramonas Kegel laufen: Sie verkauft alles, auch dieses Netzteil. Dann liegt es wieder im Stapel.', wann: { hand: 'netzteil' } },
    TIPP.kegel(['hildegard', 'viktor'], 'Gelbe Kegel: So weit sehen die anderen. Hildegard und Viktor haben Redebedarf, das dauert ein paar Sekunden.'),
    TIPP.laerm('Der Stapel mit dem Fehlerton'), TIPP.akku('oben rechts in der Ecke'), TIPP.erwischt('„Hier wird verkauft, nicht gebastelt.“ Erwischt kostet nur Zeit.'),
  ],
  texts: {
    success: 'Drei Netzteile, ein Rasenmähermotor, eine Zündschnur aus Controllerkabel. Micha zieht am Seil, und das Aggregat läuft. Es liefert genau so viel Strom, wie eine PS3 braucht. Hildegard fragt nach dem Kühlschrank. Micha sagt: „Nach dem Level.“',
    fail: 'Kein Aggregat. Die PS3 bleibt aus.',
  },
  legend: {
    p: { art: 'q-ps3', name: 'PS3-Stapel', kind: 'search', hits: 3, traps: 2, n: 1, ms: 2500, quiet: true, gives: 'netzteil', done: 'Ein heiles Netzteil!', empty: 'Durchgebrannt. Wie alle von 2007.', trap: 'Der Stapel kippt! Gelbes Licht, überall.', trapMs: 5000, say: 'Das hat noch Garantie. Also hatte.' },
    w: { art: art('werkbank'), name: 'Werkbank', ms: 4000, quiet: true, needs: 'netzteil', goal: true, n: 3, done: 'Verbaut!', say: 'Zwölf Volt, zwölf Volt, zwölf Volt. Macht nach meiner Rechnung Strom.' },
    e: batterien('Aus dem Rumble-Pack. Vibrieren kann ich auch selbst.'),
    s: laerm('q-tv', 'Stapel mit Fehlerton', 'PIEP! PIEP! PIEP!', 'Drei Pieptöne heißt: Kunde droht mit Umtausch.'),
    f: fund('q-zettel', 'Preisschild von Ramona', '„PS3, defekt, 49 Euro. Im Dunkeln nicht zu unterscheiden.“'),
    g: fund(art('aggregat'), 'Rasenmähermotor', 'Baujahr 1994. Läuft noch. Im Gegensatz zu allem von Sony.'),
  },
  layouts: [{
    id: 'garage', name: 'Garage mit PS3-Lager', gate: [2, 20],
    map: plan(34, 24)
      .room(1, 1, 32, 22)
      .block(6, 4, 7, 10).block(12, 4, 13, 10).block(18, 4, 19, 10).block(24, 4, 25, 10)          // Regale oben
      .block(6, 14, 7, 19).block(12, 14, 13, 19).block(18, 14, 19, 19).block(24, 14, 25, 19)      // Regale unten
      .room(2, 2, 4, 4, 'P')
      .put('p', [8, 5], [14, 8], [20, 5], [26, 8], [8, 17], [14, 15], [20, 18], [26, 15])
      .put('w', [31, 12]).put('e', [32, 1]).put('s', [16, 12]).put('f', [1, 22]).put('g', [32, 22])
      .put('~', [9, 2], [10, 2], [15, 3], [21, 2], [22, 2], [28, 3], [3, 8], [3, 9], [9, 9], [10, 7], [15, 6], [16, 9], [21, 8], [22, 6], [28, 6], [29, 9],
        [4, 12], [10, 12], [22, 12], [27, 12], [3, 16], [9, 15], [10, 18], [15, 18], [16, 16], [21, 15], [22, 17], [28, 17], [29, 20], [9, 21], [15, 21], [21, 21])
      .rows(),
    variants: [{
      id: 'sale', name: 'Blackout-Sale', desc: 'Ramona läuft den Mittelgang ab und räumt Regal für Regal leer. Hildegard steht am Garagentor und will wissen, was das hier wird. Viktor sitzt hinten zwischen den Stapeln.',
      enemies: [
        { type: 'ramona', at: [26, 12], dir: 180, confiscate: true, patrol: [[26, 12, 3000, 180], [9, 12, 3000, 0]] },
        { type: 'hildegard', at: [3, 20], dir: 0, look: [0, 270] },
        { type: 'viktor', at: [29, 16], dir: 180, look: [180, 270] },
      ],
    }, {
      id: 'inventur', name: 'Inventur im Dunkeln', desc: 'Ramona zählt die Stapel einzeln durch und läuft dafür eine große Runde durch alle Gänge. Hildegard sitzt an der Werkbank und wartet auf Strom für den Kühlschrank, Viktor steht am Tor.',
      enemies: [
        { type: 'ramona', at: [10, 21], dir: 0, confiscate: true, patrol: [[10, 21, 2500], [28, 21, 2500], [28, 2, 2500], [11, 2, 2500]] },
        { type: 'hildegard', at: [29, 14], dir: 90, look: [90, 135] },
        { type: 'viktor', at: [4, 18], dir: 0, look: [0, 270] },
      ],
    }],
  }],
};

// ---------- Die M&Ms überleben alles (30×20, Ramona) ----------
// Hildegard mistet den abgetauten Kühlschrank aus. In den Kühlfächern liegen drei Tüten M&Ms von 2019 (suchen), jede einzeln in
// Ramonas Tasche im Wohnzimmer bringen. Hildegard nimmt sie wieder ab und spannt auch Leute mit leeren Händen ein (always).
const mms = {
  ...HAUS, id: 'm11-mms', name: 'Die M&Ms überleben alles', place: 'Küche und Vorratskammer, Tag vierzehn ohne Kühlschrank', theme: 'm11-haus', solo: 'ramona',
  takt: { a: 9000, b: 6000, at: [27, 2], label: 'Christian prüft den Kurs' },
  objective: { type: 'bring', thing: 'mms', n: 3, label: 'Drei Tüten M&Ms von 2019 retten', art: art('mms') },
  things: { mms: { art: art('mms'), label: 'M&Ms von 2019' } },
  lines: {
    hildegard: { sus: ['Wer ist da am Kühlschrank?'], talk: ['Zwei Wochen ohne Strom, das kommt alles weg!', 'Junge, komm mal her! Riech mal an der Milch.', 'Ich hab den Müllsack, du hältst ihn auf.'], take: ['Die sind von 2019! Die kommen in die Tonne.', 'Abgelaufen ist abgelaufen. Gib her.'], help: ['Du stehst gerade so schön. Halt mal den Müllsack.', 'Leere Hände? Dann trag den Fisch raus.'], calm: ['Wo war ich? Beim Gemüsefach.'] },
    christian: { talk: ['Der Akku hat noch vier Prozent, der Kurs hat plus sieben. Prioritäten.', 'M&Ms von 2019? Hätte ich damals Bitcoin für gekauft.'] },
    viktor: { talk: ['Der Fisch riecht streng? Ist mir nicht aufgefallen.', 'Haltbarkeit ist eine Verhandlungssache. Das muss man mal ausdiskutieren.'] },
  },
  intro: 'Seit vierzehn Tagen ist der Kühlschrank aus, und Hildegard mistet alles aus. Nur Ramonas M&Ms von 2019 sehen aus wie immer. Die dürfen nicht in die Tonne.',
  hint: 'Bring drei Tüten aus den Kühlfächern in deine Tasche im Wohnzimmer, ohne dass Hildegard sie sieht.',
  labels: schilder({ Küche: [1, 1, 13, 8], Esszimmer: [15, 1, 28, 8], Vorratskammer: [1, 14, 10, 18], Wohnzimmer: [12, 14, 23, 18] }),
  regie: leite(suchPlan({ ch: 'u', ding: 'mms', heim: [26, 16], bring: 'Tüte in die Tasche bringen: Wohnzimmer', zurueck: 'Tüte zurückholen: offenes Kühlfach', raeume: [
    { feld: [1, 14, 10, 18], hin: 'M&Ms suchen: Vorratskammer', da: 'Kühlfächer unten an der Wand öffnen' },
    { feld: [1, 1, 13, 8], hin: 'M&Ms suchen: Küche', da: 'Kühlfächer oben an der Wand öffnen' }] })),
  tipps: [
    TIPP.kegel(['christian', 'viktor'], 'Gelbe Kegel: So weit sehen die anderen. Wer hineinläuft, wird ein paar Sekunden vollgequatscht.'),
    { id: 'fach', sagt: 'Sechs Kühlfächer, drei Tüten. In einem wartet der aufgetaute Fisch, das kostet nur Zeit.', wann: { nah: 'u' } },
    { id: 'hilde', sagt: 'Hildegard mit dem Müllsack. Sieht sie eine Tüte, liegt die wieder im Fach. Ohne Tüte hält Ramona kurz den Sack.', wann: { gegner: 'hildegard', r: 8 } },
    TIPP.laerm('Die Eieruhr'), TIPP.akku('in der Küche'), TIPP.erwischt('Erwischt kostet nur Zeit. Den Müllsack darf man danach wieder abstellen.'),
  ],
  texts: {
    success: 'Drei Tüten, unversehrt. Ramona macht eine auf und probiert. Schmecken wie 2019, also wie 2015. Hildegard steht mit dem Müllsack daneben und sagt nichts. Sie nimmt aber eine.',
    fail: 'Die M&Ms liegen in der Tonne. Sie werden die Tonne überleben.',
  },
  legend: {
    u: { art: art('kuehlschrank'), name: 'Kühlfach', kind: 'search', hits: 3, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'mms', done: 'M&Ms von 2019! Unverändert.', empty: 'Joghurt von gestern. Schon hinüber.', trap: 'Der aufgetaute Fisch rutscht raus!', trapMs: 5000, say: 'Das ist noch gut. Das war schon vor dem Blackout abgelaufen.' },
    e: batterien('Lagen im Butterfach. Fragt nicht.'),
    s: laerm('q-oven', 'Eieruhr', 'RRRRRING!', 'Mechanisch. Das Einzige im Haus, das noch pünktlich ist.'),
    f: fund('q-zettel', 'Einkaufszettel am Kühlschrank', '„Milch, Butter, Strom.“ Das Letzte hat Hildegard dreimal unterstrichen.'),
    g: fund('q-dose', 'Christians Dosenbier', 'Zimmerwarm. Er trinkt es trotzdem und nennt es „englisch“.'),
  },
  layouts: [{
    id: 'wohnung', name: 'Küche, Esszimmer und Vorratskammer', gate: [27, 11],
    map: plan(30, 20)
      .room(1, 1, 13, 8).room(15, 1, 28, 8).room(1, 10, 28, 12).room(1, 14, 10, 18).room(12, 14, 28, 18)
      .put('D', [14, 5], [7, 9], [21, 9], [5, 13], [20, 13], [11, 16])
      .room(25, 15, 27, 17, 'P')
      .put('u', [3, 1], [5, 1], [11, 1], [2, 18], [5, 18], [8, 18])
      .put('e', [1, 8]).put('s', [7, 4]).put('f', [8, 1]).put('g', [22, 3])
      .room(20, 4, 23, 5, '~')                                                          // Esstisch
      .put('T', [13, 1], [28, 8], [15, 8], [10, 14], [12, 18], [28, 14])                 // Kerzenständer
      .put('~', [6, 4], [8, 4], [3, 6], [11, 6], [17, 3], [26, 6], [4, 11], [12, 11], [17, 11], [24, 11], [3, 16], [8, 15], [15, 16], [16, 16], [21, 17], [19, 15])
      .rows(),
    variants: [{
      id: 'ausmisten', name: 'Großes Ausmisten', desc: 'Hildegard pendelt mit dem Müllsack zwischen Küche und Vorratskammer. Christian sitzt am Esstisch und schaut auf den Kurs, Viktor steht im Flur und findet, es rieche gar nicht so schlimm.',
      enemies: [
        { type: 'hildegard', at: [6, 6], dir: 270, confiscate: true, always: true, patrol: [[6, 6, 5000, 270], [7, 11], [5, 16, 5000, 90], [7, 11]] },
        { type: 'christian', at: [19, 6], dir: 0, takt: true, look: [0, 90] },
        { type: 'viktor', at: [15, 11], dir: 0, look: [0, 180] },
      ],
    }, {
      id: 'tonne', name: 'Die Tonne ist voll', desc: 'Hildegard trägt die Säcke durch den Flur nach draußen und kommt dabei an jeder Tür vorbei. Christian ist in die Küche umgezogen, weil dort das Fenster ist. Viktor sitzt in der Vorratskammer.',
      enemies: [
        { type: 'hildegard', at: [3, 11], dir: 0, confiscate: true, always: true, patrol: [[3, 11, 4000, 0], [17, 11, 4000, 180]] },
        { type: 'christian', at: [12, 5], dir: 90, takt: true, look: [90, 0] },
        { type: 'viktor', at: [6, 15], dir: 0, look: [0, 90] },
      ],
    }],
  }],
};

// ---------- Stefans Kerzenkommune (36×24, 1 bis 3 Rüther) ----------
// Die Hauptsicherung liegt in einer der Kisten im Materialraum (suchen) und muss zum Eingang. Der Weg führt durch den Saal, in dem
// die Kommune im Kerzenkreis sitzt. Stimmt das Plenum ab (Takt der Mission), schauen alle zur Mitte. Stefan verteilt um: Wer die
// Sicherung trägt und von ihm gesehen wird, ist sie los (confiscate), sie liegt dann wieder in ihrer Kiste.
const kommune = {
  ...HAUS, id: 'm11-kommune', name: 'Stefans Kerzenkommune', place: 'Gemeindesaal Wehringhausen, besetzt seit dem 1.11.', theme: 'm11-haus',
  takt: { a: 14_000, b: 7000, at: [17, 12], label: 'Das Plenum stimmt ab' },
  objective: { type: 'bring', thing: 'sicherung', n: 1, label: 'Die Hauptsicherung zum Eingang bringen', art: art('sicherung') },
  things: { sicherung: { art: art('sicherung'), label: 'Hauptsicherung', slow: 0.85 } },
  lines: {
    stefan: {
      sus: ['Wer schleicht da durchs Plenum?', 'Moment. Hier wird nichts privatisiert.'],
      talk: ['Der Blackout ist kein Ausfall. Der Blackout ist ein Anfang.', 'Setz dich in den Kreis. Wir stimmen gerade über die Tagesordnung ab.', 'Kerzen für alle. Strom für keinen. Das ist nur konsequent.', 'Bulletproof Coffee gibt es nach dem Plenum. Also morgen.'],
      take: ['Die Sicherung bleibt Gemeineigentum. Also bei mir.', 'Das wird umverteilt. Zurück in die Kiste.'], calm: ['War wohl nur die Konterrevolution.'],
    },
  },
  intro: 'Stefan hält den Blackout für das Ende des Kapitalismus und hat den Gemeindesaal besetzt. Überall Kerzen, dauernd wird abgestimmt. Die Hauptsicherung des Viertels hat er mitgenommen.',
  hint: 'Holt die Hauptsicherung aus dem Materialraum und bringt sie zum Eingang, ohne dass Stefan sie sieht.',
  labels: schilder({ Teeküche: [1, 1, 10, 7], Matratzenlager: [12, 1, 34, 7], Plenum: [14, 11, 20, 13], Materialraum: [18, 17, 34, 22], Eingang: [6, 17, 16, 22] }),
  regie: leite(suchPlan({ ch: 'x', ding: 'sicherung', heim: [3, 20], bring: 'Sicherung raustragen: zum Eingang', zurueck: 'Sicherung zurückholen: offene Kiste',
    raeume: [{ feld: [18, 17, 34, 22], hin: 'Sicherung suchen: Materialraum', da: 'Kisten an der Wand öffnen' }] })),
  tipps: [
    TIPP.team,
    { id: 'plenum', sagt: 'Stimmt das Plenum ab, schauen alle zur Mitte und sehen nichts. Oben steht, wann. Dann los.', wann: { gegner: 'm11-kommunarde', r: 8 } },
    { id: 'kiste', sagt: 'In einer Kiste liegt die Sicherung, aus zweien rutschen Flugblätter. Das kostet nur Zeit.', wann: { nah: 'x' } },
    { id: 'stefan', sagt: 'Ab jetzt nicht in Stefans Kegel laufen: Er verteilt um, und die Sicherung liegt wieder in ihrer Kiste.', wann: { hand: 'sicherung' } },
    TIPP.laerm('Der Gong'), TIPP.akku('in der Teeküche'), TIPP.erwischt('Erwischt heißt: kurz mitdiskutieren. Basisdemokratisch, also langsam.'),
  ],
  texts: {
    success: 'Die Hauptsicherung ist draußen. Im Saal merkt es keiner, das Plenum stimmt gerade darüber ab, ob Kerzen Privateigentum sind. Stefan enthält sich. Er hat die Abstimmung selbst beantragt.',
    fail: 'Die Sicherung bleibt in der Kommune. Gemeineigentum.',
  },
  legend: {
    x: { art: 'q-kiste', name: 'Kiste im Materialraum', kind: 'search', hits: 1, traps: 2, n: 1, ms: 2500, quiet: true, gives: 'sicherung', done: 'Die Hauptsicherung!', empty: 'Nur Teelichter. Hunderte.', trap: 'Ein Stapel Flugblätter rutscht raus!', trapMs: 5000, say: 'Schwer, kalt, aus Keramik. Das Einzige hier drin mit einer klaren Haltung.' },
    e: batterien('Im Spendenglas. Jemand hat Batterien gespendet. Für Kerzen.'),
    s: laerm('q-mikro', 'Gong am Eingang', 'GONG! AUSSERORDENTLICHES PLENUM!', 'Antrag zur Geschäftsordnung: alle mal herkommen.', 16),
    f: fund('q-plan', 'Plenumsprotokoll', 'TOP 1: Abstimmung, ob abgestimmt wird. Vertagt auf TOP 2.'),
    g: fund('q-zettel', 'Stefans Prüfungsbescheid', '„Zum dritten Termin nicht erschienen.“ Er hat ihn gerahmt.'),
  },
  layouts: [{
    id: 'saal', name: 'Gemeindesaal', gate: [3, 19],
    map: plan(36, 24)
      .room(1, 1, 10, 7).room(12, 1, 34, 7).room(1, 9, 34, 15).room(1, 17, 16, 22).room(18, 17, 34, 22)
      .put('D', [5, 8], [22, 8], [11, 4], [8, 16], [26, 16])
      .room(2, 19, 4, 21, 'P')
      .put('x', [19, 22], [22, 22], [25, 22], [28, 22], [31, 22], [34, 19])
      .put('e', [1, 1]).put('s', [16, 18]).put('f', [34, 1]).put('g', [18, 17])
      .put('T', [14, 10], [20, 10], [14, 14], [20, 14], [11, 12], [23, 12], [3, 10], [31, 10], [3, 14], [31, 14])   // Kerzenständer
      .put('~', [16, 11], [17, 11], [18, 11], [16, 13], [17, 13], [18, 13], [6, 11], [7, 13], [27, 11], [28, 13], [5, 3], [6, 5], [3, 5], [15, 3], [16, 3], [20, 5], [21, 5],
        [26, 3], [27, 3], [31, 5], [8, 19], [12, 20], [13, 18], [21, 19], [24, 20], [29, 18], [30, 20])
      .rows(),
    variants: [{
      id: 'plenum', name: 'Dauerplenum', desc: 'Sechs Kommunarden sitzen um den Kerzenkreis und schauen nach außen, bis wieder abgestimmt wird. Stefan pendelt zwischen der Mitte und dem Materialraum. In der Teeküche kocht einer Kaffee auf dem Campingkocher.',
      enemies: [
        { type: 'stefan', at: [19, 12], dir: 0, confiscate: true, patrol: [[19, 12, 6000, 0], [26, 14], [26, 19, 5000, 90], [26, 14]] },
        { type: 'm11-kommunarde', at: [12, 10], dir: 225, takt: true },
        { type: 'm11-kommunarde', at: [22, 10], dir: 315, takt: true },
        { type: 'm11-kommunarde', at: [12, 14], dir: 180, takt: true },
        { type: 'm11-kommunarde', at: [22, 14], dir: 0, takt: true },
        { type: 'm11-kommunarde', at: [9, 12], dir: 180, takt: true },
        { type: 'm11-kommunarde', at: [25, 12], dir: 0, takt: true },
        { type: 'm11-kommunarde', at: [7, 4], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'nachtwache', name: 'Nachtwache', desc: 'Das Plenum ist kleiner geworden, dafür läuft einer mit Kerze Streife durch den Saal. Stefan sitzt im Materialraum auf den Kisten und kommt nur zum Abstimmen heraus. Im Matratzenlager ist noch einer wach.',
      enemies: [
        { type: 'stefan', at: [26, 19], dir: 90, confiscate: true, patrol: [[26, 19, 8000, 90], [26, 14], [19, 12, 4000, 180], [26, 14]] },
        { type: 'm11-kommunarde', at: [12, 10], dir: 225, takt: true },
        { type: 'm11-kommunarde', at: [22, 14], dir: 0, takt: true },
        { type: 'm11-kommunarde', at: [25, 12], dir: 0, takt: true },
        { type: 'm11-kommunarde', at: [32, 9], dir: 180, patrol: [[32, 9, 3000], [5, 9, 3000]] },
        { type: 'm11-kommunarde', at: [24, 4], dir: 180, look: [180, 90] },
      ],
    }],
  }],
};

export const NEBEN = [kerzen, farm, aggregat, mms, kommune];
