// „Unlimited Credits“ (Ramona solo): die Boutique leerkaufen, im echten Laden der Karte (20 × 15 Felder).
// Mechanik: die Tütenschlange. Jeder Kauf hängt eine Tüte an, der Zug schleift hinter Ramona durch die engen Gänge. Wer hineinläuft
// (Kundschaft, Ramona selbst), wirft alles ab dieser Stelle um: Die Tüten wandern zurück ins Regal, das Chaos steigt. Maita jagt das
// Ende des Zugs. Je länger der Zug, desto weniger Wege zur Tür, desto größer der Schaden. Drei Lieferungen, am Ende kauft sie den Laden.
// Regeln über mission.regeln (engine.js) und mission.bild (view.js), siehe docs/ibiza/missionen-verkauf.md.
import { buehne } from '../buehne.js';
import { A } from './strand.js';

export const ZUG = { max: 12, abstand: 0.85, frei: 3, chaos: 0.06, trink: 6, trinkgeld: 0.2, maitaAb: 3, maitaRuhe: 14_000, stolper: 3500, geduld: 1300, schwer: 0.025, beraten: 18_000 };
const Z = ZUG;

// Regale: Bild der Ware, Name, ab welcher Lieferung, Ramonas Spruch
const REGALE = {
  a: ['w-hut', 'Strohhüte', 1, 'Zwölf Hüte. Ich hab nur einen Kopf, aber ich hab auch einen Schrank.'],
  b: ['w-tuch', 'Strandtücher', 1, 'Alle Farben. Auch die, die keiner will. Die sind dann im Sale.'],
  c: ['w-tuch', 'Seidentücher', 2, 'Echt Seide. Steht drauf. Auf dem Schild. Aus Polyester.'],
  e: ['w-kleid', 'Sommerkleid', 1, 'Das mit dem Hut. Und die Puppe auch, die guckt so nett.'],
  f: ['w-kleid', 'Kleid am Fenster', 2, 'Größe egal. Unlimited ist auch eine Größe.'],
  g: ['w-tasche', 'Handtaschen', 1, 'Ich brauch keine Tasche. Ich brauch alle Taschen.'],
  h: ['w-parfum', 'Parfüm', 1, 'Vier Flaschen für mich. Zwei für Viktor. Er wird sie nicht nehmen.'],
  j: ['w-brille', 'Sonnenbrillen', 1, 'Vierundzwanzig Stück. Eine für jede Stunde.'],
  k: ['w-brille', 'Lesebrillen', 2, 'Für Christians Kontoauszüge.'],
  m: ['w-andenken', 'Schneekugeln', 1, 'Schnee. Auf Ibiza. Nehm ich.'],
  n: ['w-andenken', 'Muschelkorb', 2, 'Die liegen draußen umsonst. Hier haben sie ein Preisschild. Besser.'],
  o: ['w-hut', 'Kappen', 1, 'Da steht IBIZA drauf. Falls ich vergesse, wo ich bin.'],
};
const offen = (o, w) => Math.max(0, w - REGALE[o.ch][2] + 1) + (w >= 3 ? 1 : 0);   // so oft darf es bis zur Lieferung w leergekauft werden (die letzte ist doppelt)
export const WELLEN = 3;

