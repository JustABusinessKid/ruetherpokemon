// Ibiza-Welt: die Startpunkte aller Missionen in der zusammengeführten Welt. Jeder ist zu Fuß erreichbar, sein Raum hat zu den Startzeiten offen, seine
// Bedingung tritt an jedem Wochentag ein, und ein Tipp auf die Marke öffnet die Mission, auch wenn gerade jemand davorsteht.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, setWetter, lage } from '../../js/ibiza/uhr.js';
import { testWelt, fakeG, ohneZufall, KARTEN } from './hilfe.mjs';

ohneZufall('weltlauf'); // Feueralarm und Stromausfall schließen alles; an gewöhnlichen Tagen gilt:
const { REG, ORTE, WT } = K, STARTS = [...REG.starts.values()], EINZELN = STARTS.filter(s => !s.id.includes('abreise'));
const wo = S => { const O = ORTE[S.ort]; return S.at ? { karte: S.karte || O?.map || 'out', x: S.at[0] + 0.5, y: S.at[1] + 0.5 } : F.stelleVon(S, ORTE); };
const wetterVon = S => (JSON.stringify(S.wenn).includes('"wetter":["regen","flut","nachflut"]') ? ['regen', 'flut', 'nachflut'] : ['schoen']);
const fenster = S => { const [a, b] = S.wenn?.zeit || ['10:00', '18:00']; return [K.minuten(a), K.minuten(b)]; };
const vorher = (s, S) => { for (const id of [].concat(S.wenn?.mission || [], S.zeige?.mission || [])) s.missionen[id] = { n: 1, done: true }; };

test('Alle Startpunkte: freies Feld, zu Fuß von der Tür erreichbar, mindestens 1,2 Felder Platz zu jeder anderen Stelle und Marke', () => {
  const T = testWelt(); T.view('out', 60, 60); assert.equal(STARTS.length, 16);
  const stellen = [...REG.punkte.values()].filter(p => !p.passiv && !p.jede && p.ort !== '@zimmer').flatMap(p => { const O = ORTE[p.ort], l = p.at ? (Array.isArray(p.at[0]) ? p.at : [p.at]).map(a => ({ karte: p.karte || O?.map || 'out', x: a[0] + 0.5, y: a[1] + 0.5 })) : [F.stelleVon(p, ORTE)]; return l.filter(Boolean).map(s => ({ ...s, id: p.id })); });
  for (const Fz of REG.fahrzeuge.values()) stellen.push({ ...F.stelleVon(Fz, ORTE), id: Fz.id });
  for (const S of STARTS) {
    const s = wo(S), G = T.welt.figuren.N.G[s.karte], [zx, zy] = F.naheFrei(G, s.x, s.y, 2), gate = KARTEN[s.karte].layouts[0].gate;
    const weg = new Set([`${gate[0]},${gate[1]}`]), q = [gate]; for (let i = 0; i < q.length; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = q[i][0] + dx, y = q[i][1] + dy, k = `${x},${y}`; if (!weg.has(k) && G.frei(x, y)) { weg.add(k); q.push([x, y]); } }
    assert.ok(weg.has(`${zx},${zy}`) && Math.hypot(zx + 0.5 - s.x, zy + 0.5 - s.y) < 2, `${S.id}: ${s.karte} ${s.x}/${s.y} nicht erreichbar`);
    const eng = [...stellen, ...STARTS.filter(x => x !== S).map(x => ({ ...wo(x), id: x.id }))].filter(p => p.karte === s.karte && Math.hypot(p.x - s.x, p.y - s.y) < 1.2);
    assert.deepEqual(eng.map(p => p.id), [], `${S.id}: Marke steht auf einer anderen Stelle`);
  }
});

