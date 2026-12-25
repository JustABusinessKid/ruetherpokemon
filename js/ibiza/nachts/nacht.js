// Ibiza-Welt, Paket „nachts“: Welche Nacht ist heute? Mond (acht Nächte je Runde) und Wochentag entscheiden, was zwischen 00:30 und 05:00 los ist:
// 8 × 7 = 56 verschiedene Nächte, dazu das Wetter. Eine Nacht gehört zum Tag davor, die Tageszahl wechselt erst um halb sechs.
import { REG, WT, gilt, hhmm, minuten, rnd, hashStr } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';

export const N = n => `nachts-${n}`;
export const B = n => `ibiza-welt/nachts/${n}`;
export const NASS = { wetter: ['regen', 'flut', 'nachflut'] }, TROCKEN = { nicht: NASS }, TIEF = { phase: 'tief' };
export const mond = tag => ((tag % 8) + 8) % 8; // 0 Neumond, 4 Vollmond
export const mondIst = (...p) => k => p.includes(mond(k.l.tag));
export const DUNKEL = [7, 0, 1], VOLL = [3, 4, 5];
const MOND = ['Neumond', 'Schmaler Mond', 'Halbmond', 'Fast Vollmond', 'Vollmond', 'Fast noch Vollmond', 'Halber Mond', 'Dünner Mond'];
export const mondName = k => MOND[mond(k.l.tag)];
export const heute = key => k => k.s.einmal[N(key)] === k.l.tag, gestern = key => k => k.s.einmal[N(key)] === k.l.tag - 1; // „gestern“ am Morgen = diese Nacht
export const jeNacht = (l, k, salz) => l[Math.floor(rnd(k.l.tag, hashStr(salz)) * l.length)];
// Findet ein Ereignis des Pakets in dieser Nacht statt? (Wetter von jetzt; vor Mitternacht also eine Vorhersage)
export const findetStatt = (id, k) => { const E = REG.ereignisse.get(N(id)); return !!E && gilt(E.wenn, { l: k.l }) && ereignisZeiten(E, k.l.tag).some(z => z.bis > k.l.min); };
export const SCHMUGGEL_ORT = { di: 'strand-ost', do: 'strand-palace', so: 'strand-mitte' };
export const KISTEN = { di: [209.5, 190.5], do: [41.5, 199.5], so: [119.5, 188.5] }; // drei Schritte neben Tito, am Wasser
export const SPRENGER = [47.5, 122.5]; // Rasensprenger auf der Wiese vor der Bossa

// Was heute Nacht wo los ist, in der Reihenfolge der Wichtigkeit: [Kennung, Ort, von, bis, Satz, Bedingung]
const PLAN = [
  ['party', 'lobby-palace.rezeption', '01:00', '03:30', 'Hinter der Personaltür wummert es. Hinein mit Kittel, Mütze, gutem Ruf oder etwas zu trinken.', k => findetStatt('party', k)],
  ['schmuggel', k => SCHMUGGEL_ORT[WT[k.l.wt]], '01:40', '03:30', 'Ein Boot ohne Licht legt am Strand an. Wer hinschaut, hat es nicht gesehen.', k => findetStatt('schmuggel', k)],
  ['wandler', 'platz-lobby-west', '00:50', '04:20', 'Ein Gast läuft im Schlaf durch die Anlage. Leise hinterher: Er weiß, wohin.', k => ['albers', 'wendland', 'whitcombe', 'bellini'].some(w => findetStatt(`wandelt-${w}`, k))],
  ['leuchtmeer', 'strand-palace', '00:30', '05:00', 'Kein Mond: Das Meer leuchtet, wenn man hineintritt.', { alle: [mondIst(...DUNKEL)], ...TROCKEN }],
  ['salz', 'salinen', '00:30', '05:00', 'Vollmond: Der Salzsee sieht aus wie der Mond selbst.', { alle: [mondIst(...VOLL)], ...TROCKEN }],
  ['broetchen', 'lobby-palace.rezeption', '02:00', '05:00', 'Um drei backt der Bäcker. Wer an der Personaltür klopft, darf helfen und essen.', null],
  ['himmel', 'rettungsturm', '00:30', '05:00', 'Vom Rettungsturm aus sieht man Sternbilder, die in keinem Buch stehen.', { wetter: 'klar' }],
  ['bus', 'kreisel', '02:15', '02:45', 'Am Kreisel hält der Nachtbus. Linie null, sie fährt im Kreis.', null],
  ['flutlicht', 'tennis-nord', '00:30', '05:00', 'Am Tennisplatz hängt der Schaltkasten offen. Es fehlt nur einer, der drückt.', TROCKEN],
  ['portier', 'lobby-palace.eingang', '00:30', '05:00', 'Der Nachtportier bewacht das Schlüsselbrett. Meist mit geschlossenen Augen.', null],
];
export function heuteNacht(k) {
  return PLAN.filter(([, , , bis, , wenn]) => minuten(bis) > k.l.min && gilt(wenn, k)).map(([id, ort, von, bis, text]) => ({ id: N(id), ort: typeof ort === 'function' ? ort(k) : ort, wann: `${von} bis ${bis}`, von: minuten(von), jetzt: k.l.min >= minuten(von), text }));
}
export const satz = z => `${z.text} (${z.jetzt ? 'jetzt' : `ab ${hhmm(z.von)}`})`;
// „Man hört“ im Tagesprogramm: ab acht Uhr abends die drei wichtigsten Sachen dieser Nacht. Dass die Nacht begehbar ist, steht den ganzen Tag im Programm (Ereignis nachts-offen)
export const gehoert = k => (k.l.min >= 1200 ? heuteNacht(k).slice(0, 3) : []);
export const nachtText = k => `${mondName(k)}. ${heuteNacht(k).slice(0, 3).map(satz).join(' ')}`;
