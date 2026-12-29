// Park-Welt, Paket „besucher“: was sich zwischen der Gruppe und den Gästen tut. Antippen, mitkommen lassen, Beschwerden mit Frist, Zurufe, dazu drei feste Bekannte in der Menge:
// der Ordner im Gedränge, die Klasse von Frau Wiese (Montag bis Freitag) und die zwei, auf die abends der Bus wartet. Geredet wird in ./reden.js.
import { rnd, hashStr, wirke } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { parkuhr } from '../simwelt.js';
import { A, VORP } from '../sim/gaeste/netz.js';
import { geo, in_, neueGruppe, kopf, schicke, losVon, setzeAuf, setzeWeg, querfeldein, zielVon, treffer, wurf, richte, KIND, DRAUSSEN } from './menge.js';
import { gespraech, stand, thema, fakten, erledigt, FRIST } from './reden.js';

const H = hashStr('besucher-leben'), ENG = 13, NAH = 5; // so weit reicht der Finger: Wer weiter weg tippt, will gehen und nicht reden
const WESTE = { hemd: '#E8852E', hose: '#28282F', haut: '#EDB48E', haar: '#3A2A1E', hut: 'kappe', brille: false, kurz: false, rot: 0, hand: null }, LEHRERIN = { hemd: '#3C6E47', hose: '#2B3A55', haut: '#F6C9A8', haar: '#B9B4AC', hut: false, brille: true, kurz: false, rot: 0, hand: 'klemmbrett' };
export const ORDNER = 'Ordner', WIESE = 'Frau Wiese', NACHZUEGLER = 'Reihe sieben';
// Wo die Klasse um welche Uhrzeit steht, und auf welchem Platz die beiden aus dem Bus geblieben sind
export const KLASSE = [[570, 'Kesselplatz'], [660, 'Hansaplatz'], [750, 'Tempelplatz'], [840, 'Dorfplatz'], [930, 'Kesselplatz'], [990, null]], BUS = [1110, 1245], BUSPLATZ = ['Hansaplatz', 'Tempelplatz', 'Dorfplatz', 'Kesselplatz'];
export const klasseWo = (P, p) => (P.wochentag < 5 && p.klasse !== P.tag ? KLASSE.reduce((w, [ab, wo]) => (P.minute >= ab ? wo : w), null) : null), busWo = P => (P.minute >= BUS[0] && P.minute < BUS[1] ? BUSPLATZ[Math.floor(rnd(P.tag, 1, H) * BUSPLATZ.length)] : null);
const TREFF = n => ORTE[`park.${n.toLowerCase()}`]?.spots.treff?.[0], abVon = new Map(A.map((a, i) => [a.n, i]));
let MITTE = null; // je Abschnitt die Stelle, an der jemand auf einen wartet: der Treffpunkt des Platzes, auf Wegen der Laufweg nahe der Mitte
export function mitte(ab) {
  if (!MITTE) { MITTE = new Map(); for (const l of geo().kacheln.values()) for (const q of l) { const t = TREFF(A[q.ab].n), [mx, my] = t || A[q.ab].m, d = Math.hypot(q.x - mx, q.y - my), b = MITTE.get(q.ab); if (!b || d < b.d) MITTE.set(q.ab, { ab: q.ab, x: t ? mx : q.x, y: t ? my : q.y, d }); } }
  return MITTE.get(ab);
}

// ---------- Antippen ----------
const alle = M => [...(M.schlangen?.values() || []), ...(M.haus?.reihen || [])];
/** Wer in der Schlange steht, gehört zu keiner Gruppe mehr: Für das Gespräch bekommt der Kopf eine, die sich merkt, worüber geredet wurde */
export const ausReihe = (M, S, k) => (k.g ||= { nr: k.nr, art: k.klein || rnd(k.nr, 2, H) < 0.5 ? 'familie' : 'paar', koepfe: [k, k], ab: S.ziel?.ab ?? -1, ziel: S.ziel?.name ? S.ziel : null, reihe: { typ: S.typ, id: S.id, bahn: S.ziel?.name }, S, z: 'reihe', get x() { return k.x; }, get y() { return k.y; } });
const nameVon = g => g.sonder || (g.beschwerde ? 'Beschwerde' : g.art === 'familie' ? 'Familie' : g.art === 'paar' ? 'Paar' : 'Freunde');
export function tipp(M, x, y, k, u, frei) {
  if (!u) return null; const weit = g => Math.hypot(g.x - u.x, g.y - u.y) < NAH || g.sonder || g.beschwerde; let t = treffer(M.gruppen.filter(g => g.z !== 'weg' && weit(g)), x, y);
  for (const S of alle(M)) { const q = treffer([{ koepfe: S.leute.filter(weit) }], x, y); if (q && (!t || q.d < t.d)) t = { g: ausReihe(M, S, q.k), k: q.k, d: q.d }; }
  if (!t) return null; const { g } = t; if (!g.folgt && g.z !== 'reihe') { g.halt = M.takt + 9000; g.spricht = M.takt + 60_000; } // er hat gesehen, dass man zu ihm will
  return [{ p: { id: 'besucher-gast', name: nameVon(g), get rede() { return gespraech(M, g, k, tu(M, frei, k)).rede; } }, x: t.k.x, y: t.k.y, d: t.d }];
}

