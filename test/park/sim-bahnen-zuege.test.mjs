// Park-Simulation, Modul bahnen: Wo ist jeder Zug? Wagen gegen Blockgrenzen, Halt, Räumung, Betriebsschluss, und Befehle, die sich überlagern.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../js/park/sim/bahnen/index.js';
import { STRECKEN } from '../../js/park/sim/bahnen/strecken.gen.js';
import { LINIEN } from '../../js/park/sim/bahnen/linien.gen.js';
import { PARK, ctxNeu, laufe, uhr } from './sim-hilfe.mjs';

const ALLE = Object.keys(M.FAHRGESCHAEFTE), r1 = (x) => Math.round(x * 10) / 10, weit = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
// Ein Tag, an dem von selbst nichts ausfällt
const RUHIG = (() => { for (let seed = 1; ; seed++) { const z = M.neu(PARK, 3), ctx = ctxNeu({ seed }); laufe(M, z, ctx, { minuten: 1440, dt: 60 }); if (!ctx.ereignisse.some((e) => /still|stoer/.test(e.art))) return seed; } })();
const offenUm = (minute, modus = 'simulation', lagen = {}) => { const z = M.neu(PARK, 3), ctx = ctxNeu({ modus, seed: RUHIG, lagen }); laufe(M, z, ctx, { minuten: minute }); return [z, ctx]; };
const bis = (z, ctx, ende) => laufe(M, z, ctx, { minute: z.uhr, minuten: ende - z.uhr });
const stand = (z, ctx, id) => M.lage(z, ctx).fahrgeschaefte[id];
const tu = (z, ctx, art, bahn, mehr) => M.befehl(z, { art, bahn, ...mehr }, ctx);
// Blöcke, in denen ein Zug mit einem Wagen steht, aus dem Ort der Zugmitte, der Zuglänge und den Blockgrenzen der Strecke
function belegte(S, z) {
  const L = S.mess.laenge, halb = S.wagen * S.wagenLaenge / 2, aus = new Set();
  for (let o = -halb; o <= halb + 1e-9; o += halb / 10) { const s = (((z.meter + S.start + o) % L) + L) % L; aus.add(S.bloecke.findIndex((b) => (b.von < b.bis ? s >= b.von && s < b.bis : s >= b.von || s < b.bis))); }
  return aus;
}
const doppelt = (S, Z) => { const B = Z.map((z) => belegte(S, z)); return B.some((a, i) => B.some((b, j) => j > i && [...a].some((x) => b.has(x)))); };

test('Blocksicherung an den Wagen: nie Wagen zweier Züge im selben Block, eine Stunde Betrieb, Halt und Betriebsschluss', (t) => {
  const [z, ctx] = offenUm(541), geparkt = M.neu(PARK, 3), schlecht = [];
  for (const [id, S] of Object.entries(STRECKEN)) {
    if (!S.bloecke) continue; let sek = 0, luecke = Infinity;
    const pruefe = (Z, wann) => {
      if (doppelt(S, Z)) { sek++; if (sek === 1) schlecht.push(`${id} ${wann}: ${Z.map((x) => `Zug ${x.nr} bei ${x.meter} m`).join(', ')}`); }
      for (let a = 0; a < Z.length; a++) for (let b = a + 1; b < Z.length; b++) { const d = Math.abs(Z[a].meter - Z[b].meter); luecke = Math.min(luecke, Math.min(d, S.mess.laenge - d) - S.wagen * S.wagenLaenge); }
    };
    for (let s = 0; s < 3600; s++) pruefe(M.zuege(id, 600 + s / 60), `Sekunde ${s}`);
    for (const b of S.bloecke) { const l = (((b.bis - b.von) % S.mess.laenge) + S.mess.laenge) % S.mess.laenge; if (l < S.wagen * S.wagenLaenge + 2 - 0.5) schlecht.push(`${id}: Block „${b.name}“ ist mit ${r1(l)} m kürzer als der Zug und 2 m Abstand`); }
    pruefe(M.zuege(id, 60, geparkt), 'geparkt');
    t.diagnostic(`${S.name}: ${sek} von 3.600 Sekunden mit Wagen zweier Züge im selben Block, kleinste Lücke zweier Züge ${r1(luecke)} m`);
    if (luecke < 1.9) schlecht.push(`${id}: Züge nur ${r1(luecke)} m auseinander`);
  }
  // wirklicher Betrieb ab der Öffnung, dann Notstopp, Räumung und Schluss
  for (let m = 541; m < 620; m++) {
    if (m === 590) for (const id of ALLE) tu(z, ctx, 'notstopp', id); if (m === 600) for (const id of ALLE) tu(z, ctx, 'evakuierung', id);
    laufe(M, z, ctx, { minute: m, minuten: 1 });
    for (const [id, S] of Object.entries(STRECKEN)) if (S.bloecke) for (let s = 0; s < 60; s += 2) if (doppelt(S, M.zuege(id, m + s / 60, z))) schlecht.push(`${id} ${uhr(m)}:${s}`);
  }
  assert.deepEqual(schlecht.slice(0, 12), []);
});

