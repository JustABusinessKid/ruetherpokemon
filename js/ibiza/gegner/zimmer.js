// Ibiza-Welt, Paket „gegner“, Teil 1 und 2: ins Zimmer des anderen einbrechen, dort lesen, mitnehmen, umräumen, einen Zettel lassen, Diebesgut
// unterschieben. Alles aus einem Besuch geht als eine Nachricht hinaus, sobald man wieder draußen ist. Was es beim anderen anrichtet: faelle.js.
import { stellen, wirke, nimm, hat } from '../kern.js';
import { WEGE, BEUTE, UMRAEUMEN, ZETTEL, GRUENDE } from './tafeln.js';
import { P, feind, sende, sag, buch, uhr, sperre, beute, dingName, anfuehrer, fehlt, punkte, rechnung, vz, ZIMMER, FEIND_ZIMMER, nrVon, fluegelVon } from './hilfe.js';

const MINUTEN = 30, RACHE = { 'gegner-rechnung': 0.15 };                   // wer eine Rechnung offen hat, traut sich mehr (alle Chancen dieses Pakets)
const D = k => P(k).drin, den = g => (BEUTE[g]?.name || 'das Eigene').replace(/^der /, 'den ').replace(/^./, c => c.toUpperCase());
export const drinnen = k => !!D(k) && k.orte.has(D(k).raum);
export const EINLASS = [k => !!D(k) && k.ziel === D(k).raum];              // hebt „Das ist nicht dein Zimmer“ auf, solange der Besuch läuft (kern.js zugang)

function hinein(k, w) {
  const F = feind(k);
  P(k).drin = { bis: uhr(k, MINUTEN), w, g: 0, u: 0, z: 0, b: '', bo: 0, s: WEGE[w].spur, r: anfuehrer(k), raum: F.zimmer };
  k.s.flags[FEIND_ZIMMER] = F.zimmer;
  wirke({ tat: { was: `In Zimmer ${nrVon(F.zimmer)} eingestiegen`, schwere: 25, r: 4, ...(w === 1 && { zeuge: false }) }, zustand: { 'gegner-drin': MINUTEN }, zaehle: 'gegner-einbruch', versetze: { ort: F.zimmer, platz: 'bett' } }, k);
}
export function raus(k, erwischt = false) {
  const p = P(k), x = p.drin, innen = drinnen(k);
  if (!x) return;
  const F = feind(k);
  p.drin = null;
  wirke({ ende: 'gegner-drin', ...(innen && { versetze: { ort: `wing-${fluegelVon(x.raum)}.flur`, platz: 'aufzug' } }) }, k);
  if (erwischt) { x.s = 7; wirke({ tat: { was: `In Zimmer ${nrVon(x.raum)} überrascht worden`, schwere: 10, zeuge: true }, laune: -4 }, k); sag(k, 'Die Putzkolonne steht in der Tür. „Falsches Zimmer“, sagst du. Sie schreibt sich etwas auf.'); }
  if (!x.g && !x.u && !x.z && !x.b) return erwischt || sag(k, 'Wieder draußen. Mitgenommen hast du nichts, dagelassen auch nichts. Das erfährt nie jemand.');
  const { bis, raum, ...tat } = x;
  if (!sende(k, { a: 'bruch', ...tat })) return;
  sag(k, `Wieder draußen. ${F.name} ${vz(F, 'merkt', 'merken')} es beim nächsten Blick ins Zimmer.${x.s ? '' : ' Spuren gibt es keine.'}`);
  buch(k, `In Zimmer ${nrVon(raum)} gewesen, ${WEGE[x.w].name}.`);
}
export function minute(k) {
  const x = D(k);
  if (!x) { const z = feind(k).zimmer; if (k.s.flags[FEIND_ZIMMER] !== z) k.s.flags[FEIND_ZIMMER] = z; return; }
  if (uhr(k) >= x.bis) raus(k, drinnen(k)); else if (!drinnen(k)) raus(k); // zu Fuß hinausgegangen
}

