// v19 Silvester und Neujahr (Spec §5.4–§5.9): alles Rechnende ohne DOM (test/silvester.test.mjs). Die Uhr kommt vom Aufrufer
// (js/clock.js now() und seasonNow()), der Spielstand-Teil liegt unter save.event.ny (js/progress.js cleanNy prüft ihn beim Laden).
import { RUETHERS, RUETHER_BY_ID, CONST } from './data.js';
import { catchReward, questSats } from './progress.js';
import { hashStr, seededRng } from './quests.js';
import { doorsDone } from './advent.js';
import { EXT } from './ext.js';

const nat = n => (Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0);
// save.event.ny, bei Bedarf angelegt (alte Stände und emptySaveV3 haben es nicht)
export const ny = save => ((save.event ||= {}).ny ||= { hourly: {}, bonus: 0, midnight: 0, treeOut: 0, crash: '', blei: {}, vows: {}, heard: 0, boeller: false, wrapped: 0 });
const nyRead = save => save?.event?.ny || {};
export const dayId = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// Das Jahr, das gefeiert wird: im Dezember das nächste, im Januar das laufende
export const partyYear = d => d.getFullYear() + (d.getMonth() === 11 ? 1 : 0);

// ---------- Phase des Event-Screens (§7): kurzer Titel für den Kopf, Name des Einstiegs ----------
export function eventPhase(d) {
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  return md <= 106 ? { id: 'neujahr', title: 'Neujahr' } : md >= 1230 ? { id: 'silvester', title: 'Silvester' }
    : md >= 1225 ? { id: 'weihnachten', title: 'Weihnachten' } : { id: 'advent', title: 'Advent' };
}

