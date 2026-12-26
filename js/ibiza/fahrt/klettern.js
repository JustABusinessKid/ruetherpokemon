// Ibiza-Welt, Paket „fahrt“, Punkt 14: über Balkone. Von außen an Regenrinne, Palme, Sonnensegel oder Rankgitter in den ersten Stock, von Balkon zu Balkon im selben
// Flügel und wieder hinunter. Geht es schief: Busch, Pool oder ein fremder Balkon, auf dem schon einer sitzt und es sich merkt.
import { wirke, gilt, rnd, hashStr } from '../kern.js';
import { BILD, auftritt, mein, erwischt, weg, abgehaengt, aufmachen } from './hilfe.js';
import { PLAN as DACH } from '../dach/plan.gen.js'; // Paket dach: wo man vom obersten Balkon aufs Dach kommt (Feld der Karte dach je Flügel)
import { bewohner as wohntIn, daheim } from '../einbruch/bewohner.js'; // Paket einbruch: wer in welchem Gästezimmer wohnt und ob er gerade dort ist

// Flügel: offene Südzimmer (Nummern auf der Karte), woran man hochkommt, wo man unten steht bzw. landet, wer dort wohnt
const X = { 2: 1, 4: 6, 6: 11, 8: 16, 10: 25, 12: 30, 14: 35, 16: 40 };
const F = (nr, zimmer, was, at, busch, wohnt, x = {}) => ({ nr, zimmer: zimmer.map(z => nr + 100 + z), was, at, busch, wohnt: nr + 100 + wohnt, ...x });
export const FLUEGEL = [
  F(2000, [2, 4, 8, 14, 16], 'Palme', [48, 87], [46, 89], 14, { name: 'Herr Pohl', look: { hemd: '#3F8EF5', haar: '#8A8A8A', brille: true }, tut: 'löst Kreuzworträtsel', erst: 'Sieben waagerecht: „Eindringling“. Zehn Buchstaben. Moment. RUETHER passt nicht.', wieder: 'Sieben waagerecht ist wieder da.', tags: 'Sie sind die vom Balkon! Ich habe das Wort inzwischen: Fassadenkletterer. Ging nicht auf.' }),
  F(3000, [2, 4, 8, 10, 12, 14, 16], 'Regenrinne', [70, 121], [68, 123], 14, { pool: [75, 120], name: 'Frau Stamm', look: { hemd: '#E0634C', haar: '#C9C9C9' }, tut: 'gießt eine Plastikpflanze', erst: 'Die Pflanze ist aus Plastik. Sagen Sie nichts. Ich sage auch nichts.', wieder: 'Ah, der Nachbar von außen. Gießen Sie mit?', tags: 'Der Plastikpflanze geht es besser, seit Sie da waren. Sie hat jetzt Gesellschaft: einen Schuh.' }),
  F(4000, [2, 4, 6, 8, 12], 'Sonnensegel', [98, 140], [97, 142], 6, { name: 'Kegelbruder Uwe', look: { hemd: '#F2C94C', haar: '#8A5D36' }, tut: 'zählt Flaschen', erst: 'Bist du vom Zimmerservice? Falsche Seite. Aber stell hin.', wieder: 'Zimmerservice! Wieder ohne Tablett!', tags: 'Jungs, das ist er! Der Zimmerservice von außen!' }),
  F(5000, [2, 6, 8, 10, 14, 16], 'Regenrinne', [60, 148], [59, 149], 8, { name: 'Ehepaar Lindner', look: { hemd: '#3FC1B0', haar: '#6B4423' }, tut: 'schweigt sich an', erst: '„Schatz, da ist jemand.“ – „Endlich mal Besuch.“', wieder: '„Er schon wieder.“ – „Lass ihn, er redet wenigstens.“', tags: 'Wir haben gestern zwei Stunden über Sie geredet. Danke. Sonst reden wir nicht.' }),
  F(6000, [4, 8, 12], 'Palme', [151, 153], [152, 157], 8, { name: 'Frau Vogt', look: { hemd: '#9B6BDF', haar: '#1E1E24' }, tut: 'macht Yoga', erst: 'Atmen Sie aus. Und jetzt erklären Sie es mir.', wieder: 'Der hängende Hund ist wieder da. Atmen.', tags: 'Ihre Haltung am Geländer war gut. Die Hüfte noch etwas öffnen.' }),
  F(7000, [4, 6, 8, 10, 14, 16], 'Rankgitter', [140, 130], [141, 132], 10, { name: 'Herr Tamm', look: { hemd: '#F4E8C8', haar: '#C9C9C9', hut: 'stroh' }, tut: 'beobachtet Vögel', erst: 'Pst. Eine Mönchsgrasmücke. … Jetzt ist sie weg. Und Sie sind kein Vogel.', wieder: 'Großer Balkonsteiger, Männchen. Zweite Sichtung.', tags: 'Sie stehen in meinem Vogelbuch. Seite vierzig. Unter „Zugvögel“.' }),
  F(8000, [4, 6, 16], 'Regenrinne', [198, 122], [198, 124], 6, { name: 'Oma Trude', look: { hemd: '#F28FB0', haar: '#EDEDED', brille: true }, tut: 'strickt', erst: 'Kind, du bist ja ganz dünn angezogen. Halt mal die Wolle.', wieder: 'Da bist du ja. Arme hoch, ich muss messen.', tags: 'Junge! Der Ärmel ist fertig. Komm wieder über den Balkon, die Tür quietscht.' }),
  F(9000, [2, 6, 8, 10, 14], 'Sonnensegel', [193, 153], [193, 156], 10, { name: 'Herr Kunze', look: { hemd: '#2F6B4F', haar: '#6B4423' }, tut: 'telefoniert mit dem Büro', erst: '„Ich muss Schluss machen, hier klettert einer.“ … „Nein, Chef. Freiwillig.“', wieder: '„Chef? Er ist wieder da. Ja. Der vom Balkon.“', tags: 'Mein Büro lässt grüßen. Die haben jetzt eine Wette laufen, wann Sie fallen.' }),
];
const karte = f => `wing-${f.nr}`, ort = (f, z) => `${karte(f)}.zimmer-${z}`, balkon = (f, z) => ({ karte: karte(f), at: [X[z % 100] + 2, 24] });
const bewohner = f => `fahrt-bewohner-${f.nr}`, eigenes = (k, f, z) => k.s.flags.zimmer === ort(f, z);
const da = (k, f) => gilt({ zeit: [['07:00', '11:00'], ['14:00', '22:00']], nicht: { wetter: ['regen', 'flut'] } }, k);
// Aussicht: weite = Zimmer dazwischen (0 = Nachbar). Gerechnet wird mit dem, der gerade führt; Viktor bremst alle
export function aussicht(k, weite) {
  const z = x => gilt({ zustand: x }, k), hier = k.fuer?.length ? k.fuer : k.team;
  return Math.max(0.05, Math.min(0.95, 0.86 - weite * 0.12 - (hier.includes('viktor') ? 0.14 : 0) - (z('betrunken') ? 0.25 : z('angeheitert') ? 0.05 : 0) - (z('nass') ? 0.08 : 0) - (z('pappsatt') ? 0.15 : 0) - (z('fahrt-pflaster') ? 0.06 : 0) - (k.l.wetter.regen ? 0.15 : 0) + (gilt({ traegt: { tag: 'sport' } }, k) ? 0.06 : 0)));
}
const wort = p => (p > 0.75 ? 'sieht machbar aus' : p > 0.55 ? 'gewagt' : p > 0.35 ? 'sehr gewagt' : 'eigentlich nein');
const zu = (k, f, z, x = {}) => {
  mein(k).balkon[z] = (mein(k).balkon[z] | 0) + 1;
  wirke({ ...(eigenes(k, f, z) && { flag: 'zimmer-drin' }), zaehle: 'fahrt-balkone', laune: 3, dauert: 1, versetze: { ...balkon(f, z), fest: true }, ...x }, k);
  weg(k, eigenes(k, f, z) ? 'zimmer' : 'fremd');
};
function faellt(k, f, z) { // Slapstick, keiner verletzt sich
  const viktor = (k.fuer?.length ? k.fuer : k.team).includes('viktor'), art = Math.floor(k.rng() * 3), vor = viktor ? 'Das Geländer sagt Knack. Viktor sagt: „Das war schon so.“ ' : '';
  wirke({ zaehle: 'fahrt-gefallen', laune: -1, ton: 'hit', erholung: -4 }, k);
  if (f.pool && art === 1) wirke({ nass: 100, versetze: { karte: 'out', at: f.pool }, ton: 'wave', sagt: `${vor}Daneben. Zum Glück ist daneben der Pool. Wertung vom Beckenrand: Acht Komma fünf.`, tagebuch: 'Vom Balkon in den Pool gefallen. 8,5 Punkte.', tun: { wirkung: { effekt: [{ art: 'spritzt', gruppe: true, n: 40 }, { art: 'jubelt', gruppe: true, r: 6 }] } } }, k);
  else if (art === 2 && z !== f.wohnt && da(k, f)) { mein(k).balkon[f.wohnt] = (mein(k).balkon[f.wohnt] | 0) + 1; wirke({ versetze: { ...balkon(f, f.wohnt), fest: true }, sagt: `${vor}Verschätzt. Auch ein Balkon. Nur bewohnt.` }, k); besuch(k, f); }
  else wirke({ versetze: { karte: 'out', at: f.busch }, zustand: { 'fahrt-blaetter': 90 }, sagt: `${vor}Ein Busch. Er war schon vorher rund. Jetzt ist er innen hohl.`, tagebuch: 'Vom Balkon in den Busch gefallen. Weich.', tun: { wirkung: { effekt: { art: 'bebt', gruppe: true, ms: 300 } } } }, k);
}
const klettere = (k, f, z, weite, x = {}) => { if (k.rng() < aussicht(k, weite)) { zu(k, f, z, x); if (z === f.wohnt && da(k, f)) besuch(k, f); } else faellt(k, f, z); };
// Der Bewohner sitzt da: Er sagt etwas, merkt es sich und erkennt einen später am Pool wieder
function besuch(k, f) {
  const id = bewohner(f), m = (k.s.merk[id] ||= {}); m.besuch = (m.besuch | 0) + 1; m.zuletzt = k.l.tag;
  aufmachen(k, { id: `${id}-balkon`, name: f.name, rede: [{ sagt: m.besuch > 1 ? f.wieder : f.erst, wahl: [
    { text: 'Fenster-Kontrolle. Alles in Ordnung.', chance: { kunst: 'bluff', basis: 0.5 }, gut: { sagt: '„Na endlich. Es klemmt seit Montag.“', wirkung: { laune: 3, merkeBei: { [id]: { kontrolle: 1 } } } }, schlecht: { sagt: '„Ohne Leiter?“ Es greift zum Telefon.', wirkung: q => { wirke({ merkeBei: { [id]: { gemeldet: q.l.tag } } }, q); erwischt(q, `Auf dem Balkon von ${f.wohnt}`, 10, { zeuge: true, n: 1 }); } } },
    { text: 'Ein Dosenbier dalassen', kostet: { dosenbier: 1 }, pleite: 'Kein Dosenbier dabei.', sagt: 'Schweigen ist käuflich. Es kostet ein Dosenbier.', wirkung: { laune: 3, merkeBei: { [id]: { bier: '+1' } }, ruf: { gaeste: 2 } } },
    { text: 'Entschuldigung. Falscher Balkon.', sagt: '„Es gibt hier keinen richtigen.“', wirkung: { merkeBei: { [id]: { hoeflich: '+1' } } } }] }] });
}

