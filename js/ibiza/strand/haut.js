// Ibiza-Welt, Paket „strand“: Haut mit Gedächtnis. Schatten schützt wirklich, Bräune hält über Tage, und was man in der Sonne anhatte, sieht man
// erst, wenn es ab ist. Creme gibt es genau einmal (strand-eingecremt), egal wer sie aufträgt. Kein DOM; maleHaut zeichnet kleine Rechtecke.
import { aktivVon, aendere, als, beende, jeder, leibVon, rufname, wahrnehmung, wirke } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { schirmOffen } from '../bild/schirme.js';
import { B, H, BITS } from './schatten.gen.js';

// ---------- Schatten ----------
const dach = Uint8Array.from(atob(BITS), c => c.charCodeAt(0));
let schirme = null; // Feld → Schirme, die es beschatten können
function schirmFelder() {
  schirme = new Map();
  for (const O of Object.values(ORTE)) if (O.map === 'out') for (const [x, y] of O.spots?.schirm || [])
    for (let b = Math.floor(y - 0.9); b <= y + 0.9; b++) for (let a = Math.floor(x - 0.9); a <= x + 0.9; a++) { const n = b * B + a; if (!schirme.has(n)) schirme.set(n, []); schirme.get(n).push([x, y]); }
  return schirme;
}
// Was hält an dieser Stelle der Außenkarte die Sonne ab? 'dach' (Baumkrone, Segel, Pergola, Vordach) | 'schirm' (nur solange er offen ist) | ''
export function schattenVon(L, x, y) {
  const n = Math.floor(y) * B + Math.floor(x);
  if (x >= 0 && x < B && y >= 0 && y < H && dach[n >> 3] & (1 << (n & 7))) return 'dach';
  return (schirme || schirmFelder()).get(n)?.some(q => Math.hypot(q[0] - x, q[1] - y) < 0.9 && schirmOffen(L, q[0], q[1])) ? 'schirm' : '';
}
export const sonnig = l => !!l.wetter?.schoen && l.min >= 600 && l.min < 1080; // dieselben Stunden wie die Sonne in basis.js

// ---------- Gedächtnis je Rüther: pakete.strand.haut[<rüther>] ----------
// { w: Woche, s: Sonne und n: Nässe beim letzten Mal, c: war eingecremt, b: Tag des letzten Brands, wo: vergessene Stelle, ab: { <was>: Stärke } }
const CREME = 'strand-eingecremt', BRAUN = 'strand-braun', STELLEN = ['Nase', 'Stirn', 'Ohr', 'Kinn'], STREIFEN = ['augen', 'kopf', 'band', 'tuch'], SICHTBAR = 12;
const fin = Number.isFinite, plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const clean = r => ({ haut: Object.fromEntries(Object.entries(plain(r?.haut) ? r.haut : {}).filter(([p, h]) => /^[a-z0-9-]{1,24}$/.test(p) && plain(h)).slice(0, 14).map(([p, h]) => [p, {
  ...Object.fromEntries(['w', 's', 'n', 'b'].filter(q => fin(h[q])).map(q => [q, h[q]])), c: !!h.c, wo: STELLEN.includes(h.wo) ? h.wo : '',
  ab: Object.fromEntries([...STREIFEN, 'fleck'].filter(q => fin(h.ab?.[q])).map(q => [q, Math.max(0, Math.min(60, h.ab[q]))])) }])) });
const haut = (s, wer = s.wer) => ((s.pakete.strand ||= clean()).haut[wer] ||= { c: false, wo: '', ab: {} });
const dazu = (h, was, n) => { h.ab[was] = Math.min(60, (h.ab[was] || 0) + n); };
const fleck = (s, wer = s.wer) => { const h = haut(s, wer); return h.ab.fleck >= SICHTBAR ? h.wo : ''; };
// Welche Streifen man gerade sieht: Was noch auf der Nase sitzt, verdeckt seinen eigenen Abdruck
export const streifen = (s, wer = s.wer) => { const { ab } = haut(s, wer), an = leibVon(s, wer).an; return STREIFEN.filter(q => ab[q] >= SICHTBAR && !(q === 'band' ? s.band !== 'ohne' : an[q])); };
export const tuchAbdruck = k => jeder(k, wer => dazu(haut(k.s, wer), 'tuch', 30)); // in der Sonne eingeschlafen (Paket liegen)
const schuppig = k => { const d = k.l.tag - (haut(k.s).b ?? -99); return d === 2 || d === 3; };

