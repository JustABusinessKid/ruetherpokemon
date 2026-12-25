// Ibiza-Welt, Paket „zimmer“: Kleidung, die etwas erlebt. Was jemand trägt, wird nass, sandig oder bekommt einen Fleck; auf der Leine am Balkon
// trocknet es, in der Tasche müffelt es, der Wind holt es ins Beet, und die Wäscherei bringt am nächsten Tag nicht immer das richtige Hemd.
// Zustand je Stück: k.s.pakete.zimmer.stoff[<Ding> | <Ding>~2 …] = { w: wer es trägt oder zuletzt trug, n: Nässe, s: Sand (0..100), f: Fleck (FLECK), ft: seit wann (l.ms), fest: eingebügelt,
// d: verdeckt mit 'tuch' | 'serviette', m: müffelt, b: gebügelt, o: 'leine' | 'beet' | 'waescherei' | 'paket' | 'gast' (fehlt: in der Tasche), t: seit }.
// Nur getragene, aufgehängte und abgegebene Stücke stehen darin; sauber und trocken heißt: kein Eintrag.
// Jeder Rüther kann dasselbe Hemd haben, darum hat jedes Exemplar seinen eigenen Eintrag. ponytail: Was als Stapel verliehen wird (Leihhosen), bleibt außen vor
import { REG, MIN_MS, rnd, hashStr, ortDaten, hat, gib, nimm, wirke, ziele, als, leibVon, aktivVon, traeger, rufname, chance, beende, gilt, minuten } from '../kern.js';
import { P, sag, imZimmer, imFach, merkeAn, ordnung, ding } from './gemein.js';

