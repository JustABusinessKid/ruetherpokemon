// Park-Welt: das Gewitter. Akte, Blitze, Donner und Regenwand rechnet js/ibiza/chaos/gewitter.js, gemalt wird es in js/ibiza/bild/gewitter.js; hier steht, was im Park anders ist
// (weltDef().gewitter): wann es kommt, wo es einschlägt, was die Rüthers dazu sagen. Alles, was getroffen wird, hat einen Blitzableiter: Es kracht, funkt und raucht, kaputt geht
// und fliegt nichts.
import { rnd, hashStr } from '../ibiza/kern.js';
import { QUELLEN, STUETZEN, LATERNEN, FEUER } from './bild/karten.gen.js';
import { FENSTERLOS } from './bild/licht.js';

const T = 32, H = hashStr('park-gewitter');
const Z = (id, name, art, x, y, hoch = 0) => ({ id, name, art, at: [x, y + hoch], hoch }); // x, y: die getroffene Spitze · hoch: so viele Felder darunter steht der Fuß · art dach = kein Brandfleck
const ziele = {
  kessel: [Z('schlot-kessel', 'Schornstein am Kesselplatz', 'dach', 247.9, 309.7, 2), Z('esse-kessel', 'Esse am Kesselplatz', 'dach', 253.6, 325.1, 1), Z('schlot-gasse', 'Schornstein der Dampfgasse', 'dach', 237.6, 320.1, 2), Z('stuetze-kessel', 'Achterbahnstütze am Kesselplatz', 'dach', 257.6, 326.2, 1)],
  tor: [Z('turm-tor-west', 'Schornstein über dem Stahltor', 'dach', 271, 381.4, 2), Z('turm-tor-ost', 'Schornstein neben dem Stahltor', 'dach', 284.7, 381.4, 2), Z('esse-tor', 'Esse am Eingang', 'dach', 295.2, 381.2, 1), Z('esse-tor-west', 'Esse an der Mauer', 'dach', 268, 385.7, 1)],
  hansa: [Z('esse-hansa-1', 'Schornstein am Hansaplatz', 'dach', 181.9, 98.3, 1), Z('esse-hansa-2', 'Schornstein über der Gasse', 'dach', 186.8, 101.1, 1), Z('esse-hansa-3', 'Schornstein im Westen', 'dach', 163.3, 114.2, 1), Z('mast-hansa', 'Mast am Hansaplatz', 'dach', 175, 104.5, 6)],
  hafen: [Z('leuchtturm', 'Leuchtturm der Winde', 'dach', 182, 189.1, 3), Z('becken', 'Hafenbecken', 'meer', 194, 221), Z('becken-west', 'Hafenbecken im Westen', 'meer', 168, 205), Z('becken-sued', 'Hafenbecken im Süden', 'meer', 176, 224)],
  tempel: [Z('stuetze-tempel-1', 'Achterbahnstütze am Tempelplatz', 'dach', 318.7, 163.8, 1), Z('stuetze-tempel-2', 'Achterbahnstütze im Dschungel', 'dach', 315.7, 146.8, 1), Z('stuetze-tempel-3', 'Achterbahnstütze am Tempelring', 'dach', 342, 185.1, 1), Z('sonne', 'Goldene Sonne am Tempelplatz', 'dach', 315.7, 179.6)],
  pyramide: [Z('pyramide', 'Spitze der Pyramide', 'dach', 353.5, 146.5, 2), Z('see', 'See unter dem Wasserfall', 'meer', 352, 183.5), Z('stuetze-pyramide-1', 'Achterbahnstütze an der Pyramide', 'dach', 338.1, 113, 1), Z('stuetze-pyramide-2', 'Hohe Stütze an der Pyramide', 'dach', 365, 111.4, 1)],
  dorf: [Z('esse-dorf-1', 'Schornstein am Dorfplatz', 'dach', 383, 244.4, 1), Z('esse-dorf-2', 'Schornstein im Schneedorf', 'dach', 386.6, 251.1, 1), Z('kompass', 'Mast am Dorfplatz', 'dach', 396, 234.5, 3.5), Z('halle-polar', 'Glasdach der Polarlichterhalle', 'dach', 438.5, 246, 1)],
  fern: [Z('stuetze-hoch', 'Höchste Stütze der Achterbahn', 'dach', 257.7, 87.2, 1), Z('schlot-west', 'Großer Schornstein im Westen', 'dach', 139.4, 272.2, 3), Z('stuetze-sturz', 'Stütze am Sturz', 'dach', 173.9, 322.4, 1), Z('schlot-sued', 'Großer Schornstein im Süden', 'dach', 342.4, 375.4, 3)],
};
const plan = { aufzug: 0, front: 20, hoch: 36, abzug: 68, danach: 84, ende: 98 }; // Parkminuten: Die Karte ist mehr als doppelt so hoch wie das Resort, die Regenwand läuft gleich schnell

