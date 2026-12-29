// Park-Simulation, Modul sicherheit: rechnet aus dem Raster der Karte die Eintreffzeiten und schreibt js/park/sim/sicherheit/eintreff.gen.js.
//   node tools/park/sim_sicherheit.mjs            schreibt die Datei und druckt die Messwerte
//   node tools/park/sim_sicherheit.mjs --bericht       druckt nur die Zellen über 60 Sekunden als Tabelle, mit „sani“ die der Sanitäter über 180
//   import { rechne } from …                      liefert dasselbe als Wert (Tests)
// Kette je Feld: Bereitschaftsraum → zu Fuß zum Kart → Kart durch die Gänge bis zum Halt am Zugang → 8 Sekunden hinauf → durch die Kulissentür → zu Fuß.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARK } from '../../js/park/daten.gen.js';
import { netz, kartZeiten, FAHRT } from '../../js/park/sim/sicherheit/gangnetz.js';
import { WELTEN, imUmriss, mitte, ortName, feldMeter } from '../../js/park/sim/sicherheit/geo.js';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(HIER, '../../js/park/sim/sicherheit/eintreff.gen.js');

/** Annahmen über das Gehen. Alles hier ist Annahme, die Ziele 60 und 180 Sekunden stehen im Auftrag (Kapitel 11). */
export const GEHEN = {
  bereit: 3.0,       // m/s, Bereitschaft im Laufschritt
  sani: 2.5,         // m/s, Sanitäter mit Ausrüstung
  ringKmh: 30,       // Notarztwagen auf der Ringstraße
  umweg: 1.3,        // Luftlinie mal 1,3 für Wege, die in der Karte fehlen (Notgassen)
  zelle: 8,          // Felder je Zelle (10,24 m)
};
/**
 * Zivilstreifen (Annahme): Der Auftrag lässt die Bereitschaft tagsüber in Zivil arbeiten. Solange der Park offen ist, steht von jedem Raum der Trupp mit Kart B an einem
 * dieser drei Punkte, der Trupp mit Kart A bleibt im Raum. Die Punkte sind gemessen: Von 101 Stellen auf den Wegen decken diese drei alle Felder des Parks ab.
 */
export const STREIFEN = [{ name: 'Netzmachergasse', at: [267, 253] }, { name: 'Pfad der Ahnen', at: [342, 198] }, { name: 'Eisspalte', at: [516, 287] }];
const ZIEL_BEREIT = 60, ZIEL_SANI = 180;

