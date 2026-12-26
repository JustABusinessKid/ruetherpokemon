// Ibiza-Welt, Paket „einbruch“: Bewohner, jeder Weg hinein, Safe, Rückkehr und Versteck, Folgen am nächsten Tag. Alles durch die Laufzeit gespielt.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/kern.js';
import { REG, ORTE } from '../../js/ibiza/index.js';
import { BELEGUNG, ZIMMER, ERSTES, bewohner, daheim, wechsel } from '../../js/ibiza/einbruch/bewohner.js';
import { greife } from '../../js/ibiza/einbruch/finger.js';
import { spiel, E } from './einbruch-hilfe.mjs';

const gesammelt = (S, e) => !!S.s.alben['einbruch-finger']?.[E(e)];
const hinein = (S, nr = ERSTES) => { S.T.welt.stelle({ gib: { [E('klon')]: 1 } }); S.p.klon[nr] = S.T.welt.lage.tag + 2; S.tuer(nr); S.waehle(/geklonten Karte/); assert.equal(S.p.drin?.nr, nr, 'drin'); };
const heiss = (S, wer = 'christian') => K.leibVon(S.s, wer).werte.fahndung;

test('Jedes offene Gästezimmer außer dem eigenen und der Suite hat Bewohner aus der Welt; Sachen, Safe-Zahl und Tagesablauf passen dazu', () => {
  const offen = Object.entries(ORTE).filter(([, o]) => o.kind === 'zimmer' && o.tags.includes('offen')).map(([id]) => +id.slice(-4));
  assert.equal(offen.length, 72);
  assert.deepEqual(offen.filter(n => !BELEGUNG[n]).sort(), [3102, 5102], 'nur das eigene Zimmer und die Suite des Inspektors bleiben frei');
  assert.equal(new Set(Object.values(BELEGUNG)).size, ZIMMER.length, 'keiner wohnt doppelt');
  const arten = new Set();
  for (const nr of ZIMMER) {
    const B = bewohner(nr); arten.add(B.art);
    assert.ok(REG.figuren.has(B.fig) && B.def, `${nr}: Figur ${B.fig} gibt es`);
    for (const d of [...B.sachen, B.heikel, B.safe]) { const D = REG.dinge.get(d); assert.ok(D?.tags.includes('diebesgut') && D.hehler > 0, `${nr}: ${d} ist Diebesgut mit Preis`); }
    assert.match(B.code, /^\d{4}$/); assert.ok(Object.values(B.zahlen).some(z => z.code === B.code), `${nr}: die Zahl steht im Zimmer`);
    assert.equal(new Set(['pass', 'foto', 'trikot', 'spiegel'].map(key => B.zahlen[key].code)).size, 4, `${nr}: vier verschiedene Zahlen`);
    assert.ok(B.name && B.bett && B.schrank && B.bord && B.bad && B.denkt, `${nr}: Texte`);
  }
  for (const a of ['rentner', 'englaender', 'familie', 'paar']) assert.ok(arten.has(a), `Art ${a} wohnt im Haus`);
  assert.equal(ZIMMER.filter(n => REG.figuren.get(BELEGUNG[n]).paket === 'einbruch').length, 3, 'drei neue Bewohner');
  // der Tagesablauf entscheidet: Liegt er am Pool, ist das Zimmer leer, und man weiß, wie lange
  const S = spiel({ zeit: '11:00' }), B = bewohner(ERSTES);
  assert.equal(daheim(B, S.k()), false); assert.equal(wechsel(B, S.k()), 780); assert.match(S.wo(B.fig).tut, /liegt am Pool/); assert.equal(S.wo(B.fig).karte, 'out');
  S.bis('13:30'); assert.equal(daheim(B, S.k()), true); assert.equal(S.wo(B.fig), null, 'auf dem Zimmer heißt: nicht in der Welt'); assert.equal(wechsel(B, S.k()), 870);
  S.T.welt.stelle({ ereignis: 'weltlauf-feueralarm' }); S.T.vor(1); assert.equal(daheim(B, S.k()), false, 'beim Feueralarm ist jedes Zimmer leer');
});

