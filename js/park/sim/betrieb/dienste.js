// Dienste hinter den Kulissen: Tagesablauf (Auftrag Kapitel 13), Verkehr unten (Detailbuch G4), Reinigung, Abfall, Wäsche und Kostüme (G2), Kantine.
// u ist der Rechenstand einer Minute: { z, ctx, uhr, tag, minute, casual, gaeste, ist(id), da(id), melde(art, schwere, text, mehr) }.
import { PARK } from '../../daten.gen.js';
import { STATIONEN, TOILETTEN, TOR_AUF, TOR_ZU, GAESTE_VORGABE, ARTIKEL, ARTIKEL_NR, BETRIEBE, SCHICHTEN, mz, kleidVon, AUS_DER_AUSGABE, RAUM, WELTEN_ALLE, WELT_KURZ } from './stationen.js';
import { KNOTEN, ZUGAENGE, route, punktAuf } from './gaenge.js';
import { RAEUME } from './wege.gen.js';
import { antritt, pausenBeginn, luecke, UMKLEIDE_MIN, RUNDGANG_AB, RUNDGANG_MIN } from './personal.js';

export const uhrzeit = m => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

// --- Tagesablauf: die zehn Punkte des Auftrags, die Nacht mit eigenen Uhrzeiten (eigene Annahme, der Auftrag nennt für die Nacht keine) ----------------
// um gilt für die Öffnung von 9 bis 20 Uhr, nach: Uhrzeit zu den Öffnungszeiten o, wenn der Punkt daran hängt.
// beginnt: Kann der Punkt stattfinden? Sonst gilt der Text aus, und er ist ausgefallen. laeuft: Fertig ist er erst, wenn die Arbeit getan ist (z.tat).
export const NACHSCHUB_NACH = 15;   // Minuten nach Parkschluss fahren die Transporter los: 20:15 Uhr (eigene Annahme)
const CAFES = BETRIEBE.filter(b => b.zeiten[0][0] === 420), NACHTS = STATIONEN.filter(s => s.soll[3] > 0);
export const PROGRAMM = [
  { um: 30, art: 'wartung', text: 'Nachts: Wartung.', aus: 'Nachts: Die Wartung fällt aus.', beginnt: u => u.ist('tech-gebaeude') >= 1 },
  { um: 120, art: 'uebung', text: 'Nachts: Evakuierungsübung.', aus: 'Nachts: Die Evakuierungsübung fällt aus.', beginnt: u => NACHTS.some(s => u.da(s.id) >= 1) },
  { um: 210, art: 'drohnen', text: 'Nachts: Drohnenrunde.', aus: 'Nachts: Die Drohnenrunde fällt aus.', beginnt: u => u.ist('zentrale') >= 1 },
  { um: 300, art: 'anlieferung', text: 'Anlieferung, Frischware ins Zentrallager.', aus: 'Heute kommt keine Lieferung.', beginnt: u => !!u.z.w.lieferung, laeuft: true },
  { um: 390, art: 'fruehschicht', text: 'Die Frühschicht zieht sich um und fährt durch die Gänge zu den Stationen.', aus: 'Für die Frühschicht ist niemand eingeteilt.', beginnt: u => STATIONEN.some((s, i) => u.z.p.plan[i * 4] > u.z.p.krank[i * 4]) },
  { um: 420, art: 'fruehstueck', text: 'Frühstück in drei Cafés. Zwei Personen prüfen jede Bahn, danach Leerfahrt.', aus: 'Kein Frühstück: In den drei Cafés ist niemand im Dienst.', beginnt: u => CAFES.some(b => u.da(b.id) >= 1), laeuft: true },
  { um: RUNDGANG_AB, nach: o => o.auf - RUNDGANG_MIN, art: 'rundgang', text: 'Der Betriebsleiter geht den Park ab.', aus: 'Kein Betriebsleiter im Dienst.', beginnt: u => u.da('bereichsleitung') >= 1, laeuft: true },
  { um: TOR_AUF, nach: o => o.auf, art: 'tor', text: 'Das Tor öffnet, Gäste strömen ein.' },
  { um: 720, art: 'mittag', text: 'Mittagsspitze, mobile Stände öffnen.', aus: 'Mittagsspitze, die mobilen Stände bleiben zu.', beginnt: u => STATIONEN.some(s => s.stand && u.da(s.id) >= 1) },
  { um: 1080, art: 'laternen', text: 'Laternen und Feuerschalen gehen an.' },
  { um: 1170, art: 'abendshow', text: 'Abendshow am Leuchtturm.', aus: 'Die Abendshow fällt aus.', beginnt: u => u.minute < u.z.oeffnung.zu && !u.gaeste?.schutz?.an && !u.gaeste?.raeumung },
  { um: TOR_ZU, nach: o => o.zu, art: 'parkschluss', text: 'Parkschluss.' },
  { um: 1215, nach: o => o.zu + NACHSCHUB_NACH, art: 'nachschub', text: 'Nachts: Nachschub. Elektrotransporter fahren die Teillager an.', laeuft: true },
  { um: 1320, nach: o => Math.min(o.zu + 120, 1380), art: 'kuechenschluss', text: 'Restaurants im Reich der Maschinen schließen.' },
  { um: 1350, art: 'nachtreinigung', text: 'Nachts: Reinigung.', aus: 'Nachts: Die Reinigung ist nicht in allen Welten besetzt.', beginnt: u => REIN.every(w => u.da(REIN_STATION(w)) >= 1) },
  { um: 1380, art: 'hotelgaeste', text: 'Hotelgäste verlassen die Welten.' },
  { um: 1410, art: 'muell', text: 'Nachts: Müll. Abtransport über die Servicegänge.', aus: 'Nachts: Der Müll bleibt liegen.', beginnt: u => WELTEN_ALLE.some(w => u.ist('rein-' + w) >= 1), laeuft: true },
];
export const umVon = (z, q) => q.art === 'anlieferung' ? z.w.fenster[0] : q.nach ? q.nach(z.oeffnung) : q.um;      // die Anlieferung folgt dem Lieferfenster
export const PRUEF_MIN = 60;   // Bahnprüfung 40 Minuten, Leerfahrten 20 Minuten, dann Freigabe im System (eigene Annahme)
const BAHNEN = STATIONEN.filter(s => s.bahn);

