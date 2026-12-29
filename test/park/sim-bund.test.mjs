// Park-Simulation: der Verbund der sechs Rechenkerne (js/park/sim/bund.js). Übergabe: docs/park/sim-bund.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PARK } from './sim-hilfe.mjs';
import { bund, um, uhr, werte, zahl } from './sim-bund-hilfe.mjs';
import { alle, neu, stelleZu, BUND, LESEN, MODULE, REIHENFOLGE, WETTER } from '../../js/park/sim/bund.js';
import { ARTEN, einsatz, trupp } from '../../js/park/sim/sicherheit/ablaeufe.js';
import { ABLASS, fahrgeschaefte } from '../../js/park/sim/sicherheit/regeln.js';
import { NOT } from '../../js/park/sim/bahnen/fahrt.js';
import { EINTREFF, eintreff, schichten } from '../../js/park/sim/sicherheit/eintreff.js';

test('Tabelle: Jede Zeile nennt Module, die es gibt, ein Ereignis, das es gibt, und Befehle, die das Ziel kennt', () => {
  const text = Object.fromEntries(REIHENFOLGE.map((m) => [m, ['index', 'ablaeufe', 'schritt', 'kern'].map((d) => { try { return readFileSync(new URL(`../../js/park/sim/${m}/${d}.js`, import.meta.url), 'utf8'); } catch { return ''; } }).join('\n')]));
  for (const [von, ereignis, an, befehl] of BUND) {
    assert.equal(typeof befehl, 'function', ereignis);
    if (von !== 'bund') assert.ok(text[von].includes(`'${ereignis}'`) || (ereignis === 'sicherheit-rohrbruch' && text[von].includes("'sicherheit-' + ")) || (von === 'bahnen' && text[von].includes("'bahnen-' + art") && text[von].includes(`, '${ereignis.slice(7)}', `)), `${von} meldet ${ereignis} nicht`);
    if (typeof an === 'string') { assert.ok(MODULE[an], an); const art = /art: '([a-z]+)'/.exec(String(befehl))?.[1]; if (art) assert.ok(MODULE[an].BEFEHLE[art], `${an} kennt ${art} nicht (${ereignis})`); }
  }
  const b = um(720), hat = (o, pfad) => (!pfad.length ? o !== undefined : o === null || typeof o !== 'object' ? false : pfad[0] === '*' ? werte(o).length === 0 || werte(o).some((x) => hat(x, pfad.slice(1))) : pfad[0] in o && hat(o[pfad[0]], pfad.slice(1)));
  for (const [von, feld, an, wozu] of LESEN) { assert.ok(MODULE[von] && MODULE[an] && wozu, feld); assert.ok(hat(b.lies(von), feld.split('.')), `In der Lage von ${von} fehlt ${feld}`); }
  // Und umgekehrt: Was gaeste, netze und bahnen laut Übergabe von anderen als Befehl brauchen, hat eine Zeile.
  for (const e of ['tor', 'umleitung', 'umleitung-ende', 'zeitfenster-neu', 'wasser-snacks', 'schutz-suchen', 'schutz-ende', 'evakuierung', 'park-offen', 'raeumung-ende', 'stromausfall', 'strom-zurueck', 'rohrbruch', 'rohrbruch-behoben', 'kaelte-ausfall', 'kaelte-zurueck', 'folge', 'folge-ende'])
    assert.ok(BUND.some((z) => z[1] === 'sicherheit-' + e), e);
});

