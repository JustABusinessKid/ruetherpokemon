// Ibiza-Welt: die Laufzeit. Verbindet Kern, Uhr und Figuren mit der Quest-Ansicht (js/quest/view.js, Weltebene) und der Oberfläche
// (ui.js). Ohne DOM: Die Tests fahren die Welt ohne Ansicht (env.ui fehlt, betritt() bekommt eine Attrappe). Pakete fassen diese Datei nie an.
//
// env = { stand: { get, set } (save.ibiza), persist(), sats: { get, add, take }, team() → [Rüther], karten: { out, <raum>: Mission },
//         orte (orte.gen.js), now() → ms, online: { fach(art), send(art, d), ich() }, startMission(start) , klang({ dumpf }), ui(stage, welt), rng }
import * as K from './kern.js';
import { lage, phaseName, tageslicht, stelle as stelleUhr, setWetter, WT_NAME } from './uhr.js';
import * as F from './figuren.js';

const INK = '#1E2A22', GOLD = '#F2C94C', PAPER = '#F4E8C8', TEAL = '#3FC1B0';
export const karteVon = mission => (mission?.id === 'ibiza-preview' ? 'out' : mission?.id?.startsWith('ibiza-') ? mission.id.slice(6) : null);
const WETTER_NAME = w => (w.flut ? 'Land unter' : w.regen ? 'Regen' : w.aufzug ? 'Es zieht zu' : w.nachflut ? 'Nach der Flut' : 'Sonne');

