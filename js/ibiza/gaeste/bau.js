// Ibiza-Welt, Paket „gaeste“: Baukasten. Aus einem Plan mit Sprüchen werden Tagesablauf (tag) und Gespräch (rede) einer Figur.
// Jeder Planeintrag, an dem die Figur in der Welt ist, trägt tut (was sie dort tut) und sag (ihr Spruch dort):
//   warte: Spruch, während sie auf den Beginn einer Animation wartet
//   sag: 'Text' | ['Text', …] | { '<ort>': 'Text', … } (bei Runden: je Ort der Runde ein eigener Spruch)
// So hat jede Figur zu jedem Ort und jeder Phase ihres Plans einen eigenen Spruch (test/ibiza-welt/gaeste-plan.test.mjs prüft es).
import { minuten, hhmm, SPERRSTUNDE, TAG1, wirke } from '../kern.js';
import { PROGRAMM_BY_ID } from './programm.js';

export const SONNE = { wetter: 'schoen' };
export const einer = w => k => wirke(w, { ...k, fuer: [k.s.wer] }); // trifft nur den, der es tut, nicht die ganze Gruppe (die Wade, der Hunger nach dem Spiel)
const und = (a, b) => (a && b ? { alle: [a, b] } : a || b);
// Regen draußen: Nicht alle gehen hinein. Ein Teil der Gäste (unter: Anteil) drängt sich dort unter, wo sie gerade sind: unter Schirme, Pergolen, an
// die überdachte Poolbar. Steigt das Wasser (Flut), bleiben nur ein paar an den Theken stehen, sitzen oder liegen tut dann draußen niemand
// Bei Gewitter und solange Pool und Strand geräumt sind (chaos/gewitter-welt.js), stellt sich draußen keiner mehr unter: Dann gilt ihr Eintrag für drinnen
export const REGEN = { wetter: 'regen', nicht: { eins: [{ wetter: ['flut', 'gewitter'] }, { ereignis: 'chaos-g-raeumung' }] } }, FLUT = { wetter: 'flut' };
export const NIESEL = { wetter: 'regen', nicht: { wetter: ['flut', 'gewitter'] } };
const DACH = {
  schirm: { platz: 'schirm', tut: 'drängt sich bei Regen unter einen Sonnenschirm', sag: ['Das ist ein Sonnenschirm. Er weiß es nur noch nicht.', 'Links bin ich trocken. Rechts bin ich im Urlaub.', 'Zu sechst unter einem Schirm. So lernt man Leute kennen.'] },
  theke: { platz: 'theke', als: { hand: 'glas' }, tut: 'stellt sich bei Regen an der Poolbar unter', sag: ['Unterstellen kostet nichts. Trinken auch nicht. Also beides.', 'Die Bar hat ein Dach. Mehr Hotel brauche ich gerade nicht.', 'Das zieht vorbei. Sagt der Barmann. Seit zwei Getränken.'] },
  pergola: { platz: 'sitz', als: { hand: 'glas' }, tut: 'sitzt den Schauer unter der Pergola aus', sag: ['Hier tropft es nur auf den Salat.', 'Wir bleiben sitzen. Der Stuhl ist trocken, solange man sitzt.', 'Der Kellner fragt, ob wir reinwollen. Wir haben Meerblick. Theoretisch.'] },
  flut: { platz: 'theke', als: { hand: 'glas' }, tut: 'steht mit nassen Füßen an der Poolbar', sag: ['Poolbar. Jetzt stimmt es endlich.', 'Bis zum Knöchel ist es Wetter. Ab dem Knie ist es Flut.', 'Ich gehe, wenn der Hocker schwimmt.'] },
};
const SCHIRME = ['pool-palace', 'pool-white-island', 'kinderpool-palace', 'wasserpark', 'la-sal-terrasse', 'sa-figuera', 'first-wine-terrasse', 'garten-palace', 'garten-nord', 'garten-white-island', 'strand-palace', 'strand-mitte', 'strand-ost', 'strand-nassau', 'strand-tanit', 'strand-beachouse'];
const UNTER = { ...Object.fromEntries(SCHIRME.map(o => [o, ['schirm', o]])), bossa: ['theke', 'bossa'], 'pool-ovalada': ['theke', 'shake-it'], 'shake-it': ['theke', 'shake-it'], olivera: ['theke', 'olivera'], 'portofino-terrasse': ['pergola', 'portofino-terrasse'], 'il-palazzo-terrasse': ['pergola', 'il-palazzo-terrasse'] };
const POOLBAR = { bossa: 'bossa', 'pool-palace': 'bossa', 'pool-ovalada': 'shake-it', 'shake-it': 'shake-it', olivera: 'olivera', 'pool-white-island': 'olivera' };
function unterstand(von, { ort, runde, wenn, unter = 0.5 }) {
  const o = ort || runde?.[0], U = UNTER[o], bar = POOLBAR[o];
  if (!unter || !U) return [];
  return [{ von, ...DACH[U[0]], ort: U[1], voll: { ort: o }, teil: unter, wenn: und(wenn, REGEN) }, ...(bar ? [{ von, ...DACH.flut, ort: bar, teil: unter / 3, wenn: und(wenn, FLUT) }] : [])];
}
// bei schönem Wetter der erste Eintrag, sonst der zweite (drinnen); im Regen bleibt ein Teil draußen unter dem nächsten Dach (unter: 0 = keiner)
export const wetter = (von, { unter, ...draussen }, drinnen) => [{ von, ...draussen, wenn: und(draussen.wenn, SONNE) }, ...unterstand(von, { ...draussen, unter }), { von, ...drinnen }];
// Sondereinträge (sonder: true): gelten nur während eines Ereignisses bzw. an bestimmten Wochentagen. Hat eine Zeit nur solche, setzt
// der Baukasten dahinter fort, was vorher galt (sonst endete der Anspruch auf den Platz mit der Zeit des Sondereintrags).
export const bei = (von, ereignis, e) => ({ von, ...e, wenn: und({ ereignis }, e.wenn), sonder: true, vorher: { id: ereignis, wenn: e.wenn } });   // nur während dieses Ereignisses
export const am = (von, tag, e) => ({ von, ...e, wenn: und({ tag }, e.wenn), sonder: true });              // nur an diesen Wochentagen
export const WEG = von => ({ von, weg: true });
function fortsetzen(plan) {
  const out = [];
  let std = [];
  for (const von of [...new Set(plan.map(e => e.von))].sort((a, b) => minuten(a) - minuten(b))) {
    const hier = plan.filter(e => e.von === von), eigen = hier.filter(e => !e.sonder);
    if (eigen.length) std = eigen;
    out.push(...hier, ...(eigen.length ? [] : std.map(({ legt, ...e }) => ({ ...e, von }))));
  }
  return out.map(({ sonder, vorher, ...e }) => e);
}

