// Ibiza-Welt, Paket „laeden“: Läden und Stände durch die Laufzeit. Jede Karte zu ihrer Zeit, Siesta, Feilschen (Schwachpunkt, falsches Argument, Rauswurf, jeder Rüther),
// Touristenfallen, Stehlen mit Folgen, fliegende Händler und Streife.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { WAREN, LAEDEN, STAENDE, ZEITEN, ALBERN } from '../../js/ibiza/laeden/daten.js';
import { PARZELLEN, STELLEN, GROSS, preisIn, KLAUBAR, STREIFE, FLUCHT } from '../../js/ibiza/laeden/handel.js';
import { ware as michaWare, preis as michaPreis } from '../../js/ibiza/markt/handel.js';
import { spiel, D, X, H, O, meineKarten, meineFiguren, meinePunkte } from './laeden-hilfe.mjs';

const P = (key, id) => `laeden-p-${key}-${id}`, Ka = key => `laeden-k-${key}`;
// eine Streife, wie sie das Paket stadtleute mitbringt: nur abends kurz an der Decke am Kai
K.installiere({ id: 'probestreife', figuren: [{ id: 'probestreife-streife', name: 'Streife', tags: ['security', 'polizei'], look: { hemd: '#2B3A5C', hut: 'kappe' }, tag: [{ von: '05:30', weg: true }, { von: '20:00', ort: 'stadt.laden-19' }, { von: '20:30', weg: true }] }] });

test('Bestand: zwanzig benannte Parzellen mit Händler, 5 bis 10 Stücken und Öffnungszeiten; über 60 Souvenirs, über 15 alberne; jedes Ding irgendwo zu kaufen', () => {
  assert.equal(LAEDEN.length, 20); assert.ok(STAENDE.filter(s => s.ort === 'stadt.hippiemarkt').length >= 8, 'viele Stände am Hippiemarkt');
  for (const L of PARZELLEN) {
    assert.equal(K.ORTE[L.ort].name, L.name, `${L.ort} heißt ${L.name}`); assert.ok(!/^Laden \d+$/.test(K.ORTE[L.ort].name));
    assert.ok(L.waren.length >= 5 && L.waren.length <= 10, `${L.name}: ${L.waren.length} Stücke`); assert.ok(K.REG.figuren.get(L.fig).name === L.wer && L.wink && L.gruss.length >= 2 && L.ja && L.nein, `${L.name}: Händler mit Charakter`);
    assert.ok(K.REG.orte.get(L.ort).offen, `${L.name}: Öffnungszeiten`);
  }
  const souvenirs = [...K.REG.dinge.values()].filter(d => d.paket === 'laeden' && d.tags.includes('souvenir') && !d.tags.includes('diebesgut'));
  assert.ok(souvenirs.length >= 60, `${souvenirs.length} Souvenirs`); assert.ok(ALBERN.length >= 15, `${ALBERN.length} alberne`);
  const zuKaufen = new Set(meineKarten().flatMap(k => k.posten.map(p => p.id.replace(/^laeden-p-[a-z0-9]+-/, '').replace(/-\d$/, ''))));
  for (const id of Object.keys(WAREN)) if (!['pokal', 'eidechse-recht'].includes(id)) assert.ok(zuKaufen.has(id) || id === 'eidechse', `${id} steht auf keiner Karte`);
  // jede Art von Nutzen kommt vor
  const D_ = Object.values(WAREN); assert.ok(D_.filter(w => w.platz).length >= 20, 'tragen'); assert.ok(D_.filter(w => w.benutzen?.wirkung?.satt || w.benutzen?.wirkung?.pegel).length >= 8, 'essen und trinken'); assert.ok(D_.filter(w => w.tags.includes('werkzeug')).length >= 5, 'Werkzeug'); assert.ok(D_.filter(w => w.zimmer).length >= 4, 'wirkt im Zimmer');
  for (const t of ['lange-hose', 'schick', 'sonnenschutz', 'sonnenbrille', 'weiss']) assert.ok(D_.some(w => w.tags.includes(t)), `Kleiderregel ${t}`);
});

