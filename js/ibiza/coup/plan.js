// Ibiza-Welt, Paket „coup“: wie man davon erfährt (vier Wege), der Plan auf dem Bierdeckel (jederzeit nachzulesen, nennt immer den nächsten Schritt) und die
// Vorbereitung: vier Dinge in beliebiger Reihenfolge, jedes auf mehrere Arten. Rollen: rollen.js · die Nacht: nacht.js · danach: nachspiel.js
import { hat, hhmm, wirke, gilt } from '../kern.js';
import { C, PLAN, DIENST, KEY, GENERAL, KASSETTE, BAND, SCHRITT, WEG, VERSUCH, KITTEL, ANSTOSS, DECKEL, OEFFNE, vorher, schritt, nachtVon, wann, ortName, dienstText, luecke, kittelDa, zeig, tageDanach, freund, fremd } from './hilfen.js';
import { ROLLENREDE, verteilt } from './rollen.js';
import { los, nachtText, nachtZiel, abblasen, dauer } from './nacht.js';

export const MONTSE = 'entdecken-montse', ORTEGA = 'entdecken-ortega', RAFA = 'entdecken-rafa', CHEMA = 'entdecken-paco', IKER = 'entdecken-iker';
const kann = k => [1, 2, 5].includes(schritt(k)); // der Kittel zählt auch beim zweiten Mal

// ---------- Was gebraucht wird ----------
// wege: { t: was zu tun ist, wer: Figur (wo sie ist, wird gerechnet) | ort + zeit }
const TAGSUEBER = ['05:30', '23:30'];
export const VORB = [
  { id: 'dienst', name: 'Schichtplan', ding: DIENST, wozu: 'Er sagt, wann im Personalgang keiner ist, und bringt nachts 20 Minuten mehr.', da: k => !!hat(k.s, DIENST), wege: [
    { t: 'Señor Ortega fragen, wenn er am Eingang der Lobby Feierabend macht, ein Dosenbier hilft', ort: 'lobby-palace.eingang', zeit: ['18:30', '20:00'] }, { t: 'Iker in der Spülküche fragen, umsonst nach einer Schicht Spülen, sonst 300 Sats', wer: IKER }, { t: 'im Personalraum vom Brett abschreiben', ort: 'personal.personalraum', zeit: TAGSUEBER }] },
  { id: 'schluessel', name: 'Schlüssel zur Direktion', wozu: 'Er öffnet nachts die Personaltür in der Lobby und die Direktion. Ohne ihn bleibt der Speiseaufzug.', da: k => !!hat(k.s, KEY) || !!hat(k.s, GENERAL), wege: [
    { t: 'Montse in der Wäscherei fragen, sie hat den Ersatzschlüssel', wer: MONTSE }, { t: 'Rafa von der Haustechnik fragen: zwei Dosenbier, 900 Sats oder einmal Leiter halten', wer: RAFA }, { t: 'im Personalraum vom Schlüsselbrett nehmen', ort: 'personal.personalraum', zeit: TAGSUEBER }] },
  { id: 'kittel', name: 'Kittel', wozu: 'Im Kittel gehört man nachts dazu. Einer reicht.', da: kittelDa, wege: [
    { t: 'vom Haken in der Wäscherei', ort: 'personal.waescherei', zeit: TAGSUEBER }, { t: 'Montse fragen, nach einmal Laken falten', wer: MONTSE }, { t: 'bei Moshe kaufen, 700 Sats', wer: 'familie-moshe' }] },
  { id: 'flucht', name: 'Fluchtweg', wozu: 'Nachts piept jede Tür. Eine muss vorher zum Schweigen gebracht sein.', da: k => !!k.s.flags[WEG], wege: [
    { t: 'Hoftor: Chema in der Anlieferung fragen oder selbst einen Bierdeckel unter die Tür klemmen', ort: 'personal.anlieferung', zeit: TAGSUEBER }, { t: 'Wäschewagen: Montse fragen oder in der Wäscherei selbst eine Decke hineinlegen', ort: 'personal.waescherei', zeit: TAGSUEBER }, { t: 'Lobbytür: Kaugummi auf den Türkontakt gleich hinter der Personaltür oder abends die Rezeption bitten', ort: 'personal.gang', zeit: TAGSUEBER }] },
];
export const WEGNAME = { hof: 'das Hoftor in der Anlieferung', waesche: 'der Wäschewagen in der Wäscherei', lobby: 'die Personaltür zur Lobby' };
const fehlt = id => k => schritt(k) >= 1 && schritt(k) <= 2 && !VORB.find(v => v.id === id).da(k);
const offene = k => VORB.filter(v => !v.da(k));
const wegOrt = (w, k) => (w.wer ? wann(w.wer, k) : { ort: w.ort, jetzt: gilt({ zeit: w.zeit }, k), text: `${ortName(w.ort)}, ${w.zeit.join(' bis ')}` });

