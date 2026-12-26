// Ibiza-Welt: ein Bot, der Urlaub macht (für langlauf.test.mjs und zum Messen). Er läuft durch die ganze Anlage, geht durch Türen (und bleibt
// draußen, wenn sie zu sind), spricht mit allen, wählt irgendetwas, bestellt, startet Aktivitäten, trägt Sachen, schläft. Alles aus einem Seed.
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import { testWelt, fakeG } from './hilfe.mjs';

const { REG, ORTE } = K;
const mulberry = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const BESUCH = Object.keys(ORTE).filter(id => !/^haus-|parkstreifen/.test(id) && ORTE[id].kind !== 'zimmer');
// Seit der Runde vom 26.12.2026 liegt die Hälfte aller Orte auf Zusatzkarten (Stadt, Dach, Tunnel, Meer, Hinterzimmer: 210 von 417), ohne Missionsstart und mit wenig
// Aktivitäten. Zöge der Bot aus allen Orten gleich oft, wäre er die halbe Zeit dort und erlebte im Resort nur noch halb so viel (gemessen: 11 statt 43 Missionen). Er macht
// deshalb Urlaub im Resort wie zuvor und in jeder vierten Runde zusätzlich einen Abstecher auf eine Zusatzkarte; von dort kommt er mit der nächsten Runde zurück.
const RESORT = BESUCH.filter(id => !K.ZUSATZKARTEN[ORTE[id].map]), ABSTECHER = BESUCH.filter(id => K.ZUSATZKARTEN[ORTE[id].map]);

