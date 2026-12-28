// Park-Simulation, Modul bahnen: Fahrlinien der Boote, Themenfahrten und des Turms (Auftrag Kapitel 5 bis 7, Detailbuch C4 bis C14).
// Sturmbucht und Hafenrundfahrt liegen auf den Wasserläufen aus PARK. Für die Fahrten in Gebäuden hat PARK keine Linie:
// Sie wird hier im Umriss des Gebäudes festgelegt (Annahme). Alle Linien sind Linienzüge [x, y, Höhe] in Metern, Punktabstand höchstens 1 m.
// Abschnitte in Fahrtrichtung ab dem Einstieg: { art, bis (Meter), tempo (m/s), name, halt (Sekunden Stopp am Ende) }.
import { kurve } from '../../js/park/sim/bahnen/kurve.js';
import { linienfahrt, bootsmessung, bootslauf, turmzustand } from '../../js/park/sim/bahnen/boote.js';
const F = 1.28, r2 = (x) => Math.round(x * 100) / 100;
const laenge = (L) => L.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1], p[2] - L[i - 1][2]) : 0), 0);
// Ecken abrunden (Chaikin), offen: Endpunkte bleiben stehen
function runden(L, mal = 3, zu = false) {
  for (let k = 0; k < mal; k++) {
    const N = [], n = L.length;
    for (let i = 0; i < (zu ? n : n - 1); i++) { const a = L[i], b = L[(i + 1) % n]; N.push(a.map((v, d) => v * 0.75 + b[d] * 0.25), a.map((v, d) => v * 0.25 + b[d] * 0.75)); }
    L = zu ? N : [L[0], ...N, L[n - 1]];
  }
  return L;
}
// auf höchstens 1 m Punktabstand verdichten
function dicht(L, max = 1) {
  const N = [L[0]];
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(d / max)); for (let j = 1; j <= n; j++) N.push(a.map((v, k) => v + (b[k] - a[k]) * j / n)); }
  return N;
}
// geschlossene Linie so drehen, dass sie am Punkt nächst zu „ort“ beginnt
function ab(L, ort) { let best = 0, d = Infinity; L.forEach((p, i) => { const e = Math.hypot(p[0] - ort[0], p[1] - ort[1]); if (e < d) { d = e; best = i; } }); return [...L.slice(best), ...L.slice(0, best)]; }
const inVieleck = (x, y, V) => { let c = false; for (let i = 0, j = V.length - 1; i < V.length; j = i++) if ((V[i][1] > y) !== (V[j][1] > y) && x < (V[j][0] - V[i][0]) * (y - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) c = !c; return c; };
// seitlich versetzen (rechts der Fahrtrichtung positiv), nur in der Ebene
function versetzt(L, um) {
  return L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * um, p[1] + dx / l * um, p[2]]; });
}

