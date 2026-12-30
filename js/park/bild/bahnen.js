// Park-Welt, Bildschicht „bahnen“: Züge, Boote und Gondeln fahren sichtbar über die Karte und durch die Räume, mit Schatten, Dampf, Gischt und Geschrei; sitzt die Gruppe
// drin, führt die Schicht Kamera und Gesichter mit, zeigt jede Szene im richtigen Augenblick und bei einem Halt das Team auf dem Steg. Was wo fährt, rechnet js/park/bahnen/lauf.js.
import { rnd, wirke } from '../../ibiza/kern.js';
import { male as maleFigur } from '../../ibiza/figuren.js';
import { fahrt } from '../sim/bahnen/index.js';
import { ALLE, BAHNEN, ausstieg, dauer, karteBei, lage, rate, sekBeiMeter, szeneBei, wagenBei, wagenLage } from '../bahnen/plan.js';
import * as Lauf from '../bahnen/lauf.js';
import * as M from '../bahnen/malen.js';
import * as K from '../bahnen/kulisse.js';
import { FALL, PRESSE, SPRUCH, STRECKE, TON } from '../bahnen/szenen.js';
import { schlange } from '../simwelt.js';
import { reihe } from '../besucher/bild.js';
import { sanft } from './leben.js';
import { stuecke, stufeFuer } from '../../quest/boden.js';
import { KARTEN } from '../karten/index.js';
import { PARK } from '../daten.gen.js';
import { WELTEN, imUmriss } from '../sim/sicherheit/geo.js';

const T = 32, GEMALT = new Set(['inka', 'familie', 'schweber', 'rafting', 'rundfahrt', 'grabkammern', 'wildwasser']); // dort steht schon ein Fahrzeug im gebackenen Bild
let Z = [], minute = -1, karteVor = null, vorher = new Map(), schutz = 0; // Z: was auf dieser Karte zu sehen ist [{ b, z, W: Wagen, leer, eigen }]
let presse = 0, dunkelBis = 0, dunkelVon = 0, jetzt = 0, spruch = null, kamera = null, letzteFahrt = null;
const klemm = (v, a = 0, z = 1) => Math.max(a, Math.min(z, v)), nahBei = (v, x, y, r) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;

// ---------- Welche Bahnen hier zu sehen sind ----------
const RAHMEN = new Map();
function rahmen(b) { // Rechteck der Strecke auf der Außenkarte, einmal je Bahn gerechnet
  let r = RAHMEN.get(b.x); if (r) return r;
  if (b.art === 'turm') r = [176, 182, 190, 212];
  else { r = [1e9, 1e9, -1e9, -1e9]; for (let s = 0, D = dauer(b); s <= D; s += Math.max(1, D / 160)) { const f = fahrt(b.sim, s); if (karteBei(b, f.meter) !== 'park') continue; const x = f.ort[0] / 1.28, y = f.ort[1] / 1.28; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); } }
  RAHMEN.set(b.x, r); return r;
}
const hier = (karte, view) => (karte === 'park' ? ALLE.filter(b => b.drin[0] < Infinity).filter(b => { const neu = !RAHMEN.has(b.x); if (neu && schutz) return false; if (neu) schutz = 1; const r = rahmen(b); return view.x1 > r[0] - 6 && view.x0 < r[2] + 6 && view.y1 > r[1] - 6 && view.y0 < r[3] + 6; }) : ALLE.filter(b => b.halle === karte));
const boden0 = new Map(), sockel = b => { if (!boden0.has(b.x)) boden0.set(b.x, fahrt(b.sim, 0).ort[2]); return boden0.get(b.x); }; // in der Halle zählt die Höhe über ihrem Boden
const hoch = (b, w) => (w.karte === 'park' ? w.h : w.h - sockel(b));
// Verdeckt etwas das ganze Bild, ist es ein Vorhang (blick().vorhang, js/ibiza/welt.js): Er kommt nach allen Schichten, Namen und Blasen, sonst schwebten sie davor.
// 3: aus dem Schacht ins Licht, bis die Karte draußen steht · 2: Leinwand, Schacht oder Fenster, das eigene Fahrzeug steht mit allen Wagen und Gesichtern davor ·
// 1: nur Dunkelheit, auf Bahnen, in deren Dunkel keiner spielt und ruft
const STUMM = new Set(['eis', 'mlc', 'wildwasser']);
const deckt = (F, karte, W) => (F.stand === 'steg' ? 0 : F.karte !== karte || !W.some(w => w.karte === karte) /* das Boot ist schon draußen, die Karte noch nicht */ ? (F.zu > 1 ? 3 : 0) : ausblick(F) > 0 || K.schacht(F) > 0 || (F.b.x === 'flug' && K.projektion(F.sek).a > 0) ? 2 : STUMM.has(F.b.x) && F.dunkel > 0.3 ? 1 : 0);
const vorhang = (g, c) => { c.v.ohneNamen?.(); if (letzteFahrt.zu === 3) { const V = c.view; g.fillStyle = '#EFE3BE'; g.fillRect(V.x0 * T, V.y0 * T, (V.x1 - V.x0) * T, (V.y1 - V.y0) * T); } else obenauf(g, c, Z.find(q => q.eigen)); };
const ebene = (b, w, F) => (F?.zu > 1 ? 2 : hoch(b, w) >= 3 ? 1 : 0); // 0: unter den Kronen, 1: darüber, 2: vor dem Vorhang

