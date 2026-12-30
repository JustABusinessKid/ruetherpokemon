// Park-Simulation, Verbund: ein Test je Zustellung und je Feld, das über Modulgrenzen wirkt. Übergabe: docs/park/sim-bund.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PARK } from './sim-hilfe.mjs';
import { bund, um, uhr, werte, zahl, mitleser } from './sim-bund-hilfe.mjs';
import { LESEN } from '../../js/park/sim/bund.js';
import { P } from '../../js/park/sim/gaeste/kern.js';
import { eintreff } from '../../js/park/sim/sicherheit/eintreff.js';

const MODI = ['casual', 'simulation'], KABEL = { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: '408/249-448/206' };
const ablauf = (b, art) => b.lies('sicherheit').ablaeufe.find((a) => a.art === art);
/** Störfall auslösen und bis zu seinem Ende laufen; jede Frage bekommt die Antwort aus wahl, sonst die Vorgabe. */
function fall(b, art, { einzeln = {}, wahl = {}, bis = 1430, je } = {}) {
  b.ok('sicherheit', { art: 'ausloesen', ablauf: art, ...einzeln }); let ende = null;
  b.bis(1, bis, (m) => { const a = ablauf(b, art); if (!a) ende ??= m; je?.(m, a); if (a?.entscheidung && b.ctx.modus !== 'casual') b.ok('sicherheit', { art: 'entscheid', ablauf: a.id, wahl: wahl[a.schritt] ?? a.entscheidung.vorgabe }); });
  return ende;
}
const von = (b, art) => b.ereignisse.filter((e) => e.art === art);

test('LESEN stimmt in beide Richtungen: Jede Zeile wird von ihrem Leser gelesen, und kein Modul liest gezielt ein Feld, das nicht dasteht', () => {
  const m = mitleser();
  try {
    const b = bund({ modus: 'simulation', seed: 5 }).bis(1, 610); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }); b.bis(1, 720);
    b.ok('netze', KABEL); b.ok('bahnen', { art: 'notstopp', bahn: 'Volldampf' }); b.bis(1, 760); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'bahn' }); b.bis(1, 960); b.ok('netze', { art: 'stoerung', was: 'rohrbruch', netz: 'wasser' }); b.bis(2, 5);
  } finally { m.ende(); }
  const teile = (s) => { const i = s.indexOf(' '), j = s.lastIndexOf(' '); return [s.slice(0, i), s.slice(i + 1, j), s.slice(j + 1)]; }, deckt = (feld, p) => p === feld || p.startsWith(feld + '.');
  const gelesen = [...m.gelesen].map(teile), gezielt = [...m.gezielt].map(teile);
  assert.deepEqual(LESEN.filter(([v, feld, an]) => !gelesen.some(([w, p, a]) => w === v && a === an && deckt(feld, p))).map((z) => z.slice(0, 3).join(' ')), [], 'steht in LESEN, aber niemand liest es');
  assert.deepEqual(gezielt.filter(([w, p, a]) => !LESEN.some(([v, feld, an]) => w === v && a === an && deckt(feld, p))).map((z) => z.join(' ')).sort(), [], 'gelesen, aber nicht in LESEN');
  assert.equal(new Set(LESEN.map((z) => z.slice(0, 3).join(' '))).size, LESEN.length, 'keine Zeile doppelt');
});

test('Kabel durch, danach fällt der ganze Park aus: Der Ausfall kommt trotz des Schnitts in den Netzen an, danach läuft alles wieder', (t) => {
  for (const modus of MODI) {
    const b = um(720, modus); b.ok('netze', KABEL); b.bis(1, 730); assert.equal(b.lies('netze').strom.quelle, 'netz'); assert.equal(b.kuechen().length, 2);
    b.ok('sicherheit', { art: 'ausloesen', ablauf: 'strom', ausMin: 60 }); b.bis(1, 735);
    assert.equal(b.lies('netze').strom.quelle, 'notstrom'); assert.ok(b.kuechen().length >= 15, String(b.kuechen())); assert.equal(zahl(b.bahnen(), (f) => f.status === 'offen'), 0);
    let netz = null, da = null; b.bis(1, 1080, (m) => { if (b.lies('netze').strom.quelle === 'netz') netz ??= m; if (netz && !b.kuechen().length && zahl(b.bahnen(), (f) => f.status === 'offen') >= 12) da ??= m; });
    assert.ok(netz >= 780 && netz < 800, String(netz)); assert.ok(da, modus); assert.deepEqual(b.pruefe(), []); t.diagnostic(`${modus}: Schnitt 12:00, Ausfall 12:10, Netz wieder da ${uhr(netz)}, alles wieder normal ${uhr(da)}`);
  }
});

