// Park-Welt, Paket „einzug“: die erste Stunde nach dem Festakt. Suite, Leitstand (dort stellt sich Herr Klemm vor und fragt, wer den Park führt: Paket eigentuemer), erste Fahrt (die echte: Paket bahnen), erste Entscheidung.
import { REG, gilt, wirke } from '../../ibiza/kern.js';
import { offen, park, schlange, stoerfaelle } from '../simwelt.js';
import { KLEMM, rede as klemm } from '../eigentuemer/klemm.js';
import { ST, WELTEN, aktuell, ersteWelt, geh, oeffne, redeZu, stunde, weiterStunde } from './schritt.js';
import { auftritt, ruft } from './auftakt.js';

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
  { id: 'buero', nur: true, sagt: 'Rosi zeigt auf die Tür unten rechts. „Da drin steht der Leitstand. Der blinkt seit heute früh. Daneben steht Herr Klemm. Der blinkt nicht, aber er wartet auch.“', wirkung: { kennt: '@zimmer', erholung: 10 }, wahl: [los(1, 'Zum Leitstand nebenan'), { text: 'Erst umsehen', wirkung: vor(1), sagt: 'Kamin, Klavier, Minibar. Nebenan räuspert sich jemand.' }] }] };

// ---------- 2: Leitstand. Was dort gesprochen wird, gehört Herrn Klemm (eigentuemer/klemm.js) ----------
const LEITSTAND = { id: KLEMM, name: 'Herr Klemm', ohneMerk: true, rede: klemm };
const PULT = { name: 'Leitstand', bild: B('leitstand'), ohneMerk: true, rede: [{ sagt: 'Lichter, Kurven, ein roter Knopf mit einem Zettel: „Nein.“ Daneben steht ein Mann mit Klemmbrett und wartet, dass jemand fragt.', wahl: [{ text: 'Fragen', tun: { rede: LEITSTAND } }, { text: 'Gleich' }] }] };

// ---------- 3: erste Fahrt. Gefahren wird im Paket bahnen: Die Fahrtleitung lässt den Eigentümer nach vorn oder hinten anstehen, und nach dem Aussteigen führt sie hier weiter ----------
const FAHRT = { // [wer, was nach dem Aussteigen zu sehen ist]
  maschinen: ['Dieter Dampf, Fahrtleiter', 'Bremse, Dampf, Stille. Hildegards Frisur sitzt. Niemand weiß, wie.'],
  hafen: ['Inge Flut, Fahrtleiterin', 'Christian wringt seine Krawatte aus. „Dafür zahlen die Leute“, sagt er. „Gut.“'],
  dschungel: ['Björn Bügel, Fahrtleiter', 'Aussteigen rechts. Ein Kind fragt, ob ihr noch mal mitfahrt. Es fragt nicht euch, es fragt eure Mutter.'],
  polar: ['Frida Frost, Fahrtleiterin', 'Der Zug steht, die Sitze klappen zurück. Moshe hat sich zwischendurch den Preis für das Nordlicht notiert.'],
};
const akt = (W, was) => REG.aktivitaeten.get(`${W.id}-${was}`), VORN = W => akt(W, 'anstehen').dran; // „Ihr steht vorn. Welche Reihe?“: dasselbe Gespräch wie am Ende der Schlange
const geht = k => gilt(VORN(ersteWelt(k)).rede.rede[0].wenn, k); // fährt sie gerade? Das weiß das Paket bahnen
const BUERO_RUFT = von => [los(von, 'Zum Büro, die erste Entscheidung wartet'), { text: 'Noch ein bisschen bleiben', wirkung: vor(von), sagt: 'Ab jetzt gilt für euch, was für alle gilt: anstellen, einsteigen, festhalten.' }];
const fahrt = w => { const [name] = FAHRT[w], W = WELTEN[w], nass = w === 'hafen';
  return { name, bild: B(`chef-${w}`), ohneMerk: true, rede: [
    { sagt: k => { const Q = schlange(k, W.id); return !geht(k) ? `„Der Eigentümer! Schlechter Moment. ${offen(k, W.id)?.grund || 'Gerade fährt sie nicht.'}“ ${name.split(' ')[0]} hebt trotzdem das Seil. „Probesitzen geht immer.“`
      : `„Der Eigentümer! ${W.bahn}, alles bereit.“ ${Q?.wartende > 1 ? `${zahl(Q.wartende)} Leute stehen an und schauen, was ihr jetzt macht.` : 'Es steht noch keiner an. Ein seltenes Bild.'}`; }, wahl: [
      { text: 'Nach vorn, heute einmal ohne Anstehen', wenn: geht, wirkung: k => { wirke({ tun: VORN(W) }, k); } },
      { text: 'Hinten anstellen wie alle', wenn: geht, wirkung: { laune: 3, effekt: { art: 'steigt', was: 'herz', gruppe: true } }, tun: { aktivitaet: `${W.id}-anstehen` } },
      { text: 'Probesitzen', wenn: k => !geht(k), weiter: 'sitz' }, { text: 'Gleich' }] },
    { id: 'sitz', nur: true, wirkung: { laune: 3, tagebuch: `Probegesessen: ${W.bahn}. Sie fuhr nicht, wir trotzdem ein bisschen.` }, sagt: nass ? 'Ihr sitzt im Boot, und das Boot liegt still. Christian macht die Wellen nach, Micha dreht sich dazu im Kreis. „Doch“, sagt Christian. „Die behalten wir.“' : 'Ihr sitzt im stehenden Zug. Christian macht die Geräusche. Micha legt sich in die Kurve. „Doch“, sagt Christian. „Die behalten wir.“', wahl: BUERO_RUFT(3) }] }; };
