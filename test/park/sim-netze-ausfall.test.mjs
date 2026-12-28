// Park-Simulation, Modul netze: Abnahmepunkt 14, je Netz ein Ausfalltest mit gemessenem Verlauf.
// Trafo aus, Ringschnitt (sim-netze.test.mjs), ein Generator aus, 72 Stunden Notstrom, eine Kälteanlage aus, Pumpe aus, Rohrbruch, Server aus.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../../js/park/sim/netze/index.js';
import { W } from '../../js/park/sim/netze/werte.js';
import { PARK, ctxNeu, laufe } from './sim-hilfe.mjs';

const S = N.aufbau(PARK);
const start = (modus = 'casual', bis = 0, wetter) => {
  const ctx = ctxNeu({ modus }), z = N.neu(PARK, 1);
  if (wetter) N.befehl(z, { art: 'wetter', ...wetter }, ctx);
  if (bis) laufe(N, z, ctx, { minuten: bis });
  return { ctx, z, abs: bis };
};
const weiter = (o, minuten, jeMinute) => {
  for (let i = 0; i < minuten; i++) { N.tick(o.z, { tag: ((o.abs / 1440) | 0) + 1, minute: o.abs % 1440, dt: 1 }, o.ctx); o.abs++; if (jeMinute) jeMinute(i); }
};
const ok = (o, b) => { const r = N.befehl(o.z, b, o.ctx); assert.equal(r.ok, true, r.text); return r; };
const art = (o, name, ab = 0) => o.ctx.ereignisse.slice(ab).filter(e => e.art === 'netze-' + name);
const sek = e => ((e.tag - 1) * 1440 + e.minute) * 60 + (e.sek || 0);
const zeit = e => `${String((e.minute / 60) | 0).padStart(2, '0')}:${String(e.minute % 60).padStart(2, '0')}${e.sek !== undefined ? ':' + String(e.sek).padStart(2, '0') : ''}`;
const verlauf = (t, o, ab, nur) => { for (const e of o.ctx.ereignisse.slice(ab)) if (!nur || nur.test(e.art)) t.diagnostic(`  ${e.tag > 1 ? 'Tag ' + e.tag + ' ' : ''}${zeit(e)} ${e.art.slice(6)}: ${e.text}`); };
const pflichtOhne = o => S.pflicht.filter(i => !o.z.hat[i]).length;

test('Strom: Trafo aus. Batterie, Generator in 15 Sekunden, Bahnen im sicheren Halt, erst Medizin, Kälte, Hotels, dann der Rest', t => {
  const o = start('casual', 660), n0 = o.ctx.ereignisse.length;
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'trafo' });
  let ohne = 0, minUsv = 1e9, minuten = 0, stufen = [];
  const usv0 = o.z.strom.usv;
  weiter(o, 1);
  const l1 = N.lage(o.z, o.ctx);
  // Reihenfolge und Sekunden des Ablaufs aus Detailbuch I
  const e = name => art(o, name, n0)[0], t0 = sek(e('strom-ausfall'));
  assert.deepEqual(['strom-ausfall', 'batterie', 'bahnen-halt', 'generator-start', 'generator-laeuft', 'zuschaltung'].map(a => sek(e(a)) - t0), [0, 0, 0, 0, 15, 15]);
  assert.equal(art(o, 'generator-laeuft', n0).length, 2, 'beide Generatoren laufen');
  assert.equal(e('zuschaltung').stufe, W.pflichtStufe);
  assert.equal(l1.strom.quelle, 'notstrom');
  assert.equal(pflichtOhne(o), 0, 'Zentrale, Medizin, Hotels, Kälte nach der ersten Minute am Generator');
  assert.equal(l1.strom.notlicht.an, true);
  assert.ok(Object.values(l1.fahrgeschaefte).every(f => !f.strom && !f.frei), 'keine Bahn hat Fahrstrom');
  assert.equal(l1.verbraucher.kesselhaus.strom, false, 'der Rest wartet');
  const usvVerbrauch = usv0 - o.z.strom.usv;
  assert.ok(Math.abs(usvVerbrauch - S.usvKw * 15 / 3600) < 1e-9, 'der Batteriepuffer trägt Zentrale und Server genau 15 Sekunden');
  weiter(o, 600, () => {
    if (o.z.strom.seit < 0) return;
    minuten++; ohne += pflichtOhne(o); minUsv = Math.min(minUsv, o.z.strom.usv);
    if (stufen[stufen.length - 1] !== o.z.strom.stufe) stufen.push(o.z.strom.stufe);
    assert.ok(o.z.hat[S.I.server] > 0 && o.z.hat[S.I.zentrale] > 0);
    assert.equal(Math.abs(o.z.kaelte.t - S.K.hallenSoll) < 0.01, true);
  });
  const zurueck = e('strom-zurueck'), l2 = N.lage(o.z, o.ctx);
  assert.equal(zurueck.dauer, 3 * 120, 'die Technik repariert selbst (Casual): Reparatur der Trafostation in 360 Minuten');
  assert.equal(ohne, 0, 'kein Pflichtverbraucher war je ohne Strom');
  assert.ok(stufen.every(s => s <= W.restStufe), 'Bahnen und Ladepunkte bleiben bei Notstrom aus');
  assert.equal(l2.strom.ok, true); assert.equal(l2.strom.ohne, 0); assert.equal(l2.strom.quelle, 'netz');
  assert.deepEqual(l2.notstrom.generatoren.map(g => g.status), ['bereit', 'bereit']);
  t.diagnostic(`Trafo fällt um 11:00 Uhr aus (Casual). Ablauf mit Sekunden:`);
  verlauf(t, o, n0, /strom|batterie|bahnen|generator|zuschaltung|lastabwurf|reparatur|wartung-beginn|anlage-ausfall/);
  t.diagnostic(`Gemessen: Batteriepuffer gibt ${usvVerbrauch.toFixed(3)} kWh ab (15 s), Generatoren nach 15 s, Pflichtverbraucher ohne Strom 0 Minuten, Vorrangstufen im Verlauf ${stufen.join(' → ')}, Ausfall ${zurueck.dauer} Minuten, Kraftstoff ${o.z.heute.diesel.toFixed(0)} l, Tank danach ${l2.tankstand.prozent} %, Halle durchgehend ${S.K.hallenSoll} Grad`);

  // Simulation: Die Schutzautomatik läuft gleich, den Rest und die Reparatur muss der Parkleiter befehlen
  const s = start('simulation', 660);
  ok(s, { art: 'stoerung', was: 'anlage', anlage: 'trafo' });
  weiter(s, 240);
  let l = N.lage(s.z, s.ctx);
  assert.equal(l.strom.vorrangBis, W.pflichtStufe); assert.equal(l.strom.quelle, 'notstrom'); assert.equal(l.wartung.offen.length, 0);
  assert.equal(pflichtOhne(s), 0);
  ok(s, { art: 'lastabwurf', ab: 0 }); weiter(s, 2);
  l = N.lage(s.z, s.ctx);
  const bis = l.strom.vorrangBis;
  assert.ok(bis >= 5 && bis < 8, 'zugeschaltet wird, was beide Generatoren tragen');
  ok(s, { art: 'wartung', anlage: 'trafo' });
  weiter(s, 3 * 120 + 1);
  assert.equal(N.lage(s.z, s.ctx).strom.quelle, 'netz');
  t.diagnostic(`Simulation: 240 Minuten ohne Befehl bleibt es bei Vorrang 1 bis ${W.pflichtStufe} und ohne Reparatur; nach „Lastabwurf aufheben“ tragen die Generatoren bis Vorrang ${bis} (${l.strom.last} von ${l.strom.kapazitaet} kW); Reparaturauftrag, 360 Minuten später ist das Netz zurück`);
});