test('Zustellen: jedes Ereignis genau einmal, keine Schleife, auch ohne Beobachter', () => {
  const z = neu(PARK, 1), gaben = [], e = { art: 'leitung-befehl', modul: 'sicherheit', befehl: { art: 'alarm', stufe: 'gelb' } };
  // Der Befehl löst dasselbe Ereignis wieder aus: Es bleibt für den nächsten Takt liegen.
  const b = { lies: () => null, PARK, gib: (m, x) => { gaben.push([m, x]); z.post.push({ von: 'leitung', e }); return { ok: true, text: '' }; } };
  z.post.push({ von: 'leitung', e }); assert.equal(stelleZu(z, b), 1); assert.equal(gaben.length, 1); assert.equal(z.post.length, 1);
  assert.equal(stelleZu(z, b), 1); assert.equal(gaben.length, 2);
  // Ohne zugestellt und melde läuft derselbe Tag wie mit.
  const mit = bund(), ohne = alle({ PARK, modus: 'casual', seed: 1 });
  for (const q of [mit, ohne]) { for (let m = 0; m < 720; m++) q.tick({ tag: 1, minute: m }); q.befehl('sicherheit', { art: 'ausloesen', ablauf: 'strom' }); for (let m = 720; m < 780; m++) q.tick({ tag: 1, minute: m }); }
  assert.deepEqual(ohne.speichern(), mit.speichern()); assert.ok(mit.zu.length > 10);
  // Jeder zugestellte Befehl gehört zu genau einem gemeldeten Ereignis je Zeile der Tabelle.
  for (const art of new Set(mit.zu.map((q) => q.ereignis))) { const zeilen = zahl(BUND, (x) => x[1] === art), n = zahl(mit.ereignisse, (x) => x.art === art) || 1; assert.ok(zahl(mit.zu, (q) => q.ereignis === art) <= n * zeilen, art); }
  assert.equal(ohne.befehl('wolke', { art: 'x' }).ok, false);
});

test('Einstieg um 0:00 Uhr: Die Tore sind in beiden Modulen zu; um 7:00 Uhr kommen Hotelgäste in die Cafés, das Tor zum Eingang bleibt bis 8:30 Uhr zu', (t) => {
  const b = bund(), tore = () => [b.lies('sicherheit'), b.lies('gaeste')].map((l) => l.tore.map((x) => (x.zu ? 'z' : 'o')).join(''));
  b.bis(1, 5); assert.deepEqual(tore(), ['zzzzzz', 'zzzzzz']);
  b.bis(1, 419); assert.deepEqual(tore(), ['zzzzzz', 'zzzzzz']);
  const cafe = { 'Schornstein-Lounge': 0, 'Expeditionscafé': 0, 'Arktisches Café': 0 }; let vorher = null;
  b.bis(1, 510, (m) => { if (m === 425) assert.deepEqual(tore(), ['zooooo', 'zooooo']); if (m === 505) vorher = tore(); for (const n in cafe) cafe[n] = Math.max(cafe[n], b.ort(n).drin); });
  assert.deepEqual(vorher, ['zooooo', 'zooooo']); assert.ok(werte(cafe).reduce((a, x) => a + x, 0) > 50, JSON.stringify(cafe));
  b.bis(1, 515); assert.deepEqual(tore(), ['oooooo', 'oooooo']);
  t.diagnostic(`7:00 bis 8:30 Uhr, höchstens zugleich: ${Object.entries(cafe).map(([n, x]) => `${n} ${x}`).join(', ')}`);
});

test('Kabel durch: Nur die Bahnen und Küchen an diesem Kabel stehen, die Zentrale ruft keinen Stromausfall des Parks aus, danach läuft alles wieder', (t) => {
  for (const modus of ['casual', 'simulation']) {
    const b = um(720, modus); b.ok('netze', { art: 'stoerung', was: 'schnitt', netz: 'strom', kante: '408/249-448/206' }); b.bis(1, 725);
    assert.deepEqual(b.kuechen().sort(), ['tempelbar', 'tempelsaal']); assert.deepEqual(b.bahnen().filter((f) => f.status !== 'offen').map((f) => f.name).sort(), ['Pyramide: Grabkammern', 'Pyramide: Wildwasserbahn']);
    assert.ok(!b.lies('sicherheit').ablaeufe.some((a) => a.art === 'strom')); assert.equal(b.ort('Tempelsaal').offen, false);
    let da = null; b.bis(3, 720, (m, tag) => { da ??= !b.kuechen().length && zahl(b.bahnen(), (f) => f.name.startsWith('Pyramide') && f.status === 'offen') === 2 ? `Tag ${tag}, ${uhr(m)}` : null; });
    assert.ok(da, modus); assert.deepEqual(b.pruefe(), []); t.diagnostic(`${modus}: Schnitt um 12:00, Küchen und Bahnen der Pyramide laufen wieder: ${da}`);
  }
});