// ---------- Die eigene Fahrt ----------
export const eigene = c => c.kx()?.gerade?.().map(t => t.akt?.fahrt).find(Boolean) || null;
const wirk = (c, w) => { const k = c.kx(); wirke(w, k); c.fertig(k); };
const ton = (c, t) => wirk(c, { ton: t });
// Ein Boot für die Gesichter: Ist es schmaler als sie, sitzt die Gruppe in einem breiteren, sonst sähe man nur Bilder schwimmen
const SCHMAL = { einbaum: 5.4, barke: 5.4, schlitten: 5.4, rundboot: 11.6 }, mal = (b, gr) => (SCHMAL[b.form] ? Math.max(1, Math.round(gr * SCHMAL[b.form] / M.FORMEN[b.form].b) / 4) : 1);
const SITZ = (b, F, j, gr = 27) => { // Platz des j-ten Mitfahrers: [Wagen, längs, quer] in Punkten; gr: wie groß die Gesichter gerade sind, damit keins das andere verdeckt
  const n = b.wagen[0], l = M.sitzplaetze(b.form);
  if (n > 1) { const vorn = F.sitz ? n - 1 - Math.floor((F.wer.length - 1) / 2) : 0; return [klemm(vorn + Math.floor(j / 2), 0, n - 1), l[0]?.[0] ?? 0, F.wer.length === 1 ? 0 : (j % 2 ? 1 : -1) * gr * 0.48]; }
  if (b.form === 'rundboot') { const a = [2.4, 0.4, 4.4][j % 3]; return [0, Math.cos(a) * gr * 0.6, Math.sin(a) * gr * 0.6]; }
  if (b.form === 'gondel') return [0, 0, (j - (F.wer.length - 1) / 2) * gr];
  return [0, (l[0]?.[0] ?? 0) * mal(b, gr) - j * gr * 0.95 - (F.sitz ? 14 : 0), b.form === 'barkasse' ? (j % 2 ? 9 : -9) : 0];
};
const groesse = c => Math.round(klemm(27 / (c.v.zoom || 1), 27, 40));
function gesicht(g, c, F, id, x, y, dreh = 0) { const gr = groesse(c), src = `sprites/${id}.png`; g.save(); g.translate(Math.round(x), Math.round(y)); if (dreh) g.rotate(dreh); c.v.faceFrame(g, c.v.img(src), 0, 0, gr, c.v.st.units.find(u => u.id === id)?.rarity, { src }); g.restore(); }
function maleMitfahrer(g, c, F, W, e0) {
  const { b } = F; if (F.stand === 'steg') return; if (!e0) F.oben = Infinity;
  F.wer.forEach((id, j) => { const [w, l, q] = SITZ(b, F, j, groesse(c)), p = W[w]; if (!p || p.karte !== c.karte || ebene(b, p, F) !== e0) return; const d = b.form === 'rundboot' ? drehung(F) : 0, rx = p.rx * Math.cos(d) - p.ry * Math.sin(d), ry = p.rx * Math.sin(d) + p.ry * Math.cos(d), e = p.eng ?? 1, wackelt = sanft() ? 0 : Math.min(1.6, F.tempo / 30);
    const y = p.y * T + ry * l * e + rx * q - 6; F.oben = Math.min(F.oben, y); gesicht(g, c, F, id, p.x * T + rx * l * e - ry * q + Math.sin(jetzt / 37 + j) * wackelt, y + Math.sin(jetzt / 29 + j * 2) * wackelt, p.ob != null && p.ob < 0.2 ? klemm((0.2 - p.ob) / 1.1) * Math.PI * (p.rx < 0 ? -1 : 1) : 0); });
}
const drehung = F => ((F.sek * 12 + (F.z.abschnitt === 'Strudel' ? F.sek * 40 : 0)) % 360) * Math.PI / 180;
function sage(c, F, l) { // keiner sagt auf einer Fahrt zweimal dasselbe
  const war = F.gesagt ||= new Set(), frei = F.wer.flatMap(id => [l?.[id] ?? []].flat().filter(t => !war.has(t)).map(t => [id, t])); if (!frei.length) return;
  const [id, t] = frei[Math.floor(rnd(F.saat, F.szene, Math.floor(F.sek)) * frei.length)]; war.add(t); spruch = { id, t, bis: jetzt + 3400 };
}
let ansage = null; // { t, bis }: Wechselt die Karte, steht die neue Ansicht ohne Text da. Was noch zu lesen war, sagt sie noch einmal
function sage0(c, t, ms) { ansage = { t, bis: jetzt + ms }; c.sag(t, ms); }
// Steht das Team mit seiner Frage noch im Bild, sagt es selbst, was jetzt geschieht: Die Frage gilt dann nicht mehr
const teamSagt = (c, t, ms) => (c.kx().gerade().some(q => q.blatt?.art === 'rede' && q.blatt.name === Lauf.TEAM) ? wirk(c, { tun: { rede: Lauf.teamWort(t) } }) : sage0(c, t, ms));
function meldungen(c, F) {
  for (const p of F.post.splice(0)) {
    const { b } = F, ich = W0(F);
    if (p.art === 'karte') { M.stoss('dampf', c.karte, ich.x, ich.y, 34, { weit: 1.6 }); wirk(c, { versetze: p.karte === 'park' ? { karte: 'park', at: b.tuer } : ausstieg(b) }); if (c.karte !== p.karte) return; } // drüben geht es weiter, sobald die Karte steht
    else if (p.art === 'szene') { const t = F.texte?.[p.nr - 1]; if (t) sage0(c, t, 4200); if (!F.not) sage(c, F, SPRUCH[b.x]?.[p.nr]); }
    else if (p.art === 'foto') { c.effekt({ art: 'blitzt', gruppe: true, farbe: 'rgba(255,255,255,.85)' }); ton(c, 'click'); }
    else if (p.art === 'halt') { ton(c, b.boot ? TON.knack : TON.bremse); if (!b.boot) M.stoss('funke', c.karte, ich.x, ich.y, 16); sage0(c, b.art === 'schiene' ? '„Betriebsstörung. Dieser Zug hält am nächsten Haltepunkt.“' : 'Es ruckt. Dann nichts mehr.', 3600); }
    else if (p.art === 'steht') { ton(c, TON.kling); sage0(c, DURCHSAGE[b.art] || DURCHSAGE.boot, 6500); spruch = null; sage(c, F, HALT); }
    else if (p.art === 'weiter') { ton(c, TON.kling); teamSagt(c, 'Es geht weiter. Die Technik hat etwas gefunden und sagt nicht, was.', 4600); }
    else if (p.art === 'gewitter') { ton(c, TON.kling); sage0(c, `„Gewitter. Diese Runde fahren wir zu Ende, danach fährt hier ${b.boot ? 'kein Boot' : b.art === 'schiene' ? 'kein Zug' : 'keine Gondel'} mehr.“`, 6000); }
    else if (p.art === 'notfahrt') sage0(c, b.art === 'turm' ? 'Der Notablass läuft. Die Gondel sinkt langsam nach unten, ganz ohne Strom.' : 'Der Notantrieb zieht alle Gondeln langsam in die Station.', 6000);
    else if (p.art === 'team') wirk(c, { tun: { rede: Lauf.teamRede(F) } });
    else if (p.art === 'steg') { ton(c, 'step'); teamSagt(c, `${F.alle ? 'Die Zentrale räumt die Bahn, alle steigen aus. ' : ''}Einer nach dem anderen. Das Team geht vor und hinter euch.`, 4200); spruch = null; sage(c, F, STEGWORT); }
  }
}
const DURCHSAGE = { schiene: '„Bitte sitzen bleiben, die Bügel bleiben zu. Der Zug steht an einem sicheren Haltepunkt.“', boot: '„Bitte sitzen bleiben, die Hände im Boot. Es ist nur die Pumpe.“', seil: '„Bitte sitzen bleiben. Das Seil hält, es zieht nur gerade nicht.“', turm: '„Hier spricht Kapitän Sturmwind. Flaute.“' };
const HALT = { christian: 'Wer ist hier zuständig? Ach so.', hildegard: 'Keiner bewegt sich. KEINER.', viktor: 'Ich wusste es. Seit dem Anstehen.', micha: 'Aus- und wieder einschalten.', ramona: 'Schöne Aussicht haben wir ja.' };
const STEGWORT = { christian: 'Der Steg ist gut. Den behalten wir.', hildegard: 'Nicht nach unten gucken.', viktor: 'Zwischen den Stäben ist Luft!', micha: 'Wartungsmodus. Von innen.', ramona: 'Das ist besser als die Bahn.' };
const W0 = F => { const W = wagenBei(F.b, F.sek); return W[Math.min(W.length - 1, SITZ(F.b, F, 0)[0])]; };

