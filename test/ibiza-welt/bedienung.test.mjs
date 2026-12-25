// Ibiza-Welt: Bedienung und Spielfluss (Zeichen, Zustände, Wege, Warten, Gedränge, Kronen und Wege, Sackgassen, Ankunft, Doppelgänger).
// Jeder Test belegt die Folge, nicht nur, dass es etwas gibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import * as Z from '../../js/ibiza/zeichen.js';
import * as W from '../../js/ibiza/wege.js';
import { erklaert, hatText, HEILT, sortiert, nebenbei } from '../../js/ibiza/zustand.js';
import { stelle, setWetter, lage, tagesplan, ereignisseAm } from '../../js/ibiza/uhr.js';
import { testWelt, fakeG, ohneZufall, kleide, KARTEN } from './hilfe.mjs';

ohneZufall();
const { REG, ORTE } = K, ZIMMER = 'wing-3000.zimmer-3102', T0 = Date.UTC(2027, 7, 3, 9, 0);
// Gruppe zu dritt an einem Ort; vor(sek) lässt Zeit vergehen, folgt Türen auf andere Karten und zeichnet dabei alle Ebenen
function spiel({ ort = null, karte = 'out', x = 60, y = 60, zeit = '12:00', tag = 'di', wetter = 'schoen', team = ['christian', 'hildegard', 'viktor'], ...opt } = {}) {
  stelle({ versatz: 0 });
  const T = testWelt({ team, wetter, ...opt });
  T.zeig = (k, a, b) => { T.v?.ebene?.verlaesst(); T.v = T.view(k, a, b, 3); return T.v; };
  T.zeig(karte, x, y); T.welt.stelle({ zeit, tag });
  const setz = o => { const O = ORTE[o], G = T.welt.figuren.N.G[O.map], f = F.naheFrei(G, (O.rect[0] + O.rect[2] + 1) / 2, (O.rect[1] + O.rect[3] + 1) / 2, 14); if (T.karte() !== O.map) T.zeig(O.map, f[0] + 0.5, f[1] + 0.5); else for (const u of T.v.st.units) { u.x = f[0] + 0.5; u.y = f[1] + 0.5; } T.welt.takt(16); };
  T.karte = () => (T.v.st.mission.id === 'ibiza-preview' ? 'out' : T.v.st.mission.id.slice(7 - 1 + 0));
  T.setz = setz;
  T.male = () => { const u = T.v.u, r = { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }; for (const e of ['boden', 'figuren', 'oben', 'ganz-oben']) T.v.ebene.male(e, fakeG(), r, T.e.t); };
  T.vor2 = (sek, dt = 100) => { for (let i = 0; i < sek * 1000 / dt; i++) { T.e.t += dt; T.welt.takt(dt); const o = T.e.versetzt.shift(); if (o) T.zeig(o.karte, o.x + 0.5, o.y + 0.5); if (i % 5 === 0) T.male(); } };
  T.waehle = re => { const b = T.welt.blatt, i = b?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `${re} fehlt: ${b?.name} „${b?.text}“ [${b?.wahl?.map(o => o.text).join(' | ')}]`); T.welt.waehle(i); };
  T.s = () => T.welt.stand;
  if (ort) setz(ort);
  return T;
}

// ---------- 1 Zeichen ----------
test('Zeichen: jede antippbare Stelle hat eine Art, Motive und Funde verraten sich nicht', () => {
  const je = {};
  for (const p of REG.punkte.values()) if (!p.passiv) { const a = Z.artVon(p); assert.ok(Z.ARTEN[a], p.id); (je[a] ||= []).push(p.id); }
  for (const a of ['trinken', 'essen', 'kaufen', 'nehmen', 'setzen', 'legen', 'tuer', 'machen', 'ansehen', 'reden', 'fahren', 'geheim']) assert.ok(je[a]?.length, `Art ${a} kommt vor`);
  for (const p of REG.punkte.values()) if (/^entdecken-(m|fund)-/.test(p.id) && p.tun?.wirkung?.sammle?.['entdecken-fotos']) assert.equal(Z.artVon(p), 'geheim', p.id);
  assert.equal(Z.artVon(REG.punkte.get('zimmer-bett')), 'legen'); assert.equal(Z.artVon(REG.punkte.get('zimmer-minibar')), 'trinken'); assert.equal(Z.artVon(REG.punkte.get('gastro-ls-teller')), 'nehmen');
});
test('Zeichen im Zimmer: höchstens fünf große, die nächsten zuerst; was benutzt wurde, ist danach nicht mehr neu', () => {
  const T = spiel({ ort: ZIMMER }); T.male();
  const l = T.welt.zeichen, voll = l.filter(q => q.stufe === 'voll');
  assert.ok(voll.length >= 3 && voll.length <= Z.VOLL, `${voll.length} große`);
  assert.ok(l.length < K.REG.punkte.size && l.filter(q => q.stufe === 'punkt').length <= Z.PUNKTE);
  for (let i = 1; i < voll.length; i++) assert.ok(voll[i].w >= voll[i - 1].w);
  const q = voll[0]; assert.ok(q.neu);
  T.welt.punkt(q.p.id); T.welt.zu(); T.vor2(0.5); assert.equal(T.welt.zeichen.find(z => z.p.id === q.p.id)?.neu, false);
  assert.ok(K.cleanStand(JSON.parse(JSON.stringify(T.s()))).gesehen.length === 1, 'bleibt im Spielstand');
});
test('Zeichen: Geschlossenes ist grau, Verborgenes glitzert erst aus der Nähe', () => {
  const T = spiel({ ort: 'bossa', zeit: '08:00' }), k = T.welt.kontext(), p = REG.punkte.get('gastro-bossa-p'), da = [{ p, x: T.v.u.x + 1, y: T.v.u.y }];
  assert.equal(Z.auswahl(da, T.v.u, k)[0].geht, false); T.welt.stelle({ zeit: '12:00' }); assert.equal(Z.auswahl(da, T.v.u, T.welt.kontext())[0].geht, true);
  const g = REG.punkte.get('entdecken-m-turm'), u = { x: 10, y: 10 };
  assert.equal(Z.auswahl([{ p: g, x: 16, y: 10 }], u, k).length, 0); assert.equal(Z.auswahl([{ p: g, x: 12, y: 10 }], u, k)[0].stufe, 'glitzer');
});

