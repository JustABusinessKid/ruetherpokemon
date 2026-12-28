// Ibiza-Welt: der Wind. Nur aus Tagesnummer, Uhrzeit und Wetter gerechnet: Beide Spieler und jeder Neustart haben denselben.
// L.wind = { st: 0 still | 1 leicht | 2 windig | 3 stürmisch, kraft: 0..1, x, y: dorthin weht es (Länge 1), name, aus: 'Westen' }
// Vormittags frischt er auf, am frühen Nachmittag ist er am stärksten, abends schläft er ein. Die Stufe folgt dem Tagesgang ohne die Böen (sonst flackerte die
// Flagge). Der Sandsturm (Ereignis des Pakets weltlauf) macht seinen Tag zum Sturmtag und ist dessen Spitze. Was heute noch kommt, steht am Morgen fest:
// windTag (Vorhersage), boeen und geweht (welche Bö wann was mitnimmt).
import { REG, TAG1, rnd, hashStr, hhmm } from './kern.js';
import { ereignisZeiten } from './uhr.js'; // uhr.js liest umgekehrt windVon: beide rufen sich erst zur Laufzeit

const H = hashStr('wind'), NAME = ['windstill', 'leichter Wind', 'windig', 'stürmisch'], AB = [0.18, 0.45, 0.75], clamp = x => Math.max(0, Math.min(1, x));
const AUS = ['Westen', 'Nordwesten', 'Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten'];
const stufe = kraft => AB.filter(a => kraft >= a).length;
let fach = {}, zwang = null;
export const setzeWind = w => { zwang = w; fach = {}; }; // nur Prüfung und Vorschau: { art: 0..3, r: 0..7 (Woher, wie AUS) } | null
// >>> ibiza:chaos  Warum: Sturm kommt auch ohne Sand, im Plan eines anderen Pakets oder selbst ausgelöst. sturm: true am Ereignis = solange es läuft, stürmt es
let sturmE = { stand: -1, liste: [] };
function stuerme(tag) {
  if (sturmE.stand !== REG.stand) sturmE = { stand: REG.stand, liste: [...REG.ereignisse.values()].filter(E => E.sturm || E.id === 'weltlauf-sandsturm') };
  return sturmE.liste.flatMap(E => ereignisZeiten(E, tag).map(z => ({ von: z.von, bis: z.bis, sand: !E.sturm, r: E.sturm ? 6 : null /* Gewitter kommen vom Meer: aus Süden */ }))); // davor und danach ist es an einem Sturmtag nur windig, am Sandsturmtag stürmisch
}
// <<<
function tagDaten(tag) { // je Urlaubstag einmal
  const Z = stuerme(tag), sk = Z.map(z => `${z.von}-${z.bis}`).join();
  if (fach.tag === tag && fach.stand === REG.stand && fach.sk === sk) return fach;
  const sand = Z.length ? Z : null, x = rnd(tag, H), r = zwang?.r ?? Z.find(z => z.r != null)?.r ?? Math.floor(rnd(tag, H, 1) * 8), w = r * Math.PI / 4;
  return (fach = { tag, stand: REG.stand, sk, sand, r, x: Math.cos(w), y: Math.sin(w), grund: zwang ? [0.12, 0.32, 0.46, 0.66][zwang.art] : x > 0.98 || Z.some(z => z.sand) ? 0.66 : x > 0.78 || sand ? 0.42 + rnd(tag, H, 2) * 0.08 : x > 0.26 ? 0.32 : 0.12, vor: null }); // Sturm (jeder zehnte Tag, etwa vier Stunden um halb drei), windiger (jeder fünfte, fünf bis acht Stunden), normaler, ruhiger Tag
}
function grund(D, min) {
  const u = (min - 330) / 1140, k = D.grund * (0.5 + 0.7 * Math.sin(Math.PI * clamp((u - 0.1) / 0.75)));
  return D.sand?.some(z => min >= z.von && min < z.bis) ? 1 : k;
}
export function windVon(tag, min, wetter = {}) {
  const D = tagDaten(tag), k = wetter.boe ?? clamp(grund(D, min) + (wetter.gewitter ? 0.35 : wetter.regen ? 0.18 : 0)) /* boe: Das Gewitter bestimmt selbst, wann die Luft steht und wann sie kommt */, st = stufe(k);
  return { st, kraft: clamp(k + 0.06 * Math.sin(min / 7 + tag) + 0.05 * Math.sin(min / 2.3 + tag * 3)), x: D.x, y: D.y, name: NAME[st], aus: AUS[D.r] };
}
// Vorhersage: { st: stärkste Stufe, ab: ab wann es windig ist (null = heute nicht), bis, sturm: [von, bis] | null, aus, nach, boeen: [{ min, st }] }. Eine Bö etwa alle dreiviertel Stunde,
// die erste frühestens eine halbe Stunde, nachdem es windig wurde: So lange hängt die gelbe Flagge schon
export function windTag(tag) {
  const D = tagDaten(tag);
  if (D.vor) return D.vor;
  let st = 0, ab = null, bis = null, sturm = null;
  for (let m = 330; m < TAG1; m += 5) { const s = stufe(grund(D, m)); st = Math.max(st, s); if (s >= 2) { ab ??= m; bis = m; } if (s > 2) sturm = [sturm?.[0] ?? m, m]; }
  const boeen = [];
  if (ab != null) for (let m = ab + 30, i = 0; m < bis; m += 45, i++) { const min = Math.round(m + rnd(tag, H, 20 + i) * 30); if (min < bis) boeen.push({ min, st: stufe(grund(D, min)) }); }
  return (D.vor = { st, ab, bis, sturm, aus: AUS[D.r], nach: AUS[(D.r + 4) % 8], boeen });
}
// Welche Bö nimmt das Ding key zwischen von (ausgeschlossen) und bis mit? mal: wie locker es liegt, ab: Böen darunter hält es aus → { min, st } | null
export function geweht(key, tag, von, bis, mal = 1, ab = 2) {
  const h = hashStr(key);
  return windTag(tag).boeen.find((b, i) => b.st >= ab && b.min > von && b.min <= bis && rnd(tag, h, i) < mal * (b.st > 2 ? 0.45 : 0.2)) || null;
}
const rund = min => hhmm(Math.round(min / 15) * 15);
export function windBericht({ tag, min, wetter }) { // was heute noch kommt, nicht, was schon vorbei ist
  const V = windTag(tag), S = V.sturm && min <= V.sturm[1] ? V.sturm : null;
  if (V.ab == null) return V.st ? `Leichter Wind aus ${V.aus}. Handtücher bleiben liegen, Hüte auch.` : `Windstill.${wetter.schoen && min < 960 ? ' Es wird heiß, und keiner fächelt.' : ''}`;
  if (min > V.bis) return 'Der Wind hat sich gelegt.';
  const gw = S && tagDaten(tag).sand?.find(z => z.r != null); // das geplante Gewitter (chaos-sturm)
  return `Wind aus ${V.aus}, ${min < V.ab ? `ab etwa ${rund(V.ab)}` : `noch bis etwa ${rund(V.bis)}`}${gw ? (min < gw.von ? `, gegen ${rund(gw.von + 20)} Gewitter` : ', gerade Gewitter') : S ? (min < S[0] ? `, gegen ${rund(S[0])} Sturm` : ', gerade Sturm') : ''}. Was nicht beschwert ist, liegt abends im ${V.nach}.`;
}
