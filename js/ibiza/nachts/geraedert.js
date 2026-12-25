// Ibiza-Welt, Paket „nachts“, Punkt 6: der Tag nach der Nacht. Wie müde man ist, rechnet zimmer/schlaf.js aus (Schlafmangel, nacht.muede 0 bis 48).
// Hier kommt dazu, was man davon sieht: ab knapp fünf Stunden Schlaf gerädert, und dann fallen die Augen an den falschen Orten zu.
// Dagegen helfen Kaffee (solange er wirkt) und ein Mittagsschlaf (für den Rest des Tages). Dazu der Wecker am Bett.
import { wirke, aktivVon, gilt, minuten } from '../kern.js';
import { N } from './nacht.js';

const GE = N('geraedert'), NICK = N('weggenickt'), VOR = N('vorschlaf');
export const WECKER = ['01:00', '02:00', '03:00', '04:00'];
export function stelleWecker(k, um) {
  wirke({ schlafe: { um, heute: true, vorher: k => { // gezählt wird, was bis zum Klingeln wirklich geschlafen wird
    const [t, war] = String(k.s.flags[VOR] || '').split(':').map(Number), schlief = Math.max(0, minuten(um) - k.l.min);
    wirke({ flag: { [VOR]: `${k.l.tag}:${Math.round((t === k.l.tag ? war : 0) + schlief)}` }, 'zimmer-muede': -schlief / 60 * 12, erholung: schlief / 60 * 5, kater: -schlief / 60 * 3, tagebuch: `Wecker auf ${um} gestellt. Er hat geklingelt. Leider pünktlich.` }, k);
  } }, sagt: `${um} Uhr. Der Wecker klingelt, das Hotel schläft. Was heute Nacht los ist, steht im Tagesprogramm unter „Man hört“.` }, k);
}

// Orte, an denen man nicht einschläft. Eigentlich. [Ort, Satz, Wirkung]
const FALSCH = [
  ['la-sal', 'Mit dem Gesicht im Kartoffelsalat. Er war warm. Ein Kind hat eine Olive dazugelegt, für die Nase.', { satt: 6, laune: -2 }],
  ['the-stage', 'In der ersten Reihe weggesackt. Beim Aufwachen klatschen alle. Der Zauberer verbeugt sich und zeigt auf euch.', { laune: 4, sats: 100 }],
  ['kreisel', 'Im Stehen, am Haltestellenschild. Zwei Busse haben gewartet. Einer wartet noch.', { ruf: { personal: 1 } }],
  ['xtra-time', 'Auf der Theke. Auf der Wange steht jetzt spiegelverkehrt „Happy Hour“.', { laune: 2, pegel: -4 }],
  ['kongress', 'Mitten im Vortrag. Der Redner nennt euch „unseren zufriedensten Teilnehmer“.', { sats: 150 }],
  ['gym', 'Auf der Hantelbank. Jemand hat ein Handtuch über euch gelegt und zwei Scheiben dazu.', { laune: 1 }],
  ['kind:pool', 'Auf dem warmen Beckenrand. Eine Fliese ist jetzt auf der Backe zu sehen, mit Muster.', { sonne: 5 }],
  ['lobby-palace', 'An der Rezeption, Stirn auf der Klingel. Es klingelt seit vier Minuten. Drei Leute stehen hinter euch an.', { ruf: { personal: -1 }, laune: 2 }],
  ['kind:strand', 'Im Sitzen, mit einem Eis in der Hand. Das Eis ist weg. Die Möwe sieht unschuldig aus.', { satt: 2, laune: -1 }],
];
const hier = k => FALSCH.find(([ort]) => gilt({ ort }, k));
function minute(k) {
  if (k.l.min < 480 || k.l.min > 1320 || (k.s.heute.n[NICK] || 0) >= 2 || !k.team.some(id => aktivVon(k.s, id).includes(GE)) || k.gerade?.().some(T => T.akt) || !hier(k) || k.rng() >= 0.05) return;
  wirke({ zaehle: NICK, tun: { frei: true, gleich: true, aktivitaet: NICK } }, k);
}

export default {
  daten: [{ tun: { aktivitaet: NICK }, zustand: { 'zimmer-schlafmangel': 1 } }, FALSCH.map(f => f[2])],
  zustaende: {
    [GE]: { name: 'Gerädert', art: 'schlecht', wenn: [{ zustand: 'zimmer-schlafmangel', nicht: { wert: { 'gastro-koffein': 15 } } }, k => (k.s.pakete.zimmer?.nacht?.muede || 0) >= 30], tempo: 0.86, warte: 1.1, wirkt: { erholung: -3 }, sicht: { saett: 0.72, unscharf: 0.6, schwank: 0.35 }, klang: { dumpf: 0.25 },
      erklaert: 'Zu wenig geschlafen. Alles ist weiter weg, und die Augen fallen zu, wo sie nicht sollen. Kaffee hilft eine Weile, ein Mittagsschlaf im Zimmer für den Rest des Tages.', tagebuch: 'Gerädert. Die Augenringe haben eigene Augenringe.', sprueche: {
        alle: ['Bin ich wach? Sag was, das nur im Wachen Sinn ergibt.', 'Der Boden sieht so weich aus.', 'Ich habe eben eine Palme gegrüßt.'], christian: ['Ich bin im Minus. Körperlich.', 'Kaffee. All-inclusive. Alles davon.'], hildegard: ['Ich bin nicht müde. Ich gucke nur langsam.', 'Um drei Uhr nachts! In meinem Alter! Schön war es.'],
        viktor: ['Ich schlafe im Stehen. Wie ein Pferd. Ein großes.'], ramona: ['Meine Augenringe sind heute gratis. Zwei Stück.'], micha: ['Ein Prozent. Ich dimme schon den Bildschirm.', 'Neustart. Ich brauche einen Neustart.'] } },
  },
  aktivitaeten: {
    [NICK]: { form: 'dauer', name: 'Kurz weggenickt', text: 'Chrrr. Das war so nicht geplant.', haltung: 'steht', min: 12, sek: 6, fertig: 'Wieder da.', abbruch: { laune: -1 },
      ende: [{ wirkung: { effekt: { art: 'steigt', was: 'z', gruppe: true } } }, { wirkung: k => { const F = hier(k); if (F) wirke([{ wirkung: { sagt: F[1], tagebuch: `Eingeschlafen, wo man nicht schläft. ${F[1]}` } }, { wirkung: F[2] }], k); } }] },
  },
  on: { minute },
};
