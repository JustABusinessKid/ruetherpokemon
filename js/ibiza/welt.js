// Ibiza-Welt: die Laufzeit. Verbindet Kern, Uhr und Figuren mit der Quest-Ansicht (js/quest/view.js, Weltebene) und der Oberfläche
// (ui.js). Ohne DOM: Die Tests fahren die Welt ohne Ansicht (env.ui fehlt, betritt() bekommt eine Attrappe). Pakete fassen diese Datei nie an.
//
// env = { stand: { get, set } (save.ibiza), persist(), sats: { get, add, take }, team() → [Rüther], karten: { out, <raum>: Mission },
//         orte (orte.gen.js), now() → ms, online: { fach(art), send(art, d), ich() }, startMission(start), versetze({ karte, x, y }) (andere Karte),
//         klang({ dumpf }), kulisse(daten | null), ton(name | daten), kurs() → Sats je Euro, ui(stage, welt), rng }
import * as K from './kern.js';
import { lage, phaseName, tageslicht, tagBeginn, stelle as stelleUhr, setWetter, versatzVon, ereignisZeiten, WT_NAME } from './uhr.js';
import * as F from './figuren.js';

const INK = '#1E2A22', GOLD = '#F2C94C', PAPER = '#F4E8C8', TEAL = '#3FC1B0';
export const karteVon = mission => (mission?.id === 'ibiza-preview' ? 'out' : mission?.id?.startsWith('ibiza-') ? mission.id.slice(6) : null);
const WETTER_NAME = w => (w.flut ? 'Land unter' : w.regen ? 'Regen' : w.aufzug ? 'Es zieht zu' : w.nachflut ? 'Nach der Flut' : 'Sonne');
const ZUHAUSE = 'wing-3000.zimmer-3102'; // das eigene Zimmer (tools/ibiza/NOTES.md v31), steht im Merker zimmer
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
// Effekte im Bild (Wirkung effekt): Vorgaben je Art. Stelle: ort (+ platz, i) | at (+ karte) | bei: '<figur>' | gruppe: true; ohne Angabe dort,
// wo es passiert (angesprochene Figur, angetippte Stelle), sonst bei der Gruppe.
//   fliegt: n Dinge (was: Ding-Form, farbe) fliegen im Bogen bis r Felder weit und bleiben kurz liegen · spritzt: n Tropfen stieben auseinander
//   steigt: n Zeichen steigen auf (was: 'rauch' | 'herz' | 'note' | 'stern' | 'z' | Ding-Form) · jubelt: Figuren im Umkreis r springen, Arme hoch
//   ruft: text steht ms lang über der Stelle · blitzt: das ganze Bild blitzt in farbe · blende: das Bild wird kurz dunkel (farbe) · bebt: das Bild wackelt
export const EFFEKT_ARTEN = ['fliegt', 'spritzt', 'steigt', 'jubelt', 'ruft', 'blitzt', 'blende', 'bebt'];
const EFFEKTE = { fliegt: { ms: 2600, n: 6, r: 3 }, spritzt: { ms: 900, n: 14, r: 1.6 }, steigt: { ms: 2400, n: 5 }, jubelt: { ms: 3000, r: 6 }, ruft: { ms: 2600 }, blitzt: { ms: 380 }, blende: { ms: 1600 }, bebt: { ms: 500 } };
const TEILCHEN = { rauch: ['#C9C9C9', [1, 1, 4, 4], [3, 0, 3, 3]], herz: ['#E0634C', [0, 1, 2, 2], [3, 1, 2, 2], [0, 2, 5, 2], [1, 4, 3, 1], [2, 5, 1, 1]], note: [INK, [3, 0, 1, 5], [3, 0, 3, 1], [1, 4, 3, 2]], stern: [GOLD, [2, 0, 1, 5], [0, 2, 5, 1], [1, 1, 3, 3]], z: [PAPER, [0, 0, 5, 1], [3, 1, 1, 1], [2, 2, 1, 1], [1, 3, 1, 1], [0, 4, 5, 1]] };
// Fahrzeuge (zeichne.form): [Farbe ('f' = die eigene), x, y, b, h] im Raster um die Mitte, 2 px je Punkt
const FAHRZEUG = {
  tretboot: [[INK, -11, -6, 22, 13], ['f', -10, -5, 20, 11], ['#FFFFFF', -10, -1, 20, 3], [INK, -4, -4, 8, 3], ['#9fd0ea', -3, -3, 6, 1], [INK, -8, 6, 4, 2], [INK, 4, 6, 4, 2]],
  kajak: [[INK, -13, -3, 26, 7], ['f', -12, -2, 24, 5], [INK, -3, -1, 6, 3], ['#8A5D36', -9, -5, 1, 11], ['#8A5D36', 8, -5, 1, 11]],
  caddy: [[INK, -10, -7, 20, 13], ['f', -9, -6, 18, 8], ['#FFFFFF', -9, -8, 18, 2], [INK, -8, 5, 4, 3], [INK, 4, 5, 4, 3], ['#9fd0ea', 5, -5, 3, 4]],
  matratze: [[INK, -11, -5, 22, 11], ['f', -10, -4, 20, 9], ['#FFFFFF', -10, -1, 20, 1], ['#FFFFFF', -10, 2, 20, 1]],
  wagen: [[INK, -8, -6, 16, 11], ['f', -7, -5, 14, 9], [INK, -7, 5, 3, 3], [INK, 4, 5, 3, 3]],
};

export const FAHRZEUG_FORMEN = Object.keys(FAHRZEUG);