// --- Verkehr unten ------------------------------------------------------------------------------------------------------
export const VORRANG = ['rettung', 'sicherheit', 'technik', 'ware', 'reinigung'];   // Detailbuch G4
export const VORFAHRT = 0.5, AUSSEN = 4;   // Minuten Halt je Fahrt mit Vorrang; Faktor für die Außenroute, wenn unten kein Weg bleibt (eigene Annahmen)
const zugang = name => ZUGAENGE.find(z => z.name === name).knoten;
export const KNOTEN_VON = {
  lager: RAEUME[RAUM('Zentrallager').name].knoten, energie: zugang('Energiezentrale'), kantine: zugang('Mitarbeiterkantine'),
  maschinen: RAEUME['Teillager Maschinen'].knoten, hafen: RAEUME['Teillager Hafen'].knoten, dschungel: RAEUME['Teillager Dschungel'].knoten, polar: RAEUME['Teillager Polar'].knoten,
  hafenhotel: zugang('Hafenhotel'), polarhotel: zugang('Polarhotel'),
};
// Meldet eine Fahrt an. Wer Vorrang hat, fährt durch; wer keinen hat, wartet je kreuzender Fahrt mit Vorrang. Ohne Weg unten: Außenroute.
export function fahre(z, klasse, von, nach, ab, text) {
  let r = route(von, nach, z.v.gesperrt), aussen = false;
  if (!r) { r = route(von, nach); aussen = true; }
  const offen = route(von, nach), rang = VORRANG.indexOf(klasse);
  let an = ab + (aussen ? r.min * AUSSEN : r.min);
  for (const f of z.v.fahrten) {
    if (f.an <= ab || f.aussen || aussen || !f.kn.some(k => r.knoten.includes(k))) continue;
    const anderer = VORRANG.indexOf(f.k);
    if (anderer < rang) an += VORFAHRT; else if (anderer > rang) f.an += VORFAHRT;
  }
  const f = { nr: ++z.v.nr, k: klasse, ab, an, kn: r.knoten, aussen, umleitung: aussen || r.m > offen.m + 1, text };
  z.v.fahrten.push(f);
  return f;
}
export const angekommen = (z, nr, uhr) => { const f = z.v.fahrten.find(q => q.nr === nr); return !f || uhr >= f.an; };
export function verkehrLage(z, uhr) {
  return { gesperrt: z.v.gesperrt.map(k => PARK.gaenge.stuecke[k].map(p => p.slice())), tempo: 45, vorrang: VORRANG.slice(),
    fahrten: z.v.fahrten.filter(f => f.an > uhr && f.ab <= uhr).map(f => ({ klasse: f.k, text: f.text, aussen: f.aussen, umleitung: f.umleitung, ebene: f.aussen ? 'oben' : 'gang',
      ort: f.kn.length > 1 ? punktAuf(f.kn.map(k => KNOTEN[k]), (uhr - f.ab) / (f.an - f.ab)).slice(0, 2).map(v => Math.round(v * 10) / 10) : KNOTEN[f.kn[0]].slice(), an: uhrzeit(f.an) })) };
}