// ---------- Rüther Wrapped (§5.4) ----------
// Lieblings-Rüther aus der Sammlung: meiste Exemplare, dann höchstes Level, dann wer im Team steht, dann Reihenfolge in RUETHERS
export function favourite(save) {
  const rows = RUETHERS.map((r, i) => {
    const mine = save.box.filter(x => x.id === r.id);
    return { id: r.id, n: mine.length, level: Math.max(0, ...mine.map(x => x.level)), team: mine.some(x => save.team.includes(x.uid)) ? 1 : 0, i };
  }).filter(r => r.n);
  rows.sort((a, b) => b.n - a.n || b.level - a.level || b.team - a.team || a.i - b.i);
  return rows[0] || null;
}
// Titel nach Spielstil. Die Zähler haben verschiedene Größenordnungen, darum je Stil ein „typischer“ Wert als Maß.
// ponytail: feste Maße nach Augenmaß; wer es genauer will, misst sie an echten Spielständen nach.
export const TITLES = {
  christian: { title: 'Du bist ein Christian', line: 'Meiste Sats. Plus 70 Prozent, wie immer.', per: 10_000 },
  viktor: { title: 'Du bist ein Viktor', line: 'Meiste saubere Quests. Niemand hat dich bemerkt. Gerochen schon.', per: 2 },
  micha: { title: 'Du bist ein Micha', line: 'Meiste Kampf-Spezials. Der Controller glüht.', per: 25 },
  hildegard: { title: 'Du bist eine Hildegard', line: 'Meiste Fänge. Alle müssen zum Familientreffen.', per: 40 },
  ramona: { title: 'Du bist eine Ramona', line: 'Meiste Fusionen und Verkäufe. Alles muss raus.', per: 8 },
};
export function styleScores(save) {
  const st = save.stats || {}, logs = Object.values(save.questLog || {});
  const raw = { christian: nat(st.satsEarned), viktor: logs.filter(q => q?.clean).length, micha: nat(st.specials), hildegard: nat(st.catches), ramona: nat(st.fusions) + nat(st.sold) };
  return Object.fromEntries(Object.entries(raw).map(([id, v]) => [id, v / TITLES[id].per]));
}
export function wrappedTitle(save) {
  const sc = styleScores(save), best = Object.keys(TITLES).sort((a, b) => sc[b] - sc[a])[0];
  const id = sc[best] > 0 ? best : 'hildegard'; // noch nichts gespielt: Hildegard nimmt jeden
  return { id, ...TITLES[id] };
}
// Karten zum Durchtippen: { id, label, value (Zahl, zählt hoch), unit, note, since (true = „seit dem Update“), face (Rüther-id) }
// Das Spiel gibt es seit dem 3.10.2026: alle Zähler gelten als Jahreszahlen, außer satsEarned, days und c_<rüther> (erst seit v18).
export function wrappedCards(save) {
  const st = save.stats || {}, logs = Object.values(save.questLog || {}), fav = favourite(save);
  const wins = logs.reduce((n, q) => n + nat(q?.wins ?? (q?.done ? 1 : 0)), 0), kieser = logs.reduce((n, q) => n + nat(q?.kieser), 0);
  const top = RUETHERS.map(r => ({ id: r.id, n: nat(st['c_' + r.id]) })).sort((a, b) => b.n - a.n)[0];
  const cards = [
    { id: 'catches', label: 'Rüther gefangen', value: nat(st.catches), note: 'Die Familie war selten so oft zusammen.' },
    fav && { id: 'fav', label: 'Dein Lieblings-Rüther', value: fav.n, unit: fav.n === 1 ? 'Exemplar' : 'Exemplare', face: fav.id, note: `${RUETHER_BY_ID[fav.id].name}, höchstes Level ${fav.level}.` },
    { id: 'arena', label: 'Arenakämpfe gewonnen', value: nat(st.arenaWins), note: `Längste Combo: ×${nat(st.maxCombo)}. Spezial-Attacken: ${nat(st.specials)}. Ausgewichen: ${nat(st.dodges)}.` },
    { id: 'quests', label: 'Missionen geschafft', value: wins, note: kieser ? `Dazu ${kieser}× mit Stefan beim Kieser-Training gewesen.` : 'Stefan hat dich nie zum Kieser geschleppt.' },
    { id: 'haunebu', label: 'Hitler die Haunebu abgenommen', value: nat(st.haunebuWins), unit: 'Mal', note: `Beschworen hast du sie ${nat(st.haunebuSummons)}×.` },
    { id: 'stops', label: 'Dosenbier und Glühwein', value: nat(st.stops), unit: 'Stops', note: `Fusionen: ${nat(st.fusions)}. Türchen im Kalender: ${doorsDone(save)} von 24.` },
    { id: 'sats', label: 'Sats verdient', value: nat(st.satsEarned), since: true, note: 'Christian sagt, das waren plus 70 Prozent.' },
    { id: 'days', label: 'Tage gespielt', value: nat(st.days), since: true, note: 'Hildegard hat mitgezählt.' },
    top?.n ? { id: 'top', label: 'Am häufigsten gefangen', value: top.n, unit: 'Mal', since: true, face: top.id, note: `${RUETHER_BY_ID[top.id].name} ist dir am häufigsten ins Netz gegangen.` } : null,
    ...EXT.wrapped(save), // Jahr 2027: je Monat des Jahresplans eigene Karten (welt.js wrapped)
  ].filter(Boolean);
  return { cards, title: wrappedTitle(save), fav, level: save.trainerLevel || 1, name: save.profile?.nickname || 'Trainer' };
}

// ---------- Santa Rally und Crash (§5.5) ----------
// Aufschlag auf jede Sats-Belohnung: Rally des Tages plus der kleine Blei-Bonus. Greift an genau einer Stelle (app.js persist, auf den
// Zuwachs zwischen zwei Speicherungen), Ausgaben bleiben unberührt.
export const BLEI_PCT = 5;
export const bonusPct = (save, d, s) => nat(s?.rallyPct) + (nyRead(save).blei?.[dayId(d)] ? BLEI_PCT : 0);
export const rallyBonus = (gain, pct) => (gain > 0 && pct > 0 ? Math.round((gain * pct) / 100) : 0);
// Crash am 2.1.: Shop-Artikel und Haunebu-Beschwörung zum halben Preis (progress.js buyItem/summonCost nehmen den Faktor)
export const shopMult = s => (s?.crash ? 0.5 : 1);
export const crashDue = (save, d, s) => !!s?.crash && nyRead(save).crash !== dayId(d);
export function markCrash(save, d) { ny(save).crash = dayId(d); }

