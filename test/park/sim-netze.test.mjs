// Park-Simulation, Modul netze: Anschluss aller Verbraucher, Schnittstelle, Befehle, Wartung, Gleichlauf, Rechenzeit.
// Die Ausfalltests je Netz stehen in sim-netze-ausfall.test.mjs. Jeder Test misst und nennt den Messwert (Zeilen mit #).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as N from '../../js/park/sim/netze/index.js';
import { W, NETZE } from '../../js/park/sim/netze/werte.js';
import { PARK, ctxNeu, laufe } from './sim-hilfe.mjs';

const S = N.aufbau(PARK);
const start = (modus = 'casual', bis = 0, wetter) => {
  const ctx = ctxNeu({ modus }), z = N.neu(PARK, 1);
  if (wetter) N.befehl(z, { art: 'wetter', ...wetter }, ctx);
  if (bis) laufe(N, z, ctx, { minuten: bis });
  return { ctx, z, abs: bis };
};
const weiter = (o, minuten, jeMinute) => {
  for (let i = 0; i < minuten; i++) { N.tick(o.z, { tag: ((o.abs / 1440) | 0) + 1, minute: o.abs % 1440, dt: 1 }, o.ctx); o.abs++; if (jeMinute) jeMinute(i); }
};
const ok = (o, b) => { const r = N.befehl(o.z, b, o.ctx); assert.equal(r.ok, true, r.text); return r; };
const art = (o, name) => o.ctx.ereignisse.filter(e => e.art === 'netze-' + name);

test('Schnittstelle nach docs/park/sim.md', () => {
  assert.equal(N.MODUL, 'netze');
  for (const f of ['neu', 'tick', 'befehl', 'lage', 'pruefe', 'linien']) assert.equal(typeof N[f], 'function', f);
  const o = start('simulation', 30);
  assert.deepEqual(JSON.parse(JSON.stringify(o.z)), o.z, 'der Zustand besteht nur aus JSON-Werten');
  assert.ok(o.ctx.ereignisse.every(e => e.art.startsWith('netze-') && e.schwere >= 1 && e.schwere <= 4 && e.text));
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
});

test('Zahlen aus Auftrag und Detailbuch gelten wörtlich', () => {
  // Die übrigen Tests messen das Verhalten gegen diese Werte; hier stehen die Werte gegen den Wortlaut der Dokumente
  assert.deepEqual({
    generatorSekunden: W.genAnlauf * 60, notstromStunden: S.K.notstromStunden, batterieStunden: S.K.usvStunden, abgleichMinuten: W.abgleich, uebernahmeMinuten: W.uebernahme,
    rohrbruchMinuten: W.bruchDauer, halleGrad: S.K.hallenSoll, technikerTags: S.K.techniker, technikerNachts: W.nachtTechniker, gruppen: W.gruppen, oeffnung: [W.offenVon, W.offenBis], anlieferung: W.anlieferung,
  }, {
    generatorSekunden: 15, notstromStunden: 72, batterieStunden: 4, abgleichMinuten: 15, uebernahmeMinuten: 4,
    rohrbruchMinuten: 90, halleGrad: 13, technikerTags: 15, technikerNachts: 1, gruppen: ['Achterbahnen', 'Wasser', 'Gebäude und Energie', 'IT und Steuerung'], oeffnung: [540, 1200], anlieferung: 300,
  });
});

test('Abnahme 14: alle Verbraucher an Strom, Notstrom, Wasser, Wärme, Kälte und Daten angeschlossen', t => {
  const o = start('casual', 720);
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  const l = N.lage(o.z, o.ctx);
  t.diagnostic(`${S.v.length} Verbraucher: ${Object.entries(S.v.reduce((m, c) => (m[c.art] = (m[c.art] || 0) + 1, m), {})).map(([a, n]) => n + ' ' + a).join(', ')}`);
  for (const Nz of S.liste) {
    const laengen = Nz.vi.map(i => S.v[i].an[Nz.key].m), weit = Nz.vi.reduce((b, i) => S.v[i].an[Nz.key].m > S.v[b].an[Nz.key].m ? i : b, Nz.vi[0]);
    assert.ok(Nz.vi.length > 0, Nz.key);
    for (const i of Nz.vi) assert.equal(l.verbraucher[S.v[i].id][Nz.key], true, `${S.v[i].id} im Netz ${Nz.key} versorgt`);
    assert.equal(l[Nz.key].ok, true, Nz.key);
    assert.equal(l[Nz.key].ohne, 0, Nz.key);
    for (const feld of ['last', 'reserve']) assert.ok(Number.isFinite(l[Nz.key][feld]), `${Nz.key}.${feld}`);
    t.diagnostic(`${Nz.name}: ${Nz.vi.length} Verbraucher, ${Nz.kanten.length} Leitungsstücke, ${Math.round(Nz.kanten.reduce((s, k) => s + k.m, 0))} m, Quelle ${Nz.kid[Nz.quelle]}; Anschluss im Mittel ${(laengen.reduce((s, x) => s + x, 0) / laengen.length).toFixed(1)} m, längster ${laengen.reduce((a, b) => Math.max(a, b), 0).toFixed(1)} m (${S.v[weit].name})`);
  }
  // Strom und Betriebsnetz hat jeder, Notstrom hat, wer ihn laut Auftrag Kapitel 10 braucht
  assert.equal(S.netze.strom.vi.length, S.v.length);
  assert.equal(S.netze.daten.vi.length, S.v.length);
  for (const id of ['raum-sicherheitszentrale', 'raum-serverraum', 'medizin-1', 'medizin-2', 'sanitaet', 'hafenhotel', 'polarhotel', 'raum-kaeltezentrale'])
    assert.ok(S.v[S.vmap.get(id)].v <= W.pflichtStufe, id + ' am Notstrom');
  t.diagnostic(`Notstrom (Vorrang 1 bis ${W.pflichtStufe}): ${S.pflicht.length} Verbraucher: ${S.pflicht.map(i => S.v[i].id).join(', ')}; dazu das Notlicht mit ${S.nlKw.toFixed(1)} kW`);
  assert.equal(l.notstrom.ok, true);
  assert.ok(l.notstrom.reserve > 0);
  assert.notEqual(l.notstrom.generatoren[0].raum, l.notstrom.generatoren[1].raum, 'zwei Generatoren in getrennten Räumen');
  // Kreislauf: Kanäle, Rafting, Wildwasserbahn; Wärme: beide Hotels und die Wartebereiche; Kälte: Halle und Eisbar
  const hat = (netz, ids) => assert.deepEqual(ids.filter(id => !S.v[S.vmap.get(id)].an[netz]), [], netz);
  hat('wasser', ['hafenbecken', 'sturmbucht', 'rafting-station', 'hafenrundfahrt', 'kontorhaus', 'schmugglergrotte', 'pyramide', 'raum-wasseraufbereitung']);
  hat('waerme', ['hafenhotel', 'polarhotel', 'warte-dive', 'warte-mlc', 'walzwerk', 'polarhalle']);
  hat('kaelte', ['polarhalle', 'innen-eisbar']);
  // Trinkwasser und Brauchwasser getrennt: eigene Leitungen, einzige Berührung ist der freie Auslauf in die Zisterne (kein Rohr)
  assert.notEqual(S.netze.wasser.quelle, S.netze.trinkwasser.quelle);
  assert.equal(l.tankstand.prozent, 100);
  assert.equal(l.hallentemperatur, S.K.hallenSoll);
  t.diagnostic(`Lage um 12:00 Uhr: Strom ${l.strom.last} kW von ${l.strom.kapazitaet} kW, Photovoltaik ${l.strom.photovoltaik} kW, Pflichtlast ${l.notstrom.last} kW bei ${W.genKw} kW je Generator, Kälte ${l.kaelte.last} kW, Wärme ${l.waerme.last} kW, Umwälzung ${l.wasserwerte.durchfluss} m³/h, Trinkwasser ${l.trinkwasser.last} m³/h`);
});

