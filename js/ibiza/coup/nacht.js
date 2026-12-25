// Ibiza-Welt, Paket „coup“: die Nacht. Sie läuft auf der echten Karte (Personalgang, Küche, Direktion) gegen die Uhr der Welt: los() setzt die Frist, minute()
// zählt mit und bringt Zwischenfälle, die davon abhängen, was vorbereitet ist und wer welche Rolle hat. Lärm ab 60 oder eine verstrichene Frist lösen eine echte
// Jagd aus (verfolgung.js). Draußen mit der Kassette = geschafft; gefasst = Kassette weg, ein Teil der Vorbereitung auch, morgen Nacht wieder.
import { REG, SPERRSTUNDE, TAG1, hat, hhmm, wirke, gilt, als, aktivVon, zugang } from '../kern.js';
import { C, KEY, GENERAL, KASSETTE, DIENST, SCHRITT, WEG, OFFEN, VERSUCH, KITTEL, GRUND, SA, FA, ANSTOSS, DECKEL, OEFFNE, mein, nachtVon, schritt, code, text, zeig, clean } from './hilfen.js';
import { LEUTE, ROLLEN, besetzt, guete, aufPosten, abPosten } from './rollen.js';
import { tresorDanach } from './nachspiel.js';

const um = k => Math.floor(k.l.min), drin = k => k.karte === 'personal', im = o => k => k.orte.has(o);
const strom = k => !gilt({ ereignis: SA }, k);
const war = (k, was) => nachtVon(k)?.war.includes(was), merk = (k, was) => { const N = nachtVon(k); if (N && !N.war.includes(was)) N.war.push(was); };
export const dauer = k => 45 + (hat(k.s, DIENST) ? 20 : 0) + 10 * guete(k, 'ablenkung');
export const tuerFrei = k => !!hat(k.s, KEY) || !!hat(k.s, GENERAL) || k.s.einmal[OFFEN] === k.l.tag || !strom(k);
export const WEGE = { hof: ['personal.anlieferung', 'durch die Anlieferung zum Hoftor'], waesche: ['personal.waescherei', 'in der Wäscherei in den Wäschewagen hinten rechts'], lobby: ['lobby-palace', 'durch die Tür zur Lobby'] };
const fluchtweg = k => k.s.flags[WEG] || { viktor: 'hof', moshe: 'waesche' }[besetzt(k, 'flucht')] || null;

// ---------- Lärm und Alarm ----------
const LAUT = n => (n >= 45 ? 'gleich kommt einer' : n >= 25 ? 'man hört euch im Treppenhaus' : 'noch hält es jeder für die Klimaanlage');
export function laut(k, n) {
  const N = nachtVon(k); if (!N) return;
  if (n > 0 && gilt({ ereignis: 'nachts-party' }, k)) n = Math.ceil(n / 2); // im Personalraum läuft Musik
  N.laerm = Math.max(0, Math.min(100, N.laerm + n));
  if (n > 0 && N.laerm < 60) text(k, `Lärm: ${LAUT(N.laerm)}.`);
  if (N.laerm >= 60) alarm(k, 'Halt! Wer ist da oben?');
}
const laerm = n => k => laut(k, n);
const jagd = (k, ruft) => { const essen = besetzt(k, 'flucht') === 'hildegard'; return { von: ['security', 'entdecken-ortega'], n: guete(k, 'ablenkung') === 2 || essen ? 1 : 2, sek: drin(k) ? 36 : 10 /* drinnen kommen sie vom anderen Ende des Gangs: Wer in der Direktion sitzen bleibt, wird gefunden */, tempo: essen ? 0.85 : besetzt(k, 'flucht') === 'christian' ? 0.9 : 1, ruft, grund: GRUND }; };
export function alarm(k, ruft) {
  const N = nachtVon(k); if (!N || N.alarm || k.jagd) return;
  N.alarm = 1; N.laerm = 30;
  wirke({ jagd: jagd(k, ruft), sagt: besetzt(k, 'flucht') === 'hildegard' ? 'Jagd! Hildegard bietet dem ersten einen Keks an. Er nimmt ihn.' : 'Jagd! Weg hier, außer Sicht bleiben oder verstecken.' }, k);
}
// Die Jagd ist vorbei und keiner hat euch
export function nachJagd(k) {
  const N = nachtVon(k); if (!N) return;
  N.alarm = 0;
  if (N.beute && !drin(k)) return erfolg(k);
  if (N.beute) { N.bis = Math.min(TAG1 - 10, Math.max(N.bis, um(k) + 20)); N.warn = 99; return text(k, `Abgehängt. Die Kassette ist noch da. Jetzt ${fluchtweg(k) ? WEGE[fluchtweg(k)][1] : 'hinaus, egal durch welche Tür'}.`); }
  if (um(k) >= N.bis) return abblasen(k, 'Abgehängt, aber ohne Kassette. Für heute reicht es. Morgen Nacht wieder.');
  text(k, 'Abgehängt. Sie suchen jetzt woanders. Weiter, aber leise.');
}

