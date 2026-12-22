// Ibiza-Welt: alle Pakete zusammen. Was ein Paket beim Bau nur gegen Attrappen prüfen konnte, wird hier einmal mit dem echten Gegenstück
// ausgelöst; dazu die Regeln, die erst zusammen gelten (Öffnungszeiten gegen Tagespläne, jede Stelle hat nur einen, kein Name doppelt).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, setWetter, lage, tagesplan } from '../../js/ibiza/uhr.js';
import { bei, THEMEN } from './zusammen-hilfe.mjs';
import { KARTEN, fakeG } from './hilfe.mjs';

const { REG, ORTE, WT } = K;
const T0 = Date.UTC(2027, 7, 3, 9, 0), W = F.baue(KARTEN, ORTE);
const um = (zeit, tag, wetter = 'schoen') => { stelle({ versatz: 0 }); setWetter(wetter); stelle({ zeit, tag }, T0); return lage(T0, T0); };
const wo = (id, L) => F.stand(W, F.figur(W, id), L, { n: 0 });

// ---------- Rahmen ----------
test('Unterwegs mit etwas (weg): Das Blatt mit „Abbrechen“ bleibt nach einem Gespräch und hinter jeder Tür; Leute reagieren weiter', () => {
  const T = bei('la-sal', { zeit: '08:00' }); K.gib(T.s, 'liegen-broetchen', 3);
  T.welt.tun({ aktivitaet: 'liegen-schmuggeln' }); assert.equal(T.welt.blatt?.form, 'weg');
  T.welt.sprich('familie-stefan'); assert.equal(T.welt.blatt.art, 'rede'); T.welt.zu(); assert.equal(T.welt.blatt?.form, 'weg', 'nach dem Gespräch wieder da');
  T.karte('lobby-palace', 20, 20); assert.ok(T.welt.akt && T.welt.blatt?.form === 'weg', 'nach der Tür wieder da');
  T.welt.aktKnopf('ab'); assert.ok(!T.welt.akt && !T.welt.blatt, 'Abbrechen beendet');
});
test('Versetzen aufs Zimmer von einer anderen Karte landet im Zimmer, nicht auf dem Flur', () => {
  const T = bei('pool-palace', { zeit: '22:00' }); T.welt.versetze('@zimmer'); const o = T.e.versetzt.pop(); assert.equal(o.karte, 'wing-3000');
  T.karte('wing-3000', 3.5, 14.5); assert.ok(T.welt.kontext().orte.has('wing-3000.zimmer-3102'), `${T.v.u.x}/${T.v.u.y}`);
  T.karte('out', 60, 60); T.karte('wing-3000', 3.5, 14.5); assert.deepEqual([T.v.u.x, T.v.u.y], [3.5, 14.5], 'durch die Tür kommt man an der Tür an');
});
test('Minibar: Was auf die Zimmerrechnung geht, zeigt seinen Preis; Wasser und alles mit Gold ist inklusive', () => {
  const T = bei('@zimmer', { zeit: '12:00' }), r = () => Object.fromEntries((T.welt.oeffneKarte('zimmer-minibar'), T.welt.blatt.posten).map(p => [p.id, p.rechnung]));
  let p = r(); assert.deepEqual([p['zimmer-mb-bier'], p['zimmer-mb-sekt'], p['zimmer-mb-wasser']], [250, 600, 0]); T.s.band = 'gold'; p = r(); assert.equal(p['zimmer-mb-bier'], 0);
});
test('gestern: Ereignis und Themenabend des Vortags gelten in Tagesplänen; Manolo steht am Morgen nach dem Stromausfall an der Rezeption', () => {
  const E = REG.ereignisse.get('weltlauf-stromausfall'), ruhig = { ...E }; E.tage = undefined; REG.stand++; let da = 0, weg = 0;
  for (let i = 0; i < 60; i++) { stelle({ versatz: 0 }); setWetter('schoen'); stelle({ zeit: '10:00' }, T0); stelle({ tag: 'mo' }, T0); const L = lage(T0 + i * 95 * 60_000, T0), g = L.gestern.includes(E.id), p = wo('weltlauf-elektriker', L); assert.equal(K.gilt({ gestern: E.id }, { l: L }), g); if (L.ereignisse.includes(E.id)) continue; if (g) { da++; assert.equal(p?.e?.tut, 'schreibt den Bericht über gestern'); } else { weg++; assert.equal(p, null); } }
  assert.ok(da >= 3 && weg >= 30, `${da}/${weg}`); REG.ereignisse.set(E.id, ruhig); REG.stand++;
  assert.ok(K.gilt({ gestern: 'weltlauf-weiss' }, { l: um('10:00', 'di') }) && !K.gilt({ gestern: 'weltlauf-weiss' }, { l: um('10:00', 'mi') }));
});
test('Fernseher hängen an der Wand und lassen sich vom Boden davor antippen', () => {
  const T = bei('xtra-time', { zeit: '20:10', tag: 'di' }), s = ORTE['xtra-time.bank'].spots.bildschirm[2]; for (const u of T.v.st.units) { u.x = s[5]; u.y = s[6]; }
  T.v.ebene.male('boden', fakeG(), { x0: 0, y0: 0, x1: 26, y1: 23 }, 0); T.v.ebene.tipp(s[0], s[1]); T.sek(1);
  assert.equal(T.welt.blatt?.name, 'Bildschirm'); assert.match(T.welt.blatt.text, /es steht \d:\d/); T.waehle(/mitfiebern/); assert.equal(T.welt.akt?.id, 'gastro-schauen');
});
test('Zwei Stellen auf einem Fleck: Ein Tipp fragt, welche gemeint ist (Teller oder Tasche am Brotkorb)', () => {
  const T = bei('la-sal', { zeit: '08:00' }), p = REG.punkte.get('liegen-brotkorb'), [x, y] = p.at; K.gib(T.s, 'gastro-teller'); for (const u of T.v.st.units) { u.x = x + 0.5; u.y = y + 1.5; }
  T.welt.takt(1100); T.v.ebene.tipp(x + 0.5, y + 0.3); T.sek(1); const t = T.welt.blatt.wahl.map(o => o.text); assert.ok(t.includes('Brotkorb') && t.includes('Einstecken: Brötchen'), t.join()); T.waehle(/Einstecken/); assert.equal(T.welt.blatt.name, 'Einstecken: Brötchen');
});
test('Plätze: Wer nur bei Regen oder nur an einem Wochentag kommt, nimmt den anderen Tagen keinen weg; Besetztes liegt nie enger als eine Figur', () => {
  let eng = 0, n = 0;
  for (const [zeit, tag, w] of [['11:30', 'di', 'schoen'], ['20:30', 'sa', 'schoen'], ['20:30', 'sa', 'regen'], ['14:30', 'fr', 'schoen']]) {
    const L = um(zeit, tag, w), z = []; for (const f of W.figs) { const p = F.stand(W, f, L, { n: 0 }); if (p && p.pi >= 0) z.push({ f, p }); }
    const platz = new Map(); for (const q of z) { const key = `${q.p.karte}:${q.p.x},${q.p.y}`; assert.ok(!platz.has(key), `${zeit} ${tag} ${w}: ${q.f.id} und ${platz.get(key)} auf demselben Platz (${q.p.ort})`); platz.set(key, q.f.id); }
    for (let i = 0; i < z.length; i++) for (let j = 0; j < i; j++) if (z[i].p.karte === z[j].p.karte && z[i].p.haltung !== 'steht' && Math.hypot(z[i].p.x - z[j].p.x, z[i].p.y - z[j].p.y) < 0.38) eng++;
    n += z.length;
  }
  assert.ok(eng / n < 0.02, `${eng} von ${n} zu eng`);
});

