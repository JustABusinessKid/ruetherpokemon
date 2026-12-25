// Ibiza-Welt, Paket „fahndung“: Kennungen, eigener Teil im Spielstand (k.s.pakete.fahndung) und was alle Dateien des Pakets fragen: Wer wird
// gesucht, wer ist getarnt, was steht noch offen in der Akte. Kein DOM.
import * as K from '../kern.js';

export const F = n => `fahndung-${n}`, B = n => `ibiza-welt/fahndung/${n}`;
export const FALCO = F('falco'), ATEMPAUSE = F('atempause'), VERKLEIDET = F('verkleidet'), GEMELDET = F('gemeldet'), SPUR = F('falsche-spur'), FEHLALARM = F('fehlalarm'), GEWAHRSAM = F('gewahrsam'), WACKLIG = F('wacklig'), KAUTION = F('kaution'), SOZIAL = F('sozialdienst');
export const HAFT = F('haft'); // Merker für andere Pakete: wer gerade sitzt, mit Komma
export const ZELLE = 'personal.vernehmung', BUERO = 'personal.security';
export const wann = l => l.tag * 1440 + Math.floor(l.min); // Zeitpunkt wie in der Akte, in Urlaubsminuten

// ---------- Spielstand ----------
// kleid: { <rüther>: was er anhatte, als ihn zuletzt jemand bei etwas sah } · bild: Phantombild { wer, nase, gemalt: { was, bis }, ab: { <kopie>: tag } }
// haft: { wen, grund, schritt: 'verhoer' | 'urteil' | 'arrest' | 'flucht', last, da, runden, bis, punkte } · bank: { wen, last, bis } (gefasst, während man andere steuerte)
// merk: { <rüther>: { von, tag, n, gesagt } } (wer ihn verpfiffen hat) · treu: { <rüther>: n } · busse: { <rüther>: Zeitpunkt } (bis dahin abgegolten)
// sozial: { wer: [], n, von, tag } · kaution: { sats, tag } · um: { <ding>: ms, ab dann steht es wieder } · bereit: { <ding>: 1 } (günstig hingestellt) · gemeldet: { ort, ab } · still: so lange (ms) macht keiner einem Vorwürfe · reihe: { tag, auf } (Gegenüberstellung)
const kenn = v => typeof v === 'string' && /^[a-z0-9][a-z0-9-]{1,47}$/.test(v), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const zahl = (v, a, b, d = null) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d); // Zeiten und Strafpunkte, wie sie sind
const gz = (v, a, b, d = null) => zahl(typeof v === 'number' ? Math.round(v) : v, a, b, d);
const TAG = 1e7, leute = v => (Array.isArray(v) ? v.filter(kenn).slice(0, 8) : []);
const karte = (v, fn, n = 12) => Object.fromEntries(Object.entries(obj(v)).filter(([id]) => kenn(id)).slice(0, n).map(([id, x]) => [id, fn(x)]).filter(([, x]) => x != null));
export const GEMALT = ['bart', 'brille', 'haare', 'englaender'], SCHRITTE = ['verhoer', 'urteil', 'arrest', 'flucht'];
export function clean(raw) {
  const r = obj(raw), out = { kleid: karte(r.kleid, x => (typeof x === 'string' ? x.slice(0, 200) : null)), merk: karte(r.merk, x => (kenn(x?.von) && gz(x.tag, -TAG, TAG) != null ? { von: x.von, tag: gz(x.tag, -TAG, TAG), n: gz(x.n, 1, 99, 1), gesagt: !!x.gesagt } : null)),
    treu: karte(r.treu, x => gz(x, 0, 99)), busse: karte(r.busse, x => gz(x, -TAG * 1440, TAG * 1440)), um: karte(r.um, x => zahl(x, 0, 9e15), 60), bereit: karte(r.bereit, x => gz(x, 1, 1), 60) };
  const b = obj(r.bild); if (kenn(b.wer)) out.bild = { wer: b.wer, nase: gz(b.nase, 0, 3, 0), ab: karte(b.ab, x => gz(x, -TAG, TAG)), ...(GEMALT.includes(b.gemalt?.was) && zahl(b.gemalt.bis, 0, 9e15) != null && { gemalt: { was: b.gemalt.was, bis: zahl(b.gemalt.bis, 0, 9e15) } }) };
  const h = obj(r.haft); if (leute(h.wen).length && SCHRITTE.includes(h.schritt)) out.haft = { wen: leute(h.wen), grund: String(h.grund || '').slice(0, 80), schritt: h.schritt, last: zahl(h.last, 0, 200, 10), da: !!h.da, runden: gz(h.runden, 0, 3, 0), bis: zahl(h.bis, 0, 9e15, 0), punkte: karte(h.punkte, x => zahl(x, 0, 200)) };
  const z = obj(r.bank); if (leute(z.wen).length) out.bank = { wen: leute(z.wen), last: zahl(z.last, 0, 200, 10), bis: zahl(z.bis, 0, 9e15, 0) };
  const o = obj(r.sozial); if (leute(o.wer).length && gz(o.n, 1, 6) && gz(o.tag, -TAG, TAG) != null) out.sozial = { wer: leute(o.wer), n: gz(o.n, 1, 6), von: gz(o.von, 1, 6, 6), tag: gz(o.tag, -TAG, TAG) };
  const g = obj(r.kaution); if (gz(g.sats, 1, 5000) && gz(g.tag, -TAG, TAG) != null) out.kaution = { sats: gz(g.sats, 1, 5000), tag: gz(g.tag, -TAG, TAG) };
  const m = obj(r.gemeldet); if (typeof m.ort === 'string' && zahl(m.ab, 0, 9e15) != null) out.gemeldet = { ort: m.ort.slice(0, 60), ab: zahl(m.ab, 0, 9e15) };
  if (gz(r.reihe?.tag, -TAG, TAG) != null) out.reihe = { tag: gz(r.reihe.tag, -TAG, TAG), auf: kenn(r.reihe.auf) ? r.reihe.auf : '' };
  if (r.einzug === true) out.einzug = true;
  if (zahl(r.still, 0, 9e15)) out.still = zahl(r.still, 0, 9e15);
  return out;
}
export const mein = k => (k.s.pakete.fahndung ||= clean(null));

