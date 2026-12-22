// Sommerfest auf der Schanze: System „Schanzen-Ausbau“ v2, nur Rechnen (ohne DOM, ohne Spielstand). Agent B.
// Plan (docs/jahr/m06-plan.md, Fassung 3 und 4): nichts für Sats, Material nur durch Spielen, Bauplan über die Wochen-Mission, drei
// Stufen je Stück mit seltenem Teil ab Stufe 2, Pflege und Verfall, eine gemeinsame Schanze beider Spieler über die Online-Welt,
// Beitrags-Rangliste Bauleiter/Handlanger, passive Sats erst ab Stufe 2, das Finale skaliert mit dem Ausbau.
//
// Die Schanze ist EIN Fach: { lager: { material: n }, st: { stück: { lv, top, t } }, von: { spieler: punkte } }.
//   lager = gemeinsames Material (eine Zahl je Material), st = Stand je Stück (lv = Stufe jetzt, top = höchste je erreichte Stufe:
//   das seltene Teil bleibt eingebaut, t = zuletzt gebaut oder gepflegt), von = Beitrag je Spieler.
// Dieselbe Rechnung läuft an zwei Stellen: online als Nachrichtenart m06-bau (anwenden = apply, auch in der GitHub Action) und ohne
// Online-Welt auf dem Fach im eigenen Spielstand. Verfall hängt nur an der Zeit: verfall(fach, t) rechnet ihn bis t nach.

import { von } from '../../kern.js';

export const ART = 'm06-bau';
const H = 3_600_000, LAGER_MAX = 999, STUFEN_MAX = 3;

// Materialquellen laut Fassung 4: nie an einen echten Ort oder eine Uhrzeit gebunden. PS3-Teile, Kohle und Flicken hat das Gespräch
// nicht mehr nachgezogen; entschieden im Sinn der Regel (siehe docs/jahr/m06-sommerfest-b.md).
export const MATERIAL = {
  dosen: { name: 'Dosen', woher: 'Jeder Stop. Der Eiswagen hat auch Dosenbier.' },
  holz: { name: 'Holz', woher: 'Jeder Fang von Hildegard. Sie hat den Garten.' },
  ps3: { name: 'PS3-Teile', woher: 'Jeder Fang von Micha.' },
  birne: { name: 'Glühbirnen', woher: 'Jeder Arenasieg, egal wo und wann.' },
  flicken: { name: 'Flicken', woher: 'Jeder Fang von Viktor. Er hat sie alle durchgesessen.' },
  kohle: { name: 'Kohle', woher: 'Jeder Fang von Christian und jeder Sieg am Grillplatz der Rubberts.' },
};
export const QUELLE = {
  stop: { dosen: 1 },
  fang: { hildegard: 'holz', micha: 'ps3', viktor: 'flicken', christian: 'kohle' },
  jeFang: { normal: 2, selten: 3, episch: 4, legendaer: 6 },
  arena: { birne: 4 }, grillplatz: { kohle: 4 },
  kiste: 3,                       // eine Materialkiste (Inventar „material“ aus den Missionen) = so viel von jedem Material
  selten: ['episch', 'legendaer'], // seltene Teile kommen nur von epischen und legendären Fängen
};

