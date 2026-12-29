// Ibiza-Welt, Paket „zimmer“: Auskunft (Rezeption, Telefon, Hotelkanal). Das Tagesprogramm kommt aus der Weltuhr (alle Ereignisse aller
// Pakete), das Wetter aus der Lage und dem Schauerplan der echten Uhr.
import { REG, WT, hhmm, minuten, satsJeEuro } from '../kern.js';
import { tagesplan, ausfaelle } from '../uhr.js';
import { windBericht } from '../wind.js';
import { showers } from '../../quest/ibiza-weather.js';
import { naechstes } from '../chaos/gewitter.js';

export function programm(k) {
  const L = k.l, T = REG.themen[WT[L.wt]], rest = tagesplan(L);
  const zeilen = rest.slice(0, 5).map(z => `${z.von <= L.min ? 'jetzt' : hhmm(z.von)} ${z.name}`);
  if (T && (!T.bis || L.min < minuten(T.bis))) zeilen.push(`${T.von} ${T.name}`);
  const aus = ausfaelle(L).filter(a => a.art === 'aus').slice(0, 3).map(a => `${hhmm(a.von)} ${a.name.split(':')[0]} (${a.grund})`);
  return zeilen.length || aus.length ? `${zeilen.length ? `Heute noch: ${zeilen.join(' · ')}.` : ''}${aus.length ? ` Fällt aus: ${aus.join(' · ')}.` : ''}`.trim() : 'Heute steht nichts mehr im Programm. Außer Buffet.';
}
// Schauer folgen der echten Uhr (uhr.js): echte Zeit = Weltzeit minus Vorsprung. Eine Urlaubsstunde = fünf echte Minuten.
export function wetterbericht(k) {
  const w = k.l.wetter, real = k.l.ms - (k.l.vor || 0), off = real - new Date(real).getTimezoneOffset() * 60_000, tag = Math.floor(off / 86_400_000), t = off - tag * 86_400_000;
  const jetzt = w.flut ? 'Land unter. Die Lobby rät zu Badelatschen.' : w.regen ? 'Es schüttet. Im Prospekt stand das anders.' : w.nachflut ? 'Das Wasser läuft ab. Der Pool ist gerade überall.' : w.aufzug ? 'Es zieht zu. Schnell.' : 'Sonne. Wie bestellt.';
  const s = showers(tag).find(x => x.at > t), h = s ? Math.round((s.at - t) / 300_000) : null;
  const N = naechstes(k.l.tag, k.l.min), G = N?.in === 0 ? `Gegen ${hhmm(N.da)} kommt ein Gewitter vom Meer. ` : '';
  return `${jetzt} ${G}${h == null && G ? 'Danach ist Ruhe.' : h == null ? 'Regen ist für heute keiner mehr angesagt.' : h <= 1 ? 'In weniger als einer Urlaubsstunde kommt ein Guss.' : h > 19 ? 'Der nächste Guss kommt erst an einem anderen Urlaubstag.' : `In etwa ${h} Urlaubsstunden kommt ein Guss. Schirm einpacken.`} ${windBericht(k.l)}`;
}
export const kurs = k => `Ein Euro sind heute ${satsJeEuro(k)} Sats.${k.team.includes('christian') ? ' Christian: „Morgen plus 70 Prozent. Mindestens.“' : ''}`;
