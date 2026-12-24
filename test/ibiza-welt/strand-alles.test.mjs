// Ibiza-Welt, Paket „strand“: jedes Gespräch, jede Option, jeder Punkt, jede Karte und jede Aktivität einmal durch die Laufzeit.
// Ein Kletterer öffnet in vielen Lagen (Wochentag, Uhrzeit, Wetter, Stand) alles, was gerade da ist, und wählt jede Option in beiden
// Würfelausgängen. Am Ende darf kein Eintrag und keine Option übrig sein, die nie zu sehen war.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { setzeWind } from '../../js/ibiza/wind.js';
import strand from '../../js/ibiza/strand/index.js';
import { testWelt, fakeG } from './hilfe.mjs';
import { allein } from './probe/allein.mjs';

allein('familie', 'strand'); // der Kletterer zählt die eigenen Einträge: ohne das, was andere Pakete an Figuren hängen; das Zusammenspiel prüft zusammen.test.mjs

const MICHA = 'familie-micha', PEPE = 'strand-verleiher', ZOEPFE = { 'strand-zopf': 2 };
const M = (id, m) => ({ merk: { [id]: m } });
// Zusätzliche Stände: was man haben, sein oder getan haben muss, damit alles zu sehen ist
const STAENDE = [
  {},
  { gib: { dosenbier: 12, handtuch: 3, zimmerkarte: 1, 'strand-muschel': 12, 'strand-fisch': 2, 'strand-pendel': 1, 'strand-scheibe': 2, 'strand-ball': 1, 'strand-muschelkette': 1, 'liegen-broetchen': 2 } },
  { zustand: ['strand-rampenlicht'] }, { zustand: ['strand-hypnotisiert', 'strand-verbrannt', 'strand-kinderfrei'] }, { zustand: ['strand-paniert'] },
  { einmal: ['strand-backstage', 'strand-angemeldet', 'strand-minidisco', 'strand-platz-frei'] }, { einmal: ['strand-backstage', 'strand-kiste', 'strand-kbuffet', 'strand-licht'] }, { einmal: ['strand-micha-gewarnt', 'strand-kasse', 'strand-nachschub', 'strand-scheibe-kaputt', 'strand-volley', 'strand-schatz', 'strand-torte', 'strand-fischer', 'strand-sandbank'] },
  { gib: { 'familie-wohnrecht': 1 } }, { flag: { 'strand-stufe': 1 }, gib: { 'familie-wohnrecht': 1 } },
  { flag: { 'strand-stufe': 1 }, gib: { 'strand-wohnrecht': 1, 'strand-uhr': 1, dosenbier: 3 } }, { flag: { 'strand-stufe': 2 } }, { flag: { 'strand-stufe': 3 } }, { flag: { 'strand-viktor-da': true }, gib: { 'strand-abholzettel': 1 } },
  { flag: { ...ZOEPFE, 'strand-micha-sauer': true, 'strand-ehrenhaendler': true }, gib: { 'strand-muschel': 4, dosenbier: 4 }, einmal: ['strand-gemogelt'] }, { nie: ['strand-mappe', 'strand-blatt'] },
  { merk: Object.fromEntries(['zauberer', 'brillenmann', 'tuchfrau', 'obstmann', 'masseurin', 'zopffrau', 'luftmann', 'platzhalter'].map(x => [`strand-${x}`, { entlarvt: 1, sauer: 2, tuch: 1 }])), gib: { dosenbier: 3, handtuch: 2 } },
  { zustand: ['strand-rampenlicht'], fotos: true }, { werte: { sonne: 90 }, gib: { dosenbier: 2 }, flag: { 'strand-ehrenhaendler': true } }, { werte: { sonne: 90 }, gib: { dosenbier: 2 } }, { flag: { 'strand-ehrenhaendler': true } },
  { gib: { 'strand-brille-kaputt': 1, 'strand-tuch': 1 }, trage: 'strand-tuch', werte: { nass: 80, sonne: 90 } }, { werte: { sonne: 90 } }, { werte: { pegel: 70 } }, { werte: { pegel: 95 } },
  { flag: { 'strand-boot': 'tretboot', 'strand-boot-pfand': 'sats', 'strand-boot-bis': 1e9 } }, { flag: { 'strand-boot-weg': 'kajak' } }, { ...M(PEPE, { uhr: 1 }), gib: { dosenbier: 1 } }, { gib: { 'strand-muetze': 1, 'strand-uhr': 1 }, trage: 'strand-muetze' },
  { ...M('strand-see-insel', { koenig: 1 }), gib: { dosenbier: 1 } }, M('strand-see-insel', { koenig: 2 }), { ...M('strand-retter', { glocke: 1 }), gib: { 'liegen-broetchen': 1 } }, { heute: { 'strand-burg': 1 } }, { heute: { 'strand-burg': 3 }, gib: { 'strand-muschel': 3 } }, { heute: { 'strand-boje': 2 } },
  { zaehler: { 'strand-geschwommen': 3 } }, { album: { 'strand-urkunden': ['strand-u-ehrenmitglied'] } }, M(MICHA, { geklaut: 1 }), { ruf: { englaender: 8 } }, { fzg: { 'strand-tretboot': 1 }, flag: { 'strand-boot': 'tretboot', 'strand-boot-pfand': 'karte', 'strand-boot-bis': 1e9 } },
];
const LAGEN = [];
for (const tag of ['mo', 'mi', 'do', 'sa']) for (const zeit of ['09:10', '10:40', '12:20', '15:30', '16:35', '17:30', '18:45', '19:40', '19:56', '20:20', '21:30']) LAGEN.push({ tag, zeit });
for (const tag of ['di', 'fr', 'so']) for (const zeit of ['11:00', '19:40', '20:30', '21:30']) LAGEN.push({ tag, zeit });
for (const [tag, zeit] of [['mo', '11:00'], ['do', '17:30'], ['mi', '20:20'], ['di', '15:30']]) LAGEN.push({ tag, zeit, wetter: 'regen' });
LAGEN.push({ tag: 'mo', zeit: '15:20', ereignis: 'strand-streife' }, { tag: 'do', zeit: '14:00', ereignis: 'strand-quallen' }, { tag: 'mi', zeit: '12:00', wetter: 'nachflut' }, { tag: 'do', zeit: '15:40' }, { tag: 'mo', zeit: '11:40' }, ...['di', 'mi', 'fr'].map(tag => ({ tag, zeit: '15:30', ohneMicha: true })));   // drei Tage: an einem davon ist sicher keine Streife
for (const tag of ['mo', 'di', 'fr', 'sa', 'so']) LAGEN.push({ tag, zeit: '20:20', wetter: 'regen' });

