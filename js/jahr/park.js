// Imaginelane (2027-02-01 bis 2027-02-28): der Februar im normalen Spiel. Was man dort erlebt, steht in der zweiten offenen Welt (js/park/,
// docs/park/); hier steht der Weg dorthin und alles drumherum: Banner, Kopf des Event-Screens mit Etappen, Belohnungen, Erfolge, Ticker, Sprüche,
// Stops, Variante, Kartendeko, Shop, Rangliste der Parks, Jahresrückblick. Übergabe: docs/park/monat.md. Eingehängt mit einer eigenen Zeile in
// js/jahr/index.js (kein Ordner, keine Missionen, keine Arena).
// Diese Datei lädt nichts, vor allem nichts aus js/park/ oder js/ibiza/: tools/online-sync.mjs lädt das Jahr und Ibiza im selben Prozess, und zwei
// Füllungen der Welt-Laufzeit vertragen sich dort nicht (docs/park/rahmen-entwurf.md, Leitentscheidung). Den Stand der Welt (save.park) liest sie
// roh. Er kann alles sein: nie besucht, alt, kaputt, und jedes Paket darin darf fehlen.
// Vor dem 1.2.2027 und nach dem 28.2. zeigt das Spiel nichts davon: Die Haken laufen nur im Fenster des Monats (js/jahr/kern.js), die Erfolge
// tragen ihr eigenes (to). Nur zwei Dinge bleiben: gefangene Parkdirektoren und die Karte im Jahresrückblick zu Silvester.
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = v => (plain(v) ? v : {});
const zahl = (v, max = 1e12) => (Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0);
const nat = (v, max) => Math.floor(zahl(v, max));
const fmt = n => Math.round(n).toLocaleString('de-DE');
const euro = n => (n >= 1e6 ? `${(n / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio. Euro` : `${fmt(n)} Euro`);
const viele = (n, eins, mehr) => `${fmt(n)} ${n === 1 ? eins : mehr}`;

const A = 'art/park/monat/', bild = n => `<img src="${A}${n}.png" alt="">`;
const LETZTER = '2027-02-28', DIREKTOR = 'parkdirektor', ORT = { lat: 50.62, lon: 9.05 }; // Der Park ist erfunden; das Ziel des Flugs auf der Karte ist ein Acker in Hessen, eine Stunde hinter dem Flughafen
const FAMILIE = [['christian', 'Christian'], ['hildegard', 'Hildegard'], ['micha', 'Micha'], ['ramona', 'Ramona'], ['viktor', 'Viktor']];

// ---------- Stand der Welt ----------
// Gewonnen wird „Imaginelane“. Nach der Übernahme tauft Christian ihn um: Die Welt setzt dann den Merker eigentuemer-umbenannt (Pakete einzug und eigentuemer)
const name = getauft => (getauft ? 'Rütherland' : 'Imaginelane');
const parkname = w => name(obj(obj(w).flags)['eigentuemer-umbenannt']);
const welt = api => api?.park?.() ?? null;
export const BAHNEN = ['dive', 'mlc', 'inka', 'familie', 'schweber', 'flug', 'eis', 'turm', 'rafting', 'grotte', 'rundfahrt', 'grabkammern', 'wildwasser', 'nordlicht']; // docs/park/welt.md „Feste Kennungen“: bahnen-<x>
// Was dieser Monat aus den Paketen der Welt liest: [Paket, Kennung]. Fehlt eine, zählt sie als „noch nicht“ (test/park/monat-kennungen.test.mjs)
export const LIEST = { schritt: ['einzug', 'ankunft-schritt'], rundgang: ['einzug', 'einzug-schritt'], fertig: ['einzug', 'einzug-finale-fertig'], betten: ['hotels', 'hotels-naechte'], nachts: ['nacht', 'nacht-nur'], nass: ['bahnen', 'bahnen-viktor-nass'] };
const zufVon = m => (m.tage ? Math.round(m.gaeste ? m.punkte / m.gaeste : 100) : null); // nach Gästen gewichtet; null ohne abgeschlossenen Tag
/** Alles, was der Februar über den Park weiß: { da, name, getauft, tage, gaeste, umsatz, zuf (null ohne abgeschlossenen Tag), … } | null, wenn es keinen Stand gibt.
 *  Die Simulation merkt sich nur die letzten 28 Parktage, in einen Februar passen mehr (wer schläft, überspringt). Darum zählt der Monat selbst mit: sys.summe bis
 *  zum Parktag summe.bis, dazu die Tage danach */
