// Ibiza-Welt, Paket „gaeste“, Punkt 26: Animation. Wochenplan, Ansage, Mitmachen (jedes Spiel, jeder Kurs, jeder Ausgang), Stempelkarte
// mit Belohnungen, Chips und Gewinnregal, der Animateur lässt nicht locker, und Blamagen und Siege wirken am nächsten Morgen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle, ereignisZeiten } from '../../js/ibiza/uhr.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, fakeG, ohneZufall } from './hilfe.mjs';
import gaeste from '../../js/ibiza/gaeste/index.js';
import { PROGRAMM, heuteText, wann } from '../../js/ibiza/gaeste/programm.js';
import { ANIM, FRAGEN, quizFrage, ziehung, bingoKarte } from '../../js/ibiza/gaeste/spiele.js';
ohneZufall('weltlauf'); // gewöhnliche Tage: Stromausfall, Alarm und Streik prüft weltlauf selbst

const frisch = (x = {}) => { stelle({ versatz: 0 }); return testWelt(x); };
const laufe = (T, sek, schritt = 250) => { for (let i = 0; i < sek * 1000 / schritt; i++) { T.e.t += schritt; T.welt.takt(schritt); } };
const S = T => T.welt.stand, B = T => T.welt.blatt;
const wahl = (T, muster) => { const i = B(T)?.wahl?.findIndex(o => muster.test(o.text)); assert.ok(i >= 0, `Option ${muster} fehlt: ${JSON.stringify([B(T)?.text, B(T)?.wahl?.map(o => o.text)])}`); return i; };
const nimm = (T, muster) => { T.welt.waehle(wahl(T, muster)); return B(T)?.text || ''; };
const album = T => Object.keys(S(T).alben['gaeste-stempel'] || {}).map(x => x.slice('gaeste-stempel-'.length));
const punktVon = kurz => gaeste.punkte.find(p => p.id === `gaeste-spiel-${kurz}`);
// Zum Beginn einer Animation springen, die Gruppe steht an ihrem Punkt
function zu(T, kurz, { regen = false } = {}) {
  const p = PROGRAMM.find(x => x.kurz === kurz.replace('-halle', '')), P = punktVon(kurz), O = K.ORTE[P.ort], s = P.at || K.stellen(P.ort, P.platz, P.was)[P.i ?? 0];
  T.welt.stelle({ wetter: regen || p.wenn?.wetter === 'nass' ? 'regen' : 'schoen', ereignis: p.id });
  const G = F.baueNetz(T.env.karten).G[O.map], f = F.naheFrei(G, s[0], s[1], 6), v = T.view(O.map, f[0] + 0.5, f[1] + 0.5, 3);
  T.vor(1); T.vor(1); T.vor(1); T.welt.takt(1100);
  assert.ok(T.welt.lage.ereignisse.includes(p.id), `${p.id} läuft (${T.welt.lage.zeit})`);
  return v;
}

test('Wochenplan: jeder Tag hat ein eigenes Programm, jede Animation findet zu ihrer Zeit statt, wird angesagt und auf Tafeln genannt', () => {
  assert.ok(PROGRAMM.length >= 13);
  const T = frisch(); T.view('out', 60, 60);
  const tage = new Set();
  for (const wt of K.WT) {
    T.welt.stelle({ zeit: '07:30', tag: wt, wetter: 'schoen' });
    const t = heuteText(T.welt.kontext()); tage.add(t.replace(/^\w+: /, ''));
    for (const p of PROGRAMM.filter(x => x.tage.includes(wt) && x.wenn?.wetter !== 'nass')) assert.ok(t.includes(p.um) && t.includes(p.name), `${wt}: ${p.name} steht auf der Tafel`);
  }
  assert.ok(tage.size >= 4, 'die Tage unterscheiden sich');
  for (const p of PROGRAMM) {
    const E = K.REG.ereignisse.get(p.id); assert.ok(E.text && E.text === p.text);
    for (let tag = 500; tag < 507; tag++) assert.equal(ereignisZeiten(E, tag).length, p.tage.includes(K.WT[tag % 7]) ? 1 : 0);
    const A = frisch(); A.view('out', 60, 60); A.welt.stelle({ ereignis: p.id, wetter: p.wenn?.wetter === 'nass' ? 'regen' : 'schoen' }); A.vor(1); A.vor(1);
    assert.ok(A.e.gesagt.includes(p.text), `${p.id} wird angesagt`); assert.match(wann(p.id, A.welt.kontext()), /läuft gerade/);
  }
  T.welt.stelle({ zeit: '06:50', tag: 'mi' }); T.vor(5); T.vor(6); assert.ok(T.e.gesagt.some(x => /Guten Morgen, Playa Rüther/.test(x)), 'Durchsage am Morgen');
});

