// Ibiza-Welt: Orientierung. Der Hotelplan (Orte, die man kennt), das Tagesprogramm mit Ort, was gerade offen hat, wann etwas öffnet, und die Auswege,
// wenn eine Tür zu bleibt. Ohne DOM; welt.js führt aus, ui.js zeichnet.
import { REG, WT, TAG1, ortDaten, offen, zugang, hat, gib, minuten, hhmm, gilt, jeder, ziele, als, traegt, trage, traeger, wirke, rufname, aussen, fern, weltDef, heisst } from './kern.js';
import { fleckAuswege } from './zimmer/stoff.js';
import { merkeAn } from './zimmer/gemein.js';
import { PHASEN, tagesplan, ereignisseAm, ausfaelle, ortVon, phaseName } from './uhr.js';
export { ortVon };

// ---------- Hotelplan ----------
// [Ort, Name auf dem Plan, Art] · Innenräume stehen mit ihrer Außentür auf dem Plan
export const PLAN = [
  ['lobby-palace', 'Lobby, Rezeption', 'haus'], ['@zimmer', 'Unser Zimmer', 'haus'], ['shop', 'Laden', 'haus'], ['spa', 'Zentropia', 'haus'], ['gym', 'Fitness', 'haus'], ['kongress', 'Kongress', 'haus'], ['kids', 'Kinderclub', 'haus'],
  ['savina', 'Lobby White Island', 'haus'], ['shop-wi', 'Laden White Island', 'haus'], ['personal', 'Personalbereich', 'haus'],
  ['la-sal', 'La Sal', 'essen'], ['sa-prunera', 'Sa Prunera', 'essen'], ['dona-palazzo', 'La Doña, Il Palazzo', 'essen'], ['portofino', 'Portofino', 'essen'], ['sa-figuera', 'Sa Figuera', 'essen'], ['first-wine', 'First, Wine', 'essen'],
  ['nassau', 'Nassau', 'essen'], ['nassau-tanit', 'Nassau Tanit', 'essen'], ['beachouse', 'Beachouse', 'essen'],
  ['bossa', 'Bossa', 'bar'], ['shake-it', 'Shake It!', 'bar'], ['olivera', 'Olivera', 'bar'], ['toni-gos-shack', 'Toni Go’s', 'bar'], ['gavina', 'Gavina', 'bar'], ['xtra-time', 'Xtra Time', 'bar'],
  ['pool-palace', 'Pool Palace', 'baden'], ['pool-ovalada', 'Ovalada', 'baden'], ['kinderpool-palace', 'Kinderpool', 'baden'], ['pool-white-island', 'Pool White Island', 'baden'], ['wasserpark', 'Wasserpark', 'baden'], ['zentropia-garten', 'Außenbecken', 'baden'],
  ['strand-palace', 'Strand Palace', 'baden'], ['wassersport', 'Tretboote', 'baden'], ['strand-mitte', 'Strand Mitte', 'baden'], ['strand-tanit', 'Strand Tanit', 'baden'], ['strand-ost', 'Oststrand', 'baden'], ['rettungsturm', 'Rettungsturm', 'baden'],
  ['the-stage', 'Theater', 'sport'], ['volleyball', 'Volleyball', 'sport'], ['multisport', 'Multisport', 'sport'], ['fussball', 'Fußball', 'sport'], ['tennis-nord', 'Tennis', 'sport'], ['tennis-sand', 'Tennis Sandplatz', 'sport'], ['minigolf', 'Minigolf', 'sport'], ['spielplatz', 'Spielplatz', 'sport'],
  ['vorfahrt-palace', 'Vorfahrt', 'weg'], ['vorfahrt-white-island', 'Vorfahrt White Island', 'weg'], ['kreisel', 'Bushalt', 'weg'], ['salinen', 'Salinen', 'weg'], ['baumplatz', 'Olivenplatz', 'weg'], ['rondell', 'Rondell', 'weg'], ['bruecke', 'Brücke', 'weg'], ['lieferhof', 'Lieferhof', 'weg'],
].map(([ort, name, art]) => ({ ort, name, art }));
const PLAN_VON = new Map(PLAN.map(p => [p.ort, p]));
// Zusatzkarten ohne Tür nach draußen bringen ihren eigenen Plan mit (welt.plan: [[Ort, Name, Art], …] im Missionsobjekt, welt.js meldet ihn an). Eigene Liste:
// Der Hotelplan bleibt, wie er ist (die Rezeption erklärt nur das Resort); gelernt und gekannt werden die Orte wie alle anderen
const PLAN_ZUSATZ = new Map();
export function planDazu(karte, l) { for (const [ort, name, art] of l || []) PLAN_ZUSATZ.set(ort, { ort, name, art: art || 'weg', karte }); }
export const planVon = karte => [...PLAN_ZUSATZ.values()].filter(p => p.karte === karte);
export const FARBE = { haus: '#F4E8C8', essen: '#F2C94C', bar: '#F2994A', baden: '#3F8EF5', sport: '#3FC1B0', weg: '#9AA0A6' };
// Ebenen über dem Plan einer Karte (Gänge, Strecken, Leitungen): paket.planEbenen(karte, k) → [{ id, name, farbe, linien: [[[x, y], …], …], punkte: [[x, y], …], texte?: [[x, y, 'Aufschrift', erst mit „Näher heran“?], …], bilder?: [[Datei, x, y, Breite, Höhe], …], immer?: true (ohne Schalter) }] in Feldern dieser Karte.
// Eingesammelt wie paket.auswege unten; welt.js legt sie ins Blatt, ui.js zeichnet sie und stellt je Ebene einen Schalter unter den Plan
export const planEbenen = (karte, k) => [...REG.pakete.values()].flatMap(p => p.planEbenen?.(karte, k) || []);
// Orte, die nur gerade auf dem Plan stehen: paket.planOrte(karte, k) → [{ ort (auch eine Punkt-Kennung), name, art, x, y, zeit }]. Sie sind ohne Entdecken bekannt, die Suche findet sie
export const planOrte = (karte, k) => [...REG.pakete.values()].flatMap(p => p.planOrte?.(karte, k) || []);
export const planOrt = (id, s) => (id === s?.flags.zimmer ? PLAN_VON.get('@zimmer') : PLAN_VON.get(id) || PLAN_ZUSATZ.get(id) || PLAN_VON.get(ortDaten(id)?.teil) || PLAN_ZUSATZ.get(ortDaten(id)?.teil)) || null;
export const nameVon = (id, s) => heisst(id, REG.orte.get(id)?.name /* ein Paket hat den Ort benannt (Parzelle der Stadt) */ || planOrt(id, s)?.name || ortDaten(id === '@zimmer' ? s?.flags.zimmer : id)?.name || id, s);
export const kennt = (s, ort) => s.kennt.includes(ort);
export function lerne(s, orte) { let n = 0; for (const o of orte) { const P = planOrt(o, s); if (P && !s.kennt.includes(P.ort)) { s.kennt.push(P.ort); n++; } } return n; }
// Stelle auf der Außenkarte (Tür bei Gebäuden)
export function planStelle(ort, s, tueren) {
  const id = ort === '@zimmer' ? s.flags.zimmer : ort, O = ortDaten(id), raum = O?.teil || id, d = tueren?.[raum] || tueren?.[id];
  if (d) return { x: d[0] + 0.5, y: d[1] + 0.5 };
  return O && O.map === 'out' ? { x: (O.rect[0] + O.rect[2] + 1) / 2, y: (O.rect[1] + O.rect[3] + 1) / 2 } : null;
}

