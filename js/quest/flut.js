// >>> ibiza:missionen  Warum: „Land unter in der Lobby“, „Lobby-Rafting“ und „Abreise“ brauchen Wasser in Innenräumen, das in der
// Engine rechnet (Pegel, Waten, Treibgut, Strömung) und nicht nur gezeichnet ist. Dazu die Bausteine, die sonst keine Mission hatte:
// Tore einer Rennstrecke, schwere Last zu mehreren, gemeinsam anpacken, Halteschalter, Sturmböen, Charter-Haunebu. Alles über Missionsdaten,
// ohne sie ändert sich nichts. engine.js und view.js rufen von hier; ohne DOM auf oberster Ebene, Zeiten in ms, Maße in Feldern.
//
// mission.flut = {
//   hoehe: { grund: 0.3, rau: 0.04, punkte: [[x, y, r, dh], …] }   Bodenhöhe 0..1 je Feld: Grund, weiche Hügel und Senken (r = Radius)
//        | { x, y, reihen: ['0A…', …] }                            oder fertig je Feld (64 Stufen, HOEHE; '#' = fest), Ecke links oben bei x, y
//   start, rate (Pegel je Minute), plan: [[ab ms, rate], …], hoechst, tiefst, ende: Pegel, bei dem es vorbei ist (Grund 'flut'),
//   welle: 0.1            Phase b von mission.takt hebt den Pegel um so viel (Schwall; die Takt-Leiste zeigt ihn an)
//   boot: 0.05            Fahrzeug (mission.vehicle): fährt nur, wo es so tief ist, sonst aufgelaufen
//   tief: 0.3, tiefMal    ab dieser Tiefe schwimmt man (langsamer)
//   strom: [{ r: [x0, y0, x1, y1], v: [vx, vy] }]   Strömung: mit ihr schneller, gegen sie langsamer
//   tempo: { viktor: 0.8 }   wer im Wasser anders vorankommt
//   stufen: [{ ab: 0.35, text, dunkel }]   Ansage beim Erreichen, dunkel = Stromausfall
//   rest: { ch: 'k', wohin: 'w' }   so viele Sachen k müssen übrig bleiben, dass w noch voll wird, sonst gescheitert (Grund 'verlust')
//   feld: 'pfad/flood.png'   Bild der Höhen (Außenkarte), sonst wird es aus hoehe gerechnet
//   wetter: { rain, dark, storm } }   auch ohne Flut als mission.wetter; mission.frei = Innenkarte unter freiem Himmel (Dach)
// Legende: gross: 90 (Bildgröße) · anker: true (erledigt: hält im Sturm fest) · fertig: 'bild' (danach), licht: true (leuchtet dann) · verschwindet: true (danach weg) · flut: { rate: -0.04 } (wirkt, solange benutzt), { sofort: -0.08 } · leck: true (Wasser sprudelt, bis es dicht ist)
//   treibt: { tempo, wege: [[[x, y], …], …], ende: 'kreis' | 'weg' | 'bleibt', sperre: 't', nach: [[x, y], …] }   treibt auf dem Weg, der an seinem Feld beginnt; 'weg' = am Ende verloren, außer sperre ist erledigt; nach statt wege = treibt zur nächsten dieser Stellen
//   nach: 'kb', nachText (erst wenn alle k und b erledigt sind) · zu: 5, zuText (so viele müssen dabeistehen) · tor: { felder: [[x, y], …], r } (offen, solange jemand am Schalter steht) · resetbar: true
// Sachen: last: { r, mal: [allein, zu zweit, …], schwimmt }   Gegner: nurSachen: ['hotel'] (confiscate nur dafür) · tore: true (fährt die Strecke), koeder: ms (hält beim Köder an), resetMax: 3 (so oft macht er rückgängig)
//   vol: 14 (Platz im Koffer) · packt: true (nimmt alles mit vol) · runden: [2, 3] (nur in diesen Rennrunden da)
// mission.koffer = { ch, platz: 104, je: 14, ziel: 170, ruhe: 3500, zu: 3000, stur: { viktor: 'Spruch' } }, objective { type: 'koffer' }:
//   Mehr als platz passt nur hinein, wenn jemand daraufsitzt (danebensteht, Hände frei, nichts vor): je Rüther je Prozent. Wer noch nichts Eigenes
//   (only) darin hat, setzt sich nicht. Zu voll länger als ruhe: Das Kleinste, das reicht, springt heraus. Ab ziel und ausgehalten für zu ms ist er zu.
// mission.objective { type: 'tore', tore: [[x0, y0, x1, y1], …], runden } · mission.boeen { a, b, warn, v: [vx, vy], lee } · mission.haunebu { kommt } · mission.antritt [x, y] · mission.wegweiser: true (Pfeile am Rand)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mitte = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), auf = (st, x, y) => Math.floor(y) * st.w + Math.floor(x);
export const HOEHE = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-', FEST = 2;