test('Graphen: Leitungen aus PARK.leitungen vollständig, Trassen liegen in den Servicegängen der Karte', t => {
  // jedes Stück jeder Leitung aus PARK ist eine Kante des passenden Netzes
  const nah = p => S.kn.reduce((b, q, i) => Math.hypot(p[0] - q[0], p[1] - q[1]) < Math.hypot(p[0] - S.kn[b][0], p[1] - S.kn[b][1]) ? i : b, 0);
  let key = null, stuecke = 0;
  for (const l of PARK.leitungen) {
    if (l.name) key = NETZE.find(n => n.linie && l.name.startsWith(n.linie)).key;
    for (let i = 1; i < l.linie.length; i++, stuecke++) {
      const a = nah(l.linie[i - 1]), b = nah(l.linie[i]);
      assert.ok(S.netze[key].kanten.some(k => (k.a === a && k.b === b) || (k.a === b && k.b === a)), `${key}: ${l.linie[i - 1]} – ${l.linie[i]}`);
    }
  }
  // Raster der Gang-Ebene: jeder Knoten und jeder Meter der Trassen liegt im Gang (Felder . d L), eine Feldbreite Spiel
  const K = JSON.parse(fs.readFileSync(new URL('../../tools/park/data/imaginelane-karte.json', import.meta.url), 'utf8'));
  const g = K.innen.servicegaenge.raster, a = K.aussen.raster, f = PARK.karte.feld;
  const drin = (r, zeichen, x, y, spiel) => { for (let dx = -spiel; dx <= spiel; dx++) for (let dy = -spiel; dy <= spiel; dy++) if (zeichen.includes((r[Math.round(y / f) + dy] || '')[Math.round(x / f) + dx] || '#')) return true; return false; };
  assert.deepEqual(S.kn.filter(p => !drin(g, '.dL', p[0], p[1], 0)), [], 'Knoten außerhalb der Gänge');
  let punkte = 0, daneben = 0;
  for (const k of S.gang) for (let i = 0, n = Math.ceil(k.m / f); i <= n; i++, punkte++) if (!drin(g, '.dL', S.kn[k.a][0] + (S.kn[k.b][0] - S.kn[k.a][0]) * i / n, S.kn[k.a][1] + (S.kn[k.b][1] - S.kn[k.a][1]) * i / n, 1)) daneben++;
  assert.equal(daneben, 0);
  const gangMeter = S.gang.reduce((s, k) => s + k.m, 0);
  const wl = S.netze.wlan, amWeg = wl.kn.filter(p => drin(a, '.,=_DP', p[0], p[1], 2)).length;
  t.diagnostic(`${stuecke} Leitungsstücke aus PARK.leitungen sind Kanten; ${S.kn.length} Knoten und ${punkte} Stützpunkte von ${Math.round(gangMeter)} m Trasse liegen im Gang-Raster, daneben ${daneben}`);
  t.diagnostic(`Besucher-WLAN über der Erde: ${amWeg} von ${wl.kn.length} Knoten liegen an begehbaren Feldern, ${wl.kn.length - amWeg} in der Schaltzentrale auf dem Kesselplatz`);
  assert.ok(amWeg >= wl.kn.length - 4);
});

