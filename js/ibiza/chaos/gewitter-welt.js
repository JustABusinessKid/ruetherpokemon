// Ibiza-Welt, Paket „chaos“: was das Gewitter mit der Welt macht. Ansagen je Akt, Räumung von Pool und Strand, Warnung und Einschlag neben der Gruppe, kurzer Stromausfall, Sprüche,
// Dinge zu tun (zusehen, Sekunden zählen, auf dem Lobbyboden sitzen, Kerzen, Hagelkörner, Pfützen). Wann was geschieht, rechnet gewitter.js, gemalt wird es in ../bild/gewitter.js. Ohne DOM.
import { wirke, hhmm, hat, rnd, hashStr, weltDef } from '../kern.js';
import { schattenVon } from '../strand/haut.js';
import { PALMEN, KRONEN } from '../bild/kronen.gen.js';
import { GEWITTER, PLAN, gewitterVon, blitze, spuren, koerner, nass, naechstes, zaehle, alleZiele } from './gewitter.js';
import { an, sag, starte, uhr, GAESTE } from './stand.js';

const H = hashStr('gewitterwelt'), STROM = 'weltlauf-stromausfall', KORN = 'chaos-hagelkorn', KERZE = 'chaos-kerze';
const A = a => `chaos-g-${a}`, AUFZUG = { wetter: 'aufzug' }, DA = { wetter: 'gewitter' }, NASS = { wetter: ['gewitter', 'regen'] }, NACH = { ereignis: A('danach') };
export const GERAEUMT = { eins: [{ ereignis: A('raeumung') }, DA] };
const HALLE = GAESTE.filter(t => t !== 'rentner'); // die Rentner schlafen um die Zeit, bei jedem Wetter
const LEER = { alle: [GERAEUMT, { nicht: AUFZUG }] }; // Der Aufzug ist vorbei: Jetzt ist auch das Personal unter Dach
const PFIFF = [{ f: 2500, f2: 2900, type: 'square', t: 0.16, g: 0.09 }, { f: 2900, f2: 2500, type: 'square', t: 0.5, g: 0.11 }], PIEP = [{ f: 3850, type: 'sine', t: 3.4, g: 0.06 }];

// ---------- Das Ereignis (sturm.js hängt es ein) ----------
export const EREIGNIS = { id: GEWITTER, name: 'Gewitter', sturm: true, ort: 'bossa', tage: ['do', 'so'], um: '12:45', dauer: PLAN.ende, text: 'Die Luft steht. Kein Blatt bewegt sich. Über dem Meer ist es schwarz.', tagebuch: 'Gewitter. Eins von der Sorte, bei der alle aufhören zu reden.',
  sperrt: { grund: 'Gewitter', orte: ['pool-palace', 'pool-ovalada', 'volleyball', 'multisport', 'minigolf', 'strand-palace', 'strand-mitte', 'the-stage'] },
  darin: [...[['aufzug', 'Es zieht auf', PLAN.aufzug, PLAN.front], ['raeumung', 'Pool und Strand geräumt', 8, PLAN.danach], ['front', 'Die Front', PLAN.front, PLAN.hoch], ['hoch', 'Das Gewitter ist da', PLAN.hoch, PLAN.abzug], ['abzug', 'Es zieht ab', PLAN.abzug, PLAN.danach], ['danach', 'Danach', PLAN.danach, PLAN.ende]].map(([id, name, ab, bis]) => ({ id: A(id), name, ab, dauer: bis - ab }))] };
export const ANSAGEN = [{ phase: 'fruehstueck', wenn: { tag: ['do', 'so'] }, text: 'Sturmwarnung für heute: gegen 13 Uhr Gewitter, vom Meer her. Pool und Strand werden vorher geräumt. Räumen Sie sich bitte mit.' },
  { phase: 'pool', wenn: { tag: ['do', 'so'] }, text: 'Durchsage: „Das Gewitter kommt pünktlich. Als Einziger hier.“' }];

// ---------- Ansagen je Akt ----------
const SAGT = {
  aufzug: { text: 'Über dem Meer leuchtet es. Man hört nichts. Das ist das Unheimliche.' },
  front: { text: 'Da kommt eine Wand über den Strand. Sie ist aus Wasser.' },
  hoch: { text: 'Der Himmel macht das Licht an und aus.' },
  hagel: { text: 'Hagel! Groß wie Pralinen. Weniger beliebt.' },
  abzug: { text: 'Der Donner braucht jetzt länger. Er hat noch andere Termine.' },
  danach: { text: 'Es tropft, es dampft, die Luft ist wie gewaschen. In den Pfützen liegt der Himmel.', laune: 6, erholung: 4 },
};
const RAUS = { wasser: 'Der Rettungsschwimmer pfeift aus der Tür. Er meint euch: „RAUS AUS DEM WASSER! JETZT!“', strand: '„Weg vom offenen Strand! Ihr seid hier das Höchste!“ Es ist kein Kompliment.', palme: '„Nicht unter die Palme! Die Palme ist ein Mast mit Haaren!“', dach: '„RUNTER VOM DACH!“ Von unten winken sechs Leute. Keiner winkt freundlich.' };
const TREFFER = { wasser: 'Es kracht ins Wasser, gleich nebenan.', strand: 'Es schlägt neben euch in den Sand. Der Sand ist jetzt Glas.', palme: 'Der Blitz nimmt die Palme. Ihr standet daneben, nicht darunter. Knapp.', dach: 'Der Blitzableiter tut, was er soll. Ihr steht nur zu nah an seiner Arbeit.' };

