// Paket belegschaft, leute.js, vorn.js, hinten.js, tag.js: 24 Leute mit Namen, Anliegen und Gedächtnis; Tafeln, leere Stellen, Kantine, Betriebsfest
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';
import { readFileSync, readdirSync } from 'node:fs';
import { REG } from '../../js/ibiza/kern.js';
import { park } from '../../js/park/simwelt.js';
import { menschen, figuren, minute, hier } from '../../js/park/belegschaft/tag.js';
import { NAMEN, id, seit, wahl } from '../../js/park/belegschaft/leute.js';
import { luecke } from '../../js/park/belegschaft/stellen.js';
import { clean, fehlt, mein, zettel } from '../../js/park/belegschaft/stand.js';

function welt(zeit = '12:00', { chef = true } = {}) {
  const T = testWelt(); T.view(); T.welt.stelle({ zeit }); T.vor(0); T.welt.stand.tasche.generalschluessel = chef ? 1 : 0;
  T.k = () => T.welt.kontext(); return T;
}
const wer = n => `belegschaft-${n}`, da = T => T.welt.figuren.figs.map(f => ({ f, p: F.stand(T.welt.figuren, f, T.welt.lage, { n: 0 }) })).filter(o => o.p && !o.f.def.pool);
const texte = (t, k) => (typeof t === 'function' ? t(k) : t);
const SCHLECHT = /undefined|NaN|null|\[object|\.\.(?!\.)|  /;
const eintrag = (n, k) => REG.figuren.get(wer(n)).rede.find((e, i) => !e.nur && !(e.einmal && k.s.einmal[`r:${wer(n)}:${e.id ?? i}`]) && (typeof e.wenn === 'function' ? e.wenn(k) : !e.wenn));
const tu = (w, k) => { for (const x of [w].flat(9).filter(Boolean)) if (typeof x === 'function') x(k); };
const sag = (T, n, r) => { const k = { ...T.k(), f: REG.figuren.get(wer(n)) }, e = eintrag(n, k), o = e.wahl.find(q => r.test(texte(q.text, k)) && (!q.wenn || typeof q.wenn !== 'function' || q.wenn(k))); assert.ok(o, `${n}: ${r} fehlt bei „${texte(e.sagt, k)}“`); tu(e.wirkung, k); tu(o.wirkung, k); return texte(o.sagt, k) || ''; };
const tagWeiter = (T, zeit = '12:00', n = 1) => { for (let i = 0; i < n; i++) { T.e.t += 1410 * 5000; T.welt.takt(16); } T.welt.stelle({ zeit }); T.vor(0); };

test('Mindestens zwanzig Leute mit Namen: jeder hat Beruf, Leben, Eintrag in der Sammlung, und jeder fast ein Anliegen mit Folgen', () => {
  assert.ok(menschen.length >= 20); assert.equal(new Set(menschen.map(m => m.name)).size, menschen.length);
  assert.equal(REG.sammlungen.get(NAMEN).eintraege.length, menschen.length); assert.equal(figuren.length, menschen.length);
  const mit = menschen.filter(m => m.anliegen); assert.ok(mit.length >= 20, `${mit.length} mit Anliegen`);
  for (const m of mit) {
    const e = m.rede.find(q => q.id === 'anliegen'), folgen = m.rede.filter(q => /-\d+$/.test(q.id || '')); assert.ok(e.wahl.length >= 3, m.name); assert.ok(folgen.length || m.id === wer('klaas'), `${m.name}: keine Folge`);
  }
});
test('Den ganzen Tag über: keiner steht auf einem anderen, und jeder ist irgendwann da', () => {
  const T = welt('05:40'), gesehen = new Set(), N = new Set(menschen.map(m => m.id));
  for (const z of ['05:40', '06:20', '07:20', '08:40', '09:10', '10:20', '12:10', '13:40', '15:20', '17:10', '18:40', '19:30', '22:30', '02:00']) {
    T.welt.stelle({ zeit: z }); T.vor(0); const l = da(T);
    for (const a of l) if (N.has(a.f.def.id)) { gesehen.add(a.f.def.id); for (const b of l) if (a !== b && a.p.karte === b.p.karte) assert.ok(Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > 0.45, `${z}: ${a.f.def.id} auf ${b.f.def.id}`); }
  }
  assert.equal(gesehen.size, menschen.length, `fehlen: ${menschen.filter(m => !gesehen.has(m.id)).map(m => m.id)}`);
});
test('Jeder Satz und jede Antwort ergibt Text, zu jeder Uhrzeit und nach jeder Entscheidung', () => {
  const T = welt('12:00'), gut = (m, t, k) => { const s = texte(t, k); assert.ok(typeof s === 'string' && !SCHLECHT.test(s), `${m.id}: „${s}“`); };
  const gilt = (w, k) => (typeof w === 'function' ? !!w(k) : !w);
  for (const zeit of ['07:30', '09:00', '12:00', '18:40', '22:30']) {
    T.welt.stelle({ zeit }); T.vor(0);
    for (const m of menschen) for (const w of [null, ...(m.rede.find(e => e.id === 'anliegen')?.wahl.map(o => ({ o, i: 0 })) || [])]) {
      const S0 = T.welt.stand, k = { ...T.k(), s: { ...S0, merk: { ...S0.merk, [m.id]: { n: 3 } }, ruf: { ...S0.ruf }, tasche: { ...S0.tasche }, flags: {}, einmal: {}, pakete: { ...S0.pakete, belegschaft: clean() } }, f: REG.figuren.get(m.id), meld: [] };
      if (w) { tu(w.o.wirkung, k); if (k.s.merk[m.id].seit != null) k.s.merk[m.id].seit -= 7; }
      for (const e of m.rede) if (e.nur || gilt(e.wenn, k)) { gut(m, e.sagt, k); for (const o of e.wahl) if (gilt(o.wenn, k)) { gut(m, o.text, k); const kk = { ...k, s: { ...k.s, merk: structuredClone(k.s.merk), ruf: { ...k.s.ruf }, tasche: { ...k.s.tasche }, einmal: {} } }; tu(o.wirkung, kk); if (o.sagt != null) gut(m, o.sagt, kk); } }
    }
  }
});
test('Ein Anliegen: die Entscheidung bleibt, hebt den Ruf beim Personal und hat am nächsten Tag Folgen; ohne Schlüssel fragt keiner', () => {
  const G = welt('12:00', { chef: false }); assert.notEqual(eintrag('samuel', G.k()).id, 'anliegen');
  const T = welt('12:00'), vor = T.welt.stand.ruf.personal || 0; assert.equal(eintrag('samuel', T.k()).id, 'anliegen');
  assert.match(sag(T, 'samuel', /Wand für alle/), /Rahmen/); assert.equal(wahl(T.k(), 'samuel'), 'wand'); assert.equal(T.welt.stand.ruf.personal, vor + 6);
  assert.equal(REG.punkte.get(id('zeichnung')).wenn(T.k()), false); assert.notEqual(eintrag('samuel', T.k()).id, 'anliegen');
  tagWeiter(T); assert.equal(seit(T.k(), 'samuel'), 1); assert.equal(eintrag('samuel', T.k()).id, 'wand-0'); assert.equal(REG.punkte.get(id('zeichnung')).wenn(T.k()), true);
});
test('Der Ring: Gisela findet ihn, Fiete zeigt den Weg, Jonte bekommt ihn, abends in der Gasse sagt Paula Ja', () => {
  const T = welt('12:00'); sag(T, 'gisela', /Besitzer/); T.welt.stand.tasche[id('ring')] = 1;
  assert.match(texte(eintrag('fiete', T.k()).sagt, T.k()), /Jonte/); assert.match(sag(T, 'jonte', /ganz leise/), /halb sieben/); assert.ok(!T.welt.stand.tasche[id('ring')]);
  T.welt.stelle({ zeit: '18:40' }); T.vor(0); const [a, b] = ['jonte', 'paula'].map(n => da(T).find(o => o.f.def.id === wer(n)).p); assert.equal(a.karte, 'park'); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 2, 'sie stehen beieinander');
  assert.match(sag(T, 'jonte', /^Jetzt/), /Ja/); assert.match(texte(eintrag('paula', T.k()).sagt, T.k()), /sitzt/);
});
test('Entscheidungen erreichen die Simulation: Nachtschicht der Technik, neue Leute aus der Personalabteilung', () => {
  const T = welt('12:00'), k = T.k(), plan = s => park(k).lies('betrieb').stationen[s].plan; const vor = [...plan('tech-bahnen')];
  sag(T, 'yusuf', /Nachts kommt/); assert.deepEqual(plan('tech-bahnen'), [vor[0], vor[1], vor[2], 1]);
  const m = REG.figuren.get(wer('marlies')), summe = () => Object.values(park(k).lies('betrieb').stationen).reduce((a, s) => a + s.plan.reduce((x, y) => x + y, 0), 0), n = summe();
  const neu = m.rede.find(e => e.id === 'neu').wahl[0]; neu.wirkung(k); assert.equal(summe(), n + 1); assert.match(neu.sagt(k), /Birte fängt morgen an/);
});
test('Schwarzes Brett: Zettel nur für die Eigentümer, der Wegweiser führt hin', () => {
  const p = REG.punkte.get(id('tafel-kantine')), brett = p.rede.find(e => e.id === 'brett'); const G = welt('12:00', { chef: false }); assert.match(brett.sagt(G.k()), /leeres Feld/);
  const T = welt('12:00'), k = T.k(); assert.match(brett.sagt(k), /hängen 2\d Zettel/); const o = brett.wahl[0]; assert.ok(o.wenn(k)); const s = o.sagt(k); assert.ok(!SCHLECHT.test(s), s); o.wirkung(k); assert.ok(ORTE[k.s.flags['ziel-ort']], k.s.flags['ziel-ort']);
  for (const e of p.rede.filter(q => q.sagt)) assert.ok(!SCHLECHT.test(texte(e.sagt, k)), e.id);
});
test('Unterbesetzt: das Schild steht an der leeren Stelle, ein Springer oder die eigene halbe Stunde hilft, und auf Dauer leidet der Ruf', () => {
  const T = welt('12:30'), k = T.k(), P = park(k), s = 'kesselhaus', p = REG.punkte.get(id(`fehlt-${s}`)); assert.ok(p.at[0] === luecke(s).x);
  assert.ok(P.befehl('betrieb', { art: 'schicht', station: s, schicht: 'haupt', zahl: 0 }).ok); P.befehl('betrieb', { art: 'schicht', station: s, schicht: 'frueh', zahl: 0 }); T.vor(10);
  const kk = T.k(); assert.ok(fehlt(kk, s) > 0, 'jetzt fehlt jemand'); assert.equal(p.wenn(kk), true); assert.match(p.rede[0].sagt(kk), /fehl/);
  minute({ ...kk, orte: new Set(['park-kesselhaus', 'park-kesselhaus.gastraum']) }); assert.ok(hier.knapp > 0, 'wer dort bestellt, wartet länger'); minute({ ...kk, orte: new Set(['park']) }); assert.equal(hier.knapp, 0);
  const vor = fehlt(kk, s); p.rede[0].wahl[1].wirkung(kk); assert.match(p.rede[0].wahl[1].sagt(kk), /unterwegs|verteilt/); T.vor(8); assert.ok(fehlt(T.k(), s) <= vor);
  const r = T.welt.stand.ruf.personal || 0; mein(T.k()).tag = T.welt.lage.tag; mein(T.k()).knapp = {}; for (let i = 0; i < 60; i++) minute(T.k()); assert.ok((T.welt.stand.ruf.personal || 0) >= r - 2 && Object.keys(mein(T.k()).knapp).length > 0);
});
test('Die Kantine (eine Ausgabe, geführt vom Betriebshof): Tagesgericht je Wochentag, Currywurst nur freitags nach der Entscheidung, Suppe nur nachts nach der Entscheidung', () => {
  const T = welt('12:30'), K = REG.karten.get('betriebshof-kantine'), gibt = () => K.posten.filter(p => !p.wenn || p.wenn(T.k())).map(p => p.id.slice(12)), heute = () => K.posten.find(p => p.id === 'betriebshof-gericht').sagt(T.k()); assert.equal([...REG.karten.values()].filter(q => q.ort === 'park-kantine.ausgabe').length, 1); const mittags = gibt(); assert.ok(mittags.includes('gericht') && !mittags.includes('suppe') && !/wurst/.test(heute()));
  sag(T, 'broemme', /Freitag ist Currywurst/); for (let i = 0; i < 7; i++) { const f = T.welt.lage.wt === 4; assert.equal(/Currywurst/.test(heute()), f); tagWeiter(T, '12:30'); }
  T.welt.stelle({ zeit: '23:30' }); T.vor(0); assert.deepEqual(gibt(), ['kaffee']); assert.equal(REG.punkte.get('betriebshof-ausgabe').wenn(T.k()), false); T.welt.stand.merk[wer('oksana')] = { wahl: 'suppe', seit: T.welt.lage.tag - 1 }; T.vor(1); assert.deepEqual(gibt(), ['suppe', 'kaffee']); assert.equal(REG.punkte.get('betriebshof-ausgabe').wenn(T.k()), true); { const { figuren: W, lage } = T.welt; assert.equal(F.stand(W, W.figs.find(f => f.id === 'betriebshof-nachttopf'), lage)?.karte, 'park-kantine', 'es steht jemand am Topf'); }
});
test('Dienstplan: Fehlt jemand, gibt es einen Springer oder den Weg dorthin; die Palette steht da, wenn geliefert wurde', () => {
  const T = welt('12:30'), k = T.k(), D = REG.punkte.get(id('tafel-kantine')).rede.find(e => e.id === 'dienst'), da = D.wahl.filter(o => !o.wenn || o.wenn(k)); assert.match(D.sagt(k), /Zu wenige|besetzt/); assert.ok(da.length >= 2, D.sagt(k));
  const hin = da.find(o => /einspringen bei/.test(texte(o.text, k))); assert.ok(hin); hin.wirkung(k); assert.ok(ORTE[k.s.flags['ziel-ort']]);
  const p = REG.punkte.get(id('palette')); for (let t = T.welt.lage.tag; T.welt.lage.tag === t;) T.vor(5); assert.ok(T.welt.lage.min < 340 && p.wenn(T.k()), T.welt.lage.zeit); T.vor(60); assert.equal(p.wenn(T.k()), false);
});
test('Betriebsfest: am nächsten Montag um halb neun geht in der Kantine die Musik an', () => {
  const T = welt('12:00'); sag(T, 'klaas', /Nächsten Montag/); const tag = T.welt.stand.flags[id('fest-tag')]; assert.ok(tag >= T.welt.lage.tag && tag <= T.welt.lage.tag + 7);
  while (T.welt.lage.tag < tag) tagWeiter(T); assert.equal(T.welt.lage.wt, 0); T.welt.stelle({ zeit: '20:29' }); T.vor(0); for (let i = 0; i < 5; i++) T.vor(1); assert.ok(T.welt.lage.ereignisse.includes(id('fest')), T.welt.lage.zeit);
  T.vor(20); const l = da(T).filter(o => o.p.karte === 'park-kantine' && o.p.e?.tut === 'feiert'); assert.ok(l.length >= 20, `${l.length} feiern`); l.forEach((a, i) => l.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > 0.9)));
});
test('Am ersten Tag, Stunde für Stunde in einer neuen Welt: Jeder Satz von jedem geht, auch bevor es einen Rundgang gab', () => {
  for (const zeit of ['05:40', '07:00', '08:15', '08:45', '09:30']) {
    const T = welt(zeit), k = T.k();
    for (const m of menschen) { const kk = { ...k, f: REG.figuren.get(m.id) }; for (const e of m.rede) { if (e.nur || (typeof e.wenn === 'function' ? e.wenn(kk) : !e.wenn)) assert.ok(!SCHLECHT.test(texte(e.sagt, kk)), `${zeit} ${m.id}`); for (const o of e.wahl || []) if (!o.wenn || (typeof o.wenn === 'function' && o.wenn(kk))) assert.ok(!SCHLECHT.test(`${texte(o.text, kk)} ${o.wirkung ? '' : texte(o.sagt, kk) || ''}`), `${zeit} ${m.id}`); } }
  }
});
test('Kallmeyers Zettel: vor der Öffnung, was er unterwegs sieht, danach das Ergebnis von heute, nie das von gestern', () => {
  const T = welt('08:40'), M = () => park(T.k()).lies('betrieb'); assert.equal(M().rundgang, null); assert.ok(zettel(T.k()).every(x => /\d+ (Station|Bahn)/.test(x)));
  T.welt.stelle({ zeit: '09:05' }); T.vor(1); assert.equal(M().rundgang.tag, M().tag); assert.deepEqual(zettel(T.k()), M().rundgang.maengel);
  tagWeiter(T, '08:40'); const g = M().rundgang; assert.notEqual(g.tag, M().tag); g.maengel.push('Gestern'); assert.ok(!zettel(T.k()).includes('Gestern'));
});
test('Kallmeyer ist zum Rundgang am Tor: Um halb neun steht er dort, sichtbar vor dem Zahnrad, wie Samuel; an jedem Halt kommt er an, bevor er weitergeht', () => {
  const T = welt('08:00'), wo = n => da(T).find(o => o.f.def.id === wer(n))?.p, halt = new Map(); let tor = 0;
  T.welt.stelle({ zeit: '08:28' }); T.vor(0); for (let i = 0; i < 12; i++) { const p = wo('kallmeyer'); if (p && !p.geht && p.karte === 'park' && p.y > 388) tor++; T.vor(1); }
  assert.ok(tor >= 10, `${tor} Minuten am Tor`);
  for (let i = 0; i < 125; i++) { const p = wo('kallmeyer'); if (p && !p.geht && p.karte === 'park') halt.set(p.e.ort, (halt.get(p.e.ort) || 0) + 1); T.vor(1); }
  assert.deepEqual([...halt.keys()], ['park.tor', 'park.verteilerplatz', 'park.kesselplatz', 'park.dorfplatz', 'park.tempelplatz', 'park.hansaplatz']); assert.ok([...halt.values()].every(n => n >= 1), JSON.stringify([...halt]));
  const s = wo('samuel'); assert.ok(s.karte === 'park' && s.y > 388.4 && s.y < 393, `${s.x} ${s.y}`); const z = REG.punkte.get(id('zeichnung')).at; assert.ok(z[1] > 388.4 && T.welt.figuren.N.G.park.frei(z[0], z[1]));
});
test('„Was steht heute an?“ folgt der Uhr und sagt, was ausfiel: Am ersten Tag kam keine Ware', () => {
  const p = REG.punkte.get(id('tafel-kantine')).rede.find(e => e.id === 'heute'), T = welt('10:00'), s = p.sagt(T.k()); assert.match(s, /Ausgefallen/); assert.ok(!SCHLECHT.test(s), s);
  for (const zeit of ['06:10', '10:00', '15:30', '20:00', '23:50']) { T.welt.stelle({ zeit }); T.vor(0); const l = park(T.k()).lies('betrieb').programm, m = z => +z.slice(0, 2) * 60 + +z.slice(3), jetzt = park(T.k()).lies('betrieb').minute ?? m(zeit), kommt = l.find(x => m(x.um) > jetzt); if (kommt) assert.ok(p.sagt(T.k()).includes(`${kommt.um} ${kommt.text}`), `${zeit}: ${p.sagt(T.k())}`); }
});
test('Texte: Kein Witz steht zweimal da', () => {
  const je = new Map(), SZENE = /gasse am kanal|neuen eigentümer|leeren zug/; // Ortsangabe des Antrags, Überschrift am Brett, Zustand der Leerfahrt
  for (const f of readdirSync(new URL('../../js/park/belegschaft/', import.meta.url))) for (const m of readFileSync(new URL(`../../js/park/belegschaft/${f}`, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
    const w = m[1].toLowerCase().replace(/[„“.,!?:;…]/g, ' ').split(/\s+/).filter(Boolean); for (let i = 0; i + 5 <= w.length; i++) { const s = w.slice(i, i + 5).join(' '); if (!/[=$(]/.test(s) && !SZENE.test(s)) (je.get(s) || je.set(s, new Set()).get(s)).add(m[1]); }
  }
  assert.deepEqual([...je].filter(([, l]) => l.size > 1).map(([s]) => s), []);
});