export function rechne() {
  const K = JSON.parse(fs.readFileSync(path.join(HIER, 'data/imaginelane-karte.json'), 'utf8'));
  const R = K.aussen.raster, B = K.aussen.breite, H = K.aussen.hoehe, F = PARK.karte.feld, N = B * H;
  const begehbar = new Uint8Array(N), asphalt = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const c = R[y][x]; if ('.,=_DP'.includes(c)) begehbar[y * B + x] = 1; if (c === '_') asphalt[y * B + x] = 1; }

  // Kürzeste Zeiten über die begehbaren Felder (acht Richtungen, nie über eine Ecke). tempo(i) in m/s.
  function lauf(quellen, tempo) {
    const zeit = new Float64Array(N).fill(Infinity), herkunft = new Int16Array(N).fill(-1);
    const hk = [], ht = [];   // Halde: Feld, Zeit
    const rein = (k, t) => { let i = hk.length; hk.push(k); ht.push(t); while (i > 0) { const p = (i - 1) >> 1; if (ht[p] <= t) break; hk[i] = hk[p]; ht[i] = ht[p]; i = p; } hk[i] = k; ht[i] = t; };
    const raus = () => {
      const k = hk[0], t = ht[0], lk = hk.pop(), lt = ht.pop(), n = hk.length;
      if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && ht[c + 1] < ht[c]) c++; if (ht[c] >= lt) break; hk[i] = hk[c]; ht[i] = ht[c]; i = c; } hk[i] = lk; ht[i] = lt; }
      return [k, t];
    };
    quellen.forEach((q, nr) => { if (q.t < zeit[q.f]) { zeit[q.f] = q.t; herkunft[q.f] = q.nr ?? nr; rein(q.f, q.t); } });
    while (hk.length) {
      const [k, t] = raus();
      if (t > zeit[k]) continue;
      const x = k % B, y = (k - x) / B, v = tempo(k);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= B || ny >= H) continue;
        const n = ny * B + nx;
        if (!begehbar[n] || (dx && dy && (!begehbar[y * B + nx] || !begehbar[ny * B + x]))) continue;
        const nt = t + (dx && dy ? Math.SQRT2 : 1) * F * 2 / (v + tempo(n));
        if (nt < zeit[n]) { zeit[n] = nt; herkunft[n] = herkunft[k]; rein(n, nt); }
      }
    }
    return { zeit, herkunft };
  }
  // Nächstes begehbares Feld zu einem Punkt in Metern (Türlage: an der Seite zum nächsten Weg, wie ANNAHMEN.md).
  function naechstesFeld(m, nur = begehbar) {
    const fx = Math.floor(m[0] / F), fy = Math.floor(m[1] / F);
    let best = null;
    for (let r = 0; r < 80 && (!best || r * F <= best.d + F); r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = fx + dx, y = fy + dy;
        if (x < 0 || y < 0 || x >= B || y >= H || !nur[y * B + x]) continue;
        const d = Math.hypot((x + 0.5) * F - m[0], (y + 0.5) * F - m[1]);
        if (!best || d < best.d) best = { f: y * B + x, d, at: [(x + 0.5) * F, (y + 0.5) * F] };
      }
    }
    return best;
  }

  // 1. Gänge: Graph, Probe gegen die Wegangaben der JSON, Zugänge mit ihrer Tür oben.
  let g = netz(PARK);
  const zugaenge = PARK.gaenge.tueren.map((t) => {
    const at = feldMeter(PARK, t.oben), tuer = naechstesFeld(at);
    return { name: t.name, art: t.art, at: at.map(Math.round), tuer: tuer.at.map(Math.round), tuerWegM: Math.round(tuer.d * 10) / 10, f: tuer.f, wegAbZentrale: t.wegAbZentrale };
  });
  const probe = zugaenge.map((z, i) => ({ name: z.name, json: z.wegAbZentrale, graph: Math.round(kuerzeste(g, 0)[i]) }));

  // 2. Bereitschaft: je Raum die Zeit bis oben an jeder Tür, dann zu Fuß weiter.
  const bereitschaft = (fuss) => PARK.gaenge.raeume.filter((r) => r.name.startsWith('Bereitschaftsraum')).map((r) => {
    const at = mitte(r.umriss), kz = kartZeiten(g, at), zumKart = kz.hin / fuss;
    const oben = kz.sek.map((s, i) => zumKart + s + FAHRT.hubSek + zugaenge[i].tuerWegM / fuss);
    return { name: r.name, at: at.map(Math.round), kart: kz.start.map(Math.round), zumKartSek: Math.round(zumKart * 10) / 10, kartSek: kz.sek.map((s) => Math.round(s * 10) / 10), obenSek: oben.map((s) => Math.round(s * 10) / 10), _oben: oben, lauf: lauf(zugaenge.map((z, i) => ({ f: z.f, t: oben[i] })), () => fuss) };
  });
  const raeume = bereitschaft(GEHEN.bereit), bLauf = raeume.map((r) => r.lauf);

  const zLauf = STREIFEN.map((s) => lauf([{ f: naechstesFeld(s.at).f, t: 0 }], () => GEHEN.bereit));   // Streifen gehen zu Fuß los

  // 3. Sanitäter: zwei je Station. Zu Fuß über das Gelände oder mit einem Kart ab dem nächsten Zugang der Station (Annahme).
  const stationen = ['medizin-1', 'medizin-2'].map((k) => {
    const o = PARK.orte[k], at = feldMeter(PARK, o.tuer), f = naechstesFeld(at).f;
    const fuss = lauf([{ f, t: 0 }], () => GEHEN.sani);
    let a0 = 0, runter = Infinity;
    zugaenge.forEach((z, i) => { const t = fuss.zeit[z.f] + z.tuerWegM / GEHEN.sani + FAHRT.hubSek; if (t < runter) { runter = t; a0 = i; } });
    const kz = kartZeiten(g, feldMeter(PARK, PARK.gaenge.tueren[a0].oben));
    const quellen = [{ f, t: 0 }, ...zugaenge.map((z, i) => ({ f: z.f, t: runter + kz.sek[i] + FAHRT.hubSek + z.tuerWegM / GEHEN.sani }))];
    return { name: o.name, at: at.map(Math.round), zugang: a0, zumKartSek: Math.round(runter * 10) / 10, kartSek: kz.sek.map((s) => Math.round(s * 10) / 10), fuss, mit: lauf(quellen, () => GEHEN.sani) };
  });

  // 4. Defibrillatoren: der nächste über die begehbaren Felder, Weg in Metern.
  const defi = lauf(PARK.sicherheit.defibrillatoren.map((p) => ({ f: naechstesFeld(p).f, t: 0 })), () => 1);
  const statWeg = (k) => Math.min(stationen[0].fuss.zeit[k], stationen[1].fuss.zeit[k]) * GEHEN.sani;

  // 5. Notarztwagen: Fahrzeit über den Asphalt der Ringstraße bis zu den Rettungspunkten, von Station 1 und vom Landeplatz.
  const ringTempo = (k) => (asphalt[k] ? GEHEN.ringKmh / 3.6 : FAHRT.schrittKmh / 3.6);
  const ringAb = (m) => lauf([{ f: naechstesFeld(m).f, t: 0 }], ringTempo).zeit;
  const ring1 = ringAb(stationen[0].at), ringL = ringAb(mitte(PARK.orte.heli.umriss));
  const S = PARK.sicherheit;
  const rettungspunkte = [
    { name: 'Haupteingang', at: S.sektortore[0].at },
    ...S.serviceeingaenge.map((e) => ({ name: e.name, at: e.at })),
    ...S.notausgaenge.map((p, i) => ({ name: 'Notausgang ' + (i + 1), at: p })),
  ].map((p) => {
    // Bis an den Punkt: über den nächsten Asphalt oder über das nächste begehbare Feld, der Rest im Schritttempo mit Umweg.
    const bis = (ring) => Math.round(Math.min(...[naechstesFeld(p.at, asphalt), naechstesFeld(p.at)].map((a) => ring[a.f] + a.d * GEHEN.umweg / (FAHRT.schrittKmh / 3.6))));
    return { name: p.name, at: p.at.map(Math.round), ringSek: bis(ring1), landeSek: bis(ringL) };
  });

  // 6. Zonen je Feld, Zellen, Messwerte.
  const zonen = [...WELTEN, 'betrieb'].map((k) => [k, PARK.orte[k].umriss]);
  const zone = new Int8Array(N).fill(-1);   // 0..4 Zone, 5 Vorplatz, 6 Umland
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const k = y * B + x;
    if (!begehbar[k]) continue;
    const mx = (x + 0.5) * F, my = (y + 0.5) * F;
    let z = zonen.findIndex(([, p]) => imUmriss(p, mx, my));
    if (z < 0) z = '.DP='.includes(R[y][x]) ? 5 : 6;
    zone[k] = z;
  }
  const Z = GEHEN.zelle, ZB = Math.ceil(B / Z), ZH = Math.ceil(H / Z);
  const schicht = (wert, teiler = 1) => {
    const s = new Uint8Array(ZB * ZH).fill(255);
    for (let k = 0; k < N; k++) {
      if (!begehbar[k]) continue;
      const x = k % B, y = (k - x) / B, c = Math.floor(y / Z) * ZB + Math.floor(x / Z), v = Math.min(254, Math.ceil(wert(k) / teiler));
      if (s[c] === 255 || v > s[c]) s[c] = v;
    }
    return s;
  };
  const beste = (k) => Math.min(bLauf[0].zeit[k], bLauf[1].zeit[k], bLauf[2].zeit[k]);
  const tags = (k) => Math.min(beste(k), zLauf[0].zeit[k], zLauf[1].zeit[k], zLauf[2].zeit[k]);
  const sani = (k) => Math.min(stationen[0].mit.zeit[k], stationen[1].mit.zeit[k]);
  const saniFuss = (k) => Math.min(stationen[0].fuss.zeit[k], stationen[1].fuss.zeit[k]);
  // Nächster Defibrillator und nächste Station je Zelle: vom Feld mit dem weitesten Weg.
  const nah = new Uint8Array(ZB * ZH).fill(255), weit = new Float32Array(ZB * ZH).fill(-1), weitS = new Float32Array(ZB * ZH).fill(-1);
  for (let k = 0; k < N; k++) {
    if (!begehbar[k]) continue;
    const x = k % B, y = (k - x) / B, c = Math.floor(y / Z) * ZB + Math.floor(x / Z);
    if (nah[c] === 255) nah[c] = 0;
    if (defi.zeit[k] > weit[c]) { weit[c] = defi.zeit[k]; nah[c] = (nah[c] & 32) | defi.herkunft[k]; }
    if (statWeg(k) > weitS[c]) { weitS[c] = statWeg(k); nah[c] = (nah[c] & 31) | (stationen[1].fuss.zeit[k] < stationen[0].fuss.zeit[k] ? 32 : 0); }
  }
  const schichten = {
    b1: schicht((k) => bLauf[0].zeit[k]), b2: schicht((k) => bLauf[1].zeit[k]), b3: schicht((k) => bLauf[2].zeit[k]),
    z1: schicht((k) => zLauf[0].zeit[k]), z2: schicht((k) => zLauf[1].zeit[k]), z3: schicht((k) => zLauf[2].zeit[k]),
    s1: schicht((k) => stationen[0].mit.zeit[k], 2), s2: schicht((k) => stationen[1].mit.zeit[k], 2),
    nah, defiWeg: schicht((k) => defi.zeit[k], 2), statWeg: schicht(statWeg, 4),
  };

  const NAMEN = ['Reich der Maschinen', 'Hafenstadt', 'Dschungelabenteuer', 'Polarlichterwelt', 'Betriebshof', 'Vorplatz', 'Umland'];
  const mPunkt = (k) => { const x = k % B, y = (k - x) / B; return [Math.round((x + 0.5) * F), Math.round((y + 0.5) * F)]; };
  function messe(wert, ziel, gruppe) {
    const w = [];
    let unter = 0, max = -1, wo = -1;
    for (let k = 0; k < N; k++) {
      if (!begehbar[k] || !gruppe(zone[k])) continue;
      const v = wert(k);
      w.push(v);
      if (v <= ziel) unter++;
      if (v > max) { max = v; wo = k; }
    }
    w.sort((a, b) => a - b);
    const p = wo >= 0 ? mPunkt(wo) : [0, 0];
    return { felder: w.length, unter, ueber: w.length - unter, anteil: Math.round(unter / w.length * 1000) / 10, median: Math.round(w[w.length >> 1]), p90: Math.round(w[Math.floor(w.length * 0.9)]), max: Math.ceil(max), maxOrt: { x: p[0], y: p[1], name: ortName(PARK, p[0], p[1]) } };
  }
  const imPark = (z) => z >= 0 && z <= 4, vorplatz = (z) => z === 5, umland = (z) => z === 6;
  // Zellen über dem Ziel, jede mit Ort und Zeit: im Park und auf dem Vorplatz als Liste [x, y, Sekunden, Ort], im Umland nach Ort geordnet, unter punkte je Zelle [x, y, Sekunden].
  function ueber(wert, ziel) {
    const zellen = new Map();
    for (let k = 0; k < N; k++) {
      if (!begehbar[k]) continue;
      const v = wert(k);
      if (v <= ziel) continue;
      const x = k % B, y = (k - x) / B, c = Math.floor(y / Z) * ZB + Math.floor(x / Z), alt = zellen.get(c);
      if (!alt || v > alt.v) zellen.set(c, { v, k, z: zone[k], felder: (alt?.felder ?? 0) + 1 }); else alt.felder++;
    }
    const park = [], gruppen = new Map();
    for (const [, e] of [...zellen].sort((a, b) => b[1].v - a[1].v)) {
      const p = mPunkt(e.k), name = ortName(PARK, p[0], p[1]);
      if (e.z <= 5) park.push([p[0], p[1], Math.ceil(e.v), name + ' (' + NAMEN[e.z] + ')']);
      else { const gr = gruppen.get(name) ?? { ort: name, zellen: 0, felder: 0, von: Infinity, bis: 0, punkte: [] }; gr.zellen++; gr.punkte.push([p[0], p[1], Math.ceil(e.v)]); gr.felder += e.felder; gr.von = Math.min(gr.von, Math.ceil(e.v)); gr.bis = Math.max(gr.bis, Math.ceil(e.v)); gruppen.set(name, gr); }
    }
    return { park, umland: [...gruppen.values()].sort((a, b) => b.bis - a.bis) };
  }
  // Bauten mit Zugang im Haus haben keinen Raumplan: Luftlinie vom Zugang bis zur fernsten Ecke.
  const hallen = [];
  for (const o of Object.values(PARK.orte)) {
    if (!['attraktion', 'hotel'].includes(o.art) || o.flaeche < 1500) continue;
    let best = null;
    zugaenge.forEach((z, i) => {
      if (!imUmriss(o.umriss, z.at[0], z.at[1])) return;
      const an = Math.min(...raeume.map((r) => r._oben[i] - z.tuerWegM / GEHEN.bereit));
      const ecke = Math.max(...o.umriss.map((p) => Math.hypot(p[0] - z.at[0], p[1] - z.at[1])));
      const sek = Math.ceil(an + ecke / GEHEN.bereit);
      if (!best || sek < best.sek) best = { name: o.name, zugang: z.name, amZugangSek: Math.ceil(an), eckeM: Math.round(ecke), sek };
    });
    if (best) hallen.push(best);
  }
  // Wirkung einer Ausrückezeit, die der Auftrag nicht nennt: Anteil der Felder im Park unter 60 Sekunden.
  const mitVorlauf = [0, 5, 10, 15].map((s) => ({ vorlaufSek: s, anteil: messe((k) => beste(k) + s, ZIEL_BEREIT, imPark).anteil }));
  // Wie stark der Messwert an den Annahmen hängt: dieselbe Rechnung mit je einer geänderten Annahme.
  const variante = (name, fuss, fahrt = {}) => {
    const alt = { ...FAHRT };
    Object.assign(FAHRT, fahrt); g = netz(PARK);
    const l = bereitschaft(fuss).map((r) => r.lauf.zeit), m = messe((k) => Math.min(l[0][k], l[1][k], l[2][k]), ZIEL_BEREIT, imPark);
    Object.assign(FAHRT, alt); g = netz(PARK);
    return { name, anteil: m.anteil, ueber: m.ueber, max: m.max };
  };
  const varianten = [
    variante('Grundannahme', GEHEN.bereit),
    variante('zu Fuß 4 m/s statt 3 m/s', 4),
    variante('zu Fuß 2 m/s (Gedränge)', 2),
    variante('Durchfahrt an Zugängen mit 20 km/h statt Schritttempo', GEHEN.bereit, { schrittKmh: FAHRT.knotenKmh }),
    variante('Hinauf in 4 statt 8 Sekunden', GEHEN.bereit, { hubSek: 4 }),
  ];
  // Weitester Weg aus dem Park zu einem Ausgang (Notausgänge und Haupteingang, Luftlinie mal Umweg): Vorgabe für die Räumung ohne Modul gaeste.
  const ausgaenge = [S.sektortore[0].at, ...S.notausgaenge];
  let raeumWeg = 0, raeumSumme = 0, raeumN = 0;
  for (let k = 0; k < N; k++) {
    if (!begehbar[k] || !imPark(zone[k])) continue;
    const p = mPunkt(k), d = Math.min(...ausgaenge.map((a) => Math.hypot(a[0] - p[0], a[1] - p[1]))) * GEHEN.umweg;
    raeumWeg = Math.max(raeumWeg, d); raeumSumme += d; raeumN++;
  }

  const mess = {
    bereitTag: { ziel: ZIEL_BEREIT, park: messe(tags, ZIEL_BEREIT, imPark), vorplatz: messe(tags, ZIEL_BEREIT, vorplatz), umland: messe(tags, ZIEL_BEREIT, umland), karte: messe(tags, ZIEL_BEREIT, () => true), ueberPark: ueber(tags, ZIEL_BEREIT).park.length },
    bereit: { ziel: ZIEL_BEREIT, park: messe(beste, ZIEL_BEREIT, imPark), vorplatz: messe(beste, ZIEL_BEREIT, vorplatz), umland: messe(beste, ZIEL_BEREIT, umland), karte: messe(beste, ZIEL_BEREIT, () => true), jeWelt: NAMEN.slice(0, 5).map((n, i) => ({ name: n, ...messe(beste, ZIEL_BEREIT, (z) => z === i) })), ueber: ueber(beste, ZIEL_BEREIT), mitVorlauf, varianten, hallen },
    sani: { ziel: ZIEL_SANI, park: messe(sani, ZIEL_SANI, imPark), vorplatz: messe(sani, ZIEL_SANI, vorplatz), umland: messe(sani, ZIEL_SANI, umland), karte: messe(sani, ZIEL_SANI, () => true), ueber: ueber(sani, ZIEL_SANI), nurZuFuss: { park: messe(saniFuss, ZIEL_SANI, imPark), vorplatz: messe(saniFuss, ZIEL_SANI, vorplatz) } },
    defi: { welten: messe((k) => defi.zeit[k], Infinity, (z) => z >= 0 && z <= 3), betrieb: messe((k) => defi.zeit[k], Infinity, (z) => z === 4) },
    station: { welten: messe(statWeg, Infinity, (z) => z >= 0 && z <= 3), betrieb: messe(statWeg, Infinity, (z) => z === 4) },
    raeumung: { maxWegM: Math.round(raeumWeg), mittelWegM: Math.round(raeumSumme / raeumN), ausgaenge: ausgaenge.length },
    probe,
  };
  const daten = {
    zelle: Z, feld: F, breite: ZB, hoehe: ZH,
    annahmen: { ...FAHRT, fussBereit: GEHEN.bereit, fussSani: GEHEN.sani, ringKmh: GEHEN.ringKmh, umweg: GEHEN.umweg },
    zugaenge: zugaenge.map(({ f, wegAbZentrale, ...z }) => z),
    raeume: raeume.map(({ _oben, lauf, ...r }) => r),
    streifen: STREIFEN,
    stationen: stationen.map(({ fuss, mit, ...s }) => s),
    rettungspunkte,
    schichten: Object.fromEntries(Object.entries(schichten).map(([k, s]) => [k, Buffer.from(s).toString('base64')])),
    mess,
  };
  return daten;
}

