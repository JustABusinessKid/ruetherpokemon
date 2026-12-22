// Adventskalender Jahr 2: Baukasten einer Tür. Jede Tür ist eine kleine Weihnachtsmission an einem Ort aus 2027 (eine Karte, zwei
// Varianten, ein Kniff). Schauplatz, Gegnertypen und Bilder kommen aus dem Monat, in dem der Ort gebaut wurde.
// meta = { ruether: empfohlener Rüther (null = frei), solo: nur dieser eine }; q = Missionsfelder; map = Zeilen; varianten = zwei.
export const TUEREN = [];
export function tuer(tag, meta, q) {
  const { map, gate, varianten, layout, ...rest } = q, id = `m12-tuer-${String(tag).padStart(2, '0')}`;
  const mission = { id, timeMs: null, nofight: true, mirror: false, finish: 'goal', ...rest, ...(meta.solo && { solo: meta.ruether }),
    layouts: [{ id: 'karte', name: rest.place, gate, ...layout, map, variants: varianten }] };
  TUEREN[tag - 1] = { mission, door: { id, title: rest.name, place: rest.place, theme: rest.theme, ruether: meta.ruether || null, solo: !!meta.solo } };
  return mission;
}