// --- Gäste: Vorgabe, wenn das Modul gaeste fehlt (Auftrag Kapitel 2: 10.000 gleichzeitig) --------------------------------------------
// Gelesen wird aus ctx.lies('gaeste'): imPark (Zahl) und bereiche[welt] (Zahl oder { personen }). Fehlt etwas, gilt die Vorgabe.
export function gaesteIn(u, welt) {
  const n = u.gaeste?.bereiche?.[welt];
  if (typeof n === 'number') return n;
  if (typeof n?.personen === 'number') return n.personen;
  if (u.minute < u.z.oeffnung.auf || u.minute >= u.z.oeffnung.zu) return 0;
  return (typeof u.gaeste?.imPark === 'number' ? u.gaeste.imPark : GAESTE_VORGABE) * (welt === 'eingang' ? 0.08 : 0.23);
}

// --- Reinigung --------------------------------------------------------------------------------------------------------
export const WC_TAKT = 20;                     // Auftrag Kapitel 12: Reinigung alle 20 Minuten
export const WC_FAELLIG = 18, WC_MIN = 6;      // Beginn zwei Minuten vor Ablauf, sechs Personenminuten je Anlage mit Weg (eigene Annahme)
export const MITTEL_JE_WC = 0.05;              // Einheiten Reinigungsmittel je Toilettenreinigung (eigene Annahme)
const SCHMUTZ_JE_GAST = 0.3 / 2500, PUTZ = 0.14, SCHMUTZIG = 30;   // Punkte Schmutz je Gastminute und je Minute einer Reinigungskraft (eigene Annahme)
const REIN = ['maschinen', 'hafen', 'dschungel', 'polar', 'eingang'], REIN_STATION = w => 'rein-' + (w === 'eingang' ? 'plaetze' : w);
const WC_VON = Object.fromEntries(REIN.map(w => [w, TOILETTEN.map((t, i) => t.welt === w ? i : -1).filter(i => i >= 0)]));
const REINIGER = ARTIKEL_NR['reinigung:mittel'];
// Minuten seit der letzten Reinigung; wer heute noch nicht dran war, zählt ab dem Beginn des Takts.
const taktAb = z => z.oeffnung.auf - WC_TAKT;
const ungereinigt = (z, i, uhr) => uhr - Math.max(z.r.wc[i], uhr - uhr % 1440 + taktAb(z));

