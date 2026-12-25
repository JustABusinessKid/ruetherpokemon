// Paket „rollen“: der Hauptweg durch die Laufzeit, nur mit dem, was der Spieler auch hat: Aushang, Rollenbuch, Gespräch, Leute, die von sich aus kommen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../../js/ibiza/figuren.js';
import { bei } from './zusammen-hilfe.mjs';
import { tagWeiter, punkt, texte, S, K } from './rollen-hilfe.mjs';

const geh = (T, ort, n) => { const O = K.ORTE[ort], f = F.naheFrei(T.welt.figuren.N.G[O.map], (O.rect[0] + O.rect[2] + 1) / 2 + (n * 3.7 % 6 - 3), (O.rect[1] + O.rect[3] + 1) / 2 + (n * 2.3 % 4 - 2), 14); T.karte(O.map, f[0] + 0.5, f[1] + 0.5); };
function dienst(T, orte, bis) { // herumlaufen; wer ruft, bekommt eine Antwort
  const fragen = []; for (let n = 0; n < 60 && !bis(); n++) { geh(T, orte[n % orte.length], n); for (let j = 0; j < 40 && !T.welt.anliegen; j++) T.sek(1); if (!T.welt.anliegen) continue; T.welt.antworten(); const b = T.welt.blatt; if (b?.wahl?.length) { fragen.push(b.text); T.welt.waehle(b.wahl.length > 1 ? 1 : 0); } T.welt.zu(); }
  return fragen;
}
let a = 11; const rng = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };

test('Vom Aushang bis zur eigenen Schicht: Koch', () => {
  const T = bei('lobby-palace.rezeption', { zeit: '12:20', rng, team: ['hildegard', 'christian', 'viktor'] });
  T.welt.heute(); assert.ok(T.welt.blatt.gehoert.some(g => /Personal gesucht/.test(g.text)), '„Man hört“ verrät den Aushang'); T.welt.zu();
  T.welt.punkt('rollen-aushang'); T.waehle(/Zettel abreißen/); T.welt.zu(); T.welt.tasche(); T.welt.benutze('rollen-buch'); T.waehle(/^Koch \(Kleidung fehlt\)/); T.waehle(/Koch am Buffet/); T.welt.zu(); assert.equal(T.s.flags['ziel-ort'], 'la-sal');
  geh(T, 'la-sal.buffet', 0); T.welt.stelle({ zeit: '13:00' }); K.gib(T.s, 'dosenbier', 1); T.welt.sprich('gaeste-koch'); T.waehle(/Dosenbier tauschen/); T.welt.zu(); T.min(1); assert.equal(T.s.an.kopf ?? K.als(T.s, 'hildegard', () => T.s.an.kopf), 'rollen-koch');
  assert.match(texte(T), /Glaubwürdigkeit \d+ von 100/);
  const fragen = dienst(T, ['la-sal.buffet', 'la-sal.zugang', 'personal.kueche', 'la-sal.tische-ost', 'la-sal-terrasse'], () => !!S(T).monat);
  assert.ok(fragen.length >= 4, `${fragen.length} Anliegen von selbst`); assert.equal(S(T).monat?.p, 'hildegard'); assert.ok(punkt(T, 'foto-hildegard-0')); assert.ok(K.hat(T.s, 'rollen-dienstplan'));
  T.welt.zu(); T.welt.benutze('rollen-dienstplan'); T.welt.zu(); assert.match(texte(T), /Morgen 12:00 bis 14:00 Uhr, La Sal, als Koch/);
  tagWeiter(T, 'mi', '11:30'); K.trage(T.s, 'rollen-koch'); geh(T, 'la-sal.zugang', 1); for (let i = 0; i < 155; i++) { T.min(1); if (T.welt.blatt) T.welt.zu(); } const t = texte(T); assert.match(t, /Lohntüte/, t); assert.equal(T.s.zaehler['rollen-schicht'], 1);
});

test('Jede der anderen Rollen bekommt an ihrem Arbeitsplatz von selbst Kundschaft; der eigene Teil im Spielstand bleibt klein', () => {
  for (const [r, orte] of [['bademeister', ['pool-palace', 'pool-ovalada', 'kinderpool-palace', 'rettungsturm']], ['arzt', ['pool-palace', 'spa.empfang', 'la-sal.zugang', 'platz-lobby-west']], ['animateur', ['pool-palace', 'lobby-palace.salinas', 'pool-ovalada']]]) {
    const T = bei('pool-palace', { zeit: '10:30', rng, team: ['ramona'] }); K.gib(T.s, `rollen-${r}`, 1); K.trage(T.s, `rollen-${r}`); T.min(1); let n = 0;
    const l = dienst(T, orte, () => ++n > 14 || S(T).aus[r] != null); assert.ok(l.length >= 5 || S(T).aus[r] != null && l.length >= 3, `${r}: ${l.length}`);
    assert.ok(JSON.stringify(S(T)).length < 2500, `${JSON.stringify(S(T)).length}`);
  }
});
