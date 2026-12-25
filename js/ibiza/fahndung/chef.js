// Ibiza-Welt, Paket „fahndung“, Punkt 19: Señora Falcó, Leiterin der Sicherheit, und was in ihren drei Räumen steht (Monitorwand, Spinde, Funkgerät,
// Aktenschrank, Beweis-Kühlschrank, Stempel des Direktors). Wer hier bewacht wird und wie man ungesehen durchkommt: ../entdecken/ecken.js.
// Der Tresor in der Direktion bleibt frei: den baut das Paket „coup“.
import * as K from '../kern.js';
import { neben, ortName } from '../entdecken/hilfen.js';
import { AUFPASSER, eintragJetzt } from '../entdecken/ecken.js';
import { F, B, FALCO, FEHLALARM, mein, heiss, alleVon, senke, nur, offene, namen } from './stand.js';

const auf = { tags: ['aufpasser'] };
const sec = (von, tut, x = {}) => ({ von, ort: 'personal.security', platz: 'personal', was: 'wache', tut, ...auf, ...x });
const falco = {
  id: FALCO, name: 'Señora Falcó', bild: B('g-falco'), zeigName: true, tags: ['personal'],
  tag: [{ von: '05:30', weg: true }, sec('06:30', 'laminiert etwas', { spruch: ['Was laminiert ist, ist wahr.'] }), { von: '09:00', runde: ['lobby-palace.rezeption', 'lobby-palace.eingang', 'personal.gang'], takt: 20, tut: 'macht ihre Runde', ...auf },
    { von: '10:00', ort: 'personal.vernehmung', platz: 'personal', was: 'verhoer', tut: 'verhört einen leeren Stuhl', ...auf, spruch: ['Wo waren Sie gestern um acht? … Sie schweigen. Gut. Das macht jeder am Anfang.'] },
    { von: '11:30', ort: 'personal.direktion', platz: 'personal', was: 'direktor', tut: 'wartet auf den Direktor', ...auf, spruch: ['Er kommt gleich. Das hat er 2019 gesagt.'] },
    { von: '12:30', ort: 'lobby-palace.lounge', platz: 'sitz', tut: 'isst Pistazien und tütet die Schalen ein' }, sec('13:30', 'sieht sechs Bildschirme gleichzeitig'),
    { von: '15:00', ort: 'lobby-palace.salinas', platz: 'sitz', tut: 'zeichnet Leute, die verdächtig sitzen', spruch: ['Nicht bewegen. Die Nase ist noch nicht fertig.'] },
    { von: '16:00', ort: 'personal.vernehmung', platz: 'personal', was: 'verhoer', tut: 'verhört einen leeren Stuhl', ...auf }, { von: '17:15', ort: 'personal.direktion', platz: 'personal', was: 'direktor', tut: 'wartet auf den Direktor', ...auf },
    sec('18:00', 'beschriftet Tüten mit Pistazienschalen'), { von: '20:00', runde: ['lobby-palace.rezeption', 'lobby-palace.piacere', 'lobby-palace.eingang'], takt: 25, tut: 'macht die Abendrunde' }, { von: '22:30', weg: true }],
  nah: [{ wenn: k => heiss(k) >= 15 && heiss(k) < 40, r: 3, einmal: 'tag', sagt: 'Bleiben Sie so. Ihr Ohr habe ich gestern falsch gezeichnet.' }],
  rede: [
    { wenn: { merk: { lob: 3 } }, sagt: ['Mein Kritiker! Ich habe jetzt auch Hände probiert. Sagen wir: Fäustlinge.', 'Ein Semester Kunstakademie. Danach: vierunddreißig Jahre Gesichter. Sie sind der Erste, der hinsieht.'], wahl: wahlFalco() },
    { wenn: { bei: 'lobby-palace.lounge' }, sagt: ['Pause. Eine Stunde. Danach ist wieder jeder verdächtig.', 'Die Schalen kommen in Tüten. Datum, Uhrzeit, Sorte. Man weiß nie.'], wahl: wahlFalco() },
    { wenn: { bei: 'lobby-palace.salinas' }, sagt: ['Ich zeichne aus dem Gedächtnis. Deshalb sehen alle ein wenig aus wie mein Schwager.', 'Um vier bin ich im Vernehmungszimmer. Da redet wenigstens keiner dazwischen.'], wahl: wahlFalco() },
    { wenn: { bei: 'personal.direktion' }, sagt: 'Der Direktor ist seit 2019 in einer Besprechung. Ich habe ihn auf Fotos gesehen. Er hat eine sehr schwierige Nase.', wahl: wahlFalco() },
    { sagt: ['Señora Falcó, Leitung Sicherheit. Ich vergesse kein Gesicht. Ich treffe es nur nicht immer.', 'Alles, was hier passiert, steht in einer Akte. Alles andere steht in einer zweiten Akte.'], wahl: wahlFalco() }],
};
function wahlFalco() {
  return [
    { text: 'Ihre Bilder loben', wenn: { einmal: F('lob') }, sagt: ['„Das sagen Sie nicht nur so?“ Sie steckt den Stift weg. Dann holt sie ihn wieder heraus. „Halten Sie mal still.“', '„Andere rennen weg.“ Es klingt gerührt. Ein wenig.'], wirkung: { einmal: F('lob'), merke: { lob: '+1' }, laune: 2 } },
    { text: 'Ein Phantombild signieren lassen', wenn: { hat: F('steckbrief') }, kostet: { [F('steckbrief')]: 1 }, sagt: 'Sie unterschreibt groß und schräg. „Mein erstes Autogramm.“ Dann streicht sie in ihrem Notizbuch zwei Zeilen durch. Es waren eure.', wirkung: k => { senke(k, 8, alleVon(k)); K.wirke({ merke: { lob: '+1' }, laune: 2 }, k); } },
    { text: 'Wer wird gerade gesucht?', sagt: k => { const b = mein(k).bild; return b ? `„${K.rufname(b.wer)}. Hängt an der Rezeption, in La Sal, in der Savina und im Xtra Time. Klein darunter steht, wie man da wieder herunterkommt. Das ist Vorschrift.“` : '„Niemand. Das macht mich unruhig.“'; } },
    { text: 'Weitergehen.' }];
}

