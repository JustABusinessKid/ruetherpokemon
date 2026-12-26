// Ibiza-Welt, Paket „gaeste“: Tagesabläufe. Jede Figur ist zu jeder Phase bei jedem Wetter und Ereignis am gewollten Ort, hat dort einen
// eigenen Spruch, die Anlage ist überall belebt, alle Stellen sind zu Fuß erreichbar, und das Ganze kostet je Bild fast nichts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, stelle, setWetter, PHASEN } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { findPath } from '../../js/quest/path.js';
import { KARTEN } from './hilfe.mjs';
import { kommt } from '../../js/ibiza/bild/fassaden.js';
import gaeste from '../../js/ibiza/gaeste/index.js';
import { PROGRAMM } from '../../js/ibiza/gaeste/programm.js';

const T0 = Date.UTC(2027, 7, 3, 9, 0), W = F.baue(KARTEN, K.ORTE), meine = W.figs.filter(f => f.def.paket === 'gaeste');
const um = (zeit, tag, wetter = 'schoen', min = 0) => { stelle({ versatz: 0 }); setWetter(wetter); stelle({ zeit, tag }, T0); for (const f of W.figs) f.c = null; return lage(T0 + min * K.MIN_MS, T0); };
const eintrag = (fig, L) => { const p = F.stand(W, fig, L, { n: 0 }); return p && p.e; };
const imRaum = (e, ort) => e.ort === ort || e.raum === ort || e.karte === ort;
const zaehl = (L, f) => meine.filter(fig => { const e = eintrag(fig, L); return e && f(e, fig); }).length;
// Zeichenkette aus einer Bedingung: nennt sie dieses Ereignis?
const nennt = (b, id) => JSON.stringify(b ?? null).includes(`"${id}"`);

test('Umfang: Engländer, viele Gästegruppen, jede Personalrolle mit den festen Kennungen und Tags', () => {
  const da = id => K.REG.figuren.get(id);
  assert.ok(da('gaeste-englaender').n >= 20 && da('gaeste-englaender').tags.includes('englaender'));
  for (const [id, tag] of Object.entries({ kellner: 'kellner', animateur: 'animateur', putzkolonne: 'putzkolonne', poolboy: 'poolboy', rezeption: 'rezeption', security: 'security' }))
    assert.ok(da(`gaeste-${id}`)?.tags.includes(tag) && da(`gaeste-${id}`).tags.includes('personal'), `gaeste-${id} trägt personal und ${tag}`);
  for (const r of ['rentner', 'familie', 'fruehschwimmer', 'paar', 'leser', 'selfie', 'sportler', 'kongress', 'anreise', 'abreise', 'strandgast', 'nachtschwaermer', 'junggesellen']) assert.ok(da(`gaeste-${r}`), r);
  assert.ok(meine.length >= 330, `${meine.length} Figuren`);
  for (const f of gaeste.figuren) assert.ok(f.name, `${f.id} hat einen Namen fürs Gespräch`);
});

test('Jeder Planeintrag hat ein tut, und zu jedem Ort und jeder Phase gibt es dafür einen eigenen Spruch (bei jedem Wochentag und Wetter)', () => {
  for (const f of gaeste.figuren) {
    if (f.id.endsWith('-wagen')) continue; // der Putzwagen redet nicht, man nimmt Handtücher
    const texte = new Map();
    for (const e of f.tag) {
      if (e.weg) continue;
      assert.ok(e.tut, `${f.id} ${e.von}: ohne tut`);
      const r = f.rede.find(q => q.wenn && Object.keys(q.wenn).every(k => k === 'tut' || k === 'bei') && q.wenn.tut === e.tut && (!q.wenn.bei || q.wenn.bei === e.ort));
      assert.ok(r, `${f.id} ${e.von} ${e.ort}: kein Spruch zu „${e.tut}“`);
      for (const t of [].concat(r.sagt)) { assert.ok(t.length > 8, `${f.id}: Spruch zu kurz`); const alt = texte.get(t); assert.ok(!alt || alt === e.tut, `${f.id}: derselbe Spruch für „${alt}“ und „${e.tut}“`); texte.set(t, e.tut); }
      assert.ok(r.wahl?.length, `${f.id}: zu „${e.tut}“ kann man nur zuhören`);
    }
  }
});