test('Wer zur Gruppe kommt, bleibt auf ihrer Seite der Hecke (Hildegard vor dem La Sal)', () => {
  const L = um('05:40', 'di'), f = F.figur(W, 'familie-hildegard'), u = { x: 56.84, y: 44.5 }; F.hole(W, f, L, u.x - 1.2, u.y + 0.4, u);
  const z = f.lokal.ziel; f.lokal = null; assert.ok(Math.hypot(z.x - u.x, z.y - u.y) < 2, `${z.x}/${z.y}`);
});

test('An der Hauswand nennt die Anzeige die nächste Tür, nicht alles, was im Gebäude ist', () => {
  const T = bei('la-sal-terrasse', { zeit: '06:00' }); T.karte('out', 57.5, 44.5); assert.equal(T.welt.hud().ort, 'Vor: La Sal');
});

test('Anstehen vor dem La Sal: Die Gruppe steht im Freien, das Blatt nennt die Uhrzeit, ab sieben rückt sie auf und ist drin', () => {
  const T = bei('la-sal-terrasse', { zeit: '06:40', tag: 'di' }); T.karte('out', 54.5, 51.5, 3); T.welt.starteAkt('gastro-anstehen'); assert.ok(T.welt.akt?.schlange, 'steht an'); T.sek(4);
  const q = F.gastStand(T.welt.figuren, T.welt.lage); assert.deepEqual([q.offen, q.auf], [false, '07:00']); const g = T.welt.figuren.N.G.out; for (const u of T.v.st.units) assert.ok(!g.wand(u.x, u.y), `${u.x}/${u.y} steht in der Wand`);
  T.min(45); T.sek(3); assert.ok(!T.welt.akt, `um ${T.welt.lage.zeit} noch in der Schlange`);
});