// ---------- Akte ----------
const wochentag = tag => { const w = K.WT[((tag % 7) + 7) % 7]; return w[0].toUpperCase() + w.slice(1); };
export const zeugeName = T => (T.zeuge === 'jemand' ? 'mehrere Zeugen' : K.REG.figuren.get(T.zeuge)?.name || 'das Personal');
export const zeile = T => `${wochentag(T.tag)}, ${K.hhmm(T.min)} Uhr: ${T.was} (${namen(T.wer)}; gesehen von: ${zeugeName(T)})`;
const akteLesen = k => {
  const l = offene(k, alleVon(k)), blind = k.s.akte.filter(T => !T.zeuge).length;
  if (!l.length) return `Unter R wie Rüther liegt ein leerer Ordner. Vorne drauf steht „Geduld“.${blind ? ` Was ihr sonst getan habt (${blind}-mal), hat keiner gesehen.` : ''}`;
  return `Unter R wie Rüther, ${l.length} ${l.length === 1 ? 'Eintrag' : 'Einträge'}. ${l.slice(-4).map(zeile).join(' · ')}`;
};

// ---------- Monitorwand ----------
const monitore = k => {
  const l = [...K.REG.figuren.values()].filter(f => f.tags?.includes('security')).concat(AUFPASSER()).map(f => { const e = eintragJetzt(f, k); if (!e || e.weg) return ''; const o = [].concat(e.runde || e.ort).filter(Boolean); return `${f.name}${f.n > 1 ? ` (${f.n})` : ''}: ${[...new Set(o.map(ortName))].slice(0, 3).join(', ') || 'unterwegs'}`; }).filter(Boolean);
  return `Sechs Bildschirme, einer zeigt einen Kaffee. ${l.slice(0, 8).join(' · ')}.`;
};

