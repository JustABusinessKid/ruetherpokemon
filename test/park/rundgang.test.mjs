// Rundgang: von der Lounge durch das Stahltor und alle vier Welten im Uhrzeigersinn, in jeden Raum hinein und hinaus, hinunter in die Gänge und an jeder Treppe wieder hinauf.
// Es laufen die echten Türen des Spiels: ibizaPortal und outsideAt aus der Quelle von js/app.js (dort hängt DOM daran, darum als Text geholt), Türnetz und Gegentüren aus
// js/ibiza/figuren.js, die Laufzeit aus js/ibiza/welt.js. Nichts ist nachgebaut, nur Ladetafel, Netz und Ansicht sind Attrappen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../../js/ibiza/figuren.js';
import { WELT } from '../../js/park/index.js';
import { wcWelt } from '../../js/park/basis.js';
import { KARTEN, ORTE, testWelt } from './hilfe.mjs';

const app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8').replace(/\r/g, '');
const zeile = a => { const i = app.indexOf(`\n${a}`); assert.ok(i >= 0, a); return app.slice(i + 1, app.indexOf('\n', i + 1)); };
const funktion = n => { const m = app.match(new RegExp(`\\n((?:async )?function ${n}\\([\\s\\S]*?\\n}\\n)`)); assert.ok(m, n); return m[1]; };
// Eine Gruppe, die durch Türen geht. geh(von, x, y): durch die Tür auf diesem Feld → { karte, x, y } (Feld der Fußmatte)
function gruppe() {
  const T = testWelt(), { karte: k0 } = { karte: 'park' }; T.view(k0, ...KARTEN.park.layouts[0].gate);
  const an = [], U = new Function('W', 'weltIbiza', 'KARTEN', 'an', `
    let weltArt = 'park', vorab = {}, flying = false; const ibiza = { outside: KARTEN.park, inside: KARTEN, room: null, back: null };
    const ladeTafel = () => ({ remove() {} }), tafelOrt = () => '', karteDa = async () => true, toast = t => { throw new Error(t); }, startIbiza = async m => { an.push(m); }, setTimeout = f => f();
    ${['const ZIEL = ', 'const zielAn = ', 'const raumVon = ', 'const ibizaHeim = '].map(zeile).join('\n')}
    ${funktion('outsideAt')} ${funktion('ibizaPortal')}
    return { ibiza, ibizaPortal, ibizaHeim, outsideAt };`)(WELT, T.welt, KARTEN, an);
  return {
    T, U, setze(karte) { U.ibiza.room = karte === 'park' ? null : karte; U.ibiza.back = U.ibizaHeim(karte); },
    async geh(x, y) {
      const von = U.ibiza.room || 'park', D = tuerAuf(von, x, y), n = an.length; assert.ok(D?.enter, `${von} ${x}/${y}: keine Tür`);
      await U.ibizaPortal(D.enter, { x, y }, D.name); assert.equal(an.length, n + 1, `${von}: ${D.name} geht nicht auf`);
      const m = an.at(-1), karte = U.ibiza.room || 'park'; assert.equal(m.id, KARTEN[karte].id, `${von}: ${D.name}`);
      return { karte, x: m.layouts[0].gate[0], y: m.layouts[0].gate[1], matte: m.layouts[0].map.some(r => r.includes('P')) };
    },
  };
}
const zeilen = k => KARTEN[k].layouts[0].map, tuerAuf = (k, x, y) => KARTEN[k].legend[zeilen(k)[y]?.[x]];
const tueren = k => zeilen(k).flatMap((r, y) => [...r].flatMap((c, x) => (KARTEN[k].legend[c]?.enter ? [{ k, x, y, D: KARTEN[k].legend[c] }] : [])));
const GITTER = Object.fromEntries(Object.entries(KARTEN).map(([k, m]) => [k, F.gitter(m)]));
// Schritte von einer Tür bis zum Feld (x, y), ohne durch eine andere Tür zu gehen (getarnte liegen im Boden, über sie läuft man); über max: Infinity.
// Wer aus einer Tür kommt, steht höchstens vier Schritte von ihr
function schritte(k, t, x, y, max = 4) {
  const da = new Map([[`${t.x},${t.y}`, 0]]), q = [[t.x, t.y]];
  for (const [a, b] of q) {
    const n = da.get(`${a},${b}`); if (a === x && b === y) return n; if (n >= max) continue;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + i, Y = b + j; if (!da.has(`${X},${Y}`) && GITTER[k].frei(X, Y) && (!tuerAuf(k, X, Y) || tuerAuf(k, X, Y).getarnt)) { da.set(`${X},${Y}`, n + 1); q.push([X, Y]); } }
  }
  return Infinity;
}
const ziel = (k, D) => F.tuerZiel(D.enter)?.karte ?? (D.enter === 'back' ? F.heimTuer(KARTEN, k).karte : D.enter);
// Feld der Tür, zu der eine Tür führt („karte:x,y“); null, wenn sie nur einen Raum nennt. Zwei Türfelder mit demselben Ziel sind ein Eingang (Haupteingang des Hafenhotels, Pyramide)
const feld = (k, D) => { const z = F.tuerZiel(D.enter) || (D.enter === 'back' ? F.heimTuer(KARTEN, k) : null); return z && `${z.karte}:${z.x},${z.y}`; };
const wo = t => `${t.k} ${t.x}/${t.y} „${t.D.name}“`;

