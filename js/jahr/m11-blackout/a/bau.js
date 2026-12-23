// Blackout, Agent A: Baukasten für die Karten und die Bausteine, die sich alle Missionen des Monats teilen.
// Karten werden wie bei den Krämer-Missionen aus Räumen gebaut (plan) statt als Zeilen getippt;
// test/jahr/m11-blackout-a-karten.test.mjs prüft Rand, Türen, Wege und Standorte jeder Variante.
// Umbau 2026-12-23: Jede Mission führt (js/quest/schritte.js). Oben steht, was jetzt dran ist und wo, die Spur leuchtet im Dunkeln, die Räume tragen
// Namen. Erwischtwerden kostet Sekunden und wirft nicht mehr zurück. Regeln kommen, wenn man sie zum ersten Mal braucht (tipps, js/quest/tipps.js).
import { fuehrung } from '../../../quest/schritte.js';

// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
export function plan(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const P = {
    room(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; return P; },
    block(x0, y0, x1, y1) { return P.room(x0, y0, x1, y1, '#'); },
    put(ch, ...pts) { for (const [x, y] of pts) g[y][x] = ch; return P; },
    h(ch, y, x0, x1, step = 1) { for (let x = x0; x <= x1; x += step) g[y][x] = ch; return P; },
    v(ch, x, y0, y1, step = 1) { for (let y = y0; y <= y1; y += step) g[y][x] = ch; return P; },
    rows: () => g.map(r => r.join('')),
  };
  return P;
}

export const art = n => `jahr/m11-blackout/a/q-${n}`;

// Alle Missionen des Monats sind dunkel (Engine-Baustein light): Sichtbar ist nur der Kreis um jeden Rüther, Wachen sehen halb so
// weit, ihre Taschenlampenkegel leuchten gelb (Schauplätze mit cone). Der Akku des Handy-Lichts läuft nur beim Gehen. Wer Batterien
// im Inventar des Monats hat (Belohnung der Nebenmissionen, Fänge und Stops bei B), spielt mit der Taschenlampe: größerer Kreis,
// längere Laufzeit. Verbraucht wird im Spielstand dabei nichts (scale liest nur).
export const HANDY = { ms: 150_000, r: 4.2, low: 1.6, move: true, label: 'Handy-Akku' };
export const TASCHENLAMPE = { ms: 260_000, r: 5.8, low: 1.6, move: true, label: 'Taschenlampe' };
export const lampe = c => (c.inv('batterie') > 0 ? { over: { light: TASCHENLAMPE } } : null);

// Gemeinsame Felder: keine Zeitgrenze, niemand kämpft, Ende mit dem Ziel, kein Rauswurf
export const DUNKEL = { timeMs: null, nofight: true, mirror: false, finish: 'goal', light: HANDY };

// Regler auf Sollwert (Engine-Baustein hold): stehen bleiben, bis die Nadel im grünen Feld ist (ms), dann innerhalb von over ms
// weggehen oder stoppen. Zu lange gedreht = Überlast: Knall, Wachen im Umkreis kommen, der Regler zählt nicht.
export const regler = (name, ms, over, say) => ({ art: art('regler'), name, ms, quiet: true, goal: true, hold: { over, noise: 9, text: 'ÜBERLAST!' }, done: 'Auf Sollwert!', say });

// Kamera mit Scheinwerfer (Engine-Baustein zone): a ms aus, b ms an. Wer im Lichtfleck steht, solange er an ist, lockt die Wachen an.
export const kamera = (zone = {}, extra = {}) => ({ art: art('ueberwachung'), name: 'Kamera', n: 0,
  zone: { r: 3, a: 5000, b: 4000, noise: 11, text: 'KAMERA! BILD AN DIE WACHE!', color: '#E0634C', ...zone }, ...extra });
// Bewegungsmelder: blinkt im Takt, meldet nur, wer sich bewegt. Stehen bleiben, solange er an ist.
export const melder = (zone = {}) => ({ art: art('melder'), name: 'Bewegungsmelder', n: 0,
  zone: { r: 2.5, a: 4000, b: 5000, noise: 9, moving: true, text: 'PIEP! BEWEGUNG!', color: '#F2C94C', ...zone } });
