// Park-Welt, Paket „hotels“, Idee 6: elf Nächte in elf verborgenen Betten. Was wo geschieht, steht in verstecke.js; hier steht der Ablauf:
// Schlüsselbrett an der Rezeption → Wäschesack vor dem Versteck (Zettel) → Tür (Handgriff) → Abend → Bett → Nacht → Morgen → Album.
import { wirke, gilt, hat, stellen, hhmm } from '../../ibiza/kern.js';
import { VERSTECK, FRUEH, weckzeit, hin, zustaende } from './verstecke.js';
import { ORT_IST as ORTE, P, HAUS, sag, uhr, bucht, ausgeschlafen, nachtVon, schreibAn, fuerAlle } from './gemein.js';
import { schick } from '../kueche/zettel.js';

const IDS = Object.keys(VERSTECK), karte = id => `park-u-${id}`, KARTE = Object.fromEntries(IDS.map(id => [karte(id), id]));
export const ALBUM = 'hotels-naechte', MORGEN = 'hotels-morgen', BUND = 'hotels-schluesselbund';
const SACK = 'hotels-waesche', DREIZEHNER = 'hotels-dreizehner', ABEND = uhr('17:00', '05:00'), NACHT = uhr('20:00', '05:00');

// ---------- Die Tür ----------
// Zu ist sie nur für den, der davorsteht: Von weit weg darf man loslaufen, und der Fluchtweg aus den Gängen führt hintenherum hinein. Offen ist sie, wenn man ihren
// Handgriff kennt, dort schon geschlafen hat oder die Bedingung von selbst passt
const DAVOR = Object.fromEntries(IDS.map(id => { const [x, y, map, tx, ty] = ORTE[`${karte(id)}.zugang`].spots.zugang[0]; return [id, new Set(Object.keys(ORTE).filter(o => { const { map: m, rect: r } = ORTE[o]; return m === map && o !== m && r[2] - r[0] < 99 && r[3] - r[1] < 99 && r[0] - 6 <= tx && tx <= r[2] + 6 && r[1] - 6 <= ty && ty <= r[3] + 6; }))]; }));
const davor = (k, id) => [...k.orte].some(o => DAVOR[id].has(o));
export function offenFuer(k, id) {
  const p = P(k), d = p.durch, V = VERSTECK[id];
  return !!p.auf[id] || !!p.schlief[id] || !davor(k, id) || (d?.wo === id && d.tag === k.l.tag && k.l.min - d.min < 90) || (V.tor.wenn != null && gilt(V.tor.wenn, k));
}
const orte = Object.fromEntries(IDS.map(id => [karte(id), { zugang: [{ wenn: k => offenFuer(k, id), sonst: VERSTECK[id].tor.sonst }], klang: [VERSTECK[id].klang] }]));
const wahlen = Object.fromEntries(IDS.map(id => [id, VERSTECK[id].tor.wahl(id)]));
export const auswege = (ort, z, k) => (KARTE[ort] ? wahlen[KARTE[ort]].filter(o => o.zeige === 'immer' || gilt(o.wenn, k)) : []);

// ---------- Der Wäschesack davor: Zettel lesen, für die Kellerklappe mitnehmen ----------
const gelesen = id => k => { const p = P(k); if (!p.sack[id]) wirke({ tagebuch: `Zettel am Wäschesack: „${VERSTECK[id].zettel}“`, ton: 'click' }, k); p.sack[id] ||= k.l.tag; };
const saecke = IDS.map(id => { const V = VERSTECK[id], [k, x, y] = V.sack, mit = { hat: SACK };
  return { id: `hotels-sack-${id}`, karte: k, at: [x, y], name: 'Wäschesack', zeichen: 'lupe', zeichne: { form: 'tasche', farbe: '#F4EFE4', gross: 3 }, wenn: q => !P(q).da[id] && !(V.mitnehmen && hat(q.s, SACK)),
    rede: [{ sagt: `Ein Wäschesack vom Hotel, mitten im Weg. Am Griff hängt ein Zettel: „${V.zettel}“`, wirkung: gelesen(id), wahl: [
      ...(V.mitnehmen ? [{ text: 'Sack mitnehmen', wenn: { nicht: mit }, sagt: 'Schwerer, als Wäsche sein sollte. Jetzt seid ihr eine Lieferung.', wirkung: { gib: { [SACK]: 1 }, trage: SACK } }] : []),
      { text: 'Zettel einprägen' }] }] };
});