// ---------- Anfang und Ende ----------
export function los(k) {
  const n = um(k), bis = Math.min(TAG1 - 10, n + dauer(k)), p = r => { const q = besetzt(k, r); return q && !k.alle.includes(q) ? q : null; };
  const N = mein(k).nacht = { ...clean({ nacht: { tag: k.l.tag } }).nacht, von: n, bis, naechster: n + 6, warn: 99 };
  wirke({ flag: { [SCHRITT]: 3 }, einmal: VERSUCH, zustand: { 'entdecken-abgelenkt': bis - n }, ton: 'quest', kennt: ['personal', 'personal.kueche', 'personal.direktion'], tagebuch: `${hhmm(n)}. Es geht los.` }, k);
  aufPosten(k, bis - n + 15);
  const a = besetzt(k, 'ablenkung');
  if (a === 'micha') { N.laerm = 20; text(k, 'Vor der Lobby blinkt es. Zwei Leute sehen aus dem Fenster. Genau das wollte keiner.'); }
  else if (a && k.alle.includes(a)) text(k, `${LEUTE[a]} hat vorher an der Rezeption angerufen. Dort ist man jetzt eine Weile beschäftigt.`);
  if (a === 'moshe') wirke({ sats: 100, sagt: 'Moshe hat die Uhr verkauft. Euer Anteil.' }, k);
  if (p('kamera')) KAMERA[p('kamera')](k);
  const q = p('aufzug'); if (q && q !== 'viktor') N.tuerAb = n + (guete(k, 'aufzug') === 2 ? 4 : 12);
  if (q === 'ramona') lerne(k, 1);
  wirke({ flag: { 'ziel-ort': nachtZiel(k) } }, k);
}
function fertig(k) { abPosten(k); mein(k).nacht = null; delete k.s.flags['ziel-ort']; }
export function abblasen(k, satz) { if (!nachtVon(k)) return; fertig(k); wirke({ flag: { [SCHRITT]: 1 }, sagt: satz }, k); }
export function erfolg(k) {
  const N = nachtVon(k); if (!N) return;
  const film = N.film; fertig(k);
  wirke({ flag: { [SCHRITT]: 4, [C('tag')]: k.l.tag, ...(film && { [C('film')]: true }) }, flagWeg: [WEG, C('code')], zaehle: C('gelungen'), laune: 20, ton: 'win', effekt: { art: 'jubelt', gruppe: true }, sagt: 'Geschafft! Draußen, mit der Kassette. Auf dem Bierdeckel steht, wie es weitergeht.', tagebuch: 'Der große Coup. Wir waren es nicht.' }, k);
  mein(k).wissen = [];
}
export function gefasst(k) {
  const N = nachtVon(k); if (!N) return;
  const beute = N.beute, teil = hat(k.s, KEY) ? 'den Schlüssel' : k.s.flags[WEG] ? 'den Fluchtweg' : ''; fertig(k);
  wirke({ nimm: { [KASSETTE]: 1, [KEY]: 1 }, ...(teil === 'den Fluchtweg' && { flagWeg: WEG }), flag: { [SCHRITT]: 1, [C('anlauf')]: '+1' }, laune: -10, ruf: { personal: -4 }, tagebuch: `Beim Coup erwischt${beute ? ', mit der Kassette in der Hand' : ''}. „Wir wollten nur nach den Handtüchern sehen.“`,
    sagt: `${beute ? 'Die Kassette kommt zurück in den Tresor.' : 'Der Tresor bleibt zu.'}${teil ? ` Sie behalten ${teil}, der Rest der Vorbereitung bleibt euch.` : ''} Morgen Nacht geht es wieder.` }, k);
  if (!REG.pakete.get('fahndung')?.on?.gefasst) wirke({ versetze: { ort: 'lobby-palace.rezeption' } }, k); // sonst bestimmt das Paket fahndung, wo man landet
}

// ---------- Hinaus ----------
const AUSGANG = { out: 'hof', 'lobby-palace': 'lobby', 'wing-3000': 'waesche' };
export function raus(k) {
  const N = nachtVon(k); if (!N?.beute || drin(k) || k.jagd || N.alarm) return; // wer gejagt wird, muss erst abhängen
  const weg = AUSGANG[k.karte], leise = N.still || weg === fluchtweg(k) || gilt({ ereignis: [SA, FA] }, k);
  if (besetzt(k, 'flucht') === 'christian' && !war(k, 'taxi')) { merk(k, 'taxi'); return alarm(k, 'Wem gehört das Taxi, das da hupt?'); }
  if (leise || war(k, 'gepiept')) return erfolg(k);
  merk(k, 'gepiept'); alarm(k, 'Die Tür! Da ist jemand hinaus!');
}

// ---------- Was gerade zu tun ist ----------
export function nachtZiel(k) {
  const N = nachtVon(k), f = fluchtweg(k); if (!N) return null;
  if (N.beute) return drin(k) ? WEGE[f || 'lobby'][0] : null;
  return !drin(k) ? 'lobby-palace.rezeption' : tuerFrei(k) ? 'personal.direktion' : 'personal.kueche';
}
export function nachtText(k) {
  const N = nachtVon(k); if (!N) return 'Für heute Nacht ist Schluss.';
  const f = fluchtweg(k), t = N.beute ? (drin(k) ? `Ihr habt die Kassette. Jetzt ${f ? WEGE[f][1] : 'hinaus, durch irgendeine Tür. Jede piept, danach rennen'}.` : 'Fast geschafft. Nicht stehen bleiben.')
    : !drin(k) ? 'Zuerst hinein: die Personaltür an der Rezeption, rechts vom Tresen.' : im('personal.direktion')(k) ? 'Ihr seid in der Direktion. Der Tresor steht hinten rechts, er will drei Ziffern. Die Hinweise liegen im Raum.'
      : tuerFrei(k) ? `Jetzt den Gang nach rechts bis zur letzten Tür: Direktion.${N.kamera ? '' : ' Davor hängt eine Kamera, die sollte vorher nichts mehr sehen.'}` : `Die Direktion ist zu. ${N.tuerAb ? `Von innen kommt gleich jemand aufmachen (gegen ${hhmm(N.tuerAb)}).` : 'In der Küche fährt ein Speiseaufzug hinauf. Oder am Sicherungskasten im Gang das Licht ausmachen, dann springt das Schloss auf.'}`;
  return `${t} Bis ${hhmm(N.bis)} müsst ihr draußen sein. Lärm: ${N.laerm ? LAUT(N.laerm) : 'keiner'}.`;
}

// ---------- Jede Urlaubsminute ----------
export function minute(k) {
  const N = nachtVon(k); if (!N) return;
  const n = um(k), rest = N.bis - n;
  if (N.tag !== k.l.tag) return void (N.beute ? erfolg(k) : abblasen(k, 'Es ist hell. Der Tresor hat gewonnen. Heute Nacht wieder.'));
  if (k.jagd) return;
  if (N.alarm) return nachJagd(k); // es war keiner da, der rennen konnte
  if (N.beute && !drin(k)) return raus(k);
  if (N.tuerAb && n >= N.tuerAb) { N.tuerAb = 0; const p = besetzt(k, 'aufzug'); wirke({ einmal: OFFEN, ton: 'klick', flag: { 'ziel-ort': 'personal.direktion' }, sagt: `Von innen dreht sich ein Schlüssel. ${LEUTE[p] || 'Jemand'} hat die Direktion aufgemacht.` }, k); }
  if (rest <= 0) return drin(k) ? alarm(k, 'Frühschicht! … Und wer seid ihr?') : abblasen(k, 'Zu spät, die Frühschicht kommt. Morgen Nacht wieder.');
  const s = [5, 15, 30].find(x => rest <= x);
  if (s && s < N.warn) { N.warn = s; text(k, besetzt(k, 'flucht') === 'micha' ? 'Nachricht von Micha: „Noch … Min… dann …“ Mehr kam nicht durch.' : `Noch ${rest} Minuten, dann kommt die Frühschicht.`); }
  if (n >= N.naechster && drin(k)) zwischenfall(k);
}