// Batterien laden das Licht nach
export const batterien = say => ({ art: art('batterie'), name: 'Batterien', ms: 1200, quiet: true, light: 90_000, done: 'Das Licht hält wieder.', say });
// Ablenkung: der Knall kommt 3 s später und lockt alle in Hörweite an, nach der Sperrzeit wieder benutzbar
export const laerm = (bild, name, text, say, r = 12) => ({ art: bild, name, ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r, text }, done: 'Gleich geht es los.', say });
// Fundstück mit Spruch (zählt nicht zum Ziel)
export const fund = (bild, name, say) => ({ art: bild, name, ms: 2000, quiet: true, done: 'Angesehen.', say });

// Stefan als Saboteur: Sprüche für alle Werke (über Viktors Geruch sagt er nie etwas)
export const STEFAN = {
  sus: ['Wer schleicht da? Hier wird nichts hochgedreht.', 'Moment. Das sieht nach Privatinitiative aus.'],
  talk: ['Der Blackout ist das Beste, was dem Kollektiv passieren konnte.', 'Ohne Strom keine Steuerbescheide. Denk mal drüber nach.',
    'Kieser hat zu, die Geräte brauchen Strom. Ich mach jetzt Liegestütze. Mach mit.', 'Bulletproof Coffee geht auch auf dem Campingkocher. Setz dich.'],
  reset: ['Runter damit. Strom ist Herrschaftswissen.', 'Sollwert? Wer legt den fest? Eben.', 'Zurück auf null. Für alle gleich wenig.'],
  calm: ['Wahrscheinlich das Kapital. Das schleicht immer.', 'Erst mal ’n Bulletproof Coffee.'],
};

// ---------- Führung ----------
// Raumnamen auf der Karte: { Name: [x0, y0, x1, y1] } (Innenmaße wie bei room)
export const schilder = raeume => Object.entries(raeume).map(([n, [x0, y0, x1, y1]]) => [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2, n]);
const objekte = (st, chs) => st.objs.filter(o => o.kind === 'obj' && chs.includes(o.ch));
const drin = ([x0, y0, x1, y1], p) => p.x >= x0 && p.x < x1 + 1 && p.y >= y0 && p.y < y1 + 1;
// Eine Mission, deren nächster Schritt sich aus dem Stand ergibt: plan(st) → { text, ziel } (ziel = Objekt oder { x, y, art, wer }; ohne ziel keine Spur)
export const leite = (plan, mehr = {}) => { const fertig = st => st.objective.done >= st.objective.min; return fuehrung({ umZonen: true, ...mehr, schritte: [{ text: st => (fertig(st) ? 'Geschafft!' : plan(st).text), ziele: st => [plan(st).ziel].filter(Boolean), fertig }] }); };
// Solange jemand am Regler steht, zählt nur das: stehen bleiben, dann weg
export function amRegler(st) {
  const u = st.units.find(q => q.busy?.hold && q.busy.ready) || st.units.find(q => q.busy?.hold);
  return u && (u.busy.ready ? 'Fertig! Jetzt weg vom Regler!' : 'Stehen bleiben, bis „Weg da!“ kommt');
}
// Die Regler nacheinander in dieser Reihenfolge (jede andere geht auch). orte: { a: 'Schalthaus', … }
export const naechsterRegler = (st, folge) => folge.split('').map(ch => objekte(st, ch)[0]).find(o => !o.count && !st.units.some(u => u.busy?.ready && u.busy.obj === o.id));
export const reglerPlan = (orte, folge) => st => { const o = naechsterRegler(st, folge); return { ziel: o, text: amRegler(st) || (o ? `Regler drehen: ${orte[o.ch]}` : 'Gleich geschafft') }; };
// Suchen und tragen: Die Spur führt bis in den Raum, dort öffnet man selbst. Was einem abgenommen wurde, liegt offen da, dorthin führt sie genau.
//   raeume: [{ feld: [x0, y0, x1, y1], hin: 'Text auf dem Weg', da: 'Text im Raum' }] · heim: [x, y] und bring: 'Text' (oder heim = Zeichen des Ziels)
export const suchPlan = ({ ch, ding, raeume, zurueck, heim, bring }) => st => {
  const u = st.units.find(q => q.thing === ding), k = objekte(st, ch);
  if (u) return { text: bring, ziel: Array.isArray(heim) ? { x: heim[0], y: heim[1], art: st.things[ding].art, wer: u.i } : objekte(st, heim)[0] };
  const weg = k.find(o => o.open && o.content === 'hit' && !o.count);
  if (weg) return { text: zurueck, ziel: weg };
  const R = raeume.filter(r => k.some(o => !o.open && drin(r.feld, o))), hier = R.find(r => st.units.some(q => !q.down && drin(r.feld, q))) || R[0];
  if (!hier) return { text: bring };
  return st.units.some(q => !q.down && drin(hier.feld, q)) ? { text: hier.da } : { text: hier.hin, ziel: { x: Math.floor((hier.feld[0] + hier.feld[2]) / 2), y: Math.floor((hier.feld[1] + hier.feld[3]) / 2), art: st.legend[ch].art } };
};

