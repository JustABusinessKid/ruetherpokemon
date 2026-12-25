// Ibiza-Welt, Paket „nachts“: jedes Gespräch, jede Option (beide Würfelausgänge), jeder Punkt, jede Aktivität einmal durch die Laufzeit, dazu was das
// Paket an fremde Figuren hängt. Nach dem Vorbild von strand-alles.test.mjs: Am Ende darf nichts übrig sein, das nie zu sehen war.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, lage } from '../../js/ibiza/uhr.js';
import nachts from '../../js/ibiza/nachts/index.js';
import { mond } from '../../js/ibiza/nachts/nacht.js';
import { testWelt, fakeG } from './hilfe.mjs';

const N = n => `nachts-${n}`, gestern = (...l) => ({ gestern: l.map(N) }), GAESTE = ['albers', 'wendland', 'whitcombe', 'bellini'], FAM = ['hildegard', 'christian', 'micha', 'ramona', 'viktor', 'stefan'];
const alleW = (x, tag = 0) => Object.fromEntries([...GAESTE, ...FAM].map(w => [N(`wandler-${w}`), Object.fromEntries(x.map(k => [k, `T${tag}`]))])), PARTY = ['ortega', 'carmen', 'iker', 'montse', 'rafa', 'ferrer'];
const VIEL = Object.fromEntries(['muetze', 'broetchen', 'gebiss', 'toupet', 'hummus', 'leberwurst', 'strohhut', 'zwerg', 'fahrschein', 'mondsalz', 'foto', 'schluessel', 'kiste'].map(d => [N(d), 2]));
const STAENDE = [
  {}, { gib: { ...VIEL, dosenbier: 5, handtuch: 5, 'entdecken-brotrest': 3, [N('ente')]: 6 }, einmal: [N('portier-wach')] }, { gib: { handtuch: 2, [N('muetze')]: 2 }, trage: N('muetze') },
  { merk: { [N('portier')]: { karten: 3, schuld: 1, zugedeckt: 1 }, [N('baecker')]: { hilfe: 1, kennt: 1 }, [N('poolreiniger')]: { hilfe: 1 }, [N('igel')]: { futter: 3 }, [N('schmuggler')]: { v: 6 } }, gib: { dosenbier: 2, [N('broetchen')]: 1 }, einmal: [N('portier-wach')], flag: { [N('handrad')]: true, [N('klopfzeichen')]: true, 'entdecken-vermerk': 2 } },
  { merk: { [N('portier')]: { karten: 1, klingel: 2 }, [N('schmuggler')]: { v: 3 } }, einmal: [N('portier-wach')] }, { merk: { [N('schmuggler')]: { v: 1, beklaut: 1 } }, gib: { [N('broetchen')]: 1 } }, { merk: { [N('schmuggler')]: { v: 1, gepetzt: 1 } } },
  { einmal: ['sterne', 'sand', 'reserviert', 'pilz', 'auto', 'fang', 'raetsel', 'boot-gehoert', 'flamingo'].map(N) }, gestern('froesche'),
  { ...gestern('gebacken', 'gebohnert', 'leuchtbad', 'sand', 'reserviert', 'pilz', 'auftritt', 'auto-zettel', 'golf-ass', 'razzia', 'gruss', 'flamingo', 'sprenger', 'papierboot', 'schirm'), zaehler: { [N('bahnen')]: 1 }, flag: { [N('sand')]: 1, [N('zwerg-steht')]: 1, [N('enten')]: 1, [N('bestellt')]: 2, [N('bestellt-tag')]: 1, 'entdecken-vermerk': 1 }, merk: { ...alleW(['geweckt', 'gewandelt'], -1), [N('igel')]: { futter: 2 }, ...Object.fromEntries(PARTY.map(p => [N(p), { du: 1, foto: 1 }])), [N('portier')]: { karten: 1 } }, gib: { [N('foto')]: 6 } },
  { merk: alleW(['heim', 'gewandelt'], -1), zaehler: { [N('stimme')]: 1 } }, { merk: { ...alleW(['buehne'], -1), [N('portier')]: { zugedeckt: 1 } } }, { flag: { [N('automat-kaputt')]: 'T1' } }, { zaehler: { [N('stimme')]: 2 }, zustand: [N('leuchtet')] },
];
const LAGEN = [...['07:30', '10:15', '11:30', '12:30', '13:30', '16:10', '17:10', '20:30', '22:00'].map(zeit => ({ tag: 'mi', zeit })), { tag: 'mi', zeit: '01:30', wetter: 'regen' }, ...[['christian', 'micha'], ['hildegard', 'viktor']].map(team => ({ tag: 'di', zeit: '01:30', team, loese: FAM.map(w => N(`wandelt-${w}`)) })), { tag: 'mo', zeit: '01:30', loese: [N('flutlicht'), ...GAESTE.map(w => N(`wandelt-${w}`))] }, { tag: 'fr', zeit: '10:15' }, { tag: 'fr', zeit: '15:30' }];
for (const tag of ['di', 'mi', 'do', 'sa', 'so', 'fr', 'mo']) for (const zeit of ['01:15', '01:50', '02:20', '02:40', '03:35', '04:30']) LAGEN.push({ tag, zeit });

