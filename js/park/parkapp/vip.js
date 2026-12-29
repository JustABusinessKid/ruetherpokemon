// Park-Welt, Paket „parkapp“: was Premium und VIP außer Zeitfenstern bringen. In der Premium-Lounge bekommt etwas eingeschenkt, wer die Karte hat; am Verteilerplatz
// wartet die VIP-Begleitung und geht mit durch Servicegänge und Zentrale (Auftrag Kapitel 12). Sie ist an jeder Station als Figur dabei.
import { wirke } from '../../ibiza/kern.js';
import { setze } from '../../ibiza/figuren.js';
import { st, hatKarte, parkname } from './daten.js';

const TOUR = [
  { ort: 'park-gaenge.zentrallager', text: 'Durch diese Tür geht sonst keiner. Hier unten liegt alles, was oben gegessen, getragen oder geworfen wird. Bitte nichts davon.' },
  { ort: 'park-gaenge.kaeltezentrale', text: 'Die Kältezentrale. Dreizehn Grad für die Polarlichterhalle, noch weniger für die Eisbar. Wer hier arbeitet, macht im Sommer Urlaub.' },
  { ort: 'park-gaenge.bahnwerkstatt', text: 'Die Achterbahnwerkstatt. Jede Schraube hat eine Nummer. Die Nummer 7 hat einen Namen.' },
  { ort: 'park-gaenge.serverraum', text: 'Der Serverraum. Hier wohnt die App. Bitte nicht den blauen Stecker ansehen, Micha war schon da.' },
  { ort: 'park-gaenge.sicherheitszentrale', text: 'Und die Zentrale. Jede Kamera, jedes Tor, jeder verlorene Handschuh. Ihr dürft einmal „Achtung“ ins Mikrofon sagen. Einmal.' },
];
const ENDE = 9; // st.karte.tour: 0 noch nicht, 1 bis 5 diese Station, ENDE vorbei
const nach = n => k => { if (st(k).karte) st(k).karte.tour = n; wirke({ versetze: { ort: TOUR[n - 1].ort } }, k); };
const schluss = k => { if (st(k).karte) st(k).karte.tour = ENDE; };
const rede = n => (n < TOUR.length ? [{ sagt: TOUR[n - 1].text, wahl: [{ text: 'Zur nächsten Station', wirkung: nach(n + 1) }, { text: 'Hier aussteigen', wirkung: schluss, sagt: 'Gern. Hinaus kommt ihr an jeder Kulissentür. Mit dem Generalschlüssel auch wieder hinein, aber dann ohne meine Geschichten.' }] }] : [
  { sagt: TOUR[n - 1].text, wahl: [{ text: '„Achtung“ sagen', wirkung: k => { schluss(k); wirke({ zaehle: 'parkapp-tour', laune: 12, tagebuch: 'VIP-Tour durch Servicegänge und Zentrale gemacht.', ton: 'alarm' }, k); }, sagt: 'Der ganze Park hat kurz geschaut.', weiter: 'hoch' }] },
  { id: 'hoch', nur: true, sagt: 'Der Lift bringt euch wieder ans Licht.', wahl: [{ text: 'Nach oben', wirkung: { versetze: { ort: 'park.verteilerplatz', platz: 'treff' } } }, { text: 'Wir bleiben noch unten' }] }]);
