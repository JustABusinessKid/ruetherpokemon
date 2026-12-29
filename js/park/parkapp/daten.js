// Park-Welt, Paket „parkapp“: Tabellen der App (Bahnen, Lokale, Welten) und ihr Stand (save.park.pakete.parkapp). Zahlen kommen aus dem Rechenkern:
// Wartezeit, Durchsatz, Zeitfenster aus „gaeste“, Preise und Kontingente aus „leitung“, Speisen aus „betrieb“. Fehlt der Kern, läuft die App mit Vorgaben weiter.
import { hhmm, satsJeEuro, REG } from '../../ibiza/kern.js';
import { park, schlange, offen, dichte } from '../simwelt.js';
import { AUFTRAG } from '../sim/gaeste/kern.js';
import { BETRIEBE, ARTIKEL } from '../sim/betrieb/stationen.js';

export const VORLAUF = AUFTRAG.vorlauf, FENSTER = AUFTRAG.fenster; // Nachricht 10 Minuten vorher, höchstens 15 Minuten echtes Anstehen
export const PREISNIVEAU = 0.025; // Euro stehen auf der Rechnung, bezahlt wird in Sats auf dem Preisniveau des Spiels
export const WELTEN = { maschinen: ['Maschinen', '#C4622D'], hafen: ['Hafen', '#2B6FD1'], dschungel: ['Dschungel', '#2F8F4E'], polar: ['Polar', '#3FA7C4'], eingang: ['Eingang', '#9A6A00'], betrieb: ['Betriebshof', '#5A5A62'], gaenge: ['Unter dem Park', '#5A3A1E'] };
export const parkname = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const jetzt = k => Math.floor(k.l.min);
export const uhr = m => hhmm(m);
export const sim = (k, modul) => park(k)?.lies(modul) ?? null;
export const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export const satsVon = (k, euro) => Math.round(euro * satsJeEuro(k) * PREISNIVEAU);
export const euro = n => `${(+n).toLocaleString('de-DE', { minimumFractionDigits: n % 1 ? 2 : 0 })} €`;

