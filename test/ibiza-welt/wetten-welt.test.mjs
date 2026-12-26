// Ibiza-Welt, Paket „wetten“: Jede der zwölf Wetten wird ausgespielt und stimmt mit dem überein, was die Welt zeigt; jede Schiebung ändert den Ausgang wirklich.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, stellen } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { partien, simVon, tabelle } from '../../js/ibiza/gaeste/sport.js';
import { WETTEN, WETTE, programm, quote, annahme, liegen, wasserball, schlaf, patzer, nummern, fix, WB_TOR } from '../../js/ibiza/wetten/welt.js';
import { spiel, ENG } from './wetten-hilfe.mjs';

// Ein Schein, wie Tomeu ihn stempelt, ohne den Weg über die Tafel (die zeigt nur sieben Wetten am Tag)
const schein = (S, w, o, sats = 100, q = 2) => { S.p.scheine.push({ w, o, tag: S.tag, sats, q, wer: '' }); };
const letzte = S => S.p.buch.at(-1);
const P_ = (tag, art) => partien(tag).find(q => !q.uebt && (art === 'tennis' ? q.id === `${tag}-v` : art === 'cup' ? q.id === `${tag}-c` : q.art === 'volleyball'));

test('Zwölf Wetten, jeden Tag eine andere Tafel, jede Wette steht in zwei Wochen mindestens einmal dran', () => {
  const S = spiel({ zeit: '05:40' }), tage = Array.from({ length: 14 }, (_, i) => programm(S.tag + i).map(W => W.id));
  assert.ok(WETTEN.length >= 12);
  for (let i = 1; i < 14; i++) assert.notDeepEqual(tage[i], tage[i - 1], `Tag ${i} hat dieselbe Tafel wie der davor`);
  for (const W of WETTEN) assert.ok(tage.some(t => t.includes(W.id)), `${W.id} steht nie an der Tafel`);
  for (const t of tage) assert.equal(t.length, 7);
});

test('Partien der Anlage: Tennis, Volleyball und Cup zahlen den aus, der auf dem Platz wirklich gewinnt; bei Regen gibt es den Einsatz zurück', () => {
  for (const [w, art, tag] of [['tennis', 'tennis', 'di'], ['volley', 'volleyball', 'di'], ['cup', 'cup', 'mo']]) {
    const S = spiel({ zeit: '05:40', tag }), W = WETTE[w], Q = P_(S.tag, art), sieger = simVon(Q).sieger;
    assert.equal(W.um(S.tag), Q.bis); assert.deepEqual(W.seiten(S.tag).map(x => x[1]), Q.namen);
    schein(S, w, `s${sieger}`, 100, 2); schein(S, w, `s${1 - sieger}`, 100, 3);
    S.bis(S.hm(Q.bis));
    assert.equal(S.p.scheine.length, 0, `${w} ist abgerechnet`); assert.equal(S.p.kasse, 200, `${w}: nur der Schein auf ${Q.namen[sieger]} zahlt`);
    assert.match(S.gesagt, new RegExp(`${Q.namen[0]} gegen ${Q.namen[1]}`)); assert.match(S.gesagt, /Gewonnen, mal 2: 200 Sats/);
    const R = spiel({ zeit: '05:40', tag }); schein(R, w, 's0', 100, 2);
    R.bis(R.hm(Q.von + 10)); R.T.welt.stelle({ wetter: 'regen' }); R.vor(3); R.T.welt.stelle({ wetter: 'schoen' }); R.vor((Q.bis - Q.von));
    assert.equal(R.p.kasse, 100, `${w}: abgesagt, Einsatz zurück`); assert.match(R.gesagt, /abgesagt/);
  }
});