test('Strom: Netzausfall von außen mit Rückkehr, Photovoltaik fällt mit aus', t => {
  const o = start('simulation', 720);
  const pvVor = N.lage(o.z, o.ctx).strom.photovoltaik;
  ok(o, { art: 'stoerung', was: 'netz', dauer: 45 });
  weiter(o, 10);
  assert.equal(N.lage(o.z, o.ctx).strom.photovoltaik, 0);
  weiter(o, 40);
  const l = N.lage(o.z, o.ctx), z = art(o, 'strom-zurueck')[0];
  assert.equal(z.dauer, 45);
  assert.equal(l.strom.quelle, 'netz'); assert.equal(l.strom.ohne, 0); assert.ok(l.strom.photovoltaik > 0);
  t.diagnostic(`Netz 45 Minuten weg: Photovoltaik von ${pvVor} kW auf 0, Rückkehr nach ${z.dauer} Minuten, danach ${l.strom.photovoltaik} kW, alle ${l.strom.angeschlossen} Verbraucher versorgt`);
});

test('Notstrom: Ein Generator aus, der zweite trägt die Pflichtlast allein', t => {
  for (const [name, wetter, uhr] of [['Februarmittag', { aussen: 3 }, 720], ['Frostnacht, -12 Grad', { aussen: -8 }, 180], ['Sommernachmittag, 32 Grad', { aussen: 28, sonne: 0.9 }, 900]]) {
    const o = start('simulation', 1440 + uhr, wetter);
    ok(o, { art: 'stoerung', was: 'netz', dauer: 0 });
    weiter(o, 30);
    ok(o, { art: 'stoerung', was: 'anlage', anlage: 'generator-1' });
    let ohne = 0, maxLast = 0;
    weiter(o, 240, () => { ohne += pflichtOhne(o); maxLast = Math.max(maxLast, o.z.strom.pflicht); });
    const l = N.lage(o.z, o.ctx);
    assert.deepEqual(l.notstrom.generatoren.map(g => g.status), ['gestört', 'läuft']);
    assert.equal(ohne, 0, name);
    assert.ok(maxLast <= W.genKw, `${name}: ${maxLast} kW`);
    assert.equal(l.strom.vorrangBis, W.pflichtStufe);
    assert.ok(Math.abs(l.hallentemperatur - S.K.hallenSoll) < 0.01);
    t.diagnostic(`${name}: Generator 1 fällt aus, Generator 2 trägt höchstens ${maxLast.toFixed(0)} kW von ${W.genKw} kW, Pflichtverbraucher ohne Strom 0 Minuten in 4 Stunden, Halle ${l.hallentemperatur} Grad, Wärme in Ordnung: ${l.waerme.ok}`);
  }
});

