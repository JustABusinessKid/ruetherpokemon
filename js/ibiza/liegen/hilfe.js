// Ibiza-Welt, Paket „liegen“: gemeinsame Helfer der drei Teile (liegen.js, ruf.js, hamstern.js). Ohne DOM.
import { ORTE } from '../orte.gen.js';
import { wirke } from '../kern.js';

export const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const P = k => k.s.pakete.liegen;                                   // eigener Teil im Spielstand (clean in index.js)
// Die Welt zeigt höchstens drei Meldungen auf einmal: Sätze kommen vor „+1 Brötchen“ und Sammlungen, untereinander in ihrer Reihenfolge
export const sag = (k, text) => { if (!text) return; const i = k.meld.findIndex(m => m.art !== 'text'); k.meld.splice(i < 0 ? k.meld.length : i, 0, { art: 'text', text }); };
export const fl = (k, f) => +k.s.flags[f] || 0;                            // Merker als Zahl
export const flPlus = (k, f, d) => { const v = Math.round((fl(k, f) + d) * 10) / 10; if (v) k.s.flags[f] = v; else delete k.s.flags[f]; return v; };
export const spots = (ort, platz) => ORTE[ort]?.spots?.[platz] || [];      // Außenorte haben keine Teilbereiche: gleiche Reihenfolge wie K.stellen
// Liegt gerade jemand von uns auf dieser Liege? Jeder Trupp hat seine eigene (merke der Aktivität), P(k).jetzt kennt nur die zuletzt genommene
export const belegt = (k, key) => !!key && (P(k).jetzt === key || !!k.gerade?.().some(T => T.akt?.merke === key));
export const zuf = (k, liste) => liste[Math.floor(k.rng() * liste.length)];
export const buch = (k, text) => wirke({ tagebuch: text }, k);
// Stufen des Rufs beim Personal (Zustände in ruf.js): −2 verrufen … 3 Liebling des Hauses
export const rufStufe = k => { const r = k.s.ruf.personal || 0; return r >= 30 ? 3 : r >= 15 ? 2 : r >= 5 ? 1 : r > -5 ? 0 : r > -15 ? -1 : -2; };