// ---------- Kamera ----------
const aus = (k, t) => { nachtVon(k).kamera = 1; text(k, t); };
export const KAMERA = {
  hildegard: k => { nachtVon(k).laerm += 5; text(k, 'Hildegard hat die Kamera geputzt. So scharf war das Bild noch nie. Sie läuft.'); merk(k, 'geputzt'); },
  christian: k => { merk(k, 'wasser'); aus(k, 'Christian hat zwei Stecker gezogen. Kamera aus. Der andere war die Eismaschine.'); },
  viktor: k => aus(k, 'Viktor steht vor der Kamera. Auf dem Bildschirm sieht man jetzt eine Wand.'),
  micha: k => aus(k, 'Die Kamera zeigt zehn Minuten leeren Gang. In Schleife. Micha ist sehr zufrieden.'),
  ramona: k => aus(k, 'Vor der Kamera klebt ein Stadtplan. In der Zentrale sieht man Palma.'),
  moshe: k => { nachtVon(k).film = 1; aus(k, 'Moshe hat die Kamera verkauft. Der Käufer filmt damit schon. Auch euch.'); },
};
// wer gefilmt wird: Ohne Vorkehrung sieht die Kamera jeden, der in die Direktion geht (index.js on.ort)
export function inDerDirektion(k) {
  if (zugang('personal.direktion', k).ok) k.s.einmal[OFFEN] = k.l.tag; // wer einmal drin war, kommt heute wieder hinaus und hinein, auch wenn der Strom zurück oder der Schlüssel weg ist
  vorDerKamera(k);
}
function vorDerKamera(k) { const N = nachtVon(k); if (N && !N.kamera && !N.film && strom(k)) { N.film = 1; text(k, `Über der Tür leuchtet ein rotes Licht. Die Kamera hat euch.${war(k, 'geputzt') ? ' Gestochen scharf.' : ''}`); laut(k, 15); } }

// ---------- Der Code ----------
// Reihenfolge steht am Tresor: Sport, Urlaub, Ärger
const HINWEISE = [
  { was: 'Sport', kurz: c => `Foto: Minigolf, Platz ${c}`, id: 'foto', at: [63, 3], name: 'Gerahmtes Foto', sagt: c => `Der Direktor mit einem sehr kleinen Pokal. Darunter: „Personalturnier Minigolf, Platz ${c}.“` },
  { was: 'Urlaub', kurz: c => `Kalender: noch ${c} Tage`, id: 'kalender', at: [62, 8], name: 'Wandkalender', sagt: c => `Ein Zettel klebt auf dem Kalender: „Noch ${c} Tage bis zu meinem Urlaub!“ Der Zettel ist vergilbt. Der Direktor ist weg. Er hat ihn sich verdient.` },
  { was: 'Ärger', kurz: c => `Akte: ${c} Beschwerden`, id: 'akte', at: [62, 5], name: 'Akte auf dem Schreibtisch', sagt: c => `„Zimmer 3102, Beschwerden in diesem Jahr: ${c}.“ Alle über dasselbe Kissen. Daneben liegt das Kissen.` },
];
export const lerne = (k, i) => { const M = mein(k); if (!M.wissen.includes(HINWEISE[i].id)) M.wissen.push(HINWEISE[i].id); };
const weiss = (k, i) => mein(k).wissen.includes(HINWEISE[i].id);
export const bekannt = k => HINWEISE.map((H, i) => (weiss(k, i) ? H.kurz(code(k)[i]) : null)).filter(Boolean);
// vier Ziffern zur Wahl, die richtige ist dabei
const ziffern = (k, i) => { const c = code(k)[i]; return [c, ...[3, 5, 6].map(d => (c - 2 + d + i) % 8 + 2)].filter((x, j, l) => l.indexOf(x) === j).sort(); };
const raeder = HINWEISE.map((H, i) => ({ id: `rad${i + 1}`, nur: true, sagt: k => `${['Erstes', 'Zweites', 'Drittes'][i]} Rad, „${H.was}“. ${weiss(k, i) ? `Ihr wisst: ${H.kurz(code(k)[i])}.` : 'Dazu fehlt euch noch der Hinweis. Er hängt oder liegt hier im Raum.'}`,
  wahl: [...[0, 1, 2, 3].map(j => ({ text: k => String(ziffern(k, i)[j]), wenn: k => ziffern(k, i)[j] != null, wirkung: k => { const N = nachtVon(k); if (!N) return; N[`r${i + 1}`] = ziffern(k, i)[j]; if (i === 2) dreh(k); }, ...(i === 2 && { sagt: k => (nachtVon(k)?.offen ? 'Klack. Die Tür geht auf, als hätte sie nur darauf gewartet.' : 'Klonk. Nichts. Das war nicht die Zahl.') }), weiter: i === 2 ? 'tresor' : `rad${i + 2}` })), { text: 'Noch nicht drehen', weiter: 'tresor' }] }));
function dreh(k) { const N = nachtVon(k), c = code(k); if (c.every((x, i) => N[`r${i + 1}`] === x)) { N.offen = 1; wirke({ ton: 'win', dauert: 2 }, k); } else { wirke({ ton: 'hit', dauert: 4 }, k); laut(k, 10); } }
const SAFE = {
  hildegard: ['Hildegard klopft an und wischt den Tresor ab. Unter dem Staub sind drei Tasten blank: ', k => { wirke({ dauert: 5 }, k); }],
  christian: ['Christian rechnet. Vier Minuten, zwei Servietten, ein Dreisatz. Dann nennt er die Zahl, als wäre es der Kurs: ', k => { [0, 1, 2].forEach(i => lerne(k, i)); wirke({ dauert: 4 }, k); }],
  viktor: ['Viktor drückt. Vier Sekunden hoch, vier Sekunden runter. Der Tresor gibt nach, die Wand ein bisschen auch.', k => { nachtVon(k).offen = 1; wirke({ dauert: 5, ton: 'hit', effekt: { art: 'bebt', gruppe: true, ms: 600 } }, k); laut(k, 35); }],
  micha: ['Micha leuchtet in zwei Ecken. Dann ist der Akku leer. ', k => { lerne(k, 0); lerne(k, 2); wirke({ dauert: 2 }, k); }],
  ramona: ['Ramona vergleicht ihren Gratis-Kalender mit dem vom Direktor. ', k => { lerne(k, 1); wirke({ dauert: 2 }, k); }],
  moshe: ['Moshe streicht über die Tür. „Die letzte Ziffer ist immer der Ärger. Bei dem hier hat er einen Namen: 3102.“ ', k => { lerne(k, 2); wirke({ dauert: 2 }, k); }],
};
const hilfSafe = Object.entries(SAFE).map(([p, [t, w]]) => ({ text: `${LEUTE[p]} machen lassen`, wenn: k => besetzt(k, 'safe') === p && !nachtVon(k)?.offen && !war(k, `safe-${p}`), wirkung: k => { merk(k, `safe-${p}`); w(k); },
  sagt: k => `${t}${p === 'hildegard' ? `${[...code(k)].sort().join(', ')}. In welcher Reihenfolge, sagt der Staub nicht.` : p === 'viktor' ? '' : `Ihr wisst jetzt: ${bekannt(k).join(' · ')}.`}`, weiter: 'tresor' }));