test('Notstrom: Beide Generatoren aus. Batteriepuffer hält Server und Zentrale 4 Stunden, Notlicht 3 Stunden', t => {
  const o = start('simulation', 600);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'generator-1' }); ok(o, { art: 'stoerung', was: 'anlage', anlage: 'generator-2' });
  weiter(o, 5);
  assert.equal(N.lage(o.z, o.ctx).notstrom.ok, false);
  ok(o, { art: 'stoerung', was: 'netz', dauer: 0 });
  let server = 0, zentrale = 0, licht = 0;
  weiter(o, 300, () => { if (o.z.hat[S.I.server] === 2) server++; if (o.z.hat[S.I.zentrale] === 2) zentrale++; if (o.z.strom.nlAn) licht++; });
  const l = N.lage(o.z, o.ctx);
  assert.equal(server, S.K.usvStunden * 60);
  assert.equal(zentrale, S.K.usvStunden * 60);
  assert.equal(licht, W.notlichtStunden * 60);
  assert.equal(l.strom.quelle, 'aus');
  assert.equal(art(o, 'batterie-leer').length, 1); assert.equal(art(o, 'notlicht-aus').length, 1); assert.equal(art(o, 'server-ausfall').length, 1);
  assert.equal(l.daten.aktiv, 'keins', 'Simulation: Das Zweitsystem übernimmt erst auf Befehl');
  ok(o, { art: 'zweitsystem', an: true }); weiter(o, W.uebernahme);
  assert.equal(N.lage(o.z, o.ctx).daten.aktiv, 'zweit');
  t.diagnostic(`Beide Generatoren gestört, dann Netz weg: Server und Zentrale laufen ${server} Minuten am Batteriepuffer (${S.usvKwh} kWh bei ${S.usvKw} kW), das Notlicht ${licht} Minuten (${S.nlKwh.toFixed(0)} kWh bei ${S.nlKw.toFixed(1)} kW); danach ist alles dunkel, der Server aus, das Zweitsystem übernimmt auf Befehl`);
});

test('72 Stunden Notstrom für Zentrale, Medizin, Notlicht, Hotels und Kälte', t => {
  for (const [name, modus, wetter] of [['Februar, 3 Grad', 'simulation', { aussen: 3 }], ['Februar, 3 Grad', 'casual', { aussen: 3 }], ['Frost, -8 Grad', 'simulation', { aussen: -8 }], ['Frost, -8 Grad', 'casual', { aussen: -8 }]]) {
    const o = start(modus, 1080, wetter);
    ok(o, { art: 'stoerung', was: 'netz', dauer: 0 });
    let ohne = 0, maxLast = 0, summe = 0, tMin = 99, tMax = -99, kalt = 0, licht = 0;
    weiter(o, S.K.notstromStunden * 60, i => {
      if (i) ohne += pflichtOhne(o);
      maxLast = Math.max(maxLast, o.z.strom.pflicht); summe += o.z.strom.pflicht;
      tMin = Math.min(tMin, o.z.kaelte.t); tMax = Math.max(tMax, o.z.kaelte.t);
      if (!o.z.waerme.ok) kalt++;
      if (o.z.strom.nlAn) licht++;
    });
    const l72 = N.lage(o.z, o.ctx), rest = o.z.strom.tank;
    assert.equal(ohne, 0, `${name} ${modus}: Pflichtverbraucher ohne Strom`);
    assert.equal(licht, S.K.notstromStunden * 60, 'Notlicht durchgehend');
    assert.ok(rest > 0, `${name} ${modus}: Tank nach 72 Stunden ${rest} l`);
    assert.equal(l72.strom.quelle, 'notstrom');
    assert.ok(tMax - tMin < 0.02, 'Halle bleibt bei 13 Grad');
    let stunden = S.K.notstromStunden * 60;
    while (o.z.strom.tank > 0 && stunden < 400 * 60) { weiter(o, 1); stunden++; }
    t.diagnostic(`${name}, ${modus}: Pflichtlast im Mittel ${(summe / (S.K.notstromStunden * 60)).toFixed(0)} kW, höchstens ${maxLast.toFixed(0)} kW (Auslegung ${W.pflichtKw} kW); Pflichtverbraucher ohne Strom 0 Minuten; Tank ${S.tankL} l, nach 72 Stunden noch ${rest.toFixed(0)} l (${(rest / S.tankL * 100).toFixed(0)} %), leer nach ${(stunden / 60).toFixed(1)} Stunden; Halle ${tMin.toFixed(2)} bis ${tMax.toFixed(2)} Grad; Minuten mit Wärmemangel ${kalt}; ausgefallene Anlagen ${l72.wartung.ausgefallen.join(', ') || 'keine'}`);
  }
});

