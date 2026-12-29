// Testhilfe des Verbunds (js/park/sim/bund.js): alle sechs Rechenkerne mit Mitschrift, dazu ein Leser, der mitschreibt, wer welches Feld liest.
import { PARK } from './sim-hilfe.mjs';
import { alle, LESEN, MODULE, REIHENFOLGE } from '../../js/park/sim/bund.js';

export const uhr = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
export const werte = (o) => Object.values(o), zahl = (l, f) => l.filter(f).length;
/** Ein Verbund mit Mitschrift. bis(tag, minute) taktet bis vor diese Minute. */
export function bund({ modus = 'casual', seed = 1, stand, dt = 1, lies } = {}) {
  const ereignisse = [], zu = [], ctx = { PARK, modus, seed, stand, lies, melde: (e) => ereignisse.push(e), zugestellt: (q) => zu.push(q) }, b = alle(ctx);
  let u = 0;
  return Object.assign(b, {
    ctx, ereignisse, zu,
    ab(tag, minute) { u = (tag - 1) * 1440 + minute; return b; },
    bis(tag, minute, je) { for (const ende = (tag - 1) * 1440 + minute; u < ende; u += dt) { b.tick({ tag: Math.floor(u / 1440) + 1, minute: u % 1440, dt }); je?.(u % 1440, Math.floor(u / 1440) + 1); } return b; },
    bahnen: () => werte(b.lies('bahnen').fahrgeschaefte), bahn: (name) => werte(b.lies('bahnen').fahrgeschaefte).find((f) => f.name === name),
    ort: (name) => werte(b.lies('gaeste').orte).find((o) => o.name === name), kuechen: () => Object.entries(b.lies('betrieb').betriebe).filter(([, o]) => o.ohneStrom).map(([k]) => k),
    ok(modul, befehl) { const a = b.befehl(modul, befehl); if (!a.ok) throw new Error(`${modul} ${JSON.stringify(befehl)}: ${a.text}`); return a; },
  });
}
// Stand um 12 und 14 Uhr des ersten Tages: einmal gerechnet, jeder Test setzt ihn fort. Zeigt nebenbei, dass Laden überall geht.
const mittag = {};
export const um = (minute, modus = 'casual') => bund({ modus, stand: mittag[minute] ??= JSON.parse(JSON.stringify(bund().bis(1, minute).speichern())) }).ab(1, minute);

/**
 * Liest mit, was die Module in den Lagen der anderen lesen. gelesen: alles, gezielt: nur Werte, die ein Modul beim Namen nennt (Aufzählen und Kopieren zählt nicht).
 * Einträge: „von Feld an“, das Feld mit * an den Stellen, an denen LESEN eines hat. ende() stellt die Module zurück.
 */
export function mitleser() {
  const gelesen = new Set(), gezielt = new Set(), echt = { ...MODULE }, felder = Object.fromEntries(REIHENFOLGE.map((m) => [m, LESEN.filter((z) => z[0] === m).map((z) => z[1].split('.'))]));
  const stern = (von, teile) => teile.map((k, i) => (felder[von].some((f) => f[i] === '*' && f.slice(0, i).every((x, j) => x === '*' || x === teile[j])) ? '*' : k)).join('.');
  const spion = (von, an, o, pfad = []) => {
    if (!o || typeof o !== 'object') return o;
    const liste = Array.isArray(o), weiter = (k, wert) => spion(von, an, wert, [...pfad, liste ? '*' : k]); let reihe = [];
    return new Proxy(liste ? [...o] : { ...o }, {
      ownKeys(t) { const k = Reflect.ownKeys(t); reihe = [...k]; return k; },
      getOwnPropertyDescriptor(t, k) { const d = Reflect.getOwnPropertyDescriptor(t, k); return d && { ...d, value: weiter(k, d.value) }; },
      get(t, k) {
        const wert = t[k], beimNamen = reihe[0] !== k; if (typeof k === 'symbol' || typeof wert === 'function') return wert;
        if (beimNamen) reihe = []; else reihe.shift();
        if (!liste && wert !== undefined) { const s = `${von} ${stern(von, [...pfad, k])} ${an}`; gelesen.add(s); if (beimNamen && (wert === null || typeof wert !== 'object') && !['id', 'name', 'nr'].includes(k)) gezielt.add(s); }
        return weiter(k, wert);
      },
    });
  };
  for (const m of REIHENFOLGE) MODULE[m] = { ...echt[m], tick: (z, t, c) => echt[m].tick(z, t, Object.create(c, { lies: { value(von) { if (von !== 'wetter') return spion(von, m, c.lies(von)); gelesen.add(`leitung wetter ${m}`); return c.lies(von); } } })) };
  return { gelesen, gezielt, ende: () => Object.assign(MODULE, echt) };
}
