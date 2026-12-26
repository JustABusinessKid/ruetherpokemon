// Ibiza-Welt, Paket „wetten“: das Büro. Tomeu und seine Tafel, setzen, abrechnen, Kasse, Limit, Kredit, Sperre, Besuch; Pep, der höflich kassiert; der Wettschein.
import { REG, rnd, hhmm, wirke, hat, nimm, gib, gilt, karteWelt } from '../kern.js';
import { heimTuer } from '../figuren.js';
import { ORTE } from '../orte.gen.js';
import { P, TOMEU, PEP, SCHEIN, BUERO, RAUM, TISCH, SPERRTAGE, FRIST, RAHMEN, ZINS, TAFELGELD, sag, melde, dabei, tagName, mal, gesperrt, faellig, buche, schub, clamp } from './stand.js';
import { WETTEN, WETTE, programm, annahme, tafel, quote, limit, wissen, fix, gleiche, WB, WS } from './welt.js';

const ortName = o => ORTE[o]?.name || '', sats = k => k.env?.sats?.get?.() ?? 0;
let wort = ''; // was Tomeu auf die letzte Wahl antwortet (steht nicht im Stand)
const STEMPEL = Object.fromEntries(['erste', 'gewinn', 'aussenseiter', 'mitleid', 'schieber', 'gesperrt', 'kredit', 'frei', 'durchschaut', 'klein', 'umbau', 'alle'].map(e => [e, { sammle: { 'wetten-buero': `wetten-s-${e}` } }]));
export const stempel = (k, e) => wirke(STEMPEL[e], k);
export { STEMPEL };

// ---------- Setzen ----------
const offene = (k, w, tag) => P(k).scheine.filter(s => s.w === w && s.tag === tag);
function setze(k, W, i, wer = '') {
  const p = P(k), tag = annahme(k, W); wort = '';
  if (tag == null) return void (wort = '„Annahmeschluss.“ Tomeu wischt die Zeile von der Tafel.');
  const S = W.seiten(tag, k), o = wer ? [...S].sort((a, b) => quote(k, W, tag, b[0]) - quote(k, W, tag, a[0]))[0][0] : S[i]?.[0], e = wer ? 100 : Math.min(p.einsatz, limit(k));
  if (!o) return;
  if (p.scheine.length >= 8) return void (wort = '„Acht Scheine sind genug. Mehr merkt sich mein Stempel nicht.“');
  if (offene(k, W.id, tag).length >= 2) return void (wort = '„Zwei Scheine je Wette. Paragraph vier.“');
  if (sats(k) < e) return void (wort = `Für ${e} Sats reicht es nicht. „Anschreiben geht. Nur nicht umsonst.“`);
  const q = quote(k, W, tag, o), name = S.find(x => x[0] === o)[1], erst = !p.n;
  wirke({ sats: -e, zaehle: 'wetten-gesetzt' }, k);
  p.scheine.push({ w: W.id, o, tag, sats: e, q, wer }); p.umsatz += e; p.n++; p.gespielt[W.id] = 1;
  const g = (p.geld[`${W.id}:${o}`] ||= { tag, n: 0 }); if (g.tag !== tag) { g.tag = tag; g.n = 0; } g.n += e;
  if (!hat(k.s, SCHEIN)) wirke(GIB, k);
  if (erst) stempel(k, 'erste');
  if (Object.keys(p.gespielt).length >= WETTEN.length) stempel(k, 'alle');
  wort = wer ? `Hildegard legt selbst hundert hin, auf ${name}. „Der Arme. Auf den setzt ja sonst keiner.“ Tomeu stempelt: ${mal(q)}.` : `Tomeu stempelt den Schein: ${e} Sats auf ${name}, ${mal(q)}. Entschieden wird ${tag !== k.l.tag ? 'morgen ' : ''}um ${hhmm(W.um(tag))}: ${ortName(W.wo)}.`;
}
const GIB = { gib: { [SCHEIN]: 1 } };

