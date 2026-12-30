// Paket bahnen in der Testwelt: anstehen, einsteigen, mitfahren über alle Karten, Pass und Foto, vorgehen, Viktor, Stillstand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, fakeG, testWelt } from './hilfe.mjs';
import { inReihe } from '../../js/ibiza/figuren.js';
import { setWetter, stelle as stelleUhr } from '../../js/ibiza/uhr.js';
import { REG, als } from '../../js/ibiza/kern.js';
import { offen, park } from '../../js/park/simwelt.js';
import { ALLE, BAHNEN, ausstieg, lage, wagenLage } from '../../js/park/bahnen/plan.js';
import { clean } from '../../js/park/bahnen/index.js';
import * as Lauf from '../../js/park/bahnen/lauf.js';
import { faelle } from '../../js/park/sicherheit/lage.js';
import { szene, haltAn } from '../../js/park/sicherheit/szene.js';
import { zustand } from '../../js/park/bild/bahnen.js';
import { leute, maleBuehne, maleWartende, projektion, warteplaetze } from '../../js/park/bahnen/kulisse.js';

const T0 = Date.UTC(2027, 1, 3, 9, 0);
// Welt um 11 Uhr an der Station von b; folge() stellt die Ansicht auf die Karte, die die Welt verlangt
function an(b, { team, zeit = '11:00' } = {}) {
  Lauf.vergiss(); /* neue Welt, neue Fahrplanuhren: Sonst stehen die Boote noch dort, wo der Test davor seinen Tag beendet hat */ stelleUhr({ zeit }, T0); const T = testWelt({ t: T0, ...(team && { team }) }), p = ORTE[b.ein[0]].spots.einstieg[0], n = team?.length || 3; T.view(b.halle, p[0], p[1], n); T.vor(1);
  T.folge = () => { for (const o of T.e.versetzt.splice(0)) T.view(o.karte, o.x, o.y, n); };
  T.fahre = (sek, bis = () => !T.welt.akt) => { for (let i = 0; i < sek * 4 && !bis(); i++) { T.e.t += 250; T.welt.takt(250); T.folge(); } };
  T.male = (x, y) => { const v = T.v; v.st.objs ||= []; for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, fakeG(), { x0: x - 9, y0: y - 14, x1: x + 9, y1: y + 14 }, T.e.t); };
  return T;
}
const ende = () => stelleUhr({ versatz: 0 });
const waehle = (T, wort) => { const i = T.welt.blatt?.wahl?.findIndex(o => o.text.includes(wort)); assert.ok(i >= 0, `Option „${wort}“ fehlt: ${T.welt.blatt?.art} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))} ${T.welt.blatt?.text}`); T.welt.waehle(i); };

test('Mitfahren: Alle 14 Bahnen vom Einsteigen bis zum Ausstieg, danach klebt das Foto im Pass', () => { try {
  for (const b of ALLE) {
    const T = an(b, { team: ['christian', 'hildegard', 'micha'] }); T.welt.starteAkt(`${b.id}-fahrt`); assert.equal(T.welt.akt?.id, `${b.id}-fahrt`, b.x);
    let hoechst = 0, karten = new Set(), versteckt = false; T.fahre(200, () => { karten.add(T.welt.karte ?? ''); const F = T.welt.akt?.fahrt; if (F) hoechst = Math.max(hoechst, F.tempo); versteckt ||= !!T.view && !!zustand().kamera; return !T.welt.akt; });
    T.folge(); assert.ok(!T.welt.akt, `${b.x}: kommt an`); const A = T.e.save.pakete.bahnen;
    assert.ok(T.e.save.alben['bahnen-pass']?.[b.x] != null, `${b.x}: Stempel`); assert.equal(A.fahrten, 1); assert.deepEqual(A.bild[b.x].wer, ['christian', 'hildegard', 'micha']); assert.equal(A.bild[b.x].fotos.length, b.foto.length); assert.ok(hoechst > 1, b.x); assert.ok(versteckt, `${b.x}: die Kamera fährt mit`);
    assert.deepEqual(clean(JSON.parse(JSON.stringify(A))), A, 'der Stand übersteht das Speichern');
  }
} finally { ende(); } });

