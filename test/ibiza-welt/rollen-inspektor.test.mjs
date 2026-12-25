// Paket „rollen“, Punkt 3: Christian als Hotelinspektor. Der Hauptweg von Anfang bis Ende, alle fünf Enden, Auszug mit altem Zimmer und altem Bändchen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { als, zieh, tagWeiter, punkt, laeuft, texte, wirke, S, K } from './rollen-hilfe.mjs';
import { SUITE, ZEIT } from '../../js/ibiza/rollen/inspektor.js';

const ALT = 'wing-3000.zimmer-3102', C = ['christian', 'hildegard', 'viktor'];
const an = (T, ort) => { const O = K.ORTE[ort]; T.karte(O.map, (O.rect[0] + O.rect[2]) / 2, (O.rect[1] + O.rect[3]) / 2); T.sek(1); };
const WO = { nudel: 'la-sal.buffet', palme: 'lobby-palace.sitzgruppe', waage: 'shop.kasse' };
const mangel = (T, id, re = /Sachlich/) => { T.welt.zu(); an(T, WO[id]); T.welt.punkt(`rollen-mangel-${id}`); T.waehle(re); T.welt.zu(); };
const eingezogen = (x = {}) => { const T = als(null, { ort: 'kongress.foyer', zeit: '09:30', team: C, ...x }); zieh(T, 'inspektor'); for (const id of ['nudel', 'palme', 'waage']) mangel(T, id); an(T, 'lobby-palace.rezeption'); T.welt.sprich('gaeste-rezeption'); T.waehle(/„Hotelinspektion\.“/); T.waehle(/Natürlich nicht/); T.waehle(/vorlesen/); T.waehle(/Suite, bitte/); T.waehle(/Suite beziehen/); T.welt.zu(); return T; };
const bis = (T, n) => { for (let i = 0; S(T).insp && S(T).insp.n < n && i < 400; i++) { T.min(1); if (T.welt.blatt?.name !== 'Señor Salgado') T.welt.zu(); } };
const ende = (T, id) => assert.ok(T.s.alben['rollen-enden']?.[`rollen-e-${id}`] != null, `Ende ${id}: ${JSON.stringify(T.s.alben['rollen-enden'])}`);
const daheim = T => { assert.equal(T.s.flags.zimmer, ALT); assert.equal(T.s.band, 'blau'); assert.equal(S(T).insp, null); assert.ok(!T.s.flags['rollen-zimmer'] && !T.s.flags['rollen-band']); };