// Runden schon hier in einzelne Einträge auflösen: So lassen sich Einträge, die den ganzen Tag gelten (ueberall: Feueralarm),
// vor jeden Schritt setzen. Der Rahmen nimmt bei gleicher Zeit den ersten Eintrag, dessen Bedingung gilt.
function schritte(plan, ende) {
  const zeiten = [...new Set(plan.map(e => minuten(e.von)))].sort((a, b) => a - b), out = [];
  for (const e of plan) {
    if (!e.runde?.length) { out.push(e); continue; }
    const v0 = minuten(e.von), bis = zeiten.find(z => z > v0) ?? ende, { runde, takt = 20, ...rest } = e;
    for (let k = 0; v0 + k * takt < bis; k++) out.push({ ...rest, von: hhmm(v0 + k * takt), ort: runde[k % runde.length], kreis: runde, nr: k });
  }
  return out;
}
// Wer bei einer Animation mitmacht, geht schon frueher Urlaubsminuten vorher los und wartet dort: So ist zum Beginn die Runde komplett, und
// man sieht die Leute hinziehen. Ein Ereignis gilt erst ab seinem Beginn, darum hängt der Hinweg an Wochentag und Wetter des Programms.
const hinweg = (plan, warte, frueher) => plan.flatMap(e => {
  const P = warte && e.vorher && PROGRAMM_BY_ID[e.vorher.id];
  return P ? [{ ...e, von: hhmm(minuten(P.um) - frueher), wenn: und(und({ tag: P.tage }, P.wenn), e.vorher.wenn), vorher: null, als: { ...e.als, bewegt: undefined }, tut: 'wartet, bis es losgeht', sag: warte }, { ...e, von: P.um }] : [e];
});
// → Figur für das Paket. vor: Gesprächseinträge vor den Sprüchen des Plans (Gedächtnis, Ruf, Ereignisse), wahl: Optionen unter jedem
// Spruch, ueberall: Planeinträge ohne von, die zu jeder Zeit gelten, in der die Figur in der Welt ist (mit eigener Bedingung)
export function figur({ plan, vor = [], wahl = [], sonst = '…', ueberall = [], warte = null, frueher = 28, ...rest }) {
  const flach = fortsetzen(hinweg(schritte(plan, rest.nachts ? TAG1 : SPERRSTUNDE), warte, frueher)), da = [...new Set(flach.filter(e => !e.weg).map(e => e.von))];
  const alle = [...da.flatMap(von => ueberall.map(e => ({ von, ...e }))), ...flach];
  const tag = [], auto = [], gesehen = new Set();
  for (const { sag, ...t } of alle) {
    tag.push(t);
    if (t.weg) continue;
    if (!t.tut || sag == null) throw new Error(`gaeste: ${rest.id} um ${t.von} ohne tut oder Spruch`);
    const jeOrt = sag && typeof sag === 'object' && !Array.isArray(sag);
    const key = `${t.tut}|${jeOrt ? t.ort : ''}`;
    if (gesehen.has(key)) continue;
    gesehen.add(key);
    if (jeOrt) { if (sag[t.ort] == null) throw new Error(`gaeste: ${rest.id} „${t.tut}“ ohne Spruch für ${t.ort}`); auto.push({ wenn: { tut: t.tut, bei: t.ort }, sagt: sag[t.ort], wahl }); }
    else auto.push({ wenn: { tut: t.tut }, sagt: sag, wahl });
  }
  return { ...rest, tag, rede: [...vor, ...auto, { sagt: sonst, wahl }] };
}
// Heute schon geschehen? (Gegenstück zur Bedingung einmal, die „heute noch nicht“ heißt)
export const heute = key => ({ nicht: { einmal: key } });
// Zimmertüren eines Flügels (ohne die des eigenen Zimmers 3102): Dort kommen Gäste morgens heraus und gehen abends hinein
import { ORTE } from '../orte.gen.js';
export const tueren = fl => ORTE[`${fl}.flur`].spots.zimmertuer.map(p => p[2]).filter(n => n !== 3102);
export const heim = (von, fl, tut, sag, x = {}) => ({ von, ort: `${fl}.flur`, platz: 'zimmertuer', was: tueren(fl), tut, sag, ...x });
// Nur an diesen Wochentagen in der Welt (Kongressgäste): jeder Eintrag bekommt den Wochentag, dahinter steht „weg“
export function nurAm(tage, plan) {
  const out = [];
  for (const von of [...new Set(plan.map(e => e.von))]) { const hier = plan.filter(e => e.von === von); out.push(...hier.map(e => (e.weg ? e : { ...e, wenn: und({ tag: tage }, e.wenn) }))); if (!hier.some(e => e.weg)) out.push({ von, weg: true }); }
  return out;
}