// ---------- Was Antworten auslösen ----------
const heraus = (M, g) => { // aus der Schlange: der Kopf und sein Nachbar gehen zusammen
  const [k] = g.koepfe, da = M.gruppen.find(q => q.koepfe.includes(k)); if (da) return da; const l = g.S.leute, i = l.indexOf(k); if (i < 0) return null;
  const n = neueGruppe(M, 'paar'); n.koepfe = l.splice(i, l.length > i + 1 ? 2 : 1); n.koepfe.forEach((q, j) => { q.seit = j ? 0.35 : -0.35; q.hinten = 0; q.g = null; }); Object.assign(n, { x: k.x, y: k.y, dank: g.dank, thema: g.thema, quer: 0 }); M.gruppen.push(n); return n;
};
export const tu = (M, frei, k) => ({
  hin(g, name, eilt = false) {
    const Z = zielVon(name); if (g.z === 'reihe') { g = heraus(M, g); if (!g) return; } g.halt = 0; g.fest = null; g.folgt = null; g.wartet = true;
    if (M.haus) return M.haus.hinaus?.(g); if (Z && !schicke(M, g, Z, frei, eilt)) losVon(M, g, frei, g.x, g.y, Z);
  },
  // „Kommt mit“: Sie laufen der Gruppe nach, der Weg liegt als Punkte auf dem Boden (Wegweiser des Rahmens, Merker ziel-ort)
  folge(g, name, was) {
    for (const q of M.gruppen) if (q.folgt && q !== g) { q.folgt = null; q.fest = null; } const Z = name === 'Stahltor' ? { name, ort: 'park.tor', x: 280.5, y: 386 } : zielVon(name) /* dort steht abends der Busfahrer */, T = Z.key && geo().tuer.get(Z.key);
    g.halt = 0; g.fest = true; g.dann = null; g.folgt = { Z, x: Z.x ?? T.x, y: Z.y ?? T.y, was, ab: M.takt, ort: Z.ort || `park.${Z.key}` }; k.s.flags['ziel-ort'] = g.folgt.ort;
  },
});
/** Je Bild: die Mitläufer hinter der Gruppe her. Liefert die Gruppe, die eben angekommen ist oder aufgibt: { g, da } */
export function mitlaufen(M, u, dt, frei) {
  for (const g of M.gruppen) { const f = g.folgt; if (!f) continue; const a = g.pts.at(-1), d = Math.hypot(u.x - g.x, u.y - g.y);
    if (!f.spur) { f.spur = true; setzeWeg(g, querfeldein(frei, g.x, g.y, u.x, u.y) || [[g.x, g.y], [u.x, u.y]]); g.quer = 0; g.hb = g.hbZiel = 1; g.z = 'geht'; } else if (Math.hypot(u.x - a[0], u.y - a[1]) > 0.6) { const i = Math.max(0, g.pts.length - 60), l0 = g.l[i], s = g.s; setzeWeg(g, [...g.pts.slice(i), [u.x, u.y]], s - l0); }
    const abstand = g.laenge - 1.3 - g.s; if (abstand > 0) g.s += Math.min(abstand, (3 + abstand * 1.2) * dt / 1000);
    if (Math.hypot(u.x - f.x, u.y - f.y) < 4.5 && d < 9) { g.folgt = null; g.fest = null; return { g, f, da: true }; }
    if (d > 26 || M.takt - f.ab > 300_000) { g.folgt = null; g.fest = null; return { g, f, da: false }; } }
  return null;
}
export function angekommen(M, { g, f, da }, frei, c) { // c = Kontext der Bildschicht
  const k = c.kx(); if (k.s.flags['ziel-ort'] === f.ort) delete k.s.flags['ziel-ort'];
  if (!da) { stand(k).heute.murren++; g.thema = 'lob'; g.murrt = true; c.blase(g, 'Weg ist er. Typisch.'); }
  else {
    const p = stand(k); if (f.was === 'klasse') p.klasse = parkuhr(k)?.tag ?? 0; if (f.was === 'bus') p.bus.was = 'da'; erledigt(g, f.was, f.was === 'klasse' || f.was === 'bus' ? 8 : 4)(k);
    c.blase(g, { klasse: 'Alle da. Elf, zwölf. Danke!', bus: 'Herr Lüders! Wir haben den Bus gefunden!', wc: 'Keine Sekunde zu früh.' }[f.was] || 'Da ist es ja. Danke!');
    if (f.Z.key) { if (!schicke(M, g, f.Z, frei)) losVon(M, g, frei, g.x, g.y, f.Z); } else { g.sonder = null; g.ab = VORP; g.draussen = true; g.ziel = zielVon('Ausgang'); g.eilt = true; setzeWeg(g, [[g.x, g.y], ...DRAUSSEN.bus.slice(1)]); g.z = 'geht'; } // durch die Drehkreuze zum Bus
  }
  c.fertig(k);
}

