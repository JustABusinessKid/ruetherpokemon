// Punkt 15, die Vorstellungen: Jede Show (draußen und bei Regen in der Lobby) läuft vom Einlass bis zum Schlussapplaus durch, mit mehreren Nummern auf der
// Bühne und Stellen, an denen man etwas tut, was es nur dort gibt. Reihe, Begleitung, Zustand und was man vorher tat zählen; Folgen am selben Abend und später.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { setWetter } from '../../js/ibiza/uhr.js';
import { SHOW, SZENEN, EINLASS, NUMMERN } from '../../js/ibiza/strand/shows.js';
import { TANZEN } from '../../js/ibiza/strand/minidisco.js';
import { frisch, laufe, waehle } from './strand-hilfe.mjs';
import { ohneZufall } from './hilfe.mjs';
ohneZufall('weltlauf');

const { REG } = K, S = T => T.welt.stand, album = (T, a) => Object.keys(S(T).alben[a] || {}), figur = (T, id) => F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage);
// Die Gruppe sitzt ab dem Einlass; wahl(blatt) → Nummer der Option. Läuft, bis die Show vorbei ist. → { nummern, wahlen, arten, sek, oben }
function abend(T, v, { reihe = 'mitte', wahl = () => 0, punkt = null, max = 400, je = null } = {}) {
  const nass = !T.welt.lage.wetter.schoen, log = { nummern: [], texte: [], wahlen: 0, arten: new Set(), oben: new Set(), dinge: new Set(), gaeste: 0, jubel: 0, sek: 0 };
  if (nass) { T.welt.punkt('strand-lobbyshow'); waehle(T, reihe === 'hinten' ? 'Hinten' : 'Ganz vorn'); } else { T.welt.punkt(punkt || `strand-reihe-${reihe}`); waehle(T, 'Hinsetzen'); }
  if (T.welt.blatt?.dann) T.welt.weiter();
  assert.equal(T.welt.pose?.art, 'sitzt', 'die Gruppe sitzt');
  const t0 = T.e.t;
  for (let i = 0; i < max * 4 && (T.welt.akt || T.welt.blatt); i++) {
    T.e.t += 250; T.welt.takt(250);
    for (const e of T.welt.effekte) log.arten.add(e.art);
    for (const id of T.welt.lage.ereignisse) if (REG.ereignisse.get(id).in === `strand-show-${SHOW[K.WT[T.welt.lage.wt]]}`) { if (!log.nummern.includes(id)) log.nummern.push(id); for (const p of REG.punkte.values()) if (p.id.startsWith(`${id}-ding`) && K.gilt(p.wenn, T.welt.kontext())) log.dinge.add(p.id); }
    log.gaeste = Math.max(log.gaeste, [0, 1, 2].filter(n => figur(T, `strand-buehnengast-${n}`)?.e?.tut?.startsWith('steht auf der Bühne')).length);
    v.st.units.forEach((u, n) => { if (T.welt.pose?.pl[n]?.art === 'steht') log.oben.add(u.id); });
    const b = T.welt.blatt; je?.(b);
    if (b?.art === 'rede') { log.texte.push(b.text); const frei = b.wahl.map((o, j) => (o.aus ? -1 : j)).filter(j => j >= 0); if (frei.length) { log.wahlen++; const j = wahl(b, frei); T.welt.waehle(frei.includes(j) ? j : frei[0]); } else T.welt.weiter(); }
  }
  log.sek = (T.e.t - t0) / 1000;
  return log;
}
const los = (tag, { wetter = 'schoen', team, rng = () => 0.3, zeit = '19:40', x = 0 } = {}) => { const T = frisch({ wetter, rng, ...(team && { team }) }), v = wetter === 'schoen' ? T.view('out', 97.5 + x, 78.5, 3) : T.view('lobby-palace', 14.5, 13.5, 3); T.welt.stelle({ zeit, tag, wetter }); T.vor(1); T.welt.zu(); return { T, v }; };