// ---------- Öffnungszeiten ----------
const um = (k, min) => ({ ...k, l: { ...k.l, min, zeit: hhmm(min), phase: (PHASEN.find(p => min >= p.a && min < p.b) || PHASEN[PHASEN.length - 1]).id } });
export function naechsteOeffnung(ort, k) { // Minute, ab der es heute (wieder) offen hat; null = heute nicht mehr
  for (let m = Math.ceil((k.l.min + 0.01) / 5) * 5; m < TAG1; m += 5) if (offen(ort, um(k, m))) return m;
  return null;
}
export function schliesst(ort, k) { for (let m = Math.ceil((k.l.min + 0.01) / 5) * 5; m < TAG1; m += 5) if (!offen(ort, um(k, m))) return m; return null; }
export const zeitText = (ort, k) => {
  if (!ortDaten(ort === '@zimmer' ? k.s.flags.zimmer : ort)) return '';
  for (const p of REG.pakete.values()) { const t = p.zeitText?.(ort, k); if (t != null) return t; } // zweite Welt: Ihre Zeiten stehen im Rechenkern, nicht im Ortsverzeichnis (null = nicht unser Ort)
  if (offen(ort, k)) { const z = schliesst(ort, k); return z ? `bis ${hhmm(z)}` : 'offen'; }
  const a = naechsteOeffnung(ort, k); return a ? `ab ${hhmm(a)}` : 'heute zu';
};
const ESSEN = ['la-sal', 'sa-prunera', 'portofino', 'sa-figuera', 'dona-palazzo', 'savina', 'beachouse', 'nassau-tanit', 'nassau'], TRINKEN = ['xtra-time', 'bossa', 'shake-it', 'olivera', 'gavina', 'lobby-palace.bar'];
// Wo bekommt man jetzt etwas? Nur, was offen ist und die Gruppe so hineinlässt
export const jetztOffen = (k, was = 'essen') => (was === 'essen' ? ESSEN : TRINKEN).filter(o => ortDaten(o) && zugang(o, k).ok && !(o === 'savina' && !offen('savina.savina', k)));