// ---------- Einschlag im Bild ----------
// Der Park misst 717 Meter: Von den acht Gegenden oben hätte man kaum je eine vor sich. Darum verästelt sich jeder Einschlag: In jeder Zelle von 12 mal 12 Feldern entscheidet
// der Würfel (Gewitter, Blitz, Zelle), ob er auch dort trifft, zuerst Schornsteine und Stützen, sonst eine Laterne oder Feuerschale. Zwei Spieler am selben Ort sehen denselben Bolzen.
const ZELLE = 12, CHANCE = 0.32;
let zellen = null;
function zelle(cx, cy) {
  if (!zellen) {
    zellen = new Map(); const dazu = (x, y, hoch, rang, art = 'dach') => { const k = Math.floor(x / ZELLE) * 100 + Math.floor((y + hoch) / ZELLE), l = zellen.get(k) || zellen.set(k, [[], []]).get(k); l[rang].push({ at: [x, y + hoch], hoch, art }); };
    for (const z of Object.values(ziele).flat()) dazu(z.at[0], z.at[1] - z.hoch, z.hoch, 0, z.art);
    for (const [x, y] of QUELLEN.esse) dazu(x / T, y / T, 1, 0);
    for (const [x, y] of QUELLEN.schlot) dazu(x / T, y / T, 2, 0);
    for (const [x, y] of STUETZEN) dazu(x, y - 1, 1, 0);
    for (let i = 0; i < LATERNEN.length; i += 3) dazu(LATERNEN[i] / T, LATERNEN[i + 1] / T, 2, 1);
    for (const [x, y] of FEUER) dazu(x / T, y / T, 0.5, 1);
  }
  const l = zellen.get(cx * 100 + cy); return l ? (l[0].length ? l[0] : l[1]) : [];
}
export function bei(b, v, karte, saat = 0) {
  if (karte !== 'park' || b.art !== 'einschlag' || !v) return null;
  const x0 = v.x0 + 1.5, x1 = v.x1 - 1.5, y0 = v.y0 + 6, y1 = v.y1 - 5, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, drin = ([x, y]) => x > x0 && x < x1 && y > y0 && y < y1; // oben hängen Wolken und Anzeigen, unten Knöpfe
  if (drin(b.ziel.at)) return b.ziel;
  let best = null, nah = 1e9; const alle = [];
  for (let cy = Math.floor(y0 / ZELLE); cy <= y1 / ZELLE; cy++) for (let cx = Math.floor(x0 / ZELLE); cx <= x1 / ZELLE; cx++) {
    const W = i => rnd((saat % 1e6) * 64 + b.n, cx * 640 + cy, H + i), l = zelle(cx, cy); alle.push(...l.filter(z => drin(z.at))); if (W(1) >= CHANCE) continue;
    const q = l[Math.floor(W(2) * l.length)], d = q && drin(q.at) ? Math.hypot(q.at[0] - mx, q.at[1] - my) : 1e9;
    if (d < nah) { nah = d; best = q; }
  }
  return best || (rnd((saat % 1e6) * 64 + b.n, 7, H) < 0.3 && alle[Math.floor(rnd((saat % 1e6) * 64 + b.n, 8, H) * alle.length)]) || null; // wo wenig steht, trifft es öfter das Wenige
}

// ---------- Was die Rüthers dazu sagen (Form wie RUFE in js/ibiza/chaos/gewitter-welt.js) ----------
const rufe = {
  viktor: { nah: ['Nicht mal gezuckt.', 'Der Blitz hat ausgeholt. Ich nicht.'], mittel: ['Regen von oben. Zählt nicht als Dusche.', 'So ein Blitz wiegt nichts. Kein Training.'], innen: ['Ein Dach. Mehr verlange ich vom Leben nicht.', 'Draußen Weltuntergang, drinnen eine Bank. Passt.'], dunkel: ['Dunkel. Sitzen geht trotzdem.'] },
  christian: { nah: ['MEIN SCHORNSTEIN! Ach so. Der kann das.', 'KAUFEN! Äh. DECKUNG!'], mittel: ['Strom für lau. Und keiner fängt ihn auf.', 'So sieht der Kurs aus, wenn man ihn hinlegt.', 'Siebzehn Bahnen stehen. Ich höre das Geld nicht mehr.'], innen: ['Ein Park bei Gewitter: tausend Leute im Laden. Läuft doch.', 'Der Blitzableiter war teuer. Jetzt ist er billig.'], dunkel: ['Kein Strom. Ich bin Parkleiter von einem dunklen Wald.'] },
  hildegard: { nah: ['Heilige Mutter! Wer hat das bestellt?', 'Finger weg vom Geländer!'], mittel: ['Bei Gewitter fährt man keine Achterbahn. Bei Sonne auch nicht.', 'Weg von den Laternen! Alle! Auch die Fremden!'], innen: ['Wenn wir schon stehen, können wir auch essen.', 'Schuhe abtreten. Es ist dein Park, aber es ist auch sein Boden.'], dunkel: ['Ich hab Kerzen. Ich hab immer Kerzen.'] },
  micha: { nah: ['DER ROUTER!', 'Das war mein letzter Balken.'], mittel: ['So viel Leistung. Und trotzdem kein Netz.', 'Die Zentrale blinkt rot. Ich auch.'], innen: ['Der Serverraum hat Notstrom. Der Kühlschrank nicht. Falsche Reihenfolge.', 'Grafik eins a. Der Ton kommt zu spät.'], dunkel: ['Notlicht. Sieht aus wie mein Zimmer.'] },
  ramona: { nah: ['Meine Frisur! Sie STEHT!', 'Der hat geblitzt. Hoffentlich von links.'], mittel: ['Gratis Lichtshow. Und keiner klatscht.', 'Zwei Stunden Föhnen. Zwei Sekunden Regen.'], innen: ['Der Laden hat auf und draußen ist Weltuntergang. Endlich mal Zeit.', 'Noch ein Blitz, dann ist das Selfie perfekt.'], dunkel: ['Dunkel steht mir.'] },
};
export const gewitter = zeiten => ({ ziele, feldM: 1.28, hoehe: 560, lichthoehe: 13, drin: [0.82, 0.76, 0.72], plan, zeiten, bei, rufe, still: karte => FENSTERLOS.test(karte) }); // zeiten: ./wetter.js · drin: Tönung der Räume, wenn es draußen dunkel wird: Hier brennen immer Lampen · lichthoehe: so viele Felder über dem Boden steht das Licht eines Einschlags (Schornsteine sind höher als Palmen, die Schatten kürzer)
