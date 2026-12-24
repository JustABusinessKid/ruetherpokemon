// „Unlimited Credits“ (Ramona solo): die Boutique leerkaufen, im echten Laden der Karte (20 × 15 Felder).
// Kern: die Tütenschlange. Jeder Kauf hängt eine Tüte an, der Zug schleift hinter Ramona durch die engen Gänge. Wer hineinläuft, wirft
// alles ab dieser Stelle um: zurück ins Regal, das Chaos steigt. Der Ablauf (variant.plan) nutzt den Zug in jedem Abschnitt anders:
//   ziehen     kaufen und an einer der zwei Türen abgeben
//   sortiert   Christian nimmt nur Rosa, Viktor nur Türkis, und beide nur vom Ende des Zugs: Die Reihenfolge beim Kaufen zählt
//   fuehrung   Touristen halten den Zug für ihre Führung und hängen sich an; sie müssen ungesehen an der Reiseleiterin vorbei zum Bus
//   lasso      der Zug wird zum Seil: Ständer (und Leute) einkreisen; er bleibt jetzt dran und muss lang genug bleiben
//   laden      Schluss: die ganze Kasse einwickeln und stillhalten, bis der Bon gedruckt ist
// Regeln und Bild über den Haken mission.regie (js/quest/engine.js, js/quest/view.js): regeln und bild unten, zusammengesetzt in der Mission.
import { buehne } from '../buehne.js';
import { A } from './strand.js';
import { ansage, bei, nah } from '../ansage.js';

export const ZUG = { max: 12, maxSeil: 18, abstand: 0.85, frei: 3, chaos: 0.08, chaosMax: 5, chaosSeil: 0.055, aufgeraeumt: 0.3, trink: 6, trinkgeld: 0.2, maitaAb: 3, maitaRuhe: 14_000, maitaSeil: 30_000, stolper: 3500, geduld: 1300, schwer: 0.018, beraten: 18_000,
  folgt: 4.5, sieht: 900, pfiff: 9000, nah: 1.3, seilAb: 8, kasseAb: 15, reisst: 3, gefangen: 9000, gefangenMaita: 16_000, bon: 7000 };
const Z = ZUG;

// Regale: Bild der Ware, Name, wer die Tüte im Abschnitt „sortiert“ nimmt (C = Christian, rosa; V = Viktor, türkis), Ramonas Spruch
const REGALE = {
  a: ['w-hut', 'Strohhüte', 'V', 'Zwölf Hüte. Ich hab nur einen Kopf, aber ich hab auch einen Schrank.'],
  b: ['w-tuch', 'Strandtücher', 'V', 'Alle Farben. Auch die, die keiner will. Die sind dann im Sale.'],
  c: ['w-tuch', 'Seidentücher', 'V', 'Echt Seide. Steht drauf. Auf dem Schild. Aus Polyester.'],
  e: ['w-kleid', 'Sommerkleid', 'C', 'Das mit dem Hut. Und die Puppe auch, die guckt so nett.'],
  f: ['w-kleid', 'Kleid am Fenster', 'C', 'Größe egal. Unlimited ist auch eine Größe.'],
  g: ['w-tasche', 'Handtaschen', 'C', 'Ich brauch keine Tasche. Ich brauch alle Taschen.'],
  h: ['w-parfum', 'Parfüm', 'C', 'Vier Flaschen für mich. Zwei für Viktor. Er wird sie nicht nehmen.'],
  j: ['w-brille', 'Sonnenbrillen', 'C', 'Vierundzwanzig Stück. Eine für jede Stunde.'],
  k: ['w-brille', 'Lesebrillen', 'C', 'Für Christians Kontoauszüge.'],
  m: ['w-andenken', 'Schneekugeln', 'V', 'Schnee. Auf Ibiza. Nehm ich.'],
  n: ['w-andenken', 'Muschelkorb', 'V', 'Die liegen draußen umsonst. Hier haben sie ein Preisschild. Besser.'],
  o: ['w-hut', 'Kappen', 'V', 'Da steht IBIZA drauf. Falls ich vergesse, wo ich bin.'],
};
// Was ein Abschnitt zum Ziel beiträgt: jede Tüte, jeder Tourist, jeder Ständer, am Ende die Kasse
const umfang = A => (A.art === 'laden' ? 1 : A.art === 'lasso' ? A.staender.length + (A.fang ? 1 : 0) : A.regale.length + (A.gaeste || 0));
const AUFTRAG = { ziehen: 'Regale leerkaufen', sortiert: 'Sortiert abgeben', fuehrung: 'Touristen zum Bus', lasso: 'Ständer einkreisen', laden: 'Kasse einwickeln' };
const jetzt = st => st.variant.plan[st.zug.nr], seil = st => ['lasso', 'laden'].includes(jetzt(st).art), max = st => (seil(st) ? Z.maxSeil : Z.max);

const zug = st => st.zug, ram = st => st.units[0];
const melde = (ev, was, o, extra) => ev.push({ type: 'zug', was, x: o.x, y: o.y, ...extra });
const istGast = b => b.gast != null;
// Eine Tüte geht zurück ins Regal, ein Tourist steht wieder da, wo er gerade war, und braucht einen Moment
function zurueck(st, b) {
  if (istGast(b)) { Object.assign(st.enemies[b.gast], { state: 'patrol', reason: null, gone: false, x: Math.floor(b.x) + 0.5, y: Math.floor(b.y) + 0.5, path: [], goal: null, waitUntil: st.time + 1500, stolpert: st.time + 6000 }); return; }
  const o = st.objs[b.o]; o.vorrat++; o.done = false;
}
// Alles ab Stelle k fällt um. Als Seil ist der Zug verknotet: Dann reißt es nur drei heraus, der Rest rückt auf (sonst wäre jede lange
// Schlinge mit einem Stolperer weg). Chaos machen nur Tüten, und höchstens fünf auf einmal
function umwerfen(st, k, ev, E, wer) {
  const S = zug(st), weg = seil(st) ? S.tueten.splice(k, Z.reisst) : S.tueten.splice(k), at = weg[0];
  if (!weg.length) return;
  for (const b of weg) zurueck(st, b);
  const n = weg.filter(b => !istGast(b)).length;
  st.meter = Math.min(1, st.meter + (seil(st) ? Z.chaosSeil : Z.chaos) * Math.min(Z.chaosMax, n));
  melde(ev, 'um', at, { n, gaeste: weg.length - n, enemy: wer?.i ?? -1, orte: weg.map(b => ({ x: b.x, y: b.y })), sagt: wer ? E.line(st, wer, 'stolpert') : null });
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
// Mit zu(T, x, y): Ist die Schlinge vorher zu, hält sie dort an, und was danach käme, zählt nicht ('zu')
function kreuzt(st, u, path, zu = null) {
  const S = zug(st);
  if (S.tueten.length <= Z.frei) return false;
  const T = S.tueten.map(b => ({ ...b })), spur = [{ x: u.x, y: u.y }, ...S.spur];
  let x = u.x, y = u.y;
  for (const p of path) for (let zx = p.x + 0.5, zy = p.y + 0.5, d; (d = Math.hypot(zx - x, zy - y)) > 0.01;) {
    const f = Math.min(1, 0.15 / d); x += (zx - x) * f; y += (zy - y) * f;
    spur.unshift({ x, y }); haenge(T, spur);
    if (zu?.(T, x, y)) return 'zu';
    if (trifft(T, x, y) >= 0) return true;
  }
  return false;
}

// ---------- Seil: den Zug um etwas herumlegen ----------
const ring = (x0, y0, x1, y1) => { const r = []; for (let x = x0; x < x1; x++) r.push([x, y0]); for (let y = y0; y < y1; y++) r.push([x1, y]); for (let x = x1; x > x0; x--) r.push([x, y1]); for (let y = y1; y > y0; y--) r.push([x0, y]); return r; };
const KASSE = { ring: ring(12, 11, 17, 13), ecken: [[13.5, 12.5], [16.5, 12.5]] };
const ringUm = o => (o.ch === 'q' ? KASSE.ring : ring(o.x - 1, o.y - 1, o.x + 1, o.y + 1));
const kern = o => (o.ch === 'q' ? KASSE.ecken : [[o.x + 0.5, o.y + 0.5]]);
// Einmal rum, in der Richtung, in der sich die Schlinge schließt, ohne dass der eigene Zug im Weg liegt. Ein Tipp auf den Ständer genügt; von Hand laufen geht genauso
function umrunden(st, u, o, ev, E) {
  const R = ringUm(o), N = R.length, ux = Math.floor(u.x), uy = Math.floor(u.y);
  const i = R.map(([x, y], k) => [Math.hypot(x - ux, y - uy), k]).sort((a, b) => a[0] - b[0])[0][1];
  for (const d of [1, -1]) {
    const path = Array.from({ length: N }, (_, s) => { const [x, y] = R[(i + d * (s + 1) + N * 2) % N]; return { x, y }; });
    if (path.every(p => E.frei(st, p.x, p.y)) && kreuzt(st, u, path, (T, x, y) => schlingen(T, { x, y }).some(P => kern(o).every(([a, b]) => drin(P, a, b)))) === 'zu') { u.path = path; u.goal = null; Object.assign(zug(st), { drueber: false, rund: o.id ?? null }); return true; }
  }
  zug(st).rund = null;
  return E.fail(ev, u, 'interact', 'path', { obj: o.id ?? null, text: 'Da liegen meine Tüten im Weg. Erst den Zug strecken.' });
}
const drin = (poly, x, y) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) r = !r; } return r; };
// Alle Schlingen, die gerade zu sind: Ramona steht dicht an einer ihrer hinteren Tüten
function schlingen(T, u, nah = Z.nah) {
  const out = [];
  for (let k = T.length - 1; k >= 5; k--) if (!T[k].kurz && Math.hypot(T[k].x - u.x, T[k].y - u.y) < nah) out.push([u, ...T.slice(0, k + 1)]);
  return out;
}
const umKasse = st => schlingen(zug(st).tueten, ram(st), Z.nah + 0.4).some( // etwas Luft: Der Zug ruckt noch nach, wenn sie stehen bleibt
  p => KASSE.ecken.every(([x, y]) => drin(p, x, y)));

