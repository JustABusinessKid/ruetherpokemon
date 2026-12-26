// Ibiza-Welt, Paket „stadtleute“: die Rüthers in der Stadt (Sprüche, Eigenleben, Bekannte), „Man hört“, die Zählung für die Leistung und am Ende der ganze
// Weg des Pakets durch die Laufzeit: ankommen, tun, Folge.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { GEWOHNHEITEN } from '../../js/ibiza/eigenleben.js';
import { STADT_LEBEN } from '../../js/ibiza/stadtleute/ruethers.js';
import { stadt, steht, fig, sprich, waehle, kann, neben, geh, punkt, laufe, hatte, zaehle, S, O, SCHIFFSTAG } from './stadtleute-hilfe.mjs';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';

ohneZufall();
const { REG, ORTE, hat } = K, TEAM = ['christian', 'hildegard', 'micha', 'ramona', 'viktor'];

test('Sprüche: Jeder Rüther hat in der Stadt eigene Sätze, an mehreren Orten und zur Siesta', () => {
  const meine = REG.sprueche.filter(x => x.paket === 'stadtleute');
  for (const wer of TEAM) assert.ok(meine.filter(x => x.wer === wer).length >= 5, `${wer}: ${meine.filter(x => x.wer === wer).length} Regeln`);
  const hoere = (ort, zeit, wer) => { const T = stadt({ zeit, ort, team: [wer] }), l = new Set(); for (let i = 0; i < 40; i++) { const k = T.welt.kontext(); k.rng = () => (i + 0.5) / 40; const s = K.spruch(T.S(), k); if (s?.wer === wer) l.add(s.text); } return [...l].join(' | '); };
  assert.match(hoere('portal-taules', '11:00', 'viktor'), /Behauptung|Treppe, die lügt/);
  assert.match(hoere('kathedralplatz', '11:00', 'viktor'), /Bank|sitze ich|Postkarte/);
  assert.match(hoere('yachtsteg-1', '11:00', 'christian'), /Halvings|Yacht|Bitcoin/);
  assert.match(hoere('mercat-vell', '09:00', 'hildegard'), /Tomaten|Käse|kosten würde/);
  assert.match(hoere('laden-04', '11:00', 'ramona'), /Reduziert|Drei zum Preis|Hälfte/);
  assert.match(hoere('hippiemarkt', '20:00', 'micha'), /Wackelkontakt|Heißklebepistole/);
  assert.match(hoere('placa-parc', '15:00', 'hildegard'), /Mittags zu|Katzen/);
});

test('Eigenleben: Jeder hat in der Stadt eine eigene Gewohnheit mit echten Plätzen; wer Viktor stehen lässt, findet ihn auf einer Bank', () => {
  for (const wer of TEAM) { const l = STADT_LEBEN[wer]; assert.ok(l?.length, wer); for (const H of l) { assert.ok(GEWOHNHEITEN[wer].includes(H), `${wer}/${H.id} hängt im Eigenleben`); let n = 0; for (const [ort, platz] of H.wo) { assert.ok(ORTE[ort]?.map === 'stadt', `${wer}/${H.id}: ${ort}`); n += K.stellen(ort, platz).length; } assert.ok(n > 0, `${wer}/${H.id}: Plätze`); for (const satz of [...H.hin, ...H.da, ...H.heim]) assert.ok(satz.length <= 60, satz); for (const d of Object.keys(H.wirkt?.gib || {})) assert.ok(REG.dinge.has(d), d); } }
  const sp = ORTE[O('placa-parc')].spots.treff[0], T = testWelt({ team: ['christian', 'viktor'] }); T.v = T.view('stadt', sp[0], sp[1], 2); T.welt.stelle({ zeit: '11:00', tag: 'di', werte: { satt: 60, sonne: 10, erholung: 60 } }); T.welt.takt(16); T.welt.zu();
  T.welt.waehleWer(1); T.welt.waehleWer(0); // Viktor allein lassen, Christian steuern
  const trupp = () => T.welt.trupps.find(t => t.ids.includes(1)); let los = false;
  for (let i = 0; i < 400 && !los; i++) { T.e.t += 500; T.welt.takt(500); los = trupp()?.leben?.H.id === 'stadt-sitzen'; }
  assert.ok(los, `Viktor geht von sich aus zur Bank (${T.e.gesagt.slice(-2).join(' / ')})`);
});