const spur = (id, t, sagt, extra = {}) => ({ text: t, sagt, ...extra, wirkung: { flag: { [C('spur')]: id } } });
export const tresorRede = [
  { id: 'tresor', wenn: k => nachts1(k), sagt: k => { const N = nachtVon(k); if (!N) return 'Der Tresor steht da und schweigt.'; return N.beute ? 'Leer, bis auf ein Pausenbrot. Raus hier.' : N.offen ? 'Der Tresor ist offen. Innen: eine Kassette, ein Pausenbrot, eine Urkunde für das Pausenbrot.' : `Drei Räder. Daran klebt ein Zettel: „Erst der Sport, dann der Urlaub, dann der Ärger.“ ${bekannt(k).length ? `Ihr wisst: ${bekannt(k).join(' · ')}.` : 'Seht euch im Raum um: Wand, Kalender, Schreibtisch.'}`; }, wahl: [
    { text: 'Die Kassette nehmen', wenn: k => !!nachtVon(k)?.offen && !nachtVon(k).beute, wirkung: [{ wirkung: { gib: { [KASSETTE]: 1 }, trage: KASSETTE, ton: 'coin' } }, { wirkung: k => { const N = nachtVon(k); wirke({ tat: { was: GRUND, schwere: 40, zeuge: !!N.film } }, k); /* wer gefilmt wurde, wird gesucht */ N.beute = 1; N.naechster = Math.min(N.naechster, um(k) + 2); zeig(k, nachtZiel(k)); } }], weiter: 'spur' },
    { text: 'An den Rädern drehen', wenn: k => !!nachtVon(k) && !nachtVon(k).offen, weiter: 'rad1' }, ...hilfSafe,
    { text: 'Viktor soll drücken', wenn: k => !!nachtVon(k) && !nachtVon(k).offen && k.team.includes('viktor') && besetzt(k, 'safe') !== 'viktor', sagt: SAFE.viktor[0], wirkung: SAFE.viktor[1], weiter: 'tresor' },
    { text: 'Dagegentreten', wenn: k => !!nachtVon(k) && !nachtVon(k).offen && !war(k, 'tritt'), sagt: 'Es tut weh. Dem Fuß.', wirkung: k => { merk(k, 'tritt'); wirke({ laune: -2, ton: 'hit' }, k); laut(k, 15); }, weiter: 'tresor' }, { text: 'Später.' }] },
  ...raeder,
  { id: 'spur', nur: true, sagt: 'Die Kassette ist schwer und klappert vielversprechend. Vielleicht sollte im Tresor etwas liegen bleiben. Damit morgen über jemand anderen geredet wird.', wahl: [
    spur('englaender', 'Ein Handtuch', 'Ihr legt das Handtuch hinein. Ordentlich. Als wäre der Tresor reserviert.', { kostet: { handtuch: 1 }, zeige: 'immer', pleite: 'Kein Handtuch dabei.' }),
    spur('moshe', 'Einen Prospekt von Moshe', 'Hochglanz, vier Seiten. Auf Seite vier steht „Sicherheit“.', { wenn: { hat: 'familie-prospekt' }, kostet: { 'familie-prospekt': 1 } }),
    spur('kraemer', 'Ein Hustenbonbon aus Jörgs Apotheke', 'Es klebte seit Montag in der Tasche. Jetzt klebt es im Tresor.'),
    spur('tourist', 'Ramonas Stadtplan von Palma', 'Ihr legt Palma hinein. Sollen sie dort suchen.', { wenn: k => k.team.includes('ramona') || besetzt(k, 'flucht') === 'ramona' }),
    spur('haus', 'Nichts. Profis.', 'Nichts bleibt zurück. Also war es einer vom Haus. So wird man denken.')] },
  { wenn: k => !schritt(k), sagt: 'Ein Tresor, so groß wie ein Kühlschrank. Daran klebt ein Zettel: „40 goldene Bändchen, nicht verschenken!“ Darunter: „Zeitschloss, öffnet nur zwischen 00:30 und 05:00.“ Der Direktor hat die Uhr falsch gestellt.', wahl: [{ text: 'Auf einen Bierdeckel schreiben', wirkung: ANSTOSS, sagt: DECKEL, tun: OEFFNE }, { text: 'Weitergehen.' }] },
  { wenn: k => schritt(k) < 3 && imFenster(k), sagt: 'Der Tresor. Das Zeitschloss tickt nicht mehr. Es ist Nacht, und ihr steht davor.', wahl: [{ text: 'Jetzt oder nie', wirkung: los, weiter: 'tresor' }, { text: 'Nicht heute.' }] },
  { wenn: k => schritt(k) < 3, sagt: k => `Der Tresor. Zeitschloss: öffnet nur zwischen 00:30 und 05:00. ${k.s.einmal[VERSUCH] === k.l.tag ? 'Heute Nacht war schon genug los. Morgen Nacht wieder.' : `Am Tag kann man sich nur umsehen: Drei Ziffern, „erst der Sport, dann der Urlaub, dann der Ärger“.${bekannt(k).length ? ` Ihr wisst: ${bekannt(k).join(' · ')}.` : ' Die Hinweise sind hier im Raum.'}`}` },
  ...tresorDanach,
];
const nachts1 = k => !!nachtVon(k);
const imFenster = k => um(k) >= SPERRSTUNDE && um(k) < 1680 && k.s.einmal[VERSUCH] !== k.l.tag;

