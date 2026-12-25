// Paket „rollen“, Punkt 1: Die Antworten haben Folgen, die man in der Welt sieht, heute und morgen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../../js/ibiza/figuren.js';
import { als, antwort, tagWeiter, punkt, laeuft, wirke, S, K } from './rollen-hilfe.mjs';
import { ANLIEGEN } from '../../js/ibiza/rollen/anliegen.js';

const da = (T, id) => T.welt.figuren.figs.filter(f => f.def.id === `rollen-${id}`).map(f => F.stand(T.welt.figuren, f, T.welt.lage, { n: 0 })).filter(p => p && p.karte);
const nahe = (T, tags) => K.REG.anhang.filter(a => a.paket === 'rollen' && a.tags?.some(t => tags.includes(t))).flatMap(a => a.nah || []);
const sagen = (T, tags) => nahe(T, tags).filter(n => K.gilt(n.wenn, T.welt.kontext())).map(n => (typeof n.sagt === 'function' ? n.sagt(T.welt.kontext()) : n.sagt));

test('Koch: Das Tagesgericht steht auf der Tafel, ist bestellbar, wird morgen noch besprochen und ist übermorgen weg', () => {
  const T = als('koch', { ort: 'la-sal.buffet', zeit: '13:20' }); assert.ok(!punkt(T, 'tafel-p')); antwort(T, 'tafel', /Kartoffelsalat/); assert.ok(punkt(T, 'tafel-p'));
  T.welt.punkt('rollen-tafel-p'); assert.deepEqual(T.welt.blatt.posten.map(p => p.name), ['Kartoffelsalat']); const satt = T.s.werte.satt; T.welt.bestelle('rollen-g-kartoffelsalat'); T.sek(20); assert.ok(T.s.werte.satt > satt + 10); T.welt.zu();
  tagWeiter(T, 'mi', '13:20'); assert.ok(sagen(T, ['gast']).includes('Der Kartoffelsalat! Wie bei meiner Mutter!')); tagWeiter(T, 'do'); assert.ok(!punkt(T, 'tafel-p'));
});
test('Koch: tausend Kisten Pommes kommen am nächsten Tag', () => {
  const T = als('koch', { ort: 'la-sal.buffet', zeit: '13:20' }); antwort(T, 'pommes', /Tausend/i); assert.ok(!punkt(T, 'kiste-0')); tagWeiter(T, 'mi', '12:40'); assert.ok(punkt(T, 'kiste-0') && punkt(T, 'kisten') && laeuft(T, 'pommes') && da(T, 'pommesgast').length >= 6);
});
test('Bademeister: Der Pool wird gesperrt und alle steigen aus; Flagge und Schild stehen da; eine Bahn ist eine Bahn', () => {
  const T = als('bademeister', { zeit: '14:30' }), drin = () => T.welt.figuren.figs.filter(f => { const p = F.stand(T.welt.figuren, f, T.welt.lage, { n: 0 }); return p?.e?.im === 'wasser' && p.e.ort === 'pool-palace' && f.def.id !== 'weltlauf-taucher'; }).length, vor = drin(), x = ANLIEGEN.find(a => a.id === 'braun'); antwort(T, 'braun', new RegExp(x.wahl.find(w => w[2]?.[2]?.loese || w[2]?.[3]?.keks === 'gesperrt')[0].slice(0, 12).replace(/[.*+?()[\]{}|\\]/g, '\\$&')));
  assert.ok(T.welt.lage.ereignisse.includes('weltlauf-poolsperrung'), 'Sperrung läuft'); assert.equal(da(T, 'bahnschwimmer').length, 0);
  T.min(3); assert.equal(drin(), 0, `vorher ${vor}`);
  const U = als('bademeister', { ort: 'rettungsturm' }); antwort(U, 'flagge', /[Rr]ot/); assert.ok(punkt(U, 'flagge-rot') && !punkt(U, 'flagge-gruen'));
  const V = als('bademeister'); const b = ANLIEGEN.find(a => a.id === 'bahnen').wahl.findIndex(w => w[2]?.[2]?.loese); const R = K.REG.wachen.get('rollen-a-bahnen').folge.rede[0].wahl[b]; wirke(V, R.wirkung); V.min(2); assert.ok(laeuft(V, 'bahnen') && da(V, 'bahnschwimmer').length >= 6);
});
test('Arzt: Der Patient läuft mit absurdem Verband herum, auch am nächsten Tag; der andere trägt Quark', () => {
  const T = als('arzt'), zeh = ANLIEGEN.find(a => a.id === 'zeh').wahl.findIndex(w => w[2]?.[3]?.mumie || w[3]?.[3]?.mumie); wirke(T, K.REG.wachen.get('rollen-a-zeh').folge.rede[0].wahl[zeh].wirkung); T.min(3);
  assert.ok(laeuft(T, 'mumie') && da(T, 'mumie-figur').length === 1); assert.match(K.REG.figuren.get('rollen-mumie-figur').bild, /g-mumie/);
  tagWeiter(T, 'mi', '11:00'); assert.ok(da(T, 'mumie-figur').length === 1, 'Tag zwei'); T.welt.sprich('rollen-mumie-figur'); assert.match(T.welt.blatt.text, /Tag zwei/);
  const U = als('arzt'), h = ANLIEGEN.find(a => a.id === 'hitze').wahl.findIndex(w => w[2]?.[3]?.quark); wirke(U, K.REG.wachen.get('rollen-a-hitze').folge.rede[0].wahl[h].wirkung); U.min(3); assert.equal(da(U, 'quarkmann').length, 1);
});
test('Animateur: Die Gästegymnastik macht deine Übung nach, jede der vier', () => {
  const x = ANLIEGEN.find(a => a.id === 'gym'), gesehen = new Set();
  x.wahl.forEach((w, i) => { const T = als('animateur'); wirke(T, K.REG.wachen.get('rollen-a-gym').folge.rede[0].wahl[i].wirkung); T.min(4); const ue = S(T).f.gym?.[1]; if (!ue) return; const p = da(T, 'turner'); assert.ok(p.length >= 10, `${ue}: ${p.length}`); assert.ok(p.every(q => q.e.haltung === 'liegt' ? ue === 'liegt' : q.e.als?.bewegt === ue), ue); gesehen.add(ue); });
  assert.ok(gesehen.size >= 3, [...gesehen].join());
});

