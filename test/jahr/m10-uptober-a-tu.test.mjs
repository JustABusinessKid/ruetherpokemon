// Was der Testspieler ohne Vorwissen (test/anzeige.mjs) in den Oktober-Missionen außer Antippen tut. Jeder Handgriff steht oben, im Hinweis oder als
// Zettel im Spiel.
export const TEAM = { 'm10-steuer': ['christian', 'micha'], 'm10-hexenkueche': ['christian', 'micha', 'ramona', 'viktor'], 'm10-party': ['hildegard', 'christian', 'micha', 'ramona', 'viktor'] };
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held;
const auftrag = st => st.mission.regie.auftrag(st);
export const TU = {
  // „Stehen bleiben, bis die Leiste sinkt!“
  'm10-kursalarm': st => { const u = st.units[0]; return /^Stehen bleiben/.test(auftrag(st)) ? { type: 'stop', unit: 0 } : u.held ? { type: 'stop', unit: 0 } : null; },
  // „M&M-Dosen öffnen: 2 hier im Zimmer“: irgendeine der sichtbaren Dosen, die nächste
  'm10-seed': st => { const u = st.units[0]; if (!/hier im Zimmer/.test(auftrag(st)) || !frei(u)) return null; const o = st.objs.filter(q => q.ch === 'd' && !q.open).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]; return { type: 'interact', unit: 0, obj: o.id }; },
  // „Tor antippen: Viktor muss außen herum“: das nächste offene Tor
  'm10-hodl': st => { const u = st.units[0]; if (!/^Tor antippen/.test(auftrag(st)) || u.held) return null; const d = st.doors.filter(q => !q.closed).sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y))[0]; return { type: 'door', unit: 0, door: d.id }; },
  // „Rührt Hildegard im Kessel, sieht sie nichts. Dann holen und los.“
  'm10-hexenkueche': (st, z) => (z?.ch === 't' && !st.enemies.find(e => e.type === 'hildegard').away ? { type: 'stop', unit: st.regie.wer } : null),
};