// ---------- Speiseaufzug: Küche ↔ Direktion, höchstens 90 Kilo ----------
const KAPUTT = C('aufzug-kaputt'), STECKT = C('steckt'), UNTEN = { karte: 'personal', at: [22, 17] }, OBEN = { karte: 'personal', at: [61, 4] };
const satt = k => k.team.find(p => als(k.s, p, () => aktivVon(k.s).includes('pappsatt')));
export const schwer = k => (k.team.includes('viktor') ? 'viktor' : satt(k) || null);
const NAME = p => p[0].toUpperCase() + p.slice(1);
const schacht = 'Der Schacht geht zwei Stockwerke hoch und dann lange zur Seite. Der Direktor isst gern warm.';
const frei = w => ({ ende: STECKT, ...w });
function aufzug(id, unten) {
  const ziel = unten ? OBEN : UNTEN, oben = { versetze: ziel, dauert: 4, einmal: OFFEN, ton: 'klick' };
  return { id: C(id), karte: 'personal', at: unten ? [22, 16] : [61, 4], name: 'Speiseaufzug', zeichen: 'teller', ohneMerk: true, jagd: true, rede: [
    { id: 'steckt', wenn: { zustand: STECKT }, sagt: k => `${NAME(schwer(k) || k.team[0])} steckt. Nicht oben, nicht unten. Von außen sieht man zwei Beine. Der Aufzug sagt „Ding“.`, wahl: [
      { text: 'Luft anhalten und schieben', wenn: { einmal: C('luft') }, wirkung: { einmal: C('luft'), dauert: 3 }, chance: { kunst: 'ausdauer', basis: 0.4 }, gut: { sagt: 'Ausatmen. Nicht einatmen. Mit einem Plopp ist oben Tageslicht. Oder Notlicht.', wirkung: frei({ ...oben, laune: 6, tagebuch: 'Im Speiseaufzug gesteckt. Mit Technik befreit. Kieser wäre stolz.' }) }, schlecht: { sagt: 'Er hat eingeatmet.', weiter: 'steckt' } },
      { text: 'Schuhe, Gürtel und Würde abgeben', sagt: 'Vier Kilo leichter rutscht alles zurück in die Küche. Die Schuhe kommen einzeln nach.', wirkung: frei({ dauert: 6, laune: -4, versetze: UNTEN, tagebuch: 'Im Speiseaufzug gesteckt. Rückwärts wieder heraus, ohne Schuhe.' }) },
      { text: 'Um Hilfe rufen', sagt: k => (nachtVon(k) ? 'Es hilft. Es hört nur auch jeder.' : 'Doña Carmen zieht an den Beinen. „Den nehme ich nicht auf die Karte.“'), wirkung: [{ wirkung: frei({ dauert: 2, versetze: UNTEN, merkeBei: { 'entdecken-carmen': { [STECKT]: 1 } } }) }, { wenn: k => !!nachtVon(k), wirkung: laerm(25) }, { wenn: k => !nachtVon(k), wirkung: { ruf: { personal: -2 }, tagebuch: 'Im Speiseaufzug gesteckt. Doña Carmen hat gezogen. Sie erzählt es weiter.' } }] },
      { text: 'Warten, bis das Mittagessen nachgibt', sagt: 'Zwölf Minuten Stille. Dann ein Geräusch. Dann die Küche.', wirkung: frei({ dauert: 12, satt: -15, versetze: UNTEN }) }] },
    { wenn: k => !strom(k), sagt: 'Ohne Strom fährt er nicht. Dafür geht jetzt das Schloss der Direktion von allein auf.' },
    { wenn: { nicht: { einmal: KAPUTT } }, sagt: `Er hängt schief und brummt. Ein Schild: „Heute außer Betrieb. Wer war das?“ Morgen fährt er wieder.${unten ? '' : ' Hinaus geht es durch die Tür.'}` },
    { sagt: k => `Ein Speiseaufzug. „Höchstens 90 Kilo oder ein Spanferkel.“ ${unten ? schacht : 'Von hier geht es hinunter in die Küche.'}${schwer(k) === 'viktor' ? ' Viktor liest das Schild zweimal.' : satt(k) ? ` ${NAME(satt(k))} ist pappsatt. Das Schild meint euch.` : ''}`, wahl: [
      { text: unten ? 'Einzeln hineinklettern und hochfahren' : 'Einzeln hinunterfahren', wenn: k => !schwer(k), sagt: unten ? 'Es ist eng, dunkel und riecht nach Rouladen. „Ding.“ Ihr steht in der Direktion. Die Tür geht von innen auf.' : '„Ding.“ Die Küche. Hier riecht es besser.', wirkung: oben },
      { text: 'Trotzdem einsteigen', wenn: k => !!schwer(k), wirkung: [{ wirkung: { zustand: { [STECKT]: 12 }, einmal: KAPUTT, zaehle: STECKT, ton: 'hit', effekt: { art: 'bebt', gruppe: true, ms: 500 } } }, { wenn: k => !!nachtVon(k), wirkung: laerm(15) }], weiter: 'steckt' },
      { text: 'Viktor kurbelt, die anderen fahren', wenn: k => k.team.includes('viktor') && k.team.length > 1 && !k.team.some(p => p !== 'viktor' && p === satt(k)), sagt: unten ? 'Viktor kurbelt zwei Stockwerke und den Flur entlang. Oben macht einer die Tür auf, und er kommt zu Fuß nach. „Zehn Wiederholungen. Sauber.“' : 'Viktor lässt die anderen langsam ab und nimmt die Treppe.', wirkung: { ...oben, dauert: 9 } },
      ...(unten ? Object.keys(LEUTE).map(p => ({ text: `${LEUTE[p]} fährt allein und macht von innen auf`, wenn: k => p !== 'viktor' && besetzt(k, 'aufzug') === p && k.team.includes(p) && k.team.length > 1 && !!nachtVon(k) && !tuerFrei(k), sagt: `${LEUTE[p]}: „${ROLLEN.aufzug.wer[p][1]}“ Kurz darauf klackt am anderen Ende des Gangs eine Tür.`, wirkung: { einmal: OFFEN, dauert: 4, ton: 'klick' } })) : []),
      { text: 'Lieber die Treppe.' }] }] };
}

