// Ibiza-Welt, Paket „laeden“: was Souvenirs können (tragen, verschenken, ins Zimmer stellen, essen, Werkzeug, bei Micha verkaufen, Nachgemachtes als echt),
// der große Laden von innen, Hildegards Eidechse von Laden zu Laden, die Sammlung, und am Ende der ganze Weg: ankommen, tun, Folge.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { WAREN, FAKES } from '../../js/ibiza/laeden/daten.js';
import { PARZELLEN, preisIn } from '../../js/ibiza/laeden/handel.js';
import { michaPreis, sorte } from '../../js/ibiza/laeden/nutzen.js';
import { SUCHE, FRAGE } from '../../js/ibiza/laeden/suche.js';
import { tarnung } from '../../js/ibiza/fahndung/stand.js';
import { spiel, D, X, H, O } from './laeden-hilfe.mjs';

const P = (key, id) => `laeden-p-${key}-${id}`, Ka = key => `laeden-k-${key}`, ZIMMER = 'wing-3000.zimmer-3102';
const trage = (S, wer, ...ids) => { for (const id of ids) { S.gib({ [id]: 1 }); K.als(S.s, wer, () => K.trage(S.s, id)); } S.T.welt.takt(16); };

test('Tragen wirkt auf Kleiderregeln und Verkleidung: Die Elefantenhose gilt als lange Hose, Weiß mit Leinen ist schick, Hut und Brille tarnen', () => {
  const S = spiel({ team: ['christian'] });
  assert.ok(!K.gilt({ traegt: { tag: 'lange-hose' } }, S.k())); trage(S, 'christian', D('hose-elefant')); assert.ok(K.gilt({ traegt: { tag: 'lange-hose' } }, S.k()), 'lange Hose an der Restauranttür');
  assert.ok(K.aktivVon(S.s, 'christian').includes('zimmer-tourist'), 'und peinlich');
  trage(S, 'christian', D('hemd-leinen'), D('hose-leinen')); S.vor(1); assert.ok(K.aktivVon(S.s, 'christian').includes('zimmer-schick'), 'schick'); assert.ok(K.gilt({ traegt: { tag: 'weiss' } }, S.k()), 'weiß für die Weiße Nacht');
  assert.equal(tarnung(S.k(), 'christian'), ''); trage(S, 'christian', D('hut-panama'), D('brille-pilot')); assert.equal(tarnung(S.k(), 'christian'), 'Hut und Sonnenbrille');
  K.aendere(S.s, 'sonne', 0, S.k()); const vor = S.s.leib.christian.werte.sonne; K.wirke({ sonne: 10 }, S.k()); assert.ok(S.s.leib.christian.werte.sonne - vor < 6, 'der Hut hält Sonne ab');
});

test('Essen, Trinken, Werkzeug: Likör macht Pegel, der Fächer kühlt und bleibt, die Melone geht mit Messer besser, der Stadtplan zeigt alle Läden', () => {
  const S = spiel({ team: ['christian'] }); S.gib({ [D('likoer')]: 1, [D('faecher')]: 1, [D('melone')]: 1, [D('stadtplan')]: 1, [D('fisch')]: 1, [D('korkenzieher')]: 1 });
  S.T.welt.benutze(D('korkenzieher')); assert.match(S.gesagt, /Schraubverschluss/); const p0 = S.s.leib.christian.werte.pegel; S.T.welt.benutze(D('likoer')); assert.ok(S.s.leib.christian.werte.pegel >= p0 + 15); assert.equal(S.hat(D('likoer')), 0);
  S.T.welt.benutze(D('korkenzieher')); assert.match(S.gesagt, /Nichts dabei, was einen Korken hätte/);
  K.wirke({ sonne: 30 }, S.k()); const s0 = S.s.leib.christian.werte.sonne; S.T.welt.benutze(D('faecher')); assert.ok(S.s.leib.christian.werte.sonne < s0); assert.equal(S.hat(D('faecher')), 1, 'bleibt');
  S.T.welt.benutze(D('melone')); assert.match(S.gesagt, /Ohne Messer/); S.gib({ [D('melone')]: 1, [D('messer')]: 1 }); S.T.welt.benutze(D('melone')); assert.match(S.gesagt, /Mit dem Taschenmesser in Spalten/);
  assert.ok(!S.s.kennt.includes(O('17'))); S.T.welt.benutze(D('stadtplan')); for (const L of PARZELLEN) assert.ok(S.s.kennt.includes(L.ort), `${L.ort} steht auf dem Plan`);
  S.T.welt.benutze(D('fisch')); assert.match(S.gesagt, /Drei Katzen, zwei Möwen/); assert.equal(S.s.zaehler['laeden-gefuettert'], 1);
  for (const t of ['faecher', 'feuer', 'messer', 'fernglas']) assert.ok(Object.values(WAREN).some(w => w.tags.includes(t)), `Merkmal ${t} für andere Pakete`);
});

