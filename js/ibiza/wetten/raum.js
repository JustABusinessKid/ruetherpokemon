// Ibiza-Welt, Paket „wetten“: das Hinterzimmer (Zusatzkarte „hinterzimmer“, gebaut von tools/wetten/raeume.py). Gilt nur, wenn es die Karte gibt (stand.js RAUM).
// Hinein: durch die Tür ohne Klinke in der Mauernische hinter dem Xtra Time oder durch die Tür „Privat“ in der Bar (am Podest mit dem Wandtresen, nicht beim Billard), beides erst, wenn man von Tomeu gehört hat.
// Hinaus: der Hinterausgang (einzige Tür des Raums) führt in die Mauernische.
import { hhmm } from '../kern.js';
import { P, tagName, gesperrt } from './stand.js';
import { WETTE, programm, wasserball, WB } from './welt.js';
import { auszahlen, tilgen, STEMPEL } from './buero.js';

export const HINEIN = { karte: 'hinterzimmer', at: [9, 9] }, NISCHE = [76, 80];
// Der nächste Schritt steht an der Tür: Barry steht tagsüber am Tennisplatz und am Fußballplatz (gaeste/sport.js), nicht im Xtra Time
const KENNEN = 'Wer hier hineinwill, muss wohl jemanden kennen. Barry kennt hier jeden: Er nimmt am Tennisplatz und am Fußballplatz Wetten an.';
const tuer = (id, wo, name, text) => ({ id, ...wo, name, zeichen: 'tuer', rede: [
  { wenn: k => !P(k).kennt, sagt: `${text} Auf Klopfen antwortet keiner. Dahinter läuft ein Fernseher, und jemand sagt: „Annahmeschluss.“ ${KENNEN}`, wahl: [{ text: 'Weitergehen' }] },
  { sagt: `${text} Dahinter läuft ein Fernseher.`, wahl: [{ text: 'Zweimal klopfen: „Barry schickt mich.“', wirkung: { versetze: HINEIN }, sagt: 'Ein Riegel. Die Tür geht nach innen auf. Es riecht nach Kreide und kaltem Kaffee.' }, { text: 'Weitergehen' }] }] });
// Der Fernseher zeigt, was heute auf der Tafel steht und wie es steht
const ticker = k => { const tag = k.l.tag, l = programm(tag).map(W => (k.l.min >= W.um(tag) ? W.aus(k, tag).text : W.id === 'wasserball' && k.l.ereignisse.includes(WB) ? `Wasserball läuft: ${wasserball(k, tag, k.l.min).text}` : `${W.name} um ${hhmm(W.um(tag))}`)); return `Auf dem Fernseher läuft ein Band mit Tomeus Handschrift: ${l.join(' · ')}.`; };
export default {
  // zugang: Die Karte hängt am Türnetz (welt.tuer), also führt auch die Reise („Hin“ beim Gerücht, Spur zum Ziel) durch die Tür. Ohne Tipp bleibt sie auch dann zu
  orte: { hinterzimmer: { licht: 0.15, klang: [{ rauschen: { laut: 0.22, tief: 900, welle: 0.1 } }], zugang: [{ wenn: k => !!P(k).kennt, sonst: `Eine graue Tür ohne Klinke. Auf Klopfen antwortet keiner. ${KENNEN}` }] } },
  punkte: [
    tuer('wetten-hintertuer', { karte: 'out', at: NISCHE }, 'Tür ohne Klinke', 'Eine graue Tür in der Mauernische hinter dem Xtra Time. Keine Klinke, kein Schild, ein Guckloch.'),
    tuer('wetten-privat', { karte: 'xtra-time', at: [2, 12] }, 'Tür „Privat“', 'Am Ende des Podests, hinter dem Wandtresen, eine Tür mit dem Schild „Privat“. Darunter, mit Kugelschreiber: „Wirklich.“'),
    { id: 'wetten-kasse', ort: 'hinterzimmer', platz: 'kasse', name: 'Kasse', zeichen: 'safe', rede: [{ sagt: k => { const p = P(k); return `Ein Tresor, darauf eine Geldkassette und ein Stempelkissen. ${p.kasse ? `Für dich liegen ${p.kasse} Sats bereit.` : 'Für dich liegt nichts bereit.'}${p.schuld ? ` Im kleinen Heft stehen ${p.schuld} Sats, fällig ${tagName(p.frist)} früh.` : ''}${gesperrt(k) ? ' Hausverbot hin oder her: Ausgezahlt wird immer.' : ''}`; }, wahl: [auszahlen, tilgen,
      { text: 'Ins zweite Heft im Tresor schauen', wenn: k => !P(k).chef, chance: { kunst: 'technik', basis: 0.35 }, gut: { sagt: 'Tomeu sieht zum Fernseher. Im Tresor liegt ein zweites Heft, dünner als das erste: Datum, Spiel, eine Seite, ein Betrag für den, der pfeift oder zählt. Tomeu schiebt selbst.', wirkung: [{ wirkung: k => { P(k).chef = 1; } }, { wirkung: STEMPEL.durchschaut }] },
        schlecht: { sagt: 'Tomeu räuspert sich, ohne aufzusehen. Die Tresortür geht von selbst zu. So etwas gibt es.', wirkung: { laune: -1 } } },
      { text: 'Zumachen' }] }] },
    { id: 'wetten-fernseher', ort: 'hinterzimmer', platz: 'bildschirm', i: 0, name: 'Fernseher', schirm: [{ wenn: { ereignis: 'gastro-spiel' }, zeigt: 'fussball' }, { wenn: { ereignis: 'weltlauf-stromausfall' }, zeigt: 'aus' }, { zeigt: 'kurs' }], rede: [{ wenn: { ereignis: 'weltlauf-stromausfall' }, sagt: 'Der Fernseher ist schwarz. Tomeu schreibt im Dunkeln weiter. Er braucht kein Licht, nur Kreide.' }, { sagt: ticker }] },
  ],
};
export { WETTE };
