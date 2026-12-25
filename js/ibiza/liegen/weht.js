// Ibiza-Welt, Paket „liegen“: Handtücher im Wind. Was lose auf einer Liege liegt, nimmt an windigen Tagen irgendwann eine Bö mit, das eigene Handtuch
// wie das der Engländer. Welche Bö welches Handtuch trifft, steht mit dem Tag fest (geweht in ../wind.js). Vorher warnen die Ansage am Morgen, die Rezeption, die
// Flagge und die Liege selbst. Schuhe und Tasche halten bei Wind, bei Sturm hält nur Krämers Klammer. Weggewehtes liegt windabwärts an einer der Stellen LAND.
import { MIN_MS, hat, gib, nimm, wirke, hhmm, gibFrei, gilt } from '../kern.js';
import { windTag, windBericht, geweht } from '../wind.js';
import { P, belegt, sag, flPlus, spots, buch } from './hilfe.js';
import { LIEGEN_ORTE, aktId, liegeInfo, kostetTuch, eigene, DAUER } from './liegen.js'; // liest umgekehrt beschweren und windText (beides Funktionen, also schon beim Laden da)

const KLAMMER = 'familie-klammer', EN = 'gaeste-englaender';
// Freie Felder zwischen den Liegenfeldern (gerechnet: von jeder Liege aus liegt in jeder Windrichtung eins 5 bis 25 Felder weiter)
export const LAND = [[102, 30], [126, 40], [108, 70], [64, 84], [50, 86], [78, 98], [132, 98], [36, 110], [62, 114], [92, 114], [52, 118], [154, 122], [172, 122], [202, 130], [102, 132], [156, 134], [84, 136], [66, 138], [132, 138], [182, 138], [166, 150], [194, 150],
  [154, 154], [106, 164], [152, 168], [134, 170], [176, 170], [200, 170], [186, 172], [24, 176], [96, 178], [206, 178], [44, 180], [174, 180], [142, 182], [156, 186], [112, 188], [178, 190], [188, 190], [204, 190], [18, 192], [202, 192], [72, 194], [42, 200]];
