// Bitcoin-Kurs in der Kartenkopfzeile (Spec §5): CoinGecko alle 60 s, Timeout 6 s, Fehler → ausgeblendet.
// refresh() zeichnet sofort neu (Team-Anführer kann gewechselt haben) und lädt nach, wenn der Kurs älter als 60 s ist.
const API = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur&include_24hr_change=true';
const EVERY = 60_000, TIMEOUT = 6000;
const de = (n, digits) => n.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// v18: getNews() -> Liste von Weihnachtsmeldungen (leer = keine); eine läuft neben dem Kurs und wechselt alle NEWS_MS,
// auch wenn der Kurs gerade nicht lädt.
const NEWS_MS = 9000;
// v19: getChip() -> HTML eines Zusatz-Chips in derselben Zeile (Santa Rally, Crash), '' = keiner
// Jahr 2027: getKurs() → undefined = wie bisher (eigener Abruf bei CoinGecko, bis 31.12.2026); ab 1.1.2027 kommt der echte Kurs aus der
// Online-Welt (state.json, js/kurs.js): { eur, change } = anzeigen, null = keiner da (nichts zeigen). Dann ruft der Ticker nie selbst ab.
export function createTicker({ el, getLeaderId, getNews = () => [], getChip = () => '', getKurs = () => undefined }) {
  let btc = null, at = 0, busy = false, newsAt = 0;

  function render() {
    const news = getNews(), line = news.length ? `<span class="t-news">${news[newsAt % news.length].replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`)}</span>` : '';
    const chip = getChip(), k = getKurs();
    if (k !== undefined) btc = k ? { eur: k.eur, eur_24h_change: k.change } : null;
    el.classList.toggle('hidden', !btc && !line && !chip);
    if (!btc) { el.innerHTML = line + chip; return; }
    const ch = btc.eur_24h_change;
    el.innerHTML = line + `<span class="t-price"><img class="ico ico-sm" src="art/icon-btc.png" alt="₿">${de(btc.eur, 0)} €</span>`
      + (Number.isFinite(ch) ? `<span class="t-change ${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '+' : '−'}${de(Math.abs(ch), 1)} %</span>` : '')
      + (getLeaderId() === 'christian' ? '<span class="t-christian" title="Christian-Effekt">+70 % <small>Christian-Effekt</small></span>' : '')
      + chip;
  }
  async function load() {
    if (busy || getKurs() !== undefined) return;
    busy = true;
    try {
      const res = await fetch(API, { signal: AbortSignal.timeout(TIMEOUT) });
      const b = res.ok ? (await res.json())?.bitcoin : null;
      btc = Number.isFinite(b?.eur) ? b : null;
    } catch { btc = null; }
    at = Date.now(); busy = false;
    render();
  }
  setInterval(() => { if (!document.hidden) load(); }, EVERY);
  setInterval(() => { if (!document.hidden && getNews().length) { newsAt++; render(); } }, NEWS_MS);

  return {
    refresh() { render(); if (Date.now() - at >= EVERY) load(); },
  };
}
