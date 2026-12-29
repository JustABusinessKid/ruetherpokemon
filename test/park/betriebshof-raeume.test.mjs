// Betriebshof: jeder Punkt öffnet und liest die Simulation; Kantine, Lagerunde, Drohne, Werkstatt, Energie, Anlieferung, Landeplatz, Löschübung haben ihre Folge. Ohne Simulation, mit, mit Störung
import test from 'node:test';
import assert from 'node:assert/strict';
import { gang, ohneSim, park } from './gaenge-hilfe.mjs';
import { fakeG, ORTE } from './hilfe.mjs';
import { REG, wirke } from '../../js/ibiza/kern.js';
import * as FIG from '../../js/ibiza/figuren.js';
import { anlage } from '../../js/park/betriebshof/wc.js';
import P from '../../js/park/betriebshof/index.js';
import { lies } from '../../js/park/gaenge/stand.js';
import { WELTEN } from '../../js/park/betriebshof/haus.js';
import { clean, leer, fach, flug, landung, wagen, posten, ANFLUG, STEHT, ABFLUG, jetzt } from '../../js/park/betriebshof/stand.js';
import { F, sicht, takt as drohnenTakt } from '../../js/park/betriebshof/drohne.js';
import { zweiter, aufWeg, WEG, FAHRT } from '../../js/park/bild/betriebshof.js';

const dahin = (T, p) => { T.welt.zu(); const d = REG.punkte.get(p), m = d.karte || ORTE[d.ort].map; if (T.k().karte !== m) { const s = d.at || ORTE[d.ort].spots[d.platz].find(q => !d.was || q[2] === d.was); T.v = T.view(m, Math.floor(s[0]), Math.floor(s[1]) + 1, 3); T.sek(0.2); T.welt.zu(); } T.welt.punkt(p); };
const zu = (T, p) => { dahin(T, p); assert.equal(T.welt.blatt?.art, 'rede', p); return T.welt.blatt; };
const lage = (T, m) => lies(T.k(), m), hin = (T, karte, x, y, n = 3) => { T.v = T.view(karte, x, y, n); T.sek(0.2); return T; };
const hat = (T, was) => (T.s().tasche[was] || 0) > 0;
const zuHand = T => { T.welt.zu(); T.welt.punkt('betriebshof-schlauch'); T.wahl('Wasser marsch'); T.sek(0.2); };
const bis = (T, fn, n = 400) => { for (let i = 0; i < n && !fn(); i++) T.sek(0.1, 100); return fn(); };