test('Wer wo wohnt, erfährt man in der Welt (Putzplan, Handtuch, Rezeption); „Man hört“ führt Schritt für Schritt zum ersten Einbruch', () => {
  const S = spiel({ unbekannt: true }), hoert = () => { S.zu(); S.T.welt.heute(); const g = S.blatt.gehoert.find(x => x.id === E('ziel')); S.zu(); return g; };
  assert.match(hoert().text, /Putzwagen im Flügel 3000/); assert.equal(hoert().ort, 'wing-3000.flur');
  assert.equal(S.tuer(ERSTES), null, 'an Türen, von denen man nichts weiß, gibt es nichts zu versuchen');
  S.punkt(E('wagen-3000')); assert.match(S.waehle(/Putzplan lesen/).text, /3104 Herr Dombrowski \(weg bis 13:00\)/); assert.ok(S.p.weiss.includes(3104) && S.p.weiss.includes(3116));
  assert.match(S.tuer(ERSTES).text, /Herr Dombrowski: unterwegs, zurück gegen 13:00/);
  const g = hoert(); assert.ok(g.jetzt); assert.match(g.text, /Dombrowski aus 3104 ist unterwegs bis 13:00.*Balkon.*Kittel.*klonen/);
  S.bis('13:20'); assert.match(hoert().text, /auf dem Zimmer und geht gegen 14:30/); assert.equal(hoert().jetzt, false);
  // Handtuch am Pool, Belegungsplan an der Rezeption
  S.bis('15:00'); S.zu_('gaeste-rentner-3'); S.sprich('gaeste-rentner-3'); assert.match(S.waehle(/Handtuch schielen/).text, /Filzstift auf dem Handtuch: 4102/); assert.ok(S.p.weiss.includes(4102));
  const vorher = S.p.weiss.length; S.sprich('gaeste-rezeption'); assert.match(S.waehle(/Belegungsplan/).text, /Verkehrt herum/); assert.equal(S.p.weiss.length, vorher + 12);
});

test('Geklonte Karte: am Pool leihen, am Putzwagen klonen, zurücklegen, Tür auf. Bleibt die Karte weg, wird das Schloss neu eingestellt', () => {
  const S = spiel({ team: ['micha', 'hildegard'] });
  assert.ok(S.tuer(ERSTES) && S.opt(/geklonten Karte/).aus, 'ohne Karte gesperrt, mit Erklärung'); assert.match(S.opt(/geklonten Karte/).grund, /leihen.*Putzwagen/);
  S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); assert.match(S.waehle(/Zimmerkarte neben ihm leihen/).text, /Zimmerkarte, Nummer 3104/);
  assert.equal(S.s.tasche[E('fremdkarte')], 1); assert.equal(S.p.karte.nr, 3104);
  S.geh(4, 14, 'wing-3000'); S.punkt(E('wagen-3000')); assert.match(S.waehle(/Karte klonen/).text, /zwei Karten für Zimmer 3104/); assert.equal(S.s.tasche[E('klon')], 1);
  S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); S.waehle(/unauffällig zurücklegen/); assert.equal(S.p.karte, null); assert.ok(!S.s.tasche[E('fremdkarte')]);
  S.tuer(ERSTES); S.waehle(/geklonten Karte/);
  assert.equal(S.p.drin.wie, 'klon'); assert.ok(S.k().orte.has('wing-3000.zimmer-3104'), 'die Gruppe steht im Zimmer'); assert.equal(S.akte().at(-1).zeuge, null, 'wer mit Karte hineingeht, fällt keinem auf');
  assert.ok(gesammelt(S, 'w-klon')); assert.equal(S.s.zaehler[E('drin')], 1);
  // die Karte bleibt weg: nach einer Dreiviertelstunde ist sie tot, die Kopie auch
  const Z = spiel(); Z.zu_('gaeste-paar-3'); Z.sprich('gaeste-paar-3'); Z.waehle(/Zimmerkarte neben ihm leihen/); Z.p.klon[3110] = Z.T.welt.lage.tag + 2;
  Z.vor(47); assert.equal(Z.p.karte, null); assert.equal(Z.p.klon[3110], undefined); assert.ok(!Z.s.tasche[E('fremdkarte')]); assert.match(Z.gesagt, /Karte von 3110 wird vermisst/);
});

