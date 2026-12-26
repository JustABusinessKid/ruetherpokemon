// Ibiza-Welt, Paket „nachtleben“: Parade, Verlauf der Nacht, was der Pegel anrichtet, der Morgen danach, Bildschicht und Klang; am Ende der ganze Weg einer Nacht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE, hat, zugang } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { SCHICHTEN, schichtLicht } from '../../js/ibiza/bild/index.js';
import { lichtFuer } from '../../js/ibiza/licht.js';
import schicht, { abendorte, schrift } from '../../js/ibiza/nachtleben/bild.js';
import stadtKarte from '../../js/quest/karten/stadt.gen.js';
import { LETZTER_BUS, NACHTBUS } from '../../js/ibiza/ausflug/plan.js';
import { gehoert } from '../../js/ibiza/nachtleben/nacht.js';
import { fakeG, kleide, testWelt } from './hilfe.mjs';
import { N, ALBUM, nacht, nach, geh, punkt, sprich, waehle, kann, bestelle, fertig, steht, hatte, gesagt, laufe } from './nachtleben-hilfe.mjs';

const PARADE = N('parade'), heute = (T, key) => T.S().einmal[N(key)] === T.L().tag;
const alle = (T, id) => T.welt.figuren.figs.filter(f => f.def.id === id).map(f => F.stand(T.welt.figuren, f, T.L())).filter(Boolean);
const mitte = o => ORTE[o].spots.treff[0], weit = (p, q) => Math.hypot(p.x - q[0], p.y - q[1]);
const buch = T => T.S().buch.map(e => e.text).join('\n');
const naechsterTag = T => { T.welt.zu(); const t0 = T.L().tag; for (let i = 0; i < 400 && T.L().tag === t0; i++) T.vor(15); T.vor(1); T.vor(1); assert.equal(T.L().tag, t0 + 1); };

test('Parade um 22:00: Stelzen, Trommler, Zettelverteiler und Menge ziehen vom Mercat Vell durch La Marina zum Hafen; die Menge ist ein Gedränge, wie die Jagd es zählt', () => {
  const T = nacht({ zeit: '22:03', ort: 'stadt.anleger' }); laufe(T, 1); assert.ok(T.L().ereignisse.includes(PARADE)); assert.equal(REG.ereignisse.get(PARADE).ort, 'stadt.mercat-vell', 'steht mit dem Ort im Tagesprogramm, an dem sie losgeht');
  const zug = () => ['vortaenzer', 'stelzen', 'trommler', 'menge', 'verteiler', 'langfinger'].flatMap(id => alle(T, N(id)));
  const dicht = () => zug().filter(p => F.sichtbar(T.welt.figuren, T.L(), 'stadt', { x0: p.x - 2.5, y0: p.y - 2.5, x1: p.x + 2.5, y1: p.y + 2.5 }, { n: 0 }).length >= 5).length; // so zählt die Jagd ein Gedränge (welt.js menge)
  assert.equal(zug().length, 1 + 2 + 4 + 12 + 1 + 1); assert.ok(zug().filter(p => weit(p, mitte('stadt.mercat-vell')) < 18).length >= 20, 'alle am Mercat Vell');
  T.welt.stelle({ zeit: '22:26' }); T.welt.takt(16); laufe(T, 1); const trasto = zug().filter(p => weit(p, mitte('stadt.bar-09')) < 12).length; assert.ok(trasto >= 12, `22:26: der Zug staut sich in La Marina vor El Trasto (${trasto})`);
  assert.ok(dicht() >= 10, `dort ist Gedränge: Wer mittendrin steht, den sieht kein Verfolger (${dicht()})`);
  T.welt.stelle({ zeit: '22:38' }); T.welt.takt(16); laufe(T, 1); const hafen = zug().filter(p => weit(p, mitte('stadt.obelisk')) < 22).length; assert.ok(hafen >= 12, `22:38: am Hafen beim Obelisken (${hafen})`);
  T.welt.stelle({ zeit: '23:05' }); T.welt.takt(16); assert.equal(alle(T, N('stelzen')).length + alle(T, N('vortaenzer')).length, 0, 'vorbei'); assert.equal(steht(T, N('verteiler'))?.ort, 'stadt.obelisk', 'der Verteiler bleibt am Obelisken');
  const R = nacht({ zeit: '22:05', ort: 'stadt.mercat-vell', wetter: 'regen' }); assert.ok(!R.L().ereignisse.includes(PARADE), 'bei Regen fällt sie aus'); assert.equal(alle(R, N('trommler')).length, 0); assert.equal(steht(R, N('verteiler'))?.ort, 'stadt.mercat-vell');
});

