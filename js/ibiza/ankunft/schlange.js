// Was beim Anstehen passiert (welt.js vorfall): höchstens drei je Schlange, jeder Vorfall einmal am Tag. wer = wer einen anspricht: der vor oder der hinter der Gruppe
import { PLAN, lerne } from '../wege.js';

export const vorfaelle = [
  { id: 'ankunft-kurzefrage', wer: 'hinter', sagt: '„Ich habe nur eine ganz kurze Frage. Darf ich?“ Der Fuß ist schon an euch vorbei.', wahl: [
    { text: 'Bitte, nach Ihnen', wirkung: { schlange: -1, laune: 1, ruf: { personal: 1 } }, sagt: 'Die Frage dauert elf Minuten. Aber vorn hat jemand gesehen, wie nett ihr seid.' },
    { text: 'Hinten ist da hinten', chance: { basis: 0.6, zustand: { 'gastro-mutig': 0.2, betrunken: -0.1 } }, gut: { sagt: 'Er schaut. Ihr schaut. Er geht.', wirkung: { laune: 4 } }, schlecht: { sagt: '„Welches Hinten?“ Schon steht er vor euch.', wirkung: { schlange: -1, laune: -3 } } }] },
  { id: 'ankunft-platzhalten', wer: 'vor', sagt: '„Halten Sie mir kurz den Platz? Ich habe die Sonnencreme am Pool vergessen.“', wahl: [
    { text: 'Klar', chance: 0.5, gut: { sagt: 'Er kommt zurück, mit zwei Tuben. Eine ist für euch.', wirkung: { gib: { 'zimmer-sonnencreme': 1 }, laune: 2 } }, schlecht: { sagt: 'Er kommt nie wieder. Ein Platz weniger vor euch. Die Creme war wohl gut.', wirkung: { schlange: 1 } } },
    { text: 'Wer geht, geht', wirkung: { laune: -1 }, sagt: 'Er bleibt. Er wird rot. Vor Wut und vor Sonne.' }] },
  { id: 'ankunft-vierzehn', wer: 'vor', sagt: '„Zum ersten Mal hier? Wir zum vierzehnten.“ Es klingt wie ein Dienstgrad.', wahl: [
    { text: 'Was muss man kennen?', wirkung: k => { const neu = PLAN.filter(p => !k.s.kennt.includes(p.ort) && p.ort !== 'personal' && p.ort !== 'lieferhof'); lerne(k.s, [0, 1, 2].map(i => neu[Math.floor(k.rng() * neu.length + i) % (neu.length || 1)]?.ort).filter(Boolean)); }, sagt: 'Er malt drei Kreuze auf euren Hotelplan. Eins davon ist ein Fettfleck. Glaubt ihr.' },
    { text: 'Vierzehn? Mein Beileid.', wirkung: { laune: 4 }, sagt: 'Seine Frau lacht. Er nicht. Er steht jetzt etwas schräger.' }] },
  { id: 'ankunft-bierhandel', wer: 'vor', sagt: 'Er schaut auf eure Tasche. „Für ein Dosenbier hab ich hier nie gestanden.“', wahl: [
    { text: 'Ein Dosenbier geben', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Ihr habt keins. Schade.', wirkung: { schlange: 1, ruf: { englaender: 1 } }, sagt: 'Zisch. Er tritt zur Seite, ihr tretet vor. So einfach ist Diplomatie.' },
    { text: 'Wir warten lieber', sagt: '„Respekt“, sagt er und wartet auch.' }] },
  { id: 'ankunft-muenze', name: 'Auf dem Boden', ruft: '(schaut auf den Boden)', sagt: 'Zwischen den Füßen der Schlange glänzt etwas. Bisher hat es nur ihr gesehen.', wahl: [
    { text: 'Fuß drauf', wirkung: { sats: 60, laune: 2 }, sagt: 'Ihr bückt euch, um „den Schuh zu binden“. Bei Flipflops. Keiner fragt.' },
    { text: 'Laut fragen, wem das gehört', wirkung: { ruf: { personal: 2, englaender: 1 }, laune: 2 }, sagt: 'Elf Leute melden sich. Der Kellner nimmt es an sich und merkt sich euer Gesicht. Im Guten.' }] },
  { id: 'ankunft-mutterblick', wer: 'vor', wenn: { team: 'hildegard' }, sagt: '„Entschuldigung, gehört die Dame zu Ihnen? Sie schaut mich an.“', wahl: [
    { text: 'Die schaut alle so an', wirkung: { schlange: 1 }, sagt: 'Er steckt das Hemd in die Hose und lässt euch vor. Sicher ist sicher.' },
    { text: 'Hildegard, lass das', wirkung: { laune: 3, sprich: { wer: 'hildegard', sagt: 'Der Junge hat nichts gegessen.' } }, sagt: 'Sie hört auf. Mit dem Sprechen. Nicht mit dem Schauen.' }] },
  { id: 'ankunft-hildegard', wer: 'vor', figur: 'familie-hildegard', sagt: '„Ihr seid spät. Um Viertel vor war hier noch Platz.“ Hinter ihr ist niemand. Außer euch.', wahl: [
    { text: 'Dürfen wir vor?', chance: { kunst: 'mitleid', basis: 0.35, ruf: { familie: 0.03 } }, gut: { sagt: '„Aber nur, weil ihr so dünn seid.“ Sie macht einen halben Schritt zur Seite. Mehr gab es noch nie.', wirkung: { schlange: 1, laune: 4 } }, schlecht: { sagt: '„Vor MIR?“ Mehr sagt sie nicht. Mehr braucht es nicht.', wirkung: { laune: -2 } } },
    { text: 'Wir halten dir den Rücken frei', wirkung: { ruf: { familie: 2 }, gib: { 'liegen-broetchen': 1 }, laune: 2 }, sagt: 'Sie greift in die Handtasche. Ein Brötchen von gestern. „Für die Wartezeit.“' }] },
  { id: 'ankunft-rechnung', wer: 'vor', ab: 4, wenn: { team: 'christian' }, sagt: '„Zwei Minuten pro Nase. Acht Nasen. Das sind sechzehn Minuten.“ Christian holt Luft.', wahl: [
    { text: 'Christian, sag nichts', wirkung: { laune: 2, sprich: { wer: 'christian', sagt: 'Plus 70 Prozent.' } }, sagt: 'Zu spät.' },
    { text: 'Rechnen lassen', wirkung: { laune: 1, erholung: -2 }, sagt: 'Er rechnet die Wartezeit in Sats um. Ihr verliert gerade Geld. Alle verlieren gerade Geld. Die Schlange wird still.' }] },
  { id: 'ankunft-kind', wer: 'hinter', name: 'Kind', sagt: 'Ein Kind zupft an euch. „Seid ihr berühmt? Mama sagt, ihr guckt so.“', wahl: [
    { text: 'Ja', wirkung: { laune: 5 }, sagt: 'Ihr schreibt ein Autogramm auf eine Serviette. Mama googelt. Mama sagt nichts.' },
    { text: 'Nur hier', wirkung: { laune: 3, erholung: 2 }, sagt: 'Das Kind nickt und stellt sich ab jetzt neben euch. Mit euch ist es weniger langweilig.' }] },
];