export function bot({ seed = 1, tage = 7, wetter = ['schoen', 'regen', 'schoen', 'flut', 'nachflut', 'schoen', 'aufzug'], schritt = 9, team = ['christian', 'hildegard', 'viktor'], sats = 20_000, malen = true, melde = null, abends = null } = {}) {
  stelle({ versatz: 0 });
  const rng = mulberry(seed), T = testWelt({ sats, team, rng }), w = l => l[Math.floor(rng() * l.length)], Z = { reden: 0, wahl: 0, karten: 0, posten: 0, akt: 0, arten: new Set(), tueren: 0, abgewiesen: 0, wachen: 0, punkte: 0, dinge: 0, missionen: 0, geld: new Map(), ereignisse: new Set(), groesse: [], sackgassen: [] };
  const S = () => T.welt.stand;
  let v = T.view('out', 77.5, 57.5, 3), karte = 'out', was = 'start', alt = T.e.sats, lief = null;
  const kasse = () => { const d = T.e.sats - alt; if (d) { const g = Z.geld.get(was) || { n: 0, sum: 0 }; g.n++; g.sum += d; Z.geld.set(was, g); alt = T.e.sats; } };
  const zeit = sek => { for (let i = 0; i < sek * 4; i++) { T.e.t += 250; T.welt.takt(250); for (const id of T.welt.lage.ereignisse) Z.ereignisse.add(id); } }; // auch, was während einer Aktivität im Zeitraffer stattfindet
  const pruefe = wo => {
    const s = S();
    for (const [g, x] of Object.entries(s.werte)) assert.ok(Number.isFinite(x) && x >= (REG.groessen.get(g).min ?? 0) && x <= (REG.groessen.get(g).max ?? 100), `${wo}: ${g} = ${x}`);
    assert.ok(Number.isFinite(T.e.sats) && T.e.sats >= 0, `${wo}: Sats ${T.e.sats}`);
    for (const u of v.st.units) assert.ok(Number.isFinite(u.x) && Number.isFinite(u.y), `${wo}: Gruppe bei ${u.x}/${u.y}`);
    for (const id of T.welt.lage.ereignisse) Z.ereignisse.add(id);
  };
  // auf eine andere Karte (Tür, Aufzug, Rauswurf): die App lädt sie neu
  const wechsel = (k, x, y) => { v.ebene.verlaesst(); v = T.view(k, x, y, 3); karte = k; T.welt.takt(16); };
  const folge = () => { const o = T.e.versetzt.pop(); T.e.versetzt.length = 0; if (o) wechsel(o.karte, o.x + 0.5, o.y + 0.5); };
  const platz = id => { const O = ORTE[id], G = T.welt.figuren.N.G[O.map]; for (let i = 0; i < 40; i++) { const x = O.rect[0] + Math.floor(rng() * (O.rect[2] - O.rect[0] + 1)), y = O.rect[1] + Math.floor(rng() * (O.rect[3] - O.rect[1] + 1)); if (G.frei(x, y)) return [x + 0.5, y + 0.5]; } const f = F.naheFrei(G, (O.rect[0] + O.rect[2]) / 2, (O.rect[1] + O.rect[3]) / 2, 14); return [f[0] + 0.5, f[1] + 0.5]; };
  const geh = id => {
    const O = ORTE[id];
    if (S().in) T.welt.steigAus();
    if (O.map !== karte && O.map !== 'out') { Z.tueren++; if (!T.welt.darfDurch(O.map)) { Z.abgewiesen++; return false; } }
    const [x, y] = platz(id);
    if (O.map !== karte) wechsel(O.map, x, y); else for (const u of v.st.units) { u.x = x; u.y = y; }
    zeit(0.5); folge();
    return true;
  };
  // ein offenes Blatt abarbeiten, wie es ein Spieler täte; nach 40 Schritten ist Schluss (sonst hinge er fest; an einer Karte bestellt er mit 65 % weiter, 14 Runden kommen vor)
  const blatt = () => {
    for (let i = 0; i < 40 && T.welt.blatt; i++) {
      const b = T.welt.blatt;
      if (b.art === 'rede') {
        const frei = b.wahl.map((o, j) => ({ o, j })).filter(q => !q.o.aus && !q.o.mission);
        Z.reden++;
        if (!b.wahl.length) T.welt.weiter(); else if (!frei.length) T.welt.zu(); else { const q = w(frei); was = `${b.name}: ${String(q.o.text).slice(0, 60)}`; Z.wahl++; T.welt.waehle(q.j); }
      } else if (b.art === 'karte') {
        const p = b.posten.filter(q => !q.aus); Z.karten++;
        if (!p.length || i > 9 || rng() < 0.35) T.welt.zu(); else { const q = w(p); was = `Karte ${b.id}: ${q.name}`; Z.posten++; T.welt.bestelle(q.id); zeit(31); assert.ok(!T.welt.warte, `Bestellung ${q.id} kommt nie`); if (rng() < 0.2) { was = 'Trinkgeld'; T.welt.trinkgeld(100); } }
      } else if (b.art === 'akt') {
        was = `Aktivität ${b.id}`;
        if (T.welt.akt !== lief) { lief = T.welt.akt; Z.akt++; Z.arten.add(b.id); } // eine laufende Aktivität zählt einmal: Was getragen wird („weg“), läuft über viele Runden und kam sonst bei jedem Aufruf dazu (gaeste-boxen 42-mal)
        if (b.form === 'weg') return;
        for (let j = 0; j < 60 && T.welt.akt; j++) zeit(1);
        if (T.welt.akt) T.welt.aktKnopf('ab');
        assert.ok(!T.welt.akt, `${b.id} endet nie`);
      } else if (b.art === 'platz') { was = 'Liege'; T.welt.platzKnopf(b.nutzen && rng() < 0.7 ? 'nutzen' : b.raeumen && rng() < 0.4 ? 'raeumen' : ''); if (T.welt.blatt === b) T.welt.zu(); }
      else if (b.art === 'fahrzeug') { was = `Fahrzeug ${b.id}`; if (b.ok) { T.welt.steigEin(); zeit(5); } else T.welt.zu(); }
      else if (b.art === 'mission' && b.ok) { // „Los“, zwei von drei gelingen; danach baut die App die Welt neu auf, wie nach jeder Mission
        was = `Mission ${b.id}`; Z.missionen++; T.welt.missionLos(); if (T.welt.blatt?.name === 'Alle zusammen?') T.welt.waehle(0); /* einer hält gerade jemanden auf */ assert.equal(T.e.missionen.at(-1)?.id, b.id); const o = S().ort; v.ebene.verlaesst();
        T.welt.missionEnde(b.id, { result: rng() < 0.67 ? 'success' : 'fail' }); if (T.e.versetzt.length) folge(); else wechsel(o.karte, o.x + 0.5, o.y + 0.5);
      }
      else T.welt.zu();
      kasse(); folge(); pruefe(was);
    }
    if (T.welt.blatt && !(T.welt.blatt.art === 'akt' && T.welt.blatt.form === 'weg')) { Z.sackgassen.push(`${T.welt.blatt.name || T.welt.blatt.art}: ${String(T.welt.blatt.text).slice(0, 60)}`); T.welt.zu(); }
  };
  const nah = () => { const u = v.st.units[0]; return F.sichtbar(T.welt.figuren, T.welt.lage, karte, { x0: u.x - 9, y0: u.y - 9, x1: u.x + 9, y1: u.y + 9 }).map(o => ({ ...o, d: Math.hypot(o.p.x - u.x, o.p.y - u.y) })).filter(o => o.fig.def.rede?.length); };
  const tippe = (x, y) => { v.ebene.tipp(x, y); for (let i = 0; i < 24 && !T.welt.blatt; i++) zeit(0.25); };
  const anfang = T.welt.lage.tag;
  let minuten = 0;
  for (let tag = 0; tag < tage; tag++) {
    setWetter(w([wetter[tag % wetter.length], wetter[tag % wetter.length], 'schoen']));
    const heute = T.welt.lage.tag;
    while (T.welt.lage.tag === heute && T.welt.lage.min < 1395) {
      if (rng() < 0.06) setWetter(w(wetter));
      for (const orte of ABSTECHER.length && rng() < 0.25 ? [RESORT, ABSTECHER] : [RESORT]) {
        const wache0 = S().zaehler.erwischt || 0;
        if (geh(w(orte))) {
          zeit(1.5); folge(); if (T.welt.anliegen) { Z.anliegen = (Z.anliegen || 0) + 1; assert.ok(!T.welt.blatt || T.welt.blatt.art === 'akt', 'ungefragt geht kein Blatt auf'); if (rng() < 0.6) T.welt.antworten(); else zeit(15); } if (T.welt.blatt) { Z.wachen += (S().zaehler.erwischt || 0) - wache0; blatt(); }
          const u = v.st.units[0];
          if (malen) { v.ebene.male('boden', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, T.e.t); v.ebene.male('figuren', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, T.e.t); v.ebene.male('oben', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, T.e.t); v.ebene.male('ganz-oben', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, T.e.t); v.ebene.schirm(fakeG(), 390, 800); }
          const l = nah();
          if (l.length && rng() < 0.7) { const o = w(l); T.welt.sprich(o.fig.id); blatt(); }
          const P = [...REG.punkte.values()].filter(p => !p.passiv && (p.karte || ORTE[p.ort]?.map) === karte && !p.jede && !p.at?.[0]?.length), uu = v.st.units[0], pd = P.map(p => ({ p, s: F.stelleVon(p, ORTE) })).filter(q => q.s && Math.hypot(q.s.x - uu.x, q.s.y - uu.y) < 14);
          if (pd.length && rng() < 0.8) { const q = w(pd); Z.punkte++; was = `Punkt ${q.p.id}`; tippe(q.s.x, q.s.y); kasse(); blatt(); }
          const M = [...REG.starts.values()].map(p => ({ p, s: p.at ? { karte: p.karte || ORTE[p.ort]?.map || 'out', x: p.at[0] + 0.5, y: p.at[1] + 0.5 } : F.stelleVon(p, ORTE) })).filter(q => q.s?.karte === karte && K.gilt(q.p.zeige, T.welt.kontext()) && Math.hypot(q.s.x - v.st.units[0].x, q.s.y - v.st.units[0].y) < 14);
          if (M.length && rng() < 0.6) { const q = w(M); was = `Start ${q.p.id}`; tippe(q.s.x, q.s.y); blatt(); }
          const D = Object.keys(S().tasche);
          if (D.length && rng() < 0.25) { const d = w(D); was = `Ding ${d}`; Z.dinge++; T.welt.benutze(d); kasse(); folge(); if (T.welt.blatt) blatt(); }
        }
      }
      was = 'unterwegs'; T.vor(1); for (let i = 1; i < schritt; i++) T.vor(1); minuten += schritt; kasse(); folge(); pruefe('unterwegs'); if (T.welt.blatt) blatt();
    }
    // abends ins Bett: aufs Zimmer, schlafen
    abends?.(T); // nur für Tests: was kurz vor dem Schlafengehen noch passiert
    if (S().in) T.welt.steigAus();
    if (T.welt.akt) T.welt.aktKnopf('ab');
    T.welt.sammle(); T.welt.zu(); was = 'Nacht'; // seit dem Festquatschen sind sie abends nicht immer beisammen
    T.welt.versetze({ ort: '@zimmer', platz: 'balkon' }); folge();
    // Wer noch gejagt wird (in der letzten Runde in der Stadt beim Einstecken erwischt), kann nicht schlafen: abwarten, bis er abgehängt oder gefasst ist. Länger als 100 Sekunden rennt keiner (verfolgung.js)
    for (let i = 0; i < 120 && T.welt.jagd; i++) { zeit(1); folge(); if (T.welt.blatt) blatt(); }
    assert.ok(!T.welt.jagd, 'jede Jagd endet');
    const vor = T.welt.lage.tag; if (vor === heute) { T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(T.welt.lage.tag, vor + 1, 'schlafen beendet den Tag'); }
    T.welt.zu(); kasse(); pruefe('Morgen');
    const roh = JSON.stringify(S()); Z.groesse.push(roh.length);
    assert.deepEqual(JSON.parse(JSON.stringify(K.cleanStand(JSON.parse(roh)))), JSON.parse(roh), `Tag ${tag}: Speichern und Laden verliert nichts`);
    melde?.(tag, T, Z);
  }
  setWetter('schoen'); stelle({ versatz: 0 });
  return { T, Z, tage: T.welt.lage.tag - anfang, minuten };
}