test('Handtücher, erste Reihe und Schlange werden gezählt, wenn es so weit ist, und stimmen mit dem überein, was am Pool und vor dem La Sal steht', () => {
  const S = spiel({ zeit: '06:50', x: 45, y: 50 });
  schein(S, 'schlange', 'unter'); schein(S, 'tuecher', 'ueber'); schein(S, 'reihe', 'eng', 100, 1.2);
  S.auf('06:59'); const W0 = S.T.welt.figuren, n = F.inReihe(W0, S.T.welt.lage, 'gastro-la-sal');
  assert.ok(n >= 10); assert.equal(S.p.mess.schlange.v, n, 'gezählt, wer wirklich ansteht');
  S.auf('07:00'); assert.match(S.gesagt, new RegExp(`Schlange vor dem La Sal kurz vor sieben: ${n} Leute`)); assert.equal(S.p.kasse, n > 14 ? 0 : 200);
  S.geh(45, 112); S.auf('07:30');
  const L = S.T.welt.lage, pool = REG.pakete.get('wetten') && stellen('pool-palace', 'liege'), tuch = F.ablagen(S.T.welt.figuren, L, 'out').filter(a => pool.some(p => p[0] === a.x && p[1] === a.y)).length;
  assert.ok(tuch >= 15, `${tuch} Handtücher`); assert.equal(S.p.mess.tuecher.v, tuch); assert.equal(liegen(S.k()).n, tuch);
  S.bis('08:00'); assert.equal(S.p.mess.reihe.t, 'eng'); assert.match(S.gesagt, /Erste Reihe am Pool Palace um acht: die Engländer mit \d+ Liegen/);
  assert.equal(S.p.scheine.length, 0); assert.equal(letzte(S).sats, 20);
  // wer nicht hinsieht, hat nichts gezählt: Der Einsatz kommt zurück
  const R = spiel({ zeit: '06:00' }); schein(R, 'tuecher', 'ueber', 300); R.bis('09:30'); assert.equal(R.p.kasse, 300); assert.match(R.gesagt, /keiner hingesehen/);
});

test('Regen bis 15 Uhr, Bier vor zwölf, Stromausfall: Die Wette folgt dem Wetter, der Dose und dem Sicherungskasten', () => {
  const S = spiel({ zeit: '10:00' }); schein(S, 'regen', 'nein'); schein(S, 'bier', 'nein'); schein(S, 'strom', 'nein');
  S.bis('12:00'); assert.match(S.gesagt, /Engländer mit Bier vor zwölf: keiner/); S.bis('15:00'); assert.match(S.p.buch.at(-1).text, /kein Tropfen/); S.bis('22:30'); assert.match(S.gesagt, /Stromausfall: keiner/); assert.equal(S.p.kasse, 600);
  const R = spiel({ zeit: '10:00' }); schein(R, 'regen', 'ja', 100, 5); schein(R, 'strom', 'ja', 100, 4); assert.ok(quote(R.k(), WETTE.regen, R.tag, 'ja') > 3);
  R.bis('12:00'); R.T.welt.stelle({ wetter: 'regen' }); R.vor(2); assert.ok(quote(R.k(), WETTE.regen, R.tag, 'ja') < 1.3, 'die Quote folgt der Lage'); R.T.welt.stelle({ wetter: 'schoen' });
  R.bis('15:00'); assert.match(R.p.buch.at(-1).text, /Regen bis 15 Uhr: ja/); assert.equal(R.p.kasse, 500);
  R.bis('19:00'); R.T.welt.tun({ wirkung: { loese: { 'weltlauf-stromausfall': 20 } } }); R.vor(2); assert.ok(quote(R.k(), WETTE.strom, R.tag, 'ja') < 1.3);
  R.bis('22:30'); assert.match(R.gesagt, /Stromausfall: ja, um 19:0\d, 20 Minuten/); assert.equal(R.p.kasse, 900);
});

test('Wasserball: Tore fallen im Becken, die Tafel am Rand zählt mit, der Endstand entscheidet', () => {
  const S = spiel({ zeit: '15:40', tag: 'di', x: 88, y: 118 }), tag = S.tag, tore = ereignisZeiten(REG.ereignisse.get(WB_TOR), tag), E = wasserball(S.k(), tag);
  assert.ok(tore.length >= 4 && tore.length <= 7); assert.equal(E.a + E.b, tore.length);
  schein(S, 'wasserball', `s${E.sieger}`, 200, 2); schein(S, 'wasserball', `s${1 - E.sieger}`, 200, 2);
  assert.match(S.punkt('wetten-wb-tafel').text, /Wasserball um vier/); S.zu();
  const f = S.T.welt.figuren.figs.filter(x => x.def.id === 'wetten-orcas' || x.def.id === 'wetten-bojen'); assert.equal(f.length, 6);
  S.bis('16:20'); assert.ok(S.T.welt.lage.ereignisse.includes('wetten-wasserball')); const jetzt = wasserball(S.k(), tag, S.min);
  for (const q of f) { const st = F.stand(S.T.welt.figuren, q, S.T.welt.lage); assert.ok(st && !st.weg && st.ort === 'pool-ovalada', `${q.id} ist im Becken`); }
  assert.match(S.punkt('wetten-wb-tafel').text, new RegExp(`Orcas gegen Bojen ${jetzt.a}:${jetzt.b}`)); S.zu();
  for (const t of tore) if (t.von > S.min) { S.bis(`16:${String(t.von - 960).padStart(2, '0')}`); break; }
  assert.match(S.gesagt + JSON.stringify(S.T.welt.effekte), /Tor für die (Orcas|Bojen)/, 'am Becken hört man das Tor');
  S.bis('16:40'); assert.match(S.gesagt, new RegExp(`Wasserball: Orcas gegen Bojen ${E.a}:${E.b}`)); assert.equal(S.p.kasse, 400);
  assert.match(S.punkt('wetten-wb-tafel').text, /Endstand/);
  assert.ok(!WETTE.wasserball.da(tag + 1), 'mittwochs ist kein Wasserball');
});