test('Stromausfall des Parks: alle Bahnen halten, die Küchen bleiben kalt, niemand verkauft; nach dem Netz erholen sich beide', (t) => {
  for (const modus of ['casual', 'simulation']) {
    const b = um(720, modus); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'strom', ausMin: 40 }); b.bis(1, 725);
    assert.equal(b.lies('netze').strom.quelle, 'notstrom'); assert.equal(zahl(b.bahnen(), (f) => f.status === 'offen'), 0); assert.ok(b.kuechen().length >= 15); assert.equal(b.ort('Kesselhaus').offen, false);
    const verkauft = b.lies('betrieb').betriebe.kesselhaus.verkauft; b.bis(1, 755); assert.equal(b.lies('betrieb').betriebe.kesselhaus.verkauft, verkauft);
    const frei = []; let leer = null; b.bis(1, 840, (m) => { const f = b.bahnen(); leer ??= f.every((x) => !x.festsitzend) ? m : null; if (!b.kuechen().length && !frei[0]) frei[0] = m; if (zahl(f, (x) => x.status === 'offen') >= 13 && !frei[1]) frei[1] = m; });
    assert.ok(frei[0] && frei[1], modus); assert.ok(leer <= frei[1]); assert.ok(b.lies('betrieb').betriebe.kesselhaus.verkauft > verkauft); assert.deepEqual(b.pruefe(), []);
    t.diagnostic(`${modus}: aus um 12:01, Netz nach 40 Minuten, niemand mehr in einem Zug ab spätestens ${uhr(leer)}, Küchen ${uhr(frei[0])}, Bahnen ${uhr(frei[1])}`);
  }
});

test('Gewitter: Außenbahnen zu, Hallen voll, danach gehen die Gäste wieder hinaus', (t) => {
  const b = um(840), h = um(840); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' });
  const drin = (q) => q.lies('gaeste').schutz.personen, stehen = () => b.bahnen().filter((f) => f.status === 'wettersperre').length; let meist = 0, sperre = 0, ende = null;
  assert.equal(drin(b), 0);
  b.bis(1, 1080, (m) => { meist = Math.max(meist, drin(b)); sperre = Math.max(sperre, stehen()); ende ??= m > 850 && !b.lies('gaeste').schutz.an && !drin(b) && zahl(b.bahnen(), (f) => f.status === 'offen') >= 13 ? m : null; });
  h.bis(1, 900); assert.equal(drin(h), 0, 'ohne Gewitter steht niemand in den Hallen');
  assert.ok(sperre >= 8 && sperre < 14, 'Hallenbahnen fahren weiter: ' + sperre); assert.ok(meist > 500, String(meist)); assert.ok(ende, 'die Hallen leeren sich'); assert.deepEqual(b.pruefe(), []);
  t.diagnostic(`${sperre} Außenbahnen gesperrt, höchstens ${meist} Gäste zugleich in den fünf Hallen (${b.lies('gaeste').schutz.plaetze} Plätze), alles wieder normal um ${uhr(ende)}`);
});

test('Räumung: Der Park wird leer, auch die Züge; die Zentrale wartet auf den letzten Gast; danach öffnet der Park wieder', (t) => {
  for (const modus of ['casual', 'simulation']) {
    const b = um(840, modus); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true });
    let leer = null, zuege = null, ende = null, rot = null, vor = 0;
    b.bis(1, 1080, (m) => { const g = b.lies('gaeste'), s = b.lies('sicherheit'), a = s.ablaeufe.find((x) => x.art === 'raeumung'); if (s.alarmstufe === 'rot') rot ??= m; if (!rot) { vor = g.imPark; return; }
      zuege ??= m > rot + 1 && b.bahnen().every((f) => !f.festsitzend) ? m : null; if (g.imPark === 0) leer ??= m; if (!leer) assert.ok(!['kontrolle', 'leer', 'danach', 'abschluss'].includes(a?.schritt), 'kontrolliert wird erst, wenn alle draußen sind: ' + a?.schritt); if (leer && !a) ende ??= m; });
    assert.ok(rot && leer && zuege && ende, JSON.stringify({ modus, rot, leer, zuege, ende })); assert.ok(leer - rot <= 25, 'Zielzeit 25 Minuten'); assert.ok(zuege - rot <= 12);
    assert.ok(zahl(b.bahnen(), (f) => f.status === 'offen') >= 12); assert.ok(b.lies('gaeste').einlass.offen); assert.deepEqual(b.pruefe(), []);
    t.diagnostic(`${modus}: Rot um ${uhr(rot)} mit ${vor} Gästen, Züge leer ${uhr(zuege)}, Park leer ${uhr(leer)}, Ablauf beendet ${uhr(ende)}`);
  }
});

