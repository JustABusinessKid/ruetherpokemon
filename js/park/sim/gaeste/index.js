// Park-Simulation, Modul gaeste (Vertrag: docs/park/sim.md, Übergabe: docs/park/sim-gaeste.md).
// Gästestrom auf dem Wegenetz: Ankunft und Einlass, Zeitfenster und Warteschlangen, Essen, Shops, Toiletten, Abendshow, Gedränge, Räumung, Sektortore.
import { NETZ, A, NA, WELTEN, VORP, V0, erreichtAusgang, AMPEL, pfad } from './netz.js';
import { ORTE, STAND0, SCHLANGE, FAHRT, ANNAHMEN_ORTE } from './orte.js';
import { AUFTRAG, P, S, ARTEN, komma, umfeld, verteilung, leeren, tagBeginn, minute, regler, raeumungStart, raeumungAus, keinAusgang, sammelMeter, einlassGrund, wasser, fensterNeu, mitFenster, wegeKey, zufrieden, abOrt, schutz, hallen,
  naechsteKante, abschnittMeter, ZUBRINGER } from './kern.js';
import { PARK } from '../../daten.gen.js';

export const MODUL = 'gaeste';
export { NETZ, ORTE, AUFTRAG, P as ANNAHMEN, ANNAHMEN_ORTE, verteilung };
export const TAGARTEN = ['spitze', 'haupt', 'neben', 'event'];
export const BEFEHLE = {
  einlass: 'Einlass stoppen oder öffnen: { offen: true | false }',
  sperren: 'Abschnitt sperren oder freigeben: { abschnitt | weg | platz: Nummer oder Name, an: true | false }. Gäste gehen dann über den zweiten Zugang. Gilt bis zur Freigabe.',
  umleiten: 'Umleitung an einem Abschnitt: { abschnitt | weg | platz: Nummer oder Name, an: true | false }. Durchgang nur noch, wenn es keinen anderen Weg gibt.',
  zusatz: 'Zusatzabfertigung an einem Fahrgeschäft anfordern: { ort }. 60 Minuten lang 15 Prozent mehr Durchsatz, nicht bei Gewitter.',
  fenster: 'Zeitfenster eines stehenden Fahrgeschäfts neu vergeben: { ort }. Wer dort gebucht hat oder ansteht, wählt sofort ein anderes.',
  stand: 'Mobilen Stand versetzen: { nr: 1 bis 15, nach: Name oder Nummer eines Abschnitts }',
  wasser: 'Wasser und Snacks an Wartende verteilen: { ort }. Nur an einem stehenden Fahrgeschäft, einmal je Stillstand.',
  schutz: 'Gewitter: { an: true | false } schickt alle, die draußen sind, in Hallen und Restaurants oder wieder hinaus',
  durchsage: 'Durchsage: { text, meiden: Name oder Nummer eines Abschnitts } (ohne meiden nur die Ansage; mit meiden gehen Gäste 20 Minuten lang außen herum)',
  tore: 'Sektortore schließen oder öffnen: { zu: true | false, tor: Nummer 0 bis 5, Name oder Liste davon } (ohne tor alle). Fluchttüren bleiben begehbar.',
  raeumung: 'Vollständige Räumung auslösen: {} (ruhige Durchsage, alle Ausgänge offen, auch gesperrte, vier Sammelplätze)',
  entwarnung: 'Räumung beenden: {}. Hotelgäste kommen zurück, Tagesgäste sind gegangen.',
  tagart: `Art des Tages ab dem nächsten Morgen: { wert: ${TAGARTEN.join(' | ')} }`,
  gaeste: 'Regler Gästezahl: { wert: 0 bis 10000 } setzt sofort so viele Gäste in den Park (Verteilung nach der Planungsannahme des Auftrags).',
};

export function neu(park, seed = 1) {
  const z = { v: 1, seed: seed | 0, rz: seed | 0, tag: 0, minute: 0, tagart: 'haupt', schutz: 0, st: [...NETZ.staende] };
  leeren(z); return z;
}

export function tick(z, t, ctx) {
  const U = umfeld(z, ctx);
  if (z.tag !== t.tag) tagBeginn(z, t, ctx, U);
  z.ein.von = U.von; z.ein.bis = U.bis;
  const bis = Math.min(1440, t.minute + (t.dt || 1));
  for (let m = t.minute; m < bis; m++) minute(z, m, U, ctx);
  z.minute = bis;
}

