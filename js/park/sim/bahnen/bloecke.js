// Park-Simulation, Modul bahnen: Blocksicherung. Eine Bahn ist in Blöcke geteilt, jeder Block endet an einem Haltepunkt
// (Station, Liftfuß, Haltebremse, Startposition, Schlussbremse). Ein Zug fährt nur in den nächsten Block ein, wenn dort kein Zug
// ist und der Vorgänger ihn mit seinem letzten Wagen verlassen hat. Sonst wartet er am Haltepunkt: nie zwei Züge im selben Block.
// Am Haltepunkt (mitte) steht die Zugmitte, die Grenze des Blocks (bis) liegt 1 m vor der Zugspitze: Kein Wagen ragt in den nächsten Block.
//
// S: { bloecke: [{ zeit, raeumt, wart }], zuege, takt, plaetze, mindesthalt }. wart: Der Block endet in einer Bremse vor der Station. Der letzte Block ist die Station (endet am Bahnsteig).
// Rückgabe: Messwerte des Laufs. spur: true liefert zusätzlich je Zug die Einfahrten [Sekunde, Block] für die Lage auf der Karte,
// zuerst den Platz vor dem Lauf.
export function blocklauf(S, { dauer = 3600, takt = S.takt, zuege = S.zuege, schritt = 0.5, spur = false } = {}) {
  const B = S.bloecke, nB = B.length, st = nB - 1, halt = S.mindesthalt ?? 25;
  if (zuege >= nB) throw new Error(`Blocklauf: ${zuege} Züge brauchen mindestens ${zuege + 1} Blöcke, vorhanden ${nB}`);
  // Start: Zug 0 steht abfahrbereit in der Station, die anderen an den Haltepunkten davor
  const Z = Array.from({ length: zuege }, (_, j) => ({ block: ((st - j) % nB + nB) % nB, seit: -1e6, da: true, an: -1e6, spur: [[-1e6, ((st - j) % nB + nB) % nB]] }));
  const frei = new Float64Array(nB).fill(-1); // ab wann der Block geräumt ist (letzter Wagen des Vorgängers draußen)
  const mess = { abfahrten: 0, gaeste: 0, erste: -1, letzte: -1, maxImBlock: 1, halteStrecke: 0, warteStrecke: 0, warteVorStation: 0, verstoesse: 0, zuege, takt, abstaende: [] };
  let naechste = 0;
  const belegt = new Int8Array(nB); for (const z of Z) belegt[z.block]++; // Züge je Block, bei jeder Einfahrt nachgeführt und geprüft
  for (let t = 0; t <= dauer + 1e-9; t += schritt) {
    for (const z of Z) {
      if (!z.da && t - z.seit >= B[z.block].zeit) { z.da = true; z.an = t; }
      if (!z.da) continue;
      const ziel = (z.block + 1) % nB;
      if (belegt[ziel] || t < frei[ziel]) { // Block belegt: am Haltepunkt warten
        if (z.block === st - 1 || B[z.block].wart) mess.warteVorStation += schritt; // steht in einer Bremse vor der Station: gehört zum Betrieb
        else if (z.block !== st) { if (!z.wartet) { z.wartet = true; mess.halteStrecke++; } mess.warteStrecke += schritt; }
        continue;
      }
      if (z.block === st) { // Abfahrt aus der Station: Takt und Mindesthalt
        if (t < naechste - 1e-9 || t - z.an < halt - 1e-9) continue;
        if (t > 1e-9) { mess.abfahrten++; mess.abstaende.push(t - mess.letzte); } else mess.erste = t;
        mess.letzte = t; naechste = t + takt;
      }
      frei[z.block] = t + B[z.block].raeumt; // der eigene Block wird erst frei, wenn der letzte Wagen draußen ist
      belegt[z.block]--; if (++belegt[ziel] > mess.maxImBlock) mess.maxImBlock = belegt[ziel]; if (belegt[ziel] > 1) mess.verstoesse++;
      z.block = ziel; z.seit = t; z.da = false; z.wartet = false;
      if (spur) z.spur.push([t, ziel]);
    }
  }
  mess.gaeste = mess.abfahrten * S.plaetze;
  const ruhig = mess.abstaende.slice(mess.abstaende.length >> 1); // eingeschwungen: die zweite Hälfte des Laufs
  mess.abstandMittel = ruhig.length ? ruhig.reduce((a, b) => a + b, 0) / ruhig.length : Infinity;
  if (spur) mess.spur = Z.map((z) => z.spur);
  return mess;
}

// Kürzester Takt, den die Blöcke mit n Zügen hergeben (Abfahrt, sobald Station und Strecke es erlauben)
export function kuerzesterTakt(S, zuege) {
  return blocklauf(S, { dauer: 7200, takt: 0, zuege }).abstandMittel;
}