// ---------- Anstoß ----------
const neu = k => !schritt(k);
export const LAUSCHEN = { id: C('lauschen'), name: 'Schichtwechsel an der Rezeption', ohneMerk: true, rede: [{ sagt: 'Zwei Stimmen hinter dem Tresen. „Die goldenen Bändchen sind da. Vierzig Stück.“ „Wohin damit?“ „In den Tresor. Direktion, ganz hinten im Personalgang.“ „Und der Direktor?“ „Bis Januar nicht zu sprechen.“ Dann sehen sie euch. Sie lächeln. Ihr auch.', wahl: [
  { text: 'Vierzig Stück, sagen Sie.', sagt: `„Wir haben über Büroklammern gesprochen.“ Natürlich. ${DECKEL}`, wirkung: ANSTOSS, tun: OEFFNE },
  { text: 'Das haben wir nicht gehört.', sagt: 'Habt ihr auch nicht. Falls es euch wieder einfällt: Der Lieferschein liegt bestimmt noch in der Anlieferung.', wirkung: { flag: C('nein'), kennt: 'personal.anlieferung' } }] }] };
const gold = (sagt) => ({ text: 'Woher habt ihr eigentlich das Gold?', wenn: [neu, { nicht: { flag: 'ankunft-schritt' } }], sagt: `${sagt} ${DECKEL}`, wirkung: ANSTOSS, tun: OEFFNE });