test('Jede der 41 Karten ist zu ihrer Zeit offen und verkauft; in der Siesta und nachts ist zu, und es steht da, wann wieder offen ist', () => {
  const ZEIT = { laden: '11:00', lang: '11:00', galerie: '12:00', markt: '09:00', decke: '12:00', hippie: '20:00', riba: '11:30', gross: '11:00' };
  let n = 0;
  for (const L of [...STELLEN, ...GROSS]) {
    const S = spiel({ ort: L.ort || 'stadt-laden', zeit: ZEIT[L.zeiten] }), id = L.waren[0], vor = S.sats;
    assert.ok(S.kaufe(L.karte, P(L.key, id)), `${L.name} um ${ZEIT[L.zeiten]}: ${S.grund}`); assert.equal(S.hat(D(id)), 1); assert.equal(vor - S.sats, preisIn(L, id), `${L.name}: Listenpreis ohne Feilschen`); assert.ok(S.gesammelt(D(id)), 'steht in der Sammlung'); assert.equal(S.p.bezahlt[D(id)], preisIn(L, id)); n++;
    if (L.zeiten !== 'gross') { S.bis('15:30'); assert.ok(!S.kaufe(L.karte, P(L.key, id)), `${L.name}: Siesta`); assert.match(S.grund, /hat zu|Offen|offen|Decke ist weg|nicht aufgebaut/, S.grund); }
    S.bis('03:00'); assert.ok(!S.kaufe(L.karte, P(L.key, id)), `${L.name}: nachts zu`);
  }
  const hinten = spiel({ ort: 'stadt-laden', zeit: '11:00' }); hinten.T.welt.stelle({ flag: { 'laeden-hinten': true } }); hinten.stell(19, 6, 'stadt-laden');
  assert.ok(hinten.kaufe('laeden-k-hinten', 'laeden-p-gh-uhr-fake-5'), hinten.grund); assert.equal(hinten.hat(D('uhr-fake')), 5); n++;
  assert.equal(n, meineKarten().length, 'jede Karte benutzt');
});

test('Touristenfallen: derselbe Magnet in fünf Läden zu fünf Preisen, am teuersten mit Blick aufs Meer; unter „Handarbeit von der Insel“ klebt ein zweiter Aufkleber', () => {
  const orte = [...STELLEN, ...GROSS].filter(L => L.waren.includes('magnet')), preise = orte.map(L => preisIn(L, 'magnet'));
  assert.ok(new Set(preise).size >= 5, `Preise ${preise}`); const teuer = orte[preise.indexOf(Math.max(...preise))]; assert.equal(teuer.ort, 'stadt.placa-riba', 'am Kiosk mit Aussicht'); assert.ok(Math.max(...preise) >= 1.8 * Math.min(...preise));
  assert.ok(preisIn(PARZELLEN.find(L => L.nr === '18'), 'hut-stroh') > preisIn(PARZELLEN.find(L => L.nr === '06'), 'hut-stroh'), 'am Hafen kostet der Hut mehr als in der Gasse');
  // Schale kaufen, mit dem Taschenmesser nachsehen, den Laden darauf ansprechen
  const S = spiel({ ort: O('03') }); S.gib({ [D('messer')]: 1 }); S.T.welt.benutze(D('messer')); assert.match(S.gesagt, /nichts, was man damit aufkratzen/); assert.ok(!S.s.flags['laeden-aufkleber']);
  assert.ok(S.kaufe(Ka('03'), P('03', 'schale'))); S.T.welt.benutze(D('messer')); assert.match(S.gesagt, /Darunter klebt ein zweiter/); assert.equal(S.s.flags['laeden-aufkleber'], true); assert.equal(S.hat(D('messer')), 1, 'das Messer bleibt');
  S.sprich(H('03')); assert.match(S.waehle(/zweiter Aufkleber/).text, /Verpackungsfirma/); const vor = S.sats; S.kaufe(Ka('03'), P('03', 'kachel')); assert.ok(vor - S.sats < preisIn(PARZELLEN.find(L => L.nr === '03'), 'kachel') * 0.7, 'ein Drittel weniger');
  S.sprich(H('03')); assert.ok(!S.opt(/zweiter Aufkleber/), 'nur einmal je Laden'); S.sprich(H('13')); assert.ok(S.opt(/zweiter Aufkleber/), 'bei Blai klebt er auch'); S.sprich(H('04')); assert.ok(!S.opt(/zweiter Aufkleber/), 'der Juwelier hat keine Schale');
});

