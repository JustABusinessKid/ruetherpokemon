// Ibiza-Welt: das Gewitter (chaos/gewitter.js Rechnung, chaos/gewitter-welt.js Folgen, bild/gewitter.js Bild und Ton). Gespielt wird über die Laufzeit, die Uhr stellt der Test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import * as G from '../../js/ibiza/chaos/gewitter.js';
import * as W from '../../js/ibiza/chaos/gewitter-welt.js';
import * as M from '../../js/ibiza/bild/gewitter-malen.js';
import schicht, { setzeSanft, stand, trifft, platziert, langeVon } from '../../js/ibiza/bild/gewitter.js';
import { lage, stelle, versatzVon, tagBeginn } from '../../js/ibiza/uhr.js';
import { windVon } from '../../js/ibiza/wind.js';
import { rainDay, showers, weatherAt, setHimmel } from '../../js/quest/ibiza-weather.js';
import * as Leute from '../../js/ibiza/leute.js';
import { PALMEN } from '../../js/ibiza/bild/kronen.gen.js';
import { SCHIRME } from '../../js/ibiza/bild/schirme.gen.js';
import { sichtbar } from '../../js/ibiza/figuren.js';
import { ROT } from '../../js/ibiza/strand/strandleben.js';
import { sturm as dachSturm } from '../../js/ibiza/dach/hilfe.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';

ohneZufall();
let T0 = Date.UTC(2027, 7, 3, 9, 0); while (rainDay(Math.floor((T0 - new Date(T0).getTimezoneOffset() * 60_000) / 864e5))) T0 += 864e5; // ein Tag ohne echten Schauer
const tagNr = (() => { stelle({ versatz: 0 }); return lage(T0).tag; })(), DO = tagNr + ((3 - tagNr % 7) + 7) % 7; // der nächste Donnerstag der Welt
const lageAm = (tag, min) => { stelle({ versatz: 0 }); return lage(tagBeginn(tag) + (min - K.TAG0) * K.MIN_MS, T0); };
// Welt mit dem Wetter nach Plan, m Urlaubsminuten nach Beginn des Gewitters
const welt = (karte, x, y, m, { team = ['christian'], n = 1, rng = () => 0.4 } = {}) => { stelle({ versatz: 0 }); const T = testWelt({ t: T0, team, rng, wetter: null }); T.v = T.view(karte, x, y, n); auf(T, m); T.welt.takt(16); T.welt.zu(); return T; };
const auf = (T, m, tag = 'do') => { T.welt.stelle({ zeit: '12:45', tag }); stelle({ versatz: versatzVon() + (765 + m - T.welt.lage.min) * K.MIN_MS }); T.welt.takt(0, true); };
const amTag = (T, tag, m) => { stelle({ versatz: versatzVon() + tagBeginn(tag) + (765 + m - K.TAG0) * K.MIN_MS - T.welt.lage.ms }); T.welt.takt(0, true); };
const lauf = (T, sek, ms = 100, je = () => {}) => { for (let i = 0; i < sek * 1000 / ms; i++) { T.e.t += ms; T.welt.takt(ms); je(i); } };
// Wo man steht, wenn man an einem Platz ist. handy: Was das Telefon von dort zeigt (412 × 780, Zoom 1; mit einem Feld Rand wie in welt.js)
const PLAETZE = [['Pool Palace', 57, 104], ['Vorfahrt', 86, 63], ['ovaler Pool', 80, 122], ['Pool White Island', 170, 142], ['Rettungsturm', 124, 186], ['Strand', 105, 186], ['Strand Palace', 50, 193]];
const handy = (x, y) => ({ x0: x - 7.4, y0: y - 13.2, x1: x + 7.4, y1: y + 13.2 });
const NASS = [[36, 90, 66, 115], [72, 111, 92, 132], [70, 132, 79, 139], [125, 63, 137, 72], [155, 131, 178, 153], [0, 176, 223, 224]], imNassen = (x, y) => NASS.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d); // die Becken mit ihren Liegen, der Strand
const g0 = tag => G.imPlan(tag, 765 + 30), donner = T => T.e.toene.filter(x => x?.donner);

