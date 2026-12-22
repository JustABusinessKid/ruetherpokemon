// Ibiza-Welt, Paket „gastro“ (Punkte 6, 7, 8, 13, 14, 19, 20): La Sal, Bestellrestaurants, Bars mit eigenen Cocktailkarten, Xtra Time, First und Wine, Nassau und Beachouse, Cocktailkarte, Buffet-Pass.
//   bau.js Baukasten · stand.js Spielstand · gefuehl.js Größen, Zustände, Dinge · buffet.js La Sal, Sa Prunera · bars.js · xtra.js
//   restaurants.js La Doña, Il Palazzo, Portofino, Sa Figuera · first.js First und Wine · clubs.js Strandclubs in Euro. Übergabe: docs/ibiza/gastro.md
import { gilt, wirke, REG } from '../kern.js';
import { BILD, mische } from './bau.js';
import { clean, GERICHT } from './stand.js';
import { groessen, zustaende, umwelt, nacht, sprueche, dinge } from './gefuehl.js';
import buffet from './buffet.js';
import bars from './bars.js';
import xtra, { minute as xtraMinute } from './xtra.js';
import restaurants, { neuerTag } from './restaurants.js';
import first from './first.js';
import clubs, { minute as clubMinute } from './clubs.js';

const { teile, onOrt, ...buffetRest } = buffet;
const inhalt = mische({ groessen, zustaende, umwelt, nacht, sprueche, dinge }, buffetRest, ...teile, bars, xtra, restaurants, first, clubs);
const E = (id, name, hinweis, bild) => ({ id: `gastro-${id}`, name, text: hinweis, hinweis, bild: BILD + bild });
const entdeckt = id => ({ gesammelt: { [id]: 1 } }); // steht im Album, sobald der erste Eintrag da ist