// ---------- Drinnen: der Abend, das Bett, der Morgen ----------
const stunde = (w, min) => Object.fromEntries(Object.entries(w).map(([g, v]) => [g, v * 60 / min]));
const aktivitaeten = {}, drinnen = [], STELLE = {}; // STELLE: Beschäftigung → { ort, platz, was, los }
// Hingehen und dort gleich anfangen: Die Stelle liegt oft nicht im Bild, wenn man davon hört (am Bett, beim Aufwachen)
const hinUndLos = akt => k => { const { ort, platz, was, los } = STELLE[akt], [x, y] = stellen(ort, platz, was)[0], f = { id: akt, karte: ORTE[ort].map, x, y }; wirke({ reise: { at: { karte: f.karte, x, y }, name: aktivitaeten[akt].name } }, k); wirke({ tun: { frei: true, ...los } }, { ...k, f }); };
const morgenDa = (k, id) => k.l.min < weckzeit(id) + FRUEH && k.s.einmal[`hotels-frueh-${id}`] !== k.l.tag && P(k).nacht?.wo === id && P(k).nacht.tag === k.l.tag - 1;
for (const id of IDS) {
  const V = VERSTECK[id], K = karte(id);
  for (const [teil, A] of [['abend', V.abend], ['frueh', V.frueh]]) {
    const akt = `hotels-${teil}-${id}`, abend = teil === 'abend';
    aktivitaeten[akt] = { form: 'dauer', name: A.name, text: A.text, ort: K, min: A.min, haltung: A.haltung, wirkt: stunde(A.wirkt, A.min), wenn: { einmal: akt }, sperre: 'Für heute ist es genug.', ende: k => {
      P(k)[teil][id] = k.l.tag;
      const text = typeof A.ende === 'function' ? A.ende(k) : A.ende;
      wirke({ einmal: akt, tagebuch: `${V.name}: ${text}` }, k); wirke(A.wirkung, k); sag(k, text);
      if (A.euro) schreibAn(A.was, A.euro)(k);
      if (!abend) wirke({ sammle: { [MORGEN]: `hotels-m-${id}` } }, k);
    } };
    const stelle = A.ort != null ? { ort: A.ort ? `${K}.${A.ort}` : K, platz: A.platz, ...(A.was && !A.euro && { was: A.was }) } : { ort: morgenOrt(K), platz: 'morgen' };
    const los = A.bringt ? { wirkung: { komm: ['hotels-butler'], tun: { aktivitaet: akt } } } : { aktivitaet: akt };
    STELLE[akt] = { ...stelle, los };
    drinnen.push({ id: akt, ...stelle, name: A.name, zeichen: A.zeichen, wenn: abend ? { zeit: ABEND, einmal: akt } : k => morgenDa(k, id), tun: los });
  }
  drinnen.push({ id: `hotels-bett-${id}`, ort: `${K}.schlafplatz`, platz: 'bett', name: 'Bett', zeichen: 'bett', rede: [
    { wenn: { zeit: NACHT }, sagt: k => `Frisch bezogen. Licht aus und Augen zu, aufgewacht wird um ${V.um}.${k.s.einmal[`hotels-abend-${id}`] === k.l.tag ? '' : ` Vorher gäbe es noch etwas: ${V.abend.name}.`}`, wahl: [
      { text: V.abend.name, wenn: { einmal: `hotels-abend-${id}` }, wirkung: hinUndLos(`hotels-abend-${id}`) },
      { text: `Hier schlafen (bis ${V.um})`, wirkung: k => bucht(k, id, V.um, { haltung: 'liegt', ort: `${K}.schlafplatz`, platz: 'bett' }) }, { text: 'Noch nicht' }] },
    { sagt: 'Frisch bezogen, wie immer. Zum Schlafen ist es zu früh: Vor acht macht hier keiner die Augen zu.', wahl: [
      { text: 'Eine Stunde hinlegen', tun: { aktivitaet: 'hotels-nickerchen' } }, { text: 'Warten bis 20 Uhr', wirkung: { warte: { bis: '20:00' } } }, { text: 'Später' }] }] });
}
function morgenOrt(K) { return Object.keys(ORTE).find(o => o.startsWith(`${K}.`) && ORTE[o].spots?.morgen); } // die Stelle steht je Versteck in einem anderen Bereich
aktivitaeten['hotels-nickerchen'] = { form: 'dauer', name: 'Nickerchen', text: 'Eine Stunde, nur die Augen zu.', min: 60, haltung: 'liegt', wirkt: { erholung: 14, laune: 3 }, fertig: 'Eine Stunde weg. Danach weiß man kurz nicht, welcher Tag ist.' };