test('Über den Balkon, beim Feueralarm, mit der Etagenkarte der Putzkolonne', () => {
  // Durch die Tür kommt keiner einfach so: Wer vom Flur hineintritt, steht wieder davor (Regel des Pakets zimmer)
  const T0 = spiel(); T0.T.v.u.y = 17.5; T0.T.welt.takt(16); assert.equal(T0.T.v.u.y, 14.5); assert.equal(T0.p?.drin ?? null, null); assert.match(T0.gesagt, /nicht dein Zimmer/);
  // Balkon: Wer auf einem fremden Balkon landet (Klettern des Pakets fahrt), ist drin und kann ins Zimmer gehen
  const S = spiel();
  S.T.welt.versetze({ karte: 'wing-3000', at: [8, 24], fest: true }); S.T.welt.takt(16);
  assert.equal(S.p.drin?.wie, 'balkon'); assert.ok(gesammelt(S, 'w-balkon'));
  S.geh(7, 21); S.lass(1); assert.ok(S.k().orte.has('wing-3000.zimmer-3104') && Math.floor(S.T.v.u.y) === 21, 'vom Balkon ins Zimmer, keiner schiebt einen hinaus');
  assert.match(S.punkt(E('z-bett')).text, /Kassenbuch/);
  assert.match(S.punkt(E('balkon-3104')).text, /Der Balkon von 3104/); S.waehle(/Über das Geländer hinunter/);
  assert.equal(S.p.drin, null); assert.equal(S.T.e.versetzt.at(-1).karte, 'out', 'unten vor dem Flügel');
  // Balkon, und der Bewohner ist da: Man steht draußen im Versteck
  const B = spiel({ zeit: '13:30' }); B.T.welt.versetze({ karte: 'wing-3000', at: [8, 24], fest: true }); B.T.welt.takt(16);
  assert.deepEqual([B.p.drin.da, B.p.drin.v], [1, 'balkon']); assert.match(B.punkt(E('balkon-3104')).text, /Herr Dombrowski: im Zimmer. Du bist auf dem Balkon/);
  B.geh(7, 20); B.lass(1); assert.equal(B.p.drin, null, 'wer hineingeht, steht vor ihm'); assert.match(B.akte().at(-1).was, /überrascht/);
  // Feueralarm: alle Türen offen, auch mittags, wenn er sonst schliefe
  const A = spiel({ zeit: '13:30' }); A.T.welt.stelle({ ereignis: 'weltlauf-feueralarm' }); A.T.vor(1);
  A.tuer(ERSTES); A.waehle(/Feueralarm/); assert.equal(A.p.drin.wie, 'alarm'); assert.ok(gesammelt(A, 'w-alarm'));
  const A2 = spiel({ unbekannt: true }); assert.equal(A2.tuer(3110), null); A2.T.welt.stelle({ ereignis: 'weltlauf-feueralarm' }); A2.T.vor(1); assert.match(A2.tuer(3110).text, /Wer hier wohnt, weißt du nicht/, 'beim Alarm steht jede Tür offen, auch die unbekannte');
  // Etagenkarte: aus der Tasche der Putzkolonne, gilt heute im ganzen Flügel
  const P = spiel({ zeit: '09:00' }); { const k = P.k(); k.f = REG.figuren.get('gaeste-putzkolonne'); k.nahe = () => null; /* hinter ihrem Rücken, während sie die Zimmer macht */ greife(k, k.f); assert.match(k.zt, /Etagenkarte für Flügel 3000/); }
  P.tuer(3110); P.waehle(/Etagenkarte/); assert.equal(P.p.drin.wie, 'etage'); P.punkt(E('z-bett')); P.waehle(/Fertig, raus hier/);
  P.morgen('09:30'); P.tuer(3110); assert.ok(!P.opt(/Etagenkarte/), 'über Nacht neu eingestellt');
});

