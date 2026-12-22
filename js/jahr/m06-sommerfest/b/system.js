// Sommerfest auf der Schanze: das System „Schanzen-Ausbau“ am Spiel (Spielstand, Ereignisse, Online-Welt). Agent B.
// Die Rechnung selbst steht in schanze.js. Hier: woher das Material kommt, wer wann pflegt, was gesendet wird.
// Eigener Teil im Spielstand (save.jahr['m06-sommerfest'].sys):
//   lager    eigenes Material, noch nicht abgeliefert
//   lokal    die Schanze ohne Online-Welt (gleiche Form wie das Online-Fach m06-bau)
//   beitrag  eigene Beitragspunkte (für Rüther Wrapped), stufen = Ausbau jetzt (0–18, für die Skalierung des Finales bei Agent A:
//            c.sys.stufen), hoch = höchster Ausbau, best = höchste Stufe je Stück,
//   voll     alle sechs Stücke standen gleichzeitig auf Stufe 3, finale = Bonus des Finales ist ausgezahlt
import * as B from './schanze.js';
import { bis } from '../../kern.js';

export const ARENA = 'm06-grillplatz';
// Kennungen von Agent A, die hier nicht in der Tabelle „Feste Kennungen“ stehen (Annahme, siehe docs/jahr/m06-sommerfest-b.md)
export const FINALE = 'm06-finale', GEWITTER = 'm06-gewitter';

const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const int = (v, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n))) : 0; };
export function clean(raw) {
  const r = plain(raw) ? raw : {}, best = plain(r.best) ? r.best : {};
  return { lager: B.ladeLager(r.lager, 9999), lokal: B.ladeFach(r.lokal), beitrag: int(r.beitrag, 1e7), stufen: int(r.stufen, B.STUFEN_GESAMT), hoch: int(r.hoch, B.STUFEN_GESAMT),
    best: Object.fromEntries(B.IDS.map(s => [s, Object.hasOwn(best, s) ? int(best[s], 3) : 0])), voll: r.voll === true, finale: r.finale === true };
}

// Online zählen die Zeitstempel der Nachrichten (echte Zeit, js/online.js); ohne Online-Welt die Uhr des Spiels (auch die Test-Uhr).
// Mit dem 30.6. ruht die Schanze: Danach verfällt nichts mehr, weil auch niemand mehr pflegen kann. Wer das Finale in seiner
// Nachfrist spielt, bekommt Bonus und Feuerwerk deshalb für die Schanze, wie sie am Ende des Fests stand.
const RUHE = bis('2027-06-30');
const uhr = api => Math.min(RUHE, api.online.live ? Date.now() : +api.now());
// Die Schanze, wie sie jetzt steht: { live, da (Stand geladen), t, ich (eigene Kennung im Fach), S (Stand mit Verfall) }
export function sicht(api) {
  const live = api.online.live, roh = live ? api.online.fach(B.ART) : api.state.lokal, t = uhr(api);
  return { live, da: !!roh, t, ich: live ? api.online.players().find(p => p.me)?.id || '' : 'ich', S: B.stand(roh, t) };
}
export const plaene = api => B.IDS.filter(s => api.done(B.STUECKE[s].mission));
const zeigbar = api => B.IDS.filter(s => B.sichtbar(s, api.now()));

async function senden(api, akt) {
  const d = B.cleanAkt(akt);
  if (!d) return false;
  if (api.online.live) return !!(await api.online.send(B.ART, d));
  B.anwenden(api.state.lokal, { id: 'ich', t: +api.now(), d });
  return true;
}
const punkte = m => Object.entries(m).reduce((n, [k, v]) => n + v * (B.TEILE[k] ? B.PUNKTE.teil : B.PUNKTE.material), 0);