test('Wer der Parade nahe kommt, hat sie gesehen; der Langfinger im Gedränge nimmt Geld mit, nur an Hildegards Handtasche kommt er nicht vorbei', () => {
  const T = nacht({ zeit: '22:04', ort: 'stadt.mercat-vell', team: ['christian', 'micha'], n: 2 }); laufe(T, 1);
  const s = alle(T, N('vortaenzer'))[0]; geh(T, 'stadt', s.x + 1, s.y); laufe(T, 3); assert.ok(hatte(T, 'parade')); assert.match(buch(T), /Die Parade gesehen/);
  const l = alle(T, N('langfinger'))[0]; geh(T, 'stadt', l.x + 0.5, l.y); laufe(T, 3); assert.ok(heute(T, 'bestohlen')); assert.equal(T.e.sats, 20000 - 400); assert.match(buch(T), /angerempelt/);
  const H = nacht({ zeit: '22:04', ort: 'stadt.mercat-vell', team: ['hildegard', 'christian'], n: 2 }); laufe(H, 1); const q = alle(H, N('langfinger'))[0]; geh(H, 'stadt', q.x + 0.5, q.y); laufe(H, 3);
  assert.equal(H.e.sats, 20000); assert.ok(hatte(H, 'langfinger')); assert.match(buch(H), /Hildegards Handtasche/);
});

test('Der Verlauf der Nacht steht unter „Man hört“ und wird angesagt: Sonnenuntergang, erste Runde, Parade, voll, letzter Bus, die, die bleiben', () => {
  const H = testWelt({}); H.view('out', 60, 60, 1); H.welt.stelle({ zeit: '18:00', tag: 'fr' }); H.welt.takt(16);
  const imHotel = gehoert(H.welt.kontext()); assert.equal(imHotel.length, 1); assert.match(imHotel[0].text, /Ibiza-Stadt.*Parade.*00:10/); assert.equal(imHotel[0].ort, 'stadt.hippiemarkt');
  H.welt.stelle({ zeit: '11:00' }); assert.equal(gehoert(H.welt.kontext()).length, 0, 'vormittags weiß es keiner');
  const T = nacht({ zeit: '19:30', ort: 'stadt.anleger' }), hoert = () => gehoert(T.welt.kontext()).map(z => z.text).join(' | ');
  assert.match(hoert(), /Sonnenuntergang um 20:12.*Erste Runde/); T.welt.heute(); assert.equal(T.welt.blatt?.art, 'heute'); assert.ok(T.welt.blatt.gehoert.some(g => /Erste Runde/.test(g.text)), 'im Blatt „Heute“'); T.welt.zu();
  T.welt.stelle({ zeit: '20:13' }); T.vor(1); T.vor(1); assert.match(gesagt(T), /Die Sonne ist weg/);
  T.welt.stelle({ zeit: '22:10' }); T.vor(1); assert.match(hoert(), /Parade.*Es Soterrani/);
  T.welt.stelle({ zeit: '23:01' }); T.vor(1); T.vor(1); assert.match(gesagt(T), /Jetzt ist es voll/); assert.match(hoert(), /letzte Bus zum Hotel fährt um 00:10/);
  T.welt.stelle({ zeit: '23:51' }); T.vor(1); T.vor(1); assert.match(gesagt(T), /Noch zwanzig Minuten bis zum letzten Bus/); assert.ok(!heute(T, 'geblieben'));
  T.welt.stelle({ zeit: '00:12' }); T.vor(1); T.vor(1); assert.match(gesagt(T), /Der letzte Bus ist weg/); assert.ok(heute(T, 'geblieben') && hatte(T, 'geblieben')); assert.match(hoert(), /Der Bus ist weg/); assert.ok(T.S().kennt.includes('stadt.taxistand'));
});

