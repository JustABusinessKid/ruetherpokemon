// Ibiza-Welt, Paket „fahndung“, Punkt 6: Das Phantombild des Meistgesuchten hängt an der Rezeption und an drei weiteren Orten. Abreißen, dazumalen,
// sich über die Nase beschweren, die Belohnung kassieren (dann wird der eigene Rüther verhaftet). Gezeichnet wird es in phantom.js.
import * as K from '../kern.js';
import { neben } from '../entdecken/hilfen.js';
import { male } from './phantom.js';
import { F, B, FALCO, mein, wertVon, alleVon, senke, nur, sitzt, KLEINGEDRUCKT } from './stand.js';
import { verdacht } from './suche.js';

export const lohn = (k, wer) => 200 + Math.round(wertVon(k.s, wer) / 10) * 50;
// Wer hängt da? Ab 40 wird jemand aufgehängt, unter 15 wieder abgenommen. Beschweren sich Leute über die Nase, zeichnet Señora Falcó neu
export function aushang(k) {
  const m = mein(k), l = alleVon(k).map(w => [w, wertVon(k.s, w)]).sort((a, b) => b[1] - a[1]), b = m.bild;
  if (b?.gemalt?.bis <= k.l.ms) { delete b.gemalt; K.wirke({ sagt: 'Señora Falcó hat das Phantombild sauber gemacht. Man sucht wieder den Richtigen.' }, k); }
  if (b && wertVon(k.s, b.wer) < 15) { delete m.bild; K.wirke({ tagebuch: `${K.rufname(b.wer)} hängt nicht mehr an der Rezeption.`, sagt: `Das Phantombild von ${K.rufname(b.wer)} ist abgehängt. Señora Falcó behält das Original.` }, k); return; }
  if (!b && l[0]?.[1] >= 40) {
    m.bild = { wer: l[0][0], nase: 0, ab: {} };
    K.wirke({ kennt: 'lobby-palace.rezeption', tagebuch: `An der Rezeption hängt ein Phantombild. Darunter steht: ${K.rufname(l[0][0])}.`, sagt: `An der Rezeption hängt jetzt ein Phantombild von ${K.rufname(l[0][0])}. Klein darunter steht, wie man es wieder loswird.` }, k);
  }
}

const daneben = { viktor: 'Viktor findet die Schultern zu schmal. Es sind Streichhölzer.', christian: 'Christian will wissen, ob die Belohnung auch in Bitcoin geht.', hildegard: 'Hildegard sagt lange nichts. Dann: „Die Nase.“', micha: 'Micha sieht darauf aus wie ein Toaster mit Haaren. Er ist gerührt.', ramona: 'Ramona fragt, ob man das Bild umsonst mitnehmen darf.' };
const beschreibung = k => { const b = mein(k).bild, T = k.s.akte.filter(T => T.zeuge && T.wer.includes(b.wer)).at(-1); return `GESUCHT: ${K.rufname(b.wer)}. ${T ? `Wegen: ${T.was}. ` : ''}Belohnung: ${lohn(k, b.wer)} Sats. ${b.gemalt ? 'Jemand hat mit rotem Filzstift nachgeholfen.' : daneben[b.wer] || 'Gezeichnet aus dem Gedächtnis. Es war offenbar dunkel.'}`; };
const zeig = (k, b = mein(k).bild) => { if (k.f) k.f.zeigt = b ? { wer: b.wer, nase: b.nase, gemalt: b.gemalt || null, lohn: lohn(k, b.wer) } : null; };
const LESEN = { text: 'Das Kleingedruckte lesen', sagt: KLEINGEDRUCKT, wirkung: { nie: F('gelesen') } };
const stift = (text, was, sagt) => ({ text, sagt, wirkung: k => { mein(k).bild.gemalt = { was, bis: k.l.ms + 120 * K.MIN_MS }; zeig(k); verdacht(k, 120); K.wirke({ zaehle: F('gemalt'), laune: 5, tat: { was: 'Phantombild verziert', schwere: 4, r: 4 }, tagebuch: `Dem Phantombild etwas dazugemalt (${text}). Zwei Stunden lang sucht die Security jemand anderen.` }, k); } });
const NASE = ['Señora Falcó radiert. Sie zeichnet neu. Jetzt ist die Nase größer. Ähnlicher ist es nicht.', 'Dritter Versuch. Die Nase braucht inzwischen ein eigenes Blatt. So erkennt einen wirklich keiner.', '„Besser wird es nicht.“ Sie hat recht. Es ist jetzt fast nur noch Nase.'];