test('Bekannte auf Ausflug: an ihren Tagen sind dieselben Figuren wie im Hotel in der Stadt, sonst im Hotel; was hier geschieht, merken sie sich', () => {
  const T = stadt({ zeit: '11:00', tag: 'sa', ort: 'vara-de-rey', team: ['christian'] });
  assert.ok(T.L().ereignisse.includes(S('ausflug-kraemers')));
  assert.equal(steht(T, 'familie-maita').ort, O('vara-de-rey')); assert.equal(steht(T, 'familie-joerg').ort, O('vara-de-rey'), 'Jörg ist dabei'); assert.notEqual(steht(T, 'familie-stefan')?.karte, 'stadt'); assert.notEqual(steht(T, 'familie-moshe')?.karte, 'stadt');
  for (const n of ['Maita', 'Jörg', 'Stefan', 'Moshe']) assert.equal([...REG.figuren.values()].filter(f => f.name === n && f.paket === 'stadtleute').length, 0, `${n} hat hier keinen Doppelgänger`);
  sprich(T, 'familie-maita'); assert.match(waehle(T, /Was macht ihr denn in der Stadt/).text, /Kultur|Sterne/); T.welt.zu(); sprich(T, 'familie-maita'); waehle(T, /Kaffee trinken/); T.welt.zu(); assert.equal(T.S().merk['familie-maita'].stadt, 1); assert.ok(hatte(T, 'bekannte'));
  sprich(T, 'familie-joerg'); waehle(T, /Wie ist der Kaffee hier/); assert.equal(T.S().merk['familie-joerg'].stadt, 1); T.welt.zu();
  // an den anderen Tagen sind Krämers im Hotel, und dort ist die Frage nach der Stadt keine Option
  T.welt.stelle({ zeit: '11:00', tag: 'do' }); T.welt.takt(16); const m = steht(T, 'familie-maita'); assert.ok(m && m.karte !== 'stadt', `donnerstags im Hotel: ${JSON.stringify(m)}`); T.welt.stelle({ zeit: '11:00', tag: 'mi' }); T.welt.takt(16); assert.ok(!T.L().ereignisse.includes(S('ausflug-kraemers')) && steht(T, 'familie-joerg')?.karte !== 'stadt', 'mittwochs auch');
  T.welt.stelle({ zeit: '09:00', tag: 'fr' }); T.welt.takt(16); assert.equal(steht(T, 'familie-stefan').ort, O('portal-taules')); sprich(T, 'familie-stefan'); waehle(T, /Rampe hochgehen/); T.welt.takt(16); assert.equal(T.S().merk['familie-stefan'].stadt, 1); T.welt.zu(); for (let i = 0; i < 60 && !T.welt.kontext().orte.has(O('placa-vila')); i++) laufe(T, 0.5); assert.ok(T.welt.kontext().orte.has(O('placa-vila')), `oben auf der Plaça de Vila abgesetzt: ${[...T.welt.kontext().orte]} ${JSON.stringify(T.v.ging.slice(-1))} ${JSON.stringify(T.e.versetzt.slice(-1))}`);
  T.welt.stelle({ zeit: '18:30', tag: 'so' }); T.welt.takt(16); assert.equal(steht(T, 'familie-moshe').ort, O('yachtsteg-1')); sprich(T, 'familie-moshe'); assert.match(waehle(T, /Was machst du am Hafen/).text, /derselbe Vertrag/); T.welt.zu(); sprich(T, 'familie-moshe'); waehle(T, /Prospekt vom Hafen/); assert.equal(T.S().merk['familie-moshe'].stadt, 1); T.welt.zu();
  T.welt.stelle({ zeit: '21:05', tag: 'so' }); T.welt.takt(16); laufe(T, 80, 500); assert.ok(steht(T, 'familie-moshe') && steht(T, 'familie-moshe').karte !== 'stadt', `nach dem Ausflug wieder im Hotel: ${JSON.stringify(steht(T, 'familie-moshe'))}`);
  const anhang = K.mitAnhang(REG.figuren.get('familie-maita')); assert.ok(anhang.nah.some(n => /In der Stadt wart ihr/.test([].concat(n.sagt).join(' '))), 'Maita spricht es im Hotel an');
});

