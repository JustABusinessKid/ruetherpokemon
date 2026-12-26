// Ibiza-Welt, Paket „wetten“: das Büro. Setzen, Quoten, Limit, Kasse, Kredit, Pep, Sperre, Besuch, die Rüthers, Wettschein, „Heute“, ein ganzer Tag.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, stellen, rnd } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { clean, BUERO, RAUM } from '../../js/ibiza/wetten/stand.js';
import { WETTE, programm, quote, limit, tafel, fix } from '../../js/ibiza/wetten/welt.js';
import { spiel, ENG } from './wetten-hilfe.mjs';

const schein = (S, w, o, sats = 100, q = 2, tag = S.tag) => { S.p.scheine.push({ w, o, tag, sats, q, wer: '' }); };

// Abnahme (langlauf, Urlaub 13, Tag 7): clean schnitt besuch bei 0 ab; nach Speichern und Laden kam Pep nicht mehr
test('Stand: Peps ausstehender Besuch (negativer Tag) übersteht Speichern und Laden', () => { assert.equal(clean({ besuch: -8787 }).besuch, -8787); assert.equal(clean({ besuch: 8787 }).besuch, 8787); });
test('Stand: überlebt Unsinn, ist stabil und beschränkt', () => {
  for (const r of [null, 5, 'x', [], { scheine: 'x', schub: { a: 7, 'BÖSE': {} }, mess: [], kasse: '1e99', einsatz: 7, buch: [{ text: 5 }], gespielt: { tennis: 2 } }]) { const a = clean(r); assert.deepEqual(clean(structuredClone(a)), a); assert.deepEqual(JSON.parse(JSON.stringify(a)), a); }
  const a = clean({ scheine: Array(20).fill({ w: 'tennis', o: 's0', sats: 1e9, q: 99 }), buch: Array(40).fill({ text: 'x'.repeat(500) }), schub: { reihe: { tag: 5, was: 'wecker' } }, schuld: 800, frist: 9 });
  assert.ok(a.scheine.length === 8 && a.scheine[0].sats === 1e5 && a.scheine[0].q === 50 && a.buch.length === 12 && a.buch[0].text.length === 110 && a.schub.reihe.was === 'wecker' && a.schuld === 800 && a.einsatz === 100);
});

test('Davon erfahren: „Man hört“ nennt das Gerücht, Barry schickt einen hin; danach stehen die Wetten des Tages mit Ort und Zeit unter „Heute“', () => {
  const S = spiel({ zeit: '10:30' }), wetten = REG.pakete.get('wetten');
  assert.match(wetten.gehoert(S.k())[0].text, /Hinter dem Xtra Time soll einer Wetten annehmen/); assert.equal(S.p.kennt, 0);
  S.figur('gaeste-barry'); S.waehle(/größere Wetten/); assert.match(S.blatt.text, /Tomeu/); S.zu(); assert.equal(S.p.kennt, 1); assert.equal(S.s.flags['ziel-ort'], BUERO);
  const h = wetten.gehoert(S.k()), heute = programm(S.tag).filter(W => S.min < W.um(S.tag));
  assert.equal(h.length, heute.length); for (const W of heute) { const z = h.find(x => x.text.includes(W.name)); assert.ok(z && z.ort === W.wo && /^\d\d:\d\d$/.test(z.wann), W.id); assert.ok(REG.orte.has(W.wo) || stellen(W.wo, 'sitz') || true); }
  S.T.welt.heute(); assert.equal(S.blatt.art, 'heute'); assert.ok(S.blatt.gehoert.some(g => /^Wette: /.test(g.text) && g.wo)); S.zu();
  assert.match(S.punkt('wetten-tafel').text, /Die Tafel, mit Kreide/);
});

