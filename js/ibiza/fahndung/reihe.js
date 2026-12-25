// Ibiza-Welt, Paket „fahndung“, Punkt 19: Gegenüberstellung in der Lobby. Viktor, Micha und Christian stehen vor der Rezeption (wer nicht in der Gruppe
// ist, kommt als Figur, schicht.js stellt sie auf), ein Rentner zeigt auf den Falschen. Brille, Keks und Hut ändern, auf wen. Das Ergebnis ändert die
// Fahndung aller drei, und wer beschuldigt wurde, spricht es später an. Stand: reihe = { tag, auf } (stand.js).
import * as K from '../kern.js';
import { F, FALCO, mein, wertVon, senke, nur, namen } from './stand.js';

export const DREI = ['viktor', 'micha', 'christian'], EREIGNIS = F('gegenueberstellung'), ZEUGE = 'gaeste-rentner';
export const PLATZ = { viktor: [27.5, 22.9], micha: [29, 22.9], christian: [30.5, 22.9], [ZEUGE]: [29, 26.4], [FALCO]: [32.6, 24.6] };
const ORT = 'lobby-palace.rezeption', NIEMAND = 'palme';
const LESEBRILLE = ['familie-lesebrille', 'entdecken-f-lesebrille'], hatEine = (k, l) => l.find(d => K.hat(k.s, d));
const dunkel = k => Object.keys(k.s.tasche).find(d => K.hat(k.s, d) && K.REG.dinge.get(d)?.tags?.includes('sonnenbrille')), hut = k => Object.keys(k.s.tasche).find(d => K.hat(k.s, d) && K.REG.dinge.get(d)?.tags?.includes('sonnenschutz') && K.REG.dinge.get(d).platz === 'kopf');
// Wer war es wirklich? Der mit der höchsten Fahndung; hat keiner eine, war es keiner. Der Zeuge meint von sich aus immer einen anderen
export const taeter = k => { const l = DREI.map(w => [w, wertVon(k.s, w)]).sort((a, b) => b[1] - a[1])[0]; return l[1] >= 5 ? l[0] : null; };
export const meint = k => { const l = DREI.filter(w => w !== taeter(k)); return l[((k.l.tag % l.length) + l.length) % l.length]; };
const fall = k => { const w = taeter(k), T = w && k.s.akte.filter(T => T.zeuge && T.wer.includes(w)).at(-1); return T ? T.was : 'eine verschwundene Melone'; };
const heute = k => mein(k).reihe?.tag === k.l.tag;

const GEZEIGT = { viktor: '„Der Große! Der stand mir im Bild. Schon 1987.“ Viktor sagt, das sei rechtlich nicht haltbar. Er sagt es lange.', micha: '„Der mit dem Telefon! So einer war das!“ Micha hält sein Handy hoch, um besseren Empfang für seine Verteidigung zu haben.', christian: '„Der da. Der hat mir Bitcoin erklärt.“ Es ist nicht der Fall, um den es geht. Es reicht aber.', palme: '„DER! Der Große, Grüne! Der steht da schon seit Tagen!“ Es ist die Palme. Señora Falcó schreibt es trotzdem auf.' };
function ergebnis(k, auf, beeinflusst) {
  const war = taeter(k), m = mein(k), ich = k.s.wer;
  m.reihe = { tag: k.l.tag, auf };
  for (const w of DREI) {
    if (w === auf) K.wirke({ fahndung: 25 }, nur(k, w)); else senke(k, auf === war ? 60 : w === war ? 30 : 15, w); // der Richtige: Die anderen sind entlastet · der Falsche: Den Richtigen sucht keiner mehr so recht
    if (!k.team.includes(w)) K.wirke({ merkeBei: { [`familie-${w}`]: { reihe: k.l.tag, reiheAuf: w === auf ? 1 : 0 } } }, k);
  }
  if (beeinflusst && auf !== NIEMAND && auf !== ich && k.team.includes(auf)) m.merk[auf] = { von: ich, tag: k.l.tag, n: (m.merk[auf]?.n || 0) + 1, gesagt: false };
  K.wirke({ einmal: F('reihe'), zaehle: F('reihe'), loeseAus: EREIGNIS, tagebuch: auf === NIEMAND ? 'Gegenüberstellung: Der Zeuge hat eine Palme erkannt. Sie wird beobachtet.' : `Gegenüberstellung: Der Zeuge zeigte auf ${K.rufname(auf)}.${auf === war ? ' Es stimmte sogar.' : ''}` }, k);
  if (auf !== NIEMAND && k.team.includes(auf) && wertVon(k.s, auf) >= 60) K.wirke({ festnahme: { grund: 'Vom Zeugen erkannt' } }, nur(k, auf));
}
const zeigt = (auf, bee) => ({ sagt: k => k.f.antwort, wirkung: k => { const w = typeof auf === 'function' ? auf(k) : auf; k.f.antwort = `Der Finger geht hoch. ${GEZEIGT[w]}`; ergebnis(k, w, bee); } });
const folgen = 'Auf wen gezeigt wird, den sucht man mehr, die anderen weniger.';
const nenne = (id, sagt, vorher = {}) => ({ id: F(id), nur: true, sagt, wahl: [...DREI.map(w => ({ text: K.rufname(w), ...zeigt(w, true), ...vorher })), { text: 'Lieber nicht.', weiter: F('reihe') }] });