for (const [tag, show] of Object.entries(SHOW)) for (const wetter of ['schoen', 'regen']) test(`${show} (${tag}, ${wetter}): vom Einlass bis zum Applaus, fünf Nummern, sichtbare Bühne, mindestens vier Entscheidungen`, () => {
  const { T, v } = los(tag, { wetter }), l = abend(T, v, { reihe: wetter === 'schoen' ? ['vorn', 'mitte', 'hinten'][Object.keys(SHOW).indexOf(tag) % 3] : 'vorn', wahl: (b, frei) => frei[(b.text.length * 7) % frei.length] });
  assert.equal(T.welt.akt, null, 'die Show ist zu Ende'); assert.ok(T.welt.lage.min >= 1274 && T.welt.lage.min < 1290, T.welt.lage.zeit);
  assert.deepEqual(l.nummern, NUMMERN[show].map(n => n.id), 'der Ablauf stimmt');
  assert.ok(l.wahlen >= 4 && l.texte.length >= 6, `${l.wahlen} Entscheidungen, ${l.texte.length} Texte`); assert.ok(l.arten.size >= 3, [...l.arten].join());
  assert.ok(l.dinge.size + l.gaeste >= 1, 'Requisiten oder Freiwillige auf der Bühne');
  assert.ok(l.sek > 45 && l.sek < 200, `${l.sek} s`);
  assert.ok(album(T, 'strand-programmheft').includes(`strand-p-${show}`)); assert.equal(T.welt.pose, null, 'danach steht die Gruppe wieder'); setWetter('schoen');
});

test('Jede Option jeder Szene geht in beiden Würfelausgängen, tut etwas, und keine gibt es in zwei Shows', () => {
  const alle = [...SZENEN, ...EINLASS, ...TANZEN.szenen, ...REG.aktivitaeten.get('strand-zuhoeren').szenen], quelle = s => ({ id: s.figur || 'strand-zuschauen', name: s.name || 'x', rede: s.rede, ohneMerk: true });
  const TEXT = new Map(); let n = 0; const ohneFolge = [];
  for (const s of alle) for (const e of s.rede) {
    assert.ok(e.wahl.length >= 2, `${s.nummer}: ${e.sagt}`);
    for (const o of e.wahl) {
      if (!/^(Nein danke|Lieber nicht|Sitzen bleiben|Hochgehen)$/.test(o.text)) { const wo = `${s.nummer.replace(/^strand-/, '').split('-')[0]}`, da = TEXT.get(o.text); assert.ok(!da || da === wo, `„${o.text}“ in ${da} und ${wo}`); TEXT.set(o.text, wo); assert.ok(o.text.length <= 58, `zu lang: ${o.text}`); }
      if (/^(?!.*(danke|nicht|bleiben|lassen|reichen)).*$/i.test(o.text)) assert.ok(o.wirkung || o.gut || o.tun || o.weiter, `${s.nummer} „${o.text}“ ohne Folge`);
      for (const wuerfel of o.chance != null ? [0, 0.999] : [0]) {
        const T = frisch({ rng: () => wuerfel, team: ['christian', 'hildegard', 'viktor', 'micha', 'ramona'] }), v = T.view('out', 97.5, 78.5, 3); T.welt.stelle({ zeit: '20:05', tag: 'mo', gib: { dosenbier: 2, handtuch: 2, 'liegen-broetchen': 2, 'gaeste-blume': 1, 'strand-pendel': 1, 'strand-programmzettel': 1, 'zimmer-schirm': 1 } });
        S(T).alben['entdecken-fotos'] = Object.fromEntries(REG.sammlungen.get('entdecken-fotos').eintraege.slice(0, 5).map(q => [q.id, 1])); S(T).einmal['strand-aermel'] = T.welt.lage.tag; S(T).flags['strand-karte'] = 'Herz-Dame'; S(T).flags['strand-floete'] = 1;
        T.vor(1); T.welt.starteAkt('strand-zuschauen'); const k = T.welt.kontext({ f: quelle(s) }), kn = { quelle: quelle(s), e }, vor = JSON.stringify([S(T).werte, S(T).flags, S(T).merk, S(T).tasche, S(T).heute.n, S(T).ruf, S(T).zust, T.e.sats]);
        const r = K.waehle(kn, e.wahl.indexOf(o), k); assert.ok(r.ok, `${s.nummer} „${o.text}“ geht nicht`); n++;
        assert.ok(r.sagt || r.weiter || o.wirkung || /bleiben|nicht|danke|reichen/i.test(o.text), `${s.nummer} „${o.text}“ sagt nichts`); assert.ok(r.sagt.length <= 260, `${s.nummer}: ${r.sagt.length} Zeichen`);
        if (vor === JSON.stringify([S(T).werte, S(T).flags, S(T).merk, S(T).tasche, S(T).heute.n, S(T).ruf, S(T).zust, T.e.sats]) && !r.weiter) ohneFolge.push(o.text);
        assert.equal(v.st.units.length, 3);
      }
    }
  }
  assert.ok(n > 170, `${n} Ausgänge`); assert.ok(ohneFolge.length <= 8, ohneFolge.join(' | '));
});