test('Kälte: Eine Anlage aus, die zweite trägt die volle Last, die Halle bleibt bei 13 Grad', t => {
  // Auslegungstag: 28 Grad im Mittel, 32 Grad um 15 Uhr, volle Halle. Anlage A fällt um 0:00 Uhr aus, niemand repariert (Simulation).
  const o = start('simulation', 1440, { aussen: 28, sonne: 0.9 }), n0 = o.ctx.ereignisse.length;
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-a' });
  let maxLast = 0, tMin = 99, tMax = -99, eisbar = 0;
  const reihe = [];
  weiter(o, 1440, i => {
    const l = N.lage(o.z, o.ctx);
    maxLast = Math.max(maxLast, l.kaelte.last); tMin = Math.min(tMin, o.z.kaelte.t); tMax = Math.max(tMax, o.z.kaelte.t);
    if (!l.verbraucher['innen-eisbar'].kaelte) eisbar++;
    if (i % 180 === 179) reihe.push(`${(i + 1) / 60} Uhr ${o.z.kaelte.t.toFixed(2)} Grad bei ${l.kaelte.last.toFixed(0)} kW`);
  });
  let l = N.lage(o.z, o.ctx);
  assert.deepEqual(l.kaelte.anlagen, { A: 'gestört', B: 'läuft' });
  assert.equal(art(o, 'kaelte-uebernahme', n0).length, 1);
  assert.ok(maxLast <= W.kaelteKw, `volle Last ${maxLast} kW, eine Anlage ${W.kaelteKw} kW`);
  assert.ok(Math.abs(tMin - S.K.hallenSoll) < 0.005 && Math.abs(tMax - S.K.hallenSoll) < 0.005, `Halle ${tMin} bis ${tMax}`);
  assert.equal(eisbar, 0);
  assert.equal(art(o, 'halle-warm', n0).length, 0);
  t.diagnostic(`Auslegungstag (28 Grad im Mittel, 32 Grad um 15 Uhr), Anlage A ab 0:00 Uhr gestört: Anlage B allein, höchste Last von Halle und Eisbar ${maxLast.toFixed(0)} kW von ${W.kaelteKw} kW, Reserve ${(W.kaelteKw - maxLast).toFixed(0)} kW`);
  t.diagnostic(`Temperaturverlauf der Halle: ${reihe.join(', ')}; Spanne über den Tag ${tMin.toFixed(4)} bis ${tMax.toFixed(4)} Grad; Eisbar ohne Kälte 0 Minuten`);
  // Gegenprobe: Fällt auch die zweite aus, wird die Halle wärmer. Die Rechnung hält die 13 Grad nicht von selbst.
  weiter(o, 720);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-b' });
  const warm = [];
  weiter(o, 180, i => { if (i % 30 === 29) warm.push(`${i + 1} min ${o.z.kaelte.t.toFixed(2)}`); });
  const hoch = o.z.kaelte.t, warnung = art(o, 'halle-warm', n0)[0];
  assert.ok(hoch > S.K.hallenSoll + 1.5, `nach 3 Stunden ohne Kälte ${hoch} Grad`);
  assert.ok(warnung);
  assert.equal(N.lage(o.z, o.ctx).verbraucher.polarhalle.kaelte, false);
  ok(o, { art: 'wartung', anlage: 'kaelte-b' });
  let bisFertig = 0, bisKalt = 0;
  while (!art(o, 'reparatur-fertig', n0).length && bisFertig < 2000) { weiter(o, 1); bisFertig++; }
  const spitze = o.z.kaelte.t;
  while (o.z.kaelte.t > S.K.hallenSoll + 0.001 && bisKalt < 5000) { weiter(o, 1); bisKalt++; }
  assert.ok(Math.abs(o.z.kaelte.t - S.K.hallenSoll) < 0.01);
  assert.equal(art(o, 'halle-kalt', n0).length, 1);
  t.diagnostic(`Gegenprobe, beide Anlagen ab 12:00 Uhr aus: ${warm.join(', ')} Grad; Meldung „Halle warm“ um ${zeit(warnung)} Uhr; Reparatur von B nach ${bisFertig} Minuten fertig bei ${spitze.toFixed(2)} Grad, danach ${bisKalt} Minuten bis zurück auf ${S.K.hallenSoll} Grad`);

  // Casual: Die Technik repariert selbst
  const c = start('casual', 600, { aussen: 28, sonne: 0.9 }), c0 = c.ctx.ereignisse.length;
  ok(c, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-b' });
  let cMax = 0;
  weiter(c, 500, () => { cMax = Math.max(cMax, Math.abs(c.z.kaelte.t - S.K.hallenSoll)); });
  assert.ok(cMax < 0.005);
  assert.deepEqual(['kaelte-uebernahme', 'reparatur-fertig', 'kaelte-normal'].map(a => art(c, a, c0).length), [1, 1, 1]);
  t.diagnostic(`Casual, Anlage B fällt um 10:00 Uhr aus:`);
  verlauf(t, c, c0, /kaelte|reparatur|wartung-beginn|anlage-ausfall/);
  t.diagnostic(`  größte Abweichung der Halle von ${S.K.hallenSoll} Grad: ${cMax.toFixed(4)} Kelvin`);
});

test('Wärme: Spitzenkessel aus in der Februarnacht. Der Speicher überbrückt, dann fehlt Wärme, bis repariert ist', t => {
  // 22:00 Uhr, 3 Grad im Mittel: Die Kälte liefert nachts kaum Abwärme, die Hotels brauchen am meisten
  const o = start('simulation', 1320), n0 = o.ctx.ereignisse.length;
  const vor = N.lage(o.z, o.ctx).waerme;
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'kessel' });
  let bisMangel = 0;
  while (!art(o, 'waerme-mangel', n0).length && bisMangel < 1000) { weiter(o, 1); bisMangel++; }
  const l = N.lage(o.z, o.ctx);
  assert.equal(l.waerme.ok, false);
  assert.equal(l.verbraucher.hafenhotel.waerme, false); assert.equal(l.verbraucher.polarhotel.waerme, false);
  assert.equal(l.verbraucher.hafenhotel.strom, true);
  assert.ok(l.waerme.fehlt > 0);
  ok(o, { art: 'wartung', anlage: 'kessel' });
  let bisGut = 0, bisWarm = 0;
  while (!art(o, 'waerme-normal', n0).length && bisGut < 2000) { weiter(o, 1); bisGut++; }
  assert.equal(N.lage(o.z, o.ctx).waerme.ok, true);
  const tief = o.z.kaelte.t;
  assert.ok(tief < S.K.hallenSoll, 'ohne Fernwärme kühlt die Halle in der Februarnacht unter das Soll');
  while (o.z.kaelte.t < S.K.hallenSoll - 0.001 && bisWarm < 3000) { weiter(o, 1); bisWarm++; }
  assert.ok(Math.abs(o.z.kaelte.t - S.K.hallenSoll) < 0.01);
  t.diagnostic(`Spitzenkessel fällt um 22:00 Uhr aus: Bedarf ${vor.last} kW, Abwärme ${vor.abwaerme} kW, Speicher ${vor.speicher} kWh; Wärmemangel nach ${bisMangel} Minuten (es fehlen ${l.waerme.fehlt} kW), Reparatur durch den Nachttechniker, Wärme wieder da nach weiteren ${bisGut} Minuten; Halle dabei auf ${tief.toFixed(2)} Grad gefallen, ${bisWarm} Minuten später wieder bei ${S.K.hallenSoll} Grad`);
  // Casual: gleiche Störung am Tag, die Technik repariert in 180 Minuten, der Speicher reicht
  const c = start('casual', 600), c0 = c.ctx.ereignisse.length;
  ok(c, { art: 'stoerung', was: 'anlage', anlage: 'kessel' });
  weiter(c, 400);
  t.diagnostic(`Casual, Kessel fällt um 10:00 Uhr aus: ${art(c, 'reparatur-fertig', c0).length} Reparatur, Meldungen Wärmemangel ${art(c, 'waerme-mangel', c0).length}, Speicher danach ${N.lage(c.z, c.ctx).waerme.speicher} kWh`);
  assert.equal(art(c, 'reparatur-fertig', c0).length, 1);
});

