// v18: Event-Missionen. ADVENT_MISSIONS = die 24 Türchen (id = DOORS[i].id aus js/advent.js), XMAS_MISSIONS = „heiligabend“ und
// „stillenacht“. Gleiche Datenform wie MISSIONS in missions.js; je Schauplatz eine Datei unter js/quest/advent/.
import markt from './advent/markt.js';
import haus from './advent/haus.js';
import bank from './advent/bank.js';
import lager from './advent/lager.js';
import bruch from './advent/bruch.js';
import keller from './advent/keller.js';
import pcsale from './advent/pcsale.js';
import mosel from './advent/mosel.js';
import schule from './advent/schule.js';
import xmas from './advent/xmas.js';
import silvester from './advent/silvester.js';
import { KRAEMER_MISSIONS } from './kraemer-missions.js';

export const ADVENT_MISSIONS = [...markt, ...haus, ...bank, ...lager, ...bruch, ...keller, ...pcsale, ...mosel, ...schule];
export const XMAS_MISSIONS = xmas;
export const NEWYEAR_MISSIONS = silvester; // v19: moon, kieser-neujahr
export { KRAEMER_MISSIONS }; // Termin mit Krämers: vier große Solo-Missionen und das Finale (js/kraemer.js schaltet sie frei)
export const EVENT_BY_ID = Object.fromEntries([...ADVENT_MISSIONS, ...XMAS_MISSIONS, ...NEWYEAR_MISSIONS, ...KRAEMER_MISSIONS].map(m => [m.id, m]));
