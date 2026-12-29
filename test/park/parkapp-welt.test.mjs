// Schatzsuche, Onride-Fotos, Plan, Infokarte und Kamerafahrt der Park-App
import test from 'node:test';
import assert from 'node:assert/strict';
import { los } from './parkapp-hilfe.mjs';
import { KARTEN, ORTE } from './hilfe.mjs';
import { SIEGEL, PUNKTE, waerme, stufe } from '../../js/park/parkapp/schatz.js';
import { BAHNEN, LOKALE, clean } from '../../js/park/parkapp/daten.js';
import { spruch } from '../../js/park/parkapp/fotos.js';
import { hausBei } from '../../js/park/parkapp/haus.js';
import * as F from '../../js/ibiza/figuren.js';
import { fakeG } from './hilfe.mjs';
import { PARK } from '../../js/park/daten.gen.js';
import * as FL from '../../js/park/parkapp/flug.js';

const REST = T => T.welt.stand.tasche;
test('Schatzsuche: Start an der Information, sieben Siegel in Folge, Tipps, heiß und kalt, Kiste am Hafenbecken', () => {
  const T = los({ zeit: '10:00' }); T.hin('park-info-ha.schatzsuche', 'schatzsuche'); T.rede('parkapp-schatz-start'); T.sag('Wir suchen'); assert.equal(T.welt.stand.flags['parkapp-schatz'], 1); assert.equal(T.welt.blatt.seite, 'schatz'); T.bild();
  T.tu('tipp'); assert.equal(T.welt.blatt.tipps.length, 1); T.tu('tipp'); assert.equal(T.welt.blatt.tipps.length, 2); assert.equal(T.welt.blatt.mehr, false); T.bild();
  for (const [i, q] of SIEGEL.entries()) {
    if (q.at) { T.welt.versetze({ karte: ORTE[q.ort].map, at: q.at }); T.v = T.view(ORTE[q.ort].map, q.at[0] + 0.5, q.at[1] + 0.5, 3); T.vor(0); } else T.hin(q.ort, q.platz, q.was);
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
const laufe = (T, max = 4000) => { for (let i = 0; i < max && T.welt.reise; i++) { T.welt.takt(100); const v = T.e.versetzt.at(-1); if (v && v !== T.letzte) { T.letzte = v; T.v = T.view(v.karte, v.x, v.y, 3); } } return T.v.u; };
test('Der Weg zur Kiste endet bei Tjark: über die Spur, über „Hinlaufen“ und über den Plan', () => {
  const enno = T => F.stand(T.welt.figuren, T.welt.figuren.figs.find(q => q.def.id === 'parkapp-schatz-ziel'), T.welt.lage), weit = (T, u) => { const p = enno(T); assert.equal(p.karte, T.welt.karte); return Math.hypot(p.x - u.x, p.y - u.y); };
  for (const ort of ['park.leuchtturm', 'park.hafenbecken']) { const T = los({ zeit: '14:00' }); T.hin('park.hansaplatz', 'treff'); assert.ok(T.welt.reiseNach(ort), ort); const u = laufe(T); assert.equal(T.welt.reise, null, ort); assert.ok(weit(T, u) < 5, `${ort}: ${weit(T, u).toFixed(1)} Felder von Tjark`); T.vor(0); T.welt.zu(); T.welt.umschauen(); assert.ok(T.welt.blatt.wahl.some(q => /Tjark/.test(q.text)), T.welt.blatt.wahl.map(q => q.text).join(' · ')); }
  const T = los({ zeit: '14:00' }); T.welt.stand.flags['parkapp-schatz'] = 8; T.app('schatz'); T.tu('weg', T.bild().match(/data-id="weg" data-w="([^"]+)"/)[1]); const ziel = T.welt.stand.flags['ziel-ort'];
  const male = () => (T.v.st.objs ||= [], T.v.ebene.male('boden', fakeG(), { x0: 0, y0: 0, x1: 20, y1: 20 }, T.e.t));
  T.v = T.view('park', 201.5, 211.5, 3); T.vor(0); male(); assert.equal(T.welt.stand.flags['ziel-ort'], ziel, 'am Kai, schon im Hafenbecken, bleibt die Spur'); assert.ok(T.welt.reiseNach(ziel)); const u = laufe(T); assert.ok(weit(T, u) < 5); T.vor(0); male(); assert.equal(T.welt.stand.flags['ziel-ort'], undefined, 'angekommen');
  for (const [zeit, da] of [['08:00', false], ['09:30', true], ['20:50', true], ['21:30', false]]) { const p = enno(los({ zeit })); assert.equal(!!p, da, `${zeit}: ${p?.x}|${p?.y}`); }
});
test('Das Siegel des Eises liegt im Eis: in der Klimaschleuse, auf der Seite der Polarwelt, auf freiem Boden', () => {
  const q = SIEGEL[5], [x, y] = q.at, T = los(), p = F.stelleVon(PUNKTE[5], ORTE), r = ORTE['park.tor-eis'].rect; assert.deepEqual([p.karte, p.x, p.y], ['park', x + 0.5, y + 0.5]); assert.ok(x >= r[0] && x <= r[2] && y > (r[1] + r[3]) / 2 && y <= r[3], 'südliche Hälfte der Schleuse'); assert.ok(T.welt.figuren.N.G.park.frei(p.x, p.y));
});
test('Onride-Fotos: Die App zeigt die Bilder aus dem Mitfahr-Pass, mit derselben Kamera, und schickt einen Abzug in den Chat', () => {
  const T = los({ zeit: '11:00' }), tag = T.welt.lage.tag, bild = (min, n) => ({ wer: ['viktor', 'christian'], sitz: 0, wahl: 0, tag, min, fotos: [{ nr: 0, tempo: 60, h: 9, g: 2 }, { nr: 1, tempo: 40, h: 3, g: 1 }].slice(0, n) });
  T.app('fotos'); assert.equal(T.welt.blatt.fotos.length, 0); assert.match(T.bild(), /Noch kein Foto/); T.welt.stand.pakete.bahnen = { v: 1, fahrten: 2, bild: { inka: bild(610, 2), turm: bild(650, 1) } };
  T.app('fotos'); assert.deepEqual(T.welt.blatt.fotos.map(f => f.x), ['turm', 'inka'], 'das neueste zuerst, auch von Bahnen mit einer Kamera'); T.bild(); T.tu('foto', 'inka'); assert.match(T.bild(), /Kamera 1 von 2/); T.tu('kamera', 'inka'); assert.equal(T.welt.stand.pakete.bahnen.bild.inka.wahl, 1, 'die Wahl gilt auch im Pass'); assert.match(T.bild(), /Kamera 2 von 2/);
  T.tu('schicke', 'inka'); assert.equal(T.welt.blatt.seite, 'chat'); assert.ok(T.welt.blatt.posts.some(p => p.foto?.x === 'inka')); assert.ok(T.st().chat.length >= 2); T.bild(); T.tu('schicke', 'inka'); assert.equal(T.st().chat.filter(c => c.foto && c.wer === 'ich').length, 1);
  T.welt.stand.pakete.bahnen.bild.inka = bild(660, 2); assert.equal(T.st().chat.find(c => c.foto).foto.bild.min, 610, 'im Chat bleibt der Abzug von damals'); T.app('foto', { bahn: 'inka' }); assert.equal(T.welt.blatt.foto.chat, false); assert.equal(clean(JSON.parse(JSON.stringify(T.st()))).chat.find(c => c.foto).foto.bild.min, 610);
  for (let i = 0; i < 9; i++) assert.ok(spruch({ x: 'inka', bild: bild(600 + i, 1) })); assert.deepEqual(BAHNEN.map(b => b.kam > 0), BAHNEN.map(() => true), 'an jeder Bahn hängt eine Kamera'); for (const x of ['dive', 'mlc', 'inka', 'familie', 'flug', 'eis']) assert.equal(BAHNEN.find(b => b.id === x).kam, 2, x);
  T.app('fotos'); T.tu('pass'); assert.equal(T.welt.blatt.art, 'album'); assert.equal(T.welt.blatt.id, 'bahnen-pass');
});
test('Plan: alle Orte sind bekannt, die Suche ist da; Einstieg über Tasche und Knopf', () => {
  const T = los(); T.vor(1); for (const [o] of KARTEN.park.welt.plan) assert.ok(T.welt.stand.kennt.includes(o), o); assert.equal(REST(T)['parkapp-handy'], 1);
  T.welt.benutze('parkapp-handy'); assert.equal(T.welt.blatt?.form, 'parkapp-app'); assert.equal(REST(T)['parkapp-handy'], 1, 'das Handy bleibt');
});
test('Infokarte: jedes Haus der Außenkarte, mit und ohne Tür; Rechenkern fehlt nirgends', () => {
  const T = los({ zeit: '12:30' }); let n = 0;
  for (const b of BAHNEN) for (const h of b.haus.slice(0, 1)) { const r = ORTE[`park.${h}`]?.rect; assert.ok(r, h); T.welt.zu(); assert.equal(T.welt.haus((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, undefined), true, h); T.bild(); n++; assert.ok(T.welt.blatt.bahnen.length || T.welt.blatt.ort !== `park.${h}`, `${h} zeigt keine Bahn, sondern ${T.welt.blatt.ort}`); }
  for (const l of LOKALE) { const h = `park-${l.ort.split('.')[0].replace(/^park-/, '').replace(/-(ug|og\d)$/, '')}`; const o = ORTE[`park.${h.slice(5)}`]; assert.ok(o, h); T.welt.zu(); let [x, y] = [(o.rect[0] + o.rect[2]) / 2, (o.rect[1] + o.rect[3]) / 2]; for (let i = 0; hausBei(x, y) !== `park.${h.slice(5)}`; i++) { assert.ok(i < 9999, h); x = o.rect[0] + i % 99; y = o.rect[1] + Math.floor(i / 99); } /* das Hafenhotel hat in der Mitte einen Hof */ assert.equal(T.welt.haus(x, y, `${h}`), true); T.bild(); assert.ok(T.welt.blatt.lokale.some(q => q.id === l.id), `${l.id}: ${T.welt.blatt.ort}`); }
  for (const [id, o] of Object.entries(ORTE)) if (o.map === 'park' && o.rect) { const h = hausBei((o.rect[0] + o.rect[2]) / 2, (o.rect[1] + o.rect[3]) / 2); if (h && h !== n) { T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-haus', ort: h } } }); T.bild(); n++; } assert.ok(id); }
  assert.ok(n > 60, `${n} Häuser`);
  T.welt.zu(); const g = ORTE['park.kesselhaus'].rect; T.welt.haus((g[0] + g[2]) / 2, (g[1] + g[3]) / 2, 'park-kesselhaus'); T.tu('app', 'lokal:kesselhaus'); assert.equal(T.welt.blatt.form, 'parkapp-app'); assert.equal(T.welt.blatt.seite, 'lokal');
  assert.equal(T.welt.haus(280, 415, undefined), false, 'der Weg ist kein Haus');
});
test('Infokarte: Sie nennt das Haus unter dem Finger, und „Hineingehen“ führt in genau dieses', () => {
  const T = los({ zeit: '12:30' }), tipp = (x, y, enter) => { T.welt.zu(); assert.equal(T.welt.haus(x + 0.5, y + 0.5, enter), true, `${x}|${y}`); T.bild(); return T.welt.blatt; }, wege = () => [...T.bild().matchAll(/data-id="(hinein|weg)" data-w="([^"]*)"/g)].map(m => m[2]);
  for (const [x, y, fremd] of [[136, 218, 'Sturmbucht'], [144, 148, 'Hafenrundfahrt'], [202, 255, 'Schmugglergrotte']]) { const b = tipp(x, y, 'park-hafenkneipe'); assert.ok(!b.name.includes(fremd), `${x}|${y}: ${b.name}`); assert.equal(b.enter, undefined); assert.deepEqual(wege(), []); assert.equal(b.nah.length, 2); }
  T.tu('haus', T.welt.blatt.nah[0].id); assert.equal(T.welt.blatt.ort, ORTE[T.welt.blatt.ort] && T.welt.blatt.seite); T.bild();
  for (const key of ['mini-fabrik', 'walzwerk', 'hafenrundfahrt', 'tempelpfad', 'schaltzentrale', 'tor-hafen']) { T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-haus', ort: `park.${key}`, tuer: 'park-wc' } } }); assert.equal(T.welt.blatt.enter, '', key); assert.match(T.bild(), />Hingehen</); assert.deepEqual(wege(), [`park.${key}`, `park.${key}`]); T.tu('hinein', `park.${key}`); assert.equal(T.welt.reise?.ort, `park.${key}`); T.welt.reiseAus(); }
  assert.equal(tipp(189, 343, 'park-wc').nah[0].id, 'park.mini-fabrik', 'das Haus neben der Mini-Fabrik'); assert.deepEqual(wege(), []);
  // jedes feste Feld der Karte: Was die Karte nennt, liegt unter dem Finger; hinein geht es nur in dieses Haus
  const rows = KARTEN.park.layouts[0].map, legend = KARTEN.park.legend, drin = (P, X, Y) => P.reduce((c, [a, b], i) => { const [d, e] = P.at(i - 1); return (b > Y) !== (e > Y) && X < (d - a) * (Y - b) / (e - b) + a ? !c : c; }, false); let n = 0;
  for (let y = 0; y < 560; y += 3) for (let x = y % 2; x < 560; x += 3) if (rows[y][x] === '#') { const h = hausBei(x + 0.5, y + 0.5); if (!h) continue; n++; assert.ok(drin(PARK.orte[h.slice(5)].umriss, (x + 0.5) * PARK.karte.feld, (y + 0.5) * PARK.karte.feld), `${x}|${y}: ${h}`); }
  assert.ok(n > 2000, `${n} Felder`);
  for (const key of Object.keys(PARK.orte)) { T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-haus', ort: `park.${key}` } } }); assert.ok(['', `park-${key}`, key.startsWith('wc-') ? 'park-wc' : ''].includes(T.welt.blatt.enter), `${key} → ${T.welt.blatt.enter}`); }
  // genau auf die Tür getippt geht es ohne Karte hinein
  T.welt.zu(); let t = 0; rows.forEach((r, y) => [...r].forEach((c, x) => { const e = legend[c]?.enter; if (e) { assert.equal(T.welt.haus(x + 0.5, y + 0.5, e), false, `Tür ${x}|${y}`); t++; } })); assert.ok(t > 60);
});
test('Infokarte einer Toilette: Hinein geht es durch die Tür dieses Häuschens, auch wenn eine andere näher liegt', () => {
  const T = los({ zeit: '12:30' }), t = ORTE['park.wc-ha5'].spots.tuer[0]; T.hin('park.wc-ha', 'treff'); T.welt.zu(); T.welt.tun({ wirkung: { blatt: { id: 'parkapp-haus', ort: 'park.wc-ha5' } } }); T.tu('hinein', 'park.wc-ha5'); laufe(T);
  assert.equal(T.welt.karte, 'park-wc'); const h = T.welt.heimTuer('park-wc'); assert.ok(Math.hypot(h.x - t[0], h.y - t[1]) < 2, JSON.stringify(h));
});
test('Kamerafahrt: Was der Satz nennt, ist im Bild, während er dasteht', () => {
  for (const [i, [von, text, ort]] of FL.KAPITEL.entries()) { if (!ort) continue; const O = ORTE[ort], r = O.rect, x = (r[0] + r[2] + 1) / 2, y = (r[1] + r[3] + 1) / 2, bis = FL.KAPITEL[i + 1]?.[0] ?? FL.DAUER; let da = 0, n = 0;
    for (let t = von; t < bis; t += 0.1) { const q = FL.kamera(t), b = 412 / 32 / q.zoom / 2, h = 780 / 32 / q.zoom / 2; n++; // Handy 412 × 780, unten liegt das Blatt (125 Punkte)
      if (q.karte === O.map && (O.kind === 'zone' ? q.x > r[0] && q.x < r[2] && q.y > r[1] && q.y < r[3] : Math.abs(x - q.x) < b && y > q.y - h && y < q.y + h - 125 / 32 / q.zoom)) da++; }
    assert.ok(da / n >= 0.6, `${ort}: ${Math.round(da / n * 100)} % von „${text({ s: { flags: {} } })}“`); }
  assert.ok(FL.KAPITEL.filter(q => q[2]).length >= 14);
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
  assert.match(FL.start({ ...T.welt.kontext(), gerade: () => [{ akt: { id: 'bahnen-dive-fahrt' } }] }), /Erst zu Ende/, 'mitten in einer Fahrt führt die Fahrt die Kamera'); assert.equal(FL.fliegt(), false);
});
