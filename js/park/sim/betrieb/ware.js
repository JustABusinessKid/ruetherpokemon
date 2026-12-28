// Weg der Ware (Detailbuch G1) in sieben Schritten: Voranmeldung, Ausweisprüfung am Serviceeingang Ost, Rampe, Zentrallager,
// Elektrotransporter zu den Teillagern nach Parkschluss, Küchen holen morgens, Leergut und Müll fahren zurück.
// Dazu Bestand und Meldebestand je Artikel, Bestellungen, Verbrauch aus den verkauften Essen.
import { ARTIKEL, ARTIKEL_NR, BETRIEBE, LAGERTAGE, LAGERNAME, hunger, offenNachPlan, GAESTE_VORGABE, WELTEN_ALLE, WELT_KURZ, TOR_AUF } from './stationen.js';
import { fahre, KNOTEN_VON, leere, uhrzeit, SPEISE_KG, WERT_KG, FRISCH_KG } from './dienste.js';

export const LADEN = 10, ABLADEN = 10;                       // Minuten je Transporter am Zentrallager und am Teillager (eigene Annahme)
export const DAUER = { ausweis: 3, rampe: 10, lager: 15 };   // Minuten für Schritt 2, 3 und 4 (eigene Annahme)
export const NACHSCHUB_AB = 1215, HOLEN = 405;               // 20:15 Uhr nach Parkschluss, 6:45 Uhr vor dem Frühstück (eigene Annahme)
// Rampe, Temperatur: Ware kommt mit dem ersten Wert an und darf den zweiten nicht überschreiten; sie erwärmt sich, solange der Wagen wartet (eigene Annahme).
export const TEMPERATUR = { kuehl: [4, 7], tk: [-20, -15] }, ERWAERMUNG = 0.05;
// Rampe, Menge und Haltbarkeit: Anteil der Posten, die zu knapp geliefert werden (dann 70 Prozent), und der Frischposten mit zu kurzer Haltbarkeit (eigene Annahme).
export const MINDER = 0.02, MINDER_ANTEIL = 0.7, KURZ = 0.01;
// Zufall ohne eigenen Zustand: aus dem Tageswurf des Personals (kommt aus ctx.rng) und einer Nummer, also unabhängig von dt.
const wurf = (a, b) => { let t = (Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(b + 1, 0x85EBCA6B)) >>> 0; t ^= t >>> 15; t = Math.imul(t, 0x2C1B3C6D); t ^= t >>> 12; t = Math.imul(t, 0x297A2D39); t ^= t >>> 15; return (t >>> 0) / 4294967296; };
const N = ARTIKEL.length, null_ = () => new Array(N).fill(0), summe = l => l.reduce((a, b) => a + b, 0), eins = v => Math.round(v * 10) / 10;

export function neuWare() {
  const zl = ARTIKEL.map(a => a.hoechst), tl = ARTIKEL.map(a => a.direkt ? 0 : a.ziel);
  return { zl, tl, ku: null_(), verkauft: null_(), entgangen: null_(), aus: null_(), offen: null_(), gemeldet: null_(), dauer: null_(), umsatz: 0, ohne: {}, hand: {},
    bestellungen: [], nr: 0, fenster: [300, 360], lieferung: null, nachschub: null,
    heute: { angeliefert: 0, abgelehnt: 0, verteilt: 0, geholt: 0, leergut: 0, verschenkt: 0 }, gestern: null,
    bilanz: { anfang: summe(zl) + summe(tl), geliefert: 0, verkauft: 0, verworfen: 0, verbraucht: 0 } };
}

// Schritt 1: Voranmeldung mit Kennzeichen und Lieferschein. Geliefert wird im nächsten Lieferfenster (am Folgetag).
export function bestelle(u, i, menge) {
  const w = u.z.w, a = ARTIKEL[i], platz = Math.max(0, a.hoechst - w.zl[i] - w.offen[i]);
  menge = Math.min(menge == null ? platz : menge, platz);
  if (!(menge > 0)) return null;
  const b = { nr: ++w.nr, a: i, menge, tag: u.tag + 1, status: 'angemeldet', kennzeichen: `F-IL ${1000 + (u.tag * 37 + Object.keys(LAGERTAGE).indexOf(a.kat) * 101) % 9000}`, schein: `LS-${u.tag}-${w.nr}` };
  w.bestellungen.push(b); w.offen[i] += menge; w.gemeldet[i] = 0;
  return b;
}