test('Feilschen: Das richtige Argument gibt Rabatt beim Bezahlen; das falsche kostet erst nichts, dann ein Fünftel, dann fliegt man raus bis morgen', () => {
  for (const L of PARZELLEN.filter(q => ['schmeichel', 'weg', 'bar', 'fussball'].includes(q.schwach))) {
    const S = spiel({ ort: L.ort, zeit: ZEITEN[L.zeiten][0][0] === '11:00' ? '12:00' : '11:30', tag: 'so', team: ['micha'] }), wort = { schmeichel: /^Schmeicheln/, weg: /^Weggehen/, bar: /^Bar zahlen/, fussball: /^Fußball/ }[L.schwach];
    S.sprich(L.fig); S.waehle(/^Feilschen/); assert.ok(S.blatt.text.includes(L.wink), 'der Wink steht da'); assert.ok(S.waehle(wort).text.includes(L.ja), `${L.name}: ${S.blatt.text}`);
    const id = L.waren[0], vor = S.sats; assert.ok(S.kaufe(L.karte, P(L.key, id))); assert.ok(Math.abs((vor - S.sats) - preisIn(L, id) * (L.schwach === 'bar' ? 0.75 : 0.7)) <= 10, `${L.name}: bezahlt ${vor - S.sats} statt ${preisIn(L, id)}`);
    S.sprich(L.fig); assert.ok(!S.opt(/^Feilschen/), 'mehr geht heute nicht'); assert.match(S.blatt.text, /Heute ausgehandelt/);
    S.morgen(); S.geh(L.ort); const v2 = S.sats; if (S.kaufe(L.karte, P(L.key, id))) assert.equal(v2 - S.sats, preisIn(L, id), 'am nächsten Tag gilt wieder der Listenpreis (Montag: kein Schiff im Hafen)'); else assert.equal(WAREN[id].stapel, 1, `${L.name}: ${S.grund}`); // ein Bild trägt man nur einmal
  }
  // falsch, falsch, falsch
  const S = spiel({ ort: O('04'), team: ['micha'] }), L = PARZELLEN.find(q => q.nr === '04'), feil = () => { S.sprich(H('04')); S.waehle(/^Feilschen/); };
  feil(); assert.match(S.waehle(/^Schmeicheln/).text, /Falsches Argument\. Sieh genau hin: Kein Kartengerät/); let vor = S.sats; S.kaufe(Ka('04'), P('04', 'armreif')); assert.equal(vor - S.sats, preisIn(L, 'armreif'));
  feil(); assert.match(S.waehle(/^Fußball/).text, /ein Fünftel mehr/); vor = S.sats; S.kaufe(Ka('04'), P('04', 'armreif')); assert.equal(vor - S.sats, Math.round(preisIn(L, 'armreif') * 1.2 / 10) * 10, 'Nervenzuschlag'); assert.match(S.gesagt, /Rafel schlägt \d+ Sats auf/);
  feil(); assert.match(S.waehle(/^Menge/).text, /Raus\. Morgen wieder/); assert.equal(S.merk(H('04')).raus, S.tag); assert.equal(S.s.zaehler['laeden-rauswurf'], 1);
  assert.ok(!S.kaufe(Ka('04'), P('04', 'armreif'))); assert.match(S.grund, /Hausverbot/); assert.match(S.sprich(H('04')).text, /Du nicht\. Heute nicht mehr/); assert.equal(S.blatt.wahl.length, 0);
  S.morgen(); assert.match(S.sprich(H('04')).text, /Silber|Anprobieren/); assert.ok(S.opt(/^Feilschen/)); S.zu(); assert.ok(S.kaufe(Ka('04'), P('04', 'armreif')), 'am nächsten Tag vergessen'); assert.equal(S.merk(H('04')).frech, 1, 'aber er merkt es sich');
});

test('Mengenrabatt kommt beim dritten Stück; Hunger zieht nur in der letzten Stunde vor Ladenschluss; ohne Plan handeln ist ein Würfel', () => {
  const S = spiel({ ort: O('05'), team: ['micha'] }), L = PARZELLEN.find(q => q.nr === '05');
  S.sprich(H('05')); S.waehle(/^Feilschen/); assert.match(S.waehle(/^Menge/).text, /Drei Stück/); let vor = S.sats;
  S.kaufe(Ka('05'), P('05', 'guertel')); S.kaufe(Ka('05'), P('05', 'portemonnaie')); assert.equal(vor - S.sats, preisIn(L, 'guertel') + preisIn(L, 'portemonnaie'), 'zwei Stück: noch nichts'); assert.match(S.sprich(H('05')).text, /Beim dritten Stück gibt es ein Viertel zurück\. Bisher 2/);
  S.kaufe(Ka('05'), P('05', 'sandalen')); const summe = preisIn(L, 'guertel') + preisIn(L, 'portemonnaie') + preisIn(L, 'sandalen'); assert.ok(Math.abs((vor - S.sats) - summe * 0.75) <= 10, `bezahlt ${vor - S.sats} von ${summe}`); assert.match(S.gesagt, /Das dritte Stück: \d+ Sats zurück/);
  // Hunger
  const Hu = spiel({ ort: O('02'), zeit: '11:00', team: ['micha'] }); Hu.sprich(H('02')); Hu.waehle(/^Feilschen/); assert.match(Hu.waehle(/^Mittag/).text, /noch lange nicht Schluss/); assert.equal(Hu.p.feil['02'].frech, 0, 'kostet nichts');
  Hu.bis('13:20'); Hu.sprich(H('02')); Hu.waehle(/^Feilschen/); assert.match(Hu.waehle(/^Mittag/).text, /um zwei am Tisch sitzen/); assert.equal(Hu.p.feil['02'].f, 0.7);
  // Würfel
  const gut = spiel({ ort: O('10'), team: ['ramona'], rng: () => 0.01 }); gut.sprich(H('10')); gut.waehle(/^Feilschen/); assert.match(gut.waehle(/Einfach handeln/).text, /Zehn Prozent/); assert.equal(gut.p.feil['10'].f, 0.9);
  const pech = spiel({ ort: O('10'), team: ['christian'], rng: () => 0.99 }); pech.sprich(H('10')); pech.waehle(/^Feilschen/); pech.waehle(/Einfach handeln/); assert.equal(pech.p.feil['10'].frech, 1);
});