export function stand(w, sys) {
  if (!plain(w)) return null;
  const einmal = obj(w.einmal), flags = obj(w.flags), z = obj(w.zaehler), alben = Object.entries(obj(w.alben)).map(([id, a]) => [id, Object.keys(obj(a)).length]).filter(([, n]) => n);
  const L = obj(obj(obj(obj(obj(w.pakete).sim).stand).m).leitung), heute = obj(L.heute), T = (Array.isArray(L.tage) ? L.tage : []).filter(t => plain(t) && [t.tag, t.gaeste, t.umsatz].every(Number.isFinite)); // js/park/sim/leitung: ein Eintrag je abgeschlossenem Tag, höchstens 28
  const alt = clean(sys).summe, bis = T.length && T.at(-1).tag < alt.bis ? 0 : alt.bis, neu = T.filter(t => t.tag > bis), plus = (k, f) => alt[k] + neu.reduce((a, t) => a + f(t), 0); // kleinere Tagnummern: eine neue Simulation
  const summe = { bis: T.length ? T.at(-1).tag : alt.bis, tage: alt.tage + neu.length, gaeste: plus('gaeste', t => zahl(t.gaeste)), umsatz: plus('umsatz', t => zahl(t.umsatz)), punkte: plus('punkte', t => zahl(t.zufriedenheit, 100) * zahl(t.gaeste)), selbst: plus('selbst', t => zahl(t.selbst)) };
  const b = plain(L.bericht) && T.length ? L.bericht : null, satz = obj(b?.satz), buch = Array.isArray(w.buch) ? w.buch.at(-1)?.text : '';
  const album = id => alben.find(([a]) => a === id)?.[1] || 0;
  return {
    da: einmal['ankunft-da'] != null || plain(w.ort), getauft: !!flags['eigentuemer-umbenannt'], name: parkname(w), schritt: nat(+flags[LIEST.schritt[1]], 99), rundgang: nat(+flags[LIEST.rundgang[1]], 99), fertig: einmal[LIEST.fertig[1]] != null,
    tage: summe.tage, letzter: T.length ? T.at(-1) : null, liste: T, summe, neu: neu.length, gaeste: nat(summe.gaeste), umsatz: nat(summe.umsatz + (heute.fertig === false ? Object.values(obj(heute.u)).reduce((a, v) => a + zahl(v), 0) : 0)),
    zuf: zufVon(summe), gut: T.some(t => zahl(t.zufriedenheit, 100) >= 90 && zahl(t.selbst) >= 5), sim: flags['sim-modus'] === 'simulation', // Modus: js/park/simwelt.js
    selbst: nat(summe.selbst + (heute.fertig === false ? zahl(heute.selbst) : 0)), heute: heute.fertig === false ? nat(heute.gaeste) : 0,
    satz: typeof satz.text === 'string' && typeof satz.name === 'string' ? [satz.name.slice(0, 40), satz.text.slice(0, 200)] : null,
    bahnen: BAHNEN.filter(x => z[`bahnen-${x}`] > 0 || z[`akt:bahnen-${x}-fahrt`] > 0).length, betten: album(LIEST.betten[1]), nachts: album(LIEST.nachts[1]), nass: z[LIEST.nass[1]] > 0,
    alben: alben.length, funde: alben.reduce((a, [, n]) => a + n, 0), zuletzt: typeof buch === 'string' ? buch.slice(0, 160) : '',
  };
}
const lage = api => stand(welt(api), api.peek()?.sys);
// ponytail: Wer in einem einzigen Besuch ohne Netz mehr als 28 Parktage schafft, dem fehlen die ersten davon; dann müsste die Welt selbst jeden Tag melden
function buche(api, s) { if (s.neu) api.state.summe = s.summe; return s.neu; }

