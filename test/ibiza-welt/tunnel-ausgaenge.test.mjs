// Ibiza-Welt, Paket „tunnel“: die dreizehn Ausgänge. Jeder hat ein Hindernis, das dasteht, und einen Weg, es zu lösen; oben sieht man ihn erst, wenn man ihn kennt;
// auf der Flucht hängt man die Verfolger ab, aber sie warten an den nächsten Ausgängen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { K, N, ICH, los, S, M, punkt, nimm, kann, an, hatte, gesagt, geh } from './tunnel-hilfe.mjs';
import { AUSGAENGE, A, naechste, untenId } from '../../js/ibiza/tunnel/ausgaenge.js';

const P = id => K.REG.punkte.get(id), sichtbar = (T, id) => K.gilt(P(id).wenn, T.welt.kontext());
// einen Tag ohne Mietwagen auf dem Gully (jeden dritten Tag parkt einer)
const tagOhneAuto = T => { for (let i = 0; i < 4 && T.welt.lage.tag % 3 === 0; i++) T.welt.stelle({ zeit: '12:00', tag: K.WT[(T.welt.lage.wt + 1) % 7] }); T.welt.takt(16); };
const hinauf = (T, id) => { const b = punkt(T, untenId(id)); assert.equal(b?.art, 'rede', `${id}: ${gesagt(T).slice(-120)}`); nimm(T, /^Hinauf$/); return an(T); };

