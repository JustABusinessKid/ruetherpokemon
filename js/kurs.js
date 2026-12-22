// Echter BTC-Kurs (Jahr 2027, Variante A). Rein, ohne DOM und ohne Importe. Nur die GitHub Action (tools/online-sync.mjs) ruft einen
// Ticker ab (Kraken, öffentlich, ohne Schlüssel) und schreibt den Stand nach state.json (Feld kurs). Das Spiel liest ihn nur aus der
// Online-Welt (js/online.js kurs()) und macht nie einen eigenen Abruf. Ohne Stand oder mit veraltetem Stand liefert kursInfo() null:
// dann gibt es keinen Kurs, keine Effekte und keinen Ticker.
// Stand: { v: 1, t (ms des letzten Abrufs), eur (letzter Kurs), days: { 'JJJJ-MM-TT': letzter Kurs des Tages }, ath (höchster je
// gesehener Kurs in EUR), athTag (Tag des letzten neuen Allzeithochs, '' = keins seit Beginn) }
export const KURS_AB = '2027-01-01';      // ab hier ist der Kurs im Spiel sichtbar; gesammelt wird schon vorher
export const KURS_JEDE_MS = 30 * 60_000;  // die Action fragt höchstens so oft (jeder neue Stand ist ein Commit auf online-data)
export const KURS_ALT_MS = 36 * 3600_000; // älter = Ticker ausgefallen: das Spiel tut, als gäbe es keinen Kurs
export const KURS_TAGE = 400;             // so viele Tage Verlauf bleiben in state.json
export const ATH_NAME = 'Bitcoin';        // Absender der Feed-Meldung zum Allzeithoch
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const geld = v => (Number.isFinite(+v) && +v > 0 && +v < 1e9 ? Math.round(+v * 100) / 100 : 0);
// Tag in fester Zeit UTC+1 (wie beim Wichteln), damit Action und Geräte gleich zählen
export const kursTag = t => new Date(+t + 3_600_000).toISOString().slice(0, 10);
const vorher = tag => kursTag(Date.parse(`${tag}T12:00:00Z`) - 86_400_000);
export const eur = n => `${Math.round(n).toLocaleString('de-DE')} €`;

// Stand aus state.json prüfen (kaputte Felder fallen weg), null = kein brauchbarer Stand
export function cleanKurs(raw) {
  if (!raw || typeof raw !== 'object' || !geld(raw.eur) || !(Number.isFinite(+raw.t) && +raw.t > 0)) return null;
  const days = Object.fromEntries(Object.entries(raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days) ? raw.days : {})
    .filter(([k, v]) => TAG.test(k) && geld(v)).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-KURS_TAGE).map(([k, v]) => [k, geld(v)]));
  return { v: 1, t: +raw.t, eur: geld(raw.eur), days, ath: Math.max(geld(raw.ath), geld(raw.eur), ...Object.values(days)), athTag: TAG.test(raw.athTag) ? raw.athTag : '' };
}

// ---------- Abruf (nur die Action) ----------
const KRAKEN = 'https://api.kraken.com/0/public';
async function kraken(fetchFn, path) {
  const res = await fetchFn(`${KRAKEN}/${path}`, { signal: globalThis.AbortSignal?.timeout?.(8000) });
  if (!res.ok) throw new Error(`Ticker antwortet ${res.status}`);
  const j = await res.json();
  if (j?.error?.length) throw new Error(`Ticker: ${String(j.error[0]).slice(0, 60)}`);
  const first = Object.entries(j?.result || {}).find(([k]) => k !== 'last')?.[1];
  if (!first) throw new Error('Ticker: leere Antwort');
  return first;
}
// Kurs holen: { eur, tage?: { tag: Schlusskurs }, hoch?: höchster Kurs aller Zeiten }. voll = dazu Tageskerzen (Lücken im Verlauf
// füllen: bis zu 720 Tage zurück) und Wochenkerzen (Allzeithoch seit 2013). Wirft bei jedem Fehler; der Aufrufer behält dann den alten Stand.
export async function holeKurs(fetchFn = globalThis.fetch, { voll = false } = {}) {
  const out = { eur: geld((await kraken(fetchFn, 'Ticker?pair=XBTEUR'))?.c?.[0]) };
  if (!out.eur) throw new Error('Ticker: kein Kurs');
  if (!voll) return out;
  const candles = async interval => { const c = await kraken(fetchFn, `OHLC?pair=XBTEUR&interval=${interval}`); if (!Array.isArray(c)) throw new Error('Ticker: keine Kerzen'); return c; };
  out.tage = Object.fromEntries((await candles(1440)).map(c => [kursTag(c[0] * 1000 + 43_200_000), geld(c[4])]).filter(([, v]) => v));
  out.hoch = Math.max(0, ...(await candles(10080)).map(c => geld(c[2])));
  return out;
}

