// Ibiza-Welt, Paket „entdecken“, Punkt 18: Fotoalbum. Jedes Motiv und jedes Porträt wird unter seiner Bedingung wirklich fotografiert.
import test from 'node:test';
import { K, F, REG, frisch, laufe, stell, punktFeld, nahDran, waehle, naechsterTag, figAn, kamera, herstellen, assert, insBoot, andereWachen } from './entdecken-hilfe.mjs';
import { INTERIORS } from '../../js/quest/ibiza.js';
import { MOTIVE, tippFuer, auftrag } from '../../js/ibiza/entdecken/fotos.js';
import { KAPITEL } from '../../js/ibiza/entdecken/motive.js';
import { E, KAMERA, TELE, FOTOS } from '../../js/ibiza/entdecken/hilfen.js';

const M = m => E(`m-${m.kurz}`), habe = (T, id) => T.welt.stand.alben[FOTOS]?.[id] != null;

test('Fotoalbum: große Zahl, draußen und in jedem Innenraum, viele mit Bedingung, fehlende nur als ??? ohne Liste', () => {
  assert.ok(MOTIVE.length >= 150, `${MOTIVE.length} Motive`);
  assert.equal(new Set(MOTIVE.map(m => m.kurz)).size, MOTIVE.length);
  const karten = new Set(MOTIVE.filter(m => Array.isArray(m.stelle)).map(m => K.ORTE[m.stelle[0]].map));
  for (const raum of Object.keys(INTERIORS)) assert.ok(karten.has(raum), `kein Motiv in ${raum}`);
  assert.ok(MOTIVE.filter(m => m.wenn || m.figur).length >= 90, 'viele mit Bedingung oder Figur');
  const T = frisch(); stell(T, 'out', 77, 57); T.welt.album(FOTOS);
  const offen = T.welt.blatt.eintraege.filter(e => !/^Kapitel/.test(e.name));
  assert.ok(offen.length === MOTIVE.length && offen.every(e => e.name === '???' && !e.text), 'kein Hinweis im Album');
  assert.ok(T.welt.blatt.eintraege.filter(e => /^Kapitel/.test(e.name)).every(e => /\d+ Motive/.test(e.text)), 'Kapitel stehen als Überschrift da');
  for (const m of MOTIVE) assert.ok(m.tipp?.length > 20 && m.text, `${m.kurz}: Tipp und Text`);
});

test('Jedes Motiv: Stelle erreichbar, ohne Kamera und ohne Bedingung unsichtbar, unter der Bedingung fotografierbar', () => {
  const kahn = new Set(); // Wasserfelder, die man vom Bootssteg aus erreicht
  for (const m of MOTIVE.filter(x => x.stelle)) {
    const T = frisch({ sats: 9000, team: [...new Set([m.wenn?.team, 'christian', 'hildegard', 'viktor'].filter(Boolean))].slice(0, 3) }), p = REG.punkte.get(M(m)), f = punktFeld(p), boot = !!m.wenn?.fahrzeug;
    if (boot) {
      stell(T, 'out', 100, 188); T.welt.stelle({ wetter: 'schoen', zeit: '10:00' });
      assert.ok(insBoot(T), 'im Boot');
      const G = T.welt.figuren.N.G.out;
      if (!kahn.size) { const q = [[Math.floor(T.v.u.x), Math.floor(T.v.u.y)]]; while (q.length) { const [x, y] = q.pop(), key = `${x},${y}`; if (kahn.has(key) || !G.wasser(x, y)) continue; kahn.add(key); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } }
      assert.ok(kahn.has(`${f.x},${f.y}`), `${m.kurz}: vom Boot aus erreichbar`);
      T.v.u.x = f.x + 0.5; T.v.u.y = f.y + 1.5;
    } else { const n = nahDran(f.karte, f.x, f.y); assert.ok(n, `${m.kurz}: Stelle ${f.karte} ${f.x}/${f.y} ist zu Fuß nicht erreichbar`); stell(T, f.karte, ...n); }
    herstellen(T, m.wenn);
    T.welt.punkt(M(m)); assert.ok(!habe(T, M(m)), `${m.kurz}: ohne Kamera in der Hand kein Motiv`);
    kamera(T); T.welt.takt(16);
    if (boot && !T.welt.stand.in) assert.fail(`${m.kurz}: nicht mehr im Boot`);
    T.welt.punkt(M(m));
    assert.ok(habe(T, M(m)), `${m.kurz}: unter seiner Bedingung nicht zu bekommen (${T.welt.lage.zeit} ${T.welt.lage.sig})`);
    assert.ok(T.welt.effekte.some(e => e.art === 'blitzt'), `${m.kurz}: blitzt`);
    if (m.wenn && !boot && typeof m.wenn !== 'function') { // Gegenprobe: ohne die Bedingung ist die Stelle leer
      const O = frisch({ team: ['ramona'].filter(r => m.wenn.team !== r) }); stell(O, f.karte, f.x, f.y); kamera(O); O.welt.stelle({ zeit: '12:20', wetter: 'schoen', tag: 'mi' });
      if (!K.gilt(m.wenn, O.welt.kontext())) { O.welt.punkt(M(m)); assert.ok(!habe(O, M(m)), `${m.kurz}: Bedingung wirkungslos`); }
    }
  }
});

