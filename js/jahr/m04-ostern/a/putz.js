// Teil 2, Frühjahrsputz (6.4. bis 30.4.2027): Hildegard verordnet der Familie den Frühjahrsputz, jede Woche eine Wohnung.
// Das PS3-Lager (Micha), M&Ms von 2019 (Ramona), Lüften bei Viktor, Finale Der Keller.
import { plan, A, BASIS } from './plan.js';
import { obj, offen, tragen, platz, verteilt, hinterher, wo } from '../../m03-expo/a/karte.js';
import { fuehrung } from '../../../quest/schritte.js';

// ---------- Woche 1: Das PS3-Lager (46×30) ----------
// Fünf PS3-Türme müssen zum Sperrmüll an die Straße (bring, die Plattform ist der Haufen). Micha hängt an jeder: Sieht er einen Turm
// in fremden Händen, trägt er ihn zurück an seinen Platz (confiscate). Christian tut dasselbe, weil auf einer die Wallet sein könnte.
const ps3haus = () => plan(46, 30)
  .room(1, 1, 8, 28).room(10, 1, 22, 8).room(10, 10, 22, 19).room(10, 21, 22, 28)
  .room(24, 1, 44, 8).room(24, 10, 34, 19).room(36, 10, 44, 28).room(24, 21, 34, 28)
  .put('D', [9, 4], [9, 14], [16, 9], [23, 14], [16, 20], [29, 9], [35, 14], [29, 20], [23, 24], [35, 24], [40, 9], [23, 4])
  .room(3, 13, 5, 15, 'P')
  .put('t', [21, 2], [43, 2], [25, 18], [43, 27], [11, 27])
  .put('g', [21, 22]).put('u', [33, 2]).put('j', [33, 27])
  .block(28, 3, 29, 6).block(34, 3, 35, 6).block(39, 14, 40, 20)                                  // Regale
  .put('T', [12, 2], [13, 2], [26, 2], [38, 2], [37, 11], [43, 12], [25, 11], [12, 11], [20, 18])    // PS3-Türme, die bleiben dürfen
  .put('~', [2, 4], [3, 4], [6, 8], [2, 20], [3, 20], [6, 24], [7, 10], [5, 18],
    [14, 5], [15, 5], [19, 6], [11, 7], [13, 13], [14, 13], [19, 12], [12, 17], [18, 16],
    [14, 23], [15, 23], [18, 26], [12, 25], [26, 6], [31, 5], [37, 6], [42, 5], [32, 7],
    [27, 13], [28, 13], [32, 16], [26, 15], [30, 18], [37, 16], [42, 16], [37, 22], [42, 22], [41, 25], [37, 26],
    [26, 23], [27, 23], [31, 25], [28, 27]);
