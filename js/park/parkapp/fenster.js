// Park-Welt, Paket „parkapp“: Zeitfenster (virtuelle Warteschlange). Kostenlos für alle, Nachricht 10 Minuten vorher, das Fenster steht eine Viertelstunde offen.
// Eingelöst wird es an einer Figur: dem App-Einlass in der Station. Steht die Bahn, rückt das Fenster mit; steht sie länger, vergibt die App ein anderes.
import { REG, wirke } from '../../ibiza/kern.js';
import { BAHNEN, bahn, bahnLage, parkzeiten, st, neu, jetzt, uhr, sag, hatKarte, VORLAUF, FENSTER } from './daten.js';
import { schreibt } from './chat.js';

const RUTSCH = 20; // so lange rückt ein Fenster mit einer stehenden Bahn mit, dann wird neu vergeben (wie im Rechenkern „gaeste“)
export const hoechstens = k => (hatKarte(k, 'premium') ? 5 : 3);
const zehn = m => Math.ceil(m / 10) * 10, letzter = k => parkzeiten(k)[1] - FENSTER; // später beginnt keins mehr, sonst reichte es über den Parkschluss
/** Der erste Beginn ab um, zu dem kein anderes Fenster gehört (zwei zur selben Zeit gehen nicht); null = heute nicht mehr */
const naechster = (k, f, um) => { while (st(k).fenster.some(q => q !== f && q.um === um)) um += 10; return um <= letzter(k) ? um : null; };
/** Die nächsten freien Zeitfenster einer Bahn, in Minuten des Tages. Premium wartet nie länger als eine Viertelstunde, VIP gar nicht */
export function plaetze(k, b) {
  const m = Math.max(parkzeiten(k)[0], jetzt(k)), q = bahnLage(k, b), rein = hatKarte(k, 'vip') ? 0 : hatKarte(k, 'premium') ? 5 : Math.max(VORLAUF, q.rein), erst = hatKarte(k, 'vip') ? m : zehn(m + rein);
  return [0, 20, 40, 60, 90, 120, 180, 240].map(d => erst + d).filter(um => naechster(k, null, um) === um);
}
export function buche(k, id, um) {
  const s = st(k), b = bahn(id);
  if (!b || !plaetze(k, b).includes(um)) return 'Dieses Zeitfenster ist gerade weg. Nimm das nächste.';
  if (s.fenster.some(f => f.bahn === id)) return `Für „${b.name}“ habt ihr schon ein Zeitfenster.`;
  if (s.fenster.length >= hoechstens(k)) return `Mehr als ${hoechstens(k)} Zeitfenster zugleich gibt die App nicht her.`;
  s.fenster.push({ nr: neu(k), bahn: id, um, ruf: um - jetzt(k) <= VORLAUF, zu: 0 }); s.fenster.sort((a, c) => a.um - c.um);
  wirke({ zaehle: 'parkapp-gebucht' }, k);
  if (um - jetzt(k) <= VORLAUF) zeigHin(k, b);
  return `${b.name}: ${uhr(um)} bis ${uhr(um + FENSTER)} Uhr. ${um - jetzt(k) > VORLAUF ? `Die App meldet sich ${VORLAUF} Minuten vorher.` : 'Ihr könnt gleich los, der App-Einlass steht in der Station.'}`;
}
export const storniere = (k, nr) => { const s = st(k), f = s.fenster.find(q => q.nr === nr); s.fenster = s.fenster.filter(q => q.nr !== nr); if (f && k.s.flags['ziel-ort'] === bahn(f.bahn).einlass) delete k.s.flags['ziel-ort']; };
const zeigHin = (k, b) => { if (!k.s.flags['ziel-ort'] && !k.orte.has(b.einlass)) k.s.flags['ziel-ort'] = b.einlass; }; // die goldene Spur, sofern sie nicht gerade woanders hinführt
/** Das Fenster, das jetzt offen ist (VORLAUF zählt mit: Wer früher da ist, steht schon richtig) */
export const offenes = (k, id) => st(k).fenster.find(f => f.bahn === id && jetzt(k) >= f.um && jetzt(k) <= f.um + FENSTER) ?? null;
const kommt = (k, id) => st(k).fenster.find(f => f.bahn === id) ?? null;

