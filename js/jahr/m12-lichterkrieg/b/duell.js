// Lichterkrieg mit den Rubberts: System „Lichterduell“, nur Rechnen (ohne DOM, ohne Spielstand). Agent B.
// Plan (docs/jahr/m12-lichterkrieg-plan.md, Nummer 3): Beide Spieler schmücken gemeinsam Hildegards Haus über die Online-Welt. Deko gibt
// es nur durch Fänge, Stops und Siege. Die Rubberts legen jeden Tag nach, je aktiver beide Spieler, desto mehr. Jeden Abend um 18 Uhr
// ist Lichtwertung. Wer am 23.12. vorne liegt, behält die Deko. Am 2.1. kommt die Stromrechnung, je nach Zahl der Lichter.
// Alle Zahlen stehen hier; der Plan nennt keine, sie sind eine Entscheidung von Agent B (docs/jahr/m12-lichterkrieg-b.md).
//
// Das Haus ist EIN Fach: { sum: { deko: n }, von: { spieler: { deko: n } }, tage: { lichtertag: Lichter } }.
//   sum = was hängt, von = Beitrag je Spieler, tage = Lichter, die beide Spieler an diesem Lichtertag aufgehängt haben.
// Dieselbe Rechnung läuft an zwei Stellen: online als Nachrichtenart m12-licht (anwenden = apply, auch in der GitHub Action) und ohne
// Online-Welt auf dem Fach im eigenen Spielstand. Die Rubberts stehen nirgends: Ihr Stand ergibt sich allein aus tage (rubberts()),
// darum sehen beide Spieler und jede spätere Rechnung dasselbe, auch die Wertung eines Abends, an dem niemand das Spiel offen hatte.
//
// Zeit: feste deutsche Winterzeit UTC+1 (wie beim Wichteln), damit Geräte und Action unabhängig von ihrer Zeitzone gleich zählen.
// Ein Lichtertag endet mit der Wertung um 18 Uhr: ltag(t) ist der Tag, dessen Wertung als Nächstes kommt.

export const ART = 'm12-licht';
const H = 3_600_000, TAG = 24 * H;
export const START = Date.UTC(2027, 10, 27, 23);   // 28.11.2027, 0 Uhr (1. Advent)
export const ENDE = Date.UTC(2027, 11, 23, 17);    // 23.12.2027, 18 Uhr: letzte Wertung, danach wird nichts mehr aufgehängt
export const KARENZ = 10 * 60_000;                 // so lange nach der letzten Wertung dürfen Nachrichten vom Bus noch eintreffen
export const ltag = t => Math.floor((t + 7 * H) / TAG);
export const L0 = ltag(START), L1 = ltag(ENDE - 1); // erste (28.11.) und letzte Wertung (23.12.)
export const laeuft = t => t >= START && t < ENDE;
export const datumOf = d => { const x = new Date(d * TAG); return `${x.getUTCDate()}.${x.getUTCMonth() + 1}.`; };

// Deko: lichter = so viel zählt ein Stück, max = so viele trägt eine Nachricht höchstens
export const DEKO = {
  kette: { name: 'Lichterkette', viele: 'Lichterketten', lichter: 10, max: 99, woher: 'Jeder Stop bringt eine.' },
  rentier: { name: 'Rentier', viele: 'Rentiere', lichter: 25, max: 40, woher: 'Jeder dritte Fang bringt eins.' },
  stern: { name: 'Stern', viele: 'Sterne', lichter: 50, max: 20, woher: 'Jeder Arenasieg bringt einen. Im Vorgarten Rubbert sind es zwei.' },
};
export const IDS = Object.keys(DEKO);
// Quellen, nie für Sats: jeder Stop eine Kette, jeder 3. Fang ein Rentier, jeder Arenasieg ein Stern (Vorgarten Rubbert: zwei),
// eine Deko-Kiste aus den Missionen (Inventar „deko“ von Agent A) = kiste
export const QUELLE = { stop: { kette: 1 }, fang: 3, sieg: 1, vorgarten: 2, kiste: { kette: 3, rentier: 1, stern: 1 } };
const SUM_MAX = 9999, LAGER_MAX = 9999;

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min; };
const own = (o, k) => Object.hasOwn(o, k);
const WER = /^[\w-]{1,64}$/;