const FAHRTEN = Object.fromEntries(Object.keys(WELTEN).map(w => [w, fahrt(w)])), welt = k => Object.keys(WELTEN).find(w => WELTEN[w] === ersteWelt(k));
const DANACH = Object.fromEntries(Object.entries(FAHRT).map(([w, [name, nachher]]) => [w, { name, bild: B(`chef-${w}`), ohneMerk: true, rede: [{ sagt: `${nachher} „Bis morgen, Herr Direktor?“`, wahl: [{ text: 'Zum Büro, die erste Entscheidung wartet', wirkung: k => { geh(k); } }, { text: 'Noch ein bisschen bleiben', sagt: 'Ab jetzt gilt für euch, was für alle gilt: anstellen, einsteigen, festhalten.' }] }] }]));
/** Fährt gerade jemand die erste Bahn? */
export const unterwegs = k => stunde(k) === 3 && (k.gerade?.() || []).some(t => t.akt?.id === `${ersteWelt(k).id}-fahrt`);
/** Jede Minute, an jedem neuen Ort und vor dem Knopf „Weiter“: Saß jemand in der ersten Bahn und ist wieder heraus (auch über den Notausstieg), ist der Schritt getan (true), und die Fahrtleitung verabschiedet sich, sobald nichts mehr offen ist */
export function nachFahrt(k) {
  const f = k.s.flags, W = ersteWelt(k);
  if (stunde(k) !== 3) delete f['einzug-faehrt'];
  else if (unterwegs(k)) f['einzug-faehrt'] = 1;
  else if (f['einzug-faehrt']) { delete f['einzug-faehrt']; const w = welt(k); wirke({ tagebuch: `Erste Fahrt als Eigentümer: ${W.bahn}.` }, k); weiterStunde(k, 3); oeffne(DANACH[w], k); return true; }
  return false;
}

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
  { id: 'fertig', nur: true, sagt: 'Oben klappt am Kassenhaus die Tafel um. „Was daraus wird, steht morgen früh im Parkbuch“, sagt Frau Ordner. „Das war die erste Stunde. Der Rest ist Ihr Park. Und um sechs ist Essen, im Tempelsaal. Das kommt nicht von mir, das kommt von Hildegard.“', wirkung: [{ wirkung: { tagebuch: 'Die erste Entscheidung ist gefallen: der Eintritt. Frau Ordner hat gestempelt.' } }, { wirkung: k => { (k.s.merk['bekannte-hildegard'] ||= {}).tisch = k.l.tag; } } /* eingeladen, wie wenn man Hildegard selbst fragt (Paket bekannte) */], wahl: [
    { text: 'Was ist heute los?', wirkung: vor(4), tun: { heute: true } }, { text: 'Einfach loslaufen', wirkung: vor(4), sagt: 'Der Park wartet oben. Und wenn etwas ist: Herr Klemm weiß, wo ihr seid.' }] }] };

