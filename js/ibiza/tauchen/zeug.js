// Ibiza-Welt, Paket „tauchen“: Ausrüstung (Maske, Schnorchel, Flossen, Lampe: leihen, kaufen, finden), Fundsachen als Dinge, die Sammlung „Unter Wasser“,
// und wo man davon hört.
import { wirke, hat, nimm, gilt, REG } from '../kern.js';
import { T, BILD, ALBUM, MASKE, SCHNORCHEL, FLOSSEN, LAMPE, mein } from './tauchen.js';

const PEPE = 'strand-verleiher';
const leihe = (ding, pfand) => k => { mein(k).leih[ding] = k.l.tag; wirke({ merke: { tauchzeug: '+1' } }, k); if (pfand) k.s.flags[T('pfand')] = (k.s.flags[T('pfand')] | 0) + pfand; };
export const dinge = {
  [MASKE]: { name: 'Taucherbrille', text: 'Drückt, beschlägt, hilft. Die Luft reicht ein Viertel länger, und man sieht, was im Sand liegt.', platz: 'augen', stapel: 1, zeichne: { form: 'brille', farbe: '#2D9CDB' } },
  [SCHNORCHEL]: { name: 'Schnorchel', text: 'Wo es flach ist (Becken, Badezone), reicht die Luft damit viel länger. Tiefer ist er nur ein Rohr.', stapel: 1, bild: BILD('schnorchel') },
  [FLOSSEN]: { name: 'Flossen', text: 'Unter Wasser so schnell wie an Land. Die Strömung an der Kante zieht nicht mehr.', platz: 'fuss', stapel: 1, zeichne: { form: 'schuhe', farbe: '#27AE60' } },
  [LAMPE]: { name: 'Wasserdichte Lampe', text: 'Nachts und im Wrack sieht man damit die Hand vor der Maske. Und die Hand sieht etwas.', stapel: 1, bild: BILD('lampe') },
  [T('ring')]: { name: 'Ring vom Meeresgrund', text: 'Gold, innen „Für immer, G.“. Die Rezeption zahlt Finderlohn. Micha zahlt mehr und fragt nicht.', stapel: 3, tags: ['diebesgut'], hehler: 700, bild: BILD('ring') },
  [T('brille')]: { name: 'Sonnenbrille mit Algen', text: 'Lag drei Wochen auf Grund. Sitzt wie angegossen. Riecht auch so.', platz: 'augen', stapel: 1, tags: ['sonnenbrille'], zeichne: { form: 'brille', farbe: '#2F6B4A' } },
  [T('karte')]: { name: 'Aufgeweichte Zimmerkarte', text: 'Die Nummer ist abgewaschen. An der Rezeption freut sich jemand, an einer Tür piept nichts mehr.', stapel: 3, bild: BILD('karte') },
  [T('muenze')]: { name: 'Antike Münze', text: 'Ein Kopf mit Lorbeer. Der Krake hat sie poliert.', stapel: 5, tags: ['diebesgut'], hehler: 1200, bild: BILD('muenze') },
  [T('amphore')]: { name: 'Amphore', text: 'Zweitausend Jahre unter Wasser, jetzt im Handtuch. Das darf man nicht. Micha kennt jemanden.', stapel: 3, tags: ['diebesgut'], hehler: 1500, bild: BILD('amphore') },
  [T('ware')]: { name: 'Kiste ohne Aufschrift', text: 'Aus der Grotte. Schwer, vernagelt, riecht nach Tabak und Ärger.', stapel: 2, tags: ['diebesgut'], hehler: 900, bild: BILD('kiste') },
  [T('kappe')]: { name: 'Badekappe aus dem Ansauggitter', text: 'Rosa, mit Blümchen. Hat drei Tage die Pumpe aufgehalten.', platz: 'kopf', stapel: 1, zeichne: { form: 'kappe', farbe: '#F27BA0' } },
  [T('koffer')]: { name: 'Koffer vom Meeresgrund', text: 'Das Meer hat ihn gebracht. Das Schloss ist auf. Aufmachen.', stapel: 2, bild: BILD('koffer'), benutzen: { wirkung: { gib: { dosenbier: 2 }, sats: 150, laune: 4 }, sagt: 'Zwei Dosen, ein nasser Roman, ein Umschlag mit 150 Sats. Der Roman bleibt hier.', bleibt: false } },
};
// Pepe am Wassersport verleiht und verkauft. Geliehenes holt er abends wieder ab (on.tag), das Pfand kommt dann zurück.
const fehlt = d => ({ nicht: { hat: d } });
export const anhang = [{ figur: PEPE, wahl: [
  { text: 'Taucherbrille leihen (60 Sats, 100 Pfand)', wenn: fehlt(MASKE), kostet: { sats: 160 }, pleite: 'Sechzig Miete, hundert Pfand. So viel ist nicht da.', sagt: '„Reinspucken, verreiben, ausspülen. Fragen Sie nicht, machen Sie.“ Abends holt er sie wieder ab.', wirkung: [{ wirkung: { gib: MASKE, trage: MASKE } }, { wirkung: leihe(MASKE, 100) }] },
  { text: 'Schnorchel leihen (40 Sats)', wenn: fehlt(SCHNORCHEL), kostet: { sats: 40 }, pleite: 'Vierzig Sats. Für ein Rohr.', sagt: '„Oben offen lassen. Das ist das ganze Geheimnis.“', wirkung: [{ wirkung: { gib: SCHNORCHEL } }, { wirkung: leihe(SCHNORCHEL, 0) }] },
  { text: 'Taucherbrille kaufen (500 Sats)', wenn: k => !hat(k.s, MASKE) || mein(k).leih[MASKE] != null, kostet: { sats: 500 }, pleite: 'Fünfhundert Sats. Leihen ist billiger.', sagt: '„Dann gehört sie Ihnen. Mit allem, was drin wohnt.“', wirkung: [{ wenn: fehlt(MASKE), wirkung: { gib: MASKE, trage: MASKE } }, { wirkung: k => { delete mein(k).leih[MASKE]; } }] },
  { text: 'Lampe vom Nachtangeln kaufen (400 Sats)', wenn: fehlt(LAMPE), kostet: { sats: 400 }, pleite: 'Vierhundert Sats. Im Dunkeln ist es gratis.', sagt: '„Wasserdicht bis zehn Meter. Danach ist es eh egal.“', wirkung: { gib: LAMPE } },
  { text: 'Haben Sie auch Flossen?', wenn: fehlt(FLOSSEN), sagt: '„Hatte ich. Einer hat sie nicht zurückgebracht. Der Fischer sagt, sie liegen im Wrack hinter der Kante. Ich sage: Pfand ist Pfand.“', wirkung: { merke: { flossen: 1 } } },
  { text: 'Was liegt da unten?', sagt: '„Hinter der Leine: Seegras, drei Anker, die Kette von der Glockenboje. Hinter der Kante: ein Wrack und alte Krüge. Im Osten ein Loch im Fels. Und alles, was meine Kunden verlieren.“', wirkung: { merke: { tauchen: 1 } } },
] }];
const E = (id, name, text, hinweis, geheim) => ({ id: T(`s-${id}`), name, text, hinweis, ...(geheim && { geheim: true }) });
export const sammlungen = { [ALBUM]: { name: 'Unter Wasser', text: 'Was es nur unten gibt.', eintraege: [
  E('meer', 'Meeresgrund', 'Sand in Rippen, Seegras, Stille.', 'Im Meer schwimmen, dann „Abtauchen“.'), E('becken', 'Becken von unten', 'Fliesen, Lampen, Beine.', 'In einem der drei großen Becken abtauchen.'),
  E('minute', 'Eine Minute unten', 'Sechzig Sekunden ohne Luft holen.', 'Mit Maske und Schnorchel geht es leichter.'), E('husten', 'Hustend aufgetaucht', 'Das Meer hat gewonnen.', 'Passiert von selbst.', true),
  E('rekord', 'An der Tafel', 'Der Bademeister hat mitgezählt.', 'Im Becken tauchen, wenn einer vom Haus zusieht, und lange unten bleiben.'), E('fund', 'Fundsache', 'Etwas blinkt im Sand.', 'In der Badezone, jeden Tag woanders.'),
  E('krake', 'Der Krake', 'Wohnt in der Amphore und sammelt Glänzendes.', 'Hinter der Kante, in der Mitte.'), E('amphore', 'Amphoren', 'Zweitausend Jahre alt. Liegen gelassen oder nicht.', 'Drei Stellen an der Kante.'),
  E('wrack', 'Das Wrack', 'Ein Fischerboot, auf die Seite gelegt.', 'Hinter der Kante. Drinnen ist es schwarz.'), E('anker', 'Anker gelichtet', 'Das Boot oben weiß es noch nicht.', 'Unter dem Boot im Westen.'),
  E('netz', 'Versteck unterm Boot', 'Da sucht keiner.', 'Unter dem Boot in der Mitte hängt ein Netz.'), E('schraube', 'Schraube befreit', 'Ein Netz weniger im Propeller.', 'Unter dem Boot im Osten.'),
  E('kiste', 'Versenkte Kiste', 'Was die Schmuggler über Bord geworfen haben.', 'Am Morgen nach einer Schmuggelnacht.'), E('treibgut', 'Treibgut', 'Was sich das Meer vom Strand geholt hat.', 'Am Tag nach dem Gewitter.'),
  E('glocke', 'An der Kette gezogen', 'Oben läutet es. Keiner weiß, wer.', 'Unter der Glockenboje.'), E('insel', 'Unter der Badeinsel', 'Vier Tonnen, vier Ketten, ein Dosenfriedhof.', 'Vor dem Strand in der Mitte.'),
  E('reuse', 'Die Reuse', 'Der Fischer hat Besuch gehabt.', 'Wo morgens das Fischerboot liegt.'), E('riff', 'Der Liegenstapel', 'Fünf Liegen, bewachsen.', 'Am Riff im Westen.'),
  E('grotte', 'Die Grotte', 'Luft, Fels, eine Laterne.', 'Im Osten führt ein Loch in den Fels.'), E('gang', 'Die Stahltür', 'Dahinter geht es unter dem Hotel weiter.', 'Am Ende des Gangs in der Grotte.'),
  E('bar', 'Unter der Bar', 'Hocker, Becher, Strohhalme.', 'Pool Palace, im schmalen Teil.'), E('pumpe', 'Das Ansauggitter', 'Eine Badekappe hält alles auf.', 'Im ovalen Pool.'), E('fenster', 'Fenster zum Pumpenraum', 'Drinnen isst einer sein Brötchen.', 'Im ovalen Pool, in der Wand.'),
  E('beine', 'Beine', 'Von unten sehen alle gleich aus.', 'Tagsüber, wo geschwommen wird.'), E('leine', 'Unter der Trennleine', 'Der Teil für Leute mit goldenem Bändchen.', 'Pool White Island.'), E('wagen', 'Golfwagen von unten', 'Vier Räder, ein Handschuhfach.', 'Nur wenn einer im Becken liegt.', true),
  E('muenzen', 'Wunschmünzen', 'Die Wünsche anderer Leute.', 'Im Wasserbecken am Il Palazzo.'), E('nacht', 'Nachts unten', 'Mit Lampe ist es ein anderes Meer.', 'Nachts tauchen, mit Lampe.'),
], belohnung: [{ ab: 8, text: 'Acht Sachen von unten', wirkung: { sats: 400, laune: 6 } }, { ab: 18, text: 'Achtzehn Sachen von unten', wirkung: { sats: 900, ruf: { familie: 5 } } }] } };