const ps3lager = {
  ...BASIS, id: 'm04-ps3lager', name: 'Das PS3-Lager', place: 'Bei Micha, Woche 1', theme: 'm04-ps3lager', padArt: A('q-sperrmuell'),
  objective: { type: 'bring', thing: 'turm', n: 5, label: 'Fünf PS3-Türme zum Sperrmüll bringen', art: A('q-ps3turm') },
  regie: fuehrung({ schritte: [{
    fertig: st => st.brought >= 5, ziele: st => tragen(st, 'turm', offen(st, 't'), platz(st, A('q-ps3turm')), 3),
    text: (st, z) => (z?.ch === 't' ? `PS3-Turm holen: ${wo(st, z)}` : !st.time ? 'PS3-Türme holen: im Haus' : 'Zum Sperrmüll bringen: Straße, links'),
  }] }),
  labels: [[4.5, 11.6, 'Straße'], [16, 21.6, 'Zockerzimmer'], [16, 10.6, 'Flur'], [16, 1.6, 'Garage'], [40, 1.6, 'Großes Lager'], [29, 10.6, 'Lager'], [29, 21.6, 'Küche']],
  intro: 'Frühjahrsputz, Woche 1: Bei Micha stehen PS3-Türme bis unter die Decke, und Hildegard hat Sperrmüll bestellt. Micha hat sie selbst rausgetragen und danach einzeln wieder reingeholt. Jetzt macht es die Familie.',
  hint: 'Tragt fünf Türme an die Straße, ohne dass Micha oder Christian euch damit sieht.',
  tipps: [
    { id: 'hand', sagt: 'Micha und Christian nehmen euch jeden Turm ab, den sie sehen. Wer nichts trägt, den lassen sie in Ruhe.', wann: { hand: 'turm' } },
    { id: 'klappern', sagt: 'Der Turm klappert, wenn man lange am Stück läuft. Kurz stehen bleiben, dann ist er wieder still.', wann: { wenn: st => st.units.find(u => u.clink > 0.5), nach: 'hand' } },
    { id: 'plane', sagt: 'Die Türme unter der Plane bleiben. Die hat Hildegard schon abgeschrieben.', wann: { ab: 20_000 } },
    { id: 'ps3', sagt: 'Die PS3 im Zockerzimmer lockt Micha und Christian an, wenn man sie einschaltet.', wann: { nah: 'g', r: 5 } },
  ],
  texts: {
    success: 'Fünf Türme am Straßenrand. Micha steht davor und sagt jedem einzeln Tschüss. Um halb sieben kommt die Müllabfuhr, um sieben sind es wieder vier. Niemand hat etwas gesehen.',
    fail: 'Die Türme stehen wieder drin. Alle.',
  },
  lines: {
    micha: {
      sus: ['Moment. Ist das meine?'],
      take: ['Die ist noch gut!', 'Die bleibt hier. Die hat noch Garantie. Fast.', 'Das ist die mit dem leisen Lüfter. Die kommt nicht weg.', 'Halt mal den Controller. Ich trag die zurück.'],
      calm: ['Fünfundvierzig. Stimmt wieder.'],
    },
    christian: {
      sus: ['Moment. Ist da eine Festplatte drin?'],
      take: ['Halt! Auf einer von denen ist die Wallet. Die bleibt hier.', 'Die könnte Plus 70 Prozent wert sein. Zurück damit.', 'Erst nachsehen, dann wegwerfen. Das hab ich bei der Deutschen Bank gelernt.'],
      calm: ['Die Wallet finde ich noch.'],
    },
  },
  things: { turm: { art: A('q-ps3turm'), label: 'PS3-Turm', slow: 0.8, clink: { ms: 4000, r: 5, rest: 600 } } },
  legend: {
    t: { art: A('q-ps3turm'), name: 'PS3-Turm', ms: 3000, quiet: true, n: 1, gives: 'turm', done: 'Aufgeladen.', say: 'Fünf Stück übereinander. Die unterste ist noch warm.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-ps3', name: 'PS3 im Zockerzimmer', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'BLING! TROPHÄE FREIGESCHALTET!' }, done: 'Sie fährt hoch.', say: 'Das Geräusch hört er durch drei Wände.' },
    u: { art: 'q-controller', name: 'Karton mit Controllern', ms: 2000, quiet: true, done: 'Durchgesehen.', say: 'Vierzig Controller. Kein einziges Kabel.' },
    j: { art: 'q-zettel', name: 'Michas Bestandsliste', ms: 2000, quiet: true, done: 'Gelesen.', say: '„PS3 Nummer 31: geht nicht an, aber selten.“ Selten kaputt, vermutlich.' },
  },
  layouts: [{
    id: 'haus', name: 'Haus, Garage und Straße', gate: [4, 2], aussen: [[1, 1, 8, 28]],
    map: ps3haus().rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittag', desc: 'Micha dreht seine Runde durch Küche und Zockerzimmer und zählt nach. Christian sitzt im großen Lager und schraubt Festplatten aus, weil auf einer die Wallet sein könnte.',
      enemies: [
        { type: 'micha', at: [29, 26], dir: 180, confiscate: true, patrol: [[29, 26, 3000], [18, 24, 3000]] },
        { type: 'christian', at: [32, 3], dir: 180, confiscate: true, look: [180, 225] },
      ],
    }, {
      id: 'sperrmuelltag', name: 'Sperrmülltag', desc: 'Micha steht draußen am Haufen und passt auf, dass nichts dazukommt. Christian läuft mit dem Schraubendreher zwischen Garage und Lager hin und her.',
      enemies: [
        { type: 'micha', at: [6, 27], dir: 0, confiscate: true, patrol: [[6, 27, 5000, 0], [6, 21, 3000, 90]] },
        { type: 'christian', at: [18, 4], dir: 0, confiscate: true, patrol: [[18, 4, 3000], [38, 5, 3000], [38, 18, 3000], [38, 5]] },
      ],
    }],
  }],
};

