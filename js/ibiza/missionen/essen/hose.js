// „Lange Hose Pflicht“ (Viktor), drei Abschnitte auf drei Karten, jeder mit eigenem Kniff:
//   1 Il Palazzo / La Doña: Die Zimmerkarte steckt in Hildegards Handtasche. Kellner sehen nur nackte Beine. Verstecken heißt hinsetzen.
//   2 Flügel 3000: Die Hose ist in der Wäsche. Sie liegt auf einem fahrenden Wagen, und den darf man nur anfassen, wenn keiner schaut.
//   3 Außenkarte: mit trockener Hose zurück. Rasensprenger, Kinder mit Wasserpistolen, Engländer mit vollen Krügen.
import { ORTE } from '../../orte.gen.js';
import { buehne } from '../buehne.js';
import { A, F, abstand, mitte, benutzt, wuerfel, sage, rufe, gehZu, zeiger, tippZeiger, streifen, schrift } from './regie.js';

const BIG = { timeMs: null, nofight: true, finish: 'goal', solo: 'viktor' };
const PERSONAL = /^iw-(kellner|oberkellner)/;
// Viktors Beine: Kleidung unter dem echten Gesicht (nie darüber)
const beine = (V, st, bild, size = 19) => { const p = V.upos(st.units[0]); V.sprite(V.img(`art/${A(bild)}.png`), p.x * V.TILE, p.y * V.TILE + 17, size); };

