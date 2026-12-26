// Ibiza-Welt, Paket „laeden“: was man mit Souvenirs anfängt. Verschenken (jeder reagiert auf seine Art, mancher ist beleidigt), ins Zimmer stellen (Regal am Fenster,
// wirkt am nächsten Morgen), bei Micha zu Geld machen (Preis dort gegen Preis hier, über sein Kassenbuch), Nachgemachtes am Pool als echt verkaufen (fliegt am Tag danach auf).
import { REG, hat, nimm, gib, wirke } from '../kern.js';
import { nachfrage } from '../markt/handel.js';
import { buche, heiz } from '../markt/stand.js';
import { WAREN, FAKES } from './daten.js';
import { P, sag, runde, dabei } from './stand.js';
import { D, X, STELLEN, GROSS, preisIn } from './handel.js';
import { schritt, beginne, gefunden, AUFTRAG, ENDE } from './suche.js';

const B = 'ibiza-welt/laeden/';
export const kurz = id => id.replace(/^laeden-(x-)?/, ''), heiss = id => id.startsWith('laeden-x-'), eigen = id => id.startsWith('laeden-');
// Souvenirs der anderen Pakete (Merkmal souvenir, nichts zum Anziehen: Rose, Karikatur, Flasche von der Insel, Kanonenkugel …): verschenken und hinstellen wie die eigenen.
// Micha und die Rolle Aufkleber bleiben bei der Ware aus den Läden (nur die hat Preis und Warengruppe).
const fremd = id => { const Dg = REG.dinge.get(id); return Dg && Dg.paket !== 'laeden' && !Dg.platz && Dg.tags?.includes('souvenir') ? { p: 300, g: 'deko', ...Dg } : null; };
export const ware = id => (eigen(id) && WAREN[kurz(id)]) || fremd(id);
export const meine = k => Object.keys(k.s.tasche).filter(id => hat(k.s, id) > 0 && ware(id));
const SELBST = { 'familie-hildegard': ['stadtleute-karikatur'] }; // dafür hat die Figur schon eine eigene Zeile (Paket stadtleute)
const zumSchenken = k => meine(k).filter(id => !(SELBST[k.f?.id] || []).includes(id));
const SLOTS = 8, slot = (liste, i) => k => liste(k)[i], zt = k => P(k).zt;
// Was für ein Geschenk ist das? (das Erste, das zutrifft)
export function sorte(id) {
  const W = ware(id);
  if (W.fake) return 'fake';
  if (W.benutzen?.wirkung?.pegel) return 'alkohol';
  if (W.kunst) return 'kunst';
  if (W.tags.includes('schmuck')) return 'schmuck';
  if (W.tags.includes('werkzeug')) return 'werkzeug';
  if (W.tags.includes('leder')) return 'leder';
  if (W.platz && W.platz !== 'hand') return 'kleidung';
  if (W.albern) return 'albern';
  if (W.g === 'essen') return 'essen';
  return 'deko';
}
// ---------- Verschenken ----------
// je Figur: was sie mag (gut), was sie kränkt (schlecht), Sätze je Sorte (sonst g, s, n)
const LEUTE = {
  'familie-hildegard': { kreis: 'familie', gut: ['essen', 'deko', 'werkzeug'], schlecht: ['albern', 'fake'], g: '„Für mich? Junge. Das wäre doch nicht nötig gewesen. Was hat das gekostet?“ Eingesteckt ist es, bevor du antwortest.',
    s: '„Was soll ich denn damit? Das staubt nur ein.“ Sie nimmt es trotzdem. Zurückgeben gehört sich nicht.', n: '„Schön. Leg es dahin.“', fake: '„Das ist doch nicht echt. Hast du dafür Geld bezahlt? Echtes?“', alkohol: '„Ich trinke nicht. Gib her, das ist für die Nachbarin.“' },
  'familie-christian': { kreis: 'familie', gut: ['kunst', 'alkohol', 'fake', 'leder'], schlecht: ['kleidung'], g: '„Ein Sachwert. Endlich denkt hier einer mit.“', s: '„Ich habe ein Hemd. Es hat 2019 funktioniert, es funktioniert heute.“', n: '„Danke. Das ist sehr … analog.“',
    kunst: '„Kunst ist ein Wertspeicher. Das hänge ich neben die Kurstafel. Plus 70 Prozent bis Weihnachten.“', fake: '„Eine Uhr für den Vice President.“ Er hält sie ans Ohr. „Die geht nach. Wie die Banken.“ Er trägt sie trotzdem.', leder: '„Ein Portemonnaie. Meine erste Cold Wallet aus Leder.“' },
  'familie-micha': { kreis: 'familie', gut: ['werkzeug', 'fake'], schlecht: ['kleidung', 'schmuck'], g: '„Oh. Das kann man aufschrauben.“ Er schraubt es noch am Tisch auf.', s: '„Was soll ich damit? Hat das einen Anschluss?“', n: '„Danke. Kommt in die Kiste. Die gute Kiste.“',
    fake: '„Nachgebaut? Zeig. Wie haben die das gelötet?“ Nach zehn Minuten läuft sie. Rückwärts, aber sie läuft.' },
  'familie-ramona': { kreis: 'familie', gut: ['kleidung', 'schmuck', 'leder', 'albern'], schlecht: ['fake', 'essen'], g: '„Das ist ja süß. Gibt es das auch in Pink?“ Sie probiert es sofort an.', s: '„Das hat Kalorien. Ich habe nachgerechnet.“', n: '„Lieb von dir. Ich stelle es zu den anderen.“',
    fake: '„Die Naht ist schief und die Buchstaben gibt es gar nicht. Das ist nicht echt. Was hast du dafür bezahlt? Sag es nicht.“' },
  'familie-viktor': { kreis: 'familie', gut: ['alkohol', 'essen', 'kunst'], schlecht: ['fake', 'albern'], g: '„Das nehme ich an. Unter Vorbehalt der Qualität.“ Er prüft die Qualität sofort.', s: '„Ich bin Akademiker.“ Er hält es auf Armlänge.', n: '„Ich nehme es zur Kenntnis.“',
    fake: '„Das ist Hehlerei in Tateinheit mit schlechtem Geschmack. Ich nehme es in Verwahrung.“ Er behält es.' },
  'familie-maita': { kreis: 'kraemer', gut: ['schmuck', 'kunst', 'kleidung'], schlecht: ['albern', 'fake'], g: '„Oh, wie aufmerksam! Jörg, schau. Das ist von der Insel.“', s: '„Oh. Wie originell.“ Sie hält es mit zwei Fingern.', n: '„Danke. Das kommt zu den Sachen aus dem Urlaub.“', fake: '„Wir haben die echte. Zu Hause. Zwei.“' },
  'familie-joerg': { kreis: 'kraemer', gut: ['kunst', 'alkohol', 'leder'], schlecht: ['albern', 'fake'], g: '„Was hat das gekostet? … Aha. Nicht schlecht für hier.“', s: '„Interessant. Im Resort hatten sie das auch. In schöner.“', n: '„Danke. In der Apotheke ist dafür noch Platz im Lager.“',
    kunst: '„Was hat das gekostet? … Aha. In der Apotheke hängt ein größeres.“ Er dreht es trotzdem ins Licht.' },
  'familie-stefan': { gut: ['werkzeug', 'leder'], schlecht: ['essen', 'alkohol'], g: '„Solide. Das hält was aus.“ Er prüft es mit zwei Fingern auf Zug.', s: '„Zucker. Fett. Oder beides. Du meinst es gut. Ich mache dafür morgen zwei Sätze mehr.“', n: '„Danke. Stell es da hin, wo es keinen Satz stört.“' },
  'familie-moshe': { gut: ['albern', 'deko', 'fake', 'kunst', 'schmuck', 'werkzeug', 'leder', 'kleidung', 'essen', 'alkohol'], schlecht: [], g: '„Wunderbar. Das kommt ins Gold-Paket, als Bonus. Wert: das Zehnfache, sage ich den Leuten.“', s: '', n: '',
    albern: '„Das verkaufe ich im Seminar als Anker für Erfolg. Hast du noch vierzig davon?“', fake: '„Eine Uhr! Zeit ist Geld. Das ist Kapitel drei.“' },
};
const VORGABE = { gut: [], schlecht: [], n: 'Wird angenommen, gedreht, eingesteckt. „Danke.“' };
function schenke(k, id) {
  const f = k.f, wer = LEUTE[f?.id] || { ...VORGABE, kreis: ['familie', 'kraemer'].find(t => f?.tags?.includes(t)) }, W = ware(id), s = sorte(id);
  if (!f?.id || !nimm(k.s, id, 1)) return 'Das hast du nicht mehr.';
  if (f.id === 'familie-hildegard' && kurz(id) === 'eidechse-recht') { gib(k.s, id, 1); return gefunden(k) ? ENDE : 'Sie hat schon eine.'; }
  const gut = wer.gut.includes(s), schlecht = !gut && (wer.schlecht.includes(s) || (W.albern && wer.schlecht.includes('albern'))), d = gut ? (W.p >= 1500 ? 4 : 3) : schlecht ? -2 : 1;
  let t = wer[s] || (gut ? wer.g : schlecht ? wer.s : wer.n) || VORGABE.n;
  // Ramona rechnet nach: Wer zu viel bezahlt hat, hört es
  if (f.id === 'familie-ramona' && !heiss(id)) { const bez = P(k).bezahlt[id], o = [...STELLEN, ...GROSS].filter(L => L.waren.includes(kurz(id))).sort((a, b) => preisIn(a, kurz(id)) - preisIn(b, kurz(id)))[0]; if (bez && o && preisIn(o, kurz(id)) < bez) t += ` „Was hast du bezahlt? ${bez}? Bei ${o.name} kostet das ${preisIn(o, kurz(id))}.“`; }
  wirke({ merkeBei: { [f.id]: { geschenk: '+1', 'laeden-dank': k.l.tag, 'laeden-gut': gut ? 1 : schlecht ? -1 : 0 } }, ...(wer.kreis && { ruf: { [wer.kreis]: d } }), laune: gut ? 4 : schlecht ? -2 : 1, zaehle: schlecht ? ['laeden-geschenk', 'laeden-beleidigt'] : 'laeden-geschenk',
    ...(gut && { effekt: { art: 'steigt', was: 'herz', bei: f.id } }), tagebuch: `${W.name} an ${f.name || 'jemanden'} verschenkt.${schlecht ? ' Das kam nicht gut an.' : ''}` }, k);
  return t;
}
const merk = fn => k => { P(k).zt = fn(k) || ''; };
const schenkRede = { id: 'laeden-schenk', nur: true, sagt: 'Was holst du aus der Tasche?', wahl: [
  ...Array.from({ length: SLOTS }, (_, i) => ({ text: k => { const id = slot(zumSchenken, i)(k); return `${REG.dinge.get(id).name}${hat(k.s, id) > 1 ? ` (${hat(k.s, id)})` : ''}`; }, wenn: k => !!slot(zumSchenken, i)(k), sagt: zt, wirkung: merk(k => schenke(k, slot(zumSchenken, i)(k))) })), { text: 'Doch nichts' }] };
