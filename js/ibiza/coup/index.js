// Ibiza-Welt, Paket „coup“: der große Coup. Ein Einbruch über mehrere Urlaubstage in den Tresor der Direktion. Bausteine und Kennungen: docs/ibiza/coup.md
// hilfen.js Kennungen, Stand, wer ist wann wo · plan.js Anstoß, Bierdeckel, Vorbereitung · rollen.js wer macht was · nacht.js die Nacht und der Speiseaufzug ·
// nachspiel.js Beute, Gerede, zweite Beute
import { clean } from './hilfen.js';
import * as Plan from './plan.js';
import { rollenAnhang, posten } from './rollen.js';
import * as Nacht from './nacht.js';
import * as Danach from './nachspiel.js';

export default { id: 'coup', clean,
  figuren: posten.figuren, ereignisse: posten.ereignisse, orte: Nacht.orte, zustaende: Nacht.zustaende, wachen: Nacht.wachen,
  punkte: [...Plan.punkte, ...Nacht.punkte, ...Danach.punkte], dinge: { ...Plan.dinge, ...Danach.dinge }, anhang: [...Plan.anhang, ...rollenAnhang, ...Danach.anhang], gehoert: Plan.gehoert,
  on: {
    minute: k => { Plan.pruefe(k); Nacht.minute(k); }, tag: k => { Nacht.minute(k); Danach.tag(k); },
    ort: (k, o) => { if (o === 'personal.direktion') Nacht.inDerDirektion(k); Nacht.raus(k); },
    entkommen: (k, { grund }) => { Nacht.nachJagd(k); Danach.entkommen2(k, grund); }, gefasst: k => { Nacht.gefasst(k); Danach.gefasst2(k); },
  } };
