// Ibiza-Welt, Paket „laeden“: der große Souvenirladen von innen (Karte stadt-laden, Tür an der Parzelle stadt.laden-11; erfunden, tools/laeden/raeume.py).
// Regale mit festen Preisen, Kasse, Umkleide hinter dem roten Vorhang (umziehen, verkleiden, verstecken, etwas unterziehen), Hinterzimmer mit dem,
// was nicht im Schaufenster liegt (Kartonware, die Rolle Aufkleber, die richtige Eidechse). Hinein kommt, wen ein Deckenhändler schickt oder wer die Eidechse sucht.
import { hat, trage, als, ziele, traeger, wirke, REG } from '../kern.js';
import { WAREN, REGALE, ZEITEN, S } from './daten.js';
import { P, sag, mit } from './stand.js';
import { D, X, GROSS, posten, kauf, M } from './handel.js';
import { schritt, gekauft, FRAGE } from './suche.js';

const KARTE = 'stadt-laden', KASSE = 'laeden-kasse';
const R = REGALE.map(r => ({ ...r, key: r.kurz, lage: 1, fest: true, zeiten: 'gross', mid: KASSE, wer: 'Encarna', karte: `laeden-k-${r.kurz}` }));
const HINTEN = { key: 'gh', name: 'Souvenir Imperio · Hinterzimmer', lage: 0.6, fest: true, zeiten: 'gross', mid: 'laeden-chef', wer: 'Don Fulgencio', karte: 'laeden-k-hinten', waren: ['uhr-fake', 'brille-fake', 'tasche-fake', 'schale', 'aufkleber'] };
GROSS.push(...R); // Ramonas Liste kennt die festen Preise (das Hinterzimmer nicht: Das glaubt ihr kein Händler)
const karten = Object.fromEntries(R.map(r => [r.karte, { name: r.name, ort: KARTE, text: `${r.text} Feste Preise.`, warte: 0.2, warteText: 'An der Kasse piept es. Jeder Magnet einzeln.', posten: r.waren.map(id => posten(r, id)) }]));
const kiste = (id, n, preis, name, text) => ({ id: `laeden-p-gh-${id}-${n}`, name, text, bild: WAREN[id].bild, preis, wirkung: [{ wirkung: { gib: { [D(id)]: n }, sammle: { [S]: D(id) }, zaehle: 'laeden-kauf' } }, { wirkung: k => { P(k).bezahlt[D(id)] = Math.round(preis / n); M(k, HINTEN).kauf = (M(k, HINTEN).kauf || 0) + 1; } }] });
karten[HINTEN.karte] = { name: 'Hinterzimmer', ort: 'stadt-laden.hinten', text: 'Kartons bis zur Decke. Auf jedem steht „Handarbeit“, auf einigen auch, von wo.', warte: 0.4, warteText: 'Don Fulgencio schreibt eine Quittung. Dann zerreißt er sie.', posten: [
  kiste('uhr-fake', 5, 2000, 'Karton Uhren „nach Schweizer Art“ (5 Stück)', 'Am Kai kostet eine das Doppelte. Hier tickt der ganze Karton.'),
  kiste('brille-fake', 3, 600, 'Sonnenbrillen „Original“ (3 Stück)', 'Im Dutzend billiger. Im Dreierpack auch.'),
  posten(HINTEN, 'tasche-fake', { text: 'Ohne Buchstaben 300. Mit Buchstaben 360. Welche Buchstaben, sagst du.' }),
  posten(HINTEN, 'schale', { name: 'Schale, noch ohne Aufkleber', text: 'Dieselbe Schale wie vorn in der Gasse. Hier ist sie noch nicht von der Insel.' }),
  posten(HINTEN, 'aufkleber'),
  { id: 'laeden-p-gh-eidechse', name: WAREN['eidechse-recht'].name, text: WAREN['eidechse-recht'].text, bild: WAREN['eidechse-recht'].bild, preis: 700, versteckt: true, wenn: k => schritt(k) === 6 && !hat(k.s, D('eidechse-recht')),
    wirkung: [{ wirkung: { gib: { [D('eidechse-recht')]: 1 }, sammle: { [S]: D('eidechse-recht') }, zaehle: 'laeden-kauf', tagebuch: 'Die richtige Eidechse gefunden. Im Hinterzimmer, wo sonst.' } }, { wirkung: gekauft }] }] };

