// Ibiza-Welt, Paket „strand“: kleine Helfer für die drei Teile (theater.js, kongress.js, strand.js). Kein DOM.
export const WT = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
export const BILD = name => `ibiza-welt/strand/${name}`;
// Text je Wochentag der Welt: jeTag({ mo: '…', sonst: '…' })
export const jeTag = map => k => map[WT[k.l.wt]] ?? map.sonst ?? '';
// Wirkung je Wochentag als Liste mit Bedingung (bleibt Daten: die Prüfung des Rahmens sieht jede einzelne)
export const jeTagWirkung = map => Object.entries(map).map(([wt, wirkung]) => ({ wenn: { tag: wt }, wirkung }));
// Open Air nur bei schönem Wetter: Regen, Flut und „nach der Flut“ verlegen alles nach drinnen
export const DRAUSSEN = { wetter: 'schoen' }, DRINNEN = { nicht: { wetter: 'schoen' } };
// „vorn“ = näher als r Felder an jemandem, der gerade auf der Bühne steht (Tag strand-kuenstler). Der Rahmen kennt die Sitzreihe der
// Gruppe nicht, wohl aber den Abstand zu Figuren (k.nahe): Reihe 1 liegt gut zwei Felder vor dem Podium, Reihe 10 sechs.
export const vorn = (r = 6) => k => !!k.nahe?.(['strand-kuenstler'], r);
// Urlaubsminuten seit Anfang der Welt (für Fristen über Mitternacht und Zeitsprünge hinweg)
export const jetzt = k => k.l.tag * 1440 + Math.floor(k.l.min);

// Teile zu einem Paket zusammensetzen: Listen hängen aneinander, Tabellen verschmelzen (Sammlungen und Orte auch je Eintrag)
const LISTEN = ['figuren', 'punkte', 'umwelt', 'nacht', 'sprueche', 'ereignisse', 'ansagen', 'wachen', 'anhang'];
const TABELLEN = ['karten', 'dinge', 'groessen', 'zustaende', 'aktivitaeten', 'fahrzeuge', 'schlangen'];
export function fuege(id, ...teile) {
  const p = { id, orte: {}, sammlungen: {} };
  for (const key of LISTEN) p[key] = teile.flatMap(t => t[key] || []);
  for (const key of TABELLEN) {
    p[key] = {};
    for (const t of teile) for (const [k, v] of Object.entries(t[key] || {})) { if (p[key][k]) throw new Error(`strand: ${key}.${k} doppelt`); p[key][k] = v; }
  }
  for (const t of teile) for (const [k, v] of Object.entries(t.sammlungen || {})) p.sammlungen[k] = p.sammlungen[k] ? { ...p.sammlungen[k], eintraege: [...p.sammlungen[k].eintraege, ...v.eintraege] } : { ...v, eintraege: [...v.eintraege] };
  for (const t of teile) for (const [k, v] of Object.entries(t.orte || {})) {
    const a = p.orte[k] || {};
    if (a.offen && v.offen) throw new Error(`strand: Ort ${k} hat zweimal Öffnungszeiten`);
    p.orte[k] = { ...a, ...v, zugang: [...(a.zugang || []), ...(v.zugang || [])], klang: [...(a.klang || []), ...(v.klang || [])], wirkt: { ...a.wirkt, ...v.wirkt } };
  }
  const haken = name => { const fs = teile.map(t => t.on?.[name]).filter(Boolean); return fs.length ? (k, x) => { for (const f of fs) f(k, x); } : undefined; };
  p.on = Object.fromEntries(['tag', 'ort', 'minute', 'phase'].map(n => [n, haken(n)]).filter(([, f]) => f));
  return p;
}