test('Zauberer: Der Tipp der Nachbarn, der Blick in den Ärmel und die gemerkte Karte ziehen sich durch den Abend; er merkt sich, wer ihn entlarvt hat', () => {
  const { T, v } = los('mo', { rng: () => 0.1 }), W = /Kreuz-Sieben|linken Ärmel achten|Hochgehen|linken Ärmel greifen|Ehrlich sein|wo es steckt/;
  const l = abend(T, v, { reihe: 'vorn', wahl: b => b.wahl.findIndex(o => W.test(o.text)) });
  assert.ok(l.texte.some(t => /Gedacht hattet ihr an: Kreuz-Sieben/.test(t)) && l.texte.some(t => /Da steckt sie: Kreuz-Sieben/.test(t)), 'die Karte vom Anfang');
  assert.ok(l.texte.some(t => /elf Tücher, die Taube und ein Dosenbier/.test(t)), 'der Ärmel'); assert.ok(l.oben.has('christian'), 'einer stand auf der Bühne'); assert.ok(S(T).merk['strand-zauberer'].entlarvt >= 2);
  assert.ok(T.e.gesagt.some(x => /klatscht zurück/.test(x)), 'viel Applaus zahlt sich aus');
  T.welt.stelle({ zeit: '21:30' }); T.vor(2); assert.match(T.welt.sprich('strand-zauberer').text, /Der mit dem Ärmel/, 'am selben Abend an der Bar'); T.welt.zu();
});

test('Wer hinten sitzt, bekommt andere Szenen: Zuruf statt Zeigefinger', () => {
  const v1 = los('mo', { rng: () => 0.1 }), a = abend(v1.T, v1.v, { reihe: 'vorn' }), h = los('mo', { rng: () => 0.1, x: -4 }), b = abend(h.T, h.v, { reihe: 'hinten' });
  assert.ok(a.texte.some(t => /bleibt bei euch stehen/.test(t)) && !b.texte.some(t => /bleibt bei euch stehen/.test(t))); assert.ok(b.texte.some(t => /DA LIEGT|in der Kiste schon einer liegt/.test(t)));
});

test('Gästeshow: eintragen, Jury sein, Hildegard vorschicken, gewinnen; ohne Applaus gewinnt das Mädchen mit der Flöte', () => {
  const { T, v } = los('mi', { rng: () => 0.1 }); T.welt.punkt('strand-anmeldeliste');
  const l = abend(T, v, { reihe: 'vorn', wahl: b => b.wahl.findIndex(o => /^10 Punkte|Hildegard|Mitsummen|Flötenmädchen/.test(o.text)) });
  assert.ok(l.texte.some(t => /Rüther, Zimmer 3102/.test(t)), 'aufgerufen'); assert.ok(l.oben.has('hildegard') && l.texte.some(t => /Erster Platz: Zimmer 3102/.test(t) && /ZEHN GEGEBEN/.test(t)));
  assert.deepEqual(album(T, 'strand-urkunden'), ['strand-u-talent']);
  const N = los('mi', { rng: () => 0.99 }), m = abend(N.T, N.v, { reihe: 'vorn', wahl: b => b.wahl.length - 1 }); assert.ok(m.texte.some(t => /Mädchen mit der Flöte gewinnt/.test(t))); assert.deepEqual(album(N.T, 'strand-urkunden'), []);
});

