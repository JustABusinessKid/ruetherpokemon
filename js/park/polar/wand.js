// Park-Welt, Paket „polar“: die Eiswand. Der Gesteuerte klettert wirklich: Die Schicht führt sein Gesicht über Wand, Brücken und Rutsche, Sturla steht unten am Seil. An jeder
// Schlüsselstelle entscheidet man (zügig, erst prüfen, Hände wärmen, abseilen). Wer abrutscht, hängt im Seil und wird abgelassen. Dazu klettern von 9 bis 20 Uhr vier Gäste.
import * as F from '../../ibiza/figuren.js';
import { rufname } from '../../ibiza/kern.js';
import { P, fund, imOrt, wirke } from './grund.js';
import { KALT } from './kaelte.js';

const H = 'park-polarhalle', TEMPO = { wand: 0.62, steg: 1.7, rutsche: 5.5, seil: 2.4 }; // Felder je Sekunde
// w: Wegpunkte [x, y, Art bis hierher, Schlüsselstelle?]. Lage: Türme, Brücken und Rutschen der gezeichneten Karte
export const ROUTEN = {
  blau: { name: 'Blaue Route', art: 'leicht', farbe: '#5BB8FF', w: [[51.6, 70], [51.6, 68.3, 'wand', 'blau-1'], [51.6, 66.7, 'wand', 'top'], [52.8, 66.8, 'steg'], [53.4, 68.1, 'steg'], [55.9, 68.6, 'rutsche'], [56.8, 69.6, 'rutsche']] },
  violett: { name: 'Violette Route', art: 'mittel', farbe: '#A877F0', w: [[60.6, 70], [60.6, 68.3, 'wand', 'violett-1'], [60.6, 66.6, 'wand'], [60.5, 62.3, 'wand', 'violett-2'], [60.5, 59.2, 'wand'], [60.6, 57.6, 'steg', 'top'], [62.4, 57.6, 'steg'], [62.5, 60.9, 'rutsche'], [62.5, 61.6, 'rutsche']] },
  weiss: { name: 'Weiße Route', art: 'schwer', farbe: '#F2F8FF', w: [[55.6, 65.7], [55.6, 63.5, 'wand', 'weiss-1'], [55.6, 61.7, 'wand'], [57.3, 61.7, 'steg'], [59.6, 66.4, 'steg'], [56, 67, 'steg', 'weiss-2'], [52.6, 66.9, 'steg'], [51.5, 66.2, 'steg'], [51.5, 62.4, 'wand', 'weiss-3'], [51.5, 59.2, 'wand'], [51.5, 57.6, 'steg', 'top'], [49.6, 57.5, 'steg'], [49.5, 60.9, 'rutsche'], [49.5, 61.6, 'rutsche']] },
};
for (const R of Object.values(ROUTEN)) { let t = 0; R.t = R.w.map(([x, y, art], i) => (i ? (t += Math.hypot(x - R.w[i - 1][0], y - R.w[i - 1][1]) / TEMPO[art]) : 0)); R.dauer = t; R.halte = R.w.map((q, i) => [R.t[i], q[3]]).filter(q => q[1]); }
export function bei(R, t) { // Stelle nach t Sekunden
  let i = 1; while (i < R.w.length - 1 && t > R.t[i]) i++;
  const [ax, ay] = R.w[i - 1], [bx, by, art] = R.w[i], k = Math.max(0, Math.min(1, (t - R.t[i - 1]) / ((R.t[i] - R.t[i - 1]) || 1)));
  return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k, art, dx: bx - ax };
}