// ---------- Woche 2: M&Ms von 2019 (44×30, Christian allein) ----------
// Ramona trennt sich von sieben Jahrgängen. Christian isst heimlich mit: alle sieben Jahrgänge, bevor der Vorrat in der Tonne ist
// (Ofen-Uhr der Engine, hier „Vorrat“). Jeder leere Beutel hält Ramona auf, weil sie ihn erst in den Gelben Sack sortiert.
const JAHRGANG = { art: A('q-mms'), ms: 5000, noise: 4, goal: true, oven: true, n: 1 };
const vorrat = () => plan(44, 30)
  .room(1, 1, 14, 10).room(16, 1, 30, 10).room(32, 1, 42, 10).room(1, 12, 42, 15)
  .room(1, 17, 10, 28).room(12, 17, 24, 28).room(26, 17, 34, 28).room(36, 17, 42, 28)
  .put('D', [7, 11], [23, 11], [37, 11], [15, 5], [31, 5], [5, 16], [18, 16], [30, 16], [39, 16], [25, 23], [35, 23])
  .room(4, 23, 6, 25, 'P')
  .put('1', [33, 27]).put('2', [13, 27]).put('3', [23, 18]).put('4', [2, 2]).put('5', [29, 2]).put('6', [41, 9]).put('7', [41, 27])
  .put('g', [2, 18]).put('u', [20, 12]).put('j', [33, 2])
  .block(15, 20, 16, 25).block(20, 20, 21, 25)                                                  // Vorratsregale
  .put('T', [13, 18], [18, 18], [24, 27], [27, 18], [33, 18], [10, 2], [11, 2])                     // Regale mit bunten Dosen
  .put('~', [4, 5], [5, 5], [9, 7], [12, 9], [3, 8], [19, 4], [20, 4], [24, 7], [25, 7], [28, 5], [18, 8],
    [34, 4], [35, 4], [39, 6], [36, 8], [6, 13], [12, 14], [16, 13], [27, 14], [28, 14], [33, 13], [40, 13],
    [8, 20], [3, 21], [8, 26], [13, 22], [18, 22], [18, 26], [23, 24], [28, 21], [29, 25], [32, 23], [27, 27],
    [37, 20], [41, 22], [38, 25]);