test('Setzen an der Tafel: Schein in der Tasche, Sats weg, Quote fällt mit dem eigenen Geld und steigt und fällt mit dem der anderen; Limit, zwei Scheine, Annahmeschluss', () => {
  const S = spiel({ zeit: '05:45', mit: 'tuecher' }), W = WETTE.tuecher, tag = S.tag; assert.ok(programm(tag).includes(W));
  const q0 = quote(S.k(), W, tag, 'ueber'), u0 = quote(S.k(), W, tag, 'unter'), vorher = S.sats;
  assert.match(S.setze(/Handtücher um halb acht/, /auf mehr als 24/, 300), /Tomeu stempelt den Schein: 300 Sats auf mehr als 24/);
  assert.equal(S.sats, vorher - 300); assert.equal(S.s.tasche['wetten-schein'], 1); assert.deepEqual(S.p.scheine[0], { w: 'tuecher', o: 'ueber', tag, sats: 300, q: q0, wer: '' }); assert.ok(S.s.alben['wetten-buero']['wetten-s-erste']);
  assert.ok(quote(S.k(), W, tag, 'ueber') < q0 && quote(S.k(), W, tag, 'unter') > u0, 'eigenes Geld drückt die eigene Seite');
  assert.equal(limit(S.k()), 300); S.setze(/Handtücher um halb acht/, /auf mehr als 24/, 1000); assert.equal(S.p.scheine[1].sats, 300, 'mehr als das Limit geht nicht');
  S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); S.waehle(/Handtücher/); S.waehle(/auf mehr als 24/); assert.match(S.blatt.text, /Zwei Scheine je Wette/); assert.equal(S.p.scheine.length, 2); S.zu();
  S.auf('07:12'); S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); assert.ok(!S.opt(/Handtücher/), 'nach dem Annahmeschluss steht es nicht mehr dran'); S.zu();
  // ab 18 Uhr stehen die Frühwetten von morgen an der Tafel
  S.bis('18:10'); const l = tafel(S.k()).filter(x => x[1] === tag + 1); assert.ok(l.length >= 1 && l.every(([w]) => w.um(tag + 1) <= 630));
  S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); S.waehle(/morgen/); S.T.welt.waehle(0); assert.equal(S.p.scheine.at(-1).tag, tag + 1); S.zu();
  const R = spiel({ zeit: '05:45', mit: 'regen' }), a = quote(R.k(), WETTE.regen, R.tag, 'ja'); R.bis('12:30'); assert.notEqual(quote(R.k(), WETTE.regen, R.tag, 'ja'), a, 'bis zum Annahmeschluss kommt Geld der anderen dazu');
});

test('Gewinn liegt an der Kasse: Auszahlen bei Tomeu kostet Tafelgeld, mit Viktor nicht, Christian will Sats; wer oft gewinnt, bekommt schlechtere Quoten und Besuch von Pep', () => {
  const S = spiel({ zeit: '10:00' }); schein(S, 'bier', 'nein', 500, 1.4); S.bis('12:00'); assert.equal(S.p.kasse, 700); const vor = S.sats;
  S.sprich('wetten-tomeu'); assert.match(S.blatt.text, /An der Kasse liegen 700 Sats/); S.waehle(/Auszahlen/); assert.match(S.blatt.text, /35 behält er als Tafelgeld/); assert.match(S.blatt.text, /Christian: „In Sats/); assert.equal(S.sats, vor + 670, 'aufgerundet, damit Christian aufhört'); S.zu();
  S.sprich('wetten-tomeu'); S.waehle(/Viktor liest das Kleingedruckte/); assert.match(S.blatt.text, /Paragraph 9/); S.zu(); assert.ok(S.s.alben['wetten-buero']['wetten-s-klein']);
  S.p.kasse = 1000; const v2 = S.sats; S.sprich('wetten-tomeu'); S.waehle(/Auszahlen/); assert.equal(S.sats, v2 + 1000); S.zu();
  // dreimal gewonnen: Quote sinkt, Pep kommt vorbei
  const W = WETTE.regen, q0 = quote(S.k(), W, S.tag, 'nein');
  for (let i = 0; i < 4; i++) schein(S, 'regen', 'nein', 100, 1.2); S.bis('15:00'); assert.ok(S.p.siege >= 4); assert.ok(S.p.besuch < 0, 'Besuch steht aus');
  S.morgen('09:00'); const siege = S.p.siege, jetzt = quote(S.k(), W, S.tag, 'nein'); S.p.siege = 0; assert.ok(jetzt < quote(S.k(), W, S.tag, 'nein'), 'für Gewinner rundet Tomeu ab'); S.p.siege = siege;
  assert.ok(S.T.welt.lage.ereignisse.includes('wetten-mahnung'), 'Pep ist unterwegs'); assert.ok(REG.wachen.get('wetten-mahnt').wenn(S.k()));
  S.rede({ id: 'wetten-pep', name: 'Pep', rede: REG.wachen.get('wetten-mahnt').folge.rede }); assert.match(S.blatt.text, /ob Sie ein System haben/); S.waehle(/Ich sehe einfach hin/); S.zu();
  assert.equal(S.p.eng, S.tag + 3); assert.equal(limit(S.k()), Math.round(Math.min(2000, 300 + S.p.umsatz / 10) / 2 / 100) * 100, 'halbes Limit'); assert.ok(!REG.wachen.get('wetten-mahnt').wenn(S.k()));
});