// ---------- Creme ----------
// Der eine Weg, sich selbst einzucremen (Tube, Liege). Zu zweit kommt sie überall hin, allein bleibt eine Stelle frei, und die wird rot
export const cremeText = k => `Faktor 50. ${k.team.length < 2 ? 'Allein. Irgendwo fehlt immer eine Stelle.' : 'Gegenseitig. Auch hinter den Ohren.'} Hält drei Stunden, im Wasser nicht.`;
// (als Daten, damit die Tasche sieht, dass es einen Körper trifft: „Für wen?“)
export const cremen = [{ zustand: { [CREME]: 180 }, ende: 'zimmer-oel', zaehle: CREME },
  k => jeder(k, wer => { const h = haut(k.s, wer); if (!fleck(k.s, wer)) h.wo = k.team.length < 2 ? STELLEN[Math.floor(k.rng() * STELLEN.length)] : ''; })];
export const lindere = [{ sonne: -25, laune: 2, dauert: 3 }, k => jeder(k, wer => { const h = haut(k.s, wer); delete h.b; delete h.ab.fleck; })]; // After-Sun: weniger rot, und in zwei Tagen pellt sich nichts

// ---------- Jede Urlaubsminute: was die Sonne seit dem letzten Mal hinterlassen hat ----------
function minute(k) {
  const s = k.s, woche = k.l.tag - k.l.wt, ohne = { nass: [], alt: [] };
  jeder(k, (wer, kw) => {
    const h = haut(s, wer), { sonne, nass } = s.werte, vor = h.n ?? nass, d = Math.max(0, sonne - (h.s ?? sonne));
    if (h.w !== woche) { if (h.w != null) { s.werte[BRAUN] *= 0.6 ** Math.max(1, (woche - h.w) / 7); h.ab = {}; h.wo = ''; } h.w = woche; } // neue Woche: Die Streifen sind weg, die Bräune verblasst
    let creme = aktivVon(s, wer).includes(CREME);
    if (d) {
      aendere(s, BRAUN, d * 0.5, kw);
      for (const q of ['augen', 'kopf']) if (s.an[q]) dazu(h, q, d);
      if (s.band !== 'ohne') dazu(h, 'band', d);
      if (creme && h.wo) dazu(h, 'fleck', d * 3); // dort ist keine Creme: volle Sonne
    }
    if (sonne >= 75) h.b = k.l.tag;
    if (creme && nass >= 75 && nass > vor + 1) { beende(kw, CREME); creme = false; } // nass geworden, nicht: noch nass vom letzten Bad
    if (creme) h.c = true;
    else if (h.c && nass <= vor) { h.c = false; if (!fleck(s, wer)) h.wo = ''; ohne[nass >= 40 ? 'nass' : 'alt'].push(wer); } // erst, wenn er wieder draußen ist
    h.s = sonne; h.n = nass;
  });
  if (!sonnig(k.l) || !(ohne.nass.length + ohne.alt.length)) return;
  // Reist Hildegard mit, cremt sie einmal am Tag nach, ungefragt. Sonst steht da, was zu tun ist
  const team = (k.leute || [k]).find(T => T.team.includes('hildegard'))?.team || [], sie = s.einmal['strand-hildegard-cremt'] === k.l.tag ? [] : [...ohne.nass, ...ohne.alt].filter(p => p !== 'hildegard' && team.includes(p));
  if (sie.length) wirke({ einmal: 'strand-hildegard-cremt', zustand: { [CREME]: 120 }, sagt: `Hildegard cremt ${sie.map(rufname).join(' und ')} nach. Ungefragt. Mit Spucke an der Nase.` }, { ...k, fuer: sie });
  for (const [art, t] of [['nass', 'Das Wasser hat die Creme abgewaschen. Nachcremen.'], ['alt', 'Die Creme lässt nach. Nachcremen oder Schatten.']]) { const l = ohne[art].filter(p => !sie.includes(p)); if (l.length) k.meld.push({ art: 'text', text: k.team.length > 1 ? `${l.map(rufname).join(', ')}: ${t}` : t }); }
}