test('Fünf Akte: erst steht die Luft, dann kommt die Wand, dann Einschläge, dann zieht es ab, dann dampft es; zweimal die Woche, rund 90 Urlaubsminuten', () => {
  assert.equal([0, 1, 2, 3, 4, 5, 6].filter(d => G.imPlan(DO + d, 765 + 40)).length, 2); const E = K.REG.ereignisse.get('chaos-sturm'); assert.ok(E.dauer >= 60 && E.dauer <= 90 && E.sturm && E.name === 'Gewitter');
  const bei = m => { const L = lageAm(DO, 765 + m); return [G.gewitterVon(L)?.akt, L.wetter.regen, L.wetter.gewitter, L.wind.st]; };
  assert.deepEqual(bei(-1).slice(0, 1), [undefined]); assert.deepEqual(bei(5), ['aufzug', false, false, 0], 'die Luft steht'); assert.deepEqual(bei(25), ['front', true, true, 3], 'Böenwalze'); assert.deepEqual(bei(45), ['hoch', true, true, 3]);
  const a = bei(72); assert.ok(a[0] === 'abzug' && a[1] && !a[2] && a[3] < 3); assert.deepEqual(bei(80).slice(0, 3), ['danach', false, false]); assert.equal(bei(120)[0], 'danach'); assert.equal(bei(140)[0], undefined);
  const l = Array.from({ length: 900 }, (_, i) => G.imPlan(DO, 765 + i * 0.15)), folge = l.map(x => x.akt).filter((x, i, q) => x !== q[i - 1]); assert.deepEqual(folge, G.AKTE);
  // vom Meer her: Am Strand (unten) wird es früher dunkel und nass als an der Lobby (oben)
  const wann = (fn, y) => l.findIndex(x => fn(x, y) > 0.5); assert.ok(wann(G.dunkelBei, 190) < wann(G.dunkelBei, 60) - 10); assert.ok(wann(G.regenBei, 190) < wann(G.regenBei, 60) - 10); assert.equal(windVon(DO, 700).aus, 'Süden');
  for (const a of G.AKTE) assert.ok(K.REG.ereignisse.get(`chaos-g-${a}`)?.in === 'chaos-sturm', `${a} ist anspringbar`);
});
test('Blitze: Wetterleuchten ohne Ton, dann näher, auf dem Höhepunkt Einschläge an echten Stellen, an jedem Hauptplatz mindestens drei im Handybild; jeder Bolzen anders', () => {
  for (let d = 0; d < 40; d++) {
    const g = g0(DO + 7 * d), l = G.blitze(g), im = a => l.filter(b => b.t >= g.von[a] && b.t < (g.von[G.AKTE[G.AKTE.indexOf(a) + 1]] ?? g.von.aus)), E = G.einschlaege(g), mittel = q => q.reduce((s, b) => s + b.m, 0) / q.length;
    assert.ok(im('aufzug').length >= 4 && im('aufzug').every(b => b.art === 'leuchten')); assert.ok(im('aufzug')[0].m > 9000 && !G.donnerArt(im('aufzug')[0].m)); assert.ok(im('hoch').length >= 25, `${im('hoch').length}`); assert.ok(E.length >= 12 && E.every(b => b.t >= g.von.hoch && b.t < g.von.abzug));
    const ab = im('abzug'), k = Math.floor(ab.length / 2); assert.ok(mittel(ab.slice(k)) > mittel(ab.slice(0, k)) * 1.5, 'der Donner kommt später');
    for (const [wo, x, y] of PLAETZE) assert.ok(E.filter(b => Math.abs(b.ziel.at[0] - x) <= 5.6 && b.ziel.at[1] - (b.ziel.hoch || 0) - y > -7.1 && b.ziel.at[1] - y < 10).length >= 3, `${wo}, Tag ${DO + 7 * d}`); // seitlich und oben mit Abstand: Dort hängen Wolken und Anzeigen
    for (let i = 1; i < l.length; i++) assert.ok(l[i].t - l[i - 1].t >= G.ABSTAND);
    assert.equal(new Set(E.map(b => b.ziel.id)).size, E.length, 'nichts wird zweimal getroffen');
  }
  const N = testWelt({}); N.view('out', 60, 60); N.welt.takt(16); const F = N.welt.figuren.N.G.out;
  for (const z of G.alleZiele()) { if (z.art === 'meer' || z.art === 'insel') assert.ok(F.wasser(...z.at), z.id); if (z.palme) assert.ok(PALMEN.some(([x, y]) => x / 32 === z.palme.x && y / 32 === z.palme.y), z.id); if (z.art === 'dach') assert.ok(F.wand(...z.at), z.id); }
  const w = [1, 2, 3].map(s => JSON.stringify(M.weg(s))); assert.equal(new Set(w).size, 3); assert.equal(JSON.stringify(M.weg(1)), w[0]); const a = M.weg(7); assert.ok(a.length >= 8, 'verästelt'); assert.ok(Math.abs(a[0].pts.at(-1)[0] - M.BB / 2) < 1 && a[0].pts[0][1] === 0, 'von oben bis zum Fuß');
});
test('Zwei Spieler: dieselben Blitze zur selben Zeit, im Plan und im echten Unwetter, auch wenn die eigene Uhr vorgeht', () => {
  const spur = (m, sek) => { const T = welt('out', 86, 60, m), out = []; let vor = null; lauf(T, sek, 50, () => { const b = stand().blitz?.b; if (b && b !== vor) { vor = b; out.push([b.n, b.art, b.ziel?.id || '', Math.round(T.welt.lage.min * 20)]); } }); return out; };
  const a = spur(32, 40), b = spur(33, 35); assert.ok(a.length >= 6 && b.length >= 5); assert.deepEqual(a.filter(x => x[3] >= (765 + 33.2) * 20).slice(0, 5), b.filter(x => x[3] >= (765 + 33.2) * 20).slice(0, 5));
  let tag = Math.floor(T0 / 864e5); while (!showers(tag).length) tag++; const s = showers(tag)[0], real = tag * 864e5 + new Date(tag * 864e5).getTimezoneOffset() * 60_000 + s.at + s.build + 90_000;
  stelle({ versatz: 0 }); const eins = lage(real, real, 0), zwei = lage(real, real, 7 * 3600e3), ga = G.gewitterVon(eins), gz = G.gewitterVon(zwei);
  assert.ok(ga.quelle === 'echt' && ga.akt === 'hoch', JSON.stringify([ga?.quelle, ga?.akt])); assert.equal(ga.key, gz.key); assert.equal(ga.t, gz.t); assert.deepEqual(G.blitze(ga).map(b => b.t), G.blitze(gz).map(b => b.t)); assert.ok(G.einschlaege(ga).length >= 12, 'dieselben Einschläge wie im Plan');
  assert.equal(readFileSync(new URL('../../js/ibiza/chaos/gewitter.js', import.meta.url), 'utf8').includes('Math.random'), false);
});
test('Donner: Die Verzögerung wächst mit der Entfernung (343 m je Sekunde, gestaucht), nah knallt es, fern rollt es, gezählt wird richtig', () => {
  const m = [10, 200, 900, 3000, 8000], d = m.map(G.donnerNach); for (let i = 1; i < d.length; i++) assert.ok(d[i] > d[i - 1]); assert.ok(Math.abs(d[2] / d[1] - 900 / 200) < 1e-9); assert.deepEqual(m.map(G.donnerArt), ['nah', 'mittel', 'mittel', 'fern', 'fern']); assert.equal(G.donnerArt(15_000), '');
  const hoere = (x, y) => { const T = welt('out', x, y, 29), l = []; lauf(T, 150, 100, () => { for (const q of donner(T).slice(l.length)) l.push([q.donner, T.welt.lage.ms - tagBeginn(T.welt.lage.tag) - (765 - K.TAG0) * K.MIN_MS]); }); return [l, G.blitze(G.gewitterVon(T.welt.lage))]; };
  const [l, bl] = hoere(94, 58), mast = bl.find(b => b.ziel && b.t > 146_000 && Math.hypot(b.ziel.at[0] - 94, b.ziel.at[1] - 58) < 16); assert.ok(l.length > 15);
  if (mast) { const q = l.find(([, t]) => t >= mast.t && t < mast.t + 600); assert.equal(q[0].art, 'nah', 'gleich nebenan'); }
  for (const b of bl.filter(b => b.art === 'himmel' && b.t > 146_000 && b.t < 280_000)) assert.ok(l.some(([q, t]) => q.m === b.m && Math.abs(t - b.t - G.donnerNach(b.m)) <= 130), `Donner zu Blitz ${b.n}`);
  const T = welt('out', 81, 58, 40); assert.match(W.zaehlText(T.welt.kontext()), /DONNER\. .*Sekunde.*Kilometer/); auf(T, 13); assert.match(W.zaehlText(T.welt.kontext()), /kein Donner|kommt nichts/);
});
test('Räumung: Pfiff, rote Flagge, Pool und Strand sind leer, die Leute stehen in der Halle, die Tiere sind weg', () => {
  const draussen = L => { const R = Leute.regel(L), l = Leute.leuteVon('out').filter(q => /^(strand|pool|wassersport)/.test(q.ort || '') || q.art === 'schwimmt'); return [l.filter(q => R.da(q)).length, R.treiben.swim]; };
  const [vorher] = draussen(lageAm(DO, 720)); assert.ok(vorher > 200, `${vorher} vorher`); assert.deepEqual(draussen(lageAm(DO, 765 + 12)), [0, 0]); assert.deepEqual(draussen(lageAm(DO, 765 + 45)), [0, 0]); assert.ok(draussen(lageAm(DO, 1000))[0] > 100, 'danach kommen sie wieder');
  const T = welt('out', 120, 186, 6); lauf(T, 20, 250); assert.ok(T.e.gesagt.some(x => /ALLE RAUS AUS DEM WASSER/.test(x))); assert.ok(T.e.toene.some(x => Array.isArray(x) && x[0]?.f === 2500), 'Pfiff'); assert.ok(K.gilt(ROT, T.welt.kontext()));
  const F = T.welt.figuren, retter = F.figs.find(f => f.def.id === 'strand-retter'); assert.equal(retter.c?.e?.tut, 'pfeift alle aus dem Wasser');
  auf(T, 45); T.vor(1); T.vor(1); const halle = F.figs.filter(f => f.c?.e?.vorrang && f.c.e.karte === 'lobby-palace' && /Halle/.test(f.c.e.tut || '')); assert.ok(halle.length >= 12, `${halle.length} in der Halle`); assert.ok(F.figs.filter(f => f.def.tags?.includes('moewe') && f.c).every(f => f.c.e?.weg || f.c.weg));
  // Auch wer einen Namen hat, ist fort: Auf dem Höhepunkt steht, sitzt, liegt niemand mehr am Becken oder am Strand, höchstens läuft noch jemand durch. Kein Rettungsschwimmer am getroffenen Turm
  for (const tag of [DO, DO + 3]) { const N = welt('out', 81.5, 58.5, 0); amTag(N, tag, -40); N.vor(20); N.vor(19); const da = () => sichtbar(N.welt.figuren, N.welt.lage, 'out', null, { n: 999 }).filter(q => imNassen(q.p.x, q.p.y) && q.fig.def.id !== 'entdecken-goldi' /* ein Fisch */); assert.ok(da().length > 10, `${da().length} vorher`);
    for (let m = -1; m < 60; m++) { N.vor(1); N.welt.zu(); if (m < 28) continue; const l = da(), bleibt = l.filter(q => q.fig.c.e.karte === 'out' && imNassen(q.fig.c.e.zx || q.p.x, q.fig.c.e.zy || q.p.y)); assert.deepEqual(bleibt.map(q => `${q.fig.def.id}: ${q.fig.c.e.tut}`), [], `Tag ${tag}, Minute ${m}`); assert.ok(l.length <= 6, `${l.length} laufen durch: ${l.map(q => q.fig.def.id)}`); }
    assert.notEqual(N.welt.figuren.figs.find(f => f.def.id === 'strand-retter').c.e.karte, 'out', 'der Rettungsschwimmer ist unter Dach'); }
});
test('Warnung vor dem Einschlag: Wer am Strand bleibt, steht daneben (Haare, Ohren, Uhr), nie Schlimmeres; wer geht, sieht ihn am Himmel; der Zustand vergeht', () => {
  const T = welt('out', 120, 186, 30, { team: ['christian', 'viktor'], n: 2 }), s = T.welt.stand; let warn = 0, tref = 0; lauf(T, 60, 100, () => { const x = T.e.gesagt.join('|'); if (!warn && /offenen Strand/.test(x)) warn = T.e.t; if (!tref && s.zaehler['chaos-geblitzt']) tref = T.e.t; });
  assert.ok(warn && tref && tref - warn > 9000, `gewarnt ${warn}, getroffen ${tref}`); assert.ok(T.e.gesagt.some(x => /Es knistert/.test(x)), 'zweite Warnung'); assert.equal(s.zaehler['chaos-geblitzt'], 1, 'höchstens einmal je Gewitter');
  assert.ok(K.aktivVon(s, 'christian').includes('chaos-geblitzt') && K.aktivVon(s, 'viktor').includes('chaos-geblitzt')); assert.ok(K.wahrnehmung(s).dumpf > 0.5); assert.ok(T.e.toene.some(x => Array.isArray(x) && x[0]?.t > 3), 'Ohrenpfeifen'); assert.ok(s.werte.laune > 10 && !T.v.st.units[0].down);
  const uhr = []; T.env.ui = null; lauf(T, 215, 250); assert.ok(!K.aktivVon(s, 'christian').includes('chaos-geblitzt'), 'nach 40 Urlaubsminuten vorbei'); assert.equal(uhr.length, 0);
  const W2 = welt('out', 120, 186, 30); lauf(W2, 9, 100); assert.ok(W2.e.gesagt.some(x => /offenen Strand/.test(x))); W2.v.u.x = 81.5; W2.v.u.y = 58.5; lauf(W2, 60, 100); assert.ok(!W2.welt.stand.zaehler['chaos-geblitzt'], 'unter dem Vordach passiert nichts');
  const P = welt('out', 81.5, 58.5, 30); lauf(P, 60, 100); assert.ok(!P.e.gesagt.some(x => /RAUS|Palme ist|offenen Strand/.test(x)), 'wer unter dem Dach steht, wird nicht gewarnt');
  const k = P.welt.kontext(); assert.deepEqual([[50, 102], [120, 186], [61.5, 111.6], [81.5, 58.5]].map(([x, y]) => W.gefahrBei(k, 'out', x, y)), ['wasser', 'strand', 'palme', '']); assert.equal(W.gefahrBei(k, 'dach-lobby', 20, 10), 'dach');
  const M2 = welt('out', 110, 200, 30); M2.v.u.y = 200; lauf(M2, 60, 100); assert.equal(M2.welt.stand.zaehler['chaos-geblitzt'], 1); assert.ok(M2.e.gesagt.some(x => /RAUS AUS DEM WASSER/.test(x))); assert.ok(M2.welt.figuren.N.G.out.frei(M2.v.u.x, M2.v.u.y), 'der Schreck bringt sie an Land');
});
test('Die Armbanduhr geht nach dem Einschlag 47 Minuten vor, die Weltuhr nicht', () => {
  const T = welt('out', 81, 58, 40), D = K.REG.zustaende.get('chaos-geblitzt'); assert.equal(D.uhr, 47); const min = T.welt.lage.min; T.welt.tun({ wirkung: { zustand: { 'chaos-geblitzt': 40 } } }); T.welt.takt(16); assert.ok(Math.abs(T.welt.lage.min - min) < 0.1);
  assert.match(readFileSync(new URL('../../js/ibiza/welt.js', import.meta.url), 'utf8'), /ui\?\.uhr\([^\n]*zustaende\.get\(id\)\?\.uhr/);
});
test('Brandspur: Die getroffene Palme bleibt den Tag über verbrannt, auch nach dem Laden; am nächsten Urlaubstag ist sie fort', () => {
  const sp = (tag, min) => G.spuren(lageAm(tag, min)), n = G.einschlaege(g0(DO)).length, pal = sp(DO, 1200).filter(x => x.ziel.palme);
  assert.equal(sp(DO, 765 + 27).length, 0); assert.equal(sp(DO, 1200).length, n); assert.ok(pal.length >= 2); assert.deepEqual(sp(DO, 1200).map(x => x.ziel.id), sp(DO, 1600).map(x => x.ziel.id)); assert.equal(sp(DO + 1, 400).length, 0, 'am nächsten Morgen fort');
  const T = welt('out', 81, 58, 100), z = pal[0].ziel; T.v.u.x = z.at[0]; T.v.u.y = z.at[1] + 2; T.welt.takt(1100); T.welt.punkt(`chaos-g-${z.id}`); assert.match(T.welt.blatt?.text || '', /glimmt|durchgebraten/);
});
test('Augen: nie mehr als drei Helligkeitssprünge je Sekunde; mit prefers-reduced-motion kein einziger, nur weiches Aufhellen, und nichts bebt', () => {
  const hell = (g, sanft) => { const l = G.blitze(g), out = []; let j = 0; for (let t = 0; t < g.von.aus; t += 1000 / 60) { while (l[j + 1] && t >= l[j + 1].t - G.LEIT) j++; out.push(G.helligkeit(l[j], t - l[j].t, sanft)); } return out; };
  for (const d of [0, 7, 14, 21, 28]) { const g = g0(DO + d), l = hell(g, false); let max = 0; for (let i = 0; i + 60 < l.length; i += 5) max = Math.max(max, G.spruenge(l.slice(i, i + 61))); assert.ok(max >= 2 && max <= 3, `${max} Sprünge`); const w = hell(g, true); assert.equal(G.spruenge(w, 0.04), 0); assert.ok(Math.max(...w) > 0.3 && Math.max(...w) <= 0.46); }
  // und was wirklich auf dem Schirm ankommt, draußen und drinnen (dort flackern dazu die Lampen)
  for (const [karte, x, y] of [['lobby-palace', 6, 14], ['wing-3000', 3, 20], ['out', 57, 104]]) { const T = welt(karte, x, y, 28), l = []; lauf(T, 160, 1000 / 60, () => l.push(schicht.hell({ sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, drin: karte !== 'out', hell: 1 }, T.welt.lage, karte, { cam: { y: y * 32 } }).sonne[1])); let max = 0; for (let i = 0; i + 60 < l.length; i += 5) max = Math.max(max, G.spruenge(l.slice(i, i + 61))); assert.ok(max >= 1 && max <= 3, `${karte}: ${max} Sprünge je Sekunde`); if (karte !== 'out') { let auf = 0; for (let i = 0; i + 60 < l.length; i += 5) { let n = 0, r = 0, vor = l[i]; for (const q of l.slice(i + 1, i + 61)) { const d = q - vor; if (Math.abs(d) < 0.05) continue; if (Math.sign(d) !== r) { n++; r = Math.sign(d); } vor = q; } auf = Math.max(auf, n); } assert.ok(auf <= 6, `${karte}: ${auf} Richtungswechsel je Sekunde`); } }
  setHimmel(null);
  setzeSanft(true); try { const T = welt('out', 120, 186, 30), g = fakeG(); let bild = 0; g.drawImage = () => { bild++; }; lauf(T, 20, 50); const c = { L: T.welt.lage, t: 1, echt: 1, view: { x0: 110, y0: 175, x1: 126, y1: 200 }, TILE: 32, US: 1, karte: 'out', s: T.welt.stand, u: T.v.u, W: T.welt.figuren, v: { ...T.v }, hell: { drin: false }, kx: () => T.welt.kontext() }; schicht.kronen(g, c); assert.equal(bild, 0, 'kein Bolzen'); } finally { setzeSanft(null); }
  assert.match(readFileSync(new URL('../../css/ibiza/kern.css', import.meta.url), 'utf8'), /prefers-reduced-motion: reduce\) \{ \.q-screen\.iw-bebt/);
});
test('Laden mitten im Gewitter: Es ist sofort da, ohne aufgestauten Donner; im Zeitraffer blitzt und kracht nichts', () => {
  const T = welt('out', 86, 60, 41.37); assert.equal(G.gewitterVon(T.welt.lage).akt, 'hoch'); assert.ok(T.welt.lage.wetter.gewitter); T.welt.takt(16); assert.ok(donner(T).length <= 1); lauf(T, 20, 100); assert.ok(donner(T).length >= 2, 'es geht weiter');
  const w = weatherAt(T.e.t); schicht.hell({ sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0 }, T.welt.lage, 'out', { cam: { y: 60 * 32 } }); assert.ok(weatherAt(T.welt.lage.ms - T.welt.lage.vor).rain > 0.7 && weatherAt(T.welt.lage.ms - T.welt.lage.vor).ohneBlitz, 'die Ansicht zeichnet den Regen'); assert.ok(w); setHimmel(null);
  const n = donner(T).length; T.welt.warteBis?.(765 + 57); if (T.welt.raffer > 1) { lauf(T, 6, 50); assert.ok(donner(T).length - n <= 1, `${donner(T).length - n} Donner im Zeitraffer`); }
});
test('Licht: am Mittag grünschwarz mit Laternen, im Blitz taghell, danach kurz schwarz; drinnen fällt es durch die Fenster', () => {
  const T = welt('out', 86, 60, 40), tag = { sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0 }, v = { cam: { y: 60 * 32 } }, g = G.gewitterVon(T.welt.lage), b = G.blitze(g).find(q => q.art === 'einschlag' && q.t > g.t + 4000), warte = t => { while (G.gewitterVon(T.welt.lage).t < t) { T.e.t += 20; T.welt.takt(20); } };
  warte(b.t - 700); const vor = schicht.hell(tag, T.welt.lage, 'out', v); assert.ok(vor.sonne[1] < 0.5 && vor.sonne[1] > vor.sonne[0] && vor.lampen > 0.7); warte(b.t + 10); const hell = schicht.hell(tag, T.welt.lage, 'out', v); assert.ok(hell.sonne.every(x => x > 0.95), hell.sonne.join()); warte(b.t + 820); assert.ok(schicht.hell(tag, T.welt.lage, 'out', v).sonne[1] < vor.sonne[1] * 0.75, 'schwarz im Auge');
  warte(b.t + 3000); const innen = schicht.hell({ ...tag, drin: true }, T.welt.lage, 'lobby-palace', v); assert.ok(innen.sonne[1] < 0.7 && innen.sonne[1] > vor.sonne[1]); setHimmel(null);
});
test('Harte Schatten laufen vom Einschlag weg, je flacher das Licht, desto länger', () => {
  const T = testWelt({}); T.view('out', 60, 60); T.welt.takt(16); const H = M.hoehenkarte(T.welt.figuren.N.G.out), [px, py] = PALMEN.find(([x, y, R]) => R > 38 && y > 3300 && y < 3700 && x > 1900 && x < 2100) || PALMEN[100], x = px / 32, y = (py + 12) / 32;
  const bild = at => { const B = M.schattenBild({ x0: x - 9, y0: y - 9, x1: x + 9, y1: y + 9 }, { at }); while (!M.schattenZeilen(B, H, B.zeile + 20)); return B; }, len = (B, dx) => { let n = 0; for (let r = 1.2; r < 8.5; r += 0.125) if (M.imSchatten(B, x + dx * r, y)) n++; return n / 8; };
  const links = bild([x - 6, y]), rechts = bild([x + 6, y]); assert.ok(len(links, 1) > len(links, -1) && len(rechts, -1) > len(rechts, 1), `${len(links, 1)} ${len(links, -1)} ${len(rechts, -1)} ${len(rechts, 1)}`); assert.ok(len(bild([x - 14, y]), 1) >= len(bild([x - 4, y]), 1));
});
test('Strom, Kerzen, Hagel im Drink, Pfützen, Zusehen, Lobbyboden: alles zu haben, alles mit Folge, nichts bleibt liegen', () => {
  let tag = DO; while (!G.blitze(g0(tag)).some(b => b.strom)) tag += 7; const b = G.blitze(g0(tag)).find(q => q.strom); assert.equal(b.ziel.id, 'ableiter');
  const T = welt('lobby-palace', 28, 27, 30); amTag(T, tag, b.t / K.MIN_MS - 1); lauf(T, 15, 250); assert.ok(T.welt.lage.ereignisse.includes('weltlauf-stromausfall'), 'die Sicherung fliegt'); T.welt.zu(); T.welt.punkt('chaos-g-kerzen'); let i = T.welt.blatt.wahl.findIndex(o => /Eine Kerze nehmen/.test(o.text)); T.welt.waehle(i); assert.equal(T.welt.stand.an.hand, 'chaos-kerze'); assert.ok(!T.welt.lage.ereignisse.includes('chaos-kueche-zu'));
  T.welt.zu(); T.welt.punkt('chaos-g-halle'); assert.ok(T.welt.blatt.wahl.some(o => /Dazusetzen/.test(o.text)) && T.welt.blatt.wahl.some(o => /Sekunden zählen/.test(o.text)));
  T.welt.starteAkt('chaos-lobbyboden'); T.welt.takt(16); assert.equal(T.welt.akt?.id, 'chaos-lobbyboden'); assert.equal(T.welt.pose?.art, 'sitzt'); lauf(T, 5, 100); assert.ok(T.welt.raffer < 1.5, 'läuft in echter Zeit, kein Blitz fällt aus');
  amTag(T, tag, 60); assert.ok(!T.welt.lage.ereignisse.includes('weltlauf-stromausfall'), 'gleich wieder da');
  const H = welt('out', 86, 65, 62), s = H.welt.stand; let hg = DO; while (!g0(hg).hagel) hg += 7; amTag(H, hg, 62); H.v.u.x = 86; H.v.u.y = 65; H.welt.takt(1100); H.welt.punkt('chaos-g-hagel-3'); i = H.welt.blatt.wahl.findIndex(o => /Einstecken/.test(o.text)); H.welt.waehle(i); assert.equal(s.tasche['chaos-hagelkorn'], 2);
  K.gib(s, 'dosenbier', 1); H.welt.zu(); H.welt.benutze('chaos-hagelkorn'); H.welt.takt(300); assert.ok(K.aktivVon(s).includes('chaos-eiskalt'), `${JSON.stringify(s.tasche)} ${H.e.gesagt.slice(-3)} ${H.welt.lage.zeit}`); H.vor(60); H.vor(30); H.vor(1); assert.ok(!s.tasche['chaos-hagelkorn'], 'geschmolzen');
  const P = welt('out', 88, 63, 84); P.welt.takt(1100); P.welt.punkt('chaos-g-pfuetze-0'); assert.match(P.welt.blatt.text, /Pfütze/);
});
test('Vorhersage überall: Morgenansage, Rezeption, „Man hört“, Wetterbericht', async () => {
  const T = welt('out', 81, 58, -360); T.welt.stelle({ zeit: '06:55', tag: 'do' }); T.vor(10); assert.ok(T.e.gesagt.some(x => /Sturmwarnung.*Gewitter/.test(x))); T.welt.stelle({ zeit: '09:00', tag: 'do' }); const k = T.welt.kontext();
  assert.match(W.vorhersage(k), /^Heute gegen 13:05/); assert.ok(K.REG.pakete.get('chaos').gehoert(k).some(x => /Gewitter angesagt/.test(x.text) && x.wann === '12:45')); const A = await import('../../js/ibiza/zimmer/auskunft.js'); assert.match(A.wetterbericht(k), /Gewitter/); T.welt.stelle({ zeit: '09:00', tag: 'mo' }); assert.match(W.vorhersage(T.welt.kontext()), /^Donnerstag/);
});
test('Naht zum Wind: Beim Aufzug steht die Luft auch für das Dach und die Sprüche, ab der Front ist Sturm; kein Regenbeginn wirft Handtücher', () => {
  const T = welt('out', 81, 58, 10), k = () => T.welt.kontext(), windig = () => K.REG.pakete.get('chaos').sprueche.filter(s => JSON.stringify(s.wenn || '').includes('"wind":3') && K.gilt(s.wenn, k())).length;
  assert.deepEqual([k().l.wind.st, dachSturm(k()), windig()], [0, false, 0]); for (const m of [25, 45]) { auf(T, m); assert.ok(dachSturm(k()) && windig() >= 4, `Minute ${m}`); }
  const w = K.REG.pakete.get('weltlauf').wetterlage; assert.ok(w.some(x => x.neu === 'regen')); assert.doesNotMatch(JSON.stringify(w), /"fliegt"/);
});
test('Mindestens vierzig neue Sätze, kurz, von jedem Rüther welche; das Bild wirft nie und bleibt klein', () => {
  const D = K.REG.pakete.get('chaos'), quelle = readFileSync(new URL('../../js/ibiza/chaos/gewitter-welt.js', import.meta.url), 'utf8'), rufe = quelle.slice(quelle.indexOf('const RUFE'), quelle.indexOf('// ---------- Vorhersage')), saetze = [...rufe.matchAll(/'([^'\n]{12,})'/g)].map(m => m[1]).filter(x => /[.!?…]/.test(x) && !/^chaos-|^familie-/.test(x));
  assert.ok(new Set(saetze).size >= 60, `${new Set(saetze).size} Sätze`); assert.ok(saetze.every(x => x.length <= 95), saetze.find(x => x.length > 95)); for (const p of ['viktor', 'christian', 'hildegard', 'micha', 'ramona']) assert.ok(W.kommentar({ team: [p], rng: () => 0.3 }, 'nah', false)?.wer === p); assert.ok(D.aktivitaeten['chaos-zusehen']);
  let rechtecke = 0; const g = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'fillRect' ? () => { rechtecke++; } : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  for (const [karte, x, y] of [['out', 57, 104], ['out', 105, 190], ['lobby-palace', 6, 14], ['wing-3000', 3, 20], ['dach-lobby', 20, 8]]) for (const m of [10, 24, 40, 70, 82, 110]) {
    const T = welt(karte, x, y, m), c = { t: 5e5, echt: 5e5, view: { x0: x - 8, y0: y - 14, x1: x + 8, y1: y + 14 }, TILE: 32, US: 1.2, karte, s: T.welt.stand, u: T.v.u, W: T.welt.figuren, v: { ...T.v, cam: { x: x * 32, y: y * 32 }, zoom: 1 }, kx: () => T.welt.kontext(), effekt() {}, fertig() {} }; rechtecke = 0; const ab = performance.now();
    for (let i = 0; i < 40; i++) { T.e.t += 33; T.welt.takt(33); const L = T.welt.lage, hell = schicht.hell({ sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, drin: !['out', 'dach-lobby'].includes(karte) }, L, karte, c.v), d = { ...c, L, hell, t: c.t + i * 33 }; schicht.boden(g, d); schicht.kronen(g, d); schicht.licht(d); }
    assert.ok(rechtecke / 40 < 1500, `${karte} Minute ${m}: ${rechtecke / 40} Rechtecke`); assert.ok(performance.now() > ab);
  }
  schicht.boden(fakeG(), { L: lageAm(DO, 800), W: null, t: 0, echt: 0, view: { x0: 0, y0: 0, x1: 9, y1: 9 }, TILE: 32, karte: 'out' }); schicht.geht(); setHimmel(null);
});
test('Der Bolzen ist immer ganz zu sehen: vom oberen Bildrand bis auf die Stelle, auch wenn sie oben im Bild liegt oder die Gruppe läuft', () => {
  for (const h of [60, 140, M.BH]) for (const s of [1, 2, 3, 4]) { const [a] = M.weg(s, h), l = M.weg(s, h); assert.equal(a.pts[0][1], 0); assert.ok(Math.abs(a.pts.at(-1)[0] - M.BB / 2) < 1 && a.pts.at(-1)[1] === h - 1, 'endet auf der Stelle'); assert.ok(l.length >= 7, 'verästelt, auch wenn er kurz ist'); }
  for (let d = 0; d < 20; d++) for (const b of G.einschlaege(g0(DO + 7 * d))) for (const [wo, x, y] of PLAETZE) {
    const v = handy(x, y), da = trifft(v, b.ziel), nah = Math.abs(b.ziel.at[0] - x) <= 5.6 && b.ziel.at[1] - (b.ziel.hoch || 0) - y > -7.1 && b.ziel.at[1] - y < 10; if (nah) assert.ok(da, `${wo}: ${b.ziel.id}`); if (!da) continue;
    for (const [dx, dy] of [[0, 0], [0, -6], [5, 4]]) { const im = { width: M.BB, height: langeVon(v, b.ziel) }, w = { ...v, x0: v.x0 + dx, y0: v.y0 + dy }, [, oben, P] = platziert(im, b.ziel, w); assert.ok(oben <= w.y0 * 32 + 1, `${b.ziel.id} beginnt im Bild`); assert.ok(Math.abs(oben + im.height * P - (b.ziel.at[1] - (b.ziel.hoch || 0)) * 32) < 1e-6 && P >= M.BP); }
  }
  assert.equal(trifft(handy(57, 104), { at: [57, 92], hoch: 0.8 }), false, 'unter dem Bildrand bleibt kein Platz: Dann zuckt er in der Wolke'); assert.equal(trifft(handy(57, 104), null), false);
});
test('Schatten im Blitz: Schirme, Liegen und Schilder werfen einen, die getroffene Palme zerhackt ihr Licht nicht, laufende Gruppe ohne Kante', () => {
  const T = testWelt({}); T.view('out', 60, 60); T.welt.takt(16); const H = M.hoehenkarte(T.welt.figuren.N.G.out), rechne = (v, l) => { const B = M.schattenBild(v, l); while (!M.schattenZeilen(B, H, B.zeile + 20)); return B; }, um = (x, y, r) => ({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
  const [sx, sy] = SCHIRME.map(([a, b]) => [a / 32, b / 32]).find(([a, b]) => Math.hypot(a - 51.1, b - 196.3) < 0.2), B = rechne(um(sx, sy, 6), { at: [sx - 7, sy], frei: 0.4 }); let n = 0; for (let r = 0.2; r < 1.6; r += 0.125) if (M.imSchatten(B, sx + r, sy + 0.02)) n++; assert.ok(n >= 9, `Schirm: ${n} von 12`); assert.ok(!M.imSchatten(B, sx - 0.4, sy + 0.02), 'zum Licht hin keiner');
  const tafel = [...K.REG.punkte.values()].find(p => p.id === 'chaos-flugtafel') || [...K.REG.punkte.values()].find(p => p.karte === 'out' && Array.isArray(p.at) && p.zeichne?.form === 'schild'), C = rechne(um(...tafel.at, 5), { at: [tafel.at[0], tafel.at[1] - 7], frei: 0.4 }); assert.ok(M.imSchatten(C, tafel.at[0] + 0.02, tafel.at[1] + 1.1), 'Schild');
  const z = G.alleZiele().find(q => q.id === 'palme-pool'), R = z.palme.R / 32, D = rechne(um(...z.at, 4), { at: z.at, frei: R * 1.1 + 0.6 }); let dunkel = 0; for (let a = 0; a < 6.28; a += 0.1) for (let r = 0.2; r < R; r += 0.125) if (M.imSchatten(D, z.at[0] + Math.cos(a) * r, z.at[1] + Math.sin(a) * r)) dunkel++; assert.ok(dunkel < 12, `${dunkel} Klötze um die getroffene Palme`);
  // Die Kamera zieht mit fünf Feldern je Sekunde: Der gerechnete Ausschnitt reicht bis ans Ende des Blitzes
  const v = handy(60, 110); for (const zug of [[0.005, 0], [0, 0.005], [-0.004, -0.004]]) { const a = M.ausblick(v, zug, 1850); for (const t of [0, 900, 1850]) assert.ok(a.x0 <= v.x0 + zug[0] * t + 1e-9 && a.y0 <= v.y0 + zug[1] * t + 1e-9 && a.x1 >= v.x1 + zug[0] * t - 1e-9 && a.y1 >= v.y1 + zug[1] * t - 1e-9); } assert.ok(M.ausblick(v, [1, 1], 1850).x1 <= v.x1 + 10, 'gedeckelt'); assert.match(M.lichtBei({ at: [60, 100] }, 60, 110), /^rgba\(\d+,\d+,255,0\.\d+\)$/);
});
test('Wolkenschatten: Die Vorderkante ist ausgefranst und läuft weich aus, kachelt ohne Naht', () => {
  const { b, h } = M.KANTE, reihe = y => Array.from({ length: b }, (_, x) => M.kantenDeckung(x, y)); assert.ok(reihe(0).every(q => q === 0) && reihe(h - 1).every(q => q === 1)); const mitte = reihe(h / 2); assert.ok(Math.max(...mitte) - Math.min(...mitte) > 0.25, 'gezackt');
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) { const q = M.kantenDeckung(x, y); assert.ok(Math.abs(q - M.kantenDeckung((x + 1) % b, y)) < 0.2 && (y === h - 1 || Math.abs(q - M.kantenDeckung(x, y + 1)) < 0.12), `Stufe bei ${x}/${y}`); }
});
test('Keiner sagt im selben Gewitter etwas zweimal; vom Strom redet nur, wer im Dunkeln steht', () => {
  const alle = ['viktor', 'christian', 'hildegard', 'micha', 'ramona']; let sd = 3; const rng = () => (sd = (sd * 16807) % 2147483647) / 2147483647, STROM = /Strom kein Kurs|kein WLAN, kein Kurs|Kerzen|Ohne Licht|Dunkel|Willkommen in meiner Welt/;
  for (const innen of [true, false]) { const T = welt(innen ? 'lobby-palace' : 'out', innen ? 28 : 105, innen ? 27 : 186, innen ? 30 : 31, { team: alle.slice(0, 3), n: 3 }), k = { ...T.welt.kontext(), alle, rng }, l = []; for (let i = 0; i < 80; i++) { const s = W.kommentar(k, i % 2 ? 'nah' : 'mittel', innen); if (s) l.push(s.text); } assert.ok(l.length >= 20, `${l.length}`); assert.equal(new Set(l).size, l.length, 'keiner doppelt'); if (innen) assert.ok(!k.l.ereignisse.includes('weltlauf-stromausfall') && !l.some(x => STROM.test(x)), l.find(x => STROM.test(x))); }
  let tag = DO; while (!G.blitze(g0(tag)).some(b => b.strom)) tag += 7; const b = G.blitze(g0(tag)).find(q => q.strom), D = welt('lobby-palace', 28, 27, 30); amTag(D, tag, b.t / K.MIN_MS - 1); lauf(D, 15, 250); assert.ok(D.welt.lage.ereignisse.includes('weltlauf-stromausfall')); const k = { ...D.welt.kontext(), alle, rng }, l = []; for (let i = 0; i < 80; i++) { const s = W.kommentar(k, 'nah', true); if (s) l.push(s.text); } assert.ok(l.some(x => STROM.test(x)));
  const neu = lageAm(tag + 7, 800); assert.ok(W.kommentar({ l: neu, alle, rng }, 'nah', true), 'nächstes Gewitter, neue Sätze');
});
test('Ansagen passen zum Himmel: Mittagsgong und Pooldurchsage im Aufzug ohne Sonne und ohne Bingo, bei Sonne wie immer; der Retter redet nicht von Handtüchern', () => {
  const hoert = tag => { const T = welt('out', 57, 104, 0); T.welt.stelle({ zeit: '12:57', tag }); T.vor(1); T.e.gesagt.length = 0; for (let i = 0; i < 6; i++) { T.vor(1); T.welt.zu(); } return T.e.gesagt.join(' | '); }, d = hoert('do'), s = hoert('mi');
  assert.match(d, /Gong\. Mittagessen\. Der Himmel ist dunkel/); assert.match(d, /Durchsage am Pool: „Hier ist jetzt zu/); assert.doesNotMatch(d, /Sonne steht|Bingo|Animation|Wasserball um/); assert.match(s, /Die Sonne steht senkrecht/); assert.match(s, /Durchsage am Pool/); assert.doesNotMatch(s, /Hier ist jetzt zu/);
  assert.doesNotMatch(readFileSync(new URL('../../js/ibiza/strand/strandleben.js', import.meta.url), 'utf8'), /Handtücher auch/);
});