const setze = (s, x, L) => {
  const wert = v => (typeof v === 'string' && /^T-?\d$/.test(v) ? L.tag + +v.slice(1) : v), zahl = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, wert(v)]));
  Object.assign(s.tasche, x.gib); if (x.trage) for (const p of ['christian', 'micha', 'hildegard', 'viktor']) K.als(s, p, () => K.trage(s, x.trage));
  for (const z of x.zustand || []) s.zust[z] = L.ms + 60 * 5000;
  for (const e of x.einmal || []) s.einmal[e] = L.tag; for (const e of x.gestern || []) s.einmal[e] = L.tag - 1;
  Object.assign(s.flags, zahl(x.flag || {})); Object.assign(s.zaehler, x.zaehler); for (const [f, m] of Object.entries(x.merk || {})) s.merk[f] = zahl(m);
};

test('Jeder Eintrag, jede Option, jeder Punkt und jede Figur kommt vor; nichts wirft, alles zeichnet', () => {
  const REG = K.REG, meine = [...REG.figuren.values()].filter(f => f.paket === 'nachts'), punkte = [...REG.punkte.values()].filter(p => p.paket === 'nachts'), offen = new Map(), da = new Set(), defs = new Set(), akt = new Set(), fremd = new Map();
  const kenn = (wo, o) => `${wo}|${o.text}`, kennE = (wo, e) => `${wo}|E ${e.id ?? e.sagt}`, merke = (q, wo) => (q.rede || []).forEach((e, i) => { offen.set(kennE(wo, e), `${wo} Eintrag ${e.id ?? i}`); (e.wahl || []).forEach(o => offen.set(kenn(wo, o), `${wo} Eintrag ${e.id ?? i} Option „${o.text}“`)); });
  for (const f of [...meine, ...punkte]) merke(f, f.id);
  for (const A of nachts.anhang) for (const f of A.figur ? [REG.figuren.get(A.figur)] : A.tags[0] === 'englaender' ? [REG.figuren.get('gaeste-englaender')] : []) { assert.ok(f, `anhang: ${A.figur}`); fremd.set(f.id, f); for (const o of A.wahl || []) offen.set(kenn(f.id, o), `${f.id} Anhang „${o.text}“`); }
  let u = 0, n = 0; stelle({ versatz: 0 });
  for (const x of LAGEN) for (const m of x.zeit === '01:15' && x.tag === 'mo' ? [0, 1, 2, 3, 4, 5, 6, 7] : [null]) { // Montag einmal bei jedem Mond
    let t = Date.UTC(2027, 7, 3, 9, 0); if (m != null) while (mond(lage(t).tag) !== m) t += 1410 * 5000;
    const T = testWelt({ t, sats: 50000, team: x.team || ['christian', 'micha'], rng: () => u, wetter: x.wetter || 'schoen' }), her = j => { T.e.save = JSON.parse(j); T.e.sats = 50000; };
    T.view('out', 60, 60); m != null ? T.welt.stelle({ zeit: x.zeit, wetter: 'schoen' }) : T.welt.stelle({ zeit: x.zeit, tag: x.tag, wetter: x.wetter || 'schoen' }); T.welt.takt(16);
    if (x.loese) T.welt.tun({ wirkung: { loese: Object.fromEntries(x.loese.map(e => [e, 60])) } }); T.vor(3); if (x.loese) T.vor(3);
    const L = T.welt.lage, WF = T.welt.figuren, eigen = JSON.stringify(T.e.save.eigen), ziele = [];
    for (const f of [...meine, ...fremd.values()]) { const fig = WF.figs.find(q => q.def.id === f.id && F.stand(WF, q, L)), p = fig && F.stand(WF, fig, L); if (p) { ziele.push({ art: 'f', id: fig.id, karte: p.karte, x: p.x, y: p.y, def: f }); da.add(f.id); } }
    for (const p of punkte) { const s = p.at ? { karte: p.karte || 'out', x: p.at[0], y: p.at[1] } : F.stelleVon(p, K.ORTE); if (s) ziele.push({ art: 'p', id: p.id, karte: s.karte, x: s.x, y: s.y, def: p }); }
    ziele.sort((a, b) => /kisten/.test(a.id) - /kisten/.test(b.id)); // die geklaute Kiste löst eine Jagd aus, danach startet in dieser Lage nichts mehr
    for (const z of ziele) for (const st of STAENDE) {
      if (![...offen.keys()].some(q => q.startsWith(`${z.def.id}|`)) && (z.art === 'f' || defs.has(z.def.id))) break;
      if (++n > 9000) assert.fail(`zu viele Lagen, offen: ${[...offen.values()].join('; ')}`);
      T.e.save = null; const v = T.view(z.karte, z.x, z.y, 1); setze(T.welt.stand, st, L); T.welt.stand.eigen = JSON.parse(eigen); T.welt.takt(1);
      const s0 = JSON.stringify(T.e.save), gehe = pfad => { her(s0); T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); T.welt.zu(); T.welt.takt(1); u = 0; z.art === 'f' ? T.welt.sprich(z.id) : T.welt.punkt(z.id); for (const q of pfad) { u = q.w; T.welt.waehle(q.i); } return T.welt.blatt; };
      if (z.art === 'p') { if (!K.gilt(z.def.wenn, T.welt.kontext({ f: z.def }))) continue; defs.add(z.def.id); }
      const pfade = [[]], war = new Set(), notiere = b => { if (T.welt.akt) akt.add(T.welt.akt.id); if (b?.art === 'akt') akt.add(b.id); if (T.welt.akt) T.welt.aktKnopf('ab'); };
      while (pfade.length) {
        const pfad = pfade.pop(), b = gehe(pfad); if (b?.art !== 'rede' || !b.knoten) { notiere(b); continue; }
        assert.ok(typeof b.text === 'string' && b.wahl.every(q => typeof q.text === 'string' && typeof (q.grund || '') === 'string'), `${z.def.id}: ${b.text}`); // Texte, keine Funktionen
        const e1 = b.knoten.e; if (war.has(e1)) continue; war.add(e1); offen.delete(kennE(z.def.id, e1));
        for (const [i, w1] of b.wahl.entries()) { const o = e1.wahl?.[w1.i]; if (w1.aus || !o) continue;
          for (const w of o.chance != null ? [0, 0.999] : [0]) { gehe([...pfad, { i, w }]); offen.delete(kenn(z.def.id, o)); let c = T.welt.blatt; if (c?.dann) { T.welt.weiter(); c = T.welt.blatt; } notiere(c); if (c?.art === 'rede' && c.knoten && c.knoten.e !== e1 && c.wahl.length) pfade.push([...pfad, { i, w }]); else if (c?.art === 'rede' && c.knoten) offen.delete(kennE(z.def.id, c.knoten.e)); } }
      }
      const V = { x0: z.x - 9, y0: z.y - 9, x1: z.x + 9, y1: z.y + 9 }; v.ebene.male('boden', fakeG(), V, 100); v.ebene.male('figuren', fakeG(), V, 100); v.ebene.licht?.(100);
    }
  }
  assert.deepEqual([...offen.values()], [], 'nie gesehen');
  assert.deepEqual(meine.filter(f => !da.has(f.id)).map(f => f.id), [], 'Figuren, die nie in der Welt waren');
  assert.deepEqual(punkte.filter(p => !defs.has(p.id)).map(p => p.id), [], 'Punkte, die nie da waren');
  assert.deepEqual(Object.keys(nachts.aktivitaeten).filter(a => !akt.has(a)), [N('weggenickt')], 'Aktivitäten, die nie liefen (weggenickt: nachts-tag)');
});