// ---------- 1: Il Palazzo ----------
const frei = (() => { // Stühle und Hocker, auf denen niemand gemalt sitzt
  const out = [];
  for (const o of Object.values(ORTE)) if (o.map === 'dona-palazzo') { const b = new Set((o.spots.belegt || []).map(p => `${p[0]},${p[1]}`)); for (const p of [...(o.spots.sitz || []), ...(o.spots.theke || [])]) if (!b.has(`${p[0]},${p[1]}`)) out.push({ x: p[0], y: p[1] }); }
  return out;
})();
const TUCH_MS = 13_000, BESTELLT = 8000, GEDULD = 5;
const saal = {
  bilder: ['bermuda', 'tuch', 'speisekarte', 'handtasche', 'zimmerkarte', 'schild'].map(A),
  start(st) { st.regie = { karte: false, raus: 0, platz: null, still: 0, sitzt: 0, tuch: 0, deckung: null, kellner: -1, ruf: 0 }; st.objective.total = st.objective.min = 2; st.units[0].immuneUntil = 4000; },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time;
    if (benutzt(ev, 'h').length) { S.karte = true; rufe(ev, u.x, u.y - 1.6, 'Zimmerkarte!', F.gold, { ton: 'win', funken: 14, msg: 'Jetzt mit der Karte zurück zum Eingang.' }); }
    for (const e of ev) if (e.type === 'talk' && PERSONAL.test(st.enemies[e.enemy].type)) { // erwischt: hinaus vor die Tür, die Karte bleibt drin
      S.raus++; u.held.out = true;
      if (S.karte) { S.karte = false; for (const o of st.objs) if (o.ch === 'h') Object.assign(o, { count: 0, done: false }); rufe(ev, u.x, u.y - 2.2, 'Karte wieder weg!', F.rot); }
      if (S.raus >= GEDULD) return R.end(st, 'fail', 'haus', ev);
    }
    // Hinsetzen: neben einem freien Stuhl stehen bleiben
    const geht = u.path.length || u.busy || u.intent || u.held;
    if (geht) { S.still = 0; if (S.platz) { S.platz = null; S.sitzt = 0; if (S.kellner >= 0) { const e = st.enemies[S.kellner]; if (e.state === 'distracted') R.calm(st, e, ev); S.kellner = -1; } } }
    else if (!S.platz) {
      S.still += dt;
      if (S.still > 250) { const q = frei.filter(p => abstand(p, u) < 1.45).sort((a, b) => abstand(a, u) - abstand(b, u))[0]; if (q) { S.platz = q; S.sitzt = 0; Object.assign(u, { x: q.x, y: q.y, goal: null }); rufe(ev, q.x, q.y - 1, 'Beine unterm Tisch', F.gruen, { size: 13, ton: 'tap' }); } }
    } else {
      S.sitzt += dt;
      if (S.sitzt > BESTELLT && S.kellner < 0) { // wer sitzt, wird irgendwann bedient
        const e = st.enemies.filter(x => x.type === 'iw-kellner' && x.state === 'patrol' && abstand(x, u) < 16).sort((a, b) => abstand(a, u) - abstand(b, u))[0];
        const p = e && R.pathTo(st, e, Math.floor(u.x), Math.floor(u.y), 1.5);
        if (p) { Object.assign(e, { state: 'distracted', reason: 'noise', target: { x: u.x, y: u.y }, until: 0, goal: null, path: p }); S.kellner = e.i; sage(ev, { e: e.i }, 'Haben Sie schon gewählt?', 2400); rufe(ev, u.x, u.y - 1.4, 'Kellner kommt!', F.rot, { ton: 'warn' }); }
        else S.sitzt = BESTELLT - 2000;
      }
      if (S.kellner >= 0) { const e = st.enemies[S.kellner]; if (e.state !== 'distracted') { S.kellner = -1; S.sitzt = 0; } else if (abstand(e, u) < 1.8) { S.platz = null; S.kellner = -1; R.confront(st, e, u, ev); const k = ev[ev.length - 1]; k.say = 'Und zu trinken? … Was ist das da unten? BERMUDA?'; S.raus++; u.held.out = true; if (S.raus >= GEDULD) return R.end(st, 'fail', 'haus', ev); if (S.karte) { S.karte = false; for (const o of st.objs) if (o.ch === 'h') Object.assign(o, { count: 0, done: false }); } } }
    }
    // Deckung: Tisch, Tischtuch (rutscht beim Gehen), Speisekarte (nur im Stehen)
    if (benutzt(ev, 't').length) S.tuch = TUCH_MS;
    if (u.thing === 'tuch' && u.path.length) { S.tuch -= dt; if (S.tuch <= 0) { u.thing = null; u.thingFrom = -1; rufe(ev, u.x, u.y - 1.4, 'Das Tuch rutscht!', F.rot, { ton: 'warn' }); } }
    S.deckung = st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P' ? 'tuer' : S.platz ? 'platz' : u.thing === 'tuch' ? 'tuch' : u.thing === 'karte' && !u.path.length ? 'karte' : null;
    if (S.deckung) u.immuneUntil = Math.max(u.immuneUntil, t + 80);
    // Hildegard ruft quer durchs Lokal, wenn sie die Beine sieht
    const h = st.enemies.find(e => e.type === 'hildegard');
    if (!S.deckung && t > S.ruf && abstand(h, u) < 3.4 && !u.busy) { S.ruf = t + 12_000; sage(ev, { e: h.i }, wuerfel(st, ['Viktor! In kurzen Hosen! Alle gucken!', 'Junge, zieh dir was an! HIER WIRD GEGESSEN!']), 3000); R.noise(st, h.x, h.y, 9, 'familie', ev, h); }
    st.objective.done = S.karte ? 1 + +(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P') : 0;
  },
  tipp: tippZeiger,
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u);
    if (ebene === 'boden') { // freie Stühle in der Nähe
      for (const q of frei) { const d = abstand(q, u); if (d > 7 || d < 0.2) continue; const k = 5 + Math.sin(V.rt / 250 + q.x) * 1.2; g.globalAlpha = Math.min(1, (7.4 - d) / 3); g.fillStyle = F.ink; g.fillRect(q.x * TILE - k - 1, q.y * TILE - k - 1, 2 * k + 2, 2 * k + 2); g.fillStyle = F.gruen; g.fillRect(q.x * TILE - k, q.y * TILE - k, 2 * k, 2 * k); g.fillStyle = F.papier; g.fillRect(q.x * TILE - 2, q.y * TILE - 2, 4, 4); g.globalAlpha = 1; }
      return;
    }
    if (ebene === 'figuren') { if (S.deckung === 'tuch') beine(V, st, 'tuch', 26); else if (!S.platz) beine(V, st, 'bermuda'); return; }
    if (ebene === 'oben') {
      const x = p.x * TILE, y = p.y * TILE;
      if (S.platz) { g.fillStyle = F.ink; g.fillRect(x - 17, y + 9, 34, 11); g.fillStyle = '#F7F5EF'; g.fillRect(x - 16, y + 10, 32, 9); g.fillStyle = F.rot; g.fillRect(x - 16, y + 13, 32, 2); if (S.kellner < 0) V.bar(x, y + 22, 30, 1 - S.sitzt / BESTELLT, F.gruen, 3); }
      if (u.thing === 'tuch') V.bar(x, y + 32, 30, S.tuch / TUCH_MS, S.tuch < 4000 ? F.rot : F.gold, 4);
      return;
    }
    if (ebene !== 'schirm') return;
    streifen(V, 40);
    const T = { tuer: ['Vor der Tür. Hier darf jeder stehen.', F.papier], platz: ['Sitzt. Keiner sieht die Beine.', F.gruen], tuch: [`Tischtuch hält noch ${Math.ceil(S.tuch / 1000)} s`, F.gold], karte: ['Liest die Karte. Nicht bewegen.', F.gruen] }[S.deckung] || (u.thing === 'karte' ? ['Beine frei! Stehen bleiben und lesen.', F.rot] : ['Beine frei!', F.rot]);
    schrift(V, T[0], 8, 12, T[1], 14, true); schrift(V, `Rausgeflogen ${S.raus}/${GEDULD}`, 8, 30, S.raus >= GEDULD - 1 ? F.rot : F.papier, 12, true);
    const o = st.objs.find(q => q.ch === 'h');
    zeiger(V, st, S.karte ? [{ x: st.gate.x + 0.5, y: st.gate.y + 0.5, genau: true, bild: A('schild'), farbe: F.gold }] : [{ x: o.x + 0.5, y: o.y + 0.5, bild: A('handtasche'), farbe: F.gold }], 42);
  },
};
const K = (at, patrol, mehr = {}) => ({ type: 'iw-kellner', at, dir: 0, patrol, ...mehr });
const karte = buehne('dona-palazzo', {
  ...BIG, id: 'iw-hose-karte', name: 'Lange Hose Pflicht: Die Karte', regie: saal, objective: { type: 'regie', label: 'Zimmerkarte holen', art: A('zimmerkarte') },
  intro: '„Abends nur mit langer Hose.“ Der Oberkellner sieht dabei auf Viktors Knie. Die lange Hose ist im Zimmer. Die Zimmerkarte ist in Hildegards Handtasche. Hildegard sitzt schon drin. Viktor findet: Das muss man ausdiskutieren. Aber erst mal rein.',
  hint: 'Die Kellner stören sich nur an nackten Beinen. Neben einem freien Stuhl (grün) stehen bleiben: Viktor setzt sich, und keiner sieht was. Zu lange sitzen bringt den Kellner. Ein Tischtuch hält beim Gehen nur kurz, die Speisekarte nur im Stehen. Fünfmal rausgeflogen ist Hausverbot.',
  texts: { success: 'Viktor hat die Karte. Der Oberkellner hält ihm die Tür auf und sagt: „Bis gleich. Mit Hose.“ Viktor sagt, das sei Auslegungssache.', fail: 'Die Hose bleibt im Zimmer.', haus: 'Hausverbot bis morgen. Am Eingang hängt jetzt ein Foto von Viktors Knien.', thrown: 'Der Oberkellner begleitet Viktor hinaus. Mit Blick nach oben.' },
  lines: { hildegard: { sus: ['Junge?'], calm: ['Iss was.'] }, joerg: { talk: ['Bermuda? Bei uns im Golfclub wäre das ein Ausschluss.', 'Ich trage hier Leinen. Italienisch. Fühlen Sie mal. Nein, doch nicht.'] } },
  things: { tuch: { art: A('tuch'), label: 'Tischtuch' }, karte: { art: A('speisekarte'), label: 'Speisekarte' } },
  legend: {
    h: { art: A('handtasche'), name: 'Hildegards Handtasche', ms: 2600, quiet: true, done: 'Zwischen Brötchen und Brötchen: die Karte.', say: 'Sechs Brötchen. In einer Serviette. In einer Tüte.' },
    t: { art: A('tuch'), name: 'Tischtuch', ms: 1200, quiet: true, gives: 'tuch', cd: 6000, done: 'Ein Rock. Formal gesehen lang.', say: 'Knöchellang. Steht nirgends, dass es genäht sein muss.' },
    m: { art: A('speisekarte'), name: 'Speisekarten', ms: 700, quiet: true, gives: 'karte', done: 'Wer liest, ist Gast.', say: 'Ich nehme das Wasser. Also nicht das Wasser.' },
    g: { art: A('telefon'), name: 'Telefon am Tresen', ms: 1200, quiet: true, n: 99, cd: 40_000, fuse: { ms: 6000, r: 13, text: 'RING RING!' }, done: 'Klingelt gleich.', say: 'Hier ist der Tisch von nebenan. Wir warten seit Dienstag.' },
    a: { art: A('schild'), name: 'Schild am Eingang', ms: 900, quiet: true, done: 'Gelesen: Lange Hose Pflicht.', say: 'Da steht „lange Hose“. Da steht nicht, wie lange schon.' },
    b: { art: 'q-tischkarte', name: 'Reserviert-Schild', ms: 900, quiet: true, done: 'Krämer, 4 Personen. Ganzjährig.', say: 'Der reserviert hier das ganze Jahr. Und kommt dann nicht.' },
  },
  start: [28, 37],
  setze: { a: [[31, 38]], m: [[25, 38], [55, 45]], t: [[37, 34], [53, 32]], g: [[24, 35]], b: [[58, 31]], h: [[65, 26]] },
  layoutId: 'saal',
  variants: [{
    id: 'nord', name: 'Voller Laden', desc: 'Hildegard sitzt ganz hinten im Nebenraum Nord. Dorthin führt nur der Flur an der Küche, und im Flur steht kein einziger Stuhl.',
    enemies: [
      { type: 'hildegard', at: [64, 25], dir: 90, regie: true, freund: true },
      { type: 'iw-oberkellner', at: [34, 37], dir: 180, look: [180, 225], takt: { a: 5000, b: 5500, dir: 0, offset: 5200 } },
      K([25, 36], [[25, 36, 3500, 0], [25, 31, 4500, 90]]), K([39, 33], [[39, 33, 4000, 270], [42, 33, 4000, 270]]),
      K([48, 37], [[48, 37, 2500, 90], [54, 39, 3000, 90], [50, 42, 3500, 180]]), K([55, 25], [[55, 25, 4000, 0], [55, 34, 3500, 90]]),
      K([61, 23], [[61, 23, 3000, 180], [66, 21, 2500, 90], [61, 25, 3000, 0]]), K([18, 35], [[18, 35, 3000, 0], [12, 34, 3000, 0]]), K([13, 26], [[7, 25, 3000], [14, 28, 3000]]),
      { type: 'joerg', at: [60, 36], dir: 180, look: [180, 90] },
    ],
  }, {
    id: 'geburtstag', name: 'Geburtstag in La Doña', desc: 'Hildegard ist umgezogen: Sie sitzt im hintersten Raum von La Doña. Im Ziegelraum feiert jemand Geburtstag. Wenn die Torte kommt, singen alle Kellner und schauen nur zur Torte.',
    over: { takt: { a: 16_000, b: 9000, at: [8, 22], label: 'Alle singen' } },
    patch: [[65, 26, '.'], [13, 3, 'h'], [37, 34, '.'], [22, 34, 't'], [53, 32, '.'], [15, 27, 't'], [55, 45, '.'], [12, 31, 'm'], [58, 31, '.'], [15, 13, 'b']],
    enemies: [
      { type: 'hildegard', at: [13, 5], dir: 0, regie: true, freund: true },
      { type: 'iw-oberkellner', at: [34, 37], dir: 180, look: [180, 225], takt: { a: 5000, b: 5500, dir: 0, offset: 5200 } },
      K([33, 36], [[33, 36, 3500, 180], [40, 35, 4500, 0]]), K([22, 33], [[22, 33, 3500, 270], [17, 33, 3000, 270]], { takt: true }), K([10, 34], [[10, 34, 4000, 270], [10, 37, 4000, 90]], { takt: true }),
      K([6, 20], [[6, 20, 2500, 0], [11, 20, 2500, 180], [6, 25, 2500, 0]], { takt: true }), K([11, 27], [[11, 27, 2500, 270], [11, 19, 2500, 90]], { takt: true }), K([12, 6], [[12, 6, 4000, 180], [12, 12, 4000, 0]]),
      { type: 'joerg', at: [16, 18], dir: 180, look: [180, 90], takt: true },
    ],
  }],
});