// Eigenes Material auf die Schanze bringen, dazu (bau) eine Stufe bauen: eine einzige Nachricht. true = angekommen
export async function abliefern(api, bau = null) {
  const m = B.cleanAkt({ m: api.state.lager })?.m || {}, leer = !Object.keys(m).length;
  if (leer && !bau) return false;
  api.state.lager = B.ladeLager(B.plus(api.state.lager, Object.fromEntries(Object.entries(m).map(([k, n]) => [k, -n]))), 9999); // sofort raus: ein Doppeltipp liefert nicht zweimal
  let ok = false;
  try { ok = await senden(api, { ...(!leer && { m }), ...(bau && { b: bau }) }); } catch { /* nicht angekommen */ }
  if (ok) api.state.beitrag += punkte(m); else api.state.lager = B.plus(api.state.lager, m); // nicht angekommen: zurück ins eigene Lager
  api.save();
  return ok;
}
// Eine Stufe bauen. Geht nur mit eigenem Bauplan (Wochen-Mission geschafft) und wenn Schanze plus eigenes Lager reichen.
export async function bauen(api, s) {
  const v = sicht(api), D = B.STUECKE[s], p = v.S.st[s] || { lv: 0, top: 0 };
  if (!D || !B.sichtbar(s, api.now())) return { ok: false, grund: '' };
  if (!v.da) return { ok: false, grund: 'Die Schanze lädt noch.' };
  if (!api.done(D.mission)) return { ok: false, grund: `Der Bauplan fehlt: erst „${D.auftrag}“ schaffen.` };
  const preis = B.kosten(s, p.lv + 1, p.top);
  if (!preis) return { ok: false, grund: 'Mehr geht nicht.' };
  if (!B.reicht(B.plus(v.S.lager, api.state.lager), preis)) return { ok: false, grund: 'Dafür fehlt Material.' };
  return (await abliefern(api, s)) ? { ok: true, stufe: p.lv + 1, text: `${D.name}: Stufe ${p.lv + 1}, ${D.stufen[p.lv]}.` } : { ok: false, grund: 'Die Schanze ist gerade nicht zu erreichen.' };
}

// ---------- Material: nur durch Spielen, nie an Ort oder Uhrzeit gebunden ----------
function rein(api, was) {
  api.state.lager = B.ladeLager(B.plus(api.state.lager, was), 9999);
  return Object.entries(was).map(([k, n]) => `+${n} ${B.lagerName(k)}`).join(', ');
}
// Pflege: Eine fällige Pflege kostet eine kleine Spielhandlung (einen Stop drehen oder einen Rüther fangen), je Handlung ein Stück
const unterwegs = new Set();
function pflegen(api, art) {
  const v = sicht(api), s = v.da ? B.pflegefall(v.S, v.t, art, unterwegs) : null;
  if (!s) return;
  unterwegs.add(s);
  senden(api, { p: s }).then(ok => { if (ok) { api.state.beitrag += B.PUNKTE.pflege; api.toast(B.STUECKE[s].pflege.gut, { icon: 'gear' }); api.save(); } })
    .catch(() => {}).finally(() => unterwegs.delete(s));
}
// Das Finale skaliert mit der gemeinsamen Schanze: Bonus einmal je Spieler, sobald das Finale geschafft und der Stand geladen ist
function fest(api, v) {
  if (api.state.finale || !v.da || !api.done(FINALE)) return false;
  const f = B.finale(v.S);
  api.state.finale = true;
  api.sats.add(f.sats); api.coins.add(f.coins);
  api.toast(`Zum Fest standen ${f.stufen} von ${B.STUFEN_GESAMT} Stufen: +${f.sats.toLocaleString('de-DE')} Sats${f.coins ? `, +${f.coins} Super-Münzen` : ''}.`, { icon: 'trophy', kind: 'achievement' });
  return true;
}