// ---------- Befehle ----------
const glatt = s => String(s).toLowerCase().replace(/[^a-z0-9äöüß]/g, ''), zahlVon = v => typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
const uhrzeit = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
function treffer(w, liste) {      // Orte zu einem Namen: genau oder als Teil ab drei Zeichen. Wer nur einen Ort brauchen kann, nimmt den Treffer nur, wenn er eindeutig ist
  const g = glatt(w); if (typeof w !== 'string' || !g) return [];
  const genau = liste.filter(o => glatt(o.name) === g || o.key === w || o.id === w); return genau.length || g.length < 3 ? genau : liste.filter(o => glatt(o.name).includes(g));
}
function fahrtVon(w) { const l = Number.isInteger(w) ? FAHRT.filter(o => o.i === w) : treffer(w, FAHRT); return l.length === 1 ? l[0] : null; }
const wegAb = wi => { const l = A.map((a, i) => i).filter(i => A[i].w === wi); return l.length ? l : [NETZ.wegMitte[wi]]; };      // ein Weg ohne eigene Fläche liegt ganz auf einem Platz
function abschnitte(z, b) {      // Abschnitte des Netzes. Nummern: abschnitt, nach und meiden wie lage.abschnitte[].nr, platz wie PARK.plaetze, weg wie PARK.wege. Sonst ein Name
  const nr = b.abschnitt ?? b.nach ?? b.meiden; if (Number.isInteger(nr)) return A[nr] ? [nr] : [];
  const w = nr ?? b.platz ?? b.weg; if (Number.isInteger(b.platz) && w === b.platz) { const i = A.findIndex(a => a.art === 'platz' && a.n === PARK.plaetze[w]?.name); return i >= 0 ? [i] : []; }
  if (Number.isInteger(w)) return PARK.wege[w] ? wegAb(w) : [];
  const g = glatt(w); if (typeof w !== 'string' || !g) return [];
  const genau = A.findIndex(a => glatt(a.n) === g); if (genau >= 0) return [genau];
  const wege = PARK.wege.flatMap((x, i) => glatt(x.name) === g ? wegAb(i) : []); if (wege.length) return [...new Set(wege)];
  const orte = [...new Set(treffer(w, ORTE).map(o => abOrt(z, o)))]; return orte.length === 1 ? orte : [];
}
const namen = l => l.map(i => A[i].n).join(', ');