test('Jede Figur reagiert ungefragt (nah) und plaudert; Sprechblasen passen in 60 Zeichen', () => {
  for (const f of gaeste.figuren) {
    if (f.id.endsWith('-wagen')) continue;
    assert.ok(f.nah?.length && f.plausch?.length, `${f.id}: nah und plausch`);
    for (const t of [...f.nah.flatMap(n => (typeof n.sagt === 'function' ? [] : [].concat(n.sagt ?? []))), ...f.plausch.flatMap(p => p.zeilen || p)]) assert.ok(t.length <= 60, `${f.id}: „${t}“ (${t.length})`);
  }
});

test('Zu jeder Phase, bei jedem Wetter und an jedem Wochentag steht jede Figur an einer Stelle, die ihr Plan nennt; niemand hängt in der Luft', () => {
  for (const tag of K.WT) for (const w of ['schoen', 'regen', 'flut', 'nachflut']) for (const P of PHASEN) {
    const L = um(P.von, tag, w, 40);
    for (const fig of meine) {
      const p = F.stand(W, fig, L, { n: 0 });
      if (!p) continue;
      assert.ok(W.N.G[p.karte] && Number.isFinite(p.x) && p.e?.tut, `${fig.id} ${tag} ${P.id} ${w}`);
      // Regen: draußen bleibt nur, wer ein Dach hat (Schirm, Poolbar, Pergola), zum Bus muss oder erst recht schwimmt (samt Rauswurf). Flut: niemand sitzt, liegt oder schwimmt
      if (!p.geht && w === 'regen' && p.karte === 'out') assert.ok(fig.def.tags.includes('personal') || p.e.ort === 'kreisel' || ['schirm', 'theke'].includes(p.e.platz) || /Pergola|erst recht|herausgepfiffen/.test(p.e.tut) || /Sonnenschirm|Poolbar/.test(p.e.tut), `${fig.id} ${P.id} im Regen: ${p.e.tut} (${p.e.ort})`);
      if (!p.geht && w === 'flut' && p.karte === 'out') assert.equal(p.haltung, 'steht', `${fig.id} ${P.id} bei Flut: ${p.e.tut} (${p.e.ort})`);
    }
  }
});

test('Die Anlage ist belebt: zu den passenden Phasen sind die passenden Orte voll, und die Leute ziehen von Ort zu Ort', () => {
  const an = (zeit, tag, ort, min) => { const n = zaehl(um(zeit, tag, 'schoen', 10), e => imRaum(e, ort)); assert.ok(n >= min, `${tag} ${zeit} ${ort}: ${n} statt ${min}`); return n; };
  an('07:30', 'di', 'la-sal', 15); an('09:30', 'di', 'la-sal', 20); an('12:45', 'di', 'bossa', 8); an('15:30', 'di', 'pool-palace', 25); an('11:00', 'di', 'pool-ovalada', 5); an('15:30', 'di', 'pool-white-island', 15);
  an('15:30', 'di', 'strand-palace', 12); an('19:00', 'di', 'la-sal', 30); an('20:30', 'di', 'xtra-time', 15); an('20:30', 'di', 'the-stage', 20); an('22:30', 'di', 'xtra-time', 15); an('10:00', 'di', 'kongress', 10);
  an('09:55', 'di', 'lobby-palace', 12); an('22:30', 'di', 'nassau', 8); an('22:30', 'fr', 'nassau-tanit', 8); an('08:30', 'di', 'wing-3000', 2); an('19:00', 'di', 'sa-prunera', 15); an('13:30', 'di', 'portofino-terrasse', 6);
  for (const P of PHASEN) assert.ok(zaehl(um(P.von, 'mi', 'schoen', 30), () => true) >= 50, `${P.id}: zu wenige unterwegs`);
  // sichtbar unterwegs: innerhalb einer Viertelstunde nach dem Frühstück und vor dem Abendessen laufen viele zugleich
  for (const zeit of ['09:15', '12:30', '18:30']) { let max = 0; for (let m = 0; m < 20; m += 2) { const L = um(zeit, 'mi', 'schoen', m); max = Math.max(max, meine.filter(f => F.stand(W, f, L, { n: 0 })?.geht).length); } assert.ok(max >= 12, `${zeit}: nur ${max} laufen`); }
});