export const on = { tag(k) { // Pepe holt Geliehenes ab, Pfand zurück
  const m = mein(k), l = Object.entries(m.leih).filter(([, t]) => t < k.l.tag); if (!l.length) return;
  for (const [d] of l) { delete m.leih[d]; if (hat(k.s, d)) nimm(k.s, d); }
  const pfand = k.s.flags[T('pfand')] | 0; delete k.s.flags[T('pfand')];
  wirke({ sagt: `Pepe hat abends eingesammelt: ${l.map(([d]) => REG.dinge.get(d)?.name || d).join(', ')}.${pfand ? ` ${pfand} Sats Pfand zurück.` : ''}`, ...(pfand && { sats: pfand }) }, k);
} };
// „Man hört“: bis man das erste Mal unten war; und am Morgen nach den Schmugglern
export function gehoert(k) {
  const out = [];
  if (!k.s.zaehler?.[T('ab')]) out.push({ jetzt: false, text: 'Unter der Bojenleine soll allerhand liegen. Pepe verleiht Taucherbrillen.', wann: 'bei Sonne', ort: 'wassersport' });
  if (gilt({ gestern: 'nachts-schmuggel', einmal: T('kiste') }, k)) out.push({ jetzt: true, text: 'Heute Nacht hat ein Boot ohne Licht etwas über Bord geworfen.', wann: 'liegt noch unten', ort: 'strand-mitte' });
  return out;
}