export function befehl(z, b, ctx) {
  const m = z.minute, nein = text => ({ ok: false, text });
  switch (b && b.art) {
    case 'einlass': { const offen = b.offen !== false, vorher = z.ein.offen;
      const grund = offen && { voll: `Einlassstopp: ${z.n.drin} Gäste im Park, bei ${AUFTRAG.voll} ist Schluss. Das Tor geht von selbst auf, sobald ${P.einlassWieder} Plätze frei sind.`, tor: 'Das Stahltor ist geschlossen.', raeumung: 'Die Räumung ist nicht aufgehoben.',
        zeit: `Eingelassen wird von ${uhrzeit(z.ein.von)} bis ${uhrzeit(z.ein.bis - P.letzterEinlass)} Uhr.` }[einlassGrund({ ...z, ein: { ...z.ein, offen: 1 } })];
      if (offen && vorher && grund) return nein(grund);      // nichts zu öffnen: Der Einlass ist aus einem anderen Grund zu
      z.ein.offen = offen ? 1 : 0;
      ctx.melde({ art: offen ? 'gaeste-einlass-offen' : 'gaeste-einlass-zu', ort: 'Stahltor', schwere: 1, text: offen ? `Der Parkleiter gibt den Einlass frei.${grund ? ' ' + grund : ''}` : `Der Parkleiter stoppt den Einlass. Vor dem Tor warten ${z.n.vor} Gäste.` }); return { ok: true, text: offen ? (grund ? `Einlass freigegeben. ${grund}` : 'Einlass offen.') : 'Einlass gestoppt.' }; }
    case 'sperren': case 'umleiten': { const l = abschnitte(z, b); if (!l.length) return nein('Diesen Abschnitt, Platz oder Weg gibt es nicht.'); const an = b.an !== false, wert = b.art === 'sperren' ? 2 : 1;
      if (z.rm && an && wert === 2 && keinAusgang(z, l)) return nein('Während der Räumung bleibt mindestens ein Ausgang offen.');
      for (const a of l) { if (an) { if (z.sp[a] < wert) z.sp[a] = wert; } else if (z.sp[a] === wert || wert === 2) z.sp[a] = 0; z.spa[a] = 0; z.spx[a] = 0; } wegeKey(z);
      const text = `${b.art === 'sperren' ? (an ? 'Gesperrt' : 'Freigegeben') : (an ? 'Umleitung an' : 'Umleitung aufgehoben')}: ${namen(l)}.`; ctx.melde({ art: `gaeste-${b.art}`, ort: A[l[0]].n, abschnitte: l, schwere: 1, text }); return { ok: true, text }; }
    case 'zusatz': { const o = fahrtVon(b.ort); if (!o) return nein('Dieses Fahrgeschäft gibt es nicht.'); const U = umfeld(z, ctx); if (U.gewitter) return nein('Gewitter: keine Kapazitätserhöhung.');
      z.ozu[o.i] = m + P.zusatzDauer; return { ok: true, text: `Zusatzabfertigung an ${o.name} für ${P.zusatzDauer} Minuten.` }; }
    case 'stand': { const nr = zahlVon(b.nr), l = abschnitte(z, { nach: b.nach, abschnitt: b.abschnitt, weg: b.weg, platz: b.platz }); if (!Number.isInteger(nr) || nr < 1 || nr > z.st.length) return nein(`Es gibt die Stände 1 bis ${z.st.length}.`); if (!l.length || A[l[0]].art === 'notgasse' || l[0] === VORP) return nein('Dort kann kein Stand stehen.');
      const o = ORTE[STAND0 + nr - 1]; for (const k of z.ko) if (k.o === o.i && k.s === S.THEKE) { z.oq[o.i] -= k.n; z.oan[o.i] -= k.n; k.o = -1; k.s = S.BUM; k.bis = m; } z.oab[o.i] = z.oan[o.i] = z.oan[o.i] - z.oq[o.i];
      z.st[nr - 1] = l[0]; return { ok: true, text: `Stand ${nr} steht jetzt hier: ${A[l[0]].n}.` }; }
    case 'wasser': { const o = fahrtVon(b.ort); if (!o) return nein('Dieses Fahrgeschäft gibt es nicht.'); if (z.ost[o.i] < 0) return nein(`${o.name} fährt. Wasser und Snacks gibt es bei einem Stillstand.`);
      if (z.owa[o.i]) return nein(`An ${o.name} ist bei diesem Stillstand schon verteilt.`); if (!z.oq[o.i]) return nein(`An ${o.name} wartet niemand.`); return { ok: true, text: `Wasser und Snacks für ${wasser(z, o, ctx, false)} Wartende an ${o.name}.` }; }
    case 'fenster': { const o = fahrtVon(b.ort); if (!o) return nein('Dieses Fahrgeschäft gibt es nicht.'); if (z.ost[o.i] < 0) return nein(`${o.name} fährt. Die Zeitfenster rücken von selbst nach.`); if (!mitFenster(z, o.i)) return nein(`Für ${o.name} hat niemand ein Zeitfenster.`);
      return { ok: true, text: `Zeitfenster für ${o.name} neu vergeben: ${fensterNeu(z, o, m, ctx, 'Der Parkleiter vergibt')} Gäste wählen ein anderes Fahrgeschäft.` }; }
    case 'schutz': { const an = b.an !== false; if (an === !!z.schutz) return nein(an ? 'Die Gäste sind schon auf dem Weg in die Hallen.' : 'Niemand steht wegen eines Gewitters in den Hallen.'); if (an && z.rm) return nein('Die Räumung läuft.'); const n = schutz(z, m, ctx, an), text = an ? `${n} Gäste suchen Schutz in Hallen und Restaurants.` : `${n} Gäste kommen aus den Hallen zurück.`;
      ctx.melde({ art: 'gaeste-schutz', an, ort: 'Park', schwere: an ? 2 : 1, personen: n, text }); return { ok: true, text }; }
    case 'durchsage': { const text = typeof b.text === 'string' ? b.text.trim() : '', l = b.meiden == null ? [] : abschnitte(z, { meiden: b.meiden }); if (!text) return nein('Die Durchsage braucht einen Text.'); if (b.meiden != null && !l.length) return nein('Den Abschnitt, den die Gäste meiden sollen, gibt es nicht.');
      for (const a of l) if (!z.sp[a]) { z.sp[a] = 1; z.spx[a] = m + P.meiden; } if (l.length) wegeKey(z);
      ctx.melde({ art: 'gaeste-durchsage', ort: l.length ? A[l[0]].n : 'Park', abschnitte: l, schwere: 1, text }); return { ok: true, text: l.length ? `Durchsage läuft. Gäste meiden ${P.meiden} Minuten lang: ${namen(l)}.` : 'Durchsage läuft.' }; }
    case 'tore': { const zu = b.zu !== false ? 1 : 0, l = b.tor === undefined ? NETZ.tore.map((_, i) => i) : [].concat(b.tor).map(w => Number.isInteger(w) ? w : NETZ.tore.findIndex(t => glatt(t.name) === glatt(w))).filter(i => NETZ.tore[i]); if (!l.length) return nein('Dieses Sektortor gibt es nicht.');
      for (const i of l) z.tore[i] = zu; wegeKey(z); const text = `${zu ? 'Sektortore schließen in ' + AUFTRAG.torSekunden + ' Sekunden' : 'Sektortore offen'}: ${l.map(i => NETZ.tore[i].name).join(', ')}.${zu ? ' Fluchttüren bleiben von beiden Seiten begehbar.' : ''}`;
      ctx.melde({ art: zu ? 'gaeste-tore-zu' : 'gaeste-tore-offen', ort: NETZ.tore[l[0]].name, tore: l, schwere: zu ? 2 : 1, text }); return { ok: true, text }; }
    case 'raeumung': { if (z.rm) return nein('Die Räumung läuft schon.'); const r = raeumungStart(z, m);
      ctx.melde({ art: 'gaeste-raeumung', ort: 'Park', schwere: 4, personen: r.n0, text: `Ruhige Durchsage: Bitte gehen Sie zum nächsten Ausgang. Alle ${NETZ.ausgaenge.length} Ausgänge sind offen${r.geoeffnet.length ? ` (wieder geöffnet: ${r.geoeffnet.join(', ')})` : ''}, das Personal zeigt den Weg.` }); return { ok: true, text: `Räumung läuft: ${r.n0} Gäste, Ziel ${AUFTRAG.raeumungZiel} Minuten.` }; }
    case 'entwarnung': { if (!z.rm) return nein('Es läuft keine Räumung.'); const r = z.rm, fort = z.n.gegangen; raeumungAus(z, m); ctx.melde({ art: 'gaeste-entwarnung', ort: 'Park', schwere: 1, personen: z.n.rueck + z.n.wieder, text: `Entwarnung. ${z.n.rueck ? `${z.n.rueck} Hotelgäste gehen zurück in ihr Hotel. ` : ''}${z.n.wieder ? `${z.n.wieder} Tagesgäste kommen in der nächsten Stunde wieder ans Tor. ` : fort > z.n.rueck ? 'Die Tagesgäste fahren heim. ' : ''}Der Einlass kann wieder öffnen.` }); return { ok: true, text: r.leer == null ? 'Räumung abgebrochen.' : `Räumung beendet nach ${komma(r.leer / 60)} Minuten.` }; }
    case 'tagart': { if (!TAGARTEN.includes(b.wert)) return nein(`Tagesarten: ${TAGARTEN.join(', ')}.`); z.tagart = b.wert; return { ok: true, text: `Ab dem nächsten Morgen: ${b.wert}.` }; }
    case 'gaeste': { const wert = zahlVon(b.wert); if (!(wert >= 0 && wert <= AUFTRAG.voll)) return nein(`Der Regler geht von 0 bis ${AUFTRAG.voll}.`); if (z.rm) return nein('Während einer Räumung kommt niemand in den Park.'); const U = umfeld(z, ctx); if (m < U.von || m >= U.bis) return nein('Der Regler geht nur, solange der Park offen ist.');
      const gehen = regler(z, Math.round(wert), m, U); return { ok: true, text: `Im Park: ${z.n.drin} Gäste.${gehen ? ` ${gehen} davon gehen jetzt nach Hause.` : ''}` }; }
    default: return nein(`Unbekannter Befehl. Es gibt: ${Object.keys(BEFEHLE).join(', ')}.`);
  }
}