/** Kürzeste Weglänge im Gangnetz von einem Zugang zu allen Zugängen (Probe gegen weg_ab_zentrale_m der JSON). */
function kuerzeste(g, vonZugang) {
  const d = g.knoten.map((k) => (k.zugang === vonZugang ? 0 : Infinity)), fertig = new Set();
  for (;;) {
    let u = -1;
    d.forEach((v, i) => { if (!fertig.has(i) && v < Infinity && (u < 0 || v < d[u])) u = i; });
    if (u < 0) break;
    fertig.add(u);
    for (const { k, l } of g.knoten[u].nach) d[k] = Math.min(d[k], d[u] + l);
  }
  const aus = [];
  g.knoten.forEach((k, i) => { if (k.zugang >= 0) aus[k.zugang] = d[i]; });
  return aus;
}

export function alsDatei(d) {
  return '// Erzeugt von tools/park/sim_sicherheit.mjs aus tools/park/data/imaginelane-karte.json und js/park/daten.gen.js. Nicht von Hand ändern.\n'
    + '// Zellen zu ' + d.zelle + ' Feldern (' + (d.zelle * d.feld).toFixed(2) + ' m), je Zelle der schlechteste Wert ihrer begehbaren Felder. Schichten: ein Byte je Zelle, 255 = nicht begehbar, 254 = 254 oder mehr (die genaue Zeit steht dann in mess unter ueber).\n'
    + '// b1 bis b3: Sekunden je Bereitschaftsraum. z1 bis z3: Sekunden je Zivilstreife. s1, s2: halbe Sekunden je Sanitätsstation. nah: Nummer des Defibrillators + 32 × Station. defiWeg: Meter / 2. statWeg: Meter / 4.\n'
    + 'export const EINTREFF = ' + JSON.stringify(d) + ';\nexport default EINTREFF;\n';
}