// ---------- Takt ----------
function strecke(c, b, m0, m1, w, eigen) { // was an der Strecke zwischen zwei Metern passiert
  if (!w || w.karte !== c.karte || m1 <= m0 || m1 - m0 > 60) return;
  const nah = eigen || nahBei(c.view, w.x, w.y, -1);
  if (!nah && !nahBei(c.view, w.x, w.y, 6)) return;
  b.foto.forEach((m, i) => { if (m > m0 && m <= m1) blitz.set(b.x + i, jetzt); });
  for (const [m, f] of STRECKE[b.x] || []) if (m > m0 && m <= m1) f({ eigen, x: w.x, y: w.y, rx: w.rx, ry: w.ry, stoss: (art, n, o = {}) => M.stoss(art, c.karte, o.bei?.[0] ?? w.x, o.bei?.[1] ?? w.y, n, o),
    bebt: ms => { if (nah && !sanft()) c.effekt({ art: 'bebt', gruppe: true, ms }); }, blitzt: farbe => { if (eigen && !sanft()) c.effekt({ art: 'blitzt', gruppe: true, farbe }); }, dunkel: ms => { if (eigen) { dunkelVon = jetzt; dunkelBis = jetzt + ms; } }, ton: t => { if (nah) ton(c, TON[t] || t); },
    donner: kraft => { if (nah) ton(c, { donner: { art: 'krach', kraft, drin: false } }); }, presse: () => { presse = jetzt; setTimeout0(c, 260, () => { M.stoss('funke', c.karte, PRESSE[0], PRESSE[1] + 1, 22, { weit: 1.2 }); M.stoss('dampf', c.karte, PRESSE[0], PRESSE[1] + 1, 12, { weit: 1.4 }); if (nah) { ton(c, TON.hammer); if (!sanft()) c.effekt({ art: 'bebt', gruppe: true, ms: 450 }); } }); },
    schrei: laut => { if (nah) { ton(c, TON.schrei); if (eigen) { const F = letzteFahrt; if (F) sage(c, F, F.rufe || FALL); } else rufe.push({ b, nr: w.nr, t: ['Aaaaah!', 'Huuuuiii!', 'Uaaaah!', 'Wooohooo!'][Math.floor(rnd(jetzt, 3) * 4)], bis: jetzt + 1700, laut }); } }, platsch: () => { const u = c.u; if (!eigen && u && Math.hypot(u.x - w.x, u.y - w.y) < 9) wirk(c, { nass: 25, sagt: 'Die Welle trägt bis ans Ufer. Ihr standet am Ufer.' }); } });
}
// Onride-Kameras: an jeder Aufnahmestelle (plan.js foto) ein Mast neben der Strecke, der zu ihr hinsieht und blitzt, wenn ein Zug vorbeifährt
const KAMERAS = new Map(), blitz = new Map(); let DA = [];
export const kamerasVon = b => { let l = KAMERAS.get(b.x); if (!l) KAMERAS.set(b.x, l = b.art === 'turm' ? [] : b.foto.map(m => { const w = wagenBei(b, sekBeiMeter(b, m))[0]; return { karte: w.karte, x: w.x + w.ry * 2, y: w.y - w.rx * 2, zx: -w.ry, zy: w.rx }; })); return l; };
function maleKameras(g, c) {
  for (const b of DA) kamerasVon(b).forEach((q, i) => {
    if (q.karte !== c.karte || !nahBei(c.view, q.x, q.y, 3)) return; const x = Math.round(q.x * T), y = Math.round(q.y * T), R = (f, X, Y, w, h) => { g.fillStyle = f; g.fillRect(x + X, y + Y, w, h); }, lx = Math.round(q.zx * 9), ly = Math.round(q.zy * 6), seit = jetzt - (blitz.get(b.x + i) ?? -1e9);
    R('rgba(11,16,22,.3)', -6, 10, 14, 4); R('#1E2A22', -3, -18, 6, 30); R('#7D868C', -2, -18, 3, 29); R('#1E2A22', -10, -30, 20, 14); R('#E8E2D0', -9, -29, 18, 11); R('#C0503A', -9, -21, 18, 3); R('#1E2A22', lx - 5, -28 + ly, 10, 10); R('#9FD6EA', lx - 3, -26 + ly, 6, 6); R('#FFFFFF', lx - 2, -25 + ly, 2, 2); if (jetzt % 1600 < 800) R('#FF5A4A', 6, -28, 2, 2);
    if (seit < 320 && !sanft()) { const a = 1 - seit / 320; for (const [r, d] of [[34, 0.28], [20, 0.5], [9, 0.95]]) { g.fillStyle = `rgba(255,252,235,${(a * d).toFixed(2)})`; g.beginPath(); g.arc(x + lx, y - 23 + ly, r, 0, 7); g.fill(); } }
  });
}
let rufe = [], spaeter = [];
const setTimeout0 = (c, ms, f) => spaeter.push({ ab: jetzt + ms, f });
function takt(c, dt) {
  jetzt += dt; schutz = 0;
  if (c.karte !== karteVor) { karteVor = c.karte; vorher.clear(); M.leereTeilchen(); rufe = []; spaeter = []; minute = -1; kamera = null; const rest = ansage && ansage.bis - jetzt; if (rest > 500) sage0(c, ansage.t, Math.max(2200, rest)); }
  const view = c.view || blickfeld(c), F = eigene(c), k = Math.floor(c.L.min); if (F) letzteFahrt = F; else ansage = null;
  K.setzeGruppe(c.kx()?.gerade?.().map(t => t.akt?.reihe).find(Boolean) || null);
  for (const u of c.v.st.units) u.versteckt = !!F && F.wer.includes(u.id) && !F.fertig;
  if (F) { F.saat ??= Math.floor(c.L.ms / 1000) % 9973; if (F.stand === 'steg') { /* die Uhr der Bahn steht */ } meldungen(c, F); }
  const da = DA = hier(c.karte, view), frisch = minute !== k; minute = k;
  if (frisch) zaehleWartende(c);
  if (frisch && da.length) { const kk = c.kx(); for (const b of ALLE) if (da.includes(b) || Lauf.uhr(b)) Lauf.stelleUhr(b, Lauf.artVon(kk, b)); }
  Z = [];
  for (const b of da) {
    if (!Lauf.uhr(b)) { if (!frisch) Lauf.stelleUhr(b, Lauf.artVon(c.kx(), b)); }
    if (!Lauf.uhr(b)) continue;
    if (F?.b === b) { const d = F.sek - (F.uhr ?? 0); F.uhr = F.sek; Lauf.takte(b, F.stand === 'faehrt' && !F.not ? d : dt / 1000, c.L.ms); } else Lauf.takte(b, dt / 1000, c.L.ms);
    const U = Lauf.uhr(b);
    for (const z of Lauf.einheiten(b)) {
      if (F?.b === b && F.nr === z.nr) continue;
      if (!z.faehrt && GEMALT.has(b.x) && (z.meter < 4 || z.meter > b.mess.laenge - 4)) continue;
      const W = wagenLage(b, z).filter(w => w.karte === c.karte), key = `${b.x}|${z.nr}`, m0 = vorher.get(key); vorher.set(key, z.meter);
      if (!W.length) continue;
      const w = W[Math.floor(W.length / 2)]; w.nr = z.nr; if (m0 != null && z.faehrt) strecke(c, b, m0, z.meter, w, false);
      if (b.art === 'turm' || W.some(q => nahBei(view, q.x, q.y, 5))) Z.push({ b, z, W, saat: ALLE.indexOf(b) * 40 + z.nr, leer: U.art === 'leer' || U.art === 'heim' || U.raeumt > 20 /* über den Steg hinunter */, arme: (b.art === 'schiene' || b.x === 'wildwasser') && z.tempo > 38 });
    }
  }
  if (F && !F.fertig) {
    const { b } = F, W = wagenBei(b, F.sek), m = b.art === 'turm' ? F.sek : F.z.meter, w = W[Math.floor(W.length / 2)]; if (F.m0 != null) strecke(c, b, F.m0, m, w, true); F.m0 = m;
    if (F.karte === c.karte) Z.push({ b, z: { nr: F.nr, tempo: F.tempo, meter: m, faehrt: F.stand === 'faehrt' }, W, saat: 7000 + F.saat, eigen: F, arme: (b.art === 'schiene' || b.x === 'wildwasser') && F.tempo > 38 });
    kamera = blickpunkt(c, F, W); F.zu = deckt(F, c.karte, W); if (kamera) kamera = { ...kamera, vorhang: F.zu ? vorhang : null, ohneSchilder: kamera.ohneSchilder || F.zu > 0, ohneBlasen: kamera.ohneBlasen || F.dunkel > 0.3 }; voraus(c, F);
  } else kamera = null;
  for (let i = spaeter.length - 1; i >= 0; i--) if (spaeter[i].ab <= jetzt) spaeter.splice(i, 1)[0].f();
  rufe = rufe.filter(r => r.bis > jetzt); M.teilchenTakt(dt); dampfe(c, dt);
}
// Bei 90 km/h kommt jede Sekunde ein neues Kartenstück ins Bild: Was die Kamera in den nächsten Sekunden zeigt, wird vorher geholt, sonst fährt man kurz durch grobe Klötze
const bald = (F, s) => { const { b } = F, sek = Math.min(dauer(b), F.sek + s * rate(b, F.sek)), z = fahrt(b.sim, sek), W = wagenBei(b, sek); return W.some(w => w.karte === 'park') ? blickpunkt({ karte: 'park' }, { ...F, sek, z, tempo: z.tempo, szene: szeneBei(b, z), karte: 'park' }, W) : null; };
// Das erste Bild auf der neuen Karte kommt vor dem ersten Takt: Ohne das zeigte es die Stelle, an der die Gruppe abgesetzt ist, nicht die Bahn
const ersterBlick = F => { const p = bald(F, 0); return p && { ...p, ohneSchilder: true, vorhang: F.zu === 3 ? vorhang : null }; };
export function voraus(c, F, lade = url => { if (globalThis.Image) new Image().src = url; }) {
  if (jetzt < (F.holtAb || 0) || F.stand !== 'faehrt') return; F.holtAb = jetzt + 350; const geholt = F.geholt ||= new Set(), b = KARTEN.park.bake, g = 560 * T; let frei = 24; // so viele auf einmal, das Nächste zuerst: Bei einem Schwall sperrt der Server
  for (const s of [1, 2, 3, 4.5]) { const p = bald(F, s); if (!p) continue; const z = p.zoom, L = stufeFuer(b, z * Math.min(2, globalThis.devicePixelRatio || 1) /* mehr nimmt die Ansicht nicht */), w = 7 / z, h = 13 / z, v = { x0: (p.x - w) * T, x1: (p.x + w) * T, y0: (p.y - h) * T, y1: (p.y + h) * T };
    for (const e of ['base', 'top']) for (const [x, y] of stuecke(b, e, L, { w: g, h: g }, v)) { const url = `${b.dir}/${e}-${L}-${x}-${y}.webp?v=${b.v}`; if (!geholt.has(url)) { if (!frei--) return; geholt.add(url); lade(url); } } }
}
const blickfeld = c => { const { cam, zoom = 1 } = c.v, w = 7 / zoom, h = 13 / zoom, x = (cam?.x ?? c.u?.x * T) / T, y = (cam?.y ?? c.u?.y * T) / T; return { x0: x - w, x1: x + w, y0: y - h, y1: y + h }; };
let dampfAb = 0;
function dampfe(c, dt) { // was laufend ausgestoßen wird: Rauch der Loks, Gischt an schnellen Booten
  if ((dampfAb -= dt) > 0) return; dampfAb = 110;
  for (const { b, z, W } of Z) { const w = W[0]; if (!z.faehrt || !w) continue; if ((b.form === 'lok' || b.form === 'lore') && w.rx != null) M.stoss(b.form === 'lok' ? 'dampf' : 'rauch', c.karte, w.x + w.rx * 0.5, w.y + w.ry * 0.5, 1, { weit: 0.1 }); if (b.boot && b.wasser && z.tempo > 9) M.stoss('gischt', c.karte, w.x + w.rx * 1.2, w.y + w.ry * 1.2, 2, { weit: 0.4 }); }
}
const SCHAU = { rundfahrt: { 2: [123.7, 202.4], 3: [125.4, 179.4], 4: [154.3, 124.6], 5: [133.2, 144], 6: [144.8, 208.4], 7: [207, 196.4] }, grotte: { 1: [10, 26], 3: [9.5, 38.6], 4: [27.6, 44], 5: [35, 30], 6: [42, 12], 7: [32.6, 13] } }; // wohin man bei dieser Szene guckt: Die Kamera kommt der Stelle entgegen
function blickpunkt(c, F, W) {
  const { b } = F, sitz = SITZ(b, F, 0)[0], w = W.filter(q => q.karte === c.karte).sort((p, q) => Math.abs(W.indexOf(p) - sitz) - Math.abs(W.indexOf(q) - sitz))[0]; if (!w || F.karte !== c.karte) return kamera; // wer hinten sitzt, ist noch in der Halle, wenn der Bug draußen ist: Dann gilt der nächste Wagen auf dieser Karte
  if (b.art === 'turm') { const p = gondelOrt(F.z), q = klemm((F.z.ort[2] - 6) / 52), a = Math.atan2(F.z.richtung[1], F.z.richtung[0]), s = klemm((q - 0.8) * 5), A = ausblick(F), nah = [p.x + Math.cos(a) * 9 * s, p.y + Math.sin(a) * 9 * s + 2], fern = [RUNDE[0] + Math.cos(a) * RUNDE[2], RUNDE[1] + Math.sin(a) * RUNDE[3]]; return { x: nah[0] + (fern[0] - nah[0]) * A, y: nah[1] + (fern[1] - nah[1]) * A, zoom: (1 - 0.55 * q) * (1 - A) + WEIT * A, ohneSchilder: true /* unten hinge der Name des Turms vor den Gesichtern, oben der eines Hauses vor dem Fenster */, ohneBlasen: q > 0.6 }; }
  if (F.stand === 'steg') { const p = stegPunkt(F, 0); return { x: p.x, y: p.y + 1.5, zoom: 0.95 }; }
  const v = F.tempo / 3.6 / 1.28 * 0.16, drin = c.karte !== 'park', gipfel = b.x === 'wildwasser' && F.szene === 4 && !drin, s = SCHAU[b.x]?.[F.szene], nah = s && F.stand === 'faehrt' ? klemm((11 - Math.hypot(s[0] - w.x, s[1] - w.y)) / 5) * 0.5 : 0, sx = nah ? (s[0] - w.x) * nah : 0, sy = nah ? (s[1] - w.y) * nah : 0, z = gipfel ? WEIT /* kurzer Blick von der Spitze */ : b.art === 'schiene' ? 1 - (1 - b.zoom) * klemm((F.tempo - 8) / 34) : F.sek < 2 || drin ? 1 : b.zoom; return { x: w.x + w.rx * v + sx, y: w.y + w.ry * v + sy + (drin ? 1.8 : 2) / z, zoom: z, ohneSchilder: b.x === 'wildwasser' && !drin /* der Name der Pyramide hinge vor den Gesichtern */, ohneBlasen: gipfel };
}

