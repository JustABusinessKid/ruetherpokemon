// Park-Welt, Paket „einzug“: die erste Stunde nach dem Festakt. Suite, Leitstand (Casual oder Simulation, jederzeit umschaltbar), erste Fahrt, erste Entscheidung, dazu die Parkleiter-Mappe.
import { REG, wirke } from '../../ibiza/kern.js';
import { MODUS, modus, offen, park, parkuhr, schlange, stoerfaelle } from '../simwelt.js';
import { ST, WELTEN, aktuell, ersteWelt, geh, oeffne, redeZu, rundgangAus, stunde, weiterStunde } from './schritt.js';
import { auftritt, ruft } from './auftakt.js';
import { bald, bestellen } from './finale.js';

const B = n => `park/einzug/${n}`, vor = von => k => { weiterStunde(k, von); };
const zahl = n => Math.round(n).toLocaleString('de-DE'), euro = n => (n % 1 ? n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : zahl(n));
const leitung = k => park(k)?.lies('leitung') ?? null;
const los = (von, text) => ({ text, wirkung: k => { weiterStunde(k, von); geh(k); } });

// ---------- 1: Eigentümersuite ----------
const BETT = {
  christian: ['Christian', 'Christian probiert es im Anzug. „Direktorenbett“, sagt er, und schläft fast ein.', 'Christian hat quer im großen Bett geschlafen. Der Eigentümer darf das.'],
  hildegard: ['Hildegard', 'Sie drückt einmal auf die Matratze. „Zu weich. Nehm ich.“', 'Hildegard hat das große Bett gemacht, bevor der Zimmerservice kam. Der Zimmerservice war beleidigt.'],
  viktor: [k => (k.team.includes('viktor') ? 'Viktor, er schaut schon so' : 'Viktor, er liegt schon drin'), k => `${k.team.includes('viktor') ? 'Er legt sich gleich hin. ' : ''}Mit Schuhen. „Hier ist der beste Empfang“, murmelt er.`, 'Viktor lag um halb sechs noch wach im großen Bett. Er nennt es Frühschicht.'],
};
const SUITE = { name: 'Rosi Polster, Etage 5', bild: B('polster'), ohneMerk: true, rede: [
  { sagt: k => `„Polster, Etage 5. Willkommen in der 528, das ist die ganze Etage. Eigener Aufzug, Kamin, Klavier, Büro.“ ${k.s.flags['lounge-koffer'] ? 'Der Koffer aus Frankfurt steht schon in der Diele. ' : ''}„Ein Bett ist groß, der Rest sind Betten. Wer bekommt das große?“`, wahl: [
    ...Object.entries(BETT).map(([p, [text, sagt]]) => ({ text, sagt, weiter: 'buero', wirkung: { flag: { 'einzug-bett': p }, laune: 2 } })), { text: 'Klären wir später', weiter: 'buero' }] },
  { id: 'buero', nur: true, sagt: 'Rosi zeigt auf die Tür unten rechts. „Da drin steht der Leitstand. Der blinkt seit heute früh. Ich fasse da nichts an.“', wirkung: { kennt: '@zimmer', erholung: 10 }, wahl: [los(1, 'Zum Leitstand nebenan'), { text: 'Erst umsehen', wirkung: vor(1), sagt: 'Kamin, Klavier, Minibar. Der Leitstand blinkt weiter.' }] }] };

