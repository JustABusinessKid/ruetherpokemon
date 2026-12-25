// Ibiza-Welt, Paket „liegen“: der Sonnenschirm an der eigenen Liege. Auf, zu, zu sich drehen (dann brennt der Nachbar und merkt es sich), dem Nachbarn Schatten geben
// (dann passt er auf die Liege auf), beim Poolboy einen holen. Gezeichnet und nach der Uhr auf- und zugemacht wird in ../bild/schirme.js.
// Spielstand (pakete.liegen): sr = { 's<Nr des Schirms>' | '<Liege>': [was, bis, Liege] } mit was = auf | zu | dreh (Schatten fällt auf Liege) | fort (weggeflogen) |
// neu (steht an der Liege, vom Poolboy) · sn = [Liege des Nachbarn, Tag, genommen | gegeben, Stufe, eigene Liege, seit wann (ms)] | null
import { MIN_MS, TAG1, istGemalt, wirke } from '../kern.js';
import { TAG_MS } from '../uhr.js';
import { ALLE, schirmBei as schirmAn, nachPlan, uebernimm } from '../bild/schirme.js';
import { P, belegt, sag, fl, flPlus, spots, buch } from './hilfe.js';
import { eigene, liegeInfo } from './liegen.js'; // liest umgekehrt von hier (beides Funktionen, also schon beim Laden da)