const sammlungen = {
  'gastro-cocktails': { name: 'Cocktailkarte', text: 'Jeder Drink jeder Bar, einmal. Wasser zählt auch. Das ist ein Hinweis.', bild: `${BILD}g-schirm`, wenn: entdeckt('gastro-cocktails'), eintraege: [], belohnung: [
    { ab: 5, text: 'Fünf Drinks: ein Schirmchen', wirkung: { gib: { 'gastro-schirmchen': 1 } } }, { ab: 15, text: 'Fünfzehn: 500 Sats Deckelgeld', wirkung: { sats: 500 } }, { ab: 30, text: 'Dreißig: Das Personal kennt dich (Ruf +8)', wirkung: { ruf: { personal: 8 } } },
    { ab: 50, text: 'Fünfzig: goldenes Bändchen, wegen Umsatz', wirkung: { band: 'gold', tagebuch: 'Goldenes Bändchen. Begründung laut Rezeption: „Durst“.' } }, { ab: 75, text: 'Fünfundsiebzig: 3.000 Sats', wirkung: { sats: 3000 } }, { alle: true, text: 'Alle: 10.000 Sats und eine Leberspende in Aussicht', wirkung: { sats: 10000, laune: 40, tagebuch: 'Die komplette Cocktailkarte der Anlage. Es gibt keinen Pokal. Es gibt Wasser.' } }] },
  'gastro-hausrunde': { name: 'Hausrunden', text: 'Die ganze Karte einer Bar geschafft. Danach geht dort der Erste am Tag aufs Haus.', bild: `${BILD}g-krug`, wenn: entdeckt('gastro-hausrunde'), eintraege: [
    E('runde-salinas', 'Ramóns Nicken', 'Alles auf der Karte der Salinas Lobby Bar.', 'g-tumbler'), E('runde-piacere', 'Chiaras halbes Lächeln', 'Alles im Piacere.', 'g-tasse'), E('runde-bossa', 'Applaus von der Bossa', 'Alles an der Bossa.', 'g-eimer'), E('runde-shake', 'Neun Mixer', 'Alles bei Shake It!.', 'g-shake'), E('runde-olivera', 'Das zwanzigste Kraut', 'Alles bei Olivera.', 'g-gruen'), E('runde-toni', 'Tonis Aufkleber', 'Alles in Toni Go\'s Shack.', 'e-eis'),
    E('runde-savina', 'Das Passwort', 'Alles in der Savina.', 'g-blau'), E('runde-gavina', 'Der kleine Vorhang', 'Alles in der Gavina.', 'g-lila'), E('runde-grenze', 'Beide Botschaften', 'Alles an der Bar von La Doña und Il Palazzo.', 'g-shot'), E('runde-xtra', 'Fangesang', 'Alles im Xtra Time.', 'g-bier'), E('runde-wine', 'Aurelios Sie', 'Alles im Wine.', 'g-wein'), E('runde-nassau', 'Die verbrannte Summe', 'Alles an der Bar vom Nassau.', 'g-martini'), E('runde-tanit', 'Dein getrommelter Name', 'Alles am Nassau Tanit.', 'g-rot'), E('runde-beachouse', 'Der Tempel', 'Alles im Beachouse.', 'g-orange')],
    belohnung: [{ ab: 1, text: 'Erste Hausrunde: 300 Sats', wirkung: { sats: 300 } }, { ab: 5, text: 'Fünf Bars: 2.000 Sats', wirkung: { sats: 2000 } }, { alle: true, text: 'Alle Bars: 8.000 Sats', wirkung: { sats: 8000, ruf: { personal: 20 } } }] },
  'gastro-speisen': { name: 'Speisekarte', text: 'Alles, was es in der Anlage zu essen und am Tisch zu trinken gibt.', bild: `${BILD}e-teller`, wenn: entdeckt('gastro-speisen'), eintraege: [...GERICHT.values()].map(p => ({ id: p.id, name: p.name, text: p.text, bild: p.bild, hinweis: 'Vom Buffet.', von: 'buffet' })), belohnung: [
    { ab: 10, text: 'Zehn Gerichte: 300 Sats', wirkung: { sats: 300 } }, { ab: 40, text: 'Vierzig: Feinschmecker, überall schneller bedient', wirkung: { flag: { 'gastro-feinschmecker': true }, tagebuch: 'Vierzig Gerichte. Die Küche sagt jetzt „Chef“ zu mir.' } }, { ab: 100, text: 'Hundert: 4.000 Sats', wirkung: { sats: 4000 } }, { alle: true, text: 'Alles gegessen: 12.000 Sats', wirkung: { sats: 12000, tagebuch: 'Alles gegessen, was diese Anlage hat. Alles.' } }] },
  'gastro-buffet': { name: 'Buffet-Pass', text: 'Jedes Restaurant einmal. Gestempelt wird, was auf dem Teller war.', bild: `${BILD}d-goldgabel`, wenn: entdeckt('gastro-buffet'), eintraege: [
    E('pass-la-sal-frueh', 'La Sal, Frühstück', 'Zwischen sieben und halb elf vom Teller essen.', 'e-fruehstueck'), E('pass-la-sal-mittag', 'La Sal, Mittag', 'Zwischen eins und drei vom Teller essen.', 'e-paella'), E('pass-la-sal-abend', 'La Sal, Abend', 'Ab halb sieben, mit langer Hose.', 'e-steak'), E('pass-la-sal-thema', 'La Sal, Themenabend', 'Abends, wenn ein Themenabend läuft.', 'e-dessert'), E('pass-sa-prunera', 'Sa Prunera', 'Am Tisch essen, was von der Insel kommt.', 'e-pasta'),
    E('pass-xtra-time', 'Xtra Time, Küche', 'Fan-Teller, Flügel, Burger oder Fisch.', 'e-burger'), E('pass-portofino', 'Portofino', 'Ein Hauptgang am Strand.', 'e-fisch'), E('pass-sa-figuera', 'Sa Figuera', 'Ein Hauptgang unterm Feigenbaum.', 'e-tapas'), E('pass-la-dona', 'La Doña', 'Ein Hauptgang. Vorher einen Tisch besorgen.', 'e-taco'), E('pass-il-palazzo', 'Il Palazzo', 'Ein Hauptgang. Tisch und lange Hose.', 'e-pizza'),
    E('pass-first', 'First', 'Ein Hauptgang. Mit Gold oder mit einer Idee.', 'e-gross'), E('pass-nassau', 'Nassau Beach Club', 'Ein Hauptgang in Euro.', 'e-steak'), E('pass-sushi', 'Sushi-Bar im Nassau', 'Eine Rolle, ein Boot oder zwei Nigiri.', 'e-sushi'), E('pass-nassau-tanit', 'Nassau Tanit', 'Ein Hauptgang am kleinen Nassau.', 'e-hummer'), E('pass-beachouse', 'Beachouse', 'Ein Hauptgang mit gutem Gewissen.', 'e-bowl')],
    belohnung: [{ ab: 3, text: 'Drei Stempel: 400 Sats', wirkung: { sats: 400 } }, { ab: 7, text: 'Sieben: drei Dosenbier und Ruf', wirkung: { gib: { dosenbier: 3 }, ruf: { personal: 5 } } }, { ab: 11, text: 'Elf: goldenes Bändchen ehrenhalber', wirkung: { band: 'gold' } }, { alle: true, text: 'Voller Pass: die Goldene Gabel und 6.000 Sats', wirkung: { sats: 6000, gib: { 'gastro-goldgabel': 1 }, laune: 30, tagebuch: 'Buffet-Pass voll. Hildegard hat die Goldene Gabel poliert.' } }] },
};

// Ganze Karte einer Bar getrunken: einmal Belohnung (abschluss: [{ karte, flag, wirkung }] in den Bar-Dateien)
function abschluesse(k) {
  for (const A of inhalt.abschluss) if (!k.s.flags[A.flag] && gilt({ gesammelt: { 'gastro-cocktails': REG.karten.get(A.karte).posten.filter(p => !p.ohneEintrag).map(p => p.id) } }, k)) wirke(A.wirkung, k);
}

export default {
  id: 'gastro', ...inhalt, sammlungen, clean,
  on: { tag: neuerTag, ort: onOrt, minute(k) { xtraMinute(k); clubMinute(k); abschluesse(k); } },
};
