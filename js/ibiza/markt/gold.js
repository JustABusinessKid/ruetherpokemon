// Ibiza-Welt, Paket „markt“, Punkt 4: Goldbändchen in Serie. Drei Zutaten an drei Orten, gefertigt am eigenen Zimmertisch. Die Güte hängt an dem, der bastelt (Kunst
// technik), seinem Pegel, den Helfern und dem Werkzeug. Schlechte Farbe löst sich im Wasser; je mehr Bändchen im Umlauf sind, desto genauer schaut das Personal hin.
import { hat, nimm, gib, wirke, aktivVon, rufname } from '../kern.js';
import { redner } from '../redner.js';
import { P, sag, heiz, buche, stufe, KASSENBUCH, POOL } from './stand.js';
import { umlauf } from './handel.js';

const GOLDPOOL = 'markt-goldpool';
const O = k => P(k).gold, WASSERFEST = 70;
const urteil = q => (q >= 80 ? 'Sieht echt aus. Echter als echt.' : q >= WASSERFEST ? 'Hält Wasser aus. Und die meisten Blicke.' : q >= 45 ? 'Im Schatten: Gold. Im Wasser: Farbe.' : 'Von weitem Gold, von nahem Schokolade.');
// So gut wird die nächste Serie (ohne Glück): bester Bastler, minus sein Pegel, plus Helfer, Stempel und Michas Etiketten
export function guete(k) {
  const R = redner({ kunst: 'technik', basis: 0.5 }, k) || { wer: k.s.wer, p: 0.5 }, pegel = k.s.leib[R.wer]?.werte.pegel || 0;
  return { wer: R.wer, pegel, q: Math.max(5, Math.min(98, Math.round(28 + 45 * R.p - pegel * 0.45 + 4 * (Math.max(1, k.team.length) - 1) + (hat(k.s, 'markt-stempel') ? 10 : 0) + (stufe(k) >= 3 ? 12 : 0)))) };
}
const ZUTAT = { 'markt-folie': 'Goldpapier', 'markt-rohling': 'Rohlinge', 'markt-lack': 'Klarlack' };
export const FUNDORT = { 'markt-folie': ['Goldpapier: am Kuchenbuffet im La Sal, von den Schokotalern', 'la-sal.buffet'], 'markt-rohling': ['Rohlinge: am Basteltisch im Mini-Club', 'kids.mini-club'], 'markt-lack': ['Klarlack: im Regal am Empfang vom Spa', 'spa.empfang'] };
export const fehltNoch = k => Object.keys(ZUTAT).filter(id => !hat(k.s, id));
const serie = k => Math.min(3, hat(k.s, 'markt-folie'), hat(k.s, 'markt-rohling'), 9 - hat(k.s, 'markt-goldband'));

const faelschen = { id: 'markt-faelschen', form: 'dauer', name: 'Goldbändchen fertigen', text: 'Falten, kleben, lackieren, pusten. Christian hält die Lupe. Er sagt, es ist wie Schürfen.', min: 40, sek: 9, wenn: k => !fehltNoch(k).length && serie(k) > 0, sperre: 'Es fehlt Material: Goldpapier, Rohlinge oder Klarlack.',
  ende: [{ wirkung: k => {
    const g = O(k), n = serie(k), alt = hat(k.s, 'markt-goldband'), { wer, q } = guete(k), neu = Math.max(5, Math.min(98, Math.round(q + (k.rng() - 0.5) * 16)));
    for (const [id, m] of [['markt-folie', n], ['markt-rohling', n], ['markt-lack', 1]]) nimm(k.s, id, m);
    gib(k.s, 'markt-goldband', n - 1); g.q = Math.round((g.q * alt + neu * n) / (alt + n));
    sag(k, `${n} Goldbändchen, Güte ${neu} von 100. ${urteil(neu)} Gebastelt hat ${rufname(wer)}.`);
    wirke({ tat: { was: `${n} Goldbändchen gefälscht`, schwere: 10, zeuge: false }, zaehle: 'markt-gefaelscht', laune: 3, tagebuch: `${n} Goldbändchen gebastelt. Güte ${neu}.` }, k);
  } }, { wirkung: { gib: { 'markt-goldband': 1 } } }, KASSENBUCH] };
export function trage(k) { const g = O(k); g.alt = k.s.band === 'gold' ? 'blau' : k.s.band; g.an = Math.max(1, g.q); wirke({ band: 'gold', zaehle: 'markt-goldtraeger' }, k); }
export function legeAb(k) { const g = O(k); if (!g.an) return; g.an = 0; if (k.s.band === 'gold') wirke({ band: g.alt }, k); }