test('Ring: Ein Schnitt in der Ringleitung trennt niemanden (Strom und Daten, jede Leitung einzeln)', t => {
  for (const key of ['strom', 'daten']) {
    const Nz = S.netze[key], ring = Nz.kanten.map((k, e) => k.art === 'ring' || k.art === 'speise' ? e : -1).filter(e => e >= 0);
    let schlimm = 0;
    for (const e of ring) {
      const o = start('simulation', 600);
      ok(o, { art: 'stoerung', was: 'schnitt', netz: key, kante: Nz.kanten[e].id });
      weiter(o, 2);
      const l = N.lage(o.z, o.ctx);
      schlimm = Math.max(schlimm, l[key].ohne);
      assert.equal(l[key].ohne, 0, `${key}: Schnitt in ${Nz.kanten[e].id}`);
      assert.equal(l[key].ok, true, 'alle versorgt');
      assert.equal(l[key].schaeden, 1, 'der Schnitt steht in der Lage');
      assert.deepEqual(l.wartung.schaeden.map(x => [x.netz, x.kante, x.art, x.auftrag]), [[key, Nz.kanten[e].id, 'Schnitt', '']]);
    }
    // Stichleitungen sind kein Ring: messen, was ein Schnitt dort trennt
    const stich = Nz.kanten.map((k, e) => k.art === 'stich' ? e : -1).filter(e => e >= 0);
    let meist = 0, wo = '', mitFolge = 0;
    for (const e of stich) {
      const o = start('simulation', 600);
      ok(o, { art: 'stoerung', was: 'schnitt', netz: key, kante: Nz.kanten[e].id });
      weiter(o, 2);
      const n = N.lage(o.z, o.ctx)[key].ohne;
      if (n) mitFolge++;
      if (n > meist) { meist = n; wo = Nz.kanten[e].id; }
    }
    t.diagnostic(`${Nz.name}: ${ring.length} Ringstücke einzeln geschnitten, getrennte Verbraucher höchstens ${schlimm}; ${stich.length} Stichleitungen: ${mitFolge} trennen jemanden, am meisten ${meist} Verbraucher bei ${wo}`);
  }
  // zwei Schnitte zugleich (Ring und beide Kabel der Speiseleitung): Die Stichleitungen durch die Quergänge vermaschen den Ring.
  // Alle Paare rechnen, das schlimmste im Lauf nachmessen.
  const Ns = S.netze.strom, R = Ns.kanten.map((k, e) => k.art === 'ring' || k.art === 'speise' ? e : -1).filter(e => e >= 0);
  const getrennt = (e1, e2) => {
    const da = new Uint8Array(Ns.n), stapel = [Ns.quelle];
    da[Ns.quelle] = 1;
    while (stapel.length) { const nb = Ns.nb[stapel.pop()]; for (let i = 0; i < nb.length; i += 2) if (nb[i] !== e1 && nb[i] !== e2 && !da[nb[i + 1]]) { da[nb[i + 1]] = 1; stapel.push(nb[i + 1]); } }
    return Ns.vi.filter(i => !da[S.v[i].an.strom.k]).length;
  };
  let paare = 0, mitFolge = 0, meist = 0, wo = [R[0], R[1]];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const n = getrennt(R[i], R[j]); paare++; if (n) mitFolge++; if (n > meist) { meist = n; wo = [R[i], R[j]]; } }
  const o = start('simulation', 600), paar = wo.map(e => Ns.kanten[e].id);
  for (const id of paar) ok(o, { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: id });
  weiter(o, 2);
  const l = N.lage(o.z, o.ctx);
  const anBatterie = Object.values(l.verbraucher).filter(c => c.batterie).length;
  assert.equal(l.strom.ohne + anBatterie, meist);
  assert.ok(meist > 0);
  assert.equal(l.strom.notlicht.an, true, 'wo der Strom fehlt, brennt das Notlicht aus der Batterie');
  assert.equal(l.strom.quelle, 'netz', 'das Netz steht an der Trafostation an, die Generatoren starten nicht');
  t.diagnostic(`Zwei Ringschnitte zugleich: ${mitFolge} von ${paare} Paaren trennen jemanden, am meisten ${meist} Verbraucher (${paar.join(' und ')}); im Lauf gemessen ${l.strom.ohne} ohne Strom und ${anBatterie} am Batteriepuffer`);
  // Simulation: Der Parkleiter schaltet um und beauftragt die Reparatur; tagsüber 120 Minuten je Schnitt, zwei Leute der Gruppe Gebäude und Energie
  for (const id of paar) ok(o, { art: 'wartung', netz: 'strom', kante: id });
  weiter(o, W.schnittDauer - 1);
  assert.equal(N.lage(o.z, o.ctx).strom.ohne + anBatterie, meist, 'bis zur letzten Minute der Reparatur bleibt es dabei');
  weiter(o, 2);
  assert.deepEqual([N.lage(o.z, o.ctx).strom.ok, N.lage(o.z, o.ctx).strom.schaeden], [true, 0], 'vier Leute der Gruppe flicken beide Schnitte zugleich');
  // Verlauf eines einzelnen Ringschnitts in Casual: Die Technik flickt selbst, niemand ist je ohne Strom
  const c = start('casual', 600), c0 = c.ctx.ereignisse.length, schnitt = Ns.kanten.filter(k => k.art === 'ring')[11].id;
  ok(c, { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: schnitt });
  let ohne = 0;
  weiter(c, 180, () => { ohne += N.lage(c.z, c.ctx).strom.ohne; });
  assert.equal(ohne, 0);
  const rep = c.ctx.ereignisse.slice(c0).find(e => e.art === 'netze-leitung-repariert');
  assert.equal(rep.dauer, W.schnittDauer);
  assert.equal(N.lage(c.z, c.ctx).strom.schaeden, 0);
  t.diagnostic(`Ringschnitt ${schnitt} um 10:00 Uhr (Casual): ${c.ctx.ereignisse.slice(c0).map(e => `${String((e.minute / 60) | 0).padStart(2, '0')}:${String(e.minute % 60).padStart(2, '0')} ${e.art.slice(6)}`).join(', ')}; Ring ${rep.dauer} Minuten offen, Verbraucher ohne Strom in der Zeit ${ohne}`);
});

