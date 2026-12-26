// Ibiza-Welt, Paket „entdecken“: Kleinigkeiten an den übrigen Orten und die Zählung, an wie vielen der 351 Orte das Paket etwas anbietet.
import test from 'node:test';
import { K, REG, frisch, stell, punktFeld, waehle, naechsterTag, laufe, assert } from './entdecken-hilfe.mjs';
import { LISTE, MORGEN, kennung } from '../../js/ibiza/entdecken/kleines.js';
import paket from '../../js/ibiza/entdecken/index.js';
import { E, KARTE, ortBei, erreichbar } from '../../js/ibiza/entdecken/hilfen.js';

const P = [...REG.punkte.values()].filter(p => p.paket === 'entdecken');
const bild = T => { const s = T.welt.stand; return JSON.stringify([s.werte, s.tasche, s.flags, s.zust, s.merk, s.ruf, s.zaehler, T.e.sats, T.e.versetzt, T.v.u.x, T.v.u.y, s.buch.length]); };

test('Zählung: An allen 223 Orten außerhalb der Zimmer gibt es etwas anzutippen (Räume über ihre Bereiche), dazu an 72 Zimmern', t => {
  const eigen = new Set(), figuren = new Set(paket.figuren.flatMap(f => f.tag.flatMap(e => e.runde || (e.ort ? [e.ort] : []))));
  for (const p of P) { if (p.passiv) continue; if (p.zu) eigen.add(p.zu); else if (p.at) for (const a of Array.isArray(p.at[0]) ? p.at : [p.at]) eigen.add(ortBei(p.karte || 'out', a[0], a[1])); else eigen.add(p.ort); }
  const alle = Object.entries(K.ORTE).filter(([, O]) => !K.ZUSATZKARTEN[O.map]) /* gezählt wird das Resort; Zusatzkarten (Stadt, Dach …) gehören ihren Paketen */, zimmer = alle.filter(([, O]) => O.kind === 'zimmer'), uebrige = alle.filter(([, O]) => O.kind !== 'zimmer');
  const ueberTeile = id => eigen.has(id) || alle.some(([k, O]) => O.teil === id && eigen.has(k));
  const mit = uebrige.filter(([id]) => ueberTeile(id)), tueren = zimmer.filter(([id]) => P.some(p => p.id === E(`tuer-${id.split('-').pop()}`)) || eigen.has(id));
  t.diagnostic(`${uebrige.filter(([id]) => eigen.has(id)).length} Orte mit eigener Stelle, ${mit.length} von ${uebrige.length} mit Räumen über ihre Bereiche, ${tueren.length} von ${zimmer.length} Zimmern über Tür oder Stelle, zusammen ${mit.length + tueren.length} von ${alle.length}; Figuren und Tiere an ${figuren.size} Orten; ${P.length} Punkte`);
  assert.equal(alle.length, 351); assert.deepEqual(uebrige.filter(([id]) => !ueberTeile(id)).map(([id]) => id), []);
  assert.equal(mit.length, 223); assert.equal(tueren.length, 72);
});

test('Eigene Punkte: jeder zu Fuß erreichbar (oder auf dem Wasser), keine zwei auf demselben Feld', () => {
  const felder = new Map();
  for (const p of P) { if (!p.zu || !p.at) continue; const f = punktFeld(p); assert.ok(erreichbar(f.karte).frei(f.x, f.y), p.id); const key = `${f.karte}:${f.x},${f.y}`; assert.ok(!felder.has(key), `${p.id} liegt auf ${felder.get(key)}`); felder.set(key, p.id); }
  assert.ok(felder.size >= 400, `${felder.size}`);
});

test('Jede Kleinigkeit, jede Auswahl, beide Würfelseiten: läuft, ändert etwas, stempelt die Entdeckerkarte und ist heute danach vorbei', () => {
  assert.ok(LISTE.length >= 170, `${LISTE.length}`);
  let zahl = 0.3; // Würfel der Welt (rng wird beim Start übernommen, deshalb über eine Variable)
  const T = frisch({ sats: 5000, rng: () => zahl, team: ['viktor', 'christian', 'hildegard'] }), vorrat = ['dosenbier', 'handtuch', E('tele'), E('kamera')];
  for (const x of LISTE) {
    const id = E(kennung(x)), f = punktFeld(REG.punkte.get(id));
    for (const wurf of x.wahl?.some(w => w[3]?.chance != null) ? [0, 0.999] : [0.3]) for (let i = 0; i < (x.wahl?.length || 1); i++) {
      zahl = wurf; T.welt.zu(); T.welt.stand.einmal[id] = -1; T.e.sats = 5000; T.e.versetzt.length = 0; T.welt.stand.flags[E('stein')] = T.welt.stand.flags[E('salz')] = true; T.welt.stelle({ zeit: '11:20', wetter: 'schoen', werte: { satt: 50, pegel: 20, sonne: 40, erholung: 50, laune: 50, nass: 0, kater: 30 } }); T.welt.stand.tasche = { zimmerkarte: 1 }; for (const d of vorrat) K.gib(T.welt.stand, d, 1);
      stell(T, f.karte, f.x, f.y); const v0 = bild(T); T.welt.punkt(id);
      assert.ok(T.welt.stand.alben[KARTE]?.[id] != null, `${id}: Stempel`);
      if (x.wahl) { assert.equal(T.welt.blatt.text, x.erst, id); const o = T.welt.blatt.wahl.find(w => w.text === x.wahl[i][0]); assert.ok(o && !o.aus, `${id}: „${x.wahl[i][0]}“ geht nicht (${o?.grund})`); const v = bild(T); T.welt.waehle(T.welt.blatt.wahl.indexOf(o)); assert.ok(T.welt.blatt?.text || T.e.versetzt.length, `${id}: Antwort fehlt`); assert.notEqual(bild(T), v, `${id}: „${o.text}“ ändert nichts`); }
      else assert.notEqual(bild(T), v0, `${id} ändert nichts`);
      T.welt.zu(); stell(T, f.karte, f.x, f.y); T.welt.punkt(id); assert.ok(T.welt.blatt.text === x.danach && !T.welt.blatt.wahl.length, `${id}: heute vorbei`);
    }
  }
  assert.equal(Object.keys(T.welt.stand.alben[KARTE]).length, LISTE.length); assert.ok(T.welt.stand.lohn[`${KARTE}:3`], 'Entdeckerkarte voll');
  naechsterTag(T); const x = LISTE[0], f = punktFeld(REG.punkte.get(E(kennung(x)))); stell(T, f.karte, f.x, f.y); T.welt.punkt(E(kennung(x))); assert.equal(T.welt.blatt.text, x.erst, 'am nächsten Tag wieder');
});