// Streik und Alarm gehören „weltlauf“: hier je ein Stellvertreter, damit zu sehen ist, was die eigenen Figuren dann tun
for (const [id, um, dauer] of [['weltlauf-streik', '16:40', 70], ['weltlauf-feueralarm', '10:25', 30]]) K.REG.ereignisse.set(id, { id, name: id, tage: ['fr'], um, dauer, paket: 'test' });
K.REG.stand++;
// Woran sich die Künstler nach der Show erinnern: je Figur die i-te Erinnerung
for (let i = 0; i < 8; i++) STAENDE.push({ merk: Object.fromEntries(['zauberer', 'musical', 'moderator', 'hypnotiseur', 'akrobaten', 'feuerspucker'].map(x => [`strand-${x}`, (key => (key ? { [key]: 1 } : {}))(K.REG.figuren.get(`strand-${x}`).rede.filter(e => e.einmal === 'immer')[i]?.wenn.merk && Object.keys(K.REG.figuren.get(`strand-${x}`).rede.filter(e => e.einmal === 'immer')[i].wenn.merk)[0])])) });
STAENDE.push({ heute: { 'strand-applaus': 3 } }, { flag: { 'strand-foto-zauber': 1 } }, { album: { 'strand-buehnenfotos': ['strand-f-zauber'] } });
LAGEN.push({ tag: 'mo', zeit: '19:40', wetter: 'regen' }, { tag: 'mi', zeit: '19:40', wetter: 'regen' });
LAGEN.push({ tag: 'mo', zeit: '11:40', wind: { art: 2, r: 0 } }, { tag: 'fr', zeit: '16:10' }, { tag: 'fr', zeit: '17:15' }, { tag: 'fr', zeit: '10:40' });

