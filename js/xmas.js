// v18 Weihnachten: alles Rechnende der App-Seite, ohne DOM (test/xmas.test.mjs). Die Uhr kommt aus js/clock.js,
// die Türen aus js/advent.js; hier: Adventssonntage, Anteil Festlicher Rüther, Leih-Exemplar, Türchen-Abschluss, Glühwein, Texte.
import { RUETHER_BY_ID, SHOP } from './data.js';
import { fighterStats, markFest } from './progress.js';
import { completeDoor } from './advent.js';
import { EXT, skinClass } from './ext.js';

const nat = n => (Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0);
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// ---------- Adventskranz ----------
// Der 4. Advent ist der letzte Sonntag bis einschließlich Heiligabend, die anderen liegen je eine Woche davor (2026: 29.11., 6., 13., 20.12.)
export function adventSundays(year) {
  const fourth = 24 - new Date(year, 11, 24).getDay();
  return [21, 14, 7, 0].map(back => new Date(year, 11, fourth - back));
}
// Brennende Kerzen am Datum d (0–4). Im Januar (bis zum Abbau am 6.) brennen noch alle vier vom Vorjahr.
export function candles(d) {
  const year = d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
  return adventSundays(year).filter(s => s <= day0(d)).length;
}

// ---------- Festliche Rüther (Spec §5.1) ----------
export const FEST_SHARE = 0.12; // Anteil der neuen Spawns, vom 24. bis 29.12. doppelt
export const festShare = s => (!s?.festive ? 0 : s.festiveDouble ? FEST_SHARE * 2 : FEST_SHARE);
// Jahr 2027: am eigenen Geburtstag tragen alle eigenen Rüther ohne Variante den Partyhut (EXT.hut, js/jahr/kern.js geburtstag)
export const skinCls = inst => skinClass(inst?.skin, inst?.id) || (inst && !inst.skin && EXT.hut() ? ' x-party' : ''); // v19: Partyhut; Jahr 2027: Varianten der Monate (js/ext.js)

// ---------- Team für Türchen und die großen Missionen ----------
// Stärkstes eigenes Exemplar eines Rüthers; fehlt er, ein Leih-Exemplar (Level 1, normal). Das steht wie Moshe nie in save.box.
export const strongest = (save, id) => save.box.filter(i => i.id === id)
  .sort((a, b) => fighterStats(RUETHER_BY_ID[b.id], b).btc - fighterStats(RUETHER_BY_ID[a.id], a).btc)[0] || null;
export const loanInst = id => ({ uid: `leih-${id}`, id, rarity: 'normal', level: 1, loan: true });
export const soloTeam = (save, id) => [strongest(save, id) || loanInst(id)];
// Türchen 1–2 Rüther, große Missionen 1–3, „Stille Nacht“ 2–3 ohne Viktor (er läuft dort selbst herum)
export const teamRule = ev => (ev.kind === 'door' ? { min: 1, max: 2, exclude: [] }
  : ev.id === 'stillenacht' ? { min: 2, max: 3, exclude: ['viktor'] } : { min: 1, max: 3, exclude: [] });
export const GRAND = [
  { id: 'heiligabend', group: 'Weihnachten', day: 24, name: 'Heiligabend bei Hildegard', flag: 'heiligabend', from: 'ab 24.12.', face: 'hildegard', text: 'Die Geschenke liegen noch im Auto. Legt sie unter den Baum, bevor Hildegard zum Essen ruft.' },
  { id: 'stillenacht', group: 'Weihnachten', day: 25, name: 'Stille Nacht, stinkende Nacht', flag: 'stilleNacht', from: 'ab 25.12.', face: 'viktor', text: 'Treibt Viktor ins Bad, bevor die Verwandtschaft klingelt. 2 bis 3 Rüther, Viktor spielt nicht mit.' },
  // v19: group = Abschnitt im Event-Screen, day = Zahl auf der Tür des Übergangs
  { id: 'moon', group: 'Silvester', day: 31, name: 'To the Moon', flag: 'moon', from: 'nur 30./31.12.', face: 'christian', text: 'Böllerverbot in Worringen, also geht Christian mit der größten Rakete in den Bruch. Drei Batterien zünden, die Rakete starten, an den Rangern vorbei. Wer es schafft, bekommt den Böller für immer.' },
  { id: 'kieser-neujahr', group: 'Neujahr', day: 2, name: 'Kieser-Neujahrsansturm', flag: 'kieser', from: 'ab 2.1.', face: 'hildegard', text: 'Probetraining im vollen Studio: an 3 Geräten trainieren, ohne dass Stefan dich ins Beratungsgespräch zieht.' },
];

