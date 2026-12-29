// Park-Simulation, Modul netze: baut aus PARK die Netze als Graphen, die Verbraucher und die Anlagen. Fest je PARK, kein Zustand.
import { W, ART, EIGEN, TRINK, FAHRT, ANLAGEN, FAHRT_ANLAGE, NETZE, PROFIL, literJeStunde } from './werte.js';

const cache = new WeakMap();
export function bau(PARK) {
  let S = cache.get(PARK);
  if (!S) cache.set(PARK, S = baue(PARK));
  return S;
}

const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const slug = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const mitte = u => [u.reduce((s, p) => s + p[0], 0) / u.length, u.reduce((s, p) => s + p[1], 0) / u.length];
const inhalt = u => Math.abs(u.reduce((s, p, i) => s + p[0] * u[(i + 1) % u.length][1] - u[(i + 1) % u.length][0] * p[1], 0)) / 2;
const laenge = l => l.reduce((s, p, i) => i ? s + d(l[i - 1], p) : 0, 0);
const zahl = (text, re) => { const m = re.exec(text || ''); if (!m) throw new Error('netze: Zahl fehlt in PARK: ' + re); return +m[1]; };
const zeile = (tab, re) => { const z = tab && tab.zeilen.find(z => re.test(z[0])); if (!z) throw new Error('netze: Zeile fehlt in PARK: ' + re); return z; };
export const AKT = { immer: 0, fahrt: 1, gen: 2, kaelte: 3, pumpe: 4, kessel: 5, filter: 6 };

// Kürzeste Wege in einem kleinen Graphen (höchstens rund 100 Knoten): Abstand und Vorgängerkante je Knoten.
export function wege(n, kanten, start, gewicht, ohne = -1) {
  const dist = new Array(n).fill(Infinity), vor = new Array(n).fill(-1), fest = new Array(n).fill(false);
  dist[start] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!fest[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) return { dist, vor };
    fest[u] = true;
    for (let e = 0; e < kanten.length; e++) {
      if (e === ohne) continue;
      const k = kanten[e], w = k.a === u ? k.b : k.b === u ? k.a : -1;
      if (w < 0) continue;
      const nd = dist[u] + (gewicht ? gewicht(k, e) : k.m);
      if (nd < dist[w]) { dist[w] = nd; vor[w] = e; }
    }
  }
}

