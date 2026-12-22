// Ibiza-Welt, Paket „familie“: wo jede Figur wann ist (Wochentag, Wetter, Ereignis), ein Spruch je Ort und Phase, Reaktionen, Plausch,
// alle Gesprächsoptionen einmal gewählt, Zeichnen mit Haltung.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { lage, setWetter, stelle, PHASEN } from '../../js/ibiza/uhr.js';
import { KARTEN, testWelt, datei, fakeG } from './hilfe.mjs';

// Ereignisse anderer Pakete, solange sie noch Stubs sind (dieselben festen Kennungen; nach dem Zusammenführen gibt es sie wirklich)
const FREMD = ['weltlauf-feueralarm', 'weltlauf-stromausfall', 'weltlauf-reisebus', 'weltlauf-hochzeit', 'weltlauf-jga', 'gastro-spiel', 'gastro-tor', 'gaeste-wassergymnastik', 'strand-seminar'];
for (const d of ['liegen-broetchen', 'gastro-teller']) if (!K.REG.dinge.has(d)) K.REG.dinge.set(d, { id: d, name: d, paket: 'test' });
const FIG = [...K.REG.figuren.values()].filter(f => f.paket === 'familie'), HAUPT = FIG.filter(f => f.rede);
const T0 = Date.UTC(2027, 7, 3, 9, 0), W = F.baue(KARTEN, K.ORTE), arr = v => (Array.isArray(v) ? v : [v]);
// Lage zu einer Zeit, lange genug nach dem Aufbruch, dass alle angekommen sind; ereignis: läuft gerade
const um = (zeit, { tag = 'di', wetter = 'schoen', ereignis = null } = {}) => { stelle({ versatz: 0 }); setWetter(wetter); stelle({ zeit, tag }, T0); const L = lage(T0, T0); L.ereignisse = ereignis ? [ereignis] : []; L.sig += ereignis || ''; return L; };
const wo = (id, L) => { const f = F.figur(W, id); f.c = null; f.lokal = null; const p = F.stand(W, f, L, { n: 9 }); return p ? p.e.ort : null; };

test('Neun Hauptfiguren und zwei Statisten: echte Gesichter nur für Rüthers, Maita und Moshe; Jörg und Stefan sind gezeichnet', () => {
  assert.deepEqual(HAUPT.map(f => f.id).sort(), ['christian', 'hildegard', 'joerg', 'maita', 'micha', 'moshe', 'ramona', 'stefan', 'viktor'].map(x => `familie-${x}`));
  assert.deepEqual(HAUPT.filter(f => !f.gesicht).map(f => f.id).sort(), ['familie-joerg', 'familie-stefan']);
  assert.deepEqual(FIG.filter(f => !f.rede).map(f => f.id), ['familie-jana', 'familie-finn'], 'Jana und Finn sind nur Statisten');
  for (const f of FIG) for (const b of Object.values(f.bilder || {})) assert.ok(datei(`art/${b}.png`), `art/${b}.png`);
});