// ---------- Der Turm ----------
const WEIT = 0.29; // Zoom beim Blick aus der Höhe: Ab hier nimmt die Karte die nächstgröbere Stufe, doppelt so viel Park aus halb so vielen Stücken
const TURM = [182.05, 204.6], JE_M = 0.27; // Fuß der Gondel im Bild, Felder je Meter Höhe: der gebackene Turm steht schräg im Bild
// Oben sieht man aus dem Fenster: Die Kamera zieht bei der vollen Drehung einmal über alle vier Welten (Mitte und Halbachsen in Feldern), Rahmen und Gesichter bleiben im Bild
const RUNDE = [310, 245, 95, 65], WELT = WELTEN.map(k => PARK.orte[k]);
export const ausblick = F => { if (F.b.art !== 'turm' || F.not || F.stand === 'steg') return 0; const [, , [von], [bis]] = F.b.daten.szenen, k = klemm(Math.min(F.sek - von, bis - F.sek) / 20); return k * k * (3 - 2 * k); };
/** Die Welt, die das Fenster füllt: 63 Stichproben zwischen Oberkante und Fensterbrett (WEIT, 412 × 780 Punkte) gegen die Umrisse der vier Welten, die Mehrheit gilt */
export function weltUnten(x, y) { const n = WELT.map(() => 0); for (let i = -3; i <= 3; i++) for (let j = -5; j <= 3; j++) { const k = WELT.findIndex(o => imUmriss(o.umriss, (x + i * 6.3) * 1.28, (y + j * 8) * 1.28)); if (k >= 0) n[k]++; } return WELT[n.indexOf(Math.max(...n))].name; }
function maleAusblick(g, c, F) {
  const A = ausblick(F); if (A <= 0) return; const V = c.view, z = 1 / (c.v.zoom || 1), x = (V.x0 + V.x1) / 2 * T, y = (V.y0 + V.y1) / 2 * T, w = (V.x1 - V.x0) * T, n = F.wer.length;
  const R = (f, X, Y, B, H) => { g.fillStyle = f; g.fillRect(Math.round(x + X), Math.round(y + Y * z), Math.round(B), Math.round(H * z)); };
  g.globalAlpha = A; for (const s of [-1, 1]) { R('#1E2A22', s * 142 * z - 7 * z, -420, 14 * z, 680); R('#8E979D', s * 142 * z - 5 * z, -420, 4 * z, 680); }
  R('#1E2A22', -w / 2, 248, w, 260); R('#C99A3A', -w / 2, 251, w, 5); R('#E8E2D0', -w / 2, 288, w, 5); R('#B03B2B', -w / 2, 293, w, 200);
  F.wer.forEach((id, j) => { const src = `sprites/${id}.png`; g.save(); g.translate(Math.round(x + (j - (n - 1) / 2) * 52 * z), Math.round(y + (232 + Math.sin(jetzt / 500 + j * 2)) * z)); c.v.faceFrame(g, c.v.img(src), 0, 0, 44 * z, c.v.st.units.find(u => u.id === id)?.rarity, { src }); g.restore(); });
  g.globalAlpha = 1; if (A > 0.9) c.v.label(x, y + 277 * z, `Unter euch: ${weltUnten(x / T, y / T)}`, '#FFE9A8', 13);
}
const gondelOrt = z => ({ x: TURM[0], y: TURM[1] - (z.ort[2] - 3) * JE_M });
function maleTurm(g, c, q) {
  const z = q.eigen ? q.eigen.z : q.z, p = gondelOrt(z), x = Math.round(p.x * T), y = Math.round(p.y * T), a = Math.atan2(z.richtung[1], z.richtung[0]), b = 74;
  const R = (f, X, Y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x + X), Math.round(y + Y), Math.round(w), Math.round(h)); };
  R('rgba(11,16,22,.25)', -b / 2 - 2, 20, b + 4, 5); R('#1E2A22', -b / 2 - 2, -19, b + 4, 40); R('#B03B2B', -b / 2, -17, b, 9); R('#D65A44', -b / 2, -17, b, 3); R('#7A4A22', -b / 2, -8, b, 20); R('#E8E2D0', -b / 2, 12, b, 7); R('#C99A3A', -b / 2, 11, b, 2);
  for (let i = 0; i < 9; i++) { const w = a + i * 0.698, s = Math.sin(w); if (s < -0.15) continue; const X = Math.cos(w) * (b / 2 - 5), h = Math.max(3, 11 * Math.abs(s)); R(c.hell.dunkel > 0.3 ? '#FFE08A' : '#A9D8EC', X - h / 2, -6, h, 14); R('#1E2A22', X - h / 2 - 1, -6, 1, 14); }
  if (q.eigen && q.eigen.stand !== 'steg' && ausblick(q.eigen) < 0.4) q.eigen.wer.forEach((id, j) => gesicht(g, c, q.eigen, id, x + (j - (q.eigen.wer.length - 1) / 2) * 24 / Math.max(0.6, c.v.zoom || 1), y + 2));
}