// Die sechs Stücke. mission = Wochen-Mission, die den Bauplan freischaltet; ab = ihr Termin (vorher ist das Stück nirgends zu sehen);
// mat = [Haupt-, Zweit-, Drittmaterial]; teile = seltenes Teil für Stufe 2 und 3; pflege.art = Spielhandlung, die pflegt
// (stop = einen Stop drehen, fang = einen Rüther fangen); tage = ohne Pflege fällt das Stück nach so vielen Tagen eine Stufe.
export const STUECKE = {
  pavillon: { name: 'Pavillon', mission: 'm06-woche1', ab: '2027-06-01', auftrag: 'Grillkohle', mat: ['holz', 'flicken', 'dosen'],
    stufen: ['Gestänge', 'Mit Plane', 'Mit Seitenwänden und Lampions'], teile: ['Zeltheringe von der Mosel', 'Aufbauanleitung, nie gelesen'], tage: 3,
    pflege: { art: 'fang', face: 'viktor', text: 'Viktor sitzt im Pavillon. Der muss gelüftet werden.', gut: 'Pavillon gelüftet.' } },
  grill: { name: 'Grill', mission: 'm06-woche1', ab: '2027-06-01', auftrag: 'Grillkohle', mat: ['kohle', 'dosen', 'holz'],
    stufen: ['Dreibein', 'Kugelgrill', 'Gemauert, mit Schwenkrost'], teile: ['Gusseisen-Rost', 'Hildegards Würstchenzange'], tage: 3,
    pflege: { art: 'fang', face: 'christian', text: 'Christian hat mit Dosenbier nachgezündet. Der Rost klebt.', gut: 'Rost geschrubbt.' } },
  becken: { name: 'Planschbecken', mission: 'm06-woche2', ab: '2027-06-08', auftrag: 'Das Planschbecken', mat: ['flicken', 'ps3', 'dosen'],
    stufen: ['Aufgeblasen', 'Mit PS3-Lüfter als Pumpe', 'Mit Rutsche'], teile: ['PS3-Lüfter, läuft noch', 'Rutsche vom Sperrmüll'], tage: 2,
    pflege: { art: 'stop', face: 'micha', text: 'Das Planschbecken verliert Luft.', gut: 'Planschbecken aufgepumpt.' } },
  dj: { name: 'DJ-Pult', mission: 'm06-woche2', ab: '2027-06-08', auftrag: 'Das Planschbecken', mat: ['ps3', 'birne', 'dosen'],
    stufen: ['PS3 auf einem Hocker', 'PS3 als Plattenspieler', 'Pult mit Boxen'], teile: ['Controller ohne Stick-Drift', 'PS3 Phat mit Originalverpackung'], tage: 3,
    pflege: { art: 'fang', face: 'micha', text: 'Die PS3 blinkt gelb. Micha will sie föhnen.', gut: 'PS3 entstaubt. Sie läuft wieder.' } },
  bierwagen: { name: 'Bierwagen', mission: 'm06-woche3', ab: '2027-06-15', auftrag: 'Die Rubberts kommen', mat: ['dosen', 'holz', 'birne'],
    stufen: ['Bierbank mit Kasten', 'Theke mit Zapfhahn', 'Ganzer Bierwagen'], teile: ['Zapfhahn', 'Kühlaggregat'], tage: 3,
    pflege: { art: 'stop', face: 'ramona', text: 'Ramona hat die Vorräte im Bierwagen leer gegessen.', gut: 'Bierwagen aufgefüllt.' } },
  lichterkette: { name: 'Lichterkette', mission: 'm06-woche4', ab: '2027-06-22', auftrag: 'Mückenabwehr', mat: ['birne', 'holz', 'flicken'],
    stufen: ['Eine Kette', 'Quer über den Platz', 'Mit Discokugel'], teile: ['Verlängerungskabel, 50 Meter', 'Discokugel'], tage: 3,
    pflege: { art: 'stop', face: 'hildegard', text: 'Die halbe Lichterkette ist locker. Hildegard hat es gesehen.', gut: 'Birnen festgedreht.' } },
};
export const IDS = Object.keys(STUECKE);
export const STUFEN_GESAMT = IDS.length * STUFEN_MAX;
// Menge je Stufe für [Haupt-, Zweit-, Drittmaterial]: Stufe 2 und 3 brauchen deutlich mehr
const MENGE = [[5, 3, 2], [12, 8, 5], [25, 15, 10]];
export const teilId = (s, lv) => `${s}${lv}`;                       // 'dj3' = PS3 Phat mit Originalverpackung
export const TEILE = Object.fromEntries(IDS.flatMap(s => [2, 3].map(lv => [teilId(s, lv), { stueck: s, lv, name: STUECKE[s].teile[lv - 2] }])));
const SORTEN = [...Object.keys(MATERIAL), ...Object.keys(TEILE)];
export const lagerName = k => MATERIAL[k]?.name || TEILE[k]?.name || k;
export const PUNKTE = { material: 1, teil: 10, pflege: 3 };
export const PASSIV = { 2: 40, 3: 100 };   // Sats am Tag je Stück, erst ab Stufe 2
const FAELLIG = 0.75;                      // unter 75 % Zustand ist Pflege fällig

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min; };
const own = (o, k) => Object.hasOwn(o, k);
const WER = /^[\w-]{1,64}$/;

