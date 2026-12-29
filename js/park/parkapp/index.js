// Park-Welt, Paket „parkapp“: die Park-App in der Tasche, der Plan mit allen Orten, die Infokarte der Gebäude und die Kamerafahrt (docs/park/parkapp.md).
import { imAmt } from '../simwelt.js';
import { wirke } from '../../ibiza/kern.js';
import { KARTEN } from '../karten/index.js';
import { clean, st, sag, euro, zeitText } from './daten.js';
import * as F from './fenster.js';
import * as E from './essen.js';
import * as S from './schatz.js';
import * as C from './chat.js';
import * as P from './fotos.js';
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
  figuren: [...F.EINLASS, ...E.ABHOLUNG, ...E.PLATZANWEISER, ...S.FIGUREN, ...VIP],
  punkte: S.PUNKTE,
  karten: E.TISCHKARTEN,
  aktivitaeten: F.FAHRTEN,
  sammlungen: S.ALBUM,
  dinge: {
    'parkapp-handy': { name: 'Park-App', text: 'Wartezeiten, Zeitfenster, Essen, Plan, Familie. Der Akku hält erstaunlich lange.', benutzen: { wirkung: app, sagt: '', bleibt: true } },
    'parkapp-tuete': { name: 'Tüte aus der Küche', text: 'Vorbestellt, abgeholt, noch warm. Ungefähr.', stapel: 6, benutzen: { wirkung: { satt: 30, laune: 4 }, sagt: 'Schmeckt auch im Stehen.' } },
    'parkapp-leihjacke': { name: 'Leihjacke', text: 'Gehört dem Tempelsaal. In der Innentasche steckt eine fremde Garderobenmarke.', platz: 'oben', tags: ['schick'], zeichne: { form: 'hemd', farbe: '#2A2A33' } },
    'parkapp-muetze': { name: 'Mütze des Kapitäns', text: 'Aus der Schatzkiste. Der Kapitän sucht sie noch.', platz: 'kopf', tags: ['schick'], zeichne: { form: 'kappe', farbe: '#1B2B4B' } },
  },
  on: {
    minute(k) {
      if (!imAmt(k)) return; // die App gibt es mit dem Park, nicht vorher
      if (st(k).tag !== k.l.tag) { alleOrte(k); st(k).tag = k.l.tag; }
      if (!k.s.flags['parkapp-da']) { wirke({ flag: { 'parkapp-da': true }, gib: { 'parkapp-handy': 1 } }, k); sag(k, 'Die Park-App ist da. Oben links auf „App“ tippen, oder in der Tasche.'); }
      F.takt(k); E.takt(k); P.takt(k); C.takt(k);
    },
    tag(k) { // die Nacht räumt auf: Rechnung, abgelaufene Fenster, Bestellungen, Tisch, Tageskarte, Leihjacke
      const s = st(k), offen = E.offeneSumme(k); s.fenster = []; s.best = []; s.tisch = null; if (s.karte && s.karte.tag !== k.l.tag) s.karte = null;
      if (s.vor) { s.karte = { art: s.vor, tag: k.l.tag, tour: 0 }; sag(k, `App: ${s.vor === 'vip' ? 'VIP' : 'Premium'} ist für euch freigeschaltet und gilt den ganzen Tag.`); s.vor = ''; }
      for (const e of Object.keys(k.s.einmal)) if (e.startsWith('parkapp-stoer-') && k.s.einmal[e] !== k.l.tag) delete k.s.einmal[e];
      if (offen) { const t = E.zahle(k, true); sag(k, t ? `App: Rechnung von gestern, ${t}` : `App: Die Rechnung über ${euro(offen)} steht noch offen. Dafür fehlen gerade Sats.`); }
      if (k.s.tasche['parkapp-leihjacke']) { wirke({ nimm: { 'parkapp-leihjacke': k.s.tasche['parkapp-leihjacke'] } }, k); sag(k, 'Jemand vom Tempelsaal hat nachts die Leihjacke abgeholt. Sehr leise, sehr höflich.'); }
    },
  },
};
