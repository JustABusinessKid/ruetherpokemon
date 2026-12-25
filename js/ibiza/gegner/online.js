// Ibiza-Welt, Paket „gegner“: Online-Art „ibiza-gegner“ (Punkt 7, „Ihr zwei gegeneinander“). Rein, ohne DOM und ohne Welt.
// Fach: { wer: { [id]: { name, dex, l, m, i, t } }           was jeder von sich veröffentlicht hat (dex = Fänge aus seinem Profil, l = Liegen, m = Kerbholz-Bits)
//         post: { [id]: [{ i, von, name, a, t, … }] }        Postfach: Was einem angetan wurde, wirkt in SEINER Welt, wenn er das nächste Mal hinsieht
//         punkte: { [id]: n }, offen: { [id]: { von, n } }   Stand der Fehde, offene Rechnungen (von = bei wem)
//         weg: { [id]: { g, von, t } }                       was dem Bestohlenen gerade fehlt (nur Kleinkram, BEUTE)
//         frieden: { 'a|b': { von, t, bis, ja } }            Waffenstillstand
//         tasche: { i, von, an, v, m, u, t, bis, st, … }     die eine Handtasche: st 'weg' | 'bezahlt', ende 'bezahlt' | 'falle' | 'fund' | 'zurueck'
//         n: { [id]: { tag, [tat]: anzahl } } }              Tageslimit
// Nachrichten { a, i, l, m, … }: nur Nummern und Kennungen, nie Text. i = Sekunde, in der die Tat geschah: Wiederholt der Absender dieselbe
// Nachricht (kein Netz, hilfe.js Ausgang), zählt sie nicht noch einmal. Alle Fristen in echter Zeit (t der Nachricht).
import { tagOf } from '../../jahr/muster.js';
import { RUETHER, WEGE, BEUTE, UMRAEUMEN, ZETTEL, GRUENDE, VERSTECKE, UEBERGABEN, MENGEN, TASCHE, istBeute } from './tafeln.js';

export const KIND = 'ibiza-gegner', STUNDE = 3_600_000;
export const GRENZE = { bruch: 3, unter: 3, meld: 2, ueber: 4, frieden: 4, tasche: 10 }; // je Spieler und echtem Tag
export const ANGRIFF = ['bruch', 'unter', 'meld'];
const ID = /^[\w-]{43}$/;                                      // Spieler-Kennung (js/online-merge.js); Altspieler ohne Kennung können nicht mitmachen
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const ganz = (v, von, bis) => Number.isInteger(v) && v >= von && v <= bis;
const nr = (v, liste) => ganz(v, 0, liste.length - 1);
export const paar = (a, b) => [a, b].sort().join('|');
export const lebt = (T, t) => !!T && !T.ende && t < T.bis;    // Die Entführung läuft noch (nach bis findet Hildegard sie selbst)

function felder(d) { // die geprüften Felder einer Tat oder null
  if (d.a === 'da') return {};
  if (typeof d.an !== 'string' || !ID.test(d.an)) return null;
  const an = d.an, tat = ganz(d.s, 0, 7) && RUETHER.includes(d.r) ? { an, s: d.s, r: d.r } : null;
  if (d.a === 'bruch') return tat && nr(d.w, WEGE) && nr(d.g, BEUTE) && nr(d.u, UMRAEUMEN) && nr(d.z, ZETTEL) && ganz(d.bo, 0, 1) && (d.b === '' || istBeute(d.b)) && (d.g || d.u || d.z || d.b) ? { ...tat, w: d.w, g: d.g, u: d.u, z: d.z, b: d.b, bo: d.bo } : null;
  if (d.a === 'unter') return tat && istBeute(d.b) ? { ...tat, b: d.b } : null;
  if (d.a === 'meld') return tat && nr(d.g, GRUENDE) && ganz(d.o, 0, 1) ? { ...tat, g: d.g, o: d.o } : null;
  if (d.a === 'ueber') return ganz(d.n, 1, 1e11) ? { an, n: d.n } : null;
  if (d.a === 'frieden') return ganz(d.j, 0, 2) ? { an, j: d.j } : null;
  if (d.a !== 'tasche' || !TASCHE.includes(d.was)) return null;
  const x = { an, was: d.was };
  if (d.was === 'klau') return nr(d.v, VERSTECKE) && MENGEN.includes(d.g) && nr(d.u, UEBERGABEN) ? { ...x, v: d.v, g: d.g, u: d.u } : null;
  if (d.was === 'zahl') return ganz(d.f, 0, 1) ? { ...x, f: d.f } : null;
  if (d.was === 'biete') return ganz(d.g, 1, 5) ? { ...x, g: d.g } : null;
  if (d.was === 'platzt') return nr(d.u, UEBERGABEN) ? { ...x, u: d.u } : null;
  if (d.was === 'fund') return nr(d.v, VERSTECKE) ? { ...x, v: d.v } : null;
  return x;
}

