// Was der Spieler ohne Vorwissen außer „Ziel antippen“ noch tut, je Mission. Nur, was auf dem Schirm steht: Türen antippen, Knöpfe drücken, werfen.
const tuer = (st, z) => (z?.tuer != null && !st.units[0].intent && !st.units[0].busy ? { type: 'door', unit: 0, door: z.tuer } : null);
export const TU = {
  'iw-hose-flur': () => tuer,
  'iw-strandverkauf': () => st => (/Eingraben/.test(st.regie.sagt) ? { type: 'regel', unit: 0, was: 'graben' } : null),
};
