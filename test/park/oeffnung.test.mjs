// Öffnungszeiten (js/park/oeffnung.js): Pläne, Läden, Lokale, Termine und Sätze wandern mit, wenn Jahresrad oder Leitung andere Zeiten einstellen. Dazu: Gründe an gesperrten Antworten sind Sätze, nie Quelltext
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { park, setSimulation } from '../../js/park/simwelt.js';
import { planzeit, uhrwort, heutezeit } from '../../js/park/oeffnung.js';
import { JAHR, FLAGGE } from '../../js/park/jahreszeit/jahr.js';
import { welt, um, laufe, steht, sprich, punkt, geh } from './nacht-hilfe.mjs';

const jahreszeit = (id, zeit = '07:00') => { const T = welt({ zeit }); if (id !== 'februar') T.S().flags[FLAGGE] = id; laufe(T, 12); T.welt.zu(); return T; };
const da = T => T.welt.figuren.figs.map(f => ({ f, p: F.stand(T.welt.figuren, f, T.L()) })).filter(q => q.p);
const GAST = /^(gast|bahnen-gast|besucher|rubbert|stefan)$/, uhr = min => K.hhmm(min);
const klar = (s, wo) => assert.doesNotMatch(String(s ?? ''), /=>|function|\[object|undefined|NaN/, wo);

test('Was gesperrt ist, sagt in einem Satz warum: kein Quelltext, in keinem Gespräch und an keiner Tätigkeit', () => {
  const T = welt({ zeit: '10:00' }), k = T.welt.kontext(); let n = 0;
  for (const q of [...REG.figuren.values(), ...REG.punkte.values()]) for (const e of Array.isArray(q.rede) ? q.rede : []) if (Array.isArray(e?.wahl)) {
    const wahl = e.wahl.filter(o => typeof o.sperre === 'function' || typeof o.pleite === 'function'); if (!wahl.length) continue;
    const B = K.frisch({ quelle: q, e: { ...e, sagt: '', wahl: wahl.map(o => ({ ...o, wenn: () => false, zeige: 'immer' })) }, sagt: '' }, { ...k, f: q });
    for (const w of B.wahl) { n++; assert.ok(w.aus && w.grund, `${q.id}: ${w.text}`); klar(w.grund, `${q.id}: ${w.grund}`); }
  }
  assert.ok(n >= 8, `${n} Gründe geprüft`);
  for (const [id, A] of REG.aktivitaeten) if (typeof A.sperre === 'function') { const r = K.startAktivitaet?.(id, k) ?? { grund: A.sperre(k) }; klar(r.grund, id); assert.ok(r.grund.length > 10); }
});

test('Februar ist der geschriebene Tag: nichts verschiebt sich, ob die Simulation läuft oder nicht, und die Welt wird nicht neu gebaut', () => {
  const T = jahreszeit('februar', '10:00'), stand = REG.stand; laufe(T, 20);
  for (const def of [...REG.figuren.values(), ...REG.schlangen.values()]) assert.equal(F.mitUhr(def), def, def.id);
  for (const E of REG.ereignisse.values()) assert.equal(E.anker?.() ?? null, null, E.id);
  setSimulation(null); try { laufe(T, 6); assert.equal(REG.stand, stand); } finally { setSimulation(); }
  assert.deepEqual([540, 690, 1245, 860].map(m => uhrwort(heutezeit(m))), ['neun', 'halb zwölf', 'Viertel vor neun', '14:20']);
});

for (const z of JAHR.slice(1)) test(`${z.name}: Gäste erst, wenn das Tor auf ist, Läden und Posten bis zum Schluss, die Trommler dazwischen`, () => {
  const T = jahreszeit(z.id), [auf, zu] = z.zeit, k = () => T.welt.kontext(); assert.deepEqual([park(k()).lies('leitung').oeffnung.von, park(k()).lies('leitung').oeffnung.bis], z.zeit);
  um(T, uhr(Math.min(600, auf - 20))); laufe(T, 6);
  assert.deepEqual(da(T).filter(q => (q.f.def.tags || []).some(t => GAST.test(t)) && !/^(hotels|jahreszeit)-/.test(q.f.def.id) && !/kassen|\.tor$|parkplatz/.test(q.p.e?.ort || '')).map(q => `${q.f.def.id} ${q.p.e?.ort}`), [], 'vor der Öffnung ist kein Gast im Park');
  const laden = min => { um(T, uhr(min)); laufe(T, 6); const V = REG.pakete.get('shops').orte['park-mechanikerladen.kasse']; return { offen: V.offen(k()), grund: V.zu(k()), wer: steht(T, 'shops-mechanikerladen-meister')?.tut }; };
  const vor = laden(auf - 40); assert.equal(vor.offen, false); assert.ok(vor.grund.includes(uhr(auf)) && vor.grund.includes(uhr(zu)), vor.grund); assert.equal(vor.wer, 'bereitet alles vor');
  const spaet = laden(zu - 25); assert.equal(spaet.offen, true, spaet.grund); assert.equal(spaet.wer, 'zieht Uhren auf'); assert.equal(steht(T, 'polar-sturla').ort, 'park-polarhalle.eiswand'); assert.ok(steht(T, 'kueche-lounge-theke'), 'die Lounge auch');
  const nach = laden(zu + 6); assert.equal(nach.offen, false); assert.equal(nach.wer, 'macht sauber');
  const trommeln = ereignisZeiten(REG.ereignisse.get('dschungel-trommeln'), T.L().tag); assert.equal(trommeln.length, 3); for (const t of trommeln) assert.ok(t.von > auf && t.bis < zu, `Trommeln um ${uhr(t.von)}`);
  assert.equal(Math.round(planzeit(auf)), 540); assert.equal(Math.round(planzeit(zu)), 1200);
});

test('Wintertraum: Sturla, das Tor, der Bus und die Trommler nennen die Zeiten von heute', () => {
  const T = jahreszeit('winter'); um(T, '10:00'); laufe(T, 6); geh(T, 'park-polarhalle', 52, 71);
  const S = REG.figuren.get('polar-sturla'), e = S.rede.at(-1), B = K.frisch({ quelle: S, e, sagt: '' }, { ...T.welt.kontext(), f: S }); assert.equal(B.wahl[0].grund, 'Geklettert wird heute von zwei bis zehn.');
  um(T, '13:20'); laufe(T, 6); const D = F.mitUhr(REG.figuren.get('besucher-einlass')).nah.find(n => K.gilt(n.wenn, T.welt.kontext())); assert.equal(D.sagt[0](T.welt.kontext()), 'Um zwei, Herrschaften. Um zwei.');
  um(T, '16:00'); laufe(T, 6); assert.match(sprich(T, 'besucher-busfahrer-halt').text, /Um zehn geht es heim/); T.welt.zu();
  assert.match(REG.aktivitaeten.get('dschungel-kreis').sperre(T.welt.kontext()), /^Getrommelt wird um 15:50, .* und \S+( \S+)*\.$/);
});

test('Wechselt die Jahreszeit mitten am Tag, wird genau einmal je Rechenschritt neu gebaut und danach nicht mehr', () => {
  const T = jahreszeit('februar', '15:00'), vorher = REG.stand; T.S().flags[FLAGGE] = 'winter'; laufe(T, 12); const danach = REG.stand; assert.ok(danach > vorher && danach <= vorher + 2, `${vorher} → ${danach}`); laufe(T, 40); assert.equal(REG.stand, danach);
});
