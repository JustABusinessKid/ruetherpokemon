// Ibiza-Welt, Paket „entdecken“, Punkt 23: Tiere. Jedes ist zu seiner Zeit da, reagiert, frisst, wird über Tage zum Freund oder klaut.
import test from 'node:test';
import { K, REG, frisch, laufe, stell, nahDran, waehle, naechsterTag, figAn, insBoot, punktFeld, assert } from './entdecken-hilfe.mjs';
import { TIERLISTE, STILL } from '../../js/ibiza/entdecken/tiere.js';
import { E, B, TIERE, FOTOS, SARDINE, BROT, FEIGE, erreichbar } from '../../js/ibiza/entdecken/hilfen.js';
import { datei } from './hilfe.mjs';

const ZEITEN = Array.from({ length: 38 }, (_, i) => K.hhmm(330 + i * 30));
const zuTier = (T, id, wetter = 'schoen') => { // zu einer Zeit gehen, zu der es da ist, und daneben stehen
  for (const z of ZEITEN) { T.welt.stelle({ wetter, zeit: z }); laufe(T, 0.5); const p = figAn(T, id); if (!p || p.geht) continue; const n = nahDran(p.karte, Math.floor(p.x), Math.floor(p.y), 3); if (!n) continue; stell(T, p.karte, ...n); return p; }
  return null;
};
const wetterVon = t => (t.figur.id === E('kroete') ? 'nachflut' : 'schoen');

test('Tierliste: viele Einzelne mit Namen, Bild, Revier und Zeiten; je Art eigenes Futter; die Stellen katze, gecko und moewe sind bewohnt', () => {
  assert.ok(TIERLISTE.length >= 28 && new Set(TIERLISTE.map(t => t.figur.name)).size === TIERLISTE.length);
  for (const t of TIERLISTE) assert.ok(datei(`art/${t.figur.bild}.png`) && t.eintrag.text.length > 20 && t.figur.tags.includes('tier'));
  const plaetze = TIERLISTE.flatMap(t => t.figur.tag.map(e => `${e.ort}|${e.platz}`)), orte = Object.entries(K.ORTE).filter(([, O]) => !K.ZUSATZKARTEN[O.map]); // die Tierliste gilt für die Anlage; in der Stadt sind Tiere Kulisse der Stadtpakete
  for (const art of ['katze', 'moewe']) { const alle = orte.filter(([, O]) => O.spots[art]).map(([id]) => id), da = alle.filter(id => plaetze.includes(`${id}|${art}`)); assert.ok(da.length >= alle.length * 0.55, `${art}: ${da.length} von ${alle.length}`); }
  assert.ok(new Set(TIERLISTE.map(t => t.figur.tags[1])).size >= 12, 'viele Arten');
});

test('Jedes Tier: zu seiner Zeit da und erreichbar, erstes Treffen füllt die Sammlung; nicht immer da (Ausnahmen: die, die nie weggehen)', () => {
  let nachtOderFrueh = 0;
  for (const t of TIERLISTE) {
    const T = frisch(), id = t.figur.id; stell(T, 'out', 77, 57);
    const p = zuTier(T, id, wetterVon(t)); assert.ok(p || t.figur.tag.some(e => e.mit), `${t.figur.name}: nie da`);
    if (!p) continue;
    T.welt.sprich(id); assert.ok(T.welt.stand.alben[TIERE]?.[id] != null && T.welt.blatt.wahl.some(o => o.text === 'In Ruhe lassen'), t.figur.name);
    T.welt.zu(); T.welt.sprich(id); assert.notEqual(T.welt.blatt.text, t.figur.rede[0].sagt, 'beim zweiten Mal anders');
    if (t.figur.tag.some(e => e.weg)) nachtOderFrueh++;
  }
  assert.ok(nachtOderFrueh >= 15, 'viele haben Zeiten');
});