// ---------- Programm mit Ort ----------
export const NICHT_IM_PROGRAMM = new Set(['weltlauf-liegenstapeln', 'weltlauf-nachtruhe', 'weltlauf-jawort', 'weltlauf-brautstrauss', 'strand-bananenboot']); // Hausordnung und Teile eines größeren Programmpunkts
// Was man nur mitbekommt, wenn man in der Nähe ist: Augenblicke eines Ereignisses (Tor, Jawort) und Kleinigkeiten am Strand. Alles andere sagt die Anlage durch
const NUR_DORT = { 'weltlauf-jawort': 'strand-mitte', 'weltlauf-brautstrauss': 'strand-mitte', 'strand-bananenboot': 'strand-palace', 'strand-volleyball': 'volleyball', 'liegen-kontrolle': 'pool-palace', 'strand-streife': 'strand-palace', 'strand-quallen': 'strand-palace' };
export const hoertMan = (E, l, karte, u) => { /* >>> ibiza:nachts  Warum: Ein Boot ohne Licht sagt sich nicht durch. still: true am Ereignis = keine Durchsage */ if (E.still) return false; // <<<
  if (fern(karte) && !fern(ortDaten(ortVon(E.id, l) || (E.in && ortVon(E.in, l)))?.map)) return false; // in der Stadt hört man die Anlage nicht: Der Gong reicht nicht bis zum Hafen
  const o = NUR_DORT[E.id] || (E.in && ortVon(E.in, l)), O = o && ortDaten(o); if (!O || !u) return true; const [x0, y0, x1, y1] = O.rect; return O.map === karte && (!aussen(karte) || Math.hypot(Math.max(x0 - u.x, 0, u.x - x1), Math.max(y0 - u.y, 0, u.y - y1)) < 30); };
