// Park-Simulation, Modul betrieb: Personal nach Schichtplan, Tagesablauf, Warenweg, Reinigung, Wäsche, Abfall, Verkehr unten.
// Abnahmepunkte 15 (Warenfluss) und 16 (Personal nach Schichtplan, 24-Stunden-Lauf). Jeder Test misst und nennt den Messwert (t.diagnostic).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as B from '../../js/park/sim/betrieb/index.js';
import { STATIONEN, H, NACHT, BEREICHE, BETRIEBE, ARTIKEL, ARTIKEL_NR, KLEIDUNG, TOILETTEN, tabellenFehler, innerhalb } from '../../js/park/sim/betrieb/stationen.js';
import { KANTEN, ZUGAENGE, route, TEMPO } from '../../js/park/sim/betrieb/gaenge.js';
import { VORFAHRT, PROGRAMM } from '../../js/park/sim/betrieb/dienste.js';
import { RAEUME } from '../../js/park/sim/betrieb/wege.gen.js';
import { PARK } from '../../js/park/daten.gen.js';
import { ctxZumTesten, laufe, rngVon } from './sim-betrieb-hilfe.mjs';

const GESUND = () => 0.999;   // niemand meldet sich krank
const neu = (opt = {}) => { const ctx = ctxZumTesten(opt), z = B.neu(ctx.PARK, opt.seed || 1); return { ctx, z }; };
// Läuft bis zur Parkminute `minute` an Tag `tag` (ausschließlich) und gibt die Lage zurück.
function bis(z, ctx, tag, minute, dt = 1) {
  const ziel = (tag - 1) * 1440 + minute;
  for (let u = Math.max(0, z.uhr); u < ziel; u += dt) B.tick(z, { tag: Math.floor(u / 1440) + 1, minute: u % 1440, dt: Math.min(dt, ziel - u) }, ctx);
  return B.lage(z, ctx);
}
const art = (ctx, a) => ctx.ereignisse.filter(e => e.art === 'betrieb-' + a);
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

test('Vertrag: Schnittstelle, kein Zufall und keine Uhr von innen, Zustand ist JSON', t => {
  assert.equal(B.MODUL, 'betrieb');
  for (const f of ['neu', 'tick', 'befehl', 'lage', 'pruefe', 'personal']) assert.equal(typeof B[f], 'function', f);
  const dir = new URL('../../js/park/sim/betrieb/', import.meta.url);
  for (const datei of readdirSync(dir)) assert.doesNotMatch(readFileSync(new URL(datei, dir), 'utf8'), /Math\.random|Date\.now|new Date|\bwindow\b|\bdocument\b/, datei);
  const { ctx, z } = neu({ rng: rngVon(5) });
  bis(z, ctx, 1, 800);
  const kopie = JSON.parse(JSON.stringify(z));
  ctx.rng = rngVon(77); bis(z, ctx, 2, 600, 30);                         // beide Läufe ziehen am zweiten Tag dieselben Zufallszahlen
  ctx.rng = rngVon(77); bis(kopie, ctx, 2, 600, 30);
  assert.deepEqual(kopie, z, 'gespeicherter und geladener Zustand rechnet gleich weiter');
  t.diagnostic(`Zustand: ${JSON.stringify(z).length} Bytes, ${STATIONEN.length} Stationen, ${ARTIKEL.length} Artikel, ${BETRIEBE.length} Betriebe`);
});

test('Personal: 395 zur Mittagsspitze und 60 nachts gegen die Tabelle aus Detailbuch H', t => {
  assert.deepEqual(tabellenFehler(), []);
  assert.equal(STATIONEN.reduce((n, s) => n + s.plaetze, 0), 395);
  assert.equal(H['Zusammen'].zahl, 395);
  for (const b of BEREICHE) assert.equal(STATIONEN.filter(s => s.bereich === b).reduce((n, s) => n + s.plaetze, 0), H[b].zahl, b);
  assert.equal(STATIONEN.reduce((n, s) => n + s.soll[3], 0), 60);
  // Lauf ohne Krankmeldungen: Soll und Ist zu jeder Viertelstunde der Mittagsspitze und der Nacht
  const { ctx, z } = neu({ rng: GESUND });
  const mittag = [], nacht = [];
  for (let m = 15; m < 1440; m += 15) {
    const l = bis(z, ctx, 1, m);
    if (m >= 720 && m <= 840) { mittag.push(l.personal.besetztePlaetze); assert.equal(l.personal.soll, 395, `Soll um ${hm(m)}`); assert.equal(l.personal.besetztePlaetze, 395, `besetzt um ${hm(m)}`); for (const b of BEREICHE) assert.equal(l.bereiche[b].soll, H[b].zahl, `${b} um ${hm(m)}`); }
    if (m <= 375 || m >= 1350) { nacht.push(l.personal.ist + l.personal.pause); assert.equal(l.personal.soll, 60, `Soll um ${hm(m)}`); assert.equal(l.personal.ist + l.personal.pause, 60, `im Dienst um ${hm(m)}`); for (const b of BEREICHE) assert.equal(l.bereiche[b].soll, NACHT[b] || 0, `${b} nachts um ${hm(m)}`); }
  }
  const l = bis(z, ctx, 2, 750), imPark = B.personal(z, 750, ctx);
  assert.equal(imPark.length, 395);
  assert.equal(imPark.filter(p => p.status === 'dienst').length, 395);
  t.diagnostic(`Mittagsspitze 12:00 bis 14:00: Soll 395, besetzte Plätze ${Math.min(...mittag)} bis ${Math.max(...mittag)}; nachts Soll 60, im Dienst ${Math.min(...nacht)} bis ${Math.max(...nacht)}; Köpfe im Plan ${l.personal.koepfe}`);
  // mit Krankmeldungen (Zufall aus dem Seed): gemessen, nicht gefordert
  const k = neu({ modus: 'casual', seed: 11 }), lk = bis(k.z, k.ctx, 1, 750);
  t.diagnostic(`mit Krankmeldungen (Seed 11, Casual): ${lk.personal.besetztePlaetze} von 395 Plätzen besetzt, ${lk.personal.krank} krank, ${lk.personal.unterbesetzt.length} Stationen unterbesetzt`);
  assert.ok(lk.personal.besetztePlaetze <= 395 && lk.personal.besetztePlaetze > 350);
});

