// Paket sicherheit: Die Familie greift ein. Funk, Vorentscheid, Antwort vor Ort, Mithelfen, die Plätze der Zentrale, und was davon am nächsten Tag noch zu sehen ist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { REG, cleanStand, rede, waehle } from '../../js/ibiza/kern.js';
import { park, licht } from '../../js/park/simwelt.js';
import { ARTEN, FRAGEN, faelle, fall, frageZu, entscheide, fach, gestern, clean, jetzt } from '../../js/park/sicherheit/lage.js';
import { nachtag, szene, schauplatz, HELI, PLAETZE, SAMMEL, TORE } from '../../js/park/sicherheit/szene.js';
import { aufWeg } from '../../js/ibiza/figuren.js';
import { spiel, stand, gestellt, ort, laengs } from '../../js/park/sicherheit/buehne.js';
import { helfbar, lagebericht } from '../../js/park/sicherheit/funk.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { PARK } from '../../js/park/daten.gen.js';
import { besatzung, punkte, wand, maleWand, planEbenen } from '../../js/park/sicherheit/zentrale.js';
import { VORRAT } from '../../js/park/sicherheit/figuren.js';
import { drohnen, takt as fliege, fliegt, sieht } from '../../js/park/sicherheit/drohnen.js';
import bild, { flug } from '../../js/park/sicherheit/bild.js';