// leitung taktet vor gaeste: Sie zeigt den Stand der Minute davor.
const FAELLE = {
  'normaler Tag': () => {}, 'Räumung': (b) => b.ok('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true }), 'Räumung um 14:30': (b) => b.ok('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true }), 'Stromausfall 120 Minuten': (b) => b.ok('sicherheit', { art: 'ausloesen', ablauf: 'strom', ausMin: 120 }),
  'alle Ware weg': (b) => { const w = b.z.m.betrieb.w; for (const feld of ['ku', 'tl']) w[feld].forEach((x, i) => { w.bilanz.verworfen += x; w[feld][i] = 0; }); },
  'jede zweite Ware weg': (b) => { const w = b.z.m.betrieb.w; for (const feld of ['ku', 'tl']) w[feld].forEach((x, i) => { if (i % 2) return; w.bilanz.verworfen += x; w[feld][i] = 0; }); },
  'plus 70 auf alles': (b) => b.ok('leitung', { art: 'plus70' }), 'Kesselhaus dreimal so teuer': (b) => { for (let i = 0; i < 3; i++) b.ok('leitung', { art: 'plus70', was: 'kesselhaus' }); }, 'Einlassgrenze 3.500': (b) => b.ok('leitung', { art: 'einlassgrenze', wert: 3500 }),
};
test('Eine Zählung: Gäste und Umsatz in leitung sind in jeder Minute die von gaeste, auch bei Räumung, Stromausfall, leeren Küchen und neuen Preisen', (t) => {
  for (const modus of MODI) {
    const erg = {};
    for (const [name, tu] of Object.entries(FAELLE)) {
      const b = um(/14:30/.test(name) ? 870 : /Tag|70|Grenze|grenze/.test(name) ? 600 : 720, modus), vorher = b.lies('gaeste'), stand = () => { const g = b.lies('gaeste'); return { imPark: g.imPark, heute: g.eingelassen, gastro: g.umsatz.gastro, shops: g.umsatz.shop }; }; let davor = stand(), hoch = 0;
      tu(b); b.bis(1, 1195, (m) => { const l = b.lies('leitung'); for (const [k, x] of [['imPark', l.gaeste.imPark], ['heute', l.gaeste.heute], ['gastro', l.umsatz.sparten.gastro], ['shops', l.umsatz.sparten.shops]]) assert.ok(Math.abs(x - davor[k]) <= 1, `${modus}, ${name}, ${uhr(m)}, ${k}: leitung ${x}, gaeste ${davor[k]}`); davor = stand(); hoch = Math.max(hoch, davor.imPark); });
      assert.deepEqual(b.pruefe(), [], name); erg[name] = { ...davor, hoch, zufrieden: b.lies('leitung').zufriedenheit.heute, seit: davor.gastro - vorher.umsatz.gastro };
    }
    const n = erg['normaler Tag'], gegen = (name, k) => erg[name][k] / n[k];
    // Nach der Räumung um 12 Uhr kommen die Tagesgäste zurück, das Mittagsgeschäft ist trotzdem weg. Öffnet der Park erst nach 15 Uhr wieder, bleiben sie fort.
    assert.ok(gegen('Räumung', 'gastro') < 0.9 && gegen('Räumung', 'gastro') > 0.7, String(gegen('Räumung', 'gastro'))); assert.ok(gegen('Räumung um 14:30', 'gastro') < 0.6, String(gegen('Räumung um 14:30', 'gastro'))); assert.ok(gegen('Stromausfall 120 Minuten', 'gastro') < 0.9); assert.ok(gegen('alle Ware weg', 'seit') < 0.2 && gegen('jede zweite Ware weg', 'seit') < 0.7 && erg['jede zweite Ware weg'].zufrieden < n.zufrieden && erg['alle Ware weg'].zufrieden < n.zufrieden);
    // Teurer heißt weniger Gäste, auch mitten am Tag; ein teures Kesselhaus bringt mehr je Essen; die Grenze hält.
    assert.ok(gegen('plus 70 auf alles', 'heute') < 0.8, String(gegen('plus 70 auf alles', 'heute'))); assert.ok(gegen('Kesselhaus dreimal so teuer', 'gastro') > 1.05, String(gegen('Kesselhaus dreimal so teuer', 'gastro'))); assert.ok(erg['Einlassgrenze 3.500'].hoch <= 3500 && n.hoch > 6000);
    t.diagnostic(`${modus}: ${Object.entries(erg).map(([k, e]) => `${k} ${e.heute} Gäste, Gastronomie ${e.gastro} Euro`).join('; ')}`);
  }
});