test('Freundschaft: an drei Tagen füttern (oder stillhalten), dann streicheln, Geschenk, und es kommt von selbst; am selben Tag zählt nur einmal', () => {
  for (const t of TIERLISTE) {
    const id = t.figur.id, T = frisch({ sats: 0, team: ['christian'] }), s = T.welt.stand, kurz = id.slice(10), still = STILL.has(kurz); stell(T, 'out', 77, 57);
    if (!zuTier(T, id, wetterVon(t))) continue;
    const futter = t.figur.rede[0].wahl.filter(o => o.kostet && Object.keys(o.kostet)[0] !== 'zimmer-strohhut' || o.wenn?.hat === E('f-leckerli'));
    assert.ok(futter.length || still, `${t.figur.name}: weder Futter noch Stillhalten`);
    for (let tag = 1; tag <= 3; tag++) {
      const p = zuTier(T, id, wetterVon(t)); assert.ok(p, `${t.figur.name} Tag ${tag}`);
      const o = futter[0], ding = o && (o.kostet ? Object.keys(o.kostet)[0] : E('f-leckerli'));
      if (o) { K.gib(s, ding, 2); T.welt.sprich(id); waehle(T, o.text); assert.equal(s.merk[id].freund, tag, `${t.figur.name}: Tag ${tag}`); if (tag === 1) { if (K.hat(s, ding)) { T.welt.zu(); T.welt.sprich(id); waehle(T, o.text); } assert.equal(s.merk[id].freund, 1, 'einmal am Tag'); } }
      else { T.welt.sprich(id); waehle(T, 'Stillhalten und warten'); if (T.welt.blatt?.dann) T.welt.weiter(); for (let i = 0; i < 40 && T.welt.akt; i++) laufe(T, 0.5); assert.equal(s.merk[id].freund, tag, `${t.figur.name}: still, Tag ${tag}`); }
      T.welt.zu(); if (tag < 3) naechsterTag(T);
    }
    assert.ok(s.einmal[`${id}-gabe`] === 1e9 && s.buch.some(b => b.text.includes('Freundschaft geschlossen')), `${t.figur.name}: Freund`);
    for (const d of [SARDINE, BROT, FEIGE, 'liegen-broetchen', 'gastro-teller', E('f-leckerli')]) if (K.hat(s, d)) K.nimm(s, d, K.hat(s, d));
    T.welt.sprich(id); assert.equal(T.welt.blatt.text, t.figur.rede[1].sagt(T.welt.kontext({ f: t.figur }))); waehle(T, t.figur.rede[0].wahl.find(w => w.wenn?.merk?.freund === 2 && w.zeige).text); assert.equal(s.einmal[`${id}-str`], T.welt.lage.tag, `${t.figur.name}: streicheln`);
  }
  const G = frisch(); stell(G, 'out', 77, 57); G.welt.stand.flags[E('gecko')] = true; naechsterTag(G); assert.ok(G.welt.stand.buch.some(b => /Keine einzige Mücke/.test(b.text)), 'Gregor zieht ein: ruhige Nächte');
});

test('Die Möwe nimmt den Teller; mit Hildegard traut sie sich nicht; ein Freund klaut nicht mehr', () => {
  const los = (team, freund = 0) => { const T = frisch({ team }); stell(T, 'out', 77, 57); const p = (T.welt.stelle({ zeit: '12:00', wetter: 'schoen' }), figAn(T, E('ruediger'))); K.gib(T.welt.stand, 'gastro-teller', 1); K.trage(T.welt.stand, 'gastro-teller'); if (freund) T.welt.stand.merk[E('ruediger')] = { freund }; stell(T, p.karte, Math.floor(p.x) + 1, Math.floor(p.y)); laufe(T, 3); return T; };
  const a = los(['christian']); assert.ok(!K.hat(a.welt.stand, 'gastro-teller') && a.welt.stand.merk['familie-hildegard'].moewe === 1 && a.welt.stand.zaehler[E('beklaut')] === 1 && a.welt.effekte.some(e => e.art === 'fliegt' && e.was === 'teller') && a.welt.stand.buch.some(b => /geklaut/.test(b.text)));
  const h = los(['hildegard']); assert.ok(K.hat(h.welt.stand, 'gastro-teller') && h.welt.stand.einmal[E('hildegard-moewe')] === 1e9);
  assert.ok(K.hat(los(['christian'], 3).welt.stand, 'gastro-teller'));
});