// ---------- Je Parkminute: wer dasteht, weil er dastehen soll ----------
function stelle(M, frei, sonder, ab, bau, sofort) { // steht schon da, geht hin oder kommt ins Bild gelaufen, nie aus dem Nichts
  const da = M.gruppen.find(g => g.sonder === sonder); if (da) { if (!da.folgt && da.soll !== ab) { da.soll = ab; if (da.ab !== ab) schicke(M, da, zielVon(A[ab].n), frei); da.fest = true; } return; }
  const q = mitte(ab); if (!q || !in_(M.um, q.x, q.y)) return; let von = [q];
  if (!sofort && in_(M.view, q.x, q.y, 1.5)) { von = []; for (const l of geo().kacheln.values()) for (const z of l) if (in_(M.um, z.x, z.y) && !in_(M.view, z.x, z.y, 1.5)) von.push(z); von.sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y)); }
  for (let i = 0; i < von.length; i += 1 + (von.length >> 3)) { // höchstens acht Versuche
    const s = von[i], g = setzeAuf(M, frei, s.ab, s.x, s.y, zielVon(A[ab].n), 'paar'); if (!g) continue; const l = s !== q && querfeldein(frei, s.x, s.y, q.x, q.y); if (s !== q && !l) { M.gruppen.pop(); continue; }
    bau(g); Object.assign(g, { sonder, soll: ab, ab, fest: true, quer: 0, z: l ? 'geht' : 'steht', bis: Infinity, mx: q.x, my: q.y }); if (l) setzeWeg(g, l); richte(M, g, frei, null, 0, true); return;
  }
}
const weg = (M, sonder) => { const g = M.gruppen.find(g => g.sonder === sonder); if (g && !g.folgt) { g.fest = null; g.sonder = null; g.bis = 0; } };
/** Die drei Bekannten; e = { frei, u, sofort }. Auch gefragt, wenn sich der Ausschnitt bewegt: Wer auf dem Platz steht, steht schon da, wenn er ins Bild kommt */
export function sonderleute(M, k, G, e) {
  const P = parkuhr(k), p = stand(k); if (!P) return;
  // Ordner: wo die Ampel gelb oder rot ist oder die Zentrale gesperrt hat, der nächste solche Abschnitt im Bild
  const eng = G.abschnitte.filter(a => a.nr !== VORP && (a.ampel !== 'gruen' || a.sperre !== 'frei') && mitte(a.nr) && in_(M.um, mitte(a.nr).x, mitte(a.nr).y)).sort((a, b) => Math.hypot(mitte(a.nr).x - e.u.x, mitte(a.nr).y - e.u.y) - Math.hypot(mitte(b.nr).x - e.u.x, mitte(b.nr).y - e.u.y))[0];
  if (eng) stelle(M, e.frei, ORDNER, eng.nr, g => { g.art = 'paar'; g.koepfe = [kopf(M, WESTE, false)]; }, e.sofort); else weg(M, ORDNER);
  const kl = klasseWo(P, p); if (kl && !G.raeumung?.laeuft) stelle(M, e.frei, WIESE, abVon.get(kl), g => { g.art = 'klasse'; g.v = 1.5; g.koepfe = [kopf(M, LEHRERIN, false, 0, 0), ...Array.from({ length: 12 }, (_, i) => { const q = kopf(M, null, true, i % 2 ? 0.45 : -0.45, 0.9 + 0.62 * Math.floor(i / 2)); q.fig.def = { look: { ...KIND[i % KIND.length], hut: 'kappe', hand: null } }; return q; })]; }, e.sofort); else weg(M, WIESE);
  if (p.bus.tag !== P.tag) p.bus = { tag: P.tag, was: '' }; const bw = busWo(P); if (bw && p.bus.was !== 'da') stelle(M, e.frei, NACHZUEGLER, abVon.get(bw), () => {}, e.sofort); else weg(M, NACHZUEGLER);
}
/** Je Parkminute */
export function minute(M, k, G, e) {
  const P = parkuhr(k), p = stand(k); if (!P) return; M.ponchos = p.poncho === P.tag; M.eng = !!e.u && enge(M, e.u) >= ENG; if (P.minute >= BUS[1] && p.bus.was === 'sucht') { p.bus.was = 'weg'; p.heute.murren++; }
  klagen(M, k, G, e, p, P.tag * 1440 + P.minute);
}
// Eine Beschwerde zur Zeit: Sie hat einen Grund in der Lage, steht mit einem Zeichen im Bild und wartet fünfzehn Parkminuten. Danach schreibt sie an den Gästeservice (./index.js)
const imBild = ({ view: V }, q) => q.x > V.x0 + 1.5 && q.x < V.x1 - 1.5 && q.y > V.y0 + 4 && q.y < V.y1 - 4; // oben und unten liegen Uhr und Knöpfe darüber
function grund(M, G, k, e) {
  if (!M.haus) { const l = G.abschnitte.filter(a => a.ampel !== 'gruen'), g = l.length && M.gruppen.find(g => !g.sonder && !g.fest && l.some(a => a.nr === g.ab) && imBild(M, g)); if (g) return { art: 'gedraenge', g, wo: A[g.ab].n }; }
  for (const S of alle(M)) { const i = S.typ === 'fahrt' ? S.leute.findIndex(q => imBild(M, q) && Math.hypot(q.x - e.u.x, q.y - e.u.y) > 2.5) : -1; if (i < 0) continue; const g = ausReihe(M, S, S.leute[i]), f = fakten(M, g, k); if (!f.bahn) continue; const art = !f.bahn.offen || f.bahn.steht ? 'steht' : f.bahn.wartezeit >= 10 ? 'warten' : null; if (art) return { art, g, wo: f.bahn.name }; }
  const g = M.gruppen.find(g => !g.sonder && !g.fest && !g.dann && !g.draussen && !g.folgt && imBild(M, g)); if (!g || M.haus) return null; const f = fakten(M, g, k);
  return f.teuer ? { art: 'preis', g, wo: f.teuer.name || 'Eintritt' } : G.hunger > 0.75 ? { art: 'hunger', g, wo: A[g.ab]?.n || '' } : null;
}
function klagen(M, k, G, e, p, um) {
  const da = M.klage;
  if (p.offen && (um > p.offen.bis || um < p.offen.bis - FRIST - 1)) { p.heute.murren++; p.post = [...p.post, { tag: p.heute.tag, art: p.offen.art, wo: p.offen.wo }].slice(-8); p.offen = null; if (da) { da.beschwerde = null; da.murrt = true; da.thema = 'lob'; if (da.z !== 'reihe') { da.fest = null; da.bis = 0; } } }
  if (da && !da.beschwerde) { M.klage = null; if (da.z === 'steht') da.bis = 0; }
  if (p.offen || um < p.ab || G.raeumung?.laeuft || M.raus) return;
  const r = grund(M, G, k, e); if (!r) return; p.ab = um + 40; p.offen = { art: r.art, x: r.g.x, y: r.g.y, bis: um + FRIST, wo: r.wo }; r.g.beschwerde = r.art; if (r.g.z === 'geht') Object.assign(r.g, { z: 'steht', mx: r.g.x, my: r.g.y, bis: Infinity }); if (r.g.z !== 'reihe') r.g.fest = true; M.klage = r.g; M.rufAb = 0;
}