// ---------- Der Plan ----------
const uebersicht = k => {
  const o = offene(k), f = VORB.filter(v => v.da(k)), l = nachtVon(k);
  if (l) return nachtText(k);
  return ['Ziel: vierzig goldene Bändchen, Tresor, Direktion.', f.length && `Erledigt: ${f.map(v => (v.id === 'flucht' ? `Fluchtweg (${WEGNAME[k.s.flags[WEG]]})` : v.name)).join(', ')}.`,
    o.length ? `Offen, Reihenfolge egal: ${o.map(v => v.name).join(', ')}.` : 'Alles beisammen.', `Rollen: ${verteilt(k)} von 5 verteilt.`,
    k.s.einmal[VERSUCH] === k.l.tag ? 'Heute Nacht war schon genug los. Morgen Nacht wieder.' : `Dann: zwischen 00:30 und 04:00 in der Lobby auf den Bierdeckel sehen und „Es geht los“ wählen.${o.length ? ' Das geht auch, wenn etwas fehlt. Es wird dann lustiger.' : ''}`].filter(Boolean).join(' ');
};
const imFenster = { zeit: ['00:30', '04:00'], einmal: VERSUCH, jagd: false };
const weg = ort => ({ text: k => `Weg zeigen: ${ortName(ort(k))}`, wenn: k => !!ort(k) && !k.orte.has(ort(k)), wirkung: k => zeig(k, ort(k)), sagt: 'Der Pfeil zeigt hin. Der Plan bleibt in der Tasche.' });
export const PLANREDE = { id: PLAN, name: 'Der Bierdeckel', ohneMerk: true, rede: [
  { wenn: k => !!nachtVon(k), sagt: nachtText, wahl: [weg(k => nachtZiel(k)), { text: 'Abblasen. Für heute.', wenn: k => !hat(k.s, KASSETTE) && !k.jagd, wirkung: k => abblasen(k, 'Abgeblasen. Es war sowieso zu dunkel.'), sagt: 'Ihr geht, als wärt ihr nie da gewesen. Der Bierdeckel gilt morgen Nacht wieder.' }, { text: 'Weiter.' }] },
  { wenn: vorher, id: 'plan', sagt: uebersicht, wahl: [
    { text: 'Es geht los', wenn: [imFenster, { raum: ['lobby-palace', 'personal'] }], vorn: true, weiter: 'sicher' },
    { text: 'Bis halb eins warten', wenn: { zeit: ['18:00', '00:30'], einmal: VERSUCH }, wirkung: { warte: { bis: '00:30' } } },
    ...VORB.map(v => ({ text: `Offen: ${v.name}`, wenn: fehlt(v.id), weiter: `v-${v.id}` })),
    { text: 'Rollen verteilen', weiter: 'rollen' }, { text: 'Zumachen' }] },
  ...VORB.map(v => ({ id: `v-${v.id}`, nur: true, sagt: k => `${v.name}. ${v.wozu} Ein Weg reicht: ${v.wege.map((w, i) => `${i + 1}. ${w.t} (${wegOrt(w, k).text})`).join('. ')}.`,
    wahl: [...v.wege.map((w, i) => ({ text: k => `Weg ${i + 1} zeigen: ${wegOrt(w, k).text}`, wenn: k => !!wegOrt(w, k).ort, wirkung: k => zeig(k, wegOrt(w, k).ort), sagt: 'Der Pfeil zeigt hin. Der Plan bleibt in der Tasche.' })), { text: 'Zurück zum Plan', wenn: vorher, weiter: 'plan' }, { text: 'Zurück zum Plan', wenn: { nicht: vorher }, weiter: 'zwei' }, { text: 'Zumachen' }] })),
  { id: 'sicher', nur: true, sagt: k => [...offene(k).map(v => ({ dienst: 'Ohne Schichtplan wisst ihr nicht, wer noch einmal zurückkommt.', schluessel: 'Ohne Schlüssel bleibt nur, wer schon drin ist, und der Speiseaufzug in der Küche.', kittel: 'Ohne Kittel fallt ihr auf.', flucht: 'Ohne Fluchtweg piept am Ende die Tür, und dann heißt es rennen.' })[v.id]), `Rollen verteilt: ${verteilt(k)} von 5.`, `Ab jetzt läuft die Zeit: ungefähr ${dauer(k)} Urlaubsminuten.`, 'Seid ihr sicher?'].join(' '), wahl: [
    { text: 'Ganz sicher', wirkung: los, sagt: nachtText }, { text: 'Noch nicht', weiter: 'plan' }] },
  ...ROLLENREDE,
  { wenn: k => !!hat(k.s, KASSETTE), sagt: 'Die Kassette ist zu, schwer und sieht genau aus wie das, was alle suchen. Aufmachen, wenn keiner guckt. Oder im Ganzen loswerden: Moshe zahlt wenig, der Hehler mehr.', wahl: [
    { text: 'Die Kassette aufmachen', wenn: { nicht: { raum: 'personal' }, jagd: false }, sagt: 'Vierzig Stück sollten es sein. Sechs sind drin. Und ein Zettel: „Die anderen 34 hat die Buchhaltung.“ Trotzdem: sechsmal Gold.', wirkung: { nimm: { [KASSETTE]: 1 }, gib: { [BAND]: 6 }, dauert: 3, ton: 'coin', laune: 10, effekt: { art: 'fliegt', was: 'ring', n: 8, r: 2 }, tagebuch: 'Kassette aufgemacht. Sechs goldene Bändchen und ein Zettel der Buchhaltung.' } }, { text: 'Zumachen' }] },
  { wenn: k => schritt(k) === 4, sagt: k => `Erledigt. ${hat(k.s, BAND) ? `Noch ${hat(k.s, BAND)} goldene Bändchen: in der Tasche antippen und umbinden, der Familie schenken, Moshe oder dem Markt verkaufen.` : 'Das Gold ist verteilt.'} ${tageDanach(k) < 1 ? 'Morgen wird man davon reden.' : 'Das ganze Haus redet davon. An der Rezeption hängt ein Aushang. Der Tresor hat ein neues Schloss, und irgendwann kommt auch wieder etwas hinein.'}`, wahl: [weg(() => 'lobby-palace.rezeption'), { text: 'Zumachen' }] },
  { wenn: k => schritt(k) === 5, sagt: k => zweiterText(k), wahl: [
    ...['auftrag', 'ananas', 'papier'].map((id, i) => ({ text: ['Offen: Wartungsauftrag', 'Offen: eine echte Ananas', 'Offen: Goldpapier'][i], wenn: k => !hat(k.s, ZWEI[id]), weiter: `z-${id}` })), { text: 'Offen: Kittel', wenn: k => !kittelDa(k), weiter: 'v-kittel' }, weg(() => 'personal.direktion'), { text: 'Zumachen' }] },
  { id: 'z-auftrag', nur: true, sagt: k => `Wartungsauftrag für den Tresor. Ein Weg reicht: 1. Rafa unterschreibt, für zwei Dosenbier, 600 Sats oder weil man ihm die Leiter gehalten hat (${wann(RAFA, k).text}). 2. An der Rezeption behaupten, ihr kommt wegen der Garantie. 3. Im Personalraum aus dem Auftragsbuch reißen.`, wahl: [weg(k => wann(RAFA, k).ort), weg(() => 'lobby-palace.rezeption'), weg(() => 'personal.personalraum'), { text: 'Zurück', weiter: 'zwei' }, { text: 'Zumachen' }] },
  { id: 'z-ananas', nur: true, sagt: k => `Eine echte Ananas, 1200 Gramm. Ein Weg reicht: 1. Obstkiste in der Anlieferung. 2. Doña Carmen in der Küche fragen (${wann('entdecken-carmen', k).text}). 3. Moshe hat eine mit Zertifikat, 400 Sats (${wann('familie-moshe', k).text}).`, wahl: [weg(() => 'personal.anlieferung'), weg(k => wann('entdecken-carmen', k).ort), weg(k => wann('familie-moshe', k).ort), { text: 'Zurück', weiter: 'zwei' }, { text: 'Zumachen' }] },
  { id: 'z-papier', nur: true, sagt: k => `Goldpapier. Ein Weg reicht: 1. Hildegard hebt jedes Pralinenpapier auf (${k.alle.includes('hildegard') ? 'sie ist dabei: einfach hier wählen' : wann('familie-hildegard', k).text}). 2. Maita isst nur Pralinen in Gold (${wann('familie-maita', k).text}).`, wahl: [{ text: 'Hildegard fragen', wenn: k => k.alle.includes('hildegard'), sagt: 'Hildegard greift in die Handtasche. Achtzehn Papiere, glatt gestrichen, seit 1998.', wirkung: { gib: { [C('goldpapier')]: 1 } } }, weg(k => wann('familie-hildegard', k).ort), weg(k => wann('familie-maita', k).ort), { text: 'Zurück', weiter: 'zwei' }, { text: 'Zumachen' }] },
  { id: 'zwei', nur: true, sagt: k => zweiterText(k), wahl: [...['auftrag', 'ananas', 'papier'].map((id, i) => ({ text: ['Offen: Wartungsauftrag', 'Offen: eine echte Ananas', 'Offen: Goldpapier'][i], wenn: k => !hat(k.s, ZWEI[id]), weiter: `z-${id}` })), { text: 'Zumachen' }] },
  { sagt: 'Auf dem Bierdeckel steht nur noch: „Prost.“ Der Tresor in der Direktion steht offen. Es liegt jeden Tag ein Pausenbrot darin.', wahl: [weg(() => 'personal.direktion'), { text: 'Zumachen' }] },
] };
OEFFNE.rede = PLANREDE;
export const ZWEI = { auftrag: C('auftrag'), ananas: C('ananas-echt'), papier: C('goldpapier') };
const zweiFehlt = k => [...Object.entries({ auftrag: 'Wartungsauftrag', ananas: 'eine echte Ananas', papier: 'Goldpapier' }).filter(([id]) => !hat(k.s, ZWEI[id])).map(([, n]) => n), ...(kittelDa(k) ? [] : ['Kittel'])];
const zweiterText = k => { const f = zweiFehlt(k); return `Neue Beute: die Goldene Ananas, Ehrenpreis für das zweitbeste Buffet der Insel. Diesmal am Tag, zwischen 09:00 und 18:00: im Kittel als Tresorwartung hinein und eine echte Ananas in Goldpapier dagegen tauschen. ${f.length ? `Es fehlt: ${f.join(', ')}.` : 'Alles beisammen: Kittel an und zum Tresor in der Direktion.'}`; };