// [Zeit, Ort bei schönem Wetter, bei Regen, bei Flut, nach der Flut] an einem Dienstag ohne Ereignis. '=' = wie bei schönem Wetter, null = nicht da
const SOLL = {
  'familie-hildegard': [['05:45', 'la-sal-terrasse', '=', 'lobby-palace.rueckwand', '='], ['08:00', 'la-sal', '=', '=', '='], ['12:00', 'pool-palace', 'lobby-palace.salinas', 'lobby-palace.sitzgruppe', 'pool-palace'], ['14:00', 'portofino.pergola', 'lobby-palace.piacere', 'lobby-palace.piacere', 'lobby-palace.piacere'],
    ['16:00', 'pool-palace', 'lobby-palace.lounge', 'lobby-palace.lounge', 'lobby-palace.lounge'], ['17:45', 'garten-palace', 'shop.mode', 'shop.mode', 'shop.mode'], ['19:30', 'la-sal', '=', '=', '='], ['21:00', 'the-stage', 'lobby-palace.salinas', 'lobby-palace.salinas', 'lobby-palace.salinas'], ['23:30', null, null, null, null]],
  'familie-christian': [['06:00', null, null, null, null], ['09:00', 'la-sal', '=', '=', '='], ['11:30', 'bossa', 'lobby-palace.bar', 'vorfahrt-palace', 'lobby-palace.eingang'], ['14:00', 'xtra-time.bar', '=', '=', '='], ['16:00', 'xtra-time.lounge', '=', '=', '='], ['17:50', 'minigolf', 'xtra-time.billard', 'xtra-time.billard', 'xtra-time.billard'],
    ['19:15', 'xtra-time.tische', '=', '=', '='], ['21:00', 'xtra-time.bank', '=', '=', '='], ['23:30', 'xtra-time.bar', '=', '=', '=']],
  'familie-micha': [['06:00', null, null, null, null], ['08:05', 'la-sal', '=', '=', '='], ['11:05', 'pool-palace', 'kongress.foyer', 'lobby-palace.rezeption', 'lobby-palace.eingang'], ['12:45', 'minigolf', 'kongress.foyer', 'lobby-palace.rezeption', 'lobby-palace.eingang'], ['13:50', 'xtra-time.bar', '=', '=', '='], ['16:00', 'strand-palace', 'kids.junior-club', 'kids.junior-club', 'kids.junior-club'],
    ['18:00', 'shop.regale', '=', '=', '='], ['19:15', 'la-sal', '=', '=', '='], ['21:00', 'xtra-time.bank', '=', '=', '='], ['22:30', 'lobby-palace.sitzgruppe', '=', '=', '=']],
  'familie-ramona': [['08:00', null, null, null, null], ['09:45', 'la-sal', '=', '=', '='], ['11:00', 'shop.mode', '=', '=', '='], ['12:05', 'shop-wi.mode', 'lobby-palace.rueckwand', 'lobby-palace.rueckwand', 'shop.regale'], ['12:50', 'nassau.boutique', 'lobby-palace.rueckwand', 'lobby-palace.rueckwand', 'shop.regale'], ['13:50', 'sa-prunera', 'lobby-palace.piacere', 'lobby-palace.piacere', 'lobby-palace.piacere'],
    ['14:50', 'shop-wi.regale', 'shop.regale', 'shop.regale', 'shop.regale'], ['16:00', 'pool-white-island', 'lobby-palace.salinas', 'lobby-palace.salinas', 'lobby-palace.salinas'], ['18:15', 'shop.kasse', '=', '=', '='], ['19:30', 'la-sal', '=', '=', '='], ['21:00', 'xtra-time.bank', '=', '=', '='], ['22:15', 'lobby-palace.salinas', '=', '=', '=']],
  'familie-viktor': [['07:00', null, null, null, null], ['09:00', 'la-sal', '=', '=', '='], ['10:20', 'garten-palace', 'personal.waescherei', 'dach-lobby', 'dach-lobby.lichthof'], ['11:30', 'kongress.tagomago', '=', 'dach-lobby', '='], ['14:30', 'xtra-time.nischen', '=', 'dach-lobby.klimageraete', '='], ['16:15', 'kongress.foyer', '=', 'dach-lobby.klimageraete', '='],
    ['18:00', 'spa.empfang', '=', 'dach-lobby', '='], ['19:30', 'dona-palazzo.bar', '=', 'dach-lobby', '='], ['21:00', 'the-stage', 'lobby-palace.lounge', 'dach-lobby.lichthof', 'lobby-palace.lounge'], ['22:20', 'lobby-palace.sitzgruppe', '=', 'dach-lobby.lichthof', '=']],
  'familie-maita': [['06:00', null, null, null, null], ['07:00', 'pool-palace', null, null, null], ['08:00', 'la-sal.tische-fenster', '=', '=', '='], ['09:30', 'spa.empfang', '=', '=', '='], ['11:30', 'pool-palace', 'lobby-palace.salinas', 'lobby-palace.rezeption', 'pool-palace'], ['13:30', 'bossa', 'lobby-palace.bar', 'lobby-palace.bar', 'lobby-palace.bar'],
    ['15:15', 'portofino.halle', '=', '=', '='], ['16:30', 'pool-palace', 'spa.empfang', 'spa.empfang', 'spa.empfang'], ['18:00', 'shop.mode', '=', '=', '='], ['19:40', 'dona-palazzo.il-palazzo-saal', '=', '=', '='], ['21:10', 'the-stage', 'lobby-palace.salinas', 'lobby-palace.salinas', 'lobby-palace.salinas'], ['22:20', 'lobby-palace.bar', '=', '=', '='], ['23:00', null, null, null, null]],
  'familie-stefan': [['05:40', null, null, null, null], ['06:45', 'gym.cardio', '=', '=', '='], ['07:50', 'la-sal.getraenke', '=', '=', '='], ['08:50', 'la-sal', '=', '=', '='], ['10:00', 'gym.freihanteln', '=', '=', '='], ['11:30', 'pool-palace', 'gym.kraft', 'lobby-palace.eingang', 'pool-palace'], ['12:50', 'gym.kraft', '=', '=', '='], ['14:05', 'portofino', 'sa-prunera', 'sa-prunera', 'sa-prunera'],
    ['14:55', 'lobby-palace.piacere', '=', '=', '='], ['16:30', 'strand-palace', 'gym.freihanteln', 'gym.freihanteln', 'gym.freihanteln'], ['18:15', 'gym.kraft', '=', '=', '='], ['19:30', 'la-sal', '=', '=', '='], ['21:15', 'savina.savina', '=', '=', '='], ['22:30', null, null, null, null]],
  'familie-moshe': [['07:00', null, null, null, null], ['09:00', 'lobby-palace.eingang', '=', '=', '='], ['10:15', 'lobby-palace.sitzgruppe', '=', '=', '='], ['11:30', 'platz-lobby-west', 'kongress.foyer', 'lobby-palace.sitzgruppe', 'lobby-palace.eingang'], ['14:00', 'lobby-palace.piacere', '=', '=', '='], ['15:30', 'lobby-palace.eingang', '=', '=', '='],
    ['17:20', 'strand-palace', 'lobby-palace.lounge', 'lobby-palace.lounge', 'lobby-palace.lounge'], ['18:50', 'lobby-palace.rezeption', '=', '=', '='], ['20:00', 'lobby-palace.eingang', '=', '=', '='], ['21:45', 'savina.savina', '=', '=', '='], ['23:00', null, null, null, null]],
};
test('Jede Figur zu jeder Phase am gewollten Ort: bei schönem Wetter, Regen, Flut und nach der Flut', () => {
  for (const [id, zeilen] of Object.entries(SOLL)) for (const [zeit, ...orte] of zeilen) ['schoen', 'regen', 'flut', 'nachflut'].forEach((wetter, i) => {
    assert.equal(wo(id, um(zeit, { wetter })), orte[i] === '=' ? orte[0] : orte[i], `${id} ${zeit} ${wetter}`);
  });
  for (const id of ['familie-hildegard', 'familie-christian', 'familie-micha', 'familie-ramona', 'familie-viktor']) assert.equal(new Set(PHASEN.map(P => wo(id, um(P.von.replace(':00', ':55').replace('05:30', '06:30').replace(':30', ':59'))) || 'weg')).size >= 5, true, `${id}: ein abwechslungsreicher Tag`);
});

