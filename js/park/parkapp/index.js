// Park-Welt, Paket „parkapp“: die Park-App in der Tasche, der Plan mit allen Orten, die Infokarte der Gebäude und die Kamerafahrt (docs/park/parkapp.md).
import { imAmt } from '../simwelt.js';
import { wirke } from '../../ibiza/kern.js';
import { KARTEN } from '../karten/index.js';
import { clean, st, sag, gibKarte, zeitText } from './daten.js';
import * as F from './fenster.js';
import * as E from './essen.js';
import * as S from './schatz.js';
import * as C from './chat.js';
import * as FL from './flug.js';
import { haken } from './haus.js';
import { BLAETTER } from './app.js';
import { VIP, schicht as tour } from './vip.js';

const app = { blatt: 'parkapp-app' }, neues = k => st(k).neu > 0 && !FL.fliegt() && !k.s.in; // am Lenkrad liest keiner
const alleOrte = k => { const da = new Set(k.s.kennt); for (const [o] of KARTEN.park.welt.plan) if (!da.has(o)) k.s.kennt.push(o); }; // die App kennt jeden Ort, der auf dem Plan steht
export default {
  id: 'parkapp',
  clean,
  blaetter: BLAETTER,
  haus: haken,
  zeitText,
  schichten: [FL.schicht, tour],
  knoepfe: [{ id: 'parkapp-knopf', name: 'App', wenn: k => imAmt(k) && !neues(k) && !FL.fliegt() && !k.s.in, wirkung: app }, { id: 'parkapp-neu', name: 'App: neue Nachricht', wenn: k => imAmt(k) && neues(k), wirkung: { blatt: { id: 'parkapp-app', seite: 'chat' } } }],
  figuren: [...F.EINLASS, ...S.FIGUREN, ...VIP],
  punkte: S.PUNKTE,
  sammlungen: S.ALBUM,
  dinge: {
    'parkapp-handy': { name: 'Park-App', text: 'Wartezeiten, Zeitfenster, Essen, Plan, Familie. Der Akku hält erstaunlich lange.', benutzen: { wirkung: app, sagt: '', bleibt: true } },
    'parkapp-muetze': { name: 'Mütze des Kapitäns', text: 'Aus der Schatzkiste. Der Kapitän sucht sie noch.', platz: 'kopf', tags: ['schick'], zeichne: { form: 'kappe', farbe: '#1B2B4B' } },
  },
  on: {
    minute(k) {
      if (!imAmt(k)) return; // die App gibt es mit dem Park, nicht vorher
      if (st(k).tag !== k.l.tag) { alleOrte(k); st(k).tag = k.l.tag; }
      if (!k.s.flags['parkapp-da']) { wirke({ flag: { 'parkapp-da': true }, gib: { 'parkapp-handy': 1 } }, k); sag(k, 'Die Park-App ist da. Oben links auf „App“ tippen, oder in der Tasche.'); }
      F.takt(k); E.takt(k); C.takt(k);
    },
    tag(k) { // die Nacht räumt auf: abgelaufene Fenster, Tageskarte
      const s = st(k); s.fenster = []; if (s.karte && s.karte.tag !== k.l.tag) s.karte = null;
      if (s.vor) { gibKarte(k, s.vor); sag(k, `App: ${s.vor === 'vip' ? 'VIP' : 'Premium'} ist für euch freigeschaltet und gilt den ganzen Tag.`); s.vor = ''; }
      for (const e of Object.keys(k.s.einmal)) if (e.startsWith('parkapp-stoer-') && k.s.einmal[e] !== k.l.tag) delete k.s.einmal[e];
    },
  },
};