test('Abnahmepunkt 16: Personal arbeitet nach Schichtplan, 24-Stunden-Lauf ohne Verstoß', t => {
  let pruefungen = 0, verstoesse = [], meisteImPark = 0;
  for (const [modus, seed] of [['casual', 3], ['simulation', 4], ['casual', 12]]) {
    const { ctx, z } = neu({ modus, seed });
    laufe(B, z, ctx, { tage: 1, dt: 1, jeTick: () => { pruefungen++; const f = B.pruefe(z, ctx); if (f.length) verstoesse.push(...f); } });
    for (let m = 0; m < 1440; m += 30) {                                // jede Person steht in ihrer Schicht, an genau einer Station, mit Kleidung und Ort
      const leute = B.personal(z, m, ctx); meisteImPark = Math.max(meisteImPark, leute.length);
      assert.equal(new Set(leute.map(p => p.id)).size, leute.length);
      for (const p of leute) { assert.ok(p.station && p.schicht && p.welt && p.kleidung && p.status, p.id); assert.ok(p.ebene === 'oben' || p.ebene === 'gang'); assert.ok(Number.isFinite(p.ort[0]) && Number.isFinite(p.ort[1])); }
    }
    assert.ok(art(ctx, 'krank').length === 1 && art(ctx, 'programm').length === PROGRAMM.length, 'Tagesablauf vollständig gemeldet');
    const nachts = B.personal(z, 1439, ctx).map(p => p.id).sort();                // die Nachtschicht bleibt über Mitternacht dieselbe, auch mit neuen Krankmeldungen
    B.tick(z, { tag: 2, minute: 0, dt: 2 }, ctx);
    assert.deepEqual(B.personal(z, 1, ctx).map(p => p.id).sort(), nachts);
  }
  assert.deepEqual(verstoesse, []);
  t.diagnostic(`3 Läufe über 24 Stunden (Casual und Simulation, mit Krankmeldungen), ${pruefungen} Selbsttests, ${verstoesse.length} Verstöße; höchstens ${meisteImPark} Personen gleichzeitig im Park (Schichtüberlappung 13 bis 15 Uhr)`);
});

test('Personal: Schichten, Kleidung nach Detailbuch G3, Weg durch Umkleide, Kostümausgabe, Gang und Zugang', t => {
  const { ctx, z } = neu({ rng: GESUND });
  bis(z, ctx, 1, 392);
  let leute = B.personal(z, 392, ctx).filter(p => p.schicht === 'frueh');
  assert.equal(leute.length, 257); assert.ok(leute.every(p => p.status === 'umkleide' && p.ebene === 'gang'), '6:32 Frühschicht in der Umkleide');
  assert.ok(B.personal(z, 396, ctx).filter(p => p.schicht === 'frueh').every(p => p.status === 'ausgabe'), '6:36 Kostümausgabe');
  const fahrt = B.personal(z, 398, ctx).filter(p => p.schicht === 'frueh' && p.status === 'anfahrt' && p.ebene === 'gang').length;
  assert.equal(fahrt, 257 - 4, '6:38 fährt die Frühschicht durch die Gänge, nur die vier Springer bleiben im Pausenraum');
  assert.ok(B.personal(z, 420, ctx).filter(p => p.schicht === 'frueh').every(p => p.status === 'dienst'), '7:00 an der Station');
  leute = B.personal(z, 750, ctx);
  const kleid = id => leute.find(p => p.station === id).kleidung;
  assert.equal(kleid('kesselhaus'), 'Weste, Schiebermütze, Lederschürze');
  assert.equal(kleid('hafenkneipe'), 'Streifenhemd, Wollmütze, Tuch');
  assert.equal(kleid('inka'), 'Leinen, Forscherhut');
  assert.equal(kleid('eisbar'), 'Strickpullover, Expeditionsjacke');
  assert.equal(kleid('praev-hafen'), 'Zivil'); assert.equal(kleid('sich-hafen'), KLEIDUNG.dienst); assert.equal(kleid('sani-1'), KLEIDUNG.medizin);
  assert.equal(kleid('bereit-1'), 'Zivil', 'Bereitschaft tagsüber in Zivil');
  assert.equal(B.personal(z, 1410, ctx).find(p => p.station === 'bereit-1').kleidung, KLEIDUNG.dienst);
  for (const s of STATIONEN) { const w = B.weg(z, s.id); assert.ok(w.minuten >= 8 && w.minuten <= 20, `${s.id}: ${w.minuten} Minuten`); assert.ok(s.raum || w.zugang, s.id + ' hat einen Zugang'); }
  const zeiten = STATIONEN.map(s => B.weg(z, s.id).minuten);
  assert.equal(B.personal(z, 525, ctx).find(p => p.status === 'rundgang').id, 'bereichsleitung:frueh:0', '8:45 geht der Betriebsleiter den Park ab');
  t.diagnostic(`Rüstzeit je Station (Umkleide 5, Kostümausgabe 3, Fahrt und Fußweg): ${Math.min(...zeiten)} bis ${Math.max(...zeiten)} Minuten`);
});

