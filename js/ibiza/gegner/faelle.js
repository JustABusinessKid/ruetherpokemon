// Ibiza-Welt, Paket „gegner“: die Seite des Opfers. Nachrichten aus dem Postfach werden zu Fällen: das Zimmer sieht wirklich so aus, untergeschobenes
// Diebesgut liegt wirklich da, die Security kommt wirklich. Wer es war, steht nirgends: Es gibt drei Stellen, an denen man fragen kann, und dann einen Verdacht.
import { REG, wirke, gib, nimm, hat, rufname } from '../kern.js';
import { STUNDE } from './online.js';
import { BEUTE, UMRAEUMEN, ZETTEL, WEGE, GRUENDE } from './tafeln.js';
import { P, feind, sende, sag, buch, uhr, vz, jetzt, fehlt, beute, dingName, zimmerVon, fluegelVon, KRAEMER } from './hilfe.js';
import { post as taschenPost } from './tasche.js';

const plus = (k, n) => wirke({ fahndung: n }, k);
export const daheim = k => !!k.s.flags.zimmer && k.orte.has(k.s.flags.zimmer);
export const tatort = k => P(k).faelle.findLast(f => f.a === 'bruch' && f.st === 'da');         // so sieht 3102 gerade aus
export const kalt = (k, f) => jetzt(k) - f.t > (f.von === KRAEMER ? 6 : 72) * STUNDE;              // danach weiß keiner mehr etwas
export const offener = k => P(k).faelle.findLast(f => f.st === 'da' && f.p !== 7 && !kalt(k, f)); // da kann man noch fragen
const unterm = k => P(k).fund.find(f => !f.bo && !f.auf), taschenfund = k => P(k).fund.find(f => f.bo && !f.auf);
export const umgeraeumt = k => tatort(k)?.u || 0;

// ---------- Post ----------
export function post(k) {
  const F = feind(k), p = P(k), t = jetzt(k);
  for (const N of F.fach.post?.[F.ich] || []) {
    if (N.i <= (p.post[N.von] || 0)) continue;
    p.post[N.von] = N.i;
    if (t - N.t > 7 * 86_400_000) continue; // vor einer Woche: verjährt
    p.los = true;
    annehmen(k, F, N);
  }
}
export function annehmen(k, F, N) {
  const p = P(k), fall = x => { p.faelle.push({ i: N.i, von: N.von, name: N.name, a: N.a, st: 'neu', s: N.s & 7, p: 0, g: N.g | 0, u: N.u | 0, z: N.z | 0, b: N.b || '', bo: N.bo | 0, w: N.w | 0, o: N.o | 0, r: N.r || '', t: N.t, falsch: -1, ...x }); p.faelle.splice(0, p.faelle.length - 8); };
  if (N.a === 'bruch') { fall(N.zur && { g: 0 }); if (N.b) p.fund.push({ d: N.b, bo: N.bo | 0, i: N.i, tag: k.l.tag, auf: false }); if (N.zur && nimm(k.s, BEUTE[N.g].ding, 1)) sag(k, `In deiner Tasche fehlt etwas: ${dingName(BEUTE[N.g].ding)}. Es war ja auch nicht deins.`); if (daheim(k)) sag(k, 'War die Balkontür vorhin auch schon offen? Sieh dich im Zimmer um.'); }
  else if (N.a === 'unter') { fall({ st: 'da', bo: 1 }); p.fund.push({ d: N.b, bo: 1, i: N.i, tag: k.l.tag, auf: false }); sag(k, 'Der Page hat etwas in deine Tasche getan. Sie ist schwerer als vorhin.'); }
  else if (N.a === 'meld') { fall({ st: 'da' }); p.besuch = { g: N.g | 0, o: N.o ? 1 : 0, i: N.i, ab: uhr(k, 8) }; if (N.o) plus(k, 10); sag(k, 'An der Rezeption telefoniert jemand und sieht dabei dich an.'); }
  else if (N.a === 'ueber') { plus(k, 10); sag(k, `Aufgeflogen. ${N.name} weiß, dass du es warst. Die Rezeption weiß es jetzt auch.`); buch(k, `${N.name} hat herausgefunden, wer es war.`); }
  else if (N.a === 'frieden') sag(k, N.j === 1 ? `${N.name} schlägt einen Waffenstillstand vor. Antworten kannst du im Fehdeheft.` : N.j === 2 ? `Waffenstillstand mit ${N.name}. Zwei echte ${vz(F, 'Tage', 'Stunden')} lang rührt keiner etwas an.` : N.ja ? `${N.name} hat den Waffenstillstand gebrochen. Das kostet dort zwei Punkte.` : `${N.name} zieht das Friedensangebot zurück.`);
  else if (N.a === 'tasche') taschenPost(k, F, N);
  p.fund.splice(0, p.fund.length - 4);
}

