// Ibiza-Welt, Paket „markt“: das Kassenbuch in der Tasche. Umsatz, Lager mit Tagespreis, offene Mieten, die letzten Buchungen und immer der nächste Schritt.
import { REG, hat, hhmm } from '../kern.js';
import { P, stufe, STUFEN, VORTEIL, woIst, michaDabei, KISTE, POOL } from './stand.js';
import { BEUTE, naechsteBeute } from './beute.js';
import { waren, heissWare, preis, wozu, wo, gesucht, gruppenName, nachfrage } from './handel.js';
import { laeuft, mieten, stand } from './verleih.js';
import { DAVE_TEXT } from './dave.js';
import { fehltNoch, FUNDORT, strenge } from './gold.js';
import { gewarnt } from './razzia.js';

// Was jetzt dran ist: [Text, Ziel für den Wegweiser]. Das Dringendste zuerst
export function schritt(k) {
  const p = P(k), s = stand(k), lager = Object.values(p.kiste).reduce((a, b) => a + b, 0);
  if (gewarnt(k)) return [`Kontrolle um ${hhmm(p.razzia.um)} am Pool. ${heissWare(k).length ? 'Ware in Michas Kiste, in der Hecke südlich vom Pool. ' : ''}${laeuft(k) && !p.razzia.pause ? 'Tafel am Pool umdrehen.' : ''}`.trim(), heissWare(k).length ? KISTE : POOL];
  if (s.will.length) return [`Liege ${s.will[0] + 1} am Pool Palace winkt. Hingehen und fragen, sonst gibt es nur die halbe Miete.`, POOL];
  if (!laeuft(k) && p.miete.kasse > 0) return [`Kasse machen: ${p.miete.kasse} Sats liegen an der Tafel am Pool Palace.`, POOL];
  if (s.wartet.length && s.frei.length) return [`An der Tafel am Pool Palace ${s.wartet.length === 1 ? 'wartet ein Kunde' : `warten ${s.wartet.length} Kunden`} auf eine Liege.`, POOL];
  if (waren(k).some(id => heissWare(k).includes(id))) return [`Verkaufen. ${wo(k)} Seine Kiste steht in der Hecke südlich vom Pool Palace und nimmt immer an.`, (!michaDabei(k) && woIst(k, 'familie-micha')) || KISTE];
  if (!laeuft(k) && k.l.min < 600 && !k.l.wetter.nass) return ['Handtücher auf zehn Liegen legen, an der Tafel am Pool Palace. Ab zehn wird vermietet.', POOL];
  const f = fehltNoch(k);
  if (f.length && f.length < 3) return [`Für Goldbändchen fehlt noch: ${FUNDORT[f[0]][0]}.`, FUNDORT[f[0]][1]];
  if (!f.length) return ['Material für Goldbändchen ist da. Gebastelt wird am Tisch im eigenen Zimmer.', '@zimmer'];
  if (lager) return [`In Michas Kiste liegen noch ${lager} Stück von dir.`, KISTE];
  const B = naechsteBeute(k, gesucht(k.l.tag));
  return B ? [`${B.name} einstecken: ${raum(B)}. Gesucht wird heute ${gruppenName(gesucht(k.l.tag))}.`, null] : ['Heute ist nichts mehr zu holen. Morgen steht alles wieder da.', null];
}
const RAUM = { spa: 'im Spa', 'la-sal': 'im La Sal', 'lobby-palace': 'in der Lobby', 'xtra-time': 'im Xtra Time', 'dona-palazzo': 'im Il Palazzo', kongress: 'im Kongress' };
const DRAUSSEN = { aschenbecher: 'vor der Lobby', eiszange: 'an der Poolbar Bossa', schlaeger: 'am Minigolf', koenig: 'an der Kinderterrasse', flamingo: 'am Pool White Island' };
const raum = B => RAUM[B.karte] || DRAUSSEN[B.id] || 'am Pool Palace';
const buchung = (k, e) => `${e.tag === k.l.tag ? hhmm(e.min) : 'früher'} ${e.text}${e.sats ? ` (${e.sats > 0 ? '+' : '−'}${Math.abs(e.sats)})` : ''}`;
const seite = (text, id) => ({ text, weiter: id });
const NAV = [seite('Lager', 'lager'), seite('Mieten und Dave', 'mieten'), seite('Letzte Buchungen', 'buchungen'), seite('Preise von heute', 'preise')];