// ---------- 2: Leitstand, Betriebsart ----------
const stelleUm = m => ({ flag: { [MODUS]: m }, ton: [{ f: m === 'simulation' ? 330 : 440, t: 0.08, type: 'square', g: 0.12 }, { f: m === 'simulation' ? 494 : 294, t: 0.14, type: 'square', g: 0.12 }] });
const CASUAL = 'Casual. Der Park führt sich selbst: Preise, Personal, Störungen. Ihr fahrt Bahn, esst und schaut zu. Wer etwas ändern will, darf trotzdem.';
const SIMULATION = 'Simulation. Ab jetzt wartet der Park auf Christian: Preise, Personal, Störungen. Dauert es zu lange, entscheidet der Stellvertreter. Das kostet ein bisschen Zufriedenheit, mehr nicht. Zugemacht wird nie.';
const LEITSTAND = { name: 'Leitstand', bild: B('leitstand'), ohneMerk: true, rede: [
  { sagt: 'Lichter, Kurven, ein roter Knopf mit einem Zettel: „Nein.“ Daneben ein Schalter mit zwei Stellungen, CASUAL und SIMULATION. Auch da klebt ein Zettel: „Geht beides. Geht jederzeit wieder andersrum.“', wahl: [
    { text: 'Casual: Der Park führt sich selbst', weiter: 'mappe', wirkung: stelleUm('casual'), sagt: CASUAL },
    { text: 'Simulation: Christian führt den Park', weiter: 'mappe', wirkung: stelleUm('simulation'), sagt: SIMULATION },
    { text: 'Was macht der rote Knopf?', weiter: 'rot' }] },
  { id: 'rot', nur: true, sagt: 'Christians Finger schwebt darüber. Hildegard: „Junge.“ Der Finger schwebt weg.', wahl: [
    { text: 'Casual: Der Park führt sich selbst', weiter: 'mappe', wirkung: stelleUm('casual'), sagt: CASUAL },
    { text: 'Simulation: Christian führt den Park', weiter: 'mappe', wirkung: stelleUm('simulation'), sagt: SIMULATION }] },
  { id: 'mappe', nur: true, wirkung: { gib: { 'einzug-mappe': 1 } }, sagt: 'Im Fach darunter liegt die Parkleiter-Mappe: Zahlen von heute, der Schalter, der nächste Schritt. Sie steckt jetzt in der Tasche.', wahl: [
    { text: k => `Zur ersten Fahrt: ${ersteWelt(k).bahn}`, wirkung: k => { weiterStunde(k, 2); geh(k); } }, { text: 'Gleich', wirkung: vor(2) }] }] };
const schalter = [
  { text: 'Auf Simulation umschalten', wenn: k => modus(k) === 'casual', wirkung: stelleUm('simulation'), sagt: SIMULATION },
  { text: 'Auf Casual umschalten', wenn: k => modus(k) === 'simulation', wirkung: stelleUm('casual'), sagt: CASUAL },
  { text: 'Die alte Direktion schon heute bestellen', wenn: k => !aktuell(k) && bald(k), wirkung: bestellen }];
export const stand = k => { const S = leitung(k), u = S && parkuhr(k); return S && u ? `${zahl(S.gaeste.imPark)} Gäste im Park, heute ${zahl(S.umsatz.heute)} Euro, Zufriedenheit ${zahl(S.zufriedenheit.heute)} von 100${S.entscheidungen.length ? `, ${S.entscheidungen.length === 1 ? 'eine offene Entscheidung' : `${S.entscheidungen.length} offene Entscheidungen`}` : ''}.` : 'Die Zahlen von heute kommen gleich.'; };
const LAGE = k => `${stand(k)} Betriebsart: ${modus(k) === 'simulation' ? 'Simulation, Christian führt' : 'Casual, der Park führt sich selbst'}.`;
const MAPPE = { name: 'Parkleiter-Mappe', bild: B('mappe'), ohneMerk: true, rede: [{ sagt: LAGE, wahl: [
  { text: k => `Weiter: ${aktuell(k)?.name}`, wenn: k => !!aktuell(k), wirkung: k => geh(k) }, ...schalter,
  { text: 'Rundgang beenden', wenn: k => stunde(k) > 0, wirkung: rundgangAus, sagt: 'Ab hier findet ihr allein weiter. Was los ist, steht unter „Heute“.' }, { text: 'Zuklappen' }] }] };
const PULT = [{ wenn: k => stunde(k) === 2, sagt: 'Der Leitstand blinkt. Alles auf einmal.', wahl: [{ text: 'Hinsetzen', tun: { rede: LEITSTAND } }, { text: 'Gleich' }] }, { sagt: LAGE, wahl: [...schalter, { text: 'Weitermachen' }] }];