// Das eigene Zimmer betreten: Jetzt sieht man es
export function heim(k) {
  for (const f of P(k).faelle.filter(x => x.st === 'neu')) {
    f.st = 'da';
    const l = [f.u && UMRAEUMEN[f.u].da, f.g && BEUTE[f.g].fehlt, f.z && 'Am Badspiegel hängt ein Zettel.', !f.u && !f.g && !f.z && 'Die Balkontür steht offen, und das Kopfkissen liegt anders.'].filter(Boolean);
    sag(k, `Hier war jemand. ${l[0]}`); buch(k, `In 3102 war jemand. ${l.join(' ')}`);
    wirke({ laune: -4, ton: 'alarm', ...(f.u && { flag: { 'zimmer-ordnung': 35 } }) }, k);
  }
}

// ---------- Was Spuren verraten ----------
// Bit 1 Papier und Teppich (führt in einen Flügel), Bit 2 Gesicht (führt zu einem Rüther), Bit 4 Uhrzeit und Weg
const flug = f => (f.von === KRAEMER ? 0 : fluegelVon(zimmerVon(f.von))), KR = f => f.von === KRAEMER;
const INDIZ = {
  1: f => (KR(f) ? 'Eine Klammer aus Edelstahl. Nummeriert. So etwas kauft nur jemand mit Apotheke.' : f.a === 'bruch' ? `Ein Teppichfussel. Aus Flügel ${flug(f)}, da liegt so einer.` : `Der Meldezettel ist auf Papier aus Flügel ${flug(f)} geschrieben.`),
  2: f => (KR(f) ? '„Eine Dame ganz in Weiß. Sie hat erst die Klinke desinfiziert.“' : `„Da stand einer wie ${f.r ? rufname(f.r) : 'ein Rüther'}. Nicht eurer. Der andere.“`),
  4: f => { const d = new Date(f.t); return KR(f) ? '„Mittags. Man hat mir eine Handcreme empfohlen. Ungefragt.“' : `„Ungefähr ${d.getHours()} Uhr auf meiner Uhr. ${f.a === 'bruch' ? `Kam ${WEGE[f.w]?.name || 'durch die Tür'}.` : 'Hatte es eilig.'}“`; } };
export function frage(k, bit, wo) { // eine der drei Stellen befragen → Satz
  const f = offener(k);
  if (!f) return 'Nichts Neues.';
  f.p |= bit; wirke({ dauert: 4 }, k);
  return f.s & bit ? `${wo} ${INDIZ[bit](f)}` : `${wo} Keine Spur. Da hat jemand aufgeräumt.`;
}
export const indizien = f => [1, 2, 4].filter(b => f.p & b && f.s & b).map(b => INDIZ[b](f));
export const KANN = bit => k => { const f = offener(k); return !!f && !(f.p & bit); };
const VERDAECHTIG = [['er', k => (feind(k).solo ? '' : feind(k).name)], ['kr', () => 'Krämers'], ['en', () => 'Die Engländer'], ['pu', () => 'Die Putzkolonne']];
function beschuldige(k, was) {
  const f = P(k).faelle.findLast(x => x.st === 'da'), recht = f && (was === 'er' ? !KR(f) : was === 'kr' && KR(f));
  if (!f) return 'Kein offener Fall.';
  if (!recht) { f.falsch = k.l.tag; wirke({ laune: -3, ruf: was === 'en' ? { englaender: -3 } : was === 'pu' ? { personal: -3 } : was === 'kr' ? { kraemer: -3 } : {} }, k); return 'Falsch geraten. Es gibt ein Alibi, und es ist gut. Morgen (Urlaubstag) darfst du es noch einmal versuchen.'; }
  f.st = 'zu';
  if (KR(f)) { wirke({ gib: { dosenbier: 2 }, ruf: { kraemer: 1 }, laune: 5 }, k); if (feind(k).solo) sende(k, { a: 'ueber', n: f.i }); } else sende(k, { a: 'ueber', n: f.i });
  wirke({ ...((!KR(f) || feind(k).solo) && { zustand: { 'gegner-beweis': 1140 } }) /* gegen Krämers hilft er nicht beim anderen Spieler */, tagebuch: `Fall gelöst: ${KR(f) ? 'Krämers' : f.name}.` }, k);
  return KR(f) ? 'Maita wird nicht rot. Sie wird blass, das ist die gehobene Form. „Wir haben nur gelüftet.“ Zwei Dosenbier Schweigegeld.' : `Treffer. ${f.name} bekommt Post von der Rezeption. Mit dem Beweis glaubt man dir einen Urlaubstag lang jede Meldung.`;
}
export const VERDACHT = { id: 'verdacht', nur: true, sagt: k => { const f = P(k).faelle.findLast(x => x.st === 'da'), l = f ? indizien(f) : []; return f?.falsch === k.l.tag ? 'Heute glaubt dir keiner mehr einen Verdacht. Morgen wieder.' : `${l.length ? l.join(' ') : 'Bisher weißt du nichts. Raten geht trotzdem.'} Wer war es?`; }, wahl: [
  ...VERDAECHTIG.map(([was, name]) => ({ text: name, wenn: k => !!name(k) && P(k).faelle.some(f => f.st === 'da') && P(k).faelle.findLast(f => f.st === 'da').falsch !== k.l.tag, wirkung: k => { k.zt = beschuldige(k, was); }, sagt: k => k.zt })), { text: 'Noch nicht' }] };

