// Was der Spieler ohne Vorwissen außer „Ziel antippen“ noch tut, je Mission. Nur, was auf dem Schirm steht: Türen antippen, Knöpfe drücken, werfen.
const tuer = (st, z) => (z?.tuer != null && !st.units[0].intent && !st.units[0].busy ? { type: 'door', unit: 0, door: z.tuer } : null);
export const TU = {
  'iw-hose-flur': () => tuer,
  'iw-credits': () => st => (/Reiseleiterin antippen/.test(st.regie.sagt) && !st.units[0].path.length ? { type: 'regel', unit: 0, was: 'einwickeln', enemy: st.enemies.find(e => e.type === 'iw-reiseleiterin').i } : null),
  'iw-strandverkauf': () => st => (/Eingraben/.test(st.regie.sagt) ? { type: 'regel', unit: 0, was: 'graben' } : null),
};