test('Zu viel im Kopf: Man singt in der Gasse, verliert, was lose in der Tasche steckt, und steigt in den falschen Bus (außer Rufus hat gewarnt)', () => {
  const T = nacht({ zeit: '23:10', ort: 'stadt.sa-penya', rng: () => 0.05 }); T.welt.stelle({ werte: { pegel: 70 } }); T.vor(1); T.vor(1);
  assert.ok(heute(T, 'gesungen') && hatte(T, 'gesungen')); assert.match(gesagt(T), /Hildegard singt vor/); assert.ok((T.S().ruf.nachtleben || 0) < 0); const n = T.e.gesagt.length; T.vor(1); T.vor(1); assert.ok(!gesagt(T).slice(0).split('Hildegard singt vor')[2], 'einmal je Nacht');
  T.welt.stelle({ werte: { pegel: 92 }, gib: { dosenbier: 2 }, flag: { [N('zuletzt')]: 'stadt.bar-03' } }); const d = hat(T.S(), 'dosenbier'); T.vor(1); T.vor(1);
  assert.equal(hat(T.S(), 'dosenbier'), d - 1); assert.equal(T.S().flags[N('fund')], 'dosenbier'); assert.equal(T.S().flags[N('fund-bar')], 'stadt.bar-03', 'es liegt in der Bar, in der man zuletzt war');
  T.welt.stelle({ zeit: '20:30', tag: 'sa', werte: { pegel: 0 } }); nach(T, 'stadt.bar-03', 'theke'); sprich(T, N('wirt-03')); waehle(T, /liegen geblieben/); T.welt.zu(); assert.equal(hat(T.S(), 'dosenbier'), d);
  const B = nacht({ zeit: '23:40', ort: 'stadt.kai-west', rng: () => 0.9 }); B.welt.stelle({ werte: { pegel: 90 } }); nach(B, 'stadt.bushalt'); laufe(B, 1);
  assert.ok(heute(B, 'falschbus') && hatte(B, 'bus')); assert.match(gesagt(B), /Drei im Fenster/); assert.ok(weit(B.v.u, mitte('stadt.taxistand')) < 3, 'Endstation Taxistand'); laufe(B, 6); assert.ok(B.L().min >= 23 * 60 + 60, `25 Minuten im Kreis (${B.L().zeit})`);
  const G = nacht({ zeit: '23:40', ort: 'stadt.kai-west', rng: () => 0.9 }); G.S().einmal[N('gewarnt')] = G.L().tag; G.welt.stelle({ werte: { pegel: 90 } }); nach(G, 'stadt.bushalt'); laufe(G, 1); assert.ok(!hatte(G, 'bus')); assert.match(gesagt(G), /Rufus hatte recht/);
  const N0 = nacht({ zeit: '23:40', ort: 'stadt.kai-west' }); nach(N0, 'stadt.bushalt'); laufe(N0, 1); assert.ok(!heute(N0, 'falschbus'), 'nüchtern passiert das nicht');
});

test('Der nächste Morgen kennt die Nacht: Kater nach drei Bars, das Hotel weiß vom Gesang, der Türsteher vom Rauswurf', () => {
  const T = nacht({ zeit: '20:30', ort: 'stadt.bar-01', platz: 'theke', rng: () => 0.99 });
  bestelle(T, N('karte-01'), /Schiefer Anker/); nach(T, 'stadt.bar-02', 'theke'); bestelle(T, N('karte-02'), /Pint/); nach(T, 'stadt.bar-08', 'theke'); bestelle(T, N('karte-08'), /Verlängerung/);
  assert.ok(T.S().heute.n[N('in-01')] && T.S().heute.n[N('in-02')] && T.S().heute.n[N('in-08')]); T.S().einmal[N('gesungen')] = T.L().tag; T.S().einmal[N('raus')] = T.L().tag;
  const k0 = T.S().leib.christian?.werte?.kater ?? T.S().werte.kater; T.vor(1); assert.ok(heute(T, 'unterwegs'));
  naechsterTag(T);
  assert.match(buch(T), /Drei Bars, drei Sorten/); assert.ok(T.S().werte.kater > k0 + 5, `Kater (${T.S().werte.kater})`);
  assert.equal(T.S().merk['familie-hildegard']?.nachtlied, 1); assert.equal(T.S().merk['gaeste-rezeption']?.nachtlied, 1); assert.match(buch(T), /Der Busfahrer hat erzählt/); assert.equal(T.S().merk[N('tuersteher')]?.raus, 1);
  assert.ok(REG.anhang.some(a => a.paket === 'nachtleben' && a.figur === 'familie-hildegard' && a.nah?.length), 'Hildegard spricht es im Hotel an');
});