test('Tricks an der Tür: Zimmerservice, Putzkolonne (Kittel zählt), falsches Zimmer; ist der Bewohner da, öffnet er selbst', () => {
  const S = spiel(); S.tuer(ERSTES); S.waehle(/Zimmerservice/); assert.equal(S.p.drin.wie, 'service'); assert.ok(gesammelt(S, 'w-service'));
  let r = 0.6; const P = spiel({ rng: () => r, team: ['ramona'] });
  P.tuer(ERSTES); P.waehle(/Als Putzkolonne/); assert.equal(P.p.drin, null, 'ohne Kittel glaubt es keiner'); assert.equal(P.s.ruf.personal, -1); assert.match(P.akte().at(-1).was, /An der Tür von 3104 aufgefallen/);
  assert.match(P.tuer(ERSTES).text, /heute schon aufgefallen/); assert.ok(!P.opt(/Als Putzkolonne|Zimmerservice/), 'an dieser Tür glaubt heute keiner mehr etwas');
  P.kleide('zimmer-kittel'); P.tuer(3110); P.waehle(/Als Putzkolonne/); assert.equal(P.p.drin?.wie, 'putz', 'im Kittel schließt die Kollegin auf (an einer anderen Tür)');
  const F = spiel(); F.tuer(ERSTES);
  if (F.opt(/Meine Karte geht nicht/).aus) { assert.match(F.opt(/Meine Karte geht nicht/).grund, /jemand vom Haus im Flur/); F.T.welt.stelle({ ereignis: E('alarm-3000') }); F.T.vor(1); F.tuer(ERSTES); }
  F.waehle(/Meine Karte geht nicht/); assert.equal(F.p.drin?.wie, 'falsch');
  // mittags ist er da: Der Zimmerservice kommt nicht hinein, sieht aber über die Schulter alle vier Zahlen
  const D = spiel({ zeit: '13:30' }); assert.match(D.tuer(ERSTES).text, /Drinnen läuft ein Fernseher/); assert.match(D.waehle(/Zimmerservice/).text, /Ich habe nichts bestellt/);
  assert.equal(D.p.drin, null); assert.equal(D.p.raum[ERSTES].c, 15); assert.ok(D.p.weiss.includes(ERSTES));
  // mit Karte in ein besetztes Zimmer: Geschrei
  D.T.welt.stelle({ gib: { [E('klon')]: 1 } }); D.p.klon[ERSTES] = D.T.welt.lage.tag + 1; D.tuer(ERSTES); D.waehle(/geklonten Karte/);
  assert.equal(D.p.drin, null); assert.ok(D.akte().at(-1).zeuge); assert.ok(D.jagd(), 'jemand rennt los'); assert.equal(D.s.merk['einbruch-dombrowski'].einbrecher, D.T.welt.lage.tag);
});

test('Drin: Was dort liegt, passt zum Bewohner und ist Diebesgut; der Safe will die Zahl, die zu ihm passt; dreimal falsch, und er piept', () => {
  const S = spiel(); hinein(S);
  S.punkt(E('z-schrank')); S.waehle(/Safe versuchen/); assert.deepEqual(S.blatt.wahl.filter(q => /^\d{4}:/.test(q.text)).map(q => q.text.slice(0, 4)), ['1666', '0000'], 'nur Zahlen, die man gesehen hat');
  S.punkt(E('z-bett')); S.punkt(E('z-bord')); S.punkt(E('z-bad')); assert.equal(S.p.raum[ERSTES].c, 15);
  S.punkt(E('z-schrank')); assert.match(S.waehle(/Safe versuchen/).text, /Kassenwart.*Nummer auf dem Hemd/); assert.equal(S.blatt.wahl.filter(q => /^\d{4}:/.test(q.text)).length, 5);
  const sats = S.T.e.sats; assert.match(S.waehle(/Rückennummer und Jahr/).text, /Klack/);
  assert.equal(S.T.e.sats, sats + bewohner(ERSTES).sats); assert.equal(S.s.tasche[E('uhr')], 1); assert.ok(gesammelt(S, 'safe'));
  S.punkt(E('z-schrank')); assert.ok(S.opt(/Safe versuchen/).aus); S.waehle(/Kegelpokal einstecken/); S.punkt(E('z-bord')); S.waehle(/Reiseföhn einstecken/); S.punkt(E('z-bett')); S.waehle(/Lesebrille einstecken/);
  assert.equal(S.p.raum[ERSTES].g, 1 + 2 + 4 + 8); assert.ok(!S.opt(/Lesebrille einstecken/)); assert.equal(S.akte().filter(a => /aus Zimmer 3104/.test(a.was)).length, 3);
  // dreimal falsch
  const F = spiel(); hinein(F); for (const p of ['bett', 'bord', 'bad']) F.punkt(E(`z-${p}`));
  for (const re of [/Geburtstag aus dem Pass/, /Datum hinter dem Foto/]) { F.punkt(E('z-schrank')); F.waehle(/Safe versuchen/); assert.match(F.waehle(re).text, /Falsch/); }
  F.punkt(E('z-schrank')); F.waehle(/Safe versuchen/); assert.match(F.waehle(/Weckzeit/).text, /piept.*durchgehend/);
  assert.equal(F.p.raum[ERSTES].s, 2); assert.ok(F.p.drin.zurueck <= F.T.welt.lage.tag * 1440 + F.min + 5, 'in fünf Minuten steht jemand da');
  F.punkt(E('z-schrank')); assert.ok(F.opt(/Safe versuchen/).aus);
  // Die Rüthers im Zimmer: jeder auf seine Art
  const M = spiel({ team: ['micha', 'ramona'] }); hinein(M); M.punkt(E('z-schrank')); assert.match(M.waehle(/Micha schaut sich die Tasten an/).text, /Abgegriffen: 1, 6\./);
  M.punkt(E('z-bord')); assert.match(M.waehle(/Ramona schätzt/).text, /Kegelpokal 95.*Lesebrille würde ich liegen lassen/);
  const H = spiel({ team: ['hildegard', 'viktor', 'christian'] }); hinein(H); H.punkt(E('z-bett')); assert.match(H.waehle(/Hildegard macht das Bett/).text, /Laken glatt/); assert.equal(H.s.merk['einbruch-dombrowski'].bett, H.T.welt.lage.tag);
  H.punkt(E('z-bett')); assert.match(H.waehle(/Viktor legt sich kurz hin/).text, /Verbraucherschutz/); H.punkt(E('z-bord')); assert.match(H.waehle(/Christian rechnet/).text, /9000 Sats/);
});