test('Tipp auf die Gruppe selbst: Liegt genau darunter eine Stelle, ist die gemeint; daneben nicht', () => {
  const T = bei('lobby-palace.rezeption', { zeit: '10:00' }), q = T.welt.figuren && F.stelleVon(REG.punkte.get('zimmer-p-rezeption'), ORTE);
  T.karte('lobby-palace', q.x, q.y); T.welt.takt(1100); assert.equal(T.v.ebene.tipp(q.x + 0.1, q.y, 0.5), true); T.welt.zu(); assert.notEqual(T.v.ebene.tipp(q.x + 0.1, q.y + 0.9, 0.3), true);
});

test('Leute aus der Menge (ohne Gespräch) rufen beim Tippen etwas herüber, kein Blatt; die Theke dahinter geht vor', () => {
  const T = bei('bossa', { zeit: '18:50', tag: 'mo' }); T.v.ebene.male('boden', fakeG(), { x0: 30, y0: 100, x1: 60, y1: 130 }, 0); T.v.ebene.male('figuren', fakeG(), { x0: 30, y0: 100, x1: 60, y1: 130 }, 0);
  const l = F.sichtbar(T.welt.figuren, T.welt.lage, 'out', { x0: 40, y0: 108, x1: 54, y1: 124 }).filter(o => !o.fig.def.rede?.length && !o.fig.def.text); assert.ok(l.length, 'keiner da');
  assert.ok(l.some(o => { T.welt.zu(); T.v.ebene.tipp(o.p.x, o.p.y - 0.4); return T.welt.blasen.some(b => b.fig === o.fig) && !T.welt.blatt; }), 'keiner ruft etwas');
});

test('Im Zimmer: Tipp aufs Bett meint das Bett, auch wenn ein Handtuch-Tier darauf liegt', () => {
  const T = bei('@zimmer', { zeit: '21:40', tag: 'mi' }); T.welt.takt(1100); T.v.ebene.male('boden', fakeG(), { x0: -4, y0: 6, x1: 14, y1: 30 }, 0); T.v.ebene.tipp(2.3, 21.9); T.sek(2); assert.equal(T.welt.blatt?.name, 'Bett');
});
test('Tipp auf den Tresen selbst öffnet die Karte der Bar, Tipp in den leeren Raum nicht', () => {
  const T = bei('xtra-time.bar', { zeit: '20:40', tag: 'mo' }); T.v.ebene.male('boden', fakeG(), { x0: 0, y0: 0, x1: 26, y1: 24 }, 0); T.welt.takt(1100);
  const g = T.welt.figuren.N.G['xtra-time']; assert.ok(!g.frei(7.5, 7.9)); T.v.ebene.tipp(7.5, 7.9); T.sek(2); assert.match(T.welt.blatt?.name || '', /Tresen|Xtra/);
});