function reinigung(u) {
  const { z, uhr, minute } = u, r = z.r, takt = minute >= taktAb(z) && minute < z.oeffnung.zu;
  if (minute === taktAb(z)) r.wc.fill(-1);
  for (const w of REIN) {
    const kraft = u.ist(REIN_STATION(w)), wcs = WC_VON[w];
    let frei = kraft;
    if (takt && wcs.length) {
      const bedarf = wcs.length * WC_MIN / WC_FAELLIG, dienst = Math.min(kraft, bedarf);
      frei = kraft - dienst;
      r.kraft[w] = Math.min(r.kraft[w] + dienst, Math.max(WC_MIN, Math.ceil(bedarf) * WC_MIN));
      while (r.kraft[w] >= WC_MIN) {
        let alt = -1;
        for (const i of wcs) if ((r.wc[i] < 0 || uhr - r.wc[i] >= WC_FAELLIG) && (alt < 0 || r.wc[i] < r.wc[alt])) alt = i;
        if (alt < 0) break;
        if (z.w.zl[REINIGER] < MITTEL_JE_WC) { if (!r.ohneMittel) { r.ohneMittel = 1; u.melde('reinigung-ohne-mittel', 3, 'Reinigungsmittel sind aus. Die Toiletten bleiben ungereinigt.'); } break; }
        z.w.zl[REINIGER] -= MITTEL_JE_WC; z.w.bilanz.verbraucht += MITTEL_JE_WC;
        r.laengste[alt] = Math.max(r.laengste[alt], ungereinigt(z, alt, uhr));
        r.wc[alt] = uhr; r.kraft[w] -= WC_MIN; r.zahl++;
      }
    }
    const voll = z.a.welt[w] && z.a.welt[w].rest > TONNEN ? 0.1 : 0;   // überlaufende Tonnen verschmutzen die Welt
    r.schmutz[w] = Math.max(0, Math.min(100, r.schmutz[w] + gaesteIn(u, w) * SCHMUTZ_JE_GAST + voll - frei * PUTZ));
    if (r.schmutz[w] > SCHMUTZIG && !r.gemeldet[w]) { r.gemeldet[w] = 1; u.melde('sauberkeit', 2, `Sauberkeit im Bereich ${WELT_KURZ[w] || 'Eingang und Plätze'} unter ${100 - SCHMUTZIG}: Die Reinigung kommt nicht nach.`, { ort: w }); }
  }
  if (minute === z.oeffnung.zu - 1) TOILETTEN.forEach((t, i) => { r.laengste[i] = Math.max(r.laengste[i], ungereinigt(z, i, uhr) + 1); });
}
export function reinigungLage(z, uhr) {
  const minute = uhr % 1440, takt = minute >= z.oeffnung.auf && minute < z.oeffnung.zu;
  return { sauberkeit: Object.fromEntries(REIN.map(w => [w, Math.round((100 - z.r.schmutz[w]) * 10) / 10])),
    toiletten: { anlagen: TOILETTEN.length, takt: WC_TAKT, laengsterAbstand: Math.max(0, ...z.r.laengste, ...(minute >= taktAb(z) && minute < z.oeffnung.zu ? TOILETTEN.map((t, i) => ungereinigt(z, i, uhr)) : [])), reinigungen: z.r.zahl,
      ueberfaellig: takt ? TOILETTEN.filter((t, i) => z.r.wc[i] < 0 || uhr - z.r.wc[i] > WC_TAKT).map(t => t.name) : [] } };
}

