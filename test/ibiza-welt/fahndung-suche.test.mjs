// Ibiza-Welt, Paket „fahndung“: Suche im ganzen Resort, Reaktionen des Personals, Wege zum Senken, Verstecke und Hindernisse, „Rennen!“, die drei Räume
import test from 'node:test';
import { K, F, REG, frisch, laufe, stell, punktFeld, waehle, naechsterTag, figAn, assert } from './entdecken-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
import { erreichbar, HINWEISE, GEDULDET } from '../../js/ibiza/entdecken/hilfen.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
ohneZufall();

const f = n => `fahndung-${n}`, S = T => T.welt.stand, M = T => S(T).pakete.fahndung, wert = (T, w) => K.leibVon(S(T), w).werte.fahndung, zust = (T, z) => S(T).zust[z] > T.welt.lage.ms, an = (T, w, z) => K.aktivVon(S(T), w).includes(z);
const setze = (T, n, wen = T.welt.kontext().alle) => { for (const w of [].concat(wen)) K.wirke({ setze: { fahndung: n } }, { ...T.welt.kontext(), fuer: [w] }); T.vor(1); }; // Zustände rechnet die Welt je Urlaubsminute neu
const neu = (x = {}) => { const T = frisch({ rng: () => 0.4, ...x }); T.welt.stelle({ tag: 'mi', zeit: '11:00', wetter: 'schoen' }); return T; };
const bisJagd = (T, sek = 4) => { for (let i = 0; i < sek * 4 && !T.welt.jagd; i++) laufe(T, 0.25); return T.welt.jagd; };
const zu = (T, id) => { const q = punktFeld(REG.punkte.get(id)); T.welt.zu(); stell(T, q.karte, q.x, q.y); return T.welt.punkt(id); };
// neben eine Figur mit diesem Merkmal stellen
function neben(T, tag, r = 2, ok = () => true) {
  for (const fig of T.welt.figuren.figs) {
    if (!fig.def.tags?.includes(tag) || !ok(fig.def)) continue;
    const p = F.stand(T.welt.figuren, fig, T.welt.lage, { n: 5 }); if (!p || p.geht || p.karte === 'personal' || (p.karte === 'out' && p.x < 90)) continue; // dort greifen die Wachen der verbotenen Ecken
    const N = erreichbar(p.karte); for (let a = 0; a < 12; a++) { const x = Math.floor(p.x + Math.cos(a * 0.52) * r), y = Math.floor(p.y + Math.sin(a * 0.52) * r); if (N.frei(x, y) && F.sieht(T.welt.figuren.N.G[p.karte], x + 0.5, y + 0.5, p.x, p.y)) { stell(T, p.karte, x, y); return { fig, p }; } }
  }
  return null;
}

test('Ab 40 rennt die Security los, sobald sie einen sieht, ab 70 zu dritt; darunter und verkleidet nicht; danach ist Atempause', () => {
  const T = neu(); assert.ok(neben(T, 'security', 3)); laufe(T, 4); assert.equal(T.welt.jagd, null, 'ohne Fahndung passiert nichts');
  setze(T, 50, 'christian'); assert.ok(neben(T, 'security', 3)); assert.ok(bisJagd(T), 'gesucht: sie rennt'); assert.equal(T.welt.jagd.x.grund, 'Fahndung'); assert.equal(T.welt.jagd.leute.length, 1);
  for (const h of T.welt.jagd.leute) { h.d = 40; h.sah = false; } stell(T, 'out', 60, 190); laufe(T, 90); assert.equal(T.welt.jagd, null); assert.ok(S(T).zaehler.entkommen, 'entkommen');
  assert.ok(zust(T, f('atempause')), 'Atempause'); assert.ok(wert(T, 'christian') < 45);
  setze(T, 60, 'christian'); assert.ok(neben(T, 'security', 3)); laufe(T, 4); assert.equal(T.welt.jagd, null, 'in der Atempause wird keiner gejagt');
  const D = neu(); setze(D, 80); assert.ok(neben(D, 'security', 3)); assert.equal(bisJagd(D)?.leute.length, 3, 'Großfahndung: drei Mann');
  const V = neu(); setze(V, 60); for (const w of V.welt.kontext().alle) { K.gib(S(V), 'entdecken-kittel', 1); K.gib(S(V), 'zimmer-kittel', 1); K.gib(S(V), 'gaeste-teamshirt', 1); } V.welt.kontext().alle.forEach((w, i) => K.als(S(V), w, () => K.trage(S(V), ['entdecken-kittel', 'zimmer-kittel', 'gaeste-teamshirt'][i])));
  V.vor(1); assert.ok(V.welt.kontext().alle.every(w => an(V, w, f('verkleidet')))); assert.ok(neben(V, 'security', 3)); laufe(V, 6); assert.equal(V.welt.jagd, null, 'im Kittel erkennt sie keinen');
});