// ---------- In Gefahr? ----------
const feld = (k, x, y) => k.env?.karten?.out?.layouts?.[0]?.map?.[Math.floor(y)]?.[Math.floor(x)];
export function gefahrBei(k, karte, x, y) { // → 'wasser' | 'strand' | 'palme' | 'dach' | ''
  if (karte === 'dach-lobby' || karte === 'dach') return 'dach';
  if (karte !== 'out') return '';
  if (feld(k, x, y) === 'W') return 'wasser';
  const px = x * 32, py = y * 32;
  if (PALMEN.some(([a, b, R]) => Math.hypot(a - px, b + 12 - py) < R * 1.05) || KRONEN.some(([a, b, R]) => Math.hypot(a - px, b + 8 - py) < R)) return 'palme';
  return y > 170 && !schattenVon(k.l, x, y) ? 'strand' : '';
}
const gefahr = k => { for (const [x, y] of k.stehen?.() || []) { const art = gefahrBei(k, k.karte, x, y); if (art) return { art, x, y }; } return null; };

// ---------- Je Urlaubsminute ----------
// NEBEN.jetzt = { key, n, karte, at, hoch, art, was }: Der Blitz n des Plans trifft für diese Gruppe neben ihr (der andere Spieler sieht ihn am Himmel). Gezündet wird im Bild (getroffen)
export const NEBEN = { jetzt: null };
const merk = new WeakMap(), merkVon = s => merk.get(s) || merk.set(s, { key: '', warn: 0, art: '', getroffen: false, strom: -1 }).get(s); // örtlich je Stand, nicht gespeichert: Nach dem Laden wird noch einmal gewarnt
const einmalig = (k, id) => { const key = `chaos-g-sag-${id}`; if (k.s.einmal[key] === k.l.tag) return false; k.s.einmal[key] = k.l.tag; return true; };
export function minute(k) {
  const G = gewitterVon(k.l), fern = k.karte?.startsWith('stadt'), mitte = merkVon(k.s);
  if (!G) { if (mitte.key) { mitte.key = ''; NEBEN.jetzt = null; } schmelze(k); return; }
  if (mitte.key !== G.key) { Object.assign(mitte, { key: G.key, warn: 0, art: '', getroffen: false, strom: G.t }); NEBEN.jetzt = null; }
  const id = G.hagel && G.t > G.hagel[0] && G.t < G.hagel[1] ? 'hagel' : G.akt, S = (G.akt !== 'aufzug' || G.q > 0.3) && SAGT[id];
  if (S && einmalig(k, id)) { const { text, ...w } = S; sag(k, text); wirke(w, k); }
  if (!fern && G.akt === 'aufzug' && G.q > 0.4 && einmalig(k, 'pfiff')) { sag(k, 'Zwei Pfiffe vom Turm. „ALLE RAUS AUS DEM WASSER!“ Pool und Strand werden geräumt.'); wirke({ ton: PFIFF }, k); }
  // Der Blitzableiter fängt alles. Manchmal auch die Sicherung
  if (!fern) for (const b of blitze(G)) if (b.strom && b.t <= G.t && b.t > mitte.strom && !an(k, STROM)) starte(k, STROM, 12);
  mitte.strom = G.t;
  const D = ['front', 'hoch'].includes(G.akt) ? gefahr(k) : null;
  if (!D) { mitte.warn = 0; if (NEBEN.jetzt && !NEBEN.jetzt.sicher) NEBEN.jetzt = null; return; } // in Sicherheit: Er schlägt am Himmel ein
  if (!mitte.warn || mitte.art !== D.art) { mitte.warn = k.l.ms; mitte.art = D.art; sag(k, RAUS[D.art]); wirke({ ton: PFIFF }, k); return; }
  if (mitte.getroffen || NEBEN.jetzt || G.akt !== 'hoch' || k.l.ms - mitte.warn < 9000) return;
  const hier = k.karte === 'out' ? [D.x, D.y] : [76, 55], b = blitze(G).find(q => q.t > G.t + 1600 && q.t < G.von.abzug && !q.strom && (q.art === 'himmel' || q.ziel && Math.hypot(q.ziel.at[0] - hier[0], q.ziel.at[1] - hier[1]) > 40)); if (!b) return; // einer, der sonst am Himmel zuckte oder weit weg einschlug
  const w = rnd(b.n, H, 1) * 6.283, d = 2.2; mitte.getroffen = true;
  NEBEN.jetzt = { key: G.key, n: b.n, karte: k.karte, at: [D.x + Math.cos(w) * d, D.y + Math.sin(w) * d * 0.7], hoch: D.art === 'palme' ? 1 : 0, art: D.art === 'wasser' ? 'meer' : 'platz', was: D.art };
  sag(k, 'Es knistert. Eure Haare stehen auf, bevor ihr es tut. LAUFT!');
}
const FOLGE = { zustand: { 'chaos-geblitzt': 40 }, laune: -4, erholung: -10, ton: PIEP, zaehle: 'chaos-geblitzt', merkeBei: { 'strand-retter': { geblitzt: '+1' } }, tagebuch: 'Neben einem Blitz gestanden. Man hatte uns gewarnt. Zweimal.' };
export function getroffen(k, N) { // gleich nach dem Einschlag: Wer noch da steht, hat etwas zu erzählen. Schlimmeres passiert nie
  const da = (k.stehen?.() || []).filter(([x, y]) => Math.hypot(x - N.at[0], y - N.at[1]) < 6);
  if (!da.length) { sag(k, 'Genau da habt ihr eben noch gestanden. Christian will wissen, ob man das verkaufen kann.'); wirke({ laune: 4, zaehle: 'chaos-knapp', tagebuch: 'Einen Blitz um zehn Schritte verpasst. Den Platz angesehen. Er raucht.' }, k); return; }
  if (k.s.in) wirke({ steig: false }, k);
  if (N.was === 'wasser') wirke({ versetze: { karte: 'out', at: ufer(k, ...da[0]) } }, k);
  sag(k, `${TREFFER[N.was]} Haare stehen, Ohren pfeifen, die Uhr geht 47 Minuten vor. Sonst ist alles dran.`);
  wirke(FOLGE, k);
}
function ufer(k, x, y) { const frei = c => !!c && '.,:_='.includes(c); for (let r = 1; r < 40; r++) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, X = Math.floor(x + Math.cos(a) * r), Y = Math.floor(y + Math.sin(a) * r); if (frei(feld(k, X, Y)) && frei(feld(k, X, Y - 1))) return [X, Y - 1]; } return [128, 186]; }
function schmelze(k) { // Hagelkörner sind Wasser mit Ehrgeiz, Kerzen haben ein Ende
  if (hat(k.s, KORN)) { wirke({ nimm: { [KORN]: hat(k.s, KORN) } }, k); sag(k, 'Das Hagelkorn ist jetzt Wasser. Die Tasche auch.'); }
  if (hat(k.s, KERZE) && !an(k, STROM)) { wirke({ nimm: { [KERZE]: hat(k.s, KERZE) } }, k); sag(k, 'Die Kerze ist heruntergebrannt. Der Rest gehört in die Rezeption, sagt die Rezeption.'); }
}

