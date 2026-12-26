// Ibiza-Welt, Paket „einbruch“: Taschendiebstahl gesehen und ungesehen, je Rüther, aus der Nähe, an Figuren anderer Pakete; zurückgeben, zustecken; der ganze Weg bis Micha.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/kern.js';
import { REG, installiere } from '../../js/ibiza/index.js';
import { aussicht, greife, zieh as inDerTasche, TAGS } from '../../js/ibiza/einbruch/finger.js';
import { ERSTES } from '../../js/ibiza/einbruch/bewohner.js';
import { spiel, E } from './einbruch-hilfe.mjs';

// eine Figur, wie sie ein anderes Paket (etwa die Stadt) mitbringt: Merkmal „tourist“, sonst nichts; und eine ganz ohne Merkmal
installiere({ id: 'probestadt', figuren: [
  { id: 'probestadt-tourist', name: 'Tourist mit Stadtplan', tags: ['tourist'], look: { hemd: '#F2C94C' }, tag: [{ von: '05:30', ort: 'bruecke', platz: 'treff', tut: 'schläft auf der Bank' }] },
  { id: 'probestadt-stumm', name: 'Mann ohne Merkmal', look: { hemd: '#9AA0A6' }, tag: [{ von: '05:30', ort: 'baumplatz', tut: 'schläft im Stehen' }] },
  { id: 'probestadt-wach', name: 'Frau mit Fernglas', look: { hemd: '#3F8EF5' }, tag: [{ von: '05:30', ort: 'rondell', tut: 'sieht sich alles genau an' }] }] });
// hinter dem Rücken: Die Figur hat die Gruppe nicht im Blick (wie bei einer, die weggeht oder von einem anderen im Gespräch gehalten wird)
const hinterruecks = (S, id) => { const k = S.k(); k.f = REG.figuren.get(id); k.nahe = () => null; const vorher = S.T.e.sats; greife(k, k.f); return { d: Object.keys(S.s.tasche).filter(d => !['handtuch', 'zimmerkarte'].includes(d)), sats: S.T.e.sats - vorher, zt: k.zt }; };
const gesammelt = (S, e) => !!S.s.alben['einbruch-finger']?.[E(e)];
const griff = S => S.waehle(/In die Tasche greifen/);

test('Nur hinter dem Rücken: Wer hersieht, dem greift keiner in die Tasche; wer schläft, sieht nichts. Micha hat ruhige Hände, Viktor nicht', () => {
  const p = (team, zeit) => { const S = spiel({ team, zeit }); S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); const k = S.k(); k.f = REG.figuren.get('einbruch-dombrowski'); k.tut = S.wo('einbruch-dombrowski').tut; return { S, A: aussicht(k, k.f) }; };
  const wach = p(['micha'], '10:30'); assert.ok(wach.A.blick, 'im Gespräch sieht er einen an'); assert.ok(!wach.S.opt(/sieht nicht her/));
  assert.match(wach.S.waehle(/In die Tasche greifen: sieht her/).text, /hinter dem Rücken: wenn einer schläft, weggeht oder von einem anderen von euch im Gespräch gehalten wird/); assert.equal(wach.S.akte().length, 0); assert.equal(wach.S.jagd(), null);
  const micha = p(['micha'], '14:40'), viktor = p(['viktor'], '14:40');
  assert.match(micha.S.wo('einbruch-dombrowski').tut, /schläft/); assert.equal(micha.A.blick, false); assert.ok(micha.A.p > viktor.A.p + 0.4, `Micha ${micha.A.p}, Viktor ${viktor.A.p}`);
  assert.match(micha.S.opt(/In die Tasche greifen/).text, /sieht nicht her, sieht machbar aus/); assert.match(viktor.S.opt(/In die Tasche greifen/).text, /sieht nicht her, sehr gewagt/);
  const voll = spiel({ team: ['micha'], zeit: '14:40' }); voll.T.welt.stelle({ werte: { pegel: 70 } }); voll.T.vor(1); voll.zu_('einbruch-dombrowski'); const k = voll.k(); k.f = REG.figuren.get('einbruch-dombrowski'); assert.ok(aussicht(k, k.f).p < micha.A.p - 0.2, 'betrunken zittert die Hand');
});

