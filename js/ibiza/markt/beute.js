// Ibiza-Welt, Paket „markt“, Punkt 2: zwanzig Dinge, die man heute einstecken kann. Jedes steht sichtbar an seinem Ort, fehlt nach der Tat, liegt am nächsten
// Morgen wieder da, und das Haus zählt mit: Zettel in der Lücke, ab dem dritten Mal eine Kette.
import { REG, hat, nimm, wirke } from '../kern.js';
import { P, sag, heiz, KASSENBUCH } from './stand.js';

const BILD = n => `ibiza-welt/markt/${n}`;
// [Kennung, Name, mit Artikel, Warengruppe, Grundpreis, Karte, Feld, Reiz und Risiko, Zusätze]
// schwere/r: wie es in die Akte kommt und wie weit es einer sieht · sperrig: passt in keine Tasche, man trägt es sichtbar · danach: was es am Ort auslöst
const LISTE = [
  ['aschenbecher', 'Aschenbecher', 'den Aschenbecher', 'metall', 40, 'out', [58, 63], 'Massiv, mit Hoteladler. Steht vor der Lobby, da raucht immer einer.'],
  ['hausschuhe', 'Hausschuhe', 'die Hausschuhe', 'textil', 60, 'spa', [30, 5], 'Frottee, Einheitsgröße. In der Umkleide stehen sie, als hätte sie keiner gezählt. Es hat sie einer gezählt.'],
  ['salzstreuer', 'Salzstreuer', 'den Salzstreuer', 'tisch', 25, 'la-sal', [3.45, 15.5], 'Klein, unauffällig, halb voll. Zu den Mahlzeiten schauen hier alle.', { schwere: 5 }],
  ['kissen', 'Zierkissen', 'das Zierkissen', 'textil', 70, 'lobby-palace', [33.9, 11], 'Türkis, mit Knopf. Die Rezeption schaut genau auf dieses Sofa.', { r: 9 }],
  ['schild', 'Schild „Bitte nicht reservieren“', 'das Schild', 'deko', 120, 'out', [66, 98], 'Hängt an der ersten Reihe. Darunter liegen vierzig Handtücher.', { sperrig: ['schild', '#F4F4EE'], danach: { sagt: 'Ohne Schild ist es nicht verboten. Sagt Viktor.', wirkung: { ruf: { englaender: 1 } } } }],
  ['tuchberg', 'Handtuchberg', 'den Handtuchberg', 'textil', 150, 'out', [56, 116], 'Zehn Stück, frisch gestapelt, neben der Ausgabe. Für Liegen reicht das einen ganzen Tag.', { sperrig: ['handtuch', '#FFFFFF'], schwere: 15 }],
  ['ananas', 'Deko-Ananas', 'die Ananas', 'essen', 90, 'la-sal', [20.5, 13.4], 'Steht oben auf dem Obst. Seit Montag dieselbe. Der Koch grüßt sie.', { r: 9 }],
  ['palme', 'Zimmerpalme', 'die Zimmerpalme', 'deko', 200, 'lobby-palace', [9, 12], 'Echt. Mit Topf. Man kann sie tragen und so tun, als wäre man dahinter.', { sperrig: ['blumen', '#3CA050'], schwere: 15, danach: { sagt: 'Dahinter war die Steckdose. Jetzt sitzt da schon jemand mit Ladekabel.', wirkung: { ruf: { familie: 1 } } } }],
  ['klingel', 'Rezeptionsklingel', 'die Klingel', 'metall', 110, 'lobby-palace', [26, 22], 'Glänzt. Steht auf dem Tresen, direkt vor dem Personal. Nachts sitzt da keiner.', { schwere: 15, r: 10, danach: { sagt: 'Die Rezeption ist jetzt sehr ruhig. Sie glauben, es sei nichts los.', wirkung: { laune: 3 } } }],
  ['eiszange', 'Eiszange', 'die Eiszange', 'metall', 45, 'out', [48, 118], 'Liegt an der Poolbar im Eimer. Der Barmann dreht sich alle halbe Minute um.', { danach: { sagt: 'Der Barmann nimmt jetzt die Finger. Wer Eis wollte, will keins mehr.', wirkung: { laune: 1 } } }],
  ['kugel', 'Billardkugel, die Acht', 'die Acht', 'spiel', 80, 'xtra-time', [17, 16.3], 'Rund und schwer. Ohne sie endet kein Spiel.', { danach: { sagt: 'Zwei Männer spielen weiter. Sie wissen noch nicht, dass es ewig dauert.', wirkung: { ruf: { englaender: -1 } } } }],
  ['schlaeger', 'Minigolfschläger', 'den Schläger', 'spiel', 100, 'out', [200, 131], 'Lehnt an Bahn eins. Der Verleih merkt es abends beim Zählen. Zählen kann er.', { sperrig: ['besen', '#D84634'] }],
  ['duschkopf', 'Regendusche', 'die Regendusche', 'technik', 95, 'spa', [32.4, 2.6], 'Eine Vierteldrehung, sagt Micha. Danach regnet es an der Wand.', { danach: { sagt: 'Es war mehr als eine Vierteldrehung. Alle sind nass.', wirkung: { zustand: { nass: 15 } } } }],
  ['fernbedienung', 'Fernbedienung', 'die Fernbedienung', 'technik', 130, 'xtra-time', [13.3, 4.6], 'Für alle acht Bildschirme. Während des Spiels ist das Macht. Und gefährlich.', { danach: { sagt: 'Auf allen Schirmen läuft jetzt Gartenbau. Vierzig Engländer sehen sich um.', wirkung: { ruf: { englaender: -3 }, laune: 4 } } }],
  ['bademantel', 'Bademantel', 'den Bademantel', 'textil', 140, 'spa', [13, 19.6], 'Dick, weiß, mit Wappen. Hängt im Ruheraum. Da hört man alles.', { r: 7 }],
  ['speisekarte', 'Goldene Speisekarte', 'die Speisekarte', 'deko', 75, 'dona-palazzo', [51.4, 39.6], 'Ohne Preise. Wer sie mitnimmt, hat trotzdem nichts gegessen.'],
  ['koenig', 'Weißer König', 'den weißen König', 'spiel', 120, 'out', [119, 72], 'Vom Gartenschach, hüfthoch. Schwarz ist am Zug und denkt seit Dienstag nach.', { sperrig: ['pokal', '#F4F4EE'], danach: { sagt: 'Schwarz hat gewonnen. Er sagt, er habe es kommen sehen.', wirkung: { laune: 2 } } }],
  ['flamingo', 'Pool-Flamingo', 'den Flamingo', 'deko', 170, 'out', [169, 144], 'Deko, aus Kunststoff, sehr rosa. Unter jedem Arm passt einer. Es gibt nur einen.', { sperrig: ['ball', '#F28FB0'] }],
  ['kabel', 'Beamerkabel', 'das Beamerkabel', 'technik', 85, 'kongress', [12.3, 4], 'Ohne Kabel fällt das Seminar aus. Das ist kein Grund dagegen.', { danach: { sagt: 'Die Leinwand ist blau. Achtzig Leute machen sich Notizen.', wirkung: { laune: 3 } } }],
  ['sonnenschirm', 'Sonnenschirm', 'den Sonnenschirm', 'textil', 110, 'out', [66, 95], 'Steht unbenutzt am Pool. Wer Liegen vermietet, kann Schatten verkaufen.', { sperrig: ['schirm', '#D84634'] }],
];
export const BEUTE = LISTE.map(([id, name, den, gruppe, wert, karte, at, reiz, x = {}]) => ({ id, ding: `markt-${id}`, name, den, gruppe, wert, karte, at, reiz, schwere: 10, r: 8, ...x }));
export const VON = new Map(BEUTE.map(B => [B.ding, B]));
const weg = B => `markt-weg-${B.id}`;
export const steht = (k, B) => k.s.einmal[weg(B)] !== k.l.tag;
export const kette = (k, B) => (P(k).kette[B.id] || 0) >= k.l.tag;
const blick = (k, r) => { const z = k.zeuge?.(r); return z ? `Gerade schaut jemand her: ${z.name || 'das Personal'}.` : 'Gerade schaut keiner.'; };