test('Spiele in Runden: Sieg mit Pokal und Chips, Blamage vor Publikum, je einmal am Tag; der Stempel kommt in jedem Fall', () => {
  for (const kurz of ['bogenschiessen', 'boccia', 'minigolf', 'arschbombe', 'dart', 'volleyball']) for (const gut of [true, false]) {
    const T = frisch({ rng: () => (gut ? 0.001 : 0.999) }); zu(T, kurz);
    const g = fakeG();
    assert.ok(T.welt.punkt(`gaeste-spiel-${kurz}`), kurz); assert.equal(B(T).bild?.startsWith('ibiza-welt/gaeste/'), true);
    nimm(T, /^Mitmachen/);
    let runden = 0;
    while (B(T).wahl.length && runden < 6) { T.welt.waehle(kurz === 'bogenschiessen' && gut ? 0 : 1); runden++; }
    assert.ok(runden >= 2, `${kurz}: ${runden} Runden`); assert.match(B(T).text, /Punkt/); T.welt.zu(); T.welt.takt(16);
    assert.ok(album(T).includes(kurz) && S(T).tasche['gaeste-chip'] >= 1 && S(T).merk[ANIM].teil === 1, `${kurz}: Stempel und Chip`);
    if (gut) assert.ok(S(T).merk[ANIM].sieg === 1 && S(T).zaehler['gaeste-sieg'] === 1 && (kurz === 'volleyball' || S(T).an.hand === 'gaeste-pokal'), `${kurz}: Sieg`);
    else assert.ok(K.aktivVon(S(T)).includes('gaeste-blamiert') && album(T).includes('blamage'), `${kurz}: Blamage`);
    T.welt.punkt(`gaeste-spiel-${kurz}`); assert.ok(!B(T).wahl.some(o => /^Mitmachen/.test(o.text)), `${kurz}: einmal am Tag`); T.welt.zu();
    const v = T.view(K.ORTE[punktVon(kurz).ort].map, 60, 60); for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, g, { x0: 0, y0: 0, x1: 224, y1: 224 }, 900);
  }
});

test('Mitmachen: Volltrunkene schauen nur zu; wer mittendrin geht, hat das für heute verspielt; nüchtern trifft man besser', () => {
  const T = frisch(); zu(T, 'bogenschiessen'); T.welt.stelle({ werte: { pegel: 95 } }); T.welt.punkt('gaeste-spiel-bogenschiessen'); assert.match(B(T).text, /keinen Bogen/);
  nimm(T, /Zuschauen/); assert.equal(T.welt.akt?.id, 'gaeste-zuschauen'); laufe(T, 6); assert.ok(S(T).merk[ANIM].publikum === 1 && S(T).ruf.personal === 1);
  T.welt.stelle({ werte: { pegel: 0 } }); T.welt.punkt('gaeste-spiel-bogenschiessen'); nimm(T, /^Mitmachen/); T.welt.zu(); T.welt.punkt('gaeste-spiel-bogenschiessen'); assert.match(B(T).text, /mittendrin gegangen/); T.welt.zu();
  const o = punktVon('dart').rede.find(e => e.id === 'r1').wahl[0], k = T.welt.kontext(), p0 = K.chance(o.chance, k); T.welt.stelle({ werte: { pegel: 75 } }); assert.ok(K.chance(o.chance, T.welt.kontext()) < p0 - 0.15);
});