test('Ungesehen: Das Stück steckt in der Tasche, steht in der Akte ohne Zeugen, und der Bestohlene vermisst es am nächsten Tag; zurückgeben bringt Finderlohn', () => {
  const S = spiel({ zeit: '14:40', team: ['micha'] }); S.p.karte = { nr: 2101, bis: 1e9, fig: 'gaeste-rentner' }; /* eine Karte ist schon geliehen: Dann zieht man keine zweite */ S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski');
  const b = griff(S); assert.match(b.text, /Micha greift zu, ruhig wie beim Löten/);
  const z = S.p.zug['einbruch-dombrowski']; assert.ok(z && S.s.tasche[z.d] === 1, 'gezogen und eingesteckt'); assert.ok(REG.dinge.get(z.d).tags.includes('diebesgut'));
  assert.equal(S.akte().at(-1).zeuge, null); assert.match(S.akte().at(-1).was, /Herr Dombrowski: .* aus der Tasche gezogen/); assert.equal(S.jagd(), null); assert.ok(gesammelt(S, 'griff')); assert.equal(S.s.zaehler[E('griff')], 1);
  S.morgen('10:30'); S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski');
  const sats = S.T.e.sats; assert.match(S.waehle(/zurückgeben: „Das lag am Boden\.“/).text, /Finderlohn/); assert.ok(S.T.e.sats > sats); assert.equal(S.p.zug['einbruch-dombrowski'], undefined); assert.ok(!S.s.tasche[z.d]); assert.ok(gesammelt(S, 'zurueck'));
  assert.equal(S.s.merk['einbruch-dombrowski'].ehrlich, 1, 'er merkt sich den ehrlichen Finder');
});

test('Bemerkt: „Haltet den Dieb!“, Zeuge, Jagd, schlechter Ruf, und er hält ab jetzt die Tasche fest', () => {
  const S = spiel({ rng: () => 0.99, team: ['viktor'], zeit: '14:40' }); S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski');
  griff(S); assert.match(S.gesagt, /Viktor hat geatmet.*Haltet den Dieb/);
  assert.ok(S.akte().at(-1).zeuge); assert.match(S.akte().at(-1).was, /beim Griff in die Tasche erwischt/); assert.ok(S.jagd(), 'einer rennt los'); assert.equal(S.s.ruf.personal, -3);
  assert.equal(S.s.merk['einbruch-dombrowski'].dieb, S.T.welt.lage.tag); assert.ok(!Object.keys(S.s.tasche).some(d => d.startsWith('einbruch-')), 'nichts gezogen');
  const k = S.k(); k.f = REG.figuren.get('einbruch-dombrowski'); k.nahe = () => null; assert.ok(aussicht(k, k.f).p < 0.2, 'heute hält er die Tasche fest');
});