// ---------- Schlüsselstellen ----------
const STELLEN = {
  'blau-1': { sagt: 'Auf halber Höhe. Der rote Griff wackelt, der blaue ist zu weit weg.', p: 0.7 },
  'violett-1': { sagt: 'Hier hängt die Wand über. Die Griffe sind so weit auseinander, als hätte sie jemand geworfen.', p: 0.6 },
  'violett-2': { sagt: 'Mitten auf der Leiterbrücke. Sie schwingt, sobald man sie ansieht.', p: 0.62 },
  'weiss-1': { sagt: 'Blankes Eis, zwei Griffe, vier Gliedmaßen. Irgendeins muss warten.', p: 0.5 },
  'weiss-2': { sagt: 'Die untere Hängebrücke. Jede dritte Bohle fehlt. Sturla ruft: „Das gehört so!“', p: 0.55 },
  'weiss-3': { sagt: 'Die letzte Leiter. Oben hängt die Glocke, unten hängt Sturla am Seil.', p: 0.5 },
};
const DENKT = {
  christian: ['Christian rechnet: Bei jedem Griff fünf Prozent Verlustrisiko. Er hält.', 'Christian: „Seitwärtsbewegung. Kenne ich vom Chart.“', 'Christian sieht nach unten. Vice President war er weiter oben.'],
  hildegard: ['Hildegard: „Ich hab Fenster in der dritten Etage geputzt. Ohne Seil.“', 'Hildegard: „Wer hat die Leiter hier so hängen lassen?“', 'Hildegard wischt einen Griff ab, bevor sie ihn nimmt.'],
  viktor: ['Viktor hängt in der Wand und fragt nach der Abnahme durch den Prüfverein.', 'Viktor: „Eine Brücke ohne Geländer ist rechtlich ein Brett.“', 'Viktor macht Pause. In sieben Metern Höhe. Er sagt, das stehe ihm zu.'],
  ramona: ['Ramona: „Wenn ein Nagel abbricht, zahlt ihr.“', 'Ramona winkt nach unten. Mit der Hand, die sie gerade braucht.', 'Ramona: „Macht jemand ein Foto? Von rechts!“'],
  micha: ['Micha sucht die Taste zum Greifen.', 'Micha: „Im Spiel ist das Dreieck. Hier ist es kalt.“', 'Micha: „Gibt es hier einen Speicherpunkt?“'],
};
const denkt = (wer, i) => (DENKT[wer] || ['Kurz durchatmen.'])[i % 3];
const CH = (basis, x = 0) => ({ basis: basis + x, zustand: { [P('durchgefroren')]: -0.3, [P('froestelt')]: -0.1, [P('aufgewaermt')]: 0.08, betrunken: -0.4, angeheitert: -0.12, erholt: 0.05 }, traegt: { [P('umhang')]: -0.12 }, max: 0.96 });

// ---------- Lauf ----------
// { route, wer, t, halt: Nr. der nächsten Schlüsselstelle, art: 'hin' | 'klettert' | 'haengt' | 'faellt', x, y (letzte Stelle) } · nicht gespeichert: Wer neu lädt, steht unten
export let lauf = null;
export function los(k, route) {
  const R = ROUTEN[route]; if (!R) return;
  lauf = { route, wer: k.s.wer === '*' ? k.team[0] : k.s.wer, t: 0, halt: 0, art: 'hin', seit: 0, frag: 0, neu: true };
  wirke({ zaehle: P('klettert') }, k);
}
export const abseilen = () => { if (lauf) { lauf.art = 'faellt'; lauf.still = true; lauf.von = null; } };
const weiter = () => { if (lauf) { lauf.halt++; lauf.art = 'klettert'; } };
const rutscht = () => { if (lauf) { lauf.art = 'faellt'; lauf.still = false; lauf.von = null; } };
export function griffRede(id, wer, nr) {
  const S = STELLEN[id];
  return { id: P('griff'), name: `${rufname(wer)} in der Wand`, bild: null, gesicht: wer, ohneMerk: true, rede: [{ id: 'griff', sagt: `${S.sagt} ${denkt(wer, nr)}`, wahl: [
    { text: 'Zügig durch', chance: CH(S.p), gut: { sagt: 'Greifen, drücken, oben. Unten klatscht jemand mit Handschuhen.', wirkung: k => { weiter(); wirke({ laune: 2 }, k); } }, schlecht: { sagt: 'Der Griff war aus Eis. Das Seil strafft sich, Sturla auch.', wirkung: rutscht } },
    { text: 'Erst den Tritt prüfen', chance: CH(S.p, 0.24), gut: { sagt: 'Langsam, aber es hält. Die Finger werden kalt.', wirkung: k => { weiter(); wirke({ [KALT]: 8 }, k); } }, schlecht: { sagt: 'Geprüft, für gut befunden, abgerutscht.', wirkung: k => { rutscht(); wirke({ [KALT]: 8 }, k); } } },
    { text: 'In die Hände hauchen', wenn: { wert: { [KALT]: 30 } }, wirkung: { [KALT]: -18 }, sagt: 'Eine kleine Wolke. Die Finger melden sich zurück.' },
    { text: 'Abseilen lassen', wirkung: abseilen, sagt: 'Sturla lässt Seil nach, gemütlich wie ein Aufzug.' }] }] };
}
const LOHN = { blau: 6, violett: 9, weiss: 14 };
export function geschafft(k, route) {
  const R = ROUTEN[route], neu = !k.s.flags[P(`route-${route}`)];
  wirke([{ wirkung: { flag: P(`route-${route}`), zaehle: P('oben'), laune: neu ? LOHN[route] : 3, erholung: -2, ton: 'levelup', effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 6 } } }, { wirkung: fund(`wand-${route}`) }], k);
  if (neu) wirke({ tagebuch: `${rufname(lauf?.wer || k.s.wer)} hat die ${R.name} an der Eiswand geschafft.` }, k);
  if (Object.keys(ROUTEN).every(r => k.s.flags[P(`route-${r}`)])) wirke(fund('wand-alle'), k);
}