// ---------- Etappen: Belohnungen für Fortschritt ----------
// art: Von jeder Reihe steht nur die nächste im Event-Screen. hat/soll: Fortschritt in Klammern. ab: erst ab diesem Tag zu sehen
export const ETAPPEN = [
  { id: 'angekommen', art: 'weg', name: 'Angekommen', ziel: 'Im eigenen Park ankommen', hat: s => +s.da, soll: 1, lohn: { coins: 2 }, text: '2 Super-Münzen' },
  { id: 'getauft', art: 'weg', name: 'Umgetauft', ziel: 'Dem Park einen neuen Namen geben', hat: s => +s.getauft, soll: 1, lohn: { rarity: 'episch', id: 'random' }, text: 'ein Rüther (Episch, Parkdirektor)' },
  { id: 'tage3', art: 'tage', name: 'Drei Parktage', ziel: 'Drei Parktage schaffen, jeder endet um 23 Uhr', hat: s => s.tage, soll: 3, lohn: { coins: 3 }, text: '3 Super-Münzen' },
  { id: 'tage10', art: 'tage', name: 'Zehn Parktage', ziel: 'Zehn Parktage schaffen, jeder endet um 23 Uhr', hat: s => s.tage, soll: 10, lohn: { rarity: 'legendaer', id: 'random' }, text: 'ein Rüther (Legendär, Parkdirektor)' },
  { id: 'bahnen7', art: 'bahnen', name: 'Sieben Fahrgeschäfte', ziel: 'Mit sieben verschiedenen Fahrgeschäften fahren', hat: s => s.bahnen, soll: 7, lohn: { rarity: 'episch', id: 'choice' }, text: 'Rüther nach Wahl (Episch, Parkdirektor)' },
  { id: 'funde60', art: 'funde', name: '60 Entdeckungen', ziel: '60 Entdeckungen in den Alben', hat: s => s.funde, soll: 60, lohn: { coins: 3 }, text: '3 Super-Münzen' },
  { id: 'schluessel', art: 'ende', name: 'Schlüssel behalten', ziel: 'Der alten Direktion die Bilanz zeigen', hat: s => +s.fertig, soll: 1, ab: true, lohn: { rarity: 'legendaer', id: 'choice' }, text: 'Rüther nach Wahl (Legendär, Parkdirektor)' },
];
const FEED = { getauft: 'hat den eigenen Freizeitpark umgetauft. Das Schild war schon bestellt.', schluessel: 'darf den Freizeitpark behalten. Der Schlüssel bleibt am Haken.' };
const gab = (e, wer) => e.text.replace('ein Rüther', FAMILIE.find(([id]) => id === wer)?.[1] ?? 'ein Rüther'); // was die Etappe gebracht hat: mit Namen, wenn gelost wurde
/** Bucht, was erreicht und noch nicht abgeholt ist, jede Etappe genau einmal. → die neuen */
export function belohne(api, s, rng = Math.random) {
  const hat = obj(api.peek()?.sys?.lohn), neu = s ? ETAPPEN.filter(e => !hat[e.id] && e.hat(s) >= e.soll) : [];
  for (const e of neu) {
    let wer = true;
    if (e.lohn.coins) api.coins.add(e.lohn.coins);
    else if (e.lohn.id === 'choice') api.pick(e.lohn.rarity, DIREKTOR, `${s.name}: ${e.name}`);
    else { [wer] = FAMILIE[Math.floor(rng() * FAMILIE.length) % FAMILIE.length]; api.give(wer, e.lohn.rarity, DIREKTOR); }
    api.state.lohn[e.id] = wer;
    api.toast(`${e.name}: ${gab(e, wer)}`, { icon: 'star', kind: 'achievement' });
    if (FEED[e.id]) api.online.feed(FEED[e.id]);
  }
  return neu;
}

// ---------- Anteilsschein aus dem Shop: Jeder abgeschlossene Parktag zahlt je zwanzig Gäste einen Sat ----------
const JE_GAST = 1 / 20, HOECHSTENS = 28; // Tage, so viele hat der Februar: Wer sich durch die Nächte schläft, verdient nicht mehr
export function abrechnen(api, s) {
  if (!s?.tage || !api.peek()?.inv?.anteil) return 0;
  const st = api.state, neu = s.liste.filter(t => t.tag > st.abgerechnet).slice(0, HOECHSTENS - st.bezahlt), n = Math.floor(neu.reduce((a, t) => a + zahl(t.gaeste, 50_000) * JE_GAST, 0));
  if (!neu.length) return 0;
  st.abgerechnet = neu.at(-1).tag; st.bezahlt += neu.length; st.verdient += n; api.sats.add(n);
  api.toast(`Dein Anteil am Drehkreuz: ${fmt(n)} Sats für ${viele(neu.length, 'Parktag', 'Parktage')}.`, { icon: 'bag', kind: 'achievement' });
  return n;
}

