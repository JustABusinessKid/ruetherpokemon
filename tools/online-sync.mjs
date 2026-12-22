// GitHub Action (online-sync.yml): ntfy-Nachrichten seit lastMsgTime in state.json (Branch online-data) mergen.
// Gleiches Modul wie der Client. Aufruf: node tools/online-sync.mjs <pfad/state.json> [--check]
// --check: nichts schreiben, nur prüfen, ob Nachrichten schon zu lange ungemergt auf dem Bus liegen (Exit 1 = Mail).
// Env zum Testen: ONLINE_TOPIC=ruether-go-test-… ONLINE_BUS=https://ntfy.sh
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ONLINE } from '../js/data.js';
import { loadState, merge, readBus, busUrl, FEED_MAX } from '../js/online-merge.js';
import { holeKurs, kursSchritt, kursFaellig, athEvent, KURS_AB, kursTag } from '../js/kurs.js';
import '../js/jahr/index.js'; // Jahr 2027: hängt die Monate ein (ihre Nachrichtenarten, sync-Felder und Arenen), sonst verwürfe der Merge sie
import '../js/ibiza/index.js'; // Ibiza-Welt: Online-Arten der Pakete („Liege frei!“)

const SEED = new URL('../online/state.seed.json', import.meta.url);
// ntfy hält Nachrichten 12 h. Liegt die älteste ungemergte länger als 10 h dort, steht die Kette (bald gehen Nachrichten verloren).
export const STALE_MS = 10 * 3600_000;

// changed = state.json geschrieben; lagMs = Alter der ältesten Bus-Nachricht, die der Stand noch nicht kannte (0 = keine)
// Jahr 2027: echter BTC-Kurs (Variante A). Höchstens alle KURS_JEDE_MS ein Abruf beim Ticker (Kraken, ohne Schlüssel), der Stand steht
// danach in state.kurs. Fällt der Ticker aus, bleibt der alte Stand stehen (das Spiel blendet ihn nach KURS_ALT_MS aus) und der Merge
// der Nachrichten läuft normal weiter. Ein neues Allzeithoch ab KURS_AB schreibt einmal am Tag eine Feed-Meldung.
// kurs = Abruf-Funktion ({ voll }) → { eur, tage, hoch } (Tests geben eine eigene, ohne Netz); der Lauf der Action nimmt krakenKurs
export const krakenKurs = opt => holeKurs(globalThis.fetch, opt);
export async function kursUpdate(state, { now = Date.now(), kurs = krakenKurs } = {}) {
  const due = kursFaellig(state.kurs, now);
  if (!kurs || !due.jetzt) return { state, kurs: 'alt' };
  let neu;
  try { neu = await kurs({ voll: due.voll }); } catch (e) { return { state, kurs: 'fehler', error: e?.message || String(e) }; }
  const r = kursSchritt(state.kurs, neu || {}, now);
  if (!r.kurs) return { state, kurs: 'fehler', error: 'kein Kurs' };
  const out = { ...state, kurs: r.kurs };
  if (r.ath && kursTag(now) >= KURS_AB) { const e = athEvent(r.kurs, now); if (!out.events.some(x => x.m === e.m)) out.events = [e, ...out.events].sort((a, b) => b.at - a.at).slice(0, FEED_MAX); }
  return { state: out, kurs: r.ath ? 'ath' : 'neu' };
}

export async function runSync({ statePath, seedPath = SEED, bus = ONLINE.bus, topic = ONLINE.topic, now = Date.now(), write = true, kurs = null }) {
  let raw = await readFile(statePath, 'utf8').catch(() => null);
  if (raw == null) raw = await readFile(seedPath, 'utf8'); // erster Lauf: Startstand aus der alten Higgsfield-Welt
  let state;
  try { state = loadState(JSON.parse(raw || '{}')); } catch { state = loadState(null); } // leere Datei = Zurücksetzen
  const res = await fetch(busUrl({ bus, topic }, state.lastMsgTime));
  if (!res.ok) throw new Error(`ntfy antwortet ${res.status}`);
  const items = await readBus(await res.text(), now);
  const fresh = items.map(i => i.time).filter(t => t > state.lastMsgTime); // Überlappung (BUS_OVERLAP_S) zählt nicht
  const lagMs = fresh.length ? Math.max(0, now - Math.min(...fresh) * 1000) : 0;
  // kurs: Abruf-Funktion für den BTC-Kurs (die Action gibt krakenKurs); ohne sie bleibt der Lauf wie vor dem Jahresplan
  const k = kurs ? await kursUpdate(merge(state, items), { now, kurs }) : { state: merge(state, items) };
  const out = JSON.stringify(k.state, null, 1) + '\n';
  const changed = write && out.trim() !== raw.trim();
  if (changed) await writeFile(statePath, out);
  return { changed, lagMs, ...(k.kurs && { kurs: k.kurs }), ...(k.error && { kursError: k.error }) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const statePath = process.argv[2] || 'state.json', check = process.argv.includes('--check');
  try {
    // Test-Topics (ONLINE_TOPIC) holen keinen Kurs, außer ONLINE_KURS=1; --check schreibt nichts und fragt den Ticker nicht
    const ohneKurs = check || (process.env.ONLINE_TOPIC && process.env.ONLINE_KURS !== '1');
    const { changed, lagMs, kursError } = await runSync({ statePath, write: !check, bus: process.env.ONLINE_BUS || ONLINE.bus, topic: process.env.ONLINE_TOPIC || ONLINE.topic, kurs: ohneKurs ? null : krakenKurs });
    if (kursError) console.log(`::warning::BTC-Kurs nicht geholt: ${kursError}`);
    const h = (lagMs / 3600_000).toFixed(1);
    console.log(check ? `älteste ungemergte Nachricht: ${h} h` : changed ? `${statePath} aktualisiert` : 'keine Änderung');
    if (lagMs > STALE_MS) { console.log(`::error::Online-Stand hängt ${h} h hinter dem Bus (ntfy hält 12 h). Läuft die Sync-Kette?`); process.exitCode = 1; }
  } catch (e) {
    // ntfy-Schluckauf soll keine roten Läufe erzeugen; die nächste Runde holt es nach (12 h Puffer)
    console.log(`::warning::Online-Sync übersprungen: ${e.message}`);
  }
}
