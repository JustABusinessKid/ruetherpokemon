// Park-Welt, Paket „parkapp“: Tabellen der App (Bahnen, Lokale, Welten) und ihr Stand (save.park.pakete.parkapp). Zahlen kommen aus dem Rechenkern:
// Wartezeit, Durchsatz, Zeitfenster aus „gaeste“, Preise und Kontingente aus „leitung“; Speisen, Bestellungen und Tische aus dem Paket kueche. Fehlt der Kern, läuft die App mit Vorgaben weiter.
import { hhmm } from '../../ibiza/kern.js';
import { park, schlange, offen, dichte } from '../simwelt.js';
import { AUFTRAG } from '../sim/gaeste/kern.js';
import { BETRIEBE } from '../sim/betrieb/stationen.js';
import { LOKALE as KUECHE } from '../kueche/index.js';
import { zeiten, lage } from '../kueche/bau.js';
import { speisen as karteVon } from '../kueche/vor.js';
import { schreibeAn, euro } from '../kueche/zettel.js';

export const VORLAUF = AUFTRAG.vorlauf, FENSTER = AUFTRAG.fenster; // Nachricht 10 Minuten vorher, höchstens 15 Minuten echtes Anstehen
export const WELTEN = { maschinen: ['Maschinen', '#C4622D'], hafen: ['Hafen', '#2B6FD1'], dschungel: ['Dschungel', '#2F8F4E'], polar: ['Polar', '#3FA7C4'], eingang: ['Eingang', '#9A6A00'], betrieb: ['Betriebshof', '#5A5A62'], gaenge: ['Unter dem Park', '#5A3A1E'] };
export const parkname = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const jetzt = k => Math.floor(k.l.min);
export const uhr = m => hhmm(m);
export const sim = (k, modul) => park(k)?.lies(modul) ?? null;
export const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
export { euro };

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
// Alles kommt aus dem Paket kueche: Speisen und Zeiten aus der Karte des Lokals, Plätze aus dem Rechenkern. holt = Abholfenster (fehlt es, wird dort nur am Platz bestellt), tisch = hier wird reserviert. Die Wagen der Kohlen-Lore stehen auf der Straße, nicht in der App
export const LOKALE = KUECHE.filter(l => l.theke).map(l => ({ ...l, ort: l.wo, holt: l.abholung?.ort ?? '', welt: BETRIEBE.find(q => q.id === l.sim).welt }));
export const lokal = id => LOKALE.find(l => l.id === id);
export const haeuser = l => l.ort.split('.')[0].replace(/^park-/, '').replace(/-(ug|og\d)$/, '');
/** Die Karte des Lokals für die App: { id, name, euro, text, veg, drin (Liste), aus } */
export const speisen = (k, l) => karteVon(k, l).map(p => ({ id: p.id, name: p.name, euro: p.euro, text: p.text.replace(/ Vegetarisch\.$/, ''), veg: !!p.veg, drin: !p.drin || p.drin === 'nichts davon' ? [] : p.drin.split(', '), aus: p.aus }));
/** Offen, Öffnungszeiten, freie Plätze eines Lokals */
export function lokalLage(k, l) { const Z = zeiten(k, l), m = jetzt(k), o = lage(k, l); return { offen: o.offen, grund: o.grund, zeiten: Z, heute: Z.some(([, b]) => m < b - 20), frei: dichte(k, l.name)?.frei ?? null }; }
/** Was der Parkplan neben einen Ort schreibt (js/ibiza/wege.js zeitText): „bis 20:00“, „ab 17:00“, „offen“ (immer), „zu“; '' = dazu weiß der Rechenkern nichts, null = kein Ort der Außenkarte */
export function zeitText(ort, k) {
  if (!ort.startsWith('park.')) return null;
  const key = ort.slice(5), o = offen(k, ort), l = LOKALE.find(q => q.ort === `park-${key}`), b = Object.values(sim(k, 'leitung')?.betriebe ?? {}).find(q => q.ort === key), m = jetzt(k);
  const Z = l ? lokalLage(k, l).zeiten : b ? [[b.von, b.bis]] : [], t = Z.find(q => m < q[1]);
  return !o ? '' : t && m < t[0] ? `ab ${uhr(t[0])}` : !o.offen || (Z.length && !t) ? 'zu' : t ? `bis ${uhr(t[1])}` : 'offen';
}