// Was in fremden Zimmern zu sehen ist, wechselt je Zimmer; mitnehmen ist Einbruch, aufräumen erstaunt. Es passt zu dem, der dort wohnt (Paket einbruch, bewohner.js):
// Schwäne, Fernseher und Klimaanlage gehören dem Haus und passen überall; Koffer mit Zettel stehen bei Rentnern, sortierte Socken bei Frühaufstehern, das Kleid bei den Frischvermählten
const ZIMMER = [
  ['Auf dem Sessel sitzen 14 Handtuch-Schwäne. Sie schauen zur Tür.', 'Einen fünfzehnten falten', 'Er sieht aus wie eine Ente mit Sorgen. Er passt dazu.'], ['Drei Koffer, alle zu. Ein Zettel: „Nicht öffnen, Heinz.“', 'Darunter schreiben: „Heinz war es nicht.“', 'Heinz hat jetzt ein Alibi.'],
  ['Alles ordentlich. Die Socken nach Datum sortiert.', 'Dienstag und Mittwoch vertauschen', 'Das wird ein langer Mittwoch.'], ['Der Fernseher läuft. Tennis, ohne Ton. Es steht schon lange 40 beide.', 'Den Ton anmachen', 'Plopp. Plopp. Jetzt ist es gemütlich.'],
  ['Ein Hochzeitskleid am Fenster und Turnschuhe darunter.', 'Einen Glückwunsch auf den Block schreiben', '„Alles Gute von außen.“'], ['Die Klimaanlage steht auf 16. Auf dem Nachttisch liegt eine Mütze.', 'Auf 24 stellen', 'Das Zimmer atmet aus. Irgendwer wird das Hildegard zu verdanken haben.'],
];
const zimmerVon = z => { const B = wohntIn(z), i = B?.fig === 'entdecken-okafor' ? 4 : { rentner: 1, sportler: 2 }[B?.art]; return ZIMMER[i ?? [0, 3, 5][hashStr(`z${z}`) % 3]]; };
// Ob drinnen jemand ist, entscheidet der Tagesablauf des Bewohners (einbruch: daheim), nicht nur der eine, der auf seinem Balkon sitzt. Ein Zimmer ohne Bewohner dort ist leer
const leer = (k, z) => { const B = wohntIn(z); return !B || !daheim(B, k); };
const punkt = (f, z) => {
  const i = f.zimmer.indexOf(z), nachbarn = [f.zimmer[i - 1], f.zimmer[i + 1]].filter(Boolean), weite = n => Math.abs(Object.keys(X).indexOf(String(n % 100)) - Object.keys(X).indexOf(String(z % 100))) - 1 + ((z % 100 < 9) !== (n % 100 < 9) ? 1 : 0), Q = i => () => zimmerVon(z)[i] /* erst zur Laufzeit: Wer wo wohnt, steht erst fest, wenn alle Pakete eingehängt sind */, merk = `fahrt-in-${z}`, nurFremd = k => !eigenes(k, f, z);
  return { id: `fahrt-balkon-${z}`, ...balkon(f, z), name: `Balkon ${z}`, zeichen: 'hand', klein: true, jagd: true, ohneMerk: true, rede: [
    { sagt: k => `${eigenes(k, f, z) ? 'Euer Balkon.' : `Balkon ${z}. Nicht eurer.`} Das Geländer geht bis zur Hüfte. Die Nachbarn sind nah. Unten ist ein Busch.`, wahl: [
      ...nachbarn.map(n => ({ text: k => `Hinüber zu ${n}${eigenes(k, f, n) ? ' (eures)' : ''}: ${wort(aussicht(k, weite(n)))}`, wirkung: k => klettere(k, f, n, weite(n)) })),
      { text: k => `Hinunter, ${f.was}: ${wort(aussicht(k, 0))}`, wirkung: k => { if (k.rng() < aussicht(k, 0)) { abgehaengt(k, 'balkon'); wirke({ versetze: { karte: 'out', at: f.at }, laune: 2, zaehle: 'fahrt-hinunter', sagt: 'Unten. Beide Schuhe noch dran.' }, k); } else faellt(k, f, z); } },
      ...(z === f.zimmer.at(-1) && DACH.balkon?.[f.nr] ? [{ text: k => `Hinauf aufs Dach: ${wort(aussicht(k, 1))}`, wirkung: k => { if (k.rng() < aussicht(k, 1)) { abgehaengt(k, 'balkon'); wirke({ versetze: { karte: 'dach', at: DACH.balkon[f.nr], fest: true }, laune: 3, zaehle: 'fahrt-aufsdach', dauert: 1, sagt: `Am Fallrohr hinauf, über die Brüstung: das Dach vom Flügel ${f.nr}. Kies, Himmel, niemand.` }, k); } else faellt(k, f, z); } }] : []),
      { text: 'Ins Zimmer schauen', wenn: k => nurFremd(k) && leer(k, z) && !(z === f.wohnt && da(k, f)), weiter: 'drin' }, { text: 'Oben bleiben' }] },
    { id: 'drin', nur: true, sagt: () => `${Q(0)()} Es ist keiner da.`, wahl: [
      { text: Q(1), wenn: { einmal: merk }, zeige: 'immer', sperre: 'Das habt ihr heute schon getan.', sagt: Q(2), wirkung: { einmal: merk, laune: 4, zaehle: 'fahrt-heimlich' } },
      { text: 'Den Bademantel mitnehmen', wenn: { einmal: `${merk}-m` }, zeige: 'immer', sperre: 'Am Haken hängt keiner mehr.', sagt: 'Flauschig, mit Nummer. Die Nummer ist nicht deine.', wirkung: [{ wirkung: { einmal: `${merk}-m`, gib: 'fahrt-bademantel' } }, { wirkung: k => { erwischt(k, `Einbruch in Zimmer ${z}`, 25, { ruft: 'Das ist nicht Ihr Zimmer!' }); } }] },
      { text: 'Ordentlich durch die Tür hinaus', wirkung: { versetze: { karte: karte(f), at: [X[z % 100] + 1, 14] }, sagt: 'Die Tür fällt zu. Von innen ging sie ganz leicht.' } }, { text: 'Weiter' }] }] };
};
export const punkte = [
  ...FLUEGEL.flatMap(f => f.zimmer.map(z => punkt(f, z))),
  ...FLUEGEL.map(f => { const z = f.zimmer.includes(f.nr + 102) && f.at[0] < 100 ? f.zimmer[0] : f.zimmer.at(-1); return { id: `fahrt-hoch-${f.nr}`, karte: 'out', at: f.at, name: `${f.was} am Flügel ${f.nr}`, zeichen: 'hand', jagd: true, ohneMerk: true, rede: [{ sagt: k => `${f.was}. ${{ Regenrinne: 'Sie ist festgeschraubt. Überwiegend.', Palme: 'Sie lehnt sich an den ersten Stock. Als hätte sie das schon öfter gemacht.', Sonnensegel: 'Gespannt wie ein Trampolin, bis hinauf zum Geländer.', Rankgitter: 'Für Blumen gedacht. Die Blumen sind weniger schwer.' }[f.was]} Oben: Balkon ${z}${eigenes(k, f, z) ? ', eurer' : ''}. Von dort geht es am Geländer weiter.`, wahl: [
    { text: k => `Hochklettern: ${wort(aussicht(k, 0))}`, wirkung: k => { const p = k.rng() < aussicht(k, 0); if (!p) { wirke({ zaehle: 'fahrt-gefallen', laune: -1, ton: 'hit', zustand: { 'fahrt-blaetter': 60 }, sagt: 'Ein Meter hoch, ein Meter runter. Der Busch kennt euch jetzt.', effekt: { art: 'bebt', gruppe: true, ms: 250 } }, k); if (!k.jagd) erwischt(k, 'An der Fassade geklettert', 6, { n: 1, ruft: 'Runter da!' }); return; } abgehaengt(k, 'balkon'); zu(k, f, z, { sagt: `Oben. Balkon ${z}.${k.jagd ? ' Die Security klettert nicht. Wegen der Versicherung.' : ''}` }); if (z === f.wohnt && da(k, f)) besuch(k, f); } },
    { text: 'Wer wohnt da oben?', sagt: `Auf ${f.wohnt} wohnt jemand: ${f.name}, ${f.tut}. Die anderen sind meistens am Pool.` }, { text: 'Lieber die Treppe' }] }] }; }),
];
// Paket dach: vom Dach am Fallrohr hinunter auf den letzten offenen Balkon des Flügels (geht es schief: wie sonst auch Busch, Pool oder der bewohnte Balkon)
export const vomDach = (k, nr) => { const f = FLUEGEL.find(x => x.nr === nr), z = f.zimmer.at(-1); klettere(k, f, z, 1, { sagt: `Über die Brüstung, am Fallrohr hinunter: Balkon ${z}.` }); };
export const figuren = FLUEGEL.map(f => ({ id: bewohner(f), name: f.name, zeigName: true, look: f.look, tags: ['gast'],
  tag: auftritt({ von: '07:00', ort: ort(f, f.wohnt), platz: 'balkon', wenn: { nicht: { wetter: ['regen', 'flut'] } }, tut: f.tut }, { von: '11:15', ort: ['pool-palace', 'pool-ovalada'][f.nr / 1000 % 2], platz: 'liege', haltung: 'liegt', wenn: { nicht: { wetter: ['regen', 'flut'] } }, tut: 'macht Pause vom Balkon' }, { von: '14:00', ort: ort(f, f.wohnt), platz: 'balkon', wenn: { nicht: { wetter: ['regen', 'flut'] } }, tut: f.tut }, { von: '22:00', weg: true }),
  nah: [{ wenn: k => k.karte === 'out' && (k.s.merk[bewohner(f)]?.zuletzt ?? k.l.tag) < k.l.tag, r: 4, sagt: 'Da ist ja der vom Balkon!', einmal: 'tag' }],
  rede: [
    { wenn: k => (k.s.merk[bewohner(f)]?.gemeldet ?? k.l.tag) < k.l.tag, sagt: `${f.tags} Die Security hat gefragt. Ich habe gesagt: groß, klein, mit Hut, ohne Hut.`, einmal: 'tag', wahl: [{ text: 'Danke fürs ungenaue Hinschauen', wirkung: { fahndung: -6, laune: 3 }, sagt: '„Gern. Ich hatte die Brille nicht auf.“' }, { text: 'Bis später.' }] },
    { wenn: k => (k.s.merk[bewohner(f)]?.zuletzt ?? k.l.tag) < k.l.tag, sagt: f.tags, wahl: [{ text: 'Welcher Balkon ist denn frei?', sagt: `„Links und rechts von mir ist tagsüber keiner. Und die ${f.was} hält, sagt mein Enkel.“`, wirkung: { laune: 2 } }, { text: 'Bis später. Über den Balkon.' }] },
    { sagt: `Zimmer ${f.wohnt}, mit Balkon. Letzte Nacht ist da einer an der ${f.was === 'Rankgitter' || f.was === 'Sonnensegel' ? 'Fassade' : f.was} hochgekommen. Hat sich im Stockwerk geirrt, sagt er.` }] }));
export const dinge = { 'fahrt-bademantel': { name: 'Bademantel mit Nummer', text: 'Flauschig und fremd. Tragen fällt auf, verkaufen vielleicht nicht.', stapel: 6, bild: BILD('bademantel'), tags: ['diebesgut'], hehler: 70 } };
export const zustaende = { 'fahrt-blaetter': { name: 'Blätter im Haar', art: 'schlecht', blick: 0.85, erklaert: 'Aus einem Busch gekommen. Im Grünen sieht man dich schlechter, im Restaurant besser.', sprueche: ['Da wohnt etwas in deinem Haar.', 'Ich trage heute Oleander.'] } };
export const sprueche = [{ wenn: { zustand: 'fahrt-blaetter' }, wer: 'hildegard', sagt: 'Halt still. Da ist ein Zweig. Und noch einer.' }, { wenn: k => k.karte.startsWith('wing-') && mein(k).balkon && rnd(k.l.tag, 5) > 0.5 && !!k.s.zaehler['fahrt-balkone'], wer: 'viktor', sagt: 'Eine Tür ist ein Balkon mit Klinke. Wir könnten sie benutzen.' }];
export const on = {};
