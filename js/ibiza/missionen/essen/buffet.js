// „Buffet um sechs“ (Hildegard, Außenkarte): Der Nachtisch steht heute draußen auf der Terrasse vom La Sal. Er wird weniger, weil Leute
// hingehen und ihn holen (jede Portion hat einen sichtbaren Esser). Hildegard holt vier Familienmitglieder, jeden mit eigenem Grund, und führt
// sie als Gefolge zum Tisch. Unterwegs hat jeder seine Macke (Bar, Wasser, WLAN, Verkäufer) und seinen Nutzen. Logik: regie unten.
import { findPath } from '../../../quest/path.js';
import { buehne } from '../buehne.js';
import { ansage, bei, nah } from '../ansage.js';
import { A, F, abstand, mitte, benutzt, wuerfel, sage, rufe, gehZu, rueck, zeiger, tippZeiger, streifen, schrift } from './regie.js';

export const NACHTISCH = ['flan', 'torte', 'eis', 'melone', 'pudding'].map(A);
const TISCH = [[48, 57], [49, 57], [50, 57], [51, 57]], TAFEL = [[46, 60], [47, 60], [48, 60]];   // Nachtischbuffet, Tisch der Familie
const PLATZ = { christian: [45, 60], viktor: [46, 61], micha: [47, 61], ramona: [48, 61] };       // wer sitzt wo
const VOLL = 28, FAMILIE = 5;                                                                       // Portionen am Anfang, so viele braucht die Familie
const BARS = [{ x: 47, y: 116.5, r: 5.5, name: 'Bossa' }, { x: 72.5, y: 89.5, r: 5, name: 'Terrasse vom Xtra Time' }, { x: 81, y: 142.5, r: 5, name: 'Shake It' }, { x: 98.5, y: 88.5, r: 5, name: 'Gavina' }];
const NETZ = [{ x: 66.5, y: 88.5, r: 3 }, { x: 60.5, y: 73.5, r: 3 }, { x: 40.5, y: 78.5, r: 3.4 }];   // Empfang unterwegs
const SPRUCH = {
  christian: { will: ['Ich hab hier einen Hocker. Den kriegt man nicht zweimal.', 'Ohne Bier auf die Hand geh ich nirgends hin.', 'Gläser darf man nicht mitnehmen. Dosen schon.'], ja: 'Eine Dose! Du bist die beste Investition meines Lebens.', haengt: 'Nur ein kleines. Ist ja bezahlt.', weiter: 'Ja, Mama. Ich komm ja.', weg: 'Mama? Dann halt noch eins.', tisch: 'Nachtisch plus 70 Prozent. Kaufen.' },
  viktor: { rede: ['Zum Buffet? Da soll man sich vorher die Hände waschen.', 'Erst die Hände. Dann die Arme.', 'Und am Ende steht man unter der Dusche.', 'Das ist ein Einstiegsprodukt, Mama.', 'Siehst du. Du hast keine Argumente.'], ja: 'Gewonnen. Ich hab Hunger. Aber nicht am Wasser lang.', haengt: 'Da ist Wasser. Da geh ich nicht lang.', weiter: 'Geht doch. Trocken.', weg: 'Ich setz mich mal. Diskutieren macht müde.', tisch: 'Wo steht hier, dass man die Hände waschen muss? Nirgends. Ha.' },
  micha: { will: ['Noch vier Prozent. Seit gestern.', 'Hier ist der einzige Empfang der Insel.', 'Wenn ich jetzt aufstehe, fängt der Download von vorn an.'], ja: 'Netz weg. Dann kann ich auch essen.', haengt: 'Warte. Zwei Balken. ZWEI BALKEN.', weiter: 'Lag. Bin wieder da.', weg: 'Verbindung verloren.', tisch: 'Ist der Pudding original oder kopiert?' },
  ramona: { will: ['Siebzig Prozent! Bis sechs!', 'Ich geh hier nicht weg, solange das Schild steht.', 'Drei Hüte. Einer war umsonst, wenn man vier nimmt.'], ja: 'Sale vorbei? Dann ist das Buffet ja jetzt das Billigste.', haengt: 'Eine Uhr! Fast echt! Fast umsonst!', weiter: 'Ich hab nur geguckt. Und zwei gekauft.', weg: 'Ich dreh noch schnell eine Runde.', tisch: 'All inclusive heißt: alles muss raus.' },
};
const ESSER = /^iw-(englaender|rentner)/;
const NAME = { christian: 'Christian', viktor: 'Viktor', micha: 'Micha', ramona: 'Ramona' };
const PORTION = ['Ui, Pudding.', 'Drei Stück. Eins ist für später.', 'Cheers, love!', 'Isch over? Noch nicht.', 'Only a little one.'], SATT = ['Puh. Was riecht denn hier?', 'Ich hab doch keinen Hunger mehr.', 'Nee. Erst mal Luft.'];
const wasser = st => { // Felder, die Viktor zu nass sind: näher als 3 Felder an einem Becken
  const n = new Uint8Array(st.w * st.h), R = 3;
  for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (st.tiles[y * st.w + x] === 'W') for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b <= R * R + 1 && x + a >= 0 && y + b >= 0 && x + a < st.w && y + b < st.h) n[(y + b) * st.w + x + a] = 1;
  return n;
};