test('Jeder Rüther feilscht anders: Hildegard mit Ausdauer und Brötchen, Viktor sitzt und kennt die Rechtslage, Christian zahlt in Sats, Micha findet die Klebestelle, Ramona rechnet nach', () => {
  const feil = (team, nr, zeit = '11:30') => { const S = spiel({ ort: O(nr), zeit, team }); S.sprich(H(nr)); S.waehle(/^Feilschen/); return S; };
  // nur wer dabei ist, hat seine Zeile
  const allein = feil(['micha'], '03'); assert.ok(allein.opt(/^Micha dreht/) && !allein.opt(/^Hildegard|^Viktor|^Christian|^Ramona/), allein.texte());
  // Hildegard: fünfzehn Prozent überall, kostet zwanzig Minuten
  const Hi = feil(['hildegard'], '04'), min = Hi.min; assert.match(Hi.waehle(/^Hildegard: „Das hat früher/).text, /in Mark um.*fünfzehn Prozent/); assert.equal(Hi.p.feil['04'].f, 0.85); Hi.zu(); Hi.echt(6000); assert.ok(Hi.min - min >= 20, `das dauert: ${Hi.min - min}`);
  const Br = feil(['hildegard'], '13'); assert.ok(!Br.opt(/Brötchen/), 'ohne Brötchen keine Zeile'); Br.zu(); Br.gib({ 'liegen-broetchen': 2 }); Br.sprich(H('13')); Br.waehle(/^Feilschen/); assert.match(Br.waehle(/Brötchen/).text, /Leben gerettet.*Vierzig Prozent/); assert.equal(Br.p.feil['13'].f, 0.6); assert.equal(Br.hat('liegen-broetchen'), 1);
  const Br2 = feil(['hildegard'], '04'); Br2.zu(); Br2.gib({ 'liegen-broetchen': 1 }); Br2.sprich(H('04')); Br2.waehle(/^Feilschen/); assert.match(Br2.waehle(/Brötchen/).text, /Trocken\. Aber nett/); assert.equal(Br2.p.feil['04'].f, 0.9);
  // Viktor
  const Vs = feil(['viktor'], '06'); assert.match(Vs.waehle(/^Viktor setzt sich/).text, /Zehn Prozent, wenn der Herr woanders sitzt/); assert.equal(Vs.p.feil['06'].f, 0.9);
  const Vd = feil(['viktor'], '19', '12:00'); assert.match(Vd.waehle(/^Viktor setzt sich/).text, /keinen Hocker.*auf die Decke/); assert.equal(Vd.p.feil['19'].frech, 1); Vd.sprich(H('19')); Vd.waehle(/^Feilschen/); assert.match(Vd.waehle(/^Viktor: „Rein rechtlich/).text, /Gewerbeschein/); assert.equal(Vd.p.feil['19'].f, 0.6);
  const Vr = feil(['viktor'], '07'); assert.match(Vr.waehle(/^Viktor: „Rein rechtlich/).text, /Der Preis steigt um das Prinzip/); assert.equal(Vr.p.feil['07'].frech, 1);
  const Va = feil(['viktor'], '13'); Va.zu(); Va.T.welt.stelle({ flag: { 'laeden-aufkleber': true } }); Va.sprich(H('13')); Va.waehle(/^Feilschen/); assert.match(Va.waehle(/^Viktor: „Rein rechtlich/).text, /liest den zweiten Aufkleber vor/); assert.equal(Va.p.feil['13'].f, 0.8);
  // Christian: beim Barhändler frech, in der Galerie zahlt er mehr und bekommt ein Zertifikat, sonst Skonto
  const Cb = feil(['christian'], '10'); assert.match(Cb.waehle(/^Christian/).text, /Internetgeld/); assert.equal(Cb.p.feil['10'].frech, 1);
  const Cs = feil(['christian'], '06'); assert.match(Cs.waehle(/^Christian/).text, /Fünf Prozent Skonto/); assert.equal(Cs.p.feil['06'].f, 0.95);
  const Cg = feil(['christian'], '09', '12:00'), G9 = PARZELLEN.find(q => q.nr === '09'); assert.match(Cg.waehle(/^Christian/).text, /zehn Prozent MEHR.*Echtheitszertifikat/); let vor = Cg.sats; Cg.kaufe(Ka('09'), P('09', 'bild-hafen'));
  assert.equal(vor - Cg.sats, Math.round(preisIn(G9, 'bild-hafen') * 1.1 / 10) * 10); assert.equal(Cg.p.zert[D('bild-hafen')], 1); assert.match(Cg.gesagt, /Echtheitszertifikat/);
  // Micha
  const Mj = feil(['micha'], '04'); assert.match(Mj.waehle(/^Micha dreht/).text, /Klebestelle.*Zwanzig Prozent/); assert.equal(Mj.p.feil['04'].f, 0.8);
  const Mm = feil(['micha'], '02'); assert.match(Mm.waehle(/^Micha dreht/).text, /findet nichts/); assert.equal(Mm.p.feil['02'].f, 1); assert.equal(Mm.p.feil['02'].frech, 0);
  // Ramona: erst woanders die Preise gesehen haben
  const R = feil(['ramona'], '18'); assert.match(R.waehle(/^Ramona/).text, /Wo denn\?.*Erst woanders die Preise ansehen/); assert.equal(R.p.feil['18'].frech, 1);
  R.sprich(H('06')); R.zu(); R.sprich(H('18')); R.waehle(/^Feilschen/); const L18 = PARZELLEN.find(q => q.nr === '18'), L06 = PARZELLEN.find(q => q.nr === '06');
  assert.match(R.waehle(/^Ramona/).text, /bei Sombreros Ca n’Ombra \d+ Sats\. Hier \d+/); assert.ok(R.p.feil['18'].f < 0.85 && R.p.feil['18'].f >= 0.6, `Faktor ${R.p.feil['18'].f}`);
  assert.ok(Math.abs(R.p.feil['18'].f - Math.min(...L18.waren.filter(id => L06.waren.includes(id)).map(id => preisIn(L06, id) / preisIn(L18, id)))) < 0.02, 'gleicht an den gesehenen Preis an');
});

