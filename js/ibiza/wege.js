// Ibiza-Welt: Orientierung. Der Hotelplan (Orte, die man kennt), das Tagesprogramm mit Ort, was gerade offen hat, wann etwas öffnet, und die Auswege,
// wenn eine Tür zu bleibt. Ohne DOM; welt.js führt aus, ui.js zeichnet.
import { REG, WT, TAG1, ortDaten, offen, zugang, hat, minuten, hhmm, gilt } from './kern.js';
import { PHASEN, tagesplan, ereignisseAm } from './uhr.js';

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
export const FARBE = { haus: '#F4E8C8', essen: '#F2C94C', bar: '#F2994A', baden: '#3F8EF5', sport: '#3FC1B0', weg: '#9AA0A6' };
export const planOrt = (id, s) => (id === s?.flags.zimmer ? PLAN_VON.get('@zimmer') : PLAN_VON.get(id) || PLAN_VON.get(ortDaten(id)?.teil)) || null;
export const nameVon = (id, s) => planOrt(id, s)?.name || ortDaten(id === '@zimmer' ? s?.flags.zimmer : id)?.name || id;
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
  if (offen(ort, k)) { const z = schliesst(ort, k); return z ? `bis ${hhmm(z)}` : 'offen'; }
  const a = naechsteOeffnung(ort, k); return a ? `ab ${hhmm(a)}` : 'heute zu';
};
const ESSEN = ['la-sal', 'sa-prunera', 'portofino', 'sa-figuera', 'dona-palazzo', 'savina', 'beachouse', 'nassau-tanit', 'nassau'], TRINKEN = ['xtra-time', 'bossa', 'shake-it', 'olivera', 'gavina', 'lobby-palace.bar'];
// Wo bekommt man jetzt etwas? Nur, was offen ist und die Gruppe so hineinlässt
export const jetztOffen = (k, was = 'essen') => (was === 'essen' ? ESSEN : TRINKEN).filter(o => ortDaten(o) && zugang(o, k).ok && !(o === 'savina' && !offen('savina.savina', k)));

// ---------- Programm mit Ort ----------
const WO = { 'familie-familienrat': 'lobby-palace.sitzgruppe', 'gaeste-fruehsport': 'volleyball', 'gaeste-bogenschiessen': 'multisport', 'gaeste-boccia': 'volleyball', 'gaeste-minigolf': 'minigolf', 'gaeste-wassergymnastik': 'pool-palace', 'gaeste-trockengym': 'lobby-palace.salinas', 'gaeste-arschbombe': 'pool-palace',
  'gaeste-dart': 'xtra-time', 'gaeste-aquajogging': 'pool-ovalada', 'gaeste-volleyball': 'volleyball', 'gaeste-bingo': 'lobby-palace.salinas', 'gaeste-tanzkurs': 'the-stage', 'gaeste-quiz': 'lobby-palace.salinas', 'gastro-piano': 'lobby-palace.salinas', 'gastro-happyhour': 'bossa', 'gastro-spiel': 'xtra-time',
  'gastro-darts': 'xtra-time', 'gastro-quiz': 'xtra-time', 'gastro-rennen': 'xtra-time', 'gastro-boxen': 'xtra-time', 'gastro-gitarre': 'sa-figuera', 'gastro-trommeln': 'nassau-tanit', 'zimmer-aufguss': 'spa', 'zimmer-spinning': 'spa', 'entdecken-versteigerung': 'lobby-palace.rezeption', 'entdecken-flamingos': 'salinen',
  'strand-minidisco': 'the-stage', 'strand-einlass': 'the-stage', 'strand-bananenboot': 'strand-palace', 'strand-volleyball': 'volleyball', 'strand-burgfest': 'volleyball', 'weltlauf-reisebus': 'vorfahrt-palace', 'weltlauf-shuttle': 'kreisel', 'weltlauf-jga': 'xtra-time', 'weltlauf-hochzeit': 'strand-mitte' };
