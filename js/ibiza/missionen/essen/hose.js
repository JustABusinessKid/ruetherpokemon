// „Lange Hose Pflicht“ (Viktor), drei Abschnitte auf drei Karten, jeder mit eigenem Kniff:
//   1 Il Palazzo / La Doña: Die Zimmerkarte steckt in Hildegards Handtasche. Kellner sehen nur nackte Beine. Verstecken heißt hinsetzen: Die Führung
//     geht von Stuhl zu Stuhl und sagt, wann die Luft rein ist. Erwischt = der Kellner setzt Viktor auf den nächsten Stuhl. Zurück geht es mit
//     Hildegards Tischdecke um die Beine, da stört sich keiner mehr.
//   2 Flügel 3000: Die Hose ist in der Wäsche. Sie liegt auf einem fahrenden Wagen, und den darf man nur anfassen, wenn keiner schaut.
//   3 Außenkarte (trocken.js): mit trockener Hose zurück, auf einem von drei Wegen, und dann der Auftritt vor denselben Kellnern.
import { ORTE } from '../../orte.gen.js';
import { buehne } from '../buehne.js';
import { ansage, bei } from '../ansage.js';
import trocken from './trocken.js';
import { A, F, abstand, mitte, benutzt, wuerfel, sage, rufe, beine, imBlick, blase, kegel, streifen, schrift } from './regie.js';

const BIG = { timeMs: null, nofight: true, finish: 'goal', solo: 'viktor' };
const PERSONAL = /^iw-(kellner|oberkellner)/;