const zu = (l) => l.tore.map((x) => (x.zu ? 'z' : 'o')).join(''), streife = (b) => zahl(b.lies('sicherheit').teams, (x) => x.aufgabe === 'Streife in Zivil');
const im = (b, k) => { const s = b.lies('betrieb').stationen[k]; return s.ist + s.pause; };
test('Öffnungszeit des Parks: Zentrale, Personal, Bahnen und Gäste richten sich nach der Leitung', (t) => {
  for (const [auf, schluss] of [[480, 1380], [540, 1020], [600, 1080], [840, 1320]]) {
    const b = bund(); b.ok('leitung', { art: 'oeffnung', von: auf, bis: schluss }); let meist = 0;
    b.bis(1, 1440, (m) => {
      const s = b.lies('sicherheit'), p = b.lies('betrieb'), offen = m >= auf + 2 && m < schluss, wo = `${uhr(auf)} bis ${uhr(schluss)}, ${uhr(m)}`; if (m % 5) return;
      assert.equal(zu(b.lies('gaeste')), zu(s), wo); assert.deepEqual(b.pruefe(), [], wo);
      if (m < 420) assert.equal(zu(s), 'zzzzzz', wo); else if (m >= auf - 25 && m < schluss) assert.equal(zu(s), 'oooooo', wo); else if (m < auf - 30) assert.equal(zu(s), 'zooooo', wo); else if (m > schluss) assert.equal(zu(s).slice(1), 'zzzzz', wo);
      if (m !== auf && m !== schluss) assert.equal(streife(b), offen ? 3 : 0, wo); assert.equal(p.offen, m + 1 >= auf && m + 1 < schluss, wo);
      if (offen && m > auf + 60) meist = Math.max(meist, p.toiletten.laengsterAbstand);
      // Bis zur letzten Minute steht an jeder Bahn jemand am Bedienstand, und fast alle fahren.
      if (m === schluss - 5) { for (const f of werte(p.bahnen)) assert.ok(f.frei, wo); for (const k of ['dive', 'volldampf', 'inka', 'einlass', 'info-hafen', 'schiffskammer', 'rein-hafen']) assert.ok(im(b, k) > 0, `${wo}, ${k}`); assert.ok(zahl(b.bahnen(), (f) => f.status === 'offen') >= 12, wo); }
      if (m === schluss + 10) assert.equal(zahl(b.bahnen(), (f) => f.status === 'offen'), 0, wo);
    });
    const punkt = (art) => von(b, 'betrieb-programm').find((e) => e.punkt === art)?.minute;
    assert.deepEqual([punkt('rundgang'), punkt('tor'), punkt('parkschluss')], [auf - 30, auf, schluss]);
    // Auch um 23:15 Uhr fährt der Nachschub noch in derselben Nacht: Ist das Lager heim, fährt die Reinigung der Plätze.
    assert.equal(punkt('nachschub'), schluss + 15); assert.ok(meist <= 30, `Toiletten: ${meist} Minuten`); assert.deepEqual([von(b, 'betrieb-nachschub-verschoben').length, new Set(von(b, 'betrieb-nachschub').map((e) => e.ort)).size, von(b, 'betrieb-nachschub').length], [0, 4, 4], uhr(schluss));
    assert.ok(b.lies('gaeste').eingelassen > 6000);
    // Am nächsten Morgen sind die Küchen in jedem Fall voll, bevor um acht die Hotelgäste frühstücken.
    b.bis(2, 480); assert.ok(b.z.m.betrieb.w.nachschub.rest.length === 0 && werte(b.lies('betrieb').lager.teil).every((x) => x.kuechen > 0.9), JSON.stringify(b.lies('betrieb').lager.teil)); assert.deepEqual(von(b, 'betrieb-nachschub-aus'), []);
    b.ok('sicherheit', { art: 'durchsage', text: 'schluss' }); assert.ok(von(b, 'sicherheit-durchsage').at(-1).text.includes(`um ${schluss / 60} Uhr`));
  }
  // Mitten am Tag geändert: früher zu, dann doch noch einmal auf.
  const b = um(840); b.ok('leitung', { art: 'oeffnung', bis: 1020 }); b.bis(1, 1015); assert.equal(zu(b.lies('sicherheit')), 'oooooo'); b.bis(1, 1025); assert.equal(zu(b.lies('sicherheit')), 'ozzzzz'); assert.equal(zu(b.lies('gaeste')), 'ozzzzz'); assert.equal(streife(b), 0);
  b.bis(1, 1080); b.ok('leitung', { art: 'oeffnung', bis: 1320 }); b.bis(1, 1085); assert.equal(zu(b.lies('sicherheit')), 'oooooo'); assert.equal(zu(b.lies('gaeste')), 'oooooo'); assert.equal(streife(b), 3); b.bis(1, 1325); assert.equal(zu(b.lies('gaeste')), 'ozzzzz'); assert.deepEqual(b.pruefe(), []);
  t.diagnostic('8 bis 23, 9 bis 17 und 10 bis 18 Uhr: Tore, Streife, Rundgang, Personal, Bahnen und Reinigung folgen');
});

