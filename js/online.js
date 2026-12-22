import { CONST, ONLINE } from './data.js';
import { clean, emptyState, loadState, merge, readBus, busUrl, toAppState, newKeyJwk, signerFromJwk, makeMessage, dupEvent, wichtelList, nameTaken } from './online-merge.js';

// Online-Welt über GitHub: Snapshot (Branch online-data) + Live-Bus ntfy.sh, Nachrichten pro Gerät signiert.
// Alles best effort: Timeout, Fehler schlucken, available-Flag.
const KEY_STORE = 'ruether-go-key';
// sync höchstens alle 5 Minuten und nur bei Änderung: ntfy.sh erlaubt ohne Konto 250 Nachrichten am Tag pro IP
// (ein WLAN teilt sich das). „online“ heißt also: in den letzten 10 Minuten etwas geändert (ONLINE_WINDOW_MS).
export const SYNC_MIN_MS = 5 * 60_000;
// App verlassen: ausstehenden sync sofort senden. Bis v19 nur, wenn der letzte über eine Minute her war: Wer kurz nach einem sync
// die App wechselte oder das Handy sperrte, dessen Stand blieb im eingefrorenen Tab liegen, bis zum nächsten Öffnen (Stunden, Tage).
// 10 s schützen nur vor Tab-Hin-und-Her; gesendet wird ohnehin nur, wenn sich etwas geändert hat.
const FLUSH_MIN_MS = 10_000;
const RETRY_MS = 60_000;    // Senden fehlgeschlagen (kein Netz, ntfy-Schluckauf): nach einer Minute noch mal
// Geht die Geräteuhr falsch, verwirft der Merge die Nachrichten (mehr als 5 Minuten in der Zukunft) oder sortiert sie falsch.
// ntfy schickt beim Senden seine Uhrzeit mit: Weicht die eigene um mehr als SKEW_MIN_MS ab, rechnen wir sie um.
const SKEW_MIN_MS = 30_000, SKEW_MAX_MS = 48 * 3600_000;
const POLL_MIN_MS = 5000;   // Tab-Wechsel lösen keinen Bus-Sturm aus
const SNAP_EVERY_MS = 15 * 60_000; // Snapshot neu laden (die Action merged etwa alle 5 Minuten): gleicht lokale Reihenfolge-Effekte aus
const TEST_TOPIC = /^ruether-go-test-[\w-]{4,40}$/;
// Firefox schickt von sich aus einen Header „Priority“ (RFC 9218, z. B. „i“). ntfy liest ihn als eigenen Prioritätsparameter und lehnt
// ungültige Werte mit 400 / 40007 ab: BTCs Firefox konnte seit dem 10.12. weder lesen noch senden. X-Priority liest ntfy zuerst.
const PRIO_READ = { 'X-Priority': '1,2,3,4,5' }, PRIO_SEND = { 'X-Priority': '3' };

// Lokal offline; ?online=ruether-go-test-… = eigenes Test-Topic ohne Snapshot (nie das echte Topic).
// native: die Android-App (Capacitor) läuft unter https://localhost, ist aber das echte Spiel und gehört in die echte Rangliste.
// Bis v19 galt sie hier als Testlauf: Wer in der App spielte, kam nie online an.
export const isNative = () => !!globalThis.Capacitor?.isNativePlatform?.();
export function onlineConfig(loc, base = ONLINE, native = isNative()) {
  const test = new URLSearchParams(loc.search).get('online');
  if (test && TEST_TOPIC.test(test)) return { ...base, topic: test, snapshotUrl: null };
  if (native) return base;
  return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname) ? null : base;
}

// Privater P-256-JWK (x, y, d je 32 Byte base64url), sonst null
const isJwk = j => j?.kty === 'EC' && j.crv === 'P-256' && ['x', 'y', 'd'].every(k => typeof j[k] === 'string' && /^[\w-]{43}$/.test(j[k]));
function readKey() {
  try { const j = JSON.parse(globalThis.localStorage.getItem(KEY_STORE)); return isJwk(j) ? j : null; } catch { return null; } // gesperrt/leer/kaputt
}

// Geräteschlüssel (ECDSA P-256) aus localStorage, sonst neu erzeugen
async function loadSigner() {
  try {
    let jwk = readKey();
    if (!jwk) {
      const fresh = await newKeyJwk();
      jwk = readKey(); // ein zweiter Tab war schneller: dessen Schlüssel nehmen, sonst gäbe es zwei Kennungen
      if (!jwk) {
        jwk = fresh;
        try { globalThis.localStorage.setItem(KEY_STORE, JSON.stringify(jwk)); } catch { /* dann eben nur für diese Sitzung */ }
      }
    }
    return await signerFromJwk(jwk);
  } catch {
    return null; // kein WebCrypto (unsicherer Kontext)
  }
}

