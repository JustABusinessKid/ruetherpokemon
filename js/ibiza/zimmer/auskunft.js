// Ibiza-Welt, Paket „zimmer“: Auskunft (Rezeption, Telefon, Hotelkanal). Das Tagesprogramm kommt aus der Weltuhr (alle Ereignisse aller
// Pakete), das Wetter aus der Lage und dem Schauerplan der echten Uhr.
import { REG, WT, hhmm, minuten, satsJeEuro } from '../kern.js';
import { ereignisseAm } from '../uhr.js';
import { showers } from '../../quest/ibiza-weather.js';

export function programm(k) {
  const L = k.l, T = REG.themen[WT[L.wt]], rest = ereignisseAm(L.tag).filter(({ E, z }) => !E.in && E.name && z.bis > L.min);
  const zeilen = rest.slice(0, 5).map(({ E, z }) => `${z.von <= L.min ? 'jetzt' : hhmm(z.von)} ${E.name}`);
  if (T && (!T.bis || L.min < minuten(T.bis))) zeilen.push(`${T.von} ${T.name}`);
  return zeilen.length ? `Heute noch: ${zeilen.join(' · ')}.` : 'Heute steht nichts mehr im Programm. Außer Buffet.';
}
// Schauer folgen der echten Uhr (uhr.js): echte Zeit = Weltzeit minus Vorsprung. Eine Urlaubsstunde = fünf echte Minuten.
export function wetterbericht(k) {
  const w = k.l.wetter, real = k.l.ms - (k.l.vor || 0), off = real - new Date(real).getTimezoneOffset() * 60_000, tag = Math.floor(off / 86_400_000), t = off - tag * 86_400_000;
  const jetzt = w.flut ? 'Land unter. Die Lobby rät zu Badelatschen.' : w.regen ? 'Es schüttet. Im Prospekt stand das anders.' : w.nachflut ? 'Das Wasser läuft ab. Der Pool ist gerade überall.' : w.aufzug ? 'Es zieht zu. Schnell.' : 'Sonne. Wie bestellt.';
  const s = showers(tag).find(x => x.at > t), h = s ? Math.round((s.at - t) / 300_000) : null;
  return `${jetzt} ${h == null ? 'Angesagt ist für heute nichts mehr.' : h <= 1 ? 'In weniger als einer Urlaubsstunde kommt ein Guss.' : h > 19 ? 'Der nächste Guss kommt erst an einem anderen Urlaubstag.' : `In etwa ${h} Urlaubsstunden kommt ein Guss. Schirm einpacken.`}`;
}
export const kurs = k => `Ein Euro sind heute ${satsJeEuro(k)} Sats.${k.team.includes('christian') ? ' Christian: „Morgen plus 70 Prozent. Mindestens.“' : ''}`;
