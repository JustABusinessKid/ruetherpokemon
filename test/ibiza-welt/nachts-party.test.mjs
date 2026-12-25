// Ibiza-Welt, Paket „nachts“, Punkt 4 und der ganze Weg einer Nacht: Türgespräch, Wege hinein, Leute, der Tag danach; dazu der Notausgang „auswege“.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WT, REG, hat, installiere } from '../../js/ibiza/index.js';
import { auswege } from '../../js/ibiza/wege.js';
import { kleide } from './hilfe.mjs';
import { nacht, geh, punkt, sprich, waehle, kann, laufe, fertig, steht, hatte, N } from './nachts-hilfe.mjs';

const GE = N('gesichter'), texte = T => (T.welt.blatt?.wahl || []).map(o => o.text);
const vorDerTuer = T => { geh(T, 'lobby-palace', 32, 23); T.welt.zu(); T.welt.darfDurch('personal'); return T.welt.blatt; };
const morgen = (T, zeit) => T.welt.stelle({ zeit, tag: WT[(T.L().wt + 1) % 7] });

test('Hinein geht es auf vielen Wegen; ohne alles sagt die Tür, welche das sind', () => {
  const da = x => nacht({ tag: 'mi', zeit: '01:20', ...x });
  const T = da(); vorDerTuer(T); assert.ok(kann(T, /Wie kommt man da rein/) && kann(T, /Beschwerde/), String(texte(T))); assert.match(waehle(T, /Wie kommt man/).text, /Kittel.*Portiersmütze.*Klopfzeichen.*Ruf/s);
  const wege = [[{ gib: { 'entdecken-kittel': 1 } }, /Kittel/, 'entdecken-kittel'], [{ gib: { [N('muetze')]: 1 } }, /Nachtportier/, N('muetze')], [{ flag: { [N('klopfzeichen')]: true } }, /klopfen/], [{ gib: { dosenbier: 1 } }, /mitbringen: Dosenbier/], [{ gib: { [N('leberwurst')]: 1 } }, /mitbringen: Grobe/], [{ gib: { [N('schluessel')]: 1 } }, /Nachtschlüssel/]];
  for (const [x, re, an] of wege) { const W = da(); W.welt.stelle(x); if (an) kleide(W, an); vorDerTuer(W); waehle(W, re); W.welt.zu(); laufe(W, 0.3); assert.equal(W.e.versetzt.at(-1)?.karte ?? W.e.versetzt.at(-1)?.[0], 'personal', String(re)); assert.ok(W.S().einmal[N('gefeiert')] === W.L().tag && hatte(W, GE, N('p-drin')), String(re)); }
  const R = da(); R.S().ruf.personal = 12; vorDerTuer(R); assert.ok(kann(R, /gehören doch dazu/));
  const B = da({ rng: () => 0.99 }); vorDerTuer(B); waehle(B, /Beschwerde/); assert.match(B.welt.blatt.text, /Miau/); B.welt.zu(); vorDerTuer(B); assert.ok(!kann(B, /Beschwerde/), 'einmal je Nacht');
  const D = nacht({ tag: 'di', zeit: '01:20' }); vorDerTuer(D); assert.ok(!kann(D, /Beschwerde/) && kann(D, /Lauschen/)); D.welt.stelle({ zeit: '02:10' }); vorDerTuer(D); assert.ok(kann(D, /Bäcker klopfen/));
  const M = nacht({ tag: 'mi', zeit: '12:00' }); assert.ok(!auswege('personal', { art: 'zu' }, M.welt.kontext()).some(o => /klopfen|Beschwerde/.test(o.text)), 'am Tag nichts davon');
});

test('Notausgang „auswege“: Ein Paket kann Wege durch eine Tür anbieten, der Rahmen fragt jedes', () => {
  installiere({ id: 'tuertest', name: 'Türtest', auswege: ort => (ort === 'la-sal' ? [{ text: 'Durch den Türtest', wirkung: { laune: 1 } }] : []) });
  const k = nacht({ zeit: '01:20' }).welt.kontext(); assert.ok(auswege('la-sal', { art: 'zu' }, k).some(o => o.text === 'Durch den Türtest')); assert.ok(!auswege('gym', { art: 'zu' }, k).some(o => o.text === 'Durch den Türtest')); REG.pakete.delete('tuertest');
});

