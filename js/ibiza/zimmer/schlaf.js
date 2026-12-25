// Ibiza-Welt, Paket „zimmer“: Müdigkeit und eine Nacht, die zählt.
// Müde wird jeder für sich (Größe zimmer-muede, 4 je Urlaubsstunde): Wer im Bett war, merkt bis elf Uhr abends nichts davon. Wo und wie lange man geschlafen
// hat, entscheidet über Erholung und Müdigkeit am Morgen (NACHT); mit Schlafmangel fallen die Augen schon am Nachmittag zu. Übernachten geht auch am Strand,
// auf der Liege und auf dem Sofa in der Halle: Man wacht dort auf. Wer müde liegt oder sitzt, nickt ein (Haken on.ruhe, kern.js aktTakt), bis ihn einer weckt.
import { REG, MIN_MS, TAG1, wirke, gilt, beende, aktivVon, rnd, hashStr, stellen, rufname } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';
import { schattenVon } from '../strand/haut.js';
import { P, sag, imZimmer } from './gemein.js';

const MUEDE = 'zimmer-muede', MANGEL = 'zimmer-schlafmangel', NICK = 'zimmer-eingenickt';
const und = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l.at(-1)}` : l[0] || '');
const namen = l => und(l.map(rufname));
const tagesding = (k, l, salz) => l[Math.floor(rnd(k.l.tag, salz) * l.length)]; // jeden Urlaubstag ein anderes, für beide Spieler dasselbe

// ---------- Die Nacht ----------
// ruhe: Erholung am Morgen (basis.js) · guete: was eine Stunde Schlaf dort gegen die Müdigkeit hilft · neben: was in dieser Nacht noch war
const NACHT = {
  bett: { ruhe: 40, guete: 1 },
  strand: { ruhe: 20, guete: 0.62, eintrag: 'zimmer-n-strand', buch: 'Im Sand geschlafen. Um halb sechs hat die Strandreinigung gehupt.', wirkung: { zustand: { 'strand-paniert': 180, 'zimmer-vorallen': 120 }, komm: ['strandreinigung'] }, neben: [
    { laune: -4, tagebuch: 'Mücken. Siebzehn Stiche, im Halbschlaf gezählt.' }, { nass: 45, tagebuch: 'Gegen vier kam das Meer vorbei. Bis an die Knie.' },
    { laune: 3, tagebuch: 'Eine Möwe hat auf dem Bauch geschlafen. Sie wirkte erholter.' }, { gib: { dosenbier: 1 }, tagebuch: 'Mit einem Dosenbier im Arm aufgewacht. Es ist noch zu.' }] },
  liege: { ruhe: 27, guete: 0.7, eintrag: 'zimmer-n-liege', buch: 'Auf der Liege geschlafen. Sie gehört euch noch bis zehn.', wirkung: { zustand: { 'zimmer-vorallen': 120 } }, neben: [
    { nass: 45, tagebuch: 'Um drei lief der Rasensprenger. Bis vier.' }, { erholung: 5, tagebuch: 'Eine Katze lag auf den Füßen. Es war ihre Liege.' },
    { laune: -3, tagebuch: 'Der Nachtwächter hat dreimal geleuchtet und dreimal geseufzt.' }] },
  halle: { ruhe: 18, guete: 0.6, eintrag: 'zimmer-n-halle', buch: 'Auf dem Sofa in der Halle geschlafen. Der Portier hat nichts gesehen. Sehr deutlich.', wirkung: { zustand: { 'zimmer-vorallen': 120 }, ruf: { personal: -1 } }, neben: [
    { laune: -4, tagebuch: 'Um vier wurde gesaugt. Der Teppich, das Sofa und ein Ärmel.' }, { laune: -2, tagebuch: 'Um fünf kam ein Reisebus und hat sich hinten angestellt. An euch.' },
    { erholung: 6, laune: 3, tagebuch: 'Jemand hat eine Decke hingelegt. Keiner gibt es zu.' }] },
  durch: { ruhe: 0, guete: 0, eintrag: 'zimmer-n-durch', buch: 'Durchgemacht. Um halb sechs war einfach wieder Morgen.', wirkung: { laune: 6, zaehle: 'zimmer-durchgemacht' } },
};
export const ARTEN = Object.keys(NACHT);
// Seit wann die Gruppe ununterbrochen wach ist. Nur örtlich: Wer um Mitternacht erst dazukommt oder die Seite zu hat, hat nicht durchgemacht
const WACH = new WeakMap(), LANG = 120;
export const bucheNacht = (k, art) => { P(k).nacht = { tag: k.l.tag, art, von: Math.floor(k.l.min) }; };
// Draußen übernachten: aufgewacht wird um halb sechs, und zwar dort. liegt = { ort, platz } für das Bild beim Aufwachen
export const uebernachte = (k, art, liegt = {}, vorher = null) => wirke({ schlafe: { um: '05:30', liegt: { haltung: 'liegt', ...liegt }, vorher: k => { bucheNacht(k, art); vorher?.(k); } } }, k);

// Vorschlaf: Merker nachts-vorschlaf = '<tag>:<minuten>' → Stunden für die Nacht dieses Tages
const vorschlaf = (k, abend) => { const [t, min] = String(k.s.flags['nachts-vorschlaf'] || '').split(':').map(Number); return t === abend ? min / 60 : 0; };
// Regel der Nacht, vor dem Morgen der Größen: Was war das für eine Nacht? Ohne Buchung und ohne lange wach gewesen zu sein: eine wie im Bett
function werteNacht(k) {
  const p = P(k), l = k.l, abend = l.tag - 1, w = WACH.get(k.s), lang = w?.tag === abend && w.min - w.ab >= LANG;
  const vor = vorschlaf(k, abend); // Stunden, die der Wecker mitten in der Nacht beendet hat (nachts/geraedert.js)
  let N = p.nacht?.tag === abend ? p.nacht : null;
  if (!N && (lang || vor) && w && l.ms - w.ms < 5 * MIN_MS) N = { tag: abend, art: 'durch', von: TAG1 };
  if (N) { const A = NACHT[N.art], h = (1440 - (lang ? N.von : Math.min(N.von, 1320)) + l.min) / 60; Object.assign(N, { ruhe: Math.round(Math.min(40, A.ruhe * Math.min(1, h / 6) + 40 * vor / 6)), muede: Math.round(Math.max(0, Math.min(48, (7 - h * A.guete - vor) * 14))) }); }
  if (N) p.nacht = N; else delete p.nacht;
}
const TRAUM = [z => `Geträumt: ${z} Nur waren alle Möwen.`, z => `Im Traum noch einmal: ${z} Hildegard hat dazu Brötchen verteilt.`, z => `Geträumt: ${z} Rückwärts, und am Ende stand man wieder in der Schlange.`, z => `Traum: ${z} Dann stand der Kurs bei einer Million, und es war halb sechs.`];
function traum(k) { // aus dem Tagebuch von gestern; mit Kater wird es ein schlechter
  const l = k.s.buch.filter(e => e.tag === k.l.tag - 1 && e.text.length < 85 && /[.!?]$/.test(e.text) && !/raum|chlaf|Bett|^[^.„]{0,40}: /.test(e.text)), z = l.length && tagesding(k, l, 4711).text, schwer = k.s.werte.kater >= 30;
  if (z) wirke({ laune: schwer ? -3 : 3, tagebuch: schwer ? `Schlecht geträumt: ${z} Immer wieder. Mit Musik.` : tagesding(k, TRAUM, 4712)(z) }, k);
}
export function tag(k) {
  const N = P(k).nacht, A = N?.tag === k.l.tag - 1 && NACHT[N.art];
  if (!A) return;
  const vor = vorschlaf(k, k.l.tag - 1) >= 1 && N.art === 'durch'; // vorher geschlafen und dann mit dem Wecker aufgestanden: Das ist nicht durchgemacht
  if (N.muede >= 15) wirke({ zustand: { [MANGEL]: 1410 } }, k);
  if (N.art === 'bett') {
    if (N.von <= 1260) wirke({ zustand: { 'weltlauf-ausgeruht': 240 }, sammle: { 'zimmer-naechte': 'zimmer-n-frueh' } }, k);
    else if (N.muede >= 15) wirke({ tagebuch: 'Zu kurz geschlafen. Der Wecker hielt es für genug.' }, k);
  } else if (vor) wirke({ tagebuch: 'Die Nacht in zwei Hälften: erst geschlafen, dann unterwegs.', laune: 4 }, k);
  else wirke([{ wirkung: { sammle: { 'zimmer-naechte': A.eintrag } } }, { wirkung: { tagebuch: A.buch } }, { wirkung: A.wirkung }, ...(A.neben ? [{ wirkung: tagesding(k, A.neben, hashStr(N.art)) }] : [])], k);
  if (N.art === 'durch') { if (!vor || N.muede >= 15) wirke({ tun: { frei: true, gleich: true, rede: vor ? HALB : MORGEN } }, k); }
  else if (N.art !== 'bett' || rnd(k.l.tag, 51) < 0.6) traum(k);
}
const MORGEN = { name: 'Durchgemacht', ohneMerk: true, rede: [{ sagt: 'Halb sechs. Keiner war im Bett, und es ist schon wieder heute. Ab jetzt hält Kaffee kürzer, und Bier wirkt stärker. Eine Stunde Schlaf rettet den Tag.', wahl: [
  { text: 'Eine Stunde ins Bett', wirkung: [{ wirkung: { reise: '@zimmer' } }, { wirkung: { tun: { frei: true, aktivitaet: 'zimmer-nickerchen' } } }] }, { text: 'Erst den Sonnenaufgang ansehen', wenn: { wetter: 'klar' }, wirkung: { reise: 'rettungsturm' } }, { text: 'Weiter. Schlafen kann man zu Hause.', wirkung: { laune: 2 } }] }] };
const HALB = { ...MORGEN, name: 'Halbe Nacht', rede: [{ ...MORGEN.rede[0], sagt: 'Halb sechs, und ihr seid schon eine Weile auf. Ein paar Stunden Schlaf waren dabei, der Rest fehlt. Kaffee hält die Augen offen, ein Mittagsschlaf bringt den Tag zurück.' }] };
export function minute(k) {
  const l = k.l, w = WACH.get(k.s), ab = w?.tag === l.tag && l.min >= w.min && l.min - w.min < 6 ? w.ab : l.min;
  WACH.set(k.s, { tag: l.tag, ab, min: l.min, ms: l.ms });
  // Geschlafen wird nur in einer Aktivität: Nach dem Laden liegt keiner mehr, dann sind auch die Augen auf
  const auf = k.gerade ? (k.alle || k.team).filter(id => schlaeft(k, id) && !k.gerade().some(T => T.akt?.nick?.wer.includes(id))) : [];
  if (auf.length) beende({ ...k, fuer: auf }, NICK);
  if (l.min < 1425 || l.min - ab < LANG - 45 || imZimmer(k) || k.s.einmal['zimmer-spaet'] === l.tag) return;
  k.s.einmal['zimmer-spaet'] = l.tag;
  sag(k, `Um halb eins macht das Hotel zu. Schlafen geht im Bett${l.wetter.flut ? '' : l.wetter.regen ? ' oder in der Halle' : ', im Sand oder in der Halle'}. Sonst wird durchgemacht: Bis fünf könnt ihr überall herumlaufen, die Nacht gehört euch, der Morgen nicht. Oder kurz ins Bett, mit Wecker.`);
}

// ---------- Einnicken ----------
// Hier wird mit Absicht geschlafen: Das hilft am meisten, und keiner verschläft etwas
const TIEF = new Set(['zimmer-nickerchen', 'weltlauf-nickerchen', 'strand-saalschlaf', 'strand-gitterbett', 'entdecken-pommesschlaf']);
const ART = { liege: 'liegt', tagesbett: 'liegt', handtuch: 'liegt', bett: 'liegt', sitz: 'sitzt' };
const schlaeft = (k, wer) => aktivVon(k.s, wer).includes(NICK);
const imSchatten = (k, lauf) => { // Schirm über der Liege (merke: ihr Schlüssel), solange er offen ist, sonst: irgendwo, wo keine Sonne hinkommt
  const [ort, platz, nr] = String(lauf.merke || '').split(':'), sp = platz && stellen(ort, platz)[nr];
  return lauf.id === 'liegen-schatten' || platz === 'tagesbett' || (sp ? !!schattenVon(k.l, sp[0], sp[1]) : !gilt({ ort: ['kind:pool', 'kind:strand'] }, k));
};
// Eine Aktivität im Sitzen oder Liegen ist um: Sie macht wacher, oder jemand schläft dabei ein, und sie dauert länger. lauf.nick = { wer, ab, min }
export function ruhe(k, lauf) {
  if (lauf.nick) return wache(k, lauf);
  if (lauf.aus) return; // eben ist der Letzte aufgestanden: Danach schläft hier keiner mehr ein
  const A = REG.aktivitaeten.get(lauf.id), art = A.haltung || ART[A.platz], tief = TIEF.has(lauf.id), min = A.min ?? 10;
  if ((art !== 'liegt' && art !== 'sitzt') || !(A.wirkt?.erholung > 0)) return;
  const noch = TAG1 - 3 - k.l.min; // vor dem Tageswechsel ist jeder wieder wach: Eine Nacht wird nicht verschlafen, die wird gebucht
  const wie = k.team.map(id => aktivVon(k.s, id)), p = art === 'liegt' ? 0.7 : 0.45;
  wirke({ [MUEDE]: -min / 60 * (tief ? 45 : art === 'liegt' ? 16 : 8), ...(tief && min >= 45 && { ende: MANGEL }) }, k);
  const wer = tief || noch < 35 ? [] : k.team.filter((id, i) => { const c = wie[i].includes(MUEDE) ? p : wie[i].includes(MANGEL) ? p / 3 : 0; return c && k.rng() < c; });
  if (!wer.length) return;
  lauf.nick = { wer, ab: k.l.min, min: Math.min(noch, 35 + Math.round(k.rng() * 30)) }; lauf.rest = lauf.nick.min; lauf.f = Math.min(lauf.f || 1, 25);
  wirke({ zustand: { [NICK]: lauf.rest + 2 } }, { ...k, fuer: wer });
  sag(k, wer.length < k.team.length ? `${namen(wer)} ${wer.length > 1 ? 'nicken' : 'nickt'} ein.` : 'Eingenickt.');
}
// nur: Einer von mehreren steht auf (antippen, rufen), die anderen schlafen weiter
export function wache(k, lauf, nur = null) {
  const { ab } = lauf.nick, alle = lauf.nick.wer, wer = nur ? [nur] : alle, kw = { ...k, fuer: wer }, l = k.l, min = Math.max(1, Math.round(l.min - ab)), t = [];
  if (wer.length < alle.length) lauf.nick.wer = alle.filter(id => id !== nur); else { delete lauf.nick; lauf.rest = 0; lauf.aus = true; }
  wirke({ ende: [NICK, ...(min >= 40 ? [MANGEL] : [])], [MUEDE]: -45 * min / 60, zaehle: 'zimmer-eingenickt', sammle: { 'zimmer-naechte': 'zimmer-n-nick' } }, kw);
  if (min >= 10 && l.wetter.schoen && l.min >= 600 && l.min < 1110 && k.karte === 'out' && !imSchatten(k, lauf)) {
    if (wer.every(id => aktivVon(k.s, id).includes('zimmer-zugedeckt'))) t.push('Das Handtuch hat die Sonne abgehalten.'); else { wirke({ sonne: min / 6 }, kw); t.push('Eine Seite ist durch.'); }
  }
  for (const E of REG.ereignisse.values()) if (k.s.einmal[`merken:${E.id}`] === l.tag && ereignisZeiten(E, l.tag).some(z => z.von >= ab - 10 && z.von <= l.min)) { delete k.s.einmal[`merken:${E.id}`]; wirke({ laune: -5, tagebuch: `${E.name}: verschlafen. Es stand sogar auf dem Zettel.` }, kw); t.push(`Verschlafen: ${E.name}.`); }
  beende(kw, 'zimmer-zugedeckt');
  wirke({ tagebuch: `${namen(wer)}: eingenickt, ${min === 1 ? 'eine Minute' : `${min} Minuten`}. ${t.join(' ') || 'Mit offenem Mund.'}` }, k);
  sag(k, [`${wer.length < k.team.length ? `${namen(wer)} wieder wach` : 'Wieder wach'} nach ${min === 1 ? 'einer Minute' : `${min} Minuten`}.`, ...t].join(' '));
}
// Das Blatt der Aktivität, solange jemand schläft (welt.js aktBlatt): Wecken geht sofort; wer wach ist, darf mehr
const andere = (k, lauf) => (k.alle || k.team).filter(id => !lauf.nick.wer.includes(id) && !schlaeft(k, id));
export const schlafBlatt = (k, lauf) => (lauf.nick ? { text: `${namen(lauf.nick.wer)} ${lauf.nick.wer.length > 1 ? 'schlafen' : 'schläft'}. Aufwecken geht sofort. Liegen lassen auch.`, streich: !lauf.nick.streich && andere(k, lauf).length > 0 } : null);
export function streiche(k, lauf) {
  const N = lauf.nick, wach = andere(k, lauf), tu = (fuer, wir) => k => { if (lauf.nick !== N) return sag(k, 'Zu spät. Schon wieder wach.'); N.streich = true; fuer && wirke(fuer, { ...k, fuer: N.wer }); wirke(wir, { ...k, fuer: wach }); };
  return { name: `${namen(N.wer)} ${N.wer.length > 1 ? 'schlafen' : 'schläft'}`, ohneMerk: true, rede: [{ sagt: 'Tief und fest. Der Mund steht offen. Und jetzt?', wahl: [
    { text: 'Ein Bart aus Zahnpasta', wirkung: tu({ zustand: { 'zimmer-zahnpasta': 150 } }, { laune: 5, zaehle: 'zimmer-streich', sammle: { 'zimmer-naechte': 'zimmer-n-streich' }, tagebuch: `${namen(N.wer)} trägt jetzt Bart. Pfefferminz.` }), sagt: 'Sitzt. Niemand sagt etwas. Das ist der schwierige Teil.' },
    { text: 'Ein Handtuch drüberlegen', wirkung: tu({ zustand: { 'zimmer-zugedeckt': 90 } }, { laune: 2, ruf: { familie: 1 } }), sagt: 'Bis zum Kinn. Die Sonne muss jetzt woanders brennen.' },
    { text: '„Das Buffet macht zu!“ flüstern', wirkung: k => { tu({ laune: -4 }, { laune: 4, zaehle: 'zimmer-streich' })(k); if (lauf.nick === N) lauf.rest = 0; }, sagt: 'Aufrecht. Beide Augen offen. Eine Gabel in der Hand, keiner weiß woher.' },
    { text: 'Liegen lassen' }] }] };
}

// ---------- An der Figur ----------
// Halbe Lider, Sand, Zahnpasta: schmale Rechtecke auf dem echten Gesicht (28 px, Mitte 0/0). Wo die Augen im Foto liegen: [links, rechts, breit, Zeile, Mund, Hautton].
// Viktor zeigt auf seinem Foto den Rücken: kein Lid, nur ein kleines z
const AUGEN = { christian: [-6, 2, 5, -1, 6, '#CB9580'], hildegard: [-5, 0, 4, -1, 4, '#D9BDB9'], micha: [-7, 1, 5, -1, 6, '#C48E7B'], ramona: [-3, 1, 3, -4, -1, '#F3CFA3'] };
export function maleSchlaf(g, l, t, u, steht) {
  if (!l.length) return;
  const R = (c, x, y, b, h) => { g.fillStyle = c; g.fillRect(x, y, b, h); }, zu = l.includes(NICK), A = AUGEN[u.id];
  if (l.includes('strand-paniert')) for (const [x, y] of [[-12, 6], [-9, 10], [-11, -11], [7, 9], [10, 3], [4, -12], [-3, 11], [11, -7]]) { R('#B98F4E', x, y + 1, 2, 1); R('#F3DFA8', x, y, 2, 1); }
  if (l.includes('zimmer-zahnpasta')) { const y = A?.[4] ?? -7; R('#FFFFFF', -5, y, 10, 2); R('#FFFFFF', -6, y + 1, 2, 2); R('#FFFFFF', 4, y + 1, 2, 2); R('#3FC1B0', -2, y, 2, 1); }
  if (A && l.includes('nachts-geraedert')) for (const x of [A[0], A[1]]) { R('rgba(70,40,84,.55)', x, A[3] + 2, A[2], 1); R('rgba(70,40,84,.3)', x, A[3] + 3, A[2], 1); } // Augenringe
  if (!zu && !(steht && (t / 1000 + u.i * 3.1) % 8 < 1.8 && l.includes(MUEDE))) return;
  if (!A) { R('#2B1B14', 6, -13, 6, 6); for (const [x, y, b] of [[7, -12, 4], [9, -11, 1], [8, -10, 1], [7, -9, 4]]) R('#FFF7E0', x, y, b, 1); return; }
  const [x1, x2, b, y, , haut] = A; // die Lider kommen von oben: im Schlaf ganz, beim Hängenbleiben halb
  for (const x of [x1, x2]) { R(haut, x, y - 1, b, zu ? 3 : 1); R('#4A2B22', x, zu ? y + 1 : y, b, 1); }
}

// ---------- Daten ----------
export const groessen = { [MUEDE]: { leib: true, name: 'Müdigkeit', h: 4, morgen: (v, s) => s.pakete.zimmer?.nacht?.muede ?? 0 } };
export const zustaende = {
  // Kaffee verschiebt: Solange er wirkt, ist keiner müde. Bei Schlafmangel lässt er schneller nach
  [MUEDE]: { name: 'Müde', art: 'schlecht', wenn: { wert: { [MUEDE]: 70 }, nicht: { wert: { 'gastro-koffein': 15 } } }, mal: { pegel: 1.25 }, wirkt: { erholung: -2 }, tempo: 0.94, tagebuch: 'Die Augen fallen von allein zu.', sprueche: {
    alle: ['(gähnt)', 'Nur kurz die Augen ausruhen.', 'Wer hat das Bett so weit weg gebaut?'], christian: ['Ich habe die ganze Nacht den Kurs gehalten.', 'Müde ist nur eine Korrektur.'], hildegard: ['Um halb zehn gehört man ins Bett. Sag ich seit 1974.', 'Leg dich hin, Junge. Ich wecke dich zum Essen.'],
    viktor: ['Schlaf ist auch nur eine Meinung.', 'Ich schlafe nicht. Ich denke mit geschlossenen Augen.'], ramona: ['Augenringe. Die gibt es hier gratis dazu.'], micha: ['Noch zwölf Prozent. Ich brauche ein Ladekabel.', 'Ich buffere.'] } },
  [MANGEL]: { name: 'Schlafmangel', art: 'schlecht', mal: { pegel: 1.25 }, wirkt: { 'gastro-koffein': -9 }, sprueche: { alle: ['Welcher Tag ist heute? Ernsthaft.'], hildegard: ['Du siehst aus wie dein Vater nach Schichtwechsel.'], christian: ['Schlaf ist Zeit ohne Rendite. Dachte ich.'] } },
  [NICK]: { name: 'Eingenickt', art: 'schlecht', sprueche: { alle: ['Chrrr.', 'Pssst.'] } },
  'zimmer-vorallen': { name: 'Vor allen anderen wach', art: 'gut', fund: 1.5, warte: 0.75, wirkt: { laune: 3 }, sprueche: { alle: ['Alles unseres. Bis die Handtücher kommen.', 'So leer war es hier noch nie.'], christian: ['Erster am Markt. Endlich.'], viktor: ['Kein Mensch im Wasser. Ich verstehe das.'] } },
  'zimmer-zahnpasta': { name: 'Zahnpasta im Gesicht', art: 'schlecht', sprueche: { alle: ['Warum grinsen hier alle?', 'Hat jemand Pfefferminz?'], hildegard: ['Wer war das? Ich finde das raus.'] } },
  'zimmer-zugedeckt': { name: 'Zugedeckt', art: 'gut', mal: { sonne: 0.2 } },
};
export const nacht = [{ wirkung: werteNacht }];
export const aktivitaeten = { 'zimmer-sofa': { form: 'dauer', name: 'Sofa in der Halle', text: 'Einsinken. Zusehen, wie andere einchecken.', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', min: 20, sek: 6, wirkt: { erholung: 18, laune: 3 } } };
const NACHTS = ['21:30', '05:00'], DRAUSSEN = { zeit: NACHTS, nicht: { wetter: ['regen', 'flut'] } }, HEIM = { text: 'Lieber ins eigene Bett', wirkung: { reise: '@zimmer' } };
export const punkte = [
  ...[['palace', 3], ['mitte', 4], ['ost', 2]].map(([o, i]) => ({ id: `zimmer-sandbett-${o}`, ort: `strand-${o}`, platz: 'verkauf', i, name: 'Schlafplatz im Sand', zeichen: 'bett', ohneMerk: true, wenn: DRAUSSEN, rede: [{ sagt: 'Der Sand ist noch warm. Man schläft hier schlechter als im Bett und klebt danach. Dafür gehört euch morgens der ganze Strand.', wahl: [
    { text: 'Hier schlafen bis morgen', wirkung: k => uebernachte(k, 'strand') }, HEIM, { text: 'Noch nicht' }] }] })),
  { id: 'zimmer-sofa', ort: 'lobby-palace.sitzgruppe', platz: 'sitz', i: 2, name: 'Sofa in der Halle', zeichen: 'bett', klein: true, ohneMerk: true, wenn: { nicht: { wetter: 'flut' } }, rede: [{ sagt: 'Tief und weich. Das Haus weiß, warum es daneben keine Decken gibt.', wahl: [
    { text: 'Zwanzig Minuten sitzen', tun: { aktivitaet: 'zimmer-sofa' } },
    { text: 'Hier schlafen bis morgen', wenn: { zeit: NACHTS }, zeige: 'immer', sperre: 'Vor halb zehn schaut der Portier noch hin.', wirkung: k => uebernachte(k, 'halle', { ort: 'lobby-palace.sitzgruppe', platz: 'sitz' }) }, HEIM, { text: 'Weitergehen' }] }] },
];
// Was der Strand über Nacht behalten hat: jeden Morgen etwas anderes, einmal am Tag
const FUND = [{ sagt: 'Zwölf Flaschen, ein Schuh, 300 Sats. Die Sats sind Ihre, den Schuh kenne ich.', wirkung: { sats: 300 } }, { sagt: 'Ein Dosenbier, vergraben. Sogar kalt. Nehmen Sie, ich fahre noch.', wirkung: { gib: { dosenbier: 1 } } },
  { sagt: 'Ein Handtuch. Niemand hat es je gesucht. Hier.', wirkung: { gib: { handtuch: 1 } } }, { sagt: 'Einen Engländer. Er wollte nicht mit. 200 Sats lagen daneben.', wirkung: { sats: 200 } }];
export const figuren = [{ id: 'zimmer-strandreinigung', name: 'Strandreinigung', zeigName: true, tags: ['personal', 'strandreinigung'], look: { hemd: '#F2994A', hut: 'kappe' },
  tag: [{ von: '05:30', runde: ['strand-palace', 'strand-mitte', 'strand-ost', 'strand-mitte'], takt: 14, platz: 'verkauf', als: { form: 'traktor', farbe: '#F2994A' }, tut: 'harkt den Strand' }, { von: '07:15', weg: true }],
  nah: [{ wenn: { zustand: 'strand-paniert' }, r: 6, sagt: ['Beine hoch!', 'Guten Morgen! Einmal wenden, bitte!'], einmal: 'tag' }, { r: 5, sagt: ['Vorsicht, frisch geharkt.', 'Früh auf. Oder spät dran?'], einmal: 'tag' }],
  rede: [{ sagt: ['Jeden Morgen dasselbe: Flaschen, Flipflops, ein Schläfer.', 'Um Viertel nach sieben ist alles glatt. Um halb acht kommt das erste Kind.'], wahl: [
    { text: 'Was lag heute drin?', wenn: { einmal: 'zimmer-fund' }, zeige: 'immer', sperre: 'Für heute ist der Eimer leer.', sagt: k => tagesding(k, FUND, 733).sagt, wirkung: [{ wirkung: k => wirke(tagesding(k, FUND, 733).wirkung, k) }, { wirkung: { einmal: 'zimmer-fund' } }] },
    { text: 'Kann ich mitfahren?', sagt: 'Vorn sitzt der Hund. Der Hund ist heute krank. Trotzdem sein Platz.' }, { text: 'Weiter' }] }] }];
const eintrag = (id, name, text, hinweis) => ({ id: `zimmer-n-${id}`, name, text, hinweis });
export const sammlungen = { 'zimmer-naechte': { name: 'Nächte', text: 'Wo und wie man hier schlafen kann. Und wo man es besser lässt.', eintraege: [
  eintrag('frueh', 'Früh im Bett', 'Vor neun Uhr. Hildegard hat genickt.', 'Vor neun Uhr abends ins eigene Bett.'), eintrag('strand', 'Im Sand', 'Fünf Sterne. Eigentlich Millionen.', 'Nachts am Strand gibt es einen Schlafplatz.'),
  eintrag('liege', 'Auf der Liege', 'Reserviert, durchgehend.', 'Nachts auf der eigenen Liege liegen bleiben.'), eintrag('halle', 'In der Halle', 'Zimmer ohne Tür.', 'Das Sofa in der Eingangshalle, spät.'),
  eintrag('durch', 'Durchgemacht', 'Es gibt also wirklich zwei halb sechs am Tag.', 'Wach bleiben, bis es wieder Morgen ist.'), eintrag('nick', 'Eingenickt', 'Nur kurz die Augen ausgeruht.', 'Müde hinsetzen oder hinlegen.'), eintrag('streich', 'Der Bart', 'Pfefferminz steht nicht jedem.', 'Einer schläft, ein anderer nicht.')],
  belohnung: [{ ab: 3, text: 'Drei Nächte', wirkung: { sats: 500, laune: 4 } }, { alle: true, text: 'Alle Nächte', wirkung: { sats: 2000, tagebuch: 'Überall geschlafen, wo man schlafen kann. Das Bett ist beleidigt.' } }] } };
// Für die Prüfung des Rahmens sichtbar: diese Zustände und Einträge setzen Funktionen (tag, ruhe, streiche)
export const daten = [{ zustand: { [MANGEL]: 1140, [NICK]: 40, 'zimmer-vorallen': 120, 'zimmer-zahnpasta': 150, 'zimmer-zugedeckt': 90 }, sammle: { 'zimmer-naechte': ['frueh', 'strand', 'liege', 'halle', 'durch', 'nick', 'streich'].map(e => `zimmer-n-${e}`) } }];