const DRINNEN = { 'gaeste-tanzkurs': 'lobby-palace.salinas', 'strand-minidisco': 'kids', 'strand-einlass': 'lobby-palace.salinas' };
export const NICHT_IM_PROGRAMM = new Set(['weltlauf-liegenstapeln', 'weltlauf-nachtruhe', 'weltlauf-jawort', 'weltlauf-brautstrauss', 'strand-bananenboot']); // Hausordnung und Teile eines größeren Programmpunkts
// Was man nur mitbekommt, wenn man in der Nähe ist: Augenblicke eines Ereignisses (Tor, Jawort) und Kleinigkeiten am Strand. Alles andere sagt die Anlage durch
const NUR_DORT = { 'weltlauf-jawort': 'strand-mitte', 'weltlauf-brautstrauss': 'strand-mitte', 'strand-bananenboot': 'strand-palace', 'strand-volleyball': 'volleyball', 'liegen-kontrolle': 'pool-palace', 'strand-streife': 'strand-palace', 'strand-quallen': 'strand-palace' };
export const hoertMan = (E, l, karte, u) => { const o = NUR_DORT[E.id] || (E.in && ortVon(E.in, l)), O = o && ortDaten(o); if (!O || !u) return true; const [x0, y0, x1, y1] = O.rect; return O.map === karte && (karte !== 'out' || Math.hypot(Math.max(x0 - u.x, 0, u.x - x1), Math.max(y0 - u.y, 0, u.y - y1)) < 30); };
export const ortVon = (id, l) => { const nass = l.wetter.regen || l.wetter.flut; return (nass && DRINNEN[id]) || WO[id] || (id.startsWith('strand-show-') ? (nass ? 'lobby-palace.salinas' : 'the-stage') : id.startsWith('strand-thema-') ? 'kongress' : null); };
// Heute: Mahlzeiten im La Sal, der Themenabend und alles Angekündigte: [{ id, von, bis, name, ort, laeuft }] nach Zeit
export function programm(k) {
  const l = k.l, out = [], T = REG.themen[WT[l.wt]], nass = l.wetter.regen || l.wetter.flut;
  for (const [von, bis, name] of [['07:00', l.wt === 6 ? '11:30' : '10:30', 'Frühstück'], ['13:00', '15:00', 'Mittagessen'], ['18:30', '21:30', 'Abendessen']]) if (minuten(bis) > l.min) out.push({ id: `essen-${von}`, von: minuten(von), bis: minuten(bis), name, ort: 'la-sal' });
  if (T && minuten(T.bis || '00:30') > l.min) out.push({ id: T.id, von: minuten(T.von), bis: minuten(T.bis || '00:30'), name: T.name, ort: nass ? 'lobby-palace.salinas' : 'the-stage', thema: true });
  for (const z of tagesplan(l)) if (!NICHT_IM_PROGRAMM.has(z.id)) out.push({ ...z, ort: ortVon(z.id, l) });
  return out.map(z => ({ ...z, laeuft: l.min >= z.von })).sort((a, b) => a.von - b.von || b.bis - a.bis);
}
// Der nächste Punkt, zu dem man noch hingehen kann (Mahlzeiten zählen nur, wenn man hungrig werden könnte)
export const naechster = k => programm(k).find(z => !z.laeuft && z.von - k.l.min <= 150 && !(z.id.startsWith('essen-') && k.s.werte.satt > 70)) || null;