// Der Ersatzgegner (hilfe.js) spielt mit derselben Art in einem eigenen Fach, nur mit kürzeren Fristen
export function gegnerArt({ frist = 48 * STUNDE, pause = 6 * STUNDE, ersatz = 72 * STUNDE, box = 10, leute = 6, grenze = GRENZE } = {}) {
  return {
    clean(d) {
      if (!plain(d) || typeof d.a !== 'string' || !ganz(d.i, 1, 1e11) || !ganz(d.l, 0, 999) || !ganz(d.m, 0, (1 << GRUENDE.length) - 1)) return null;
      const x = felder(d);
      return x && { a: d.a, i: d.i, l: d.l, m: d.m, ...x };
    },
    load: laden,
    apply(fach, { id, t, d }, { players } = {}) {
      const wer = (fach.wer ||= {}), alt = wer[id];
      if (!ID.test(id) || !players?.[id] || (alt && d.i <= alt.i)) return; // dieselbe Tat noch einmal
      wer[id] = { name: players[id].nickname || '', dex: Math.max(0, Math.floor(+players[id].dex) || 0), l: d.l, m: d.m, i: d.i, t };
      const raus = Object.entries(wer).sort((a, b) => b[1].t - a[1].t).slice(leute).map(([p]) => p);
      for (const p of raus) for (const teil of ['wer', 'post', 'punkte', 'offen', 'weg', 'n']) if (fach[teil]) delete fach[teil][p];
      for (const [p, w] of Object.entries(fach.weg || {})) if (t > w.t + ersatz) delete fach.weg[p]; // die Rezeption hat Ersatz gebracht
      for (const [p, f] of Object.entries(fach.frieden || {})) if (t > f.bis) delete fach.frieden[p];
      if (d.a === 'da' || d.an === id || !wer[d.an]) return; // Angreifen lässt sich nur, wer selbst mitspielt
      const an = d.an, tag = tagOf(t), n = (fach.n ||= {})[id]?.tag === tag ? fach.n[id] : (fach.n[id] = { tag });
      if ((n[d.a] || 0) >= grenze[d.a]) return;
      const F = fach.frieden?.[paar(id, an)], ruhe = !!F?.ja && t < F.bis;
      if (ruhe && (ANGRIFF.includes(d.a) || d.was === 'klau')) return;
      const note = x => { const l = ((fach.post ||= {})[an] ||= []); l.push({ i: d.i, von: id, name: wer[id].name, a: d.a, t, ...x }); l.splice(0, l.length - box); };
      const plus = (p, z) => { const P = (fach.punkte ||= {}); P[p] = Math.max(-99, Math.min(999, (P[p] || 0) + z)); };
      const schlag = z => { // ein Angriff: Wer damit eine Rechnung begleicht, bekommt einen Punkt mehr, und es entsteht keine neue
        const O = (fach.offen ||= {}), meine = O[id]?.von === an && O[id].n > 0;
        if (meine) { if (!--O[id].n) delete O[id]; } else O[an] = { von: id, n: Math.min(9, (O[an]?.von === id ? O[an].n : 0) + 1) };
        plus(id, z + (meine ? 1 : 0));
        return meine ? 1 : 0;
      };
      n[d.a] = (n[d.a] || 0) + 1;
      const { a, i, l, m, an: _, ...x } = d;
      if (d.a === 'bruch') {
        const W = (fach.weg ||= {}), meins = W[id]?.von === an && W[id].g === d.g && d.g > 0; // sein eigenes Ding zurückgeholt
        if (meins) delete W[id]; else if (d.g) { if (W[an]) x.g = 0; else W[an] = { g: d.g, von: id, t }; } // mehr als ein Ding fehlt einem nie
        note({ ...x, ...(meins && { zur: 1 }), q: schlag(2) });
      } else if (d.a === 'unter') note({ ...x, q: schlag(1) });
      else if (d.a === 'meld') { if (d.o) note({ ...x, q: schlag(2) }); else { plus(id, -1); plus(an, 1); note(x); } }
      else if (d.a === 'ueber') { // überführt: Der Täter erfährt, dass man es weiß
        const N = fach.post?.[id]?.find(q => q.i === d.n && q.von === an && ANGRIFF.includes(q.a) && !q.ueb);
        if (N) { N.ueb = 1; plus(id, 1); note({ was: N.a }); }
      } else if (d.a === 'frieden') {
        const key = paar(id, an), Fr = (fach.frieden ||= {});
        if (d.j === 0) { if (!F) return; if (F.ja) plus(id, -2); delete Fr[key]; note({ j: 0, ja: F.ja }); }
        else if (F && !F.ja && F.von !== id) { Fr[key] = { ...F, ja: 1, t, bis: t + frist }; for (const p of [id, an]) if (fach.offen?.[p] && [id, an].includes(fach.offen[p].von)) delete fach.offen[p]; note({ j: 2 }); }
        else if (!F && d.j === 1) { Fr[key] = { von: id, t, bis: t + frist, ja: 0 }; note({ j: 1 }); }
      } else {
        const T = fach.tasche, da = lebt(T, t) && [T.von, T.an].includes(id) && [T.von, T.an].includes(an), taeter = da && T.von === id;
        const ende = (art, sieger) => { T.ende = art; T.et = t; if (sieger) plus(sieger, 3); };
        if (d.was === 'klau') { if (lebt(T, t) || (T && t < (T.et ?? T.bis) + pause)) return; fach.tasche = { i: d.i, von: id, an, v: d.v, m: d.g, u: d.u, t, bis: t + frist, st: 'weg' }; schlag(1); }
        else if (!da) return;
        else if (!taeter && T.st === 'weg' && d.was === 'zahl') { T.st = 'bezahlt'; T.falle = d.f; T.bis = Math.max(T.bis, t + frist / 2); delete T.gebot; delete x.f; /* ob es eine Falle ist, steht nicht im Postfach */ }
        else if (!taeter && T.st === 'weg' && d.was === 'biete' && d.g < T.m) { T.gebot = d.g; delete T.nein; }
        else if (!taeter && T.st === 'weg' && d.was === 'fund' && d.v === T.v) ende('fund', id);
        else if (taeter && T.st === 'weg' && ['nimm', 'nein'].includes(d.was) && T.gebot) { if (d.was === 'nimm') T.m = T.gebot; else T.nein = 1; delete T.gebot; }
        else if (taeter && T.st === 'bezahlt' && d.was === 'hol') ende(T.falle ? 'falle' : 'bezahlt', T.falle ? an : id);
        else if (taeter && T.st === 'bezahlt' && d.was === 'platzt') { T.st = 'weg'; T.u = d.u; delete T.falle; }
        else if (taeter && d.was === 'zurueck') ende('zurueck');
        else return;
        note({ was: d.was, c: fach.tasche.i, ...(x.g && { g: x.g }) });
      }
    },
  };
}
export const ART = gegnerArt();