// ---------- Vor der Tür ----------
const wer = k => { const F = feind(k); return F.solo ? 'Krämer, Dr. und Familie' : F.name; };
const horch = k => { const F = feind(k), bits = GRUENDE.map((_, g) => g).filter(g => F.m >> g & 1), g = bits[k.l.tag % (bits.length || 1)]; return { F, g }; };
const TUER = [
  { wenn: k => !!sperre(k, 'bruch'), sagt: k => `Zimmer ${nrVon(feind(k).zimmer)}. Auf dem Türschild steht „${wer(k)}“. ${sperre(k, 'bruch')}`, wahl: [{ text: 'Weitergehen' }] },
  { sagt: k => `Zimmer ${nrVon(feind(k).zimmer)}. Auf dem Türschild steht „${wer(k)}“. Drinnen ist es still.${rechnung(feind(k)) ? ' Ihr habt noch eine Rechnung offen.' : ''}`, wahl: [
    { text: 'Mit der Zweitkarte öffnen', wenn: { hat: 'gegner-karte' }, zeige: 'immer', sperre: 'Du hast keine Karte dafür. Die Rezeption (6:00 bis 23:30) macht Zweitkarten für Leute, die vergesslich aussehen.', kostet: { 'gegner-karte': 1 }, wirkung: k => hinein(k, 0), sagt: 'Grün. Die Karte gilt genau einmal. Du hast eine halbe Stunde, dann kommt jemand.' },
    { text: 'Der Putzkolonne hinterhergehen', wenn: { zeit: ['10:30', '12:30'] }, zeige: 'immer', sperre: 'Die Putzkolonne macht diese Flure von 10:30 bis 12:30. Dann stehen die Türen offen.', chance: { kunst: 'bluff', basis: 0.45, traegt: { kittel: 0.45 }, ruf: { personal: 0.01 }, zustand: RACHE },
      gut: { sagt: '„Zwei Handtücher bitte, dann ist gut.“ Sie geht weiter. Die Tür bleibt offen. Eine halbe Stunde, dann kommt sie zurück.', wirkung: k => hinein(k, 1) }, schlecht: { sagt: '„Sie wohnen in 3102. Ich falte da den Schwan.“ Sie macht die Tür zu. Von außen.', wirkung: { laune: -2, ruf: { personal: -1 }, dauert: 5 } } },
    { text: 'Über den Nachbarbalkon', chance: { kunst: 'ausdauer', basis: 0.55, zustand: { ...RACHE, betrunken: -0.25, voll: -0.4 } }, dauert: 5,
      gut: { sagt: 'Ein Geländer, ein großer Schritt, ein sehr kurzes Gebet. Die Balkontür ist nur angelehnt. Eine halbe Stunde, dann kommt jemand.', wirkung: k => hinein(k, 2) },
      schlecht: { sagt: 'Auf dem Nachbarbalkon sitzt ein Herr beim Kreuzworträtsel. „Hausbesetzer, sieben Buchstaben?“ Du gehst zurück durch sein Zimmer. Er zählt nach.', wirkung: { laune: -3, tat: { was: 'Auf einem fremden Balkon gestanden', schwere: 5, zeuge: true } } } },
    { text: 'An der Tür horchen', wenn: { einmal: 'gegner-horch' }, wirkung: k => { const { F, g } = horch(k); wirke({ einmal: 'gegner-horch', dauert: 3 }, k); if (g != null) merkBit(k, F, g); k.zt = g == null ? 'Nichts. Wer hier wohnt, hat entweder ein reines Gewissen oder eine dicke Tür.' : `Jemand telefoniert: „…nein, das weiß keiner.“ Du weißt es jetzt. Vorwurf für später: „${GRUENDE[g].text}“.`; }, sagt: k => k.zt },
    { text: 'Weitergehen' }] }];
export function merkBit(k, F, g) { const p = P(k); if (p.weiss.id !== F.id) p.weiss = { id: F.id, m: 0 }; p.weiss.m |= 1 << g; }

