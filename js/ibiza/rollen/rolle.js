// Ibiza-Welt, Paket „rollen“: die Rolle selbst. Wer Dienstkleidung trägt, wird für echt gehalten, und wie sehr, steht als Glaubwürdigkeit je Rolle
// und Tag da (0 bis 100). Hier: was es an Rollen gibt, wer wie gut passt, was die Zahl hebt und senkt, das Auffliegen, der Lohn und die eigene Schicht.
// Eigener Teil im Spielstand (k.s.pakete.rollen): heute g (Glaubwürdigkeit), wer (wer die Rolle heute spielt), gut (gute Antworten), min (Minuten am
// Arbeitsplatz), e (wie oft ein Echo schon fiel) · bleibend best, aus (Tag, an dem sie aufflog), auf (wie oft), a (Anliegen: Tag), f (Folge: [Tag, Wert]),
// deckt (Kollege hält dicht), monat, schicht, m (Beanstandungen auf dem Klemmbrett), insp (Inspektion, siehe inspektor.js).
import { traegt, nimm, wirke, als, ziele, leibVon, rufname, minuten, gilt, aktivVon } from '../kern.js';
import { RUETHERS } from '../../data.js';
import { GEDULDET } from '../entdecken/hilfen.js';

export const R = n => `rollen-${n}`, B = n => `ibiza-welt/rollen/${n}`, GLAUBE = R('glaube');
export const satz = (k, text) => k.meld.push({ art: 'text', text });
const POOL = ['tag:pool', 'kind:strand'];
// kann: wie gut der Rüther passt (0..1) · orte: Arbeitsplatz · gebiet: Personalbereich, der offensteht · falsch: was die Verkleidung verdirbt · schicht: [Ort, von, bis]
export const ROLLEN = {
  koch: { name: 'Koch', ruf: 'Chef', kleid: 'Kochmütze', kann: { hildegard: 0.9, ramona: 0.5, christian: 0.4, micha: 0.4, viktor: 0.35 }, orte: ['kind:restaurant', 'kind:buffet', 'personal.kueche'], wo: 'la-sal', arbeit: 'in den Restaurants und in der Hotelküche',
    gebiet: ['personal.kueche', 'personal.spuelkueche', 'personal.lager', 'personal.anlieferung', 'personal.gang'], falsch: { eins: [{ traegt: { tag: 'badesachen' } }, { zustand: 'nass' }] }, falschText: 'Der Koch tropft auf den Herd.', schicht: ['la-sal', '12:00', '14:00'],
    dazu: 'Hildegard kocht seit fünfzig Jahren für Leute, die nicht gefragt haben.' },
  bademeister: { name: 'Bademeister', ruf: 'Bademeister', kleid: 'Aufsicht-Shirt', kann: { hildegard: 0.75, viktor: 0.6, ramona: 0.5, christian: 0.4, micha: 0.4 }, orte: POOL, wo: 'pool-palace', arbeit: 'an den Pools und am Strand',
    gebiet: ['personal.gang', 'personal.waescherei', 'personal.personalraum', 'wirtschaftshof'], falsch: { eins: [{ traegt: { tag: 'lange-hose' } }, { traegt: { tag: 'schick' } }] }, falschText: 'Ein Bademeister, fein angezogen. Da fragt sich mancher.', schicht: ['pool-palace', '10:00', '12:00'],
    dazu: 'Viktor sieht aus wie einer. Er geht nur nicht ins Wasser.' },
  arzt: { name: 'Arzt', ruf: 'Doktor', kleid: 'Arztkittel', kann: { christian: 0.7, hildegard: 0.6, viktor: 0.5, micha: 0.45, ramona: 0.3 }, orte: null, wo: 'pool-palace', arbeit: 'überall im Hotel',
    gebiet: ['personal.gang', 'personal.personalraum', 'personal.treppenhaus'], falsch: { eins: [{ traegt: { tag: 'badesachen' } }, { zustand: 'sonnenbrand' }] }, falschText: 'Der Arzt ist selbst krebsrot. Das spricht sich herum.', schicht: ['lobby-palace', '16:00', '18:00'],
    dazu: 'Christian redet wie ein Chefarzt: lange, und am Ende kostet es etwas.' },
  animateur: { name: 'Animateur', ruf: 'Animateur', kleid: 'grelles Shirt', kann: { ramona: 0.85, christian: 0.55, micha: 0.5, hildegard: 0.45, viktor: 0.15 }, orte: [...POOL, 'kind:sport', 'lobby-palace', 'the-stage', 'kids'], wo: 'pool-palace', arbeit: 'an den Pools, am Strand und in der Lobby',
    gebiet: ['personal.gang', 'personal.personalraum', 'lobby-palace.buehne', 'the-stage'], falsch: { eins: [{ zustand: 'mies' }, { zustand: 'verkatert' }] }, falschText: 'Ein Animateur mit diesem Gesicht. Zwei Kinder gehen freiwillig.', schicht: ['pool-palace', '15:00', '17:00'],
    dazu: 'Ramona macht alles mit, solange es nichts kostet. Viktor macht nichts mit.' },
  inspektor: { name: 'Hotelinspektor', ruf: 'Señor Inspektor', kleid: 'Klemmbrett', kann: { christian: 0.85, hildegard: 0.65, viktor: 0.5, ramona: 0.5, micha: 0.4 }, orte: null, wo: 'la-sal', arbeit: 'überall, wo etwas nicht stimmt',
    gebiet: ['personal.gang', 'personal.kueche', 'personal.spuelkueche', 'personal.lager', 'personal.anlieferung', 'personal.waescherei', 'personal.personalraum', 'personal.treppenhaus', 'wirtschaftshof', 'lieferhof', 'dach-lobby.lichthof', 'dach-lobby.glasdach', 'dach-lobby.klimageraete'],
    falsch: { eins: [{ traegt: { tag: 'badesachen' } }, { traegt: { tag: 'peinlich' } }] }, falschText: 'Ein Inspektor in diesem Aufzug. Der Page schreibt mit.',
    dazu: 'Christian war Vice President. Er beanstandet seit Jahren, nur bisher ohne Klemmbrett.' },
};
export const ALLE = Object.keys(ROLLEN), ding = r => R(r === 'inspektor' ? 'klemmbrett' : r), tag = r => `rolle-${r}`;