test('Räumung: Die Züge bleiben stehen, wo sie beim Halt standen, bis alle Gäste unten sind', (t) => {
  for (const id of ALLE) {
    const [z, ctx] = offenUm(700); tu(z, ctx, 'notstopp', id); bis(z, ctx, 707);
    const vor = M.zuege(id, 707, z), gaeste = stand(z, ctx, id).festsitzend; assert.equal(tu(z, ctx, 'evakuierung', id).ok, true); const nach = M.zuege(id, 707, z);
    const sprung = Math.max(...vor.map((x, i) => weit(x.ort, nach[i].ort))); assert.ok(sprung < 0.1, `${id}: springt beim Beginn der Räumung ${r1(sprung)} m`);
    bis(z, ctx, 709); if (STRECKEN[id]?.bloecke) assert.deepEqual(M.zuege(id, 709, z), vor, `${id}: bewegt sich während der Räumung`);
    bis(z, ctx, 716); assert.equal(stand(z, ctx, id).festsitzend, 0); assert.ok(gaeste > 0);
    const text = ctx.ereignisse.find((e) => e.art === 'bahnen-evakuierung' && e.bahn === id).text; assert.match(text, id === 'bahn-schweber' ? /Notantrieb/ : id === 'leuchtturm' ? /Notablass/ : /Steg und Treppe/);
  }
  const [z, ctx] = offenUm(700); tu(z, ctx, 'notstopp', 'bahn-dive'); bis(z, ctx, 707); tu(z, ctx, 'evakuierung', 'bahn-dive'); t.diagnostic('Sturz der Maschine während der Räumung: ' + M.zuege('bahn-dive', 707, z).map((x) => `Zug ${x.nr} am Ende von „${x.blockName}“ (${x.ort.map(Math.round).join('/')})`).join(', '));
});

test('Halt und Betriebsschluss: Turmgondel bleibt oben, Boote und Gondeln haben jede ihren Platz', (t) => {
  const [z, ctx] = offenUm(605); let m = 605; const hoch = () => M.zuege('leuchtturm', m, z)[0].ort[2]; while (hoch() < 57) { bis(z, ctx, m + 1); m++; }
  const oben = hoch(); tu(z, ctx, 'notstopp', 'leuchtturm'); bis(z, ctx, m + 3); m += 3; t.diagnostic(`Leuchtturm: ${oben} m vor dem Notstopp, ${hoch()} m drei Minuten danach, ${stand(z, ctx, 'leuchtturm').festsitzend} Gäste an Bord`); assert.equal(hoch(), oben);
  tu(z, ctx, 'evakuierung', 'leuchtturm'); bis(z, ctx, m + 6); m += 6; assert.equal(hoch(), LINIEN.leuchtturm.unten, 'nach dem Notablass ist die Gondel unten');
  const zu = M.neu(PARK, 3), c = ctxNeu({ modus: 'simulation', seed: RUHIG }); laufe(M, zu, c, { minuten: 60 }); const [spaet, d] = offenUm(1225);
  for (const id of ALLE) for (const [y, um] of [[zu, 60], [spaet, 1225]]) {
    const Z = M.zuege(id, um, y), l = STRECKEN[id]?.bloecke ? STRECKEN[id].wagen * STRECKEN[id].wagenLaenge : LINIEN[id]?.bootLaenge ?? 2; let nah = Infinity; assert.ok(Z.every((x) => !x.faehrt && x.tempo === 0), `${id} fährt um ${uhr(um)}`);
    for (let a = 0; a < Z.length; a++) for (let b = a + 1; b < Z.length; b++) nah = Math.min(nah, weit(Z[a].ort, Z[b].ort));
    if (um === 60) t.diagnostic(`${M.FAHRGESCHAEFTE[id].name}: ${Z.length} Einheiten geparkt${Z.length > 1 ? `, kleinster Abstand Mitte zu Mitte ${r1(nah)} m (Länge ${r1(l)} m)` : ''}`); assert.ok(nah > l - 0.02, `${id} um ${uhr(um)}: zwei Einheiten ${r1(nah)} m auseinander, Länge ${r1(l)} m`);
  }
});