// ---------- Drinnen ----------
const rest = k => `Noch ${Math.max(1, D(k).bis - uhr(k))} Minuten.`;
const RAUS = { text: 'Fertig, raus hier', wirkung: k => raus(k) };
const tat = (k, x, min) => { Object.assign(D(k), x); wirke({ dauert: min }, k); };
function lesen(k) {
  const F = feind(k), bits = GRUENDE.map((_, g) => g).filter(g => F.m >> g & 1), W = F.fach.weg?.[F.ich];
  for (const g of bits) merkBit(k, F, g);
  wirke({ dauert: 6 }, k);
  const album = F.solo ? 'Auf dem Nachttisch liegt ein Ordner: „Urlaub, Quittungen, A bis K“. Alphabetisch, dann nach Datum.' : `Auf dem Nachttisch liegt ein Rüther-Album: ${F.dex} drin.${F.l ? ` Daneben ein Zettel: ${F.l === 1 ? 'eine Liege reserviert' : `${F.l} Liegen reserviert`}.` : ' Reservierte Liegen: keine.'}`;
  k.zt = [album, `An der Wand hängt eine Strichliste: ${F.name} ${punkte(F, F.id)}, du ${punkte(F, F.ich)}.`, ...bits.slice(0, 2).map(g => GRUENDE[g].indiz), bits.length ? 'Das würde auch die Rezeption interessieren.' : 'Sonst nichts Verdächtiges. Das ist auch verdächtig.', W?.von === F.id ? `Und im Schrank: ${BEUTE[W.g].name}. Aus 3102.` : ''].filter(Boolean).join(' ');
}
const unter = bo => [ // höchstens sechs verschiedene Beutestücke stehen zur Wahl
  ...Array.from({ length: 6 }, (_, i) => ({ text: k => dingName(beute(k)[i]), wenn: k => !!beute(k)[i], wirkung: k => { const d = beute(k)[i]; nimm(k.s, d, 1); tat(k, { b: d, bo }, 4); }, sagt: bo ? 'Ganz unten in die Reisetasche, unter die Socken. Das geht jetzt mit spazieren, bis die Security fragt.' : 'Unters Kopfkissen. Entweder findet es der Kopf oder die Putzkolonne.' })), { text: 'Doch nicht' }];
