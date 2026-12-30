// Paket sicherheit: die zwei Patrouillenwagen (docs/park/sicherheit.md „Streife am Zaun“). Sie fahren Tag und Nacht rechts auf der Ringstraße um den Park, einer dem anderen eine halbe Runde
// voraus. An neun der zehn Notausgänge hält der Wagen, der Fahrer steigt aus und prüft das Tor. Steht jemand im Weg, bremst er; steht die Familie daneben, steigt er aus und redet, und wer
// will, fährt bis zum nächsten Notausgang mit. Meldet sich tags der Zaunsensor (js/park/sim/sicherheit), fährt der nähere Wagen ohne Halt hin, und der Fahrer zieht den Ast aus dem Zaun.
// Bei Gelb und Rot sitzt in jedem Wagen ein Zweiter. Die Wagen sind die Station „sich-zaun“ der Simulation: Zu Fuß geht dort keiner. Gerechnet wird nur auf der Karte des Parks.
import * as F from '../../ibiza/figuren.js';
import { rnd, wirke } from '../../ibiza/kern.js';
import { bahnAus, auf } from '../belegschaft/wagen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { park } from '../simwelt.js';
import { KLEID } from './figuren.js';
import { maleWagen } from './bild.js';

// Mitte der Ringstraße in Feldern, gegen den Uhrzeigersinn ab Osten. Im Süden führt sie über die Fahrgassen des Besucherparkplatzes, der Vorplatz am Stahltor gehört den Leuten (Test: liegt überall auf der Straße)
export const RING = [[465.9,259.5],[465.4,239.5],[464.2,214.5],[455.3,116.5],[454.2,109.5],[451.7,103.5],[447.6,97.5],[423.3,66.5],[419,61.8],[415.4,58.7],[411.5,56.6],[406.5,54.9],[358.5,42.6],[349.5,40.9],[340.5,40.5],[325.5,41.5],[298.5,41.6],[276.5,43.1],[220.5,55.7],[199.5,60.7],[192.5,63.1],[148.5,86.7],[143.6,89.8],[140,92.9],[136.9,96.6],[133.7,101.5],[111.4,140.5],[107.7,147.5],[105.6,153.5],[104.2,161.5],[97.6,211.5],[97,221.5],[101.1,261.5],[102.3,281.5],[102.5,316.5],[103.4,329.5],[103.8,349.5],[105.5,357.5],[116.3,392.5],[116.9,396.5],[116.3,399.5],[115.3,401.5],[108.4,410.4],[107,413],[106.8,414.5],[107.3,415.7],[108.4,416.5],[111.6,417.3],[142.5,417.5],[146.5,418],[149.2,418.9],[151.5,420.5],[153.5,423.7],[154.2,426.5],[155,433.4],[155.9,436],[156.9,437.5],[158.2,438.7],[160.7,439.8],[167.5,440.5],[392.5,440.4],[397.1,439.5],[400,437.5],[402.2,433.4],[404.5,424.2],[405.9,422.3],[408.8,421],[414.5,420.5],[472.5,420.5],[476.5,420.2],[479.3,419.5],[481.7,418.1],[483.3,416],[483.7,413.4],[482.9,410.5],[479.3,404.5],[461.6,380.5],[460,377.5],[459.3,374.5],[459.6,371.5],[462.2,363.5],[464.3,354.5],[465.4,346.5],[465.5,319.5],[466.5,301.5],[466.5,270.5],[466,260.5]];
const BAHN = bahnAus([...RING, RING[0]]), V = 6.5, HALT = 9, ID = 'sicherheit-streife-', MIT = 'sicherheit-streife-mit', ZWEI = 'sicherheit-streife-zweit-', AST = { hin: 3, zieht: 8, ende: 11 }; // Felder je Sekunde: 30 km/h · so viele Sekunden dauert der Blick aufs Tor · Sekunden am Zaun: hingelaufen, Ast heraus, zurück am Wagen
export const laenge = Math.round(BAHN.l * 1.28); // Meter
const ort = s => auf(BAHN, ((s % BAHN.l) + BAHN.l) % BAHN.l), vor = (a, b) => ((b - a) % BAHN.l + BAHN.l) % BAHN.l; // so weit ist es von a nach vorn bis b
/** Wo gehalten wird: je Notausgang die nächste Stelle auf dem Ring. Der zehnte liegt am Vorplatz, den sieht das Stahltor. */
export const TORE = Object.entries(ORTE).filter(([id]) => /^park\.notausgang-\d+$/.test(id)).map(([, o]) => {
  const [a, b, c, d] = o.rect; let s = 0, best = 1e9; for (let q = 0; q < BAHN.l; q += 1) { const p = ort(q), w = Math.hypot(Math.max(a - p.x, 0, p.x - c), Math.max(b - p.y, 0, p.y - d)); if (w < best - 1e-6) { best = w; s = q; } } return { name: o.name, s, weit: best };
}).filter(T => T.weit < 16).sort((a, b) => a.s - b.s);
/** Wo ein Ast in den Zaun fallen kann: Stelle am Zaun und davor, wo man steht (zwischen den Bäumen, von oben zu sehen) */
export const ZAUN = [[453.1,180.4,454.2,180.6],[330.9,48.8,330.9,47.9],[196.7,68.9,196.7,68],[117.9,145,116.9,144.7],[104.9,219.3,103.7,219.3],[107.8,246.4,106.7,246.4],[110.3,291.1,109.2,291.1],[111.2,315.1,110,315.1],[116,363.6,114.9,363.6],[457.7,336.4,458.6,336.4]].map(([x, y, a, b]) => {
  let s = 0, best = 1e9; for (let q = 0; q < BAHN.l; q++) { const p = ort(q), d = Math.hypot(a - p.x, b - p.y); if (d < best) { best = d; s = q; } } return { s, x, y, a, b };
});
const naechstes = s => TORE.reduce((a, b) => (vor(s, b.s) < vor(s, a.s) ? b : a));