// ---------- Der nächste Schritt (Tagesprogramm „Man hört“, überall gleich) ----------
export function gehoert(k) {
  const n = schritt(k), id = C('naechster');
  if (!n) return []; // davon erfährt man beim Vorbeigehen, nicht aus dem Programm
  if (nachtVon(k)) return [{ id, jetzt: true, text: nachtText(k), wann: `bis ${hhmm(nachtVon(k).bis)}`, ort: nachtZiel(k) }];
  if (n === 1) { const v = offene(k)[0], w = v?.wege.map(x => ({ x, ...wegOrt(x, k) })).sort((a, b) => b.jetzt - a.jetzt)[0]; return v ? [{ id, jetzt: w.jetzt, text: `Der große Coup, noch offen: ${v.name}. ${w.x.t[0].toUpperCase()}${w.x.t.slice(1)}.`, wann: w.text, ort: w.ort || 'personal.gang' }] : []; }
  if (n === 2) return [{ id, jetzt: k.l.min >= 1470 && k.s.einmal[VERSUCH] !== k.l.tag, text: 'Der große Coup: alles beisammen. In der Lobby den Bierdeckel aus der Tasche nehmen und „Es geht los“ wählen.', wann: '00:30 bis 04:00', ort: 'lobby-palace.rezeption' }];
  if (n === 4 && tageDanach(k) >= 1) return [{ id, jetzt: true, text: 'Das ganze Haus redet über den Tresor. An der Rezeption hängt ein Aushang mit Phantombild.', wann: 'den ganzen Tag', ort: 'lobby-palace.rezeption' }];
  if (n === 5) { const f = zweiFehlt(k); return [{ id, jetzt: !f.length && k.l.min >= 540 && k.l.min < 1080, text: `Im Tresor steht jetzt die Goldene Ananas. ${f.length ? `Es fehlt noch: ${f.join(', ')}. Die Wege stehen auf dem Bierdeckel in der Tasche.` : 'Alles beisammen. Im Kittel zum Tresor.'}`, wann: '09:00 bis 18:00', ort: f.length ? 'personal.gang' : 'personal.direktion' }]; }
  return [];
}