test('Befehle: jeder aus BEFEHLE wirkt, Unbekanntes wird abgelehnt', () => {
  const o = start('simulation', 600);
  assert.deepEqual(Object.keys(N.BEFEHLE).sort(), ['generator', 'lastabwurf', 'schalten', 'stoerung', 'tanken', 'umschalten', 'ventil', 'wartung', 'wetter', 'zweitsystem']);
  assert.equal(N.befehl(o.z, { art: 'gibtsnicht' }, o.ctx).ok, false);
  assert.equal(N.befehl(o.z, null, o.ctx).ok, false);
  // Generator: Probelauf am Netz, stoppen
  ok(o, { art: 'generator', nr: 1, an: true }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).notstrom.generatoren[0].status, 'läuft');
  assert.equal(N.befehl(o.z, { art: 'generator', nr: 1, an: true }, o.ctx).ok, false);
  ok(o, { art: 'generator', nr: 1, an: false }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).notstrom.generatoren[0].status, 'bereit');
  assert.equal(N.befehl(o.z, { art: 'generator', nr: 3, an: true }, o.ctx).ok, false);
  // Verbraucher schalten
  ok(o, { art: 'schalten', was: 'ladepunkte', an: false }); weiter(o, 1);
  let l = N.lage(o.z, o.ctx);
  assert.equal(l.verbraucher.ladepunkte.strom, false);
  assert.equal(l.verbraucher.ladepunkte.abgeschaltet, true);
  assert.equal(l.strom.ok, true, 'gewollt abgeschaltet ist keine Störung');
  ok(o, { art: 'schalten', was: 'ladepunkte', an: true });
  assert.equal(N.befehl(o.z, { art: 'schalten', was: 'nirgends', an: false }, o.ctx).ok, false);
  // Lastabwurf nach Vorrang
  weiter(o, 1); const vor = N.lage(o.z, o.ctx).strom.last;
  ok(o, { art: 'lastabwurf', ab: 7 }); weiter(o, 1);
  l = N.lage(o.z, o.ctx);
  assert.equal(l.strom.vorrangBis, 6);
  assert.ok(l.strom.last < vor);
  assert.equal(l.fahrgeschaefte['Volldampf'].strom, false);
  assert.equal(l.verbraucher.kesselhaus.strom, true);
  assert.equal(N.befehl(o.z, { art: 'lastabwurf', ab: 1 }, o.ctx).ok, false);
  ok(o, { art: 'lastabwurf', ab: 0 }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).strom.vorrangBis, 8);
  // Ventil: Absperren trennt, was dahinter hängt
  ok(o, { art: 'ventil', netz: 'wasser', kante: '408/249-448/206', zu: true }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).verbraucher.pyramide.wasser, false);
  ok(o, { art: 'ventil', netz: 'wasser', kante: '448/206-408/249', zu: false }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).verbraucher.pyramide.wasser, true);
  assert.equal(N.befehl(o.z, { art: 'ventil', netz: 'strom', kante: 0, zu: true }, o.ctx).ok, false);
  assert.equal(N.befehl(o.z, { art: 'ventil', netz: 'wasser', kante: '1/1-2/2', zu: true }, o.ctx).ok, false);
  // Netz umschalten: Trennstelle im Ring öffnen trennt niemanden
  const ring = S.netze.strom.kanten.find(k => k.art === 'ring').id;
  ok(o, { art: 'umschalten', netz: 'strom', kante: ring, offen: true }); weiter(o, 1);
  assert.equal(N.lage(o.z, o.ctx).strom.ohne, 0);
  assert.equal(N.linien(o.z, o.ctx).strom.find(x => x.id === ring).zustand, 'offen');
  ok(o, { art: 'umschalten', netz: 'strom', kante: ring, offen: false });
  // Wartung, Zweitsystem, Wetter
  ok(o, { art: 'wartung', anlage: 'pumpe-1' });
  assert.equal(N.befehl(o.z, { art: 'wartung', anlage: 'pumpe-1' }, o.ctx).ok, false, 'kein zweiter Auftrag für dieselbe Anlage');
  assert.equal(N.befehl(o.z, { art: 'wartung', anlage: 'gibtsnicht' }, o.ctx).ok, false);
  assert.equal(N.befehl(o.z, { art: 'wartung', netz: 'strom', kante: ring }, o.ctx).ok, false, 'heile Leitung braucht keine Reparatur');
  ok(o, { art: 'zweitsystem', an: true }); weiter(o, W.uebernahme);
  assert.equal(N.lage(o.z, o.ctx).daten.aktiv, 'zweit');
  ok(o, { art: 'zweitsystem', an: false });
  assert.equal(N.lage(o.z, o.ctx).daten.aktiv, 'park');
  ok(o, { art: 'wetter', aussen: 20, sonne: 2, regen: -1 });
  assert.deepEqual(o.z.wetter, { aussen: 20, sonne: 1, regen: 0 });
  assert.equal(N.befehl(o.z, { art: 'stoerung', was: 'gibtsnicht' }, o.ctx).ok, false);
  weiter(o, 120);
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
});

test('Röntgenblick: linien() liefert je Netz Linien in Metern mit Zustand', t => {
  const o = start('casual', 600), L = N.linien(o.z, o.ctx);
  assert.deepEqual(Object.keys(L).sort(), NETZE.map(n => n.key).sort());
  for (const [key, l] of Object.entries(L)) {
    assert.ok(l.length > 0, key);
    for (const x of l) {
      assert.equal(x.punkte.length, 2);
      assert.ok(x.punkte.flat().every(v => v >= 0 && v <= PARK.karte.meter), `${key} ${x.id} liegt auf der Karte`);
      assert.equal(x.zustand, 'ok', `${key} ${x.id}`);
      assert.ok(['ring', 'speise', 'haupt', 'stich', 'anschluss'].includes(x.art));
    }
    t.diagnostic(`${key}: ${l.filter(x => x.art !== 'anschluss').length} Linien im Netz, ${l.filter(x => x.art === 'anschluss').length} Anschlüsse, Ebene ${l[0].ebene}, Farbe ${l[0].farbe}`);
  }
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'waerme', kante: '504/361-551/318' });
  weiter(o, 1);
  const w = N.linien(o.z, o.ctx).waerme;
  assert.equal(w.find(x => x.id === '504/361-551/318').zustand, 'defekt');
  assert.equal(w.find(x => x.id === 'anschluss-polarhotel').zustand, 'aus');
  assert.equal(w.find(x => x.id === 'anschluss-hafenhotel').zustand, 'ok');
});

test('Trennung der Datennetze: kein Weg vom Besucher-WLAN ins Betriebsnetz', t => {
  assert.deepEqual(N.datentrennung(S), []);
  const wl = S.netze.wlan, be = S.netze.daten;
  assert.equal(wl.kid.filter(id => be.kid.includes(id)).length, 0);
  assert.notEqual(wl.ebene, be.ebene);
  // Gegenprobe: Eine einzige Brücke fällt auf
  const bruch = N.datentrennung(S, [[wl.kid[5], be.kid[7]]]);
  assert.equal(bruch.length, 1);
  assert.match(bruch[0], /Weg ins Betriebsnetz/);
  // Im Betrieb: Fällt das eine aus, läuft das andere weiter
  const o = start('simulation', 600);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'wlan' }); weiter(o, 2);
  let l = N.lage(o.z, o.ctx);
  assert.equal(l.wlan.ok, false); assert.equal(l.wlan.ohne, l.wlan.angeschlossen); assert.equal(l.daten.ok, true); assert.equal(l.daten.ohne, 0);
  ok(o, { art: 'wartung', anlage: 'wlan' }); weiter(o, 90);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' }); weiter(o, 2);
  l = N.lage(o.z, o.ctx);
  assert.equal(l.daten.ohne, l.daten.angeschlossen); assert.equal(l.wlan.ok, true); assert.equal(l.wlan.ohne, 0);
  t.diagnostic(`Besucher-WLAN: ${wl.n} Knoten über der Erde an den Wegen, ${wl.vi.length} Anschlüsse; Betriebsnetz: ${be.n} Knoten in den Gängen, ${be.vi.length} Anschlüsse; gemeinsame Knoten 0, Wege hinüber 0; mit einer Brücke meldet die Prüfung: ${bruch[0]}`);
});

