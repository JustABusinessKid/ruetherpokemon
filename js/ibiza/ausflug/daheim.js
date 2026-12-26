// Ibiza-Welt, Paket „ausflug“: Wer nicht mitfährt, bleibt im Hotel. Auf den Karten der Stadt ist er der Trupp „fort“ (welt.js, Notausgang-Block ibiza:ausflug): nicht zu sehen,
// nicht zu steuern, am Gesicht rechts steht, was er treibt. Zurück am Hotel steht er wieder da, sagt, was er gemacht hat, und hat es auch gemacht (Wirkung nur für ihn).
import * as K from '../kern.js';
import { A, mein, namen } from './plan.js';

// Stand daheim = { wer, ort, tag, min, da }: da = 0, solange sie fort sind; heimkehr setzt da (stadt.js on.minute), danach meldet welt.js sie zurück und der Eintrag geht.
const DAHEIM = {
  hildegard: [['Ich war dreimal am Buffet. Einer muss ja. Ich hab euch was eingepackt.', { satt: 60, gib: { 'liegen-broetchen': 2 } }], ['Ich habe eure Betten neu bezogen. Die vom Hotel können das nicht.', { erholung: 6, laune: 3 }]],
  viktor: [['Ich saß im Schatten. Es war derselbe Schatten wie gestern. Er hat sich bewährt.', { erholung: 14, satt: 25 }], ['Ich habe die Hausordnung gelesen. Ganz. Paragraf neun ist anfechtbar.', { laune: 5, satt: 20 }]],
  christian: [['Ich habe den Kurs beobachtet. Vom Xtra Time aus. Plus 70 Prozent. Beim Bier.', { pegel: 35, laune: 4, satt: 15 }], ['Ich habe dem Barkeeper ein Wallet eingerichtet. Er weiß es noch nicht.', { pegel: 20, laune: 3 }]],
  micha: [['Ich habe das WLAN gefunden. Es wohnt hinter der Eismaschine. Sagt es keinem.', { laune: 6, satt: 20 }], ['Vier Raubkopien verkauft. Vom Handtuch aus. Bar.', { sats: 200, sonne: 15 }]],
  ramona: [['Ich war in allen Shops. Zweimal. Gekauft habe ich nichts, aber ich weiß jetzt alles.', { laune: 4, satt: 20 }], ['Ich habe nachgerechnet, was euer Ausflug gekostet hat. Wollt ihr es wissen? Nein.', { laune: 2, satt: 25 }]],
};
const JETZT = { hildegard: 'steht vermutlich vor dem La Sal. Oder in eurem Zimmer und räumt um.', viktor: 'sitzt. Wo, ist offen. Dass, nicht.', christian: 'ist im Xtra Time und hält. Den Kurs und ein Glas.', micha: 'sucht WLAN oder verkauft etwas vom Handtuch aus.', ramona: 'ist in einem der Shops. In welchem, ändert sich minütlich.' };
const wahlVon = (wer, d) => DAHEIM[wer]?.[Math.floor(K.rnd(d.tag * 31 + d.min, wer) * 2)] || ['Es war ruhig. Verdächtig ruhig.', { erholung: 5 }];
export function heimkehr(k) {
  const m = mein(k), d = m.daheim; if (!d || d.da) return;
  d.da = 1;
  const lang = (k.l.tag - d.tag) * 1410 + k.l.min - d.min > 90; // wer nur kurz weg war, hat drüben nichts verpasst
  for (const wer of d.wer) { const [, w] = wahlVon(wer, d); if (lang) K.wirke(w, { ...k, fuer: [wer] }); }
  if (k.l.tag > d.tag) K.wirke({ ruf: { familie: -2 }, tagebuch: `${namen(d.wer)} ${d.wer.length > 1 ? 'haben' : 'hat'} die ganze Nacht nichts von euch gehört.` }, k);
}
export const fort = {
  an: s => !!s.pakete.ausflug?.daheim,
  wer: s => { const d = s.pakete.ausflug.daheim; return d.da ? [] : d.wer; },
  entlasse: s => { const d = s.pakete.ausflug?.daheim; if (d && !d.da) d.da = 1; },
  ort: s => s.pakete.ausflug.daheim.ort, zurueck: s => (s.pakete.ausflug.daheim.wer.length > 1 ? 'Waren im Hotel. Jetzt wieder dabei.' : 'War im Hotel. Jetzt wieder dabei.'),
  satz: (wer, s) => { const d = s.pakete.ausflug.daheim; d.gesagt = true; return wahlVon(wer, d)[0]; }, // welt.js fragt das genau einmal: wenn sie wieder dastehen
  anruf: (k, wer, name) => ({ id: A('daheim'), name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: `${name} ${wer.length > 1 ? 'sind' : 'ist'} im Hotel geblieben. ${K.rufname(wer[0])} ${JETZT[wer[0]] || 'macht Urlaub.'} Am Hotel ${wer.length > 1 ? 'sind sie' : `ist ${wer[0] === 'hildegard' || wer[0] === 'ramona' ? 'sie' : 'er'}`} wieder dabei.`, wahl: [
    { text: 'Anrufen', wenn: { einmal: A('anruf') }, wirkung: { einmal: A('anruf'), ruf: { familie: 1 }, laune: 1 }, sagt: wer[0] === 'micha' ? 'Kein Netz. Bei ihm, nicht bei dir. Die Mailbox sagt: „Hinter der Eismaschine.“' : wer[0] === 'hildegard' ? '„Habt ihr was gegessen? Was Richtiges?“ Dann erst: „Hallo.“' : wer[0] === 'viktor' ? '„Ich sitze. Ist was?“ Es ist nichts. Er legt auf.' : wer[0] === 'christian' ? '„Was kostet das drüben? Nein, sag es nicht. In Sats. Doch, sag es.“' : '„Bringt Stadtpläne mit. Die sind umsonst.“' },
    { text: 'Gut so' }] }] }),
  abholung: (wer, name, frei) => ({ id: A('daheim'), name, gesicht: wer[0], ohneMerk: true, rede: [{ sagt: 'Da seid ihr ja wieder.', wahl: [{ text: 'Weiter zusammen', wirkung: frei }] }] }),
};