// Meldebestand: Unterschreitung erzeugt eine Bestellung. Casual und Dauerbestellung bestellen selbst, in der Simulation muss der Parkleiter bestellen.
function meldebestand(u) {
  const w = u.z.w, fehlt = [];
  let bestellt = 0;
  for (let i = 0; i < N; i++) {
    if (w.zl[i] + w.offen[i] > ARTIKEL[i].melde) { w.gemeldet[i] = 0; continue; }
    if (u.casual || w.dauer[i]) { if (bestelle(u, i)) bestellt++; } else if (!w.gemeldet[i]) { w.gemeldet[i] = 1; fehlt.push(ARTIKEL[i]); }
  }
  if (bestellt) u.melde('bestellt', 1, `Bestellt: ${bestellt} Posten, Lieferung morgen um ${uhrzeit(w.fenster[0])} Uhr.`);
  if (fehlt.length) u.melde('meldebestand', 2, `Meldebestand unterschritten, Bestellung fehlt: ${fehlt.length} Artikel (${fehlt.slice(0, 3).map(a => a.name).join(', ')}${fehlt.length > 3 ? ', …' : ''}).`, { artikel: fehlt.map(a => a.id) });
}

// Schritte 2 bis 4 im Lieferfenster.
function lieferung(u) {
  const { z, minute, uhr, tag } = u, w = z.w, zeilen = () => w.bestellungen.filter(b => b.status === 'angemeldet' && b.tag <= tag);
  if (minute === w.fenster[0] && !w.lieferung && zeilen().length) {
    w.lieferung = { schritt: 2, ab: uhr, seit: -1, gewartet: 0 };
    u.melde('ware-ankunft', 1, `Lieferung am Serviceeingang Ost: ${zeilen().length} Posten, Kennzeichen und Lieferscheine sind angemeldet.`, { schritt: 1 });
  }
  const l = w.lieferung;
  if (!l) return;
  const warte = (frei, text) => { if (l.seit >= 0) return false; if (frei) { l.seit = uhr; l.gewartet = 0; return false; } if (!l.gewartet) { l.gewartet = 1; u.melde('ware-wartet', 2, text, { schritt: l.schritt }); } return true; };
  if (l.schritt === 2) {
    if (warte(u.ist('sich-zaun') >= 1, 'Die Lieferung wartet am Serviceeingang Ost: Für die Ausweisprüfung fehlt die Sicherheit.') || uhr - l.seit < DAUER.ausweis) return;
    l.schritt = 3; l.seit = -1; u.melde('ware-ausweis', 1, 'Ausweise geprüft, die Poller fahren herunter.', { schritt: 2 });
  } else if (l.schritt === 3) {
    if (warte(u.ist('rein-plaetze') + u.ist('lager') >= 2, 'Die Lieferung wartet an der Rampe: Für die Warenannahme fehlen zwei Personen.')) return;
    if (l.stand == null) l.stand = l.seit - l.ab;                       // so lange stand der Wagen, bis die Prüfung begann
    if (uhr - l.seit < DAUER.rampe) return;
    let warm = 0, kurz = 0, minder = 0;
    for (const b of zeilen()) {
      const a = ARTIKEL[b.a], t = TEMPERATUR[a.kat], los = wurf(z.p.versatz + tag, b.nr);
      const zuWarm = !!t && t[0] + ERWAERMUNG * l.stand > t[1], zuKurz = a.kat === 'kuehl' && los < KURZ;   // Haltbarkeit reicht nicht für die zwei Tage Lagerdauer
      if (zuWarm || zuKurz) { b.status = 'abgelehnt'; w.offen[b.a] -= b.menge; w.heute.abgelehnt += b.menge; if (zuWarm) warm++; else kurz++; continue; }
      if (los > 1 - MINDER) { const fehlt = b.menge * (1 - MINDER_ANTEIL); b.menge -= fehlt; w.offen[b.a] -= fehlt; minder++; }   // Menge: gezählt wird, was auf der Rampe steht
      b.status = 'rampe';
    }
    l.schritt = 4; l.seit = uhr;
    const text = [warm && `${warm} Posten abgelehnt, die Kühlkette war nach ${l.stand} Minuten Standzeit unterbrochen`, kurz && `${kurz} Posten abgelehnt, die Haltbarkeit ist zu kurz`, minder && `${minder} Posten mit Mindermenge angenommen`].filter(Boolean);
    u.melde('ware-rampe', warm ? 3 : kurz || minder ? 2 : 1, text.length ? `Rampe: ${text.join('; ')}.` : 'Rampe: Menge, Temperatur und Haltbarkeit geprüft, alles in Ordnung.', { schritt: 3, abgelehnt: warm + kurz, mindermenge: minder });
  } else if (uhr - l.seit >= DAUER.lager) {
    const je = {};
    for (const b of w.bestellungen) if (b.status === 'rampe') { b.status = 'geliefert'; w.zl[b.a] += b.menge; w.offen[b.a] -= b.menge; w.heute.angeliefert += b.menge; w.bilanz.geliefert += b.menge; je[ARTIKEL[b.a].kat] = (je[ARTIKEL[b.a].kat] || 0) + b.menge; }
    w.lieferung = null;
    u.melde('ware-eingelagert', 1, `Aufzug ins Zentrallager, eingelagert: ${Object.keys(je).map(k => `${LAGERNAME[k]} ${Math.round(je[k])}`).join(', ') || 'nichts'}.`, { schritt: 4 });
  }
}

