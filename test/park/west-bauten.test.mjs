// Park-Welt: Abnahme der Bauten im Reich der Maschinen und in der Hafenstadt. Je Bau des Auftrags: Er liegt an seiner Stelle, man kommt zu Fuß hin, nachts brennt in seiner Nähe Licht, tagsüber geht seine Tür auf und führt wieder hinaus, und vor ihm gibt es etwas auf Augenhöhe: eine Stelle zum Antippen oder jemanden zum Reden.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, ORTE, testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { PARK } from '../../js/park/daten.gen.js';
import { LATERNEN, BIRNEN, FEUER, NACHT } from '../../js/park/bild/karten.gen.js';

// [Kennung, Mitte x, y in Metern nach dem Auftrag (docs: Stufe 4 und 5)]
const MASCHINEN = [['giesshalle', 196, 379], ['turbinenhalle', 412, 473], ['mechanikerladen', 300, 461], ['schornstein-lounge', 335, 433], ['dampfkessel', 300, 412], ['kesselhaus', 356, 409], ['walzwerk', 262, 379], ['wc-ma', 290, 453], ['warte-dive', 227, 382], ['warte-mlc', 379, 434], ['premium-lounge', 345, 367], ['info-ma', 319, 441], ['wc-ma2', 250, 396], ['wc-ma3', 391, 383], ['wc-ma4', 303, 475], ['wc-ma5', 321, 348], ['wc-ma6', 278, 443], ['tor', 358, 494], ['tor-kohle', 427, 372], ['mini-fabrik', 258, 450], ['schaltzentrale', 327, 395], ['kesselplatz', 325, 394]];
const HAFEN = [['schmugglergrotte', 289, 299], ['hafenhotel', 161, 187], ['kapitaenskajuete', 213, 215], ['markthalle', 275, 267], ['hafenkneipe', 189, 234], ['schiffskammer', 218, 298], ['kontorhaus', 261, 221], ['rafting-station', 197, 300], ['eiskiosk', 237, 295], ['wc-ha', 253, 196], ['info-ha', 189, 280], ['wc-ha2', 177, 231], ['wc-ha3', 239, 154], ['wc-ha4', 298, 208], ['wc-ha5', 254, 290], ['tor-hafen', 217, 336], ['leuchtturm', 233, 262], ['hafenbecken', 230, 256], ['sturmbucht', 170, 308], ['hafenrundfahrt', 159, 212], ['hansaplatz', 225, 143]];
const G = F.gitter(KARTEN.park, 'park'), da = new Set(), M = PARK.karte.feld;
for (const q = [[253, 320]]; q.length;) { const [a, b] = q.pop(), s = a * 1000 + b; if (da.has(s) || a < 0 || b < 0 || a >= 560 || b >= 560 || !G.frei(a, b)) continue; da.add(s); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
const zuFuss = (x, y, r) => { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (da.has((Math.floor(x) + i) * 1000 + Math.floor(y) + j)) return true; return false; };
const rand = ([x0, y0, x1, y1], x, y) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
const LICHT = [...Array.from({ length: LATERNEN.length / 3 }, (_, i) => [LATERNEN[i * 3] / 32, LATERNEN[i * 3 + 1] / 32]), ...Array.from({ length: BIRNEN.length / 2 }, (_, i) => [BIRNEN[i * 2] / 32, BIRNEN[i * 2 + 1] / 32]), ...FEUER.map(q => [q[0] / 32, q[1] / 32])];

test('43 Bauten: alle da, an der Stelle des Auftrags (Abweichung unter 3 m), zu Fuß erreichbar, nachts mit Licht', () => {
  assert.equal(MASCHINEN.length + HAFEN.length, 43);
  for (const [id, x, y] of [...MASCHINEN, ...HAFEN]) {
    const O = ORTE[`park.${id}`]; assert.ok(O, `${id} fehlt`); const [x0, y0, x1, y1] = O.rect, S = O.spots || {}, tuer = S.tuer?.[0] || S.treff?.[0] || S.aussicht?.[0] || null;
    if (!['hafenhotel', 'hafenrundfahrt'].includes(id)) assert.ok(Math.hypot((x0 + x1 + 1) / 2 * M - x, (y0 + y1 + 1) / 2 * M - y) < 3, `${id} liegt bei ${((x0 + x1 + 1) / 2 * M).toFixed(0)}/${((y0 + y1 + 1) / 2 * M).toFixed(0)}, soll ${x}/${y}`);
    else assert.ok(rand(O.rect, x / M, y / M) === 0, id); // eine Häuserfront und ein Kanal: Die Mitte liegt im Umriss, nicht in der Mitte des Rechtecks
    if (tuer) assert.ok(zuFuss(tuer[0], tuer[1], 2), `${id}: Tür ${tuer} ist nicht zu Fuß zu erreichen`); else assert.ok([...da].some(s => rand(O.rect, Math.floor(s / 1000), s % 1000) < 3), `${id}: kein Weg heran`);
    const [lx, ly] = tuer || [(x0 + x1) / 2, (y0 + y1) / 2], nah = Math.min(...LICHT.map(([a, b]) => (tuer ? Math.hypot(a - lx, b - ly) : rand(O.rect, a, b)))); assert.ok(nah < 9, `${id}: das nächste Licht ist ${nah.toFixed(1)} Felder weg`);
  }
  assert.ok(NACHT.lampen[0].length > 50);
});

test('43 Bauten: Um 14 Uhr geht jede Tür auf, drinnen kommt man zu Fuß wieder an die Tür nach draußen, und vor jedem gibt es etwas zum Antippen oder jemanden zum Reden', () => {
  const T = testWelt({ sats: 9000 }); T.v = T.view('park', 253.5, 320.5, 3); T.welt.stelle({ zeit: '14:00' }); T.welt.takt(16); const nur = [], zahl = {}; let offen = 0;
  const leute = []; for (const f of T.welt.figuren.figs) { const p = F.stand(T.welt.figuren, f, T.welt.lage, { n: 0 }); if (p?.karte === 'park') leute.push([p.x, p.y]); }
  assert.ok(leute.length > 60, `${leute.length} Leute draußen`);
  const punkte = [...K.REG.punkte.values()].flatMap(p => (p.karte === 'park' && p.at ? [p.at] : p.ort && ORTE[p.ort]?.map === 'park' ? ORTE[p.ort].spots?.[p.platz] || [] : []));
  for (const [id] of [...MASCHINEN, ...HAFEN]) {
    const O = ORTE[`park.${id}`], innen = O.spots?.tuer?.[0]?.[2], n = punkte.filter(q => rand(O.rect, q[0], q[1]) < 5).length + leute.filter(q => rand(O.rect, ...q) < 5).length; zahl[id] = n;
    assert.ok(n > 0, `${id}: draußen nichts auf Augenhöhe`); if (!innen) { nur.push(id); continue; }
    const at = { x: Math.floor(O.spots.tuer[0][0]), y: Math.floor(O.spots.tuer[0][1]) }; assert.equal(KARTEN.park.legend[KARTEN.park.layouts[0].map[at.y][at.x]]?.enter, innen, `${id}: auf dem Feld ${at.x}/${at.y} ist keine Tür`);
    assert.equal(T.welt.darfDurch(innen), true, `${id}: um 14 Uhr zu: ${T.e.gesagt.at(-1)}`);
    const an = T.welt.tuerAnkunft('park', at, innen), I = KARTEN[innen], raus = new Set(Object.keys(I.legend).filter(c => I.legend[c].enter === 'back')), g = F.gitter(I, innen), [sx, sy] = an ? [an.x, an.y] : I.layouts[0].gate, war = new Set(), q = [[sx, sy]]; let heim = false; // von der Fußmatte zu Fuß bis zur Tür nach draußen
    while (q.length && !heim) { const [a, b] = q.pop(), s = `${a},${b}`, c = I.layouts[0].map[b]?.[a]; if (war.has(s) || c == null) continue; war.add(s); if (raus.has(c)) heim = true; else if (g.frei(a, b) || (a === sx && b === sy)) q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    assert.ok(heim, `${id}: aus ${innen} führt kein Weg hinaus`); offen++;
  }
  assert.deepEqual(nur.sort(), ['hafenbecken', 'hafenrundfahrt', 'hansaplatz', 'kesselplatz', 'leuchtturm', 'mini-fabrik', 'schaltzentrale', 'sturmbucht', 'tor', 'tor-hafen', 'tor-kohle', 'walzwerk'].sort());
  assert.equal(offen, 31);
});