const ABEND = 1170, ROT = 870; // 19:30: Der Poolboy klappt zu, dann gilt wieder die Uhr · 14:30: Der Nachbar ist durch
const ort = key => { const [o, p, n] = key.split(':'); return spots(o, p)[+n]; }, um = (k, min) => k.l.ms + (min - k.l.min) * MIN_MS;
const gilt = (k, id) => { const e = P(k).sr[id]; return e?.[1] > k.l.ms ? e : null; };
const setze = (k, id, was, liege, bis = Math.max(um(k, ABEND), k.l.ms + 60 * MIN_MS)) => { if (was) P(k).sr[id] = [was, bis, liege]; else delete P(k).sr[id]; uebernimm(k.s, k.l.ms); };
const vomPoolboy = id => id.includes(':'), zurueck = (k, id, was = 'neu') => setze(k, id, vomPoolboy(id) && was, id); // unverstellt: der gebrachte bleibt stehen, sonst gilt die Uhr
export const schirmSteht = key => { const p = ort(key); return !!p && !!schirmAn(p[0], p[1]); };
// Der Schirm, der zu dieser Liege gehört: { q, da: false = weggeflogen } | null
function eigener(k, key) { const p = ort(key), q = p && schirmAn(p[0], p[1]); return q ? { q, e: gilt(k, q.id), da: gilt(k, q.id)?.[0] !== 'fort' } : null; }
const auf = (k, q) => { const e = gilt(k, q.id); return e ? e[0] !== 'zu' && e[0] !== 'fort' : nachPlan(k.l, q); };
export const gedreht = (k, key) => Object.entries(P(k).sr).find(([, e]) => e[0] === 'dreh' && e[2] === key && e[1] > k.l.ms)?.[0] || null;
// Liegt diese Liege gerade im Schatten eines offenen Schirms? (Tagesbetten haben ein Dach)
const brennt = (k, n, key) => { if (n && !P(k).sn) { P(k).sn = [n, k.l.tag, 'genommen', 0, key, k.l.ms]; wirke({ zaehle: 'liegen-schatten-genommen' }, k); } }; // ab jetzt liegt der Nachbar in der Sonne
export function schatten(k, key) {
  if (key.split(':')[1] === 'tagesbett' || gedreht(k, key)) return true;
  const E = eigener(k, key);
  return !!E && E.e?.[0] !== 'dreh' && auf(k, E.q);
}
const schirmDa = (k, key) => schatten(k, key) || !!eigener(k, key)?.da; // steht hier einer, offen oder zu?
export const schirmHaelt = (k, key) => schatten(k, key) || (schirmDa(k, key) && (k.l.wind?.st ?? 0) < 3); // und lässt er sich jetzt aufspannen?
const frieden = (k, key) => { if (P(k).sn?.[4] === key && !P(k).sn[3]) P(k).sn = null; }; // bevor der Nachbar rot war: vergessen
export function spannAuf(k, key) { // bei Sturm verliert man ihn dabei
  if (schatten(k, key)) return true;
  const E = eigener(k, key);
  if (!E?.da) return false;
  if ((k.l.wind?.st ?? 0) >= 3) { fliegt(k, E.q.id, key); return false; }
  setze(k, E.q.id, 'auf', key); frieden(k, key);
  return true;
}
function fliegt(k, id, key) {
  const I = liegeInfo(key), text = `Der Schirm an deiner Liege ${I.wo} ist weggeflogen. Der Poolboy hat ihm nachgesehen, dann dir.`;
  if (vomPoolboy(id)) setze(k, id); else setze(k, id, 'fort', key, um(k, TAG1) + TAG_MS); // fehlt noch den ganzen nächsten Tag
  sag(k, text); buch(k, text);
  wirke({ laune: -3, zaehle: 'liegen-schirm-fort', flag: { 'liegen-abt-poolboy': '-1' }, effekt: { art: 'ruft', ort: I.ort, platz: I.platz, i: I.nr, text: 'Flapp. Flapp. Weg.' } }, k);
}
// Wer liegt außer uns unter diesem Schirm (nur Leute der Kulisse)? → Liege | null
function nachbar(k, q, key) {
  const [o, p] = key.split(':'), m = ort(key);
  let best = null, bd = 9;
  spots(o, p).forEach((s, i) => { const d = Math.hypot(s[0] - m[0], s[1] - m[1]); if (`${o}:${p}:${i}` !== key && d < bd && Math.hypot(s[0] - q.x, s[1] - q.y) < 0.8 && istGemalt(o, s, k)) { bd = d; best = `${o}:${p}:${i}`; } });
  return best;
}
// Der Schirm, den man zu sich drehen kann: der eigene, sonst ein offener in Reichweite, unter dem gerade jemand liegt
function drehbar(k, key) {
  const E = eigener(k, key), p = ort(key);
  if (!p || gedreht(k, key)) return null;
  if (E) return E.da && auf(k, E.q) && (E.e?.[0] === 'dreh' || nachbar(k, E.q, key)) ? E.q : null;
  return ALLE.filter(q => Math.hypot(q.x - p[0], q.y - p[1]) < 3 && auf(k, q) && nachbar(k, q, key)).sort((a, b) => Math.hypot(a.x - p[0], a.y - p[1]) - Math.hypot(b.x - p[0], b.y - p[1]))[0] || null;
}
const lage = (k, key) => {
  const E = eigener(k, key), n = P(k).sn;
  if (gedreht(k, key)) return n?.[2] === 'genommen' && n[4] === key && k.l.wetter.schoen && istGemalt(liegeInfo(n[0]).ort, ort(n[0]), k) ? 'Der Schirm steht zu dir. Nebenan liegt jemand in der Sonne und rechnet.' : 'Der Schirm steht zu dir. Schatten von Kopf bis Knöchel.';
  if (E && !E.da) return 'Hier stand ein Schirm. Er ist jetzt Treibgut.';
  if (!E) return drehbar(k, key) ? 'Du hast keinen Schirm. Der Nachbar hat einen, und er dreht sich.' : 'Hier steht kein Schirm. Nur ein Loch, in dem einer stecken könnte.';
  if (E.e?.[0] === 'dreh') return 'Der Schirm steht zum Nachbarn. Du liegst daneben.';
  return auf(k, E.q) ? 'Der Schirm ist offen. Er knarrt, sobald man ihn ansieht.' : k.l.wetter.regen ? 'Der Schirm ist zu. Bei Regen klappt der Poolboy alle zu, trocken bleibt der Stoff.' : (k.l.wind?.st ?? 0) >= 3 ? 'Der Schirm ist zugebunden. Bei dem Wind aus gutem Grund.' : k.l.min < 480 ? 'Der Schirm ist noch zu. Der Poolboy fängt am anderen Ende an.' : 'Der Schirm ist zu.';
};
const rueck = (k, key) => { const id = gedreht(k, key) || eigener(k, key)?.q.id; if (id) zurueck(k, id); frieden(k, key); };
// Sonne an diese Liege: den eigenen Schirm zubinden, den vom Nachbarn zurückdrehen. Lag der auch darunter, merkt er es
export function klappZu(k, key) {
  const E = eigener(k, key), id = gedreht(k, key), w = k.l.wetter;
  if (id && id !== E?.q.id) { rueck(k, key); return 'Der Schirm steht wieder beim Nachbarn.'; }
  if (!E) return '';
  const n = nachbar(k, E.q, key);
  setze(k, E.q.id, 'zu', key); brennt(k, n, key);
  return n ? `Band drum. Der Nachbar lag auch darunter. Er ${w.schoen ? 'setzt die Sonnenbrille auf' : 'sieht nach oben'}, sehr langsam.` : w.regen ? 'Band drum. Jetzt regnet es auch auf dich.' : w.schoen && k.l.min < 1170 ? 'Band drum. Jetzt scheint sie auch auf dich.' : 'Band drum.';
}
// Warum ein Schirm an der Liege gerade keinen Schatten gibt (Text der Liege), '' = da steht keiner
export const schirmWort = (k, key) => { const E = eigener(k, key); return !E ? '' : !E.da ? 'der Schirm ist weggeflogen' : E.e?.[0] === 'dreh' ? 'der Schirm zeigt zum Nachbarn' : 'der Schirm ist zu'; };
let antwort = ''; // was der Schirm dazu sagt: steht erst nach der Wirkung fest
export function schirmRede(o, p) { // eigener Eintrag im Gespräch an der Liege
  const key = k => `${o}:${p}:${k.f.nr}`, E = k => eigener(k, key(k)), W = f => k => f(k, key(k)), zugeteilt = k => !gedreht(k, key(k)) && E(k)?.e?.[0] !== 'dreh';
  const tu = f => ({ wirkung: k => { antwort = f(k, key(k)) || ''; }, sagt: () => antwort, weiter: 'schirm' });
  return { id: 'schirm', nur: true, sagt: W(lage), wahl: [
    { text: 'Aufmachen', wenn: k => !!E(k)?.da && zugeteilt(k) && !auf(k, E(k).q), ...tu((k, l) => (spannAuf(k, l) ? k.l.wetter.regen ? 'Knarz. Der einzige trockene Fleck weit und breit, und er gehört dir.' : k.l.min < 435 ? 'Knarz. Um diese Zeit ist es der einzige.' : 'Knarz.' : '')) },
    { text: 'Zumachen und zubinden', wenn: k => !!E(k)?.da && zugeteilt(k) && auf(k, E(k).q), ...tu(klappZu) },
    { text: 'Den Schirm zu dir drehen', wenn: k => !!drehbar(k, key(k)), ...tu((k, l) => {
      const q = drehbar(k, l), n = nachbar(k, q, l);
      setze(k, q.id, 'dreh', l);
      if (P(k).sn?.[2] === 'gegeben') P(k).sn = null;
      brennt(k, n, l); wirke({ laune: 3 }, k);
      return n ? 'Eine Vierteldrehung.' : 'Eine Vierteldrehung, bis zu den Füßen.';
    }) },
    { text: 'Dem Nachbarn den Schatten geben', wenn: k => { const e = E(k); return !!e?.da && zugeteilt(k) && auf(k, e.q) && !!nachbar(k, e.q, key(k)); }, dauert: 2, ...tu((k, l) => {
      const q = eigener(k, l).q, n = nachbar(k, q, l);
      setze(k, q.id, 'dreh', n); P(k).sn = [n, k.l.tag, 'gegeben', 0, l];
      wirke({ laune: 2, zaehle: 'nett' }, k);
      return 'Er nickt mit geschlossenen Augen. „Ich hab ein Auge auf Ihre Liege.“ Welches, sagt er nicht.';
    }) },
    { text: 'Zurückdrehen', wenn: k => !zugeteilt(k), ...tu((k, l) => { rueck(k, l); return 'Der Fuß hat einen Kreis in den Boden gekratzt.'; }) },
    { text: 'Den Poolboy um einen Schirm bitten (200 Sats)', wenn: k => !schirmDa(k, key(k)) && k.l.min >= 390 && k.l.min < 1080 && (k.l.wind?.st ?? 0) < 3, dauert: 5, kostet: { sats: 200 }, pleite: 'Ein Schirm kostet 200 Sats. Schatten allein gibt es nicht.', ...tu((k, l) => {
      const e = eigener(k, l);
      if (e) setze(k, e.q.id); else setze(k, l, 'neu', l);
      wirke({ komm: ['poolboy'], zaehle: 'liegen-schirm-neu' }, k);
      return 'Der Poolboy trägt einen Schirm quer durch alle Reihen. Alle sehen, zu wem.';
    }) },
    { text: 'So lassen' },
  ] };
}
export const schirmKnopf = { text: 'Zum Sonnenschirm greifen', weiter: 'schirm' };