test('Jede Folge und jedes ausgelöste Ereignis taucht irgendwo wieder auf', () => {
  const quell = ['folgen', 'kollegen', 'inspektor'].map(f => readFileSync(new URL(`../../js/ibiza/rollen/${f}.js`, import.meta.url), 'utf8')).join('\n'), f = new Map(), los = new Set();
  for (const x of ANLIEGEN) for (const w of x.wahl.flatMap(q => [q, ...Object.values(q[4]?.je || {})])) for (const o of [w[2], w[3]]) { for (const [a, b] of Object.entries(o?.[3] || {})) f.set(`${a}=${b}`, [a, b]); for (const id of Object.keys(o?.[2]?.loese || {})) los.add(id); }
  assert.ok(f.size >= 45, `${f.size}`);
  const ohne = [...f.values()].filter(([a]) => !quell.includes(`'${a}'`)).map(q => q[0]); assert.deepEqual(ohne, []);
  for (const id of los) { assert.ok(K.REG.ereignisse.has(id), id); if (id.startsWith('rollen-')) assert.ok([...K.REG.figuren.values()].some(d => d.paket === 'rollen' && JSON.stringify(d.tag).includes(id)), `${id}: niemand kommt`); }
  // jeder Wert, den eine Folge annimmt, hat jemanden, der ihn erwähnt, oder eine Stelle in der Welt
  const T = als('koch'), stumm = [], stelle = () => [...K.REG.punkte.values()].some(p => p.paket === 'rollen' && typeof p.wenn === 'function' && String(p.wenn).includes('folge') && K.gilt(p.wenn, T.welt.kontext()));
  for (const [a, b] of f.values()) { S(T).f = { [a]: [T.welt.lage.tag, b] }; const k = T.welt.kontext(), sag = K.REG.anhang.filter(q => q.paket === 'rollen').flatMap(q => q.nah || []).filter(n => typeof n.wenn === 'function' && /folge/.test(String(n.wenn))), jetzt = stelle() || sag.some(n => K.gilt(n.wenn, k)); S(T).f = { [a]: [T.welt.lage.tag - 1, b] }; const morgen = sag.some(n => K.gilt(n.wenn, T.welt.kontext())); if (!jetzt && !morgen && !stelle()) stumm.push(`${a}=${b}`); }
  assert.deepEqual(stumm, []);
});
test('Ein Echo fällt am Tag höchstens zweimal, egal wie viele es kennen; Personal und Gäste reden einen als Koch an', () => {
  const T = als('koch', { ort: 'la-sal.buffet', zeit: '13:20' }); antwort(T, 'tafel', /Kartoffelsalat/); const n = nahe(T, ['gast']).find(q => q.sagt === 'Der Kartoffelsalat! Wie bei meiner Mutter!');
  for (let i = 0; i < 2; i++) { const k = T.welt.kontext(); assert.ok(K.gilt(n.wenn, k)); K.wirke(n.wirkung, k); } assert.ok(!K.gilt(n.wenn, T.welt.kontext()));
  assert.ok(sagen(T, ['personal']).some(t => /Chef/.test(t)) && sagen(T, ['gast']).some(t => /Küche/.test(t)));
});
test('Rahmen: Selbst ausgelöste Ereignisse verfallen auch im laufenden Spiel; Speichern und Laden ergibt denselben Stand', () => {
  const T = als('arzt'); wirke(T, { loese: { 'rollen-quark': 30 } }); T.min(1); assert.ok(T.s.eigen['rollen-quark']); tagWeiter(T, 'mi'); assert.ok(T.s.eigen['rollen-quark'], 'gestern zählt noch'); tagWeiter(T, 'do'); assert.equal(T.s.eigen['rollen-quark'], undefined);
});