// ---------- Abrechnen: sobald die Welt entschieden hat, egal wo die Gruppe steht ----------
export function rechneAb(k) {
  const p = P(k), fertig = p.scheine.filter(s => s.tag < k.l.tag || !WETTE[s.w]?.da(s.tag) || k.l.min >= WETTE[s.w].um(s.tag));
  if (!fertig.length) return;
  gleiche(k);
  p.scheine = p.scheine.filter(s => !fertig.includes(s));
  for (const s of fertig) {
    const W = WETTE[s.w], A = W?.da(s.tag) ? W.aus(k, s.tag) : { o: null, text: 'Diese Wette gibt es nicht mehr' }, zu = schub(k, s.w, s.tag), wer = s.wer ? 'Hildegards Schein' : 'Wettschein';
    if (zu?.auf) { p.bilanz -= s.sats; buche(k, `${A.text}. Verfallen: geschoben und gesehen`, -s.sats); melde(k, `${wer}: ${A.text}. Der Einsatz ist verfallen, Tomeu weiß von der Schiebung.`); continue; }
    if (A.o == null) { zahle(k, s.sats); buche(k, `${A.text}. Einsatz zurück`, 0); melde(k, `${wer}: ${A.text}. Der Einsatz liegt wieder an der Kasse.`); continue; }
    if (A.o !== s.o) { p.bilanz -= s.sats; p.siege = Math.max(0, p.siege - 0.5); buche(k, A.text, -s.sats); wirke({ laune: -2 }, k); melde(k, `${wer}: ${A.text}. ${s.sats} Sats gehören jetzt Tomeu.`); continue; }
    const n = Math.round(s.sats * s.q);
    zahle(k, n); p.bilanz += n - s.sats; p.siege++; buche(k, A.text, n - s.sats);
    wirke({ laune: 6, zaehle: 'wetten-gewonnen', ton: 'coin' }, k); stempel(k, 'gewinn'); if (s.q >= 5) stempel(k, 'aussenseiter'); if (s.wer) stempel(k, 'mitleid'); if (zu) stempel(k, 'schieber');
    melde(k, `${wer}: ${A.text}. Gewonnen, ${mal(s.q)}: ${n} Sats${p.schuld ? '. Pep hat es gleich verrechnet' : ' liegen an der Kasse bei Tomeu'}.`);
    if (fix(s.tag)?.w === s.w && dabei(k, 'ramona') && !p.chef && p.n >= 4) { p.chef = 1; stempel(k, 'durchschaut'); sag(k, 'Ramona blättert in ihrem Heft: „Immer wenn alle auf einen setzen, gewinnt bei Tomeus eigenen Spielen der andere. Ich habe es mit Datum.“'); }
    if (p.siege >= 3 && p.besuch + 3 <= k.l.tag) p.besuch = -k.l.tag; // Pep kommt vorbei (negativ: steht noch aus)
  }
}
// Gewinne gehen erst an die Schulden, der Rest an die Kasse
function zahle(k, n) { const p = P(k), ab = Math.min(p.schuld, n); p.schuld -= ab; p.kasse += n - ab; if (ab && !p.schuld) frei(k); }
function frei(k) { const p = P(k); p.frist = p.mahn = p.gemahnt = p.stundung = 0; if (p.pfand) { gib(k.s, p.pfand, 1); sag(k, `Pep bringt das Pfand zurück: ${REG.dinge.get(p.pfand)?.name}. Gebügelt.`); p.pfand = ''; } stempel(k, 'frei'); wirke({ loeseAus: 'wetten-mahnung' }, k); }
export function tilge(k, n) { const p = P(k), ab = Math.min(p.schuld, n, sats(k)); if (ab <= 0) return 0; wirke({ sats: -ab }, k); p.schuld -= ab; buche(k, 'Schulden getilgt', -ab); if (!p.schuld) frei(k); return ab; }

// ---------- Tomeu ----------
const tafelText = k => { const l = tafel(k); return l.length ? `Die Tafel, mit Kreide: ${l.map(([W, tag]) => `${W.name} (${tag !== k.l.tag ? 'morgen ' : ''}${hhmm(W.um(tag))})`).join(' · ')}. Limit je Schein: ${limit(k)} Sats.` : 'Die Tafel ist gewischt. „Ab sechs stehen die Frühwetten für morgen dran.“'; };
const rendite = (k, W, tag) => { // Christian rechnet: Erwartungswert der besten Seite nach dem, was die Gruppe weiß
  const ps = W.p(k, tag), weiss = wissen(k, W, tag) || (P(k).chef && fix(tag)?.w === W.id ? fix(tag).o : null), l = W.seiten(tag, k).map(([o, n]) => [n, (weiss ? (o === weiss ? 0.8 : 0.2 / (W.seiten(tag, k).length - 1)) : ps[o]) * quote(k, W, tag, o) - 1]).sort((a, b) => b[1] - a[1])[0];
  return `Christian rechnet auf dem Handy: „${l[0]}: ${l[1] >= 0 ? 'plus' : 'minus'} ${Math.abs(Math.round(l[1] * 100))} Prozent Rendite. ${l[1] > 0.1 ? 'Das ist besser als alles außer Bitcoin.' : l[1] > -0.12 ? 'Das ist eine Gebühr, keine Wette.' : 'Da kannst du die Sats gleich verbrennen.'}“`;
};
const lageText = (k, W) => {
  const tag = annahme(k, W); if (tag == null) return 'Annahmeschluss. Tomeu zuckt mit den Schultern.';
  const w = wissen(k, W, tag), S = W.seiten(tag, k), f = P(k).chef && fix(tag)?.w === W.id ? S.find(x => x[0] === fix(tag).o)?.[1] : '';
  return [`${W.name}, ${tag !== k.l.tag ? 'morgen' : 'heute'} um ${hhmm(W.um(tag))}: ${ortName(W.wo)}. Annahme bis ${hhmm(W.zu(tag))}.`, S.map(([o, n]) => `${n} ${mal(quote(k, W, tag, o))}`).join(', ') + '.',
    w && `Du weißt mehr als die Tafel: ${S.find(x => x[0] === w)?.[1]}.`, f && `In Tomeus zweitem Heft steht heute: ${f}.`, dabei(k, 'christian') && rendite(k, W, tag), wort].filter(Boolean).join(' ');
};
const wette = W => ({ id: `w-${W.id}`, nur: true, sagt: k => { const t = lageText(k, W); wort = ''; return t; }, wahl: [
  ...[0, 1, 2, 3, 4].map(i => ({ text: k => { const tag = annahme(k, W), S = W.seiten(tag, k)[i]; return `${Math.min(P(k).einsatz, limit(k))} auf ${S[1]} (${mal(quote(k, W, tag, S[0]))})`; }, wenn: k => { const tag = annahme(k, W); return tag != null && !!W.seiten(tag, k)[i]; }, wirkung: k => setze(k, W, i), weiter: `w-${W.id}` })),
  { text: 'Hildegard setzt aus Mitleid auf den Schwächsten', wenn: k => dabei(k, 'hildegard') && annahme(k, W) != null && !offene(k, W.id, annahme(k, W)).some(s => s.wer), wirkung: k => setze(k, W, 0, 'hildegard'), weiter: `w-${W.id}` },
  { text: k => `Einsatz ändern (jetzt ${P(k).einsatz})`, wirkung: k => { const p = P(k); p.einsatz = { 100: 300, 300: 1000, 1000: 100 }[p.einsatz]; }, weiter: `w-${W.id}` },
  { text: 'Zurück zur Tafel', weiter: 'tafel' }, { text: 'Gehen' }] }); // jede Seite hat einen Ausgang, der das Blatt schließt (wie am Wettschein: „Einstecken“)