// ---------- Boden und Pegel ----------
export function hoehen(st, H) {
  const h = new Float32Array(st.w * st.h).fill(FEST);
  for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
    const i = y * st.w + x;
    if (st.tiles[i] === '#') continue;
    if (H.reihen) { const k = HOEHE.indexOf(H.reihen[y - H.y]?.[x - H.x] ?? '#'); if (k >= 0) h[i] = k / 63; continue; }
    let v = (H.grund ?? 0.3) + (H.rau ?? 0.03) * (Math.sin(x * 1.3 + y * 0.7) + Math.sin(x * 0.45 - y * 1.1 + 2)) / 2;
    for (const [px, py, r, dh] of H.punkte || []) { const k = 1 - Math.hypot(x - px, y - py) / r; if (k > 0) v += dh * k * k * (3 - 2 * k); }
    h[i] = clamp(v, 0, 1);
  }
  return h;
}
export const tiefe = (st, x, y) => (st.flut ? st.flut.pegel - st.flut.h[auf(st, x, y)] : 0);
export const flutTrocken = (st, i) => st.flut.boot > 0 && st.flut.pegel - st.flut.h[i] < st.flut.boot;

export function flutStart(st) {
  const M = st.mission, F = M.flut, O = M.objective;
  if (F) {
    st.flut = { basis: F.start ?? 0, pegel: F.start ?? 0, sog: 0, stufe: 0, boot: M.vehicle ? F.boot || 0 : 0, h: hoehen(st, F.hoehe) };
    for (const u of st.units) u.wade = 0;
  }
  for (const o of st.objs) {
    const D = o.kind === 'obj' ? st.legend[o.ch] : null, T = D?.treibt;
    if (!T) continue;
    st.tiles[o.y * st.w + o.x] = '.'; // schwimmt: man läuft darunter durch
    o.bahn = T.wege?.find(w => w[0][0] === o.x && w[0][1] === o.y) || [[o.x, o.y]]; o.wi = 1;
  }
  const at = M.antritt; // Start woanders als auf der Plattform (Dach: dort landet die Haunebu)
  if (at) st.units.forEach((u, k) => { const x = at[0] + (k % 3) + 0.5, y = at[1] + Math.floor(k / 3) + 0.5; Object.assign(u, { x, y, tile: auf(st, x, y), goal: { x: Math.floor(x), y: Math.floor(y) }, start: { x, y } }); });
  if (M.koffer) { st.koffer = { inhalt: [], voll: 0, halt: 0, grenze: M.koffer.platz, ueber: 0, zu: 0, fertig: false, stur: {} }; st.objective.total = st.objective.min = M.koffer.ziel; }
  if (O.type === 'tore') { st.tor = 0; st.objective.total = st.objective.min = strecke(st).length; }
}

export function flutStep(st, dt, ev, A) {
  const M = st.mission, F = M.flut, S = st.flut;
  if (S) {
    let rate = F.rate || 0;
    for (const [ab, r] of F.plan || []) if (st.time >= ab) rate = r;
    for (const o of st.objs) { const q = o.kind === 'obj' && o.count ? st.legend[o.ch].flut?.rate : 0; if (q) rate += q * o.count; }
    const zug = Math.sign(S.sog) * Math.min(Math.abs(S.sog), 0.03 * dt / 1000); // sofort heißt: in ein paar Sekunden, damit man es sinken sieht
    S.sog -= zug; S.basis = clamp(S.basis + rate * dt / 60_000 + zug, F.tiefst ?? 0, F.hoechst ?? 1); S.rate = rate;
    const K = M.takt, ph = K ? (st.time + (K.offset || 0)) % (K.a + K.b) - K.a : -1;
    S.pegel = S.basis + (F.welle && ph > 0 ? F.welle * Math.sin(Math.PI * ph / K.b) : 0);
    for (const u of st.units) u.wade = S.boot ? 0 : clamp(tiefe(st, u.x, u.y) / 0.25);
    const R = st.tor != null ? rundeInfo(st) : null;
    if (R?.pegel != null) S.basis += Math.sign(R.pegel - S.basis) * Math.min(Math.abs(R.pegel - S.basis), 0.02 * dt / 1000); // neue Runde, neuer Wasserstand
    const n = F.stufen?.[S.stufe];
    if (n && S.basis >= n.ab) { S.stufe++; if (n.dunkel) st.dark = true; ev.push({ type: 'flutStufe', text: n.text, dunkel: !!n.dunkel }); }
    if (F.ende && S.basis >= F.ende) return A.end(st, 'fail', 'flut', ev);
    if (S.boot) for (const u of st.units) if (u.soll && !u.path.length && !u.intent && st.time >= (u.sollAb || 0)) { // aufgelaufen: weiter, sobald das Wasser wiederkommt
      u.sollAb = st.time + 400;
      const p = A.pathTo(st, u, u.soll.x, u.soll.y);
      if (p?.length) { u.path = p; u.goal = u.soll; u.soll = null; }
    }
  }
  treibt(st, dt, ev, A);
  if (st.over) return;
  schalter(st, ev);
  if (st.koffer) kofferStep(st, dt, ev, A);
  if (M.objective.type === 'tore') for (const u of st.units) if (st.tor < st.objective.total && inTor(torAt(st, st.tor), u)) {
    const vor = runde(st); st.tor++;
    ev.push({ type: 'tor', unit: u.i, n: st.tor, von: st.objective.total, x: u.x, y: u.y });
    if (st.tor < st.objective.total && runde(st) !== vor) { const R = rundeInfo(st); ev.push({ type: 'runde', n: runde(st) + 1, von: strecke(st).at(-1).r + 1, text: R?.text || '' }); if (R) st.dark = !!(R.dunkel || M.dark); }
  }
  if (st.haunebu && !st.haunebu.da0 && st.time >= st.haunebu.da) { // gelandet: Wind weg, alle anderen staunen; jetzt muss man nur noch einsteigen
    st.haunebu.da0 = true; st.boe = null;
    for (const e of st.enemies) { e.calmUntil = Infinity; if (e.state === 'suspicious' || e.state === 'talk') Object.assign(e, { state: 'patrol', suspicion: 0, path: [], goal: null, until: 0 }); }
    for (const u of st.units) if (u.held) u.held.until = Math.min(u.held.until, st.time);
    ev.push({ type: 'gelandet' });
  }
  if (M.boeen && !st.haunebu?.da0) boeen(st, dt, ev, A);
  if (M.haunebu && !st.haunebu && st.objective.done >= st.objective.min && st.objective.done > 0) { st.haunebu = { ab: st.time, da: st.time + M.haunebu.kommt }; ev.push({ type: 'haunebu', ms: M.haunebu.kommt }); }
}
export const haunebuDa = st => !st.mission.haunebu || (!!st.haunebu && st.time >= st.haunebu.da);

