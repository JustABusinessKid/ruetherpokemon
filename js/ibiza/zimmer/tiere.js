// Ibiza-Welt, Paket „zimmer“, Punkt 24: Handtuch-Tiere. Jeden Urlaubstag faltet die Putzkolonne ein anderes aufs Bett, je nach
// Wochentag, Trinkgeld auf dem Kopfkissen, Ruf beim Personal, Wetter, Zufall und dem, was im Schrank liegt. Wer eines zerlegt oder
// mitnimmt, bekommt am nächsten Tag die beleidigte Rolle. Die Sammlung heißt zimmer-tiere (feste Kennung).
import { rnd, hashStr } from '../kern.js';
import { m, zahl, imFach } from './gemein.js';

const B = 'ibiza-welt/zimmer/t-';
export const WOCHE = ['schwan', 'elefant', 'hund', 'hase', 'krebs', 'schildkroete', 'schnecke']; // Montag bis Sonntag
export const TIERE = [
  { id: 'schwan', name: 'Schwan', text: 'Der Klassiker. Zwei Handtücher, ein Hals, null Stabilität.', hinweis: 'Liegt montags auf dem Bett.' },
  { id: 'elefant', name: 'Elefant', text: 'Der Rüssel ist ein Gästehandtuch. Er zeigt zur Minibar.', hinweis: 'Dienstags.' },
  { id: 'hund', name: 'Dackel', text: 'Lang, flach, treu. Er bewacht die Fernbedienung.', hinweis: 'Mittwochs.' },
  { id: 'hase', name: 'Hase', text: 'Die Ohren stehen. Noch.', hinweis: 'Donnerstags.' },
  { id: 'krebs', name: 'Krebs', text: 'Die Scheren halten die Speisekarte vom Zimmerservice.', hinweis: 'Freitags.' },
  { id: 'schildkroete', name: 'Schildkröte', text: 'Der Panzer ist das Badetuch. Sie hat es nicht eilig. Sie hat Urlaub.', hinweis: 'Samstags.' },
  { id: 'schnecke', name: 'Schnecke', text: 'Ein Handtuch, sehr ordentlich gerollt. Mit Fühlern aus Wattestäbchen.', hinweis: 'Sonntags.' },
  { id: 'schlange', name: 'Schlange', text: 'Ein Handtuch, gerollt, zwei Knopfaugen. Offiziell eine Schlange.', hinweis: 'An Tagen, an denen die Putzkolonne wenig Zeit hat.' },
  { id: 'hai', name: 'Hai', text: 'Die Rückenflosse ragt aus der Bettdecke. Jemand hatte Spaß.', hinweis: 'Kommt, wann er will.' },
  { id: 'affe', name: 'Affe', text: 'Hängt am Kleiderbügel über dem Bett. Mit deiner Zimmerservice-Karte im Arm.', hinweis: 'Ab 200 Sats auf dem Kopfkissen.' },
  { id: 'herz', name: 'Schwanenherz', text: 'Zwei Schwäne, die Hälse ein Herz. Mit Rosenblättern aus dem Lobbygesteck.', hinweis: 'Ab 300 Sats Trinkgeld. Samstags manchmal auch so.' },
  { id: 'pfau', name: 'Pfau', text: 'Fünf Handtücher, aufgefächert. Das Trinkgeld hat gewirkt.', hinweis: 'Ab 500 Sats Trinkgeld.' },
  { id: 'krake', name: 'Krake', text: 'Acht Arme. In jedem ein Fläschchen aus dem Bad.', hinweis: 'Sonntags, wenn das Personal dich mag.' },
  { id: 'dino', name: 'Tyrannosaurus', text: 'Die Arme sind Waschlappen. Zu kurz für die Minibar.', hinweis: 'Nur für Gäste mit sehr gutem Ruf beim Personal.', geheim: true },
  { id: 'fledermaus', name: 'Fledermaus', text: 'Hängt kopfüber an der Gardinenstange. Sie hat den Tag verschlafen, wie du.', hinweis: 'Nach einem Tag mit dem Schild an der Tür.', geheim: true },
  { id: 'ente', name: 'Ente', text: 'Eine Badeente aus Frottee. Passend zum Wetter, sagt der Zettel.', hinweis: 'Nur wenn es beim Zimmermachen nass ist.' },
  { id: 'schwein', name: 'Sparschwein', text: 'Mit Schlitz im Rücken. Ein Wink. Mit dem ganzen Handtuch.', hinweis: 'Nach drei Tagen ohne Trinkgeld.', geheim: true },
  { id: 'cool', name: 'Der Coole', text: 'Ein Schwan mit deiner Sonnenbrille. Sie steht ihm besser.', hinweis: 'Wenn deine Sonnenbrille im Schrank liegt.', geheim: true },
  { id: 'brite', name: 'Der Engländer', text: 'Ein Handtuch-Mann, rot angemalt, mit deinem Dosenbier im Arm. Das Bier ist jetzt warm.', hinweis: 'Wenn ein Dosenbier im Schrank liegt.', geheim: true },
  { id: 'rolle', name: 'Die beleidigte Rolle', text: 'Ein Handtuch. Gerollt. Daneben ein Zettel: „Bitte Tiere nicht zerlegen.“', hinweis: 'Für alle, die gestern ein Tier zerlegt oder mitgenommen haben.', geheim: true },
].map(T => ({ ...T, eid: `zimmer-t-${T.id}`, bild: `${B}${T.id}` }));
export const TIER = Object.fromEntries(TIERE.map(T => [T.id, T]));

