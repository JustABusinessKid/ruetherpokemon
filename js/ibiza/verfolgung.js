// Ibiza-Welt: die echte Verfolgungsjagd. Figuren laufen dem Trupp auf der Karte hinterher, bis sie ihn haben oder aus den Augen verlieren.
// Ohne DOM, ohne eigene Zeit: welt.js ruft takt(dt). Solange ein Gespräch oder eine Karte offen ist, steht die Jagd still.
//
// Auslöser: Wirkung jagd: { von: 'security' (Tags oder Kennung einer Figur, Liste), n: 1 (so viele), ruft: 'Stehen bleiben!', sek: 8 (so lange muss man
//   ungesehen sein), tempo: 1, grund: 'Zechprellerei', entkommen: Wirkung, gefasst: Wirkung }, oder folge: { jagd: {…} } an einer Wache.
// Ende: entkommen (Haken on.entkommen(k, { grund })) oder gefasst (on.gefasst(k, { wen: [Rüther], grund, fig })); k.fuer sind dabei die, die es trifft.
// Man entkommt, wenn sek Sekunden lang keiner einen sieht: hinter Wänden, im Gedränge (ab 5 Leuten ringsum, Verfolger weiter als 3,5 Felder), im
// Zustand versteckt (endet, sobald man läuft; wer beim Verstecken gesehen wird, ist es nicht; dazu ein Zustand mit verraet: Felder = wackliges Versteck). Im Wasser und in der Luft kommt keiner heran.
import * as K from './kern.js';
import * as F from './figuren.js';
import { findPath } from '../quest/path.js';

export const TEMPO = 2.75, SICHT = 11, FANG = 0.85, GEDRAENGE = 5; // Felder je Sekunde (die Rüther laufen 3, Viktor 2,6) · Felder · Felder · Leute
const VORSPRUNG = 2500, HOECHSTENS = 100_000, ATEM = [[3000, 1.15], [5500, 1], [7000, 0.68]]; // danach gibt der Zäheste auf · Spurt, Lauf, Seitenstechen
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);