const zug = st => st.zug, ram = st => st.units[0];
const melde = (ev, was, o, extra) => ev.push({ type: 'zug', was, x: o.x, y: o.y, ...extra });
const wurzel = (st, b) => st.objs[b.o];
// Tüten ab Stelle k fallen um: zurück ins Regal, Chaos
function umwerfen(st, k, ev, E, wer) {
  const S = zug(st), weg = S.tueten.splice(k), at = weg[0];
  if (!weg.length) return;
  for (const b of weg) { const o = wurzel(st, b); o.count--; o.done = false; }
  st.meter = Math.min(1, st.meter + Z.chaos * weg.length);
  melde(ev, 'um', at, { n: weg.length, enemy: wer?.i ?? -1, orte: weg.map(b => ({ x: b.x, y: b.y })), sagt: wer ? E.line(st, wer, 'stolpert') : null });
  if (st.meter >= 1) { E.updateObjective(st); E.end(st, 'fail', 'meter', ev); }
}
// Tüten auf eine Spur setzen (Spur = Punkte, vorn Ramona): die k-te hängt (k + 1) × Abstand hinter ihr. kurz = die Spur reicht noch nicht
function haenge(tueten, spur) {
  let j = 1, lauf = 0, hier = spur[0];
  tueten.forEach((b, k) => {
    const soll = (k + 1) * Z.abstand;
    let d = 0;
    for (; j < spur.length; j++) { d = Math.hypot(spur[j].x - hier.x, spur[j].y - hier.y); if (lauf + d >= soll) break; lauf += d; hier = spur[j]; }
    if (j >= spur.length) return Object.assign(b, { x: hier.x, y: hier.y, kurz: true });
    const f = d ? (soll - lauf) / d : 0;
    Object.assign(b, { x: hier.x + (spur[j].x - hier.x) * f, y: hier.y + (spur[j].y - hier.y) * f, kurz: false });
  });
  return j;
}
// Läuft sie auf diesem Weg in den eigenen Zug? Die ersten Tüten hängen an ihrer Hand und zählen nicht (frei)
const TRIFFT = 0.42, trifft = (tueten, x, y) => tueten.findIndex((b, k) => k >= Z.frei && !b.kurz && Math.hypot(b.x - x, b.y - y) < TRIFFT);
function kreuzt(st, u, path) {
  const S = zug(st);
  if (S.tueten.length <= Z.frei) return false;
  const T = S.tueten.map(b => ({ ...b })), spur = [{ x: u.x, y: u.y }, ...S.spur];
  let x = u.x, y = u.y;
  for (const p of path) for (let zx = p.x + 0.5, zy = p.y + 0.5, d; (d = Math.hypot(zx - x, zy - y)) > 0.01;) {
    const f = Math.min(1, 0.15 / d); x += (zx - x) * f; y += (zy - y) * f;
    spur.unshift({ x, y }); haenge(T, spur);
    if (trifft(T, x, y) >= 0) return true;
  }
  return false;
}

