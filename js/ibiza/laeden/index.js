// Ibiza-Welt, Paket „laeden“ (Runde vom 26.12.2026): Läden, Stände, Souvenirs in Ibiza-Stadt. Alles hier ist erfunden: Namen, Händler, Preise, Sortimente, der große Laden.
// daten.js Ware und Läden · stand.js eigener Teil im Spielstand · handel.js Händler, Karten, Feilschen, Stehlen, fliegende Händler und Streife · gross.js der große
// Souvenirladen von innen · nutzen.js verschenken, ins Zimmer stellen, Micha, Nachgemachtes als echt · suche.js Hildegards Eidechse („Man hört“).
// Übergabe: docs/ibiza/laeden.md
import { WAREN, S } from './daten.js';
import { clean, neuerTag } from './stand.js';
import handel, { D, minute } from './handel.js';
import gross from './gross.js';
import nutzen, { morgen, aufkleber } from './nutzen.js';
import { gehoert, beginne } from './suche.js';

const TEILE = [handel, gross, nutzen], alle = key => TEILE.flatMap(t => t[key] || []), zusammen = key => Object.assign({}, ...TEILE.map(t => t[key] || {}));
const dinge = zusammen('dinge');
dinge[D('aufkleber')] = { ...dinge[D('aufkleber')], benutzen: aufkleber };
// Belohnung der Sammlung: steht im Zimmer und macht Eindruck
dinge['laeden-pokal'] = { name: 'Goldene Eidechse', text: 'Vom Verband der Händler von La Marina. Für besondere Verdienste um den Umsatz.', bild: 'ibiza-welt/laeden/pokal', tags: ['souvenir'], p: 3000, g: 'metall', zimmer: { laune: 4 }, micha: 1 };
WAREN.pokal = dinge['laeden-pokal'];
const sammlungen = { [S]: { name: 'Souvenirs', text: 'Alles, was man aus Ibiza-Stadt mitbringen kann. Gekauft oder anders.',
  eintraege: Object.keys(WAREN).filter(id => id !== 'pokal').map(id => ({ id: D(id), name: WAREN[id].name, text: WAREN[id].text, bild: WAREN[id].bild, hinweis: WAREN[id].fake ? 'Liegt auf einer Decke.' : WAREN[id].albern ? 'Braucht kein Mensch. Gibt es in der Stadt.' : 'In den Läden von Ibiza-Stadt.', geheim: id === 'eidechse-recht' || id === 'aufkleber' })),
  belohnung: [{ ab: 8, text: 'Souvenirs: acht Stück. Die Händler grüßen.', wirkung: { sats: 400, laune: 4 } },
    { ab: 20, text: 'Souvenirs: zwanzig Stück. Ab jetzt überall fünf Prozent für Kenner.', wirkung: { flag: { 'laeden-kenner': true }, tagebuch: 'In der Stadt als Kenner bekannt. Oder als Opfer mit Niveau.' } },
    { ab: 45, text: 'Souvenirs: fünfundvierzig Stück. Paquita weint ein bisschen.', wirkung: { sats: 2500, ruf: { familie: 2 } } },
    { alle: true, text: 'Alle Souvenirs. Der Verband der Händler überreicht die Goldene Eidechse.', wirkung: { gib: { 'laeden-pokal': 1 }, sats: 5000, tagebuch: 'Jedes Souvenir der Stadt besessen. Es gibt dafür einen Preis. Es ist ein Souvenir.' } }] } };

export default {
  id: 'laeden', clean, gehoert,
  figuren: alle('figuren'), punkte: alle('punkte'), ereignisse: alle('ereignisse'), anhang: alle('anhang'), sprueche: alle('sprueche'),
  orte: zusammen('orte'), karten: zusammen('karten'), dinge, sammlungen,
  on: {
    tag(k) { neuerTag(k); morgen(k); },
    minute,
    ort(k, ort) { if (String(ort).startsWith('stadt')) beginne(k); },
  },
};
