// Ibiza-Welt, Paket „tunnel“: was es unten gibt und was es oben auslöst. Licht je Abschnitt, Schilder, Plan, Lager mit Dingen, die oben fehlen,
// Fassleitung, Poolpumpe, Lenzpumpe, Sicherung, die Leute unten und wer einen dort nicht haben will.
import { wirke, gilt, hat, gib, nimm, REG } from '../kern.js';
import { N, O, TAGE, LAMPE, PLAN, HAKEN, ZANGE, BILD, U, nah, stellenU, ZONEN, ABSCHNITTE, P, jetzt, dabei, lerne, hell, stromlos, lampe, sieht, sichtbar, hier, viktor } from './hilfe.js';
import { AUSGAENGE } from './ausgaenge.js';

const E = id => ({ sammle: { [TAGE]: N(id) } }), heute = (k, key) => k.s.einmal[N(key)] === k.l.tag, micha = k => dabei(k).includes('micha');
const gibtEs = id => REG.ereignisse.has(id), T = { karte: 'tunnel' };
const finster = text => k => (sieht(k) ? (typeof text === 'function' ? text(k) : text) : 'Zu dunkel. Da ist etwas, mehr sagt die Hand nicht.');

// ---------- Licht ----------
const FARBE_VON = id => ZONEN.find(z => z.id === id).farbe;
const schalter = stellenU('schalter').map((s, i) => { const f = FARBE_VON(s.zone); return { id: N(`schalter-${i}`), ...T, at: s.at, name: 'Lichtschalter', zeichen: 'hand', klein: true, ohneMerk: true, rede: [{
  sagt: k => `Lichtschalter, ${ABSCHNITTE[f]}. ${stromlos(k.l) ? 'Kein Strom. Der Schalter klackt ins Leere.' : hell(k.s, k.l, f) ? 'Die Röhren brennen.' : 'Darüber eine Zeituhr: vierzig Minuten.'}`, wahl: [
    { text: 'Licht an', wenn: k => !stromlos(k.l) && !hell(k.s, k.l, f), wirkung: k => { P(k).licht[f] = jetzt(k) + 40; wirke({ ton: 'click', zaehle: N('licht'), sagt: 'Klack. Die Röhren flackern, eine summt, alle bleiben an. Die Zeituhr tickt.' }, k); } },
    { text: 'Licht aus', wenn: k => (P(k).licht[f] || 0) > jetzt(k), wirkung: k => { P(k).licht[f] = 0; wirke({ ton: 'click', sagt: f === 'rot' && hell(k.s, k.l, f) ? 'Klack. Im Hauptgang bleibt es tagsüber trotzdem an.' : 'Klack. Dunkel. Wer euch jetzt sucht, sucht mit den Händen.' }, k); } },
    { text: 'Lassen' }] }] }; });

// ---------- Schilder: Pfeile zu den vier nächsten Ausgängen. Wer liest, kennt sie (und sieht sie danach oben) ----------
const PFEIL = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? '←' : '→') : dy < 0 ? '↑' : '↓');
const schilder = stellenU('schild').map((s, i) => { const l = AUSGAENGE.map(A => ({ A, dx: A.unten.at[0] - s.at[0], dy: A.unten.at[1] - s.at[1] })).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy)).slice(0, 4);
  return { id: N(`schild-${i}`), ...T, at: s.at, name: 'Wegweiser', zeichen: 'frage', klein: true, ohneMerk: true, tun: { wirkung: k => { if (!sieht(k)) return wirke({ sagt: 'Ein Schild. Ohne Licht ist es ein Rechteck.' }, k);
    const neu = lerne(k, ...l.map(x => x.A.id)); wirke({ dauert: 1, sagt: `${l.map(x => `${PFEIL(x.dx, x.dy)} ${x.A.ziel} ${Math.round(Math.hypot(x.dx, x.dy) * 3.6 / 10) * 10} m`).join(' · ')}.${neu ? ' Gemerkt: Oben erkennt ihr die Stellen jetzt wieder.' : ''}` }, k); } } }; });

// ---------- Plan in der Werkstatt ----------
const allesKennen = k => { lerne(k, ...AUSGAENGE.map(A => A.id)); wirke({ kennt: ZONEN.map(z => z.id), gib: { [PLAN]: 1 }, ...E('t-plan'), tagebuch: 'Den Plan des Versorgungstunnels kopiert.' }, k); };
const planText = k => `Der Tunnel unter dem Playa Rüther, Stand 1994. ${AUSGAENGE.map(A => `${A.ziel}: ${A.zu(k, 'unten') ? 'zu' : 'frei'}`).join(', ')}. Farben: ${Object.values(ABSCHNITTE).join(', ')}.`;

// ---------- Beute verstecken (Keller der Strandbar): Was hier liegt, findet oben keiner ----------
const beute = k => Object.keys(k.s.tasche).filter(d => hat(k.s, d) > 0 && REG.dinge.get(d)?.tags?.includes('diebesgut'));
const lager = k => Object.entries(P(k).depot);