// ---------- Personal und Öffnungszeiten ----------
test('Hinter jeder Theke steht, wer dort hingehört: kein Name doppelt, eine Person im Fundbüro, kein Personal ohne eigenen Platz', () => {
  const namen = new Map(); for (const f of REG.figuren.values()) if (f.name && !(f.n > 1) && f.zeigName) (namen.get(f.name) || namen.set(f.name, []).get(f.name)).push(f.id);
  for (const [name, ids] of namen) assert.ok(ids.length === 1 || name === 'Torben', `${name}: ${ids}`); // Torben ist freitags Junggeselle und samstags Bräutigam
  assert.deepEqual([...REG.figuren.values()].filter(f => f.tags?.includes('fundbuero')).map(f => f.id), ['entdecken-ferrer']);
  const ohne = new Set(); for (const f of W.figs) for (const E of f.plan) if (!E.weg && E.pi < 0 && f.def.tag[E.ei]?.platz === 'personal') ohne.add(`${f.def.id} ${f.def.tag[E.ei].ort}`);
  assert.deepEqual([...ohne], [], 'ohne Platz hinter der Theke');
});
test('Kein Gast sitzt lange in einem Lokal, das zu hat', () => {
  const lang = {}; for (const w of ['schoen']) for (const tag of WT) for (let m = 340; m < 1460; m += 20) { const L = um(K.hhmm(m), tag, w), k = K.kontext(K.neuerStand(), L); for (const f of W.figs) { if (f.def.tags?.some(t => t === 'personal' || t === 'tier')) continue; const p = F.stand(W, f, L, { n: 0 }); if (!p || p.geht || !p.e?.ort || !/restaurant|bar|poolbar|strandclub|terrasse/.test(ORTE[p.e.ort].kind)) continue; const O = ORTE[p.e.ort]; if (!K.offen(p.e.ort, k) || (O.teil && !K.offen(O.teil, k))) { const key = `${f.def.id} ${p.e.ort} ${tag}`; (lang[key] ||= new Set()).add(m); } } }
  // Ausnahmen: der Junggesellenabschied und wer dem Promi nachläuft halten sich an keine Sperrstunde, einer liest morgens unter dem Feigenbaum
  assert.deepEqual(Object.entries(lang).filter(([key, s]) => s.size > 2 && !/jga|jungges|promi|paparazzo|leser-2/.test(key)).map(([key, s]) => `${key} ${[...s].map(K.hhmm)}`), []);
});
test('Tagesprogramm (Aushang, Rezeption): nichts Gewürfeltes, nichts doppelt, nur was bei dem Wetter stattfindet', () => {
  for (const tag of WT) for (const w of ['schoen', 'regen']) { const l = tagesplan(um('06:00', tag, w)); assert.ok(l.length >= 6); assert.equal(new Set(l.map(z => `${z.von} ${z.name}`)).size, l.length); assert.ok(!l.some(z => /Stromausfall|Alarm|Streik|Promi|Moshes Seminar|Show im Theater/.test(z.name)), `${tag} ${w}: ${l.map(z => z.name)}`); assert.equal(l.some(z => z.name === 'Wassergymnastik'), w === 'schoen'); }
});