test('Jedes Porträt: Die Figur ist irgendwann da, fragt von sich aus, lässt sich fotografieren und merkt es sich; „erwischt“ zählt nicht', () => {
  for (const m of MOTIVE.filter(x => x.figur)) {
    let ok = false;
    for (const zeit of ['05:45', '07:30', '09:20', '11:15', '12:30', '13:30', '15:15', '16:30', '18:00', '19:15', '20:30', '22:45']) {
      const T = frisch(); T.v = null; T.welt.stelle({ wetter: 'schoen', zeit }); stell(T, 'out', 77, 57);
      const p = figAn(T, m.figur);
      if (!p || !T.welt.figuren.N.G[p.karte]) continue;
      const n = nahDran(p.karte, Math.floor(p.x), Math.floor(p.y)); if (!n) continue;
      stell(T, p.karte, ...n); kamera(T);
      if (m.freund) (T.welt.stand.merk[m.figur] ||= {}).freund = m.freund;
      T.welt.takt(16);
      if (!K.gilt(m.wenn, T.welt.kontext())) continue;
      for (let i = 0; i < 70 && !(T.welt.blatt?.art === 'rede' && T.welt.blatt.text === m.ruft); i++) { if (T.welt.blatt) T.welt.zu(); laufe(T, 1); if (T.welt.anliegen) T.welt.antworten(); const q = figAn(T, m.figur); if (q?.karte === p.karte && Math.hypot(q.x - T.v.u.x, q.y - T.v.u.y) > 2.5) { T.v.u.x = q.x + 0.8; T.v.u.y = q.y + 0.4; } }
      if (T.welt.blatt?.text !== m.ruft) continue;
      waehle(T, /drücken/i);
      assert.ok(habe(T, M(m)) && T.welt.stand.merk[m.figur].foto === 1, m.kurz);
      assert.equal(T.welt.stand.zaehler.erwischt || 0, andereWachen(T), 'Posieren ist kein Erwischtwerden');
      assert.ok(!Object.keys(T.welt.stand.zaehler).some(z => z.startsWith('wache:entdecken-po-')), 'kein Zähler je Porträt im Spielstand');
      ok = true; break;
    }
    assert.ok(ok, `${m.kurz}: ${m.figur} lässt sich nie fotografieren`);
  }
});

test('Kamera leihen, Tipp ins Tagebuch, Auftrag des Tages, Tele, Ausstellung in der Lobby', () => {
  const T = frisch({ sats: 1000 }); T.welt.stelle({ zeit: '09:00' }); const p = (stell(T, 'out', 77, 57), figAn(T, E('tomas'))); stell(T, p.karte, Math.floor(p.x), Math.floor(p.y));
  T.welt.stand.einmal[E('su-objektivdeckel')] = T.welt.lage.tag; // sonst fragt er zuerst nach seinem Deckel
  T.welt.sprich(E('tomas')); waehle(T, /^Kamera leihen/);
  assert.ok(K.hat(T.welt.stand, KAMERA) && T.welt.stand.an.hand === KAMERA && T.e.sats === 800);
  T.welt.zu(); T.welt.sprich(E('tomas')); const t = waehle(T, 'Was lohnt sich gerade jetzt?');
  assert.ok(MOTIVE.some(m => m.tipp === t) && T.welt.stand.buch.some(b => b.text.startsWith('Tipp: ')), 'der Tipp steht im Tagebuch');
  T.welt.zu(); T.welt.sprich(E('tomas')); assert.match(waehle(T, 'Was suchst du heute?'), /450 Sats/);
  const A = auftrag(T.welt.kontext()), m = MOTIVE.find(x => x.kap === A.id);
  K.wirke({ sammle: { [FOTOS]: M(m) }, zaehle: E(`foto-${A.id}`) }, T.welt.kontext());
  T.welt.zu(); T.welt.sprich(E('tomas'));
  if (auftrag(T.welt.kontext())?.id === A.id) { waehle(T, /^Dein Auftrag heute/); assert.equal(T.e.sats, 1250); }
  for (const x of MOTIVE.slice(0, 32)) K.sammle(T.welt.stand, FOTOS, M(x), T.welt.kontext());
  T.welt.zu(); T.welt.sprich(E('tomas')); waehle(T, 'Aufhängen!');
  T.welt.zu(); T.welt.sprich(E('tomas')); waehle(T, 'Leihst du mir dein Tele?'); assert.ok(K.hat(T.welt.stand, TELE));
  const a = punktFeld(REG.punkte.get(E('ausstellung'))), s0 = T.e.sats; T.welt.zu(); stell(T, 'lobby-palace', a.x, a.y);
  T.welt.punkt(E('ausstellung')); waehle(T, 'Einen Abzug verkaufen'); assert.equal(T.e.sats, s0 + 220);
  T.welt.zu(); T.welt.punkt(E('ausstellung')); assert.equal(T.welt.blatt.wahl.length, 0, 'einmal am Tag');
});