// ---------- Umkleide ----------
const tragbar = k => Object.keys(k.s.tasche).filter(id => REG.dinge.get(id)?.platz && REG.dinge.get(id).platz !== 'hand' && id.startsWith('laeden-'));
function zieheAn(k, ok) { // jeder zieht an, was für ihn da ist; → Namen
  const an = new Set();
  for (const wer of ziele(k)) als(k.s, wer, () => { for (const id of Object.keys(k.s.tasche)) { const Dg = REG.dinge.get(id); if (Dg?.platz && Dg.platz !== 'hand' && ok(Dg, id) && k.s.an[Dg.platz] !== id && traeger(k.s, id).length < hat(k.s, id)) { trage(k.s, id); an.add(Dg.name); } } });
  return [...an];
}
const shirt = 'shirt-spruch';
const umkleide = { id: 'laeden-umkleide', karte: KARTE, at: [14, 3], name: 'Umkleide', zeichen: 'tuer', jagd: true, ohneMerk: true, rede: [
  { wenn: { jagd: true }, sagt: 'Der rote Vorhang. Dahinter ein Hocker, ein Haken, ein Spiegel.', wahl: [{ text: 'Hinter den Vorhang und die Füße hochziehen', sagt: 'Vorhang zu. Füße auf den Hocker. Draußen rennt jemand vorbei, dann noch einmal zurück.', wirkung: { zustand: { versteckt: 4 } } }, { text: 'Weiter rennen' }] },
  { sagt: 'Der rote Vorhang. Dahinter ein Hocker, ein Haken und ein Spiegel, der schlank macht. Das ist kein Zufall.', wahl: [
    { text: 'Alles Neue aus der Stadt anziehen', wenn: k => tragbar(k).length > 0, zeige: 'immer', sperre: 'In der Tasche ist nichts aus der Stadt, das man anziehen könnte.', dauert: 6, sagt: k => P(k).zt, wirkung: k => { const l = zieheAn(k, (Dg, id) => id.startsWith('laeden-')); P(k).zt = l.length ? `Angezogen: ${l.join(', ')}. Der Spiegel nickt.` : 'Das meiste hast du schon an.'; wirke({ zaehle: 'laeden-umgezogen' }, k); } },
    { text: 'Hut und Sonnenbrille auf: So erkennt einen keiner', wenn: k => Object.keys(k.s.tasche).some(id => REG.dinge.get(id)?.tags?.includes('sonnenschutz')) && Object.keys(k.s.tasche).some(id => REG.dinge.get(id)?.tags?.includes('sonnenbrille')), zeige: 'immer', sperre: 'Dafür braucht es einen Hut und eine Sonnenbrille. Beides gibt es in der Stadt.', dauert: 4,
      sagt: 'Hut tief, Brille auf. Im Spiegel steht jemand, den die Streife nicht sucht.', wirkung: k => { zieheAn(k, Dg => Dg.tags?.includes('sonnenschutz') || Dg.tags?.includes('sonnenbrille')); wirke({ zaehle: 'laeden-verkleidet' }, k); } },
    { text: `Das Shirt vom Kleiderständer unter das eigene ziehen`, chance: { kunst: 'bluff', basis: 0.5, zustand: { betrunken: -0.2, voll: -0.35 }, wert: { fahndung: -0.003 } },
      gut: { sagt: 'Zwei Shirts übereinander, bei dreißig Grad. An der Kasse schwitzt du glaubwürdig.', wirkung: { gib: { [X(shirt)]: 1 }, sammle: { [S]: D(shirt) }, tat: { was: 'Im Souvenir Imperio ein Shirt untergezogen', schwere: 10, zeuge: false }, merkeBei: { [KASSE]: { fehlt: '+1' } }, zaehle: 'laeden-klau' } },
      schlecht: { sagt: 'Das Preisschild hängt hinten aus dem Kragen. Encarna hat es gesehen, bevor du es gemerkt hast. „¡Seguridad!“', wirkung: [{ wirkung: { tat: { was: 'Im Souvenir Imperio in der Umkleide erwischt', schwere: 12, zeuge: true }, zaehle: 'laeden-erwischt',
        jagd: { von: [KASSE, 'polizei'], n: 2, ruft: '¡Seguridad!', sek: 8, grund: 'Ladendiebstahl', entkommen: { tagebuch: 'Aus dem Souvenir Imperio entkommen. Mit einem Preisschild im Nacken.' } } } }, { wirkung: k => { (k.s.merk[KASSE] ||= {}).dieb = k.l.tag; } }] } },
    { text: 'Vorhang zu lassen' }] }] };