let S = null, reise = null; // S: die zwei Wagen, solange man oben ist · reise: { nr, ziel, von } wer mitfährt
export const wagen = () => S; // Tests und Bilder
const neu = c => { const s0 = c.L.ms / 1000 * V * 0.8 % BAHN.l; S = [0, 1].map(nr => { const s = s0 + nr * BAHN.l / 2; return { nr, s, v: V, halt: 0, tor: naechstes(s), fertig: null, steht: 0, draussen: false, q: ort(s) }; }); };
const TUT = 'prüft einen Notausgang', neben = (w, l = 0) => (Math.abs(w.q.dx) > 0.5 ? [w.q.x + 0.6 + l, w.q.y + 1.5] : [w.q.x + 1.5, w.q.y + 0.6 + l]);
function steigAus(c, w, tut) {
  const f = F.figur(c.W, ID + w.nr), z = S.stufe !== 'gruen' && F.figur(c.W, ZWEI + w.nr); if (!f || w.draussen) return; w.draussen = true; F.setze(f, 'park', ...neben(w), { tut, als: { hand: 'lampe' } });
  if (z) F.setze(z, 'park', ...neben(w, -1.3), { tut: 'fährt mit Streife' });
}
function steigEin(c, w) { for (const id of [ID, ZWEI]) { const f = F.figur(c.W, id + w.nr); if (f) f.lokal = null; } w.draussen = false; }
// Einmal je Parkminute: Welche Stufe gilt, und hat sich der Zaun gemeldet? Nachts sieht die Drohne nach, dann hat die Streife keinen Auftrag.
function frag(c) {
  const l = park(c.kx())?.lies('sicherheit'), n = l?.technik?.zaun?.meldungenHeute || 0, nr = c.L.tag * 100 + n; S.stufe = l?.alarmstufe || 'gruen';
  if (!n || nr === S.nr || S.ast || l.teams?.find(t => t.id === 'st-zaun')?.aufgabe !== 'Zaun prüfen') return;
  const frei = S.filter(w => reise?.nr !== w.nr), l3 = ZAUN.flatMap(Z => frei.map(w => ({ Z, w, d: vor(w.s, Z.s) }))).filter(q => q.d > 20).sort((a, b) => a.d - b.d).slice(0, 3), { Z, w } = l3[Math.floor(rnd(c.L.tag, n, 61) * 3)]; // eine der drei nächsten Stellen: In zehn Parkminuten soll es erledigt sein
  S.nr = nr; S.ast = { ...Z, nr: w.nr, t: 0, da: false };
}
// Der Fahrer geht zwischen den Bäumen zum Zaun, zieht und trägt den Ast zum Wagen
function amZaun(c, w, t) {
  const A = S.ast, f = F.figur(c.W, ID + w.nr), redet = !!f?.lokal?.zu; w.halt = Math.max(w.halt, 0.5); if (redet) return; A.t += t;
  if (A.t >= AST.ende) { S.ast = null; w.halt = 0; w.tor = naechstes(w.s); return; }
  if (!f) return; const [x, y] = neben(w), k = A.t < AST.hin ? A.t / AST.hin : A.t < AST.zieht ? 1 : 1 - (A.t - AST.zieht) / (AST.ende - AST.zieht), geht = k > 0 && k < 1, v = A.t < AST.hin ? 1 : -1;
  if (!f.lokal) F.setze(f, 'park', x, y, { tut: 'zieht einen Ast aus dem Zaun' }); Object.assign(f.lokal.p, { x: x + (A.a - x) * k, y: y + (A.b - y) * k, geht, haltung: geht ? 'geht' : 'steht', dx: geht ? (A.a - x) * v : A.x - A.a, dy: geht ? (A.b - y) * v : A.y - A.b }); A.f = f.lokal.p;
}
const faehrtMit = c => c.kx()?.gerade?.().some(t => t.akt?.id === MIT);