// Die Tat selbst: r = so weit sieht es einer (nach einer Ablenkung kaum noch)
const stehle = (B, r = B.r) => [{ wirkung: B.sperrig ? { gib: { [B.ding]: 1 }, trage: B.ding } : { gib: { [B.ding]: 1 } } }, { wirkung: { einmal: weg(B), zaehle: ['markt-klau', B.ding], tat: { was: `${B.name} eingesteckt`, schwere: B.schwere, r } } }, ...(B.danach ? [{ wirkung: B.danach.wirkung }] : []), { wirkung: k => {
  const p = P(k), n = p.klau[B.id] = (p.klau[B.id] || 0) + 1;
  heiz(k, 3);
  if (n >= 3) { p.klau[B.id] = 0; p.kette[B.id] = k.l.tag + 3; }
  if (k.s.einmal['markt-hehler-tipp'] == null) { wirke({ nie: 'markt-hehler-tipp' }, k); sag(k, 'Dafür gibt es einen Käufer: Onkel Micha. Oder seine Kiste in der Hecke südlich vom Pool Palace.'); }
} }, KASSENBUCH];
const antwort = B => `${B.den[0].toUpperCase()}${B.den.slice(1)} hast du. ${B.danach?.sagt || 'Es sieht jetzt etwas leer aus.'}${B.sperrig ? ' Das passt in keine Tasche: Man sieht, was du trägst.' : ''}`;
const platz = B => k => hat(k.s, B.ding) < (REG.dinge.get(B.ding).stapel ?? 99);