test('Fehlende Ware: kommt nicht auf den Teller, steht nicht auf der Rechnung und kostet Zufriedenheit', (t) => {
  const voll = um(720), leer = um(720), halb = um(720), weg = (b, feld, raus) => { const w = b.z.m.betrieb.w; w[feld].forEach((x, i) => { if (raus(i)) { w.bilanz.verworfen += x; w[feld][i] = 0; } }); };
  for (const feld of ['ku', 'tl']) { weg(leer, feld, () => true); weg(halb, feld, (i) => i % 2 === 0); }
  for (const b of [voll, leer, halb]) b.bis(1, 1080);
  const l = (b) => ({ zufrieden: b.lies('gaeste').zufriedenheit.gesamt, hunger: b.lies('gaeste').zufriedenheit.abzugHunger, gastro: b.lies('gaeste').umsatz.gastro, verkauft: werte(b.lies('betrieb').betriebe).reduce((n, x) => n + x.verkauft, 0) }), [v, x, h] = [voll, leer, halb].map(l);
  assert.ok(x.verkauft < v.verkauft * 0.5 && x.gastro < v.gastro * 0.6, JSON.stringify([v, x])); assert.ok(x.zufrieden < v.zufrieden - 3 && x.hunger > v.hunger);
  assert.ok(h.zufrieden < v.zufrieden && h.zufrieden > x.zufrieden, JSON.stringify(h)); for (const b of [voll, leer, halb]) assert.deepEqual(b.pruefe(), []);
  t.diagnostic(`12 bis 18 Uhr, alle Küchen voll / jede zweite Ware fehlt / alles fehlt: Zufriedenheit ${v.zufrieden} / ${h.zufrieden} / ${x.zufrieden}, Gastronomie ${v.gastro} / ${h.gastro} / ${x.gastro} Euro`);
});

test('Frischware verdorben (Folge eines verschleppten Stromausfalls) und gesperrter Gang kommen in betrieb an', () => {
  const b = um(720), fehl = b.z.m.betrieb.w.bilanz.verworfen, stueck = 5;
  b.z.post.push({ von: 'sicherheit', e: { art: 'sicherheit-folge', folge: 'kuehlware' } }, { von: 'sicherheit', e: { art: 'sicherheit-folge', folge: 'gang', stueck } }); b.bis(1, 721);
  assert.ok(b.z.m.betrieb.w.bilanz.verworfen > fehl); assert.equal(b.z.m.betrieb.v.gesperrt.includes(stueck), true); assert.deepEqual(b.pruefe(), []);
  b.z.post.push({ von: 'sicherheit', e: { art: 'sicherheit-folge-ende', folge: 'gang', stueck } }); b.bis(1, 722); assert.equal(b.z.m.betrieb.v.gesperrt.includes(stueck), false);
});

test('Fragen der Wartenden: In der Simulation liegen sie beim Parkleiter, seine Antwort kommt bei den Gästen an; fährt die Bahn wieder, ist die Frage weg', () => {
  const b = um(840, 'simulation'), ort = 'Volldampf', frage = (art) => b.z.post.push({ von: 'gaeste', e: { art: 'gaeste-' + art, ort, text: ort + ' steht. ' + art + '?' } }), liegt = () => b.lies('leitung').entscheidungen.filter((e) => e.modul === 'gaeste');
  frage('wartende'); frage('fenster'); b.bis(1, 841); assert.equal(liegt().length, 2);
  b.ok('leitung', { art: 'entscheide', id: liegt().find((e) => e.text.includes('fenster')).id }); b.bis(1, 843); assert.ok(b.zu.some((q) => q.ereignis === 'leitung-befehl' && q.an === 'gaeste' && q.befehl.art === 'fenster' && q.befehl.ort === ort)); assert.equal(liegt().length, 1);
  b.z.post.push({ von: 'bahnen', e: { art: 'bahnen-offen', ort } }); b.bis(1, 844); assert.equal(liegt().length, 0); assert.deepEqual(b.pruefe(), []);
  frage('fenster'); b.bis(1, 845); assert.equal(liegt().length, 1); b.z.post.push({ von: 'bahnen', e: { art: 'bahnen-offen', ort } }); b.bis(1, 846); assert.equal(liegt().length, 0);
  // Hat die Zentrale die Bahn gestoppt, fragt ihr eigener Ablauf.
  b.ok('sicherheit', { art: 'fernstopp', bahn: ort }); b.bis(1, 847); frage('fenster'); b.bis(1, 848); assert.equal(liegt().length, 0);
});