test('Kapitel: voll gibt Belohnung und Titelseite; Hinweise kommen von Figuren und Orten, aber nur zu fehlenden Motiven', () => {
  for (const Kap of KAPITEL) {
    const T = frisch({ sats: 0 }); stell(T, 'out', 77, 57);
    const meine = MOTIVE.filter(m => m.kap === Kap.id), k = T.welt.kontext();
    for (const m of meine.slice(1)) K.sammle(T.welt.stand, FOTOS, M(m), k);
    assert.equal(tippFuer(k, [Kap.id], 'x').kurz, meine[0].kurz, 'der Tipp nennt genau das fehlende Motiv');
    T.vor(1.1); assert.ok(!habe(T, E(`k-${Kap.id}`)));
    const vorher = T.e.sats; K.sammle(T.welt.stand, FOTOS, M(meine[0]), k); T.vor(1.1);
    assert.ok(habe(T, E(`k-${Kap.id}`)) && T.e.sats >= vorher + (Kap.lohn.sats || 0) && (Kap.lohn.sats || 0) > 0, Kap.id);
    assert.equal(tippFuer(k, [Kap.id], 'x'), null);
  }
});

test('Wer daneben steht, reagiert auf den Blitz und merkt es sich; ein Porträt hat an einem späteren Tag Folgen', () => {
  const T = frisch({ sats: 0 }); T.welt.stelle({ zeit: '09:30' }); stell(T, 'lobby-palace', 28, 23); kamera(T);
  const f = figAn(T, E('ferrer')), k = punktFeld(REG.punkte.get(E('m-klingel'))); T.v.u.x = k.x + 0.5; T.v.u.y = k.y + 0.5; T.welt.takt(16);
  assert.ok(f && Math.hypot(f.x - k.x, f.y - k.y) < 12);
  T.welt.punkt(E('m-klingel'));
  const wer = Object.entries(T.welt.stand.merk).filter(([, m]) => m.foto);
  if (wer.length) assert.ok(T.welt.effekte.some(e => e.art === 'ruft' && e.bei === wer[0][0]), 'Sprechblase über der Figur im Bild');
  // Engländer daneben: freut sich, Ruf steigt
  const R = frisch(); R.welt.stelle({ zeit: '20:00' }); stell(R, 'out', 77, 57);
  const kx = R.welt.kontext({ nahe: () => ({ id: 'gaeste-englaender', tags: ['englaender'] }) });
  K.wirke(REG.punkte.get(E('m-klingel')).tun.wirkung, kx);
  assert.ok(R.welt.stand.ruf.englaender === 1 && R.welt.stand.merk['gaeste-englaender'].foto === 1);
  // Viktor will das Bild am nächsten Tag gelöscht haben
  const V = frisch({ sats: 0 }); V.welt.stelle({ zeit: '12:00' }); stell(V, 'out', 77, 57);
  K.sammle(V.welt.stand, FOTOS, E('m-p-viktor'), V.welt.kontext()); V.welt.stand.merk['familie-viktor'] = { fototag: V.welt.lage.tag };
  const nah = () => { for (let i = 0; i < 60 && !/Lösch das/.test(V.welt.blatt?.text || ''); i++) { if (V.welt.blatt) V.welt.zu(); const p = figAn(V, 'familie-viktor'); if (p) { if (p.karte !== V.karte) stell(V, p.karte, Math.floor(p.x), Math.floor(p.y)); V.v.u.x = p.x + 0.9; V.v.u.y = p.y + 0.3; } laufe(V, 1); if (V.welt.anliegen) V.welt.antworten(); } return V.welt.blatt; };
  naechsterTag(V); V.welt.stelle({ zeit: '12:00' });
  assert.match(nah()?.text || '', /Lösch das/); const s0 = V.e.sats; waehle(V, /400 Sats/);
  assert.ok(V.e.sats === s0 + 400 && V.welt.stand.ruf.familie === -2 && V.welt.stand.zaehler[E('erpresst')] === 1);
  assert.ok(F.figur(V.welt.figuren, 'familie-viktor'));
});