test('Was man zieht, hängt an der Art der Figur; an der Familie beißt man sich die Zähne aus; Kinder sind tabu', () => {
  const zieh = (id, zeit = '11:00') => { const S = spiel({ zeit, team: ['micha'] }); return { S, ...hinterruecks(S, id) }; };
  const putz = zieh('gaeste-putzkolonne', '09:00'); assert.deepEqual(putz.d, [E('etagenkarte')]); assert.equal(putz.S.p.etage.w, 3, 'gilt im Flügel, in dem man sie zog');
  const kellner = zieh('gaeste-kellner', '08:00'); assert.ok(kellner.sats >= 40 && !kellner.d.length, 'Trinkgeld'); assert.ok(gesammelt(kellner.S, 'personal'));
  assert.ok([E('funk'), E('pfeife')].includes(zieh('gaeste-security', '10:00').d[0]));
  const eng = zieh('gaeste-englaender', '13:00').d; assert.ok([E('wettschein'), 'dosenbier', E('fremdkarte')].includes(eng[0]), `Engländer: ${eng}`);
  const rent = zieh('gaeste-rentner-3', '15:00').d; assert.ok([E('bonbons'), E('brille'), E('fremdkarte')].includes(rent[0]), `Rentner: ${rent}`);
  assert.match(zieh('entdecken-tigre').zt, /Keine Taschen/);
  // die eigene Familie: im Gespräch, sie sieht her, und es bleibt beim Versuch
  const H = spiel({ team: ['micha'], zeit: '11:00' }); H.zu_('familie-hildegard'); H.sprich('familie-hildegard'); assert.match(griff(H).text, /Sie hält sie fest/); assert.equal(H.akte().length, 0); assert.equal(H.jagd(), null);
  const J = spiel({ team: ['micha'], zeit: '13:00' }); J.zu_('familie-joerg'); J.sprich('familie-joerg'); assert.match(griff(J).text, /Aus der Apotheke/); assert.equal(J.s.tasche[E('kugelschreiber')], 1);
  // Kinder
  const E_ = spiel({ team: ['micha'], zeit: '11:00' }); E_.zu_('entdecken-emil'); E_.sprich('entdecken-emil'); assert.ok(!E_.opt(/In die Tasche greifen/), 'bei Emil steht es gar nicht da');
  assert.match(hinterruecks(E_, 'entdecken-emil').zt, /Einem Kind greift man nicht in die Tasche/);
});

test('Auch bei Figuren anderer Pakete und ohne Gespräch: Merkmal genügt, und mit der Zeitung geht es aus der Nähe bei jedem', () => {
  assert.ok(TAGS.includes('tourist') && TAGS.includes('gast') && TAGS.includes('personal'));
  const S = spiel({ team: ['micha'], zeit: '11:00' }); S.zu_('probestadt-tourist'); S.sprich('probestadt-tourist');
  assert.match(S.texte(), /In die Tasche greifen: sieht nicht her/, 'hängt an jeder Figur mit Merkmal'); griff(S); assert.ok(Object.keys(S.s.tasche).some(d => d.startsWith('einbruch-')));
  // ohne Merkmal: kein Gespräch, aber aus der Nähe mit der Zeitung; wer hersieht, ist nicht dran
  const N = spiel({ team: ['micha'], zeit: '11:00' }); N.T.welt.stelle({ gib: { [E('zeitung')]: 1 } });
  N.T.welt.benutze(E('zeitung')); assert.match(N.gesagt, /Keiner nah genug/);
  N.zu_('probestadt-wach'); N.T.welt.benutze(E('zeitung')); assert.match(N.gesagt, /Frau mit Fernglas: sieht her/); assert.equal(N.akte().length, 0); assert.equal(N.p?.zug?.['probestadt-wach'], undefined);
  N.zu_('probestadt-stumm'); N.T.welt.benutze(E('zeitung'));
  assert.match(N.gesagt, /Mann ohne Merkmal, aus der Nähe\. Micha greift zu/); assert.ok(N.p.zug['probestadt-stumm']); assert.equal(N.s.tasche[E('zeitung')], 1, 'die Zeitung bleibt');
  // wer mit langen Fingern noch nicht angefangen hat, liest in keinem Gespräch etwas davon; nach dem ersten Blick auf den Putzplan steht es überall
  const U = spiel({ neu: true, team: ['micha'], zeit: '11:00' }); assert.equal(U.tuer(3104), null, 'auch das Türschloss gibt es erst danach'); U.zu_('einbruch-dombrowski'); U.sprich('einbruch-dombrowski'); assert.doesNotMatch(U.texte(), /Tasche greifen|Zimmerkarte|Handtuch schielen/);
  U.geh(4, 14, 'wing-3000'); U.punkt(E('wagen-3000')); U.waehle(/Putzplan lesen/); assert.equal(U.s.flags[E('los')], true); U.zu_('einbruch-dombrowski'); U.sprich('einbruch-dombrowski'); assert.match(U.texte(), /In die Tasche greifen: sieht her.*Zimmerkarte neben ihm leihen/);
  // die Zeitung gibt es am Putzwagen und bei Micha
  const W = spiel({ team: ['christian'] }); W.punkt(E('wagen-3000')); W.waehle(/Zeitung von gestern mitnehmen/); assert.equal(W.s.tasche[E('zeitung')], 1);
});