// Welches Tier die Putzkolonne heute faltet (null = keins). Seltene Tiere kommen sicher, solange sie im Album fehlen, danach nur manchmal.
export function tierFuer(k) {
  const s = k.s, tip = zahl(k, 'tip'), ruf = s.ruf.personal || 0, alt = m(k, 'tier') || '', wt = k.l.wt, r = n => rnd(k.l.tag, 2412, n);
  const da = id => s.alben['zimmer-tiere']?.[`zimmer-t-${id}`] != null, selten = (id, p) => !da(id) || r(hashStr(id) % 997) < p;
  if (zahl(k, 'tier-zorn') > 0) return 'rolle';
  if (ruf <= -8) return null; // Ärger mit dem Personal: heute nur ein gefaltetes Handtuch
  const kand = [];
  if (imFach(k, 'schrank', 'zimmer-sonnenbrille') && selten('cool', 0.3)) kand.push('cool');
  if (imFach(k, 'schrank', 'dosenbier') && selten('brite', 0.3)) kand.push('brite');
  if (tip >= 500 && selten('pfau', 0.6)) kand.push('pfau');
  if (tip >= 300 && selten('herz', 0.5)) kand.push('herz');
  if (tip >= 200 && selten('affe', 0.5)) kand.push('affe');
  if (zahl(k, 'ohne-tip') >= 3 && selten('schwein', 0.3)) kand.push('schwein');
  if (zahl(k, 'dnd-war') && selten('fledermaus', 1)) kand.push('fledermaus');
  if (k.l.wetter.nass && selten('ente', 0.5)) kand.push('ente');
  if (ruf >= 15 && selten('dino', 0.25)) kand.push('dino');
  if (ruf >= 5 && wt === 6 && selten('krake', 0.5)) kand.push('krake');
  if (wt === 5 && r(1) < 0.25) kand.push('herz');
  if (r(2) < 0.3) kand.push(['schlange', 'hai'][Math.floor(r(3) * 2)]);
  kand.push(WOCHE[wt], WOCHE[(wt + 1) % 7]);
  return kand.find(id => id !== alt);
}

export const sammlungen = {
  'zimmer-tiere': { name: 'Handtuch-Tiere', text: 'Jeden Urlaubstag faltet die Putzkolonne ein anderes aufs Bett. Fotografieren genügt.', bild: `${B}schwan`,
    eintraege: TIERE.map(T => ({ id: T.eid, name: T.name, text: T.text, hinweis: T.hinweis, geheim: !!T.geheim, bild: T.bild })),
    belohnung: [{ ab: 3, text: 'Drei Tiere', wirkung: { sats: 400 } },
      { ab: 7, text: 'Sieben Tiere: ein Handtuch extra', wirkung: { gib: { handtuch: 1 }, ruf: { personal: 2 }, tagebuch: 'Die Putzkolonne hat gemerkt, dass jemand ihre Tiere sammelt.' } },
      { ab: 12, text: 'Zwölf Tiere', wirkung: { sats: 1500, ruf: { personal: 4 } } },
      { alle: true, text: 'Alle zwanzig: Ehren-Falter', wirkung: { sats: 5000, gib: { 'zimmer-bademantel': 1 }, sammle: { 'zimmer-garderobe': 'zimmer-bademantel' }, ruf: { personal: 10 }, tagebuch: 'Alle Handtuch-Tiere gesehen. Die Putzkolonne hat einen Bademantel dagelassen. Mit Schleife.' } }] },
};

// Das Tier von heute liegt am Kopfende des Betts. Ein Punkt je Tier (sichtbar ist nur das, das gerade da liegt).
const weg = (T, text) => ({ flag: { 'zimmer-tier-zorn': '+1' }, flagWeg: 'zimmer-tier', ruf: { personal: -2 }, merkeBei: { 'gaeste-putzkolonne': { tier: '+1' } }, zaehle: 'zimmer-tier-weg', tagebuch: text });
export const punkte = TIERE.map(T => ({ id: `zimmer-tier-${T.id}`, ort: '@zimmer', at: [1.6, 20.2], name: `Handtuch-Tier: ${T.name}`, bild: T.bild, ohneZeichen: true, wenn: k => m(k, 'tier') === T.id, ohneMerk: true, rede: [
  { sagt: k => `${T.text}${k.s.alben['zimmer-tiere']?.[T.eid] != null ? ' Schon im Album.' : ''}`, wahl: [
    { text: 'Fotografieren (ins Album)', wenn: { nicht: { gesammelt: { 'zimmer-tiere': [T.eid] } } }, dauert: 2, wirkung: { sammle: { 'zimmer-tiere': T.eid }, effekt: { art: 'blitzt' }, laune: 2 }, sagt: 'Klick. Im Album.' },
    { text: 'Zerlegen (ein Handtuch mehr)', wenn: { nicht: { hat: { handtuch: 3 } } }, wirkung: { gib: { handtuch: 1 }, ...weg(T, `${T.name} zerlegt. Es war nur ein Handtuch. Sagt man sich.`) },
      sagt: T.id === 'rolle' ? 'Die Rolle war schon ein Handtuch. Jetzt ist sie auch noch beleidigter.' : 'Ein Handtuch. Zwei Papieraugen schauen dich vom Boden an.' },
    { text: 'Mitnehmen', wirkung: { gib: { 'zimmer-tier': 1 }, ...weg(T, `${T.name} vom Bett mitgenommen.`) }, sagt: 'Eingepackt. Die Putzkolonne zählt morgen nach.' },
    { text: 'Liegen lassen' }] }] }));