test('Jede Tür jeder Karte: Man kommt vor der Gegentür an, zu Fuß mit ihr verbunden, und durch sie zurück an dieselbe Tür', async t => {
  const G = gruppe(), schief = []; let n = 0, raus = 0;
  for (const k of Object.keys(KARTEN)) for (const T of tueren(k)) {
    n++; G.setze(k);
    if (k === 'park-wc') continue; // ihr Ausgang führt dorthin, woher man kam: Das prüft der Weg hinein und zurück an allen 18 Türen
    const da = await G.geh(T.x, T.y);
    if (T.D.ohneWeg || k === 'park-lounge') { raus++; const z = F.tuerZiel(T.D.enter); if (z && Math.hypot(da.x - z.x, da.y - z.y) > 7) schief.push(`${wo(T)}: weit weg`); if (!ausgang(da)) schief.push(`${wo(T)}: ${da.x}/${da.y} ist vom Startfeld abgeschnitten`); continue; }
    // Kulissentür über einem Gebäude mit Innenraum: hinunter an den Fuß der Treppe, die im Gebäude steht. Den Rückweg dorthin prüft der Rundgang
    if (k === 'park' && T.D.getarnt && da.karte === 'park-gaenge') { const E = tueren('park-gaenge').find(q => q.D.feld?.join() === `${T.x},${T.y}`); if (schritte('park-gaenge', E, da.x, da.y) === Infinity) schief.push(`${wo(T)}: nicht am Fuß der Treppe`); if (ziel('park-gaenge', E.D) !== 'park') continue; }
    const zurueck = tueren(da.karte).filter(q => ziel(da.karte, q.D) === k || (da.karte === 'park-wc' && q.D.enter === 'back')).map(q => [schritte(da.karte, q, da.x, da.y), q, feld(da.karte, q.D) === `${k}:${T.x},${T.y}`]).sort((a, b) => b[2] - a[2] || a[0] - b[0])[0]; // zuerst die, die genau hierher führt
    if (!zurueck || zurueck[0] === Infinity) { schief.push(`${wo(T)} → ${da.karte} ${da.x}/${da.y}: keine Gegentür in der Nähe`); continue; }
    const heim = await G.geh(zurueck[1].x, zurueck[1].y);
    const eigene = feld(k, T.D) ? tueren(k).filter(q => feld(k, q.D) === feld(k, T.D)) : [T];
    if (heim.karte !== k || eigene.every(q => schritte(k, q, heim.x, heim.y) === Infinity)) schief.push(`${wo(T)} → ${wo(zurueck[1])} → ${heim.karte} ${heim.x}/${heim.y}: nicht zurück an derselben Tür`);
  }
  assert.deepEqual(schief, []);
  t.diagnostic(`${n} Türfelder auf ${Object.keys(KARTEN).length} Karten, ${raus} davon nur hinaus (Notausgänge, Privateingang, Eigentümeraufzug, Transfer)`);
});
// Alles, was von (x, y) aus zu Fuß erreichbar ist, als Menge „x,y“ (je Karte und Anfang einmal gerechnet)
const FLUT = new Map();
function flut(k, x, y) {
  for (const [q, da] of FLUT) if (q.startsWith(`${k}|`) && da.has(`${x},${y}`)) return da;
  const da = new Set([`${x},${y}`]), q = [[x, y]]; for (const [a, b] of q) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = `${a + i},${b + j}`; if (!da.has(f) && GITTER[k].frei(a + i, b + j)) { da.add(f); q.push([a + i, b + j]); } }
  FLUT.set(`${k}|${x},${y}`, da); return da;
}
const ausgang = p => p.karte !== 'park' || flut('park', ...KARTEN.park.layouts[0].gate).has(`${p.x},${p.y}`);