export function createVerfolgung(w) {
  let J = null, hindernisse = [];
  const einer = (f, von) => von.some(t => f.def.id === t || f.def.tags?.includes(t));
  const weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const gerade = (G, a, b) => { const n = Math.ceil(weit(a, b) * 3); for (let i = 1; i <= n; i++) if (!G.frei(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
  const pfad = (G, a, b) => { const p = F.naheFrei(G, a.x, a.y), z = F.naheFrei(G, b.x, b.y, 9); return findPath(G.w, G.h, G.feld, p[0], p[1], z[0], z[1], 0) || []; };
  // Verstärkung taucht außer Sicht auf: drinnen an einer Tür, draußen ein Stück entfernt
  function auftauchen(u) {
    const G = w.gitter(), T = w.tueren(), a0 = w.rng() * 6.283;
    if (!T.length) for (const [r, offen] of [[13], [18], [12, true]]) for (let i = 0; i < 12; i++) { // am Strand gibt es keine Ecke: Dann kommt er von weiter weg angelaufen
      const a = a0 + i * 0.524, f = F.naheFrei(G, u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, 3), p = { x: f[0] + 0.5, y: f[1] + 0.5 };
      if (G.frei(...f) && (offen || !F.sieht(G, p.x, p.y, u.x, u.y))) { const l = pfad(G, p, u).length; if (l && l < 60) return p; }
    }
    const t = T.sort((a, b) => weit({ x: b[0], y: b[1] }, u) - weit({ x: a[0], y: a[1] }, u))[0], f = t && F.naheFrei(G, t[0], t[1]);
    return f ? { x: f[0] + 0.5, y: f[1] + 0.5 } : null;
  }
  function start(x = {}, fig = null) {
    const W = w.figuren(), L = w.lage(), ids = J?.ids || [...w.ids()], u = w.unit(ids[0]), von = arr(x.von ?? 'security'), n = Math.max(1, x.n || 1);
    if (!W || !u) return false;
    const schon = f => J?.leute.some(h => h.fig === f), leute = [], t = J?.t || 0;
    // Wer schon neben der Gruppe steht (Kellner am Tisch, Händler an der Auslage), hätte sie, ehe man tippen kann: Je näher er steht, desto länger ruft er erst.
    // Vor zweieinhalb Sekunden ist keiner heran; wer dann noch steht, den hat er trotzdem
    const dazu = (f, ab, p = null) => { const s = p || F.halte(W, f, L, u); if (s) leute.push({ fig: f, x: s.x, y: s.y, ab: p ? ab : Math.max(ab, t + VORSPRUNG - Math.max(0, weit(s, u) - FANG) / TEMPO * 1000), da: !p, e: f.lokal?.p.e || null, weg: null, wegAb: 0, letzte: { x: u.x, y: u.y }, d: weit(s, u), pech: 0, phase: w.rng() * 2000 }); };
    if (fig && !schon(fig)) dazu(fig, t + 900);
    if (leute.length < n) for (const { fig: f } of F.sichtbar(W, L, w.karte(), { x0: u.x - 28, y0: u.y - 28, x1: u.x + 28, y1: u.y + 28 }, { n: 1 }).filter(o => o.fig !== fig && einer(o.fig, von) && !w.gebunden(o.fig) && !schon(o.fig)).sort((a, b) => weit(a.p, u) - weit(b.p, u)).slice(0, n - leute.length)) dazu(f, t + 900 + leute.length * 900);
    for (const f of W.figs) { if (leute.length >= n) break; if (!einer(f, von) || schon(f) || leute.some(h => h.fig === f) || f.lokal || w.gebunden(f)) continue; const p = auftauchen(u); if (!p) break; dazu(f, t + 3500 + leute.length * 2500, p); }
    if (!leute.length && !J) { const k = w.kx(); K.wirke(x.entkommen, k); w.fertig(k); return false; }
    if (J) { J.leute.push(...leute); J.x = { ...J.x, ...x }; J.gesehen = J.t; return true; }
    J = { x, ids, leute, t: 0, gesehen: 0, fang: 0, karte: w.karte(), menge: 0, mengeAb: 0, sicht: true, d: 9 };
    w.los(); w.ton('warn');
    const vorn = leute.find(h => h.da); if (vorn) w.blase(vorn.fig, w.text(x.ruft, w.kx()) || 'Stehen bleiben!');
    w.effekt({ art: 'bebt', gruppe: true, ms: 250 });
    return true;
  }
  const kommt = () => J.leute.length > 0 && !J.leute.some(h => h.da); // alle noch unterwegs: Verstärkung, oder sie kommen erst durch die Tür
  // Zustand mit verraet: 2.2 (neben versteckt): Wer so nah sucht, findet einen trotzdem
  const verraet = u => Math.max(0, ...K.aktivVon(w.stand(), u.id).map(z => K.REG.zustaende.get(z)?.verraet || 0));
  const enttarne = k => { for (const z of K.aktivVon(k.s, k.fuer[0])) if (z === 'versteckt' || K.REG.zustaende.get(z)?.verraet) K.beende(k, z); K.aktive(k.s, k); };
  // Wer sich versteckt hat und losläuft, ist nicht mehr versteckt
  function decke(us) {
    // >>> ibiza:fahrt  Warum: Im Wäschewagen (verdeckt: true am Fahrzeug) rollt man, ohne zu laufen: Das Versteck fährt mit
    const s = w.stand(); if (!s.zust.versteckt || w.verdeckt?.()) return;
    // <<<
    for (const u of us) if (u.path?.length && K.aktivVon(s, u.id).includes('versteckt')) { const k = w.kx({ fuer: [u.id] }); enttarne(k); w.fertig(k); }
  }
  function takt(dt) {
    decke(w.alle());
    if (hindernisse.length) hindernisse = hindernisse.filter(h => (h.ms -= dt) > 0);
    if (!J || J.karte !== w.karte() || w.pause()) return;
    J.t += dt;
    const us = J.ids.map(w.unit).filter(Boolean), G = w.gitter(), L = w.lage(), s = w.stand(), modus = w.fahrzeug(); // modus: '' | 'land' | 'wasser' | 'luft'
    if (!us.length || !G) return aus();
    if (J.t >= J.mengeAb) { J.mengeAb = J.t + 300; J.menge = w.menge(us[0], new Set(J.leute.map(h => h.fig))); }
    const versteckt = u => K.aktivVon(s, u.id).includes('versteckt');
    let sicht = false, best = 1e9, faengt = null;
    for (const [i, h] of J.leute.entries()) {
      if (J.t < h.ab) { if (h.da) { sicht = true; best = Math.min(best, h.d); } continue; } // er steht schon da und ruft, gleich läuft er los
      if (!h.da) { h.da = true; if (h.tuer) { h.x = h.tuer.x; h.y = h.tuer.y; h.tuer = null; } w.blase(h.fig, h.folgt ? 'Da sind sie!' : 'Hier bin ich! Wo?'); }
      const u = us.reduce((a, b) => (weit(b, h) < weit(a, h) ? b : a)), d = h.d = weit(u, h);
      let sieht = d <= SICHT && F.sieht(G, h.x, h.y, u.x, u.y);
      if (sieht && versteckt(u)) { const nah = d < verraet(u); if ((h.sah && d < 5) || nah) { const k = w.kx({ fuer: [u.id] }); enttarne(k); w.fertig(k); w.blase(h.fig, nah ? 'Da wackelt doch was!' : 'Ich sehe deine Füße!'); } else sieht = false; }
      if (sieht && J.menge >= GEDRAENGE && d > 3.5) sieht = false;
      h.sah = sieht;
      if (sieht) { sicht = true; h.letzte = { x: u.x, y: u.y }; h.sucht = 0; }
      best = Math.min(best, d);
      if (h.pech > 0) { h.pech -= dt; zeige(h, 0, 0); continue; }
      for (const q of hindernisse) if (!q.war.has(h) && q.karte === J.karte && weit(q, h) < q.r) { q.war.add(h); h.pech = q.halt; h.weg = null; w.blase(h.fig, q.ruft); w.effekt({ art: 'fliegt', at: [h.x, h.y], karte: J.karte, was: q.form, farbe: q.farbe, n: 5, r: 1.6 }); w.ton('hit'); }
      if (h.pech > 0) continue;
      // Zuletzt gesehen ist er dort: hin, danach in der Nähe suchen
      if (!sieht && weit(h.letzte, h) < 0.7) { h.sucht++; const a = w.rng() * 6.283, f = F.naheFrei(G, h.x + Math.cos(a) * 5, h.y + Math.sin(a) * 5, 3); h.letzte = { x: f[0] + 0.5, y: f[1] + 0.5 }; h.weg = null; if (h.sucht === 1) w.blase(h.fig, 'Wo ist er hin?'); }
      const z = h.letzte, nah = sieht && d < 6 && gerade(G, h, z);
      if (nah) h.weg = null; else if (!h.weg?.length || J.t >= h.wegAb) { h.wegAb = J.t + 650 + i * 90; h.weg = pfad(G, h, z).slice(0, 24).map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })); }
      const m = (J.t + h.phase) % 7000, luft = ATEM.find(([bis]) => m < bis)[1], eng = J.leute.some((q, j) => j < i && q.da && weit(q, h) < 0.7) ? 0.6 : 1;
      let rest = TEMPO * (J.x.tempo || 1) * luft * eng * (modus === 'land' ? Math.max(1, w.tempo() * 0.96) : 1) * (sieht ? 1 : 0.8) * dt / 1000, dx = 0, dy = 0;
      while (rest > 0.001) {
        const q = nah ? z : h.weg?.[0]; if (!q) break;
        const l = weit(q, h), r = Math.min(l, rest); if (l > 0.001) { dx = (q.x - h.x) / l; dy = (q.y - h.y) / l; h.x += dx * r; h.y += dy * r; }
        rest -= Math.max(r, 0.001); if (r >= l - 0.001) { if (nah) break; h.weg.shift(); }
      }
      zeige(h, dx, dy);
      if (sieht && weit(u, h) < FANG && modus !== 'wasser' && modus !== 'luft') faengt ||= h;
    }
    J.sicht = sicht; if (best < 1e9) J.d = best;
    if (sicht) J.gesehen = J.t; else if (kommt()) J.gesehen = Math.max(J.gesehen, J.t); // die Frist läuft erst, wenn der Erste da ist und sucht
    if (faengt) { J.fang += dt; if (J.fang >= 250) return gefasst(faengt, us); } else J.fang = 0;
    if (modus === 'wasser' && J.leute.some(h => h.da) && !J.ufer) { J.ufer = J.t; const h = J.leute.find(h => h.da); w.blase(h.fig, 'Raus da! … Ich warte.'); }
    if (modus !== 'wasser') J.ufer = 0;
    if (J.t - J.gesehen >= (J.x.sek ?? 8) * 1000 || J.t > HOECHSTENS || (J.ufer && J.t - J.ufer > 20_000)) entkommen(J.ufer ? 'Keiner hatte Badezeug dabei.' : J.t > HOECHSTENS ? 'Da kann einer nicht mehr. Er setzt sich.' : 'Abgehängt.');
  }
  const zeige = (h, dx, dy) => { const geht = !!(dx || dy); h.fig.lokal = { p: { karte: J.karte, x: h.x, y: h.y, haltung: geht ? 'geht' : 'steht', geht, dx: dx || h.dx || 1, dy, e: h.e, pi: -1, lokal: true }, leg: null, start: 0 }; if (dx) h.dx = dx; };
  function gefasst(h, us) {
    const x = J.x, wen = us.filter(u => weit(u, h) < 3.2 && !K.aktivVon(w.stand(), u.id).includes('versteckt')).map(u => u.id), k = w.kx({ f: h.fig.def, fuer: wen });
    zeige(h, 0, 0); aus(h.fig); w.halt(); w.bleibt(h.fig, 8000); w.blase(h.fig, 'Hab ich dich!'); w.ton('hit');
    K.wirke({ zaehle: 'gefasst' }, k); K.wirke(x.gefasst, k); K.melde('gefasst', k, { wen, grund: x.grund || '', fig: h.fig });
    w.fertig(k); w.sichern();
  }
  function entkommen(satz) {
    const x = J.x, k = w.kx({ fuer: J.ids.map(i => w.unit(i)?.id).filter(Boolean) });
    for (const h of J.leute) if (h.da) { w.blase(h.fig, 'Weg.'); break; }
    aus(); w.sag(satz, 2600); w.ton('quest');
    K.wirke({ zaehle: 'entkommen' }, k); K.wirke(x.entkommen, k); K.melde('entkommen', k, { grund: x.grund || '' });
    w.fertig(k); w.sichern();
  }
  function aus(ausser = null) { const W = w.figuren(), L = w.lage(); for (const h of J?.leute || []) if (h.fig !== ausser && h.fig.lokal && W) F.lasse(W, h.fig, L); J = null; hindernisse = []; }
  return {
    wagen: () => w.fahrzeug() === 'land' && w.tempo() > 1.15, start, takt, aus, get laeuft() { return J; }, get hindernisse() { return hindernisse; },
    // >>> ibiza:fahrt  Warum: Durch Lüftungsschacht oder Wäscheschacht kommt keiner nach, auch wenn er dicht dran war (jagd: false als Wirkung = abgehängt, mit allem, was dazugehört)
    weg() { if (J) entkommen('Abgehängt.'); },
    // <<<
    jagt: ids => !!J && J.ids.some(i => ids.includes(i)), dabei: fig => !!J && J.leute.some(h => h.fig === fig),
    // Etwas liegt jetzt im Weg: { at | ort, r: 1.3, sek: 12 (so lange liegt es), halt: 2.5 (so lange braucht jeder Verfolger), ruft: 'Au!', form, farbe }
    hindernis(q, st) { hindernisse.push({ x: st.x, y: st.y, karte: st.karte, r: q.r ?? 1.3, ms: (q.sek ?? 12) * 1000, halt: (q.halt ?? 2.5) * 1000, ruft: q.ruft || 'Au!', form: q.form || 'eimer', farbe: q.farbe || '#9AA0A6', war: new Set() }); },
    // Die Gruppe ist durch eine Tür: Wer sie dabei gesehen hat oder direkt dahinter war, kommt nach. Wer gerade woanders suchte, nicht
    karte(id) {
      hindernisse = []; if (!J) return;
      const u = w.unit(J.ids[0]); for (const h of J.leute) h.fig.lokal = h.fig.q = h.fig.c = null;
      J.leute = J.leute.filter(h => h.da && h.d <= (h.sah ? 14 : 4)); J.karte = id; J.fang = 0; J.ids = [...w.ids()];
      for (const h of J.leute) { h.da = false; h.folgt = true; h.ab = J.t + 1100 + h.d / TEMPO * 1000; h.tuer = u && { x: u.x, y: u.y }; h.letzte = { x: u?.x, y: u?.y }; h.weg = null; h.pech = 0; }
      J.gesehen = Math.max(J.t, ...J.leute.map(h => h.ab)) - (J.leute.length ? 0 : (J.x.sek ?? 8) * 500);
    },
    zeichen: () => (J ? J.leute.filter(h => h.da).map(h => ({ x: h.x, y: h.y, name: h.sah ? 'ausruf' : 'frage' })) : []),
    hud: () => (J ? { n: J.leute.length, m: Math.max(1, Math.round(J.d * K.massstab(J.karte))), sicht: J.sicht, kommt: kommt(), rest: Math.max(0, Math.min(J.x.sek ?? 8, Math.ceil((J.x.sek ?? 8) - (J.t - J.gesehen) / 1000))) } : null),
  };
}
