// Ibiza-Welt, Paket „dach“: was oben gilt (gesehen werden, Hitze, Sturm, nasse Ziegel, Nacht) und was es nur oben gibt (Ausblicke, Manolo, Funde, Sterne, Funk, Sammlung)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import { PLAN } from '../../js/ibiza/dach/plan.gen.js';
import { minute, security } from '../../js/ibiza/dach/oben.js';
import { feld, amRand, chance } from '../../js/ibiza/dach/hilfe.js';
import { testWelt, ohneZufall, KARTEN } from './hilfe.mjs';
ohneZufall();
const S = T => T.welt.stand, M = T => S(T).pakete.dach, W = (T, id) => K.leibVon(S(T), id).werte, ICH = 'christian';
const nimm = (T, re) => { const i = T.welt.blatt?.wahl?.findIndex(o => re.test(o.text)) ?? -1; assert.ok(i >= 0, `Option ${re} fehlt: ${JSON.stringify(T.welt.blatt?.wahl?.map(o => o.text))}`); assert.ok(!T.welt.blatt.wahl[i].aus, `Option ${re} gesperrt: ${T.welt.blatt.wahl[i].grund}`); T.welt.waehle(i); };
function los({ team = [ICH, 'hildegard'], zeit = '12:00', karte = 'dach', at = PLAN.start, rng = () => 0.1, tag = 'di', wetter = 'schoen' } = {}) { stelle({ versatz: 0 }); setWetter(wetter); const T = testWelt({ team, rng }); T.v = T.view(karte, at[0] + 0.5, at[1] + 0.5, team.length); T.welt.stelle({ zeit, tag, neu: true, ...(wetter !== 'schoen' && { wetter }) }); T.welt.takt(16); T.welt.zu(); return T; }
const G = F.gitter(KARTEN.dach), gesammelt = (T, e) => S(T).alben['dach-ueber']?.[`dach-u-${e}`] != null, aktiv = (T, z) => K.aktivVon(S(T), ICH).includes(z);
const felder = c => { const l = []; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (feld(x, y) === c && G.frei(x, y)) l.push([x, y]); return l; };
test.after(() => setWetter('schoen'));