const NICHTS = 'Unterschieben lässt sich nur Diebesgut, und du hast keins dabei. Am Buffet im La Sal liegen Vorlegelöffel.';
const innen = (id, platz, x) => ({ id: `gegner-z-${id}`, ort: `@${FEIND_ZIMMER}`, platz, zeichen: 'hand', ohneMerk: true, wenn: k => !!D(k), ...x });
const drin = [
  innen('bett', 'bett', { name: 'Bett und Nachttisch', zeichen: 'lupe', rede: [{ sagt: k => `Ein Bett, ein Nachttisch, ein fremdes Leben. ${rest(k)}`, wahl: [
    { text: 'Umsehen', wirkung: lesen, sagt: k => k.zt },
    { text: 'Diebesgut unters Kopfkissen schieben', wenn: k => !D(k).b && beute(k).length > 0, zeige: 'immer', sperre: NICHTS, weiter: 'was' }, RAUS, { text: 'Weitersuchen' }] }, { id: 'was', nur: true, sagt: 'Was soll man hier finden?', wahl: unter(0) }] }),
  innen('reisetasche', 'sitz', { name: 'Reisetasche', rede: [{ sagt: k => `Auf dem Stuhl steht eine Reisetasche. Offen. ${rest(k)}`, wahl: [
    { text: 'Diebesgut hineinlegen', wenn: k => !D(k).b && beute(k).length > 0, zeige: 'immer', sperre: NICHTS, weiter: 'was' }, RAUS, { text: 'Weitersuchen' }] }, { id: 'was', nur: true, sagt: 'Was soll mit auf Reisen gehen?', wahl: unter(1) }] }),
  innen('sideboard', 'minibar', { name: 'Sideboard', rede: [
    { sagt: k => { const F = feind(k); return D(k).g ? `Etwas fehlt hier schon. Du hast es in der Tasche. ${rest(k)}` : F.fach.weg?.[F.id] ? `Hier fehlt schon etwas. Mehr nimmt man nicht, man ist ja kein Unmensch. ${rest(k)}` : `Lauter Kleinkram, den man erst vermisst, wenn er weg ist. ${rest(k)}`; }, wahl: [
      { text: k => `${den(fehlt(k)?.g)} zurückholen`, wenn: k => !D(k).g && fehlt(k)?.von === feind(k).id, wirkung: k => tat(k, { g: fehlt(k).g }, 3), sagt: 'Deins. Stand die ganze Zeit neben dem fremden Fernseher.' },
      ...BEUTE.slice(1).map((B, i) => ({ text: `${den(i + 1)} einstecken`, wenn: k => !D(k).g && !feind(k).fach.weg?.[feind(k).id] && (k.l.tag + i) % 5 < 3 /* drei von fünf liegen heute herum */, wirkung: k => { tat(k, { g: i + 1 }, 4); wirke({ gib: { [B.ding]: 1 }, tat: { was: `${BEUTE[i + 1].name} aus Zimmer ${nrVon(D(k).raum)}`, schwere: 10, zeuge: false } }, k); }, sagt: 'Eingesteckt. Jetzt ist es Diebesgut.' })),
      RAUS, { text: 'Weitersuchen' }] }] }),
  innen('moebel', 'geraet', { was: 'sideboard', name: 'Möbel', rede: [{ sagt: k => (D(k).u ? `Hier hast du schon gewirkt. ${rest(k)}` : `Alles steht, wo es hingehört. Noch. ${rest(k)}`), wahl: [
    ...UMRAEUMEN.slice(1).map((U, i) => ({ text: U.text, wenn: k => !D(k).u, wirkung: k => tat(k, { u: i + 1 }, 8), sagt: 'Sehr schön. Man möchte dabei sein, wenn jemand heimkommt.' })), RAUS, { text: 'Weitersuchen' }] }] }),
  innen('spiegel', 'dusche', { name: 'Badspiegel', rede: [{ sagt: k => (D(k).z ? `Am Spiegel hängt dein Zettel. ${rest(k)}` : `Ein Spiegel, ein Block, ein Stift vom Haus. ${rest(k)}`), wahl: [
    ...ZETTEL.slice(1).map((t, i) => ({ text: `„${t}“`, wenn: k => !D(k).z, wirkung: k => tat(k, { z: i + 1 }, 3), sagt: 'Hängt. In Druckschrift, damit es keiner erkennt.' })), RAUS, { text: 'Weitersuchen' }] }] }),
  innen('spuren', 'safe', { name: 'Der Teppich', zeichen: 'lupe', rede: [{ sagt: k => (D(k).s ? `Auf dem Teppich sieht man, wer hier war. Wenn man hinsieht. ${rest(k)}` : `Nichts zu sehen. Hier war nie jemand. ${rest(k)}`), wahl: [
    { text: 'Eine Spur verwischen', wenn: k => D(k).s > 0, wirkung: k => tat(k, { s: D(k).s & (D(k).s - 1) }, 7), sagt: k => (D(k).s ? 'Eine weniger. Eine ist noch da.' : 'Sauberer als vorher. Hoffentlich fällt das nicht auf.') }, RAUS, { text: 'Weitersuchen' }] }] }),
  innen('balkon', 'balkon', { name: 'Balkon', zeichen: 'tuer', rede: [{ sagt: k => `Unten schläft jemand auf einer Liege. ${rest(k)}`, wahl: [RAUS, { text: 'Noch nicht' }] }] })];