// ---------- Der Steg ----------
const TEAM = [0, 1, 2].map(i => ({ id: `bahnen-team#${i}`, def: { id: 'bahnen-team', look: { hemd: '#E2622B', hose: '#2B3440', hut: 'kappe', kurz: false } }, seed: 41 + i * 77 }));
const GAESTE = Array.from({ length: 6 }, (_, i) => ({ id: `bahnen-steg#${i}`, def: { id: 'bahnen-steg', look: { kurz: false } }, seed: 900 + i * 131 }));
function stegPunkt(F, hinter) { // Punkt auf dem Steg neben der Strecke, zurück Richtung Station; hinter: Felder hinter dem Ersten
  const { b } = F, weg = F.stand === 'steg' ? F.seit * 1.9 : 0, m = klemm(F.z.meter - (b.boot ? 1 : 3) - weg + hinter * 1.28, 0.5, dauer(b) ? b.mess.laenge : 0), q = Math.round(m * 2) / 2, S = F.steg ||= new Map(); let p = S.get(q);
  if (!p) { const s = sekBeiMeter(b, q), f = fahrt(b.sim, s), d = Math.hypot(f.richtung[0], f.richtung[1]) || 1; p = lage(b, { ...f, richtung: [f.richtung[0] / d, f.richtung[1] / d] }); p = { ...p, x: p.x - p.ry * 1.35, y: p.y + p.rx * 1.35 }; S.set(q, p); }
  return p;
}
function maleSteg(g, c, F) {
  const kommt = F.stand === 'steht' ? klemm((F.seit - 3) / (Lauf.RUFT - 4)) : 1; if (F.stand !== 'steg' && (F.stand !== 'steht' || kommt <= 0 || F.b.art === 'seil' || F.b.art === 'turm')) return;
  const { b } = F, api = { img: c.v.img, faceFrame: c.v.faceFrame }, auf = (m, f) => { const p = stegPunkt({ ...F, stand: '', steg: F.steg ||= new Map() }, m); if (p.karte === c.karte) f(p); };
  for (let i = -26; i <= 4; i += 0.5) auf(i, p => { const x = Math.round(p.x * T), y = Math.round(p.y * T); g.fillStyle = '#1E2A22'; g.fillRect(x - 11, y - 9, 22, 20); g.fillStyle = (Math.round(i * 2) % 2) ? '#7D868C' : '#8E979D'; g.fillRect(x - 10, y - 8, 20, 18); g.fillStyle = '#5C646A'; g.fillRect(x - 10, y - 2, 20, 2); g.fillRect(x - 10, y + 5, 20, 2); });
  const geher = (fig, p, geht, dx) => maleFigur(g, fig, { haltung: 'steht', geht, dx, dy: 0, pi: -1, e: { als: {} } }, p.x * T, p.y * T + 8, jetzt, api, 1), helm = p => { g.fillStyle = '#1E2A22'; g.fillRect(p.x * T - 6, p.y * T - 26, 12, 4); g.fillStyle = '#F2C94C'; g.fillRect(p.x * T - 5, p.y * T - 28, 10, 5); };
  if (F.stand === 'steht') { for (const i of [0, 1]) auf(-20 * (1 - kommt) - 1 - i * 1.3, p => { geher(TEAM[i], p, kommt < 1, p.rx); helm(p); }); return; }
  const zug = [['t', TEAM[0]], ...F.wer.map(id => ['r', id]), ...GAESTE.map(q => ['g', q]), ['t', TEAM[1]]];
  zug.forEach(([art, wer], i) => { const p = stegPunkt(F, i * 1.15); if (p.karte !== c.karte) return; const hops = -Math.abs(Math.sin(jetzt / 120 + i)) * 3;
    if (art === 'r') { gesicht(g, c, F, wer, p.x * T, p.y * T - 6 + hops); g.fillStyle = '#1E2A22'; g.fillRect(p.x * T - 13, p.y * T - 25 + hops, 26, 6); g.fillStyle = '#F2C94C'; g.fillRect(p.x * T - 11, p.y * T - 28 + hops, 22, 7); g.fillStyle = '#FFF0B0'; g.fillRect(p.x * T - 3, p.y * T - 28 + hops, 6, 3); } else { geher(wer, p, true, -p.rx); helm(p); } });
}