// ---------- Der Nachbar ----------
const versoehnt = k => { P(k).sn[3] = 2; };
const REDE = [{ sagt: k => (fl(k, 'liegen-nachbar-rot') > 1 ? '„Ah. Sie. Ich habe eine Farbtabelle dabei. Heute bin ich bei Hummer, Stufe drei.“' : '„Links Mensch, rechts Hummer. Raten Sie, auf welcher Seite heute früh noch ein Schirm stand.“'), wahl: [
  { text: 'Ihm den Schatten zurückgeben', wenn: k => !schatten(k, P(k).sn?.[0] || ''), sagt: '„Danke. Für den Rücken zu spät, für die Rache noch rechtzeitig.“ Er lässt sie bleiben.', wirkung: k => { versoehnt(k); rueck(k, P(k).sn[4]); wirke({ laune: 2 }, k); } },
  { text: 'Eincremen anbieten', wenn: { hat: 'zimmer-sonnencreme' }, zeige: 'immer', sperre: 'Keine Sonnencreme dabei.', dauert: 3, sagt: 'Er cremt sich ein. Es zischt nicht, aber man hat es erwartet.', wirkung: k => { versoehnt(k); wirke({ laune: 2, zaehle: 'nett' }, k); } },
  { text: 'Ein kaltes Dosenbier reichen', kostet: { dosenbier: 1 }, pleite: 'Kein Dosenbier dabei.', zeige: 'immer', sagt: 'Er kühlt damit erst die Schulter, dann sich. „Vergessen“, sagt er.', wirkung: k => { versoehnt(k); wirke({ laune: 3, zaehle: 'nett' }, k); } },
  { text: '„Die Sonne wandert halt.“', sagt: '„Ja“, sagt er. „Und morgen wandert Ihr Schirm.“', wirkung: { laune: 1 } }] }];