// ---------- Auswege: Eine Tür bleibt zu, und jetzt? ----------
// z = Ergebnis von zugang() → [{ text, wirkung | tun, sagt }] für das Gespräch an der Tür. Es ist immer mindestens einer dabei, der weiterführt.
const fragt = (b, re) => re.test(JSON.stringify(b || ''));
// rein: Ist das Hindernis weg, gehen sie gleich hinein
export function auswege(ort, z, k) {
  const out = [], s = k.s, b = z.regel?.wenn, raum = ortDaten(z.ort || ort)?.teil || z.ort || ort, rein = ortDaten(raum)?.map === raum && k.karte !== raum ? { reise: raum } : {}, geh = (o, text) => ({ text, wirkung: { kennt: planOrt(o, s)?.ort || o, reise: o } });
  const statt = (was = 'essen') => { const l = jetztOffen(k, was).filter(o => o !== raum && o !== ort); return l.length ? { text: was === 'essen' ? 'Wo gibt es jetzt etwas?' : 'Wo gibt es jetzt etwas zu trinken?', wohin: l.slice(0, 4) } : null; };
  if (z.art === 'zu') {
    const a = naechsteOeffnung(z.ort || ort, k), A = a && a - k.l.min <= 90 && [...REG.aktivitaeten.values()].find(x => x.form === 'anstehen' && x.schlange?.endsWith(`-${raum}`) && k.orte.has(x.ort));
    if (A) out.push({ text: 'Hinten anstellen', tun: { aktivitaet: A.id } });
    if (a && a - k.l.min <= 240) out.push({ text: `Warten, bis geöffnet wird (${hhmm(a)})`, wirkung: { warte: { bis: hhmm(a) } } });
    if (/personal|dach-lobby|lager/.test(z.ort || ort)) out.push({ text: 'Später nochmal versuchen', sagt: a ? `Um ${hhmm(a)} sieht es besser aus.` : 'Morgen früh ist wieder auf.' });
    else if (ortDaten(z.ort || ort)?.kind === 'zimmer') out.push(geh('@zimmer', 'Zu unserem Zimmer'));
  } else {
    if (fragt(b, /lange-hose/) && !fragt(b, /"nicht":\{"traegt"/)) {
      const eigene = Object.keys(s.tasche).find(d => REG.dinge.get(d)?.platz === 'beine' && REG.dinge.get(d).tags?.includes('lange-hose'));
      if (eigene) out.push({ text: `${REG.dinge.get(eigene).name} anziehen`, wirkung: { trage: eigene, ...rein }, sagt: 'Knie bedeckt. Bitte sehr, bitte rein.' });
      else {
        out.push({ text: 'Leihhose nehmen (hängt am Haken neben der Tür)', wirkung: { gib: { 'gastro-leihhose': 1 }, trage: 'gastro-leihhose', laune: -1, tagebuch: 'Eine Leihhose getragen. Größe 58. Mit Gummizug.', ...rein }, sagt: 'Größe 58, Gummizug, Geschichte. Um Mitternacht wird sie abgeholt.' });
        if (offen('shop', k)) out.push(geh('shop', 'Eine kaufen: Laden in der Lobby'));
      }
    }
    if (fragt(b, /"(ohne|zustand)":(\[[^\]]*)?"nass"/) && !gilt({ ohne: 'nass' }, k)) {
      if (hat(s, 'handtuch')) out.push({ text: 'Abtrocknen', wirkung: { setze: { nass: 5 }, ...rein }, sagt: 'Einmal rubbeln, zweimal tropfen, fertig. Trocken genug.' });
      else out.push({ text: 'Kurz abtropfen (15 Minuten)', wirkung: { setze: { nass: 30 }, warte: 15 } });
    }
    if (fragt(b, /zimmerkarte/)) out.push(geh('lobby-palace.rezeption', 'Zur Rezeption: neue Zimmerkarte'));
    if (fragt(b, /"ziel":"@zimmer"/)) out.push(geh('@zimmer', 'Zu unserem Zimmer'));
    if (fragt(b, /"band":"gold"/)) out.push(geh('lobby-palace.rezeption', 'Zur Rezeption: nach dem goldenen Bändchen fragen'));
    if (fragt(b, /desinfiziert/)) out.push({ text: 'Hände desinfizieren', wirkung: { zustand: { 'weltlauf-desinfiziert': 240 }, ...rein }, sagt: 'Es riecht nach Arztpraxis.' });
    if (fragt(b, /zimmer-geduscht/)) out.push({ text: 'Wo ist die Dusche?', sagt: 'In der Umkleide, gleich nebenan. Handtuch nicht vergessen.' });
    else if (fragt(b, /zimmer-schuhe/)) out.push({ text: 'Straßenkleidung ablegen', wirkung: { lege: ['beine', 'fuss', 'oben'] }, sagt: 'Alles in den Spind. So geht es.' });
    if (fragt(b, /"hat":"handtuch"/)) out.push(geh('spa.empfang', 'Zum Empfang: Handtuch holen'));
    if (fragt(b, /"(betrunken|voll)"/)) out.push({ text: 'Eine Stunde ausnüchtern', wirkung: { warte: 60, pegel: -18 } }, geh('@zimmer', 'Aufs Zimmer, hinlegen'));
    if (fragt(b, /tisch-(la-dona|il-palazzo)/)) out.push({ text: 'Wer hat die Tische?', sagt: 'Maître Fausto, am Pult im Eingang. Oder morgens das Telefon im Zimmer.' });
    if (fragt(b, /ruf-verrufen/)) out.push({ text: 'Was hilft da?', sagt: 'Trinkgeld. Oder die Kaffeekasse im Personalraum. Am besten beides.' });
    if (fragt(b, /hausverbot/)) out.push({ text: 'Bis wann?', sagt: 'Bis morgen früh. Ein Kittel von der Wäscherei würde das abkürzen. Das habt ihr nicht von mir.' });
    if (fragt(b, /gastro-knoblauch/)) out.push({ text: 'Zwei Stunden lüften', wirkung: { ende: 'gastro-knoblauch', warte: 120 } });
    const E = ['weltlauf-feueralarm', 'weltlauf-stromausfall', 'weltlauf-poolsperrung', 'weltlauf-streik'].find(e => fragt(b, new RegExp(e)) && k.l.ereignisse.includes(e)), ende = E && ereignisseAm(k.l.tag).find(({ E: Q, z: q }) => Q.id === E && q.bis > k.l.min)?.z.bis;
    if (ende && ende - k.l.min <= 180) out.push({ text: `Abwarten (bis etwa ${hhmm(ende)})`, wirkung: { warte: { bis: hhmm(ende) } } });
    if (ende && E === 'weltlauf-feueralarm') out.push(geh('vorfahrt-palace', 'Zum Sammelplatz, da stehen alle'));
    if (ende && E === 'weltlauf-poolsperrung') out.push(geh('pool-ovalada', 'Zum ovalen Pool'));
    if (fragt(b, /"wetter"/) && k.l.wetter.nass) out.push(...['lobby-palace.salinas', 'xtra-time'].filter(o => zugang(o, k).ok && o !== ort).slice(0, 1).map(o => geh(o, `Ins Trockene: ${nameVon(o, s)}`)));
  }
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
  const p = programm(k), n = p.find(z => !z.laeuft && z.von > l.min + 3), i = PHASEN.findIndex(q => q.id === l.phase), e = p.find(z => !z.laeuft && z.id.startsWith('essen-'));
  for (const z of p) if (!z.laeuft && k.s.einmal[`merken:${z.id}`] === l.tag) add(z.von, `Bis: ${z.name}`); // was man sich gemerkt hat, zuerst
  if (n) add(n.von, `Bis: ${n.name}`);
  if (PHASEN[i + 1]) add(PHASEN[i + 1].a, `Bis: ${PHASEN[i + 1].name}`);
  if (e) add(e.von, `Bis: ${e.name}`);
  const show = p.find(z => !z.laeuft && z.von >= 1200);
  if (show) add(show.von, `Bis: ${show.name}`);
  add(l.min + 60, 'Eine Stunde');
  return out.slice(0, 5);
}
