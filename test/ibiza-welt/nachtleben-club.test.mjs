// Ibiza-Welt, Paket „nachtleben“: die Tanzbar „Es Soterrani“. Tür mit Kleiderregel, Schlange, Eintritt, Bändchen, Gästeliste, Hintereingang; unten Bar, Tanzfläche,
// DJ, Kordel, Notausgang; wer rausfliegt, kommt heute nur verkleidet wieder hinein.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, hat, zugang, karte } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN, kleide } from './hilfe.mjs';
import { N, nacht, nach, geh, punkt, sprich, waehle, kann, texte, bestelle, fertig, steht, hatte, gesagt, laufe } from './nachtleben-hilfe.mjs';

const CLUB = 'stadt-club', TUER = 'stadt.bar-04', TS = N('tuersteher');
const anTuer = (x = {}) => nacht({ zeit: '22:30', ort: TUER, platz: 'treff', ...x });
const tuer = T => { T.welt.zu(); T.welt.darfDurch(CLUB); return T.welt.blatt; };
const darf = T => zugang(CLUB, T.welt.kontext());
const heute = (T, key) => T.S().einmal[N(key)] === T.L().tag;
const aktiv = (T, z) => T.S().zust[z] != null || !!T.S().zustVon?.[z];
const unten = (x = {}) => { const T = nacht({ zeit: '23:00', ort: CLUB, platz: 'treff', ...x }); return T; };
const ant = (T, re) => { waehle(T, re); return `${T.welt.blatt?.text || ''}\n${gesagt(T)}`; }; // Antwort: im Blatt oder, wenn es gleich weitergeht, als Meldung
const wo = T => { const v = T.e.versetzt.at(-1); return v?.karte ?? v?.[0] ?? null; };

test('Der Keller ist gebaut: Treppe, Bar, Tanzfläche, DJ-Pult, Ecke hinter der Kordel, Bank, Notausgang; die Tür in Sa Penya führt hinunter und der Ausgang zurück', () => {
  const M = KARTEN[CLUB], O = ORTE[CLUB]; assert.equal(M.name, 'Es Soterrani'); assert.equal(M.legend.x.enter, 'back');
  for (const b of ['bar', 'tanz', 'vip', 'bank']) assert.equal(ORTE[`${CLUB}.${b}`].teil, CLUB, b);
  assert.ok(O.spots.notausgang?.length === 1 && O.spots.personal.some(p => p[2] === 'dj') && ORTE[`${CLUB}.tanz`].spots.tanz.length >= 10 && ORTE[`${CLUB}.bar`].spots.theke.length >= 5 && ORTE[`${CLUB}.vip`].spots.sitz.length >= 4);
  assert.equal(Object.values(KARTEN.stadt.legend).find(l => l.enter === CLUB)?.enter, CLUB); assert.equal(ORTE[TUER].spots.tuer[0][2], CLUB);
  assert.equal(REG.orte.get(CLUB).licht, 0.05, 'ein Keller: kein Tageslicht');
});

test('Vor zehn ist der Rollladen unten; ab zehn steht Macià in der Tür und vor ihm die Schlange', () => {
  const T = nacht({ zeit: '20:30', ort: TUER, platz: 'treff' }); assert.equal(steht(T, TS), null); assert.match(tuer(T).text, /Rollladen unten.*Ab zehn/s); T.welt.zu();
  punkt(T, N('zettel-04')); assert.match(gesagt(T), /Lange Hose. Kein Hut vom Souvenirstand, außer mittwochs/); assert.ok(T.S().kennt.includes(CLUB));
  T.welt.stelle({ zeit: '22:02' }); T.welt.takt(16); assert.equal(steht(T, TS)?.ort, TUER); assert.ok(F.inReihe(T.welt.figuren, T.L(), N('club')) >= 3, 'es stehen Leute an');
  T.welt.stelle({ zeit: '23:15' }); T.welt.takt(16); laufe(T, 2); const drin = T.welt.figuren.figs.filter(f => f.def.id === N('ansteher')).map(f => F.stand(T.welt.figuren, f, T.L())).filter(p => p?.karte === CLUB).length; assert.ok(drin >= 4, `die von zehn tanzen jetzt unten (${drin})`);
});