test('Kurse: die Gruppe macht sichtbar mit (im Becken schwimmend), das wirkt auf Kater, Erholung und Nässe; vorn droht die Blamage', () => {
  for (const [kurz, haltung] of [['fruehsport', 'steht'], ['wassergymnastik', 'schwimmt'], ['trockengym', 'steht'], ['aquajogging', 'schwimmt'], ['tanzkurs', 'steht'], ['tanzkurs-halle', 'steht']]) {
    const T = frisch({ rng: () => 0.999 }), id = `gaeste-spiel-${kurz}`; zu(T, kurz, { regen: kurz === 'tanzkurs-halle' }); T.welt.stelle({ werte: { kater: 50, laune: 50 } });
    const s0 = { ...S(T).werte };
    T.welt.punkt(id); nimm(T, /Hinten mitmachen/); T.welt.weiter();
    assert.ok(T.welt.akt?.id === `gaeste-kurs-${kurz}` && T.welt.pose?.art === haltung, `${kurz}: ${T.welt.pose?.art}`);
    laufe(T, 9); assert.ok(!T.welt.akt, `${kurz} ist zu Ende`); T.welt.takt(16);
    assert.ok(album(T).includes(kurz.replace('-halle', '')) && S(T).tasche['gaeste-chip'] === 1 && K.aktivVon(S(T)).includes('gaeste-beschwingt'), kurz);
    if (haltung === 'schwimmt') assert.ok(S(T).werte.nass > 40, 'nass: so kommt man nicht ins Restaurant'); if (/sport|gym|jogging/.test(kurz)) assert.ok(S(T).werte.kater < s0.kater - 8 && S(T).werte.erholung > s0.erholung);
    const nochmal = kurz === 'aquajogging' ? K.rede(punktVon(kurz), T.welt.kontext()) : (T.welt.punkt(id), B(T)); assert.ok(!nochmal.wahl.some(o => /Hinten/.test(o.text)), 'einmal am Tag'); T.welt.zu(); // Aquajogging füllt sein Programm ganz aus (30 Minuten): Danach ist der Punkt weg, das Gespräch selbst sperrt trotzdem
    for (const gut of [true, false]) { const V = frisch({ rng: () => (gut ? 0.001 : 0.999) }); zu(V, kurz, { regen: kurz === 'tanzkurs-halle' }); V.welt.punkt(id); V.welt.waehle(0); assert.equal(!!S(V).merk[ANIM]?.blamage, !gut, `${kurz} vorn ${gut}`); V.welt.weiter(); assert.ok(V.welt.akt); V.welt.aktKnopf('ab'); assert.ok(!V.welt.akt && S(V).merk[ANIM].abgehauen === 1); }
  }
});

