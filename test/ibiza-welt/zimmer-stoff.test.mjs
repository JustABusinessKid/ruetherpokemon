// Ibiza-Welt, Paket „zimmer“: Kleidung, die etwas erlebt (js/ibiza/zimmer/stoff.js, bild/leine.js). Nass, sandig, Fleck, Leine, Wind, Wäscherei, Tür.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { testWelt, fakeG } from './hilfe.mjs';
import { auswege, hosen } from '../../js/ibiza/wege.js';
import { umgezogenSind, merkeAn } from '../../js/ibiza/zimmer/gemein.js';
import { PFLEGE, minute, tag, serviert, wort, fleckAuswege, stoffe, benutzt, maleStoff, angezogen, wortZu, sauberFrei, istWeg } from '../../js/ibiza/zimmer/stoff.js';
import leine from '../../js/ibiza/bild/leine.js';
import { fenster, waesche } from '../../js/ibiza/bild/fassaden.js';

const H = 'zimmer-hemd', TEAM = ['christian', 'hildegard'], ZI = 'wing-3000.zimmer-3102';
// Ein Kontext mit eigener Uhr: um = Urlaubstag und Uhrzeit, dann läuft die Zeit über weiter(min)
function lage({ wetter = { schoen: true }, wind = 0, wo = ZI, karte = 'wing-3000', rng = () => 0.5, tasche = {}, stand = {} } = {}) {
  let sats = 5000;
  const s = K.cleanStand({ tasche: { handtuch: 2, zimmerkarte: 1, [H]: 1, 'zimmer-polo': 1, ...tasche }, flags: { zimmer: ZI }, ...stand }), l = { tag: 100, min: 660, ms: 1e9, wt: 2, wetter, wind: { st: wind, kraft: wind / 3, x: 1, y: 0 }, ereignisse: [], phase: 'pool' };
  const k = K.kontext(s, l, { env: { sats: { get: () => sats, add: n => { sats += n; }, take: n => { sats -= n; } } }, team: TEAM, alle: TEAM, rng, orte: new Set([wo]), karte });
  K.als(s, 'christian', () => K.trage(s, H)); K.als(s, 'hildegard', () => K.trage(s, 'zimmer-polo'));
  merkeAn(k); minute(k);
  return Object.assign(k, { x: id => stoffe(s)[id] || {}, weiter: min => { for (let i = 0; i < min; i++) { l.min++; l.ms += K.MIN_MS; minute(k); } },
    tut: re => { const n = K.rede({ id: 'p', rede: PFLEGE }, k), w = n.wahl.find(o => re.test(o.text)); assert.ok(w && !w.aus, `${re} in ${n.wahl.map(o => o.text).join(' | ')}`); return K.waehle(n, w.i, k); },
    wahl: () => K.rede({ id: 'p', rede: PFLEGE }, k).wahl.map(o => o.text).join('|') });
}
const an = (k, wer, p = 'oben') => K.leibVon(k.s, wer).an[p];

test('Nass: wer badet, hat nasse Kleidung; am Leib trocknet sie langsam, auf der Leine schnell, in der Tasche müffelt sie', () => {
  const k = lage();
  assert.equal(wort(k.s, H), ''); K.leibVon(k.s, 'christian').werte.nass = 100; k.weiter(1);
  assert.ok(k.x(H).n >= 90 && !k.x('zimmer-polo').n, 'nur, wer im Wasser war'); assert.match(wort(k.s, H), /tropfnass/);
  K.leibVon(k.s, 'christian').werte.nass = 0; k.weiter(60); const amLeib = k.x(H).n; assert.ok(amLeib > 60 && K.aktive(k.s, k) && K.aktivVon(k.s, 'christian').includes('zimmer-klamm') && !K.aktivVon(k.s, 'hildegard').includes('zimmer-klamm'));
  assert.match(k.tut(/Nasses auf die Leine/).sagt, /Hängt: Leinenhemd\. Trocken in etwa/); assert.ok(!an(k, 'christian') && !k.s.tasche[H] && k.x(H).o === 'leine');
  k.weiter(80); assert.ok(!(k.x(H).n >= 40), `Sonne: ${k.x(H).n}`); k.tut(/Trockenes abnehmen/); assert.ok(k.s.tasche[H] === 1 && !benutzt(k.s, H));
  const m = lage(), r = lage({ wetter: { regen: true } });
  for (const q of [m, r]) { q.s.pakete.zimmer.stoff = { [H]: { n: 90 } }; }
  K.als(m.s, 'christian', () => K.lege(m.s, 'oben')); m.weiter(200); assert.ok(m.x(H).n === 90 && m.x(H).m, 'in der Tasche trocknet nichts');
  r.tut(/Nasses auf die Leine/); r.weiter(30); assert.ok(r.x(H).n === 100 || r.x(H).o === 'beet', 'im Regen wird nichts trocken');
});