test('Sie kommen zurück: man hört sie; ohne Versteck Geschrei, Zeuge, Jagd und Fahndung; jedes Versteck hat sein Risiko; Regen und Vergessenes bringen sie früher', () => {
  const S = spiel({ zeit: '12:40' }); hinein(S); S.lass(18);
  assert.match(S.gesagt, /Stimmen im Flur\. Herr Dombrowski: gleich an der Tür/); assert.equal(S.p.drin.hoert, 1);
  assert.match(S.punkt(E('z-bad')).text, /Schritte im Flur/); assert.ok(S.opt(/Verstecken: in der Dusche/) && S.opt(/Durch die Tür hinaus/));
  S.zu(); S.lass(4);
  assert.equal(S.p.drin, null); assert.match(S.akte().at(-1).was, /In Zimmer 3104 überrascht/); assert.ok(S.akte().at(-1).zeuge); assert.ok(S.jagd()); assert.ok(heiss(S) >= 24, 'Fahndung steigt');
  assert.match(S.gesagt, /Du: mitten im Zimmer/); assert.ok(!S.k().orte.has('wing-3000.zimmer-3104'), 'hinaus auf den Flur');
  for (const [punkt, wo, name] of [['z-schrank', 'schrank', /im Schrank/], ['z-bett', 'bett', /unterm Bett/], ['z-bad', 'dusche', /in der Dusche/], ['balkon-3104', 'balkon', /auf dem Balkon/]]) {
    let r = 0.99; const V = spiel({ zeit: '12:40', rng: () => r, team: ['ramona'] }); hinein(V);
    if (wo === 'balkon') V.geh(8, 25);
    V.punkt(E(punkt)); V.waehle(/^Verstecken/); assert.equal(V.p.drin.v, wo); assert.ok(gesammelt(V, `v-${wo}`));
    V.lass(22); assert.deepEqual([V.p.drin?.da, V.p.drin?.v], [1, wo], `${wo}: nicht gefunden`); assert.match(V.blatt.text, name); assert.match(V.blatt.text, /gegen 14:30 wieder/);
    V.waehle(/Abwarten/); assert.ok(V.p.drin, 'zehn Minuten überstanden'); r = 0.01; V.punkt(E(punkt)); V.waehle(/Hinausschleichen/); assert.equal(V.p.drin, null); assert.equal(V.jagd(), null, `${wo}: hinausgeschlichen`);
    r = 0; const G = spiel({ zeit: '12:40', rng: () => r, team: ['ramona'] }); hinein(G); if (wo === 'balkon') G.geh(8, 25); G.punkt(E(punkt)); G.waehle(/^Verstecken/); G.lass(22);
    assert.equal(G.p.drin, null, `${wo}: gefunden`); assert.ok(G.jagd());
  }
  // Viktor passt nicht unters Bett
  let r = 0.5; const V = spiel({ zeit: '12:40', rng: () => r, team: ['viktor'] }); hinein(V); V.punkt(E('z-bett')); V.waehle(/^Verstecken/); V.lass(22); assert.equal(V.p.drin, null); assert.match(V.gesagt, /halben Viktor/);
  // Regen: alle packen zusammen
  const R = spiel({ zeit: '10:30' }); hinein(R); const plan = R.p.drin.zurueck; R.T.welt.stelle({ wetter: 'regen' }); R.lass(2); assert.ok(R.p.drin.zurueck < plan - 100 && R.p.drin.frueh === 2); assert.match(R.gesagt, /Regen an der Scheibe/);
  // etwas vergessen: an manchen Tagen kommt einer nach ein paar Minuten zurück, geht aber gleich wieder
  const X = spiel({ zeit: '10:30' }), tag = X.T.welt.lage.tag, nr = ZIMMER.find(n => K.rnd(tag, n, 77) < 0.22 && !daheim(bewohner(n), X.k()) && wechsel(bewohner(n), X.k()) > 700);
  assert.ok(nr, 'heute vergisst jemand etwas'); hinein(X, nr); assert.equal(X.p.drin.frueh, 1); assert.ok(X.p.drin.zurueck < X.p.drin.plan - 25);
});

