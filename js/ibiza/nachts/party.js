// Ibiza-Welt, Paket „nachts“, Punkt 4: die Party im Personalraum. Mittwoch und Samstag ab eins tanzen dort die, die am Tag streng sind.
// Die Personaltür in der Lobby ist nachts zu: auswege() hängt die Wege hinein an das Türgespräch (auch die zum Bäcker und mit dem Nachtschlüssel).
// Was man dort tut, ändert den nächsten Tag: Duzen, Vorteile oder ein Foto, das keiner sehen soll.
import { wirke, traegt, als, hat } from '../kern.js';
import { KITTEL, GEDULDET, VERMERK } from '../entdecken/hilfen.js';
import { N, TIEF, heute } from './nacht.js';
import { SCHLUESSEL, MUETZE, BROETCHEN, TOUPET } from './schicht.js';
import { LEBERWURST } from './schmuggel.js';

const EV = N('party'), DA = { ereignis: EV }, FEIER = { tag: ['mi', 'sa'] }, FOTO = N('foto'), GE = N('gesichter'), WEG = { von: '05:30', weg: true };
const G = n => `ibiza-welt/entdecken/g-${n}`, NF = N('gast'); // NF: Tag aller, die feiern
const laeuft = k => k.l.ereignisse.includes(EV);

// ---------- Hinein ----------
const DRIN = { karte: 'personal', at: [2.5, 12.5], sauber: true };
const hinein = (w, wie) => k => { wirke([{ wirkung: { versetze: DRIN, ...(laeuft(k) && { einmal: N('gefeiert'), sammle: { [GE]: N('p-drin') } }) } }, { wirkung: w || {} }, ...(laeuft(k) && !heute('gefeiert')(k) ? [{ wirkung: { tagebuch: `Auf der Party im Personalraum gewesen. Hinein: ${wie}.` } }] : [])], k); };
const MITBRINGEN = [['dosenbier', 'Dosenbier'], [BROETCHEN, 'Nachtbrötchen'], [LEBERWURST, 'Grobe Leberwurst'], ['familie-stulle', 'Hildegards Stulle']];
export function auswege(ort, z, k) {
  if (!ort.startsWith('personal') || z.art !== 'zu' || !(k.l.phase === 'tief' || k.l.min >= 1410)) return [];
  const out = [], s = k.s, auf = (text, sagt, w) => out.push({ text, sagt, wirkung: hinein(w, text) }), ruf = s.ruf.personal || 0, an = x => (k.alle || k.team).some(p => als(s, p, () => traegt(s, x))); // einer in der Gruppe reicht
  if (hat(s, SCHLUESSEL)) auf('Mit dem Nachtschlüssel aufschließen', 'Klack. Von innen ist die Tür grün. Das wusste vorher keiner von euch.');
  if (laeuft(k)) {
    if (an(KITTEL)) auf('Im Kittel anklopfen', '„Conchi! Endlich! Komm rein, Ortega tanzt schon.“');
    if (an(MUETZE)) auf('Als Nachtportier eintreten', '„Eladio! Du bist jünger geworden.“ Keiner fragt weiter.');
    if (s.flags[N('klopfzeichen')]) auf('Dreimal, einmal, zweimal klopfen', 'Die Musik geht aus. Die Tür geht auf. Die Musik geht wieder an.');
    if (ruf >= 10) auf('„Wir gehören doch dazu.“', '„Die sind in Ordnung.“ Drinnen klatscht jemand. So weit seid ihr also.');
    for (const [ding, name] of MITBRINGEN) if (hat(s, ding)) out.push({ text: `Etwas mitbringen: ${name}`, kostet: { [ding]: 1 }, sagt: 'Eine Hand kommt aus dem Spalt, nimmt es, prüft es. Die Tür geht auf.', wirkung: hinein({ ruf: { personal: 2 } }, `mit ${name}`) });
    if (s.einmal[N('bluff')] !== k.l.tag) out.push({ text: '„Beschwerde wegen Lärm!“', chance: { basis: 0.35, kunst: 'bluff' }, wirkung: { einmal: N('bluff') }, gut: { sagt: 'Panik. Dann sieht einer genauer hin. „Das sind Gäste. Holt sie rein, bevor sie reden.“', wirkung: hinein(null, 'mit einer Beschwerde') }, schlecht: { sagt: 'Die Musik geht aus. Es raschelt. Eine tiefe Stimme sagt „Miau“. Diese Ausrede ist für heute verbraucht.', wirkung: { laune: 2 } } });
    out.push({ text: 'Wie kommt man da rein?', sagt: `Durch den Spalt: „Personal!“ Also: ein Kittel, die Portiersmütze, das Klopfzeichen (Don Eladio, oder ein Schlafwandler am Montag, Donnerstag, Samstag), etwas zu trinken oder zu essen, oder man mag euch hier (Ruf beim Personal ${Math.round(ruf)} von 10).` });
  } else if (k.l.min >= 1560) auf('Beim Bäcker klopfen', 'Fermín macht auf, weiß bis zu den Wimpern. „Leise. Der Teig schläft.“', { merkeBei: { [N('baecker')]: { kennt: 1 } } });
  else if (k.l.phase === 'tief') out.push({ text: 'Lauschen', sagt: 'Stille. Ab zwei ist hier der Bäcker. Mittwochs und samstags ab eins ist hier mehr als der Bäcker.' });
  return out;
}