test('Aussteigen: neben der Schiene, nicht auf dem Zug', () => { for (const b of ALLE) {
  const h = ausstieg(b), O = ORTE[h.ort], p = O.spots[h.platz]?.[h.i]; assert.ok(p, `${b.x}: ${h.ort} hat das Feld ${h.platz} ${h.i}`);
  if (b.boot || b.art === 'turm') continue; // Boote liegen am Steg, der Turm hat keine Schiene
  const F = Lauf.neueFahrt(b, ['christian']); Lauf.vergiss(); for (let i = 0; i < 3000 && !F.fertig; i++) { Lauf.fahre(F, 200); if (F.z && F.karte === O.map) { const q = lage(b, F.z), d = Math.hypot(q.x - p[0], q.y - p[1]); assert.ok(d >= 1.4, `${b.x}: ${d.toFixed(1)} Felder neben der Mitte der Schiene`); } }
} });

test('Anstehen: hinter den Leuten einreihen, vorn einsteigen, die Fahrt beginnt; die Schlange ist den ganzen Tag besetzt', () => { try {
  const b = BAHNEN.grotte, T = an(b, { team: ['christian', 'hildegard'] });
  for (const zeit of ['09:10', '13:00', '18:30']) { stelleUhr({ zeit }, T0); const Q = testWelt({ t: T0 }); Q.view(b.halle, 20, 21, 1); Q.vor(1); for (const q of ALLE) assert.ok(inReihe(Q.welt.figuren, Q.welt.lage, q.id) >= 3, `${zeit} ${q.x}`); }
  stelleUhr({ zeit: '11:00' }, T0); T.welt.starteAkt('bahnen-grotte-anstehen'); assert.equal(T.welt.akt?.form, 'anstehen');
  for (let i = 0; i < 4000 && T.welt.akt?.form === 'anstehen'; i++) { T.e.t += 250; T.welt.takt(250); if (T.welt.blatt?.art === 'rede' && !T.welt.blatt.wahl.some(o => o.text === 'Einsteigen')) T.welt.waehle(T.welt.blatt.wahl.length - 1); }
  waehle(T, 'Einsteigen'); assert.equal(T.welt.akt?.id, 'bahnen-grotte-fahrt'); assert.equal(T.e.save.ruf['bahnen-schlange'], 1, 'wer ansteht, ist einer von ihnen');
} finally { ende(); } });

test('Einsteigen: Was einer in der Schlange noch wissen wollte, fährt nicht mit', () => { try {
  const b = BAHNEN.grotte, T = an(b, { team: ['christian', 'hildegard'] }); T.welt.starteAkt('bahnen-grotte-anstehen'); let offen = false;
  for (let i = 0; i < 4000 && T.welt.akt?.form === 'anstehen'; i++) { offen = !!T.welt.anliegen; if (offen) T.welt.akt.reihe.rest = 0; T.e.t += 250; T.welt.takt(250); } // kaum hat einer gefragt, ist man dran
  assert.ok(offen, 'die Frage steht beim Einsteigen noch im Raum'); assert.equal(T.welt.anliegen, null); waehle(T, 'Einsteigen'); assert.equal(T.welt.akt?.id, 'bahnen-grotte-fahrt'); assert.ok(!T.welt.blatt?.anruf);
} finally { ende(); } });