test('Danach: Der Bewohner merkt es zu seiner Zeit und redet darüber, der Flügel wird kontrolliert, an der Rezeption hängt ein Zettel; am nächsten Tag liest die Haustechnik das Schloss', () => {
  const S = spiel({ zeit: '10:30', team: ['christian', 'hildegard'] });
  S.T.welt.stelle({ gib: { 'entdecken-f-generalschluessel': 1 } }); S.tuer(ERSTES); S.waehle(/Generalschlüssel/); assert.equal(S.p.proto.length, 1); assert.ok(gesammelt(S, 'w-general'));
  S.punkt(E('z-schrank')); S.waehle(/Kegelpokal einstecken/); S.punkt(E('z-bord')); S.waehle(/Minibar leeren/); assert.equal(S.s.tasche.dosenbier, 2);
  S.punkt(E('z-bord')); S.waehle(/Fertig, raus hier/); assert.equal(S.p.drin, null); assert.match(S.gesagt, /Herr Dombrowski merkt es, wenn das Zimmer wieder bewohnt ist/);
  assert.deepEqual([S.p.faelle.length, S.p.faelle[0].st], [1, 0]); assert.ok(!S.T.welt.lage.ereignisse.includes(E('alarm-3000')), 'noch weiß es keiner');
  S.geh(25, 23, 'lobby-palace'); assert.equal(S.punkt(E('zettel')), null, 'noch kein Zettel');
  S.bis('13:02'); S.vor(1);
  assert.equal(S.p.faelle[0].st, 1); assert.ok(S.T.welt.lage.ereignisse.includes(E('alarm-3000'))); assert.equal(S.p.alarm[3], S.T.welt.lage.tag + 2, 'mit dem Generalschlüssel: zwei Tage'); assert.equal(S.s.merk['einbruch-dombrowski'].bestohlen, S.T.welt.lage.tag);
  assert.match(S.punkt(E('zettel')).text, /Gäste vermissen: Zimmer 3104: Kegelpokal/);
  // der Flügel: Hausdame, Zustand, Siegel an der Tür, Taschenkontrolle
  S.geh(20, 14, 'wing-3000'); S.vor(2); assert.equal(S.wo(E('hausdame-3000')).karte, 'wing-3000'); assert.ok(S.T.welt.hud().zust.some(z => z.id === E('kontrolle')));
  assert.match(S.tuer(3110).text, /Siegel der Hausdame/);
  const W = REG.wachen.get(E('kontrolle')); assert.ok(W.wenn(S.k()), 'wer Beute trägt, wird gefragt'); assert.ok(K.gilt({ ort: W.orte[0] }, S.k())); assert.ok(S.wo(E('hausdame-3000')), 'die Hausdame ist da');
  S.T.welt.tun({ rede: { id: W.id, rede: W.folge.rede } });
  assert.match(S.blatt?.text || '', /Darf ich in Ihre Tasche sehen/); S.waehle(/Die Tasche aufmachen/); assert.ok(!S.s.tasche[E('pokal')], 'eingezogen'); assert.match(S.akte().at(-1).was, /Türkontrolle/);
  // am nächsten Tag: Er erzählt es am Pool, das Schloss hat mitgeschrieben, die Kontrolle läuft noch
  const vorher = heiss(S); S.morgen('10:30');
  assert.ok(S.T.welt.lage.ereignisse.includes(E('alarm-3000')), 'zweiter Tag der Kontrolle'); assert.match(S.s.buch.map(b => b.text).join(' '), /Schloss von 3104 hat mitgeschrieben: Generalschlüssel, 10:3/); assert.ok(heiss(S) > vorher * 0.75 + 15, 'das Protokoll kostet');
  S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); assert.match(S.waehle(/Was ist denn passiert/).text, /Bei uns in 3104 war jemand drin! Weg: Kegelpokal\. Und die Minibar ist leer/);
  S.morgen('10:30'); assert.ok(S.T.welt.lage.ereignisse.includes(E('alarm-3000'))); S.morgen('10:30'); S.morgen('10:30'); assert.ok(!S.T.welt.lage.ereignisse.includes(E('alarm-3000')), 'nach zwei Tagen ist Ruhe'); assert.equal(S.p.alarm[3], undefined);
});

