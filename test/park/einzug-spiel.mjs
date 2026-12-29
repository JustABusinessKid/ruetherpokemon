// Spielt die Schritte von einzug und lounge durch die echte Laufzeit: Knopf „Weiter“, laufen, antworten. Nur für die Tests dieser beiden Pakete.
import { testWelt } from './hilfe.mjs';
import { stand, figur } from '../../js/ibiza/figuren.js';

// Steht diese Figur jetzt in der Welt? → { karte, x, y } | null
export const F = (T, id) => { const W = T.welt.figuren, f = figur(W, id); if (!f) throw new Error(`Figur ${id} gibt es nicht`); return stand(W, f, T.welt.lage, { n: 0 }); };

// Die Ansicht geht dorthin, wohin die Welt die Gruppe versetzt hat (Fahrten, Karten)
export const folge = (T, v) => { for (const z of T.e.versetzt.splice(0)) { const x = z.x ?? z.at?.[0], y = z.y ?? z.at?.[1]; if (z.karte && z.karte !== T.welt.karte) v = T.view(z.karte, x, y); else if (x != null) { v.u.x = x; v.u.y = y; } } return v; };

// alt: ein Stand, der schon im Park war, bevor es den Auftakt gab; { flags, tasche, zaehler } bringt er von damals mit
export function spiel({ alt = false, ...opt } = {}) {
  const T = testWelt(opt); if (alt) { T.welt.stand.ort = { karte: 'park', x: 280, y: 420 }; for (const f of ['flags', 'tasche', 'zaehler']) Object.assign(T.welt.stand[f], alt[f]); } T.welt.vorlauf();
  const a = T.welt.anreise() || T.welt.stand.ort, s = { T, texte: [], v: T.view(a.karte, a.x, a.y), gesehen: 0 };
  s.k = () => T.welt.kontext(); s.flags = () => T.welt.stand.flags;
  s.folge = () => { while (T.e.versetzt.length > s.gesehen) { const z = T.e.versetzt[s.gesehen++], x = z.x ?? z.at?.[0], y = z.y ?? z.at?.[1]; if (z.karte && z.karte !== s.k().karte) s.v = T.view(z.karte, x, y); else if (x != null) { s.v.u.x = x; s.v.u.y = y; } } };
  s.takt = (ms = 300) => { T.welt.takt(ms); s.folge(); };
  // wähle die erste Antwort, die auf das Muster passt (sonst die erste, die geht und nicht vertagt)
  s.antwort = muster => { const b = T.welt.blatt, l = b.wahl, i = muster ? l.findIndex(o => !o.aus && muster.test(o.text)) : l.findIndex(o => !o.aus && !/überspringen|^Gleich|Nur gucken|Noch mal|Noch nicht/.test(o.text)); if (i < 0) return false; T.welt.waehle(i); s.folge(); return true; };
  // bis(fertig, wege): läuft, bis fertig(s) gilt; wege = Muster der Antworten, die bevorzugt werden
  s.bis = (fertig, wege = [], n = 2500) => {
    for (let i = 0; i < n; i++) {
      if (fertig(s)) return true;
      const b = T.welt.blatt;
      if (b?.art === 'rede') { if (s.texte.at(-1) !== b.text) s.texte.push(b.text); if (!b.wahl.length) T.welt.weiter(); else if (!wege.some(m => s.antwort(m)) && !s.antwort()) T.welt.zu(); } else if (b) T.welt.zu();
      else if (!T.welt.reise && T.welt.knoepfe().some(x => x.id === 'einzug-weiter')) T.welt.knopf('einzug-weiter');
      s.takt(T.welt.reise ? 1500 : 300);
    }
    return false;
  };
  return s;
}