test('Wettschlafen: drei Stammgäste und ein Verwandter, der nicht mitreist; wer zuletzt wach wird, gewinnt; die Tafel führt mit', () => {
  const S = spiel({ zeit: '14:30', tag: 'mi', x: 126, y: 77, team: ['christian', 'hildegard', 'micha'] }), tag = S.tag, l = schlaf(S.k(), tag);
  assert.equal(l.length, 4); assert.ok(l.some(x => x.name === 'Viktor'), 'Viktor reist nicht mit und schläft außer Konkurrenz');
  assert.deepEqual(WETTE.schlafen.seiten(tag, S.k()).map(x => x[0]), ['c', 'd', 'k', 'f']);
  for (const x of l) schein(S, 'schlafen', x.o, 100, 3);
  S.bis('15:30'); for (const id of ['wetten-colin', 'wetten-dorn', 'wetten-kurt']) { const q = S.T.welt.figuren.figs.find(f => f.def.id === id), st = F.stand(S.T.welt.figuren, q, S.T.welt.lage); assert.equal(st.ort, 'kinder-liegewiese', `${id} liegt auf der Wiese`); }
  assert.match(S.punkt('wetten-ws-tafel').text, /Es schlafen: /); S.zu();
  S.bis('16:36'); S.bis('16:40'); assert.equal(S.p.kasse, 300); assert.match(S.p.buch.map(e => e.text).join(' '), new RegExp(`Wettschlafen: ${l[0].name} schlief ${l[0].wach} Minuten`)); assert.equal(S.s.einmal[`wetten-wach-${l.at(-1).o}`], tag, 'an der Wiese ruft der Schlafrichter, wer wach ist');
  assert.match(S.punkt('wetten-ws-tafel').text, new RegExp(`Sieger: ${l[0].name}`));
  const R = spiel({ zeit: '14:30', tag: 'mi', team: ['viktor', 'micha', 'christian', 'hildegard', 'ramona'].slice(0, 3) }); assert.ok(schlaf(R.k(), R.tag).some(x => x.name === 'Hildegard'));
});

test('Die Show: Eine der fünf Nummern patzt, vor Ort hört man es, und genau die zahlt', () => {
  const S = spiel({ zeit: '19:50', tag: 'do', x: 98, y: 80 }), tag = S.tag, N = nummern(tag), i = patzer(S.k(), tag);
  assert.equal(N.length, 5); assert.equal(WETTE.show.seiten(tag).length, 5);
  for (let n = 0; n < 5; n++) schein(S, 'show', `n${n}`, 100, 4);
  const um = 1200 + N[i].ab + 1; S.bis(`${Math.floor(um / 60)}:${String(um % 60).padStart(2, '0')}`);
  assert.ok(S.T.welt.lage.ereignisse.includes(N[i].id)); assert.match(S.gesagt, new RegExp(`Auftritt ${i + 1}, „.*Das war der Patzer des Abends`));
  S.bis('21:20'); assert.equal(S.p.kasse, 400); assert.match(S.gesagt, new RegExp(`Show: gepatzt hat Auftritt ${i + 1}`));
});