test('Bildschicht „nachtleben“: tags Rollladen, nachts Leuchtschrift, Lichterketten und Schimmer an allen elf Orten, im Keller die Lichtorgel; nichts wirft ohne Ansicht', () => {
  assert.ok(SCHICHTEN.includes(schicht)); assert.deepEqual(schicht.karten, ['stadt', 'stadt-club']);
  const B = abendorte(); assert.equal(B.length, 11); for (const b of B) { assert.match(b.wort, /^[A-Z ]{5,16}$/, b.wort); assert.ok(Math.abs(b.dx) + Math.abs(b.dy) === 1, `${b.name}: Fassade neben der Tür`); }
  const mal = (karte, min, view) => { const g = fakeG(), n = { rect: 0 }; g.fillRect = () => { n.rect++; }; const c = { L: { min, tag: 4, wt: 4 }, t: 4321, echt: 4321, TILE: 32, karte, view, hell: lichtFuer(min) }; schicht.boden(g, c); schicht.kronen(g, c); const licht = schicht.licht(c).length; assert.ok(schichtLicht(karte, c).length >= licht, 'mit allen Schichten der Karte zusammen'); return { n: n.rect, licht, c }; }; // hell: wie welt.js bildC es jeder Schicht mitgibt
  const an = B[0], V = { x0: an.fx - 8, y0: an.fy - 8, x1: an.fx + 8, y1: an.fy + 8 };
  const tag = mal('stadt', 13 * 60, V), abend = mal('stadt', 19 * 60 + 30, V), spaet = mal('stadt', 23 * 60, V), woanders = mal('stadt', 23 * 60, { x0: 0, y0: 0, x1: 10, y1: 10 });
  assert.ok(tag.n > 5 && tag.n < 40, `tags nur der Rollladen (${tag.n})`); assert.equal(tag.licht, 0); assert.ok(abend.n > tag.n, 'abends offene Front und Gäste'); assert.equal(abend.licht, 0, 'vor acht noch kein Licht');
  assert.ok(spaet.n > abend.n + 40, `nachts Schrift und Kette (${spaet.n})`); assert.ok(spaet.licht >= 2); assert.equal(woanders.n, 0, 'außerhalb des Ausschnitts wird nichts gemalt'); assert.ok(spaet.n < 600, `sparsam: ${spaet.n} Rechtecke`);
  const club = mal('stadt-club', 23 * 60, { x0: 0, y0: 0, x1: 24, y1: 16 }), zu = mal('stadt-club', 14 * 60, { x0: 0, y0: 0, x1: 24, y1: 16 }); assert.ok(club.n > 30 && club.licht >= 6); assert.equal(zu.n + zu.licht, 0, 'tagsüber steht die Orgel');
  assert.doesNotThrow(() => { schicht.boden(fakeG(), { L: { min: 1400, tag: 1 }, t: 0, TILE: 32, karte: 'stadt' }); schicht.licht({ L: { min: 1400, tag: 1 }, t: 0, karte: 'stadt' }); });
  const t0 = performance.now(); for (let i = 0; i < 200; i++) { const g = fakeG(); schicht.boden(g, spaet.c); schicht.kronen(g, spaet.c); schicht.licht(spaet.c); } assert.ok((performance.now() - t0) / 200 < 4, 'unter 4 ms je Bild in Node');
});