export const punkte = [
  ...schalter, ...schilder,
  { id: N('haken-lampe'), ...T, at: nah(21.5, 32.5), name: 'Handlampe am Haken', zeichen: 'hand', wenn: k => !lampe(k), tun: { wirkung: { gib: { [LAMPE]: 1 }, ton: 'click', sagt: 'Eine Handlampe mit Kurbel. Auf dem Griff steht „Haustechnik, zurückhängen“. Später.' } } },
  { id: N('wandplan'), ...U('plan'), name: 'Plan an der Wand', zeichen: 'karte', ohneMerk: true, rede: [{ wenn: { hat: PLAN }, sagt: planText }, { sagt: finster('Ein vergilbter Plan hinter Glas: farbige Linien unter dem ganzen Resort, jeder Ausgang ein Kreis.'), wahl: [
    { text: 'Micha fotografiert ihn', wenn: k => sieht(k) && micha(k), wirkung: k => { allesKennen(k); wirke({ dauert: 1, sagt: 'Klick. „Auflösung reicht“, sagt Micha. Jeder Ausgang ist jetzt euer.' }, k); } },
    { text: 'Abzeichnen', wenn: k => sieht(k) && !micha(k), wirkung: k => { allesKennen(k); wirke({ dauert: 10, sagt: 'Zehn Minuten, ein Bierdeckel, alle dreizehn Ausgänge. Die Schrift wird nach unten kleiner.' }, k); } }, { text: 'Lassen' }] }] },
  { id: N('regal'), ...U('regal'), name: 'Werkzeugregal', zeichen: 'hand', ohneMerk: true, rede: [{ sagt: finster(k => `Schrauben nach Größe, Werkzeug nach Laune. ${hat(k.s, ZANGE) && hat(k.s, HAKEN) ? 'Was ihr brauchen könnt, habt ihr schon.' : 'Ein Bolzenschneider, ein Deckelheber mit T-Griff.'}`), wahl: [
    { text: 'Bolzenschneider einstecken', wenn: k => sieht(k) && !hat(k.s, ZANGE), wirkung: [{ wirkung: { gib: { [ZANGE]: 1 }, sagt: 'Schwer. Das ist ein gutes Zeichen.' } }, { wenn: { nicht: { merk: { 'tunnel-nofre.du': 1 } } }, wirkung: { tat: { was: 'Werkzeug aus der Werkstatt genommen', schwere: 8, r: 6 } } }] },
    { text: 'Deckelheber einstecken', wenn: k => sieht(k) && !hat(k.s, HAKEN), wirkung: [{ wirkung: { gib: { [HAKEN]: 1 }, sagt: 'Damit geht jeder Gullydeckel auf. Auch der am Parkplatz.' } }, { wenn: { nicht: { merk: { 'tunnel-nofre.du': 1 } } }, wirkung: { tat: { was: 'Werkzeug aus der Werkstatt genommen', schwere: 8, r: 6 } } }] },
    { text: 'Lassen' }] }] },
  // Fassleitung: was hier gedreht wird, merkt die Poolbar
  { id: N('ventil'), ...U('ventil'), name: 'Verteiler der Fassleitung', zeichen: 'glas', ohneMerk: true, rede: [{ sagt: finster(k => `Kupferrohre, vier Hähne: Poolbar, Xtra Time, Strand, Reserve. ${heute(k, 'fass-zu') ? 'Der Hahn zur Poolbar ist zu.' : 'Es gluckert nach oben.'}`), wahl: [
    { text: 'Hahn zur Poolbar zudrehen', wenn: k => sieht(k) && !heute(k, 'fass-zu'), wirkung: k => { const c = k.s.pakete.chaos; if (c && typeof c.bier === 'number') c.bier = 0; /* Paket chaos: Das Fass an der Theke ist damit leer, seine Kette (Bier alle, Aufstand) läuft von selbst an */ wirke({ einmal: N('fass-zu'), ...E('t-fass'), tat: { was: 'Die Fassleitung zugedreht', schwere: 8, r: 5 }, loese: { [N('hahn-zu')]: 60 }, ruf: { englaender: -1 }, tagebuch: 'Der Poolbar das Bier abgedreht.', sagt: 'Oben zischt jetzt ein Zapfhahn Luft. Der Barmann wird nachsehen gehen, und seine Luke ist so lange frei.' }, k); } },
    { text: 'Einen Schlauch abziehen und trinken', wenn: k => sieht(k), wirkung: { pegel: 18, laune: 5, dauert: 4, tat: { was: 'Bier aus der Leitung gezapft', schwere: 5, r: 5 }, effekt: { art: 'spritzt', farbe: '#F2C94C', n: 8 }, sagt: 'Kellerkalt und ohne Schaum. Die Hälfte landet auf dem Hemd.' } },
    { text: 'Lassen' }] }] },
  { id: N('kiste-bier'), ...U('geraet', 'fass', 1), name: 'Paletten im Getränkelager', zeichen: 'dose', klein: true, wenn: { einmal: N('bier') }, tun: { wirkung: { einmal: N('bier'), gib: { dosenbier: 2 }, tat: { was: 'Dosenbier aus dem Getränkelager genommen', schwere: 8, r: 5 }, sagt: 'Zwei Dosen aus einer offenen Palette. Es sind noch elftausend da.' } } },
  // Pumpenraum
  { id: N('fenster'), ...U('fenster'), name: 'Fenster ins Becken', zeichen: 'kamera', ohneMerk: true, tun: { wirkung: [{ wirkung: { ...E('r-fenster'), laune: 3 } }, k => wirke({ sagt: !sieht(k) ? 'Blaues Licht fällt aus dem Fenster in den Raum. Mehr braucht es hier nicht.' : gilt({ zeit: ['09:00', '19:00'], wetter: 'schoen' }, k) ? `Der Pool Palace von unten. Vierzig Beine, ein Tauchring, eine einzelne Badelatsche.${dabei(k).includes('hildegard') ? ' Hildegard: „Die mit dem Blümchen ist die aus 2104.“' : ''}` : 'Das Becken von unten, leer und sehr blau. Die Badelatsche liegt noch da.' }, k)] } },
  { id: N('pumpe'), ...U('geraet', 'pumpe', 0), name: 'Umwälzpumpe Pool Palace', zeichen: 'tropfen', ohneMerk: true, rede: [{ sagt: finster(k => `Zwei Pumpen, ein Handrad, ein Schild: „Stufe 3 nur zur Reinigung“. ${stromlos(k.l) ? 'Ohne Strom stehen beide.' : 'Sie brummen.'}`), wahl: [
    { text: 'Auf Stufe 3 drehen', wenn: k => sieht(k) && !stromlos(k.l) && !k.l.ereignisse.includes(N('wellen')), wirkung: { loese: { [N('wellen')]: 20 }, ...E('t-pumpe'), tat: { was: 'Die Poolpumpe verstellt', schwere: 8, r: 5 }, effekt: { art: 'spritzt', ort: 'pool-palace', n: 16, r: 5 }, tagebuch: 'Im Pool Palace Wellengang gemacht.', sagt: 'Durch das Fenster: Die Beine werden nach links getragen. Alle. Oben kreischt es begeistert.' } },
    { text: 'Pumpen abstellen', wenn: k => sieht(k) && !stromlos(k.l) && !k.l.ereignisse.includes(N('pumpe-aus')), wirkung: { loese: { [N('pumpe-aus')]: 90 }, ...E('t-pumpe'), tat: { was: 'Die Poolpumpe abgestellt', schwere: 10, r: 5 }, sagt: 'Stille. Oben wird das Wasser in einer Stunde trüb, und der Poolboy holt alle heraus.' } },
    { text: 'Lassen' }] }] },
  // Heizraum, Hauptgang
  { id: N('zettel'), ...U('zettel'), name: 'Zettel am Kessel', zeichen: 'lupe', klein: true, ohneMerk: true, tun: { wirkung: k => { if (!sieht(k)) return wirke({ sagt: 'Der Kessel ist warm. Etwas klebt daran. Lesen kann man es nicht.' }, k); P(k).code = 1; lerne(k, 'spa'); wirke({ dauert: 1, sagt: 'Mit Klebeband am Kessel: „Spa-Tür: 1-2-3-4. NICHT ÄNDERN. Nofre“. Gemerkt.' }, k); } } },
  { id: N('sicherung'), ...T, at: nah(48.5, 26.5), name: 'Sicherungskasten', zeichen: 'ausruf', klein: true, ohneMerk: true, rede: [{ sagt: finster('Ein grauer Kasten. Ein Hebel ist rot und heißt „Außenanlage gesamt“.'), wahl: [
    { text: 'Den roten Hebel umlegen', wenn: k => sieht(k) && !stromlos(k.l), wirkung: k => wirke({ ...E('t-licht'), tat: { was: 'Die Hauptsicherung gezogen', schwere: 10, r: 6 }, ...(gibtEs('weltlauf-stromausfall') ? { loese: { 'weltlauf-stromausfall': 20 } } : {}), ton: 'knall', tagebuch: 'Unten den Hebel umgelegt. Oben wurde es dunkel.', sagt: 'Klack. Dann nichts mehr: keine Röhre, kein Brummen, kein Band. Über euch ruft jemand nach Kerzen.' }, k) },
    { text: 'Lassen' }] }] },
  { id: N('tresorwand'), ...T, at: nah(44.5, 26.5), name: 'Stahlplatte in der Wand', zeichen: 'safe', klein: true, ohneMerk: true, tun: { wirkung: [{ wirkung: E('r-tresor') }, k => { const c = String(k.s.flags['coup-code'] || ''); wirke({ dauert: 2, sagt: `Die Rückseite des Tresors der Direktion, eine Handbreit Stahl. ${c.length === 3 ? `Jemand hat mit Kreide darauf gerechnet. Die mittlere Zahl ist umkringelt: ${c[1]}.` : 'Dahinter tickt etwas. Oder davor. Durch kommt hier keiner.'}` }, k); }] } },
  // Flut und Lenzpumpe
  { id: N('lenzpumpe'), ...U('lenzpumpe'), name: 'Lenzpumpe', zeichen: 'tropfen', ohneMerk: true, rede: [{ sagt: finster(k => (heute(k, 'gelenzt') ? 'Die Lenzpumpe läuft nach. Der Abschnitt ist für heute trocken, morgen steht er wieder voll.' : 'Dahinter steht der Gang unter Wasser, seit der Kinderpool darüber einen Riss hat. Auf der Pumpe steht: „fördert in den Überlauf Kinderbecken“.')), wahl: [
    { text: 'Leerpumpen (15 Minuten)', wenn: k => sieht(k) && !heute(k, 'gelenzt') && !stromlos(k.l), wirkung: { einmal: N('gelenzt'), dauert: 15, loese: { [N('kinderpool')]: 120 }, ...E('t-lenz'), tat: { was: 'Tunnelwasser in den Kinderpool gepumpt', schwere: 5, r: 4 }, tagebuch: 'Den gefluteten Gang leergepumpt. Das Wasser ist jetzt woanders.', sagt: 'Die Pumpe schlürft, der Gang fällt trocken. Wohin das Wasser ging, steht oben gleich an der Tafel vom Kinderpool.' } },
    { text: 'Lassen' }] }] },
  // Lager mit Dingen, die oben fehlen
  { id: N('weinregal'), ...U('flasche'), name: 'Weinregal von 1987', zeichen: 'glas', ohneMerk: true, rede: [{ sagt: finster(k => (P(k).wein >= 6 ? 'Staub in Flaschenform. Was trinkbar war, habt ihr.' : 'Staub, Spinnweben, Etiketten in Schreibschrift. Seit das Restaurant darüber umgebaut wurde, weiß oben keiner mehr von dem Keller.')), wahl: [
    { text: 'Eine Flasche mitnehmen', wenn: k => sieht(k) && P(k).wein < 6 && gilt({ einmal: N('wein') }, k), wirkung: [{ wirkung: { einmal: N('wein'), gib: { [N('wein')]: 1 }, sagt: 'Jahrgang 1987. Der Korken hält, sagt das Schütteln.' } }, k => { P(k).wein++; }] }, { text: 'Lassen' }] }] },
  { id: N('konserven'), ...U('konserve'), name: 'Notvorrat', zeichen: 'dose', klein: true, wenn: { einmal: N('konserve') }, tun: { wirkung: { einmal: N('konserve'), gib: { [N('konserve')]: 1 }, sagt: 'Dosenbrot, abgefüllt 1962. „Mindestens haltbar“ steht da. Kein Datum dahinter.' } } },
  { id: N('liste'), ...U('funk'), name: 'Belegungsliste', zeichen: 'lupe', klein: true, ohneMerk: true, tun: { wirkung: k => wirke({ dauert: 1, sagt: sieht(k) ? `Belegungsliste des Schutzraums, Sommer 1962. Platz 14: „Rüther, H.“${dabei(k).includes('hildegard') ? ' Hildegard: „Das war ein anderer Urlaub. Und es war nur eine Übung.“' : ' Daneben ein Kaffeefleck in Form von Formentera.'}` : 'Papier an der Wand. Es raschelt, wenn man dagegenatmet.' }, k) } },
  { id: N('fund-hut'), ...U('fund', null, 0), name: 'Fundkiste 1994', zeichen: 'lupe', klein: true, wenn: { nie: N('fund-hut') }, tun: { wirkung: { nie: N('fund-hut'), gib: { [N('hut')]: 1 }, sagt: 'Ein Strohhut mit dem Band einer Reisegruppe, die es nicht mehr gibt. Er passt.' } } },
  { id: N('fund-brille'), ...U('fund', null, 1), name: 'Fundkiste „Pool“', zeichen: 'lupe', klein: true, wenn: { nie: N('fund-brille') }, tun: { wirkung: { nie: N('fund-brille'), gib: { [N('taucherbrille')]: 1 }, sagt: 'Dreißig Schwimmflügel, alle links. Darunter eine Taucherbrille, dicht.' } } },
  { id: N('fund-akte'), ...U('fund', null, 2), name: 'Koffer ohne Anhänger', zeichen: 'lupe', klein: true, wenn: { nie: N('fund-akte') }, tun: { wirkung: { nie: N('fund-akte'), gib: { [N('akte')]: 1 }, sagt: 'Im Koffer liegt ein Ordner: „Reklamationen Zimmer 3102, 1996 bis 2003“. Er ist dick.' } } },
  { id: N('golf'), ...U('golf'), name: 'Golfbälle', zeichen: 'ball', klein: true, wenn: { einmal: N('golf') }, tun: { wirkung: { einmal: N('golf'), gib: { [N('golfball')]: 3 }, ...E('r-golf'), sagt: 'Genau über euch liegt Bahn 7 vom Minigolf. Das Loch dort hat keinen Boden. Hier liegen dreißig Jahre.' } } },
  { id: N('depot'), ...U('schmuggel'), name: 'Lose Diele', zeichen: 'hand', klein: true, jagd: true, ohneMerk: true, rede: [{ sagt: k => `Eine lose Diele im Sandboden, darunter ein Hohlraum. ${lager(k).length ? `Es liegt etwas darin: ${lager(k).map(([d, n]) => `${n} × ${REG.dinge.get(d)?.name || d}`).join(', ')}.` : 'Leer. Trocken. Von der Strandbar führt nachts keiner Buch.'}`, wahl: [
    { text: 'Beute hineinlegen', wenn: k => beute(k).length > 0 && lager(k).length < 12, wirkung: [{ wirkung: E('t-depot') }, k => { const p = P(k); for (const d of beute(k)) { const n = hat(k.s, d); p.depot[d] = Math.min(99, (p.depot[d] || 0) + n); nimm(k.s, d, n); } wirke({ dauert: 2, sagt: 'Diele drauf, Sand drüber. Wer euch jetzt die Taschen umdreht, findet Sand.' }, k); }] },
    { text: 'Alles herausholen', wenn: k => lager(k).length > 0, wirkung: k => { const p = P(k); for (const [d, n] of lager(k)) gib(k.s, d, n); p.depot = {}; wirke({ dauert: 2, sagt: 'Alles noch da. Ein Krebs hat darauf aufgepasst.' }, k); } },
    { text: 'Lassen' }] }] },
  { id: N('presse'), ...U('geraet', 'muellpresse'), name: 'Müllpresse', zeichen: 'ausruf', klein: true, ohneMerk: true, rede: [{ sagt: finster('Die Müllpresse des Hauses. Was da hineinfällt, ist danach ein Würfel.'), wahl: [
    { text: 'Beute hineinwerfen', wenn: k => sieht(k) && beute(k).length > 0 && !stromlos(k.l), wirkung: k => { for (const d of beute(k)) nimm(k.s, d, hat(k.s, d)); wirke({ fahndung: -10, dauert: 2, effekt: { art: 'bebt', ms: 600 }, ton: 'knall', sagt: 'Es knirscht. Beweise gibt es jetzt nur noch als Würfel, und den holt morgen der Laster.' }, k); } },
    { text: 'Lassen' }] }] },
  { id: N('kuehltuer'), ...T, at: nah(10.5, 9.5), name: 'Kühlraum', zeichen: 'tropfen', klein: true, tun: { aktivitaet: N('abkuehlen') } },
  // unten bleiben lohnt sich: Aktivitäten mit Dauer an fünf weiteren Stellen
  ...[['pause', [37.5, 5.5], 'Sofa der Raucherecke', 'stern'], ['weinprobe', [22.5, 93.5], 'Fass mit Hahn', 'glas'], ['trocknen', [52.5, 14.5], 'Warmer Kessel', 'tropfen'], ['feldbett', [74.5, 61.5], 'Feldbett', 'bett'], ['zuschauen', [7.5, 58.5], 'Platz am Fenster', 'stern']]
    .map(([id, at, name, zeichen]) => ({ id: N(`p-${id}`), ...T, at: nah(...at), name, zeichen, klein: true, tun: { aktivitaet: N(id) } })),
  { id: N('meerblick'), ...U('aussicht'), name: 'Am Wasser', zeichen: 'stern', tun: { aktivitaet: N('grotte-sitzen') } },
  { id: N('schieber'), ...U('schieber'), name: 'Schieber der Beregnung', zeichen: 'tropfen', klein: true, wenn: { einmal: N('schieber') }, tun: { wirkung: { einmal: N('schieber'), dauert: 1, tagebuch: 'Dem Tennisplatz das Wasser abgedreht.', sagt: 'Ein Handrad, grün angelaufen. Zu. Heute bleibt der Sandplatz trocken, und wer durch den Schacht steigt, auch.' } } },
  { id: N('tropf'), ...U('tropf'), name: 'Tropfstein', zeichen: 'tropfen', klein: true, ohneMerk: true, tun: { wirkung: { erholung: 2, dauert: 2, sagt: 'Ein Tropfen alle vier Sekunden, seit vor dem Hotel. Das Wasser im Tümpel schmeckt nach Stein.' } } },
];