// ---------- Punkte in den drei Räumen ----------
const P = (n, wo, x) => ({ id: F(n), ...neben(...wo), ohneMerk: true, ...x });
const punkte = [
  P('monitorwand', ['personal.security', 'theke', 3], { name: 'Monitorwand', zeichen: 'lupe', rede: [{ sagt: monitore, wahl: [
    { text: 'Kamera drei auf den Himmel drehen', wenn: { einmal: F('kamera') }, sagt: 'Man sieht jetzt eine Möwe. Drei Stunden lang wird das Haus vor allem Möwen überwachen: Man bemerkt euch schlechter.', wirkung: { einmal: F('kamera'), zustand: { [F('blinde-kamera')]: 180 }, tat: { was: 'Überwachungskamera verdreht', schwere: 6, r: 5 } } },
    { text: 'Weitersehen', sagt: 'Auf Bildschirm fünf füttert jemand einen Fisch mit Paella. Du erkennst den Hut. Hildegard streitet das später ab.', wirkung: { laune: 2, dauert: 5 } }, { text: 'Genug gesehen.' }] }] }),
  P('spinde', ['personal.security', 'spind', 0], { name: 'Spinde', zeichen: 'hand', rede: [
    { wenn: k => !K.hat(k.s, F('weste')), sagt: 'Zwei Spinde. In einem hängt eine Weste mit der Aufschrift „LEIHGABE“. Im anderen ein Foto vom Kater Tigre, mit Rahmen.', wahl: [
      { text: 'Weste ausleihen', sagt: 'Passt. Kratzt. Wer sie trägt, wird von der Security für die Security gehalten. Von Señora Falcó nicht.', wirkung: { gib: F('weste'), tat: { was: 'Dienstweste ausgeliehen', schwere: 10, r: 6 } } },
      { text: 'Den Kater zurechtrücken', sagt: 'Er hing schief. Jetzt sieht er dich an.', wirkung: { laune: 1, ruf: { personal: 1 } } }, { text: 'Zumachen.' }] },
    { sagt: 'Im einen Spind hängt ein leerer Bügel. Im anderen hängt der Kater.', wahl: [{ text: 'Weste zurückhängen', sagt: 'Der Bügel ist wieder voll. In der Akte steht jetzt „zurückgebracht“. Unterstrichen.', wirkung: k => { K.wirke({ nimm: F('weste'), ruf: { personal: 2 } }, k); senke(k, 8); } }, { text: 'Zumachen.' }] }] }),
  P('funkgeraet', ['personal.security', 'theke', 7], { name: 'Funkgerät', zeichen: 'hand', rede: [{ sagt: 'Es liegt in der Ladestation und atmet. Auf einem Klebestreifen steht: NICHT SINGEN.', wahl: [
    { text: 'Fehlalarm durchgeben: „Alle zu den Salinen!“', wenn: { einmal: F('funk') }, wirkung: { einmal: F('funk') }, chance: { kunst: 'bluff', basis: 0.6, traegt: { kittel: 0.15 } },
      gut: { sagt: '„Verstanden. Salinen. Womit?“ – „Mit Beeilung.“ Eine Dreiviertelstunde lang sucht euch keiner, weil alle Salz ansehen.', wirkung: { zustand: { [FEHLALARM]: 45 }, zaehle: F('fehlalarm'), laune: 5, tagebuch: 'Die Security zu den Salinen geschickt. Dort war Salz.' } },
      schlecht: { sagt: '„Wer spricht da? … Das ist nicht Kollege Marí. Kollege Marí grüßt.“', wirkung: { fahndung: 10 } } },
    { text: 'Doch singen', wenn: { nie: F('gesungen') }, sagt: 'Zwei Strophen. Danach Stille. Dann, aus elf Funkgeräten in der ganzen Anlage, leiser Applaus.', wirkung: { nie: F('gesungen'), ruf: { personal: 3 }, laune: 6, tagebuch: 'Über Betriebsfunk gesungen. Trotz Aufkleber.' } }, { text: 'Liegen lassen.' }] }] }),
  P('aktenschrank', ['personal.security', 'theke', 10], { name: 'Aktenschrank', zeichen: 'karte', rede: [{ sagt: akteLesen, wahl: [
    { text: 'Die eigene Akte mitnehmen', wenn: k => offene(k, alleVon(k)).length > 0 && !K.hat(k.s, F('akte')), sagt: 'Sie passt genau unter ein Hemd. Draußen, weit weg von hier, lässt sie sich verschwinden (Tasche, „Benutzen“). Wer vorher gefasst wird, gibt sie wieder ab.', wirkung: { gib: F('akte'), tat: { was: 'Akte entwendet', schwere: 12, r: 6 } } },
    { text: 'Leise zuschieben.' }] }] }),
  P('beweiskuehlschrank', ['personal.vernehmung', 'geraet', 0, 'kuehlschrank'], { name: 'Kühlschrank „Beweismittel“', zeichen: 'hand', rede: [
    { wenn: { einmal: F('beweis') }, sagt: k => { const T = offene(k, alleVon(k)).at(-1); return T ? `Lauter beschriftete Dosen. Auf einer steht: „${T.was}“. Es riecht nach Käse.` : 'Lauter beschriftete Dosen. „Kuchen, ungeklärt, 2021“. „Halbe Melone, anonym“.'; }, wahl: [
      { text: 'Das Beweismittel aufessen', sagt: k => k.f.antwort, wirkung: k => { const T = offene(k, alleVon(k)).at(-1); k.f.antwort = T ? 'Es war Käse. Ohne Beweis kein Eintrag: Die Seite in der Akte ist jetzt leer.' : 'Der Kuchen von 2021 hält, was er verspricht. Er bleibt ungeklärt.'; if (T) { k.s.akte = k.s.akte.filter(x => x !== T); senke(k, T.schwere, T.wer); } K.wirke({ einmal: F('beweis'), satt: 12, laune: 3, dauert: 5, tagebuch: `Ein Beweismittel gegessen. Es war ${T ? 'Käse' : 'Kuchen'}.` }, k); } },
      { text: 'Tür zu.' }] },
    { sagt: 'Eine leere Dose. Darin ein Zettel: „Wer war das?“ Datiert auf heute.' }] }),
  P('stempel', ['personal.direktion', 'sitz', 0], { name: 'Beschwerdemappe des Direktors', zeichen: 'karte', rede: [
    { wenn: { einmal: F('stempel') }, sagt: 'Ganz oben liegt ein Schreiben von Señora Falcó über Familie Rüther. Daneben ein Stempel „ERLEDIGT“. Das Kissen ist noch feucht, seit 2019.', wahl: [
      { text: 'Stempeln', sagt: 'Klack. Damit ist es amtlich. Zumindest ein Teil davon.', wirkung: k => { senke(k, 18, alleVon(k)); K.wirke({ ton: 'quest', einmal: F('stempel'), zaehle: F('gestempelt'), tagebuch: 'Eine Beschwerde über die Familie selbst abgestempelt. Erledigt.' }, k); } },
      { text: 'Nur lesen', sagt: '„… bitte ich zum vierzehnten Mal um ein Gespräch. Notfalls schriftlich. Falcó.“ Der Direktor hat noch nie geantwortet.', wirkung: { merkeBei: { [FALCO]: { brief: 1 } } } }, { text: 'Liegen lassen.' }] },
    { sagt: 'Heute ist schon gestempelt. Zweimal am Tag würde auffallen. Morgen liegt sicher etwas Neues da.' }] }),
];

