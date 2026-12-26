// Ibiza-Welt, Paket „stadtleute“: Taschendiebe. Sie stehen, wo Leute stehen und schauen (Hütchenspiel, Zeichner, Statue, Trommler, Markt am Abend), und
// nehmen Sats oder ein Ding, wenn die Gruppe abgelenkt ist. Kein Spiel für sich: Man merkt es (gleich oder später), läuft hinterher (er rennt dreimal weg,
// dann kann er nicht mehr) und stellt ihn. Wer ihn bis zum nächsten Morgen nicht hat, hat nichts mehr.
import { REG, aktivVon, nimm } from '../kern.js';
import { S, P, O, heutig, hat, wirke, jetzt, sammle } from './hilfe.js';

export const DIEB = S('dieb'), RUNDEN = 3;
// Was sie mitnehmen: nie Schlüssel, Kleidung am Leib oder Missionssachen; nur loses Zeug, das einer aus der Tasche ziehen kann
const klaubar = (s, d) => { const D = REG.dinge.get(d); return !!D && !D.platz && d !== 'zimmerkarte' && (D.tags?.includes('souvenir') || D.tags?.includes('diebesgut') || d === 'dosenbier' || d === 'liegen-broetchen' || D.paket === 'stadtleute') && hat(s, d) > 0; };
export const offen = k => { const b = P(k).beute; return !!b && b.tag === k.l.tag; };
export const bemerkt = k => offen(k) && !!P(k).beute.bemerkt;
const was = b => (b.ding ? REG.dinge.get(b.ding)?.name || 'etwas aus der Tasche' : `${b.sats} Sats`);

// Abgelenkt: Jemand von der Zunft steht näher als r Felder. p: Grundchance; Hildegard hält die Tasche fest, wer getrunken hat, merkt nichts
export function stiehl(k, { p = 0.5, r = 7 } = {}) {
  const st = P(k), kl = heutig(k, st.klau);
  if (offen(k) || kl.n >= 1 || !/^stadt/.test(k.karte || '') || !k.nahe?.([DIEB], r)) return false;
  const voll = aktivVon(k.s).some(z => z === 'betrunken' || z === 'voll');
  if (k.rng() >= p * (k.team.includes('hildegard') ? 0.6 : 1) * (voll ? 1.6 : 1)) return false;
  const haben = k.env?.sats?.get?.() ?? 0, dinge = Object.keys(k.s.tasche).filter(d => klaubar(k.s, d));
  const ding = dinge.length && (haben < 100 || k.rng() < 0.3) ? dinge[Math.floor(k.rng() * dinge.length)] : '';
  const sats = ding ? 0 : Math.min(haben, 150 + Math.floor(k.rng() * 6) * 50);
  if (!ding && sats < 20) return false;
  if (ding) nimm(k.s, ding, 1); else k.env.sats.take(sats);            // leise: keine Meldung, das ist ja der Witz
  kl.n++;
  st.beute = { sats, ding, tag: k.l.tag, ab: jetzt(k), bemerkt: 0, runden: 0 };
  // Gleich gemerkt? Hildegard fast immer, wer getrunken hat, fast nie
  // Kinder aus dem Viertel, mit denen man geteilt hat, pfeifen sofort
  if (k.s.einmal[S('kinder-wache')] === k.l.tag || k.rng() < (k.team.includes('hildegard') ? 0.75 : 0.4) * (voll ? 0.4 : 1)) merke(k, true);
  return true;
}
// Die Gruppe merkt es: sofort (eine Hand in der Tasche) oder später (Ramona rechnet nach; sonst beim nächsten Griff in die Tasche)
export function merke(k, sofort = false) {
  const b = P(k).beute; if (!b || b.bemerkt) return;
  b.bemerkt = 1;
  const wer = k.team.includes('hildegard') && sofort ? 'Hildegard schlägt jemandem auf die Finger. Zu spät: ' : k.team.includes('ramona') && !sofort ? 'Ramona zählt nach. Zweimal. ' : '';
  wirke({ sagt: `${wer}${sofort ? 'Eine fremde Hand war in der Tasche' : 'Es fehlt etwas'}: ${was(b)}. Der Mann mit der Zeitung über dem Arm geht schneller als alle anderen. Hinterher!`, tagebuch: `In der Stadt bestohlen worden: ${was(b)}.`, ton: 'steal', laune: -4, zaehle: S('bestohlen'), sammle: sammle('bestohlen') }, k);
}
// Jede Urlaubsminute: im Gedränge neben einem Dieb stehen reicht nach einer Weile; was fehlt, fällt nach zehn Minuten auf (Ramona: nach zwei)
export function minute(k) {
  if (!/^stadt/.test(k.karte || '')) return;
  const st = P(k), kl = heutig(k, st.klau), b = st.beute;
  if (b && b.tag !== k.l.tag) { st.beute = null; wirke({ tagebuch: `Der Taschendieb von gestern ist über alle Berge. ${was(b)}: weg.` }, k); return; }
  if (b && !b.bemerkt && jetzt(k) - b.ab >= (k.team.includes('ramona') ? 2 : 10)) return merke(k);
  if (b || kl.n) return;
  const eng = (k.zaehle?.([...k.orte].find(o => o !== 'stadt') || 'stadt') || 0) >= 9 && !!k.nahe?.([DIEB], 3.5);
  kl.eng = eng ? kl.eng + 1 : 0;
  if (kl.eng >= 3) { kl.eng = 0; stiehl(k, { p: 0.5, r: 3.5 }); }
}
// Gestellt: alles zurück
export function zurueck(k, mal = 1) {
  const st = P(k), b = st.beute; if (!b) return '';
  st.beute = null;
  wirke(b.ding ? { gib: { [b.ding]: 1 } } : { sats: Math.round(b.sats * mal) }, k);
  return was(b);
}
export const beuteText = k => (P(k).beute ? was(P(k).beute) : '');
export const VERSTECK = O('sa-penya');