test('Kellertür im Personalgang: immer zu sehen, abgeschlossen, mit Schlüssel offen, im Kittel mit der Haustechnik, von unten immer; ein lockeres Schloss bleibt offen', () => {
  const T = los({ karte: 'personal', at: [20, 12], rng: () => 0.9 });
  assert.ok(sichtbar(T, N('ein-personal')), 'der erste Einstieg ist ohne Vorwissen zu sehen');
  let b = punkt(T, N('ein-personal')); assert.match(b.text, /Abgeschlossen.*Schlüssel vom Haus passt.*Kittel/); assert.ok(!kann(T, /^Hinunter$/) && kann(T, /Schloss wackeln/) && !kann(T, /Im Kittel warten/));
  nimm(T, /Schloss wackeln/); assert.equal(T.e.versetzt.length, 0); assert.match(gesagt(T), /klappert bis in die Lobby/); assert.equal(S(T).akte.at(-1).was, 'An der Kellertür gerüttelt'); // Würfel 0,9 gegen 0,25: klappt nicht
});
test('Kellertür: Wackeln klappt mit Glück und lässt die Tür für immer offen; der Kittel wartet auf die Haustechnik', () => {
  const T = los({ karte: 'personal', at: [20, 12], rng: () => 0.1, team: [ICH, 'micha'] }); punkt(T, N('ein-personal')); nimm(T, /Schloss wackeln/);
  assert.equal(an(T).karte, 'tunnel'); assert.ok(M(T).auf.includes('personal') && S(T).flags[N('drin')] && hatte(T, 'e-personal'));
  const U = los({ karte: 'personal', at: [20, 12], zeit: '10:00' }); S(U).tasche['entdecken-kittel'] = 2; for (const w of [ICH, 'hildegard']) K.als(S(U), w, () => K.trage(S(U), 'entdecken-kittel'));
  punkt(U, N('ein-personal')); nimm(U, /Im Kittel warten/); assert.equal(an(U).karte, 'tunnel'); assert.match(gesagt(U), /Zählerablesen/);
  const o = hinauf(U, 'personal'); assert.equal(o.karte, 'personal', 'von unten geht die Tür immer auf');
});
// je Ausgang: so ist er versperrt (von unten oder von oben), das steht da, so geht es doch
const FAELLE = [
  { id: 'kueche', von: 'oben', zeit: '12:00', zu: /Kisten\. Drei Köche/, weg: /Kisten wegräumen/, tat: 'Mit dem Lastenaufzug der Küche gefahren' },
  { id: 'waescherei', von: 'unten', zeit: '18:00', zu: /Das Band steht/, weg: /Von Hand kurbeln/ },
  { id: 'poolbar', von: 'unten', zeit: '12:00', zu: /Auf der Luke steht jemand/, weg: /klopfen/ },
  { id: 'kongress', von: 'unten', zu: /Stuhlstapel/, weg: /Stühle umstapeln/, bleibt: true },
  { id: 'fluegel', von: 'unten', team: [ICH], zu: /Ihr seid einer/, weg: /hochkurbeln/ },
  { id: 'grotte', von: 'unten', zu: /rostiges Gitter/, weg: /Durchzwängen/ },
  { id: 'lobby', von: 'unten', zu: /Gitter, und es klemmt/, weg: /Schulter/, bleibt: true },
];
for (const F of FAELLE) test(`${A(F.id).name}: versperrt (${F.zu.source}), der Text sagt, was hilft, „${F.weg.source}“ löst es`, () => {
  const E = A(F.id), T = los({ zeit: F.zeit || '12:00', team: F.team || [ICH, 'hildegard'], rng: () => 0.1 });
  if (F.von === 'oben') { M(T).kennt.push(F.id); }
  const b = punkt(T, F.von === 'unten' ? untenId(F.id) : N(`ein-${F.id}`));
  assert.match(b.text, F.zu); assert.ok(b.text.includes(E.hilft), 'was hilft, steht da'); assert.ok(!kann(T, /^(Hinauf|Hinunter)$/), 'gesperrt');
  nimm(T, F.weg); if (T.welt.blatt && kann(T, /^(Hinauf|Hinunter)$/)) nimm(T, /^(Hinauf|Hinunter)$/); if (!T.e.versetzt.length) { punkt(T, F.von === 'unten' ? untenId(F.id) : N(`ein-${F.id}`)); nimm(T, /^(Hinauf|Hinunter)$/); }
  const o = an(T); assert.equal(o.karte === 'tunnel', F.von === 'oben'); assert.ok(hatte(T, `e-${F.id}`) && M(T).kennt.includes(F.id));
  if (F.tat) assert.equal(S(T).akte.at(-1).was, F.tat);
  if (F.bleibt) assert.ok(M(T).auf.includes(F.id), 'bleibt offen');
});
test('Nur von innen zu öffnen: Bühne, Strandbar und Tennis sind von oben zu, bis man einmal von unten hinausging; danach bleibt der Riegel offen', () => {
  for (const id of ['buehne', 'strandbar', 'tennis']) {
    const T = los({ zeit: '12:00' }); M(T).kennt.push(id);
    let b = punkt(T, N(`ein-${id}`)); assert.ok(!kann(T, /^Hinunter$/), `${id}: von oben zu`); assert.ok(b.text.includes(A(id).hilft));
    T.welt.zu(); const o = hinauf(T, id); assert.notEqual(o.karte, 'tunnel'); assert.ok(M(T).auf.includes(id));
    T.welt.zu(); b = punkt(T, N(`ein-${id}`)); nimm(T, /^Hinunter$/); assert.equal(an(T).karte, 'tunnel');
  }
});
test('Tennis: Läuft die Beregnung (06:00 und 19:00), kommt man gegossen oben an; wer unten den Schieber zudreht, bleibt trocken', () => {
  const T = los({ zeit: '06:10' }); hinauf(T, 'tennis'); assert.ok(K.leibVon(S(T), ICH).werte.nass > 60); assert.match(gesagt(T), /Beregnung läuft/);
  const U = los({ zeit: '06:10' }); punkt(U, N('schieber')); assert.match(gesagt(U), /Heute bleibt der Sandplatz trocken/); hinauf(U, 'tennis'); assert.ok(K.leibVon(S(U), ICH).werte.nass < 20);
});
test('Hubpodest: Während der Show fährt man mitten in die Nummer (Jubel, Ruf, Eintrag); ohne Strom steht es', () => {
  const show = [...K.REG.ereignisse.keys()].find(id => /^strand-show/.test(id));
  const T = los({ zeit: '20:30' }); if (show) T.welt.tun({ wirkung: { loese: { [show]: 30 } } }); T.e.t += 16; T.welt.takt(16);
  hinauf(T, 'buehne'); assert.ok(hatte(T, 't-podest')); if (show) { assert.match(gesagt(T), /Der Saal hält es für die Nummer/); assert.equal(S(T).ruf.englaender, 2); }
  const U = los({ zeit: '12:00' }); U.welt.tun({ wirkung: { loese: { 'weltlauf-stromausfall': 30 } } }); U.e.t += 16; U.welt.takt(16);
  const b = punkt(U, N('aus-buehne')); assert.match(b.text, /Ohne Strom hebt das Podest nichts/); assert.ok(!kann(U, /^Hinauf$/));
});
test('Poolbar: Solange die Bar offen ist, steht einer auf der Luke; ist der Hahn der Fassleitung zu, ist sie frei (was man unten tut, wirkt oben)', () => {
  const T = los({ zeit: '12:00', rng: () => 0.9 }); let b = punkt(T, N('aus-poolbar')); assert.match(b.text, /Auf der Luke steht jemand/); nimm(T, /klopfen/); assert.match(gesagt(T), /stampft es zweimal zurück/); assert.equal(T.e.versetzt.length, 0);
  T.welt.zu(); b = punkt(T, N('ventil')); assert.match(b.text, /Zu dunkel/); assert.ok(!kann(T, /zudrehen/), 'ohne Licht kein Hahn'); T.welt.zu();
  S(T).tasche[N('lampe')] = 1; b = punkt(T, N('ventil')); nimm(T, /Hahn zur Poolbar zudrehen/); assert.ok(hatte(T, 't-fass')); assert.equal(S(T).akte.at(-1).was, 'Die Fassleitung zugedreht');
  T.e.t += 16; T.welt.takt(16); assert.ok(T.welt.lage.ereignisse.includes(N('hahn-zu')), 'oben läuft die Durchsage: Poolbar ohne Bier');
  if (S(T).pakete.chaos && typeof S(T).pakete.chaos.bier === 'number') { T.vor(2); assert.ok(T.welt.lage.ereignisse.includes('chaos-bier-leer'), 'das Paket chaos macht daraus „Bier alle“'); }
  T.welt.zu(); b = punkt(T, N('aus-poolbar')); assert.ok(kann(T, /^Hinauf$/), 'der Barmann sieht nach, die Luke ist frei'); nimm(T, /^Hinauf$/); assert.equal(an(T).karte, 'out');
  const N2 = los({ zeit: '22:00' }); punkt(N2, N('aus-poolbar')); assert.ok(kann(N2, /^Hinauf$/), 'abends ist die Bar zu und die Luke frei');
});
test('Spa: Zahlenschloss von beiden Seiten; die Zahl klebt am Kessel im Heizraum (nur mit Licht zu lesen)', () => {
  const T = los({ zeit: '12:00', rng: () => 0.9 }); let b = punkt(T, N('aus-spa')); assert.match(b.text, /Zahlenschloss.*Kessel im Heizraum/); nimm(T, /Raten/); assert.match(gesagt(T), /piept beleidigt/);
  T.welt.zu(); punkt(T, N('zettel')); assert.match(gesagt(T), /Lesen kann man es nicht/); assert.equal(M(T).code, 0);
  S(T).tasche[N('lampe')] = 1; punkt(T, N('zettel')); assert.equal(M(T).code, 1); assert.match(gesagt(T), /1-2-3-4/);
  assert.equal(hinauf(T, 'spa').karte, 'spa'); T.welt.zu(); punkt(T, N('ein-spa')); nimm(T, /^Hinunter$/); assert.equal(an(T).karte, 'tunnel');
});
test('Gully am Parkplatz: allein zu schwer, zu zweit oder mit Viktor geht es, von oben nur mit dem Deckelheber; jeden dritten Tag parkt einer darauf', () => {
  const T = los({ team: [ICH] }); tagOhneAuto(T); let b = punkt(T, N('aus-parkplatz')); assert.match(b.text, /Der Deckel wiegt mehr als ihr/); assert.ok(!kann(T, /^Hinauf$/));
  const V = los({ team: ['viktor'] }); tagOhneAuto(V); assert.equal(hinauf(V, 'parkplatz').karte, 'out');
  const Z = los(); tagOhneAuto(Z); M(Z).kennt.push('parkplatz'); b = punkt(Z, N('ein-parkplatz')); assert.match(b.text, /ohne Griff/); Z.welt.zu(); S(Z).tasche[N('haken')] = 1; punkt(Z, N('ein-parkplatz')); nimm(Z, /^Hinunter$/); assert.equal(an(Z).karte, 'tunnel');
  const C = los(); while (C.welt.lage.tag % 3 !== 0) { C.welt.stelle({ zeit: '12:00', tag: K.WT[(C.welt.lage.wt + 1) % 7] }); C.welt.takt(16); }
  b = punkt(C, N('aus-parkplatz')); assert.match(b.text, /Mietwagen/); const min = C.welt.lage.min; nimm(C, /Warten, bis der Wagen wegfährt/); assert.ok(C.welt.lage.min >= min + 29 || C.e.versetzt.length, 'eine halbe Stunde gewartet'); assert.equal(an(C).karte, 'out');
});
test('Grotte: Kette durchkneifen (Bolzenschneider) öffnet für immer, tauchen macht nass, Viktor passt nicht durch; ohne die Karte meer führt der Spalt an den Strand', () => {
  const T = los({ team: ['viktor', ICH] }); punkt(T, N('grotte')); assert.ok(!kann(T, /Durchzwängen/) && !kann(T, /Kette durchkneifen/) && !kann(T, /durchtauchen/));
  T.welt.zu(); S(T).tasche[N('zange')] = 1; punkt(T, N('grotte')); nimm(T, /Kette durchkneifen/); const o = an(T); assert.ok(M(T).auf.includes('grotte'));
  if (!K.ORTE['meer.grotte']) { assert.equal(o.karte, 'out'); assert.ok(o.x > 200, 'am Ostende des Strands'); assert.ok(sichtbar(T, N('ein-grotte'))); T.welt.zu(); punkt(T, N('ein-grotte')); nimm(T, /^Hinunter$/); assert.equal(an(T).karte, 'tunnel'); }
  const U = los(); S(U).tasche[N('taucherbrille')] = 1; punkt(U, N('grotte')); nimm(U, /durchtauchen/); an(U); assert.ok(K.leibVon(S(U), ICH).werte.nass > 95);
});
// Abnahme 26.12.2026: Die Karten dach und meer gibt es jetzt. Beide Übergänge führen an die Stelle, durch die es zurückgeht, und zählen in beide Richtungen als derselbe Ausgang.
test('Grotte und Meer: Der Spalt führt an die Stahltür der Grotte (tauchen-gang); wer dort am Rad dreht, kommt am Spalt an, kennt den Ausgang, hat ihn im Album und findet das Gitter offen', () => {
  const tuer = P('tauchen-gang'); assert.ok(tuer?.at && tuer.karte === 'meer', 'die Stahltür des Pakets tauchen');
  const T = los(); S(T).tasche[N('zange')] = 1; punkt(T, N('grotte')); nimm(T, /Kette durchkneifen/); let o = an(T);
  assert.equal(o.karte, 'meer'); assert.deepEqual([o.x, o.y], tuer.at, 'man steht an der Tür, durch die es zurückgeht'); assert.ok(!sichtbar(T, N('ein-grotte')), 'kein zweiter Einstieg am Strand');
  const U = los({ karte: 'meer', at: tuer.at }); punkt(U, 'tauchen-gang'); nimm(U, /Am Rad drehen/); o = an(U);
  assert.equal(o.karte, 'tunnel'); assert.deepEqual([o.x, o.y], A('grotte').unten.at); assert.match(gesagt(U), /Kette nur eingehakt/);
  assert.ok(M(U).kennt.includes('grotte') && M(U).auf.includes('grotte') && hatte(U, 'e-grotte') && S(U).flags[N('drin')], 'bekannt, offen, im Album, „Unter Tage“ läuft');
  U.welt.zu(); const b = punkt(U, N('grotte')); assert.doesNotMatch(b.text, /versperrt/, 'wer eben hindurchkam, steht nicht vor einem Gitter'); assert.match(b.text, /Hier geht es hinauf: Meeresgrotte\./, 'und weiß, wohin es geht'); assert.doesNotMatch(b.text, /steht nicht da/); nimm(U, /^Hinauf$/); assert.equal(an(U).karte, 'meer');
});
test('Schacht und Dach: Die Leiter führt an den Schacht auf dem Haupthaus (dach-schacht); wer von dort hinuntersteigt, findet das Gitter von unten offen; auf der Flucht warten sie an den nächsten Ausgängen', () => {
  const oben = P('dach-schacht'); assert.ok(oben?.at && oben.karte === 'dach', 'der Schacht des Pakets dach');
  const T = los({ karte: 'dach', at: oben.at }); punkt(T, 'dach-schacht'); nimm(T, /Hinuntersteigen/); let o = an(T);
  assert.equal(o.karte, 'tunnel'); assert.deepEqual([o.x, o.y], A('lobby').unten.at); assert.match(gesagt(T), /Unten ist es kühl, und es brummt/, 'der Satz des Dachs geht nicht in den Meldungen des Tunnels unter');
  assert.ok(M(T).kennt.includes('lobby') && M(T).auf.includes('lobby') && hatte(T, 'e-lobby') && S(T).flags[N('drin')]); assert.equal(S(T).zaehler['dach-schacht'], 1); assert.equal(M(T).suche, null);
  T.welt.zu(); const b = punkt(T, N('aus-lobby')); assert.match(b.text, /Hier geht es hinauf: Dach\./, 'wer von oben kam, weiß, wohin die Leiter führt'); assert.doesNotMatch(b.text, /steht nicht da|klemmt/); nimm(T, /^Hinauf$/); o = an(T); assert.equal(o.karte, 'dach'); assert.deepEqual([o.x, o.y], oben.at);
  const J = los({ karte: 'dach', at: oben.at }); J.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); assert.ok(J.welt.jagd); punkt(J, 'dach-schacht'); nimm(J, /Hinuntersteigen/); an(J);
  assert.ok(!J.welt.jagd, 'abgehängt'); assert.deepEqual(M(J).suche.wo, naechste('lobby')); assert.match(gesagt(J), /Unten ist es kühl/);
});
test('Oben sieht man einen Ausgang erst, wenn man ihn kennt; wer unten hindurchging, kennt ihn', () => {
  const T = los();
  for (const E of AUSGAENGE) if (P(N(`ein-${E.id}`)) && E.id !== 'personal') assert.ok(!sichtbar(T, N(`ein-${E.id}`)), `${E.id} ist ohne Wissen nicht zu sehen`);
  hinauf(T, 'strandbar'); assert.ok(sichtbar(T, N('ein-strandbar')));
  assert.ok(AUSGAENGE.filter(E => P(N(`ein-${E.id}`))).length >= 12, 'zwölf Ausgänge haben oben eine Stelle');
  for (const E of AUSGAENGE) { const p = P(N(`ein-${E.id}`)); if (p) assert.ok(T.welt.figuren.N.G[p.karte].frei(...p.at), `${E.id}: die Stelle oben ist begehbar`); }
});
test('Flucht: Wer auf der Jagd in den Tunnel steigt, ist die Verfolger los; sie warten 25 Minuten an den drei nächsten Ausgängen, woanders ist die Luft rein', () => {
  const T = los({ karte: 'personal', at: [20, 12] }); S(T).tasche['coup-schluessel'] = 1;
  T.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); assert.ok(T.welt.jagd);
  punkt(T, N('ein-personal')); assert.match(T.welt.blatt.text, /Schnell!/); nimm(T, /^Hinunter$/); an(T);
  assert.ok(!T.welt.jagd, 'abgehängt'); assert.deepEqual(M(T).suche.wo, naechste('personal')); assert.match(gesagt(T), /Funkgerät/);
  T.welt.zu(); let b = punkt(T, N('aus-personal')); assert.match(b.text, /Über euch knackt ein Funkgerät/); nimm(T, /Horchen/); assert.match(T.welt.blatt.text, /Die kommen immer hier raus/);
  const fern = AUSGAENGE.find(E => !M(T).suche.wo.includes(E.id) && E.id === 'strandbar'); T.welt.zu(); b = punkt(T, untenId(fern.id)); nimm(T, /Horchen/); assert.match(T.welt.blatt.text, /Luft ist rein/);
  T.welt.zu(); hinauf(T, 'personal'); assert.ok(T.welt.jagd, 'am Ausgang abgepasst'); assert.equal(M(T).suche, null);
  const U = los({ karte: 'personal', at: [20, 12] }); S(U).tasche['coup-schluessel'] = 1; U.welt.tun({ wirkung: { jagd: { grund: 'Test' } } }); punkt(U, N('ein-personal')); nimm(U, /^Hinunter$/); an(U); U.vor(30); U.welt.zu(); hinauf(U, 'personal'); assert.ok(!U.welt.jagd, 'nach einer halben Stunde sucht keiner mehr');
});