export const regeln = {
  start(st, E) {
    st.zug = { tueten: [], spur: [{ x: ram(st).x, y: ram(st).y }], welle: 1, da: 0, trotz: 0, drueber: false, summe: 0 };
    for (const o of st.objs) if (REGALE[o.ch]) o.regal = true;
    const R = st.objs.filter(o => o.regal);
    st.zug.ziel = Array.from({ length: WELLEN }, (_, i) => R.reduce((s, o) => s + offen(o, i + 1), 0));
    st.zug.summe = st.zug.ziel.at(-1) + 1; // plus die Kasse
    for (const o of R) o.done = !offen(o, 1);
    E.updateObjective(st);
  },
  ziel(st) { const S = zug(st), k = st.objs.find(o => o.ch === 'q'); return { done: S.da + (k?.count || 0), total: S.summe, min: S.summe }; },

  // Wege: um den eigenen Zug und um stehende Leute herum, wenn es geht
  kosten(st) {
    const S = zug(st), u = ram(st), L = S.tueten.length * Z.abstand, voll = new Map(), setz = (x, y, n) => voll.set(y * st.w + x, Math.max(voll.get(y * st.w + x) || 0, n));
    for (let k = Z.frei; k < S.tueten.length; k++) {
      const b = S.tueten[k];
      if (b.kurz) continue;
      for (let y = Math.floor(b.y - 0.75); y <= b.y + 0.75; y++) for (let x = Math.floor(b.x - 0.75); x <= b.x + 0.75; x++) {
        const d = Math.hypot(x + 0.5 - b.x, y + 0.5 - b.y);
        if (d < 0.75 && Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y) + (k + 1) * Z.abstand <= L + 0.8) setz(x, y, d < 0.5 ? 60 : 12); // was bis dahin weggezogen ist, stört nicht
      }
    }
    for (const e of st.enemies) if (e.state !== 'ko' && !e.path.length) setz(Math.floor(e.x), Math.floor(e.y), 8);
    return (x, y) => voll.get(y * st.w + x) || 0;
  },
  // Führt der Weg durch die eigenen Tüten, sagt sie erst Bescheid; ein zweiter Tipp heißt: trotzdem
  weg(st, u, path, ev, E) {
    const S = zug(st), quer = kreuzt(st, u, path);
    S.drueber = quer && S.trotz > st.time;
    if (!quer || S.drueber) return true;
    S.trotz = st.time + 5000;
    E.fail(ev, u, 'move', 'path', { text: 'Da stehen meine Tüten! Noch mal tippen, dann steig ich drüber.' });
    return false;
  },

  darf(st, u, o, ev, E) {
    const S = zug(st), nein = (text, grund = 'needs') => E.fail(ev, u, 'interact', grund, { obj: o.id, text });
    if (o.regal) return S.tueten.length >= Z.max ? nein('Zwölf Tüten. Mehr zieht nicht mal Ramona. Erst abgeben.') : o.count >= offen(o, S.welle) ? nein(S.welle < WELLEN ? 'Leergekauft. Der Nachschub kommt noch.' : 'Leergekauft. Für immer.', 'done') : true;
    if (o.ch === 'C' || o.ch === 'V') return S.tueten.length ? true : nein(o.ch === 'C' ? 'Christian: „Und wo ist die Ware?“' : 'Viktor: „Ich trag nur, was da ist.“');
    if (o.ch === 'q') return o.count ? nein('Gehört ihr schon.', 'done') : S.da >= S.ziel.at(-1) ? true : nein('Erst die Regale. Dann der Laden.');
    return null;
  },
  fertig(st, u, o, ev, E) {
    const S = zug(st);
    if (o.regal) {
      if (o.count >= offen(o, S.welle) || S.tueten.length >= Z.max) return true;
      o.count++; o.done = o.count >= offen(o, S.welle);
      S.tueten.push({ o: o.id, x: S.tueten.at(-1)?.x ?? u.x, y: S.tueten.at(-1)?.y ?? u.y, kurz: true, art: S.tueten.length % 3 });
      melde(ev, 'kauf', E.mid(o), { unit: u.i, n: S.tueten.length, sagt: REGALE[o.ch][3], erst: o.count === 1 });
      return true;
    }
    if (o.ch === 'C' || o.ch === 'V') {
      const n = S.tueten.length;
      if (!n) return true;
      if (o.wegBis > st.time) { // noch oben: Ramona bleibt an der Tür stehen und versucht es gleich wieder
        if (S.wartet !== o.wegBis) { S.wartet = o.wegBis; melde(ev, 'gleich', E.mid(o), {}); }
        u.intent = { kind: 'interact', obj: o.id, range: E.REACH, near: E.REACH };
        return true;
      }
      S.tueten = []; S.da += n; o.wegBis = st.time + st.legend[o.ch].pause;
      if (n >= Z.trink) st.meter = Math.max(0, st.meter - Z.trinkgeld);
      melde(ev, 'ab', E.mid(o), { unit: u.i, n, wer: o.ch === 'C' ? 'christian' : 'viktor', trink: n >= Z.trink, sagt: ABGABE[o.ch][Math.floor(st.rng() * ABGABE[o.ch].length) % ABGABE[o.ch].length] });
      if (S.welle < WELLEN && S.da >= S.ziel[S.welle - 1]) welle(st, ev, E);
      else if (S.da >= S.ziel.at(-1)) melde(ev, 'kasse', E.mid(st.objs.find(x => x.ch === 'q')), {});
      return true;
    }
    if (o.ch === 'q') { o.count = 1; o.done = true; melde(ev, 'laden', E.mid(o), { unit: u.i, sagt: 'Unlimited Credits. Piep. Den Laden auch. Und die Tür bitte einpacken.' }); return true; }
    return false;
  },

  schritt(st, dt, ev, E) {
    const S = zug(st), u = ram(st), kopf = S.spur[0];
    if (Math.hypot(u.x - kopf.x, u.y - kopf.y) > 0.04) S.spur.unshift({ x: u.x, y: u.y });
    const j = haenge(S.tueten, S.spur);
    u.slowK = 1 - Z.schwer * S.tueten.length; // jede Tüte bremst
    if (S.spur.length > j + 60) S.spur.length = j + 60;
    if (S.drueber && u.path.length) { const i = trifft(S.tueten, u.x, u.y); if (i >= 0) return umwerfen(st, i, ev, E, null); }
    for (const e of st.enemies) {
      if (e.beriet) e.opt.blind = e.beriet > st.time; // nach einer Beratung lässt die Verkäuferin sie eine Weile in Ruhe
      if (e.state === 'ko' || (e.stolpert || 0) > st.time) continue;
      if (e.type === 'iw-maita') { // schnappt sich die letzte Tüte
        const b = S.tueten.at(-1);
        if (b && S.tueten.length >= Z.maitaAb && e.state === 'patrol' && E.dist(e, b) < 0.8) {
          S.tueten.pop(); const o = wurzel(st, b); o.count--; o.done = false; e.stolpert = st.time + Z.maitaRuhe; e.path = []; e.goal = null;
          melde(ev, 'maita', b, { enemy: e.i, sagt: E.line(st, e, 'schnappt') });
        }
        continue;
      }
      if (!e.path.length && !u.path.length) continue; // stehen beide, passiert nichts
      const i = S.tueten.findIndex((b, n) => n > 0 && Math.hypot(b.x - e.x, b.y - e.y) < 0.5);
      if (i >= 0) { e.stolpert = st.time + Z.stolper; umwerfen(st, i, ev, E, e); if (st.over) return; }
    }
  },
  gestellt(st, e) { e.beriet = st.time + Z.beraten; return false; },
  gegner(st, e, dt, ev, E) {
    if (e.type !== 'iw-maita') { // Kundschaft: Liegt eine Tüte im Weg, bleibt sie erst stehen (geduld), dann steigt sie drüber und stolpert
      if (e.state !== 'patrol' || !e.path.length || (e.stolpert || 0) > st.time) return false;
      const dx = e.path[0].x + 0.5 - e.x, dy = e.path[0].y + 0.5 - e.y, d = Math.hypot(dx, dy) || 1, vx = e.x + dx / d * 0.7, vy = e.y + dy / d * 0.7;
      if (!zug(st).tueten.some(b => Math.hypot(b.x - vx, b.y - vy) < 0.6)) { e.wartet = 0; return false; }
      if (!e.wartet) { e.wartet = st.time + Z.geduld; melde(ev, 'wartet', e, { enemy: e.i }); }
      if (st.time >= e.wartet) return false;
      E.turnTo(e, Math.atan2(dy, dx), dt);
      return true;
    }
    // Maita jagt das Ende des Zugs, sobald er lang genug ist
    if ( e.state !== 'patrol' || (e.stolpert || 0) > st.time) return false;
    const S = zug(st), b = S.tueten.at(-1);
    if (!b || S.tueten.length < Z.maitaAb) return false;
    if (st.time >= e.repathAt) { e.repathAt = st.time + 350; e.path = E.pathTo(st, e, Math.floor(b.x), Math.floor(b.y)) || []; e.goal = null; }
    if (e.path.length) E.walk(e, E.enemySpeed(st, e), dt); else E.turnTo(e, E.angTo(e, b), dt);
    return true;
  },
};
const ABGABE = {
  C: ['Moment, ich rechne das kurz in Bitcoin um. Setz dich.', 'Das wären 0,02 Bitcoin gewesen. Weißt du, was die 2030 wert sind?', 'Ich trag das hoch. Als Vice President. Von Tüten.'],
  V: ['Tragen ist Sport. Nach Sport muss man nicht duschen, wenn man schon vorher nicht geduscht hat.', 'Ist da Parfüm drin? Dann trag ich mit gestrecktem Arm.', 'Zimmer 3102. Ich nehm die Treppe. Aus Prinzip.'],
};
function welle(st, ev, E) {
  const S = zug(st); S.welle++;
  for (const o of st.objs) if (o.regal) o.done = o.count >= offen(o, S.welle);
  const neu = (st.variant.wellen[S.welle] || []).map(d => E.addEnemy(st, d).i);
  const W = st.variant.sagt[S.welle];
  melde(ev, 'welle', E.mid(st.objs.find(o => o.ch === 'q')), { welle: S.welle, enemies: neu, text: W });
}