test('Wer mit den Verfolgern im Nacken das eigene Zimmer erreicht, hat sie abgehängt und kann schlafen', () => {
  const S = spiel({ rng: () => 0.99, team: ['viktor'], zeit: '14:40' }); S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); griff(S); assert.ok(S.jagd());
  S.T.welt.versetze({ ort: '@zimmer', platz: 'balkon' }); S.folge(); assert.equal(S.jagd(), null, 'abgehängt'); assert.match(S.gesagt, /Tür zu, Kette vor/); assert.equal(S.p.drin, null, 'das eigene Zimmer ist kein Einbruch');
  const tag = S.T.welt.lage.tag; S.T.welt.tun({ wirkung: { schlafe: true } }); assert.equal(S.T.welt.lage.tag, tag + 1);
});

test('Zustecken: Diebesgut wandert in eine fremde Tasche, die Fahndung zeigt woandershin, am nächsten Tag wundert sich einer', () => {
  const S = spiel({ team: ['micha'], zeit: '13:00' }); S.T.welt.stelle({ gib: { [E('foehn')]: 1 } }); { const k = S.k(); K.wirke({ fahndung: 30 }, k); }
  const vorher = K.leibVon(S.s, 'micha').werte.fahndung; S.zu_('gaeste-englaender'); S.sprich('gaeste-englaender'); S.waehle(/Etwas zustecken/); assert.match(S.waehle(/Reiseföhn/).text, /steckt jetzt in einer fremden Tasche/);
  assert.ok(!S.s.tasche[E('foehn')]); assert.equal(S.p.unter['gaeste-englaender'].d, E('foehn')); assert.ok(K.leibVon(S.s, 'micha').werte.fahndung < vorher - 7); assert.ok(S.s.zust['fahndung-falsche-spur'] > S.T.welt.lage.ms || !REG.zustaende.has('fahndung-falsche-spur')); assert.ok(gesammelt(S, 'unter'));
  // danebengegriffen: Er hält es hoch
  const F = spiel({ team: ['viktor'], zeit: '13:00', rng: () => 0.99 }); F.T.welt.stelle({ gib: { [E('foehn')]: 1 } }); F.zu_('gaeste-englaender'); F.sprich('gaeste-englaender'); F.waehle(/Etwas zustecken/);
  assert.match(F.waehle(/Reiseföhn/).text, /Was stecken Sie mir da zu/); assert.equal(F.s.tasche[E('foehn')], 1); assert.ok(F.akte().at(-1).zeuge);
});