// ---------- Vorbereitung an den Punkten ----------
const einmalHeute = (key, w) => ({ wenn: { einmal: key }, wirkung: { einmal: key, ...w } });
const fluchtweg = (id, ...b) => [vorher, k => k.s.flags[WEG] !== id, ...b];
const setzt = (id, mehr = {}) => ({ flag: { [WEG]: id }, ton: 'quest', ...mehr });
export const punkte = [
  { id: C('lieferschein'), karte: 'personal', at: [37, 21], name: 'Lieferschein', zeichen: 'lupe', wenn: neu, ohneMerk: true, rede: [{ sagt: 'Ein Lieferschein klebt an der Palette. „40 Bändchen, golden. Empfänger: Direktion. Lagerort: Tresor. Bitte nicht herumerzählen.“', wahl: [{ text: 'Nicht herumerzählen. Aufschreiben.', sagt: DECKEL, wirkung: ANSTOSS, tun: OEFFNE }, { text: 'Hängen lassen.' }] }] },
  { id: C('dienstplan'), karte: 'personal', at: [29, 7], name: 'Brett: Nachtdienst', zeichen: 'lupe', wenn: fehlt('dienst'), ohneMerk: true, rede: [{ sagt: 'Der Nachtdienst, sauber getippt. Daneben: „Fotografieren verboten.“', wahl: [
    { text: 'Abschreiben', sagt: 'Ihr schreibt klein. Es passt auf die Rückseite eines Kassenbons.', wirkung: { gib: { [DIENST]: 1 }, dauert: 6, tat: { was: 'Dienstplan abgeschrieben', schwere: 4 } } },
    { text: 'Micha fotografiert es', wenn: { team: 'micha' }, sagt: 'Ein Klick. Micha hat jetzt den Dienstplan und einen Daumen.', wirkung: { gib: { [DIENST]: 1 }, ton: 'klick', effekt: { art: 'blitzt', gruppe: true } } }, { text: 'Nichts.' }] }] },
  { id: C('schluesselbrett'), karte: 'personal', at: [34, 8], name: 'Schlüsselbrett', zeichen: 'hand', wenn: fehlt('schluessel'), ohneMerk: true, rede: [
    { wenn: { einmal: C('brett') }, sagt: 'Vierzig Haken, vierzig Schlüssel. An einem steht „Direktion (Ersatz)“. Der Kaffeeautomat brummt. Sonst hört man alles.', wahl: [
      { text: 'Schnell greifen', chance: { basis: 0.5, traegt: { kittel: 0.3 }, zustand: { betrunken: -0.25, voll: -0.4 } }, wirkung: { einmal: C('brett') }, gut: { sagt: 'Ein Griff, kein Klimpern. An den Haken kommt ein Flaschenöffner. Das merkt vor Januar keiner.', wirkung: { gib: { [KEY]: 1 }, tat: { was: 'Schlüssel zur Direktion eingesteckt', schwere: 10 } } }, schlecht: { sagt: 'Neununddreißig Schlüssel liegen auf dem Boden. Ihr hängt sie wieder hin. Alphabetisch. Morgen noch einmal.', wirkung: { dauert: 8, ruf: { personal: -2 }, ton: 'hit', komm: ['aufpasser'] } } },
      { text: 'Langsam nehmen, wie einer, der das darf', wenn: KITTEL, sagt: 'Im Kittel darf man das. Einer sagt sogar „Mahlzeit“.', wirkung: { gib: { [KEY]: 1 }, dauert: 4 } }, { text: 'Nichts.' }] },
    { sagt: 'Heute hängen die Schlüssel noch schief von vorhin. Morgen noch einmal, oder Montse und Rafa fragen.' }] },
  { id: C('keil'), karte: 'personal', at: [42, 20], name: 'Tür zum Lieferhof', zeichen: 'tuer', klein: true, wenn: fluchtweg('hof'), ohneMerk: true, rede: [{ sagt: 'Die Tür zum Hof. Nachts piept sie, wenn sie aufgeht. Außer, sie war nie zu.', wahl: [{ text: 'Bierdeckel darunterklemmen', sagt: 'Sieht aus wie zu. Ist es nicht. Fluchtweg: Hoftor.', wirkung: setzt('hof', { dauert: 2, tat: { was: 'Hoftür verkeilt', schwere: 4 }, tagebuch: 'Fluchtweg steht: das Hoftor. Ein Bierdeckel hält es offen.' }) }, { text: 'Nichts.' }] }] },
  { id: C('fluchtwagen'), ort: 'personal.waescherei', platz: 'geraet', was: 'waeschewagen', i: 3, name: 'Leerer Wäschewagen', zeichen: 'hand', klein: true, wenn: fluchtweg('waesche'), ohneMerk: true, rede: [{ sagt: 'Ein leerer Wäschewagen. Er rollt nachts von selbst in den Flügel, sagt Montse. Der Boden ist schief.', wahl: [{ text: 'Eine Decke hineinlegen, für später', sagt: 'Es sieht aus wie Wäsche. Es wird Wäsche sein. Fluchtweg: Wäschewagen.', wirkung: setzt('waesche', { dauert: 2, tagebuch: 'Fluchtweg steht: der Wäschewagen. Mit Decke.' }) }, { text: 'Nichts.' }] }] },
  { id: C('tuerkontakt'), karte: 'personal', at: [2, 13], name: 'Türkontakt', zeichen: 'tuer', klein: true, wenn: fluchtweg('lobby'), ohneMerk: true, rede: [{ sagt: 'Ein kleiner Kontakt am Rahmen. Nachts piept er, sobald die Tür zur Lobby aufgeht.', wahl: [{ text: 'Kaugummi daraufkleben', sagt: 'Himbeere. Er hält die Tür jetzt für geschlossen. Für immer. Fluchtweg: Lobbytür.', wirkung: setzt('lobby', { dauert: 2, tat: { was: 'Kaugummi auf dem Türkontakt', schwere: 4 }, tagebuch: 'Fluchtweg steht: die Lobbytür. Kaugummi, Himbeere.' }) }, { text: 'Nichts.' }] }] },
];