test('Verkleiden: Wer nach der Tat anders aussieht als zuletzt gesehen, wird nicht erkannt, und die Fahndung vergeht schneller', () => {
  const T = neu({ team: ['christian'] }), k = T.welt.kontext(); k.zeuge = () => ({ id: 'gaeste-security' }); K.wirke({ tat: { was: 'Melone entführt', schwere: 45 } }, k); T.vor(1);
  assert.ok(!an(T, 'christian', f('verkleidet')) && M(T).kleid.christian != null, 'das Outfit ist bekannt');
  K.gib(S(T), 'zimmer-strohhut', 1); K.trage(S(T), 'zimmer-strohhut'); T.vor(1); assert.ok(an(T, 'christian', f('verkleidet')), 'mit anderem Hut sieht er anders aus');
  stell(T, 'out', 60, 190); const a = wert(T, 'christian'); T.vor(60); const mit = a - wert(T, 'christian'); K.lege(S(T), 'kopf'); T.vor(1); const b = wert(T, 'christian'); T.vor(60); assert.ok(mit > 3 * (b - wert(T, 'christian')), `${mit}`);
  const q = T.welt.kontext(); q.zeuge = () => ({ id: 'gaeste-security' }); K.trage(S(T), 'zimmer-strohhut'); K.wirke({ tat: { was: 'Noch eine Melone', schwere: 10 } }, q); T.vor(1); assert.ok(!an(T, 'christian', f('verkleidet')), 'mit dem neuen Hut gesehen: der hilft nicht mehr');
});

test('Zwischen 15 und 40 schaut das Personal zweimal hin, bedient langsamer, und feine Restaurants sind voll; La Sal bleibt offen', () => {
  const T = neu(); setze(T, 25); assert.ok(T.welt.kontext().alle.every(w => an(T, w, f('beaeugt')))); assert.ok(K.wahrnehmung(S(T)).warte >= 1.4);
  assert.ok(neben(T, 'kellner', 2) || neben(T, 'personal', 2)); const da = []; const alt = T.welt.blasen; T.e.gesagt.length = 0; laufe(T, 3); da.push(...[...(alt || T.welt.blasen || [])].map(b => b.text || b.t || ''));
  assert.ok(S(T).einmal && Object.keys(S(T).einmal).some(x => x.startsWith('nah:')), 'jemand hat etwas dazu gesagt'); assert.equal(T.welt.jagd, null);
  T.welt.stelle({ zeit: '20:00' }); const tuer = id => K.zugang(id, T.welt.kontext()); assert.match(tuer('dona-palazzo').grund, /Leider voll.*(Hut|Entschuldigung)/s); assert.ok(!/Leider voll/.test(tuer('la-sal').grund || '')); setze(T, 5); assert.ok(!/Leider voll/.test(tuer('dona-palazzo').grund || ''));
});

test('Ab 40 telefoniert, wer nicht zur Security gehört: Wer stehen bleibt, wird gejagt, wer geht, nicht', () => {
  for (const bleibt of [true, false]) {
    const T = neu(); setze(T, 50); const n = neben(T, 'personal', 2, d => !d.tags.includes('security') && !/entdecken|fahndung/.test(d.id)); assert.ok(n);
    laufe(T, 4); assert.ok(M(T).gemeldet, 'gemeldet'); assert.ok(REG.zustaende.get(f('gemeldet')).wenn(T.welt.kontext())); if (!bleibt) stell(T, 'out', 60, 190);
    T.e.gesagt.length = 0; for (let i = 0; i < 30 && !T.welt.jagd && M(T).gemeldet; i++) { T.welt.zu(); laufe(T, 1); } laufe(T, 0.5);
    if (bleibt) assert.ok(T.welt.jagd, 'die Security kommt'); else { assert.equal(T.welt.jagd, null); assert.equal(M(T).gemeldet, undefined); }
  }
});