test('Eigenes Programm je Wochentag: für jede Figur mindestens zwei Tage, an denen etwas anderes ansteht', () => {
  const p = [['familie-christian', '11:30', 'fr', 'nassau.bar'], ['familie-christian', '17:50', 'mo', 'xtra-time.billard'], ['familie-micha', '11:05', 'do', 'dach-lobby.glasdach'], ['familie-micha', '11:05', 'sa', 'kids.junior-club'], ['familie-ramona', '11:00', 'mo', 'lobby-palace.rezeption'], ['familie-ramona', '11:00', 'do', 'spa.empfang'],
    ['familie-ramona', '12:05', 'sa', 'strand-mitte'], ['familie-viktor', '11:30', 'mi', 'minigolf'], ['familie-maita', '10:20', 'mo', 'kreisel'], ['familie-maita', '13:30', 'mo', null], ['familie-maita', '11:30', 'mi', 'tennis-nord'], ['familie-maita', '15:15', 'fr', 'nassau.terrasse'], ['familie-maita', '19:40', 'fr', 'nassau.restaurant'],
    ['familie-stefan', '11:50', 'mi', 'beachouse.yoga'], ['familie-stefan', '11:50', 'sa', 'volleyball'], ['familie-stefan', '21:15', 'do', 'the-stage'], ['familie-moshe', '11:30', 'mo', 'lobby-palace.rezeption'], ['familie-moshe', '11:30', 'sa', 'garten-palace']];
  for (const [id, zeit, tag, ort] of p) assert.equal(wo(id, um(zeit, { tag })), ort, `${id} ${tag} ${zeit}`);
  for (const id of ['hildegard', 'christian', 'micha', 'ramona', 'viktor'].map(x => `familie-${x}`)) assert.equal(wo(id, um('18:00', { tag: 'so', ereignis: 'familie-familienrat' })), 'lobby-palace.sitzgruppe', `${id} beim Familienrat`);
  assert.ok(um('17:30', { tag: 'so' }) && lage(T0, T0).ereignisse.includes('familie-familienrat'), 'der Familienrat steht sonntags um fünf wirklich im Programm');
});