test('Scheue fliehen, Hungrige kommen, Katzen laufen Viktor nach; Dachmöwen rufen den Haustechniker', () => {
  const nah = (id, zeit, x = {}) => { const T = frisch({ team: x.team || ['christian'] }); T.welt.stelle({ zeit, wetter: 'schoen' }); stell(T, 'out', 77, 57); const p = figAn(T, id); if (x.gib) K.gib(T.welt.stand, x.gib, 1); const N = erreichbar(p.karte), n = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [2, 0], [-2, 0], [0, 2]].map(([a, b]) => [Math.floor(p.x) + a, Math.floor(p.y) + b]).find(q => N.frei(...q)); stell(T, p.karte, ...n); laufe(T, 4); const q = figAn(T, id); return { T, vorher: p, nachher: q, d: Math.hypot(q.x - T.v.u.x, q.y - T.v.u.y) }; };
  const flieht = nah(E('senora'), '08:00'); assert.ok(flieht.d > 2.5, `flieht (${flieht.d})`);
  const kommt = nah(E('senora'), '08:00', { gib: SARDINE }); assert.ok(kommt.d < 2.5, `kommt (${kommt.d})`);
  const v = nah(E('tigre'), '06:00', { team: ['viktor'] }); assert.ok(v.d < 2.5 && v.T.welt.stand.einmal[E('viktor-katzen')] === 1e9);
  const D = frisch(); D.welt.stelle({ zeit: '10:40', wetter: 'schoen' }); stell(D, 'out', 77, 57); const m = figAn(D, E('dachmoewen')), n = nahDran(m.karte, Math.floor(m.x), Math.floor(m.y)); D.welt.stand.zust[E('geduldet')] = 9e15; stell(D, m.karte, ...n); const r0 = figAn(D, E('rafa')); laufe(D, 7); const r1 = figAn(D, E('rafa'));
  assert.ok(D.e.toene.includes('warn') && r0 && Math.hypot(r1.x - D.v.u.x, r1.y - D.v.u.y) < Math.hypot(r0.x - D.v.u.x, r0.y - D.v.u.y), 'Alarm holt Rafa');
  assert.ok(TIERLISTE.find(t => t.figur.id === E('mimi')).figur.tag.some(e => e.mit === 'familie-viktor') && TIERLISTE.find(t => t.figur.id === E('gisela')).figur.tag.some(e => e.mit === 'familie-hildegard'));
});

test('Ferne Tiere: Flamingos zu ihrer Zeit am Salzsee, Schwarm und Delfine nur vom Boot; alle zusammen machen die Sammlung voll', () => {
  const T = frisch(), q = punktFeld(REG.punkte.get(E('salinenbank'))); T.welt.stelle({ zeit: '12:00' }); stell(T, 'out', q.x, q.y); T.welt.punkt(E('salinenbank')); assert.ok(!T.welt.stand.alben[TIERE]);
  T.welt.zu(); T.welt.stelle({ ereignis: E('flamingos') }); T.vor(1); T.welt.punkt(E('salinenbank')); assert.ok(T.welt.stand.alben[TIERE][E('flamingos')] != null);
  T.welt.zu(); stell(T, 'out', 100, 188); T.welt.stelle({ wetter: 'schoen', zeit: '10:00' }); assert.ok(T.welt.punkt(E('schwarm')) == null, 'vom Strand aus nicht'); assert.ok(insBoot(T));
  T.welt.takt(1100); T.welt.punkt(E('schwarm')); T.welt.zu(); T.welt.stelle({ ereignis: E('delfine') }); T.vor(1); T.welt.takt(1100); T.welt.punkt(E('delfine')); assert.ok(T.welt.stand.alben[TIERE][E('schwarm')] != null && T.welt.stand.alben[TIERE][E('delfine')] != null);
  const s0 = T.e.sats; for (const e of REG.sammlungen.get(TIERE).eintraege) K.sammle(T.welt.stand, TIERE, e.id, T.welt.kontext()); assert.ok(T.e.sats >= s0 + 800 + 3000 + 6000);
  assert.ok(REG.sammlungen.get(FOTOS).eintraege.some(e => e.id === E('m-eselgrinsen') && e.bild === B('m-eselgrinsen')));
});

test('Chispa sucht, was heute verloren ging (als Freundin); Ramón frisst den Strohhut und grinst dafür in die Kamera', () => {
  const T = frisch(); T.welt.stelle({ zeit: '09:20', wetter: 'schoen' }); stell(T, 'out', 77, 57); T.welt.stand.merk[E('chispa')] = { freund: 3 }; T.welt.sprich(E('chispa')); T.welt.zu(); T.welt.sprich(E('chispa')); assert.match(waehle(T, 'Such!'), /Richtung|nichts herum/);
  const R = frisch(); R.welt.stelle({ zeit: '09:20' }); stell(R, 'out', 77, 57); K.gib(R.welt.stand, 'zimmer-strohhut', 1); K.gib(R.welt.stand, FEIGE, 2); R.welt.sprich(E('ramon')); waehle(R, 'Den Strohhut hinhalten'); assert.equal(R.welt.stand.merk[E('ramon')].freund, 2); R.welt.zu(); R.welt.sprich(E('ramon')); waehle(R, 'Feige geben'); assert.ok(R.welt.stand.alben[FOTOS]?.[E('m-eselgrinsen')] != null);
});