// ---------- Zwischenfälle ----------
const Z = (id, name, wenn, sagt, wahl, gesicht) => ({ id, wenn, quelle: { id: C(`z-${id}`), name, gesicht, ohneMerk: true, rede: [{ sagt, wahl }] } });
const ZWISCHEN = [
  Z('viktor', 'Aus dem Speiseaufzug', k => besetzt(k, 'aufzug') === 'viktor' && !k.alle.includes('viktor'), 'Aus der Wand kommt Viktors Stimme. „Ich möchte nicht darüber reden. Aber ich stecke.“', [
    { text: 'Von oben ziehen', wirkung: [{ wirkung: { dauert: 7, einmal: [OFFEN, KAPUTT], zaehle: STECKT, tagebuch: 'Viktor aus dem Speiseaufzug gezogen. Zu viert. Der Aufzug hat jetzt seine Form.' } }], sagt: 'Mit einem Geräusch wie ein Korken ist er oben. Er klopft sich ab und macht die Direktion von innen auf, als wäre das der Plan gewesen.' },
    { text: 'Er soll einfach nach oben drücken', wirkung: [{ wirkung: { einmal: [OFFEN, KAPUTT], zaehle: STECKT, ton: 'hit' } }, { wirkung: laerm(20) }], sagt: 'Er drückt. Oben gibt etwas nach, das kein Deckel war. Die Direktion ist offen. Der Schacht auch.' },
    { text: 'Später holen', wirkung: [{ wirkung: { einmal: KAPUTT, zaehle: STECKT } }, { wirkung: laerm(10) }], sagt: 'Er summt zum Zeitvertreib. Man hört es in jedem Stockwerk.' }], 'viktor'),
  Z('kekse', 'Hildegard', k => besetzt(k, 'flucht') === 'hildegard', 'Hildegard steht im Gang, die Keksdose offen. „Ihr habt bestimmt noch nichts gegessen. Hinsetzen.“', [
    { text: 'Hinsetzen und essen', sagt: 'Fünf Minuten Einbruchspause. Es sind die mit Zimt.', wirkung: { dauert: 5, satt: 15, laune: 8 } }, { text: 'Im Gehen essen', sagt: 'Sie notiert es sich. Innerlich. Die Krümel zeigen jetzt genau, wo ihr wart.', wirkung: [{ wirkung: { satt: 8, laune: -2 } }, { wirkung: laerm(8) }] }], 'hildegard'),
  Z('ortega', 'Señor Ortega', k => !hat(k.s, DIENST), 'Eine Taschenlampe. Señor Ortega hat seine Thermoskanne vergessen. Im Schichtplan hätte das gestanden. „Und Sie sind?“', [
    { text: '„Nachtschicht.“', wenn: KITTEL, sagt: 'Er sieht den Kittel an. „Endlich stellen die mal jemanden ein.“ Er nimmt die Kanne und geht.', wirkung: { dauert: 3 } },
    { text: '„Wir suchen die Toilette.“', chance: { kunst: 'bluff', basis: 0.35, ruf: { personal: 0.01 } }, gut: { sagt: '„Die suche ich auch seit elf Jahren.“ Er zeigt in eine Richtung. Es ist die falsche, aber er geht.', wirkung: { dauert: 4 } }, schlecht: { sagt: '„Hier ist keine. Hier war nie eine.“ Er greift zum Funkgerät.', wirkung: laerm(35) } },
    { text: 'Ihm die Thermoskanne reichen (ein Dosenbier dazu)', kostet: { dosenbier: 1 }, sagt: '„Ich bin nicht im Dienst. Sie sind nicht hier.“ Eine sehr gute Vereinbarung.', wirkung: { dauert: 2, merkeBei: { 'entdecken-ortega': { bier: '+1' } } } },
    { text: 'Aufgeben. Mit Würde.', sagt: 'Ihr hebt die Hände. Er hebt die Kanne.', wirkung: { festnahme: GRUND } }]),
  Z('wasser', 'Der Gang ist nass', k => war(k, 'wasser'), 'Die Eismaschine taut. Der halbe Gang steht unter Wasser, und es sieht frisch gewischt aus.', [
    { text: 'Aufwischen', sagt: 'Der sauberste Einbruch, den dieses Haus je hatte.', wirkung: { dauert: 6, ruf: { personal: 1 } } }, { text: 'Rutschen', sagt: 'Man ist viel schneller. Und viel nasser. Und jemand hat „Hui“ gerufen.', wirkung: [{ wirkung: { nass: 60, laune: 6 } }, { wirkung: laerm(12) }] }, { text: 'Gelbes Schild hinstellen', sagt: 'Ein Schild „Rutschgefahr“. Ab jetzt ist es offiziell.', wirkung: { dauert: 2 } }]),
  Z('karte', 'Ramona', k => besetzt(k, 'flucht') === 'ramona' && !!nachtVon(k).beute, 'Ramona hält zwei Stadtpläne hoch. „Schnell. Welcher war noch mal das Hotel?“', [
    { text: 'Der mit dem Kaffeefleck', sagt: 'Kaffee ist richtig. Der Plan kennt eine Tür, die in keinem Grundriss steht. Ab hier piept keine mehr.', wirkung: k => { nachtVon(k).still = 1; } },
    { text: 'Der mit dem Fettfleck', sagt: 'Ihr folgt dem Plan bis zur Kathedrale von Palma. Es ist der Kühlraum. Zehn Minuten später findet ihr die Tür.', wirkung: { dauert: 10, versetze: { karte: 'personal', at: [15, 17] }, laune: -3, tagebuch: 'Auf der Flucht dem falschen Stadtplan gefolgt. Der Kühlraum ist nicht die Kathedrale.' } }], 'ramona'),
  Z('telefon', 'Das Telefon des Direktors', im('personal.direktion'), k => `Das Telefon auf dem Schreibtisch klingelt. ${besetzt(k, 'ablenkung') === 'hildegard' ? 'Auf dem Display: „Rezeption“. Im Hintergrund hört man etwas von einem Kissen.' : 'Um diese Zeit ist es bestimmt wichtig.'}`, [
    { text: '„Der Direktor ist bis Januar nicht zu sprechen.“', sagt: '„Ach so“, sagt die Stimme. „Das sagt er auch immer.“ Aufgelegt.', wirkung: { dauert: 2 } }, { text: 'Klingeln lassen', sagt: 'Es klingelt achtzehn Mal. Dann ein Fax.', wirkung: laerm(15) }, { text: 'Den Hörer danebenlegen', sagt: 'Tuuut. Jetzt weiß jeder, dass der Direktor telefoniert. Das hat er seit Jahren nicht getan.', wirkung: { dauert: 1 } }]),
  Z('englaender', 'Ein Engländer im Bademantel', k => !gilt({ ereignis: SA }, k), 'Ein Engländer im Bademantel, sehr verlaufen. „Sorry mate, is this the pool?“', [
    { text: 'Ihm den Weg zeigen', sagt: 'Links, links, geradeaus, Wasser. Er bedankt sich viermal.', wirkung: { dauert: 4, ruf: { englaender: 2 } } }, { text: 'Ja. Leg dich hin.', sagt: 'Er breitet sein Handtuch im Gang aus. Reserviert ist reserviert.', wirkung: [{ wirkung: { ruf: { englaender: 1 }, laune: 5, tagebuch: 'Ein Engländer hat nachts den Personalgang reserviert.' } }, { wirkung: laerm(5) }] },
    { text: 'Ihn mitnehmen', sagt: 'Er trägt jetzt die Taschenlampe. Er fragt nichts. Er ist der beste Mann im Team.', wirkung: k => { nachtVon(k).bis += 5; wirke({ ruf: { englaender: 3 } }, k); } }]),
  Z('roboter', 'Der Saugroboter', () => true, 'Ein Saugroboter kommt den Gang entlang. Er hält vor euch an. Er blinkt. Er kennt euch nicht.', [
    { text: 'Kittel zeigen', wenn: KITTEL, sagt: 'Er blinkt grün und fährt eine Ehrenrunde. Kollege.', wirkung: {} }, { text: 'Vorbeigehen lassen', sagt: 'Er saugt um euch herum. Sehr gründlich. Drei Minuten.', wirkung: { dauert: 3 } }, { text: 'Drübersteigen', sagt: 'Beinahe. „Hindernis erkannt“, sagt er. Auf Deutsch. Laut.', wirkung: laerm(12) }]),
  Z('baecker', 'Frühschicht: der Bäcker', k => um(k) >= 1590, 'Der Bäcker ist da. Um diese Zeit ist außer ihm nur Teig wach. „Ihr seid die Neuen?“', [
    { text: '„Ja.“', sagt: 'Ihr rollt vierzig Brötchen. Keiner hat euch je so wenig gefragt.', wirkung: { dauert: 7, gib: { 'entdecken-brotrest': 1 } } }, { text: '„Nein.“', sagt: 'Er sieht euch lange an. Dann ruft er jemanden an, der auch noch schläft.', wirkung: laerm(25) }]),
];
export function zwischenfall(k) {
  const N = nachtVon(k), l = ZWISCHEN.filter(z => !war(k, `z-${z.id}`) && z.wenn(k)); if (!l.length) return;
  const wichtig = l.filter(z => ['viktor', 'karte', 'ortega', 'telefon'].includes(z.id)), z = wichtig[0] || l[Math.floor(k.rng() * l.length)];
  merk(k, `z-${z.id}`); N.naechster = um(k) + (z.id === 'viktor' ? 8 : 12);
  wirke({ ton: 'warn', tun: { frei: true, gleich: true, rede: z.quelle } }, k);
}