// ---------- 2: Flügel 3000 ----------
const SACK = { leggings: ['Kieser-Leggings', 'Pink. Größe „breit“. Die gehört nicht mir.'], schlafanzug: ['Schlafanzughose', 'Mit Sternen. Lang ist sie. Nein.'], badehose: ['Badehose', 'Badehose? Ich hab nicht mal eine Badekappe.'], hose: ['Lange Hose', 'Meine. Frisch gewaschen. Eine Unverschämtheit.'] };
const flur = {
  bilder: ['bermuda', 'hose', 'leggings', 'schlafanzug', 'badehose', 'waeschewagen', 'schild'].map(A),
  start(st) {
    const folge = ['leggings', 'schlafanzug', 'badehose'].map(x => [st.rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const wagen = st.enemies.filter(e => e.type === 'iw-putzkraft').map((e, i) => ({ e: e.i, x: e.x + 1.1, y: e.y, folge: [] })), mit = Math.floor(st.rng() * wagen.length) % wagen.length;
    folge.splice(1 + Math.floor(st.rng() * 2), 0, 'hose');
    wagen.forEach((w, i) => { w.folge = i === mit ? folge : ['leggings', 'schlafanzug', 'badehose']; });
    st.regie = { wagen, griff: 0, an: -1, weiss: false, erwischt: 0, versucht: 0 };
    st.objective.total = st.objective.min = 3; Object.assign(st.units[0], { thing: 'karte', thingFrom: -1, immuneUntil: 0 });
  },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time;
    if (benutzt(ev, 'w').length) { S.weiss = true; ev.push({ type: 'regie', msg: 'Die Hose liegt auf dem Wäschewagen im Flur.', ton: 'quest' }); }
    for (const e of ev) if (e.type === 'talk' && /^iw-putz/.test(st.enemies[e.enemy].type)) { // die Etagendame nimmt nur die Wäsche zurück, die Putzkraft merkt sich das Gesicht
      if (SACK[u.thing]) { const w = S.wagen.find(q => q.e === e.enemy) || S.wagen[0]; if (u.thing === 'hose') { w.folge.splice(1, 0, 'hose'); rufe(ev, u.x, u.y - 2, 'Zurück in den Sack!', F.rot); } u.thing = null; u.thingFrom = -1; }
      if (st.enemies[e.enemy].type === 'iw-putzkraft' && ++S.erwischt >= 4) return R.end(st, 'fail', 'dusche', ev);
    }
    // Der Wagen rollt mit, solange sie auf dem Flur schiebt; geht sie ins Zimmer, bleibt er stehen
    S.an = -1;
    for (const w of S.wagen) {
      const e = st.enemies[w.e], flurZiel = e.patrol[e.wp % e.patrol.length].y >= 13 && e.patrol[e.wp % e.patrol.length].y <= 15;
      w.schiebt = e.state === 'patrol' && flurZiel && e.y > 13 && e.y < 16 && t >= e.waitUntil;
      if (w.schiebt) { const zx = e.x + Math.sign(Math.cos(e.dir) || 1) * 1.2, d = zx - w.x; w.x += Math.sign(d) * Math.min(Math.abs(d), 3.4 * dt / 1000); w.y = 14.5; }
      if (abstand(w, u) < 1.7) S.an = S.wagen.indexOf(w);
    }
    const w = S.wagen[S.an];
    if (w && S.weiss && !w.schiebt && !u.path.length && !u.busy && !u.held && u.thing !== 'hose' && w.folge.length) {
      S.griff += dt;
      if (S.griff >= 2300) {
        S.griff = 0; const x = w.folge.shift(); S.versucht++;
        if (u.thing === 'karte' || SACK[u.thing]) u.thing = null;
        u.thing = x; u.thingFrom = -1; sage(ev, { u: 0 }, SACK[x][1], 3200); rufe(ev, w.x, w.y - 1.3, SACK[x][0] + (x === 'hose' ? '!' : '?'), x === 'hose' ? F.gold : F.grau, { ton: x === 'hose' ? 'win' : 'tap', funken: x === 'hose' ? 16 : 0 });
        if (x !== 'hose' && !w.folge.length) ev.push({ type: 'regie', msg: 'Dieser Wagen ist leer. Es gibt noch einen.' });
      }
    } else S.griff = 0;
    // Viktor wohnt hier: Auf dem Flur darf er sein. Am Wagen nicht, und nicht mit fremder Wäsche
    if (!(w || SACK[u.thing])) u.immuneUntil = Math.max(u.immuneUntil, t + 80);
    st.objective.done = u.thing === 'hose' ? 2 + +(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P') : +S.weiss;
  },
  tipp: tippZeiger,
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u);
    if (ebene === 'boden') return;
    if (ebene === 'figuren') {
      for (const w of S.wagen) { const x = w.x * TILE, y = w.y * TILE - 4, j = w.schiebt ? Math.round(Math.sin(V.rt / 70)) : 0; V.shadow(x, y + 17, 30); if (S.weiss && w.folge.length && !w.schiebt) { g.fillStyle = `rgba(242,201,76,${0.25 + 0.15 * Math.sin(V.rt / 220)})`; g.fillRect(x - 21, y - 20, 42, 42); } V.sprite(V.img(`art/${A('waeschewagen')}.png`), x, y + j, 40, { flip: Math.cos(st.enemies[w.e].dir) < 0 }); if (w.folge.length) V.label(x, y - 24, `${w.folge.length} ${w.folge.length === 1 ? 'Sack' : 'Säcke'}`, F.papier, 11); else V.label(x, y - 24, 'leer', F.grau, 11); const e = st.enemies[w.e], rest = (e.waitUntil - st.time) / 9000; if (S.weiss && !w.schiebt && e.state === 'patrol' && Math.abs(e.y - 14.5) > 2 && rest > 0) V.bar(x, y - 37, 34, rest, rest < 0.3 ? F.rot : F.gruen, 4); } // so lange putzt sie noch im Zimmer
      beine(V, st, 'bermuda'); return;
    }
    if (ebene === 'oben') { if (S.griff > 0) V.bar(p.x * TILE, p.y * TILE - 34, 36, S.griff / 2300, F.gold, 5); return; }
    if (ebene !== 'schirm') return;
    streifen(V, 40);
    const w = S.wagen[S.an];
    const T = u.thing === 'hose' ? ['Die Hose! Raus hier.', F.gold] : !S.weiss ? [u.thing === 'karte' ? 'Zimmer 3102 aufschließen' : 'Im Schrank nachsehen', F.papier] : w ? (w.schiebt ? ['Sie schiebt noch. Warten.', F.rot] : ['Stehen bleiben und wühlen', F.gruen]) : SACK[u.thing] ? ['Falsche Hose. Weg damit.', F.rot] : ['Warten, bis sie im Zimmer ist', F.papier];
    schrift(V, T[0], 8, 12, T[1], 14, true); schrift(V, `Erwischt ${S.erwischt}/4`, 8, 30, S.erwischt >= 3 ? F.rot : F.papier, 12, true);
    const o = st.objs.find(q => q.ch === 'w');
    zeiger(V, st, u.thing === 'hose' ? [{ x: st.gate.x + 1, y: st.gate.y + 0.5, genau: true, bild: A('schild') }] : S.weiss ? S.wagen.filter(q => q.folge.length).map(q => ({ x: q.x, y: q.y, bild: A('waeschewagen') })) : [{ x: o.x + 0.5, y: o.y + 0.5, bild: 'q-spind', obj: u.thing === 'karte' ? null : o.id }], 42);
  },
};
// Runde einer Putzkraft: je Halt erst auf den Flur vor die Tür, dann ins Zimmer (dort putzt sie), dann wieder auf den Flur
const putzt = (...halte) => halte.flatMap(([x, y, ms = 9000, fx = x]) => [[fx, 14, 600], [x, y, ms, y < 13 ? 270 : 90], [fx, 14, 300]]);
const wirf = { range: 6, r: 7, ms: 9000 };
const zimmer = buehne('wing-3000', {
  ...BIG, id: 'iw-hose-flur', name: 'Lange Hose Pflicht: Die Wäsche', key: 'karte', regie: flur, objective: { type: 'regie', label: 'Hose finden', art: A('hose') },
  intro: 'Zimmer 3102. Viktor hat genau eine lange Hose, und die hängt seit Montag im Schrank. Es riecht im Flur nach Waschmittel. Viktor wird nervös.',
  hint: 'Schließ 3102 auf (Karte in der Hand, Tür antippen) und sieh in den Schrank. Auf dem Flur darf Viktor sein, am Wäschewagen nicht. Wenn die Putzkraft im Zimmer ist: danebenstellen und wühlen. Der Balken am Wagen zeigt, wie lange sie noch putzt. Fremde Wäsche kann man werfen, das lenkt ab. Telefone klingeln sie weg. Viermal erwischt, und sie schieben Viktor unter die Dusche.',
  texts: { success: 'Frisch gewaschen. Gebügelt. Mit Falte. Viktor zieht sie an wie ein Beweismittel.', fail: 'Die Hose ist weg.', dusche: 'Die Putzkolonne hat Viktor geduscht. Mit Seife. Mit Bürste. Er redet seitdem nur noch über Anwälte.', talk: 'Finger weg!' },
  lines: { micha: { talk: ['Nicht bewegen. Du stehst im Signal.', 'Drei Balken, genau hier. Seit Montag. Ich wohn jetzt auf dem Flur.', 'Suchst du die Hose? Die Hildegard hat gesagt, ich soll nichts sagen.'], sus: ['Lag? Oder kommt da wer?'] }, 'iw-putzkraft': { sus: ['Señor?'], talk: ['Finger weg! Ist gewaschen!', 'Das ist nicht Ihr Sack.', 'Sie müssen auch gewaschen werden, glaube ich.'] } },
  things: { karte: { art: A('zimmerkarte'), label: 'Zimmerkarte' }, ...Object.fromEntries(Object.entries(SACK).map(([id, [label]]) => [id, { art: A(id), label, ...(id === 'hose' ? {} : { throw: wirf }) }])) },
  legend: {
    w: { art: 'q-spind', name: 'Kleiderschrank', ms: 2200, quiet: true, done: 'Leer. Nur ein Zettel.', say: '„Hose, lang, 1 Stück. In der Reinigung.“ Wer hat das unterschrieben? HILDEGARD.' },
    f: { art: A('telefon'), name: 'Haustelefon', ms: 1000, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3500, r: 17, text: 'RING RING!' }, done: 'Klingelt gleich.', say: 'Zimmer 3115. Es ist ein Notfall. Ein Fleck.' },
    d: { art: A('foen'), name: 'Duschvorhang', ms: 900, quiet: true, done: 'Noch originalverpackt.', say: 'Wir zwei kennen uns nicht.' },
    z: { art: 'q-zettel', name: 'Schild an der Klinke', ms: 900, quiet: true, done: '„Bitte nicht stören“. Auf Englisch durchgestrichen.', say: 'Dahinter singt jemand. Seit gestern.' },
  },
  start: [21, 24],
  setze: { L: [[3, 17]], w: [[4, 22]], d: [[3, 24]], f: [[23, 16], [43, 14], [1, 14]], z: [[13, 13]] },
  layoutId: 'fluegel',
  variants: [{
    id: 'eine', name: 'Ein Wagen', desc: 'Eine Putzkraft, ein Wagen, vier Säcke. Sie arbeitet sich Zimmer für Zimmer durch den Flur. Am Ende des Flurs schwankt ein Engländer zu seinem Zimmer. Er findet es nicht.',
    enemies: [
      { type: 'iw-putzkraft', at: [31, 14], dir: 180, fest: true, patrol: putzt([31, 9], [27, 20], [17, 20], [7, 19], [31, 19], [41, 9], [37, 20]) },
      { type: 'iw-englaender', at: [40, 15], dir: 180, patrol: [[40, 15, 2500], [11, 13, 2500], [25, 15, 4000]] },
      { type: 'iw-putzaufsicht', at: [22, 18], dir: 270, patrol: [[22, 18, 5000, 270], [22, 13, 4000, 0], [22, 13, 3500, 180]] },
    ],
  }, {
    id: 'zwei', name: 'Zwei Wagen', desc: 'Zwei Putzkräfte, zwei Wagen, und nur in einem steckt die Hose. Sie treffen sich in der Mitte und reden dann über die Gäste. Vor allem über einen.',
    enemies: [
      { type: 'iw-putzkraft', at: [31, 14], dir: 0, fest: true, patrol: putzt([31, 9], [27, 20], [31, 19], [37, 20], [41, 9], [41, 19]) },
      { type: 'iw-putzkraft', at: [7, 14], dir: 0, fest: true, patrol: putzt([7, 19], [17, 20, 10_000], [3, 9, 9000, 4], [17, 20]) },
      { type: 'iw-englaender-2', at: [25, 13], dir: 180, patrol: [[25, 13, 2500], [42, 15, 2500], [10, 15, 2500]] },
      { type: 'micha', at: [12, 15], dir: 0, look: [0, 180, 270], talks: 3500 },
    ],
  }],
});

