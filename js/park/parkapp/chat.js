// Park-Welt, Paket „parkapp“: der Familienchat. Er reagiert auf das, was gerade los ist (Wetter, Störfälle, Fahrten, Fotos, Hunger), fragt nach und merkt sich die Antwort.
// Vorrat und Reihenfolge kommen aus Tag und rnd(): Beide Spieler lesen am selben Parktag dieselben Fragen.
import { wirke, rnd, gilt, hashStr } from '../../ibiza/kern.js';
import { BAHNEN, bahnLage, parkzeiten, st, neu, jetzt, uhr, sag, bahn } from './daten.js';
import { stoerfaelle } from '../simwelt.js';
import { spendiere } from './essen.js';

export const NAME = { hildegard: 'Hildegard', christian: 'Christian', micha: 'Micha', ramona: 'Ramona', viktor: 'Viktor', moshe: 'Moshe', maita: 'Maita', ich: 'Du', park: 'Parkfunk' };
const kurz = k => { const l = BAHNEN.map(b => ({ b, q: bahnLage(k, b) })).filter(x => x.q.offen && x.q.min != null).sort((a, c) => a.q.min - c.q.min); return { erste: l[0], letzte: l.at(-1) }; };
// Fragen und Meldungen des Tages: { id, ab, bis (Minuten, danach stimmt der Text nicht mehr), wenn, wer, text, wahl: [{ text, dann: [wer, text], wirkung }] }. text darf mit k rechnen
export const VORRAT = [
  { id: 'aufstehen', ab: 512, bis: 660, wer: 'hildegard', text: k => (jetzt(k) < parkzeiten(k)[0] ? 'Seid ihr schon im Park? Ich stehe seit halb neun am Tor. Es ist noch zu, aber ich stehe vorn.' : 'Seid ihr schon im Park? Ich war um halb neun am Tor und als Erste drin. Der Zweite war enttäuscht.'), wahl: [{ text: 'Sind unterwegs', dann: ['hildegard', 'Gut. Ich halte euch einen Platz frei. Zwei, wenn der Mann neben mir geht.'], wirkung: { laune: 2 } }, { text: 'Wir haben Zeitfenster', dann: ['hildegard', 'Fenster. Früher hatte man eine Schlange und einen Klappstuhl.'], wirkung: { laune: 1 } }] },
  { id: 'essen', ab: 690, bis: 900, wer: 'hildegard', text: 'Habt ihr was gegessen?', wahl: [{ text: 'Ja', dann: ['hildegard', 'Was Richtiges?'], wirkung: { laune: 1 } }, { text: 'Nein', dann: ['hildegard', 'Hab ich mir gedacht. Im Kesselhaus steht was für euch im Fenster, bezahlt ist es auch.'], wirkung: k => spendiere(k, 'Hildegard') }] },
  { id: 'kuerzeste', ab: 600, bis: 1080, wenn: k => !!kurz(k).erste, wer: 'christian', text: 'Kurze Frage vom Chef: Welche Bahn hat gerade die kürzeste Schlange? Ich hab gewettet.', wahl: [
    { text: k => kurz(k).erste?.b.name ?? 'Die Rundfahrt', dann: ['christian', 'Stimmt. 500 Sats für dich, der Rest ist Geschäftsgeheimnis.'], wirkung: { sats: 500, laune: 3 } }, { text: k => kurz(k).letzte?.b.name ?? 'Alle voll', dann: ['christian', 'Stimmt nicht. Es steht sogar in der App. In meiner App.'], wirkung: { laune: -1 } }] },
  { id: 'umrechnen', ab: 660, bis: 1140, wer: 'christian', text: 'Neun Riesenräder kosten so viel wie ein halbes Rechenzentrum. Wir haben kein Riesenrad. Das ist unser Vorsprung.', wahl: [{ text: 'Klingt logisch', dann: ['christian', 'Danke. Endlich einer, der Zahlen versteht.'], wirkung: { laune: 2 } }, { text: 'Rechne das vor', dann: ['christian', 'Schick mir vorher eine Verschwiegenheitserklärung.'], wirkung: { laune: 1 } }] },
  { id: 'wlan', ab: 600, bis: 1140, wer: 'micha', text: 'Hat jemand Netz in der Grotte? Ich hab einen Balken und der ist aus Holz.', wahl: [{ text: 'Unten in den Gängen ist Netz', dann: ['micha', 'Unten?! Da ist ein ganzer Serverraum und keiner sagt was.'], wirkung: { laune: 2 } }, { text: 'Genieß die Bahn', dann: ['micha', 'Mach ich. Sobald sie geladen hat.'], wirkung: { laune: 1 } }] },
  { id: 'ps3', ab: 780, bis: 1140, wer: 'micha', text: 'Der Volldampf hat bessere Grafik als die PS3. Hab ich nie gesagt.', wahl: [{ text: 'Screenshot ist gemacht', dann: ['micha', 'Lösch das.'], wirkung: { laune: 3 } }, { text: 'Ich verrate nichts', dann: ['micha', 'Ehrenmann. Ich leih dir irgendwann einen Controller. Den linken.'], wirkung: { laune: 1 } }] },
  { id: 'jacke', ab: 600, bis: 1140, wer: 'ramona', text: 'Welche Jacke für die Polarwelt: die weiße oder die, die ich noch kaufe?', wahl: [{ text: 'Die weiße', dann: ['ramona', 'Dann sieht man mich im Schnee nicht. Also die andere.'], wirkung: { laune: 2 } }, { text: 'Die neue', dann: ['ramona', 'Du kennst mich.'], wirkung: { laune: 2 } }] },
  { id: 'schaufenster', ab: 840, bis: 1140, wer: 'ramona', text: 'Der Mechanikerladen hat Zahnräder als Ohrringe. Ich gehe nur kurz gucken.', wahl: [{ text: 'Wie kurz?', dann: ['ramona', 'So wie immer.'], wirkung: { laune: 2 } }, { text: 'Bring mir eins mit', dann: ['ramona', 'Ein Ohrring? Mutig. Mach ich.'], wirkung: { laune: 3 } }] },
  { id: 'wasser', ab: 600, bis: 1140, wer: 'viktor', text: 'Frage für einen Freund: Welche Bahnen haben Wasser? Der Freund möchte die anderen.', wahl: [{ text: 'Sturmbucht und Wildwasser meiden', dann: ['viktor', 'Der Freund ist dir sehr verbunden.'], wirkung: { laune: 3 } }, { text: 'Die Sturmbucht ist ganz trocken', dann: ['viktor', 'Ich hab mir die Leute angesehen, die da rauskommen. Netter Versuch.'], wirkung: { laune: 1 } }] },
  { id: 'steak', ab: 700, bis: 900, wer: 'viktor', text: 'Im Kesselhaus gibt es Steakburger. Ich sage das nur, damit es jemand weiß.', wahl: [{ text: 'Treffen wir uns da', dann: ['viktor', 'Ich sitze schon.'], wirkung: { laune: 2 } }, { text: 'Lass welche übrig', dann: ['viktor', 'Ich lasse den Tisch übrig.'], wirkung: { laune: 1 } }] },
  { id: 'moshe', ab: 600, bis: 1140, wer: 'moshe', text: 'Mein Freund! Premium-Karten, Freundschaftspreis, nur heute, nur für euch, nur noch 199 Stück.', wahl: [{ text: 'Die kosten in der App genauso viel', dann: ['moshe', 'In der App fehlt die persönliche Beratung. Die ist im Preis.'], wirkung: { laune: 3 } }, { text: 'Was ist der Haken?', dann: ['moshe', 'Kein Haken! Ein Band. Man trägt es am Handgelenk.'], wirkung: { laune: 2 } }] },
  { id: 'abend', ab: 1080, bis: 1170, wer: 'hildegard', text: 'Um halb acht ist die Show am Hafen. Wer zu spät kommt, steht hinter einer Laterne.', wahl: [{ text: 'Wir kommen', dann: ['hildegard', 'Ich lege Handtücher hin.'], wirkung: { laune: 2, flag: { 'ziel-ort': 'park.hafenbecken' } } }, { text: 'Wir schauen von oben', dann: ['hildegard', 'Vom Leuchtturm? Zieht euch was an.'], wirkung: { laune: 1 } }] },
  { id: 'regen', ab: 560, bis: 1170, wenn: { wetter: 'nass' }, wer: 'viktor', text: 'Es regnet. Ich bin in der Pyramide und bleibe da, bis es wieder von unten trocken ist.', wahl: [{ text: 'Wir kommen auch', dann: ['viktor', 'Zieht die Schuhe aus. Der Wächter guckt so.'], wirkung: { laune: 2 } }] },
  { id: 'schnee', ab: 560, bis: 1170, wenn: { wetter: 'schnee' }, wer: 'christian', text: 'Es schneit. Ich habe das nicht bezahlt, sieht aber gut aus.', wahl: [{ text: 'Echter Schnee, gratis', dann: ['christian', 'Bestes Geschäft der Woche.'], wirkung: { laune: 3 } }] },
];
// Was auf ein Ereignis hin geschrieben wird: Anlass → [wer, Text] (x trägt die Einzelheiten)
const ANLASS = {
  verpasst: x => [['hildegard', `Ihr hattet doch ein Fenster für „${x.bahn}“? Pünktlichkeit ist auch nur Wollen.`], ['christian', `${x.bahn} ist ohne euch gefahren. Ich hab gewinkt.`]],
  foto: x => [['ramona', 'Das Licht ist furchtbar. Ihr seid trotzdem schön.'], ['micha', `Auf dem Foto von ${x.bahn} sieht man, wer die Augen zu hat.`], ['hildegard', 'Das kommt an den Kühlschrank.'], ['viktor', 'Ich sehe da jemanden schreien. Ich nenne keine Namen.']],
  bestellt: x => [['viktor', `${x.was}? Bestell zwei. Ich komme vorbei.`], ['hildegard', 'Bestellt per Handy. Und wer deckt den Tisch?']],
  schatz: () => [['micha', 'Ihr habt die Schatzsuche geschafft? Ich hänge seit Stunden beim ersten Rätsel. Sagt nichts.'], ['christian', 'Der Schatz gehört streng genommen mir. Ich verzichte. Heute.']],
  premium: () => [['christian', 'Premium gekauft? Im eigenen Park? Umsatz ist Umsatz.']],
  kalt: () => [['hildegard', 'Man lässt Essen nicht warten. Das merkt sich das.']],
};
const VOLL = 40;
/** Eine Nachricht in den Chat: ungelesen, solange er nicht offen ist */
export function post(k, wer, text, x = {}) { const s = st(k); s.chat.push({ nr: neu(k), wer, text: text.slice(0, 240), tag: k.l.tag, min: jetzt(k), foto: 0, wahl: '', ...x }); if (s.chat.length > VOLL) s.chat.splice(0, s.chat.length - VOLL); if (wer !== 'ich' && wer !== 'park') s.neu++; } // der Parkfunk ist zum Nachlesen da: Den Störfall sagt die Zentrale an, dafür blinkt kein zweiter Knopf
export function schreibt(k, anlass, x = {}) { const l = ANLASS[anlass]?.(x); if (l) post(k, ...l[Math.floor(rnd(k.l.tag, jetzt(k), anlass.length) * l.length)], anlass === 'foto' ? { foto: x.foto } : {}); }
const text = (t, k) => (typeof t === 'function' ? t(k) : t);
/** Welche Fragen heute kommen: sechs aus dem Vorrat, jede zu ihrer Zeit, dazu die zum Wetter */
export function heute(tag) {
  const fest = VORRAT.filter(q => !q.wenn || typeof q.wenn === 'function').map(q => ({ q, r: rnd(tag, hashStr(q.id), 5) })).sort((a, b) => a.r - b.r).slice(0, 6).map(x => x.q);
  return [...fest, ...VORRAT.filter(q => q.wenn && typeof q.wenn !== 'function')].map(q => ({ q, um: Math.floor(q.ab + rnd(tag, hashStr(q.id), 9) * (q.bis - q.ab)) })).sort((a, b) => a.um - b.um);
}
const anfang = t => (t.length <= 70 ? t : `${t.slice(0, 70).replace(/[\s,.:;?!]*\s\S*$/, '')} …`); // die ersten Worte, den Rest zeigt die App
export function takt(k) {
  const m = jetzt(k), e = k.s.einmal;
  for (const { q, um } of heute(k.l.tag)) if (m >= um && m < Math.min(um + 60, q.bis) && e[`parkapp-chat-${q.id}`] !== k.l.tag && gilt(q.wenn, k)) { e[`parkapp-chat-${q.id}`] = k.l.tag; post(k, q.wer, text(q.text, k), { wahl: q.id }); sag(k, `Familienchat, ${NAME[q.wer]}: „${anfang(text(q.text, k))}“`); break; } // eine je Minute
  for (const a of stoerfaelle(k)) { const key = `parkapp-stoer-${String(a.id).slice(0, 24)}`; if (e[key] !== k.l.tag) { e[key] = k.l.tag; post(k, 'park', `${a.name}${a.ort?.name ? `, ${a.ort.name}` : ''}. ${a.text}`); } }
}
/** Die offenen Antworten auf eine Nachricht */
export const antworten = (k, c) => (c.wahl && c.tag === k.l.tag ? (VORRAT.find(q => q.id === c.wahl)?.wahl ?? []).map(o => text(o.text, k)) : []);
export function antworte(k, nr, i) {
  const c = st(k).chat.find(q => q.nr === nr), o = c && c.tag === k.l.tag && VORRAT.find(q => q.id === c.wahl)?.wahl?.[i];
  if (!o) return;
  const t = text(o.text, k); c.wahl = '';
  post(k, 'ich', t); post(k, o.dann[0], o.dann[1]); wirke(o.wirkung, k); wirke({ zaehle: 'parkapp-antwort' }, k);
}