// ---------- Butlerservice im Herz der Pyramide: Er bringt, läutet nie, und was etwas kostet, steht auf dem Eigentümerzettel ----------
const BAD = 'hotels-butlerbad', HERZ = karte('herz-der-pyramide'), abends = k => k.l.min >= 1020 || k.l.min < 300;
aktivitaeten[BAD] = { form: 'dauer', name: 'Ein Bad mit Butler', text: 'Achtunddreißig Grad, Schaum bis zum Rand. Er steht vor der Tür und sieht die Tür an.', ort: HERZ, min: 30, haltung: 'liegt', wirkt: stunde({ erholung: 18, laune: 9 }, 30), wenn: { einmal: BAD }, sperre: 'Heute schon gebadet. Der Butler hat den Stöpsel.',
  ende: k => { wirke({ einmal: BAD, nass: 20, tagebuch: 'Gebadet im Herz der Pyramide. Das Handtuch war warm, bevor man daran dachte.' }, k); sag(k, 'Das Handtuch ist warm. Wie lange er es schon hält, sagt er nicht.'); } };
STELLE[BAD] = { ort: `${HERZ}.bad`, platz: 'geraet', was: 'wanne', los: { wirkung: { komm: ['hotels-butler'], tun: { aktivitaet: BAD } } } };
drinnen.push({ id: BAD, ort: `${HERZ}.bad`, platz: 'geraet', was: 'wanne', name: 'Wanne', zeichen: 'tropfen', wenn: { einmal: BAD }, tun: STELLE[BAD].los });
export const BUTLER = [
  { text: 'Ein Bad, bitte', wenn: { einmal: BAD }, sagt: 'Es ist eingelassen. Seit Sie zur Tür hereinkamen.', wirkung: hinUndLos(BAD) },
  { text: 'Etwas zu trinken, 14 Euro', sagt: k => (abends(k) ? 'Ein Cognac, zimmerwarm. Das Glas hat er vorher angesehen, bis es sauber war.' : 'Tee, vier Minuten gezogen. Die Tasse steht so, dass der Henkel schon passt.'), wirkung: k => { schreibAn(abends(k) ? 'Cognac vom Butler' : 'Tee vom Butler', 14, VERSTECK['herz-der-pyramide'].name)(k); wirke(abends(k) ? { pegel: 8, laune: 5 } : { erholung: 4, laune: 4 }, k); } },
  { text: 'Etwas Feines für heute Abend', wenn: k => !schick(k), sagt: 'Weinrote Sakkos, für jeden eins, gebürstet. Der Tempelsaal liegt unter Ihnen. Zurückhängen müssten Sie dort selbst, verzeihen Sie.', wirkung: fuerAlle('kueche-leihsakko') },
  { text: 'Die Schuhe, wenn es geht', wenn: { einmal: 'hotels-schuhe' }, sagt: 'Er nimmt sie mit zwei Fingern. Zehn Minuten später kann man sich darin sehen. Einer sieht länger hinein.', wirkung: { einmal: 'hotels-schuhe', dauert: 10, laune: 5, ruf: { hotel: 1 } } },
];