/** Jede Minute: rufen, öffnen, mitrücken, neu vergeben, verfallen */
export function takt(k) {
  const s = st(k), m = jetzt(k), [, zu] = parkzeiten(k);
  for (const f of [...s.fenster]) {
    const b = bahn(f.bahn), q = m >= f.um - VORLAUF && bahnLage(k, b);
    if (q && !q.offen && m < zu) {
      if (!f.zu) { f.zu = m; sag(k, `„${b.name}“ steht gerade. Euer Zeitfenster rückt mit.`); }
      const um = naechster(k, f, Math.max(f.um, m + VORLAUF)); if (um == null) { storniere(k, f.nr); sag(k, `App: „${b.name}“ fährt heute wohl nicht mehr. Euer Zeitfenster ist zurückgegeben, gekostet hat es nichts.`); continue; }
      f.um = um; f.ruf = false;
      if (m - f.zu >= RUTSCH) vergib(k, f);
      continue;
    }
    if (f.zu && q?.offen) { f.zu = 0; sag(k, `„${b.name}“ fährt wieder. Neues Zeitfenster: ${uhr(f.um)} Uhr.`); }
    if (m > f.um + FENSTER) { storniere(k, f.nr); sag(k, `App: Das Zeitfenster für „${b.name}“ ist verfallen. Ein neues kostet nichts.`); schreibt(k, 'verpasst', { bahn: b.name }); wirke({ zaehle: 'parkapp-verpasst' }, k); }
    else if (!f.ruf && m >= f.um - VORLAUF) { f.ruf = true; zeigHin(k, b); sag(k, `App: ${b.name}, euer Zeitfenster beginnt um ${uhr(f.um)} Uhr. Der App-Einlass wartet in der Station.`); wirke({ ton: 'bells' }, k); }
    else if (m === f.um) sag(k, `App: ${b.name}, der App-Einlass ist bis ${uhr(f.um + FENSTER)} Uhr für euch offen.`);
  }
}
function vergib(k, f) { // die offene Bahn mit der kürzesten Wartezeit, für die man noch kein Fenster hat
  const s = st(k), alt = bahn(f.bahn), l = BAHNEN.filter(b => b !== alt && !kommt(k, b.id)).map(b => ({ b, q: bahnLage(k, b) })).filter(x => x.q.offen).sort((x, y) => (x.b.welt !== alt.welt) - (y.b.welt !== alt.welt) || (x.q.min ?? 99) - (y.q.min ?? 99))[0];
  const um = naechster(k, f, zehn(jetzt(k) + VORLAUF)); if (!l || um == null) return; // nichts Besseres da: Es rückt weiter mit
  if (k.s.flags['ziel-ort'] === alt.einlass) delete k.s.flags['ziel-ort'];
  f.bahn = l.b.id; f.um = um; f.zu = 0; f.ruf = false; s.fenster.sort((a, c) => a.um - c.um);
  sag(k, `App: „${alt.name}“ steht noch immer. Ihr habt jetzt „${l.b.name}“ um ${uhr(f.um)} Uhr.`);
}