// ---------- Ohne Einbruch in die Tasche des anderen: der Gepäckwagen in der Lobby ----------
function aufladen(k, i) {
  const d = beute(k)[i], F = feind(k);
  nimm(k.s, d, 1);
  if (k.rng() < 0.7 + (rechnung(F) ? 0.15 : 0)) { wirke({ dauert: 4, tat: { was: 'Etwas in fremdes Gepäck gesteckt', schwere: 5, r: 3 } }, k); sende(k, { a: 'unter', b: d, s: 0b101, r: anfuehrer(k) }); k.zt = `Anhänger drauf: „${nrVon(F.zimmer)}“. Der Page schiebt los. Es liegt gleich in der Tasche von ${F.name}.`; }
  else { wirke({ fahndung: 5, laune: -2 }, k); k.zt = 'Der Page dreht sich um. „Gehört das Ihnen?“ Nein, sagst du, und das ist die Wahrheit. Er nimmt es mit zum Fundbüro.'; }
}
const WAGEN = [
  { wenn: k => !!sperre(k, 'unter'), sagt: k => `Der Gepäckwagen. Koffer für alle Flügel. ${sperre(k, 'unter')}`, wahl: [{ text: 'Weitergehen' }] },
  { sagt: k => `Der Gepäckwagen. Alles darauf fährt gleich auf die Zimmer. Auch nach ${nrVon(feind(k).zimmer)}, zu ${feind(k).name}.`, wahl: [
    { text: k => `Diebesgut in die Tasche für ${nrVon(feind(k).zimmer)} stecken`, wenn: k => beute(k).length > 0, zeige: 'immer', sperre: NICHTS, weiter: 'was' }, { text: 'Weitergehen' }] },
  { id: 'was', nur: true, sagt: 'Der Page sucht seinen Stift. Was soll hinein?', wahl: [...Array.from({ length: 6 }, (_, i) => ({ text: k => dingName(beute(k)[i]), wenn: k => !!beute(k)[i], wirkung: k => aufladen(k, i), sagt: k => k.zt })), { text: 'Doch nicht' }] }];

export const punkteZimmer = [
  ...ZIMMER.map(id => { const nr = +nrVon(id), ort = `wing-${fluegelVon(id)}.flur`, [x, y] = stellen(ort, 'zimmertuer', nr)[0]; return { id: `gegner-tuer-${nr}`, karte: `wing-${fluegelVon(id)}`, at: [x + 0.4, y - 0.5], name: 'Türschild', zeichen: 'tuer', ohneMerk: true, wenn: k => k.s.flags[FEIND_ZIMMER] === id && !D(k) && P(k).los, rede: TUER }; }),
  ...drin,
  { id: 'gegner-gepaeck', karte: 'lobby-palace', at: [27, 32], name: 'Gepäckwagen', zeichen: 'hand', zeichne: { form: 'wagen', farbe: '#C9A24A' }, klein: true, ohneMerk: true, wenn: { zeit: ['08:00', '20:00'] }, rede: WAGEN },
  { id: 'gegner-loeffel', ort: 'la-sal.buffet', platz: 'buffet', i: 6, name: 'Vorlegelöffel', zeichen: 'hand', klein: true, ohneMerk: true, wenn: { einmal: 'gegner-loeffel-heute' }, rede: [{ sagt: 'Ein Vorlegelöffel, Silber, Gravur vom Haus. Am Buffet wird er gezählt. Einmal am Tag.', wahl: [
    { text: 'Einstecken', wirkung: { gib: { 'gegner-loeffel': 1 }, einmal: 'gegner-loeffel-heute', tat: { was: 'Vorlegelöffel eingesteckt', schwere: 10, r: 6 } }, sagt: 'Im Ärmel. Kalt. Man könnte ihn verkaufen. Oder jemandem unters Kissen legen.' }, { text: 'Liegen lassen' }] }] }];

// Die Zweitkarte an der Rezeption
export const REZEPTION = [
  { text: k => `Ich hab meine Karte für ${nrVon(feind(k).zimmer)} verloren`, wenn: [k => P(k).los && !hat(k.s, 'gegner-karte') && !sperre(k, 'bruch'), { einmal: 'gegner-karte-heute' }], wirkung: { einmal: 'gegner-karte-heute' }, chance: { kunst: 'bluff', basis: 0.5, ruf: { personal: 0.015 }, zustand: { ...RACHE, betrunken: -0.2, voll: -0.4 } },
    gut: { sagt: 'Tippen. Piepen. „Bitte sehr. Ihre dritte in dieser Woche.“ Die Karte gilt für einmal Öffnen.', wirkung: { gib: { 'gegner-karte': 1 } } },
    schlecht: { sagt: k => `„Und Ihr Name war …?“ Du sagst „${wer(k)}“. Leider als Frage.`, wirkung: { fahndung: 5, laune: -2 } } }];