// ---------- Was die eigenen Rüther dazu sagen ----------
// nah, mittel: draußen, nach dem Donner · innen: unter einem Dach · dunkel: nur, wenn drinnen gerade der Strom weg ist. Jeder Satz fällt höchstens einmal je Gewitter
const RUFE = {
  viktor: { nah: ['Nicht mal gezuckt. Kieser.', 'Das war ich nicht.', 'Der Blitz hat mehr Angst als ich.'], mittel: ['Eins Komma einundzwanzig Gigawatt. Ich drücke mehr.', 'Regen zählt nicht als Dusche.', 'Ich werde nass. Freiwillig ist das nicht.'],
    innen: ['Ein Dach. Die beste Erfindung nach der Beinpresse.', 'Wände, Decke, kein Tropfen. Hier bleibe ich.', 'Der Donner macht viel Lärm für so wenig Gewicht.', 'Alle rennen rein. Ich war schon da.', 'Von mir aus bis Freitag.'], dunkel: ['Dunkel. Trainieren geht trotzdem.', 'Ohne Licht sieht keiner, dass ich sitze.'] },
  christian: { nah: ['Runter wie nix! Und gleich wieder hoch.', 'KAUFEN! Äh. DECKUNG!'], mittel: ['Der Blitz ist volatil. Bitcoin ist ruhiger.', 'So sieht der Kurs aus. Nur von unten nach oben.', 'Strom für lau! Und keiner schürft.'],
    innen: ['Ein Einschlag. Und der Kurs? Unbeeindruckt.', 'Wer jetzt rausgeht, kauft am Hoch.', 'Plus 70 Prozent Regen. Heute noch.', 'Zählt einer mit? Ich hab bei 21 aufgehört.', 'Das Hotel ist short auf Sonne.'], dunkel: ['Ohne Strom kein Kurs. Ich halte.', 'Kein Licht, kein WLAN, kein Kurs. Tiefer geht es nicht.'] },
  hildegard: { nah: ['MEINE WÄSCHE!', 'Heilige Mutter! Wer hat das bestellt?'], mittel: ['Die Handtücher hängen noch draußen. Alle.', 'Fenster zu! Stecker raus! Kekse her!', 'Bei Gewitter wird nicht telefoniert.'],
    innen: ['Weg vom Fenster. Und setz dich gerade.', 'Hat jeder was gegessen? Bei Gewitter isst man.', 'Früher saßen wir bei so was im Keller. Mit Kartoffeln.', 'Wer hat die Balkontür aufgelassen? Ich frage nur einmal.', 'Schuhe aus. Der Boden war sauber.'], dunkel: ['Ich hab Kerzen. Ich hab immer Kerzen.', 'Im Dunkeln wird nicht geschmatzt. Ich höre das.'] },
  micha: { nah: ['DER ROUTER!', 'Das war mein letzter Balken.'], mittel: ['Stecker ziehen! Zu spät. Es war ein anderer Stecker.', 'So viel Leistung. Und trotzdem kein WLAN.', 'Die PS3 ist aus. Sie war immer aus. Zum Glück.'],
    innen: ['Der Router blinkt rot. Ich auch.', 'Bei jedem Blitz kurz ein Balken. Ich schwöre.', 'Das Hotel-WLAN heißt jetzt „Bitte warten“.', 'Hundert Leute, ein Router, ein Gewitter. Vergiss es.', 'Grafik eins a. Der Ton kommt zu spät.'], dunkel: ['Akku bei neun Prozent. Jetzt wird es ernst.', 'Kein Strom. Willkommen in meiner Welt.'] },
  ramona: { nah: ['Meine Frisur! Sie STEHT!', 'Der hat geblitzt. Hoffentlich von links.'], mittel: ['Zwei Stunden Föhnen. Zwei Sekunden Regen.', 'Gratis Lichtshow. Und keiner klatscht.', 'Hagel ist Peeling. Unfreiwillig.'],
    innen: ['Hier drin ist es wie in der Disco. 1998.', 'Bei dem Licht sieht jeder zehn Jahre älter aus. Außer mir.', 'Der Shop hat ein Dach. Nur so als Idee.', 'Noch ein Blitz, dann ist das Selfie perfekt.', 'Drinnen ist das neue Draußen. Steht bestimmt irgendwo.'], dunkel: ['Dunkel steht mir.', 'Lippenstift im Dunkeln. Kann ich.'] },
};
let gesagt = { key: '', l: new Set() }; // örtlich, nicht gespeichert
export function kommentar(k, art, innen) { // → { wer, text } | null, wenn alles gesagt ist: Dann hört man eben zu
  const key = gewitterVon(k.l)?.key || '', RUFT = weltDef().gewitter?.rufe || RUFE, da = p => (innen ? [...(k.l && an(k, STROM) ? RUFT[p].dunkel : []), ...RUFT[p].innen] : RUFT[p][art] || RUFT[p].mittel).filter(t => !gesagt.l.has(t));
  if (gesagt.key !== key || !key) gesagt = { key, l: new Set() };
  const l = (k.alle || k.team || []).filter(p => RUFT[p] && da(p).length); if (!l.length) return null;
  const wer = l[Math.floor(k.rng() * l.length)], T = da(wer), text = T[Math.floor(k.rng() * T.length)]; gesagt.l.add(text); return { wer, text };
}
const sprueche = [
  { wenn: AUFZUG, wer: 'viktor', sagt: 'Da kommt Wasser. Ich spüre das.' }, { wenn: AUFZUG, wer: 'christian', sagt: 'Rote Kerze am Horizont. Ganz lange Kerze.' }, { wenn: AUFZUG, wer: 'hildegard', sagt: 'Mein Knie sagt Gewitter. Mein Knie hatte immer recht.' }, { wenn: AUFZUG, wer: 'micha', sagt: 'Noch zwei Balken. Schnell laden, was geht.' }, { wenn: AUFZUG, wer: 'ramona', sagt: 'Die Luft ist wie im Friseursalon. Unter der Haube.' },
  { wenn: NACH, wer: 'viktor', sagt: 'Alles nass. Ich warte drinnen, bis das geklärt ist.' }, { wenn: NACH, wer: 'christian', sagt: 'Boden gefunden. Ab jetzt nur noch aufwärts.' }, { wenn: NACH, wer: 'hildegard', sagt: 'Riech mal. So riecht Wäsche von früher.' }, { wenn: NACH, wer: 'micha', sagt: 'Ein Balken! Nein. Eine Mücke.' }, { wenn: NACH, wer: 'ramona', sagt: 'Regenbogen. Gratis. Hält länger als mein Lidschatten.' },
];
// Die Familie, die hier wohnt, und wer sonst noch redet
const nah = (figur, l) => ({ figur, nah: l.map(([wenn, sagt]) => ({ wenn, r: 5, sagt, einmal: 'tag' })) });
const leute = [
  nah('familie-hildegard', [[AUFZUG, 'Kind, hol die Wäsche rein! Meine zuerst!'], [DA, 'Meine Wäsche hängt draußen. Die ist jetzt vorgewaschen.'], [NACH, 'Alles noch mal waschen. Der Himmel war schmutzig.']]),
  nah('familie-christian', [[AUFZUG, 'Siehst du die Wolke? Kopf, Schulter. Schlechtes Zeichen.'], [DA, 'Bei jedem Blitz schaue ich auf den Kurs. Er zuckt nicht.'], [NACH, 'Der Kurs ist oben geblieben. Das Dach auch. Fast.']]),
  nah('familie-micha', [[AUFZUG, 'Der Router ist in Alufolie. Jetzt ist er sicher. Und still.'], [DA, 'Der Router! Er hat geleuchtet! Er leuchtet sonst nie!'], [NACH, 'Er geht wieder. Schlechter als vorher. Also normal.']]),
  nah('familie-ramona', [[AUFZUG, 'Hat wer eine Haube? Eine Tüte? Irgendwas?'], [DA, 'Die Frisur war teuer. WAR.'], [NACH, 'Jetzt ist es Beach-Look. Kostet woanders extra.']]),
  nah('familie-viktor', [[AUFZUG, 'Von oben kommt gleich Wasser. Ich war nie hier.'], [DA, 'Zwanzig Minuten unter diesem Vordach. Rekordpuls: 48.'], [NACH, 'Es tropft noch. Ich warte.']]),
  nah('familie-joerg', [[DA, 'Mit Blitzableiter kostet die Suite normalerweise doppelt.']]),
  nah('familie-moshe', [[DA, 'Meerblick, Lichtshow, Raumklang. Steht so im Prospekt!'], [NACH, 'Frisch gewaschen! Erstbezug nach Unwetter!']]),
  nah('familie-stefan', [[DA, 'Der Donner atmet falsch. Zu kurz in der Exzentrik.']]),
  { figur: 'strand-retter', tag: [{ ort: 'strand-mitte', at: [[126, 188]], wenn: { ereignis: A('aufzug') }, als: { bewegt: 'winkt' }, tut: 'pfeift alle aus dem Wasser' }, { ort: 'beachouse.bar', wenn: LEER, tut: 'steht im Beachouse am Fenster und zählt, ob draußen noch einer ist' }], nah: [{ wenn: { alle: [GERAEUMT, { nicht: { merk: { geblitzt: 1 } } }] }, r: 6, sagt: ['Strand ist zu! Geht unter ein Dach. Unter ein richtiges.', 'Ich pfeife nicht zum Spaß. Nur dienstlich.'], einmal: 'tag' }, { wenn: { merk: { geblitzt: 1 } }, r: 5, sagt: 'Ihr seid die mit dem Blitz. Ich habe gepfiffen. ZWEIMAL.', einmal: 'tag' }] },
  { figur: 'gaeste-rettung', tag: [{ ort: 'pool-palace', at: [[52, 95]], wenn: { ereignis: A('aufzug') }, als: { bewegt: 'winkt' }, tut: 'holt die Leute aus dem Becken' }, { ort: 'lobby-palace.eingang', wenn: LEER, tut: 'zählt in der Halle Badekappen' }], nah: [{ wenn: { ereignis: A('aufzug') }, r: 6, sagt: 'Raus aus dem Becken! Auch Sie! Auch das Einhorn!', einmal: 'tag' }, { wenn: LEER, r: 4, sagt: 'Vierzehn Badekappen rein, vierzehn raus. So mag ich das.', einmal: 'tag' }] },
  { tags: ['poolboy'], tag: [{ ort: 'personal.personalraum', wenn: LEER, tut: 'sitzt im Personalraum auf vierzig Polstern' }], nah: [{ wenn: GERAEUMT, r: 4, sagt: ['Der Pool hat zu. Er wird gerade von oben nachgefüllt.', 'Handtücher holen Sie bitte nachher. Alle.'], einmal: 'tag' }] },
  // Drinnen stehen sie zusammen: Eingangshalle, Rücken zur Rezeption, Blick zur Tür
  { tags: HALLE, tag: [{ ort: 'lobby-palace.eingang', at: [26, 27, 29, 31, 32, 28].flatMap((y, i) => [24, 26, 28, 30, 32].map(x => [x + (i % 2), y])).filter(([x, y]) => !(y > 28 && x < 29) && !(y === 31 && x > 31) && !(y === 28 && x > 33)), wenn: DA, tut: 'steht mit allen in der Halle und zählt Sekunden' }], nah: [{ wenn: DA, r: 3, sagt: ['Einundzwanzig, zweiundzwanzig …', 'Früher waren die lauter.', 'Haben Sie das Fenster zu?', 'Ich habe Vollkasko. Ich genieße das.', 'Mein Mann ist noch am Strand. Er kommt schon.'], einmal: 'tag' }] },
  { tags: ['englaender'], nah: [{ wenn: DA, r: 4, sagt: ['Bit of drizzle, innit?', 'Back home we call this Tuesday.', 'Leave the beer inside, save the towels! Other way round!'], einmal: 'tag' }] },
  { figur: 'rollen-vidal', tag: [{ ort: 'lobby-palace.sitzgruppe', wenn: LEER, tut: 'misst in der Lobby Blutdruck, bei Donner zweimal' }] },
  { figur: 'gaeste-kellner-club', tag: [{ ort: 'nassau.restaurant', wenn: LEER, tut: 'rückt im Nassau die Tische vom Fenster weg' }] },
  { tags: ['katze'], tag: [{ ort: 'personal.anlieferung', wenn: GERAEUMT, tut: 'sitzt hinter einer Kiste, nur Augen' }] },
  ...['moewe', 'gecko', 'spatz', 'taube', 'eidechse', 'hund', 'igel', 'fledermaus', 'krebs', 'vogel'].map(t => ({ tags: [t], tag: [{ weg: true, wenn: GERAEUMT }] })),
  { tags: ['rezeption'], wahl: [{ text: 'Kommt da ein Gewitter?', wenn: k => !!vorhersage(k), sagt: k => vorhersage(k) }] },
];
// ---------- Vorhersage ----------
export function vorhersage(k) {
  const G = gewitterVon(k.l), N = naechstes(k.l.tag, k.l.min);
  if (G && G.akt !== 'danach') return G.akt === 'aufzug' ? 'Es ist unterwegs. Noch ein paar Minuten. Suchen Sie sich ein Dach mit Aussicht.' : 'Es ist da. Hören Sie es nicht? … Jetzt. Bleiben Sie unter einem Dach, dann ist es schön.';
  return N ? `${['Heute', 'Morgen'][N.in] || ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][((N.tag % 7) + 7) % 7]} gegen ${uhr(N.da)}, vom Meer her. Ab ${hhmm(N.von)} wird es still, dann gelb, dann rot, dann laut. Vorn unter dem Vordach sieht man es am besten.` : '';
}
export function gehoert(k) {
  const G = gewitterVon(k.l), N = naechstes(k.l.tag, k.l.min);
  if (G) return [{ jetzt: true, text: { aufzug: 'Es zieht auf. Wer zusehen will: Vordach der Lobby, Balkon oder die Halle. Weg vom Wasser.', front: 'Die Regenwand läuft über die Anlage. Unter ein Dach, nicht unter eine Palme.', hoch: 'Gewitter. In der Halle sitzen alle auf dem Boden, vorn am Vordach zählt man die Sekunden.', abzug: 'Es zieht ab. Im Sand und auf dem Rasen liegt Hagel, der hält im Drink.', danach: 'Nach dem Gewitter: Pfützen, Dampf, klare Luft. Und eine Palme weniger.' }[G.akt], ort: 'vorfahrt-palace', wann: '' }];
  return N?.in === 0 ? [{ jetzt: false, text: 'Gewitter angesagt, vom Meer her. Pool und Strand werden geräumt.', wann: hhmm(N.von), ort: 'vorfahrt-palace' }] : [];
}