// ---------- Der Rundgang ----------
const MITTE = [280, 260]; // Mitte des Parks
const TOR = { maschinen: 'tor', hafen: 'tor-hafen', dschungel: 'tor-dschungel', polar: 'tor-eis', null: 'tor-kohle' }; // Tor, durch das es in die nächste Welt geht; am Ende das Kühlhaustor zurück zu den Maschinen und zum Betriebshof
const welt = t => { const o = Object.entries(ORTE).find(([, o]) => o.map === 'park' && o.spots?.tuer?.some(p => Math.floor(p[0]) === t.x && Math.floor(p[1]) === t.y))?.[1]; return ['maschinen', 'hafen', 'dschungel', 'polar'].find(w => o?.tags.some(q => q.startsWith(w))) || null; };

test('Rundgang: Lounge, Stahltor, vier Welten im Uhrzeigersinn, Betriebshof: in jeden Raum hinein und hinaus, hinunter in die Gänge und an jeder Treppe wieder hinauf', async t => {
  const G = gruppe(), war = new Set(['park']), gang = new Set(), spur = []; let hier, strecke = 0;
  const lauf = q => { // zu Fuß an diese Tür: Der Weg des Rahmens (goldene Spur) führt in einem Stück dorthin
    const l = F.reiseweg(G.T.welt.figuren, { karte: hier.karte, x: hier.x, y: hier.y, tuer: null }, { karte: hier.karte, x: q.x, y: q.y }), n = l.reduce((s, e) => s + Math.hypot(e.x1 - e.x0, e.y1 - e.y0), 0);
    assert.deepEqual(l.map(e => e.karte), [q.k], `${wo(q)}: kein Fußweg von ${hier.x}/${hier.y}`); assert.ok(flut(hier.karte, hier.x, hier.y).has(`${Math.floor(q.x)},${Math.floor(q.y)}`), `${wo(q)}: von ${hier.x}/${hier.y} abgeschnitten`); strecke += n;
  };
  const durch = async q => { assert.equal(hier.karte, q.k); lauf(q); hier = await G.geh(q.x, q.y); war.add(hier.karte); return hier; };
  // Raum mit allem, was nur über ihn zu erreichen ist (Obergeschosse, Gondel, Katakomben, Unterkünfte), und an derselben Tür wieder hinaus
  const stoebern = async (k, tiefe = 0) => {
    assert.ok(tiefe < 9);
    for (const q of tueren(k)) { const z = ziel(k, q.D); if (war.has(z) || q.D.ohneWeg || z === 'park' || z === 'park-gaenge') continue; await durch(q); assert.equal(hier.karte, z); await stoebern(z, tiefe + 1); await heimwaerts(k); }
  };
  const heimwaerts = async k => { const q = tueren(hier.karte).filter(q => ziel(hier.karte, q.D) === k && !q.D.ohneWeg)[0]; assert.ok(q, `${hier.karte}: kein Weg zurück nach ${k}`); await durch(q); assert.equal(hier.karte, k); };

  G.setze('park-lounge'); hier = { karte: 'park-lounge', x: KARTEN['park-lounge'].layouts[0].gate[0], y: KARTEN['park-lounge'].layouts[0].gate[1] }; war.add('park-lounge');
  await durch(tueren('park-lounge')[0]);
  assert.ok(Math.hypot(hier.x - 280, hier.y - 420) <= 3, 'der Transfer hält am Startfeld');

  // Besuchertüren je Welt, im Uhrzeigersinn um die Mitte des Parks, ab Süden (y wächst nach Süden: Süden 90°, Westen 180°, Norden 270°)
  const winkel = q => (Math.atan2(q.y - MITTE[1], q.x - MITTE[0]) * 180 / Math.PI + 270) % 360, vorn = tueren('park').filter(q => !q.D.getarnt), je = { maschinen: [], hafen: [], dschungel: [], polar: [], null: [] };
  for (const q of vorn) je[welt(q)].push(q);
  let wc = 0;
  for (const [w, l] of Object.entries(je)) {
    assert.ok(l.length >= 6, `${w}: ${l.length} Türen`);
    const o = ORTE[`park.${TOR[w]}`], [tx, ty] = o.spots.treff[0]; lauf({ k: 'park', x: tx, y: ty, D: o }); hier = { karte: 'park', x: Math.floor(tx), y: Math.floor(ty) };
    for (const q of l.sort((a, b) => winkel(a) - winkel(b))) {
      const z = q.D.enter; await durch(q); assert.equal(hier.karte, z);
      if (z === 'park-wc') wc++; else await stoebern(z);
      const x = tueren(z).find(e => e.D.enter === 'back'); await durch(x);
      assert.ok(hier.karte === 'park' && schritte('park', q, hier.x, hier.y) < Infinity, `${wo(q)}: hinaus bei ${hier.x}/${hier.y}`);
    }
    // die Kulissentüren dieser Welt: hinunter, die Treppe wieder hinauf, aus dem Gebäude hinaus
    for (const q of tueren('park').filter(q => q.D.getarnt && !q.D.enter.startsWith('park-u-') && weltNah(q) === w)) {
      await durch(q); assert.equal(hier.karte, 'park-gaenge');
      const E = tueren('park-gaenge').find(e => e.D.feld?.join() === `${q.x},${q.y}`); gang.add(E.D.name); lauf(E);
      await durch(E); assert.equal(hier.karte, F.tuerZiel(E.D.enter).karte);
      if (hier.karte === 'park') { assert.ok(schritte('park', q, hier.x, hier.y) < Infinity, `${wo(q)}: oben an derselben Kulissentür`); continue; }
      const Z = F.tuerZiel(E.D.enter), T0 = tueren(Z.karte).find(e => e.x === Z.x && e.y === Z.y); assert.equal(ziel(Z.karte, T0.D), 'park-gaenge'); assert.ok(schritte(Z.karte, T0, hier.x, hier.y) < Infinity, `${wo(E)}: an der Treppe im Gebäude`);
      await durch(T0); assert.ok(hier.karte === 'park-gaenge' && schritte('park-gaenge', E, hier.x, hier.y) < Infinity, `${wo(T0)}: wieder unten`); await durch(E);
      const raus = F.reiseweg(G.T.welt.figuren, hier, { karte: 'park', x: 280, y: 420 }); assert.ok(raus.length >= 2 && raus.at(-1).karte === 'park' && !raus.some(l => l.karte === 'park-gaenge'), `${Z.karte}: zu Fuß hinaus, nicht durch die Gänge`);
      G.setze('park'); hier = { karte: 'park', x: raus.at(-1).x0, y: raus.at(-1).y0 };
    }
    spur.push(`${w === 'null' ? 'Betriebshof' : w} ${l.length}`);
  }
  assert.equal(wc, 18, 'jede Toilette');
  assert.equal(gang.size, 27, 'jede Treppe und jeder Lift der Gänge');
  // versteckte Zugänge draußen und unten
  for (const k of ['park', 'park-gaenge']) for (const q of tueren(k).filter(q => q.D.getarnt && q.D.enter.startsWith('park-u-'))) {
    G.setze(k); hier = { karte: k, ...(([x, y]) => ({ x, y }))(F.naheFrei(GITTER[k], q.x + 0.5, q.y + 1.5, 3)) }; await durch(q); assert.equal(hier.karte, ziel(k, q.D));
    const f = tueren(hier.karte).find(e => ziel(hier.karte, e.D) === 'park-gaenge' && e.D.enter !== 'back'); await durch(f); assert.equal(hier.karte, 'park-gaenge', 'der Fluchtweg führt in die Gänge');
  }
  assert.deepEqual(Object.keys(KARTEN).filter(k => !war.has(k)), [], 'Karten, in denen der Rundgang nicht war');
  t.diagnostic(`${war.size} Karten, Türen ${spur.join(', ')}; 27 Treppen; ${(strecke * 1.28 / 1000).toFixed(1)} km zu Fuß`);
});
const weltNah = q => { const d = tueren('park').filter(p => !p.D.getarnt).map(p => [Math.hypot(p.x - q.x, p.y - q.y), p]).sort((a, b) => a[0] - b[0])[0][1]; return String(welt(d)); };