// ---------- 1: Il Palazzo ----------
const frei = (() => { // Stühle und Hocker, auf denen niemand gemalt sitzt
  const out = [];
  for (const o of Object.values(ORTE)) if (o.map === 'dona-palazzo') { const b = new Set((o.spots.belegt || []).map(p => `${p[0]},${p[1]}`)); for (const p of [...(o.spots.sitz || []), ...(o.spots.theke || [])]) if (!b.has(`${p[0]},${p[1]}`)) out.push({ x: p[0], y: p[1] }); }
  return out;
})();
const TUCH_MS = 13_000, BESTELLT = 20_000, GEDULD = 5, ETAPPE = 11; // ETAPPE = Felder bis zum nächsten Stuhl
const saal = {
  bilder: ['bermuda', 'beine-kurz', 'tuch', 'speisekarte', 'handtasche', 'zimmerkarte', 'schild', 'stuhl', 'hose'].map(A),
  start(st) { st.regie = { karte: false, raus: 0, platz: null, still: 0, sitzt: 0, tuch: 0, deckung: null, kellner: -1, ruf: 0, plan: 0, stuhl: null, frei: true }; st.objective.total = st.objective.min = 2; st.units[0].immuneUntil = 4000; },
  schritt(st, dt, ev, R) {
    const S = st.regie, u = st.units[0], t = st.time;
    if (benutzt(ev, 'h').length) { // Hildegard hilft: Zurück muss sich Viktor nicht mehr verstecken
      S.karte = true; Object.assign(u, { thing: 'tuch', thingFrom: -1 }); S.tuch = Infinity;
      rufe(ev, u.x, u.y - 1.6, 'Zimmerkarte!', F.gold, { ton: 'win', funken: 14, msg: 'Hildegard knotet Viktor ihre Tischdecke um. Damit sieht keiner mehr Beine.' });
    }
    // Erwischt: Der Kellner setzt ihn auf den nächsten freien Stuhl, und es geht von dort weiter
    const setzen = () => {
      S.raus++; u.held.beine = true; S.sitzt = 0; S.kellner = -1; S.stuhl = null; S.plan = 0;
      const q = frei.reduce((a, p) => (abstand(p, u) < abstand(a, u) ? p : a)); S.platz = q; Object.assign(u, { x: q.x, y: q.y, goal: null, intent: null });
      if (S.raus >= GEDULD) R.end(st, 'fail', 'haus', ev);
    };
    for (const e of [...ev]) if (e.type === 'talk' && PERSONAL.test(st.enemies[e.enemy].type)) { setzen(); if (st.over) return; }
    // Hinsetzen: neben einem freien Stuhl stehen bleiben
    const geht = u.path.length || u.busy || u.intent || u.held;
    if (u.held?.beine) S.sitzt = 0;
    else if (geht) { S.still = 0; if (S.platz) { S.platz = null; S.sitzt = 0; if (S.kellner >= 0) { const e = st.enemies[S.kellner]; if (e.state === 'distracted') R.calm(st, e, ev); S.kellner = -1; } } }
    else if (!S.platz) {
      S.still += dt;
      if (S.still > 250) { const q = frei.filter(p => abstand(p, u) < 1.8).sort((a, b) => abstand(a, u) - abstand(b, u))[0]; if (q) { S.platz = q; S.sitzt = 0; Object.assign(u, { x: q.x, y: q.y, goal: null }); rufe(ev, q.x, q.y - 1, 'Beine unterm Tisch', F.gruen, { size: 13, ton: 'tap' }); } }
    } else {
      S.sitzt += dt;
      if (S.sitzt > BESTELLT && S.kellner < 0) { // wer sitzt, wird irgendwann bedient
        const e = st.enemies.filter(x => x.type === 'iw-kellner' && x.state === 'patrol' && abstand(x, u) < 16).sort((a, b) => abstand(a, u) - abstand(b, u))[0];
        const p = e && R.pathTo(st, e, Math.floor(u.x), Math.floor(u.y), 1.5);
        if (p) { Object.assign(e, { state: 'distracted', reason: 'noise', target: { x: u.x, y: u.y }, until: 0, goal: null, path: p }); S.kellner = e.i; sage(ev, { e: e.i }, 'Haben Sie schon gewählt?', 2400); rufe(ev, u.x, u.y - 1.4, 'Kellner kommt! Weiter!', F.rot, { ton: 'warn' }); }
        else S.sitzt = BESTELLT - 2000;
      }
      if (S.kellner >= 0) { const e = st.enemies[S.kellner]; if (e.state !== 'distracted') { S.kellner = -1; S.sitzt = 0; } else if (abstand(e, u) < 1.8) { S.platz = null; S.kellner = -1; R.confront(st, e, u, ev); const k = ev[ev.length - 1]; k.say = 'Und zu trinken? … Was ist das da unten? BERMUDA?'; setzen(); if (st.over) return; } }
    }
    // Deckung: Tisch, Tischtuch (rutscht beim Gehen), Speisekarte (nur im Stehen)
    if (benutzt(ev, 't').length) S.tuch = TUCH_MS;
    if (u.thing === 'tuch' && u.path.length) { S.tuch -= dt; if (S.tuch <= 0) { u.thing = null; u.thingFrom = -1; rufe(ev, u.x, u.y - 1.4, 'Das Tuch rutscht!', F.rot, { ton: 'warn' }); } }
    S.deckung = st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P' ? 'tuer' : S.platz ? 'platz' : u.thing === 'tuch' ? 'tuch' : u.thing === 'karte' && !u.path.length ? 'karte' : null;
    if (S.deckung) u.immuneUntil = Math.max(u.immuneUntil, t + 80);
    // Hildegard ruft quer durchs Lokal, wenn sie die Beine sieht (nur ein Spruch: Die Kellner haben zu tun)
    const h = st.enemies.find(e => e.type === 'hildegard');
    if (!S.deckung && t > S.ruf && abstand(h, u) < 3.4 && !u.busy) { S.ruf = t + 12_000; sage(ev, { e: h.i }, wuerfel(st, ['Viktor! In kurzen Hosen! Alle gucken!', 'Junge, zieh dir was an! HIER WIRD GEGESSEN!']), 3000); }
    // Wo geht es weiter? Der fernste freie Stuhl, der auf dem Weg zur Handtasche in einer Etappe liegt, und ob dorthin gerade ein Kellner schaut
    if (!S.karte && t >= S.plan && st.regie.kegel) {
      S.plan = t + 300;
      const o = st.objs.find(q => q.ch === 'h'), p = R.pathTo(st, u, o.x, o.y, 1) || [], hier = S.platz || u;
      if (S.platz || !S.stuhl) {
        S.stuhl = null;
        if (p.length > ETAPPE) for (let i = 0; i < p.length && (i < ETAPPE || !S.stuhl); i++) { const m = mitte([p[i].x, p[i].y]), q = frei.filter(c => abstand(c, m) < 2.3 && abstand(c, hier) > 3).sort((a, b) => abstand(a, m) - abstand(b, m))[0]; if (q) { S.stuhl = q; S.bis = i; } }
      }
      const strecke = S.stuhl ? p.slice(0, Math.max(2, S.bis)) : p.slice(0, ETAPPE);
      S.frei = !strecke.some(q => st.regie.kegel.has(q.y * st.w + q.x));
    }
    st.objective.done = S.karte ? 1 + +(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P') : 0;
  },
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u);
    if (ebene === 'boden') { // freie Stühle in der Nähe
      for (const q of frei) { const d = abstand(q, u); if (d > 7 || d < 0.2) continue; const k = 5 + Math.sin(V.rt / 250 + q.x) * 1.2; g.globalAlpha = Math.min(1, (7.4 - d) / 3); g.fillStyle = F.ink; g.fillRect(q.x * TILE - k - 1, q.y * TILE - k - 1, 2 * k + 2, 2 * k + 2); g.fillStyle = F.gruen; g.fillRect(q.x * TILE - k, q.y * TILE - k, 2 * k, 2 * k); g.fillStyle = F.papier; g.fillRect(q.x * TILE - 2, q.y * TILE - 2, 4, 4); g.globalAlpha = 1; }
      return;
    }
    if (ebene === 'figuren') { // Was sieht der Kellner? Nackte Beine: Kegel rot, Blickstrahl auf die Knie, Bermuda in der Gedankenblase. Mit Deckung: Kegel grün, er denkt an Stuhl, Tuch oder Karte
      const nackt = !S.deckung, raus = u.held?.beine, puls = nackt && st.enemies.some(e => PERSONAL.test(e.type) && imBlick(st, e, u));
      for (const e of st.enemies) if (PERSONAL.test(e.type)) {
        const q = V.pos(e), x = q.x * TILE, y = q.y * TILE;
        if (raus && e.i === u.held.by) { blase(V, x, y, 'bermuda', F.rot, true); continue; }
        if (S.deckung === 'tuer' || !imBlick(st, e, u)) continue;
        kegel(V, st, e, nackt ? F.rot : F.gruen, nackt ? 0.4 : 0.22);
        if (nackt) { g.strokeStyle = F.rot; g.lineWidth = 3; g.setLineDash([7, 5]); g.lineDashOffset = -V.rt / 30; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(p.x * TILE, p.y * TILE + 26); g.stroke(); g.setLineDash([]); }
        blase(V, x, y, nackt ? 'bermuda' : { platz: 'stuhl', tuch: 'tuch', karte: 'speisekarte' }[S.deckung], nackt ? F.rot : F.gruen);
      }
      if (puls || raus) { g.fillStyle = `rgba(224,99,76,${0.45 + 0.3 * Math.sin(V.rt / 90)})`; g.beginPath(); g.arc(p.x * TILE, p.y * TILE + 26, 18, 0, 7); g.fill(); }
      if (S.deckung === 'tuch') beine(V, st, 'tuch', 26); else if (!S.platz) beine(V, st, 'beine-kurz', puls || raus ? 34 : 26);
      return;
    }
    if (ebene === 'oben') {
      const x = p.x * TILE, y = p.y * TILE;
      if (S.platz) { g.fillStyle = F.ink; g.fillRect(x - 17, y + 9, 34, 11); g.fillStyle = '#F7F5EF'; g.fillRect(x - 16, y + 10, 32, 9); g.fillStyle = F.rot; g.fillRect(x - 16, y + 13, 32, 2); if (S.kellner < 0) V.bar(x, y + 22, 30, 1 - S.sitzt / BESTELLT, F.gruen, 3); }
      if (u.held?.beine) { blase(V, x - 25, y + 20, 'bermuda', F.rot, true, 36); g.fillStyle = F.papier; g.fillRect(x - 5, y + 66, 7, 4); g.fillRect(x + 1, y + 62, 3, 12); blase(V, x + 25, y + 20, 'hose', F.gruen, false, 36); } // Rauswurf: das nicht, das ja
      if (u.thing === 'tuch' && !S.karte) V.bar(x, y + 32, 30, S.tuch / TUCH_MS, S.tuch < 4000 ? F.rot : F.gold, 4);
      return;
    }
    if (ebene !== 'schirm') return;
    streifen(V, 40);
    const T = { tuer: ['Vor der Tür. Hier darf jeder stehen.', F.papier], platz: ['Sitzt. Keiner sieht die Beine.', F.gruen], tuch: [S.karte ? 'Hildegards Knoten hält.' : `Tischtuch hält noch ${Math.ceil(S.tuch / 1000)} s`, F.gold], karte: ['Liest die Karte. Nicht bewegen.', F.gruen] }[S.deckung] || (u.thing === 'karte' ? ['Beine frei! Stehen bleiben und lesen.', F.rot] : ['Beine frei!', F.rot]);
    schrift(V, T[0], 8, 12, T[1], 14, true); schrift(V, `Erwischt ${S.raus} von ${GEDULD}`, 8, 30, S.raus >= GEDULD - 1 ? F.rot : F.papier, 12, true);
  },
};
const saalZeigt = st => {
  const S = st.regie, u = st.units[0], h = st.objs.find(o => o.ch === 'h');
  if (S.karte) return { text: 'Zurück zum Eingang: Die Decke hält', zu: [{ x: st.gate.x, y: st.gate.y, art: A('schild') }] };
  if (S.platz && !S.frei && S.kellner < 0 && S.sitzt < 12_000) return { text: 'Sitzen bleiben: Ein Kellner schaut hin' };
  return S.stuhl ? { text: S.platz ? 'Jetzt! Zum nächsten Stuhl' : 'Hinsetzen: grüner Stuhl', zu: [bei(S.stuhl, { art: A('stuhl') })] } : { text: 'Zimmerkarte: Hildegards Handtasche', zu: [h] };
};
const K = (at, patrol, mehr = {}) => ({ type: 'iw-kellner', at, dir: 0, patrol, ...mehr });
const karte = buehne('dona-palazzo', {
  ...BIG, id: 'iw-hose-karte', name: 'Lange Hose Pflicht: Die Karte', regie: ansage(saal, saalZeigt), objective: { type: 'regie', label: 'Zimmerkarte holen', art: A('zimmerkarte') },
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
      K([48, 37], [[48, 37, 2500, 90], [54, 39, 3000, 90], [50, 42, 3500, 180]]),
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
      K([6, 20], [[6, 20, 2500, 0], [11, 20, 2500, 180], [6, 25, 2500, 0]], { takt: true }), K([11, 27], [[11, 27, 2500, 270], [11, 19, 2500, 90]], { takt: true }),
      { type: 'joerg', at: [4, 27], dir: 270, look: [270, 0], takt: true },
    ],
  }],
});