// Nächster Abschnitt: Regale füllen, Leute kommen, neue Regel ansagen
function abschnitt(st, nr, ev, E) {
  const S = zug(st); S.nr = nr;
  const A = jetzt(st);
  if (A.art !== 'laden') for (const o of st.objs) if (o.regal) { o.vorrat = A.regale.includes(o.ch) ? A.stueck || 1 : 0; o.done = !o.vorrat; }
  if (A.art === 'lasso') for (const o of st.objs) if (A.staender.includes(o.ch)) Object.assign(o, { staender: true, weg: false, done: false });
  if (nr) st.meter *= Z.aufgeraeumt; // zwischen zwei Abschnitten räumt die Verkäuferin auf
  if (A.gehen) schickeHeim(st, A.gehen, ev, E);
  for (const e of st.enemies) if (A.wege?.[e.type]) Object.assign(e, { patrol: A.wege[e.type].map(([x, y, wait]) => ({ x, y, wait, dir: null })), wp: 0, path: [], goal: null }); // neue Runde
  const neu = (A.leute || []).map(d => E.addEnemy(st, d).i);
  if (nr) melde(ev, 'abschnitt', E.mid(st.objs.find(o => o.ch === 'q')), { nr, art: A.art, enemies: neu, text: A.sagt });
}
const schickeHeim = (st, typen, ev, E) => { for (const e of st.enemies) if (typen.includes(e.type) && e.state !== 'ko' && e.task?.kind !== 'leave') E.setTask(st, e, { kind: 'leave', to: st.gate, near: E.REACH, ms: 300, end: st.time + 20_000 }, ev, 'Siesta? Dann komm ich morgen wieder.'); };
function schaffe(st, n, ev, E) {
  const S = zug(st); S.fertig += n; S.hier += n;
  if (S.hier >= umfang(jetzt(st)) && S.nr + 1 < st.variant.plan.length) { S.hier = 0; abschnitt(st, S.nr + 1, ev, E); }
}

