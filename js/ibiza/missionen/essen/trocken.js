// „Lange Hose Pflicht“, Teil 3 (Viktor, Außenkarte): mit trockener Hose zurück zum Il Palazzo. Drei Wege mit eigenem Risiko (Klinkerweg: Rasen-
// sprenger, am Spa: die Frau mit dem Duschkopf, Parkplatz: Kinder mit Wasserpistolen), Hähne zum Abdrehen, Sonnenschirme als Schild, und
// „Lüften“: Viktors Wirkung auf andere, die mit nasser Hose nachlässt und die Frau vom Spa anlockt. Am Ende der Auftritt: Dieselben Kellner
// wie in Teil 1 schauen wieder auf seine Beine, und diesmal sollen sie es.
import { buehne } from '../buehne.js';
import { ansage, bei, nah } from '../ansage.js';
import { A, F, abstand, benutzt, wuerfel, sage, rufe, gehZu, rueck, beine, imBlick, blase, kegel, streifen, schrift } from './regie.js';

const PLATZ = [111, 46, 121, 58], VOR = { x: 117.5, y: 49.5 }, TUER = { x: 121.5, y: 47.5 };   // Vorplatz des Il Palazzo, seine Mitte, die Tür
const STRASSE = [[93, 61], [127, 87]], FAHRT = 14_000, HALT = 3500;                             // Straßenreinigung: hin und her
const LUEFTEN = { r: 5.6, cd: 12_000, flucht: 10_000, spur: 12_000 }, SCHAU = 3400, PRUEF = 4000, NASS_AB = 0.5;
const CHECK = ['Länge.', 'Saum.', 'Einmal drehen, bitte.', 'Bügelfalte.', 'Und jetzt … Tropfen?'], N = CHECK.length;
const JA = ['Eine Hose. Eine LANGE Hose.', 'Ich sehe keine Knie. Ich sehe wirklich keine Knie.', 'Señor. Willkommen. Das hätten Sie auch gleich haben können.'];
const inPlatz = u => u.x >= PLATZ[0] && u.x <= PLATZ[2] + 1 && u.y >= PLATZ[1] && u.y <= PLATZ[3] + 1;
const wagenBei = t => { const k = t % (2 * (FAHRT + HALT)), p = k < FAHRT ? k / FAHRT : k < FAHRT + HALT ? 1 : k < 2 * FAHRT + HALT ? 1 - (k - FAHRT - HALT) / FAHRT : 0, [a, b] = STRASSE; return { x: a[0] + (b[0] - a[0]) * p + 0.5, y: a[1] + (b[1] - a[1]) * p + 0.5, hin: k < FAHRT + HALT, steht: p === 0 || p === 1 }; };
export const radius = st => LUEFTEN.r * (1 - 0.6 * st.meter);