const GUT = Object.fromEntries(IDS.map(id => [id, { zustand: { [VERSTECK[id].tag]: 600 } }])); // so geht der Tag nach einer langen Nacht dort
// Der Morgen danach (Haken on.tag): Erst jetzt steht fest, was für eine Nacht es war
export function morgen(k) {
  const p = P(k), N = p.nacht;
  if (N?.tag !== k.l.tag - 1 || !VERSTECK[N.wo]) return;
  const V = VERSTECK[N.wo], { h, plus } = ausgeschlafen(k, V.ruhe), l = nachtVon(k, V.nacht), { text, um, ...w } = l[(p.schlief[N.wo] || 0) % l.length];
  p.schlief[N.wo] = (p.schlief[N.wo] || 0) + 1;
  wirke([{ wirkung: { erholung: plus, tagebuch: `${V.name}: ${text}` } }, { wirkung: w }, { wirkung: h >= 6 ? GUT[N.wo] : { tagebuch: 'Zu kurz geschlafen. Das Bett kann nichts dafür.' } }, { wirkung: { sammle: { [ALBUM]: `hotels-n-${N.wo}` } } }], k);
}
// Eine Minute nach dem Aufwachen (vorher liest man, wie die Nacht war): was es nur jetzt zu sehen gibt, und hin mit einem Tipp
export function minute(k) {
  const id = P(k).nacht?.wo;
  if (!VERSTECK[id] || k.karte !== karte(id) || k.s.einmal['hotels-morgenruf'] === k.l.tag || k.l.min < weckzeit(id) + 1 || !morgenDa(k, id)) return;
  const V = VERSTECK[id];
  wirke({ einmal: 'hotels-morgenruf', tun: { frei: true, gleich: true, rede: { name: V.frueh.name, ohneMerk: true, rede: [{ sagt: V.frueh.text, wahl: [{ text: 'Hingehen', wirkung: hinUndLos(`hotels-frueh-${id}`) }, { text: 'Gleich', sagt: `Aber nicht zu lange: Um ${hhmm(weckzeit(id) + FRUEH)} ist es vorbei.` }] }] } } }, k);
}
export function betrete(k, ort) {
  const id = KARTE[ort];
  if (!id) return;
  const p = P(k), neu = !p.da[id];
  p.da[id] ||= k.l.tag;
  if (!neu) return;
  wirke({ kennt: karte(id), tagebuch: `${VERSTECK[id].name} gefunden. Haken ${VERSTECK[id].nr} am Brett gehört jetzt uns.`, zaehle: 'hotels-gefunden' }, k);
  sag(k, `${VERSTECK[id].name}. ${Object.keys(p.da).length} von elf gefunden.`);
}

// ---------- Schlüsselbrett am Stehpult der Rezeption ----------
const stand = (k, id) => { const p = P(k); return p.schlief[id] ? (p.schlief[id] > 1 ? `${p.schlief[id]} Nächte` : 'eine Nacht') : p.da[id] ? 'gefunden' : p.sack[id] ? 'Zettel gelesen' : 'leer'; };
const name = (k, id) => (P(k).da[id] ? VERSTECK[id].name : 'kein Name');
const reiheBrett = IDS.toSorted((a, b) => VERSTECK[a].nr - VERSTECK[b].nr);
export const BRETT = [
  { id: 'brett', sagt: k => { const p = P(k), n = Object.keys(p.schlief).length; return n >= 11 ? 'Elf Haken, elf Schlüssel. Alle dagewesen.' : n ? `Elf Haken ohne Nummer. ${n} ${n > 1 ? 'davon kennt ihr' : 'davon kennt ihr schon'} im Schlaf. Welcher Haken?`
    : 'Ein Schlüsselbrett mit elf Haken, die in keinem Plan stehen. Elf Betten, irgendwo im Park versteckt. Vor jedem steht ein Wäschesack mit einem Zettel. Hinfinden, hineinkommen, darin schlafen. Welcher Haken?'; },
    wahl: [...reiheBrett.map(id => ({ text: k => `${VERSTECK[id].nr}. ${name(k, id)} (${stand(k, id)})`, weiter: `h-${id}` })), { text: 'Schon gut' }] },
  ...IDS.map(id => { const V = VERSTECK[id]; return { id: `h-${id}`, nur: true,
    sagt: k => (P(k).schlief[id] ? `${V.name}, ${V.welt}. Gäste zahlen ${V.preis.toLocaleString('de-DE')} Euro die Nacht. Euch hält man es frei.` : P(k).da[id] ? `${V.name}. Gefunden habt ihr es. Geschlafen hat dort noch keiner von euch.`
      : P(k).sack[id] ? `Auf dem Zettel stand: „${V.zettel}“` : `Haken ${V.nr}, ${V.welt}, ${V.preis.toLocaleString('de-DE')} Euro die Nacht. Mehr steht hier nicht. Aber der Wäschesack dafür steht schon direkt vor der Tür, und an ihm hängt ein Zettel.`),
    wahl: [{ text: 'Hingehen', wenn: k => !!P(k).da[id], wirkung: { reise: karte(id) } }, { text: 'Zum Wäschesack gehen', wenn: k => !P(k).da[id], wirkung: hin(V.sack[0], ...V.davor, 'Wäschesack') }, { text: 'Zurück zum Brett', weiter: 'brett' }] }; }),
];
const brett = { id: 'hotels-brett', ort: `${HAUS}.rezeption`, platz: 'geraet', was: 'stehpult', name: 'Schlüsselbrett', zeichen: 'ausruf', rede: BRETT };
const dreizehner = { id: 'hotels-dreizehner-liegt', ort: 'park-gaenge.bahnwerkstatt', platz: 'geraet', was: 'werkbank', name: 'Dreizehner', zeichen: 'hand', wenn: k => !hat(k.s, DREIZEHNER) && !P(k).auf.untergrundgrotte,
  rede: [{ sagt: 'Auf der Werkbank liegt ein Dreizehner. In den Griff ist geritzt: „Schrank Hinterhofgasse. ZURÜCKHÄNGEN.“ Darunter, frischer: „Bitte.“', wahl: [{ text: 'Einstecken', sagt: 'Eingesteckt. Er war schon auf dem Weg.', wirkung: { gib: { [DREIZEHNER]: 1 } } }, { text: 'Liegen lassen' }] }] };