// ---------- Die Gäste: dieselben Gesichter wie am Tag, nur anders ----------
const DU = { ruf: { personal: 2 } };
const foto = (kurz, was) => ({ text: 'Ein Foto machen', wenn: { nicht: { merk: { foto: 1 } } }, sagt: `Blitz. ${was} Für die Akten. Für eure Akten.`, wirkung: { merke: { foto: 1 }, gib: { [FOTO]: 1 }, sammle: { [GE]: N(`p-${kurz}`) }, effekt: { art: 'blitzt' } } });
const LEUTE = [
  { kurz: 'ortega', name: 'Señor Ortega', tut: 'tanzt mit einem Besen', bewegt: 'tanzt', sagt: 'Señor Ortega tanzt. Mit einem Besen. Er führt. „Hier drin bin ich Paquito. Draußen ist draußen.“', bild: 'Señor Ortega, Besen, Hüfte.', wahl: [
    { text: 'Mittanzen', wenn: { einmal: N('getanzt') }, zeige: 'immer', sperre: 'Einmal reicht. Seine Hüfte meldet sich.', tun: { aktivitaet: N('tanzen') } },
    { text: 'Ihm sein Haar zurückgeben', wenn: { hat: TOUPET }, kostet: { [TOUPET]: 1 }, sagt: 'Er setzt es auf. Falsch herum. Alle klatschen. „Für dich steht ab morgen jede Tür offen. Ich habe schlechte Augen.“', wirkung: { merke: { du: 1 }, ruf: { personal: 5 }, laune: 6 } }] },
  { kurz: 'carmen', name: 'Doña Carmen', tut: 'verteilt Kroketten', sagt: 'Doña Carmen verteilt Kroketten mit der Hand. „Iss. Du bist zu dünn. Alle sind zu dünn. Tags schreie ich nur, damit es schneller geht.“', bild: 'Doña Carmen lacht. Mit Zähnen.', wahl: [
    { text: 'Sechs Kroketten essen', wenn: { einmal: N('kroketten') }, sagt: 'Sie zählt mit. Bei sechs nickt sie. „Morgen kommst du hinten rein.“', wirkung: { einmal: N('kroketten'), satt: 35, laune: 8, merke: { du: 1 }, ...DU } }] },
  { kurz: 'iker', name: 'Iker', tut: 'legt auf', bewegt: 'wippt', als: { hand: 'teller' }, sagt: 'Iker legt auf. Mit zwei echten Tellern. „Vierhundert spüle ich, zwei spiele ich.“', bild: 'DJ Teller an den Tellern.', wahl: [
    { text: 'Einen Schlager wünschen', wenn: { einmal: N('wunsch') }, sagt: 'Er stöhnt. Er spielt ihn. Alle können den Text. Alle leugnen es.', wirkung: { einmal: N('wunsch'), laune: 10, merke: { du: 1 }, ...DU, effekt: { art: 'steigt', was: 'note', n: 8 } } }] },
  { kurz: 'montse', name: 'Montse', tut: 'tanzt im Laken', bewegt: 'tanzt', sagt: 'Montse trägt ein Laken wie eine Kaiserin. „Frisch gemangelt! Wer mich anfasst, bügelt!“', bild: 'Kaiserin Montse, Baumwolle, 60 Grad.', wahl: [
    { text: 'Die Schleppe tragen', wenn: { einmal: N('schleppe') }, sagt: 'Dreimal um den Tisch. „Der Kittel am Haken ist deiner. Hol ihn dir morgen, oder nimm ihn gleich.“', wirkung: { einmal: N('schleppe'), gib: { 'entdecken-kittel': 1 }, merke: { du: 1 }, ...DU } }] },
  { kurz: 'rafa', name: 'Rafa', tut: 'macht das Licht', bewegt: 'wippt', sagt: 'Rafa schraubt die Lampe rein und raus. „Discokugel haben wir keine. Wir haben mich.“', bild: 'Rafa, 60 Watt.', wahl: [
    { text: 'Eine Lampe übernehmen', wenn: { einmal: N('lampe') }, sagt: 'Rein. Raus. Rein. „Du hast es im Handgelenk. Wenn am Tennis nachts das Licht nicht geht: grüner Hebel.“', wirkung: { einmal: N('lampe'), laune: 8, merke: { du: 1 }, kennt: 'tennis-nord', ...DU } }] },
  { kurz: 'ferrer', name: 'Frau Ferrer', tut: 'führt die Strichliste', als: { hand: 'klemmbrett' }, sagt: 'Frau Ferrer führt Buch, wer wie oft gelacht hat. „Ich liege vorn. Neunzehn Jahre Fundbüro, da sammelt sich etwas an.“', bild: 'Frau Ferrer, Strich elf.', wahl: [
    { text: 'Einen Witz erzählen', wenn: { einmal: N('witz') }, wirkung: { einmal: N('witz') }, chance: { basis: 0.6, zustand: { betrunken: -0.1 } }, gut: { sagt: 'Stille. Dann ein Geräusch wie ein alter Koffer. Sie lacht. Strich zwölf.', wirkung: { laune: 6, merke: { du: 1 }, ...DU } }, schlecht: { sagt: 'Sie macht einen Strich. Auf die Rückseite.', wirkung: { laune: 1 } } }] },
];
const gast = p => ({
  id: N(p.kurz), name: `${p.name}, privat`, bild: G(p.kurz), zeigName: true, tags: ['personal', NF], nachts: true,
  tag: [WEG, { von: '01:00', wenn: DA, ort: 'personal.personalraum', tut: p.tut, als: { ...p.als, bewegt: p.bewegt } }, { von: '03:30', wenn: FEIER, ort: 'lobby-palace.rezeption', tut: 'geht unauffällig heim' }, { von: '03:50', weg: true }],
  nah: [{ wenn: DA, r: 3, sagt: p.kurz === 'ortega' ? 'Tür zu! Es zieht! Und man hört uns!' : ['Das bleibt hier drin, ja?', 'Morgen siezen wir uns wieder!'], einmal: 'tag' }],
  rede: [{ wenn: { tut: 'geht unauffällig heim' }, sagt: '„Ich war nie hier. Sie waren nie hier. Gute Nacht.“', wahl: [{ text: 'Gute Nacht.' }] }, { sagt: p.sagt, wahl: [...p.wahl, foto(p.kurz, p.bild), { text: 'Weiterfeiern', wirkung: { laune: 1 } }] }],
});

