// Paket sicherheit: die zwei Patrouillenwagen (docs/park/sicherheit.md „Streife am Zaun“). Sie fahren Tag und Nacht rechts auf der Ringstraße um den Park, einer dem anderen eine halbe Runde
// voraus. An neun der zehn Notausgänge hält der Wagen, der Fahrer steigt aus und prüft das Tor. Steht jemand im Weg, bremst er; steht die Familie daneben, steigt er aus und redet, und wer
// will, fährt bis zum nächsten Notausgang mit. Gerechnet wird nur auf der Karte des Parks.
import * as F from '../../ibiza/figuren.js';
import { wirke } from '../../ibiza/kern.js';
import { bahnAus, auf } from '../belegschaft/wagen.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { park } from '../simwelt.js';
import { KLEID } from './figuren.js';
import { maleWagen } from './bild.js';

// Mitte der Ringstraße in Feldern, gegen den Uhrzeigersinn ab Osten. Im Süden führt sie über die Fahrgassen des Besucherparkplatzes, der Vorplatz am Stahltor gehört den Leuten (Test: liegt überall auf der Straße)
export const RING = [[465.9,259.5],[465.4,239.5],[464.2,214.5],[455.3,116.5],[454.2,109.5],[451.7,103.5],[447.6,97.5],[423.3,66.5],[419,61.8],[415.4,58.7],[411.5,56.6],[406.5,54.9],[358.5,42.6],[349.5,40.9],[340.5,40.5],[325.5,41.5],[298.5,41.6],[276.5,43.1],[220.5,55.7],[199.5,60.7],[192.5,63.1],[148.5,86.7],[143.6,89.8],[140,92.9],[136.9,96.6],[133.7,101.5],[111.4,140.5],[107.7,147.5],[105.6,153.5],[104.2,161.5],[97.6,211.5],[97,221.5],[101.1,261.5],[102.3,281.5],[102.5,316.5],[103.4,329.5],[103.8,349.5],[105.5,357.5],[116.3,392.5],[116.9,396.5],[116.3,399.5],[115.3,401.5],[108.4,410.4],[107,413],[106.8,414.5],[107.3,415.7],[108.4,416.5],[111.6,417.3],[142.5,417.5],[146.5,418],[149.2,418.9],[151.5,420.5],[153.5,423.7],[154.2,426.5],[155,433.4],[155.9,436],[156.9,437.5],[158.2,438.7],[160.7,439.8],[167.5,440.5],[392.5,440.4],[397.1,439.5],[400,437.5],[402.2,433.4],[404.5,424.2],[405.9,422.3],[408.8,421],[414.5,420.5],[472.5,420.5],[476.5,420.2],[479.3,419.5],[481.7,418.1],[483.3,416],[483.7,413.4],[482.9,410.5],[479.3,404.5],[461.6,380.5],[460,377.5],[459.3,374.5],[459.6,371.5],[462.2,363.5],[464.3,354.5],[465.4,346.5],[465.5,319.5],[466.5,301.5],[466.5,270.5],[466,260.5]];
const BAHN = bahnAus([...RING, RING[0]]), V = 6.5, HALT = 9, ID = 'sicherheit-streife-', MIT = 'sicherheit-streife-mit'; // Felder je Sekunde: 30 km/h · so viele Sekunden dauert der Blick aufs Tor
export const laenge = Math.round(BAHN.l * 1.28); // Meter
const ort = s => auf(BAHN, ((s % BAHN.l) + BAHN.l) % BAHN.l), vor = (a, b) => ((b - a) % BAHN.l + BAHN.l) % BAHN.l; // so weit ist es von a nach vorn bis b
/** Wo gehalten wird: je Notausgang die nächste Stelle auf dem Ring. Der zehnte liegt am Vorplatz, den sieht das Stahltor. */
export const TORE = Object.entries(ORTE).filter(([id]) => /^park\.notausgang-\d+$/.test(id)).map(([, o]) => {
  const [a, b, c, d] = o.rect; let s = 0, best = 1e9; for (let q = 0; q < BAHN.l; q += 1) { const p = ort(q), w = Math.hypot(Math.max(a - p.x, 0, p.x - c), Math.max(b - p.y, 0, p.y - d)); if (w < best - 1e-6) { best = w; s = q; } } return { name: o.name, s, weit: best };
}).filter(T => T.weit < 16).sort((a, b) => a.s - b.s);
const naechstes = s => TORE.reduce((a, b) => (vor(s, b.s) < vor(s, a.s) ? b : a));