const regie = {
  bilder: ['hose', 'beine-lang', 'eis', 'sprenger', 'schild', 'sonnenschirm', 'wasserwagen', 'bermuda'].map(A).concat('q-dose', 'q-valve', 'fx-gas'),
  start(st) {
    st.regie = { durch: 0, stuerme: 0, spritz: 0, cp: { ...st.units[0].start }, ruhe: 0, zu: {}, schirm: 0, duft: 0, duftAn: 0, faehrte: 0, lueften: false, aus: {}, phase: 'weg', ja: 0, ober: null, check: 0, checkT: 0, gesagt: 0, wagen: wagenBei(0) };
    st.objective.total = st.objective.min = 5;
    for (const e of st.enemies) { if (e.opt.regie) Object.assign(e, { cd: 0, satt: false, ziel: 0, flucht: 0 }); if (e.type === 'iw-kellner') e.calmUntil = 1e12; } // die Kellner werden nie misstrauisch, sie schauen nur
  },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time;
    const durch = () => { // Hose durch: zurück an den letzten trockenen Platz, beim dritten Mal ist Schluss
      if (++S.durch >= 3) return R.end(st, 'fail', 'meter', ev);
      st.meter = 0.4; Object.assign(u, { x: S.cp.x, y: S.cp.y, path: [], goal: null, intent: null, busy: null, held: null }); S.ruhe = t + 5000; S.checkT = 0;
      ev.push({ type: 'thrown', unit: 0, x: u.x, y: u.y, cp: true, text: 'Durchgeweicht. Viktor wringt aus und fängt hier noch mal an.' });
    };
    const nass = (k, x) => { // der Schirm fängt ab, was er kann
      if (t < S.ruhe || st.over) return;
      if (u.thing === 'schirm') { S.schirm -= k; if (S.schirm > 0) { if (x) rufe(ev, u.x, u.y - 1.6, 'Schirm!', F.gruen, { ton: 'tap', funken: 8, farben: ['#50BEEB'] }); return; } u.thing = null; u.thingFrom = -1; rufe(ev, u.x, u.y - 1.6, 'Schirm hin!', F.rot, { ton: 'lose' }); return; }
      st.meter = Math.min(1, st.meter + k);
      if (x) rufe(ev, u.x, u.y - 1.5, x, F.blau, { ton: 'warn', funken: 10, farben: ['#50BEEB', '#A6ECF6'], wackel: true });
      if (st.meter >= 1) durch();
    };
    // --- Werkzeug: Händetrockner (Speicherpunkt), Schirm, Hähne
    if (benutzt(ev, 'f').length) { st.meter = Math.max(0, st.meter - 0.5); S.cp = { x: u.x, y: u.y }; rufe(ev, u.x, u.y - 1.5, 'Trocken geföhnt!', F.gold, { ton: 'win' }); }
    if (benutzt(ev, 's').length) S.schirm = 0.75;
    for (const ch of ['x', 'y']) if (benutzt(ev, ch).length) { S.zu[ch] = S.aus[ch] = true; for (const o of st.objs) if (st.legend[o.ch].kreis === ch) o.done = true; S.cp = { x: u.x, y: u.y }; rufe(ev, u.x, u.y - 1.6, 'Wasser ab!', F.gruen, { ton: 'win' }); }
    // --- Wasser: Sprenger und Straßenreinigung
    for (const o of st.objs) if (o.zoneOn && abstand(u, { x: o.x + 0.5, y: o.y + 0.5 }) <= st.legend[o.ch].zone.r) nass(st.legend[o.ch].nass * dt / 1000);
    S.wagen = wagenBei(t); if (!S.wagen.steht && abstand(u, S.wagen) < 3.2) nass(0.3 * dt / 1000);
    // --- Lüften: Arme hoch. Je trockener die Hose, desto weiter reicht es
    if (S.lueften) {
      S.lueften = false;
      if (t >= S.duft && !u.held) {
        S.duft = t + LUEFTEN.cd; S.duftAn = t + 1600; S.faehrte = t + LUEFTEN.spur; const r = radius(st); let n = 0;
        ev.push({ type: 'regie', x: u.x, y: u.y, ring: r, farbe: '#9BE36B', ton: 'gas', text: 'Arme hoch', size: 14 });
        for (const e of st.enemies) if (abstand(e, u) < r && e.type !== 'iw-spadame') {
          if (e.type === 'iw-oberkellner') { e.flucht = t + 1500; sage(ev, { e: e.i }, 'Moment. Frische Luft.', 2000); continue; }
          if (e.type === 'iw-kellner') { e.waitUntil = Math.max(e.waitUntil, t + 2500); e.dir = Math.atan2(e.y - u.y, e.x - u.x); e.weg = t + 2500; sage(ev, { e: e.i }, 'Ich muss kurz … dorthin schauen.', 1800); continue; }
          n++; e.flucht = t + LUEFTEN.flucht; e.calmUntil = Math.max(e.calmUntil, t + LUEFTEN.flucht); e.suspicion = 0; e.path = []; e.repathAt = 0; sage(ev, { e: e.i }, wuerfel(st, e.type === 'iw-kind' ? ['Iiiih!', 'MAMA!', 'Der war nicht duschen!'] : ['Mate. MATE.', 'Puh. Ich geh mal … weiter.', 'Ach du liebe Güte.']), 1700);
        }
        if (n) rufe(ev, u.x, u.y - 2, n === 1 ? 'Einer weniger' : `${n} weniger`, F.gruen);
      }
    }
    // --- Leute
    const lauf = (e, tempo) => { const w = e.patrol[e.ziel % e.patrol.length]; if (w && gehZu(st, R, e, { x: w.x + 0.5, y: w.y + 0.5 }, tempo, dt, 0.7)) { e.warte = (e.warte || 0) + dt; if (e.warte > w.wait) { e.warte = 0; e.ziel++; } } };
    for (const e of st.enemies) {
      if (!e.opt.regie || e.state !== 'regie') continue; // in der Giftgas-Wand oder sprachlos: rührt sich nicht
      const d = abstand(e, u), kind = e.type === 'iw-kind';
      if (e.type === 'iw-oberkellner') continue;
      if (t < e.flucht) { const w = [...e.patrol].sort((a, b) => Math.hypot(b.x - u.x, b.y - u.y) - Math.hypot(a.x - u.x, a.y - u.y))[0]; if (w) gehZu(st, R, e, { x: w.x + 0.5, y: w.y + 0.5 }, 3.2, dt, 0.7); continue; }
      if (e.type === 'iw-gaertner') { // dreht wieder auf, was Viktor abgedreht hat
        const ch = ['x', 'y'].find(c => S.zu[c]), o = ch && st.objs.find(q => q.ch === ch);
        if (o) { if (gehZu(st, R, e, { x: o.x + 0.5, y: o.y + 0.5 }, 1.9, dt, 1.6)) { S.zu[ch] = false; o.count = 0; o.done = false; for (const q of st.objs) if (st.legend[q.ch].kreis === ch) q.done = false; sage(ev, { e: e.i }, wuerfel(st, ['Wer dreht hier dauernd ab?', 'Der Rasen hat auch Durst.']), 2400); rufe(ev, o.x + 0.5, o.y - 0.8, 'Wasser marsch!', F.blau, { ton: 'warn' }); } } else lauf(e, 1.5);
        continue;
      }
      if (e.type === 'iw-spadame') { // riecht ihn aus der Nähe, nach dem Lüften quer über die Anlage
        const jagt = t > e.cd && !u.held && (d < 6.5 * (1 - 0.6 * st.meter) || (t < S.faehrte && d < 18));
        if (jagt && !e.jagt) sage(ev, { e: e.i }, wuerfel(st, ['SIE! Duschen! Sofort!', 'Ich habe Sie gerochen, bevor ich Sie gesehen habe.']), 2400);
        e.jagt = jagt;
        if (!jagt) { lauf(e, 1.6); continue; }
        gehZu(st, R, e, u, 2.35, dt, 1);
        if (d < 1.3) { e.cd = t + 11_000; e.path = []; const schirm = u.thing === 'schirm'; nass(0.32, 'Abgebraust!'); if (!schirm && !st.over) { u.held = { until: t + 1500, by: e.i }; u.path = []; u.busy = null; } sage(ev, { e: e.i }, 'Und hinter den Ohren!', 2000); }
        continue;
      }
      if (!e.satt && t > e.cd && d < (kind ? 8 : 5) && !u.held && u.busy?.obj == null) { // Kinder und Engländer kommen näher
        gehZu(st, R, e, u, kind ? 2.9 : 1.9, dt, kind ? 1.9 : 0.9);
        if (d < (kind ? 2.1 : 1.15) && (!kind || t > S.spritz)) {
          if (u.thing === (kind ? 'eis' : 'dose')) { u.thing = null; u.thingFrom = -1; e.satt = true; e.hat = kind ? A('eis') : 'q-dose'; sage(ev, { e: e.i }, kind ? 'Schoko! Danke, Mann mit Hose!' : 'Mate! Best man on the island!', 2600); rufe(ev, e.x, e.y - 1.2, 'Lässt dich in Ruhe', F.gruen, { ton: 'coin' }); continue; }
          e.cd = t + 9000; e.path = [];
          if (kind) { S.spritz = t + 1800; nass(0.15, 'Pschhht!'); // einer nach dem anderen
            sage(ev, { e: e.i }, wuerfel(st, ['Voll getroffen!', 'Du bist nass!', 'Noch mal!']), 1600); }
          else { nass(0.24, 'Bier auf der Hose!'); if (!st.over) { u.held = { until: t + 1600, by: e.i }; u.path = []; u.busy = null; } sage(ev, { e: e.i }, wuerfel(st, ['VIKTOR! Schicke Hose!', 'Look at him! A gentleman!']), 2200); }
        }
        continue;
      }
      if (kind && e.satt && !e.raus && S.phase !== 'weg') { e.raus = true; e.ziel = 0; e.path = []; e.patrol = [{ x: 106 + (S.rand = (S.rand || 0) + 1) % 6, y: 57, wait: 1e9 }]; } // zufriedene Kinder schauen vom Rand zu, statt vor den Kellnern herumzulaufen
      lauf(e, kind ? 2.4 : 1.5);
    }
    if (S.phase !== 'weg') for (const e of st.enemies) if (e.state === 'regie' && !e.gone && e !== S.ober) rueck(st, e, [u, ...st.enemies.filter(o => !o.gone)], dt); // niemand steht in jemandem drin
    if (st.over) return;
    // --- Der Auftritt: erst drei Kellner, dann der Oberkellner. Stillstehen, trocken sein, gesehen werden
    if (S.phase === 'weg' && inPlatz(u)) { S.phase = 'auftritt'; S.cp = { x: u.x, y: u.y }; ev.push({ type: 'regie', msg: 'Da sind sie wieder. Diesmal sollen sie hinschauen.', ton: 'quest' }); }
    const steht = !u.path.length && !u.held && !u.busy;
    if (S.phase === 'auftritt') for (const e of st.enemies) if (e.type === 'iw-kellner' && !e.ja) {
      if (t < (e.weg || 0) || !imBlick(st, e, u) || !inPlatz(u)) { e.schau = Math.max(0, (e.schau || 0) - dt); continue; }
      e.waitUntil = Math.max(e.waitUntil, t + 400); if (e.path.length) { e.path = []; e.goal = null; }
      if (st.meter >= NASS_AB) { if (t > (e.cd || 0)) { e.cd = t + 6000; sage(ev, { e: e.i }, wuerfel(st, ['Da tropft etwas.', 'Trocken, der Herr. Trocken.']), 2200); } continue; }
      if (!steht) continue;
      e.schau = (e.schau || 0) + dt;
      if (e.schau >= SCHAU) { e.ja = true; e.waitUntil = 1e12; sage(ev, { e: e.i }, JA[S.ja % 3], 3200); S.ja++; rufe(ev, e.x, e.y - 1.4, `Überzeugt ${S.ja}/3`, F.gold, { ton: 'win', funken: 14 }); }
    }
    if (S.phase === 'auftritt' && S.ja === 3) {
      S.phase = 'ober'; S.ober = R.addEnemy(st, { type: 'iw-oberkellner', at: [121, 47], dir: 180, regie: true }); Object.assign(S.ober, { cd: 0, flucht: 0, patrol: [] });
      ev.push({ type: 'regie', msg: 'Der Oberkellner kommt selbst. Stillhalten.', ton: 'alarm' }); sturm(2);
    }
    if (S.phase === 'ober') {
      const o = S.ober, d = abstand(o, u);
      if (o.state !== 'regie') S.checkT = 0;
      else if (t < o.flucht) gehZu(st, R, o, TUER, 2.4, dt, 0.7);
      else if (d > 1.9) { gehZu(st, R, o, u, 1.9, dt, 1.5); }
      else {
        o.path = []; R.turnTo(o, Math.atan2(u.y - o.y, u.x - o.x), dt);
        const letzte = S.check === N - 1;
        if (st.meter >= (letzte ? 0.35 : NASS_AB)) { S.checkT = 0; if (t > o.cd) { o.cd = t + 6000; sage(ev, { e: o.i }, letzte ? 'Ein Tropfen. Da. Und da. Trocknen Sie das.' : 'So nicht. Erst trocknen.', 2600); } }
        else if (steht) {
          if (!S.checkT) sage(ev, { e: o.i }, CHECK[S.check], PRUEF - 300);
          S.checkT += dt;
          if (S.checkT >= PRUEF) { S.checkT = 0; S.check++; rufe(ev, o.x, o.y - 1.5, `Bestanden ${S.check}/${N}`, F.gold, { ton: 'coin' }); if (S.check === 2 && S.stuerme < 2) sturm(st.mission.sturm || 2); }
        }
      }
    }
    // Wer überzeugt ist, hilft: Jeder Kellner fängt einmal jemanden ab, der an die Hose will
    if (S.phase === 'ober') for (const e of st.enemies) if (e.ja && !e.hilft) {
      const x = st.enemies.find(q => (q.type === 'iw-kind' || q.type === 'iw-spadame') && q.state === 'regie' && !q.satt && t > q.cd && t > q.flucht && abstand(q, u) < 4.5 && abstand(q, e) < 7);
      if (!x) continue;
      e.hilft = true; x.path = []; x.cd = t + 90_000; if (x.type === 'iw-kind') x.satt = true; e.dir = Math.atan2(x.y - e.y, x.x - e.x);
      sage(ev, { e: e.i }, x.type === 'iw-kind' ? 'Nicht auf DIESE Hose!' : 'Señora! Nicht vor meinem Restaurant!', 2600); rufe(ev, x.x, x.y - 1.3, 'Abgefangen!', F.gruen, { ton: 'coin' });
    }
    // Die Kinder haben gehört, dass hier einer trocken ist
    function sturm(n) { S.stuerme++; for (let i = 0; i < n; i++) { const von = i % 2 ? [111, 56] : [112, 48], e = R.addEnemy(st, { type: 'iw-kind', at: von, dir: 0, regie: true, ansprechbar: true, patrol: [[...von, 600], [116, 50, 600], [112, 54, 600]] }); Object.assign(e, { cd: t + 600 + i * 900, satt: false, ziel: 1, flucht: 0 }); if (!i) sage(ev, { e: e.i }, 'DA! Der mit der Hose!', 2200); } }
    for (const [ab, x] of [[0.35, 'Das war Wasser. Ich hab es genau gespürt.'], [0.7, 'Noch so ein Ding, und ich zieh sie aus.']]) if (st.meter > ab && S.gesagt < ab) { S.gesagt = ab; sage(ev, { u: 0 }, x, 2800); }
    st.objective.done = S.phase === 'weg' ? 0 : 1 + S.ja + +(S.check >= N);
  },
  // Wege und Spur machen einen Bogen um Sprenger, die gerade laufen können
  kosten(st) {
    const Z = st.objs.filter(o => st.legend[o.ch].zone && !o.done).map(o => [o.x, o.y, st.legend[o.ch].zone.r + 0.5]);
    return (x, y) => (Z.some(([a, b, r]) => Math.abs(x - a) <= r && Math.hypot(x - a, y - b) <= r) ? 12 : 0) + (st.regie.kegel?.has(y * st.w + x) ? 3 : 0);
  },
  tipp(sx, sy, st) {
    const k = st.regie.knopf; if (k && Math.abs(k.x - sx) < 34 && Math.abs(k.y - sy) < 34) { st.regie.lueften = true; return true; }
    return null;
  },
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u), t = st.time, px = p.x * TILE, py = p.y * TILE;
    if (ebene === 'boden') {
      for (const o of st.objs) { const D = st.legend[o.ch], Z = D.zone; if (!Z) continue; const x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE, zu = S.zu[D.kreis]; g.strokeStyle = zu ? 'rgba(154,160,166,.5)' : D.kreis === 'x' ? 'rgba(80,190,235,.75)' : 'rgba(190,130,240,.8)'; g.lineWidth = Z.a ? 2 : 4; g.setLineDash(Z.a ? [5, 5] : []); g.beginPath(); g.arc(x, y, Z.r * TILE, 0, 7); g.stroke(); g.setLineDash([]); if (Z.a && !zu && !o.zoneOn) V.bar(x, y + 20, 26, 1 - ((t + (Z.offset || 0)) % (Z.a + Z.b)) / Z.a, F.gruen, 4); if (zu) V.label(x, y - 20, 'aus', F.gruen, 11); }
      const r = radius(st) * TILE; g.strokeStyle = `rgba(155,227,107,${t < S.duft ? 0.18 : 0.5})`; g.lineWidth = 2; g.setLineDash([3, 7]); g.lineDashOffset = -V.rt / 50; g.beginPath(); g.arc(px, py, r, 0, 7); g.stroke(); g.setLineDash([]);
      return;
    }
    if (ebene === 'figuren') {
      const w = S.wagen, wx = w.x * TILE, wy = w.y * TILE; if (!w.steht) V.circle(wx, wy, 3.2 * TILE, F.blau, 0.14); V.shadow(wx, wy + 24, 50); V.sprite(V.img(`art/${A('wasserwagen')}.png`), wx, wy, 60, { flip: !w.hin });
      if (S.phase !== 'weg') for (const e of st.enemies) {
        const q = V.pos(e), x = q.x * TILE, y = q.y * TILE;
        if (e.type === 'iw-kellner') { if (e.ja) { g.fillStyle = F.ink; g.fillRect(x + 6, y - 24, 16, 14); g.fillStyle = F.gruen; g.fillRect(x + 7, y - 23, 14, 12); g.fillStyle = F.papier; g.fillRect(x + 9, y - 17, 3, 3); g.fillRect(x + 11, y - 15, 3, 3); g.fillRect(x + 13, y - 17, 3, 3); g.fillRect(x + 15, y - 20, 3, 3); continue; } // Haken an der Schulter statt Schrift: Drei Schilder lagen übereinander
          const sieht = t >= (e.weg || 0) && imBlick(st, e, u), ok = st.meter < NASS_AB; if (sieht) { kegel(V, st, e, ok ? F.gruen : F.blau, 0.35); blase(V, x, y, ok ? 'hose' : 'sprenger', ok ? F.gruen : F.blau); } else blase(V, x, y, 'bermuda', F.grau); if (e.schau) V.bar(x, y + 18, 30, e.schau / SCHAU, F.gold, 4); }
        if (e === S.ober) { V.bar(x, y + 18, 34, S.checkT / PRUEF, F.gold, 5); blase(V, x, y, st.meter < (S.check === N - 1 ? 0.35 : NASS_AB) ? 'hose' : 'sprenger', st.meter < (S.check === N - 1 ? 0.35 : NASS_AB) ? F.gruen : F.blau); }
      }
      beine(V, st, 'beine-lang');
      for (const e of st.enemies) if (e.hat) { const q = V.pos(e); V.sprite(V.img(`art/${e.hat}.png`), q.x * TILE + 12, q.y * TILE - 4, 16); }
      return;
    }
    if (ebene === 'oben') {
      g.fillStyle = 'rgba(190,240,255,.85)';
      const strahl = (x, y, r, n = 26) => { for (let k = 0; k < n; k++) { const a = k * 0.2417 * 2 * Math.PI + V.rt / 900, q = (V.rt / 620 + k * 0.137) % 1; g.fillRect(Math.round(x + Math.cos(a) * r * q), Math.round(y + Math.sin(a) * r * q - Math.sin(q * Math.PI) * 20), 3, 3); } };
      for (const o of st.objs) if (o.zoneOn) strahl((o.x + 0.5) * TILE, (o.y + 0.5) * TILE, st.legend[o.ch].zone.r * TILE);
      if (!S.wagen.steht) strahl(S.wagen.x * TILE, S.wagen.y * TILE + 14, 3.1 * TILE, 34);
      if (u.thing === 'schirm') { V.sprite(V.img(`art/${A('sonnenschirm')}.png`), px, py - 34, 58); V.bar(px, py - 66, 34, S.schirm / 0.75, F.gruen, 4); }
      if (st.meter > 0.3) { g.fillStyle = '#50BEEB'; for (let k = 0; k < 3; k++) { const q = (V.rt / 700 + k / 3) % 1; g.fillRect(px - 7 + k * 7, py + 34 + q * 8, 2, 4); } }
      const n = t < S.duftAn ? 16 : st.meter < 0.6 ? 3 : 1; g.fillStyle = '#9BE36B'; for (let k = 0; k < n; k++) { const q = (V.rt / 1100 + k * 0.31) % 1, a = k * 2.4, r = t < S.duftAn ? q * radius(st) * TILE : 16; g.globalAlpha = 0.85 * (1 - q); g.fillRect(Math.round(px + Math.cos(a) * r + Math.sin(q * 7 + k) * 3), Math.round(py + (t < S.duftAn ? Math.sin(a) * r : -10 - q * 16)), 4, 4); } g.globalAlpha = 1;
      return;
    }
    if (ebene !== 'schirm') return;
    streifen(V, 26);
    schrift(V, `Durchgeweicht ${S.durch} von 3`, 8, 13, S.durch === 2 ? F.rot : F.papier, 13, true);
    const k = (S.knopf = { x: 40, y: V.vh - 58 }), an = t >= S.duft; g.fillStyle = F.ink; g.fillRect(k.x - 32, k.y - 32, 64, 64); g.fillStyle = an ? '#9BE36B' : '#5f6b63'; g.fillRect(k.x - 30, k.y - 30, 60, 60); g.fillStyle = F.papier; g.fillRect(k.x - 26, k.y - 26, 52, 52); const im = V.img('art/fx-gas.png'); if (im) g.drawImage(im, k.x - 20, k.y - 25, 40, 40); if (!an) { g.fillStyle = 'rgba(30,42,34,.6)'; g.fillRect(k.x - 26, k.y - 26, 52, 52 * (S.duft - t) / LUEFTEN.cd); } schrift(V, 'Lüften', k.x, k.y + 19, F.ink, 13);
  },
};
const zeigt = st => {
  const S = st.regie, u = st.units[0], ob = ch => st.objs.filter(o => ch.includes(o.ch) && !(o.cdUntil > st.time)), grenze = S.check === N - 1 ? 0.35 : NASS_AB;
  const foen = nah(st, u, ob('f')).filter(o => abstand(o, u) < (S.phase === 'weg' ? 14 : 30));
  if (st.meter > (S.phase === 'weg' ? 0.55 : grenze - 0.04) && foen.length) return { text: 'Hose trocknen: Händetrockner', zu: foen.slice(0, 1) };
  if (S.phase === 'ober') return { text: `Stillhalten: Der Oberkellner prüft ${S.check}/${N}` };
  if (S.phase === 'auftritt') {
    const k = nah(st, u, st.enemies.filter(e => e.type === 'iw-kellner' && !e.ja));
    if (k.some(e => e.schau > 0 && imBlick(st, e, u))) return { text: 'Stillstehen: Er schaut auf die Hose' };
    return { text: `Vor den Kellner stellen: ${S.ja + 1} von 3`, zu: k.map(e => bei({ x: e.x + Math.cos(e.dir) * 1.8, y: e.y + Math.sin(e.dir) * 1.8 }, { art: A('hose') })) };
  }
  if (!S.aus.x) return { text: 'Wasser abdrehen: Haupthahn Süd', zu: ob('x') };
  if (!S.aus.y) return { text: 'Wasser abdrehen: Haupthahn Garten', zu: ob('y') };
  return { text: 'Zu den Kellnern: Vorplatz Il Palazzo', zu: [bei(VOR, { art: A('schild') })] };
};
const takt = (kreis, offset, r = 3) => ({ art: A('sprenger'), name: 'Rasensprenger', n: 0, quiet: true, kreis, nass: 0.17, zone: { r, a: 4200, b: 3600, offset } });
const dauer = (kreis, r = 3.3) => ({ art: A('sprenger'), name: 'Rasensprenger, Dauerbetrieb', n: 0, quiet: true, kreis, nass: 0.2, zone: { r } });
const R0 = (type, ...patrol) => ({ type, at: patrol[0].slice(0, 2), dir: 90, regie: true, ansprechbar: type !== 'iw-gaertner' && type !== 'iw-spadame', fest: true, patrol: patrol.map(p => [...p.slice(0, 2), p[2] ?? 2000]) });
const KELLNER = [{ type: 'iw-kellner', at: [114, 49], dir: 180, patrol: [[114, 49, 4200, 180], [117, 50, 4200, 180]] }, { type: 'iw-kellner', at: [119, 47], dir: 180, patrol: [[119, 47, 4200, 180], [118, 46, 4200, 90]] }, { type: 'iw-kellner', at: [117, 56], dir: 270, patrol: [[117, 56, 4200, 270], [116, 54, 4200, 0]] }]; // zwei auf dem Vorplatz, einer auf der Terrasse
export default buehne('out', {
  id: 'iw-hose-trocken', name: 'Lange Hose Pflicht: Trocken bleiben', life: null, nofight: true, finish: 'goal', solo: 'viktor', timeMs: 480_000, regie: ansage(regie, zeigt), meter: { label: 'Hose nass', decay: 0.006 },
  labels: [[88, 111, 'Parkplatz: Kinder'], [80, 108, 'Klinkerweg: Sprenger'], [87, 80, 'Links am Spa vorbei'], [97, 77, 'Rechts Klinkerweg']],
  objective: { type: 'regie', label: 'Der Auftritt', art: A('hose') },
  texts: { success: 'Der Oberkellner hängt das Foto von Viktors Knien ab. Alle Kellner stehen Spalier. Viktor geht hindurch, in langer, trockener Hose, setzt sich neben Hildegard und sagt: „Ich wollte sowieso Brot.“', fail: 'Kein Abendessen.', meter: 'Die Hose ist durch, zum dritten Mal. Der Oberkellner sieht die Tropfen an, dann Viktor. „Sie haben geduscht?“ Schlimmer kann man ihn nicht beleidigen.', time: 'Die Küche hat zu. Viktor steht in langer Hose vor einer dunklen Tür und hat trotzdem recht.' },
  things: { eis: { art: A('eis'), label: 'Eis' }, dose: { art: 'q-dose', label: 'Dosenbier' }, schirm: { art: A('sonnenschirm'), label: 'Schirm', slow: 0.88 } },
  legend: {
    1: takt('x', 0), 2: takt('x', 3900), 3: dauer('x'), 4: takt('y', 0), 5: takt('y', 3900), 6: dauer('y', 3),
    x: { art: 'q-valve', name: 'Haupthahn Süd', ms: 2200, quiet: true, n: 1, done: 'Zugedreht.', say: 'Den Trick kenne ich. Weihnachten. Camping. Immer dasselbe.' },
    y: { art: 'q-valve', name: 'Haupthahn Garten', ms: 2200, quiet: true, n: 1, done: 'Zugedreht.', say: 'Kein Wasser, keine Dusche. Ungeschlagen logisch.' },
    s: { art: A('sonnenschirm'), name: 'Sonnenschirm', ms: 900, quiet: true, gives: 'schirm', cd: 8000, done: 'Gegen Sonne. Und so.', say: 'Endlich ein Dach, das mitdenkt.' },
    e: { art: A('eis'), name: 'Eistruhe', ms: 900, quiet: true, gives: 'eis', done: 'Ein Eis. Für die anderen.', say: 'Bestechung ist auch nur Pädagogik.' },
    k: { art: A('kuehlbox'), name: 'Kühlbox der Engländer', ms: 900, quiet: true, gives: 'dose', done: 'Eine Dose.', say: 'Christian nennt das Betriebsmittel.' },
    f: { art: A('foen'), name: 'Händetrockner', ms: 3200, quiet: true, n: 99, cd: 14_000, done: 'Warme Luft. Kein Wasser.', say: 'Das ist die einzige Dusche, die ich gelten lasse.' },
    h: { art: 'q-aushang', name: 'Aushang am Theater', ms: 900, quiet: true, done: 'Heute: Schaumparty.', say: 'Schaum ist Seife mit Anlauf.' },
    g: { art: 'q-schlauch', name: 'Gartenschlauch', ms: 900, quiet: true, done: 'Schon zugedreht.', say: 'Den kenne ich. Weihnachten. Wir reden nicht darüber.' },
  },
  start: [73, 117],
  setze: {
    1: [[79, 108], [86, 86]], 2: [[83, 103], [92, 81]], 3: [[80, 97], [75, 98]], 4: [[104, 62], [98, 66]], 5: [[110, 65], [106, 69]], 6: [[112, 56]],
    x: [[88, 100]], y: [[102, 57]], s: [[86, 109], [90, 77], [113, 90], [102, 52]], f: [[87, 82], [107, 74], [120, 75], [115, 52]], e: [[77, 93], [106, 78], [122, 72]], k: [[79, 101], [103, 86], [111, 100]], h: [[104, 78]], g: [[77, 112]],
  },
  layoutId: 'anlage', layout: { name: 'Vom Flügel 3000 zum Il Palazzo' },
  variants: [{
    id: 'rasen', name: 'Bewässerungsplan', desc: 'Heute laufen alle Rasensprenger, und der Gärtner passt auf, dass es so bleibt. Auf dem Parkplatz üben drei Kinder zielen, vor dem Spa steht die Frau mit dem Duschkopf.',
    enemies: [...KELLNER, R0('iw-gaertner', [94, 78], [103, 60], [82, 99]), R0('iw-spadame', [107, 48], [98, 56]), R0('iw-kind', [113, 98], [112, 86]), R0('iw-kind', [116, 80], [121, 74]), R0('iw-kind', [122, 68], [116, 65]), R0('iw-englaender', [81, 91], [87, 84]), R0('iw-englaender-3', [98, 70], [104, 74]), R0('iw-englaender-2', [109, 59], [106, 66]), { type: 'maita', at: [94, 63], dir: 45, look: [45, 135], talks: 4000 }],
  }, {
    id: 'kinder', name: 'Kindergeburtstag', desc: 'Der halbe Rasen bleibt heute trocken, dafür feiert der Kinderclub draußen: sechs Wasserpistolen, verteilt auf alle Wege, und ein Animateur, der jeden mitmachen lässt.',
    over: { sturm: 3 },
    patch: [[79, 108, ','], [92, 81, '.'], [75, 98, '.'], [98, 66, ','], [106, 69, ','], [110, 65, ','], [104, 62, ',']], // ohne den Sprenger bei 104/62: Wer vor ihm auf seinen Takt wartete, stand genau auf der Spur der Straßenreinigung
    enemies: [...KELLNER, R0('iw-gaertner', [103, 60], [94, 78]), R0('iw-spadame', [98, 56], [107, 48]), R0('iw-kind', [82, 92], [82, 104]), R0('iw-kind', [94, 80], [98, 88]), R0('iw-kind', [101, 68], [108, 78]), R0('iw-kind', [110, 62], [106, 58]), R0('iw-kind', [114, 96], [112, 84]), R0('iw-kind', [121, 74], [120, 66]), R0('iw-englaender-3', [97, 74], [104, 74]), R0('iw-englaender', [100, 52], [96, 60]), { type: 'animateur', at: [98, 84], dir: 90, patrol: [[98, 84, 2500], [106, 76, 2500]], talks: 6000 }],
  }],
});