test('Hauptweg: Klemmbrett finden, Mängel sammeln, auftreten, Suite, Fax, Salgado, als Kollege durchkommen, ausziehen', () => {
  const T = als(null, { ort: 'kongress.foyer', zeit: '09:30', team: C }); K.gib(T.s, 'dosenbier', 1); const tasche = { ...T.s.tasche };
  T.welt.punkt('rollen-brett'); T.waehle(/Arm klemmen/); T.welt.zu(); T.min(1); assert.match(texte(T), /Christian geht als Hotelinspektor durch/);
  const hin = () => K.REG.pakete.get('rollen').gehoert(T.welt.kontext())[0]; assert.match(hin().text, /0 von 3/, 'der nächste Schritt steht unter „Heute“'); assert.ok(K.ORTE[hin().ort] || hin().ort);
  assert.ok(punkt(T, 'mangel-nudel') && !punkt(als(null, { team: C }), 'mangel-nudel'), 'nur mit Klemmbrett zu sehen');
  mangel(T, 'nudel'); mangel(T, 'palme'); an(T, 'lobby-palace.rezeption'); T.welt.sprich('gaeste-rezeption'); assert.ok(T.welt.blatt.wahl.some(o => /noch zu leer/.test(o.text))); T.waehle(/noch zu leer/); assert.match(T.welt.blatt.text, /2 von 3/); T.welt.zu();
  mangel(T, 'waage', /Übertreiben/); assert.match(hin().text, /Rezeption/); an(T, 'lobby-palace.rezeption');
  T.welt.sprich('gaeste-rezeption'); T.waehle(/„Hotelinspektion\.“/); T.waehle(/Natürlich nicht/); T.waehle(/vorlesen/); T.waehle(/Suite, bitte/); assert.match(T.welt.blatt.text, /Suite 5102/); T.waehle(/Suite beziehen/); T.welt.zu();
  assert.equal(T.s.flags.zimmer, SUITE); assert.equal(T.s.band, 'gold'); assert.equal(K.ORTE[SUITE].kind, 'zimmer'); assert.ok(T.welt.darfDurch(SUITE)?.ok !== false, 'die Tür geht auf'); assert.equal(T.s.tasche.dosenbier, tasche.dosenbier, 'die Sachen bleiben');
  for (const t of ['rezeption', 'kellner', 'poolboy', 'page', 'security', 'barkeeper']) { const nett = K.REG.anhang.filter(a => a.paket === 'rollen' && a.tags?.includes(t)).flatMap(a => a.nah || []); assert.ok(nett.some(n => K.gilt(n.wenn, T.welt.kontext()) && !/Alles in Ordnung/.test(n.sagt)), `${t} ist freundlich`); }
  texte(T); bis(T, ZEIT.fax); assert.match(texte(T), /Faxgerät/); assert.ok(punkt(T, 'fax')); T.welt.zu(); T.welt.punkt('rollen-fax'); assert.match(T.welt.blatt.text, /Señor Salgado/); T.waehle(/Einstecken/); T.welt.zu(); assert.ok(!punkt(T, 'fax'));
  bis(T, ZEIT.da + 1); assert.ok(laeuft(T, 'salgado-da')); bis(T, ZEIT.da + 27); assert.ok(laeuft(T, 'salgado-geht'));
  for (let i = 0; i < 90 && T.welt.blatt?.name !== 'Señor Salgado'; i++) { T.welt.zu(); T.min(1); } assert.equal(T.welt.blatt?.name, 'Señor Salgado', 'er steht vor einem');
  T.waehle(/Verstärkung/); T.waehle(/vom Koch/); T.waehle(/Unter dem Bett/); T.waehle(/Nichts tun/); assert.match(T.welt.blatt.text, /Kollege/); T.waehle(/Vier Sterne/); T.welt.zu(); ende(T, 'kollege');
  assert.ok(punkt(T, 'urteil-vier')); assert.equal(T.s.flags.zimmer, SUITE, 'bis heute Abend'); T.welt.stelle({ zeit: '22:05' }); T.min(2); daheim(T);
  tagWeiter(T, 'mi'); assert.ok(punkt(T, 'urteil-vier') && punkt(T, 'behoben-nudel') && !punkt(T, 'behoben-uhr'), 'der Aushang und die behobenen Mängel sind am nächsten Tag da');
});

