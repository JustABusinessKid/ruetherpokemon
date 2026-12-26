// Ibiza-Welt, Paket „wetten“ (Punkt 39): wetten und schieben. Tomeu nimmt hinter dem Xtra Time Wetten auf alles an, was die Welt wirklich ausspielt (welt.js),
// jeden Ausgang kann man in der Welt verschieben (schieben.js), und das hat Folgen: Auszahlung, Limit, Kredit, Pep, Sperre, Besuch (buero.js).
// Bausteine: docs/ibiza-welt.md, was es gibt und wie man es ausprobiert: docs/ibiza/wetten.md
import { clean, P, RAUM } from './stand.js';
import { beobachte, gleiche } from './welt.js';
import buero, * as B from './buero.js';
import schieben, { ansagen, weckerHeute } from './schieben.js';
import raum from './raum.js';

const TEILE = [buero, schieben, ...(RAUM ? [raum] : [])], alle = was => TEILE.flatMap(t => t[was] || []);
const E = (id, name, text, hinweis) => ({ id: `wetten-s-${id}`, name, text, hinweis });
const sammlungen = { 'wetten-buero': { name: 'Wettbüro', text: 'Was man bei Tomeu erlebt haben kann.', eintraege: [
  E('erste', 'Der erste Schein', 'Gestempelt, gefaltet, in der Badehose.', 'Bei Tomeu hinter dem Xtra Time setzen.'), E('gewinn', 'Kasse!', 'Tomeu zählt zweimal nach.', 'Eine Wette gewinnen.'),
  E('aussenseiter', 'Außenseiter', 'Mal fünf oder mehr. Keiner hat es kommen sehen.', 'Mit einer Quote ab fünf gewinnen.'), E('mitleid', 'Mitleid zahlt', 'Hildegard hat auf den Schwächsten gesetzt. Er hat es gespürt.', 'Hildegard setzen lassen und gewinnen.'),
  E('schieber', 'Nachgeholfen', 'Die Welt hat genau das getan, was du ihr gesagt hast.', 'Einen Ausgang verschieben und darauf gewinnen.'), E('gesperrt', 'Hausverbot', 'Drei Tage ohne Tafel.', 'Beim Schieben gesehen werden.'),
  E('kredit', 'Im kleinen Heft', 'Ein Strich bei Tomeu. Pep kennt jetzt dein Gesicht.', 'Anschreiben lassen.'), E('frei', 'Glatt', 'Pep hat quittiert. Mit Füller.', 'Alle Schulden bezahlen.'),
  E('durchschaut', 'Das zweite Heft', 'Tomeu schiebt selbst. Jetzt weißt du es.', 'In den Umschlag schauen oder Ramona Buch führen lassen.'), E('klein', 'Paragraph 9', 'Viktor hat das Kleingedruckte gelesen. Ganz.', 'Mit Viktor zu Tomeu.'),
  E('umbau', 'Paragraph 2', 'Was an der Tafel steht, gilt. Micha hat dafür gesorgt, was dransteht.', 'Mit Micha an die Tafel.'), E('alle', 'Die ganze Tafel', 'Auf alles einmal gesetzt, was Tomeu anbietet.', 'Jede der zwölf Wetten einmal spielen.')],
  belohnung: [{ ab: 6, text: 'Sechs Stempel: Tomeu gibt einen aus', wirkung: { sats: 600, laune: 5 } }, { alle: true, text: 'Stammgast', wirkung: { sats: 2000, ruf: { personal: 3 } } }] } };

export default {
  id: 'wetten', clean, sammlungen, gehoert: B.gehoert, orte: Object.assign({}, ...TEILE.map(t => t.orte || {})),
  figuren: alle('figuren'), punkte: alle('punkte'), dinge: alle('dinge'), wachen: alle('wachen'), ereignisse: alle('ereignisse'), anhang: alle('anhang'), stempel: buero.stempel,
  on: {
    tag(k) { gleiche(k); B.neuerTag(k); weckerHeute(k); },
    minute(k) { gleiche(k); beobachte(k); ansagen(k); B.rechneAb(k); },
    // Eine Schiebung, die einer vom Haus sieht, fliegt auf. Wer die Sicherung zieht oder die Sprinkler anstellt (Paket chaos) und darauf gesetzt hat, ebenso
    tat(k, T) {
      if (!T.zeuge) return;
      const p = P(k), w = B.letzte || (/Hauptschalter|Sicherung|Stromausfall/i.test(T.was) ? 'strom' : /Sprinkler/i.test(T.was) ? 'regen' : '');
      if (w && (B.letzte || p.scheine.some(s => s.w === w && s.tag === k.l.tag))) B.fliegAuf(k, w, 'Das hat einer gesehen.', B.opfer || undefined);
    },
  },
};