// ---------- Schieben ----------
test('Drei Bier vor dem Spiel: Die Partie läuft wirklich anders, Tabelle und Stand gehen mit; es steht in der Akte', () => {
  for (const [w, art, fig, wt] of [['tennis', 'tennis', null, 'di'], ['cup', 'cup', null, 'mo'], ['volley', 'volleyball', null, 'di']]) {
    const S = spiel({ zeit: '06:00', tag: wt, x: 200, y: 136 }), tag = S.tag, Q0 = P_(tag, art), vorher = simVon(Q0).sieger; if (vorher < 0) continue;
    const id = fig || (art === 'tennis' ? Q0.figs[vorher] : art === 'cup' ? `gaeste-${{ sport: 'sportler', england: 'cup-england', kueche: 'cup-kueche', buffet: 'cup-buffet' }[Q0.wer[vorher]]}` : ['strand-volley-team', 'strand-volley-gegner'][vorher]);
    S.T.welt.stelle({ gib: { dosenbier: 3 } }); schein(S, w, `s${1 - vorher}`, 100, 3);
    S.figur(id); S.waehle(/Drei Dosenbier ausgeben/); S.zu();
    assert.equal(S.s.tasche.dosenbier || 0, 0); assert.equal(simVon(P_(tag, art)).sieger, 1 - vorher, `${w}: Jetzt gewinnt die andere Seite`);
    assert.match(S.s.akte.at(-1).was, /^Schiebung: drei Bier/); assert.equal(S.p.schub[w].was, 'bier'); assert.equal(S.p.schub[w].auf, 0, 'am Minigolf sieht es keiner');
    if (w === 'tennis') assert.ok(tabelle('liga', tag, 1e4).find(z => z.id === Q0.figs[1 - vorher]).pkt >= 1, 'die Tabelle der Liga zählt den neuen Sieger');
    S.bis(S.hm(Q0.bis)); assert.equal(S.p.kasse, 300, `${w}: der Schein auf den Außenseiter zahlt`); assert.ok(S.s.alben['wetten-buero']['wetten-s-schieber']);
    S.figur(id); assert.ok(S.opt(/Drei Dosenbier/)?.aus, 'nach dem Spiel geht es nicht mehr');
    // eine andere Welt (anderer Spielstand) rechnet die Partie wieder wie geplant
    const R = spiel({ zeit: '06:00', tag: wt }); R.vor(1); assert.equal(simVon(P_(tag, art)).sieger, vorher, `${w}: ohne Schiebung wie geplant`);
  }
});

test('Wasserball schieben: Ball anstechen hilft den Bojen, Bier für den Torwart der anderen Seite', () => {
  const S = spiel({ zeit: '13:30', tag: 'di', x: 75, y: 124 }), tag = S.tag;
  S.T.welt.stelle({ gib: { 'wetten-schein': 1 } }); S.punkt('wetten-wb-netz'); S.waehle(/Stecknadel/); S.zu();
  const E = wasserball(S.k(), tag); assert.equal(E.sieger, 1); assert.ok(E.b > E.a || E.a === E.b); assert.match(S.s.akte.at(-1).was, /Spielball angestochen/);
  S.punkt('wetten-wb-netz'); assert.ok(S.opt(/Stecknadel/).aus, 'nur einmal');
  const R = spiel({ zeit: '13:30', tag: 'di' }); R.T.welt.stelle({ gib: { dosenbier: 3 } }); R.figur('wetten-bojen'); R.waehle(/Torwart drei Dosenbier/); assert.equal(wasserball(R.k(), R.tag).sieger, 0, 'der Torwart der Bojen sieht doppelt: Orcas gewinnen');
});

