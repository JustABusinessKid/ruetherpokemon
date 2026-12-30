// Park-Welt, Paket „besucher“: mit den Gästen reden, und was daraus folgt (js/park/besucher/reden.js, leben.js, index.js) auf der echten Simulation
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { park, parkuhr, setSimulation } from '../../js/park/simwelt.js';
import { A } from '../../js/park/sim/gaeste/netz.js';
import * as F from '../../js/ibiza/figuren.js';
import * as B from '../../js/park/besucher/bild.js';
import * as L from '../../js/park/besucher/leben.js';
import { gespraech, stand, clean, sammlungen, thema, erledigt } from '../../js/park/besucher/reden.js';
import { bilanz, umfrage, amTor } from '../../js/park/besucher/index.js';
import { zielVon, geo } from '../../js/park/besucher/menge.js';

const KP = [254, 312], auf = (zeit, [x, y] = KP, o = {}) => { const T = testWelt({ wetter: o.wetter || 'schoen' }); T.v = T.view(o.karte || 'park', x, y, 3); T.welt.stelle({ zeit, ...(o.tag && { tag: o.tag }) }); T.vor(1); T.vor(1); T.lauf = (s, fn) => { for (let i = 0; i < s * 20 && !fn?.(i); i++) T.welt.takt(50); }; T.lauf(2); T.k = () => T.welt.kontext(); T.u = T.v.st.units[0]; return T; };
const tu = k => L.tu(B.M, B.frei, k), red = (g, k) => gespraech(B.M, g, k, tu(k)), wahl = (r, re) => r.rede.flatMap(e => e.wahl).find(o => re.test(o.text)), sagt = (o, k) => (typeof o.sagt === 'function' ? o.sagt(k) : o.sagt), buch = (T, id) => T.welt.stand.alben['besucher-buch']?.[id] != null;
const frei = g => !g.sonder && !g.draussen && !g.dann && !g.fest, nimm = (T, th, art) => { const g = B.M.gruppen.find(g => frei(g) && (!art || g.art === art)); g.thema = th; g.halt = B.M.takt + 60_000; return g; };

test('Antippen: hingehen, Gespräch, Antwort; wer angesprochen wird, bleibt stehen', () => {
  const T = auf('13:00'), g = B.M.gruppen.filter(frei).map(g => [g, Math.hypot(g.x - T.u.x, g.y - T.u.y)]).sort((a, b) => a[1] - b[1])[0][0]; T.u.x = g.x + 2; T.u.y = g.y; g.thema = 'preis';
  T.v.ebene.tipp(g.koepfe[0].x, g.koepfe[0].y - 0.2); T.lauf(8, () => !!T.welt.blatt); assert.equal(T.welt.blatt?.art, 'rede'); assert.match(T.welt.blatt.text, /Euro/);
  const [x, y] = [g.x, g.y]; T.lauf(4); assert.ok(Math.hypot(g.x - x, g.y - y) < 0.5, 'läuft beim Reden weg'); const l0 = T.welt.stand.werte.laune; T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Lohnt/.test(o.text))); assert.ok(T.welt.blatt.text.length > 5); assert.ok(buch(T, 'preis') && l0 != null);
  const u = T.u; u.x = 254; u.y = 312; assert.equal(L.tipp(B.M, 254, 330, T.k(), u, B.frei), null, 'ins Leere'); const weit = B.M.gruppen.find(g => frei(g) && Math.hypot(g.x - u.x, g.y - u.y) > 6); assert.equal(L.tipp(B.M, weit.koepfe[0].x, weit.koepfe[0].y, T.k(), u, B.frei), null, 'weit weg: gehen, nicht reden');
});