export const NASS = 40, SAND = 40;
const PLAETZE = ['oben', 'beine', 'fuss'], STUNDE = 60 * MIN_MS, FREMD = 'zimmer-fremdhemd', FRISCH = 120, SACK = 400;
// Womit man kleckert: Der erste Treffer in Name oder Bild des Postens gilt
export const FLECK = {
  rotwein: { name: 'Rotweinfleck', farbe: '#7A1F3D', re: /rotwein|sangria|roter|g-wein/i },
  kaffee: { name: 'Kaffeefleck', farbe: '#6B4423', re: /kaffee|espresso|cortado|tiramisu|g-tasse/i },
  schoko: { name: 'Schokofleck', farbe: '#4A2A18', re: /schoko|churros|brownie|e-dessert/i },
  tomate: { name: 'Tomatenfleck', farbe: '#C8402A', re: /tomat|pizza|bolognese|gazpacho|g-rot|e-(pasta|pizza|burger|taco|fajita|nachos|suppe)/i },
  gelb: { name: 'gelber Fleck', farbe: '#D9A21B', re: /senf|curry|safran|g-gelb|g-orange|e-(paella|dip|fruehstueck)/i },
  blau: { name: 'blauer Fleck', farbe: '#2F6FD0', re: /g-blau/ },
  gruen: { name: 'grüner Fleck', farbe: '#4E8A3A', re: /g-gruen/ },
  bier: { name: 'Bierfleck', farbe: '#B9822A', re: /bier|g-krug|g-gold|g-tumbler/i },
  sosse: { name: 'Soßenfleck', farbe: '#9A5A26', re: /e-(steak|fisch|fluegel|tapas|teller|toast|gross|hummer)/ },
  cocktail: { name: 'Cocktailfleck', farbe: '#D9607A', re: /g-(rosa|lila|schicht|schirm|slush|long|eimer)/ },
  schlieren: { name: 'blaue Schlieren', farbe: '#5C86CF' }, // vom Wickeltuch, das nass abfärbt (strand-tuch)
};
const SAUBER = /wasser|weiß|blanco|sekt|tee\b/i, KLECKERT = ['bar', 'essen', 'buffet', 'tisch', 'kaffee', 'kinder'];
const fleckVon = p => { const t = `${p.name} ${p.bild || ''}`; return SAUBER.test(p.name) ? null : Object.keys(FLECK).find(f => FLECK[f].re?.test(t)) || null; };

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), klemme = x => Math.max(0, Math.min(100, x)), rund = x => Math.round(x * 100) / 100;
export function clean(raw) { // hält jeden Spielstand aus; Unbekanntes und Leeres fällt weg → { stoff?, stoffT? } (ein leeres stoff bleibt: Speichern und Laden ändert nichts)
  const out = {};
  for (const [id, x] of Object.entries(plain(raw?.stoff) ? raw.stoff : {}).slice(0, 60)) {
    if (!/^[^~]+(~\d{1,2})?$/.test(id) || !pflegbar(id) || !plain(x)) continue;
    const y = {};
    for (const key of ['n', 's']) if (+x[key] > 0) y[key] = klemme(+x[key]);
    for (const key of ['ft', 't']) if (Number.isFinite(x[key])) y[key] = x[key];
    for (const key of ['fest', 'm', 'b']) if (x[key]) y[key] = 1;
    if (Object.hasOwn(FLECK, x.f)) y.f = x.f;
    if (['tuch', 'serviette'].includes(x.d)) y.d = x.d;
    if (['leine', 'beet', 'waescherei', 'paket', 'gast'].includes(x.o)) y.o = x.o;
    if (Object.keys(y).some(ZAEHLT)) out[id] = { ...y, ...(typeof x.w === 'string' && x.w.length < 20 && { w: x.w }) };
  }
  return { ...(plain(raw?.stoff) && { stoff: out }), ...(Number.isFinite(raw?.stoffT) && { stoffT: raw.stoffT }) };
}
const ZAEHLT = key => key !== 't' && key !== 'w'; // wer und seit wann allein macht noch keinen Zustand
const art = key => key.split('~')[0];
export const teil = key => ding(art(key)); // das Ding zu einem Stück
export const pflegbar = key => { const D = teil(key); return !!D && PLAETZE.includes(D.platz) && (D.stapel ?? 1) === 1; };
export const stoffe = s => s.pakete?.zimmer?.stoff || {};
const alle = k => (P(k).stoff ||= {}), wir = k => k.alle || k.team;
export const farbeVon = id => teil(id)?.zeichne?.farbe || '#F2994A';
const wo = (s, o) => Object.keys(stoffe(s)).filter(id => stoffe(s)[id].o === o);
export const aufLeine = s => wo(s, 'leine'), imBeet = s => wo(s, 'beet');
export const istWeg = (s, id) => Object.keys(stoffe(s)).filter(key => art(key) === id && stoffe(s)[key].o).length; // so viele davon hängen, liegen im Beet oder sind in der Wäsche
const hier = (s, id) => Object.keys(stoffe(s)).filter(key => art(key) === id && !stoffe(s)[key].o); // Stücke mit Zustand, die man bei sich hat
const neues = (s, id) => { let key = id, n = 2; while (stoffe(s)[key]) key = `${id}~${n++}`; return key; };
// Welches Exemplar trägt er? Sein eigenes; sonst ein sauberes, und erst wenn keins übrig ist, eins, das gerade niemand anhat
function vonWem(s, wer, id) {
  const F = stoffe(s), l = hier(s, id);
  if (!l.length) return neues(s, id);
  const an = traeger(s, id), eigen = l.find(key => F[key].w === wer);
  if (eigen) return eigen;
  const i = an.filter(p => !l.some(key => F[key].w === p)).indexOf(wer) - Math.max(0, hat(s, id) - l.length);
  return (i >= 0 && l.filter(key => !an.includes(F[key].w))[i]) || neues(s, id);
}
const anWem = (s, key) => traeger(s, art(key)).find(p => vonWem(s, p, art(key)) === key);
export const sauberFrei = (s, id) => hat(s, id) - traeger(s, id).length - hier(s, id).filter(key => benutzt(s, key) && !anWem(s, key)).length; // so viele saubere hat gerade niemand an
export const fleckig = (s, id) => !!stoffe(s)[id]?.f;
export const hatFleck = (s, id) => hier(s, id).some(key => fleckig(s, key));
export const benutzt = (s, id) => { const x = stoffe(s)[id]; return !!x && (x.n >= NASS || x.s >= SAND || !!x.m || !!x.f); };
const nass = (s, id) => stoffe(s)[id]?.n >= NASS;
const setze = (k, id, x) => { // schreibt nur, was übrig bleibt
  const F = alle(k), y = { ...F[id], ...x };
  for (const key of ['n', 's']) if (key in y) { y[key] = rund(klemme(y[key])); if (y[key] < 0.5) delete y[key]; }
  for (const key of Object.keys(y)) if (y[key] == null || y[key] === false) delete y[key];
  if (Object.keys(y).some(ZAEHLT)) F[id] = y; else delete F[id];
};
// Zustand als Wort (Tasche, Blatt „Kleidung“)
export function wort(s, id) {
  const x = stoffe(s)[id];
  if (!x) return '';
  return [x.n >= 75 ? 'tropfnass' : x.n >= NASS ? 'nass' : x.n >= 12 ? 'klamm' : '', x.s >= SAND ? 'sandig' : '', x.f && `${FLECK[x.f].name}${x.d ? ', verdeckt' : ''}`, x.m && 'müffelt', x.b && 'gebügelt'].filter(Boolean).join(', ');
}
// Für die Tasche: eine Zeile je Ding; gibt es mehrere, steht dabei, wessen Stück das ist
export const wortZu = (s, id) => hier(s, id).map(key => [wort(s, key), anWem(s, key)]).filter(([t]) => t).map(([t, p]) => (hat(s, id) > 1 && p ? `${rufname(p)}: ${t}` : t)).join('; ');
const N = id => teil(id).name, namen = l => [...new Set(l.map(N))].map(n => { const z = l.filter(id => N(id) === n).length; return z > 1 ? `${z}× ${n}` : n; }).join(', ');
const getragen = (s, wer) => PLAETZE.map(p => leibVon(s, wer).an[p]).filter(id => id && pflegbar(id)).map(id => vonWem(s, wer, id));
// Was man gerade in der Hand hat: am Leib derer, die hier zusammen sind, oder frei in der Tasche
export const angezogen = (s, wer) => Object.values(leibVon(s, wer).an).filter(ding).map(id => { const t = pflegbar(id) && wort(s, vonWem(s, wer, id)); return `${N(id)}${t ? ` (${t})` : ''}`; }); // fürs Befinden (kleider.js)
const greifbar = k => Object.keys(stoffe(k.s)).filter(id => !stoffe(k.s)[id].o && hat(k.s, art(id)) && [undefined, ...ziele(k)].includes(anWem(k.s, id)));
const gebrauchte = k => greifbar(k).filter(id => benutzt(k.s, id));
// Offene Flecken am Leib: [[wer, Ding], …]
const flecken = k => ziele(k).flatMap(wer => getragen(k.s, wer).filter(id => fleckig(k.s, id) && !stoffe(k.s)[id].d).map(id => [wer, id]));
const tuchZurueck = (k, id) => { if (stoffe(k.s)[id]?.d === 'tuch') gib(k.s, 'handtuch'); setze(k, id, { d: null }); };
const weg = (k, id, o, x = {}) => { const p = anWem(k.s, id); tuchZurueck(k, id); if (p) delete leibVon(k.s, p).an[teil(id).platz]; nimm(k.s, art(id), 1); setze(k, id, { o, t: null, w: null, ...x }); };
const sauber = k => { beende(k, 'weltlauf-fleck'); return { f: null, ft: null, fest: null }; };
const strahlt = l => l.wetter.schoen && l.min >= 600 && l.min < 1080, giesst = l => !!(l.wetter.regen || l.wetter.flut);
const trocknet = l => (giesst(l) ? -200 : 25 + (strahlt(l) ? 35 : 0) + 10 * (l.wind?.st ?? 0)); // je Stunde auf der Leine
const trockenIn = (n, r) => dauer((n - NASS + 1) / r * 60); // bis man es abnehmen kann
const dauer = min => (min < 55 ? `in etwa ${Math.max(5, Math.round(min / 5) * 5)} Minuten` : min < 90 ? 'in etwa einer Stunde' : `in etwa ${Math.round(min / 60)} Stunden`);