test('Personal: Wege liegen auf begehbaren Feldern der Karte (unten Gang, oben Pflaster oder das Haus der Station)', t => {
  const K = JSON.parse(readFileSync(new URL('../../tools/park/data/imaginelane-karte.json', import.meta.url), 'utf8')), A = K.aussen.raster, G = K.innen.servicegaenge.raster, F = PARK.karte.feld;
  const frei = (r, zeichen, p) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => zeichen.includes(r[Math.floor(p[1] / F) + dy]?.[Math.floor(p[0] / F) + dx] ?? '#'));
  const haus = id => { const s = STATIONEN.find(q => q.id === id); return s.ort ? PARK.orte[s.ort].umriss : null; };
  const imHaus = (p, u) => !!u && [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([dx, dy]) => innerhalb([p[0] + dx, p[1] + dy], u));
  const { ctx, z } = neu({ modus: 'casual', seed: 3 });
  const n = { gang: 0, gangOk: 0, oben: 0, obenFrei: 0, obenHaus: 0 }, daneben = [];
  laufe(B, z, ctx, { tage: 1, dt: 1, jeTick: () => {
    for (const p of B.personal(z, null, ctx)) {
      if (p.ebene === 'gang') { n.gang++; if (frei(G, '.dL', p.ort)) n.gangOk++; else if (p.status !== 'unterwegs') daneben.push(p); continue; }
      n.oben++;
      if (frei(A, '.,=_DP', p.ort)) n.obenFrei++;
      else if (imHaus(p.ort, haus(p.station)) || imHaus(p.ort, haus(p.stamm)) || (p.status === 'pause' && imHaus(p.ort, PARK.orte.kantine.umriss))) n.obenHaus++;
      else if (p.status !== 'unterwegs') daneben.push(p);
    }
  } });
  assert.deepEqual(daneben.slice(0, 5), []);
  assert.equal(n.gang, n.gangOk);
  t.diagnostic(`${n.gang + n.oben} Standorte über 24 Stunden: unten ${n.gangOk} von ${n.gang} auf Gangfeldern; oben ${n.obenFrei} auf begehbaren Feldern, ${n.obenHaus} im Haus der Station oder in der Kantine, ${n.oben - n.obenFrei - n.obenHaus} umgelenkte Kräfte auf der Luftlinie`);
});

test('Tagesablauf: Programm mit Uhrzeiten aus Auftrag Kapitel 13, Bahnprüfung, Öffnungszeiten aus Detailbuch D', t => {
  const { ctx, z } = neu({ modus: 'casual', rng: GESUND });
  laufe(B, z, ctx, { tage: 1, dt: 5 });
  const punkte = Object.fromEntries(art(ctx, 'programm').map(e => [e.punkt, e.minute]));
  assert.deepEqual(punkte, { wartung: 30, uebung: 120, drohnen: 210, anlieferung: 300, fruehschicht: 390, fruehstueck: 420, rundgang: 510, tor: 540, mittag: 720, laternen: 1080, abendshow: 1170, parkschluss: 1200, nachschub: 1215, kuechenschluss: 1320, nachtreinigung: 1350, hotelgaeste: 1380, muell: 1410 });
  const z2 = neu({ modus: 'casual', rng: GESUND });
  let l = bis(z2.z, z2.ctx, 1, 425);
  assert.equal(BETRIEBE.length, 17);
  assert.deepEqual(Object.keys(l.betriebe).filter(k => l.betriebe[k].offen).sort(), ['arktiscafe', 'expeditionscafe', 'schornstein'], '7:05 Frühstück in drei Cafés');
  assert.ok(Object.values(l.bahnen).every(b => b.geprueft === '07:00' && !b.frei), '7:00 zwei Personen prüfen jede Bahn');
  assert.equal(Object.keys(l.bahnen).length, 14);
  l = bis(z2.z, z2.ctx, 1, 485);
  assert.ok(Object.values(l.bahnen).every(b => b.frei), '8:00 alle 14 Bahnen freigegeben');
  l = bis(z2.z, z2.ctx, 1, 545); assert.equal(l.offen, true); assert.equal(l.rundgang.ok, true);
  l = bis(z2.z, z2.ctx, 1, 730); assert.equal(l.betriebe.kohlenlore.offen, true, 'mobile Stände 12 bis 14 Uhr'); assert.equal(l.betriebe.schornstein.offen, false, 'Schornstein-Lounge 7 bis 11 Uhr');
  l = bis(z2.z, z2.ctx, 1, 845); assert.equal(l.betriebe.kohlenlore.offen, false);
  l = bis(z2.z, z2.ctx, 1, 1100); assert.equal(l.laternen, true); assert.equal(l.betriebe.tempelsaal.offen, true); assert.equal(l.betriebe.kajuete.offen, true);
  l = bis(z2.z, z2.ctx, 1, 1260); assert.equal(l.offen, false); assert.deepEqual([l.betriebe.kesselhaus.offen, l.betriebe.dampfkessel.offen, l.betriebe.markthalle.offen, l.betriebe.tempelsaal.offen], [true, true, false, false], '21:00 Reich der Maschinen noch offen');
  l = bis(z2.z, z2.ctx, 1, 1325); assert.ok(Object.values(l.betriebe).every(b => !b.offen), '22:00 Restaurants schließen');
  t.diagnostic(`${PROGRAMM.length} Programmpunkte, 14 Bahnen geprüft um 07:00 und frei um 08:00; Öffnungszeiten: ${BETRIEBE.map(b => `${b.name} ${b.zeiten.map(q => hm(q[0]) + '–' + hm(q[1])).join(' und ')}`).join('; ')}`);
});