// ---------- Silvester (§5.6) ----------
// Wo ist gerade Neujahr? Je voller Stunde der Ort, dessen Zeitzone jetzt Mitternacht hat (nur ganze Stunden; UTC+14 bis UTC−12).
export const NY_PLACES = {
  14: 'Kiritimati', 13: 'Samoa', 12: 'Auckland', 11: 'Sydney', 10: 'Brisbane', 9: 'Tokio', 8: 'Peking', 7: 'Bangkok', 6: 'Dhaka', 5: 'Karatschi', 4: 'Dubai',
  3: 'Moskau', 2: 'Athen', 1: 'Berlin', 0: 'London', '-1': 'den Azoren', '-2': 'Südgeorgien', '-3': 'Rio de Janeiro', '-4': 'Halifax', '-5': 'New York',
  '-6': 'Chicago', '-7': 'Denver', '-8': 'Los Angeles', '-9': 'Anchorage', '-10': 'Honolulu', '-11': 'Pago Pago', '-12': 'der Bakerinsel',
};
// tz = eigene Zeitzone in Stunden vor UTC (Deutschland im Winter 1). Am 31.12. die Orte östlich von dir, am 1.1. die westlich;
// deine eigene Mitternacht gehört dem Finale. null, wenn gerade nirgends (ganzzahlig) Neujahr ist.
export function hourNewYear(d, tz = -d.getTimezoneOffset() / 60) {
  const m = d.getMonth(), day = d.getDate(), h = d.getHours();
  const off = m === 11 && day === 31 ? tz + 24 - h : m === 0 && day === 1 ? tz - h : null;
  if (off == null || off === tz || !Number.isInteger(off) || !(off in NY_PLACES)) return null;
  return { key: `${partyYear(d)}:${off}`, offset: off, place: NY_PLACES[off] };
}
export const HOUR_SATS = 100;
// Einmal je Stunde (nur wenn das Spiel gerade offen ist, das entscheidet der Aufrufer): kleiner Sats-Regen
export function claimHour(save, d, tz) {
  const h = hourNewYear(d, tz);
  if (!h || nyRead(save).hourly?.[h.key]) return null;
  ny(save).hourly[h.key] = true;
  save.sats += HOUR_SATS;
  return { ...h, sats: HOUR_SATS };
}
// Login-Bonus zwischen 23 und 3 Uhr (season().fireworks), einmal: Sats-Paket in Höhe der Jahreszahl und ein seltener Rüther mit Partyhut
export function loginBonus(save, d, s, rng = Math.random) {
  const year = partyYear(d);
  if (!s?.fireworks || nyRead(save).bonus === year) return null;
  ny(save).bonus = year;
  const id = RUETHERS[Math.floor(rng() * RUETHERS.length) % RUETHERS.length].id;
  const r = catchReward(save, id, 'selten', d.getTime(), 'party');
  save.sats += year - r.sats; // der Bonus ist genau die Jahreszahl; Fang-Sats und Dex-Bonus des Geschenks gehen darin auf
  return { sats: year, id, uid: r.uid, year };
}
// Finale: ab 0:00 Uhr, für alle, die bis 2:00 Uhr öffnen (Sebi: „von Mitternacht bis 2 Uhr, je nachdem wann man sich einloggt“); einmal je Jahr
export const midnightDue = (save, d) => d.getMonth() === 0 && d.getDate() === 1 && d.getHours() < 2 && nyRead(save).midnight !== d.getFullYear();
export function markMidnight(save, d) { ny(save).midnight = partyYear(d); }
// Countdown am 31.12.: Millisekunden bis Mitternacht (0, wenn nicht Silvester)
export const msToMidnight = d => (d.getMonth() === 11 && d.getDate() === 31 ? new Date(d.getFullYear() + 1, 0, 1) - d : 0);