function takt(c, dt) {
  if (!S || S.W !== c.W) { neu(c); S.W = c.W; S.stufe = 'gruen'; }
  if (reise && !faehrtMit(c)) reise = null;
  if (S.min !== Math.floor(c.L.min)) { S.min = Math.floor(c.L.min); frag(c); }
  const t = Math.min(0.25, dt / 1000), wir = (c.v?.st?.units || []).map(u => c.v.upos?.(u) ?? u), k = Math.floor(c.L.ms / 800);
  for (const w of S) {
    const f = F.figur(c.W, ID + w.nr), mit = reise?.nr === w.nr, nah = !mit && wir.some(p => Math.hypot(p.x - w.q.x, p.y - w.q.y) < 3.4), imWeg = !mit && wir.some(p => { const x = p.x - w.q.x, y = p.y - w.q.y, a = x * w.q.dx + y * w.q.dy; return a > 0 && a < 3 + w.v * 0.5 && Math.abs(y * w.q.dx - x * w.q.dy) < 1.4; });
    const redet = !!f?.lokal?.zu;
    if (w.halt > 0 || w.draussen) { // steht: am Notausgang oder bei der Familie
      w.v = 0; w.halt = Math.max(0, w.halt - t); if (redet || nah) w.halt = Math.max(w.halt, 2.5);
      if (S.ast?.da && S.ast.nr === w.nr) amZaun(c, w, t);
      if (w.halt || redet) continue; steigEin(c, w);
    }
    if (nah && w.v < 0.5) { w.steht += t; if (w.steht > 0.7) { w.steht = 0; w.halt = 5; steigAus(c, w, 'fährt Streife am Zaun'); c.blase?.({ x: w.q.x, y: w.q.y }, ['Na, Runde gedreht?', 'Hier außen ist es ruhiger, was?'][k % 2]); } } else w.steht = 0;
    const A = S.ast?.nr === w.nr ? S.ast : null, rest = vor(w.s, (A || w.tor).s), soll = imWeg ? 0 : Math.min(A ? V * 1.6 : V /* zum Ast mit fünfzig */, Math.max(0.6, rest * 0.9)); w.v += Math.max(-14 * t, Math.min(4 * t, soll - w.v)); const d = Math.min(w.v * t, rest); w.s = (w.s + d) % BAHN.l; w.q = ort(w.s);
    if (rest - d < 0.05 && A) { A.da = true; w.halt = 1; w.v = 0; steigAus(c, w, 'zieht einen Ast aus dem Zaun'); c.blase?.({ x: w.q.x, y: w.q.y }, 'Da hängt er. Nur ein Ast.'); }
    else if (rest - d < 0.05) { const T = w.tor; w.tor = TORE[(TORE.indexOf(T) + 1) % TORE.length]; w.halt = HALT; w.zuletzt = T; w.v = 0; if (mit) reise.da = T; steigAus(c, w, TUT); }
  }
  if (reise) { const { q } = S[reise.nr]; c.v.st.units.filter(u => reise.wer.includes(u.id)).forEach((u, i) => { const l = [0.35, -0.55, 0.35, -0.55, -0.1][i % 5], s = [-0.4, -0.4, 0.4, 0.4, 0][i % 5]; u.path = []; u.x = q.x + q.dx * l - q.dy * s; u.y = q.y + q.dy * l + q.dx * s - 0.3; }); }
}