// ---------- Je Bild: Zurufe und Zeichen ----------
const KURZ = { warten: ['Das dauert.', 'Wir standen schon mal weiter vorn.'], steht: ['Steht das jetzt für immer?', 'Fährt da heute noch was?'], regen: ['Mein Eis wird mehr.', 'Wo ist hier ein Dach?'], kalt: ['Meine Füße. Weg.', 'Handschuhe sind im Auto.'], hunger: ['Wo gibt es hier Wurst?', 'Er wird schon komisch.'],
  wc: ['Er muss. Jetzt.', 'Halt aus. Gleich.'], weg: ['Links. Nein. Andere Karte.', 'Norden ist da, wo die Waffeln sind.'], zu: ['Da ist zu. Dafür drei Stunden Fahrt.'], gedraenge: ['Hier passt keine Waffel mehr durch.', 'Wer schiebt denn da?'], preis: ['Das Kind fährt jetzt alles. Zweimal.'], teller: ['Isst du das noch?', 'Endlich sitzen.'], laden: ['Das Kleine reicht auch.', 'Wir haben ein kleines Auto.'],
  einlass: ['Hast du die Karten? Ich dachte, du.', 'Wir sind seit acht da.'], gleich: ['Jetzt umdrehen wäre peinlich.', 'Gleich. Nicht nach oben sehen.'], abschied: ['Wo steht das Auto?', 'Einer schläft schon im Gehen.'], lob: ['Noch mal!', 'Sitzt gut, die Bank.'], danke: ['Das ist der Nette von vorhin.'], raeumung: ['Ruhig bleiben. Du auch.'], stamm: ['Da ist er wieder.'] };