test('Sand am Strand, Ausklopfen draußen; der Wind holt Wäsche ins Beet, die Putzkolonne bringt sie am nächsten Tag gewaschen', () => {
  const k = lage({ wo: 'strand-mitte', karte: 'out' }); k.weiter(50); assert.match(wort(k.s, H), /sandig/); k.tut(/^Sand ausklopfen/); assert.equal(wort(k.s, H), '');
  const w = lage({ wind: 3 }); w.s.pakete.zimmer.stoff = { [H]: { n: 90 } }; w.tut(/Nasses auf die Leine/); w.weiter(600); assert.equal(w.x(H).o, 'beet'); assert.ok(w.meld.some(m => /Beet vor Flügel 3000/.test(m.text)));
  K.wirke(K.REG.punkte.get('zimmer-beet').tun.wirkung, w); assert.ok(w.s.tasche[H] === 1 && w.x(H).s >= 40, 'gefunden, mit Erde');
  const p = lage(); p.s.pakete.zimmer.stoff = { 'zimmer-hose': { o: 'beet', n: 50, s: 60 } }; p.l.tag++; tag(p); p.weiter(5); assert.equal(p.x('zimmer-hose').o, 'paket'); assert.equal(p.s.ruf.personal, -1);
});

test('Fleck: der Würfel hängt an Pegel und Gedränge, höchstens einer am Tag; frisch geht er raus, eingebügelt nur in der Wäscherei', () => {
  const K1 = { art: 'bar', ort: 'gavina' }, wein = { id: 'x', name: 'Rotwein' }, faelle = (pegel, n) => { let z = 0; for (let i = 0; i < 100; i++) { const w = [0, i / 100], k = lage({ rng: () => w.shift() ?? 0.5 }); k.zaehle = () => n; for (const x of TEAM) K.leibVon(k.s, x).werte.pegel = pegel; serviert(k, { K: K1, p: wein }); z += k.x(H).f ? 1 : 0; } return z; };
  assert.ok(faelle(0, 0) > 0 && faelle(80, 0) > faelle(0, 0) + 10 && faelle(0, 15) > faelle(0, 0) + 5, 'Pegel und Gedränge');
  const k = lage({ rng: () => 0 }); serviert(k, { K: K1, p: { id: 'y', name: 'Großes Wasser' } }); assert.ok(!k.x(H).f, 'Wasser macht keinen Fleck');
  serviert(k, { K: K1, p: wein }); assert.equal(k.x(H).f, 'rotwein'); serviert(k, { K: K1, p: wein }); serviert(k, { K: K1, p: wein }); assert.equal(Object.keys(stoffe(k.s)).length, 2, 'je Rüther einer am Tag');
  k.rng = () => 0.99; k.tut(/Fleck ausspülen/); assert.ok(!k.x(H).f && k.x(H).o === 'leine' && k.x(H).n === 100, 'frisch geht immer');
  const b = lage(); b.s.pakete.zimmer.stoff = { [H]: { f: 'tomate', ft: b.l.ms } }; assert.ok(K.serviere('zimmer-service', 'zimmer-zs-buegeln', b).ok); assert.ok(b.x(H).fest); b.rng = () => 0; b.tut(/Fleck ausspülen/); assert.ok(b.x(H).f, 'eingebügelt');
});

