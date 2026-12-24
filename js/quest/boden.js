// Die gebackenen Karten (Ibiza, Innenräume) als Bilder im Seitenlayout statt in der Zeichenfläche: Ebene base unter den Figuren, top (Kronen, Schirme) darüber.
// Warum: Firefox auf Android zeichnet große Bilder in einer beschleunigten Zeichenfläche manchmal leer oder an falscher Stelle (Sebis Handy, zuletzt
// 23.12.2026: Strand mitten im Wald). Nachprüfen half nur gegen leere Stücke. Normale Bilder legt der Browser über denselben Weg wie jede Webkarte auf den
// Schirm, und die Zeichenfläche muss den Boden nicht mehr in jedem Bild neu malen.
// kartenEbene(el, 'base' | 'obj' | 'top') → { zeige(bake, { w, h }, lage), weg(), stand() }
// lage = { tx, ty, zoom, dpr, x0, y0, x1, y1 }: Verschiebung in CSS-Pixeln, sichtbarer Ausschnitt in Weltpixeln
export const STAND = 8; // steht mit dem Kartenstand klein unten links (view.js, ?debug=1): Bildschirmfotos zeigen, welcher Code läuft
const RAND = 0.35, HALTEN = 40; // so weit (in Stücken) wird vorgeladen; mehr Stücke bleiben nicht stehen
export const stufeFuer = (bake, scale) => Math.max(0, Math.min(bake.levels - 1, Math.floor(Math.log2(1 / Math.max(0.01, scale)) + 0.25)));
// Welche Stücke braucht der Ausschnitt? [[cx, cy], …]; top gibt es nur, wo etwas steht
export function stuecke(bake, ebene, L, { w, h }, { x0, y0, x1, y1 }, rand = 0) {
  const S = bake.chunk << L, out = [], f = (v, hi) => Math.max(0, Math.min(hi, v)), nx = Math.ceil(w / S) - 1, ny = Math.ceil(h / S) - 1, da = ebene === 'base' ? null : bake[ebene]?.[L] || [];
  for (let cy = f(Math.floor(y0 / S - rand), ny); cy <= f(Math.ceil(y1 / S + rand) - 1, ny); cy++) for (let cx = f(Math.floor(x0 / S - rand), nx); cx <= f(Math.ceil(x1 / S + rand) - 1, nx); cx++) if (!da || da.includes(cy * 100 + cx)) out.push([cx, cy]);
  return out;
}
export function kartenEbene(el, ebene) {
  let bake = null, mass = null, da = new Map(), blick = '', z = 0, px = 1;
  const frei = e => { e.gone = true; clearTimeout(e.t); e.im?.remove(); };
  function weg() { for (const e of da.values()) frei(e); da.clear(); bake = null; blick = ''; }
  // Kanten auf ganze Gerätepixel: Nachbarn stoßen ohne Naht aneinander. Größe statt scale(), sonst wird die Ebene beim Hineinzoomen unscharf
  const lege = e => {
    const S = bake.chunk << e.L, r = v => Math.round(v * z * px) / px, x = e.cx * S, y = e.cy * S, l = r(x), t = r(y);
    e.im.style.cssText = `left:${l}px;top:${t}px;width:${r(x + (e.im.naturalWidth << e.L)) - l}px;height:${r(y + (e.im.naturalHeight << e.L)) - t}px;z-index:${bake.levels - 1 - e.L}`;
  };
  function lade(e) {
    const im = new Image();
    im.alt = ''; im.draggable = false; im.src = e.url;
    im.decode().then(() => { if (e.gone) return; e.im = im; e.ok = true; blick = ''; lege(e); el.append(im); },
      () => { if (!e.gone) { e.tries++; e.t = setTimeout(() => lade(e), Math.min(6000, 300 * 2 ** e.tries)); } }); // Netz weg: später wieder, nie aufgeben
  }
  function hole(L, cx, cy, keep = false) {
    const k = `${L}/${cx}/${cy}`; let e = da.get(k);
    if (!e) { e = { L, cx, cy, keep, tries: 0, ok: false, t0: performance.now(), url: `${bake.dir}/${ebene}-${L}-${cx}-${cy}.webp?v=${bake.v}` }; da.set(k, e); lade(e); }
    e.used = performance.now(); return e;
  }
  return {
    zeige(b, m, l) {
      if (b !== bake) { // die gröbste Stufe des Bodens liegt immer ganz darunter: nie ein Loch
        weg(); bake = b; mass = m; z = l.zoom;
        if (ebene === 'base') for (const [x, y] of stuecke(b, ebene, b.levels - 1, m, { x0: 0, y0: 0, x1: m.w, y1: m.h })) hole(b.levels - 1, x, y, true);
      }
      el.style.transform = `translate(${l.tx}px,${l.ty}px)`;
      const p = window.devicePixelRatio || 1;
      if (z !== l.zoom || px !== p) { z = l.zoom; px = p; for (const e of da.values()) if (e.ok) lege(e); }
      el.classList.toggle('weich', l.zoom * l.dpr < 1);
      const L = stufeFuer(b, l.zoom * l.dpr), q = (b.chunk << L) / 4, key = [L, l.x0 / q, l.y0 / q, l.x1 / q, l.y1 / q].map(Math.floor).join();
      if (key === blick) return;
      const sicht = stuecke(b, ebene, L, m, l).map(([x, y]) => hole(L, x, y)), fertig = sicht.every(e => e.ok), now = performance.now();
      for (const [x, y] of stuecke(b, ebene, L, m, l, RAND)) hole(L, x, y);
      if (fertig) blick = key; // solange etwas fehlt, jedes Bild nachsehen
      // Andere Stufen weg, sobald die richtige vollständig zu sehen ist; sonst nur, was zu viel ist und keiner mehr braucht
      for (const [k, e] of da) if (!e.keep && now !== e.used && ((fertig && e.L !== L) || (da.size > HALTEN && now - e.used > 1500))) { frei(e); da.delete(k); }
    },
    weg,
    stand() { let warten = 0, seit = 0; const now = performance.now(); for (const e of da.values()) if (!e.ok) { warten++; seit = Math.max(seit, now - e.t0); } return { warten, seit, stuecke: da.size }; },
  };
}
// Ganze Karte klein in einem Kasten (Hotelplan, Übersichtskarte der Missionen): gröbste Stufe; Zeichen malt der Aufrufer in ein durchsichtiges Canvas darüber
export function kartenKlein(el) {
  const E = ['top', 'base'].map(k => { const d = document.createElement('div'); d.className = 'q-karte'; d.setAttribute('aria-hidden', 'true'); el.prepend(d); return kartenEbene(d, k); });
  return {
    zeige(bake, w, h, breite) { for (const e of E) e.zeige(bake, { w, h }, { tx: 0, ty: 0, zoom: breite / w, dpr: 0.01 /* immer die gröbste Stufe */, x0: 0, y0: 0, x1: w, y1: h }); },
    weg() { for (const e of E) e.weg(); },
  };
}
