// Park-Simulation, Modul bahnen: Stützen setzen und die drei Regeln aus Auftrag Kapitel 15 gegen das Raster der Karte prüfen.
//   1. Lichtraum 2,5 m um die Schienenmitte (gegen Gebäude mit bekannter Höhe, gegen andere Strecken, gegen Stützen)
//   2. mindestens 5 m Durchgang über begehbaren Feldern: Unterkante des Lichtraums (Schiene − 2,5 m) mindestens 5 m über dem Feld
//   3. Stützen nie auf Wegen (begehbare Felder), in Gebäuden oder im Wasser
// Gelände eben auf Höhe 0 (Annahme). Felder: 1,28 m. Stützen alle 12 m, Fuß möglichst unter der Schiene, sonst als Ausleger (bis 6 m) oder Portal (bis 12 m).
const F = 1.28, RAUM = 2.5, DURCHGANG = 5, ABSTAND = 12, AUSLEGER = 6, PORTAL = 12, WEITE = 24;
const BEGEHBAR = '.,=_DP', r1 = (x) => Math.round(x * 10) / 10;
export const inVieleck = (x, y, V) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) if ((V[i][1] > y) !== (V[j][1] > y) && x < (V[j][0] - V[i][0]) * (y - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) c = !c; return c; };

// waagerechter Abstand eines Orts zum Umriss (0 = darin)
export const abstandZu = (x, y, V) => { if (inVieleck(x, y, V)) return 0; let d = Infinity; for (let i = 0, j = V.length - 1; i < V.length; j = i++) { const ax = V[j][0], ay = V[j][1], bx = V[i][0] - ax, by = V[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1))); d = Math.min(d, Math.hypot(x - ax - t * bx, y - ay - t * by)); } return d; };

// Abstand eines Orts zum nächsten Punkt eines Felds
export const feldAbstand = (x, y, cx, cy) => Math.hypot(Math.max(cx * F - x, 0, x - (cx + 1) * F), Math.max(cy * F - y, 0, y - (cy + 1) * F));

// Gebäude, in denen eine Bahn laut Auftrag fährt: dort gelten Durchgang und „Stützen nie in Gebäuden“ nicht.
export const EIGEN = {
  'bahn-dive': { giesshalle: 'Station, Presshammer und Kettenlift liegen in der Gießhalle, der Lift bricht durchs Dach, die Rückfahrt führt durch das Hallentor (Auftrag Kapitel 4, Detailbuch C2)' },
  'bahn-mlc': { turbinenhalle: 'Station und erster Launch liegen in der Turbinenhalle, komplett innen im dunklen Tunnel (Auftrag Kapitel 4, Detailbuch C3)' },
  'bahn-inka': { 'inka-station': 'Stationsgebäude der Bahn, der Zug taucht unter den Wartenden durch (Auftrag Kapitel 6, Detailbuch C8)' },
  'bahn-familie': { 'familien-station': 'Stationsgebäude der Bahn (Auftrag Kapitel 6)' },
  'bahn-schweber': { 'schweber-station': 'Stationsgebäude der Gondelbahn (Auftrag Kapitel 6)' },
  'bahn-flug': { polarhalle: 'Die Bahn fährt ganz in der Polarlichterhalle (Auftrag Kapitel 7)' },
  'bahn-eis': { polarhalle: 'Die Bahn fährt ganz in der Polarlichterhalle (Auftrag Kapitel 7)' },
};