// ---------- Am Tag danach ----------
const du = p => ({ merk: { [`${N(p)}.du`]: 1 } }), bild = p => ({ merk: { [`${N(p)}.foto`]: 1 } }), tagsueber = { nicht: TIEF };
const TAG = [
  ['ortega', '„Morgen, Paquito.“', 'Er wird rot. Er sieht den Gang hinunter. „Señor Paquito. … Vier Stunden. Ich drehe meine Runde andersherum.“', { zustand: { [GEDULDET]: 240 }, laune: 4 }, 'Er wird sehr leise. „Löschen Sie das. Bitte.“ Er reißt eine Seite aus dem Buch. Und noch eine.', [{ wirkung: { zustand: { [GEDULDET]: 360 }, ruf: { personal: -2 } } }, { wenn: { flag: { [VERMERK]: 1 } }, wirkung: { flag: { [VERMERK]: '-1' } } }]],
  ['carmen', '„Hinten rein, hast du gesagt.“', '„RAUS AUS …“ Sie blinzelt. „Ach, du. Setz dich hinter den Kühlschrank. Iss leise.“', { satt: 40, laune: 6, zustand: { [GEDULDET]: 120 } }, 'Sie sieht das Bild an. „Ich lache nicht. Das ist die Hitze.“ Ein Teller Paella erscheint.', { satt: 40, ruf: { personal: -2 } }],
  ['iker', '„Kollege DJ!“', '„Pssst. Hier bin ich nur Iker.“ Er schiebt zwei Dosen über die Spüle. „Für den Schlager.“', { gib: { dosenbier: 2 }, laune: 3 }, '„Mach es größer. Das hänge ich auf.“ Druckmittel sieht anders aus. Zwei Dosen gibt es trotzdem.', { gib: { dosenbier: 2 }, ruf: { personal: 1 } }],
  ['montse', '„Eure Majestät.“', 'Sie knickst hinter dem Laken. „Handtücher? Nimm. Die mit der Stickerei sind für die Chefin. Also für dich.“', { gib: { handtuch: 3 }, laune: 3 }, '„Oh nein. Das Laken gehört Zimmer 4101.“ Drei Handtücher, und ihr habt nichts gesehen.', { gib: { handtuch: 3 }, ruf: { personal: -1 } }],
  ['rafa', '„Rein, raus, rein.“', 'Er grinst. „Das Dach ist heute offen. Also, ich habe vergessen, es zuzumachen. Sage ich.“', { zustand: { [GEDULDET]: 180 }, laune: 3 }, '„Mit Lampe im Mund. Das darf mein Meister nicht sehen.“ Er zahlt in Kleingeld.', { sats: 400, ruf: { personal: -1 } }],
  ['ferrer', '„Strich zwölf.“', 'Der Mundwinkel zuckt. Es ist das Maximum bei Tageslicht. „Das hier hat keiner abgeholt. Seit gestern.“', { sats: 500, laune: 3 }, '„Fundsache“, sagt sie, nimmt das Foto und legt es ins Regal L wie Lachen. Dafür verschwindet etwas aus eurer Akte.', [{ wirkung: { sats: 200, ruf: { personal: -1 } } }, { wenn: { flag: { [VERMERK]: 1 } }, wirkung: { flag: { [VERMERK]: '-1' } } }]],
];
const danach = ([p, ruft, antwort, w, sieht, fw]) => ({ figur: `entdecken-${p}`,
  nah: [{ wenn: [du(p), tagsueber], r: 3, sagt: 'Ein Nicken. Kaum zu sehen. Aber ein Nicken.', einmal: 'tag' }],
  wahl: [{ text: ruft, wenn: [du(p), tagsueber, { einmal: N(`du-${p}`) }], vorn: true, sagt: antwort, wirkung: [{ wirkung: { einmal: N(`du-${p}`), sammle: { [GE]: N('p-duzen') } } }, { wirkung: w }] },
    { text: 'Das Foto von neulich zeigen', wenn: [bild(p), tagsueber, { hat: FOTO }], kostet: { [FOTO]: 1 }, sagt: sieht, wirkung: [{ wirkung: { merkeBei: { [N(p)]: { foto: 0 } } } }, ...[fw].flat().map(x => (x.wirkung ? x : { wirkung: x }))] }] });