// ---------- Wer fährt ----------
const LEUTE = [{ name: 'Harm', look: { haar: '#8A8F96' }, spruch: ['Zaun ist wie Ehe. Man geht jeden Tag einmal rundherum und freut sich, wenn er noch steht.', 'Neun Tore. Neunmal rütteln. Der Arm merkt sich das. Das zehnte macht das Stahltor, die haben auch Arme.', 'Achtzehnhundert Meter die Runde. Ich habe das in Urlauben umgerechnet. Es waren schöne.'] },
  { name: 'Imke', look: { haar: '#6B4A2A' }, spruch: ['Von innen sieht man den Park. Von hier außen sieht man, dass er fährt.', 'Der Wagen macht kein Geräusch. Die Rehe finden das unhöflich.', 'Sonnendach. Im Februar. Er lädt trotzdem, sagt die Anzeige. Ich glaube ihr.'] }];
const meiner = k => S?.find(w => ID + w.nr === k.f?.id || ZWEI + w.nr === k.f?.id), fall = k => { const L = park(k)?.lies('sicherheit'), n = L?.technik?.zaun?.meldungenHeute; return `${S?.ast?.nr === meiner(k)?.nr ? 'Der Zaun hat sich gemeldet. Der Sensor sagt Einbrecher, ich sage Ast. ' : ''}${L?.ablaeufe?.length ? `Drinnen ist etwas: ${L.ablaeufe[0].name}. ` : ''}${n ? `${n === 1 ? 'Eine Meldung' : `${n} Meldungen`} vom Zaun heute. Es war ${n === 1 ? 'ein Ast' : 'jedes Mal ein Ast'}. ` : ''}`; };
const rede = L => [{ sagt: k => { const w = meiner(k), g = park(k)?.lies('sicherheit')?.alarmstufe; return `${fall(k)}${g && g !== 'gruen' ? 'Die Zentrale hat hochgestuft, wir fahren doppelt besetzt. ' : ''}${w?.zuletzt ? `${w.zuletzt.name}: geht auf, geht zu. So muss das. ` : ''}${L.spruch[Math.floor(k.l.min / 7) % 3]}`; }, wahl: [
  { text: 'Bis zum nächsten Tor mitfahren', wenn: k => !!meiner(k) && !k.s.in, sagt: k => `Hinten ist Platz. Festhalten müsst ihr euch nicht, dreißig fahren wir höchstens.`, tun: { aktivitaet: MIT } },
  { text: 'Wer kommt hier herein?', sagt: 'Keiner. Zwei Meter achtzig, Kameras, Sensoren. Hinaus kommt dafür jeder: Die Notausgänge gehen von innen immer auf, ohne Schlüssel.' },
  { text: 'Und nachts?', sagt: 'Dieselbe Runde, nur mit mehr Sternen. Und die Drohne sieht mit. Meistens ist es ein Reh.' }, { text: 'Gute Runde.' }] }];