test('Bingo: man muss selbst aufpassen; richtig gerufen gibt den Bademantel, falsch gerufen die Blamage; Freunde in der ersten Reihe helfen', () => {
  let siege = 0, karten = 0;
  for (let tag = 100; tag < 160; tag++) { const Z = ziehung(tag); assert.ok(new Set(Z).size === 8 && bingoKarte(tag, 0).length === 3); for (const nr of [0, 1]) { karten++; if (bingoKarte(tag, nr).every(z => Z.includes(z))) siege++; } }
  assert.ok(siege / karten > 0.12 && siege / karten < 0.45, `${siege} von ${karten} Karten gewinnen`);
  let gewonnen = false, daneben = false;
  for (let versuch = 0; versuch < 40 && !(gewonnen && daneben); versuch++) {
    const T = frisch(); T.e.t += versuch * 117.5 * 60_000; zu(T, 'bingo');
    const tag = T.welt.lage.tag, Z = ziehung(tag), Ka = [0, 1].map(nr => bingoKarte(tag, nr)), geht = Ka.some(k => k.every(z => Z.includes(z)));
    if (geht ? gewonnen : daneben) continue;
    T.welt.punkt('gaeste-spiel-bingo'); nimm(T, /Zwei Karten/); assert.equal(T.e.sats, 4900);
    for (let i = 0; i < 8; i++) { assert.ok(B(T).text.includes(`die ${Z[i]},`), B(T).text); nimm(T, Ka.some(k => k.includes(Z[i])) ? /Habe ich/ : /Nicht dabei/); }
    nimm(T, /BINGO/); T.welt.zu(); T.welt.takt(16);
    if (geht) { gewonnen = true; assert.ok(S(T).tasche['gaeste-bademantel'] === 1 && S(T).tasche['gaeste-chip'] === 5 && S(T).merk[ANIM].sieg === 1); T.welt.benutze('gaeste-bademantel'); assert.ok(K.traegt(S(T), { tag: 'weiss' }), 'der Bademantel zählt am weißen Abend'); }
    else { daneben = true; assert.ok(K.aktivVon(S(T)).includes('gaeste-blamiert') && !S(T).tasche['gaeste-bademantel']); }
    assert.ok(album(T).includes('bingo'));
  }
  assert.ok(gewonnen && daneben, 'beide Fälle durchgespielt');
  // nicht aufgepasst: Ohne Freunde ist die Zahl weg, mit Freunden kreuzt die Rentnerin an
  for (const freund of [false, true]) { const T = frisch(); zu(T, 'bingo'); if (freund) K.wirke({ merkeBei: { 'gaeste-rentner': { hilfe: 1 } } }, T.welt.kontext()); T.welt.punkt('gaeste-spiel-bingo'); nimm(T, /Zwei Karten/); let half = false; for (let i = 0; i < 8; i++) half = /Rentnerin beugt/.test(nimm(T, /Nicht dabei/)) || half; assert.equal(half, freund); nimm(T, /zurückgeben/); assert.ok(S(T).merk['gaeste-spiel-bingo'].patzer > 0 !== freund); }
});

test('Quiz: drei Fragen am Abend, je Tag andere; Freundschaften helfen; betrügen kann schiefgehen', () => {
  assert.ok(FRAGEN.length >= 15 && FRAGEN.every(([f, a]) => f.endsWith('?') && a.length === 3));
  for (let tag = 1; tag < 40; tag++) { const q = [0, 1, 2].map(n => quizFrage(tag, n)); assert.equal(new Set(q.map(x => x.frage)).size, 3); for (const x of q) assert.equal(x.antworten[x.richtig], FRAGEN.find(f => f[0] === x.frage)[1][0]); }
  const spiele = (T, waehle) => { zu(T, 'quiz'); T.welt.punkt('gaeste-spiel-quiz'); nimm(T, /Mitraten/); for (let n = 0; n < 3 && B(T).wahl.length; n++) waehle(T, quizFrage(T.welt.lage.tag, n)); T.welt.zu(); T.welt.takt(16); };
  const R = frisch(); spiele(R, (T, q) => T.welt.waehle(q.richtig)); assert.ok(S(R).an.hand === 'gaeste-pokal' && S(R).tasche['gaeste-chip'] === 4 && S(R).merk['gaeste-leser'].quiz === 1);
  const L = frisch(); K.wirke({ merkeBei: { 'gaeste-leser': { buch: 1 } } }, L.welt.kontext()); spiele(L, T => nimm(T, /Mann mit dem Buch/)); assert.equal(S(L).an.hand, 'gaeste-pokal', 'der Leser lässt abschreiben, wenn man seinen Krimi hat');
  const N = frisch(); spiele(N, (T, q) => T.welt.waehle((q.richtig + 1) % 3)); assert.ok(K.aktivVon(S(N)).includes('gaeste-blamiert'));
  const H = frisch({ rng: () => 0.99 }); spiele(H, T => nimm(T, /Handy/)); assert.ok(S(H).merk['gaeste-spiel-quiz'].betrug === 1 && S(H).ruf.personal === -1);
  const En = frisch(); K.wirke({ ruf: { englaender: 5 } }, En.welt.kontext()); spiele(En, T => nimm(T, /Engländern abschreiben/)); assert.ok(album(En).includes('quiz'));
});