test('Abnahmepunkt 15: Warenfluss über drei Tage von der Anlieferung bis zur Küche, mit Beständen', t => {
  const { ctx, z } = neu({ modus: 'casual', seed: 2 }), a = ARTIKEL_NR['kesselhaus:burger'], A = ARTIKEL[a], w = z.w;
  const spur = [], merke = name => spur.push({ name, zl: w.zl[a], tl: w.tl[a], ku: w.ku[a] });
  merke('Anfang');
  assert.ok(Math.abs(w.zl[a] / A.ziel - 2) < 1e-9 && Math.abs(w.tl[a] - A.ziel) < 1e-9, 'Zentrallager 2 Tage Frischware, Teillager ein voller Betriebstag');
  bis(z, ctx, 1, 406); merke('Tag 1, 6:45 Küche holt');
  assert.ok(Math.abs(w.ku[a] - A.ziel) < 1e-9 && w.tl[a] < 1e-9, 'Schritt 6: Küche hat den Tagesbedarf, Teillager ist leer');
  bis(z, ctx, 1, 1210); merke('Tag 1, Parkschluss');
  assert.ok(w.ku[a] < A.ziel * 0.25, 'Verbrauch aus den verkauften Essen');
  bis(z, ctx, 1, 1330); merke('Tag 1, nach dem Nachschub');
  assert.ok(Math.abs(w.tl[a] - A.ziel) < 1e-9 && Math.abs(w.zl[a] - A.ziel) < 1e-9, 'Schritt 5: Transporter füllt das Teillager aus dem Zentrallager');
  const best = z.w.bestellungen.find(b => b.a === a);
  assert.ok(best && best.tag === 2 && /^F-IL \d{4}$/.test(best.kennzeichen) && /^LS-1-\d+$/.test(best.schein), 'Schritt 1: Voranmeldung mit Kennzeichen und Lieferschein');
  bis(z, ctx, 2, 300); merke('Tag 2, vor der Anlieferung');
  bis(z, ctx, 2, 340); merke('Tag 2, eingelagert');
  assert.ok(w.zl[a] > spur.at(-2).zl + A.ziel * 0.6, 'Schritt 4: Die Lieferung liegt im Zentrallager');
  bis(z, ctx, 3, 406); merke('Tag 3, 6:45 Küche holt');
  assert.ok(Math.abs(w.ku[a] - A.ziel) < 1e-9, 'die Ware von Tag 2 ist an Tag 3 in der Küche');
  bis(z, ctx, 4, 0, 30);
  const schritte = tag => ctx.ereignisse.filter(e => e.tag === tag && e.schritt).map(e => e.schritt);
  assert.deepEqual(schritte(1), [6, 5, 5, 7, 7, 5, 5, 7, 7], 'Tag 1: noch keine Lieferung, die Lager sind voll');
  for (const tag of [2, 3]) {                                           // ein oder zwei Transporter, je nach Krankmeldungen im Lager: Die Folge der Schritte 5 und 7 hängt daran
    assert.deepEqual(schritte(tag).slice(0, 5), [1, 2, 3, 4, 6], `Tag ${tag}: Schritte 1 bis 4 und 6`);
    assert.deepEqual(schritte(tag).slice(5).sort(), [5, 5, 5, 5, 7, 7, 7, 7], `Tag ${tag}: vier Teillager, vier Rückfahrten`);
    for (const w of ['maschinen', 'hafen', 'dschungel', 'polar']) assert.deepEqual(ctx.ereignisse.filter(e => e.tag === tag && e.ort === w && e.schritt).map(e => e.schritt), [5, 7], `Tag ${tag}: ${w}`);
  }
  assert.deepEqual(B.pruefe(z, ctx), []);
  const b = w.bilanz, bestand = [w.zl, w.tl, w.ku].flat().reduce((x, y) => x + y, 0), soll = b.anfang + b.geliefert - b.verkauft - b.verworfen - b.verbraucht;
  assert.ok(Math.abs(bestand - soll) < 1e-6 * b.anfang, 'nichts verschwindet');
  assert.equal(art(ctx, 'ausverkauft').length, 0);
  const l = B.lage(z, ctx);
  t.diagnostic(`Burger im Kesselhaus (Tagesbedarf ${Math.round(A.ziel)}): ${spur.map(s => `${s.name}: Zentral ${Math.round(s.zl)}, Teil ${Math.round(s.tl)}, Küche ${Math.round(s.ku)}`).join(' | ')}`);
  t.diagnostic(`nach 3 Tagen: angeliefert ${Math.round(b.geliefert)}, verkauft ${Math.round(b.verkauft)}, verworfen ${Math.round(b.verworfen)}, Kantine und Reinigung ${Math.round(b.verbraucht)}, Bestand ${Math.round(bestand)} (Bilanzfehler ${(bestand - soll).toExponential(1)}); Zentrallager in Tagen: ${Object.values(l.lager.zentral).map(q => `${q.name} ${q.tage}`).join(', ')}; Teillager: ${Object.entries(l.lager.teil).map(([k, q]) => `${k} ${q.tage}`).join(', ')}; ausverkauft 0`);
});

test('Simulation: ohne Bestellung bleibt die Ware aus, mit Bestellung oder Dauerbestellung nicht', t => {
  const lauf = (modus, tu) => {
    const { ctx, z } = neu({ modus, rng: GESUND }), tage = [];
    for (let tag = 1; tag <= 6; tag++) {
      laufe(B, z, ctx, { tage: 1, abTag: tag, dt: 30, jeTick: q => tu && tu(z, ctx, q) });
      const l = B.lage(z, ctx);
      tage.push({ tag, frisch: l.lager.zentral.kuehl.tage, vorschlaege: l.vorschlaege.length, bestellungen: l.bestellungen.length, entgangen: Math.round(z.w.entgangen.reduce((x, y) => x + y, 0)), umsatz: Math.round(z.w.umsatz), ausverkauft: z.w.aus.reduce((x, y) => x + y, 0) });
    }
    return { ctx, z, tage };
  };
  const ohne = lauf('simulation');
  // ein Tag ohne Bestellung: nichts regelt sich von selbst
  assert.equal(ohne.tage[0].bestellungen, 0);
  assert.ok(ohne.tage[0].vorschlaege >= 40, 'Bestellvorschläge liegen vor');
  assert.equal(ohne.tage[0].frisch, 1, 'Frischware im Zentrallager von 2 Tagen auf 1 Tag');
  assert.ok(art(ohne.ctx, 'meldebestand').length >= 1 && art(ohne.ctx, 'meldebestand')[0].tag === 1);
  const ersterAusfall = art(ohne.ctx, 'ausverkauft')[0];
  assert.ok(ersterAusfall, 'ohne Bestellung geht Ware aus');
  assert.ok(ohne.tage[5].ausverkauft >= 40 && ohne.tage[5].entgangen > 5000 && ohne.tage[5].umsatz < 240000 * 0.75);
  const hand = lauf('simulation', (z, ctx, q) => { if (q.minute === 1290) assert.equal(B.befehl(z, { art: 'bestellen', artikel: 'alle' }, ctx).ok, true); });
  const dauer = lauf('simulation', (z, ctx, q) => { if (q.tag === 1 && q.minute === 0) assert.equal(B.befehl(z, { art: 'dauerbestellung', artikel: 'alle' }, ctx).ok, true); });
  const casual = lauf('casual');
  for (const l of [hand, dauer, casual]) { assert.equal(art(l.ctx, 'ausverkauft').length, 0); assert.equal(l.tage[5].umsatz, 240000); assert.deepEqual(B.pruefe(l.z, l.ctx), []); }
  // ein einziger ausgelassener Tag: Der Puffer von zwei Tagen fängt ihn auf, ist danach aber leer
  const luecke = lauf('simulation', (z, ctx, q) => { if (q.minute === 1290 && q.tag !== 3) B.befehl(z, { art: 'bestellen', artikel: 'alle' }, ctx); });
  t.diagnostic(`ohne Bestellung, je Tag (Frischware im Zentrallager in Tagen / offene Vorschläge / ausverkaufte Artikel / entgangene Portionen / Umsatz): ${ohne.tage.map(d => `Tag ${d.tag}: ${d.frisch} / ${d.vorschlaege} / ${d.ausverkauft} / ${d.entgangen} / ${d.umsatz}`).join('; ')}`);
  t.diagnostic(`erste Meldung „ausverkauft“: Tag ${ersterAusfall.tag}, ${hm(ersterAusfall.minute)} Uhr (${ersterAusfall.text}); Meldungen „Meldebestand“: ${art(ohne.ctx, 'meldebestand').length}`);
  t.diagnostic(`mit täglichem Befehl „bestellen alle“, mit Dauerbestellung und im Modus Casual: 0 ausverkauft, Umsatz 240.000 an Tag 6; Bestellung nur an Tag 3 ausgelassen: Frischware fällt auf ${Math.min(...luecke.tage.map(d => d.frisch))} Tage, ausverkauft ${art(luecke.ctx, 'ausverkauft').length}`);
});