// ---------- 3: erste Fahrt (Sonderfahrt für den Eigentümer; danach steht man an wie alle) ----------
const RUMPELN = Array.from({ length: 10 }, (_, i) => ({ f: 70 + i * 14, t: 0.07, type: 'sawtooth', g: 0.12 })), WIND = [{ f: 300, f2: 1300, t: 0.5, type: 'sine', g: 0.14 }, { f: 1300, f2: 240, t: 0.7, type: 'sine', g: 0.14 }];
const FAHRT = {
  maschinen: ['Dieter Dampf, Fahrtleiter', 'Ein Zug wie eine kleine Dampflok, zwanzig Plätze. Das Tor geht zu, es wird dunkel. Dann läuft ein Blitz neben euch her, und der Tunnel spuckt euch mit 72 aus.', 'Zweiter Abschuss, 97 Sachen, über die Dächer. Unten steht jemand mit einem Fischbrötchen und winkt.', 'Bremse, Dampf, Stille. Hildegards Frisur sitzt. Niemand weiß, wie.'],
  hafen: ['Inge Flut, Fahrtleiterin', 'Ein rundes Boot für sechs. Es legt ab, dreht sich einmal, und alle sitzen plötzlich da, wo das Wasser hinkommt.', 'An der Kanalwand laden Piraten nach. Mit Wasser. Micha rechnet noch den Winkel aus, da ist er schon nass.', 'Das Boot schlägt sanft an. Christian wringt seine Krawatte aus. „Dafür zahlen die Leute“, sagt er. „Gut.“'],
  dschungel: ['Björn Bügel, Fahrtleiter', 'Zwanzig Plätze, dreizehn Meter hoch. „Für die ganze Familie“, sagt das Schild. Die Kette klackt. Ramona hält ihre Tüte mit beiden Händen fest.', 'Oben sieht man bis zur Pyramide. Kurz. Dann sieht man nur noch Blätter.', 'Aussteigen rechts. Ein Kind fragt, ob ihr noch mal mitfahrt. Es fragt nicht euch, es fragt eure Mutter.'],
  polar: ['Frida Frost, Fahrtleiterin', 'Die Sitze klappen nach vorn. Ihr hängt mit dem Gesicht nach unten, und unter euch wird der Boden zu Eis.', 'Die Wände fliegen mit, der Schnee auch. Viktor breitet die Arme aus. „Wie Zocken“, ruft er, „nur kalt!“', 'Der Zug steht, die Sitze klappen zurück. Moshe hat sich zwischendurch den Preis für das Nordlicht notiert.'],
};
const status = k => offen(k, ersteWelt(k).id), geht = k => status(k)?.offen !== false;
// Hat das Paket bahnen die Bahn gebaut (feste Kennung <bahn>-fahrt), wird wirklich gefahren, und nach dem Aussteigen geht es hier weiter; sonst erzählt die Fahrtleitung die Fahrt
const akt = (W, was) => REG.aktivitaeten.has(`${W.id}-${was}`), los1 = (W, was) => ({ wirkung: k => { wirke({ tun: { aktivitaet: `${W.id}-${was}` } }, k); } });
const welt = k => Object.keys(WELTEN).find(w => WELTEN[w] === ersteWelt(k)), ausgestiegen = k => stunde(k) === 3 && (k.s.zaehler[`akt:${ersteWelt(k).id}-fahrt`] || 0) > 0;
// Foto am Ausgang: [Arme hoch, festgehalten]. Auf der Sturmbucht sitzt man im runden Boot, da gibt es weder Reihe noch Bügel
const FOTO = { zug: ['Alle Arme oben. Auch die von dem Mann dahinter, der sein Eis verliert.', 'Alle Hände am Bügel, alle Augen zu. Sehr würdevoll.'], boot: ['Alle Arme oben. Auch die von dem Piraten am Ufer, der dabei seinen Eimer verliert.', 'Alle Hände am Haltering, alle Augen zu. Sehr nass, sehr würdevoll.'] };
const fahrt = w => { const [name, a, b, c] = FAHRT[w], W = WELTEN[w], nass = w === 'hafen', F = nass ? 'boot' : 'zug', SOFORT = nass ? 'Ins nächste Boot, sofort' : 'Erste Reihe, sofort';
  return { name, bild: B(`chef-${w}`), ohneMerk: true, rede: [
    { sagt: k => { const s = status(k), Q = schlange(k, W.id); return s?.offen === false ? `„Der Eigentümer! Schlechter Moment. ${s.grund}“ ${name.split(' ')[0]} hebt trotzdem das Seil. „Probesitzen geht immer.“`
      : `„Der Eigentümer! ${W.bahn}, alles bereit.“ ${Q?.wartende > 1 ? `${zahl(Q.wartende)} Leute stehen an und schauen, was ihr jetzt macht.` : 'Es steht noch keiner an. Ein seltenes Bild.'}`; }, wahl: [
      { text: SOFORT, wenn: k => geht(k) && akt(W, 'fahrt'), tun: los1(W, 'fahrt') }, { text: 'Hinten anstellen wie alle', wenn: k => geht(k) && akt(W, 'fahrt') && akt(W, 'anstehen'), tun: los1(W, 'anstehen') },
      { text: SOFORT, wenn: k => geht(k) && !akt(W, 'fahrt'), weiter: 'a', wirkung: { zaehle: 'einzug-vorgelassen', ton: RUMPELN, effekt: { art: 'bebt', ms: 700 } } },
      { text: 'Hinten anstellen wie alle', wenn: k => geht(k) && !akt(W, 'fahrt'), weiter: 'a', dauert: 6, wirkung: { zaehle: 'einzug-angestellt', laune: 3, ton: RUMPELN, effekt: { art: 'steigt', was: 'herz', gruppe: true } }, sagt: 'Die Leute machen Fotos. Nicht von der Bahn, vom Chef in der Schlange.' },
      { text: 'Probesitzen', wenn: k => !geht(k), weiter: 'sitz' }, { text: 'Gleich' }] },
    { id: 'a', nur: true, sagt: a, wahl: [{ text: 'Arme hoch', weiter: 'b', wirkung: { flag: { 'einzug-foto': 'arme' }, ton: WIND, effekt: [{ art: 'bebt', ms: 1100 }, { art: 'blitzt', ms: 200 }] } }, { text: 'Festhalten', weiter: 'b', wirkung: { flag: { 'einzug-foto': 'fest' }, ton: WIND, effekt: [{ art: 'bebt', ms: 1100 }, { art: 'blitzt', ms: 200 }] } }] },
    { id: 'b', nur: true, sagt: b, wirkung: nass ? { nass: 60, effekt: { art: 'spritzt', gruppe: true, n: 24, r: 2 } } : { laune: 4 }, wahl: [{ text: 'Weiter', weiter: 'c', wirkung: { ton: [{ f: 180, f2: 60, t: 0.5, type: 'sawtooth', g: 0.12 }], effekt: nass ? { art: 'spritzt', gruppe: true, n: 10, r: 1 } : { art: 'steigt', was: 'rauch', gruppe: true, n: 6 } } }] },
    { id: 'c', nur: true, dauert: 2, wirkung: { gib: { [nass ? 'einzug-foto-boot' : 'einzug-foto']: 1 }, laune: 6, tagebuch: `Erste Fahrt als Eigentümer: ${W.bahn}.` }, sagt: k => `${c} Am Ausgang hängt schon das Foto. ${FOTO[F][k.s.flags['einzug-foto'] === 'arme' ? 0 : 1]}`, wahl: [los(3, 'Zum Büro, die erste Entscheidung wartet'), { text: 'Noch ein bisschen bleiben', wirkung: vor(3), sagt: 'Ab jetzt gilt für euch, was für alle gilt: anstellen, einsteigen, festhalten.' }] },
    { id: 'sitz', nur: true, wirkung: { laune: 3, tagebuch: `Probegesessen: ${W.bahn}. Sie fuhr nicht, wir trotzdem ein bisschen.` }, sagt: nass ? 'Ihr sitzt im Boot, und das Boot liegt still. Christian macht die Wellen nach, Micha dreht sich dazu im Kreis. „Doch“, sagt Christian. „Die behalten wir.“' : 'Ihr sitzt im stehenden Zug. Christian macht die Geräusche. Micha legt sich in die Kurve. „Doch“, sagt Christian. „Die behalten wir.“', wahl: [los(3, 'Zum Büro, die erste Entscheidung wartet'), { text: 'Sitzen bleiben', wirkung: vor(3) }] }] }; };