const setze = (s, x, L) => { // Stand direkt herstellen
  for (const [d, n] of Object.entries(x.gib || {})) s.tasche[d] = n;
  if (x.trage) s.an[K.REG.dinge.get(x.trage).platz] = x.trage;
  for (const z of x.zustand || []) s.zust[z] = L.ms + 60 * 5000;
  for (const e of x.einmal || []) s.einmal[e] = L.tag;
  for (const e of x.nie || []) s.einmal[e] = 1e9;
  Object.assign(s.flags, x.flag); Object.assign(s.werte, x.werte); Object.assign(s.heute.n, x.heute); Object.assign(s.zaehler, x.zaehler); Object.assign(s.ruf, x.ruf);
  for (const [f, m] of Object.entries(x.merk || {})) s.merk[f] = { ...m };
  for (const [a, es] of Object.entries(x.album || {})) s.alben[a] = Object.fromEntries(es.map(e => [e, L.tag]));
  if (x.fotos) s.alben['entdecken-fotos'] = Object.fromEntries(K.REG.sammlungen.get('entdecken-fotos').eintraege.slice(0, 5).map(e => [e.id, L.tag]));
  for (const f of Object.keys(x.fzg || {})) s.fzg[f] = { tag: L.tag, karte: 'out', x: 40, y: 210 };
};

// Die Karten der Strandclubs gehören „gastro“: Stellvertreter, damit die Option „Die Karte, bitte.“ zu sehen ist
const CLUBKARTEN = ['beachouse', 'nassau', 'nassau-tanit'].map(ort => ({ id: `test-karte-${ort}`, name: ort, ort, paket: 'test', posten: [{ id: 'test-x', name: 'x', wirkung: { satt: 1 } }] }));