test('Wecker der Engländer verstellen: Am Morgen liegt kein englisches Handtuch; mit zwei eigenen gehört die erste Reihe den Rüthers', () => {
  const N = spiel({ zeit: '07:25', tag: 'mi', x: 45, y: 112 }); N.auf('07:30'); N.auf('08:00'); const normal = N.p.mess.tuecher.v; assert.equal(N.p.mess.reihe.t, 'eng');
  const S = spiel({ zeit: '20:10', tag: 'di', ...ENG }); // um neun steht der Page im Flur des Flügels 3000 und sähe zu (wetten-naht.test.mjs)
  assert.match(S.punkt('wetten-wecker').text, /sechs Wecker/i); S.waehle(/Wecker auf elf/); S.zu();
  assert.equal(S.p.schub.reihe.tag, S.tag + 1); assert.match(S.s.akte.at(-1).was, /Wecker der Engländer/);
  S.morgen('05:40'); S.geh(45, 112, 'out'); const tag = S.tag;
  const frei = stellen('pool-palace', 'liege').map((p, i) => [p, i]).filter(([p]) => p[2] === 1).slice(0, 2); for (const [, i] of frei) S.s.plaetze[`pool-palace:liege:${i}`] = S.T.welt.lage.ms + 8 * 3600_000; // zwei eigene Handtücher in Reihe eins
  schein(S, 'tuecher', 'unter', 100, 2); schein(S, 'reihe', 'wir', 100, 12);
  S.auf('07:30'); assert.ok(S.p.mess.tuecher.v <= normal - 10, `${S.p.mess.tuecher.v} statt ${normal} Handtücher`);
  assert.equal(F.ablagen(S.T.welt.figuren, S.T.welt.lage, 'out').filter(a => a.fig.def.id === 'gaeste-englaender' && S.s.einmal[`ab:${a.id}`] !== tag).length, 0, 'kein Engländer hat ein Handtuch gelegt');
  S.auf('08:00'); assert.equal(S.p.mess.reihe.t, 'wir'); assert.equal(S.p.kasse, 200 + 1200); assert.match(S.gesagt, /die Rüthers mit 2 Liegen/);
});

test('Sektgerücht, falsches Band, Dose vor zwölf, Regen in der Lobby, Ohrstöpsel und Wecker beim Wettschlafen, Micha an der Tafel', () => {
  // Sekt: Die Schlange wird länger, weil sich Stammtisch und Wasserballer wirklich anstellen
  const N = spiel({ zeit: '06:50', x: 45, y: 50 }); N.auf('06:59'); const ohne = N.p.mess.schlange.v;
  const S = spiel({ zeit: '05:40', x: 49, y: 46 }); schein(S, 'schlange', 'ueber', 100, 3);
  S.punkt('wetten-aushang'); S.waehle(/Sektfrühstück/); S.zu(); assert.ok(S.T.welt.lage.ereignisse.includes('wetten-sekt') || S.s.eigen['wetten-sekt']);
  S.auf('06:59'); assert.ok(S.p.mess.schlange.v >= ohne + 6, `${S.p.mess.schlange.v} statt ${ohne}`); assert.equal(F.inReihe(S.T.welt.figuren, S.T.welt.lage, 'gastro-la-sal'), S.p.mess.schlange.v);
  S.auf('07:00'); assert.equal(S.p.kasse, 300);
  // Band: genau diese Nummer patzt
  const B = spiel({ zeit: '18:30', tag: 'do', x: 97, y: 84, team: ['micha', 'christian', 'hildegard'] }), vorher = patzer(B.k(), B.tag), will = (vorher + 2) % 5;
  B.punkt('wetten-pult'); B.waehle(new RegExp(`Band ${will + 1} gegen`)); assert.match(B.blatt.text, /Micha überspielt/); B.zu(); assert.equal(patzer(B.k(), B.tag), will); assert.equal(B.s.akte.at(-1).zeuge, null, 'Micha macht es so, dass es keiner sieht'); schein(B, 'show', `n${will}`, 100, 5); B.bis('21:20'); assert.equal(B.p.kasse, 500);
  // Dose
  const D = spiel({ zeit: '10:30' }); D.p.kennt = 1; D.T.welt.stelle({ gib: { dosenbier: 1 } }); schein(D, 'bier', 'ja', 100, 6); D.figur('gaeste-englaender'); D.waehle(/Ein Dosenbier, jetzt gleich/); D.zu(); D.bis('12:00'); assert.equal(D.p.kasse, 600); assert.match(D.gesagt, /ja, eine Dose/);
  // Sprinkler und Streit
  const L = spiel({ zeit: '11:00' }); schein(L, 'regen', 'ja', 100, 6); L.T.welt.tun({ wirkung: { loese: { 'chaos-sprinkler': 20 } } }); L.vor(2); assert.equal(L.p.mess.sprinkler.v, 1);
  L.sprich('wetten-tomeu'); L.waehle(/Es hat geregnet/); assert.match(L.blatt.text, /Regen ist, was nass macht/); L.zu(); L.bis('15:00'); assert.equal(L.p.kasse, 600); assert.match(L.gesagt, /in der Lobby/);
  // Wettschlafen
  for (const [was, re] of [['stoepsel', /Ohrstöpsel/], ['wecker', /Wecker unter die Liege/]]) {
    const W = spiel({ zeit: '15:25', tag: 'mi', x: 126, y: 77 }), vor = schlaf(W.k(), W.tag), wen = was === 'stoepsel' ? vor.at(-1) : vor[0], id = { c: 'wetten-colin', d: 'wetten-dorn', k: 'wetten-kurt' }[wen.o] || 'wetten-kurt', o = { 'wetten-colin': 'c', 'wetten-dorn': 'd', 'wetten-kurt': 'k' }[id];
    assert.match(W.sprich(id).text, /schläft|ist wach/); W.waehle(re); W.zu(); assert.match(W.s.akte.at(-1).was, /^Schiebung: /);
    const nach = schlaf(W.k(), W.tag); if (was === 'stoepsel') assert.equal(nach[0].o, o); else assert.equal(nach.at(-1).o, o);
  }
  // Micha
  const M = spiel({ zeit: '09:00', team: ['micha', 'christian', 'hildegard'] }), W = programm(M.tag)[3], q0 = quote(M.k(), W, M.tag, W.seiten(M.tag, M.k())[0][0]);
  M.sprich('wetten-tomeu'); M.waehle(/Die Tafel/); M.waehle(/Micha schraubt/); assert.match(M.blatt.text, /PS3/); M.zu(); assert.ok(Math.abs(quote(M.k(), W, M.tag, W.seiten(M.tag, M.k())[0][0]) - q0 - 0.3) < 0.11); assert.ok(M.s.alben['wetten-buero']['wetten-s-umbau']);
});