test('Zwei gleiche Hemden: jedes hat seinen eigenen Fleck, der bleibt beim Träger, und aufgehängt wird das richtige', () => {
  const zwei = () => { const k = lage({ tasche: { [H]: 2 } }); K.als(k.s, 'hildegard', () => K.trage(k.s, H)); return k; }, von = (k, wer) => K.als(k.s, wer, () => angezogen(k.s, wer)[0]);
  const k = zwei(); K.leibVon(k.s, 'hildegard').werte.nass = 100; k.weiter(1); K.leibVon(k.s, 'hildegard').werte.nass = 0;
  assert.equal(von(k, 'christian'), 'Leinenhemd'); assert.match(von(k, 'hildegard'), /tropfnass/); assert.equal(wortZu(k.s, H), 'Hildegard: tropfnass');
  K.als(k.s, 'hildegard', () => K.lege(k.s, 'oben')); assert.equal(sauberFrei(k.s, H), 0); assert.equal(von(k, 'christian'), 'Leinenhemd', 'der Zustand springt nicht über'); K.als(k.s, 'hildegard', () => K.trage(k.s, H));
  k.tut(/Nasses auf die Leine/); assert.ok(an(k, 'christian') === H && !an(k, 'hildegard') && k.s.tasche[H] === 1 && istWeg(k.s, H) === 1);
  K.leibVon(k.s, 'christian').werte.nass = 100; k.weiter(1); assert.equal(Object.keys(stoffe(k.s)).length, 2, 'das zweite hat einen eigenen Eintrag'); assert.deepEqual(stoffe(K.cleanStand(structuredClone(k.s))), stoffe(k.s));
  k.tut(/Nasses auf die Leine/); K.leibVon(k.s, 'christian').werte.nass = 0; k.weiter(300); k.tut(/Trockenes abnehmen: 2/); assert.ok(k.s.tasche[H] === 2 && !istWeg(k.s, H));
  const u = lage({ tasche: { [H]: 2 } }); u.s.pakete.zimmer.stoff = { [H]: { f: 'bier', ft: 0, w: 'christian' } }; u.tut(/Umziehen: Leinenhemd/); assert.equal(von(u, 'christian'), 'Leinenhemd'); assert.equal(sauberFrei(u.s, H), 0);
});

test('Tür mit Kleiderordnung: der Fleck sperrt den Tisch, jeder Ausweg führt mit einem Tipp hinein', () => {
  for (const ort of ['dona-palazzo.il-palazzo-saal', 'first-wine']) for (const was of [/Handtuch/, /Umziehen/, /Serviette/]) {
    const k = lage({ wo: 'dona-palazzo', karte: 'dona-palazzo', tasche: { 'gastro-leihhose': 2, 'zimmer-sakko': 1 }, stand: { band: 'gold' } });
    Object.assign(k.l, { min: 1200, phase: 'abendessen' }); K.wirke({ trage: 'gastro-leihhose' }, k);
    k.s.pakete.zimmer.stoff = { [H]: { f: 'rotwein', ft: k.l.ms } }; K.aktive(k.s, k);
    const z = K.zugang(ort, k); assert.ok(!z.ok && z.regel?.wenn.ohne === 'zimmer-fleck' && /Christian/.test(z.grund), `${ort}: ${z.grund}`);
    const w = auswege(ort, z, k).find(o => was.test(o.text)); assert.ok(w, `${ort}: ${was}`); K.wirke(w.wirkung, k); K.aktive(k.s, k); assert.ok(K.zugang(ort, k).ok, `${ort}: ${w.text}`);
  }
  const k = lage(); k.s.pakete.zimmer.stoff = { [H]: { f: 'bier', ft: 0 } }; k.orte = new Set(['gavina']); k.tut(/Handtuch über/); assert.equal(k.s.tasche.handtuch, 1); assert.deepEqual(fleckAuswege(k), []);
  K.als(k.s, 'christian', () => K.lege(k.s, 'oben')); k.weiter(1); assert.equal(k.s.tasche.handtuch, 2, 'ausgezogen: Handtuch wieder frei');
});

