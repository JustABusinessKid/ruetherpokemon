// Ibiza-Welt, Paket „chaos“, Punkt 22, zweiter Teil: nasser Boden und stehendes Wasser. NASS (Flut, kurz danach, Rohrbruch, Sprinkler, Wischtag): auf dem Tablett durch die
// Lobby surfen, mit Bahn, Trick, Landung und Noten der Rentner. WASSER (Flut, Rohrbruch): Boote aus Möbeln, treibende Koffer, und Stellen, die nur dann erreichbar sind.
// Damit das nicht am echten Wetter hängt, wird die Lobby montags und freitags gewischt (chaos-wischtag), und zwei Auslöser machen sie an jedem Tag nass (hebel.js).
import { wirke, gilt, chance, rnd } from '../kern.js';
import { sichtbar } from '../figuren.js';
import { TON, auftritt } from '../weltlauf/hilfe.js';
import { teil, sag, wer, uhr } from './stand.js';

export const NASS = { eins: [{ wetter: 'flut' }, { wetter: 'nachflut' }, { ereignis: 'chaos-rohrbruch' }, { ereignis: 'chaos-sprinkler' }, { ereignis: 'chaos-wischtag' }] }, WASSER = { eins: [{ wetter: 'flut' }, { ereignis: 'chaos-rohrbruch' }] };
const TABLETT = { hat: 'chaos-serviertablett' }, BOOTE = ['chaos-boot-koffer', 'chaos-boot-sofa', 'chaos-boot-kuebel'], IM_BOOT = { fahrzeug: BOOTE };

// ---------- Tablett ----------
export const BAHN = [
  { name: 'Flurbahn', text: 'Vom Eingang schnurgerade bis an die Bar.', weg: [[33, 27], [3, 27]], schwer: 0 },
  { name: 'Salinas-Slalom', text: 'Einmal um alle Tische. Mit Tischen.', weg: [[20, 14], [20, 17], [2, 17], [2, 26], [20, 26]], schwer: 0.12 },
  { name: 'Hoteltour', text: 'Vom Souvenirregal an der Rezeption vorbei bis zum Tresen.', weg: [[33, 6], [25, 6], [25, 27], [10, 27]], schwer: 0.2 }];
export const TRICK = { sitz: ['Sitzen und festhalten', 2, 0.95], stand: ['Im Stehen, wie auf dem Meer', 4.5, 0.72], dreh: ['Doppelte Drehung', 6.5, 0.5], wink: ['Königlich winken', 5, 0.62] };
export const ENDE = { aus: ['Sauber auslaufen', 1.5, 0.95], knicks: ['Aufstehen und verbeugen', 3, 0.68], glas: ['Im Vorbeifahren ein Glas von der Theke greifen', 3.5, 0.5] };
const los = (bahn, ende, ruf) => k => { sag(k, ruf ? 'Die Lobby springt zur Seite. Fast die ganze.' : 'Anlauf. Drauf. Festhalten ist jetzt Ansichtssache.'); const p = teil(k); p.fahrt = { bahn, trick: p.fahrt.trick || 'sitz', ende, ruf }; const [x, y] = BAHN[bahn - 1].weg[0]; wirke({ versetze: { karte: 'lobby-palace', at: [x, y] }, steig: 'chaos-tablett', ton: TON.schnuppe }, k); };
const start = (B, i) => ({ id: `chaos-bahn-${i + 1}`, karte: 'lobby-palace', at: B.weg[0], name: `Tablettbahn: ${B.name}`, zeichen: 'hand', zeichne: { form: 'tablett', farbe: '#C9C9C9', gross: 3 }, wenn: NASS, rede: [
  { wenn: { nicht: TABLETT }, sagt: `${B.text} Der Boden ist nass genug. Es fehlt ein Tablett. An der Lobbybar steht ein ganzer Stapel.` },
  { sagt: k => `${B.name}: ${B.text} Der Boden glänzt. Am Rand sitzt eine Jury, die sonst Patiencen legt. ${teil(k).rekord.tablett.wert ? `Eure Bestleistung: ${note(teil(k).rekord.tablett.wert)} Punkte. ` : ''}Was macht ihr unterwegs?`, wahl: [
    ...Object.entries(TRICK).map(([id, [text]]) => ({ text, sagt: 'Notiert.', weiter: 'ende', wirkung: k => { teil(k).fahrt = { bahn: 0, trick: id, ende: '', ruf: false }; } })), { text: 'Nur gucken' }] },
  { id: 'ende', nur: true, sagt: 'Und wie hört es auf?', wahl: Object.entries(ENDE).map(([id, [text]]) => ({ text, wirkung: los(i + 1, id, false) })).concat({ text: '„BAHN FREI!“ rufen, dann sauber auslaufen (weniger Zusammenstöße)', wirkung: los(i + 1, 'aus', true) }) }] });