test('Senken im Gespräch: sich entschuldigen (je Person einmal am Tag) und einen anderen verdächtig machen; beides steht im Kleingedruckten', () => {
  const T = neu({ rng: () => 0 }); setze(T, 30); T.welt.sprich('gaeste-poolboy'); waehle(T, 'Sich entschuldigen'); assert.ok(wert(T, 'christian') <= 18.1 && wert(T, 'viktor') <= 18.1);
  T.welt.zu(); T.welt.sprich('gaeste-poolboy'); assert.ok(!T.welt.blatt.wahl.some(o => o.text === 'Sich entschuldigen'), 'bei derselben Person nur einmal');
  setze(T, 50); waehle(T, 'Das war jemand anderes'); T.vor(1); assert.ok(wert(T, 'christian') <= 35.1 && T.welt.kontext().alle.every(w => an(T, w, f('falsche-spur')))); T.welt.zu(); setze(T, 60); neben(T, 'security', 3); laufe(T, 4); assert.equal(T.welt.jagd, null, 'gesucht wird jetzt ein anderer');
  const S2 = neu({ rng: () => 0.99 }); setze(S2, 30); S2.welt.sprich('gaeste-poolboy'); waehle(S2, 'Das war jemand anderes'); assert.ok(wert(S2, 'christian') > 34, 'misslungen: mehr Fahndung');
  zu(T, f('bild-rezeption')); const t = waehle(T, 'Das Kleingedruckte lesen'); for (const w of [/umziehen/, /entschuldigt/, /Zeit/, /ein anderer/, /Sozialstunden/, /Akte/]) assert.match(t, w);
});

test('Verstecke und Hindernisse: genug, gut verteilt, je eigener Text; riskante sind schneller entdeckt; jede Karte und jeder Außenbereich hat etwas in der Nähe', () => {
  const P = [...REG.punkte.values()].filter(p => p.jagd && p.paket === 'fahndung'), V = P.filter(p => p.versteck && p.id !== f('fluchtwagen')), H = P.filter(p => !p.versteck);
  assert.ok(V.length >= 18 && H.length >= 12, `${V.length} Verstecke, ${H.length} Hindernisse`);
  const texte = V.map(p => [].concat(p.tun.wirkung).map(w => (w.wirkung || w).sagt).find(Boolean)), eigen = new Set(texte); assert.ok(texte.every(Boolean) && eigen.size >= V.length - 5, `${eigen.size} Texte`);
  assert.ok(new Set(V.map(p => [].concat(p.tun.wirkung).map(w => (w.wirkung || w).zustand?.versteckt).find(Boolean))).size >= 5, 'unterschiedlich lange');
  assert.ok(V.filter(p => JSON.stringify(p.tun).includes(f('wacklig'))).length >= 6, 'einige riskant');
  const stellen = P.map(p => ({ ...punktFeld(p) }));
  for (const [id, O] of Object.entries(K.ORTE)) {
    if (O.kind === 'zimmer' || id.startsWith('haus-') || (O.map !== 'out' && id !== O.map) || K.ZUSATZKARTEN[O.map] /* gemeint ist das Resort; Zusatzkarten gehören ihren Paketen */) continue; const N = erreichbar(O.map), d = [];
    for (let y = O.rect[1]; y <= O.rect[3]; y += 2) for (let x = O.rect[0]; x <= O.rect[2]; x += 2) if (N.frei(x, y)) d.push(Math.min(...stellen.filter(s => s.karte === O.map).map(s => Math.hypot(s.x - x, s.y - y))));
    if (!d.length) continue; d.sort((a, b) => a - b); assert.ok(d[d.length >> 1] < 20, `${id}: im Mittel ${d[d.length >> 1]?.toFixed(0)} Felder bis zum nächsten Versteck oder Hindernis`);
  }
});

test('Verstecken: In Ruhe sinkt die Fahndung schneller und man belauscht das Personal; auf der Flucht verliert die Security die Spur, im wackligen Versteck nicht immer', () => {
  const T = neu(); setze(T, 30); zu(T, f('v-handtuchwagen')); assert.ok(zust(T, 'versteckt')); assert.ok(S(T).buch.some(b => /belauscht/.test(b.text))); T.vor(20); assert.ok(wert(T, 'christian') < 22, `${wert(T, 'christian')}`);
  const jage = id => { const T = neu(), q = punktFeld(REG.punkte.get(id)); stell(T, q.karte, q.x, q.y); T.welt.tun({ wirkung: { jagd: { grund: 'Test', sek: 8 } } }); for (let i = 0; i < 400 && !T.welt.jagd.leute.some(h => h.da); i++) laufe(T, 0.1, 50); T.welt.punkt(id); return T; };
  const W = jage(f('v-kinderliege')); assert.ok(zust(W, f('wacklig'))); const h = W.welt.jagd.leute[0]; h.da = true; h.ab = 0; h.sah = false; const u = W.v.st.units[0]; h.x = u.x + 1.2; h.y = u.y; laufe(W, 0.3, 50); assert.ok(!an(W, 'christian', 'versteckt') && !an(W, 'christian', f('wacklig')), 'direkt daneben: gefunden');
  const G = jage(f('v-handtuchwagen')), g = G.welt.jagd.leute[0]; g.da = true; g.ab = 0; g.sah = false; g.x = G.v.st.units[0].x + 1.2; g.y = G.v.st.units[0].y; laufe(G, 0.3, 50); assert.ok(zust(G, 'versteckt'), 'im guten Versteck sucht er vorbei');
});