test('Ereignisse der anderen Pakete werfen die Tage um', () => {
  const p = [['familie-hildegard', '12:00', 'weltlauf-feueralarm', 'lobby-palace.eingang'], ['familie-hildegard', '12:00', 'gaeste-wassergymnastik', 'pool-palace'], ['familie-hildegard', '18:00', 'weltlauf-hochzeit', 'strand-palace'], ['familie-christian', '21:00', 'gastro-spiel', 'xtra-time.bank'], ['familie-christian', '14:00', 'weltlauf-jga', 'bossa'],
    ['familie-christian', '15:00', 'weltlauf-stromausfall', 'lobby-palace.eingang'], ['familie-micha', '14:00', 'weltlauf-stromausfall', 'lobby-palace.sitzgruppe'], ['familie-micha', '11:00', 'strand-seminar', 'kongress.foyer'], ['familie-micha', '16:00', 'strand-seminar', 'strand-palace'], ['familie-micha', '12:00', 'weltlauf-feueralarm', 'lobby-palace.eingang'], ['familie-ramona', '14:00', 'weltlauf-reisebus', 'shop.kasse'],
    ['familie-ramona', '16:00', 'weltlauf-hochzeit', 'strand-palace'], ['familie-ramona', '19:00', 'weltlauf-stromausfall', 'shop.kasse'], ['familie-viktor', '14:00', 'weltlauf-feueralarm', 'parkplatz-nord'], ['familie-viktor', '18:00', 'strand-seminar', 'kongress.es-vedra'], ['familie-maita', '12:00', 'weltlauf-feueralarm', 'vorfahrt-palace'], ['familie-joerg', '16:00', 'weltlauf-hochzeit', 'strand-palace'],
    ['familie-stefan', '10:30', 'weltlauf-reisebus', 'vorfahrt-palace'], ['familie-stefan', '14:00', 'weltlauf-stromausfall', 'gym.cardio'], ['familie-stefan', '12:00', 'gaeste-wassergymnastik', 'pool-palace'], ['familie-moshe', '18:00', 'strand-seminar', 'kongress.es-vedra'], ['familie-moshe', '10:30', 'weltlauf-reisebus', 'vorfahrt-palace'], ['familie-moshe', '14:00', 'weltlauf-stromausfall', 'lobby-palace.sitzgruppe']];
  for (const [id, zeit, ereignis, ort] of p) assert.equal(wo(id, um(zeit, { ereignis })), ort, `${id} bei ${ereignis}`);
  const L = um('12:00', { ereignis: 'gaeste-wassergymnastik' }), H = F.figur(W, 'familie-hildegard'); H.c = null;
  assert.equal(F.stand(W, H, L).haltung, 'schwimmt', 'Hildegard ist wirklich im Becken');
});

test('Krämers treten zu zweit auf: Jörg steht den ganzen Tag neben Maita, außer er hat etwas zu fragen; morgens liegen vier Handtücher', () => {
  let zusammen = 0;
  for (const tag of K.WT) for (const zeit of ['07:05', '08:10', '11:00', '13:40', '15:10', '16:40', '19:50', '21:10', '22:20']) {
    const L = um(zeit, { tag }), M = F.figur(W, 'familie-maita'), J = F.figur(W, 'familie-joerg'); M.c = J.c = null;
    const m = F.stand(W, M, L, { n: 9 }), j = F.stand(W, J, L, { n: 9 });
    assert.equal(!m, !j, `${tag} ${zeit}: beide oder keiner`);
    if (m) { assert.equal(m.e.ort, j.e.ort); assert.ok(Math.hypot(m.x - j.x, m.y - j.y) < 3.2 || m.e.ort === 'tennis-nord', `${tag} ${zeit}: ${Math.hypot(m.x - j.x, m.y - j.y).toFixed(1)} Felder auseinander`); zusammen++; }
  }
  assert.ok(zusammen > 50);
  assert.deepEqual([wo('familie-joerg', um('09:30')), wo('familie-joerg', um('18:00'))], ['lobby-palace.rezeption', 'shop.regale'], 'allein: Upgrade und Preisvergleich');
  const tuch = L => F.ablagen(W, L, 'out').filter(a => a.name === 'Krämers Handtuch');
  assert.equal(tuch(um('07:30')).length, 4, 'vier Liegen reserviert'); assert.equal(tuch(um('07:30', { wetter: 'regen' })).length, 0);
  assert.ok(tuch(um('07:30')).every(a => K.stellen('pool-palace', 'liege').some(p => p[0] === a.x && p[1] === a.y)));
});