test('Rat hilft: Die Gruppe geht wirklich dorthin, der Tag zählt es, wer Danke sagt, bleibt dabei', () => {
  for (const [th, re, was] of [['hunger', /Plätze? frei/, 'hunger'], ['wc', /Toiletten.*Meter/, 'wc'], ['preis', /nur /, 'warten']]) {
    const T = auf('13:00'), k = T.k(), g = nimm(T, th, 'familie'), o = wahl(red(g, k), re); assert.ok(o, `${th}: kein Vorschlag`); const name = o.text.split(/[:,]/)[0]; o.wirkung(k); assert.equal(g.ziel.name, name); assert.ok(buch(T, was), was); assert.equal(stand(k).heute.geholfen, 1); assert.equal(thema(B.M, g, k), 'danke');
    const Z = geo().tuer.get(zielVon(name).key), d0 = Math.hypot(g.x - Z.x, g.y - Z.y); T.lauf(6); assert.ok(Math.hypot(g.x - Z.x, g.y - Z.y) < d0 - 2 || g.fort, `${name}: ${d0} Felder weit, kommt nicht näher`);
  }
});

test('Wetter, Uhrzeit, Wartezeit: Das Thema folgt der Lage', () => {
  let T = auf('14:00', KP, { wetter: 'regen' }); const n = B.M.gruppen.filter(frei), l = n.map(g => thema(B.M, g, T.k())); assert.ok(l.filter(t => t === 'regen').length > l.length * 0.2, l.join());
  const g = nimm(T, 'regen'), k = T.k(); wahl(red(g, k), /Ponchos/).wirkung(k); T.vor(1); assert.ok(B.M.ponchos, 'Ponchos ab jetzt'); assert.ok(buch(T, 'regen'));
  T = auf('18:30', [280, 395]); const weg = B.M.gruppen.find(g => g.draussen); assert.equal(thema(B.M, weg, T.k()), 'abschied');
  const F = geo().tuer.get('familien-station'), V = auf('12:00', [F.x, F.y + 5]), S = V.k(), b = [...B.M.schlangen.values()].find(q => q.typ === 'fahrt' && q.leute.length); assert.ok(b, 'keine Schlange im Bild'); const q = L.ausReihe(B.M, b, b.leute[0]); assert.equal(L.ausReihe(B.M, b, b.leute[0]), q, 'dieselbe Person, dasselbe Gespräch'); assert.ok(['warten', 'gleich'].includes(thema(B.M, q, S)));
  q.beschwerde = 'warten'; wahl(red(q, S), /mehr Züge/).wirkung(S); assert.ok(q.antwort.ok, q.antwort.text); V.vor(1); assert.equal(park(S).lies('gaeste').orte.find(o => o.name === b.ziel.name).zusatz, true); q.beschwerde = null; q.dank = false;
  const vor = b.leute.length, h = q.koepfe[0]; tu(S).hin(q, 'Volldampf'); assert.ok(b.leute.length < vor && !b.leute.includes(h), 'verlässt die Schlange'); assert.equal(B.M.gruppen.find(g => g.koepfe.includes(h)).ziel.name, 'Volldampf');
});

test('Kommt mit: Die Klasse läuft hinter der Gruppe her bis zur Bahn, einmal am Tag', () => {
  const T = auf('10:00', KP, { tag: 4 }), g = B.M.gruppen.find(g => g.sonder === L.WIESE); assert.ok(g, 'Klasse steht nicht auf dem Kesselplatz'); assert.equal(g.koepfe.length, 13);
  const k = T.k(), o = wahl(red(g, k), /^Kommt mit/), name = /mit: (.+?)\. /.exec(o.text)[1], Z = geo().tuer.get(zielVon(name).key); o.wirkung(k); assert.equal(k.s.flags['ziel-ort'], `park.${zielVon(name).key}`);
  let weit = 0; const u = T.u; T.lauf(90, () => { const d = Math.hypot(Z.x - u.x, Z.y - u.y); if (d > 2) { u.x += (Z.x - u.x) / d * 0.2; u.y += (Z.y - u.y) / d * 0.2; } if (g.folgt?.spur) weit = Math.max(weit, Math.hypot(g.x - u.x, g.y - u.y)); return !g.folgt; });
  assert.ok(!g.folgt, 'nie angekommen'); assert.ok(weit < 12, `verloren: ${weit}`); assert.ok(buch(T, 'klasse')); assert.equal(stand(k).klasse, parkuhr(k).tag); assert.equal(k.s.flags['ziel-ort'], undefined); T.vor(1); T.lauf(1); assert.ok(!B.M.gruppen.some(q => q.sonder === L.WIESE && q !== g));
  const S = auf('10:00', KP, { tag: 6 }); assert.equal(L.klasseWo(parkuhr(S.k()), stand(S.k())) !== null, parkuhr(S.k()).wochentag < 5, 'nur Montag bis Freitag');
});