test('Umwerfen: auf der Flucht liegt es den Verfolgern im Weg, vorbereitet länger; ohne Jagd ist es eine Wahl mit Folgen, und das Ding steht nach einer halben Stunde wieder', () => {
  const id = f('h-eimer-pool'), T = neu(); zu(T, id); waehle(T, 'Günstiger hinstellen'); T.welt.zu(); assert.equal(M(T).bereit['h-eimer-pool'], 1);
  T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); T.welt.punkt(id); assert.ok(!T.welt.blatt, 'auf der Flucht fragt keiner'); assert.ok(S(T).zaehler[f('umgeworfen')] === 1 && M(T).um['h-eimer-pool'] > T.welt.lage.ms && !M(T).bereit['h-eimer-pool']); assert.ok(!K.gilt(REG.punkte.get(id).wenn, T.welt.kontext()));
  const A = neu(), k = A.welt.kontext(); zu(A, id); waehle(A, 'Jetzt schon umwerfen'); assert.equal(S(A).akte.at(-1).was, 'Eimer mit Poolwasser umgeworfen'); A.welt.zu(); A.vor(31); assert.ok(K.gilt(REG.punkte.get(id).wenn, A.welt.kontext()), 'steht wieder'); assert.ok(k);
});

test('Auf der Flucht zeigen Zeichen, was hilft: Verstecke und Umwerfbares sehen verschieden aus, ohne Jagd ist nichts davon zu sehen', () => {
  const schicht = SCHICHTEN.find(x => x.id === 'fahndung'), farben = new Set(), g = new Proxy({}, { set: (o, k, v) => { o[k] = v; if (k === 'fillStyle') farben.add(v); return true; }, get: (o, k) => o[k] ?? (() => {}) });
  const T = neu(); stell(T, 'out', 50, 100); let echt = 1000; const c = () => ({ L: T.welt.lage, t: 0, echt: (echt += 1000), view: { x0: 0, y0: 0, x1: 220, y1: 200 }, TILE: 32, US: 1, karte: 'out', s: S(T), u: T.v.st.units[0], v: T.v, W: T.welt.figuren, kx: () => T.welt.kontext() });
  schicht.kronen(g, c()); assert.equal(farben.size, 0); T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); schicht.kronen(g, c()); assert.ok(farben.has('#3E9B4F') && farben.has('#E8862E'));
});

test('„Rennen!“ ist eine echte Jagd: gefasst heißt Vermerk und Rauswurf, aber kein Verhör; entkommen heißt entwischt', () => {
  for (const faengt of [true, false]) {
    const T = neu({ rng: () => 0.99 }); T.welt.stelle({ zeit: '11:00' }); let p = null; for (const z of ['11:00', '09:00', '14:30', '16:00', '10:00']) { T.welt.stelle({ zeit: z }); stell(T, 'out', 77, 57); p = figAn(T, 'entdecken-ortega'); if (p?.karte === 'personal' && !p.geht) break; }
    const N = erreichbar('personal'), q = [[1, 0], [-1, 0], [2, 0], [0, 1], [-2, 0]].map(([a, b]) => [Math.floor(p.x + a), Math.floor(p.y + b)]).find(([x, y]) => N.frei(x, y)); stell(T, 'personal', q[0], q[1]); laufe(T, 6); assert.ok(T.welt.blatt?.wahl?.some(o => o.text === 'Rennen!'), T.welt.blatt?.text);
    waehle(T, 'Rennen!'); T.welt.takt(16); assert.ok(T.welt.jagd, 'es wird gerannt'); assert.equal(T.welt.jagd.leute[0].fig.def.id, T.welt.jagd.leute[0].fig.def.id);
    if (faengt) { laufe(T, 20); assert.equal(S(T).zaehler.gefasst, 1); assert.ok(!M(T).haft, 'kein Verhör wegen einer Runde im Gang'); assert.ok(T.e.versetzt.length, 'aber hinaus'); }
    else { stell(T, 'out', 60, 190); laufe(T, 1); stell(T, 'out', 60, 90); laufe(T, 40); assert.equal(S(T).zaehler['entdecken-entwischt'], 1); assert.ok(!M(T).haft); }
  }
});