export const on = {
  catch(e, api) {
    if (!api.z.aktiv) return;
    const k = B.QUELLE.fang[e.id], txt = [];
    if (k) txt.push(rein(api, { [k]: B.QUELLE.jeFang[e.rarity] || B.QUELLE.jeFang.normal }));
    if (B.QUELLE.selten.includes(e.rarity)) { // seltenes Teil: das nächste, das der Schanze fehlt (nur für Stücke, die es schon gibt)
      const teil = B.naechstesTeil(sicht(api).S, api.state.lager, plaene(api), zeigbar(api));
      if (teil) { rein(api, { [teil]: 1 }); txt.push(`Seltenes Teil: ${B.TEILE[teil].name}`); }
    }
    if (txt.length) api.toast(`Für die Schanze: ${txt.join(' · ')}`, { icon: 'bag' });
    pflegen(api, 'fang');
  },
  stop(e, api) {
    if (!api.z.aktiv) return;
    api.toast(`Für die Schanze: ${rein(api, B.QUELLE.stop)}`, { icon: 'bag' });
    pflegen(api, 'stop');
  },
  arenaWin(e, api) {
    if (!api.z.aktiv) return;
    api.toast(`Für die Schanze: ${rein(api, e.arena === ARENA ? B.plus(B.QUELLE.arena, B.QUELLE.grillplatz) : B.QUELLE.arena)}`, { icon: 'bag' });
  },
  quest(e, api) {
    if (e.id !== FINALE || e.result !== 'success') return;
    const v = sicht(api);
    fest(api, v);
    api.fx.feuerwerk({ farben: [1, 3, 7, 8], n: B.finale(v.S).raketen }); // das Feuerwerk aus Silvester, länger mit jeder Stufe
  },
};

export function tick(api) {
  // Nachfrist des Finales: nur noch der Bonus, falls die Schanze beim Erfolg noch nicht geladen war
  if (!api.z.aktiv) { if (api.z.nach && api.done(FINALE) && !api.peek()?.sys?.finale && fest(api, sicht(api))) api.save(); return; }
  let neu = false;
  const kisten = api.inv.get('material'); // Materialkisten aus den Missionen (Inventar von Agent A)
  if (kisten && api.inv.take('material', kisten)) {
    api.toast(`Materialkiste: ${rein(api, Object.fromEntries(Object.keys(B.MATERIAL).map(k => [k, kisten * B.QUELLE.kiste])))}`, { icon: 'bag' });
    neu = true;
  }
  const v = sicht(api), st = api.state;
  if (v.da) {
    const n = B.stufen(v.S);
    if (n !== st.stufen) { st.stufen = n; neu = true; }
    if (n > st.hoch) { st.hoch = n; neu = true; }
    for (const s of B.IDS) if (B.stufe(v.S, s) > st.best[s]) { st.best[s] = B.stufe(v.S, s); neu = true; }
    if (B.voll(v.S) && !st.voll) { st.voll = true; neu = true; }
    neu = fest(api, v) || neu;
    const p = B.passiv(v.S); // passive Sats: nur für Stücke ab Stufe 2, einmal am Tag
    if (p > 0 && api.einmalAmTag('passiv')) { api.sats.add(p); api.toast(`Die Schanze wirft etwas ab: +${p} Sats.`, { icon: 'coin' }); neu = true; }
  }
  if (neu) api.save();
}

// Was gerade Pflege braucht (für Banner und Einstieg): { text, face } oder null
export function sorge(api) {
  const v = sicht(api), s = v.da ? B.pflegefall(v.S, v.t) : null;
  return s ? { stueck: s, text: B.STUECKE[s].pflege.text, face: B.STUECKE[s].pflege.face } : null;
}
export const sections = api => {
  const v = sicht(api), f = sorge(api);
  return [{ id: 'schanze', title: 'Schanzen-Ausbau', text: f ? f.text : `${B.stufen(v.S)} von ${B.STUFEN_GESAMT} Stufen stehen. Gebaut wird mit Material, nicht mit Sats.`, go: 'Zur Schanze', face: f ? f.face : 'hildegard', done: B.voll(v.S) }];
};
// Namen für die Rangliste: Kennung → Spielername
export const namen = api => (api.online.live ? Object.fromEntries(api.online.players().map(p => [p.id, p.nickname])) : { ich: api.nickname() || 'Du' });
// Titel für die Rangliste der Online-Welt: 1 = Bauleiter, 2 = Handlanger
export function sync(api) {
  if (!api.z.aktiv) return {};
  const v = sicht(api), r = v.da ? B.rang(v.S).find(x => x.id === v.ich) : null;
  return r ? { m06titel: r.titel === 'Bauleiter' ? 1 : 2 } : {};
}
export const TITEL = ['', 'Bauleiter', 'Handlanger'];
