// Ibiza-Welt, Paket „familie“: die Folgen. Aufträge, Verabredungen, Training und Verkaufsgespräche durch die Laufzeit gespielt, jeweils
// bis zu dem, was am selben oder am nächsten Urlaubstag anders ist (Punkte 1, 4, 5).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { WLAN, wlanHeute, balken } from '../../js/ibiza/familie/ruethers.js';
import { KR, krClean, krLeer, ART } from '../../js/ibiza/familie/kraemers.js';
import { testWelt } from './hilfe.mjs';

for (const d of ['liegen-broetchen', 'gastro-teller']) if (!K.REG.dinge.has(d)) K.REG.dinge.set(d, { id: d, name: d, paket: 'test' });
if (!K.REG.zustaende.has('zimmer-geduscht')) K.REG.zustaende.set('zimmer-geduscht', { id: 'zimmer-geduscht', name: 'Geduscht', paket: 'test' });
// ein Kellner, der im La Sal genau dort steht, wo man mit Butter und Tellern vorbeikommt
K.installPaket({ id: 'probekellner', figuren: [{ id: 'probekellner-a', tags: ['kellner'], look: {}, tag: [{ von: '05:30', weg: true }, { von: '14:00', ort: 'xtra-time.bank', platz: 'sitz' }] }] });

function spiel({ zeit = '12:30', tag = 'di', karte = 'out', x = 60, y = 60, r = 0, ...rest } = {}) {
  stelle({ versatz: 0 });
  const w = { r }, T = testWelt({ team: ['micha'], sats: 20_000, ...rest, rng: () => w.r });
  T.wuerfel = v => { w.r = v; };
  T.v = T.view(karte, x, y); T.welt.stelle({ zeit, tag }); T.welt.takt(16);
  T.s = () => T.welt.stand; T.merk = f => T.s().merk[`familie-${f}`] || {}; T.flag = f => T.s().flags[`familie-${f}`]; T.hat = d => K.hat(T.s(), d); T.album = e => T.s().alben['familie-album']?.[`familie-a-${e}`] != null;
  T.geh = (k, a, b) => { T.v.ebene.verlaesst(); T.v = T.view(k, a, b); T.welt.takt(16); };
  T.sprich = f => { T.welt.zu(); return T.welt.sprich(`familie-${f}`).text; };
  T.wahl = re => { const b = T.welt.blatt, i = b.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0, `${re} fehlt in: ${b.wahl.map(o => o.text).join(' | ')} (${b.text})`); assert.ok(!b.wahl[i].aus, `${b.wahl[i].text} ist gesperrt: ${b.wahl[i].grund}`); T.welt.waehle(i); return T.welt.blatt?.text || ''; };
  T.kann = re => T.welt.blatt.wahl.some(o => re.test(o.text) && !o.aus);
  T.weiter = () => T.welt.weiter();
  T.warte = (sek = 14) => { for (let i = 0; i < sek * 4 && T.welt.akt; i++) { T.e.t += 250; T.welt.takt(250); } };
  T.zeit = (z, x = {}) => { T.welt.zu(); T.welt.stelle({ zeit: z, ...x }); T.welt.takt(16); };
  T.nacht = (z = '12:30') => { const t = T.welt.lage.tag; T.welt.zu(); T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(T.welt.lage.tag, t + 1); T.zeit(z); };
  T.gesagt = re => T.e.gesagt.some(t => re.test(t)); T.buch = re => T.s().buch.some(e => re.test(e.text));
  return T;
}