const spricht = (T, id) => { T.welt.zu(); T.welt.punkt(id); assert.ok(T.welt.blatt, `${id} ist da`); return T.welt.blatt; }, wert = (T, wer, g) => als(T.e.save, wer, () => T.e.save.werte[g]);
test('Als Eigentümer nach vorn: Die Schlange merkt es sich, buht lauter, macht dann dicht; Kakao versöhnt', () => { try {
  const b = BAHNEN.familie, T = an(b, { team: ['christian'] }), ruf = () => T.e.save.ruf['bahnen-schlange'] || 0, geh = () => { spricht(T, b.id); waehle(T, 'Als Eigentümer'); };
  geh(); assert.equal(ruf(), -2); waehle(T, 'Doch nicht'); geh(); assert.equal(ruf(), -4, 'erst grummeln'); T.welt.zu(); geh(); assert.equal(ruf(), -7, 'dann buhen'); T.welt.zu(); geh(); T.welt.zu(); assert.equal(ruf(), -10); geh(); T.welt.zu(); assert.equal(ruf(), -14);
  geh(); assert.ok(!T.welt.blatt?.wahl?.some(o => /Reihe/.test(o.text)), 'jetzt lassen sie keinen mehr durch'); T.welt.zu(); assert.equal(ruf(), -15);
  spricht(T, b.id); waehle(T, 'Kakao'); assert.equal(ruf(), -9); T.welt.zu(); spricht(T, b.id); assert.ok(!T.welt.blatt.wahl.some(o => /Kakao/.test(o.text)), 'einmal am Tag');
} finally { ende(); } });

test('Viktor steigt in keine Wasserbahn freiwillig: ohne ihn, untergehakt oder gar nicht; nass wird nur, wer drinsaß', () => { try {
  const b = BAHNEN.rafting; let T = an(b, { team: ['christian', 'hildegard', 'viktor'] });
  const auf = () => { spricht(T, b.id); waehle(T, 'Als Eigentümer'); };
  auf(); assert.ok(!T.welt.blatt.wahl.some(o => o.text === 'Einsteigen')); waehle(T, 'Ohne Viktor'); assert.deepEqual((T.fahre(1), T.welt.akt.fahrt.wer), ['christian', 'hildegard']); T.fahre(200); T.folge();
  assert.deepEqual(T.e.save.pakete.bahnen.bild.rafting.wer, ['christian', 'hildegard']); assert.ok(wert(T, 'christian', 'nass') > 60); assert.ok((wert(T, 'viktor', 'nass') || 0) < 5, 'er stand am Ufer');
  T = an(b, { team: ['christian', 'hildegard', 'viktor'] }); auf(); waehle(T, 'unterhaken'); T.welt.weiter(); T.fahre(1); assert.ok(T.welt.akt.fahrt.wer.includes('viktor')); T.fahre(200); T.folge(); assert.ok(T.e.save.pakete.bahnen.bild.rafting.wer.includes('viktor')); assert.equal(T.e.save.einmal['bahnen-viktor-rafting'] ?? null, null, 'das nächste Mal wehrt er sich wieder'); assert.equal(T.e.save.zaehler['bahnen-viktor-nass'], 1);
  T = an(b, { team: ['viktor'] }); auf(); assert.ok(T.welt.blatt.wahl.some(o => /Niemals/.test(o.text))); assert.ok(!T.welt.blatt.wahl.some(o => /insteigen/.test(o.text)));
} finally { ende(); } });

test('Stillstand im Zug: Haltepunkt, Durchsage, Team, über den Steg nach unten; wer sitzen bleibt, fährt weiter', () => { try {
  const b = BAHNEN.dive, los = (vor = 33) => { const T = an(b, { team: ['christian', 'hildegard'] }); T.welt.starteAkt('bahnen-dive-fahrt'); T.fahre(1); const F = T.welt.akt.fahrt; F.sek = F.uhr = vor; F.karte = 'park'; T.view('park', 172, 286, 2); F.plan = 0.001; return [T, F]; };
  let [T, F] = los(); T.fahre(40, () => F.team); assert.equal(F.stand, 'steht'); assert.equal(park(T.welt.kontext()).lies('bahnen').fahrgeschaefte['bahn-dive'].status, 'notstopp', 'Zentrale und Technik wissen es'); assert.ok(F.z.ort[2] > 40, 'ganz oben'); assert.ok(T.e.gesagt.some(t => /Betriebsstörung/.test(t)) && T.e.gesagt.some(t => /Bitte sitzen bleiben/.test(t)));
  assert.match(T.welt.blatt.text, /4\d Meter, aber die Treppe/); waehle(T, 'Über den Steg'); assert.equal(F.stand, 'steg'); T.fahre(30); T.folge(); assert.ok(!T.welt.akt); assert.ok(T.e.save.alben['bahnen-pass']?.steg != null, 'geheimer Stempel'); assert.ok(T.e.save.alben['bahnen-pass']?.dive == null, 'ohne Ziel kein Stempel der Bahn'); assert.equal(T.e.save.zaehler['bahnen-stillstand'], 1);
  [T, F] = los(); T.fahre(40, () => F.team); waehle(T, 'Sitzen bleiben'); T.fahre(60, () => /Es geht weiter/.test(T.welt.blatt?.text)); assert.equal(F.stand, 'faehrt', 'das Team sagt es, sobald es weitergeht'); T.welt.zu(); T.fahre(160); T.folge(); assert.ok(!T.welt.akt); assert.ok(T.e.save.alben['bahnen-pass']?.dive != null, 'die Technik hat es repariert, die Fahrt zählt');
} finally { ende(); } });

