// Ibiza-Welt, Paket „gastro“: der eigene Teil des Spielstands (k.s.pakete.gastro).
//   teller: was gerade auf dem Buffetteller liegt (Kennungen der Posten, höchstens fünf)
//   tipp:   der Tippzettel im Xtra Time { tag, wahl: 'h' | 'u' | 'a', sats }
//   zeche:  je Strandclub, was heute verzehrt wurde und was noch offen ist (Service und Gedeck), in Euro; prell = gegangen, ohne zu zahlen
export const GERICHT = new Map();   // Kennung → Posten vom Buffet (isst = Wirkung beim Essen); füllt buffet.js
export const CLUBS = ['nassau', 'nassau-tanit', 'beachouse']; // Kennung = Karte des Innenraums
export const TELLER_MAX = 5;
const zahl = (v, max = 1e6) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.round(+v * 100) / 100)) : 0); // Euro mit Cent

export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}, zeche = {};
  for (const c of CLUBS) { const v = r.zeche?.[c], euro = zahl(v?.euro, 1e5), offen = zahl(v?.offen, 1e5); if (euro || offen) zeche[c] = { euro, offen, ...(v.prell && offen && { prell: true }) }; }
  const t = r.tipp && typeof r.tipp === 'object' ? r.tipp : null;
  return { teller: (Array.isArray(r.teller) ? r.teller : []).filter(x => typeof x === 'string' && GERICHT.has(x)).slice(0, TELLER_MAX),
    tipp: t && Number.isFinite(+t.tag) && ['h', 'u', 'a'].includes(t.wahl) ? { tag: Math.floor(+t.tag), wahl: t.wahl, sats: zahl(t.sats, 5000) } : null, zeche };
}
export const st = k => (k.s.pakete.gastro ||= clean());