// { kette, rentier, stern } aus irgendetwas: nur die drei Sorten, ganze Zahlen
export const stuecke = (raw, max = LAGER_MAX) => Object.fromEntries(IDS.map(k => [k, plain(raw) && own(raw, k) ? int(raw[k], 0, max) : 0]));
export const lichter = m => IDS.reduce((n, k) => n + (m?.[k] || 0) * DEKO[k].lichter, 0);
export const plus = (a, b, max = LAGER_MAX) => Object.fromEntries(IDS.map(k => [k, Math.min(max, (a?.[k] || 0) + (b?.[k] || 0))]));
export const zeile = m => IDS.filter(k => m?.[k] > 0).map(k => `${m[k]} ${m[k] === 1 ? DEKO[k].name : DEKO[k].viele}`).join(', ');

// Fach bereinigen (state.json beim Laden, Spielstand ohne Online-Welt). Kaputtes fällt weg, der Rest bleibt
export function ladeFach(raw) {
  const r = plain(raw) ? raw : {}, von = {}, tage = {};
  for (const [id, m] of Object.entries(plain(r.von) ? r.von : {}).slice(0, 16)) if (WER.test(id) && lichter(stuecke(m, SUM_MAX)) > 0) von[id] = stuecke(m, SUM_MAX);
  for (let d = L0; d <= L1; d++) { const n = plain(r.tage) && own(r.tage, d) ? int(r.tage[d], 0, 1e6) : 0; if (n > 0) tage[d] = n; }
  return { sum: stuecke(r.sum, SUM_MAX), von, tage };
}
// Nachricht bereinigen: { kette: n, rentier: n, stern: n } = so viele Stücke hängt der Absender auf
export function cleanAkt(d) {
  if (!plain(d)) return null;
  const out = {};
  for (const k of IDS) { const n = own(d, k) ? int(d[k], 0, DEKO[k].max) : 0; if (n > 0) out[k] = n; }
  return Object.keys(out).length ? out : null;
}
// Eine Nachricht anwenden (ändert F). d ist bereinigt (cleanAkt), t = Zeit des Absenders, tm = Zeit des Busses in Sekunden (fehlt bei
// der eigenen, gerade gesendeten Nachricht und ohne Online-Welt). Gezählt wird nur im Duell: ab dem 28.11., bis zur Wertung am 23.12.
// um 18 Uhr. Eine danach gesendete, rückdatierte Nachricht ändert das Ergebnis nicht mehr.
export function anwenden(F, { id, t, d, tm }) {
  if (!laeuft(t) || (tm && tm * 1000 >= ENDE + KARENZ)) return F;
  F.sum ||= {}; F.von ||= {}; F.tage ||= {};
  let neu = 0;
  for (const k of IDS) {
    const n = Math.min(d[k] || 0, SUM_MAX - (F.sum[k] || 0));
    if (n <= 0) continue;
    F.sum[k] = (F.sum[k] || 0) + n;
    if (WER.test(id)) { const mine = (F.von[id] ||= {}); mine[k] = (mine[k] || 0) + n; }
    neu += n * DEKO[k].lichter;
  }
  if (neu) F.tage[ltag(t)] = (F.tage[ltag(t)] || 0) + neu;
  return F;
}
// Die Nachrichtenart für welt.js online.kinds
export const KIND = { clean: cleanAkt, apply: anwenden, load: ladeFach };

// ---------- Die Rubberts ----------
// Jeden Lichtertag legen sie nach: einen festen Grundstock und dazu einen Anteil dessen, was beide Spieler an diesem Tag aufgehängt
// haben. Wer nichts tut, fällt jeden Tag um den Grundstock zurück; wer viel aufhängt, bekommt viel Gegenwehr. Vorn liegt Hildegards
// Haus nur, wenn im Schnitt mehr als grund / (1 − anteil) Lichter am Tag dazukommen (150), über alle 26 Wertungen 3.900.
export const RUBBERT = { grund: 60, anteil: 0.6 };
export const nach = a => RUBBERT.grund + Math.floor(RUBBERT.anteil * a);
// Ihre Stufe des Tages richtet sich nach der Aktivität beider Spieler (ab = Lichter, die an diesem Lichtertag aufgehängt wurden)
export const STUFEN = [
  { ab: 0, name: 'Eine Kette im Fenster' }, { ab: 50, name: 'Der Balkon blinkt' }, { ab: 150, name: 'Rentier auf dem Dach' },
  { ab: 300, name: 'Laser an der Hauswand' }, { ab: 500, name: 'Sichtbar aus dem All' },
];
export const stufe = a => STUFEN.filter(s => a >= s.ab).length;