const ding = B => ({ id: B.ding, name: B.name, bild: BILD(B.id), stapel: B.sperrig ? 1 : 3, tags: ['diebesgut', `markt-g-${B.gruppe}`, ...(B.sperrig ? ['markt-sperrig'] : [])], hehler: B.wert, text: `${B.reiz.split('. ')[0]}. Micha kauft so etwas.`,
  ...(B.sperrig && { platz: 'hand', zeichne: { form: B.sperrig[0], farbe: B.sperrig[1] } }) });
const punkte = B => [
  { id: B.ding, karte: B.karte, at: B.at, name: B.name, bild: BILD(B.id), zeichen: 'geheim', wenn: k => steht(k, B), rede: [
    { id: 'kette', wenn: k => kette(k, B), sagt: k => `${B.name}, angekettet. Auf dem Schloss steht: „Bis Tag drei. Dann vertrauen wir wieder.“ ${blick(k, B.r)}`, wahl: [
      { text: 'Schloss aufmachen', wenn: platz(B), dauert: 10, chance: { kunst: 'technik', basis: 0.4 }, gut: { sagt: k => `Klick. ${antwort(B)}`, wirkung: stehle(B) }, schlecht: { sagt: 'Das Schloss bleibt zu. Dafür rasselt die Kette durch das ganze Haus.', wirkung: { tat: { was: `Am Schloss von ${B.name} gefummelt`, schwere: 5, r: B.r + 4 } } } },
      { text: 'Lieber nicht' }] },
    { id: 'los', sagt: k => `${B.reiz} ${blick(k, B.r)}`, wahl: [
      { text: `${B.name} einstecken`, wenn: platz(B), zeige: 'immer', sperre: 'Mehr davon kannst du nicht tragen. Erst verkaufen.', sagt: antwort(B), wirkung: stehle(B) },
      { text: 'Erst ablenken, dann einstecken', wenn: k => platz(B)(k) && !!k.zeuge?.(B.r), dauert: 3, chance: { kunst: 'bluff', basis: 0.6 }, gut: { sagt: k => `Da hinten ist nichts. Alle schauen hin. ${antwort(B)}`, wirkung: stehle(B, 1.5) }, schlecht: { sagt: 'Jetzt schaut er dich an. Und das, was du gerade ansiehst.', wirkung: { laune: -2 } } },
      { text: 'Lieber nicht' }] }] },
  { id: `${B.ding}-kette`, karte: B.karte, at: [B.at[0] + 0.3, B.at[1] + 0.35], name: 'Kette', bild: BILD('kette'), passiv: true, wenn: k => steht(k, B) && kette(k, B) },
  { id: `${B.ding}-luecke`, karte: B.karte, at: B.at, name: 'Zettel', bild: BILD('zettel'), ohneZeichen: true, ohneMerk: true, wenn: k => !steht(k, B), rede: [{ sagt: k => (kette(k, B) ? `„${B.name}: das dritte Mal. Ab morgen mit Kette.“ Die Unterschrift drückt durch.` : (P(k).klau[B.id] || 0) > 1 ? `„${B.name}: schon wieder. Wir zählen jetzt mit.“ Darunter zwei Striche.` : `„Hier war: ${B.name}. Bitte zurückstellen. Danke, die Hausleitung.“`), wahl: [
    { text: 'Zurückstellen', wenn: { hat: B.ding }, sagt: 'Zurückgestellt. Der Zettel stimmt jetzt nicht mehr.', wirkung: k => { nimm(k.s, B.ding, 1); delete k.s.einmal[weg(B)]; P(k).klau[B.id] = Math.max(0, (P(k).klau[B.id] || 0) - 1); heiz(k, -4); wirke({ ruf: { personal: 1 } }, k); } },
    { text: 'Danke' }] }] },
];
// Sperriges sieht man. Wer vom Haus es bemerkt, fragt einmal am Tag
const traegtSperrig = k => BEUTE.find(B => B.sperrig && hat(k.s, B.ding));
const zurueck = k => { for (let B; (B = traegtSperrig(k));) { nimm(k.s, B.ding, hat(k.s, B.ding)); delete k.s.einmal[weg(B)]; } };
const wache = { id: 'markt-sperrig', name: 'Hausdiebstahl', tags: ['personal'], r: 3, frist: 2.5, pause: 60, ruft: 'Moment! Wohin damit?',
  wenn: k => !!traegtSperrig(k) && k.s.einmal['markt-sperrig-ok'] !== k.l.tag, ausser: { eins: [{ zustand: 'versteckt' }, { ort: '@zimmer' }] },
  folge: { rede: [{ sagt: k => `${traegtSperrig(k)?.name || 'Das da'}: Das gehört hierher und nicht zu dir. Wohin soll das?`, wahl: [
    { text: '„Wird umdekoriert. Auftrag von oben.“', chance: { kunst: 'bluff', basis: 0.5, traegt: { kittel: 0.3 }, ruf: { personal: 0.01 } }, gut: { sagt: '„Schon wieder? Na gut. Aber nicht am Boden schleifen.“ Heute fragt hier keiner mehr.', wirkung: { einmal: 'markt-sperrig-ok', zaehle: 'markt-geblufft' } }, schlecht: { sagt: '„Von oben ist mein Schwager.“ Es wird zurückgestellt. Vor aller Augen.', wirkung: k => { zurueck(k); heiz(k, 6); wirke({ fahndung: 8, laune: -4, ruf: { personal: -2 } }, k); } } },
    { text: 'Zurückgeben', sagt: '„Danke. Beim nächsten Mal bitte einfach stehen lassen.“', wirkung: k => { zurueck(k); wirke({ ruf: { personal: -1 } }, k); } },
    { text: 'Weglaufen', sagt: 'Mit dem Ding unter dem Arm. Das wird ein Bild.', wirkung: { tat: { was: 'Mit Hoteldeko geflüchtet', schwere: 10, zeuge: true }, jagd: { von: 'security', n: 1, ruft: 'Stehen bleiben! Mit dem Ding!', sek: 8, grund: 'Hausdiebstahl', entkommen: { einmal: 'markt-sperrig-ok', laune: 6, tagebuch: 'Der Security davongelaufen. Mit Hoteldeko.' } } } }] }] } };
// Wer vom Haus vorbeikommt, redet darüber, solange etwas fehlt oder an der Kette liegt
const fehlt = k => BEUTE.filter(B => !steht(k, B));
const anhang = [{ tags: ['personal'], nah: [
  { wenn: k => fehlt(k).length >= 3, r: 2.5, sagt: k => `Heute fehlen ${fehlt(k).length} Sachen. ${fehlt(k)[0].name} auch. Wer macht so was?` },
  { wenn: k => BEUTE.some(B => kette(k, B)), r: 2.5, sagt: k => `Bei uns ist jetzt ${BEUTE.find(B => kette(k, B)).name} angekettet. Angekettet! Im Urlaub!` }] }];

export default { dinge: BEUTE.map(ding), punkte: BEUTE.flatMap(punkte), wachen: [wache], anhang };
export const naechsteBeute = (k, gruppe) => BEUTE.find(B => B.gruppe === gruppe && steht(k, B) && !kette(k, B)) || BEUTE.find(B => steht(k, B) && !kette(k, B)) || null;