export function baueLinien(PARK, KARTE, C1, log) {
  const R = KARTE.aussen.raster, feld = (x, y) => (R[Math.floor(y / F)] || '')[Math.floor(x / F)] || '?';
  const wasserAnteil = (L) => r2(L.filter((p) => feld(p[0], p[1]) === 'W').length / L.length);
  const O = PARK.orte, aus = {};
  const fertig = (id, tabelle, werte, punkteRoh, abschnitte, szenen) => {
    const punkte = dicht([...punkteRoh, punkteRoh[0]]).slice(0, -1).map((p) => p.map(r2)), L = laenge([...punkte, punkte[0]]), c1 = C1[tabelle];
    let s = 0; const ab2 = abschnitte.map((a) => ({ ...a, bis: r2(a.anteil != null ? (s = a.anteil * L) : (s = a.bis)), anteil: undefined }));
    ab2[ab2.length - 1].bis = r2(L);
    aus[id] = { name: tabelle, tabelle, plaetze: c1.plaetze, takt: c1.takt, proStunde: c1.proStunde, groesse: c1.groesse, ...werte, laenge: r2(L), abschnitte: ab2, szenen: szenen.map(([anteil, text]) => [r2(anteil * L), text]), punkte };
    // Umlauf = Fahrzeit + Halt am Einstieg; so viele Einheiten, dass der Takt aus dem Detailbuch hält
    const e = aus[id], P = linienfahrt(e), M = bootsmessung(P); e.halt ??= 0; e.umlauf = r2(P.zeit + e.halt); e.einheiten ??= Math.ceil(e.umlauf / c1.takt);
    e.mess = { laenge: e.laenge, fahrzeit: r2(P.zeit), tempoKmh: r2(M.tempo * 3.6), gHoch: r2(M.gHoch), gTief: r2(M.gTief), gQuer: r2(M.gQuer) };
    const l = bootslauf(e, { P });
    log(`${id}: Runde ${e.laenge} m, Fahrzeit ${e.mess.fahrzeit} s, ${e.einheiten} Einheiten, Höchsttempo ${e.mess.tempoKmh} km/h, g +${e.mess.gHoch} / ${e.mess.gTief} / quer ${e.mess.gQuer}; ${l.abfahrten} Abfahrten/h = ${l.gaeste} Gäste/h (Tabelle ${c1.proStunde}), kleinster Abstand ${r2(l.abstand)} m bei ${e.bootLaenge} m Bootslänge`);
    return e;
  };

  // ── Sturmbucht: 30 gleisfreie Rundboote, alle 24 s. Runde = 30 × 24 s = 720 s; daraus folgt die Strömung. ──────────────
  {
    const K = kurve(PARK.wasserfahrten[0].linie.map((p) => [p[0], p[1], 0]), 1), L0 = ab(Array.from(K.x, (x, i) => [x, K.y[i], 0]), [190, 298.5]), L = laenge([...L0, L0[0]]);
    // Gefälle je Abschnitt (Annahme): ruhiger Kanal, Piraten, Strudel, Stromschnellen, Sturm, Rückkehr; dann Förderband hinauf und Bootshaus.
    const teile = [['Bootshaus: Ausfahrt', 0.05, null, 0.117], ['Ruhiger Hafenkanal', 0.17, 0.002], ['Piratenangriff von den Dächern', 0.36, 0.003], ['Strudel', 0.45, 0.001], ['Stromschnellen zwischen den Hauswänden', 0.62, 0.03], ['Sturm mit Blitz, Donner und Wellen', 0.78, 0.005], ['Rückkehr in den Hafen', 0.85, 0.002], ['Förderband zum Bootshaus', 0.92, null, 0.25], ['Bootshaus: Aus- und Einstieg', 1, null, 0.117]];
    const runde = 30 * C1.Sturmbucht.takt; let fest = 0, gewicht = 0, vor = 0;
    for (const [, bis, gef, tempo] of teile) { const l = (bis - vor) * L; if (gef == null) fest += l / tempo; else gewicht += l / Math.sqrt(gef); vor = bis; }
    const k = gewicht / (runde - fest - 8); // 8 s für Anfahren und Abbremsen
    // Wasserspiegel: fällt mit dem Gefälle, das Förderband hebt zurück auf die Höhe des Bootshauses (−0,5 m unter Gelände)
    const hoehen = [[0, -0.5]]; let h = -0.5; vor = 0;
    for (const [name, bis, gef] of teile) { if (gef != null) h -= gef * (bis - vor) * L; else if (name.startsWith('Förder')) h = -0.5; hoehen.push([bis, h]); vor = bis; }
    const D = dicht([...L0, L0[0]], 0.5).slice(0, -1), Ld = laenge([...D, D[0]]); let s = 0;
    const P = D.map((p, i) => { if (i) s += Math.hypot(p[0] - D[i - 1][0], p[1] - D[i - 1][1]); const a = s / Ld; let j = 1; while (j < hoehen.length - 1 && hoehen[j][0] < a) j++; const [a0, h0] = hoehen[j - 1], [a1, h1] = hoehen[j]; return [p[0], p[1], h0 + (h1 - h0) * (a - a0) / Math.max(1e-9, a1 - a0)]; });
    const e = fertig('sturmbucht', 'Sturmbucht', { art: 'strom', ort: 'sturmbucht', station: 'rafting-station', einheiten: 30, einheit: 'Rundboot', bootLaenge: 2.6, drehtFrei: true, aussen: true },
      P, teile.map(([name, bis, gef, tempo]) => ({ art: gef == null ? (name.startsWith('Förder') ? 'band' : 'station') : 'strom', anteil: bis, tempo: r2(gef == null ? tempo : k * Math.sqrt(gef)), gefaelle: gef ?? undefined, name })),
      [[0, 'Abfahrt aus dem Bootshaus, ruhiger Hafenkanal.'], [0.17, 'Piraten auf den Dächern greifen mit Wasserkanonen aus Requisitenholz und Kanonenrauch an. Gäste am Rand spritzen per Knopfdruck mit.'], [0.36, 'Strudel: Das Boot dreht sich im Kreis.'], [0.45, 'Stromschnellen zwischen den Hauswänden.'], [0.62, 'Sturm mit Blitz, Donner und Wellen.'], [0.78, 'Rückkehr in den Hafen.'], [0.92, 'Bootshaus. Am Ausgang stehen die Trockner.']]);
    log(`  Kanal ${e.laenge} m (Auftrag 192), Anteil der Punkte auf Wasserfeldern ${wasserAnteil(e.punkte)}, Strömung ${e.abschnitte.filter((a) => a.art === 'strom').map((a) => a.tempo).join(' / ')} m/s, Gefälle zusammen ${r2(-0.5 - Math.min(...e.punkte.map((p) => p[2])))} m`);
  }

  // ── Hafenrundfahrt: vom Anleger am Kontorhaus über das Hafenbecken in den Kanal West, dort wenden und zurück (Rechtsverkehr). ──
  {
    const kanal = PARK.wasser.find((w) => w.name === 'Kanal West').linie.map((p) => [p[0], p[1], -0.5]), kl = laenge(kanal);
    const hin = versetzt(runden(kanal, 2), 1.4), her = versetzt(runden([...kanal].reverse(), 2), 1.4), n = kanal.length;
    const becken = (L) => runden(L.map((p) => [p[0], p[1], -0.5]), 2);
    // Wendebecken am Nordende des Kanals: kleiner Bogen von der rechten auf die linke Seite
    const e0 = kanal[n - 1], v0 = kanal[n - 2], dl = Math.hypot(e0[0] - v0[0], e0[1] - v0[1]), dx = (e0[0] - v0[0]) / dl, dy = (e0[1] - v0[1]) / dl;
    const wende = [[e0[0] + dx * 1.5 - dy * 1.2, e0[1] + dy * 1.5 + dx * 1.2, -0.5], [e0[0] + dx * 2.4, e0[1] + dy * 2.4, -0.5], [e0[0] + dx * 1.5 + dy * 1.2, e0[1] + dy * 1.5 - dx * 1.2, -0.5]];
    const teile = [becken([[255, 238], [246, 240], [236, 243], [222, 246], [211, 256], [206, 264]]), hin, wende, her, becken([[206.5, 270], [214, 277], [228, 280], [244, 276], [256, 262], [259, 248], [257, 241]])];
    const P = [], marken = [];
    for (const t of teile) { P.push(...t); marken.push(laenge(dicht(P))); }
    const e = fertig('hafenrundfahrt', 'Hafenrundfahrt', { art: 'motor', ort: 'hafenrundfahrt', station: 'kontorhaus', einheit: 'Barkasse', bootLaenge: 9, halt: 90, aussen: true, kanal: r2(2 * kl) },
      P, [{ art: 'fahrt', bis: marken[0], tempo: 1.1, name: 'Über das Hafenbecken' }, { art: 'fahrt', bis: marken[1] - 4, tempo: 1.1, name: 'Kanal West, Richtung Norden' }, { art: 'fahrt', bis: marken[2] + 4, tempo: 0.4, name: 'Wenden im Kanalende' }, { art: 'fahrt', bis: marken[3], tempo: 1.1, name: 'Kanal West, zurück' }, { art: 'station', bis: marken[4], tempo: 0.9, name: 'Zurück zum Anleger am Kontorhaus' }],
      [[0.03, 'Ablegen am Kontorhaus, gemütliche Fahrt unter Brücken und Wäscheleinen.'], [0.16, 'Werft mit Kalfaterern.'], [0.28, 'Fischmarkt am Ufer.'], [0.4, 'Seemannsbraut am Fenster.'], [0.55, 'Kartograf im Turmzimmer.'], [0.7, 'Walbeobachter.'], [0.9, 'Heimkehr mit Kapelle.']]);
    log(`  davon Kanal ${e.kanal} m (Auftrag 319), Anteil auf Wasserfeldern ${wasserAnteil(e.punkte)}`);
  }

  // ── Schmugglergrotte: Ring im Felsmassiv, Umriss des Gebäudes auf 72 % verkleinert. ───────────────────────────────────
  {
    const U = O.schmugglergrotte.umriss, mx = U.reduce((s, p) => s + p[0], 0) / U.length, my = U.reduce((s, p) => s + p[1], 0) / U.length;
    const ring = runden(U.map((p) => [mx + (p[0] - mx) * 0.72, my + (p[1] - my) * 0.72, 0.3]), 3, true), tuer = O.schmugglergrotte.tuer.map((v) => (v + 0.5) * F);
    const e = fertig('schmugglergrotte', 'Die Schmugglergrotte', { art: 'strom', ort: 'schmugglergrotte', station: 'schmugglergrotte', einheit: 'Boot', bootLaenge: 4.5, halt: 25, aussen: false },
      ab(ring, tuer), [{ art: 'strom', anteil: 0.93, tempo: 0.6, name: 'Fahrt durch die Grotte' }, { art: 'station', anteil: 1, tempo: 0.3, name: 'Steg: Aus- und Einstieg' }],
      [[0.02, 'Nachtabfahrt vom Steg, Laterne am Bug, Nebel.'], [0.14, 'Ein versteckter Felsspalt öffnet sich.'], [0.28, 'Lager voller Fässer, Kisten und singender Schmuggler.'], [0.42, 'Kartenspiel mit Streit, eine Figur verrät den Weg zum Schatz.'], [0.56, 'Der Zoll dringt ein, die Lampen gehen aus, Schatten jagen über die Wände.'], [0.7, 'Showdown in der großen Höhle: Schiff gegen Zollboot, Licht, Ton, Wasserfontänen.'], [0.86, 'Ruhige Ausfahrt vorbei am versteckten Schatz.']]);
    const draussen = e.punkte.filter((p) => !inVieleck(p[0], p[1], U)).length;
    log(`  Punkte außerhalb des Gebäudes: ${draussen}`);
  }

  // ── Themenfahrten in Pyramide und Halle: abgerundetes Rechteck im Raum aus PARK.innen. ────────────────────────────────
  const raum = (teil) => { const r = PARK.innen.find((i) => i.name.includes(teil)); return { x0: r.at[0] - r.b / 2, x1: r.at[0] + r.b / 2, y0: r.at[1] - r.t / 2, y1: r.at[1] + r.t / 2 }; };
  const schleife = (q, rand, h) => runden([[q.x0 + rand, q.y0 + rand, h], [q.x1 - rand, q.y0 + rand, h], [q.x1 - rand, q.y1 - rand, h], [q.x0 + rand, q.y1 - rand, h]], 3, true);
  {
    const q = raum('Grabkammern');
    const e = fertig('pyramide-grabkammern', 'Pyramide: Grabkammern', { art: 'kette', ort: 'pyramide', station: 'pyramide', einheit: 'Wagen', bootLaenge: 6, halt: 30, aussen: false },
      ab(schleife(q, 2.5, 0.3), [q.x0 + 2.5, (q.y0 + q.y1) / 2]), [{ art: 'fahrt', anteil: 0.93, tempo: 0.7, name: 'Fahrt durch die Grabkammern' }, { art: 'station', anteil: 1, tempo: 0.35, name: 'Bahnsteig' }],
      [[0.03, 'Fackelgang mit Hieroglyphen, die sich langsam bewegen.'], [0.16, 'Kammer der Handwerker, Figuren bauen das Grab.'], [0.3, 'Halle der Waage, eine Feder gegen ein Herz.'], [0.44, 'Schatzkammer, Gold flammt im Licht auf.'], [0.58, 'Der Wächter erwacht, der Boden scheint zu kippen.'], [0.72, 'Flucht durch Sand, der von der Decke rieselt.'], [0.86, 'Sonnenaufgang als versöhnliches Ende.']]);
    log(`  im Raum ${r2(q.x1 - q.x0)} × ${r2(q.y1 - q.y0)} m`);
  }
  {
    const q = raum('Nordlicht');
    const e = fertig('nordlicht', 'Die Legende des Nordlichts', { art: 'kette', ort: 'polarhalle', station: 'polarhalle', einheit: 'Schlitten', bootLaenge: 6, halt: 30, aussen: false },
      ab(schleife(q, 3, 0.3), [q.x0 + 3, (q.y0 + q.y1) / 2]), [{ art: 'fahrt', anteil: 0.93, tempo: 0.7, name: 'Fahrt durch die Legende' }, { art: 'station', anteil: 1, tempo: 0.35, name: 'Bahnsteig' }],
      [[0.04, 'Dorf im Schnee.'], [0.2, 'Die Großmutter erzählt am Feuer.'], [0.36, 'Der Fuchs schlägt Funken aus dem Schnee.'], [0.52, 'Reiter am Himmel.'], [0.68, 'Forscher erklären die Sonne.'], [0.84, 'Gemeinsames Finale unter dem Licht.']]);
    log(`  im Raum ${r2(q.x1 - q.x0)} × ${r2(q.y1 - q.y0)} m`);
  }

  // ── Wildwasserbahn der Pyramide: Kanal im Obergeschoss, senkrechter Bootslift, Sturz über die Südfassade in den See. ──
  {
    const U = O.pyramide.umriss, xs = U.map((p) => p[0]), ys = U.map((p) => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, halb = (Math.max(...ys) - Math.min(...ys)) / 2, H = O.pyramide.hoehe;
    const ySued = Math.max(...ys), oben = 28, og = 6, yAus = my + halb * (1 - oben / H); // Austritt aus der Fassade auf 28 m
    const lx = mx + 2.4, ly = my + 2; // Schacht des Bootslifts neben dem Herz der Pyramide
    // Sturz: Gerade auf der Fassade, dann ein Bogen in den See (Radius 16 m statt Knick, sonst über 4,5 g). wx: Weg waagerecht ab dem Austritt
    const wasser = -0.4, tief = oben - 0.4 - wasser, nei = Math.atan2(tief, ySued - yAus), R16 = 16, tang = R16 * Math.tan(nei / 2), fuss = ySued, auslauf = fuss + 23.5;
    const sturz = []; for (let i = 0; i <= 40; i++) { const d = (Math.hypot(tief, ySued - yAus) - tang) * i / 40; sturz.push([lx, yAus + d * Math.cos(nei), oben - 0.4 - d * Math.sin(nei)]); }
    for (let i = 1; i <= 40; i++) { const w = nei * (1 - i / 40); sturz.push([lx, fuss + tang - R16 * Math.sin(w), wasser + R16 * (1 - Math.cos(w))]); }
    const eintauchen = sturz.findIndex((p) => p[2] < 0.6 && p[1] > fuss - 2), rutsche = sturz.slice(0, eintauchen + 1);
    const teil = [
      runden([[449, 207, og], [462, 207, og], [472, 205, og], [474, 196, og], [470, 190, og], [lx, ly, og]], 2), // Kanal im Obergeschoss bis in den Liftkorb
      [[lx, ly, og], [lx, ly, oben]], // senkrechter Bootslift
      [[lx, ly, oben], [lx, yAus - 3, oben], [lx, yAus, oben - 0.4]], // kurzer Blick über den Park
      rutsche, // Sturz über die Fassade
      [...sturz.slice(eintauchen), [lx, auslauf, wasser]], // Eintauchen und Wasserbremse im See
      runden([[lx, auslauf, wasser], [lx - 1, auslauf + 2, wasser], [lx - 5, auslauf + 1.5, wasser], [lx - 10, auslauf - 4, wasser], [446, ySued + 12, wasser], [447, ySued + 5, wasser], [447, ySued, wasser]], 2), // Bogen durch den See zurück zur Pyramide
      runden([[447, ySued, wasser], [447, ySued - 3, 0], [447, 209.5, og], [449, 207, og]], 1), // Förderband hinauf ins Obergeschoss
    ];
    const P = []; const marken = [];
    for (const t of teil) { const d = dicht(t); if (P.length) d.shift(); P.push(...d); marken.push(laenge(P)); }
    const e = fertig('pyramide-wildwasser', 'Pyramide: Wildwasserbahn', { art: 'strom', ort: 'pyramide', station: 'pyramide', einheit: 'Boot', bootLaenge: 5.5, halt: 20, aussen: true, lift: [r2(lx), r2(ly), og, oben], see: [r2(lx), r2(ySued + 8)] },
      P.slice(0, -1), [
        { art: 'strom', bis: marken[0] - 3, tempo: 1.2, name: 'Grabkanal, dunkle Fahrt' }, { art: 'station', bis: marken[0], tempo: 0.8, halt: 2, name: 'Einfahrt in den Liftkorb' },
        { art: 'hub', bis: marken[1], tempo: 2.4, halt: 2, name: 'Senkrechter Bootslift in die Spitze' }, { art: 'strom', bis: marken[2], tempo: 1.5, name: 'Kurzer Blick über den Park' },
        { art: 'sturz', bis: marken[3], reibung: 0.08, luft: 0.004, name: 'Sturz über die Außenfassade' }, { art: 'auslauf', bis: marken[4], tempo: 1.5, ab: 13, name: 'Eintauchen in den See' },
        { art: 'strom', bis: marken[5], tempo: 1.2, name: 'Bogen durch den See' }, { art: 'band', bis: marken[6] - 1, tempo: 1, name: 'Förderband ins Obergeschoss' }, { art: 'station', bis: marken[6], tempo: 0.6, name: 'Einstieg im Grabkanal' }],
      [[0, 'Einstieg im Grabkanal.'], [0.04, 'Dunkle Fahrt durch den Kanal.'], [marken[0], 'Der Bootslift hebt senkrecht in die Spitze der Pyramide.'], [marken[1], 'Kurzer Blick über den Park.'], [marken[2], 'Sturz über die Außenfassade in den See. Der ganze Dschungel sieht zu.'], [marken[4], 'Ruhige Rückfahrt über den See.']].map(([a, t]) => [a < 1 ? a : a / marken[6], t]));
    const imSee = e.punkte.filter((p) => p[1] > ySued + 1).filter((p) => feld(p[0], p[1]) === 'W').length, see = e.punkte.filter((p) => p[1] > ySued + 1).length;
    log(`  Lift ${oben - og} m senkrecht, Sturz ${oben} m über die Südfassade; Punkte im See auf Wasserfeldern ${imSee} von ${see}`);
  }

  // ── Leuchtturm der Winde: Gondel mit 40 Plätzen, dreht beim Aufstieg, 6 Fahrten je Stunde. ────────────────────────────
  {
    const t = O.leuchtturm, c1 = C1['Leuchtturm der Winde'], mx = t.umriss.reduce((s, p) => s + p[0], 0) / t.umriss.length, my = t.umriss.reduce((s, p) => s + p[1], 0) / t.umriss.length;
    aus.leuchtturm = { name: 'Leuchtturm der Winde', tabelle: 'Leuchtturm der Winde', art: 'turm', ort: 'leuchtturm', station: 'leuchtturm', plaetze: c1.plaetze, takt: c1.takt, proStunde: c1.proStunde, groesse: c1.groesse, einheiten: 1, einheit: 'Gondel', aussen: true,
      mitte: [r2(mx), r2(my)], turmHoehe: t.hoehe, unten: 3, oben: 58, radius: 4.5,
      // Ablauf einer Fahrt in Sekunden (zusammen 600): Einstieg, Aufstieg mit Drehung, oben eine volle Drehung, Abstieg, Ausstieg
      ablauf: [{ art: 'einstieg', dauer: 150, name: 'Einstieg, Kapitän Sturmwind begrüßt per Sprachrohr' }, { art: 'auf', dauer: 80, drehung: 540, name: 'Aufstieg, die Gondel dreht sich' }, { art: 'oben', dauer: 140, drehung: 360, name: 'Oben: volle Drehung mit Blick über alle Welten' }, { art: 'ab', dauer: 80, drehung: 540, name: 'Abstieg' }, { art: 'ausstieg', dauer: 150, name: 'Ausstieg' }],
      szenen: [[0, 'Kapitän Sturmwind begrüßt per Sprachrohr.'], [150, 'Aufstieg: Er erzählt von einem Sturm. Wind und Nebel.'], [230, 'Oben: volle Drehung mit Blick über alle Welten.'], [370, 'Abstieg. Nachts zieht der Lichtkegel über den Park.']] };
    const L = aus.leuchtturm, M = { tempo: 0, hoch: 0, tief: 9 }; L.umlauf = L.ablauf.reduce((s, a) => s + a.dauer, 0);
    for (let s = 0; s <= L.umlauf; s++) { const p = turmzustand(L, s); M.tempo = Math.max(M.tempo, p.tempo); M.hoch = Math.max(M.hoch, p.g.vertikal); M.tief = Math.min(M.tief, p.g.vertikal); }
    L.mess = { laenge: 2 * (L.oben - L.unten), fahrzeit: L.umlauf, tempoKmh: r2(M.tempo * 3.6), gHoch: r2(M.hoch), gTief: r2(M.tief), gQuer: 0 };
    log(`leuchtturm: Mitte ${aus.leuchtturm.mitte.join('/')}, Gondel von ${aus.leuchtturm.unten} auf ${aus.leuchtturm.oben} m im ${t.hoehe} m hohen Turm, Ablauf ${aus.leuchtturm.ablauf.reduce((s, a) => s + a.dauer, 0)} s`);
  }
  return aus;
}
