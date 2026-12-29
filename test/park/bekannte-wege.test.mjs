// Paket „bekannte“: Keiner springt, keiner redet von etwas, das nicht da ist, und nichts lässt sich auspressen (js/park/bekannte/leute.js, zeichen.js, Tagesläufe).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spiel, K, F } from './bekannte-hilfe.mjs';
import { ORTE, fakeG } from './hilfe.mjs';
import { HALTE, KAEUFER, UNTERWEGS } from '../../js/park/bekannte/fuehrung.js';
import { JO, MA, SITZEN } from '../../js/park/bekannte/kraemers.js';
import { CH, HI } from '../../js/park/bekannte/ruethers.js';
import { schicht, stuehle } from '../../js/park/bekannte/leute.js';

const kurz = id => id.slice(9), Z = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, IDS = KAEUFER.map(q => q.id);
const mitte = o => { const [a, b, c, d] = ORTE[o].rect; return [(a + c + 1) / 2, (b + d + 1) / 2]; };
// Führung mit den drei Würfen verlieren: Stimmung 0
function verliere(T) {
  T.wuerfel(0.99); T.sprich(kurz(T.z().wer[0])); T.wahl(/Mir nach/); T.wahl(/geh vor/);
  for (let i = 0; i < 4; i++) { const h = HALTE.find(q => q.id === T.z().ziele[T.z().n]); T.geh('park-gaenge', ...mitte(h.ort)); T.welt.waehle(T.welt.blatt.wahl.findIndex(q => h.wahl.find(w => w.text === q.text)?.chance)); }
  T.geh('park', 315, 182); T.wuerfel(0); assert.match(T.text(), /Bewertung/);
}