export function zurufe(M, c, u) {
  if (M.takt < (M.rufAb ?? 4000)) return; M.rufAb = M.takt + 9000 + 5000 * wurf(M); if (!u) return;
  const nah = g => Math.hypot(g.x - u.x, g.y - u.y) < 6 && Math.hypot(g.x - u.x, g.y - u.y) > 1.2, l = M.gruppen.filter(g => (g.z === 'steht' || g.z === 'sitzt') && !g.sonder && nah(g)); for (const S of alle(M)) { const k = S.leute.find(nah); if (k) l.push(ausReihe(M, S, k)); }
  const g = M.klage?.beschwerde && in_(M.view, M.klage.x, M.klage.y) ? M.klage : l[Math.floor(wurf(M) * l.length)]; if (!g) return; const k = c.kx(), t = KURZ[thema(M, g, k)]; if (t) c.blase({ x: g.koepfe[0].x, y: g.koepfe[0].y }, t[Math.floor(wurf(M) * t.length)]);
}
/** Über den Köpfen: Beschwerde und die gesuchten Leute. Außerhalb des Bilds steht das Zeichen nicht, dafür die Punkte auf dem Boden */
export function zeichen(M, g, c, sucht) {
  const T = c.TILE, mal = (q, farbe, l) => { const x = Math.round(q.koepfe[0].x * T) + 14, y = Math.round(q.koepfe[0].y * T - 40 * c.US + Math.sin(c.t / 260) * 2); g.fillStyle = '#28282F'; g.fillRect(x - 2, y - 2, 22, 22); g.fillStyle = farbe; g.fillRect(x, y, 18, 18); g.fillStyle = '#FFFFFF'; for (const r of l) g.fillRect(x + r[0], y + r[1], r[2], r[3]); };
  if (M.klage?.beschwerde && M.klage.x) mal(M.klage, '#B03B2B', [[7, 3, 4, 8], [7, 13, 4, 3]]); for (const q of M.gruppen) if (q.sonder && !q.folgt && (q.sonder !== NACHZUEGLER || sucht)) mal(q, '#2F6B4F', [[4, 3, 9, 3], [11, 4, 3, 5], [7, 8, 5, 3], [7, 13, 4, 3]]);
}
/** Die Menge wird neu aufgestellt (andere Karte, Uhr gesprungen): Wer nachlief, ist weg, also auch die Punkte auf dem Boden */
export const vergiss = (M, s) => { const g = M.gruppen.find(g => g.folgt); if (g && s.flags['ziel-ort'] === g.folgt.ort) delete s.flags['ziel-ort']; };
/** Wie viele stehen einem auf den Füßen? */
export const enge = (M, u) => { let n = 0; for (const g of M.gruppen) if (g.z !== 'weg' && !g.sonder && !g.folgt) for (const k of g.koepfe) if (Math.hypot(k.x - u.x, k.y - u.y) < 2.6) n++; for (const S of alle(M)) for (const k of S.leute) if (Math.hypot(k.x - u.x, k.y - u.y) < 2.6) n++; return n; };