// ---------- Was die anderen sagen ----------
const andererMit = (wer, f) => k => k.team.some(p => p !== wer && als(k.s, p, () => f(k))), gestreift = k => streifen(k.s).length > 0;
const guckt = (figur, sagt, wirkung, r = 3) => ({ figur, nah: [{ wenn: { zustand: 'strand-abdruck' }, r, sagt, wirkung }] });

export default {
  groessen: { [BRAUN]: { leib: true, bleibt: true, name: 'Bräune', start: 0 } }, // bleibt: auch nach Tagen ohne Spiel (minute lässt sie je Woche verblassen)
  zustaende: {
    [CREME]: { name: 'Eingecremt', art: 'gut', mal: { sonne: 0.3 }, erklaert: 'Creme drauf, die Sonne kommt kaum durch. Hält drei Stunden. Meer, Pool und Dusche waschen sie ab.', sprueche: { hildegard: ['Na also. Eingecremt.'], alle: ['Ich glänze. Aber mit Absicht.'] } },
    'strand-rosa': { name: 'Haut spannt', art: 'schlecht', wenn: { wert: { sonne: [45, 74.99] } }, sicht: { rot: 0.25 }, erklaert: 'Noch kein Brand, aber bald: ab in den Schatten, unter einen offenen Schirm, oder eincremen.', sprueche: { hildegard: ['Das spannt schon, das seh ich von hier.'], alle: ['Ist das warm oder bin das ich?'] } },
    'strand-getoent': { name: 'Getönt', art: 'gut', wenn: { wert: { [BRAUN]: [15, 44.99] } }, wirkt: { laune: 1 }, erklaert: 'Die erste Farbe ist da. Sie bleibt über Nacht und schützt ein wenig.' },
    'strand-gebraeunt': { name: 'Braun', art: 'gut', wenn: { wert: { [BRAUN]: 45 } }, wirkt: { laune: 2 }, erklaert: 'Richtig braun. Steht euch, und die Sonne braucht länger, bis es brennt. Verblasst mit jeder Woche.', sprueche: { ramona: ['Die Farbe behalte ich. Die ist bezahlt.'], christian: ['Braun werden ist das Einzige hier ohne Aufpreis.'] } },
    'strand-schuppig': { name: 'Haut pellt sich', art: 'schlecht', wenn: schuppig, wirkt: { laune: -1 }, erklaert: 'Der Brand von neulich geht ab, in Fetzen. In ein, zwei Tagen ist es vorbei. After-Sun gleich nach dem Brand verhindert das.', sprueche: { alle: ['Ich verliere mich. In Stücken.'], hildegard: ['Nicht dran zupfen!'], viktor: ['Schlangen machen das auch. Die gehen auch nicht ins Wasser.'] } },
    'strand-abdruck': { name: 'Streifen', wenn: gestreift, erklaert: 'Wo Brille, Hut, Bändchen oder Handtuch waren, ist es weiß geblieben. Wieder aufsetzen deckt es ab, sonst ist es nächste Woche weg.', sprueche: { christian: ['Das ist kein Streifen. Das ist eine Seitwärtsphase.'], micha: ['Ich trage Brille. Auch ohne.'], alle: ['Man sieht es kaum. Oder?'] } },
    'strand-fleck': { name: 'Stelle vergessen', art: 'schlecht', wenn: k => !!fleck(k.s), wirkt: { laune: -1 }, erklaert: 'Allein eingecremt, und genau da nicht: After-Sun hilft. Zu zweit cremen, dann passiert das nicht.', sprueche: { alle: ['Überall. Ich war überall. Fast.'] } },
  },
  on: { minute },
  nacht: [{ wenn: { wert: { sonne: 75 } }, wirkung: { erholung: -20, laune: -5, tagebuch: 'Mit Sonnenbrand geschlafen. Auf dem Rücken ging nicht, auf dem Bauch auch nicht.' } }],
  sprueche: [
    { wer: 'hildegard', wenn: andererMit('hildegard', gestreift), sagt: ['Junge, du siehst aus wie ein Zebra.', 'Man sieht genau, wo du nicht warst.'] },
    { wer: 'christian', wenn: andererMit('christian', gestreift), sagt: 'Du hast da einen Rand. Wie ein alter Bildschirm.' },
    { wer: 'viktor', wenn: andererMit('viktor', gestreift), sagt: 'Ist das ein Streifen oder ein Argument?' },
    { wer: 'ramona', wenn: andererMit('ramona', gestreift), sagt: 'Den Streifen kriegst du auf Raten weg.' },
    { wer: 'micha', wenn: andererMit('micha', gestreift), sagt: 'Dein Gesicht lädt noch.' },
  ],
  anhang: [
    guckt('gaeste-rentner', 'Da hatten Sie die Brille auf, gell? Schön.', { laune: 2 }),
    guckt('gaeste-kellner', 'Ich erkenne Sie wieder. An den Rändern.', { laune: 1, ruf: { personal: 1 } }),
    guckt('gaeste-familie', 'Mama, der Mann ist nicht fertig angemalt!', { laune: -2 }),
    guckt('familie-maita', 'Trägt man das jetzt so? Interessant.', { laune: -2 }),
    { figur: 'gaeste-englaender', nah: [{ wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'One of us! One of us!', wirkung: k => { // sie erkennen den roten Kollegen: Bier gibt es dazu, das Schulterklopfen auch
      wirke({ gib: { dosenbier: 1 }, ruf: { englaender: 2 }, sagt: 'Er klopft dir auf die Schulter. Genau auf den Brand. Aua.' }, k); wirke({ erholung: -3, laune: -3, effekt: { art: 'ruft', gruppe: true, text: 'AUA!' } }, k); } }] },
    { figur: 'familie-hildegard', nah: [{ wenn: { draussen: true, schatten: false, wetter: 'schoen', zeit: ['10:00', '17:00'], ohne: CREME, wert: { sonne: 30 } }, r: 4, kommt: true, sagt: 'Halt still. Die Ohren auch.', wirkung: { zustand: { [CREME]: 120 }, sagt: 'Hildegard hat dich eingecremt. Gefragt hat sie nicht.' } }] },
  ],
};

