// Blackout, Agent A: Baukasten für die Karten und die Bausteine, die sich alle Missionen des Monats teilen.
// Karten werden wie bei den Krämer-Missionen aus Räumen gebaut (plan) statt als Zeilen getippt;
// test/jahr/m11-blackout-a-karten.test.mjs prüft Rand, Türen, Wege und Standorte jeder Variante.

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

// Gemeinsame Felder: keine Zeitgrenze, niemand kämpft, Ende mit dem Ziel, nach drei Verwarnungen zurück zum letzten Speicherpunkt
export const DUNKEL = { timeMs: null, nofight: true, mirror: false, finish: 'goal', strikes: 3, light: HANDY };

// Regler auf Sollwert (Engine-Baustein hold): stehen bleiben, bis die Nadel im grünen Feld ist (ms), dann innerhalb von over ms
// weggehen oder stoppen. Zu lange gedreht = Überlast: Knall, Wachen im Umkreis kommen, der Regler zählt nicht. Jeder Regler ist ein
// Speicherpunkt.
export const regler = (name, ms, over, say) => ({ art: art('regler'), name, ms, quiet: true, goal: true, cp: true, hold: { over, noise: 9, text: 'ÜBERLAST!' }, done: 'Auf Sollwert!', say });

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