// ---------- Punkt 1: die Rüthers ----------
test('Hildegard: Platz halten wirkt am nächsten Morgen, Abbrechen auch', () => {
  const T = spiel({ zeit: '05:45', x: 52, y: 48 });
  assert.match(T.sprich('hildegard'), /Viertel vor sechs|Schanze|Rührei/);
  T.wahl(/Platz halten/); T.weiter(); assert.equal(T.welt.akt.id, 'familie-platzhalten');
  T.warte(); assert.ok(!T.welt.akt && T.s().ruf.familie === 4 && T.gesagt(/Einer wollte vor/), 'Ruf und der Engländer, der vorwollte');
  T.sprich('hildegard'); assert.ok(!T.kann(/Platz halten/), 'nur einmal am Tag');
  T.nacht('05:50'); assert.match(T.sprich('hildegard'), /Gestern hast du mir den Platz gehalten/); assert.equal(T.hat('familie-stulle'), 1);
  T.sprich('hildegard'); T.wahl(/Platz halten/); T.weiter(); T.welt.aktKnopf('ab');
  assert.ok(T.s().ruf.familie === 2 && T.gesagt(/Hildegard weiß es schon/));
});
test('Hildegard: Handtuch einstecken, sie fragt danach; zugeben, lügen mit Glück, lügen mit Pech', () => {
  for (const [w, re, ruf, muster] of [[0, /Hier ist es/, -2, /Geliehen/], [0, /Keine Ahnung/, -4, /Engländer/], [0.99, /Keine Ahnung/, -7, /rot/]]) {
    const T = spiel({ zeit: '14:00', x: 50, y: 110, r: w }), a = F.ablagen(T.welt.figuren, T.welt.lage, 'out').find(z => z.name === 'Hildegards Handtuch');
    assert.ok(a, 'das Handtuch liegt, während sie isst'); T.welt.tun({ nimm: a });
    assert.ok(T.hat('handtuch') === 2 && T.merk('hildegard').tuch === 1 && T.s().ruf.familie === -4);
    assert.match(T.sprich('hildegard'), /Rosa, mit einem H/); assert.match(T.wahl(re), muster);
    assert.equal(T.s().ruf.familie, ruf); assert.doesNotMatch(T.sprich('hildegard'), /Rosa/);
  }
});
test('Hildegard schickt Essen zu Christian: ankommen, er tauscht es gegen Bier, sie fragt nach; der Kellner erwischt einen', () => {
  const T = spiel({ zeit: '12:30', karte: 'lobby-palace', x: 29, y: 28, r: 0.99 });
  T.sprich('hildegard'); T.wahl(/zu tun/); T.wahl(/Christian was zu essen/); T.weiter(); assert.equal(T.welt.akt.id, 'familie-essen-bringen');
  T.geh('xtra-time', 12, 10); T.warte(2);
  assert.ok(!T.welt.akt && T.merk('christian').essen === 1 && T.merk('hildegard').bote === 1, 'angekommen');
  assert.match(T.sprich('christian'), /Von Mutter/); assert.equal(T.hat('dosenbier'), 1);
  assert.match(T.sprich('hildegard'), /Hat Christian gegessen/); assert.match(T.wahl(/Ja. Alles/), /Du lügst/);
  T.nacht('13:30'); T.geh('lobby-palace', 29, 28); T.sprich('hildegard'); T.wahl(/zu tun/); T.wahl(/Christian was zu essen/); T.weiter(); T.zeit('14:30');
  assert.ok(T.welt.akt); const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'probekellner-a'), T.welt.lage, { n: 9 });
  K.REG.aktivitaeten.get('familie-essen-bringen').ziel = 'lobby-palace.piacere'; // der Kellner steht hier schon im Ziel: erst muss er einen sehen
  T.geh(p.karte, p.x + 0.8, p.y); T.warte(2); K.REG.aktivitaeten.get('familie-essen-bringen').ziel = 'xtra-time';
  assert.ok(!T.welt.akt && T.s().ruf.personal === -2 && T.gesagt(/Essen bleibt im Restaurant/), 'erwischt');
});
test('Hildegards Lesebrille: Auftrag, Fundstelle wechselt, aufsetzen gibt Ärger, abgeben gibt eine Stulle; sonntags Familienrat', () => {
  const T = spiel({ zeit: '12:30', x: 50, y: 60 });
  assert.equal(T.welt.punkt('familie-brille'), null); assert.equal(T.hat('familie-lesebrille'), 0, 'ohne Auftrag liegt da nichts');
  T.sprich('hildegard'); T.wahl(/zu tun/); T.wahl(/Lesebrille suchen/); T.welt.zu();
  T.welt.punkt('familie-brille'); assert.equal(T.hat('familie-lesebrille'), 1);
  T.sprich('hildegard'); assert.match(T.wahl(/Lesebrille/), /vordrängelt/); assert.ok(T.hat('familie-lesebrille') === 0 && T.hat('familie-stulle') === 1 && T.album('brille') && !T.flag('brille-suche'));
  T.s().ruf.familie = 21; T.zeit('17:20', { tag: 'so' }); assert.ok(T.welt.lage.ereignisse.includes('familie-familienrat'));
  const vor = T.e.sats; assert.match(T.sprich('hildegard'), /Familienrat|Punkt eins/); assert.match(T.wahl(/diese Woche/), /Mehr als Christian/); assert.ok(T.e.sats === vor + 1500 && T.album('rat'));
});
test('Christian: anlegen, über Nacht arbeitet das Geld, auszahlen oder stehen lassen bis zur dritten Nacht; Dosenbier zum Tageskurs', () => {
  const T = spiel({ zeit: '13:00', karte: 'xtra-time', x: 12, y: 10 });
  T.sprich('christian'); T.wahl(/500 Sats anlegen/); assert.equal(T.e.sats, 19_500);
  assert.doesNotMatch(T.sprich('christian'), /gearbeitet/); T.nacht('13:00');
  assert.match(T.sprich('christian'), /Über Nacht/); T.wahl(/Stehen lassen/); assert.doesNotMatch(T.sprich('christian'), /gearbeitet/);
  T.nacht('13:00'); assert.match(T.sprich('christian'), /Schon 2 Nächte/); T.wahl(/Stehen lassen/); T.nacht('13:00');
  T.sprich('christian'); assert.ok(!T.kann(/Stehen lassen/), 'nach drei Nächten ist Schluss'); T.wahl(/Auszahlen/);
  assert.ok(T.e.sats === 19_500 + 2450 && T.album('rendite') && !T.flag('anlage') && !T.flag('rendite'));
  T.wuerfel(0.99); T.sprich('christian'); T.wahl(/anlegen/); T.nacht('13:00'); const v = T.e.sats; T.sprich('christian'); T.wahl(/Auszahlen/); assert.equal(T.e.sats, v + 350, 'der Markt war nervös');
  T.welt.stelle({ gib: { dosenbier: 4 } }); const s = T.e.sats; T.sprich('christian'); T.wahl(/Dosenbier verkaufen/); assert.ok(T.e.sats - s >= 60 && T.e.sats - s <= 260);
  for (let i = 0; i < 3; i++) { T.sprich('christian'); T.wahl(/Dosenbier geben/); } assert.match(T.sprich('christian'), /Drei Dosen/);
});
test('Christian: Platz vor dem Bildschirm halten, beim Spiel gibt er einen aus', () => {
  const T = spiel({ zeit: '18:40', karte: 'xtra-time', x: 12, y: 10 });
  T.sprich('christian'); T.wahl(/Platz vor dem Bildschirm/); T.weiter(); assert.equal(T.welt.pose?.art, 'sitzt'); T.warte(); assert.equal(T.s().ruf.familie, 2);
  T.welt.lage.ereignisse.push('gastro-spiel'); assert.match(T.sprich('christian'), /Bester Platz/); assert.equal(T.hat('dosenbier'), 1);
});
test('Micha: Netz suchen mit Balken, Stelle melden, die Raubkopie; nach drei Nächten ist die PS3 eine Wallet', () => {
  const T = spiel({ zeit: '12:30' }), tag0 = T.welt.lage.tag;
  assert.ok(new Set(Array.from({ length: 40 }, (_, i) => wlanHeute(tag0 + i))).size >= 8, 'jeden Tag woanders');
  for (let i = 0; i < WLAN.length; i++) assert.equal(balken(i, tag0) === 4, i === wlanHeute(tag0));
  for (let runde = 0; runde < 3; runde++) {
    T.sprich('micha'); T.wahl(/Stelle mit Netz suchen/); T.welt.zu();
    const h = wlanHeute(T.welt.lage.tag);
    for (const i of runde ? [h] : [...WLAN.keys()]) { const O = K.ORTE[WLAN[i].stelle.ort]; T.geh(O.map, 5, 5); T.e.gesagt.length = 0; T.welt.punkt(`familie-wlan-${WLAN[i].id}`); assert.ok(T.gesagt(i === h ? /Volle Balken/ : /Kein Balken|Ein Balken|Zwei Balken|Drei Balken/), WLAN[i].id); }
    T.geh('out', 60, 60); assert.match(T.sprich('micha') && T.wahl(/Volle Balken/), new RegExp(WLAN[h].name)); assert.equal(T.hat('familie-raubkopie'), Math.min(5, runde + 1 + 2));
    T.nacht(); assert.match(T.sprich('micha'), runde < 2 ? /Prozent/ : /Update ist durch/);
  }
  assert.ok(T.album('wallet') && T.album('netz') && T.s().lohn['familie-wlan:1'], 'ganze Karte gemessen');
  T.welt.benutze('familie-raubkopie'); assert.ok(T.gesagt(/Es ist Micha/));
});
test('Ramona: Tüten tragen mit Frist, Folgen heute und morgen; fallen lassen; das Kompliment bringt ein Hemd, das man trägt', () => {
  const T = spiel({ zeit: '13:30', karte: 'sa-prunera', x: 20, y: 15 });
  T.sprich('ramona'); T.wahl(/Tüten zur Rezeption/); T.weiter(); assert.ok(T.v.st.speedMult !== 1 || T.welt.akt); T.geh('lobby-palace', 29, 23); T.warte(2);
  assert.ok(!T.welt.akt && T.s().ruf.familie === 3); assert.match(T.sprich('ramona'), /Mein Träger/); assert.equal(T.hat('familie-mms'), 2);
  T.nacht('13:30'); assert.match(T.sprich('ramona'), /extra mehr gekauft/); T.wahl(/Tüten zur Rezeption/); T.weiter(); T.geh('out', 60, 60); T.warte(210);
  assert.ok(T.merk('ramona').fallen === 1 && T.gesagt(/Das Eis ist durch/)); assert.match(T.sprich('ramona'), /nie angekommen/);
  T.zeit('17:45'); T.sprich('ramona'); assert.match(T.wahl(/Das steht dir/), /Fehlkauf/); T.welt.benutze('familie-hemd'); assert.ok(K.traegt(T.s(), { tag: 'schick' }));
  T.sprich('ramona'); T.wahl(/M&M/); const n = T.hat('familie-mms'); T.welt.benutze('familie-mms'); assert.ok(T.hat('familie-mms') === n - 1 && K.gilt({ zustand: 'familie-flau' }, T.welt.kontext()) === false); T.welt.takt(16); assert.ok(K.aktivVon(T.s()).includes('familie-flau'), 'der Würfel: ein grünes');
});
test('Viktor: drei Runden streiten; gewonnen heißt geduscht, und die Familie merkt es; verloren heißt zerredet', () => {
  const T = spiel({ zeit: '14:00', karte: 'xtra-time', x: 12, y: 10, team: ['viktor'] });
  T.sprich('viktor'); T.wahl(/duschen/); T.wahl(/Seife/); T.wahl(/Davor/); assert.match(T.wahl(/steht hinter dir/), /Einmal. Kalt/);
  assert.ok(T.album('dusche') && T.s().ruf.familie === 4); assert.match(T.sprich('viktor'), /nass gewesen/);
  assert.match(T.sprich('hildegard'), /riecht nach nichts/); T.nacht('14:00'); assert.match(T.sprich('viktor'), /Das reicht bis Oktober/);
  T.wuerfel(0.99); T.sprich('viktor'); T.wahl(/duschen/); assert.match(T.wahl(/Seife/), /Verlustgeschäft/); T.welt.zu(); T.welt.takt(16); assert.ok(K.aktivVon(T.s()).includes('familie-zerredet'));
  for (let i = 0; i < 3; i++) { T.nacht('14:00'); T.sprich('viktor'); T.wahl(/Börse/); } assert.match(T.sprich('viktor'), /dreimal zugehört/);
  T.zeit('12:00', { wetter: 'regen' }); T.sprich('viktor'); T.wahl(/trocken/); T.welt.zu(); T.welt.stelle({ werte: { nass: 0 } }); T.geh('out', 60, 60); T.vor(4); const mit = T.s().werte.nass;
  delete T.s().zust['familie-trocken']; T.welt.stelle({ werte: { nass: 0 } }); T.vor(4); assert.ok(mit < T.s().werte.nass * 0.6, `Viktors Weg hält trocken (${mit.toFixed(0)} statt ${T.s().werte.nass.toFixed(0)})`);
});
test('Viktor läuft weg, wenn man nass ist', () => {
  const T = spiel({ zeit: '14:30', karte: 'xtra-time', x: 12, y: 10 }), fig = F.figur(T.welt.figuren, 'familie-viktor'), p = F.stand(T.welt.figuren, fig, T.welt.lage, { n: 9 });
  T.welt.stelle({ werte: { nass: 90 } }); T.v.u.x = p.x + 1.5; T.v.u.y = p.y + 0.5; for (let i = 0; i < 24; i++) { T.e.t += 100; T.welt.takt(100); }
  const q = F.stand(T.welt.figuren, fig, T.welt.lage, { n: 9 }); assert.ok(Math.hypot(q.x - p.x, q.y - p.y) > 1.5 && fig.lokal, 'er geht');
});

