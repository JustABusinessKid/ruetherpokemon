// Rabino Expo, Agent A: Karten-Prüfung aller Missionen und Varianten (dicht, Türen, Wege, Standorte), Aufbau der Missionen
// (zwei Varianten, mehr als ein Weg, Deckung, Ablenkung, Fundstücke, Speicherpunkte), Kachelmaler, Ton der Texte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import { ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { EXT } from '../../js/ext.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { readFileSync } from 'node:fs';
import { datei } from './hilfe.mjs';

const A = J.monat('m03-expo').a, M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const IDS = ['m03-lambo', 'm03-teilnehmer', 'm03-zypern', 'm03-paketflut', 'm03-bot', 'm03-insider', 'm03-kulisse', 'm03-masterclass'];
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Karte einer Variante als Raster, mit eingespieltem patch
function raster(m, V) {
  const rows = m.layouts[0].map.map(r => r.split(''));
  for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
  const leg = m.legend, at = (x, y) => rows[y]?.[x];
  const walk = (x, y, zu = null) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c] && !zu?.has(`${x},${y}`); };
  const pads = [];
  rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'P') pads.push([x, y]); }));
  // Abstand jeder begehbaren Kachel vom Start (zu = gesperrte Kacheln)
  const feld = (zu = null) => {
    const d = new Map([[pads[0].join(), 0]]), q = [pads[0]];
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of N4) { const k = `${x + dx},${y + dy}`; if (!d.has(k) && walk(x + dx, y + dy, zu)) { d.set(k, d.get(`${x},${y}`) + 1); q.push([x + dx, y + dy]); } } }
    return d;
  };
  return { rows, leg, at, walk, pads, feld, h: rows.length, w: rows[0].length };
}
const alle = f => { for (const id of IDS) for (const V of M[id].layouts[0].variants) f(M[id], V, raster(M[id], V)); };

test('Rabino Expo A: acht Missionen mit festen Kennungen, je eine Karte mit zwei Varianten, Schauplatz, Kulisse und allen Bildern', () => {
  assert.deepEqual(A.missions.map(m => m.id), IDS);
  assert.deepEqual(IDS.map(id => `${M[id].layouts[0].map[0].length}x${M[id].layouts[0].map.length}`), ['40x26', '40x26', '44x28', '44x28', '40x26', '40x26', '44x28', '60x40']);
  for (const m of A.missions) {
    assert.ok(m.nofight && m.mirror === false && m.timeMs === null, `${m.id}: nofight, nie gespiegelt, keine Zeitgrenze`);
    assert.ok(m.intro.length > 80 && m.hint.length > 80 && m.texts.success.length > 60 && m.texts.fail, `${m.id}: Texte`);
    assert.equal(m.layouts.length, 1);
    assert.equal(m.layouts[0].variants.length, 2, `${m.id}: zwei Varianten`);
    for (const V of m.layouts[0].variants) assert.ok(V.name && V.desc.length > 40 && V.enemies.length >= 6, `${m.id}/${V.id}: Name, Beschreibung, mindestens sechs Figuren`);
    assert.ok(THEMES[m.theme] && m.theme.startsWith('m03-'), `${m.id}: eigener Schauplatz`);
    assert.ok(datei(EXT.bg(m.theme)), `${m.id}: Kulisse ${EXT.bg(m.theme)}`);
    for (const D of Object.values(m.legend)) { if (D.needs) assert.ok(m.things[D.needs], `${m.id}: Sache ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: Sache ${D.gives}`); }
    for (const D of Object.values(m.legend)) if (D.needs) assert.ok(Object.values(m.legend).some(Q => Q.gives === D.needs), `${m.id}: ${D.needs} hat eine Quelle`);
    if (m.key) assert.ok(Object.values(m.legend).some(Q => Q.gives === m.key), `${m.id}: der Schlüssel ${m.key} hat eine Quelle`);
    if (m.solo) assert.ok(RUETHER_BY_ID[m.solo]);
  }
  // das Finale ist die große Karte: Verwarnungen mit Speicherpunkten, zurück zur Plattform statt Ende am Ziel
  const F = M['m03-masterclass'];
  assert.deepEqual([F.strikes, F.finish, F.exitLabel], [3, undefined, 'Abgang']);
  assert.ok(Object.values(F.legend).filter(D => D.cp).length >= 5, 'Speicherpunkte im Finale');
  for (const id of IDS.slice(0, 7)) assert.equal(M[id].finish, 'goal', `${id}: endet mit dem Ziel`);
});

