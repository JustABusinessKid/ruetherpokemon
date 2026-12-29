// Ostsee-Kur in Zingst (m05-zingst): Karten-Prüfung der fünf Missionen, jede Karte, jede Variante, wo erlaubt auch gespiegelt.
// Geprüft wird die gebaute Startlage (buildSetup wie im Spiel): Rand, bekannte Zeichen, Türen führen durch, Plattform groß genug,
// alle Objekte, Ziele und Standorte der Figuren vom Start aus erreichbar, Start in keinem Blickfeld, Bilder vorhanden, Daten stimmig.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { monat } from '../../js/jahr/index.js';
import { buildSetup } from '../../js/quest/missions.js';
import { createQuest, tick, visibleCone, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHERS, RUETHER_BY_ID } from '../../js/data.js';
import { ENEMIES, THEMES as ORTE } from '../../js/jahr/m02-alaaf/a/schauplatz.js';

const a = monat('m05-zingst').a, KARNEVAL = monat('m02-alaaf').a, M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const datei = p => existsSync(fileURLToPath(new URL(`../../${p}`, import.meta.url)));
const IDS = ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert', 'm02-abschied'];
const NACHBARN = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const jede = f => { for (const m of a.missions) for (const l of m.layouts) for (const v of l.variants) for (const mirror of m.mirror === false ? [false] : [false, true]) f(m, l, v, mirror, `${m.id}/${l.id}/${v.id}${mirror ? '/gespiegelt' : ''}`); };
const teamFuer = m => (m.solo ? [m.solo] : m.id === 'm02-kurkonzert' ? ['christian', 'micha'] : RUETHERS.map(r => r.id).filter(id => !m.layouts.every(l => l.variants.every(v => v.enemies.some(e => e.type === id)))).slice(0, m.units || 3))
  .map(id => makeFighter(RUETHER_BY_ID[id]));