test('Wasser: Pumpe aus. Die Reservepumpe übernimmt; ohne Umwälzung stehen die Wasserfahrten und die Werte kippen', t => {
  const o = start('simulation', 540), n0 = o.ctx.ereignisse.length;
  weiter(o, 1);
  const wert = () => N.lage(o.z, o.ctx).wasserwerte, w0 = wert();
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'pumpe-1' }); weiter(o, 30);
  const w1 = wert(), l1 = N.lage(o.z, o.ctx);
  assert.equal(w1.durchfluss, w0.durchfluss, 'Reservepumpe hält die Umwälzung');
  assert.equal(art(o, 'pumpe-reserve', n0).length, 1);
  assert.equal(l1.wasser.reserve, 0); assert.equal(l1.fahrgeschaefte['Sturmbucht'].frei, true);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'pumpe-2' }); weiter(o, 60);
  const w2 = wert(), l2 = N.lage(o.z, o.ctx);
  assert.equal(w2.durchfluss, w0.durchfluss / 2);
  assert.equal(art(o, 'umwaelzung-schwach', n0).length, 1);
  assert.ok(w2.truebung > w1.truebung);
  assert.equal(l2.wasser.ok, false);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'pumpe-3' }); weiter(o, 60);
  const w3 = wert(), l3 = N.lage(o.z, o.ctx);
  assert.equal(w3.durchfluss, 0); assert.equal(w3.druck, 0);
  assert.equal(art(o, 'umwaelzung-aus', n0).length, 1);
  for (const f of S.fahrten) assert.equal(l3.fahrgeschaefte[f.name].frei, !f.wasser, f.name);
  assert.equal(l3.verbraucher.hafenbecken.wasser, false);
  assert.ok(w3.truebung > w2.truebung && w3.chlor < w2.chlor && w3.ph > w2.ph);
  for (const p of ['pumpe-1', 'pumpe-2', 'pumpe-3']) ok(o, { art: 'wartung', anlage: p });
  let bis = 0;
  while (N.lage(o.z, o.ctx).wasserwerte.durchfluss < w0.durchfluss && bis < 1000) { weiter(o, 1); bis++; }
  weiter(o, 120);
  const w4 = wert();
  assert.equal(N.lage(o.z, o.ctx).fahrgeschaefte['Sturmbucht'].frei, true);
  assert.ok(w4.truebung < w3.truebung);
  const zeile = (n, w) => `${n}: ${w.durchfluss} m³/h, ${w.druck} bar, Trübung ${w.truebung} NTU, Chlor ${w.chlor} mg/l, pH ${w.ph}`;
  t.diagnostic(`Messwerte der Wasseraufbereitung (Kreislauf ${Math.round(S.wasserM3)} m³, drei Pumpen zu ${W.pumpeM3h} m³/h, zwei laufen):`);
  for (const z of [zeile('9:00 Uhr, alles läuft', w0), zeile('Pumpe 1 aus, 30 Minuten später (Reserve läuft)', w1), zeile('Pumpe 2 auch aus, 60 Minuten später', w2), zeile('alle drei aus, 60 Minuten später', w3), zeile(`Reparatur beauftragt, volle Umwälzung nach ${bis} Minuten, 120 Minuten danach`, w4)]) t.diagnostic('  ' + z);
  // ohne Strom an der Wasseraufbereitung läuft keine Pumpe
  const s = start('simulation', 660);
  ok(s, { art: 'schalten', was: 'raum-wasseraufbereitung', an: false }); weiter(s, 2);
  assert.equal(N.lage(s.z, s.ctx).wasserwerte.durchfluss, 0);
});

