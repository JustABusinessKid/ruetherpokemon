// Missionsgruppe „pool“: was die drei Missionen teilen. Die eigenen Mechaniken laufen über mission.eigen (js/quest/engine.js, tick).
export const A = n => `ibiza-welt/missionen/pool/${n}`;
export const BASIS = { nofight: true, finish: 'goal', caughtMs: 4000 };
export const alle = (st, ch) => st.objs.filter(o => o.kind === 'obj' && ch.includes(o.ch));

// Sprechblase über einem Gegner bzw. Meldung oben im Bild
export const sagt = (ev, e, say) => { if (say) ev.push({ type: 'calm', enemy: e.i, x: e.x, y: e.y, say }); };
export const melde = (ev, text) => ev.push({ type: 'fail', unit: null, action: 'info', reason: 'info', text });

// Eigener Zustand je Lauf (st.iw). „gruppe: 3“ = steht nur da, wenn so viele Rüther dabei sind. Gegner mit „ab: ms“ in den Missionsdaten sind bis dahin nicht da (gone) und kommen dann dazu.
export function start(st, extra) {
  if (st.iw) return st.iw;
  st.iw = { spaeter: [], ...extra() };
  st.variant.enemies.forEach((d, i) => { if (d.gruppe > st.units.length) Object.assign(st.enemies[i], { state: 'ko', reason: 'ab', gone: true }); else if (d.ab != null) { const e = st.enemies[i]; Object.assign(e, { state: 'ko', reason: 'ab', gone: true }); st.iw.spaeter.push({ e, ab: d.ab, text: d.abText }); } });
  return st.iw;
}
export function nachschub(st, ev) {
  st.iw.spaeter = st.iw.spaeter.filter(n => {
    if (st.time < n.ab) return true;
    Object.assign(n.e, { state: 'patrol', reason: null, gone: false });
    if (n.text) melde(ev, n.text);
    return false;
  });
}