test('Leihen tauscht zwei Oberteile; die Wäscherei liefert am nächsten Tag, manchmal ein fremdes Hemd, dessen Besitzer es erkennt', () => {
  const l = lage(); l.s.pakete.zimmer.stoff = { [H]: { n: 80 } }; l.tut(/Christian leiht sich Poloshirt/); assert.ok(an(l, 'christian') === 'zimmer-polo' && an(l, 'hildegard') === H);
  let recht = 0, falsch = 0;
  for (let t = 0; t < 40; t++) {
    const k = lage(); k.l.tag = 200 + t; k.s.pakete.zimmer.stoff = { [H]: { f: 'rotwein', ft: 0, fest: 1 } }; k.tut(/In die Wäscherei geben/);
    assert.ok(k.env.sats.get() === 4600 && k.x(H).o === 'waescherei' && !k.s.tasche[H]); k.weiter(60); assert.equal(k.x(H).o, 'waescherei', 'nicht am selben Tag');
    k.l.tag++; tag(k); k.weiter(1); assert.equal(k.x(H).o, 'paket'); k.tut(/Wäschepaket/);
    if (!k.s.tasche['zimmer-fremdhemd']) { recht++; assert.equal(wort(k.s, H), 'gebügelt'); continue; }
    falsch++; assert.equal(k.x(H).o, 'gast'); assert.match(k.wahl(), /Zum Strand: Hemden/);
    const f = K.mitAnhang(K.REG.figuren.get('gaeste-strandgast')); K.als(k.s, 'christian', () => K.trage(k.s, 'zimmer-fremdhemd')); assert.ok(f.nah.some(N => /mein Hemd/.test(N.sagt) && K.gilt(N.wenn, k)), 'er erkennt es');
    const n = K.rede(f, k), o = n.wahl.find(x => /Hemden zurücktauschen/.test(x.text)); assert.match(K.waehle(n, o.i, k).sagt, /Leinenhemd/); assert.ok(k.s.tasche[H] === 1 && !k.s.tasche['zimmer-fremdhemd'] && !benutzt(k.s, H));
  }
  assert.ok(recht > falsch && falsch > 4, `${recht} richtig, ${falsch} vertauscht`);
});

test('Kein Weg endet blind: Müffelndes darf trocken auf die Leine, der Liefertag stimmt, das fremde Hemd tauscht man nur, wenn man es dabeihat', () => {
  const m = lage(); m.s.pakete.zimmer.stoff = { [H]: { m: 1, w: 'christian' } }; m.tut(/^Müffelndes auf die Leine: 1/); m.weiter(1); m.tut(/Trockenes abnehmen/); assert.ok(!benutzt(m.s, H), 'gelüftet');
  const w = lage(), text = () => K.rede({ id: 'p', rede: PFLEGE }, w).sagt; w.s.pakete.zimmer.stoff = { 'zimmer-hose': { o: 'waescherei', t: 99, f: 'bier' } }; w.l.min = 400; assert.match(text(), /heute ab zehn/); w.l.tag = 99; assert.match(text(), /morgen ab zehn/);
  const b = lage({ tasche: { 'zimmer-bademantel': 1 } }); b.s.pakete.zimmer.stoff = { [H]: { f: 'bier', ft: 0, w: 'christian' } }; assert.doesNotMatch(b.wahl(), /Umziehen: Bademantel/);
  const f = lage({ tasche: { 'zimmer-fremdhemd': 1 } }), F = K.mitAnhang(K.REG.figuren.get('gaeste-strandgast')), geht = () => K.rede(F, f).wahl.some(o => /Hemden zurücktauschen/.test(o.text));
  f.l.min = 720; f.s.pakete.zimmer.stoff = { 'zimmer-hose': { o: 'gast' } }; assert.ok(geht()); f.s.pakete.zimmer.stoff['zimmer-fremdhemd'] = { n: 90 }; f.tut(/Nasses auf die Leine/); assert.ok(!geht(), 'es hängt noch auf der Leine');
  const r = lage({ wo: 'gavina', karte: 'out', rng: () => 0.1 }); K.serviere('weltlauf-karte-weiss', 'weltlauf-rotwein', r); K.aktive(r.s, r); assert.equal(r.x(H).f, 'rotwein'); for (const p of TEAM) assert.ok(!K.aktivVon(r.s, p).includes('weltlauf-fleck'), 'nur einer hat den Fleck');
  const t = lage({ wo: 'dona-palazzo', karte: 'dona-palazzo', tasche: { 'zimmer-hose': 2 } }); hosen(t); assert.deepEqual(umgezogenSind(t), [], 'an der Tür verlangt, also keine Rüge');
});