// Stand zur Wertung des Lichtertags d: h = Lichter an Hildegards Haus, r = Lichter der Rubberts, vorn = 'h' | 'r' | 'g' (gleich),
// heute = an diesem Lichtertag aufgehängt, nach/stufe = was die Rubberts dafür nachlegen. Für den laufenden Tag: d = ltag(jetzt).
export function stand(F, d) {
  const bis = Math.min(d, L1), tage = F?.tage || {};
  let h = 0, r = 0;
  for (let i = L0; i <= bis; i++) { const a = tage[i] || 0; h += a; r += nach(a); }
  const heute = bis >= L0 ? tage[bis] || 0 : 0;
  return { tag: bis, h, r, vorn: h > r ? 'h' : h < r ? 'r' : 'g', heute, nach: bis >= L0 ? nach(heute) : 0, stufe: stufe(heute) };
}
// Ergebnis des Lichterkriegs (Wertung vom 23.12.): Hildegards Haus gewinnt nur, wenn es vorne liegt
export const ergebnis = F => { const w = stand(F, L1); return { h: w.h, r: w.r, sieger: w.vorn === 'h' ? 'h' : 'r' }; };
// Die letzten n Wertungen bis zum Lichtertag d, neueste zuerst
export const verlauf = (F, d, n = 5) => { const out = []; for (let i = Math.min(d, L1); i >= L0 && out.length < n; i--) out.push(stand(F, i)); return out; };
// Bild des Hauses: Stufe 0 (dunkel) bis 5 nach der Zahl der Lichter
export const HAUS = [1, 500, 1500, 2700, 3900];
export const hausStufe = n => HAUS.filter(x => n >= x).length;
// Beitrag je Spieler in Lichtern, absteigend: [{ id, name, lichter }]
export const rang = (F, namen = {}) => Object.entries(F?.von || {}).map(([id, m]) => ({ id, name: namen[id] || '?', lichter: lichter(m) })).sort((a, b) => b.lichter - a.lichter);

// ---------- Stromrechnung am 2.1. ----------
// Jeder zahlt für die Lichter, die er selbst aufgehängt hat. Stefans Steuerbescheide lassen sich absetzen.
export const STROM = { ab: '2028-01-02', jeLicht: 1, jeBescheid: 50, bescheid: 24 };
export function rechnung(eigen, bescheide = 0) {
  const n = lichter(eigen), brutto = n * STROM.jeLicht, absetzbar = Math.min(brutto, bescheide * STROM.jeBescheid);
  return { lichter: n, brutto, absetzbar, sats: brutto - absetzbar };
}

// ---------- Eigener Teil im Spielstand (save.jahr['m12-lichterkrieg'].sys) ----------
//   auftakt   die Rubberts sind eingezogen (Szene gesehen)      netz      dieser Stand hat das Haus der Online-Welt gesehen
//   lager     eigene Deko, noch nicht aufgehängt                eigen     selbst aufgehängt (Stromrechnung, Rüther Wrapped)
//   faenge    Fänge im Duell (jeder dritte ein Rentier)         bescheide Steuerbescheide von Stefan
//   lokal     das Haus ohne Online-Welt (gleiche Form wie das Fach m12-licht)
//   gewertet  letzter Lichtertag, dessen Wertung gezeigt wurde  ende      { h, r, sieger } = Ergebnis vom 23.12. | null
//   rechnung  { lichter, sats, bezahlt } = Stromrechnung vom 2.1. | null
export function clean(raw) {
  const r = plain(raw) ? raw : {}, e = plain(r.ende) ? r.ende : null, q = plain(r.rechnung) ? r.rechnung : null;
  return {
    auftakt: r.auftakt === true, netz: r.netz === true,
    lager: stuecke(r.lager), eigen: stuecke(r.eigen, 99_999), faenge: int(r.faenge, 0, 1e6), bescheide: int(r.bescheide, 0, 999),
    lokal: ladeFach(r.lokal), gewertet: int(r.gewertet, 0, L1),
    ende: e && (e.sieger === 'h' || e.sieger === 'r') ? { h: int(e.h, 0, 1e7), r: int(e.r, 0, 1e7), sieger: e.sieger } : null,
    rechnung: q ? { lichter: int(q.lichter, 0, 1e7), sats: int(q.sats, 0, 1e9), bezahlt: int(q.bezahlt, 0, 1e9) } : null,
  };
}