function baue(PARK) {
  const tabs = Object.values(PARK.tabellen.detailbuch);
  const g5 = tabs.find(t => /^G5/.test(t.ueber)), pers = tabs.find(t => /^H\./.test(t.ueber)), fahr = tabs.find(t => /^C1/.test(t.ueber));
  const K = {
    notstromStunden: zahl(zeile(g5, /^Energiezentrale/)[1], /(\d+) Stunden/),
    usvStunden: zahl(zeile(g5, /^Serverraum/)[1], /(\d+) Stunden/),
    techniker: +zeile(pers, /^Technik/)[2],
    hallenSoll: zahl(PARK.orte.polarhalle.info, /(\d+) Grad/),
  };

  // Knoten und Stücke des Gangnetzes: Trassen aller unterirdischen Netze
  const kn = [], kid = [], kmap = new Map();
  const knoten = p => {
    const id = p[0] + '/' + p[1];
    if (!kmap.has(id)) { kmap.set(id, kn.length); kn.push([p[0], p[1]]); kid.push(id); }
    return kmap.get(id);
  };
  const gang = PARK.gaenge.stuecke.map(([a, b]) => { const i = knoten(a), j = knoten(b); return { id: kid[i] + '-' + kid[j], a: i, b: j, m: d(kn[i], kn[j]) }; });
  const nah = (p, nur) => { let b = -1; for (let i = 0; i < kn.length; i++) if ((!nur || nur.has(i)) && (b < 0 || d(p, kn[i]) < d(p, kn[b]))) b = i; return b; };
  const paarKey = (a, b) => a < b ? a * 1000 + b : b * 1000 + a;

  // Verbraucher: Orte, Räume unten, Innenaufteilung, Unterkünfte, dazu Technik ohne eigenen Ort
  const v = [], vmap = new Map();
  const neuV = (id, name, art, at, fl, hoehe, eigen) => {
    const A = { ...ART[art], ...(EIGEN[id] || {}), ...(eigen || {}) };
    const gesch = A.geschosse && hoehe ? Math.max(1, Math.round(hoehe / W.geschossHoehe)) : 1;
    vmap.set(id, v.length);
    v.push({ id, name, art, at: [at[0], at[1]], fl: Math.round(fl), bgf: Math.round(fl * gesch), v: A.v, kw: A.kw ?? fl * gesch * A.wm2 / 1000, profil: A.p, p: PROFIL[A.p],
      braucht: A.n.split(' '), tw: A.tw ?? fl * gesch * (TRINK[art] || 0), nl: /platz|parken|wasser|technik/.test(art) ? 0 : Math.min(8, 0.3 + fl * 0.0008), an: {} });
  };
  for (const [id, o] of Object.entries(PARK.orte)) if (o.art !== 'zone') neuV(id, o.name, o.art, mitte(o.umriss), o.flaeche, o.hoehe);
  for (const r of PARK.gaenge.raeume) neuV('raum-' + slug(r.name.split(' · ')[0]), r.name, 'raum', mitte(r.umriss), inhalt(r.umriss));
  for (const r of PARK.innen) neuV('innen-' + slug(r.name), r.name, /Eisbar|Tempelsaal|Tempelbar/.test(r.name) ? 'gastro' : /Shop/.test(r.name) ? 'shop' : 'attraktion', r.at, r.b * r.t);
  for (const u of PARK.unterkuenfte) neuV('unterkunft-' + slug(u.name), u.name, 'unterkunft', u.at, 0);
  const idx = id => { if (!vmap.has(id)) throw new Error('netze: Verbraucher fehlt: ' + id); return vmap.get(id); };
  const gangMeter = gang.reduce((s, g) => s + g.m, 0);
  neuV('gangnetz', 'Servicegänge: Licht, Lüftung, Kameras', 'technik', v[idx('raum-sicherheitszentrale')].at, 0, 0, { kw: gangMeter * W.gangBreite * W.gangWm2 / 1000 });
  neuV('ladepunkte', 'Ladepunkte am Besucherparkplatz', 'technik', v[idx('parkplatz')].at, 0, 0, { v: 8, kw: W.ladeKw, p: 'laden' });
  neuV('spitzenkessel', 'Spitzenkessel Fernwärme', 'technik', v[idx('raum-kaeltezentrale')].at, 0, 0, { v: 4, kw: 0 });
  const I = { zentrale: idx('raum-sicherheitszentrale'), server: idx('raum-serverraum'), kaelte: idx('raum-kaeltezentrale'), wasserauf: idx('raum-wasseraufbereitung'),
    kessel: idx('spitzenkessel'), kassen: idx('kassen'), halle: idx('polarhalle'), verwaltung: idx('zentrale'), energie: idx('energie') };

  // Netze unter der Erde: Hauptleitung aus PARK.leitungen, Stichleitungen entlang der Gänge
  const netze = {}, liste = [], haeuser = v.filter(c => c.art !== 'unterkunft' && c.art !== 'technik');
  const fertig = (def, N) => {
    // wo: wie ein Mensch das Stück nennt, nach dem nächsten Haus oder Raum; die Kennung sind Koordinaten
    for (const k of N.kanten) { const m = mitte([N.kn[k.a], N.kn[k.b]]); k.wo = 'Höhe ' + haeuser.reduce((b, c) => d(c.at, m) < d(b.at, m) ? c : b).name.split(' · ')[0]; }
    N.key = def.key; N.name = def.name; N.einheit = def.einheit; N.farbe = N.farbe || def.farbe;
    N.n = N.kn.length;
    N.nb = N.kn.map(() => []);
    N.kmap = new Map();
    N.kanten.forEach((k, e) => { N.nb[k.a].push(e, k.b); N.nb[k.b].push(e, k.a); N.kmap.set(k.id, e); });
    const dran = new Set([N.quelle]);
    for (const k of N.kanten) { dran.add(k.a); dran.add(k.b); }
    N.vi = [];
    v.forEach((c, i) => {
      if (!c.braucht.includes(def.key)) return;
      let b = -1;
      for (const k of dran) if (b < 0 || d(c.at, N.kn[k]) < d(c.at, N.kn[b])) b = k;
      c.an[def.key] = { k: b, m: d(c.at, N.kn[b]) };
      N.vi.push(i);
    });
    netze[def.key] = N; liste.push(N);
  };
  for (const def of NETZE) {
    if (def.stiche === 'wege') continue;
    const N = { ebene: 'gang', kn, kid, kanten: [] }, paar = new Set();
    const add = (a, b, art, zus = '') => { N.kanten.push({ id: kid[a] + '-' + kid[b] + zus, a, b, m: d(kn[a], kn[b]), art }); paar.add(paarKey(a, b)); };
    let drin = false;
    for (const l of PARK.leitungen) {
      if (l.name) drin = !!def.linie && l.name.startsWith(def.linie);
      if (!drin) continue;
      N.farbe = N.farbe || l.farbe;
      const ix = l.linie.map(p => { const i = nah(p); if (d(p, kn[i]) > 2) throw new Error('netze: Leitungspunkt ohne Gangknoten: ' + p); return i; });
      const zu = ix.indexOf(ix[ix.length - 1]), ring = zu < ix.length - 1;   // Ring: der letzte Punkt kam schon vor
      for (let i = 1; i < ix.length; i++) {
        const art = !ring ? 'haupt' : i <= zu ? 'speise' : 'ring';
        add(ix[i - 1], ix[i], art);
        if (art === 'speise' && W.speiseDoppelt) add(ix[i - 1], ix[i], art, ' B');
      }
    }
    const haupt = new Set(); for (const k of N.kanten) { haupt.add(k.a); haupt.add(k.b); }
    const bei = id => nah(v[idx(id)].at);
    N.quelle = def.key === 'strom' || def.key === 'trinkwasser' ? bei('energie') : def.key === 'daten' ? bei('raum-serverraum')
      : def.key === 'wasser' ? nah(v[I.wasserauf].at, haupt) : bei('raum-kaeltezentrale');
    if (def.key === 'daten') N.wan = bei('zentrale');
    if (def.stiche === 'alle') { for (const g of gang) if (!paar.has(paarKey(g.a, g.b))) add(g.a, g.b, 'stich'); }
    if (def.stiche === 'bedarf') {
      // Von der Quelle zu jedem Verbraucher den kürzesten Weg durch die Gänge legen, vorhandene Leitungen bevorzugt
      const w = wege(kn.length, gang, N.quelle, g => paar.has(paarKey(g.a, g.b)) ? g.m * 0.001 : g.m);
      for (const c of v) {
        if (!c.braucht.includes(def.key)) continue;
        for (let k = nah(c.at); w.vor[k] >= 0;) { const g = gang[w.vor[k]]; if (!paar.has(paarKey(g.a, g.b))) add(g.a, g.b, 'stich'); k = g.a === k ? g.b : g.a; }
      }
    }
    fertig(def, N);
  }

  // Besucher-WLAN: eigenes Netz über der Erde entlang der Wege, kein gemeinsamer Knoten mit dem Betriebsnetz
  {
    const def = NETZE.find(n => n.stiche === 'wege'), wkn = [], wid = [], wmap = new Map(), kanten = [];
    const wk = p => { const id = 'w' + p[0] + '/' + p[1]; if (!wmap.has(id)) { wmap.set(id, wkn.length); wkn.push([p[0], p[1]]); wid.push(id); } return wmap.get(id); };
    const teil = [], f = i => teil[i] === i ? i : (teil[i] = f(teil[i]));
    const add = (a, b, art) => { kanten.push({ id: wid[a] + '-' + wid[b], a, b, m: d(wkn[a], wkn[b]), art }); teil[f(a)] = f(b); };
    const stuecke = [];
    for (const w of PARK.wege) for (let i = 1; i < w.linie.length; i++) stuecke.push([wk(w.linie[i - 1]), wk(w.linie[i])]);
    for (let i = 0; i < wkn.length; i++) teil[i] = i;
    for (const [a, b] of stuecke) add(a, b, 'haupt');
    const nahe = [];
    for (let i = 0; i < wkn.length; i++) for (let j = i + 1; j < wkn.length; j++) if (d(wkn[i], wkn[j]) <= W.wlanSprung) nahe.push([d(wkn[i], wkn[j]), i, j]);
    nahe.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    for (const [, i, j] of nahe) if (f(i) !== f(j)) add(i, j, 'stich');
    let q = 0; for (let i = 1; i < wkn.length; i++) if (d(v[I.kassen].at, wkn[i]) < d(v[I.kassen].at, wkn[q])) q = i;
    fertig(def, { ebene: 'oben', kn: wkn, kid: wid, kanten, quelle: q });
  }

  // Gangnetz selbst: für Sperrung und Umleitung
  const gangNb = new Map(gang.map((g, e) => [paarKey(g.a, g.b), e]));

  // Fahrgeschäfte (Detailbuch C1) und Anlagen mit Sensoren
  const fahrten = fahr.zeilen.map(z => {
    const name = z[0], F = FAHRT[name];
    if (!F) throw new Error('netze: Fahrgeschäft ohne Antriebsdaten: ' + name);
    const b = PARK.bahnen.find(b => b.name.includes(name));
    return { name, id: b ? b.id : 'fahrt-' + slug(name), ort: idx(F.ort), kw: F.kw, g: F.g, wasser: !!F.wasser, halle: !!F.halle, namen: [b && b.id, name, b && b.name].filter(Boolean) };
  });
  const anl = ANLAGEN.map(a => ({ ...a, akt: AKT[a.akt], nr: a.nr || 0, rate: 1 / (a.tage * 1440) }));
  fahrten.forEach((f, r) => anl.push({ id: f.id, name: f.name, g: f.g, akt: AKT.fahrt, nr: r, ...FAHRT_ANLAGE, rate: 1 / (FAHRT_ANLAGE.tage * (W.offenBis - W.offenVon)) }));
  const amap = new Map(anl.map((a, i) => [a.id, i]));
  const ai = id => amap.get(id);
  const A = { trafo: ai('trafo'), gen: [ai('generator-1'), ai('generator-2')], usv: ai('usv'), pv: ai('photovoltaik'), ka: ai('kaelte-a'), kb: ai('kaelte-b'), kessel: ai('kessel'),
    pumpen: anl.map((a, i) => a.akt === AKT.pumpe ? i : -1).filter(i => i >= 0), filter: ai('filter'), server: ai('server'), kuehl: ai('serverkuehlung'), loesch: ai('gasloeschanlage'), wlan: ai('wlan'),
    fahrt: fahrten.map(f => ai(f.id)) };

  // Polarlichterhalle als Wärmespeicher: Verlust je Kelvin und Speichermasse aus Fläche, Höhe und Umriss
  const ph = PARK.orte.polarhalle, wand = laenge([...ph.umriss, ph.umriss[0]]) * ph.hoehe;
  const halle = {
    soll: K.hallenSoll,
    H: ((wand + ph.flaeche) * W.uHalle + W.hallenLuft * W.luftWaerme * (1 - W.wrg)) / 1000,                                   // kW je Kelvin
    C: (ph.flaeche * ph.hoehe * W.luftWaerme + (ph.flaeche * W.bodenDicke + wand * W.wandDicke) * W.betonRho * W.betonC) / 1000,   // kWh je Kelvin
    fahrten: fahrten.map((f, r) => f.halle ? r : -1).filter(r => r >= 0),
  };
  const klein = Object.entries(W.kleinKaelte).map(([id, kw]) => ({ i: idx(id), kw }));
  const waerme = netze.waerme.vi.map(i => {
    const c = v[i];
    if (c.art === 'hotel') return { i, ua: c.bgf * W.hotelUa / 1000, innen: 20, immer: 1, ww: zahl(PARK.orte[c.id].info, /(\d+) Zimmer/) * W.wwKw };
    if (i === I.halle) return { i, halle: 1 };
    return { i, ua: c.fl * W.warteUa / 1000, innen: 18, immer: 0, ww: 0 };
  });

  // Wasser im Kreislauf: Hafenbecken, Kanäle, Rafting, Wildwasserbahn
  const becken = PARK.wasser.find(w => w.name === 'Hafenbecken');
  const wasserM3 = (becken ? inhalt(becken.linie) * W.kanalTiefe : 0)
    + PARK.wasser.filter(w => w !== becken).reduce((s, w) => s + laenge(w.linie), 0) * W.kanalBreite * W.kanalTiefe
    + PARK.wasserfahrten.reduce((s, w) => s + laenge([...w.linie, w.linie[0]]), 0) * W.raftingBreite * W.raftingTiefe + W.wildwasserM3;

  // Photovoltaik: Betriebshof, Hotels, Parkplatzdächer
  const pv = { betriebshof: 0, hotels: 0, parkplaetze: 0 };
  for (const c of v) {
    if (c.art === 'betrieb' && c.id !== 'heli') pv.betriebshof += c.fl * W.pvDach * W.pvKwJeM2;
    if (c.art === 'hotel') pv.hotels += c.fl * W.pvDach * W.pvKwJeM2;
    if (c.art === 'parken') pv.parkplaetze += c.fl * W.pvParkplatz * W.pvKwJeM2;
  }
  const nlKw = v.reduce((s, c) => s + c.nl, 0);

  return {
    K, v, vmap, I, netze, liste, gang, gangNb, paarKey, kn, kid, fahrten, anl, amap, A, halle, klein, waerme, wasserM3, pv, pvKwp: pv.betriebshof + pv.hotels + pv.parkplaetze,
    nlKw, nlKwh: nlKw * W.notlichtStunden, usvKw: v[I.server].kw + v[I.zentrale].kw, usvKwh: (v[I.server].kw + v[I.zentrale].kw) * K.usvStunden,
    tankL: Math.ceil(K.notstromStunden * literJeStunde(W.pflichtKw, A.gen.length) / 1000) * 1000,
    pflicht: v.map((c, i) => c.v <= W.pflichtStufe ? i : -1).filter(i => i >= 0),
  };
}