// ---------- Bahnen ----------
// id wie in „bahnen-<id>“; haus = Gebäude der Außenkarte (Infokarte), einlass = wo der App-Einlass steht, kam = Onride-Kameras (Auftrag: 2 Punkte je großer Achterbahn), nass = Wasser
const B = (id, name, welt, haus, einlass, kam = 0, x = {}) => ({ id, name, welt, haus, einlass, kam, ...x });
export const BAHNEN = [
  B('dive', 'Der Sturz der Maschine', 'maschinen', ['giesshalle', 'warte-dive'], 'park-giesshalle.premium', 2, { text: 'Hoch durchs Dach, drei Sekunden Stille, dann senkrecht in den Schacht.' }),
  B('mlc', 'Volldampf', 'maschinen', ['turbinenhalle', 'warte-mlc'], 'park-turbinenhalle.zugang', 2, { text: 'Abschuss im Dunkeln, zwischen laufenden Turbinen.' }),
  B('turm', 'Leuchtturm der Winde', 'hafen', ['leuchtturm'], 'park-leuchtturm.wartebereich', 0, { text: 'Die Gondel dreht sich den Turm hinauf. Oben sieht man alle vier Welten.' }),
  B('rafting', 'Sturmbucht', 'hafen', ['rafting-station', 'sturmbucht'], 'park-rafting-station.wartebereich', 0, { nass: true, text: 'Rundboot, Wellen, enge Gassen. Trocken bleibt nur, wer zusieht.' }),
  B('grotte', 'Die Schmugglergrotte', 'hafen', ['schmugglergrotte'], 'park-schmugglergrotte.wartebereich', 1, { text: 'Mit dem Boot durch sieben Szenen, in denen niemand etwas verzollt.' }),
  B('rundfahrt', 'Hafenrundfahrt', 'hafen', ['kontorhaus', 'hafenrundfahrt'], 'park-kontorhaus.wartebereich', 0, { text: 'Langsam durch die Kanäle, so nah an den Häusern, dass man die Tapeten sieht.' }),
  B('inka', 'Die Rache der Inka', 'dschungel', ['inka-station'], 'park-inka-station.eingang', 2, { text: 'Die Beine hängen frei, der Tempel kommt sehr nah.' }),
  B('familie', 'Familienachterbahn', 'dschungel', ['familien-station'], 'park-familien-station.wartebereich', 2, { text: 'Für alle ab 110 Zentimetern. Hildegard nennt sie „die vernünftige“.' }),
  B('schweber', 'Der Dschungel-Schweber', 'dschungel', ['schweber-station'], 'park-schweber-station.wartebereich', 0, { text: 'Gondeln über den Kronen, einmal um die Pyramide.' }),
  B('grabkammern', 'Pyramide: Grabkammern', 'dschungel', ['pyramide'], 'park-pyramide.grabkammern', 0, { text: 'Fackeln, eine Waage und ein Wächter, der schlecht geschlafen hat.' }),
  B('wildwasser', 'Pyramide: Wildwasserbahn', 'dschungel', ['pyramide'], 'park-pyramide.grabkanal-gang', 1, { nass: true, text: 'Mit dem Bootslift durch die Pyramide, dann außen hinunter.' }),
  B('flug', 'Flug über die Arktis', 'polar', ['polarhalle'], 'park-polarhalle.flug-warte', 2, { text: 'Liegend über Packeis, Eisbären und Nordlicht.' }),
  B('eis', 'Durch das Eis', 'polar', ['polarhalle'], 'park-polarhalle.eis-warte', 2, { text: 'Die Bahn, bei der man die Mütze selbst festhält.' }),
  B('nordlicht', 'Die Legende des Nordlichts', 'polar', ['polarhalle'], 'park-polarhalle.legende-warte', 0, { text: 'Eine Großmutter erzählt, ein Fuchs schlägt Funken.' }),
];
export const bahn = id => BAHNEN.find(b => b.id === id);
const fahrt = (k, b) => Object.values(sim(k, 'bahnen')?.fahrgeschaefte ?? {}).find(f => f.name === b.name) ?? null, gast = (k, b) => sim(k, 'gaeste')?.orte.find(o => o.name === b.name) ?? null;
/** Öffnungszeit des Parks heute: [von, bis] */
export const parkzeiten = k => { const o = sim(k, 'leitung')?.oeffnung; return o ? [o.von, o.bis] : [AUFTRAG.auf, AUFTRAG.zu]; };
/** Was die App über eine Bahn weiß: { offen, grund, min (Wartezeit, null ohne Zahl), app (Gäste mit Zeitfenster), groesse, rein (Minuten bis zum ersten freien Zeitfenster) } */
export function bahnLage(k, b) {
  const [auf, zu] = parkzeiten(k), m = jetzt(k), stopp = k.l.ereignisse.some(e => e.endsWith(`stopp-${b.id}`)), o = stopp ? { offen: false, grund: 'Hier steht gerade alles. Die Technik ist da.' } : offen(k, `bahnen-${b.id}`) ?? (m >= auf && m < zu ? { offen: true, grund: '' } : { offen: false, grund: `Geöffnet von ${uhr(auf)} bis ${uhr(zu)} Uhr.` });
  const q = schlange(k, `bahnen-${b.id}`), F = fahrt(k, b);
  return { offen: o.offen, grund: o.grund, min: o.offen ? q?.minuten ?? null : null, app: q?.app ?? 0, groesse: F && F.groesse !== 'keine' ? F.groesse : '', rein: Math.max(0, Math.min(240, gast(k, b)?.fensterIn ?? 20)) };
}