// ---------- Kennzahlen ----------
const r2 = v => Math.round(v * 100) / 100, r1 = v => Math.round(v * 10) / 10;
const ampelName = ['gruen', 'gelb', 'rot'], ampelVon = d => d >= AMPEL[1] ? 2 : d >= AMPEL[0] ? 1 : 0;
const WEGTEILE = PARK.wege.map((w, wi) => A.flatMap((a, i) => a.wg.filter(x => x[0] === wi).slice(0, 1).map(x => [i, x[1]])));      // je Weg: Abschnitte mit ihrer Fläche auf diesem Weg
export function lage(z) {      // liest nur den eigenen Zustand, nie andere Module: So kann jedes Modul beim Rechnen seiner Lage diese hier lesen
  const pers = z.pers, m = z.minute;
  const zeile = i => { const d = pers[i] / A[i].fl; return { nr: i, name: A[i].n, art: A[i].art, welt: A[i].welt, personen: pers[i], dichte: r2(d), ampel: ampelName[ampelVon(d)], tagesMax: r2(z.md[i]), sperre: ['frei', 'umleitung', 'gesperrt'][z.sp[i]] }; };
  const abschnitte = A.map((_, i) => zeile(i));
  const bereiche = {}; for (const w of WELTEN) bereiche[w] = { personen: 0, aufWegen: 0, flaeche: 0, dichte: 0 };
  A.forEach((a, i) => { const w = bereiche[a.welt]; if (a.art === 'notgasse') return; w.aufWegen += pers[i]; w.flaeche += a.fl; });
  for (const o of ORTE) { const w = bereiche[A[abOrt(z, o)].welt]; w.personen += z.oin[o.i] + (o.typ === 'fahrt' ? z.oq[o.i] : 0); }
  for (const w of Object.values(bereiche)) { w.personen += w.aufWegen; w.flaeche = Math.round(w.flaeche); w.dichte = r2(w.aufWegen / w.flaeche); }
  // Dichte eines Wegs ist die seines dichtesten Abschnitts (dort steht die Menge); dichteMittel verteilt auf den ganzen Weg
  const wege = PARK.wege.map((w, wi) => { let p = 0, fl = 0, d = 0; const teil = []; for (const [i, m2] of WEGTEILE[wi]) { const f = A[i].fl; p += pers[i] * m2 / f; fl += m2; if (m2 >= f * .2) { teil.push(i); if (pers[i] / f > d) d = pers[i] / f; } }
    if (!fl) { const i = NETZ.wegMitte[wi]; d = pers[i] / A[i].fl; return { nr: wi, name: w.name, personen: 0, flaeche: 0, dichte: r2(d), dichteMittel: r2(d), ampel: ampelName[ampelVon(d)], abschnitte: [i] }; }
    return { nr: wi, name: w.name, personen: Math.round(p), flaeche: Math.round(fl), dichte: r2(d), dichteMittel: r2(p / fl), ampel: ampelName[ampelVon(d)], abschnitte: teil }; });
  const orte = ORTE.map(o => { const i = o.i, e = { nr: i, name: o.name, typ: o.typ, welt: WELTEN[o.welt], abschnitt: abOrt(z, o), offen: !!z.oof[i], schlange: z.oq[i], drin: z.oin[i] };
    if (SCHLANGE(o)) { const r = o.typ === 'fahrt' ? z.ops[i] / 60 * (z.ozu[i] > m ? P.zusatz : 1) : o.rate; e.wartezeit = r > 0 ? Math.round(z.oq[i] / r) : z.oq[i] ? 99 : 0; if (o.typ === 'fahrt') e.proStunde = Math.round(r * 60); }
    if (o.typ === 'fahrt') { e.virtuell = z.ovp[i]; e.gerufen = z.ount[i]; e.fensterIn = e.proStunde > 0 ? Math.round((z.oq[i] + z.ount[i] + z.ovp[i]) / (e.proStunde / 60)) : 99; e.steht = z.ost[i] >= 0; e.zusatz = z.ozu[i] > m; }
    else if (o.kap && o.kap < 9999) { e.plaetze = o.kap; e.frei = o.kap - z.oin[i]; }
    return e; });
  let hu = 0, hn = 0; for (const k of z.ko) if (k.s !== S.WEG && k.s !== S.VOR && k.s !== S.HAUS) { hn += k.n; hu += k.n * Math.max(0, Math.min(1, (m - k.h0) / P.hungerVoll)); }
  const essen = {}; for (const o of ORTE) if (o.kueche) essen[o.kueche] = r2((essen[o.kueche] || 0) + z.ess[o.i] / 15);
  let zn = z.sum.n, zu = z.sum.zu, zw = z.sum.zw, zg = z.sum.zg, zh = z.sum.zh, zp = z.sum.zp, zs = z.sum.zs, unz = 0;
  for (const k of z.ko) { if (k.s === S.WEG || k.s === S.VOR) continue; const q = zufrieden(k); zn += k.n; zu += q * k.n; zw += k.zw * k.n; zg += k.zg * k.n; zh += k.zh * k.n; zp += k.zp * k.n; zs += k.zs * k.n; if (q < 50) unz += k.n; }
  const gaeste = z.n.eingelassen + z.n.hotel, je = v => zn ? r1(v / zn) : 0, md = z.md.reduce((b, d, i) => A[i].art !== 'notgasse' && i !== VORP && d > z.md[b] ? i : b, 0), jetztMax = pers.reduce((b, p, i) => i !== VORP && p / A[i].fl > pers[b] / A[b].fl ? i : b, 0);
  const r = z.rm, grund = einlassGrund(z);
  return {
    tag: z.tag, minute: m, tagart: z.tagart, imPark: z.n.drin, vorDemTor: z.n.vor, gekommen: z.n.gekommen, kommenNoch: Math.max(0, Math.round(z.pl.rest + z.pl.ank + z.pl.premium + z.pl.vip)), eingelassen: z.n.eingelassen, hotelgaeste: z.n.hotel, hotelgaesteUnterwegs: z.n.rueck, tagesgaesteUnterwegs: z.n.wieder, gegangen: z.n.gegangen, abgewiesen: z.n.abgewiesen, hoechststand: z.n.hoechst, hoechststandUm: z.n.hoechstUm,
    einlass: { offen: !grund, grund, von: z.ein.von, bis: z.ein.bis - P.letzterEinlass, stopp: !!z.ein.stopp, gesperrt: !z.ein.offen, proStunde: AUFTRAG.einlassProStunde, wartezeit: z.ein.wz, wartezone: AUFTRAG.wartezone, laengsteWartezeit: z.sum.torMax },
    verteilung: verteilung(z), bereiche, plaetze: abschnitte.filter(a => a.art === 'platz'), wege, abschnitte, orte,
    gedraenge: { gelb: z.amp.filter(a => a === 1).length, rot: z.amp.filter(a => a === 2).length, jetzt: { name: A[jetztMax].n, dichte: r2(pers[jetztMax] / A[jetztMax].fl) }, tagesMax: { name: A[md].n, dichte: r2(z.md[md]) }, umleitungen: z.sp.map((s, i) => s === 1 ? i : -1).filter(i => i >= 0), sperren: z.sp.map((s, i) => s === 2 ? i : -1).filter(i => i >= 0) },
    zufriedenheit: { gesamt: zn ? r1(zu / zn) : P.basis, abzugWartezeit: je(zw), abzugGedraenge: je(zg), abzugHunger: je(zh), abzugPreis: je(zp), abzugSauberkeit: je(zs), unzufrieden: zn ? r2(unz / zn) : 0, gaeste: zn },
    hunger: hn ? r2(hu / hn) : 0, essen,
    warten: { mittelMinuten: z.sum.n ? r1(z.sum.wm / z.sum.n) : 0, laengstesAnstehen: z.sum.wx, laengstesAnstehenPremium: z.sum.wxPremium, laengstesAnstehenOhneStillstand: z.sum.wf, laengstesAnstehenOhneStillstandPremium: z.sum.wfPremium, fahrtenJeGast: z.sum.n ? r2(z.sum.fz / z.sum.n) : 0, wasserUndSnacks: z.sum.wasser },
    ausgaben: { gastro: gaeste ? r2(z.geld.gastro / gaeste) : 0, shop: gaeste ? r2(z.geld.shop / gaeste) : 0, ausgangswert: { gastro: AUFTRAG.gastro, shop: AUFTRAG.shop } }, umsatz: { gastro: Math.round(z.geld.gastro), shop: Math.round(z.geld.shop) },
    tore: NETZ.tore.map((t, i) => ({ nr: i, name: t.name, zu: !!z.tore[i], schliesstInSekunden: AUFTRAG.torSekunden, fluchttueren: true })),
    staende: z.st.map((ab, i) => ({ nr: i + 1, abschnitt: ab, name: A[ab].n, schlange: z.oq[STAND0 + i] })),
    schutz: { an: !!z.schutz, ...hallen(z) },
    raeumung: r ? { laeuft: r.leer == null, seitMinuten: r1(r.sek / 60), leerNachMinuten: r.leer == null ? null : r1(r.leer / 60), ziel: AUFTRAG.raeumungZiel, gaesteZuBeginn: r.n0, geoeffnet: r.geoeffnet, nochImPark: z.n.drin,
      ausgaenge: NETZ.ausgaenge.map((a, e) => ({ name: a.name, personen: r.raus[e], letzteNachMinuten: r1(r.zuletzt[e] / 60), breite: a.breite, meterZumSammelplatz: Math.round(sammelMeter(e)), sammelplatz: NETZ.sammelplaetze[a.sammel].name, engstelle: { ort: a.art === 'not' ? `${A[a.ab].n} (${A[a.ab].l} m lang, ${a.breite} m breit)` : `Stahltor (${a.breite} m)`, hoechstInGasse: a.art === 'not' ? r.voll[e] : 0, dichteDavor: r2(r.stau[e]), davor: A[ZUBRINGER[e]].n } })),
      sammelplaetze: NETZ.sammelplaetze.map((s, i) => ({ name: s.name, personen: r.sammel[i], letzteNachMinuten: r1(Math.max(0, ...NETZ.ausgaenge.map((a, e) => a.sammel === i && r.raus[e] ? r.zuletzt[e] / 60 + sammelMeter(e) / V0 / 60 : 0))) })) } : null,
  };
}

