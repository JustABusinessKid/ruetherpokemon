// Ibiza-Welt: die Zeichen über den Stellen. Was ist das (Form und Farbe), geht es gerade (grau), kenne ich es schon (blass) und welche davon sieht
// man überhaupt: die nächsten groß, weiter weg nur Punkte, Verborgenes erst aus der Nähe als Glitzern, das nichts verrät. Dazu die Auswahl beim
// Tippen im Gedränge. Ohne DOM (gezeichnet wird in ein übergebenes Canvas-Kontextobjekt).
import { REG, gilt, zugang, hashStr, missionOffen } from './kern.js';

const INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C';
// Arten: Farbe der Platte, Farbe des Bilds, Bild im 9er-Raster, Wort fürs Blatt
export const ARTEN = {
  mission: { wort: 'Mission', platte: '#B03B2B', bild: GOLD, px: [[3, 0, 3, 5], [3, 6, 3, 3]] },
  reden: { wort: 'Reden', platte: PAPER, bild: INK, blase: true, px: [[1, 3, 1, 2], [4, 3, 1, 2], [7, 3, 1, 2]] },
  trinken: { wort: 'Bestellen', platte: GOLD, bild: INK, px: [[1, 0, 7, 1], [1, 1, 1, 2], [7, 1, 1, 2], [2, 2, 5, 2], [4, 4, 1, 3], [2, 7, 5, 1]] },
  essen: { wort: 'Essen', platte: GOLD, bild: INK, px: [[0, 0, 1, 4], [2, 0, 1, 4], [0, 3, 3, 1], [1, 3, 1, 6], [6, 0, 2, 5], [6, 0, 1, 9]] },
  kaufen: { wort: 'Kaufen', platte: GOLD, bild: INK, px: [[1, 3, 7, 6], [2, 1, 1, 2], [6, 1, 1, 2], [3, 0, 3, 1]] },
  nehmen: { wort: 'Nehmen', platte: '#2F6B4F', bild: PAPER, px: [[1, 2, 1, 4], [3, 0, 1, 5], [5, 0, 1, 5], [7, 1, 1, 5], [1, 5, 7, 2], [2, 7, 5, 2]] },
  setzen: { wort: 'Hinsetzen', platte: '#3F6FB5', bild: PAPER, px: [[1, 0, 2, 9], [3, 4, 5, 2], [6, 6, 2, 3]] },
  legen: { wort: 'Hinlegen', platte: '#3F6FB5', bild: PAPER, px: [[0, 2, 1, 6], [1, 3, 2, 2], [1, 5, 8, 2], [8, 7, 1, 1]] },
  tuer: { wort: 'Tür', platte: '#8A5D36', bild: PAPER, px: [[2, 0, 5, 9], [INK, 5, 4, 1, 1]] },
  machen: { wort: 'Ausprobieren', platte: '#3FC1B0', bild: INK, px: [[4, 0, 1, 9], [0, 4, 9, 1], [2, 2, 5, 5]] },
  ansehen: { wort: 'Ansehen', platte: '#E8D7A8', bild: INK, px: [[2, 2, 5, 1], [0, 3, 2, 2], [7, 3, 2, 2], [2, 5, 5, 1], [3, 3, 3, 2]] },
  fahren: { wort: 'Fahren', platte: '#B03B2B', bild: PAPER, px: [[0, 3, 5, 4], [6, 1, 3, 6], [1, 7, 2, 2], [6, 7, 2, 2], [INK, 7, 2, 1, 2]] },
  erledigt: { wort: 'Mission, geschafft', platte: '#2F6B4F', bild: GOLD, px: [[4, 0, 1, 9], [0, 4, 9, 1], [2, 2, 5, 5]] },
  spaeter: { wort: 'Mission, noch nicht', platte: '#B03B2B', bild: PAPER, px: [[2, 0, 5, 2], [5, 2, 2, 2], [3, 4, 3, 1], [3, 6, 3, 2]] },
  geheim: { wort: 'Genauer hinsehen', platte: null, bild: '#FFFFFF', px: [] },
};
const KAUF = /laden|shop|mode|souvenir|kiosk|snack|regal|huete|puppe|sonne|karten|spiel|boutique|kuehl/;
const merk = new WeakMap(); // Punkt → Art: hängt nur an den Paketdaten
export function artVon(p) {
  let a = merk.get(p);
  if (!a) merk.set(p, a = rechne(p));
  return a;
}
function rechne(p) {
  if (p.art && ARTEN[p.art]) return p.art; // ein Paket darf es selbst sagen
  const t = p.tun || {}, A = t.aktivitaet && REG.aktivitaeten.get(t.aktivitaet), K = t.karte && REG.karten.get(t.karte);
  if (t.mission) return 'mission';
  if (p.id.startsWith('entdecken-o-')) return 'ansehen'; // Kleinigkeiten am Rand: immer dasselbe Auge
  // Motive, Funde und alles, was sich in eine Sammlung stiehlt, verrät sich nicht
  if ((p.zeichen === 'kamera' && t.wirkung) || p.zeichen === 'lupe' || (p.zeichen === 'frage' && t.wirkung && p.klein !== true) || p.geheim) return 'geheim';
  if (K) return K.art === 'shop' || K.art === 'laden' || KAUF.test(p.id) || KAUF.test(K.id) ? 'kaufen' : p.zeichen === 'teller' || /buffet|warm|kalt|salat|pizza|tisch/.test(K.id) ? 'essen' : 'trinken';
  if (t.platz) return 'legen';
  if (A) return A.form === 'dauer' && (A.haltung === 'liegt' || ['liege', 'bett', 'tagesbett', 'handtuch'].includes(A.platz)) ? 'legen' : A.form === 'dauer' && (A.haltung === 'sitzt' || A.platz === 'sitz') ? 'setzen' : p.zeichen === 'tuer' ? 'tuer' : 'machen';
  if (/pult$|rezeption|empfang|anmeldung|ausgabe/.test(p.id)) return 'reden';
  if (p.zeichen === 'tuer') return 'tuer';
  if (/dusche|waschbecken|spender/.test(p.id)) return 'machen';
  if (p.zeichen === 'bett') return 'legen';
  if (/-(ls|sp|xt)-t(ische|errasse)|-tisch$|^gastro-(la-dona|il-palazzo|portofino|sa-figuera|nassau|nassau-tanit|beachouse)-t|^strand-reihe-/.test(p.basis || p.id)) return 'setzen';
  if (/^Einstecken/.test(p.name || '') || t.wirkung?.gib || (p.zeichen === 'hand' && t.wirkung) || (p.zeichen === 'teller' && t.wirkung)) return 'nehmen';
  if (['stern', 'ball', 'musik', 'machen'].includes(p.zeichen)) return 'machen';
  return 'ansehen';
}
// Geht es gerade? Karte offen, Aktivität möglich. Alles andere sagt es beim Antippen selbst
export function geht(p, k) {
  const t = p.tun || {}, K = t.karte && REG.karten.get(t.karte), A = t.aktivitaet && REG.aktivitaeten.get(t.aktivitaet);
  if (K?.ort) return zugang(K.ort, k).ok;
  if (A) return gilt(A.wenn, k) && (!A.ort || A.form === 'weg' || zugang(A.ort, k).ok);
  return true;
}
// Was man schon benutzt hat, steht als Kurzform im Spielstand (jede gleichartige Stelle zählt als eine)
const kurz = p => hashStr(p.basis || p.id).toString(36);
export const bekannt = (s, p) => s.gesehen.includes(kurz(p));
export function merke(s, p) { if (!p?.id || p.id.startsWith('ablage:')) return; const c = kurz(p); if (!s.gesehen.includes(c)) { s.gesehen.push(c); if (s.gesehen.length > 2500) s.gesehen.shift(); } }