// --- Abfall -----------------------------------------------------------------------------------------------------------
export const REST_JE_GAST = 0.25 / (TOR_ZU - TOR_AUF), SPEISE_KG = 0.08, WERT_KG = 0.05, FRISCH_KG = 0.3;   // Kilogramm (eigene Annahmen)
export const TONNEN = 900, PRESSE = 8000;    // Fassungsvermögen der Tonnen je Welt und der Müllpresse in Kilogramm (eigene Annahme)
function abfall(u) {
  const { z, minute, uhr } = u, a = z.a;
  for (const w of WELTEN_ALLE) {
    a.welt[w].rest += gaesteIn(u, w) * REST_JE_GAST;
    if (a.welt[w].rest > TONNEN && !a.voll[w]) { a.voll[w] = 1; u.melde('abfall-voll', 2, `Die Tonnen im Bereich ${WELT_KURZ[w]} laufen über.`, { ort: w }); }
  }
  if (minute === 1410) for (const w of WELTEN_ALLE) {            // Abtransport nachts über die Servicegänge
    if (u.ist('rein-' + w) < 1) { z.tat.muell = 'ausgefallen'; u.melde('abfall-liegt', 2, `Müll bleibt liegen: In der Reinigung ${WELT_KURZ[w]} ist niemand im Dienst.`, { ort: w }); continue; }
    z.v.touren.push({ art: 'muell', welt: w, f: fahre(z, 'reinigung', KNOTEN_VON[w], KNOTEN_VON.lager, uhr, 'Müll aus ' + WELT_KURZ[w]).nr });
  }
  if (minute === z.w.fenster[1] - 15) {                           // der Entsorger kommt im Lieferfenster
    const menge = a.hof.speise + a.hof.wert + (a.hof.presse >= PRESSE * 0.6 ? a.hof.presse : 0);
    if (a.hof.presse >= PRESSE * 0.6) a.hof.presse = 0;
    a.hof.speise = a.hof.wert = 0; a.abgeholt += menge;
    if (menge > 0) u.melde('abfall-abgeholt', 1, `Der Entsorger holt ${Math.round(menge)} kg ab.`);
  }
}
// Leert die Tonnen einer Welt in den Betriebshof: Restmüll in die Presse, Wertstoffe und Speisereste in ihre Behälter.
export function leere(z, w) {
  const t = z.a.welt[w], kg = t.rest + t.wert + t.speise;
  z.a.hof.presse += t.rest; z.a.hof.wert += t.wert; z.a.hof.speise += t.speise;
  t.rest = t.wert = t.speise = 0; delete z.a.voll[w];
  return kg;
}