// ---------- Untergeschobenes ----------
export function hebAuf(k, bo) { const f = bo ? taschenfund(k) : unterm(k); if (!f) return ''; f.auf = true; gib(k.s, f.d, 1); P(k).fremd.push(f.d); P(k).fremd.splice(0, P(k).fremd.length - 6); return dingName(f.d); }
export const FUND = { id: 'fund', nur: true, sagt: k => `Da: ${k.zt || 'etwas Fremdes'}. Nicht deins. Aber jetzt in deiner Tasche. Diebesgut kann man an der Rezeption abgeben (das macht einen guten Eindruck)${Object.keys(REG.pakete.get('markt') || {}).length > 1 ? ', Micha verkaufen' : ''} oder jemandem unterschieben.`, wahl: [{ text: 'Behalten' }] };
const fremdes = k => P(k).fremd.find(d => hat(k.s, d) > 0);
function gefunden(k) { // die Putzkolonne war schneller
  const f = unterm(k); if (!f) return;
  P(k).fund = P(k).fund.filter(x => x !== f); plus(k, 15);
  const F = P(k).faelle.find(x => x.i === f.i); if (F) { F.st = 'da'; F.p |= 4; }
  wirke({ ruf: { personal: -2 }, laune: -3, tagebuch: `Die Putzkolonne hat unter deinem Kopfkissen gefunden: ${dingName(f.d)}. Es war nicht deins.` }, k);
  sag(k, `Die Putzkolonne hat unter deinem Kopfkissen etwas gefunden: ${dingName(f.d)}. Die Rezeption weiß Bescheid. ${F && F.s & 4 ? INDIZ[4](F) : ''}`.trim());
}