test('Gewitter während der Fahrt: Die Runde geht zu Ende, die Durchsage sagt es einmal, danach steigt keiner mehr ein', () => { try {
  const b = BAHNEN.inka, T = an(b), k = () => T.welt.kontext(); T.welt.starteAkt('bahnen-inka-fahrt'); T.fahre(10); const F = T.welt.akt.fahrt; assert.equal(F.stand, 'faehrt');
  T.welt.stelle({ wetter: 'gewitter' }); for (let i = 0; i < 12 && offen(k(), b.id).offen; i++) { T.e.t += 5000; T.welt.takt(250); T.folge(); } assert.match(offen(k(), b.id).grund, /Gewitter/);
  const funk = () => T.e.gesagt.filter(t => /Der Knopf „Funk“ oben/.test(t)).length; T.fahre(200); T.folge(); assert.ok(!T.welt.akt); assert.equal(funk(), 0, 'im Zug gibt es den Knopf nicht'); T.vor(2); assert.equal(funk(), 1, 'danach schon'); assert.equal(F.fertig, 'ziel', 'niemand sitzt fest'); assert.equal(T.e.gesagt.filter(t => /Diese Runde fahren wir zu Ende, danach fährt hier kein Zug mehr/.test(t)).length, 1); assert.ok(!Lauf.faehrt(k(), b));
} finally { setWetter(null); ende(); } });

test('Aussteigen vor dem Ziel gibt keinen Stempel; die erste Fahrt bleibt nie von selbst stehen', () => { try {
  const b = BAHNEN.eis, T = an(b, { team: ['micha'] }); T.welt.starteAkt('bahnen-eis-fahrt'); T.fahre(8); assert.equal(T.welt.akt.fahrt.plan, 0); T.welt.aktKnopf('ab'); T.folge(); assert.ok(!T.welt.akt); assert.equal(T.e.save.alben['bahnen-pass']?.eis ?? null, null);
  const t = an(b, { zeit: '09:30', team: ['micha'] }), N = 480; let n = 0; t.e.save.pakete.bahnen = { v: 1, fahrten: 5, bild: {} };
  for (let m = 0; m < N; m++) { t.vor(1); t.welt.zu(); t.welt.starteAkt('bahnen-eis-fahrt'); t.fahre(0.25, () => false); assert.ok(t.welt.akt?.fahrt, `Minute ${m}`); if (t.welt.akt.fahrt.plan > 0) n++; t.welt.akt.fahrt.stand = 'faehrt'; t.welt.aktKnopf('ab'); t.folge(); assert.ok(!t.welt.akt); } assert.ok(n / N > 1 / 20 && n / N < 1 / 7, `später ungefähr jede zwölfte: ${n} von ${N}`);
} finally { ende(); } });