test('Reisebus: Abends fehlen zwei, sie stehen auf dem genannten Platz und finden mit der Gruppe zum Tor', () => {
  let T = auf('18:40'); const wo = L.busWo(parkuhr(T.k())), i = A.findIndex(a => a.n === wo), q = L.mitte(i); T = auf('18:40', [q.x, q.y + 3]); const k = T.k(), g = B.M.gruppen.find(g => g.sonder === L.NACHZUEGLER); assert.ok(g, `keiner auf ${wo}`);
  wahl(red(g, k), /Kommt mit/).wirkung(k); assert.equal(stand(k).bus.was, 'sucht'); assert.equal(k.s.flags['ziel-ort'], 'park.tor'); const u = T.u; g.folgt.x = u.x + 9; g.folgt.y = u.y; T.lauf(30, () => { u.x += 0.15; return !g.folgt; }); assert.equal(stand(k).bus.was, 'da'); assert.ok(buch(T, 'bus'));
  const V = auf('18:40', [280, 390]); V.welt.sprich('besucher-busfahrer'); assert.match(V.welt.blatt.text, /Reihe sieben fehlt/); V.welt.waehle(V.welt.blatt.wahl.findIndex(o => /holen/.test(o.text))); assert.match(V.welt.stand.flags['ziel-ort'], /^park\..+platz$/); V.welt.stelle({ zeit: '20:50' }); V.vor(1); V.lauf(1); assert.equal(stand(V.k()).bus.was, 'weg');
});

test('Gedränge: Der Ordner steht am vollen Abschnitt, seine Umleitung gilt in der Simulation, die Gäste meiden ihn, die Gruppe kommt langsamer voran', () => {
  const T = auf('13:00'), k = T.k(), i = A.findIndex(a => a.n === 'Kesselplatz'), S = park(k); assert.ok(!B.M.gruppen.some(g => g.sonder === L.ORDNER)); S.befehl('gaeste', { art: 'umleiten', abschnitt: i, an: true }); T.vor(1); T.lauf(20); const g = B.M.gruppen.find(g => g.sonder === L.ORDNER); assert.ok(g, 'kein Ordner');
  const lage = () => park(T.k()).lies('gaeste').abschnitte[i].sperre; assert.equal(lage(), 'umleitung'); wahl(red(g, T.k()), /Ganz sperren/).wirkung(T.k()); T.vor(1); assert.equal(lage(), 'gesperrt'); wahl(red(g, T.k()), /Wieder aufmachen/).wirkung(T.k()); T.vor(1); assert.equal(lage(), 'frei'); T.vor(1); T.lauf(1); assert.ok(!B.M.gruppen.some(q => q.sonder === L.ORDNER));
  const e = { frei: B.frei, u: T.u, sofort: true }; B.M.voll.set(i, { ampel: 'gelb', dichte: 2.4, sperre: 'frei' }); L.sonderleute(B.M, T.k(), park(T.k()).lies('gaeste'), e); assert.ok(B.M.gruppen.some(q => q.sonder === L.ORDNER), 'ab Gelb'); B.M.voll.delete(i); L.sonderleute(B.M, T.k(), park(T.k()).lies('gaeste'), e); assert.ok(!B.M.gruppen.some(q => q.sonder === L.ORDNER));
  const u = T.u, v0 = T.v.st.speedMult; for (const q of B.M.gruppen.filter(frei).slice(0, 7)) { q.z = 'steht'; q.fest = true; q.mx = u.x + 1.2; q.my = u.y + 0.5; for (const h of q.koepfe) { h.x = q.mx; h.y = q.my; } q.x = q.mx; q.y = q.my; } T.vor(1); T.vor(1); T.lauf(1); assert.ok(L.enge(B.M, u) >= 13); assert.equal(T.v.st.speedMult, v0, 'bei Grün ist niemand im Gedränge'); // langsamer wird man im echten Störfall: besucher-lage.test.mjs
});

