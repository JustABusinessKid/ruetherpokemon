// Paket sicherheit: Die Familie greift ein. Funk, Vorentscheid, Antwort vor Ort, Mithelfen, die Plätze der Zentrale, und was davon am nächsten Tag noch zu sehen ist.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { REG, cleanStand, rede, waehle } from '../../js/ibiza/kern.js';
import { park, licht } from '../../js/park/simwelt.js';
import { ARTEN, FRAGEN, faelle, fall, frageZu, entscheide, fach, gestern, clean, jetzt } from '../../js/park/sicherheit/lage.js';
import { nachtag, HELI, PLAETZE, SAMMEL } from '../../js/park/sicherheit/szene.js';
import { aufWeg } from '../../js/ibiza/figuren.js';
import { spiel, stand } from '../../js/park/sicherheit/buehne.js';
import { besatzung, punkte, wand, maleWand, planEbenen } from '../../js/park/sicherheit/zentrale.js';
import { VORRAT } from '../../js/park/sicherheit/figuren.js';
import { drohnen, takt as fliege, fliegt } from '../../js/park/sicherheit/drohnen.js';
import bild, { flug } from '../../js/park/sicherheit/bild.js';

const welt = (zeit = '10:00', at = []) => { const T = testWelt({ wetter: 'schoen' }); T.v = T.view(...at); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); return T; };
const K = T => T.welt.kontext(), los = (T, art, w = {}) => { const r = park(K(T)).befehl('sicherheit', { art: 'ausloesen', ablauf: art, ...w }); assert.ok(r.ok, `${art}: ${r.text}`); T.vor(0.2); return fall(K(T), art); };
const zuEnde = (T, id, max = 300) => { for (let i = 0; i < max; i++) { T.vor(1); const a = fach(T.e.save).akten.find(x => x.id === id); if (a) return a; } throw new Error('läuft noch'); };
const texte = T => T.welt.blatt?.wahl.map(o => o.text) ?? [], tippe = (T, t) => { const i = T.welt.blatt.wahl.findIndex(o => typeof t === 'string' ? o.text === t : t.test(o.text)); assert.ok(i >= 0, `„${t}“ fehlt: ${texte(T).join(' | ')}`); T.welt.waehle(i); };

test('Jede Wahl jeder Frage: vorher gesagt, kommt sie in der Simulation an, sobald die Frage dran ist', () => {
  let n = 0;
  for (const art of ARTEN) for (const [schritt, Q] of Object.entries(FRAGEN[art])) for (const [wahl] of Q.optionen) {
    if (['zuege', 'ausloesen', 'freigabe', 'danach'].includes(schritt)) continue; // kommen nur unter Umständen: nächster Test
    const T = welt(), f = los(T, art, art === 'raeumung' ? { echt: true } : {}), r = entscheide(K(T), f, schritt, wahl); assert.ok(r.ok && r.text, `${art}/${schritt}/${wahl}: ${r.text}`);
    let kam = null; for (let i = 0; i < 160 && kam == null; i++) { T.vor(1); const g = fall(K(T), f.id); kam = g ? g.wahl[schritt] ?? null : fach(T.e.save).akten.find(a => a.id === f.id)?.wahl[schritt] ?? ''; }
    if (kam !== wahl) assert.ok(T.e.gesagt.some(t => t.includes('Das geht hier nicht')), `${art}/${schritt}: gewollt ${wahl}, gekommen ${kam}`); else n++;
  }
  assert.ok(n >= 24, `${n} Entscheidungen angekommen`);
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
    if (a.wahl.zuege) { assert.equal(a.wahl.zuege, wahl); assert.equal(treppe, wahl === 'evakuieren'); } else assert.ok(!treppe);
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

test('Funk: „Wir kommen hin“ führt zum Störfall, auch in die Servicegänge', () => {
  for (const art of ['gasse', 'rohrbruch']) { const T = welt(); los(T, art); T.welt.knopf('sicherheit-entscheiden'); tippe(T, 'Wir kommen hin.'); assert.ok(T.welt.reise, art); }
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

test('Mithelfen: alle neun lassen sich beginnen, enden und stehen in der Akte', () => {
  for (const art of ARTEN) { const T = welt(), f = los(T, art, art === 'raeumung' ? { echt: true } : {}), A = REG.aktivitaeten.get(`sicherheit-hilfe-${art}`); A.ende(K(T)); assert.equal(fach(T.e.save).hilfe[f.id], true, art); A.ende(K(T)); assert.equal(T.e.save.zaehler['sicherheit-geholfen'], 2); assert.equal(zuEnde(T, f.id).hilfe, true, art); assert.ok(A.fertig && A.umzug); }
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

test('Strom weg an einem Ort: Der Raum liegt im Notlicht, die Nachbarn nicht; kommt er bei Ausfall im Park zurück, ist es dort wieder hell', () => {
  const T = welt('19:00', ['park-kesselhaus', 6.5, 6.5]), f = los(T, 'strom', { ausMin: 60 }); let dunkel = 0, hell = 0;
  for (let i = 0; i < 40 && fall(K(T), f.id); i++) { T.vor(1); T.welt.takt(600); const st = licht(K(T), 'park-kesselhaus'), l = { sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 0, dunkel: 0, ohneStrom: false }, h = bild.hell(l, T.welt.lage, 'park-kesselhaus'), aus = bild.hell({ ...l, ohneStrom: true }, T.welt.lage, 'park-kesselhaus'); if (!st.strom) { dunkel++; assert.equal(h.ohneStrom, true); assert.equal(aus.ohneStrom, true); } else { hell++; assert.equal(h.ohneStrom, false); assert.equal(aus.ohneStrom, false); } }
  assert.ok(dunkel > 0 && hell > 0, `${dunkel} Minuten dunkel, ${hell} hell`);
});

test('Spielstand: Müll wird leer, Fremdes fliegt heraus, Gutes bleibt', () => {
  for (const m of [null, 7, 'x', [], {}, { v: 2 }, { v: 1, akten: 'x', vorab: [], laufend: 3, geschickt: {} }]) { const c = clean(m); assert.equal(c.v, 1); assert.deepEqual(c.akten, []); assert.deepEqual(clean(JSON.parse(JSON.stringify(c))), c); }
  assert.equal(clean({ v: 1, akten: [{ art: 'quatsch', ort: { x: 1, y: 1 }, start: 1, ende: 2, tag: 1 }, { id: 'a1', art: 'kind', name: 'K', ort: { karte: 'park', x: 1, y: 2, name: 'O' }, start: 1, ende: 2, tag: 1, urteil: 'x', wahl: { schicken: 'standard' } }] }).akten.length, 1);
});

test('Ohne Simulation bleibt alles still', () => { const T = testWelt({ wetter: 'schoen' }); T.view(); const k = T.welt.kontext(); delete k.s.pakete.sim; assert.deepEqual(spiel(k, k.l, k.s).leute, []); assert.ok(besatzung.length && punkte.length); });