// Schritt 5: nach Parkschluss fahren Elektrotransporter die Teillager an. Je Lagerkraft im Dienst ein Transporter, höchstens zwei.
function nachschub(u) {
  const { z, minute, uhr } = u, w = z.w;
  if (minute === NACHSCHUB_AB) w.nachschub = { rest: [...WELTEN_ALLE], unterwegs: 0, gewartet: 0 };
  const n = w.nachschub;
  if (!n || !n.rest.length || minute < NACHSCHUB_AB) return;
  const kraefte = Math.min(2, u.da('lager'));
  if (minute >= 1320 && !kraefte) { u.melde('nachschub-aus', 3, `Der Nachschub fällt aus für: ${n.rest.map(w => WELT_KURZ[w]).join(', ')}. Im Zentrallager ist niemand im Dienst.`, { welten: n.rest }); n.rest = []; return; }
  if (!kraefte && !n.gewartet) { n.gewartet = 1; u.melde('nachschub-wartet', 2, 'Der Nachschub wartet: Im Zentrallager ist niemand im Dienst.'); }
  while (n.unterwegs < kraefte && n.rest.length) { n.unterwegs++; z.v.touren.push({ art: 'nachschub', welt: n.rest.shift(), phase: 0, f: null, bis: uhr + LADEN }); }
}
function tourNachschub(u, t) {
  const { z, uhr } = u, w = z.w;
  if (t.phase === 0 || t.phase === 2) {                                   // geladen oder abgeladen: losfahren
    const hin = t.phase === 0, f = fahre(z, 'ware', hin ? KNOTEN_VON.lager : KNOTEN_VON[t.welt], hin ? KNOTEN_VON[t.welt] : KNOTEN_VON.lager, uhr, (hin ? 'Nachschub ' : 'Leergut und Müll ') + WELT_KURZ[t.welt]);
    if (f.umleitung && hin) u.melde('umleitung', 2, `Der Transporter zum Teillager ${WELT_KURZ[t.welt]} fährt ${f.aussen ? 'über die Außenroute' : 'eine Umleitung'}.`, { ort: t.welt });
    t.f = f.nr; t.phase++;
    return true;
  }
  if (t.phase === 1) {                                                    // am Teillager: einen vollen Betriebstag auffüllen
    let menge = 0, knapp = 0;
    ARTIKEL.forEach((a, i) => { if (a.welt !== t.welt || a.direkt) return; const n = Math.max(0, Math.min(w.zl[i], a.ziel - w.tl[i])); w.zl[i] -= n; w.tl[i] += n; menge += n; if (w.tl[i] < a.ziel - 1e-9) knapp++; });
    w.heute.verteilt += menge;
    u.melde('nachschub', knapp ? 2 : 1, `Teillager ${WELT_KURZ[t.welt]} aufgefüllt: ${Math.round(menge)} Portionen${knapp ? `, bei ${knapp} Artikeln reicht das Zentrallager nicht` : ''}.`, { schritt: 5, ort: t.welt, knapp });
    t.f = null; t.bis = uhr + ABLADEN; t.phase = 2;
    return true;
  }
  const kg = leere(z, t.welt);                                            // Schritt 7: zurück am Betriebshof
  w.heute.leergut += kg; if (w.nachschub) w.nachschub.unterwegs--;
  u.melde('rueckfahrt', 1, `Leergut und Müll aus ${WELT_KURZ[t.welt]} sind am Betriebshof: ${Math.round(kg)} kg.`, { schritt: 7, ort: t.welt });
  return false;
}
export const TOUR_WARE = { nachschub: tourNachschub };