// Stefan als Uhr (mission.meter + leite(…, { mit: STEFANUHR })): Oben steht, wann er zum ältesten gedrehten Regler geht (resetAfter)
export const STEFANUHR = { leiste(st) {
  const nach = st.enemies.find(e => e.opt.resetAfter)?.opt.resetAfter, l = objekte(st, 'abc').filter(o => o.count);
  if (!l.length) return { text: 'Stefan: noch ruhig', k: 0 };
  const rest = nach - (st.time - Math.min(...l.map(o => o.doneAt)));
  return { text: rest > 0 ? `Stefan kommt in ${Math.ceil(rest / 1000)} s` : 'Stefan ist unterwegs!', k: Math.min(1, 1 - rest / nach), low: rest < nach / 3 };
} };

// ---------- Regeln im Spiel ----------
const tipp = (id, sagt, wann) => ({ id, sagt, wann });
export const TIPP = {
  regler: tipp('regler', 'Am Regler stehen bleiben, bis „Weg da!“ kommt. Dann sofort weglaufen, sonst knallt es und die Wachen kommen.', { nah: 'abc', r: 5 }),
  kegel: (typ, sagt = 'Gelbe Kegel sind Taschenlampen. Wer hineinläuft, wird ein paar Sekunden festgequatscht.') => tipp('kegel', sagt, { gegner: typ, r: 8 }),
  team: tipp('team', 'Unten auf „Alle“ tippen, dann gehen alle zusammen. Für einen allein: erst sein Gesicht, dann das Ziel.', { ab: 1000 }),
  kamera: tipp('kamera', 'Eine Kamera. Ihr roter Lichtfleck geht an und aus. Nur durchlaufen, wenn er aus ist.', { nah: 'vw', r: 6 }),
  melder: tipp('melder', 'Ein Bewegungsmelder. Solange der gelbe Fleck leuchtet, stehen bleiben. Er sieht nur, was sich bewegt.', { nah: 'mn', r: 5 }),
  laerm: (was, warte = '') => tipp('laerm', `${was} lockt nach drei Sekunden alle in der Nähe an. Antippen und schnell weg.${warte}`, { nah: 's', r: 4 }),
  hund: tipp('hund', 'Ein Hund. Er sieht nur ein paar Felder weit, aber rundherum fast alles, und er bellt die Wachen herbei. Abstand halten.', { gegner: 'm11-hund', r: 9 }),
  akku: wo => tipp('akku', `Der Akku ist fast leer, dann seht ihr kaum noch etwas. Batterien liegen ${wo}.`, { wenn: st => st.light.left / st.light.ms < 0.3 }),
  erwischt: sagt => tipp('erwischt', sagt, { erwischt: 1 }),
};