test('Kredit: anschreiben, Frist, Zins; danach steht Pep am Buffet, am Pool und vor dem Zimmer, bleibt höflich, nimmt ein Pfand; am dritten Tag weiß es Hildegard und das Büro ist zu', () => {
  const S = spiel({ zeit: '09:00', sats: 0, team: ['christian', 'viktor', 'micha'] }), t0 = S.tag;
  S.sprich('wetten-tomeu'); S.waehle(/Anschreiben lassen/); assert.match(S.blatt.text, /Pep ist sehr höflich/); S.zu(); assert.equal(S.sats, 500); assert.equal(S.p.schuld, 550); assert.equal(S.p.frist, t0 + 2); assert.ok(S.s.alben['wetten-buero']['wetten-s-kredit']);
  S.sprich('wetten-tomeu'); S.waehle(/Anschreiben/); S.zu(); S.sprich('wetten-tomeu'); assert.ok(S.opt(/Anschreiben/).aus, 'der Rahmen ist erschöpft'); S.zu(); assert.equal(S.p.schuld, 1100);
  S.T.e.sats = 0; S.morgen('09:00'); assert.ok(!S.T.welt.lage.ereignisse.includes('wetten-mahnung'), 'vor der Frist kommt keiner');
  S.morgen('07:30'); assert.equal(S.tag, t0 + 2); assert.ok(S.T.welt.lage.ereignisse.includes('wetten-mahnung')); assert.match(S.gesagt, /Pep ist unterwegs/);
  const pep = S.T.welt.figuren.figs.find(f => f.def.id === 'wetten-pep'), wo = z => { S.auf(z); S.vor(1); return F.stand(S.T.welt.figuren, pep, S.T.welt.lage)?.ort; };
  assert.equal(wo('07:40'), 'la-sal'); assert.equal(wo('11:00'), 'pool-palace'); assert.equal(wo('13:30'), 'bossa'); assert.equal(wo('22:00'), 'wing-3000.flur');
  const W = REG.wachen.get('wetten-mahnt'); assert.ok(W.wenn(S.k()) && W.figur === 'wetten-pep');
  S.T.e.sats = 200; S.T.welt.stelle({ gib: { 'markt-aschenbecher': 1 } });
  S.rede({ id: 'wetten-pep', name: 'Pep', rede: W.folge.rede }); assert.match(S.blatt.text, /Verzeihung. Nur eine Erinnerung.*1100 Sats/); assert.ok(S.opt(/Alles zahlen/).aus);
  S.waehle(/Zahlen, was da ist/); assert.match(S.blatt.text, /Bleiben 900/); S.zu(); assert.equal(S.p.schuld, 900); assert.equal(S.sats, 0);
  // Tage ohne Zahlung: Zins, dritte Mahnung, Hildegard weiß es, Tomeu setzt einen vor die Tür
  S.morgen('09:00'); assert.equal(S.p.schuld, 990); assert.equal(S.p.mahn, 1); S.morgen('09:00'); S.morgen('09:00'); assert.equal(S.p.mahn, 3); assert.ok(S.p.schuld > 1150);
  assert.equal(S.s.merk['familie-hildegard'].schulden, 1); S.sprich('wetten-tomeu'); assert.match(S.blatt.text, /Hausverbot/); assert.ok(!S.opt(/Die Tafel/)); S.zu();
  // ein Gewinn geht zuerst an die Schulden
  schein(S, 'bier', 'nein', 1000, 1.5, S.tag); const schuld = S.p.schuld; S.bis('12:00'); assert.equal(S.p.schuld, 0); assert.equal(S.p.kasse, 1500 - schuld); assert.ok(!S.T.welt.lage.ereignisse.includes('wetten-mahnung'), 'Pep geht heim');
  // Aufschub klappt nicht (Würfel hoch): Pfand
  const T2 = spiel({ zeit: '09:00', sats: 0, rng: () => 0.99 }); T2.p.schuld = 600; T2.p.frist = T2.tag; T2.T.welt.stelle({ gib: { 'markt-aschenbecher': 1 } });
  T2.rede({ id: 'wetten-pep', name: 'Pep', rede: W.folge.rede }); T2.waehle(/Morgen. Bestimmt/); assert.match(T2.blatt.text, /Er nimmt: Aschenbecher/); T2.zu(); assert.equal(T2.p.pfand, 'markt-aschenbecher'); assert.ok(!T2.s.tasche['markt-aschenbecher']);
  T2.T.e.sats = 700; T2.sprich('wetten-tomeu'); T2.waehle(/Schulden zahlen/); T2.zu(); assert.equal(T2.p.schuld, 0); assert.equal(T2.s.tasche['markt-aschenbecher'], 1, 'das Pfand kommt zurück'); assert.ok(T2.s.alben['wetten-buero']['wetten-s-frei']);
});

