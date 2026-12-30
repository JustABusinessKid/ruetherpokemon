// Park-Welt, Paket „kueche“: alle siebzehn Gastronomiebetriebe aus Detailbuch D, die mobilen Stände, der Eigentümerzettel.
// Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/kueche.md. Was in einem Lokal steht, beschreibt lokale/*.js; bau.js macht daraus Orte, Karten, Punkte, Personal.
import { sammle, wirke, REG } from '../../ibiza/kern.js';
import { lokal, engpaesse } from './bau.js';
import { on as zettelOn, stand, cleanZettel, schreibeAn, nachgereicht, QUITTEK, DING, BERICHT } from './zettel.js';
import { mitAbholung, takt, serviert } from './vor.js';
import { zustaende, nachher } from './gefuehl.js';
import bild from '../bild/kueche.js';
import maschinen, { lounge } from './lokale/maschinen.js';
import hafen, { extra as hafenExtra } from './lokale/hafen.js';
import dschungel, { extra as dschungelExtra } from './lokale/dschungel.js';
import polar from './lokale/polar.js';

export const LOKALE = [...maschinen, ...hafen, ...dschungel, ...polar].map(mitAbholung); // die Park-App liest hier Speisen, Zeiten und Plätze
const vorTakt = takt(LOKALE), EXTRA = [hafenExtra, dschungelExtra], bau = [...LOKALE, lounge].map(lokal), alle = f => bau.flatMap(b => b[f]), einer = f => Object.assign({}, ...[...bau, ...EXTRA].map(b => b[f]));
const LEIHGABEN = { 'kueche-leihsakko': 40, 'polar-umhang': 25 }; // was über Nacht nicht zurückkommt, kostet am Morgen so viel Euro
const stempelVon = Object.fromEntries(LOKALE.flatMap(l => [l.id, `${l.id}-mobil`].map(x => [`kueche-${x}`, `kueche-st-${l.id}`])));

export default {
  id: 'kueche',
  zustaende, engpaesse, schichten: [bild],
  orte: einer('orte'), karten: einer('karten'), punkte: alle('punkte'),
  figuren: [QUITTEK, ...alle('figuren')], anhang: [...alle('anhang'), BERICHT],
  wachen: EXTRA.flatMap(x => x.wachen || []),
  dinge: { ...DING, ...einer('dinge'),
    'kueche-loesche': { name: 'Tüte Lösche', bild: 'park/kueche/tuete-krokant', stapel: 3, text: 'Gebrannte Mandeln in Kohleoptik. Vertreibt die Zeit in jeder Schlange.', benutzen: { text: 'Naschen', wirkung: { satt: 5, laune: 4, nimm: 'kueche-loesche' }, sagt: 'Knackt. Der vor euch dreht sich um und hätte gern eine.' } },
    'kueche-tuete': { name: 'Tüte aus der Küche', bild: 'park/kueche/tuete-papier', stapel: 9, text: 'Vorbestellt, abgeholt, noch warm. Ungefähr.', benutzen: { text: 'Essen', wirkung: { satt: 30, laune: 4, nimm: 'kueche-tuete' }, sagt: 'Schmeckt auch im Stehen.' } },
    'kueche-haube': { name: 'Kochmütze', bild: 'park/kueche/haube', platz: 'kopf', tags: ['peinlich', 'kueche'], zeichne: { bild: 'park/kueche/haube' }, stapel: 5, text: 'Zehn Küchen, zehn Stempel. In keiner habt ihr etwas gekocht.' },
  },
  sammlungen: [{ id: 'kueche-stempel', name: 'Durch alle Küchen', text: 'Ein Stempel für jedes Lokal, in dem ihr gegessen oder getrunken habt.', bild: 'park/kueche/zettel',
    eintraege: LOKALE.map(l => ({ id: `kueche-st-${l.id}`, name: l.name, text: l.text, bild: l.posten[0].bild, von: `kueche-${l.id}` })),
    belohnung: [{ ab: 5, text: 'Fünf Lokale: Man kennt euch', wirkung: { ruf: { kueche: 8 }, laune: 5 } }, { ab: 10, text: 'Zehn Lokale: eine Kochmütze', wirkung: { gib: 'kueche-haube' } }, { alle: true, text: 'Alle siebzehn', wirkung: { ruf: { kueche: 20 }, laune: 15, tagebuch: 'In jedem Lokal des Parks gegessen. Der Gürtel hat ein neues Loch.' } }] },
    { id: 'kueche-barkarte', name: 'Barkarte des Hafenhotels', text: 'Einmal alles. Nicht an einem Abend.', eintraege: [], belohnung: [{ alle: true, text: 'Die ganze Karte', wirkung: { ruf: { hotel: 8 }, sats: 800 } }] }],
  rufworte: { kueche: { name: 'In den Küchen', stufen: [[30, 'Stammtisch auf Lebenszeit'], [15, 'gern gesehen'], [5, 'bekannt'], [-4, 'neu hier'], [-50, 'gefürchtet']] } },
  clean: raw => cleanZettel(raw),
  on: {
    serviert: (k, x) => { zettelOn.serviert(k, x); serviert(k, x); const st = stempelVon[x.K.id]; if (st) sammle(k.s, 'kueche-stempel', st, k); },
    tag: k => { nachgereicht(k); Object.assign(stand(k), { best: [], tisch: null }); for (const [d, euro] of Object.entries(LEIHGABEN)) { const n = k.s.tasche[d]; if (!n) continue; schreibeAn(k, { name: `${REG.dinge.get(d).name}, nicht zurückgebracht`, wo: 'Leihgabe', euro, zahl: n, wer: [] }); wirke({ nimm: { [d]: n }, ruf: { kueche: -2 }, tagebuch: `${n > 1 ? `${n} Leihgaben` : 'Eine Leihgabe'} über Nacht behalten. Heute Morgen abgeholt und angeschrieben.` }, k); } },
    minute: k => { zettelOn.minute(k); vorTakt(k); nachher(k); },
  },
};