const KLEIN = 'Viktor liest das Kleingedruckte, mit dem Finger. Paragraph 2: Was an der Tafel steht, gilt. Paragraph 4: zwei Scheine je Wette. Paragraph 5: Regen ist, was nass macht. Paragraph 9: Das Tafelgeld von fünf Prozent entfällt, wenn der Kunde danach fragt. Paragraph 12: Wer schiebt und gesehen wird, ist drei Tage gesperrt, der Einsatz verfällt. Paragraph 14: Das Haus darf sich irren, auch mit Absicht. „Paragraph 9“, sagt Viktor. „Ich frage hiermit.“';
export const auszahlen = { text: k => `Auszahlen (${P(k).kasse} Sats an der Kasse)`, wenn: k => P(k).kasse > 0, sagt: k => wort, wirkung: k => { const p = P(k), geld = p.klein ? 0 : Math.round(p.kasse * TAFELGELD), n = p.kasse - geld + (dabei(k, 'christian') ? (10 - ((p.kasse - geld) % 10)) % 10 : 0); p.kasse = 0; wirke({ sats: n, ton: 'coin' }, k); buche(k, 'Ausgezahlt', n);
  wort = `Tomeu zählt ${n} Sats auf den Tisch${geld ? `, ${geld} behält er als Tafelgeld` : ''}.${dabei(k, 'christian') ? ' Christian: „In Sats. Nicht in Euro, nicht in Gutscheinen, nicht in Chips.“ Tomeu rundet auf, damit er aufhört.' : ''}`; } };