test('Zu jedem Ort und jeder Phase ein eigener Spruch: jeder Planeintrag hat zwei eigene Zeilen, kein Spruch kommt zweimal vor', () => {
  const alle = new Map();
  for (const f of HAUPT) {
    const tuts = new Set(f.tag.filter(e => !e.weg).map(e => e.tut));
    for (const tut of tuts) {
      const E = f.rede.find(e => e.wenn && Object.keys(e.wenn).length === 1 && e.wenn.tut === tut);
      assert.ok(E && arr(E.sagt).length >= 2, `${f.id}: „${tut}“`);
      for (const s of arr(E.sagt)) if (typeof s === 'string') { assert.ok(!alle.has(s), `doppelt: ${s}`); alle.set(s, f.id); assert.ok(s.length <= 230, `zu lang: ${s}`); }
    }
  }
  assert.ok(alle.size > 250, `${alle.size} Sprüche`);
});

test('Jede Hauptfigur reagiert von sich aus auf Kleidung oder Zustand, Begleiter oder Tasche, und plauscht; Blasen passen in 60 Zeichen', () => {
  for (const f of HAUPT) {
    assert.ok(f.nah.length >= 6, `${f.id}: ${f.nah.length} Reaktionen`); assert.ok(f.plausch.length >= 3);
    assert.ok(f.nah.some(N => N.wenn?.team), `${f.id} sieht, wer mitreist`); assert.ok(f.nah.some(N => N.wenn?.zustand) && f.nah.some(N => N.wenn?.traegt || N.wenn?.hat || N.wenn?.band));
    for (const N of f.nah) for (const s of arr(N.sagt)) assert.ok(s.length <= 60, `${f.id} nah zu lang (${s.length}): ${s}`);
    for (const z of f.plausch) for (const s of z.zeilen || z) assert.ok(s.length <= 60, `${f.id} plausch zu lang (${s.length}): ${s}`);
  }
});

test('Jede nah-Reaktion kommt in der Laufzeit an die Reihe', () => {
  for (const f of HAUPT) f.nah.forEach((N, i) => {
    stelle({ versatz: 0 });
    const T = testWelt({ team: [arr(N.wenn?.team || 'micha')[0]] }), ort = f.id === 'familie-hildegard' ? 'garten-palace' : null;
    T.view('out', 5, 100);
    // die Figur mit nur dieser einen Reaktion: Bedingung über eine Funktion ersetzt, der Rest (Nähe, Blase, Wirkung) läuft echt
    const W2 = T.welt.figuren, fig = F.figur(W2, f.id), def = fig.def;
    T.welt.stelle({ zeit: '12:30', tag: 'di' });
    const p = F.stand(W2, fig, T.welt.lage, { n: 9 }); assert.ok(p, f.id);
    fig.def = { ...def, nah: [{ ...N, wenn: undefined }] };
    const v = T.view(p.karte, p.x + 1.5, p.y); F.halte(W2, fig, T.welt.lage);
    for (let j = 0; j < 8; j++) { T.e.t += 100; T.welt.takt(100); }
    assert.ok(T.welt.blasen.some(b => b.fig === fig), `${f.id} nah ${i} (${arr(N.sagt)[0]})`); assert.ok(v.ebene && ort !== 0);
    fig.def = def;
  });
});