test('Engländer: morgens Handtücher auf Reihe eins und weg, mittags Poolbar, nachmittags rot auf der Liege, abends Sportsbar; bei Regen stur an der Poolbar', () => {
  const E = meine.filter(f => f.def.id === 'gaeste-englaender'), orte = L => E.map(f => eintrag(f, L)).filter(Boolean);
  assert.equal(orte(um('05:35', 'di')).length, 0);
  const frueh = um('08:00', 'di'), tuecher = F.ablagen(W, frueh, 'out').filter(a => a.fig.def.id === 'gaeste-englaender');
  const wach = E.filter(f => kommt(f, frueh.tag)).length; assert.ok(wach > 12 && tuecher.length === wach && orte(frueh).length === 0, `${tuecher.length} Handtücher von ${wach} Frühaufstehern, kein Engländer`);
  const reihe = tuecher.filter(a => K.stellen('pool-palace', 'liege').find(p => p[0] === a.x && p[1] === a.y)?.[2] === 1).length;
  assert.ok(reihe >= wach / 2, `${reihe} davon in Reihe eins`);
  assert.ok(orte(um('13:30', 'di')).every(e => ['bossa', 'pool-palace'].includes(e.ort)) && orte(um('13:30', 'di')).filter(e => e.ort === 'bossa').length >= 15);
  const nachm = orte(um('16:00', 'di'));
  assert.ok(nachm.every(e => e.als.rot >= 0.9 && e.haltung === 'liegt'), 'rot auf der Liege');
  assert.ok(orte(um('13:30', 'di')).every(e => e.als.rot < 0.5), 'mittags noch nicht');
  assert.ok(orte(um('21:00', 'di')).every(e => e.raum === 'xtra-time' || e.ort === 'xtra-time'));
  const regen = orte(um('16:00', 'di', 'regen')), n = o => regen.filter(e => e.ort === o || e.raum === o).length;
  assert.ok(n('bossa') >= 10 && n('pool-palace') >= 5 && n('xtra-time') >= 2 && regen.length === 24, `bei Regen: die Hälfte bleibt an der Theke, ein paar bewachen Reihe eins, der Rest spielt Billard (${n('bossa')}, ${n('pool-palace')}, ${n('xtra-time')})`);
  const flut = orte(um('16:00', 'di', 'flut')).filter(e => e.karte === 'out'); assert.ok(flut.length >= 3 && flut.length <= 8 && flut.every(e => e.haltung === 'steht'), 'bei Flut stehen noch ein paar, keiner sitzt');
  assert.equal(F.ablagen(W, um('08:00', 'di', 'regen'), 'out').filter(a => a.fig.def.id === 'gaeste-englaender').length, 0, 'bei Regen kein Handtuch');
  // sie nehmen einander und anderen Gästen Plätze weg: zwei Figuren haben nie denselben Platz, und nicht jeder bekommt einen Hocker
  const L = um('13:30', 'di'), theke = E.map(f => eintrag(f, L)).filter(e => e.ort === 'bossa' && e.pi >= 0).map(e => e.pi);
  assert.equal(new Set(theke).size, theke.length); assert.ok(theke.length < 24, 'einige gehen leer aus und stehen am Pool');
});