// Lager (eigenes oder gemeinsames) bereinigen: nur bekannte Sorten, ganze Zahlen, nichts Leeres
export function ladeLager(raw, max = LAGER_MAX) {
  const out = {};
  if (plain(raw)) for (const k of SORTEN) { const n = own(raw, k) ? int(raw[k], 0, max) : 0; if (n > 0) out[k] = n; }
  return out;
}
// Fach bereinigen (state.json beim Laden, Spielstand ohne Online-Welt). Kaputtes fällt weg, der Rest bleibt
export function ladeFach(raw) {
  const r = plain(raw) ? raw : {}, st = {}, von = {};
  for (const s of IDS) {
    const p = plain(r.st) && own(r.st, s) && plain(r.st[s]) ? r.st[s] : null;
    if (!p) continue;
    const lv = int(p.lv, 0, STUFEN_MAX), top = Math.max(lv, int(p.top, 0, STUFEN_MAX));
    if (top > 0) st[s] = { lv, top, t: int(p.t, 0, 1e14) };
  }
  for (const [id, n] of Object.entries(plain(r.von) ? r.von : {}).slice(0, 16)) if (WER.test(id) && int(n, 0, 1e7) > 0) von[id] = int(n, 0, 1e7);
  return { lager: ladeLager(r.lager), st, von };
}

// Nachricht bereinigen: { m: { sorte: n } (Material abliefern), b: 'grill' (eine Stufe bauen), p: 'becken' (pflegen) }
export function cleanAkt(d) {
  if (!plain(d)) return null;
  const out = {}, m = {};
  if (plain(d.m)) for (const k of SORTEN) { const n = own(d.m, k) ? int(d.m[k], 0, own(TEILE, k) ? 2 : 200) : 0; if (n > 0) m[k] = n; }
  if (Object.keys(m).length) out.m = m;
  if (typeof d.b === 'string' && own(STUECKE, d.b)) out.b = d.b;
  if (typeof d.p === 'string' && own(STUECKE, d.p)) out.p = d.p;
  return Object.keys(out).length ? out : null;
}

// Was die nächste Stufe kostet: { material: n, …, teil: 1 }. Das seltene Teil nur, wenn das Stück die Stufe noch nie hatte
export function kosten(s, lv, top = 0) {
  const S = STUECKE[s], out = {};
  if (!S || lv < 1 || lv > STUFEN_MAX) return null;
  S.mat.forEach((k, i) => { out[k] = MENGE[lv - 1][i]; });
  if (lv >= 2 && top < lv) out[teilId(s, lv)] = 1;
  return out;
}
export const reicht = (lager, preis) => Object.entries(preis).every(([k, n]) => (lager[k] || 0) >= n);
export const plus = (a, b) => { const out = { ...a }; for (const [k, n] of Object.entries(b || {})) out[k] = (out[k] || 0) + n; return out; };

const frist = s => STUECKE[s].tage * 24 * H;
// Verfall bis t nachrechnen: Ohne Pflege fällt ein Stück nach seiner Frist eine Stufe, dann läuft die Frist neu
export function verfall(F, t) {
  for (const s of IDS) {
    const p = F.st?.[s], f = frist(s);
    while (p && p.lv > 0 && t - p.t >= f) { p.lv -= 1; p.t += f; }
  }
  return F;
}
// Eine Aktion anwenden (ändert F). d ist bereinigt (cleanAkt). Jede Nachricht wirkt genau einmal (js/online-merge.js)
export function anwenden(F, { id, t, d }) {
  F.lager ||= {}; F.st ||= {}; F.von ||= {};
  verfall(F, t);
  const punkte = n => { if (n > 0 && WER.test(id)) F.von[id] = (F.von[id] || 0) + n; };
  for (const [k, n] of Object.entries(d.m || {})) {
    const rein = Math.min(n, LAGER_MAX - (F.lager[k] || 0));
    if (rein > 0) { F.lager[k] = (F.lager[k] || 0) + rein; punkte(rein * (own(TEILE, k) ? PUNKTE.teil : PUNKTE.material)); }
  }
  if (d.b) {
    const p = F.st[d.b] || { lv: 0, top: 0, t: 0 }, preis = kosten(d.b, p.lv + 1, p.top);
    if (preis && reicht(F.lager, preis)) {
      for (const [k, n] of Object.entries(preis)) { F.lager[k] -= n; if (!F.lager[k]) delete F.lager[k]; }
      F.st[d.b] = { lv: p.lv + 1, top: Math.max(p.top, p.lv + 1), t };
    }
  }
  if (d.p) { const p = F.st[d.p]; if (p?.lv > 0 && t - p.t > (1 - FAELLIG) * frist(d.p)) { p.t = t; punkte(PUNKTE.pflege); } } // nur wenn fällig
  return F;
}
// Die Nachrichtenart für welt.js online.kinds
export const KIND = { clean: cleanAkt, apply: anwenden, load: ladeFach };