export const nachbarPunkt = ([o, p]) => ({ id: `liegen-nb-${p}-${o.replace('.', '-')}`, ort: o, platz: p, jede: true, name: 'Der Nachbar, halb rot', zeichen: 'flamme', klein: true, rede: REDE,
  wenn: k => { const n = P(k).sn; return !!n && n[2] === 'genommen' && n[3] === 1 && n[1] === k.l.tag && n[0] === `${o}:${p}:${k.f?.nr}` && istGemalt(o, spots(o, p)[k.f.nr], k); } });

export function minute(k) { // läuft vor der Hausordnung (liegen.js): Wer Schatten gibt, dessen Frist steht
  const p = P(k), { tag, min, ms, wetter } = k.l;
  uebernimm(k.s, ms);
  for (const [id, e] of Object.entries(p.sr)) {
    if (e[1] <= ms) setze(k, id);
    else if ((k.l.wind?.st ?? 0) >= 3 && ['auf', 'dreh', 'neu'].includes(e[0])) {
      if ([e[2], p.sn?.[4]].some(x => belegt(k, x))) { zurueck(k, id, 'zu'); sag(k, 'Eine Bö. Der Poolboy klappt deinen Schirm zu, bevor du mitfliegst.'); } else fliegt(k, id, e[2]);
    }
  }
  const n = p.sn;
  if (!n) return;
  const [dort, seit, was, stufe, mein, ab = 0] = n, I = liegeInfo(dort), nah = k.orte.has(I.ort); // Stufe: 0 läuft · 1 rot bzw. gerade weg · 2 versöhnt bzw. gemeldet
  if (was === 'gegeben') {
    if (tag !== seit || min >= 1080 || !(k.s.plaetze[mein] > ms)) { p.sn = null; return; }
    p.lg[mein] = ms;
    if (!nah) n[3] = 1; else if (stufe === 1) { n[3] = 2; wirke({ laune: 4, ruf: { personal: 1 }, sagt: 'Nebenan hat aufgepasst. „Zwei wollten Ihre Liege. Ich habe geschnarcht. Das wirkt.“', tagebuch: 'Dem Nachbarn Schatten gegeben. Er hat unsere Liege bewacht. Mit Schnarchen.' }, k); }
  } else if (!stufe && (tag > seit || schatten(k, dort))) p.sn = null; // rechtzeitig zurückgegeben oder über Nacht vergessen
  else if (!stufe && min >= ROT && ms - ab >= 60 * MIN_MS && wetter.schoen && istGemalt(I.ort, ort(dort), k)) { // erst wenn er da ist
    n[3] = 1; flPlus(k, 'liegen-nachbar-rot', 1);
    wirke({ tagebuch: 'Dem Nachbarn auf der Liege den Schatten genommen. Er ist seitdem halb rot. Die Hälfte zeigt auf uns.', ...(nah && { sagt: 'Nebenan wird jemand rot. Genau bis dahin, wo dein Schatten anfängt.', effekt: { art: 'ruft', ort: I.ort, platz: I.platz, i: I.nr, text: 'Au.' } }) }, k);
  } else if (tag > seit && (stufe === 2 || tag > seit + 2)) p.sn = null;
  else if (stufe === 1 && tag > seit && min >= 600 && min < 1020) { // am Tag danach dreht er unseren weg, sobald keiner darauf liegt
    const key = eigene(k).map(([x]) => x).find(x => { const E = eigener(k, x); return !belegt(k, x) && E?.da && !E.e && auf(k, E.q); });
    if (!key) return;
    const [o, a, i] = key.split(':'), m = ort(key), l = spots(o, a), j = l.map((s, y) => [Math.hypot(s[0] - m[0], s[1] - m[1]), y]).filter(x => x[1] !== +i).sort((x, y) => x[0] - y[0])[0]?.[1] ?? +i;
    setze(k, eigener(k, key).q.id, 'dreh', `${o}:${a}:${j}`); p.sn = null;
    wirke({ laune: -3, zaehle: 'liegen-schirm-rache', sagt: `Dein Schirm ${liegeInfo(key).wo} zeigt heute zur Nachbarliege. Von gestern grüßt jemand. Rot, aber zufrieden.`, tagebuch: 'Der Nachbar von gestern hat unseren Schirm weggedreht. Eine Vierteldrehung. Exakt unsere.' }, k);
  }
}
// Teil des Spielstands (index.js clean)
export const clean = r => ({
  sr: Object.fromEntries(Object.entries(r?.sr && typeof r.sr === 'object' ? r.sr : {}).filter(([id, e]) => (/^s\d{1,3}$/.test(id) || liegeInfo(id)) && Array.isArray(e) && ['auf', 'zu', 'dreh', 'fort', 'neu'].includes(e[0]) && Number.isFinite(e[1]) && liegeInfo(e[2])).slice(0, 40)),
  sn: Array.isArray(r?.sn) && liegeInfo(r.sn[0]) && Number.isFinite(r.sn[1]) && ['genommen', 'gegeben'].includes(r.sn[2]) && [0, 1, 2].includes(r.sn[3]) && liegeInfo(r.sn[4]) ? r.sn.slice(0, Number.isFinite(r.sn[5]) ? 6 : 5) : null,
});
export const SPRUECHE = [
  { wenn: { heute: { 'liegen-schatten-genommen': 1 } }, wer: 'christian', sagt: 'Schatten ist auch nur ein knappes Gut. Heute long.' },
  { wenn: { heute: { 'liegen-schirm-fort': 1 } }, wer: 'micha', sagt: 'Der Schirm hatte keine Schraube. Alles ohne Schraube fliegt.' },
  { wenn: { zeit: ['07:15', '07:55'], ort: 'kind:pool', wetter: 'schoen' }, wer: 'hildegard', sagt: 'Da gehen sie auf, einer nach dem anderen. Wie Vater mit der Zeitung.' },
];