export const tilgen = { text: k => `Schulden zahlen (${Math.min(P(k).schuld, sats(k))} von ${P(k).schuld} Sats)`, wenn: k => P(k).schuld > 0 && sats(k) > 0, wirkung: k => { tilge(k, P(k).schuld); }, sagt: k => (P(k).schuld ? `„Bleiben ${P(k).schuld}. Pep weiß Bescheid.“` : '„Glatt. Ich streiche Sie aus dem kleinen Heft.“') };
// Hausverbot hat zwei Gründe: beim Schieben gesehen (fliegAuf) oder drei Tage überfällig (neuerTag). Tomeu nennt den, der gilt
const wegenHeft = k => { const p = P(k); return p.mahn >= 3 && p.schuld > 0 && !Object.values(p.schub).some(s => s.auf); };
const TOMEU_REDE = [
  { wenn: gesperrt, sagt: k => (wegenHeft(k) ? `Tomeu sieht nicht auf. „Hausverbot, bis das kleine Heft glatt ist: ${P(k).schuld} Sats. Pep hat dreimal höflich gefragt.“` : `Tomeu sieht nicht auf. „Hausverbot bis einschließlich ${tagName(P(k).sperre)}. Geschoben und gesehen worden: Das Zweite nehme ich übel.“`), wirkung: k => { P(k).kennt = 1; }, wahl: [auszahlen, tilgen, { text: 'Gehen' }] },
  { id: 'start', sagt: k => { const p = P(k), t = [p.n ? ['Der Kunde.', 'Setzen Sie sich. Also: Setzen Sie.', 'Die Tafel ist frisch.'][Math.floor(rnd(k.l.tag, 961, p.n) * 3)] : 'Tomeu. Früher Bademeister, jetzt Statistik. „Gewettet wird auf alles, was hier wirklich passiert. Sie dürfen hingehen und zusehen. Das Haus gewinnt nicht. Das Haus rundet.“', p.kasse ? `An der Kasse liegen ${p.kasse} Sats für Sie.` : '', p.schuld ? `Im kleinen Heft stehen ${p.schuld} Sats, fällig ${k.l.tag >= p.frist ? 'seit' : 'am'} ${tagName(p.frist)} früh.` : '', p.siege >= 3 ? 'Er mustert dich. „Sie gewinnen oft. Für Sie runde ich jetzt ab.“' : '', p.eng >= k.l.tag ? 'Dein Limit ist halbiert.' : '', wort]; wort = ''; return t.filter(Boolean).join(' '); },
    wirkung: k => { P(k).kennt = 1; }, wahl: [
      { text: 'Die Tafel von heute', weiter: 'tafel' }, auszahlen, tilgen,
      { text: k => `Anschreiben lassen (500 Sats, zurück ${Math.round(500 * ZINS)})`, wenn: k => P(k).schuld + 500 * ZINS <= RAHMEN, zeige: 'immer', sperre: 'Mehr schreibt Tomeu nicht an.', wirkung: k => { const p = P(k); if (!p.schuld) p.frist = k.l.tag + FRIST; p.schuld += Math.round(500 * ZINS); wirke({ sats: 500 }, k); buche(k, 'Angeschrieben', 500); stempel(k, 'kredit'); }, sagt: k => `Fünf Scheine, ein Strich im kleinen Heft. „Zurück bis ${tagName(P(k).frist)} früh. Danach kommt Pep. Pep ist sehr höflich. Das ist das Schlimme.“` },
      { text: 'Viktor liest das Kleingedruckte', wenn: k => dabei(k, 'viktor') && !P(k).klein, wirkung: k => { P(k).klein = 1; stempel(k, 'klein'); }, sagt: KLEIN, dauert: 12 },
      { text: '„Es hat geregnet. In der Lobby.“', wenn: k => !!P(k).mess.sprinkler && P(k).mess.sprinkler.tag === k.l.tag && !(P(k).mess.regen?.tag === k.l.tag) && k.l.min < 900 && P(k).scheine.some(s => s.w === 'regen' && s.tag === k.l.tag && s.o === 'ja'), chance: { kunst: 'bluff', basis: 0.5 },
        gut: { sagt: 'Tomeu sieht deine nassen Schuhe an, dann Paragraph 5: „Regen ist, was nass macht.“ Er trägt ein: Regen. „Den Paragraphen schreibe ich heute Nacht um.“', wirkung: k => { P(k).mess.regen = { tag: k.l.tag, v: 1, min: Math.floor(k.l.min), t: 'lobby' }; P(k).schub.regen = { tag: k.l.tag, was: 'sprinkler', o: 'ja', n: 0, pid: '', auf: 0 }; } },
        schlecht: { sagt: '„Regen kommt von oben. Von ganz oben.“ Er zeigt zur Decke und meint den Himmel. Der Schein bleibt, wie er ist.', wirkung: { laune: -2 } } },
      { text: 'Wie läuft das hier?', sagt: 'Tafel lesen, Einsatz wählen, Schein mitnehmen. Entschieden wird dort, wo es passiert: am Platz, am Pool, vor dem La Sal. Abgerechnet wird, sobald es feststeht. Ausgezahlt wird hier. „Und wer nachhilft, den will ich nicht dabei sehen.“ Er sagt nicht: nicht nachhelfen.' },
      { text: 'Gehen' }] },
  { id: 'tafel', nur: true, sagt: k => { const t = [tafelText(k), wort].filter(Boolean).join(' '); wort = ''; return t; }, wahl: [...WETTEN.map(W => ({ text: k => { const tag = annahme(k, W); return `${W.name} · ${tag !== k.l.tag ? 'morgen ' : ''}${hhmm(W.um(tag))}`; }, wenn: k => annahme(k, W) != null, weiter: `w-${W.id}` })),
    { text: 'Micha schraubt an der Quotentafel', wenn: k => dabei(k, 'micha') && P(k).tafel !== k.l.tag, chance: { kunst: 'technik', basis: 0.7 },
      gut: { sagt: 'Micha steckt etwas hinter die Tafel, das einmal eine PS3 war. Jede Quote steht jetzt drei Zehntel höher. „Paragraph 2“, sagt Micha leise. „Was dransteht, gilt.“', wirkung: [{ wirkung: k => { P(k).tafel = k.l.tag; P(k).schub.tafel = { tag: k.l.tag, was: 'umbau', o: '', n: 0, pid: '', auf: 0 }; } }, { wirkung: { ...STEMPEL.umbau, tat: { was: 'Schiebung: Quotentafel umgebaut', schwere: 8, zeuge: false } } }], weiter: 'tafel' },
      schlecht: { sagt: 'Die Tafel piept. Tomeu dreht sich langsam um. Micha hält einen Schraubenzieher hoch. „Der lag hier.“', wirkung: k => fliegAuf(k, 'tafel', 'Die Quotentafel piept jetzt bei jedem, der vorbeigeht.') } },
    { text: 'Zurück', weiter: 'start' }, { text: 'Gehen' }] },
  ...WETTEN.map(wette)];