// ---------- Lokale ----------
// id = Betrieb im Rechenkern; ort = wo es liegt, holt = wo die Abholung steht (eigene Abholfenster, Detailbuch D), steht = an welcher Stelle dort (in der Polarwelt liegt das Fenster hinter der Küche, da kommt kein Gast hin), tisch = hier wird reserviert
const L = (id, ort, holt, x = {}) => ({ id, ort, holt, ...x });
export const LOKALE = [
  L('schornstein', 'park-schornstein-lounge', 'park-schornstein-lounge.theke'), L('kesselhaus', 'park-kesselhaus', 'park-kesselhaus.theke'), L('dampfkessel', 'park-dampfkessel', 'park-dampfkessel.gastraum'),
  L('hafenkneipe', 'park-hafenkneipe', 'park-hafenkneipe.abholfenster'), L('markthalle', 'park-markthalle', 'park-markthalle.abholung'), L('eiskiosk', 'park-eiskiosk', 'park-eiskiosk.abholfenster'),
  L('kajuete', 'park-kapitaenskajuete', 'park-kapitaenskajuete.abholfenster', { tisch: 'park-kapitaenskajuete', plaetze: 'tisch' }),
  L('expeditionscafe', 'park-expeditionscafe', 'park-expeditionscafe.theke'), L('dschungelcamp', 'park-dschungelcamp', 'park-dschungelcamp.buffet'), L('tempelbar', 'park-pyramide-ug', 'park-pyramide-ug.abholung'),
  L('tempelsaal', 'park-pyramide.tempelsaal', 'park-pyramide.abholung', { tisch: 'park-pyramide.tempelsaal', plaetze: 'tisch', schick: true }),
  L('polarimbiss', 'park-polarimbiss', 'park-polarimbiss.gastraum', { steht: 'kasse' }), L('arktiscafe', 'park-arktisches-cafe', 'park-arktisches-cafe.theke', { steht: 'kasse' }), L('eisbar', 'park-polarhalle.eisbar', 'park-polarhalle.eisbar'),
  L('forschungsstation', 'park-forschungsstation', 'park-forschungsstation.ausgabe', { steht: 'kasse', tisch: 'park-forschungsstation', plaetze: 'tisch' }),
].map(l => { const b = BETRIEBE.find(q => q.id === l.id); return { ...l, name: b.name, welt: b.welt, text: b.text, zeiten: b.zeiten, edel: b.edel }; });
export const lokal = id => LOKALE.find(l => l.id === id);
export const haeuser = l => l.ort.split('.')[0].replace(/^park-/, '').replace(/-(ug|og\d)$/, '');

