// Rüther GO × Wall Street, Agent A: Bausteine für die Führung in Schritten (js/quest/schritte.js), auch für den Februar (m02-alaaf).
//   tragen({ paare: [{ sache, q, z }], holen, bringen })  ein Schritt „Sache holen, hinbringen“, so oft wie nötig: q = Quelle, z = Zielobjekt oder 'P'
//     (Plattform). Erst holt jeder freie Rüther etwas, dann wird abgeliefert. Suchgruppen als Quelle zeigen nur die nächste ungeöffnete Stelle.
//     holen und bringen: Text oder (st, objekt) => Text. Abgenommen oder rückgängig gemacht: Der Schritt führt von selbst zurück zur Quelle.
//   tuer(text)  verschlossene Türen mit der Sache mission.key aufschließen (wer den Schlüssel trägt)
//   genug({ typ: { n, msg } })  Regie für mit: Nach n Gesprächen hat eine Figur dieses Typs genug, geht ihre Wege und sieht niemanden mehr
const objekte = (st, ch) => st.objs.filter(o => o.kind === 'obj' && o.ch === ch);
const text = (t, ...a) => (typeof t === 'function' ? t(...a) : t);

export function tragen({ paare, holen, bringen }) {
  const offen = (st, p) => (p.z === 'P' ? st.objective.total - st.brought : objekte(st, p.z).filter(o => !o.count).length);
  const wer = (st, s) => st.units.filter(u => !u.down && u.thing === s);
  const quellen = (st, p) => {
    const l = objekte(st, p.q), hit = st.legend[p.q].kind === 'search' && l.find(o => o.open && o.content === 'hit');
    return hit ? [hit].filter(o => !o.count) : l.filter(o => !o.open && !o.done);
  };
  const ab = (st, p) => (p.z === 'P' ? [{ x: st.pads[4].x, y: st.pads[4].y, art: st.things[p.sache].art }] : objekte(st, p.z).filter(o => !o.count));
  return {
    fertig: st => paare.every(p => offen(st, p) <= 0),
    ziele(st) {
      const leer = st.units.filter(u => !u.down && !u.thing), bring = [], hol = [];
      for (const p of paare) {
        const n = offen(st, p), t = wer(st, p.sache);
        if (n > 0) for (const u of t) for (const o of ab(st, p)) bring.push({ ...o, wer: u.i });
        if (n > t.length) for (const o of quellen(st, p)) for (const u of leer) hol.push({ ...o, wer: u.i });
      }
      if (!bring.length || !hol.length) st.regie.bringen = !!bring.length; // dazwischen bleibt es bei dem, was dran ist
      if (!bring.length && !hol.length) return tuer('').ziele(st); // alle Hände voll mit dem Schlüssel: erst die Tür
      return st.regie.bringen ? bring : hol;
    },
    text: (st, o) => (o?.tuer != null ? `${st.things[st.mission.key].label}: verschlossene Tür` : text(st.regie.bringen ? bringen : holen, st, o)),
  };
}

export const tuer = t => ({
  text: t,
  fertig: st => !st.doors.some(d => d.locked),
  ziele: st => st.units.filter(u => !u.down && u.thing === st.mission.key).flatMap(u => st.doors.filter(d => d.locked).map(d => ({ x: d.x, y: d.y, art: 'q-key', wer: u.i, tuer: d.id }))),
});

export const genug = typen => ({
  schritt(st, dt, ev) {
    for (const t of ev.filter(e => e.type === 'talk' || e.type === 'reset')) {
      const e = st.enemies[t.enemy], G = typen[e?.type];
      if (!G || (e.satt = (e.satt || 0) + 1) !== G.n) continue;
      e.opt = { ...e.opt, stalks: false, confiscate: false, resets: null, blind: true }; e.base = null;
      ev.push({ type: 'regie', msg: G.msg });
    }
  },
});