export const dinge = {
  [LAMPE]: { name: 'Handlampe', text: 'Mit Kurbel, gehört der Haustechnik. Im Tunnel sieht man damit auch ohne Schalter. Wer leuchtet, wird aber auch gesehen.', stapel: 1, bild: BILD('lampe') },
  [PLAN]: { name: 'Tunnelplan', text: 'Alle dreizehn Ausgänge und was sie versperrt.', stapel: 1, bild: BILD('plan'), benutzen: { bleibt: true, sagt: planText } },
  [HAKEN]: { name: 'Deckelheber', text: 'T-Griff mit Haken. Öffnet Gullydeckel und alles, was klemmt.', stapel: 1, bild: BILD('haken') },
  [ZANGE]: { name: 'Bolzenschneider', text: 'Für Ketten. Die am Felsspalt zum Beispiel.', stapel: 1, bild: BILD('zange') },
  [N('wein')]: { name: 'Flasche von 1987', text: 'Aus dem vergessenen Weinkeller. Jörg würde den Jahrgang erklären.', bild: BILD('wein'), benutzen: { wirkung: { pegel: 26, laune: 7 }, sagt: 'Schwer, dunkel, ein bisschen Keller. Sehr viel besser als alles an der Poolbar.' } },
  [N('konserve')]: { name: 'Dosenbrot von 1962', text: 'Notvorrat aus dem Luftschutzraum. Viktor hat keine Bedenken.', bild: BILD('konserve'), benutzen: { wirkung: { satt: 30, laune: -2 }, sagt: k => (viktor(k) ? 'Viktor: „Schmeckt wie neu.“ Niemand fragt nach.' : 'Es ist Brot. Es war Brot. Es macht satt.') } },
  [N('golfball')]: { name: 'Golfball von Bahn 7', text: 'Einer von vielen, die im Loch ohne Boden verschwanden.', bild: BILD('golfball') },
  [N('hut')]: { name: 'Strohhut von 1994', text: 'Aus der Fundkammer. Schützt vor Sonne wie ein neuer.', platz: 'kopf', tags: ['sonnenschutz'], schutz: { sonne: 0.45 }, zeichne: { form: 'strohhut', farbe: '#D9B45A' }, bild: BILD('hut') },
  [N('taucherbrille')]: { name: 'Taucherbrille', text: 'Aus der Fundkammer. Damit kommt man unter dem Gitter am Felsspalt durch.', stapel: 1, tags: ['taucherbrille'], bild: BILD('brille') },
  [N('akte')]: { name: 'Ordner „Reklamationen 3102“', text: 'Sieben Jahre Beschwerden aus eurem Zimmer.', stapel: 1, bild: BILD('akte'), benutzen: { bleibt: true, sagt: 'August 1998: „Das Meer ist zu laut.“ August 1999: „Das Meer war letztes Jahr lauter.“ August 2001: „Im Bad fehlt ein Handtuch-Tier.“ Die Handschrift kommt einem bekannt vor.' } },
  [N('helm')]: { name: 'Helm der Haustechnik', text: 'Gelb, mit Stirnlampe. Wer ihn trägt, gehört für alle zum Haus.', stapel: 1, platz: 'kopf', tags: ['kittel'], zeichne: { form: 'kappe', farbe: '#F2C94C' }, bild: BILD('helm') },
};