// ---------- Anzeige ----------
const TUETE = ['tuete-a', 'tuete-b', 'tuete-c'];
const glatt = new WeakMap(); // Tüte → gezeichnete Stelle (zwischen zwei Logik-Schritten weich)
export const bild = {
  gesichter: ['christian', 'viktor', 'maita'],
  tippbar: o => !(o.regal && o.done), // leere Regale fangen keine Tipps auf den Boden daneben ab
  bilder: [...['verkaeuferin', 'kundin', 'touristin', 'tourist'].map(A), ...TUETE.map(A), ...new Set(Object.values(REGALE).map(r => A(r[0])))],
  leiste: st => ({ text: 'Chaos im Laden', k: st.meter, low: st.meter >= 0.6 }),
  objekt(o, x, y, V) {
    const st = V.st;
    if (o.regal) {
      const n = offen(o, st.zug.welle) - o.count, hub = Math.sin(V.rt / 260 + o.id) * 2, an = st.units[0].busy?.obj === o.id;
      if (n <= 0) { if (V.zoom > 0.7) V.label(x, y - 6, REGALE[o.ch][2] > st.zug.welle ? 'kommt noch' : 'leer', V.PAPER, 11); return true; }
      const by = Math.round(y - 12 + hub), g = V.g; // Preistafel vor dem bunten Regal, sonst sieht man die Ware nicht
      g.fillStyle = V.INK; g.fillRect(x - 16, by - 16, 32, 32); g.fillStyle = V.GOLD; g.fillRect(x - 14, by - 14, 28, 28); g.fillStyle = V.PAPER; g.fillRect(x - 12, by - 12, 24, 24);
      V.objArt(st.legend[o.ch].art, x + (an ? Math.round(Math.sin(V.rt / 50)) : 0), by, 24);
      if (n > 1) V.label(x + 16, y - 20, `×${n}`, V.GOLD, 11);
      return true;
    }
    if (o.ch === 'C' || o.ch === 'V') {
      const weg = (o.wegBis || 0) - st.time, wer = o.ch === 'C' ? 'christian' : 'viktor';
      V.shadow(x, y + 13, 24);
      if (weg > 0) { V.label(x, y, `${Math.ceil(weg / 1000)} s`, V.PAPER, 15); V.label(x, y + 16, 'bringt hoch', V.PAPER, 10); return true; }
      if (st.zug.tueten.length) V.circle(x, y, 22 + Math.sin(V.rt / 200) * 2, V.GREEN, 0.12);
      V.gesicht(wer, x, y - 3, 28);
      if (V.zoom > 0.7) V.label(x, y + 24, 'Abgabe', st.zug.tueten.length ? V.GREEN : V.PAPER, 11);
      return true;
    }
    if (o.ch === 'q') {
      const jetzt = st.zug.da >= st.zug.ziel.at(-1) && !o.count;
      if (jetzt) V.circle(x, y, 26 + Math.sin(V.rt / 150) * 3, V.GOLD, 0.2);
      V.objArt(st.legend.q.art, x, y - 8, jetzt ? 40 : 32);
      if (jetzt) V.label(x, y - 34, 'Den Laden kaufen!', V.GOLD, 14);
      return true;
    }
    return false;
  },
  boden(V) {
    const S = V.st.zug;
    for (const e of V.st.enemies) if (e.state !== 'ko') for (const p of e.path.slice(0, 9)) { V.g.fillStyle = e.type === 'iw-maita' ? 'rgba(224,99,76,.75)' : 'rgba(22,58,44,.45)'; V.g.fillRect((p.x + 0.5) * V.TILE - 3, (p.y + 0.5) * V.TILE - 3, 6, 6); } // Laufwege der Leute
    for (let k = S.tueten.length - 1; k >= 0; k--) {
      const b = S.tueten[k], q = glatt.get(b) || { x: b.x, y: b.y };
      q.x += (b.x - q.x) * 0.35; q.y += (b.y - q.y) * 0.35; glatt.set(b, q);
      const x = q.x * V.TILE + (b.kurz ? (k % 3 - 1) * 7 : 0), y = q.y * V.TILE + (b.kurz ? 9 - k % 4 * 4 : 0), g = V.g, vor = k ? glatt.get(S.tueten[k - 1]) || S.tueten[k - 1] : V.upos(V.st.units[0]);
      if (!b.kurz) { g.strokeStyle = V.INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(vor.x * V.TILE, vor.y * V.TILE); g.stroke(); }
      V.shadow(x, y + 9, 16); V.objArt(A(TUETE[b.art]), x, y - 1 - (V.st.units[0].path.length ? Math.abs(Math.sin(V.gt / 90 + k)) * 2 : 0), 24, { rot: Math.sin(V.gt / 160 + k) * 0.06 });
    }
  },
  oben(V) { const n = V.st.zug.tueten.length; if (n) { const p = V.upos(V.st.units[0]); V.label(p.x * V.TILE + 22, p.y * V.TILE - 22, `${n}`, n >= Z.max ? V.RED : V.GOLD, 15); } },
  ereignis(e, V) {
    if (e.type !== 'zug') return false;
    const at = { x: e.x, y: e.y - 1 };
    switch (e.was) {
      case 'kauf': V.text(at, `Tüte ${e.n}`, V.GOLD, 15, 1100); V.burst(e.x, e.y - 0.4, 6, { kind: 'spark', colors: [V.GOLD, V.PAPER], speed: 40, up: 30, ms: 600, size: 1.2 }); if (e.erst) V.say({ u: e.unit }, e.sagt, 2800); V.ton('coin'); break;
      case 'ab': V.text(at, `${e.n} ${e.n === 1 ? 'Tüte' : 'Tüten'} abgegeben!`, V.GREEN, 17, 1600); if (e.trink) V.text({ x: e.x, y: e.y - 1.8 }, 'Großkundin: Chaos sinkt', V.TEAL, 13, 1900); V.say({ x: e.x, y: e.y - 0.5 }, e.sagt, 3600); V.burst(e.x, e.y - 0.3, 14, { colors: [V.GOLD, V.PINK, V.TEAL], up: 60 }); V.ton('win'); break;
      case 'um':
        for (const o of e.orte) V.burst(o.x, o.y, 6, { colors: [V.PINK, V.TEAL, V.GOLD, V.PAPER], speed: 70, up: 60, size: 4 });
        V.text(at, `${e.n} ${e.n === 1 ? 'Tüte' : 'Tüten'} umgeworfen!`, V.RED, 16, 1700);
        if (e.enemy >= 0) V.say({ e: e.enemy }, e.sagt, 2600); else V.say({ u: 0 }, 'Meine eigenen Tüten! Wer hat die da hingestellt?', 2600);
        V.ton('glas'); V.puls(); V.haptic([60, 40, 60]); break;
      case 'gleich': V.text(at, 'Gleich wieder da', V.PAPER, 13, 1600); break;
      case 'wartet': V.text({ e: e.enemy }, 'Moment …', V.AMBER, 13, 1500); break;
      case 'maita': V.say({ e: e.enemy }, e.sagt, 3200); V.text(at, 'Maita schnappt zu!', V.RED, 14, 1800); V.ton('steal'); break;
      case 'welle': V.msg(e.text, 4200); for (const i of e.enemies) V.ring(V.st.enemies[i].x, V.st.enemies[i].y, 1.4, V.AMBER, 900); V.ton('quest'); break;
      case 'kasse': V.msg('Alle Regale leer. Fehlt nur noch der Laden selbst: ab zur Kasse!', 3600); V.ton('levelup'); break;
      case 'laden': V.say({ u: e.unit }, e.sagt, 4000); V.text(at, 'GENEHMIGT!', V.GOLD, 24, 2200); V.burst(e.x, e.y - 0.5, 30, { colors: [V.GOLD, V.PAPER, V.PINK], speed: 120, up: 90, ms: 1200 }); V.ton('win'); break;
    }
    return true;
  },
};