// ---------- Was von selbst passiert ----------
export function minute(k) {
  const s = k.s, l = k.l, p = P(k), F = alle(k), jetzt = Math.floor(l.ms), alt = p.stoffT ?? jetzt, min = Math.max(0, Math.min(1140, (jetzt - alt) / MIN_MS)), h = min / 60, aussen = k.karte === 'out', an = new Set();
  p.stoffT = jetzt;
  for (const T of k.leute || [{ team: wir(k), orte: k.orte }]) {
    const strand = aussen && [...T.orte].some(o => ortDaten(o)?.tags.includes('strand'));
    for (const wer of T.team) als(s, wer, () => {
      const koerper = s.werte.nass || 0, paniert = aktivVon(s).includes('strand-paniert');
      for (const id of getragen(s, wer)) {
        const x = F[id] || {}, n = Math.max(koerper > 20 ? Math.min(100, koerper + 15) : 0 /* Stoff saugt: Ein Gang durch den Sprinkler reicht */, (x.n || 0) - (aussen && strahlt(l) ? 45 : 20) * h);
        an.add(id);
        if (n < 3 && !x.n && !x.s && !strand && !paniert) continue;
        if (n >= NASS && x.b) beende(k, 'zimmer-gebuegelt'); // die Bügelfalte ist weg
        setze(k, id, { n, s: koerper >= 90 ? 0 : paniert ? 100 : (x.s || 0) + (strand ? min * (n >= NASS ? 2 : 1) : -h * 15), t: null, w: wer, b: n < NASS && x.b });
      }
    });
  }
  const neu = Math.floor(jetzt / STUNDE) !== Math.floor(alt / STUNDE), wind = l.wind?.st ?? 0, geweht = [], da = [], stehen = [], holt = wind >= 2 ? 'Der Wind' : 'Der Regen';
  for (const id of Object.keys(F)) {
    const x = F[id];
    if (x.o === 'leine') {
      const n = klemme((x.n || 0) - trocknet(l) * h);
      setze(k, id, { n, ...(n < NASS && { m: null, s: null }) });
      if (neu && rnd(l.tag, Math.floor(l.min / 60), hashStr(id)) < (wind >= 3 ? 0.5 : wind === 2 ? 0.15 : giesst(l) ? 0.08 : 0)) { setze(k, id, { o: 'beet', s: 60, n: Math.max(n, giesst(l) ? 80 : 0) }); geweht.push(id); }
    } else if (x.o === 'waescherei') { if (l.tag > x.t && l.min >= 600) { F[id].o = 'paket'; da.push(id); }
    } else if (!x.o && !an.has(id)) {
      if (hier(s, art(id)).length > hat(s, art(id)) + imFach(k, 'schrank', art(id)) + imFach(k, 'safe', art(id))) { delete F[id]; continue; } // verkauft, verschenkt, eingezogen
      if (x.d) tuchZurueck(k, id); // ausgezogen: Das Handtuch ist wieder frei
      if (x.n >= NASS && !x.m) { if (x.t == null) setze(k, id, { t: jetzt }); else if (jetzt - x.t > 3 * STUNDE) { setze(k, id, { m: 1 }); stehen.push(id); } }
    }
  }
  if (geweht.length) wirke({ sagt: `${holt} hat etwas von der Leine geholt: ${namen(geweht)}. Liegt im Beet vor Flügel 3000.`, tagebuch: `${holt} hat die Wäsche ins Beet geholt: ${namen(geweht)}.` }, k);
  if (da.length) wirke({ sagt: 'Die Wäscherei hat geliefert. Das Paket liegt im Zimmer.', tagebuch: 'Die Wäscherei hat ein Paket ins Zimmer gelegt.' }, k);
  if (stehen.length && s.einmal['zimmer-mueffelt'] !== l.tag) wirke({ einmal: 'zimmer-mueffelt', sagt: `In der Tasche müffelt etwas Nasses: ${namen(stehen)}. Auf die Leine damit.` }, k);
  if (imZimmer(k) && s.einmal['zimmer-sand'] !== l.tag && ziele(k).some(wer => getragen(s, wer).some(id => F[id]?.s >= SAND))) { ordnung(k, -10); wirke({ einmal: 'zimmer-sand', sagt: 'Jetzt liegt der Strand im Zimmer. Ausklopfen geht auf dem Balkon.' }, k); }
}
// Über Nacht: Auf der Leine wird es trocken, in der Tasche nicht. Was im Beet liegt, findet die Putzkolonne; es kommt mit der Wäsche zurück
export function tag(k) {
  const F = alle(k), fund = imBeet(k.s);
  for (const id of Object.keys(F)) {
    const x = F[id];
    if (x.d === 'serviette') setze(k, id, { d: null });
    if (x.o === 'leine') setze(k, id, { n: (x.n || 0) - 70 }); else if (!x.o && x.n >= NASS) setze(k, id, { m: 1 });
  }
  for (const id of fund) setze(k, id, { o: 'waescherei', t: k.l.tag - 1 });
  if (fund.length) wirke({ ruf: { personal: -1 }, tagebuch: `Die Putzkolonne hat unsere Wäsche aus dem Beet gefischt: ${namen(fund)}. Kommt sauber zurück.` }, k);
}
// Kleckern: Der Würfel fällt, wenn etwas auf dem Tisch steht. Je Rüther höchstens ein Fleck am Tag, mit Pegel und Gedränge eher
const KLECKER = { hildegard: 'Salz drauf! Sofort!', christian: 'Das ist kein Fleck. Das ist eine Position.', viktor: 'Darüber müsste man erst mal reden.', ramona: 'Dafür kriegt man Rabatt. Irgendwo.', micha: 'Gibt es dafür ein Update?' };
export function serviert(k, { K, p }) {
  if (p.id === 'zimmer-zs-buegeln') return buegle(k);
  const f = KLECKERT.includes(K.art) && fleckVon(p), s = k.s, weiss = p.id === 'weltlauf-rotwein' && s.zust['weltlauf-fleck'] > k.l.ms, key = wer => `zimmer-fleck:${wer}`;
  if (!f) return;
  const kand = ziele(k).flatMap(wer => { const id = ['oben', 'beine'].flatMap(pl => getragen(s, wer).filter(x => teil(x).platz === pl)).find(x => !fleckig(s, x)); return id && (weiss || s.einmal[key(wer)] !== k.l.tag) ? [[wer, id]] : []; });
  if (!kand.length) return;
  const [wer, id] = kand[Math.floor(k.rng() * kand.length)], drang = Math.min(0.15, (K.ort ? k.zaehle(K.ort) : 0) * 0.008);
  if (!weiss && k.rng() >= als(s, wer, () => chance({ basis: 0.04 + drang, wert: { pegel: 0.0025 }, max: 0.4 }, k))) return;
  s.einmal[key(wer)] = k.l.tag;
  if (weiss) beende(k, 'weltlauf-fleck'); // ab jetzt sitzt er in diesem einen Stück
  setze(k, id, { f, ft: Math.floor(k.l.ms), b: null, w: wer });
  const spricht = ['hildegard', wer].find(x => k.team.includes(x) && KLECKER[x]);
  wirke({ zaehle: 'zimmer-fleck', sagt: `${FLECK[f].name[0].toUpperCase()}${FLECK[f].name.slice(1)}. ${N(id)}, ${rufname(wer)}.`, tagebuch: `${rufname(wer)} hat gekleckert: ${FLECK[f].name}, ${N(id)}.`, ...(spricht && { sprich: { wer: spricht, sagt: KLECKER[spricht] } }) }, k);
}
function buegle(k) { // glatt und trocken; ein Fleck ist danach drin
  let drin = null;
  for (const wer of ziele(k)) for (const id of getragen(k.s, wer)) { if (fleckig(k.s, id)) drin = id; setze(k, id, { n: 0, s: 0, b: 1, w: wer, ...(fleckig(k.s, id) && { fest: 1 }) }); }
  if (drin) sag(k, `Mit eingebügelt: ${FLECK[stoffe(k.s)[drin].f].name}. Den holt jetzt nur noch die Wäscherei raus.`);
}