export const zustaende = {
  [N('finster')]: { name: 'Im Finstern', art: 'schlecht', wenn: k => k.karte === 'tunnel' && !sieht(k), tempo: 0.7, erklaert: 'In diesem Abschnitt brennt kein Licht, und ihr habt keins dabei. Ihr tastet euch an der Wand entlang. Dafür sieht euch auch keiner.', tipp: 'Lichtschalter des Abschnitts suchen, die Handlampe von der Kellertreppe mitnehmen oder Micha mit seinem Handy.',
    sprueche: { alle: ['War das eben eine Wand oder ein Mensch?', 'Ich zähle Schritte. Ich habe mich verzählt.'], hildegard: ['Ich sehe nichts. Das ist hier unten vermutlich besser so.'], christian: ['Dunkelheit ist die billigste Beleuchtung. Respekt.'], viktor: ['Ich gehe vor. Was weich ist, bin ich.'] } },
  [N('geduldet')]: { name: 'Unten geduldet', art: 'gut', erklaert: 'Nofre weiß Bescheid. Bis das vorbei ist, schaut unten keiner zweimal hin.' },
};

export const aktivitaeten = {
  [N('pause')]: { form: 'dauer', name: 'Pause in der Raucherecke', knopf: 'Hinsetzen', text: 'Ein Sofa, das schon drei Hotels gesehen hat. Wer hier sitzt, gehört dazu. Das sagt das Sofa, nicht die Hausordnung.', ort: O('raucherecke'), haltung: 'sitzt', min: 15, sek: 4, wirkt: { erholung: 40, laune: 12 }, ende: { ruf: { personal: 1 }, sagt: 'Jemand hat euch einen Kaffee hingestellt, ohne zu fragen, wer ihr seid.' } },
  [N('weinprobe')]: { form: 'dauer', name: 'Weinprobe am Fass', knopf: 'Zapfen', text: 'Im mittleren Fass ist noch etwas. Der Hahn klemmt, dann klemmt er nicht mehr.', ort: O('weinkeller'), haltung: 'sitzt', min: 20, sek: 5, wirkt: { pegel: 60, laune: 24 }, ende: { tagebuch: 'Weinprobe im vergessenen Keller. Jahrgang unklar, Wirkung nicht.', sagt: 'Christian würde sagen: abgeschrieben, also gratis.' } },
  [N('trocknen')]: { form: 'dauer', name: 'Am Kessel trocknen', knopf: 'Hinstellen', text: 'Der große Kessel strahlt wie ein Kachelofen. Zehn Minuten, und nichts tropft mehr.', ort: O('heizraum'), haltung: 'steht', min: 10, sek: 4, wirkt: { nass: -540, erholung: 12 }, ende: { sagt: 'Trocken. Es riecht ein bisschen nach Heizöl und Handtuch.' } },
  [N('feldbett')]: { form: 'dauer', name: 'Auf dem Feldbett liegen', knopf: 'Hinlegen', text: 'Wolldecke von 1962, Kissen von 1962, Ruhe von 1962. Hier unten sucht euch eine halbe Stunde lang niemand.', ort: O('luftschutz'), haltung: 'liegt', min: 30, sek: 6, wirkt: { erholung: 50 }, ende: { fahndung: -6, tagebuch: 'Mittagsschlaf im Luftschutzraum.', sagt: 'Die Decke kratzt. Geschlafen habt ihr trotzdem.' } },
  [N('zuschauen')]: { form: 'dauer', name: 'Dem Pool von unten zusehen', knopf: 'Zusehen', text: 'Besser als das Fernsehprogramm im Zimmer: Beine, Blasen, ab und zu eine Arschbombe in Zeitlupe.', ort: O('pumpenraum'), haltung: 'steht', min: 10, sek: 4, wirkt: { laune: 30, erholung: 12 }, ende: { sagt: 'Die Badelatsche am Grund hat sich nicht bewegt. Ihr habt nachgesehen.' } },
  [N('abkuehlen')]: { form: 'dauer', name: 'Im Kühlraum abkühlen', knopf: 'Hineinstellen', text: 'Vier Grad zwischen Joghurt und Melonen. Zehn Minuten reichen für einen Nachmittag in der Sonne.', ort: O('kuehlraum'), haltung: 'steht', min: 10, sek: 4, wirkt: { sonne: -150, erholung: 30 }, ende: { tagebuch: 'Im Kühlraum der Küche abgekühlt.', sagt: 'Die Brille beschlägt, als ihr herauskommt.' } },
  [N('grotte-sitzen')]: { form: 'dauer', name: 'Am Ende des Tunnels sitzen', knopf: 'Hinsetzen', text: 'Der Fels öffnet sich, dahinter schwappt das Meer herein. Hier sucht keiner.', ort: O('grotte'), haltung: 'sitzt', min: 20, sek: 5, wirkt: { erholung: 54, laune: 18 }, ende: { ...E('r-grotte'), fahndung: -4 } },
};