test('Photovoltaik mit Tagesgang, Lasten nach Art und Uhrzeit', t => {
  const o = start('casual'), reihe = [];
  weiter(o, 1440, i => { if (i % 60 === 59) { const l = N.lage(o.z, o.ctx); reihe.push([l.strom.last, l.strom.photovoltaik]); } });
  const pv = reihe.map(r => r[1]), last = reihe.map(r => r[0]);
  assert.equal(pv[2], 0); assert.equal(pv[22], 0);
  assert.ok(pv[12] > pv[9] && pv[12] > pv[15] && pv[12] > 0);
  assert.ok(Math.max(...last) > 2 * Math.min(...last), 'die Last folgt der Uhrzeit');
  assert.ok(Math.max(...last) < W.trafoKw);
  const h = o.z.heute;
  t.diagnostic(`Photovoltaik ${S.pvKwp.toFixed(0)} kW Nennleistung (Betriebshof ${S.pv.betriebshof.toFixed(0)}, Hotels ${S.pv.hotels.toFixed(0)}, Parkplatzdächer ${S.pv.parkplaetze.toFixed(0)}); Februartag: Spitze ${Math.max(...pv)} kW, ${h.pv.toFixed(0)} kWh`);
  t.diagnostic(`Last je volle Stunde in kW: ${last.map(x => Math.round(x)).join(' ')}`);
  t.diagnostic(`Tag: Bezug ${h.bezug.toFixed(0)} kWh, höchste Last ${Math.max(...last)} kW von ${W.trafoKw} kW, kleinste ${Math.min(...last)} kW`);
});

test('Fahrgeschäfte: Status aus dem Modul bahnen, sonst Vorgabe 9 bis 20 Uhr', () => {
  const stand = { status: 'offen' };
  const ctx = ctxNeu({ modus: 'simulation', lagen: { bahnen: () => ({ 'bahn-mlc': { status: stand.status }, 'Leuchtturm der Winde': { status: 'offen' } }) } }), z = N.neu(PARK, 1), o = { ctx, z, abs: 0 };
  weiter(o, 720);
  const mit = N.lage(z, ctx).strom.last;
  stand.status = 'Stillstand'; weiter(o, 2);
  const ohne = N.lage(z, ctx).strom.last, volldampf = S.fahrten.find(f => f.id === 'bahn-mlc');
  assert.ok(Math.abs((mit - ohne) - volldampf.kw * (1 - W.antriebRuhe)) < 1, `Volldampf steht: ${mit} → ${ohne} kW`);
  // ohne Modul bahnen: nachts stehen die Antriebe
  const p = start('simulation', 180), q = start('simulation', 720);
  assert.ok(N.lage(q.z, q.ctx).strom.last - N.lage(p.z, p.ctx).strom.last > 2000);
});

test('Wärme: Die Abwärme der Kälte heizt Hotels und Wartebereiche, der Rest kommt aus Speicher und Spitzenkessel', t => {
  for (const [name, wetter] of [['Februar, 3 Grad', { aussen: 3 }], ['Frost, -8 Grad', { aussen: -8 }], ['Sommer, 27 Grad', { aussen: 27, sonne: 0.9 }]]) {
    const o = start('casual', 1440, wetter);
    let schlecht = 0, maxBedarf = 0, hMin = 99, hMax = -99;
    weiter(o, 1440, () => { const l = N.lage(o.z, o.ctx); if (!l.waerme.ok) schlecht++; maxBedarf = Math.max(maxBedarf, l.waerme.last); hMin = Math.min(hMin, l.hallentemperatur); hMax = Math.max(hMax, l.hallentemperatur); });
    const h = o.z.gestern || o.z.heute, g = o.z.heute.abwaerme ? o.z.heute : h;
    assert.equal(schlecht, 0, name);
    assert.ok(Math.abs(hMin - S.K.hallenSoll) < 0.01 && Math.abs(hMax - S.K.hallenSoll) < 0.01, `${name}: Halle ${hMin} bis ${hMax}`);
    t.diagnostic(`${name}: Wärmebedarf höchstens ${maxBedarf} kW, über den Tag ${(g.abwaerme + g.kessel).toFixed(0)} kWh, davon Abwärme und Speicher ${(g.abwaerme / (g.abwaerme + g.kessel) * 100).toFixed(0)} %, Spitzenkessel ${g.kessel.toFixed(0)} kWh; Halle ${hMin} bis ${hMax} Grad; Minuten mit Wärmemangel ${schlecht}`);
  }
});