test('Gleichlauf: dt = 1, 7, 30 und 60 ergeben denselben Zustand und dieselben Meldungen', t => {
  for (const modus of ['casual', 'simulation']) {
    const lauf = dt => { const { ctx, z } = neu({ modus, seed: 9 }); laufe(B, z, ctx, { tage: 2, dt }); return { z: JSON.stringify(z), e: JSON.stringify(ctx.ereignisse), n: ctx.ereignisse.length }; };
    const eins = lauf(1), dreissig = lauf(30), sechzig = lauf(60);
    assert.equal(dreissig.z, eins.z, modus + ': Zustand dt 30'); assert.equal(dreissig.e, eins.e, modus + ': Meldungen dt 30');
    assert.equal(sechzig.z, eins.z, modus + ': Zustand dt 60');
    const { ctx, z } = neu({ modus, seed: 9 });                         // krumme Schrittweite, die nicht in den Tag passt
    for (let u = 0; u < 2880; u += 7) B.tick(z, { tag: Math.floor(u / 1440) + 1, minute: u % 1440, dt: Math.min(7, 2880 - u) }, ctx);
    assert.equal(JSON.stringify(z), eins.z, modus + ': Zustand dt 7');
    t.diagnostic(`${modus}: 2 Tage, ${eins.n} Meldungen, Zustand ${eins.z.length} Bytes, Abweichung zwischen dt 1, 7, 30 und 60: 0 Bytes`);
  }
});

test('Leistung: ein Tag in unter 50 ms', t => {
  const lauf = dt => { const { ctx, z } = neu({ modus: 'casual', seed: 7 }), ab = performance.now(); laufe(B, z, ctx, { tage: 1, dt }); return performance.now() - ab; };
  for (let i = 0; i < 3; i++) lauf(1);
  // Gefordert ist die Rechenzeit des Moduls (Prozessorzeit des Prozesses): Die Wanduhr misst auf dem geteilten Rechner die Fremdlast mit und wird nur genannt
  const cpu0 = process.cpuUsage(); for (let i = 0; i < 20; i++) lauf(1);
  const cpu = process.cpuUsage(cpu0), jeTag = (cpu.user + cpu.system) / 20000;
  const eins = Array.from({ length: 9 }, () => lauf(1)).sort((a, b) => a - b), dreissig = Array.from({ length: 9 }, () => lauf(30)).sort((a, b) => a - b);
  t.diagnostic(`ein Tag mit dt = 1: ${jeTag.toFixed(1)} ms Prozessorzeit (Mittel aus 20 Tagen); Wanduhr: Median ${eins[4].toFixed(1)} ms (schnellster ${eins[0].toFixed(1)}, langsamster ${eins[8].toFixed(1)}); mit dt = 30: Median ${dreissig[4].toFixed(1)} ms`);
  assert.ok(jeTag < 50, `${jeTag.toFixed(1)} ms Prozessorzeit je Tag`);
});