test('Wasser: Rohrbruch im Servicegang. Druckabfall, Ventile zu, Gang gesperrt, Umleitung, Reparatur in 90 Minuten', t => {
  const kante = '336/240-379/249';
  const o = start('casual', 660), n0 = o.ctx.ereignisse.length;
  ok(o, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante });
  weiter(o, 1);
  const e = name => art(o, name, n0)[0], t0 = sek(e('rohrbruch')), l1 = N.lage(o.z, o.ctx);
  assert.equal(sek(e('ventile-zu')) - t0, 20);
  assert.equal(sek(e('gang-gesperrt')) - t0, 20);
  assert.ok(e('gang-gesperrt').umleitung > e('gang-gesperrt').direkt);
  assert.deepEqual(l1.gaenge.gesperrt.map(g => g.kante), [kante]);
  assert.equal(l1.wasserwerte.leck, 0, 'Ventile zu: kein Verlust mehr');
  assert.equal(l1.verbraucher.pyramide.wasser, false, 'hinter der Bruchstelle fehlt das Wasser');
  assert.equal(l1.fahrgeschaefte['Pyramide: Wildwasserbahn'].frei, false);
  assert.equal(l1.fahrgeschaefte['Sturmbucht'].frei, true, 'vor der Bruchstelle läuft der Kreislauf weiter');
  assert.equal(N.linien(o.z, o.ctx).wasser.find(x => x.id === kante).zustand, 'defekt');
  weiter(o, W.bruchDauer - 2);
  assert.equal(art(o, 'leitung-repariert', n0).length, 0);
  weiter(o, 1);
  const rep = e('leitung-repariert'), l2 = N.lage(o.z, o.ctx);
  assert.equal(rep.dauer, W.bruchDauer);
  assert.equal(art(o, 'gang-frei', n0).length, 1);
  weiter(o, 2);
  const l3 = N.lage(o.z, o.ctx);
  assert.equal(l2.gaenge.gesperrt.length, 0); assert.equal(l3.wasser.ok, true); assert.equal(l3.verbraucher.pyramide.wasser, true);
  t.diagnostic(`Rohrbruch im Wasserkreislauf, Gang ${kante}, 11:00 Uhr (Casual):`);
  verlauf(t, o, n0, /rohrbruch|ventile|gang|wartung-beginn|leitung/);
  t.diagnostic(`  Gemessen: Ventile zu nach 20 s, Umleitung ${e('gang-gesperrt').umleitung} m statt ${e('gang-gesperrt').direkt} m, Reparatur ${rep.dauer} Minuten, Wasserverlust ${o.z.heute.leck.toFixed(1)} m³, ohne Wasser in der Zeit: Die Pyramide (Wildwasserbahn)`);

  // Simulation: Der Sensor meldet, alles Weitere ist Sache des Parkleiters. Bis dahin läuft das Wasser aus.
  const s = start('simulation', 660), s0 = s.ctx.ereignisse.length;
  ok(s, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante });
  weiter(s, 45);
  let l = N.lage(s.z, s.ctx);
  assert.equal(art(s, 'rohrbruch', s0).length, 1); assert.equal(art(s, 'ventile-zu', s0).length, 0);
  assert.deepEqual(l.wartung.schaeden, [{ netz: 'wasser', kante, art: 'Rohrbruch', dicht: false, seitMinuten: 45, auftrag: '' }], 'der offene Schaden steht in der Lage');
  assert.deepEqual(l.gaengeGesperrt, []);
  assert.equal(l.wasserwerte.leck, W.leckM3h);
  assert.ok(l.wasserwerte.druck < 1);
  const verlust = s.z.heute.leck, zisterne = l.wasserwerte.zisterne, druck = l.wasserwerte.druck;
  ok(s, { art: 'ventil', netz: 'wasser', kante, zu: true });
  assert.equal(N.befehl(s.z, { art: 'ventil', netz: 'wasser', kante, zu: false }, s.ctx).ok, false, 'gebrochenes Rohr bleibt abgesperrt');
  const stueck = PARK.gaenge.stuecke.findIndex(([a, b]) => [`${a.join('/')}-${b.join('/')}`, `${b.join('/')}-${a.join('/')}`].includes(kante));
  assert.deepEqual(N.lage(s.z, s.ctx).gaengeGesperrt, [stueck], 'Nummer des Teilstücks in PARK.gaenge.stuecke');
  ok(s, { art: 'wartung', netz: 'wasser', kante });
  weiter(s, W.bruchDauer + 1);
  l = N.lage(s.z, s.ctx);
  assert.equal(art(s, 'leitung-repariert', s0).length, 1); assert.equal(l.wasser.ok, true); assert.deepEqual(l.gaengeGesperrt, []);
  // Nur der Reparaturauftrag, ohne eigenen Befehl für die Ventile: Die Technik sperrt das Rohr selbst ab und repariert
  const r = start('simulation', 660), r0 = r.ctx.ereignisse.length;
  ok(r, { art: 'stoerung', was: 'rohrbruch', netz: 'wasser', kante }); weiter(r, 10);
  ok(r, { art: 'wartung', netz: 'wasser', kante }); weiter(r, 1);
  assert.equal(art(r, 'ventile-zu', r0).length, 1);
  weiter(r, W.bruchDauer);
  assert.equal(N.lage(r.z, r.ctx).wasser.ok, true); assert.equal(art(r, 'leitung-repariert', r0)[0].dauer, 10 + W.bruchDauer);
  t.diagnostic(`Simulation: 45 Minuten ohne Befehl laufen ${verlust.toFixed(1)} m³ aus (${W.leckM3h} m³/h), Druck dabei ${druck} bar statt ${W.druckBar}, Zisterne von ${Math.round(W.zisterneM3 * 0.7)} auf ${zisterne} m³; nach dem Befehl „Ventil zu“ ${W.bruchDauer} Minuten Reparatur`);

  // gleicher Ablauf in den anderen Rohrnetzen, Leitung vom Zufall gewählt
  for (const netz of ['trinkwasser', 'waerme', 'kaelte']) {
    const r = start('casual', 660), r0 = r.ctx.ereignisse.length;
    ok(r, { art: 'stoerung', was: 'rohrbruch', netz });
    weiter(r, W.bruchDauer + 1);
    assert.deepEqual(['rohrbruch', 'ventile-zu', 'leitung-repariert'].map(a => art(r, a, r0).length), [1, 1, 1], netz);
    weiter(r, 5);
    assert.equal(N.lage(r.z, r.ctx)[netz].ok, true, netz);
  }
});