test('Fotodruck, Trockner, Wasserkanone: jede Stelle tut etwas', () => { try {
  let T = an(BAHNEN.dive, { team: ['christian'] }); const f = ORTE['park-giesshalle.ausgang'].spots.kasse[0]; T.view('park-giesshalle', f[0], f[1], 1); T.vor(1); assert.match(spricht(T, 'shops-foto-dive').text, /Auf den Bildern seid ihr nicht/);
  T.e.save.pakete.bahnen = { v: 1, fahrten: 1, bild: { dive: { wer: ['christian'], sitz: 0, wahl: 0, tag: T.welt.lage.tag, min: 700, fotos: [{ nr: 0, tempo: 109, h: 2, g: 4.1 }, { nr: 1, tempo: 60, h: 20, g: 0.2 }] } } }; assert.match(spricht(T, 'shops-foto-dive').text, /Da seid ihr/); waehle(T, 'Groß ansehen'); assert.match(T.welt.blatt.text, /109 km\/h, 4,1 g/); waehle(T, 'andere'); assert.equal(T.e.save.pakete.bahnen.bild.dive.wahl, 1);
  T = an(BAHNEN.wildwasser, { team: ['christian'] }); const g = ORTE['park-pyramide.grabkanal-ausstieg'].spots.geraet[0]; T.view('park-pyramide', g[0], g[1], 1); T.vor(1); T.e.save.werte.nass = 80; T.welt.zu(); T.welt.punkt('bahnen-trockner-wildwasser'); if (T.welt.akt?.id !== 'bahnen-trocknen') T.welt.starteAkt('bahnen-trocknen'); T.vor(7); assert.ok(T.e.save.werte.nass < 5);
  T = an(BAHNEN.rafting, { team: ['christian'] }); T.v = T.view('park', 155, 249, 1); T.male(155, 249); T.fahre(8, () => false); const n = () => T.e.save.zaehler['bahnen-getroffen'] || 0; for (let i = 0; i < 12 && n() < 3; i++) { T.welt.zu(); T.welt.punkt('bahnen-spritze-a'); T.fahre(6, () => false); } assert.ok(n() >= 3, 'Boote kommen in Reichweite'); assert.ok(T.e.save.werte.nass >= 25, 'beim dritten Treffer schießt einer zurück');
} finally { ende(); } });

test('Bildschicht: malt auf jeder Karte ohne DOM, Züge fahren vor den Augen weiter, bei Stillstand steht alles', () => { try {
  for (const b of ALLE) { const T = an(b, { team: ['christian'] }), p = ORTE[b.ein[0]].spots.einstieg[0]; T.v = T.view(b.halle, p[0], p[1], 1); T.male(p[0], p[1]); T.fahre(6, () => false); T.male(p[0], p[1]); T.folge = () => { for (const o of T.e.versetzt.splice(0)) T.v = T.view(o.karte, o.x, o.y, 1); }; T.welt.starteAkt(`${b.id}-fahrt`); for (let i = 0; i < 6; i++) { T.fahre(4); if (!T.welt.akt?.fahrt) break; const k = zustand().kamera; if (k) T.male(Math.max(9, k.x), Math.max(14, k.y)); } }
  const T = an(BAHNEN.rafting, { team: ['christian'] }), wo = () => zustand().Z.filter(q => q.b.x === 'rafting').map(q => `${q.z.nr}:${q.W[0].x.toFixed(2)}`).join(); T.v = T.view('park', 130, 222, 1); T.male(130, 222); T.fahre(8, () => false); const a = wo(); assert.ok(a); T.fahre(2, () => false); assert.notEqual(wo(), a);
  park(T.welt.kontext()).befehl('bahnen', { art: 'notstopp', bahn: 'sturmbucht' }); T.fahre(6, () => false); const h = wo(); T.fahre(2, () => false); assert.equal(wo(), h, 'im Notstopp treibt kein Boot weiter');
} finally { ende(); } });