// ---------- Figuren ----------
const kunde = (name, sprite, speed, stolpert) => ({ name, sight: 0, angle: 0, speed, hp: 60, dps: 1, sprite: A(sprite), opt: { blind: true }, lines: { stolpert } });
export const enemies = {
  'iw-verkaeuferin': { name: 'Verkäuferin', sight: 4, angle: 70, speed: 1.7, hp: 70, dps: 1, sprite: A('verkaeuferin'), opt: { talks: 3000 }, lines: {
    sus: ['Kann ich Ihnen helfen?'], talk: ['Suchen Sie etwas Bestimmtes? Ach. Alles.', 'Das steht Ihnen! Und das. Und das auch.', 'Brauchen Sie eine Tüte? Verzeihung.', 'Darf ich kurz die Karte sehen? Sie ist ja ganz warm.'],
    calm: ['Rufen Sie einfach.'], wake: ['Wo war ich? Falten.'], stolpert: ['Huch! Ist das alles von Ihnen?'] } },
  'iw-kundin': kunde('Kundin', 'kundin', 1.6, ['Pardon! Wer stellt denn hier Tüten hin?', 'Moment, das ist ja ein Zug!']),
  'iw-touristin': kunde('Frau aus dem Reisebus', 'touristin', 1.8, ['Huch! Ist das die Garderobe?', 'Gertrud, komm mal, hier liegt was umsonst!']),
  'iw-tourist': kunde('Herr aus dem Reisebus', 'tourist', 1.8, ['Ist das die Schlange zur Kasse?', 'Wir haben nur vierzig Minuten!']),
  'iw-maita': { name: 'Maita Krämer', sight: 0, angle: 0, speed: 1.9, hp: 120, dps: 1, face: 'maita', opt: { blind: true }, lines: {
    schnappt: ['Ach, die hätte ich auch genommen. Nehm ich.', 'Das ist mein Schnitt. Nicht deiner, meine Liebe.', 'Die hab ich zu Hause in echt. Aber gib mal.', 'Ihr kauft ja nur einmal im Jahr ein.'], heard: ['Moment. Sitzt das?'], calm: ['Perfekt. Wie immer.'] } },
};