for (const [id, r] of [['st-1', SUITE], ['st-2', LEITSTAND], ['st-3', k => FAHRTEN[welt(k)]], ['st-4', BUERO]]) redeZu(id, r);

const wartend = (id, frage, rede) => [{ wenn: k => aktuell(k)?.id === id, sagt: frage, wahl: [{ text: 'Ja', tun: { rede } }, { text: 'Gleich' }] }, { sagt: '„Schönen Tag noch, Herr Direktor.“' }];
export const figuren = [
  { id: 'einzug-polster', name: 'Rosi Polster, Etage 5', zeigName: true, nachts: true, tags: ['personal'], bild: B('polster'), tag: auftritt('einzug-suite', 'park-hafenhotel-og5.suite-diele', [8, 133], 'zeigt die Suite'), nah: ruft('st-1', 'Da sind Sie ja. Schuhe abtreten!', 4), rede: wartend('st-1', '„Soll ich Ihnen die Suite zeigen?“', SUITE) },
  ...Object.entries(WELTEN).map(([w, W]) => ({ id: `einzug-chef-${w}`, name: FAHRT[w][0], zeigName: true, nachts: true, tags: ['personal'], bild: B(`chef-${w}`), tag: auftritt(`einzug-bahn-${w}`, W.ort, W.chef.slice(1), 'hält das Seil auf'), nah: ruft('st-3', 'Platz da, der Eigentümer!', 4), rede: wartend('st-3', '„Eine Runde, Herr Direktor?“', FAHRTEN[w]) })),
  { id: 'einzug-ordner', name: 'Gerlinde Ordner', zeigName: true, nachts: true, tags: ['personal'], bild: B('ordner'), tag: auftritt('einzug-buero', 'park-gaenge.buero', [275, 195], 'sortiert Ordner'), nah: ruft('st-4', 'Herr Direktor. Eine Unterschrift, bitte.', 4), rede: wartend('st-4', '„Haben Sie eine Minute für den Eintritt?“', BUERO) },
];
export const punkte = [{ id: 'einzug-pult-suite', karte: 'park-hafenhotel-og5', at: [10, 145], name: 'Leitstand', art: 'ansehen', wenn: k => stunde(k) === 2, tun: { rede: PULT } }]; // danach ist es der Leitstand des Pakets leitstand
/** Der Morgen: Was der Preis gebracht hat (einmal), wer im großen Bett lag (einmal) */
export function morgen(k) {
  const f = k.s.flags, p = f['einzug-preis'];
  if (f['einzug-bett'] && k.s.einmal['einzug-bett-erzaehlt'] == null && BETT[f['einzug-bett']]) wirke({ nie: 'einzug-bett-erzaehlt', erholung: 8, tagebuch: BETT[f['einzug-bett']][2] }, k);
  if (p && f['einzug-preis-tag'] < k.l.tag && k.s.einmal['einzug-preis-folge'] == null) {
    const b = leitung(k)?.bericht;
    wirke({ nie: 'einzug-preis-folge', laune: 3, tagebuch: `${b ? `Gestern ${zahl(b.gaeste)} Gäste, ${zahl(b.umsatz)} Euro. ` : ''}${FOLGE[p]}` }, k);
  }
}