// ---------- Treibgut ----------
function treibt(st, dt, ev, A) {
  let da = false;
  for (const o of st.objs) {
    if (!o.bahn) continue;
    da = true;
    const T = st.legend[o.ch].treibt;
    o.vx = o.vy = 0;
    if (T.nach && o.wi >= o.bahn.length && !o.count && !o.angekommen && tiefe(st, o.x + 0.5, o.y + 0.5) >= 0.05) { // jetzt schwimmt es: Weg zur nächsten Sammelstelle
      const x = Math.floor(o.x), y = Math.floor(o.y), [n] = [...T.nach].sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y));
      o.angekommen = true; o.bahn = [[x, y], ...(A.pathTo(st, { x: x + 0.5, y: y + 0.5, type: 'ding', opt: {} }, n[0], n[1]) || []).map(q => [q.x, q.y])]; o.wi = 1;
    }
    if (o.count || o.verloren || o.wi >= o.bahn.length || tiefe(st, o.x + 0.5, o.y + 0.5) < 0.05 || st.units.some(u => u.busy?.obj === o.id)) continue;
    let left = (T.tempo ?? 0.3) * dt / 1000;
    while (left > 0 && o.wi < o.bahn.length) {
      const [tx, ty] = o.bahn[o.wi], dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy);
      if (d <= left) { o.x = tx; o.y = ty; left -= d; if (++o.wi >= o.bahn.length && T.ende === 'kreis') o.wi = 0; } else { o.x += dx / d * left; o.y += dy / d * left; o.vx = dx / d; o.vy = dy / d; left = 0; }
    }
    if (o.wi >= o.bahn.length && T.ende === 'weg' && !st.objs.some(q => q.ch === T.sperre && q.done)) { o.verloren = o.done = true; ev.push({ type: 'verloren', obj: o.id, x: o.x + 0.5, y: o.y + 0.5, text: st.legend[o.ch].verloren || 'Weg.' }); }
  }
  const R = st.mission.flut?.rest;
  if (!da || !R) return;
  const offen = st.objs.filter(o => o.ch === R.ch && !o.verloren && !o.count).length + st.units.filter(u => u.thing === st.legend[R.ch].gives).length;
  const fehlt = st.objs.filter(o => o.ch === R.wohin).reduce((s, o) => s + (st.legend[R.wohin].n ?? 1) - o.count, 0);
  if (offen < fehlt) A.end(st, 'fail', 'verlust', ev);
}
// Getragenes Treibgut fällt dort ins Wasser, wo der Träger steht, und treibt von der nächsten Stelle seines Wegs weiter
export function treibtLos(st, u, o) {
  if (!o?.bahn) return;
  o.x = Math.floor(u.x); o.y = Math.floor(u.y);
  let best = 0; o.bahn.forEach(([x, y], k) => { if (Math.hypot(x - o.x, y - o.y) < Math.hypot(o.bahn[best][0] - o.x, o.bahn[best][1] - o.y)) best = k; });
  o.wi = best;
}
export const unsichtbar = (st, o) => (!!o.bahn && (o.verloren || o.count > 0)) || (!!st.legend[o.ch]?.runden && !st.legend[o.ch].runden.includes(runde(st))) || (o.done && !!st.legend[o.ch]?.verschwindet); // aufgesammelt, weggetrieben, abgeräumt