test('Verschenken: Jeder reagiert auf seine Art, mancher ist beleidigt, und am nächsten Tag hört man es noch einmal', () => {
  const schenk = (wer, ding, zeit = '13:00') => { const S = spiel({ ort: 'pool-palace', zeit, team: ['christian'].includes(wer.slice(8)) ? ['micha'] : ['christian'] }); S.gib({ [ding]: 1 }); S.sprich(wer); S.waehle(/aus der Stadt mitgebracht/); const name = K.REG.dinge.get(ding).name; S.waehle(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`)); return S; };
  const Hg = schenk('familie-hildegard', D('mandeln'), '09:00'); assert.match(Hg.blatt.text, /Das wäre doch nicht nötig gewesen/); assert.equal(Hg.s.ruf.familie, 3); assert.equal(Hg.hat(D('mandeln')), 0); assert.equal(Hg.merk('familie-hildegard')['laeden-gut'], 1); assert.equal(Hg.merk('familie-hildegard').geschenk, 1);
  const Hs = schenk('familie-hildegard', D('hut-pirat'), '09:00'); assert.match(Hs.blatt.text, /Das staubt nur ein/); assert.equal(Hs.s.ruf.familie, -2, 'beleidigt'); assert.equal(Hs.s.zaehler['laeden-beleidigt'], 1);
  assert.match(schenk('familie-hildegard', D('uhr-fake'), '09:00').blatt.text, /nicht echt\. Hast du dafür Geld bezahlt/); assert.match(schenk('familie-hildegard', D('likoer'), '09:00').blatt.text, /Ich trinke nicht/);
  assert.match(schenk('familie-viktor', D('uhr-fake')).blatt.text, /Hehlerei in Tateinheit/); assert.match(schenk('familie-viktor', D('likoer')).blatt.text, /Unter Vorbehalt der Qualität/);
  const C = spiel({ ort: 'pool-palace', zeit: '13:00', team: ['micha'] }); C.gib({ [D('bild-abstrakt')]: 1, [D('hemd-batik')]: 1 }); C.sprich('familie-christian'); C.waehle(/mitgebracht/); assert.match(C.waehle(/^Gemälde/).text, /Wertspeicher.*Plus 70 Prozent/); assert.equal(C.s.ruf.familie, 4, 'Teures zählt mehr');
  C.sprich('familie-christian'); C.waehle(/mitgebracht/); assert.match(C.waehle(/^Batikhemd/).text, /Ich habe ein Hemd/); assert.equal(C.s.ruf.familie, 2);
  assert.match(schenk('familie-micha', D('messer')).blatt.text, /aufschrauben/); assert.match(schenk('familie-micha', D('armreif')).blatt.text, /Hat das einen Anschluss/);
  // Ramona rechnet nach: zu teuer gekauft
  const R = spiel({ ort: O('18'), team: ['christian'] }); R.kaufe(Ka('18'), P('18', 'hut-stroh')); R.geh('pool-palace'); R.bis('13:00'); R.sprich('familie-ramona'); R.waehle(/mitgebracht/);
  assert.match(R.waehle(/^Strohhut/).text, new RegExp(`Was hast du bezahlt\\? ${preisIn(PARZELLEN.find(q => q.nr === '18'), 'hut-stroh')}\\? Bei .* kostet das \\d+`));
  assert.match(schenk('familie-ramona', D('tasche-fake')).blatt.text, /Die Naht ist schief/);
  assert.match(schenk('familie-maita', D('esel')).blatt.text, /Wie originell/); assert.match(schenk('familie-maita', D('ring-tuerkis')).blatt.text, /wie aufmerksam/); assert.match(schenk('familie-joerg', D('bild-hafen')).blatt.text, /In der Apotheke hängt ein größeres/);
  const St = schenk('familie-stefan', D('flao'), '09:00'); assert.match(St.blatt.text, /zwei Sätze mehr/); const Mo = schenk('familie-moshe', D('kristall'), '11:00'); assert.match(Mo.blatt.text, /Anker für Erfolg|Gold-Paket/);
  // am nächsten Tag: Sie sagt es von selbst
  // (eine Welt nach der anderen: Die Uhr der Tests ist für alle Welten dieselbe)
  const hoere = (S, id) => { const l = []; for (let i = 0; i < 4; i++) { S.zuFigur(id); S.echt(1200); l.push(...S.T.welt.blasen.map(b => b.text)); const q = S.wo(id); S.stell(Math.floor(q.x) + 12, Math.floor(q.y), q.karte); S.echt(600); } return l.join(' | '); };
  const Hs2 = schenk('familie-hildegard', D('hut-pirat'), '09:00'); Hs2.morgen('09:00'); assert.match(hoere(Hs2, 'familie-hildegard'), /dem Zimmermädchen geschenkt|bringst du einfach nichts mit/);
  const Hg2 = schenk('familie-hildegard', D('mandeln'), '09:00'); Hg2.morgen('09:00'); assert.match(hoere(Hg2, 'familie-hildegard'), /Nachttisch|allen gezeigt/);
  for (const id of Object.keys(WAREN)) assert.ok(['fake', 'alkohol', 'kunst', 'schmuck', 'werkzeug', 'leder', 'kleidung', 'albern', 'essen', 'deko'].includes(sorte(D(id))), id);
});

test('Ins Zimmer stellen: Das Regal am Fenster nimmt acht Stück; am nächsten Morgen wirkt es (Laune, Traumfänger, Windspiel), und man kann wieder einpacken', () => {
  const S = spiel({ ort: ZIMMER, platz: 'bett', team: ['christian'] }); S.stell(3, 22, 'wing-3000'); S.gib({ [D('traumfaenger')]: 1, [D('windspiel')]: 1, [D('esel')]: 1, [D('mandeln')]: 1 });
  assert.match(S.punkt('laeden-regal').text, /leeres Regal am Fenster/); assert.ok(!S.opt(/Gebrannte Mandeln hinstellen/), 'Essen stellt man nicht hin');
  assert.match(S.waehle(/Traumfänger hinstellen/).text, /steht/); for (const n of [/Windspiel/, /Strohesel/]) { S.punkt('laeden-regal'); S.waehle(n); }
  assert.deepEqual(S.p.regal, { [D('traumfaenger')]: 1, [D('windspiel')]: 1, [D('esel')]: 1 }); assert.equal(S.hat(D('esel')), 0); assert.match(S.punkt('laeden-regal').text, /Auf dem Regal am Fenster: Traumfänger, Windspiel aus Muscheln, Strohesel/);
  S.zu(); const buch = S.s.buch.length; S.morgen('08:00'); assert.match(S.s.buch.slice(buch).map(b => b.text).join(' '), /fällt der Blick zuerst aufs Regal/); assert.match(S.gesagt, /Das Windspiel hat die ganze Nacht geklimpert/);
  const leer = spiel({ ort: ZIMMER, team: ['christian'] }); leer.morgen('08:00'); assert.ok(S.s.werte.laune > leer.s.werte.laune, `Laune mit Regal ${S.s.werte.laune}, ohne ${leer.s.werte.laune}`);
  S.stell(3, 22, 'wing-3000'); S.punkt('laeden-regal'); assert.match(S.waehle(/Alles wieder einpacken/).text, /wieder in der Tasche/); assert.equal(S.hat(D('esel')), 1); assert.deepEqual(S.p.regal, {});
  const voll = spiel({ ort: ZIMMER, team: ['christian'] }); voll.stell(3, 22, 'wing-3000'); voll.gib({ [D('magnet')]: 9 }); for (let i = 0; i < 8; i++) { voll.punkt('laeden-regal'); voll.waehle(/Eidechsen-Magnet hinstellen/); } voll.punkt('laeden-regal'); assert.match(voll.waehle(/Eidechsen-Magnet hinstellen/).text, /Das Regal ist voll/); assert.equal(voll.hat(D('magnet')), 1);
  assert.deepEqual(K.cleanStand(JSON.parse(JSON.stringify(voll.s))).pakete.laeden.regal, { [D('magnet')]: 8 }, 'übersteht Speichern und Laden');
});

test('Micha: Preis dort gegen Preis hier. Likör und Nachgemachtes bringen im Hotel mehr, der Rest ist Lehrgeld; es steht in seinem Kassenbuch', () => {
  const S = spiel({ ort: O('10'), team: ['christian'] }), L10 = PARZELLEN.find(q => q.nr === '10'); S.kaufe(Ka('10'), P('10', 'likoer')); S.gib({ [D('uhr-fake')]: 1, [D('esel')]: 1, [X('hut-stroh')]: 1 }); S.p.bezahlt[D('esel')] = 500;
  S.geh('pool-palace'); S.bis('13:00'); S.sprich('familie-micha'); S.waehle(/Souvenirs aus der Stadt, mit Bon/);
  assert.ok(!S.opt(/ohne Bon/), 'Geklautes läuft über sein eigenes Geschäft'); const lik = michaPreis(S.k(), D('likoer')), esel = michaPreis(S.k(), D('esel')), uhr = michaPreis(S.k(), D('uhr-fake'));
  assert.ok(S.opt(new RegExp(`Kräuterlikör der Insel: ${lik} Sats \\(bezahlt: ${preisIn(L10, 'likoer')}\\)`)), S.texte()); assert.ok(esel < 500 && uhr > WAREN['uhr-fake'].p * 0.8, `Esel ${esel}, Uhr ${uhr}`);
  let vor = S.sats; assert.match(S.waehle(/^Strohesel/).text, /Micha nennt das Lehrgeld/); assert.equal(S.sats - vor, esel); assert.equal(S.hat(D('esel')), 0);
  const hitze = S.s.pakete.markt.hitze; vor = S.sats; assert.match(S.waehle(/^Uhr/).text, /geht am Pool als echt weg/); assert.equal(S.sats - vor, uhr); assert.ok(S.s.pakete.markt.hitze > hitze + 5, 'das Haus schaut genauer hin');
  assert.ok(S.s.pakete.markt.buch.some(b => /aus der Stadt/.test(b.text) && b.sats === uhr), 'Kassenbuch'); assert.equal(S.s.zaehler['laeden-an-micha'], 2); assert.ok(S.s.pakete.markt.gesamt >= esel + uhr);
  // an manchen Tagen lohnt der Likör (Nachfrage wechselt täglich): über zwei Wochen mindestens einmal Rendite
  let rendite = 0; for (let i = 0; i < 14; i++) { if (michaPreis(S.k(), D('likoer')) > preisIn(L10, 'likoer')) rendite++; S.morgen('13:00'); } assert.ok(rendite >= 2, `Likör mit Gewinn an ${rendite} von 14 Tagen`);
  // Zertifikat und Aufkleber heben den Preis
  const Z = spiel({ team: ['christian'] }); Z.gib({ [D('bild-hafen')]: 1, [D('schneekugel')]: 1, [D('aufkleber')]: 1 }); const b0 = michaPreis(Z.k(), D('bild-hafen')), k0 = michaPreis(Z.k(), D('schneekugel')); Z.p.zert[D('bild-hafen')] = 1; assert.ok(michaPreis(Z.k(), D('bild-hafen')) >= b0 * 1.5);
  Z.T.welt.benutze(D('aufkleber')); assert.match(Z.gesagt, /Aufkleber drauf\. Jetzt ist es Handarbeit von der Insel/); assert.ok(michaPreis(Z.k(), D('schneekugel')) > k0); assert.equal(Z.hat(D('aufkleber')), 1); assert.equal(Z.s.zaehler['laeden-geklebt'], 1);
  // Micha spielt selbst mit: am Regal im Zimmer
  const M = spiel({ ort: ZIMMER, team: ['micha'] }); M.stell(3, 22, 'wing-3000'); M.gib({ [D('likoer')]: 1 }); M.punkt('laeden-regal'); M.waehle(/Micha macht den Rest zu Geld/); vor = M.sats; M.waehle(/^Kräuterlikör/); assert.ok(M.sats > vor);
});

test('Nachgemachtes am Pool als echt verkaufen: Es bringt das Vierfache, fliegt am nächsten Tag auf (Ruf, Akte mit Zeuge), und nach zweimal kauft keiner mehr', () => {
  const S = spiel({ ort: 'pool-palace', zeit: '13:00', team: ['christian'], rng: () => 0.01 }); S.gib({ [D('uhr-fake')]: 3 }); const E = 'gaeste-englaender';
  S.sprich(`${E}#0`); S.waehle(/Echte Ware\. Fast geschenkt/); assert.match(S.blatt.text, /Is it real, mate/); let vor = S.sats; assert.match(S.waehle(/^Uhr „nach Schweizer Art“: als echt/).text, /Brilliant/); assert.equal(S.sats - vor, WAREN['uhr-fake'].p * 4); assert.equal(S.hat(D('uhr-fake')), 2);
  assert.equal(S.merk(E).faul, S.tag); assert.equal(S.akte().length, 0, 'heute merkt es keiner');
  S.morgen('13:00'); const ruf = S.s.ruf.englaender || 0; S.zuFigur(`${E}#0`); S.echt(1500);
  assert.ok(S.T.welt.blasen.some(b => /Oi! You! Sie geht rückwärts/.test(b.text)), `${S.T.welt.blasen.map(b => b.text)}`); assert.ok(S.s.ruf.englaender <= ruf - 2, `Ruf bei den Engländern ${ruf} -> ${S.s.ruf.englaender}`); assert.ok(S.akte().at(-1).zeuge && /als echt verkauft/.test(S.akte().at(-1).was)); assert.ok(S.s.leib.christian.werte.fahndung >= 10, 'Fahndung'); assert.equal(S.merk(E).reingelegt, 1);
  S.sprich(`${E}#0`); S.waehle(/Echte Ware/); S.waehle(/^Uhr/); S.morgen('13:00'); S.zuFigur(`${E}#0`); S.echt(1500); assert.equal(S.merk(E).reingelegt, 2);
  S.sprich(`${E}#0`); S.waehle(/Echte Ware/); assert.ok(S.opt(/^Uhr/).aus); assert.match(S.opt(/^Uhr/).grund, /Zweimal reingefallen reicht/);
  const pech = spiel({ ort: 'pool-palace', zeit: '13:00', team: ['hildegard'], rng: () => 0.99 }); pech.gib({ [D('brille-fake')]: 1 }); pech.sprich(`${E}#0`); pech.waehle(/Echte Ware/); assert.match(pech.waehle(/^Sonnenbrille/).text, /Real ones don’t say that/); assert.equal(pech.hat(D('brille-fake')), 1); assert.equal(pech.s.ruf.englaender, -2);
  assert.equal(FAKES.length, 4); for (const id of FAKES) assert.ok(WAREN[id].tags.includes('faelschung') && WAREN[id].fake.length > 10);
});

test('Der große Laden von innen: feste Preise an den Regalen, Umkleide (anziehen, verkleiden, verstecken in der Jagd, etwas unterziehen), Hinterzimmer nur für Eingeweihte', () => {
  const S = spiel({ ort: 'stadt-laden', team: ['christian'], rng: () => 0.01 }); assert.equal(K.ORTE['stadt-laden'].name, 'Souvenir Imperio'); assert.equal(S.wo('laeden-kasse').ort, 'stadt-laden.kasse');
  S.sprich('laeden-kasse'); assert.match(S.waehle(/^Feilschen/).text, /Hier wird nicht gefeilscht/); S.sprich('laeden-kasse'); assert.match(S.waehle(/hinter der Tür/).text, /Privat/);
  S.stell(3, 6, 'stadt-laden'); assert.equal(S.punkt('laeden-regal-g1').art, 'karte'); S.zu(); const vor = S.sats; S.kaufe(Ka('g3'), P('g3', 'hose-elefant')); S.kaufe(Ka('g3'), P('g3', 'hut-stroh')); S.kaufe(Ka('g3'), P('g3', 'brille-herz')); assert.equal(vor - S.sats, 650 + 700 + 350, 'Grundpreis, keine Lage');
  // Umkleide
  S.stell(14, 4, 'stadt-laden'); S.punkt('laeden-umkleide'); assert.match(S.waehle(/Alles Neue aus der Stadt anziehen/).text, /Angezogen: .*Pluderhose mit Elefanten/); assert.equal(S.s.leib.christian.an.beine, D('hose-elefant')); assert.equal(S.s.leib.christian.an.kopf, D('hut-stroh'));
  assert.equal(tarnung(S.k(), 'christian'), 'Hut und Sonnenbrille'); S.punkt('laeden-umkleide'); assert.match(S.waehle(/Shirt vom Kleiderständer unter das eigene/).text, /Zwei Shirts übereinander/); assert.equal(S.hat(X('shirt-spruch')), 1); assert.equal(S.merk('laeden-kasse').fehlt, 1);
  const Pech = spiel({ ort: 'stadt-laden', team: ['christian'], rng: () => 0.99 }); Pech.stell(14, 4, 'stadt-laden'); Pech.punkt('laeden-umkleide'); Pech.waehle(/Shirt vom Kleiderständer/); Pech.zu(); Pech.echt(400); assert.ok(Pech.jagd(), 'Encarna ruft'); assert.ok(Pech.akte().at(-1).zeuge);
  const b = Pech.punkt('laeden-umkleide'); assert.ok(b, 'in der Jagd antippbar'); Pech.waehle(/Hinter den Vorhang/); assert.match(`${Pech.blatt?.text || ''}${Pech.gesagt}`, /Füße auf den Hocker/); assert.ok(Pech.s.zust.versteckt > Pech.T.welt.lage.ms, 'versteckt (wen die Kassiererin dabei sieht, den findet sie trotzdem)');
  Pech.morgen(); Pech.stell(19, 13, 'stadt-laden'); Pech.T.welt.sprich('laeden-kasse'); assert.match(Pech.blatt.text, /Ich habe ein Foto von dir/);
  // Hinterzimmer
  assert.ok(!K.zugang('stadt-laden.hinten', S.k()).ok); assert.match(K.zugang('stadt-laden.hinten', S.k()).grund, /Privat.*Händler mit der Decke schickt/); assert.ok(K.istDicht('stadt-laden.hinten'));
  S.T.welt.stelle({ flag: { 'laeden-hinten': true } }); assert.ok(K.zugang('stadt-laden.hinten', S.k()).ok); S.stell(20, 6, 'stadt-laden'); S.sprich('laeden-chef'); assert.match(S.waehle(/Woher kommen die Eidechsen/).text, /Aus einem Karton/);
  S.punkt('laeden-kartons'); assert.equal(S.blatt.art, 'karte'); assert.ok(!S.blatt.posten.some(p => p.id === 'laeden-p-gh-eidechse'), 'die Eidechse liegt nur für den aus, der sie sucht'); S.zu();
  assert.ok(S.kaufe('laeden-k-hinten', 'laeden-p-gh-aufkleber')); assert.ok(S.kaufe('laeden-k-hinten', 'laeden-p-gh-schale')); assert.ok(S.p.bezahlt[D('schale')] < preisIn(PARZELLEN.find(q => q.nr === '03'), 'schale') * 0.6, 'dieselbe Schale, vor dem Aufkleber');
});

test('Hildegards Eidechse: beginnt beim ersten Schritt in die Stadt, steht unter „Man hört“, führt durch fünf Läden ins Hinterzimmer; Hildegard nimmt sie', () => {
  const S = spiel({ suche: 0, ort: 'stadt.anleger', zeit: '11:00', team: ['christian'] }); S.geh('stadt.obelisk'); S.vor(1);
  assert.equal(S.s.flags['laeden-suche'], 1); assert.match(S.gesagt, /Hildegards Zettel: „Eine Eidechse aus Ton für die Fensterbank/); const hoert = () => K.REG.pakete.get('laeden').gehoert(S.k());
  assert.equal(hoert().length, 1); assert.equal(hoert()[0].ort, O('01')); assert.match(hoert()[0].text, /Trini/);
  S.T.welt.heute(); assert.ok(S.blatt.gehoert.some(g => g.id === 'laeden-suche' && /Trini/.test(g.text)), 'steht unter „Man hört“'); S.zu();
  for (const [n, fig, zeit] of [[1, H('01'), '11:00'], [2, H('03'), '11:20'], [3, H('13'), '11:40']]) {
    S.bis(zeit); S.sprich(H('04')); assert.ok(!S.opt(/Für Hildegard/), 'woanders fragt man nicht danach'); S.sprich(fig); assert.ok(S.waehle(/Für Hildegard: eine Eidechse aus Ton/).text.includes(SUCHE[n].antwort)); assert.equal(S.s.flags['laeden-suche'], n + 1); assert.equal(S.s.flags['ziel-ort'], SUCHE[n + 1].ort, 'Wegweiser'); assert.equal(hoert()[0].ort, SUCHE[n + 1].ort);
  }
  assert.equal(hoert()[0].jetzt, false, 'der Hippiemarkt ist abends'); assert.equal(hoert()[0].wann, 'ab 19 Uhr'); S.geh('stadt.hippiemarkt'); assert.match(S.punkt('laeden-stand-h7').text, /Aufgebaut ist von 19:00 bis 00:30/);
  S.bis('19:30'); S.geh('stadt.hippiemarkt'); assert.ok(hoert()[0].jetzt); S.punkt('laeden-stand-h7'); assert.match(S.waehle(/Für Hildegard/).text, /so groß wie ein Schäferhund/); S.kaufe(Ka('h7'), P('h7', 'eidechse-riesig')); assert.equal(S.hat(D('eidechse-riesig')), 1, 'die fast richtige kann man auch kaufen');
  S.sprich(H('15')); assert.match(S.waehle(/Für Hildegard/).text, /Ohrringe.*Sag an der Kasse, du kommst wegen der Eidechse/); assert.equal(S.s.flags['laeden-suche'], 6); assert.equal(hoert()[0].ort, 'stadt-laden');
  S.geh('stadt-laden'); assert.ok(!K.zugang('stadt-laden.hinten', S.k()).ok); S.sprich('laeden-kasse'); assert.match(S.waehle(/Für Hildegard/).text, /Wegen DER Eidechse.*Hinten summt eine Tür/); assert.equal(S.s.flags['laeden-hinten'], true);
  S.stell(19, 6, 'stadt-laden'); S.punkt('laeden-kartons'); assert.ok(S.blatt.posten.some(p => p.id === 'laeden-p-gh-eidechse' && !p.aus)); S.zu(); assert.ok(S.kaufe('laeden-k-hinten', 'laeden-p-gh-eidechse'));
  assert.equal(S.hat(D('eidechse-recht')), 1); assert.equal(S.s.flags['laeden-suche'], 7); assert.match(hoert()[0].text, /muss nur noch zu Hildegard/); assert.ok(K.ORTE[hoert()[0].ort], 'führt zu ihr');
  // zurück im Hotel: Hildegard bekommt sie
  S.geh('la-sal'); S.bis('08:00'); S.sprich('familie-hildegard'); S.waehle(/aus der Stadt mitgebracht/); const sats = S.sats, rufVor = S.s.ruf.familie || 0; assert.match(S.waehle(/^Die richtige Eidechse/).text, /Die ist richtig\. So eine hatte ich schon mal, 1987/);
  assert.equal(S.s.flags['laeden-suche'], 8); assert.equal(S.sats - sats, 1500); assert.equal(S.s.ruf.familie, rufVor + 6); assert.equal(S.hat(D('eidechse-recht')), 0); assert.equal(hoert().length, 0); assert.equal(S.merk('familie-hildegard').eidechse, 1);
  // mit Hildegard in der Gruppe: Sie redet mit und nimmt sie gleich
  const Mit = spiel({ suche: 0, ort: O('01'), team: ['hildegard', 'christian'] }); Mit.vor(1); assert.equal(Mit.s.flags['laeden-suche'], 1); Mit.sprich(H('01')); assert.match(Mit.waehle(/Für Hildegard/).text, /Hildegard: „Plastik\. Die schmilzt mir auf der Fensterbank\.“/);
  Mit.T.welt.stelle({ flag: { 'laeden-suche': 6, 'laeden-hinten': true } }); Mit.stell(19, 6, 'stadt-laden'); Mit.T.welt.oeffneKarte('laeden-k-hinten'); Mit.T.welt.bestelle('laeden-p-gh-eidechse'); for (let i = 0; i < 6 && Mit.blatt?.art !== 'rede'; i++) Mit.T.vor(1); assert.match(Mit.blatt.text, /Die ist richtig\. So eine hatte ich schon mal, 1987/); assert.equal(Mit.s.flags['laeden-suche'], 8); assert.equal(Mit.s.zaehler['laeden-suche-fertig'], 1); assert.equal(Mit.hat(D('eidechse-recht')), 0);
  // oder sie schickt einen selbst los
  const Auf = spiel({ suche: 0, ort: 'la-sal', zeit: '08:00', team: ['christian'] }); Auf.sprich('familie-hildegard'); assert.match(Auf.waehle(/etwas aus der Stadt mitbringen/).text, /Eine Eidechse aus Ton.*lass dich nicht übers Ohr hauen/); assert.equal(Auf.s.flags['laeden-suche'], 1);
});

test('Sammlung „Souvenirs“: jeder Kauf und jeder Griff zählt; acht bringen Sats, zwanzig den Kennerpreis, alle die Goldene Eidechse', () => {
  const S = spiel({ ort: O('01'), team: ['christian'] }), Sa = K.REG.sammlungen.get('laeden-souvenirs'), L = PARZELLEN.find(q => q.nr === '01'); assert.equal(Sa.eintraege.length, Object.keys(WAREN).length - 1); assert.ok(Sa.eintraege.length >= 60);
  let vor = S.sats; const ids = Sa.eintraege.map(e => e.id); for (const id of ids.slice(0, 8)) K.wirke({ sammle: { 'laeden-souvenirs': id } }, S.k()); assert.equal(S.sats - vor, 400);
  for (const id of ids.slice(8, 20)) K.wirke({ sammle: { 'laeden-souvenirs': id } }, S.k()); assert.equal(S.s.flags['laeden-kenner'], true); vor = S.sats; S.kaufe(Ka('01'), P('01', 'esel')); assert.equal(vor - S.sats, Math.round(preisIn(L, 'esel') * 0.95 / 10) * 10, 'fünf Prozent für Kenner');
  for (const id of ids.slice(20)) K.wirke({ sammle: { 'laeden-souvenirs': id } }, S.k()); assert.equal(S.hat('laeden-pokal'), 1); assert.ok(K.REG.dinge.get('laeden-pokal').zimmer);
});

test('Der ganze Weg: im Hotel beauftragt, in der Stadt angekommen, gefeilscht, gekauft, angezogen, eins geklaut, zurück im Hotel: eins ins Zimmer, eins an Micha, eins verschenkt; am Morgen danach wirkt es', () => {
  const S = spiel({ suche: 0, ort: 'la-sal', zeit: '08:00', team: ['christian'], rng: () => 0.01 });
  S.sprich('familie-hildegard'); S.waehle(/etwas aus der Stadt mitbringen/); S.zu();
  // ankommen (der Bus gehört dem Paket ausflug; hier setzt die Welt die Gruppe ab)
  K.wirke({ versetze: { ort: 'stadt.anleger' } }, S.k()); S.geh('stadt.anleger'); S.bis('11:00'); assert.equal(S.k().karte, 'stadt'); assert.ok(K.gilt({ raum: 'stadt', draussen: true }, S.k()));
  // Hüte: feilschen und kaufen, gleich aufsetzen
  S.sprich(H('06')); S.waehle(/^Feilschen/); S.waehle(/^Weggehen/); const vor = S.sats; assert.ok(S.kaufe(Ka('06'), P('06', 'hut-panama'))); assert.ok(vor - S.sats < preisIn(PARZELLEN.find(q => q.nr === '06'), 'hut-panama'));
  S.T.welt.benutze(D('hut-panama')); assert.equal(S.s.leib.christian.an.kopf, D('hut-panama')); assert.ok(K.gilt({ traegt: { tag: 'sonnenschutz' } }, S.k()));
  // Likör mit Bon, eine Schneekugel fürs Zimmer, Mandeln für Hildegard, ein Magnet ohne Bon
  assert.ok(S.kaufe(Ka('10'), P('10', 'likoer'))); assert.ok(S.kaufe(Ka('10'), P('10', 'mandeln'))); assert.ok(S.kaufe(Ka('01'), P('01', 'schneekugel')));
  S.geh(O('08')); S.punkt('laeden-auslage-08'); S.waehle(/Eidechsen-Magnet einstecken/); assert.equal(S.hat(X('magnet')), 1); assert.equal(S.akte().length, 1);
  assert.equal(Object.keys(S.s.alben['laeden-souvenirs']).length, 5);
  // zurück ins Hotel
  K.wirke({ versetze: { ort: 'pool-palace' } }, S.k()); S.geh('pool-palace'); S.bis('13:00'); assert.equal(S.k().karte, 'out');
  S.sprich('familie-micha'); S.waehle(/Souvenirs aus der Stadt, mit Bon/); const v2 = S.sats; S.waehle(/^Kräuterlikör/); assert.ok(S.sats > v2); S.zu();
  S.sprich('familie-micha'); assert.ok(S.opt(/Ich hätte da etwas/), 'das Geklaute nimmt Micha über sein eigenes Geschäft (Paket markt)'); S.waehle(/Ich hätte da etwas/); assert.ok(S.opt(/Eidechsen-Magnet \(ohne Bon\)/), S.texte()); S.zu();
  S.geh('la-sal'); S.bis('19:00'); S.sprich('familie-hildegard'); S.waehle(/aus der Stadt mitgebracht/); const rufVor = S.s.ruf.familie || 0; S.waehle(/^Gebrannte Mandeln/); assert.equal(S.s.ruf.familie, rufVor + 3);
  S.stell(3, 22, 'wing-3000'); S.punkt('laeden-regal'); S.waehle(/Schneekugel mit Dalt Vila hinstellen/); assert.equal(S.p.regal[D('schneekugel')], 1);
  const buch = S.s.buch.length; S.morgen('09:00'); assert.match(S.s.buch.slice(buch).map(b => b.text).join(' '), /aufs Regal/); assert.equal(S.s.flags['laeden-suche'], 1, 'die Eidechse steht noch aus'); assert.equal(K.REG.pakete.get('laeden').gehoert(S.k())[0].ort, O('01'));
  const neu = K.cleanStand(JSON.parse(JSON.stringify(S.s))); assert.deepEqual(neu.pakete.laeden.regal, S.p.regal); assert.equal(neu.tasche[X('magnet')], 1); assert.equal(neu.leib.christian.an.kopf, D('hut-panama'));
});

// ---------- Abnahme auf dem zusammengeführten Stand ----------
test('Souvenirs der anderen Pakete (Rose, Flasche von der Insel, Kanonenkugel) lassen sich verschenken und ins Regal stellen, wie es an ihnen steht; Micha und die Aufkleber bleiben bei der Ware aus den Läden', () => {
  for (const id of ['stadtleute-rose', 'nachtleben-flasche', 'altstadt-kugel', 'stadtleute-karikatur']) { const Dg = K.REG.dinge.get(id); assert.ok(Dg?.tags.includes('souvenir') && !Dg.platz, `${id} gibt es als Souvenir`); }
  assert.match(K.REG.dinge.get('nachtleben-flasche').text, /Verschenken oder Hinstellen/); assert.match(K.REG.dinge.get('stadtleute-rose').text, /Hildegard und Ramona freuen sich/);
  // verschenken
  const S = spiel({ ort: 'pool-palace', zeit: '09:00', team: ['christian'] }); S.gib({ 'stadtleute-rose': 1, 'nachtleben-flasche': 1, 'stadtleute-karikatur': 1 });
  S.sprich('familie-hildegard'); S.waehle(/aus der Stadt mitgebracht/); assert.ok(S.opt(/^Rose/) && S.opt(/^Flasche von der Insel/), S.texte()); assert.ok(!S.opt(/^Karikatur/), 'die Karikatur hat bei Hildegard ihre eigene Zeile (Paket stadtleute)');
  assert.match(S.waehle(/^Flasche von der Insel/).text, /Ich trinke nicht/); assert.equal(S.hat('nachtleben-flasche'), 0);
  S.sprich('familie-hildegard'); S.waehle(/aus der Stadt mitgebracht/); assert.match(S.waehle(/^Rose/).text, /nicht nötig gewesen/); assert.equal(S.hat('stadtleute-rose'), 0); assert.equal(S.merk('familie-hildegard').geschenk, 2);
  // Micha kauft nur, was einen Bon aus den Läden hat; die Rolle Aufkleber klebt nur auf Ladenware
  const M = spiel({ ort: 'pool-palace', zeit: '13:00', team: ['christian'] }); M.gib({ 'altstadt-kugel': 1, [D('aufkleber')]: 1 }); M.sprich('familie-micha'); assert.ok(M.opt(/Souvenirs aus der Stadt, mit Bon/), 'die Rolle hat einen Bon'); M.waehle(/Souvenirs aus der Stadt, mit Bon/); assert.ok(!M.opt(/Kanonenkugel/), M.texte()); M.zu();
  M.T.welt.benutze(D('aufkleber')); assert.match(M.gesagt, /Nichts in der Tasche, das noch einen Aufkleber verträgt/);
  // Regal im Zimmer
  const R = spiel({ ort: ZIMMER, platz: 'bett', team: ['christian'] }); R.stell(3, 22, 'wing-3000'); R.gib({ 'altstadt-kugel': 1, 'nachtleben-flasche': 1, [D('likoer')]: 1 });
  R.punkt('laeden-regal'); assert.ok(!R.opt(/Kräuterlikör der Insel hinstellen/), 'der eigene Likör bleibt zum Trinken'); assert.match(R.waehle(/Kanonenkugel hinstellen/).text, /steht/); R.punkt('laeden-regal'); R.waehle(/Flasche von der Insel hinstellen/);
  assert.match(R.punkt('laeden-regal').text, /Kanonenkugel, Flasche von der Insel/); assert.equal(R.hat('altstadt-kugel'), 0); R.morgen('08:00'); R.stell(3, 22, 'wing-3000'); R.punkt('laeden-regal'); R.waehle(/Alles wieder einpacken/); assert.equal(R.hat('altstadt-kugel'), 1); assert.equal(R.hat('nachtleben-flasche'), 1);
});