// ---------- Türchen-Abschluss ----------
// summary = Zusammenfassung der Quest (onEnd). Zieht summary.cost ab (Upgrade-Verkauf, nie unter 0), belohnt bei Erfolg einmal
// (completeDoor) und trägt den Festlichen Legendären der 24. Tür in die Dex-Zeile „Festlich“ ein. XP gibt der Aufrufer.
export function finishDoor(save, day, summary, s, rng = Math.random) {
  const cost = Math.min(nat(save.sats), nat(summary?.cost));
  save.sats = nat(save.sats) - cost;
  const ok = summary?.result === 'success';
  const reward = ok ? completeDoor(save, day, s, rng) : null;
  if (reward?.grand?.skin === 'fest') markFest(save, reward.grand.id);
  return { ok, reward, repeat: ok && !reward, cost };
}

// ---------- Glühwein ----------
// times = Zeitpunkte der letzten Glühweine. Der dritte binnen einer Stunde lässt die Karte schwanken; danach zählt es neu.
export const GLUEH_MS = 3_600_000, GLUEH_SWAY_MS = 6000;
export function gluehwein(times, t) {
  const recent = [...times.filter(x => t - x < GLUEH_MS), t];
  return recent.length >= 3 ? { times: [], sway: true } : { times: recent, sway: false };
}
export const GLUEH_SAY = ['Mit Schuss.', 'Die Tasse darfst du behalten. Pfand war drin.', 'Dazu eine Tüte gebrannte Mandeln.', 'Der zweite schmeckt besser als der erste.', 'Heiß. Sehr heiß.'];

// ---------- Shop im Event: Name und Bild, Mechanik bleibt ----------
const X_ITEMS = {
  lockmodul: { name: 'Plätzchenduft', desc: 'Frisch aus Hildegards Ofen. 5 Minuten lang jede Minute 3 neue Rüthers direkt bei dir, alle in Fangreichweite. Die alten bleiben.', art: 'keks' },
  supercoin: { name: 'Schoko-Goldtaler', desc: 'Ein Wurf mit +50 % Fangchance. Wird beim Treffer verbraucht. Haltbar bis 2019.', art: 'taler' },
};
export const itemX = (id, on) => (on && X_ITEMS[id]) || EXT.item(id) || null; // Jahr 2027: Monate benennen Artikel im Fenster um ({ name, desc, src })
export const itemName = (id, on) => itemX(id, on)?.name || SHOP.find(i => i.id === id)?.name || id;

// ---------- Ticker ----------
export const XNEWS = [
  'Glühwein-Index: plus 70 Prozent. Christian hat es vorher gewusst.',
  'Eilmeldung: Hildegard hat den Baum schon am ersten Advent geschmückt.',
  'PC Sale: PS3 als Geschenk verpackt, Controller nicht dabei.',
  'Viktor teilt mit: Duschen ist erst wieder nach Neujahr geplant.',
  'Ramona: Die Schoko-Nikoläuse von 2019 sind noch gut.',
  'Haunebu mit Lichterkette über Worringen gesichtet.',
  'Rabino Empire: Premium-Geschenk, Versand aus Zypern, Ankunft im Februar.',
  'Bitcoin-Heizung läuft: im Keller 38 Grad, draußen Schnee.',
];
export const AD_XMAS = 'Das Premium-Geschenk, nur noch 12 Personen bestellen bis Heiligabend';
