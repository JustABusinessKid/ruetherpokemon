// „Nur noch Bier“ (Christian, Xtra Time): Zwischen 1 und 7 Uhr gibt es nur Bier, und das Fass ist endlich. Jeder Engländer holt sich selbst eins,
// setzt sich, trinkt, kommt wieder. Christian trägt ein Tablett durch dieses Hin und Her. Lenken statt schleichen: Lockbier, Fußball, Dosen.
import { buehne } from '../buehne.js';
import { ansage, bei, nah } from '../ansage.js';
import { A, F, abstand, mitte, benutzt, wuerfel, sage, rufe, gehZu, zeiger, tippZeiger, streifen, schrift } from './regie.js';

const HAHN = { x: 6.5, y: 5.5 }, SCHLANGE = [[5, 4], [5, 3], [6, 3], [7, 3], [8, 3], [11, 4], [17, 4], [19, 4], [20, 3]];  // Reihe 4 bleibt frei: da läuft Christian
const TEMPO = [1, 0.97, 0.92, 0.85, 0.76], TRAGEN = 4;
const WILL = { hildegard: 2, viktor: 4, micha: 4, ramona: 4 };
const DANKE = {
  hildegard: ['Bier? Morgens um sechs? Na gut. Stell hin.', 'Hast du auch was gegessen, Junge?'], viktor: ['Bier ist flüssig. Aber wenigstens kein Wasser.', 'Noch eins. Wir sind mitten in der Diskussion.', 'Hopfen ist ein Kraut. Das ist quasi Salat.', 'Mein Argument steht noch. Ich nicht.'],
  micha: ['Leg es auf die Bande. Ich hab gleich gewonnen.', 'Gegen wen? Gegen mich. Ist knapp.', 'Lag im Handgelenk. Noch eins.', 'Letzte Runde. Sag ich seit zwei.'], ramona: ['Umsonst? Dann zwei.', 'Kann man die Krüge mitnehmen?', 'Ich hab schon drei in der Tasche. Krüge.'],
};
const SITZE = [[9, 7], [11, 7], [14, 7], [18, 7], [9, 8], [15, 8], [20, 7], [21, 10], [22, 11], [11, 12], [15, 12], [18, 12]];
const OI = ['One more!', 'Noch eins. Ist ja Frühstück.', 'It’s five o’clock somewhere. Hier sogar.', 'Zapf’s!'], ECHT = ['OI! QUEUE!', 'Die Schlange ist heilig, mate!', 'Hinten anstellen! Wir sind keine Tiere!'];