// ---------- Bleigießen (§5.7) ----------
// {J} = das neue Jahr. Mindestens 20 Sprüche, vier je Rüther.
export const BLEI = [
  ['christian', 'Christian wird {J} um 70 Prozent steigen. Wie jedes Jahr.'],
  ['christian', 'Das Blei zeigt eine Kerze. Grün. Christian hat es vorher gewusst.'],
  ['christian', 'Christian wird wieder Vice President. Diesmal vom Kegelverein.'],
  ['christian', 'Das Blei zeigt ein Dosenbier. Christian nennt es Anlageklasse.'],
  ['hildegard', 'Hildegard ruft {J} dreimal täglich zum Essen. Wer nicht kommt, wird geholt.'],
  ['hildegard', 'Das Blei zeigt eine Handtasche. Duck dich.'],
  ['hildegard', 'Familientreffen. Jeden Sonntag. Das Blei kennt kein Erbarmen.'],
  ['hildegard', 'Hildegard zahlt auch {J} den Strom für die Bitcoin-Heizung.'],
  ['micha', 'Micha baut {J} die vierte PS3 zur Hardware-Wallet um. Der Controller fehlt weiter.'],
  ['micha', 'Das Blei zeigt eine Disc. Selbstgebrannt.'],
  ['micha', 'Micha findet {J} die dritte Kiste von links. Es ist die falsche.'],
  ['micha', 'Der PC Sale macht {J} pünktlich zu. Micha ist noch drin.'],
  ['viktor', 'Viktor wird {J} duschen. Das Blei irrt sich oft.'],
  ['viktor', 'Das Blei zeigt eine Wolke. Atme flach.'],
  ['viktor', 'Viktor steht {J} wieder vor der Börse. Rein darf er immer noch nicht.'],
  ['viktor', 'Ungeschlagene Argumentationslogik: Das Blei hat verloren.'],
  ['ramona', 'Ramona öffnet {J} neue M&Ms. Die alten bleiben trotzdem.'],
  ['ramona', 'Das Blei zeigt eine Einkaufstüte. GAP hat Sale.'],
  ['ramona', 'Unlimited Credits bei Trollkids. Auch {J}.'],
  ['ramona', 'Ramona ruft {J} schon um zehn „Feierabend!“. Das Blei gibt ihr recht.'],
];
export const BLEI_N = 9; // Klumpen als 9×9-Pixelform
// Pixelform aus dem Seed: zusammenhängender Klumpen, von der Mitte aus gewachsen (immer 14 bis 26 Pixel)
export function bleiShape(rng, n = BLEI_N) {
  const g = Array.from({ length: n }, () => Array(n).fill(0)), c = (n - 1) / 2;
  const cells = [[c, c]]; g[c][c] = 1;
  const want = 14 + Math.floor(rng() * 13);
  for (let k = 0; cells.length < want && k < 600; k++) {
    const [x, y] = cells[Math.floor(rng() * cells.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(rng() * 4) % 4];
    const nx = x + dx, ny2 = y + dy;
    if (nx < 0 || ny2 < 0 || nx >= n || ny2 >= n || g[ny2][nx]) continue;
    g[ny2][nx] = 1; cells.push([nx, ny2]);
  }
  return g;
}
// Der Guss von heute: gleicher Spieler, gleicher Tag = gleicher Klumpen und gleicher Spruch (auf jedem Gerät)
export function bleiToday(save, d) {
  const rng = seededRng(hashStr(`blei:${save.profile?.nickname || ''}:${dayId(d)}`));
  const i = Math.floor(rng() * BLEI.length) % BLEI.length, [r, line] = BLEI[i];
  return { i, r, line: line.replaceAll('{J}', String(partyYear(d))), shape: bleiShape(rng) };
}
export const bleiDone = (save, d) => !!nyRead(save).blei?.[dayId(d)];
// Einmal am Tag (30.12.–1.1., season().blei): merkt den Guss; der Bonus des Tages (BLEI_PCT auf Sats-Belohnungen) läuft über bonusPct
export function castBlei(save, d, s) {
  if (!s?.blei || bleiDone(save, d)) return null;
  const b = bleiToday(save, d);
  ny(save).blei[dayId(d)] = { r: b.r, i: b.i };
  return b;
}

// ---------- Neujahrsvorsätze (§5.8) ----------
// Am 1.1. verkünden alle ihren Vorsatz, vom 2. bis 6.1. scheitert nach Drehbuch je einer. quest: Zähler in save.stats, der an dem Tag
// um goal steigen muss (Fortschritt ab dem ersten Blick auf die Quest); danach löst „Einlösen“ die Szene des Scheiterns aus.
export const VOW_SATS = 1500, VOW_XP = 80, HEAR_SATS = 500;
const V = (id, day, vow, stat, goal, text, fail) => ({ id, day, vow, quest: { stat, goal, text }, fail });
export const VOWS = [
  V('viktor', 2, 'Ich dusche. Ab sofort. Einmal im Monat.', 'catches', 2, 'Fange 2 Rüther, solange Viktor unter der Dusche steht',
    ['Das Wasser lief zehn Minuten.', 'Viktor stand daneben und hat diskutiert.', '„Ungeschlagene Argumentationslogik: Wer nicht duscht, spart Wasser.“']),
  V('christian', 3, 'Kein Bitcoin mehr. Ich mache jetzt in Festgeld.', 'stops', 2, 'Dreh 2 Stops, solange Christian nicht auf den Kurs schaut',
    ['Der Kurs ist gestern gefallen.', 'Christian hat nur kurz aufs Handy geschaut.', '„Das ist kein Rückfall. Ich kaufe den Dip.“']),
  V('micha', 4, 'Weniger zocken. Höchstens eine PS3 gleichzeitig.', 'specials', 3, 'Setze 3 Spezial-Attacken ein, solange die PS3 aus ist',
    ['Die PS3 war nur im Standby.', '„Ich teste bloß die Firmware.“', 'Vier Uhr morgens. Micha testet noch.']),
  V('ramona', 5, 'Nichts Abgelaufenes mehr. Ich schaue aufs Datum.', 'catches', 3, 'Fange 3 Rüther, solange Ramona die Schränke ausräumt',
    ['Ramona hat aufs Datum geschaut.', '„2019. Das geht noch.“', 'Die M&Ms sind wieder offen.']),
  V('hildegard', 6, 'Ich tratsche nicht mehr. Über niemanden.', 'stops', 2, 'Dreh 2 Stops, solange Hildegard schweigt',
    ['Hildegard hat drei Stunden geschwiegen.', '„Ich sag ja nichts. Aber hast du gehört, was Viktor …“', 'Die ganze Schanze weiß Bescheid.']),
];
const janDay = d => (d.getMonth() === 0 && d.getDate() <= 6 ? d.getDate() : 0);
export const vowOf = d => VOWS.find(v => v.day === janDay(d)) || null;
// Die Verkündung: ab dem 1.1., einmal (wer erst am 3. öffnet, hört sie dann)
export const vowsToHear = (save, d) => janDay(d) >= 1 && nyRead(save).heard !== d.getFullYear();
export function hearVows(save, d) {
  if (!vowsToHear(save, d)) return null;
  ny(save).heard = d.getFullYear();
  save.sats += HEAR_SATS;
  return { sats: HEAR_SATS };
}
// Stand der Quest von heute; legt beim ersten Aufruf den Startwert des Zählers ab. null außerhalb des 2.–6.1.
export function vowState(save, d) {
  const v = vowOf(d);
  if (!v) return null;
  const e = (ny(save).vows[dayId(d)] ||= { base: nat(save.stats?.[v.quest.stat]), claimed: false });
  const progress = Math.min(v.quest.goal, Math.max(0, nat(save.stats?.[v.quest.stat]) - e.base));
  return { vow: v, progress, goal: v.quest.goal, done: progress >= v.quest.goal, claimed: e.claimed };
}
export function claimVow(save, d) {
  const st = vowState(save, d);
  if (!st?.done || st.claimed) return null;
  ny(save).vows[dayId(d)].claimed = true;
  save.sats += VOW_SATS;
  return { sats: VOW_SATS, xp: VOW_XP, vow: st.vow };
}

// ---------- Missionen: Böller, Kieser-Gutschein (§4.3, §4.4) ----------
// Erster Erfolg von „To the Moon“: Böller für alle Rüther frei (progress.js liest save.event.ny.boeller). true = gerade freigeschaltet
export function unlockBoeller(save) {
  if (nyRead(save).boeller) return false;
  ny(save).boeller = true;
  return true;
}
export const VOUCHER_SATS = 1000; // Stefans Gutschein aus der Bescherung vom 29.: kleiner Bonus beim Kieser-Neujahrsansturm, keine Bedingung
export const EVENT_MISSIONS = ['heiligabend', 'stillenacht', 'moon', 'kieser-neujahr'];

// ---------- Abschluss (§5.9) ----------
// 6.1. ab 18 Uhr: beim Öffnen fliegt einmal der Baum aus dem Fenster
export const treeOutDue = (save, d) => d.getMonth() === 0 && d.getDate() === 6 && d.getHours() >= 18 && nyRead(save).treeOut !== d.getFullYear();
export function markTreeOut(save, d) { ny(save).treeOut = d.getFullYear(); }
// Erfolge des Events (stehen in ACHIEVEMENTS, js/data.js; die Bedingungen hier, damit js/quests.js bleibt, wie es ist)
const EVENT_COND = {
  advent24: s => doorsDone(s) >= 24,
  event4: s => EVENT_MISSIONS.every(id => questSats(id) && s.questLog?.[id]?.done),
  mitternacht: s => nyRead(s).midnight > 0,
};
export function checkEventAchievements(save, achievements, now = 1) {
  const fresh = [];
  for (const a of achievements) {
    if (!EVENT_COND[a.id] || save.achievements[a.id] || !EVENT_COND[a.id](save)) continue;
    save.achievements[a.id] = now; save.sats += CONST.ACHIEVEMENT_SATS; fresh.push(a);
  }
  return fresh;
}