// tage: [] = finden nie von selbst statt, nur über die Wirkung loese
export const ereignisse = [
  { id: N('hahn-zu'), tage: [], name: 'Poolbar ohne Bier', chance: 0, dauer: 60, ort: 'bossa', text: 'Durchsage: „An der Poolbar Bossa kommt gerade kein Bier aus dem Hahn. Wir sind dran. Bitte nicht klopfen.“' },
  { id: N('wellen'), tage: [], name: 'Wellengang im Pool Palace', chance: 0, dauer: 20, ort: 'pool-palace', text: 'Durchsage: „Im Pool Palace ist heute Wellenbad. Das war nicht geplant. Viel Vergnügen.“' },
  { id: N('pumpe-aus'), tage: [], name: 'Pool Palace: Umwälzung steht', chance: 0, dauer: 90, ort: 'pool-palace', leert: 'pool-palace', text: 'Durchsage: „Der Pool Palace ist kurz gesperrt. Das Wasser braucht eine Pause.“' },
  { id: N('kinderpool'), tage: [], name: 'Kinderpool: braunes Wasser', chance: 0, dauer: 120, ort: 'kinderpool-palace', leert: 'kinderpool-palace', text: 'Durchsage: „Der Kinderpool ist kurz gesperrt. Das Wasser hat heute eine Farbe.“' },
];