// ---------- Was man tut ----------
function haenge(k, ids) {
  let blau = '';
  for (const id of ids) weg(k, id, 'leine');
  if (ids.some(id => art(id) === 'strand-tuch' && nass(k.s, id))) for (const id of aufLeine(k.s)) if (teil(id).tags?.includes('weiss') && !fleckig(k.s, id)) { setze(k, id, { f: 'schlieren', ft: Math.floor(k.l.ms) }); blau = ` Das Wickeltuch färbt ab. ${N(id)} hat jetzt Schlieren.`; }
  merkeAn(k);
  const n = Math.max(0, ...aufLeine(k.s).map(id => alle(k)[id].n || 0)), r = trocknet(k.l);
  k.zt = `Hängt: ${namen(ids)}. ${r > 0 ? `Trocken ${trockenIn(n, r)}.` : 'Es regnet. Es hängt da eher zur Erinnerung.'}${(k.l.wind?.st ?? 0) >= 2 ? ' Windig ist es auch.' : ''}${blau}`;
}
function spuele(k) {
  const ids = greifbar(k).filter(id => fleckig(k.s, id)), raus = [], bleibt = [];
  for (const id of ids) {
    const x = alle(k)[id], ok = !x.fest && (k.l.ms - x.ft <= FRISCH * MIN_MS || k.rng() < 0.5);
    (ok ? raus : bleibt).push(id);
    setze(k, id, { n: 100, m: null, s: null, b: null, ...(ok ? sauber(k) : { fest: 1 }) });
  }
  haenge(k, ids);
  k.zt = `${raus.length ? `Raus aus: ${namen(raus)}. ` : ''}${bleibt.length ? `Sitzt fest: ${namen(bleibt)}. Das schafft nur die Wäscherei. ` : ''}${k.zt}`;
}
function nimmAb(k, ids) { for (const id of ids) { setze(k, id, { o: null }); gib(k.s, art(id)); } wirke({ laune: 1 }, k); k.zt = `Abgenommen: ${namen(ids)}. Anziehen geht in der Tasche.`; }
function gibAb(k) { const ids = gebrauchte(k); for (const id of ids) weg(k, id, 'waescherei', { t: k.l.tag }); merkeAn(k); wirke({ zaehle: 'zimmer-waesche', tagebuch: `In die Wäscherei gegeben: ${namen(ids)}.` }, k); k.zt = `Im Sack: ${namen(ids)}. Morgen ab zehn liegt das Paket im Zimmer.`; }
function oeffne(k) {
  const ids = wo(k.s, 'paket'), tausch = !wo(k.s, 'gast').length && ids.find(id => art(id) !== FREMD && teil(id).platz === 'oben' && rnd(k.l.tag, hashStr(id), 5) < 0.3);
  for (const id of ids) { delete alle(k)[id]; if (id === tausch) setze(k, id, { o: 'gast' }); else { gib(k.s, art(id)); setze(k, id, { b: 1 }); } }
  k.fremd = !!tausch;
  if (ids.length > (tausch ? 1 : 0)) wirke({ zustand: { 'zimmer-gebuegelt': 600 } }, k);
  k.zt = `${namen(ids.filter(id => id !== tausch)) || 'Kein bekanntes Stück'}${ids.length > (tausch ? 1 : 0) ? ': sauber, gebügelt, in Papier.' : '.'}${tausch ? ` Statt ${N(tausch)} liegt da ein fremdes Hemd. Im Kragen steht: „Strandgast, Reihe zwei“.` : ''}`;
}
const OEFFNE = [{ wirkung: oeffne }, { wenn: k => k.fremd, wirkung: { gib: { 'zimmer-fremdhemd': 1 } } }];
const zurueck = k => { nimm(k.s, FREMD, 1); for (const id of wo(k.s, 'gast')) { delete alle(k)[id]; gib(k.s, art(id)); setze(k, id, { b: 1 }); k.zt = N(id); } merkeAn(k); wirke({ laune: 4, zaehle: 'zimmer-hemdtausch', tagebuch: `Hemden zurückgetauscht. ${k.zt} ist wieder da.` }, k); };
// Tauschen geht, wenn man das fremde Hemd dabeihat (oder es gar nicht mehr hat); hängt es auf der Leine, muss man es erst holen
const tauschbar = k => wo(k.s, 'gast').length > 0 && (hat(k.s, FREMD) > 0 || !istWeg(k.s, FREMD));
const GAST = 'gaeste-strandgast', gastOrt = k => { const o = REG.figuren.get(GAST)?.tag.reduce((b, e) => (minuten(e.von) <= k.l.min - 15 && (!b || minuten(e.von) > minuten(b.von)) && gilt(e.wenn, k) ? e : b), null)?.ort; return /^(strand|portofino|beachouse)/.test(o) ? o : null; }; // wo er nach seinem Tagesplan gerade ist
const klopfe = k => { for (const id of greifbar(k)) if (stoffe(k.s)[id]?.s) setze(k, id, { s: 0 }); };
function finde(k) { const ids = imBeet(k.s); for (const id of ids) { setze(k, id, { o: null }); gib(k.s, art(id)); } wirke({ laune: 2 }, k); k.zt = `Gefunden: ${namen(ids)}. ${ids.map(id => wort(k.s, id)).find(Boolean) ? 'Mit Erde. Wieder eures.' : 'Wieder eures.'}`; }
const AM_BEET = [{ wenn: k => imBeet(k.s).length > 0, sagt: k => `Zwischen den Pflanzen, mit Erde: ${namen(imBeet(k.s))}.`, wahl: [{ text: 'Aufheben', wirkung: finde, sagt: k => k.zt }, { text: 'Liegen lassen' }] }];
function verdecke(k, was) { for (const [, id] of flecken(k)) { if (was === 'tuch' && !nimm(k.s, 'handtuch', 1)) return; setze(k, id, { d: was }); } }
// Umziehen aus der Tasche: für jedes nasse oder fleckige Stück ein sauberes für denselben Platz, am liebsten eins mit denselben Merkmalen
function wechsel(k) {
  const s = k.s, frei = Object.keys(s.tasche).filter(id => PLAETZE.includes(ding(id)?.platz)).flatMap(id => Array(Math.max(0, sauberFrei(s, id))).fill(id)), out = [];
  for (const wer of ziele(k)) for (const id of getragen(s, wer)) if (benutzt(s, id) && !stoffe(s)[id].d) {
    const tags = teil(id).tags || [], passt = x => (ding(x).tags || []).filter(t => tags.includes(t)).length, x = frei.filter(y => ding(y).platz === teil(id).platz && (!tags.includes('lange-hose') || ding(y).tags?.includes('lange-hose')) && (tags.includes('badesachen') || !ding(y).tags?.includes('badesachen'))).sort((a, b) => passt(b) - passt(a))[0];
    if (x) { out.push([wer, x, id]); frei.splice(frei.indexOf(x), 1); }
  }
  return out;
}
const zieheUm = k => { for (const [wer, id, alt] of wechsel(k)) { setze(k, alt, { w: null }); leibVon(k.s, wer).an[ding(id).platz] = id; } merkeAn(k); };
// Leihen: Einer mit nassem oder fleckigem Oberteil tauscht mit einem, dessen Oberteil sauber ist
const oberteil = (s, wer) => getragen(s, wer).find(id => teil(id).platz === 'oben');
const leihe = k => { const s = k.s, T = ziele(k), an = T.find(w => oberteil(s, w) && benutzt(s, oberteil(s, w)) && !stoffe(s)[oberteil(s, w)].d), von = an && T.find(w => w !== an && oberteil(s, w) && !benutzt(s, oberteil(s, w))); return von ? { an, von, id: oberteil(s, von), alt: oberteil(s, an) } : null; };
const LEIHT = { christian: 'Leihgebühr läuft. In Sats.', hildegard: 'Nimm. Ich friere nie. Fast nie.', viktor: 'Eigentum ist auch nur geliehen.', ramona: 'Fünf Minuten. Danach kostet es.', micha: 'Das war mein Backup.' };
function tausche(k) { const L = leihe(k); if (!L) return; leibVon(k.s, L.an).an.oben = art(L.id); leibVon(k.s, L.von).an.oben = art(L.alt); setze(k, L.id, { w: L.an }); setze(k, L.alt, { w: L.von }); merkeAn(k); wirke({ zaehle: 'zimmer-geliehen', tagebuch: `${rufname(L.an)} hat sich etwas geliehen: ${N(L.id)}, von ${rufname(L.von)}.`, ...(LEIHT[L.von] && { sprich: { wer: L.von, sagt: LEIHT[L.von] } }) }, k); k.zt = `${rufname(L.an)} trägt jetzt: ${N(L.id)}. ${rufname(L.von)} nimmt dafür: ${N(L.alt)} (${wort(k.s, L.alt)}).`; }