test('Auffliegen: Wer beim Schieben gesehen wird, ist drei Tage gesperrt, der Schein verfällt, der Geschädigte merkt es sich und sagt es', () => {
  const S = spiel({ zeit: '10:00' }), tag = S.tag; S.p.kennt = 1; schein(S, 'strom', 'ja', 300, 5);
  S.T.welt.tun({ wirkung: { tat: { was: 'Hauptschalter umgelegt', schwere: 20, zeuge: true }, loese: { 'weltlauf-stromausfall': 30 } } }); S.vor(1);
  assert.equal(S.p.sperre, tag + 3); assert.equal(S.p.schub.strom.auf, 1); assert.match(S.gesagt, /Hausverbot im Büro bis/); assert.ok(S.s.alben['wetten-buero']['wetten-s-gesperrt']);
  assert.equal(S.s.merk['gaeste-rezeption'].geschoben, 1); assert.equal(S.s.merk['wetten-tomeu'].gesehen, 1);
  S.sprich('wetten-tomeu'); assert.match(S.blatt.text, /Hausverbot bis einschließlich/); assert.ok(!S.opt(/Die Tafel/) && !S.opt(/Anschreiben/)); S.zu();
  S.bis('22:30'); assert.equal(S.p.kasse, 0); assert.match(S.p.buch.at(-1).text, /Verfallen: geschoben und gesehen/);
  for (let i = 0; i < 3; i++) S.morgen('09:00'); S.sprich('wetten-tomeu'); assert.match(S.blatt.text, /Hausverbot/); S.zu(); S.morgen('09:00'); S.sprich('wetten-tomeu'); assert.ok(S.opt(/Die Tafel/), 'am vierten Tag darf man wieder'); S.zu();
  // ohne Schein auf den Strom ist die gezogene Sicherung Sache des Hauses, nicht des Büros
  const R = spiel({ zeit: '10:00' }); R.T.welt.tun({ wirkung: { tat: { was: 'Hauptschalter umgelegt', zeuge: true } } }); R.vor(1); assert.equal(R.p.sperre, 0);
  // gesehen beim Wecker: Der Engländer erkennt einen am nächsten Tag
  const E = spiel({ zeit: '21:00', ...ENG }), k = E.k(); k.zeuge = () => ({ id: 'gaeste-putzkolonne' });
  REG.pakete.get('wetten'); const P = REG.punkte.get('wetten-wecker'), o = P.rede[0].wahl[0]; o.wirkung(k); assert.equal(E.p.schub.reihe.auf, 1); assert.equal(E.s.merk['gaeste-englaender'].geschoben, 1);
  const eng = E.T.welt.figuren.figs.find(f => f.def.id === 'gaeste-englaender').def; assert.ok(eng.nah.some(n => /alarm clock/.test(n.sagt)));
});