test('Jede Option jedes Gesprächs lässt sich wählen (Würfel gut und schlecht), gibt einen Text oder tut etwas, nie „undefined“', () => {
  let n = 0;
  const quellen = [...HAUPT, ...[...K.REG.punkte.values()].filter(p => p.paket === 'familie' && p.rede)];
  for (const q of quellen) for (const e of q.rede) for (const [i, o] of (e.wahl || []).entries()) for (const r of o.chance != null ? [0, 0.999] : [0]) {
    stelle({ versatz: 0 }); setWetter('schoen'); stelle({ zeit: '12:00' }, T0);
    const s = K.cleanStand({ tasche: Object.fromEntries([...K.REG.dinge.keys()].map(d => [d, 1])), flags: { 'familie-anlage': 1, 'familie-wlan-ort': 'am Pool' } }), meld = [], sats = { n: 50_000 };
    const k = K.kontext(s, lage(T0, T0), { meld, rng: () => r, env: { sats: { get: () => sats.n, add: x => { sats.n += x; }, take: x => { sats.n -= x; } } } });
    s.pakete.familie.kr.t = /Bleibt es bei|sage ab/.test(typeof o.text === 'string' ? o.text : '') ? { art: 'essen', tag: k.l.tag + 1, st: 'ok', mv: 0 } : null;
    const x = K.waehle({ quelle: q, e: { ...e, wahl: [{ ...o, wenn: undefined }] } }, 0, k), t = [x.sagt, x.weiter?.sagt].filter(Boolean).join(' ');
    const titel = `${q.id} / ${e.id || (JSON.stringify(e.wenn) || '-').slice(0, 50)} / ${typeof o.text === 'function' ? o.text(k) : o.text}`;
    assert.ok(x.ok, titel); assert.ok(!/undefined|NaN|\[object|\{w/.test(t + titel + meld.map(m => m.text).join()), `${titel}: ${t}`);
    assert.ok(t || x.tun || /Bis später|Schon gut|Ja, Hildegard|Tür wieder zu/.test(titel), `${titel}: nichts passiert`);
    n++; assert.ok(i >= 0);
  }
  assert.ok(n > 250, `${n} Wahlmöglichkeiten`);
});

test('Gezeichnete Figuren sitzen, liegen und halten etwas (bilder je Haltung), alte Figuren mit nur einem Bild bleiben, wie sie waren', () => {
  const male = (id, L, p = null) => { const g = fakeG(), src = []; g.drawImage = im => src.push(im); const f = F.figur(W, id); f.c = null; F.male(g, f, p || F.stand(W, f, L, { n: 9 }), 100, 100, 0, { img: s => s, faceFrame() {} }); return src.map(s => s.replace('art/ibiza-welt/familie/', '')); };
  assert.deepEqual(male('familie-joerg', um('11:30')), ['joerg-liegt.png']); assert.deepEqual(male('familie-joerg', um('13:40')), ['joerg-bar.png']); assert.deepEqual(male('familie-joerg', um('19:50')), ['joerg-karte.png']);
  assert.deepEqual(male('familie-joerg', um('09:30')), ['joerg.png'], 'ohne passendes Bild gilt bild'); assert.deepEqual(male('familie-stefan', um('10:15')), ['stefan-hantel.png']); assert.deepEqual(male('familie-stefan', um('07:50')), ['stefan.png']);
  assert.deepEqual(male('familie-stefan', um('10:15'), { ...F.stand(W, F.figur(W, 'familie-stefan'), um('10:15'), { n: 9 }), geht: true, haltung: 'geht' }), ['stefan.png'], 'unterwegs trägt er die Hantel nicht');
  const alt = { def: { bild: 'q-finn' }, seed: 1 }, g = fakeG(), src = []; g.drawImage = im => src.push(im);
  F.male(g, alt, { haltung: 'liegt', e: null }, 0, 0, 0, { img: s => s, faceFrame() {} }); assert.deepEqual(src, ['art/q-finn.png']);
  const geladen = [], T = testWelt(), v0 = T.view('out', 60, 60); v0.loadImg = s => geladen.push(s); T.welt.betritt(v0.st, v0);
  assert.ok(geladen.includes('art/ibiza-welt/familie/joerg-liegt.png') && geladen.includes('art/ibiza-welt/familie/stefan-hantel.png'), 'die weiteren Bilder werden vorab geladen');
});

test('Feste Kennungen: jede Kennung eines fremden Pakets, die familie nennt, steht in der Liste der Arbeitsanweisung', async () => {
  const { readFileSync } = await import('node:fs'), doc = readFileSync(new URL('../../docs/ibiza-welt.md', import.meta.url), 'utf8').split('## Feste Kennungen')[1].split('## Wem welche Datei')[0];
  const text = ['ruethers', 'kraemers', 'stefan', 'moshe', 'index'].map(f => readFileSync(new URL(`../../js/ibiza/familie/${f}.js`, import.meta.url), 'utf8')).join('\n');
  const fremd = new Set([...text.matchAll(/'((?:gastro|gaeste|zimmer|liegen|strand|weltlauf|entdecken)-[a-z-]+)'/g)].map(m => m[1]));
  for (const id of [...fremd].filter(x => !K.ORTE[x])) assert.ok(doc.includes(`\`${id}\``), `${id} ist keine feste Kennung`);
  for (const id of FREMD) assert.ok(fremd.has(id), `${id} wird benutzt`);
});