// Eine Minute rechnen, dann diese Minute zeigen. Verglichen wird Ort für Ort; nr beginnt nach einer Betriebspause neu, deshalb zählt die nächste Einheit
test('Kein Sprung: Öffnung, Halt, Räumung, Neustart, Gewitter und Schluss, jede Sekunde für alle Einheiten', (t) => {
  const plan = { 552: ['notstopp'], 556: ['neustart'], 566: ['fernstopp'], 569: ['freigabe'], 578: ['notstopp'], 581: ['evakuierung'], 592: ['neustart'], 640: ['gewitter', { km: 5 }], 660: ['schliessen'] };
  const [z, ctx] = offenUm(538), vor = {}, schlimm = {}; let geprueft = 0;
  for (let m = 538; m < 675; m++) {
    if (plan[m]) for (const id of plan[m][0] === 'gewitter' ? ['alle'] : ALLE) tu(z, ctx, plan[m][0], id, plan[m][1]);
    laufe(M, z, ctx, { minute: m, minuten: 1 });
    for (const id of ALLE) { const leer = z.b[id].s === 'pruefung' || vor[id]?.leer; for (let s = 0; s < 60; s++) {
      const Z = M.zuege(id, m + s / 60, z), V = vor[id]?.Z; // Leerfahrt: nur eine Einheit ist zu sehen, Anfang und Ende sind ein Schnitt
      if (V && !(leer && s === 0)) for (const x of Z) { geprueft++; const mehr = (v) => weit(x.ort, v.ort) - Math.max(x.tempo, v.tempo) / 3.6; let ue = V[x.nr - 1] ? mehr(V[x.nr - 1]) : Infinity; if (ue > 0.5) for (const v of V) ue = Math.min(ue, mehr(v)); if (ue > (schlimm[id]?.[0] ?? 0)) schlimm[id] = [r1(ue), `${uhr(m)}:${s} ${z.b[id].s}`]; }
      vor[id] = { Z, leer: z.b[id].s === 'pruefung' };
    } }
  }
  t.diagnostic(`${geprueft} Schritte von einer Sekunde; größter Sprung über das Tempo hinaus: ${ALLE.map((id) => `${id} ${schlimm[id]?.[0] ?? 0} m`).join(', ')}`);
  for (const id of ALLE) assert.ok((schlimm[id]?.[0] ?? 0) <= 1, `${id}: ${schlimm[id]}`);
});

test('Schließen gilt auch für eine Bahn, die gerade steht: Nach Freigabe oder Neustart fährt sie nicht weiter', () => {
  for (const [halt, weiter] of [['fernstopp', 'freigabe'], ['notstopp', 'neustart']]) for (const modus of ['simulation', 'casual']) {
    const [z, ctx] = offenUm(700, modus), id = 'bahn-inka'; tu(z, ctx, halt, id); assert.ok(stand(z, ctx, id).festsitzend > 0);
    const a = tu(z, ctx, 'schliessen', id); assert.equal(a.ok, true); assert.equal(tu(z, ctx, weiter, id).ok, true); bis(z, ctx, 760);
    let f = stand(z, ctx, id); assert.equal(f.status, 'geschlossen', `${halt}, ${modus}`); assert.equal(f.proStunde, 0); assert.equal(f.festsitzend, 0);
    bis(z, ctx, 1100); assert.equal(stand(z, ctx, id).status, 'geschlossen'); assert.deepEqual(M.pruefe(z, ctx), []);
    assert.match(a.text, /56 Gäste/, 'die Antwort nennt die Gäste an Bord'); assert.equal(tu(z, ctx, 'oeffnen', id).ok, true); bis(z, ctx, 1130); f = stand(z, ctx, id); assert.equal(f.status, 'offen', 'nach dem Öffnen fährt sie wieder');
  }
  const [z, ctx] = offenUm(700); z.b['bahn-inka'].zu = true; assert.equal(M.pruefe(z, ctx).length, 1, 'der Selbsttest sieht eine geschlossene Bahn, die fährt');
});