test('Türnetz: Von der Hauptkarte in jeden Raum geht es durch seine eigene Tür, zurück an dieselbe; nie durch Servicegänge, Toiletten oder Unterkünfte', () => {
  const N = testWelt(); N.view('park', 280, 420); const W = N.welt.figuren, frei = new Set(['park-gaenge', 'park-wc']);
  for (const k of Object.keys(KARTEN)) {
    if (k === 'park' || k === 'park-lounge') continue;
    const [x, y] = KARTEN[k].layouts[0].gate, hin = F.reiseweg(W, { karte: 'park', x: 280, y: 420 }, { karte: k, x, y }), her = F.reiseweg(W, { karte: k, x, y }, { karte: 'park', x: 280, y: 420 });
    for (const l of [hin, her]) { assert.ok(l.length >= 2, `${k}: kein Weg`); for (const e of l.slice(1, -1)) assert.ok(!frei.has(e.karte) && !e.karte.startsWith('park-u-') || k.startsWith('park-u-'), `${k}: Weg über ${e.karte}`); }
    const h = F.heimTuer(KARTEN, k); if (h.karte === 'park' && k !== 'park-wc') assert.ok(Math.hypot(hin[0].x1 - h.x, hin[0].y1 - h.y) < 4 && Math.hypot(her.at(-1).x0 - h.x, her.at(-1).y0 - h.y) < 4, `${k}: nicht an der eigenen Tür`);
  }
});

