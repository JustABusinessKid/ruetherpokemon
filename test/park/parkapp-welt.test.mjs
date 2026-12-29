// Schatzsuche, Onride-Fotos, Plan, Infokarte und Kamerafahrt der Park-App
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import { KARTEN, ORTE } from './hilfe.mjs';
import { SIEGEL, PUNKTE, waerme, stufe } from '../../js/park/parkapp/schatz.js';
import { BAHNEN, LOKALE } from '../../js/park/parkapp/daten.js';
import { spruch } from '../../js/park/parkapp/fotos.js';
import { hausBei } from '../../js/park/parkapp/haus.js';
import * as FL from '../../js/park/parkapp/flug.js';

const REST = T => T.welt.stand.tasche;
test('Schatzsuche: Start an der Information, sieben Siegel in Folge, Tipps, heiß und kalt, Kiste am Hafenbecken', () => {
  const T = los({ zeit: '10:00' }); T.hin('park-info-ha.schatzsuche', 'schatzsuche'); T.rede('parkapp-schatz-start'); T.sag('Wir suchen'); assert.equal(T.welt.stand.flags['parkapp-schatz'], 1); assert.equal(T.welt.blatt.seite, 'schatz'); T.bild();
  T.tu('tipp'); assert.equal(T.welt.blatt.tipps.length, 1); T.tu('tipp'); assert.equal(T.welt.blatt.tipps.length, 2); assert.equal(T.welt.blatt.mehr, false); T.bild();
  for (const [i, q] of SIEGEL.entries()) {
    T.hin(q.ort, q.platz, q.was);
    assert.equal(stufe(T.welt.kontext()), i + 1); const w = waerme(T.welt.kontext()); assert.ok(w.stufe >= (q.i ? 2 : 3), `${q.name}: ${JSON.stringify(w)}`);
    T.welt.zu(); T.welt.tun({ wirkung: PUNKTE[i].tun.wirkung }); assert.ok(JSON.stringify(T.welt.stand).includes(`parkapp-siegel-${i + 1}`), 'steht im Album');
  }
  T.app('schatz'); assert.equal(T.welt.blatt.n, 8); T.bild(); T.app(); assert.ok(T.welt.blatt.dran.some(d => d.art === 'schatz'));
  T.hin('park.hafenbecken', 'aussicht'); const S = T.e.sats; T.rede('parkapp-schatz-ziel'); T.sag('Kiste öffnen'); assert.equal(T.e.sats, S + 2000); assert.equal(REST(T)['parkapp-muetze'], 1); assert.equal(T.welt.stand.flags['parkapp-schatz'], 9); T.app('schatz'); assert.match(T.bild(), /Schatz gehoben/);
  assert.match(T.rede('parkapp-schatz-ziel').text, /Kiste leer/);
});
test('Siegel: Der Punkt liegt an seiner Stelle und ist nur beim eigenen Rätsel zu sehen', () => {
  const T = los(); for (const [i, p] of PUNKTE.entries()) { const k = T.welt.kontext(); k.s.flags['parkapp-schatz'] = i + 1; assert.equal(p.wenn(k), true); k.s.flags['parkapp-schatz'] = i + 2; assert.equal(p.wenn(k), false); assert.ok(ORTE[p.ort], p.ort); }
});
test('Onride-Fotos: Fahrt mit Kamera legt zwei ab, ohne Kamera keins, teilen im Chat', () => {
  const T = los({ zeit: '11:00' }); T.vor(1); T.welt.stand.zaehler['akt:bahnen-inka-fahrt'] = 1; T.vor(1); assert.equal(T.st().fotos.length, 2); assert.deepEqual(T.st().fotos.map(f => f.kam), [1, 2]);
  T.welt.stand.zaehler['akt:bahnen-turm-fahrt'] = 1; T.vor(1); assert.equal(T.st().fotos.length, 2); T.app('fotos'); assert.equal(T.welt.blatt.fotos.length, 2); T.bild();
  const nr = T.st().fotos[0].nr; T.tu('foto', nr); T.bild(); T.tu('schicke', nr); assert.equal(T.welt.blatt.seite, 'chat'); assert.ok(T.welt.blatt.posts.some(p => p.foto?.nr === nr)); assert.ok(T.st().chat.length >= 2); T.bild(); T.tu('schicke', nr); assert.equal(T.st().chat.filter(c => c.foto === nr && c.wer === 'ich').length, 1);
  for (let i = 0; i < 9; i++) assert.ok(spruch({ nr: i, wer: ['viktor', 'christian'] }));
  T.welt.stand.zaehler['akt:bahnen-inka-fahrt'] = 40; T.vor(1); assert.ok(T.st().fotos.length <= 24);
});
test('Plan: alle Orte sind bekannt, die Suche ist da; Einstieg über Tasche und Knopf', () => {
  const T = los(); T.vor(1); for (const [o] of KARTEN.park.welt.plan) assert.ok(T.welt.stand.kennt.includes(o), o); assert.equal(REST(T)['parkapp-handy'], 1);
  T.welt.benutze('parkapp-handy'); assert.equal(T.welt.blatt?.form, 'parkapp-app'); assert.equal(REST(T)['parkapp-handy'], 1, 'das Handy bleibt');
});
test('Infokarte: jedes Haus der Außenkarte, mit und ohne Tür; Rechenkern fehlt nirgends', () => {
  const T = los({ zeit: '12:30' }); let n = 0;
  for (const b of BAHNEN) for (const h of b.haus.slice(0, 1)) { const r = ORTE[`park.${h}`]?.rect; assert.ok(r, h); T.welt.zu(); assert.equal(T.welt.haus((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, undefined), true, h); T.bild(); n++; assert.ok(T.welt.blatt.bahnen.length || T.welt.blatt.ort !== `park.${h}`, `${h} zeigt keine Bahn, sondern ${T.welt.blatt.ort}`); }
  for (const l of LOKALE) { const h = `park-${l.ort.split('.')[0].replace(/^park-/, '').replace(/-(ug|og\d)$/, '')}`; const o = ORTE[`park.${h.slice(5)}`]; assert.ok(o, h); T.welt.zu(); assert.equal(T.welt.haus((o.rect[0] + o.rect[2]) / 2, (o.rect[1] + o.rect[3]) / 2, `${h}`), true); T.bild(); assert.ok(T.welt.blatt.lokale.some(q => q.id === l.id), `${l.id}: ${T.welt.blatt.ort}`); }
  for (const [id, o] of Object.entries(ORTE)) if (o.map === 'park' && o.rect) { const h = hausBei((o.rect[0] + o.rect[2]) / 2, (o.rect[1] + o.rect[3]) / 2, null); if (h && h !== n) { T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-haus', ort: h } } }); T.bild(); n++; } assert.ok(id); }
  assert.ok(n > 60, `${n} Häuser`);
  T.welt.zu(); const g = ORTE['park.kesselhaus'].rect; T.welt.haus((g[0] + g[2]) / 2, (g[1] + g[3]) / 2, 'park-kesselhaus'); T.tu('app', 'lokal:kesselhaus'); assert.equal(T.welt.blatt.form, 'parkapp-app'); assert.equal(T.welt.blatt.seite, 'lokal');
  assert.equal(T.welt.haus(280, 415, undefined), false, 'der Weg ist kein Haus');
});
test('Kamerafahrt: 90 Sekunden, vier Welten, unter die Erde, zurück an die alte Stelle', () => {
  const T = los({ zeit: '12:00' }); const da = [T.v.u.x, T.v.u.y];
  let vor = FL.kamera(0); for (let t = 0.1; t < FL.DAUER; t += 0.1) { const q = FL.kamera(t); assert.ok(q.zoom > 0.2 && q.zoom < 1.5, `${t}: ${q.zoom}`); if (q.karte === vor.karte) { const d = Math.hypot(q.x - vor.x, q.y - vor.y); assert.ok(d < 3.5, `${t.toFixed(1)}: ${d.toFixed(1)} Felder in einem Zehntel`); } const K_ = KARTEN[q.karte]; assert.ok(K_ && q.x > 0 && q.y > 0 && q.x < 560 && q.y < 560); vor = q; }
  T.app(); T.tu('flug'); assert.ok(FL.fliegt()); let karten = new Set(), texte = new Set(), n = 0;
  while (FL.fliegt() && n++ < 6000) { T.welt.takt(100); const v = T.e.versetzt.at(-1); if (v && v !== T.letzte) { T.letzte = v; T.v = T.view(v.karte, v.x, v.y, 3); } karten.add(T.welt.karte); if (T.welt.blatt?.form === 'parkapp-flug') texte.add(T.welt.blatt.text); }
  assert.deepEqual([...karten], ['park', 'park-gaenge']); assert.ok(texte.size >= FL.KAPITEL.length, `${texte.size} Texte`); assert.equal(T.st().flug, null); assert.equal(T.welt.stand.zaehler['parkapp-flug'], 1);
  assert.deepEqual(T.e.versetzt.at(-1), { karte: 'park', x: Math.floor(da[0]), y: Math.floor(da[1]) }); T.bild();
  // Abbruch mitten im Flug
  T.welt.zu(); T.app(); T.tu('flug'); for (let i = 0; i < 40; i++) T.welt.takt(100); assert.equal(T.welt.blatt.form, 'parkapp-flug'); T.tu('flugaus'); assert.equal(T.st().flug, null); for (let i = 0; i < 20; i++) T.welt.takt(100); assert.equal(FL.fliegt(), false); assert.equal(T.welt.stand.zaehler['parkapp-flug'], 1);
});