export const regeln = {
  start(st, E) {
    st.zug = { tueten: [], spur: [{ x: ram(st).x, y: ram(st).y }], nr: 0, fertig: 0, hier: 0, trotz: 0, drueber: false, zahlt: false, rund: null, fange: null, fang: false };
    for (const o of st.objs) if (REGALE[o.ch]) o.regal = true;
    st.zug.E = E;
    abschnitt(st, 0, [], E);
    E.updateObjective(st);
  },
  ziel(st) { const n = st.variant.plan.reduce((s, A) => s + umfang(A), 0); return { done: zug(st).fertig, total: n, min: n }; },

  // Jemanden einwickeln (Tipp auf Maita oder die Reiseleiterin): hinlaufen und, wenn sie dann noch steht, einmal rum
  befehl(st, u, c, ev, E) {
    const S = zug(st), e = st.enemies[c.enemy], nein = text => E.fail(ev, u, 'regel', 'target', { text });
    if (c.was !== 'einwickeln' || !e || e.state === 'ko') return nein('Da ist niemand.');
    if (S.tueten.length < Z.seilAb) return nein(`Zum Einwickeln braucht der Zug acht Tüten. Es sind ${S.tueten.length}.`);
    if (e.path.length) return nein('Sie läuft noch. Warte, bis sie stehen bleibt.');
    const p = { x: Math.floor(e.x), y: Math.floor(e.y) }, R = ring(p.x - 1, p.y - 1, p.x + 1, p.y + 1);
    if (!R.every(([x, y]) => E.frei(st, x, y))) return nein('Hier kommt der Zug nicht einmal rum. Zu eng.');
    const wege = R.map(([x, y]) => E.pathTo(st, u, x, y)).filter(Boolean).sort((a, b) => a.length - b.length);
    for (const path of wege) { if (kreuzt(st, u, path)) continue; E.cancelBusy(u, 'befehl', ev); Object.assign(u, { path, goal: null, intent: null }); Object.assign(S, { rund: null, fange: e.i, drueber: false }); return true; }
    return nein('Da stehen meine Tüten im Weg.');
  },

  // Wege: um den eigenen Zug und um stehende Leute herum, wenn es geht
  kosten(st) {
    const S = zug(st), u = ram(st), L = S.tueten.length * Z.abstand, voll = new Map(), setz = (x, y, n) => voll.set(y * st.w + x, Math.max(voll.get(y * st.w + x) || 0, n));
    // Kommt sie nach i Kacheln an eine Stelle der Spur, die t hinter ihr liegt, hängt dort gerade die Tüte t + i: Trifft sie eine, die zählt?
    // (entlang der ganzen Spur gerechnet, nicht nur an den Tüten: Sie rücken ja weiter, während sie läuft)
    let tief = 0, zuletzt = -1;
    for (let k = 1; k < S.spur.length && tief <= L; k++) {
      const p = S.spur[k]; tief += Math.hypot(p.x - S.spur[k - 1].x, p.y - S.spur[k - 1].y);
      if (tief - zuletzt < 0.2) continue;
      zuletzt = tief;
      for (let y = Math.floor(p.y - 0.8); y <= p.y + 0.8; y++) for (let x = Math.floor(p.x - 0.8); x <= p.x + 0.8; x++) {
        const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y), t = Math.hypot(x + 0.5 - u.x, y + 0.5 - u.y) + tief;
        if (d < 0.8 && t >= (Z.frei + 1) * Z.abstand - 0.5 && t <= L + 0.8) setz(x, y, d < 0.55 ? 60 : 15);
      }
    }
    for (const e of st.enemies) if (e.state !== 'ko' && !e.path.length) setz(Math.floor(e.x), Math.floor(e.y), 8);
    return (x, y) => voll.get(y * st.w + x) || 0;
  },
  // Führt der Weg durch die eigenen Tüten, sagt sie erst Bescheid; ein zweiter Tipp heißt: trotzdem
  weg(st, u, path, ev, E) {
    const S = zug(st), quer = kreuzt(st, u, path);
    S.drueber = quer && S.trotz > st.time; S.rund = S.fange = null; // neuer Befehl: Die Runde um den Ständer ist abgesagt
    if (!quer || S.drueber) return true;
    S.trotz = st.time + 5000;
    E.fail(ev, u, 'move', 'path', { text: 'Da stehen meine Tüten! Noch mal tippen, dann steig ich drüber.' });
    return false;
  },

  darf(st, u, o, ev, E) {
    const S = zug(st), A = jetzt(st), n = S.tueten.length, nein = (text, grund = 'needs') => E.fail(ev, u, 'interact', grund, { obj: o.id, text });
    if (o.staender && A.art === 'lasso') return o.weg ? nein('Schon eingepackt.', 'done') : n < Z.seilAb ? nein(`Zum Einkreisen braucht der Zug acht Tüten. Es sind ${n}.`) : true;
    if (o.regal) return n >= max(st) ? nein(seil(st) ? 'Achtzehn Tüten. Länger wird das Seil nicht.' : 'Zwölf Tüten. Mehr zieht nicht mal Ramona. Erst abgeben.') : o.vorrat > 0 ? true : nein('Leergekauft.', 'done');
    if (o.ch === 'C' || o.ch === 'V') {
      if (seil(st)) return nein(o.ch === 'C' ? 'Christian: „Behalt sie. Du brauchst jetzt jeden Meter.“' : 'Viktor: „Ich hab Feierabend. Aus Prinzip.“');
      if (!n) return nein(o.ch === 'C' ? 'Christian: „Und wo ist die Ware?“' : 'Viktor: „Ich trag nur, was da ist.“');
      if (nimmt(st, o.ch)) return true;
      return nein(A.art === 'sortiert' ? (o.ch === 'C' ? 'Christian: „Das Letzte da ist türkis. Ich nehm nur Rosa.“' : 'Viktor: „Hinten hängt was Rosanes. Damit geh ich nicht durch die Lobby.“') : 'Viktor: „Touristen trag ich nicht. Der Bus steht an der Haupttür.“');
    }
    if (o.ch === 'q') return A.art !== 'laden' ? nein('Erst die Ware. Dann der Laden.') : o.count ? nein('Gehört ihr schon.', 'done') : n < Z.kasseAb ? nein(`Für die Kasse braucht der Zug fünfzehn Tüten. Es sind ${n}.`) : true;
    return null;
  },
  fertig(st, u, o, ev, E) {
    const S = zug(st), A = jetzt(st);
    if (o.staender && A.art === 'lasso') { if (!o.weg) umrunden(st, u, o, ev, E); return true; }
    if (o.regal) {
      if (!(o.vorrat > 0) || S.tueten.length >= max(st)) return true;
      o.vorrat--; o.done = !o.vorrat; o.count++;
      S.tueten.push({ o: o.id, x: S.tueten.at(-1)?.x ?? u.x, y: S.tueten.at(-1)?.y ?? u.y, kurz: true, fuer: REGALE[o.ch][2], art: A.art === 'sortiert' ? (REGALE[o.ch][2] === 'C' ? 0 : 1) : S.tueten.length % 3 });
      melde(ev, 'kauf', E.mid(o), { unit: u.i, n: S.tueten.length, sagt: REGALE[o.ch][3], erst: o.count === 1 });
      return true;
    }
    if (o.ch === 'C' || o.ch === 'V') {
      const n = nimmt(st, o.ch);
      if (!n) return true;
      if (o.wegBis > st.time) { // noch oben: Ramona bleibt an der Tür stehen und versucht es gleich wieder
        if (S.wartet !== o.wegBis) { S.wartet = o.wegBis; melde(ev, 'gleich', E.mid(o), {}); }
        u.intent = { kind: 'interact', obj: o.id, range: E.REACH, near: E.REACH };
        return true;
      }
      const ab = S.tueten.splice(S.tueten.length - n), gaeste = ab.filter(istGast).length, gross = n >= (A.art === 'ziehen' ? Z.trink : 4);
      o.wegBis = st.time + (A.pause || st.legend[o.ch].pause);
      if (gross) st.meter = Math.max(0, st.meter - Z.trinkgeld);
      const L = gaeste ? BUS : ABGABE[o.ch];
      melde(ev, 'ab', E.mid(o), { unit: u.i, n: n - gaeste, gaeste, trink: gross, sagt: L[Math.floor(st.rng() * L.length) % L.length] });
      schaffe(st, n, ev, E);
      return true;
    }
    if (o.ch === 'q') {
      if (!S.zahlt) { umrunden(st, u, o, ev, E); return true; }
      o.count = 1; o.done = true; S.zahlt = false; schaffe(st, 1, ev, E);
      melde(ev, 'laden', E.mid(o), { unit: u.i, sagt: 'Unlimited Credits. Piep. Die Kasse, den Laden und die Schleife drumherum.' });
      return true;
    }
    return false;
  },

  vorab(st, dt, ev, E) {
    const S = zug(st), u = ram(st), kopf = S.spur[0];
    if (Math.hypot(u.x - kopf.x, u.y - kopf.y) > 0.04) S.spur.unshift({ x: u.x, y: u.y });
    const j = haenge(S.tueten, S.spur);
    u.slowK = 1 - Z.schwer * S.tueten.length; // jede Tüte bremst
    if (S.spur.length > j + 60) S.spur.length = j + 60;
    if (S.drueber && u.path.length) { const i = trifft(S.tueten, u.x, u.y); if (i >= 0) return umwerfen(st, i, ev, E, null); }
    schlinge(st, ev, E);
    if (st.over) return;
    if (S.fange != null && !u.held && !u.busy && !u.intent && !u.path.length) { // bei ihr angekommen: Schlinge legen, wenn sie noch dasteht
      const e = st.enemies[S.fange]; S.fange = null;
      if (e.path.length || S.tueten.length < Z.seilAb) melde(ev, 'entwischt', e, { enemy: e.i }); else umrunden(st, u, { x: Math.floor(e.x), y: Math.floor(e.y), ch: '-' }, ev, E);
    }
    if (S.rund != null && !u.held && !u.busy && !u.intent && !u.path.length) { // unterwegs angesprochen worden: Runde zu Ende laufen
      const o = st.objs[S.rund];
      if (o.weg || o.count || S.zahlt || S.tueten.length < (o.ch === 'q' ? Z.kasseAb : Z.seilAb)) S.rund = null; else umrunden(st, u, o, ev, E);
    }
    for (const e of st.enemies) {
      if (e.beriet) e.opt.blind = e.beriet > st.time; // nach einer Beratung lässt die Verkäuferin sie eine Weile in Ruhe
      if (e.state === 'ko' || (e.stolpert || 0) > st.time || STARR.has(e.state)) continue;
      const letzte = S.tueten.at(-1);
      if (e.type === 'iw-maita') { // schnappt sich die letzte Tüte
        if (letzte && S.tueten.length >= Z.maitaAb && e.state === 'patrol' && E.dist(e, letzte) < 0.8) {
          zurueck(st, S.tueten.pop()); Object.assign(e, { stolpert: st.time + (seil(st) ? Z.maitaSeil : Z.maitaRuhe), path: [], goal: null });
          melde(ev, 'maita', letzte, { enemy: e.i, sagt: E.line(st, e, 'schnappt') });
        }
        continue;
      }
      if (e.type === 'iw-reiseleiterin') zaehlt(st, e, dt, ev, E);
      if (hoertZu(st, e)) { // Tourist: hängt sich ans Ende
        const ende = letzte || u; // ohne Tüte am Zug laufen sie Ramona selbst hinterher
        if (e.state === 'patrol' && S.tueten.length < max(st) && E.dist(e, ende) < 0.9) {
          S.tueten.push({ gast: e.i, sprite: ENEMY(e), x: e.x, y: e.y, kurz: true });
          Object.assign(e, { state: 'ko', gone: true, path: [], goal: null, bait: null });
          melde(ev, 'mit', ende, { enemy: e.i, sagt: MIT[S.tueten.length % MIT.length] });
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
    const S = zug(st), letzte = S.tueten.at(-1) || (hoertZu(st, e) ? ram(st) : null), ruhe = (e.stolpert || 0) > st.time;
    if (e.state !== 'patrol') return false;
    const jagt = e.type === 'iw-maita' ? S.tueten.length >= Z.maitaAb : hoertZu(st, e) && letzte && S.tueten.length < max(st) && E.dist(e, letzte) < Z.folgt;
    if (jagt && !ruhe) { // Maita jagt das Ende des Zugs, Touristen laufen ihm hinterher
      if (st.time >= e.repathAt) { e.repathAt = st.time + 350; e.path = E.pathTo(st, e, Math.floor(letzte.x), Math.floor(letzte.y)) || []; e.goal = null; }
      if (e.path.length) E.walk(e, E.enemySpeed(st, e), dt); else E.turnTo(e, E.angTo(e, letzte), dt);
      return true;
    }
    if (e.type === 'iw-maita' || hoertZu(st, e) || !e.path.length || ruhe) return false;
    // Alle anderen: Liegt eine Tüte im Weg, bleiben sie erst stehen (geduld), dann steigen sie drüber und stolpern
    const dx = e.path[0].x + 0.5 - e.x, dy = e.path[0].y + 0.5 - e.y, d = Math.hypot(dx, dy) || 1, vx = e.x + dx / d * 0.7, vy = e.y + dy / d * 0.7;
    if (!S.tueten.some(b => Math.hypot(b.x - vx, b.y - vy) < 0.6)) { e.wartet = 0; return false; }
    if (!e.wartet) { e.wartet = st.time + Z.geduld; melde(ev, 'wartet', e, { enemy: e.i }); }
    if (st.time >= e.wartet) return false;
    E.turnTo(e, Math.atan2(dy, dx), dt);
    return true;
  },
};
const STARR = new Set(['stunned', 'bribed', 'eating', 'talk']); // bestochen, satt oder benommen: stolpert nicht
const TOURIST = new Set(['iw-touristin', 'iw-tourist']);
const hoertZu = (st, e) => jetzt(st).art === 'fuehrung' && TOURIST.has(e.type);
const ENEMY = e => enemies[e.type].sprite;
// Wie viele nimmt dieser Träger vom Ende des Zugs?
function nimmt(st, wer) {
  const T = zug(st).tueten, A = jetzt(st);
  let n = 0;
  while (n < T.length) { const b = T[T.length - 1 - n]; if (A.art === 'sortiert' ? b.fuer !== wer : wer === 'V' && istGast(b)) break; n++; }
  return n;
}
// Reiseleiterin: Sieht sie ihre Leute im Zug, pfeift sie alle zurück. Ramona selbst und die Tüten sind ihr egal
function zaehlt(st, e, dt, ev, E) {
  const S = zug(st), da = st.time >= (e.pfiff || 0) && e.state === 'patrol' && S.tueten.some(b => istGast(b) && !b.kurz && E.sieht(st, e, b.x, b.y));
  if (da && !e.merkt) melde(ev, 'zaehlt', e, { enemy: e.i });
  e.merkt = da ? (e.merkt || 0) + dt : Math.max(0, (e.merkt || 0) - dt);
  if (e.merkt < Z.sieht) return;
  const g = S.tueten.filter(istGast);
  S.tueten = S.tueten.filter(b => !istGast(b));
  for (const b of g) { zurueck(st, b); E.setTask(st, st.enemies[b.gast], { kind: 'pfiff', to: { x: e.x, y: e.y }, near: E.REACH, ms: 2500 }, ev); }
  Object.assign(e, { merkt: 0, pfiff: st.time + Z.pfiff });
  melde(ev, 'pfiff', e, { enemy: e.i, n: g.length, sagt: E.line(st, e, 'pfiff') });
}
// Schlinge zu: Was darin steht, gehört Ramona. Ständer sind gekauft, Leute stehen eine Weile fest, um die Kasse herum läuft der Bon
function schlinge(st, ev, E) {
  const S = zug(st), A = jetzt(st), u = ram(st), q = st.objs.find(o => o.ch === 'q');
  if (S.zahlt) { if (u.busy?.obj === q.id && umKasse(st)) return; S.zahlt = false; if (u.busy?.obj === q.id) E.cancelBusy(u, 'befehl', ev); melde(ev, 'riss', E.mid(q), {}); return; }
  const P = schlingen(S.tueten, u);
  if (!P.length) return;
  for (const p of P) {
    if (jetzt(st) !== A) return; // mit der letzten Schlinge fing schon der nächste Abschnitt an
    const st1 = A.art === 'lasso' ? st.objs.filter(o => o.staender && !o.weg && drin(p, o.x + 0.5, o.y + 0.5)) : [];
    const leute = st.enemies.filter(e => e.state !== 'ko' && !hoertZu(st, e) && !((e.schlinge || 0) > st.time) && drin(p, e.x, e.y));
    for (const e of leute) {
      const ms = e.type === 'iw-maita' ? Z.gefangenMaita : Z.gefangen;
      Object.assign(e, { schlinge: st.time + ms + 4000, stolpert: st.time + ms + 1500 });
      E.setTask(st, e, { kind: 'schlinge', ms }, ev);
      const zaehlt = A.fang === e.type && !S.fang;
      melde(ev, 'gefangen', e, { enemy: e.i, zaehlt, sagt: E.line(st, e, 'schlinge') || 'Moment. Wo ist denn hier der Ausgang?' });
      if (zaehlt) { S.fang = true; u.path = []; schaffe(st, 1, ev, E); }
    }
    if (st1.length) {
      u.path = []; u.intent = null; u.goal = null;
      for (const o of st1) Object.assign(o, { weg: true, done: true });
      st.meter = Math.max(0, st.meter - (st1.length > 1 ? 0.3 : 0.05));
      melde(ev, 'paket', E.mid(st1[0]), { unit: u.i, n: st1.length, sagt: PAKET[S.fertig % PAKET.length] });
      schaffe(st, st1.length, ev, E);
      return;
    }
    if (A.art === 'laden' && !q.count && !u.held && KASSE.ecken.every(([x, y]) => drin(p, x, y))) {
      Object.assign(u, { path: [], intent: null, goal: null, busy: { kind: 'use', obj: q.id, unit: null, t: 0, ms: Z.bon, hold: false, ready: false, noiseAt: 0 } });
      S.zahlt = true; melde(ev, 'zahlt', E.mid(q), { unit: u.i }); return;
    }
  }
}
const MIT = ['Ah, hier geht die Führung lang!', 'Gertrud, komm, die Dame hat ein System.', 'Ist das inklusive?', 'Endlich jemand mit Plan.', 'Was sehen wir jetzt? Taschen?', 'Ich lauf einfach mal mit.'];
const BUS = ['Bitte einsteigen. Fragen zu Bitcoin beantworte ich während der Fahrt.', 'Vierzig Minuten Aufenthalt? Da schaff ich die Grundlagen. Setzen Sie sich.'];
const PAKET = ['Einmal rum, mit Schleife. Nehm ich.', 'Den Ständer auch. Woran sollen die sonst hängen?', 'Das ist kein Lasso. Das ist Geschenkband.', 'Steht im Weg. Also gehört es mir.', 'Die Puppe kommt ins Gästezimmer.', 'Der Letzte. Fast hätte ich ihn übersehen.'];
const ABGABE = {
  C: ['Moment, ich rechne das kurz in Bitcoin um. Setz dich.', 'Das wären 0,02 Bitcoin gewesen. Weißt du, was die 2030 wert sind?', 'Ich trag das hoch. Als Vice President. Von Tüten.'],
  V: ['Tragen ist Sport. Nach Sport muss man nicht duschen, wenn man schon vorher nicht geduscht hat.', 'Ist da Parfüm drin? Dann trag ich mit gestrecktem Arm.', 'Zimmer 3102. Ich nehm die Treppe. Aus Prinzip.'],
};
// ---------- Führung ----------
// Was jetzt dran ist, je Abschnitt. Gezeigt wird zuerst, was sie erreicht, ohne in den eigenen Zug zu laufen; liegt er überall im Weg, erst strecken
const STRECKEN = [[7, 8], [12, 11], [15, 11], [16, 8], [12, 5], [7, 5]].map(([x, y]) => ({ x, y }));
const zeigt = st => {
  const S = zug(st), A = jetzt(st), u = ram(st), n = S.tueten.length, R = st.objs.filter(o => o.regal && o.vorrat > 0 && !(o.staender && !o.weg)), C = st.objs.find(o => o.ch === 'C'), V = st.objs.find(o => o.ch === 'V');
  const da = l => { const w = l.filter(o => !((o.wegBis || 0) > st.time + 1500)); return w.length ? w : l; }, weg = o => S.E.pathTo(st, u, Math.floor(o.x), Math.floor(o.y), S.E.REACH);
  const ruhig = l => { const w = l.filter(o => !st.enemies.some(e => e.type === 'iw-kundin' && !e.gone && e.patrol.some(p => Math.hypot(p.x - o.x, p.y - o.y) < 4))); return seil(st) && w.length ? w : l; }; // wo die Kundin auf und ab geht, läuft sie immer wieder durch den Zug
  const zu = (l, wort) => {
    const frei = nah(st, u, l).find(o => { const p = weg(o); return p && !kreuzt(st, u, p); });
    if (frei) return { text: wort(frei), zu: [frei] };
    const s = l.length && STRECKEN.filter(o => Math.hypot(o.x - u.x, o.y - u.y) > 2.5).find(o => { const p = weg(o); return p && !kreuzt(st, u, p); });
    return s ? { text: 'Tüten im Weg: erst den Zug strecken', zu: [s] } : { text: l.length ? wort(l[0]) : 'Kurz warten', zu: l.slice(0, 1) };
  };
  const name = o => st.legend[o.ch].name, kauf = l => zu(ruhig(l), o => `Einkaufen: ${name(o)}`), ab = l => zu(da(l), o => `Tüten abgeben: ${o.ch === 'C' ? 'Christian, Haupttür' : 'Viktor, linke Tür'}`);
  if (S.zahlt) return { text: 'Stillhalten: Der Bon druckt' };
  const kurz = st.meter > 0.4 ? 2 : 9; // liegt schon viel herum, führt der Weg früher zum Abgeben: Ein kurzer Zug fällt nicht um
  if (A.art === 'ziehen') return n >= Math.min(5, kurz) || (!R.length && n) ? ab([C, V]) : kauf(R);
  if (A.art === 'sortiert') { // eine Farbe nach der anderen
    const von = f => R.filter(o => REGALE[o.ch][2] === f), f = S.tueten.at(-1)?.fuer || (von('C').length ? 'C' : 'V'), farbe = f === 'C' ? 'Rosa' : 'Türkis';
    return n >= Math.min(4, kurz) || !von(f).length ? zu([f === 'C' ? C : V], () => `${farbe} abgeben: ${f === 'C' ? 'Christian, Haupttür' : 'Viktor, linke Tür'}`) : zu(von(f), o => `Nur ${farbe} kaufen: ${name(o)}`);
  }
  if (A.art === 'fuehrung') {
    const g = S.tueten.filter(istGast).length, wer = st.enemies.filter(e => TOURIST.has(e.type) && e.state !== 'ko');
    if (g >= 2 || (n && !wer.length && !R.length) || n >= 8) return zu([C], () => (g ? 'Touristen zum Bus: Christian, Haupttür' : 'Tüten abgeben: Christian, Haupttür'));
    return n < 2 && R.length || !wer.length ? kauf(R) : { text: 'Tourist einsammeln: vorbeilaufen', zu: nah(st, u, wer).slice(0, 1).map(e => bei(e, { art: ENEMY(e) })) };
  }
  if (A.art === 'lasso') {
    const offen = st.objs.filter(o => o.staender && !o.weg), f = !offen.length && st.enemies.find(e => e.type === A.fang);
    if (n < Z.seilAb + 1 && R.length) return kauf(R);
    return f ? { text: f.path.length ? 'Warten, bis die Reiseleiterin steht' : 'Einwickeln: Reiseleiterin antippen', zu: f.path.length ? [] : [bei(f, { art: ENEMY(f) })] } : zu(offen, o => `Einwickeln: ${name(o)} antippen`);
  }
  return n < Z.kasseAb + 1 && R.length ? kauf(R) : zu(st.objs.filter(o => o.ch === 'q'), () => 'Einwickeln: Kasse antippen');
};
// ---------- Anzeige ----------
const TUETE = ['tuete-a', 'tuete-b', 'tuete-c'];
const FARBE = { C: '#F29BC8', V: '#3FC1B0' };
// Preistafel vor dem bunten Regal, sonst sieht man die Ware nicht
function tafel(V, art, x, y, rahmen) {
  const g = V.g; x = Math.round(x); y = Math.round(y);
  g.fillStyle = V.INK; g.fillRect(x - 17, y - 17, 34, 34); g.fillStyle = rahmen; g.fillRect(x - 15, y - 15, 30, 30); g.fillStyle = V.PAPER; g.fillRect(x - 12, y - 12, 24, 24);
  V.objArt(art, x, y, 24);
}
const glatt = new WeakMap(); // Tüte → gezeichnete Stelle (zwischen zwei Logik-Schritten weich)
export const bild = {
  gesichter: ['christian', 'viktor', 'maita'],
  auftrag: st => { const A = jetzt(st), S = zug(st); return A.fang && !S.fang && S.hier === A.staender.length ? 'Reiseleiterin einwickeln' : AUFTRAG[A.art]; },
  gegnerTipp: (st, e) => (['iw-maita', 'iw-reiseleiterin'].includes(e.type) && seil(st) ? { was: 'einwickeln', enemy: e.i } : null),
  tippbar: o => !(o.regal && o.done && !(o.staender && !o.weg)), // leere Regale fangen keine Tipps auf den Boden daneben ab
  bilder: [...['verkaeuferin', 'kundin', 'touristin', 'tourist', 'reiseleiterin'].map(A), ...TUETE.map(A), ...new Set(Object.values(REGALE).map(r => A(r[0])))],
  leiste: st => ({ text: 'Chaos im Laden', k: st.meter, low: st.meter >= 0.6 }),
  objekt(o, x, y, V) {
    const st = V.st;
    const A1 = jetzt(st), g = V.g;
    if (o.staender && A1.art === 'lasso' && !o.weg) { // Ständer zum Einkreisen: gestrichelter Rahmen dort, wo der Zug liegen muss
      const lang = st.zug.tueten.length >= Z.seilAb;
      g.save(); g.setLineDash([7, 5]); g.lineDashOffset = -V.rt / 40; g.lineWidth = 3; g.strokeStyle = lang ? V.GOLD : 'rgba(22,58,44,.55)'; g.strokeRect(x - V.TILE, y - V.TILE, V.TILE * 2, V.TILE * 2); g.restore();
      tafel(V, st.legend[o.ch].art, x, y - 10, lang ? V.GOLD : V.PAPER);
      return true;
    }
    if (o.staender && o.weg) { V.objArt(A(TUETE[o.id % 3]), x, y - 8, 28); V.bitmap('star', x + 12, y + 4, 1.4, V.GOLD); return true; } // Stern statt Schrift: „eingepackt“ stand oben rechts übereinander
    if (o.regal) {
      if (!(o.vorrat > 0)) return true;
      const an = st.units[0].busy?.obj === o.id, f = A1.art === 'sortiert' ? FARBE[REGALE[o.ch][2]] : V.GOLD;
      tafel(V, st.legend[o.ch].art, x + (an ? Math.round(Math.sin(V.rt / 50)) : 0), y - 12 + Math.sin(V.rt / 260 + o.id) * 2, f);
      if (o.vorrat > 1) V.label(x + 16, y - 20, `×${o.vorrat}`, V.GOLD, 11);
      return true;
    }
    if (o.ch === 'C' || o.ch === 'V') {
      const weg = (o.wegBis || 0) - st.time, wer = o.ch === 'C' ? 'christian' : 'viktor', frei = !seil(st), n = frei && st.zug.tueten.length ? nimmt(st, o.ch) : 0, sort = A1.art === 'sortiert';
      V.shadow(x, y + 13, 24);
      if (weg > 0 && frei) { V.label(x, y, `${Math.ceil(weg / 1000)} s`, V.PAPER, 15); V.label(x, y + 16, 'bringt hoch', V.PAPER, 10); return true; }
      if (sort) { g.fillStyle = V.INK; g.fillRect(x - 20, y - 23, 40, 40); g.fillStyle = FARBE[o.ch]; g.fillRect(x - 18, y - 21, 36, 36); }
      if (n) V.circle(x, y, 24 + Math.sin(V.rt / 200) * 2, V.GREEN, 0.12);
      V.gesicht(wer, x, y - 3, 28);
      if (V.zoom > 0.7 && frei) V.label(x, y + 24, sort ? (o.ch === 'C' ? 'nimmt Rosa' : 'nimmt Türkis') : A1.art === 'fuehrung' && o.ch === 'C' ? 'Zum Bus' : 'Abgabe', n ? V.GREEN : V.PAPER, 11);
      return true;
    }
    if (o.ch === 'q') {
      const am = A1.art === 'laden' && !o.count, lang = st.zug.tueten.length >= Z.kasseAb;
      if (am && !st.zug.zahlt) { g.save(); g.setLineDash([9, 6]); g.lineDashOffset = -V.rt / 40; g.lineWidth = 4; g.strokeStyle = lang ? V.GOLD : 'rgba(22,58,44,.55)'; g.strokeRect(12.5 * V.TILE, 11.5 * V.TILE, 5 * V.TILE, 2 * V.TILE); g.restore(); }
      V.objArt(st.legend.q.art, x, y - 8, am ? 40 : 32);
      if (am) V.label(x + 16, y - 34, st.zug.zahlt ? 'Bon druckt … stillhalten!' : lang ? 'Einwickeln!' : `Zug: ${st.zug.tueten.length}/${Z.kasseAb}`, V.GOLD, 13);
      return true;
    }
    return false;
  },
  male(ebene, st, V) {
    if (ebene === 'gruppe') { const n = V.st.zug.tueten.length; if (n) { const p = V.upos(V.st.units[0]); V.label(p.x * V.TILE + 22, p.y * V.TILE - 22, `${n}`, n >= max(V.st) ? V.RED : V.GOLD, 15); }
      for (const e of V.st.enemies) if (e.type === 'iw-reiseleiterin' && e.merkt > 0) V.bar(e.x * V.TILE, e.y * V.TILE - 26, 30, e.merkt / Z.sieht, V.RED, 4); }
    if (ebene !== 'boden') return;
    const S = V.st.zug;
    for (const e of V.st.enemies) if (e.state !== 'ko') for (const p of e.path.slice(0, 9)) { V.g.fillStyle = e.type === 'iw-maita' ? 'rgba(224,99,76,.75)' : 'rgba(22,58,44,.45)'; V.g.fillRect((p.x + 0.5) * V.TILE - 3, (p.y + 0.5) * V.TILE - 3, 6, 6); } // Laufwege der Leute
    const F = jetzt(V.st).fang, f = F && !S.fang && V.st.enemies.find(e => e.type === F && e.state !== 'ko');
    if (f) { // Reiseleiterin gehört auch auf den Bon: Rahmen, sobald sie steht
      const fx = Math.floor(f.x) + 0.5, fy = Math.floor(f.y) + 0.5, steht = !f.path.length;
      if (steht) { V.g.save(); V.g.setLineDash([7, 5]); V.g.lineDashOffset = -V.rt / 40; V.g.lineWidth = 3; V.g.strokeStyle = S.tueten.length >= Z.seilAb ? V.PINK : 'rgba(22,58,44,.4)'; V.g.strokeRect((fx - 1) * V.TILE, (fy - 1) * V.TILE, 2 * V.TILE, 2 * V.TILE); V.g.restore(); }
      V.label(f.x * V.TILE, f.y * V.TILE + 24, 'auch einpacken', V.PINK, 11);
    }
    if (S.zahlt) { const u = V.st.units[0]; V.g.strokeStyle = V.GOLD; V.g.lineWidth = 5; V.g.beginPath(); V.g.moveTo(u.x * V.TILE, u.y * V.TILE); for (const b of S.tueten) V.g.lineTo(b.x * V.TILE, b.y * V.TILE); V.g.stroke(); }
    for (let k = S.tueten.length - 1; k >= 0; k--) {
      const b = S.tueten[k], q = glatt.get(b) || { x: b.x, y: b.y };
      q.x += (b.x - q.x) * 0.35; q.y += (b.y - q.y) * 0.35; glatt.set(b, q);
      const x = q.x * V.TILE + (b.kurz ? (k % 3 - 1) * 7 : 0), y = q.y * V.TILE + (b.kurz ? 9 - k % 4 * 4 : 0), g = V.g, vor = k ? glatt.get(S.tueten[k - 1]) || S.tueten[k - 1] : V.upos(V.st.units[0]);
      if (!b.kurz) { g.strokeStyle = V.INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(vor.x * V.TILE, vor.y * V.TILE); g.stroke(); }
      if (istGast(b)) { V.shadow(x, y + 12, 20); V.objArt(b.sprite, x, y - 4 - (V.st.units[0].path.length ? Math.abs(Math.sin(V.gt / 95 + k)) * 3 : 0), 30); continue; }
      V.shadow(x, y + 9, 16); V.objArt(A(TUETE[b.art]), x, y - 1 - (V.st.units[0].path.length ? Math.abs(Math.sin(V.gt / 90 + k)) * 2 : 0), 24, { rot: Math.sin(V.gt / 160 + k) * 0.06 });
    }
  },
  ereignis(e, V) {
    if (e.type !== 'zug') return false;
    const at = { x: e.x, y: e.y - 1 };
    switch (e.was) {
      case 'kauf': V.text(at, `Tüte ${e.n}`, V.GOLD, 15, 1100); V.burst(e.x, e.y - 0.4, 6, { kind: 'spark', colors: [V.GOLD, V.PAPER], speed: 40, up: 30, ms: 600, size: 1.2 }); if (e.erst) V.say({ u: e.unit }, e.sagt, 2800); V.ton('coin'); break;
      case 'ab': V.text(at, e.gaeste ? `${e.gaeste} ${e.gaeste === 1 ? 'Tourist' : 'Touristen'} im Bus!` : `${e.n} ${e.n === 1 ? 'Tüte' : 'Tüten'} abgegeben!`, V.GREEN, 17, 1600); if (e.trink) V.text({ x: e.x, y: e.y - 1.8 }, 'Großkundin: Chaos sinkt', V.TEAL, 13, 1900); V.say({ x: e.x, y: e.y - 0.5 }, e.sagt, 3600); V.burst(e.x, e.y - 0.3, 14, { colors: [V.GOLD, V.PINK, V.TEAL], up: 60 }); V.ton('win'); break;
      case 'um':
        for (const o of e.orte) V.burst(o.x, o.y, 6, { colors: [V.PINK, V.TEAL, V.GOLD, V.PAPER], speed: 70, up: 60, size: 4 });
        V.text(at, e.n ? `${e.n} ${e.n === 1 ? 'Tüte' : 'Tüten'} umgeworfen!` : 'Führung aufgelöst!', V.RED, 16, 1700);
        if (e.enemy >= 0) V.say({ e: e.enemy }, e.sagt, 2600); else V.say({ u: 0 }, 'Meine eigenen Tüten! Wer hat die da hingestellt?', 2600);
        V.ton('glas'); V.puls(); V.haptic([60, 40, 60]); break;
      case 'gleich': V.text(at, 'Gleich wieder da', V.PAPER, 13, 1600); break;
      case 'wartet': V.text({ e: e.enemy }, 'Moment …', V.AMBER, 13, 1500); break;
      case 'maita': V.say({ e: e.enemy }, e.sagt, 3200); V.text(at, 'Maita schnappt zu!', V.RED, 14, 1800); V.ton('steal'); break;
      case 'abschnitt': V.msg(e.text, 6500); for (const i of e.enemies) V.ring(V.st.enemies[i].x, V.st.enemies[i].y, 1.4, V.AMBER, 900); V.ton('levelup'); break;
      case 'mit': V.say({ x: e.x, y: e.y - 0.6 }, e.sagt, 2400); V.text(at, 'hängt sich an', V.TEAL, 13, 1200); V.ton('catch'); break;
      case 'zaehlt': V.text({ e: e.enemy }, 'Moment. Sind das meine?', V.AMBER, 13, 1000); V.ton('warn'); break;
      case 'pfiff': V.say({ e: e.enemy }, e.sagt, 3400); V.text(at, 'TRIIIL!', V.RED, 20, 1500); V.ton('pfeifen'); V.puls(); V.haptic([60, 40, 60]); break;
      case 'entwischt': V.text(at, 'Weg ist sie', V.AMBER, 14, 1400); V.ton('warn'); break;
      case 'gefangen': V.say({ e: e.enemy }, e.sagt, 3000); V.text(at, e.zaehlt ? 'Mit auf den Bon!' : 'eingewickelt!', e.zaehlt ? V.GOLD : V.TEAL, e.zaehlt ? 18 : 15, 1700); V.ton('catch'); break;
      case 'paket': V.text(at, e.n > 1 ? `${e.n} auf einmal!` : 'Eingepackt!', V.GOLD, 18, 1700); if (e.n > 1) V.text({ x: e.x, y: e.y - 1.9 }, 'Doppelschleife: Chaos sinkt', V.TEAL, 13, 1900); V.burst(e.x, e.y - 0.3, 18, { colors: [V.GOLD, V.PINK, V.TEAL], up: 70 }); V.say({ u: e.unit }, e.sagt, 2800); V.ton('win'); break;
      case 'zahlt': V.text(at, 'SCHLEIFE SITZT!', V.GOLD, 20, 1800); V.msg('Der Bon druckt. Stillhalten, und keiner darf an die Schleife!', 4000); V.ton('coin'); break;
      case 'riss': V.text(at, 'Bon gerissen!', V.RED, 18, 1700); V.msg('Die Schleife ist auf. Noch mal einwickeln.', 2600); V.ton('lose'); V.puls(); break;
      case 'laden': V.say({ u: e.unit }, e.sagt, 4000); V.text(at, 'GENEHMIGT!', V.GOLD, 24, 2200); V.burst(e.x, e.y - 0.5, 30, { colors: [V.GOLD, V.PAPER, V.PINK], speed: 120, up: 90, ms: 1200 }); V.ton('win'); break;
    }
    return true;
  },
};

// ---------- Figuren ----------
const kunde = (name, sprite, speed, stolpert) => ({ name, sight: 0, angle: 0, speed, hp: 60, dps: 1, sprite: A(sprite), opt: { blind: true }, lines: { stolpert } });
export const enemies = {
  'iw-verkaeuferin': { name: 'Verkäuferin', sight: 4, angle: 70, speed: 1.7, hp: 70, dps: 1, sprite: A('verkaeuferin'), quits: true, opt: { talks: 3000 }, lines: {
    sus: ['Kann ich Ihnen helfen?'], talk: ['Suchen Sie etwas Bestimmtes? Ach. Alles.', 'Das steht Ihnen! Und das. Und das auch.', 'Brauchen Sie eine Tüte? Verzeihung.', 'Darf ich kurz die Karte sehen? Sie ist ja ganz warm.'],
    calm: ['Rufen Sie einfach.'], wake: ['Wo war ich? Falten.'], schlinge: ['Soll ich mich mit einpacken?'], stolpert: ['Huch! Ist das alles von Ihnen?'] } },
  'iw-kundin': kunde('Kundin', 'kundin', 1.6, ['Pardon! Wer stellt denn hier Tüten hin?', 'Moment, das ist ja ein Zug!']),
  'iw-touristin': kunde('Frau aus dem Reisebus', 'touristin', 1.8, ['Huch! Ist das die Garderobe?', 'Gertrud, komm mal, hier liegt was umsonst!']),
  'iw-tourist': kunde('Herr aus dem Reisebus', 'tourist', 1.8, ['Ist das die Schlange zur Kasse?', 'Wir haben nur vierzig Minuten!']),
  'iw-reiseleiterin': { name: 'Reiseleiterin', sight: 4.5, angle: 80, speed: 1.4, hp: 70, dps: 1, sprite: A('reiseleiterin'), opt: { confiscate: 'nichts' }, lines: {
    pfiff: ['GRUPPE SONNENSCHEIN! Zu mir! Die Dame ist NICHT die Führung!', 'Hiergeblieben! Ich hab achtunddreißig gezählt. Es waren vierzig!', 'Bitte alle dem Fähnchen folgen! Dem FÄHNCHEN!'], stolpert: ['Wer lässt denn hier Gepäck stehen? Ist das von uns?'], schlinge: ['Zusammenbleiben! … Oh. Ich bin allein.'] } },
  'iw-maita': { name: 'Maita Krämer', sight: 0, angle: 0, speed: 1.9, hp: 120, dps: 1, face: 'maita', opt: { blind: true }, lines: {
    schnappt: ['Ach, die hätte ich auch genommen. Nehm ich.', 'Das ist mein Schnitt. Nicht deiner, meine Liebe.', 'Die hab ich zu Hause in echt. Aber gib mal.', 'Ihr kauft ja nur einmal im Jahr ein.'], schlinge: ['Entschuldigung? Ich bin KEINE Ware!', 'Mach das ab. Das ist ja nicht mal Seide.'], heard: ['Moment. Sitzt das?'], calm: ['Perfekt. Wie immer.'] } },
};

const REG = ch => ({ art: A(REGALE[ch][0]), name: REGALE[ch][1], ms: 1000, quiet: true, n: 99 });
export const credits = buehne('shop', {
  id: 'iw-credits', name: 'Unlimited Credits', place: 'Boutique in der Lobby', solo: 'ramona', nofight: true, finish: 'goal', timeMs: 900_000, zoom: 1, zoomGenau: 0.75, unitScale: 1.2,
  regie: ansage({ ...regeln, ...bild }, zeigt), meter: { label: 'Chaos im Laden', decay: 0.005 },
  // Dauer kürzer als Abklingzeit: Bestechen und M&Ms sind eine Atempause, kein Dauerzustand
  faehigkeiten: {
    mms: { ms: 8000, cd: 26_000, texts: ['Köder an einen Punkt. Der Nächste, der vorbeikommt, isst und steht 8 s still. Maita auch.', 'Wurf bis 6 Kacheln.', 'Familienpackung: reicht für zwei.'] },
    credits: { ms: 12_000, cd: 32_000, texts: ['Wer direkt neben ihr steht, bekommt Einkaufsgeld und zählt 12 s lang nach. Stolpert solange über nichts.', 'Gilt hier wie Stufe 1. Mehr als Unlimited geht nicht.', 'Gilt hier wie Stufe 1.'] },
    horde: { ms: 9000 },
  },
  objective: { type: 'regie', label: 'Die Boutique leerkaufen', art: A('tuete-a') },
  texts: {
    success: 'Regale leer, Ständer eingepackt, die Kasse trägt eine Schleife. Der Bon ist elf Meter lang, unten steht „Unlimited Credits: genehmigt“. Ramonas erste Amtshandlung als Inhaberin: Sie dreht das Schild um. „Feierabend.“ Christian hat aufgehört zu rechnen. Er sitzt einfach nur da.',
    fail: 'In den Regalen hängt noch was. Das ist kein leergekaufter Laden, das ist ein Laden.',
    time: 'Siesta. Die Verkäuferin schließt ab: „Feierabend!“ Ramona hasst es, wenn andere das sagen.',
    meter: 'Überall Tüten, dazwischen die Kundschaft. Hausverbot bis morgen. Ramona fragt, was das Hausverbot kostet. Sie nimmt zwei.',
  },
  things: {},
  legend: {
    ...Object.fromEntries(Object.keys(REGALE).map(ch => [ch, REG(ch)])),
    C: { art: A('schild'), name: 'Christian an der Haupttür', ms: 800, quiet: true, n: 999, pause: 15_000 },
    V: { art: A('schild'), name: 'Viktor an der linken Tür', ms: 800, quiet: true, n: 999, pause: 18_000 },
    q: { art: A('kasse'), name: 'Kasse', ms: 100, quiet: true, n: 99 },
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
    id: 'vormittag', name: 'Maita war zuerst da', desc: 'Der Laden ist fast leer, aber Maita Krämer kauft heute auch ein, und zwar am liebsten aus deinem Zug. Nicht stehen bleiben, das Billigste nach hinten.',
    enemies: [
      { type: 'iw-verkaeuferin', at: [13, 10], dir: 180, patrol: [[13, 10, 4000, 180], [12, 6, 4000, 0]] },
      { type: 'iw-kundin', at: [6, 5], dir: 0, patrol: [[6, 5, 5000, 90], [6, 9, 5000, 90]] },
    ],
    plan: [
      { art: 'ziehen', regale: 'abeghjmo' },
      { art: 'sortiert', regale: 'abcefghjkmno', pause: 7000, sagt: 'Neue Ware, jetzt sortiert! Christian nimmt nur Rosa, Viktor nur Türkis, beide nur vom Ende des Zugs. Und Maita ist da.',
        leute: [{ type: 'iw-maita', at: [2, 8], dir: 0, patrol: [[2, 8, 2500], [12, 8, 2500], [12, 5, 2500]] }] },
      { art: 'lasso', regale: 'abfgho', stueck: 3, staender: 'cejkmn', sagt: 'Die Ständer will sie auch! Mit acht Tüten antippen: einmal rum, eingepackt. Die Tüten sind jetzt verknotet und bleiben dran. Auch Maita lässt sich einwickeln.' },
      { art: 'laden', regale: 'abfgho', gehen: ['iw-kundin'], wege: { 'iw-verkaeuferin': [[3, 13, 20_000], [6, 11, 3000]] }, sagt: 'Siesta, die Kundschaft geht. Bleibt die Kasse: fünfzehn Tüten, einmal ganz herum, dann stillhalten, bis der Bon gedruckt ist.' },
    ],
  }, {
    id: 'bus', name: 'Der Reisebus steht draußen', desc: 'Vierzig Minuten Aufenthalt, und die Reisegruppe sucht ihre Führung. Sie wird deinen Zug dafür halten. Hier zählt nicht Tempo, sondern der Weg: an der Reiseleiterin vorbei.',
    enemies: [
      { type: 'iw-verkaeuferin', at: [11, 10], dir: 180, patrol: [[11, 10, 5000, 180], [6, 11, 3000, 0]] },
      { type: 'iw-touristin', at: [2, 5], dir: 0, patrol: [[2, 5, 4000, 270], [13, 5, 4000, 270]] },
      { type: 'iw-tourist', at: [15, 8], dir: 180, patrol: [[15, 8, 4000, 90], [4, 8, 4000, 270]] },
    ],
    plan: [
      { art: 'ziehen', regale: 'abceghjkmo' },
      { art: 'fuehrung', regale: 'acfhkn', gaeste: 8, pause: 7000, sagt: 'Die Touristen halten den Zug für ihre Führung und hängen sich an. Bring alle acht zum Bus (Christian). Die Reiseleiterin darf sie nicht sehen!',
        leute: [
          { type: 'iw-reiseleiterin', at: [7, 8], dir: 0, patrol: [[7, 8, 3500, 0], [12, 8, 3500, 270], [12, 5, 3500, 180], [7, 5, 3500, 90]] },
          { type: 'iw-touristin', at: [17, 9], dir: 180, patrol: [[17, 9, 3500, 180], [13, 9, 3500, 270]] },
          { type: 'iw-tourist', at: [3, 13], dir: 0, patrol: [[3, 13, 3500, 270], [6, 11, 3500, 0]] },
          { type: 'iw-touristin', at: [2, 3], dir: 90, patrol: [[2, 3, 3500, 90], [7, 3, 3500, 90]] },
          { type: 'iw-touristin', at: [12, 3], dir: 180, patrol: [[12, 3, 3500, 90], [16, 5, 3500, 180]] },
          { type: 'iw-tourist', at: [4, 8], dir: 0, patrol: [[4, 8, 3500, 0], [4, 5, 3500, 90]] },
          { type: 'iw-tourist', at: [17, 6], dir: 180, patrol: [[17, 6, 3500, 180], [15, 6, 3500, 90]] },
        ] },
      { art: 'lasso', regale: 'abfgho', stueck: 3, staender: 'cejkmn', sagt: 'Der Bus ist voll, jetzt die Ständer! Mit acht Tüten antippen: einmal rum, eingepackt. Die Tüten sind jetzt verknotet und bleiben dran. Die Reiseleiterin nimmt sie auch, die kann organisieren: antippen, wenn sie stehen bleibt.', fang: 'iw-reiseleiterin', wege: { 'iw-reiseleiterin': [[12, 9, 25_000], [7, 10, 25_000]] } },
      { art: 'laden', regale: 'abfgho', gehen: ['iw-reiseleiterin'], wege: { 'iw-verkaeuferin': [[3, 13, 20_000], [6, 11, 3000]] }, sagt: 'Der Bus fährt, die Reiseleiterin muss mit. Bleibt die Kasse: fünfzehn Tüten, einmal ganz herum, dann stillhalten, bis der Bon gedruckt ist.' },
    ],
  }],
});