// ---------- eigener Teil ----------
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), fin = v => typeof v === 'number' && Number.isFinite(v), wen = v => RUETHERS.some(r => r.id === v), KENN = /^[a-z0-9-]{1,40}$/;
const map = (v, key, wert, n = 80) => Object.fromEntries(Object.entries(plain(v) ? v : {}).filter(([a]) => key(a)).slice(-n).map(([a, x]) => [a, wert(x)]).filter(([, x]) => x != null));
const rolle = a => ALLE.includes(a), zahl = x => (fin(x) ? Math.max(-1e7, Math.min(1e7, x)) : null);
export function clean(raw) {
  const r = plain(raw) ? raw : {}, S = r.schicht, M = r.monat, I = r.insp;
  return { ...Object.fromEntries(['g', 'gut', 'min', 'aus', 'auf', 'deckt'].map(x => [x, map(r[x], rolle, zahl)])), wer: map(r.wer, rolle, x => (wen(x) ? x : null)),
    best: map(r.best, rolle, x => (plain(x) && wen(x.p) && fin(x.n) ? { p: x.p, n: Math.round(x.n) } : null)), a: map(r.a, a => KENN.test(a), zahl), e: map(r.e, a => KENN.test(a), zahl),
    f: map(r.f, a => KENN.test(a), x => (Array.isArray(x) && fin(x[0]) && (fin(x[1]) || (typeof x[1] === 'string' && KENN.test(x[1]))) ? [x[0], x[1]] : null)), m: (Array.isArray(r.m) ? r.m : []).filter(x => typeof x === 'string' && KENN.test(x)).slice(0, 12),
    monat: plain(M) && wen(M.p) && rolle(M.r) && fin(M.tag) ? { p: M.p, r: M.r, tag: M.tag } : null,
    schicht: plain(S) && rolle(S.r) && ROLLEN[S.r].schicht && fin(S.tag) ? { r: S.r, tag: S.tag, da: zahl(S.da) || 0, ruf: zahl(S.ruf) || 0 } : null,
    insp: plain(I) && fin(I.n) ? { n: I.n, s: zahl(I.s) || 0, q: zahl(I.q) || 0, tag: zahl(I.tag) || 0, ende: typeof I.ende === 'string' && KENN.test(I.ende) ? I.ende : null } : null };
}
export const P = k => (k.s.pakete.rollen ||= clean());