const musik = laut => ({ vor: true, wenn: DA, musik: { bpm: 124, noten: [45, 57, 45, 60, 45, 57, 43, 55], form: 'triangle', laut }, rauschen: { laut: laut / 2, tief: 260 } });
export default {
  daten: [{ einmal: N('gefeiert'), sammle: { [GE]: N('p-drin') }, versetze: DRIN }],
  figuren: LEUTE.map(gast),
  ereignisse: [{ id: EV, name: 'Party im Personalraum', still: true, tage: FEIER.tag, um: '01:00', dauer: 150, chance: 1 }],
  orte: { 'personal.personalraum': { klang: [musik(0.5)] }, 'personal.gang': { klang: [musik(0.3)] }, 'lobby-palace.rezeption': { klang: [musik(0.14)] } },
  dinge: { [FOTO]: { name: 'Foto von der Party', text: 'Jemand vom Personal, sehr menschlich. Am nächsten Tag ist es bei genau dieser Person viel wert.', stapel: 9, bild: 'ibiza-welt/nachts/d-foto' } },
  aktivitaeten: { [N('tanzen')]: { form: 'dauer', name: 'Tanzen mit Paquito', text: 'Er führt. Der Besen sieht zu.', haltung: 'steht', min: 20, sek: 7, solange: DA, umzug: 'Das Licht geht an. Alle siezen sich wieder.', wirkt: { laune: 30, erholung: -15 },
    ende: { einmal: N('getanzt'), merkeBei: { [N('ortega')]: { du: 1 } }, ruf: { personal: 4 }, sammle: { [GE]: N('p-tanz') }, effekt: { art: 'jubelt', gruppe: true }, tagebuch: 'Mit Señor Ortega getanzt. Er heißt Paquito. Draußen heißt er wieder nicht so.', sagt: 'Applaus. „Du darfst Paquito sagen. Leise. Und nie vor sieben.“' } } },
  punkte: [{ id: N('kasse'), ort: 'personal.personalraum', platz: 'geraet', was: 'kuehlschrank', name: 'Kühlschrank mit Schild', zeichen: 'glas', ohneMerk: true, wenn: DA, rede: [{ sagt: 'Auf dem Schild: „Für alle. Wer das Letzte nimmt, stellt sich vor.“', wahl: [
    { text: 'Ein Dosenbier nehmen', wenn: { einmal: N('kuehl') }, wirkung: { einmal: N('kuehl'), gib: { dosenbier: 1 } }, sagt: 'Kalt. Geschenkt. Ramona wäre stolz.' }, { text: 'Etwas dazustellen', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, wirkung: { ruf: { personal: 2 }, laune: 2 }, sagt: 'Köpfe drehen sich. Das hat noch nie ein Gast getan.' }, { text: 'Zu lassen' }] }] }],
  anhang: TAG.map(danach),
  sammlungen: { [GE]: { name: 'Andere Gesichter', text: 'Dieselben Leute wie am Tag. Man glaubt es nicht.', eintraege: [
    ['drin', 'Drin', 'Von innen ist die Tür grün.', 'Mittwochs und samstags ab eins, die Personaltür in der Lobby.'], ['ortega', 'Señor Ortega tanzt', 'Er führt.', 'Ein Foto auf der Party.'], ['carmen', 'Doña Carmen lacht', 'Mit Zähnen.', 'Ein Foto auf der Party.'], ['iker', 'DJ Teller', 'Zwei von vierhundert.', 'Ein Foto auf der Party.'], ['montse', 'Kaiserin Montse', 'Baumwolle.', 'Ein Foto auf der Party.'], ['rafa', 'Rafa leuchtet', '60 Watt.', 'Ein Foto auf der Party.'], ['ferrer', 'Frau Ferrer, Strich elf', 'Neunzehn Jahre haben sich gelohnt.', 'Ein Foto auf der Party.'],
    ['tanz', 'Tanz mit Paquito', 'Er führt wirklich.', 'Man müsste sich nur trauen.'], ['duzen', 'Beim Du', 'Bei Tageslicht. Leise.', 'Wer nachts mitgemacht hat, sagt es am Tag.']].map(([id, name, text, hinweis]) => ({ id: N(`p-${id}`), name, text, hinweis })),
    belohnung: [{ ab: 4, text: 'Fast Kollege', wirkung: { sats: 700, ruf: { personal: 3 } } }, { alle: true, text: 'Kollege', wirkung: { sats: 2500, ruf: { personal: 8 }, tagebuch: 'Beim ganzen Personal per Du. Wir haben noch nie gearbeitet.' } }] } },
};
