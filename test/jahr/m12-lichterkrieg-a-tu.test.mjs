// Was der Testspieler ohne Vorwissen (test/anzeige.mjs) in den Lichterkrieg-Missionen außer Antippen tut. Jeder Handgriff steht oben auf dem Schirm.
export const TEAM = { 'm12-stromkasten': ['micha', 'christian'], 'm12-gluehwein': ['christian', 'viktor', 'micha'], 'm12-tuev': ['christian', 'hildegard', 'viktor'], 'm12-heiligabend': ['christian', 'hildegard', 'viktor', 'micha', 'ramona'] };
const auftrag = st => st.mission.regie.auftrag(st);
// „Jetzt weg! Tipp irgendwo anders hin“: das nächste freie Feld zwei Schritte weiter
const weg = st => {
  if (!/^Jetzt weg/.test(auftrag(st))) return null;
  const u = st.units.find(q => q.busy?.hold && q.busy.ready), x = Math.floor(u.x), y = Math.floor(u.y);
  const [dx, dy] = [[-2, 0], [2, 0], [0, 2], [0, -2], [-1, 0], [1, 0], [0, 1], [0, -1]].find(([a, b]) => st.tiles[(y + b) * st.w + x + a] === '.');
  return { type: 'move', unit: u.i, to: { x: x + dx + 0.5, y: y + dy + 0.5 } };
};
export const TU = {
  // „Gittertür aufschließen: Gasse“: die Tür antippen
  'm12-stromkasten': (st, z) => (z && !z.ch && st.doors.some(d => d.locked) && !st.units[z.wer].busy && !st.units[z.wer].path.length && !st.units[z.wer].held ? { type: 'door', unit: z.wer, door: st.doors.find(d => d.locked).id } : null),
  'm12-rentier': weg, 'm12-tuev': weg, 'm12-gluehwein': weg,
};