test('Öffnungszeit der Betriebe: Leitung, Küche und Gäste sind sich einig, wer offen hat; jede bestellte Portion wird auch verbucht', (t) => {
  for (const [id, auf, schluss] of [[null], ['dschungelcamp', 720, 1380], ['kesselhaus', 540, 1080], ['die-kohlen-lore', 600, 960]]) {
    const b = bund(), L = b.bis(1, 1).lies('leitung').betriebe, lore = Object.keys(L).find((k) => L[k].name === 'Die Kohlen-Lore'); if (id) b.ok('leitung', { art: 'betriebszeit', betrieb: id === 'die-kohlen-lore' ? lore : id, von: auf, bis: schluss });
    const bestellt = {}; let staende = 0;
    b.bis(1, 1435, (m) => {
      const l = werte(b.lies('leitung').betriebe), p = b.lies('betrieb').betriebe, g = b.lies('gaeste');
      for (const [k, o] of Object.entries(p)) {
        bestellt[k] = (bestellt[k] ?? 0) + (g.essen[k] ?? 0);
        if (m % 10 !== 5) continue; const wo = `${id ?? 'Plan'}, ${k}, ${uhr(m)}`; assert.equal(l.find((x) => x.name === o.name).offen, o.offen, wo); const ort = b.ort(o.name); if (ort) assert.equal(ort.offen, o.offen && o.satz > 0, wo);
        if (o.offen && m > 420) assert.ok(im(b, k) > 0, wo + ': niemand im Dienst');
      }
      if (m % 10 === 5) { const n = zahl(werte(g.orte), (o) => o.typ === 'stand' && o.welt === 'maschinen' && o.offen); staende += n > 0; assert.equal(n > 0, p.kohlenlore.offen && p.kohlenlore.satz > 0, uhr(m)); }
    });
    if (id === 'die-kohlen-lore') { assert.equal(staende, 36, 'sechs Stunden lang'); assert.ok(von(b, 'betrieb-zweite-fuhre').length >= 1 && von(b, 'betrieb-ausverkauft').every((e) => e.ort !== 'kohlenlore')); } else { assert.equal(staende, 12); assert.equal(von(b, 'betrieb-zweite-fuhre').length, 0); }   // länger offen als nach Plan: Dann kommt Ware nach
    assert.deepEqual(b.pruefe(), []); let alle = 0, fehlt = 0;
    for (const [k, o] of Object.entries(b.lies('betrieb').betriebe)) { const d = Math.abs(bestellt[k] - o.verkauft - o.entgangen); alle += bestellt[k]; fehlt += d; assert.ok(d <= (o.zeiten.at(-1).endsWith('23:00') ? 60 : 5), `${id ?? 'Plan'}, ${k}: bestellt ${bestellt[k]}, verbucht ${o.verkauft + o.entgangen}`); }   // um 23 Uhr geht die Küche heim
    t.diagnostic(`${id ?? 'nach Plan'}: ${Math.round(alle)} Portionen bestellt, ${Math.round(fehlt)} nicht verbucht`);
  }
});