export function lande([x, y], wind, weg = []) { // die freie Stelle, die am ehesten zwölf Felder windabwärts liegt
  let best = 0, bw = Infinity;
  LAND.forEach(([a, b], i) => { if (weg.some(q => q[0] === i)) return; const dx = a - x, dy = b - y, vor = dx * wind.x + dy * wind.y, w = vor > 0 ? Math.abs(vor - 12) + 1.5 * Math.abs(dx * wind.y - dy * wind.x) : 90 + Math.hypot(dx, dy); if (w < bw) { bw = w; best = i; } });
  return best;
}
const WOHIN = ['rechts', 'rechts unten', 'unten', 'links unten', 'links', 'links oben', 'oben', 'rechts oben']; // auf der Karte, für alle ohne Kompass
const HAELT = { schuhe: 'Deine Schuhe stehen darauf.', tasche: 'Deine Tasche steht darauf.' }, fest = (k, key) => ['schuhe', 'tasche', 'klammer'].includes(P(k).wi.mit[key]);
export function windText(k, key) { // Zusatz im Gespräch an der eigenen Liege
  const V = windTag(k.l.tag), mit = P(k).wi.mit[key];
  if (!heuteWind(k) || !kostetTuch(key)) return '';
  if (mit === 'klammer') return 'Geklammert. Das hält.';
  return `${HAELT[mit] || (k.l.min < V.ab ? `Es liegt lose, und ab ${hhmm(V.ab)} wird es windig.` : 'Es liegt lose, und es weht.')}${mit in HAELT && V.sturm && k.l.min < V.sturm[1] ? ' Für den Sturm heute reicht das nicht.' : ''}`;
}
const heuteWind = k => { const V = windTag(k.l.tag); return V.ab != null && k.l.min <= V.bis; };
export function beschweren(ort, platz) { // Optionen an der eigenen Liege, solange heute noch Wind ansteht
  const key = k => `${ort}:${platz}:${k.f.nr}`, geht = was => k => heuteWind(k) && kostetTuch(key(k)) && !fest(k, key(k)) && !Object.values(P(k).wi.mit).includes(was), setze = was => k => { P(k).wi.mit[key(k)] = was; };
  return [
    { text: 'Mit den Schuhen beschweren', wenn: geht('schuhe'), sagt: 'Einer oben, einer unten. Bei Sturm reicht das nicht. Barfuß bist du jetzt auch.', wirkung: setze('schuhe') },
    { text: 'Mit der Tasche beschweren', wenn: geht('tasche'), sagt: 'Die Tasche steht drauf. Bei Sturm reicht das nicht. Und Möwen können Reißverschluss.', wirkung: setze('tasche') },
    { text: 'Mit Krämers Klammer festmachen', wenn: k => heuteWind(k) && hat(k.s, KLAMMER) > 0 && kostetTuch(key(k)) && P(k).wi.mit[key(k)] !== 'klammer', sagt: 'Klack. Eher fliegt die Liege.', wirkung: k => { nimm(k.s, KLAMMER, 1); P(k).wi.mit[key(k)] = 'klammer'; } },
  ];
}
const PROVIANT = ['familie-stulle', 'liegen-broetchen', 'liegen-kuchen', 'liegen-aufschnitt', 'liegen-obst'];
let geprueft = ''; // Ort, Tag und Bö, für die die fremden Handtücher schon durchgesehen sind (nur zum Sparen: Das Ergebnis ist jedes Mal dasselbe)
function fremde(k, ort, V) {
  const w = P(k).wi, { tag, min } = k.l, n = V.boeen.filter(b => b.min <= min).length;
  if (!n || geprueft === (geprueft = `${ort}:${tag}:${n}:${k.s.neu ?? ''}`)) return;
  let eben = 0, name = '';
  for (const platz of ['liege', 'handtuch']) spots(ort, platz).forEach((sp, i) => {
    const f = k.besetzt?.(ort, platz, i), a = f?.nurDing && f.ablage, e = k.s.einmal;
    if (!a || a.form !== 'handtuch' || f.tags?.includes('kraemer') || e[`ab:${a.id}`] === tag || e[`liegen-fest:${a.id}`] === tag) return; // Krämers klammern
    const b = geweht(a.id, tag, a.von + 15, min, 0.12);
    if (!b) return;
    e[`ab:${a.id}`] = tag; // derselbe Merker wie beim Einstecken: Die Liege ist für heute frei
    if (w.weg.length < 6) w.weg.push([lande(sp, k.l.wind, w.weg), f.id, a.id, a.name || 'Ein Handtuch']); // den Rest hat der Poolboy schon
    if (min - b.min < 4) { eben++; name = a.name || 'Handtuch'; }
  });
  if (eben) sag(k, `Eine Bö. ${eben > 1 ? `${eben} Handtücher fliegen` : `${/^Handtuch/.test(name) ? 'Ein ' : ''}${name} fliegt`} ${/pool/.test(ort) ? 'über den Pool' : 'davon'}, Richtung ${V.nach}.`);
}
export function minute(k) {
  const w = P(k).wi, { tag, min, ms } = k.l, V = windTag(tag);
  if (w.t !== tag) { // Was keiner gefunden hat, sammelt nachts die Handtuchausgabe ein
    const n = w.weg.filter(x => !x[1]).length;
    if (n) { flPlus(k, 'liegen-abgabe', n); sag(k, 'Dein weggewehtes Handtuch liegt an der Handtuchausgabe. Jemand hat es aus der Hecke gezogen.'); }
    Object.assign(w, { t: tag, m: 330, weg: [] });
  }
  const von = w.m, meine = eigene(k);
  w.m = min;
  for (const key of Object.keys(w.mit)) if (!(k.s.plaetze[key] > ms)) { if (w.mit[key] === 'klammer') gib(k.s, KLAMMER, 1); delete w.mit[key]; } // Liege weg: Die Klammer steckt man wieder ein
  if (V.ab == null) return;
  for (const [key, bis] of meine) {
    if (!kostetTuch(key) || belegt(k, key)) continue; // wer darauf liegt, beschwert selbst
    if (!w.mit[key] && min >= V.ab && min < V.bis) { w.mit[key] = 'lose'; sag(k, `${min - V.ab < 30 ? 'Der Wind frischt auf' : 'Es weht'}, die Flagge ist ${k.l.wind.st > 2 || k.l.wetter.regen || k.l.wetter.flut ? 'rot' : 'gelb'}. Dein Handtuch ${liegeInfo(key).wo} liegt lose.`); }
    const mit = w.mit[key], b = mit === 'klammer' ? null : geweht(key, tag, Math.max(von, min - (ms - bis) / MIN_MS - DAUER + 15), min, 1, fest(k, key) ? 3 : 2);
    if (b) wegGeweht(k, key);
  }
  const weit = was => Object.keys(w.mit).find(key => w.mit[key] === was && !k.orte.has(key.split(':')[0])), heute = f => k.s.einmal[f] !== tag;
  if (min >= 750 && min < 960 && gilt({ draussen: true, fahrzeug: false, wetter: 'schoen', nicht: { traegt: { platz: 'fuss' } } }, k) && weit('schuhe') && heute('liegen-barfuss')) wirke({ einmal: 'liegen-barfuss', laune: -4, sagt: 'Mittags barfuß. Der Boden ist heiß, und deine Schuhe beschweren ein Handtuch.' }, k);
  const T = weit('tasche');
  if (T && heute('liegen-moewe') && (ms - (P(k).lg[T] ?? ms)) / MIN_MS >= 45) {
    const fund = PROVIANT.find(d => hat(k.s, d));
    wirke({ einmal: 'liegen-moewe', laune: -3, ...(fund && { nimm: { [fund]: 1 } }), sagt: fund ? 'Eine Möwe hat deine Tasche auf der Liege geöffnet. Etwas zu essen fehlt.' : 'Eine Möwe hat deine Tasche auf der Liege durchsucht. Sie fand es enttäuschend.' }, k);
  }
  for (const ort of LIEGEN_ORTE) if (k.orte.has(ort)) fremde(k, ort, V);
}
function wegGeweht(k, key) {
  const w = P(k).wi, I = liegeInfo(key), sp = spots(I.ort, I.platz)[I.nr], mit = HAELT[w.mit[key]] ? w.mit[key] : null, i = lande(sp, k.l.wind, w.weg), dx = LAND[i][0] - sp[0], dy = LAND[i][1] - sp[1];
  if (!gibFrei(aktId(I.ort, I.platz), I.nr, k)) return;
  nimm(k.s, 'handtuch', 1); delete P(k).lg[key]; delete w.mit[key];
  w.weg.push([i, '', key, 'Dein Handtuch']);
  const text = `Eine Bö. Dein Handtuch ${I.wo} ist weg, rund ${Math.max(5, Math.round(Math.hypot(dx, dy) / 5) * 5)} Schritte nach ${WOHIN[Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7]}.${mit ? ` ${mit === 'schuhe' ? 'Die Schuhe' : 'Die Tasche'} steh${mit === 'schuhe' ? 'en' : 't'} noch da.` : ''}`;
  sag(k, text); buch(k, text);
  wirke({ laune: -3, zaehle: 'liegen-weggeweht', effekt: { art: 'ruft', ort: I.ort, platz: I.platz, i: I.nr, text: 'Flapp.' } }, k);
}