// ---------- Leben unten ----------
const RUNDE_A = [O('heizraum'), O('hauptgang'), O('pumpenraum'), O('getraenkelager')], RUNDE_L = [O('kuechengang'), O('hauptgang'), O('getraenkelager'), O('strandkeller')];
const AUSWEG = AUSGAENGE.find(A => A.id === 'personal');
export const figuren = [
  { id: N('nofre'), name: 'Nofre', zeigName: true, tags: ['personal', 'tunnel-leute'], look: { hemd: '#3B5B7A', hose: '#2B3440', haar: '#3A2A1E', hut: 'kappe', hand: 'schluessel' },
    tag: [{ von: '05:30', weg: true }, { von: '06:00', ort: O('werkstatt'), platz: 'personal', tut: 'sortiert Schrauben' }, { von: '08:00', runde: RUNDE_A, takt: 35, tut: 'geht seine Runde' }, { von: '12:30', ort: O('raucherecke'), platz: 'personal', tut: 'macht Pause' },
      { von: '13:30', runde: RUNDE_A, takt: 35, tut: 'geht seine Runde' }, { von: '17:30', ort: O('werkstatt'), platz: 'personal', tut: 'schreibt das Störungsbuch' }, { von: '19:00', weg: true }],
    rede: [{ wenn: { merk: { du: 1 } }, sagt: ['Na, Kollegen. Noch alles dran?', 'Wenn einer fragt: Ihr lest Zähler ab.'], wahl: [
        { text: 'Wo kommt man hier überall heraus?', sagt: 'Rot ist der Hauptgang, da hängt an jeder Ecke ein Schild. Am Strand hängt der Schlüssel am Nagel. Und am Parkplatz parkt jeden dritten Tag einer auf dem Deckel.', wirkung: k => { lerne(k, 'strandbar', 'parkplatz', 'kueche'); } },
        { text: 'Was ist mit dem alten Teil?', sagt: 'Hinter dem Kabelgang ist Schluss mit Strom. Schutzraum, Fundkammer, dann Fels. Ganz hinten riecht es nach Meer. Nehmt eine Lampe mit.', wirkung: k => { lerne(k, 'grotte'); } },
        { text: 'Dosenbier?', kostet: { dosenbier: 1 }, pleite: 'Ihr habt keins.', sagt: 'Ihr seid die ersten Gäste, die hier unten etwas mitbringen.', wirkung: { zustand: { [N('geduldet')]: 240 }, ruf: { personal: 1 } } }, { text: 'Weiter' }] },
      { sagt: ['Gäste? Hier unten? Wer hat euch denn aufgeschlossen?', 'Der Pool ist oben. Alles andere auch.'], wahl: [
        { text: 'Dosenbier geben', kostet: { dosenbier: 1 }, pleite: 'Ihr habt keins.', sagt: 'Nofre. Sag du. Und wenn einer fragt: Ihr lest Zähler ab.', wirkung: { merke: { du: 1 }, zustand: { [N('geduldet')]: 240 }, ruf: { personal: 2 }, effekt: { art: 'steigt', was: 'herz' } } },
        { text: 'Wir lesen Zähler ab.', chance: { basis: 0.25, traegt: { kittel: 0.6 }, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Dann lest. Der große hängt im Heizraum.', wirkung: { zustand: { [N('geduldet')]: 90 } } }, schlecht: { sagt: 'In Badehose. Kommt, ich bringe euch hoch.', wirkung: { versetze: AUSWEG.oben, ruf: { personal: -1 }, dauert: 5 } } },
        { text: 'Schon gut, wir gehen.', wirkung: { versetze: AUSWEG.oben, dauert: 5 } }] }] },
  { id: N('waescher'), n: 2, versatz: 25, name: 'Wäschekeller', tags: ['personal', 'tunnel-leute'], look: { hemd: '#EDEDE8', hose: '#9AA6B4', hand: 'wagen' },
    tag: [{ von: '05:30', weg: true }, { von: '06:30', runde: [O('waescheschacht'), O('waeschegang'), O('waeschekeller')], takt: 18, tut: 'schiebt Wäsche zum Band' }, { von: '15:00', weg: true }],
    rede: [{ sagt: ['Aus dem Weg, das ist Kochwäsche.', 'Flügel 3000 wirft wieder alles in den Schacht. Auch Dinge, die keine Wäsche sind.', 'Um drei steht das Band. Dann kurbelt hier keiner mehr.'] }] },
  { id: N('lieferant'), n: 2, versatz: 40, name: 'Getränkefahrer', tags: ['personal', 'tunnel-leute'], look: { hemd: '#C9642F', hose: '#3A3A40', hut: 'kappe', hand: 'wagen' },
    tag: [{ von: '05:30', weg: true }, { von: '06:00', runde: RUNDE_L, takt: 22, tut: 'fährt Getränke aus' }, { von: '10:00', weg: true }, { von: '15:30', runde: RUNDE_L, takt: 22, tut: 'holt Leergut' }, { von: '17:00', weg: true }],
    rede: [{ sagt: ['Vierzig Fässer am Tag. Die Engländer schaffen fünfundvierzig.', 'Zum Strand? Immer den Sand entlang. Wenn es knirscht, bist du richtig.', 'Ich liefere nur. Was ich hier unten sehe, habe ich nicht gesehen. Bis einer fragt.'] }] },
  { id: N('raucher'), n: 3, versatz: 6, name: 'Raucherpause', tags: ['personal'], look: { hemd: '#28282F' },
    tag: [{ von: '05:30', weg: true }, { von: '10:00', ort: O('raucherecke'), platz: 'personal', tut: 'raucht' }, { von: '10:30', weg: true }, { von: '13:00', ort: O('raucherecke'), platz: 'personal', tut: 'raucht' }, { von: '13:40', weg: true },
      { von: '16:00', ort: O('raucherecke'), platz: 'personal', tut: 'raucht' }, { von: '16:25', weg: true }, { von: '21:00', ort: O('raucherecke'), platz: 'personal', tut: 'raucht' }, { von: '21:25', weg: true }],
    rede: [{ sagt: ['Der Rauch zieht durch den Gully ab. Oben denken sie, das Auto brennt.', 'Wir haben euch nicht gesehen. Ihr uns auch nicht. Das ist die Raucherecke.', 'Nofre macht um halb eins Pause. Danach ist bis zwei keiner im Hauptgang.'] }] },
];
export const wachen = [{ id: N('aufsicht'), tags: ['tunnel-leute'], orte: ['tunnel'], ausser: { eins: [{ traegt: { tag: 'kittel' } }, { zustand: N('geduldet') }, { zustand: 'entdecken-geduldet' }] }, wenn: sichtbar, r: 5, frist: 1.6, pause: 30, ruft: 'He! Hier unten ist kein Gästebereich.',
  folge: { wirkung: { ruf: { personal: -1 } }, rede: [{ sagt: 'Wie seid ihr hier heruntergekommen? Nein, sagt es nicht. Dann muss ich es nicht melden.', wahl: [
    { text: 'Wir suchen die Sauna.', chance: { basis: 0.3, ruf: { personal: 0.04 }, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Die Sauna. Im Keller. Na gut: geradeaus, und nichts anfassen.', wirkung: { zustand: { [N('geduldet')]: 60 } } }, schlecht: { sagt: 'Ich bringe euch hoch. Und die Tür schließe ich ab.', wirkung: { versetze: AUSWEG.oben, tat: { was: 'Im Versorgungstunnel erwischt', schwere: 5, zeuge: true }, dauert: 5 } } },
    { text: 'Rennen!', wirkung: { jagd: { n: 1, ruft: 'Stehen bleiben! Da hinten ist es dunkel!', grund: 'Im Versorgungstunnel erwischt', sek: 10 } } },
    { text: 'Schon gut, wir gehen.', wirkung: { versetze: AUSWEG.oben, dauert: 5 } }] }] } }];

export const sammlungen = { [TAGE]: { name: 'Unter Tage', text: 'Der Versorgungstunnel unter dem Resort: jeder Ausgang, jeder Raum, jeder Hebel.', wenn: { flag: N('drin') },
  eintraege: [
    ...AUSGAENGE.map(A => ({ id: N(`e-${A.id}`), name: `Ausgang: ${A.ziel}`, text: `${A.name}. Oben: ${A.obenName}.`, hinweis: 'Einen Ausgang benutzen, in eine der beiden Richtungen.', bild: BILD('ausgang') })),
    { id: N('t-podest'), name: 'Großer Auftritt', text: 'Mit dem Hubpodest auf die Bühne gefahren.', hinweis: 'Unter der Bühne steht ein Podest mit gelbem Rand.', bild: BILD('hebel') },
    { id: N('t-fass'), name: 'Hahn zu', text: 'Der Poolbar das Bier abgedreht.', hinweis: 'Im Getränkelager hängen vier Hähne.', bild: BILD('hebel') },
    { id: N('t-pumpe'), name: 'Wellenmacher', text: 'An der Umwälzpumpe gedreht.', hinweis: 'Im Pumpenraum, unter dem Fenster.', bild: BILD('hebel') },
    { id: N('t-lenz'), name: 'Trockengelegt', text: 'Den gefluteten Gang leergepumpt.', hinweis: 'Neben dem Wasser steht eine grüne Pumpe.', bild: BILD('hebel') },
    { id: N('t-licht'), name: 'Licht aus', text: 'Von unten den Strom genommen.', hinweis: 'Der rote Hebel im Hauptgang.', bild: BILD('hebel') },
    { id: N('t-plan'), name: 'Kartograf', text: 'Den Plan aus der Werkstatt kopiert.', hinweis: 'Hängt hinter Glas in der Werkstatt.', bild: BILD('plan') },
    { id: N('t-depot'), name: 'Unter der Diele', text: 'Beute im Keller der Strandbar versteckt.', hinweis: 'Im Sandboden unter der Strandbar ist eine Diele lose.', geheim: true, bild: BILD('raum') },
    { id: N('r-fenster'), name: 'Pool von unten', text: 'Durch das Fenster im Pumpenraum geschaut.', hinweis: 'Unter dem Pool Palace.', bild: BILD('raum') },
    { id: N('r-luftschutz'), name: 'Platz 14', text: 'Der alte Luftschutzraum, Feldbetten für sechzig.', hinweis: 'Im alten Teil, hinter einer Tür mit Handrad.', bild: BILD('raum') },
    { id: N('r-wein'), name: 'Jahrgang 1987', text: 'Der vergessene Weinkeller.', hinweis: 'Hinter dem gefluteten Stück geht eine Treppe ab.', bild: BILD('wein') },
    { id: N('r-fund'), name: 'Dreißig Jahre Fundsachen', text: 'Die Fundkammer unter der anderen Rezeption.', hinweis: 'Im alten Teil, Richtung Osten.', bild: BILD('raum') },
    { id: N('r-golf'), name: 'Bahn 7', text: 'Wo die Minigolfbälle bleiben.', hinweis: 'Im Fels, genau unter dem Minigolf.', bild: BILD('golfball') },
    { id: N('r-grotte'), name: 'Ende im Fels', text: 'Am Ende des Tunnels am Meer gesessen.', hinweis: 'Ganz im Osten hört der Gang auf.', bild: BILD('raum') },
    { id: N('r-flut'), name: 'Land unter', text: 'Durch den gefluteten Abschnitt gekommen.', hinweis: 'Unter dem Kinderpool steht Wasser.', bild: BILD('raum') },
    { id: N('r-tresor'), name: 'Die andere Seite', text: 'Hinter dem Tresor der Direktion gestanden.', hinweis: 'Im Hauptgang ist ein Stück Wand aus Stahl.', geheim: true, bild: BILD('raum') }],
  belohnung: [{ ab: 5, text: 'Fünf Einträge', wirkung: { sats: 500 } }, { ab: 13, text: 'Dreizehn Einträge: Nofre legt euch einen Helm hin', wirkung: { sats: 1500, gib: { [N('helm')]: 1 } } }, { alle: true, text: 'Alles gesehen', wirkung: { sats: 4000 } }] } };

const NASS = { eins: [{ nicht: { einmal: N('gelenzt') } }, { traegt: { tag: 'badesachen' } }, { team: 'viktor' }] };
export const orte = {
  tunnel: { licht: 0, klang: [{ rauschen: { laut: 0.22, tief: 260 }, musik: { bpm: 34, noten: [0, 0, 91, 0, 0, 0, 0, 84, 0, 0, 0, 0], form: 'sine', laut: 0.12 } }] },
  [O('heizraum')]: { klang: [{ rauschen: { laut: 0.6, tief: 320 } }] }, [O('pumpenraum')]: { klang: [{ rauschen: { laut: 0.5, tief: 500, welle: 0.6 } }] },
  [O('waeschegang')]: { klang: [{ wenn: { zeit: ['07:00', '15:00'] }, rauschen: { laut: 0.3, tief: 900 }, musik: { bpm: 180, noten: [36, 0, 36, 43], form: 'square', laut: 0.1 } }] },
  [O('grotte')]: { klang: [{ rauschen: { laut: 0.5, tief: 700, welle: 0.2 } }] }, [O('felsgang')]: { klang: [{ musik: { bpm: 30, noten: [96, 0, 0, 0, 89, 0, 0, 0, 0], form: 'sine', laut: 0.2 } }] },
  [O('buehne')]: { klang: [{ wenn: { ereignis: 'strand-show' }, musik: { bpm: 120, noten: [36, 0, 36, 0], form: 'sine', laut: 0.35 }, rauschen: { laut: 0.25, tief: 200 } }] },
  [O('flut')]: { dicht: true, zugang: [{ wenn: NASS, sonst: 'Das Wasser steht bis zum Bauch und riecht nach Chlor und Jahren. Die grüne Pumpe daneben würde helfen. Oder Badesachen.' }] },
};

export const sprueche = [
  { wenn: { raum: 'tunnel' }, wer: 'hildegard', sagt: 'Hier müsste mal einer durchwischen. Von vorn bis hinten.' }, { wenn: { raum: 'tunnel' }, wer: 'christian', sagt: 'Die Quadratmeter hier unten vermietet keiner. Sträflich.' },
  { wenn: { raum: 'tunnel' }, wer: 'micha', sagt: 'Kein Netz. Entweder Bunker oder Urlaub.' }, { wenn: { raum: 'tunnel' }, wer: 'viktor', sagt: 'Kühl, dunkel, keiner redet. Ich bleibe.' },
  { wenn: { ort: O('weinkeller') }, wer: 'christian', sagt: 'Abgeschrieben seit 1987. Steuerlich ist das Leergut.' }, { wenn: { ort: O('fundkammer') }, wer: 'hildegard', sagt: 'Das ist doch mein Schirm. Nein. Doch. Nein.' },
  { wenn: { ort: O('getraenkelager') }, wer: 'viktor', sagt: 'Ich habe eine Frage zur Tragkraft von Paletten.' }, { wenn: { ort: O('pumpenraum') }, wer: 'micha', sagt: 'Das Fenster hat mehr Zuschauer als der Fernseher im Zimmer.' },
];

// „Man hört“: führt zum ersten Einstieg, danach zum Plan
export function gehoert(k) {
  if (k.karte === 'tunnel') return [];
  if (!k.s.flags[N('drin')]) return [{ id: N('einstieg'), jetzt: !AUSWEG.zu(k, 'oben'), text: 'Im Personalgang steht „Keller · Technik“ an einer Tür. Darunter soll es unter dem ganzen Hotel weitergehen. Ein Schlüssel vom Haus passt, ein Kittel hilft.', ort: 'personal.gang' }];
  if (!hat(k.s, PLAN)) return [{ id: N('plan'), jetzt: false, text: 'In der Werkstatt unten hängt ein Plan mit allen Ausgängen des Tunnels.', ort: O('werkstatt') }];
  return [];
}
const RAEUME = { [O('luftschutz')]: 'r-luftschutz', [O('weinkeller')]: 'r-wein', [O('fundkammer')]: 'r-fund' };
export const on = {
  ort(k, ort) {
    if (typeof ort !== 'string' || !ort.startsWith('tunnel')) return;
    if (!k.s.flags[N('drin')]) wirke({ flag: { [N('drin')]: true }, tagebuch: 'Unter dem Hotel ist noch ein Hotel. Nur ohne Gäste.' }, k);
    if (RAEUME[ort]) wirke(E(RAEUME[ort]), k);
    if (ort === O('flut') && !heute(k, 'gelenzt')) wirke({ nass: 80, ...E('r-flut'), sagt: viktor(k) ? 'Viktor geht voraus. Das Wasser macht ihm Platz.' : 'Ihr watet. Etwas streift ein Bein. Es war hoffentlich ein Schwimmflügel.' }, k);
    else if (ort === O('flut')) wirke(E('r-flut'), k);
  },
  minute(k) { const Z = hier(k); if (Z && !sieht(k) && k.rng() < 0.04) wirke({ laune: -1, sagt: ['Ein Schienbein findet ein Rohr.', 'Jemand tritt in etwas Nasses. Es war keiner von euch. Sagt jeder.', 'Die Wand hört auf. Dann fängt sie wieder an.'][Math.floor(k.rng() * 3)] }, k); },
};
// für die Prüfung des Rahmens: Was Funktionen vergeben, steht hier noch einmal als Daten
export const daten = { gib: { [PLAN]: 1 }, sammle: { [TAGE]: ['t-plan', 't-fass', 't-licht', 'r-luftschutz', 'r-wein', 'r-fund', 'r-flut', 'r-tresor', 't-depot'].map(N) } };