const mitnehmen = (id, n, key, w = {}) => ({ gib: { [id]: n }, einmal: key, ...w });
const punkte = [
  { id: 'markt-folie', karte: 'la-sal', at: [10, 16.5], name: 'Schokotaler', bild: 'ibiza-welt/markt/folie', rede: [
    { wenn: { nicht: { einmal: 'markt-folie' } }, sagt: 'Die Schale ist leer. Morgen gibt es neue Taler.' },
    { sagt: 'Schokotaler, in Goldpapier. Die Schokolade gehört zum Buffet. Vom Papier steht nirgends etwas.', wahl: [{ text: 'Drei Taler essen, Papier behalten', sagt: 'Glatt gestrichen glänzt es wie ein Bändchen. Fehlen noch Rohlinge aus dem Mini-Club und Klarlack aus dem Spa.', wirkung: { gib: { 'markt-folie': 3 }, einmal: 'markt-folie', satt: 4 } }, { text: 'Lieber nicht' }] }] },
  { id: 'markt-rohling', karte: 'kids', at: [19, 6], name: 'Kiste mit Armbändern', bild: 'ibiza-welt/markt/rohling', rede: [
    { wenn: { nicht: { einmal: 'markt-rohling' } }, sagt: 'Heute war schon jemand an der Kiste. Du.' },
    { sagt: 'Armbänder zum Bemalen, weiß, mit Verschluss. Derselbe Verschluss wie an deinem Handgelenk.', wahl: [
      { text: 'Für ein Kind mitnehmen', chance: { kunst: 'mitleid', basis: 0.6 }, gut: { sagt: '„Wie heißt denn das Kind?“ „Dreimal.“ Drei Stück.', wirkung: mitnehmen('markt-rohling', 3, 'markt-rohling') }, schlecht: { sagt: '„Dann soll das Kind selbst kommen.“', wirkung: { laune: -1 } } },
      { text: 'Drei einstecken', sagt: 'Ein Vierjähriger hat es gesehen. Er malt es gerade auf.', wirkung: { gib: { 'markt-rohling': 3 }, einmal: 'markt-rohling', tat: { was: 'Kinder-Armbänder eingesteckt', schwere: 5, r: 6 } } }, { text: 'Lieber nicht' }] }] },
  { id: 'markt-lack', karte: 'spa', at: [8.9, 18.4], name: 'Klarlack', bild: 'ibiza-welt/markt/lack', rede: [
    { wenn: { nicht: { einmal: 'markt-lack' } }, sagt: 'Eine Lücke im Regal, so breit wie ein Fläschchen.' },
    { sagt: 'Klarlack für Nägel. „Hält zehn Tage, auch im Pool.“ Das ist das Entscheidende.', wahl: [
      { text: 'Kaufen (60 Sats)', kostet: { sats: 60 }, sagt: 'Mit Schleife. Ein Fläschchen reicht für eine Serie.', wirkung: { gib: { 'markt-lack': 1 }, einmal: 'markt-lack' } },
      { text: 'Einstecken', sagt: 'Ein Fläschchen reicht für eine Serie.', wirkung: { gib: { 'markt-lack': 1 }, einmal: 'markt-lack', tat: { was: 'Klarlack eingesteckt', schwere: 5, r: 7 } } }, { text: 'Lieber nicht' }] }] },
  { id: 'markt-stempel', karte: 'kongress', at: [21.4, 15.9], name: 'Stempel der Anmeldung', bild: 'ibiza-welt/markt/stempel', wenn: k => !hat(k.s, 'markt-stempel'), rede: [{ sagt: 'Der Stempel mit dem Wappen. Damit sieht alles amtlich aus. Auch Goldbändchen.', wahl: [
    { text: 'Einstecken', sagt: 'Schwer und noch feucht. Ab jetzt wird jede Serie besser.', wirkung: { gib: { 'markt-stempel': 1 }, tat: { was: 'Hotelstempel eingesteckt', schwere: 10 } } }, { text: 'Lieber nicht' }] }] },
  { id: 'markt-werkbank', ort: '@zimmer', platz: 'tisch', i: 0, name: 'Basteltisch', bild: 'ibiza-welt/markt/werkbank', rede: [{ sagt: k => { const f = fehltNoch(k), G = guete(k); return f.length ? `Hier entstehen Goldbändchen. Es fehlt: ${f.map(id => FUNDORT[id][0]).join('. ')}.` : `Alles da für ${serie(k)} Goldbändchen. Es bastelt ${rufname(G.wer)}, erwartete Güte: etwa ${G.q} von 100.${G.pegel > 20 ? ' Nüchtern wäre es mehr.' : ''}${hat(k.s, 'markt-stempel') ? '' : ' Mit dem Stempel aus dem Kongress wäre es amtlicher.'}`; }, wahl: [
    { text: 'Goldbändchen fertigen', wenn: k => !fehltNoch(k).length && serie(k) > 0, zeige: 'immer', sperre: 'Du brauchst Goldpapier (La Sal), Rohlinge (Mini-Club) und Klarlack (Spa). Mehr als neun fertige passen nicht in die Schublade.', tun: { aktivitaet: 'markt-faelschen' } },
    { text: 'Das falsche Bändchen abnehmen', wenn: k => O(k).an > 0, sagt: 'Schnipp. Darunter ist ein weißer Streifen.', wirkung: legeAb },
    { text: 'Später' }] }] },
  { id: 'markt-goldwasser', at: [53, 97], name: 'Goldenes Wasser', bild: 'ibiza-welt/markt/goldwasser', ohneMerk: true, wenn: { ereignis: GOLDPOOL }, rede: [{ sagt: 'Der Pool ist golden. Es schwimmen kleine Papierwappen darin. Ein Kind verkauft Eintritt. Die Leitung lässt ihn filtern und schaut allen auf die Handgelenke.' }] },
  ...[[44, 104], [47, 100], [50, 98], [50, 104], [46, 102], [53, 99], [56, 100], [58, 98], [55, 102], [48, 106], [52, 109], [49, 101]].map((at, i) => ({ id: `markt-gold-${i}`, at, name: 'Gold', bild: 'ibiza-welt/markt/goldwasser', passiv: true, wenn: { ereignis: GOLDPOOL } })),
];
const goldpool = k => { if (!k.l.ereignisse.includes(GOLDPOOL)) wirke({ loese: { [GOLDPOOL]: 90 } }, k); };
export function minute(k) {
  const g = O(k);
  if (g.an && k.s.band !== 'gold') g.an = 0; // jemand anders hat das Bändchen gewechselt
  if (g.an && g.an < WASSERFEST && k.team.some(p => aktivVon(k.s, p).includes('nass'))) {
    const amPool = k.orte.has(POOL); legeAb(k); heiz(k, amPool ? 12 : 4);
    if (amPool) { goldpool(k); wirke({ tat: { was: 'Den Pool vergoldet', schwere: 15, r: 10 }, laune: 4, tagebuch: 'Das falsche Goldbändchen hat sich im Pool aufgelöst. Der Pool ist jetzt golden.' }, k); }
    sag(k, amPool ? 'Dein Goldbändchen löst sich auf. Um dich herum wird das Wasser golden. Alle schauen.' : 'Die Farbe läuft den Arm hinunter. Das Goldbändchen ist jetzt ein Pappstreifen.');
  }
  if (g.mies >= 2 && k.l.min >= 720 && k.l.min < 1020 && !k.l.wetter.nass && k.s.einmal['markt-goldpool'] !== k.l.tag) { // die Käufer gehen schwimmen
    const n = g.mies; g.um = Math.max(0, g.um - n); g.mies = 0; heiz(k, 12); goldpool(k);
    wirke({ einmal: 'markt-goldpool', ruf: { englaender: -3 } }, k); sag(k, `${n} deiner Käufer waren schwimmen. Der Pool Palace ist golden, und das Personal schaut allen aufs Handgelenk.`);
  }
}
// So gut muss ein Bändchen sein, damit keiner fragt: steigt mit jedem Stück im Umlauf
export const strenge = k => Math.min(95, 40 + O(k).um * 5 + (k.l.ereignisse.includes(GOLDPOOL) ? 15 : 0));
const auffliegen = k => { legeAb(k); heiz(k, 8); wirke({ laune: -4, ruf: { personal: -2 }, fahndung: 10 }, k); };
const wache = { id: 'markt-bandkontrolle', name: 'Bandkontrolle', tags: ['personal'], r: 2.5, frist: 2.5, pause: 90, ruft: 'Darf ich das Bändchen einmal sehen?', wenn: k => O(k).an > 0 && O(k).an < strenge(k) && k.s.einmal['markt-band-ok'] !== k.l.tag, ausser: { eins: [{ zustand: 'versteckt' }, { ort: '@zimmer' }] },
  folge: { rede: [{ sagt: k => `Gold. Interessant. ${O(k).um >= 4 ? 'Heute haben hier sehr viele Gold. Mehr, als wir verkauft haben.' : 'Das glänzt an der falschen Stelle.'}`, wahl: [
    { text: '„Das ist die limitierte Ausgabe.“', chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.01 } }, gut: { sagt: '„Ah. Limitiert.“ Er reibt noch einmal daran und lässt es gut sein. Für heute.', wirkung: { einmal: 'markt-band-ok' } }, schlecht: { sagt: 'Er reibt daran. Darunter steht „Vollmilch“. Das Bändchen ist weg.', wirkung: auffliegen } },
    { text: 'Abgeben', sagt: '„Danke. Das wievielte ist das heute, Kollege?“', wirkung: k => { legeAb(k); wirke({ laune: -2 }, k); } },
    { text: 'Weglaufen', sagt: 'Gold am Arm, Security am Hals.', wirkung: { tat: { was: 'Vor der Bandkontrolle geflüchtet', schwere: 10, zeuge: true }, jagd: { von: 'security', n: 1, ruft: 'Halt! Das Bändchen!', sek: 8, grund: 'Falsches Goldband', gefasst: auffliegen, entkommen: { einmal: 'markt-band-ok', laune: 6 } } } }] }] } };