test('Jede Startzeit: Der Raum lässt die Gruppe mit Viktor an jedem Wochentag im ganzen Fenster ein, die Bedingung tritt ein', () => {
  for (const S of STARTS) for (const w of wetterVon(S)) for (const tag of WT) {
    const [a, b] = fenster(S), karte = wo(S).karte;
    for (let m = a; m < b; m += 15) {
      setWetter(w); stelle({ zeit: K.hhmm(m), tag }); const s = K.neuerStand(); vorher(s, S);
      const k = K.kontext(s, lage(Date.now()), { team: ['viktor', 'hildegard', 'christian'] });
      assert.ok(K.missionOffen(S.id, k).ok, `${S.id} ${tag} ${K.hhmm(m)} ${w}: gesperrt`);
      if (karte === 'out') continue;
      const z = K.zugang(karte, k); if (karte === 'dach-lobby') assert.ok(z.ok, `Dach: ${z.grund}`); // beim Finale steht die Dachtür offen
      assert.ok(z.ok, `${S.id} ${tag} ${K.hhmm(m)}: ${z.grund}`);
      if (S.ort && S.ort !== karte && !S.ort.includes('zimmer')) assert.ok(K.zugang(S.ort, k).ok, S.ort);
      if (S.ort?.includes('zimmer')) { const kz = K.kontext({ ...s, tasche: { zimmerkarte: 1 } }, k.l, { team: k.team }); assert.ok(K.zugang('@zimmer', kz).ok, 'eigenes Zimmer'); }
    }
  }
  // Regen und Flut kommen im echten Wetterplan vor, und zwar innerhalb von acht echten Tagen (jeder vierte ist mindestens ein Regentag)
  setWetter(null); stelle({ versatz: 0 }); const da = new Set(); for (let t = Date.UTC(2027, 7, 1), i = 0; i < 8 * 24 * 12; i++) { const W = lage(Date.now(), t + i * 300_000).wetter; for (const x of ['regen', 'flut', 'nachflut']) if (W[x]) da.add(x); }
  assert.ok(da.has('regen') && da.has('flut') && da.has('nachflut'), [...da].join());
});

test('Tipp auf die Marke öffnet die Mission, egal wer gerade davorsteht; „Los“ startet sie', () => {
  for (const S of STARTS) {
    const s = wo(S), w = wetterVon(S)[0], [a, b] = fenster(S);
    for (let m = a + 5; m < b; m += Math.max(20, (b - a) / 8)) {
      const T = testWelt({ wetter: w }); vorher(T.env.stand.get() || (T.view('out', 60, 60), T.welt.stand), S);
      const v = T.view(s.karte, s.x, s.y + 1.4); T.welt.stelle({ zeit: K.hhmm(m), tag: 'di', gib: { zimmerkarte: 1 } }); T.welt.takt(1100);
      const B = { x0: s.x - 9, y0: s.y - 12, x1: s.x + 9, y1: s.y + 12 }; for (const e of ['boden', 'figuren', 'ganz-oben']) v.ebene.male(e, fakeG(), B, 0);
      T.welt.zu(); v.ebene.tipp(s.x, s.y); for (let i = 0; i < 12 && !T.welt.blatt; i++) { T.e.t += 250; T.welt.takt(250); }
      assert.deepEqual([T.welt.blatt?.art, T.welt.blatt?.id], ['mission', S.id], `${S.id} um ${K.hhmm(m)}: ${T.welt.blatt?.name}`);
      assert.ok(T.welt.blatt.ok, T.welt.blatt.text); T.welt.missionLos(); assert.equal(T.e.missionen.at(-1), S);
    }
  }
});

test('Wer auf der Marke steht, tippt das Schild darüber an', () => {
  const T = testWelt(), v = T.view('out', 58.5, 109.5); T.welt.stelle({ zeit: '11:00', tag: 'di' }); T.welt.takt(1100); v.ebene.tipp(58.5, 109.5 - 1.35); T.welt.takt(250); assert.equal(T.welt.blatt?.id, 'missionen-liegenkrieg');
});