// ---------- Schicht ----------
const S = { fig: null }, T = 32;
const holeSturla = c => { const R = ROUTEN[lauf.route], fig = c.W && F.figur(c.W, P('sturla')); if (fig && (!fig.lokal || S.fig === fig) && F.hole(c.W, fig, c.L, R.w[0][0] + 1.6, R.w[0][1] + 0.5, null)) S.fig = fig; };
const lasseSturla = c => { if (S.fig && c?.W) F.lasse(c.W, S.fig, c.L); else if (S.fig) S.fig.lokal = null; S.fig = null; };
export function ende(c) { lauf = null; lasseSturla(c); }
function schritt(c, dt) {
  if (!lauf || !c.v) return;
  const u = c.v.st.units.find(q => q.id === lauf.wer), R = ROUTEN[lauf.route], [fx, fy] = R.w[0], s = Math.min(dt, 100) / 1000; lauf.seit += s;
  if (!u || u.down) return ende(c);
  if (lauf.art === 'hin') { // zu Fuß an den Einstieg, die anderen kommen mit und schauen zu
    if (lauf.neu) { lauf.neu = false; c.v.geh?.(Math.floor(fx), Math.floor(fy)); holeSturla(c); }
    if (Math.hypot(u.x - fx, u.y - fy) > 1.4 && lauf.seit < 14) return;
    Object.assign(lauf, { art: 'klettert', t: 0, ab: [u.x, u.y], seit: 0 });
  }
  u.path = [];
  if (lauf.art === 'klettert') {
    if (lauf.seit < 0.5) { const k = lauf.seit / 0.5; u.x = lauf.ab[0] + (fx - lauf.ab[0]) * k; u.y = lauf.ab[1] + (fy - lauf.ab[1]) * k; return; }
    const H1 = R.halte[lauf.halt]; lauf.t += s;
    if (H1 && lauf.t >= H1[0]) {
      lauf.t = H1[0]; const k = c.kx();
      if (H1[1] === 'top') { lauf.halt++; c.effekt?.({ art: 'jubelt', r: 8 }); c.sag?.(lauf.route === 'weiss' ? 'Die Glocke! Man hört sie bis ins Forschungslager.' : 'Oben. Von hier sieht man das ganze Polarlicht.', 2600); wirke(lauf.route === 'weiss' ? { ton: 'bells', ...fund('glocke') } : { ton: 'win' }, k); c.fertig?.(k); }
      else { lauf.art = 'haengt'; lauf.frag = 0; }
    }
    if (lauf.t >= R.dauer) { const k = c.kx(), r = lauf.route; u.x = R.w.at(-1)[0]; u.y = R.w.at(-1)[1]; geschafft(k, r); ende(c); c.sag?.(`${R.name}: geschafft.`, 3000); c.fertig?.(k); return; }
  }
  if (lauf.art === 'haengt') { lauf.frag -= s; if (lauf.frag <= 0) { lauf.frag = 1.2; const k = c.kx(); wirke({ tun: { frei: true, rede: griffRede(R.halte[lauf.halt][1], lauf.wer, lauf.halt) } }, k); c.fertig?.(k); } } // auch wer das Blatt wegtippt, hängt noch
  if (lauf.art === 'faellt') {
    lauf.von ||= [u.x, u.y, 0]; const w = Math.hypot(lauf.von[0] - fx, lauf.von[1] - fy) || 0.1; lauf.von[2] += s; const k = Math.min(1, lauf.von[2] * TEMPO.seil / w);
    u.x = lauf.von[0] + (fx - lauf.von[0]) * k + Math.sin(lauf.von[2] * 4) * 0.35 * (1 - k); u.y = lauf.von[1] + (fy - lauf.von[1]) * k;
    if (k >= 1) { const kx = c.kx(), still = lauf.still; if (!still) wirke({ zaehle: P('abgerutscht'), laune: -1 }, kx); if (S.fig) c.effekt?.({ art: 'ruft', bei: P('sturla'), text: still ? 'Unten. Jederzeit wieder.' : 'Hab dich. Noch mal?', ms: 2600 }); ende(c); c.fertig?.(kx); }
    return;
  }
  const q = bei(R, lauf.t); u.x = q.x; u.y = q.y; lauf.jetzt = q;
}