const regie = {
  bilder: [...NACHTISCH, A('kuehlbox'), 'q-router', 'q-sign', 'q-dose', A('stuhl')],
  start(st) {
    const L = {};
    for (const id of Object.keys(NAME)) { const e = st.enemies.find(x => x.type === id && x.opt.freund); L[id] = { e, wie: 'sitzt', ab: 0, frei: 0, drin: 0, zeile: 0, bis: 0, gefragt: false }; }
    st.regie = { portionen: VOLL, L, zug: [], nass: wasser(st), pop: [], bus: st.mission.bus ? { ...st.mission.bus } : null, warnung: false };
    st.objective.total = st.objective.min = 4;
  },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time, { L, zug } = S;
    for (const e of ev) if (e.type === 'talk') st.enemies[e.enemy].genug = true;
    // --- die vier: überreden, mitlaufen, hängen bleiben, sitzen
    if (benutzt(ev, 'k').length) for (const e of st.enemies) if (ESSER.test(e.type)) { e.glocke = t + 26_000; } // Glocke an der Poolbar: Happy Hour (Lärm macht die Engine)
    for (const id of Object.keys(L)) {
      const m = L[id], e = m.e, d = abstand(u, e), T = SPRUCH[id], sag = (x, ms) => sage(ev, { e: e.i }, x, ms);
      if (m.wie === 'tisch') continue;
      if (m.wie === 'sitzt') {
        if (id === 'viktor') { // ausreden lassen: fünf Sätze lang danebenstehen
          if (d < 2.4 && !u.held) { m.drin += dt; m.gefragt = true; if (m.drin >= m.zeile * 1500 && m.zeile < T.rede.length) sag(T.rede[m.zeile++], 1700); if (m.drin >= 7600) mit(id); }
          continue;
        }
        if (d > 2) continue;
        const ok = id === 'christian' ? u.thing === 'dose' : id === 'micha' ? st.objs.some(o => o.ch === 'r' && o.done) : st.objs.some(o => o.ch === 's' && o.done);
        if (ok) { if (id === 'christian') { u.thing = null; u.thingFrom = -1; } mit(id); } else if (t >= m.ab) { m.ab = t + 5000; m.gefragt = true; sag(T.will[m.zeile++ % T.will.length]); }
        continue;
      }
      if (m.wie === 'haengt') { // hängt an Bar, Netz, Verkäufer oder ist verloren gegangen: kurz danebenstehen holt ihn zurück
        if (d < 1.9 && !u.held) { m.drin += dt; if (m.drin > 1100) { m.wie = 'folgt'; m.frei = t + 14_000; m.drin = 0; zug.push(id); sag(T.weiter); ev.push({ type: 'regie', x: e.x, y: e.y, ton: 'coin' }); } } else m.drin = 0;
        if (id === 'ramona' && m.an) { gehZu(st, R, e, m.an, 2.8, dt, 1.6); if (t > m.seit + 4000) m.an = null; } // gekauft: bleibt stehen, der Verkäufer zieht weiter
        else if (id === 'christian' && m.an) gehZu(st, R, e, m.an, 2.4, dt, 3.2);
        continue;
      }
      // folgt: dem Vordermann hinterher
      const vor = zug.indexOf(id) > 0 ? L[zug[zug.indexOf(id) - 1]].e : u, weit = abstand(e, vor), tempo = { christian: 3, viktor: 3, micha: 2.45, ramona: 3.3 }[id] * (weit > 3 ? 1.1 : 1);
      if (abstand(e, mitte(TAFEL[1])) < 3.4) { // am Tisch: hinsetzen
        m.wie = 'tisch'; zug.splice(zug.indexOf(id), 1); const p = mitte(PLATZ[id]); Object.assign(e, { x: p.x, y: p.y, path: [], dir: Math.atan2(TAFEL[1][1] + 0.5 - p.y, TAFEL[1][0] + 0.5 - p.x) });
        sag(T.tisch, 3600); rufe(ev, p.x, p.y - 1, `${NAME[id]} sitzt!`, F.gold, { ton: 'win', funken: 12 }); continue;
      }
      if (id === 'viktor') {
        const trocken = (x, y) => !S.nass[Math.floor(y) * st.w + Math.floor(x)];
        const da = gehZu(st, R, e, vor, tempo, dt, 1.1, (a, z) => { const p = wegTrocken(st, a, z, trocken); m.zu = !p; return p; });
        if (!da && m.zu && t >= m.ab) { m.ab = t + 5000; sag(T.haengt); }
      } else gehZu(st, R, e, vor, tempo, dt);
      const haengt = (an, was) => { m.wie = 'haengt'; m.seit = t; m.an = an; m.was = was; m.drin = 0; e.path = []; zug.splice(zug.indexOf(id), 1); sag(was === 'weg' ? T.weg : T.haengt); rufe(ev, e.x, e.y - 1.2, was === 'weg' ? 'Verloren!' : was, F.rot, { ton: 'warn' }); };
      if (weit > (id === 'micha' ? 7.5 : 10)) { haengt(null, 'weg'); continue; }
      if (t < m.frei) continue;
      if (id === 'christian' && t > m.bis) { const b = BARS.find(q => abstand(q, e) < q.r); if (b) haengt(b, b.name); }
      if (id === 'micha') { const n = NETZ.find(q => abstand(q, e) < q.r); if (n) haengt(n, 'Empfang!'); }
      if (id === 'ramona') { const v = st.enemies.find(q => q.type === 'iw-verkaeufer' && abstand(q, e) < 5); if (v) { haengt(v, 'Kauft ein!'); v.waitUntil = t + 9000; v.path = []; v.goal = null; } }
    }
    const alle = [u, ...Object.values(L).map(m => m.e)];
    for (const id of zug) rueck(st, L[id].e, alle, dt);
    function mit(id) { const m = L[id], T = SPRUCH[id]; Object.assign(m, { wie: 'folgt', drin: 0, frei: t + 9000, bis: t + 45_000 }); zug.push(id); sage(ev, { e: m.e.i }, T.ja, 3200); rufe(ev, m.e.x, m.e.y - 1.2, `${NAME[id]} kommt mit`, F.tuerkis, { ton: 'catch' }); }
    u.slowK = zug.includes('micha') ? 0.78 : zug.length ? 0.92 : 1; // mit Gefolge geht Hildegard so, dass alle mitkommen
    // --- Nutzen im Gefolge: Viktor schafft Platz, Christian gibt einen aus
    const V = L.viktor.wie === 'folgt' ? L.viktor.e : null, C = L.christian.wie === 'folgt' ? L.christian.e : null;
    for (const e of st.enemies) {
      if (e.opt.freund) continue;
      const esser = ESSER.test(e.type);
      if (V && abstand(e, V) < 3.6 && e.state !== 'talk') {
        e.calmUntil = t + 500; e.suspicion = 0;
        if (t > (e.luft || 0)) { e.luft = t + 9000; sage(ev, { e: e.i }, wuerfel(st, SATT), 1800); if (esser && !e.hat) { e.wp = 0; e.goal = null; e.path = []; e.waitUntil = 0; } } // dreht um, ohne Nachtisch
      }
      if (!esser) continue;
      if (C && abstand(e, C) < 3 && t > (e.bier || 0) && e.state === 'patrol') { e.bier = t + 60_000; e.waitUntil = t + 38_000; e.waitDir = null; e.path = []; e.goal = null; e.calmUntil = t + 38_000; e.dose = t + 38_000; sage(ev, { e: C.i }, 'Hier, Kollege. Geht aufs Haus.', 1800); rufe(ev, e.x, e.y - 1.2, 'Dosenbier!', F.gold, { ton: 'coin' }); }
      if (e.glocke > t) continue;
      const am = abstand(e, { x: 50, y: 57.5 }) < 2.9;
      if (am && !e.hat && S.portionen > 0 && e.state === 'patrol') { // holt sich eine Portion
        e.am = (e.am || 0) + dt;
        if (e.am > 1600) { e.am = 0; e.hat = NACHTISCH[(VOLL - S.portionen) % 5]; S.portionen--; S.pop.push({ i: S.portionen, t }); if (abstand(e, u) < 14 || S.portionen % 4 === 0) sage(ev, { e: e.i }, wuerfel(st, PORTION), 1600); rufe(ev, 50, 56, '−1', F.rot, { size: 17 }); }
      } else if (!am && e.hat && abstand(e, { x: 50, y: 57.5 }) > 16) e.hat = null;
    }
    S.pop = S.pop.filter(p => t - p.t < 700);
    if (S.bus && t >= S.bus.ab) { // Reisebus: einer nach dem anderen, jeder genau eine Portion
      const e = R.addEnemy(st, { type: 'iw-rentner', at: S.bus.von, dir: 90, patrol: [[...S.bus.nach, 3200], [...S.bus.von, 600_000]] });
      sage(ev, { e: e.i }, wuerfel(st, ['Wo ist der Nachtisch?', 'Erst das Süße, dann das Zimmer.', 'Im Prospekt stand Pudding.']), 2600);
      if (!S.bus.los) { S.bus.los = true; ev.push({ type: 'regie', msg: 'Der Reisebus ist da. Alle wollen Nachtisch.', ton: 'alarm' }); }
      S.bus.ab += 4500; if (--S.bus.n <= 0) S.bus = null;
    }
    if (!S.warnung && S.portionen <= FAMILIE + 4) { S.warnung = true; ev.push({ type: 'regie', msg: 'Gleich ist der Nachtisch weg!', ton: 'warn' }); }
    const da = Object.values(L).filter(m => m.wie === 'tisch').length;
    st.objective.done = da;
    if (da < 4 && S.portionen < FAMILIE) R.end(st, 'fail', 'leer', ev);
  },
  sieht: (st, e) => !e.genug, // jeder hält Hildegard nur einmal auf, danach hat er alles gesagt
  // Weg und Spur mit Gefolge: um Viktors Wasser, Christians Bars und Michas Netz herum
  kosten(st) {
    const S = st.regie, z = [...(S.zug.includes('christian') ? BARS : []), ...(S.zug.includes('micha') ? NETZ : [])], v = S.zug.includes('viktor');
    return (x, y) => (v && S.nass[y * st.w + x] ? 30 : 0) + (z.some(q => Math.hypot(x + 0.5 - q.x, y + 0.5 - q.y) < q.r + 1) ? 10 : 0) + (S.kegel?.has(y * st.w + x) ? 6 : 0);
  },
  tipp: tippZeiger,
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, L = S.L;
    if (ebene === 'boden') {
      if (L.viktor.wie === 'folgt') { const f = V.feld; g.fillStyle = `rgba(80,190,235,${0.2 + 0.06 * Math.sin(V.rt / 300)})`; for (let y = f.y0; y <= f.y1; y++) for (let x = f.x0; x <= f.x1; x++) if (S.nass[y * st.w + x] && st.tiles[y * st.w + x] !== 'W') g.fillRect(x * TILE, y * TILE, TILE, TILE); }
      if (L.micha.wie === 'folgt') for (const n of NETZ) V.circle(n.x * TILE, n.y * TILE, n.r * TILE, F.blau, 0.12);
      if (L.christian.wie === 'folgt') for (const b of BARS) V.circle(b.x * TILE, b.y * TILE, b.r * TILE, st.time < L.christian.bis ? F.gruen : F.gold, 0.1);
      // Nachtischbuffet und Tisch der Familie
      const decke = (x0, y0, n) => { const x = x0 * TILE, y = y0 * TILE, w = n * TILE; g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(x + 2, y + 26, w, 8); g.fillStyle = F.ink; g.fillRect(x - 1, y - 1, w + 2, 32); g.fillStyle = '#F7F5EF'; g.fillRect(x, y, w, 22); g.fillStyle = '#D8D2C4'; g.fillRect(x, y + 22, w, 8); for (let k = 6; k < w; k += 12) { g.fillStyle = '#B9B2A2'; g.fillRect(x + k, y + 23, 2, 7); } };
      decke(48, 57, 4); decke(46, 60, 3);
      for (let i = 0; i < VOLL; i++) { // zwei Reihen zu vierzehn, die letzten fünf (vorn links) gehören der Familie
        const p = S.pop.find(q => q.i === i), x = 48 * TILE + 6 + (i % 14) * 9.1, y = 57 * TILE + 4 + Math.floor(i / 14) * 10;
        if (i < S.portionen) V.sprite(V.img(`art/${NACHTISCH[(VOLL - 1 - i) % 5]}.png`), x, y, 13); else if (p) V.sprite(V.img(`art/${NACHTISCH[(VOLL - 1 - i) % 5]}.png`), x, y - (st.time - p.t) / 20, 13, { alpha: Math.max(0, 1 - (st.time - p.t) / 700) });
      }
      let k = 0; for (const m of Object.values(L)) if (m.wie === 'tisch') V.sprite(V.img(`art/${NACHTISCH[k]}.png`), 46.35 * TILE + k++ * 22, 60.3 * TILE, 16);
      return;
    }
    if (ebene === 'figuren') {
      for (const e of st.enemies) if (e.hat || e.dose > st.time) { const p = V.pos(e); V.sprite(V.img(`art/${e.hat || 'q-dose'}.png`), p.x * TILE + 12, p.y * TILE - 2, 15); }
      for (const id of Object.keys(L)) {
        const m = L[id], p = V.pos(m.e), x = p.x * TILE, y = p.y * TILE;
        if (m.wie === 'sitzt') { const b = Math.sin(V.rt / 240) * 2, bild = { christian: 'q-dose', micha: 'q-router', ramona: 'q-sign' }[id]; g.fillStyle = F.ink; g.fillRect(x - 12, y - 45 + b, 24, 22); g.fillStyle = F.papier; g.fillRect(x - 11, y - 44 + b, 22, 20); if (bild) V.sprite(V.img(`art/${bild}.png`), x, y - 34 + b, 18); else V.label(x, y - 34 + b, '…', F.gold, 18); if (id === 'viktor' && m.drin > 0) V.bar(x, y + 18, 30, m.drin / 7600, F.gold, 4); }
        else if (m.wie === 'haengt') { V.label(x, y - 24, m.was === 'weg' ? 'verloren' : 'hängt fest', F.rot, 12); if (m.drin > 0) V.bar(x, y + 18, 30, m.drin / 1100, F.tuerkis, 4); }
        else if (m.wie === 'folgt' && id === 'christian') { const k = (m.bis - st.time) / 45_000; if (k > 0) { V.sprite(V.img('art/q-dose.png'), x + 13, y, 13); V.bar(x, y + 17, 24, k, F.gold, 3); } else V.label(x, y - 22, 'Dose leer', F.gold, 10); }
      }
      return;
    }
    if (ebene !== 'schirm') return;
    streifen(V, 42);
    const b = Math.min(16, (V.vw - 150) / 14), knapp = S.portionen <= FAMILIE + 4;
    for (let i = 0; i < VOLL; i++) { // zwei Reihen wie auf dem Tisch; die fünf der Familie goldgerahmt
      const x = 5 + b * (i % 14 + 0.5), y = 11 + Math.floor(i / 14) * 19;
      if (i < FAMILIE) { g.fillStyle = knapp && Math.floor(V.rt / 250) % 2 ? F.rot : F.gold; g.fillRect(x - b / 2, y - 9, b, 18); g.fillStyle = '#2c3a31'; g.fillRect(x - b / 2 + 1, y - 8, b - 2, 16); }
      const im = i < S.portionen && V.img(`art/${NACHTISCH[(VOLL - 1 - i) % 5]}.png`);
      if (im) g.drawImage(im, x - b / 2, y - b / 2, b, b); else { g.fillStyle = '#4b5a50'; g.fillRect(x - 1, y - 1, 2, 2); }
    }
    const tx = 12 + b * 14; schrift(V, `Noch ${S.portionen}`, tx, 13, knapp ? F.rot : F.papier, 15, true); schrift(V, `${FAMILIE} für uns`, tx, 31, F.gold, 11, true);
    const z = [], n = Object.keys(L).filter(id => L[id].wie !== 'tisch');
    for (const id of n) if (L[id].wie !== 'folgt') z.push({ x: L[id].e.x, y: L[id].e.y, gesicht: id, farbe: L[id].wie === 'haengt' ? F.rot : F.tuerkis, blinkt: L[id].wie === 'haengt' });
    if (S.zug.length) z.push({ x: 47.5, y: 58.5, bild: NACHTISCH[0], farbe: F.gold });
    const o = ch => st.objs.filter(q => q.ch === ch && !q.done).sort((p, q) => Math.hypot(p.x - st.units[0].x, p.y - st.units[0].y) - Math.hypot(q.x - st.units[0].x, q.y - st.units[0].y))[0];
    for (const [id, ch, bild] of [['christian', 'b', 'q-dose'], ['micha', 'r', 'q-router'], ['ramona', 's', 'q-sign']]) if (L[id].wie === 'sitzt' && L[id].gefragt && !(id === 'christian' && st.units[0].thing)) { const q = o(ch); if (q) z.push({ x: q.x + 0.5, y: q.y + 0.5, bild, obj: q.id, blinkt: true }); }
    zeiger(V, st, z);
  },
};
// Viktors Weg: nur über trockene Felder; steht er selbst schon im Nassen, darf er erst einmal heraus
function wegTrocken(st, e, ziel, trocken) {
  const drin = !trocken(e.x, e.y), geht = (x, y) => st.walk.has(st.tiles[y * st.w + x]) && (drin || trocken(x, y));
  return findPath(st.w, st.h, geht, Math.floor(e.x), Math.floor(e.y), Math.floor(ziel.x), Math.floor(ziel.y), 1.5);
}