test('Daten: Server aus. Zweitsystem übernimmt in 4 Minuten, Abgleich alle 15 Minuten, eigene Kühlung und Gaslöschanlage', t => {
  // Casual: Ausfall um 10:07 Uhr, sieben Minuten nach dem letzten Abgleich
  const o = start('casual', 607), n0 = o.ctx.ereignisse.length;
  assert.equal(N.lage(o.z, o.ctx).daten.abgleichVor, 7);
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' });
  const ohne = [];
  weiter(o, 6, () => { const l = N.lage(o.z, o.ctx); ohne.push(l.daten.ohne); });
  const aus = art(o, 'server-ausfall', n0)[0], ueb = art(o, 'zweitsystem-aktiv', n0)[0];
  assert.equal(aus.verlust, 7);
  assert.equal(ueb.minuten, W.uebernahme);
  assert.equal(sek(ueb) - sek(aus), W.uebernahme * 60);
  assert.deepEqual(ohne, [126, 126, 126, 0, 0, 0].map(n => n && S.v.length));
  let l = N.lage(o.z, o.ctx);
  assert.equal(l.daten.aktiv, 'zweit'); assert.equal(l.daten.ok, false);
  weiter(o, 200);
  l = N.lage(o.z, o.ctx);
  const zur = art(o, 'server-zurueck', n0)[0];
  assert.equal(l.daten.aktiv, 'park'); assert.equal(l.daten.ok, true);
  assert.equal(zur.minute % W.abgleich, 0, 'zurück geht es mit einem Abgleich');
  t.diagnostic(`Server fällt um 10:07 Uhr aus (Casual):`);
  verlauf(t, o, n0, /server|zweitsystem|reparatur|wartung-beginn|anlage-ausfall/);
  t.diagnostic(`  Gemessen: letzter Abgleich ${aus.verlust} Minuten vor dem Ausfall (höchstens ${W.abgleich}), Übernahme nach ${ueb.minuten} Minuten, Anschlüsse ohne Daten je Minute: ${ohne.join(', ')}`);

  // Abgleich: läuft alle 15 Minuten, der Abstand zum letzten ist nie größer
  const a = start('simulation', 300); let maxVor = 0;
  weiter(a, 600, () => { maxVor = Math.max(maxVor, N.lage(a.z, a.ctx).daten.abgleichVor); });
  assert.equal(maxVor, W.abgleich);
  // ohne Leitung nach außen kein Abgleich und keine Übernahme
  ok(a, { art: 'stoerung', was: 'wan', dauer: 0 }); weiter(a, 40);
  assert.ok(N.lage(a.z, a.ctx).daten.abgleichVor > W.abgleich);
  assert.equal(N.befehl(a.z, { art: 'zweitsystem', an: true }, a.ctx).ok, false);
  ok(a, { art: 'stoerung', was: 'wan', ende: true });

  // eigene Kühlung: Fällt sie aus, wird der Raum warm, der Server schaltet ab
  const k = start('casual', 600), k0 = k.ctx.ereignisse.length;
  ok(k, { art: 'stoerung', was: 'anlage', anlage: 'serverkuehlung' });
  k.ctx.modus = 'simulation';   // niemand repariert
  let bisAus = 0;
  while (!art(k, 'server-heiss', k0).length && bisAus < 500) { weiter(k, 1); bisAus++; }
  const heiss = N.lage(k.z, k.ctx).daten.serverraum;
  assert.ok(heiss >= W.serverAus);
  assert.equal(art(k, 'server-ausfall', k0).length, 1);
  k.ctx.modus = 'casual'; weiter(k, 300);
  assert.equal(N.lage(k.z, k.ctx).daten.ok, true);
  t.diagnostic(`Kühlung des Serverraums fällt aus: von ${W.serverTemp} auf ${heiss} Grad in ${bisAus} Minuten, dann schaltet der Server ab und das Zweitsystem übernimmt; nach Reparatur der Kühlung führt der Server im Park wieder`);

  // Gaslöschanlage: Brand im Serverraum
  const b = start('casual', 600), b0 = b.ctx.ereignisse.length;
  ok(b, { art: 'stoerung', was: 'serverbrand' });
  weiter(b, 10);
  l = N.lage(b.z, b.ctx);
  assert.equal(art(b, 'gasloeschung', b0)[0].geloescht, true);
  assert.equal(l.daten.aktiv, 'zweit'); assert.ok(l.daten.gesperrt > 0);
  weiter(b, 400);
  assert.equal(N.lage(b.z, b.ctx).daten.ok, true);
  t.diagnostic(`Brand im Serverraum: Gaslöschanlage löst aus, Raum ${W.loeschSperre} Minuten gesperrt, Zweitsystem nach ${art(b, 'zweitsystem-aktiv', b0)[0].minuten} Minuten, Server nach der Reparatur zurück`);
});