const dank = [
  { wenn: k => { const m = k.s.merk[k.f?.id] || {}; return m['laeden-dank'] === k.l.tag - 1 && m['laeden-gut'] > 0; }, r: 4, einmal: 'tag', sagt: ['Das von gestern steht schon auf dem Nachttisch.', 'Ich habe es allen gezeigt. Allen.'], wirkung: { laune: 2 } },
  { wenn: k => { const m = k.s.merk[k.f?.id] || {}; return m['laeden-dank'] === k.l.tag - 1 && m['laeden-gut'] < 0; }, r: 4, einmal: 'tag', sagt: ['Das von gestern habe ich dem Zimmermädchen geschenkt. Die hat sich gefreut.', 'Nächstes Mal bringst du einfach nichts mit.'] }];
const geschenke = [{ tags: ['familie', 'kraemer'], wahl: [{ text: 'Ich habe dir etwas aus der Stadt mitgebracht', wenn: k => zumSchenken(k).length > 0, weiter: 'laeden-schenk' }], rede: [schenkRede], nah: dank },
  ...['familie-stefan', 'familie-moshe'].map(figur => ({ figur, wahl: [{ text: 'Ich habe dir etwas aus der Stadt mitgebracht', wenn: k => zumSchenken(k).length > 0, weiter: 'laeden-schenk' }], rede: [schenkRede] })),
  { figur: 'familie-hildegard', wahl: [{ text: 'Soll ich dir etwas aus der Stadt mitbringen?', wenn: k => !schritt(k), sagt: `„Ja. ${AUFTRAG} Und lass dich nicht übers Ohr hauen.“ Unter „Heute“ steht, wo man anfängt.`, wirkung: k => { beginne(k, true); } }] }];