let S = null, reise = null; // S: die zwei Wagen, solange man oben ist · reise: { nr, ziel, von } wer mitfährt
export const wagen = () => S; // Tests und Bilder
const neu = c => { const s0 = c.L.ms / 1000 * V * 0.8 % BAHN.l; S = [0, 1].map(nr => { const s = s0 + nr * BAHN.l / 2; return { nr, s, v: V, halt: 0, tor: naechstes(s), fertig: null, steht: 0, draussen: false, q: ort(s) }; }); };
const TUT = 'prüft einen Notausgang';
function steigAus(c, w, tut) { const f = F.figur(c.W, ID + w.nr); if (!f || w.draussen) return; const y = w.q.y + (Math.abs(w.q.dx) > 0.5 ? 1.5 : 0.6), x = w.q.x + (Math.abs(w.q.dx) > 0.5 ? 0.6 : 1.5); w.draussen = true; F.setze(f, 'park', x, y, { tut, als: { hand: 'lampe' } }); }
function steigEin(c, w) { const f = F.figur(c.W, ID + w.nr); if (f) f.lokal = null; w.draussen = false; }
const faehrtMit = c => c.kx()?.gerade?.().some(t => t.akt?.id === MIT);

function takt(c, dt) {
  if (!S || S.W !== c.W) { neu(c); S.W = c.W; }
  if (reise && !faehrtMit(c)) reise = null;
  const t = Math.min(0.25, dt / 1000), wir = (c.v?.st?.units || []).map(u => c.v.upos?.(u) ?? u), k = Math.floor(c.L.ms / 800);
  for (const w of S) {
    const f = F.figur(c.W, ID + w.nr), mit = reise?.nr === w.nr, nah = !mit && wir.some(p => Math.hypot(p.x - w.q.x, p.y - w.q.y) < 3.4), imWeg = !mit && wir.some(p => { const x = p.x - w.q.x, y = p.y - w.q.y, a = x * w.q.dx + y * w.q.dy; return a > 0 && a < 3 + w.v * 0.5 && Math.abs(y * w.q.dx - x * w.q.dy) < 1.4; });
    const redet = !!f?.lokal?.zu;
    if (w.halt > 0 || w.draussen) { // steht: am Notausgang oder bei der Familie
      w.v = 0; w.halt = Math.max(0, w.halt - t); if (redet || nah) w.halt = Math.max(w.halt, 2.5);
      if (w.halt || redet) continue; steigEin(c, w);
    }
    if (nah && w.v < 0.5) { w.steht += t; if (w.steht > 0.7) { w.steht = 0; w.halt = 5; steigAus(c, w, 'fährt Streife am Zaun'); c.blase?.({ x: w.q.x, y: w.q.y }, ['Na, Runde gedreht?', 'Hier außen ist es ruhiger, was?'][k % 2]); } } else w.steht = 0;
    const rest = vor(w.s, w.tor.s), soll = imWeg ? 0 : Math.min(V, Math.max(0.6, rest * 0.9)); w.v += Math.max(-14 * t, Math.min(4 * t, soll - w.v)); const d = Math.min(w.v * t, rest); w.s = (w.s + d) % BAHN.l; w.q = ort(w.s);
    if (rest - d < 0.05) { const T = w.tor; w.tor = TORE[(TORE.indexOf(T) + 1) % TORE.length]; w.halt = HALT; w.zuletzt = T; w.v = 0; if (mit) reise.da = T; steigAus(c, w, TUT); }
  }
  if (reise) { const { q } = S[reise.nr]; c.v.st.units.filter(u => reise.wer.includes(u.id)).forEach((u, i) => { const l = [0.35, -0.55, 0.35, -0.55, -0.1][i % 5], s = [-0.4, -0.4, 0.4, 0.4, 0][i % 5]; u.path = []; u.x = q.x + q.dx * l - q.dy * s; u.y = q.y + q.dy * l + q.dx * s - 0.3; }); }
}

// ---------- Wer fährt ----------
const LEUTE = [{ name: 'Harm', look: { haar: '#8A8F96' }, spruch: ['Zaun ist wie Ehe. Man geht jeden Tag einmal rundherum und freut sich, wenn er noch steht.', 'Neun Tore. Neunmal rütteln. Der Arm merkt sich das. Das zehnte macht das Stahltor, die haben auch Arme.', 'Achtzehnhundert Meter die Runde. Ich habe das in Urlauben umgerechnet. Es waren schöne.'] },
  { name: 'Imke', look: { haar: '#6B4A2A' }, spruch: ['Von innen sieht man den Park. Von hier außen sieht man, dass er fährt.', 'Der Wagen macht kein Geräusch. Die Rehe finden das unhöflich.', 'Sonnendach. Im Februar. Er lädt trotzdem, sagt die Anzeige. Ich glaube ihr.'] }];