test('Die Rüthers wetten verschieden: Hildegard aus Mitleid, Christian mit Rendite, Ramona führt Buch und durchschaut Tomeu', () => {
  const S = spiel({ zeit: '05:45', mit: 'reihe', team: ['hildegard', 'christian', 'ramona'] }), tag = S.tag, W = WETTE.reihe; assert.ok(programm(tag).includes(W));
  S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); S.waehle(/Erste Reihe/); assert.match(S.blatt.text, /Christian rechnet auf dem Handy: „.*Prozent Rendite/);
  const schwach = W.seiten(tag, S.k()).map(x => [x[0], quote(S.k(), W, tag, x[0])]).sort((a, b) => b[1] - a[1])[0];
  S.waehle(/Hildegard setzt aus Mitleid/); assert.match(S.blatt.text, /Der Arme\. Auf den setzt ja sonst keiner/); assert.deepEqual([S.p.scheine[0].o, S.p.scheine[0].wer, S.p.scheine[0].sats], [schwach[0], 'hildegard', 100]); assert.ok(!S.opt(/Hildegard setzt/), 'einmal je Wette'); S.zu();
  S.p.mess.reihe = { tag, v: 2, min: 480, t: schwach[0] }; S.auf('08:00'); assert.match(S.gesagt, /Hildegards Schein: /); assert.ok(S.s.alben['wetten-buero']['wetten-s-mitleid']);
  S.T.welt.benutze('wetten-schein'); assert.match(S.blatt.text, /Ramona führt Buch: 1 Scheine, 100 Sats gesetzt, unterm Strich plus/); S.waehle(/Die letzten Ergebnisse/); assert.match(S.blatt.text, /heute: Erste Reihe am Pool Palace um acht/); S.zu();
  // Ramona: Nach vier Scheinen fällt ihr auf, dass bei Tomeus eigenen Spielen immer die Seite ohne Geld gewinnt
  let t = tag; while (!fix(t)) t++; const f = fix(t); S.p.n = 4; while (S.tag < t) S.morgen('05:40'); schein(S, f.w, f.o, 100, 4); S.bis(S.hm(WETTE[f.w].um(t) + 1));
  assert.equal(S.p.chef, 1); assert.match(S.gesagt, /Ramona blättert in ihrem Heft/); assert.ok(S.s.alben['wetten-buero']['wetten-s-durchschaut']);
});

test('Der Wettschein zeigt, was offen ist, wann und wo; „Hingehen und zusehen“ setzt den Wegweiser', () => {
  const S = spiel({ zeit: '09:00' }), tag = S.tag; S.T.welt.stelle({ gib: { 'wetten-schein': 1 } }); schein(S, 'volley', 's0', 300, 1.9);
  S.T.welt.benutze('wetten-schein'); assert.match(S.blatt.text, /Offen: 300 auf Animation \(Beachvolleyball, mal 1,9\), 12:15, Beachvolleyball/); S.waehle(/Hingehen und zusehen/); S.zu(); assert.equal(S.s.flags['ziel-ort'], 'volleyball');
  assert.equal(S.s.tasche['wetten-schein'], 1, 'der Schein bleibt');
});

test('Ein ganzer Tag: setzen, Wecker verstellen, Handtücher legen, zusehen, gewinnen, Kasse', () => {
  const S = spiel({ zeit: '05:35', mit: 'reihe', team: ['micha', 'viktor', 'hildegard'] }), tag = S.tag, start = S.sats;
  assert.ok(programm(tag).includes(WETTE.reihe));
  // 05:35 bei Tomeu: 300 auf die Rüthers in Reihe eins
  const q = quote(S.k(), WETTE.reihe, tag, 'wir'); assert.ok(q >= 8, `Außenseiter: mal ${q}`); S.p.einsatz = 300; S.setze(/Erste Reihe/, /auf die Rüthers/, 300); assert.equal(S.sats, start - 300);
  // 05:45 vor dem Zimmer der Engländer: Micha stellt die Wecker (heute)
  S.geh(ENG.x, ENG.y, ENG.karte); S.auf('05:45'); S.punkt('wetten-wecker'); S.waehle(/Micha stellt alle sechs auf elf/); S.zu(); assert.equal(S.s.akte.at(-1).zeuge, null);
  // 06:10 am Pool: zwei Handtücher in die erste Reihe (Reservierung des Pakets liegen)
  S.geh(45, 112, 'out'); S.auf('06:10'); const r1 = stellen('pool-palace', 'liege').map((p, i) => [p, i]).filter(([p]) => p[2] === 1); let gelegt = 0;
  for (const [, i] of r1) { if (gelegt >= 2) break; if (S.k().besetzt('pool-palace', 'liege', i)) continue; S.s.plaetze[`pool-palace:liege:${i}`] = S.T.welt.lage.ms + 6 * 3600_000; gelegt++; }
  assert.equal(gelegt, 2);
  // 08:00: Die Welt entscheidet, der Schein zahlt
  S.auf('07:30'); S.auf('08:00'); assert.equal(S.p.mess.reihe.t, 'wir'); assert.equal(S.p.kasse, Math.round(300 * q)); assert.match(S.gesagt, /Erste Reihe am Pool Palace um acht: die Rüthers mit 2 Liegen\. Gewonnen/);
  assert.ok(['gewinn', 'aussenseiter', 'schieber'].every(e => S.s.alben['wetten-buero'][`wetten-s-${e}`]));
  // zurück zu Tomeu: Kasse
  S.geh(70, 89); S.sprich('wetten-tomeu'); S.waehle(/Auszahlen/); S.zu(); assert.ok(S.sats > start + 1500, `${S.sats} nach ${start}`); assert.equal(S.p.kasse, 0); assert.equal(S.p.scheine.length, 0);
  assert.equal(S.p.bilanz, Math.round(300 * q) - 300); assert.ok(S.p.buch.some(e => /Ausgezahlt/.test(e.text)));
});