let da = 0; // an dieser Station hat sie schon gesprochen
/** Sie geht voraus: Kommt die Gruppe an einer Station an, steht die Begleitung schon da und erzählt */
export const schicht = { id: 'parkapp-tour', takt(c) {
  const n = c.s.pakete.parkapp?.karte?.tour ?? 0, u = c.u; if (!n || n > TOUR.length) { da = 0; return; }
  if (da === n || c.karte !== 'park-gaenge' || !u || !c.W) return;
  const f = c.W.figs.find(q => q.def.id === 'parkapp-begleitung'); if (!f) return;
  da = n; setze(f, c.karte, u.x + 2.5, u.y, { tut: 'führt VIP-Gäste' }); const k = c.kx(); wirke({ besuch: { figur: 'parkapp-begleitung', ruft: 'Hier entlang.', rede: rede(n) } }, k); c.fertig(k);
} };
export const VIP = [
  { id: 'parkapp-begleitung', name: 'Frau Kessler · VIP-Begleitung', zeigName: true, tags: ['personal', 'parkapp-begleitung'], look: { hemd: '#2A2A33', haar: '#8A5A2A', hand: 'klemmbrett' }, tag: [{ von: '05:30', weg: true }, { von: '08:50', ort: 'park.verteilerplatz', platz: 'treff', tut: 'wartet auf VIP-Gäste' }, { von: '20:00', weg: true }],
    nah: [{ wenn: k => hatKarte(k, 'vip') && !st(k).karte.tour, r: 6, kommt: true, sagt: 'Da sind ja meine VIP-Gäste. Hier entlang.' }],
    rede: [
      { wenn: k => hatKarte(k, 'vip') && !st(k).karte.tour, sagt: k => `Kessler, angenehm. Ich begleite heute genau fünf Gäste durch ${parkname(k)}, und keiner davon trägt seine Tasche selbst. Zur Tour hinunter?`, wahl: [{ text: 'Hinter die Kulissen', wirkung: nach(1) }, { text: 'Später' }] },
      { wenn: k => hatKarte(k, 'vip'), sagt: 'Sofortzugang gilt noch den ganzen Tag: einfach beim App-Einlass die Karte zeigen. Noch eine Runde durch den Keller?', wahl: [{ text: 'Noch einmal', wirkung: nach(1) }, { text: 'Danke' }] },
      { sagt: 'Ich warte auf VIP-Gäste. Fünf am Tag, die Karte gibt es in der App.', wahl: [{ text: 'Tickets ansehen', wirkung: { blatt: { id: 'parkapp-app', seite: 'tickets' } } }, { text: 'Viel Erfolg' }] },
    ] },
  { id: 'parkapp-lounge', name: 'Jule · Premium-Lounge', zeigName: true, tags: ['personal'], look: { hemd: '#6B3A22', hand: 'tablett' }, tag: [{ von: '05:30', weg: true }, { von: '08:50', ort: 'park-premium-lounge.bar', platz: 'personal', was: 'staff', tut: 'poliert Gläser' }, { von: '20:15', weg: true }],
    rede: [
      { wenn: k => hatKarte(k, 'premium') && k.s.einmal['parkapp-lounge'] !== k.l.tag, sagt: 'Premium, sehe ich. Setzt euch, hier hört man die Turbinen nur, wenn man will. Etwas zu trinken? Ist drin.', wahl: [{ text: 'Heiße Schokolade', wirkung: { einmal: 'parkapp-lounge', satt: 8, laune: 8, erholung: 10, zaehle: 'parkapp-lounge', isst: 10 }, sagt: 'Mit Zahnrad aus Kakao obendrauf.' }, { text: 'Etwas mit Kohlensäure', wirkung: { einmal: 'parkapp-lounge', laune: 8, erholung: 8, zaehle: 'parkapp-lounge', isst: 10 }, sagt: 'Kommt mit Manometer. Das ist nur Deko. Glaube ich.' }, { text: 'Nur kurz sitzen', wirkung: { erholung: 4 } }] },
      { wenn: k => hatKarte(k, 'premium'), sagt: 'Noch ein Glas gibt es morgen wieder. Sitzen dürft ihr, solange ihr wollt.' },
      { sagt: 'Hier ist die Premium-Lounge, 200 Plätze am Tag. Der Chef darf natürlich trotzdem kurz hereinschauen. Die Getränke schauen nur zurück.', wahl: [{ text: 'Premium ansehen', wirkung: { blatt: { id: 'parkapp-app', seite: 'tickets' } } }, { text: 'Schön hier' }] },
    ] },
];