// ---------- Vorbereitung in Gesprächen ----------
const gibDienst = { gib: { [DIENST]: 1 } }, gibKey = { gib: { [KEY]: 1 } };
export const anhang = [
  ...['gaeste-rezeption', 'gaeste-rezeption-spaet'].map(figur => ({ figur, nah: [{ r: 4.5, wenn: [{ zeit: ['14:00', '23:30'], ohne: ['betrunken', 'voll'] }, { nicht: { flag: C('nein') } }, { nicht: { flag: 'ankunft-schritt' } }, neu], sagt: 'Pst. Die goldenen sind da. Alle vierzig.', wirkung: { tun: { frei: true, gleich: true, rede: LAUSCHEN } } }],
    wahl: [{ text: 'Die Personaltür piept nachts. Das stört beim Schlafen.', wenn: [...fluchtweg('lobby'), { zeit: ['18:00', '23:30'], einmal: C('piepen') }], wirkung: { einmal: C('piepen') }, chance: { kunst: 'mitleid', basis: 0.45, ruf: { personal: 0.01 } }, gut: { sagt: 'Das tut mir sehr leid. Ich stelle den Ton ab, bis sich jemand anders beschwert. (Fluchtweg: Lobbytür.)', wirkung: setzt('lobby', { tagebuch: 'Fluchtweg steht: die Lobbytür. Die Rezeption hat den Ton abgestellt.' }) }, schlecht: { sagt: 'Piepen beruhigt, sagt der Hersteller. Versuchen Sie es mit Mitzählen.' } }] })),
  { figur: 'familie-maita', wahl: [gold('Vom Direktor persönlich. Er hat noch vierzig davon im Tresor, in der Direktion, ganz hinten im Personalgang. Für Leute wie uns. Nicht für Leute wie … schönes Hemd übrigens.')] },
  { figur: 'familie-joerg', wahl: [gold('Kontakte. Der Rest liegt im Tresor der Direktion, vierzig Stück. Ich habe ihm gesagt, das Schloss ist zu einfach. Er kann sich ja nichts merken.')] },
  { figur: ORTEGA, wahl: [
    { text: 'Wann ist hier nachts Schluss? (ein Dosenbier)', wenn: [fehlt('dienst'), { bei: 'lobby-palace.eingang' }], kostet: { dosenbier: 1 }, pleite: 'Ohne Dosenbier redet er nicht über den Dienst. Bier gibt es an jeder Bar.', sagt: 'Um halb eins geht der Letzte. Danach gehört das Haus den Geckos. Ich schreibe Ihnen den Plan auf. Warum fragen Sie?', wirkung: { ...gibDienst, merke: { bier: '+1' }, zustand: { 'entdecken-geduldet': 60 } } },
    { text: 'Sie arbeiten zu viel. Zeigen Sie mal Ihren Plan.', wenn: [fehlt('dienst'), { einmal: C('ortega') }], wirkung: { einmal: C('ortega') }, chance: { kunst: 'mitleid', basis: 0.35, ruf: { personal: 0.012 } }, gut: { sagt: 'Seit elf Jahren fragt das keiner. Hier. Behalten Sie ihn, ich weiß es ja auswendig.', wirkung: gibDienst }, schlecht: { sagt: 'Der Plan ist vertraulich. Ich habe Feierabend, wenn ich Feierabend habe.' } }] },
  { figur: IKER, wahl: [{ text: 'Wer hat hier nachts Dienst?', wenn: [fehlt('dienst'), { merk: { hilfe: 1 } }], sagt: 'Kollege, für dich: der ganze Plan. Mach keine Fettflecken drauf. Es sind schon welche drauf.', wirkung: gibDienst }, { text: 'Wer hat hier nachts Dienst? (300 Sats)', wenn: [fehlt('dienst'), fremd({ hilfe: 1 })], kostet: { sats: 300 }, pleite: 'Er spült weiter. Wer einmal mitspült, bekommt es umsonst.', sagt: 'Dreihundert für einen Zettel, der an der Wand hängt. Du bist wirklich im Urlaub.', wirkung: gibDienst }] },
  { figur: MONTSE, wahl: [
    { text: 'Leihst du uns den Ersatzschlüssel zur Direktion?', wenn: [fehlt('schluessel'), freund({ gefaltet: 1 }, { blumen: 1 })], sagt: 'Du faltest, du fragst nett. Nimm. Aber häng dem Direktor frische Handtücher hin, wenn du schon oben bist.', wirkung: { ...gibKey, gib: { [KEY]: 1, handtuch: 1 } } },
    { text: 'Wir bringen der Direktion die Handtücher.', wenn: [fehlt('schluessel'), fremd({ gefaltet: 1 }, { blumen: 1 }), { einmal: C('montse') }], wirkung: { einmal: C('montse') }, chance: { kunst: 'bluff', basis: 0.35, traegt: { kittel: 0.3 }, ruf: { personal: 0.01 } }, gut: { sagt: 'Endlich mal einer, der den langen Gang läuft. Hier ist der Schlüssel.', wirkung: gibKey }, schlecht: { sagt: 'Der Direktor ist bis Januar weg. Der schwitzt woanders. Falte mir ein Laken, dann reden wir.' } },
    { text: 'Hast du einen Kittel übrig?', wenn: [kann, k => !kittelDa(k), freund({ gefaltet: 1 }, { blumen: 1 })], sagt: 'Einer hängt immer. „Aushilfe“ steht drauf. Das stimmt ja auch.', wirkung: { gib: { 'entdecken-kittel': 1 } } },
    { text: 'Darf nachts jemand im Wäschewagen mitfahren?', wenn: [...fluchtweg('waesche'), freund({ gefaltet: 1 }, { blumen: 1 })], sagt: 'Der leere hinten rechts rollt von allein bis in den Flügel. Ich lege eine Decke hinein. Ich frage nichts. (Fluchtweg: Wäschewagen.)', wirkung: setzt('waesche', { tagebuch: 'Fluchtweg steht: der Wäschewagen. Montse fragt nichts.' }) }] },
  { figur: RAFA, wahl: [
    { text: 'Du hast doch für alles einen Schlüssel.', wenn: [fehlt('schluessel'), { merk: { leiter: 1 } }], sagt: 'Für den Leiterhalter? Direktion, Ersatz vom Ersatz. Ich weiß von nichts, wie immer.', wirkung: gibKey },
    { text: 'Ein Schlüssel zur Direktion? (zwei Dosenbier)', wenn: [fehlt('schluessel'), fremd({ leiter: 1 })], kostet: { dosenbier: 2 }, pleite: 'Zwei Dosenbier, sagt er. Einmal Leiter halten geht auch.', sagt: 'Direktion klemmt seit Jahren. Sag, du kommst wegen der Klimaanlage. Prost.', wirkung: { ...gibKey, merke: { bier: '+1' } } },
    { text: 'Ein Schlüssel zur Direktion? (900 Sats)', wenn: [fehlt('schluessel'), fremd({ leiter: 1 })], kostet: { sats: 900 }, pleite: 'Dafür reicht es nicht.', sagt: 'Neunhundert. Dafür kaufe ich mir einen, der die Leiter hält.', wirkung: gibKey }] },
  { figur: CHEMA, wahl: [
    { text: 'Kann das Hoftor nachts offen bleiben?', wenn: [...fluchtweg('hof'), { merk: { bier: 1 } }], sagt: 'Für dich klemmt es. Es klemmt offen. Das Tor kennt Freunde. (Fluchtweg: Hoftor.)', wirkung: setzt('hof', { tagebuch: 'Fluchtweg steht: das Hoftor. Chema lässt es klemmen.' }) },
    { text: 'Kann das Hoftor nachts offen bleiben? (ein Dosenbier)', wenn: [...fluchtweg('hof'), fremd({ bier: 1 })], kostet: { dosenbier: 1 }, pleite: 'Ein Dosenbier, und das Tor hat ein Problem, sagt er.', sagt: 'Ich habe das Tor geölt. Mit Bier. Jetzt geht es nicht mehr zu. (Fluchtweg: Hoftor.)', wirkung: setzt('hof', { merke: { bier: '+1' }, tagebuch: 'Fluchtweg steht: das Hoftor. Es wurde mit Bier geölt.' }) }] },
  { figur: 'familie-moshe', wahl: [{ text: 'Haben Sie Arbeitskleidung? (700 Sats)', wenn: [kann, k => !kittelDa(k)], kostet: { sats: 700 }, pleite: 'Siebenhundert, sagt er. In der Wäscherei hinge einer umsonst, aber das sage er ungern.', sagt: 'Ein Kittel. Hellblau, „Aushilfe“. Getragen, aber von Leuten mit Zukunft.', wirkung: { gib: { 'entdecken-kittel': 1 } } }] },
];