test('Die Käufer gehen zu Fuß: vor neun ist keiner im Park, danach kommt jeder durchs Tor, und niemand macht einen Satz', () => {
  const T = spiel({ zeit: '08:20', x: 275, y: 380 }), alt = {}; let spruenge = 0, frueh = 0;
  const schau = () => { for (const id of T.z().wer) { const p = T.fig(kurz(id)), a = alt[id]; if (p && a && p.karte === a.karte && Math.hypot(p.x - a.x, p.y - a.y) > 1.6) spruenge++; if (p && T.welt.lage.min < 540 && p.karte === 'park' && p.y < 388) frueh++; alt[id] = p && { karte: p.karte, x: p.x, y: p.y }; } };
  assert.ok(T.z().wer.every(id => T.fig(kurz(id)).y > 426), 'sie warten auf dem Parkplatz'); assert.match(T.sprich(kurz(T.z().wer[0])), /Um neun/); T.welt.zu(); schau();
  while (T.welt.lage.min < 636) { T.lauf(500); schau(); if (Math.abs(T.welt.lage.min - 560) < 0.06) for (const id of T.z().wer) { const p = T.fig(kurz(id)); assert.ok(Math.hypot(p.x - 265.5, p.y - 363.5) < 9, `${id} steht um 09:20 bei Moshe`); } }
  assert.equal(frueh, 0, 'keiner vor neun hinter dem Tor'); assert.equal(spruenge, 0, 'keiner springt');
  for (const id of T.z().wer) { const p = T.fig(kurz(id)); assert.ok(Math.hypot(p.x - 285.5, p.y - 191.5) < 4, `${id} um 10:36 am Felsen (${p.x}/${p.y})`); }
  // ein Gespräch unterwegs: Danach geht er von dort weiter, wo er stand
  const V = spiel({ zeit: '10:00' }); while (V.welt.lage.min < 614) V.lauf(500); const w = kurz(V.z().wer[0]), vor = V.fig(w); assert.ok(vor.geht); V.sprich(w); V.lauf(500); V.welt.zu(); V.lauf(100); V.lauf(100); const nach = V.fig(w); assert.ok(nach && Math.hypot(nach.x - vor.x, nach.y - vor.y) < 2, 'nach dem Gespräch steht er noch da');
  // nach der Absage: erst zu Moshe, dann heim; keiner löst sich vor den Augen der Gruppe auf
  const A = spiel({ zeit: '11:00' }); A.sprich(kurz(A.z().wer[2])); A.wahl(/gibt es nicht/); A.welt.zu(); for (let i = 0; i < 300; i++) A.lauf(500); { const p = A.fig(kurz(A.z().wer[0])); assert.ok(Math.hypot(p.x - 314.5, p.y - 185.5) < 6, 'bei Moshe'); assert.match(A.sprich(kurz(A.z().wer[0])), /Erst das Geld/); }
  A.zeit('12:45'); assert.equal(A.fig(kurz(A.z().wer[0])).e.tut, 'geht zum Auto'); A.zeit('19:40'); assert.equal(A.fig(kurz(A.z().wer[0])), null, 'abends sind sie weg');
});
test('Der Gänsemarsch holt auf, statt zu springen, und wer die Führung unten abbricht, sieht sie zu Fuß hinausgehen', () => {
  const T = spiel({ zeit: '11:00', x: 288, y: 196 }); T.sprich(kurz(T.z().wer[0])); T.wahl(/Mir nach/); T.wahl(/geh vor/); T.welt.zu(); T.lauf(50);
  let vor = Object.fromEntries(T.z().wer.map(id => [id, T.fig(kurz(id))])); for (let i = 0; i < 40; i++) { T.v.u.x -= 0.15; T.lauf(50); for (const id of T.z().wer) { const p = T.fig(kurz(id)); assert.ok(Math.hypot(p.x - vor[id].x, p.y - vor[id].y) < 1.6, `${id} springt`); vor[id] = p; } }
  T.geh('park-gaenge', ...mitte('park-gaenge.serverraum')); T.lauf(500); assert.ok(T.z().wer.every(id => T.fig(kurz(id)).karte === 'park-gaenge')); T.welt.zu(); T.sprich(kurz(T.z().wer[1]));
  if (T.welt.blatt.wahl.every(o => !/brechen/.test(o.text))) { T.wahl(/./); T.sprich(kurz(T.z().wer[1])); } T.wahl(/brechen/); T.welt.zu(); T.lauf(500);
  const wer = kurz(T.z().wer[0]); assert.equal(T.fig(wer).karte, 'park-gaenge', 'er steht noch unten'); assert.ok(T.fig(wer).geht, 'und geht'); let karten = new Set(); for (let i = 0; i < 700; i++) { T.lauf(500); karten.add(T.fig(wer)?.karte); } assert.deepEqual([...karten], ['park-gaenge', 'park']); assert.equal(T.fig(wer).e.tut, 'geht zum Auto');
});
test('Fehler von gestern und Führung von heute kommen sich nicht in die Quere: nach „Halbe-halbe“ stehen zwei am Informationspunkt und vier andere am Felsen', () => {
  const T = spiel({ zeit: '11:00' }), gestern = [...T.z().wer]; verliere(T); T.wahl(/Moshe, kommst/); T.wahl(/Halbe-halbe/); assert.ok(T.album('moshe')); T.nacht('10:12'); T.geh('park', 337, 197);
  assert.equal(T.z().phase, 'kauft'); assert.equal(T.z().kommen.length, 2); assert.ok(T.z().kommen.every(id => gestern.includes(id) && !T.z().wer.includes(id)), 'nicht dieselben Leute'); assert.equal(new Set(T.z().wer).size, 4);
  assert.ok(T.zustaende().includes('bekannte-klage')); for (const id of T.z().kommen) { const p = T.fig(kurz(id)); assert.ok(Math.hypot(p.x - 338.5, p.y - 193.5) < 1.5, `${id} beschwert sich dort`); assert.match(T.sprich(kurz(id)), /ein Lüfter/); } assert.ok(!T.kann(/Führung jetzt/), 'es gibt heute schon eine Gruppe');
  T.zeit('10:41'); T.geh('park', 288, 196); for (const id of T.z().wer) { assert.match(T.sprich(kurz(id)), /unsere Führung/, id); assert.ok(T.kann(/Mir nach/), id); } T.wahl(/Mir nach/); assert.equal(T.z().phase, 'laeuft'); assert.equal(T.z().klage, T.welt.lage.tag, 'die Beschwerde bleibt daneben offen');
  // ohne Verkaufstag: Alle vier von gestern sind da, zwei reden, zwei stehen dahinter
  const V = spiel({ zeit: '11:00' }); verliere(V); V.wahl(/Schönen Tag/); V.nacht('10:15'); V.geh('park', 337, 197); assert.equal(V.z().phase, ''); const still = V.z().wer.filter(id => !V.z().kommen.includes(id)); assert.equal(still.length, 2); for (const id of still) { const p = V.fig(kurz(id)); assert.ok(Math.hypot(p.x - 341, p.y - 192.5) < 3.5, `${id} steht dahinter`); assert.match(V.sprich(kurz(id)), /Ich nick nur/); }
  V.sprich(kurz(V.z().kommen[0])); assert.match(V.wahl(/Führung jetzt/), /da hinten/); assert.equal(V.z().phase, 'laeuft');
});
test('Moshe kommt zur Abrechnung herüber und bleibt nicht zwölf Felder weiter stehen; geredet wird über das Geschäft einmal je Führung', () => {
  const T = spiel({ zeit: '11:00' }); verliere(T); T.wahl(/Moshe, kommst/); assert.match(T.text(), /kurz ein Baum/); for (let i = 0; i < 40; i++) T.lauf(100); const p = T.fig('moshe'); assert.ok(p.karte === 'park' && Math.hypot(p.x - T.v.u.x, p.y - T.v.u.y) < 2.5, `er steht daneben (${p.x}/${p.y})`);
  const sats = T.e.sats; T.wahl(/Halbe-halbe/); assert.equal(T.e.sats, sats + 250); for (let i = 0; i < 5; i++) { T.sprich('moshe'); T.wahl(/über dein Geschäft/); assert.match(T.text(), /besprochen/); assert.ok(!T.kann(/Halbe|Offiziell|Schluss/)); } assert.equal(T.e.sats, sats + 250);
});
test('Moshes Tageslauf kennt den Stand: nach „Schluss damit“ und an einem Tag ohne Verkauf bietet er keine Führung an und zählt abends keine', () => {
  const hoere = (T, zeiten) => zeiten.map(z => { T.zeit(z); const l = [0, 0.9, 0.4, 0, 0.9, 0.4].map(r => { T.wuerfel(r); return T.sprich('moshe'); }); T.kauf ||= T.kann(/auch so ein Paket/); return l.join(' '); }).join(' ');
  const TAG = ['08:40', '09:30', '11:30', '15:00', '18:00', '19:20', '21:00'];
  const T = spiel({ zeit: '11:00' }); verliere(T); T.wahl(/Moshe, kommst/); T.wahl(/Schluss/); T.nacht('08:35'); T.kauf = false; let t = hoere(T, TAG); assert.doesNotMatch(t, /Nur heute|Vier Leute|Verkauft: vier|Diamant/); assert.match(t, /firmiere um/); assert.match(t, /Verkauft: nichts/); assert.equal(T.kauf, false, 'kein Kaufknopf');
  const V = spiel({ zeit: '09:30' }); assert.match([1, 2, 3].map(() => V.sprich('moshe')).join(' '), /Nur heute!/); V.zeit('11:00'); verliere(V); V.nacht('08:35'); t = hoere(V, TAG); assert.equal(V.z().phase, ''); assert.doesNotMatch(t, /Nur heute!|Vier Leute|Verkauft: vier/); assert.match(t, /heute nichts/);
  const G = spiel({ zeit: '11:00' }); G.sprich(kurz(G.z().wer[0])); G.wahl(/gibt es nicht/); assert.match(hoere(G, ['21:00']), /Zurückgegeben: vier/);
});
test('Hildegards Auftrag führt zu Christian, wo immer er ist, zieht mit ihm um und steht oben als Zustand', () => {
  for (const [zeit, ort] of [['08:50', 'park.tor'], ['10:30', 'park-gaenge.buero'], ['12:30', 'park.kesselplatz'], ['14:01', 'park-kesselhaus.gastraum'], ['15:30', 'park-gaenge.buero'], ['17:10', 'park-gaenge.sicherheitszentrale']]) {
    const T = spiel({ zeit }); T.sprich('hildegard'); T.wahl(/zu tun/); assert.equal(T.s().flags['ziel-ort'], ort, zeit); const tut = T.fig('christian').e.tut; assert.ok(T.text().includes(tut), `${zeit}: ${T.text()}`); assert.ok(T.zustaende().includes('bekannte-auftrag')); }
  const T = spiel({ zeit: '14:01' }); T.sprich('hildegard'); T.wahl(/zu tun/); T.wahl(/nachher/); assert.equal(T.s().flags['ziel-ort'], 'park-kesselhaus.gastraum'); T.welt.zu(); T.zeit('14:16'); T.lauf(6000); assert.equal(T.s().flags['ziel-ort'], 'park-gaenge.buero', 'der Wegweiser zieht mit ihm um');
  T.zeit('15:00'); T.geh('park-gaenge', ...mitte('park-gaenge.buero')); T.sprich('christian'); T.wahl(/Um sechs ist Essen/); assert.equal(T.s().flags['ziel-ort'], undefined); assert.ok(!T.zustaende().includes('bekannte-auftrag'));
  T.sprich('hildegard'); assert.match(T.wahl(/Wo sind die anderen/), new RegExp(T.fig('christian').e.tut)); assert.match(T.text(), new RegExp(`Ramona ${T.fig('ramona').e.tut}`));
});
test('Christian gibt nur die Hand, wenn er da ist: Er wartet bei einer Führung im Büro; ist er weg, bekommt das Foto den Händedruck', () => {
  const T = spiel({ zeit: '12:30' }); assert.equal(T.fig('christian').e.ort, 'park.kesselplatz'); while (!T.z().ziele.includes('hand')) { T.nacht('12:30'); } T.geh('park', 288, 196); T.sprich(kurz(T.z().wer[0])); T.wahl(/Mir nach/); T.wahl(/geh vor/); T.lauf(6000); T.zeit('13:20');
  const h = HALTE.find(q => q.id === 'hand'); assert.equal(T.fig('christian').e.ort, 'park-gaenge.buero'); T.z().n = T.z().ziele.indexOf('hand'); T.geh('park-gaenge', ...mitte(h.ort)); assert.match(T.wahl(/gehört ihm der Laden/), /Christian gibt allen die Hand/); assert.equal(T.merk('christian').hand, 1);
  const V = spiel({ zeit: '12:30' }); while (!V.z().ziele.includes('hand')) V.nacht('12:30'); V.sprich(kurz(V.z().wer[0])); V.wahl(/Mir nach/); V.wahl(/geh vor/); V.z().n = V.z().ziele.indexOf('hand'); V.geh('park-gaenge', ...mitte(h.ort)); assert.match(V.wahl(/gehört ihm der Laden/), /dem Foto die Hand/); assert.equal(V.merk('christian').hand, undefined);
});
test('Zur Abendshow sind alle pünktlich, die eine ansehen wollen, jeder auf seinem eigenen Feld; Christian und Jörg gehen zu ihren Verabredungen', () => {
  const T = spiel({ zeit: '16:00', x: 186, y: 172 }); T.s().merk[CH] = { bescheid: T.welt.lage.tag }; T.s().merk[JO] = { besuch: T.welt.lage.tag }; T.lauf(6000);
  T.zeit('17:20'); assert.notEqual(T.fig('christian').karte, 'park-pyramide'); T.zeit('17:40'); assert.ok(T.fig('christian').geht, 'er ist unterwegs zum Tisch'); T.zeit('18:00'); assert.equal(T.fig('christian').haltung, 'sitzt');
  T.zeit('19:29'); const da = ['hildegard', 'christian', 'moshe', 'maita', 'joerg', 'jana', 'finn', 'vater', 'mutter', 'stefan'].map(id => [id, T.fig(id)]); for (const [id, p] of da) assert.ok(p.karte === 'park' && !p.geht && p.e.ort === 'park.hafenbecken', `${id} steht um 19:29 am Hafen (${p.e.tut})`);
  assert.equal(new Set(da.map(([, p]) => `${p.x}/${p.y}`)).size, 10, 'jeder hat sein eigenes Feld'); assert.ok(!T.fig('ramona').geht); const m = T.fig('mutter'), maita = T.fig('maita'); assert.ok(m.haltung === 'sitzt' && m.y < maita.y && Math.abs(m.x - maita.x) < 6, 'sie sitzt wirklich in der Reihe hinter Maita');
  T.zeit('20:25'); assert.ok(T.fig('joerg').geht, 'Jörg ist unterwegs'); T.zeit('20:46'); assert.equal(T.fig('joerg').karte, 'park-hafenhotel-og5'); T.zeit('22:35'); assert.equal(T.fig('joerg').e.ort, 'park-hafenhotel-og5.zimmer-527'); assert.ok(ORTE['park-hafenhotel-og5.zimmer-527'].tags.includes('suite'));
});
test('Maita stellt die Stühle einzeln hin und ist dabei; gemalt wird keiner, solange sie noch unterwegs ist', () => {
  const T = spiel({ zeit: '17:00', x: 186, y: 172 }), male = () => { let n = 0; const g = fakeG(); g.fillRect = () => { n++; }; schicht.boden(g, { s: T.s(), L: T.welt.lage, W: T.welt.figuren, karte: 'park', TILE: 16 }); return n; };
  assert.equal(male(), 0); const n = ['17:06', '17:14', '17:26'].map(z => { T.zeit(z); const p = T.fig('maita'); assert.ok(p.karte === 'park' && Math.abs(p.x - 184.5) < 1, `Maita steht um ${z} dabei`); return male(); }); assert.ok(n[0] > 0 && n[1] > n[0] && n[2] > n[1], n.join());
  F.setze(F.figur(T.welt.figuren, MA), 'park', 300, 300, {}); assert.equal(male(), 0, 'ohne Maita keine Stühle'); F.figur(T.welt.figuren, MA).lokal = null;
  T.zeit('17:40'); assert.equal(T.fig('maita').haltung, 'sitzt'); { const A = spiel({ zeit: '20:09', x: 186, y: 172 }), k = () => ({ s: A.s(), l: A.welt.lage }); while (A.welt.lage.min < 1236) { A.lauf(1000); for (const [i, id] of SITZEN.entries()) { const p = A.fig(kurz(id)); if (p.haltung === 'sitzt' && p.karte === 'park') assert.ok(stuehle(k()) > i, `${id} sitzt um ${A.welt.lage.zeit} ohne Stuhl`); } } assert.equal(stuehle(k()), 0); }
  T.wuerfel(0); T.sprich('maita'); assert.match(T.wahl(/noch frei/), /Er weiß es noch nicht/, 'Jörg ist noch nicht da'); const V = spiel({ zeit: '18:40', x: 186, y: 172 }); V.sprich('maita'); assert.match(V.wahl(/noch frei/), /Jörg, nimm/);
});
test('Nichts lässt sich auspressen: Wer dieselben Antworten am selben Tag immer wieder gibt, bekommt ab dem vierten Mal keine Sats und keinen Ruf mehr', () => {
  let n = 0;
  for (const zeit of ['09:20', '12:20', '15:30', '17:50', '18:40', '20:50']) for (const id of ['hildegard', 'christian', 'micha', 'ramona', 'viktor', 'moshe', 'joerg', 'maita', 'jana', 'finn', 'stefan', 'vater', 'mutter']) {
    const T = spiel({ zeit }), tag = T.welt.lage.tag; T.s().flags.zimmer = true; T.s().merk[JO] = { besuch: tag }; T.lauf(6000);
    const konto = () => [T.e.sats, ...['familie', 'gaeste', 'kraemer'].map(q => T.s().ruf[q] || 0)];
    for (let runde = 0; runde < 4; runde++) { const wege = new Set(); // jede Runde geht jede Antwort einmal durch, bis vier tief
      for (let mal = 0; mal < 25; mal++) { T.s().werte.kater = 90; const vor = konto(), pfad = []; T.sprich(id);
        while (T.welt.blatt?.wahl?.length && pfad.length < 4) { const w = T.welt.blatt.wahl.findIndex(o => !o.aus && ![...wege].some(p => p === [...pfad, o.text].join(' > '))); if (w < 0) { wege.add(pfad.join(' > ')); break; } pfad.push(T.welt.blatt.wahl[w].text); T.welt.waehle(w); if (T.welt.akt) break; if (!T.welt.blatt?.wahl?.some(o => !/Bis später/.test(o.text))) { wege.add(pfad.join(' > ')); break; } }
        if (T.welt.akt || pfad.length === 4) wege.add(pfad.join(' > ')); for (let i = 0; i < 200 && T.welt.akt; i++) T.lauf(250); T.welt.zu(); if (T.welt.lage.tag !== tag || !pfad.length) break; n++;
        const d = konto().map((x, i) => x - vor[i]); if (runde >= 3) assert.ok(d.every(x => x <= 0), `${zeit} ${id}: „${pfad.join(' > ')}“ bringt in Runde ${runde + 1} noch ${d}`); } } }
  assert.ok(n > 800, `${n} Antworten`);
  // Jörg bezahlt die Besichtigung einmal, nicht jeden Abend
  const T = spiel({ zeit: '09:20' }); T.s().flags.zimmer = true; T.sprich('joerg'); T.wahl(/Was kostet denn/); T.wahl(/ansehen/); T.zeit('20:50'); const sats = T.e.sats; T.sprich('joerg'); assert.equal(T.e.sats, sats + 350); T.nacht('09:20'); T.sprich('joerg'); T.wahl(/Was kostet denn/); assert.ok(!T.kann(/ansehen/));
});
test('Unterirdische Sprüche fallen nur unter der Erde, und jedes Versprechen fällt reihum einmal aus', () => {
  for (const t of UNTERWEGS.oben.flat()) assert.doesNotMatch(t, /UNTER|unten|Leitung|Flur|Schlüsselbund/); assert.ok(UNTERWEGS.unten.flat().some(t => /UNTER dem Park/.test(t)));
  const fehlt = []; const T = spiel({ zeit: '11:00' }); for (let i = 0; i < 5; i++) { const z = T.z(); z.touren = i; z.phase = ''; z.naechste = T.welt.lage.tag + 1; T.nacht('11:00'); assert.equal(T.z().phase, 'kauft' === T.z().phase ? 'kauft' : 'wartet'); fehlt.push(...HALTE.map(h => h.id).filter(id => !T.z().ziele.includes(id))); }
  assert.deepEqual([...fehlt].sort(), HALTE.map(h => h.id).sort(), 'fünf Verkaufstage, fünf verschiedene Lücken');
});
test('Kein Satz des Pakets nennt etwas aus der Ibiza-Welt, und Moshe-Witze gehen nur über sein Geschäft', () => {
  const FREMD = /ibiza|playa|urlaub(?!sreif)|bändchen|\bpool|lobby|la sal|strand|all-inclusive|rezeption|buffet|hochwasser|animat|resort/i, GELD = /münz|geiz|feilsch|wucher|zins|nase/i, ordner = new URL('../../js/park/bekannte/', import.meta.url); let n = 0;
  for (const f of readdirSync(ordner)) for (const zeile of readFileSync(new URL(f, ordner), 'utf8').split('\n')) { if (/^\s*(\/\/|\/\*)/.test(zeile)) continue; const code = zeile.replace(/ \/\/ .*$/, '').replace(/\/\*.*?\*\//g, '');
    for (const [, a, b] of code.matchAll(/'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) { const t = (a ?? b).replace(/\$\{[^}]*\}/g, '').replace(/\bpark[\w-]*\.[\w:-]+/g, ''); if (!/ /.test(t)) continue; n++; assert.doesNotMatch(t, FREMD, `${f}: ${t}`); if (/moshe|fuehrung/.test(f)) assert.doesNotMatch(t, GELD, `${f}: ${t}`); } }
  assert.ok(n > 500, `${n} Sätze`);
});