test('Karaoke: Wer beim ersten Lied zugehört hat, trifft die Zeile; Hypnose: ein Codewort wirkt am nächsten Tag an seinem Ort', () => {
  const { T, v } = los('do'), l = abend(T, v, { reihe: 'vorn', wahl: b => { const z = l0.exec(b.text)?.[1]; if (z) zeile = z; return b.wahl.findIndex(o => zeile && o.text === zeile); } }); assert.ok(l.texte.some(t => /^RICHTIG!/.test(t)), 'die Zeile vom Anfang');
  const H = los('fr', { rng: () => 0.1 }); abend(H.T, H.v, { reihe: 'vorn', wahl: b => b.wahl.findIndex(o => /Arm steigen|„Handtuch“$/.test(o.text)) }); assert.equal(S(H.T).flags['strand-wort'], 'handtuch');
  H.T.welt.stelle({ zeit: '23:59' }); H.T.vor(40); H.T.welt.stelle({ zeit: '11:00' }); H.T.e.gesagt.length = 0; const p = K.ORTE['pool-palace'].rect; H.v.u.x = p[0] + 1; H.v.u.y = p[1] + 1; H.T.vor(1);
  assert.ok(H.T.e.gesagt.some(x => /„Gack!“/.test(x)) && !S(H.T).flags['strand-wort'] && S(H.T).zaehler['strand-codewort'] === 1);
});
const l0 = /Er singt „[^…]*(… [^“]+)“/; let zeile = null;

test('Folgen: Foto an der Wand ab morgen, Engländer singen einem nach, Paco bucht fürs Vorprogramm, das bringt Gage; wer schwänzt, hört es', () => {
  const { T, v } = los('sa', { rng: () => 0.1 }); abend(T, v, { reihe: 'vorn', wahl: b => b.wahl.findIndex(o => /Viktor|Dem Kind|Augen zu/.test(o.text)) });
  const f = S(T).flags; assert.deepEqual([f['strand-ruhm'], f['strand-ruhm-wer'], f['strand-ruhm-art']], ['akrobatik', 'viktor', 'held']);
  const eng = () => REG.anhang.find(a => a.paket === 'strand' && a.tags?.includes('englaender')).nah[0]; assert.ok(K.gilt(eng().wenn, T.welt.kontext()), 'noch am selben Abend'); assert.match(eng().sagt(T.welt.kontext()), /^VIKTOR! VIKTOR! Eins, zwei, drei, HEPP!/);
  assert.equal(K.gilt(REG.punkte.get('strand-fotowand').wenn, T.welt.kontext()), false, 'heute hängt es noch nicht');
  T.welt.stelle({ zeit: '04:50' }); T.vor(20); T.welt.stelle({ zeit: '10:00' }); T.vor(1); T.welt.zu();
  T.view('lobby-palace', 25.5, 8.5); T.welt.takt(16); assert.match(T.welt.punkt('strand-fotowand').text, /Der vierte Mann/); waehle(T, 'Abnehmen'); T.welt.zu(); assert.deepEqual(album(T, 'strand-buehnenfotos'), ['strand-f-akrobatik']);
  const paco = REG.anhang.find(a => a.paket === 'strand' && a.figur === 'gaeste-animateur'); assert.ok(K.gilt(paco.nah[0].wenn, T.welt.kontext()));
  T.welt.sprich('gaeste-animateur'); waehle(T, 'Heute Abend im Vorprogramm'); T.welt.zu(); assert.equal(S(T).flags['strand-gebucht'], T.welt.lage.tag);
  const w = T.view('out', 97.5, 78.5, 3); T.welt.stelle({ zeit: '19:40', wetter: 'schoen' }); T.vor(1); T.welt.zu(); const s0 = T.e.sats, l = abend(T, w, { reihe: 'mitte', wahl: b => b.wahl.findIndex(o => /Ententanz/.test(o.text)) });
  assert.ok(l.texte.some(t => /Direkt aus Zimmer 3102/.test(t)) && T.e.sats >= s0 + 400 && S(T).einmal['strand-vorprogramm'] === T.welt.lage.tag);
  S(T).flags['strand-gebucht'] = T.welt.lage.tag + 1; const r0 = S(T).ruf.personal || 0; T.welt.stelle({ zeit: '04:50' }); T.vor(20); T.welt.zu(); T.welt.stelle({ zeit: '04:50' }); T.vor(20);
  assert.ok((S(T).ruf.personal || 0) < r0 && S(T).buch.some(e => /Vorprogramm geschwänzt/.test(e.text)));
});