/** Alle Zellen über dem Ziel als Markdown, nach Ort, jede mit Punkt und Zeit (für docs/park/sim-sicherheit.md). wer: 'bereit' oder 'sani'. */
export function bericht(d, wer = 'bereit') {
  const m = d.mess[wer];
  const orte = new Map();
  for (const [x, y, sek, ort] of m.ueber.park) orte.set(ort, [...(orte.get(ort) ?? []), `${x}/${y}: ${sek} s`]);
  const park = ['| Ort | Zellen | Punkt x/y in Metern: Zeit |', '|---|---|---|', ...[...orte].map(([ort, z]) => `| ${ort} | ${z.length} | ${z.join(', ')} |`), ''];
  return [...(orte.size ? park : []), '| Umland | Zellen | Zeit | Punkt x/y in Metern: Sekunden |', '|---|---|---|---|',
    ...m.ueber.umland.map((g) => `| ${g.ort} | ${g.zellen} | ${g.von} bis ${g.bis} s | ${g.punkte.map(([x, y, s]) => `${x}/${y}: ${s}`).join(', ')} |`)].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const t0 = performance.now(), d = rechne(), text = alsDatei(d);
  if (process.argv.includes('--bericht')) { console.log(bericht(d, process.argv.includes('sani') ? 'sani' : 'bereit')); process.exit(0); }
  fs.writeFileSync(ZIEL, text);
  const m = d.mess, z = (x) => `${x.felder} Felder, ${x.anteil} % im Ziel, ${x.ueber} darüber, Median ${x.median} s, 90 % unter ${x.p90} s, höchstens ${x.max} s (${x.maxOrt.name} ${x.maxOrt.x}/${x.maxOrt.y})`;
  console.log(ZIEL, text.length, 'Bytes,', Math.round(performance.now() - t0), 'ms');
  console.log('Probe Gangnetz gegen die Wegangaben der JSON (Meter ab Sicherheitszentrale):', m.probe.map((p) => `${p.name} ${p.json}/${p.graph}`).join(', '));
  d.raeume.forEach((r) => console.log(r.name, 'Kart bei', r.kart.join('/'), 'zum Kart', r.zumKartSek, 's; oben an der Tür (s):', r.obenSek.map((s, i) => d.zugaenge[i].name + ' ' + s).join(', ')));
  console.log('Bereitschaft unter 60 s   Park:', z(m.bereit.park));
  m.bereit.jeWelt.forEach((w) => console.log('   ', w.name + ':', z(w)));
  console.log('   mit den drei Zivilstreifen:', z(m.bereitTag.park), '; Vorplatz:', z(m.bereitTag.vorplatz), '; ganze Außenkarte:', z(m.bereitTag.karte));
  console.log('                          Vorplatz:', z(m.bereit.vorplatz));
  console.log('                          Umland:', z(m.bereit.umland));
  console.log('   Zellen über 60 s im Park und auf dem Vorplatz:', m.bereit.ueber.park.length, m.bereit.ueber.park.map((e) => `${e[3]} ${e[0]}/${e[1]}: ${e[2]} s`).join('; '));
  console.log('                          ganze Außenkarte:', z(m.bereit.karte));
  console.log('   Umland über 60 s:', m.bereit.ueber.umland.map((e) => `${e.ort}: ${e.zellen} Zellen, ${e.von} bis ${e.bis} s`).join('; '));
  console.log('   mit Ausrückezeit:', m.bereit.mitVorlauf.map((e) => `+${e.vorlaufSek} s: ${e.anteil} %`).join(', '));
  console.log('   Varianten:', m.bereit.varianten.map((e) => `${e.name}: ${e.anteil} %, ${e.ueber} Felder darüber, höchstens ${e.max} s`).join('; '));
  console.log('   Hallen (Luftlinie ab Zugang im Haus):', m.bereit.hallen.map((e) => `${e.name}: ${e.sek} s (am Zugang ${e.amZugangSek} s, Ecke ${e.eckeM} m)`).join('; '));
  console.log('Sanitäter unter 180 s     Park:', z(m.sani.park));
  console.log('                          Vorplatz:', z(m.sani.vorplatz));
  console.log('                          Umland:', z(m.sani.umland));
  console.log('   nur zu Fuß             Park:', z(m.sani.nurZuFuss.park));
  console.log('   Zellen über 180 s im Park:', m.sani.ueber.park.length, '; Umland:', m.sani.ueber.umland.map((e) => `${e.ort}: ${e.zellen} Zellen, ${e.von} bis ${e.bis} s`).join('; '));
  d.stationen.forEach((s) => console.log('   ', s.name, 'Kart am Zugang', d.zugaenge[s.zugang].name, 'nach', s.zumKartSek, 's'));
  for (const [n, w] of [['Defibrillator', m.defi], ['Station', m.station]]) console.log(n + ', Weg in Metern: vier Welten Median', w.welten.median, 'höchstens', w.welten.max, '(' + w.welten.maxOrt.name + '); Betriebshof Median', w.betrieb.median, 'höchstens', w.betrieb.max);
  console.log('Rettungspunkte (Notarztwagen ab Station 1 / ab Landeplatz, s):', d.rettungspunkte.map((p) => `${p.name} ${p.ringSek}/${p.landeSek}`).join(', '));
  console.log('Räumung: weitester Weg zu einem Ausgang', m.raeumung.maxWegM, 'm, im Mittel', m.raeumung.mittelWegM, 'm');
}
