// Park-Simulation, Modul netze: Strom mit Notstrom, Kälte, Wärme, Wasserkreislauf, Daten als Netze; Sensoren und Wartung; Ausfälle.
// Vertrag: docs/park/sim.md. Übergabe: docs/park/sim-netze.md. Annahmen: werte.js. Graphen: bau.js. Eine Parkminute: schritt.js.
import { W, VORRANG, literJeStunde } from './werte.js';
import { bau, AKT } from './bau.js';
import { schritt, vonBahnen, erreichbar, gewolltAus, auftrag, ausfall, anlageFertig, leitungFertig, summenNeu, ventileZu, tagNeu } from './schritt.js';

export const MODUL = 'netze';
export const BEFEHLE = {
  generator: 'Notstromgenerator starten oder stoppen: { nr: 1|2, an }',
  schalten: 'Verbraucher ab- oder zuschalten: { was: Verbraucher, an }',
  lastabwurf: 'Lastabwurf nach Vorrang: { ab: 5 } wirft Stufe 5 bis 8 ab, { ab: 0 } hebt ihn auf',
  ventil: 'Ventil schließen oder öffnen: { netz: wasser|trinkwasser|waerme|kaelte, kante, zu }',
  wartung: 'Wartung oder Reparatur beauftragen: { anlage } oder { netz, kante }, auf Wunsch mit Termin { tag, minute }',
  umschalten: 'Netz umschalten, Trennstelle öffnen oder schließen: { netz: strom|daten|wlan, kante, offen }',
  tanken: 'Kraftstoff für die Generatoren bestellen: kommt mit der nächsten Anlieferung um 5:00 Uhr',
  zweitsystem: 'Zweitsystem übernehmen lassen, Übernahme abbrechen oder zurück auf den Server im Park: { an }',
  stoerung: 'Störung auslösen oder mit ende: true beenden: { was: netz|wan, dauer } | { was: schnitt|rohrbruch, netz, kante } | { was: anlage, anlage } | { was: serverbrand }',
  wetter: 'Wetter setzen: { aussen: Tagesmittel in Grad, sonne: 0 bis 1, regen: m³ je Stunde in die Zisterne }',
};

const ROHR = new Set(['wasser', 'trinkwasser', 'waerme', 'kaelte']), KABEL = new Set(['strom', 'daten', 'wlan']);
const GEN = ['bereit', 'Anlauf', 'läuft', 'gestört', 'gestoppt'];
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
const STEHT = /still|stopp|halt|zu$|geschlossen|bereit|aus$|ausfall|defekt|st(ö|oe?)r|evak|sperr|wartung|pr(ü|ue?)f/i;