test('Der ganze Weg: Putzplan, Karte leihen, klonen, hinein, Zahlen lesen, Safe, hinaus, und die Beute zu Onkel Micha', () => {
  const S = spiel({ team: ['christian', 'hildegard'], sats: 500 }), hoert = () => { S.zu(); S.T.welt.heute(); const g = S.blatt.gehoert.find(x => x.id === E('ziel')); S.zu(); return g; };
  S.punkt(E('wagen-3000')); S.waehle(/Putzplan lesen/); assert.match(hoert().text, /Dombrowski aus 3104 ist unterwegs/);
  S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); S.waehle(/Zimmerkarte neben ihm leihen/);
  S.geh(4, 14, 'wing-3000'); S.punkt(E('wagen-3000')); S.waehle(/Karte klonen/);
  S.zu_('einbruch-dombrowski'); S.sprich('einbruch-dombrowski'); S.waehle(/zurücklegen/);
  S.tuer(ERSTES); S.waehle(/geklonten Karte/); assert.match(hoert().text, /Zimmer 3104: Bett, Schrank, Sideboard und Bad antippen/);
  S.punkt(E('z-schrank')); S.waehle(/Kegelpokal einstecken/); S.punkt(E('z-schrank')); S.waehle(/Safe versuchen/); S.waehle(/Rückennummer und Jahr/);
  S.punkt(E('z-bord')); S.waehle(/Reiseföhn einstecken/); S.punkt(E('z-bord')); S.waehle(/Fertig, raus hier/);
  assert.equal(S.p.drin, null); assert.match(hoert().text, /Beute aus dem Zimmer kauft Onkel Micha/);
  // Micha kauft alles mit diebesgut (Paket markt)
  const sats = S.T.e.sats; S.vor(1); S.sprich('familie-micha'); S.waehle(/Ich hätte da etwas/); S.waehle(/Kegelpokal: /); S.waehle(/Abgemacht/);
  assert.ok(S.T.e.sats > sats, 'Micha zahlt'); assert.ok(!S.s.tasche[E('pokal')]); S.vor(2); assert.ok(gesammelt(S, 'micha'), 'steht in der Sammlung „Lange Finger“');
  assert.equal(hoert(), undefined, 'das Ziel ist erfüllt'); assert.ok(Object.keys(S.s.alben['einbruch-finger']).length >= 4);
  // der Bewohner merkt es zu seiner Zeit
  S.bis('13:02'); S.vor(1); assert.equal(S.p.faelle[0].st, 1); assert.ok(S.T.welt.lage.ereignisse.includes(E('alarm-3000')));
});

test('In der Stadt: Die Figuren der Pakete stadtleute, lokale und hafen tragen eigene Merkmale. Die Wahl steht auch bei ihnen, die Beute passt zur Art, Kinder und Kinderwagen bleiben tabu', () => {
  const S = spiel({ team: ['micha'], zeit: '12:00', karte: 'stadt', x: 150, y: 200 });
  for (const id of ['stadtleute-paar', 'stadtleute-zeichner', 'lokale-wirt-01', 'hafen-matrose']) { S.zu_(id); S.sprich(id); assert.match(S.texte(), /In die Tasche greifen/, `${id}: die Wahl steht im Gespräch`); }
  for (const id of ['stadtleute-familie-wagen', 'stadtleute-baeckerjunge', 'stadtleute-zuschauer-brille', 'stadtleute-kinder']) assert.match(hinterruecks(S, id).zt, /Einem Kind greift man nicht/, `${id} ist tabu`);
  assert.ok(hinterruecks(S, 'lokale-wirt-01').sats > 0, 'der Kellner in der Stadt trägt Trinkgeld wie der im Hotel');
  assert.match(hinterruecks(S, 'hafen-polizei').zt, /Funkgerät|Trillerpfeife/, 'die Hafenpolizei trägt, was die Security trägt');
});

test('Buchmacher: Tomeu und Pep (Merkmal „wetten“) tragen Wechselgeld wie Barry (Merkmal „buchmacher“), und die Wahl steht bei allen dreien im Gespräch', () => {
  const S = spiel({ team: ['micha'], zeit: '12:00' }); S.p.karte = { nr: ERSTES, bis: 1e9, fig: null }; // eine Karte ist schon geliehen: Barrys eigene (4113) fällt als Beute aus
  for (const id of ['wetten-tomeu', 'wetten-pep', 'gaeste-barry']) {
    const def = REG.figuren.get(id); assert.ok(def, `${id} gibt es`); assert.ok(def.tags.some(t => TAGS.includes(t)), `${id}: die Wahl „In die Tasche greifen“ hängt an einem seiner Merkmale (${def.tags})`);
    const L = inDerTasche(def, S.k()); assert.match(L.text || '', /Wechselgeld/, `${id}: ${JSON.stringify(L)}`); assert.ok(L.sats >= 60 && L.sats < 200);
  }
});