export function createWelt(env0) {
  // Das Online-Fach kommt als Kopie des ganzen Stands: je Art höchstens alle zwei Sekunden neu holen (die Liegen fragen je Bild)
  const faecher = new Map(), env = { ...env0, online: env0.online && { ...env0.online, fach(art) { const f = faecher.get(art); if (f && echt - f.t < 2000) return f.v; const v = env0.online.fach(art); faecher.set(art, { t: echt, v }); return v; } } };
  const ORTE = env.orte, sauber = new WeakSet(), rng = env.rng || Math.random;
  let W = null, L = lage(env.now()), v = null, ui = null, karteId = 'out', orte = new Set(), ortName = '';
  let blatt = null, ziel = null, akt = null, warte = null, wahr = null, gezeigt = [], punkte = null, punkteStand = -1, sichtP = [], sichtAb = 0;
  let spruchAb = 30_000, sichernAb = 0, zielAb = 0, hudAb = 0, echt = 0, startFig = new Set();

  // ---------- Spielstand ----------
  function S() {
    let s = env.stand.get();
    if (!s || !sauber.has(s)) {
      s = K.cleanStand(s); sauber.add(s); env.stand.set(s);
      for (const p of K.REG.pakete.values()) if (p.erstes && s.einmal[`start:${p.id}`] == null) K.wirke({ ...p.erstes, nie: `start:${p.id}` }, K.kontext(s, L, { env }));
    }
    return s;
  }
  const fuehrer = () => v?.fuehrer() || null;
  const kx = (x = {}) => K.kontext(S(), L, { orte, karte: karteId, team: env.team(), env, rng, zaehle: o => (W ? F.zaehle(W, L, o) : 0),
    nahe: (tags, r) => { const u = fuehrer(); return u && W ? F.nahe(W, L, karteId, u.x, u.y, tags, r)?.def || null : null; },
    besetzt: (ort, platz, i) => (W ? F.besetzt(W, L, ort, platz, i)?.def || null : null), ...x });
  const sichern = () => { const u = fuehrer(); if (u) S().ort = { karte: karteId, x: Math.floor(u.x), y: Math.floor(u.y) }; env.persist?.(); sichernAb = echt + 30_000; };
  // Meldungen aus Wirkungen zeigen (höchstens drei auf einmal), danach Oberfläche nachziehen
  function fertig(k, { nurMeld = false } = {}) {
    const t = k.meld.map(m => m.text).filter(Boolean);
    k.meld.length = 0;
    if (t.length) sag(t.slice(0, 3).join(' · '), 2600);
    if (!nurMeld) ui?.hud(hud());
    return k;
  }
  const sag = (t, ms = 2400) => { if (t) (v?.msg || env.toast || (() => {}))(t, ms); };

  // ---------- Lage, Ort des Spielers ----------
  function ortNeu() {
    const u = fuehrer(), neu = new Set();
    if (u) for (const [id, O] of Object.entries(ORTE)) if (O.map === karteId && (id === karteId || (u.x >= O.rect[0] && u.x < O.rect[2] + 1 && u.y >= O.rect[1] && u.y < O.rect[3] + 1))) neu.add(id);
    const dazu = [...neu].filter(o => !orte.has(o));
    orte = neu;
    const kleinster = [...neu].sort((a, b) => fl(ORTE[a]) - fl(ORTE[b]))[0];
    ortName = kleinster ? ORTE[kleinster].name : karteId === 'out' ? 'Playa Rüther' : '';
    if (dazu.length) { const k = kx(); for (const o of dazu) K.melde('ort', k, o); fertig(k); }
  }
  const fl = O => (O.rect[2] - O.rect[0]) * (O.rect[3] - O.rect[1]);
  function lageNeu(alt) {
    const k = kx();
    for (const id of L.ereignisse) if (!alt.ereignisse.includes(id)) { const E = K.REG.ereignisse.get(id); sag(E.text || E.name, 3600); if (E.tagebuch) K.schreibe(S(), L, E.tagebuch); K.wirke(E.wirkung, k); }
    if (L.thema && L.thema !== alt.thema) { const T = Object.values(K.REG.themen).find(t => t.id === L.thema); sag(T.text || `Heute Abend: ${T.name}`, 3600); }
    if (L.wetter.nachflut && !alt.wetter.nachflut) sag('Das Wasser ist weg. Der Rest nicht.', 3200);
    fertig(k);
  }

  // ---------- Punkte: antippbare Stellen (aus Paketdaten, Startpunkten der Missionen und Plätzen zum Reservieren) ----------
  function allePunkte() {
    if (punkte && punkteStand === K.REG.stand) return punkte;
    const out = [], stelle = (p, i = p.i ?? 0) => {
      const O = ORTE[p.ort];
      if (p.at) return { karte: p.karte || O?.map || 'out', orte: Array.isArray(p.at[0]) ? p.at : [p.at] };
      if (!O) return null;
      const sp = p.platz ? O.spots?.[p.platz] : null;
      return { karte: O.map, orte: [sp?.[i] ? [sp[i][0], sp[i][1]] : [Math.floor((O.rect[0] + O.rect[2]) / 2), Math.floor((O.rect[1] + O.rect[3]) / 2)]] };
    };
    for (const p of K.REG.punkte.values()) { const s = stelle(p); if (s) out.push({ ...p, ...s }); }
    for (const st of K.REG.starts.values()) { if (st.figur) continue; const s = stelle(st); if (s) out.push({ id: `start:${st.id}`, name: st.name, zeichen: 'ausruf', wenn: st.zeige, tun: { mission: st.id }, ...s }); }
    for (const A of K.REG.aktivitaeten.values()) if (A.form === 'platz') (ORTE[A.ort]?.spots?.[A.platz] || []).forEach((sp, i) => out.push({ id: `platz:${A.id}:${i}`, name: A.name, zeichen: 'tuch', klein: true, wenn: A.zeige, tun: { platz: [A.id, i] }, karte: ORTE[A.ort].map, orte: [[sp[0], sp[1]]] }));
    punkteStand = K.REG.stand; startFig = new Set([...K.REG.starts.values()].map(s => s.figur).filter(Boolean));
    return (punkte = out);
  }
  // sichtbare Punkte dieser Karte mit ihrer Stelle von heute (wechselt: true = jeden Urlaubstag eine andere aus at)
  function punkteJetzt() {
    if (echt < sichtAb) return sichtP;
    const k = kx();
    sichtP = allePunkte().filter(p => p.karte === karteId).map(p => { const o = p.orte[p.wechselt ? Math.floor(K.rnd(L.tag, K.hashStr(p.id)) * p.orte.length) : 0]; return { p, x: o[0] + 0.5, y: o[1] + 0.5 }; })
      .filter(q => { k.f = q.p; return K.gilt(q.p.wenn, k); });
    sichtAb = echt + 1000;
    return sichtP;
  }

  // ---------- Blätter: Gespräch, Karte, Tasche, Tagebuch, Album, Aktivität, Mission, Platz ----------
  const zeige = b => { blatt = b; ui?.blatt(b); };
  const zu = () => { if (blatt) { zeige(null); sichern(); } };
  function oeffneRede(quelle, extra = {}) {
    const k = kx({ f: quelle, ...extra }), n = quelle.rede?.length ? K.rede(quelle, k) : null, st = [...K.REG.starts.values()].filter(s => s.figur === quelle.id && K.missionOffen(s.id, k).ok);
    fertig(k);
    zeige({ art: 'rede', name: quelle.name || '', gesicht: quelle.gesicht || null, bild: quelle.bild || null, text: n?.sagt || extra.tut || quelle.text || '…', knoten: n, extra,
      wahl: [...(n?.wahl || []), ...st.map(s => ({ mission: s.id, text: `Mission: ${s.name}` }))] });
  }
  function waehle(i) {
    const b = blatt, o = b?.wahl?.[i];
    if (!o || b.art !== 'rede') return;
    if (o.mission) return missionBlatt(o.mission);
    if (o.aus) return sag(o.grund || 'Geht gerade nicht.');
    const k = kx({ f: b.knoten.quelle, ...b.extra }), r = K.waehle(b.knoten, o.i, k);
    fertig(k);
    if (!r.ok) return sag(r.sagt || 'Geht gerade nicht.');
    const text = [r.sagt, r.weiter?.sagt].filter(Boolean).join(' ');
    if (!text && !r.weiter) { zu(); return r.tun && tun(r.tun, b.knoten.quelle); }
    zeige({ ...b, text, knoten: r.weiter || b.knoten, wahl: r.weiter?.wahl || [], dann: r.tun || null });
  }
  function weiter() { const b = blatt; zu(); if (b?.dann) tun(b.dann, b.knoten?.quelle); }
  function oeffneKarte(id, sagt = '') {
    const m = K.karte(id, kx());
    if (!m) return;
    if (!m.ok) return sag(m.grund);
    zeige({ art: 'karte', id, name: m.K.name, text: sagt || m.K.text || '', ruf: m.ruf, trinkgeld: !!m.K.ruf, posten: m.posten.map(q => ({ id: q.p.id, name: q.p.name, text: q.p.text || '', bild: q.p.bild || null, sats: q.sats, aus: q.aus, grund: q.grund, neu: q.neu })) });
  }
  function bestelle(pid) {
    if (blatt?.art !== 'karte' || warte) return;
    const b = K.bestelle(blatt.id, pid, kx());
    if (!b.ok) return sag(b.grund);
    warte = { id: blatt.id, pid, von: echt, bis: echt + b.warteMs };
    zeige({ art: 'warte', name: blatt.name, text: K.REG.karten.get(blatt.id).warteText || 'Kommt sofort. Also gleich. Also bald.', von: warte.von, bis: warte.bis });
  }
  function serviert() {
    const w = warte, k = kx();
    warte = null;
    const r = K.serviere(w.id, w.pid, k);
    fertig(k);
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
    fertig(k); tasche(); sichern();
  }
  const buch = () => { const s = S(); zeige({ art: 'buch', tag: L.tag, heute: s.buch.filter(e => e.tag === L.tag), gestern: s.buch.filter(e => e.tag === L.tag - 1), werte: [...K.REG.groessen].map(([id, G]) => ({ id, name: G.name, v: Math.round(s.werte[id]) })), zust: hud().zust, ruf: Object.entries(s.ruf) }); };
  function album(sid = null) {
    const s = S(), k = kx();
    if (!sid) return zeige({ art: 'alben', liste: [...K.REG.sammlungen.values()].filter(A => K.gilt(A.wenn, k)).map(A => ({ id: A.id, name: A.name, text: A.text || '', bild: A.bild || null, ...K.albumStand(s, A.id) })) });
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
    zeige({ art: 'akt', id, form: akt.form, name: A.name, text: A.text || '', k: 0, vor: akt.form === 'anstehen' });
  }
  function aktSchritt(dt) {
    const k = kx(), r = K.aktTakt(akt, k, dt), A = K.REG.aktivitaeten.get(akt.id);
    if (blatt?.art === 'akt') ui?.fortschritt(akt.form === 'dauer' ? 1 - akt.rest / (A.min ?? 10) : akt.form === 'anstehen' ? akt.t / akt.ms : akt.sek ? akt.t / (akt.sek * 1000) : 0);
    if (!r.fertig) return;
    akt = null; fertig(k);
    if (blatt?.art === 'akt') zeige(null);
    sag(r.sagt || ({ weg: 'Abgebrochen.', zeit: 'Zu spät.', erwischt: 'Erwischt!' })[r.fertig] || '');
    if (r.tun) tun(r.tun);
    sichern();
  }
  function aktKnopf(was) {
    if (!akt) return zu();
    const k = kx();
    if (was === 'vor' && akt.form === 'anstehen') { const r = K.vordraengeln(akt, k); fertig(k); return sag(r.sagt || (r.gut ? 'Durchgemogelt.' : 'Das hat jemand gesehen. Zurück ans Ende.')); }
    K.aktAbbruch(akt, k); akt = null; fertig(k); zu();
  }
  function platzBlatt(id, i) {
    const A = K.REG.aktivitaeten.get(id), st = K.platzStand(id, i, kx());
    zeige({ art: 'platz', id, i, name: A.name, mein: st.wer === 'ich', frei: !st.wer, bis: st.bis ? K.hhmm(L.min + (st.bis - L.ms) / K.MIN_MS) : '',
      text: st.wer === 'ich' ? 'Deine. Das Handtuch liegt.' : st.wer === 'spieler' ? `Belegt von ${st.name}.` : st.wer === 'figur' ? A.besetzt || `Belegt: ${st.figur.name || 'jemand'}.` : A.text || 'Frei.', knopf: A.knopf || 'Reservieren' });
  }
  function platzKnopf() {
    const b = blatt;
    if (b?.art !== 'platz') return;
    const k = kx(), A = K.REG.aktivitaeten.get(b.id);
    if (b.mein) { delete S().plaetze[K.platzKey(A, b.i)]; if (A.teilen) env.online?.send?.(A.teilen, { p: K.platzKey(A, b.i), bis: 0 }); sag('Freigegeben.'); }
    else { const r = K.reserviere(b.id, b.i, k); fertig(k); sag(r.ok ? A.geschafftText || 'Reserviert.' : r.grund); }
    zu();
  }
  function missionBlatt(id) {
    const m = K.missionOffen(id, kx());
    if (!m.S) return;
    zeige({ art: 'mission', id, name: m.S.name, text: m.ok ? m.S.text || '' : m.grund, ok: m.ok, neu: m.neu, sats: m.ok ? (m.neu ? m.S.sats | 0 : m.S.again ?? Math.round((m.S.sats | 0) * 0.1)) : 0 });
  }
  function missionLos() { const b = blatt; if (b?.art !== 'mission' || !b.ok) return; zeige(null); sichern(); env.startMission?.(K.REG.starts.get(b.id)); }
  // Was eine Stelle, eine Option oder das Ende einer Aktivität auslöst
  function tun(t, quelle = null) {
    if (!t) return;
    if (t.karte) return oeffneKarte(t.karte);
    if (t.aktivitaet) return starteAkt(t.aktivitaet);
    if (t.mission) return missionBlatt(t.mission);
    if (t.platz) return platzBlatt(t.platz[0], t.platz[1]);
    if (t.album) return album(t.album === true ? null : t.album);
    if (t.rede) return oeffneRede({ id: quelle?.id, name: quelle?.name, gesicht: quelle?.gesicht, bild: quelle?.bild, ...(Array.isArray(t.rede) ? { rede: t.rede } : t.rede) });
    const k = kx({ f: quelle });
    K.wirke(t.wirkung, k); fertig(k); sag(typeof t.sagt === 'function' ? t.sagt(k) : t.sagt || ''); sichern();
  }
  const oeffnePunkt = p => (p.rede ? oeffneRede(p) : tun(p.tun, p));
  function oeffneFigur(fig) {
    const p = W && F.stand(W, fig, L);
    oeffneRede(fig.def, { bei: p?.e?.ort || null, tut: p?.e?.tut || null });
  }

  // ---------- Takt ----------
  function takt(dt = 16, paused = false) {
    echt += dt;
    const alt = L;
    L = lage(env.now(), Date.now());
    if (!W || W.stand !== K.REG.stand) W = F.baue(env.karten, ORTE);
    if (L.sig !== alt.sig) lageNeu(alt);
    const s = S(), k = kx();
    ortNeu();
    K.lauf(s, k);
    if (Math.floor(L.min) !== Math.floor(alt.min)) K.melde('minute', k);
    fertig(k, { nurMeld: true });
    if (L.tag !== alt.tag && v) sag(`${WT_NAME[K.WT[L.wt]]}. Ein neuer Urlaubstag.`, 3200);
    if (echt >= hudAb) { hudAb = echt + 500; ui?.hud(hud()); }
    wahr = K.wahrnehmung(s);
    if (v) { v.st.speedMult = wahr.tempo; ui?.sicht(wahr); env.klang?.({ dumpf: wahr.dumpf }); }
    if (paused) return;
    if (akt) aktSchritt(dt);
    if (warte) { if (echt >= warte.bis) serviert(); else ui?.fortschritt((echt - warte.von) / (warte.bis - warte.von)); }
    if (ziel) zielSchritt();
    if (v && echt >= spruchAb) { // ein eigener Rüther sagt, wie es ihm geht
      spruchAb = echt + 45_000 + rng() * 40_000;
      const sp = !blatt && K.spruch(s, kx());
      if (sp) { const i = v.st.units.findIndex(u => u.id === sp.wer); v.sagt(i >= 0 ? i : 0, sp.text, 3200); }
    }
    if (echt >= sichernAb) sichern();
  }
  function zielSchritt() {
    const u = fuehrer();
    if (!u || echt > ziel.bis) { ziel = null; return; }
    const p = ziel.fig ? F.stand(W, ziel.fig, L, { n: 1 }) : ziel;
    if (!p || (ziel.fig && p.karte !== karteId)) { ziel = null; return; }
    if (Math.hypot(p.x - u.x, p.y - u.y) <= 2.3) { const z = ziel; ziel = null; return z.fig ? oeffneFigur(z.fig) : oeffnePunkt(z.p); }
    if (echt >= zielAb) { zielAb = echt + 700; const G = W.N.G[karteId], x = Math.floor(p.x), y = Math.floor(p.y); v.geh(...(G.frei(x, y) ? [x + 0.5, y + 0.5] : [p.zx ?? x, p.zy ?? y].map(c => c + 0.5))); }
  }

  // ---------- Weltebene der Ansicht ----------
  function tipp(tx, ty) {
    if (blatt) { if (blatt.art !== 'akt' && blatt.art !== 'warte') zu(); return true; }
    let best = null, bd = 1.1;
    for (const { fig, p } of gezeigt) { const d = Math.hypot(p.x - tx, p.y - 0.4 - ty); if (d < bd && (fig.def.rede?.length || fig.def.text || p.e?.tut)) { bd = d; best = { fig }; } }
    for (const q of punkteJetzt()) { const d = Math.hypot(q.x - tx, q.y - ty); if (d < bd) { bd = d; best = { p: q.p, x: q.x, y: q.y, zx: Math.floor(q.x), zy: Math.floor(q.y) }; } }
    if (best) { ziel = { ...best, bis: echt + 20_000 }; zielAb = 0; if (best.p) { const z = W.N.G[karteId]; if (z && !z.frei(best.zx, best.zy)) { const f = nahFrei(z, best.zx, best.zy); ziel.zx = f[0]; ziel.zy = f[1]; } } zielSchritt(); return true; }
    ziel = null;
    return wahr?.tipp ? { x: tx + (rng() - 0.5) * 2 * wahr.tipp, y: ty + (rng() - 0.5) * 2 * wahr.tipp } : false; // betrunken tippt man daneben
  }
  const nahFrei = (G, x, y) => { for (let r = 1; r < 5; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (G.frei(x + dx, y + dy)) return [x + dx, y + dy]; return [x, y]; };
  const ZEICHEN = { // kleine Pixel-Zeichen über den Punkten: [Farbe, [x, y, w, h] …] im 9er-Raster
    ausruf: [GOLD, [3, 0, 3, 5], [3, 6, 3, 2]], frage: [PAPER, [2, 0, 5, 2], [5, 2, 2, 2], [3, 4, 3, 1], [3, 6, 3, 2]], glas: ['#9fd0ea', [1, 0, 7, 1], [2, 1, 5, 3], [4, 4, 1, 3], [2, 7, 5, 1]],
    teller: [PAPER, [1, 3, 7, 3], [2, 2, 5, 5]], kamera: [PAPER, [0, 2, 9, 6], [3, 1, 3, 1]], stern: [GOLD, [4, 0, 1, 9], [0, 4, 9, 1], [2, 2, 5, 5]], hand: [PAPER, [2, 0, 5, 6], [3, 6, 3, 2]],
    tuch: ['#3F8EF5', [1, 1, 7, 7]], bett: [PAPER, [0, 4, 9, 3], [0, 2, 3, 2], [0, 7, 1, 2], [8, 7, 1, 2]], lupe: [PAPER, [1, 0, 5, 5], [5, 5, 3, 3]], tuer: ['#c99f68', [2, 0, 5, 9]], dose: [GOLD, [3, 1, 3, 7]], karte: [PAPER, [1, 2, 7, 5]],
  };
  function zeichen(g, name, x, y, t, klein) {
    const Z = ZEICHEN[name] || ZEICHEN.frage, u = klein ? 1 : 2, w = 9 * u, by = Math.round(y - (klein ? 6 : 26) + Math.sin(t / 260 + x) * (klein ? 0 : 2)), bx = Math.round(x - w / 2);
    g.fillStyle = INK; g.fillRect(bx - 2, by - 2, w + 4, w + 4);
    g.fillStyle = name === 'ausruf' ? '#B03B2B' : '#2F6B4F'; g.fillRect(bx - 1, by - 1, w + 2, w + 2);
    g.fillStyle = Z[0]; for (let i = 1; i < Z.length; i++) g.fillRect(bx + Z[i][0] * u, by + Z[i][1] * u, Z[i][2] * u, Z[i][3] * u);
  }
  // Kleidung an den eigenen Rüthern: Overlay um das echte Gesicht (28 px, Mitte x/y), nie ein Ersatz
  function kleidung(g, D, x, y) {
    const z = D.zeichne || {}, c = z.farbe || '#F0D48A', R = (col, a, b, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    if (z.bild) { const im = v.img(`art/${z.bild}.png`); if (im) g.drawImage(im, Math.round(x - 20), Math.round(y - 22), 40, 40); return; }
    if (z.form === 'strohhut') { R(INK, -19, -19, 38, 6); R(c, -18, -18, 36, 4); R(INK, -11, -28, 22, 10); R(c, -10, -27, 20, 9); R('#B03B2B', -10, -21, 20, 2); }
    else if (z.form === 'kappe') { R(INK, -13, -24, 26, 9); R(c, -12, -23, 24, 7); R(INK, 3, -18, 17, 5); R(c, 4, -17, 15, 3); }
    else if (z.form === 'brille') { g.globalAlpha = 0.78; R(INK, -11, -9, 9, 6); R(INK, 2, -9, 9, 6); g.globalAlpha = 1; R(INK, -2, -8, 4, 2); R(c, -10, -8, 3, 1); R(c, 3, -8, 3, 1); }
    else if (z.form === 'hose') { R(INK, -9, 12, 8, 10); R(INK, 1, 12, 8, 10); R(c, -8, 12, 6, 9); R(c, 2, 12, 6, 9); }
    else if (z.form === 'hemd') { R(INK, -15, 9, 30, 6); R(c, -14, 10, 28, 4); R('#FFFFFF', -2, 10, 4, 4); }
    else if (z.form === 'schuhe') { R(INK, -10, 20, 9, 5); R(INK, 1, 20, 9, 5); R(c, -9, 21, 7, 3); R(c, 2, 21, 7, 3); }
  }
  function male(ebene, g, view, t) {
    const TILE = v.TILE, US = v.st.mission.unitScale || 1;
    if (ebene === 'boden') {
      const u = fuehrer(), k = kx();
      for (const q of punkteJetzt()) {
        if (q.x < view.x0 || q.x > view.x1 || q.y < view.y0 || q.y > view.y1) continue;
        if (q.p.klein && (!u || Math.hypot(q.x - u.x, q.y - u.y) > 9)) continue; // Liegen und Co. erst aus der Nähe
        if (q.p.bild) { const im = v.img(`art/${q.p.bild}.png`); if (im) g.drawImage(im, Math.round(q.x * TILE - 14 * US), Math.round(q.y * TILE - 14 * US), 28 * US, 28 * US); }
        if (q.p.tun?.platz) { const st = K.platzStand(q.p.tun.platz[0], q.p.tun.platz[1], k); if (st.wer === 'ich' || st.wer === 'spieler') { g.fillStyle = INK; g.fillRect(q.x * TILE - 7, q.y * TILE - 11, 14, 22); g.fillStyle = st.wer === 'ich' ? TEAL : '#E0634C'; g.fillRect(q.x * TILE - 6, q.y * TILE - 10, 12, 20); continue; } }
        if (!q.p.ohneZeichen) zeichen(g, q.p.zeichen, q.x * TILE, q.y * TILE, t, q.p.klein);
      }
    } else if (ebene === 'figuren') {
      gezeigt = W ? F.sichtbar(W, L, karteId, view) : [];
      gezeigt.sort((a, b) => a.p.y - b.p.y);
      const u = fuehrer(), api = { img: v.img, faceFrame: v.faceFrame };
      for (const { fig, p } of gezeigt) {
        const x = p.x * TILE, y = p.y * TILE + 12;
        F.male(g, fig, p, x, y, t, api, US);
        const nah = u && Math.hypot(p.x - u.x, p.y - u.y) < 7;
        if (nah && fig.def.name && (fig.def.gesicht || fig.def.zeigName)) v.label(x, y - 46 * US, fig.def.name, PAPER, 11);
        if (startFig.has(fig.def.id)) zeichen(g, 'ausruf', x, y - 34 * US, t, false);
      }
    } else if (ebene === 'oben') {
      const s = S(), an = Object.values(s.an).map(id => K.REG.dinge.get(id)).filter(Boolean);
      for (const u of v.st.units) {
        const p = v.upos(u), x = p.x * TILE, y = p.y * TILE - 2;
        g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(US, US);
        if (wahr?.rot && !u.down) { g.fillStyle = `rgba(229,84,60,${(0.4 * wahr.rot).toFixed(2)})`; g.fillRect(-12, -12, 24, 24); }
        for (const D of an) kleidung(g, D, 0, 0);
        if (s.band !== 'ohne') { g.fillStyle = INK; g.fillRect(10, 8, 7, 7); g.fillStyle = s.band === 'gold' ? GOLD : '#3F8EF5'; g.fillRect(11, 9, 5, 5); }
        g.restore();
      }
    }
  }
  // Tageslicht als Schleier (Bildschirmkoordinaten); das Schwanken und die Farben macht die Oberfläche über CSS (ui.sicht)
  function schirm(g, vw, vh) {
    if (karteId !== 'out') return;
    const [r, gr, b, a] = tageslicht(L.min);
    if (a > 0.01) { g.fillStyle = `rgba(${r | 0},${gr | 0},${b | 0},${a.toFixed(3)})`; g.fillRect(0, 0, vw, vh); }
  }
  function hud() {
    const s = S();
    return { zeit: L.zeit, tag: WT_NAME[K.WT[L.wt]], phase: phaseName(L.phase), thema: Object.values(K.REG.themen).find(t => t.id === L.thema)?.name || '', wetter: WETTER_NAME(L.wetter), ort: ortName,
      zust: K.aktivVon(s).map(id => ({ id, name: K.REG.zustaende.get(id).name, art: K.REG.zustaende.get(id).art || '' })), akt: akt ? K.REG.aktivitaeten.get(akt.id).name : '', band: s.band };
  }
  // Die Ansicht meldet eine Ibiza-Karte: Weltebene für diese Karte (null = keine Ibiza-Karte)
  function betritt(st, view) {
    const id = karteVon(st.mission);
    if (!id || !env.karten[id]) return null; // nur die Karten der Welt, keine Mission
    v = view; karteId = id; ziel = null; gezeigt = []; sichtAb = 0; orte = new Set();
    for (const f of K.REG.figuren.values()) { if (f.gesicht) v.loadImg?.(`sprites/${f.gesicht}.png`); if (f.bild) v.loadImg?.(`art/${f.bild}.png`); }
    for (const D of [...K.REG.dinge.values(), ...K.REG.punkte.values()]) for (const b of [D.zeichne?.bild, D.bild]) if (b) v.loadImg?.(`art/${b}.png`);
    ui ||= env.ui?.(view.stage, api) || null;
    ui?.an(view.el);
    takt(0, true);
    ui?.hud(hud());
    return { takt, male, schirm, tipp, verlaesst() { sichern(); ui?.aus(); env.klang?.({ dumpf: 0 }); if (v === view) v = null; } };
  }
  // Tür: darf die Reisegruppe in diesen Raum? (Öffnungszeiten, Bändchen, Dresscode, Zustand)
  function darfDurch(target) {
    if (!ORTE[target] && !K.REG.orte.has(target)) return true;
    const z = K.zugang(target, kx());
    if (!z.ok) sag(z.grund, 3000);
    return z.ok;
  }
  function missionEnde(id, summary) { const k = kx(), r = K.missionEnde(id, summary, k); fertig(k); env.persist?.(); return r; }
  // Zum Testen stellen: { zeit: '18:30', tag: 'sa', wetter: 'regen', werte: { pegel: 70 }, gib: { dosenbier: 3 }, band: 'gold', flag: {…}, neu: true }
  function stelle(x = {}) {
    if (x.neu) env.stand.set(null);
    if (x.zeit != null || x.tag != null || x.versatz != null) stelleUhr(x, env.now());
    if ('wetter' in x) setWetter(x.wetter);
    takt(0, true); // neue Lage: Ansagen, Tageswechsel, die übersprungene Zeit vergeht (höchstens vier Stunden)
    const s = S();
    for (const [g, w] of Object.entries(x.werte || {})) if (K.REG.groessen.has(g)) { s.werte[g] = +w; s.heute.max[g] = Math.max(s.heute.max[g] || 0, +w); }
    K.wirke({ ...(x.gib && { gib: x.gib }), ...(x.band && { band: x.band }), ...(x.flag && { flag: x.flag }) }, K.kontext(s, L));
    K.aktive(s, kx()); wahr = K.wahrnehmung(s); ui?.hud(hud());
    return L;
  }
  const api = { betritt, darfDurch, missionEnde, stelle, takt, tipp, waehle, weiter, zu, oeffneKarte, bestelle, trinkgeld, tasche, benutze, buch, album, starteAkt, aktKnopf, platzKnopf, missionLos, tun,
    get blatt() { return blatt; }, get lage() { return L; }, get stand() { return S(); }, get figuren() { return W; }, get akt() { return akt; }, get warte() { return warte; }, hud, kontext: kx,
    sprich(id) { const fig = W && F.figur(W, id); if (fig) oeffneFigur(fig); return blatt; }, punkt(id) { const p = allePunkte().find(q => q.id === id); if (p && K.gilt(p.wenn, kx({ f: p }))) oeffnePunkt(p); return blatt; } }; // wie ein Tipp: nur, wenn die Stelle gerade da ist
  return api;
}