test('Kleiderregel aus der Kleidung des Rahmens: kurze Hose, Badesachen, nass und Souvenir-Hut bleiben draußen; mittwochs ist Touristennacht, da hilft der Hut', () => {
  const T = anTuer(); assert.equal(darf(T).regel.id, 'hose'); assert.match(tuer(T).text, /Lange Hose/); assert.ok(kann(T, /Wo bekommt man jetzt eine Hose/)); waehle(T, /Hose/); T.welt.zu(); assert.ok(T.S().kennt.includes('stadt.hippiemarkt'));
  kleide(T, 'zimmer-hose'); assert.equal(darf(T).regel.id, 'reihe', 'mit Hose hängt es nur noch an der Schlange');
  kleide(T, 'zimmer-strohhut'); assert.equal(darf(T).regel.id, 'hut'); assert.equal(darf(T).wer, TS); tuer(T); waehle(T, /Hut abnehmen/); T.welt.zu(); assert.equal(darf(T).regel.id, 'reihe');
  T.welt.stelle({ werte: { nass: 80 } }); assert.equal(darf(T).regel.id, 'nass'); T.welt.stelle({ werte: { nass: 0, pegel: 90 } }); assert.equal(darf(T).regel.id, 'voll'); T.welt.stelle({ werte: { pegel: 0 } });
  kleide(T, 'zimmer-badehose'); assert.equal(darf(T).regel.id, 'baden');
  const M = anTuer({ tag: 'mi' }); assert.equal(darf(M).regel.id, 'reihe', 'Touristennacht: die kurze Hose ist egal'); kleide(M, 'zimmer-sombrero'); assert.ok(darf(M).ok, 'mit Hut vom Stand an allen vorbei und frei');
  sprich(M, TS); assert.match(ant(M, /Was muss man anhaben/), /Mittwochs ist Touristennacht/);
});

test('Der gewöhnliche Weg: hinten anstellen, drankommen, 900 Sats, Stempel. Die Schlange ist echt, die Gruppe steht darin', () => {
  const T = anTuer({ zeit: '22:03' }); kleide(T, 'zimmer-hose'); tuer(T); assert.match(T.welt.blatt.text, /Hinten anstellen/); waehle(T, /Hinten anstellen/); assert.ok(T.welt.akt, 'die Gruppe steht an'); fertig(T);
  assert.ok(heute(T, 'dran') && hatte(T, 'schlange')); assert.equal(darf(T).regel.id, 'eintritt'); nach(T, TUER); tuer(T); assert.match(T.welt.blatt.text, /Eintritt neunhundert/);
  waehle(T, /Eintritt zahlen \(900 Sats\)/); T.welt.zu(); assert.equal(T.e.sats, 20000 - 900); assert.ok(heute(T, 'eintritt') && darf(T).ok);
  const arm = anTuer({ sats: 300 }); kleide(arm, 'zimmer-hose'); arm.S().einmal[N('dran')] = arm.L().tag; tuer(arm); assert.ok(!kann(arm, /Eintritt zahlen/), 'ohne Geld kein Stempel');
});