test('Stehlen: gelungen steckt die Beute als Diebesgut in der Tasche und Micha nimmt sie; der Händler zählt nach, beim zweiten Mal hängt alles an der Kette', () => {
  const S = spiel({ ort: O('06'), rng: () => 0.01, team: ['christian'] }), L = PARZELLEN.find(q => q.nr === '06');
  const b = S.punkt('laeden-auslage-06'); assert.match(b.text, /steht die Auslage: Strohhut mit breiter Krempe \(\d+\)/); assert.match(S.waehle(/Strohhut mit breiter Krempe einstecken/).text, /in der Tasche/);
  assert.equal(S.hat(X('hut-stroh')), 1); const Dg = K.REG.dinge.get(X('hut-stroh')); assert.ok(Dg.tags.includes('diebesgut') && Dg.tags.includes('souvenir') && Dg.hehler > 0 && Dg.platz === 'kopf', 'Beute, tragbar, mit Hehlerpreis');
  assert.equal(S.akte().at(-1).zeuge, null); assert.match(S.akte().at(-1).was, /bei Sombreros Ca n’Ombra eingesteckt/); assert.equal(S.jagd(), null); assert.equal(S.merk(H('06')).fehlt, 1); assert.ok(S.gesammelt(D('hut-stroh')), 'zählt für die Sammlung');
  assert.deepEqual(michaWare(X('hut-stroh')), ['textil', Dg.hehler]); assert.ok(michaPreis(S.k(), X('hut-stroh')) > 0, 'Micha (Paket markt) kauft es');
  assert.match(S.punkt('laeden-auslage-06').text, /zählt die Stücke jetzt jede Stunde/); const vor = S.sats; S.kaufe(Ka('06'), P('06', 'faecher')); assert.equal(vor - S.sats, Math.round(preisIn(L, 'faecher') * 1.05 / 10) * 10, 'Schwund macht alles teurer');
  S.punkt('laeden-auslage-06'); S.waehle(/Panamahut einstecken/); assert.equal(S.merk(H('06')).fehlt, 2);
  assert.match(S.punkt('laeden-auslage-06').text, /hängt an einer dünnen Kette/); assert.ok(S.opt(/Piratenhut einstecken/).aus, 'gesperrt'); assert.match(S.opt(/Piratenhut einstecken/).grund, /Kette/);
  assert.equal(KLAUBAR.length, new Set(PARZELLEN.flatMap(q => q.vorn)).size); for (const id of KLAUBAR) assert.ok(K.REG.dinge.get(X(id)).tags.includes(`markt-g-${WAREN[id].g}`));
  // zu: nichts zu holen
  const zu = spiel({ ort: O('06'), zeit: '15:30' }); zu.punkt('laeden-auslage-06'); assert.match(zu.blatt.text, /hat zu/); assert.ok(zu.opt(/einstecken/).aus);
});