// ---------- Tempo: Waten, Schwimmen, Strömung, Last ----------
export const stroeme = st => (st.tor != null && rundeInfo(st)?.strom) || st.mission.flut?.strom || [];
export const stromAt = (st, x, y) => stroeme(st).find(s => x >= s.r[0] && y >= s.r[1] && x < s.r[2] + 1 && y < s.r[3] + 1)?.v || null;
function mitStrom(st, e) {
  const v = e.path?.length ? stromAt(st, e.x, e.y) : null;
  if (!v) return 1;
  const p = e.path[0], dx = p.x + 0.5 - e.x, dy = p.y + 0.5 - e.y, d = Math.hypot(dx, dy) || 1;
  return clamp(1 + (dx * v[0] + dy * v[1]) / d, 0.4, 2.2);
}
const last = (st, u) => (u.thing ? st.things[u.thing]?.last : null) || null;
function lastMal(st, u, L) {
  const n = st.units.filter(x => x !== u && !x.down && !x.held && dist(x, u) <= (L.r ?? 2.2)).length;
  const k = L.mal[Math.min(n, L.mal.length - 1)];
  return L.schwimmt && tiefe(st, u.x, u.y) >= 0.12 ? Math.max(k, L.schwimmt) : k;
}
// roh = Tempo ohne diese Bausteine (engine.js speedOf)
export function flutTempo(st, u, roh) {
  let v = roh(st, u);
  if (st.flut) {
    const F = st.mission.flut;
    if (u.wade > 0.1) v *= F.tempo?.[u.id] ?? 1;
    if (F.tief && !st.flut.boot && tiefe(st, u.x, u.y) >= F.tief) v *= F.tiefMal ?? 0.7;
    v *= mitStrom(st, u);
  }
  const L = last(st, u);
  if (L) return v * lastMal(st, u, L);
  // Wer neben einem Träger mit demselben Ziel läuft, bleibt bei ihm: Sonst liefen die Helfer voraus und der Koffer würde schwer
  for (const c of st.units) { const Q = c !== u && last(st, c); if (Q && u.goal && c.goal && c.path.length && dist(c, u) <= (Q.r ?? 2.2) && dist(c.goal, u.goal) <= 3.5) v = Math.min(v, Math.max(0.4, flutTempo(st, c, roh) * (u.path.length > c.path.length ? 1.25 : 0.95))); }
  return v;
}
export const gegnerTempo = (st, e, flying) => (!st.flut || flying ? 1 : e.opt.tore ? mitStrom(st, e) : 1 - 0.35 * clamp(tiefe(st, e.x, e.y) / 0.25));
export const traegtLast = (st, u) => !!last(st, u);
// mission.wegweiser: true → was gerade dran ist und am Bildrand gezeigt wird, wenn es außerhalb liegt: die schwere Last (liegend oder beim Träger),
// Ziele, deren Sache schon jemand trägt, und Quellen, deren Sache noch gebraucht wird. [{ x, y, art, haupt }]
export function wegweiser(st) {
  if (st.regie?.spur) { const o = st.regie.ziel; return o ? [{ x: o.x + 0.5, y: o.y + 0.5, art: o.art || st.legend[o.ch]?.art || st.objective.art || 'q-aushang', haupt: true }] : []; } // Führung in Schritten (schritte.js)
  if (!st.mission.wegweiser) return [];
  const L = st.legend, out = [], hat = n => st.units.some(u => u.thing === n), braucht = n => st.objs.some(q => q.kind === 'obj' && L[q.ch].needs === n && !q.done && useAll(L[q.ch]));
  for (const u of st.units) if (last(st, u)) out.push({ x: u.x, y: u.y, art: st.things[u.thing].art, haupt: true });
  const da = new Set();
  for (const o of st.objs) {
    const D = o.kind === 'obj' ? L[o.ch] : null;
    if (!D || da.has(o.ch) || o.done || !vorher(st, D) || !(D.needs ? hat(D.needs) : D.gives && D.kind !== 'search' && !hat(D.gives) && braucht(D.gives) && !D.treibt)) continue;
    da.add(o.ch); out.push({ x: o.x + 0.5, y: o.y + 0.5, art: D.art, haupt: !!(st.things[D.gives]?.last || st.things[D.needs]?.last) });
  }
  return out;
}
const useAll = D => D.goal || D.gives;
export const helfer = (st, u) => { const L = last(st, u); return L ? { n: 1 + st.units.filter(x => x !== u && !x.down && !x.held && dist(x, u) <= (L.r ?? 2.2)).length, von: L.mal.length, schwimmt: !!L.schwimmt && tiefe(st, u.x, u.y) >= 0.12 } : null; };