test('Bändchen vom Mann mit den Zetteln und Name auf der Liste: an der Schlange vorbei und frei; das Bändchen gilt nur eine Nacht', () => {
  const T = nacht({ zeit: '21:10', ort: 'stadt.mercat-vell' }); kleide(T, 'zimmer-hose'); sprich(T, N('verteiler')); waehle(T, /Bändchen nehmen/); T.welt.zu(); assert.equal(hat(T.S(), N('bandchen')), 1); assert.ok(hatte(T, 'band'));
  sprich(T, N('verteiler')); assert.ok(!kann(T, /Bändchen nehmen/), 'eins am Abend'); waehle(T, /Was ist das für ein Laden/); T.welt.zu(); assert.ok(T.S().kennt.includes(CLUB));
  T.welt.stelle({ zeit: '22:30' }); nach(T, TUER); assert.ok(darf(T).ok); const s0 = T.e.sats;
  T.welt.stelle({ zeit: '09:00', tag: 'sa' }); T.welt.takt(16); T.welt.takt(16); assert.equal(hat(T.S(), N('bandchen')), 0, 'am nächsten Tag ist es Papier'); assert.equal(T.e.sats, s0);
  const L = nacht({ zeit: '21:00', ort: 'stadt.bar-03', platz: 'theke' }); kleide(L, 'zimmer-hose'); sprich(L, N('gast-03')); waehle(L, /Gästeliste/); L.welt.zu(); L.welt.stelle({ zeit: '22:30' }); nach(L, TUER); assert.ok(darf(L).ok && hatte(L, 'liste'));
  geh(L, CLUB, 12.5, 5.5); sprich(L, N('dj')); waehle(L, /Von der Tante/); L.welt.zu(); assert.equal(L.e.sats, 20000 - 600 + 600, 'der Neffe zahlt die Schuld in Getränkemarken');
});

test('Jeder Rüther hat seinen eigenen Weg an Macià vorbei: Vertragsrecht, Stulle, Funkgerät, Preisliste, on-chain', () => {
  const mit = (team, x = {}) => { const T = anTuer({ team, n: team.length, ...x }); kleide(T, 'zimmer-hose'); return T; };
  const V = mit(['viktor'], { rng: () => 0.05 }); tuer(V); assert.match(ant(V, /Hausrecht/), /Damit es aufhört/); V.welt.zu(); assert.ok(darf(V).ok && hatte(V, 'recht')); laufe(V, 6); assert.ok(V.L().min >= 22 * 60 + 40, `zwölf Minuten Vertragsrecht (${V.L().zeit})`);
  const R = mit(['viktor'], { rng: () => 0.99 }); tuer(R); assert.match(ant(R, /Hausrecht/), /Paragraph Tür/); R.welt.zu(); assert.ok(heute(R, 'raus') && hatte(R, 'raus')); assert.equal(darf(R).regel.id, 'raus');
  const H = mit(['hildegard']); tuer(H); assert.match(ant(H, /hast du heute schon was gegessen/), /stehen ab heute auf der Liste/); H.welt.zu(); assert.ok(H.S().flags[N('stammgast')] && darf(H).ok && hatte(H, 'stulle'));
  H.welt.stelle({ zeit: '22:30', tag: 'sa' }); H.welt.takt(16); assert.ok(darf(H).ok, 'auch morgen: Die Señora steht auf der Liste'); assert.equal(H.S().merk[TS].stulle, 1);
  const M = mit(['micha']); M.S().einmal[N('dran')] = M.L().tag; tuer(M); assert.match(ant(M, /Funkgerät/), /Schraube/); M.welt.zu(); assert.ok(darf(M).ok); assert.equal(M.e.sats, 20000);
  const A = mit(['ramona']); A.S().einmal[N('dran')] = A.L().tag; tuer(A); waehle(A, /Preisliste/); A.welt.zu(); assert.ok(darf(A).ok); assert.equal(A.e.sats, 20000 - 600);
  const C = mit(['christian']); tuer(C); waehle(C, /on-chain/); C.welt.zu(); assert.ok(!darf(C).ok && heute(C, 'onchain') && (C.S().ruf.nachtleben || 0) < 0, 'zehn Minuten Vortrag, die Schlange merkt es sich');
  const X = mit(['christian']); sprich(X, TS); waehle(X, /Wie kommt man hier rein/); assert.ok(kann(X, /Hinten anstellen/) && kann(X, /on-chain/), `Macià nennt dieselben Wege: ${texte(X)}`);
});