test('Fünf Missionen mit den festen Kennungen, Pflichtfeldern, Schauplatz und mindestens zwei Varianten je Karte', () => {
  assert.deepEqual(a.missions.map(m => m.id), IDS);
  for (const m of a.missions) {
    assert.ok(m.nofight && m.finish === 'goal', `${m.id}: nofight, finish`);
    assert.ok(THEMES[m.theme], `${m.id}: Schauplatz ${m.theme}`);
    assert.ok(m.name && m.place && m.intro.length > 80 && m.hint.length > 40 && m.texts.success && m.texts.fail && m.objective.label, `${m.id}: Texte`);
    if (m.timeMs) assert.ok(m.texts.time, `${m.id}: eigener Text für den Zeitablauf`);
    if (m.solo) assert.ok(RUETHER_BY_ID[m.solo], `${m.id}: solo`);
    for (const l of m.layouts) { assert.ok(l.variants.length >= 2, `${m.id}/${l.id}: mindestens zwei Varianten`); for (const v of l.variants) assert.ok(v.name && v.desc.length > 40, `${m.id}/${v.id}: Name und Beschreibung`); }
    for (const D of [...Object.values(m.legend || {}), ...Object.values(m.things || {})]) assert.ok(datei(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`);
    for (const D of Object.values(m.legend || {})) { if (D.needs) assert.ok(m.things[D.needs], `${m.id}: needs ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: gives ${D.gives}`); }
    if (m.padArt) assert.ok(datei(`art/${m.padArt}.png`), `${m.id}: padArt`);
    if (m.key) assert.ok(m.things[m.key] && m.layouts.every(l => l.map.some(r => r.includes('L'))), `${m.id}: Schlüssel und verschlossene Tür`);
  }
  assert.deepEqual(a.missions.filter(m => m.mirror !== false).map(m => m.id), ['m02-tisch'], 'nur „Ein Tisch für die Rubberts“ wird gespiegelt (Plan: Karte, Variante und Spiegelung gewürfelt)');
  assert.deepEqual(M['m02-tisch'].layouts.map(l => l.id), ['futterkutter', 'kuestenbengel'], 'zwei Karten: Futterkutter und Küstenbengel');
  assert.ok(Number.isFinite(M['m02-tisch'].lat) && Number.isFinite(M['m02-tisch'].lon), 'Ziel des Haunebu-Flugs (dauerhafte Mission)');
  // Größe: die beiden 12.000er (Zoch kapern im Karneval, Das Abschiedsessen hier) sind die großen Karten, über beide Monate
  const alle = Object.fromEntries([...KARNEVAL.missions, ...a.missions].map(m => [m.id, m]));
  const flaeche = id => Math.max(...alle[id].layouts.map(l => l.map.length * l.map[0].length));
  assert.equal(Object.keys(alle).length, 9);
  for (const id of Object.keys(alle)) if (!['m02-zoch', 'm02-abschied'].includes(id)) assert.ok(flaeche(id) < flaeche('m02-zoch') && flaeche(id) < flaeche('m02-abschied'), `${id} ist kleiner als die großen Missionen`);
});

test('Spaß-Bausteine: je Mission eine Ablenkung oder ein Zeitfenster, Fundstücke mit Spruch, niemand wird zurückgeworfen', () => {
  for (const m of a.missions) {
    const L = Object.values(m.legend || {}), fund = L.filter(D => !D.goal && !D.gives && !D.fuse && !D.kind && !D.ablage && !D.tisch && D.n !== 0);
    const ablenkung = L.some(D => D.fuse && !D.goal) || Object.values(m.things || {}).some(t => t.throw), fenster = !!m.takt || m.layouts.every(l => l.variants.some(v => v.enemies.some(e => e.takt)));
    assert.ok(ablenkung || fenster, `${m.id}: Ablenkung oder Zeitfenster`);
    if (!m.teller) { assert.ok(fund.length >= 2, `${m.id}: zwei Fundstücke`); for (const D of fund) assert.ok(D.say && D.name, `${m.id}: Fundstück ${D.name} mit Spruch`); }
    for (const D of L.filter(x => x.fuse)) assert.ok(D.cd >= 20_000 && D.n > 1 && D.fuse.text, `${m.id}: Ablenkung ${D.name} mit Sperrzeit, mehrfach nutzbar`);
  }
  for (const m of a.missions) assert.deepEqual([m.strikes, m.texts.thrown, m.teller?.max], [undefined, undefined, undefined], `${m.id}: kein Rauswurf, kein Fehlschlag durch zu viele Teller`);
});

test('Karten: Rand dicht, bekannte Zeichen, Türen führen durch, Plattform, alles vom Start erreichbar', () => {
  jede((m, l, v, mirror, name) => {
    const b = buildSetup(m, { layoutId: l.id, variantId: v.id, mirror, seed: 5 }), rows = b.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x];
    const leg = { ...m.legend, ...l.legend }, boot = false;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WTBL'.includes(c) && !leg[c] && !boot; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${name}: Rand`);
    const pads = [], locked = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DLPWT~B'.includes(c) || leg[c], `${name}: Zeichen ${c} bei ${x},${y}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'L') locked.push([x, y]);
      if (c === 'D' || c === 'L') { const frei = (dx, dy) => { const q = at(x + dx, y + dy); return q != null && !'#WTBDL'.includes(q) && !leg[q]; }; assert.ok((frei(0, -1) && frei(0, 1)) || (frei(-1, 0) && frei(1, 0)), `${name}: Tür ${x},${y} führt nicht durch`); }
    }
    assert.equal(pads.length, 9, `${name}: Plattform 3×3`);
    // Erreichbarkeit ohne Schlüssel, danach mit geöffneten L-Türen
    const flut = offen => { const seen = new Set([pads[0].join()]), q = [pads[0]]; while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of NACHBARN) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && (walk(x + dx, y + dy) || (offen && at(x + dx, y + dy) === 'L'))) { seen.add(k); q.push([x + dx, y + dy]); } } } return seen; };
    const ohne = flut(false), mit = flut(true), neben = (set, x, y) => NACHBARN.some(([dx, dy]) => set.has(`${x + dx},${y + dy}`));
    assert.ok(ohne.has(b.gate.join()), `${name}: gate ${b.gate} erreichbar`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${name}: Objekt ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y), D = leg[c];
      if (D || c === 'B') assert.ok(neben(mit, x, y), `${name}: ${c} bei ${x},${y} unerreichbar`);
      // der Schlüssel selbst und alles, was man vor der verschlossenen Tür braucht, liegt davor
      if (D && m.key && D.gives === m.key) assert.ok(neben(ohne, x, y), `${name}: Schlüssel hinter der verschlossenen Tür`);
    }
    if (locked.length && !m.key) assert.ok(m.solo === 'christian' || m.id === 'm02-kurkonzert', `${name}: verschlossene Tür ohne Schlüssel nur für Christian (Plus 70 Prozent)`);
    for (const e of b.enemies) for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(mit.has(`${p[0]},${p[1]}`), `${name}: ${e.type} steht oder läuft bei ${p[0]},${p[1]} nicht auf begehbarem, erreichbarem Boden`);
    for (const e of b.enemies) assert.ok(ENEMY_TYPES[e.type], `${name}: Gegnertyp ${e.type}`);
    if (m.takt?.at || l.over?.takt?.at || v.over?.takt?.at) { const t = (v.over?.takt ?? l.over?.takt ?? m.takt)?.at; if (t) assert.ok(t[0] > 0 && t[1] > 0 && t[0] < w - 1 && t[1] < h - 1, `${name}: Takt-Punkt auf der Karte`); }
  });
});