// Was jetzt dran ist: wer hängt, wird geholt; wer mitläuft, kommt an den Tisch; sonst der Nächste, erst fragen, dann besorgen, was er will
const HOLT = { christian: ['b', 'Dosenbier holen: Kühlbox'], micha: ['r', 'Stecker ziehen: WLAN-Router'], ramona: ['s', 'Sale beenden: Schild an der Boutique'] };
const zeigt = st => {
  const { L, zug } = st.regie, u = st.units[0], wer = w => nah(st, u, Object.keys(L).filter(id => L[id].wie === w).map(id => ({ id, x: L[id].e.x, y: L[id].e.y })));
  const zu = p => [bei(p, { art: `../sprites/${p.id}` })], [h] = wer('haengt'), [s] = wer('sitzt');
  if (h) return { text: `${NAME[h.id]} hängt fest: danebenstellen`, zu: zu(h) };
  if (zug.length) return { text: `${zug.map(id => NAME[id]).join(' und ')} zum Tisch bringen`, zu: [{ x: 47, y: 59, art: NACHTISCH[0] }] };
  if (!s) return { text: 'Alle sitzen' };
  if (u.thing === 'dose' && L.christian.wie === 'sitzt') return { text: 'Dosenbier bringen: zu Christian', zu: zu({ id: 'christian', x: L.christian.e.x, y: L.christian.e.y }) };
  const off = Object.keys(HOLT).find(id => L[id].wie === 'sitzt' && L[id].gefragt), da = off && st.objs.filter(o => o.ch === HOLT[off][0] && !o.done);
  if (off && da.length) return { text: HOLT[off][1], zu: nah(st, u, da).slice(0, 1) };
  if (off && off !== 'christian') return { text: `${NAME[off]} abholen`, zu: zu({ id: off, x: L[off].e.x, y: L[off].e.y }) };
  return { text: s.id === 'viktor' && L.viktor.drin ? 'Viktor ausreden lassen: stehen bleiben' : `${NAME[s.id]} abholen: hinlaufen`, zu: zu(s) };
};
const E = (at, patrol, i = 0) => ({ type: ['iw-englaender', 'iw-englaender-2', 'iw-englaender-3'][i], at, dir: 90, patrol });
export default buehne('out', {
  id: 'iw-buffet', name: 'Buffet um sechs', timeMs: null, ohneUhr: 'Es eilt', nofight: true, finish: 'goal', solo: 'hildegard', life: null, labels: [], regie: ansage(regie, zeigt),
  objective: { type: 'regie', label: 'Familie am Tisch', art: NACHTISCH[0] },
  texts: {
    success: 'Alle fünf sitzen. Christian rechnet aus, was der Flan auf dem Schwarzmarkt bringt, Viktor isst mit ungewaschenen Händen, und Hildegard sagt zum ersten Mal in diesem Urlaub nichts. Sie hat den Mund voll.',
    fail: 'Der Nachtisch ist weg.', leer: 'Auf der Platte liegt noch eine Weintraube. Hildegard teilt sie durch fünf und spricht bis morgen früh mit keinem.',
  },
  lines: {
    moshe: { talk: ['Haben Sie schon ein Ferienwohnrecht? Zwei Wochen im Jahr, das ganze Leben.', 'Nur heute: dieses Zimmer. Für immer. In der Nebensaison.', 'Unterschreiben Sie hier, dann bekommen Sie den Flan gratis.'], sus: ['Moment, Sie sehen nach Eigentum aus.'], coffee: ['Hallo Freunde, heute aus der Lobby …'] },
    joerg: { talk: ['Wissen Sie, was die Suite sonst kostet? Raten Sie. Höher.', 'Den Nachtisch lassen wir aufs Zimmer kommen. Wir haben ja das goldene Band.', 'Ohne mich läuft die Apotheke jetzt gerade nicht. Ich spür das.'] },
    maita: { talk: ['Zucker? Nach sechs? Also wir nicht.', 'Wir müssen uns unbedingt mal treffen. Also irgendwann.', 'Die Liegen sind reserviert. Der Tisch auch. Alles eigentlich.'] },
  },
  things: { dose: { art: 'q-dose', label: 'Dosenbier' } },
  legend: {
    b: { art: A('kuehlbox'), name: 'Kühlbox der Engländer', ms: 1200, gives: 'dose', quiet: true, done: 'Eine Dose. Merkt keiner.', say: 'Die haben genug. Glaub mir.' },
    r: { art: 'q-router', name: 'WLAN-Router', ms: 3500, quiet: true, done: 'Stecker raus!', say: 'Früher haben wir auch ohne gegessen.' },
    s: { art: 'q-sign', name: 'Sale-Schild', ms: 2500, quiet: true, done: 'Sale vorbei.', say: 'So. Ausverkauft.' },
    k: { art: A('glocke'), name: 'Glocke der Poolbar', ms: 900, quiet: true, n: 99, cd: 50_000, fuse: { ms: 900, r: 80, text: 'HAPPY HOUR!' }, done: 'Ding ding ding.', say: 'Freibier! Da drüben! Weit weg vom Flan!' },
    z: { art: 'q-zettel', name: 'Zettel auf der Liege', ms: 1200, quiet: true, done: 'Gelesen.', say: '„Reserviert. Alle vier. Dr. Krämer.“ Der ist gar kein Doktor.' },
    m: { art: 'q-kaffee', name: 'Kaffeetasse mit Butter', ms: 1200, quiet: true, done: 'Kalt.', say: 'Mit Butter. Der Stefan war hier. Und ist bestimmt noch breiter geworden.' },
    h: { art: 'q-aushang', name: 'Speiseplan', ms: 1200, quiet: true, done: 'Heute: Flan, Torte, Eis, Melone, Wackelpudding.', say: 'Wackelpudding! Und ich steh hier rum!' },
  },
  start: [53, 56],
  setze: { H: [...TISCH, ...TAFEL], b: [[63, 96], [58, 113]], r: [[86, 108]], s: [[70, 77]], k: [[53, 119]], z: [[61, 104]], m: [[74, 92]], h: [[54, 54]] },
  layoutId: 'terrasse', layout: { name: 'Terrasse vom La Sal' },
  variants: [{
    id: 'abend', name: 'Schöner Abend', desc: 'Christian sitzt am Bossa, Viktor im Schatten hinter dem Flügel 3000, Micha am Kongresszentrum, Ramona vor der Boutique. Vier Engländer pendeln zwischen Pool und Nachtisch.',
    enemies: [
      { type: 'christian', at: [51, 117], dir: 180, regie: true, freund: true, ansprechbar: true }, { type: 'viktor', at: [57, 131], dir: 0, regie: true, freund: true, ansprechbar: true },
      { type: 'micha', at: [84, 105], dir: 180, regie: true, freund: true, ansprechbar: true }, { type: 'ramona', at: [70, 74], dir: 0, regie: true, freund: true, ansprechbar: true },
      E([62, 93], [[62, 93, 6000], [51, 56, 3000]]), E([42, 94], [[42, 94, 9000], [48, 56, 3000]], 1), E([66, 100], [[66, 100, 5000], [50, 56, 3000]], 2), E([60, 112], [[60, 112, 4000], [49, 56, 3000]]),
      { type: 'iw-verkaeufer', at: [64, 82], dir: 90, patrol: [[64, 82, 3000], [58, 66, 3000], [66, 92, 3000]] },
      { type: 'moshe', at: [62, 70], dir: 90, look: [90, 180, 0] },
      { type: 'joerg', at: [56, 121], dir: 180, look: [180, 270] },
      { type: 'animateur', at: [40, 104], dir: 90, patrol: [[40, 104, 3000], [40, 98, 3000]] },
      { type: 'maita', at: [61, 107], dir: 90, look: [90, 270] },
    ],
  }, {
    id: 'bus', name: 'Reisebus', desc: 'Christian ist auf die Terrasse vom Xtra Time umgezogen, Micha hat am Shake It ein Netz gefunden, Viktor sitzt hinter dem Westflügel. Nur zwei Engländer, dafür kommt gleich ein Reisebus voller Leute, die im Prospekt „Pudding“ gelesen haben.',
    over: { bus: { ab: 70_000, n: 10, von: [58, 65], nach: [50, 56] } },
    patch: [[86, 108, '.'], [84, 140, 'r']],
    enemies: [
      { type: 'christian', at: [74, 90], dir: 180, regie: true, freund: true, ansprechbar: true }, { type: 'viktor', at: [31, 86], dir: 0, regie: true, freund: true, ansprechbar: true },
      { type: 'micha', at: [79, 139], dir: 90, regie: true, freund: true, ansprechbar: true }, { type: 'ramona', at: [70, 74], dir: 0, regie: true, freund: true, ansprechbar: true },
      E([62, 93], [[62, 93, 7000], [51, 56, 3000]]), E([42, 94], [[42, 94, 9000], [48, 56, 3000]], 1),
      { type: 'iw-verkaeufer', at: [66, 92], dir: 90, patrol: [[66, 92, 3000], [64, 82, 3000], [58, 66, 3000]] },
      { type: 'moshe', at: [68, 96], dir: 90, look: [90, 180, 0] },
      { type: 'joerg', at: [66, 80], dir: 90, look: [90, 0] },
      { type: 'maita', at: [59, 130], dir: 270, look: [270, 0] },
      { type: 'animateur', at: [40, 74], dir: 90, patrol: [[40, 74, 3000], [47, 65, 3000]] },
    ],
  }],
});