test('Abendshow: Bei Gewitter fällt sie aus und beide Module sagen es, sonst schaut jemand zu', () => {
  const b = um(840).bis(1, 1150), h = um(840); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' });
  for (const q of [b, h]) { q.bis(1, 1172); assert.deepEqual(q.pruefe(), []); } const satz = (q) => [von(q, 'gaeste-show')[0].text, von(q, 'betrieb-programm').find((e) => e.punkt === 'abendshow').text, q.lies('betrieb').abendshow];
  assert.deepEqual(satz(b), ['Gewitter: Die Abendshow am Hafenbecken fällt aus.', '19:30 Die Abendshow fällt aus.', false]);
  assert.ok(/: [1-9]\d+ Gäste schauen zu/.test(satz(h)[0]) && satz(h)[1] === '19:30 Abendshow am Leuchtturm.' && satz(h)[2] === true, String(satz(h)));
  const f = um(840); f.ok('leitung', { art: 'oeffnung', bis: 1080 }); f.bis(1, 1172); assert.deepEqual(von(f, 'gaeste-show'), []); assert.equal(f.lies('betrieb').abendshow, false);
});

test('Hotels: Gäste und Wäsche folgen den belegten Zimmern, nicht allen', () => {
  const b = bund().bis(1, 300), h = b.lies('leitung').hotels, belegt = [h.hafenhotel.belegt, h.polarhotel.belegt], zimmer = [h.hafenhotel.zimmer, h.polarhotel.zimmer];
  assert.ok(belegt[0] < zimmer[0] && belegt[1] < zimmer[1]); assert.equal(b.lies('gaeste').hotelgaeste, belegt.reduce((n, x) => n + Math.round(x * P.zimmer), 0));
  const vor = b.bis(1, 655).lies('betrieb').waesche.hotel.map((x) => x.vorrat); b.bis(1, 665); assert.deepEqual(b.lies('betrieb').waesche.hotel.map((x, i) => vor[i] - x.vorrat), belegt.map((x) => x * 3));
});