// Neuen Kurs in den Stand übernehmen. Liefert { kurs, ath }: ath = heute zum ersten Mal ein neues Allzeithoch (dann schreibt die Action
// eine Feed-Meldung). tage füllt nur Lücken vergangener Tage, heute zählt immer der frische Kurs.
export function kursSchritt(alt, { eur: e, tage = null, hoch = 0 }, now = Date.now()) {
  const k = cleanKurs(alt) || { v: 1, t: 0, eur: 0, days: {}, ath: 0, athTag: '' }, tag = kursTag(now), neu = geld(e);
  if (!neu) return { kurs: cleanKurs(alt), ath: false };
  const days = { ...k.days };
  for (const [d, v] of Object.entries(tage || {})) if (TAG.test(d) && d < tag && !days[d] && geld(v)) days[d] = geld(v);
  days[tag] = neu;
  const seed = !k.ath; // erster Lauf: das bisherige Hoch ist bekannt, aber kein Ereignis
  const top = Math.max(k.ath, geld(hoch), ...Object.entries(days).filter(([d]) => d < tag).map(([, v]) => v));
  const ath = !seed && neu > top && k.athTag !== tag;
  return { kurs: cleanKurs({ v: 1, t: now, eur: neu, days, ath: Math.max(top, neu), athTag: neu > top && !seed ? tag : k.athTag }), ath };
}
// Braucht die Action einen neuen Abruf? voll = Verlauf hat eine Lücke oder das Allzeithoch fehlt noch
export function kursFaellig(alt, now = Date.now()) {
  const k = cleanKurs(alt);
  if (!k) return { jetzt: true, voll: true };
  return { jetzt: now - k.t >= KURS_JEDE_MS || kursTag(now) !== kursTag(k.t), voll: !k.days[vorher(kursTag(now))] };
}
// Feed-Meldung zum Allzeithoch (die Action hängt sie an state.events; je Tag höchstens eine, m ist ihr Schlüssel)
export const athEvent = (kurs, now = Date.now()) => ({ at: now, nickname: ATH_NAME, kind: 'achievement', text: `meldet ein neues Allzeithoch: ${eur(kurs.eur)}. Sats-Regen für alle!`, m: `ath-${kursTag(now)}` });

// ---------- Sicht des Spiels ----------
// null = kein Kurs (kein Stand, vor KURS_AB, Stand älter als KURS_ALT_MS). Sonst:
// { eur (Tageskurs), t, tag, vortag (Schluss des Vortags), change (Prozent zum Vortag), gruen, rot, rabatt (Prozent Shop-Rabatt ab −10 %,
//   sonst 0), ath (heute neues Allzeithoch), athEur, start (Kurs vom 1.1. dieses Jahres bzw. erster bekannter danach), seitStart (Prozent
//   seit dem 1.1.), verlauf: [{ tag, eur, change }] (älteste zuerst), amTag(tag) → Kurs | null, steigt(tag) → true | false | null (kein Wert) }
export function kursInfo(raw, now = Date.now(), ab = KURS_AB) {
  const k = cleanKurs(raw), tag = kursTag(now);
  if (!k || tag < ab || +now - k.t > KURS_ALT_MS || +now < k.t - KURS_ALT_MS) return null;
  const tage = Object.keys(k.days), pct = (a, b) => (a && b ? Math.round((a / b - 1) * 10_000) / 100 : 0);
  const amTag = d => k.days[d] ?? null, davor = d => { const p = tage.filter(x => x < d).pop(); return p ? k.days[p] : null; };
  const heute = k.days[tag] ?? k.eur, vortag = davor(tag) ?? heute, change = pct(heute, vortag);
  const jahr = `${tag.slice(0, 4)}-01-01`, start = k.days[jahr] ?? k.days[tage.find(d => d >= jahr)] ?? heute;
  return {
    eur: heute, t: k.t, tag, vortag, change, gruen: change > 0, rot: change < 0, rabatt: change <= -10 ? Math.min(30, Math.round(-change)) : 0,
    ath: k.athTag === tag, athEur: k.ath, start, seitStart: pct(heute, start),
    verlauf: tage.map(d => ({ tag: d, eur: k.days[d], change: pct(k.days[d], davor(d) ?? k.days[d]) })),
    amTag, steigt: d => (amTag(d) == null || davor(d) == null ? null : amTag(d) > davor(d)),
  };
}
