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
import k_park_zentrale from './park-zentrale.gen.js';
import k_park_zentrale_og1 from './park-zentrale-og1.gen.js';
import k_park_zentrale_og2 from './park-zentrale-og2.gen.js';
import k_park_kantine from './park-kantine.gen.js';
import k_park_werkstatt from './park-werkstatt.gen.js';
import k_park_sanitaet from './park-sanitaet.gen.js';
import k_park_lager from './park-lager.gen.js';
import k_park_energie from './park-energie.gen.js';
import k_park_wc from './park-wc.gen.js';
import k_park_lounge from './park-lounge.gen.js';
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
  'park-zentrale': k_park_zentrale,
  'park-zentrale-og1': k_park_zentrale_og1,
  'park-zentrale-og2': k_park_zentrale_og2,
  'park-kantine': k_park_kantine,
  'park-werkstatt': k_park_werkstatt,
  'park-sanitaet': k_park_sanitaet,
  'park-lager': k_park_lager,
  'park-energie': k_park_energie,
  'park-wc': k_park_wc,
  'park-lounge': k_park_lounge,
};