test('Wartung: Sensoren warnen vor dem Ausfall; Simulation fällt ohne Auftrag aus, Casual plant selbst', t => {
  const tage = 28;
  const sim = start('simulation'); laufe(N, sim.z, sim.ctx, { minuten: tage * 1440, dt: 30 });
  const cas = start('casual'); laufe(N, cas.z, cas.ctx, { minuten: tage * 1440, dt: 30 });
  const aus = art(sim, 'anlage-ausfall'), lS = N.lage(sim.z, sim.ctx), lC = N.lage(cas.z, cas.ctx);
  assert.ok(aus.length >= 10, `Simulation ohne Aufträge: ${aus.length} Ausfälle`);
  for (const e of aus) {
    const hin = art(sim, 'sensor-hinweis').find(x => x.ort === e.ort), warn = art(sim, 'sensor-warnung').find(x => x.ort === e.ort);
    assert.ok(hin && warn, e.ort + ' hatte Hinweis und Warnung');
    const t0 = x => x.tag * 1440 + x.minute;
    assert.ok(t0(hin) < t0(warn) && t0(warn) < t0(e), e.ort + ': Hinweis, Warnung, Ausfall in dieser Reihenfolge');
  }
  assert.equal(art(cas, 'anlage-ausfall').length, 0, 'Casual: kein Ausfall durch Verschleiß');
  assert.equal(art(sim, 'wartung-fertig').length, 0);
  assert.ok(art(cas, 'wartung-fertig').length > 30);
  assert.equal(lC.wartung.ausgefallen.length, 0);
  assert.deepEqual(lS.wartung.ausgefallen.sort(), [...new Set(aus.map(e => e.ort))].sort());
  // Sensorwerte steigen mit dem Verschleiß, jede Anlage hat eine Akte
  const a0 = N.lage(start('casual', 1).z, ctxNeu()).anlagen;
  for (const [id, a] of Object.entries(lS.anlagen)) if (a.ok) assert.ok(a.vibration >= a0[id].vibration - 0.5 && a.temperatur >= 20, id);
  assert.equal(Object.keys(lS.anlagen).length, S.anl.length);
  const akte = N.akte(cas.z, cas.ctx, 'bahn-dive');
  assert.ok(akte.length >= 2 && akte.every(x => x.was === 'Wartung'));
  assert.ok(N.akte(sim.z, sim.ctx, aus[0].ort).some(x => x.was.startsWith('Ausfall')));
  // Casual: Wie viele Betriebsminuten der Bahnen kostet die Wartung? Beginn bis Ende je Auftrag, geschnitten mit 9 bis 20 Uhr.
  let zu = 0;
  for (const f of S.fahrten) {
    const beginn = art(cas, 'wartung-beginn').filter(e => e.ort === f.id), ende = art(cas, 'wartung-fertig').filter(e => e.ort === f.id);
    beginn.forEach((b, i) => { for (let m = (b.tag - 1) * 1440 + b.minute, bis = (ende[i].tag - 1) * 1440 + ende[i].minute; m < bis; m++) if (m % 1440 >= W.offenVon && m % 1440 < W.offenBis) zu++; });
  }
  const ersteTage = aus.slice(0, 6).map(e => `${e.ort} Tag ${e.tag}`).join(', ');
  t.diagnostic(`${S.anl.length} Anlagen mit Sensoren und Akte, ${S.K.techniker} Techniker tags in vier Gruppen (${W.gruppen.map((g, i) => g + ' ' + W.gruppenStaerke[i]).join(', ')}), nachts ${W.nachtTechniker}`);
  t.diagnostic(`Simulation, ${tage} Tage ohne Wartungsauftrag: ${aus.length} Ausfälle (zuerst ${ersteTage}); Halle am Ende ${lS.hallentemperatur} Grad, Wasserfahrten frei: ${lS.fahrgeschaefte['Sturmbucht'].frei}, ausgefallen ${lS.wartung.ausgefallen.length} von ${S.anl.length}`);
  t.diagnostic(`Casual, ${tage} Tage: ${art(cas, 'wartung-fertig').length} Wartungen von der Technik selbst geplant, Ausfälle ${art(cas, 'anlage-ausfall').length}, höchster Verschleiß am Ende ${Math.max(...Object.values(lC.anlagen).map(a => a.verschleiss))} %; Bahnen wegen Wartung zu während der Öffnung: ${zu} von ${S.fahrten.length * (W.offenBis - W.offenVon) * tage} Bahnminuten; Akte bahn-dive: ${akte.map(x => `Tag ${x.tag} ${x.was} bei ${x.verschleiss} %`).join(', ')}`);
  assert.deepEqual(N.pruefe(sim.z, sim.ctx), []);
  assert.deepEqual(N.pruefe(cas.z, cas.ctx), []);
});

test('Wartung: Auftrag des Parkleiters, Technikergruppen arbeiten nebeneinander, nachts einer', t => {
  // fünf Aufträge an die Gruppe Achterbahnen um 10:00 Uhr: zwei Leute je Auftrag, fünf in der Gruppe, also zwei zugleich
  const o = start('simulation', 600), bahnen = ['bahn-dive', 'bahn-mlc', 'bahn-inka', 'bahn-familie', 'bahn-schweber'];
  for (const a of bahnen) ok(o, { art: 'wartung', anlage: a });
  ok(o, { art: 'wartung', anlage: 'pumpe-3' });   // andere Gruppe, läuft daneben
  weiter(o, 1);
  let l = N.lage(o.z, o.ctx);
  assert.equal(l.wartung.offen.length, 6);
  assert.equal(l.wartung.offen.filter(j => j.laeuft).length, 3);
  assert.equal(l.fahrgeschaefte['Der Sturz der Maschine'].frei, false, 'in Arbeit heißt außer Betrieb');
  assert.equal(l.fahrgeschaefte['Die Rache der Inka'].frei, true, 'wartet noch auf Leute');
  weiter(o, 400);
  const fertig = art(o, 'wartung-fertig').map(e => [e.ort, e.minute - 600]);
  assert.deepEqual(fertig.filter(f => bahnen.includes(f[0])).map(f => f[1]), [90, 90, 180, 180, 270]);
  assert.deepEqual(fertig.find(f => f[0] === 'pumpe-3'), ['pumpe-3', 60]);
  assert.equal(N.lage(o.z, o.ctx).anlagen['bahn-dive'].verschleiss < 10, true);
  // nachts: ein Techniker für alles, ein Auftrag für zwei Leute dauert doppelt so lang
  const n = start('simulation', 1380);
  ok(n, { art: 'wartung', anlage: 'kaelte-a' }); ok(n, { art: 'wartung', anlage: 'pumpe-1' });
  weiter(n, 400);
  const nachts = art(n, 'wartung-fertig').map(e => [e.ort, (e.tag - 1) * 1440 + e.minute - 1380]);
  assert.deepEqual(nachts, [['kaelte-a', 240], ['pumpe-1', 360]]);
  // Termin: Auftrag für Tag 2 um 21:00 Uhr beginnt erst dann
  const p = start('simulation', 600);
  ok(p, { art: 'wartung', anlage: 'bahn-flug', tag: 2, minute: 1260 });
  weiter(p, 1440 + 659); assert.equal(art(p, 'wartung-beginn').length, 0);
  weiter(p, 2); assert.equal(art(p, 'wartung-beginn').length, 1);
  t.diagnostic(`Fünf Wartungen der Gruppe Achterbahnen ab 10:00 Uhr fertig nach ${fertig.filter(f => bahnen.includes(f[0])).map(f => f[1]).join(', ')} Minuten, Pumpe 3 daneben nach 60; nachts ab 23:00 Uhr: Kälteanlage A nach ${nachts[0][1]}, danach Pumpe 1 nach ${nachts[1][1]} Minuten`);
});