test('Am Rand wird man von unten gesehen: tagsüber eine Tat mit Zeugen, nachts nicht, in der Mitte nie, mit Warnweste nie', () => {
  const rand = PLAN.stellen.poolsprung; assert.ok(amRand(...rand) && !amRand(...PLAN.daecher['fluegel-2000'].mitte));
  let r = 0.9; const wuerfel = () => r, mal = (x = {}) => { r = 0.9; const X = los({ at: rand, rng: wuerfel, ...x }); r = 0.001; return X; };
  const T = mal(); assert.equal(S(T).akte.length, 0, 'solange der Würfel hoch fällt, sieht keiner hoch'); const k = T.welt.kontext(); minute(k); assert.equal(S(T).akte.at(-1)?.was, 'Auf dem Dach herumgelaufen'); assert.ok(S(T).akte.at(-1).zeuge); assert.ok(S(T).zust['dach-gesehen']); assert.match(JSON.stringify(k.meld), /Zwei Schritte zurück/);
  const n = S(T).akte.length; minute(T.welt.kontext()); assert.equal(S(T).akte.length, n, 'nicht jede Minute neu');
  const N = mal({ zeit: '23:00' }); minute(N.welt.kontext()); assert.equal(S(N).akte.length, 0, 'nachts sieht keiner hoch');
  const I = mal({ at: PLAN.daecher['fluegel-2000'].mitte }); minute(I.welt.kontext()); assert.equal(S(I).akte.length, 0, 'in der Mitte nie');
  const V = mal(); r = 0.9; V.welt.stelle({ gib: { 'dach-weste': 1 } }); K.als(S(V), ICH, () => K.trage(S(V), 'dach-weste')); r = 0.001; minute(V.welt.kontext()); assert.equal(S(V).akte.length, 0, 'mit Warnweste ist man ein Handwerker');
  assert.ok(K.REG.dinge.get('dach-weste').tags.includes('kittel'));
});
test('Mittags auf dem Blech: heiße Sohlen ohne Schuhe, nicht auf Kies, nicht abends', () => {
  const blech = felder(':')[0], kies = PLAN.daecher.haupthaus.mitte; assert.ok(blech, 'es gibt Blechdächer');
  const T = los({ at: blech, zeit: '13:30' }); T.vor(1); assert.ok(aktiv(T, 'dach-sohlen')); assert.ok(K.REG.zustaende.get('dach-sohlen').tempo > 1);
  const A = los({ at: blech, zeit: '19:00' }); A.vor(1); assert.ok(!aktiv(A, 'dach-sohlen'));
  const Ki = los({ at: kies, zeit: '13:30' }); Ki.vor(1); assert.ok(!aktiv(Ki, 'dach-sohlen'));
});
test('Sturm: Auf dem Steg und am Rand weht es einen hinunter, Sprünge und Seilrutsche gehen nicht; nasse Ziegel bei Regen', () => {
  const steg = PLAN.stege.rohrbruecke.felder[2], T = los({ at: steg }); T.welt.tun({ wirkung: { loese: { 'chaos-sturm': 30 } } }); T.vor(1);
  if (K.REG.ereignisse.has('chaos-sturm')) { minute(T.welt.kontext()); assert.equal(T.e.versetzt.at(-1).karte, 'out', 'vom Steg geweht'); assert.ok(S(T).zaehler['dach-geweht'] >= 1);
    const X = los({ at: PLAN.fest.seilturm.at }); X.welt.tun({ wirkung: { loese: { 'chaos-sturm': 30 } } }); X.vor(1); X.welt.zu(); X.welt.punkt('dach-seilrutsche'); nimm(X, /geht gerade nicht/); assert.match(X.e.gesagt.join(' ') + (X.welt.blatt?.text || ''), /Wind/); }
  const zie = felder(',')[0]; assert.ok(zie, 'es gibt begehbare Ziegelränder');
  const R = los({ at: zie, wetter: 'regen', rng: () => 0.05 }); minute(R.welt.kontext()); assert.equal(R.e.versetzt.at(-1).karte, 'out'); assert.ok(S(R).zaehler['dach-gerutscht'] >= 1); assert.ok(S(R).zust['fahrt-blaetter']);
  const Tr = los({ at: zie, rng: () => 0.05 }); const n = Tr.e.versetzt.length; minute(Tr.welt.kontext()); assert.equal(Tr.e.versetzt.length, n, 'trocken hält der Ziegel');
});
test('Nachts ist es dunkel: Springen ist schwerer, dafür gibt es Sterne und den Funk am Mast', () => {
  const a = PLAN.stellen['sprung-dona'], T = los({ at: a }), Nt = los({ at: a, zeit: '23:00' }); assert.ok(chance(Nt.welt.kontext(), 0) < chance(T.welt.kontext(), 0));
  const St = los({ at: PLAN.stellen.sterne, zeit: '22:30' }); St.welt.punkt('dach-sterne'); assert.ok(St.welt.akt || St.welt.blatt, 'Sterne schauen lässt sich starten'); assert.ok(K.starte('dach-sterne', St.welt.kontext()).ok !== false);
  const Tg = los({ at: PLAN.stellen.sterne, zeit: '12:00' }); assert.equal(K.starte('dach-sterne', Tg.welt.kontext()).ok, false);
  const Fu = los({ at: PLAN.fest.funkmast.at, zeit: '23:00' }); Fu.welt.punkt('dach-funk'); assert.match(Fu.welt.blatt.text, /Funk der Security/); assert.ok(S(Fu).zust['dach-ueberblick']); assert.ok(gesammelt(Fu, 'funk'));
  const Ft = los({ at: PLAN.fest.funkmast.at, zeit: '12:00' }); Ft.welt.punkt('dach-funk'); assert.match(Ft.welt.blatt.text, /rauscht es nur/); assert.ok(!gesammelt(Ft, 'funk'));
});
test('Ausguck: sagt, wie viele unten sind und wo die Security steht; gibt Überblick (Wachen sehen einen schlechter); mit Fernglas die Namen', () => {
  const T = los({ at: PLAN.stellen['blick-pool-palace'], zeit: '11:00' }); T.welt.punkt('dach-blick-pool-palace'); assert.match(T.welt.blatt.text, /Pool Palace.*Leute.*Security/s); assert.ok(S(T).zust['dach-ueberblick']); assert.ok(K.REG.zustaende.get('dach-ueberblick').blick < 1);
  assert.ok(security(T.welt.kontext()).length > 10); const o = T.welt.blatt.wahl.find(x => /Fernglas/.test(x.text)); assert.ok(o.aus); assert.match(o.grund, /Fernglas/);
  T.welt.zu(); T.welt.stelle({ gib: { 'dach-fernglas': 1 } }); T.welt.punkt('dach-blick-pool-palace'); nimm(T, /Fernglas/);
  assert.ok(Object.keys(PLAN.stellen).filter(s => s.startsWith('blick-')).length >= 8);
});
test('Manolo: sitzt morgens in seinem Reich, erwischt einen auf dem Dach, lässt sich mit Dosenbier umstimmen; für den Dreizehner gibt es Schlüssel und Warnweste', () => {
  const T = los({ at: PLAN.stellen.manolo, zeit: '09:00' }), W_ = T.welt.figuren, f = W_.figs.find(x => x.def.id === 'dach-manolo'), p = F.stand(W_, f, T.welt.lage); assert.equal(p.karte, 'dach');
  T.welt.sprich('dach-manolo'); assert.match(T.welt.blatt.text, /Klimageräte|ruhig/); nimm(T, /wieder runter/); assert.match(T.welt.blatt.text, /Dreizehner/); T.welt.zu();
  assert.ok(K.REG.punkte.get('dach-dreizehner').at.length >= 1); T.welt.punkt('dach-dreizehner'); assert.equal(K.hat(S(T), 'dach-dreizehner'), 1);
  T.welt.zu(); T.welt.sprich('dach-manolo'); assert.match(T.welt.blatt.text, /mein Dreizehner/); nimm(T, /Zurückgeben/); assert.equal(K.hat(S(T), 'dach-schluessel'), 1); assert.equal(K.hat(S(T), 'dach-weste'), 1); assert.ok(gesammelt(T, 'manolo')); assert.equal(S(T).merk['dach-manolo'].freund, 1);
  const R = K.REG.wachen.get('dach-revier'); assert.equal(R.figur, 'dach-manolo'); assert.ok(!K.gilt(R.ausser, los({ zeit: '11:00' }).welt.kontext()), 'Fremde hält er an'); T.welt.zu(); assert.ok(K.gilt(R.ausser, { ...T.welt.kontext(), f: null }), 'Freunde nicht');
  // Wer am R gedreht hat, hört es am nächsten Tag von ihm
  const N = los({ at: PLAN.stellen['schrift-hinten'], zeit: '17:00' }); N.welt.punkt('dach-schrift'); nimm(N, /R am Ende lockern/); assert.equal(S(N).flags['dach-schrift'], 1); assert.ok(gesammelt(N, 'schrift')); N.welt.zu();
  N.welt.stelle({ zeit: '09:00', tag: 'mi' }); N.vor(1); assert.ok(!S(N).flags['dach-schrift']); assert.equal(S(N).merk['dach-manolo']?.schrift, 1); N.welt.sprich('dach-manolo'); assert.match(N.welt.blatt.text, /PLAYA RÜTHE/);
});
test('Funde, Nester, Katze, Taubenschlag, Glasdach: jedes tut etwas und steht danach in der Sammlung „Über den Dächern“', () => {
  const T = los({ zeit: '10:00' }); T.welt.punkt('dach-fund-0'); assert.equal(K.hat(S(T), 'dach-ball'), 1); T.welt.zu(); T.welt.punkt('dach-fund-2'); assert.equal(K.hat(S(T), 'dach-feder'), 1); T.welt.zu(); T.welt.punkt('dach-fund-3'); assert.equal(K.hat(S(T), 'dach-fernglas'), 1); T.welt.zu();
  assert.ok(!K.gilt(K.REG.punkte.get('dach-fund-3').wenn, T.welt.kontext()), 'das Fernglas liegt nur einmal da');
  T.welt.punkt('dach-nest-lobby'); nimm(T, /Ei anfassen/); assert.ok(S(T).zust['dach-moewen']); assert.ok(K.REG.zustaende.get('dach-moewen').blick > 1); assert.ok(gesammelt(T, 'nest')); T.welt.zu();
  T.welt.sprich('dach-katze'); nimm(T, /Feder hinhalten/); assert.equal(K.hat(S(T), 'dach-feder'), 0); assert.ok(gesammelt(T, 'katze')); T.welt.zu();
  T.welt.punkt('dach-taubenschlag'); assert.ok(gesammelt(T, 'tauben')); T.welt.zu(); T.welt.punkt('dach-glasdach'); assert.match(T.welt.blatt.text, /Nicht betreten/); assert.ok(gesammelt(T, 'glas')); T.welt.zu();
  T.welt.punkt('dach-marke-kongress'); assert.match(T.welt.blatt.text, /Kongresszentrum.*Hinunter: eine Steigleiter.*Stege/s); assert.ok(gesammelt(T, 'kongress')); T.welt.zu(); T.welt.punkt('dach-steg-rohrbruecke'); assert.ok(gesammelt(T, 'steg'));
  const Sa = K.REG.sammlungen.get('dach-ueber'); assert.equal(Sa.name, 'Über den Dächern'); assert.ok(Sa.eintraege.length >= 28); assert.equal(new Set(Sa.eintraege.map(e => e.id)).size, Sa.eintraege.length);
});
test('Figuren oben: Personal in der Pause, Möwen, Tauben und die Katze stehen auf begehbaren Feldern der Karte dach; bei Regen ist die Terrasse leer', () => {
  const T = los({ zeit: '13:30' }), W_ = T.welt.figuren, wo = id => F.stand(W_, W_.figs.find(x => x.def.id === id || x.id === id), T.welt.lage);
  for (const id of ['dach-loli', 'dach-maribel', 'dach-katze']) { const p = wo(id); assert.equal(p?.karte, 'dach', id); assert.ok(G.frei(Math.floor(p.x), Math.floor(p.y)), id); }
  assert.ok(W_.figs.filter(x => x.def.id === 'dach-moewen').length === 5 && W_.figs.filter(x => x.def.id === 'dach-tauben').length === 4);
  T.welt.sprich('dach-loli'); nimm(T, /nicht gesehen/); assert.equal(S(T).merk['dach-loli'].pakt, 1); T.welt.zu(); T.welt.sprich('dach-loli'); assert.match(T.welt.blatt.text, /Keiner hat keinen gesehen/);
  const R = los({ zeit: '13:30', wetter: 'regen' }), p = F.stand(R.welt.figuren, R.welt.figuren.figs.find(x => x.def.id === 'dach-loli'), R.welt.lage); assert.equal(p, null);
});
test('Fotomotive: mit der Kamera in der Hand stehen drei Motive auf dem Dach, eins davon nur nachts; sie zählen zur eigenen Sammlung, das Album von entdecken bleibt, wie es ist', () => {
  const T = los({ zeit: '12:00' }), k = () => T.welt.kontext(), p = id => K.REG.punkte.get(id); assert.ok(!K.gilt(p('dach-foto-schrift').wenn, k()), 'ohne Kamera kein Motiv');
  assert.ok(!K.REG.sammlungen.get('entdecken-fotos')?.eintraege.some(e => e.id.startsWith('dach-')));
  if (!K.REG.dinge.has('entdecken-kamera')) return;
  T.welt.stelle({ gib: { 'entdecken-kamera': 1 } }); K.als(S(T), ICH, () => K.trage(S(T), 'entdecken-kamera'));
  assert.ok(K.gilt(p('dach-foto-schrift').wenn, k())); assert.ok(!K.gilt(p('dach-foto-nacht').wenn, k())); T.welt.punkt('dach-foto-schrift'); assert.ok(gesammelt(T, 'foto-schrift')); assert.ok(!K.gilt(p('dach-foto-schrift').wenn, k()));
});