test('„Man hört“: In der Stadt steht im Tagesprogramm, was gerade geht und wo; im Hotel nichts davon', () => {
  const T = stadt({ zeit: '11:20', ort: 'obelisk', team: ['micha'] }); T.welt.heute(); const g = T.welt.blatt.gehoert.filter(x => x.id.startsWith('stadtleute-'));
  assert.ok(g.length >= 3, JSON.stringify(g.map(x => x.id))); assert.ok(g.some(x => /drei Bechern/.test(x.text) && x.ort === O('obelisk'))); assert.ok(g.some(x => /Um zwei macht die Stadt zu/.test(x.text))); for (const x of g) assert.ok(ORTE[x.ort], x.ort); T.welt.zu();
  T.welt.stelle({ zeit: '15:00' }); T.welt.takt(16); T.welt.heute(); assert.ok(T.welt.blatt.gehoert.some(x => /Siesta/.test(x.text) && x.jetzt)); T.welt.zu();
  const H = testWelt(); H.view('out', 60, 60); H.welt.stelle({ zeit: '11:20' }); H.welt.heute(); assert.ok(!H.welt.blatt.gehoert.some(x => x.id?.startsWith('stadtleute-')));
});

test('Leistung: so viele Figuren stehen höchstens gleichzeitig auf der Karte; alle zu stellen und zu zeichnen bleibt billig', () => {
  const T = stadt({ zeit: '21:45', tag: 'mo' }), W = T.welt.figuren, def = W.figs.filter(q => q.def.paket === 'stadtleute').length; let max = 0, wann = '';
  for (let m = 6 * 60; m < 28 * 60; m += 30) { const zeit = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; if (m >= 29 * 60) break; T.welt.stelle({ zeit }); T.welt.takt(16); assert.ok(!T.L().ereignisse.includes('hafen-kreuzfahrt'), 'gezählt wird ein Tag ohne Schiff'); const n = zaehle(T); if (n > max) { max = n; wann = zeit; } }
  T.welt.stelle({ zeit: '11:30', tag: SCHIFFSTAG }); T.welt.takt(16); const kreuz = zaehle(T); assert.ok(T.L().ereignisse.includes('hafen-kreuzfahrt'));
  assert.ok(max >= 500 && max <= 1200, `Höchststand ${max}`); assert.ok(kreuz > max, `am Kreuzfahrttag steht mittags mehr als sonst je: ${kreuz} gegen ${max}`);
  // der beste von fünf Durchgängen zu je zwanzig Bildern (die Messung hängt an der Last des Rechners; die Grenze ist weit, der Wert steht im Protokoll)
  const L = T.L(); let ms = 1e9; for (let d = 0; d < 5; d++) { const t0 = performance.now(); for (let r = 0; r < 20; r++) for (const q of W.figs) F.stand(W, q, { ...L, ms: L.ms + (d * 20 + r) * 16 }); ms = Math.min(ms, (performance.now() - t0) / 20); }
  assert.ok(ms < 16, `alle ${W.figs.length} Figuren der Welt stellen: ${ms.toFixed(2)} ms je Bild`);
  const g = fakeG(); for (const q of W.figs.filter(x => x.def.paket === 'stadtleute').slice(0, 300)) { const p = F.stand(W, q, L); if (p) assert.doesNotThrow(() => F.male(g, q, p, 0, 0, 0, { img: () => null }, 1)); }
  console.log(`Figuren des Pakets: ${def} angelegt, höchstens ${max} gleichzeitig auf der Karte (um ${wann}), am Kreuzfahrttag um 11:30 ${kreuz}; alle ${W.figs.length} Figuren der Welt stellen kostet ${ms.toFixed(2)} ms je Bild`);
});