test('Rabino Expo A: Karten sind dicht, Türen führen durch, alle Objekte und Standorte sind vom Start erreichbar', () => alle((m, V, R) => {
  const tag = `${m.id}/${V.id}`, { rows, leg, at, walk, pads, w, h } = R;
  assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${tag}: Rand`);
  assert.equal(pads.length, 9, `${tag}: Plattform 3×3`);
  const d = R.feld(), gate = m.layouts[0].gate;
  assert.ok(d.has(gate.join()), `${tag}: gate`);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = at(x, y);
    assert.ok('#.DLPT~'.includes(c) || leg[c], `${tag}: Zeichen ${c} bei ${x},${y}`);
    if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${tag}: Tür ${x},${y}`);
    if (leg[c]) assert.ok(N4.some(([dx, dy]) => d.has(`${x + dx},${y + dy}`)), `${tag}: ${leg[c].name} ${x},${y} unerreichbar`);
  }
  for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${tag}: ${ch} (${leg[ch].name}) fehlt auf der Karte`);
  for (const e of V.enemies) {
    assert.ok(ENEMY_TYPES[e.type], `${tag}: Typ ${e.type}`);
    assert.deepEqual(e.patrol ? e.patrol[0].slice(0, 2) : e.at, e.at, `${tag}: ${e.type} startet am ersten Wegpunkt`);
    for (const p of [e.at, ...(e.patrol || [])]) assert.ok(d.has(`${p[0]},${p[1]}`), `${tag}: ${e.type} steht bei ${p[0]},${p[1]} nicht auf erreichbarem Boden`);
  }
  // niemand steht am Start: mindestens 6 Kacheln Abstand zur Plattform (ob jemand hinsieht, prüft der Durchlauf-Test mit der Engine)
  for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(Math.hypot(p[0] - pads[4][0], p[1] - pads[4][1]) >= 6, `${tag}: ${e.type} bei ${p[0]},${p[1]} zu nah am Start`);
}));

// Zwei Wege, die sich nur an den Enden berühren, gibt es genau dann, wenn keine einzelne Kachel dazwischen alle Wege sperrt (Menger).
// Eine solche Engstelle läge auf jedem Weg, also auch auf dem kürzesten: jede seiner Kacheln einzeln sperren.
test('Rabino Expo A: zu jedem Ziel führt mehr als ein Weg (keine Tür und kein Gang, an dem alle Wege vorbeimüssen)', () => alle((m, V, R) => {
  const d = R.feld(), ziele = [];
  const zaehlt = D => D?.goal || (m.objective.type === 'bring' && D?.gives === m.objective.thing); // bring: die Quellen sind die Ziele
  R.rows.forEach((r, y) => r.forEach((c, x) => { if (zaehlt(R.leg[c])) ziele.push([x, y, c]); }));
  assert.ok(ziele.length >= 1);
  for (const [x, y, c] of ziele) {
    // kürzester Weg vom Start zur nächsten Nachbarkachel des Ziels, rückwärts über das Abstandsfeld
    let cur = N4.map(([dx, dy]) => [x + dx, y + dy]).filter(p => d.has(p.join())).sort((a, b) => d.get(a.join()) - d.get(b.join()))[0];
    const weg = [cur];
    while (d.get(cur.join()) > 0) { cur = N4.map(([dx, dy]) => [cur[0] + dx, cur[1] + dy]).find(p => d.get(p.join()) === d.get(cur.join()) - 1); weg.push(cur); }
    // 4 Kacheln an jedem Ende zählen nicht (Plattform; Tür direkt am Ziel wie der Bühnenaufgang)
    const mitte = weg.slice(4, -4);
    assert.ok(mitte.length >= 8, `${m.id}/${V.id}: ${R.leg[c].name} liegt zu nah am Start (${weg.length} Kacheln)`);
    for (const p of mitte) assert.ok(N4.some(([dx, dy]) => R.feld(new Set([p.join()])).has(`${x + dx},${y + dy}`)), `${m.id}/${V.id}: zu ${R.leg[c].name} führt nur ein Weg (Engstelle ${p})`);
  }
}));

test('Rabino Expo A: jede Karte hat Deckung, genau eine Ablenkung per Knall und zwei Fundstücke mit Spruch', () => {
  for (const m of A.missions) {
    const L = Object.values(m.legend);
    assert.equal(L.filter(D => D.fuse && !D.goal).length, 1, `${m.id}: eine Ablenkung`);
    const fuse = L.find(D => D.fuse && !D.goal);
    assert.ok(fuse.n === 99 && fuse.cd >= 20_000 && fuse.fuse.r >= 10 && fuse.say, `${m.id}: Ablenkung mehrfach, mit Sperrzeit und Spruch`);
    const fund = L.filter(D => !D.goal && !D.gives && !D.fuse && !D.kind && !D.zone && D.n !== 0);
    assert.equal(fund.length, 2, `${m.id}: zwei Fundstücke (${fund.map(D => D.name)})`);
    for (const D of fund) assert.ok(D.say.length > 20 && D.quiet, `${m.id}: Fundstück ${D.name} mit Spruch`);
    for (const D of L.filter(D => D.goal || D.gives)) assert.ok(D.say, `${m.id}: ${D.name} mit Spruch`);
    for (const V of m.layouts[0].variants) assert.ok(raster(m, V).rows.flat().filter(c => c === '~').length >= 20, `${m.id}/${V.id}: Deckung`);
    // ein Zeitfenster oder Takt je Mission: Takt der Mission, Zone im Takt, Uhr oder Zurücksetzer auf Runde
    assert.ok(m.takt || m.oven || L.some(D => D.zone) || m.layouts[0].variants.every(V => V.enemies.some(e => e.resets)), `${m.id}: Zeitfenster`);
  }
});

test('Rabino Expo A: Besetzung laut Plan (Rüther als Hindernis mit echtem Gesicht, Gurus und Moshe auf der Finalbühne)', () => {
  const typen = id => M[id].layouts[0].variants.map(V => V.enemies.map(e => e.type));
  for (const t of typen('m03-lambo')) assert.ok(t.includes('christian') && t.includes('m03-lambo-guru'));
  for (const t of typen('m03-zypern')) assert.ok(t.includes('ramona') && t.includes('m03-drop-guru'));
  for (const t of typen('m03-paketflut')) assert.ok(t.includes('m03-drop-guru'));
  for (const t of typen('m03-bot')) assert.ok(t.includes('christian') && t.includes('m03-bot-guru'));
  for (const t of typen('m03-insider')) assert.ok(t.includes('m03-bot-guru'));
  for (const t of typen('m03-kulisse')) assert.ok(t.includes('moshe'));
  for (const t of typen('m03-masterclass')) for (const g of ['m03-lambo-guru', 'm03-drop-guru', 'm03-bot-guru', 'moshe']) assert.ok(t.includes(g), `Finale: ${g} fehlt`);
  for (const r of ['christian', 'ramona']) assert.equal(ENEMY_TYPES[r].face, r, 'Rüther als Hindernis tragen ihr echtes Gesicht');
  assert.deepEqual([M['m03-teilnehmer'].solo, M['m03-zypern'].solo, M['m03-paketflut'].solo, M['m03-insider'].solo], ['hildegard', 'micha', 'ramona', 'viktor']);
  // Zahlen des Plans: 3 Verträge, 4 Teilnehmer, 3 Etiketten, 5 Pakete, 3 Kabel, 3 Chatgruppen, 3 Stützen
  const ziel = id => { const m = M[id], R = raster(m, m.layouts[0].variants[0]); return m.objective.type === 'bring' ? m.objective.n : R.rows.flat().reduce((s, c) => s + (m.legend[c]?.goal ? m.legend[c].n ?? 1 : 0), 0); };
  assert.deepEqual(IDS.slice(0, 7).map(ziel), [3, 4, 3, 5, 3, 3, 3]);
  assert.equal(ziel('m03-masterclass'), 5);
  // die drei Gurus sind ausgedacht und Spezialgegner (Fähigkeiten wirken kürzer), alle anderen lassen sich kündigen
  for (const g of ['m03-lambo-guru', 'm03-drop-guru', 'm03-bot-guru']) assert.ok(A.enemies[g].special && !A.enemies[g].quits && /^Der /.test(A.enemies[g].name));
});

test('Rabino Expo A: die eigenen Kachelmaler malen jede Kachelart, ohne zu werfen und ohne über die Kachel hinaus zu malen', () => {
  const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x * 2, y * 2, w * 2, h * 2); };
  const hash = (x, y, k = 0) => ((Math.imul(x + 1, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(k + 3, 1274126177)) >>> 0) / 4294967296;
  let n = 0;
  for (const [id, t] of Object.entries(A.themes)) {
    assert.equal(THEMES[id], t);
    for (const [art, f] of Object.entries(t.paint || {})) {
      const ch = { wall: '#', cover: '~', deco: 'T' }[art];
      for (const [nachbar, x, y] of [['.', 1, 1], [ch, 2, 3], ['#', 5, 2]]) {
        const st = { w: 8, h: 8, tiles: Array(64).fill(nachbar) };
        st.tiles[y * 8 + x] = ch;
        const g = { fillStyle: '', calls: 0, fillRect(a, b, w, h) { this.calls++; assert.ok(a >= 0 && b >= 0 && a + w <= 32 && b + h <= 32 && typeof this.fillStyle === 'string' && this.fillStyle, `${id}.${art}: Rechteck ${a},${b},${w},${h}`); } };
        assert.notEqual(f(g, t, st, x, y, { px, hash, P: 2, TILE: 32 }), false);
        assert.ok(g.calls >= 3, `${id}.${art} malt`);
        n++;
      }
    }
  }
  assert.ok(n >= 24);
});

test('Rabino Expo A: Texte auf Deutsch ohne Emojis; Witze aufs Genre, nichts über Religion oder Herkunft, Stefan kommt nicht vor', () => {
  const text = JSON.stringify({ m: A.missions, e: A.enemies, ev: A.events });
  assert.equal(/\p{Extended_Pictographic}/u.test(text), false, 'keine Emojis');
  assert.equal(/jüd|Jude|Rabbi|koscher|Synagog|Schabbat|Kippa|Thora|Israel/i.test(text), false);
  assert.equal(/Hakenkreuz|Führer|Heil\b/i.test(text), false);
  assert.equal(/stefan|bernd|rubbert/i.test(text), false);
  // echte Umlaute: „ae/oe/ue“ nur in Wörtern, die so geschrieben werden (schauen, neue, Steuer), und in Kennungen ohne Umlaut
  const ohne = (text.match(/[\p{L}-]*(?:ae|oe|ue)[\p{L}-]*/gu) || []).filter(w => !/aue|eue|true|baendchen|stuetze|schluessel|ruether/.test(w));
  assert.deepEqual(ohne, [], 'echte Umlaute statt ae/oe/ue');
});

test('Rabino Expo A: nach dem Finale zeigt das Ergebnis den Flughafen mit dem rennenden Moshe (CSS hängt am Bild der Finalbühne)', () => {
  const css = readFileSync(new URL('../../css/jahr/m03-expo-a.css', import.meta.url), 'utf8'), bg = EXT.bg('m03-finale');
  const teil = css.match(/#screen-questresult\.won\[style\*="([^"]+)"\]/)[1];
  assert.ok(bg.includes(teil), `die Regel greift für ${bg}`);
  assert.equal(A.missions.filter(m => EXT.bg(m.theme).includes(teil)).map(m => m.id).join(), 'm03-masterclass', 'nur das Finale trägt diese Kulisse');
  const urls = [...css.matchAll(/url\(\.\.\/\.\.\/([^)]+)\)/g)].map(u => u[1]);
  assert.deepEqual(urls.map(u => u.split('/').pop()), ['bg-flughafen.png', 'moshe-koffer.png']);
  for (const u of urls) assert.ok(datei(u), u);
  assert.match(M['m03-masterclass'].texts.success, /Koffer.*Flughafen.*Nächste Masterclass im April/);
  // jede Regel der Datei gehört zu diesem Monat: eigene Keyframes mit Präfix, sonst nur der Ergebnis-Screen mit dem eigenen Bild
  for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g).map(x => x.trim()).filter(x => x && !/^(\d+%|from|to)/.test(x) && !x.startsWith('@media')))
    assert.ok(/^@keyframes m03a-/.test(sel) || sel.includes('[style*="jahr/m03-expo/a/bg-finale"]'), `fremde Regel: ${sel}`);
});