export function createWelt(env0) {
  // Das Online-Fach kommt als Kopie des ganzen Stands: je Art höchstens alle zwei Sekunden neu holen (die Liegen fragen je Bild)
  const faecher = new Map(), env = { ...env0, online: env0.online && { ...env0.online, fach(art) { const f = faecher.get(art); if (f && echt - f.t < 2000) return f.v; const v = env0.online.fach(art); faecher.set(art, { t: echt, v }); return v; } } };
  const ORTE = env.orte, sauber = new WeakSet(), rng = env.rng || Math.random;
  K.setOrte(ORTE);
  let W = null, L = lage(env.now()), v = null, ui = null, karteId = 'out', orte = new Set(), ortName = '';
  let jeKarte = new Map(), bildRect = null; // Punkte je Karte · Ausschnitt des letzten Bilds (Felder)
  let blatt = null, ziel = null, akt = null, warte = null, wahr = null, gezeigt = [], punkte = null, punkteStand = -1, sichtP = [], sichtAb = 0;
  let spruchAb = 30_000, sichernAb = 0, zielAb = 0, hudAb = 0, echt = 0, startFig = new Set();
  // örtlich, nicht im Spielstand: Effekte, Sprechblasen, Haltung der Gruppe, gehaltene und gerufene Figuren, Wachen, Kulisse
  let fx = [], blasen = [], pose = null, gehalten = null, geholt = [], letztOk = null, dichtAb = 0, umAb = 0, plauschAb = 9000, walk0 = null, kulKey = null, meine = new Set(), landung = null;
  const wach = new Map(), wachPause = new Map(), nahDa = new Set();

  // ---------- Spielstand ----------
  function S() {
    let s = env.stand.get();
    if (!s || !sauber.has(s)) {
      s = K.cleanStand(s); sauber.add(s); env.stand.set(s);
      for (const p of K.REG.pakete.values()) if (p.erstes && s.einmal[`start:${p.id}`] == null) K.wirke({ ...p.erstes, nie: `start:${p.id}` }, K.kontext(s, L, { env }));
      if (!s.flags.zimmer && ORTE[ZUHAUSE]) s.flags.zimmer = ZUHAUSE;
    }
    return s;
  }
  const fuehrer = () => v?.fuehrer() || null;
  const G = () => W?.N.G[karteId] || null;
  const besetztVon = (ort, p) => { const b = p && W && ORTE[ort] ? F.besetztBei(W, L, ORTE[ort].map, p) : null; return b && !(b.nurDing && S().einmal[`ab:${b.ablage.id}`] === L.tag) ? b : null; };
  const kx = (x = {}) => K.kontext(S(), L, { orte, karte: karteId, team: env.team(), env, rng, zaehle: o => (W ? F.zaehle(W, L, o) : 0),
    nahe: (tags, r) => { const u = fuehrer(); return u && W ? F.nahe(W, L, karteId, u.x, u.y, tags, r)?.def || null : null; },
    besetzt: (ort, platz, i) => { const b = besetztVon(ort, K.stellen(ort, platz)[i]); return b ? { ...b.fig.def, nurDing: b.nurDing, ablage: b.ablage || null } : null; },
    schlange: (id, vor = 0) => { if (!W) return null; if (vor) F.gastVor(W, L, vor); return F.gastStand(W, L); }, ...x });
  const sichern = () => { const u = fuehrer(), s = S(); if (u) { s.ort = { karte: karteId, x: Math.floor(u.x), y: Math.floor(u.y) }; if (s.in) s.fzg[s.in] = { tag: L.tag, karte: karteId, x: u.x, y: u.y }; } env.persist?.(); sichernAb = echt + 30_000; };
  // Meldungen aus Wirkungen zeigen (höchstens drei auf einmal), Aufträge an die Laufzeit ausführen, danach Oberfläche nachziehen
  function fertig(k, { nurMeld = false } = {}) {
    const auf = k.meld.filter(m => m.art === 'auftrag'), t = k.meld.map(m => m.text).filter(Boolean);
    k.meld.length = 0;
    if (t.length) sag(t.slice(0, 3).join(' · '), 2600);
    for (const a of auf) AUFTRAG[a.was]?.(a.v, a.f);
    if (!nurMeld) ui?.hud(hud());
    return k;
  }
  const sag = (t, ms = 2400) => { if (t) (v?.msg || env.toast || (() => {}))(t, ms); };
  const text = (t, k) => { const x = typeof t === 'function' ? t(k) : t; return Array.isArray(x) ? x[Math.floor(rng() * x.length)] : x || ''; };

  // ---------- Die Gruppe: versetzen, Haltung, Plätze ----------
  function setzeGruppe(x, y) { for (const u of v?.st.units || []) { u.x = x; u.y = y; u.path = []; u.goal = null; u.intent = null; } }
  // Haltung: Die Gruppe sitzt, liegt, schwimmt oder steht an festen Stellen, bis die Haltung gelöst wird (dann steht sie wieder, wo sie herkam)
  function setzePose(art, stellen, fuer) {
    const u = fuehrer();
    if (!u || !stellen.length) return;
    pose = { art, pl: stellen, zurueck: pose?.zurueck || { x: u.x, y: u.y }, fuer };
    haltePose();
  }
  function haltePose() {
    if (!pose || !v) return;
    v.st.units.forEach((u, i) => { const n = pose.pl.length, q = pose.pl[Math.min(i, n - 1)], mehr = Math.max(0, i - n + 1), r = mehr && G()?.wand(q.x + mehr * 0.7, q.y + mehr * 0.25) ? -1 : 1; u.x = q.x + r * mehr * 0.7; u.y = q.y + mehr * 0.25; /* nebeneinander, aber nicht in der Hauswand */ u.path = []; u.goal = null; u.intent = null; });
  }
  function loesePose(fuer = null) {
    if (!pose || (fuer && pose.fuer !== fuer)) return;
    const z = pose.zurueck, g = G(), f = g ? F.naheFrei(g, z.x, z.y, 8, S().in && fzgWasser() ? g.wasser : g.frei) : [Math.floor(z.x), Math.floor(z.y)];
    pose = null; setzeGruppe(f[0] + 0.5, f[1] + 0.5);
  }
  // die n nächsten freien Stellen einer Art um (x, y): nicht gemalt, keine Figur, kein fremdes Handtuch
  function freiePlaetze(ort, platz, n, um, was = null) {
    const frei = K.stellen(ort, platz, was).filter(p => !K.istGemalt(ort, p) && !besetztVon(ort, p)).map(p => ({ x: p[0], y: p[1], d: Math.hypot(p[0] - um.x, p[1] - um.y) })).sort((a, b) => a.d - b.d), out = [];
    for (const p of frei) if (out.length < n && out.every(q => Math.hypot(q.x - p.x, q.y - p.y) >= (F.ENGE[platz] || 0))) out.push(p); // die Gruppe liegt nebeneinander, nicht aufeinander
    return out.length < n ? [...out, ...frei.filter(p => !out.includes(p))].slice(0, n) : out;
  }
  function wasserPlaetze(n, um, ort) { // Felder im Wasser neben (x, y); innen ohne Wasserfelder: am Becken des Orts
    const g = G(), out = [];
    for (let r = 0; r <= 5 && out.length < n; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (out.length < n && Math.max(Math.abs(dx), Math.abs(dy)) === r && g?.wasser(um.x + dx, um.y + dy)) out.push({ x: Math.floor(um.x + dx) + 0.5, y: Math.floor(um.y + dy) + 0.5 });
    const b = !out.length && ort ? K.stellen(ort, 'becken')[0] : null;
    if (b) for (let i = 0; i < n; i++) out.push({ x: b[0] + (i - (n - 1) / 2) * 1.1, y: b[1] + (i % 2) * 0.5 });
    return out;
  }
  // Haltung aus den Daten einer Aktivität oder Karte: { haltung: 'sitzt' | 'liegt' | 'schwimmt' | 'steht', platz: Art der Stelle, was, im: 'wasser' }
  function poseAus(D, um, fuer, feste = null) {
    const n = v?.st.units.length || 1, u = um || fuehrer(), ort = K.ortRef(D.ort, kx());
    if (!u || !(D.haltung || D.platz || D.im || feste)) return;
    let pl = feste || (D.im === 'wasser' ? wasserPlaetze(n, u, ort) : D.platz && ORTE[ort] ? freiePlaetze(ort, D.platz, n, u, D.was) : [{ x: u.x, y: u.y }]);
    if (!pl.length) pl = [{ x: u.x, y: u.y }]; // alles besetzt: dann eben dort, wo man steht
    if (pl.length) setzePose(D.haltung || (D.im === 'wasser' ? 'schwimmt' : ({ liege: 'liegt', bett: 'liegt', tagesbett: 'liegt', handtuch: 'liegt', sitz: 'sitzt', theke: 'sitzt' })[D.platz] || 'steht'), pl, fuer);
  }
  // Stelle auflösen: { ort, platz, i, was } | { at, karte } | '<ort>' | '@merker'
  const stelle = p => { const q = typeof p === 'string' ? { ort: K.ortRef(p, kx()) } : p?.ort ? { ...p, ort: K.ortRef(p.ort, kx()) } : p; const s = F.stelleVon(q, ORTE); return s && { ...s, ort: q.ort || null }; };
  function begehbar(s) { const g = W?.N.G[s.karte]; if (!g) return s; const f = F.naheFrei(g, s.x, s.y, 8); return { karte: s.karte, x: f[0] + 0.5, y: f[1] + 0.5 }; }

  // ---------- Aufträge aus Wirkungen ----------
  const figOrt = id => { const fig = W && F.figur(W, id), p = fig && F.stand(W, fig, L, { n: 1 }); return p ? { karte: p.karte, x: p.x, y: p.y } : null; };
  function quelleOrt(q) {
    if (!q?.id) return null;
    if (q.x != null && q.karte) return { karte: q.karte, x: q.x, y: q.y };
    if (K.REG.figuren.has(q.id)) return figOrt(q.id);
    const p = sichtP.find(z => z.p.id === q.id);
    return p ? { karte: karteId, x: p.x, y: p.y } : null;
  }
  function effekt(e, quelle = null) {
    if (!e || !EFFEKTE[e.art]) return;
    const u = fuehrer(), hier = u ? { karte: karteId, x: u.x, y: u.y } : null;
    const st = e.gruppe ? hier : e.bei ? figOrt(e.bei) : e.ort || e.at ? stelle(e) : quelleOrt(quelle) || hier;
    if (e.ton) env.ton?.(e.ton);
    if (!st) return;
    if (e.art === 'bebt' && st.karte === karteId) ui?.bebt?.(e.ms || EFFEKTE.bebt.ms);
    fx.push({ ...EFFEKTE[e.art], ...e, karte: st.karte, x: st.x, y: st.y, t0: echt, seed: Math.floor(rng() * 1e9) });
    if (fx.length > 40) fx.shift();
  }
  function versetze(z) {
    const s = stelle(z?.zu ?? z);
    if (!s) return false;
    const b = begehbar(s);
    aussteigen(true); loesePose(); pose = null; ziel = null;
    // >>> ibiza:missionen  Warum: Die Wirkung einer Mission (versetze: Viktor steht nach der Hose am Il Palazzo) läuft, wenn keine Welt im Bild ist
    // (v ist null, karteId noch die Karte von vorher). War das dieselbe Karte, ging die Stelle verloren. Ohne Ansicht gilt jetzt der Weg über die App.
    if (v && b.karte === karteId) { setzeGruppe(b.x, b.y); letztOk = null; ortNeu(); sichern(); }
    // <<<
    else { const o = S().ort = { karte: b.karte, x: Math.floor(b.x), y: Math.floor(b.y) }; env.persist?.(); landung = o; env.versetze?.(o); } // andere Karte: die App lädt sie (js/app.js ibizaAn), betritt() stellt die Gruppe genau dorthin
    return true;
  }
  // Schlafen: Der Urlaubstag endet jetzt. Die eigene Uhr springt auf den nächsten Morgen (05:30 oder die genannte Zeit) und ist der Welt
  // danach voraus (stand.vor); nach zehn Minuten Pause gilt wieder die gemeinsame Uhr.
  function schlafe(x) {
    const s = S(), um = typeof x === 'string' && Number.isFinite(K.minuten(x)) ? K.minuten(x) : K.TAG0;
    s.vor += tagBeginn(L.tag + 1) + (um - K.TAG0) * K.MIN_MS - L.ms;
    effekt({ art: 'blende', gruppe: true });
    takt(0, true); sichern();
  }
  function komm(tags) {
    const u = fuehrer(), fig = u && W ? F.nahe(W, L, karteId, u.x, u.y, arr(tags), 40) : null;
    if (fig) { F.hole(W, fig, L, u.x - 1.3, u.y + 0.3, u); geholt.push({ fig, bis: echt + 14_000 }); } // links neben die Gruppe (die eigenen Figuren fächern nach rechts auf)
    return fig;
  }
  const AUFTRAG = { effekt, ton: t => env.ton?.(t), versetze, schlafe, komm };

  // ---------- Lage, Ort des Spielers ----------
  function ortNeu() {
    const u = fuehrer(), neu = new Set();
    if (u) for (const [id, O] of Object.entries(ORTE)) if (O.map === karteId && (id === karteId || (u.x >= O.rect[0] && u.x < O.rect[2] + 1 && u.y >= O.rect[1] && u.y < O.rect[3] + 1))) neu.add(id);
    const dazu = [...neu].filter(o => !orte.has(o));
    orte = neu;
    const kleinster = [...neu].sort((a, b) => fl(ORTE[a]) - fl(ORTE[b]))[0];
    // an der Hauswand steht man „Am …“ der nächsten Tür: Die Gebäude heißen im Verzeichnis nach allem, was drin ist
    const H = ORTE[kleinster], tuer = H?.kind === 'gebaeude' && [...(H.spots.tuer || [])].sort((a, b) => Math.hypot(a[0] - u.x, a[1] - u.y) - Math.hypot(b[0] - u.x, b[1] - u.y))[0];
    ortName = tuer ? `Vor: ${ORTE[tuer[2]]?.name || H.name}` : H ? H.name : karteId === 'out' ? 'Playa Rüther' : '';
    if (dazu.length) { const k = kx(); for (const o of dazu) K.melde('ort', k, o); fertig(k); }
  }
  const fl = O => (O.rect[2] - O.rect[0]) * (O.rect[3] - O.rect[1]);
  function lageNeu(alt) {
    const k = kx();
    for (const id of L.ereignisse) if (!alt.ereignisse.includes(id)) { const E = K.REG.ereignisse.get(id); sag(E.text || (E.in ? '' : E.name), 3600); if (E.tagebuch) K.schreibe(S(), L, E.tagebuch); k.f = { id: `ereignis:${id}` }; K.wirke(E.wirkung, k); }
    if (L.thema && L.thema !== alt.thema) { const T = Object.values(K.REG.themen).find(t => t.id === L.thema); sag(T.text || `Heute Abend: ${T.name}`, 3600); }
    if (L.wetter.nachflut && !alt.wetter.nachflut) sag('Das Wasser ist weg. Der Rest nicht.', 3200);
    fertig(k);
  }
  // Wechsel der Tagesphase: Ansagen der Pakete (ansagen: [{ phase, wenn, text, wirkung, tagebuch }]) und ihr Haken on.phase(k, neu, alt)
  function phaseNeu(alt) {
    const k = kx();
    for (const A of K.REG.ansagen) if (arr(A.phase).includes(L.phase) && K.gilt(A.wenn, k)) { sag(text(A.text, k), 3400); if (A.tagebuch) K.schreibe(S(), L, A.tagebuch); k.f = { id: `phase:${L.phase}` }; K.wirke(A.wirkung, k); }
    K.melde('phase', k, { neu: L.phase, alt: alt.phase });
    fertig(k);
  }
  // Bereiche mit dicht: true (Zimmertür, Sauna): Wer die Regel nicht erfüllt, kommt nicht hinein und steht wieder davor
  function dichtSchritt(k) {
    const u = fuehrer();
    if (!u || pose || S().in) return;
    for (const o of orte) {
      if (o === karteId || !K.istDicht(o)) continue;
      const z = K.zugang(o, k);
      if (z.ok) continue;
      if (letztOk) { setzeGruppe(letztOk.x, letztOk.y); ziel = null; ortNeu(); if (echt >= dichtAb) { dichtAb = echt + 2500; sag(z.grund, 3000); const fig = z.wer && W && F.figur(W, z.wer); if (fig) blase(fig, z.grund); } }
      return;
    }
    if (G()?.frei(u.x, u.y)) letztOk = { x: Math.floor(u.x) + 0.5, y: Math.floor(u.y) + 0.5 };
  }
  // Was Figuren von sich aus tun, wenn die Gruppe in der Nähe ist: nah-Reaktionen (Sprechblase, Wirkung), Wachen, Plausch untereinander
  const blase = (fig, t, ms = 2800, ab = 0) => { if (!t) return; blasen = blasen.filter(b => b.fig !== fig || b.ab !== echt + ab); blasen.push({ fig, text: String(t).slice(0, 60), ab: echt + ab, bis: echt + ab + ms }); if (blasen.length > 8) blasen.shift(); };
  let wachenL = null, wachenStand = -1;
  const wachenListe = () => { if (wachenStand !== K.REG.stand) { wachenStand = K.REG.stand; wachenL = [...K.REG.wachen.values()].sort((a, b) => !!a.nebenbei - !!b.nebenbei); } return wachenL; };
  function umSchritt(dt) {
    const u = fuehrer();
    if (!u || !W) return;
    const um = F.sichtbar(W, L, karteId, { x0: u.x - 9, y0: u.y - 9, x1: u.x + 9, y1: u.y + 9 }, { n: 1 }), s = S(), g = G();
    // nah: [{ wenn, r, sagt, einmal: 'tag' (Vorgabe) | 'immer' | 'besuch', wirkung }] an der Figur. Je Annäherung reagiert sie einmal: mit dem
    // ersten Eintrag, der gilt und noch nicht verbraucht ist.
    const da = new Set();
    for (const { fig, p } of um) {
      const d = Math.hypot(p.x - u.x, p.y - u.y), liste = fig.def.nah || [];
      if (!liste.length || d > Math.max(...liste.map(N => N.r ?? 3))) continue;
      da.add(fig.id);
      if (nahDa.has(fig.id) || (blatt && !unterwegs())) continue;
      for (const [i, N] of liste.entries()) {
        const merk = `nah:${fig.def.id}:${i}`;
        if (d > (N.r ?? 3) || (N.einmal !== 'besuch' && (N.einmal === 'immer' ? s.einmal[merk] != null : s.einmal[merk] === L.tag))) continue;
        const k = kx({ f: fig.def, bei: p.e?.ort || null, tut: p.e?.tut || null });
        if (!K.gilt(N.wenn, k)) continue;
        nahDa.add(fig.id);
        if (N.einmal !== 'besuch') s.einmal[merk] = N.einmal === 'immer' ? 1e9 : L.tag;
        blase(fig, text(N.sagt, k)); fig.schaut = { x: u.x, bis: echt + 3000 };
        // kommt: sie kommt zur Gruppe (Katze, die bettelt) · flieht: sie läuft ein Stück weg (Gecko, Möwe); danach zurück in ihren Plan
        if (N.kommt && !fig.lokal) { F.hole(W, fig, L, u.x - 1.2, u.y + 0.4, u); geholt.push({ fig, bis: echt + (N.bleibt ?? 8) * 1000 }); }
        else if (N.flieht && !fig.lokal) { const l = d || 1, w = N.flieht === true ? 5 : +N.flieht; F.hole(W, fig, L, p.x + (p.x - u.x) / l * w, p.y + (p.y - u.y) / l * w); geholt.push({ fig, bis: echt + (N.bleibt ?? 8) * 1000 }); }
        K.wirke(N.wirkung, k); fertig(k, { nurMeld: true });
        break;
      }
    }
    for (const key of nahDa) if (!da.has(key)) nahDa.delete(key);
    for (const q of punkteJetzt()) if (q.p.start && !s.flags[`missionen-da-${q.p.start}`] && Math.hypot(q.x - u.x, q.y - u.y) < 7) s.flags[`missionen-da-${q.p.start}`] = true; // ibiza:missionen: entdeckt, steht ab jetzt auf der Übersichtskarte
    // Wachen: Figuren mit Blick. Sieht eine die Gruppe dort, wo sie nicht sein darf, läuft die Frist; danach ist man erwischt.
    // >>> ibiza:liegen  Warum: Zustände ändern, wie weit und wie schnell Wachen sehen (kern.js blickVon)
    const blick = K.blickVon(s);
    // <<<
    // nebenbei: true = will nur etwas fragen (Besitzer, Porträt): Wer die Gruppe gerade wegen etwas Ernstem ansieht, ist zuerst dran
    let ernst = false;
    if (!blatt && !akt) for (const R of wachenListe()) {
      const st = wach.get(R.id) || wach.set(R.id, { t: 0, fig: null }).get(R.id);
      let sieht = null;
      if (echt >= (wachPause.get(R.id) || 0)) {
        const k = kx();
        if ((!R.orte || arr(R.orte).some(o => K.gilt({ ort: o }, k))) && K.gilt(R.wenn, k) && !(R.ausser && K.gilt(R.ausser, k)))
          sieht = um.find(({ fig, p }) => (R.figur ? fig.def.id === R.figur : arr(R.tags).some(t => fig.def.tags?.includes(t) || p.e?.tags?.includes(t))) && Math.hypot(p.x - u.x, p.y - u.y) <= R.r * blick && F.sieht(g, p.x, p.y, u.x, u.y))?.fig || null;
      }
      if (sieht && !R.nebenbei) ernst = true; else if (sieht && ernst) continue;
      if (sieht) { st.fig = sieht; st.t += dt; sieht.schaut = { x: u.x, bis: echt + 600 }; if (st.t >= R.frist * 1000 / blick) { st.t = 0; erwischt(R, sieht); return; } }
      else { st.t = Math.max(0, st.t - dt * 0.6); if (!st.t) st.fig = null; }
    }
    // Plausch: Figuren, die beieinander stehen, reden miteinander (plausch: [['Zeile A', 'Zeile B', …], …] an der Figur)
    if (echt >= plauschAb && (!blatt || unterwegs()) && !blasen.some(b => b.bis > echt)) {
      plauschAb = echt + 7000 + rng() * 6000;
      const kand = um.filter(o => o.fig.def.plausch?.length && Math.hypot(o.p.x - u.x, o.p.y - u.y) < 8);
      const a = kand[Math.floor(rng() * kand.length)], b = a && um.filter(o => o.fig !== a.fig && Math.hypot(o.p.x - a.p.x, o.p.y - a.p.y) < 3).sort((x, y) => Math.hypot(x.p.x - a.p.x, x.p.y - a.p.y) - Math.hypot(y.p.x - a.p.x, y.p.y - a.p.y))[0];
      if (a && b) {
        const k = kx({ f: a.fig.def, bei: a.p.e?.ort || null }), wahl = a.fig.def.plausch.filter(z => Array.isArray(z) || K.gilt(z.wenn, k)), z = wahl[Math.floor(rng() * wahl.length)];
        arr(z?.zeilen || z).forEach((t, i) => blase(i % 2 ? b.fig : a.fig, t, 2400, i * 2300));
      }
    }
  }
  function erwischt(R, fig) {
    const u = fuehrer(), k = kx({ f: fig.def }), Fo = R.folge || {};
    wachPause.set(R.id, echt + R.pause * 1000);
    F.hole(W, fig, L, u.x - 1.3, u.y + 0.2, u); geholt.push({ fig, bis: echt + (Fo.rede ? 60_000 : 5000) });
    blase(fig, text(R.ruft, k) || 'Halt!'); ziel = null; setzeGruppe(u.x, u.y);
    if (!R.nebenbei) K.wirke({ zaehle: ['erwischt', `wache:${R.id}`] }, k); // angesprochen ist nicht erwischt
    K.wirke(Fo.wirkung, k);
    fertig(k);
    if (Fo.rede) oeffneRede({ id: fig.def.id, name: fig.def.name || R.name || '', gesicht: fig.def.gesicht, bild: fig.def.bild, rede: Fo.rede, ohneMerk: true }, {}, fig);
    else sag(text(Fo.sagt, k) || 'Erwischt!', 3000);
    sichern();
  }
  // Geräuschkulisse des Orts: die erste Regel des kleinsten Orts, die gilt (orte: { 'xtra-time': { klang: { wenn, rauschen, musik } } })
  function kulisse() {
    const k = kx();
    let treffer = null;
    for (const o of [...orte].sort((a, b) => fl(ORTE[a]) - fl(ORTE[b]))) { for (const R of K.regelnFuer(o, false)) { treffer = R.klang.find(x => K.gilt(x.wenn, k)); if (treffer) break; } if (treffer) break; }
    const { wenn, ...daten } = treffer || {};
    kulKey = treffer ? JSON.stringify(daten) : '';
    env.kulisse?.(treffer ? daten : null); // js/audio.js merkt selbst, wenn sich nichts geändert hat
  }

  // ---------- Fahrzeuge (auch auf dem Wasser): einsteigen, fahren, aussteigen ----------
  const fzgWasser = () => K.REG.fahrzeuge.get(S().in)?.auf === 'wasser';
  function fzgOrt(id) { // wo das Fahrzeug heute steht: wo man es gelassen hat, sonst an seinem Platz
    const Fz = K.REG.fahrzeuge.get(id), m = S().fzg[id];
    if (m && m.tag === L.tag) return m;
    return Fz ? stelle(Fz) : null;
  }
  function fahrzeugBlatt(id) {
    const Fz = K.REG.fahrzeuge.get(id), k = kx({ f: { id } });
    if (!Fz) return;
    const ok = K.gilt(Fz.wenn, k), z = Fz.kostet ? Object.entries(Fz.kostet).map(([d, n]) => (d === 'sats' ? `${n} Sats` : `${n} ${K.REG.dinge.get(d)?.name || d}`)).join(', ') : '';
    zeige({ art: 'fahrzeug', id, name: Fz.name, text: ok ? text(Fz.text, k) : Fz.sperre || 'Gerade nicht.', ok, kostet: z, knopf: Fz.knopf || 'Einsteigen' });
  }
  function steigEin(id = blatt?.id) {
    const Fz = K.REG.fahrzeuge.get(id), s = S(), k = kx({ f: { id } }), o = fzgOrt(id), g = G();
    if (!Fz || !o || o.karte !== karteId || !v || s.in) return false;
    if (!K.gilt(Fz.wenn, k)) { sag(Fz.sperre || 'Gerade nicht.'); return false; }
    if (Fz.kostet && !Object.entries(Fz.kostet).every(([d, n]) => (d === 'sats' ? (env.sats?.get?.() ?? 0) >= n : K.hat(s, d) >= n))) { sag(Fz.pleite || 'Das kannst du dir nicht leisten.'); return false; }
    for (const [d, n] of Object.entries(Fz.kostet || {})) { if (d === 'sats') K.wirke({ sats: -n }, k); else K.nimm(s, d, n); }
    const f = F.naheFrei(g, o.x, o.y, 8, Fz.auf === 'wasser' ? g.wasser : g.frei); // ein Boot wird ins nächste Wasser geschoben
    if (blatt) zeige(null);
    loesePose(); pose = null; ziel = null;
    s.in = id;
    setzeGruppe(f[0] + 0.5, f[1] + 0.5); fahre();
    K.wirke(Fz.ein, k); K.wirke({ zaehle: `fzg:${id}` }, k); fertig(k); sichern();
    return true;
  }
  // unterwegs: auf dem Wasser sind nur Wasserfelder befahrbar (js/quest/engine.js st.walk)
  function fahre() { if (!v) return; walk0 ||= v.st.walk; v.st.walk = fzgWasser() ? new Set(['W']) : walk0; v.st.paths?.clear?.(); }
  function aussteigen(still = false, zu = null) {
    const s = S(), id = s.in, Fz = K.REG.fahrzeuge.get(id), u = fuehrer(), g = G();
    if (!id) return true;
    if (!u || !g) { s.in = null; return true; }
    const f = F.naheFrei(g, zu?.x ?? u.x, zu?.y ?? u.y, 3);
    if (!g.frei(f[0], f[1]) || Math.hypot(f[0] + 0.5 - u.x, f[1] + 0.5 - u.y) > 4.3) { if (!still) sag(Fz?.auf === 'wasser' ? 'Erst ans Ufer.' : 'Hier geht das nicht.'); if (!still) return false; }
    const k = kx({ f: { id } }), heim = Fz && stelle(Fz), daheim = heim && heim.karte === karteId && Math.hypot(heim.x - u.x, heim.y - u.y) < 5;
    if (daheim) delete s.fzg[id]; else s.fzg[id] = { tag: L.tag, karte: karteId, x: u.x, y: u.y };
    s.in = null;
    if (v) { v.st.walk = walk0 || v.st.walk; v.st.paths?.clear?.(); }
    if (g.frei(f[0], f[1])) setzeGruppe(f[0] + 0.5, f[1] + 0.5);
    if (!still) { K.wirke(Fz?.aus, k); if (daheim) K.wirke(Fz?.zurueck, k); fertig(k); sichern(); }
    return true;
  }

  // ---------- Punkte: antippbare Stellen (aus Paketdaten, Startpunkten der Missionen, Plätzen zum Reservieren, Fahrzeugen) ----------
  function allePunkte() {
    if (punkte && punkteStand === K.REG.stand) return punkte;
    const out = [], stelleP = p => {
      const O = ORTE[p.ort];
      if (p.at) return { karte: p.karte || O?.map || 'out', orte: (Array.isArray(p.at[0]) ? p.at : [p.at]).map(a => [a[0] + 0.5, a[1] + 0.5]) };
      const s = F.stelleVon(p, ORTE);
      return s && { ...s, orte: [[s.x, s.y]] };
    };
    for (const p of K.REG.punkte.values()) {
      // jede: true = an jeder Stelle dieser Art am Ort ein Punkt (jede Minibar, jeder Bildschirm, jede Buffetstation)
      if (p.jede && ORTE[p.ort]) K.stellen(p.ort, p.platz, p.was).forEach((sp, i) => out.push({ ...p, ...(p.platz === 'bildschirm' && F.schirmAn(sp)), id: `${p.id}#${i}`, basis: p.id, nr: i, karte: ORTE[p.ort].map, orte: [[sp[0], sp[1]]] }));
      else if (typeof p.ort === 'string' && p.ort[0] === '@') out.push({ ...p, lose: true, karte: null, orte: [[0, 0]] }); // Ort aus einem Merker ('@zimmer'): erst zur Laufzeit bekannt
      else { const s = stelleP(p); if (s) out.push({ ...p, ...s }); }
    }
    for (const st of K.REG.starts.values()) { if (st.figur) continue; const s = stelleP(st); if (s) out.push({ id: `start:${st.id}`, start: st.id, name: st.name, zeichen: 'ausruf', wenn: st.zeige, tun: { mission: st.id }, ...s }); }
    for (const A of K.REG.aktivitaeten.values()) if (A.form === 'platz' && ORTE[A.ort]) K.stellen(A.ort, A.platz).forEach((sp, i) => { if (!K.istGemalt(A.ort, sp)) out.push({ id: `platz:${A.id}:${i}`, paket: A.paket, name: A.name, zeichen: 'tuch', klein: true, wenn: A.zeige, tun: { platz: [A.id, i] }, karte: ORTE[A.ort].map, orte: [[sp[0], sp[1]]] }); });
    for (const Fz of K.REG.fahrzeuge.values()) out.push({ id: `fzg:${Fz.id}`, name: Fz.name, fzg: Fz.id, ohneZeichen: true, wenn: Fz.zeige, tun: { fahrzeug: Fz.id }, karte: null, orte: [[0, 0]] });
    punkteStand = K.REG.stand; startFig = new Set([...K.REG.starts.values()].map(s => s.figur).filter(Boolean));
    jeKarte = new Map(); for (const p of out) { const key = p.fzg || p.lose ? '*' : p.karte; (jeKarte.get(key) || jeKarte.set(key, []).get(key)).push(p); }
    return (punkte = out);
  }
  // sichtbare Punkte dieser Karte mit ihrer Stelle von heute (wechselt: true = jeden Urlaubstag eine andere aus at); dazu, was Figuren hingelegt haben
  // Draußen sind es Tausende (jede Liege in jedem Zustand): Geprüft wird nur, was im Bild oder nah an der Gruppe ist, einmal je Sekunde
  function punktStelle(p, s) {
    if (p.fzg) { if (s.in === p.fzg) return null; const z = fzgOrt(p.fzg); return z && z.karte === karteId ? [z.x, z.y] : null; }
    if (p.lose) { const z = stelle(p); return z && z.karte === karteId ? [z.x, z.y] : null; }
    return p.karte !== karteId ? null : p.orte.length > 1 && p.wechselt ? p.orte[Math.floor(K.rnd(L.tag, K.hashStr(p.id)) * p.orte.length)] : p.orte[0];
  }
  function punktDa(p, o, k) { k.f = p; return K.gilt(p.wenn, k) ? { p, x: o[0], y: o[1], st: p.tun?.platz && p.paket ? K.platzStand(p.tun.platz[0], p.tun.platz[1], k) : null } : null; }
  function punkteJetzt() {
    if (echt < sichtAb) return sichtP;
    const k = kx(), s = S(), u = fuehrer(), B = bildRect, RAND = 8, nah = 14;
    const x0 = Math.min(B?.x0 ?? 0, u?.x - nah || 0) - RAND, x1 = Math.max(B?.x1 ?? 1e3, u?.x + nah || 0) + RAND, y0 = Math.min(B?.y0 ?? 0, u?.y - nah || 0) - RAND, y1 = Math.max(B?.y1 ?? 1e3, u?.y + nah || 0) + RAND;
    sichtP = []; allePunkte();
    for (const l of [jeKarte.get(karteId), jeKarte.get('*')]) for (const p of l || []) {
      const o = punktStelle(p, s);
      if (!o || o[0] < x0 || o[0] > x1 || o[1] < y0 || o[1] > y1) continue;
      const q = punktDa(p, o, k);
      if (q) sichtP.push(q);
    }
    if (W) for (const a of F.ablagen(W, L, karteId)) if (s.einmal[`ab:${a.id}`] !== L.tag) sichtP.push({ p: { id: `ablage:${a.id}`, name: a.name || 'Handtuch', ablage: a, ohneZeichen: true, klein: true, passiv: !(a.nimm || a.rede), rede: a.rede, tun: a.nimm ? { nimm: a } : null }, x: a.x, y: a.y });
    meine = new Set(Object.entries(s.plaetze).filter(([, bis]) => bis > L.ms).map(([key]) => { const [o, pl, i] = key.split(':'), p = ORTE[o]?.map === karteId ? K.stellen(o, pl)[+i] : null; return p ? `${p[0]},${p[1]}` : ''; }));
    sichtAb = echt + 1000;
    return sichtP;
  }

  // ---------- Blätter: Gespräch, Karte, Tasche, Tagebuch, Album, Aktivität, Mission, Platz, Fahrzeug ----------
  const aktBlatt = () => { const A = K.REG.aktivitaeten.get(akt.id); return { art: 'akt', id: akt.id, form: akt.form, name: A.name, text: A.text || '', k: 0, vor: akt.form === 'anstehen' }; };
  const unterwegs = () => blatt?.art === 'akt' && blatt.form === 'weg'; // etwas wird gerade irgendwohin gebracht: Man läuft und spricht weiter
  const zeige = b => {
    const zu = !b;
    if (zu && akt) b = aktBlatt(); // solange etwas läuft, bleibt sein Blatt mit „Abbrechen“ (auch nach einem Gespräch und hinter jeder Tür)
    blatt = b; ui?.blatt(b);
    if (zu) { loesePose('blatt'); if (gehalten) { if (W) F.lasse(W, gehalten, L); geholt = geholt.filter(x => x.fig !== gehalten); gehalten = null; } }
  };
  const zu = () => { if (blatt) { zeige(null); sichern(); } };
  function oeffneRede(quelle, extra = {}, fig = null) {
    const k = kx({ f: quelle, ...extra }), n = quelle.rede?.length ? K.rede(quelle, k) : null, st = [...K.REG.starts.values()].filter(s => s.figur === quelle.id && K.missionOffen(s.id, k).ok);
    fertig(k);
    if (fig && W) { const u = fuehrer(); if (gehalten && gehalten !== fig) F.lasse(W, gehalten, L); if (!fig.lokal) F.halte(W, fig, L, u); gehalten = fig; } // sie bleibt stehen, solange man mit ihr spricht
    blatt = { art: 'rede', name: quelle.name || '', gesicht: quelle.gesicht || null, bild: quelle.bild || null, text: n?.sagt || extra.tut || quelle.text || '…', knoten: n, extra,
      wahl: [...(n?.wahl || []), ...st.map(s => ({ mission: s.id, text: `Mission: ${s.name}` }))] };
    ui?.blatt(blatt);
  }
  function waehle(i) {
    const b = blatt, o = b?.wahl?.[i];
    if (!o || b.art !== 'rede') return;
    if (o.mission) return missionBlatt(o.mission);
    if (o.stelle) { zeige(null); return oeffnePunkt(o.stelle.p, o.stelle.x, o.stelle.y); }
    if (o.aus) return sag(o.grund || 'Geht gerade nicht.');
    const k = kx({ f: b.knoten.quelle, ...b.extra }), r = K.waehle(b.knoten, o.i, k);
    fertig(k);
    if (blatt !== b) return; // die Wirkung hat woandershin geführt (versetzt, schläft)
    if (!r.ok) return sag(r.sagt || 'Geht gerade nicht.');
    const t = [r.sagt, r.weiter?.sagt].filter(Boolean).join(' ');
    if (!t && !r.weiter) { zu(); return r.tun && tun(r.tun, b.knoten.quelle); }
    blatt = { ...b, text: t, knoten: r.weiter || b.knoten, wahl: r.weiter?.wahl || [], dann: r.tun || null }; ui?.blatt(blatt);
  }
  function weiter() { const b = blatt; zu(); if (b?.dann) tun(b.dann, b.knoten?.quelle); }
  function oeffneKarte(id, sagt = '', um = null) {
    const m = K.karte(id, kx());
    if (!m) return;
    if (!m.ok) return sag(m.grund);
    if ((m.K.platz || m.K.haltung) && !(pose?.fuer === 'blatt')) poseAus(m.K, um, 'blatt'); // am Tresen, am Tisch: Die Gruppe sitzt (an den freien Plätzen neben der Stelle), solange die Karte offen ist
    blatt = { art: 'karte', id, name: m.K.name, text: sagt || m.K.text || '', ruf: m.ruf, trinkgeld: !!m.K.ruf, posten: m.posten.map(q => ({ id: q.p.id, name: q.p.name, text: q.p.text || '', bild: q.p.bild || null, sats: q.sats, euro: q.euro, nimmt: q.nimmt, rechnung: q.rechnung, aus: q.aus, grund: q.grund, neu: q.neu })) };
    ui?.blatt(blatt);
  }
  function bestelle(pid) {
    if (blatt?.art !== 'karte' || warte) return;
    const b = K.bestelle(blatt.id, pid, kx()), Ka = K.REG.karten.get(blatt.id);
    if (!b.ok) return sag(b.grund);
    warte = { id: blatt.id, pid, von: echt, bis: echt + b.warteMs, bringt: Ka.bringt ? komm(Ka.bringt) : null }; // bringt: ['kellner'] = jemand kommt mit der Bestellung an den Platz
    blatt = { art: 'warte', name: blatt.name, text: Ka.warteText || 'Kommt sofort. Also gleich. Also bald.', von: warte.von, bis: warte.bis }; ui?.blatt(blatt);
  }
  function serviert() {
    const w = warte, k = kx();
    warte = null;
    const r = K.serviere(w.id, w.pid, k);
    fertig(k);
    if (w.bringt) geholt = geholt.map(x => (x.fig === w.bringt ? { ...x, bis: echt + 1200 } : x));
    if (blatt?.art === 'warte') oeffneKarte(w.id, r.ok ? r.sagt : r.grund);
    sichern();
  }
  function trinkgeld(n = 100) { if (blatt?.art !== 'karte') return; const k = kx(); if (K.trinkgeld(blatt.id, n, k)) { fertig(k); oeffneKarte(blatt.id, 'Danke! Das merkt man sich hier.'); sichern(); } else sag('Dafür reichen die Sats nicht.'); }
  const tasche = () => { const s = S(); zeige({ art: 'tasche', band: s.band, dinge: Object.entries(s.tasche).map(([id, n]) => { const D = K.REG.dinge.get(id); return { id, n, name: D.name, text: D.text || '', bild: D.bild || null, zeichen: D.zeichen || null, platz: D.platz || null, an: s.an[D.platz] === id, nutzbar: !!D.benutzen }; }) }); };
  function benutze(id) {
    const D = K.REG.dinge.get(id), s = S(), k = kx({ f: { id: `ding:${id}` } });
    if (!D || !K.hat(s, id)) return;
    if (D.platz) { if (s.an[D.platz] === id) K.lege(s, D.platz); else K.trage(s, id); }
    else if (D.benutzen) {
      if (!K.gilt(D.benutzen.wenn, k)) return sag(D.benutzen.sperre || 'Jetzt nicht.');
      if (!D.benutzen.bleibt) K.nimm(s, id, 1);
      K.wirke(D.benutzen.wirkung, k); sag(D.benutzen.sagt || '');
    } else return sag(D.text || '');
    fertig(k); if (blatt?.art === 'tasche') tasche(); sichern();
  }
  const buch = () => { const s = S(); zeige({ art: 'buch', tag: L.tag, heute: s.buch.filter(e => e.tag === L.tag), gestern: s.buch.filter(e => e.tag === L.tag - 1), werte: [...K.REG.groessen].map(([id, Gr]) => ({ id, name: Gr.name, v: Math.round(s.werte[id]) })), zust: hud().zust, ruf: Object.entries(s.ruf) }); };
  function album(sid = null) {
    const s = S(), k = kx();
    // Eine Sammlung steht da, sobald sie den ersten Eintrag hat (oder ihr wenn gilt: die Kamera liegt in der Tasche); die übrigen warten als Zahl
    const da = [...K.REG.sammlungen.values()].filter(A => Object.keys(s.alben[A.id] || {}).length || (A.wenn && K.gilt(A.wenn, k)));
    if (!sid) return zeige({ art: 'alben', rest: K.REG.sammlungen.size - da.length, liste: da.map(A => ({ id: A.id, name: A.name, text: A.text || '', bild: A.bild || null, ...K.albumStand(s, A.id) })) });
    const A = K.REG.sammlungen.get(sid);
    if (A) zeige({ art: 'album', id: sid, name: A.name, text: A.text || '', ...K.albumStand(s, sid), eintraege: A.eintraege.map(e => { const da = s.alben[sid]?.[e.id] != null; return { id: e.id, da, name: da || !e.geheim ? e.name : '???', text: da ? e.text || '' : e.hinweis || '', bild: da ? e.bild || null : null }; }),
      belohnung: A.belohnung.map((b, i) => ({ text: b.text || (b.alle ? 'Alle gesammelt' : `${b.ab} gesammelt`), da: !!s.lohn[`${sid}:${i}`] })) });
  }
  function starteAkt(id, x = {}) {
    if (akt) return sag('Eins nach dem anderen.');
    const k = kx(), r = K.starte(id, k, x), A = K.REG.aktivitaeten.get(id);
    fertig(k);
    if (!r.ok) return sag(r.grund);
    if (!r.lauf) { sichern(); return; }
    akt = r.lauf;
    if (akt.form === 'dauer') poseAus(A, x.um || null, 'akt', x.stellen || null); // die Gruppe sitzt, liegt oder schwimmt, solange es dauert
    if (akt.schlange && W) { const q = F.gastRein(W, L, akt.schlange); if (q && q.karte === karteId) setzePose('steht', [{ x: q.x, y: q.y }], 'akt'); } // hinten anstellen
    blatt = aktBlatt(); ui?.blatt(blatt);
  }
  function aktEnde() { if (akt?.schlange && W) { F.gastRaus(W); if (pose?.fuer === 'akt') pose.zurueck = { ...pose.pl[0] }; } akt = null; loesePose('akt'); } // aus der Schlange tritt man dort, wo man stand
  function aktSchritt(dt) {
    const k = kx(), A = K.REG.aktivitaeten.get(akt.id);
    const q = akt.schlange && W ? F.gastStand(W, L) : null;
    if (pose) { if (q) { const p = pose.pl[0], d = Math.hypot(q.x - p.x, q.y - p.y), f = Math.min(1, 1.6 * dt / 1000 / (d || 1)); p.x += (q.x - p.x) * f; p.y += (q.y - p.y) * f; } } // vorrücken
    const r = K.aktTakt(akt, k, dt);
    if (blatt?.art === 'akt') ui?.fortschritt(akt.form === 'dauer' ? 1 - akt.rest / (A.min ?? 10) : akt.form === 'anstehen' ? (akt.vorne != null ? 1 - akt.vorne / Math.max(1, akt.von) : akt.t / akt.ms) : akt.sek ? akt.t / (akt.sek * 1000) : 0, akt.vorne != null ? `${akt.vorne > 0 ? `Noch ${akt.vorne} vor dir.` : q && !q.offen ? 'Du stehst vorn.' : 'Gleich dran.'}${q && !q.offen && q.auf ? ` Um ${q.auf} geht es los.` : ''}` : '', akt.vorne == null || akt.vorne > 0);
    if (!r.fertig) return;
    aktEnde(); fertig(k);
    if (blatt?.art === 'akt') zeige(null);
    sag(r.sagt || ({ weg: 'Abgebrochen.', zeit: 'Zu spät.', erwischt: 'Erwischt!' })[r.fertig] || '');
    if (r.tun) tun(r.tun);
    sichern();
  }
  function aktKnopf(was) {
    if (!akt) return zu();
    const k = kx();
    if (was === 'vor' && akt.form === 'anstehen') { const r = K.vordraengeln(akt, k); fertig(k); return sag(r.sagt || (r.gut ? 'Durchgemogelt.' : 'Das hat jemand gesehen. Zurück ans Ende.')); }
    K.aktAbbruch(akt, k); aktEnde(); fertig(k); zu();
  }
  function platzBlatt(id, i) {
    const A = K.REG.aktivitaeten.get(id), st = K.platzStand(id, i, kx());
    zeige({ art: 'platz', id, i, name: A.name, mein: st.wer === 'ich', frei: !st.wer, bis: st.bis ? K.hhmm(L.min + (st.bis - L.ms) / K.MIN_MS) : '',
      nehmen: st.wer === 'figur' && st.nurDing && st.figur.ablage?.nimm ? st.figur.ablage.nimm.knopf || 'Einstecken' : '',
      nutzen: st.wer === 'ich' && K.REG.aktivitaeten.has(A.nutzen) ? K.REG.aktivitaeten.get(A.nutzen).knopf || K.REG.aktivitaeten.get(A.nutzen).name : '', raeumen: st.wer === 'figur' && A.verdraengen && (st.nurDing || A.verdraengen.nurDing === false) ? A.verdraengen.knopf || 'Wegräumen' : '',
      text: st.wer === 'ich' ? A.meins || 'Deine. Das Handtuch liegt.' : st.wer === 'spieler' ? `Belegt von ${st.name}.` : st.wer === 'gemalt' ? A.besetzt || 'Besetzt.' : st.wer === 'figur' ? (st.nurDing ? A.reserviert : A.besetzt) || `Belegt: ${st.figur.name || 'jemand'}.` : A.text || 'Frei.', knopf: A.knopf || 'Reservieren' });
  }
  function platzKnopf(was = '') {
    const b = blatt;
    if (b?.art !== 'platz') return;
    const k = kx(), A = K.REG.aktivitaeten.get(b.id), sp = K.stellen(A.ort, A.platz)[b.i];
    if (was === 'nutzen' && b.mein) { zeige(null); return starteAkt(A.nutzen, { stellen: sp ? [{ x: sp[0], y: sp[1] }, ...freiePlaetze(A.ort, A.platz, 4, { x: sp[0], y: sp[1] }).filter(q => q.d > 0.01)] : null }); }
    if (was === 'nehmen') { const st = K.platzStand(b.id, b.i, k); zeige(null); return st.figur?.ablage ? tun({ nimm: st.figur.ablage }) : null; } // das Handtuch einstecken (legt.nimm am Planeintrag der Figur)
    if (was === 'raeumen') { const r = K.verdraenge(b.id, b.i, k); fertig(k); sag(r.ok ? r.sagt || (r.gut ? 'Jetzt ist es deine.' : 'Das ging schief.') : r.grund); sichtAb = 0; return zu(); }
    if (b.mein) { K.gibFrei(b.id, b.i, k); sag('Freigegeben.'); }
    else { const r = K.reserviere(b.id, b.i, k); fertig(k); sag(r.ok ? A.geschafftText || 'Reserviert.' : r.grund); }
    sichtAb = 0; zu();
  }
  function missionBlatt(id) {
    const m = K.missionOffen(id, kx());
    if (!m.S) return;
    zeige({ art: 'mission', id, name: m.S.name, text: m.ok ? m.S.text || '' : m.grund, ok: m.ok, neu: m.neu, sats: m.ok ? (m.neu ? m.S.sats | 0 : m.S.again ?? Math.round((m.S.sats | 0) * 0.1)) : 0 });
  }
  function missionLos() { const b = blatt; if (b?.art !== 'mission' || !b.ok) return; zeige(null); aussteigen(true); sichern(); env.startMission?.(K.REG.starts.get(b.id)); }
  // Was eine Stelle, eine Option oder das Ende einer Aktivität auslöst
  function tun(t, quelle = null) {
    if (!t) return;
    if (t.karte) return oeffneKarte(t.karte, '', quelle?.x != null ? { x: quelle.x, y: quelle.y } : null);
    if (t.aktivitaet) return starteAkt(t.aktivitaet, quelle?.x != null ? { um: { x: quelle.x, y: quelle.y } } : {});
    if (t.mission) return missionBlatt(t.mission);
    if (t.platz) return platzBlatt(t.platz[0], t.platz[1]);
    if (t.fahrzeug) return fahrzeugBlatt(t.fahrzeug);
    if (t.album) return album(t.album === true ? null : t.album);
    if (t.rede) return oeffneRede({ id: quelle?.id, name: quelle?.name, gesicht: quelle?.gesicht, bild: quelle?.bild, ...(Array.isArray(t.rede) ? { rede: t.rede } : t.rede) });
    if (t.nimm) { // etwas nehmen, das eine Figur hingelegt hat: heute ist es weg, die Folgen stehen an ihrem Planeintrag (legt.nimm)
      const a = t.nimm, k = kx({ f: a.fig.def });
      S().einmal[`ab:${a.id}`] = L.tag; sichtAb = 0;
      K.wirke(a.nimm.wirkung, k); fertig(k); sag(text(a.nimm.sagt, k)); return sichern();
    }
    const k = kx({ f: quelle });
    K.wirke(t.wirkung, k); fertig(k); sag(typeof t.sagt === 'function' ? t.sagt(k) : t.sagt || ''); sichern();
  }
  const welche = l => { blatt = { art: 'rede', name: 'Hier', text: 'Mehrere Sachen auf einem Fleck. Welche?', wahl: l.map(q => ({ text: q.p.name || 'Ansehen', stelle: q })) }; ui?.blatt(blatt); };
  const oeffnePunkt = (p, x, y) => { const q = { ...p, x, y, karte: karteId }; return p.rede ? oeffneRede(q) : p.tun ? tun(p.tun, q) : p.schirm ? sag(text(schirmJetzt(p)?.text, kx({ f: q })) || p.name || '') : null; };
  function oeffneFigur(fig) {
    const p = W && F.stand(W, fig, L);
    oeffneRede(fig.def, { bei: p?.e?.ort || null, tut: p?.e?.tut || null }, fig);
  }

  // ---------- Takt ----------
  function takt(dt = 16, paused = false) {
    echt += dt;
    const alt = L, s0 = S(), jetzt = env.now();
    if (s0.vor && s0.echt && jetzt - s0.echt > 600_000) s0.vor = 0; // nach einer Pause gilt wieder die gemeinsame Uhr
    s0.echt = jetzt;
    L = lage(jetzt, Date.now(), s0.vor);
    if (!paused) nachspiel(); // ibiza:missionen
    if (!W || W.stand !== K.REG.stand) W = F.baue(env.karten, ORTE);
    if (L.sig !== alt.sig) lageNeu(alt);
    if (L.phase !== alt.phase || L.tag !== alt.tag) phaseNeu(alt);
    const s = S(), k = kx();
    ortNeu();
    dichtSchritt(k);
    K.lauf(s, k);
    if (Math.floor(L.min) !== Math.floor(alt.min)) K.melde('minute', k);
    fertig(k, { nurMeld: true });
    if (L.tag !== alt.tag && v) sag(`${WT_NAME[K.WT[L.wt]]}. Ein neuer Urlaubstag.`, 3200);
    if (echt >= hudAb) { hudAb = echt + 500; ui?.hud(hud()); kulisse(); }
    wahr = K.wahrnehmung(s);
    const A = akt && K.REG.aktivitaeten.get(akt.id), Fz = s.in && K.REG.fahrzeuge.get(s.in);
    if (v) { v.st.speedMult = wahr.tempo * (Fz?.tempo ?? 1) * (akt?.form === 'weg' ? A.tempo ?? 1 : 1); ui?.sicht(wahr); env.klang?.({ dumpf: wahr.dumpf }); }
    haltePose();
    if (Fz && v) { const u = fuehrer(); for (const q of v.st.units) if (u && q !== u) { q.x = u.x; q.y = u.y; q.path = []; q.goal = null; q.intent = null; } } // im Fahrzeug bleibt die Gruppe beisammen
    if (paused) return;
    if (akt) aktSchritt(dt);
    if (warte) { if (echt >= warte.bis) serviert(); else ui?.fortschritt((echt - warte.von) / (warte.bis - warte.von)); }
    if (ziel) zielSchritt();
    if (echt >= umAb) { umSchritt(echt - umAb + 250); umAb = echt + 250; }
    if (geholt.length) geholt = geholt.filter(x => { if (echt < x.bis || x.fig === gehalten) return true; if (W) F.lasse(W, x.fig, L); return false; });
    fx = fx.filter(e => echt - e.t0 < e.ms); blasen = blasen.filter(b => b.bis > echt);
    if (v && echt >= spruchAb) { // ein eigener Rüther sagt, wie es ihm geht
      spruchAb = echt + 45_000 + rng() * 40_000;
      const sp = (!blatt || unterwegs()) && K.spruch(s, kx());
      if (sp) { const i = v.st.units.findIndex(u => u.id === sp.wer); v.sagt(i >= 0 ? i : 0, sp.text, 3200); }
    }
    if (echt >= sichernAb) sichern();
  }
  function zielSchritt() {
    const u = fuehrer();
    if (!u || echt > ziel.bis) { ziel = null; return; }
    const p = ziel.fig ? F.stand(W, ziel.fig, L, { n: 1 }) : ziel;
    if (!p || (ziel.fig && p.karte !== karteId)) { ziel = null; return; }
    if (Math.hypot(p.x - u.x, p.y - u.y) <= (S().in ? 3.4 : 2.3) || (ziel.p?.vor && Math.hypot(ziel.p.vor[0] - u.x, ziel.p.vor[1] - u.y) <= 2)) { const z = ziel; ziel = null; return z.fig ? oeffneFigur(z.fig) : z.auch ? welche([z, ...z.auch]) : oeffnePunkt(z.p, z.x, z.y); }
    if (echt >= zielAb) { zielAb = echt + 700; const g = W.N.G[karteId], x = Math.floor(p.x), y = Math.floor(p.y); v.geh(...(g.frei(x, y) ? [x + 0.5, y + 0.5] : [p.zx ?? x, p.zy ?? y].map(c => c + 0.5))); }
  }

  // ---------- Weltebene der Ansicht ----------
  const redet = fig => fig.def.rede?.length || fig.def.text;
  function zuruf(fig) { // ein Satz aus dem, was die Figur ohnehin sagt; sonst, was sie gerade tut
    const l = [...arr(fig.def.nah).filter(N => !N.wenn).flatMap(N => arr(N.sagt)), ...arr(fig.def.plausch).filter(z => !z.wenn).flatMap(z => arr(z.zeilen || z))].filter(t => typeof t === 'string');
    return l.length ? l[Math.floor(rng() * l.length)] : `(${F.stand(W, fig, L)?.e?.tut || 'nickt'})`;
  }
  function tipp(tx, ty, nah = 1.1) {
    if (blatt && !unterwegs()) { if (blatt.art !== 'akt' && blatt.art !== 'warte') zu(); return true; } // unterwegs (weg) läuft man weiter
    let best = null, bd = nah;
    for (const { fig, p } of gezeigt) { const d = Math.hypot(p.x - tx, p.y - 0.4 - ty) + (redet(fig) ? 0 : 0.5); if (d < bd && (redet(fig) || p.e?.tut)) { bd = d; best = { fig }; } } // Leute aus der Menge treten hinter Theke, Schild und Bekannte zurück
    // Tipp auf ein Möbel (Tresen, Regal, Podest): Gemeint ist die Stelle, die dazugehört, auch wenn sie zwei Felder daneben am Hocker liegt
    if (!best && nah > 1 && G() && !G().frei(tx, ty) && !G().wasser(tx, ty)) bd = 2.4;
    for (const q of punkteJetzt()) { if (q.p.passiv) continue; const d = q.p.start ? Math.min(Math.hypot(q.x - tx, q.y - ty), Math.hypot(q.x - tx, q.y - 0.9 - ty)) - 0.6 : Math.hypot(q.x - tx, q.y - ty); /* ibiza:missionen: Fuß oder Schild der Startmarke; wer davorsteht, fängt den Tipp nicht ab */ if (d < bd && !(q.p.klein && d > nah)) { bd = d; best = { p: q.p, x: q.x, y: q.y, zx: Math.floor(q.p.vor?.[0] ?? q.x), zy: Math.floor(q.p.vor?.[1] ?? q.y) }; } }
    const g = G(), s = S();
    if (s.in && fzgWasser() && !best && g?.frei(tx, ty)) { aussteigen(false, { x: tx, y: ty }); return true; } // Tipp aufs Ufer: aussteigen
    // Zwei Stellen auf einem Fleck (Teller und Tasche, Tafel und Prospekte): Dort angekommen, fragt ein Blatt, welche gemeint war
    if (best?.p) { const auch = punkteJetzt().filter(q => q.p !== best.p && !q.p.passiv && !q.p.ablage && !best.p.ablage && !(q.p.paket && q.p.paket === best.p.paket) && Math.hypot(q.x - best.x, q.y - best.y) < 0.62 && !(q.p.tun?.karte && q.p.tun.karte === best.p.tun?.karte)); if (auch.length) best.auch = auch; }
    if (best?.fig && !redet(best.fig)) { blase(best.fig, zuruf(best.fig)); best.fig.schaut = { x: tx, bis: echt + 1500 }; return true; } // wer nichts zu besprechen hat, ruft nur etwas herüber
    if (best) { ziel = { ...best, bis: echt + 20_000 }; zielAb = 0; if (best.p) { if (g && !g.frei(best.zx, best.zy)) { const f = nahFrei(g, best.zx, best.zy); ziel.zx = f[0]; ziel.zy = f[1]; } } zielSchritt(); return true; }
    ziel = null;
    return wahr?.tipp ? { x: tx + (rng() - 0.5) * 2 * wahr.tipp, y: ty + (rng() - 0.5) * 2 * wahr.tipp } : false; // betrunken tippt man daneben
  }
  const nahFrei = (g, x, y) => { for (let r = 1; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (g.frei(x + dx, y + dy)) return [x + dx, y + dy]; return [x, y]; };
  const ZEICHEN = { // kleine Pixel-Zeichen über den Punkten: [Farbe, [x, y, w, h] …] im 9er-Raster
    ausruf: [GOLD, [3, 0, 3, 5], [3, 6, 3, 2]], frage: [PAPER, [2, 0, 5, 2], [5, 2, 2, 2], [3, 4, 3, 1], [3, 6, 3, 2]], glas: ['#9fd0ea', [1, 0, 7, 1], [2, 1, 5, 3], [4, 4, 1, 3], [2, 7, 5, 1]],
    teller: [PAPER, [1, 3, 7, 3], [2, 2, 5, 5]], kamera: [PAPER, [0, 2, 9, 6], [3, 1, 3, 1]], stern: [GOLD, [4, 0, 1, 9], [0, 4, 9, 1], [2, 2, 5, 5]], hand: [PAPER, [2, 0, 5, 6], [3, 6, 3, 2]],
    tuch: ['#3F8EF5', [1, 1, 7, 7]], bett: [PAPER, [0, 4, 9, 3], [0, 2, 3, 2], [0, 7, 1, 2], [8, 7, 1, 2]], lupe: [PAPER, [1, 0, 5, 5], [5, 5, 3, 3]], tuer: ['#c99f68', [2, 0, 5, 9]], dose: [GOLD, [3, 1, 3, 7]], karte: [PAPER, [1, 2, 7, 5]],
    tropfen: ['#9fd0ea', [4, 0, 1, 2], [3, 2, 3, 2], [2, 4, 5, 4], [3, 8, 3, 1]], safe: [PAPER, [1, 1, 7, 7], [INK, 4, 4, 2, 2]], pfote: [PAPER, [1, 1, 2, 2], [6, 1, 2, 2], [3, 0, 3, 2], [2, 4, 5, 4]], ball: [PAPER, [2, 1, 5, 7], [1, 2, 7, 5]], musik: [PAPER, [5, 0, 1, 7], [5, 0, 3, 1], [2, 6, 4, 3]],
  };
  function zeichen(g, name, x, y, t, klein) {
    const Z = ZEICHEN[name] || ZEICHEN.frage, u = klein ? 1 : 2, w = 9 * u, by = Math.round(y - (klein ? 6 : 26) + Math.sin(t / 260 + x) * (klein ? 0 : 2)), bx = Math.round(x - w / 2);
    g.fillStyle = INK; g.fillRect(bx - 2, by - 2, w + 4, w + 4);
    g.fillStyle = name === 'ausruf' ? '#B03B2B' : '#2F6B4F'; g.fillRect(bx - 1, by - 1, w + 2, w + 2);
    g.fillStyle = Z[0]; for (let i = 1; i < Z.length; i++) { if (typeof Z[i][0] === 'string') { g.fillStyle = Z[i][0]; g.fillRect(bx + Z[i][1] * u, by + Z[i][2] * u, Z[i][3] * u, Z[i][4] * u); g.fillStyle = Z[0]; } else g.fillRect(bx + Z[i][0] * u, by + Z[i][1] * u, Z[i][2] * u, Z[i][3] * u); }
  }
  // Bildschirm, auf dem etwas läuft: schirm: [{ wenn, zeigt: 'fussball' | 'nachrichten' | 'musik' | 'kurs' | 'rauschen' | 'text' | 'aus', farbe, text }] am Punkt
  const schirmJetzt = p => { const k = kx({ f: p }); return arr(p.schirm).find(e => K.gilt(e.wenn, k)) || null; };
  function maleSchirm(g, e, x, y, t, k = 1) {
    const w = 22 * k, h = 14 * k, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), z = e?.zeigt || 'aus', R = (c, a, b, ww, hh) => { g.fillStyle = c; g.fillRect(Math.round(x0 + a * k), Math.round(y0 + b * k), Math.max(1, Math.round(ww * k)), Math.max(1, Math.round(hh * k))); };
    g.fillStyle = INK; g.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
    if (z === 'aus') return R('#10151a', 0, 0, 22, 14);
    if (z === 'fussball') { R('#3CA050', 0, 0, 22, 14); R('#FFFFFF', 10.5, 0, 1, 14); R('#FFFFFF', 0, 4, 2, 6); R('#FFFFFF', 20, 4, 2, 6); R('#FFFFFF', 10 + Math.sin(t / 700) * 8, 6 + Math.cos(t / 500) * 4, 2, 2); R('#E0634C', 6 + Math.sin(t / 900 + 1) * 4, 4, 1, 2); R('#3F8EF5', 15 + Math.sin(t / 800 + 2) * 4, 9, 1, 2); }
    else if (z === 'nachrichten') { R('#2b4a7a', 0, 0, 22, 14); R('#F6C9A8', 4, 3, 4, 4); R('#28282F', 3, 7, 6, 4); R('#FFFFFF', 11, 3, 8, 1); R('#FFFFFF', 11, 6, 6, 1); R('#E0634C', 0, 11, 22, 3); R('#FFFFFF', 22 - (t / 60) % 30, 12, 6, 1); }
    else if (z === 'musik') { R('#28282F', 0, 0, 22, 14); for (let i = 0; i < 7; i++) { const hh = 3 + Math.abs(Math.sin(t / 180 + i * 1.7)) * 9; R(i % 2 ? '#F28FB0' : '#3FC1B0', 1 + i * 3, 13 - hh, 2, hh); } }
    else if (z === 'kurs') { R('#10151a', 0, 0, 22, 14); for (let i = 0; i < 10; i++) { const hh = 2 + i * 0.9 + Math.sin(i * 2.3 + Math.floor(t / 900)) * 1.5; R('#F2994A', 1 + i * 2, 12 - hh, 1, 1); R('#F2994A', 1 + i * 2, 13 - hh, 1, hh * 0.3); } }
    // >>> ibiza:gastro  Warum: eigenes Bildschirm-Programm (Darts, Boxen, Rennen, Quiz): { zeigt: 'bild', bild: '<art-Pfad>' } zeichnet ein PNG
    else if (z === 'bild') { R('#10151a', 0, 0, 22, 14); const im = e.bild && v.img(`art/${e.bild}.png`); if (im) g.drawImage(im, x0, y0, w, h); }
    // <<<
    else if (z === 'rauschen') { R('#555', 0, 0, 22, 14); for (let i = 0; i < 24; i++) R(K.rnd(i, Math.floor(t / 80)) > 0.5 ? '#EEE' : '#111', K.rnd(i, Math.floor(t / 80), 1) * 21, K.rnd(i, Math.floor(t / 80), 2) * 13, 1, 1); }
    else { R(e.farbe || '#2F6B4F', 0, 0, 22, 14); R('#FFFFFF', 3, 4, 16, 1); R('#FFFFFF', 3, 7, 12, 1); R('#FFFFFF', 3, 10, 14, 1); }
  }
  function maleFahrzeug(g, Fz, x, y, t, k = 1) {
    const z = Fz.zeichne || {}, wippt = Fz.auf === 'wasser' ? Math.sin(t / 420 + x) * 1.5 : 0;
    if (z.bild) { const im = v.img(`art/${z.bild}.png`); if (im) g.drawImage(im, Math.round(x - 24 * k), Math.round(y - 24 * k + wippt), 48 * k, 48 * k); return; }
    for (const [c, a, b, w, h] of FAHRZEUG[z.form] || FAHRZEUG.wagen) { g.fillStyle = c === 'f' ? z.farbe || GOLD : c; g.fillRect(Math.round(x + a * 2 * k), Math.round(y + b * 2 * k + wippt), Math.round(w * 2 * k), Math.round(h * 2 * k)); }
  }
  // Kleidung an den eigenen Rüthern: Overlay um das echte Gesicht (28 px, Mitte x/y), nie ein Ersatz. Was in der Hand ist (platz: 'hand'),
  // trägt die Gruppe sichtbar: zeichne: { form: <Ding-Form aus figuren.js>, farbe }
  function kleidung(g, D, x, y) {
    const z = D.zeichne || {}, c = z.farbe || '#F0D48A', R = (col, a, b, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    if (z.bild) { const im = v.img(`art/${z.bild}.png`); if (im) g.drawImage(im, Math.round(x - 20), Math.round(y - 22), 40, 40); return; }
    if (z.form === 'strohhut') { R(INK, -19, -19, 38, 6); R(c, -18, -18, 36, 4); R(INK, -11, -28, 22, 10); R(c, -10, -27, 20, 9); R('#B03B2B', -10, -21, 20, 2); }
    else if (z.form === 'kappe') { R(INK, -13, -24, 26, 9); R(c, -12, -23, 24, 7); R(INK, 3, -18, 17, 5); R(c, 4, -17, 15, 3); }
    else if (z.form === 'brille') { g.globalAlpha = 0.78; R(INK, -11, -9, 9, 6); R(INK, 2, -9, 9, 6); g.globalAlpha = 1; R(INK, -2, -8, 4, 2); R(c, -10, -8, 3, 1); R(c, 3, -8, 3, 1); }
    else if (z.form === 'hose') { R(INK, -9, 12, 8, 10); R(INK, 1, 12, 8, 10); R(c, -8, 12, 6, 9); R(c, 2, 12, 6, 9); }
    else if (z.form === 'hemd') { R(INK, -15, 9, 30, 6); R(c, -14, 10, 28, 4); R('#FFFFFF', -2, 10, 4, 4); }
    else if (z.form === 'schuhe') { R(INK, -10, 20, 9, 5); R(INK, 1, 20, 9, 5); R(c, -9, 21, 7, 3); R(c, 2, 21, 7, 3); }
    else if (F.DING_FORM[z.form]) F.maleDing(g, z.form, c, x + 17, y + 6, 2);
  }
  // >>> ibiza:zimmer  Warum: Die Ansicht legt die Gesichter der Gruppe noch einmal halb durchsichtig über Kronen und Schirme (view.js) und
  // deckte damit Hut, Brille, Hemd und Sonnenbrand zu. Alles, was an einer eigenen Figur zu sehen ist (Mitte 0/0), steht deshalb hier für beide.
  const getragen = () => Object.values(S().an).map(id => K.REG.dinge.get(id)).filter(Boolean);
  function anFigur(g, u, t, an = getragen(), A = akt?.form === 'weg' && K.REG.aktivitaeten.get(akt.id)) {
    const s = S();
    if (wahr?.rot && !u.down) { g.fillStyle = `rgba(229,84,60,${(0.4 * wahr.rot).toFixed(2)})`; g.fillRect(-12, -12, 24, 24); }
    if (pose?.art !== 'liegt') for (const D of an) kleidung(g, D, 0, 0);
    if (A?.traegt && u === fuehrer()) F.maleDing(g, A.traegt.form || 'tuete', A.traegt.farbe || PAPER, 17, 6, 2); // was die Gruppe gerade schleppt (Aktivität weg)
    if (s.band !== 'ohne' && pose?.art !== 'liegt') { g.fillStyle = INK; g.fillRect(10, 8, 7, 7); g.fillStyle = s.band === 'gold' ? GOLD : '#3F8EF5'; g.fillRect(11, 9, 5, 5); }
    if (pose?.art === 'schwimmt') { g.fillStyle = 'rgba(63,142,245,.82)'; g.fillRect(-17, 3, 34, 13); g.fillStyle = 'rgba(255,255,255,.8)'; const w = Math.sin(t / 260 + u.i) * 3; g.fillRect(-17 + w, 3, 12, 2); g.fillRect(4 - w, 3, 11, 2); }
  }
  // <<<
  function maleBlase(g, x, y, t, rand = null) { // rand = [links, rechts] in Weltpixeln: Die Blase bleibt ganz im Bild
    g.font = '700 11px sans-serif';
    const w = Math.ceil((g.measureText?.(t)?.width ?? t.length * 6) + 10), mitte = rand && rand[1] - rand[0] > w ? Math.max(rand[0] + w / 2, Math.min(rand[1] - w / 2, x)) : x, bx = Math.round(mitte - w / 2), by = Math.round(y - 18);
    g.fillStyle = INK; g.fillRect(bx - 2, by - 2, w + 4, 20); g.fillRect(Math.round(x) - 3, by + 16, 6, 5);
    g.fillStyle = PAPER; g.fillRect(bx, by, w, 16); g.fillRect(Math.round(x) - 1, by + 16, 2, 3);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText?.(t, Math.round(mitte), by + 8.5);
  }
  function maleFx(g, e, TILE, t) {
    const k = (echt - e.t0) / e.ms, x0 = e.x * TILE, y0 = e.y * TILE, aus = k > 0.85 ? (1 - k) / 0.15 : 1;
    if (e.art === 'fliegt') for (let i = 0; i < e.n; i++) {
      const a = K.rnd(e.seed, i) * 6.283, d = (0.6 + K.rnd(e.seed, i, 1) * (e.r - 0.6)) * TILE, f = Math.min(1, k / (0.45 + K.rnd(e.seed, i, 2) * 0.25)), h = Math.sin(Math.PI * f) * (24 + K.rnd(e.seed, i, 3) * 26);
      g.globalAlpha = aus; F.maleDing(g, e.was || 'krug', e.farbe || GOLD, x0 + Math.cos(a) * d * f, y0 + Math.sin(a) * d * f * 0.6 - h, 1.5); g.globalAlpha = 1;
      if (f >= 1 && e.pfuetze !== false && (e.was || 'krug') === 'krug') { g.fillStyle = `rgba(242,201,76,${(0.5 * aus).toFixed(2)})`; g.fillRect(Math.round(x0 + Math.cos(a) * d - 5), Math.round(y0 + Math.sin(a) * d * 0.6 + 6), 12, 3); }
    } else if (e.art === 'spritzt') for (let i = 0; i < e.n; i++) {
      const a = K.rnd(e.seed, i) * 6.283, d = (0.3 + K.rnd(e.seed, i, 1)) * e.r * TILE * k, h = Math.sin(Math.PI * k) * (10 + K.rnd(e.seed, i, 2) * 22);
      g.fillStyle = e.farbe || '#9fd0ea'; g.globalAlpha = 1 - k * 0.6; g.fillRect(Math.round(x0 + Math.cos(a) * d), Math.round(y0 + Math.sin(a) * d * 0.5 - h), 3, 3); g.globalAlpha = 1;
    } else if (e.art === 'steigt') for (let i = 0; i < e.n; i++) {
      const kk = (k * 1.4 + i / e.n) % 1, x = x0 + (K.rnd(e.seed, i) - 0.5) * 22 + Math.sin(t / 300 + i) * 4, y = y0 - 14 - kk * 44, Z = TEILCHEN[e.was || 'rauch'];
      g.globalAlpha = (1 - kk) * aus;
      if (Z) { g.fillStyle = e.farbe || Z[0]; for (let j = 1; j < Z.length; j++) g.fillRect(Math.round(x + Z[j][0] * 2), Math.round(y + Z[j][1] * 2), Z[j][2] * 2, Z[j][3] * 2); } else F.maleDing(g, e.was, e.farbe, x, y, 1.5);
      g.globalAlpha = 1;
    } else if (e.art === 'ruft' && e.text) maleBlase(g, x0, y0 - 30 - Math.min(1, k * 6) * 6, e.text);
  }
  const hopst = p => fx.some(e => e.art === 'jubelt' && e.karte === karteId && Math.hypot(e.x - p.x, e.y - p.y) <= e.r);
  function male(ebene, g, view, t) {
    const TILE = v.TILE, US = v.st.mission.unitScale || 1, s = S();
    if (ebene === 'boden') {
      if (bildRect && (Math.abs(bildRect.x0 - view.x0) > 5 || Math.abs(bildRect.y0 - view.y0) > 5 || Math.abs(bildRect.x1 - view.x1) > 5)) sichtAb = Math.min(sichtAb, echt); // die Kamera ist weitergezogen
      if (!bildRect || sichtAb <= echt) bildRect = { x0: view.x0, y0: view.y0, x1: view.x1, y1: view.y1 };
      const u = fuehrer(), k = kx();
      for (const q of punkteJetzt()) {
        if (q.x < view.x0 || q.x > view.x1 || q.y < view.y0 || q.y > view.y1) continue;
        if (q.p.ablage) { const a = q.p.ablage; F.maleDing(g, a.form || 'handtuch', a.farbe || F.lookVon(a.fig, null).hemd, q.x * TILE, q.y * TILE, 3 * US); continue; }
        if (q.p.zeichne?.form) F.maleDing(g, q.p.zeichne.form, q.p.zeichne.farbe, q.x * TILE, q.y * TILE, (q.p.zeichne.gross ?? 2.5) * US); // ein Ding liegt oder steht da (Sandsack, Koffer, Schild)
        if (q.p.fzg) { maleFahrzeug(g, K.REG.fahrzeuge.get(q.p.fzg), q.x * TILE, q.y * TILE, t, US); continue; }
        if (q.p.schirm && q.p.mass) { g.save(); g.translate(Math.round(q.x * TILE), Math.round(q.y * TILE)); g.scale(q.p.mass[0] * TILE / 26, q.p.mass[1] * TILE / 18); maleSchirm(g, schirmJetzt(q.p), 0, 0, t); g.restore(); continue; } // hängt an der Wand: deckt den gemalten Schirm genau ab (26 × 18 mit Rahmen)
        if (q.p.schirm) { maleSchirm(g, schirmJetzt(q.p), q.x * TILE, q.y * TILE - 10, t, US); continue; }
        if (q.p.klein && (!u || Math.hypot(q.x - u.x, q.y - u.y) > 9)) continue; // Liegen und Co. erst aus der Nähe
        if (q.p.bild) { const im = v.img(`art/${q.p.bild}.png`); if (im) g.drawImage(im, Math.round(q.x * TILE - 14 * US), Math.round(q.y * TILE - 14 * US), 28 * US, 28 * US); }
        if (q.p.tun?.platz) {
          const st = q.st || K.platzStand(q.p.tun.platz[0], q.p.tun.platz[1], k);
          if (st.wer === 'ich' || st.wer === 'spieler') { F.maleDing(g, 'handtuch', st.wer === 'ich' ? TEAL : '#E0634C', q.x * TILE, q.y * TILE, 3 * US); continue; }
          if (st.wer) continue; // besetzt: kein Zeichen (da liegt jemand oder ein Handtuch)
        }
        if (!q.p.ohneZeichen && !q.p.passiv && !q.p.start) zeichen(g, q.p.zeichen, q.x * TILE, q.y * TILE, t, q.p.klein);
      }
    } else if (ebene === 'figuren') {
      const u = fuehrer(), api = { img: v.img, faceFrame: v.faceFrame };
      gezeigt = W ? F.sichtbar(W, L, karteId, view, { n: 3 }, v.st.units.map(q => ({ x: q.x, y: q.y }))) : [];
      gezeigt.sort((a, b) => a.p.y - b.p.y);
      for (const o of gezeigt) {
        let { fig, p } = o;
        if (p.pi >= 0 && meine.has(`${p.x},${p.y}`)) p = o.p = { ...p, x: p.x + 0.75, y: p.y + 0.2, haltung: 'steht', pi: -1, verdraengt: true }; // ihr Platz gehört jetzt der Gruppe: sie steht daneben
        if (fig.schaut?.bis > echt && !p.geht) p = o.p = { ...p, dx: fig.schaut.x - p.x };
        if (hopst(p)) p = o.p = { ...p, hops: true };
        const x = p.x * TILE, y = p.y * TILE + 12;
        F.male(g, fig, p, x, y, t, api, US); if (p.haltung !== 'liegt') v.waten?.(p.x, p.y, US * 0.9); // ibiza:missionen: wer im Hochwasser steht, watet
        const nah = u && Math.hypot(p.x - u.x, p.y - u.y) < 7;
        if (nah && fig.def.name && (fig.def.gesicht || fig.def.zeigName)) v.label(x, y - 46 * US, fig.def.name, PAPER, 11);
        if (startFig.has(fig.def.id)) zeichen(g, 'ausruf', x, y - 34 * US, t, false);
      }
      // die Gruppe selbst: Fahrzeug unter ihr, Körper zur Haltung (das echte Gesicht zeichnet die Ansicht darüber)
      const Fz = s.in && K.REG.fahrzeuge.get(s.in);
      if (Fz && u) { const p = v.upos(u); maleFahrzeug(g, Fz, p.x * TILE, p.y * TILE + 8 * US, t, US * 1.25); }
      if (pose && pose.art !== 'steht') for (const q of v.st.units) {
        const p = v.upos(q), x = Math.round(p.x * TILE), y = Math.round(p.y * TILE), hemd = Object.values(s.an).map(id => K.REG.dinge.get(id)).find(D => D?.platz === 'oben')?.zeichne?.farbe || TEAL, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a * US), Math.round(y + b * US), Math.round(w * US), Math.round(h * US)); };
        if (pose.art === 'sitzt') { R(INK, -9, 10, 18, 11); R(hemd, -8, 11, 16, 9); R(INK, -9, 19, 7, 9); R(INK, 2, 19, 7, 9); R('#F6C9A8', -8, 20, 5, 7); R('#F6C9A8', 3, 20, 5, 7); }
        else if (pose.art === 'liegt') { R(INK, 12, -7, 27, 14); R(hemd, 13, -6, 14, 12); R('#F6C9A8', 27, -5, 11, 4); R('#F6C9A8', 27, 1, 11, 4); }
      }
    } else if (ebene === 'oben') {
      const an = getragen(), A = akt?.form === 'weg' && K.REG.aktivitaeten.get(akt.id);
      for (const u of v.st.units) {
        const p = v.upos(u), x = p.x * TILE, y = p.y * TILE - 2;
        g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(US, US);
        anFigur(g, u, t, an, A);
        g.restore();
      }
    } else if (ebene === 'ganz-oben') { // über Baumkronen und Sonnenschirmen: Was gesagt wird, muss man lesen können
      for (const q of sichtP) if (q.p.start) zeichen(g, startZeichen(q.p.start), q.x * TILE, q.y * TILE - (v.st.units.some(u => Math.hypot(u.x - q.x, u.y + 0.8 - q.y) < 0.9) ? 26 : 0), t, false); // ibiza:missionen: Startmarken verdeckt niemand, und sie verdecken kein Gesicht
      for (const [, st] of wach) if (st.fig && st.t > 0) { const o = gezeigt.find(q => q.fig === st.fig); if (o) zeichen(g, st.t > 400 ? 'ausruf' : 'frage', o.p.x * TILE, o.p.y * TILE - 26 * US, t, false); }
      for (const e of fx) if (e.karte === karteId) maleFx(g, e, TILE, t);
      for (const b of blasen) { if (b.ab > echt) continue; const o = gezeigt.find(q => q.fig === b.fig); if (o) maleBlase(g, o.p.x * TILE, o.p.y * TILE - (o.fig.def.zeigName || o.fig.def.gesicht ? 50 : 34) * US, b.text, [(view.x0 + 1) * TILE + 4, (view.x1 - 1) * TILE - 4]); }
    }
  }
  // Haltung einer eigenen Figur für die Ansicht (js/quest/view.js drawUnits): liegt = gedreht, sitzt = etwas tiefer
  const haltung = () => (!pose ? null : pose.art === 'liegt' ? { dreh: -Math.PI / 2, dy: 0 } : pose.art === 'sitzt' ? { dreh: 0, dy: 3 } : pose.art === 'schwimmt' ? { dreh: Math.sin(echt / 500) * 0.05, dy: 2, nass: true } : { dreh: 0, dy: 0 });
  // Tageslicht als Schleier (Bildschirmkoordinaten), innen schwächer (orte: { '<raum>': { licht: 0..1 } }, Vorgabe 0,45; unter freiem Himmel 1);
  // dazu Blitz und Blende der Effekte. Das Schwanken und die Farben macht die Oberfläche über CSS (ui.sicht).
  function schirm(g, vw, vh) {
    const Rs = karteId === 'out' ? [] : K.regelnFuer(karteId, false), licht = karteId === 'out' || Rs.some(R => R.frei) ? 1 : Rs.find(R => R.licht != null)?.licht ?? 0.45, [r, gr, b, a] = tageslicht(L.min);
    if (a * licht > 0.01) { g.fillStyle = `rgba(${r | 0},${gr | 0},${b | 0},${(a * licht).toFixed(3)})`; g.fillRect(0, 0, vw, vh); }
    for (const e of fx) {
      if (e.karte !== karteId || (e.art !== 'blitzt' && e.art !== 'blende')) continue;
      const k = (echt - e.t0) / e.ms, al = e.art === 'blitzt' ? (1 - k) * 0.85 : Math.sin(Math.PI * Math.min(1, k)) ** 0.5;
      g.globalAlpha = Math.max(0, Math.min(1, al)); g.fillStyle = e.farbe || (e.art === 'blitzt' ? '#FFFFFF' : '#0b1016'); g.fillRect(0, 0, vw, vh); g.globalAlpha = 1;
    }
  }
  function hud() {
    const s = S();
    return { zeit: L.zeit, tag: WT_NAME[K.WT[L.wt]], phase: phaseName(L.phase), thema: Object.values(K.REG.themen).find(t => t.id === L.thema)?.name || '', wetter: WETTER_NAME(L.wetter), ort: ortName,
      zust: K.aktivVon(s).map(id => ({ id, name: K.REG.zustaende.get(id).name, art: K.REG.zustaende.get(id).art || '' })), akt: akt ? K.REG.aktivitaeten.get(akt.id).name : '', band: s.band, fzg: s.in ? K.REG.fahrzeuge.get(s.in)?.name || '' : '' };
  }
  // Die Ansicht meldet eine Ibiza-Karte: Weltebene für diese Karte (null = keine Ibiza-Karte)
  function betritt(st, view) {
    const id = karteVon(st.mission);
    if (!id || !env.karten[id]) return null; // nur die Karten der Welt, keine Mission
    v = view; karteId = id; ziel = null; gezeigt = []; sichtAb = 0; bildRect = null; orte = new Set(); pose = null; letztOk = null; walk0 = st.walk || null; fx = []; blasen = []; wach.clear(); nahDa.clear(); umAb = echt + 400;
    if (akt?.form !== 'weg') { if (akt) aktEnde(); akt = null; } // nur „etwas von A nach B bringen“ geht über Türen hinweg
    blatt = null; warte = null;
    for (const f of K.REG.figuren.values()) { if (f.gesicht) v.loadImg?.(`sprites/${f.gesicht}.png`); if (f.bild) v.loadImg?.(`art/${f.bild}.png`); }
    // >>> ibiza:familie  Warum: Die weiteren Bilder einer gezeichneten Figur (bilder, figuren.js male) müssen wie ihr bild vorab geladen sein
    for (const f of K.REG.figuren.values()) for (const b of Object.values(f.bilder || {})) v.loadImg?.(`art/${b}.png`);
    // <<<
    for (const D of [...K.REG.dinge.values(), ...K.REG.punkte.values(), ...K.REG.fahrzeuge.values()]) for (const b of [D.zeichne?.bild, D.bild]) if (b) v.loadImg?.(`art/${b}.png`);
    // >>> ibiza:gastro  Warum: die Bilder dieses Programms vorladen wie alle anderen Bilder der Pakete
    for (const P of K.REG.punkte.values()) for (const e of arr(P.schirm)) if (e.bild) v.loadImg?.(`art/${e.bild}.png`);
    // <<<
    // Die Ansicht braucht 2 × 2 freie Felder zum Absetzen (js/app.js outsideAt), im Zimmer gibt es die nicht: Wer versetzt wurde oder dort weitermacht, steht genau an seiner Stelle
    if (landung?.karte === id) setzeGruppe(Math.floor(landung.x) + 0.5, Math.floor(landung.y) + 0.5);
    landung = null;
    ui ||= env.ui?.(view.stage, api) || null;
    ui?.an(view.el);
    takt(0, true);
    const s = S(), z = s.in && s.fzg[s.in], g = G();
    if (s.in && z?.karte === id && z.tag === L.tag && g) { const f = F.naheFrei(g, z.x, z.y, 6, fzgWasser() ? g.wasser : g.frei); setzeGruppe(f[0] + 0.5, f[1] + 0.5); fahre(); ortNeu(); } // man saß im Boot: weiter an Bord
    else s.in = null;
    ui?.hud(hud()); if (akt) zeige(null);
    return { takt, male, schirm, tipp, haltung, anFigur, marken, frei: () => K.regelnFuer(karteId, false).some(R => R.frei), verlaesst() { sichern(); loesePose(); ui?.aus(); env.klang?.({ dumpf: 0 }); env.kulisse?.(null); kulKey = null; if (v === view) v = null; } };
  }
  // Tür: darf die Reisegruppe in diesen Raum? (Öffnungszeiten, Bändchen, Dresscode, Zustand)
  function darfDurch(target) {
    if (!ORTE[target] && !K.REG.orte.has(target)) return true;
    const z = K.zugang(target, kx());
    if (!z.ok) { sag(z.grund, 3000); const fig = z.wer && W && F.figur(W, z.wer); if (fig) blase(fig, z.grund); }
    return z.ok;
  }
  // >>> ibiza:missionen  Warum: Startpunkte findet man an ihrem Ort. Marke: Ausruf = jetzt spielbar, Frage = gerade nicht (Antippen sagt, wann), Stern =
  // geschafft. Die Übersichtskarte (view.js drawMini) zeigt nur, was man schon einmal gesehen hat; was drinnen liegt, an der Tür dorthin.
  const startZeichen = id => (S().missionen[id]?.done ? 'stern' : K.missionOffen(id, kx()).ok ? 'ausruf' : 'frage');
  function marken() {
    allePunkte();
    const s = S(), k = kx(), T = env.karten.out?.doors || {};
    return punkte.filter(p => p.start && s.flags[`missionen-da-${p.start}`] && K.gilt(p.wenn, k)).map(p => { const o = p.karte === karteId ? p.orte[0] : karteId === 'out' ? T[p.karte] : null; return o && { x: o[0], y: o[1], id: p.start, farbe: { stern: TEAL, ausruf: GOLD, frage: PAPER }[startZeichen(p.start)] }; }).filter(Boolean);
  }
  // <<<
  // >>> ibiza:missionen  Warum: ein Nachspiel nach einer Mission (start.danach = [Gesprächsquellen]): öffnet sich von selbst, Seite für Seite,
  // sobald die Gruppe wieder in der Welt steht. Das Finale erzählt damit den Urlaub zurück.
  let nachher = [];
  const nachspiel = () => { if (nachher.length && !blatt && v) oeffneRede(nachher.shift()); };
  // <<<
  function missionEnde(id, summary) { const k = kx(), r = K.missionEnde(id, summary, k); if (r?.ok) nachher = [...(K.REG.starts.get(id).danach || [])]; fertig(k); env.persist?.(); return r; }
  // Zum Testen stellen: { zeit: '18:30', tag: 'sa', wetter: 'regen', werte: { pegel: 70 }, gib: { dosenbier: 3 }, band: 'gold', flag: {…}, neu: true,
  //   ereignis: '<kennung>' (die Uhr springt eine halbe Urlaubsminute vor seinen nächsten Beginn, auch bei Augenblicken) }
  function stelleWelt(x = {}) {
    if (x.neu) { env.stand.set(null); akt = null; warte = null; pose = null; }
    if (x.zeit != null || x.tag != null || x.versatz != null) stelleUhr(x, env.now() + S().vor);
    const E = x.ereignis && K.REG.ereignisse.get(x.ereignis);
    if (E) for (let tag = L.tag; tag < L.tag + 60; tag++) {
      const z = ereignisZeiten(E, tag).find(q => tagBeginn(tag) + (q.von - K.TAG0) * K.MIN_MS > lage(env.now(), Date.now(), S().vor).ms + K.MIN_MS);
      if (z) { stelleUhr({ versatz: versatzVon() + tagBeginn(tag) + (z.von - 0.5 - K.TAG0) * K.MIN_MS - lage(env.now(), Date.now(), S().vor).ms }); break; }
    }
    if ('wetter' in x) setWetter(x.wetter);
    takt(0, true); // neue Lage: Ansagen, Tageswechsel, die übersprungene Zeit vergeht (höchstens vier Stunden)
    const s = S();
    for (const [gr, w] of Object.entries(x.werte || {})) if (K.REG.groessen.has(gr)) { s.werte[gr] = +w; s.heute.max[gr] = Math.max(s.heute.max[gr] || 0, +w); }
    K.wirke({ ...(x.gib && { gib: x.gib }), ...(x.band && { band: x.band }), ...(x.flag && { flag: x.flag }) }, K.kontext(s, L));
    K.aktive(s, kx()); wahr = K.wahrnehmung(s); sichtAb = 0; ui?.hud(hud());
    return L;
  }
  const api = { betritt, darfDurch, lande: o => { landung = o; }, missionEnde, stelle: stelleWelt, takt, tipp, waehle, weiter, zu, oeffneKarte, bestelle, trinkgeld, tasche, benutze, buch, album, starteAkt, aktKnopf, platzKnopf, missionLos, tun, steigEin, steigAus: () => aussteigen(false), effekt, versetze, marken,
    get blatt() { return blatt; }, get lage() { return L; }, get stand() { return S(); }, get figuren() { return W; }, get akt() { return akt; }, get warte() { return warte; }, get pose() { return pose; }, get effekte() { return fx; }, get blasen() { return blasen; }, hud, kontext: kx,
    get kulisse() { return kulKey; }, get wachen() { return wach; },
    sprich(id) { const fig = W && F.figur(W, id); if (fig) oeffneFigur(fig); return blatt; }, punkt(id) { const k = kx(), p = allePunkte().find(z => z.id === id), o = p && punktStelle(p, S()), q = p ? o && punktDa(p, o, k) : ((sichtAb = 0), punkteJetzt().find(z => z.p.id === id)); if (q) { sichtAb = 0; oeffnePunkt(q.p, q.x, q.y); } return blatt; } }; // wie ein Tipp: nur, wenn die Stelle gerade da ist
  return api;
}