const FAHRTEN = Object.fromEntries(Object.keys(WELTEN).map(w => [w, fahrt(w)]));
const DANACH = Object.fromEntries(Object.entries(FAHRT).map(([w, [name, , , c]]) => [w, { name, bild: B(`chef-${w}`), ohneMerk: true, rede: [{ sagt: `${c} „Bis morgen, Herr Direktor?“`, wahl: [los(3, 'Zum Büro, die erste Entscheidung wartet'), { text: 'Noch ein bisschen bleiben', wirkung: vor(3) }] }] }]));
/** Nach einer echten Fahrt meldet sich die Fahrtleitung, sobald alle wieder stehen (jede Minute gefragt; ein offenes Blatt oder eine Aktivität wartet sie ab) */
export const nachFahrt = k => { if (ausgestiegen(k)) oeffne(DANACH[welt(k)], k); };

// ---------- 4: erste Entscheidung ----------
const EINTRITT = ['erwachsene', 'kinder', 'familie'];
const BEFEHL = { gleich: (w, L) => ({ art: 'listenpreis', was: w }), plus: w => ({ art: 'plus70', was: w }), minus: (w, L) => ({ art: 'preis', was: w, wert: Math.round(L.listenpreise[w] * 0.8) }) };
const setze = art => k => { const S = park(k), L = S?.lies('leitung'); if (L) for (const w of EINTRITT) S.befehl('leitung', BEFEHL[art](w, L)); wirke({ flag: { 'einzug-preis': art, 'einzug-preis-tag': k.l.tag }, ton: 'coin' }, k); };
const jetzt = k => euro(leitung(k)?.preise?.erwachsene ?? 59);
const FOLGE = {
  gleich: 'Der Preis blieb, die Gäste auch. Frau Ordner nennt das eine Strategie.',
  plus: 'Plus 70 Prozent: weniger Gäste, und jeder schaut zweimal auf die Karte. Christian nennt sie Kenner.',
  minus: 'Zwanzig Prozent weniger, dafür mehr Leute am Tor. Hildegard hat jedem die Tür aufgehalten.',
};
const BUERO = { name: 'Gerlinde Ordner, Vorzimmer', bild: B('ordner'), ohneMerk: true, rede: [
  { sagt: k => { const s = stoerfaelle(k)[0]; return `„Ordner, Vorzimmer. Mit Betonung auf Ordner. Der Park steht über Ihnen, wörtlich.“ ${s ? `Ein Telefon klingelt. „${s.name}. Die Zentrale kümmert sich.“ Sie legt auf. ` : ''}„Ihre erste Entscheidung: der Eintritt. Erwachsene zahlen ${jetzt(k)} Euro. Was soll am Tor stehen?“`; }, wahl: [
    { text: 'So lassen', weiter: 'fertig', wirkung: setze('gleich'), sagt: k => `„${jetzt(k)} Euro. Bleibt.“ Sie stempelt es trotzdem.` },
    { text: 'Plus 70 Prozent', weiter: 'fertig', wirkung: setze('plus'), sagt: k => `„${jetzt(k)} Euro.“ Sie schreibt es zweimal auf, weil sie es beim ersten Mal nicht glaubt.` },
    { text: 'Zwanzig Prozent weniger', weiter: 'fertig', wirkung: setze('minus'), sagt: k => `„${jetzt(k)} Euro. Das wird voll.“ Sie bestellt zwei Kassierer und Beruhigungstee.` }] },
  { id: 'fertig', nur: true, sagt: 'Oben klappt am Kassenhaus die Tafel um. „Was daraus wird, steht morgen früh im Parkbuch“, sagt Frau Ordner. „Das war die erste Stunde. Der Rest ist Ihr Park.“', wirkung: { tagebuch: 'Die erste Entscheidung ist gefallen: der Eintritt. Frau Ordner hat gestempelt.' }, wahl: [
    { text: 'Was ist heute los?', wirkung: vor(4), tun: { heute: true } }, { text: 'Einfach loslaufen', wirkung: vor(4), sagt: 'Die Mappe steckt in der Tasche. Der Park wartet oben.' }] }] };