test('Personal: Schichten, Pausen im Personalbereich, Runden an allen passenden Orten, die Putzkolonne an jeder Zimmertür', () => {
  const rolle = (tag, zeit, w) => meine.filter(f => f.def.tags.includes(tag)).map(f => eintrag(f, um(zeit, 'mi', w))).filter(Boolean);
  assert.ok(rolle('kellner', '08:00').length >= 8 && rolle('kellner', '19:30').length >= 15 && rolle('kellner', '05:35').length === 0);
  assert.ok(rolle('kellner', '11:30').some(e => e.ort === 'personal.personalraum'), 'Pause im Personalraum');
  const orteVon = tag => new Set(meine.filter(f => f.def.tags.includes(tag)).flatMap(f => f.plan.filter(e => !e.weg).map(e => e.raum || e.ort)));
  for (const o of ['la-sal', 'sa-prunera', 'xtra-time', 'lobby-palace', 'pool-palace', 'portofino', 'dona-palazzo', 'first-wine', 'nassau', 'nassau-tanit', 'beachouse', 'bossa', 'olivera', 'shake-it', 'savina']) assert.ok(orteVon('kellner').has(o), `Kellner oder Barkeeper: ${o}`);
  for (const o of ['pool-palace', 'pool-ovalada', 'pool-white-island']) assert.ok(orteVon('poolboy').has(o), `Poolboy: ${o}`);
  for (const o of ['personal', 'lieferhof', 'dach-lobby', 'wirtschaftshof', 'lobby-palace', 'xtra-time', 'savina', 'the-stage']) assert.ok(orteVon('security').has(o), `Security: ${o}`); // die verbotenen Ecken des Pakets entdecken
  for (let i = 2; i <= 9; i++) {
    const P = meine.filter(f => f.def.tags.includes('putzkolonne') && f.plan.some(e => e.ort === `wing-${i}000.flur`));
    assert.ok(P.length >= 2, `Flügel ${i}000`);
    const x = new Set(P.flatMap(f => f.plan.filter(e => e.ort === `wing-${i}000.flur` && e.platz === 'zimmertuer').map(e => e.x)));
    assert.equal(x.size, 8, `Flügel ${i}000: alle acht Türpaare`);
  }
  // Schichtwechsel an der Rezeption: um halb drei gehen die einen und kommen die anderen, das Pult ist nie leer
  for (const z of ['05:40', '09:00', '13:00', '16:00', '20:30', '23:30']) assert.ok(rolle('rezeption', z).some(e => e.ort === 'lobby-palace.rezeption'), `Rezeption um ${z}`);
  assert.ok(rolle('putzkolonne', '12:00', 'nachflut').filter(e => /Flut/.test(e.tut)).length >= 15, 'nach der Flut schiebt die Putzkolonne Wasser');
  assert.ok(rolle('poolboy', '12:00', 'nachflut').every(e => e.haltung === 'schwimmt'), 'und die Poolboys fischen Liegen aus dem Becken');
});

test('Ereignisse werfen Tagesabläufe um: jede Animation und jedes fremde Ereignis, das im Plan steht, bringt seine Leute an den Ort', () => {
  const fremd = ['weltlauf-feueralarm', 'weltlauf-reisebus', 'weltlauf-hochzeit', 'weltlauf-jga', 'weltlauf-stromausfall', 'gastro-spiel', 'gastro-tor', 'strand-show', 'strand-minidisco', 'strand-seminar'];
  for (const id of [...PROGRAMM.map(p => p.id), ...fremd]) {
    const treffer = meine.flatMap(f => f.plan.filter(e => !e.weg && nennt(e.wenn, id)).map(e => ({ f, e })));
    if (id === 'gastro-spiel') continue; // nur Plausch und Umwelt
    assert.ok(treffer.length, `${id}: niemand reagiert`);
    const P = PROGRAMM.find(p => p.id === id), L0 = um(P ? P.um : '20:00', P?.tage[0] || 'sa', P?.wenn?.wetter === 'nass' ? 'regen' : 'schoen', P ? 12 : 5);
    if (P) assert.ok(L0.ereignisse.includes(id), `${id} läuft am ${P.tage[0]} um ${P.um}`);
    const L = P ? L0 : { ...L0, ereignisse: [...L0.ereignisse, id], sig: `${L0.sig}+${id}` };
    const da = meine.map(f => ({ f, e: eintrag(f, L) })).filter(({ e }) => e && nennt(e.wenn, id));
    if (P) {
      const wer = new Set(da.map(({ f }) => (f.def.tags.includes('animateur') ? 'animateur' : 'gast')));
      assert.ok(wer.has('animateur') && wer.has('gast') && da.length >= 3, `${id}: Animateur und Gäste sind da (${da.length})`);
    } else if (id === 'weltlauf-feueralarm') assert.ok(da.length >= 100, `${da.length} am Sammelplatz`);
  }
});