test('Beschwerde: hat einen Grund, ein Zeichen und fünfzehn Parkminuten; ohne Antwort liegt sie beim Gästeservice', () => {
  const teuer = T => park(T.k()).befehl('leitung', { art: 'preisstufe', betrieb: 'kesselhaus', stufe: 5 }); let T = auf('13:00'); T.vor(1); T.lauf(1); assert.equal(stand(T.k()).offen, null, 'ohne Grund keine Beschwerde'); assert.ok(teuer(T).ok); for (let i = 0; i < 12 && !stand(T.k()).offen; i++) { T.vor(1); T.lauf(1); }
  const p = stand(T.k()), g = B.M.klage; assert.equal(p.offen?.art, 'preis'); assert.equal(g.beschwerde, 'preis'); const r = red(g, T.k()); assert.equal(r.name, 'Beschwerde'); wahl(r, /normale Preis/).wirkung(T.k()); assert.equal(stand(T.k()).offen, null); T.vor(1); assert.equal(park(T.k()).lies('leitung').betriebe.kesselhaus.stufe, 3);
  T = auf('13:00'); teuer(T); for (let i = 0; i < 12 && !stand(T.k()).offen; i++) { T.vor(1); T.lauf(1); } assert.ok(stand(T.k()).offen); for (let i = 0; i < 18; i++) T.vor(1); const q = stand(T.k()); assert.equal(q.post.length, 1); assert.equal(q.heute.murren, 1); assert.equal(q.offen, null);
  const D = T.v = T.view('park-kassen', 8, 4, 1); T.vor(1); T.welt.punkt('besucher-gaesteservice'); assert.match(T.welt.blatt.text, /Zu teuer: Kesselhaus/); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Freikarten/.test(o.text))); assert.equal(stand(T.k()).post.length, 0); assert.equal(stand(T.k()).treue, 4); assert.ok(D);
  T.welt.zu(); const um = parkuhr(T.k()); stand(T.k()).post = [{ tag: um.tag - 2, um: um.minute, art: 'preis', wo: 'Kesselhaus' }]; T.welt.punkt('besucher-gaesteservice'); assert.match(T.welt.blatt.text, /einen Tag auf Post/); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /Freikarten/.test(o.text))); assert.equal(stand(T.k()).treue, 6, 'nach 24 Stunden kommt nur noch die Hälfte wieder');
});

test('Am Stahltor: Einlass stoppen und öffnen wirkt, abends Abschied, Bilanz und Umfrage', () => {
  const W = auf('08:50', [280, 389]), wo = id => { const s = F.stand(W.welt.figuren, F.figur(W.welt.figuren, id), W.welt.lage); return s && [Math.floor(s.x), Math.floor(s.y)]; }, um = zeit => { W.welt.stelle({ zeit }); W.vor(1); }; assert.deepEqual([wo('besucher-einlass'), wo('besucher-busfahrer-halt'), wo('besucher-busfahrer')], [[278, 390], [336, 409], null]); um('19:30'); assert.deepEqual([wo('besucher-einlass'), wo('besucher-busfahrer-halt'), wo('besucher-busfahrer')], [[278, 390], null, [284, 390]]); um('22:30'); assert.deepEqual([wo('besucher-einlass'), wo('besucher-busfahrer')], [null, null]);
  const T = auf('10:00', [280, 389]); T.welt.sprich('besucher-einlass'); assert.match(T.welt.blatt.text, /im Park/); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /stoppen/.test(o.text))); T.vor(1); assert.equal(park(T.k()).lies('gaeste').einlass.offen, false); assert.match(amTor(T.k()), /^Zu\./); T.welt.schliesse?.(); T.welt.sprich('besucher-einlass'); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /aufmachen/.test(o.text))); T.vor(1); assert.equal(park(T.k()).lies('gaeste').einlass.offen, true);
  const V = auf('18:30', [280, 395]), k = V.k(); assert.match(umfrage(k), /Noch keiner/); for (const g of B.M.gruppen.filter(g => g.draussen).slice(0, 5)) { const r = red(g, k); wahl(r, /Drei Fragen/).wirkung(k); wahl(r, /wieder\?/).wirkung(k); } while (stand(k).heute.umfrage.length < 5) stand(k).heute.umfrage.push({ warten: 5, preis: false, wieder: true }); assert.match(umfrage(k), /Zettel/); assert.match(bilanz(k), /von 100/); assert.match(amTor(k), /./);
});