// ---------- Blatt „Kleidung“: von der Leine, vom Waschbecken und aus der Tasche zu öffnen ----------
const trockene = s => aufLeine(s).filter(id => !nass(s, id));
export function lageText(k) {
  const s = k.s, F = stoffe(s), mit = l => l.map(id => `${N(id)}${wort(s, id) && ` (${wort(s, id)})`}`).join(', '), an = new Set(), out = [];
  for (const wer of wir(k)) { const l = getragen(s, wer).filter(id => wort(s, id)); l.forEach(id => an.add(id)); if (l.length) out.push(`${rufname(wer)} trägt: ${mit(l)}.`); }
  const rest = Object.keys(F).filter(id => !F[id].o && !an.has(id) && wort(s, id)), leine = aufLeine(s), n = Math.max(0, ...leine.map(id => F[id].n || 0)), r = trocknet(k.l);
  if (rest.length) out.push(`In der Tasche oder im Schrank: ${mit(rest)}.`);
  if (leine.length) out.push(`Auf der Leine: ${leine.map(id => `${N(id)}${nass(s, id) ? '' : ' (trocken)'}`).join(', ')}.${n >= NASS ? (r > 0 ? ` Alles trocken ${trockenIn(n, r)}.` : ' Bei dem Regen wird das nichts.') : ''}`);
  for (const [o, t] of [['beet', 'Im Beet vor Flügel 3000'], ['paket', 'Im Wäschepaket auf dem Zimmer']]) if (wo(s, o).length) out.push(`${t}: ${namen(wo(s, o))}.`);
  for (const heute of [true, false]) { const l = wo(s, 'waescherei').filter(id => k.l.tag > F[id].t === heute); if (l.length) out.push(`In der Wäscherei, ${heute ? 'heute' : 'morgen'} ab zehn zurück: ${namen(l)}.`); }
  if (wo(s, 'gast').length) out.push(`Bei einem Gast, der am Strand liegt: ${namen(wo(s, 'gast'))}. Sein Hemd habt ihr.${gastOrt(k) ? '' : ' Ab halb zehn ist er wieder da.'}`);
  return out.join(' ') || 'Alles sauber, alles trocken. Hildegard sucht trotzdem etwas.';
}
const stueck = l => `${l.length} ${l.length === 1 ? 'Teil' : 'Teile'}`, nasse = k => greifbar(k).filter(id => nass(k.s, id) || stoffe(k.s)[id].m);
const draussen = k => k.karte === 'out' || imZimmer(k), sandige = k => greifbar(k).filter(id => stoffe(k.s)[id]?.s >= SAND), zt = k => k.zt;
export const SACK_WAHL = { text: k => `In die Wäscherei geben: ${stueck(gebrauchte(k))} (${SACK} Sats)`, kostet: { sats: SACK }, pleite: `Ein Sack kostet ${SACK} Sats, egal wie voll.`, wirkung: gibAb, sagt: zt };
export const PFLEGE = [{ sagt: lageText, wahl: [
  { text: 'Wäschepaket öffnen', wenn: k => imZimmer(k) && wo(k.s, 'paket').length > 0, wirkung: OEFFNE, sagt: zt },
  { text: 'Fleck ausspülen und aufhängen', wenn: k => imZimmer(k) && greifbar(k).some(id => fleckig(k.s, id)), dauert: 5, wirkung: spuele, sagt: zt },
  { text: k => `${nasse(k).some(id => nass(k.s, id)) ? 'Nasses' : 'Müffelndes'} auf die Leine: ${stueck(nasse(k))}`, wenn: k => imZimmer(k) && nasse(k).length > 0, wirkung: k => haenge(k, nasse(k)), sagt: zt },
  { text: k => `Trockenes abnehmen: ${stueck(trockene(k.s))}`, wenn: k => imZimmer(k) && trockene(k.s).length > 0, wirkung: k => nimmAb(k, trockene(k.s)), sagt: zt },
  { text: 'Nass wieder abnehmen', wenn: k => imZimmer(k) && aufLeine(k.s).length > 0 && !trockene(k.s).length, wirkung: k => nimmAb(k, aufLeine(k.s)), sagt: zt },
  { ...SACK_WAHL, wenn: k => imZimmer(k) && gebrauchte(k).length > 0 },
  { text: k => `Umziehen: ${namen(wechsel(k).map(([, id]) => id))}`, wenn: k => wechsel(k).length > 0, wirkung: zieheUm, sagt: 'Besser. Das andere liegt jetzt in der Tasche und muss noch gemacht werden.' },
  { text: k => { const L = leihe(k); return `${rufname(L.an)} leiht sich ${N(L.id)} von ${rufname(L.von)}`; }, wenn: k => !wechsel(k).length && !!leihe(k), wirkung: tausche, sagt: zt },
  { text: 'Handtuch über den Fleck legen', wenn: k => !imZimmer(k) && flecken(k).length > 0 && hat(k.s, 'handtuch') >= flecken(k).length, wirkung: k => verdecke(k, 'tuch'), sagt: 'Lässig über der Schulter. Der Fleck ist noch da, aber er hat jetzt Hausarrest.' },
  { text: 'Sand ausklopfen', wenn: k => draussen(k) && sandige(k).length > 0, wirkung: k => { klopfe(k); wirke({ effekt: { art: 'spritzt', farbe: '#E8D3A0', n: 10 } }, k); }, sagt: 'Eine halbe Sandburg. Die andere Hälfte ist in den Schuhen.' },
  { text: 'Sand hier drin ausklopfen', wenn: k => !draussen(k) && sandige(k).length > 0, wirkung: k => { klopfe(k); wirke({ ruf: { personal: -2 }, laune: 1 }, k); }, sagt: 'Der Boden knirscht. Hinter der Säule schließt jemand mit Besen kurz die Augen.' },
  { text: 'Ins Zimmer: Da hängt die Leine', wenn: k => !imZimmer(k) && (gebrauchte(k).length > 0 || aufLeine(k.s).length > 0 || wo(k.s, 'paket').length > 0), wirkung: k => wirke({ reise: '@zimmer', tun: { rede: PFLEGE, frei: true } }, k) },
  { text: 'Zum Beet vor Flügel 3000', wenn: k => imBeet(k.s).length > 0, wirkung: k => wirke({ reise: { ort: 'haus-wing-3000', at: { karte: 'out', x: 74.5, y: 120.5 }, name: 'Beet vor Flügel 3000' }, tun: { rede: AM_BEET, frei: true } }, k) },
  { text: k => `Zum Strand${gastOrt(k).startsWith('strand') ? '' : 'gast'}: Hemden zurücktauschen`, wenn: k => tauschbar(k) && !!gastOrt(k), wirkung: k => wirke({ reise: gastOrt(k), tun: { rede: BEIM_GAST, frei: true } }, k) },
  { text: 'Zumachen' }] }];