// --- Wäsche und Kostüme (Detailbuch G2) ----------------------------------------------------------------------------------------
export const KOSTUEM_VORRAT = 2.2;   // Garnituren je Kopf und Tag im Fundus (eigene Annahme)
export const WASCH = 0.8;            // Teile je Minute und Kraft in der Wäscherei, Kontrolle eingeschlossen (eigene Annahme)
export const HOTEL_TEILE = 3;        // Wäscheteile je Hotelzimmer und Tag (eigene Annahme)
const RUECKGABE = 20;                // Minuten nach Schichtende liegt das Kostüm im Wäschewagen (eigene Annahme)
function waesche(u) {
  const { z, minute, uhr } = u, k = z.k;
  for (let x = 0; x < 4; x++) {
    if (minute === SCHICHTEN[x].von + UMKLEIDE_MIN) antritt(z.p, x, (kleid, n) => {       // Kostümausgabe an den Umkleiden
      if (!AUS_DER_AUSGABE(kleid)) return;
      const da = Math.min(n, Math.floor(k.regal[kleid]));
      k.regal[kleid] -= da; k.getragen[x][kleid] = (k.getragen[x][kleid] || 0) + da; k.ohne += n - da;
      if (da < n) u.melde('waesche-fehlt', 2, `Kostümausgabe, ${SCHICHTEN[x].name}schicht: ${mz(n - da, 'Garnitur', 'Garnituren')} „${kleid}“ zu wenig.`);
    });
    if (minute === (SCHICHTEN[x].bis + RUECKGABE) % 1440) { for (const kleid in k.getragen[x]) k.schmutz[kleid] += k.getragen[x][kleid]; k.getragen[x] = {}; }   // Rückgabe nach der Schicht
  }
  let rest = WASCH * u.ist('waescherei');                           // Wäscherei in der Energiezentrale: waschen, kontrollieren, zurück ins Regal
  for (const kleid in k.schmutz) { const n = Math.min(rest, k.schmutz[kleid]); k.schmutz[kleid] -= n; k.regal[kleid] += n; rest -= n; }
  const n = Math.min(rest, k.wasch); k.wasch -= n; k.fertig += n;
  if (minute === 660) k.hotel.forEach(h => {                        // Zimmerwechsel: frische Wäsche aufs Bett, die alte in den Wagen
    const zimmer = u.belegt(h), frisch = Math.min(h.vorrat, zimmer * HOTEL_TEILE);   // belegte Zimmer aus leitung, sonst alle
    h.vorrat -= frisch; h.schmutz += frisch;
    if (frisch < zimmer * HOTEL_TEILE) { k.ohneWaesche += zimmer - Math.floor(frisch / HOTEL_TEILE); u.melde('waesche-hotel', 3, `${h.name}: Für ${zimmer - Math.floor(frisch / HOTEL_TEILE)} Zimmer fehlt frische Wäsche.`, { ort: h.id }); }
  });
  if (minute === 690) k.hotel.forEach(h => z.v.touren.push({ art: 'waesche', hotel: h.id, hin: 1, f: fahre(z, 'ware', KNOTEN_VON[h.id], KNOTEN_VON.energie, uhr, 'Hotelwäsche ' + h.name).nr }));
  if (minute === 900 && k.fertig > 0) {                              // eigene Wagen bringen die saubere Hotelwäsche zurück
    const alle = k.hotel.reduce((s, h) => s + h.zimmer, 0), fertig = k.fertig; k.fertig = 0;
    k.hotel.forEach(h => z.v.touren.push({ art: 'waesche', hotel: h.id, hin: 0, teile: fertig * h.zimmer / alle, f: fahre(z, 'ware', KNOTEN_VON.energie, KNOTEN_VON[h.id], uhr, 'Hotelwäsche ' + h.name).nr }));
  }
}

// --- Touren, die hier enden ------------------------------------------------------------------------------------------------
export const TOUR = {
  muell(u, t) { const kg = leere(u.z, t.welt); if (u.z.tat.muell === 'laeuft' && u.z.v.touren.filter(q => q.art === 'muell').length === 1) u.z.tat.muell = 'erledigt'; u.melde('abfall-abtransport', 1, `Müll aus ${WELT_KURZ[t.welt]} ist an der Presse: ${Math.round(kg)} kg.`, { ort: t.welt }); return false; },
  waesche(u, t) {
    const h = u.z.k.hotel.find(q => q.id === t.hotel);
    if (t.hin) { u.z.k.wasch += h.schmutz; h.schmutz = 0; } else h.vorrat += t.teile;
    return false;
  },
};

// --- Kantine: kostenlos, 7 bis 23 Uhr (Auftrag Kapitel 10) -----------------------------------------------------------------------
const KANTINE = ARTIKEL_NR['kantine:essen'];
function kantine(u) {
  const { z, minute } = u;
  if (minute % 30) return;
  const n = pausenBeginn(z.p, u.uhr);
  if (!n) return;
  if (minute < 420 || minute >= 1380) return;                       // nachts Pausenraum, die Kantine ist zu
  const essen = u.da('kantine') < 1 ? 0 : Math.min(n, Math.floor(z.w.ku[KANTINE]));
  z.w.ku[KANTINE] -= essen; z.w.bilanz.verbraucht += essen; z.kantine.essen += essen; z.kantine.ohne += n - essen;
  if (essen < n && !z.kantine.gemeldet) { z.kantine.gemeldet = 1; u.melde('kantine-leer', 2, `${u.da('kantine') < 1 ? 'In der Kantine ist niemand im Dienst' : 'Die Kantine hat kein Essen mehr'}: ${mz(n - essen, 'Person geht', 'Personen gehen')} leer aus.`); }
}