test('Befehle des Parkleiters: Schichtplan, versetzen, Springer, Reinigung umlenken', t => {
  const { ctx, z } = neu({ modus: 'simulation', rng: GESUND });
  for (const k of Object.keys(B.BEFEHLE)) assert.doesNotMatch(B.befehl(z, { art: k }, ctx).text, /kennt das Modul betrieb nicht/, k);
  assert.equal(B.befehl(z, { art: 'unsinn' }, ctx).ok, false);
  assert.equal(B.befehl(z, { art: 'schicht', station: 'dive', schicht: 'frueh', zahl: 3 }, ctx).ok, true);
  let l = bis(z, ctx, 1, 480);
  assert.deepEqual([l.stationen.dive.soll, l.stationen.dive.ist, l.stationen.dive.fehlt], [4, 3, 1]);
  assert.ok(l.personal.unterbesetzt.includes('dive'));
  const meldung = art(ctx, 'unterbesetzt').find(e => e.ort === 'dive');
  assert.ok(meldung && meldung.minute <= 410, 'unterbesetzte Station wird gemeldet');
  assert.equal(art(ctx, 'springer').length, 0, 'in der Simulation schickt niemand von selbst Springer');
  const r = B.befehl(z, { art: 'springer', nach: 'dive' }, ctx); assert.equal(r.ok, true, r.text);
  l = bis(z, ctx, 1, 490);
  assert.deepEqual([l.stationen.dive.ist, l.stationen['springer-fahrt'].ist], [4, 3]);
  assert.equal(B.personal(z, 490, ctx).filter(p => p.station === 'dive' && p.stamm === 'springer-fahrt').length, 1);
  assert.ok(art(ctx, 'besetzt').some(e => e.ort === 'dive'));
  l = bis(z, ctx, 1, 915); assert.equal(l.personal.leihen.length, 0, 'der Springer geht mit dem Ende seiner Schicht');
  assert.equal(B.befehl(z, { art: 'versetzen', von: 'verwaltung', nach: 'dive', schicht: 'haupt', zahl: 2 }, ctx).ok, true);
  l = B.lage(z, ctx); assert.deepEqual([l.stationen.verwaltung.plan[1], l.stationen.dive.plan[1], l.personal.koepfe], [16, 2, 731]);
  assert.equal(B.befehl(z, { art: 'versetzen', von: 'stand-1', nach: 'dive', schicht: 'frueh' }, ctx).ok, false);
  assert.equal(B.befehl(z, { art: 'reinigung', von: 'polar', nach: 'maschinen', zahl: 1 }, ctx).ok, true);
  l = bis(z, ctx, 1, 925);
  assert.equal(l.stationen['rein-polar'].ist + l.stationen['rein-polar'].pause, 3); assert.equal(l.stationen['rein-maschinen'].ist + l.stationen['rein-maschinen'].pause, 5);
  // Casual: Der Betriebsleiter schickt die Springer selbst
  const c = neu({ modus: 'casual', rng: GESUND });
  B.befehl(c.z, { art: 'schicht', station: 'dive', schicht: 'frueh', zahl: 3 }, c.ctx);
  l = bis(c.z, c.ctx, 1, 480);
  assert.equal(l.stationen.dive.ist, 4); assert.equal(art(c.ctx, 'springer').length, 1);
  t.diagnostic(`${Object.keys(B.BEFEHLE).length} Befehle: ${Object.keys(B.BEFEHLE).join(', ')}`);
});

test('Befehle des Parkleiters: bestellen, Lieferfenster, Betrieb öffnen und schließen, Aktion für Wartende', t => {
  const { ctx, z } = neu({ modus: 'simulation', rng: GESUND });
  assert.equal(B.befehl(z, { art: 'lieferfenster', von: '10:00', bis: '11:00' }, ctx).ok, false, 'nur frühmorgens vor der Öffnung');
  assert.equal(B.befehl(z, { art: 'lieferfenster', von: '04:00', bis: '05:00' }, ctx).ok, true);
  assert.equal(B.befehl(z, { art: 'schliessen', betrieb: 'kesselhaus' }, ctx).ok, true);
  let l = bis(z, ctx, 1, 800);
  assert.equal(l.betriebe.kesselhaus.offen, false); assert.equal(l.betriebe.kesselhaus.verkauft, 0); assert.ok(l.betriebe.dampfkessel.verkauft > 0);
  assert.equal(B.befehl(z, { art: 'oeffnen', betrieb: 'kesselhaus', nachPlan: true }, ctx).ok, true);
  assert.equal(B.befehl(z, { art: 'oeffnen', betrieb: 'schornstein' }, ctx).ok, true, 'außerhalb der Zeiten von Hand öffnen');
  const vorher = z.w.ku.slice();
  const r = B.befehl(z, { art: 'aktion', portionen: 120 }, ctx); assert.equal(r.ok, true); assert.equal(r.portionen, 120);
  assert.ok(Math.abs(BETRIEBE.find(b => b.id === 'dampfkessel').artikel.reduce((n, i) => n + vorher[i] - z.w.ku[i], 0) - 120) < 1e-9, 'aus dem Zusatzbestand des Dampfkessels');
  const D = BETRIEBE.find(b => b.id === 'dampfkessel'), Kh = BETRIEBE.find(b => b.id === 'kesselhaus');
  assert.ok(Math.abs(ARTIKEL[D.artikel[0]].ziel / ARTIKEL[D.artikel[0]].plan / (ARTIKEL[Kh.artikel[0]].ziel / ARTIKEL[Kh.artikel[0]].plan) - 1.25) < 1e-9, 'Dampfkessel hält 25 Prozent Zusatzbestand');
  l = bis(z, ctx, 1, 860); assert.equal(l.betriebe.kesselhaus.offen, true); assert.ok(l.betriebe.kesselhaus.verkauft > 0); assert.equal(l.betriebe.schornstein.offen, true);
  l = bis(z, ctx, 1, 1300);
  assert.equal(B.befehl(z, { art: 'bestellen', artikel: 'gibt-es-nicht' }, ctx).ok, false);
  const b1 = B.befehl(z, { art: 'bestellen', artikel: 'kesselhaus:burger', menge: 100 }, ctx); assert.equal(b1.ok, true, b1.text);
  const b2 = B.befehl(z, { art: 'bestellen', artikel: 'kuehl' }, ctx); assert.equal(b2.ok, true, b2.text);
  l = B.lage(z, ctx);
  assert.ok(l.bestellungen.length >= 40 && l.bestellungen.every(q => q.liefertag === 2 && q.kennzeichen && q.lieferschein));
  assert.equal(l.bestellungen.find(q => q.artikel === 'kesselhaus:burger').menge, 100);
  bis(z, ctx, 2, 300);
  assert.deepEqual(ctx.ereignisse.filter(e => e.tag === 2 && e.schritt && e.schritt <= 4).map(e => [e.schritt, e.minute]), [[1, 240], [2, 243], [3, 254], [4, 269]], 'Lieferung im neuen Fenster ab 4:00 Uhr');
  assert.ok(Math.abs(z.w.zl[ARTIKEL_NR['kesselhaus:burger']] - (ARTIKEL[ARTIKEL_NR['kesselhaus:burger']].ziel + 100)) < 1e-6);
  t.diagnostic(`Lieferung an Tag 2: Voranmeldung 04:00, Ausweis und Poller 04:03, Rampe 04:14, eingelagert 04:29`);
});