// ---------- 2 Zustände ----------
test('Zustände: jeder ist in ein, zwei Sätzen erklärt; das Wichtigste steht vorn, die Tageszeit hinten', () => {
  for (const [id, z] of REG.zustaende) if (REG.pakete.get(z.paket)?.id !== 'missionen') { assert.ok(hatText(id), `${id} hat keinen Satz`); assert.ok(erklaert(id).length > 20 && erklaert(id).length < 190, id); }
  const T = spiel({ zeit: '06:00', karte: 'out' }); T.welt.stelle({ werte: { satt: 5, pegel: 70 } }); T.welt.takt(600);
  const l = sortiert(T.s()); assert.equal(l[0], 'betrunken'); assert.equal(l[1], 'hungrig'); assert.ok(l.indexOf('weltlauf-morgenfrische') > 1);
  T.welt.zustaende(); assert.deepEqual([T.welt.blatt.art, T.welt.blatt.liste[0].name], ['zustaende', 'Betrunken']); assert.match(T.welt.blatt.liste[1].text, /Magen/);
});
test('Zustände: Beginn und Ende merkt man (Satz, Zeichen über der Gruppe); was als Hilfe dasteht, hilft', () => {
  const T = spiel({ zeit: '12:00' }); T.welt.takt(16); T.e.gesagt.length = 0;
  T.s().werte.satt = 10; T.vor2(1.2); assert.ok(T.e.gesagt.some(t => /^Hungrig \(Christian\): Der Magen ist leer/.test(t)), T.e.gesagt.join('|')); assert.ok(T.welt.effekte.some(e => e.art === 'steigt' && e.was === 'teller'));
  assert.ok(T.welt.hud().zust.some(z => z.id === 'hungrig'));
  T.s().werte.satt = 60; T.vor2(1.2); assert.ok(T.e.gesagt.includes('Hungrig: vorbei.'));
  T.welt.tun({ wirkung: { zustand: { 'gaeste-zerrung': 300, 'zimmer-verschwitzt': 300, 'gastro-gemerkt': 300 } } }); T.vor2(0.5);
  T.welt.tun({ wirkung: { zustand: { 'zimmer-geduscht': 60, 'zimmer-massiert': 60 } } }); T.vor2(0.5);
  assert.ok(!T.s().zust['zimmer-verschwitzt'] && !T.s().zust['gaeste-zerrung'], 'Dusche und Massage'); assert.ok(T.s().zust['gastro-gemerkt']);
  T.setz('lobby-palace.bar'); T.welt.oeffneKarte('gastro-salinas'); T.welt.trinkgeld(); assert.ok(!T.s().zust['gastro-gemerkt'], 'Trinkgeld');
  for (const l of Object.values(HEILT)) for (const id of l) assert.ok(REG.zustaende.get(id) && !REG.zustaende.get(id).wenn, id);
});