// ---------- Der Koffer: 70 Prozent mehr ----------
const eigen = (st, ch) => [].concat(st.legend[ch].only || []);
export const sitztDrauf = (st, u) => !u.down && !u.thing && !u.busy && !u.intent && !u.path.length && st.objs.some(o => o.ch === st.mission.koffer.ch && dist(u, mitte(o)) <= 1.7);
export const hatWasDrin = (st, u) => st.koffer.inhalt.some(id => eigen(st, st.objs[id].ch).includes(u.id));
export const kofferVoll = st => st.koffer.inhalt.reduce((s, id) => s + st.legend[st.objs[id].ch].vol, 0);
export function packen(st, u, ev) {
  const o = st.objs[u.thingFrom];
  st.koffer.inhalt.push(o.id); st.koffer.voll = kofferVoll(st);
  u.thing = null; u.thingFrom = -1;
  ev.push({ type: 'gepackt', unit: u.i, vol: st.legend[o.ch].vol, voll: st.koffer.voll });
}
function kofferStep(st, dt, ev, A) {
  const K = st.koffer, M = st.mission.koffer, k = st.objs.find(o => o.ch === M.ch);
  const drauf = st.units.filter(u => sitztDrauf(st, u)), halt = drauf.filter(u => hatWasDrin(st, u));
  for (const u of drauf) if (!halt.includes(u) && K.voll > 0 && st.time >= (K.stur[u.i] || 0)) { K.stur[u.i] = st.time + 9000; ev.push({ type: 'stur', unit: u.i, text: M.stur?.[u.id] || 'Da ist nichts von mir drin.' }); }
  K.halt = halt.length; K.grenze = M.platz + M.je * K.halt;
  K.ueber = K.voll > K.grenze ? K.ueber + dt : Math.max(0, K.ueber - 2 * dt);
  if (K.ueber >= M.ruhe) { // springt heraus: das Kleinste, das reicht (sonst das Größte), landet ein paar Felder weiter. Immer das Letzte: Dann bliebe ein Schwan für immer drin, und 168 wären nie zu schaffen
    const vol = id => st.legend[st.objs[id].ch].vol, l = K.inhalt.map((id, i) => ({ id, i, v: vol(id) })).sort((a, b) => (a.v >= K.voll - K.grenze ? a.v : 1e3 - a.v) - (b.v >= K.voll - K.grenze ? b.v : 1e3 - b.v) || b.i - a.i)[0];
    const o = st.objs[K.inhalt.splice(l.i, 1)[0]], wo = [];
    for (let y = k.y - 6; y <= k.y + 6; y++) for (let x = k.x - 6; x <= k.x + 6; x++) { const d = Math.hypot(x - k.x, y - k.y); if (d >= 2.5 && d <= 6 && st.walk.has(st.tiles[y * st.w + x]) && x >= 0 && x < st.w) wo.push([x, y]); }
    const weg = wo.filter(([x, y]) => A.pathTo(st, { x: k.x + 0.5, y: k.y - 0.5, type: 'ding', opt: {} }, x, y)), [x, y] = (weg.length ? weg : wo)[Math.floor(st.rng() * (weg.length || wo.length))];
    Object.assign(o, { x, y, count: 0, done: false, free: false, bahn: [[x, y]], wi: 1, angekommen: true });
    K.voll = kofferVoll(st); K.ueber = M.ruhe - 1300;
    ev.push({ type: 'springt', obj: o.id, x: k.x + 0.5, y: k.y + 0.5, tx: x + 0.5, ty: y + 0.5, art: st.legend[o.ch].art, wer: st.units.find(u => eigen(st, o.ch).includes(u.id))?.i ?? null });
  }
  K.zu = K.voll >= M.ziel && K.voll <= K.grenze ? K.zu + dt : 0;
  if (K.zu >= M.zu) K.fertig = true;
}

// ---------- gemeinsam anpacken, Halteschalter ----------
export const vorher = (st, D) => !D.nach || st.objs.every(q => !q.ch || !D.nach.includes(q.ch) || q.done);
export const dabei = (st, o) => st.units.filter(u => !u.down && !u.held && dist(u, mitte(o)) <= 2.9).length;
function schalter(st, ev) {
  for (const ch of Object.keys(st.legend)) { // alle Schalter mit demselben Zeichen gehören zu einem Tor
    const T = st.legend[ch].tor, alle = T ? st.objs.filter(q => q.ch === ch) : [], o = alle[0];
    if (!o) continue;
    const an = alle.some(q => st.units.some(u => !u.down && dist(u, mitte(q)) <= (T.r ?? 1.5))) || [...st.units, ...st.enemies].some(e => T.felder.some(([x, y]) => Math.floor(e.x) === x && Math.floor(e.y) === y));
    if (o.auf === an) continue;
    const erst = o.auf === undefined;
    for (const q of alle) q.auf = an;
    for (const [x, y] of T.felder) st.tiles[y * st.w + x] = an ? '.' : '#';
    st.paths.clear();
    if (!erst) ev.push({ type: 'schalter', obj: o.id, an, x: o.x + 0.5, y: o.y + 0.5, felder: T.felder });
  }
}

// ---------- Tore ----------
// objective.runden: Zahl (jede Runde gleich, objective.tore) oder Liste [{ name, text, tore, pegel, strom, dunkel }]: Jede Runde hat eigene Tore und
// eigenes Wasser. Maßgeblich ist die Runde des Spielers, nicht die Uhr: Zwei Spieler im Rennen finden dieselben Runden vor.
export const strecke = st => (st.mission.objective.strecke ||= typeof st.mission.objective.runden === 'object' ? st.mission.objective.runden.flatMap((r, i) => r.tore.map(t => ({ t, r: i }))) : Array.from({ length: st.mission.objective.runden || 1 }, (_, i) => st.mission.objective.tore.map(t => ({ t, r: i }))).flat());
export const torAt = (st, n) => strecke(st)[Math.min(n, strecke(st).length - 1)].t;
export const runde = st => (st.mission.objective.type === 'tore' ? strecke(st)[Math.min(st.tor, strecke(st).length - 1)].r : -1);
const rundeInfo = st => (typeof st.mission.objective.runden === 'object' ? st.mission.objective.runden[runde(st)] : null);
const inTor = ([x0, y0, x1, y1], e) => e.x >= x0 && e.y >= y0 && e.x < x1 + 1 && e.y < y1 + 1;
export function torLauf(st, e, dt, ev, A) {
  const alle = st.objective.total;
  e.tor ??= 0;
  if (inTor(torAt(st, e.tor), e) && ++e.tor >= alle) return A.end(st, 'fail', 'race', ev);
  if (st.time < e.freeUntil) return; // gerade abgelenkt
  const [x0, y0, x1, y1] = torAt(st, e.tor);
  if ((!e.path.length || e.zielTor !== e.tor) && st.time >= e.repathAt) {
    e.repathAt = st.time + 300; e.zielTor = e.tor;
    for (const [x, y] of [[(x0 + x1) >> 1, (y0 + y1) >> 1], [x0, y0], [x1, y1]]) { const p = A.pathTo(st, e, x, y); if (p?.length) { e.path = p; break; } }
  }
  if (e.path.length && !A.walkable(st)(e.path[0].x, e.path[0].y)) { e.path = []; return; }
  if (e.path.length) A.walk(e, A.tempo(st, e), dt);
}
// Geworfenes Dosenbier: Wer koeder hat und nah genug vorbeifährt, hält an und fischt
export function koeder(st, p, ev, A) {
  for (const e of st.enemies) if (e.opt.koeder && dist(e, p) <= (p.r ?? 4) && st.time >= e.freeUntil) {
    e.freeUntil = st.time + e.opt.koeder; e.path = [];
    ev.push({ type: 'koeder', enemy: e.i, ms: e.opt.koeder, x: e.x, y: e.y, say: A.line(st, e, 'koeder') || 'Beer!' });
  }
}