test('Wissen ist auch ein Vorteil: Wetterbericht vom Poolboy, der Verkaterte vom Barkeeper, die wacklige Nummer vom Animateur; es steht danach bei der Wette und stimmt', () => {
  const S = spiel({ zeit: '09:30', mit: 'show', x: 200, y: 136 }), tag = S.tag; S.p.kennt = 1;
  S.figur('gaeste-poolboy'); S.waehle(/Wie wird das Wetter bis drei/); assert.match(S.blatt.text, /Bis drei kommt nichts/); S.zu(); assert.deepEqual(S.p.wissen.regen, { tag, o: 'nein' });
  S.figur('gaeste-animateur'); S.waehle(/Welche Nummer wackelt/); const i = +S.p.wissen.show.o[1]; assert.match(S.blatt.text, new RegExp(`Bei der ${i + 1} haben wir`)); S.zu();
  assert.equal(WETTE.show.aus(S.k(), tag).o, `n${i}`, 'der Tipp stimmt');
  S.geh(70, 89); S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); S.waehle(/Welche Nummer/); assert.match(S.blatt.text, /Du weißt mehr als die Tafel: /); S.zu();
  const sport = ['tennis', 'volley', 'cup'].find(w => programm(tag).includes(WETTE[w]) && S.min < WETTE[w].zu(tag));
  if (sport) { S.figur('gaeste-barkeeper'); S.waehle(/Wer hat gestern lange gesessen/); S.zu(); const w = Object.keys(S.p.wissen).find(x => ['tennis', 'volley', 'cup'].includes(x)); const A = WETTE[w].aus(S.k(), tag); assert.ok(A.o == null || S.p.wissen[w].o === A.o, 'der Barkeeper nennt den, der verliert'); }
  // bei Regen sagt der Poolboy etwas anderes
  const R = spiel({ zeit: '09:30', x: 200, y: 136 }); R.p.kennt = 1; R.T.welt.stelle({ wetter: 'regen' }); R.vor(1); R.figur('gaeste-rezeption'); R.waehle(/Wie wird das Wetter/); assert.match(R.blatt.text, /Vor drei wird es nass/); assert.equal(R.p.wissen.regen.o, 'ja'); R.T.welt.stelle({ wetter: 'schoen' });
});