// ---------- Auffliegen: gesperrt, die Scheine auf diese Wette verfallen, der Geschädigte merkt es sich ----------
export const GESCHAEDIGT = { volley: 'strand-volley-team', cup: 'gaeste-cup-england', tennis: 'gaeste-herbert', wasserball: 'wetten-orcas', reihe: 'gaeste-englaender', tuecher: 'gaeste-englaender', bier: 'gaeste-englaender', show: 'gaeste-animateur', schlange: 'gaeste-kellner', schlafen: 'wetten-colin', tafel: TOMEU, regen: TOMEU, strom: 'gaeste-rezeption' };
export function fliegAuf(k, w, text = '', wen = GESCHAEDIGT[w]) {
  const p = P(k), s = (p.schub[w] ||= { tag: k.l.tag, was: 'gesehen', o: '', n: 0, pid: '', auf: 0 });
  s.auf = 1; p.sperre = k.l.tag + SPERRTAGE;
  if (w === 'tafel') p.tafel = 0;
  buche(k, `Aufgeflogen: ${WETTE[w]?.name || 'die Tafel'}`);
  wirke({ merkeBei: { [wen || TOMEU]: { geschoben: '+1' }, [TOMEU]: { gesehen: '+1' } }, ruf: { personal: -2 }, laune: -4, zaehle: 'wetten-aufgeflogen', ...STEMPEL.gesperrt }, k);
  sag(k, `${text} Tomeu erfährt es vor dem Abpfiff: Hausverbot im Büro bis ${tagName(p.sperre)}, und was du darauf gesetzt hast, verfällt.`.trim());
}
// Eine Schiebung: steht im Stand (für den Tag, den sie trifft) und ist eine Tat. Sieht einer vom Haus zu, fliegt sie auf (index.js on.tat)
export let letzte = '', opfer = '';
export function schiebe(k, w, x, tat, ziel = k.l.tag) {
  P(k).schub[w] = { tag: ziel, was: '', o: '', n: 0, pid: '', auf: 0, ...x }; letzte = w; opfer = tat.wen || '';
  wirke({ tat: { schwere: 8, r: 7, ...(dabei(k, 'micha') && tat.technik && { zeuge: false }), was: `Schiebung: ${tat.was}`, ...(tat.schwere && { schwere: tat.schwere }) }, zaehle: 'wetten-geschoben' }, k);
  letzte = '';
}

// ---------- Pep: Schulden und Besuch. Er bleibt höflich und ist überall ----------
const M = { ereignis: 'wetten-mahnung' }, PEP_WO = [['07:00', 'la-sal', 'wartet am Buffet neben den Tellern'], ['10:30', 'pool-palace', 'steht am Pool im Anzug'], ['13:00', 'bossa', 'trinkt an der Poolbar ein Wasser'], ['15:00', 'pool-palace', 'steht am Pool im Anzug'], ['18:30', 'la-sal', 'wartet am Buffet neben den Tellern'], ['21:30', 'wing-3000.flur', 'wartet auf dem Flur vor dem Zimmer']];
const pfaende = k => { const l = Object.keys(k.s.tasche).filter(id => hat(k.s, id) && id !== SCHEIN && id !== 'zimmerkarte' && REG.dinge.get(id)).sort((a, b) => (REG.dinge.get(b).hehler || 0) - (REG.dinge.get(a).hehler || 0)); return l[0] || ''; };
const PEP_REDE = [
  { wenn: k => P(k).besuch === -k.l.tag || (P(k).besuch < 0 && !faellig(k)), sagt: 'Pep hält dir die Tür auf, die gar nicht da ist. „Herr Tomeu gratuliert zu den Gewinnen. Er lässt fragen, ob Sie ein System haben. Er fragt nur. Ich schreibe nur mit.“', wirkung: k => { P(k).besuch = k.l.tag; }, wahl: [
    { text: '„Glück.“', chance: { kunst: 'bluff', basis: 0.5 }, gut: { sagt: '„Glück.“ Er schreibt es auf. Mit zwei Ausrufezeichen. „Das wird ihn beruhigen.“' }, schlecht: { sagt: '„Glück“, schreibt Pep. Dann, kleiner: „glaubt er nicht.“ Dein Limit ist für drei Tage halbiert.', wirkung: k => { P(k).eng = k.l.tag + 3; } } },
    { text: '„Ich sehe einfach hin.“', sagt: '„Das ist erlaubt“, sagt Pep. „Leider.“ Dein Limit ist für drei Tage halbiert. Dafür nickt er dir ab jetzt zu.', wirkung: [{ wirkung: k => { P(k).eng = k.l.tag + 3; } }, { wirkung: { ruf: { personal: 1 } } }] },
    { text: '„Ich höre auf zu gewinnen.“', sagt: '„Das sagen alle. Die meisten halten es.“ Er verbeugt sich.', wirkung: k => { P(k).siege = 1; } }] },
  { wenn: faellig, sagt: k => { const p = P(k); return `${['„Verzeihung. Nur eine Erinnerung.“', '„Ich störe ungern zweimal.“', '„Ich war so frei, Ihrer Mutter einen guten Tag zu wünschen.“'][Math.min(2, p.mahn)]} Pep zeigt eine Seite im kleinen Heft: ${p.schuld} Sats, fällig seit ${tagName(p.frist)}. Er riecht nach Lavendel und hat sehr viel Zeit.`; }, wirkung: k => { P(k).gemahnt = k.l.tag; }, wahl: [
    { text: k => `Alles zahlen (${P(k).schuld} Sats)`, wenn: k => sats(k) >= P(k).schuld, zeige: 'immer', sperre: 'So viel hast du nicht dabei.', wirkung: k => { tilge(k, P(k).schuld); }, sagt: '„Sehr freundlich.“ Er quittiert mit Füller, pustet die Tinte trocken und ist weg, bevor du „bitte“ sagen kannst.' },
    { text: 'Zahlen, was da ist', wenn: k => sats(k) > 0 && sats(k) < P(k).schuld, wirkung: k => { tilge(k, sats(k)); }, sagt: k => `„Ein Anfang.“ Bleiben ${P(k).schuld}. „Ich komme wieder vorbei. Überall.“` },
    { text: '„Morgen. Bestimmt.“', wenn: k => P(k).stundung < P(k).frist, chance: { kunst: 'mitleid', basis: 0.45 }, gut: { sagt: '„Morgen ist ein schönes Wort.“ Er trägt es ein. Ein Tag Aufschub, zehn Prozent dazu.', wirkung: k => { const p = P(k); p.schuld = Math.round(p.schuld * ZINS); p.frist = k.l.tag + 1; p.stundung = p.frist; p.mahn = 0; wirke({ loeseAus: 'wetten-mahnung' }, k); } },
      schlecht: { sagt: k => { const t = wort; wort = ''; return t; }, wirkung: k => { const p = P(k), d = p.pfand ? '' : pfaende(k); wort = p.pfand ? '„Sie haben mir schon etwas dagelassen.“ Er bleibt stehen. Er hat Zeit.' : '„Dann nehme ich etwas in Verwahrung.“ Er sieht in deine Tasche und findet nichts, was er tragen möchte. Er bleibt stehen.'; if (d) { nimm(k.s, d, 1); p.pfand = d; wort = `„Dann nehme ich etwas in Verwahrung.“ Er nimmt: ${REG.dinge.get(d).name}. Mit beiden Händen, wie ein Geschenk.`; } } } },
    { text: 'Weitergehen', sagt: '„Selbstverständlich.“ Pep geht mit. Drei Schritte hinter dir, bis zur nächsten Ecke.', wirkung: { laune: -3 } }] },
  { sagt: ['Pep. Kundenbetreuung. „Ich bin nur da, wenn etwas offen ist. Heute ist nichts offen. Das freut mich für uns beide.“', '„Ein schöner Tag. Ich habe ihn mir notiert.“'] }];