const angebot = (ab, bis, preis, basis) => ({ text: `Goldbändchen, fast echt (${preis} Sats)`, wenn: k => hat(k.s, 'markt-goldband') > 0 && O(k).q >= ab && O(k).q < bis && (k.s.heute.n['markt-band-an-gast'] || 0) < 4 && k.s.einmal['markt-band-nein'] !== k.l.tag, chance: { kunst: 'bluff', basis },
  gut: { sagt: '„All-inclusive in gold? For real? Shut up and take my money.“', wirkung: k => { nimm(k.s, 'markt-goldband', 1); umlauf(k, 1); buche(k, 'Goldbändchen an einen Engländer', preis); wirke({ zaehle: 'markt-band-an-gast' }, k); } }, schlecht: { sagt: '„Mate. That’s chocolate paper.“ Heute kauft hier keiner mehr Gold.', wirkung: { einmal: 'markt-band-nein', ruf: { englaender: -1 } } } });
const englaender = { tags: ['englaender'], wahl: [angebot(0, 50, 120, 0.35), angebot(50, 101, 200, 0.6)] };

export default { punkte, aktivitaeten: [faelschen], wachen: [wache], anhang: [englaender],
  dinge: [
    { id: 'markt-folie', name: 'Goldpapier', bild: 'ibiza-welt/markt/folie', stapel: 9, text: 'Glatt gestrichen. Für Goldbändchen, zu Hause am Zimmertisch.' }, { id: 'markt-rohling', name: 'Armband-Rohling', bild: 'ibiza-welt/markt/rohling', stapel: 9, text: 'Weiß, mit echtem Verschluss. Für Goldbändchen, am Zimmertisch.' },
    { id: 'markt-lack', name: 'Klarlack', bild: 'ibiza-welt/markt/lack', stapel: 3, text: 'Ein Fläschchen reicht für eine Serie Goldbändchen.' }, { id: 'markt-stempel', name: 'Hotelstempel', bild: 'ibiza-welt/markt/stempel', stapel: 1, tags: ['diebesgut', 'markt-g-metall'], hehler: 60, text: 'Macht jede Serie Goldbändchen amtlicher.' },
    { id: 'markt-goldband', name: 'Falsches Goldbändchen', bild: 'ibiza-welt/markt/goldband', stapel: 9, tags: ['diebesgut', 'markt-g-gold'], hehler: 160, text: 'Selbst tragen, Micha geben oder einem Engländer verkaufen. Nicht nass machen.',
      benutzen: { wenn: { nicht: { band: 'gold' } }, sperre: 'Am Arm ist schon Gold.', wirkung: [{ wirkung: { tagebuch: 'Ein selbst gemachtes Goldbändchen angelegt.' } }, { wirkung: trage }], sagt: k => `Klick. Gold. ${O(k).an < WASSERFEST ? 'Baden wäre keine gute Idee.' : 'Es hält sogar Wasser aus.'}` } }],
  ereignisse: [{ id: GOLDPOOL, name: 'Der Pool ist golden', text: 'Der Pool Palace ist golden. Die Leitung bittet um Geduld und um Handgelenke.', chance: 0, dauer: 90, tagebuch: 'Der Pool Palace war golden.' }] };