// ---------- Wer spielt was ----------
const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
export const spielt = (s, p, r) => als(s, p, () => traegt(s, { tag: tag(r) }));
export const wer = (k, r) => ziele(k).find(p => spielt(k.s, p, r)) || null;                      // wer von denen, die gerade handeln, die Rolle trägt
export const aktiv = (k, r) => (P(k).aus[r] === k.l.tag ? null : wer(k, r));                      // … und noch nicht aufgeflogen ist
export const kann = (r, p) => ROLLEN[r].kann[p] ?? 0.4;
export const amPlatz = (k, r) => (ROLLEN[r].orte ? ROLLEN[r].orte.some(o => gilt({ ort: o }, k)) : !gilt({ ort: '@zimmer' }, k));
export const fuer = (k, p) => ({ ...k, fuer: [p] });                                              // die Wirkung trifft nur den, der die Rolle spielt
export const folge = (k, key, wert = null, ab = 0, bis = 1) => { const f = P(k).f[key], alt = f && k.l.tag - f[0]; return !!f && alt >= ab && alt <= bis && (wert == null || f[1] === wert); };
export const setzeFolge = (k, key, wert = 1) => { P(k).f[key] = [k.l.tag, wert]; };
const schichtHeute = k => (P(k).schicht?.tag === k.l.tag ? P(k).schicht : null);
const start = (k, r, p) => { const S = P(k); return clamp(25 + kann(r, p) * 45 - 10 * Math.min(3, S.auf[r] || 0) + (S.deckt[r] ? 10 : 0) + (schichtHeute(k)?.r === r ? 15 : 0)); };
const zeig = (k, p, n) => { if (Math.round(leibVon(k.s, p).werte[GLAUBE] || 0) !== n) wirke({ setze: { [GLAUBE]: n } }, fuer(k, p)); };

// Erstes Anlegen am Tag: Wie gut es losgeht, hängt daran, wer es trägt
export function antritt(k, r, p) {
  const S = P(k), O = ROLLEN[r];
  S.g[r] = start(k, r, p); S.wer[r] = p; S.gut[r] ||= 0; S.min[r] ||= 0; merkBest(k, r); zeig(k, p, S.g[r]);
  satz(k, `${rufname(p)} geht als ${O.name} durch. Glaubwürdigkeit ${S.g[r]} von 100. ${r === 'inspektor' ? 'Jetzt fehlen Beanstandungen: Wo etwas nicht stimmt, steht ein Zeichen.' : `Leute mit Anliegen: ${O.arbeit}.`}`);
}
const merkBest = (k, r) => { const S = P(k); if (S.g[r] > (S.best[r]?.n ?? 0)) S.best[r] = { p: S.wer[r], n: S.g[r] }; };
export function glaube(k, r, d, grund = '') {
  const S = P(k), p = aktiv(k, r);
  if (!p || !d) return;
  if (S.g[r] == null) antritt(k, r, p);
  S.g[r] = clamp(S.g[r] + d); merkBest(k, r); zeig(k, p, S.g[r]);
  satz(k, `${grund ? `${grund} ` : ''}Glaubwürdigkeit als ${ROLLEN[r].name}: ${S.g[r]} (${d > 0 ? '+' : '−'}${Math.abs(d)}).`);
  if (S.g[r] <= 0) auffliegen(k, r, p);
}