export const note = x => x.toFixed(1).replace('.', ',');
// Je Bild auf dem Tablett: die gewählte Bahn entlang, wer im Weg steht, wird angefahren. Ohne Bahn (frei gefahren) lenkt man selbst; angefahren wird auch dann
export function fahrt(c, dt, F) {
  const k0 = () => c.kx(), p = teil({ s: c.s }), u = c.u;
  F ||= { d: 0, t: 0, um: 0, getroffen: new Set() };
  F.t += dt; F.um += dt;
  if (F.um > 120) {
    F.um = 0;
    for (const { fig, p: q } of sichtbar(c.W, c.L, c.karte, { x0: u.x - 2, y0: u.y - 2, x1: u.x + 2, y1: u.y + 2 }, { n: 3 })) if (Math.hypot(q.x - u.x, q.y - u.y) < 0.85 && !F.getroffen.has(fig.id)) {
      F.getroffen.add(fig.id);
      if (p.fahrt.ruf && rnd(F.getroffen.size, c.L.tag) < 0.65) { c.blase(q, 'Huch!'); continue; }
      F.bums = (F.bums || 0) + 1; c.blase(q, ['Vorsicht!', 'MEIN KAFFEE!', 'Das war mein Knie!', 'Nochmal!'][F.bums % 4]);
      const k = k0(); wirke({ ruf: { [fig.def.tags?.includes('personal') ? 'personal' : 'englaender']: -0.5 }, effekt: { art: 'fliegt', at: [q.x, q.y], was: 'dose', n: 4, r: 1.6 } }, k); c.fertig(k);
    }
  }
  const B = BAHN[p.fahrt.bahn - 1];
  if (!B) { if (!gilt(NASS, k0())) { const k = k0(); wirke({ steig: false, sagt: 'Es quietscht. Der Boden ist trocken. Das Tablett ist wieder ein Tablett.' }, k); c.fertig(k); return null; } return F; }
  F.d += dt / 1000 * Math.min(9, 4 + F.t / 500);
  let d = F.d, i = 1;
  for (; i < B.weg.length; i++) { const [a, b] = B.weg[i - 1], [x, y] = B.weg[i], l = Math.hypot(x - a, y - b); if (d <= l) { u.x = a + (x - a) * d / l + 0.5; u.y = b + (y - b) * d / l + 0.5; break; } d -= l; }
  u.path = [];
  if (i < B.weg.length) return F;
  const k = k0(); wertung(k, F.bums || 0, c); c.fertig(k);
  return null;
}
export function wertung(k, bums, c = null) {
  const p = teil(k), { bahn, trick, ende } = p.fahrt, B = BAHN[bahn - 1] || BAHN[0], T = TRICK[trick] || TRICK.sitz, E = ENDE[ende] || ENDE.aus;
  const klappt = (x, n) => k.rng() < chance({ basis: x - B.schwer - bums * 0.06, zustand: { betrunken: -0.2, voll: -0.35, erholt: 0.08, angeheitert: 0.04 }, kunst: n }, k), a = klappt(T[2], 'ausdauer'), b = klappt(E[2], 'technik');
  const roh = Math.max(0.5, Math.min(10, 1 + (a ? T[1] : 0.5) + (b ? E[1] : 0.3) + B.schwer * 8 - bums * 0.7)), noten = [0, 1, 2].map(i => Math.max(0, Math.min(10, Math.round((roh + (rnd(k.l.tag, Math.floor(k.l.min), i) - 0.5) * 1.4) * 2) / 2))), summe = noten.reduce((x, y) => x + y, 0);
  p.fahrt = { bahn: 0, trick: '', ende: '', ruf: false };
  const neu = summe > p.rekord.tablett.wert;
  wirke({ steig: false, zaehle: 'chaos-tablett', nass: 20, laune: a && b ? 9 : 4, sammle: { 'chaos-landungen': `chaos-b-${BAHN.indexOf(B) + 1}` }, ...(bums > 2 && { ruf: { personal: -1 } }) }, k);
  sag(k, `${B.name}. ${a ? `${T[0]}: gelungen.` : `${T[0]}: gelegen, eher.`} ${b ? `${E[0]}: gelungen.` : 'Das Ende war eine Palme.'}${bums ? ` ${bums === 1 ? 'Ein Zusammenstoß' : `${bums} Zusammenstöße`}.` : ''} Noten: ${noten.map(note).join(' · ')}. Zusammen ${note(summe)}.`);
  if (c) sichtbar(c.W, c.L, c.karte, { x0: 0, y0: 0, x1: 99, y1: 99 }, { n: 4 }).filter(({ fig }) => fig.def.tags?.includes('rentner')).slice(0, 3).forEach(({ p: q }, i) => c.blase(q, note(noten[i])));
  if (neu) { p.rekord.tablett = { wert: summe, wer: wer(k) }; wirke({ sats: Math.round(summe) * 10, tagebuch: `Auf dem Tablett durch die Lobby: ${note(summe)} Punkte.`, ...(summe >= 22 && { sammle: { 'chaos-momente': 'chaos-m-tablett' } }) }, k); }
  if (b && ende === 'glas') wirke({ pegel: 8, sagt: 'Und das Glas ist voll geblieben. Prost.' }, k);
  return { noten, summe, a, b };
}