// Selbsttest: zählt jede Person nach. Leer heißt in Ordnung.
export function pruefe(z, ctx) {
  const f = [], pers = new Array(NA).fill(0), oq = ORTE.map(() => 0), oin = ORTE.map(() => 0); let drin = 0, vor = 0, weg = 0;
  for (const k of z.ko) { if (!(k.n > 0) || !Number.isInteger(k.n)) f.push(`Kohorte ${k.id} hat ${k.n} Personen.`);
    if (k.s === S.WEG) { weg += k.n; continue; } if (k.s === S.VOR) vor += k.n; else drin += k.n;
    if (k.s === S.VOR || k.s === S.GEH || k.s === S.BUM || k.s === S.SHOW || k.s === S.THEKE) pers[k.ab] += k.n;
    if (k.s === S.ANST || k.s === S.THEKE) oq[k.o] += k.n; else if (k.s === S.FAHR || k.s === S.ESS || k.s === S.LADEN || k.s === S.WC || k.s === S.HAUS) oin[k.o] += k.n; }
  if (drin !== z.n.drin) f.push(`Im Park gezählt ${drin}, gebucht ${z.n.drin}.`);
  if (vor !== z.n.vor) f.push(`Vor dem Tor gezählt ${vor}, gebucht ${z.n.vor}.`);
  if (z.n.gekommen + z.n.hotel !== drin + vor + weg) f.push(`Gekommen ${z.n.gekommen} und Hotelgäste ${z.n.hotel} sind nicht gleich im Park ${drin}, vor dem Tor ${vor} und fort ${weg}.`);
  if (weg !== z.n.gegangen + z.n.abgewiesen) f.push(`Fort gezählt ${weg}, gebucht ${z.n.gegangen} gegangen und ${z.n.abgewiesen} abgewiesen.`);
  if (z.rm && z.rm.leer == null && keinAusgang(z)) f.push('Räumung läuft, aber kein Ausgang ist offen.');
  const rueck = ho => z.rk.reduce((s, id) => s + (!z.ko[id].ho === !ho ? z.ko[id].n : 0), 0); if (rueck(1) !== z.n.rueck || rueck(0) !== z.n.wieder || z.rk.some(id => z.ko[id].s !== S.WEG)) f.push(`Auf dem Rückweg: Hotelgäste gezählt ${rueck(1)}, gebucht ${z.n.rueck}, Tagesgäste gezählt ${rueck(0)}, gebucht ${z.n.wieder}.`);
  if (z.n.drin > AUFTRAG.voll) f.push(`Mehr als ${AUFTRAG.voll} Gäste im Park: ${z.n.drin}.`);
  A.forEach((a, i) => { if (pers[i] !== z.pers[i]) f.push(`${a.n}: gezählt ${pers[i]}, gebucht ${z.pers[i]}.`); });
  ORTE.forEach((o, i) => { if (oq[i] !== z.oq[i]) f.push(`${o.name}: Schlange gezählt ${oq[i]}, gebucht ${z.oq[i]}.`); if (oin[i] !== z.oin[i]) f.push(`${o.name}: drinnen gezählt ${oin[i]}, gebucht ${z.oin[i]}.`); if (z.ovp[i] < 0 || z.ount[i] < 0 || z.ores[i] < 0) f.push(`${o.name}: negative Buchung.`); });
  const ov = ORTE.map(() => 0), unt = ORTE.map(() => 0), res = ORTE.map(() => 0); for (const k of z.ko) { if (k.s === S.WEG) continue; if (k.vz >= 0) ov[k.vz] += k.n; if (k.gr >= 0) unt[k.gr] += k.n; if (k.ru >= 0) res[k.ru] += k.n; }
  ORTE.forEach((o, i) => { if (ov[i] !== z.ovp[i] || unt[i] !== z.ount[i] || res[i] !== z.ores[i]) f.push(`${o.name}: Zeitfenster ${ov[i]}/${z.ovp[i]}, gerufen ${unt[i]}/${z.ount[i]}, reserviert ${res[i]}/${z.ores[i]} (gezählt/gebucht).`); });
  return f;
}