// ---------- Spielstand des Monats ----------
// lohn: abgeholte Etappen (true oder der geloste Rüther) · abgerechnet, bezahlt, verdient: Anteilsschein (letzter Parktag, Zahl der Tage, Sats) · summe: alle abgeschlossenen Parktage bis zum Parktag bis (punkte = Zufriedenheit
// mal Gäste), auch für den Jahresrückblick · besuch: Ein Besuch aus dem Februar ist noch nicht abgerechnet
export function clean(raw) {
  const r = obj(raw), b = obj(r.summe), wer = v => (FAMILIE.some(([id]) => id === v) ? v : true);
  return { lohn: Object.fromEntries(ETAPPEN.filter(e => obj(r.lohn)[e.id]).map(e => [e.id, wer(r.lohn[e.id])])), abgerechnet: nat(r.abgerechnet, 1e6), bezahlt: nat(r.bezahlt, HOECHSTENS), verdient: nat(r.verdient, 1e9), summe: Object.fromEntries(['bis', 'tage', 'gaeste', 'umsatz', 'punkte', 'selbst'].map(k => [k, zahl(b[k])])), besuch: r.besuch === true };
}

// ---------- Rangliste der Parks: Jeder leitet seinen eigenen ----------
// Felder im sync jedes Spielers: Umsatz, Zufriedenheit, umgetauft, Modus (als Casual führt sich der Park selbst und liegt bei 92 bis 100, als Simulation ohne Zutun bei 56 bis 82; darum steht der Modus in der Zeile). Der eigene Park kommt frisch aus dem eigenen Stand, die anderen aus der Online-Welt
const meins = s => (s?.umsatz > 0 && s.zuf != null ? { parkumsatz: s.umsatz, parkzuf: s.zuf, ...(s.getauft && { parkname: true }), ...(s.sim && { parksim: true }) } : null);
export function rangliste(api, nach = 'parkumsatz') {
  const ich = meins(lage(api)), P = api.online.players(), alle = P.some(p => p.me) ? P : [{ me: true, nickname: api.nickname(), avatar: 'christian' }, ...P];
  return alle.map(p => ({ me: !!p.me, wer: p.nickname || '?', avatar: p.avatar, ...(p.me ? ich : p.x?.parkumsatz > 0 && p.x.parkzuf != null ? p.x : null) })).filter(p => p.parkumsatz > 0).sort((a, b) => b[nach] - a[nach] || b.parkumsatz - a.parkumsatz);
}
const TAFEL = [['parkumsatz', 'Umsatz'], ['parkzuf', 'Zufriedenheit']];
let tafel = null, nach = 'parkumsatz'; // Element und gewählte Spalte, nur im Speicher
const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }; // Namen anderer Spieler nur als Text
function zeigeTafel(api) {
  if (!tafel) return;
  tafel.textContent = '';
  tafel.append(el('p', 'hint', 'Jeder leitet seinen eigenen Park. Es zählen die Einnahmen im Februar und die Zufriedenheit aus den Tagesberichten.'));
  const wahl = el('div', 'park-wahl');
  for (const [id, text] of TAFEL) { const b = el('button', id === nach ? 'primary' : '', text); b.setAttribute('aria-pressed', String(id === nach)); b.addEventListener('click', () => { api.sfx('click'); nach = id; zeigeTafel(api); }); wahl.append(b); }
  tafel.append(wahl);
  const L = rangliste(api, nach);
  L.forEach((p, i) => {
    const row = el('div', `lb-row${p.me ? ' me' : ''}`), av = el('img', 'av'), meta = el('div', 'lmeta'), wert = el('div', 'lstats');
    av.alt = ''; av.src = `sprites/${/^[a-z]{2,16}$/.test(p.avatar || '') ? p.avatar : 'christian'}.png`;
    meta.append(el('div', 'lname', p.wer), el('div', 'lsub', `${name(p.parkname)}, ${p.parksim ? 'Simulation' : 'Casual'}`));
    wert.append(el('div', 'tr', nach === 'parkzuf' ? `${p.parkzuf} von 100` : euro(p.parkumsatz)), el('div', 'sub', nach === 'parkzuf' ? euro(p.parkumsatz) : `Zufriedenheit ${p.parkzuf}`));
    row.append(el('div', `rank${i < 3 ? ` medal px-circle m${i + 1}` : ''}`, String(i + 1)), av, meta, wert); tafel.append(row);
  });
  if (!L.some(p => p.me)) tafel.append(el('p', 'hint', 'Dein Park steht noch nicht drin. Nach dem ersten Tagesbericht kommt er dazu. Den gibt es um 23 Uhr Parkzeit.'));
  else if (L.length < 2) tafel.append(el('p', 'hint', 'Noch hat kein anderer Park gemeldet. Christian führt. Er lässt das Schild schon drucken.'));
}