// ---------- Dinge ----------
export const dinge = {
  [PLAN]: { name: 'Beschriebener Bierdeckel', text: 'Der große Coup, Vorder- und Rückseite. Antippen: was erledigt ist, was fehlt, wo es weitergeht.', stapel: 1, zeichen: 'karte', benutzen: { bleibt: true, wirkung: { tun: { rede: PLANREDE } } } },
  [DIENST]: { name: 'Schichtplan der Nacht', text: 'Wer wann wo ist, aus erster Hand. Antippen zum Lesen.', stapel: 1, zeichen: 'karte', benutzen: { bleibt: true, wirkung: { tun: { rede: { id: DIENST, name: 'Schichtplan', ohneMerk: true, rede: [{ sagt: dienstText, wahl: [{ text: 'Zumachen' }] }] } } } } },
  [KEY]: { name: 'Schlüssel „Direktion (Ersatz)“', text: 'Öffnet die Direktion und nachts die Personaltür in der Lobby. Der Anhänger ist eine Ananas.', stapel: 1, zeichen: 'tuer' },
};

// Kommt etwas dazu oder abhanden, steht der Plan sofort richtig
export function pruefe(k) {
  const n = schritt(k); if (n !== 1 && n !== 2) return;
  const neuN = offene(k).length ? 1 : 2; if (neuN === n) return;
  const l = neuN === 2 && luecke(k);
  wirke(neuN === 2 ? { flag: { [SCHRITT]: 2 }, ton: 'quest', sagt: `Alles beisammen für den Coup.${l ? ` Leer ist der Gang ab ${hhmm(l[0])}.` : ''} Um halb eins in der Lobby den Bierdeckel nehmen.`, tagebuch: 'Schichtplan, Schlüssel, Kittel, Fluchtweg. Alles da. Jetzt wird es ernst. Oder albern.' } : { flag: { [SCHRITT]: 1 } }, k);
}