// Gäste in der Wand: jeder auf seiner Route, mit Pause unten; die Stelle folgt allein aus der Uhr
const GAESTE = [['blau', 0, '#E0634C', '#6B4A2A'], ['violett', 0.35, '#3FC1B0', '#2A2A2A'], ['weiss', 0.6, '#F2C94C', '#C46A2A'], ['blau', 0.55, '#9B6BDF', '#E8CC82']].map(([route, ab, hemd, haar], i) => ({ route, ab, seed: 90 + i, def: { id: `polar-kletterer-${i}`, look: { hemd, haar, hose: '#30384A', hut: 'kappe' } } }));
export const kletterer = L => (L.min < 545 || L.min > 1185 ? [] : GAESTE.map(G => { const R = ROUTEN[G.route], um = R.dauer * 1.6 + 26, t = ((L.ms / 1000 / um + G.ab) % 1) * um; return { G, ...bei(R, Math.min(t / 1.6, R.dauer)), klettert: t / 1.6 < R.dauer }; }));
const seil = (g, x, y, ax, ay, farbe = '#E6C45A') => { g.strokeStyle = farbe; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax * T, ay * T); g.lineTo(x * T, y * T); g.stroke(); };
const ANKER = { blau: [51.6, 65.9], violett: [60.6, 65.9], weiss: [55.6, 60.8] }, anker = (route, x, y) => (route === 'weiss' && x < 53.5 ? [51.5, 56.9] : route === 'violett' && y < 63 ? [60.5, 56.9] : ANKER[route]); // das Seil hängt immer am Turm, an dem man gerade ist
export default {
  id: P('wand'), karten: [H], takt: schritt,
  blick: (karte, wer) => (lauf?.jetzt && lauf.art !== 'hin' && karte === H && wer === lauf.wer ? { x: lauf.jetzt.x, y: lauf.jetzt.y + (lauf.art === 'haengt' ? 4 : 1) } : null), // die Kamera klettert mit; hängt der Lauf an einer Stelle, liegt unten das Blatt
  geht() { if (S.fig) S.fig.lokal = null; S.fig = null; lauf = null; },
  boden(g, c) { // Farbpunkte zeigen, wo welche Route beginnt
    if (c.view.x1 < 46 || c.view.x0 > 65 || c.view.y1 < 53 || c.view.y0 > 78) return;
    for (const R of Object.values(ROUTEN)) { const [x, y] = R.w[0]; g.globalAlpha = 0.85; g.fillStyle = R.farbe; g.fillRect((x - 0.55) * T, (y + 0.55) * T, 35, 4); g.fillRect((x - 0.25) * T, (y + 0.68) * T, 16, 3); g.globalAlpha = 1; }
  },
  figuren(g, c) {
    if (c.view.x1 < 46 || c.view.x0 > 65 || c.view.y1 < 53 || c.view.y0 > 78) return;
    for (const q of kletterer(c.L)) { const wand = q.klettert && q.art === 'wand'; if (wand) seil(g, q.x, q.y, ...anker(q.G.route, q.x, q.y)); F.male(g, q.G, { haltung: q.klettert ? 'geht' : 'steht', geht: q.klettert && q.art !== 'rutsche', dx: wand ? 0 : q.dx }, q.x * T, q.y * T, c.t, c.v, c.US); }
  },
  kronen(g, c) {
    const u = lauf && lauf.art !== 'hin' && c.v?.st.units.find(q => q.id === lauf.wer); if (!u) return;
    const A = anker(lauf.route, u.x, u.y), wand = lauf.art === 'faellt' || lauf.jetzt?.art === 'wand', p = S.fig?.lokal?.p;
    if (wand) { seil(g, u.x, u.y - 0.1, A[0], Math.min(A[1], u.y - 0.6)); if (p) seil(g, p.x, p.y, A[0], Math.min(A[1], u.y - 0.6), 'rgba(230,196,90,.6)'); }
    if (lauf.art === 'klettert' && wand) for (let i = 0; i < 3; i++) { const t = (c.t / 700 + i / 3) % 1; g.fillStyle = `rgba(214,240,255,${(1 - t) * 0.9})`; g.fillRect((u.x + (i - 1) * 0.3) * T, (u.y + 0.4 + t * t * 1.6) * T, 3, 3); } // Eis splittert
  },
};