// ---------- 3 Wege ----------
test('Hotelplan: anfangs leer, füllt sich durch Hingehen und Programm; Antippen läuft wirklich hin, durch Türen, im Zeitraffer', () => {
  const T = spiel({ karte: 'wing-3000', x: 3.5, y: 20.5, zeit: '13:10' });
  assert.ok(!W.kennt(T.s(), 'la-sal')); T.welt.plan(); assert.ok(!T.welt.blatt.orte.some(o => o.ort === 'la-sal') && T.welt.blatt.rest > 40);
  T.welt.heute(); assert.ok(W.kennt(T.s(), 'la-sal'), 'steht im Programm'); T.welt.plan('la-sal'); assert.match(T.welt.blatt.orte.find(o => o.ort === 'la-sal').zeit, /bis 15:00/);
  const min = T.welt.lage.min, t = T.e.t; T.welt.reiseNach('la-sal'); assert.equal(T.welt.blatt.art, 'reise');
  let karten = new Set(); for (let i = 0; i < 60 && T.welt.reise; i++) { T.vor2(0.5); karten.add(T.karte()); }
  assert.deepEqual([...karten], ['wing-3000', 'out', 'la-sal']); assert.ok(T.welt.kontext().orte.has('la-sal') && !T.welt.blatt);
  const echt = (T.e.t - t) / 1000, urlaub = T.welt.lage.min - min; assert.ok(echt < 16, `${echt} s`); assert.ok(urlaub > echt / 5 * 2.5, `der Weg kostet Urlaubszeit wie zu Fuß (${urlaub.toFixed(1)} min in ${echt} s)`);
});
test('Unterwegs: Tippen hält an; eine geschlossene Tür beendet den Weg davor mit Ausweg', () => {
  const T = spiel({ x: 72.5, y: 117.5, zeit: '16:00' }); T.welt.reiseNach('la-sal'); T.vor2(1); assert.equal(T.v.ebene.tipp(60, 60), true); assert.ok(!T.welt.reise && !T.welt.blatt);
  T.welt.reiseNach('la-sal'); T.vor2(12); assert.equal(T.karte(), 'out'); assert.match(T.welt.blatt.text, /La Sal hat zu/); assert.ok(T.welt.blatt.wahl.some(o => /Warten, bis geöffnet wird \(18:30\)/.test(o.text)));
});
test('Bummelzug: fährt von Halt zu Halt, zeigt unterwegs Orte, die danach auf dem Plan stehen, und erholt; bei Flut fährt er nicht', () => {
  const H = W.HALTE[0], T = spiel({ x: H.at[0] + 0.5, y: H.at[1] + 1.5, zeit: '15:00' }), n = T.s().kennt.length, e0 = T.s().werte.erholung;
  T.welt.punkt('ankunft-halt-lobby'); T.waehle(/White Island/); assert.equal(T.welt.reise.art, 'zug'); T.vor2(30);
  const Z1 = W.HALTE.find(h => h.id === 'insel'); assert.ok(Math.hypot(T.v.u.x - Z1.at[0], T.v.u.y - Z1.at[1]) < 2); assert.ok(T.s().kennt.length >= n + 3, `${T.s().kennt}`); assert.ok(T.s().werte.erholung > e0 && T.s().zaehler.bummelzug === 1);
  const F2 = spiel({ x: H.at[0] + 0.5, y: H.at[1] + 1.5, wetter: 'flut', zeit: '15:00' }); F2.welt.punkt('ankunft-halt-lobby'); assert.match(F2.welt.blatt.text, /Schwimmen nicht/);
});
test('Jeder Ort auf dem Plan und jede Haltestelle ist zu Fuß erreichbar', () => {
  const T = spiel({ x: 82.5, y: 58.5 }), Wt = T.welt.figuren;
  for (const H of W.HALTE) assert.ok(Wt.N.G.out.frei(...H.at), H.id);
  for (const P of W.PLAN) { const z = W.planStelle(P.ort, T.s(), KARTEN.out.doors); assert.ok(z, `${P.ort} hat keine Stelle auf dem Plan`); }
  for (const P of W.PLAN) { T.zeig('out', 82.5, 58.5); T.welt.zu(); assert.ok(T.welt.reiseNach(P.ort), P.ort); for (const l of T.welt.reise.legs) { const w = F.wegVon(Wt, l), G = Wt.N.G[l.karte]; assert.ok(w.pts.every(p => G.frei(p[0], p[1])), `${P.ort}: Weg durch die Wand (${l.karte})`); } T.welt.reiseAus(); }
});

