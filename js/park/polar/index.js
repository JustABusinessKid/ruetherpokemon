// Park-Welt, Paket „polar“: Polarlichterwelt. Arbeitsanweisung: docs/park/welt.md, Übergabe: docs/park/polar.md
import * as kaelte from './kaelte.js';
import * as album from './album.js';
import * as lager from './lager.js';
import * as wand from './wand.js';
import { figuren, ereignisse, abends } from './figuren.js';
import { orte } from './klang.js';
import { clean, fund, st, wirke } from './grund.js';
import bild from '../bild/polar.js';

export default {
  id: 'polar', clean, figuren, ereignisse, orte,
  groessen: kaelte.groessen, zustaende: kaelte.zustaende, umwelt: kaelte.umwelt, karten: kaelte.karten, wachen: kaelte.wachen, sammlungen: album.sammlungen,
  dinge: { ...kaelte.dinge, ...album.dinge, ...lager.dinge }, punkte: [...kaelte.punkte, ...album.punkte, ...lager.punkte, ...wand.punkte], aktivitaeten: { ...kaelte.aktivitaeten, ...album.aktivitaeten },
  schichten: [bild, wand.default],
  on: { ...kaelte.on, minute(k) {
    abends(k); const S = st(k); if (S.decke && k.l.ms > S.decke.bis) S.decke = null;
    if (k.karte === 'park-polarhalle' && (k.l.min >= 1395 || k.l.min < 330)) wirke(fund('nachtlicht'), k); // die Halle auf Nachtstufe
  } },
};