const HAENGT = { rezeption: ['lobby-palace.rezeption', 'geraet', 0, 'prospekte'], 'la-sal': ['la-sal.zugang'], savina: ['savina.rezeption', 'theke', 2], xtra: ['xtra-time.podest', 'theke', 1] };
const pult = k => k.f?.kopie === 'rezeption';
const belohnen = (k, w) => { const S = lohn(k, w), ich = k.s.wer; K.wirke({ sats: S, einmal: F('belohnung'), zaehle: F('verpfiffen'), tagebuch: `${S} Sats Belohnung für ${K.rufname(w)}. Die Familie bespricht das noch.` }, k); const von = k.team.find(p => p !== w); if (von) { mein(k).merk[w] = { von, tag: k.l.tag, n: (mein(k).merk[w]?.n || 0) + 1, gesagt: false }; K.wirke({ ruf: { familie: -4 } }, k); } K.wirke({ festnahme: { grund: ich === w ? 'Selbst gestellt' : 'Hinweis aus der Familie' } }, nur(k, w)); };
const rede = [
  { wenn: k => { zeig(k); return mein(k).bild?.ab?.[k.f.kopie] === k.l.tag; }, sagt: 'Vier Klebestreifen und ein heller Fleck an der Wand. Morgen früh hängt hier ein neues.', wahl: [{ text: 'Weitergehen.' }] },
  { wenn: k => !mein(k).bild, sagt: 'GESUCHT: niemand. Darunter, in Klammern: vorerst. Der Rahmen ist schon aufgehängt.', wahl: [LESEN, { text: 'Weitergehen.' }] },
  { sagt: beschreibung, wahl: [
    { text: 'Etwas dazumalen', wenn: k => !mein(k).bild?.gemalt, zeige: 'immer', sperre: 'Da ist schon genug drauf.', weiter: F('malen') },
    { text: 'Abreißen', sagt: 'Ratsch. Der Rahmen bleibt. Wer hier vorbeikommt, sucht heute niemanden mehr. In der Tasche ist es ein schönes Andenken.', wirkung: [{ wirkung: k => { mein(k).bild.ab[k.f.kopie] = k.l.tag; senke(k, 9, alleVon(k)); } }, { wirkung: { gib: F('steckbrief'), zaehle: F('abgerissen'), tat: { was: 'Phantombild abgerissen', schwere: 5, r: 5 } } }] },
    { text: k => (k.team.includes('hildegard') ? 'Hildegard: „So sieht keine Nase aus.“' : 'Sich über die Nase beschweren'), wenn: [pult, { einmal: F('nase') }, k => mein(k).bild?.nase < 3], sagt: k => `${k.team.includes('hildegard') ? 'Hildegard nimmt ihr den Stift ab und gibt ihn wieder zurück. ' : ''}${NASE[(mein(k).bild?.nase ?? 1) - 1] || NASE[0]}`,
      wirkung: k => { const b = mein(k).bild; b.nase++; zeig(k); senke(k, k.team.includes('hildegard') ? 16 : 10, b.wer); K.wirke({ einmal: F('nase'), merkeBei: { [FALCO]: { nase: '+1' } }, tagebuch: 'Señora Falcó hat die Nase neu gezeichnet. Die Ähnlichkeit nimmt ab.' }, k); } },
    { text: 'Belohnung kassieren', wenn: [pult, { einmal: F('belohnung') }, k => !sitzt(k, mein(k).bild?.wer)], weiter: F('belohnung') },
    LESEN, { text: k => (pult(k) ? 'Weitergehen.' : 'Weitergehen. Beschwerden und Hinweise nimmt die Rezeption.') }] },
  { id: F('malen'), nur: true, sagt: 'Neben dem Rahmen hängt ein roter Filzstift an einer Schnur. Für Hinweise.', wahl: [
    stift('Schnurrbart', 'bart', 'Sehr viel Schnurrbart. Ab jetzt wird im ganzen Haus nach einem Bart gefragt.'), stift('Brille', 'brille', 'Eine Brille, zwei Nummern zu groß. Die Security sucht jetzt eine Brille mit jemandem dahinter.'),
    stift('Haare. Viele Haare', 'haare', 'Mehr Haar, als in der Familie je vorhanden war. So sucht man euch nicht.'), stift('Einen Engländer daraus machen', 'englaender', 'Rotes Gesicht, weiße Socken, ein Glas. Es gibt vierhundert davon.'), { text: 'Stift hängen lassen.' }] },
  { id: F('belohnung'), nur: true, sagt: k => `Frau am Empfang: „Sie haben einen Hinweis? ${lohn(k, mein(k).bild.wer)} Sats, bar, Formular vier.“`, wahl: [
    { text: k => { const w = mein(k).bild?.wer; return !w ? '' : k.team.length === 1 && k.team[0] === w ? 'Sich selbst melden' : k.team.includes(w) ? `„Er steht hier. ${K.rufname(w)}.“` : `Verraten, wo ${K.rufname(w)} gerade ist`; }, sagt: 'Geld auf den Tisch, Stempel aufs Formular. Hinter dir räuspert sich jemand in Uniform.', wirkung: k => belohnen(k, mein(k).bild.wer) },
    { text: '„Den habe ich am Flughafen gesehen.“', chance: { kunst: 'bluff', basis: 0.45, ruf: { personal: 0.004 } }, wirkung: { einmal: F('belohnung') }, gut: { sagt: '„Am Flughafen!“ Es wird telefoniert. Es wird gezahlt. Anderthalb Stunden sucht man in der Abflughalle.', wirkung: k => { verdacht(k, 90); K.wirke({ sats: 200, tagebuch: '200 Sats für einen Hinweis auf uns selbst. Falscher Flughafen, richtiges Geld.' }, k); } },
      schlecht: { sagt: 'Sie sieht auf das Bild. Sie sieht auf dich. „Am Flughafen. Aha.“', wirkung: { fahndung: 10 } } }, { text: 'Doch nicht.' }] },
];

export default {
  punkte: Object.entries(HAENGT).map(([n, wo]) => ({ id: F(`bild-${n}`), ...neben(...wo), name: 'Aushang der Security', zeichen: 'karte', art: 'ansehen', kopie: n, ohneMerk: true, plakat: true, male(cv) { male(cv, this.zeigt); }, rede })),
  dinge: { [F('steckbrief')]: { name: 'Phantombild', text: 'Von der Wand genommen. Señora Falcó würde es signieren. Am Badezimmerspiegel macht es sich auch gut.', stapel: 9, bild: B('d-steckbrief'), benutzen: { wenn: { ort: '@zimmer' }, sperre: 'Das gehört an den eigenen Badezimmerspiegel. Auf dem Zimmer hängt einer.', wirkung: { laune: 6, zaehle: F('aufgehaengt'), tagebuch: 'Ein Phantombild hängt jetzt am Badezimmerspiegel. Zähneputzen unter Beobachtung.' }, sagt: 'Hängt. Beim Zähneputzen schaut es zu.' } } },
};
