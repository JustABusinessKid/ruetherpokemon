// Park-Welt, Paket „bekannte“: Stille Ereignisse. Ein Tagesplan darf nur nach Wetter, Tag und Ereignis fragen (js/ibiza/kern.js); was heute mit den Leuten los ist, wird darum hier zu einem Ereignis,
// das keiner angesagt bekommt. Die Figuren gehen daraufhin von selbst los. Jede Urlaubsminute wird nachgesehen, was gilt.
import { wirke } from '../../ibiza/kern.js';
import { schritt } from '../einzug/schritt.js';
import { war } from './hilfe.js';
import { Z, phase } from './fuehrung.js';
import { CH } from './ruethers.js';
import { JO } from './kraemers.js';

export const ANKUNFT = 'bekannte-ankunft'; // bis zum Festakt (Paket einzug, ankunft-schritt) ist noch keiner von hier im Park
const schluss = k => Z(k).anteil === 'schluss';
const ZEICHEN = {
  [ANKUNFT]: ['Die Ankunft läuft', k => schritt(k) > 0],
  'bekannte-um-sechs': ['Christian weiß Bescheid', war(CH, 'bescheid')],
  'bekannte-besuch': ['Jörg ist in die Suite eingeladen', war(JO, 'besuch')],
  'bekannte-tour': ['Moshes Führung läuft', phase('laeuft')],
  'bekannte-haendedruck': ['Moshes Käufer wollen zu Christian', k => phase('laeuft')(k) && Z(k).ziele.slice(Z(k).n).includes('hand')],
  'bekannte-ruhetag': ['Moshe verkauft heute nichts', k => !Z(k).phase && !schluss(k)],
  'bekannte-umfirmiert': ['Moshe hat aufgehört', schluss],
};
export const ereignisse = [...Object.entries(ZEICHEN).map(([id, [name]]) => ({ id, name, chance: 0, still: true, dauer: 5 })),
  { id: 'bekannte-luft', name: 'Micha ist an der Luft', chance: 0, still: true, dauer: 14 }]; // löst das Gespräch mit ihm aus (ruethers.js)
export function zeichen(k) {
  for (const [id, [, gilt]] of Object.entries(ZEICHEN)) { const e = k.s.eigen[id], an = e?.tag === k.l.tag && e.von <= k.l.min && e.bis > k.l.min, soll = !!gilt(k); if (soll !== an) wirke(soll ? { loese: { [id]: 2000 } } : { loeseAus: id }, k); }
}