// ---------- Auffliegen ----------
// [so fängt es an, komischer Ausweg, Geschick dafür, geht gut, geht schief, wie man es wiedergutmacht, Satz danach]
const ENDE = {
  koch: ['Der Oberkellner hebt die Kochmütze an. Darunter ist Urlaub. „Wer sind Sie?“', 'Einen Löffel hinhalten: „Probieren Sie erst.“', 0.55, 'Er probiert. Er probiert noch einmal. „Sie sind kein Koch.“ Pause. „Gibt es davon mehr?“', 'Er probiert. Dann ruft er die Security.', 'Alles zugeben und Kartoffeln schälen', 'Zwei Säcke. Danach lacht die Küche mit euch und nicht mehr über euch.'],
  bademeister: ['Ein Kind fragt laut: „Warum kann der Bademeister nicht schwimmen?“ Es wird sehr still am Becken.', 'In die Pfeife blasen, bis alle vergessen, worum es ging', 0.5, 'Zwei Minuten Pfeifton. Alle stehen stramm. Danach fragt niemand mehr etwas.', 'Der Pfiff holt genau den, der euch sucht.', 'Alles zugeben und Liegen abspritzen', 'Hundertvierunddreißig Liegen. Die letzte glänzt. Man nickt euch zu.'],
  arzt: ['„Welche Fachrichtung eigentlich?“, fragt jemand. Es ist die einzige Frage, auf die ihr nicht vorbereitet wart.', '„Doktor der Volkswirtschaft.“', 0.6, '„Ach so.“ Sie nicken. Einer fragt nach seinem Bausparvertrag.', '„Volkswirtschaft?“ Der Verband wird wieder abgewickelt. Laut.', 'Alles zugeben und Mullbinden aufrollen', 'Vierzig Meter Mull. Die Praxis des Hotels war noch nie so ordentlich.'],
  animateur: ['Paco hat seine Leute durchgezählt. Einer ist zu viel. Er zeigt auf euch.', 'Eine Polonaise beginnen und hinten hinauslaufen', 0.55, 'Vorn tanzen dreißig Leute. Hinten fehlt einer. Niemand merkt es.', 'Es schließt sich niemand an. Eine Polonaise mit einer Person ist Weglaufen.', 'Alles zugeben und hundert Luftballons aufpusten', 'Hundert Ballons. Danach ist euch schwindlig, aber man ist euch nicht mehr böse.'],
  inspektor: ['Jemand hat beim Amt angerufen. Beim echten. „Einen Kollegen mit diesem Klemmbrett kennt man dort nicht.“', '„Das war der Test. Sie haben bestanden.“', 0.4, 'Stille. Dann Applaus. Sie haben bestanden und wissen nicht, was.', '„Das war KEIN Test“, sagt jemand, der es wissen muss.', 'Alles zugeben und die Beanstandungen selbst beheben', 'Eine Nudel, eine Palme, eine Uhr. Zwei Stunden Arbeit, null Sterne.'],
};
const verbrannt = (k, r) => { const S = P(k); return S.aus[r] === k.l.tag; };
const tragen = (k, r) => (k.alle?.length ? k.alle : ziele(k)).filter(p => spielt(k.s, p, r));
// Wer rennt, wird gejagt; wer gefasst wird, verliert die Verkleidung (sie hängt wieder, wo sie war)
const flucht = r => [{ wirkung: { tat: { was: `Als ${ROLLEN[r].name} ausgegeben`, schwere: r === 'inspektor' ? 25 : 12, zeuge: true } } },
  { wirkung: { jagd: { von: r === 'inspektor' ? [R('salgado'), 'security', 'personal'] : ['security', 'personal'], n: 2, sek: 8, ruft: `Das ist gar kein ${ROLLEN[r].name}!`, grund: `Falscher ${ROLLEN[r].name}`,
    entkommen: { laune: 6, tagebuch: `Als ${ROLLEN[r].name} aufgeflogen und davongekommen. Morgen weiß es keiner mehr. Fast keiner.` },
    gefasst: k => { if (nimm(k.s, ding(r), 1)) satz(k, `${ROLLEN[r].kleid}: eingezogen. Sie hängt bald wieder da, wo sie herkam.`); wirke({ laune: -4, tagebuch: `Als falscher ${ROLLEN[r].name} erwischt worden.` }, k); } } } }];