// ---------- Leute an der Strecke und in der Schlange ----------
let trocken = new Map(), wartend = [], runden = new Map(), trage = 0; // wartend: [{ x, n }] je Bahn dieser Karte, einmal je Parkminute aus der Simulation · runden: seit wann ein Wagen mit Bechern durch die Schlange dieser Bahn geht
/** Ein Wagen fährt einmal durch die Schlange der Bahn x, jeder bekommt einen Becher */
export const versorge = x => { runden.set(x, jetzt); };
/** Der Erste der Gruppe trägt eine Weile ein Tablett */
export const tablett = () => { trage = jetzt + 20_000; };
const wagen = b => { const steht = ['steht', 'raeumt'].includes(Lauf.uhr(b)?.art) && trocken.get(b.x) !== true; if (steht && !runden.has(b.x)) runden.set(b.x, jetzt); return runden.has(b.x) ? K.wagenStelle(b.x, b.halle, jetzt - runden.get(b.x), steht) : null; }; // solange die Bahn steht, pendelt er
function zaehleWartende(c) { const kk = c.kx(); trocken = new Map(ALLE.map(b => [b.x, !Lauf.wasser(kk, b)])); /* die Zentrale hat Nein zum Wasser gesagt, oder noch nichts */ wartend = ALLE.filter(b => K.aufKarte(c.ORTE, b.x, c.karte)).map(b => ({ b, n: schlange(kk, b.id)?.wartende ?? 0 })); for (const { b, n } of wartend) K.anzahl.set(b.x, n); }
function maleVolk(g, c) {
  const api = { img: c.v.img, faceFrame: c.v.faceFrame }, F = eigene(c), boote = Z.filter(q => q.b.boot && q.W[0]).map(q => ({ x: q.W[0].x, y: q.W[0].y, eigen: !!q.eigen }));
  K.maleBuehne(g, c.karte, c.view, jetzt, boote, F); K.maleLeute(g, c.karte, c.view, jetzt, boote, api, (x, y, text) => c.v.label(x, y, text, '#F4E8C8', 12));
  if (c.L.min >= 540 && c.L.min < 1200) for (const b of ALLE) if (b.halle === c.karte && K.LATTEN[b.x]) K.maleLatte(g, b.x, parseInt(b.groesse, 10), c.view, jetzt, api, F ? () => {} /* wer hier gerade fährt, hört keinem beim Messen zu */ : (x, y, text) => c.v.label(x, y, text, '#F4E8C8', 12));
  if (!wartend.length && trage <= jetzt) return; const belegt = F && F.karte === c.karte ? [] : c.v.st.units.map(u => [u.x, u.y]), G = c.kx()?.gerade?.().map(t => t.akt).find(a => a?.reihe);
  for (const { b, n } of wartend) { // vor der Gruppe stehen so viele, wie ihr Blatt sagt, auch wenn die Simulation gerade einen ganzen Zug voll eingelassen hat
    const wir = b.halle === c.karte && G?.reihe.x === b.x, echte = b.halle !== c.karte ? [] : wir ? [0, 1, 2, 3, 4, 5].map(i => K.platz(b.x, b.halle, i, G.vorne)) : c.W?.schlangen.get(b.id)?.slots.slice(0, 6) || [], W = b.halle === c.karte ? wagen(b) : null;
    const gaeste = reihe(b.id); if (gaeste) K.maleBecher(g, gaeste, W?.becher, jetzt); else // in den Hallen stehen die Gäste des Pakets besucher an: Sie kommen durch die Tür, rücken auf, steigen ein und reden. Hier bekommen sie nur ihre Becher
    K.maleWartende(g, c.ORTE, b.x, c.karte, c.view, wir ? Math.max(n, Math.ceil(K.stelleDerGruppe(b.x, b.halle))) : n, c.L.min, [...belegt, ...echte], jetzt, api, W?.becher);
    if (W) K.maleVersorgung(g, b.x, b.halle, W, jetzt, api); else runden.delete(b.x);
  }
  if (trage > jetzt && belegt.length) K.maleTablett(g, belegt[0][0] * T, belegt[0][1] * T + 12, jetzt);
}
/** Wasserkanone am Ufer der Sturmbucht: Der Strahl geht auf das nächste Boot, höchstens 11 Felder weit → getroffen? */
export function spritze([x, y]) {
  let ziel = null, d = 11; for (const q of Z) if (q.b.x === 'rafting' && !q.eigen && q.z.faehrt && Math.hypot(q.W[0].x - x, q.W[0].y - y) < d) { ziel = q; d = Math.hypot(q.W[0].x - x, q.W[0].y - y); }
  const wo = ziel ? ziel.W[0] : { x: x - 4, y: y + 2 }; M.stoss('rauch', 'park', x, y, 10, { weit: 0.4 });
  for (let i = 1; i <= 6; i++) M.stoss('gischt', 'park', x + (wo.x - x) * i / 6, y + (wo.y - y) * i / 6 - Math.sin(i / 6 * Math.PI) * 1.6, 7, { weit: 0.3, mit: [(wo.x - x) * 14, (wo.y - y) * 14] });
  if (ziel) { M.stoss('gischt', 'park', wo.x, wo.y, 24, { weit: 0.8, v: 1.4 }); rufe.push({ b: ziel.b, nr: ziel.z.nr, t: ['IIIIH!', 'He! Wer war das?', 'Kalt! KALT!'][Math.floor(rnd(jetzt, 7) * 3)], bis: jetzt + 2200, laut: 1 }); }
  return !!ziel;
}
export const strahl = (von, nach) => { for (let i = 1; i <= 6; i++) M.stoss('gischt', 'park', von[0] + (nach[0] - von[0]) * i / 6, von[1] + (nach[1] - von[1]) * i / 6, 6, { weit: 0.3, mit: [(nach[0] - von[0]) * 14, (nach[1] - von[1]) * 14] }); };