test('Start: die Mission läuft 20 s ohne Befehl, niemand sieht die Plattform, kein Ergebnis fällt von selbst', () => {
  const inPoly = (p, x, y) => { let in_ = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) in_ = !in_; return in_; };
  jede((m, l, v, mirror, name) => {
    for (const seed of [1, 2, 3]) {
      const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: v.id, mirror, seed }, team: teamFuer(m), rng: () => 0.5, maxUnits: m.units || 3 });
      assert.equal(st.units.length, teamFuer(m).length, `${name}: alle Rüther stehen`);
      for (let t = 0; t < 20_000 && !st.over; t += 50) {
        tick(st, 50);
        if (t % 500 === 0 && t < (st.enemies.find(e => e.opt.stalks)?.opt.start ?? Infinity)) for (const e of st.enemies) { const p = visibleCone(st, e.i); if (p.length > 2) for (const u of st.units) assert.equal(inPoly(p, u.x, u.y), false, `${name} Seed ${seed}: ${e.type} sieht nach ${t} ms den Start`); }
      }
      assert.equal(st.over, false, `${name}: endet von selbst (${st.result} ${st.reason})`);
      if (!st.enemies.some(e => e.opt.stalks)) assert.equal(st.caught, 0, `${name} Seed ${seed}: am Start festgequatscht`);
    }
  });
});

test('Figuren und Schauplätze: eigene Typen mit Bild und Sprüchen, Schauplätze mit Kulisse, Kachelmaler laufen ohne Fehler', () => {
  for (const [id, T] of Object.entries(a.enemies)) {
    assert.ok(datei(`art/${T.sprite}.png`), `${id}: Bild`);
    assert.ok(T.opt?.talks > 0 && T.lines.sus?.length && T.lines.talk?.length && T.lines.calm?.length && T.lines.wake?.length, `${id}: quatscht fest und hat Sprüche`);
  }
  assert.deepEqual(Object.keys(a.enemies), ['m02-kellner', 'm02-moewe', 'm02-vermieter', 'm02-kurgast', 'm02-kurdirektor'], 'nur die Figuren der Kur');
  assert.deepEqual(Object.keys(a.themes), ['m02-strand', 'm02-lokal', 'm02-kurpark']);
  // die geteilte Datei js/jahr/m02-alaaf/a/schauplatz.js ist restlos auf die zwei Monate verteilt
  assert.deepEqual([...Object.keys(KARNEVAL.enemies), ...Object.keys(a.enemies)].sort(), Object.keys(ENEMIES).sort());
  assert.deepEqual([...Object.keys(KARNEVAL.themes), ...Object.keys(a.themes)].sort(), Object.keys(ORTE).sort());
  assert.equal(a.enemies['m02-moewe'].flying, true);
  assert.equal(a.enemies['m02-moewe'].opt.confiscate, true, 'Möwen sind fliegende Diebe');
  assert.equal(a.enemies['m02-kellner'].quits, true, 'der Kellner lässt sich mit „Feierabend!“ kündigen');
  for (const [id, t] of Object.entries(a.themes)) {
    assert.ok(datei(a.themeBg[id]), `${id}: Kulisse`);
    // jeden Maler auf einer kleinen Karte ausführen: Er darf nur px und fillRect benutzen und nichts werfen
    const g = { fillStyle: '', n: 0, fillRect() { this.n++; } }, K = { px: (gg, c, x, y, w = 1, h = 1) => { assert.match(c, /^#[0-9a-f]{6}$/i, `${id}: Farbe ${c}`); assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 16 && y + h <= 16, `${id}: Pixel außerhalb der Kachel (${x},${y},${w},${h})`); gg.n++; }, hash: (x, y, k = 0) => ((x * 7 + y * 13 + k * 31) % 97) / 97 };
    const st = { w: 8, h: 8, tiles: Array(64).fill('.'), mirror: false, layout: { wagen: [2, 2, 5, 5], holz: [[0, 0, 3, 7]], sand: [[4, 0, 7, 7]] } };
    const T0 = { p1: '#b08250', p2: '#7d5530' };
    for (const f of Object.values(t.paint || {})) for (let y = 1; y < 7; y++) for (let x = 1; x < 7; x++) f(g, { ...T0, ...t }, st, x, y, K);
    if (t.paint) assert.ok(g.n > 0, `${id}: Maler malt`);
  }
  assert.ok(a.missions.every(m => a.themes[m.theme]), 'eigene Schauplätze');
});

test('Ton: Stefan sagt nichts über Viktors Geruch, nichts über Sauberkeit oder Qualität echter Lokale', () => {
  const alles = JSON.stringify([a.missions, a.enemies, a.events, a.abilities]);
  assert.equal(/dreck|schmutz|hygien|verdorben|schimmel|eklig|\bekel|kakerlak|gammel|salmonell|gesundheitsamt|widerlich/i.test(alles), false, 'keine Behauptung über echte Lokale');
  const stefan = JSON.stringify(a.missions.map(m => m.lines?.stefan).filter(Boolean));
  assert.equal(/viktor|riech|stink|geruch|duft|müff|dusch|seife/i.test(stefan), false, 'Stefan redet nicht über Viktors Geruch');
  assert.equal(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(alles), false, 'keine Emojis');
});