test('Simulation, jede Frage sofort beantwortet: Der Park läuft wie in Casual', (t) => {
  let offen = [], wer = new Set(); const b = alle({ PARK, modus: 'simulation', seed: 1, melde: (e) => { if (e.art === 'leitung-entscheidung') offen.push(e.id); if (e.art === 'sicherheit-entschieden') wer.add(e.text.split(':')[0]); } }), z = []; let fragen = 0;
  for (let tag = 1; tag <= 7; tag++) for (let m = 0; m < 1440; m++) { b.tick({ tag, minute: m }); for (const id of offen) { fragen++; b.befehl('leitung', { art: 'entscheide', id }); } offen = []; if (m === 1195) z.push(b.lies('leitung').zufriedenheit.heute); }
  assert.ok(wer.has('Parkleiter') && !wer.has('Stellvertreter'), [...wer].join()); assert.ok(Math.min(...z) >= 90, String(z)); t.diagnostic(`7 Tage, ${(fragen / 7).toFixed(0)} Fragen je Tag, Zufriedenheit ${z.join(', ')}`);
});

test('Bahn geschlossen: Die Schlange löst sich auf und steht an anderen Fahrgeschäften', (t) => {
  for (const modus of ['casual', 'simulation']) {
    const b = um(840, modus), h = um(840, modus), name = 'Volldampf', schlange = (q) => werte(q.lies('gaeste').orte).filter((o) => o.typ === 'fahrt' && o.name !== name).reduce((n, o) => n + o.schlange + o.gerufen + o.virtuell, 0);   // vor Ort und in der App
    assert.ok(b.ort(name).schlange > 0); b.ok('bahnen', { art: 'schliessen', bahn: name }); b.bis(1, 843); assert.equal(b.ort(name).schlange, 0); let mehr = 0;
    h.bis(1, 843); for (let m = 850; m <= 960; m += 10) { b.bis(1, m); h.bis(1, m); mehr += (schlange(b) - schlange(h)) / 12; assert.equal(b.ort(name).schlange, 0); }
    assert.ok(mehr > 50, `${modus}: ${mehr}`); assert.deepEqual(b.pruefe(), []); t.diagnostic(`${modus}: ${name} zu, an den anderen Fahrgeschäften warten (vor Ort und in der App) im Mittel ${Math.round(mehr)} Gäste mehr als ohne Schließung`);
  }
});

test('Parkschluss: Keine Wasserfahrt bleibt mit Gästen stehen, weil um 20 Uhr die zweite Pumpe abschaltet', () => {
  for (const modus of ['casual', 'simulation']) { const b = um(840, modus); b.bis(1, 1215); assert.deepEqual(b.ereignisse.filter((e) => e.art === 'bahnen-fernstopp' && e.minute >= 1195), []); assert.ok(b.bahnen().every((f) => !f.festsitzend)); assert.equal(b.lies('netze').wasser.pumpen, 1); }
});

test('Speichern und Laden mitten am Tag ändert nichts, auch mitten in einem Störfall', () => {
  for (const modus of ['casual', 'simulation']) {
    const b = um(720, modus); b.ok('sicherheit', { art: 'ausloesen', ablauf: 'strom' }); b.bis(1, 737);
    const text = JSON.stringify(b.speichern()), c = bund({ modus, stand: JSON.parse(text) }).ab(1, 737); assert.equal(JSON.stringify(c.speichern()), text);
    b.bis(2, 840); c.bis(2, 840); assert.equal(JSON.stringify(c.speichern()), JSON.stringify(b.speichern()), modus);
  }
});

test('Schrittweite: dt = 5 und 30 laufen ohne Verstoß durch und geben einen ähnlichen Tag', (t) => {
  const tage = [1, 5, 30].map((dt) => { const b = bund({ dt }); b.bis(2, 1200); assert.deepEqual(b.pruefe(), []); return b.lies('gaeste'); });
  for (const g of tage) assert.ok(Math.abs(g.eingelassen / tage[0].eingelassen - 1) < 0.05 && Math.abs(g.zufriedenheit.gesamt - tage[0].zufriedenheit.gesamt) < 8);
  t.diagnostic(`Tag 2, dt 1 / 5 / 30: Gäste ${tage.map((g) => g.eingelassen).join(' / ')}, Zufriedenheit ${tage.map((g) => g.zufriedenheit.gesamt).join(' / ')}`);
});