const AUFRUHR = Object.fromEntries(ALLE.map(r => { const [an, witz, p, gut, schlecht, beichte, danach] = ENDE[r]; return [r, { id: R(`ende-${r}`), name: `Aufgeflogen: ${ROLLEN[r].name}`, bild: B(`i-${r === 'inspektor' ? 'klemmbrett' : r}`), rede: [{ sagt: an, wahl: [
  { text: 'Rennen!', wirkung: flucht(r), sagt: 'Links, rechts, irgendwohin.' },
  { text: witz, chance: { basis: p, kunst: 'bluff', zustand: { betrunken: -0.2, voll: -0.4 } }, gut: { sagt: gut, wirkung: { laune: 8, ruf: { personal: 1 }, zaehle: R('witz'), tagebuch: `Als ${ROLLEN[r].name} aufgeflogen. Es war so komisch, dass keiner gerannt ist.` } }, schlecht: { sagt: schlecht, wirkung: flucht(r) } },
  { text: `${beichte} (40 Minuten)`, dauert: 40, sagt: danach, wirkung: { ruf: { personal: 3 }, erholung: -5, tagebuch: `Als ${ROLLEN[r].name} aufgeflogen, zugegeben, mitgeholfen. Jetzt kennt man uns mit Namen.` } }] }] }]; }));
// deckt[r] = Nummer des Kollegen + 1 (KOLLEGEN in kollegen.js hat dieselbe Reihenfolge)
export const NAMEN = ['Doña Carmen', 'der Oberkellner', 'Marlon', 'der Poolboy', 'Doctora Vidal', 'Paco'], gedeckt = (k, r) => NAMEN[P(k).deckt[r] - 1] || 'jemand vom Haus';
export function auffliegen(k, r, p = wer(k, r)) {
  const S = P(k);
  if (S.deckt[r]) { const wen = gedeckt(k, r); delete S.deckt[r]; S.g[r] = 38; zeig(k, p, 38); return satz(k, `Es wird eng. Da sagt einer vom Haus: „Lasst den. Der gehört zu mir.“ Das war ${wen}. Einmal, nicht zweimal.`); }
  S.aus[r] = k.l.tag; S.auf[r] = (S.auf[r] || 0) + 1; S.g[r] = 0;
  for (const q of tragen(k, r)) zeig(k, q, 0);
  wirke({ zaehle: R('aufgeflogen'), tun: { frei: true, gleich: true, rede: AUFRUHR[r] } }, k);
}