test('Zurückgeben beim Bestohlenen bringt Finderlohn und Ruf; Unterschieben macht einen anderen zum Verdächtigen', () => {
  const S = spiel({ zeit: '12:30' }); hinein(S); S.punkt(E('z-schrank')); S.waehle(/Kegelpokal einstecken/); S.punkt(E('z-bord')); S.waehle(/Fertig, raus hier/);
  S.morgen('10:30'); assert.equal(S.p.faelle[0].st, 1);
  // unterschieben: der Pokal landet unter einem Kopfkissen in 3110
  hinein(S, 3110); S.punkt(E('z-bett')); S.waehle(/Diebesgut unters Kopfkissen/); S.waehle(/Kegelpokal/); assert.equal(S.p.raum[3110].u, E('pokal')); assert.equal(S.p.faelle[0].bei, 3110); assert.ok(gesammelt(S, 'unter'));
  S.punkt(E('z-bett')); S.waehle(/Fertig, raus hier/);
  S.geh(25, 23, 'lobby-palace'); assert.match(S.punkt(E('zettel')).text, /zum Teil gefunden in 3110/);
  // zurückgeben
  const Z = spiel({ zeit: '12:30' }); hinein(Z); Z.punkt(E('z-schrank')); Z.waehle(/Kegelpokal einstecken/); Z.punkt(E('z-bord')); Z.waehle(/Fertig, raus hier/); Z.morgen('10:30');
  const sats = Z.T.e.sats, ruf = Z.s.ruf.personal || 0; Z.zu_('einbruch-dombrowski'); Z.sprich('einbruch-dombrowski'); Z.waehle(/Was ist denn passiert/); assert.match(Z.waehle(/Zurückgeben/).text, /Finderlohn.*erledigt/);
  assert.ok(Z.T.e.sats > sats && Z.s.ruf.personal === ruf + 3); assert.equal(Z.p.faelle[0].st, 2); assert.ok(!Z.s.tasche[E('pokal')]); assert.ok(gesammelt(Z, 'zurueck')); assert.equal(Z.p.raum[ERSTES].g, 0, 'liegt wieder im Zimmer');
});

test('Wo das Bett quer vor der Balkontür steht (3104), führt an beiden Enden eine Wahl hinüber: vom Balkon ins Zimmer und zurück', () => {
  const S = spiel(); S.T.welt.versetze({ karte: 'wing-3000', at: [8, 24], fest: true }); S.T.welt.takt(16); assert.equal(S.p.drin?.wie, 'balkon');
  S.punkt(E('balkon-3104')); S.waehle(/Durch die Balkontür ins Zimmer/); S.folge(); S.lass(1);
  assert.ok(S.T.v.u.y < 20 && S.k().orte.has('wing-3000.zimmer-3104'), 'die Gruppe steht drinnen vor Schrank und Bad'); assert.equal(S.p.drin?.nr, 3104, 'der Besuch läuft weiter');
  S.punkt(E('z-bett')); S.waehle(/Auf den Balkon hinaus/); S.folge(); S.lass(1);
  assert.ok(S.T.v.u.y >= 24, 'wieder am Geländer'); assert.equal(S.p.drin?.nr, 3104); assert.match(S.punkt(E('balkon-3104')).text, /Der Balkon von 3104/);
});