// ---------- Auf der Figur (welt.js anFigur, Mitte 0/0, 28 px): dünn über dem Foto, das Gesicht bleibt es selbst ----------
const HELL = 'rgba(255,238,218,', ORT = { Nase: [-2, 0, 4, 4], Stirn: [-5, -10, 9, 4], Ohr: [8, -3, 4, 6], Kinn: [-4, 8, 8, 4] };
export function maleHaut(g, s, u) {
  if (u.down) return;
  als(s, u.id, () => {
    const rot = wahrnehmung(s).rot, braun = (s.werte[BRAUN] || 0) / 100, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (braun > 0.1) R(`rgba(158,78,22,${Math.min(0.3, braun * 0.42).toFixed(2)})`, -12, -12, 24, 24);
    if (rot) R(`rgba(229,84,60,${(0.4 * rot).toFixed(2)})`, -12, -12, 24, 24);
    const da = streifen(s), a = `${Math.min(0.5, 0.28 + braun * 0.25 + rot * 0.12).toFixed(2)})`;
    if (da.includes('augen')) { R(HELL + a, -10, -1, 8, 5); R(HELL + a, 2, -1, 8, 5); R(HELL + a, -2, 0, 4, 2); } // auf Augenhöhe des Fotos
    if (da.includes('kopf')) R(HELL + a, -12, -12, 24, 5);
    if (da.includes('tuch')) for (const y of [3, 7]) R(HELL + a, -12, y, 24, 2);
    if (da.includes('band')) R(HELL + a, 10, 9, 5, 3);
    const wo = ORT[fleck(s)];
    if (wo) R('rgba(214,52,40,.6)', ...wo);
    if (aktivVon(s).includes('strand-schuppig')) for (const [x, y] of [[-8, -8], [3, -10], [6, -1], [-9, 3], [1, 6], [-3, -3]]) R('rgba(255,246,236,.8)', x, y, 2, 2);
  });
}
// Hautfarbe für gemalte Arme und Beine (sitzen, liegen)
export const hautFarbe = (s, wer) => { const w = leibVon(s, wer).werte; return w.sonne >= 75 ? '#EC7B62' : w[BRAUN] >= 45 ? '#C08A5E' : w[BRAUN] >= 15 ? '#E2AE84' : '#F6C9A8'; };
