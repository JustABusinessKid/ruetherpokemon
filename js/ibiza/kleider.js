// Ibiza-Welt: Für wen? Jeder hat eigene Sachen am Leib und einen eigenen Körper: wer trägt was, wem hilft welches Ding, was braucht einer am
// dringendsten. Modelle für Tasche, Befinden und die Gesichter am Rand, dazu die Handgriffe. Ohne DOM; welt.js führt aus, ui.js zeichnet.
import { REG, hat, nimm, trage, lege, als, ziele, traeger, traegt, leibVon, aktivVon, gilt, wirke, rufname } from './kern.js';
import { sortiert, rang, erklaert } from './zustand.js';
import { ARTEN } from './zeichen.js';
import { angezogen } from './zimmer/stoff.js';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), leib = g => !!REG.groessen.get(g)?.leib;
export const reihe = (k, l = ziele(k)) => [...l].sort((a, b) => (b === k.s.wer) - (a === k.s.wer)); // der Gesteuerte zuerst
// Für wen gilt das? Leute sprechen den an, der den Hut trägt, auch wenn man gerade einen anderen steuert
export const gemeint = (wenn, k) => reihe(k).filter(p => als(k.s, p, () => gilt(wenn, k)));

// Die Familie ruft den beim Namen, den sie meint, wenn es nicht der ist, der vorangeht
export const anrede = (figur, wer, t) => (wer && t && figur.tags?.includes('familie') && t.length + wer.length < 58 && !t.includes(wer) ? `${wer}! ${t}` : t);

// ---------- Welches Ding trifft einen Körper? ----------
const teile = w => (Array.isArray(w) ? w.flatMap(x => teile(x.wirkung || x)) : plain(w) ? [w] : []); // Wirkung als Liste einfacher Objekte (Funktionen betreffen die Gruppe)
const zust = D => teile(D.benutzen?.wirkung).flatMap(w => (plain(w.zustand) ? Object.keys(w.zustand) : w.zustand ? [w.zustand] : [])).filter(z => !REG.zustaende.get(z)?.gruppe);
export const amLeib = D => !!D.platz || zust(D).length > 0 || teile(D.benutzen?.wirkung).some(w => Object.keys(w).some(leib));
const bringt = (D, g) => teile(D.benutzen?.wirkung).reduce((n, w) => n + (+w[g] || 0), 0);
const jeEins = D => teile(D.benutzen?.wirkung).some(w => Object.keys(w).some(g => leib(g) && g !== 'sonne' && g !== 'nass')); // Essen und Trinken: jeder braucht ein eigenes; eine Tube oder ein Handtuch reicht für alle
const anteil = (w, f) => (Array.isArray(w) ? w.map(x => (x.wirkung ? { ...x, wirkung: anteil(x.wirkung, f) } : anteil(x, f))) : plain(w) ? Object.fromEntries(Object.entries(w).map(([g, v]) => [g, leib(g) && typeof v === 'number' ? v * f : v])) : w);