// Schritt 6: morgens holen die Küchen aus dem Teillager (die Kantine direkt aus dem Zentrallager).
function holen(u) {
  const w = u.z.w;
  let menge = 0;
  ARTIKEL.forEach((a, i) => { if (a.id === 'reinigung:mittel') return; const quelle = a.direkt ? w.zl : w.tl, n = Math.max(0, Math.min(quelle[i], a.ziel - w.ku[i])); quelle[i] -= n; w.ku[i] += n; menge += n; });
  w.heute.geholt += menge;
  u.melde('kuechen-holen', 1, `Die Küchen holen ${Math.round(menge)} Portionen aus den Teillagern.`, { schritt: 6 });
}

// Verbrauch aus den verkauften Essen. Vorgabe ohne das Modul gaeste: 10.000 Gäste mit 24 Euro Gastronomie pro Kopf, verteilt nach Hunger über den Tag.
// Aus ctx.lies('gaeste') gelten, wenn vorhanden: essen[betrieb] (Portionen je Minute) oder imPark (Gäste im Park, skaliert die Vorgabe).
export const betriebOffen = (w, b, minute) => w.hand[b.id] ? w.hand[b.id] === 'auf' : offenNachPlan(b, minute);
function verbrauch(u) {
  const { z, minute } = u, w = z.w, g = u.gaeste, faktor = typeof g?.imPark === 'number' ? Math.min(1.5, g.imPark / GAESTE_VORGABE) : 1;
  for (const b of BETRIEBE) {
    if (!betriebOffen(w, b, minute)) continue;
    const besetzt = u.da(b.id) >= 1, h = hunger(minute) / b.hunger * faktor, fest = typeof g?.essen?.[b.id] === 'number' ? g.essen[b.id] / b.artikel.length : -1, tonne = z.a.welt[b.welt];
    if (!besetzt && !w.ohne[b.id]) { w.ohne[b.id] = 1; u.melde('ohne-personal', 3, `${b.name} verkauft nicht: Niemand ist im Dienst.`, { ort: b.id }); }
    for (const i of b.artikel) {
      const a = ARTIKEL[i], d = fest >= 0 ? fest : a.plan * h, v = besetzt ? Math.min(w.ku[i], d) : 0;
      if (v > 0) { w.ku[i] -= v; w.verkauft[i] += v; w.umsatz += v * a.preis; w.bilanz.verkauft += v; if (a.kat === 'getraenke') tonne.wert += v * WERT_KG; else tonne.speise += v * SPEISE_KG; }
      if (d - v > 1e-9) { w.entgangen[i] += d - v; if (besetzt && !w.aus[i]) { w.aus[i] = 1; u.melde('ausverkauft', 2, `${b.name}: ${a.name} ist aus und wird nicht mehr verkauft.`, { ort: b.id, artikel: a.id }); } }
    }
  }
}

export function minuteWare(u) {
  lieferung(u);
  if (u.minute === HOLEN) holen(u);
  verbrauch(u);
  nachschub(u);
  if (u.minute % 60 === 0) meldebestand(u);
}