export const pflege = { id: 'zimmer-pflege', name: 'Kleidung', ohneMerk: true, rede: PFLEGE };
// Eine Zeile für die Tasche: was zu tun ist (leer: nichts)
export function pflegeZeile(s) {
  const F = Object.values(stoffe(s)), z = (n, t) => n && `${n} ${t}`, da = F.filter(x => !x.o);
  return [z(da.filter(x => x.f).length, 'mit Fleck'), z(da.filter(x => x.n >= NASS).length, 'nass'), z(da.filter(x => x.s >= SAND).length, 'sandig'), z(aufLeine(s).length, 'auf der Leine'), z(imBeet(s).length, 'im Beet'), z(wo(s, 'waescherei').length, 'in der Wäscherei'), z(wo(s, 'paket').length, 'im Paket'), z(wo(s, 'gast').length, 'vertauscht')].filter(Boolean).join(', ');
}

// ---------- Tür mit Kleiderordnung (wege.js auswege): jeder Weg führt mit einem Tipp hinein ----------
export function fleckAuswege(k, rein = {}) {
  const l = flecken(k), w = wechsel(k).filter(([wer, id]) => l.some(([x, y]) => x === wer && teil(y).platz === ding(id).platz)), out = [];
  if (!l.length) return out;
  if (hat(k.s, 'handtuch') >= l.length) out.push({ text: l.length > 1 ? 'Handtücher über die Flecken legen' : 'Handtuch über den Fleck legen', wirkung: [{ wirkung: k => verdecke(k, 'tuch') }, { wirkung: rein }], sagt: '„Sehr maritim.“ Mehr sagt er nicht.' });
  if (w.length === l.length) out.push({ text: `Umziehen: ${namen(w.map(([, id]) => id))}`, wirkung: [{ wirkung: zieheUm }, { wirkung: rein }], sagt: 'Hinter der Garderobe geht das schnell. „Bitte sehr.“' });
  out.push({ text: l.length > 1 ? 'Servietten ins Hemd stecken lassen' : 'Eine Serviette ins Hemd stecken lassen', wirkung: [{ wirkung: k => verdecke(k, 'serviette') }, { wirkung: { laune: -1, tagebuch: 'Mit Serviette im Kragen hineingelassen. Wie mit vier.', ...rein } }], sagt: 'Stoff, gestärkt, bis zum Bauch. Wie beim Kindergeburtstag. Bis Mitternacht hält das.' });
  return out;
}
const REGEL = wer => ({ zugang: [{ wenn: { ohne: 'zimmer-fleck' }, sonst: 'Mit dem Fleck setzt man hier niemanden an Stoffservietten.', wer }] });
export const orte = { ...Object.fromEntries(['bar', 'saal', 'nord', 'ost'].map(o => [`dona-palazzo.il-palazzo-${o}`, REGEL('gastro-maitre')])), 'first-wine': REGEL('gastro-sommelier') };