const REG = ch => ({ art: A(REGALE[ch][0]), name: REGALE[ch][1], ms: 1200, quiet: true, n: 99 });
export const credits = buehne('shop', {
  id: 'iw-credits', name: 'Unlimited Credits', place: 'Boutique in der Lobby', solo: 'ramona', nofight: true, finish: 'goal', timeMs: 600_000, zoom: 0.5, unitScale: 1.4,
  regeln, bild, meter: { label: 'Chaos im Laden', decay: 0.005 },
  objective: { type: 'regel', label: 'Die Boutique leerkaufen', art: A('tuete-a') },
  intro: 'Ramona hat Unlimited Credits, die Boutique hat zwölf Regale. Tragen kann sie das nicht, ziehen schon: Jede Tüte kommt hinten an die nächste. Christian und Viktor bringen alles aufs Zimmer.',
  hint: 'Lass niemanden über den Zug stolpern: Alles ab der Stelle fällt um, geht zurück ins Regal und macht Chaos. Volle Leiste = Hausverbot. Punkte am Boden zeigen, wohin die Leute gehen. Abgeben bei Christian (Haupttür) oder Viktor (links); sechs auf einmal senken das Chaos. Maita schnappt sich die letzte Tüte, der Spiegel lenkt sie ab, die Durchsage lockt alle nach vorn. Drei Lieferungen, dann die Kasse.',
  texts: {
    success: 'Regale leer, Kasse gekauft, Laden gekauft. Der Bon ist elf Meter lang, unten steht „Unlimited Credits: genehmigt“. Ramonas erste Amtshandlung als Inhaberin: Sie dreht das Schild um. „Feierabend.“ Christian hat aufgehört zu rechnen. Er sitzt einfach nur da.',
    fail: 'In den Regalen hängt noch was. Das ist kein leergekaufter Laden, das ist ein Laden.',
    time: 'Siesta. Die Verkäuferin schließt ab: „Feierabend!“ Ramona hasst es, wenn andere das sagen.',
    meter: 'Überall Tüten, dazwischen eine Reisegruppe. Hausverbot bis morgen. Ramona fragt, was das Hausverbot kostet. Sie nimmt zwei.',
  },
  things: {},
  legend: {
    ...Object.fromEntries(Object.keys(REGALE).map(ch => [ch, REG(ch)])),
    C: { art: A('schild'), name: 'Christian an der Haupttür', ms: 800, quiet: true, n: 999, pause: 15_000 },
    V: { art: A('schild'), name: 'Viktor an der linken Tür', ms: 800, quiet: true, n: 999, pause: 18_000 },
    q: { art: A('kasse'), name: 'Kasse', ms: 2500, quiet: true, n: 99 },
    p: { art: A('spiegel'), name: 'Spiegel', ms: 700, quiet: true, n: 99, cd: 20_000, fuse: { ms: 900, r: 7, text: 'BLING!' }, done: 'Licht an.', say: 'Maita! Da steht jemand, der sieht aus wie du. Nur älter.' },
    r: { art: 'q-mikro', name: 'Durchsage', ms: 900, quiet: true, n: 99, cd: 28_000, fuse: { ms: 1500, r: 20, text: 'GRATIS PARFÜM AN DER KASSE!' }, done: 'Das Mikro knackt.', say: 'Alles muss raus. Auch ihr.' },
    s: { art: A('quittung'), name: 'Kassenbon von gestern', ms: 1200, quiet: true, done: 'Gelesen.', say: 'Drei Posten. Drei! Was machen die Leute hier den ganzen Tag?' },
    t: { art: A('mms'), name: 'Tüte M&Ms im Topf', ms: 1200, quiet: true, done: 'Gekauft. Natürlich.', say: 'Abgelaufen 2019. Micha freut sich. Kommt auf die Karte.' },
  },
  start: [8, 11],
  setze: {
    a: [[3, 4]], b: [[9, 4]], c: [[14, 4]], e: [[16, 4]], f: [[18, 3]], o: [[3, 7]], g: [[9, 7]], j: [[14, 7]], k: [[17, 7]], h: [[3, 10]], m: [[15, 9]], n: [[17, 10]],
    C: [[10, 13]], V: [[1, 9]], q: [[14, 12]], r: [[16, 12]], p: [[18, 5]], s: [[13, 12]], t: [[1, 12]],
  },
  layoutId: 'boutique', layout: { name: 'Boutique' },
  variants: [{
    id: 'vormittag', name: 'Ruhiger Vormittag', desc: 'Erst sind nur eine Verkäuferin und eine Kundin da. Mit der zweiten Lieferung kommt Maita, mit der dritten eine Reisegruppe.',
    enemies: [
      { type: 'iw-verkaeuferin', at: [13, 10], dir: 180, patrol: [[13, 10, 4000, 180], [12, 6, 4000, 0]] },
      { type: 'iw-kundin', at: [6, 5], dir: 0, patrol: [[6, 5, 5000, 90], [6, 9, 5000, 90]] },
    ],
    wellen: { 2: [{ type: 'iw-maita', at: [2, 8], dir: 0, patrol: [[2, 8, 2500], [12, 8, 2500], [12, 5, 2500]] }],
      3: [{ type: 'iw-touristin', at: [2, 8], dir: 0, patrol: [[2, 8, 3000, 0], [16, 8, 3000, 90]] }, { type: 'iw-tourist', at: [8, 9], dir: 270, patrol: [[8, 9, 3500, 270], [13, 5, 3500, 0], [2, 5, 3500, 90]] }] },
    sagt: { 2: 'Zweite Lieferung: alle Regale wieder voll. Und Maita Krämer steht in der Tür.', 3: 'Letzte Lieferung, doppelt so groß! Und draußen hält ein Reisebus.' },
  }, {
    id: 'bus', name: 'Der Reisebus steht draußen', desc: 'Vierzig Minuten Aufenthalt, und alle wollen in die Boutique. Die Gänge sind von Anfang an voll. Dafür kommt Maita erst, wenn der Bus wieder weg will.',
    enemies: [
      { type: 'iw-verkaeuferin', at: [12, 11], dir: 270, patrol: [[12, 11, 6000, 270], [16, 11, 3000, 180]] },
      { type: 'iw-touristin', at: [2, 5], dir: 0, patrol: [[2, 5, 4000, 270], [13, 5, 4000, 270]] },
      { type: 'iw-tourist', at: [15, 8], dir: 180, patrol: [[15, 8, 4000, 90], [4, 8, 4000, 270]] },
    ],
    wellen: { 2: [{ type: 'iw-kundin', at: [8, 9], dir: 0, patrol: [[8, 9, 4000, 270], [7, 5, 4000, 90], [16, 5, 4000, 90]] }],
      3: [{ type: 'iw-maita', at: [2, 8], dir: 0, patrol: [[2, 8, 2500], [12, 8, 2500], [12, 5, 2500]] }] },
    sagt: { 2: 'Zweite Lieferung! Es hat sich herumgesprochen, dass hier jemand alles kauft.', 3: 'Letzte Lieferung, doppelt so groß! Maita hat gehört, es gibt Handtaschen.' },
  }],
});