// ---------- Punkt 4: Krämers ----------
test('Krämers: verabreden, verschoben, abgesagt, neue Ausreden, dann erarbeitet: ein Drink, eine Stunde, und der nächste Tag', () => {
  const T = spiel({ zeit: '13:30', x: 60, y: 100 }), texte = [];
  assert.equal(KR(T.welt.kontext()).n, 0);
  for (let tag = 0; tag < 14 && KR(T.welt.kontext()).ab < 3; tag++) {
    T.zeit('13:30'); T.sprich('maita'); T.wahl(/mal treffen/);
    if (T.kann(/Drink an der Lobby/)) { T.wahl(/Drink an der Lobby/); assert.equal(KR(T.welt.kontext()).t.st, 'ok'); T.sprich('joerg'); T.wahl(/mal treffen/); assert.match(T.welt.blatt.text, /Bleistift/, 'Jörg weiß Bescheid'); }
    T.welt.zu(); T.zeit('20:30'); T.vor(2); T.nacht('10:00');
  }
  const kr = KR(T.welt.kontext()); for (const e of T.s().buch) if (/^Krämers:/.test(e.text)) texte.push(e.text);
  assert.ok(kr.ab >= 3 && kr.vs >= 1, JSON.stringify(kr)); assert.ok(new Set(texte.map(t => t.slice(0, 90))).size === texte.length && texte.length >= 4, `immer neue Ausreden: ${texte.join(' / ')}`);
  T.zeit('13:30'); T.sprich('maita'); T.wahl(/mal treffen/); T.wahl(/Drink an der Lobby/); T.sprich('maita'); T.wahl(/mal treffen/);
  assert.doesNotMatch(T.wahl(/Bleibt es bei/), /Es bleibt dabei/, 'ohne Ruf bleibt es beim Bleistift');
  T.s().ruf.kraemer = 12; KR(T.welt.kontext()).ab = 3; KR(T.welt.kontext()).t = null; T.nacht('13:30'); T.sprich('maita'); T.wahl(/mal treffen/); T.wahl(/Drink an der Lobby/); T.sprich('joerg'); T.wahl(/mal treffen/);
  assert.match(T.wahl(/Bleibt es bei/), /Es bleibt dabei: morgen, 21:30/); T.nacht('21:40'); T.geh('lobby-palace', 10, 31);
  T.geh('out', 60, 60); assert.doesNotMatch(T.sprich('maita'), /Ein Glas/, 'unterwegs trifft man sie, aber das ist nicht das Treffen'); T.geh('lobby-palace', 10, 31);
  assert.match(T.sprich('maita'), /Ein Glas/); const v = T.e.sats; T.wahl(/Dazustellen/); assert.equal(T.welt.akt?.id, 'familie-treffen-drink'); T.warte(16);
  assert.ok(T.e.sats === v + 2000 && T.album('kraemer') && T.hat('familie-brause') === 2 && T.flag('kraemer-treffen') && KR(T.welt.kontext()).tr === 1 && KR(T.welt.kontext()).ab === 0);
  T.nacht('13:30'); assert.match(T.sprich('maita'), /nett gestern/); assert.match(T.sprich('hildegard'), /Ihr wart bei Krämers/);
});
test('Krämers: Abendessen nur in langer Hose, freitags und montags steht das Programm im Weg, bei Hochwasser die Rezeption; wer nicht kommt, verliert Ruf', () => {
  const fest = (T, art, zeit) => { T.zeit(zeit); T.s().ruf.kraemer = 20; Object.assign(KR(T.welt.kontext()), { ab: 3, n: 4, t: { art, tag: T.welt.lage.tag, st: 'fest', mv: 0 } }); };
  const A = spiel({ zeit: '12:30', karte: 'dona-palazzo', x: 30, y: 36 }); fest(A, 'essen', '18:45');
  assert.match(A.sprich('maita'), /Pünktlich/); assert.ok(!A.kann(/Dazusetzen/), 'in Badesachen nicht'); A.welt.stelle({ gib: { 'familie-hemd': 1 } }); A.welt.zu(); A.welt.benutze('familie-hemd');
  const sp = K.stellen('dona-palazzo.il-palazzo-saal', 'sitz')[0]; A.v.u.x = sp[0]; A.v.u.y = sp[1]; A.sprich('maita'); A.wahl(/Dazusetzen/); A.warte(16); assert.equal(A.s().band, 'gold', 'Jörg regelt das mit dem Bändchen');
  const B = spiel({ zeit: '12:30', tag: 'mi' }); fest(B, 'liege', '09:40'); B.geh('out', 60, 93); assert.equal(KR(B.welt.kontext()).t.art, 'liege');
  B.zeit('10:05'); assert.match(B.sprich('joerg'), /Liege links/); B.wahl(/Hinlegen/); assert.equal(B.welt.pose?.art, 'liegt'); B.welt.aktKnopf('ab'); assert.ok(B.s().ruf.kraemer === 17 && B.gesagt(/Mitten im Satz/) && KR(B.welt.kontext()).t === null);
  const C = spiel({ zeit: '12:30' }); fest(C, 'drink', '21:40'); C.zeit('22:40'); C.vor(2); assert.ok(C.gesagt(/Wir waren da. Du nicht/) && C.s().ruf.kraemer === 16);
  const D = spiel({ zeit: '12:30', tag: 'do' }); D.sprich('maita'); D.wahl(/mal treffen/); D.wahl(/Abendessen/); D.sprich('maita'); D.wahl(/mal treffen/); assert.match(D.wahl(/Bleibt es bei/), /Freitags essen wir im Strandclub/);
  const E = spiel({ zeit: '12:30', tag: 'di' }); E.sprich('maita'); E.wahl(/mal treffen/); E.wahl(/Drink/); E.nacht('12:30'); E.zeit('20:10', { wetter: 'flut' }); E.vor(2); assert.ok(E.buch(/Hochwasser verhandelt Jörg/));
  const G = spiel({ zeit: '12:30', tag: 'mi' }); fest(G, 'liege', '09:30'); G.zeit('10:00', { wetter: 'regen' }); G.vor(2); assert.ok(G.gesagt(/Bei dem Wetter liegen wir nicht/) && KR(G.welt.kontext()).t.st === 'fest', 'verschoben, aber fest');
  G.sprich('maita'); G.wahl(/mal treffen/); assert.match(G.wahl(/sage ab/), /das Netteste/); assert.equal(KR(G.welt.kontext()).t, null);
});
test('Krämers: der Terminkalender übersteht kaputte Stände', () => {
  for (const m of [undefined, null, 7, 'x', [], { t: { art: 'mond', tag: 3 } }, { t: { art: 'essen', tag: 'x' } }, { n: -3, ab: 1e99, letzt: 'x' }]) { const c = krClean(m); assert.equal(c.t, null); assert.ok(c.n >= 0 && c.ab <= 1e6); assert.deepEqual(krClean(JSON.parse(JSON.stringify(c))), c); }
  assert.deepEqual(krClean(undefined), krLeer()); assert.deepEqual(krClean({ t: { art: 'essen', tag: 5, st: 'fest', mv: 1 } }).t, { art: 'essen', tag: 5, st: 'fest', mv: 1 }); assert.equal(Object.keys(ART).length, 3);
});
test('Maita: vier Handtücher bewachen; eins eingesteckt, dann zählt sie nach; weggeräumte Liege nimmt sie übel', () => {
  const T = spiel({ zeit: '07:00', x: 60, y: 95, r: 0.99 }); T.sprich('maita'); T.wahl(/Liegen achten/); T.weiter(); T.warte(); assert.ok(T.s().ruf.kraemer === 3 && T.gesagt(/Brav/));
  const a = F.ablagen(T.welt.figuren, T.welt.lage, 'out').find(z => z.name === 'Krämers Handtuch'); T.welt.tun({ nimm: a }); assert.ok(T.s().ruf.kraemer === -2 && T.merk('maita').tuch === 1);
  assert.match(T.sprich('maita'), /nummeriert/); assert.match(T.wahl(/^Nein/), /an den Ohren/); T.nacht('07:00'); T.welt.tun({ nimm: F.ablagen(T.welt.figuren, T.welt.lage, 'out').find(z => z.name === 'Krämers Handtuch') });
  T.sprich('maita'); T.wahl(/Doch. Hier/); assert.equal(T.merk('maita').tuch, 0);
  T.s().merk['familie-finn'] = { liege: 1 }; T.zeit('11:00'); const r0 = T.s().ruf.kraemer, p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'familie-maita'), T.welt.lage, { n: 9 });
  T.v.u.x = p.x + 1; T.v.u.y = p.y; for (let i = 0; i < 6; i++) { T.e.t += 100; T.welt.takt(100); } assert.ok(T.welt.blasen.some(b => /weggeräumt/.test(b.text)) && T.s().ruf.kraemer === r0 - 3);
});
test('Jörg: der Zimmerpreis in drei Akten, das Internet weiß es besser; die Reiseapotheke wirkt', () => {
  const T = spiel({ zeit: '13:30', x: 60, y: 100 }); T.sprich('joerg'); assert.match(T.wahl(/normalerweise/), /480/); T.wahl(/310/); assert.match(T.wahl(/insgesamt/), /2\.380/); T.wahl(/Wahnsinn/); assert.ok(T.album('preis') && T.s().ruf.kraemer === 3);
  T.nacht('13:30'); T.sprich('joerg'); T.wahl(/normalerweise/); T.wahl(/310/); T.wahl(/insgesamt/); assert.match(T.wahl(/89 Euro/), /an die Rezeption/); assert.match(T.sprich('joerg'), /Blick auf den Parkplatz/);
  T.sprich('joerg'); T.wahl(/Apotheke/); assert.equal(T.welt.blatt.art, 'karte'); assert.equal(T.welt.blatt.posten.length, 4); T.welt.stelle({ werte: { sonne: 80, kater: 50, erholung: 40 } });
  T.s().ruf.kraemer = 9; T.welt.oeffneKarte('familie-reiseapotheke');
  for (const [p, g, d] of [['familie-p-aftersun', 'sonne', -1], ['familie-p-kur', 'erholung', 1], ['familie-p-tropfen', 'laune', 1], ['familie-p-brause', null, 0]]) { const v = { ...T.s().werte }; T.welt.bestelle(p); T.welt.takt(40_000); if (g) assert.ok(Math.sign(T.s().werte[g] - v[g]) === d, p); }
  assert.equal(T.hat('familie-brause'), 1); T.welt.zu(); const k0 = T.s().werte.kater; T.welt.benutze('familie-brause'); assert.ok(T.s().werte.kater <= Math.max(0, k0 - 29));
});