// ---------- Lohn: Trinkgeld, Mitarbeiter des Monats, eigene Schicht ----------
export function gelungen(k, r) { // nach jeder guten Antwort
  const S = P(k), p = aktiv(k, r); if (!p) return;
  S.gut[r] = (S.gut[r] || 0) + 1;
  if (S.gut[r] % 3 === 0) { satz(k, 'Trinkgeld. Man steckt es dem Personal diskret zu. Das seid ihr.'); wirke({ sats: 300, ruf: { personal: 1 } }, k); }
  monat(k, r, p);
}
export const MONAT = { min: 90, gut: 4, g: 60 };
function monat(k, r, p) {
  const S = P(k);
  if (r === 'inspektor' || S.monat?.tag === k.l.tag || S.g[r] < MONAT.g || (S.gut[r] || 0) < MONAT.gut || (S.min[r] || 0) < MONAT.min) return;
  S.monat = { p, r, tag: k.l.tag }; S.schicht = { r, tag: k.l.tag + 1, da: 0, ruf: 0 };
  wirke([{ wirkung: { sats: 1000, ruf: { personal: 4 }, laune: 10, zaehle: R('monat'), gib: { [R('dienstplan')]: 1 }, ton: 'win', effekt: { art: 'jubelt', gruppe: true, r: 5 } } }, { wirkung: { tagebuch: `${rufname(p)} ist Mitarbeiter des Monats. Als ${ROLLEN[r].name}. Wir arbeiten hier nicht.` } }], k);
  const [ort, von, bis] = ROLLEN[r].schicht;
  satz(k, `Mitarbeiter des Monats: ${rufname(p)}, ${ROLLEN[r].name}. Das Foto hängt in der Lobby. Und es gibt einen Dienstplan: morgen ${von} bis ${bis} Uhr, ${ORTSNAME[ort]}.`);
}
export const ORTSNAME = { 'la-sal': 'La Sal', 'pool-palace': 'Pool Palace', 'lobby-palace': 'Lobby Palace' };
export const schichtText = k => { const S = P(k).schicht; if (!S) return ''; const [ort, von, bis] = ROLLEN[S.r].schicht; return `${S.tag === k.l.tag ? 'Heute' : 'Morgen'} ${von} bis ${bis} Uhr, ${ORTSNAME[ort]}, als ${ROLLEN[S.r].name}.`; };
function schicht(k) {
  const S = P(k), D = S.schicht; if (!D || D.tag > k.l.tag) return;
  const [ort, von, bis] = ROLLEN[D.r].schicht, a = minuten(von), z = minuten(bis), m = k.l.min;
  if (D.tag === k.l.tag && m < z) {
    if (m >= a - 20 && !D.ruf) { D.ruf = 1; satz(k, `Dienstplan: Um ${von} Uhr beginnt die Schicht als ${ROLLEN[D.r].name}. ${ORTSNAME[ort]}. ${ROLLEN[D.r].kleid} nicht vergessen.`); k.s.flags['ziel-ort'] ||= ort; }
    if (m >= a && tragen(k, D.r).length && k.da?.(ort)) { D.da++; if (D.da === 30) satz(k, 'Eine halbe Stunde gearbeitet. Im Urlaub. Die Schicht zählt.'); }
    return;
  }
  S.schicht = null; nimm(k.s, R('dienstplan'), 1);
  if (D.da >= 30) { setzeFolge(k, 'schicht', 'da'); satz(k, 'Schichtende. Eine Lohntüte. Sie ist echt.'); wirke({ sats: 1200, ruf: { personal: 3 }, zaehle: R('schicht'), tagebuch: `Eine Schicht als ${ROLLEN[D.r].name} gearbeitet. Mit Lohntüte und Rückenschmerzen.` }, k); }
  else { setzeFolge(k, 'schicht', 'fehlt'); satz(k, `Die Schicht als ${ROLLEN[D.r].name} ist vorbei. Ihr wart nicht da. „Unentschuldigt“, steht jetzt am Brett.`); wirke({ ruf: { personal: -3 }, zaehle: R('gefehlt') }, k); }
}