test('Die Parade zieht als Zug über die fertige Karte: Wer vorangeht, bricht mit den anderen auf, geht jeden Schritt zu Fuß über begehbare Felder und springt nie', () => {
  const T = nacht({ zeit: '21:59', ort: 'stadt.bar-09' }), M = stadtKarte.layouts[0].map, frei = p => '.:=_P'.includes(M[Math.floor(p.y)][Math.floor(p.x)]);
  const vor = () => alle(T, N('vortaenzer'))[0], rest = () => ['stelzen', 'trommler', 'menge'].flatMap(id => alle(T, N(id)));
  let alt = null, sprung = 0, fern = 0, gesehen = 0;
  for (let i = 0; i < 41 * 10; i++) { // 41 Urlaubsminuten in halben Sekunden, ohne die Uhr zu stellen: so sieht es, wer danebensteht
    laufe(T, 0.5); const p = vor(); if (!p) { alt = null; continue; } gesehen++;
    if (alt) sprung = Math.max(sprung, Math.hypot(p.x - alt.x, p.y - alt.y)); alt = p;
    const R = rest(); assert.equal(R.length, 18); fern = Math.max(fern, Math.min(...R.map(q => Math.hypot(q.x - p.x, q.y - p.y))));
    for (const q of [p, ...R]) assert.ok(frei(q), `${T.L().zeit}: ${q.x.toFixed(1)},${q.y.toFixed(1)} liegt nicht auf der Gasse`);
  }
  assert.ok(gesehen > 380, `die ganze Parade lang da (${gesehen})`); assert.ok(sprung < 2.5, `kein Sprung (größter Schritt in einer halben Sekunde: ${sprung.toFixed(1)} Felder)`);
  assert.ok(fern < 14, `der Vortänzer bleibt beim Zug (größter Abstand zum Nächsten: ${fern.toFixed(1)} Felder; alle brechen binnen fünf Sekunden auf)`);
  const z = steht(T, N('verteiler')); assert.ok(z && Math.hypot(z.x - 234.5, z.y - 296.5) < 12, 'der Mann mit den Zetteln ist mit am Obelisken angekommen');
});

test('Die Leuchtschrift hängt an jedem der elf Abendorte auf dem gezeichneten Haus, nicht über der Gasse', () => {
  const M = stadtKarte.layouts[0].map;
  for (const b of abendorte()) { // die Schrift ist w × 10 Bildpunkte groß: Mitte oder eine Ecke liegt auf einem Hausfeld
    const s = schrift(b, 32), P = [[s.x0 + s.w / 2, s.y0 + 5], [s.x0, s.y0], [s.x0 + s.w, s.y0], [s.x0, s.y0 + 10], [s.x0 + s.w, s.y0 + 10]].map(([x, y]) => [x / 32, y / 32]);
    assert.ok(P.some(([x, y]) => M[Math.floor(y)][Math.floor(x)] === '#'), `${b.name}: Schrift bei ${P[0].map(v => v.toFixed(1))} hängt über der Gasse`);
  }
});

test('Was die Nacht über den Bus sagt, stimmt mit dem Fahrplan des Pakets ausflug: letzter Bus 00:10, danach Taxi und Nachtbus', () => {
  const um = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, letzter = um(LETZTER_BUS), nachtbus = um(NACHTBUS);
  const T = nacht({ zeit: '23:30', ort: 'stadt.anleger' }), bus = gehoert(T.welt.kontext()).find(z => z.ort === 'stadt.bushalt'); assert.ok(bus.text.includes(letzter) && bus.text.includes(nachtbus), bus.text); assert.equal(bus.wann, `23:00 bis ${letzter}`);
  const S = nacht({ zeit: '00:04', ort: 'stadt.anleger' }); S.vor(1); S.vor(1); assert.ok(!/zwanzig Minuten/.test(gesagt(S)), 'wer um 00:05 ankommt, hört nichts von zwanzig Minuten'); assert.match(gesagt(S), new RegExp(`letzte Bus fährt gleich: ${letzter}`));
  T.welt.stelle({ zeit: '00:11' }); T.vor(1); T.vor(1); const weg = gesagt(T).split('\n').find(z => /letzte Bus ist weg/.test(z)); assert.ok(weg?.includes(nachtbus), `wer bleibt, erfährt vom Nachtbus: ${weg}`);
});

test('Musik und Geräusche über die Töne des Rahmens: jede Bar klingt anders, der Keller wummert, die Parade trommelt', () => {
  const klang = o => REG.orte.get(o).klang;
  for (const b of abendorte()) assert.ok(klang(b.ort).some(k => k.musik || k.rauschen), b.name);
  assert.ok(klang('stadt-club').some(k => k.musik?.bpm === 128)); assert.ok(klang('stadt.hippiemarkt')[0].wenn.ereignis === PARADE, 'die Trommeln übertönen den Markt');
  assert.ok(new Set(abendorte().map(b => JSON.stringify(klang(b.ort).filter(k => k.wenn?.zeit)))).size >= 11);
});