// ---------- Wer wird gesucht ----------
export const wertVon = (s, wer) => K.leibVon(s, wer).werte.fahndung || 0;
export const alleVon = k => (k.alle?.length ? k.alle : k.team.length ? k.team : [k.s.wer]);
export const sitzt = (k, w) => [mein(k).haft, mein(k).bank].some(h => h?.wen.includes(w)); // schon gefasst
export const heiss = (k, wen = k.team) => Math.max(0, ...wen.map(w => wertVon(k.s, w))); // der Meistgesuchte von denen, die hier stehen
export const nur = (k, wen) => ({ ...k, fuer: [].concat(wen) });                          // dieselbe Wirkung, aber nur für diese (die Meldungen bleiben in k)
export const senke = (k, n, wen = K.ziele(k)) => K.wirke({ fahndung: -n }, nur(k, wen));
export const setzeAuf = (k, wen, n) => { for (const w of [].concat(wen)) if (wertVon(k.s, w) > n) K.wirke({ setze: { fahndung: n } }, nur(k, w)); };
export const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export const namen = l => und(l.map(K.rufname));

// ---------- Verkleiden ----------
// Was einer anhat, ohne das, was er in der Hand hält. Gemerkt wird es, sobald ihn jemand bei etwas sieht: Wer danach anders aussieht, wird nicht erkannt
const anzug = s => Object.entries(s.an).filter(([platz]) => platz !== 'hand').map(([platz, d]) => `${platz}:${d}`).sort().join('|');
export const gesehen = (k, wen) => { for (const w of wen) mein(k).kleid[w] = K.als(k.s, w, () => anzug(k.s)).slice(0, 200); };
export const tarnung = (k, wer = k.s.wer) => K.als(k.s, wer, () => {
  if (K.traegt(k.s, { tag: 'kittel' })) return 'Kittel';
  if (K.traegt(k.s, { tag: 'sonnenschutz' }) && K.traegt(k.s, { tag: 'sonnenbrille' })) return 'Hut und Sonnenbrille';
  const alt = k.s.pakete.fahndung?.kleid?.[wer], neu = anzug(k.s);
  return alt != null && neu && neu !== alt ? 'andere Kleidung' : '';
});

// ---------- Akte ----------
// Was die Security weiß (gesehen) und was noch nicht abgegolten ist
export const offene = (k, wen) => k.s.akte.filter(T => T.zeuge && T.wer.some(w => wen.includes(w) && T.tag * 1440 + T.min > (mein(k).busse[w] ?? -Infinity)));
export const abgegolten = (k, wen) => { for (const w of [].concat(wen)) mein(k).busse[w] = wann(k.l); };

// Steht unter jedem Phantombild: alle Wege, die Fahndung zu senken
export const KLEINGEDRUCKT = 'Klein darunter: „Die Suche ruht, 1. wenn der Gesuchte anders aussieht als zuletzt (umziehen, Kittel oder Hut mit Sonnenbrille). 2. wenn er sich beim Personal entschuldigt. 3. mit der Zeit, am schnellsten im eigenen Zimmer oder in einem guten Versteck. 4. wenn es ein anderer war. 5. wenn er sich bei der Security freiwillig zu Sozialstunden meldet. Die Akte liegt im Security-Büro am Personalgang und ist kein Notizblock.“';