// ---------- Gesprochene Brücken zwischen den Paketen ----------
test('Schlange vor dem La Sal: Hildegard vorn, dahinter die Gäste; sie füllt sich, wird ab sieben bedient und ist bis halb acht leer', () => {
  const n = zeit => { const L = um(zeit, 'di'), l = []; for (const f of W.figs) { const p = F.stand(W, f, L); if (p?.e?.schlange === 'gastro-la-sal' && !p.geht) l.push([p.platz, f.def.id]); } return l.sort((a, b) => a[0] - b[0]).map(x => x[1]); };
  assert.deepEqual(n('05:50'), ['familie-hildegard']); const voll = n('06:58'); assert.ok(voll.length >= 10 && voll[0] === 'familie-hildegard' && voll.includes('gastro-hungergast') && voll.some(x => x.startsWith('gaeste-rentner')), voll.join());
  const mitte = n('07:15'); assert.ok(mitte.length > 0 && mitte.length < voll.length && !mitte.includes('familie-hildegard')); assert.equal(n('07:40').length, 0); assert.ok(n('09:15').filter(x => x === 'gaeste-englaender').length >= 8, 'um neun kommen die Engländer');
  assert.equal(wo('familie-hildegard', um('07:20', 'di')).karte, 'la-sal');
});
test('Micha liegt nachmittags am Strand hinter seinem Stand, auch während des Seminars; vormittags sitzt er am Seminar-WLAN', () => {
  for (const tag of WT) assert.equal(wo('familie-micha', um('16:10', tag)).e.ort, 'strand-palace', tag); assert.equal(wo('familie-micha', um('11:10', 'di')).e.ort, 'kongress.foyer');
  const T = bei('strand-palace', { zeit: '15:40', tag: 'di' }), p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, 'familie-micha'), T.welt.lage); T.min(1); const s = REG.punkte.get('strand-micha-stand') || [...REG.punkte.values()].find(q => /^strand-micha/.test(q.id)); assert.ok(Math.hypot(s.at[0] - p.x, s.at[1] - p.y) < 1.5, 'der Stand liegt neben ihm');
});
test('Moshes zwei Verträge wissen voneinander: Woche 47 aus dem Seminar in der Lobby, Woche 47 aus der Lobby bei Kevin, beide zusammen', () => {
  const T = bei('lobby-palace', { zeit: '09:10', tag: 'di', rng: () => 0 }); T.s.flags['strand-stufe'] = 1; T.welt.sprich('familie-moshe'); assert.match(T.welt.blatt.text, /gekauft im Seminar/); const v = T.e.sats; T.waehle(/dieselbe Woche/); assert.equal(T.e.sats, v + 400);
  const U = bei('kongress.foyer', { zeit: '09:30', tag: 'di' }); K.gib(U.s, 'familie-wohnrecht'); U.welt.sprich('strand-assistent'); assert.match(U.welt.blatt.text, /Woche 47 schon/); U.waehle(/Eigentümerpreis/); assert.equal(U.s.flags['strand-stufe'], 1);
  const R = REG.wachen.get('strand-moshe-lobby').folge.rede, k = U.welt.kontext(); assert.match(R.find(e => K.gilt(e.wenn, k)).sagt, /Zweimal Woche 47/);
});
test('Regen am Abend: Die Show gehört auf die Bühne der Lobby, Rico moderiert solange in der Halle; draußen sitzt keiner im Theater', () => {
  for (const tag of WT) { const L = um('20:30', tag, 'regen'), r = wo('weltlauf-rico', L); assert.equal(r?.e.ort, 'lobby-palace.salinas', tag); const nass = W.figs.filter(f => { const p = F.stand(W, f, L, { n: 0 }); return p?.e?.ort === 'the-stage' && !p.geht && !f.def.tags?.includes('personal') && !f.def.tags?.includes('tier'); }); assert.deepEqual(nass.map(f => f.id), [], tag); }
  assert.equal(wo('weltlauf-rico', um('21:40', 'di', 'regen')).e.ort, 'lobby-palace.buehne');
});
test('Themenabend von weltlauf: Schokobrunnen und Stempel „La Sal, Themenabend“ gehen an jedem Abend', () => {
  for (const th of THEMEN) { const T = bei('la-sal', { zeit: '19:00', tag: th.tag }); assert.equal(T.welt.lage.thema, th.id); K.gib(T.s, 'zimmer-hose'); K.trage(T.s, 'zimmer-hose'); K.gib(T.s, 'gastro-teller'); T.welt.takt(16); T.welt.oeffneKarte([...REG.karten.values()].find(q => q.posten.some(p => p.id === 'gastro-schokobrunnen')).id); T.welt.bestelle('gastro-schokobrunnen'); T.sek(31); T.welt.zu(); T.welt.starteAkt('gastro-essen-la-sal'); T.sek(12); assert.ok(T.s.alben['gastro-buffet']?.['gastro-pass-la-sal-thema'] != null, th.id); }
});
test('Dresscode mit echter Kleidung: Die Hose aus dem Shop öffnet Il Palazzo, First bleibt ohne Gold zu', () => {
  const T = bei('shop.kasse', { zeit: '19:30', tag: 'di', sats: 20_000 }), z = () => K.zugang('dona-palazzo.il-palazzo-saal', T.welt.kontext());
  assert.equal(z().ok, false); const Ka = [...REG.karten.values()].find(q => q.ort?.startsWith('shop') && q.posten.some(p => JSON.stringify(p.wirkung ?? '').includes('"zimmer-hose"'))); T.welt.oeffneKarte(Ka.id); T.welt.bestelle(Ka.posten.find(p => JSON.stringify(p.wirkung).includes('"zimmer-hose"')).id); T.sek(31); T.welt.zu(); assert.ok(K.hat(T.s, 'zimmer-hose')); K.trage(T.s, 'zimmer-hose'); assert.equal(z().ok, true);
  assert.match(K.zugang('first-wine', bei('shop', { zeit: '19:30', tag: 'mi' }).welt.kontext()).grund, /goldenem Bändchen/);
});
test('Strandclubs: „Die Karte, bitte.“ öffnet die echte Karte in Euro; Christian am Nachbartisch rechnet um, auch wenn jemand anderes aus der Familie näher sitzt', () => {
  for (const [ort, g, zeit] of [['strand-beachouse', 'beachouse', '12:00'], ['strand-tanit', 'tanit', '12:00'], ['strand-nassau', 'nassau', '12:00']]) { const T = bei(ort, { zeit, tag: 'di', team: ['viktor'] }); T.welt.sprich(`strand-gastgeber-${g}`); T.waehle(/Die Karte, bitte/); assert.equal(T.welt.blatt?.art, 'karte', g); assert.ok(T.welt.blatt.posten.some(p => p.euro > 0), g); }
  const T = bei('nassau', { zeit: '12:00', team: ['viktor'] }), k = T.welt.kontext(); assert.ok(!k.nahe(['familie-christian'], 5));
  for (const [i, id] of ['familie-hildegard', 'familie-christian'].entries()) { const f = F.figur(T.welt.figuren, id); f.lokal = { p: { karte: 'nassau', x: T.v.u.x + 1 + i * 2, y: T.v.u.y, haltung: 'steht', pi: -1, dx: 1, e: null }, leg: null, start: 0 }; }
  assert.equal(k.nahe(['familie'], 5).id, 'familie-hildegard'); assert.equal(k.nahe(['familie-christian'], 5).id, 'familie-christian');
});
test('Zimmerkarte verloren: eine Stunde liegt sie am Pool, danach im Fundbüro, nie an beiden Stellen; sie steht im Fundbuch; bei Pepe verpfändet liegt sie nirgends', async () => {
  const { verliereKarte } = await import('../../js/ibiza/zimmer/zuhause.js'), T = bei('pool-palace', { zeit: '12:00' }), an = id => { const k = T.welt.kontext(), p = REG.punkte.get(id); k.f = p; return K.gilt(p.wenn, k); };
  K.nimm(T.s, 'zimmerkarte'); assert.ok(!an('entdecken-fund-zimmerkarte')); K.gib(T.s, 'zimmerkarte'); verliereKarte(T.welt.kontext()); assert.deepEqual([an('entdecken-fund-zimmerkarte'), an('zimmer-p-fundkarte')], [true, false]);
  T.min(61); assert.deepEqual([an('entdecken-fund-zimmerkarte'), an('zimmer-p-fundkarte')], [false, true]); T.karte('personal', 20, 18); T.welt.punkt('zimmer-p-fundkarte'); assert.ok(K.hat(T.s, 'zimmerkarte') && T.s.alben['entdecken-fund']['entdecken-f-zimmerkarte'] != null);
});
test('Handtuch der Engländer weggeräumt: Es liegt nicht mehr im Bild, das eigene liegt da; der Besitzer steht mittags daneben', () => {
  const T = bei('pool-palace', { zeit: '08:10', tag: 'di', rng: () => 0.01 }), k = () => T.welt.kontext(), da = i => F.ablagen(T.welt.figuren, T.welt.lage, 'out').find(a => a.x === L[i][0] && a.y === L[i][1]), L = K.stellen('pool-palace', 'liege');
  const i = L.findIndex((_, j) => { const st = K.platzStand('liegen-liege', j, k()); return st.nurDing && st.figur.id === 'gaeste-englaender'; }), a = da(i); K.gib(T.s, 'handtuch'); assert.ok(K.verdraenge('liegen-liege', i, k()).gut); assert.equal(T.s.einmal[`ab:${a.id}`], T.welt.lage.tag); assert.equal(K.platzStand('liegen-liege', i, k()).wer, 'ich');
});
test('Liegenklau hat eine Regel: Die Engländer nehmen eine unbewachte Liege, einmal am Tag, das Handtuch gibt es von ihnen zurück; Freunden nie', () => {
  const nimmt = (ruf, tage = 1) => { const T = bei('pool-palace', { zeit: '10:40', tag: 'di', rng: () => 0.01 }); T.s.ruf.englaender = ruf; const l = K.stellen('pool-palace', 'liege'); for (let r = 0; r < tage; r++) { const i = l.findIndex((_, j) => !K.platzStand('liegen-liege', j, T.welt.kontext()).wer); K.gib(T.s, 'handtuch'); K.reserviere('liegen-liege', i, T.welt.kontext()); for (const u of T.v.st.units) { u.x = 60; u.y = 60; } T.min(40); } return T; };
  const A = nimmt(-8, 2); assert.equal(A.s.zaehler['liegen-geschnappt'], 1); assert.equal(A.s.merk['gaeste-englaender'].klau, 1); A.welt.sprich('gaeste-englaender'); const n = K.hat(A.s, 'handtuch'); A.waehle(/Mein Handtuch, bitte/); assert.equal(K.hat(A.s, 'handtuch'), n + 1); assert.ok(!nimmt(8).s.zaehler['liegen-geschnappt']);
});
test('Spielstand: Was alle Pakete zusammen ablegen, übersteht das Laden (viele Merker an einer Figur, viele Zähler)', () => {
  const s = K.neuerStand(); s.merk['familie-hildegard'] = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`m${i}`, i])); for (let i = 0; i < 600; i++) s.zaehler[`z-${i}`] = 1; const c = K.cleanStand(JSON.parse(JSON.stringify(s)));
  assert.equal(Object.keys(c.merk['familie-hildegard']).length, 40); assert.equal(Object.keys(c.zaehler).length, 600);
});
test('Album: Eine Sammlung erscheint mit dem ersten Eintrag, das Fotoalbum schon mit der Kamera in der Tasche; der Rest steht als Zahl da', () => {
  const T = bei('lobby-palace', { zeit: '12:00' }); T.welt.album(); assert.deepEqual([T.welt.blatt.liste.length, T.welt.blatt.rest], [0, REG.sammlungen.size]); K.gib(T.s, 'entdecken-kamera'); K.sammle(T.s, 'gastro-cocktails', REG.sammlungen.get('gastro-cocktails').eintraege[0].id, T.welt.kontext()); T.welt.album(); assert.deepEqual(T.welt.blatt.liste.map(a => a.id).sort(), ['entdecken-fotos', 'gastro-cocktails']);
});