test('Daten: Das Zweitsystem führt und die Leitung nach außen reißt ab. Niemand hat Daten, bis Leitung oder Server zurück sind', t => {
  const o = start('casual', 600), n0 = o.ctx.ereignisse.length;
  ok(o, { art: 'stoerung', was: 'anlage', anlage: 'server' }); weiter(o, 10);
  assert.equal(N.lage(o.z, o.ctx).daten.aktiv, 'zweit');
  ok(o, { art: 'stoerung', was: 'wan', dauer: 30 });
  let ohne = 0;
  weiter(o, 60, () => { if (N.lage(o.z, o.ctx).daten.ohne) ohne++; });
  assert.equal(art(o, 'zweitsystem-aus', n0).length, 1);
  assert.equal(N.lage(o.z, o.ctx).daten.aktiv, 'zweit', 'Leitung wieder da: Das Zweitsystem übernimmt erneut');
  weiter(o, 200);
  assert.equal(N.lage(o.z, o.ctx).daten.ok, true);
  t.diagnostic(`Leitung nach außen 30 Minuten weg, während das Zweitsystem führt: ${ohne} Minuten ohne Daten, danach übernimmt es erneut; Server im Park führt nach der Reparatur wieder`);
  // Holt der Parkleiter das Zweitsystem nach einem Ausfall und wechselt dann zu Casual, geht es von selbst zurück
  const s = start('simulation', 600);
  ok(s, { art: 'stoerung', was: 'anlage', anlage: 'server' }); ok(s, { art: 'zweitsystem', an: true }); weiter(s, 10);
  ok(s, { art: 'wartung', anlage: 'server' }); weiter(s, 200);
  assert.equal(N.lage(s.z, s.ctx).daten.aktiv, 'zweit', 'Simulation: zurück nur auf Befehl');
  s.ctx.modus = 'casual'; weiter(s, 16);
  assert.equal(N.lage(s.z, s.ctx).daten.aktiv, 'park');
});

test('Störungen von außen enden: nach der Dauer, mit ende: true oder durch Reparatur', t => {
  // ohne Angabe 120 Minuten, in beiden Modi: Ein Störfall läuft von selbst bis zum Ende
  for (const modus of ['casual', 'simulation']) {
    const o = start(modus, 600);
    ok(o, { art: 'stoerung', was: 'netz' }); ok(o, { art: 'stoerung', was: 'wan' });
    weiter(o, W.stoerDauer + 1);
    const l = N.lage(o.z, o.ctx);
    assert.equal(l.strom.quelle, 'netz'); assert.equal(l.daten.zweitsystem, true);
    assert.equal(art(o, 'strom-zurueck')[0].dauer, W.stoerDauer);
  }
  // Der Auslöser (Modul sicherheit) beendet, was er begonnen hat
  const o = start('simulation', 600), faelle = [{ was: 'anlage', anlage: 'kaelte-a' }, { was: 'rohrbruch', netz: 'wasser', kante: '213/309-188/305' }, { was: 'schnitt', netz: 'daten', kante: '504/361-500/280' }, { was: 'netz', dauer: 0 }];
  for (const f of faelle) {
    ok(o, { art: 'stoerung', ...f }); weiter(o, 5);
    ok(o, { art: 'stoerung', ...f, ende: true }); weiter(o, 2);
    const l = N.lage(o.z, o.ctx);
    for (const k of ['strom', 'kaelte', 'wasser', 'daten']) assert.equal(l[k].ok, true, `${f.was}: ${k}`);
    assert.deepEqual([l.wartung.schaeden, l.wartung.ausgefallen, l.wartung.offen], [[], [], []], f.was);
    if (f.was !== 'netz') assert.equal(N.befehl(o.z, { art: 'stoerung', ...f, ende: true }, o.ctx).ok, false, 'nichts mehr zu beenden');
  }
  assert.deepEqual(N.pruefe(o.z, o.ctx), []);
  // Fällt eine Anlage vor ihrem Wartungstermin aus, gilt der Termin nicht mehr
  const p = start('casual', 600);
  ok(p, { art: 'wartung', anlage: 'kaelte-a', tag: 20 }); ok(p, { art: 'stoerung', was: 'anlage', anlage: 'kaelte-a' });
  weiter(p, 361);
  assert.equal(N.lage(p.z, p.ctx).kaelte.anlagen.A, 'läuft');
  t.diagnostic(`Netzausfall ohne Angabe endet nach ${W.stoerDauer} Minuten; ${faelle.length} Störungen mit ende: true beendet, danach keine Schäden, keine offenen Aufträge; Ausfall vor dem Wartungstermin: Reparatur nach 360 Minuten fertig`);
});

test('Tank: Nach einem Ausfall kommt Kraftstoff mit der Anlieferung um 5:00 Uhr', t => {
  // Casual bestellt selbst nach
  const c = start('casual', 600);
  ok(c, { art: 'stoerung', was: 'netz', dauer: 600 }); weiter(c, 700);
  const leer = N.lage(c.z, c.ctx).tankstand;
  assert.ok(leer.prozent < 95 && leer.bestellt);
  weiter(c, 1440 + W.anlieferung + 1 - c.abs);
  assert.equal(N.lage(c.z, c.ctx).tankstand.prozent, 100);
  // Simulation: nur auf Befehl
  const s = start('simulation', 600);
  assert.equal(N.befehl(s.z, { art: 'tanken' }, s.ctx).ok, false, 'der Tank ist voll');
  ok(s, { art: 'stoerung', was: 'netz', dauer: 600 }); weiter(s, 2 * 1440);
  const ohne = N.lage(s.z, s.ctx).tankstand;
  assert.ok(ohne.prozent < 100 && !ohne.bestellt);
  ok(s, { art: 'tanken' }); assert.equal(N.befehl(s.z, { art: 'tanken' }, s.ctx).ok, false, 'schon bestellt');
  weiter(s, 1440);
  const e = art(s, 'getankt');
  assert.deepEqual([e.length, e[0].minute], [1, W.anlieferung]);
  assert.equal(N.lage(s.z, s.ctx).tankstand.prozent, 100);
  t.diagnostic(`Zehn Stunden Notstrom: Tank ${leer.prozent} % (Casual, bestellt selbst) und ${ohne.prozent} % (Simulation, wartet auf den Befehl); geliefert um 5:00 Uhr: ${art(c, 'getankt')[0].liter} und ${e[0].liter} l`);
});