// --- Tagesablauf --------------------------------------------------------------------------------------------------------
function programm(u) {
  const { z, minute } = u, { auf, zu } = z.oeffnung;
  for (const p of PROGRAMM) {
    if (z.tat[p.art] || minute < umVon(z, p)) continue;
    const ok = !p.beginnt || p.beginnt(u);
    z.tat[p.art] = !ok ? 'ausgefallen' : p.laeuft ? 'laeuft' : 'erledigt';
    u.melde('programm', ok ? 1 : 2, `${uhrzeit(minute)} ${ok ? p.text : p.aus}`, { punkt: p.art });
  }
  if (minute === 30) { const da = u.ist('tech-gebaeude') >= 1; z.nacht.wartung = da; if (!da) u.melde('wartung-faellt-aus', 2, 'Die Wartung fällt aus: Der Techniker der Nacht fehlt.'); }
  if (minute === 120) { z.nacht.uebung = NACHTS.reduce((n, s) => n + u.da(s.id), 0); u.melde('uebung', 1, `Evakuierungsübung mit ${mz(z.nacht.uebung, 'Person', 'Personen')} der Nachtschicht.`); }
  if (minute === 210) { z.nacht.drohnen = u.ist('zentrale') >= 1; if (!z.nacht.drohnen) u.melde('drohnen-fallen-aus', 2, 'Die Drohnenrunde fällt aus: Die Zentrale ist nicht besetzt.'); }
  if (minute >= 420 && minute <= zu && minute % 10 === 0) {       // Bahnprüfung: zwei Personen je Bahn, danach Leerfahrt und Freigabe
    for (const s of BAHNEN) if (z.bahn[s.id] == null && u.ist(s.id) >= 2) z.bahn[s.id] = minute;
    if (z.tat.fruehstueck === 'laeuft' && BAHNEN.every(s => z.bahn[s.id] != null)) z.tat.fruehstueck = 'erledigt';
  }
  if (minute === zu && z.tat.fruehstueck === 'laeuft') z.tat.fruehstueck = 'ausgefallen';
  if (minute === auf) { const zu = BAHNEN.filter(s => z.bahn[s.id] == null || minute < z.bahn[s.id] + PRUEF_MIN); if (zu.length) u.melde('bahn-nicht-frei', 3, `Zur Öffnung nicht freigegeben: ${zu.map(s => s.name).join(', ')}.`, { bahnen: zu.map(s => s.id) });
  }
  if (minute >= auf && z.rundgang?.tag !== u.tag) {
    z.tat.rundgang = u.da('bereichsleitung') < 1 ? 'ausgefallen' : 'erledigt';
    if (z.tat.rundgang === 'ausgefallen') { z.rundgang = { tag: u.tag, ok: false, maengel: ['Kein Betriebsleiter im Dienst.'] }; u.melde('rundgang', 2, 'Der Rundgang fällt aus: Kein Betriebsleiter im Dienst.'); return; }
    const maengel = [], b = u.b, knapp = STATIONEN.filter((s, i) => !s.springer && luecke(b, i)), zu = BAHNEN.filter(s => z.bahn[s.id] == null);
    if (knapp.length) maengel.push(`${mz(knapp.length, 'Station', 'Stationen')} unterbesetzt`);
    if (zu.length) maengel.push(`${mz(zu.length, 'Bahn', 'Bahnen')} ungeprüft`);
    const leer = ARTIKEL.filter((a, i) => !a.direkt && z.w.ku[i] < a.ziel * 0.5).length;
    if (leer) maengel.push(`${leer} Artikel in den Küchen unter halbem Tagesbedarf`);
    const dreck = REIN.filter(w => z.r.schmutz[w] > 20);
    if (dreck.length) maengel.push(`Sauberkeit unter 80 im Bereich ${dreck.map(w => WELT_KURZ[w] || 'Eingang und Plätze').join(', ')}`);
    z.rundgang = { tag: u.tag, ok: !maengel.length, maengel };
    u.melde('rundgang', maengel.length ? 2 : 1, maengel.length ? `Rundgang des Betriebsleiters: ${maengel.join('; ')}.` : 'Rundgang des Betriebsleiters: alles bereit.', { maengel: maengel.slice() });
  }
}