// Korrektur 26.12.2026: Vorher galt eine gefundene Karte als gesperrt (der Putzwagen klonte sie nicht). Sachlich überholt: Sie gehört jetzt zu einem bestimmten Zimmer
// und gilt wie eine geliehene. Geblieben ist: Ungesehen in der Tasche hindert sie niemanden daran, eine frische zu leihen
test('Eine gefundene Zimmerkarte (Paket tauchen: vom Meeresgrund, ohne Zimmer) gehört zu einem bestimmten Zimmer, sobald man sie ansieht oder benutzt, und gilt dann wie eine geliehene', () => {
  const fund = (o = {}) => { const S = spiel(o); S.T.welt.stelle({ gib: { [E('fremdkarte')]: 1 } }); assert.equal(S.p?.karte ?? null, null, 'gefunden: noch ohne Zimmer'); return S; };
  // ansehen (in der Tasche benutzen) legt das Zimmer fest, und es bleibt dabei
  const S = fund(); S.T.welt.benutze(E('fremdkarte')); const nr = S.p.karte?.nr;
  assert.ok(BELEGUNG[nr], `ein bewohntes Gästezimmer: ${nr}`); assert.match(S.gesagt, new RegExp(`Zimmer ${nr}\\. In 45 Minuten wird sie vermisst`)); assert.equal(S.p.karte.fig, BELEGUNG[nr]); assert.ok(S.p.weiss.includes(nr));
  S.vor(3); S.T.welt.benutze(E('fremdkarte')); assert.equal(S.p.karte.nr, nr, 'dieselbe Karte, dasselbe Zimmer');
  // am Putzwagen klonen: zwei Karten für genau dieses Zimmer, und die Tür nimmt die Kopie
  S.punkt(E('wagen-3000')); assert.match(S.waehle(/Karte klonen/).text, new RegExp(`zwei Karten für Zimmer ${nr}\\.`)); assert.equal(S.s.tasche[E('klon')], 1); assert.ok(S.p.klon[nr] >= S.T.welt.lage.tag);
  assert.ok(S.tuer(nr), 'an der Tür des Zimmers gibt es etwas zu versuchen'); assert.ok(!S.opt(/geklonten Karte/).aus, 'die Kopie öffnet');
  // nach einer Dreiviertelstunde wird sie vermisst wie jede geliehene
  S.vor(47); assert.equal(S.p.karte, null); assert.ok(!S.s.tasche[E('fremdkarte')]); assert.equal(S.p.klon[nr], undefined); assert.match(S.gesagt, new RegExp(`Karte von ${nr} wird vermisst`));
  // gleich benutzt, ohne sie vorher anzusehen: Der Putzwagen liest die Nummer, kein leerer Satz, keine Kopie ohne Zimmer
  const D = fund(); D.punkt(E('wagen-3000')); assert.ok(!D.opt(/Karte klonen/).aus); const t = D.waehle(/Karte klonen/).text; assert.match(t, /zwei Karten für Zimmer \d{4}\./);
  assert.equal(D.s.tasche[E('klon')], 1); assert.ok(D.p.klon[D.p.karte.nr] >= D.T.welt.lage.tag, 'die Kopie gehört zu einem Zimmer');
  // am Tresen: klonen zu zweit, abgeben mit und ohne festgelegtes Zimmer
  const R = fund({ team: ['micha', 'hildegard'] }); R.zu_('gaeste-rezeption'); R.sprich('gaeste-rezeption'); R.waehle(/Kartenleser des Tresens klonen/); assert.equal(R.s.tasche[E('klon')], 1); assert.ok(R.p.klon[R.p.karte.nr]);
  const sats = R.T.e.sats; R.sprich('gaeste-rezeption'); R.waehle(/Zimmerkarte abgeben/); assert.equal(R.p.karte, null); assert.ok(!R.s.tasche[E('fremdkarte')]); assert.equal(R.T.e.sats, sats + 40);
  const A = fund(); A.zu_('gaeste-rezeption'); A.sprich('gaeste-rezeption'); A.waehle(/Zimmerkarte abgeben/); assert.equal(A.p.karte, null); assert.ok(!A.s.tasche[E('fremdkarte')], 'ungesehen abgegeben');
  // beim Bewohner zurücklegen, wie eine geliehene
  const Z = fund({ zeit: '11:00' }); Z.p.karte = { nr: ERSTES, bis: Z.T.welt.lage.tag * 1440 + Z.min + 45, fig: BELEGUNG[ERSTES] };
  Z.zu_('einbruch-dombrowski'); Z.sprich('einbruch-dombrowski'); Z.waehle(/unauffällig zurücklegen/); assert.equal(Z.p.karte, null); assert.ok(!Z.s.tasche[E('fremdkarte')]);
  // ungesehen in der Tasche: Eine frische leihen geht trotzdem, und geklont wird dann die
  const L = fund(); L.zu_('einbruch-dombrowski'); L.sprich('einbruch-dombrowski'); L.waehle(/Zimmerkarte neben ihm leihen/); assert.equal(L.p.karte?.nr, 3104); assert.equal(L.s.tasche[E('fremdkarte')], 1);
  L.geh(4, 14, 'wing-3000'); L.punkt(E('wagen-3000')); assert.match(L.waehle(/Karte klonen/).text, /zwei Karten für Zimmer 3104/);
});