// ---------- 4 Anstehen und Warten ----------
test('Schlange: „Warten“ lässt die Zeit laufen, dazwischen passiert etwas, das den Platz ändert', () => {
  const T = spiel({ ort: 'la-sal-terrasse', zeit: '18:20', rng: () => 0.3 }); T.welt.starteAkt('gastro-anstehen'); T.vor2(1);
  assert.ok(T.welt.akt?.vorne > 0, `${T.welt.akt?.vorne} vor uns`); const min = T.welt.lage.min, t = T.e.t; T.welt.aktKnopf('schnell');
  let faelle = 0; for (let i = 0; i < 160 && T.welt.akt; i++) { T.vor2(0.5); assert.ok(T.welt.blatt?.art !== 'rede', 'nichts öffnet sich von selbst'); if (T.welt.anliegen) T.welt.antworten(); if (T.welt.blatt?.art === 'rede' && T.welt.akt) { faelle++; const j = T.welt.blatt.wahl.findIndex(o => !o.aus); if (j >= 0) T.welt.waehle(j); else T.welt.weiter(); if (T.welt.blatt?.art === 'rede') T.welt.weiter(); } }
  assert.ok(!T.welt.akt, 'dran'); assert.ok(faelle >= 1 && faelle <= 3, `${faelle} Vorfälle`); assert.ok(T.welt.lage.min - min > (T.e.t - t) / 5000 * 3, 'schneller als die Uhr');
});
test('Vorfälle verschieben den Platz wirklich: vorlassen kostet einen, ein Dosenbier bringt einen', () => {
  const T = spiel({ ort: 'la-sal-terrasse', zeit: '18:20' }); T.welt.starteAkt('gastro-anstehen'); T.vor2(1); const v = () => { T.welt.figuren.schlangen.get('gastro-la-sal').pos = null; return F.gastStand(T.welt.figuren, T.welt.lage).vorne; }, a = v(); assert.ok(a >= 2);
  T.welt.tun({ wirkung: { schlange: 1 } }); const vor = v(); assert.ok(vor < a, `${a} → ${vor}`); T.welt.tun({ wirkung: { schlange: -1 } }); assert.ok(v() > vor, 'wieder zurück');
  const H = spiel({ ort: 'la-sal-terrasse', zeit: '05:50' }); H.welt.starteAkt('gastro-anstehen'); H.vor2(1); assert.equal(F.nachbarn(H.welt.figuren, H.welt.lage).vor?.def.id, 'familie-hildegard'); H.welt.aktKnopf('schnell');
  for (let i = 0; i < 40 && !H.welt.anliegen; i++) H.vor2(0.5); assert.ok(H.welt.blatt.art === 'akt' && H.welt.blatt.anruf.name === 'Hildegard', 'im Blatt der Schlange steht, wer etwas will'); H.welt.antworten(); assert.equal(H.welt.blatt.name, 'Hildegard'); assert.match(H.welt.blatt.text, /Ihr seid spät/, 'Bekannte sagen nur, was zu ihnen gehört');
  assert.ok(REG.vorfaelle.length >= 6 && REG.vorfaelle.every(x => x.sagt && x.wahl.length >= 2));
});
test('Warten bis zum Programmpunkt: die Gruppe sitzt, die eigene Uhr ist danach voraus, läuft nie zurück und trifft nach einer Pause die gemeinsame', () => {
  const T = spiel({ ort: 'xtra-time-terrasse', zeit: '13:00' }), z = W.warteZiele(T.welt.kontext()); assert.ok(z.length >= 3 && z.every(q => q.min > 780));
  T.welt.warteBis(840); assert.equal(T.welt.blatt.art, 'wartet'); assert.equal(T.welt.pose.art, 'sitzt'); const t = T.e.t; T.vor2(8);
  assert.ok(!T.welt.warten && !T.welt.blatt && !T.welt.pose); assert.ok(T.welt.lage.min >= 840 && T.welt.lage.min < 845, T.welt.lage.zeit); assert.ok(T.s().vor > 40 * 5000); void t;
  const ms = T.welt.lage.ms; T.e.t += 700_000; T.welt.takt(16); assert.ok(T.welt.lage.ms >= ms, 'nie zurück'); T.e.t += 5 * 3600_000; T.welt.takt(16); assert.equal(T.s().vor, 0);
});
test('Warten wird unterbrochen, wenn es einem schlecht geht; ohne Sitzplatz geht die Gruppe erst zum nächsten', () => {
  const T = spiel({ ort: 'xtra-time-terrasse', zeit: '13:00' }); T.s().werte.satt = 24; T.welt.warteBis(1000); T.vor2(12); assert.ok(!T.welt.warten && T.welt.lage.min < 900, T.welt.lage.zeit); assert.ok(K.aktivVon(T.s()).some(id => REG.zustaende.get(id).art === 'schlecht' && !nebenbei(id)));
  const U = spiel({ ort: 'fussball', zeit: '11:00' }); assert.ok(U.welt.warteBis(720)); assert.equal(U.welt.blatt.art, 'reise'); U.vor2(16); assert.ok(U.welt.warten || U.welt.lage.min >= 720); 
});

// ---------- 5 Gedränge ----------
test('Tippen im Gedränge: Auswahl mit Gesicht und Namen, Benannte zuerst; genau getroffen geht direkt', () => {
  const f = (id, x, d, redet = true) => ({ fig: { def: { id, name: id, ...(x && { zeigName: true }) } }, d, x: 0, y: 0, redet });
  assert.equal(Z.treffer([f('a', 0, 0.1), f('b', 1, 0.8)]).length, 1);
  const l = Z.treffer([f('gast', 0, 0.4), f('maita', 1, 0.6), f('stumm', 0, 0.3, false)]); assert.deepEqual(l.map(q => q.fig.def.id), ['maita', 'gast']);
  assert.equal(Z.treffer([f('gast', 0, 0.4), f('gast', 0, 0.5)]).length, 1, 'gleiche Leute nur einmal');
  const T = spiel({ ort: 'bossa', zeit: '13:12', tag: 'mi' }); T.v.ebene.male('figuren', fakeG(), { x0: 38, y0: 108, x1: 58, y1: 126 }, 0);
  const da = F.sichtbar(T.welt.figuren, T.welt.lage, 'out', { x0: 40, y0: 110, x1: 56, y1: 124 }).filter(o => o.fig.def.rede?.length), paar = da.flatMap(a => da.filter(b => b.fig.def !== a.fig.def).map(b => [a, b])).find(([a, b]) => Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) < 0.8);
  assert.ok(paar, 'es ist eng'); T.welt.zu(); T.v.ebene.tipp((paar[0].p.x + paar[1].p.x) / 2, (paar[0].p.y + paar[1].p.y) / 2 - 0.4);
  assert.ok(T.welt.blatt?.auswahl && T.welt.blatt.wahl.length >= 2); assert.ok(T.welt.blatt.wahl.every(o => o.text && o.icon));
  const i = T.welt.blatt.wahl.findIndex(o => o.stelle.fig), name = T.welt.blatt.wahl[i].text; T.welt.waehle(i); T.vor2(3); assert.equal(T.welt.blatt?.name, name);
});
test('Umschauen: Bekannte vor Fremden, dazu die Stellen; Antippen geht hin', () => {
  const T = spiel({ ort: 'bossa', zeit: '13:12', tag: 'mi' }); T.welt.zu(); T.welt.umschauen(); const l = T.welt.blatt.wahl; assert.ok(l.length >= 4);
  const leute = l.filter(o => o.stelle.fig), n = leute.findIndex(o => !Z.benannt(o.stelle.fig.def)); assert.ok(n < 0 || leute.slice(n).every(o => !Z.benannt(o.stelle.fig.def)));
  assert.ok(l.some(o => o.stelle.p)); T.welt.waehle(l.findIndex(o => o.stelle.p)); T.vor2(2); assert.ok(T.welt.blatt);
});