export function neuDienste() {
  const koepfe = {}, getragen = [{}, {}, {}, {}], regal = {}, schmutz = {};
  for (const s of STATIONEN) s.soll.forEach((n, x) => { const k = kleidVon(s, x); if (n && AUS_DER_AUSGABE(k)) koepfe[k] = (koepfe[k] || 0) + n; });
  for (const k in koepfe) { regal[k] = Math.ceil(koepfe[k] * KOSTUEM_VORRAT); schmutz[k] = 0; }
  for (const s of STATIONEN) { const k = kleidVon(s, 3); if (s.soll[3] && AUS_DER_AUSGABE(k)) { getragen[3][k] = (getragen[3][k] || 0) + s.soll[3]; regal[k] -= s.soll[3]; } }   // die Nachtschicht ist schon im Dienst
  const hotel = ['hafenhotel', 'polarhotel'].map(id => { const zimmer = +/(\d+) Zimmer/.exec(PARK.orte[id].info)[1]; return { id, name: PARK.orte[id].name, zimmer, vorrat: zimmer * HOTEL_TEILE * 2, schmutz: 0 }; });
  return {
    v: { gesperrt: [], eigen: [], fahrten: [], nr: 0, touren: [] },
    r: { wc: TOILETTEN.map(() => -1), laengste: TOILETTEN.map(() => 0), kraft: Object.fromEntries(REIN.map(w => [w, 0])), schmutz: Object.fromEntries(REIN.map(w => [w, 0])), zahl: 0, ohneMittel: 0, gemeldet: {} },
    a: { welt: Object.fromEntries(WELTEN_ALLE.map(w => [w, { rest: 0, wert: 0, speise: 0 }])), hof: { presse: 0, wert: 0, speise: 0 }, abgeholt: 0, voll: {} },
    k: { regal, schmutz, getragen, ohne: 0, fundus: Object.fromEntries(Object.keys(koepfe).map(k => [k, Math.ceil(koepfe[k] * KOSTUEM_VORRAT)])), hotel, wasch: 0, fertig: 0, ohneWaesche: 0 },
    kantine: { essen: 0, ohne: 0, gemeldet: 0 }, bahn: {}, rundgang: null, nacht: {}, tat: {},   // tat: Programmpunkt → laeuft | erledigt | ausgefallen, fehlt: noch offen
  };
}
export function tagesbeginnDienste(z) {
  z.r.laengste.fill(0); z.r.zahl = 0; z.r.ohneMittel = 0; z.r.gemeldet = {}; z.k.ohne = 0; z.k.ohneWaesche = 0; z.kantine = { essen: 0, ohne: 0, gemeldet: 0 }; z.bahn = {}; z.nacht = {}; z.tat = {};
}
export function minuteDienste(u) { programm(u); reinigung(u); abfall(u); waesche(u); kantine(u); }
export const bahnLage = (z, minute) => Object.fromEntries(BAHNEN.map(s => [s.id, { name: s.name, geprueft: z.bahn[s.id] == null ? null : uhrzeit(z.bahn[s.id]), frei: z.bahn[s.id] != null && minute >= z.bahn[s.id] + PRUEF_MIN }]));
