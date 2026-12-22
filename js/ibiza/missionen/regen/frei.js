// Flut in der freien Welt: Bei Hochwasser läuft die Lobby voll, wie in „Land unter“ (dieselben Höhen, derselbe zerlegte Raum), nur ohne Mission.
// js/app.js legt diese Felder auf die Innenkarte der Welt; gerechnet und gezeichnet wird in js/quest/view.js (mission.flutWelt, siehe js/quest/flut.js).
// Begehbar bleibt alles, man watet. Der Pegel hängt am Pegel draußen: Es kommt erst herein, wenn das Wasser draußen hoch steht, und läuft mit ihm ab.
import { INNEN } from './innen.gen.js';
import { FLUT } from './land-unter.js';

export const FREI = { 'lobby-palace': { bake: INNEN['lobby-palace'], flutWelt: { hoehe: FLUT.hoehe, ab: 0.2, mal: 0.62 } } };
