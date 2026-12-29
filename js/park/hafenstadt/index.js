// Park-Welt, Paket „hafenstadt“: Hafenstadt, Leuchtturm, Hafenbecken. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/hafenstadt.md
import leben from '../bild/hafenstadt.js';
import showbild from '../bild/hafenstadt-show.js';
import * as show from './show.js';
import * as leute from './leute.js';
import { H } from './hilfe.js';

const E = (id, name, text, hinweis, mehr) => ({ id: H(`e-${id}`), name, text, hinweis, ...mehr });
export default {
  id: 'hafenstadt', schichten: [leben, showbild],
  figuren: [...leute.figuren, show.zuschauer], ereignisse: show.ereignisse, aktivitaeten: show.aktivitaeten, punkte: show.punkte,
  sammlungen: { [H('entdeckungen')]: { name: 'Hafenbuch', text: 'Was in der Hafenstadt nicht auf dem Plan steht.', eintraege: [
    E('show', 'Der Sturm um halb acht', 'Turm aus, Wasser an, ein Schiff über den Dächern.', 'Abends um 19:30 Uhr am Hafenbecken stehen. Und bleiben.'),
    E('sturm', 'Der ganze Sturm', 'In vier Teilen. Der Kater war Steuermann.', 'Der Kapitän erzählt immer nur ein Stück. Vier Mal wiederkommen.') ] } },
  on: { minute: show.minute },
};
