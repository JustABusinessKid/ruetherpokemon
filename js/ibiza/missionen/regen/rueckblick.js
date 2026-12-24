// Nachspiel des Finales: jeder Rüther sagt einen Satz zum Urlaub, mit den Zahlen aus dem Spielstand der Welt (start.danach, js/ibiza/welt.js).
import { satsJeEuro, leibVon } from '../../kern.js';
const n = (k, z) => k.s.zaehler?.[z] || 0;
const alben = (k, p) => Object.entries(k.s.alben || {}).filter(([id]) => id.startsWith(p)).reduce((s, [, a]) => s + Object.keys(a || {}).length, 0);
const missionen = k => Object.values(k.s.missionen || {}).filter(m => m.done).length;
const seite = (wer, name, sagt) => ({ id: `missionen-rueckblick-${wer}`, name, gesicht: wer, ohneMerk: true, rede: [{ sagt }] });

export const danach = [
  seite('hildegard', 'Hildegard zieht Bilanz', k => { const e = n(k, 'erwischt'); return `So. Alles eingepackt, keiner ertrunken. ${e ? `Erwischt haben sie euch ${e} Mal. Mich nie.` : 'Und nicht ein einziges Mal erwischt. Das habt ihr von mir.'} Nächstes Jahr nehme ich zwei Handtaschen mit. Eine nur für die Brötchen.`; }),
  seite('christian', 'Christian rechnet ab', k => { const b = n(k, 'bestellt'), je = Math.round(satsJeEuro(k) * 9); return b ? `${b} Mal bestellt, alles inklusive. Bei neun Euro das Stück sind das ${(b * je).toLocaleString('de-DE')} Sats gespart. Plus 70 Prozent, weil ich dabei war.` : 'Zwei Wochen all inclusive und kein einziges Getränk bestellt. Das ist die teuerste Limo, die nie jemand getrunken hat.'; }),
  seite('micha', 'Micha sichert die Daten', k => { const f = alben(k, 'entdecken-fotos'), t = alben(k, 'entdecken-tiere'); return `${f ? `${f} ${f === 1 ? 'Foto' : 'Fotos'} im Album` : 'Kein Foto im Album, aber ich hab alles im Kopf. Unkomprimiert'}${t ? `, ${t} ${t === 1 ? 'Tier' : 'Tiere'}` : ''}. Drei Sicherungskopien. Eine davon auf der PS3. Falls die mal wieder angeht.`; }),
  seite('ramona', 'Ramona zählt nach', k => { const t = n(k, 'trinkgeld'); return `Der Koffer ist voll, die Karte ist leer. ${t ? `Trinkgeld haben wir auch gegeben, ${t} Mal. Man ist ja kein Unmensch.` : 'Trinkgeld haben wir keins gegeben. Das merkt man sich hier.'} Unlimited Credits heißt nicht, dass keine Rechnung kommt.`; }),
  seite('viktor', 'Viktor behält recht', k => `Meer, Pool, Wasserpark, Regen, Hochwasser. Ich hab am ersten Tag gesagt: Das wird nass. ${leibVon(k.s, 'viktor').werte.nass >= 40 ? 'Jetzt bin ich nass. Das zählt nicht als Duschen, das war höhere Gewalt.' : 'Ich bin trocken nach Hause gekommen. Ungeschlagen.'}`),
  { id: 'missionen-rueckblick-alle', name: 'Playa Rüther', bild: 'q-foto', ohneMerk: true, rede: [{ sagt: k => `Auf dem Foto vom letzten Tag stehen fünf Rüthers auf einem Dach, dahinter der Regen, davor der Koffer. ${missionen(k)} Abenteuer, ein Urlaub. Das Resort bleibt offen. Abgereist ist ja nur der Koffer.` }] },
];
// zum Wiederansehen an der Aussicht auf dem Dach
export const stand = [{ sagt: k => `Von hier ist die Haunebu gestartet. ${missionen(k)} Missionen, ${n(k, 'bestellt')} Bestellungen, ${n(k, 'erwischt')} Mal erwischt.`,
  wahl: danach.map((s, i) => ({ text: s.name, weiter: `seite-${i}` })) },
...danach.map((s, i) => ({ id: `seite-${i}`, nur: true, sagt: s.rede[0].sagt }))];