test('Offener Punkt 17: Solange der Park offen ist, erreicht die Bereitschaft jedes Feld des Parks in 60 Sekunden, mit einer Zivilstreife je Raum', (t) => {
  const tags = EINTREFF.mess.bereitTag, nachts = EINTREFF.mess.bereit, S = schichten();
  assert.equal(tags.park.anteil, 100); assert.equal(tags.ueberPark, 0); assert.ok(tags.park.max <= 60);
  // Gemessen ist je Feld. eintreff() nennt je Zelle (10 m) und Trupp das schlechteste Feld: Wo zwei Trupps sich eine Zelle teilen, liegt das bis zu 2 s darüber (zwei Zellen der Kohlengasse).
  const zeiten = nachts.ueber.park.map(([x, y]) => { const e = eintreff(x, y); return Math.min(...e.bereit, ...e.streife); }); assert.equal(zeiten.length, 101); assert.ok(zahl(zeiten, (s) => s > 60) <= 2 && Math.max(...zeiten) <= 62, String(Math.max(...zeiten)));
  assert.equal(S.z1.length, S.b1.length);
  const l = (minute) => bund().bis(1, minute).lies('sicherheit').teams.filter((x) => x.art === 'bereitschaft'), nacht = l(300), tag = l(600);
  assert.deepEqual(tag.map((x) => x.staerke), [2, 2, 2, 1, 2, 1], 'niemand kommt dazu'); assert.equal(zahl(tag, (x) => x.aufgabe === 'Streife in Zivil'), 3); assert.equal(zahl(nacht, (x) => x.aufgabe === 'Streife in Zivil'), 0);
  t.diagnostic(`offen: ${tags.park.anteil} % der ${tags.park.felder} Felder, höchstens ${tags.park.max} s, Median ${tags.park.median} s; geschlossen (alle in den Räumen): ${nachts.park.anteil} %, höchstens ${nachts.park.max} s; Umland: offen ${tags.umland.anteil} %, geschlossen ${nachts.umland.anteil} %`);
});

test('Offener Punkt Evakuierung: An jeder Stelle jeder Bahn hält das Zeitziel, wenn das Team frei ist; vier Kräfte, wo sie reichen, sonst mehr', (t) => {
  assert.deepEqual([ABLASS.nachSek, ABLASS.ms], [NOT.nach, NOT.turm], 'sicherheit und bahnen rechnen mit demselben Notablass'); const mehr = [];
  for (const f of fahrgeschaefte(PARK)) f.stellen.forEach((s, i) => { const n = trupp(PARK, f.name, i, []), e = einsatz(PARK, f.name, i, n); assert.ok(n >= 4 && n <= 12 && n % 2 === 0); assert.ok(e.min <= f.evakMin, `${f.name}, ${s.name}: ${e.min}`); if (n > 4) { assert.ok(einsatz(PARK, f.name, i, n - 2).min > f.evakMin, 'nicht mehr als nötig'); mehr.push(`${f.name}, ${s.name}: ${n} Kräfte, ${e.min} Minuten`); } });
  t.diagnostic(mehr.join('; '));
});

// Jeder Störfall einmal um 12 Uhr: welche Module müssen sich rühren, und bis wann ist alles wieder normal?
const FAELLE = { kind: [[], 60], bahn: [['bahnen', 'gaeste'], 90], medizin: [[], 120], gewitter: [['bahnen', 'gaeste'], 150], strom: [['netze', 'bahnen', 'betrieb', 'gaeste'], 180], rohrbruch: [['netze', 'bahnen', 'betrieb', 'gaeste'], 420], kaelte: [['netze'], 420], gasse: [['gaeste'], 60], raeumung: [['bahnen', 'gaeste'], 240] };
test('Jeder der neun Störfälle, einmal gezielt ausgelöst: welche Module reagieren, wann ist alles wieder normal', (t) => {
  assert.deepEqual(ARTEN.slice().sort(), Object.keys(FAELLE).sort());
  for (const modus of ['casual', 'simulation']) for (const art of ARTEN) {
    const b = um(720, modus), offen = zahl(b.bahnen(), (f) => f.status === 'offen'); b.ok('sicherheit', { art: 'ausloesen', ablauf: art, ...(art === 'raeumung' && { echt: true }) });
    let normal = null; const [muss, frist] = FAELLE[art];
    b.bis(1, 720 + frist, (m) => { if (normal) return; const s = b.lies('sicherheit'), g = b.lies('gaeste'); if (m > 722 && !s.ablaeufe.some((a) => a.art === art) && b.lies('netze').strom.ok && b.lies('netze').wasser.ok && b.lies('netze').kaelte.ok && !b.kuechen().length && !g.schutz.an && !g.raeumung?.laeuft && zahl(b.bahnen(), (f) => f.status === 'offen') >= offen - 1) normal = m; });
    const module = [...new Set(b.ereignisse.filter((e) => !/programm|spruch|leitung-|betrieb-(besetzt|unterbesetzt|springer|kueche-knapp)|gaeste-show|netze-(sensor|wartung)/.test(e.art)).map((e) => e.modul))];
    assert.ok(normal, `${modus}, ${art}: nach ${frist} Minuten nicht wieder normal`); for (const m of muss) assert.ok(module.includes(m), `${modus}, ${art}: ${m} reagiert nicht (${module})`); assert.deepEqual(b.pruefe(), [], art);
    t.diagnostic(`${modus}, ${art}: ${module.join(', ')}; Befehle an ${[...new Set(b.zu.filter((q) => q.antwort.ok && q.ereignis !== 'leitung-befehl').map((q) => q.an))].join(', ') || 'niemanden'}; normal nach ${normal - 720} Minuten`);
  }
});