// ---------- Punkte ----------
const kameraSelbst = (t, sagt, w, extra = {}) => ({ text: t, sagt, wirkung: [{ wirkung: k => { nachtVon(k).kamera = 1; } }, { wirkung: w }], ...extra });
const versperrt = k => nachts1(k) && !drin(k);
export const punkte = [
  { id: C('personaltuer'), karte: 'lobby-palace', at: [35, 20], vor: [34, 20], name: 'Personaltür, nachts', zeichen: 'tuer', wenn: [versperrt, k => !nachtVon(k).beute], ohneMerk: true, rede: [{ sagt: '„Nur für Personal.“ Nachts ist sie abgeschlossen. Aus dem Spalt kommt warme Luft und das Brummen vom Kaffeeautomaten.', wahl: [
    { text: 'Aufschließen', wenn: { eins: [{ hat: KEY }, { hat: GENERAL }] }, sagt: 'Der Schlüssel passt. Der Anhänger klimpert. Alle halten den Atem an, auch der Anhänger.', wirkung: { versetze: { karte: 'personal', at: [2, 12] }, ton: 'klick' } },
    { text: 'Hineinhuschen, das Schloss ist stromlos', wenn: { ereignis: SA }, sagt: 'Ohne Strom ist „Nur für Personal“ nur eine Meinung.', wirkung: { versetze: { karte: 'personal', at: [2, 12] } } },
    { text: 'Warten, bis die Spätschicht herauskommt', wenn: { nicht: { eins: [{ hat: KEY }, { hat: GENERAL }] } }, sagt: 'Eine Viertelstunde hinter der Topfpflanze. Dann geht die Tür auf, einer gähnt vorbei, und ihr habt einen Fuß darin.', wirkung: [{ wirkung: { versetze: { karte: 'personal', at: [2, 12] }, dauert: 15 } }, { wirkung: laerm(10) }] }, { text: 'Noch nicht.' }] }] },
  { id: C('kamera'), karte: 'personal', at: [58, 11], name: 'Kamera', zeichen: 'kamera', wenn: k => nachts1(k) && !nachtVon(k).kamera && strom(k), ohneMerk: true, rede: [{ sagt: k => `Eine Kamera über dem Gang. Sie schwenkt langsam und hat viel Zeit.${war(k, 'geputzt') ? ' Sie glänzt.' : ''}`, wahl: [
    ...Object.keys(KAMERA).map(p => ({ text: `${LEUTE[p]} machen lassen`, wenn: k => besetzt(k, 'kamera') === p && k.team.includes(p) && !war(k, 'geputzt'), sagt: `${LEUTE[p]}: „${ROLLEN.kamera.wer[p][1]}“`, wirkung: KAMERA[p] })),
    kameraSelbst('Ein Handtuch darüberhängen', 'Die Kamera sieht jetzt Frottee.', { dauert: 2 }, { kostet: { handtuch: 1 }, zeige: 'immer', pleite: 'Kein Handtuch dabei.' }),
    { text: 'Das Kabel suchen', wenn: { einmal: C('kabel') }, wirkung: { einmal: C('kabel'), dauert: 3 }, chance: { kunst: 'technik', basis: 0.4 }, gut: { sagt: 'Das rote Licht geht aus. Ein anderes geht an. Egal.', wirkung: k => { nachtVon(k).kamera = 1; } }, schlecht: { sagt: 'Das war das Kabel für die Lüftung. Man hört, dass sie aus war. Und wieder angeht.', wirkung: laerm(12) } },
    kameraSelbst('Auf allen vieren darunter hindurch', 'Acht Meter Fliesen. Danach weiß man, wo hier geputzt wird. Und wo nicht.', { dauert: 8, laune: -2 }), { text: 'Ihr zuwinken', sagt: 'Sie schwenkt weiter. Aber sie hat es gesehen.', wirkung: k => { nachtVon(k).film = 1; laut(k, 5); } }] }] },
  { id: C('sicherung'), karte: 'personal', at: [14, 11], name: 'Sicherungskasten', zeichen: 'lupe', wenn: k => nachts1(k) && strom(k) && !nachtVon(k).beute, ohneMerk: true, rede: [{ sagt: 'Eine Sicherung ist mit „Alles“ beschriftet. Ohne Strom sieht die Kamera nichts, und das Schloss der Direktion springt auf. Der Speiseaufzug steht dann aber.', wahl: [
    { text: '„Alles“ ausschalten', wenn: { einmal: C('dunkel') }, zeige: 'immer', sperre: 'Einmal je Nacht. Die Sicherung ist noch warm.', sagt: 'Klack. Dunkel. Irgendwo sagt jemand: „Das war ich nicht.“ 45 Minuten, sagt das Schild.', wirkung: { einmal: C('dunkel'), loese: { [SA]: 45 }, tat: { was: 'Stromausfall ausgelöst', schwere: 12 }, zaehle: C('dunkel') } }, { text: 'Lieber nicht.' }] }] },
  { id: C('feuermelder'), karte: 'personal', at: [36, 11], name: 'Feuermelder', zeichen: 'ausruf', wenn: k => nachts1(k), ohneMerk: true, rede: [{ sagt: 'Rot, rund, hinter Glas. „Nur im Notfall.“ Wenn alles piept, fällt eine piepende Tür nicht auf. Und wer zum Sammelplatz läuft, läuft niemandem nach.', wahl: [
    { text: 'Drücken', wenn: { einmal: C('alarm') }, zeige: 'immer', sperre: 'Einmal je Nacht glaubt man es.', sagt: 'Achthundert Leute im Bademantel gehen hinaus. Sehr geordnet. Ihr geht in die andere Richtung.', wirkung: [{ wirkung: { einmal: C('alarm'), loese: { [FA]: 35 }, tat: { was: 'Fehlalarm ausgelöst', schwere: 15 }, ruf: { personal: -2 }, zaehle: C('alarm') } }, { wirkung: k => { nachtVon(k).laerm = 0; nachtVon(k).still = 1; } }] }, { text: 'Lieber nicht.' }] }] },
  { id: C('tresor'), ort: 'personal.direktion', platz: 'safe', name: 'Der Tresor', zeichen: 'safe', ohneMerk: true, rede: tresorRede },
  ...HINWEISE.map((H, i) => ({ id: C(H.id), karte: 'personal', at: H.at, name: H.name, zeichen: 'lupe', wenn: k => schritt(k) >= 1 && schritt(k) <= 3, ohneMerk: true, rede: [{ sagt: k => H.sagt(code(k)[i]), wahl: [{ text: 'Merken', wenn: k => !weiss(k, i), wirkung: k => lerne(k, i), sagt: k => (mein(k).wissen.length === 3 ? 'Gemerkt. Das waren alle drei. Reihenfolge: erst der Sport, dann der Urlaub, dann der Ärger.' : 'Gemerkt. Es steht jetzt auch am Tresor dabei.') }, { text: 'Weiter.' }] }] })),
  aufzug('aufzug-unten', true), aufzug('aufzug-oben', false),
  { id: C('wagenflucht'), ort: 'personal.waescherei', platz: 'geraet', was: 'waeschewagen', i: 3, name: 'Wäschewagen, hinten rechts', zeichen: 'hand', jagd: true, wenn: k => nachts1(k) && !!nachtVon(k).beute, ohneMerk: true, rede: [{ sagt: 'Der Wagen steht schief. Er will rollen, seit Jahren.', wahl: [
    { text: 'Hinein, Decke darüber, rollen lassen', wenn: k => k.s.flags[WEG] === 'waesche', sagt: 'Er rollt. Um zwei Ecken, an einer Putzkolonne vorbei, bis in den Flügel. Jemand sagt „Gute Nacht, Montse“.', wirkung: { versetze: { ort: 'wing-3000.flur', platz: 'geraet', was: 'putzwagen' }, dauert: 5 } },
    { text: 'Moshes Mietwagen nehmen (200 Sats)', wenn: k => k.s.flags[WEG] !== 'waesche' && besetzt(k, 'flucht') === 'moshe', kostet: { sats: 200 }, pleite: 'Moshe vermietet nicht auf Vertrauen.', sagt: 'Moshe schiebt selbst. „Rückgabe vollgetankt.“ Er meint die Handtücher.', wirkung: { versetze: { ort: 'wing-3000.flur', platz: 'geraet', was: 'putzwagen' }, dauert: 5 } },
    { text: 'Hinein und hoffen', wenn: k => fluchtweg(k) !== 'waesche', sagt: 'Ohne Decke sieht man alles. Ohne Montse bremst auch keiner.', wirkung: { versetze: { ort: 'wing-3000.flur', platz: 'geraet', was: 'putzwagen' }, dauert: 6 } }, { text: 'Lieber zu Fuß.' }] }] },
];