test('Wer rausfliegt, kommt heute nicht mehr hinein, außer mit Hut und Brille (ein Hut vom Souvenirstand verrät einen wieder)', () => {
  const T = anTuer({ team: ['christian'], n: 1 }); kleide(T, 'zimmer-hose'); T.S().einmal[N('raus')] = T.L().tag; T.S().einmal[N('eintritt')] = T.L().tag; T.S().einmal[N('dran')] = T.L().tag;
  assert.equal(darf(T).regel.id, 'raus'); tuer(T); assert.match(T.welt.blatt.text, /Mein Rücken erinnert sich/); waehle(T, /anders aussehe/); T.welt.zu();
  kleide(T, 'zimmer-sonnenbrille'); assert.equal(darf(T).regel.id, 'raus', 'die Brille allein reicht nicht'); kleide(T, 'zimmer-strohhut'); assert.equal(darf(T).regel.id, 'hut', 'der Strohhut vom Stand fällt auf');
  kleide(T, 'zimmer-kappe'); assert.ok(darf(T).ok, 'Kappe und Sonnenbrille: Macià sieht ein neues Gesicht'); geh(T, CLUB, 9.5, 13.5); assert.ok(hatte(T, 'verkleidet') && hatte(T, 'drin')); assert.match(gesagt(T), /Dann hat er gewunken/);
  T.welt.stelle({ zeit: '22:30', tag: 'sa' }); T.welt.takt(16); T.welt.takt(16); assert.equal(T.S().merk[TS]?.raus, 1, 'der Türsteher merkt sich den Rauswurf'); assert.notEqual(darf(T).regel?.id, 'raus', 'am nächsten Abend ist es vergessen');
});

test('Unten: Bar mit Kellerpreisen, Tanzen, die Bank für die Mitgekommenen; die Flasche mit Wunderkerze hebt die Kordel', () => {
  const T = unten(); assert.equal(steht(T, N('barfrau'))?.ort, `${CLUB}.bar`); assert.equal(steht(T, N('dj'))?.karte, CLUB); assert.ok(steht(T, N('yacht'))?.ort === `${CLUB}.vip`);
  nach(T, `${CLUB}.bar`, 'theke', 2); const p0 = T.S().werte.pegel; bestelle(T, N('karte-04'), /Kellergeist/); assert.equal(T.e.sats, 20000 - 1950, 'nach zehn kostet der Kellergeist ein Drittel mehr'); assert.ok(T.S().werte.pegel > p0 + 15 && hatte(T, 'bar-04') && aktiv(T, N('mut')));
  punkt(T, N('tanzflaeche')); fertig(T); assert.ok(aktiv(T, N('getanzt')) && hatte(T, 'tanz')); assert.match(gesagt(T), /Hildegard tanzt Foxtrott/);
  punkt(T, N('bank')); fertig(T); assert.match(gesagt(T), /Viktor schläft im Sitzen/); assert.ok(hatte(T, 'schlaf'));
  assert.ok(!zugang(`${CLUB}.vip`, T.welt.kontext()).ok); nach(T, `${CLUB}.bar`, 'theke', 2); bestelle(T, N('karte-04'), /Wunderkerze/); assert.ok(zugang(`${CLUB}.vip`, T.welt.kontext()).ok && hatte(T, 'vip'));
  sprich(T, N('yacht')); waehle(T, /von seinem Boot erzählt/); T.welt.zu(); assert.ok(T.S().flags[N('serviette')] && T.S().kennt.includes('stadt.yachtsteg-2') && hatte(T, 'yacht'));
  sprich(T, N('barfrau')); assert.ok(kann(T, /Was gibt es/)); T.welt.zu(); T.welt.stelle({ werte: { pegel: 90 } }); T.welt.takt(16); assert.ok(!karte(N('karte-04'), T.welt.kontext()).ok, 'wer voll ist, bekommt Wasser');
});