// ---------- Sturla und der Einstieg ----------
const auf = k => k.l.min >= 540 && k.l.min < 1200;
const wahl = r => ({ text: k => `${ROUTEN[r].name} (${ROUTEN[r].art})${k.s.flags[P(`route-${r}`)] ? ', schon geschafft' : ''}`, wenn: k => auf(k) && !lauf, zeige: 'immer', sperre: 'Geklettert wird von 9 bis 20 Uhr.', wirkung: k => los(k, r), sagt: k => `Sturla zieht den Gurt fest. „${{ blau: 'Dem blauen Strich nach oben, drüben wartet die Rutsche.', violett: 'Erst die Wand, dann die Leiterbrücke. Nicht nach unten sehen. Oder doch, es ist schön.', weiss: 'Drei Stellen, eine Glocke. Wer sie läutet, darf den Gurt eine Nacht behalten. Nein, darf er nicht.' }[r]}“` });
export const wandWahl = [wahl('blau'), wahl('violett'), wahl('weiss')];
export const sturlaRede = [
  { wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Mit dem Atem schmelzen Sie mir die Griffe. Erst einen Kakao, dann das Seil.' },
  { wenn: k => !imOrt(k, `${H}.eiswand`), sagt: 'Feierabend. Ich hänge heute nur noch an der Suppe.' },
  { sagt: k => (Object.keys(ROUTEN).every(r => k.s.flags[P(`route-${r}`)]) ? 'Alle drei Routen. Mir fällt keine vierte ein, und ich habe die Wand gebaut.' : 'Drei Routen: Blau ist leicht, Violett geht, Weiß ist für Leute, die es wissen wollen. Ich halte das Seil, ihr haltet euch.'), wahl: [
    ...wandWahl,
    { text: 'Was hilft beim Klettern?', sagt: 'Warme Finger. Kommt vom Ofen oder von Brunas Schokolade, nicht aus der Eisbar. Und der Umhang bleibt unten, der fängt den Wind.' },
    { text: 'Nur schauen' }] },
];
export const punkte = [
  { id: P('wand-einstieg'), karte: H, at: [55, 55], name: 'Eiswand: Seil und Gurt', zeichen: 'machen', wenn: k => auf(k) && !lauf, rede: [{ wenn: { zustand: ['betrunken', 'voll'] }, sagt: 'Sturla nimmt euch den Gurt wieder ab. „Erst einen Kakao.“' }, { sagt: 'Gurte in fünf Größen, Helme in einer. Sturla sichert, unten wartet Ylva. Wer vorangeht, klettert.', wahl: [...wandWahl, { text: 'Später' }] }] },
];
