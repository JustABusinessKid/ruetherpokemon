// Ibiza-Welt, Paket „zimmer“: Jedes Gespräch, jede Option, jeder Posten, jedes Ding und jede Aktivität wird in vielen Lagen wirklich
// durchgespielt (beide Seiten jedes Würfels). Findet tote Optionen, leere Texte und Abstürze.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { lage, setWetter, stelle } from '../../js/ibiza/uhr.js';
import { stempel } from '../../js/ibiza/zimmer/gemein.js';

const P = K.REG.pakete.get('zimmer'), T0 = Date.UTC(2027, 7, 3, 9, 0);
const KAPUTT = /undefined|NaN|\[object/;
const L = (zeit, tag = 'mi', wetter = 'schoen') => { stelle({ versatz: 0 }); setWetter(wetter); stelle({ zeit, tag }, T0); return lage(T0, T0); };
// Alle Quellen: Figuren und Punkte (jede: true einmal je Stelle, bei den Türen reicht ein Flügel)
const quellen = [];
for (const f of P.figuren) if (f.rede) quellen.push({ ...f });
for (const p of P.punkte) if (p.rede) (p.jede ? K.stellen(p.ort, p.platz, p.was) : [null]).forEach((_, i) => { if (!p.jede || /3000$/.test(p.id) || i === 0) quellen.push(p.jede ? { ...p, basis: p.id, id: `${p.id}#${i}`, nr: i } : { ...p }); });
for (const w of P.wachen) quellen.push({ id: w.id, rede: w.folge.rede });
const alleKleider = Object.fromEntries(Object.keys(P.dinge).map(id => [id, 1]));

// Lagen, in denen gespielt wird: Zeit, Wetter, Team, Stand
const LAGEN = [
  { zeit: '12:00' }, { zeit: '12:00', team: ['viktor'], x: { nimm: 1 } }, { zeit: '18:45', team: ['viktor', 'christian', 'hildegard'], s: { band: 'ohne', flags: { 'zimmer-viktor-nein': 2 } } },
  { zeit: '10:00', s: { tasche: {} } }, { zeit: '10:00', zust: ['zimmer-schlafmangel'] }, { zeit: '15:30', team: ['ramona'], ereignis: 'weltlauf-reisebus' }, { zeit: '23:45' }, { zeit: '20:15', s: { band: 'gold', flags: { 'zimmer-goldkauf': true } } }, { zeit: '21:45', wetter: 'regen' }, { zeit: '09:00', wetter: 'nachflut', s: { tasche: { 'zimmer-post': 1 } } },
  { zeit: '12:00', alles: true, s: { ruf: { personal: 20 }, flags: { 'zimmer-ordnung': 20, 'zimmer-tip': 200, 'zimmer-hupferl': 1, 'zimmer-dnd': true, 'zimmer-tuch-balkon': true, 'zimmer-frotte': 1, 'zimmer-rechnung': 900, 'zimmer-weckruf': '08:30', 'zimmer-late': true, 'zimmer-pfand': true, 'zimmer-safe-code': '1234', 'zimmer-safe': 700, 'zimmer-schrieb-kraemer': 1 } } },
  { zeit: '21:45', alles: true, team: ['christian'], s: { ruf: { personal: 13 }, flags: { 'zimmer-ordnung': 90, 'zimmer-rechnung': 4000 }, zaehler: { erwischt: 3 } } },
  { zeit: '12:00', s: { werte: { pegel: 70, sonne: 80 }, ruf: { personal: -10 }, flags: { 'zimmer-safe-code': '2019', 'zimmer-safe-zu': 1 } } }, { zeit: '12:00', s: { werte: { pegel: 90 }, flags: { 'zimmer-safe-code': '2019' } } },
  { zeit: '12:00', weg: 90, s: { tasche: {} } }, { zeit: '12:00', weg: 90, neu: 10, s: { tasche: {} } }, { zeit: '12:00', weg: 90, neu: -5, s: { tasche: { 'zimmer-altekarte': 1 } } }, { zeit: '12:00', s: { tasche: {}, pakete: { zimmer: { safe: { zimmerkarte: 1, 'zimmer-magnet': 1 }, schrank: { 'zimmer-hose': 1 }, spind: { beine: 'zimmer-hose' } } }, flags: { 'zimmer-safe-code': '4711' } } },
  ...['massage', 'steine', 'gurke', 'kur'].flatMap(was => [{ zeit: '14:00', termin: [was, 840] }, { zeit: '14:00', termin: [was, 840], zust: ['zimmer-geduscht'] }, { zeit: '13:00', termin: [was, 840] }]),
  { zeit: '12:00', zust: ['zimmer-geduscht', 'zimmer-querulant'], team: ['viktor'], s: { zaehler: { 'zimmer-viktor-dusche': 1 }, merk: { 'familie-stefan': { n: 2 }, 'familie-moshe': { n: 1 } }, flags: { 'zimmer-upgrade': 1 }, band: 'gold', heute: { n: { 'akt-zimmer-schlange': 1 } } } },
  { zeit: '12:00', alles: true, kauf: true, raum: 'out' }, { zeit: '12:00', an: true, alles: true, s: { flags: { 'zimmer-safe-code': '0070' } } }, { zeit: '12:00', ereignis: 'weltlauf-stromausfall', s: { flags: { 'zimmer-safe-code': '3102' } } },
  { zeit: '12:00', putz: true, leer: true, raum: 'out', s: { flags: { 'zimmer-ordnung': 20 }, tasche: { 'zimmer-gutschein': 1 } } }, { zeit: '12:00', raum: 'out', s: { werte: { pegel: 70 } } },
  // Kleidung mit Zustand (stoff.js): im Zimmer, draußen und in einem fremden Raum
  ...[{}, { raum: 'out', fort: true }, { fort: true }].map(x => ({ zeit: '12:00', ...x, s: { tasche: { handtuch: 1, 'zimmer-hemd': 1, 'zimmer-polo': 1, 'zimmer-hawaiihemd': 1 }, leib: { '*': {}, christian: { an: { oben: 'zimmer-hemd' } }, hildegard: { an: { oben: 'zimmer-polo' } } },
    pakete: { zimmer: { stoff: { 'zimmer-hemd': { n: 80, s: 60, f: 'rotwein', ft: 0 }, 'zimmer-badehose': { n: 90, o: 'leine' }, 'zimmer-flipflops': { o: 'leine' }, 'zimmer-sakko': { o: 'paket' }, 'zimmer-schuhe': { o: 'beet' }, 'zimmer-shirt-70': { o: 'gast' } } } } } })),
  // Alles auf der Leine noch nass; zum Umziehen ist nichts da, also wird geliehen
  { zeit: '12:00', s: { tasche: { 'zimmer-hemd': 1, 'zimmer-polo': 1 }, leib: { '*': {}, christian: { an: { oben: 'zimmer-hemd' } }, hildegard: { an: { oben: 'zimmer-polo' } } }, pakete: { zimmer: { stoff: { 'zimmer-hemd': { n: 80 }, 'zimmer-badehose': { n: 90, o: 'leine' } } } } } },
  // Folgen der Kleidung hängen am Träger: jeder Rüther einmal in Kittel, Bademantel und Hut (nur die Quellen, die das angeht)
  ...['christian', 'hildegard', 'viktor', 'ramona', 'micha'].flatMap(p => [['zimmer-kittel', /kittel|schrank/], ['zimmer-bademantel', /bademantel/], ['zimmer-strohhut', /hut-handel/]].map(([traegt, nur]) => ({ zeit: '12:00', team: [p], raum: 'out', traegt, nur }))), { zeit: '12:00', team: ['micha', 'ramona'], nur: /schrank|spind/ },
  { zeit: '19:45', laerm: true, s: { flags: { 'zimmer-safe-code': '0815' }, alben: { 'zimmer-tiere': {} } } },
];
function kontext(X, rng = () => 0.5, zimmer = !X.fort, f = null) {
  const l = L(X.zeit, X.tag, X.wetter), s = K.cleanStand({ tasche: { zimmerkarte: 1, handtuch: 1, dosenbier: 2 }, ...structuredClone(X.s || {}), tag: l.tag, t: l.ms });
  if (X.ereignis) l.ereignisse.push(X.ereignis);
  s.flags.zimmer = 'wing-3000.zimmer-3102';
  if (X.alles) Object.assign(s.tasche, alleKleider);
  let sats = 9000;
  const env = { sats: { get: () => sats, add: n => { sats += n; }, take: n => { sats = Math.max(0, sats - n); } } };
  const k = K.kontext(s, l, { env, team: X.team || ['christian', 'hildegard', 'viktor'].slice(0, 2), rng, orte: new Set(zimmer ? ['wing-3000', 'wing-3000.zimmer-3102'] : ['spa']), karte: X.raum || (zimmer ? 'wing-3000' : 'spa'), zaehle: () => (X.leer ? 0 : 10), nahe: () => f, sats: () => sats, tut: X.tut, bei: X.bei });
  if (X.weg) s.flags['zimmer-karte-weg'] = stempel(k, -X.weg);
  if (X.neu) s.flags['zimmer-karte-neu'] = stempel(k, X.neu);
  if (X.kauf) for (const id of Object.keys(P.dinge)) s.flags[`zimmer-kauf-${id.slice(7)}`] = l.tag + 1;
  if (X.an) for (const id of Object.keys(P.dinge)) K.trage(s, id);
  if (X.traegt) { K.gib(s, X.traegt); K.als(s, X.team[0], () => K.trage(s, X.traegt)); }
  if (X.putz) s.einmal['zimmer-putz'] = l.tag;
  if (X.laerm) s.flags['zimmer-laerm'] = l.tag;
  if (X.termin) Object.assign(s.flags, { 'zimmer-termin-was': X.termin[0], 'zimmer-termin-um': X.termin[1], 'zimmer-termin-tag': l.tag });
  for (const z of X.zust || []) s.zust[z] = l.ms + 1e7;
  K.aktive(s, k);
  return k;
}
const text = (t, wo) => { assert.ok(typeof t === 'string' && !KAPUTT.test(t), `${wo}: „${t}“`); };

test('Jedes Gespräch des Pakets: jeder Eintrag und jede Option ist erreichbar, jede Seite jedes Würfels läuft, kein Text ist kaputt', () => {
  const gesehen = new Set(), soll = new Map();
  const tuts = [undefined, ...new Set(P.figuren.flatMap(f => f.tag.map(e => e.tut)).filter(Boolean))];
  for (const q of quellen) q.rede.forEach((e, ei) => { soll.set(e, `${q.basis || q.id} Eintrag ${e.id ?? ei}`); (e.wahl || []).forEach(o => soll.set(o, `${q.basis || q.id} Eintrag ${e.id ?? ei}: ${o.text}`)); });
  for (const X0 of LAGEN) for (const q of quellen.filter(q => !X0.nur || X0.nur.test(q.id))) for (const tut of P.figuren.some(f => f.id === q.id) ? tuts : [undefined]) {
    const X = { ...X0, tut }, wo = q.id;
    for (const rng of [() => 0, () => 0.999]) for (const start of [null, ...q.rede.filter(e => e.nur).map(e => e.id)]) {
      let k = kontext(X, rng), n = K.rede(q, k, start);
      if (!n) continue;
      gesehen.add(n.e); text(n.sagt, wo); assert.ok(n.sagt.length > 1, `${wo}: Text`);
      for (const w of n.wahl) {
        text(w.text, wo);
        if (w.aus) continue;
        k = kontext(X, rng); n = K.rede(q, k, start);
        const r = K.waehle(n, w.i, k);
        if (!r.ok) continue;
        gesehen.add(n.e.wahl[w.i]); text(r.sagt, `${wo}: ${w.text}`);
        if (r.weiter) { gesehen.add(r.weiter.e); text(r.weiter.sagt, wo); }
        for (const m of k.meld) if (m.text != null) text(String(m.text), wo);
        assert.doesNotThrow(() => K.cleanStand(JSON.parse(JSON.stringify(k.s))));
      }
    }
  }
  const tot = [...soll].filter(([x]) => !gesehen.has(x)).map(([, wo]) => wo);
  assert.deepEqual([...new Set(tot)], [], 'nie erreicht');
});

test('Jeder Posten jeder Karte lässt sich in irgendeiner Lage kaufen und ändert danach den Stand', () => {
  for (const [id, Ka] of Object.entries(P.karten)) for (const p of Ka.posten) {
    let ging = false;
    for (const X of [{ zeit: '09:30', s: { tasche: { zimmerkarte: 1, 'zimmer-gutschein': 1 }, ruf: { personal: 12 } } }, { zeit: '12:00', team: ['ramona'], s: { tasche: { zimmerkarte: 1 }, ruf: { personal: 12 } } }, { zeit: '22:30', s: { tasche: { zimmerkarte: 1 } } }]) {
      const k = kontext(X, () => 0.1), vor = JSON.stringify([k.s.tasche, k.s.werte, k.s.flags, k.s.zust]);
      const r = K.serviere(id, p.id, k);
      if (!r.ok) continue;
      ging = true; assert.notEqual(JSON.stringify([k.s.tasche, k.s.werte, k.s.flags, k.s.zust]), vor, `${id} ${p.id} wirkt`);
      break;
    }
    assert.ok(ging, `${id}: ${p.id} ist nie zu haben`);
  }
});

test('Jedes benutzbare Ding tut etwas: allein, neben einem Engländer, neben der Familie, neben Krämers, neben dem Personal', () => {
  for (const [id, D] of Object.entries(P.dinge)) if (D.benutzen) for (const f of [null, { id: 'x-e', name: 'Gary', tags: ['englaender'] }, { id: 'x-f', name: 'Ramona', tags: ['familie'] }, { id: 'x-k', name: 'Maita', tags: ['kraemer'] }, { id: 'x-p', name: '', tags: ['personal'] }]) for (const r of [0, 0.9]) {
    const k = kontext({ zeit: '12:00', alles: true }, () => r, false, f), vor = JSON.stringify(k.s);
    K.wirke(D.benutzen.wirkung, k);
    for (const m of k.meld) if (m.text != null) text(String(m.text), id);
    if (f || !/schenke/.test(String(D.benutzen.wirkung))) assert.notEqual(JSON.stringify(k.s), vor, `${id} bei ${f?.id || 'niemandem'}`);
  }
});

test('Jede Aktivität startet an ihrem Ort, läuft bis zum Ende und hinterlässt etwas; Abbrechen geht immer', () => {
  for (const [id, A] of Object.entries(P.aktivitaeten)) {
    if (A.form !== 'dauer') continue;
    const was = id.slice('zimmer-a-'.length), X = id.startsWith('zimmer-a-') ? { zeit: '14:00', termin: [was, 840], zust: ['zimmer-geduscht'] } : { zeit: '12:00', zust: ['zimmer-geduscht'] };
    const k = kontext(X, () => 0.5);
    const ort = K.ortRef(A.ort, k); if (ort) { k.orte = new Set([ort]); }
    const r = K.starte(id, k);
    assert.ok(r.ok, `${id}: ${r.grund}`);
    const vor = JSON.stringify([k.s.werte, k.s.zust, k.s.flags]);
    let e = { fertig: null }; for (let i = 0; i < 400 && !e.fertig; i++) { k.l = { ...k.l, ms: k.l.ms + K.MIN_MS }; e = K.aktTakt(r.lauf, k, 100); } // je Schritt eine Urlaubsminute
    assert.equal(e.fertig, 'ende', id); assert.notEqual(JSON.stringify([k.s.werte, k.s.zust, k.s.flags]), vor, id); assert.equal(k.s.zaehler[`akt:${id}`], 1);
    assert.doesNotThrow(() => K.aktAbbruch(r.lauf, kontext(X)), id);
  }
});