function zufall(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function neu(PARK, seed = 1) {
  const S = bau(PARK), nv = S.v.length, r = zufall(seed);
  const z = {
    version: 1, seed, uhr: 0, tag: 1, rev: 0, sim: 0,
    wetter: { aussen: W.aussen, sonne: W.sonne, regen: W.regen },
    kanten: {}, da: {}, zu: {}, aus: new Array(nv).fill(0), hat: new Array(nv).fill(1),
    strom: { netz: 1, netzRest: 0, seit: -1, frei: 8, stufe: 8, quelle: 'netz', last: 0, pflicht: 0, kap: W.trafoKw, pv: 0, bezug: 0, tank: S.tankL, tankWarn: 0, bestellt: 0, usv: S.usvKwh, nl: S.nlKwh, nlAn: 0,
      gen: [{ s: 0, anlauf: 0 }, { s: 0, anlauf: 0 }] },
    kaelte: { t: S.halle.soll, q: 0, bedarf: 0, kap: 2 * W.kaelteKw, pel: 0, klein: 1, teil: [0, 0], st: 0, warm: 0 },
    waerme: { speicher: W.speicherKwh / 2, bedarf: 0, abw: 0, kessel: 0, fehlt: 0, deckung: 1, ok: 1 },
    wasser: { volumen: S.wasserM3, zisterne: W.zisterneM3 * 0.7, tr: 0.2, cl: W.chlorZiel, ph: W.phMit, fluss: 0, soll: 0, verf: 0, druck: W.druckBar, pel: 0, leck: 0,
      laeuft: S.A.pumpen.map(() => 0), st: 0, frei: 1, warn: 0, trocken: 0, tief: 0 },
    trink: 0, trinkOk: 1, wlan: 1,
    daten: { aktiv: 'park', laeuft: 1, sync: 0, ueb: -1, ausSeit: -1, verlust: 0, temp: W.serverTemp, loesch: 0, brand: 0, wan: 1, wanRest: 0, pfad: 1, hand: 0 },
    aw: S.anl.map(() => r2(r() * 0.3)), streu: S.anl.map(() => r2(1 + (r() * 2 - 1) * W.streuung)), aok: S.anl.map(() => 1), ast: S.anl.map(() => 0), ajob: S.anl.map(() => 0), akte: S.anl.map(() => []),
    jobs: [], schaden: [], fg: S.fahrten.map(() => -1), fv: S.fahrten.map(() => 0), heute: tagNeu(), gestern: null,
  };
  for (const N of S.liste) { z.kanten[N.key] = new Array(N.kanten.length).fill(0); z.da[N.key] = new Array(nv).fill(0); }
  erreichbar(z, S);
  return z;
}

// Eintrag eines Fahrgeschäfts aus der Lage des Moduls bahnen: dort { fahrgeschaefte: { [eigene Kennung]: { name, status } } }, andere Formen gehen auch
function bahnVon(bl, namen) {
  for (const q of [bl, bl.fahrgeschaefte, bl.bahnen, bl.anlagen]) {
    if (!q || typeof q !== 'object') continue;
    const e = (Array.isArray(q) ? undefined : namen.map(n => q[n]).find(e => e && typeof e === 'object')) ?? (q === bl ? undefined : Object.values(q).find(e => e && (namen.includes(e.id) || namen.includes(e.name))));
    if (e && e.status !== undefined) return e;
  }
}

export function tick(z, t, ctx) {
  const S = bau(ctx.PARK), bl = ctx.lies('bahnen'); z.fv = [];
  for (let r = 0; r < S.fahrten.length; r++) {
    const e = bl ? bahnVon(bl, S.fahrten[r].namen) : undefined, st = e?.status, v = e?.sensoren?.verschleiss;
    z.fg[r] = st === undefined ? -1 : (typeof st === 'string' ? !STEHT.test(st) : !!st) ? 1 : 0;
    z.fv[r] = Number.isFinite(v) ? 1 : 0; if (z.fv[r]) z.aw[S.A.fahrt[r]] = Math.min(1, Math.max(0, v));   // Verschleiß und Wartung der Fahrgeschäfte führt bahnen; hier steht nur, was es nennt
  }
  let abs = (t.tag - 1) * 1440 + t.minute;
  for (let i = t.dt || 1; i > 0; i--) schritt(z, S, abs++, ctx);
  z.rev++;
}

export function befehl(z, b, ctx) {
  const S = bau(ctx.PARK), abs = z.uhr, s = z.strom, dz = z.daten;
  const sag = (art, schwere, ort, text, mehr) => ctx.melde({ art: 'netze-' + art, ort, schwere, text, tag: ((abs / 1440) | 0) + 1, minute: abs % 1440, ...mehr });
  const ja = text => (z.rev++, { ok: true, text }), nein = text => ({ ok: false, text });
  const kante = (netz, id) => {
    const N = S.netze[netz];
    if (id === undefined || id === null) return Math.min(N.kanten.length - 1, (ctx.rng() * N.kanten.length) | 0);
    if (typeof id === 'string') return N.kmap.get(id) ?? N.kmap.get(id.split('-').reverse().join('-')) ?? -1;
    return Number.isInteger(id) && id >= 0 && id < N.kanten.length ? id : -1;
  };
  if (!b) return nein('Kein Befehl.');
  switch (b.art) {
    case 'generator': {
      const g = s.gen[b.nr - 1], netz = s.netz && z.aok[S.A.trafo];
      if (!g) return nein('Es gibt Generator 1 und 2.');
      if (!b.an) { if (g.s === 3) return nein('Der Generator ist gestört oder in Wartung.'); g.s = netz ? 0 : 4; g.anlauf = 0; return ja(`Generator ${b.nr} gestoppt` + (netz ? '.' : '. Er startet erst wieder auf Befehl oder nach der Rückkehr des Netzes.')); }
      if (g.s === 3) return nein('Der Generator ist gestört oder in Wartung.');
      if (g.s === 1 || g.s === 2) return nein('Der Generator läuft schon.');
      if (s.tank <= 0) return nein('Der Tank ist leer.');
      g.s = 1; g.anlauf = W.genAnlauf;
      return ja(`Generator ${b.nr} startet` + (netz ? ' zum Probelauf.' : '.'));
    }
    case 'schalten': {
      const i = S.vmap.get(b.was);
      if (i === undefined) return nein('Unbekannter Verbraucher: ' + b.was);
      z.aus[i] = b.an ? 0 : 1; summenNeu(z);
      return ja(`${S.v[i].name} ist ${b.an ? 'zugeschaltet' : 'abgeschaltet'}.`);
    }
    case 'lastabwurf': {
      if (b.ab !== 0 && !(Number.isInteger(b.ab) && b.ab >= 2 && b.ab <= 8)) return nein('ab ist 0 oder eine Vorrangstufe von 2 bis 8. Vorrang 1 bleibt immer am Netz.');
      s.frei = b.ab ? b.ab - 1 : 8;
      return ja(b.ab ? `Lastabwurf ab Vorrang ${b.ab} (${VORRANG[b.ab]}).` : 'Lastabwurf aufgehoben. Zugeschaltet wird, was die Quelle trägt.');
    }
    case 'ventil': case 'umschalten': {
      const rohr = b.art === 'ventil', zu = rohr ? !!b.zu : !!b.offen;
      if (!(rohr ? ROHR : KABEL).has(b.netz)) return nein(rohr ? 'Ventile gibt es in wasser, trinkwasser, waerme und kaelte.' : 'Trennstellen gibt es in strom, daten und wlan.');
      const e = kante(b.netz, b.kante ?? -1);
      if (e < 0) return nein('Unbekannte Leitung: ' + b.kante);
      const k = S.netze[b.netz].kanten[e];
      if (z.kanten[b.netz][e] === 2) {
        const sch = z.schaden.find(x => x.netz === b.netz && x.e === e);
        if (!rohr || !zu || sch.zu) return nein(rohr && zu ? 'Die Ventile sind schon zu.' : 'Die Leitung ist defekt. Erst reparieren.');
        ventileZu(z, S, sch, sag, 0);
        return ja(`Ventile an ${k.id} geschlossen.`);
      }
      z.kanten[b.netz][e] = zu ? 1 : 0; erreichbar(z, S);
      return ja(`${S.netze[b.netz].name}: ${k.id} ist ${zu ? (rohr ? 'abgesperrt' : 'getrennt') : (rohr ? 'offen' : 'geschlossen')}.`);
    }
    case 'wartung': {
      const heute = ((abs / 1440) | 0) + 1, tag = b.tag ?? heute, minute = b.minute ?? 0;
      if (!(Number.isInteger(tag) && tag >= 1 && Number.isInteger(minute) && minute >= 0 && minute < 1440)) return nein('Termin: tag ab 1, minute 0 bis 1439.');
      const ab = b.tag == null && b.minute == null ? 0 : (tag - 1) * 1440 + minute;   // nur die Uhrzeit genannt: heute
      if (b.anlage !== undefined) {
        const a = S.amap.get(b.anlage);
        if (a === undefined) return nein('Unbekannte Anlage: ' + b.anlage);
        if (z.aok[a] && vonBahnen(z, S, a)) return nein(`${S.anl[a].name}: Die Wartung plant die Bahntechnik (Modul bahnen).`);
        const grund = auftrag(z, S, a, '', -1, ab);
        return grund ? nein(grund + '.') : ja(`${W.gruppen[S.anl[a].g]}: ${z.aok[a] ? 'Wartung' : 'Reparatur'} an ${S.anl[a].name} ist beauftragt.`);
      }
      if (!ROHR.has(b.netz) && !KABEL.has(b.netz)) return nein('Anlage oder Netz mit Leitung nennen.');
      const e = kante(b.netz, b.kante ?? -1);
      if (e < 0) return nein('Unbekannte Leitung: ' + b.kante);
      const grund = auftrag(z, S, -1, b.netz, e, ab);
      return grund ? nein(grund + '.') : ja(`Reparatur der Leitung ${S.netze[b.netz].kanten[e].id} ist beauftragt.`);
    }
    case 'tanken': {
      if (s.bestellt) return nein('Kraftstoff ist schon bestellt.');
      if (s.tank > S.tankL - 1) return nein('Der Tank ist voll.');
      s.bestellt = 1;
      return ja(`${Math.round(S.tankL - s.tank)} Liter Kraftstoff bestellt. Sie kommen mit der Anlieferung um 5:00 Uhr.`);
    }
    case 'zweitsystem': {
      if (b.an) {
        if (!dz.wan) return nein('Keine Verbindung zum Zweitsystem.');
        if (dz.aktiv === 'zweit' || dz.ueb > 0) return nein('Das Zweitsystem führt schon oder übernimmt gerade.');
        dz.ueb = W.uebernahme; dz.hand = dz.laeuft && z.aok[S.A.server] ? 1 : 0;   // läuft der Server im Park noch, bleibt das Zweitsystem bis zum Gegenbefehl
        return ja(`Das Zweitsystem übernimmt in ${W.uebernahme} Minuten.`);
      }
      if (dz.ueb > 0) { dz.ueb = -1; dz.hand = 0; return ja('Die Übernahme ist abgebrochen.'); }
      if (dz.aktiv === 'park') return nein('Der Server im Park führt schon.');
      if (!dz.laeuft) return nein('Der Server im Park läuft nicht.');
      dz.aktiv = 'park'; dz.hand = 0; dz.ausSeit = -1; dz.sync = abs; erreichbar(z, S);
      return ja('Der Server im Park führt wieder.');
    }
    case 'stoerung': {
      const dauer = b.dauer ?? W.stoerDauer, wieLang = dauer ? ` für ${dauer} Minuten.` : ' bis auf Weiteres.';   // dauer 0: bis ende
      if ((b.was === 'netz' || b.was === 'wan') && !b.ende && !(Number.isInteger(dauer) && dauer >= 0 && dauer <= W.stoerMax)) return nein(`dauer ist eine ganze Zahl von 0 bis ${W.stoerMax} Minuten, 0 heißt bis ende: true.`);
      if (b.was === 'netz') {
        s.netz = b.ende ? 1 : 0; s.netzRest = b.ende ? 0 : dauer;
        return ja(b.ende ? 'Das Netz von außen ist wieder da.' : 'Netzausfall von außen' + wieLang);
      }
      if (b.was === 'wan') {
        dz.wan = b.ende ? 1 : 0; dz.wanRest = b.ende ? 0 : dauer;
        return ja(b.ende ? 'Die Leitung zum Zweitsystem steht wieder.' : 'Die Leitung zum Zweitsystem ist unterbrochen' + wieLang);
      }
      if (b.was === 'anlage') {
        const a = S.amap.get(b.anlage);
        if (a === undefined) return nein('Unbekannte Anlage: ' + b.anlage);
        if (b.ende) { if (z.aok[a]) return nein('Die Anlage ist nicht ausgefallen.'); anlageFertig(z, S, a, sag, abs, 'Reparatur'); return ja(`${S.anl[a].name} läuft wieder.`); }
        if (!z.aok[a]) return nein('Die Anlage ist schon ausgefallen.');
        ausfall(z, S, a, sag, abs, b.grund || 'Störung');
        return ja(`${S.anl[a].name} ist ausgefallen.`);
      }
      if (b.was === 'serverbrand') {
        if (b.ende) {
          if (!dz.brand) return nein('Im Serverraum brennt es nicht.');
          dz.loesch = 0; anlageFertig(z, S, S.A.server, sag, abs, 'Reparatur');
          return ja('Der Brand ist gelöscht, der Serverraum ist wieder frei.');
        }
        if (dz.brand) return nein('Im Serverraum brennt es schon.');
        const loescht = z.aok[S.A.loesch];
        dz.brand = 1; dz.loesch = loescht ? W.loeschSperre : W.loeschVonHand;
        sag('gasloeschung', 4, 'raum-serverraum', 'Brand im Serverraum: ' + (loescht ? 'Die Gaslöschanlage hat ausgelöst.' : 'Die Gaslöschanlage ist defekt, das Notfallteam löscht von Hand.') + ` Der Raum ist ${dz.loesch} Minuten gesperrt.`, { geloescht: !!loescht });
        ausfall(z, S, S.A.server, sag, abs, 'Brand');
        return ja('Brand im Serverraum.');
      }
      if (b.was === 'schnitt' || b.was === 'rohrbruch') {
        const rohr = b.was === 'rohrbruch', netz = b.netz || (rohr ? 'wasser' : 'strom');
        if (!(rohr ? ROHR : KABEL).has(netz)) return nein(rohr ? 'Rohre gibt es in wasser, trinkwasser, waerme und kaelte.' : 'Kabel gibt es in strom, daten und wlan.');
        const e = kante(netz, b.ende ? b.kante ?? -1 : b.kante);
        if (e < 0) return nein('Unbekannte Leitung: ' + b.kante);
        if (b.ende) { if (z.kanten[netz][e] !== 2) return nein('Die Leitung ist nicht defekt.'); leitungFertig(z, S, netz, e, sag, abs); return ja(`${S.netze[netz].kanten[e].id} ist wieder in Ordnung.`); }
        if (z.kanten[netz][e] === 2) return nein('Die Leitung ist schon defekt.');
        const k = S.netze[netz].kanten[e];
        z.kanten[netz][e] = 2; z.schaden.push({ netz, e, rohr: rohr ? 1 : 0, zu: rohr ? 0 : 1, nass: 0, seit: abs }); erreichbar(z, S);
        if (rohr) sag('rohrbruch', 3, k.id, `Sensor meldet Druckabfall: Rohrbruch im Servicegang ${k.id} (${S.netze[netz].name}).`, { netz, kante: k.id, sek: 0 });
        else sag('kabelschnitt', 3, k.id, `${S.netze[netz].name}: Leitung ${k.id} ist unterbrochen.`, { netz, kante: k.id });
        return ja(`${rohr ? 'Rohrbruch' : 'Schnitt'} in ${k.id}.`);
      }
      return nein('Unbekannte Störung: ' + b.was);
    }
    case 'wetter': {
      const w = z.wetter;
      if (Number.isFinite(b.aussen)) w.aussen = Math.min(50, Math.max(-40, b.aussen));
      if (Number.isFinite(b.sonne)) w.sonne = Math.min(1, Math.max(0, b.sonne));
      if (Number.isFinite(b.regen)) w.regen = Math.max(0, b.regen);
      return ja(`Wetter: ${w.aussen} Grad im Tagesmittel, Sonne ${w.sonne}, Regen ${w.regen} m³ je Stunde.`);
    }
  }
  return nein('Unbekannter Befehl: ' + b.art);
}

// Ist Verbraucher i im Netz n versorgt?
function versorgt(z, S, i, n) {
  switch (n) {
    case 'strom': return z.hat[i] > 0;
    case 'daten': return !!z.da.daten[i] && z.daten.aktiv !== 'keins';
    case 'wlan': return !!z.da.wlan[i] && !!z.wlan;
    case 'wasser': return !!z.da.wasser[i] && !!z.wasser.frei;
    case 'waerme': return !!z.da.waerme[i] && !!z.waerme.ok;
    case 'kaelte': return !!z.da.kaelte[i] && z.kaelte.kap > 0 && (i === S.I.halle || !!z.kaelte.klein);
    case 'trinkwasser': return !!z.da.trinkwasser[i] && !!z.trinkOk;   // reicht der Hausanschluss nicht, fällt der Druck überall
  }
  return !!z.da[n][i];
}

// Sensorwerte einer Anlage aus Verschleiß und Betrieb: Vibration in mm/s, Temperatur in Grad
function sensor(z, S, a) {
  const w = Math.min(1, z.aw[a]), an = S.anl[a], laeuft = z.aok[a] && z.ajob[a] !== 2 && (an.akt !== AKT.gen || z.strom.gen[an.nr].s === 2);
  return { vibration: r1(laeuft ? 1.2 * (1 + 3.5 * w * w) : 0), temperatur: r1(laeuft ? 45 + 30 * w : 20) };
}

// Teure Teile der Lage entstehen erst, wenn jemand sie liest
const faul = (o, name, baue) => Object.defineProperty(o, name, { enumerable: true, configurable: true, get() { const w = baue(); Object.defineProperty(o, name, { value: w, enumerable: true }); return w; } });

const lagen = new WeakMap();
export function lage(z, ctx) {
  const alt = lagen.get(z);
  if (alt && alt.rev === z.rev) return alt.wert;
  const S = bau(ctx.PARK), s = z.strom, k = z.kaelte, wm = z.waerme, wa = z.wasser, dz = z.daten;
  // fehlt: ungewollt ohne Versorgung (Störung). abgeschaltet: ohne Versorgung, weil es ein Mensch so geschaltet hat; das ist keine Störung.
  const fehlt = {}, abgeschaltet = {}, dran = {}, amNetz = s.quelle === 'netz', gewollt = (n, i) => n === 'strom' ? gewolltAus(z, S, i, amNetz) : z.zu[n].includes(i);
  for (const N of S.liste) {
    let n = 0, g = 0;
    for (const i of N.vi) if (!versorgt(z, S, i, N.key)) { if (gewollt(N.key, i)) g++; else n++; }
    fehlt[N.key] = n; abgeschaltet[N.key] = g; dran[N.key] = N.vi.length;
  }
  const defekt = n => z.schaden.filter(b => b.netz === n).length, heil = n => !defekt(n);
  const gesperrt = z.schaden.filter(b => b.rohr && b.zu).map(b => S.netze[b.netz].kanten[b.e]).filter(e => S.gangNb.has(S.paarKey(e.a, e.b)));
  const genBereit = s.tank > 0 ? s.gen.filter(g => g.s !== 3 && g.s !== 4).length : 0, genLast = s.quelle === 'notstrom' ? s.last : 0;
  const literH = genLast ? literJeStunde(genLast, s.gen.filter(g => g.s === 2).length) : literJeStunde(W.pflichtKw, s.gen.length);
  const kaelteStatus = a => !z.aok[a] ? 'gestört' : z.ajob[a] === 2 ? 'Wartung' : z.hat[S.I.kaelte] === 1 ? 'läuft' : 'ohne Strom';
  const plan = () => S.anl.map((an, a) => {
    const jeTag = an.rate * z.streu[a] * (an.akt === AKT.fahrt ? W.offenBis - W.offenVon : 1440);
    return { anlage: an.id, name: an.name, gruppe: W.gruppen[an.g], verschleiss: Math.round(z.aw[a] * 100), faelligInTagen: an.akt === AKT.gen || vonBahnen(z, S, a) ? null : r1(Math.max(0, (W.hinweis - z.aw[a]) / jeTag)) };
  }).sort((x, y) => (x.faelligInTagen ?? 1e9) - (y.faelligInTagen ?? 1e9));
  const wert = {
    strom: { ok: s.quelle === 'netz' && !fehlt.strom, last: r1(s.last), reserve: r1(s.kap - s.last), einheit: 'kW', quelle: s.quelle, kapazitaet: s.kap, vorrangBis: s.stufe, freigabeBis: s.frei,
      photovoltaik: r1(s.pv), bezug: r1(s.bezug), ausfallSeit: s.seit, ohne: fehlt.strom, angeschlossen: dran.strom,
      batterie: { prozent: Math.round(s.usv / S.usvKwh * 100), minuten: Math.round(s.usv / S.usvKw * 60) }, notlicht: { an: !!s.nlAn, prozent: Math.round(s.nl / S.nlKwh * 100) } },
    notstrom: { ok: genBereit > 0, last: r1(s.pflicht), reserve: r1(genBereit * W.genKw - s.pflicht), einheit: 'kW', abgabe: r1(genLast),
      generatoren: s.gen.map((g, n) => ({ nr: n + 1, status: GEN[g.s], raum: S.anl[S.A.gen[n]].raum })) },
    kaelte: { ok: k.st === 0 && !k.warm && heil('kaelte') && !fehlt.kaelte, last: r1(k.bedarf), reserve: r1(k.kap - k.bedarf), einheit: 'kW', leistung: r1(k.q), halle: r2(k.t), soll: S.halle.soll,
      anlagen: { A: kaelteStatus(S.A.ka), B: kaelteStatus(S.A.kb) }, ohne: fehlt.kaelte, angeschlossen: dran.kaelte },
    waerme: { ok: !!wm.ok && heil('waerme') && !fehlt.waerme, last: r1(wm.bedarf), reserve: r1(wm.abw + Math.min(W.speicherKw, wm.speicher * 60) + (z.hat[S.I.kessel] === 1 && z.aok[S.A.kessel] ? W.kesselKw : 0) - wm.bedarf), einheit: 'kW',
      abwaerme: r1(wm.abw), kessel: r1(wm.kessel), speicher: Math.round(wm.speicher), fehlt: r1(wm.fehlt), ohne: fehlt.waerme, angeschlossen: dran.waerme },
    wasser: { ok: wa.st < 2 && !wa.leck && heil('wasser') && !fehlt.wasser, last: r1(wa.soll), reserve: r1(wa.verf - wa.soll), einheit: 'm³/h', pumpen: wa.laeuft.reduce((x, y) => x + y, 0), ohne: fehlt.wasser, angeschlossen: dran.wasser },
    trinkwasser: { ok: heil('trinkwasser') && !fehlt.trinkwasser, last: r1(z.trink), reserve: r1(W.trinkM3h - z.trink), einheit: 'm³/h', fehlt: r1(Math.max(0, z.trink - W.trinkM3h)), ohne: fehlt.trinkwasser, angeschlossen: dran.trinkwasser },
    daten: { ok: dz.aktiv === 'park' && !fehlt.daten, last: dran.daten - fehlt.daten - abgeschaltet.daten, reserve: dz.wan && dz.aktiv === 'park' ? 1 : 0, einheit: 'Anschlüsse', aktiv: dz.aktiv, abgleichVor: z.uhr - dz.sync,
      uebernahmeIn: dz.ueb, verlust: dz.verlust, serverraum: r1(dz.temp), gesperrt: dz.loesch, zweitsystem: !!dz.wan, ohne: fehlt.daten, angeschlossen: dran.daten },
    wlan: { ok: !!z.wlan && !fehlt.wlan, last: dran.wlan - fehlt.wlan - abgeschaltet.wlan, reserve: 0, einheit: 'Anschlüsse', ohne: fehlt.wlan, angeschlossen: dran.wlan },
    tankstand: { liter: Math.round(s.tank), prozent: Math.round(s.tank / S.tankL * 100), reichweite: r1(s.tank / literH), bestellt: !!s.bestellt },
    hallentemperatur: r2(k.t),
    wasserwerte: { ph: r2(wa.ph), truebung: r2(wa.tr), chlor: r2(wa.cl), druck: r2(wa.druck), durchfluss: Math.round(wa.fluss), pegel: r1(wa.volumen / S.wasserM3 * 100), zisterne: Math.round(wa.zisterne), leck: Math.round(wa.leck) },
    gaenge: { gesperrt: gesperrt.map(e => ({ kante: e.id, von: S.kn[e.a], bis: S.kn[e.b] })) },
    gaengeGesperrt: [...new Set(gesperrt.map(e => S.gangNb.get(S.paarKey(e.a, e.b))))],   // Nummern in PARK.gaenge.stuecke, so liest es das Modul betrieb
    ortOhneStrom: fehlt.strom + abgeschaltet.strom ? S.v.filter((c, i) => !z.hat[i]).map(c => c.id) : [],   // Kennungen wie in verbraucher; betrieb liest daraus, welche Küche kalt bleibt
    heute: Object.fromEntries(Object.entries(z.heute).map(([n, x]) => [n, r1(x)])),
  };
  for (const N of S.liste) { wert[N.key].schaeden = defekt(N.key); wert[N.key].abgeschaltet = abgeschaltet[N.key]; }
  // je Verbraucher: versorgt ja oder nein, je Netz einzeln
  faul(wert, 'verbraucher', () => Object.fromEntries(S.v.map((c, i) => {
    const o = { name: c.name, vorrang: c.v, versorgt: true };
    for (const n of c.braucht) { o[n] = versorgt(z, S, i, n); if (!o[n]) o.versorgt = false; }
    if (z.aus[i] || c.braucht.some(n => !o[n] && gewollt(n, i))) o.abgeschaltet = true;
    if (z.hat[i] === 2) o.batterie = true;
    return [c.id, o];
  })));
  faul(wert, 'wartung', () => {
    const p = plan();
    return {
      offen: z.jobs.map(j => ({ was: j.a >= 0 ? S.anl[j.a].id : S.netze[j.netz].kanten[j.e].id, netz: j.netz || null, art: j.rep ? 'Reparatur' : 'Wartung', gruppe: W.gruppen[j.g], rest: Math.ceil(j.rest), laeuft: !!j.lauf, ab: j.ab })),
      faellig: p.filter(x => { const a = S.amap.get(x.anlage); return x.verschleiss >= W.hinweis * 100 && !z.ajob[a] && !vonBahnen(z, S, a); }).map(x => x.anlage),
      ausgefallen: S.anl.filter((an, a) => !z.aok[a]).map(an => an.id), plan: p,
      schaeden: z.schaden.map(b => { const j = z.jobs.find(j => j.netz === b.netz && j.e === b.e); return { netz: b.netz, kante: S.netze[b.netz].kanten[b.e].id, art: b.rohr ? 'Rohrbruch' : 'Schnitt', dicht: !!b.zu, seitMinuten: z.uhr - b.seit, auftrag: j ? (j.lauf ? 'in Arbeit' : 'beauftragt') : '' }; }),
      techniker: { tag: S.K.techniker, nacht: W.nachtTechniker, gruppen: Object.fromEntries(W.gruppen.map((g, i) => [g, W.gruppenStaerke[i]])) },
    };
  });
  faul(wert, 'anlagen', () => Object.fromEntries(S.anl.map((an, a) => [an.id,
    { name: an.name, gruppe: W.gruppen[an.g], ok: !!z.aok[a], verschleiss: Math.round(z.aw[a] * 100), ...(!vonBahnen(z, S, a) && sensor(z, S, a)), auftrag: ['', 'beauftragt', 'in Arbeit'][z.ajob[a]], akte: z.akte[a].length }])));
  faul(wert, 'fahrgeschaefte', () => Object.fromEntries(S.fahrten.map((f, r) => {
    const a = S.A.fahrt[r], o = { id: f.id, strom: z.hat[f.ort] > 0, wasser: !f.wasser || (!!wa.frei && !!z.da.wasser[f.ort]), anlage: !!z.aok[a] && z.ajob[a] !== 2 };
    o.frei = o.strom && o.wasser && o.anlage;
    return [f.name, o];
  })));
  lagen.set(z, { rev: z.rev, wert });
  return wert;
}

// Röntgenblick: je Netz die Linien in Metern mit Zustand. art: ring, speise, haupt, stich, anschluss. ebene: gang (6 m unter Gelände) oder oben.
export function linien(z, ctx) {
  const S = bau(ctx.PARK), aus = {};
  for (const N of S.liste) {
    const zk = z.kanten[N.key], lebt = N.key === 'strom' ? z.strom.quelle !== 'aus' && z.strom.quelle !== 'batterie' : N.key === 'daten' ? z.daten.aktiv !== 'keins' : N.key === 'wlan' ? !!z.wlan
      : N.key === 'wasser' ? z.wasser.fluss > 0 : N.key === 'waerme' ? !!z.waerme.ok : N.key === 'kaelte' ? z.kaelte.kap > 0 : true;
    const l = N.kanten.map((k, e) => ({ id: k.id, art: k.art, ebene: N.ebene, farbe: N.farbe, punkte: [N.kn[k.a], N.kn[k.b]], laenge: r1(k.m),
      zustand: zk[e] === 2 ? 'defekt' : zk[e] === 1 ? (ROHR.has(N.key) ? 'zu' : 'offen') : lebt ? 'ok' : 'aus' }));
    for (const i of N.vi) {
      const c = S.v[i], an = c.an[N.key];
      l.push({ id: 'anschluss-' + c.id, art: 'anschluss', ebene: N.ebene, farbe: N.farbe, ort: c.id, punkte: [N.kn[an.k], c.at], laenge: r1(an.m), zustand: versorgt(z, S, i, N.key) ? 'ok' : 'aus' });
    }
    aus[N.key] = l;
  }
  return aus;
}

// Digitale Akte einer Anlage: Einträge mit Tag, Minute, Vorgang und Verschleiß davor
export function akte(z, ctx, anlage) {
  const a = bau(ctx.PARK).amap.get(anlage);
  return a === undefined ? [] : z.akte[a].map(([abs, was, w]) => ({ tag: ((abs / 1440) | 0) + 1, minute: abs % 1440, was, verschleiss: w }));
}

// Sind Besucher-WLAN und Betriebsnetz getrennt? Sucht gemeinsame Knoten und einen Weg vom einen ins andere. bruecken: zusätzliche Verbindungen [KnotenWlan, KnotenDaten].
export function datentrennung(S, bruecken = []) {
  const A = S.netze.wlan, B = S.netze.daten, f = [];
  const gleich = A.kid.filter(id => B.kid.includes(id));
  if (gleich.length) f.push('Besucher-WLAN und Betriebsnetz teilen sich Knoten: ' + gleich.join(', '));
  if (A.ebene === B.ebene) f.push('Besucher-WLAN und Betriebsnetz liegen in derselben Trasse.');
  const nach = new Map();
  const kante = (x, y) => { (nach.get(x) || nach.set(x, []).get(x)).push(y); (nach.get(y) || nach.set(y, []).get(y)).push(x); };
  for (const k of A.kanten) kante('wlan:' + A.kid[k.a], 'wlan:' + A.kid[k.b]);
  for (const k of B.kanten) kante('daten:' + B.kid[k.a], 'daten:' + B.kid[k.b]);
  for (const [x, y] of bruecken) kante('wlan:' + x, 'daten:' + y);
  const gesehen = new Set(['wlan:' + A.kid[A.quelle]]), stapel = [...gesehen];
  while (stapel.length) for (const y of nach.get(stapel.pop()) || []) if (!gesehen.has(y)) { gesehen.add(y); stapel.push(y); }
  const drueben = [...gesehen].filter(x => x.startsWith('daten:'));
  if (drueben.length) f.push(`Vom Besucher-WLAN führt ein Weg ins Betriebsnetz (${drueben.length} Knoten erreichbar, zuerst ${drueben[0].slice(6)}).`);
  return f;
}

export function pruefe(z, ctx) {
  const S = bau(ctx.PARK), f = [];
  // Anschluss: jeder Verbraucher hängt in jedem Netz, das er braucht, mit einem Weg zur Quelle
  for (const N of S.liste) {
    const da = erreicht(N, -1);
    for (const i of N.vi) if (!da[S.v[i].an[N.key].k]) f.push(`${S.v[i].name}: kein Weg zur Quelle im Netz ${N.name}.`);
    if (N.key === 'strom' || N.key === 'daten') N.kanten.forEach((k, e) => {
      if (k.art !== 'ring' && k.art !== 'speise') return;
      const d2 = erreicht(N, e), ab = N.vi.filter(i => !d2[S.v[i].an[N.key].k]).length;
      if (ab) f.push(`${N.name}: Ein Schnitt in ${k.id} trennt ${ab} Verbraucher.`);
    });
  }
  for (const c of S.v) for (const n of c.braucht) if (!c.an[n]) f.push(`${c.name}: nicht am Netz ${n} angeschlossen.`);
  for (const id of ['raum-sicherheitszentrale', 'raum-serverraum', 'medizin-1', 'medizin-2', 'sanitaet', 'hafenhotel', 'polarhotel', 'raum-kaeltezentrale'])
    if (!(S.v[S.vmap.get(id)].v <= W.pflichtStufe)) f.push(`${id}: hängt nicht am Notstrom.`);
  f.push(...datentrennung(S));
  if (W.gruppenStaerke.reduce((x, y) => x + y, 0) !== S.K.techniker) f.push(`Technikergruppen zählen ${W.gruppenStaerke.reduce((x, y) => x + y, 0)}, im Detailbuch stehen ${S.K.techniker}.`);
  if (W.genKw < W.pflichtKw) f.push('Ein Generator trägt die Pflichtlast nicht allein.');
  if (S.tankL < S.K.notstromStunden * literJeStunde(W.pflichtKw, S.A.gen.length)) f.push(`Der Tank reicht an der Pflichtlast keine ${S.K.notstromStunden} Stunden.`);
  // Zustand
  const s = z.strom;
  if (!(s.tank >= 0 && s.tank <= S.tankL)) f.push('Tankstand außerhalb des Tanks: ' + s.tank);
  if (!(s.usv >= 0 && s.usv <= S.usvKwh + 1e-9)) f.push('Batteriepuffer außerhalb der Kapazität: ' + s.usv);
  if (!Number.isFinite(z.kaelte.t)) f.push('Hallentemperatur ist keine Zahl.');
  if (z.daten.aktiv === 'keins' && z.daten.laeuft) f.push('Der Server im Park läuft, aber niemand hat Daten.');
  if (!(z.wasser.volumen >= 0 && z.wasser.volumen <= S.wasserM3 + 1e-6 && z.wasser.zisterne >= 0 && z.wasser.zisterne <= W.zisterneM3)) f.push('Wasserstand außerhalb der Becken.');
  if (z.aw.some(w => !(w >= 0))) f.push('Verschleiß unter null.');
  for (const j of z.jobs) if (j.a >= 0 ? !z.ajob[j.a] : z.kanten[j.netz][j.e] !== 2) f.push('Auftrag ohne Anlass: ' + JSON.stringify(j));
  for (const N of S.liste) if (z.kanten[N.key].length !== N.kanten.length) f.push(`Zustand passt nicht zum Netz ${N.name}.`);
  return f;
}

// Erreichbarkeit im heilen Netz, auf Wunsch ohne eine Leitung
function erreicht(N, ohne) {
  const da = new Uint8Array(N.n), stapel = [N.quelle];
  da[N.quelle] = 1;
  while (stapel.length) { const nb = N.nb[stapel.pop()]; for (let i = 0; i < nb.length; i += 2) if (nb[i] !== ohne && !da[nb[i + 1]]) { da[nb[i + 1]] = 1; stapel.push(nb[i + 1]); } }
  return da;
}

// Festes des Moduls für Tests und Ansicht (Graphen, Verbraucher, Anlagen); nur lesen
export const aufbau = PARK => bau(PARK);