// ---------- Besuch von der Security ----------
const vorwurf = k => { const b = P(k).besuch; return b?.g >= 0 ? `Vorwurf: „${GRUENDE[b.g].text}.“` : 'In deiner Tasche klappert etwas, das hier gezählt wird.'; };
const konfisziert = k => { // höchstens ein Stück, zuerst das Untergeschobene
  const f = taschenfund(k), d = f ? f.d : beute(k)[0];
  if (f) P(k).fund = P(k).fund.filter(x => x !== f); else if (d) nimm(k.s, d, 1);
  return d ? dingName(d) : '';
};
function abfuehren(k) { // höchstens eine Festnahme am Urlaubstag; was dann passiert, macht das Paket fahndung
  if (k.s.werte.fahndung < 40 || k.s.einmal['gegner-festnahme'] === k.l.tag) return '';
  wirke({ einmal: 'gegner-festnahme', festnahme: 'Anonymer Hinweis' }, k);
  return ' „Sie kommen bitte mit.“';
}
export const KONTROLLE = [
  { wenn: k => !P(k).besuch?.o, sagt: k => `„Es gab einen Hinweis. Anonym. ${vorwurf(k)} Wir glauben kein Wort. Ich muss es nur gesagt haben.“ Der Zettel bleibt liegen.`, wirkung: k => { const f = P(k).faelle.find(x => x.i === P(k).besuch?.i); if (f) f.p |= 1; P(k).besuch = null; wirke({ laune: 2 }, k); }, wahl: [{ text: 'Den Zettel ansehen', wirkung: k => { const f = P(k).faelle.findLast(x => x.a === 'meld'); k.zt = f && f.s & 1 ? INDIZ[1](f) : 'Druckbuchstaben. Ausgeschnitten aus dem Tagesprogramm.'; }, sagt: k => k.zt }, { text: 'Schönen Tag noch' }] },
  { sagt: k => `„Guten Tag. Uns liegt ein Hinweis vor. ${vorwurf(k)} Darf ich in die Tasche sehen?“`, wirkung: k => { P(k).besuch.ab = uhr(k, 30); }, wahl: [ // wer wegläuft, ohne zu antworten, sieht ihn in einer halben Stunde wieder
    { text: 'Die Tasche öffnen', dauert: 5, wirkung: k => { P(k).besuch = null; const d = konfisziert(k); if (d) { plus(k, 15); k.zt = `Er findet: ${d}. „Das bleibt hier.“${abfuehren(k)} Du hast das vielleicht nie gesehen. Das sagen alle.`; } else { plus(k, -5); k.zt = 'Handtuch, Sonnencreme, Handtuch. „Alles in Ordnung. Entschuldigung.“ Er meint es fast so.'; } }, sagt: k => k.zt },
    { text: 'Sich herausreden', chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.015 }, zustand: { betrunken: -0.2, voll: -0.4, 'gegner-beweis': 0.3 } }, wirkung: k => { P(k).besuch = null; }, gut: { sagt: '„Hm. Das klingt so dumm, das denkt sich keiner aus.“ Er geht.', wirkung: k => plus(k, -5) }, schlecht: { sagt: k => k.zt, wirkung: k => { plus(k, 15); k.zt = `„Das notiere ich mir alles.“${abfuehren(k)}`; } } },
    { text: 'Zwei Dosenbier auf den Tisch stellen', kostet: { dosenbier: 2 }, pleite: 'Dafür bräuchtest du zwei Dosenbier.', zeige: 'immer', sagt: '„Ich habe hier nichts gesehen. Auch keine zwei Dosenbier.“', wirkung: k => { P(k).besuch = null; plus(k, -5); } }] }];
const besuch = { id: 'gegner-kontrolle', name: 'Security', ohneMerk: true, rede: KONTROLLE };

// ---------- Jede Urlaubsminute, jeder Tag ----------
export function minute(k) {
  const p = P(k);
  if (p.besuch && uhr(k) >= p.besuch.ab && !p.drin && !k.jagd) wirke({ komm: ['security'], tun: { frei: true, rede: besuch } }, k); // so lange, bis jemand Zeit für ihn hat
  if (k.l.min >= 690 && k.l.min < 1200 && !k.s.flags['zimmer-dnd'] && p.fund.some(f => !f.bo && !f.auf && uhr(k) > f.tag * 2000 + 690 && f.tag < k.l.tag)) gefunden(k); // die Putzkolonne kommt am Morgen danach, außer das Schild hängt draußen
  const w = fehlt(k), f = p.faelle.find(x => x.g && x.st !== 'neu' && x.a === 'bruch'); // das Fehlende ist wieder da: zurückgeholt oder ersetzt
  if (f && !(w && w.g === f.g)) { f.g = 0; if (!KR(f) || feind(k).solo) sag(k, 'In 3102 fehlt nichts mehr. Es liegt da, als wäre nie etwas gewesen.'); }
}
export function tag(k) {
  const p = P(k), f = taschenfund(k);
  p.fund = p.fund.filter(x => !x.auf);
  if (f && f.tag < k.l.tag - 1) { hebAuf(k, 1); sag(k, `Beim Umpacken fällt etwas aus deiner Tasche, das nicht dir gehört: ${dingName(f.d)}.`); }
  p.faelle = p.faelle.filter(x => x.st !== 'zu' && !(x.st === 'da' && !x.u && !x.g && kalt(k, x)));
}