// Tageswechsel: Frischware, die in den Küchen übrig ist, geht in die Speisereste; die Zähler des Tages werden abgelegt.
export function tagesbeginnWare(z) {
  const w = z.w;
  ARTIKEL.forEach((a, i) => { if (a.kat !== 'kuehl' || !(w.ku[i] > 0)) return; w.bilanz.verworfen += w.ku[i]; (z.a.welt[a.welt] || z.a.hof).speise += w.ku[i] * FRISCH_KG; w.ku[i] = 0; });
  w.gestern = { ...w.heute, verkauft: summe(w.verkauft), entgangen: summe(w.entgangen), umsatz: w.umsatz, ausverkauft: summe(w.aus) };
  w.verkauft.fill(0); w.entgangen.fill(0); w.aus.fill(0); w.gemeldet.fill(0); w.umsatz = 0; w.ohne = {};   // was noch fehlt, wird am neuen Tag wieder gemeldet
  w.heute = { angeliefert: 0, abgelehnt: 0, verteilt: 0, geholt: 0, leergut: 0, verschenkt: 0 };
  w.bestellungen = w.bestellungen.filter(b => b.status === 'angemeldet');
}

const artikelVon = was => was === 'alle' ? ARTIKEL.map((a, i) => i) : LAGERTAGE[was] ? ARTIKEL.map((a, i) => a.kat === was ? i : -1).filter(i => i >= 0) : BETRIEBE.some(b => b.id === was) ? BETRIEBE.find(b => b.id === was).artikel : ARTIKEL_NR[was] != null ? [ARTIKEL_NR[was]] : null;
const minuten = v => typeof v === 'string' && /^\d+:\d+$/.test(v) ? +v.split(':')[0] * 60 + +v.split(':')[1] : +v;
export const BEFEHL_WARE = {
  bestellen(u, b) {
    const w = u.z.w, liste = artikelVon(b.artikel);
    if (!liste) return { ok: false, text: `Artikel „${b.artikel}“ gibt es nicht.` };
    const wahl = liste.length > 1 ? liste.filter(i => w.zl[i] + w.offen[i] <= ARTIKEL[i].melde) : liste, bestellt = wahl.map(i => bestelle(u, i, liste.length > 1 ? undefined : b.menge)).filter(Boolean);
    if (!bestellt.length) return { ok: false, text: liste.length > 1 ? 'Kein Artikel liegt unter dem Meldebestand.' : 'Das Zentrallager ist für diesen Artikel voll oder die Bestellung läuft schon.' };
    return { ok: true, text: `Bestellt: ${bestellt.length} Posten, zusammen ${Math.round(summe(bestellt.map(x => x.menge)))} Einheiten. Lieferung an Tag ${u.tag + 1} um ${uhrzeit(w.fenster[0])} Uhr.`, bestellungen: bestellt.map(x => x.nr) };
  },
  dauerbestellung(u, b) {
    const liste = artikelVon(b.artikel);
    if (!liste) return { ok: false, text: `Artikel „${b.artikel}“ gibt es nicht.` };
    for (const i of liste) u.z.w.dauer[i] = b.an === false ? 0 : 1;
    return { ok: true, text: `Dauerbestellung ${b.an === false ? 'beendet' : 'eingerichtet'} für ${liste.length} Artikel.` };
  },
  lieferfenster(u, b) {
    const von = minuten(b.von), bis = minuten(b.bis);
    if (!(von >= 0 && bis > von && bis <= TOR_AUF)) return { ok: false, text: 'Das Lieferfenster liegt frühmorgens vor der Öffnung: Beginn ab 0:00, Ende bis 9:00 Uhr.' };
    u.z.w.fenster = [von, bis];
    return { ok: true, text: `Lieferfenster ${uhrzeit(von)} bis ${uhrzeit(bis)} Uhr.` };
  },
  aktion(u, b) {   // Wasser und Snacks für Wartende bei langem Stillstand (Detailbuch C16), aus dem Zusatzbestand des Dampfkessels (Detailbuch D)
    const w = u.z.w, x = BETRIEBE.find(q => q.zusatz);
    let rest = Math.max(0, Math.floor(b.portionen == null ? 100 : b.portionen)), aus = 0;
    for (const i of [...x.artikel].reverse()) { const n = Math.min(rest, w.ku[i]); w.ku[i] -= n; rest -= n; aus += n; }
    w.bilanz.verbraucht += aus; w.heute.verschenkt += aus;
    return aus > 0 ? { ok: true, text: `${x.name} gibt ${Math.round(aus)} Portionen kostenlos an Wartende aus.`, portionen: aus } : { ok: false, text: `${x.name} hat nichts mehr im Bestand.` };
  },
  oeffnen(u, b) { return schalte(u, b, 'auf'); },
  schliessen(u, b) { return schalte(u, b, 'zu'); },
};
function schalte(u, b, wie) {
  const x = BETRIEBE.find(q => q.id === b.betrieb);
  if (!x) return { ok: false, text: `Betrieb „${b.betrieb}“ gibt es nicht.` };
  if (b.nachPlan) delete u.z.w.hand[x.id]; else u.z.w.hand[x.id] = wie;
  return { ok: true, text: b.nachPlan ? `${x.name} öffnet wieder nach Plan.` : `${x.name} ist ${wie === 'auf' ? 'geöffnet' : 'geschlossen'}.` };
}