// ---------- Boote aus Möbeln ----------
const RUMPF = { koffer: ['Hartschalenkoffer', 26, 'Zwei Rollen, kein Kiel. Flott.'], sofa: ['Zweisitzer aus der Lounge', 60, 'Träge, aber mit Kissen.'], kuebel: ['Blumenkübel ohne Palme', 14, 'Schnell und rund. Man dreht sich mit.'] };
const stapel = (id, dicht) => k => { sag(k, dicht ? 'Reserviert. Diesmal gegen Wasser. Ahoi.' : 'Ablegen. Ahoi. Unten gluckert es.'); teil(k).boot = { rumpf: id, antrieb: dicht ? 'dicht' : '', bis: Math.min(1739, k.l.min + RUMPF[id][1] * (dicht ? 2 : 1)) }; wirke({ steig: `chaos-boot-${id}`, zaehle: 'chaos-boot', sammle: { 'chaos-landungen': `chaos-k-${id}` } }, k); };
const werft = { id: 'chaos-werft', karte: 'lobby-palace', at: [29, 32], name: 'Schwimmende Möbel', zeichen: 'hand', zeichne: { form: 'koffer', farbe: '#E0634C', gross: 3 }, wenn: [WASSER, { nicht: IM_BOOT }], rede: [
  { sagt: 'Alles, was in der Lobby Boden hatte, hat jetzt Wasser. Drei Dinge schwimmen noch richtig herum. Mit einem Boot kommt man an das, was sonst zu hoch hängt: Uhr, Leuchter, oberstes Regal.', wahl: [
    ...Object.entries(RUMPF).map(([id, [name, min, text]]) => ({ text: `${name} (hält ${min} Minuten)`, sagt: text, weiter: `dicht-${id}` })), { text: 'Zu Fuß ist auch nass' }] },
  ...Object.entries(RUMPF).map(([id, [name, min]]) => ({ id: `dicht-${id}`, nur: true, sagt: `${name}. Unten sickert es schon. Abdichten?`, wahl: [
    { text: `Handtuch in die Ritze (hält ${min * 2} Minuten)`, wenn: { hat: 'handtuch' }, zeige: 'immer', sperre: 'Kein Handtuch dabei.', kostet: { handtuch: 1 }, wirkung: stapel(id, true) }, { text: 'Wird schon', wirkung: stapel(id, false) }] }))] };
