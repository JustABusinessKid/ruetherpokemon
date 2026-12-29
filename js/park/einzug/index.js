// Park-Welt, Paket „einzug“: Auftakt am 1.2., erste Stunde, Finale am 28.2. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/einzug.md
// schritt.js = der rote Faden · familie.js = wer von der Familie wo dabeisteht · auftakt.js = Los bis Festakt · stunde.js = Suite, Herr Klemm am Leitstand, erste Fahrt, erste Entscheidung · finale.js = Bilanz und Schlüssel · tor.js = Bildschicht
import { FIN, aktuell, geh, pflege, schritt, stunde, szeneAn, taufe } from './schritt.js';
import * as A from './auftakt.js';
import { figuren as familie } from './familie.js';
import * as H from './stunde.js';
import * as E from './finale.js';
import tor from './tor.js';

export default {
  id: 'einzug',
  anreise: A.anreise,
  figuren: [...A.figuren, ...familie, ...H.figuren, ...E.figuren],
  ereignisse: A.ereignisse,
  dinge: { ...A.dinge, ...E.dinge },
  punkte: [...A.punkte, ...H.punkte],
  schichten: [tor],
  // Der nächste Schritt steht immer oben im Bild; beim Laufen verschwindet er nicht, das Ziel bleibt lesbar
  knoepfe: [{ id: 'einzug-weiter', name: k => `Weiter: ${aktuell(k)?.name ?? ''}`, wenn: k => !!aktuell(k) && !H.unterwegs(k), ort: k => aktuell(k)?.ort, wirkung: k => { if (!H.nachFahrt(k)) geh(k); } }],
  gehoert: k => { const q = aktuell(k); return q ? [{ id: 'einzug-schritt', jetzt: true, text: schritt(k) ? `Ankunft, ${schritt(k)} von 8: ${q.name}` : k.s.flags[FIN] ? q.name : `Erste Stunde, ${stunde(k)} von 4: ${q.name}`, ort: q.ort }] : E.reif(k) ? [{ id: 'einzug-finale', text: 'Heute übergibt die alte Direktion den Park, am Stahltor', ort: 'park.tor' }] : E.bald(k) ? [{ id: 'einzug-bald', text: 'Am 28. Februar kommt die alte Direktion zurück und will die Bilanz hören. Wer nicht so lange warten will, sagt Herrn Klemm Bescheid oder drückt im Leitstand auf „Park und Tag“', ort: 'park.tor' }] : []; },
  vorlauf: k => { taufe(k); A.nachholen(k); return false; }, // vor dem Betreten: Der Name hängt am Spielstand; ein Stand von vor diesem Paket bekommt den Auftakt nach
  on: {
    ort: k => { if (schritt(k) || k.karte === 'park-lounge') pflege(k); else szeneAn(k); H.nachFahrt(k); },
    minute: k => { pflege(k); E.minute(k); H.nachFahrt(k); },
    tag: k => { H.morgen(k); E.morgen(k); },
  },
};