test('Befehle: Nur die Namen aus BEFEHLE gelten, geerbte Eigenschaften und Listen nicht', () => {
  const [z, ctx] = offenUm(700), vor = JSON.stringify(z);
  for (const art of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf', '', null, undefined, 7, ['wartung'], { wartung: 1 }]) for (const bahn of ['bahn-dive', 'alle']) assert.equal(tu(z, ctx, art, bahn).ok, false, String(art));
  assert.equal(JSON.stringify(z), vor, 'der Zustand bleibt unberührt'); for (const art of Object.keys(M.BEFEHLE)) assert.doesNotMatch(tu(z, ctx, art, 'bahn-dive').text, /kennt der Fahrbetrieb nicht/);
});

test('Gewitter löst den Fernstopp ab: Die Züge fahren die Runde zu Ende, niemand sitzt fest', () => {
  for (const modus of ['simulation', 'casual']) {
    const [z, ctx] = offenUm(700, modus), id = 'bahn-inka'; tu(z, ctx, 'fernstopp', id); tu(z, ctx, 'gewitter', 'alle', { km: 5 }); bis(z, ctx, 710); assert.equal(stand(z, ctx, id).festsitzend, 56, 'der Fernstopp hält noch');
    assert.equal(tu(z, ctx, 'freigabe', id).ok, true); bis(z, ctx, 711); let f = stand(z, ctx, id); assert.equal(f.status, 'wettersperre', modus); assert.equal(f.festsitzend, 0); assert.ok(ctx.ereignisse.some((e) => e.art === 'bahnen-wetter' && e.bahn === id && /56 Gäste/.test(e.text)));
    bis(z, ctx, 890); assert.equal(stand(z, ctx, id).status, 'wettersperre'); assert.deepEqual(M.pruefe(z, ctx), []);
    tu(z, ctx, 'fernstopp', id); tu(z, ctx, 'gewitter', 'alle'); bis(z, ctx, 930); tu(z, ctx, 'gewitter', 'alle', { km: 30 }); f = stand(z, ctx, id); assert.equal(f.status, 'fernstopp', 'Status und Grund passen zusammen'); assert.equal(f.grund, 'Fernstopp aus der Zentrale');
  }
  // Die Zentrale (Modul sicherheit) hat die Störung behoben und gibt frei, während es gewittert: Der Defekt ist weg, die Gäste kommen in die Station
  const lagen = {}, [z, ctx] = offenUm(700, 'simulation', lagen), r = z.b['bahn-inka']; tu(z, ctx, 'notstopp', 'bahn-inka'); Object.assign(r, { s: 'stillstand', defekt: { teil: 'Kette am Lift', minuten: 50, seit: 700 } });
  lagen.sicherheit = { gestoppt: [{ bahn: 'Die Rache der Inka', grund: 'Stillstand' }] }; bis(z, ctx, 705); tu(z, ctx, 'gewitter', 'alle', { km: 5 }); bis(z, ctx, 710); lagen.sicherheit = { gestoppt: [] }; bis(z, ctx, 712);
  const f = stand(z, ctx, 'bahn-inka'); assert.deepEqual([f.status, f.festsitzend, f.defekt], ['wettersperre', 0, null]);
});

test('Wartung sofort: Wer „ab jetzt“ zusagt, beginnt in der nächsten Minute; sonst nennt die Antwort den Grund', (t) => {
  const id = 'bahn-inka', lagen = {}, faelle = {
    offen: () => {}, geschlossen: (z, c) => tu(z, c, 'schliessen', id), wettersperre: (z, c) => tu(z, c, 'gewitter', 'alle', { km: 5 }), 'Fernstopp mit Gästen': (z, c) => tu(z, c, 'fernstopp', id), 'Notstopp mit Gästen': (z, c) => tu(z, c, 'notstopp', id),
    'Notstopp, geräumt': (z, c) => { tu(z, c, 'notstopp', id); z.b[id].defekt = { teil: 'Kette am Lift', minuten: 50, seit: 700 }; tu(z, c, 'evakuierung', id); }, 'Fernstopp, geräumt': (z, c) => { tu(z, c, 'fernstopp', id); tu(z, c, 'evakuierung', id); },
    Stromausfall: () => { lagen.netze = { fahrgeschaefte: { [id]: { strom: false, frei: false } } }; }, 'Stromausfall, geräumt': (z, c) => { lagen.netze = { fahrgeschaefte: { [id]: { strom: false, frei: false } } }; bis(z, c, 701); tu(z, c, 'evakuierung', id); },
  };
  for (const [name, tun] of Object.entries(faelle)) {
    lagen.netze = null; const [z, ctx] = offenUm(700, 'simulation', lagen); tun(z, ctx); bis(z, ctx, 710); const vorher = stand(z, ctx, id).status, a = tu(z, ctx, 'wartung', id, { sofort: true }); bis(z, ctx, 711); const f = stand(z, ctx, id);
    t.diagnostic(`${name} (${vorher}): ${a.text}`); assert.equal(f.status === 'wartung', a.ok, `${name}: Antwort „${a.text}“, eine Minute später ${f.status}`);
    if (a.ok) { bis(z, ctx, 835); assert.ok(z.b[id].ver < 0.1, name); } else assert.equal(z.b[id].wart, false, `${name}: abgelehnt, aber vorgemerkt`);
    assert.deepEqual(M.pruefe(z, ctx), []);
  }
});