test('Eine späte Antwort trifft nicht die nächste Frage: Der Schritt, zu dem gefragt war, geht mit', () => {
  const b = um(720, 'simulation'); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'bahn' }); let a; b.bis(1, 800, () => { a = ablauf(b, 'bahn') ?? a; if (a?.schritt === 'wasser' && a.entscheidung) b.ok('sicherheit', { art: 'entscheid', ablauf: a.id, wahl: 'ja' }); if (a?.schritt === 'weiter' && a.entscheidung && !b.halt) b.halt = b.z.post.push({ von: 'leitung', e: { art: 'leitung-befehl', modul: 'sicherheit', von: 'stellvertreter', anlass: `sicherheit:${a.id}#wasser`, befehl: { art: 'entscheid', ablauf: a.id, wahl: 'evakuierung' } } }); });
  const spaet = b.zu.filter((q) => q.befehl.schritt === 'wasser' && q.befehl.wahl === 'evakuierung'); assert.equal(spaet.length, 1); assert.deepEqual([spaet[0].befehl.durch, spaet[0].antwort], ['stellvertreter', { ok: false, text: 'Das ist schon entschieden.' }]);
  // Dieselbe Antwort zur richtigen Frage gilt.
  const c = um(720, 'simulation'); c.ok('sicherheit', { art: 'ausloesen', ablauf: 'bahn' }); let l = null; c.bis(1, 760, () => { if (!l && (l = c.lies('leitung').entscheidungen.find((e) => e.modul === 'sicherheit'))) c.ok('leitung', { art: 'entscheide', id: l.id }); });
  const gut = c.zu.find((q) => q.an === 'sicherheit' && q.befehl.art === 'entscheid'); assert.ok(gut.antwort.ok && gut.befehl.schritt && gut.befehl.durch === 'parkleiter'); assert.ok(/^Parkleiter: /.test(von(c, 'sicherheit-entschieden')[0].text));
});

test('Fernstopp mit Gästen an Bord: Die Zentrale führt den Ablauf, niemand bleibt sitzen', () => {
  for (const modus of MODI) {
    const b = um(840, modus); b.ok('bahnen', { art: 'fernstopp', bahn: 'Volldampf' }); assert.ok(b.bahn('Volldampf').festsitzend > 0); b.bis(1, 843); assert.equal(ablauf(b, 'bahn')?.text.includes('Volldampf') || von(b, 'sicherheit-schritt').some((e) => e.text.includes('Volldampf')), true);
    b.bis(1, 930); assert.equal(b.bahn('Volldampf').festsitzend, 0, modus); assert.deepEqual(b.pruefe(), []);
  }
});

test('Überfüllte Gasse: Die Umleitung liegt auf dem Weg, solange die Zentrale sie braucht', () => {
  for (const modus of MODI) {
    const b = um(720, modus); let meist = 0; const ende = fall(b, 'gasse', { bis: 800, je: () => { meist = Math.max(meist, b.lies('gaeste').gedraenge.umleitungen.length); } });
    assert.ok(meist >= 1, modus); assert.ok(ende); assert.equal(b.lies('gaeste').gedraenge.umleitungen.length, 0); const n = b.zu.filter((q) => q.befehl.art === 'umleiten'); assert.ok(n.length >= 2 && n.every((q) => q.antwort.ok), JSON.stringify(n));
  }
});

test('Bahnstillstand: Wasser und Snacks kommen aus dem Dampfkessel bei den Wartenden an, die Zeitfenster werden neu vergeben', () => {
  const b = um(840, 'simulation'), vor = b.lies('betrieb').warenweg.heute.verschenkt; fall(b, 'bahn', { einzeln: { bahn: 'Volldampf' }, bis: 1000 });
  const w = von(b, 'sicherheit-wasser-snacks')[0], f = von(b, 'sicherheit-zeitfenster-neu')[0]; assert.ok(w && f);
  const g = von(b, 'gaeste-wasser').find((e) => e.ort === 'Volldampf' && e.minute - w.minute <= 1 && e.text.startsWith('Verteilt')); assert.ok(g?.personen > 0); assert.equal(b.lies('betrieb').warenweg.heute.verschenkt - vor, g.personen);
  assert.ok(von(b, 'gaeste-fenster-neu').some((e) => e.ort === 'Volldampf' && e.minute - f.minute <= 1 && e.personen > 0)); assert.ok(b.zu.filter((q) => /wasser-snacks|zeitfenster/.test(q.ereignis)).every((q) => q.antwort.ok));
});