const hoch = 'Zu hoch. Bei Hochwasser käme man mit einem Boot heran.', oben = (id, at, name, form, farbe, sagt, wahl) => ({ id, karte: 'lobby-palace', at, name, zeichen: 'hand', zeichne: { form, farbe, gross: 2.5 }, wenn: [WASSER, { einmal: id }], rede: [{ wenn: { nicht: IM_BOOT }, sagt: `${hoch} Boote liegen hinten beim Gepäck.` }, { sagt, wahl: [...wahl.map(o => ({ ...o, wirkung: { einmal: id, ...o.wirkung } })), { text: 'Weiterpaddeln' }] }] });
const punkte = [...BAHN.map(start), werft,
  { id: 'chaos-tabletts', ort: 'lobby-palace.bar', platz: 'theke', i: 2, name: 'Stapel Tabletts', zeichen: 'hand', zeichne: { form: 'tablett', farbe: '#C9C9C9', gross: 3 }, wenn: { nicht: TABLETT }, rede: [{ sagt: 'Zwanzig Serviertabletts, frisch poliert. Auf nassem Boden wären sie schneller als jeder Kellner.', wahl: [
    { text: 'Nett fragen', chance: { basis: 0.65, kunst: 'mitleid', ruf: { personal: 0.006 } }, gut: { sagt: '„Eins. Und ich habe nichts gesehen.“', wirkung: { gib: { 'chaos-serviertablett': 1 }, ruf: { personal: 1 } } }, schlecht: { sagt: '„Das letzte kam als Banane zurück.“ Fragen darf man noch einmal.', wirkung: { dauert: 2 } } },
    { text: 'Unter den Arm klemmen und gehen', sagt: 'Es passt genau. Als wäre es dafür gemacht.', wirkung: { gib: { 'chaos-serviertablett': 1 }, tat: { was: 'Serviertablett mitgenommen', schwere: 5, r: 5 } } }, { text: 'Nur spiegeln' }] }] },
  oben('chaos-uhr', [28, 21], 'Die Uhr über der Rezeption', 'ring', '#F2C94C', 'Die große Uhr, auf Augenhöhe. Der Minutenzeiger wackelt. Ihr könntet dem Hotel eine Stunde schenken.', [
    { text: 'Eine Stunde zurückstellen', sagt: 'Ab jetzt ist alles eine Stunde früher. Morgen kommen alle entspannt zu spät.', wirkung: { erholung: 14, laune: 5, zaehle: 'chaos-uhr', sammle: { 'chaos-momente': 'chaos-m-uhr' }, tat: { was: 'Die Hoteluhr verstellt', schwere: 5, r: 7 } } }]),
  oben('chaos-leuchter', [27, 28], 'Der Kronleuchter', 'glas', '#9fd0ea', 'Im Kronleuchter hängen: elf Glastropfen, ein Luftballon von 2011 und ein Hausschuh.', [
    { text: 'Einen Glastropfen nehmen', sagt: 'Er passt in die Hand und macht Regenbögen. Er fehlt sofort.', wirkung: { gib: { 'chaos-glastropfen': 1 }, tat: { was: 'Glastropfen vom Kronleuchter genommen', schwere: 10, r: 6 } } }, { text: 'Den Hausschuh retten', sagt: 'Größe 47. Hinten steht „Brinkmann“. Er sucht ihn seit zwei Sommern. 300 Sats.', wirkung: { sats: 300, laune: 5 } }]),
  oben('chaos-oberregal', [25, 4], 'Das oberste Regal', 'tuete', '#E0634C', 'Die Ware, an die nie jemand kommt: Staub, eine Schneekugel mit Palme und das Preisschild „Ptas“.', [
    { text: 'Schneekugel nehmen, Geld hinlegen (80 Sats)', kostet: { sats: 80 }, sagt: 'In der Kugel schneit es auf Ibiza. Draußen auch bald, so wie das hier läuft.', wirkung: { gib: { 'chaos-schneekugel': 1 }, sammle: { 'chaos-strandgut': 'chaos-s-kugel' } } }]),
  { id: 'chaos-keller', karte: 'personal', at: [10, 8], name: 'Überflutetes Lager', zeichen: 'hand', zeichne: { form: 'eimer', farbe: '#3FC1B0', gross: 2.5 }, wenn: [WASSER, { einmal: 'chaos-keller' }], rede: [{ sagt: 'Das Lager steht hüfttief unter Wasser. Was sonst eingeschlossen ist, schwimmt jetzt gegen die Decke. Ganz hinten blubbert eine Kiste.', wahl: [
    { text: 'Hintauchen', chance: { basis: 0.65, zustand: { betrunken: -0.2, erholt: 0.1 }, traegt: { badesachen: 0.15 } }, wirkung: { einmal: 'chaos-keller', nass: 200, effekt: { art: 'spritzt', gruppe: true, n: 20, r: 2.4 } }, gut: { sagt: 'Eine Kiste Dosenbier. Kalt. Die einzige trockene Stimmung im Haus.', wirkung: { gib: { dosenbier: 4 }, sammle: { 'chaos-momente': 'chaos-m-keller' } } }, schlecht: { sagt: 'Es war ein Eimer. Er hat zurückgeblubbert.', wirkung: { gib: { dosenbier: 1 }, laune: 2 } } },
    { text: 'Mit einem Besen angeln (bleibt trocken)', dauert: 8, sagt: 'Nach acht Minuten kommen zwei Dosen freiwillig. Viktor nennt das Hafenarbeit.', wirkung: { einmal: 'chaos-keller', gib: { dosenbier: 2 }, laune: 3 } }, { text: 'Tür wieder zu' }] }] },
];
// Was in der Lobby treibt: Form, Farbe, Rechteck, das es umrundet, Felder je Sekunde. Dieselbe Rechnung zeichnet (bild.js) und angelt
export const TREIB = [['koffer', '#7A3B5E', [24, 6, 33, 14], 0.5], ['stuhl', '#FFFFFF', [2, 17, 20, 26], 0.45], ['tasche', '#3FC1B0', [23, 25, 32, 28], 0.35], ['ball', '#F2C94C', [5, 26, 20, 28], 0.6]];
export function treibt([, , [x0, y0, x1, y1], v], t) { const w = x1 - x0, h = y1 - y0; let d = (t / 1000 * v) % (2 * (w + h)); if (d < w) return [x0 + d, y0]; d -= w; if (d < h) return [x1, y0 + d]; d -= h; if (d < w) return [x1 - d, y1]; return [x0, y1 - (d - w)]; }
const ANGEL = [{ gib: { sonnencreme: 1 } }, { laune: 4, erholung: 4 }, { sats: 250 }, { laune: 8 }], ANGELTEXT = ['Ein Koffer, geangelt: Sonnencreme, elf Paar Socken, ein Zettel „Zimmer 2107“.', 'Ein Stuhl. Er hat sich ergeben. Kurz draufgesetzt, weitergeschickt.', 'Eine Handtasche mit 250 Sats Finderlohn und einer sehr erleichterten Dame dran.', 'Ein Wasserball. Ihr habt ihn über die Rezeption gespielt. Tor.'];
export function boot(c) { // je Viertelsekunde: Wer im Boot an etwas Treibendem vorbeikommt, angelt es
  const k = c.kx();
  TREIB.forEach((T, i) => { const [x, y] = treibt(T, c.echt); if (Math.hypot(x + 0.5 - c.u.x, y + 0.5 - c.u.y) > 1.4 || k.s.einmal[`chaos-angel-${i}`] === k.l.tag) return; wirke({ einmal: `chaos-angel-${i}`, zaehle: 'chaos-geangelt', sagt: ANGELTEXT[i], ...ANGEL[i] }, k); c.fertig(k); });
}
export function minute(k) {
  const p = teil(k), im = BOOTE.includes(k.s.in);
  if (!im) return;
  if (!gilt(WASSER, k)) { wirke({ steig: false, sagt: 'Aufgelaufen. Das Wasser ist weg, das Boot ist wieder ein Möbel.' }, k); p.boot.bis = 0; return; }
  if (p.boot.bis - k.l.min < 5 && p.boot.bis - k.l.min >= 4) sag(k, `Es gluckert unter euch. Das Boot hält noch bis ${uhr(p.boot.bis)}.`);
  if (k.l.min >= p.boot.bis) { wirke({ steig: false, nass: 150, laune: 3, effekt: { art: 'spritzt', gruppe: true, n: 26, r: 2.6 }, sagt: 'Gesunken. Aufrecht, mit Würde und bis zum Knie. Beim Gepäck schwimmt das nächste.', zaehle: 'chaos-gesunken' }, k); p.boot.bis = 0; }
}
const ding = (form, farbe) => ({ zeichne: { form, farbe } });
export default {
  punkte,
  ereignisse: [{ id: 'chaos-wischtag', name: 'Wischtag in der Lobby', ort: 'lobby-palace', tage: ['mo', 'fr'], um: '14:00', dauer: 75, text: 'Wischtag! Die Lobby steht voll Schaum und ist spiegelglatt. Bitte nicht rutschen. Die Jury sitzt schon.', tagebuch: 'Wischtag in der Lobby. Wer geht, rutscht. Wer rutscht, wird benotet.' }],
  fahrzeuge: {
    'chaos-tablett': { karte: 'lobby-palace', at: [32, 30], name: 'Auf dem Tablett', text: 'Frei rutschen, wohin ihr wollt. Für Noten: eine der drei Bahnen nehmen.', auf: 'land', wenn: [NASS, TABLETT], zeige: [NASS, TABLETT], sperre: 'Dafür braucht es nassen Boden und ein Tablett.', knopf: 'Draufsetzen', weg: true, tempo: 2.1, zeichne: { form: 'tablett', farbe: '#C9C9C9' } },
    ...Object.fromEntries([['koffer', 0.8, 'waeschewagen', '#E0634C'], ['sofa', 0.55, 'matratze', '#2B4C8C'], ['kuebel', 1.05, 'wagen', '#B5532E']].map(([id, tempo, form, farbe]) => [`chaos-boot-${id}`, { karte: 'lobby-palace', at: [29, 32], name: RUMPF[id][0], auf: 'land', wenn: WASSER, zeige: () => false, weg: true, tempo, zeichne: { form, farbe } }])) },
  figuren: [{ id: 'chaos-wischer', name: 'Wischkolonne', n: 4, versatz: 3, tags: ['personal'], look: { hemd: '#3FC1B0', hand: 'besen', hut: null }, tag: auftritt({ runde: ['lobby-palace.salinas', 'lobby-palace.eingang', 'lobby-palace.bar'], takt: 9, wenn: { eins: [{ ereignis: 'chaos-wischtag' }, { ereignis: 'chaos-sprinkler' }, { ereignis: 'chaos-rohrbruch' }] }, tut: 'schiebt Wasser' }),
    nah: [{ wenn: { fahrzeug: 'chaos-tablett' }, r: 4, sagt: ['Links! LINKS!', 'Das spart uns die Ecke.'], einmal: 'tag' }, { r: 2.5, sagt: ['Rutschig. Steht da. Auf dem Schild. Unter dem Schaum.'], einmal: 'tag' }],
    rede: [{ sagt: 'Wer auf dem Tablett rutscht, wischt mit. Offiziell sehen wir nichts. Inoffiziell: Drehung bringt mehr als Winken.', wahl: [{ text: 'Woher ein Tablett?', sagt: '„Lobbybar, der Stapel links. Fragen kostet nichts.“' }, { text: 'Mitwischen (10 Minuten)', wenn: { einmal: 'chaos-wischen' }, dauert: 10, sagt: 'Nach zehn Minuten ist es genau so nass, aber gleichmäßiger.', wirkung: { einmal: 'chaos-wischen', ruf: { personal: 4 }, erholung: -3, fahndung: -5 } }, { text: 'Weiter so.' }] }] }],
  // Die Jury: alle Rentner, die gerade nichts Besseres haben, am Rand der Flurbahn
  anhang: [{ tags: ['rentner'], tag: [{ ort: 'lobby-palace.eingang', at: [30, 28, 26, 21, 19, 17, 15, 13, 11, 9, 7, 5].map(x => [x, 28]), wenn: NASS, als: { hand: 'schild', handFarbe: '#FFFFFF' }, tut: 'vergibt Noten' }],
    nah: [{ wenn: { fahrzeug: 'chaos-tablett' }, r: 4, sagt: ['Haltung!', 'Zu meiner Zeit im Stehen.', 'Die Fußspitzen!'], einmal: 'tag' }] }],
  dinge: { 'chaos-serviertablett': { name: 'Serviertablett', text: 'Rund, poliert, schnell. Auf nassem Boden fährt man damit durch die Lobby.', ...ding('tablett', '#C9C9C9') }, 'chaos-glastropfen': { name: 'Glastropfen vom Kronleuchter', text: 'Macht Regenbögen. Fehlt oben.', tags: ['diebesgut'], hehler: 380, ...ding('glas', '#9fd0ea') }, 'chaos-schneekugel': { name: 'Schneekugel mit Palme', text: 'Es schneit auf Ibiza. Auf Wunsch.', ...ding('ball', '#9fd0ea') } },
  sprueche: [{ wenn: { ereignis: 'chaos-wischtag' }, wer: 'hildegard', sagt: 'Endlich wischt hier mal jemand richtig.' }, { wenn: { ereignis: 'chaos-wischtag' }, wer: 'viktor', sagt: 'Nass wischen. Trocken hätte gereicht.' }, { wenn: { fahrzeug: 'chaos-tablett' }, wer: 'christian', sagt: 'PLUS 70 PROZENT TEMPO!' }, { wenn: { fahrzeug: 'chaos-tablett' }, wer: 'viktor', sagt: 'Ich fahre das nur, weil Laufen nasser ist.' }, { wenn: IM_BOOT, wer: 'micha', sagt: 'Ich kenne das aus einem Spiel. Da ging es auch unter.' }],
};