const pep = { id: PEP, name: 'Pep', zeigName: true, tags: ['wetten'], look: { haut: '#D9A87A', haar: '#2A2A30', hemd: '#F4F1E8', hose: '#3A3A44', kurz: false, hand: 'klemmbrett', brille: true },
  tag: [{ von: '05:30', weg: true }, ...PEP_WO.map(([von, ort, tut]) => ({ von, ort, tut, wenn: M })),
    { von: '15:30', ort: 'pool-ovalada', tut: 'gibt am ovalen Pool einen Umschlag ab', wenn: { ereignis: 'wetten-umschlag-wasserball' } }, { von: '14:40', ort: 'kinder-liegewiese', tut: 'gibt an der Liegewiese einen Umschlag ab', wenn: { ereignis: 'wetten-umschlag-schlafen' } }, { von: '19:20', ort: 'the-stage', tut: 'gibt am Theater einen Umschlag ab', wenn: { ereignis: 'wetten-umschlag-show' } }, { von: '23:30', weg: true }].sort((a, b) => a.von.localeCompare(b.von)),
  nah: [{ wenn: faellig, r: 5, sagt: ['Guten Tag. Nur, damit Sie mich gesehen haben.', 'Ich warte gern.'], einmal: 'besuch' }],
  rede: PEP_REDE };
const UMSCHLAG = { sagt: 'Pep steht neben dem, der hier gleich pfeift, zählt oder ansagt, und hält einen Umschlag hinter dem Rücken. „Ich bringe nur Grüße von Herrn Tomeu.“', wahl: [
  { text: 'In den Umschlag schauen', chance: { kunst: 'technik', basis: 0.4, hat: { [SCHEIN]: 0.1 } }, gut: { sagt: k => `Du stolperst, er fängt dich, der Umschlag fällt. Darin: Geld und ein Zettel mit einem einzigen Wort. ${fix(k.l.tag) ? `„${WETTE[fix(k.l.tag).w].seiten(k.l.tag, k).find(x => x[0] === fix(k.l.tag).o)?.[1]}.“` : ''} Tomeu schiebt selbst.`, wirkung: [{ wirkung: k => { P(k).chef = 1; } }, { wirkung: STEMPEL.durchschaut }] }, schlecht: { sagt: '„Der ist zugeklebt“, sagt Pep freundlich und klebt ihn vor deinen Augen noch einmal zu.' } },
  { text: 'Nichts gesehen haben' }] };