// ---------- Kopf des Event-Screens: Wo steht der Park gerade? ----------
const offen = (e, z) => !e.ab || !!z.tag?.uebergabe;
const ziel = (e, s) => `${e.ziel}${e.soll > 1 ? ` (${Math.min(s ? e.hat(s) : 0, e.soll)} von ${e.soll})` : ''}`;
function weiter(z, s, reihe) {
  if (!s?.da) return 'Hinfliegen. Drüben liegt das Gewinnlos.';
  const ende = z.tag?.uebergabe && !s.fertig; // Die Übergabe geht in der Welt vor, sobald die Ankunft vorbei ist (Paket einzug, finale.js)
  if (s.schritt) return `Hinfliegen und die Ankunft zu Ende bringen. Ihr seid bei Schritt ${s.schritt}.${ende ? ' Danach wartet am Stahltor schon die alte Direktion, nur heute.' : ''}`;
  if (ende) return 'Heute steht die alte Direktion am Stahltor und will die Bilanz hören.';
  if (s.rundgang) return 'Hinfliegen. Der erste Rundgang ist noch nicht zu Ende.';
  return reihe.length ? `${ziel(reihe[0], s)}.` : 'Nichts mehr. Hinfliegen und zusehen, wie andere arbeiten.';
}
export function kopf(z, w, sys, inv = {}) {
  const s = stand(w, sys), y = clean(sys), frei = ETAPPEN.filter(e => !y.lohn[e.id] && offen(e, z)), reihe = frei.filter((e, i) => frei.findIndex(x => x.art === e.art) === i), hat = ETAPPEN.filter(e => y.lohn[e.id]), t = s?.letzter;
  return {
    face: 'christian', title: parkname(w),
    text: s?.da ? 'Der Park gehört euch, den ganzen Februar. Er läuft weiter, auch wenn keiner von euch hinsieht.' : 'Hauptgewinn: ein Freizeitpark. Ein ganzer. Er gehört den Rüthers, den ganzen Februar.',
    zeilen: [
      ['Als Nächstes', weiter(z, s, reihe)],
      t && ['Tagesbericht', `${fmt(zahl(t.gaeste))} Gäste, ${euro(zahl(t.umsatz))}, Zufriedenheit ${Math.round(zahl(t.zufriedenheit, 100))} von 100`],
      s?.satz && [s.satz[0], `„${s.satz[1]}“`],
      s?.tage > 1 && ['Im Februar', `${fmt(s.gaeste)} Gäste, ${euro(s.umsatz)} in ${s.tage} Parktagen`],
      s?.bahnen > 0 && ['Mitgefahren', `${s.bahnen} von ${BAHNEN.length} Fahrgeschäften`],
      s?.funde > 0 && ['Gesammelt', `${viele(s.funde, 'Entdeckung', 'Entdeckungen')} in ${viele(s.alben, 'Album', 'Alben')}`],
      s?.da && s.zuletzt && ['Parkbuch', s.zuletzt],
      inv?.anteil > 0 && ['Anteilsschein', y.verdient ? `${fmt(y.verdient)} Sats aus ${viele(y.bezahlt, 'Parktag', 'Parktagen')}` : 'Zahlt nach dem nächsten Tagesbericht.'],
    ].filter(Boolean),
    lohn: [...reihe.map(e => ({ text: `${ziel(e, s)}: ${e.text}` })), ...hat.map(e => ({ got: true, text: `Abgeholt: ${e.name}, ${gab(e, y.lohn[e.id])}` }))],
  };
}