test('Der Animateur kommt ungefragt her, merkt sich jedes Nein, gibt für fünf einen Stempel, und zwei Dosenbier kaufen einen Tag Ruhe', () => {
  const T = frisch({ rng: () => 0 }), v = T.view('out', 60, 60); T.welt.stelle({ ereignis: 'gaeste-wassergymnastik' }); T.vor(1); T.vor(1); T.welt.stelle({ zeit: '10:52' }); T.welt.takt(16);
  const enzo = F.figur(T.welt.figuren, `${ANIM}-enzo`), p = F.stand(T.welt.figuren, enzo, T.welt.lage), G = T.welt.figuren.N.G.out, f = F.naheFrei(G, p.x + 4, p.y + 1, 3);
  v.u.x = f[0] + 0.5; v.u.y = f[1] + 0.5; laufe(T, 1);
  assert.ok(enzo.lokal?.leg, 'er kommt auf die Gruppe zu'); assert.ok(T.welt.blasen.some(b => b.fig === enzo && /Gleich|Zeit|fehlt/.test(b.text)));
  T.welt.sprich(ANIM); assert.match(B(T).text, /Minuten Wassergymnastik/);
  nimm(T, /^Nein/); for (let i = 0; i < 4; i++) { assert.ok(!album(T).includes('standhaft')); nimm(T, /Immer noch nein/); } assert.equal(S(T).merk[ANIM].nein, 5);
  assert.ok(album(T).includes('standhaft'), 'fünfmal Nein: eigener Stempel'); nimm(T, /Was springt/); assert.ok(S(T).tasche['gaeste-chip'] === 1 && S(T).merk[ANIM].versprochen === 'gaeste-wassergymnastik'); T.welt.zu();
  const R = frisch(); R.view('out', 60, 60); R.welt.stelle({ zeit: '13:05', tag: 'di', gib: { dosenbier: 2 } }); R.welt.sprich(ANIM); nimm(R, /in Ruhe/); R.welt.zu();
  const nah = gaeste.figuren.find(x => x.id === ANIM).nah; R.welt.stelle({ zeit: '16:00' }); assert.ok(!nah.slice(0, 3).some(n => K.gilt(n.wenn, R.welt.kontext())) && K.gilt(nah[3].wenn, R.welt.kontext()), 'er sieht einen heute nicht'); assert.equal(S(R).merk[ANIM].bestochen, 1);
});

test('„Später“ und Eintragen: Durchsage mit Zimmernummer, wer kommt, kriegt einen Chip extra, wer nicht kommt, wird darauf angesprochen; „Bring mich hin“ bringt hin', () => {
  for (const kommt of [true, false]) {
    const T = frisch(); T.view('out', 60, 60); T.welt.stelle({ zeit: '10:35', tag: 'di' }); T.welt.takt(16);
    T.welt.punkt('gaeste-tafel-platz'); nimm(T, /Nächste eintragen/); T.welt.zu(); assert.equal(S(T).merk[ANIM].versprochen, 'gaeste-wassergymnastik');
    for (let i = 0; i < 21; i++) T.vor(1);
    assert.ok(T.e.gesagt.some(x => /Durchsage: Zimmer 3102 bitte zu Wassergymnastik/.test(x)), 'ausgerufen'); assert.ok(S(T).buch.some(b => /Ausgerufen/.test(b.text)));
    if (kommt) { K.wirke({ einmal: 'gaeste-mit-wassergymnastik' }, T.welt.kontext()); T.vor(5); assert.ok(S(T).merk[ANIM].gehalten === 1 && S(T).tasche['gaeste-chip'] === 1 && !S(T).merk[ANIM].versprochen); }
    else { for (let i = 0; i < 10; i++) T.vor(6); assert.equal(S(T).merk[ANIM].versetzt, 1); assert.match(T.welt.sprich(ANIM).text, /Mit Megafon/); nimm(T, /Entschuldigung/); assert.equal(S(T).merk[ANIM].versetzt, 0); }
  }
  const T = frisch(); T.view('lobby-palace', 10, 20); T.welt.stelle({ ereignis: 'gaeste-aquajogging', wetter: 'schoen' }); T.vor(1); T.vor(1); T.welt.sprich(ANIM); assert.match(B(T).text, /Aquajogging läuft/); nimm(T, /Bring mich hin/);
  const o = S(T).ort, r = K.ORTE['pool-ovalada'].rect; assert.ok(o.karte === 'out' && o.x >= r[0] && o.x <= r[2] && o.y >= r[1] && o.y <= r[3], 'die Gruppe steht am ovalen Pool');
});