// ---------- Sturmböen (Dach) ----------
// a ms Ruhe, b ms Bö in Richtung v (Felder/s). Sicher ist, wer etwas Festes im Windschatten hat (bis lee Felder gegen den Wind) oder an der schweren Last steht.
export function imLee(st, u) {
  const B = st.mission.boeen, l = Math.hypot(...B.v), sx = -B.v[0] / l, sy = -B.v[1] / l;
  if (st.units.some(c => last(st, c) && dist(c, u) <= 2.2) || st.objs.some(o => o.done && st.legend[o.ch]?.anker && dist(mitte(o), u) <= 3.2)) return true;
  for (let k = 1; k <= (B.lee ?? 2); k++) if (!st.walk.has(st.tiles[auf(st, u.x + sx * k, u.y + sy * k)])) return true;
  return false;
}
function boeen(st, dt, ev, A) {
  const B = st.mission.boeen, ph = (st.time + (B.offset || 0)) % (B.a + B.b), an = ph >= B.a, warn = !an && ph >= B.a - (B.warn ?? 1500);
  if (warn && st.boe !== 'warn') { st.boe = 'warn'; ev.push({ type: 'boe', art: 'warn' }); }
  if (an && st.boe !== 'an') { st.boe = 'an'; ev.push({ type: 'boe', art: 'an', v: B.v, ms: B.b }); }
  if (!an && !warn && st.boe) { st.boe = null; ev.push({ type: 'boe', art: 'aus' }); }
  if (!an) return;
  for (const u of st.units) {
    if (u.down || imLee(st, u)) continue;
    const nx = u.x + B.v[0] * dt / 1000, ny = u.y + B.v[1] * dt / 1000, was = auf(st, u.x, u.y);
    if (u.busy) A.cancelBusy(u, 'boe', ev);
    if (!A.walkable(st)(Math.floor(nx), Math.floor(ny))) continue;
    u.x = nx; u.y = ny;
    if (auf(st, nx, ny) !== was && u.path.length) A.reroute(st, u);
  }
}

// ====================== Bild (view.js) ======================
// Höhenfeld für ibiza-weather.js setField, aus denselben Höhen wie die Engine: zwei Zellen je Feld, dazwischen glättet heightAt
export function flutFeld(st, TILE, hoehe = st.flut.h) {
  const w = st.w * 2, h = st.h * 2, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = hoehe[(y >> 1) * st.w + (x >> 1)]; d[y * w + x] = v >= FEST || !x || !y || x === w - 1 || y === h - 1 /* Türen am Kartenrand: sonst liefe das Wasser im Bild aus dem Haus */ ? 255 : Math.min(254, Math.round(v * 254)); }
  return { url: `flut:${st.mission.id}:${st.variantId}`, w, h, d, k: TILE / 2 };
}
// Freie Welt: mission.flutWelt = { hoehe (wie flut.hoehe), ab, mal } an einer Innenkarte. Nur Bild und Waten, keine Regeln: Der Pegel innen folgt dem
// Pegel draußen, sobald der über ab steht. null = diese Karte läuft nicht voll.
export const weltPegel = (M, level) => (M?.flutWelt ? clamp((level - M.flutWelt.ab) * M.flutWelt.mal) : null);
const TROCKEN = Object.freeze({ phase: 'flut', rain: 0, level: 0, dark: 0, sun: 0, storm: 0 });
export const missionsWetter = st => (st?.flut || st?.mission.wetter ? { ...TROCKEN, ...(st.mission.flut?.wetter || st.mission.wetter), level: st.flut?.pegel || 0 } : null);