test('Ende: rechtzeitig abmelden', () => { const T = eingezogen(); bis(T, ZEIT.fax + 5); an(T, 'lobby-palace.rezeption'); T.welt.sprich('gaeste-rezeption'); T.waehle(/Inspektion ist beendet/); T.welt.zu(); ende(T, 'weg'); daheim(T); T.min(120); assert.ok(!laeuft(T, 'salgado-geht') && T.welt.blatt?.name !== 'Señor Salgado'); });
test('Ende: in die falsche Richtung schicken; morgen kniet er noch vor dem Rasenmäher, um elf ist die Suite weg', () => {
  const T = eingezogen(); bis(T, ZEIT.da + 27); T.welt.zu(); T.welt.sprich('rollen-salgado'); T.waehle(/Wirtschaftshof/); T.welt.zu(); T.min(1); ende(T, 'hof'); assert.ok(laeuft(T, 'salgado-hof') && !laeuft(T, 'salgado-geht'));
  tagWeiter(T, 'mi', '09:00'); assert.equal(T.s.flags.zimmer, SUITE); assert.ok(laeuft(T, 'salgado-hof')); T.welt.sprich('rollen-salgado'); assert.match(T.welt.blatt.text, /Rasenmäher/); T.welt.zu(); T.welt.stelle({ zeit: '11:02' }); T.min(2); daheim(T);
});
test('Ende: bestechen, mit Dosenbier oder Sats; er liegt am Pool', () => {
  for (const re of [/zwei Dosenbier/, /Tausend Sats/]) { const T = eingezogen(); K.gib(T.s, 'dosenbier', 2); bis(T, ZEIT.da + 27); T.welt.zu(); const sats = T.e.sats; T.welt.sprich('rollen-salgado'); T.waehle(re); T.welt.zu(); T.min(1); ende(T, 'bezahlt'); assert.ok(laeuft(T, 'salgado-liegt')); if (/Sats/.test(re.source)) assert.equal(T.e.sats, sats - 1000); else assert.ok(!K.hat(T.s, 'dosenbier')); }
});
test('Ende: auffliegen; Suite und Gold sind weg, die Jagd beginnt, eigenes Zimmer wieder da', () => {
  const T = eingezogen(); bis(T, ZEIT.da + 27); T.welt.zu(); T.welt.sprich('rollen-salgado'); T.waehle(/rennen/); assert.equal(S(T).aus.inspektor, T.welt.lage.tag); T.welt.zu(); T.sek(1); assert.equal(T.welt.blatt?.name, 'Aufgeflogen: Hotelinspektor'); T.waehle(/Rennen/); assert.ok(T.welt.jagd); T.min(2); ende(T, 'erwischt'); daheim(T);
  // schiefe Antworten im Fachgespräch führen auch dorthin
  const U = eingezogen(); bis(U, ZEIT.da + 27); U.welt.zu(); U.welt.sprich('rollen-salgado'); U.waehle(/Verstärkung/); U.waehle(/Kommt auf/); U.waehle(/Minibar/); U.waehle(/leiser/); assert.match(U.welt.blatt.text, /0 von drei/); U.waehle(/durchatmen/); U.min(2); ende(U, 'erwischt'); daheim(U);
});
test('Auch andere können es, schlechter; wer an der Rezeption scheitert, darf morgen wieder', () => {
  const T = als('inspektor', { team: ['micha'], ort: 'lobby-palace.rezeption', zeit: '10:00', immer: 1 }), C2 = als('inspektor', { team: ['christian'] }); assert.ok(S(T).g.inspektor < S(C2).g.inspektor - 10);
  S(T).m = ['nudel', 'uhr', 'waage']; S(T).g.inspektor = 45; T.welt.sprich('gaeste-rezeption'); T.waehle(/„Hotelinspektion\.“/); T.waehle(/Natürlich nicht/); T.waehle(/fragen|Nudel/i); T.waehle(/Suite, bitte|Zelt/); assert.match(T.welt.blatt.text, /Amt an/); T.waehle(/abgehen/); T.welt.zu(); assert.ok(!S(T).insp && !T.s.flags['rollen-zimmer']);
  T.welt.sprich('gaeste-rezeption'); assert.ok(!T.welt.blatt.wahl.some(o => /„Hotelinspektion\.“/.test(o.text)));
});
test('Über Nacht: Die Uhr bleibt nicht stehen; ein beschädigter Stand sperrt niemanden in der Suite ein', () => {
  const T = eingezogen(); tagWeiter(T, 'mi', '08:00'); assert.equal(T.s.flags.zimmer, SUITE); K.trage(T.s, 'rollen-klemmbrett'); T.min(3); assert.ok(S(T).insp.s >= 1 && punkt(T, 'fax'));
  const U = eingezogen(); S(U).insp = null; U.min(1); daheim(U); assert.ok(wirke);
  const V = eingezogen(), kopie = K.cleanStand(JSON.parse(JSON.stringify(V.s))); assert.deepEqual([kopie.flags.zimmer, kopie.flags['rollen-zimmer'], kopie.pakete.rollen.insp.n], [SUITE, ALT, S(V).insp.n], 'überlebt Speichern und Laden');
});
