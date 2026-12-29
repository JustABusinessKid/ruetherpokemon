// Paket bahnen in der Testwelt: anstehen, einsteigen, mitfahren über alle Karten, Pass und Foto, vorgehen, Viktor, Stillstand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ORTE, testWelt } from './hilfe.mjs';
import { stelle as stelleUhr } from '../../js/ibiza/uhr.js';
import { REG } from '../../js/ibiza/kern.js';
import { park } from '../../js/park/simwelt.js';
import { ALLE, BAHNEN } from '../../js/park/bahnen/plan.js';
import { clean } from '../../js/park/bahnen/index.js';
import { zustand } from '../../js/park/bild/bahnen.js';

const T0 = Date.UTC(2027, 1, 3, 9, 0);
// Welt um 11 Uhr an der Station von b; folge() stellt die Ansicht auf die Karte, die die Welt verlangt
function an(b, { team, zeit = '11:00' } = {}) {
  stelleUhr({ zeit }, T0); const T = testWelt({ t: T0, ...(team && { team }) }), p = ORTE[b.ein[0]].spots.einstieg[0], n = team?.length || 3; T.view(b.halle, p[0], p[1], n); T.vor(1);
  T.folge = () => { for (const o of T.e.versetzt.splice(0)) T.view(o.karte, o.x, o.y, n); };
  T.fahre = (sek, bis = () => !T.welt.akt) => { for (let i = 0; i < sek * 4 && !bis(); i++) { T.e.t += 250; T.welt.takt(250); T.folge(); } };
  return T;
}
const ende = () => stelleUhr({ versatz: 0 });
const waehle = (T, wort) => { const i = T.welt.blatt?.wahl?.findIndex(o => o.text.includes(wort)); assert.ok(i >= 0, `Option „${wort}“ fehlt: ${T.welt.blatt?.art} ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))} ${T.welt.blatt?.text}`); T.welt.knopf('wahl', i); };

test('Mitfahren: Alle 14 Bahnen vom Einsteigen bis zum Ausstieg, danach klebt das Foto im Pass', () => { try {
  for (const b of ALLE) {
    const T = an(b, { team: ['christian', 'hildegard', 'micha'] }); T.welt.starteAkt(`${b.id}-fahrt`); assert.equal(T.welt.akt?.id, `${b.id}-fahrt`, b.x);
    let hoechst = 0, karten = new Set(), versteckt = false; T.fahre(200, () => { karten.add(T.welt.karte ?? ''); const F = T.welt.akt?.fahrt; if (F) hoechst = Math.max(hoechst, F.tempo); versteckt ||= !!T.view && !!zustand().kamera; return !T.welt.akt; });
    T.folge(); assert.ok(!T.welt.akt, `${b.x}: kommt an`); const A = T.e.save.pakete.bahnen;
    assert.ok(T.e.save.alben['bahnen-pass']?.[b.x] != null, `${b.x}: Stempel`); assert.equal(A.fahrten, 1); assert.deepEqual(A.bild[b.x].wer, ['christian', 'hildegard', 'micha']); assert.equal(A.bild[b.x].fotos.length, b.foto.length); assert.ok(hoechst > 1, b.x); assert.ok(versteckt, `${b.x}: die Kamera fährt mit`);
    assert.deepEqual(clean(JSON.parse(JSON.stringify(A))), A, 'der Stand übersteht das Speichern');
  }
} finally { ende(); } });
