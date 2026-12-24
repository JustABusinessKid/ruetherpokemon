// Ibiza-Welt, Paket „gaeste“ (Punkte 2, 3, 26): Engländer und übrige Gäste, Personal mit Runde und Schicht, Animation mit Stempelkarte.
// bau.js: Baukasten (Plan mit Sprüchen → Tagesablauf und Gespräch) · englaender.js, urlauber.js: Punkt 2 · personal.js: Punkt 3 ·
// programm.js, spiele.js, animation.js: Punkt 26 · sport.js: Partien auf den Sportplätzen (gemalt in ../bild/sport.js). Übergabe: docs/ibiza/gaeste.md. Jede Kennung beginnt mit „gaeste-“.
import * as englaender from './englaender.js';
import * as urlauber from './urlauber.js';
import * as personal from './personal.js';
import * as animation from './animation.js';
import * as sport from './sport.js';

export default {
  id: 'gaeste',
  anhang: personal.anhang,
  figuren: [...englaender.figuren, ...urlauber.figuren, ...personal.figuren, ...animation.figuren, ...sport.figuren],
  orte: animation.orte, punkte: [...animation.punkte, ...sport.punkte], karten: animation.karten, dinge: animation.dinge, sammlungen: animation.sammlungen,
  zustaende: { ...urlauber.zustaende, ...animation.zustaende }, umwelt: englaender.umwelt, nacht: [...englaender.nacht, ...personal.nacht, ...animation.nacht, ...sport.nacht], sprueche: animation.sprueche,
  aktivitaeten: { ...englaender.aktivitaeten, ...urlauber.aktivitaeten, ...animation.aktivitaeten, ...sport.aktivitaeten },
  ereignisse: animation.ereignisse, ansagen: animation.ansagen, schlangen: urlauber.schlangen, wachen: personal.wachen,
  on: { minute: k => { animation.on.minute(k); sport.minute(k); } },
};