const punkt = {
  id: F('reihe'), karte: 'lobby-palace', at: [29, 25], zu: ORT, name: 'Gegenüberstellung', zeichen: 'lupe', art: 'reden', bild: null, ohneMerk: true, wenn: { ereignis: EREIGNIS },
  rede: [
    { wenn: heute, sagt: 'Die Gegenüberstellung ist vorbei. Herr Petersen möchte wissen, ob es dafür einen Gutschein gibt.' },
    { id: F('reihe'), sagt: k => `Viktor, Micha und Christian stehen vor der Rezeption. Viktor hält die Zwei falsch herum. Es geht um: ${fall(k)}. Herr Petersen, 84, hat alles genau gesehen. Von hinten, ohne Brille. Sein Finger wandert schon zu ${K.rufname(meint(k))}. ${folgen}`, wahl: [
      { text: 'Abwarten, was er sagt', ...zeigt(meint, false) },
      { text: 'Ihm eine Lesebrille geben', wenn: k => !!hatEine(k, LESEBRILLE), sagt: k => k.f.antwort, wirkung: k => { const w = taeter(k); K.wirke({ ruf: { personal: 3 } }, k); k.f.antwort = `„Ach! SO sehen die aus!“ ${w ? `Er sieht genau hin. ${GEZEIGT[w]} Diesmal stimmt es.` : 'Er sieht genau hin. „Von denen war es keiner. Der Dieb war eine Dame.“'}`; ergebnis(k, w || NIEMAND, true); } },
      { text: 'Ihm eine Sonnenbrille aufsetzen', wenn: k => !!dunkel(k), ...zeigt(NIEMAND, true) },
      { text: 'Ihm eine Brille geben', wenn: k => !hatEine(k, LESEBRILLE) && !dunkel(k), zeige: 'immer', sperre: 'Lese- und Sonnenbrillen gibt es: im Laden in der Lobby, im Zimmer und manchmal im Fundbüro.', sagt: 'Du hast keine dabei. Lese- und Sonnenbrillen gibt es im Laden in der Lobby. Er wartet. Er hat Zeit.', weiter: F('reihe') },
      { text: k => (k.team.includes('hildegard') ? 'Hildegard gibt ihm einen Keks und flüstert einen Namen' : 'Einen Keks von der Rezeption (40 Sats) und einen Namen flüstern'), wenn: k => k.team.includes('hildegard') || (k.env?.sats?.get?.() ?? 0) >= 40, weiter: F('reihe-keks') },
      { text: 'Einem der drei einen Hut aufsetzen', wenn: k => !!hut(k), zeige: 'immer', sperre: 'Dafür braucht es einen Hut in der Tasche. Der Laden in der Lobby hat welche.', weiter: F('reihe-hut') },
      { text: 'Später.' }] },
    { ...nenne('reihe-keks', 'Er kaut. Er nickt. „Nuss. Sehr gut. Wen sagten Sie noch gleich?“'), wirkung: k => { if (!k.team.includes('hildegard')) K.wirke({ sats: -40 }, k); } },
    nenne('reihe-hut', 'Er murmelt: „Der hatte so was auf dem Kopf.“ Wer jetzt einen Hut trägt, hat ein Problem. Wer bekommt ihn?')],
};

const spaeter = { viktor: ['Auf mich hat ein Mann gezeigt, der die Palme gegrüßt hat. Ich lege Widerspruch ein.', 'Gegenüberstellung. Ich war der Einzige, der ganz ins Bild gepasst hat. Quer.'], micha: ['Der Opa hat auf mich gezeigt. Dabei hab ich nur sein Handy repariert. In Gedanken.', 'Ich stand da vorne in der Reihe. Zwei Balken! Beste Gegenüberstellung meines Lebens.'], christian: ['Er hat auf mich gezeigt. Mich! Ich war Vice President, ich zeige auf andere.', 'Ich habe dem Zeugen meine Karte gegeben. Er kauft jetzt Bitcoin. Oder Enkeltrick, sagt er.'] };
export default {
  punkte: [punkt],
  ereignisse: [{ id: EREIGNIS, name: 'Gegenüberstellung', tage: ['di', 'fr'], um: '16:00', dauer: 40, ort: ORT, text: 'Señora Falcó stellt Viktor, Micha und Christian vor die Rezeption. Ein Zeuge zeigt auf einen. Man darf nachhelfen: Brille, Keks oder Hut.', tagebuch: 'In der Lobby war Gegenüberstellung.' }],
  anhang: [
    ...DREI.map(w => ({ figur: `familie-${w}`, nah: [{ wenn: k => { const M = k.s.merk[`familie-${w}`]; return M?.reihe != null && k.l.tag - M.reihe <= 1; }, r: 3.5, einmal: 'tag', sagt: k => spaeter[w][k.s.merk[`familie-${w}`].reiheAuf ? 0 : 1] }] })),
    { figur: FALCO, wahl: [{ text: '„Machen Sie doch eine Gegenüberstellung.“', wenn: [{ einmal: F('reihe-bestellt') }, { nicht: { ereignis: EREIGNIS } }, k => !heute(k)], sagt: '„Jetzt?“ Sie strahlt. „JETZT!“ Eine Stunde lang stehen Viktor, Micha und Christian vor der Rezeption in der Lobby, und ein Zeuge sieht sie sich an.', wirkung: { einmal: F('reihe-bestellt'), kennt: ORT, loese: { [EREIGNIS]: 60 } } }] }],
};
// Der ausgelöste Lauf von vorgestern fällt beim Laden weg (kern.js cleanStand), also auch im laufenden Spiel
export const tag = k => { if (k.s.eigen[EREIGNIS]?.tag < k.l.tag - 1) { const { [EREIGNIS]: _, ...rest } = k.s.eigen; k.s.eigen = rest; } };
export const gehoert = k => (k.l.ereignisse.includes(EREIGNIS) && !heute(k) ? [{ id: F('reihe-laeuft'), jetzt: true, wann: 'jetzt', ort: ORT, text: `Gegenüberstellung vor der Rezeption: ${namen(DREI)}. Der Zeuge ist beeinflussbar.` }] : []);
