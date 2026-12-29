// Parkleitung: Fühler in die Lage der anderen Module (nur lesen) und die Befehle, die die Leitung ihnen gibt.
// Die einzige Stelle, die fremde Feldnamen und fremde Befehlsnamen kennt: Beim Zusammenführen wird hier angeglichen, sonst nirgends.
// Gelesen wird nach dem Auszug in docs/park/sim.md und nach dem Arbeitsstand der Module vom 28.12.2026.
// Listen und Verzeichnisse gelten gleich; fehlt ein Feld oder ein ganzes Modul, bleibt der Wert null und die Leitung rechnet mit ihrer
// Vorgabe (modell.js: vorgabe).
//   bahnen      je Fahrgeschäft { status, wartezeit, festsitzend, wartung }            → Ausfall, Wartezeit; Stillstand und fällige Wartung sind Entscheidungen, Evakuierung nur, wenn jemand an Bord ist
//   gaeste      gedraenge.jetzt.dichte oder abschnitte[].dichte; orte[].wartezeit; hunger (0 bis 1) → Gedränge, Wartezeit (wenn bahnen keine nennt), Hunger
//               Gästezahlen, Kasse und Umsatz liest index.js (zaehlwerk) in jedem Takt
//   betrieb     stationen { soll, ist, pause, fehlt, bereich }, darunter die Springer; vorschlaege[] oder lager { bestand, meldebestand }; sauberkeit (0 bis 100 Prozent, Zahl oder je Bereich); toiletten.ueberfaellig;
//               betriebe { ausverkauft[], satz (Anteil der Karte, den es noch gibt), ohneStrom } → Besetzung, Bestellung, Sauberkeit, Essen aus
//   netze       je Netz { ok }; wartung { ausgefallen[], faellig[], schaeden[] { netz, kante, auftrag } }; anlagen { name, auftrag } → Netzausfall; Reparatur und fällige Wartung sind Entscheidungen
//   sicherheit  alarmstufe, alarmEmpfohlen; zufriedenheit (Punkte des Tages); ablaeufe[] { id, schritt, entscheidung: { frage, optionen, vorgabe, selbst: Die Zentrale antwortet selbst, hier liegt nichts vor } }; gestoppt[] { bahn }
//                                                                                      → Alarm, Störfälle; eine offene Frage und eine Alarmstufe über dem Bedarf sind Entscheidungen
//   wetter      { sorte } oder { gewitter, regen, schnee }                              → Wetter des Tages, wenn es jemand vorgibt
const STEHT = /still|st(ö|oe?)r|defekt|ausfall|notstopp/i;                                        // braucht eine Entscheidung
const FAEHRT_NICHT = /still|stopp|halt|zu$|geschlossen|aus$|ausfall|st(ö|oe?)r|defekt|evak|sperr|wartung|pr(ü|ue?)f/i; // für die Gäste nicht zu fahren

const zahl = Number.isFinite, mittel = a => a.reduce((x, y) => x + y, 0) / a.length, anteil = (a, f) => a.filter(f).length / a.length;
const ding = o => o && typeof o === 'object';
function liste(x) { // Liste oder Verzeichnis → [[Kennung, Eintrag]]; eine Schleife, weil sie 288-mal am Tag über alle Stationen läuft
  const a = [], reihe = Array.isArray(x);
  if (ding(x)) for (const k in x) { const o = x[k]; if (ding(o)) a.push([String(o.id ?? (reihe ? o.name : null) ?? k), o]); }
  return a;
}
const klemm = v => Math.min(1, Math.max(0, v));

// Befehle der Leitung in der Sprache der Module: [Modul, Befehl]
export const AN = {
  besetzung: b => ['betrieb', { art: 'springer', nach: b.station, ...(zahl(b.zahl) && { zahl: b.zahl }) }],
  bestellung: b => ['betrieb', { art: 'bestellen', artikel: b.artikel ?? 'alle', ...(zahl(b.menge) && { menge: b.menge }) }],
  wartung: b => (b.bahn != null ? ['bahnen', { art: 'wartung', bahn: b.bahn }] : ['netze', { art: 'wartung', ...(b.anlage != null ? { anlage: b.anlage } : { netz: b.netz, kante: b.kante }) }]),
  stoerfall: b => ['sicherheit', { art: 'entscheid', ablauf: b.ablauf, wahl: b.wahl }],
  neustart: b => ['bahnen', { art: 'neustart', bahn: b.bahn }],
  evakuierung: b => ['bahnen', { art: 'evakuierung', bahn: b.bahn }],
  alarm: b => ['sicherheit', { art: 'alarm', stufe: b.stufe }],
};