// ---------- Stand ----------
// fenster { nr, bahn, um, ruf, zu (seit wann die Bahn steht) } · karte { art, tag }, vor = schon für morgen gebucht. Bestellungen, Tisch und Zettel stehen bei kueche
// fotos { nr, bahn, kam, tag, min, wer, chat } · chat { nr, wer, text, tag, min, foto, wahl (Kennung der offenen Frage) } · zahl: gesehene Fahrten · neu: ungelesen · flug { karte, x, y }
export const leer = () => ({ fenster: [], karte: null, vor: '', fotos: [], chat: [], zahl: {}, flug: null, neu: 0, nr: 0, tag: -1 });
export const st = k => (k.s.pakete.parkapp ||= leer());
export const neu = k => ++st(k).nr;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), z = (v, d = 0) => (Number.isFinite(v) ? v : d), w = (v, n = 60) => (typeof v === 'string' ? v.slice(0, n) : ''), liste = (v, n, f) => (Array.isArray(v) ? v : []).filter(plain).map(f).filter(Boolean).slice(-n);
const WER = ['hildegard', 'christian', 'micha', 'ramona', 'viktor', 'moshe', 'maita', 'ich', 'park'];
export function clean(raw) {
  const r = plain(raw) ? raw : {}, s = leer();
  s.fenster = liste(r.fenster, 9, f => bahn(f.bahn) && { nr: z(f.nr), bahn: f.bahn, um: z(f.um), ruf: f.ruf === true, zu: z(f.zu) });
  s.karte = plain(r.karte) && ['premium', 'vip'].includes(r.karte.art) ? { art: r.karte.art, tag: z(r.karte.tag, -1), tour: z(r.karte.tour) } : null; s.vor = ['premium', 'vip'].includes(r.vor) ? r.vor : '';
  s.fotos = liste(r.fotos, 24, f => bahn(f.bahn) && { nr: z(f.nr), bahn: f.bahn, kam: f.kam === 2 ? 2 : 1, tag: z(f.tag), min: z(f.min), wer: (Array.isArray(f.wer) ? f.wer : []).filter(q => WER.includes(q)).slice(0, 4), chat: f.chat === true });
  s.chat = liste(r.chat, 40, c => WER.includes(c.wer) && w(c.text, 240) && { nr: z(c.nr), wer: c.wer, text: w(c.text, 240), tag: z(c.tag), min: z(c.min), foto: z(c.foto), wahl: w(c.wahl, 40) });
  if (plain(r.zahl)) for (const b of BAHNEN) if (r.zahl[b.id] > 0) s.zahl[b.id] = Math.floor(z(r.zahl[b.id]));
  s.flug = plain(r.flug) && typeof r.flug.karte === 'string' && Number.isFinite(r.flug.x) && Number.isFinite(r.flug.y) ? { karte: r.flug.karte.slice(0, 40), x: r.flug.x, y: r.flug.y } : null;
  s.neu = Math.max(0, Math.min(40, Math.floor(z(r.neu)))); s.nr = Math.max(0, Math.floor(z(r.nr))); s.tag = z(r.tag, -1);
  return s;
}
export const hatKarte = (k, art) => { const c = st(k).karte; return !!c && c.tag === k.l.tag && (c.art === art || c.art === 'vip'); }; // VIP kann alles, was Premium kann
export const sag = (k, text) => k.meld.push({ art: 'text', text });
/** Premium oder VIP gilt ab jetzt für heute; der Merker öffnet Lounge und Tische (kueche) */
export const gibKarte = (k, art) => { st(k).karte = { art, tag: k.l.tag, tour: 0 }; k.s.flags['parkapp-premium'] = k.l.tag; };
export const anschreiben = (k, name, preis) => { if (preis > 0) schreibeAn(k, { name, wo: 'Park-App', euro: preis, wer: [] }); };