test('In der Welt: alte Stände laden, der Zustand übersteht das Speichern, Tasche, Figur und Leine zeigen ihn', () => {
  const alt = K.cleanStand({ tasche: { [H]: 1 }, an: { oben: H }, pakete: { zimmer: { schrank: {}, tag: 3 } } }); assert.deepEqual(stoffe(alt), {});
  const neu = K.cleanStand({ pakete: { zimmer: { stoff: { [H]: { n: 500, f: 'quatsch', o: 'mond' }, quatsch: { n: 5 }, 'zimmer-hose': { f: 'bier', d: 'tuch', o: 'leine' } } } } }); assert.deepEqual(stoffe(neu), { [H]: { n: 100 }, 'zimmer-hose': { f: 'bier', d: 'tuch', o: 'leine' } });
  const T = testWelt({ rng: () => 0.9 }), v = T.view('out', 73, 118); T.welt.takt(16); T.welt.stelle({ zeit: '12:00', gib: { [H]: 1, 'zimmer-hose': 1 }, werte: { nass: 100 } }); T.welt.benutze(H); T.vor(2);
  const s = T.welt.stand; assert.ok(s.pakete.zimmer.stoff[H].n >= 40); T.welt.tasche(); assert.match(T.welt.blatt.dinge.find(d => d.id === H).stoff, /nass/); assert.match(T.welt.blatt.pflege, /1 nass/); T.welt.pflege(); assert.match(T.welt.blatt.text, /trägt: Leinenhemd/);
  s.pakete.zimmer.stoff['zimmer-hose'] = { n: 80, o: 'leine' }; s.pakete.zimmer.stoff[H].f = 'rotwein';
  const farben = [], g = new Proxy({}, { get: (t, k) => t[k] ?? (k === 'fillRect' ? () => farben.push(t.fillStyle) : () => {}), set: (t, k, x) => { t[k] = x; return true; } });
  maleStoff(g, s, v.u.id, 100); assert.ok(farben.includes('#7A1F3D') && farben.includes('#8FD0F0'), 'Fleck in seiner Farbe, Tropfen');
  assert.deepEqual(waesche(fenster().find(f => f.eigen), { wetter: { regen: true }, min: 720, tag: 1 }, s).map(w => w[1]), ['hose'], 'von unten zu sehen');
  farben.length = 0; leine.boden(g, { L: { wind: null }, t: 0, view: { x0: 0, y0: 0, x1: 224, y1: 224 }, TILE: 32, karte: 'wing-3000', s }); assert.ok(farben.includes('#28282F'), 'Hose hängt'); assert.equal(waesche(fenster().find(f => f.eigen), { wetter: {}, min: 720, tag: 1 }, { flags: {}, pakete: {} }).length, 0);
  v.ebene.male(fakeG(), 'boden', v.st, 0);
});