export default {
  figuren: [falco], punkte,
  dinge: {
    [F('weste')]: { name: 'Weste „LEIHGABE“', text: 'Von der Security ausgeliehen. Wer sie anhat, gilt als Kollege. Wird bei einer Festnahme eingezogen.', platz: 'oben', stapel: 1, tags: ['kittel', 'diebesgut'], zeichne: { form: 'hemd', farbe: '#28282F' } },
    [F('akte')]: { name: 'Akte „Rüther“', text: 'Alles, was die Security über euch weiß. Schwerer als gedacht. Außerhalb des Personalbereichs lässt sie sich beseitigen.', stapel: 1, tags: ['diebesgut'], bild: B('d-akte'),
      benutzen: { bleibt: true, wenn: { nicht: { raum: 'personal' } }, sperre: 'Hier wimmelt es von Leuten, die sie wiedererkennen. Erst hinaus aus dem Personalbereich.', sagt: 'Seite für Seite in den Papierkorb, dazwischen Eis. Das liest keiner mehr. Die Security fängt mit euch von vorn an.',
        wirkung: k => { const wer = alleVon(k); k.s.akte = k.s.akte.filter(T => !T.zeuge); senke(k, 45, wer); K.wirke({ nimm: F('akte'), zaehle: F('akte-weg'), merkeBei: { [FALCO]: { akte: '+1' } }, tagebuch: 'Die Akte Rüther gibt es nicht mehr.' }, nur(k, wer)); } } },
  },
  zustaende: { [F('blinde-kamera')]: { name: 'Kamera zeigt Möwen', art: 'gut', gruppe: true, blick: 0.75, erklaert: 'Das Haus überwacht gerade den Himmel. Wachen bemerken euch später.' } },
};