// ---------- Micha: Preis dort gegen Preis hier ----------
const ehrlich = k => meine(k).filter(id => eigen(id) && !heiss(id)); // Geklautes kauft Micha über sein eigenes Geschäft (Paket markt)
export function michaPreis(k, id) {
  const W = ware(id), f = (W.micha ?? (W.fake ? 1.4 : W.kunst ? 0.7 : 0.45)) * nachfrage(k.l.tag, W.g) * (P(k).zert[id] ? (W.kunst ? 1.6 : 1.3) : 1);
  return runde(W.p * f);
}
function anMicha(k, id) {
  const W = ware(id), s = michaPreis(k, id), p = P(k);
  if (!nimm(k.s, id, 1)) return 'Leere Hände.';
  if (p.zert[id]) { p.zert[id] -= 1; if (!p.zert[id]) delete p.zert[id]; }
  buche(k, `${W.name} aus der Stadt`, s); wirke({ zaehle: 'laeden-an-micha' }, k);
  if (W.fake) heiz(k, 8);
  const bez = p.bezahlt[id];
  return `${s} Sats.${bez ? (s > bez ? ` In der Stadt hast du ${bez} bezahlt. Das nennt Christian Rendite.` : ` In der Stadt hast du ${bez} bezahlt. Micha nennt das Lehrgeld.`) : ''}${W.fake ? ' „Das geht am Pool als echt weg. Wenn einer fragt: Ich kenne dich nicht.“ Das Haus schaut jetzt genauer hin.' : ''}`;
}
const michaRede = [{ id: 'laeden-micha', nur: true, sagt: k => (ehrlich(k).length ? '„Aus der Stadt? Zeig. Was die Engländer für echt halten, zahle ich gut. Schnaps auch. Den Rest nach Gewicht.“' : '„Mehr hast du nicht? Dann fahr noch mal hin.“'), wahl: [
  ...Array.from({ length: SLOTS }, (_, i) => ({ text: k => { const id = slot(ehrlich, i)(k); return `${REG.dinge.get(id).name}: ${michaPreis(k, id)} Sats${P(k).bezahlt[id] ? ` (bezahlt: ${P(k).bezahlt[id]})` : ''}`; }, wenn: k => !!slot(ehrlich, i)(k), sagt: zt, wirkung: merk(k => anMicha(k, slot(ehrlich, i)(k))), weiter: 'laeden-micha' })), { text: 'Das war alles' }] }];