const BUCH = { id: 'markt-buch', name: 'Kassenbuch', bild: 'ibiza-welt/markt/kassenbuch', ohneMerk: true, rede: [
  { id: 'heute', sagt: k => { const p = P(k), s = stufe(k); return `Umsatz heute: ${p.heute} Sats, insgesamt ${p.gesamt}. Bei Micha: ${STUFEN[s][1]}${STUFEN[s + 1] ? `, ab ${STUFEN[s + 1][0]} ${STUFEN[s + 1][1]} (${VORTEIL[s + 1]})` : ''}. ${p.hitze >= 45 ? 'Das Haus schaut sehr genau hin.' : p.hitze >= 20 ? 'Das Haus wird aufmerksam.' : 'Es ist ruhig.'} Als Nächstes: ${schritt(k)[0]}`; }, wahl: [
    { text: 'Den Weg zeigen', wenn: k => !!schritt(k)[1], sagt: k => schritt(k)[0], wirkung: k => { k.s.flags['ziel-ort'] = schritt(k)[1]; } }, ...NAV, { text: 'Zumachen' }] },
  { id: 'lager', nur: true, sagt: k => { const p = P(k), l = waren(k); return `Dabei: ${l.length ? l.slice(0, 8).map(id => `${hat(k.s, id)} × ${REG.dinge.get(id).name} zu ${preis(k, id)}`).join(', ') : 'nichts'}. In der Kiste: ${Object.entries(p.kiste).map(([id, n]) => `${n} × ${REG.dinge.get(id)?.name || id}`).join(', ') || 'nichts'}.${hat(k.s, 'markt-goldband') || p.gold.um >= 1 ? ` Goldbändchen: Güte ${p.gold.q}, im Umlauf ${Math.round(p.gold.um)}. Unter Güte ${strenge(k)} fragt das Personal.` : ''} Noch zu holen: ${BEUTE.filter(B => k.s.einmal[`markt-weg-${B.id}`] !== k.l.tag).length} von ${BEUTE.length} Dingen.`; }, wahl: [seite('Zurück zu heute', 'heute'), { text: 'Zumachen' }] },
  { id: 'mieten', nur: true, sagt: k => { const p = P(k), m = mieten(k); return `${laeuft(k) ? `Verleih offen, ${p.miete.preis} je Stunde. Offene Mieten: ${m.join(', ') || 'keine'}.` : 'Der Verleih ist zu.'} In der Dose: ${p.miete.kasse} Sats. Beschwerden heute: ${p.miete.klagen}. ${DAVE_TEXT[p.dave.st]}`; }, wahl: [seite('Zurück zu heute', 'heute'), { text: 'Zumachen' }] },
  { id: 'buchungen', nur: true, sagt: k => P(k).buch.slice(-6).reverse().map(e => buchung(k, e)).join(' · ') || 'Noch keine Buchung. Eine sehr saubere Seite.', wahl: [seite('Zurück zu heute', 'heute'), { text: 'Zumachen' }] },
  { id: 'preise', nur: true, sagt: k => `${wozu(k)}${['metall', 'textil', 'tisch', 'deko', 'essen', 'spiel', 'technik'].map(g => `${gruppenName(g)} ${Math.round(nachfrage(k.l.tag, g) * 100)} %`).join(', ')}. Jedes weitere Stück vom Gleichen bringt ein Viertel weniger.`, wahl: [seite('Zurück zu heute', 'heute'), { text: 'Zumachen' }] },
] };
export default { dinge: [{ id: 'markt-kassenbuch', name: 'Kassenbuch', bild: 'ibiza-welt/markt/kassenbuch', stapel: 1, text: 'Umsatz, Lager, offene Mieten. In Spiegelschrift.', benutzen: { bleibt: true, wirkung: { tun: { rede: BUCH } }, sagt: '' } }] };