test('Jeder Punkt lässt sich öffnen, kein undefined, und liest die Simulation; ohne sie steht da, dass nichts kommt', () => {
  const lauf = T => { const r = {}; for (const p of P.punkte) { if (p.tun) continue; for (const e of p.rede) { if (e.wenn) continue; dahin(T, p.id); const b = T.welt.blatt; if (!b) { assert.ok(p.wenn, `${p.id} öffnet nichts`); break; } r[p.id] = b.text; assert.ok(b.text && !/undefined|NaN|null|\[object/.test(b.text), `${p.id}: ${b.text}`); for (const w of b.wahl || []) assert.ok(w.text && !/undefined|NaN/.test(w.text), `${p.id}: ${w.text}`); break; } } return r; };
  const mit = lauf(gang('14:00')), ohne = ohneSim(() => lauf(gang('14:00'))); let schwarz = 0; for (const [id, t] of Object.entries(ohne)) if (/schwarz/.test(t)) { schwarz++; assert.ok(!/schwarz/.test(mit[id]), `${id} liest nichts`); } assert.ok(schwarz >= 10, `${schwarz} lesen die Simulation`);
});

test('Leute: Jeder redet, nichts ist undefined; wer Zahlen sagt, sagt ohne Simulation etwas anderes', () => {
  const sagt = (k, f) => f.rede.filter(e => !e.wenn).map(e => (typeof e.sagt === 'function' ? e.sagt(k) : [].concat(e.sagt)[0])).join(' ');
  const T = gang('11:00'), a = P.figuren.map(f => sagt(T.k(), f)); for (const [i, t] of a.entries()) assert.ok(t.length > 15 && !/undefined|NaN|\[object/.test(t), `${P.figuren[i].id}: ${t}`);
  ohneSim(() => { const U = gang('11:00'); let n = 0; P.figuren.forEach((f, i) => { const t = sagt(U.k(), f); assert.ok(t.length > 10 && !/undefined|NaN/.test(t), `${f.id}: ${t}`); if (t !== a[i]) n++; }); assert.ok(n >= 12, `${n} lesen die Simulation`); });
});

test('Dienst: Jede Figur steht zu ihrer Zeit in der Welt, wer ein festes Feld hat, auf diesem', () => {
  const T = gang('11:00'), L = T.k().l, da = {}; for (let m = 335; m < 1740; m += 30) { const l = { ...L, min: m, ms: L.ms + (m - L.min) * 5000, sig: `t${m}` }; for (const f of T.welt.figuren.figs) if (/^betriebshof-/.test(f.def.id)) { const p = FIG.stand(T.welt.figuren, f, l); if (p) (da[f.id] ||= []).push([m, p.x, p.y]); } }
  for (const f of P.figuren) { const st = da[(f.n | 0) > 1 ? `${f.id}#0` : f.id]; assert.ok(st?.length, `${f.id} kommt nie`); const fest = f.tag.find(e => e.at); if (fest) assert.ok(T.welt.figuren.N.G[ORTE[fest.ort].map].frei(...fest.at[0]), `${f.id}: Feld ${fest.at[0]} ist nicht frei`); if (fest) assert.ok(st.every(([, x, y]) => Math.hypot(x - fest.at[0][0] - 0.5, y - fest.at[0][1] - 0.5) < 1), `${f.id} steht nicht auf seinem Feld: ${st[0]}`); }
});

test('Kantine: Ausgabe, Tisch, Rückgabe; satt wird man erst am Tisch, es kostet keinen Sat; vor sieben ist zu', () => {
  const T = hin(gang('12:30'), 'park-kantine', 18, 8), sats = T.e.sats, satt = T.s().werte.satt; T.s().werte.satt = 20;
  dahin(T, 'betriebshof-ausgabe'); assert.equal(T.welt.blatt.art, 'karte'); T.welt.bestelle('betriebshof-gericht'); T.sek(14); assert.ok(hat(T, 'betriebshof-tablett')); assert.ok(T.s().werte.satt <= 21, 'noch nicht satt'); void satt;
  zu(T, 'betriebshof-tisch-1'); T.wahl('Hinsetzen'); assert.ok(bis(T, () => hat(T, 'betriebshof-leer')), 'aufgegessen'); assert.ok(!hat(T, 'betriebshof-tablett')); assert.ok(T.s().werte.satt > 45, `satt ${T.s().werte.satt}`);
  zu(T, 'betriebshof-rueckgabe'); T.wahl('Tablett'); assert.ok(!hat(T, 'betriebshof-leer')); assert.equal(T.e.sats, sats);
  const U = gang('06:10'); assert.equal(REG.punkte.get('betriebshof-ausgabe').wenn(U.k()), false); zu(U, 'betriebshof-ausgabe-zu'); assert.match(U.welt.blatt.text, /7 bis 23/);
  U.k().l.wt = 4; const k = { ...U.k(), l: { ...U.k().l, wt: 4, min: 720 } }, plan = REG.punkte.get('betriebshof-speiseplan').rede[0].sagt; assert.match(plan(k), /Quinoa/); k.s.merk['belegschaft-broemme'] = { wahl: 'wurst' }; assert.match(plan(k), /Heute: Currywurst/);
});

test('Lagerunde: um elf sitzen alle am Tisch, vier Welten berichten, danach gilt die Anweisung im Rechenkern', () => {
  const T = hin(gang('11:00'), 'park-zentrale-og1', 4, 4); zu(T, 'betriebshof-tisch'); T.wahl('Dazusetzen'); assert.equal(T.welt.blatt.art, 'akt'); const texte = new Set(), A = REG.aktivitaeten.get('betriebshof-lagerunde'); bis(T, () => { const t = T.welt.blatt?.art === 'akt' ? A.stand(T.k()) : ''; for (const w of ['Reich der Maschinen:', 'Hafenstadt:', 'Dschungelabenteuer:', 'Polarlichterwelt:']) if (t.includes(w)) texte.add(w); return T.welt.blatt?.art === 'rede'; });
  assert.equal(texte.size, 4, [...texte].join()); assert.match(T.welt.blatt.text, /Eine Anweisung/); T.wahl('Wasser und Snacks'); assert.ok(T.welt.blatt?.text || T.e.gesagt.length); assert.equal(T.s().einmal['betriebshof-lagerunde'], T.k().l.tag);
  const U = gang('09:00'); zu(U, 'betriebshof-tisch'); assert.match(U.welt.blatt.text, /Um elf/); const sitzt = P.figuren.filter(f => f.tag.some(e => e.tut === 'sitzt in der Lagerunde')); assert.equal(sitzt.length, 6); for (const [w, name] of WELTEN) assert.ok(ORTE[`park.${w}`].name.startsWith(name), `${name}: auf der Karte heißt die Welt ${ORTE[`park.${w}`].name}`); assert.equal(new Set(sitzt.map(f => f.tag.find(e => e.tut === 'sitzt in der Lagerunde').i)).size, 6, 'jeder auf seinem Stuhl');
});

test('Lagerunde: Jede Anweisung, die dasteht, nimmt der Rechenkern an, zehn Tage lang; Springer schickt man nur, solange einer frei ist', () => {
  let mal = 0; for (let v = 0; v < 10; v++) for (let i = 0; i < 3; i++) { const T = hin(gang('10:50'), 'park-zentrale-og1', 4, 4); T.vor(v * 7 % 50 + 5); T.welt.stelle({ zeit: '11:00' }); T.sek(0.2); zu(T, 'betriebshof-tisch'); T.wahl('Dazusetzen'); assert.ok(bis(T, () => T.welt.blatt?.art === 'rede')); const w = T.welt.blatt.wahl[i].text; if (/^Weiter so/.test(w)) continue; T.welt.waehle(i); const t = T.welt.blatt?.text || T.e.gesagt.at(-1) || ''; assert.ok(!/Springer schicken:|Niemand ist frei|angeben|gibt es nicht|undefined/.test(t) && t.length > 10, `Tag ${v}, „${w}“: ${t}`); if (/^Springer/.test(w)) { mal++; assert.match(t, /Springer unterwegs/); } }
  assert.ok(mal > 0, 'nie einer frei');
});

test('Drohne: startet zum Ziel, sieht Gäste der Simulation und Störfälle, landet wieder; bei Gewitter nicht', () => {
  const T = hin(gang('14:00'), 'park-zentrale-og2', 15, 4); zu(T, 'betriebshof-drohne-1'); T.wahl('Hafenstadt'); assert.ok(F.an && F.nr === 1); const b = sicht(T.k(), F.x, F.y); assert.ok(b.leute > 20, `${b.leute} Leute`); assert.ok(b.gruppen.every(q => Number.isFinite(q.x) && Number.isFinite(q.y) && q.n > 0)); assert.ok(b.ort.length > 3);
  dahin(T, 'betriebshof-drohne-1'); assert.match(T.welt.blatt.text, /oben|Nicht da/); F.an = false; drohnenTakt({ s: T.s() }, 16);
  const U = gang('14:00', 373, 368, 3, 'park-gaenge', { wetter: 'regen' }); zu(U, 'betriebshof-drohne-2'); assert.ok(!U.welt.blatt.wahl.some(w => /Hafenstadt/.test(w.text))); assert.match(U.welt.blatt.text, /Wetter/); ohneSim(() => assert.equal(sicht(gang().k(), 300, 300).leute, 0));
});

test('Werkstatt: Die Figur bewegt sich auf Hebelzug, die Wand behält ihre Farbe', () => {
  const T = gang('10:00'); zu(T, 'betriebshof-steuerpult'); T.wahl('Winken'); assert.equal(fach(T.s()).puppe.was, 'winkt'); assert.ok(fach(T.s()).puppe.bis > jetzt(T.k().l)); zu(T, 'betriebshof-kulisse-hafen'); T.wahl('Rosa'); assert.equal(fach(T.s()).farbe.hafen, 'rosa'); T.sek(8); zu(T, 'betriebshof-kulisse-hafen'); assert.match(T.welt.blatt.text, /rosa/); assert.ok(!T.welt.blatt.wahl.some(w => w.text === 'Rot.'), 'einmal am Tag');
});

test('Energie: Probelauf des Generators, Lastabwurf und zurück, bei Netzausfall steht Notstrom da', () => {
  const T = gang('10:00'); zu(T, 'betriebshof-generator-1'); T.wahl('Probelauf'); assert.notEqual(lage(T, 'netze').notstrom.generatoren[0].status, 'bereit'); T.vor(2); assert.equal(lage(T, 'netze').notstrom.generatoren[0].status, 'läuft'); zu(T, 'betriebshof-generator-1'); T.wahl('Abstellen'); assert.equal(lage(T, 'netze').notstrom.generatoren[0].status, 'bereit');
  zu(T, 'betriebshof-leitpult'); T.wahl('Lastabwurf: nur'); assert.equal(lage(T, 'netze').strom.freigabeBis, 7); T.vor(1); zu(T, 'betriebshof-leitpult'); T.wahl('Alles wieder'); assert.equal(lage(T, 'netze').strom.freigabeBis, 8);
  wirke({ flag: { 'sim-modus': 'simulation' } }, T.k()); T.vor(1); assert.ok(park(T.k()).befehl('netze', { art: 'stoerung', was: 'netz', dauer: 60 }).ok); T.vor(3); zu(T, 'betriebshof-leitpult'); assert.match(T.welt.blatt.text, /Notstrom/); assert.ok(!T.welt.blatt.wahl.some(w => /wieder ans Netz/.test(w.text)));
});

test('Anlieferung: Kennzeichen vergleichen, drei Paletten prüfen; wer nichts tut, dem nimmt die Pforte es ab', () => {
  const T = gang('05:33'), W = wagen(T.k()); assert.ok(W && !W.wahl && W.stimmt === (W.nr === W.liste)); zu(T, 'betriebshof-pforte'); assert.ok(T.welt.blatt.text.includes(W.nr) && T.welt.blatt.text.includes(W.liste)); const ruf = T.s().ruf?.personal || 0; T.wahl(W.stimmt ? 'Stimmt. ' : 'Stimmt nicht'); assert.ok((T.s().ruf?.personal || 0) >= ruf + 2); assert.equal(wagen(T.k()).wahl, W.stimmt ? 'frei' : 'weg');
  const tag = T.k().l.tag; zu(T, 'betriebshof-pruefplatz'); for (let i = 0; i < 3; i++) { const p = posten(tag, i); assert.equal(p.gut, p.einheit === 'Grad' ? p.wert <= p.grenze : p.wert >= p.grenze, `Palette ${i}`); assert.ok(T.welt.blatt.text.includes(p.name), T.welt.blatt.text); T.wahl(p.gut ? 'Annehmen' : 'Ablehnen'); if (T.welt.blatt.wahl?.length === 1) T.welt.waehle(0); if (!T.welt.blatt) T.welt.punkt('betriebshof-pruefplatz'); } assert.equal(fach(T.s()).liefer.gut, 3); assert.equal(T.s().einmal['betriebshof-pruefung'], tag);
  T.welt.zu(); T.welt.punkt('betriebshof-pruefplatz'); assert.match(T.welt.blatt.text, /Drei von drei/); assert.ok(!(T.welt.blatt.wahl || []).some(w => /Annehmen|Ablehnen/.test(w.text)), 'mehr Paletten stehen nicht da'); const R3 = gang('05:33'), alt = wagen(R3.k()); zu(R3, 'betriebshof-pforte'); R3.wahl(alt.stimmt ? 'Stimmt. ' : 'Stimmt nicht'); zu(R3, 'betriebshof-pruefplatz'); let taps = 0; for (; taps < 12 && R3.welt.blatt?.wahl?.some(w => /^Annehmen/.test(w.text)); taps++) R3.wahl('Annehmen'); assert.equal(taps, 3, 'nach drei Paletten ist Schluss'); const r3 = R3.s().ruf.personal; assert.equal(fach(R3.s()).liefer.ware, 3); T.welt.zu(); assert.equal(R3.s().ruf.personal, r3);
  const U = gang('05:53'); assert.equal(wagen(U.k()).wahl, 'frei'); assert.equal(wagen(gang('07:00').k()), null); let falsch = 0; for (let d = 0; d < 60; d++) { const q = wagen({ l: { min: 335, tag: d }, s: { pakete: { betriebshof: leer() } } }); if (!q.stimmt) { falsch++; assert.notEqual(q.nr, q.liste); } } assert.ok(falsch > 8 && falsch < 30, `${falsch} falsche in 60 Tagen`);
});

test('Lieferwagen: wartet vor den Pollern, fährt ohne Sprung über den Hof an die Rampe oder setzt zurück', () => {
  const w = { wahl: 'frei', um: 1000, stimmt: true }; assert.equal(zweiter({ wahl: '' }, 0).tor, 0); assert.equal(zweiter({ ...w, wahl: 'weg' }, 1003), null); let v = zweiter(w, 1000), max = 0, unten = 0; for (let m = 0; m < FAHRT + 2; m += 0.02) { const q = zweiter(w, 1000 + m); max = Math.max(max, Math.hypot(q.x - v.x, q.y - v.y)); unten = Math.max(unten, q.tor); if (q.x < 461.5 && q.x > 453) assert.ok(q.tor > 0.95, `Poller oben bei ${q.x}`); v = q; } assert.equal(unten, 1); assert.ok(max < 0.6, `Sprung ${max}`); assert.deepEqual([v.x, v.y], WEG.at(-1)); assert.ok(Number.isFinite(aufWeg(WEG, 0.5).w));
});

test('Landeplatz: Übung einmal am Tag, der Anflug endet auf dem H, wer im Kreis steht, wird von Herrn Stein geholt, am Boden darf man hinein', () => {
  for (const [t, h] of [[-ANFLUG, 1], [0, 0], [STEHT, 0], [STEHT + ABFLUG, 1]]) assert.ok(Math.abs(flug(t).h - h) < 0.01, `Höhe bei ${t}`); assert.equal(flug(-ANFLUG - 1), null); assert.equal(flug(STEHT + ABFLUG + 0.1), null); let v = flug(-ANFLUG), max = 0; for (let t = -ANFLUG; t <= STEHT + ABFLUG; t += 0.01) { const q = flug(t); max = Math.max(max, Math.hypot(q.x - v.x, q.y - v.y)); v = q; } assert.ok(max < 2, `Sprung ${max}`); assert.ok(Math.hypot(flug(0).x, flug(0).y) < 0.01);
  const T = gang('11:00', 430, 374, 3, 'park'); zu(T, 'betriebshof-heli'); T.wahl('Landeübung anfordern'); assert.ok(landung(T.k()) && !landung(T.k()).echt); T.welt.zu(); assert.ok(bis(T, () => /Ärmel/.test(T.welt.blatt?.text || ''), 300), 'Herr Stein kommt'); T.wahl('Wir gehen mit'); T.sek(0.5); const [x, y] = T.k().stehen()[0]; assert.ok(Math.hypot(x - 430.5, y - 376.4) > 9, `steht bei ${x}/${y}`);
  const tuer = REG.punkte.get('betriebshof-heli-tuer'); assert.ok(bis(T, () => tuer.wenn(T.k()), 400), 'gelandet'); zu(T, 'betriebshof-heli-tuer'); T.wahl('Reinsetzen'); assert.equal(T.s().einmal['betriebshof-cockpit'], T.k().l.tag); zu(T, 'betriebshof-heli'); assert.ok(!T.welt.blatt.wahl.some(w => /anfordern/.test(w.text)));
  const U = gang('19:00'); zu(U, 'betriebshof-heli'); assert.ok(!U.welt.blatt.wahl.some(w => /anfordern/.test(w.text)), 'nicht im Dunkeln');
});

test('Rettungsflug der Simulation: Der echte Ablauf „medizin“ fordert ihn an, er landet zur gemeldeten Minute, steht und fliegt ab', () => {
  const T = gang('11:00', 430, 390, 3, 'park'); assert.equal(lage(T, 'sicherheit').luftrettung, null); assert.equal(landung(T.k()), null); assert.ok(park(T.k()).befehl('sicherheit', { art: 'ausloesen', ablauf: 'medizin' }).ok); let L = null, m = 0;
  for (; m < 60 && !L; m++) { T.vor(1); park(T.k()).befehl('sicherheit', { art: 'luftrettung' }); L = landung(T.k()); } assert.ok(L, 'nach einer Stunde kein Flug'); assert.equal(L.echt, true);
  const S = lage(T, 'sicherheit').luftrettung; assert.ok(Number.isFinite(S.landung)); const rest = L.um - jetzt(T.k().l); assert.ok(rest > 0 && rest < 30, `${rest} Minuten bis zur Landung`); T.vor(Math.ceil(rest) + 1); const t = jetzt(T.k().l) - landung(T.k()).um; assert.ok(t >= 0 && t < STEHT, `${t}`); assert.equal(flug(t).h, 0); T.vor(STEHT + ABFLUG + 1); assert.equal(landung(T.k()), null);
});

test('Löschübung: Die Gruppe steht am Übungsplatz, die Übung läuft und zählt einmal am Tag', () => {
  const T = hin(gang('10:00'), 'park-sanitaet', 13, 5); zu(T, 'betriebshof-feuerwehrauto'); T.wahl('Blaulicht'); assert.ok(fach(T.s()).blau > jetzt(T.k().l)); zu(T, 'betriebshof-feuerwehrauto'); T.wahl('Löschübung'); const z = T.e.versetzt.at(-1); assert.equal(z?.karte, 'park'); hin(T, 'park', 437, 370); zuHand(T); assert.ok(fach(T.s()).ueben > 0); assert.ok(bis(T, () => T.s().einmal['betriebshof-loeschen'] != null, 500), JSON.stringify(T.welt.blatt)?.slice(0, 300));
});

test('Untersuchung und Wäsche: einmal am Tag, der Kater geht zurück, nasse Sachen werden trocken', () => {
  const T = hin(gang('10:00'), 'park-sanitaet', 5, 4); T.s().werte.kater = 80; zu(T, 'betriebshof-liege'); T.wahl('Einmal durchchecken'); assert.ok(bis(T, () => T.s().einmal['betriebshof-check'] != null)); assert.ok(T.s().werte.kater < 45, `Kater ${T.s().werte.kater}`);
  const U = hin(gang('10:00'), 'park-energie', 15, 4); U.s().werte.nass = 80; zu(U, 'betriebshof-waschmaschine'); U.wahl('Eigene Sachen'); assert.ok(bis(U, () => U.s().einmal['betriebshof-waesche'] != null)); assert.ok(U.s().werte.nass < 5);
});

test('Toiletten: Die Tür entscheidet, welche der 18 Anlagen es ist; Plan, Türspruch und Wischmopp', () => {
  const T = hin(gang('14:00'), 'park-wc', 10, 9), tueren = Object.entries(ORTE).filter(([id]) => id.startsWith('park.wc-')); assert.equal(tueren.length, 18); const namen = new Set();
  for (const [id, o] of tueren) { T.s().her = { karte: 'park', x: o.rect[0], y: o.rect[1] }; assert.equal(anlage(T.k()).id, id.slice(5)); zu(T, 'betriebshof-wc-herren'); T.wahl('Tür zu.'); bis(T, () => /An der Tür/.test(T.welt.blatt?.text || T.e.gesagt.at(-1) || ''), 60); namen.add(anlage(T.k()).name); }
  assert.equal(namen.size, 18); assert.equal(JSON.stringify(T.s().alben['betriebshof-tuersprueche']).match(/betriebshof-wc-/g).length, 18);
  T.s().her = { karte: 'park', x: ORTE['park.wc-po'].rect[0], y: ORTE['park.wc-po'].rect[1] }; zu(T, 'betriebshof-wc-plan'); assert.match(T.welt.blatt.text, /Toiletten Polar: alle 20 Minuten/); T.wahl('Eine Kraft mehr'); assert.match(T.welt.blatt.text, /unterwegs|frei|keine/i); zu(T, 'betriebshof-wc-plan'); T.wahl('Selbst wischen'); assert.ok(bis(T, () => T.s().einmal['betriebshof-wischen'] != null));
});

test('Bildschichten: jede malt in jeder Lage ohne zu werfen, auch ohne Bilder, Bühne und Simulation', () => {
  const lauf = T => { const z = fach(T.s()); Object.assign(z, { uebung: jetzt(T.k().l) - 1, ueben: jetzt(T.k().l) - 3, blau: jetzt(T.k().l) + 2, farbe: { hafen: 'rot', maschinen: 'gelb' }, puppe: { was: 'spinnt', bis: jetzt(T.k().l) + 2 } }); for (const S of P.schichten) for (const karte of S.karten) for (const [x, y] of karte === 'park' ? [[430, 376], [458, 366], [443, 370], [366, 388]] : [[10, 6]]) { const c = { L: T.k().l, t: 1234, echt: 1e9 + Math.random() * 0 + (lauf.n = (lauf.n || 0) + 1) * 1000, view: { x0: x - 14, y0: y - 14, x1: x + 14, y1: y + 14 }, TILE: 32, karte, s: T.s(), hell: 1, kx: T.k, sag() {}, v: null }; for (const e of ['takt', 'boden', 'figuren', 'kronen', 'licht']) if (S[e]) { const r = e === 'takt' ? S.takt(c, 16) : e === 'licht' ? S.licht(c) : S[e](fakeG(), c); if (e === 'licht') for (const l of r) assert.ok(l.slice(0, 3).every(Number.isFinite), `${S.id} Licht`); } } };
  for (const zeit of ['05:35', '05:56', '11:00', '23:30']) lauf(gang(zeit)); ohneSim(() => lauf(gang('11:00')));
});

test('Spielstand: clean ist idempotent und fängt Unsinn ab', () => {
  for (const r of [null, 7, 'x', [], { farbe: { hafen: 'lila', maschinen: 'rot', x: 1 }, puppe: 5, liefer: 'a', drohne: { x: 'a' }, uebung: NaN }, { liefer: { tag: 3, wahl: 'frei', um: 5, ware: 2, gut: 1 }, gericht: 45, drohne: { x: 300, y: 200, bis: 9 } }]) { const a = clean(r); assert.deepEqual(clean(a), a); assert.deepEqual(clean(JSON.parse(JSON.stringify(a))), a); } assert.deepEqual(clean(undefined), leer()); assert.deepEqual(clean({ farbe: { hafen: 'lila', maschinen: 'rot' } }).farbe, { maschinen: 'rot' });
});
