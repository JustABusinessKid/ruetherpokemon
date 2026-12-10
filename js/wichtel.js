// Wichteln (Spec v18 §5.2): 20.–23.12. packt jeder ein Schrott-Geschenk mit Spruch, ab 24.12. packt man das seines Wichtels aus.
// Reine Logik ohne DOM und ohne Netz. Die Teilnehmerliste kommt aus der Online-Welt (online.wichtel, js/online.js):
// [{ id, nickname, avatar, g, s }], g/s = Indizes in WICHTEL_GIFTS/WICHTEL_LINES (js/online-merge.js prüft sie gegen WICHTEL).
// Spielstand: save.event.wichtel = { g, s } (eigenes Päckchen), save.event.gifts.wichtel = { from, avatar, g, s } | { moshe: true }.
import { portraitOf } from './data.js';

// Reihenfolge nie ändern und nur hinten anhängen: die Indizes stehen in den Nachrichten (dann WICHTEL in online-merge.js anpassen)
export const WICHTEL_GIFTS = [
  { id: 'cd', name: 'Selbstgebrannte CD von Micha', text: '„Bravo Hits 38“, mit Edding beschriftet. Lied 7 springt, Lied 12 ist ein Virus.', sats: 1500, coins: 0 },
  { id: 'mms', name: 'Abgelaufene M&Ms von Ramona', text: 'Mindestens haltbar bis 03/2019. „Die sind noch gut, die waren im Angebot.“', sats: 500, coins: 1 },
  { id: 'ratgeber', name: 'Christians Bitcoin-Ratgeber', text: '„Plus 70 Prozent in 12 Kapiteln“. In jedem Kapitel steht: kaufen.', sats: 0, coins: 2 },
];
export const WICHTEL_LINES = [
  'Von Herzen. Der Kassenbon ist leider weg.',
  'War im Angebot. Alles muss raus.',
  'Lag noch im Keller, dritte Kiste von links.',
  'Umtausch ausgeschlossen. Hab ich selbst versucht.',
  'Der Wert steigt garantiert um 70 Prozent.',
  'Hab lange überlegt. Also fast eine Minute.',
  'Riecht nur am Anfang komisch.',
  'Frohes Fest. Nächstes Jahr schenken wir uns nichts.',
];
// Rückfall (allein, offline, nicht dabei, Liste nicht ladbar): Moshe wichtelt, im Ton seiner Anzeige
export const MOSHE_GIFT = {
  id: 'premium', name: 'Das Premium-Geschenk', sats: 300, coins: 0,
  text: 'Heute 0,00 € statt 4,95 €. Versand aus Zypern, Rückgabe ausgeschlossen. Im Karton: ein Gutschein für das nächste Premium-Geschenk.',
  line: 'Das Premium-Geschenk. Nur noch 12 Personen bestellen bis Heiligabend.',
};

const known = p => !!p && typeof p.id === 'string' && !!WICHTEL_GIFTS[p.g] && !!WICHTEL_LINES[p.s];

// Wer beschenkt myId? Teilnehmer nach Schlüssel sortiert (reiner Zeichenvergleich, auf jedem Gerät gleich), jeder beschenkt
// den Nächsten im Ring; zwei Teilnehmer tauschen. null = Moshe (keine Liste, weniger als zwei, selbst nicht dabei).
export function wichtelGiver(list, myId) {
  const ring = [...new Map((Array.isArray(list) ? list : []).filter(known).map(p => [p.id, p])).values()].sort((a, b) => (a.id < b.id ? -1 : 1));
  const i = ring.findIndex(p => p.id === myId);
  return ring.length >= 2 && i >= 0 ? ring[(i - 1 + ring.length) % ring.length] : null;
}

// Eigenes Päckchen packen bzw. neu packen (s = season()); senden muss der Aufrufer (online.sendWichtel)
export function packWichtel(save, s, g, line) {
  if (!s.wichteln || !known({ id: '', g, s: line })) return false;
  save.event.wichtel = { g, s: line };
  return true;
}
export const wichtelPacked = save => (known({ id: '', ...save.event?.wichtel }) ? save.event.wichtel : null);

// Ausgepacktes Wichtelgeschenk fürs Anzeigen: { moshe, name, face, gift, line }; null = noch zu
export function wichtelView(save) {
  const w = save.event?.gifts?.wichtel;
  if (!w || typeof w !== 'object') return null;
  if (w.moshe || !known({ id: '', ...w })) return { moshe: true, name: 'Moshe Hillel', face: 'sprites/moshe.png', gift: MOSHE_GIFT, line: MOSHE_GIFT.line };
  return { moshe: false, name: typeof w.from === 'string' && w.from ? w.from.slice(0, 16) : 'Dein Wichtel', face: portraitOf(w.avatar) || 'sprites/unknown.png', gift: WICHTEL_GIFTS[w.g], line: WICHTEL_LINES[w.s] };
}
export const wichtelReady = (save, s) => !!s.xmas && !save.event?.gifts?.wichtel;

// Auspacken, genau einmal, nur während der Bescherung (24.–29.12.). list/myId = online.wichtel/online.id (beides darf null sein).
// Bucht die Belohnung und merkt sich Name und Gesicht des Wichtels; spätere Änderungen der Liste ändern nichts mehr.
export function openWichtel(save, s, list, myId) {
  if (!wichtelReady(save, s)) return null;
  const p = wichtelGiver(list, myId);
  save.event.gifts.wichtel = p ? { from: String(p.nickname || ''), avatar: p.avatar, g: p.g, s: p.s } : { moshe: true };
  const v = wichtelView(save);
  save.sats += v.gift.sats;
  save.items.supercoin += v.gift.coins;
  return { ...v, sats: v.gift.sats, coins: v.gift.coins };
}