// ---------- Fundstellen ----------
const da = (k, i) => P(k).wi.weg.find(x => x[0] === i), fund = k => da(k, +k.f.id.split('-').pop());
const weg = f => k => { const w = P(k).wi, x = fund(k); w.weg.splice(w.weg.indexOf(x), 1); f(k, x); };
const KREIS = { [EN]: 'englaender' }, kreis = x => KREIS[x[1]] || (x[1].startsWith('gaeste-englaender') ? 'englaender' : x[1].startsWith('familie-') ? 'familie' : null);
const REDE = [
  { wenn: k => fund(k)?.[1] === '', sagt: 'Dein Handtuch. Es hat sich um einen Strauch gelegt und tut so, als kenne es dich nicht.', wahl: [
    { text: 'Aufheben', wenn: k => hat(k.s, 'handtuch') < 3, zeige: 'immer', sperre: 'Drei Handtücher hast du schon. Mehr trägt keiner.', sagt: 'Sand, zwei Kiefernnadeln, ein Käfer. Sonst wie neu.', wirkung: weg(k => wirke({ gib: { handtuch: 1 }, laune: 3, zaehle: 'liegen-gefunden' }, k)) },
    { text: 'Liegen lassen' }] },
  { sagt: k => `${fund(k)?.[3] || 'Ein Handtuch'}. Vom Wind hergebracht. Ausnahmsweise warst du es nicht.`, wahl: [
    { text: 'Zurückbringen und beschweren', dauert: 10, sagt: 'Zurück auf die Liege, mit einer vollen Dose drauf. Das spricht sich herum.', wirkung: weg((k, x) => {
      delete k.s.einmal[`ab:${x[2]}`]; k.s.einmal[`liegen-fest:${x[2]}`] = k.l.tag;
      wirke({ laune: 3, zaehle: ['nett', 'liegen-zurueckgebracht'], merkeBei: { [x[1]]: { gerettet: '+1' } }, ...(kreis(x) && { ruf: { [kreis(x)]: 4 } }), tagebuch: `${x[3]} war weggeweht. Zurückgebracht, beschwert, nichts gesagt. Fast nichts.` }, k); }) },
    { text: 'An der Handtuchausgabe abgeben', dauert: 5, sagt: 'Der Poolboy trägt es in eine Liste ein. Die Liste heißt „Wind“.', wirkung: weg(k => wirke({ ruf: { personal: 1 }, flag: { 'liegen-abt-poolboy': '+1' }, zaehle: 'nett' }, k)) },
    { text: 'Behalten', wenn: k => hat(k.s, 'handtuch') < 3, zeige: 'immer', sperre: 'Drei Handtücher hast du schon. Mehr trägt keiner.', chance: { basis: 0.6, zustand: { betrunken: -0.2, voll: -0.3 } },
      gut: { sagt: 'Herrenlos. Der Wind ist Zeuge, und der sagt nichts.', wirkung: weg(k => wirke({ gib: { handtuch: 1 }, zaehle: 'liegen-behalten' }, k)) },
      schlecht: { sagt: 'Eingesteckt. Hinter der Hecke steht jemand, der es kennt.', wirkung: weg((k, x) => wirke({ gib: { handtuch: 1 }, zaehle: ['liegen-behalten', 'daneben'], merkeBei: { [x[1]]: { tuch: '+1' } }, ...(kreis(x) && { ruf: { [kreis(x)]: -3 } }), ...(kreis(x) === 'englaender' && { einmal: 'gaeste-tuch-heute' }) }, k)) } },
    { text: 'Liegen lassen' }] },
];
const stelle = (art, wenn, bild) => LAND.map((at, i) => ({ id: `liegen-weht-${art}-${i}`, karte: 'out', at, name: 'Handtuch, zugeflogen', zeichen: 'tuch', ...bild, wenn: k => { const x = da(k, i); return !!x && wenn(x); }, rede: REDE }));