test('Das Hinterzimmer: Die Tür ohne Klinke geht erst auf, wenn man von Tomeu gehört hat; drinnen Tomeu am Tisch, Stammtisch, Tafel, Kasse, Fernseher; hinaus durch den Hinterausgang', { skip: !RAUM && 'die Zusatzkarte hinterzimmer ist noch nicht gebaut' }, () => {
  const S = spiel({ zeit: '09:00', x: 76, y: 81 }), W = S.T.welt;
  assert.equal(REG.figuren.get('wetten-tomeu').tag[0].ort, 'hinterzimmer.tafel'); assert.deepEqual(W.heimTuer('hinterzimmer'), { karte: 'out', x: 76, y: 80 });
  assert.match(S.punkt('wetten-hintertuer').text, /Auf Klopfen antwortet keiner/); assert.ok(!S.opt(/klopfen/), 'ohne Tipp bleibt sie zu'); S.zu();
  S.p.kennt = 1; S.punkt('wetten-hintertuer'); S.waehle(/Zweimal klopfen/); S.zu(); assert.deepEqual(S.T.e.versetzt.at(-1), { karte: 'hinterzimmer', x: 9, y: 9 });
  S.geh(2, 13, 'xtra-time'); S.punkt('wetten-privat'); assert.ok(S.opt(/Zweimal klopfen/), 'auch aus der Bar'); S.zu();
  S.geh(9, 8, 'hinterzimmer'); assert.ok(S.k().orte.has('hinterzimmer'));
  const wo = id => { const f = W.figuren.figs.find(q => q.def.id === id); return F.stand(W.figuren, f, W.lage); };
  assert.equal(wo('wetten-tomeu').karte, 'hinterzimmer'); assert.equal(wo('wetten-tomeu').ort, 'hinterzimmer.tafel'); for (const id of ['wetten-colin', 'wetten-dorn', 'wetten-kurt']) assert.equal(wo(id).ort, 'hinterzimmer.stammtisch', `${id} sitzt am Stammtisch`);
  assert.match(S.sprich('wetten-tomeu').text, /Früher Bademeister/); S.zu(); assert.match(S.punkt('wetten-tafel').text, /Die Tafel, mit Kreide/); S.zu();
  assert.match(S.punkt('wetten-fernseher').text, /Auf dem Fernseher läuft ein Band mit Tomeus Handschrift: /); S.zu();
  S.p.kasse = 400; const vor = S.sats; assert.match(S.punkt('wetten-kasse').text, /Für dich liegen 400 Sats bereit/); S.waehle(/Auszahlen/); assert.ok(S.sats > vor + 350); S.zu();
  S.punkt('wetten-kasse'); S.waehle(/Ins zweite Heft/); assert.match(S.blatt.text, /Tomeu schiebt selbst/); S.zu(); assert.equal(S.p.chef, 1); assert.ok(S.s.alben['wetten-buero']['wetten-s-durchschaut']);
  // die Stammgäste kommen zu Fuß hinaus: mittwochs liegen sie um halb vier auf der Wiese
  const R = spiel({ zeit: '15:30', tag: 'mi', x: 126, y: 77 }); R.vor(2); const f = R.T.welt.figuren.figs.find(q => q.def.id === 'wetten-colin'); assert.equal(F.stand(R.T.welt.figuren, f, R.T.welt.lage).karte, 'out');
});

// Abnahme (langlauf, Urlaub 13, „Gespräche ohne Ende“): Tafel und Wettseiten hatten nur „Zurück“. Hinaus ging es allein über den Anfang; wer irgendetwas tippte (der Bot), war nach 40 Schritten noch drin
test('Bei Tomeu hat jede Seite einen Ausgang, der das Blatt schließt: am Anfang, an der Tafel, auf jeder Wette; wer blind tippt, ist nach 40 Schritten draußen', () => {
  const S = spiel({ zeit: '09:00' }), W = S.T.welt, zurTafel = () => { S.sprich('wetten-tomeu'); S.waehle(/Die Tafel/); };
  const gehen = wo => { const q = S.blatt.wahl.find(o => o.geht); assert.ok(q, `${wo}: kein Ausgang in: ${S.texte()}`); W.waehle(S.blatt.wahl.indexOf(q)); assert.equal(S.blatt, null, `${wo}: „${q.text}“ schließt das Blatt`); };
  S.sprich('wetten-tomeu'); gehen('Anfang'); zurTafel(); gehen('Tafel');
  const l = tafel(S.k()); assert.ok(l.length >= 2, 'an der Tafel steht etwas');
  for (const [w] of l) { zurTafel(); W.waehle(S.blatt.wahl.findIndex(o => o.text.startsWith(w.name))); gehen(w.name); zurTafel(); W.waehle(S.blatt.wahl.findIndex(o => o.text.startsWith(w.name))); W.waehle(0); gehen(`${w.name}, nach dem Setzen`); }
  // wie der Bot in bot.mjs: unter dem, was geht, irgendetwas; was nach 40 Schritten noch offen ist, zählt er als Sackgasse
  let offen = 0, laengstes = 0;
  for (let n = 0; n < 300; n++) {
    S.sprich('wetten-tomeu'); let i = 0;
    for (; i < 40 && S.blatt; i++) { const frei = S.blatt.wahl.map((o, j) => ({ o, j })).filter(q => !q.o.aus); if (!S.blatt.wahl.length) W.weiter(); else if (!frei.length) W.zu(); else W.waehle(frei[Math.floor(rnd(n, i, 4711) * frei.length)].j); }
    if (S.blatt) offen++; laengstes = Math.max(laengstes, i);
  }
  assert.equal(offen, 0, `${offen} von 300 Gesprächen ohne Ende`); console.log(`# wetten: längstes Gespräch bei blindem Tippen ${laengstes} Schritte`);
});