test('Modus wechseln: Simulation lässt liegen, Casual räumt auf, der Zustand bleibt gültig', t => {
  const o = start('simulation', 600);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'pumpe-1' });
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: '213/309-188/305' });
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' });
  weiter(o, 60);
  let l = N.lage(o.z, o.ctx);
  assert.equal(l.wartung.offen.length, 0);
  assert.equal(l.daten.aktiv, 'keins');
  assert.ok(l.wasserwerte.leck > 0);
  const verlust = l.heute.leck;
  o.ctx.modus = 'casual';
  weiter(o, 300);
  l = N.lage(o.z, o.ctx);
  assert.equal(l.wasserwerte.leck, 0);
  assert.equal(l.wasser.ok, true);
  assert.equal(l.daten.aktiv, 'park');
  assert.equal(l.wartung.ausgefallen.length, 0);
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  o.ctx.modus = 'simulation';
  weiter(o, 60);
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  t.diagnostic(`Simulation: 60 Minuten ohne Befehl, Leck läuft (${verlust} m³ verloren), kein Auftrag, Daten ohne System; nach dem Wechsel zu Casual: Ventile zu, drei Reparaturen, nach 300 Minuten alles in Ordnung`);
});

test('Weich: Wer nur lage liest und Aufträge gibt, bekommt jeden Ausfall wieder in Gang', t => {
  // So arbeitet der Stellvertreter des Moduls leitung in der Simulation: einmal am Abend beauftragt er, was ausgefallen oder defekt ist.
  // Kein Eingriff in den Zustand, kein Wissen aus Ereignissen. An Tag 3 kommt alles zugleich.
  const o = start('simulation'), tage = 28, liegen = {};
  for (let tag = 1; tag <= tage; tag++) {
    weiter(o, 720);
    if (tag === 3) for (const b of [{ was: 'anlage', anlage: 'trafo' }, { was: 'anlage', anlage: 'kaelte-a' }, { was: 'anlage', anlage: 'server' }, { was: 'anlage', anlage: 'pumpe-1' }, { was: 'schnitt', netz: 'strom' }, { was: 'schnitt', netz: 'daten' },
      ...['wasser', 'trinkwasser', 'waerme', 'kaelte'].map(netz => ({ was: 'rohrbruch', netz }))]) ok(o, { art: 'stoerung', ...b });
    weiter(o, 540);
    const w = N.lage(o.z, o.ctx).wartung, dran = new Set(w.offen.map(j => j.was));
    for (const anlage of w.ausgefallen) if (!dran.has(anlage)) ok(o, { art: 'wartung', anlage });
    for (const x of w.schaeden) if (!x.auftrag) ok(o, { art: 'wartung', netz: x.netz, kante: x.kante });
    weiter(o, 180);
  }
  const t0 = e => (e.tag - 1) * 1440 + e.minute, aus = art(o, 'anlage-ausfall');
  for (const e of aus) { const f = art(o, 'reparatur-fertig').find(x => x.ort === e.ort && t0(x) > t0(e)); liegen[e.ort] = Math.max(liegen[e.ort] || 0, (f ? t0(f) : o.abs) - t0(e)); }
  const laengster = Object.entries(liegen).sort((a, b) => b[1] - a[1])[0];
  let frei = 0; const S14 = S.fahrten.length;
  weiter(o, 1440);   // Zeit für die Aufträge des letzten Abends
  const l = N.lage(o.z, o.ctx);
  assert.deepEqual(l.wartung.schaeden, []);
  assert.deepEqual(['strom', 'daten', 'kaelte', 'wasser', 'trinkwasser', 'waerme', 'wlan'].filter(n => l[n].schaeden), []);
  assert.ok(laengster[1] < 48 * 60, `${laengster[0]} lag ${laengster[1]} Minuten`);
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  for (const f of Object.values(l.fahrgeschaefte)) if (f.anlage) frei++;
  t.diagnostic(`${tage} Tage Simulation ohne Wartungsplan, ein Rundgang am Abend um 21:00 Uhr: ${aus.length} Ausfälle, ${art(o, 'reparatur-fertig').length} Reparaturen; längster Ausfall ${(laengster[1] / 60).toFixed(1)} Stunden (${laengster[0]}), im Mittel ${(Object.values(liegen).reduce((a, b) => a + b, 0) / Object.keys(liegen).length / 60).toFixed(1)}; Fahrgeschäfte in Ordnung am Ende ${frei} von ${S14}`);
});