export const dinge = { [FREMD]: { name: 'Fremdes Hemd', text: 'Sauber, gebügelt, falsch. Im Kragen: „Strandgast, Reihe zwei“. Der liegt tagsüber am Strand.', platz: 'oben', tags: ['schick'], stapel: 1, zeichne: { form: 'hemd', farbe: '#F2C94C' } } };
const tauschWahl = (text, sagt) => ({ text, wenn: tauschbar, wirkung: zurueck, sagt });
const TAUSCH = tauschWahl('Hemden zurücktauschen', k => `Da ist es ja! Ich hatte Ihres. Eng. Aber gemocht. (Wieder da: ${k.zt})`);
const BEIM_GAST = [{ wenn: k => tauschbar(k) && !!k.nahe?.(['strandgast'], 40), sagt: 'Ein Herr sieht das Hemd und kommt herüber. „Moment. Das ist meins.“', wirkung: { komm: 'strandgast' }, wahl: [TAUSCH, { text: 'Später' }] }, { sagt: 'Keiner hier vermisst ein Hemd. Die Putzkolonne weiß auch, wem es gehört.' }];
export const anhang = [
  { figur: GAST, nah: [{ wenn: { traegt: FREMD }, r: 4, sagt: 'Moment. Das ist mein Hemd. Das da. An Ihnen.', einmal: 'tag', wirkung: { laune: -2 } }],
    wahl: [TAUSCH] },
  { tags: ['putzkolonne'], wahl: [{ ...SACK_WAHL, wenn: k => gebrauchte(k).length > 0 }, tauschWahl('Das Hemd hier gehört uns nicht', k => `Ay. Der Herr vom Strand fragt seit gestern. Hier ist Ihres. (${k.zt})`)] }];