// ---------- Stellen und Gespräche ----------
const ORDNUNG = k => { const f = tatort(k), l = []; if (f.u) l.push(UMRAEUMEN[f.u].da); if (f.g) l.push(BEUTE[f.g].fehlt); if (unterm(k)) l.push('Unter dem Kopfkissen ist eine Beule.'); return l.join(' ') || 'Man sieht fast nichts mehr. Aber jemand war hier.'; };
export const punkteFaelle = [
  { id: 'gegner-tatort', ort: '@zimmer', at: [3, 23], name: 'Hier war jemand', zeichen: 'lupe', ohneMerk: true, wenn: k => !!tatort(k), rede: [{ id: 'da', sagt: ORDNUNG, wahl: [
    { text: 'Den Zettel am Spiegel lesen', wenn: k => tatort(k)?.z > 0, wirkung: k => { const f = tatort(k); k.zt = `„${ZETTEL[f.z]}“ Druckschrift. Ohne Unterschrift, aber mit Ausdruck.`; f.z = 0; }, sagt: k => k.zt, weiter: 'da' },
    { text: 'Unter dem Kopfkissen nachsehen', wenn: k => !!unterm(k), wirkung: k => { k.zt = hebAuf(k, 0); }, weiter: 'fund' },
    { text: 'Den Teppich absuchen', wenn: k => KANN(1)(k) && offener(k)?.a === 'bruch', wirkung: k => { k.zt = frage(k, 1, ''); }, sagt: k => k.zt.trim(), weiter: 'da' },
    { text: 'Alles wieder herrichten (15 Minuten)', wenn: k => tatort(k)?.u > 0, dauert: 15, wirkung: k => { const f = tatort(k); k.zt = UMRAEUMEN[f.u].weg; f.u = 0; wirke({ flag: { 'zimmer-ordnung': 80 }, laune: 3 }, k); }, sagt: k => k.zt },
    { text: 'Ich weiß, wer das war', weiter: 'verdacht' }, { text: 'Später' }] }, FUND, VERDACHT] },
  // was man sieht, ohne etwas anzutippen
  { id: 'gegner-bett-quer', ort: '@zimmer', at: [3, 17], passiv: true, wenn: k => umgeraeumt(k) === 1, zeichne: { form: 'koffer', farbe: '#8A5D36', gross: 1.6 } },
  { id: 'gegner-schuhe', ort: '@zimmer', at: [2, 23], passiv: true, wenn: k => umgeraeumt(k) === 3, zeichne: { form: 'tasche', farbe: '#E0634C' } },
  { id: 'gegner-zettel', ort: '@zimmer', at: [2, 19], passiv: true, wenn: k => tatort(k)?.z > 0, zeichne: { form: 'brief', farbe: '#FFFFFF' } },
  { id: 'gegner-nachbar', karte: 'wing-3000', at: [6, 15], name: 'Nebenan klopfen', zeichen: 'tuer', ohneMerk: true, wenn: k => KANN(2)(k) && offener(k).a === 'bruch', rede: [{ sagt: 'Zimmer 3104. Hinter dem Spion bewegt sich etwas. Hier wohnt jemand, der alles sieht und auf Fragen wartet.', wahl: [
    { text: 'Fragen, wer in 3102 war', wirkung: k => { k.zt = frage(k, 2, 'Die Tür geht einen Spalt auf.'); }, sagt: k => k.zt }, { text: 'Weitergehen' }] }] }];
export const PUTZ = [{ text: 'War jemand an meinen Sachen?', wenn: KANN(4), wirkung: k => { k.zt = frage(k, 4, 'Sie sieht sich um.'); }, sagt: k => k.zt }];
export const SECURITY = [{ text: 'Wer hat mich da hingehängt?', wenn: k => KANN(2)(k) && offener(k).a !== 'bruch', wirkung: k => { k.zt = frage(k, 2, 'Er sagt es nicht. Er sagt es dann doch.'); }, sagt: k => k.zt }];
export const THEKE = [
  { text: 'Wer hat da etwas über mich abgegeben?', wenn: k => KANN(1)(k) && offener(k).a !== 'bruch', wirkung: k => { k.zt = frage(k, 1, '„Das ist vertraulich.“ Der Zettel liegt so, dass man ihn lesen kann.'); }, sagt: k => k.zt },
  { text: k => `Das ist nicht meins: ${dingName(fremdes(k))} abgeben`, wenn: k => !!fremdes(k), wirkung: k => { const d = fremdes(k); nimm(k.s, d, 1); P(k).fremd = P(k).fremd.filter(x => x !== d); plus(k, -10); wirke({ ruf: { personal: 2 }, tagebuch: `${dingName(d)} an der Rezeption abgegeben. Sie haben zweimal hingesehen.` }, k); }, sagt: '„Das ist … ehrlich.“ Jemand notiert deinen Namen. Diesmal auf der guten Liste.' }];
// Security, die einen mit klappernder Tasche sieht, will hineinsehen
export const SECURITY_NAH = [{ wenn: k => !!taschenfund(k) && !P(k).besuch, r: 4, sagt: 'Moment. Was klappert da in der Tasche?', einmal: 'tag', wirkung: k => { const f = taschenfund(k); if (f) P(k).besuch = { g: -1, o: 1, i: f.i, ab: uhr(k) }; } }];
export { taschenfund };