test('Was erst am nächsten Morgen kommt: jeder Merker wird irgendwo gesetzt, wirkt nachts genau einmal und steht im Tagebuch', () => {
  const quelle = JSON.stringify(LISTE.map(x => [x.w, x.wahl]));
  for (const [id, w] of Object.entries(MORGEN)) {
    assert.ok(quelle.includes(`"${E(`mo-${id}`)}"`), `${id} setzt niemand`);
    const T = frisch({ sats: 0 }); stell(T, 'out', 77, 57); T.welt.stand.flags[E(`mo-${id}`)] = true; naechsterTag(T);
    assert.ok(T.welt.stand.buch.some(b => b.text === w.tagebuch.slice(0, 160)) && !T.welt.stand.flags[E(`mo-${id}`)], id); if (w.sats) assert.equal(T.e.sats, w.sats);
    naechsterTag(T); assert.equal(T.welt.stand.buch.filter(b => b.text === w.tagebuch.slice(0, 160)).length, 1);
  }
});

test('Minigolf: sechs Bahnen, Rekord bleibt über Tage, halbe Runden zählen nicht', () => {
  let zahl = 0; const T = frisch({ sats: 0, rng: () => zahl }), runde = von => { for (let i = von; i <= 6; i++) { const f = punktFeld(REG.punkte.get(E(`bahn-${i}`))); T.welt.zu(); stell(T, 'out', f.x, f.y); T.welt.punkt(E(`bahn-${i}`)); waehle(T, 'Gefühlvoll'); } };
  T.welt.stelle({ zeit: '09:00' }); runde(1); assert.ok(T.welt.stand.flags[E('golf-rekord')] === 6 && T.e.sats === 400);
  naechsterTag(T); zahl = 0.999; T.welt.stelle({ zeit: '09:00' }); runde(1); assert.ok(T.welt.stand.buch.some(b => b.text === 'Minigolf: 24 Schläge.')); assert.ok(T.welt.stand.flags[E('golf-rekord')] === 6 && T.e.sats === 400, 'schlechtere Runde ändert den Rekord nicht');
  naechsterTag(T); zahl = 0; T.welt.stelle({ zeit: '09:00' }); T.welt.stand.flags[E('golf-rekord')] = 30; runde(4); assert.equal(T.welt.stand.flags[E('golf-rekord')], 30, 'nur ganze Runden');
});

test('Es greift ineinander: Der Ruf der Leute, Tipps an Schildern, Strandgut und Salz wirken anderswo weiter; der Spielstand bleibt klein', () => {
  const T = frisch({ sats: 0 }); T.welt.stelle({ zeit: '10:00' }); stell(T, 'out', 77, 57); T.welt.stand.flags[E('joerg-konto')] = true;
  assert.ok(K.gilt(REG.wachen.get(E('po-nach-konto')).wenn, T.welt.kontext()), 'die Quittung spricht Jörg später an');
  T.welt.stelle({ gib: { [E('kamera')]: 1 } }); const f = punktFeld(REG.punkte.get(E('o-kongress-foyer'))); stell(T, 'kongress', f.x, f.y); assert.equal(K.chance(REG.punkte.get(E('o-kongress-foyer')).rede[0].wahl[0].chance, T.welt.kontext()), 0.7 /* 0,5 und Christian redet (redner.js) */); K.gib(T.welt.stand, E('f-namensschild'), 1); assert.ok(K.chance(REG.punkte.get(E('o-kongress-foyer')).rede[0].wahl[0].chance, T.welt.kontext()) > 0.8, 'das gefundene Namensschild hilft am Kaffee');
  laufe(T, 5); const s = K.cleanStand(JSON.parse(JSON.stringify(T.welt.stand))); assert.ok(s.pakete.entdecken.weg && Object.keys(s.zaehler).length < 80);
  const eigen = new Set(JSON.stringify(paket, (k, v) => (typeof v === 'function' ? undefined : v)).match(/"zaehle":(\[[^\]]*\]|"[^"]*")/g).flatMap(m => m.slice(9).match(/entdecken-[a-z0-9-]+/g) || [])); assert.ok(eigen.size + 40 < 120, `${eigen.size} Zähler: der Rahmen hält 200 für alle Pakete`);
});