const regie = {
  bilder: ['bier', 'fass', 'hahn', 'schirm'].map(A).concat('q-dose', 'q-tablett'),
  start(st) {
    const L = {}; for (const id of Object.keys(WILL)) L[id] = { e: st.enemies.find(e => e.type === id), will: WILL[id], n: 0, ab: 0 };
    const voll = st.mission.fass || 88;
    st.regie = { L, fass: voll, voll, tablett: 0, eigenes: false, tv: 0, lock: null, stoss: 0, kette: [], mit: -10_000, leer: false };
    let k = 0;
    for (const e of st.enemies) if (/^iw-(engl|braeut)/.test(e.type)) {
      if (e.opt.freund) continue;
      if (st.mission.polonaise && e.patrol.length) { st.regie.kette.push(e); Object.assign(e, { spur: [], ziel: 0, warte: 0 }); continue; }
      const s = SITZE[k++ % SITZE.length]; Object.assign(e, { wie: 'trinkt', sitz: { x: s[0] + 0.5, y: s[1] + 0.5 }, bis: 3000 + k * 3400, bier: true }); e.x = s[0] + 0.5; e.y = s[1] + 0.5;
    }
    st.objective.total = st.objective.min = Object.values(WILL).reduce((a, b) => a + b, 0) + 1;
  },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time, gaeste = st.enemies.filter(e => e.wie), rest = Object.values(S.L).reduce((a, m) => a + m.will - m.n, 0);
    const weg = (n, x, y) => { S.fass = Math.max(0, S.fass - n); rufe(ev, x ?? HAHN.x, (y ?? HAHN.y) - 1.4, `−${n}`, F.rot, { size: 13, ms: 900 }); };
    // --- Christian: zapfen, abstellen, ausschenken
    if (benutzt(ev, 'h').length && S.fass > 0) {
      const wartend = gaeste.filter(e => e.wie === 'schlange').length;
      if (!rest) { S.eigenes = true; weg(1); rufe(ev, u.x, u.y - 1.4, 'Eins für mich!', F.gold, { ton: 'win', funken: 18 }); }
      else if (S.tablett < TRAGEN) { S.tablett++; weg(1); if (wartend >= 2 && t > S.tv) { st.meter = Math.min(1, st.meter + 0.055 * wartend); if (st.meter > 0.6) { const e = gaeste.find(q => q.wie === 'schlange'); if (e) sage(ev, { e: e.i }, wuerfel(st, ECHT), 1800); } } }
      else rufe(ev, u.x, u.y - 1.4, 'Tablett voll', F.rot, { size: 13 });
      if (st.meter >= 1) { st.meter = 0.35; const n = S.tablett; S.tablett = 0; u.held = { until: t + 4000, by: gaeste[0]?.i ?? -1 }; u.path = []; rufe(ev, u.x, u.y - 1.6, n ? `Vorgedrängelt! ${n} ${n === 1 ? 'Krug' : 'Krüge'} weg` : 'Vorgedrängelt!', F.rot, { ton: 'lose', wackel: true, msg: 'Die Schlange hat dir das Tablett abgenommen.' }); }
    }
    for (const e of benutzt(ev, 'l')) { // Lockbier: ein Krug auf den Stehtisch, und alles in der Nähe rennt hin
      if (!S.tablett) { rufe(ev, e.x, e.y - 1.2, 'Dafür brauchst du einen vollen Krug', F.rot, { size: 13 }); st.objs[e.obj].cdUntil = 0; continue; }
      S.tablett--; S.lock = { x: e.x, y: e.y, bis: t + 13_000 }; rufe(ev, e.x, e.y - 1.3, 'FREIBIER!', F.gold, { size: 20, ring: 9, ton: 'quest' });
      for (const q of gaeste) if (q.wie !== 'satt' && abstand(q, S.lock) < 10) Object.assign(q, { wie: 'lockt', path: [], repathAt: 0 });
    }
    if (benutzt(ev, 'f').length) { S.tv = t + 9500; S.tor = false; ev.push({ type: 'regie', msg: 'Wiederholung von gestern. Alle schauen hin.', ton: 'pfeifen' }); }
    if (S.tv && t >= S.tv && !S.tor) { // Tor: Alle jubeln, das Bier fliegt, und dann will jeder ein neues
      S.tor = true; S.tv = 0; rufe(ev, 14, 2.4, 'TOOOR!', F.gold, { size: 26, ring: 12, ton: 'win' });
      for (const q of gaeste) if (q.wie === 'trinkt') { rufe(ev, q.x, q.y - 1, 'Platsch', F.gold, { size: 11, funken: 8, farben: [F.gold, '#FFFAE8'] }); q.bier = false; q.bis = t + 1500 + st.rng() * 6000; }
    }
    for (const [id, m] of Object.entries(S.L)) if (S.tablett && m.n < m.will && abstand(u, m.e) < 1.9 && t > m.ab && !u.held) {
      m.ab = t + 500; S.tablett--; sage(ev, { e: m.e.i }, DANKE[id][m.n % DANKE[id].length], 2400); m.n++; rufe(ev, m.e.x, m.e.y - 1.3, `${m.n}/${m.will}`, m.n === m.will ? F.gold : F.papier, { ton: m.n === m.will ? 'win' : 'coin', funken: m.n === m.will ? 12 : 0 });
    }
    u.slowK = TEMPO[S.tablett];
    const kipp = (n, x) => { const k = Math.min(n, S.tablett); S.tablett -= k; S.stoss = t + 4000; rufe(ev, u.x, u.y - 1.4, x, F.rot, { ton: 'glas', wackel: true, funken: 14, farben: [F.gold, '#FFFAE8'] }); };
    // --- Engländer
    const reihe = gaeste.filter(e => e.wie === 'schlange' || e.wie === 'geht').sort((a, b) => a.nr - b.nr);
    for (const e of gaeste) {
      if (u.thing === 'dose' && e.wie !== 'satt' && abstand(e, u) < 1.5) { u.thing = null; u.thingFrom = -1; Object.assign(e, { wie: 'satt', bis: t + 75_000, path: [] }); sage(ev, { e: e.i }, 'Eine Dose? Für mich? You’re a gentleman.', 2600); rufe(ev, e.x, e.y - 1.3, 'Bleibt sitzen', F.gruen, { ton: 'catch' }); }
      if (S.tablett && u.path.length && t > S.stoss && e.wie !== 'satt' && e.wie !== 'trinkt' && abstand(e, u) < 0.55) { kipp(1, 'Angerempelt!'); sage(ev, { e: e.i }, wuerfel(st, ['Sorry, mate!', 'Oh! Schade drum.', 'Das kann man noch auflecken.']), 1600); }
      if (e.wie === 'satt') { if (!gehZu(st, R, e, e.sitz, 1.7, dt, 0.5) || t < e.bis) continue; e.wie = 'trinkt'; e.bis = t; e.bier = false; }
      if (e.wie === 'lockt') { if (!S.lock || t > S.lock.bis) { e.wie = 'zurueck'; e.bier = false; e.bis = 0; } else gehZu(st, R, e, S.lock, 3, dt, 1.2 + (e.i % 3) * 0.35); continue; }
      if (t < S.tv) { R.turnTo(e, -Math.PI / 2, dt); continue; } // schaut Fußball
      if (e.wie === 'trinkt') { if (t >= e.bis) { e.wie = 'geht'; e.bier = false; e.nr = S.nr = (S.nr || 0) + 1; if (abstand(e, u) < 7 && st.rng() < 0.5) sage(ev, { e: e.i }, wuerfel(st, OI), 1500); } continue; }
      if (e.wie === 'zurueck') { if (gehZu(st, R, e, e.sitz, 2, dt, 0.5)) { e.wie = 'trinkt'; e.bis = e.bier ? t + 15_000 + st.rng() * 12_000 : t + 2500; } continue; }
      const i = reihe.indexOf(e), da = gehZu(st, R, e, mitte(SCHLANGE[Math.min(i, SCHLANGE.length - 1)]), 2, dt, 0.45); // geht oder steht in der Schlange
      if (da) { e.wie = 'schlange'; e.path = []; R.turnTo(e, Math.atan2(HAHN.y - e.y, HAHN.x - e.x), dt); }
      if (i === 0 && da) { e.zapft = (e.zapft || 0) + dt; if (e.zapft > 2300 && S.fass > 0) { e.zapft = 0; weg(1); e.bier = true; e.wie = 'zurueck'; e.repathAt = 0; } } else e.zapft = 0;
    }
    if (S.lock && t > S.lock.bis) S.lock = null;
    // --- Polonaise: eine Kette, die ihre Runde zieht, am Hahn für alle nimmt und jeden mitnimmt, den sie berührt
    const K = S.kette;
    if (K.length) {
      const a = K[0], lockt = S.lock && abstand(a, S.lock) < 9, w = lockt ? { x: S.lock.x - 0.5, y: S.lock.y - 0.5, wait: 1e9 } : a.patrol[a.ziel % a.patrol.length];
      if (t >= S.tv && gehZu(st, R, a, { x: w.x + 0.5, y: w.y + 0.5 }, 2.2, dt, lockt ? 1.3 : 0.6)) { a.warte += dt; if (a.warte > w.wait) { a.warte = 0; a.ziel++; } if (!lockt && abstand(a, HAHN) < 2.6 && !a.genommen) { a.genommen = true; const n = Math.min(K.length, S.fass); weg(n); for (const q of K) q.bier = true; sage(ev, { e: a.i }, 'Eine Runde für die Braut! Die bin ich!', 2400); } }
      if (abstand(a, HAHN) > 6) a.genommen = false;
      if (!a.spur.length || abstand(a, a.spur[0]) > 0.15) { a.spur.unshift({ x: a.x, y: a.y }); if (a.spur.length > 60) a.spur.pop(); }
      K.forEach((q, i) => { if (i) { const p = a.spur[Math.min(a.spur.length - 1, i * 6)]; if (p) { q.dir = Math.atan2(p.y - q.y, p.x - q.x) || q.dir; q.x = p.x; q.y = p.y; } } });
      if (t > S.mit + 24_000 && !u.held && K.some(q => abstand(q, u) < 0.7)) { S.mit = t + 2600; u.held = { until: S.mit, by: a.i }; u.path = []; u.busy = null; u.intent = null; u.goal = null; if (S.tablett) kipp(1, 'Mitgezogen!'); else rufe(ev, u.x, u.y - 1.4, 'Mitgezogen!', F.rot, { ton: 'warn' }); sage(ev, { e: a.i }, 'Hände auf die Schultern! Und kick!', 2200); }
      if (t < S.mit && u.held) { const p = a.spur[Math.min(a.spur.length - 1, K.length * 6)]; if (p) { u.x = p.x; u.y = p.y; } }
    }
    const fertig = Object.values(S.L).reduce((s, m) => s + m.n, 0), fehlt = st.objective.total - 1 - fertig;
    if (!fehlt && !S.eigenes && S.tablett) { S.tablett--; S.eigenes = true; rufe(ev, u.x, u.y - 1.4, 'Eins für mich!', F.gold, { ton: 'win', funken: 18 }); } // steht noch eins auf dem Tablett, ist es seins
    st.objective.done = fertig + +S.eigenes;
    if (!S.leer && S.fass <= 10) { S.leer = true; ev.push({ type: 'regie', msg: 'Das Fass klingt hohl. Noch zehn Krüge.', ton: 'warn' }); }
    if (S.fass <= 0 && !S.eigenes && fehlt + 1 > S.tablett) R.end(st, 'fail', 'leer', ev);
  },
  tipp: tippZeiger,
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u), t = st.time, bier = V.img(`art/${A('bier')}.png`);
    if (ebene === 'boden') { // Fass hinter dem Tresen mit Füllstand
      const x = 7.1 * TILE, y = 6.6 * TILE; V.sprite(V.img(`art/${A('fass')}.png`), x, y, 44); const k = S.fass / S.voll; g.fillStyle = F.ink; g.fillRect(x + 20, y - 20, 9, 42); g.fillStyle = k < 0.25 ? F.rot : F.gold; g.fillRect(x + 22, y + 20 - 38 * k, 5, 38 * k);
      if (S.lock) { V.circle(S.lock.x * TILE, S.lock.y * TILE, 1.8 * TILE, F.gold, 0.15); V.sprite(bier, S.lock.x * TILE, S.lock.y * TILE - 14, 18); }
      return;
    }
    if (ebene === 'figuren') {
      for (const e of st.enemies) {
        if (!e.wie && !S.kette.includes(e)) continue;
        const q = V.pos(e), x = q.x * TILE, y = q.y * TILE;
        if (e.bier) V.sprite(bier, x + 12, y - 1, 14);
        if (e.wie === 'satt') V.sprite(V.img('art/q-dose.png'), x + 12, y - 1, 14);
        if (e.wie === 'schlange' && e.zapft) V.bar(x, y - 24, 22, e.zapft / 2300, F.gold, 3);
        else if (e.wie === 'geht') V.label(x, y - 24, 'Durst!', F.rot, 10);
      }
      for (const m of Object.values(S.L)) { const q = V.pos(m.e), x = q.x * TILE, y = q.y * TILE, r = m.will - m.n; if (r > 0) { const b = Math.sin(V.rt / 240) * 2; g.fillStyle = F.ink; g.fillRect(x - 19, y - 43 + b, 38, 20); g.fillStyle = F.papier; g.fillRect(x - 18, y - 42 + b, 36, 18); V.sprite(bier, x - 8, y - 33 + b, 15); schrift(V, `${r}`, x + 9, y - 32 + b, F.ink, 15); } else V.label(x, y - 22, 'versorgt', F.gruen, 11); }
      return;
    }
    if (ebene === 'oben') { if (S.tablett) { const x = p.x * TILE, y = p.y * TILE - 27; V.sprite(V.img('art/q-tablett.png'), x, y + 6, 34); for (let i = 0; i < S.tablett; i++) V.sprite(bier, x - 15 + i * 10, y - 5 + Math.sin(V.rt / 90 + i) * (u.path.length ? 1.6 : 0), 15); } return; }
    if (ebene !== 'schirm') return;
    streifen(V, 42);
    const k = S.fass / S.voll, w = V.vw - 158;
    schrift(V, 'Fass', 8, 12, F.papier, 13, true); g.fillStyle = '#4b5a50'; g.fillRect(44, 5, w, 14); g.fillStyle = k < 0.25 ? (Math.floor(V.rt / 250) % 2 ? F.rot : F.gold) : F.gold; g.fillRect(44, 5, w * k, 14); g.fillStyle = '#FFFAE8'; if (k > 0) g.fillRect(44 + w * k - 3, 5, 3, 14); schrift(V, `${S.fass}`, 44 + w / 2, 12, F.ink, 13);
    let x = 14; for (const [id, m] of Object.entries(S.L)) { V.faceFrame(g, V.img(V.face(id)), x + 4, 31, 18, null, { color: m.n === m.will ? F.gruen : F.gold }); schrift(V, `${m.n}/${m.will}`, x + 17, 32, m.n === m.will ? F.gruen : F.papier, 12, true); x += Math.min(62, (V.vw - 60) / 4); }
    const z = [], offen = Object.entries(S.L).filter(([, m]) => m.n < m.will);
    if (S.tablett) for (const [id, m] of offen) z.push({ x: m.e.x, y: m.e.y, gesicht: id });
    if (S.tablett < TRAGEN) { const o = st.objs.find(q => q.ch === 'h'); z.push({ x: 7.5, y: 4.5, bild: A('hahn'), farbe: F.gold, obj: o.id, blinkt: !S.tablett }); }
    zeiger(V, st, z, 44);
  },
};
// Was jetzt dran ist: Tablett füllen, dann leer tragen, zum Nächsten zuerst. Zapfen läuft mit einem Tipp auf den Hahn je Krug
const NAME = { hildegard: 'Hildegard', viktor: 'Viktor', micha: 'Micha', ramona: 'Ramona' };
const zeigt = st => {
  const S = st.regie, u = st.units[0], h = st.objs.filter(o => o.ch === 'h'), offen = Object.entries(S.L).filter(([, m]) => m.n < m.will), fehlt = offen.reduce((n, [, m]) => n + m.will - m.n, 0), voll = Math.min(TRAGEN, fehlt);
  if (!fehlt) return { text: 'Eins für dich: noch mal zapfen', zu: h };
  if (!S.tablett) S.bringt = false; else if (S.tablett >= voll) S.bringt = true;
  if (!S.bringt && abstand(u, HAHN) > 4 && S.tablett) S.bringt = true; // schon unterwegs
  if (!S.bringt) return { text: `Bier zapfen: Hahn an der Theke (${S.tablett}/${voll})`, zu: h };
  const [m] = nah(st, u, offen.map(([id, q]) => ({ id, x: q.e.x, y: q.e.y })));
  return { text: `Bier bringen: zu ${NAME[m.id]}`, zu: [bei(m, { art: `../sprites/${m.id}` })] };
};
const FAM = [{ type: 'hildegard', at: [23, 8], dir: 180 }, { type: 'viktor', at: [2, 8], dir: 0 }, { type: 'micha', at: [18, 17], dir: 180 }, { type: 'ramona', at: [13, 12], dir: 270 }].map(e => ({ ...e, regie: true, freund: true, ansprechbar: true }));
const E = (i, ...patrol) => ({ type: ['iw-englaender', 'iw-englaender-2', 'iw-englaender-3'][i % 3], at: [10 + i % 8, 5], dir: 90, regie: true, ansprechbar: true, fest: true, ...(patrol.length ? { patrol } : {}) });
export default buehne('xtra-time', {
  id: 'iw-bier', name: 'Nur noch Bier', timeMs: null, ohneUhr: 'Es eilt', nofight: true, finish: 'goal', solo: 'christian', regie: ansage(regie, zeigt), meter: { label: 'Schlange sauer', decay: 0.02 },
  objective: { type: 'regie', label: 'Krüge verteilt', art: A('bier') },
  texts: { success: 'Sieben Uhr. Aus dem Hahn kommt noch ein Seufzer. Alle Rüthers haben ein Bier, Christian hat seins, und in der Schlange steht ein Engländer und fragt höflich nach Kaffee.', fail: 'Das Fass ist leer.', leer: 'Der Hahn hustet. Leer. Christian klopft ans Fass, wie man an eine Bank klopft. Keiner macht auf.' },
  things: { dose: { art: 'q-dose', label: 'Dosenbier' } },
  legend: {
    h: { art: A('hahn'), name: 'Zapfhahn', ms: 750, quiet: true, n: 999 },
    l: { art: A('bohle'), name: 'Stehtisch', ms: 350, quiet: true, n: 99, cd: 9000 },
    f: { art: A('schirm'), name: 'Fernbedienung', ms: 900, quiet: true, n: 99, cd: 48_000, done: 'Wiederholung läuft.', say: 'Drei zu null. Ich weiß es, die nicht. Informationsvorsprung.' },
    k: { art: A('kuehlbox'), name: 'Christians Kühltasche', ms: 900, quiet: true, n: 3, gives: 'dose', done: 'Eiserne Reserve.', say: 'Eigenkapital.' },
    z: { art: 'q-aushang', name: 'Getränkekarte', ms: 800, quiet: true, done: '01:00 bis 07:00: Bier.', say: 'Eine Zeile. So muss ein Geschäftsbericht aussehen.' },
    c: { art: 'q-kaffee', name: 'Kaffeemaschine', ms: 800, quiet: true, done: 'Zettel: „Ab 7. Wirklich.“', say: 'Der Stefan hat Butter dagelassen. Ein halbes Pfund.' },
  },
  start: [16, 19],
  setze: { h: [[6, 5]], l: [[21, 13], [9, 13], [22, 5]], f: [[14, 4]], k: [[19, 14]], z: [[15, 15]], c: [[1, 12]] },
  layoutId: 'kneipe',
  variants: [{
    id: 'fruehschoppen', name: 'Frühschoppen', desc: 'Acht Engländer, jeder mit eigenem Rhythmus. Hildegard sitzt in der Lounge, Viktor auf dem Podest ganz links, Ramona an den Nischen, Micha spielt hinten Billard gegen sich selbst.',
    enemies: [...FAM, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => E(i))],
  }, {
    id: 'polonaise', name: 'Junggesellenabschied', desc: 'Der Bräutigam trägt Schleier und führt eine Polonaise durch den ganzen Laden. Wer sie berührt, tanzt mit. Vier Einzelkämpfer trinken nebenher.',
    over: { polonaise: true, fass: 98 },
    enemies: [...FAM, { type: 'iw-braeutigam', at: [20, 12], dir: 180, regie: true, fest: true, patrol: [[17, 12, 300], [17, 7, 300], [9, 7, 300], [7, 4, 2500], [9, 5, 300], [19, 5, 300], [20, 8, 300], [21, 12, 9000], [3, 13, 3000], [12, 13, 300]] }, ...[1, 2, 3, 4].map(i => E(i, [20, 12, 1])), ...[0, 1, 2, 3].map(i => E(i))],
  }],
});