// Heute: Mahlzeiten im La Sal, der Themenabend und alles Angekündigte: [{ id, von, bis, name, ort, laeuft }] nach Zeit
// Eine zweite Welt nennt ihre Mahlzeiten selbst (weltDef().mahlzeiten: [[von, bis, Name, Ort]], leer = keine) und den Ort ihres Themenabends (themenOrt: [trocken, nass])
export function programm(k) {
  const l = k.l, out = [], T = REG.themen[WT[l.wt]], nass = l.wetter.regen || l.wetter.flut, [buehne, drinnen] = weltDef().themenOrt ?? ['the-stage', 'lobby-palace.salinas'];
  for (const [von, bis, name, ort = null] of weltDef().mahlzeiten ?? [['07:00', l.wt === 6 ? '11:30' : '10:30', 'Frühstück', 'la-sal'], ['13:00', '15:00', 'Mittagessen', 'la-sal'], ['18:30', '21:30', 'Abendessen', 'la-sal']]) if (minuten(bis) > l.min) out.push({ id: `essen-${von}`, von: minuten(von), bis: minuten(bis), name, ort });
  if (T && minuten(T.bis || '00:30') > l.min) out.push({ id: T.id, von: minuten(T.von), bis: minuten(T.bis || '00:30'), name: T.name, ort: nass ? drinnen : buehne, thema: true });
  for (const z of tagesplan(l)) if (!NICHT_IM_PROGRAMM.has(z.id)) out.push({ ...z, ort: ortVon(z.id, l) });
  // Was ausfällt oder umzieht, bleibt stehen und sagt es: durchgestrichen, mit Grund
  for (const a of ausfaelle(l)) if (!NICHT_IM_PROGRAMM.has(a.id)) { const z = out.find(q => q.id === a.id && q.von === a.von); if (z) z.ausfall = a; else if (!a.statt) out.push({ id: a.id, von: a.von, bis: a.bis, name: a.name, ort: null, ausfall: a }); else { const e = out.find(q => q.name === a.statt); if (e) e.ausfall = { ...a, name: e.name, fuer: a.name }; } }
  return out.map(z => ({ ...z, laeuft: l.min >= z.von && !['aus', 'spaeter'].includes(z.ausfall?.art) })).sort((a, b) => a.von - b.von || b.bis - a.bis);
}
// weltDef().heute { zeilen, breite, vorn: [Paket …] }: Das Blatt „Heute“ passt auf eine Handyseite. zeilen = so viele Textzeilen haben Platz, breite = Zeichen je Zeile. Derselbe
// Punkt mehrmals am Tag steht einmal da (auch: die späteren Zeiten). Zuerst kommen drei Hinweise (die der Pakete vorn zuerst), dann Programmpunkte mit Ort, dann die ohne
export function eineSeite(gehoert, l, { zeilen, breite, vorn = [] }) {
  const hoch = (t, klein) => Math.ceil(t.length / breite) + (klein ? 1.2 : 0.5), da = []; let frei = zeilen; const passt = h => h <= frei && ((frei -= h), true);
  for (const z of l) { const e = !z.ausfall && da.find(q => q.name === z.name && q.ort === z.ort && !q.ausfall); if (e) (e.auch ??= []).push(z.von); else da.push({ ...z }); }
  const hin = g => passt(hoch(g.text, g.ort || g.wann)), H = [...gehoert].sort((a, b) => vorn.includes(b.paket) - vorn.includes(a.paket)), g = H.slice(0, 3).filter(hin);
  const p = [...da.filter(z => z.ort), ...da.filter(z => !z.ort)].filter(z => passt(hoch(z.name, true) + (z.auch ? 0.8 : 0) /* „bis …, auch …“ bricht um */));
  return { gehoert: [...g, ...H.slice(3).filter(hin)], l: p.sort((a, b) => a.von - b.von || b.bis - a.bis) };
}
// Was dazu im Programm steht: „fällt aus (Regen)“, „verlegt (Regen)“ …
export const ausfallText = a => (!a ? '' : a.art === 'aus' ? `fällt aus (${a.grund})` : a.art === 'pause' ? `unterbrochen (${a.grund})` : a.art === 'spaeter' ? `erst ab ${hhmm(a.ab)} (${a.grund})` : a.fuer ? `statt ${a.fuer} (${a.grund})` : `verlegt (${a.grund})`);
// Durchsage, wenn etwas neu ausfällt: höchstens zwei Namen je Art, nur was in den nächsten vier Stunden dran wäre
export function absage(l, s) {
  const nah = l.filter(a => a.art !== 'pause'), namen = q => `${q.slice(0, 2).map(a => a.name.split(':')[0]).join(', ')}${q.length > 2 ? ` und ${q.length - 2} mehr` : ''}`, von = art => nah.filter(a => a.art === art), aus = von('aus'), sp = von('spaeter'), v = von('verlegt').filter(a => a.ort);
  return [aus.length && `Fällt aus: ${namen(aus)}. Grund: ${aus[0].grund}.`, sp.length && `Später: ${namen(sp)}. Grund: ${sp[0].grund}.`, v.length && `Verlegt: ${v[0].statt || v[0].name.split(':')[0]} (${nameVon(v[0].ort, s)}).`].filter(Boolean).join(' ');
}
// ---------- Zwei Seiten: die Anlage und Ibiza-Stadt ----------
// Programm, „Man hört“, Kopfzeile und Warteziele zeigen, was auf der Seite der Gruppe liegt. Ein Eintrag gehört dorthin, wo sein Ort liegt; ohne Ort dorthin, wo sein Paket spielt
const STADTPAKETE = new Set(['stadt', 'laeden', 'lokale', 'nachtleben', 'altstadt', 'hafen', 'stadtleute']);
export const inStadt = (z, s) => { const O = z.ort && ortDaten(z.ort[0] === '@' ? s?.flags[z.ort.slice(1)] : z.ort); return O ? fern(O.map) : STADTPAKETE.has(z.paket || REG.ereignisse.get(z.id)?.paket); };
export const hier = (z, k) => inStadt(z, k.s) === fern(k.karte);
// Die Tagesphasen heißen nach dem Hotel (Poolzeit, Showzeit). In der Stadt steht dafür die Tageszeit
const PHASE_STADT = { fruehstueck: 'Morgen', pool: 'Vormittag', mittag: 'Mittag', abendessen: 'Früher Abend', show: 'Abend' };
export const phaseWort = (id, karte) => (fern(karte) && PHASE_STADT[id]) || phaseName(id); // phaseName fragt die Weltregeln (uhr.js)
// Der nächste Punkt, zu dem man noch hingehen kann (Mahlzeiten zählen nur, wenn man hungrig werden könnte)
export const naechster = k => programm(k).find(z => hier(z, k) && !z.laeuft && z.ausfall?.art !== 'aus' && z.von - k.l.min <= 150 && !(z.id.startsWith('essen-') && k.s.werte.satt > 70)) || null;