// ---------- 6 Kronen und Wege ----------
test('Wege: mittags sind deutlich mehr Gäste unterwegs, ohne eine Figur mehr; ihr Platz bleibt ihrer, sie laufen nie durch Wände', () => {
  setWetter('schoen'); const w = F.baue(KARTEN, ORTE), G = w.N.G.out; let geht = 0, n = 0, bummelt = 0;
  for (let m = 630; m < 1080; m += 30) { stelle({ versatz: 0 }); stelle({ zeit: K.hhmm(m), tag: 'mi' }, T0); const L = lage(T0, T0); n++; for (const f of w.figs) { const p = F.stand(w, f, L); if (p?.karte !== 'out') continue; if (p.geht) geht++; if (p.bummel === true) { bummelt++; assert.ok(G.frei(p.x, p.y), f.id); assert.ok(p.e.pi < 0 || F.besetztBei(w, L, 'out', [p.e.x, p.e.y]), `${f.id}: Platz bleibt besetzt`); } } }
  assert.ok(geht / n > 40, `${(geht / n).toFixed(0)} unterwegs (vorher 22)`); assert.ok(bummelt / n > 20);
});
test('Unter Kronen und Schirmen: Figuren nahe der Gruppe werden über der Deck-Ebene noch einmal halb durchsichtig gezeichnet', () => {
  const T = spiel({ ort: 'bossa', zeit: '13:12', tag: 'mi' }), r = { x0: 38, y0: 108, x1: 58, y1: 126 }; T.v.ebene.male('figuren', fakeG(), r, 0);
  const alphas = [], g = new Proxy({}, { get: (t, k) => (k === 'fillRect' ? () => alphas.push(t.globalAlpha) : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }); T.v.ebene.male('ganz-oben', g, r, 0);
  assert.ok(alphas.filter(a => a === 0.55).length > 200, `${alphas.filter(a => a === 0.55).length} Rechtecke`); assert.ok(g.globalAlpha === 1);
});

// ---------- 7 Sackgassen ----------
test('Dresscode am ersten Abend: Die Tür sagt, wo es eine Hose gibt, und die Leihhose öffnet sie', () => {
  for (const o of ['la-sal', 'sa-prunera']) {
    const T = spiel({ zeit: '19:20' }); assert.equal(T.welt.darfDurch(o), false); assert.ok(T.welt.blatt.wahl.some(q => /Laden in der Lobby/.test(q.text)), 'kaufen');
    T.waehle(/Leihhose/); assert.equal(T.s().an.beine, 'gastro-leihhose'); T.welt.zu(); assert.equal(T.welt.darfDurch(o), true);
    T.welt.takt(2 * K.MIN_MS); T.welt.stelle({ zeit: '09:00', tag: 'fr' }); T.welt.takt(2 * K.MIN_MS); assert.equal(K.hat(T.s(), 'gastro-leihhose'), 0); assert.ok(!T.e.gesagt.some(t => /Umgezogen/.test(t)), 'die Hose von der Tür, geholt und gebracht, ist kein Umziehen vor Publikum');
    const U = spiel({ zeit: '19:20' }); U.welt.stelle({ gib: { 'zimmer-hose': 1 } }); U.welt.darfDurch(o); U.waehle(/Eigene anziehen, für den Rest 2 Leihhosen/); U.welt.zu(); assert.equal(U.welt.darfDurch(o), true, 'eigene Hose aus der Tasche, die anderen leihen'); assert.equal(K.hat(U.s(), 'gastro-leihhose'), 2);
    const V = spiel({ zeit: '19:20' }); V.welt.stelle({ gib: { 'zimmer-hose': 3 } }); V.welt.darfDurch(o); V.waehle(/^Lange Hose anziehen/); V.welt.zu(); assert.equal(V.welt.darfDurch(o), true, 'jeder seine eigene');
  }
});
test('Keine Tür ohne Ausweg: zwei Urlaubstage lang, jede halbe Stunde, jeder Ort mit Regel, in jedem Zustand', () => {
  const T = spiel({ zeit: '06:00', tag: 'mo' }), orte = Object.keys(ORTE).filter(o => ORTE[o].kind !== 'zimmer').concat(ZIMMER, 'wing-3000.zimmer-3101'); let zu = 0;
  const pruefe = (o, wo) => { const k = T.welt.kontext(), z = K.zugang(o, k); if (z.ok) return; zu++; const l = W.auswege(o, z, k); assert.ok(l.length, `${wo}: ${o} ohne Ausweg (${z.grund})`); for (const a of l) assert.ok(a.wirkung || a.tun || a.sagt || a.wohin?.length, `${wo}: ${o} „${a.text}“ tut nichts`); };
  for (const tag of ['mo', 'di']) for (let m = 330; m < 1740; m += 30) { T.welt.stelle({ zeit: K.hhmm(m), tag }); T.welt.zu(); for (const o of orte) pruefe(o, `${tag} ${K.hhmm(m)}`); }
  for (const x of [{ werte: { nass: 90 } }, { werte: { pegel: 95 } }, { band: 'ohne' }]) { T.welt.stelle({ zeit: '19:00', tag: 'mo', werte: { nass: 0, pegel: 0 }, ...x }); T.welt.takt(600); for (const o of orte) pruefe(o, JSON.stringify(x)); }
  K.nimm(T.s(), 'zimmerkarte', 1); pruefe(ZIMMER, 'ohne Karte'); assert.ok(zu > 1000);
});
test('Auswege wirken: abtrocknen, bis zur Öffnung warten, anderswo essen', () => {
  const T = spiel({ zeit: '13:20' }); T.welt.stelle({ werte: { nass: 90 } }); T.welt.takt(600); assert.equal(T.welt.darfDurch('la-sal'), false); T.waehle(/Abtrocknen/); T.welt.zu(); T.vor2(0.5); assert.equal(T.welt.darfDurch('la-sal'), true);
  const U = spiel({ zeit: '17:30', x: 54, y: 47 }); U.welt.darfDurch('la-sal'); U.waehle(/Warten, bis geöffnet/); U.vor2(8); assert.ok(U.welt.lage.min >= 1110 && !U.welt.warten, U.welt.lage.zeit);
  const Q = spiel({ zeit: '18:20', x: 54, y: 47 }); Q.welt.darfDurch('la-sal'); Q.waehle(/Hinten anstellen/); assert.equal(Q.welt.akt?.id, 'gastro-anstehen');
  const V = spiel({ zeit: '16:00', x: 54, y: 47 }); V.welt.darfDurch('la-sal'); V.waehle(/Wo gibt es jetzt/); assert.match(V.welt.blatt.text, /Jetzt offen/); const o = V.welt.blatt.wahl[0]; V.welt.waehle(0); assert.ok(V.welt.reise && V.s().kennt.length, o.text);
});

// ---------- 8 Ankunft und Programm ----------
test('Ankunft: Shuttle, Rezeption, Bändchen und Karte, aufs Zimmer, Jörg klopft, das Programm liegt da; davor gibt es nichts umsonst', () => {
  stelle({ versatz: 0 }); const T = spiel({ zeit: '20:00' }); T.v.ebene.verlaesst(); T.e.save = null;
  const o = T.welt.anreise(); assert.deepEqual([o.karte, T.welt.lage.zeit, T.s().band, K.hat(T.s(), 'zimmerkarte')], ['out', '14:00', 'ohne', 0]); assert.equal(T.welt.anreise(), null, 'nur einmal');
  T.v = null; T.zeig('out', o.x + 0.5, o.y + 0.5); assert.match(T.welt.blatt.name, /Kalle/); assert.ok(!T.welt.blatt.wahl.some(o => o.mission), 'wer keine Figur ist, bietet keine Mission an'); T.waehle(/Einchecken/); T.welt.weiter();
  assert.equal(T.s().an.hand, 'ankunft-koffer'); assert.match(T.welt.hud().ziel, /Rezeption/); T.setz('bossa'); T.welt.oeffneKarte('gastro-bossa'); assert.ok(T.welt.blatt.posten.every(p => p.aus || p.sats), 'ohne Bändchen nichts inklusive'); T.welt.zu();
  T.zeig('lobby-palace', 29.5, 24.5); T.welt.umschauen(); assert.ok(!T.welt.blatt?.wahl?.some(o => /Land unter/.test(o.text)), 'vor dem Einchecken drängelt sich keine Mission vor'); T.welt.zu(); T.zeig('out', o.x + 0.5, o.y + 0.5);
  T.welt.reiseNach('lobby-palace.rezeption'); T.vor2(16); assert.match(T.welt.blatt?.text || '', /Rüther/); T.waehle(/Mit H/); assert.equal(T.s().band, 'blau'); T.waehle(/Zimmer/); assert.equal(K.hat(T.s(), 'zimmerkarte'), 1); assert.match(T.welt.blatt.text, /lange Hose/);
  T.waehle(/Page/); T.vor2(16); assert.ok(T.welt.kontext().orte.has(ZIMMER)); assert.match(T.welt.blatt.text, /Tier aus Handtuch/); T.waehle(/Koffer/); assert.ok(!K.hat(T.s(), 'ankunft-koffer')); assert.equal(T.welt.blatt.name, 'Jörg'); T.waehle(/Normalerweise/); T.welt.weiter();
  assert.equal(T.welt.blatt.art, 'heute'); assert.ok(!T.s().flags['ankunft-schritt'] && T.s().ruf.kraemer === 2 && W.kennt(T.s(), 'bossa'));
});
test('Ankunft überspringen gibt alles sofort; alte Spielstände beginnen nicht von vorn', () => {
  stelle({ versatz: 0 }); const T = spiel(); T.v.ebene.verlaesst(); T.e.save = null; const o = T.welt.anreise(); T.v = null; T.zeig('out', o.x + 0.5, o.y + 0.5); T.waehle(/überspringen/);
  assert.deepEqual([T.s().band, K.hat(T.s(), 'zimmerkarte'), K.hat(T.s(), 'ankunft-koffer'), T.s().flags['ziel-ort']], ['blau', 1, 0, undefined]);
  const A = spiel(); A.welt.takt(40_000); assert.equal(A.welt.anreise(), null);
});
test('Programm: jeder angekündigte Punkt hat einen Ort (oder steht bewusst nicht darin); Gemerktes meldet sich rechtzeitig', () => {
  for (const tag of K.WT) for (const w of ['schoen', 'regen']) { setWetter(w); stelle({ versatz: 0 }); stelle({ zeit: '05:31', tag }, T0); const L = lage(T0, T0); for (const z of tagesplan(L)) assert.ok(W.NICHT_IM_PROGRAMM.has(z.id) || ORTE[W.ortVon(z.id, L)], `${tag} ${w}: ${z.id} ohne Ort`); }
  const T = spiel({ zeit: '10:40', tag: 'di' }); T.welt.heute(); const p = T.welt.blatt.punkte.find(z => z.id === 'gaeste-wassergymnastik'); assert.ok(p && p.wo === 'Pool Palace'); assert.match(T.welt.hud().naechstes, /^11:00/);
  T.welt.merken(p.id); assert.ok(T.welt.blatt.punkte.find(z => z.id === p.id).merkt); T.welt.zu(); T.e.gesagt.length = 0; T.vor2(80, 500); assert.ok(T.e.gesagt.some(t => /Gleich um 11:00: Wassergymnastik, Pool Palace/.test(t)), T.e.gesagt.join('|'));
  void ereignisseAm;
});

// ---------- 9 Doppelgänger ----------
test('Ein Rüther trifft sich selbst: beide sagen etwas, beim zweiten Mal etwas anderes; allein gelassen hat das Folgen', () => {
  for (const [wer, zeit] of [['hildegard', '08:30'], ['christian', '20:40'], ['micha', '12:00'], ['ramona', '11:00'], ['viktor', '12:00']]) {
    const T = spiel({ zeit, team: [wer] }), W0 = T.welt.figuren, fig = F.figur(W0, `familie-${wer}`), p = F.stand(W0, fig, T.welt.lage); assert.ok(p, wer);
    const hin = () => { const q = F.stand(T.welt.figuren, F.figur(T.welt.figuren, `familie-${wer}`), T.welt.lage), f = F.naheFrei(T.welt.figuren.N.G[q.karte], q.x + 1, q.y); T.zeig(q.karte, f[0] + 0.5, f[1] + 0.5); T.welt.zu(); T.e.gesagt.length = 0; let b = ''; for (let i = 0; i < 40; i++) { T.vor2(0.1); b ||= T.welt.blasen.find(x => x.fig.def.id === `familie-${wer}`)?.text || ''; } return [b, [...T.e.gesagt]]; };
    const [a, x] = hin(); assert.ok(a, `${wer} sagt nichts`); assert.ok(x.length, `${wer} aus der Gruppe antwortet nicht`);
    T.welt.sprich(`familie-${wer}`); const laune = JSON.stringify(T.s().werte) + T.e.sats; let i = T.welt.blatt.wahl.findIndex(o => /allein lassen/.test(o.text)); assert.ok(i >= 0, `${wer}: Option fehlt`); T.welt.waehle(i); assert.notEqual(JSON.stringify(T.s().werte) + T.e.sats, laune); assert.ok(T.s().buch.some(e => new RegExp(wer, 'i').test(e.text)));
    T.welt.zu(); T.welt.sprich(`familie-${wer}`); assert.ok(!T.welt.blatt.wahl.some(o => /allein lassen/.test(o.text)), 'einmal am Tag');
  }
  const O = spiel({ zeit: '08:30', team: ['christian'] }); O.welt.sprich('familie-hildegard'); assert.ok(!O.welt.blatt.wahl.some(o => /allein lassen/.test(o.text)), 'nur mit ihr im Team');
});
test('Zeichen liegen nie auf einem Gesicht der Gruppe und nie aufeinander; ein Tipp aufs Zeichen meint seine Stelle', () => {
  const T = spiel({ ort: ZIMMER }); T.v.st.units.forEach((u, i) => { u.x = 2.5 + i * 0.95; u.y = 20.5; }); T.vor2(0.5);
  const l = T.welt.zeichen.filter(q => q.stufe === 'voll'); assert.ok(l.length >= 3);
  for (const q of l) { for (const u of T.v.st.units) assert.ok(Math.abs(q.sx - u.x) > 0.9 || Math.abs(q.sy - u.y) > 0.9, `${q.p.id} auf ${u.id}`); for (const o of l) if (o !== q) assert.ok(Math.abs(q.sx - o.sx) > 0.9 || Math.abs(q.sy - o.sy) > 0.9, `${q.p.id} auf ${o.p.id}`); }
  const q = l.at(-1); T.v.ebene.tipp(q.sx, q.sy); T.vor2(3); assert.ok(T.s().gesehen.includes(K.hashStr(q.p.basis || q.p.id).toString(36)) || T.welt.blatt?.auswahl, q.p.id);
});
test('Eine Stelle, an die man nicht ganz herankommt, öffnet sich trotzdem, wenn die Gruppe davor nicht weiterkommt', () => {
  const T = spiel({ karte: 'la-sal', x: 27.5, y: 28.5, zeit: '19:00' }); T.v.geh = () => {}; // sie bleibt stecken
  const p = K.stellen('la-sal', 'tisch').map(([x, y]) => ({ x, y, d: Math.hypot(x - T.v.u.x, y - T.v.u.y) })).filter(q => q.d > 2.4 && q.d < 4.1).sort((a, b) => a.d - b.d)[0]; assert.ok(p);
  T.vor2(0.5); T.v.ebene.tipp(p.x, p.y); if (T.welt.blatt?.auswahl) T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Tisch/.test(o.text))); T.vor2(2); assert.ok(T.welt.blatt, 'nichts geht auf');
});
test('Umschauen am Eingang des La Sal nennt auch Teller und Buffet weiter hinten', () => {
  const T = spiel({ karte: 'la-sal', x: 24.5, y: 29.5, zeit: '19:00' }); T.vor2(0.3); T.welt.umschauen(); const o = T.welt.blatt.wahl.find(q => q.text === 'Teller'); assert.ok(o && /weiter/.test(o.klein), T.welt.blatt.wahl.map(q => q.text).join(', '));
  T.welt.waehle(T.welt.blatt.wahl.indexOf(o)); T.vor2(3); assert.equal(K.hat(T.s(), 'gastro-teller'), 1);
});
test('Programm „Hin“ führt genau dorthin, wo man mitmachen kann; was gerade läuft, sieht man von Weitem', () => {
  const T = spiel({ ort: 'bossa', zeit: '11:01', tag: 'mi' }), p = F.stelleVon(REG.punkte.get('gaeste-spiel-wassergymnastik'), ORTE); T.vor2(0.5);
  assert.ok(T.welt.zeichen.some(q => q.p.id === 'gaeste-spiel-wassergymnastik' && q.stufe === 'voll' && q.d > Z.FERN), 'von der Bossa aus zu sehen');
  T.welt.reiseZum('gaeste-wassergymnastik', 'pool-palace'); T.vor2(8); assert.ok(!T.welt.reise && Math.hypot(T.v.u.x - p.x, T.v.u.y - p.y) < 9, `${T.v.u.x}/${T.v.u.y}`); T.welt.zu(); T.welt.umschauen(); assert.ok(T.welt.blatt.wahl.some(o => o.text === 'Wassergymnastik'));
  T.welt.zu(); T.welt.heute(); const g = T.welt.blatt.gehoert.find(q => /Palace-Pool ist Krieg/.test(q.text)); T.welt.zu(); T.welt.reiseZum(g.id, g.ort); T.vor2(12); T.welt.zu(); T.welt.umschauen(); assert.ok(T.welt.blatt.wahl.some(o => o.text === 'Liegen-Krieg'), 'das Gerücht führt bis zum Zeichen');
  T.welt.zu(); T.welt.stelle({ zeit: '19:00' }); T.welt.umschauen(); const o = T.welt.blatt.wahl.find(q => q.text === 'Liegen-Krieg'); assert.deepEqual([o.icon.art, o.klein], ['spaeter', 'Mission, noch nicht'], 'nach Ladenschluss dasselbe Fragezeichen wie auf der Karte');
});
test('Bett: Wer ausschläft, wacht erst zum Frühstück auf', () => {
  const T = spiel({ ort: ZIMMER, zeit: '22:00' }), tag = T.welt.lage.tag; T.welt.punkt('zimmer-bett'); T.waehle(/Ausschlafen/); assert.deepEqual([T.welt.lage.tag, T.welt.lage.zeit], [tag + 1, '07:30']);
});
test('An der Schlange vorbei: Ein Blatt fragt vorher; anstellen oder mit den Folgen durchgehen', () => {
  const neu = () => { const T = spiel({ x: 54, y: 47, zeit: '18:32' }); kleide(T, 'zimmer-hose'); return T; };
  const T = neu(); T.welt.reiseNach('la-sal'); T.vor2(4); assert.match(T.welt.blatt.text, /stehen an|steht schon an/); assert.equal(T.karte(), 'out'); T.waehle(/Hinten anstellen/); assert.equal(T.welt.akt?.id, 'gastro-anstehen');
  const U = neu(), r = U.s().ruf.personal || 0; assert.equal(U.welt.darfDurch('la-sal'), false); U.waehle(/Einfach durchgehen/); U.vor2(5); assert.equal(U.karte(), 'la-sal'); assert.equal(U.s().ruf.personal, r - 2);
});
