// Zusatzkarten der Ibiza-Welt: Karten außerhalb von js/quest/ibiza.js (Ibiza-Stadt, Dach, Tunnel, Meer, einzelne Räume). Je Karte eine Datei
// js/quest/karten/<id>.gen.js (Missionsobjekt wie ein Eintrag in INTERIORS, dazu welt: { frei, massstab, name, hin, zurueck, tuer }) und hier genau
// eine Importzeile und eine Eintragszeile. Geschrieben von tools/ibiza/zusatz.py (docs/ibiza-welt.md „Zusatzkarten: so geht es“), nicht von Hand.

import k_stadt from './stadt.gen.js';
import k_stadt_club from './stadt-club.gen.js';
import k_stadt_kathedrale from './stadt-kathedrale.gen.js';
import k_stadt_laden from './stadt-laden.gen.js';
import k_stadt_lokal from './stadt-lokal.gen.js';
import k_stadt_museum from './stadt-museum.gen.js';
import k_stadt_yacht from './stadt-yacht.gen.js';
import k_dach from './dach.gen.js';
import k_hinterzimmer from './hinterzimmer.gen.js';
import k_meer from './meer.gen.js';
import k_tunnel from './tunnel.gen.js';
import k_park_u_maschinenkammer from './park-u-maschinenkammer.gen.js';
import k_park_u_dschungelversteck from './park-u-dschungelversteck.gen.js';
import k_park_u_unterwasserkapsel from './park-u-unterwasserkapsel.gen.js';
import k_park_u_wasserfall from './park-u-wasserfall.gen.js';
import k_park_u_herz_der_pyramide from './park-u-herz-der-pyramide.gen.js';
import k_park_u_untergrundgrotte from './park-u-untergrundgrotte.gen.js';
import k_park_u_kanalgrotte from './park-u-kanalgrotte.gen.js';
import k_park_u_wurzelhoehle from './park-u-wurzelhoehle.gen.js';
import k_park_u_wasserfallgrotte from './park-u-wasserfallgrotte.gen.js';
import k_park_u_grabkammer from './park-u-grabkammer.gen.js';
import k_park_u_eishoehle from './park-u-eishoehle.gen.js';
import k_park_u_reserve_1 from './park-u-reserve-1.gen.js';
import k_park_u_reserve_2 from './park-u-reserve-2.gen.js';
export const KARTEN = {
  'stadt': k_stadt,
  'stadt-club': k_stadt_club,
  'stadt-kathedrale': k_stadt_kathedrale,
  'stadt-laden': k_stadt_laden,
  'stadt-lokal': k_stadt_lokal,
  'stadt-museum': k_stadt_museum,
  'stadt-yacht': k_stadt_yacht,
  'dach': k_dach,
  'hinterzimmer': k_hinterzimmer,
  'meer': k_meer,
  'tunnel': k_tunnel,
  'park-u-maschinenkammer': k_park_u_maschinenkammer,
  'park-u-dschungelversteck': k_park_u_dschungelversteck,
  'park-u-unterwasserkapsel': k_park_u_unterwasserkapsel,
  'park-u-wasserfall': k_park_u_wasserfall,
  'park-u-herz-der-pyramide': k_park_u_herz_der_pyramide,
  'park-u-untergrundgrotte': k_park_u_untergrundgrotte,
  'park-u-kanalgrotte': k_park_u_kanalgrotte,
  'park-u-wurzelhoehle': k_park_u_wurzelhoehle,
  'park-u-wasserfallgrotte': k_park_u_wasserfallgrotte,
  'park-u-grabkammer': k_park_u_grabkammer,
  'park-u-eishoehle': k_park_u_eishoehle,
  'park-u-reserve-1': k_park_u_reserve_1,
  'park-u-reserve-2': k_park_u_reserve_2,
};