// ---------- Zeichnen ----------
function welle(g, w, b, z, i) { // Kielwasser: helle Punkte, die hinter dem Boot auseinanderlaufen
  const L = M.FORMEN[b.form], v = Math.min(1, z.tempo / 6 + 0.25); if (!z.faehrt) return;
  for (let j = 0; j < 12; j++) { const q = ((jetzt / 900 + j / 12) % 1), s = j % 2 ? 1 : -1, h = L.l * 0.42 + q * 46 * v, x = w.x * T - w.rx * h - w.ry * s * (L.b * 0.34 + q * 15), y = w.y * T - w.ry * h + w.rx * s * (L.b * 0.34 + q * 15); g.globalAlpha = 0.5 * (1 - q); g.fillStyle = '#DDF3F6'; g.fillRect(Math.round(x + rnd(i, j) * 3), Math.round(y), 5, 2); }
  for (const s of [-1, 1]) { g.globalAlpha = 0.6; g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(w.x * T + w.rx * L.l * 0.42 - w.ry * s * L.b * 0.3 + Math.sin(jetzt / 130) * 2), Math.round(w.y * T + w.ry * L.l * 0.42 + w.rx * s * L.b * 0.3), 5, 3); }
  g.globalAlpha = 1;
}
const bildVon = (q, i, c) => ({ i, ...(q.eigen && { mal: mal(q.b, groesse(c)) }), saat: q.saat, leer: q.leer, arme: q.arme, drehung: q.b.form === 'rundboot' ? (q.eigen ? drehung(q.eigen) : (q.z.drehung || 0) * Math.PI / 180) : 0, ...(q.eigen && q.b.wagen[0] === 1 && { frei: q.b.form === 'gondel' ? [0, 1, 2, 3] : [] }), ...(q.eigen?.stand === 'steg' && { leer: true }), ...(q.eigen?.kanister && { leer: true, kanister: true }) });
// Zwei Brücken über den Kanal der Hafenrundfahrt sind Teil des Kartenbilds: Darunter verschwindet das Boot samt Leuten
const BRUECKEN = [[[124, 197.6], [131.8, 197.9], [131.8, 201.2], [124, 201]], [[149.9, 206.9], [157, 205.6], [157.4, 212.2], [150.1, 213.2]]];
function unterBruecken(g, c, f) { const V = c.view; g.save(); g.beginPath(); g.rect((V.x0 - 9) * T, (V.y0 - 9) * T, (V.x1 - V.x0 + 18) * T, (V.y1 - V.y0 + 18) * T); for (const p of BRUECKEN) { p.forEach(([x, y], i) => (i ? g.lineTo(x * T, y * T) : g.moveTo(x * T, y * T))); g.closePath(); } g.clip('evenodd'); f(); g.restore(); }
function maleFahrzeuge(g, c, e) { if (!e && c.karte === 'park' && Z.some(q => q.b.x === 'rundfahrt')) unterBruecken(g, c, () => fahrzeuge(g, c, e, q => q.b.x === 'rundfahrt')); fahrzeuge(g, c, e, q => e || c.karte !== 'park' || q.b.x !== 'rundfahrt'); }
function fahrzeuge(g, c, e, welche) { for (const q of Z) { if (!welche(q)) continue; if (q.b.art === 'turm') { if (e === (q.eigen?.zu > 1 ? 2 : 1)) maleTurm(g, c, q); continue; } for (let i = q.W.length - 1; i >= 0; i--) { const w = q.W[i]; if (w.karte !== c.karte || ebene(q.b, w, q.eigen) !== e) continue; M.maleWagen(g, q.b.form, w, bildVon(q, i, c)); } if (q.eigen) maleMitfahrer(g, c, q.eigen, q.W, e); } }
function obenauf(g, c, E) { // was über den Kronen liegt; hängt ein Vorhang, malt ihn die Weltebene zuletzt
  const F = E?.eigen;
  if (F?.zu > 1) { if (F.b.x === 'flug' && K.maleProjektion(g, F, c.view, jetzt)) K.maleSchiene(g, E.b, F, E.W); K.maleSchacht(g, F, E.W[0], c.view, jetzt); maleFahrzeuge(g, c, 2); }
  if (E) { K.maleDunkel(g, F, E.W, c.view, jetzt); if (E.b.x === 'eis' && F.stand !== 'steg') K.maleAdern(g, E.b, F, jetzt); } M.maleTeilchen(g, c.karte, c.view);
  if (E && ebene(E.b, E.W[0], F)) maleSteg(g, c, F);
  if (!F || F.karte !== c.karte) return;
  if (F.tempo > 34 && !sanft()) { const w = E.W[0], a = klemm((F.tempo - 34) / 60) * 0.5, V = c.view, n = 16; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; for (let i = 0; i < n; i++) { const s = Math.floor(jetzt / 90) + i * 7, x = (V.x0 + rnd(s, i, 1) * (V.x1 - V.x0)) * T, y = (V.y0 + rnd(s, i, 2) * (V.y1 - V.y0)) * T, l = 40 + F.tempo * rnd(s, 3); g.globalAlpha = a * (0.4 + rnd(s, 4)); g.beginPath(); g.moveTo(x, y); g.lineTo(x - w.rx * l, y - w.ry * l); g.stroke(); } g.globalAlpha = 1; }
  if (dunkelBis > jetzt) { const q = Math.min(1, (jetzt - dunkelVon) / 120, (dunkelBis - jetzt) / 300); g.fillStyle = `rgba(6,10,16,${0.78 * q})`; g.fillRect(c.view.x0 * T, c.view.y0 * T, (c.view.x1 - c.view.x0) * T, (c.view.y1 - c.view.y0) * T); }
  maleAusblick(g, c, F);
  if (spruch && spruch.bis > jetzt && F.wer.includes(spruch.id)) { const j = F.wer.indexOf(spruch.id), p = F.stand === 'steg' ? stegPunkt(F, (1 + j) * 1.15) : ausblick(F) >= 0.4 ? { x: (c.view.x0 + c.view.x1) / 2, y: (c.view.y0 + c.view.y1) / 2 + 196 / (c.v.zoom || 1) / T } : E.b.art === 'turm' ? gondelOrt(F.z) : E.W[SITZ(E.b, F, j)[0]] || E.W[0]; const y = p.y * T - (34 + 10 * (1 - (c.v.zoom || 1))); c.v.label(p.x * T, F.stand !== 'steg' && E.b.art !== 'turm' && F.oben < Infinity && p.y * T - F.oben < 200 ? Math.min(y, F.oben - groesse(c) / 2 - 10) : y, spruch.t, '#FFFFFF', 13); }
}
export default {
  id: 'bahnen', takt, geht() { karteVor = null; kamera = null; },
  boden(g, c) {
    for (const q of Z) if (q.b.art !== 'turm') q.W.forEach((w, i) => { if (w.karte !== c.karte) return; if (q.b.boot && q.b.wasser) (q.b.x === 'rundfahrt' ? f => unterBruecken(g, c, f) : f => f())(() => welle(g, w, q.b, q.z, i)); else M.maleSchatten(g, q.b.form, { ...w, h: hoch(q.b, w) }, bildVon(q, i, c)); });
    if (c.karte === 'park-giesshalle' && jetzt - presse < 900) { const q = (jetzt - presse) / 900, h = q < 0.28 ? q / 0.28 : q < 0.5 ? 1 : 1 - (q - 0.5) * 2, x = PRESSE[0] * T, y = PRESSE[1] * T; g.fillStyle = `rgba(11,16,22,${0.5 * h})`; g.fillRect(x - 40, y + 6, 80, 42); g.fillStyle = '#1E2A22'; g.fillRect(x - 34, y - 46 + 44 * h, 68, 44); g.fillStyle = '#5A6068'; g.fillRect(x - 32, y - 44 + 44 * h, 64, 40); g.fillStyle = '#8B939B'; g.fillRect(x - 32, y - 44 + 44 * h, 64, 6); g.fillStyle = '#F2C94C'; for (let i = 0; i < 4; i++) g.fillRect(x - 30 + i * 17, y - 12 + 44 * h, 9, 5); }
  },
  figuren(g, c) { maleVolk(g, c); maleFahrzeuge(g, c, 0); for (const q of Z) if (q.eigen && !ebene(q.b, q.W[0], q.eigen)) maleSteg(g, c, q.eigen); },
  kronen(g, c) {
    const E = Z.find(q => q.eigen); if (!(E?.eigen.zu > 1)) maleKameras(g, c); maleFahrzeuge(g, c, 1); if (!E?.eigen.zu) obenauf(g, c, E);
    for (const r of rufe) { const q = Z.find(x => x.b === r.b && x.z.nr === r.nr); if (q) c.v.label(q.W[0].x * T, q.W[0].y * T - 34, r.t, '#F4E8C8', r.laut ? 15 : 12); }
  },
  licht: c => (c.hell?.dunkel > 0.05 ? Z.flatMap(q => (q.b.art === 'turm' ? [[gondelOrt(q.eigen?.z || q.z).x, gondelOrt(q.eigen?.z || q.z).y, 4, [1, 0.9, 0.6], 0.8]] : q.eigen?.dunkel ? [] : q.W.slice(0, 1).filter(w => w.karte === c.karte).flatMap(w => [[w.x + w.rx * 2.5, w.y + w.ry * 2.5, 3.4, [1, 0.92, 0.66], 0.9], ...(q.eigen ? [[w.x, w.y, 3.6, [1, 0.95, 0.85], 0.75]] : [])]))) : []),
  blick: karte => (!letzteFahrt || letzteFahrt.fertig ? null : karteVor === karte ? kamera : karte === 'park' && letzteFahrt.karte === karte ? ersterBlick(letzteFahrt) : null), // auch wenn Viktor die Gruppe anführt und am Ufer geblieben ist, und bis die nächste Karte steht
};
export const zustand = () => ({ Z, blitz, spruch, kamera, rufe, ansage, wagen: b => wagen(b) }); // Tests