pep.rede = [{ wenn: k => /Umschlag/.test(k.tut || ''), ...UMSCHLAG }, ...PEP_REDE];
const mahnWache = { id: 'wetten-mahnt', name: 'Pep', figur: PEP, r: 6, frist: 1.2, pause: 240, ruft: 'Verzeihung. Hätten Sie eine Minute?', wenn: k => faellig(k) || P(k).besuch === -k.l.tag, ausser: { zustand: 'versteckt' }, folge: { rede: PEP_REDE } };
// Jeden Morgen: Zins, Mahnstufe, Pep läuft los. Am dritten Tag erfährt es die Familie, das Büro ist zu
export function neuerTag(k) {
  const p = P(k);
  for (const key of ['schub', 'mess', 'wissen', 'geld']) for (const [id, v] of Object.entries(p[key])) if (v.tag < k.l.tag - 1) delete p[key][id];
  p.siege = Math.max(0, p.siege - 0.5);
  if (p.schuld > 0 && k.l.tag > p.frist) { p.mahn++; p.schuld = Math.min(5000, Math.round(p.schuld * ZINS)); if (p.mahn >= 3 && p.sperre < k.l.tag) { p.sperre = k.l.tag; wirke({ ruf: { familie: -2 }, merkeBei: { 'familie-hildegard': { schulden: '+1' } } }, k); } }
  if (faellig(k) || p.besuch < 0) { if (p.besuch < 0) p.besuch = -k.l.tag; wirke({ loese: { 'wetten-mahnung': 1090 } }, k); if (faellig(k)) sag(k, `Im kleinen Heft bei Tomeu stehen ${p.schuld} Sats, fällig seit ${tagName(p.frist)}. Pep ist unterwegs. Er grüßt schon von Weitem.`); }
  const f = fix(k.l.tag); if (f) { const W = WETTE[f.w], von = W.zu(k.l.tag) - 40; k.s.eigen = { ...k.s.eigen, [`wetten-umschlag-${f.w}`]: { tag: k.l.tag, von, bis: von + 30 } }; }
}

// ---------- Der Wettschein in der Tasche ----------
const scheinText = k => { const p = P(k), l = p.scheine; return [l.length ? `Offen: ${l.map(s => { const W = WETTE[s.w]; return `${s.sats} auf ${W.seiten(s.tag, k).find(x => x[0] === s.o)?.[1] || s.o} (${W.name}, ${mal(s.q)}), ${s.tag !== k.l.tag ? 'morgen ' : ''}${hhmm(W.um(s.tag))}, ${ortName(W.wo)}`; }).join(' · ')}.` : 'Kein Schein offen.', p.kasse ? `An der Kasse liegen ${p.kasse} Sats.` : '', p.schuld ? `Schulden: ${p.schuld} Sats, fällig ${tagName(p.frist)} früh.` : '', gesperrt(k) ? `Hausverbot bis ${tagName(p.sperre)}.` : '',
  dabei(k, 'ramona') ? `Ramona führt Buch: ${p.n} Scheine, ${p.umsatz} Sats gesetzt, unterm Strich ${p.bilanz >= 0 ? 'plus' : 'minus'} ${Math.abs(p.bilanz)}.${p.schuld && k.l.tag + 1 >= p.frist ? ' „Und morgen früh ist das Heft fällig. Ich sage es nur.“' : ''}` : ''].filter(Boolean).join(' '); };
const naechste = k => P(k).scheine.map(s => WETTE[s.w]).find(Boolean) || null;
// Stadt, Dach, Tunnel, Meer und ihre Räume hängen nicht am Türnetz: Von dort gibt es keine Spur zum Ziel, der Rahmen löscht sie stumm. → der Satz der Karte, wie es zurückgeht, sonst ''
const fern = k => { for (let id = k.karte, n = 0; id && id !== 'out' && n < 6; n++) { const w = karteWelt(id); if (w?.hin || w?.zurueck) return w.zurueck || 'Von hier führt kein Weg dorthin.'; id = heimTuer(k.env?.karten || {}, id)?.karte; } return ''; };
const SCHEIN_REDE = { id: 'wetten-schein-blatt', name: 'Wettschein', bild: 'ibiza-welt/wetten/schein', ohneMerk: true, rede: [{ id: 'heute', sagt: scheinText, wahl: [
  { text: 'Hingehen und zusehen', wenn: k => !!naechste(k), sagt: k => `${naechste(k).name}: ${ortName(naechste(k).wo)}.${fern(k) && ` Das ist im Hotel. ${fern(k)}`}`, wirkung: k => { if (!fern(k)) k.s.flags['ziel-ort'] = naechste(k).wo; } },
  { text: 'Zu Tomeu', wenn: k => P(k).kasse > 0 || !P(k).scheine.length, wirkung: k => { if (!fern(k)) k.s.flags['ziel-ort'] = REG.figuren.get(TOMEU).tag[0].ort; }, sagt: k => (fern(k) ? `Das Büro ist im Hotel, hinter dem Xtra Time. ${fern(k)}` : 'Der Weg zum Büro ist markiert.') },
  { text: 'Die letzten Ergebnisse', weiter: 'buch' }, { text: 'Einstecken' }] },
  { id: 'buch', nur: true, sagt: k => P(k).buch.slice(-6).reverse().map(e => `${e.tag === k.l.tag ? 'heute' : tagName(e.tag)}: ${e.text}${e.sats ? ` (${e.sats > 0 ? '+' : '−'}${Math.abs(e.sats)})` : ''}`).join(' · ') || 'Noch nichts entschieden.', wahl: [{ text: 'Zurück', weiter: 'heute' }, { text: 'Einstecken' }] }] };