const VORRANG = new Set(['trinken', 'essen', 'reden', 'fahren', 'machen']); // wofür man hergekommen ist, geht vor Kleinkram
export const WEITER = new Set([...VORRANG, 'kaufen', 'nehmen', 'setzen', 'legen']);
export const NAH = 3.4, FERN = 7.5, GLITZER = 4, VOLL = 5, PUNKTE = 7;
export const heimlich = p => /^Einstecken/.test(p.name || ''); // Schmuggelgut drängt sich nicht vor den Hunger
export const jetztLos = p => !!p.wenn?.ereignis && !p.klein && !p.passiv && !!(p.rede || p.tun);
// Welche Zeichen sieht man? liste = [{ p, x, y, st }] (alle Stellen in der Nähe) → [{ p, x, y, art, stufe: 'voll' | 'punkt' | 'glitzer', neu, geht }], nahe zuerst
export function auswahl(liste, u, k) {
  if (!u) return [];
  const out = [], l = liste.filter(q => !q.p.passiv && !q.p.ablage && !q.p.fzg && !(q.p.schirm && !q.p.tun && !q.p.rede) && !(q.st && q.st.wer)).map(q => ({ p: q.p, x: q.x, y: q.y, art: artVon(q.p), d: Math.hypot(q.x - u.x, q.y - u.y) })).map(q => ({ ...q, w: q.d - (VORRANG.has(q.art) ? 1.8 : 0) + (heimlich(q.p) ? 1.2 : 0) })).sort((a, b) => a.w - b.w);
  const frei = (q, r) => out.every(o => Math.hypot(o.x - q.x, o.y - q.y) >= r);
  const da = new Set();
  let voll = l.filter(q => q.art === 'mission' && q.d <= FERN).length, punkte = 0, los = 0; // eine Mission in der Nähe ist eins der fünf großen
  for (const q of l) {
    // Was gerade stattfindet (der Punkt gilt nur während eines Ereignisses), sieht man schon von Weitem
    if (jetztLos(q.p) && q.art !== 'geheim' && q.d < 24 && los < 2) { los++; out.push({ ...q, stufe: 'voll', neu: true, geht: geht(q.p, k) }); continue; }
    if (q.art === 'mission') { const done = q.p.start && k.s.missionen[q.p.start]?.done; out.push({ ...q, bild: done ? 'erledigt' : !q.p.start || missionOffen(q.p.start, k).ok ? 'mission' : 'spaeter', stufe: 'voll', neu: !done, geht: true }); continue; } // geschafft: Stern, jetzt nicht: Fragezeichen
    if (q.d > FERN) { if (!q.p.klein && !q.p.ohneZeichen && ['trinken', 'essen'].includes(q.art) && q.d < 14 && frei(q, 2)) out.push({ ...q, stufe: 'punkt', neu: false, geht: true }); continue; }
    if (q.art === 'geheim') { if (q.d <= GLITZER && frei(q, 0.7)) out.push({ ...q, stufe: 'glitzer', neu: true, geht: true }); continue; }
    if (q.p.ohneZeichen) continue; // das Ding selbst ist zu sehen
    const gleich = q.p.basis || (q.p.tun?.platz ? `platz:${q.p.tun.platz[0]}` : null), schon = gleich && da.has(gleich); // fünf Tellerstapel: einer groß, die anderen als Punkt
    if (gleich) da.add(gleich);
    if (q.w <= NAH && voll < VOLL && !schon && frei(q, 0.95)) { voll++; out.push({ ...q, stufe: 'voll', neu: !bekannt(k.s, q.p), geht: geht(q.p, k) }); }
    else if (punkte < PUNKTE && frei(q, 1.1)) { punkte++; out.push({ ...q, stufe: 'punkt', neu: !bekannt(k.s, q.p), geht: true }); }
  }
  return out;
}
// Wo steht das Zeichen? Über seiner Stelle, aber nie auf einem echten Gesicht der Gruppe und nie auf einem anderen Zeichen: Dann rückt es daneben.
// Setzt sx, sy (Mitte des Zeichens in Feldern); ein Tipp darauf meint die Stelle (welt.js tipp)
const RUECK = [[0, 0], [1.05, 0], [-1.05, 0], [0, -1], [1.05, -1], [-1.05, -1], [2.1, 0], [-2.1, 0], [2.1, -1], [-2.1, -1]];
export function platziere(l, gesichter) {
  const da = [];
  for (const q of l) {
    q.sx = q.x; q.sy = q.y - (q.stufe === 'voll' ? 0.66 : 0.12);
    if (q.stufe !== 'voll') continue;
    const frei = ([a, b]) => gesichter.every(f => Math.abs(q.x + a - f.x) > 0.98 || Math.abs(q.y - 0.66 + b - f.y) > 0.98) && da.every(o => Math.abs(q.x + a - o.sx) > 0.95 || Math.abs(q.y - 0.66 + b - o.sy) > 0.95);
    const [a, b] = RUECK.find(frei) || [0, 0];
    q.sx += a; q.sy += b; da.push(q);
  }
  return l;
}
export function male(g, q, x, y, t) {
  const A = ARTEN[q.bild || q.art] || ARTEN.ansehen, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  if (q.stufe === 'glitzer') { // ein kurzer Lichtreflex, für alles Verborgene derselbe
    const a = (t / 900 + x * 0.013) % 2; if (a > 0.7) return;
    const n = Math.round(Math.sin(a / 0.7 * Math.PI) * 6); R('#FFFFFF', x - 1, y - 8 - n, 2, 2 * n + 2); R('#FFFFFF', x - n, y - 8, 2 * n + 2, 2); return;
  }
  if (q.stufe === 'punkt') { R(INK, x - 5, y - 9, 10, 10); R(A.platte, x - 3, y - 7, 6, 6); return; }
  if (q.sx != null && Math.abs(q.sx - q.x) > 0.2) { const X = x + (q.sx - q.x) * 32, Y = y + (q.sy + 0.66 - q.y) * 32, n = 5; for (let i = 0; i < n; i++) R(INK, x + (X - x) * i / n - 1, y - 6 + (Y - 14 - y) * i / n, 3, 3); x = X; y = Y; } else if (q.sx != null) y += (q.sy + 0.66 - q.y) * 32;
  const u = 2, w = 9 * u, m = q.art === 'mission', by = Math.round(y - 30 + (m ? Math.sin(t / 240) * 3 : q.neu ? Math.sin(t / 420 + x) * 1.5 : 0)), bx = Math.round(x - w / 2);
  g.globalAlpha = q.neu || m ? 1 : 0.72; // schon benutzt: tritt zurück
  R(INK, bx - 5, by - 5, w + 10, w + 10); R(q.geht ? A.platte : '#9AA0A6', bx - 3, by - 3, w + 6, w + 6);
  if (A.blase) { R(INK, x - 5, by + w + 5, 10, 3); R(q.geht ? A.platte : '#9AA0A6', x - 3, by + w + 3, 5, 3); R(INK, x - 2, by + w + 8, 4, 2); } else R(INK, x - 2, by + w + 5, 4, 4);
  for (const z of A.px) { const [c, a, b, ww, h] = typeof z[0] === 'string' ? z : [A.bild, ...z]; R(c, bx + a * u, by + b * u, ww * u, h * u); }
  if (!q.geht) for (let i = 0; i < 9; i++) R(INK, bx + i * u, by + (8 - i) * u, u + 1, u + 1); // durchgestrichen: gerade nicht
  if (q.neu && q.geht && !m) { R(INK, bx + w, by - 7, 9, 9); R(GOLD, bx + w + 2, by - 5, 5, 5); } // noch nie benutzt
  g.globalAlpha = 1;
}