test('Schlange im Bild: so viele wie in der Simulation, keine zwei auf einem Feld, bei leerer Schlange keiner', () => {
  for (const b of ALLE) { const l = warteplaetze(ORTE, b.x), g = fakeG(), v = { x0: 0, y0: 0, x1: 400, y1: 400 }, auf = l.filter(p => p.karte === l[0].karte).length; assert.ok(l.length >= 8, b.x); assert.equal(maleWartende(g, ORTE, b.x, l[0].karte, v, 0, 700, [], 0, {}), 0); assert.equal(maleWartende(g, ORTE, b.x, l[0].karte, v, 5, 700.5, [], 0, {}), Math.min(5, auf)); assert.ok(maleWartende(g, ORTE, b.x, l[0].karte, v, 9999, 700.5, [[l[0].x, l[0].y]], 0, {}) < auf, 'wo schon wer steht, steht kein Zweiter'); }
  for (const [karte, w, h] of [['park', 560, 560], ['park-schmugglergrotte', 60, 50]]) for (const q of leute(karte)) assert.ok(q.x > 0 && q.x < w && q.y > 0 && q.y < h);
  const alles = { x0: 0, y0: 0, x1: 90, y1: 90 }, buehne = (karte, boote, F) => maleBuehne(fakeG(), karte, alles, 500, boote, F); assert.equal(buehne('park-pyramide', []).waechter, 0, 'der Wächter schläft, bis einer kommt'); assert.equal(buehne('park-pyramide', [{ x: 41, y: 30.5 }]).waechter, 1); assert.equal(buehne('park-pyramide', [{ x: 19.5, y: 30.5 }]).sonne, 1); assert.equal(buehne('park-polarhalle', [], { b: BAHNEN.nordlicht, stand: 'faehrt', sek: 160 }).vorhang, 1);
  assert.deepEqual([projektion(0).a, projektion(40).a, projektion(143).a], [0, 1, 0], 'die Halle verschwindet erst, wenn die Sitze kippen'); assert.ok(projektion(72).bruch > 0 && projektion(95).nacht === 1 && projektion(122).nordlicht === 1);
});

test('Leuchtturm: nach Parkschluss für Hotelgäste eine Nachtfahrt, für alle anderen Bahnen ist Schluss', () => { try {
  let T = an(BAHNEN.turm, { team: ['christian', 'ramona'], zeit: '21:30' }); assert.match(spricht(T, 'bahnen-turm').text, /Nachtfahrt/); waehle(T, 'Aye'); T.fahre(1); assert.equal(T.welt.akt?.id, 'bahnen-turm-fahrt'); T.fahre(130); T.folge(); assert.ok(T.e.save.alben['bahnen-pass']?.turm != null);
  T = an(BAHNEN.grotte, { team: ['christian'], zeit: '21:30' }); assert.match(spricht(T, 'bahnen-grotte').text, /Im Moment fährt nichts/);
} finally { ende(); } });

test('Personal, Stellen und Aktivitäten aller 14 Bahnen antworten; das Ereignis hält die Bahn an, dann kommt Wasser durch die Reihe', () => { try {
  for (const b of ALLE) {
    const T = ['11:00', '12:00', '13:00'].reduce((t, zeit) => (t && offen(t.welt.kontext(), b.id).offen ? t : an(b, { team: ['christian'], zeit })), null); // die Simulation hält auch von selbst mal eine an
    assert.ok(spricht(T, b.id).wahl.some(o => o.text === 'Hinten anstellen'), b.x); waehle(T, 'Was erwartet'); assert.ok(T.welt.blatt.text.length > 20); T.welt.zu(); T.welt.sprich(`bahnen-${b.x}-personal`); assert.equal(T.welt.blatt?.art, 'rede', `${b.x}: Personal`); assert.ok(T.welt.blatt.wahl.some(o => o.text === 'Als Eigentümer nach vorn gehen')); T.welt.zu();
    REG.ereignisse.get(`bahnen-stopp-${b.x}`).wirkung(T.welt.kontext()); assert.equal(park(T.welt.kontext()).lies('bahnen').fahrgeschaefte[b.sim].status, 'notstopp', `${b.x}: hält`);
    const v = REG.vorfaelle.find(q => q.id === `bahnen-versorgung-${b.x}`); T.fahre(6, () => false); assert.ok(v.wenn(T.welt.kontext()), `${b.x}: es gibt Wasser`); assert.equal(v.schlange, b.id);
    T.view(b.halle, ...ORTE[b.ein[0]].spots.einstieg[0], 1); assert.ok(/Im Moment fährt nichts/.test(spricht(T, b.id).text), `${b.x}: niemand steigt in eine stehende Bahn`); T.welt.zu();
  }
  const T = an(BAHNEN.eis, { team: ['christian'] }); assert.ok(!REG.vorfaelle.find(q => q.id === 'bahnen-versorgung-eis').wenn(T.welt.kontext()), 'solange sie fährt, reicht keiner etwas durch');
} finally { ende(); } });