const micha = { figur: 'familie-micha', wahl: [{ text: 'Souvenirs aus der Stadt, mit Bon', wenn: k => ehrlich(k).length > 0, weiter: 'laeden-micha' }], rede: michaRede };

// ---------- Nachgemachtes als echt verkaufen: am Pool, an die Engländer. Am nächsten Tag merken sie es ----------
const englaender = { tags: ['englaender'], wahl: [{ text: 'Psst. Echte Ware. Fast geschenkt.', wenn: k => FAKES.some(id => hat(k.s, D(id))), weiter: 'laeden-echt' }],
  rede: [{ id: 'laeden-echt', nur: true, sagt: '„Is it real, mate?“ Vier Sonnenbrände beugen sich über deine Hand.', wahl: [
    ...FAKES.map(id => ({ text: `${WAREN[id].name}: als echt für ${WAREN[id].p * 4} Sats`, wenn: [{ hat: D(id) }, k => ((k.s.merk[k.f?.id] || {}).reingelegt || 0) < 2], zeige: 'immer', sperre: 'Das hast du nicht dabei. Oder sie kaufen dir nichts mehr ab: Zweimal reingefallen reicht ihnen.',
      chance: { kunst: 'bluff', basis: 0.5, traegt: { schick: 0.15 }, zustand: { betrunken: -0.15, voll: -0.3 } },
      gut: { sagt: '„Brilliant! Dave, look at this!“ Scheine wechseln die Hand. Morgen sehen sie genauer hin.', wirkung: [{ wirkung: { nimm: { [D(id)]: 1 }, sats: WAREN[id].p * 4, zaehle: 'laeden-echt-verkauft', laune: 4, tagebuch: `${WAREN[id].name} am Pool als echt verkauft.` } }, { wirkung: k => { const m = (k.s.merk[k.f.id] ||= {}); m.faul = k.l.tag; m.was = id; } }] },
      schlecht: { sagt: '„Hang on. It says ‚Original‘ on it. Real ones don’t say that.“ Gelächter. Kein Geschäft.', wirkung: { ruf: { englaender: -2 }, merke: { misstrau: '+1' }, laune: -2 } } })),
    { text: 'Vergiss es' }] }],
  nah: [{ wenn: k => { const m = k.s.merk[k.f?.id] || {}; return m.faul != null && m.faul < k.l.tag; }, r: 5, einmal: 'tag', sagt: k => `„Oi! You! ${WAREN[(k.s.merk[k.f.id] || {}).was]?.fake || 'It’s fake!'}“`,
    wirkung: [{ wirkung: { ruf: { englaender: -4 }, tat: { was: 'Nachgemachtes am Pool als echt verkauft', schwere: 12, zeuge: true }, laune: -2, zaehle: 'laeden-aufgeflogen' } }, { wirkung: k => { const m = k.s.merk[k.f.id]; delete m.faul; m.reingelegt = (m.reingelegt || 0) + 1; } }] }] };