test('Drinnen sind alle anders, am nächsten Tag zahlt es sich aus: Duzen bei allen sechs, Foto als Druckmittel', () => {
  const T = nacht({ tag: 'sa', zeit: '01:20', rng: () => 0.1 }), S = T.S;
  for (const p of ['ortega', 'carmen', 'iker', 'montse', 'rafa', 'ferrer']) assert.equal(steht(T, N(p))?.ort, 'personal.personalraum', p);
  for (const [p, re] of [['carmen', /Kroketten essen/], ['iker', /Schlager/], ['montse', /Schleppe/], ['rafa', /Lampe/], ['ferrer', /Witz/]]) { sprich(T, N(p)); waehle(T, re); T.welt.zu(); assert.equal(S().merk[N(p)].du, 1, p); sprich(T, N(p)); waehle(T, /Foto/); T.welt.zu(); }
  sprich(T, N('ortega')); waehle(T, /Mittanzen/); fertig(T); assert.equal(S().merk[N('ortega')].du, 1); sprich(T, N('ortega')); waehle(T, /Foto/); T.welt.zu(); assert.equal(hat(S(), N('foto')), 6);
  punkt(T, N('kasse')); waehle(T, /Dosenbier nehmen/); T.welt.zu(); S().flags['entdecken-vermerk'] = 2; morgen(T, '09:00');
  for (const p of ['ortega', 'carmen', 'iker', 'montse', 'rafa', 'ferrer']) {
    for (const zeit of ['09:00', '10:30', '12:30', '14:30', '16:30', '18:30']) { T.welt.stelle({ zeit, tag: 'so' }); if (steht(T, `entdecken-${p}`)) break; } assert.ok(steht(T, `entdecken-${p}`), `${p} arbeitet am Sonntag`);
    sprich(T, `entdecken-${p}`); const i = T.welt.blatt.wahl.findIndex(o => /Paquito|Hinten rein|DJ|Majestät|Rein, raus|Strich zwölf/.test(o.text)); assert.ok(i >= 0, `${p}: ${texte(T)}`); T.welt.waehle(i); T.welt.zu();
    sprich(T, `entdecken-${p}`); waehle(T, /Foto von neulich/); T.welt.zu(); }
  assert.ok(hatte(T, GE, N('p-duzen'))); assert.equal(hat(S(), N('foto')), 0); assert.equal(S().flags['entdecken-vermerk'] || 0, 0, 'zwei Vermerke mit zwei Fotos gelöscht'); assert.ok(hat(S(), 'dosenbier') >= 5 && hat(S(), 'handtuch') >= 3);
});

test('Von außen: In der Lobby an der Personaltür wummert es, in anderen Nächten nicht', () => {
  const hoert = tag => { const T = nacht({ tag, zeit: '01:20' }); geh(T, 'lobby-palace', 32, 23); laufe(T, 1); return JSON.stringify([T.welt.kulisse, [...T.welt.kontext().orte], T.L().ereignisse]); };
  assert.match(hoert('mi'), /124/); assert.doesNotMatch(hoert('di'), /124/);
});

test('Der ganze Weg: abends lesen, wach bleiben, Mütze leihen, feiern, durchmachen, gerädert aufstehen, Kaffee, Paquito', () => {
  const T = nacht({ tag: 'mi', zeit: '20:10', rng: () => 0.2 }), S = T.S;
  assert.match(punkt(T, N('zettel')).text, /Personaltür wummert.*ab 01:00/s); waehle(T, /Merken/); T.welt.zu(); assert.ok(T.S().kennt?.['tennis-nord'] || JSON.stringify(T.S()).includes('kreisel'));
  assert.ok(T.welt.kontext() && REG.pakete.get('nachts').gehoert(T.welt.kontext()).some(z => /wummert/.test(z.text)), 'steht unter „Man hört“');
  geh(T, 'out', 60, 60); for (let i = 0; i < 90 && T.L().phase !== 'tief'; i++) T.vor(3); assert.equal(T.L().phase, 'tief'); const satz = T.e.gesagt.find(t => /^Halb eins/.test(t)); assert.match(satz, /Bis fünf darf man überall herumlaufen.*Personaltür/s);
  sprich(T, N('portier')); waehle(T, /Mütze leihen/); T.welt.zu(); T.welt.stelle({ zeit: '01:10' }); vorDerTuer(T); waehle(T, /Als Nachtportier/); T.welt.zu(); laufe(T, 0.5);
  assert.equal(T.e.versetzt.at(-1).karte ?? T.e.versetzt.at(-1)[0], 'personal'); geh(T, 'personal', 2.5, 12.5); T.welt.reiseNach('personal.personalraum'); laufe(T, 25); assert.ok(T.welt.kontext().orte.has('personal.personalraum'), 'vom Gang zu Fuß hinein, keine Tür hält auf');
  sprich(T, N('ortega')); waehle(T, /Mittanzen/); fertig(T); geh(T, 'out', 60, 60); for (let i = 0; i < 90 && T.L().tag === S().einmal[N('gefeiert')]; i++) T.vor(3);
  assert.ok(T.L().min >= 330 && T.L().min < 400, T.L().zeit); assert.equal(S().pakete.zimmer.nacht.art, 'durch'); assert.equal(T.welt.blatt?.name ?? T.welt.blatt?.knoten?.quelle?.name, 'Durchgemacht'); T.welt.zu();
  T.vor(1); assert.ok(T.welt.effekte && T.welt.kontext() && JSON.stringify(T.welt.hud()).includes('Gerädert'), 'gerädert'); T.welt.stelle({ zeit: '10:00' });
  for (const zeit of ['09:00', '10:30', '12:30', '14:30', '16:30']) { T.welt.stelle({ zeit }); if (steht(T, 'entdecken-ortega')) break; } T.welt.zu(); sprich(T, 'entdecken-ortega'); waehle(T, /Paquito/); assert.match(T.welt.blatt.text, /andersherum/);
});