test('Erwischt: „¡Ladrón!“, Zeuge, Fahndung, der Händler rennt hinterher, zwei Tage Hausverbot; wer mit der Beute am Leib vorbeiläuft, wird erkannt', () => {
  const S = spiel({ ort: O('01'), rng: () => 0.99, team: ['hildegard'] });
  S.zuFigur(H('01')); S.punkt('laeden-auslage-01'); S.waehle(/Eidechsen-Magnet einstecken/); assert.match(`${S.blatt?.text || ''}${S.gesagt}`, /¡Ladrón!/);
  assert.equal(S.hat(X('magnet')), 0); assert.ok(S.akte().at(-1).zeuge, 'gesehen'); assert.ok(S.s.leib.hildegard.werte.fahndung >= 12, `Fahndung ${S.s.leib.hildegard.werte.fahndung}`); assert.equal(S.merk(H('01')).dieb, S.tag);
  S.zu(); S.echt(400); assert.ok(S.jagd(), 'Trini rennt los'); assert.ok(S.T.welt.jagd);
  assert.ok(!S.kaufe(Ka('01'), P('01', 'magnet'))); assert.match(S.grund, /Hausverbot/);
  S.morgen(); S.T.welt.stelle({ werte: { fahndung: 0 } }); assert.match(S.sprich(H('01')).text, /Der Dieb!/); S.morgen(); S.morgen(); assert.match(S.sprich(H('01')).text, /Alles original|Schauen kostet/); assert.ok(S.punkt('laeden-auslage-01').text.includes('Kette'), 'die Kette bleibt noch');
  // geklauten Hut tragen und am Laden vorbeigehen
  const T = spiel({ ort: 'stadt.anleger', rng: () => 0.5, team: ['christian'] }); T.gib({ [X('hut-stroh')]: 1 }); K.als(T.s, 'christian', () => K.trage(T.s, X('hut-stroh')));
  const q = T.wo(H('06')); T.stell(Math.floor(q.x) + 2, Math.floor(q.y) + 1); T.echt(1200);
  assert.ok(T.akte().some(a => /Mit Geklautem an Sombreros/.test(a.was) && a.zeuge), 'erkannt'); assert.equal(T.merk(H('06')).dieb, T.tag); assert.ok(T.jagd());
});