test('Stempelkarte: alle 16 Stempel sind zu bekommen, Belohnungen nach 3, 6, 10 und allen; das Teamhemd ändert, wie man behandelt wird', () => {
  const T = frisch(), k = () => T.welt.kontext(), A = K.REG.sammlungen.get('gaeste-stempel'); T.view('out', 60, 60);
  assert.equal(A.eintraege.length, 16); T.welt.stelle({ zeit: '09:30', tag: 'di' });
  const l0 = T.e.sats; A.eintraege.forEach((e, i) => { K.wirke({ sammle: { 'gaeste-stempel': e.id } }, k()); if (i === 2) assert.equal(S(T).tasche['gaeste-chip'], 3); if (i === 5) assert.equal(S(T).tasche['gaeste-teamshirt'], 1); if (i === 9) assert.equal(T.e.sats, l0 + 1500); });
  assert.equal(S(T).band, 'gold'); T.welt.album('gaeste-stempel'); assert.ok(B(T).eintraege.every(e => e.da && e.bild) && B(T).belohnung.every(b => b.da)); T.welt.zu();
  T.welt.benutze('gaeste-teamshirt'); assert.ok(K.traegt(S(T), { tag: 'kittel' }), 'sieht nach Personal aus: öffnet, was entdecken an kittel hängt');
  const nah = id => { const f = gaeste.figuren.find(x => x.id === id); return f.nah.find(n => K.gilt(n.wenn, T.welt.kontext({ f }))); };
  assert.match([].concat(nah('gaeste-security').sagt)[0], /Schichtbeginn/); assert.match(nah('gaeste-anreise').sagt, /Wo geht es zum Zimmer/);
  const s = T.e.sats; T.welt.sprich('gaeste-anreise'); nimm(T, /Weg zum Zimmer/); assert.equal(T.e.sats, s + 200, 'Trinkgeld fürs Personal');
});

test('Chips: Gewinnregal in der Salinas-Halle, jeder Posten wirkt; das Krokodil zieht man an; Musikbox tragen gibt Chips', () => {
  const T = frisch(); T.view('lobby-palace', 16, 13); T.welt.stelle({ zeit: '12:00', tag: 'di' }); T.welt.takt(1100);
  T.welt.punkt('gaeste-gewinnregal'); assert.ok(B(T).art === 'karte' && B(T).posten.every(p => p.aus && p.nimmt), 'ohne Chips gibt es nichts');
  const liste = B(T).posten.map(p => p.id); T.welt.zu(); T.welt.stelle({ gib: { 'gaeste-chip': 40 } });
  for (const id of liste) { T.welt.punkt('gaeste-gewinnregal'); const vor = JSON.stringify([S(T).werte, S(T).tasche]); T.welt.bestelle(id); T.welt.takt(31_000); assert.notEqual(JSON.stringify([S(T).werte, S(T).tasche]), vor, id); T.welt.zu(); }
  assert.ok(S(T).tasche['gaeste-chip'] === 24 && S(T).tasche['gaeste-ente'] === 1 && S(T).tasche.dosenbier === 1 && S(T).merk['gaeste-englaender'].lied === 1);
  T.welt.benutze('gaeste-krokodil'); T.welt.benutze('gaeste-ente'); assert.equal(S(T).an.beine, 'gaeste-krokodil'); assert.ok(T.e.gesagt.includes('Quietsch.') && T.e.toene.length);
  for (const d of ['gaeste-fluegel', 'gaeste-bademantel', 'gaeste-pokal']) { T.welt.stelle({ gib: { [d]: 1 } }); T.welt.benutze(d); } const v0 = T.view('lobby-palace', 16, 13); v0.ebene.male('oben', fakeG(), { x0: 0, y0: 0, x1: 36, y1: 36 }, 100);
  T.welt.stelle({ zeit: '16:58' }); T.welt.sprich(ANIM); T.welt.zu(); T.welt.tun({ aktivitaet: 'gaeste-boxen' }); assert.equal(T.welt.akt.id, 'gaeste-boxen'); const c = S(T).tasche['gaeste-chip']; const v = T.view('out', 98.5, 76.5); T.welt.takt(300);
  assert.ok(v && !T.welt.akt && S(T).tasche['gaeste-chip'] === c + 2 && S(T).merk[ANIM].geholfen === 1);
});