test('Der ganze Weg: in der Stadt ankommen, zeichnen lassen, bestohlen werden, den Dieb stellen, Rose kaufen; im Hotel hängt das Bild, und Hildegard bekommt die Rose', () => {
  const T = testWelt({ team: ['christian', 'hildegard'], sats: 3000, rng: () => 0.2 }); T.v = T.view('out', 60, 60, 2); T.welt.stelle({ zeit: '18:10', tag: 'di' }); T.welt.takt(16); T.welt.zu(); T.S = () => T.welt.stand; T.L = () => T.welt.lage;
  // ankommen: wie Bus oder Boot es tun (Paket ausflug): versetze auf die Karte der Stadt
  T.welt.tun({ wirkung: { versetze: { ort: O('bushalt') } } }); T.welt.takt(16); assert.ok(T.e.versetzt.some(v => v.karte === 'stadt'), JSON.stringify(T.e.versetzt.at(-1)));
  const an = T.e.versetzt.at(-1); T.v = T.view('stadt', an.x, an.y, 2); T.welt.takt(16); T.welt.zu(); assert.ok(K.gilt({ raum: 'stadt' }, T.welt.kontext()));
  const S0 = () => T.welt.stand, P = () => S0().pakete.stadtleute;
  // tun: Der Zeichner an der Vara de Rey; daneben steht einer mit Zeitung. rng 0,2: Die Hand ist in der Tasche, Hildegard merkt es sofort
  T.welt.heute(); const hin = T.welt.blatt.gehoert.find(x => /Karikaturen/.test(x.text)); assert.equal(hin.ort, O('vara-de-rey')); T.welt.zu();
  const d = steht(T, S('dieb#0')); assert.equal(d.ort, O('vara-de-rey'), 'der Dieb steht, wo Leute schauen');
  sprich(T, S('zeichner')); waehle(T, /Hildegard zeichnen lassen/); T.welt.zu(); for (let i = 0; i < 80 && T.welt.raffer > 1; i++) laufe(T, 0.5);
  assert.deepEqual(P().kari, ['hildegard']); assert.equal(T.e.sats, 2400);
  // Während sie stillsaß, war eine Hand in der Tasche: Das frische Blatt ist weg (oder Geld). Hildegard hat es gemerkt
  assert.ok(P().beute?.bemerkt, `bestohlen und bemerkt: ${JSON.stringify(P().beute)} ${T.e.gesagt.slice(-2)}`); const b = { ...P().beute }; assert.ok(b.ding === S('karikatur') ? hat(S0(), S('karikatur')) === 0 : T.e.sats === 2400 - b.sats, 'es fehlt wirklich');
  T.welt.heute(); assert.ok(T.welt.blatt.gehoert.some(x => /Mann mit der Zeitung hat/.test(x.text)), 'das Programm sagt, was jetzt geht'); T.welt.zu();
  for (let i = 0; i < 6 && P().beute.runden < 3; i++) { geh(T, 300, 150); laufe(T, 1); const p = steht(T, S('dieb#0')); geh(T, p.x + 1.5, p.y); laufe(T, 1.5); laufe(T, 12); }
  assert.match(sprich(T, S('dieb#0')).text, /kann nicht mehr/); waehle(T, /Her damit/); assert.equal(T.e.sats, 2400); assert.equal(hat(S0(), S('karikatur')), 1, 'alles wieder da'); assert.equal(P().beute, null); T.welt.zu();
  T.welt.stelle({ zeit: '20:00' }); T.welt.takt(16); sprich(T, S('rosenmann')); waehle(T, /Hildegard feilscht/); assert.ok(hat(S0(), S('rose')) >= 1); T.welt.zu();
  // Folge im Hotel: Karikatur aufhängen (nur auf dem Zimmer), der Punkt an der Wand zeigt sie; Hildegard bekommt die Rose
  T.v = T.view('out', 60, 60, 2); T.welt.takt(16); T.welt.benutze(S('karikatur')); assert.equal(hat(S0(), S('karikatur')), 1, 'draußen geht es nicht'); assert.ok(!S0().flags[S('kari-haengt')]);
  const Z = ORTE['wing-3000.zimmer-3102'], t = Z.spots.tisch[0]; T.v = T.view(Z.map, t[0], t[1] + 1, 2); T.welt.takt(16); T.welt.zu(); T.welt.benutze(S('karikatur')); T.welt.takt(16);
  assert.equal(S0().flags[S('kari-haengt')], 1); assert.equal(hat(S0(), S('karikatur')), 0); assert.ok(hatte(T, 'kari-haengt')); T.welt.zu();
  T.welt.punkt(S('kari-wand')); assert.match(T.welt.blatt.text, /Hildegard, gezeichnet von Maestro Benet/); assert.deepEqual(REG.punkte.get(S('kari-wand')).zeigt ?? T.welt.blatt.knoten.quelle.zeigt, { wer: 'hildegard', name: 'Hildegard' }); T.welt.zu();
  const laune = () => K.als(S0(), 'christian', () => S0().werte.laune); T.welt.stelle({ zeit: '07:30', tag: 'mi', werte: { laune: 50 } }); T.welt.takt(16);
  // die echte Hildegard reist mit; die Figur im Hotel ist dann nicht da. Das Geschenk steht als Option an ihr (anhang)
  const hi = K.mitAnhang(REG.figuren.get('familie-hildegard')); assert.ok(hi.rede.some(e => e.wahl?.some(o => /Rose aus der Stadt/.test(o.text))) || JSON.stringify(REG.anhang.filter(a => a.paket === 'stadtleute')).includes('Rose aus der Stadt'));
  assert.ok(hatte(T, 'karikatur') && hatte(T, 'bestohlen') && hatte(T, 'gestellt') && hatte(T, 'rose'), 'das Album hat mitgeschrieben');
});