test('Fliegende Händler: Decke von elf bis zwei und ab sechs; kommt die Streife, ist die Decke ein Bündel, der Händler sitzt woanders, und manchmal bleibt etwas liegen', () => {
  const S = spiel({ ort: O('19'), zeit: '12:00', team: ['micha'] });
  assert.equal(S.wo(H('19')).ort, O('19')); assert.match(S.punkt('laeden-auslage-19').text, /liegt die Decke: Uhr „nach Schweizer Art“/); S.zu();
  assert.ok(S.kaufe(Ka('19'), P('19', 'uhr-fake'))); assert.ok(K.REG.dinge.get(D('uhr-fake')).tags.includes('faelschung'));
  S.bis('16:00'); assert.equal(S.wo(H('19')), null, 'Siesta: weg'); assert.equal(S.punkt('laeden-auslage-19'), null, 'keine Decke');
  // Streife als Ereignis
  S.bis('19:00'); S.geh(O('19')); assert.ok(S.wo(H('19'))); S.T.welt.stelle({ ereignis: STREIFE }); S.vor(6);
  assert.ok(S.T.welt.lage.ereignisse.includes(STREIFE)); assert.equal(S.wo(H('19')).ort, 'stadt.kai-ost'); assert.equal(S.wo(H('19')).tut, FLUCHT); assert.equal(S.wo(H('20')).ort, 'stadt.placa-parc');
  assert.ok(!S.kaufe(Ka('19'), P('19', 'uhr-fake'))); assert.match(S.grund, /Decke ist weg/); assert.equal(S.punkt('laeden-auslage-19'), null);
  assert.match(S.sprich(H('19')).text, /Die Tasche gehört meinem Cousin.*Solange die Streife da ist/);
  // liegen geblieben (an Tagen, an denen der Würfel es will): einstecken, später zurückbringen
  let L = null; for (let i = 0; i < 12 && !L; i++) { const Q = spiel({ ort: O('19'), zeit: '19:00', team: ['micha'], tag: ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'][i % 7] }); for (let d = 0; d < Math.floor(i / 7); d++) Q.morgen('19:00'); Q.geh(O('19')); Q.T.welt.stelle({ ereignis: STREIFE }); Q.vor(2); if (Q.punkt('laeden-liegt-19')) L = Q; }
  assert.ok(L, 'an manchen Tagen bleibt eine Uhr liegen'); assert.match(L.waehle(/Einstecken/).text, /tickt in der Tasche/); assert.equal(L.hat(D('uhr-fake')), 1); assert.equal(L.merk(H('19')).fund, 1); assert.equal(L.punkt('laeden-liegt-19'), null, 'nur einmal');
  L.vor(16); L.geh(O('19')); L.sprich(H('19')); assert.match(L.waehle(/haben Sie vorhin verloren/).text, /Du bringst sie ZURÜCK/); assert.equal(L.hat(D('uhr-fake')), 0); assert.equal(L.merk(H('19')).freund, 1); assert.equal(L.s.flags['laeden-hinten'], true, 'er schickt einen ins Hinterzimmer');
  L.morgen('12:00'); if (L.T.welt.lage.ereignisse.includes('hafen-kreuzfahrt')) L.morgen('12:00'); // nicht am Kreuzfahrttag nachrechnen (15 Prozent Aufschlag)
  L.geh(O('19')); assert.match(L.sprich(H('19')).text, /Preis für Freunde/); L.zu(); const vor = L.sats; L.kaufe(Ka('19'), P('19', 'brille-fake')); assert.equal(vor - L.sats, Math.round(preisIn(PARZELLEN.find(q => q.nr === '19'), 'brille-fake') * 0.8 / 10) * 10);
  // Stammkunde an der Decke: Er verrät das Hinterzimmer
  const St = spiel({ ort: O('20'), zeit: '12:00', team: ['micha'] }); for (const id of ['trikot', 'uhr-fake', 'brille-fake']) St.kaufe(Ka('20'), P('20', id)); St.sprich(H('20')); assert.match(St.waehle(/auch im Karton/).text, /Souvenir Imperio\. Hinten/); assert.equal(St.s.flags['laeden-hinten'], true);
});

test('Die echte Streife (Merkmal polizei) kommt an die Decke, während man davorsteht: Der Händler rennt jetzt', () => {
  const S = spiel({ ort: O('19'), zeit: '19:50', team: ['micha'] }); S.geh(O('19')); S.vor(5); assert.ok(!S.T.welt.lage.ereignisse.includes(STREIFE)); assert.ok(S.punkt('laeden-auslage-19')); S.zu();
  S.bis('20:02'); S.geh(O('19')); S.vor(3); assert.ok(S.T.welt.lage.ereignisse.includes(STREIFE), 'ausgelöst'); assert.match(S.gesagt, /Die Streife biegt um die Ecke/); S.vor(5); assert.equal(S.wo(H('19')).ort, 'stadt.kai-ost');
  S.vor(12); assert.ok(S.T.welt.lage.ereignisse.includes(STREIFE), 'solange die Streife dasteht, bleibt er weg'); S.bis('20:50'); S.vor(15); assert.ok(!S.T.welt.lage.ereignisse.includes(STREIFE)); assert.equal(S.wo(H('19')).ort, O('19'), 'danach liegt die Decke wieder');
});

test('Jede Figur und jeder Punkt des Pakets ist zu seiner Zeit da und antwortet; Händler halten Siesta auf dem Platz; am Markt stehen Leute', () => {
  const da = new Set(), reden = new Set();
  for (const zeit of ['08:30', '11:30', '12:30', '15:00', '19:30', '23:00']) {
    const S = spiel({ zeit, team: ['micha'] });
    for (const f of meineFiguren()) { const id = f.n ? `${f.id}#0` : f.id, q = S.wo(id); if (!q) continue; da.add(f.id); S.stell(Math.floor(q.x) + 1, Math.floor(q.y), q.karte); S.T.welt.sprich(id); if (S.blatt?.text) reden.add(f.id); S.zu(); }
    for (const p of meinePunkte().filter(p => !p.passiv)) { const o = p.ort === '@zimmer' ? 'wing-3000.zimmer-3102' : p.ort; if (p.karte === 'stadt-laden') S.stell(p.at[0], p.at[1] + 1, 'stadt-laden'); else S.geh(o); if (p.id === 'laeden-kartons') S.T.welt.stelle({ flag: { 'laeden-hinten': true } }); const b = S.punkt(p.id); if (b) reden.add(p.id); S.zu(); }
  }
  for (const f of meineFiguren()) assert.ok(da.has(f.id) && reden.has(f.id), `${f.id} war nie da oder stumm`);
  for (const p of meinePunkte().filter(p => !p.passiv && !/^laeden-liegt-/.test(p.id))) assert.ok(reden.has(p.id), `Punkt ${p.id} ging nie auf`);
  const S = spiel({ zeit: '15:00', team: ['micha'] }); for (const nr of ['01', '03', '12', '13']) assert.equal(S.wo(H(nr)).tut, 'hält Siesta'); assert.match(S.sprich(H('03')).text, /Siesta|Jetzt ist zu/); assert.equal(S.wo(H('02')), null);
  S.bis('20:00'); assert.equal(S.wo('laeden-marktleute#0').ort, 'stadt.hippiemarkt'); S.bis('09:00');
});

// ---------- Abnahme auf dem zusammengeführten Stand ----------
test('Kreuzfahrttag (Paket hafen: mittwochs und samstags von neun bis fünf): 15 Prozent Aufschlag in den Gassen, es steht im Gruß; der große Laden bleibt fest, abends gilt wieder die Liste', () => {
  assert.deepEqual(K.REG.ereignisse.get('hafen-kreuzfahrt')?.tage, ['mi', 'sa'], 'das Schiff des Pakets hafen');
  const L = PARZELLEN.find(q => q.nr === '03'), S = spiel({ ort: O('03'), zeit: '11:00', tag: 'mi', team: ['micha'] });
  assert.ok(S.T.welt.lage.ereignisse.includes('hafen-kreuzfahrt'), 'mittwochs liegt das Schiff da'); assert.match(S.sprich(H('03')).text, /Kreuzfahrtschiff liegt im Hafen\. Heute ist alles teurer/);
  let vor = S.sats; assert.ok(S.kaufe(Ka('03'), P('03', 'kachel'))); assert.ok(vor - S.sats > preisIn(L, 'kachel') && Math.abs((vor - S.sats) - preisIn(L, 'kachel') * 1.15) <= 10, `bezahlt ${vor - S.sats}`); assert.match(S.gesagt, /Kreuzfahrttag, die Stadt ist voll: \d+ Sats Aufschlag/);
  const G = GROSS[0]; S.stell(G.at[0], G.at[1] + 1, 'stadt-laden'); vor = S.sats; assert.ok(S.kaufe(G.karte, P(G.key, G.waren[0])), S.grund); assert.equal(vor - S.sats, preisIn(G, G.waren[0]), 'feste Preise im Imperio');
  S.bis('18:00'); S.geh(O('03')); assert.ok(!S.T.welt.lage.ereignisse.includes('hafen-kreuzfahrt')); vor = S.sats; assert.ok(S.kaufe(Ka('03'), P('03', 'kachel')), S.grund); assert.equal(vor - S.sats, preisIn(L, 'kachel'), 'abends ist das Schiff weg');
});

test('Kein Händler heißt wie jemand anderes in der Welt (Hotel, Hafen, Lokale): Wer „Blai“ sagt, meint den Töpfer', () => {
  const namen = new Map(); for (const f of K.REG.figuren.values()) if (f.name && f.zeigName && !(f.n > 1)) (namen.get(f.name) || namen.set(f.name, []).get(f.name)).push(f.id);
  for (const f of meineFiguren().filter(q => q.zeigName)) assert.deepEqual(namen.get(f.name), [f.id], `${f.name} gibt es doppelt`);
});

test('Kein Punkt steckt in einer Wand: Regale, Umkleide und Kartons im Imperio liegen auf freiem Boden vor ihrem Möbel, Auslagen und Stände der Stadt auf der Gasse', async () => {
  const F = await import('../../js/ibiza/figuren.js'), G = {};
  for (const id of ['stadt', 'stadt-laden']) G[id] = F.gitter((await import(`../../js/quest/karten/${id}.gen.js`)).default);
  for (const p of meinePunkte()) {
    if (p.ort === '@zimmer') continue;
    const karte = p.karte || K.ORTE[p.ort].map, at = p.at || K.stellen(p.ort, p.platz)[p.i || 0];
    assert.ok(at, `${p.id}: Platz ${p.platz} Nr. ${p.i} fehlt in ${p.ort}`); assert.ok(G[karte].frei(at[0], at[1]), `${p.id} liegt bei ${at} auf „${G[karte].rows[Math.floor(at[1])][Math.floor(at[0])]}“`);
  }
  const g3 = meinePunkte().find(p => p.id === 'laeden-regal-g3'), mode = K.ORTE['stadt-laden.mode'].rect;
  assert.ok(g3.at[0] >= mode[0] && g3.at[0] <= mode[2] && g3.at[1] >= mode[1] && g3.at[1] <= mode[3], 'der Kleiderständer steht bei den Kleidern');
  assert.equal(G['stadt-laden'].rows[g3.at[1] - 1][g3.at[0]], 'H', 'direkt vor dem Ständer');
});

test('Erwischt an der Auslage: Der Händler steht zwei Schritte daneben, stolpert aber erst über die eigene Auslage. Wer anderthalb Sekunden braucht, um loszulaufen, ist noch nicht gefasst; wer stehen bleibt, schon', () => {
  for (const nr of ['01', '06', '13']) {
    const S = spiel({ ort: O(nr), rng: () => 0.99, team: ['christian'] }), L = PARZELLEN.find(q => q.nr === nr), v = K.stellen(L.ort, 'verkauf')[0];
    S.stell(Math.floor(v[0]), Math.floor(v[1])); S.punkt(`laeden-auslage-${nr}`); S.waehle(/einstecken/); S.zu(); // so steht man, wenn man die Auslage antippt: an der Auslage
    S.echt(1600); assert.ok(S.jagd(), `${L.name}: Die Jagd läuft`); assert.ok(!S.s.zaehler.gefasst, `${L.name}: nach 1,6 Sekunden schon gefasst, ohne dass man einen Schritt tun konnte`);
    S.echt(6000); assert.equal(S.s.zaehler.gefasst, 1, `${L.name}: Wer stehen bleibt, den hat ${L.wer}`);
  }
});