test('Abreise: erst nach allen acht übrigen Missionen, von der Hose zählt der dritte Abschnitt; Regenmissionen sind keine Pflicht', () => {
  const T = testWelt(); T.view('wing-3000', 3, 22); const auf = () => K.missionOffen('missionen-abreise-1', T.welt.kontext()).ok, noetig = new Set(REG.starts.get('missionen-abreise-1').wenn.mission);
  assert.deepEqual([...noetig].filter(id => !REG.starts.has(id)), [], 'unbekannte Startkennung'); assert.equal(noetig.size, 8);
  const pflicht = EINZELN.filter(s => !['missionen-landunter', 'missionen-rafting'].includes(s.id));
  assert.deepEqual(pflicht.filter(s => !noetig.has(s.id)).map(s => s.id), ['missionen-hose-karte', 'missionen-hose-flur'], 'nur die ersten zwei Abschnitte der Hose fehlen in der Liste');
  for (const s of pflicht) { assert.equal(auf(), false, `offen vor ${s.id}`); T.welt.missionEnde(s.id, { result: 'success' }); }
  assert.equal(auf(), true);
  for (const s of pflicht.filter(x => noetig.has(x.id))) { T.welt.stand.missionen[s.id].done = false; assert.equal(auf(), false, `offen ohne ${s.id}`); T.welt.stand.missionen[s.id].done = true; }
  for (let i = 1; i <= 4; i++) { assert.ok(K.missionOffen(`missionen-abreise-${i}`, T.welt.kontext()).ok, `Abschnitt ${i}`); if (i < 4) assert.equal(K.missionOffen(`missionen-abreise-${i + 1}`, T.welt.kontext()).ok, false); T.welt.missionEnde(`missionen-abreise-${i}`, { result: 'success' }); }
});

test('Im Xtra Time gibt es von halb sechs bis sieben nur Bier, danach ist bis zwölf zu; Mick und die letzten Fans sind da', () => {
  const T = testWelt(); T.view('xtra-time', 8, 8); T.welt.stelle({ zeit: '06:00', tag: 'mi' });
  const an = () => K.karte('gastro-xtra', T.welt.kontext()).posten.filter(p => !p.aus).map(p => p.p.id.slice(7)).sort();
  assert.deepEqual(an(), ['dosenbiertoast', 'pintgross', 'pintklein']); assert.ok(K.karte('gastro-xtra-kueche', T.welt.kontext()).posten.every(p => p.aus && /nur Bier/.test(p.grund)));
  const da = id => { const f = F.figur(T.welt.figuren, id); return F.stand(T.welt.figuren, f, T.welt.lage)?.e?.ort || null; };
  assert.equal(da('gastro-mick'), 'xtra-time.bar'); assert.equal(da('gastro-fan'), 'xtra-time.tische');
  T.welt.stelle({ zeit: '08:00', tag: 'mi' }); assert.equal(T.welt.darfDurch('xtra-time'), false); T.welt.stelle({ zeit: '13:00', tag: 'mi' }); assert.ok(an().length > 6);
});

test('Entdeckt wird vor Ort: Erst wer in der Nähe war, sieht den Startpunkt auf der Übersichtskarte; drinnen liegt er an der Tür', () => {
  const T = testWelt(); let v = T.view('out', 58.5, 118); T.welt.takt(600); assert.deepEqual(v.ebene.marken().map(m => m.id), []);
  v.u.y = 112; T.e.t += 1200; T.welt.takt(1200); assert.deepEqual(v.ebene.marken().map(m => m.id), ['missionen-liegenkrieg']);
  v.ebene.verlaesst(); v = T.view('spa', 6.5, 19); T.welt.takt(1200); v.ebene.verlaesst(); v = T.view('out', 60, 60); T.welt.takt(16);
  const m = v.ebene.marken().find(q => q.id === 'missionen-sauna'); assert.ok(m && Math.hypot(m.x - 118, m.y - 42) < 1);
  assert.ok(T.welt.stand.flags['missionen-da-missionen-sauna']); assert.deepEqual(K.cleanStand(JSON.parse(JSON.stringify(T.welt.stand))).flags['missionen-da-missionen-sauna'], true);
});