test('Rampe: Ohne zwei Personen wartet die Lieferung, nach über 60 Minuten Standzeit wird Kühlware abgelehnt', t => {
  const { ctx, z } = neu({ modus: 'casual', rng: GESUND });
  assert.equal(B.befehl(z, { art: 'lieferfenster', von: '05:00', bis: '08:00' }, ctx).ok, true);   // im Fenster bis 6:00 Uhr führe der Wagen vorher zurück
  bis(z, ctx, 1, 1380);
  B.befehl(z, { art: 'schicht', station: 'rein-plaetze', schicht: 'nacht', zahl: 0 }, ctx);
  bis(z, ctx, 2, 720);
  const wartet = art(ctx, 'ware-wartet').find(e => e.tag === 2), rampe = art(ctx, 'ware-rampe').find(e => e.tag === 2);
  assert.ok(wartet && wartet.schritt === 3 && wartet.minute === 304, wartet && String(wartet.minute));
  assert.ok(rampe && rampe.schwere === 3 && rampe.abgelehnt >= 40 && rampe.minute > 400 && rampe.minute < 480, rampe && rampe.text);
  t.diagnostic(`Lieferung wartet ab ${hm(wartet.minute)}, Rampe erst ${hm(rampe.minute)} mit der Frühschicht im Lager: ${rampe.text}`);
});

test('Verkehr unten: 45 km/h, Vorrang, Umleitung bei gesperrtem Gang, Außenroute', t => {
  const summe = KANTEN.reduce((n, k) => n + k.m, 0);
  assert.equal(KANTEN.length, 49); assert.equal(ZUGAENGE.length, 27); assert.equal(TEMPO, 750);
  assert.ok(Math.abs(summe - 2203) < 2, `Gangnetz ${summe.toFixed(1)} m`);
  const zentrale = ZUGAENGE[0].knoten, abw = ZUGAENGE.map(q => Math.abs(route(zentrale, q.knoten).m - q.wegAbZentrale));
  assert.ok(Math.max(...abw) < 16, 'Weglängen ab Zentrale passen zur Karte');
  const { ctx, z } = neu({ modus: 'simulation', rng: GESUND });
  const frei = B.weg(z, 'hotel-hafen');
  assert.equal(frei.zugang, 'Hafenhotel');
  // der Stich zum Hafenhotel (213/164–199/137) fällt aus: zweiter Zugang
  const stich = PARK.gaenge.stuecke.findIndex(([a, b]) => a.join() === '213,164' && b.join() === '199,137');
  let r = B.befehl(z, { art: 'gang', stueck: stich, offen: false }, ctx); assert.equal(r.ok, true); assert.match(r.text, /Umleitung für \d+ Stationen/);
  const um = B.weg(z, 'hotel-hafen');
  assert.notEqual(um.zugang, 'Hafenhotel'); assert.equal(um.umleitung, true); assert.equal(um.aussen, false);
  assert.equal(B.lage(z, ctx).verkehr.gesperrt.length, 1);
  assert.equal(B.befehl(z, { art: 'gang', stueck: stich, offen: true }, ctx).ok, true);
  assert.equal(B.weg(z, 'hotel-hafen').zugang, 'Hafenhotel');
  // ein Stück des Rings fällt aus: Die Fahrt weicht aus und dauert länger
  const ring = PARK.gaenge.stuecke.findIndex(([a, b]) => a.join() === '447,476' && b.join() === '412,472');
  const kurz = B.befehl(z, { art: 'fahrt', klasse: 'ware', von: 'Zentrallager', nach: 'Teillager Maschinen' }, ctx);
  B.befehl(z, { art: 'gang', stueck: ring, offen: false }, ctx);
  const lang = B.befehl(z, { art: 'fahrt', klasse: 'technik', von: 'Zentrallager', nach: 'Teillager Maschinen' }, ctx);
  assert.ok(lang.ok && /Umleitung|Außenroute/.test(lang.text) && lang.sekunden > kurz.sekunden, lang.text);
  // Vorrang: Rettung fährt durch, die Warenfahrt auf denselben Kreuzungen wartet
  const v = neu({ modus: 'simulation', rng: GESUND });
  const ohne = B.befehl(v.z, { art: 'fahrt', klasse: 'ware', von: 'Zentrallager', nach: 'Polarlichterhalle' }, v.ctx).sekunden;
  const w = neu({ modus: 'simulation', rng: GESUND });
  const rettung = B.befehl(w.z, { art: 'fahrt', klasse: 'rettung', von: 'Sanität', nach: 'Polarlichterhalle' }, w.ctx);
  const mit = B.befehl(w.z, { art: 'fahrt', klasse: 'ware', von: 'Zentrallager', nach: 'Polarlichterhalle' }, w.ctx).sekunden;
  assert.equal(mit - ohne, VORFAHRT * 60);
  assert.equal(B.lage(w.z, w.ctx).verkehr.fahrten.length, 2);
  // alles um die Umkleide gesperrt: Außenroute
  const a = neu({ modus: 'simulation', rng: GESUND });
  const umkleide = RAEUME['Umkleiden · Pausenräume'].knoten;
  for (const k of KANTEN.keys()) if (KANTEN[k].a === umkleide || KANTEN[k].b === umkleide) B.befehl(a.z, { art: 'gang', stueck: k, offen: false }, a.ctx);
  assert.equal(B.weg(a.z, 'dive').aussen, true);
  assert.equal(B.weg(a.z, 'springer-fahrt').aussen, false, 'die Springer warten im Pausenraum');
  assert.deepEqual(B.pruefe(a.z, a.ctx), []);
  t.diagnostic(`Gangnetz ${summe.toFixed(1)} m, 49 Teilstücke, 27 Zugänge, größte Abweichung zur Weglänge der Karte ${Math.max(...abw).toFixed(1)} m; Zentrallager → Teillager Maschinen ${kurz.sekunden} s, mit Umleitung ${lang.sekunden} s; Rettung Sanität → Polarhalle ${rettung.sekunden} s; Warenfahrt wartet ${mit - ohne} s; Hafenhotel bei gesperrtem Stich über „${um.zugang}“ (${um.minuten} statt ${frei.minuten} Minuten)`);
});