// ---------- Kasse und Hinterzimmer ----------
const encarna = { id: KASSE, name: 'Encarna', zeigName: true, tags: ['haendler', 'stadt'], look: { hemd: '#F2994A', haar: '#3A2A20', brille: true },
  tag: [{ von: '05:30', weg: true }, { von: '09:15', ort: 'stadt-laden.kasse', platz: 'personal', tut: 'sitzt an der Kasse' }, { von: '00:35', weg: true }],
  nah: [{ wenn: k => (k.s.merk[KASSE] || {}).dieb != null, r: 5, sagt: 'Taschen auf. Jetzt.', einmal: 'besuch' }, { r: 4, sagt: ['Feste Preise!', 'Tüte kostet extra.', 'Nichts anfassen, was man nicht kauft.'], einmal: 'besuch' }],
  rede: [
    { wenn: k => { const m = k.s.merk[KASSE] || {}; return m.dieb != null && m.dieb >= k.l.tag - 1; }, sagt: '„Du. Raus. Ich habe ein Foto von dir an der Kasse hängen. Es ist kein gutes.“ Übermorgen hängt dort wieder die Tageskarte vom Lokal nebenan.' },
    { sagt: k => `„Feste Preise. Steht da.“ Sie zeigt auf ein Schild. Darunter hängt ein zweites: „Auch für dich.“${k.s.flags['laeden-hinten'] ? ' Die Tür nach hinten ist für dich offen.' : ''}`, wahl: [
      { text: FRAGE, wenn: k => schritt(k) === 6, sagt: k => `Encarna sieht dich lange an. „Wegen DER Eidechse.“ Sie drückt unter der Kasse einen Knopf. Hinten summt eine Tür. „Geh durch. Und fass die Kartons nicht an.“${mit(k, 'hildegard') ? ' Hildegard: „Na also. Warum nicht gleich.“' : ''}`, wirkung: { flag: { 'laeden-hinten': true, 'ziel-ort': 'stadt-laden.hinten' }, kennt: 'stadt-laden.hinten' } },
      { text: 'Feilschen', sagt: 'Sie zeigt auf das Schild. Dann auf das zweite Schild. Dann wieder auf das erste. Hier wird nicht gefeilscht; das gleiche Stück kostet draußen in den Gassen trotzdem mehr.' },
      { text: 'Was ist hinter der Tür da?', wenn: k => !k.s.flags['laeden-hinten'], sagt: '„Privat.“ Hinein kommt, wen einer von den Decken am Hafen schickt. Oder wer etwas ganz Bestimmtes sucht.' },
      { text: 'Nur schauen' }] }] };
const chef = { id: 'laeden-chef', name: 'Don Fulgencio', zeigName: true, tags: ['haendler', 'stadt'], look: { hemd: '#FFFFFF', haar: '#D8D8D8', hut: 'stroh', hand: 'zeitung' },
  tag: [{ von: '05:30', weg: true }, { von: '09:30', ort: 'stadt-laden.hinten', platz: 'sitz', tut: 'zählt Kartons' }, { von: '00:35', weg: true }],
  rede: [{ sagt: ['„Was im Fenster liegt, ist für Leute mit Rückflug. Was hier liegt, ist für Leute mit Kofferraum.“', '„Handarbeit. Alles. Irgendeine Hand war immer dran.“'], wahl: [
    { text: 'Ware ansehen', tun: { karte: HINTEN.karte } },
    { text: 'Woher kommen die Eidechsen wirklich?', sagt: '„Aus einem Karton. Der Karton aus einem Container. Der Container vom Meer. Also von hier.“ Er klebt dabei einen Aufkleber auf einen Aschenbecher.' },
    { text: 'Ich habe nichts gesehen' }] }] };
const punkte = [umkleide,
  ...R.map(r => ({ id: `laeden-regal-${r.kurz}`, karte: KARTE, at: r.at, name: r.name, zeichen: 'hand', tun: { karte: r.karte } })),
  { id: 'laeden-kartons', karte: KARTE, at: [19, 5], name: 'Kartons', zeichen: 'lupe', tun: { karte: HINTEN.karte } }];
export { kauf };
export default { figuren: [encarna, chef], karten, punkte,
  orte: { [KARTE]: { offen: ZEITEN.gross, zu: 'Souvenir Imperio hat zu. Offen von halb zehn bis halb eins in der Nacht, ohne Siesta.', licht: 0.7, klang: [{ musik: { bpm: 104, noten: [64, 67, 71, 67, 64, 0, 62, 66], form: 'triangle', laut: 0.15 }, rauschen: { laut: 0.15, tief: 1800 } }] },
    'stadt-laden.hinten': { dicht: true, zugang: [{ wenn: { flag: 'laeden-hinten' }, sonst: 'Encarna räuspert sich. „Privat.“ Hinein kommt, wen einer der Händler mit der Decke schickt, oder wer etwas ganz Bestimmtes sucht.', wer: KASSE }] } },
  sprueche: [{ wenn: { raum: KARTE }, wer: 'ramona', sagt: 'Hier kostet der Magnet am wenigsten. Ich habe alle fünf Preise.' }, { wenn: { raum: KARTE }, wer: 'micha', sagt: 'Die Kasse piept in Fis. Die ist nicht geeicht.' },
    { wenn: { raum: KARTE }, wer: 'viktor', sagt: 'Klimaanlage. Hier bleibe ich.' }, { wenn: { raum: KARTE }, wer: 'hildegard', sagt: 'So viel Kram. Wer staubt das alles ab?' }, { wenn: { raum: KARTE }, wer: 'christian', sagt: 'Feste Preise. Das ist Planwirtschaft.' }] };
