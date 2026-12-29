// Park-Welt, Paket „kueche“: was Essen und Trinken mit einem macht. Jeder Zustand hat eine Folge, die man merkt (Tempo, Wartezeit, Hunger, Kater, Bild);
// einige heben sich auf: Milch löscht Schärfe, Suppe hilft nach der Eisbar, Kaffee gegen das Zuckerloch.
import { aktivVon, MIN_MS } from '../../ibiza/kern.js';

const LOCH = new WeakMap(); // Stand → { wer: bis (ms) }: nur dieser Lauf, nach dem Laden gibt es kein Loch

export const zustaende = {
  'kueche-wach': { name: 'Hellwach', art: 'gut', tempo: 1.12, wirkt: { laune: 2, kater: -4 }, mal: { pegel: 0.9 }, erklaert: 'Der Kaffee arbeitet. Ihr geht schneller, bis er aufhört.', sprueche: { christian: ['Ich könnte jetzt nachts um drei handeln.'], alle: ['Meine Augen sind offener als der Park.'] } },
  'kueche-zucker': { name: 'Zuckerhoch', art: 'gut', tempo: 1.18, wirkt: { laune: 8 }, sicht: { saett: 1.25 }, erklaert: 'Alles ist schnell und bunt. Danach kommt ein Loch.', sprueche: { micha: ['Ich verstehe gerade ALLES.'], alle: ['Noch mal. Egal was.'] } },
  'kueche-loch': { name: 'Zuckerloch', art: 'schlecht', wenn: k => (LOCH.get(k.s)?.[k.s.wer] || 0) > k.l.ms && !aktivVon(k.s).some(z => z === 'kueche-wach' || z === 'kueche-warm'), tempo: 0.85, wirkt: { laune: -8 }, sicht: { saett: 0.75 }, erklaert: 'Der Zucker ist weg. Kaffee oder etwas Warmes hilft.', sprueche: { alle: ['Wer hat das Licht leiser gemacht?'] } },
  'kueche-scharf': { name: 'Es brennt', art: 'schlecht', tempo: 1.15, wirkt: { laune: -4 }, sicht: { rot: 0.5 }, erklaert: 'Berbere, Chili oder Ingwer. Milch, Lassi oder Joghurt löscht sofort.', sprueche: { christian: ['Das ist nicht scharf. Das ist Verlust.'], alle: ['Milch. Sofort. Milch.'] } },
  'kueche-warm': { name: 'Durchgewärmt', art: 'gut', wirkt: { nass: -30, erholung: 5 }, erklaert: 'Von innen warm. Nasse Kleidung trocknet schneller.', sprueche: { hildegard: ['So. Jetzt ist mir auch wieder warm.'] } },
  'kueche-koma': { name: 'Suppenkoma', art: 'gut', tempo: 0.8, wirkt: { erholung: 12 }, erklaert: 'Schwer, satt, glücklich. Ihr geht langsam und erholt euch dabei.', sprueche: { viktor: ['Nur kurz die Augen.'], alle: ['Ich gehe nicht. Ich rolle.'] } },
  'kueche-haelt': { name: 'Hält lange vor', art: 'gut', wirkt: { satt: 5 }, erklaert: 'Der Hunger kommt heute später.' },
  'kueche-zwiebel': { name: 'Zwiebelfahne', art: 'gut', warte: 0.7, wirkt: { laune: 1 }, erklaert: 'Man lässt euch vor. In jeder Schlange, an jeder Theke.', sprueche: { alle: ['Komisch, wie schnell das heute geht.'] } },
  'kueche-edel': { name: 'Fein gegessen', art: 'gut', warte: 0.85, fund: 1.15, wirkt: { laune: 4 }, erklaert: 'Ihr sitzt gerader. Personal bedient euch schneller, und ihr seht mehr.', sprueche: { christian: ['Man gönnt sich ja sonst alles.'], micha: ['Ich habe die Gabel richtig herum gehalten.'] } },
  'kueche-klar': { name: 'Klarer Kopf', art: 'gut', mal: { pegel: 0.5 }, wirkt: { kater: -10, pegel: -8 }, erklaert: 'Wer jetzt trinkt, merkt nur die Hälfte.' },
  'kueche-hirnfrost': { name: 'Hirnfrost', art: 'schlecht', tempo: 0.6, sicht: { hell: 1.35, saett: 0.6, unscharf: 1 }, klang: { dumpf: 0.4 }, erklaert: 'Zu kalt, zu schnell. Geht in ein paar Minuten vorbei.', sprueche: { alle: ['Ah. Ah. Ah.'] } },
  'kueche-bunt': { name: 'Tropenblick', art: 'gut', wirkt: { laune: 5 }, sicht: { saett: 1.5, farbton: 14, schwank: 0.2 }, erklaert: 'Der Cocktail hat Farben, die es nicht gibt. Die Welt jetzt auch.', sprueche: { alle: ['War der Papagei eben schon da?'] } },
  'kueche-seebeine': { name: 'Seebeine', art: 'gut', sicht: { schwank: 0.35 }, mal: { nass: 0.5 }, wirkt: { laune: 3 }, erklaert: 'Alles schwankt, nur ihr nicht. Regen und Gischt machen euch halb so nass.', sprueche: { alle: ['Land in Sicht. Es ist die Theke.'] } },
  'kueche-ohrwurm': { name: 'Shanty im Ohr', art: 'gut', tempo: 1.05, wirkt: { laune: 5 }, erklaert: 'Es geht nicht mehr weg. Es soll auch nicht.', sprueche: { hildegard: ['Hey, ho! Entschuldigung.'], christian: ['Und die Kurse steigen, hey, ho!'], alle: ['Hey, ho.'] } },
};
const hatte = new WeakMap(); // Stand → wer eben noch im Zuckerhoch war
/** Einmal in der Minute: Endet ein Zuckerhoch, kommt für 25 Minuten das Loch */
export function nachher(k) {
  const nun = new Set(k.team.filter(w => aktivVon(k.s, w).includes('kueche-zucker')));
  for (const w of hatte.get(k.s) || []) if (!nun.has(w)) LOCH.set(k.s, { ...LOCH.get(k.s), [w]: k.l.ms + 25 * MIN_MS });
  hatte.set(k.s, nun);
}