// config = ONLINE-Objekt { topic, bus, snapshotUrl } oder null (offline)
export function createOnline({ config, getPayload, onState }) {
  let available = false, lastState = null, timer = null, trail = null, inflight = null;
  let snap = emptyState(), snapAt = 0, snapTime = -1, polling = null, lastPoll = 0;
  let signer = null, signerP = null, lastSync = '', lastSyncAt = 0, skew = 0, retry = null;
  let lastSentAt = 0, lastError = ''; // v21: Anzeige im Profil (Fehlersuche: kommt das Gerät beim Bus an?)
  const live = !!(config && globalThis.crypto?.subtle);
  // Promise cachen: zwei gleichzeitige erste Aufrufe dürfen nicht zwei Schlüssel erzeugen
  const getSigner = async () => (signer = await (signerP ||= loadSigner()));

  // GET/POST mit Timeout; Ergebnis: Antworttext oder null
  async function req(url, opts) {
    const ctrl = new AbortController();
    const to = setTimeout(() => ctrl.abort(), CONST.API_TIMEOUT);
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal });
      if (!res.ok) { // v21: Methode und ntfy-Fehlertext ({ code, error }) mit anzeigen, sonst ist „HTTP 400“ nicht zu deuten
        let why = '';
        try { const j = JSON.parse(await res.text()); why = [j.code, j.error].filter(Boolean).join(' ').slice(0, 80); } catch { /* kein JSON */ }
        lastError = `${opts?.method === 'POST' ? 'Senden' : 'Lesen'} HTTP ${res.status}${why ? ` (${why})` : ''}`;
        return null;
      }
      return await res.text();
    } catch (e) {
      lastError = e?.name === 'AbortError' ? 'Zeitüberschreitung' : 'kein Netz';
      return null;
    } finally {
      clearTimeout(to);
    }
  }
  // Ansicht: Stand plus die eigenen, gerade aktuellen Werte. Der sync geht wegen des ntfy-Kontingents höchstens alle
  // 5 Minuten raus; die eigene Zeile in der Rangliste soll trotzdem sofort stimmen (und nicht erst nach Snapshot und Bus).
  function view() {
    const mine = clean('sync', getPayload() || {}), id = signer?.id, now = Date.now();
    const me = { id, nickname: mine?.nickname };
    let s = snap;
    if (id && mine && !nameTaken(snap, id, mine.nickname)) s = { ...snap, players: { ...snap.players, [id]: { ...snap.players[id], ...mine, t: available ? now : (snap.players[id]?.t || 0) } } };
    return toAppState(s, now, me);
  }
  function publishState() {
    lastState = view();
    onState?.(lastState);
    return lastState;
  }
  async function poll() {
    await getSigner(); // eigene Kennung für mine/me/nameTaken
    if (config.snapshotUrl && Date.now() - snapAt > SNAP_EVERY_MS) {
      try {
        const txt = await req(`${config.snapshotUrl}?t=${Math.floor(Date.now() / 60000)}`); // Cache-Buster pro Minute
        if (txt != null) {
          const fresh = loadState(JSON.parse(txt));
          snapAt = Date.now();
          // nur einen neueren Stand übernehmen: hängt die Action, behält der Client, was er schon gemergt hat
          if (fresh.lastMsgTime > snapTime) { snap = fresh; snapTime = fresh.lastMsgTime; } // Bus ab dessen lastMsgTime neu lesen
          else if (fresh.kurs && fresh.kurs.t > (snap.kurs?.t || 0)) snap = { ...snap, kurs: fresh.kurs }; // Jahr 2027: der Kurs kommt auch ohne neue Nachrichten
        }
      } catch { /* kein/kaputter Snapshot: nur Bus */ }
    }
    const txt = await req(busUrl(config, snap.lastMsgTime), { headers: PRIO_READ });
    if (txt == null) { // Bus weg: wenigstens den frischen Snapshot zeigen (als „offline“), statt eines stundenalten Stands
      available = false;
      if (snapAt && snapAt > lastPoll) { lastState = view(); onState?.(lastState); }
      return null;
    }
    const items = await readBus(txt);
    snap = merge(snap, items); // erst nach dem await lesen, sonst gehen parallel gesendete eigene Nachrichten verloren
    available = true; lastPoll = Date.now();
    return publishState();
  }
  async function publish(k, d, keepalive = false) {
    if (!await getSigner()) return null;
    const msg = await makeMessage(signer, k, d, Date.now() + skew);
    // keepalive: kommt auch noch an, wenn die Seite gerade in den Hintergrund geht
    const res = await req(`${config.bus}/${config.topic}`, { method: 'POST', headers: PRIO_SEND, body: JSON.stringify(msg), ...(keepalive && { keepalive }) });
    if (res == null) { available = false; return null; }
    available = true; lastSentAt = Date.now(); lastError = '';
    try { // ntfy-Zeit (Sekunden) gegen die eigene Uhr: nur deutliche, plausible Abweichungen übernehmen
      const tm = Number(JSON.parse(res).time) * 1000, off = tm - Date.now();
      if (Number.isFinite(off)) skew = Math.abs(off) > SKEW_MIN_MS && Math.abs(off) < SKEW_MAX_MS ? off : 0;
    } catch { /* keine JSON-Antwort */ }
    // sofort anzeigen; der Bus liefert sie beim nächsten Poll noch mal (idempotent). Erst nach dem ersten Poll:
    // in den leeren Stand gemergt, bekäme die eigene sync sonst einen Namen, der längst einer anderen Kennung gehört
    if (lastPoll) snap = merge(snap, [{ msg }]);
    return publishState();
  }

  const api = {
    syncSoon() { clearTimeout(timer); timer = setTimeout(() => { timer = null; api.syncNow(); }, CONST.SYNC_DEBOUNCE); },
    // force: Rate-Limit einmal umgehen (Umbenennen, App verlassen)
    async syncNow({ force = false, keepalive = false } = {}) {
      const d = live && clean('sync', getPayload() || {});
      if (!d) return null;
      const body = JSON.stringify(d);
      if (body === lastSync) return lastState; // nichts geändert
      const wait = force ? 0 : lastSyncAt + SYNC_MIN_MS - Date.now();
      if (wait > 0) { // Rate-Limit: später nachreichen, mit dem dann aktuellen Stand
        clearTimeout(trail);
        trail = setTimeout(() => { trail = null; api.syncNow(); }, wait);
        trail.unref?.();
        return lastState;
      }
      if (inflight) return inflight.then(() => api.syncNow({ force, keepalive })); // danach mit dem neuen Stand
      clearTimeout(trail); trail = null; clearTimeout(retry); retry = null;
      lastSyncAt = Date.now();
      inflight = publish('sync', d, keepalive).then(r => {
        if (r) lastSync = body;
        else { retry = setTimeout(() => { retry = null; api.syncNow({ force: true }); }, RETRY_MS); retry.unref?.(); } // sonst bliebe die Änderung liegen, bis wieder etwas passiert
        return r;
      }).finally(() => { inflight = null; });
      return inflight;
    },
    // Wartet gerade eine Änderung auf das Senden (Entprellen, 5-Minuten-Sperre, Wiederholung)?
    get pending() { return !!(timer || trail || retry); },
    fetchState() {
      if (!live) { available = false; return Promise.resolve(null); }
      if (polling) return polling;
      if (lastState && available && Date.now() - lastPoll < POLL_MIN_MS) return Promise.resolve(lastState);
      return (polling = poll().finally(() => { polling = null; }));
    },
    // Nur senden, wenn sich der Besitz wirklich ändert: jeder Sieg in der eigenen Arena kostet sonst ntfy-Kontingent
    async claimArena(arenaId, level, leader) {
      const d = live && getPayload() && clean('arena', { arenaId, level, leader });
      if (!d) return null;
      await api.fetchState(); // aktuellen Besitz kennen (im Kampf wird nicht gepollt)
      if (lastState?.nameTaken) return lastState; // der Merge würde sie verwerfen
      const cur = snap.arenas[d.arenaId];
      if (await getSigner() && cur?.ownerId === signer.id && cur.level === d.level) return lastState;
      return publish('arena', d);
    },
    async postEvent(kind, text) {
      const d = live && getPayload() && clean('event', { kind, text });
      if (!d) return null;
      if (lastState?.nameTaken) return lastState;
      const nickname = (await getSigner()) && snap.players[signer.id]?.nickname;
      if (nickname && dupEvent(snap, { at: Date.now(), nickname, ...d })) return lastState; // steht schon im Feed
      return publish('event', d);
    },
    // v18 Wichteln: Geschenk g und Spruch s (Indizes aus js/wichtel.js). Der Merge nimmt sie nur von bekannten Spielern,
    // darum notfalls erst den sync. Ergebnis: lastState, null = nicht gesendet (offline, Name vergeben, ungültig).
    async sendWichtel(g, s) {
      const d = live && getPayload() && clean('wichtel', { g, s });
      if (!d) return null;
      await api.fetchState();
      if (lastState?.nameTaken || !await getSigner()) return null;
      if (!snap.players[signer.id]) await api.syncNow({ force: true });
      return publish('wichtel', d);
    },
    // Jahr 2027: Nachricht einer Monats-Art senden (online-merge.js registerKind). Wie beim Wichteln: nur bekannte Spieler, darum
    // notfalls erst der sync. Ergebnis: lastState, null = nicht gesendet (offline, Name vergeben, ungültig). Jede Nachricht kostet
    // ntfy-Kontingent (250 am Tag je IP): Monate senden gebündelt und selten, nie im Sekundentakt.
    async sendExt(kind, data) {
      const d = live && getPayload() && clean(kind, data);
      if (!d) return null;
      await api.fetchState();
      if (lastState?.nameTaken || !await getSigner()) return null;
      if (!snap.players[signer.id]) await api.syncNow({ force: true });
      return publish(kind, d);
    },
    // Fach einer Monats-Art aus dem letzten Stand ({} = noch nichts da), null = noch kein Stand geladen
    ext(kind) { return lastPoll ? structuredClone(snap.x?.[kind]?.d ?? {}) : null; },
    // Jahr 2027: echter BTC-Kurs aus dem Snapshot (state.json, Feld kurs; js/kurs.js kursInfo macht daraus die Sicht des Spiels).
    // null = keiner da (lokal, Test-Topic ohne Snapshot, noch kein Stand). Das Spiel ruft selbst nie einen Ticker ab.
    kurs() { return snap.kurs || null; },
    // Spieler der Online-Welt mit Kennung (für Geschenke an den anderen Spieler): [{ id, nickname, avatar, me, t }]
    players() { return Object.entries(snap.players).map(([id, p]) => ({ id, nickname: p.nickname, avatar: p.avatar, me: id === signer?.id, t: p.t, ...(p.x && { x: p.x }) })); },
    // Teilnehmer dieses Jahres [{ id, nickname, avatar, g, s }]; null, solange noch kein Stand geladen ist (dann wichtelt Moshe)
    get wichtel() { return lastPoll ? wichtelList(snap, new Date().getFullYear()) : null; },
    // Online-Kennung für Export/Import: ohne sie ist man auf dem neuen Gerät ein Fremder mit vergebenem Namen
    exportKey() { const j = readKey(); return j ? JSON.stringify(j) : null; },
    importKey(text) {
      let j = text;
      try { if (typeof j === 'string') j = JSON.parse(j); } catch { return false; }
      if (!isJwk(j)) return false;
      try { globalThis.localStorage.setItem(KEY_STORE, JSON.stringify({ kty: 'EC', crv: 'P-256', x: j.x, y: j.y, d: j.d })); } catch { return false; }
      signer = signerP = null; lastSync = ''; // ab jetzt mit der mitgebrachten Kennung
      return true;
    },
    get live() { return live; }, // false = Online-Welt aus (lokal, kein WebCrypto): nichts wird je gesendet
    get available() { return available; },
    get lastSentAt() { return lastSentAt; }, // v21: letzte angenommene Nachricht (0 = in dieser Sitzung keine)
    get lastError() { return lastError; }, // v21: letzter Fehler beim Senden/Lesen, '' = keiner seitdem
    get lastState() { return lastState && (lastState = view()); }, // eigene Werte immer frisch, Rest aus dem letzten Stand
    get id() { return signer?.id || null; }, // echte Online-Kennung (SHA-256 des Schlüssels), null bis zum ersten Kontakt
    get nameTaken() { return !!lastState?.nameTaken; }, // Name gehört online einer anderen Kennung: umbenennen
  };
  // App verlassen (Tab-Wechsel, Bildschirm aus, Tab zu): ausstehenden sync gleich senden, der Tab friert danach ein
  const flush = () => {
    if (!(timer || trail || retry) || Date.now() - lastSyncAt < FLUSH_MIN_MS) return;
    clearTimeout(timer); timer = null;
    api.syncNow({ force: true, keepalive: true });
  };
  if (live) {
    globalThis.document?.addEventListener?.('visibilitychange', () => { if (globalThis.document.visibilityState === 'hidden') flush(); });
    globalThis.addEventListener?.('pagehide', flush); // Safari schließt Tabs teils ohne visibilitychange
  }
  return api;
}