// ---------- Kartendeko: fest im Gelände verankert ----------
const DY = 0.0012, DX = 0.0018;
const hash = (a, b, k) => { let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(k, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const DEKO = [[0.1, 'wegweiser', 44], [0.19, 'drehkreuz', 38], [0.28, 'ballon', 38]];
export function deko(z, pos) {
  if (!Number.isFinite(pos?.lat) || !Number.isFinite(pos?.lon)) return [];
  const out = [], cy = Math.round(pos.lat / DY), cx = Math.round(pos.lon / DX);
  for (let a = cy - 2; a <= cy + 2; a++) for (let b = cx - 2; b <= cx + 2; b++) {
    const h = hash(a, b, 7), D = DEKO.find(([ab]) => h < ab);
    if (D) out.push({ id: `m02-park-${D[1]}-${a}-${b}`, lat: (a + (hash(a, b, 8) - 0.5) * 0.6) * DY, lon: (b + (hash(a, b, 9) - 0.5) * 0.6) * DX, html: bild(`deko-${D[1]}`), size: D[2], tap: true });
  }
  return out;
}
const km = p => Math.hypot((p.lat - ORT.lat) * 111.2, (p.lon - ORT.lon) * 111.2 * Math.cos(ORT.lat * Math.PI / 180));
const BALLON = ['Der Ballon hat sich am Kesselplatz losgerissen. Er wollte auch mal raus.', 'Ein Ballon aus eurem Park. Er ist ohne Tageskarte gegangen.', 'Daran hängt ein Zettel: „Wer mich findet, darf mich behalten. Christian.“'];
function getippt(d, api) {
  const s = stand(welt(api)), nr = +api.now(), was = /^m02-park-([a-z]+)-/.exec(d.id)?.[1];
  if (was === 'wegweiser') return api.toast(`Zum Freizeitpark: ${fmt(km(d))} km. Zu Fuß ${viele(Math.max(1, Math.round(km(d) / 4.5)), 'Stunde', 'Stunden')}. Die Haunebu braucht eine Minute.`, { icon: 'map' });
  if (was === 'ballon') return api.toast(BALLON[Math.floor(nr / 1000) % BALLON.length], { icon: 'star' });
  if (was !== 'drehkreuz') return;
  if (api.einmalAmTag('eintritt')) { api.sats.add(100); api.save(); return api.toast('Klick. Hier kommt sonst keiner durch, also zählt es doppelt: 100 Sats Eintritt.', { icon: 'coin', kind: 'sats' }); }
  api.toast(s?.heute ? `Klick. Du bist Nummer ${fmt(s.heute + 1)} heute. Die anderen stehen im Park.` : 'Klick. Für heute ist der Eintritt kassiert.', { icon: 'lock' });
}

// ---------- Erfolge: nur vom 1. bis 28.2. zu sehen (to), der letzte erst an seinem Tag ----------
const im = f => (save, c) => { const s = stand(save?.park, c?.sys); return !!s && !!f(s, save); };
const ERFOLGE = [
  { id: 'm02-park-hauptgewinn', name: 'Hauptgewinn', desc: 'Komm im eigenen Freizeitpark an.', icon: 'haunebu', when: im(s => s.da) },
  { id: 'm02-park-getauft', name: 'Neues Schild', desc: 'Gib dem Park einen neuen Namen.', icon: 'star', when: im(s => s.getauft) },
  { id: 'm02-park-feierabend', name: 'Licht aus, Tor zu', desc: 'Führ einen ganzen Parktag, bis um 23 Uhr der Tagesbericht kommt.', icon: 'quest', when: im(s => s.tage >= 1) },
  { id: 'm02-park-chefsache', name: 'Chefsache', desc: 'Triff 25 Entscheidungen im Park selbst.', icon: 'gear', when: im(s => s.selbst >= 25) },
  { id: 'm02-park-millionen', name: 'Zehn Millionen', desc: 'Nimm im Februar zehn Millionen Euro ein.', icon: 'coin', when: im(s => s.umsatz >= 1e7) },
  { id: 'm02-park-zufrieden', name: 'Neunzig von hundert', desc: 'Schaff an einem Parktag Zufriedenheit 90 und triff dabei fünf Entscheidungen selbst.', icon: 'trophy', when: im(s => s.gut) },
  { id: 'm02-park-bahnen', name: 'Alles gefahren', desc: 'Fahr mit allen vierzehn Fahrgeschäften.', icon: 'lightning', when: im(s => s.bahnen >= BAHNEN.length) },
  { id: 'm02-park-viktor', name: 'Viktor wurde nass', desc: 'Setz Viktor in eine Wasserbahn. Freiwillig geht er nicht.', icon: 'profile', when: im(s => s.nass) },
  { id: 'm02-park-betten', name: 'Woanders geschlafen', desc: 'Schlaf in drei versteckten Unterkünften.', icon: 'bag', when: im(s => s.betten >= 3) },
  { id: 'm02-park-nachts', name: 'Nur nachts', desc: 'Finde zwölf Dinge, die es nur nach Parkschluss gibt.', icon: 'map', when: im(s => s.nachts >= 12) },
  { id: 'm02-park-aufsichtsrat', name: 'Aufsichtsrat', desc: 'Fang alle fünf Rüthers als Parkdirektor.', icon: 'star', when: save => new Set((Array.isArray(save?.box) ? save.box : []).filter(i => i?.skin === DIREKTOR).map(i => i.id)).size >= 5 },
  { id: 'm02-park-schluessel', name: 'Der Schlüssel bleibt hier', desc: 'Zeig der alten Direktion die Bilanz des Monats.', icon: 'trophy', from: LETZTER, when: im(s => s.fertig) },
].map(e => ({ ...e, to: LETZTER }));

// Tage, Etappen und Anteilsschein buchen. ende: Der Besuch ist vorbei; dann zählen auch die Erfolge, und zwar nach Mitternacht noch, wenn er im Februar begann: Verdient ist verdient
function rechne(api, ende) {
  const s = lage(api), neu = s ? buche(api, s) + belohne(api, s).length + abrechnen(api, s) : 0;
  if (ende) { api.erfolge(); api.state.besuch = false; }
  return neu;
}

export default {
  name: api => parkname(welt(api)), // Titel des Event-Screens (js/jahr/kern.js installMonth)
  teile: {}, tage: { uebergabe: LETZTER },
  // Die Charter-Haunebu landet in der Welt statt auf der Karte (welt: 'park' wählt die Füllung, js/app.js weltArtVon)
  charter: (z, api) => [{ id: 'm02-imaginelane', name: parkname(welt(api)), ...ORT, welt: 'park', text: 'Direktflug in den eigenen Freizeitpark. Gratis, sooft ihr wollt. Zurück kommt ihr über „Mehr“ und „Abreisen“.' }],
  kopf: (z, api) => { const p = api.peek(); return kopf(z, welt(api), p?.sys, p?.inv); },
  banner: (z, api) => {
    const s = stand(welt(api)), t = s?.letzter;
    return { title: parkname(welt(api)), face: 'christian', line: !s?.da ? 'Die Charter-Haunebu fliegt in den eigenen Freizeitpark.' : z.tag?.uebergabe && !s.fertig ? 'Der 28. Februar. Die alte Direktion will die Bilanz hören.'
      : t ? `Zuletzt ${fmt(zahl(t.gaeste))} Gäste, Zufriedenheit ${Math.round(zahl(t.zufriedenheit, 100))}.` : 'Der Park läuft. Christian zählt die Drehkreuze.' };
  },

  // ---------- Parkdirektor: Mütze, Amtskette und Generalschlüssel über dem echten Gesicht (css/park/monat.css) ----------
  skins: [{ id: DIREKTOR, name: 'Park\u00ADdirektor', share: 0.25 }], // weiches Trennzeichen: Die Spalte im Rütherdex ist schmal

  // ---------- Deko ----------
  stops: () => ({ name: 'Popcornwagen', icon: `${A}icon-popcorn.png`, cooling: 'Der Popcornwagen poppt noch.', say: ['Süß oder salzig? Christian nimmt beides. In eine Tüte.', 'Außenstelle des Parks. Mehr ist im Februar nicht drin.', 'Hildegard hat die Tüte zugefaltet. Für später.', 'Der Wagen dampft. Es ist Februar, da dampft alles.', 'Eine Portion Freizeitpark, ohne Schlange.'] }),
  deco: deko,
  onDeco: getippt,
  news: (z, api) => {
    const s = stand(welt(api)), t = s?.letzter;
    return [...(t ? [`${s.name}: ${fmt(zahl(t.gaeste))} Gäste am letzten Parktag, Umsatz ${euro(zahl(t.umsatz))}.`] : []), ...(z.tag?.uebergabe ? ['Eilmeldung: Die alte Direktion ist zurück aus dem Urlaub.'] : []),
      'Familie gewinnt Freizeitpark. Der zweite Preis war ein Schlüsselanhänger.', 'Freizeitparks im Februar: Kein Mensch fährt hin. Doch.', 'Christian erhöht den Eintritt um 70 Prozent. Hildegard nimmt ihn wieder zurück.', 'Moshe verkauft Plätze in der Schlange. Vorn kostet extra.', 'Popcorn schließt fest. Zuckerwatte klebt am Vortag.'];
  },
  shop: (z, api) => {
    const p = api?.peek?.(), y = clean(p?.sys);
    return [{ id: 'm02-park-anteil', name: 'Anteilsschein am Drehkreuz', src: `${A}icon-anteil.png`, cost: 4999, desc: 'Moshe verkauft dir einen Anteil an deinem eigenen Freizeitpark. Nach jedem Tagesbericht gibt es für je zwanzig Gäste einen Sat.',
      ...(p?.inv?.anteil ? { off: 'Gehört dir', note: y.verdient ? `Bisher ${fmt(y.verdient)} Sats aus ${viele(y.bezahlt, 'Parktag', 'Parktagen')}.` : 'Zahlt nach dem nächsten Tagesbericht.' } : {}),
      buy(a) { a.state.abgerechnet = stand(welt(a))?.letzter?.tag || 0; a.inv.add('anteil'); return { ok: true, text: 'Unterschrieben. Ab dem nächsten Tagesbericht zahlt das Drehkreuz an dich. Moshe sagt, die Großen machen das auch so.' }; } }];
  },
  mix: () => ({
    christian: { appear: ['Ich leite jetzt einen Freizeitpark. Im Februar. Alles nach Plan.', 'Eintritt rein, Popcorn raus. Das ist das ganze Geschäftsmodell.'], fight: ['Ich hab den Generalschlüssel. Für alles. Auch für dich.'], caught: ['Gut. Aber die Mütze bleibt auf.'] },
    hildegard: { appear: ['Neun Euro für eine Wurst. Ich hab Stullen dabei.'], fight: ['Hinten anstellen, junger Mann.'], caught: ['Dann fahr ich eben mit. Aber vorwärts.'] },
    micha: { appear: ['Unter dem Park stehen mehr Server als oben Karussells. Endlich Urlaub.'], fight: ['Die Achterbahn läuft auf einem uralten Rechner. Ich hab nichts gesagt.'] },
    viktor: { appear: ['Wildwasserbahn. Allein das Wort.'], fight: ['Ich steh auf der Gästeliste. Mit Bleistift.'] },
    ramona: { appear: ['Am Ausgang ist ein Laden. An jedem Ausgang.'], fight: ['Die Mütze gab es nur im Dreierpack.'] },
  }),
  board: () => [row => (row.x?.parkumsatz > 0 && row.x.parkzuf != null ? `${name(row.x.parkname)}: ${euro(row.x.parkumsatz)}, Zufriedenheit ${row.x.parkzuf}` : '')],

  // ---------- Erfolge und Jahresrückblick ----------
  achievements: ERFOLGE,
  wrapped: c => { const b = clean(c.sys).summe; return b.umsatz ? [{ id: 'm02-park-bilanz', label: 'Umsatz im eigenen Freizeitpark', value: nat(b.umsatz), unit: 'Euro', note: `${fmt(b.gaeste)} Gäste, Zufriedenheit ${zufVon(b)} von 100. Im Februar.`, face: 'christian' }] : []; },

  // ---------- Fortschritt: Etappen, Anteilsschein, Rangliste ----------
  system: {
    clean,
    tick(api) { // Ohne neuen Tagesbericht und ohne neue Etappe fasst er den Spielstand nicht an. Nach dem 28.2. nur noch, wenn die App in der Welt geschlossen wurde, statt abzureisen
      const { aktiv } = api.z; if (!aktiv && !api.peek()?.sys?.besuch) return;
      if (rechne(api, !aktiv) || !aktiv) api.save();
    },
    // Beim Verlassen gleich, damit der Event-Screen es schon zeigt. Nur der Park: Das Ereignis kommt auch von Ibiza
    on: { welt(e, api) { if (e.welt !== 'park') return; if (e.rein) { if (api.z.aktiv) api.state.besuch = true; } else if (api.z.aktiv || api.peek()?.sys?.besuch) rechne(api, true); } },
    sync(api) { if (!api.z.aktiv) return null; const s = lage(api); if (s) buche(api, s); return meins(s); }, // läuft auch mitten im Besuch
    sections: api => { const L = rangliste(api), i = L.findIndex(p => p.me); return [{ id: 'rangliste', title: 'Rangliste der Parks', face: 'christian', go: 'Ansehen', text: i < 0 ? 'Jeder leitet seinen eigenen Park. Wer vorn liegt, steht hier.' : `Platz ${i + 1} von ${L.length}: ${euro(L[i].parkumsatz)}, Zufriedenheit ${L[i].parkzuf}.` }]; },
    onSection(id, api) { if (id === 'rangliste') api.open(); },
    screen: { title: 'Rangliste der Parks', mount(wo) { tafel = wo; }, show: zeigeTafel },
  },
  online: { sync: { parkumsatz: v => (Number.isInteger(v) && v > 0 && v <= 1e9 ? v : null), parkzuf: v => (Number.isInteger(v) && v >= 0 && v <= 100 ? v : null), parkname: v => (v === true ? true : null), parksim: v => (v === true ? true : null) } },
};