// Speisekarte: Name und Preis aus dem Rechenkern, dazu Allergene, vegetarisch und was es im Bauch macht. Ein vegetarisches Gericht steht in jedem Lokal (Detailbuch D)
const S = (drin, text, veg = false, w = null) => ({ drin: drin ? drin.split(' ') : [], text, veg, w });
const ESSEN = {
  'kesselhaus:burger': S('Gluten Milch Ei Senf', 'Aus dem Kessel. Der Käse hat noch gelebt, als er drauflag.'), 'kesselhaus:pulled-pork': S('Gluten Senf Sellerie', 'Zwölf Stunden gezogen. Hildegard fragt, von wem.'),
  'kesselhaus:steakburger': S('Gluten Milch', 'Für Leute, denen ein Burger zu klein vorkommt.'), 'kesselhaus:gefuellte-backkartoffeln': S('Milch', 'Drei Stück, Quark, Schnittlauch.', true),
  'dampfkessel:premium-sandwiches-mit-iberico': S('Gluten Milch', 'Schinken mit Stammbaum.'), 'dampfkessel:steak': S('Gluten Senf', 'Dünn geschnitten, dick belegt.'), 'dampfkessel:haehnchen': S('Gluten Ei', 'Mit Zitrone und Ruß. Der Ruß ist Pfeffer.'),
  'dampfkessel:ei': S('Gluten Ei Milch', 'Rührei auf Röstbrot.', true), 'dampfkessel:fisch': S('Gluten Fisch', 'Mitten im Stahlwerk. Mutig.'), 'dampfkessel:einfache-sorten': S('Gluten Milch', 'Käse. Einfach Käse.', true),
  'schornstein:fruehstueck': S('Gluten Milch Ei', 'Bis elf. Danach schaut die Bedienung streng.', true), 'schornstein:kaffee': S('Milch', 'So schwarz wie der Schornstein.', true, { satt: 3, laune: 5 }), 'schornstein:kuchen': S('Gluten Milch Ei Nüsse', 'Streusel in Kohlengröße.', true), 'schornstein:waffeln': S('Gluten Milch Ei', 'Mit Zahnradmuster.', true),
  'hafenkneipe:seemannskost': S('Fisch Ei Senf', 'Labskaus. Sieht aus wie Sturm, schmeckt nach zu Hause.'), 'hafenkneipe:fisch': S('Fisch Gluten', 'Heute Morgen noch schlecht gelaunt.'), 'hafenkneipe:bier-vom-fass': S('Gluten', 'Vom Fass, mit Haltung gezapft.', true, { pegel: 14, laune: 5 }),
  'markthalle:maritimes-street-food-an-kleinen-staenden': S('Fisch Krebstiere Gluten', 'Eine Tüte quer durch die Stände.'), 'eiskiosk:getraenke': S('', 'Im Kanalwasser gekühlt, die Flasche ist dicht.', true, { satt: 2, laune: 4 }), 'eiskiosk:eis': S('Milch', 'Im Februar. Aus Prinzip.', true, { satt: 6, laune: 7 }),
  'kajuete:hummer': S('Krebstiere Milch', 'Mit Werkzeug.'), 'kajuete:garnelen': S('Krebstiere', 'In Knoblauch, der es ernst meint.'), 'kajuete:austern': S('Weichtiere', 'Sechs Stück. Man kaut nicht, man nickt.'), 'kajuete:frischer-fisch': S('Fisch Milch', 'Der Kellner nennt ihn beim Vornamen.'),
  'tempelsaal:menue-mit-hummus-und-dukkah': S('Sesam Nüsse Gluten', 'Vier Gänge, kein Tier.', true), 'tempelsaal:lamm-mit-berbere': S('Senf', 'Scharf genug für eine Mumie.'), 'tempelsaal:tajine': S('Nüsse Sellerie', 'Der Deckel wird am Tisch gelüftet. Applaus ist erlaubt.'),
  'tempelsaal:sauerbraten-nordafrikanisch': S('Sellerie Senf', 'Das Rheinland war kurz in Kairo.'), 'tempelsaal:suesswasserfisch': S('Fisch', 'Vom Nil, sagt die Karte. Vom Händler, sagt die Küche.'), 'tempelsaal:datteln-und-feigen': S('Nüsse', 'Zum Schluss. Oder als Ausrede.', true),
  'dschungelcamp:buffet': S('Gluten Soja Nüsse', 'Ein Teller, aber er darf hoch sein.'), 'dschungelcamp:spiesse': S('Soja', 'Vom Grill. Es sind wirklich Spieße.'), 'dschungelcamp:currys': S('Senf Nüsse', 'Mit Gemüse und Kokosmilch.', true), 'dschungelcamp:ganze-fruechte': S('', 'Ananas mit Schale. Ein Messer liegt bei.', true),
  'tempelbar:exotische-cocktails': S('', 'Im Kerzenlicht sieht jeder Drink alt aus.', true, { pegel: 18, laune: 6 }), 'expeditionscafe:fruehstueck': S('Gluten Milch Ei', 'Für Leute, die heute noch etwas entdecken.', true), 'expeditionscafe:snacks': S('Gluten Nüsse', 'Riegel, Nüsse, Mut.', true),
  'forschungsstation:lachs': S('Fisch', 'Auf Zeder geräuchert.'), 'forschungsstation:rentier': S('Milch', 'Es hieß nicht so, wie du jetzt denkst.'), 'forschungsstation:elch': S('Milch', 'Der Teller ist breiter als sonst.'), 'forschungsstation:kabeljau': S('Fisch Milch', 'Weiß auf weiß, Winterteller.'),
  'forschungsstation:bison': S('', 'Moshe sagt, er kennt den Züchter.'), 'forschungsstation:wurzelgemuese': S('Sellerie', 'Aus der Erde unter dem Schnee.', true), 'forschungsstation:ahornglasur': S('', 'Süß, klebt, macht glücklich.', true), 'forschungsstation:poutine': S('Milch Gluten', 'Pommes, Käse, Soße. Kanada, sagt die Karte.', true),
  'eisbar:arktische-cocktails-in-eisglaesern': S('', 'Das Glas schmilzt schneller, als man trinkt.', true, { pegel: 18, laune: 6 }), 'polarimbiss:suppen': S('Sellerie', 'Heiß. Mehr will man hier nicht.', true), 'polarimbiss:eintoepfe': S('Sellerie Senf', 'Der Löffel steht.'), 'polarimbiss:tagesgerichte': S('Gluten Milch', 'Was es ist, sagt der Deckel.'),
  'polarimbiss:heisse-schokolade': S('Milch', 'Mit Haube.', true, { satt: 8, laune: 8 }), 'arktiscafe:fruehstueck': S('Gluten Milch Ei', 'Unter dem Polarlicht, das nie ausgeht.', true), 'arktiscafe:gebaeck': S('Gluten Milch Ei', 'Zimt gegen die Kälte.', true),
};
const VEG = { hafenkneipe: ['Labskaus ohne Schiff', 'Rote Bete, Kartoffel, Ei. Der Wirt war dagegen.', 'Ei Senf'], kajuete: ['Algenrisotto', 'Schmeckt nach Meer, hat nie eins gesehen.', 'Milch Sellerie'], markthalle: ['Backfisch ohne Fisch', 'Sellerie im Bierteig. Der Stand hat eine eigene Schlange.', 'Gluten Sellerie'] };
const gross = t => t[0].toUpperCase() + t.slice(1), bauch = a => (a.preis > 20 ? { satt: 45, laune: 9 } : a.preis >= 10 ? { satt: 35, laune: 5 } : { satt: 12, laune: 5 });
export const KARTE = Object.fromEntries(LOKALE.map(l => { // je Lokal: [{ id, name, euro, text, veg, drin, wirkung, ware }]
  const A = ARTIKEL.filter(a => a.betrieb === l.id).map(a => { const e = ESSEN[a.id] || S('', ''); return { id: a.id.split(':')[1], ware: a.name, name: gross(a.name), euro: a.preis, text: e.text, veg: e.veg, drin: e.drin, wirkung: e.w || bauch(a) }; }), v = VEG[l.id];
  if (v) A.push({ id: 'vegetarisch', name: v[0], euro: Math.max(...A.map(a => a.euro)), text: v[1], veg: true, drin: v[2].split(' '), wirkung: bauch({ preis: Math.max(...A.map(a => a.euro)) }) });
  return [l.id, A];
}));
// Steht im Lokal schon eine Karte der Küche (irgendeines Pakets, Preise in Euro), gilt die: In der App steht, was am Tresen steht
const tresen = l => [...REG.karten.values()].find(K => (K.ort === l.ort || K.ort?.startsWith(`${l.ort}.`)) && K.paket !== 'parkapp' && K.posten.filter(p => p.euro != null).length > 1);
export function speisen(k, l) {
  const T = tresen(l), leer = sim(k, 'betrieb')?.betriebe?.[l.id]?.ausverkauft ?? [];
  const L = T ? T.posten.filter(p => p.euro != null && !p.versteckt).map(p => ({ id: p.id, name: p.name, euro: p.euro, text: typeof p.text === 'string' ? p.text : '', veg: !!p.veg, drin: Array.isArray(p.drin) ? p.drin : [], wirkung: p.wirkung, ware: p.name })) : KARTE[l.id];
  return L.map(p => ({ ...p, aus: leer.includes(p.ware) }));
}
/** Offen, Öffnungszeiten, freie Plätze eines Lokals */
export function lokalLage(k, l) {
  const Z = sim(k, 'betrieb')?.betriebe?.[l.id]?.zeiten?.map(z => z.split(' bis ').map(t => +t.slice(0, 2) * 60 + +t.slice(3))) ?? l.zeiten, m = jetzt(k), o = offen(k, l.name) ?? { offen: Z.some(([a, b]) => m >= a && m < b), grund: `Geöffnet von ${Z.map(([a, b]) => `${uhr(a)} bis ${uhr(b)}`).join(' und von ')} Uhr.` };
  return { offen: o.offen, grund: o.grund, zeiten: Z, heute: Z.some(([, b]) => m < b - 20), frei: dichte(k, l.name)?.frei ?? null };
}
/** Was der Parkplan neben einen Ort schreibt (js/ibiza/wege.js zeitText): „bis 20:00“, „ab 17:00“, „offen“ (immer), „zu“; '' = dazu weiß der Rechenkern nichts, null = kein Ort der Außenkarte */
export function zeitText(ort, k) {
  if (!ort.startsWith('park.')) return null;
  const key = ort.slice(5), o = offen(k, ort), l = LOKALE.find(q => haeuser(q) === key), b = Object.values(sim(k, 'leitung')?.betriebe ?? {}).find(q => q.ort === key), m = jetzt(k);
  const Z = l ? lokalLage(k, l).zeiten : b ? [[b.von, b.bis]] : [], t = Z.find(q => m < q[1]);
  return !o ? '' : t && m < t[0] ? `ab ${uhr(t[0])}` : !o.offen || (Z.length && !t) ? 'zu' : t ? `bis ${uhr(t[1])}` : 'offen';
}

