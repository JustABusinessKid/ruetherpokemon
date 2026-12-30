// Paket „maschinen“, die zwei Tafeln am Verteilerplatz: links der gedruckte Plan (führt mit der goldenen Spur in jede Welt), rechts die Leuchttafel. Sie zeigt dieselben Wartezeiten
// wie die Park-App (parkapp/daten.js); die Zeilen malt ../bild/maschinen.js über das Standbild der Karte.
import { M, finde, hin, parkname } from './hilfe.js';
import { BAHNEN, WELTEN, bahnLage, parkzeiten, stufe, uhr } from '../parkapp/daten.js';
import { imAmt } from '../simwelt.js';

export const PLAN = [286, 371], TAFEL = [286, 375], SEITE = 5, WECHSEL = 7000; // fünf Bahnen je Seite, alle sieben Sekunden die nächsten
// So heißen die Bahnen auf der Leuchttafel: Mehr als elf Buchstaben passen nicht in die Zeile
const TAFELNAME = { dive: 'Sturz', mlc: 'Volldampf', turm: 'Leuchtturm', rafting: 'Sturmbucht', grotte: 'Grotte', rundfahrt: 'Rundfahrt', inka: 'Inka', familie: 'Familie', schweber: 'Schweber', grabkammern: 'Grabkammern', wildwasser: 'Wildwasser', flug: 'Arktisflug', eis: 'Durchs Eis', nordlicht: 'Nordlicht' };
/** Alle Bahnen in fester Reihenfolge → [{ id, name, kurz (Name auf der Tafel), haus, welt, min (null = zu), grund }] */
export const zeiten = k => BAHNEN.map(b => { const l = bahnLage(k, b); return { id: b.id, name: b.name, kurz: TAFELNAME[b.id], haus: b.haus[0], welt: b.welt, min: l.offen ? Math.round(l.min ?? 0) : null, grund: l.grund }; });
export const ampel = min => (min == null ? 'zu' : stufe(min));
const kurz = l => l.filter(b => b.min != null).sort((a, b) => a.min - b.min), minuten = n => (n < 2 ? 'keine Wartezeit' : `${n} Minuten`);
const kuerzeste = (k, welt = null) => kurz(zeiten(k)).find(b => !welt || b.welt === welt);
const zurKuerzesten = (was, welt) => ({ text: k => { const b = kuerzeste(k, welt); return `${was}: ${b.name}, ${minuten(b.min)}`; }, wenn: k => !!kuerzeste(k, welt), wirkung: k => { const b = kuerzeste(k, welt), ort = `park.${b.haus}`; k.s.flags['ziel-ort'] = ort; if (!k.s.kennt.includes(ort)) k.s.kennt.push(ort); }, sagt: 'Den goldenen Spuren nach.' });

// Alle vierzehn, nach Welten, mit vollem Namen: wie auf der Tafel, nur ohne sieben Sekunden zu warten
const alle = k => { const l = zeiten(k); return Object.keys(WELTEN).filter(w => l.some(b => b.welt === w)).map(w => `${WELTEN[w][0]}: ${l.filter(b => b.welt === w).map(b => `${b.name} ${b.min ?? 'zu'}`).join(', ')}.`).join(' '); };

export default {
  punkte: [
    { id: M('parkplan'), karte: 'park', at: PLAN, name: 'Gedruckter Plan', zeichen: 'lupe', rede: [{
      sagt: k => `${parkname(k) === 'Rütherland' ? 'Über „Imaginelane“ klebt ein Streifen: „Rütherland“. Schief, aber fest.' : 'Vier Welten auf Blech, in Kupfer gerahmt.'} Ein roter Punkt: „Ihr steht hier.“ Jemand hat „noch“ dahintergeschrieben.`,
      wahl: [hin('park.kesselplatz', 'Zum Kesselplatz'), hin('park.hafenbecken', 'In die Hafenstadt'), hin('park.tempelplatz', 'In den Dschungel'), hin('park.dorfplatz', 'In die Polarwelt'), hin('park.wc-ma4', 'Zur nächsten Toilette'),
        { text: 'Den roten Punkt abkratzen', wirkung: [{ wirkung: finde('punkt') }, { wirkung: { laune: 2 } }], sagt: 'Darunter ist noch ein roter Punkt. Ihr steht immer noch hier.' }] }] },
    { id: M('wartetafel'), karte: 'park', at: TAFEL, name: 'Leuchttafel', zeichen: 'lupe', rede: [
      { wenn: k => !kuerzeste(k), sagt: k => { const [auf, zu] = parkzeiten(k); return k.l.min >= auf && k.l.min < zu ? 'Vierzehnmal „zu“. Die Tafel sieht aus, als täte es ihr leid.' : `Vierzehnmal „zu“. Offen ist von ${uhr(auf)} bis ${uhr(zu)} Uhr. Die Tafel leuchtet trotzdem.`; }, wahl: [{ text: 'Gut' }] },
      { sagt: k => { const l = zeiten(k), z = l.filter(b => b.min == null), a = kurz(l), n = a.at(-1); return `Vierzehn Bahnen, ${z.length ? `${z.length === 1 ? 'eine steht' : `${z.length} stehen`}: ${z.slice(0, 2).map(b => b.name).join(', ')}${z.length > 2 ? ' und mehr' : ''}.` : 'alle fahren.'} Am längsten: ${n.name}, ${minuten(n.min)}. Dieselben Zahlen wie in der App, nur größer.`; },
        wahl: [zurKuerzesten('Am kürzesten'), zurKuerzesten('Hier bei den Maschinen', 'maschinen'), { text: 'Alle vierzehn lesen', sagt: k => `Angaben in Minuten. ${alle(k)}` }, { text: 'Alle in der Park-App', wenn: imAmt, wirkung: { blatt: { id: 'parkapp-app', seite: 'zeiten' } } }, { text: 'Weiter' }] }] },
  ],
};