// Für die Ansicht: Figuren in der Nähe eines Feldes (Radius in Feldern). Je Eintrag eine sichtbare Gruppe mit Art, Kopfzahl, Ort und Richtung.
// Gehende laufen auf dem Pflaster von Knick zu Knick (nach: der nächste Knick), Wartende stehen am Eingang ihres Fahrgeschäfts. personen zählt die Wege, wartend die Schlangen.
const EINGANG = new Map(FAHRT.map(o => { const p = PARK.orte[o.key], m = p.tuer || [(p.rect[0] + p.rect[2]) / 2, (p.rect[1] + p.rect[3]) / 2], d = q => Math.hypot(q[0] - m[0], q[1] - m[1]), f = p.tuer || A[o.ab].pu.reduce((b, q) => d(q) < d(b) ? q : b); return [o.i, [f[0] + .5, f[1] + .5]]; }));
function laufend(z, k) {      // Ort einer gehenden Kohorte auf ihrem Laufweg durch den Abschnitt und der nächste Knick
  const kante = naechsteKante(z, k), p = A[k.ab].art === 'notgasse' && kante < 0 ? pfad(k.ab, A_KANTE.get(k.ab), -1) : pfad(k.ab, k.vo, kante), l = p.map((q, i) => i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), ganz = l.reduce((s, x) => s + x, 0);
  let rest = ganz * Math.max(0, Math.min(1, k.re / abschnittMeter(k, kante))), i = p.length - 1; while (i > 1 && rest > l[i]) rest -= l[i--];
  const [a, b] = [p[Math.max(0, i - 1)], p[i]], t = l[i] > 0 ? Math.min(1, rest / l[i]) : 0; return [[r2(b[0] + (a[0] - b[0]) * t), r2(b[1] + (a[1] - b[1]) * t)], b];
}
const A_KANTE = new Map(NETZ.notgassen.map(g => [g.ab, NETZ.kanten.findIndex(k => k[1] === g.ab)]));
export function sichtbar(z, feldX, feldY, radius = 14) {
  const q = radius * radius, inNaehe = p => (p[0] - feldX) ** 2 + (p[1] - feldY) ** 2 <= q, nah = A.map(a => a.pu.filter(inNaehe)), figuren = []; let personen = 0, wartend = 0, dichte = 0;
  A.forEach((a, i) => { if (nah[i].length && z.pers[i] / a.fl > dichte) dichte = z.pers[i] / a.fl; });
  for (const k of z.ko) { const art = ARTEN[k.a];
    if (k.s === S.GEH) { const [feld, nach] = laufend(z, k); if (!inNaehe(feld)) continue;
      figuren.push({ art, personen: k.n, gruppen: k.g, feld, nach, tut: k.zi === -2 ? 'räumt' : 'geht', ziel: k.tu >= 0 ? ORTE[k.tu].name : k.tu === -2 ? 'Abendshow' : k.tu === -3 ? 'Ausgang' : A[k.zi].n }); personen += k.n; continue; }
    if (k.s === S.ANST) { const feld = EINGANG.get(k.o); if (inNaehe(feld)) { figuren.push({ art, personen: k.n, gruppen: k.g, feld, nach: feld, tut: 'steht an', ziel: ORTE[k.o].name }); wartend += k.n; } continue; }
    const pu = nah[k.ab]; if (!pu.length || !(k.s === S.BUM || k.s === S.SHOW || k.s === S.THEKE || k.s === S.VOR)) continue;
    const a = A[k.ab], teil = Math.max(1, Math.round(k.n * pu.length / a.pu.length)), tut = k.s === S.SHOW ? 'schaut' : k.s === S.THEKE ? 'steht am Stand' : k.s === S.VOR ? 'wartet am Einlass' : 'steht';
    pu.forEach((p, j) => { const n = Math.floor(teil / pu.length) + (j < teil % pu.length ? 1 : 0); if (n > 0) figuren.push({ art, personen: n, gruppen: Math.max(1, Math.round(n / P.gruppe[k.a])), feld: [p[0] + .5, p[1] + .5], nach: [p[0] + .5, p[1] + .5], tut, ziel: a.n }); });
    personen += teil; }
  return { personen, wartend, figuren, dichte: r2(dichte), ampel: ampelName[ampelVon(dichte)] };
}

// Abnahmepunkt 20: Bleibt bei geschlossenen Sektortoren jeder Abschnitt mit einem Ausgang verbunden?
// streng: ohne ein Tor zu durchqueren (eigener Ausgang im Sektor). mitFluchttueren: durch die Fluchttüren der Tore.
export function torPruefung() {
  const streng = erreichtAusgang(() => false), mit = erreichtAusgang(() => true);
  return { abschnitte: NA, streng: A.map((a, i) => i).filter(i => !streng[i]).map(i => A[i].n), mitFluchttueren: A.map((a, i) => i).filter(i => !mit[i]).map(i => A[i].n),
    ausgaengeJeWelt: Object.fromEntries(WELTEN.map(w => [w, NETZ.ausgaenge.filter(a => A[a.ab].welt === w).map(a => a.name)])) };
}
