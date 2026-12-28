// Ibiza-Welt, Paket „gastro“: der eigene Teil des Spielstands (k.s.pakete.gastro).
//   teller: was gerade auf dem Buffetteller liegt (Kennungen der Posten, höchstens fünf)
//   tipp:   der Tippzettel im Xtra Time { tag, wahl: 'h' | 'u' | 'a', sats }
//   zeche:  je Strandclub der offene Zettel: posten { Kennung: Anzahl }, extra = Gedeck und Service, ab = schon abgespült oder angezahlt (beides Euro);
//           prell = gegangen, ohne zu zahlen, neu = danach wieder bestellt. Alte Stände { euro, offen }: Essen war bezahlt, offen war nur der Aufschlag
export const GERICHT = new Map();   // Kennung → Posten vom Buffet (isst = Wirkung beim Essen); füllt buffet.js
export const CLUBS = ['nassau', 'nassau-tanit', 'beachouse']; // Kennung = Karte des Innenraums
export const TELLER_MAX = 5;
const zahl = (v, max = 1e6) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.round(+v * 100) / 100)) : 0); // Euro mit Cent

export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, zeche = {};
  for (const c of CLUBS) {
    const v = r.zeche?.[c], posten = {}, extra = zahl(v?.posten ? v.extra : v?.offen, 1e5);
    for (const [id, n] of Object.entries(v?.posten && typeof v.posten === 'object' ? v.posten : {})) if (/^gastro-[\w-]{1,40}$/.test(id) && zahl(n, 99) >= 1) posten[id] = Math.floor(zahl(n, 99));
    if (extra || Object.keys(posten).length) zeche[c] = { posten, extra, ab: zahl(v.ab, 1e5), ...(v.prell && { prell: true }), ...(v.prell && v.neu && { neu: true }) };
  }
  const t = r.tipp && typeof r.tipp === 'object' ? r.tipp : null;
  return { teller: (Array.isArray(r.teller) ? r.teller : []).filter(x => typeof x === 'string' && GERICHT.has(x)).slice(0, TELLER_MAX),
    tipp: t && Number.isFinite(+t.tag) && ['h', 'u', 'a'].includes(t.wahl) ? { tag: Math.floor(+t.tag), wahl: t.wahl, sats: zahl(t.sats, 5000) } : null, zeche };
}
export const st = k => (k.s.pakete.gastro ||= clean());