// ---------- Auswege: Eine Tür bleibt zu, und jetzt? ----------
// z = Ergebnis von zugang() → [{ text, wirkung | tun, sagt }] für das Gespräch an der Tür. Es ist immer mindestens einer dabei, der weiterführt.
// Lange Hosen: Jeder, der noch keine anhat, nimmt eine eigene aus der Tasche; sind die alle vergeben, eine Leihhose
const LANG = { tag: 'lange-hose' }, eigeneHosen = s => Object.keys(s.tasche).filter(d => REG.dinge.get(d)?.platz === 'beine' && REG.dinge.get(d).tags?.includes('lange-hose')).flatMap(d => Array(hat(s, d) - traeger(s, d).length).fill(d));
export const ohneHose = k => ziele(k).filter(p => !als(k.s, p, () => traegt(k.s, LANG)));
export function hosen(k) { jeder({ ...k, fuer: ohneHose(k) }, () => { const [d] = eigeneHosen(k.s); if (!d) gib(k.s, 'gastro-leihhose'); trage(k.s, d || 'gastro-leihhose'); }); merkeAn(k); /* an der Tür verlangt: kein „Umgezogen, wo alle zuschauen“ */ }
const fragt = (b, re) => re.test(JSON.stringify(b || ''));
// rein: Ist das Hindernis weg, gehen sie gleich hinein
export function auswege(ort, z, k) {
  const wen = z.wen?.length ? z.wen : ziele(k), nur = (w, l = wen) => ({ wirkung: q => wirke(w, { ...q, fuer: l }) }), wer = l => (l.length < ziele(k).length ? ` (${l.map(rufname).join(', ')})` : ''); // ein Tipp löst es bei allen, denen etwas fehlt, und lässt die anderen, wie sie sind
  const out = [], s = k.s, b = z.regel?.wenn, raum = ortDaten(z.ort || ort)?.teil || z.ort || ort, rein = ortDaten(raum)?.map === raum && k.karte !== raum ? { reise: raum } : {}, geh = (o, text) => (o[0] === '@' || ortDaten(o) ? { text, wirkung: { kennt: planOrt(o, s)?.ort || o, reise: o } } : null) /* zweite Welt: dort gibt es keine Rezeption der Lobby und keinen ovalen Pool, der Ausweg fällt unten weg */;
  // >>> ibiza:nachts  Warum: Ein Paket kennt Wege durch eine verschlossene Tür (Klopfzeichen, Schlüssel, Mitbringsel), die der Rahmen nicht kennt: paket.auswege(ort, z, k) → [{ text, wirkung | tun | chance, … }]
  for (const p of REG.pakete.values()) out.push(...(p.auswege?.(z.ort || ort, z, k) || []));
  // <<<
  const statt = (was = 'essen') => { const l = jetztOffen(k, was).filter(o => o !== raum && o !== ort); return l.length ? { text: was === 'essen' ? 'Wo gibt es jetzt etwas?' : 'Wo gibt es jetzt etwas zu trinken?', wohin: l.slice(0, 4) } : null; };
  if (z.art === 'zu') {
    const a = naechsteOeffnung(z.ort || ort, k), A = a && a - k.l.min <= 90 && [...REG.aktivitaeten.values()].find(x => x.form === 'anstehen' && x.schlange?.endsWith(`-${raum}`) && k.orte.has(x.ort));
    if (A) out.push({ text: 'Hinten anstellen', tun: { aktivitaet: A.id } });
    if (a && a - k.l.min <= 240) out.push({ text: `Warten, bis geöffnet wird (${hhmm(a)})`, wirkung: { warte: { bis: hhmm(a) } } });
    if (/personal|dach-lobby|lager/.test(z.ort || ort)) out.push({ text: 'Später nochmal versuchen', sagt: a ? `Um ${hhmm(a)} sieht es besser aus.` : 'Morgen früh ist wieder auf.' });
    else if (ortDaten(z.ort || ort)?.kind === 'zimmer') out.push(geh('@zimmer', 'Zu unserem Zimmer'));
  } else {
    if (fragt(b, /lange-hose/) && !fragt(b, /"nicht":\{"traegt"/)) {
      const eigene = eigeneHosen(s), n = ohneHose(k).length, an = { wirkung: k => hosen(k) };
      if (eigene.length >= n) out.push({ text: `${REG.dinge.get(eigene[0]).name} anziehen`, wirkung: [an, { wirkung: rein }], sagt: 'Knie bedeckt. Bitte sehr, bitte rein.' });
      else {
        const m = n - eigene.length, viele = m > 1;
        out.push({ text: `${eigene.length ? 'Eigene anziehen, für den Rest ' : ''}${viele ? `${m} Leihhosen nehmen (hängen am Haken neben der Tür)` : 'Leihhose nehmen (hängt am Haken neben der Tür)'}`, wirkung: [an, { wirkung: { laune: -1, tagebuch: `${viele ? `${m} Leihhosen` : 'Eine Leihhose'} getragen. Größe 58. Mit Gummizug.`, ...rein } }], sagt: viele ? 'Alle Größe 58, alle mit Gummizug. Ihr seht aus wie eine Kapelle. Um Mitternacht werden sie abgeholt.' : 'Größe 58, Gummizug, Geschichte. Um Mitternacht wird sie abgeholt.' });
        if (offen('shop', k)) out.push(geh('shop', 'Eine kaufen: Laden in der Lobby'));
      }
    }
    const nasse = fragt(b, /"(ohne|zustand)":(\[[^\]]*)?"nass"/) ? ziele(k).filter(p => als(s, p, () => gilt({ zustand: 'nass' }, k))) : [];
    if (nasse.length) {
      if (hat(s, 'handtuch')) out.push({ text: `Abtrocknen${wer(nasse)}`, wirkung: [nur({ setze: { nass: 5 } }, nasse), { wirkung: rein }], sagt: 'Einmal rubbeln, zweimal tropfen, fertig. Trocken genug.' });
      else out.push({ text: `Kurz abtropfen (15 Minuten)${wer(nasse)}`, wirkung: [nur({ setze: { nass: 30 } }, nasse), { wirkung: { warte: 15 } }] });
    }
    if (fragt(b, /zimmer-fleck/)) out.push(...fleckAuswege(k, rein));
    if (fragt(b, /zimmerkarte/)) out.push(geh('lobby-palace.rezeption', 'Zur Rezeption: neue Zimmerkarte'));
    if (fragt(b, /"ziel":"@zimmer"/)) out.push(geh('@zimmer', 'Zu unserem Zimmer'));
    if (fragt(b, /"band":"gold"/)) out.push(geh('lobby-palace.rezeption', 'Zur Rezeption: nach dem goldenen Bändchen fragen'));
    if (fragt(b, /desinfiziert/)) out.push({ text: 'Hände desinfizieren', wirkung: [nur({ zustand: { 'weltlauf-desinfiziert': 240 } }), { wirkung: rein }], sagt: 'Es riecht nach Arztpraxis.' });
    if (fragt(b, /zimmer-geduscht/)) out.push({ text: 'Wo ist die Dusche?', sagt: 'In der Umkleide, gleich nebenan. Handtuch nicht vergessen.' });
    else if (fragt(b, /zimmer-schuhe/)) out.push({ text: `Straßenkleidung ablegen${wer(wen)}`, wirkung: nur({ lege: ['beine', 'fuss', 'oben'] }).wirkung, sagt: 'Alles in den Spind. So geht es.' });
    if (fragt(b, /"hat":"handtuch"/)) out.push(geh('spa.empfang', 'Zum Empfang: Handtuch holen'));
    if (fragt(b, /"(betrunken|voll)"/)) out.push({ text: `Eine Stunde ausnüchtern${wer(wen)}`, wirkung: [nur({ pegel: -18 }), { wirkung: { warte: 60 } }] }, geh('@zimmer', 'Aufs Zimmer, hinlegen'));
    if (fragt(b, /tisch-(la-dona|il-palazzo)/)) out.push({ text: 'Wer hat die Tische?', sagt: 'Maître Fausto, am Pult im Eingang. Oder morgens das Telefon im Zimmer.' });
    if (fragt(b, /ruf-verrufen/)) out.push({ text: 'Was hilft da?', sagt: 'Trinkgeld. Oder die Kaffeekasse im Personalraum. Am besten beides.' });
    if (fragt(b, /hausverbot/)) out.push({ text: 'Bis wann?', sagt: 'Bis morgen früh. Ein Kittel von der Wäscherei würde das abkürzen. Das habt ihr nicht von mir.' });
    if (fragt(b, /gastro-knoblauch/)) out.push({ text: 'Zwei Stunden lüften', wirkung: [nur({ ende: 'gastro-knoblauch' }), { wirkung: { warte: 120 } }] });
    const E = ['weltlauf-feueralarm', 'weltlauf-stromausfall', 'weltlauf-poolsperrung', 'weltlauf-streik'].find(e => fragt(b, new RegExp(e)) && k.l.ereignisse.includes(e)), ende = E && ereignisseAm(k.l.tag).find(({ E: Q, z: q }) => Q.id === E && q.bis > k.l.min)?.z.bis;
    if (ende && ende - k.l.min <= 180) out.push({ text: `Abwarten (bis etwa ${hhmm(ende)})`, wirkung: { warte: { bis: hhmm(ende) } } });
    if (ende && E === 'weltlauf-feueralarm') out.push(geh('vorfahrt-palace', 'Zum Sammelplatz, da stehen alle'));
    if (ende && E === 'weltlauf-poolsperrung') out.push(geh('pool-ovalada', 'Zum ovalen Pool'));
    if (fragt(b, /"wetter"/) && k.l.wetter.nass) out.push(...['lobby-palace.salinas', 'xtra-time'].filter(o => zugang(o, k).ok && o !== ort).slice(0, 1).map(o => geh(o, `Ins Trockene: ${nameVon(o, s)}`)));
  }
  for (let i; (i = out.indexOf(null)) >= 0;) out.splice(i, 1); // siehe geh
  const kueche = [...ESSEN, 'first-wine', 'la-sal', 'dona-palazzo'].some(o => (z.ort || ort).startsWith(o)), bar = TRINKEN.some(o => (z.ort || ort).startsWith(o)) || (z.ort || ort).startsWith('lobby-palace.');
  if (kueche || bar || !out.length) { const q = statt(kueche || !bar ? 'essen' : 'trinken') || statt('trinken'); if (q) out.push(q); }
  if (!out.length) out.push({ text: 'Aufs Zimmer', wirkung: { reise: '@zimmer' } });
  return out;
}

// ---------- Bummelzug ----------
// Haltestellen auf der Außenkarte. Der Zug fährt jeden hin, auch dorthin, wo noch keiner war: Unterwegs lernt man die Anlage kennen
export const HALTE = [
  { id: 'lobby', name: 'Lobby Palace', at: [82, 58], ort: 'lobby-palace' }, { id: 'zimmer', name: 'Flügel 3000, Pools', at: [70, 120], ort: '@zimmer' }, { id: 'spa', name: 'Zentropia, Kinderwelt', at: [115, 63], ort: 'spa' },
  { id: 'insel', name: 'White Island', at: [166, 109], ort: 'savina' }, { id: 'strand', name: 'Beachouse, Strand', at: [110, 171], ort: 'beachouse' }, { id: 'nassau', name: 'Nassau, Oststrand', at: [190, 174], ort: 'nassau' },
];

// ---------- Warten ----------
export const WARTE_TEMPO = 60, SCHLANGE_TEMPO = 24; // so viel schneller läuft die eigene Uhr: eine Urlaubsstunde in fünf Sekunden, eine Schlange in wenigen
export function warteZiele(k) { // bis wohin man warten kann: nächste Tagesphase, nächster Programmpunkt, nächste Mahlzeit
  const l = k.l, out = [], add = (min, text) => { if (min > l.min + 3 && min < TAG1 - 5 && !out.some(o => Math.abs(o.min - min) < 4)) out.push({ min, text: `${text} (${hhmm(min)})` }); };
  const p = programm(k).filter(z => z.ausfall?.art !== 'aus' && hier(z, k)), n = p.find(z => !z.laeuft && z.von > l.min + 3), i = PHASEN.findIndex(q => q.id === l.phase), e = p.find(z => !z.laeuft && z.id.startsWith('essen-'));
  for (const z of p) if (!z.laeuft && k.s.einmal[`merken:${z.id}`] === l.tag) add(z.von, `Bis: ${z.name}`); // was man sich gemerkt hat, zuerst
  if (n) add(n.von, `Bis: ${n.name}`);
  if (PHASEN[i + 1]) add(PHASEN[i + 1].a, `Bis: ${phaseWort(PHASEN[i + 1].id, k.karte)}`);
  if (e) add(e.von, `Bis: ${e.name}`);
  const show = p.find(z => !z.laeuft && z.von >= 1200);
  if (show) add(show.von, `Bis: ${show.name}`);
  add(l.min + 60, 'Eine Stunde');
  return out.slice(0, 5);
}