const meiner = k => S?.find(w => ID + w.nr === k.f?.id), fall = k => { const L = park(k)?.lies('sicherheit'), n = L?.technik?.zaun?.meldungenHeute; return `${L?.ablaeufe?.length ? `Drinnen ist etwas: ${L.ablaeufe[0].name}. ` : ''}${n ? `${n === 1 ? 'Eine Meldung' : `${n} Meldungen`} vom Zaun heute. Es war ${n === 1 ? 'ein Ast' : 'jedes Mal ein Ast'}. ` : ''}`; };
const rede = L => [{ sagt: k => { const w = meiner(k), g = park(k)?.lies('sicherheit')?.alarmstufe; return `${fall(k)}${g && g !== 'gruen' ? 'Die Zentrale hat hochgestuft, wir fahren doppelt besetzt. ' : ''}${w?.zuletzt ? `${w.zuletzt.name}: geht auf, geht zu. So muss das. ` : ''}${L.spruch[Math.floor(k.l.min / 7) % 3]}`; }, wahl: [
  { text: 'Bis zum nächsten Tor mitfahren', wenn: k => !!meiner(k) && !k.s.in, sagt: k => `Hinten ist Platz. Festhalten müsst ihr euch nicht, dreißig fahren wir höchstens.`, tun: { aktivitaet: MIT } },
  { text: 'Wer kommt hier herein?', sagt: 'Keiner. Zwei Meter achtzig, Kameras, Sensoren. Hinaus kommt dafür jeder: Die Notausgänge gehen von innen immer auf, ohne Schlüssel.' },
  { text: 'Und nachts?', sagt: 'Dieselbe Runde, nur mit mehr Sternen. Und die Drohne sieht mit. Meistens ist es ein Reh.' }, { text: 'Gute Runde.' }] }];
export const fahrer = LEUTE.map((L, i) => ({ id: ID + i, name: L.name, zeigName: true, ohneMerk: true, nachts: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.dienst, ...L.look }, tag: [{ von: '05:30', weg: true }], rede: rede(L) }));
const steigZu = k => { const w = S?.slice().sort((a, b) => { const [x, y] = k.stehen()[0] ?? [0, 0]; return Math.hypot(a.q.x - x, a.q.y - y) - Math.hypot(b.q.x - x, b.q.y - y); })[0]; if (!w) return; steigEin(S, w); w.halt = 0; while (vor(w.s, w.tor.s) < 60) w.tor = TORE[(TORE.indexOf(w.tor) + 1) % TORE.length]; /* ein Stück soll es schon sein */ reise = { nr: w.nr, wer: [...k.team], weg: vor(w.s, w.tor.s), nach: w.tor }; };
const daneben = () => { const q = reise ? S[reise.nr].q : null; return q ? { versetze: { karte: 'park', at: [q.x - q.dy * 2, q.y + q.dx * 2] } } : {}; }; // ausgestiegen wird rechts, zum Feld hin
export const mitfahren = { id: MIT, form: 'dauer', name: 'Streife fahren', text: 'Kein Motor, nur Reifen. Links der Zaun, dahinter euer Park.', quer: true, haltung: 'steht', abKnopf: 'Hier aussteigen', min: 8, sek: 40,
  stand: () => (reise ? `${Math.round(S[reise.nr].v * 1.28 * 3.6)} km/h · noch ${Math.round(vor(S[reise.nr].s, reise.nach.s) * 1.28)} m bis ${reise.nach.name}` : ''),
  weit: (k, ms, lauf) => { if (!lauf.streife) { lauf.streife = true; steigZu(k); } return !reise || reise.da ? 1 : Math.min(0.99, 1 - vor(S[reise.nr].s, reise.nach.s) / Math.max(1, reise.weg)); },
  ende: k => { const T = reise?.nach; wirke({ ...daneben(), laune: 3, erholung: 2, zaehle: 'sicherheit-streife', sagt: `${T ? T.name : 'Das Tor'}: geprüft. Ihr habt mitgerüttelt. Es zählt trotzdem nur einmal.` }, k); }, abbruch: k => wirke({ ...daneben(), sagt: 'Der Wagen hält. Ihr steht draußen vor dem Zaun. Es ist sehr ruhig hier.' }, k) };

export default { id: 'sicherheit-streife', karten: ['park'], takt, geht() { S = null; reise = null; },
  boden(g, c) { for (const w of S ?? []) if (w.q.x > c.view.x0 - 4 && w.q.x < c.view.x1 + 4 && w.q.y > c.view.y0 - 4 && w.q.y < c.view.y1 + 4) maleWagen(g, c, { form: 'streife', px: w.q.x, py: w.q.y, wx: w.q.dx, wy: w.q.dy }); },
  blick(karte) { if (karte !== 'park' || !reise || !S) return null; const { q } = S[reise.nr]; return { x: q.x + q.dx * 2.5, y: q.y + q.dy * 2.5 + 2, zoom: 0.85 }; },
  licht: c => (S ?? []).filter(w => w.q.x > c.view.x0 - 8 && w.q.x < c.view.x1 + 8 && w.q.y > c.view.y0 - 8 && w.q.y < c.view.y1 + 8).map(({ q }) => [q.x + q.dx * 3.6, q.y + q.dy * 3.6, 3.4, [1, 0.95, 0.8], 0.9]) };