test('Kroko: erst schweigt es, dann hört man jemanden, und ein kaltes Bier macht einen Verbündeten, der die Security ablenkt', () => {
  const T = frisch(); T.view('out', 60, 60); T.welt.stelle({ zeit: '11:00', tag: 'di', gib: { dosenbier: 1 } }); const id = 'gaeste-maskottchen';
  T.welt.sprich(id); assert.ok(!B(T).wahl.some(o => /Dosenbier|Security/.test(o.text))); nimm(T, /Foto/); T.welt.zu(); assert.ok(album(T).includes('kroko') && T.welt.effekte.some(e => e.art === 'blitzt'));
  T.welt.sprich(id); nimm(T, /jemand drin/); T.welt.zu(); T.welt.sprich(id); nimm(T, /Dosenbier/); T.welt.zu(); assert.match(T.welt.sprich(id).text, /Danke für das Wasser/); T.welt.zu();
  T.welt.sprich(id); nimm(T, /Security ab/); T.welt.zu(); assert.equal(S(T).einmal['gaeste-security-blind'], T.welt.lage.tag);
  const W = K.REG.wachen.get('gaeste-tuersteher'); assert.ok(K.gilt(W.ausser, T.welt.kontext()), 'heute guckt keiner');
});

test('Folgen über Nacht: Blamage und Sieg sind am nächsten Morgen Gesprächsthema', () => {
  for (const [key, muster] of [['blamage', /GESTERN! Legendär/], ['sieg', /Champion von gestern/]]) {
    const T = frisch(); T.view('out', 60, 60); T.welt.stelle({ zeit: '20:00', tag: 'di' }); K.wirke({ merkeBei: { [ANIM]: { [key]: 1 } } }, T.welt.kontext());
    T.welt.tun({ wirkung: { schlafe: true } }); assert.ok(!S(T).merk[ANIM][key]); assert.match(T.welt.sprich(ANIM).text, muster); T.welt.zu(); assert.doesNotMatch(T.welt.sprich(ANIM).text, muster, 'nur einmal');
  }
});