// 28 Tage: Seed 1 in Minutenschritten (das ist auch die Messung), Seed 2 und 3 in Schritten von fünf Minuten.
const MONAT = {};
for (const seed of [1, 2, 3]) for (const modus of ['casual', 'simulation']) test(`28 Tage im Februar, ${modus}, Seed ${seed}`, (t) => {
  const dt = seed === 1 ? 1 : 5, b = bund({ modus, seed, dt }), M = MONAT[modus + seed] = { gaeste: [], zufrieden: [], leitung: [], offen: [], stellv: [], karte: { kesselhaus: [0, 0], tempelsaal: [0, 0], eisbar: [0, 0] } }; let kb = 0, rechnen = 0, takte = 0, zuletzt = performance.now(), verstoesse = 0;
  b.bis(29, 0, (m, tag) => {
    rechnen += performance.now() - zuletzt; takte++;
    if (m % 60 === 0) { const f = b.pruefe(); verstoesse += f.length; assert.deepEqual(f, [], `Tag ${tag}, ${uhr(m)}`); }
    if (m === 900) { kb = Math.max(kb, JSON.stringify(b.speichern()).length / 1000); M.offen.push(zahl(b.bahnen(), (f) => f.status === 'offen')); }
    if (m === 1195) { M.gaeste.push(b.lies('gaeste').eingelassen); M.zufrieden.push(b.lies('gaeste').zufriedenheit.gesamt); M.leitung.push(b.lies('leitung').zufriedenheit.heute); M.stellv.push(b.lies('leitung').zufriedenheit.abzugStellvertreter); }
    if (m === 1380) for (const [k, n] of Object.entries(M.karte)) { const o = b.lies('betrieb').betriebe[k]; n[0] += o.verkauft; n[1] += o.entgangen; }
    zuletzt = performance.now();
  });
  const mittel = (l) => l.reduce((a, x) => a + x, 0) / l.length; Object.assign(M, { g: mittel(M.gaeste), z: mittel(M.zufrieden), l: mittel(M.leitung), kb, je: rechnen / takte, sek: rechnen / 1000 });
  assert.equal(M.gaeste.length, 28); assert.ok(kb < 200, `Speicherstand ${kb} kB`);
  // Weiche Härte: Jeden Tag kommen Gäste, am letzten Tag laufen Bahnen, Einlass und Küchen wie sonst.
  assert.ok(Math.min(...M.gaeste) > 3000 && Math.min(...M.leitung) > 30, JSON.stringify(M.leitung)); assert.ok(M.offen[27] >= (modus === 'casual' ? 11 : 8), 'letzter Tag: ' + M.offen[27]); assert.ok(M.gaeste[27] > 6000);
  const bilanz = b.lies('leitung').bilanz; assert.ok(bilanz, 'Monatsbilanz');
  // Kesselhaus, Tempelsaal und Eisbar waren mit den alten Gewichten der Ware jeden Abend leer.
  if (modus === 'casual') for (const [k, [verkauft, fehlt]] of Object.entries(M.karte)) assert.ok(verkauft > 5000 && fehlt < 0.02 * verkauft, `${k}: ${verkauft} verkauft, ${fehlt} ausverkauft`);
  // Ein Stillstand, eine Zahl: Was die Zentrale über die Gäste an Bord sagt, sagt auch das Fahrgeschäft.
  const an = (e) => (/niemand/.test(e.text) ? 0 : +/(\d+) Gäste an Bord/.exec(e.text)?.[1]), zeit = (e) => e.tag * 1440 + e.minute; let still = 0;
  b.ereignisse.forEach((e, i) => { if (e.art !== 'bahnen-stillstand' && e.art !== 'bahnen-stoerung') return; const s = b.ereignisse.slice(i, i + 400).find((x) => x.art === 'sicherheit-schritt' && x.text.includes(e.ort) && x.text.includes('an Bord') && zeit(x) - zeit(e) < 6); if (s) { still++; assert.equal(an(s), an(e), e.text + ' / ' + s.text); } });
  assert.ok(still > 0, 'kein Stillstand in 28 Tagen');
  // Wer entscheidet, steht dabei. Ohne Parkleiter ist es nie der Parkleiter, und niemand entscheidet, was schon entschieden ist.
  const wer = {}; for (const e of b.ereignisse) if (e.art === 'sicherheit-entschieden') { const [name] = e.text.split(':'); wer[name] = (wer[name] ?? 0) + 1; }
  assert.deepEqual(Object.keys(wer).filter((n) => !(modus === 'casual' ? ['Zentrale'] : ['Zentrale', 'Stellvertreter', 'Schichtleitung']).includes(n)), []); if (modus !== 'casual') assert.ok(wer.Stellvertreter > 20);
  // In Schritten von fünf Minuten kommt ganz selten die Schichtleitung dem Stellvertreter im selben Takt zuvor.
  assert.ok(zahl(b.zu, (q) => q.an === 'sicherheit' && q.befehl.art === 'entscheid' && !q.antwort.ok) <= (modus !== 'casual' && dt > 1 ? 2 : 0));
  if (modus === 'casual') assert.ok(M.l >= 90 && M.z >= 88, `Casual kommt ohne Entscheidung gut durch: ${M.l}, ${M.z}`);
  else { const c = MONAT['casual' + seed]; assert.ok(M.l <= c.l - 10 && M.g < c.g, `merklich schlechter: ${M.l} gegen ${c.l}`); assert.ok(M.l + mittel(M.stellv) < c.l - 2, 'schlechter auch ohne den Abzug für den Stellvertreter'); assert.ok(M.l >= 50, 'nie gescheitert: ' + M.l); }
  t.diagnostic(`${Math.round(M.g)} Gäste je Tag, Zufriedenheit leitung ${M.l.toFixed(1)} (schwächster Tag ${Math.min(...M.leitung)}), gaeste ${M.z.toFixed(1)}, letzter Tag ${M.gaeste[27]} Gäste und ${M.offen[27]} von 14 Fahrgeschäften offen; je Takt ${M.je.toFixed(3)} ms (dt ${dt}), 28 Tage ${M.sek.toFixed(1)} s, Speicherstand höchstens ${kb.toFixed(1)} kB; ${zahl(b.zu, () => true)} Befehle zugestellt; ${still} Stillstände mit gleicher Gästezahl; entschieden: ${Object.entries(wer).map((x) => x.join(' ')).join(', ')}; Abzug für den Stellvertreter ${mittel(M.stellv).toFixed(1)} Punkte`);
});

test('Leistung: ein Takt aller sechs Module im Mittel unter 1 ms, 28 Tage unter 60 s', (t) => {
  for (const modus of ['casual', 'simulation']) { const M = MONAT[modus + 1]; t.diagnostic(`${modus}: ${M.je.toFixed(3)} ms je Takt, ${M.sek.toFixed(1)} s`); assert.ok(M.je < 1, `${modus}: ${M.je} ms`); assert.ok(M.sek < 60); }
});

test('Wetter: jede Sorte hat Werte für die Netze; ein Wetter von außen gilt vor dem eigenen', () => {
  assert.deepEqual(Object.keys(WETTER).sort(), ['gewitter', 'regen', 'schnee', 'sonne']);
  const b = bund({ lies: (m) => (m === 'wetter' ? { sorte: 'sonne' } : null) }).bis(1, 10); assert.equal(b.lies('leitung').wetter, 'sonne'); assert.equal(b.z.m.netze.wetter.regen, 0);
});