// ---------- Tippen im Gedränge ----------
export const benannt = def => !!(def.gesicht || def.zeigName);
// kand = [{ fig | p, x, y, d, redet }] nahe am Finger → der Treffer allein oder mehrere zur Auswahl (Benannte zuerst, gleiche Leute nur einmal, Statisten nur, wenn sonst niemand da ist)
export function treffer(kand, max = 5) {
  const w = q => q.d + (q.fig ? (benannt(q.fig.def) ? -0.3 : q.redet ? 0 : 0.6) : q.p.klein ? 0.1 : 0);
  const l = [...kand].sort((a, b) => w(a) - w(b));
  if (l.length < 2) return l;
  const redet = l.filter(q => !q.fig || q.redet);
  const statist = l.find(q => q.fig && !q.redet && q.d < 0.3); // genau auf jemanden aus der Menge getippt, und sonst ist keiner so nah
  if (!redet.length || (statist && redet.every(q => q.d - statist.d > 0.5))) return [redet.length ? statist : l[0]];
  const erste = redet[0], naechste = redet.filter(q => q !== erste && !(q.fig && erste.fig && q.fig.def === erste.fig.def));
  if (!naechste.length || erste.d < 0.28 && naechste.every(q => q.d - erste.d > 0.22)) return [erste]; // genau getroffen
  const eng = naechste.filter(q => w(q) - w(erste) < 0.62);
  if (!eng.length) return [erste];
  const out = [erste], da = new Set([erste.fig?.def.id || erste.p.basis || erste.p.id]);
  for (const q of eng) { const id = q.fig?.def.id || q.p.basis || q.p.id; if (out.length < max && !da.has(id)) { da.add(id); out.push(q); } }
  return out;
}