export function wareLage(z, tag, minute) {
  const w = z.w, tage = (liste, feld) => { const b = summe(liste.map(i => ARTIKEL[i].ziel)); return b ? eins(summe(liste.map(i => w[feld][i])) / b) : 0; }, alle = ARTIKEL.map((a, i) => i);
  const zentral = {}, teil = {};
  for (const k in LAGERTAGE) { const l = alle.filter(i => ARTIKEL[i].kat === k); zentral[k] = { name: LAGERNAME[k], tage: tage(l, 'zl'), sollTage: LAGERTAGE[k], bestand: Math.round(summe(l.map(i => w.zl[i]))), unterMelde: l.filter(i => w.zl[i] <= ARTIKEL[i].melde).length }; }
  for (const k of WELTEN_ALLE) { const l = alle.filter(i => ARTIKEL[i].welt === k && !ARTIKEL[i].direkt); teil[k] = { tage: tage(l, 'tl'), sollTage: 1, bestand: Math.round(summe(l.map(i => w.tl[i]))), kuechen: tage(l, 'ku') }; }
  return {
    lager: { zentral, teil },
    artikel: ARTIKEL.map((a, i) => ({ id: a.id, name: a.name, betrieb: a.betrieb, lager: a.kat, zentral: eins(w.zl[i]), melde: eins(a.melde), hoechst: eins(a.hoechst), teil: eins(w.tl[i]), kueche: eins(w.ku[i]), tage: eins(w.zl[i] / a.ziel), bestellt: eins(w.offen[i]), dauer: !!w.dauer[i], fehlt: w.zl[i] + w.offen[i] <= a.melde })),
    bestellungen: w.bestellungen.filter(b => b.status === 'angemeldet').map(b => ({ nr: b.nr, artikel: ARTIKEL[b.a].id, menge: eins(b.menge), liefertag: b.tag, kennzeichen: b.kennzeichen, lieferschein: b.schein })),
    vorschlaege: alle.filter(i => w.zl[i] + w.offen[i] <= ARTIKEL[i].melde).map(i => ({ artikel: ARTIKEL[i].id, menge: eins(ARTIKEL[i].hoechst - w.zl[i] - w.offen[i]) })),
    betriebe: Object.fromEntries(BETRIEBE.map(b => [b.id, { name: b.name, welt: b.welt, offen: betriebOffen(w, b, minute), vonHand: w.hand[b.id] || null, zeiten: b.zeiten.map(t => uhrzeit(t[0]) + ' bis ' + uhrzeit(t[1])),
      verkauft: Math.round(summe(b.artikel.map(i => w.verkauft[i]))), entgangen: Math.round(summe(b.artikel.map(i => w.entgangen[i]))), ausverkauft: b.artikel.filter(i => w.aus[i]).map(i => ARTIKEL[i].name) }])),
    warenweg: { fenster: w.fenster.map(uhrzeit), schritt: w.lieferung ? w.lieferung.schritt : null, heute: w.heute, gestern: w.gestern, umsatz: Math.round(w.umsatz) },
  };
}