// Wie jemand, der spielt: alle ansprechen, die da sind, und antworten. Kein Thema, kein Ziel und keine Seite wird von Hand gesetzt
test('Gästebuch: Die Seiten kommen aus Gesprächen, wie sie im Park entstehen', () => {
  const hat = new Set(), offen = new Set(['weg', 'warten', 'zusatz', 'steht', 'regen', 'kalt', 'hunger', 'wc', 'preis', 'essen', 'lob', 'raeumung', 'tor', 'umfrage']); // Klasse, Bus und Gedränge haben ihren eigenen Test mit dem ganzen Weg
  const fragt = (T, seiten, minuten = 12, rat = RAT) => { for (let m = 0; m < minuten && seiten.some(q => !hat.has(q)); m++) { const l = B.M.gruppen.filter(g => !g.sonder && !g.dank); for (const S of [...(B.M.schlangen?.values() || []), ...(B.M.haus?.reihen || [])]) if (S.leute[0]) l.push(L.ausReihe(B.M, S, S.leute[0]));
    for (const g of l) for (const e of red(g, T.k()).rede) for (const o of e.wahl) { const vor = Object.keys(T.welt.stand.alben['besucher-buch'] || {}).length; if (!o.wirkung || g.dank) continue; if (g.fort) continue; if (!rat.test(o.text)) continue; o.wirkung(T.k()); for (const id of Object.keys(T.welt.stand.alben['besucher-buch'] || {})) hat.add(id); if (Object.keys(T.welt.stand.alben['besucher-buch'] || {}).length > vor || g.dank) break; } T.vor(1); T.lauf(1); } for (const q of seiten) { assert.ok(hat.has(q), `Seite „${q}“ nicht zu bekommen, da: ${[...hat].join()}`); offen.delete(q); } };
  const RAT = /Meter|mehr Züge|Wasser und Kekse|nur .*Minute|Ponchos|Lohnt|Gästebuch|Wir machen auf|nächsten Ausgang|Drei Fragen|wieder\?/, tuer = key => { const t = geo().tuer.get(key); return [Math.floor(t.x), Math.floor(t.y) + 2]; };
  fragt(auf('13:00', KP), ['weg', 'hunger', 'wc', 'preis', 'lob'], 30); fragt(auf('13:00', tuer('schweber-station')), ['zusatz'], 12, /mehr Züge/); fragt(auf('13:00', tuer('schweber-station')), ['warten'], 12, /nur .*Minute/); fragt(auf('14:00', KP, { wetter: 'regen' }), ['regen']); fragt(auf('13:00', KP, { wetter: 'schnee' }), ['kalt']); fragt(auf('13:00', [8, 9], { karte: 'park-kesselhaus' }), ['essen']);
  const N = auf('13:00', tuer('schweber-station')), a = park(N.k()).befehl('bahnen', { art: 'notstopp', bahn: 'Der Dschungel-Schweber' }); assert.ok(a.ok, a.text); N.vor(1); fragt(N, ['steht'], 12, /Wasser und Kekse/);
  const E = auf('10:00', [280, 404]); assert.ok(park(E.k()).befehl('gaeste', { art: 'einlass', offen: false }).ok); for (let i = 0; i < 12; i++) { E.vor(1); E.lauf(5); } assert.ok([...B.M.schlangen.values()].filter(S => S.typ === 'einlass').some(S => S.leute.length > 6), 'vor dem geschlossenen Tor staut es sich'); fragt(E, ['tor']); assert.equal(park(E.k()).lies('gaeste').einlass.offen, true);
  fragt(auf('18:30', [280, 395]), ['umfrage'], 20); const R = auf('13:00', KP), r = park(R.k()).befehl('sicherheit', { art: 'raeumung', grund: 'Übung' }); assert.ok(r.ok, r.text); R.vor(1); fragt(R, ['raeumung'], 25); assert.equal(offen.size, 0);
});