export const orte = { 'personal.direktion': { dicht: true, zugang: [{ einer: true, wenn: { eins: [{ hat: KEY }, { hat: GENERAL }, { nicht: { einmal: OFFEN } }, { ereignis: SA }, { alle: [{ hat: C('auftrag') }, KITTEL] }] }, sonst: 'Direktion. Abgeschlossen. „Der Direktor ist bis Januar nicht zu sprechen.“ Einen Ersatzschlüssel haben Montse in der Wäscherei und Rafa von der Haustechnik. Und in der Küche fährt ein Speiseaufzug genau hierher.' }] } };
export const zustaende = { [STECKT]: { name: 'Steckt im Speiseaufzug', art: 'schlecht', gruppe: true, tempo: 0.2, erklaert: 'Zu schwer für den Speiseaufzug. Beim Aufzug antippen: Luft anhalten, Schuhe abgeben, rufen oder kurz warten.' } };
export const wachen = [{ id: C('wache-kassette'), name: 'Etwas Goldenes in der Hand', tags: ['security'], r: 6, frist: 1.5, pause: 60, wenn: { eins: [{ traegt: KASSETTE }, { traegt: C('ananas') }] }, ausser: { zustand: 'versteckt' }, ruft: 'Was haben Sie denn da Goldenes?', folge: { wirkung: { ton: 'warn' }, jagd: { von: 'security', n: 1, grund: GRUND } } }];