export const fahrer = LEUTE.map((L, i) => ({ id: ID + i, name: L.name, zeigName: true, ohneMerk: true, nachts: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.dienst, ...L.look }, tag: [{ von: '05:30', weg: true }], rede: rede(L) }));
const ZWEITE = [['Onno', 'Sonst sitze ich in der Bereitschaft. Hier ist der Ausblick besser. Und der Kaffee schlechter.', '#3A2E26'], ['Wiebke', 'Zu zweit fährt es sich genauso langsam. Aber einer kann erzählen.', '#C9A24A']];
export const zweite = ZWEITE.map(([name, spruch, haar], i) => ({ id: ZWEI + i, name, zeigName: true, ohneMerk: true, nachts: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.dienst, haar }, tag: [{ von: '05:30', weg: true }], rede: [{ sagt: `Doppelte Besetzung, solange die Zentrale hochgestuft hat. ${spruch}`, wahl: [{ text: 'Gute Runde.' }] }] }));
const steigZu = k => { const w = S?.slice().sort((a, b) => { const [x, y] = k.stehen()[0] ?? [0, 0]; return Math.hypot(a.q.x - x, a.q.y - y) - Math.hypot(b.q.x - x, b.q.y - y); })[0]; if (!w) return; steigEin(S, w); w.halt = 0; if (S.ast?.nr === w.nr) Object.assign(S.ast, { nr: 1 - w.nr, t: 0, da: false }); /* den Ast holt der andere */ while (vor(w.s, w.tor.s) < 60) w.tor = TORE[(TORE.indexOf(w.tor) + 1) % TORE.length]; /* ein Stück soll es schon sein */ reise = { nr: w.nr, wer: [...k.team], weg: vor(w.s, w.tor.s), nach: w.tor }; };
const daneben = () => { const q = reise ? S[reise.nr].q : null; return q ? { versetze: { karte: 'park', at: [q.x - q.dy * 2, q.y + q.dx * 2] } } : {}; }; // ausgestiegen wird rechts, zum Feld hin
export const mitfahren = { id: MIT, form: 'dauer', name: 'Streife fahren', text: 'Kein Motor, nur Reifen. Links der Zaun, dahinter euer Park.', quer: true, haltung: 'steht', abKnopf: 'Hier aussteigen', min: 8, sek: 40,
  stand: () => (reise ? `${Math.round(S[reise.nr].v * 1.28 * 3.6)} km/h · noch ${Math.round(vor(S[reise.nr].s, reise.nach.s) * 1.28)} m bis ${reise.nach.name}` : ''),
  weit: (k, ms, lauf) => { if (!lauf.streife) { lauf.streife = true; steigZu(k); } return !reise || reise.da ? 1 : Math.min(0.99, 1 - vor(S[reise.nr].s, reise.nach.s) / Math.max(1, reise.weg)); },
  ende: k => { const T = reise?.nach; wirke({ ...daneben(), laune: 3, erholung: 2, zaehle: 'sicherheit-streife', sagt: `${T ? T.name : 'Das Tor'}: geprüft. Ihr habt mitgerüttelt. Es zählt trotzdem nur einmal.` }, k); }, abbruch: k => wirke({ ...daneben(), sagt: 'Der Wagen hält. Ihr steht draußen vor dem Zaun. Es ist sehr ruhig hier.' }, k) };

function maleAst(g, A) { // hängt im Zaun, wackelt beim Ziehen, dann schleift er hinterher
  const los = A.da && A.t >= AST.zieht && A.f, zieht = A.da && A.t > AST.hin && !los ? Math.sin(A.t * 9) * 2.5 : 0, x = Math.round((los ? A.f.x : A.x) * 32 + zieht), y = Math.round((los ? A.f.y + 0.25 : A.y) * 32);
  for (const [f, b] of [['#1E2A22', 8], ['#7A5230', 5], ['#A9794A', 1.5]]) { g.strokeStyle = f; g.lineWidth = b; g.lineCap = 'round'; g.beginPath(); for (const [x0, y0, x1, y1] of [[-30, 12, 28, -14], [-8, 2, -14, -18], [8, -5, 20, 9], [16, -9, 14, -24]]) { g.moveTo(x + x0, y + y0); g.lineTo(x + x1, y + y1); } g.stroke(); }
  for (const [a, b] of [[-15, -21], [-10, -23], [21, 11], [26, 8], [13, -27], [18, -25], [31, -16], [28, -20]]) { g.fillStyle = '#1E2A22'; g.fillRect(x + a - 4, y + b - 4, 9, 8); g.fillStyle = '#6FA33A'; g.fillRect(x + a - 3, y + b - 3, 7, 6); }
}
export default { id: 'sicherheit-streife', karten: ['park'], takt, geht() { S = null; reise = null; },
  boden(g, c) { const A = S?.ast; if (A && A.x > c.view.x0 - 3 && A.x < c.view.x1 + 3 && A.y > c.view.y0 - 3 && A.y < c.view.y1 + 3) maleAst(g, A);
    for (const w of S ?? []) if (w.q.x > c.view.x0 - 4 && w.q.x < c.view.x1 + 4 && w.q.y > c.view.y0 - 4 && w.q.y < c.view.y1 + 4) maleWagen(g, c, { form: 'streife', px: w.q.x, py: w.q.y, wx: w.q.dx, wy: w.q.dy }); },
  blick(karte) { if (karte !== 'park' || !reise || !S) return null; const { q } = S[reise.nr]; return { x: q.x + q.dx * 2.5, y: q.y + q.dy * 2.5 + 2, zoom: 0.85 }; },
  licht: c => (S ?? []).filter(w => w.q.x > c.view.x0 - 8 && w.q.x < c.view.x1 + 8 && w.q.y > c.view.y0 - 8 && w.q.y < c.view.y1 + 8).map(({ q }) => [q.x + q.dx * 3.6, q.y + q.dy * 3.6, 3.4, [1, 0.95, 0.8], 0.9]) };