test('Jeder Rüther ist nachts er selbst: eigene Sprüche in Bars, Gassen und Keller', () => {
  const S = REG.sprueche.filter(s => s.paket === 'nachtleben');
  for (const wer of ['hildegard', 'viktor', 'christian', 'micha', 'ramona']) assert.ok(S.filter(s => s.wer === wer).length >= 4, wer);
  const k = nacht({ zeit: '23:10', ort: 'stadt-club', platz: 'treff' }).welt.kontext(); assert.ok(S.some(s => s.wer === 'viktor' && k && /Lehne/.test(typeof s.sagt === 'function' ? s.sagt(k) : s.sagt)));
  const c = S.find(s => s.wer === 'christian' && typeof s.sagt === 'function'); assert.match(c.sagt(k), /1\.2k Sats/, 'Christian rechnet mit dem Preis von jetzt');
});

test('Sammlung „Nachtleben“: vierzig Einträge, jeder mit Hinweis, drei Belohnungen', () => {
  const A = REG.sammlungen.get(ALBUM); assert.equal(A.name, 'Nachtleben'); assert.equal(A.eintraege.length, 40); assert.ok(A.eintraege.every(e => e.hinweis && e.text)); assert.equal(A.belohnung.length, 3);
  assert.equal(A.eintraege.filter(e => /-s-bar-/.test(e.id)).length, 11);
});

test('Der ganze Weg: ankommen, erste Runde, Bändchen, Bühne, Parade, an der Schlange vorbei in den Keller, tanzen, hinter die Kordel, Notausgang, Bus verpasst; der Morgen weiß es', () => {
  const T = nacht({ zeit: '19:05', tag: 'fr', ort: 'stadt.anleger', team: ['hildegard', 'christian', 'viktor'] }); kleide(T, 'zimmer-hose'); T.vor(1); assert.ok(heute(T, 'unterwegs'));
  nach(T, 'stadt.bar-01', 'theke'); bestelle(T, N('karte-01'), /Hafenwasser/); sprich(T, N('gast-01')); waehle(T, /Einen ausgeben/); T.welt.zu();
  T.welt.stelle({ zeit: '21:05' }); nach(T, 'stadt.mercat-vell'); sprich(T, N('verteiler')); waehle(T, /Bändchen nehmen/); T.welt.zu();
  nach(T, 'stadt.bar-03', 'theke'); bestelle(T, N('karte-03'), /Bühnenwasser/); sprich(T, N('wirt-03')); waehle(T, /offene Bühne/); T.welt.zu(); assert.ok(hatte(T, 'held'), 'mit Mut und Würfel 0,1 steht der Laden');
  T.welt.stelle({ zeit: '22:04' }); T.vor(1); const s = alle(T, N('vortaenzer'))[0]; geh(T, 'stadt', s.x + 1, s.y); laufe(T, 3); assert.ok(hatte(T, 'parade'));
  nach(T, 'stadt.bar-04'); assert.ok(zugang('stadt-club', T.welt.kontext()).ok, 'Bändchen: an der Schlange vorbei'); geh(T, 'stadt-club', 9.5, 13.5); assert.ok(hatte(T, 'drin'));
  punkt(T, N('tanzflaeche')); fertig(T); sprich(T, N('kordel')); waehle(T, /auf der Bühne gesungen/); T.welt.zu(); assert.ok(zugang('stadt-club.vip', T.welt.kontext()).ok);
  punkt(T, N('notausgang')); T.welt.zu(); assert.equal(T.e.versetzt.at(-1)?.karte ?? T.e.versetzt.at(-1)?.[0], 'stadt'); nach(T, 'stadt.sa-penya');
  T.welt.stelle({ zeit: '00:12' }); T.vor(1); T.vor(1); assert.ok(hatte(T, 'geblieben')); const n = Object.keys(T.S().alben[ALBUM]).length; assert.ok(n >= 10, `${n} Einträge in einer Nacht`);
  assert.ok(T.S().lohn?.[ALBUM] != null || T.e.sats > 0); assert.equal(T.S().einmal[N('gesungen')], T.L().tag);
  naechsterTag(T); assert.equal(hat(T.S(), N('bandchen')), 0, 'das Bändchen ist am Morgen Papier'); assert.equal(T.S().merk['familie-hildegard']?.nachtlied, 1); assert.match(buch(T), /In Sa Penya summen sie heute den Refrain/);
  assert.ok(T.S().flags[N('luke')], 'und die Luke kennt man jetzt auch');
});