test('Kälteanlagen und Wasserkreislauf laufen wieder, sobald die Zentrale es meldet', (t) => {
  for (const modus of MODI) for (const doppelt of modus === 'casual' ? [false] : [false, true]) {
    const b = um(720, modus), an = {}, gestoert = new Set(); fall(b, 'kaelte', { einzeln: { zweite: doppelt }, wahl: doppelt ? { auftrag: 'nachts' } : {}, bis: 960, je: (m) => { for (const [k, s] of Object.entries(b.lies('netze').kaelte.anlagen)) { if (s === 'gestört') { gestoert.add(k); delete an[k]; } else if (gestoert.has(k)) an[k] ??= m; } } });
    const zurueck = von(b, 'sicherheit-kaelte-zurueck'); assert.equal(zurueck.length, doppelt ? 2 : 1); assert.equal(gestoert.size, zurueck.length); for (const e of zurueck) assert.ok(an[e.anlage] - e.minute <= 2, `${modus}: Anlage ${e.anlage} meldet ${uhr(e.minute)}, läuft ${uhr(an[e.anlage] ?? 0)}`); assert.equal(b.lies('netze').kaelte.ok, true);
    t.diagnostic(`${modus}: ${zurueck.map((e) => `Anlage ${e.anlage} zurück ${uhr(e.minute)}, läuft ${uhr(an[e.anlage])}`).join('; ')}`);
  }
  for (const modus of MODI) {
    const b = um(720, modus); let dicht = null; fall(b, 'rohrbruch', { bis: 1000, je: () => {} }); const e = von(b, 'sicherheit-rohrbruch-behoben')[0]; assert.ok(e, modus);
    const c = um(720, modus); fall(c, 'rohrbruch', { bis: 1000, je: (m) => { if (m > e.minute - 1 && c.lies('netze').wasser.ok) dicht ??= m; } }); assert.ok(dicht !== null && dicht - e.minute <= 2, `${modus}: behoben ${uhr(e.minute)}, dicht ${uhr(dicht ?? 0)}`); t.diagnostic(`${modus}: Rohrbruch behoben ${uhr(e.minute)}, Wasserkreislauf dicht ${uhr(dicht)}`);
  }
});

test('Ende der Räumung: Am Tag öffnet der Park mit „wieder offen“, nach Parkschluss kommt die Entwarnung mit dem Ende des Ablaufs', () => {
  const b = um(840); fall(b, 'raeumung', { einzeln: { echt: true }, bis: 960 }); const e = (q) => q.zu.filter((x) => x.befehl.art === 'entwarnung').map((x) => [x.ereignis, x.antwort.ok]); assert.deepEqual(e(b), [['sicherheit-park-offen', true]]);
  const g = b.lies('gaeste'); assert.ok(g.tagesgaesteUnterwegs + g.vorDemTor + g.imPark - g.hotelgaeste > 4000, 'vor 15 Uhr kommen die Tagesgäste zurück');
  const s = um(840).bis(1, 1190); fall(s, 'raeumung', { einzeln: { echt: true } }); assert.deepEqual(e(s), [['sicherheit-raeumung-ende', true]]); assert.equal(s.lies('gaeste').raeumung, null); assert.deepEqual(s.pruefe(), []);
});