// Unter den Figuren: Lecks sprudeln, Strömung zieht sichtbar, Tore. t = echte Zeit, v = Ausschnitt in Feldern
export function flutMale(g, st, v, t, TILE) {
  const px = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (const s of stroeme(st)) { // Pfeile aus Schaum treiben mit der Strömung
    const l = Math.hypot(...s.v), ux = s.v[0] / l, uy = s.v[1] / l;
    for (let y = Math.max(s.r[1], Math.floor(v.y0)); y <= Math.min(s.r[3], v.y1); y++) for (let x = Math.max(s.r[0], Math.floor(v.x0)); x <= Math.min(s.r[2], v.x1); x++) {
      if ((x * 7 + y * 13) % 5 > 1 || tiefe(st, x + 0.5, y + 0.5) < 0.04) continue;
      const ph = (t / 700 * l + x * 0.37 + y * 0.61) % 1, cx = (x + 0.5 + ux * (ph - 0.5)) * TILE, cy = (y + 0.5 + uy * (ph - 0.5)) * TILE;
      g.globalAlpha = 0.75 * Math.sin(ph * Math.PI);
      for (let k = 0; k < 4; k++) { px('#FFF9E8', cx - ux * k * 3 - uy * k * 2, cy - uy * k * 3 + ux * k * 2, 3, 3); px('#FFF9E8', cx - ux * k * 3 + uy * k * 2, cy - uy * k * 3 - ux * k * 2, 3, 3); }
      g.globalAlpha = 1;
    }
  }
  for (const o of st.objs) {
    const D = o.kind === 'obj' ? st.legend[o.ch] : null, x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE;
    if (D?.leck && !o.done) for (let k = 0; k < 14; k++) { // Schwall aus der undichten Tür
      const ph = (t / (520 + k * 37) + k * 0.29) % 1, a = k * 2.4, r = 8 + ph * 34;
      g.globalAlpha = (1 - ph) * (o.count ? 0.45 : 0.9); px(k % 3 ? '#FFF4DC' : '#E8D3A6', x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6 - Math.sin(ph * Math.PI) * 8, k % 2 ? 3 : 5, 2); g.globalAlpha = 1;
    }
    if (D?.tor) for (const [a, b] of D.tor.felder) { // Rolltor: zu = Lamellen, offen = hochgezogen
      const n = o.auf ? 1 : 5;
      for (let k = 0; k < n; k++) { px('#1E2A22', a * TILE, b * TILE + k * 6, TILE, 7); px(k % 2 ? '#8C959C' : '#A9B2B8', a * TILE + 1, b * TILE + 1 + k * 6, TILE - 2, 5); px('#D5DBDF', a * TILE + 1, b * TILE + 1 + k * 6, TILE - 2, 1); }
      px(o.auf ? '#5BB55A' : '#E0634C', a * TILE + 12, b * TILE + n * 6 + 1, 8, 3);
    }
  }
  if (st.mission.objective.type === 'tore') {
    const S = strecke(st), r = runde(st), jetzt = torAt(st, st.tor);
    S.filter(q => q.r === r).forEach(({ t: tor }) => {
      const [x0, y0, x1, y1] = tor, dran = tor === jetzt, quer = x1 - x0 >= y1 - y0, ax = (x0 + (quer ? 0 : 0.5)) * TILE, ay = (y0 + (quer ? 0.5 : 0)) * TILE, bx = (x1 + (quer ? 1 : 0.5)) * TILE, by = (y1 + (quer ? 0.5 : 1)) * TILE;
      if (dran) { g.globalAlpha = 0.25 + 0.15 * Math.sin(t / 180); px('#F2C94C', x0 * TILE, y0 * TILE, (x1 - x0 + 1) * TILE, (y1 - y0 + 1) * TILE); g.globalAlpha = 1; }
      for (let k = 0; k <= 8; k++) px(dran ? (k % 2 ? '#F2C94C' : '#FFFFFF') : '#C9BFA5', ax + (bx - ax) * k / 8 - 2, ay + (by - ay) * k / 8 - 1 + Math.round(Math.sin(t / 300 + k)), 4, 3); // Leine mit Schwimmern
      for (const [qx, qy] of [[ax, ay], [bx, by]]) { const wy = qy + Math.round(Math.sin(t / 400 + qx) * 1.5); px('#1E2A22', qx - 6, wy - 13, 12, 17); px(dran ? '#F2994A' : '#A8764A', qx - 5, wy - 12, 10, 15); px('#FFFFFF', qx - 5, wy - 7, 10, 4); }
    });
  }
}
// Über den Figuren: Pfeil zum nächsten Tor, Helferzahl am Koffer, Böen
export function flutOben(g, st, upos, t, TILE, label, v) {
  if (st.mission.objective.type === 'tore' && st.tor < st.objective.total && !st.over) for (const u of st.units) {
    const p = upos(u), [x0, y0, x1, y1] = torAt(st, st.tor), dx = (x0 + x1 + 1) / 2 - p.x, dy = (y0 + y1 + 1) / 2 - p.y, d = Math.hypot(dx, dy);
    if (d < 2.5) continue;
    const r = 34 + Math.sin(t / 160) * 3;
    g.save(); g.translate(p.x * TILE + dx / d * r, p.y * TILE + dy / d * r); g.rotate(Math.atan2(dy, dx));
    for (const [c, k] of [['#1E2A22', 2], ['#F2C94C', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(11 + k, 0); g.lineTo(-7 - k, -9 - k); g.lineTo(-3, 0); g.lineTo(-7 - k, 9 + k); g.closePath(); g.fill(); }
    g.restore();
  }
  for (const u of st.units) { const H = helfer(st, u); if (H && !st.over) { const p = upos(u); label(p.x * TILE, p.y * TILE + 30, H.schwimmt ? 'schwimmt' : `${H.n} von ${H.von} tragen`, H.schwimmt || H.n >= H.von ? '#3FC1B0' : H.n > 1 ? '#F2C94C' : '#E0634C', 12); } }
  if (st.koffer && !st.over) { // Füllstand am Koffer: was drin ist, was er gerade aushält; zu voll = er bebt
    const K = st.koffer, M = st.mission.koffer, o = st.objs.find(q => q.ch === M.ch), x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE - 34 /* über den Köpfen der Sitzenden */, w = 72, px = (c, a, b, e, h) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), Math.round(e), h); }, max = M.platz + 5 * M.je, eng = K.voll > K.grenze;
    px('#1E2A22', x - w / 2 - 2, y - 52, w + 4, 12); px('#E8D7A8', x - w / 2, y - 50, w, 8); px(eng ? (Math.floor(t / 120) % 2 ? '#E0634C' : '#F2C94C') : K.voll > M.platz ? '#F2994A' : '#5BB55A', x - w / 2, y - 50, w * Math.min(1, K.voll / max), 8);
    px('#1E2A22', x - w / 2 + w * K.grenze / max - 1, y - 54, 3, 16);
    label(x, y - 62, K.zu > 0 ? `Draufbleiben! ${Math.ceil((M.zu - K.zu) / 1000)}` : `${K.voll} % · hält ${K.grenze} %`, eng ? '#E0634C' : K.zu > 0 ? '#3FC1B0' : '#F4E8C8', 13);
    for (const u of st.units) if (sitztDrauf(st, u) && K.voll > 0) { const p = upos(u), ok = hatWasDrin(st, u); label(p.x * TILE, p.y * TILE + 24, ok ? `+${M.je} %` : 'will nicht', ok ? '#3FC1B0' : '#E0634C', 11); }
  }
  if (st.mission.boeen) {
    const B = st.mission.boeen, l = Math.hypot(...B.v);
    if (st.boe) {
      const n = st.boe === 'an' ? 70 : 18; g.fillStyle = '#F2F6FF';
      for (let i = 0; i < n; i++) { const s = (i * 97 % 89) / 89, q = (t / (st.boe === 'an' ? 260 : 900) + i * 0.618) % 1, W = v.x1 - v.x0, x = (v.x0 + (B.v[0] < 0 ? 1 - q : q) * W) * TILE, y = (v.y0 + s * (v.y1 - v.y0) + B.v[1] / l * q * 3) * TILE; g.globalAlpha = (st.boe === 'an' ? 0.6 : 0.3) * Math.sin(q * Math.PI); g.fillRect(Math.round(x), Math.round(y), 18 + i % 5 * 6, 2); }
      g.globalAlpha = 1;
      for (const u of st.units) { const p = upos(u), ok = imLee(st, u); label(p.x * TILE, p.y * TILE - 34, ok ? 'im Windschatten' : 'Festhalten!', ok ? '#3FC1B0' : '#E0634C', 12); }
    }
  }
}
// Ereignisse dieser Bausteine; true = erledigt (view.js v10Event fragt zuerst hier)
export function flutEvent(e, st, V) {
  switch (e.type) {
    case 'flutStufe': V.msg(e.text, 3200); V.sfx.play(e.dunkel ? 'knall' : 'warn'); return true;
    case 'verloren': V.text({ x: e.x, y: e.y - 0.8 }, e.text, '#E0634C', 15, 2200); V.sfx.play('lose'); return true;
    case 'gepackt': V.text({ u: e.unit }, `+${e.vol} %`, '#F2C94C', 17, 1200); V.sfx.play('catch'); return true;
    case 'stur': V.say({ u: e.unit }, e.text, 3000); return true;
    case 'springt': V.wurf(`art/${e.art}.png`, e.x, e.y - 0.4, e.tx, e.ty, 650, { size: 26, spin: 5 }); V.text({ x: e.x, y: e.y - 1.4 }, 'Plopp!', '#E0634C', 20, 1300); if (e.wer != null) V.say({ u: e.wer }, 'Das war MEINS!', 1800); V.sfx.play('throw'); return true;
    case 'runde': V.msg(`Runde ${e.n} von ${e.von}. ${e.text}`, 4200); V.sfx.play('quest'); return true;
    case 'tor': V.text({ u: e.unit }, `Tor ${e.n}/${e.von}`, '#F2C94C', 17, 1300); V.burst(e.x, e.y, 14, { colors: ['#FFF4DC', '#F2C94C'], speed: 70, up: 40, ms: 700 }); V.sfx.play('coin'); return true;
    case 'koeder': V.say({ e: e.enemy }, e.say, 2600); V.burst(e.x, e.y, 12, { colors: ['#F2C94C', '#FFFFFF'], speed: 50, up: 40, ms: 700 }); V.sfx.play('special'); return true;
    case 'schalter': V.text({ x: e.felder[0][0] + 0.5, y: e.felder[0][1] }, e.an ? 'offen' : 'zu', e.an ? '#5BB55A' : '#E0634C', 14, 1200); V.sfx.play('click'); return true;
    case 'boe': if (e.art === 'warn') { V.msg('Bö! In den Windschatten oder an den Koffer.', 1700); V.sfx.play('warn'); } else if (e.art === 'an') V.sfx.play('wave'); return true;
    case 'wartet': V.msg(e.text, 2600); return true;
    case 'gelandet': V.msg(st.mission.haunebu.da || 'Gelandet. Alle auf die Plattform, dann abheben.', 5000); V.sfx.play('win'); return true;
    case 'haunebu': V.msg(st.mission.haunebu.text || 'Die Charter-Haunebu ist im Anflug.', 4200); V.sfx.play('ufo'); return true;
    default: return false;
  }
}
// <<<