test('Zum Beginn einer Animation ist die Runde schon da: Animateure und Gäste sind vorher losgegangen und warten am Ort', () => {
  for (const P of PROGRAMM) {
    const w = P.wenn?.wetter === 'nass' ? 'regen' : 'schoen', vorher = um(P.um, P.tage[0], w, -4), wartet = meine.filter(f => /wartet, bis es losgeht/.test(eintrag(f, vorher)?.tut || ''));
    assert.ok(wartet.length >= 3, `${P.id}: ${wartet.length} warten`);
    const da = wartet.filter(f => { const p = F.stand(W, f, um(P.um, P.tage[0], w, 2), { n: 9 }); const e = eintrag(f, um(P.um, P.tage[0], w, 25)), O = K.ORTE[e.ort]; return p && p.karte === O.map && p.x >= O.rect[0] - 1 && p.x <= O.rect[2] + 2 && p.y >= O.rect[1] - 1 && p.y <= O.rect[3] + 2; });
    assert.ok(da.length >= wartet.length * 0.5, `${P.id}: nur ${da.length} von ${wartet.length} sind zum Beginn da`);
  }
});

test('Jede Stelle der Pläne ist mit der Wegsuche des Spiels zu Fuß erreichbar, auch in den Salinen (Notausgang figuren.js)', () => {
  const start = {}, gesehen = new Map();
  for (const [id, G] of Object.entries(W.N.G)) { const t = id === 'out' ? { x: 62, y: 60 } : W.N.kanten[id]?.[0]; if (t) start[id] = F.naheFrei(G, t.x, t.y, 9); } // Karten ohne Tür nach draußen (Stadt, Dach, Tunnel, Meer) haben keine Kante: Dort wohnt kein Gast
  for (const f of meine) for (const e of f.plan) {
    if (e.weg) continue;
    const key = `${e.karte}:${e.zx},${e.zy}`, G = W.N.G[e.karte], [a, b] = start[e.karte];
    if (!gesehen.has(key)) gesehen.set(key, (a === e.zx && b === e.zy) || findPath(G.w, G.h, G.feld, a, b, e.zx, e.zy, 0)?.length > 0);
    assert.ok(gesehen.get(key), `${f.id}: ${e.ort} (${key}) ist nicht erreichbar`);
  }
  assert.ok([...gesehen.keys()].length > 3000 && meine.some(f => f.plan.some(e => e.ort === 'salinen')));
});

test('Notausgang figuren.js: abgeschlossene Taschen gelten als zu, Räume mit Tür und große Flächen bleiben offen', () => {
  const wand = '#'.repeat(20), m = rows => ({ layouts: [{ map: rows }], legend: { P: { enter: 'back' } } });
  const G = F.gitter(m([wand, '#...######.........#', '#...######.........#', '#...######.........#', '#...######.........#', wand]));
  assert.ok(!G.frei(2, 2) && G.frei(12, 2), 'zwölf Felder ohne Tür: zu; 36 Felder: offen');
  assert.ok(F.gitter(m([wand, '#P..################', wand])).frei(2, 1), 'ein kleiner Raum mit Tür bleibt begehbar');
});

test('Leistung: das ganze Paket kostet je Bild im Mittel weniger als 2 ms (Pool am Nachmittag, Handy-Ausschnitt)', () => {
  const v = { x0: 40, y0: 90, x1: 62, y1: 124 };
  um('15:20', 'mi'); F.sichtbar(W, lage(T0, T0), 'out', v);
  const messe = schritt => { const z = []; let n = 0; for (let i = 0; i < 600; i++) { const L = lage(T0 + i * schritt, T0), t = performance.now(); n += F.sichtbar(W, L, 'out', v, { n: 3 }).length; z.push(performance.now() - t); } return { mittel: z.reduce((a, b) => a + b, 0) / z.length, n: n / z.length }; };
  const spiel = messe(16), hetze = messe(5_000);
  console.log(`# gaeste: ${meine.length} Figuren, im Bild ${spiel.n.toFixed(0)}, ${spiel.mittel.toFixed(3)} ms je Bild, im Härtetest ${hetze.mittel.toFixed(3)} ms`);
  assert.ok(spiel.n >= 20, `${spiel.n} im Bild`);
  assert.ok(spiel.mittel < 2, `${spiel.mittel.toFixed(2)} ms`); assert.ok(hetze.mittel < 8, `${hetze.mittel.toFixed(2)} ms`);
});
