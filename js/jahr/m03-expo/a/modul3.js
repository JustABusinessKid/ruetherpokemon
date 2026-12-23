// Rabino Expo, Modul 3 (ab 15.3.2027): der Trading-Bot-Guru. Missionen „Bot abklemmen“ und „Insider-Tipp“.
import { plan, BASIS, A, offen, traegt, verteilt, hinterher, wo } from './karte.js';
import { fuehrung } from '../../../quest/schritte.js';

// ---------- Bot abklemmen (40×26, Micha und Hildegard, Christian steckt alles wieder ein) ----------
// Drei Kabel an drei Schränken, alle drei müssen gleichzeitig gezogen sein: Christian geht seine Runde an allen dreien vorbei und
// steckt wieder ein („Der macht plus 70!“); nach 30 s merkt er es auch von weitem und geht hin (resetAfter). Im Mittelgang hängt ein Bewegungsmelder: Wer läuft, während er blinkt, lockt alle an.
const bot = {
  ...BASIS, id: 'm03-bot', name: 'Bot abklemmen', place: 'Rabino Expo, Serverraum', theme: 'm03-server', finish: 'goal',
  objective: { type: 'do', label: 'Alle drei Kabel gleichzeitig ziehen', art: 'q-kabel' },
  regie: fuehrung({ schritte: [{
    fertig: st => !offen(st, 'k').length, ziele: st => verteilt(st, hinterher(st, 'christian', offen(st, 'k'), 14)),
    text: (st, z) => (z ? `Kabel ziehen: Schrank ${wo(st, z)}` : st.time ? 'Kurz warten: Christian steht noch davor' : 'Kabel ziehen: Schrank im Serverraum'),
  }] }),
  labels: [[36, 20.5, 'Leitstand'], [18.5, 10.5, 'Mittelgang']],
  intro: 'Modul 3: „Geld verdienen im Schlaf“. Der Trading-Bot des Gurus läuft mit tausendfachem Hebel und dem Geld der Teilnehmer. Christian hat sein Depot angeschlossen und steckt jedes Kabel wieder ein.',
  hint: 'Zieht alle drei Kabel, bevor Christian eins davon wieder einsteckt.',
  tipps: [
    { id: 'zuzweit', sagt: 'Teilt euch auf: Unten wählst du, wer geht. Zu zweit seid ihr schneller als Christian.', wann: { ab: 1500 } },
    { id: 'runde', sagt: 'Christian läuft von Schrank zu Schrank und steckt wieder ein. Fangt da an, wo er gerade war.', wann: { getan: 'k' } },
    { id: 'junge', sagt: 'Hildegards „Junge, komm mal her!“ unten rechts hält Christian eine Weile fest.', wann: { gegner: 'christian', r: 8, nach: 'runde' } },
    { id: 'melder', sagt: 'Bewegungsmelder: Leuchtet der Kreis, piept er bei jeder Bewegung. Stehen bleiben oder außen herum.', wann: { nah: 'm', r: 5 } },
    { id: 'krach', sagt: 'Der Lüftertest lockt alle in Hörweite in die Ecke.', wann: { nah: 'f' } },
  ],
  texts: {
    success: 'Drei Kabel in der Hand, alle Lämpchen aus. Der Bot hat seine letzte Order nicht mehr abgeschickt, und das war seine beste. Der Guru schaut auf den Backtest. Christian schaut auf sein Depot. Hildegard sagt: „Junge, das Geld ist nicht weg. Es hat jetzt nur ein anderer.“',
    fail: 'Der Bot läuft weiter. Tausendfacher Hebel, im Schlaf.',
  },
  lines: {
    christian: { sus: ['Moment. Was macht ihr an meinem Bot?'], talk: ['Der macht plus 70!', 'Lass den laufen. Der Bot weiß, was er tut. Ich nicht, aber er.', 'Tausendfacher Hebel. Das ist wie Bitcoin, nur schneller.', 'Ich hab mein Depot angeschlossen. Und Hildegards.'],
      reset: ['Wer zieht hier Kabel? Der macht plus 70!', 'Eingesteckt. Der Bot läuft wieder.'], calm: ['Solange er läuft, läuft er.'], junge: ['Ja, Mama. Aber der macht plus 70.'] },
  },
  legend: {
    k: { art: A('q-server'), name: 'Kabel am Bot-Schrank', ms: 4000, goal: true, tall: true, done: 'Gezogen!', say: 'Gelb war Strom. Oder Netzwerk. Egal, ist raus.' },
    m: { art: 'q-kamera', name: 'Bewegungsmelder', n: 0, zone: { r: 3, a: 6000, b: 3500, noise: 9, moving: true, text: 'PIEP! BEWEGUNG IM KALTGANG!' } },
    // Ablenkung und Fundstücke
    f: { art: A('q-knopf'), name: 'Lüftertest', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 12, text: 'WUUUUUSCH!' }, done: 'Gleich wird es laut.', say: 'Stufe fünf von fünf. Da fliegt gleich die Frisur.' },
    b: { art: 'q-pc', name: 'Monitor mit dem Backtest', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Backtest: plus 1.000 Prozent. Zeitraum: letzter Dienstag, 14 bis 15 Uhr.' },
    w: { art: A('q-schild'), name: 'Whiteboard', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Strategie: kaufen, wenn es steigt. Verkaufen, wenn es gestiegen ist. Darunter drei Fragezeichen.' },
  },
  layouts: [{
    id: 'server', name: 'Serverraum', gate: [6, 22],
    map: plan(40, 26)
      .room(1, 1, 38, 24)
      .block(7, 4, 8, 10).block(14, 4, 15, 10).block(21, 4, 22, 10).block(28, 4, 29, 10)       // Schrankreihen oben
      .block(7, 15, 8, 20).block(14, 15, 15, 20).block(21, 15, 22, 20).block(28, 15, 29, 20)   // Schrankreihen unten
      .block(33, 15, 38, 15).block(33, 16, 33, 24).put('D', [33, 22])                           // Leitstand unten rechts
      .room(2, 21, 4, 23, 'P')
      .put('k', [11, 5], [25, 18], [35, 6])
      .put('m', [18, 12]).put('f', [2, 2]).put('b', [37, 17]).put('w', [35, 16])
      .h('~', 3, 9, 13).h('~', 11, 9, 13).h('~', 3, 23, 27).h('~', 11, 23, 27).h('~', 14, 9, 13).h('~', 21, 9, 13).h('~', 14, 23, 27).h('~', 21, 23, 27)  // Lamellenvorhänge
      .put('~', [4, 7], [4, 8], [18, 7], [18, 17], [32, 9], [32, 10], [4, 16], [31, 23], [12, 23], [20, 23], [36, 3], [30, 12], [6, 12])
      .put('T', [17, 2], [31, 2], [3, 13], [36, 11], [17, 22])
      .rows(),
    variants: [{
      id: 'live', name: 'Live-Betrieb', desc: 'Der Bot handelt, der Guru starrt im Leitstand auf die Kurve. Christian läuft von Schrank zu Schrank und prüft, ob alle Kabel stecken. Zwei aus der Signalgruppe stehen andächtig im Gang.',
      enemies: [
        { type: 'christian', at: [11, 6], dir: 270, resets: 'k', resetAfter: 30_000, patrol: [[11, 6, 6000, 270], [18, 13, 500], [25, 17, 6000, 90], [31, 12, 500], [35, 7, 6000, 270], [20, 2, 500]] },
        { type: 'm03-bot-guru', at: [36, 18], dir: 270, look: [270, 180] },
        { type: 'm03-trader', at: [18, 5], dir: 90, look: [90, 0] },
        { type: 'm03-trader', at: [11, 17], dir: 270, look: [270, 0, 180] },
        { type: 'wachmann', at: [10, 22], dir: 0, patrol: [[10, 22, 2500], [30, 22, 2500]] },
        { type: 'wachmann', at: [32, 3], dir: 180, patrol: [[32, 3, 3000], [5, 2, 3000]] },
      ],
    }, {
      id: 'wartung', name: 'Wartungsfenster', desc: 'Licht aus, nur die Lämpchen blinken. Ein Kabel hängt heute am Schrank neben dem Leitstand. Der Guru läuft selbst durch die Gänge, weil der Bot „komische Geräusche“ macht.',
      over: { dark: true },
      patch: [[25, 18, '.'], [31, 18, 'k']],
      enemies: [
        { type: 'christian', at: [11, 6], dir: 270, resets: 'k', resetAfter: 30_000, patrol: [[11, 6, 6000, 270], [18, 13, 500], [31, 17, 6000, 90], [31, 12, 500], [35, 7, 6000, 270], [20, 2, 500]] },
        { type: 'm03-bot-guru', at: [18, 9], dir: 90, patrol: [[18, 9, 4000, 90], [18, 19, 4000, 270], [25, 13, 4000, 0]] },
        { type: 'm03-trader', at: [36, 18], dir: 270, look: [270, 180] },
        { type: 'm03-trader', at: [4, 5], dir: 0, look: [0, 90] },
        { type: 'wachmann', at: [30, 22], dir: 180, patrol: [[30, 22, 2500], [10, 22, 2500]] },
        { type: 'wachmann', at: [25, 5], dir: 90, look: [90, 270] },
      ],
    }],
  }],
};

// ---------- Insider-Tipp (40×26, Viktor) ----------
// Viktor streut in drei Chatgruppen sein Crash-Gerücht. In die Lounge kommt er mit einem VIP-Bändchen aus der Garderobe (suchen,
// Tür L) oder ohne Bändchen durch die Küche. Jede Gruppe macht nach dem Gerücht Lärm (alle Handys gehen los): weg da.
const GRUPPE = { art: A('q-chat'), ms: 4000, quiet: true, goal: true, done: 'Gerücht gestreut!' };
const insider = {
  ...BASIS, id: 'm03-insider', name: 'Insider-Tipp', place: 'Rabino Expo, VIP-Lounge', theme: 'm03-lounge', solo: 'viktor', finish: 'goal', key: 'baendchen',
  takt: { a: 15000, b: 7000, at: [22, 2], label: 'Kontostand-Show' },
  objective: { type: 'do', label: 'Das Crash-Gerücht in drei Gruppen streuen', art: A('q-chat') },
  regie: fuehrung({
    schritte: [
      { text: 'Bändchen suchen: Mäntel im Foyer, unten', ziele: st => offen(st, 'c').filter(o => !o.open || o.content === 'hit'), fertig: st => traegt(st, 'baendchen') || !st.doors.some(d => d.locked) },
      { text: 'Mit dem Bändchen hinein: Tür zur Lounge', ziele: st => st.doors.filter(d => d.locked).map(d => ({ x: d.x, y: d.y, tuer: d.id })), fertig: st => !st.doors.some(d => d.locked) },
      { ch: 'hjn', fertig: st => !offen(st, 'hjn').length, text: (st, z) => (z ? `Gerücht eintippen: Tablet ${wo(st, z)}` : 'Gerücht eintippen: Tablet in der Lounge') },
    ],
    tarnung: { ab: 0, typen: ['security', 'kellner'], text: 'Viktor hat ein VIP-Bändchen: Türsteher und Kellner lassen ihn jetzt in Ruhe.' },
  }),
  labels: [[16, 15.6, 'Lounge'], [35, 1.4, 'Küche'], [22, 22.4, 'Foyer'], [22, 1.6, 'Leinwand']],
  intro: 'In der VIP-Lounge warten die Diamant-Mitglieder auf das nächste Signal. Viktor hat eins: „Morgen crasht alles.“ Das hat er von einem, der einen kennt.',
  hint: 'Besorg ein VIP-Bändchen und tipp das Gerücht in alle drei Gruppen-Tablets.',
  tipps: [
    { id: 'hintenrum', sagt: 'Ohne Bändchen geht es auch durch die Küche. Da fragt aber jeder.', wann: { nah: 'c', r: 6 } },
    { id: 'handys', sagt: 'Nach jedem Gerücht gehen alle Handys los, und die Gäste kommen ans Tablet. Gleich weg da.', wann: { getan: 'hjn' } },
    { id: 'show', sagt: 'Kontostand-Show: Jetzt schauen alle zur Leinwand.', wann: { wenn: st => st.taktB && !st.doors.some(d => d.locked) }, variante: 'empfang' },
    { id: 'glocke', sagt: 'Die Champagner-Glocke lockt alle in Hörweite an die Bar.', wann: { nah: 'd' } },
  ],
  texts: {
    success: 'Drei Gruppen, ein Gerücht, zweihundert Antworten. Die ersten verkaufen, die zweiten verkaufen, weil die ersten verkaufen. Der Guru schreibt „Ruhe bewahren“ und verkauft auch. Viktor findet: ungeschlagen logisch.',
    fail: 'Die Signalgruppe glaubt weiter an den Bot.',
  },
  lines: {
    kellner: { sus: ['Darf ich Ihr Bändchen sehen?'], talk: ['Ohne Bändchen kein Häppchen.', 'Das Wasser ist für Diamant-Mitglieder. Gold bekommt Leitungswasser, still.', 'Noch ein Glas? Geht aufs Haus. Also auf die Rechnung vom Haus.'], calm: ['Tisch zwölf wartet.'] },
    security: { sus: ['Moment. Stehen Sie auf der Liste?'], talk: ['Ohne Bändchen kommt hier keiner rein. Auch nicht raus.', 'Gold links, Diamant rechts, alle anderen zurück ins Webinar.'], calm: ['Weitergehen.'] },
  },
  things: { baendchen: { art: 'q-baendchen', label: 'VIP-Bändchen' } },
  legend: {
    c: { art: A('q-garderobe'), name: 'Garderobe', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'baendchen', done: 'Ein VIP-Bändchen!', empty: 'Nur Visitenkarten. Alle „Founder“.', trap: 'Ein Kleiderbügel-Gewitter!', trapMs: 5000, say: 'Diamant-Status. Hat den Besitzer 4.999 gekostet, mich einen Griff.' },
    h: { ...GRUPPE, name: 'Gruppe „Diamant-Signale“', fuse: { ms: 2500, r: 7, text: 'PLING! PLING! PLING!' }, say: 'Morgen crasht alles. Hab ich von einem, der einen kennt.' },
    j: { ...GRUPPE, name: 'Gruppe „Hebel 1000“', fuse: { ms: 2500, r: 7, text: 'PLING! PLING! PLING!' }, say: 'Der Bot hat heimlich alles verkauft. Rein logisch muss er das.' },
    n: { ...GRUPPE, name: 'Gruppe „Passives Einkommen“', fuse: { ms: 2500, r: 7, text: 'PLING! PLING! PLING!' }, say: 'Der Guru fliegt morgen aus. Einfach. Ohne Rückflug.' },
    // Ablenkung und Fundstücke
    d: { art: A('q-knopf'), name: 'Champagner-Glocke', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 11, text: 'DING! EINE RUNDE AUFS HAUS!' }, done: 'Gleich läutet es.', say: 'Aufs Haus. Das Haus bin nicht ich.' },
    q: { art: 'q-zettel', name: 'Gästeliste', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Vierzig Namen, Beruf bei allen: „Investor“. Bei einem steht ehrlich „noch nicht“.' },
    o: { art: 'q-tablett', name: 'Häppchen', ms: 2000, quiet: true, done: 'Probiert.', say: 'Lachs-Ersatz auf Toast-Ersatz. Für Diamant-Mitglieder mit Petersilie.' },
  },
  layouts: [{
    id: 'lounge', name: 'Foyer, Lounge und Küche', gate: [6, 22],
    map: plan(40, 26)
      .room(1, 1, 30, 17).room(32, 1, 38, 17).room(1, 19, 38, 24)
      .put('L', [18, 18]).put('D', [36, 18], [31, 4], [31, 14])
      .block(15, 1, 28, 1)                                              // Leinwand
      .room(2, 21, 4, 23, 'P')
      .h('c', 24, 12, 20, 2)
      .put('h', [3, 2]).put('j', [14, 9]).put('n', [27, 14])
      .put('d', [2, 16]).put('q', [22, 19]).put('o', [35, 9])
      .h('T', 6, 4, 9).v('T', 21, 10, 13).put('T', [11, 3], [25, 10], [8, 13])          // Kordeln, Sektkühler
      .put('~', [5, 9], [6, 9], [10, 11], [11, 11], [17, 6], [18, 6], [16, 13], [17, 13], [24, 7], [25, 7], [27, 10], [23, 15], [3, 12], [12, 15], [28, 3], [7, 3],
        [33, 6], [34, 6], [37, 12], [36, 15], [33, 13], [8, 20], [9, 20], [26, 21], [27, 21], [31, 23], [15, 21])
      .rows(),
    variants: [{
      id: 'empfang', name: 'Sektempfang', desc: 'Der Trading-Bot-Guru zeigt vor der Leinwand seinen Kontostand, die Gäste stehen mit Glas davor. Am Eingang kontrolliert der Türsteher die Bändchen, in der Küche wird Lachs-Ersatz belegt.',
      enemies: [
        { type: 'security', at: [18, 20], dir: 90, look: [90, 180, 0] },
        { type: 'm03-bot-guru', at: [19, 3], dir: 90, patrol: [[19, 3, 5000, 90], [25, 3, 5000, 90]] },
        { type: 'm03-vip', at: [20, 8], dir: 270, look: [270, 180], takt: true },
        { type: 'm03-vip', at: [9, 8], dir: 0, look: [0, 90], takt: true },
        { type: 'm03-vip', at: [26, 12], dir: 270, look: [270, 180, 90], takt: true },
        { type: 'm03-trader', at: [12, 4], dir: 90, look: [90, 180], takt: true },
        { type: 'm03-trader', at: [5, 14], dir: 0, look: [0, 270] },
        { type: 'kellner', at: [34, 3], dir: 90, patrol: [[34, 3, 3000], [34, 15, 3000]] },
        { type: 'kellner', at: [29, 5], dir: 180, patrol: [[29, 5, 2500], [3, 5, 2500]] },
      ],
    }, {
      id: 'afterparty', name: 'Afterparty', desc: 'Die Show ist durch, jetzt wird genetzwerkt: Die Gäste laufen von Sofa zu Sofa, ein Tablet steht heute an der Bar. Der Türsteher hat sich in die Lounge gestellt, dafür ist die Küche voll.',
      over: { takt: null },
      patch: [[14, 9, '.'], [13, 2, 'j']],
      enemies: [
        { type: 'security', at: [18, 15], dir: 90, look: [90, 0, 180] },
        { type: 'm03-bot-guru', at: [8, 10], dir: 0, patrol: [[8, 10, 5000, 0], [20, 10, 5000, 180]] },
        { type: 'm03-vip', at: [4, 4], dir: 0, patrol: [[4, 4, 4000], [12, 7, 4000]] },
        { type: 'm03-vip', at: [26, 5], dir: 180, patrol: [[26, 5, 4000], [26, 12, 4000]] },
        { type: 'm03-vip', at: [14, 14], dir: 0, look: [0, 270] },
        { type: 'm03-trader', at: [22, 16], dir: 0, look: [0, 270] },
        { type: 'm03-trader', at: [28, 21], dir: 180, look: [180, 90] },
        { type: 'kellner', at: [34, 3], dir: 90, patrol: [[34, 3, 3000], [34, 15, 3000]] },
        { type: 'kellner', at: [37, 14], dir: 270, patrol: [[37, 14, 3000], [37, 4, 3000]] },
      ],
    }],
  }],
};

export default [bot, insider];