test('Die drei Räume: Monitorwand nennt die Wachen, Fehlalarm und Akte, Beweismittel und Stempel senken die Fahndung, die Weste tarnt', () => {
  const T = neu({ rng: () => 0 }), auf = () => { S(T).zust[GEDULDET] = T.welt.lage.ms + 9e6; T.welt.takt(16); }; auf();
  const k = T.welt.kontext(); k.zeuge = () => ({ id: 'gaeste-kellner' }); K.wirke({ tat: { was: 'Melone entführt', schwere: 20 } }, k); K.wirke({ tat: { was: 'Zweite Melone', schwere: 20 } }, k); K.wirke({ tat: { was: 'Dritte Melone', schwere: 20 } }, k); assert.equal(wert(T, 'christian'), 60);
  zu(T, f('monitorwand')); assert.match(T.welt.blatt.text, /Security.*:/); waehle(T, 'Kamera drei auf den Himmel drehen'); assert.ok(zust(T, f('blinde-kamera'))); auf();
  zu(T, f('beweiskuehlschrank')); assert.match(T.welt.blatt.text, /Dritte Melone|Überwachungskamera/); const n = S(T).akte.length; waehle(T, 'Das Beweismittel aufessen'); assert.equal(S(T).akte.length, n - 1); assert.match(T.welt.blatt.text, /Es war Käse/); auf();
  zu(T, f('stempel')); const v = wert(T, 'christian'); waehle(T, 'Stempeln'); assert.ok(wert(T, 'christian') < v - 15); auf();
  zu(T, f('spinde')); waehle(T, 'Weste ausleihen'); assert.ok(K.hat(S(T), f('weste')) && REG.dinge.get(f('weste')).tags.includes('diebesgut')); auf();
  zu(T, f('funkgeraet')); waehle(T, /Fehlalarm/); assert.ok(zust(T, f('fehlalarm'))); auf();
  zu(T, f('aktenschrank')); assert.match(T.welt.blatt.text, /Melone.*gesehen von/); waehle(T, 'Die eigene Akte mitnehmen'); assert.ok(K.hat(S(T), f('akte')));
  const D = REG.dinge.get(f('akte')).benutzen; assert.ok(!K.gilt(D.wenn, T.welt.kontext()), 'nicht im Personalbereich'); stell(T, 'out', 60, 60); assert.ok(K.gilt(D.wenn, T.welt.kontext())); setze(T, 60); K.wirke(D.wirkung, T.welt.kontext()); assert.ok(!K.hat(S(T), f('akte')) && !S(T).akte.some(x => x.zeuge) && Math.round(wert(T, 'christian')) === 15);
  assert.match(HINWEISE.funk(T.welt.kontext()), /Señora Falcó/); assert.ok(![...REG.punkte.values()].some(p => p.paket === 'fahndung' && p.platz === 'safe'), 'der Tresor gehört dem Paket coup');
});

test('Der eigene Teil im Spielstand übersteht Müll und bleibt klein', () => {
  const { clean } = REG.pakete.get('fahndung'); for (const m of [null, 3, [], { haft: 5, bild: { wer: 7 }, merk: { a: 1 }, um: 'x' }, { haft: { wen: ['viktor'], schritt: 'quatsch' } }]) assert.doesNotThrow(() => clean(m));
  const T = neu(); setze(T, 50); K.wirke({ loese: f('gegenueberstellung') }, T.welt.kontext()); assert.ok(S(T).eigen[f('gegenueberstellung')]); naechsterTag(T); naechsterTag(T); assert.equal(S(T).eigen[f('gegenueberstellung')], undefined, 'der Lauf von vorgestern ist weg, wie beim Laden');
  Object.assign(M(T).um, { 'h-koffer': T.welt.lage.ms + 0.2856 }); T.vor(5); assert.deepEqual(clean(JSON.parse(JSON.stringify(M(T)))), JSON.parse(JSON.stringify(M(T))));
});