test('Tomeu schiebt selbst: An solchen Tagen gewinnt bei seinem Spiel die Seite, auf der am wenigsten liegt; Pep bringt vorher einen Umschlag', () => {
  const S = spiel({ zeit: '05:40' }); let tag = S.tag; while (fix(tag)?.w !== 'wasserball') tag++;
  const f = fix(tag); assert.equal(wasserball(S.k(), tag).sieger, +f.o[1]);
  let n = 0; for (let t = S.tag; t < S.tag + 60; t++) if (fix(t)) n++; assert.ok(n >= 15 && n <= 45, `${n} von 60 Tagen`);
  for (let i = S.tag; i < tag; i++) S.morgen('05:40');
  assert.equal(S.tag, tag); assert.ok(S.s.eigen['wetten-umschlag-wasserball']);
  S.bis('15:40'); assert.ok(S.T.welt.lage.ereignisse.includes('wetten-umschlag-wasserball')); const pep = S.T.welt.figuren.figs.find(q => q.def.id === 'wetten-pep'), st = F.stand(S.T.welt.figuren, pep, S.T.welt.lage); assert.equal(st.ort, 'pool-ovalada');
  S.geh(Math.floor(st.x), Math.floor(st.y) + 1); S.sprich('wetten-pep'); assert.match(S.blatt.text, /Umschlag/); S.waehle(/In den Umschlag schauen/); assert.match(S.blatt.text, new RegExp(`„${['Orcas', 'Bojen'][+f.o[1]]}\\.“`)); S.zu();
  assert.equal(S.p.chef, 1); assert.ok(S.s.alben['wetten-buero']['wetten-s-durchschaut']);
});

test('Die Sicherung im Personalgang (Paket chaos): Wer den Hauptschalter umlegt, entscheidet die Stromwette; sieht es einer, verfällt der Schein', () => {
  const S = spiel({ zeit: '11:30', karte: 'personal', x: 12, y: 12 }); schein(S, 'strom', 'ja', 200, 5);
  assert.ok(S.punkt('chaos-sicherung'), 'der Sicherungskasten ist da'); S.waehle(/Hauptschalter umlegen/); S.zu(); S.vor(1);
  assert.ok(S.T.welt.lage.ereignisse.includes('weltlauf-stromausfall')); const tat = S.s.akte.at(-1); assert.match(tat.was, /Hauptschalter/);
  assert.equal(WETTE.strom.aus(S.k(), S.tag).o, 'ja'); assert.equal(S.p.sperre > 0, !!tat.zeuge, 'gesperrt genau dann, wenn es einer gesehen hat');
  S.bis('22:30'); assert.equal(S.p.kasse, tat.zeuge ? 0 : 1000); assert.match(S.p.buch.at(-1).text, tat.zeuge ? /Verfallen/ : /Stromausfall: ja/);
});