test('Hinter die Kordel kommt auch, wer jemand ist: Christian als Investor, die Stimme von der Bühne; Micha entbrummt das Pult und alle stehen für immer auf der Liste', () => {
  const C = unten({ team: ['christian'], n: 1, rng: () => 0.05 }); sprich(C, N('kordel')); assert.match(ant(C, /Investor/), /als gehöre ihm der Keller/); C.welt.zu(); assert.ok(zugang(`${CLUB}.vip`, C.welt.kontext()).ok);
  const S = unten({ team: ['christian'], n: 1, rng: () => 0.99 }); sprich(S, N('kordel')); assert.match(ant(S, /Investor/), /andere Schuhe/); S.welt.zu(); assert.ok(!zugang(`${CLUB}.vip`, S.welt.kontext()).ok); sprich(S, N('kordel')); assert.ok(!kann(S, /Investor/));
  const H = unten(); H.welt.stelle({ zustand: { [N('lokalheld')]: 120 } }); H.S().zust[N('lokalheld')] ??= H.L().ms + 9e6; sprich(H, N('kordel')); waehle(H, /auf der Bühne gesungen/); H.welt.zu(); assert.ok(zugang(`${CLUB}.vip`, H.welt.kontext()).ok);
  const M = unten({ team: ['micha'], n: 1 }); sprich(M, N('dj')); assert.match(ant(M, /Masseschleife/), /Für immer/); M.welt.zu(); assert.ok(M.S().flags[N('stammgast')] && hatte(M, 'pult')); sprich(M, N('dj')); assert.ok(!kann(M, /Masseschleife/)); waehle(M, /Lied wünschen/); M.welt.zu();
  M.welt.stelle({ zeit: '22:30', tag: 'sa' }); nach(M, TUER); kleide(M, 'zimmer-hose'); assert.ok(zugang(CLUB, M.welt.kontext()).ok);
});

test('Hintereingang und Notausgang: Die Luke an der Plaça de sa Drassaneta kennt nur, wer den Bierdeckel hat oder schon einmal durch den Notausgang ging; ohne Stempel fragt Guillem nach', () => {
  const T = nacht({ zeit: '23:00', ort: 'stadt.sa-penya' }); punkt(T, N('luke')); assert.match(T.welt.blatt.text, /Katze/); assert.ok(!kann(T, /Hinuntersteigen/)); waehle(T, /Katze kraulen/); T.welt.zu();
  T.welt.stelle({ gib: { [N('deckel')]: 1 } }); T.welt.benutze(N('deckel')); T.welt.takt(16); assert.ok(T.S().flags[N('luke')]);
  punkt(T, N('luke')); waehle(T, /Hinuntersteigen/); T.welt.zu(); assert.equal(wo(T), CLUB); assert.ok(heute(T, 'hinten') && hatte(T, 'luke'));
  geh(T, CLUB, 17.5, 9.5); laufe(T, 14); assert.match(T.welt.blatt?.text || gesagt(T), /Kein Stempel/); waehle(T, /abgewaschen/); T.welt.zu(); assert.ok(heute(T, 'geduldet'), 'mit Glück (Würfel 0,1) glaubt er es');
  const R = nacht({ zeit: '23:00', ort: CLUB, platz: 'notausgang', rng: () => 0.99 }); R.S().einmal[N('hinten')] = R.L().tag; geh(R, CLUB, 17.5, 9.5); laufe(R, 14); waehle(R, /abgewaschen/); R.welt.zu(); assert.ok(heute(R, 'raus') && hatte(R, 'raus')); assert.equal(wo(R), 'stadt');
  const Z = nacht({ zeit: '14:00', ort: 'stadt.sa-penya' }); Z.S().flags[N('luke')] = true; punkt(Z, N('luke')); assert.match(Z.welt.blatt.text, /Vor zehn ist da niemand/);
  const A = unten(); punkt(A, N('notausgang')); A.welt.zu(); assert.equal(wo(A), 'stadt'); assert.ok(A.S().flags[N('luke')] && hatte(A, 'notausgang'), 'wer hinausging, kennt die Luke von außen');
});

test('Wer unten voll ist, wird hinaufgetragen', () => {
  const T = unten(); T.welt.stelle({ werte: { pegel: 92 } }); geh(T, CLUB, 17.5, 9.5); laufe(T, 12); T.welt.zu(); assert.ok(heute(T, 'raus'), gesagt(T).split('\n').slice(-3).join(' | ')); assert.equal(wo(T), 'stadt'); assert.match(gesagt(T), /Getränkekasten/);
});