test('Gleichlauf: dt = 1 und dt = 30 rechnen denselben Tag', t => {
  // zwei Tage mit Störungen zu festen Zeiten; gleiche Befehle, verschiedene Schrittweiten
  const plan = [[420, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-a' }], [690, { art: 'stoerung', was: 'netz', dauer: 95 }], [900, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante: '336/240-379/249' }],
    [1500, { art: 'stoerung', was: 'anlage', anlage: 'server' }], [2000, { art: 'wetter', aussen: -4, sonne: 0.8 }], [2400, { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: '412/472-358/461' }]];
  const lauf = (dt, modus) => {
    const ctx = ctxNeu({ modus }), z = N.neu(PARK, 7);
    let abs = 0;
    for (const [bei, b] of [...plan, [2880, null]]) { laufe(N, z, ctx, { tag: ((abs / 1440) | 0) + 1, minute: abs % 1440, minuten: bei - abs, dt }); abs = bei; if (b) N.befehl(z, b, ctx); }
    const l = N.lage(z, ctx);
    z.rev = 0;
    return { z, l, ereignisse: ctx.ereignisse };
  };
  for (const modus of ['casual', 'simulation']) {
    const a = lauf(1, modus);
    for (const dt of [30, 7, 60]) {
      const b = lauf(dt, modus);
      const ab = Object.keys(a.z.heute).map(k => Math.abs(a.z.heute[k] - b.z.heute[k])).reduce((x, y) => Math.max(x, y), 0);
      t.diagnostic(`${modus}, dt = 1 gegen dt = ${dt}: größte Abweichung der Tageswerte ${ab}, Ereignisse ${a.ereignisse.length} und ${b.ereignisse.length}, Bezug ${a.z.heute.bezug.toFixed(3)} und ${b.z.heute.bezug.toFixed(3)} kWh, Diesel ${a.z.gestern.diesel.toFixed(3)} und ${b.z.gestern.diesel.toFixed(3)} l`);
      assert.deepEqual(b.z, a.z, `${modus} dt ${dt}: Zustand`);
      assert.deepEqual(b.l, a.l, `${modus} dt ${dt}: Lage`);
      assert.deepEqual(b.ereignisse, a.ereignisse, `${modus} dt ${dt}: Ereignisse`);
    }
  }
  // Was dt doch spürt: Den Status der Bahnen liest das Modul je tick. Ändert er sich zwischen zwei Ticks, merkt dt = 30 es später.
  const mit = dt => {
    const uhr = { abs: 0 };
    const ctx = ctxNeu({ modus: 'casual', lagen: { bahnen: () => Object.fromEntries(S.fahrten.map(f => [f.name, { status: uhr.abs >= 547 && uhr.abs < 1193 ? 'offen' : 'geschlossen' }])) } }), z = N.neu(PARK, 7);
    laufe(N, z, ctx, { minuten: 1440, dt, vor: t => { uhr.abs = t.minute; } });
    return z.heute;
  };
  const m1 = mit(1), m30 = mit(30), rel = Math.abs(m30.bezug - m1.bezug) / m1.bezug * 100;
  t.diagnostic(`Bahnen öffnen um 9:07 und schließen um 19:53 Uhr (zwischen den Ticks von dt = 30): Bezug ${m1.bezug.toFixed(0)} kWh bei dt = 1, ${m30.bezug.toFixed(0)} kWh bei dt = 30, Abweichung ${rel.toFixed(2)} %`);
  // Schranke: zwei Wechsel am Tag, jeder höchstens 29 Minuten zu spät gesehen, mal die Leistung aller Antriebe
  const schranke = 2 * 29 / 60 * S.fahrten.reduce((x, f) => x + f.kw, 0) * (1 - W.antriebRuhe);
  assert.ok(Math.abs(m30.bezug - m1.bezug) <= schranke, `Abweichung ${Math.abs(m30.bezug - m1.bezug)} kWh, Schranke ${schranke} kWh`);
});

test('Gleicher Stand, gleiche Eingaben, gleiches Ergebnis; der gespeicherte Zustand läuft weiter', () => {
  const a = start('casual', 700);
  ok(a, { art: 'stoerung', was: 'netz', dauer: 200 });
  weiter(a, 30);
  const b = { ctx: ctxNeu({ modus: 'casual' }), z: JSON.parse(JSON.stringify(a.z)), abs: a.abs }, n = a.ctx.ereignisse.length;
  weiter(a, 2000); weiter(b, 2000);
  assert.deepEqual(b.z, a.z);
  assert.deepEqual(b.ctx.ereignisse, a.ctx.ereignisse.slice(n));
});

test('Rechenzeit: ein Tag in unter 50 ms', t => {
  const mess = dt => {
    const zeiten = [];
    for (let i = 0; i < 15; i++) {
      const ctx = ctxNeu({ modus: 'casual' }), z = N.neu(PARK, 1);
      const t0 = performance.now();
      laufe(N, z, ctx, { minuten: 1440, dt });
      zeiten.push(performance.now() - t0);
    }
    zeiten.sort((x, y) => x - y);
    return zeiten;
  };
  for (const dt of [1, 30]) {
    const z = mess(dt);
    t.diagnostic(`dt = ${dt}: ein Tag in ${z[0].toFixed(2)} ms (bester von 15 Läufen), Mitte ${z[7].toFixed(2)} ms, langsamster ${z[14].toFixed(2)} ms`);
    assert.ok(z[7] < 50, `dt ${dt}: Mitte ${z[7]} ms`);
  }
  // Kaltstart: Tag 1 bis 5 in einem frischen Prozess, solange die Laufzeit den Code noch nicht übersetzt hat. Nur gemessen: Der Wert hängt an der Fremdlast.
  const url = p => new URL(p, import.meta.url).href;
  const kalt = execFileSync(process.execPath, ['--input-type=module', '-e', `import * as N from '${url('../../js/park/sim/netze/index.js')}'; import { PARK } from '${url('../../js/park/daten.gen.js')}';
    const ctx = { modus: 'casual', rng: () => 0.5, lies: () => null, melde() {}, PARK }, z = N.neu(PARK, 1), aus = [];
    for (let tag = 1; tag <= 5; tag++) { const t0 = performance.now(); for (let minute = 0; minute < 1440; minute++) N.tick(z, { tag, minute, dt: 1 }, ctx); aus.push((performance.now() - t0).toFixed(1)); }
    console.log(aus.join(', '));`], { encoding: 'utf8' }).trim();
  t.diagnostic(`Frischer Prozess, dt = 1, Tag 1 bis 5: ${kalt} ms`);
  // ein Tag mit Störungen und Lage je Minute
  const mit = [];
  for (let i = 0; i < 5; i++) {
    const o = start('casual', 600);
    ok(o, { art: 'stoerung', was: 'netz', dauer: 300 }); ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); ok(o, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-b' });
    const t0 = performance.now();
    weiter(o, 1440, () => N.lage(o.z, o.ctx).strom.ok);
    mit.push(performance.now() - t0);
  }
  mit.sort((x, y) => x - y);
  t.diagnostic(`Tag mit Stromausfall, Rohrbruch, Kälteausfall und lage() in jeder Minute: ${mit[0].toFixed(2)} ms (bester von 5 Läufen), langsamster ${mit[4].toFixed(2)} ms; nur gemessen, die Grenze gilt für tick`);
});