test('Augenblicke, Kulisse und Musik: solange etwas läuft, sieht und hört man es am Ort', () => {
  for (const [id, x, y, karte] of [['gaeste-bombe', 60, 95, 'out'], ['gaeste-wasserwelle', 45, 104, 'out'], ['gaeste-vulkan', 203, 138, 'out'], ['gaeste-ball-aus', 88, 179, 'out'], ['gaeste-bingo-ruf', 12, 20, 'lobby-palace'], ['gaeste-dart-treffer', 17, 18, 'xtra-time'], ['gaeste-hueftschwung', 100, 80, 'out'], ['gaeste-quiz-ruf', 12, 20, 'lobby-palace']]) {
    const T = frisch(), v = T.view(karte, x, y); T.welt.stelle({ ereignis: id, wetter: 'schoen' }); T.vor(1); T.welt.takt(600);
    assert.ok(T.welt.lage.ereignisse.includes(id), id); { const w = K.REG.ereignisse.get(id).wirkung, soll = [].concat(w).flatMap(q => [].concat((q.wirkung || q).effekt || [])).map(e => e.art); const da = T.welt.effekte.map(e => e.art); assert.ok(soll.every(a => da.includes(a) && da.splice(da.indexOf(a), 1)), `${id}: jeder Effekt findet seine Stelle`); assert.ok(T.welt.effekte.some(e => e.karte === karte), `${id}: Effekt im Bild`); }
    for (const e of ['boden', 'figuren', 'oben']) v.ebene.male(e, fakeG(), { x0: 0, y0: 0, x1: 224, y1: 224 }, 700);
  }
  const N = frisch(); N.view('out', 60, 60); N.welt.stelle({ tag: 'mi', zeit: '11:05', wetter: 'schoen' }); for (let i = 0; i < 30; i++) { N.vor(1); assert.ok(!N.welt.lage.ereignisse.includes('gaeste-trockenwelle')); } N.welt.stelle({ zeit: '11:05', wetter: 'regen' }); for (let i = 0; i < 30; i++) { N.vor(1); assert.ok(!N.welt.lage.ereignisse.includes('gaeste-wasserwelle'), 'Augenblicke hängen am Wetter ihres Ereignisses'); }
  const T = frisch(); zu(T, 'wassergymnastik'); T.welt.takt(600); assert.match(T.welt.kulisse, /musik/, 'Musik am Becken');
  const G = F.baueNetz(T.env.karten).G; for (const p of gaeste.punkte.filter(q => q.at)) { const g = G[p.karte || K.ORTE[p.ort].map]; assert.ok(g.frei(p.at[0], p.at[1]) || g.wasser(p.at[0], p.at[1]), `${p.id}: ${p.at}`); }
  for (const p of gaeste.punkte.filter(q => /tafel/.test(q.id))) { const s = F.stelleVon(p, K.ORTE), Q = frisch(); Q.view(s.karte, s.x, s.y); Q.welt.stelle({ zeit: '08:00', tag: 'mo' }); Q.welt.takt(1100); assert.match(Q.welt.punkt(p.id)?.text || '', /Montag: /, p.id); }
});

test('Schwimmflügel gibt es bei Mila, einmal; jede Aktivität des Pakets läuft einmal bis zum Ende', () => {
  const T = frisch(); T.view('kids', 17, 20); T.welt.stelle({ zeit: '09:30', tag: 'di' }); T.welt.takt(16); T.welt.sprich(`${ANIM}-mila`); nimm(T, /anziehen/); T.welt.zu(); assert.equal(S(T).an.oben, 'gaeste-fluegel'); assert.doesNotMatch(T.welt.sprich(`${ANIM}-mila`).text, /Größe zwei/); T.welt.zu();
  for (const [id, karte, x, y, zeit] of [['gaeste-tischplatz', 'xtra-time', 12, 10, '12:00'], ['gaeste-tischplatz-wi', 'savina', 22, 10, '12:00'], ['gaeste-englische-reihe', 'out', 50, 95, '16:00'], ['gaeste-englische-reihe-wi', 'out', 165, 150, '16:00'], ['gaeste-taschenwache', 'out', 74, 136, '10:00'], ['gaeste-bahnen', 'out', 45, 104, '06:20'], ['gaeste-tanzen', 'nassau-tanit', 10, 8, '22:00'], ['gaeste-zuschauen', 'out', 60, 60, '10:00']]) {
    const A = frisch(); A.view(karte, x, y, 3); A.welt.stelle({ zeit, tag: karte === 'nassau-tanit' ? 'fr' : 'di' }); /* dienstags ist dort um neun Schluss, und dann geht es hinaus */ A.welt.takt(16); A.welt.tun({ aktivitaet: id }); assert.equal(A.welt.akt?.id, id); laufe(A, 9); assert.ok(!A.welt.akt && S(A).zaehler[`akt:${id}`] === 1, id);
  }
});