// ---------- Was man hört (Blatt „Heute“): die Wetten des Tages mit Ort und Zeit; vorher nur das Gerücht ----------
export function gehoert(k) {
  const p = P(k), tag = k.l.tag;
  if (!p.kennt) return k.l.min >= 600 ? [{ jetzt: false, text: 'Hinter dem Xtra Time soll einer Wetten annehmen. Auf alles. Barry kennt ihn', ort: BUERO }] : [];
  const meine = p.scheine.filter(s => s.tag === tag).map(s => s.w);
  return [...programm(tag).filter(W => k.l.min < W.um(tag)).map(W => ({ jetzt: k.l.min >= W.zu(tag), text: `Wette: ${W.name}${meine.includes(W.id) ? ' (du hast einen Schein)' : ''}${k.l.min < W.zu(tag) ? `, Annahme bis ${hhmm(W.zu(tag))}` : ''}`, wann: hhmm(W.um(tag)), ort: W.wo })),
    ...(p.kasse ? [{ jetzt: true, text: `Bei Tomeu liegen ${p.kasse} Sats an der Kasse`, ort: REG.figuren.get(TOMEU).tag[0].ort }] : [])];
}

const tomeu = { id: TOMEU, name: 'Tomeu', zeigName: true, tags: ['wetten'], look: { haut: '#C98F62', haar: '#E8E4DA', hemd: '#2E6B5A', hose: '#EDE6D2', kurz: false, hut: 'stroh', brille: true, hand: 'klemmbrett' },
  tag: [{ von: '05:30', ...TISCH, tut: 'führt hinter dem Xtra Time die Tafel' }],
  nah: [{ wenn: gesperrt, r: 4, sagt: 'Sie nicht. Sie wissen, warum.', einmal: 'besuch' }, { wenn: k => P(k).kasse > 0, r: 4, sagt: 'An der Kasse liegt etwas für Sie.', einmal: 'besuch' }, { r: 3, sagt: ['Die Tafel ist frisch.', 'Annahmeschluss ist Annahmeschluss.'], einmal: 'tag' }],
  plausch: [['Tomeu, was sagt die Statistik?', 'Dass du fragst, statt zu setzen.'], ['Früher war mehr Regen.', 'Früher hast du auch verloren.']], rede: TOMEU_REDE };
export default {
  figuren: [tomeu, pep], wachen: [mahnWache],
  dinge: [{ id: SCHEIN, name: 'Wettschein', bild: 'ibiza-welt/wetten/schein', stapel: 1, text: 'Gestempelt von Tomeu. Was offen ist, wann es sich entscheidet und wo man zusehen kann.', benutzen: { bleibt: true, wirkung: { tun: { rede: SCHEIN_REDE } }, sagt: '' } }],
  punkte: [{ id: 'wetten-tafel', ...(RAUM ? { ort: 'hinterzimmer.tafel', platz: 'geraet', was: 'flipchart' } : { ort: BUERO, platz: 'tisch', i: 0 }), name: 'Tomeus Tafel', bild: 'ibiza-welt/wetten/tafel', rede: [{ sagt: k => `${tafelText(k)}${P(k).tafel === k.l.tag ? ' Hinter der Tafel summt etwas.' : ''} Gesetzt wird bei Tomeu.`, wirkung: k => { P(k).kennt = 1; }, wahl: [{ text: 'Aha' }] }] }],
  ereignisse: [{ id: 'wetten-mahnung', name: 'Pep ist unterwegs', chance: 0, dauer: 1090, still: true }, ...['wasserball', 'schlafen', 'show'].map(w => ({ id: `wetten-umschlag-${w}`, name: 'Ein Umschlag wird abgegeben', chance: 0, dauer: 30, still: true }))],
  anhang: [{ figur: 'gaeste-barry', wahl: [{ text: 'Gibt es auch größere Wetten?', wenn: k => !P(k).kennt, sagt: `Barry schaut sich um. „Hinter dem Xtra Time sitzt Tomeu. ${RAUM ? 'In der Mauernische ist eine Tür ohne Klinke: zweimal klopfen. ' : ''}Der nimmt alles: Handtücher, Regen, die Schlange vor dem La Sal. Sag, Barry schickt dich. Sag es leise.“`, wirkung: [{ wirkung: k => { P(k).kennt = 1; } }, { wirkung: { kennt: BUERO, flag: { 'ziel-ort': BUERO } } }] }] },
    { figur: 'familie-hildegard', nah: [{ wenn: { merk: { schulden: 1 } }, r: 4, sagt: 'Junge, da war ein Herr. Sehr höflich. Du schuldest ihm Geld?', einmal: 'tag', wirkung: { laune: -3 } }] }],
  stempel: { ...STEMPEL, schein: GIB },
};
export { WB, WS };