test('18 Toiletten, ein Raum: Die Gruppe kommt dort heraus, wo sie hineinging, auch nach dem Neuladen; der Weg anderswohin beginnt an derselben Tür', () => {
  for (const q of tueren('park').filter(q => q.D.enter === 'park-wc')) {
    const T = testWelt(); T.view('park', q.x, q.y); T.welt.kam('park-wc', { karte: 'park', x: q.x, y: q.y }); T.view('park-wc', ...KARTEN['park-wc'].layouts[0].gate);
    assert.deepEqual(T.welt.heimTuer('park-wc'), { karte: 'park', x: q.x, y: q.y }, q.D.name); assert.equal(wcWelt(T.welt.stand.her), welt(q), `${q.D.name}: das Schild der Welt im Leuchtkasten`);
    const l = F.reiseweg(T.welt.figuren, { karte: 'park-wc', x: 3, y: 3, tuer: T.welt.heimTuer('park-wc') }, { karte: 'park', x: 280, y: 420 });
    assert.deepEqual([l[1].karte, Math.hypot(l[1].x0 - q.x, l[1].y0 - q.y) < 4], ['park', true], q.D.name);
  }
  const T = testWelt(); T.view('park', 280, 420); T.welt.kam('park-giesshalle', { karte: 'park', x: 1, y: 1 }); assert.equal(T.welt.stand.her, undefined, 'andere Räume merkt sich niemand');
});