test('Stillstand unter der Zentrale: Technik und Treppe stehen am wirklichen Zug, Wasser gibt es erst nach dem Ja, bei der Räumung leert sich der Zug', () => { try {
  for (const x of ['dive', 'wildwasser']) {
    const b = BAHNEN[x], T = an(b), k = () => T.welt.kontext(), fall = () => faelle(k()).find(f => f.art === 'bahn' && f.d.bahn === b.name);
    assert.ok(Lauf.wasser(k(), b), 'ohne Fall der Zentrale reicht die Station selbst Wasser'); const los = park(k()).befehl('sicherheit', { art: 'ausloesen', ablauf: 'bahn', bahn: b.name }); assert.ok(los.ok, `${x}: ${los.text}`);
    for (let i = 0; i < 12 && fall()?.schritt !== 'technik'; i++) T.vor(1); const f = fall(); assert.equal(f.schritt, 'technik', x); assert.ok(f.d.anBord > 0); assert.equal(Lauf.artVon(k(), b), 'steht'); assert.ok(!Lauf.wasser(k(), b), 'noch hat keiner Ja gesagt');
    Lauf.stelleUhr(b, 'steht'); const H = haltAn(f.d.bahn, f.d.stelleNr), o = Lauf.haltestelle(b.name, H, f.id), t = szene(f, { um: f.start + 5, frei: p => p }).leute.find(p => p.key.endsWith(':t0') || p.key === 't0'); assert.ok(o && t, `${x}: ${JSON.stringify(o)}`);
    Lauf.laufe(b, 60); const W = Lauf.einheiten(b).map(z => wagenLage(b, z)[0]); assert.ok(W.some(w => Math.hypot(w.x - o.x, w.y - o.y) < 1), `${x}: dort hängt ein Zug`); assert.ok(Math.hypot(t.x - o.x, t.y - o.y) < 2, `${x}: die Technik ist bei ihm`);
    for (let i = 0; i < 40 && fall() && fall().schritt !== 'evakuierung'; i++) { const q = fall(); if (q.frage) park(k()).befehl('sicherheit', { art: 'entscheid', ablauf: q.id, schritt: q.schritt, wahl: q.schritt === 'wasser' ? 'nein' : 'evakuierung' }); T.vor(1); }
    assert.equal(fall()?.schritt, 'evakuierung', x); assert.equal(Lauf.artVon(k(), b), 'raeumt'); assert.ok(!Lauf.wasser(k(), b), 'Nein heißt Nein'); assert.deepEqual(Lauf.haltestelle(b.name, H, f.id), o, 'die Stelle bleibt');
    // Sitzt die Gruppe selbst darin: ein Team, nicht zwei, und wenn die Zentrale räumt, steigt auch sie aus
    const F = Lauf.neueFahrt(b, ['christian'], 0), evak = () => szene(fall(), { um: fall().start + 14, frei: p => p }).leute.filter(p => p.rolle === 'evak').length; Lauf.losgelassen(); assert.ok(evak() > 0); Lauf.fahre(F, 5000); for (let i = 0; i < 900 && F.stand !== 'steht'; i++) Lauf.fahre(F, 200, { art: 'steht' });
    assert.equal(F.stand, 'steht'); assert.ok(Lauf.haengtSelbst(b.name)); assert.equal(evak(), 0, `${x}: das Team steht schon am eigenen Zug`); Lauf.fahre(F, 13000, { art: 'steht' }); assert.ok(F.team && F.stand === 'steht', 'solange geprüft wird, darf man sitzen bleiben');
    Lauf.fahre(F, 1000, { art: Lauf.artVon(k(), b) }); assert.equal(F.stand, 'steg'); Lauf.fahre(F, 15000, { art: 'raeumt' }); assert.equal(F.fertig, 'steg'); assert.ok(!Lauf.haengtSelbst(b.name));
  }
} finally { ende(); } });