// ---------- Der App-Einlass: an jeder Bahn eine Figur mit Lesegerät ----------
const HEMD = { maschinen: '#8A4B2A', hafen: '#2B4F8A', dschungel: '#A08A58', polar: '#4F8FA8' }, NAMEN = ['Rolf', 'Gitta', 'Enno', 'Swantje', 'Piet', 'Hauke', 'Ines', 'Bodo', 'Carla', 'Anton', 'Yara', 'Kirsten', 'Lars', 'Smilla'];
const eigene = b => REG.aktivitaeten.has(`bahnen-${b.id}-fahrt`); // das Paket bahnen fährt selbst; solange es fehlt, die kurze Fahrt der App
const los = b => [{ wirkung: k => { storniere(k, offenes(k, b.id)?.nr); wirke({ zaehle: 'parkapp-eingeloest' }, k); } }, { wenn: () => eigene(b), wirkung: k => wirke({ tun: { aktivitaet: `bahnen-${b.id}-fahrt` } }, k) }, { wenn: () => !eigene(b), wirkung: { tun: { aktivitaet: `parkapp-${b.id}-fahrt` } } }];
export const EINLASS = BAHNEN.map((b, i) => ({
  id: `parkapp-einlass-${b.id}`, name: `${NAMEN[i]} · App-Einlass`, zeigName: true, tags: ['personal'], look: { hemd: HEMD[b.welt], hut: 'kappe', hand: 'klemmbrett' },
  tag: [{ von: '05:30', weg: true }, { von: '08:40', ort: b.einlass, tut: 'prüft Zeitfenster' }, { von: '20:10', weg: true }],
  nah: [{ wenn: k => !!offenes(k, b.id), r: 5, sagt: 'App-Gäste? Hierher, an der Schlange vorbei.', einmal: 'besuch' }],
  rede: [
    { wenn: k => !!offenes(k, b.id) && bahnLage(k, b).offen, sagt: k => `Piep. ${uhr(offenes(k, b.id).um)} Uhr, ${b.name}, alles grün. Rein mit euch${b.nass ? ', und nichts Teures in der Hosentasche' : ''}.`, wahl: [{ text: 'Einsteigen', wirkung: los(b), sagt: 'Viel Spaß. Festhalten ist freiwillig, der Bügel nicht.' }, { text: 'Gleich' }] },
    { wenn: k => hatKarte(k, 'vip') && bahnLage(k, b).offen, sagt: 'Goldener Streifen auf der Karte. Sofortzugang, ohne Fenster.', wahl: [{ text: 'Einsteigen', wirkung: los(b), sagt: 'Bitte durchgehen. Die anderen schauen nur so.' }, { text: 'Später' }] },
    { wenn: k => !bahnLage(k, b).offen, sagt: k => `${bahnLage(k, b).grund} ${kommt(k, b.id) ? 'Euer Zeitfenster geht nicht verloren, die App rückt es nach.' : 'Schaut in die App, da steht, wann es weitergeht.'}` },
    { wenn: k => !!kommt(k, b.id), sagt: k => `Ihr seid um ${uhr(kommt(k, b.id).um)} Uhr dran. Bis dahin lässt mich das Gerät hier nicht grün sehen.`, wahl: [{ text: 'App öffnen', wirkung: { blatt: 'parkapp-app' } }, { text: 'Bis gleich' }] },
    { sagt: k => { const q = bahnLage(k, b); return `Hier geht es mit Zeitfenster rein. Kostet nichts, bucht man in der App.${q.min != null ? ` Ohne steht ihr gerade ${q.min} Minuten.` : ''}`; }, wahl: [{ text: 'Zeitfenster buchen', wirkung: { blatt: { id: 'parkapp-app', seite: 'bahn', bahn: b.id } } }, { text: 'Danke' }] },
  ],
}));
// Die kurze Fahrt, solange das Paket „bahnen“ keine eigene hat
export const FAHRTEN = Object.fromEntries(BAHNEN.map(b => [`parkapp-${b.id}-fahrt`, { form: 'dauer', name: b.name, text: b.text, ort: b.einlass, haltung: 'steht', min: 4, sek: 7, ende: { laune: 10, ...(b.nass && { nass: 45 }), tagebuch: `${b.name} gefahren, mit Zeitfenster.` }, abbruch: { laune: -1 } }]));