// ---------- Regal im eigenen Zimmer ----------
const MAX = 8, stueck = k => Object.values(P(k).regal).reduce((a, b) => a + b, 0), frei = k => meine(k).filter(id => !ware(id).benutzen || ware(id).albern || !eigen(id));
const regalText = k => { const r = Object.entries(P(k).regal); return r.length ? `Auf dem Regal am Fenster: ${r.map(([id, n]) => `${REG.dinge.get(id)?.name || id}${n > 1 ? ` ×${n}` : ''}`).join(', ')}. ${stueck(k) >= MAX ? 'Mehr passt nicht.' : 'Morgens sieht man es zuerst.'}` : 'Ein leeres Regal am Fenster. Hier stünde gut, was man aus der Stadt mitbringt.'; };
const stelleHin = (k, id) => { if (stueck(k) >= MAX) return 'Das Regal ist voll. Acht Stück, dann biegt es sich.'; if (!nimm(k.s, id, 1)) return ''; P(k).regal[id] = (P(k).regal[id] || 0) + 1; wirke({ laune: 2, zaehle: 'laeden-gestellt', tagebuch: `${REG.dinge.get(id).name} steht jetzt im Zimmer.` }, k); return `${REG.dinge.get(id).name}: steht. ${ware(id).albern ? 'Das Zimmer sieht jetzt aus wie bei jemandem, der gern im Urlaub ist.' : 'Macht sich gut im Gegenlicht.'}`; };
const raeumeAb = k => { const p = P(k); let rest = 0; for (const [id, n] of Object.entries(p.regal)) { const d = REG.dinge.has(id) ? gib(k.s, id, n) : n; if (d < n) { p.regal[id] = n - d; rest += n - d; } else delete p.regal[id]; } return rest ? 'Die Tasche ist voll. Ein Teil bleibt stehen.' : 'Alles wieder in der Tasche. Das Regal sieht aus wie bei der Anreise.'; };
const punkte = [
  { id: 'laeden-regal', ort: '@zimmer', at: [2, 23], name: 'Regal am Fenster', bild: `${B}regal`, klein: true, ohneMerk: true, rede: [{ sagt: regalText, wahl: [
    ...Array.from({ length: SLOTS }, (_, i) => ({ text: k => `${REG.dinge.get(slot(frei, i)(k)).name} hinstellen`, wenn: k => !!slot(frei, i)(k), sagt: zt, wirkung: merk(k => stelleHin(k, slot(frei, i)(k))) })),
    { text: 'Alles wieder einpacken', wenn: k => stueck(k) > 0, sagt: zt, wirkung: merk(raeumeAb) },
    { text: 'Micha macht den Rest zu Geld', wenn: k => dabei(k, 'micha') && ehrlich(k).length > 0, weiter: 'laeden-micha' }, { text: 'Fertig' }] }, ...michaRede] },
];
// Morgens wirkt, was im Zimmer steht
export function morgen(k) {
  const r = Object.entries(P(k).regal), n = stueck(k);
  if (!n) return;
  const w = { laune: Math.min(10, 2 * n) };
  for (const [id, m] of r) for (const [g, v] of Object.entries(ware(id)?.zimmer || {})) w[g] = (w[g] || 0) + v * m;
  wirke({ ...w, tagebuch: n >= 5 ? 'Aufgewacht zwischen Souvenirs. Das Zimmer sieht aus wie ein kleiner Laden.' : 'Morgens fällt der Blick zuerst aufs Regal.' }, k);
  if (P(k).regal[D('windspiel')]) sag(k, 'Das Windspiel hat die ganze Nacht geklimpert. Schön war es. Geschlafen hat keiner richtig.');
}
// Die Rolle Aufkleber: macht aus jedem Stück Handarbeit von der Insel (bei Micha mehr wert)
export const aufkleber = { bleibt: true, wirkung: k => {
  const p = P(k), id = meine(k).find(d => eigen(d) && !p.zert[d] && !heiss(d) && ['deko', 'tisch', 'spiel'].includes(ware(d).g) && kurz(d) !== 'aufkleber');
  if (!id) return sag(k, 'Nichts in der Tasche, das noch einen Aufkleber verträgt.');
  p.zert[id] = 1; wirke({ zaehle: 'laeden-geklebt', laune: 1 }, k); sag(k, `${REG.dinge.get(id).name}: Aufkleber drauf. Jetzt ist es Handarbeit von der Insel. Micha zahlt dafür mehr.`);
} };
export default { punkte, anhang: [...geschenke, micha, englaender] };
export { X };