test('Gewitter: gaeste gibt keine Zusatzabfertigung frei, danach wieder', () => {
  const b = um(840), mehr = { art: 'zusatz', ort: 'Volldampf' }; b.ok('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }); b.bis(1, 842);
  assert.equal(b.befehl('gaeste', mehr).ok, false); b.bis(1, 960); assert.ok(!ablauf(b, 'gewitter')); assert.ok(b.befehl('gaeste', mehr).ok);
});

test('Bereitschaft: Solange der Park offen ist, läuft die Zivilstreife von ihrem Posten in der Welt los, nicht aus dem Raum', () => {
  let schneller = 0;
  for (const sektor of ['maschinen', 'hafen', 'dschungel', 'polar']) {
    const b = um(720, 'simulation'); let fund; fall(b, 'kind', { einzeln: { sektor }, wahl: { schicken: 'bereitschaft' }, bis: 760, je: (m, a) => { if (a?.schritt === 'schicken') fund = a.schrittOrt; if (a?.mess.anSek !== undefined) b.an = a.mess.anSek; } });
    const e = eintreff(fund.x, fund.y); assert.equal(b.an, Math.min(...e.bereit, ...e.streife), sektor); schneller += Math.min(...e.streife) < Math.min(...e.bereit);
  }
  assert.ok(schneller > 0, 'mindestens ein Ort, an dem die Streife schneller ist');
});

test('Verschleiß der Fahrgeschäfte: bahnen zählt, netze zeigt dieselbe Zahl, und die Wartung ist genau eine Aufgabe', () => {
  for (const modus of MODI) {
    const st = JSON.parse(JSON.stringify(um(840, modus).speichern())); st.m.bahnen.b['bahn-dive'].ver = .95;
    const b = bund({ modus, stand: st }).ab(1, 840), dive = () => b.lies('bahnen').fahrgeschaefte['bahn-dive'], frage = () => b.lies('leitung').entscheidungen.filter((e) => e.sorte === 'wartung' && /Sturz der Maschine/.test(e.text)); b.bis(1, 843);
    const N = b.lies('netze'); for (const f of werte(b.lies('bahnen').fahrgeschaefte)) { const a = werte(N.anlagen).find((x) => x.name === f.name); assert.ok(a, f.id); assert.ok(Math.abs(a.verschleiss - f.sensoren.verschleiss * 100) <= 1.01, `${f.id}: ${a.verschleiss} gegen ${f.sensoren.verschleiss}`); }
    assert.ok(!N.wartung.faellig.includes('bahn-dive')); assert.equal(b.befehl('netze', { art: 'wartung', anlage: 'bahn-dive' }).ok, false); assert.equal(von(b, 'netze-sensor-warnung').filter((e) => e.ort === 'bahn-dive').length, 0);
    if (modus === 'casual') { assert.equal(dive().wartung, 'geplant'); assert.equal(frage().length, 0); } else { assert.equal(dive().wartung, 'faellig'); assert.equal(frage().length, 1); assert.equal(frage()[0].modul, 'bahnen'); b.ok('leitung', { art: 'entscheide', id: frage()[0].id }); b.bis(1, 846); assert.equal(dive().wartung, 'geplant'); assert.equal(frage().length, 0); }
    b.bis(2, 560); assert.ok(dive().sensoren.verschleiss < .1, 'nachts gewartet'); assert.ok(b.lies('netze').anlagen['bahn-dive'].verschleiss < 10); assert.equal(von(b, 'netze-wartung-beginn').filter((e) => /^(bahn|fahrt)-/.test(e.ort)).length, 0, 'netze schickt niemanden');
    b.ok('netze', { art: 'stoerung', was: 'anlage', anlage: 'bahn-dive' }); b.bis(2, 563); assert.equal(b.lies('netze').anlagen['bahn-dive'].ok, false); assert.notEqual(dive().status, 'offen', 'ohne Antrieb steht sie'); if (modus === 'simulation') b.ok('netze', { art: 'wartung', anlage: 'bahn-dive' }); b.bis(2, 860); assert.equal(b.lies('netze').anlagen['bahn-dive'].ok, true, 'der Antrieb wird weiter dort repariert'); assert.deepEqual(b.pruefe(), []);
  }
});

test('Spitzentag: Die Küchen holen morgens mehr Ware, und bis zum Schluss ist nichts ausverkauft', (t) => {
  for (const seed of [1, 2027, 5]) {
    const w = (sorte) => { const b = bund({ seed }); b.ok('leitung', { art: 'saison', sorte }); b.bis(1, 407); const kueche = summe(b); b.bis(1, 1435); return [b, kueche]; }, summe = (b) => werte(b.lies('betrieb').lager.teil).reduce((n, x) => n + x.kuechen, 0) / 4, [s, mehr] = w('spitze'), [, sonst] = w('hauptsaison');
    assert.ok(Math.abs(mehr - sonst * 1.2) < .06, `${mehr} gegen ${sonst}`); assert.deepEqual(von(s, 'betrieb-ausverkauft').map((e) => `${uhr(e.minute)} ${e.text}`), [], `Seed ${seed}`); assert.deepEqual(s.pruefe(), []);
    t.diagnostic(`Seed ${seed}: ${werte(s.lies('betrieb').betriebe).reduce((n, o) => n + o.verkauft, 0)} Portionen verkauft, nichts ausverkauft`);
  }
});