// ---------- jede Urlaubsminute ----------
export function dulden(k, team, orte) { // Wer als echt gilt, darf in seinen Bereich, und wer mitläuft, gilt als Praktikant
  const S = P(k), r = ALLE.find(q => (S.g[q] ?? 0) >= 35 && !verbrannt(k, q) && team.some(p => spielt(k.s, p, q)) && ROLLEN[q].gebiet.some(o => orte.has(o)));
  if (!r) return;
  wirke({ zustand: { [GEDULDET]: 6 } }, { ...k, fuer: team });
  if (S.e[`gebiet-${r}`]) return;
  S.e[`gebiet-${r}`] = 1; satz(k, `Man nickt euch zu und arbeitet weiter. ${team.length > 1 ? 'Die anderen gehen als Praktikanten durch.' : `Ein ${ROLLEN[r].name} fällt hier nicht auf.`}`);
}
export function minute(k) {
  const S = P(k), m = Math.floor(k.l.min);
  for (const T of k.leute || [{ team: k.team, orte: k.orte }]) {
    const kt = { ...k, team: T.team, orte: T.orte, fuer: null };
    for (const p of T.team) {
      const an = ALLE.filter(r => spielt(k.s, p, r)), los = an.filter(r => !verbrannt(k, r));
      if (!los.length) { zeig(k, p, 0); continue; }
      for (const r of los) {
        const O = ROLLEN[r], kp = { ...kt, fuer: [p] };
        if (S.g[r] == null) antritt(kp, r, p);
        else if (S.wer[r] !== p) { S.wer[r] = p; glaube(kp, r, -15, `Vorhin war der ${O.name} noch jemand anders.`); }
        zeig(k, p, S.g[r]);
        const hier = als(k.s, p, () => amPlatz(kp, r));
        if (hier) S.min[r] = (S.min[r] || 0) + 1;
        if (m % 10 || !hier) continue;
        const z = aktivVon(k.s, p), falsch = als(k.s, p, () => gilt(O.falsch, kp));
        if (z.includes('voll') || z.includes('betrunken')) glaube(kp, r, -8, `Der ${O.name} schwankt.`);
        else if (falsch) glaube(kp, r, -5, O.falschText);
        else if (los.length > 1) glaube(kp, r, -5, `${los.map(q => ROLLEN[q].name).join(' und ')} in einer Person. Das fällt auf.`);
        else if (S.g[r] < 60) { S.g[r]++; merkBest(k, r); } // wer eine Weile nicht auffällt, gehört irgendwann dazu
        if (!verbrannt(k, r)) monat(kp, r, p);
      }
    }
    dulden(kt, T.team, T.orte);
  }
  schicht(k);
}
export const ort = k => dulden(k, k.team.length ? k.team : [k.s.wer], k.orte);
export function neuerTag(k) { const S = P(k); for (const x of ['g', 'wer', 'gut', 'min', 'e']) S[x] = {}; for (const p of k.alle?.length ? k.alle : ziele(k)) zeig(k, p, 0); if (S.schicht?.tag === k.l.tag) satz(k, `Auf dem Dienstplan steht etwas. ${schichtText(k)}`); }

// ---------- sichtbar: Größe und Zustände ----------
const TRAEGT = { eins: ALLE.map(r => ({ traegt: { tag: tag(r) } })) };
export const groessen = { [GLAUBE]: { name: 'Glaubwürdigkeit', start: 0, morgen: 0, leib: true } };
export const zustaende = {
  [R('sitzt')]: { name: 'Für echt gehalten', art: 'gut', wenn: { alle: [TRAEGT, { wert: { [GLAUBE]: 65 } }] }, erklaert: 'Für echt gehalten. Die Verkleidung sitzt, das Personal grüßt. Gute Antworten halten das so.' },
  [R('geht')]: { name: 'Geht als echt durch', art: '', wenn: { alle: [TRAEGT, { wert: { [GLAUBE]: { ab: 35, bis: 64.9 } } }] }, erklaert: 'Geht als echt durch. Wer etwas will, spricht dich an. Der Personalbereich der Rolle steht offen.' },
  [R('wackelt')]: { name: 'Rolle wackelt', art: 'schlecht', wenn: { alle: [TRAEGT, { wert: { [GLAUBE]: { ab: 1, bis: 34.9 } } }] }, erklaert: 'Die Rolle wackelt. Bei null fliegst du auf. Gute Antworten helfen, Drinks und falsche Kleidung schaden. Ausziehen beendet es.' },
};