test('Reinigung, Abfall, Wäsche und Kantine über zwei Tage', t => {
  const { ctx, z } = neu({ modus: 'casual', rng: GESUND });
  let tiefste = 100, kantineZu = 0;
  laufe(B, z, ctx, { tage: 1, dt: 5, jeTick: q => { const l = B.lage(z, ctx); tiefste = Math.min(tiefste, ...Object.values(l.sauberkeit)); if (q.minute < 415 && z.kantine.essen) kantineZu++; } });
  let l = B.lage(z, ctx);
  assert.equal(TOILETTEN.length, 18);
  const abstand = Math.max(...z.r.laengste);
  assert.ok(z.r.laengste.every(v => v > 0 && v <= 20), `jede der 18 Toilettenanlagen höchstens alle 20 Minuten, gemessen ${abstand}`);
  assert.ok(Object.values(l.abfall.welt).every(q => q.rest === 0 && q.speisereste === 0), 'nachts sind die Tonnen der Welten leer');
  assert.ok(l.abfall.presse > 2000 && l.abfall.speisereste > 500 && l.abfall.wertstoffe > 100);
  assert.equal(art(ctx, 'abfall-abtransport').length, 4);
  assert.equal(l.waesche.ohneKostuem, 0); assert.equal(l.waesche.zimmerOhneWaesche, 0);
  assert.equal(kantineZu, 0, 'vor 7 Uhr gibt die Kantine nichts aus'); assert.ok(l.kantine.essen > 500 && l.kantine.ohneEssen === 0);
  const essen = l.kantine.essen, reinigungen = l.toiletten.reinigungen, presse = l.abfall.presse;
  l = bis(z, ctx, 2, 400);
  assert.ok(l.abfall.abgeholt > 0 && l.abfall.speisereste === 0, 'der Entsorger kommt im Lieferfenster');
  // Reinigung fehlt: Toiletten und Sauberkeit zeigen es
  const s = neu({ modus: 'simulation', rng: GESUND });
  for (const x of ['frueh', 'spaet']) B.befehl(s.z, { art: 'schicht', station: 'rein-maschinen', schicht: x, zahl: 1 }, s.ctx);
  laufe(B, s.z, s.ctx, { tage: 1, dt: 30 });
  const schlecht = Math.max(...s.z.r.laengste);
  assert.ok(schlecht > 20 && art(s.ctx, 'sauberkeit').some(e => e.ort === 'maschinen'));
  t.diagnostic(`Tag 1: ${reinigungen} Toilettenreinigungen, längster Abstand ${abstand} Minuten (Ziel 20), tiefste Sauberkeit ${tiefste}; Müllpresse ${presse} kg; Kantine ${essen} Essen; Kostüme im Regal ${Object.values(l.waesche.regal).reduce((a, b) => a + b, 0)}, in der Wäsche ${Object.values(l.waesche.schmutz).reduce((a, b) => a + b, 0)}; mit einer statt vier Reinigungskräften in den Maschinen: längster Abstand ${schlecht} Minuten`);
});

test('Gäste aus dem Modul gaeste: weniger Gäste, weniger Verbrauch; Wechsel des Modus mitten im Lauf', t => {
  const voll = neu({ modus: 'casual', rng: GESUND }), halb = neu({ modus: 'casual', rng: GESUND, lagen: { gaeste: { imPark: 5000 } } });
  laufe(B, voll.z, voll.ctx, { tage: 1, dt: 30 }); laufe(B, halb.z, halb.ctx, { tage: 1, dt: 30 });
  assert.equal(Math.round(voll.z.w.umsatz), 240000, '10.000 Gäste mit 24 Euro Gastronomie pro Kopf');
  assert.equal(Math.round(halb.z.w.umsatz), 120000);
  const { ctx, z } = neu({ modus: 'simulation', rng: GESUND });
  laufe(B, z, ctx, { tage: 1, dt: 30 });
  assert.equal(B.lage(z, ctx).bestellungen.length, 0);
  ctx.modus = 'casual';
  bis(z, ctx, 2, 61);
  assert.ok(B.lage(z, ctx).bestellungen.length >= 40, 'nach dem Umschalten bestellt der Betriebsleiter');
  ctx.modus = 'simulation';
  laufe(B, z, ctx, { tage: 1, abTag: 3, dt: 30 });
  assert.deepEqual(B.pruefe(z, ctx), []);
  t.diagnostic(`Umsatz Gastronomie: ${Math.round(voll.z.w.umsatz)} Euro bei 10.000 Gästen (Vorgabe), ${Math.round(halb.z.w.umsatz)} Euro bei 5.000 aus ctx.lies('gaeste')`);
});

test('Viele Bestellungen auf einmal: Die Küche kocht nacheinander, bis zu zwanzig Minuten, danach geht der Rest verloren', () => {
  const lauf = (portionen) => { const essen = { kesselhaus: 0 }, { ctx, z } = neu({ modus: 'casual', rng: GESUND, lagen: { gaeste: { imPark: 9000, essen } } }); bis(z, ctx, 1, 780); const vor = B.lage(z, ctx).betriebe.kesselhaus, stand = () => { const o = B.lage(z, ctx).betriebe.kesselhaus; return [o.verkauft - vor.verkauft, o.entgangen - vor.entgangen]; };
    essen.kesselhaus = portionen; bis(z, ctx, 1, 781); essen.kesselhaus = 0; const gleich = stand(); bis(z, ctx, 1, 811); return [gleich, stand()]; };
  const [[sofort], [am]] = lauf(1000), [[g], [e, fehlt]] = lauf(5 * sofort); assert.ok(sofort > 0 && am > 15 * sofort, `${sofort} in der Minute, ${am} am Ende`); assert.equal(g, sofort); assert.ok(Math.abs(e - 5 * sofort) <= 1 && fehlt === 0, `${5 * sofort} bestellt, ${e} verkauft, ${fehlt} verloren`);
  const [, [viel, weg]] = lauf(100 * sofort); assert.ok(viel < 25 * sofort && weg > 70 * sofort, `${viel} verkauft, ${weg} verloren`);
});