export const weht = {
  punkte: [...stelle('meins', x => !x[1], { bild: 'ibiza-welt/liegen/tuch-meins' }), ...stelle('fremd', x => !!x[1], { bild: 'ibiza-welt/liegen/tuch-spieler' })],
  ansagen: [{ phase: 'fruehstueck', wenn: k => windTag(k.l.tag).ab != null, text: k => windBericht(k.l) }],
  anhang: [{ figur: EN, nah: [{ wenn: { merk: { gerettet: 1 } }, r: 4, sagt: 'You brought me towel back? You? Have a beer.', wirkung: { gib: { dosenbier: 1 }, merkeBei: { [EN]: { gerettet: 0 } } } }] }],
  sprueche: [
    { wenn: { heute: { 'liegen-weggeweht': 1 } }, wer: 'hildegard', sagt: 'Das Handtuch! Ich hab gesagt, stell was drauf!' },
    { wenn: { wind: 2, ort: 'kind:pool' }, wer: 'christian', sagt: 'Wind ist nur Volatilität mit Handtüchern.' },
    { wenn: { wind: 2, ort: 'tag:strand' }, wer: 'ramona', sagt: 'Mein Hut! Nein, der bleibt. Der war teuer.' },
  ],
};
// Teil des Spielstands (pakete.liegen.wi): t Urlaubstag, m zuletzt geprüfte Minute, mit { Liege: 'lose' | 'schuhe' | 'tasche' | 'klammer' }, weg [[Stelle in LAND, Besitzer | '', Ablage, Name]]
export function clean(r) {
  const zahl = v => (Number.isFinite(v) ? v : 0);
  return { t: zahl(r?.t), m: zahl(r?.m), mit: Object.fromEntries(Object.entries(r?.mit && typeof r.mit === 'object' ? r.mit : {}).filter(([key, v]) => liegeInfo(key) && ['lose', 'schuhe', 'tasche', 'klammer'].includes(v)).slice(0, 40)),
    weg: (Array.isArray(r?.weg) ? r.weg : []).filter(x => Array.isArray(x) && LAND[x[0]] && x.length === 4 && x.slice(1).every(v => typeof v === 'string')).slice(-12).map(x => [x[0], ...x.slice(1).map(v => v.slice(0, 80))]) };
}