// ---------- Album und Belohnung ----------
const eintraege = (salz, text, hinweis) => IDS.map(id => ({ id: `hotels-${salz}-${id}`, name: salz === 'n' ? VERSTECK[id].name : VERSTECK[id].frueh.name, text: text(VERSTECK[id]), hinweis: hinweis(VERSTECK[id]), von: 'Schlafen im Versteck' }));
const sammlungen = {
  [ALBUM]: { name: 'Elf Nächte, elf Betten', text: 'Verborgene Unterkünfte, in denen ihr geschlafen habt.', eintraege: eintraege('n', V => `${V.welt}. ${V.preis} Euro die Nacht, für euch nicht.`, V => `${V.welt}. Das Schlüsselbrett an der Rezeption im Hafenhotel weiß mehr.`),
    belohnung: [{ ab: 3, text: 'Drei Betten: Bademantel mit Hausstickerei', wirkung: { gib: { 'hotels-bademantel': 1 } } }, { ab: 6, text: 'Sechs Betten: Das Haus kennt eure Kissen', wirkung: { ruf: { hotel: 12 }, sats: 1100 } },
      { alle: true, text: 'Alle elf: der Schlüsselbund', wirkung: { gib: { [BUND]: 1 }, tagebuch: 'Elf Nächte, elf Betten. An der Rezeption lag ein Bund mit elf Schlüsseln. Frau Petersen hat dazu genickt. Einmal.', effekt: { art: 'steigt', was: 'stern', n: 11, gruppe: true }, ton: 'win' } }] },
  [MORGEN]: { name: 'Elf Morgen', text: 'Was man nur sieht, wenn man dort aufwacht.', eintraege: eintraege('m', V => V.frueh.text, V => `Im richtigen Bett aufwachen und gleich hinsehen: ${V.welt}.`),
    belohnung: [{ alle: true, text: 'Alle elf Morgen gesehen', wirkung: { sats: 2100, ruf: { hotel: 10 } } }] },
};
const dinge = {
  [SACK]: { name: 'Wäschesack', text: 'Eine Garnitur, klamm. Lieferadresse: eine Kellerklappe.', platz: 'hand', stapel: 1, zeichne: { form: 'tasche', farbe: '#F4EFE4' } },
  [DREIZEHNER]: { name: 'Dreizehner', text: 'Schraubenschlüssel. Fehlt in einem Schrank in der Hinterhofgasse.', stapel: 1, zeichen: 'hand' },
  'hotels-bademantel': { name: 'Bademantel', text: 'Weiß, schwer, mit Stickerei: „Aus dem Hafenhotel. Wirklich.“', platz: 'oben', stapel: 6, zeichne: { form: 'hemd', farbe: '#F4EFE4' }, schutz: { nass: 0.6 } },
  [BUND]: { name: 'Bund mit elf Schlüsseln', text: 'Keiner ist beschriftet. Ihr wisst es trotzdem.', stapel: 1, zeichen: 'karte',
    benutzen: { bleibt: true, sagt: 'Welcher ist es?', wirkung: { tun: { rede: [{ sagt: 'Elf Schlüssel, elf Betten. Durch die Gänge ist man in zehn Minuten da. Wohin?', wahl: [
      ...reiheBrett.map(id => ({ text: VERSTECK[id].name, wirkung: { dauert: 10, versetze: { ort: `${karte(id)}.schlafplatz`, platz: 'bett' }, effekt: { art: 'blende', gruppe: true } } })), { text: 'Einstecken' }] }] } } } },
};
export default { daten: [{ wirkung: Object.values(GUT) }, ...Object.values(wahlen).flat()], orte, auswege, punkte: [brett, dreizehner, ...saecke, ...drinnen], aktivitaeten, sammlungen, dinge, zustaende, minute,
  umwelt: [{ wenn: { ort: karte('eishoehle'), nicht: { traegt: 'hotels-parka' } }, wirkt: { laune: -10, erholung: -6 } }] };