// ---------- Handgriffe ----------
// Was einer sagt, wenn er etwas anzieht (jeder je Merkmal einmal am Tag)
const ANPROBE = {
  christian: { kittel: 'Vice President war ich. Jetzt bin ich Aushilfe.', sonnenschutz: 'Der Hut deckt den Kopf. Den Kurs deckt keiner.', 'lange-hose': 'Lange Hose. Wie früher. Nur ohne Fahrer.', peinlich: 'Das trage ich mit Ironie. Und mit Rabatt.' },
  hildegard: { kittel: 'Der sitzt. Wo ist die Küche?', sonnenschutz: 'Na also. Und jetzt ihr.', 'lange-hose': 'Die kratzt. Hauptsache, es gibt was zu essen.', peinlich: 'So nehmen die mich hier nie ernst.' },
  viktor: { kittel: 'Dienstkleidung? Dann bestehe ich auf Tarif.', sonnenschutz: 'Ein Hut ist ein Dach. Gegen Sonne und Wasser.', 'lange-hose': 'Lange Hose. Endlich einer mit Niveau: ich.', peinlich: 'Ich trage das unter Protest.' },
  ramona: { kittel: 'Gibt es den auch in Pink?', sonnenschutz: 'Steht mir. Ich nehme noch zwei.', 'lange-hose': 'Zwei Nummern zu groß. Also im Trend.', peinlich: 'Das hab ich in vier Farben.' },
  micha: { kittel: 'Personal? Dann krieg ich das WLAN-Passwort.', sonnenschutz: 'Mit Hut sieht man endlich das Display.', 'lange-hose': 'Keine Tasche für den Controller. Schwach.', peinlich: 'Das ist Vintage. Quasi.' },
};
function anprobe(k, p, D) {
  const tag = Object.keys(ANPROBE[p] || {}).find(t => D.tags?.includes(t)), key = `anprobe:${p}:${tag}`;
  if (tag && k.s.einmal[key] !== k.l.tag) { k.s.einmal[key] = k.l.tag; wirke({ sprich: { wer: p, sagt: ANPROBE[p][tag] } }, k); }
}
// Ein Ding aus der Tasche. wer: Rüther | 'alle' | nichts (der Gesteuerte). Kleidung: an, wieder aus, oder einem anderen aus der Runde abgenommen.
// Sonst wirkt es nur bei dem, der es bekommt; „alle“ braucht beim Essen je eins, gibt es weniger, wird geteilt. → Satz für die Meldung
export function nutze(k, id, wer = null) {
  const s = k.s, D = REG.dinge.get(id), wir = reihe(k), wen = wer === 'alle' ? wir : [wer || s.wer];
  if (D.platz) {
    if (wen.every(p => traeger(s, id).includes(p))) { for (const p of wen) als(s, p, () => lege(s, D.platz)); return ''; }
    for (const p of wen) {
      const l = traeger(s, id);
      if (l.includes(p)) continue;
      if (l.length >= hat(s, id)) { // keins mehr übrig
        const von = l.filter(q => wir.includes(q) && !wen.includes(q)).at(-1);
        if (von) als(s, von, () => lege(s, D.platz)); else if (wer !== 'alle') return `${D.name}: Damit läuft ${rufname(l[0])} gerade woanders herum.`; else break;
      }
      als(s, p, () => trage(s, id)); if (wer) anprobe(k, p, D);
    }
    return '';
  }
  const B = D.benutzen, wort = t => (typeof t === 'function' ? t(k) : t || '');
  if (!B) return wort(D.text);
  const fuer = amLeib(D) ? { ...k, fuer: wen } : k;
  return als(s, wen[0], () => {
    if (!wen.some(p => als(s, p, () => gilt(B.wenn, k)))) return wort(B.sperre) || 'Jetzt nicht.';
    const n = wer === 'alle' && jeEins(D) ? Math.min(hat(s, id), wen.length) : 1, geteilt = wer === 'alle' && jeEins(D) && n < wen.length;
    if (!B.bleibt) nimm(s, id, n);
    wirke(geteilt ? anteil(B.wirkung, n / wen.length) : B.wirkung, fuer);
    return geteilt ? `${n > 1 ? n : 'Eins'} für ${wen.length}. Geteilt.` : wort(B.sagt);
  });
}

// ---------- Was drängt? ----------
// Eigene Zustände hängen am Körper oder an der Kleidung, die übrigen (Laune, Wetter, Ruf, Programm) hat die Gruppe gemeinsam
const merk = new WeakMap();
function eigen(id) {
  const Z = REG.zustaende.get(id);
  if (!merk.has(Z)) merk.set(Z, !Z.gruppe && (!Z.wenn || new RegExp(`"(traegt|${[...REG.groessen.keys()].filter(leib).join('|')})"`).test(JSON.stringify(Z.wenn))));
  return merk.get(Z);
}
// Das Dringendste dieser Person (Reihenfolge wie im Befinden), nur was wirklich stört. Nass sind am Pool alle: Es zählt erst unter einem Dach
export const drang = (s, wer, draussen = false) => als(s, wer, () => sortiert(s)).find(id => rang(id) >= 13 && eigen(id) && !(id === 'nass' && draussen)) || null;
const BILD = { hungrig: ['#B03B2B', ARTEN.essen.px], betrunken: ['#9A6A00', ARTEN.trinken.px], voll: ['#B03B2B', ARTEN.trinken.px], nass: ['#2B6FD1', [[4, 0, 1, 2], [3, 2, 3, 2], [2, 4, 5, 3], [3, 7, 3, 1]]],
  sonnenbrand: ['#E0432C', [[3, 3, 3, 3], [4, 0, 1, 2], [4, 7, 1, 2], [0, 4, 2, 1], [7, 4, 2, 1], [1, 1, 1, 1], [7, 1, 1, 1], [1, 7, 1, 1], [7, 7, 1, 1]]], verkatert: ['#6A3FA0', [[5, 0, 2, 2], [4, 2, 2, 2], [2, 4, 5, 1], [4, 5, 2, 2], [3, 7, 1, 2]]] };