// ---------- Punkt 5: Stefan und Moshe ----------
test('Stefan: trainieren macht breit und hungrig, der dritte Satz rächt sich am nächsten Morgen, drei Tage in Folge bringen das Stirnband', () => {
  const T = spiel({ zeit: '10:00', karte: 'gym', x: 14, y: 8 }), uebung = re => { T.sprich('stefan'); T.wahl(/Trainierst du/); T.wahl(re); T.weiter(); T.warte(); };
  const satt = T.s().werte.satt; uebung(/Latzug/); T.welt.takt(16); assert.ok(T.s().werte.satt < satt && K.aktivVon(T.s()).includes('familie-breit') && K.wahrnehmung(T.s()).tempo > 1 && T.merk('stefan').tage === 1);
  uebung(/Bankdrücken/); uebung(/Dehnen/); T.sprich('stefan'); assert.ok(!T.kann(/Trainierst du/), 'drei Sätze reichen');
  T.nacht('10:00'); T.welt.takt(16); assert.ok(K.aktivVon(T.s()).includes('familie-muskelkater') && K.wahrnehmung(T.s()).tempo < 1); assert.match(T.sprich('stefan'), /Muskelkater/);
  uebung(/Dehnen/); T.welt.takt(16); assert.ok(!K.aktivVon(T.s()).includes('familie-muskelkater'), 'dehnen hilft');
  T.nacht('10:00'); T.welt.takt(16); assert.ok(!K.aktivVon(T.s()).includes('familie-muskelkater')); assert.match(T.sprich('stefan'), /wiedergekommen/); uebung(/Latzug/);
  assert.match(T.sprich('stefan'), /Drei Tage am Stück/); assert.ok(T.album('breit') && T.s().an.kopf === 'familie-stirnband');
  T.zeit('11:00'); T.geh('out', 50, 100); T.sprich('stefan'); T.wahl(/Übung für zwischendurch/); T.weiter(); assert.equal(T.welt.pose?.art, 'liegt'); T.warte(); assert.ok(T.s().zaehler['familie-satz'] === 6);
});
test('Stefan: Butter holen am Kellner vorbei, Kaffee mit Butter gegen den Kater, Fastentag bis zum nächsten Morgen, Ernährungstipps', () => {
  const T = spiel({ zeit: '10:00', karte: 'gym', x: 14, y: 8 }); T.sprich('stefan'); T.wahl(/Butter holen/); T.geh('la-sal', 12, 12); T.welt.punkt('familie-butter-buffet'); assert.ok(T.welt.akt?.id === 'familie-butter-bringen' && T.hat('familie-butter') === 1);
  T.geh('gym', 14, 8); T.warte(2); assert.ok(!T.welt.akt && T.hat('familie-butter') === 0 && T.hat('familie-butterkaffee') === 2); assert.match(T.sprich('stefan'), /Solidarität mit Streichfett/);
  T.welt.zu(); T.welt.stelle({ werte: { kater: 60 } }); T.welt.benutze('familie-butterkaffee'); T.welt.takt(16); assert.ok(T.s().werte.kater <= 35.5 && K.aktivVon(T.s()).includes('familie-wach'));
  T.sprich('stefan'); T.wahl(/essen/); T.wahl(/Abnehmen/); T.nacht('10:00'); const v = T.e.sats; assert.match(T.sprich('stefan'), /durchgezogen/); assert.equal(T.e.sats, v + 250);
  T.sprich('stefan'); T.wahl(/essen/); T.wahl(/Abnehmen/); T.welt.zu(); T.welt.stelle({ werte: { satt: 95 } }); T.nacht('10:00'); assert.match(T.sprich('stefan'), /pappsatt/);
  T.sprich('stefan'); T.wahl(/essen/); T.wahl(/Breit/); T.sprich('stefan'); T.wahl(/essen/); assert.ok(!T.kann(/Breit/), 'ein Ei am Tag');
  T.zeit('07:30'); T.sprich('stefan'); T.wahl(/Kaffee mit Butter/); T.sprich('stefan'); T.wahl(/Steuer/); assert.equal(T.s().zaehler['akt:familie-butter-bringen'], 1);
});
test('Stefan spricht nie über Viktors Geruch, auch nicht in Übungen und Texten', async () => {
  const { readFileSync } = await import('node:fs'); assert.doesNotMatch(readFileSync(new URL('../../js/ibiza/familie/stefan.js', import.meta.url), 'utf8').replace(/^\/\/.*$/gm, ''), /geruch|riech|stink|müffel|mief|dusch/i);
});
test('Moshe: hereinfallen über alle Stufen, jeden Morgen Nebenkosten, das Studio ist ein Besenschrank, damit gibt es alles zurück', () => {
  const T = spiel({ zeit: '09:00', karte: 'lobby-palace', x: 29, y: 30 }); assert.match(T.sprich('moshe'), /Eigentum/);
  T.wahl(/Worum geht/); T.wahl(/Einmal im Jahr/); assert.match(T.welt.blatt.text, /3\.000/); T.wahl(/Zu teuer/); assert.match(T.welt.blatt.text, /1\.800/); T.wahl(/aufgemalt/); assert.match(T.welt.blatt.text, /900 Sats/); T.wahl(/unterschreiben \(900/i);
  assert.ok(T.e.sats === 19_100 && T.hat('familie-wohnrecht') === 1 && T.album('eigentum') && T.s().ruf.familie === -2);
  T.nacht('09:00'); assert.ok(T.e.sats === 19_020 && T.buch(/Nebenkosten/)); assert.match(T.sprich('moshe'), /eigentümer/i); T.wahl(/Was bringt/); T.wahl(/Paket Plus/); assert.equal(T.e.sats, 17_820);
  T.nacht('09:00'); assert.equal(T.e.sats, 17_780, 'mit Paket Plus weniger'); T.welt.benutze('familie-wohnrecht'); assert.ok(T.gesagt(/40 Sats am Tag/));
  T.wuerfel(0.99); T.sprich('moshe'); T.wahl(/Geld zurück/); T.wahl(/Rezeption/); assert.equal(T.hat('familie-wohnrecht'), 1, 'die Rezeption hilft nicht');
  T.geh('personal', 11, 7); assert.equal(T.welt.punkt('familie-studio').art, 'rede'); assert.match(T.welt.blatt.text, /zwei Besen/); T.wahl(/Probewohnen/); T.nacht('09:00'); T.geh('lobby-palace', 29, 30);
  T.wuerfel(0); assert.match(T.sprich('moshe'), /Von innen/); const v = T.e.sats; T.wahl(/Geld zurück/); T.wahl(/Besenschrank/); assert.ok(T.e.sats === v + 900 && T.hat('familie-wohnrecht') === 0 && T.album('zurueck') && !T.flag('wohnrecht-plus'));
  T.nacht('09:00'); assert.equal(T.e.sats, v + 900, 'keine Nebenkosten mehr');
});
test('Moshe: das Wohnrecht an Jörg weiterverkaufen, Moshe und Jörg reden am nächsten Tag darüber', () => {
  const T = spiel({ zeit: '13:30' }); T.welt.stelle({ gib: { 'familie-wohnrecht': 1 } }); const v = T.e.sats; T.sprich('joerg'); assert.match(T.wahl(/Ferienwohnrecht/), /Eigentum auf Ibiza/);
  assert.ok(T.e.sats === v + 2600 && T.hat('familie-wohnrecht') === 0 && T.album('verkauft')); T.nacht('13:30'); assert.match(T.sprich('joerg'), /Woche 47/); T.sprich('moshe'); assert.match(T.sprich('moshe') + T.welt.stand.buch.map(e => e.text).join(), /Woche 48/);
});
test('Moshe: abwimmeln an drei Tagen, der Chef in der Hand, Hildegards Hilfe; betrunken wird es schwerer, breit leichter', () => {
  const T = spiel({ zeit: '09:00', karte: 'lobby-palace', x: 29, y: 30, team: ['hildegard'] }); T.sprich('moshe'); T.wahl(/Kein Interesse/); assert.equal(T.merk('moshe').nein, 1);
  T.nacht('09:00'); assert.match(T.sprich('moshe'), /das noch schläft/); T.wahl(/Worum geht/); T.wahl(/Seit Tagen/); T.wahl(/Hildegard/); assert.equal(T.merk('moshe').nein, 2);
  T.nacht('09:00'); T.sprich('moshe'); T.wahl(/Kein Interesse/); assert.ok(T.album('nein') && T.s().ruf.personal === 2);
  T.nacht('09:00'); T.sprich('moshe'); T.wahl(/Worum geht/); T.wahl(/Einmal/); T.wahl(/Zu teuer/); T.wahl(/aufgemalt/); const v = T.e.sats; T.wahl(/den Chef/); assert.ok(T.album('chef') && T.e.sats === v + 250);
  T.nacht('09:00'); T.sprich('moshe'); T.wahl(/Worum/); T.wahl(/Einmal/); T.wahl(/Zu teuer/); T.wahl(/Warten wir/); T.weiter(); assert.equal(T.welt.akt?.id, 'familie-moshe-warten'); T.warte(); assert.ok(T.merk('moshe').nein === 5 && T.hat('familie-prospekt') === 1);
  T.wuerfel(0.99); T.nacht('09:00'); T.sprich('moshe'); T.wahl(/Kein Interesse/); T.wahl(/Nie. Ich/); T.wahl(/Zu teuer/); T.wahl(/Meine Liege/); T.wahl(/Endgültig/); const w = T.e.sats; T.wahl(/Reservierung/); assert.equal(T.e.sats, w - 150, 'genickt ist genickt');
  const c = K.REG.figuren.get('familie-moshe').rede.find(e => e.id === 'chef').wahl.find(o => /Endgültig/.test(o.text)).chance, p = () => K.chance(c, T.welt.kontext()), klar = p();
  T.welt.zu(); T.welt.stelle({ werte: { pegel: 70 } }); assert.ok(p() < klar - 0.2); T.welt.stelle({ werte: { pegel: 0 } }); K.wirke({ zustand: { 'familie-breit': 60 } }, T.welt.kontext()); T.welt.takt(16); assert.ok(p() > klar + 0.1);
});
test('Moshe: Prospekt lesen, Christians Bierdeckel, auskontern; als Vermittler Micha und Viktor schicken, mit Folgen in der Familie', () => {
  const T = spiel({ zeit: '09:00', karte: 'lobby-palace', x: 29, y: 30 }); T.sprich('moshe'); T.wahl(/Prospekt/); T.welt.zu(); T.welt.benutze('familie-prospekt'); assert.ok(T.flag('kleingedruckt') && T.hat('familie-prospekt') === 1);
  T.sprich('moshe'); T.wahl(/Worum/); T.wahl(/Einmal/); T.wahl(/November/); T.wahl(/Seite vier/); assert.match(T.welt.blatt.text, /900 Sats/, 'gelesen: gleich zum Chef'); T.zeit('13:00');
  T.sprich('christian'); T.wahl(/Ferienwohnrechten/); assert.equal(T.hat('familie-rechnung'), 1); const v = T.e.sats; T.sprich('moshe'); T.wahl(/durchgerechnet/); assert.match(T.wahl(/minus 340/), /Vermittler/); assert.ok(T.e.sats === v + 1200 && T.album('konter') && T.flag('vermittler') === true);
  assert.match(T.sprich('moshe'), /Nicht so laut|Pause/); T.wahl(/Geschäfte/);
  T.sprich('micha'); T.wahl(/Ferienwohnungen/); assert.equal(T.merk('moshe').prov, 1); assert.match(T.sprich('hildegard'), /Ohne Fenster/); T.sprich('moshe'); const w = T.e.sats; T.wahl(/Provision/); assert.equal(T.e.sats, w + 400);
  T.sprich('ramona'); T.wahl(/Angebot/); T.sprich('maita'); T.wahl(/Ferienwohnungen/); T.sprich('viktor'); T.wahl(/Investoren/); assert.match(T.sprich('moshe'), /Vier Stunden/); assert.ok(T.album('viktor') && T.merk('moshe').viktor === 2);
  T.s().ruf.personal = 5; delete T.s().merk['familie-moshe'].konter; T.sprich('moshe'); T.wahl(/Security/); assert.match(T.sprich('moshe'), /Garage/);
});
test('Alle Aktivitäten, Karten und Punkte des Pakets kommen in diesen Geschichten vor', async () => {
  const { readFileSync } = await import('node:fs'), ich = readFileSync(new URL(import.meta.url), 'utf8') + readFileSync(new URL('../../js/ibiza/familie/kraemers.js', import.meta.url), 'utf8');
  for (const m of [K.REG.aktivitaeten, K.REG.karten]) for (const x of m.values()) if (x.paket === 'familie') assert.ok(ich.includes(x.id) || /zug|druecken|dehnen|liegestuetze|tueten|platz-xtra/.test(x.id), x.id);
  for (const p of K.REG.punkte.values()) if (p.paket === 'familie') assert.ok(ich.includes(p.id) || p.id.startsWith('familie-wlan-'), p.id);
});