// ---------- Stand ----------
// fenster { nr, bahn, um, ruf, zu (seit wann die Bahn steht) } · best { nr, lokal, was: [[Speise, Zahl]], um, da } · tisch { lokal, um, n, da } · karte { art, tag }, vor = schon für morgen gebucht · rechnung [{ was, euro, tag }]
// fotos { nr, bahn, kam, tag, min, wer, chat } · chat { nr, wer, text, tag, min, foto, wahl (Kennung der offenen Frage) } · zahl: gesehene Fahrten · neu: ungelesen · flug { karte, x, y }
export const leer = () => ({ fenster: [], best: [], tisch: null, karte: null, vor: '', rechnung: [], fotos: [], chat: [], zahl: {}, flug: null, neu: 0, nr: 0, tag: -1 });
export const st = k => (k.s.pakete.parkapp ||= leer());
export const neu = k => ++st(k).nr;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), z = (v, d = 0) => (Number.isFinite(v) ? v : d), w = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : ''), liste = (v, n, f) => (Array.isArray(v) ? v : []).filter(plain).map(f).filter(Boolean).slice(-n);
const WER = ['hildegard', 'christian', 'micha', 'ramona', 'viktor', 'moshe', 'maita', 'ich', 'park'];
export function clean(raw) {
  const r = plain(raw) ? raw : {}, s = leer();
  s.fenster = liste(r.fenster, 9, f => bahn(f.bahn) && { nr: z(f.nr), bahn: f.bahn, um: z(f.um), ruf: f.ruf === true, zu: z(f.zu) });
  s.best = liste(r.best, 6, b => { const was = (Array.isArray(b.was) ? b.was : []).filter(q => Array.isArray(q) && typeof q[0] === 'string' && q[1] > 0).map(q => [q[0].slice(0, 60), Math.min(9, Math.floor(z(q[1], 1)))]).slice(0, 12); return lokal(b.lokal) && was.length && { nr: z(b.nr), lokal: b.lokal, was, um: z(b.um), da: b.da === true }; });
  s.tisch = plain(r.tisch) && lokal(r.tisch.lokal)?.tisch ? { lokal: r.tisch.lokal, um: z(r.tisch.um), n: Math.max(1, Math.min(6, z(r.tisch.n, 2))), ruf: r.tisch.ruf === true, da: r.tisch.da === true } : null;
  s.karte = plain(r.karte) && ['premium', 'vip'].includes(r.karte.art) ? { art: r.karte.art, tag: z(r.karte.tag, -1), tour: z(r.karte.tour) } : null; s.vor = ['premium', 'vip'].includes(r.vor) ? r.vor : '';
  s.rechnung = liste(r.rechnung, 60, q => q.euro > 0 && { was: w(q.was, 90), euro: z(q.euro), tag: z(q.tag) });
  s.fotos = liste(r.fotos, 24, f => bahn(f.bahn) && { nr: z(f.nr), bahn: f.bahn, kam: f.kam === 2 ? 2 : 1, tag: z(f.tag), min: z(f.min), wer: (Array.isArray(f.wer) ? f.wer : []).filter(q => WER.includes(q)).slice(0, 4), chat: f.chat === true });
  s.chat = liste(r.chat, 40, c => WER.includes(c.wer) && w(c.text, 240) && { nr: z(c.nr), wer: c.wer, text: w(c.text, 240), tag: z(c.tag), min: z(c.min), foto: z(c.foto), wahl: w(c.wahl, 40) });
  if (plain(r.zahl)) for (const b of BAHNEN) if (r.zahl[b.id] > 0) s.zahl[b.id] = Math.floor(z(r.zahl[b.id]));
  s.flug = plain(r.flug) && typeof r.flug.karte === 'string' && Number.isFinite(r.flug.x) && Number.isFinite(r.flug.y) ? { karte: r.flug.karte.slice(0, 40), x: r.flug.x, y: r.flug.y } : null;
  s.neu = Math.max(0, Math.min(40, Math.floor(z(r.neu)))); s.nr = Math.max(0, Math.floor(z(r.nr))); s.tag = z(r.tag, -1);
  return s;
}
export const hatKarte = (k, art) => { const c = st(k).karte; return !!c && c.tag === k.l.tag && (c.art === art || c.art === 'vip'); }; // VIP kann alles, was Premium kann
export const sag = (k, text) => k.meld.push({ art: 'text', text });
export const inRechnung = (k, was, preis) => { if (preis > 0) st(k).rechnung.push({ was, euro: preis, tag: k.l.tag }); };