export const notBild = id => { const [f, px] = BILD[id] || ['#B03B2B', [[3, 1, 3, 7], [1, 3, 7, 3]]] /* sonst ein rotes Kreuz: „!“ heißt am Gesicht „wartet auf dich“ */; return `<svg class="iw-not" viewBox="-2 -2 13 13" shape-rendering="crispEdges" aria-hidden="true">${px.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`).join('')}</svg>`; };

// ---------- Modelle ----------
const name = id => REG.zustaende.get(id).name;
// Tasche: zu jedem Ding, wer es trägt; bei dem, das offen ist, die Gesichter der Anwesenden mit dem, was ein Tipp dort tut
export function anWem(k, id, offen) {
  const s = k.s, D = REG.dinge.get(id), l = traeger(s, id), wir = reihe(k), frei = hat(s, id) - l.length, wen = wir.length > 1 && amLeib(D);
  if (!wen || offen !== id) return { traeger: l, wen };
  const Z = zust(D), tut = p => (D.platz ? (l.includes(p) ? 'ausziehen' : frei > 0 ? 'anziehen' : l.some(q => wir.includes(q)) ? 'bekommt es' : 'keins da') : Z.length && Z.every(z => aktivVon(s, p).includes(z)) ? 'hat schon' : (d => (d && lindert(D, d) > 0 ? name(d) : ''))(drang(s, p))); // was ihm fehlt, steht nur da, wo dieses Ding hilft
  return { traeger: l, wen, leute: wir.map(p => ({ id: p, name: rufname(p), an: l.includes(p), tut: tut(p) })), alle: !D.platz ? (jeEins(D) ? (hat(s, id) >= wir.length ? 'je eins' : 'geteilt') : 'reicht für alle') : hat(s, id) >= wir.length ? (wir.every(p => l.includes(p)) ? 'ausziehen' : 'anziehen') : null };
}
// Befinden: oben alle als Reiter, darunter der Körper dieser Person (Größen, Kleidung, Zustände und was in der Tasche dagegen hilft), Gemeinsames einmal
const GEGEN = { hungrig: ['satt', 1], sonnenbrand: ['sonne', -1], verkatert: ['kater', -1], betrunken: ['pegel', -1], voll: ['pegel', -1], nass: ['nass', -1] };
const lindert = (D, z) => (GEGEN[z] ? bringt(D, GEGEN[z][0]) * GEGEN[z][1] : 0);
function hilft(k, z) {
  return Object.keys(k.s.tasche).map(id => ({ id, D: REG.dinge.get(id) })).map(o => ({ ...o, n: lindert(o.D, z) })).filter(o => o.n > 0 && gilt(o.D.benutzen.wenn, k)).sort((a, b) => b.n - a.n).slice(0, 2).map(o => ({ id: o.id, name: o.D.name }));
}
export function befinden(k, wer = null) {
  const s = k.s, alle = reihe(k, k.alle?.length ? k.alle : ziele(k)), p = alle.includes(wer) ? wer : alle[0], da = ziele(k).includes(p);
  const werte = (l, w) => l.map(([id, G]) => ({ id, name: G.name, v: Math.round(w[id] || 0) })), gross = [...REG.groessen];
  return als(s, p, () => {
    const l = sortiert(s), zeile = id => ({ id, name: name(id), art: REG.zustaende.get(id).art || '', text: erklaert(id) });
    return { art: 'zustaende', wer: p, name: rufname(p), leute: alle.length > 1 ? alle.map(q => ({ id: q, name: rufname(q), an: q === p, not: drang(s, q) })) : [],
      werte: werte(gross.filter(([id]) => leib(id) && (id === 'satt' || id === 'pegel' || id === 'sonne' || leibVon(s).werte[id] >= 5)), leibVon(s).werte), an: angezogen(s, p),
      liste: l.filter(eigen).map(id => ({ ...zeile(id), hilft: da ? hilft(k, id) : [] })), gemein: { werte: werte(gross.filter(([id]) => !leib(id)), s.werte), liste: l.filter(id => !eigen(id)).map(zeile) } };
  });
}