// ---------- Dinge zu tun ----------
const letzterBlitz = G => blitze(G).findLast(b => b.t <= G.t && b.art === 'himmel');
export function zaehlText(k) { // Sekunden zwischen Blitz und Donner: der letzte Blitz am Himmel und der davor, für beide Spieler dieselben
  const G = gewitterVon(k.l), l = G ? blitze(G).filter(b => b.t <= G.t && b.art !== 'einschlag') : [], b = l.at(-1);
  if (!b) return 'Ihr zählt bis sechzig. Es kommt nichts. Ihr zählt noch einmal. Es ist sehr still.';
  if (b.art === 'leuchten') return 'Blitz. Einundzwanzig, zweiundzwanzig … neunundvierzig … Es kommt kein Donner. Er ist noch zu weit weg. Noch.';
  const n = zaehle(b), vor = l.at(-2) && l.at(-2).art === 'himmel' ? zaehle(l.at(-2)) : null, km = (b.m / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 });
  return `Blitz. ${n > 3 ? `Einundzwanzig, zweiundzwanzig … ${n > 9 ? 'dreißig … ' : ''}` : n > 1 ? 'Einundz… ' : ''}DONNER. ${n === 1 ? 'Eine Sekunde' : `${n} Sekunden`}, geteilt durch drei: ${km} Kilometer.${vor == null ? '' : n < vor ? ' Er kommt näher.' : n > vor ? ' Er geht.' : ' Er bleibt. Es gefällt ihm hier.'}`;
}
const ZAEHLEN = { text: 'Sekunden zählen', wenn: { eins: [NASS, AUFZUG] }, sagt: zaehlText, wirkung: { laune: 1, zaehle: 'chaos-gezaehlt' }, weiter: 'noch' };
const NOCH = { id: 'noch', nur: true, sagt: k => zaehlText(k), wahl: [{ text: 'Noch einmal zählen', weiter: 'noch', wirkung: { laune: 1, zaehle: 'chaos-gezaehlt' } }, { text: 'Christian zählen lassen', wenn: { team: 'christian' }, sagt: '„Einundzwanzig Millionen.“ Weiter zählt er nie.', wirkung: { laune: 3 } }, { text: 'Genug gezählt' }] };
const ZUSEHEN = { text: 'Zusehen, bis es genug ist', tun: { aktivitaet: 'chaos-zusehen' } }, SICHTBAR = { eins: [AUFZUG, NASS] };
const schau = (id, stelle, name, sagt, extra = []) => ({ id: A(id), ...stelle, name, zeichen: 'stern', wenn: SICHTBAR, rede: [{ sagt, wahl: [ZUSEHEN, ZAEHLEN, ...extra, { text: 'Weiter' }] }, NOCH] });
const LIEGT = [[60, 122], [92, 60], [104, 172], [86, 64], [120, 136]], PFUETZEN = [[88, 62], [62, 116], [122, 134]];
const palmen = alleZiele().filter(z => z.palme);
const punkte = [
  schau('vordach', { karte: 'out', at: [81, 57] }, 'Unter dem Vordach', 'Das Vordach der Lobby. Vorn läuft das Wasser herunter wie ein Vorhang, dahinter macht der Himmel, was er will. Es stehen schon Stühle da.', [{ text: 'Eine Hand in den Regen halten', wenn: NASS, sagt: 'Warm. Schwer. Nach zehn Sekunden ist der Ärmel ein Eimer.', wirkung: { nass: 25, laune: 3 } }, { text: 'Viktor in den Regen schubsen', wenn: { alle: [{ team: 'viktor' }, NASS] }, chance: { basis: 0.35 }, gut: { sagt: 'Drei Sekunden steht er draußen. Er nennt es einen Überfall.', wirkung: { laune: 10, zaehle: 'chaos-viktor-nass', tagebuch: 'Viktor stand im Regen. Drei Sekunden. Es gibt Zeugen.' } }, schlecht: { sagt: 'Er bewegt sich nicht. Er ist wie ein Schrank. Ihr seid jetzt nass.', wirkung: { nass: 60, laune: -1 } } }]),
  schau('vordach-wi', { ort: 'vorfahrt-white-island', platz: 'treff', i: 0 }, 'Unter dem Vordach vom White Island', 'Hier ist das Vordach größer und der Kaffee teurer. Der Blitz ist derselbe.', [{ text: 'Mit dem Pagen wetten, wo der nächste einschlägt', wenn: { alle: [DA, { einmal: 'chaos-wette' }] }, kostet: { sats: 50 }, pleite: 'Ohne 50 Sats wettet hier keiner.', wirkung: { einmal: 'chaos-wette' }, chance: { basis: 0.45 }, gut: { sagt: '„Palme.“ Es ist eine Palme. Der Page zahlt 120 Sats und schaut die anderen Palmen anders an.', wirkung: { sats: 120, laune: 5 } }, schlecht: { sagt: '„Meer.“ Es ist ein Tennisplatz. Er sagt, das ist fast dasselbe.', wirkung: { laune: -1 } } }]),
  schau('fenster', { karte: 'lobby-palace', at: [5, 12] }, 'Fensterplatz in der Salinas-Halle', 'Drei Fenster, davor drei Reihen Leute. Der Regen läuft an den Scheiben herunter wie Untertitel.', [{ text: 'Eine Fratze gegen die Scheibe drücken', wenn: NASS, sagt: 'Beim nächsten Blitz sieht sie der ganze Vorplatz. Draußen schreit jemand. Es ist der Taxifahrer.', wirkung: { laune: 6, zaehle: 'chaos-fratze' } }]),
  schau('balkon', { ort: '@zimmer', at: [2, 24] }, 'Gewitter vom Balkon', 'Der Balkon hat ein Dach, zwei Stühle und heute das bessere Programm als der Fernseher.', [{ text: 'Hildegard bringt die Wäsche rein', wenn: { team: 'hildegard' }, sagt: 'In vier Sekunden. Zwei Stücke sind nicht einmal eure.', wirkung: { laune: 4, zaehle: 'chaos-waesche' } }]),
  { id: A('halle'), karte: 'lobby-palace', at: [28, 26], name: 'Alle sitzen auf dem Boden', zeichen: 'hand', wenn: DA, rede: [{ sagt: 'Die Halle ist voll. Stühle gibt es keine mehr, also sitzen alle auf dem Boden: Engländer, Rentner, ein Koch. Bei jedem Blitz sagt jemand „Oh“.', wahl: [
    { text: 'Dazusetzen', tun: { aktivitaet: 'chaos-lobbyboden' } }, ZAEHLEN, { text: 'Eine Runde Geschichten anfangen', wenn: { einmal: 'chaos-geschichte' }, dauert: 3, chance: { basis: 0.6, kunst: 'bluff' }, wirkung: { einmal: 'chaos-geschichte' }, gut: { sagt: '„Und als das Licht wieder anging, war das Buffet leer.“ Genau da knallt es. Zwölf Leute halten sich an Fremden fest.', wirkung: { laune: 10, ruf: { englaender: 2, familie: 1 } } }, schlecht: { sagt: 'Der Donner nimmt euch die Pointe weg. Er hatte das bessere Timing.', wirkung: { laune: 2 } } }, { text: 'Stehen bleiben' }] }, NOCH] },
  { id: A('kerzen'), karte: 'lobby-palace', at: [30, 26], name: 'Kiste mit Kerzen', zeichen: 'stern', zeichne: { form: 'lampe', farbe: '#FFE58A', gross: 3 }, wenn: { alle: [{ ereignis: STROM }, NASS] }, rede: [{ sagt: 'Eine Kiste, Aufschrift: „NOTFALL (Romantik)“. Vierzig Kerzen, ein Feuerzeug, kein Zettel, wer sie bezahlt hat.', wahl: [
    { text: 'Eine Kerze nehmen', wenn: k => !hat(k.s, KERZE), wirkung: { gib: { [KERZE]: 1 }, trage: KERZE, laune: 4 }, sagt: 'Ihr habt Licht. Plötzlich habt ihr auch Freunde.' }, { text: 'Kerzen verteilen', dauert: 3, wenn: { einmal: 'chaos-kerzen' }, sagt: 'Nach drei Minuten sieht die Lobby aus wie ein sehr teures Restaurant. Keiner will, dass der Strom zurückkommt.', wirkung: { einmal: 'chaos-kerzen', laune: 8, erholung: 6, ruf: { personal: 3, englaender: 1 }, zaehle: 'weltlauf-geholfen' } }, { text: 'Im Dunkeln bleiben' }] }] },
  ...LIEGT.map((at, i) => ({ id: A(`hagel-${i}`), karte: 'out', at, name: 'Hagelkörner', zeichen: 'hand', klein: true, wenn: k => { const G = gewitterVon(k.l); return !!G && G.akt !== 'hoch' && koerner(G) > 0.12 && k.s.einmal[A(`hagel-${i}`)] !== k.l.tag; }, rede: [{ sagt: 'Hagel, handverlesen. Einer sieht aus wie Mallorca.', wahl: [{ text: 'Einstecken (hält im Drink)', wirkung: { gib: { [KORN]: 2 }, einmal: A(`hagel-${i}`), laune: 2 }, sagt: 'Zwei Stück, fast rund. Beeilt euch, sie wissen, dass sie Wasser sind.' }, { text: 'Eins nach Viktor werfen', wenn: { team: 'viktor' }, sagt: 'Es prallt ab. Es zerspringt. Er hat nichts gemerkt.', wirkung: { laune: 5, einmal: A(`hagel-${i}`) } }, { text: 'Liegen lassen' }] }] })),
  ...PFUETZEN.map((at, i) => ({ id: A(`pfuetze-${i}`), karte: 'out', at, name: 'Große Pfütze', zeichen: 'tropfen', klein: true, wenn: k => { const G = gewitterVon(k.l); return G?.akt === 'danach' && nass(G) > 0.35; }, rede: [{ sagt: 'Eine Pfütze, so groß wie ein Doppelbett. Der ganze Himmel liegt darin.', wahl: [{ text: 'Hineinspringen', sagt: 'PLATSCH. Der Himmel ist kurz kaputt und dann wieder ganz.', wirkung: { nass: 40, laune: 9, erholung: 3, zaehle: 'chaos-pfuetze', effekt: { art: 'spritzt', gruppe: true, n: 26, r: 2.2 } } }, { text: 'Nur hineinsehen', sagt: 'Unten sind Wolken, ein Dach und ihr. Ihr seht erholt aus. Es liegt am Wasser.', wirkung: { erholung: 5 } }, { text: 'Drum herum gehen' }] }] })),
  ...palmen.map(z => ({ id: A(z.id), karte: 'out', at: [Math.floor(z.at[0]), Math.floor(z.at[1]) + 1], name: 'Die getroffene Palme', zeichen: 'lupe', wenn: k => spuren(k.l).some(q => q.ziel.id === z.id && q.seit > 4000), rede: [{ sagt: k => ((spuren(k.l).find(q => q.ziel.id === z.id)?.seit || 0) < 110_000 ? 'Sie glimmt noch. Ein Gast hält einen Marshmallow hin. Er hatte ihn dabei.' : 'Eine Palme, einmal durchgebraten. Der Gärtner hat schon ein Schild gemalt: „RUHT“.'), wahl: [{ text: 'Schweigeminute', dauert: 1, sagt: 'Hildegard nickt. Viktor nickt. Die Palme knackt.', wirkung: { laune: 2, erholung: 2 } }, { text: 'Kohle mitnehmen (für den Grill)', wenn: { einmal: A('kohle') }, sagt: 'Der Koch vom Showgrill zahlt 120 Sats. „Vom Blitz? Dafür nehme ich das Doppelte.“', wirkung: { einmal: A('kohle'), sats: 120, laune: 3 } }, { text: 'Weitergehen' }] }] })),
];
export default {
  folge: FOLGE, punkte, sprueche, anhang: leute,
  aktivitaeten: {
    'chaos-zusehen': { form: 'dauer', name: 'Dem Gewitter zusehen', knopf: 'Zusehen', text: 'Stuhl ran, Mund zu, Himmel an. Hier läuft die Zeit in echt: Kein Blitz soll fehlen.', haltung: 'steht', min: 4, sek: 20, solange: SICHTBAR, umzug: 'Es ist vorbei. Schade eigentlich.', wirkt: { erholung: 9, laune: 6 }, ende: { zaehle: 'chaos-zugesehen', tagebuch: 'Dem Gewitter zugesehen. Eine Weile hat keiner aufs Handy geschaut.' } },
    'chaos-lobbyboden': { form: 'dauer', name: 'Auf dem Lobbyboden', knopf: 'Hinsetzen', text: 'Der Boden ist kühl, die Nachbarn sind warm. Jemand reicht Kekse herum. Es sind Hildegards.', ort: 'lobby-palace', haltung: 'sitzt', min: 4, sek: 20, solange: NASS, umzug: 'Alle stehen auf und tun so, als hätten sie nie auf dem Boden gesessen.', wirkt: { erholung: 7, laune: 7, satt: 3 }, ende: { zaehle: 'chaos-lobbyboden', ruf: { englaender: 2, familie: 2 }, tagebuch: 'Mit allen auf dem Lobbyboden gesessen. Beim lautesten Donner hat ein Engländer meine Hand gehalten.' } },
  },
  dinge: {
    [KORN]: { name: 'Hagelkorn', text: 'Kalt, rund, auf Zeit. Hält im Drink, sonst nirgends.', stapel: 4, zeichne: { form: 'ball', farbe: '#E8F4FB' }, benutzen: { name: 'In den Drink', wenn: { eins: [{ ort: 'kind:bar' }, { ort: 'kind:poolbar' }, { hat: 'dosenbier' }] }, sperre: 'Dafür braucht es einen Drink: an jeder Bar, oder ein Dosenbier.', wirkung: { zustand: { 'chaos-eiskalt': 60 }, laune: 5, sonne: -8, zaehle: 'chaos-hageldrink' }, sagt: 'Klonk. Eis vom Himmel, inklusive. Der Barmann ist ein bisschen beleidigt.' } },
    [KERZE]: { name: 'Kerze aus der Notfallkiste', text: '„NOTFALL (Romantik)“. Macht Licht für fünf Schritte.', platz: 'hand', stapel: 1, zeichne: { form: 'lampe', farbe: '#FFE58A' } },
  },
  zustaende: {
    'chaos-geblitzt': { name: 'Elektrisiert', art: 'schlecht', erklaert: 'Ihr standet neben einem Blitz. Haare stehen, Ohren pfeifen, die Uhr geht vor. Vergeht von selbst.', uhr: 47, klang: { dumpf: 0.8 }, sicht: { schwank: 0.25, hell: 1.08 }, tipp: 0.3, tempo: 0.92, vorbei: 'Die Ohren sind wieder da. Die Haare liegen. Die Uhr stimmt.', tagebuch: 'Elektrisiert. Ich konnte kurz die Lobby hören, durch die Zähne.',
      sprueche: { alle: ['WAS?', 'WARUM FLÜSTERST DU?', 'Es riecht nach Toaster. Ich bin der Toaster.'], viktor: ['Haare? Welche Haare?'], christian: ['Ich habe geschürft. Kurz.'], hildegard: ['Die Dauerwelle war jetzt gratis.'], micha: ['Ich hab EMPFANG. Ich bin die Antenne.'], ramona: ['Volumen. Endlich Volumen.'] } },
    'chaos-eiskalt': { name: 'Eis vom Himmel', art: 'gut', erklaert: 'Ein Hagelkorn schwimmt im Glas. Der Drink steigt langsamer zu Kopf.', mal: { pegel: 0.6, sonne: 0.7 }, wirkt: { erholung: 6 } },
  },
};