// Ein Fach aus dem Netz oder dem Spielstand in seine Form bringen: Was nicht passt, fällt weg (die Welt liest danach ohne weitere Prüfung)
export function laden(f) {
  const r = plain(f) ? f : {}, teil = (o, ok) => Object.fromEntries(Object.entries(plain(o) ? o : {}).filter(([p, v]) => ID.test(p) && ok(v)));
  const zahlen = (v, ...k) => plain(v) && k.every(x => Number.isFinite(v[x])), T = r.tasche;
  return {
    wer: teil(r.wer, v => zahlen(v, 'dex', 'l', 'm', 'i', 't') && typeof v.name === 'string'), n: teil(r.n, v => zahlen(v, 'tag')), punkte: teil(r.punkte, Number.isFinite),
    post: Object.fromEntries(Object.entries(teil(r.post, Array.isArray)).map(([p, l]) => [p, l.filter(q => zahlen(q, 'i', 't') && ID.test(q.von) && typeof q.name === 'string' && typeof q.a === 'string')])),
    offen: teil(r.offen, v => zahlen(v, 'n') && ID.test(v.von)), weg: teil(r.weg, v => zahlen(v, 't') && ID.test(v.von) && v.g > 0 && nr(v.g, BEUTE)),
    frieden: Object.fromEntries(Object.entries(plain(r.frieden) ? r.frieden : {}).filter(([, v]) => zahlen(v, 't', 'bis') && ID.test(v.von))),
    ...(zahlen(T, 'i', 't', 'bis', 'm') && nr(T.v, VERSTECKE) && nr(T.u, UEBERGABEN) && ID.test(T.von) && ID.test(T.an) && ['weg', 'bezahlt'].includes(T.st) && { tasche: T }) };
}