export function fuehle(ctx) {
  const f = { wartezeit: null, dichte: null, hunger: null, sauberkeit: null, ausfall: null, essenAus: null, netzAus: null, alarm: null, punkte: null, wetter: null, fehlt: [] };
  const vorgaenge = [];
  const lies = modul => { const l = ctx.lies ? ctx.lies(modul) : null; if (!ding(l)) f.fehlt.push(modul); return ding(l) ? l : null; };
  // optionen: [Name, Angaben, Befehl der Leitung]; die erste ist die, die Stellvertreter und Automatik nehmen
  const vor = (was, kennung, text, optionen, mehr) => vorgaenge.push({
    modul: AN[was](optionen[0][1])[0], kennung: String(kennung), sorte: was, ort: String(kennung), text, entscheiden: true,
    optionen: optionen.map(([name, b, art = was]) => ({ name, befehl: AN[art](b)[1] })), ...mehr,
  });

  // Bahnen, die die Sicherheitszentrale angehalten hat (Gewitter, laufender Bahnstillstand), startet niemand über ihren Kopf hinweg neu
  const zentrale = new Set(liste(ctx.lies?.('sicherheit')?.gestoppt).map(([, o]) => o.bahn));

  const B = lies('bahnen');
  if (B) {
    const gesehen = new Set(), fahrten = [B, B.fahrgeschaefte, B.bahnen].flatMap(liste).filter(([n, o]) => typeof o.status === 'string' && !gesehen.has(n) && gesehen.add(n));
    if (fahrten.length) {
      f.ausfall = anteil(fahrten, ([, o]) => FAEHRT_NICHT.test(o.status));
      const w = fahrten.filter(([, o]) => !FAEHRT_NICHT.test(o.status) && zahl(o.wartezeit)).map(([, o]) => o.wartezeit);
      if (w.length) f.wartezeit = mittel(w);
      for (const [n, o] of fahrten) if (STEHT.test(o.status) && !zentrale.has(n) && !zentrale.has(o.name)) vor('neustart', n, `${o.name ?? n} steht${o.grund ? `: ${o.grund}` : ` (${o.status})`}`, [['Neustart', { bahn: n }], ...(o.festsitzend === 0 ? [] : [['Evakuierung', { bahn: n }, 'evakuierung']])], { sorte: 'bahn', fall: true });
      for (const [n, o] of fahrten) if (o.wartung === 'faellig') vor('wartung', `wartung:${n}`, `${o.name ?? n}: Wartung ist fällig`, [['', { bahn: n }]], { ort: n });
    }
  }

  const G = lies('gaeste');
  if (G) {
    const d = G.gedraenge?.jetzt?.dichte, alle = zahl(d) ? [d] : [G.abschnitte, G.wege, G.bereiche].flatMap(liste).map(([, o]) => o.dichte).filter(zahl);
    if (alle.length) f.dichte = Math.max(...alle);
    if (zahl(G.hunger)) f.hunger = klemm(G.hunger);
    const w = f.wartezeit == null ? liste(G.orte).filter(([, o]) => (o.typ ?? 'fahrt') === 'fahrt' && zahl(o.wartezeit)).map(([, o]) => o.wartezeit) : [];
    if (w.length) f.wartezeit = mittel(w);
  }

  const P = lies('betrieb');
  if (P) {
    // Gefragt wird nur, was sich entscheiden lässt: Ist kein Springer mehr frei, bleibt die Lücke eine Zahl im Modul betrieb und kein Vorwurf
    const frei = [0, 0], luecken = [], putzen = []; // freie Springer: [Fahrgeschäfte und alle übrigen, Shops]
    let springer = false;
    for (const [n, o] of liste(P.stationen)) {
      if (!zahl(o.soll) || !zahl(o.ist)) continue;
      if (/springer/i.test(n)) { springer = true; frei[+/shop/i.test(n)] += o.ist + (o.pause || 0); continue; }
      const fehlt = zahl(o.fehlt) ? o.fehlt : Math.max(0, o.soll - o.ist - (o.pause || 0));
      if (fehlt > 0) luecken.push([n, o, fehlt]);
      if (o.soll > 0 && /rein/i.test(n)) putzen.push(Math.min(1, o.ist / o.soll));
    }
    for (const [n, o, fehlt] of luecken) {
      const art = +/shop/i.test(o.bereich ?? ''), schick = springer ? Math.min(fehlt, frei[art]) : fehlt;
      if (schick <= 0) continue;
      frei[art] -= schick;
      vor('besetzung', `besetzung:${n}:${fehlt}`, `${o.name ?? n}: ${fehlt} von ${o.soll} fehlen`, [['', { station: n, zahl: schick }]], { ort: n });
    }
    const lager = [P.lager, P.lager?.zentral, P.lager?.teil].flatMap(liste).filter(([, o]) => zahl(o.bestand));
    if (Array.isArray(P.vorschlaege)) { if (P.vorschlaege.length) vor('bestellung', 'bestellung', `${P.vorschlaege.length} Artikel unter Meldebestand: bestellen?`, [['', {}]], { ort: 'zentrallager' }); }
    else for (const [n, o] of lager) if (zahl(o.meldebestand) && o.bestand < o.meldebestand) vor('bestellung', `lager:${n}`, `${o.name ?? n}: Bestand unter Meldebestand`, [['', { artikel: n }]], { ort: n });
    const s = P.sauberkeit, werte = zahl(s) ? [s] : ding(s) ? Object.values(s).filter(zahl) : [], wc = P.toiletten;
    if (werte.length) f.sauberkeit = klemm(mittel(werte) / 100);
    else if (putzen.length) f.sauberkeit = mittel(putzen);
    // überfällige Toiletten zählen voll: ist ein Drittel überfällig, gilt der Park höchstens als zu zwei Dritteln sauber
    if (Array.isArray(wc?.ueberfaellig) && wc.anlagen > 0) f.sauberkeit = Math.min(f.sauberkeit ?? 1, 1 - wc.ueberfaellig.length / wc.anlagen);
    const kuechen = liste(P.betriebe).filter(([, o]) => Array.isArray(o.ausverkauft));
    if (kuechen.length) f.essenAus = mittel(kuechen.map(([, o]) => (o.ohneStrom ? 1 : zahl(o.satz) ? 1 - klemm(o.satz) : +(o.ausverkauft.length > 0))));
    else if (lager.length) f.essenAus = anteil(lager, ([, o]) => o.bestand <= 0);
  }

  const N = lies('netze');
  if (N) {
    // nur fertige Werte: netze rechnet manche Verzeichnisse (verbraucher) erst beim Lesen aus, die liest hier nur, wer sie braucht
    const netze = Object.values(Object.getOwnPropertyDescriptors(N)).map(d => [0, d.value]).filter(([, o]) => typeof o?.ok === 'boolean'), w = N.wartung ?? {}, aus = w.ausgefallen ?? [];
    if (netze.length) f.netzAus = anteil(netze, ([, o]) => !o.ok);
    for (const n of new Set([...aus, ...(w.faellig ?? [])])) { const o = N.anlagen?.[n] ?? {}; if (!o.auftrag) vor('wartung', n, aus.includes(n) ? `${o.name ?? n} ist gestört: Reparatur beauftragen?` : `${o.name ?? n}: Wartung ist fällig`, [['', { anlage: n }]]); }
    for (const [, o] of liste(w.schaeden)) if (!o.auftrag) vor('wartung', `${o.netz}:${o.kante}`, `${o.art ?? 'Schaden'} im Netz ${o.netz}: Reparatur beauftragen?`, [['', { netz: o.netz, kante: o.kante }]]);
  }

  const S = lies('sicherheit');
  if (S) {
    const stufe = a => (zahl(a) ? Math.min(2, Math.max(0, Math.round(a))) : /rot/i.test(a) ? 2 : /gelb/i.test(a) ? 1 : 0), soll = S.alarmEmpfohlen;
    f.alarm = stufe(S.alarmstufe ?? S.alarm ?? 0);
    if (zahl(S.zufriedenheit)) f.punkte = S.zufriedenheit + 0; // aus −0 wird 0
    if (soll != null && f.alarm > stufe(soll)) vor('alarm', `alarm:${soll}`, `Alarmstufe zurücknehmen auf ${{ gruen: 'Grün', gelb: 'Gelb' }[soll] ?? soll}?`, [['', { stufe: soll }]], { sorte: 'sonst', ort: 'zentrale' });
    for (const [n, o] of liste(S.ablaeufe)) {
      const e = o.entscheidung, wahl = ding(e) && Array.isArray(e.optionen) ? e.optionen.slice().sort((x, y) => (y.id === e.vorgabe) - (x.id === e.vorgabe)) : [];
      // je Schritt ein eigener Anlass: fragt derselbe Ablauf später noch einmal, liegt er wieder vor. Die Vorgabe des Ablaufs steht vorn.
      vor('stoerfall', `${n}#${o.schritt ?? 0}`, (ding(e) && e.frage) || `${o.name ?? n}: Entscheidung nötig`, wahl.length ? wahl.map(w => [String(w.text ?? w.id), { ablauf: n, wahl: w.id }]) : [['', { ablauf: n, wahl: e?.vorgabe }]], { ort: o.ort?.name ?? n, fall: n, entscheiden: !!(e && !e.selbst || o.wartet) });
    }
  }

  const W = ctx.lies ? ctx.lies('wetter') : null;
  if (ding(W)) f.wetter = typeof W.sorte === 'string' ? W.sorte : W.gewitter ? 'gewitter' : W.schnee ? 'schnee' : W.regen ? 'regen' : 'sonne';
  return { werte: f, vorgaenge };
}