// ---------- Sicht: der Stand jetzt ----------
// Stand zum Zeitpunkt t (Kopie, Verfall nachgerechnet)
export const stand = (roh, t) => verfall(ladeFach(roh), t);
export const stufe = (S, s) => S.st[s]?.lv || 0;
export const stufen = S => IDS.reduce((n, s) => n + stufe(S, s), 0);
export const voll = S => IDS.every(s => stufe(S, s) === STUFEN_MAX);
// Zustand 0…1 (1 = frisch gepflegt, 0 = fällt gleich eine Stufe)
export const zustand = (S, s, t) => { const p = S.st[s]; return p?.lv > 0 ? Math.max(0, Math.min(1, 1 - (t - p.t) / frist(s))) : 0; };
export const faellig = (S, s, t) => stufe(S, s) > 0 && zustand(S, s, t) < FAELLIG;
// Das Stück, das die Pflege am nötigsten hat (art: nur Stücke mit dieser Spielhandlung; ohne = egal)
export function pflegefall(S, t, art = null, ausser = new Set()) {
  return IDS.filter(s => faellig(S, s, t) && (!art || STUECKE[s].pflege.art === art) && !ausser.has(s)).sort((a, b) => zustand(S, a, t) - zustand(S, b, t))[0] || null;
}
export const sichtbar = (s, t) => +t >= von(STUECKE[s].ab);
// Welches seltene Teil ein epischer oder legendärer Fang bringt: das nächste, das der Schanze fehlt (niedrige Stufe zuerst, eigene
// Baupläne zuerst), nur für Stücke aus erlaubt (die es schon zu sehen gibt). null = keines fehlt.
export function naechstesTeil(S, eigenes = {}, plaene = IDS, erlaubt = IDS) {
  const fehlt = Object.keys(TEILE).filter(k => { const T = TEILE[k]; return erlaubt.includes(T.stueck) && (S.st[T.stueck]?.top || 0) < T.lv && !(S.lager[k] > 0) && !(eigenes[k] > 0); });
  const rang = k => TEILE[k].lv * 10 + (plaene.includes(TEILE[k].stueck) ? 0 : 5);
  return fehlt.sort((a, b) => rang(a) - rang(b))[0] || null;
}
// Beitrags-Rangliste: wer vorne liegt, ist Bauleiter, der andere Handlanger. Bei Gleichstand gibt es keinen Bauleiter
export function rang(S, namen = {}) {
  const rows = Object.entries(S.von).map(([id, punkte]) => ({ id, name: namen[id] || '?', punkte })).sort((a, b) => b.punkte - a.punkte);
  const vorn = rows.length && (rows.length === 1 || rows[0].punkte > rows[1].punkte) ? rows[0].id : null;
  return rows.map(r => ({ ...r, titel: r.id === vorn ? 'Bauleiter' : 'Handlanger' }));
}
export const passiv = S => IDS.reduce((n, s) => n + (PASSIV[stufe(S, s)] || 0), 0);
// Das Finale skaliert mit der gemeinsamen Schanze: Sats je Stufe, eine Super-Münze je Stück auf Stufe 3, längeres Feuerwerk
export function finale(S) {
  const n = stufen(S);
  return { stufen: n, sats: n * 1000, coins: IDS.filter(s => stufe(S, s) === STUFEN_MAX).length, raketen: Math.min(40, 8 + 2 * n) };
}