const AN = { traegt: { platz: PLAETZE } }; // daran erkennt kleider.js (eigen), dass es diese eine Person angeht
const lumpen = (s, was) => getragen(s, s.wer).some(id => was(stoffe(s)[id] || {}, id));
export const zustaende = {
  'zimmer-fleck': { name: 'Fleck', vorbei: 'Vom Fleck ist nichts mehr zu sehen.', /* er kann auch nur verdeckt sein */ art: 'schlecht', warte: 1.1, wirkt: { laune: -1 }, wenn: [AN, k => lumpen(k.s, x => x.f && !x.d)], sprueche: { alle: ['Man sieht ihn kaum. Man sieht nur ihn.'], hildegard: ['Zu Hause hätte ich das in fünf Minuten raus.'], christian: ['Der Fleck ist ein Allzeithoch.'], ramona: ['Halt die Tasche davor. Die Tasche ist schön.'] } },
  'zimmer-klamm': { name: 'Nasse Sachen', art: 'schlecht', wirkt: { laune: -1, erholung: -2 }, wenn: [AN, k => k.s.werte.nass < NASS && lumpen(k.s, (x, id) => x.n >= NASS && !teil(id).tags?.includes('badesachen'))], sprueche: { alle: ['Ich bin trocken. Das Hemd weiß es noch nicht.'], viktor: ['Wasser, das man anziehen muss. Schlimmer geht es nicht.'], hildegard: ['Zieh das aus. Du holst dir was.'] } },
  'zimmer-muffig': { name: 'Müffelt', art: 'schlecht', warte: 1.05, wirkt: { laune: -1 }, wenn: [AN, k => lumpen(k.s, x => x.m)], sprueche: { hildegard: ['Das hing nicht auf der Leine. Das merkt man.'], ramona: ['Lüften. Nicht dich. Das Hemd.'] } },
};
const unten = (id, at, x) => ({ id: `zimmer-${id}`, karte: 'out', at, ohneMerk: true, ...x });
export const punkte = [
  { id: 'zimmer-leine', ort: '@zimmer', at: [4, 23.6], name: 'Wäscheleine', zeichen: 'hand', klein: true, ohneMerk: true, rede: PFLEGE },
  { id: 'zimmer-waeschepaket', ort: '@zimmer', at: [2.6, 21.7], name: 'Wäschepaket', zeichen: 'hand', zeichne: { form: 'koffer', farbe: '#D9C3A0' }, wenn: k => wo(k.s, 'paket').length > 0, ohneMerk: true, rede: [{ sagt: 'Braunes Papier, Schnur, ein Zettel: „3102“. Darunter durchgestrichen: „3012“.', wahl: [{ text: 'Aufmachen', wirkung: OEFFNE, sagt: zt }, { text: 'Später' }] }] },
  unten('leine-unten', /* unter dem eigenen Fenster (bild/fassaden.js) */ [76, 112.5], { name: 'Eure Wäscheleine', zeichen: 'lupe', klein: true, wenn: k => aufLeine(k.s).length > 0, rede: PFLEGE }),
  unten('beet', [74.2, 122.2], { name: 'Wäsche im Beet', zeichen: 'lupe', wenn: k => imBeet(k.s).length > 0, tun: { wirkung: finde, sagt: zt } }),
];

// ---------- An der Figur (welt.js anFigur, Mitte 0/0): dunkler und tropfend, Sandkörner, der Fleck in seiner Farbe, darüber Handtuch oder Serviette ----------
const FLAECHE = { oben: [[-13, 10, 26, 5]], beine: [[-8, 13, 6, 7], [2, 13, 6, 7]], fuss: [[-9, 21, 7, 3], [2, 21, 7, 3]] };
export function maleStoff(g, s, wer, t) {
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, leib = leibVon(s, wer), h = hashStr(wer);
  let tropft = leib.werte.nass >= NASS;
  for (const p of PLAETZE) {
    const x = leib.an[p] && stoffe(s)[vonWem(s, wer, leib.an[p])];
    if (!x) continue;
    if (x.n >= NASS) { tropft = true; for (const [a, b, w, hh] of FLAECHE[p]) R('rgba(14,34,70,.42)', a, b, w, hh); }
    if (x.s >= SAND) for (let i = 0; i < 8; i++) { const [a, b, w, hh] = FLAECHE[p][i % FLAECHE[p].length]; R(i % 2 ? '#F7E7B8' : '#C99B4E', a + (h >> i) % (w - 1), b + (h >> (i + 5)) % (hh - 1), 2, 1.5); }
    if (x.f && !x.d) { const y = p === 'oben' ? 7 : 13, a = p === 'oben' ? -9 : -7; R(FLECK[x.f].farbe, a, y + 1, 6, 3); R(FLECK[x.f].farbe, a + 1, y, 3, 5); R(FLECK[x.f].farbe, a + 7, y + 3, 2, 2); }
    if (x.d === 'tuch') { R('#1E2A22', -14, 6, 10, 14); R('#3F8EF5', -13, 7, 8, 12); R('#FFFFFF', -13, 15, 8, 2); }
    if (x.d === 'serviette') { R('#1E2A22', -7, 7, 13, 13); R('#FFFFFF', -6, 8, 11, 11); R('#D8D2C4', -1, 9, 1, 9); }
  }
  if (tropft) for (let i = 0; i < 3; i++) { const q = (t / 900 + i * 0.37 + (h % 10) / 10) % 1; R('#8FD0F0', -10 + i * 9, Math.round(14 + q * 12), 2, 3); }
}
