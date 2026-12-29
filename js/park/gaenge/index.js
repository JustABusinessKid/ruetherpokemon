// Paket gaenge: hinter den Kulissen, 6 m unter dem Park (docs/park/gaenge.md). Zutritt, Streifen, Lifte mit Hubzeit, Brandtore, Kart fahren, Räume, Röntgenblick, Plan-Ebenen
import { hat, wirke } from '../../ibiza/kern.js';
import { parkuhr } from '../simwelt.js';
import schichten from '../bild/gaenge.js';
import { fach, clean } from './stand.js';
import { orte, figuren as streifen, wachen, punkte as tueren, amLeser } from './zutritt.js';
import { punkte as raeume, figuren as leute, karten, aktivitaeten, dinge, sammlungen } from './raeume.js';
import { planEbenen } from './plan.js';
import { R, KARTS, IDS, ZIELE, LIFTE, GEGEND, UNTEN, fahreNach, amLift, hebe, inKart, ladung } from './kart.js';

const ROENTGEN = 'eigentuemer-roentgen';
// ---------- Kart ----------
// Blatt am Kart: einsteigen, und wer drin sitzt, wählt sein Ziel nach Gegend. Danach fährt es
const faehrt = z => ({ text: z.name, wirkung: () => { const heim = z.id === `${UNTEN}.kart-depot` && KARTS[R.id]?.platz; fahreNach(heim || z.p, z.name, heim || null); } });
const drin = k => !!inKart(k.s), imKart = { fahrzeug: IDS };
const wohin = [
  { id: 'an', wenn: imKart, sagt: k => (k.karte !== UNTEN ? 'Oben fahrt ihr von Hand: Boden antippen, Schritttempo.' : `Wohin? Ihr könnt auch einfach den Boden antippen. Ladung ${Math.round(R.akku)} %.`), wahl: [...Object.entries(GEGEND).map(([g, name]) => ({ text: name, wenn: k => drin(k) && k.karte === UNTEN, weiter: g })), { text: 'Schon gut.' }] },
  ...Object.keys(GEGEND).map(g => ({ id: g, nur: true, sagt: `${GEGEND[g]}. Welche Tür?`, wahl: [...ZIELE.filter(z => z.gegend === g).map(faehrt), { text: 'Zurück.', weiter: 'an' }] })),
];
const fahrzeuge = Object.fromEntries(IDS.map(id => [id, { name: KARTS[id].name, karte: UNTEN, at: [KARTS[id].platz[0] - 0.5, KARTS[id].platz[1] - 0.5], auf: 'land', tempo: 1, zeichne: { form: 'keins' }, tun: { rede: { id, name: KARTS[id].name, ohneMerk: true, rede: [
  { wenn: k => fach(k.s).sperre && !drin(k), sagt: 'Kein Schlüssel im Schloss. Herr Radtke im Kart-Depot hat ihn, nach drei Remplern an einem Tag.', wahl: [{ text: 'Zu Herrn Radtke.', wirkung: { reise: `${UNTEN}.kart-depot` } }, { text: 'Zu Fuß.' }] },
  ...wohin.slice(0, 1), { sagt: k => `${KARTS[id].art ? 'Sitz, Lenkrad, zwei Bürsten. Zwölf km/h und hinterher glänzt es.' : 'Sechs Sitze, kein Dach, 45 km/h. Gefahren wird rechts.'} Ladung ${Math.round(ladung(k.s, k.l, id))} %.`, wahl: [{ text: 'Einsteigen.', wirkung: k => { wirke({ steig: id }, k); if (!fach(k.s).fahrschule) { fach(k.s).fahrschule = true; k.antwort = 'Ziel antippen, das Kart hält die Spur. Gas drückt durch, Bremse steht.'; } }, sagt: k => k.antwort || '' }, { text: 'Stehen lassen.' }] }, ...wohin.slice(1)] } } }]));

// ---------- Fahrzeuglift ----------
// Hub in beide Richtungen: acht Sekunden im Schacht, dann erst geht die Tür auf. vorTuer fragt der Rahmen an jeder Tür (js/ibiza/welt.js darfDurch); mit Kart geht es über den Knopf
const liftTuer = ziel => LIFTE.find(l => ziel === `park:${l.oben[0]},${l.oben[1]}` || new RegExp(`^${UNTEN}:`).test(ziel) && Math.hypot(+ziel.split(/[:,]/)[1] - l.unten[0], +ziel.split(/[:,]/)[2] - l.unten[1]) < 4);
function vorTuer(k, { ziel, nochmal }) {
  const l = typeof ziel === 'string' && liftTuer(ziel); if (!l || !nochmal || k.karte !== UNTEN && k.karte !== 'park') return true;
  if (R.durch === ziel) { R.durch = null; return true; } // der Hub ist vorbei
  return !R.hub && !hebe(l, k.karte === UNTEN, () => { R.durch = ziel; nochmal(); }); // ohne laufendes Bild (R.u) gibt es keinen Hub: Dann geht die Tür sofort auf
}
const nachtruhe = k => { const u = parkuhr(k), m = u?.minute ?? k.l.min % 1440; return m < 540 || m >= 1200; }; // Karts fahren oben nur, solange keine Gäste da sind
const stelle = k => { const u = R.u; return u && amLift(k.karte, u.x, u.y); };
const liftKnopf = k => { const l = stelle(k), hinauf = k.karte === UNTEN; if (!l) return; if (hinauf && !nachtruhe(k)) return void wirke({ sagt: 'Oben sind Gäste. Karts fahren nur vor neun und nach acht am Abend hinauf. Zu Fuß geht es immer.' }, k);
  const id = k.s.in; hebe(l, hinauf, () => { R.mit = { id, karte: hinauf ? 'park' : UNTEN, w: Math.PI / 2 }; R.weiter = k0 => wirke({ versetze: { karte: hinauf ? 'park' : UNTEN, at: hinauf ? [l.oben[0], l.oben[1] + 1] : l.unten.map(Math.floor) } }, k0); }); };
const knoepfe = [
  { id: 'gaenge-wohin', name: 'Wohin?', wenn: k => drin(k) && k.karte === UNTEN, wirkung: k => { wirke({ tun: { rede: { ...fahrzeuge[k.s.in].tun.rede } } }, k); } },
  { id: 'gaenge-lift', name: 'Lift', wenn: k => drin(k) && !R.hub && !!stelle(k), wirkung: liftKnopf },
  { id: 'gaenge-roentgen', name: 'Röntgenblick', wenn: k => k.karte === 'park' && !k.s.in && fach(k.s).unten && hat(k.s, 'generalschluessel'), wirkung: k => { const an = k.s.flags[ROENTGEN]; wirke(an ? { flagWeg: ROENTGEN } : { flag: { [ROENTGEN]: true }, ...(k.s.einmal['nie:gaenge-roentgen'] == null && { nie: 'gaenge-roentgen', sagt: 'Durch den Boden gesehen: Gänge, Räume, Rohre und was unten fährt. Rot blinkt, was kaputt ist.' }) }, k); } },
];

export default {
  id: 'gaenge', orte, figuren: [...streifen, ...leute], wachen, punkte: [...tueren, ...raeume], karten, aktivitaeten, dinge, sammlungen, fahrzeuge, knoepfe, schichten, planEbenen, vorTuer, clean,
  on: { ort: amLeser },
};