// ---------- 2: Flügel 3000 ----------
const SACK = { leggings: ['Kieser-Leggings', 'Pink. Größe „breit“. Die gehört nicht mir.'], schlafanzug: ['Schlafanzughose', 'Mit Sternen. Lang ist sie. Nein.'], badehose: ['Badehose', 'Badehose? Ich hab nicht mal eine Badekappe.'], hose: ['Lange Hose', 'Meine. Frisch gewaschen. Eine Unverschämtheit.'] };
const PUTZ_MS = 15_000; // so lange putzt sie in einem Zimmer: reicht für den Weg zum Wagen und drei Säcke
const flur = {
  sieht: (st, e) => /^iw-putz/.test(e.type), // Nur die Putzkolonne stört sich daran, dass Viktor am Wagen steht
  bilder: ['bermuda', 'beine-kurz', 'hose', 'leggings', 'schlafanzug', 'badehose', 'waeschewagen', 'schild'].map(A),
  start(st) {
    const folge = ['leggings', 'schlafanzug', 'badehose'].map(x => [st.rng(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const wagen = st.enemies.filter(e => e.type === 'iw-putzkraft').map((e, i) => ({ e: e.i, x: e.x + 1.1, y: e.y, folge: [] })), mit = Math.floor(st.rng() * wagen.length) % wagen.length;
    folge.splice(2 + Math.floor(st.rng() * 2), 0, 'hose'); // nie obenauf: als dritter oder vierter Sack
    wagen.forEach((w, i) => { w.folge = i === mit ? folge : ['leggings', 'schlafanzug', 'badehose']; });
    if (wagen.length > 1) wagen[mit].folge = [...folge.filter(x => x !== 'hose').slice(0, 2), 'hose']; // zwei Wagen: je drei Säcke, von außen gleich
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
        if (!S.versucht && S.wagen.length > 1 && w.folge.includes('hose')) { const o = S.wagen.find(q => q !== w); [w.folge, o.folge] = [o.folge, w.folge]; } // der zuerst durchwühlte Wagen ist nie der richtige
        S.griff = 0; const x = w.folge.shift(); S.versucht++;
        if (u.thing === 'karte' || SACK[u.thing]) u.thing = null;
        u.thing = x; u.thingFrom = -1; sage(ev, { u: 0 }, SACK[x][1], 3200); rufe(ev, w.x, w.y - 1.3, SACK[x][0] + (x === 'hose' ? '!' : '?'), x === 'hose' ? F.gold : F.grau, { ton: x === 'hose' ? 'win' : 'tap', funken: x === 'hose' ? 16 : 0 });
        if (x !== 'hose' && !w.folge.length) ev.push({ type: 'regie', msg: 'Dieser Wagen ist leer. Es gibt noch einen.' });
      }
    } else S.griff = 0;
    // Viktor wohnt hier: Auf dem Flur darf er sein, nur am Wagen nicht
    if (!w) u.immuneUntil = Math.max(u.immuneUntil, t + 80);
    st.objective.done = u.thing === 'hose' ? 2 + +(st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P') : +S.weiss;
  },
  male(ebene, st, V) {
    const S = st.regie, { g, TILE } = V, u = st.units[0], p = V.upos(u);
    if (ebene === 'boden') return;
    if (ebene === 'figuren') {
      for (const w of S.wagen) { const x = w.x * TILE, y = w.y * TILE - 4, j = w.schiebt ? Math.round(Math.sin(V.rt / 70)) : 0; V.shadow(x, y + 17, 30); if (S.weiss && w.folge.length && !w.schiebt) { g.fillStyle = `rgba(242,201,76,${0.25 + 0.15 * Math.sin(V.rt / 220)})`; g.fillRect(x - 21, y - 20, 42, 42); } V.sprite(V.img(`art/${A('waeschewagen')}.png`), x, y + j, 40, { flip: Math.cos(st.enemies[w.e].dir) < 0 }); if (w.folge.length) V.label(x, y - 24, `${w.folge.length} ${w.folge.length === 1 ? 'Sack' : 'Säcke'}`, F.papier, 11); else V.label(x, y - 24, 'leer', F.grau, 11); const e = st.enemies[w.e], rest = (e.waitUntil - st.time) / PUTZ_MS; if (S.weiss && !w.schiebt && e.state === 'patrol' && Math.abs(e.y - 14.5) > 2 && rest > 0) V.bar(x, y - 37, 34, rest, rest < 0.3 ? F.rot : F.gruen, 4); } // so lange putzt sie noch im Zimmer
      beine(V, st, 'beine-kurz'); return;
    }
    if (ebene === 'oben') { if (S.griff > 0) V.bar(p.x * TILE, p.y * TILE - 34, 36, S.griff / 2300, F.gold, 5); return; }
    if (ebene !== 'schirm') return;
    streifen(V, 40);
    const w = S.wagen[S.an];
    const T = u.thing === 'hose' ? ['Die Hose! Raus hier.', F.gold] : !S.weiss ? [u.thing === 'karte' ? 'Zimmer 3102 aufschließen' : 'Im Schrank nachsehen', F.papier] : w ? (w.schiebt ? ['Sie schiebt noch. Warten.', F.rot] : ['Stehen bleiben und wühlen', F.gruen]) : SACK[u.thing] ? ['Falsche Hose. Weg damit.', F.rot] : ['Warten, bis sie im Zimmer ist', F.papier];
    schrift(V, T[0], 8, 12, T[1], 14, true); schrift(V, `Erwischt ${S.erwischt}/4`, 8, 30, S.erwischt >= 3 ? F.rot : F.papier, 12, true);
  },
};
const flurZeigt = st => {
  const S = st.regie, u = st.units[0], d = st.doors[0], putzt = w => st.enemies[w.e], weg = w => !w.schiebt && Math.abs(putzt(w).y - 14.5) > 2;
  if (u.thing === 'hose') return { text: 'Die Hose! Hinaus: Treppe unten', zu: [{ x: st.gate.x, y: st.gate.y, art: A('schild') }] };
  if (d.locked) return { text: 'Aufschließen: Zimmer 3102, links', zu: [{ x: d.x, y: d.y, tuer: d.id, art: A('zimmerkarte') }] };
  if (!S.weiss) return { text: 'Hose holen: Kleiderschrank in 3102', zu: st.objs.filter(o => o.ch === 'w') };
  const w = S.wagen[S.an], kommt = w && (!weg(w) || (putzt(w).waitUntil - st.time < 1200 && S.griff < 1200));
  if (kommt) return { text: 'Weg vom Wagen: Sie kommt!', zu: [{ x: w.x < 24 ? w.x + 5 : w.x - 5, y: 14, art: A('schild') }] };
  if (w?.folge.length) return { text: 'Wühlen: stehen bleiben' };
  const l = S.wagen.filter(q => q.folge.length && weg(q) && putzt(q).waitUntil - st.time > 3500 + abstand(q, u) * 380); // schafft er es noch hin?
  const vor = S.wagen.filter(q => q.folge.length).sort((a, b) => abstand(a, u) - abstand(b, u))[0];
  return l.length ? { text: SACK[u.thing] ? 'Falsche Hose: weiter wühlen im Wagen' : 'Wäschewagen durchwühlen: Sie putzt', zu: l.map(q => bei({ x: q.x, y: 15.5 }, { art: A('waeschewagen') })) } : { text: 'Mitgehen und warten, bis sie putzt', zu: abstand(vor, u) > 6 ? [{ x: vor.x + (u.x < vor.x ? -4.5 : 4.5), y: 14, art: A('waeschewagen') }] : [] };
};
// Runde einer Putzkraft: je Halt erst auf den Flur vor die Tür, dann ins Zimmer (dort putzt sie), dann wieder auf den Flur
const putzt = (...halte) => halte.flatMap(([x, y, ms = PUTZ_MS, fx = x]) => [[fx, 14, 600], [x, y, ms, y < 13 ? 270 : 90], [fx, 14, 300]]);
const wirf = { range: 6, r: 7, ms: 9000 };
const zimmer = buehne('wing-3000', {
  ...BIG, id: 'iw-hose-flur', name: 'Lange Hose Pflicht: Die Wäsche', key: 'karte', regie: ansage(flur, flurZeigt), objective: { type: 'regie', label: 'Hose finden', art: A('hose') },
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
      { type: 'iw-putzkraft', at: [7, 14], dir: 0, fest: true, patrol: putzt([7, 19], [17, 20], [3, 9, PUTZ_MS, 4], [17, 20]) },
      { type: 'iw-englaender-2', at: [25, 13], dir: 180, patrol: [[25, 13, 2500], [42, 15, 2500], [10, 15, 2500]] },
      { type: 'micha', at: [12, 15], dir: 0, look: [0, 180, 270], talks: 3500 },
    ],
  }],
});

export default [karte, zimmer, trocken];