const mms = {
  ...BASIS, id: 'm04-mms', name: 'M&Ms von 2019', place: 'Bei Ramona, Woche 2', theme: 'm04-vorrat', solo: 'christian',
  oven: { ms: 110_000, add: 16_000, did: 'Aufgegessen!', labels: ['Vorrat: alle Jahrgänge da', 'Vorrat: Ramona räumt aus', 'Vorrat: fast alles in der Tonne', 'Vorrat: weg!'] },
  objective: { type: 'do', label: 'Alle sieben Jahrgänge heimlich aufessen', art: A('q-mms') },
  ohneUhr: 'Eilt!',
  regie: fuehrung({ schritte: [{ ch: '1234567', text: (st, z) => (z ? `${z.ch in st.legend ? st.legend[z.ch].name : ''} aufessen: ${wo(st, z)}` : 'Aufessen, was noch da ist') }] }),
  labels: [[7.5, 1.6, 'Küche'], [23, 1.6, 'Wohnzimmer'], [37, 1.6, 'Schlafzimmer'], [22, 12.6, 'Flur'], [5.5, 17.6, 'Diele'], [18, 17.6, 'Vorratskammer']],
  intro: 'Frühjahrsputz, Woche 2: Ramona trennt sich von ihrem Vorrat, sieben Jahrgänge M&Ms, der älteste von 2019. Christian findet, dass man gereifte Ware nicht wegwirft. Er isst heimlich mit.',
  hint: 'Iss alle sieben Jahrgänge auf, bevor Ramona den Rest in die Tonne trägt.',
  tipps: [
    { id: 'uhr', sagt: 'Der Balken oben ist der Vorrat. Jeder leere Beutel bringt Zeit zurück: Den sortiert Ramona erst in den Gelben Sack.', wann: { ab: 1500 } },
    { id: 'knistern', sagt: 'Essen knistert. Wer in der Nähe ist, kommt nachsehen.', wann: { nah: '1234567', nach: 'uhr' } },
    { id: 'kasten', sagt: 'Der Sale-Prospekt im Briefkasten lockt alle in Hörweite in die Diele.', wann: { nah: 'g' } },
  ],
  texts: {
    success: 'Sieben Jahrgänge, sieben leere Beutel. Christian sitzt auf der Treppe und atmet flach. 2019 war der beste, sagt er: plus 70 Prozent Reife. Ramona findet die Beutel im Gelben Sack und stellt eine Rechnung über Unlimited Credits.',
    fail: 'Der Vorrat ist in der Tonne. Ungegessen.',
    burnt: 'Ramona klappt den Deckel der Tonne zu. Sieben Jahre Vorrat, weg. Sie verabschiedet sich einzeln von jedem Jahrgang. Christian hat keinen einzigen davon probiert.',
  },
  lines: {
    ramona: {
      sus: ['Knistert da wer?'],
      talk: ['Finger weg! Die kommen weg. Das hab ich Hildegard versprochen.', 'Die sind noch gut. Die sind erst seit 2019 abgelaufen. Aber sie kommen weg.', 'Feierabend für die M&Ms. Alles muss raus!', 'Zeig mal deine Zunge. Blau. Aha.'],
      calm: ['Wo war ich? Jahrgang 2021, zweite Dose.'],
    },
    micha: { talk: ['Warte. Nur noch die eine Runde. Dann helf ich tragen.', 'Hast du die blauen gesehen? Die blauen sind selten.'] },
    hildegard: {
      talk: ['Junge, hier wird geputzt und nicht genascht!', 'Was kaust du da? Mund auf.', 'Nimm dir lieber einen Lappen.'],
      calm: ['Ich schau gleich noch mal nach.'],
    },
  },
  legend: {
    1: { ...JAHRGANG, name: 'Jahrgang 2019', done: '2019: leer.', say: 'Der Gründerjahrgang. Leicht grau, aber mit Charakter.' },
    2: { ...JAHRGANG, name: 'Jahrgang 2020', done: '2020: leer.', say: '2020. Die hat sie gehamstert. Gleich zwölf Kilo.' },
    3: { ...JAHRGANG, name: 'Jahrgang 2021', done: '2021: leer.', say: 'Die kleben alle zusammen. Zählt als einer.' },
    4: { ...JAHRGANG, name: 'Jahrgang 2022', done: '2022: leer.', say: 'Die roten sind rosa geworden. Sonst einwandfrei.' },
    5: { ...JAHRGANG, name: 'Jahrgang 2023', done: '2023: leer.', say: 'Aus der Sofaritze. Praktisch frisch.' },
    6: { ...JAHRGANG, name: 'Jahrgang 2024', done: '2024: leer.', say: 'Vom Nachttisch. Die isst sie also heimlich selbst.' },
    7: { ...JAHRGANG, name: 'Jahrgang 2025', done: '2025: leer.', say: 'Viel zu jung. Aber weg ist weg.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-postfach', name: 'Briefkasten', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'KLAPP! DER SALE-PROSPEKT!' }, done: 'Gleich klappert es.', say: 'Sale. Da lässt sie alles fallen.' },
    u: { art: 'q-zettel', name: 'Kassenbon von 2019', ms: 2000, quiet: true, done: 'Gelesen.', say: '48 Beutel, drei zum Preis von fünf. Sie hat ihn laminiert.' },
    j: { art: A('q-credits'), name: 'Unlimited-Credits-Karte', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Gültig bis 2019. Wie alles hier.' },
  },
  layouts: [{
    id: 'wohnung', name: 'Ramonas Wohnung', gate: [8, 22],
    map: vorrat().rows(),
    variants: [{
      id: 'ausraeumen', name: 'Ausräumen', desc: 'Ramona trägt den Vorrat Dose für Dose aus der Kammer zur Tonne am Ende des Flurs. Micha sitzt im Wohnzimmer und spielt noch die eine Runde.',
      enemies: [
        { type: 'ramona', at: [18, 22], dir: 270, patrol: [[18, 22, 4000], [18, 14], [4, 14, 4000], [18, 14]] },
        { type: 'micha', at: [22, 3], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'kontrolle', name: 'Hildegard kontrolliert', desc: 'Ramona räumt heute erst Küche und Schlafzimmer aus. Hildegard läuft den Flur ab und schaut nach, ob wirklich etwas wegkommt.',
      enemies: [
        { type: 'ramona', at: [7, 6], dir: 0, patrol: [[7, 6, 4000], [7, 13], [37, 13], [37, 6, 4000], [37, 13], [7, 13]] },
        { type: 'hildegard', at: [3, 14], dir: 0, patrol: [[3, 14, 3000], [40, 14, 3000]] },
        { type: 'micha', at: [30, 22], dir: 180, look: [180, 90] },
      ],
    }],
  }],
};

// ---------- Woche 3: Lüften bei Viktor (44×30) ----------
// Vier Fenster müssen gleichzeitig offen sein. Ohne Gasmaske kommt keiner ans Fenster (Ausrüstung: jeder trägt seine eigene). Viktor
// macht jedes offene Fenster wieder zu, an dem er vorbeikommt oder das länger als 45 s offen steht. Sockenstapel verbreiten Mief
// (Zone mit Leiste): durchrennen oder wegräumen.
const wohnung = () => plan(44, 30)
  .room(1, 1, 14, 12).room(16, 1, 28, 12).room(30, 1, 42, 12).room(1, 14, 42, 16)
  .room(1, 18, 12, 28).room(14, 18, 28, 28).room(30, 18, 42, 28)
  .put('D', [7, 13], [22, 13], [36, 13], [15, 6], [29, 6], [6, 17], [21, 17], [36, 17], [13, 23], [29, 23])
  .room(4, 22, 6, 24, 'P')
  .put('f', [7, 1], [42, 6], [21, 28], [36, 28])
  .put('m', [2, 19]).put('g', [11, 19]).put('u', [41, 2]).put('j', [15, 27])
  .put('s', [10, 5], [18, 10], [35, 9], [20, 15], [22, 23], [36, 23])
  .put('T', [2, 2], [13, 11], [17, 2], [27, 11], [31, 11], [41, 19], [27, 19])                    // Wäscheberge
  .put('~', [4, 6], [5, 6], [11, 9], [3, 10], [18, 5], [19, 5], [25, 4], [26, 9], [33, 4], [34, 4], [39, 8], [32, 7],
    [4, 15], [10, 15], [27, 15], [33, 15], [40, 15], [9, 21], [9, 26], [3, 27],
    [16, 21], [17, 21], [25, 21], [18, 26], [25, 26], [32, 21], [33, 21], [39, 25], [32, 26]);
const lueften = {
  ...BASIS, id: 'm04-lueften', name: 'Lüften bei Viktor', place: 'Viktors Wohnung, Woche 3', theme: 'm04-wohnung',
  meter: { label: 'Mief', decay: 0.04 },
  objective: { type: 'do', label: 'Alle vier Fenster gleichzeitig offen halten', art: A('q-fenster') },
  regie: fuehrung({ schritte: [{
    fertig: st => !offen(st, 'f').length, ziele: st => tragen(st, 'maske', obj(st, 'm'), hinterher(st, 'viktor', offen(st, 'f'), 15), offen(st, 'f').length),
    text: (st, z) => (z?.ch === 'm' ? 'Gasmaske holen: Kiste im Treppenhaus' : z ? `Fenster aufmachen: ${wo(st, z)}` : st.time ? 'Kurz warten: Viktor steht noch davor' : 'Gasmaske holen: Kiste im Treppenhaus'),
  }] }),
  labels: [[22, 1.6, 'Wohnzimmer'], [24, 14.6, 'Flur'], [6.5, 18.6, 'Treppenhaus']],
  intro: 'Frühjahrsputz, Woche 3: Viktors Wohnung. Geputzt wird hier nicht, das hat Hildegard aufgegeben, es wird gelüftet. Viktor hält Durchzug für eine Erfindung der Fensterindustrie.',
  hint: 'Setzt Gasmasken auf und macht alle vier Fenster auf, bis es durchzieht.',
  tipps: [
    { id: 'maske', sagt: 'Ohne Gasmaske kommt keiner ans Fenster. Jeder holt sich seine eigene.', wann: { nah: 'm', r: 6 } },
    { id: 'mief', sagt: 'Um die Sockenstapel steht der Mief. Durchrennen oder in den Wäschekorb räumen: Ist die Leiste voll, müssen alle raus.', wann: { nah: 's' } },
    { id: 'viktor', sagt: 'Viktor macht jedes Fenster zu, an dem er vorbeikommt. Nach 45 Sekunden geht er von selbst hin.', wann: { getan: 'f' } },
    { id: 'klingel', sagt: 'Die Klingel lockt Viktor zur Wohnungstür.', wann: { nah: 'g', nach: 'maske' } },
  ],
  texts: {
    success: 'Vier Fenster offen, es zieht durch. Die Gardine bewegt sich zum ersten Mal seit 2021. Viktor steht mitten im Zimmer und sagt, das müsse man erst mal ausdiskutieren. Draußen fällt ein Vogel vom Ast, erholt sich aber.',
    fail: 'Die Fenster sind wieder zu. Viktor nennt es Raumklima.',
    meter: 'Zu viel Mief. Alle raus ins Treppenhaus, Luft holen. Viktor versteht die Aufregung nicht.',
  },
  lines: {
    viktor: {
      sus: ['Moment. Zieht es hier?'],
      talk: ['Durchzug ist eine Erfindung der Fensterindustrie.', 'Ungeschlagen logisch: Wer nicht lüftet, dem kann nichts wegfliegen.', 'Das ist kein Mief. Das ist Raumklima. Lass uns das ausdiskutieren.', 'Frische Luft gibt es draußen genug. Die muss nicht auch noch rein.'],
      reset: ['Wer macht hier die Fenster auf? Da kommt Wetter rein!', 'Zu. Sonst riecht es hier gleich nach draußen.', 'Fenster sind zum Durchgucken da.'],
      calm: ['Siehst du. Keine Argumente mehr.'],
    },
    stefan: { talk: ['Nach Kieser bin ich so breit, ich pass durch kein Fenster.', 'Kennst du Bulletproof Coffee? Mit Butter. Setz dich.', 'Komm mit zu Kieser. Viktor kommt auch nie mit.'] },
  },
  things: { maske: { art: A('q-gasmaske'), label: 'Gasmaske' } },
  legend: {
    m: { art: A('q-gasmaske'), name: 'Kiste Gasmasken', ms: 1500, quiet: true, gives: 'maske', done: 'Sitzt.', say: 'Größe egal. Hauptsache dicht.' },
    f: { art: A('q-fenster'), name: 'Fenster', ms: 4000, needs: 'maske', keep: true, goal: true, done: 'Offen!', say: 'Der Griff klebt. Egal. Auf damit.' },
    s: { art: A('q-socken'), name: 'Sockenstapel', ms: 3000, quiet: true, zone: { r: 2.2, meter: 0.1 }, done: 'Im Wäschekorb.', say: 'Die stehen von allein. Ab in den Korb.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-phone', name: 'Klingel an der Wohnungstür', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 30, text: 'DING DONG! PAKET!' }, done: 'Gleich klingelt es.', say: 'Paket für Viktor. Hoffentlich Seife.' },
    u: { art: A('q-deo'), name: 'Viktors Deo', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Ungeöffnet. Die Folie ist noch drum. Ein Sammlerstück.' },
    j: { art: 'q-gift', name: 'Duschgel-Geschenkset', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Weihnachten 2021, von Hildegard. Die Schleife ist noch dran.' },
  },
  layouts: [{
    id: 'wohnung', name: 'Viktors Wohnung', gate: [8, 26],
    map: wohnung().rows(),
    variants: [{
      id: 'samstag', name: 'Samstagvormittag', desc: 'Viktor läuft im Kreis durch seine Wohnung und prüft, ob alles zu ist. Mehr ist nicht los. Das reicht.',
      enemies: [
        { type: 'viktor', at: [22, 15], dir: 0, resets: 'f', resetAfter: 45_000, patrol: [[22, 15, 3000], [36, 15, 0], [36, 8, 3000], [36, 15, 0], [22, 15, 0], [22, 22, 3000]] },
      ],
    }, {
      id: 'besuch', name: 'Stefan ist zu Besuch', desc: 'Stefan sitzt im Wohnzimmer und erzählt von Kieser. Viktor pendelt zwischen ihm und dem Schlafzimmer und hört nur halb zu.',
      enemies: [
        { type: 'viktor', at: [8, 15], dir: 0, resets: 'f', resetAfter: 45_000, patrol: [[8, 15, 3000], [8, 8, 3000], [8, 15, 0], [36, 15, 0], [36, 22, 3000], [36, 15, 0]] },
        { type: 'stefan', at: [23, 4], dir: 90, look: [90, 0, 180] },
      ],
    }],
  }],
};

// ---------- Finale: Der Keller (52×34) ----------
// Bitcoin-Heizung entstauben (drei Lamellen, je ein frischer Staubwedel aus dem Putzschrank; die Heizung bläst im Takt heiße Luft und
// hält fest), dann Christians Dosenbier-Pyramide: drei Ladungen Dosen ins Leergut im Kellergang. Christian baut die Pyramide wieder auf,
// wenn er vorbeikommt oder sie 45 s abgebaut war; gezählt wird, was im Leergut liegt. Hildegard kontrolliert mit weißem Handschuh.
const keller = () => plan(52, 34)
  .room(1, 1, 16, 10).room(18, 1, 34, 10).room(36, 1, 50, 10).room(1, 12, 50, 15)
  .room(1, 17, 14, 32).room(16, 17, 32, 32).room(34, 17, 50, 32)
  .put('D', [8, 11], [26, 11], [43, 11], [7, 16], [24, 16], [42, 16], [15, 24], [33, 24], [17, 5], [35, 5])
  .room(5, 26, 7, 28, 'P')
  .put('w', [2, 2]).put('z', [26, 2]).put('h', [24, 3], [28, 3], [26, 4]).put('p', [24, 30]).put('l', [28, 12])
  .put('g', [49, 31]).put('u', [2, 31]).put('j', [35, 18])
  .block(40, 4, 41, 7).block(44, 4, 45, 7).block(38, 21, 39, 27).block(44, 21, 45, 27)             // Kellerregale
  .put('T', [10, 2], [11, 2], [19, 9], [33, 9], [2, 18], [13, 31], [30, 18], [48, 18])
  .put('~', [5, 5], [6, 5], [12, 7], [3, 8], [14, 4], [20, 5], [21, 7], [31, 5], [30, 7], [23, 8], [29, 8],
    [38, 3], [37, 8], [47, 6], [42, 9], [4, 13], [12, 14], [18, 13], [19, 13], [30, 14], [36, 13], [46, 14],
    [3, 21], [10, 20], [11, 20], [12, 27], [3, 24], [9, 30], [18, 20], [19, 20], [28, 21], [20, 26], [21, 26], [29, 27], [18, 30], [30, 30],
    [36, 21], [42, 19], [48, 24], [41, 29], [42, 29], [36, 30], [47, 29]);
const derKeller = {
  ...BASIS, id: 'm04-keller', name: 'Der Keller', place: 'Keller der Rütherschanze, Finale', theme: 'keller',
  objective: { type: 'do', label: 'Heizung entstauben und Dosenbier-Pyramide abbauen', art: A('q-handschuh') },
  regie: fuehrung({ schritte: [
    { fertig: st => !offen(st, 'h').length, ziele: st => tragen(st, 'wedel', obj(st, 'w'), offen(st, 'h'), offen(st, 'h').length), text: (st, z) => (z?.ch === 'h' ? 'Abstauben: Bitcoin-Heizung, oben Mitte' : 'Staubwedel holen: Putzschrank, oben links') },
    { fertig: st => obj(st, 'l')[0].count >= 3, ziele: st => tragen(st, 'dosen', offen(st, 'p'), obj(st, 'l'), 3 - obj(st, 'l')[0].count), text: (st, z) => (z?.ch === 'l' ? 'Dosen wegbringen: Leergut im Kellergang' : 'Dosen abtragen: Pyramide, Partykeller') },
  ] }),
  labels: [[8.5, 1.6, 'Waschküche'], [21, 1.6, 'Heizungsraum'], [43, 1.6, 'Vorratskeller'], [12, 12.6, 'Kellergang'], [24, 17.6, 'Partykeller'], [42, 17.6, 'Werkstatt']],
  intro: 'Frühjahrsputz, Finale: Auf der Bitcoin-Heizung liegt der Staub von drei Bullenmärkten, im Partykeller steht seit Aschermittwoch Christians Dosenbier-Pyramide. Hildegard kontrolliert persönlich. Mit weißem Handschuh.',
  hint: 'Staubt die drei Lamellen der Heizung ab und bringt dann die Dosen ins Leergut.',
  tipps: [
    { id: 'wedel', sagt: 'Jede Lamelle braucht einen frischen Staubwedel.', wann: { hand: 'wedel' } },
    { id: 'heiss', sagt: 'Heißluft! Die Heizung bläst alle paar Sekunden. Wer dann davorsteht, hängt kurz fest.', wann: { nah: 'h', r: 5 } },
    { id: 'pyramide', sagt: 'Drei Ladungen Dosen, je eine in der Hand. Sie klappern, wenn man lange am Stück läuft.', wann: { hand: 'dosen' } },
    { id: 'aufbau', sagt: 'Christian stapelt seine Pyramide wieder auf. Was im Leergut ist, bleibt im Leergut.', wann: { wenn: st => st.enemies.some(e => e.resetN > 0) } },
    { id: 'alarm', sagt: 'Der Kurs-Alarm lockt alle in Hörweite in die Werkstatt.', wann: { nah: 'g', r: 5 } },
  ],
  texts: {
    success: 'Hildegard zieht den weißen Handschuh über und fährt einmal über die Bitcoin-Heizung. Sie schaut lange hin. Der Handschuh ist weiß. „Na also. Geht doch. Nächstes Jahr machen wir den Dachboden.“ Christian trägt die Dosen einzeln zurück in den Partykeller. Zum Trocknen, sagt er.',
    fail: 'Der Handschuh ist grau. Hildegard zeigt ihn herum.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Was machst du da hinten?'],
      talk: ['Zeig mal die Hände. Weiß ist was anderes.', 'Junge, in der Ecke hast du nicht gewischt. Ich seh das.', 'Mit dem Handschuh finde ich alles. Auch dich.', 'Erst die Ecken, dann die Mitte. Wie oft soll ich das noch sagen?'],
      calm: ['Ich komm gleich wieder gucken.'],
    },
    christian: {
      sus: ['Moment. Wer fasst meine Dosen an?'],
      talk: ['Die Pyramide bleibt. Das ist ein Wertspeicher.', 'Plus 70 Prozent Höhe seit Aschermittwoch. Das baut man nicht ab.', 'Die Heizung schürft. Staub ist nur ungenutzte Hashrate.', 'Das hab ich bei der Deutschen Bank gelernt: Bestände hält man.'],
      reset: ['Wer baut hier ab? Die kommt wieder hin. Dose für Dose.', 'Meine Pyramide! Die stand seit Aschermittwoch.', 'Unterste Reihe zehn, dann neun. So schwer ist das nicht.'],
      calm: ['Die Pyramide steht. Der Kurs auch.'],
    },
    tante: { talk: ['Die Hildegard hat gesagt, ich soll mitgucken. Also guck ich.', 'Bei uns im Keller kann man vom Boden essen. Wollt ich nur sagen.', 'Ist das Staub oder ist das schon Bitcoin?'] },
  },
  things: { wedel: { art: A('q-wedel'), label: 'Staubwedel' }, dosen: { art: 'q-dose', label: 'Dosen', slow: 0.8, clink: { ms: 2000, r: 6, rest: 600 } } },
  legend: {
    w: { art: 'q-spind', name: 'Putzschrank', ms: 2000, quiet: true, gives: 'wedel', done: 'Ein frischer Wedel.', say: 'Hildegard hat zwölf davon. Nach Farben sortiert.' },
    h: { art: A('q-lamelle'), name: 'Lamelle der Bitcoin-Heizung', ms: 3000, quiet: true, needs: 'wedel', goal: true, done: 'Entstaubt!', say: 'Da drunter ist sie ja orange.' },
    z: { art: A('q-heizung'), name: 'Bitcoin-Heizung', n: 0, zone: { r: 3.3, a: 7000, b: 3000, hold: 2500, text: 'HEISSLUFT!' } },
    p: { art: A('q-pyramide'), name: 'Dosenbier-Pyramide', ms: 3500, noise: 5, n: 3, resetbar: true, gives: 'dosen', done: 'Eine Etage weniger.', say: 'Von oben nach unten. Sonst liegt hier gleich alles.' },
    l: { art: 'q-kiste', name: 'Leergut', ms: 2000, quiet: true, needs: 'dosen', goal: true, n: 3, done: 'Im Leergut.', say: 'Acht Cent das Stück. Christian nennt das Rendite.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-phone', name: 'Kurs-Alarm am Miner', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 18, text: 'PIEP PIEP! KURS-ALARM!' }, done: 'Gleich piept es.', say: 'Bei dem Ton lässt er alles stehen.' },
    u: { art: 'q-gift', name: 'Kiste „Weihnachten 2026“', ms: 2000, quiet: true, done: 'Durchgesehen.', say: 'Die Lichterkette blinkt noch. Im Karton.' },
    j: { art: 'q-router', name: 'Christians erster Miner', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Schürft seit 2017. Hauptsächlich Staub.' },
  },
  layouts: [{
    id: 'keller', name: 'Waschküche, Heizungsraum, Partykeller', gate: [3, 30],
    map: keller().rows(),
    variants: [{
      id: 'abnahme', name: 'Abnahme mit Handschuh', desc: 'Hildegard läuft den Kellergang ab und schaut in jeden Raum. Christian pendelt zwischen seiner Pyramide im Partykeller und dem Miner in der Werkstatt.',
      enemies: [
        { type: 'hildegard', at: [4, 14], dir: 0, patrol: [[4, 14, 3000], [47, 14, 3000]] },
        { type: 'christian', at: [28, 21], dir: 270, resets: 'p', resetAfter: 45_000, patrol: [[28, 21, 6000, 270], [31, 24, 0], [36, 24, 0], [42, 28, 6000, 0], [36, 24, 0], [31, 24, 0]] },
      ],
    }, {
      id: 'verstaerkung', name: 'Hildegard hat Verstärkung', desc: 'Tante Erna guckt mit: Sie steht im Kellergang, während Hildegard die Räume einzeln abgeht. Christian sitzt am Miner und kommt nur, wenn seine Pyramide zu lange fehlt.',
      enemies: [
        { type: 'hildegard', at: [8, 6], dir: 90, patrol: [[8, 6, 3000], [8, 13, 0], [26, 13, 0], [26, 8, 3000], [26, 13, 0], [43, 13, 0], [43, 6, 3000], [43, 13, 0], [8, 13, 0]] },
        { type: 'tante', at: [18, 14], dir: 180, look: [180, 225] },
        { type: 'christian', at: [47, 28], dir: 0, resets: 'p', resetAfter: 45_000, look: [0, 270] },
      ],
    }],
  }],
};

export default [ps3lager, mms, lueften, derKeller];