test('Stromausfall und Regen mitten in der Show; früher gehen zählt erst nach zwanzig Minuten', () => {
  const E = REG.ereignisse.get('weltlauf-stromausfall'); REG.ereignisse.set(E.id, { ...E, chance: undefined, tage: ['di'], um: '20:25' }); REG.stand++;
  const { T, v } = los('di'), l = abend(T, v, {}); assert.ok(l.texte.some(t => /Das gehört nicht dazu/.test(t)), 'auch der Stromausfall hat seine Szene'); REG.ereignisse.set(E.id, { ...E, tage: [] }); REG.stand++;
  const R = los('sa'); R.T.welt.punkt('strand-reihe-mitte'); waehle(R.T, 'Hinsetzen'); if (R.T.welt.blatt?.dann) R.T.welt.weiter(); for (let i = 0; i < 40 && R.T.welt.akt?.id !== 'strand-zuschauen'; i++) { laufe(R.T, 1); if (R.T.welt.blatt?.art === 'rede') { R.T.welt.waehle(0); R.T.welt.weiter(); } } assert.equal(R.T.welt.akt?.id, 'strand-zuschauen', 'nach dem Einlass geht es von selbst weiter'); setWetter('regen'); laufe(R.T, 1); assert.equal(R.T.welt.akt, null); assert.ok(R.T.e.gesagt.some(x => /zieht in die Lobby um/.test(x))); setWetter('schoen');
  const G = los('so', { zeit: '20:05' }); G.T.welt.punkt('strand-reihe-mitte'); waehle(G.T, 'Hinsetzen'); if (G.T.welt.blatt?.dann) G.T.welt.weiter(); laufe(G.T, 3); G.T.welt.zu(); G.T.welt.aktKnopf('ab'); assert.ok(!album(G.T, 'strand-programmheft').includes('strand-p-feuer'), 'drei Sekunden sind keine Show');
});

test('Minidisco und Seminar sind auch Vorstellungen: vier Nummern, eigene Szenen, Foto und goldener Schnabel, Moshe merkt sich den Auftritt', () => {
  const T = frisch({ rng: () => 0.1 }), v = T.view('out', 97.5, 82.5, 3); T.welt.stelle({ zeit: '17:16', tag: 'di' }); T.vor(1); T.welt.zu(); T.welt.punkt('strand-tanzflaeche'); waehle(T, 'Mittanzen'); if (T.welt.blatt?.dann) T.welt.weiter();
  const texte = []; const durch = (X, re) => { for (let i = 0; i < 900 && (X.welt.akt || X.welt.blatt); i++) { X.e.t += 250; X.welt.takt(250); const b = X.welt.blatt; if (b?.art === 'rede') { texte.push(b.text); const j = b.wahl.findIndex(o => re.test(o.text)); if (b.wahl.length) X.welt.waehle(Math.max(0, j)); else X.welt.weiter(); } } };
  durch(T, /Schnabel!|Nicht bewegen|Spitze|MÖWE/); assert.ok(['Flügel, Flügel', 'Stopptanz', 'Polonaise!', 'Reißverschluss'].every(x => texte.some(t => t.includes(x))), texte.join(' | '));
  assert.ok(album(T, 'strand-programmheft').includes('strand-p-minidisco') && S(T).flags['strand-foto-minidisco'] === T.welt.lage.tag && S(T).tasche['gaeste-chip'] >= 1 && S(T).merk['strand-maskottchen'].gerettet === 1 && v);
  const M = frisch({ rng: () => 0.1 }), m = M.view('kongress', 8.5, 9.5, 3); M.welt.stelle({ zeit: '10:32', tag: 'mi', gib: { handtuch: 1 } }); M.vor(1); M.welt.zu(); m.u.x = 8.5; m.u.y = 9.5; M.vor(1); M.welt.punkt('strand-pult'); waehle(M, 'Hinsetzen'); if (M.welt.blatt?.dann) M.welt.weiter(); texte.length = 0; const s0 = M.e.sats;
  durch(M, /Dave, Zimmer|Hochgehen|Handtücher verkaufen|Zehn Minuten/); assert.ok(texte.length >= 8 && M.e.sats >= s0 + 600 && S(M).merk['familie-moshe'].konkurrenz === 1 && S(M).merk['familie-moshe'].gehoert === 1); assert.ok(album(M, 'strand-programmheft').some(e => e.startsWith('strand-p-seminar')));
});