export function baueStuetzen(PARK, KARTE, PROFILE, PLAN, log) {
  const R = KARTE.aussen.raster, zeichen = (cx, cy) => (R[cy] || '')[cx] || '#', feldVon = (x, y) => [Math.floor(x / F), Math.floor(y / F)];
  const bauten = Object.entries(PARK.orte).filter(([, o]) => o.hoehe && o.umriss.length >= 3).map(([id, o]) => ({ id, name: o.name, hoehe: o.hoehe, umriss: o.umriss, x0: Math.min(...o.umriss.map((p) => p[0])), x1: Math.max(...o.umriss.map((p) => p[0])), y0: Math.min(...o.umriss.map((p) => p[1])), y1: Math.max(...o.umriss.map((p) => p[1])) }));
  const bauBei = (x, y) => bauten.filter((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && inVieleck(x, y, b.umriss));
  // Abtastpunkte aller Bahnen im Meterabstand, dazu ein Gitter zum schnellen Suchen
  const P = [], gitter = new Map(), zelle = (x, y) => Math.floor(x / 5) + ',' + Math.floor(y / 5);
  for (const [id, { K }] of Object.entries(PROFILE)) {
    const st = Math.max(1, Math.round(1 / K.ds));
    for (let q = 0; q < K.m; q += st) { const p = { id, s: q * K.ds, L: K.L, x: K.x[q], y: K.y[q], z: K.z[q] }; p.eigen = bauBei(p.x, p.y).filter((b) => EIGEN[id]?.[b.id]).map((b) => b.id); P.push(p); const k = zelle(p.x, p.y); if (!gitter.has(k)) gitter.set(k, []); gitter.get(k).push(p); }
  }
  const nahe = (x, y, r) => { const aus = [], n = Math.ceil(r / 5); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const p of gitter.get((Math.floor(x / 5) + i) + ',' + (Math.floor(y / 5) + j)) || []) if (Math.hypot(p.x - x, p.y - y) <= r) aus.push(p); return aus; };
  const bogen = (a, b) => { const d = Math.abs(a.s - b.s); return Math.min(d, a.L - d); };

  const STUETZEN = {}, LICHTRAUM = { regeln: { lichtraum: RAUM, durchgang: DURCHGANG, stuetzenabstand: ABSTAND, ausleger: AUSLEGER, portal: PORTAL, groessteWeite: WEITE }, bahnen: {} };
  for (const id of Object.keys(PROFILE)) {
    const meine = P.filter((p) => p.id === id), E = { stuetzen: 0, imEigenenBau: 0, portale: 0, groessteWeite: 0, dach: [], luecken: [], stuetzenFalsch: 0, durchgangMin: null, durchgang: [], gebaeude: [], ausnahmen: [], kulisse: { felder: 0, dachMin: null, durchfahrten: [] }, kreuzungen: [], abstandMin: null };
    // ── Stützen ──
    const S = []; let letzte = -Infinity, offenSeit = null;
    const fuss = (p) => {
      if (p.eigen.length) return [p.x, p.y, true];
      const [cx, cy] = feldVon(p.x, p.y), n = Math.ceil(PORTAL / F), kand = [];
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const fx = (cx + i + 0.5) * F, fy = (cy + j + 0.5) * F, d = Math.hypot(fx - p.x, fy - p.y); if (d <= PORTAL && zeichen(cx + i, cy + j) === 'T' && !bauBei(fx, fy).length) kand.push([d, fx, fy]); }
      kand.sort((a, b) => a[0] - b[0]);
      for (const [, fx, fy] of kand) { // die Säule (Fuß bis Schienenhöhe) darf in keinen Lichtraum ragen
        let frei = true;
        for (const o of nahe(fx, fy, RAUM)) { if (o.id === id && bogen(o, p) < 6) continue; if (o.z < p.z + RAUM && o.z > -RAUM) { frei = false; break; } }
        if (frei) return [fx, fy, false];
      }
      return null;
    };
    for (const p of meine) {
      if (p.z < 1.5) { letzte = -Infinity; offenSeit = null; continue; } // am Boden oder im Schacht: keine Stütze nötig
      if (p.s - letzte < ABSTAND) continue;
      const f = fuss(p);
      if (!f) { if (offenSeit == null) offenSeit = p; continue; }
      if (letzte > -Infinity) E.groessteWeite = Math.max(E.groessteWeite, r1(p.s - letzte));
      if (offenSeit && letzte > -Infinity && p.s - letzte > WEITE) E.luecken.push({ vonMeter: r1(letzte), bisMeter: r1(p.s), weite: r1(p.s - letzte), feld: feldVon(offenSeit.x, offenSeit.y), grund: 'kein zulässiges Feld für den Fuß im Umkreis von 12 m' });
      S.push([r1(p.x), r1(p.y), r1(p.z), r1(f[0]), r1(f[1])]); if (f[2]) E.imEigenenBau++; else if (Math.hypot(f[0] - p.x, f[1] - p.y) > AUSLEGER) E.portale++; letzte = p.s; offenSeit = null;
    }
    for (const s of S) { const [cx, cy] = feldVon(s[3], s[4]), c = zeichen(cx, cy), eigen = bauBei(s[3], s[4]).some((b) => EIGEN[id]?.[b.id]); if (!eigen && c !== 'T') E.stuetzenFalsch++; }
    E.stuetzen = S.length; STUETZEN[id] = S;
    // ── Durchgang, Gebäude, Kulissen ──
    const dg = new Map(), geb = new Map(), aus = new Map(), kul = new Set(); let durchfahrt = null;
    for (const p of meine) {
      const [cx, cy] = feldVon(p.x, p.y), n = Math.ceil(RAUM / F) + 1, unterkante = p.z - RAUM;
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const fx = (cx + i + 0.5) * F, fy = (cy + j + 0.5) * F; if (feldAbstand(p.x, p.y, cx + i, cy + j) >= RAUM) continue;
        const c = zeichen(cx + i, cy + j), k = (cx + i) + ',' + (cy + j);
        if (BEGEHBAR.includes(c)) { if (E.durchgangMin == null || unterkante < E.durchgangMin) E.durchgangMin = r1(unterkante); if (unterkante < DURCHGANG && (!dg.has(k) || dg.get(k).frei > unterkante)) dg.set(k, { feld: [cx + i, cy + j], meter: r1(p.s), frei: r1(unterkante) }); }
        else if (c === '#' && !bauBei(fx, fy).length) { kul.add(k); if (E.kulisse.dachMin == null || unterkante < E.kulisse.dachMin) E.kulisse.dachMin = r1(unterkante); }
      }
      for (const b of bauten) { // Lichtraum: Kugel von 2,5 m um die Schienenmitte gegen den Baukörper (Umriss mal Höhe)
        if (p.x < b.x0 - RAUM || p.x > b.x1 + RAUM || p.y < b.y0 - RAUM || p.y > b.y1 + RAUM || Math.hypot(abstandZu(p.x, p.y, b.umriss), Math.max(0, p.z - b.hoehe)) >= RAUM) continue;
        const eigen = EIGEN[id]?.[b.id], ziel = eigen ? aus : geb, alt = ziel.get(b.id);
        if (!alt || p.s - alt.bisMeter > 3) ziel.set(b.id + ':' + p.s, { gebaeude: b.name, hoehe: b.hoehe, vonMeter: r1(p.s), bisMeter: r1(p.s), feld: [cx, cy], schieneMin: r1(p.z), schieneMax: r1(p.z), ...(eigen ? { grund: eigen } : {}) }), ziel.set(b.id, ziel.get(b.id + ':' + p.s));
        else { alt.bisMeter = r1(p.s); alt.schieneMin = Math.min(alt.schieneMin, r1(p.z)); alt.schieneMax = Math.max(alt.schieneMax, r1(p.z)); }
        // in der Halle gilt der Lichtraum auch nach oben: Schiene + 2,5 m unter dem Dach
        if (b.id === 'polarhalle' && p.z + RAUM > b.hoehe + 0.05) E.dach.push({ meter: r1(p.s), feld: [cx, cy], schiene: r1(p.z), dach: b.hoehe });
      }
      // Kulisse ohne bekannte Höhe: Dach höchstens Schiene − 2,5 m. Bleiben dafür weniger als 3 m, wird die Stelle als Durchfahrt gebaut.
      const inKulisse = zeichen(cx, cy) === '#' && !bauBei(p.x, p.y).length && unterkante < 3 && p.z > -1;
      if (inKulisse) { if (!durchfahrt) { durchfahrt = { vonMeter: r1(p.s), bisMeter: r1(p.s), feld: [cx, cy], schieneMin: r1(p.z) }; E.kulisse.durchfahrten.push(durchfahrt); } else { durchfahrt.bisMeter = r1(p.s); durchfahrt.schieneMin = Math.min(durchfahrt.schieneMin, r1(p.z)); } } else durchfahrt = null;
    }
    E.durchgang = [...dg.values()]; E.gebaeude = [...geb].filter(([k]) => k.includes(':')).map(([, v]) => v); E.ausnahmen = [...aus].filter(([k]) => k.includes(':')).map(([, v]) => v); E.kulisse.felder = kul.size;
    // ── andere Strecken: Schienenmitten mindestens 2 × 2,5 m auseinander ──
    const kr = new Map();
    for (const p of meine) for (const o of nahe(p.x, p.y, 2 * RAUM)) {
      if (o.id === id && bogen(o, p) < 20) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y, o.z - p.z);
      if (E.abstandMin == null || d < E.abstandMin) E.abstandMin = r1(d);
      if (d < 2 * RAUM) { const k = o.id + ':' + Math.round(p.s / 15); if (!kr.has(k) || kr.get(k).abstand > d) kr.set(k, { mit: o.id, meter: r1(p.s), feld: feldVon(p.x, p.y), abstand: r1(d), hoehen: [r1(p.z), r1(o.z)] }); }
    }
    E.kreuzungen = [...kr.values()];
    LICHTRAUM.bahnen[id] = E;
    log(`${id}: ${E.stuetzen} Stützen (${E.imEigenenBau} im eigenen Bau, ${E.portale} Portale), Dach der Halle verletzt an ${E.dach.length} Punkten, größte Weite ${E.groessteWeite} m, Lücken ${E.luecken.length}, falsch stehend ${E.stuetzenFalsch}; Durchgang kleinster Wert ${E.durchgangMin} m, Felder unter 5 m: ${E.durchgang.length}; fremde Gebäude im Lichtraum: ${E.gebaeude.length}, Ausnahmen: ${E.ausnahmen.length}; Kulissenfelder unter der Strecke ${E.kulisse.felder} (Dach höchstens ${E.kulisse.dachMin} m), Durchfahrten ${E.kulisse.durchfahrten.length}; andere Strecken näher als 5 m: ${E.kreuzungen.length} (kleinster Abstand ${E.abstandMin} m)`);
  }
  const B = Object.values(LICHTRAUM.bahnen);
  LICHTRAUM.summe = { stuetzen: B.reduce((s, e) => s + e.stuetzen, 0), stuetzenFalsch: B.reduce((s, e) => s + e.stuetzenFalsch, 0), luecken: B.reduce((s, e) => s + e.luecken.length, 0), durchgangFelder: B.reduce((s, e) => s + e.durchgang.length, 0), gebaeude: B.reduce((s, e) => s + e.gebaeude.length, 0), ausnahmen: B.reduce((s, e) => s + e.ausnahmen.length, 0), kreuzungen: B.reduce((s, e) => s + e.kreuzungen.length, 0), durchfahrten: B.reduce((s, e) => s + e.kulisse.durchfahrten.length, 0) };
  return { STUETZEN, LICHTRAUM };
}
