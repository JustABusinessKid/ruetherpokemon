// Ibiza-Welt, Paket „nachtleben“: die zehn Bars. Tagsüber Rollladen und Zettel, abends Wirt, Karte in drei Preisstufen, Stammgast und der Dreh jeder Bar mit seiner Folge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, hat, karte } from '../../js/ibiza/index.js';
import { BAR_LISTE } from '../../js/ibiza/nachtleben/bars.js';
import { N, nacht, nach, punkt, sprich, waehle, kann, texte, bestelle, fertig, steht, hatte, gesagt, laufe } from './nachtleben-hilfe.mjs';

const W = nr => N(`wirt-${nr}`), G = nr => N(`gast-${nr}`), K = nr => N(`karte-${nr}`), merk = (T, id) => T.S().merk[id] || {};
const an = (T, nr) => nach(T, `stadt.bar-${nr}`, 'theke');

test('Elf Parzellen, elf Abendorte: jeder hat Namen, Öffnungszeit ab 19 oder 20 Uhr (Tanzbar ab 22), Wirt, Stammgast, Karte mit vier Getränken', () => {
  assert.equal(BAR_LISTE.length, 10);
  for (const nr of ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11']) assert.ok(REG.orte.get(`stadt.bar-${nr}`)?.name && ORTE[`stadt.bar-${nr}`].name === REG.orte.get(`stadt.bar-${nr}`).name, `Bar ${nr} hat einen Namen`);
  assert.equal(new Set(BAR_LISTE.map(b => b.name)).size, 10);
  for (const b of BAR_LISTE) {
    assert.ok(['19:00', '20:00'].includes(b.auf[0]), b.name);
    const T = nacht({ zeit: '21:00', ort: b.ort, platz: 'theke' });
    assert.equal(steht(T, W(b.nr))?.ort, b.ort, `${b.name}: Wirt steht da`); assert.equal(steht(T, G(b.nr))?.ort, b.ort, `${b.name}: Stammgast sitzt da`);
    const v = karte(K(b.nr), T.welt.kontext()); assert.ok(v.ok, `${b.name}: ${v.grund}`); assert.equal(v.posten.length, 4, `${b.name}: ${v.posten.map(q => q.p.name)}`);
    assert.ok(v.posten.every(q => q.sats >= 300), `${b.name}: In der Stadt ist nichts inklusive`);
  }
});

test('Tagsüber ist der Rollladen unten: kein Wirt, keine Karte, ein Zettel, der sagt, wann es losgeht (und den Ort auf den Plan setzt)', () => {
  for (const b of BAR_LISTE) {
    const T = nacht({ zeit: '13:00', ort: b.ort, platz: 'tuer' });
    assert.equal(steht(T, W(b.nr)), null, b.name); assert.ok(!karte(K(b.nr), T.welt.kontext()).ok); assert.match(karte(K(b.nr), T.welt.kontext()).grund, /Rollladen unten/);
    punkt(T, N(`zettel-${b.nr}`)); assert.match(gesagt(T), /Rollladen unten\. Zettel:/, b.name); assert.ok(T.S().kennt.includes(b.ort), `${b.name} steht jetzt auf dem Plan`);
  }
});

test('Die Preise steigen um zehn und um Mitternacht; bestellt wird an der Theke, das Getränk wirkt, der Stempel kommt ins Album', () => {
  const T = nacht({ zeit: '19:30', ort: 'stadt.bar-01', platz: 'theke' }), preis = () => karte(K('01'), T.welt.kontext()).posten.find(q => q.p.name === 'Schiefer Anker').sats;
  assert.equal(preis(), 900); const vorher = T.e.sats, p0 = T.S().werte.pegel;
  bestelle(T, K('01'), /Schiefer Anker/); assert.equal(T.e.sats, vorher - 900); assert.ok(T.S().werte.pegel > p0 + 10); assert.ok(hatte(T, 'bar-01')); assert.equal(merk(T, W('01')).glas, 1);
  T.welt.stelle({ zeit: '22:30' }); T.welt.takt(16); assert.equal(preis(), 1170);
  T.welt.stelle({ zeit: '00:20' }); T.welt.takt(16); assert.equal(preis(), 1440);
  assert.equal(karte(K('01'), T.welt.kontext()).posten.length, 4, 'immer nur die Stufe, die gilt');
});

test('Wer voll ist, wird nicht bedient: Der Wirt sagt es, die Karte bleibt zu', () => {
  const T = nacht({ zeit: '21:30', ort: 'stadt.bar-02', platz: 'theke' }); T.welt.stelle({ werte: { pegel: 90 } }); T.welt.takt(16);
  const v = karte(K('02'), T.welt.kontext()); assert.ok(!v.ok); assert.match(v.grund, /Du hast genug/); assert.equal(v.zugang.wer, W('02'));
});

const WT = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'], morgen = (T, zeit) => { T.welt.zu(); T.welt.stelle({ zeit, tag: WT[(T.L().wt + 1) % 7] }); T.welt.takt(16); };
const aktiv = (T, z) => !!T.welt.hud().zustaende?.some?.(x => x.id === z) || T.S().zust[z] != null || !!T.S().zustVon?.[z];

test('El Ancla Torcida: Auf den Deckel geht es, aber der Strich bleibt. Am nächsten Abend gibt es erst nach dem Zahlen wieder etwas, mit Zins', () => {
  const T = nacht({ zeit: '20:00', ort: 'stadt.bar-01', platz: 'theke' }), p0 = T.S().werte.pegel, s0 = T.e.sats;
  sprich(T, W('01')); waehle(T, /auf den Deckel/); T.welt.zu(); assert.equal(merk(T, W('01')).deckel, 700); assert.ok(T.S().werte.pegel > p0); assert.equal(T.e.sats, s0, 'heute kostet es nichts');
  morgen(T, '20:00'); an(T, '01'); const v = karte(K('01'), T.welt.kontext()); assert.ok(!v.ok); assert.match(v.grund, /Deckel von gestern/);
  sprich(T, W('01')); assert.ok(!kann(T, /auf den Deckel/), 'kein neuer Strich'); waehle(T, /Deckel zahlen \(840 Sats, mit Zins/); T.welt.zu();
  assert.equal(T.e.sats, s0 - 840); assert.equal(merk(T, W('01')).deckel, 0); assert.ok(karte(K('01'), T.welt.kontext()).ok); assert.ok(T.S().ruf.nachtleben >= 2);
});

test('The Leaky Dinghy: Die Lokalrunde kostet, dafür hängt ein eigener Krug am Haken, das Pint wird billig, und die Engländer im Hotel wissen es', () => {
  const T = nacht({ zeit: '20:00', ort: 'stadt.bar-02', platz: 'theke' });
  sprich(T, W('02')); waehle(T, /Lokalrunde/); T.welt.zu(); assert.equal(hat(T.S(), N('krug')), 1); assert.ok(T.S().ruf.englaender >= 4); assert.equal(merk(T, 'gaeste-englaender').lokalrunde, 1); assert.ok(hatte(T, 'runde'));
  const q = karte(K('02'), T.welt.kontext()).posten.find(x => /eigenen Krug/.test(x.p.name)); assert.equal(q?.sats, 250);
  sprich(T, W('02')); assert.ok(!kann(T, /Lokalrunde/), 'der Krug hängt schon');
  assert.ok(REG.anhang.some(a => a.paket === 'nachtleben' && a.tags?.includes('englaender') && a.nah?.some(n => n.wenn.merk?.lokalrunde)), 'die Engländer im Hotel grüßen den, der die Runde gab');
});

test('Sa Guitarra Coixa: Die offene Bühne macht um neun auf. Wer besteht, ist die Stimme von der Bühne; wer scheitert, ist heiser', () => {
  const F = nacht({ zeit: '20:10', ort: 'stadt.bar-03', platz: 'theke' }); sprich(F, W('03')); assert.ok(!kann(F, /offene Bühne/), 'vor neun zu');
  const T = nacht({ zeit: '21:10', ort: 'stadt.bar-03', platz: 'theke', rng: () => 0.05 }); sprich(T, W('03')); const b = waehle(T, /offene Bühne/); assert.match(b.text, /Hildegard singt alle Strophen/); T.welt.zu();
  assert.ok(aktiv(T, N('lokalheld'))); assert.ok(hatte(T, 'held')); assert.equal(T.S().einmal[N('gesungen')], T.L().tag); sprich(T, W('03')); assert.ok(!kann(T, /offene Bühne/), 'einmal am Abend');
  const S = nacht({ zeit: '21:10', ort: 'stadt.bar-03', platz: 'theke', rng: () => 0.99, team: ['viktor', 'micha'], n: 2 }); sprich(S, W('03')); assert.match(waehle(S, /offene Bühne/).text, /Hausordnung/); S.welt.zu(); assert.ok(aktiv(S, N('heiser')) && !aktiv(S, N('lokalheld')));
});

test('La Lluna Torta: Der Würfelbecher entscheidet, was ins Glas kommt', () => {
  const eins = nacht({ zeit: '21:00', ort: 'stadt.bar-05', platz: 'theke', rng: () => 0.05 }), p0 = eins.S().werte.pegel; sprich(eins, W('05')); waehle(eins, /Würfeln/); eins.welt.zu(); assert.match(gesagt(eins), /Leitungswasser/); assert.ok(eins.S().werte.pegel <= p0); assert.ok(hatte(eins, 'bar-05'));
  const fuenf = nacht({ zeit: '21:00', ort: 'stadt.bar-05', platz: 'theke', rng: () => 0.85 }); sprich(fuenf, W('05')); waehle(fuenf, /Würfeln/); fuenf.welt.zu(); assert.match(gesagt(fuenf), /grüne Wand/); assert.ok(fuenf.S().werte.pegel >= 40 && aktiv(fuenf, N('mut')));
  const pasch = nacht({ zeit: '21:00', ort: 'stadt.bar-05', platz: 'theke', rng: () => 0.97 }); sprich(pasch, W('05')); waehle(pasch, /Würfeln/); pasch.welt.zu(); assert.equal(hat(pasch.S(), N('flasche')), 1); assert.ok(hatte(pasch, 'pasch'));
  assert.equal(pasch.e.sats, 20000 - 600);
});

test('Es Terrat: An der Brüstung sitzt man nur mit Mindestverzehr; zum Sonnenuntergang wird geklatscht', () => {
  const T = nacht({ zeit: '19:50', ort: 'stadt.bar-06', platz: 'theke' }); sprich(T, W('06')); waehle(T, /Brüstung/); fertig(T); assert.equal(T.e.sats, 20000 - 500); assert.ok(aktiv(T, N('abendrot'))); assert.ok(hatte(T, 'abendrot') && hatte(T, 'bar-06'));
  const S = nacht({ zeit: '22:30', ort: 'stadt.bar-06', platz: 'theke' }); S.welt.tun({ aktivitaet: N('bruestung') }); fertig(S); assert.ok(!hatte(S, 'abendrot'), 'nachts klatscht keiner');
});

test('Sol i Ombra: Wer Don Pep dreimal zuhört, bekommt den aus dem Regal dahinter', () => {
  const T = nacht({ zeit: '19:10', ort: 'stadt.bar-07', platz: 'theke' }), z0 = T.L().min;
  assert.ok(!karte(K('07'), T.welt.kontext()).posten.some(q => /Regal dahinter/.test(q.p.name)));
  for (let i = 0; i < 3; i++) { sprich(T, W('07')); waehle(T, /Zuhören/); T.welt.zu(); laufe(T, 4); }
  assert.equal(merk(T, W('07')).zu, 3); assert.ok(hatte(T, 'regal')); assert.ok(T.L().min >= z0 + 30, 'dreimal zwölf Minuten sind vergangen');
  an(T, '07'); bestelle(T, K('07'), /Regal dahinter/); assert.ok(aktiv(T, N('mut')));
});

test('La Prórroga: Wer das Ende verrät, steht draußen und kommt heute nicht wieder hinein; Hildegard tröstet und bekommt ein Bier', () => {
  const T = nacht({ zeit: '20:00', ort: 'stadt.bar-08', platz: 'theke' }), p0 = T.S().werte.pegel;
  sprich(T, W('08')); waehle(T, /armen Jungs/); T.welt.zu(); assert.ok(T.S().werte.pegel > p0); sprich(T, W('08')); assert.ok(!kann(T, /armen Jungs/)); waehle(T, /Mitfiebern/); T.welt.zu(); assert.equal(merk(T, W('08')).fan, 1);
  sprich(T, W('08')); waehle(T, /Sagen, wie es ausgeht/); T.welt.zu(); assert.ok(hatte(T, 'verraten')); assert.ok(T.S().ruf.nachtleben < 2, 'der Ruf bei den Wirten leidet');
  an(T, '08'); const v = karte(K('08'), T.welt.kontext()); assert.ok(!v.ok); assert.match(v.grund, /Ende verraten/);
  morgen(T, '20:00'); an(T, '08'); assert.ok(karte(K('08'), T.welt.kontext()).ok, 'morgen ist es wieder offen');
  const M = nacht({ zeit: '20:00', ort: 'stadt.bar-08', platz: 'theke', team: ['micha'], n: 1 }); sprich(M, W('08')); assert.ok(kann(M, /Micha: „Das Ergebnis/));
});

test('El Trasto: Die Band spielt, was bezahlt wird; wer dem Bassisten einen ausgibt, wünscht sich das nächste Lied umsonst', () => {
  const T = nacht({ zeit: '21:00', ort: 'stadt.bar-09', platz: 'theke' });
  sprich(T, W('09')); waehle(T, /Lied wünschen \(300 Sats\)/); waehle(T, /Schunkeln/); T.welt.zu(); assert.equal(T.e.sats, 20000 - 300); assert.ok(aktiv(T, N('ohrwurm')) && hatte(T, 'wunsch')); assert.equal(merk(T, G('09')).wunsch, 1);
  sprich(T, G('09')); waehle(T, /Bassisten einen ausgeben/); T.welt.zu(); const s1 = T.e.sats; assert.equal(s1, 20000 - 800);
  sprich(T, W('09')); waehle(T, /der Bassist hat es versprochen/); waehle(T, /Lauteste/); T.welt.zu(); assert.equal(T.e.sats, s1, 'dieses Lied war umsonst');
  const V = nacht({ zeit: '21:00', ort: 'stadt.bar-09', platz: 'theke', team: ['viktor'], n: 1 }); sprich(V, W('09')); waehle(V, /Lied wünschen/); assert.match(waehle(V, /Viktor: „Eine Pause/).text, /Das Beste des Abends/);
});

test('Es Celleret: Die Blindprobe bringt dem Kenner eine Flasche, die man trinken oder behalten kann', () => {
  const T = nacht({ zeit: '20:00', ort: 'stadt.bar-10', platz: 'theke', rng: () => 0.05 }); sprich(T, W('10')); assert.match(waehle(T, /Blindprobe/).text, /Christian nimmt den/); T.welt.zu();
  assert.equal(hat(T.S(), N('flasche')), 1); assert.ok(hatte(T, 'kenner')); assert.ok(REG.dinge.get(N('flasche')).tags.includes('souvenir')); sprich(T, W('10')); assert.ok(!kann(T, /Blindprobe/));
  const p0 = T.S().werte.pegel; T.welt.zu(); T.welt.benutze(N('flasche')); T.welt.takt(16); assert.ok(T.S().werte.pegel > p0 || hat(T.S(), N('flasche')) === 0);
  const S = nacht({ zeit: '20:00', ort: 'stadt.bar-10', platz: 'theke', rng: () => 0.99, team: ['ramona'], n: 1 }); sprich(S, W('10')); assert.match(waehle(S, /Blindprobe/).text, /Ramona rechnet nach/); S.welt.zu(); assert.equal(hat(S.S(), N('flasche')), 0);
});

test('Sa Roca Calenta: Nüchtern springt keiner. Wer springt, wird nass und nüchterner, und was lose in der Tasche steckt, liegt danach im Fundkorb', () => {
  const T = nacht({ zeit: '21:00', ort: 'stadt.bar-11', platz: 'theke', rng: () => 0.1 }); sprich(T, W('11')); assert.ok(!kann(T, /Vom Fels/), 'nüchtern gesperrt'); T.welt.zu();
  T.welt.stelle({ werte: { pegel: 50 }, gib: { dosenbier: 1 } }); T.welt.takt(16); const d0 = hat(T.S(), 'dosenbier');
  sprich(T, W('11')); waehle(T, /Vom Fels/); T.welt.zu(); assert.ok(T.S().werte.nass >= 40 && T.S().werte.pegel < 50); assert.ok(hatte(T, 'fels'));
  assert.equal(hat(T.S(), 'dosenbier'), d0 - 1); assert.equal(T.S().flags[N('fund')], 'dosenbier'); assert.equal(T.S().flags[N('fund-bar')], 'stadt.bar-11');
  morgen(T, '20:30'); an(T, '11'); sprich(T, W('11')); waehle(T, /liegen geblieben/); T.welt.zu(); assert.equal(hat(T.S(), 'dosenbier'), d0); assert.equal(T.S().flags[N('fund')], undefined);
  const S = nacht({ zeit: '21:00', ort: 'stadt.bar-11', platz: 'theke', rng: () => 0.1 }); S.welt.stelle({ werte: { pegel: 50 }, gib: { dosenbier: 1 } }); S.welt.takt(16); const d1 = hat(S.S(), 'dosenbier');
  sprich(S, G('11')); waehle(S, /Melone ausgeben/); S.welt.zu(); sprich(S, W('11')); waehle(S, /Vom Fels/); S.welt.zu(); assert.equal(hat(S.S(), 'dosenbier'), d1, 'die Schwimmerin hat den Spalt im Fels gezeigt');
  sprich(S, W('11')); waehle(S, /Füße ins Wasser/); fertig(S); assert.ok(aktiv(S, N('salz')));
});

test('Jeder Stammgast hat etwas davon, wenn man ihm einen ausgibt, und es wirkt woanders weiter', () => {
  const aus = (nr, re, x = {}) => { const T = nacht({ zeit: '21:00', ort: `stadt.bar-${nr}`, platz: 'theke', ...x }); sprich(T, G(nr)); waehle(T, re); T.welt.zu(); assert.equal(merk(T, G(nr)).drink, 1, nr); sprich(T, G(nr)); assert.ok(!kann(T, re), `${nr}: einmal am Abend`); T.welt.zu(); return T; };
  const heute = (T, key) => T.S().einmal[N(key)] === T.L().tag;
  assert.ok(heute(aus('01', /Einen ausgeben/), 'gewarnt')); assert.ok(aus('02', /Pint für Kenneth/).S().ruf.englaender >= 2); assert.ok(heute(aus('03', /Gästeliste/), 'liste'));
  const M = aus('05', /Einen hinstellen/); assert.ok(M.S().flags[N('luke')] && hat(M.S(), N('deckel')) === 1);
  assert.equal(aus('06', /Foto von den beiden/).e.sats, 20300); assert.equal(hat(aus('07', /den nächsten bezahlen/).S(), N('kraeuter')), 1); assert.ok(aus('08', /Runde für die drei/).S().ruf.nachtleben >= 3);
  assert.ok(heute(aus('09', /Bassisten/), 'wunsch-frei')); assert.ok(aktiv(aus('10', /Glas spendieren/), N('mut'))); assert.ok(heute(aus('11', /Melone/), 'tasche-sicher'));
  const R = aus('07', /den nächsten bezahlen/); R.welt.stelle({ werte: { kater: 60 } }); R.welt.takt(16); R.welt.benutze(N('kraeuter')); R.welt.takt(16); assert.ok(R.S().werte.kater <= 30, 'Remeis Fläschchen hilft gegen den Kater');
});