// ---------- 3: Zurück, und zwar trocken ----------
const KIND_CD = 9000;
const draussen = {
  bilder: ['hose', 'eis', 'sprenger', 'schild'].map(A).concat('q-dose'),
  start(st) { st.regie = { gesagt: 0 }; for (const e of st.enemies) if (e.opt.regie) Object.assign(e, { cd: 0, satt: false, ziel: 0 }); },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time, nass = (k, x) => { st.meter = Math.min(1, st.meter + k); if (x) rufe(ev, u.x, u.y - 1.5, x, F.blau, { ton: 'warn', funken: 10, farben: ['#50BEEB', '#A6ECF6'], wackel: true }); };
    if (benutzt(ev, 'f').length) { st.meter = Math.max(0, st.meter - 0.5); rufe(ev, u.x, u.y - 1.5, 'Trocken geföhnt!', F.gold, { ton: 'win' }); }
    for (const e of st.enemies) {
      if (!e.opt.regie) continue;
      const d = abstand(e, u), kind = e.type === 'iw-kind';
      if (!e.satt && t > e.cd && d < (kind ? 8 : 5) && !u.held && u.busy?.obj == null) { // kommt näher
        gehZu(st, R, e, u, kind ? 2.9 : 1.9, dt, kind ? 1.9 : 0.9);
        if (d < (kind ? 2.1 : 1.15)) {
          if (u.thing === (kind ? 'eis' : 'dose')) { u.thing = null; u.thingFrom = -1; e.satt = true; e.hat = kind ? A('eis') : 'q-dose'; sage(ev, { e: e.i }, kind ? 'Schoko! Danke, Mann mit Hose!' : 'Mate! Best man on the island!', 2600); rufe(ev, e.x, e.y - 1.2, 'Lässt dich in Ruhe', F.gruen, { ton: 'coin' }); continue; }
          e.cd = t + (kind ? KIND_CD : 9000); e.path = [];
          if (kind) { nass(0.15, 'Pschhht!'); sage(ev, { e: e.i }, wuerfel(st, ['Voll getroffen!', 'Du bist nass!', 'Noch mal!']), 1600); }
          else { nass(0.24, 'Bier auf der Hose!'); u.held = { until: t + 1600, by: e.i }; u.path = []; u.busy = null; sage(ev, { e: e.i }, wuerfel(st, ['VIKTOR! Schicke Hose!', 'Look at him! A gentleman!']), 2200); }
        }
        continue;
      }
      const w = e.patrol[e.ziel % e.patrol.length]; // sonst ihre Runde
      if (w && gehZu(st, R, e, { x: w.x + 0.5, y: w.y + 0.5 }, kind ? 2.4 : 1.5, dt, 0.7)) { e.warte = (e.warte || 0) + dt; if (e.warte > w.wait) { e.warte = 0; e.ziel++; } }
    }
    for (const [ab, x] of [[0.35, 'Das war Wasser. Ich hab es genau gespürt.'], [0.65, 'Noch so ein Ding, und ich zieh sie aus.']]) if (st.meter > ab && S.gesagt < ab) { S.gesagt = ab; sage(ev, { u: 0 }, x, 2800); }
  },
  tipp: tippZeiger,
  male(ebene, st, V) {
    const { g, TILE } = V, u = st.units[0];
    if (ebene === 'boden') { for (const o of st.objs) if (st.legend[o.ch].zone) { const Z = st.legend[o.ch].zone, x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE, ph = (st.time + (Z.offset || 0)) % (Z.a + Z.b), an = ph >= Z.a; g.strokeStyle = 'rgba(80,190,235,.55)'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.arc(x, y, Z.r * TILE, 0, 7); g.stroke(); g.setLineDash([]); if (!an) V.bar(x, y + 20, 26, 1 - ph / Z.a, F.gruen, 4); } return; }
    if (ebene === 'figuren') { beine(V, st, 'hose', 24); for (const e of st.enemies) if (e.hat) { const p = V.pos(e); V.sprite(V.img(`art/${e.hat}.png`), p.x * TILE + 12, p.y * TILE - 4, 16); } return; }
    if (ebene === 'oben') { // Strahlen der Rasensprenger
      for (const o of st.objs) if (o.zoneOn) { const r = st.legend[o.ch].zone.r * TILE, x = (o.x + 0.5) * TILE, y = (o.y + 0.5) * TILE; g.fillStyle = 'rgba(190,240,255,.85)'; for (let k = 0; k < 26; k++) { const a = k * 0.2417 * 2 * Math.PI + V.rt / 900, q = ((V.rt / 620 + k * 0.137) % 1); g.fillRect(Math.round(x + Math.cos(a) * r * q), Math.round(y + Math.sin(a) * r * q - Math.sin(q * Math.PI) * 20), 3, 3); } }
      const p = V.upos(u); if (st.meter > 0.3) { g.fillStyle = '#50BEEB'; for (let k = 0; k < 3; k++) { const q = (V.rt / 700 + k / 3) % 1; g.fillRect(p.x * TILE - 7 + k * 7, p.y * TILE + 20 + q * 10, 2, 4); } }
      return;
    }
    if (ebene === 'schirm') zeiger(V, st, [{ x: st.zone[4].x + 0.5, y: st.zone[4].y + 0.5, genau: true, bild: A('schild'), farbe: F.gold }], 4);
  },
};
const sprenger = (offset, r = 3) => ({ art: A('sprenger'), name: 'Rasensprenger', n: 0, quiet: true, zone: { r, a: 4200, b: 3600, offset, meter: 0.17, color: '#50BEEB' } });
const R0 = (type, ...patrol) => ({ type, at: patrol[0].slice(0, 2), dir: 90, regie: true, ansprechbar: true, fest: true, patrol: patrol.map(p => [...p.slice(0, 2), p[2] ?? 2000]) });
const heim = buehne('out', {
  ...BIG, id: 'iw-hose-trocken', name: 'Lange Hose Pflicht: Trocken bleiben', life: null, labels: [], timeMs: 200_000, regie: draussen, meter: { label: 'Hose nass', decay: 0.006 },
  objective: { type: 'reach', label: 'Trocken zum Eingang', art: A('hose') },
  intro: 'Die Hose sitzt. Jetzt nur noch zurück zum Il Palazzo. Einmal quer durch die Anlage, vorbei an allem, was Viktor am Urlaub nicht leiden kann: Rasensprenger, Kinder mit Wasserpistolen und Leute mit vollen Krügen, die ihn umarmen wollen. In gut drei Minuten macht die Küche zu.',
  hint: 'Der grüne Balken zeigt, wie lange ein Sprenger noch Pause macht. Kindern gibst du ein Eis, Engländern eine Dose, dann lassen sie dich in Ruhe. Händetrockner machen die Hose wieder trocken. Ist die Leiste voll, ist die Hose durch.',
  texts: { success: 'Der Oberkellner prüft den Saum. Er nickt. Viktor sitzt am Tisch, in langer Hose, trocken, unbesiegt. Die Küche hat noch Brot.', fail: 'Kein Abendessen.', meter: 'Die Hose ist durch. Der Oberkellner sieht die Tropfen an, dann Viktor, dann wieder die Tropfen. „Sie haben geduscht?“ Schlimmer kann man ihn nicht beleidigen.', time: 'Die Küche hat zu. Viktor steht in langer Hose vor einer dunklen Tür und hat trotzdem recht.' },
  things: { eis: { art: A('eis'), label: 'Eis' }, dose: { art: 'q-dose', label: 'Dosenbier' } },
  legend: {
    1: sprenger(0), 2: sprenger(2600), 3: sprenger(5200), 4: sprenger(1300, 3.4),
    e: { art: A('eis'), name: 'Eistruhe', ms: 900, quiet: true, gives: 'eis', done: 'Ein Eis. Für die anderen.', say: 'Bestechung ist auch nur Pädagogik.' },
    k: { art: A('kuehlbox'), name: 'Kühlbox der Engländer', ms: 900, quiet: true, gives: 'dose', done: 'Eine Dose.', say: 'Christian nennt das Betriebsmittel.' },
    f: { art: A('foen'), name: 'Händetrockner', ms: 3200, quiet: true, n: 2, done: 'Warme Luft. Kein Wasser.', say: 'Das ist die einzige Dusche, die ich gelten lasse.' },
    h: { art: 'q-aushang', name: 'Aushang am Theater', ms: 900, quiet: true, done: 'Heute: Schaumparty.', say: 'Schaum ist Seife mit Anlauf.' },
    g: { art: 'q-schlauch', name: 'Gartenschlauch', ms: 900, quiet: true, done: 'Zugedreht.', say: 'Den kenne ich. Weihnachten. Wir reden nicht darüber.' },
  },
  start: [73, 117],
  setze: { Z: [[116, 51], [117, 51], [116, 52], [117, 52], [118, 52], [117, 53], [118, 53]], 1: [[79, 108], [78, 98], [104, 62]], 2: [[83, 103], [80, 91], [110, 65]], 3: [[86, 85], [98, 64], [111, 55]], 4: [[93, 82], [105, 70]], e: [[77, 94], [106, 78]], k: [[79, 101], [103, 86]], f: [[87, 82], [107, 74]], h: [[104, 78]], g: [[77, 112]] },
  layoutId: 'anlage', layout: { name: 'Vom Flügel 3000 zum Il Palazzo' },
  variants: [{
    id: 'rasen', name: 'Bewässerungsplan', desc: 'Heute laufen alle Rasensprenger. Ein Kind mit Wasserpistole wohnt am Theater, zwei Engländer haben am Weg einen Tisch aufgemacht.',
    enemies: [R0('iw-kind', [100, 76], [94, 86], [106, 82]), R0('iw-englaender', [81, 92], [87, 84]), R0('iw-englaender-3', [98, 70], [104, 74]), R0('iw-englaender-2', [109, 60], [106, 68]), { type: 'maita', at: [101, 66], dir: 45, look: [45, 135] }],
  }, {
    id: 'kinder', name: 'Kindergeburtstag', desc: 'Der halbe Rasen bleibt heute trocken, dafür feiert der Kinderclub draußen. Mit fünf Wasserpistolen und einem Animateur, der jeden mitmachen lässt.',
    patch: [[79, 108, ','], [80, 91, '.'], [98, 64, ','], [110, 65, ','], [105, 70, '.']],
    enemies: [R0('iw-kind', [80, 93], [82, 104]), R0('iw-kind', [95, 85], [98, 88]), R0('iw-kind', [102, 78], [108, 82]), R0('iw-kind', [106, 70], [100, 68]), R0('iw-kind', [110, 62], [106, 58]), R0('iw-englaender-3', [96, 78], [104, 74]), { type: 'animateur', at: [98, 82], dir: 90, patrol: [[98, 84, 2500], [106, 76, 2500]] }],
  }],
});
export default [karte, zimmer, heim];