test('Jeder Eintrag, jede Option, jeder Punkt und jede Figur kommt in der Laufzeit vor; nichts wirft, alles zeichnet', () => {
  if (!K.REG.dinge.has('liegen-broetchen')) K.REG.dinge.set('liegen-broetchen', { id: 'liegen-broetchen', name: 'Brötchen', paket: 'test' });
  if (!K.REG.sammlungen.has('entdecken-fotos')) K.REG.sammlungen.set('entdecken-fotos', { id: 'entdecken-fotos', name: 'Fotos', eintraege: ['a', 'b', 'c', 'd', 'e'].map(id => ({ id, name: id })), belohnung: [], paket: 'test' });
  for (const k of CLUBKARTEN) K.REG.karten.set(k.id, k);
  const W0 = K.REG, meine = [...W0.figuren.values()].filter(f => f.paket === 'strand'), punkte = [...W0.punkte.values()].filter(p => p.paket === 'strand');
  const offen = new Map(), da = new Set(), defs = new Set(), akt = new Set(), karten = new Set();
  const merke = (q, wo) => (q.rede || []).forEach((e, i) => { offen.set(e, `${wo} Eintrag ${e.id ?? i}: ${String(typeof e.sagt === 'function' ? '…' : e.sagt).slice(0, 60)}`); (e.wahl || []).forEach(o => offen.set(o, `${wo} Eintrag ${e.id ?? i} Option „${o.text}“`)); });
  for (const f of meine) merke(f, f.id); for (const p of punkte) if (!p.passiv) merke(p, p.id);
  let u = 0;
  stelle({ versatz: 0 });
  const T = testWelt({ sats: 50000, team: ['christian', 'hildegard', 'viktor', 'micha', 'ramona'], rng: () => u }), sichern = () => JSON.stringify(T.e.save), her = j => { T.e.save = JSON.parse(j); T.e.sats = 50000; };
  for (const lage of LAGEN) {
    T.e.save = null; setzeWind(lage.wind || null);
    if (lage.ohneMicha) { W0.figuren.delete(MICHA); W0.stand++; }
    T.view('out', 60, 60); // erst die Uhr, dann alles, was gerade da ist
    T.welt.stelle({ zeit: lage.zeit, tag: lage.tag, wetter: lage.wetter || 'schoen' });
    if (lage.ereignis) T.welt.stelle({ ereignis: lage.ereignis });
    T.vor(6);
    const L = T.welt.lage, WF = T.welt.figuren;
    const ziele = [];
    for (const f of meine) { const fig = WF.figs.find(x => x.def.id === f.id && F.stand(WF, x, L)), p = fig && F.stand(WF, fig, L); if (p) { ziele.push({ art: 'f', id: fig.id, karte: p.karte, x: p.x, y: p.y, def: f }); da.add(f.id); } }
    for (const p of punkte) { if (p.passiv) { defs.add(p.id); continue; } const s = p.at ? { karte: p.karte || 'out', x: (Array.isArray(p.at[0]) ? p.at[0] : p.at)[0] + 0.5, y: (Array.isArray(p.at[0]) ? p.at[0] : p.at)[1] + 0.5 } : F.stelleVon(p, K.ORTE); if (s) ziele.push({ art: 'p', id: p.jede ? `${p.id}#0` : p.id, karte: s.karte, x: s.x, y: s.y, def: p }); }
    const proKarte = new Map(); for (const z of ziele) (proKarte.get(z.karte) || proKarte.set(z.karte, []).get(z.karte)).push(z);
    for (const [karte, zs] of proKarte) for (const x of STAENDE) for (const z of zs) {
      // nur öffnen, wenn an diesem Ziel noch etwas offen ist
      const e = z.def.rede || []; if (!e.some(q => offen.has(q) || (q.wahl || []).some(o => offen.has(o))) && (z.art === 'f' || (defs.has(z.def.id) && (!z.def.tun?.aktivitaet || akt.has(z.def.tun.aktivitaet))))) continue; // hier ist alles gesehen
      T.e.save = null; const v = T.view(karte, z.x, z.y, 1);
      setze(T.welt.stand, x, L);
      if (/^strand-see-/.test(z.id)) T.welt.stand.in = 'strand-tretboot';
      T.welt.takt(1);
      if (z.art === 'p' && K.gilt(z.def.wenn, T.welt.kontext({ f: z.def }))) defs.add(z.def.id);
      const see = /^strand-see-/.test(z.id), j = (T.welt.takt(1), sichern());
      // öffnet das Ziel und geht den Pfad [{ i, w }] nach (w = Würfel des Schritts); danach steht T.welt.blatt am Ende des Pfads
      const gehe = pfad => { her(j); T.welt.zu(); if (T.welt.akt) T.welt.aktKnopf('ab'); T.welt.takt(1); if (see) T.welt.stand.in = 'strand-tretboot'; u = 0; if (z.art === 'f') T.welt.sprich(z.id); else T.welt.punkt(z.id); for (const q of pfad) { u = q.w; T.welt.waehle(q.i); } return T.welt.blatt; };
      const notiere = b => { if (b?.art === 'akt') akt.add(b.id); if (b?.art === 'karte') karten.add(b.id); if (T.welt.akt) T.welt.aktKnopf('ab'); };
      const pfade = [[]], war = new Set();
      while (pfade.length) {
        const pfad = pfade.pop(), b = gehe(pfad);
        if (b?.art !== 'rede' || !b.knoten) { notiere(b); continue; }
        const e1 = b.knoten.e; if (war.has(e1)) continue; war.add(e1); offen.delete(e1);
        const wahl = b.wahl.map((o, i) => ({ o: e1.wahl[o.i], i, aus: o.aus })).filter(q => !q.aus && q.o);
        for (const { o, i } of wahl) for (const w of o.chance != null ? [0, 0.999] : [0]) { // jede Option in beiden Würfelausgängen wirklich wählen
          gehe([...pfad, { i, w }]); let c = T.welt.blatt;
          offen.delete(o);
          if (c?.dann) { T.welt.weiter(); c = T.welt.blatt; }
          notiere(c);
          if (c?.art === 'rede' && c.knoten && c.knoten.e !== e1 && c.wahl.length) pfade.push([...pfad, { i, w }]);
          else if (c?.art === 'rede' && c.knoten) offen.delete(c.knoten.e);
        }
      }
      v.ebene.male('boden', fakeG(), { x0: z.x - 9, y0: z.y - 9, x1: z.x + 9, y1: z.y + 9 }, 100); v.ebene.male('figuren', fakeG(), { x0: z.x - 9, y0: z.y - 9, x1: z.x + 9, y1: z.y + 9 }, 100);
    }
  }
  assert.deepEqual([...offen.values()], [], 'nie gesehen');
  assert.deepEqual(meine.filter(f => !da.has(f.id)).map(f => f.id), [], 'Figuren, die nie in der Welt waren');
  assert.deepEqual(punkte.filter(p => !defs.has(p.id)).map(p => p.id), [], 'Punkte, die nie da waren');
  assert.deepEqual(Object.keys(strand.karten).filter(k => !karten.has(k)), [], 'Karten, die nie offen waren');
  const nie = Object.keys(strand.aktivitaeten).filter(a => !akt.has(a));
  assert.deepEqual(nie, [], 'Aktivitäten, die nie liefen');
});