for (const [id, r] of [['st-1', SUITE], ['st-2', LEITSTAND], ['st-3', k => (ausgestiegen(k) ? DANACH : FAHRTEN)[welt(k)]], ['st-4', BUERO]]) redeZu(id, r);

const wartend = (id, frage, rede) => [{ wenn: k => aktuell(k)?.id === id, sagt: frage, wahl: [{ text: 'Ja', tun: { rede } }, { text: 'Gleich' }] }, { sagt: '„Schönen Tag noch, Herr Direktor.“' }];
export const figuren = [
  { id: 'einzug-polster', name: 'Rosi Polster, Etage 5', zeigName: true, nachts: true, tags: ['personal'], bild: B('polster'), tag: auftritt('einzug-suite', 'park-hafenhotel-og5.suite-diele', [8, 133], 'zeigt die Suite'), nah: ruft('st-1', 'Da sind Sie ja. Schuhe abtreten!', 4), rede: wartend('st-1', '„Soll ich Ihnen die Suite zeigen?“', SUITE) },
  ...Object.entries(WELTEN).map(([w, W]) => ({ id: `einzug-chef-${w}`, name: FAHRT[w][0], zeigName: true, nachts: true, tags: ['personal'], bild: B(`chef-${w}`), tag: auftritt(`einzug-bahn-${w}`, W.ort, W.chef.slice(1), 'hält das Seil auf'), nah: ruft('st-3', 'Platz da, der Eigentümer!', 4), rede: wartend('st-3', '„Eine Runde, Herr Direktor?“', FAHRTEN[w]) })),
  { id: 'einzug-ordner', name: 'Gerlinde Ordner', zeigName: true, nachts: true, tags: ['personal'], bild: B('ordner'), tag: auftritt('einzug-buero', 'park-gaenge.buero', [275, 195], 'sortiert Ordner'), nah: ruft('st-4', 'Herr Direktor. Eine Unterschrift, bitte.', 4), rede: wartend('st-4', '„Haben Sie eine Minute für den Eintritt?“', BUERO) },
];
export const punkte = [['suite', 'park-hafenhotel-og5', [10, 145]], ['buero', 'park-gaenge', [272, 194]]].map(([n, karte, at]) => ({ id: `einzug-pult-${n}`, karte, at, name: 'Leitstand: Betriebsart', art: 'ansehen', rede: PULT }));
export const dinge = {
  'einzug-mappe': { name: 'Parkleiter-Mappe', text: 'Zahlen von heute, Casual oder Simulation, der nächste Schritt.', stapel: 1, bild: B('mappe'), benutzen: { bleibt: true, wirkung: { tun: { rede: MAPPE } } } },
  'einzug-foto': { name: 'Foto von der ersten Fahrt', text: 'Alle drauf. Auch der Mann dahinter.', stapel: 1, bild: B('foto') },
  'einzug-foto-boot': { name: 'Foto aus der Sturmbucht', text: 'Alle drauf, alle nass. Auch der Pirat.', stapel: 1, bild: B('foto-boot') },
};
/** Der Morgen: Was der Preis gebracht hat (einmal), wer im großen Bett lag (einmal) */
export function morgen(k) {
  const f = k.s.flags, p = f['einzug-preis'];
  if (f['einzug-bett'] && k.s.einmal['einzug-bett-erzaehlt'] == null && BETT[f['einzug-bett']]) wirke({ nie: 'einzug-bett-erzaehlt', erholung: 8, tagebuch: BETT[f['einzug-bett']][2] }, k);
  if (p && f['einzug-preis-tag'] < k.l.tag && k.s.einmal['einzug-preis-folge'] == null) {
    const b = leitung(k)?.bericht;
    wirke({ nie: 'einzug-preis-folge', laune: 3, tagebuch: `${b ? `Gestern ${zahl(b.gaeste)} Gäste, ${zahl(b.umsatz)} Euro. ` : ''}${FOLGE[p]}` }, k);
  }
}
