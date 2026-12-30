// Park-Welt, Paket „hafenstadt“: Hafenstadt, Leuchtturm, Hafenbecken. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/hafenstadt.md
import leben from '../bild/hafenstadt.js';
import dingbild from '../bild/hafenstadt-dinge.js';
import winterbild from '../bild/hafenstadt-winter.js';
import showbild from '../bild/hafenstadt-show.js';
import turmbild from '../bild/leuchtturm.js';
import salzbild from '../bild/hafenstadt-salz.js';
import * as show from './show.js';
import * as funde from './funde.js';
import * as schatz from './schatz.js';
import * as leute from './leute.js';
import * as markt from './markt.js';
import * as winter from './winter.js';
import * as motive from './motive.js';
import * as klang from './klang.js';
import { H } from './hilfe.js';

const E = (id, name, text, hinweis) => ({ id: H(`e-${id}`), name, text, hinweis }), VOLL = funde.eintraege.length + leute.eintraege.length + 2;
export default {
  id: 'hafenstadt', schichten: [leben, dingbild, winterbild, showbild, turmbild, salzbild],
  figuren: [...leute.figuren, ...markt.figuren, ...winter.figuren, show.zuschauer, ...show.rollis],
  ereignisse: [...show.ereignisse, markt.ereignis, ...winter.ereignisse], aktivitaeten: show.aktivitaeten,
  punkte: [...show.punkte, ...funde.punkte, ...schatz.punkte, ...winter.punkte, ...motive.punkte], orte: klang.orte,
  karten: { ...markt.karten, ...winter.karten }, dinge: { ...markt.dinge, ...schatz.dinge, ...winter.dinge, ...leute.dinge },
  sammlungen: { ...schatz.sammlung, ...motive.sammlung, [funde.BUCH]: { name: 'Hafenbuch', text: 'Was in der Hafenstadt nicht auf dem Plan steht.', eintraege: [
    E('show', 'Der Sturm um halb acht', 'Turm aus, Wasser an, ein Schiff über den Dächern.', 'Abends um 19:30 Uhr am Hafenbecken stehen. Und bleiben.'),
    E('sturm', 'Der ganze Sturm', 'In vier Teilen. Der Kater war Steuermann.', 'Der Kapitän erzählt immer nur ein Stück. Vier Mal wiederkommen.'),
    ...leute.eintraege.map(q => E(...q)), ...funde.eintraege ],
  belohnung: [{ ab: 10, text: 'Zehn Einträge: Die Hafenleute grüßen jetzt zuerst.', wirkung: { ruf: { personal: 6 }, sats: 300 } }, { ab: 20, text: 'Zwanzig Einträge: Euer Name steht im Buch des Hafenmeisters, auf Seite drei.', wirkung: { ruf: { personal: 8 }, sats: 600 } },
    { alle: true, text: `Alle ${VOLL} Einträge: Der Hafen gehört euch. Diesmal wirklich.`, wirkung: { ruf: { personal: 15 }, sats: 2100, tagebuch: 'Das Hafenbuch ist voll. Lene hat uns als Legende in die Karte gezeichnet.' } }] } },
  umwelt: winter.umwelt, sprueche: klang.sprueche,
  on: { minute: k => { winter.minute(k); show.minute(k); klang.minute(k); }, tag: winter.minute },
};