test('Merkzettel übersteht Speichern und Unsinn, das Gästebuch kennt jede Seite, ohne Simulation redet das Tor trotzdem', () => {
  const quelle = (f => f.map(x => x.toString()).join('\n'))([gespraech, L.angekommen, L.tu]), T = auf('13:00'), k = T.k(); for (const e of sammlungen['besucher-buch'].eintraege) { assert.ok(new RegExp(`'${e.id}'`).test(quelle), `Seite ${e.id}`); const g = nimm(T, 'lob'); erledigt(g, e.id)(k); assert.ok(buch(T, e.id), e.id); g.fest = true; g.art = 'x'; g.fest = null; }
  const p = stand(k); assert.deepEqual(clean(JSON.parse(JSON.stringify(p))), p); assert.deepEqual(clean(undefined), clean({ heute: 'quatsch' })); assert.deepEqual(clean({ post: [{ art: 'quatsch' }], offen: { art: 'preis' }, treue: -4 }).post, []);
  setSimulation(null); try { const U = auf('10:00', [280, 389]); U.welt.sprich('besucher-einlass'); assert.ok(U.welt.blatt.text.length > 5); U.welt.sprich('besucher-busfahrer'); assert.equal(B.M.gruppen.length, 0); } finally { setSimulation(); }
});

test('Müdigkeit, Budget, Zeitfenster: Uhrzeit und Frist stimmen, vom eigenen Kind redet nur, wer eins dabeihat', () => {
  const KIND = /\bKind(er)?\b|\b[Dd](er|ie|en) Kleinen?\b|\bPapa\b/, n = {}, alle = r => JSON.stringify(r);
  for (const zeit of ['09:40', '12:30', '16:30', '18:50', '19:40', '19:52', '21:00']) { const T = auf(zeit), k = T.k(), min = parkuhr(k).minute;
    for (const g of B.M.gruppen.filter(frei)) for (const th of ['muede', 'budget', 'fenster', 'kalt', 'warten', 'preis', 'lob']) for (let i = 0; i < 3; i++) {
      const nr = g.nr; g.nr += i * 1000; g.thema = th; const r = red(g, k), t = alle(r), wo = `${zeit} ${g.art} ${t}`; g.nr = nr; g.thema = null; g.dank = false; n[r.thema] = (n[r.thema] || 0) + 1;
      if (g.art !== 'familie') assert.doesNotMatch(t, KIND, wo); assert.doesNotMatch(t, /undefined|in eine Minute/, wo);
      if (/noch lange nicht acht/.test(t)) assert.ok(min >= 840 && min < 1080, wo); if (/erst Mittag/.test(t)) assert.ok(min >= 690 && min < 840, wo); if (/ein paar Stunden/.test(t)) assert.ok(min <= 1080, wo); if (/Um acht ist Schluss|Bis acht/.test(t)) assert.ok(min >= 1080 && min < 1200, wo);
      if (r.thema === 'fenster') { const m = +(/(?:in|noch) (\d+) Minuten/.exec(t)?.[1] || 1); assert.equal(/zehn Minuten vorher|so lange/.test(t), m > 10, wo); assert.ok(min + m < 1200, wo); }
    } }
  for (const th of ['muede', 'budget', 'fenster']) assert.ok(n[th] > 20, `${th}: ${n[th]}`);
});