// Alle Testwelten teilen sich eine Uhr: versatz 0 stellt sie zurück, damit jede am selben Tag beginnt, egal wie lange die vorige lief
const welt = (zeit = '10:00', at = [], tag = null) => { const T = testWelt({ wetter: 'schoen' }); T.v = T.view(...at); T.welt.stelle({ versatz: 0 }); T.welt.stelle({ zeit, ...(tag && { tag }) }); T.vor(1); T.vor(1); return T; };
const bahnMit = passt => { for (const tag of ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so']) for (const zeit of ['10:00', '12:00', '14:00', '16:00']) { const T = welt(zeit, [], tag), f = los(T, 'bahn'); if (passt(f)) return [T, f]; } throw new Error('kein passender Bahnstillstand'); };
const K = T => T.welt.kontext(), los = (T, art, w = {}) => { const r = park(K(T)).befehl('sicherheit', { art: 'ausloesen', ablauf: art, ...w }); assert.ok(r.ok, `${art}: ${r.text}`); T.vor(0.2); return fall(K(T), art); };
const zuEnde = (T, id, max = 300) => { for (let i = 0; i < max; i++) { T.vor(1); const a = fach(T.e.save).akten.find(x => x.id === id); if (a) return a; } throw new Error('läuft noch'); };
const texte = T => T.welt.blatt?.wahl.map(o => o.text) ?? [], tippe = (T, t) => { const i = T.welt.blatt.wahl.findIndex(o => typeof t === 'string' ? o.text === t : t.test(o.text)); assert.ok(i >= 0, `„${t}“ fehlt: ${texte(T).join(' | ')}`); T.welt.waehle(i); };

// Bis zum Ende gehen, auch durch Türen auf eine andere Karte
const ankommen = T => { for (let i = 0; i < 1600 && T.welt.reise; i++) { const n = T.e.versetzt.length; T.welt.takt(250); if (T.e.versetzt.length > n) { const o = T.e.versetzt.at(-1); T.v = T.view(o.karte, o.x, o.y, 1); } } assert.ok(!T.welt.reise, 'kommt an'); T.vor(0.1); T.welt.takt(300); T.welt.takt(300); };
const alle = (T, id) => { const u = K(T).stehen()[0]; return gestellt().filter(q => q.fall === id).map(q => { const p = ort(q.fig, T.welt.lage); return p && { ...q, was: q.key.slice(id.length + 1), weg: Math.hypot(p.x - u[0], p.y - u[1]), x: p.x, y: p.y, karte: T.v.karte ?? p.karte }; }).filter(Boolean); };

test('Jede Wahl jeder Frage: vorher gesagt, kommt sie in der Simulation an, sobald die Frage dran ist', () => {
  let n = 0;
  for (const art of ARTEN) for (const [schritt, Q] of Object.entries(FRAGEN[art])) for (const [wahl] of Q.optionen) {
    if (['zuege', 'ausloesen', 'freigabe', 'danach'].includes(schritt)) continue; // kommen nur unter Umständen: nächster Test
    let T, f; if (wahl === 'neustart') [T, f] = bahnMit(q => q.d.befund !== 'defekt'); /* mit kaputter Bremse gibt es keinen Neustart */ else { T = welt(); f = los(T, art, art === 'raeumung' ? { echt: true } : {}); }
    const r = entscheide(K(T), f, schritt, wahl); assert.ok(r.ok && r.text, `${art}/${schritt}/${wahl}: ${r.text}`);
    let kam = null; for (let i = 0; i < 160 && kam == null; i++) { T.vor(1); const g = fall(K(T), f.id); kam = g ? g.wahl[schritt] ?? null : fach(T.e.save).akten.find(a => a.id === f.id)?.wahl[schritt] ?? ''; }
    assert.equal(kam, wahl, `${art}/${schritt}`); assert.ok(!T.e.gesagt.some(t => t.includes('Das geht hier nicht')), `${art}/${schritt}/${wahl}`); n++;
  }
  assert.ok(n >= 25, `${n} Entscheidungen angekommen`);
});

test('Eine Wahl, die es in diesem Fall nicht gibt: Neustart mit kaputter Bremse wird abgelehnt und gesagt, es kommt die Treppe', () => {
  const [T, f] = bahnMit(q => q.d.befund === 'defekt'); entscheide(K(T), f, 'weiter', 'neustart'); assert.equal(zuEnde(T, f.id).wahl.weiter, 'evakuierung'); assert.ok(T.e.gesagt.some(t => t.includes('Das geht hier nicht')));
});

test('Fragen, die nur unter Umständen kommen: Räumung ganz oder nur eine Welt, Züge beim Stromausfall, Freigabe nach dem Gewitter, wieder öffnen', () => {
  for (const wahl of ['raeumen', 'bereich']) {
    const T = welt(), f = los(T, 'raeumung', { echt: true }); entscheide(K(T), f, 'ausloesen', wahl); let tore = 0, rot = false, posten = 0, offenBeiRot = true;
    const a = (() => { for (let i = 0; i < 160; i++) { T.vor(1); const k = K(T), S = park(k).lies('sicherheit'), z = S.tore.filter(t => t.zu).length; if (z > tore) { tore = z; posten = spiel(k, k.l, k.s).leute.filter(q => q.key.startsWith('tor')).length; } rot ||= S.alarmstufe === 'rot'; if (S.alarmstufe === 'rot' && S.ablaeufe.some(q => q.id === f.id) && z) offenBeiRot = false; const x = fach(T.e.save).akten.find(q => q.id === f.id); if (x) return x; } })();
    assert.equal(a.wahl.ausloesen, wahl); assert.ok(rot, wahl); assert.equal(a.wahl.danach, 'oeffnen'); // „bereich“ kostet vier Minuten, dann verlangt die Feuerwehr doch alles
    if (wahl === 'bereich') assert.ok(tore >= 2 && posten === tore * 2, `${tore} Tore zu, ${posten} Posten`); else assert.equal(tore, 0);
    assert.equal(offenBeiRot, true, 'bei Rot sind alle Tore offen');
  }
  for (const wahl of ['evakuieren', 'warten']) {
    const T = welt(), f = los(T, 'strom', { ausMin: 60 }); let treppe = false; entscheide(K(T), f, 'zuege', wahl);
    const a = (() => { for (let i = 0; i < 160; i++) { T.vor(1); const k = K(T); treppe ||= spiel(k, k.l, k.s).dinge.some(o => o.form === 'treppe'); const x = fach(T.e.save).akten.find(q => q.id === f.id); if (x) return x; } })();
    assert.equal(a.wahl.zuege, wahl); assert.equal(treppe, wahl === 'evakuieren');
  }
  const G = welt(), g = los(G, 'gewitter'); assert.equal(zuEnde(G, g.id).wahl.freigabe, 'freigeben');
});

test('Funk: Knopf erscheint mit dem Störfall, das Gespräch fragt, die Antwort gilt, danach heißt er nur noch „Funk“; ohne Störfall ist er weg', () => {
  const T = welt(); assert.deepEqual(T.welt.knoepfe().filter(b => b.id.startsWith('sicherheit')), []);
  const f = los(T, 'gasse'); assert.deepEqual(T.welt.knoepfe().map(b => b.name).filter(n => /Funk/.test(n)), ['Funk: entscheiden']);
  T.welt.knopf('sicherheit-entscheiden'); assert.match(T.welt.blatt.text, /Schritt \d+ von \d+.*entscheiden/s); assert.ok(texte(T).includes('Umleiten') && texte(T).includes('Abwarten') && texte(T).includes('Wir kommen hin.'), texte(T).join());
  tippe(T, 'Umleiten'); assert.match(T.welt.blatt.text, /Schilder hin/); T.welt.weiter?.(); T.welt.zu();
  T.vor(1); assert.deepEqual(T.welt.knoepfe().map(b => b.name).filter(n => /Funk/.test(n)), ['Funk']); T.welt.knopf('sicherheit-funk'); assert.ok(!texte(T).includes('Umleiten')); T.welt.zu();
  T.vor(3); assert.equal(fall(K(T), f.id).wahl.umleiten, 'umleitung'); const a = zuEnde(T, f.id); assert.equal(a.wahl.umleiten, 'umleitung'); assert.ok(T.e.gesagt.some(t => /Der Knopf „Funk“/.test(t)), 'der Knopf wird einmal erklärt');
});

test('Funk: Die Frage steht im Gespräch genau einmal, in jedem Schritt aller neun Abläufe, und offen ist sie als „Jetzt entscheiden“ zu erkennen', () => {
  let offen = 0;
  for (const art of ARTEN) { const T = welt(), f = los(T, art, art === 'raeumung' ? { echt: true } : {}); let vor = '';
    for (let i = 0; i < 240; i++) { const g = fall(K(T), f.id); if (!g) break; const q = frageZu(K(T), g), t = lagebericht(K(T), g); if (q) assert.equal(t.split(q.frage).length, 2, `${art}/${g.schritt}: ${t}`); if (q?.offen) { assert.match(t, /Jetzt entscheiden/); if (vor !== g.schritt) offen++; } vor = g.schritt; T.vor(0.5); } }
  assert.ok(offen >= 12, `${offen} offene Fragen`);
});

test('Funk: „Wir kommen hin“ führt bei allen neun zum Geschehen: Am Ziel stehen Leute dieses Störfalls, nie nur die Zentrale', () => {
  for (const art of ARTEN) for (const at of [['park', 215.5, 280.5], ['park-gaenge', 254.5, 196.5]]) {
    const T = welt('10:00', at), f = los(T, art, art === 'raeumung' ? { echt: true } : {}); T.welt.knopf(T.welt.knoepfe().find(b => b.id.startsWith('sicherheit')).id);
    for (let i = 0; i < 4 && !T.welt.blatt.text.startsWith(f.name); i++) tippe(T, /^Was ist mit/); tippe(T, 'Wir kommen hin.'); assert.ok(T.welt.reise, art);
    const z = T.welt.reise.legs.at(-1); assert.equal(z.karte, ['rohrbruch', 'kaelte'].includes(art) ? 'park-gaenge' : 'park', art); ankommen(T);
    const da = alle(T, f.id).filter(q => q.weg < 10); assert.ok(da.length >= 1, `${art} ab ${at[0]}: am Ziel ${z.x1}, ${z.y1} steht niemand, Schritt ${fall(K(T), f.id)?.schritt ?? 'vorbei'}`);
  }
});

test('Schauplatz: Das Gewitter ist auf dem nächsten Platz, dann in der nächsten Halle; zum Kind geht man, solange man es noch antrifft, sonst zum Infopunkt; die Räumung ist am Sammelplatz', () => {
  const T = welt(), g = los(T, 'gewitter'), nah = (p, l) => l.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 3);
  for (const p of PLAETZE) { const z = schauplatz(g, { x: p.x + 5, y: p.y }); assert.ok(Math.hypot(z.x - p.x, z.y - p.y) < 3); assert.ok(!nah(schauplatz({ ...g, schritt: 'leiten' }, p), PLAETZE)); }
  const U = welt(), c = los(U, 'kind'); for (let i = 0; i < 40 && fall(K(U), c.id).schritt !== 'schicken'; i++) U.vor(0.5); const f = fall(K(U), c.id), kind = szene(f, { um: jetzt(U.welt.lage, U.e.save), frei: o => o }).leute.find(q => q.key.endsWith(':kind')), a = schauplatz(f, { x: kind.x + 20, y: kind.y }), b = schauplatz(f, { x: kind.x + 150, y: kind.y });
  U.v = U.view('park', Math.floor(a.x) + 0.5, Math.floor(a.y) + 1.5); U.welt.knopf(U.welt.knoepfe().find(q => q.id.startsWith('sicherheit')).id); assert.ok(U.welt.blatt.text.startsWith(f.name) && !texte(U).includes('Wir kommen hin.'), 'wer schon da ist, muss nicht hin'); U.welt.zu();
  assert.ok(Math.hypot(a.x - kind.x, a.y - kind.y) < 3); assert.ok(Math.hypot(b.x - kind.x, b.y - kind.y) > 3 && Math.hypot(b.x - f.ort.x, b.y - f.ort.y) < 8);
  const V = welt(), r = los(V, 'raeumung', { echt: true }); assert.ok(nah(schauplatz({ ...r, schritt: 'raeumung', d: { ...r.d, geraeumt: true } }, r.ort), SAMMEL)); assert.ok(!nah(schauplatz(r, r.ort), SAMMEL));
});

test('Vor Ort: Wer zuständig ist, fragt und nimmt die Antwort; wer hilft, verändert das Bild', () => {
  const T = welt(), f0 = los(T, 'gasse'), P = f0.ort; T.view(P.karte, Math.floor(P.x) + 0.5, Math.floor(P.y) + 0.5); let geholfen = false, gefragt = false;
  for (let i = 0; i < 60 && fall(K(T), f0.id); i++) {
    T.vor(0.5); T.welt.takt(300); const W = T.welt.figuren, da = W.figs.filter(q => q.def.paket === 'sicherheit' && q.lokal);
    const wer = da.find(q => /dienst|zivil/.test(q.def.id)); if (!wer) continue;
    T.welt.sprich(wer.def.id); assert.ok(T.welt.blatt.text.length > 20); gefragt = true;
    const h = texte(T).find(t => t === 'Den Umweg zeigen'); if (h && !geholfen) { tippe(T, h); assert.equal(T.welt.akt?.id, 'sicherheit-hilfe-gasse'); for (let j = 0; j < 80 && T.welt.akt; j++) T.welt.takt(500); geholfen = !!fach(T.e.save).hilfe[f0.id] || fach(T.e.save).akten.some(a => a.hilfe); }
    T.welt.zu();
  }
  assert.ok(gefragt && geholfen); assert.equal(T.e.save.zaehler['sicherheit-geholfen'], 1);
});

// Wen man anspricht, um zu helfen, und wie die Wahl heißt
const HAND = { kind: ['kind', 'Bei dem Kind bleiben'], bahn: [/^(wartet|raus)\d$/, 'Decken und Tee verteilen'], medizin: [/^(s0|defi|helfer|patient|g\d)$/, 'Platz schaffen'], gewitter: [/^p\dg\d$/, 'Gäste in die Halle führen'], strom: [/^(d\d|p\dg\d)$/, 'Mit Licht vorangehen'], rohrbruch: ['t0', 'Wasser hinausschieben'], kaelte: ['t0', 'Werkzeug anreichen'], gasse: [/^g\d+$/, 'Den Umweg zeigen'], raeumung: [/^s\d(g\d)?$/, 'Am Sammelplatz mitzählen'] };
const ist = (was, q) => (typeof q === 'string' ? was === q : q.test(was));

test('Mithelfen: Alle neun lassen sich vor Ort antippen, laufen bis zum Ende und stehen in der Akte', () => {
  for (const art of ARTEN) {
    const T = welt(), f = los(T, art, art === 'raeumung' ? { echt: true } : {}), [wer, text] = HAND[art]; let fertig = false;
    if (art === 'raeumung') entscheide(K(T), f, 'erkunden', 'raeumen');
    for (let i = 0; i < 160 && fall(K(T), f.id) && !fertig; i++) {
      const g = fall(K(T), f.id), k = K(T), q = spiel(k, k.l, k.s).leute.find(x => x.fall === f.id && ist(x.key.slice(f.id.length + 1), wer)); if (!q) { T.vor(0.5); continue; }
      T.v = T.view(q.karte, Math.floor(q.x) + 0.5, Math.floor(q.y) + 1.5, 1); T.welt.takt(300); T.welt.takt(300);
      const fig = alle(T, f.id).filter(x => ist(x.was, wer)).sort((a, b) => a.weg - b.weg)[0]; if (!fig || fig.weg > 9) { T.vor(0.5); continue; }
      T.welt.sprich(fig.id); if (!texte(T).includes(text)) { T.welt.zu(); T.vor(0.5); continue; }
      tippe(T, text); assert.equal(T.welt.akt?.id, `sicherheit-hilfe-${art}`, `${art}/${g.schritt}`); for (let j = 0; j < 80 && T.welt.akt; j++) T.welt.takt(500); assert.ok(!T.welt.akt, art); fertig = !!fach(T.e.save).hilfe[f.id];
    }
    assert.ok(fertig, `${art}: „${text}“ kam nie zustande`); assert.equal(T.e.save.zaehler['sicherheit-geholfen'], 1); T.welt.zu();
    if (fall(K(T), f.id)) assert.equal(helfbar(K(T), fall(K(T), f.id)), false, 'nur einmal je Störfall'); assert.equal(zuEnde(T, f.id).hilfe, true, art);
    const A = REG.aktivitaeten.get(`sicherheit-hilfe-${art}`); assert.ok(A.fertig && A.umzug);
  }
});

test('Mithelfen: Wer woanders Dienst hat, bietet nichts an, was man dort nicht tun kann', () => {
  const nie = (T, f, text, wo) => { const l = alle(T, f.id); assert.ok(l.length, `${wo}: niemand da`); assert.equal(helfbar(K(T), fall(K(T), f.id)), false, wo); for (const q of l.filter(x => x.weg < 12)) { T.welt.sprich(q.id); assert.ok(!texte(T).includes(text), `${wo}: ${q.was} bietet „${text}“ an`); T.welt.zu(); } };
  const hin = (T, x, y, karte = 'park') => { T.v = T.view(karte, Math.floor(x) + 0.5, Math.floor(y) + 0.5, 1); T.welt.takt(300); T.welt.takt(300); };
  { const T = welt(), f = los(T, 'kind'); for (let i = 0; i < 40 && fall(K(T), f.id).schritt !== 'schicken'; i++) T.vor(0.5); hin(T, f.ort.x, f.ort.y + 2); nie(T, f, HAND.kind[1], 'Eltern am Infopunkt'); }
  { const T = welt(), f = los(T, 'medizin', { befund: 'kritisch' }); entscheide(K(T), f, 'transport', 'luftrettung'); for (let i = 0; i < 60 && fall(K(T), f.id).schritt !== 'luftrettung'; i++) T.vor(0.5); hin(T, HELI.x, HELI.y + 10); nie(T, f, HAND.medizin[1], 'Feuerwehr am Landeplatz'); }
  { const T = welt(), f = los(T, 'raeumung', { echt: true }); entscheide(K(T), f, 'erkunden', 'raeumen'); for (let i = 0; i < 60 && fall(K(T), f.id).schritt !== 'raeumung'; i++) T.vor(0.5); hin(T, f.ort.x, f.ort.y + 2); nie(T, f, HAND.raeumung[1], 'Löschzug am Haus'); }
  { const T = welt(), f = los(T, 'kaelte'); for (let i = 0; i < 60 && fall(K(T), f.id).schritt !== 'reparatur'; i++) T.vor(0.5); const k = K(T), q = spiel(k, k.l, k.s).leute.find(x => x.fall === f.id && x.karte !== 'park-gaenge'); assert.ok(q); hin(T, q.x, q.y + 1, q.karte); nie(T, f, HAND.kaelte[1], 'Thermometer in der Halle'); }
});

test('Hubschrauber: kommt zur Minute der Landung, steht, fliegt wieder; dazu Löschzug und zweiter Rettungswagen am Landeplatz', () => {
  const T = welt(), f0 = los(T, 'medizin', { befund: 'kritisch' }); entscheide(K(T), f0, 'transport', 'luftrettung'); let heli = 0, unten = 0, lf = 0;
  for (let i = 0; i < 200 && fall(K(T), f0.id); i++) { T.vor(0.5); const k = K(T), S = spiel(k, k.l, k.s), h = S.fahrten.find(o => o.form === 'heli'); lf += S.fahrten.some(o => o.form === 'feuerwehr'); if (h) { const q = flug(h, S.um); if (q) { heli++; if (q.hoch === 0) { unten++; assert.ok(Math.abs(h.x - HELI.x) < 0.1); } } } }
  assert.ok(heli > unten && unten >= 4 && lf >= 4, `${heli} Bilder in der Luft oder am Boden, ${unten} am Boden, ${lf} mit Löschzug`);
  assert.equal(flug({ landung: 10, ab: 15 }, 5), null); assert.equal(flug({ landung: 10, ab: 15 }, 20), null);
});

test('Landeplatz: Wer im Kreis steht, wird von der Feuerwehr hinausgebracht, bevor der Hubschrauber unten ist; bei Alarmstufe Rot nimmt einen der Sicherheitsdienst mit', () => {
  const T = welt('14:00', ['park', 430.5, 376.5]), f = los(T, 'medizin', { befund: 'kritisch' }); entscheide(K(T), f, 'transport', 'luftrettung'); let vor = null;
  for (let i = 0; i < 400 && fall(K(T), f.id) && !T.v.ging.length; i++) { T.vor(0.1); T.welt.takt(300); if (T.welt.blatt) { vor = fall(K(T), f.id).d.landung - jetzt(T.welt.lage, T.e.save); assert.match(T.welt.blatt.text, /hinter die Absperrung/); tippe(T, 'Wir gehen mit.'); } }
  assert.ok(vor > 0, `${vor} Minuten vor der Landung`); assert.ok(Math.hypot(T.v.u.x - HELI.x, T.v.u.y - HELI.y) > 8.5, 'steht hinter der Absperrung');
  const U = welt('14:00', ['park', PLAETZE[0].x, PLAETZE[0].y]), g = los(U, 'raeumung', { echt: true }); entscheide(K(U), g, 'ausloesen', 'raeumen'); let satz = '';
  for (let i = 0; i < 900 && fall(K(U), g.id) && !satz; i++) { U.vor(0.1); U.welt.takt(300); if (U.welt.blatt) { satz = U.welt.blatt.text; tippe(U, 'Wir gehen mit.'); } }
  assert.match(satz, /Alarmstufe Rot/); U.vor(0.1); assert.ok(SAMMEL.some(p => Math.hypot(p.x - U.v.u.x, p.y - U.v.u.y) < 4), 'steht am Sammelplatz');
});

test('Wagen halten vor der Familie an und fahren weiter, wenn sie Platz macht', () => {
  const T = welt('14:00', ['park', 440.5, 372.5]), f = los(T, 'medizin', { befund: 'kritisch' }); entscheide(K(T), f, 'transport', 'notarzt'); T.v = T.view('park', f.ort.x, f.ort.y); let gewartet = 0, danach = 0, steht = null;
  for (let i = 0; i < 900 && fall(K(T), f.id) && danach < 9; i++) {
    T.welt.takt(300); const o = stand.fahrten.find(q => q.form === 'notarzt'); if (!o) continue;
    if (!steht && o.faehrt && o.w.len - o.s > 8) { const q = aufWeg(o.w, Math.min(1, (o.s + 5) / o.w.len)); [T.v.u.x, T.v.u.y] = q; steht = q; }
    if (o.wartet) { gewartet++; assert.ok(Math.hypot(o.px - T.v.u.x, o.py - T.v.u.y) > 0.8, 'hält davor'); if (gewartet === 8) { T.v.u.x += 9; T.v.u.y += 9; } } else if (gewartet) danach++;
  }
  assert.ok(gewartet >= 8 && danach > 3, `${gewartet} Takte gewartet, danach ${danach} gefahren`);
});

test('Am Tag danach: Zu jeder Art und jeder Wahl steht jemand am Ort und sagt etwas Eigenes; gutes und schlechtes Ende unterscheiden sich', () => {
  const T = welt();
  for (const art of ARTEN) {
    const f = los(T, art, art === 'raeumung' ? { echt: true } : {}), saetze = new Set();
    for (const Q of Object.entries(FRAGEN[art])) for (const o of Q[1].optionen) for (const urteil of ['sauber', 'holprig', 'verschleppt']) for (const extra of [{}, { evakuiert: true }, { geraeumt: true }, { echt: false }]) {
      const N = nachtag({ id: 'a9', art, name: f.name, ort: f.ort, wahl: { [Q[0]]: o[0] }, d: { bahn: f.d.bahn ?? null, ...extra }, urteil, hilfe: false });
      assert.ok(N.leute.length >= 1, art); for (const q of N.leute) { assert.ok(VORRAT[q.rolle] && q.satz && q.tut && !/undefined/.test(q.satz + q.tut), `${art}: ${q.rolle} „${q.satz}“`); saetze.add(q.satz); }
    }
    assert.ok(saetze.size >= 2, `${art}: ${saetze.size} verschiedene Sätze`); T.vor(0.1);
  }
});

test('Über Nacht: Die Akte bleibt im Spielstand, am nächsten Tag stehen die Leute wirklich da und lassen sich ansprechen, am übernächsten nicht mehr', () => {
  const T = welt('14:00'), f = los(T, 'gasse'); entscheide(K(T), f, 'umleiten', 'umleitung'); const a = zuEnde(T, f.id); T.e.save = cleanStand(JSON.parse(JSON.stringify(T.e.save))); assert.ok(fach(T.e.save).akten.some(x => x.id === a.id));
  const tag = T.welt.lage.tag; for (let i = 0; i < 1600 && !(T.welt.lage.tag === tag + 1 && T.welt.lage.min > 600); i++) T.vor(1);
  assert.ok(gestern(T.welt.lage, T.e.save).some(x => x.id === a.id)); const o = a.ort; T.view(o.karte, Math.floor(o.x) + 0.5, Math.floor(o.y) + 0.5); T.vor(0.1); T.welt.takt(300);
  const k = K(T), S = spiel(k, k.l, k.s), q = S.leute.find(x => x.key.startsWith(`g${a.id}:`)); assert.ok(q, 'jemand vom Tag davor'); const fig = T.welt.figuren.figs.find(x => x.lokal && x.def.id.startsWith('sicherheit-') && x.lokal.p.e.tut === q.tut); assert.ok(fig); T.welt.sprich(fig.def.id); assert.equal(T.welt.blatt.text, q.satz); T.welt.zu();
  for (let i = 0; i < 1500 && T.welt.lage.tag !== tag + 2; i++) T.vor(1); for (let i = 0; i < 400; i++) T.vor(1); assert.ok(!gestern(T.welt.lage, T.e.save).some(x => x.id === a.id));
});

test('Zentrale: Alle fünf Plätze sind rund um die Uhr besetzt, jeder Knopf tut etwas, und draußen sieht man es', () => {
  const T = welt('10:00', ['park-gaenge', 254.5, 196.5]);
  for (const was of ['schichtleitung', 'kamera', 'funk', 'attraktionen', 'eingaenge']) for (const n of ['', '-nacht']) assert.ok(REG.figuren.get(`sicherheit-pult-${was}${n}`), was);
  const S = () => park(K(T)).lies('sicherheit'), geh = (id, ...l) => { T.welt.sprich(`sicherheit-pult-${id}`); for (const t of l) tippe(T, t); const x = T.welt.blatt?.text; T.welt.zu(); return x; };
  geh('schichtleitung', 'Alarmstufe Gelb.'); assert.equal(S().alarmstufe, 'gelb'); geh('schichtleitung', 'Zurück auf Grün.'); assert.equal(S().alarmstufe, 'gruen');
  geh('eingaenge', /Eingang und Maschinen: zu/); assert.ok(S().tore[0].zu); { const k = K(T), q = spiel(k, k.l, k.s); assert.ok(q.dinge.some(o => o.form === 'absperrung') && q.leute.filter(o => o.key.startsWith('tor0:')).length === 2, 'am geschlossenen Tor stehen Absperrung und Posten'); } geh('eingaenge', 'Alle Tore auf.'); assert.ok(!S().tore.some(t => t.zu));
  assert.match(geh('kamera', 'Streife zum Hansaplatz.'), /unterwegs/); { const k = K(T), q = spiel(k, k.l, k.s); assert.equal(q.leute.filter(o => o.fall === 'team-pr-hafen').length, 2, 'die Streife steht am Hansaplatz'); }
  geh('attraktionen', 'Eine bestimmte Bahn.', 'Volldampf: anhalten'); assert.ok(S().gestoppt.some(g => g.bahn === 'Volldampf')); geh('attraktionen', 'Alles wieder freigeben.'); assert.ok(!S().gestoppt.some(g => g.bahn === 'Volldampf'));
  geh('funk', 'Durchsage: Ponchos'); T.vor(0.1); for (let i = 0; i < 20; i++) T.welt.takt(500); assert.ok(T.e.gesagt.some(t => /Regenponchos/.test(t)));
  assert.match(geh('schichtleitung', 'Den ganzen Park räumen.', 'Nein. War nur eine Frage.'), /leise/); assert.ok(!fall(K(T), 'raeumung')); geh('schichtleitung', 'Den ganzen Park räumen.', 'Ja. Alarmstufe Rot.'); assert.ok(fall(K(T), 'raeumung')); assert.equal(S().alarmstufe, 'rot');
});

test('Lagewand: malt im Raum und im Blatt, zeigt Störfälle, Teams, Tore, Drohnen; Parkplan mit eigenen Ebenen', () => {
  const T = welt('10:00', ['park-gaenge', 254.5, 194.5]); los(T, 'gasse'); const D = wand(K(T)); assert.ok(D.faelle.length >= 1 && D.teams.length > 10 && D.tore.length === 6 && D.drohnen.length === 2);
  for (const s of [false, true]) maleWand(fakeG(), D, 0, 0, 640, 620, 500, s); maleWand(fakeG(), null, 0, 0, 10, 10);
  T.welt.punkt('sicherheit-lagewand'); assert.match(T.welt.blatt.text, /Überfüllte Gasse|1: /); assert.ok(texte(T).some(t => /entscheiden/.test(t))); tippe(T, 'Was war heute?'); assert.ok(T.welt.blatt.text.length > 10); T.welt.zu();
  assert.deepEqual(planEbenen('park', K(T)).map(e => e.id), ['sicherheit-jetzt', 'sicherheit-hilfe', 'sicherheit-sammel']); assert.equal(planEbenen('park', K(T))[1].punkte.length, 18); assert.deepEqual(planEbenen('park-kesselhaus', K(T)), []);
});

test('Drohnen: fliegen zum Störfall im Freien, melden nur, stehen bei Gewitter auf dem Dach', () => {
  const l = { min: 700, wetter: {} }, f = { id: 'a1', ort: { karte: 'park', x: 175, y: 111, name: 'Hansaplatz' } }; for (let i = 0; i < 400; i++) fliege(250, l, [f], i * 250);
  assert.ok(Math.hypot(drohnen.stand[0].x - 175, drohnen.stand[0].y - 111) < 10 && drohnen.stand[0].fall === 'a1' && drohnen.stand[1].fall === null);
  const g = { min: 700, wetter: { gewitter: true } }; assert.equal(fliegt(g), false); for (let i = 0; i < 400; i++) fliege(250, g, [f], i * 250); assert.ok(drohnen.stand.every(d => d.wo === 'Station' && !d.oben));
});

test('Drohnen: Über dem Störfall melden sie einmal, was das Wärmebild zeigt; ohne Strom auf dem Dach startet keine, und wer oben ist, kommt heim', () => {
  const l = { min: 700, wetter: {} };
  for (const art of ['kind', 'bahn', 'medizin', 'gasse', 'raeumung']) {
    const T = welt(), f = los(T, art, art === 'raeumung' ? { echt: true } : art === 'bahn' ? { bahn: 'Volldampf' } : {}); if (art === 'kind') for (let i = 0; i < 40 && fall(K(T), f.id).schritt !== 'schicken'; i++) T.vor(0.5); const g = fall(K(T), f.id), satz = sieht(g); assert.ok(satz && !/undefined/.test(satz), art);
    const l1 = []; for (let i = 0; i < 400; i++) l1.push(...fliege(250, l, [g], i * 250)); assert.equal(l1.length, 1, art); assert.ok(l1[0].includes(g.name) && l1[0].includes(satz), l1[0]); if (art === 'medizin') assert.doesNotMatch(satz, /Herz|Befund|Patient/);
    fliege(16, l, [], 0);
  }
  assert.equal(sieht({ art: 'bahn', schritt: 'technik', d: { bahn: 'Die Schmugglergrotte', stelleNr: 0 } }), null, 'unter einem Dach sieht sie nichts, also sagt sie nichts');
  const f = { id: 'b1', art: 'gasse', name: 'Überfüllte Gasse', schritt: 'messung', d: {}, ort: { karte: 'park', x: 175, y: 111, name: 'Hansaplatz' } }; for (let i = 0; i < 400; i++) fliege(250, l, [], i * 250, false); assert.ok(drohnen.stand.every(d => !d.oben));
  const ohne = []; for (let i = 0; i < 400; i++) ohne.push(...fliege(250, l, [f], i * 250, false)); assert.deepEqual(ohne, []); assert.ok(drohnen.stand.every(d => d.wo === 'Station' && !d.oben));
  for (let i = 0; i < 20; i++) fliege(250, l, [f], i * 250); assert.ok(drohnen.stand[0].oben); for (let i = 0; i < 400; i++) fliege(250, l, [f, { ...f, id: 'b2', art: 'gewitter' }], i * 250); assert.ok(drohnen.stand.every(d => !d.oben), 'zieht ein Gewitter heran, sind sie schon unten'); for (let i = 0; i < 20; i++) fliege(250, l, [f], i * 250); for (let i = 0; i < 400; i++) fliege(250, l, [f], i * 250, false); assert.ok(drohnen.stand.every(d => !d.oben));
  // im Spiel: Die Meldung steht im Funk, die Pilotin wiederholt sie
  const T = welt('14:00'), g = los(T, 'gasse'); T.v = T.view('park', g.ort.x, g.ort.y + 3); for (let i = 0; i < 200 && !T.e.gesagt.some(t => /^Funk: Drohne/.test(t)); i++) T.welt.takt(250);
  const m = T.e.gesagt.filter(t => /^Funk: Drohne/.test(t)); assert.equal(m.length, 1); T.v = T.view('park-zentrale-og2', 14.5, 5.5); T.welt.takt(300); T.welt.sprich('betriebshof-pilot'); tippe(T, 'Was sehen sie gerade?'); assert.ok(T.welt.blatt.text.includes(sieht(fall(K(T), g.id))), T.welt.blatt.text);
});

test('Strom weg an einem Ort: Der Raum liegt im Notlicht, die Nachbarn nicht; kommt er bei Ausfall im Park zurück, ist es dort wieder hell', () => {
  const T = welt('19:00', ['park-kesselhaus', 6.5, 6.5]), f = los(T, 'strom', { ausMin: 60 }); let dunkel = 0, hell = 0;
  for (let i = 0; i < 40 && fall(K(T), f.id); i++) { T.vor(1); T.welt.takt(600); const st = licht(K(T), 'park-kesselhaus'), l = { sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, ohneStrom: false }, h = bild.hell(l, T.welt.lage, 'park-kesselhaus'), aus = bild.hell({ ...l, ohneStrom: true }, T.welt.lage, 'park-kesselhaus'); if (!st.strom) { dunkel++; assert.equal(h.ohneStrom, true); assert.equal(aus.ohneStrom, true); } else { hell++; assert.equal(h.ohneStrom, false); assert.equal(aus.ohneStrom, false); } }
  assert.ok(dunkel > 0 && hell > 0, `${dunkel} Minuten dunkel, ${hell} hell`);
});

test('Strom weg im Park: Unten hat jeder Raum sein eigenes Netz. Die Zentrale bleibt hell, der Flur davor liegt im Notlicht, wenn die Simulation es sagt', () => {
  const O = ORTE['park-gaenge.sicherheitszentrale'].rect, mitte = [(O[0] + O[2]) / 2, (O[1] + O[3]) / 2], G = ORTE['park-gaenge.kaeltezentrale'] ?? ORTE['park-gaenge.teillager-1'], flurDunkel = { n: 0 }, l = { sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, ohneStrom: false }; let zentrale = 0, licht0 = 0;
  const T = welt('19:30', ['park-gaenge', ...mitte]), f = los(T, 'strom', { ausMin: 60 }); assert.ok(G);
  for (let i = 0; i < 60 && fall(K(T), f.id); i++) {
    T.vor(0.5); T.welt.takt(600); const zS = licht(K(T), 'park-gaenge.sicherheitszentrale').strom, fS = licht(K(T), 'park-gaenge').strom, h = bild.hell(l, T.welt.lage, 'park-gaenge'); if (zS) { zentrale++; assert.equal(h.ohneStrom, false, `Zentrale dunkel in ${fall(K(T), f.id).schritt}`); } else assert.equal(h.ohneStrom, true);
    if (zS && !fS) { flurDunkel.n++; const g = fakeG(); let gemalt = 0; g.fillRect = () => { gemalt++; }; bild.kronen(g, { L: T.welt.lage, t: 0, echt: 0, view: { x0: O[0] - 8, y0: O[1] - 8, x1: O[2] + 8, y1: O[3] + 8 }, TILE: 32, karte: 'park-gaenge', s: T.e.save, hell: h, u: T.v.u, v: { img: () => null }, W: T.welt.figuren, kx: () => K(T) }); assert.ok(gemalt > 0, 'der Flur wird dunkel gemalt'); licht0++; }
  }
  assert.ok(zentrale > 20, `${zentrale} Takte in der hellen Zentrale`); assert.ok(flurDunkel.n > 0 && licht0 === flurDunkel.n, 'der Flur war dabei dunkel');
});

test('Rohrbruch: Das neue Rohr liegt längs im Gang auf dem Boden, nie in der Wand, an jedem Gangstück mit Wasserleitung und auch am Tag danach', () => {
  const T = welt('10:00', ['park-gaenge', 254.5, 196.5]), G = T.welt.figuren.N.G['park-gaenge'], n = { rohr: 0, danach: 0, stuecke: 0 };
  for (let s = 0; s < PARK.gaenge.stuecke.length; s++) {
    const r = park(K(T)).befehl('sicherheit', { art: 'ausloesen', ablauf: 'rohrbruch', stueck: s }); if (!r.ok) continue; T.vor(0.2); const f = faelle(K(T)).filter(x => x.art === 'rohrbruch').at(-1); if (!f) continue; n.stuecke++;
    const F = { ...f, schritt: 'reparatur', seit: jetzt(T.welt.lage, T.e.save), rest: 60, verlauf: ['sensor', 'ventile', 'sperren', 'umleitung', 'wann', 'reparatur'].map(id => ({ id, von: 0 })) }, S = szene(F, { um: F.seit, frei: o => o });
    const auf = (o0, was) => { const o = laengs(o0), [rx, ry] = o.richtung; assert.ok(Math.abs(Math.hypot(rx, ry) - 1) < 0.01); for (const d of [-1.4, 0, 1.4]) assert.ok(G.frei(o.x + rx * d, o.y + ry * d), `Stück ${s}, ${was}: ${o.x},${o.y} liegt bei ${d} in der Wand`); assert.ok(Math.hypot(o.x - o0.x, o.y - o0.y) < 4.6, `Stück ${s}, ${was}: nah an der Stelle`); };
    const o = S.dinge.find(q => q.form === 'rohr'); if (o) { auf(o, 'Reparatur'); n.rohr++; }
    const N = nachtag({ id: 'x', art: 'rohrbruch', name: '', ort: f.ort, wahl: { sperren: 'sperren', wann: 'jetzt' }, d: {}, urteil: 'sauber', hilfe: false }); for (const q of N.dinge.filter(q => q.form === 'rohr')) { auf(q, 'danach'); n.danach++; }
    for (let i = 0; i < 130 && fall(K(T), f.id); i++) T.vor(1);
  }
  assert.ok(n.stuecke >= 5 && n.rohr === n.stuecke && n.danach === n.stuecke, JSON.stringify(n));
});

test('Notfall mit Herzstillstand: Bis der Defibrillator geschockt hat, drückt jemand, der Koffer ist offen und keiner atmet; danach schlägt das Herz. Bei leichten Fällen bleibt er zu', () => {
  for (const befund of ['kritisch', 'ernst', 'leicht']) {
    const T = welt(), f0 = los(T, 'medizin', { befund }), sehen = new Map(); for (let i = 0; i < 80 && fall(K(T), f0.id); i++) { const f = fall(K(T), f0.id), k = K(T), l = spiel(k, k.l, k.s).leute.filter(q => q.fall === f.id), t = n => l.find(q => q.key.endsWith(`:${n}`))?.tut ?? ''; if (!sehen.has(f.schritt)) sehen.set(f.schritt, [t('patient'), t('helfer'), t('defi')]); T.vor(0.5); }
    const [p, h] = sehen.get('meldung'), v = sehen.get('versorgung'), d = [...sehen.values()].map(q => q[2]).join('|');
    if (befund === 'kritisch') { assert.doesNotMatch(p, /atmet/); assert.match(h, /drückt/); assert.match(sehen.get('sanitaeter')?.[2] || 'offen', /offen/); assert.match(v[2], /geschockt/); assert.match(v[0], /hebt und senkt/); assert.doesNotMatch(d, /bleibt zu/); } else { assert.match(p, /atmet/); assert.doesNotMatch(h, /drückt/); assert.match(d, /bleibt zu/); assert.doesNotMatch(d, /geschockt/); }
  }
});

test('Am Tag danach steht nur, was die Simulation verlangt: Auflage, Überstunden, verdorbene Ware und neues Eis gibt es nach „verschleppt“, nie sonst; Uhrzeiten und Mittel stimmen', () => {
  const T = welt(), NUR = /doppelt besetzt|Doppelte Besetzung|Überstunden|Frischware|neues Eis|schauen Sie nicht hinein/, akte = (art, wahl, urteil, d = {}) => { const f = fall(K(T), art) ?? los(T, art, art === 'raeumung' ? { echt: true } : {}); return nachtag({ id: 'a9', art, name: f.name, ort: f.ort, wahl, d: { bahn: f.d.bahn ?? null, ...d }, urteil, hilfe: false }).leute.map(q => `${q.tut}: ${q.satz}`).join('\n'); };
  for (const art of ARTEN) { let spaet = 0; for (const [s, Q] of Object.entries(FRAGEN[art])) for (const [w] of Q.optionen) for (const d of [{}, { evakuiert: true }, { geraeumt: true }, { geraeumt: true, echt: false }, { warm: true }]) for (const urteil of ['sauber', 'holprig', 'verschleppt']) { const t = akte(art, { [s]: w }, urteil, d); if (urteil !== 'verschleppt') assert.doesNotMatch(t, NUR, `${art}/${s}/${w}/${urteil}`); else if (NUR.test(t)) spaet++; } if (['bahn', 'gewitter', 'strom', 'kaelte', 'raeumung'].includes(art)) assert.ok(spaet, `${art}: verschleppt zeigt seine Folge`); }
  // der Hubschrauber, wo ein Wagen gereicht hätte, kostet keine Zeit; zu wenig bestellt kostet fünf Minuten
  for (const befund of ['leicht', 'ernst']) { const t = akte('medizin', { transport: 'luftrettung' }, 'holprig', { befund }); assert.match(t, /Ein Wagen hätte gereicht/); assert.doesNotMatch(t, /fünf Minuten|gezögert/); } assert.match(akte('medizin', { transport: 'station' }, 'holprig', { befund: 'ernst' }), /fünf Minuten zu viel/); assert.doesNotMatch(akte('medizin', { transport: 'luftrettung' }, 'sauber', { befund: 'kritisch' }), /hätte gereicht/);
  assert.doesNotMatch(akte('rohrbruch', { wann: 'nachts' }, 'sauber'), /zehn bis halb zwölf/); assert.match(akte('strom', { reihenfolge: 'bahnen' }, 'holprig'), /Generatoren tragen keine Züge/); assert.doesNotMatch(FRAGEN.strom.reihenfolge.optionen.find(o => o[0] === 'bahnen')[2], /nach Hause/);
});

test('Kälteanlage: Die Zeit, die die Zentrale für „Jetzt“ nennt, ist die der Simulation, und das Kart fährt, was das Gangnetz sagt', () => {
  const zeiten = new Set(); for (const tag of ['mo', 'mi', 'fr']) { const T = welt('10:00', [], tag), f = los(T, 'kaelte'), t = entscheide(K(T), f, 'auftrag', 'jetzt').text; assert.ok(t.includes(`${f.d.reparaturMin} Minuten`) && !/\{min\}/.test(t), t); zeiten.add(f.d.reparaturMin); }
  assert.ok(zeiten.size >= 2, [...zeiten].join()); const raum = REG.figuren.get('sicherheit-raum1-2'), T = welt(); assert.ok([1, 2, 3].some(n => [0, 1, 2, 3].some(i => REG.figuren.get(`sicherheit-raum${n}-${i}`)?.rede[0].sagt(K(T)).includes('schafft fünfundvierzig')))); assert.ok(raum);
});

test('Spielstand: Müll wird leer, Fremdes fliegt heraus, Gutes bleibt', () => {
  for (const m of [null, 7, 'x', [], {}, { v: 2 }, { v: 1, akten: 'x', vorab: [], laufend: 3, geschickt: {} }]) { const c = clean(m); assert.equal(c.v, 1); assert.deepEqual(c.akten, []); assert.deepEqual(clean(JSON.parse(JSON.stringify(c))), c); }
  assert.equal(clean({ v: 1, akten: [{ art: 'quatsch', ort: { x: 1, y: 1 }, start: 1, ende: 2, tag: 1 }, { id: 'a1', art: 'kind', name: 'K', ort: { karte: 'park', x: 1, y: 2, name: 'O' }, start: 1, ende: 2, tag: 1, urteil: 'x', wahl: { schicken: 'standard' } }] }).akten.length, 1);
});

test('Ohne Simulation bleibt alles still', () => { const T = testWelt({ wetter: 'schoen' }); T.view(); const k = T.welt.kontext(); delete k.s.pakete.sim; assert.deepEqual(spiel(k, k.l, k.s).leute, []); assert.ok(besatzung.length && punkte.length); });

test('Ein geschlossenes Tor hält auf: Der Posten redet, die Fluchttür geht immer, umdrehen auch, aufmachen öffnet das Tor; einmal je Tor und Tag', () => {
  const [a, b] = TORE[2].seiten, L = Math.hypot(b.x - a.x, b.y - a.y), r = [(b.x - a.x) / L, (b.y - a.y) / L], vor = (T, d) => { const u = T.v.st.units[0]; u.x = a.x - r[0] * d; u.y = a.y - r[1] * d; T.v.st.units.forEach(q => { q.x = u.x; q.y = u.y; q.path = [[1, 1]]; }); T.welt.takt(300); };
  const hin = zeit => { const T = welt(zeit, ['park', a.x - r[0] * 4, a.y - r[1] * 4]); T.welt.takt(300); T.welt.takt(300); return T; };
  { const T = hin('12:00'); for (const d of [3, 2, 1, 0, -1, -2]) vor(T, d); assert.equal(T.welt.blatt, null, 'mittags steht das Tor offen'); }
  for (const [satz, wahl] of [['Durch die Fluchttür.', 1], ['Dann drehen wir um.', -1]]) {
    const T = hin('22:30'); for (const d of [3, 2]) vor(T, d); assert.equal(T.welt.blatt, null); vor(T, 0.6); assert.match(T.welt.blatt?.text ?? '', /Maschinen und Dschungel: zu\. Von acht Uhr abends/); assert.equal(T.v.st.units[0].path.length, 0, 'die Gruppe steht');
    tippe(T, satz); const o = T.v.st.units[0], q = (o.x - (a.x + b.x) / 2) * r[0] + (o.y - (a.y + b.y) / 2) * r[1]; assert.ok(q * wahl > L / 2, `${satz} steht ${q.toFixed(1)} neben dem Tor`); if (T.welt.blatt) T.welt.waehle(texte(T).length - 1);
    for (const d of [3, 2, 0.6]) vor(T, d); assert.ok(!/: zu\./.test(T.welt.blatt?.text ?? ''), 'am selben Tag fragt er nicht noch einmal');
  }
  { const T = hin('22:30'); for (const d of [3, 2, 0.6]) vor(T, d); tippe(T, 'Aufmachen, bitte.'); T.vor(0.1); assert.equal(park(K(T)).lies('sicherheit').tore[2].zu, false); }
  { const T = hin('12:00'), f = los(T, 'raeumung', { echt: true }); entscheide(K(T), f, 'ausloesen', 'bereich'); const nr = () => park(K(T)).lies('sicherheit').tore.findIndex(t => t.zu); for (let i = 0; i < 60 && nr() < 0; i++) T.vor(1); assert.ok(nr() >= 0); T.welt.takt(300); T.welt.takt(300);
    const n = nr(), s = TORE[n].seiten[0]; T.v = T.view('park', s.x, s.y); T.welt.takt(300); T.welt.takt(300); const p = gestellt().find(q => q.key === `tor${n}:0`); assert.ok(p, 'Posten steht'); T.welt.sprich(p.id); assert.match(T.welt.blatt.text, /Drüben raucht es/); assert.ok(texte(T).includes('Durch die Fluchttür.') && !texte(T).includes('Aufmachen, bitte.')); }
});

test('Nach einem Zeitsprung hält kein Wagen auf der Familie: Er steht daneben und bleibt dort', () => {
  const T = welt('12:00'), f = los(T, 'raeumung', { echt: true }), wagen = () => stand.fahrten.filter(o => ['feuerwehr', 'polizei', 'kart'].includes(o.form)); let gemessen = 0;
  for (let i = 0; i < 60 && !fall(K(T), f.id)?.d.geraeumt; i++) T.vor(1); T.vor(6); const ziele = spiel(K(T), T.welt.lage, T.e.save).fahrten.filter(o => o.form === 'feuerwehr' || o.form === 'polizei'); assert.ok(ziele.length);
  for (const z of ziele) { T.v = T.view('park', z.x, z.y); for (let i = 0; i < 4; i++) T.welt.takt(300); T.vor(3); for (let i = 0; i < 12; i++) T.welt.takt(300); const u = T.v.st.units[0], da = wagen().filter(o => !o.faehrt); assert.ok(da.length, 'er ist da'); for (const o of da) { const d = Math.hypot(o.px - u.x, o.py - u.y); assert.ok(d > 2.4, `${o.key} steht ${d.toFixed(1)} Felder neben der Familie`); gemessen++; } const [x, y] = [da[0].px, da[0].py]; for (let i = 0; i < 8; i++) T.welt.takt(300); const n = wagen().find(o => o.key === da[0].key); assert.ok(Math.hypot(n.px - x, n.py - y) < 0.1, 'er hüpft nicht'); }
  assert.ok(gemessen);
});

test('Funk: Wer weit weg ist, lässt sich holen; der Fahrer kommt zur Gruppe, sie steigt beim Kind aus, solange es dort noch steht, das Kart steht daneben, und mithelfen geht noch', () => {
  const T = welt('10:00', ['park', 215.5, 280.5]), f = los(T, 'kind'); for (let i = 0; i < 40 && fall(K(T), f.id).schritt === 'meldung'; i++) T.vor(0.5);
  const oeffne = () => T.welt.knopf(T.welt.knoepfe().find(b => b.id.startsWith('sicherheit')).id); oeffne(); tippe(T, 'Holt uns mit dem Kart.'); T.welt.takt(100); assert.equal(T.welt.blatt?.name, 'Herr Mertens'); tippe(T, 'Einsteigen.'); T.welt.takt(100);
  const u = T.v.st.units[0], g = fall(K(T), f.id), z = schauplatz(g, null); assert.ok(Math.hypot(u.x - z.x, u.y - z.y) < 6, `${u.x}, ${u.y}`);
  for (let i = 0; i < 3; i++) { T.welt.takt(400); T.vor(0.1); } const l = spiel(K(T), T.welt.lage, T.welt.stand).fahrten.find(o => o.key === 'abgeholt'); assert.ok(l && Math.hypot(l.x - u.x, l.y - u.y) < 8);
  assert.ok(helfbar(K(T), fall(K(T), f.id)), fall(K(T), f.id)?.schritt); oeffne(); assert.ok(!texte(T).includes('Holt uns mit dem Kart.'));
});

test('Räumung: Einer kommt und nimmt die Familie mit zum nächsten Sammelplatz, aus dem Haus wie von draußen; er fragt einmal, und in der Zentrale fragt keiner', () => {
  for (const [karte, holt] of [['park-markthalle', true], ['park', true], ['park-zentrale-og1', false]]) {
    const T = welt('14:00'), f = los(T, 'raeumung', { echt: true }); entscheide(K(T), f, 'ausloesen', 'raeumen'); T.v = karte === 'park' ? T.view('park', 205.5, 150.5) : T.view(karte); T.vor(0.2);
    let kam = 0; for (let i = 0; i < 80 && fall(K(T), f.id)?.schritt !== 'kontrolle'; i++) { T.vor(0.5); if (/^Alarmstufe Rot/.test(T.welt.blatt?.text ?? '')) { kam++; if (kam === 1) { T.welt.waehle(1); assert.match(T.welt.blatt.text, /Toilette/); } T.welt.zu(); } }
    assert.equal(kam, holt ? 1 : 0, karte);
  }
  const T = welt('14:00'), f = los(T, 'raeumung', { echt: true }); entscheide(K(T), f, 'ausloesen', 'raeumen'); T.v = T.view('park-markthalle'); for (let i = 0; i < 80 && !/^Alarmstufe Rot/.test(T.welt.blatt?.text ?? ''); i++) T.vor(0.5);
  T.welt.waehle(0); const o = T.e.versetzt.at(-1); assert.equal(o.karte, 'park'); assert.ok(SAMMEL.some(p => Math.hypot(p.x - o.x, p.y - o.y) < 6), `${o.x}, ${o.y}`);
  assert.doesNotMatch(lagebericht(K(T), { ...fall(K(T), f.id), text: 'Die Feuerwehr gibt den Park frei. Es ist 14:46 Uhr. Wieder öffnen?' }), /undefined/);
});
