// Park-Simulation, Modul netze: alle Annahmen des Moduls an einer Stelle.
// Was in PARK steht (72 Stunden, 4 Stunden, 13 Grad, 15 Techniker, Zimmer, Flächen, Linien), liest bau.js von dort.
// Hier steht nur, was Auftrag und Detailbuch im Fließtext nennen oder offen lassen (Liste in docs/park/sim-netze.md).

export const W = {
  // Zeiten aus dem Fließtext (Auftrag Kapitel 10 und 13, Detailbuch I)
  genAnlauf: 15 / 60,          // Generator startet in 15 Sekunden (in Minuten)
  abgleich: 15,                // Zweitsystem: Abgleich alle 15 Minuten
  uebernahme: 4,               // Übernahme in 4 Minuten
  bruchDauer: 90,              // Rohrbruch: Reparatur in 90 Minuten
  stoerDauer: 120, stoerMax: 40320,   // Störung von außen (Netz, Leitung zum Zweitsystem), wenn der Auslöser keine Dauer nennt; höchstens 28 Tage
  anlieferung: 300,            // Anlieferung um 5:00 Uhr: Dann kommt auch bestellter Kraftstoff
  offenVon: 540, offenBis: 1200,   // Öffnung 9 bis 20 Uhr
  tagVon: 390, tagBis: 1320,       // Techniker tagsüber: 6:30 (Frühschicht) bis 22:00 (Ende Spätschicht)
  nachtTechniker: 1,
  gruppen: ['Achterbahnen', 'Wasser', 'Gebäude und Energie', 'IT und Steuerung'],
  gruppenStaerke: [5, 3, 4, 3],    // Annahme: Aufteilung der Techniker aus Detailbuch H auf die vier Gruppen
  kanalBreite: 6, kanalTiefe: 2,   // Auftrag Kapitel 5

  // Strom
  trafoKw: 10000,              // zwei Trafos zu 5.000 kVA
  speiseDoppelt: true,         // Speiseleitung Energiezentrale–Ring: zwei Kabel in einer Trasse
  genKw: 2000,                 // je Generator; einer trägt die Pflichtlast allein
  pflichtKw: 1700,             // Auslegung Notstrom: Zentrale, Medizin, Notlicht, Hotels, Kälte (Frostnacht mit Spitzenkessel)
  spez: 0.27,                  // Liter Kraftstoff je kWh
  genLeerlauf: 18,             // Liter je Stunde und laufendem Generator, ohne Last und zusätzlich zur Last
  notlichtStunden: 3,          // Batterie der Sicherheitsbeleuchtung
  ladenProStunde: 0.25,        // Batterien laden mit einem Viertel ihrer Kapazität je Stunde
  pflichtStufe: 4,             // Vorrang 1 bis 4 hängt am Notstrom
  restStufe: 6,                // Casual schaltet bei Notstrom höchstens bis Stufe 6 zu (keine Bahnen, keine Ladepunkte)
  tankAuto: 0.95,              // Casual bestellt Kraftstoff nach, sobald weniger im Tank ist
  reserveStunden: 24,          // Casual hält auch nach 72 Stunden immer einen Tag Kraftstoff für die Pflichtlast zurück
  pvKwJeM2: 0.2, pvDach: 0.6, pvParkplatz: 0.2,   // Belegung: 60 % der Dächer, Solardächer über 20 % der Parkplatzfläche
  pvSpitze: 0.5,               // Februar, klarer Mittag: Anteil der Nennleistung
  sonneAuf: 455, sonneUnter: 1070,   // Februar im Rhein-Main-Gebiet: 7:35 bis 17:50
  ladeKw: 1200,                // 200 Ladepunkte, Lastmanagement begrenzt die Summe
  gangWm2: 6, gangBreite: 4,   // Licht und Lüftung der Servicegänge
  geschossHoehe: 4.5,
  antriebRuhe: 0.08,           // Anteil der Antriebsleistung im Stillstand (Steuerung, Bremsen)

  // Wetter (Vorgabe Februar, änderbar mit dem Befehl wetter)
  aussen: 3, tagAmp: 4, sonne: 0.5, regen: 1,

  // Kälte und Halle
  kaelteKw: 1100,              // Kälteleistung je Anlage
  cop: 3.5, kaelteHilf: 15,    // Leistungszahl, Hilfsantriebe in kW
  uHalle: 0.25,                // W je m² und Kelvin, Wand und Dach
  hallenLuft: 60000, wrg: 0.7, // Frischluft in m³ je Stunde, Wärmerückgewinnung
  luftWaerme: 0.34,            // Wh je m³ und Kelvin
  betonRho: 2400, betonC: 0.244, bodenDicke: 0.1, wandDicke: 0.05,   // wirksame Speichermasse
  hallenGaeste: 1800, gastKw: 0.1, hallenLichtKw: 220, antriebWaerme: 0.3,
  hallenWarteKw: 58,           // beheizte Wartebereiche in der Halle (1.200 m², 19 Grad)
  hallenHeizKw: 300,
  kleinKaelte: { 'innen-eisbar': 45, 'unterkunft-eishoehle': 4, 'tor-eis': 25 },   // kW Kälte
  warmAb: 1,                   // Meldung, wenn die Halle mehr als 1 Kelvin über Soll liegt

  // Wärme
  hotelUa: 1.2,                // W je m² Geschossfläche und Kelvin
  wwKw: 0.4,                   // Warmwasser je Zimmer
  warteUa: 4,                  // W je m² und Kelvin, offene Wartebereiche
  speicherKwh: 2000, speicherKw: 600, kesselKw: 1300,   // Pufferspeicher und elektrischer Spitzenkessel in der Kältezentrale

  // Wasserkreislauf
  pumpenSoll: 2, pumpeM3h: 450, pumpeKw: 90,   // drei Pumpen stehen in ANLAGEN, zwei laufen, eine ist Reserve
  druckBar: 2.5, leckM3h: 150, leckRuhe: 0.3, raftingBreite: 4, raftingTiefe: 1, wildwasserM3: 500,
  zisterneM3: 600, nachspeisM3h: 200, verlustTag: 1.5, verlustNacht: 0.3,   // m³ je Stunde durch Verdunstung und Spritzwasser
  trueEintragTag: 0.9, trueEintragNacht: 0.1, trueAbbau: 3,                 // NTU je Stunde, Abbau je Stunde bei voller Umwälzung
  chlorZiel: 0.5, chlorZehrung: 0.5, phMit: 7.3, phOhne: 7.9, phTempo: 0.5,
  fahrFluss: 0.5, fahrPegel: 0.9,                                           // Wasserfahrten brauchen halbe Umwälzung und 90 % Pegel
  saugAus: 0.5, saugAn: 0.6,   // Trockenlaufschutz: Die Pumpen saugen in halber Tiefe an, unter 50 % Pegel schalten sie ab, ab 60 % wieder ein
  trinkM3h: 80,                // Hausanschluss Trinkwasser

  // Daten
  serverKw: 45, serverKuehlKw: 15, zentraleKw: 30,
  serverTemp: 22, serverHeiz: 0.35, serverAus: 38,   // Grad, Kelvin je Minute ohne Kühlung, Abschalttemperatur
  loeschSperre: 30, loeschVonHand: 60,   // Minuten Raumsperre nach Auslösen der Gaslöschanlage; ist sie defekt, löscht das Notfallteam von Hand
  wlanSprung: 12,              // Meter: Wegenden, die so nah beieinander liegen, verbindet ein Kabel über den Platz

  // Wartung
  hinweis: 0.6, warnung: 0.85, autoWartung: 0.45, autoUhr: 390,   // Casual: Die Technik plant um 6:30 Uhr
  streuung: 0.25,              // Verschleiß je Bauteil um ±25 % verschieden (aus dem Seed)
  schnittDauer: 120,           // Kabelschnitt flicken
  akteMax: 30,
};

// Kraftstoff in Litern je Stunde: abgegebene Leistung und Grundverbrauch der laufenden Generatoren
export const literJeStunde = (kw, laufend) => kw * W.spez + laufend * W.genLeerlauf;

const prof = (grund, ...stufen) => {
  const a = new Array(48).fill(grund);
  for (const [von, bis, f] of stufen) for (let i = von * 2; i < bis * 2; i++) a[i] = f;
  return a;
};
// Lastgang je halbe Stunde (Anteil der Anschlussleistung)
export const PROFIL = {
  immer: prof(1),
  park: prof(0.1, [7, 9, 0.4], [9, 20, 1], [20, 22, 0.3]),
  gastro: prof(0.15, [7, 11, 0.5], [11, 14, 1], [14, 18, 0.7], [18, 22, 0.9]),
  hotel: prof(0.5, [6, 9, 0.9], [9, 17, 0.6], [17, 23, 1]),
  betrieb: prof(0.3, [6.5, 22, 1]),
  nacht: prof(0.4, [7, 17.5, 0], [17.5, 20, 1]),
  laden: prof(0, [9, 11, 0.5], [11, 16, 1], [16, 20, 0.4]),
  depot: prof(0.3, [0, 6, 1], [22, 24, 1]),
};

// Vorrang beim Lastabwurf: 1 fällt zuletzt
export const VORRANG = ['', 'Zentrale, Server, Notlicht', 'Medizin', 'Kälte', 'Hotels', 'Wasser, Lager, Technik', 'Gastronomie, Shops, Service', 'Fahrgeschäfte', 'Ladepunkte'];

// Je Art eines Ortes: Vorrang, Watt je m², Lastgang, Netze, Trinkwasser in m³ je Stunde und m²
export const ART = {
  attraktion: { v: 7, wm2: 25, p: 'park', n: 'strom daten wlan' },
  hotel: { v: 4, wm2: 12, p: 'hotel', n: 'strom daten wlan trinkwasser waerme', geschosse: 1 },
  betrieb: { v: 6, wm2: 60, p: 'betrieb', n: 'strom daten trinkwasser' },
  eingang: { v: 6, wm2: 40, p: 'park', n: 'strom daten wlan' },
  service: { v: 6, wm2: 30, p: 'park', n: 'strom daten wlan trinkwasser' },
  shop: { v: 6, wm2: 40, p: 'park', n: 'strom daten wlan' },
  gastro: { v: 6, wm2: 250, p: 'gastro', n: 'strom daten wlan trinkwasser' },
  kulisse: { v: 6, wm2: 20, p: 'park', n: 'strom daten wlan' },
  wc: { v: 6, wm2: 20, p: 'park', n: 'strom daten trinkwasser' },
  wasser: { v: 6, wm2: 5, p: 'park', n: 'strom daten wlan wasser' },
  platz: { v: 6, wm2: 5, p: 'nacht', n: 'strom daten wlan' },
  parken: { v: 8, wm2: 0.5, p: 'nacht', n: 'strom daten' },
  raum: { v: 5, wm2: 15, p: 'immer', n: 'strom daten' },
  unterkunft: { v: 4, kw: 3, tw: 0.03, p: 'hotel', n: 'strom daten trinkwasser' },
  technik: { v: 5, p: 'immer', n: 'strom daten' },
};

// Abweichungen einzelner Verbraucher von ihrer Art
export const EIGEN = {
  'medizin-1': { v: 2, wm2: 60, p: 'immer' },
  'medizin-2': { v: 2, wm2: 60, p: 'immer' },
  sanitaet: { v: 2, wm2: 40, p: 'immer' },
  heli: { v: 2, kw: 5, p: 'immer', n: 'strom daten' },
  zentrale: { geschosse: 1 },
  energie: { v: 5, wm2: 150 },
  'warte-dive': { n: 'strom daten wlan trinkwasser waerme' },
  'warte-mlc': { n: 'strom daten wlan trinkwasser waerme' },
  walzwerk: { n: 'strom daten wlan waerme' },
  polarhalle: { n: 'strom daten wlan trinkwasser waerme kaelte' },
  pyramide: { n: 'strom daten wlan trinkwasser wasser' },
  schmugglergrotte: { n: 'strom daten wlan wasser' },
  sturmbucht: { n: 'strom daten wlan wasser' },
  'rafting-station': { n: 'strom daten wlan wasser' },
  hafenrundfahrt: { n: 'strom daten wlan wasser' },
  kontorhaus: { n: 'strom daten wlan wasser' },
  'tor-eis': { n: 'strom daten wlan kaelte' },
  'innen-eisbar': { n: 'strom daten wlan trinkwasser kaelte' },
  'unterkunft-eishoehle': { n: 'strom daten trinkwasser kaelte' },
  'raum-sicherheitszentrale': { v: 1, kw: W.zentraleKw, n: 'strom daten trinkwasser' },
  'raum-serverraum': { v: 1, kw: W.serverKw + W.serverKuehlKw },
  'raum-kaeltezentrale': { v: 3, kw: 0 },
  'raum-wasseraufbereitung': { kw: 20, n: 'strom daten trinkwasser wasser' },
  'raum-zentrallager': { kw: 120 },
  'raum-kart-depot': { v: 8, kw: 80, p: 'depot' },
  'raum-umkleiden': { n: 'strom daten trinkwasser' },
};

// Trinkwasser in m³ je Stunde zur Spitze je m² (Hotels: je m² Geschossfläche)
export const TRINK = { gastro: 0.004, wc: 0.02, hotel: 0.0005, service: 0.002, betrieb: 0.003, raum: 0.001, attraktion: 0.0002 };

// Fahrgeschäfte (Namen wie in Detailbuch C1): wo der Antrieb hängt, Antriebsleistung in kW, Technikergruppe
export const FAHRT = {
  'Der Sturz der Maschine': { ort: 'giesshalle', kw: 420, g: 0 },
  'Volldampf': { ort: 'turbinenhalle', kw: 900, g: 0 },
  'Leuchtturm der Winde': { ort: 'leuchtturm', kw: 110, g: 0 },
  'Sturmbucht': { ort: 'rafting-station', kw: 60, g: 1, wasser: 1 },
  'Die Schmugglergrotte': { ort: 'schmugglergrotte', kw: 120, g: 1, wasser: 1 },
  'Hafenrundfahrt': { ort: 'kontorhaus', kw: 40, g: 1, wasser: 1 },
  'Die Rache der Inka': { ort: 'inka-station', kw: 380, g: 0 },
  'Familienachterbahn': { ort: 'familien-station', kw: 120, g: 0 },
  'Pyramide: Grabkammern': { ort: 'innen-dark-ride-grabkammern', kw: 90, g: 3 },
  'Pyramide: Wildwasserbahn': { ort: 'pyramide', kw: 260, g: 1, wasser: 1 },
  'Der Dschungel-Schweber': { ort: 'schweber-station', kw: 90, g: 0 },
  'Flug über die Arktis': { ort: 'polarhalle', kw: 450, g: 0, halle: 1 },
  'Durch das Eis': { ort: 'polarhalle', kw: 160, g: 0, halle: 1 },
  'Die Legende des Nordlichts': { ort: 'innen-die-legende-des-nordlichts-dark-ride', kw: 80, g: 3, halle: 1 },
};

// Anlagen mit Sensoren und Akte: Gruppe, Tage Dauerbetrieb bis zum Ausfall ohne Wartung, Wartung in Minuten, Leute.
// akt: wann die Anlage verschleißt. weiter: läuft während der Wartung weiter.
export const ANLAGEN = [
  { id: 'trafo', name: 'Trafostation', g: 2, tage: 300, akt: 'immer', dauer: 120, mann: 2, weiter: 1 },
  { id: 'generator-1', name: 'Notstromgenerator 1', raum: 'Energiezentrale, Generatorraum 1', g: 2, tage: 12, akt: 'gen', nr: 0, dauer: 90, mann: 2 },
  { id: 'generator-2', name: 'Notstromgenerator 2', raum: 'Energiezentrale, Generatorraum 2', g: 2, tage: 12, akt: 'gen', nr: 1, dauer: 90, mann: 2 },
  { id: 'usv', name: 'Batteriepuffer Serverraum', raum: 'Serverraum', g: 2, tage: 120, akt: 'immer', dauer: 60, mann: 1, weiter: 1 },
  { id: 'photovoltaik', name: 'Wechselrichter Photovoltaik', g: 2, tage: 90, akt: 'immer', dauer: 60, mann: 2 },
  { id: 'kaelte-a', name: 'Kälteanlage A', g: 2, tage: 16, akt: 'kaelte', nr: 0, dauer: 120, mann: 2 },
  { id: 'kaelte-b', name: 'Kälteanlage B', g: 2, tage: 16, akt: 'kaelte', nr: 1, dauer: 120, mann: 2 },
  { id: 'kessel', name: 'Spitzenkessel Fernwärme', g: 2, tage: 25, akt: 'kessel', dauer: 60, mann: 1 },
  { id: 'pumpe-1', name: 'Umwälzpumpe 1', g: 1, tage: 14, akt: 'pumpe', nr: 0, dauer: 60, mann: 2 },
  { id: 'pumpe-2', name: 'Umwälzpumpe 2', g: 1, tage: 14, akt: 'pumpe', nr: 1, dauer: 60, mann: 2 },
  { id: 'pumpe-3', name: 'Umwälzpumpe 3 (Reserve)', g: 1, tage: 14, akt: 'pumpe', nr: 2, dauer: 60, mann: 2 },
  { id: 'filter', name: 'Filter der Wasseraufbereitung', g: 1, tage: 5, akt: 'filter', dauer: 30, mann: 1 },
  { id: 'server', name: 'Server im Park', raum: 'Serverraum', g: 3, tage: 60, akt: 'immer', dauer: 45, mann: 1 },
  { id: 'serverkuehlung', name: 'Kühlung Serverraum', raum: 'Serverraum', g: 3, tage: 20, akt: 'immer', dauer: 45, mann: 1 },
  { id: 'gasloeschanlage', name: 'Gaslöschanlage Serverraum', raum: 'Serverraum', g: 3, tage: 200, akt: 'immer', dauer: 30, mann: 1, weiter: 1 },
  { id: 'wlan', name: 'Zentrale des Besucher-WLAN', g: 3, tage: 45, akt: 'immer', dauer: 30, mann: 1 },
];
export const FAHRT_ANLAGE = { tage: 10, dauer: 90, mann: 2 };   // je Fahrgeschäft: zehn Betriebstage zu elf Stunden
export const REPARATUR = 3;                                      // Reparatur nach Ausfall dauert dreimal so lang wie die Wartung

// Netze: Schlüssel, Name, Linie in PARK.leitungen (Anfang des Namens), Stichleitungen entlang der Gänge
export const NETZE = [
  { key: 'strom', name: 'Stromring mit Notstrom', linie: 'Stromring', stiche: 'alle', einheit: 'kW' },
  { key: 'daten', name: 'Betriebsnetz (Datenring)', linie: 'Datenring', stiche: 'alle', einheit: 'Anschlüsse' },
  { key: 'wasser', name: 'Wasserkreislauf (Brauchwasser)', linie: 'Wasserkreislauf', stiche: 'keine', einheit: 'm³/h', farbe: '#43b7ff' },
  { key: 'trinkwasser', name: 'Trinkwasser', linie: null, stiche: 'bedarf', einheit: 'm³/h', farbe: '#9be8ff' },
  { key: 'waerme', name: 'Fernwärme', linie: 'Fernwärme', stiche: 'bedarf', einheit: 'kW' },
  { key: 'kaelte', name: 'Kälte', linie: null, stiche: 'bedarf', einheit: 'kW', farbe: '#7fd4ff' },
  { key: 'wlan', name: 'Besucher-WLAN', linie: null, stiche: 'wege', einheit: 'Anschlüsse', farbe: '#ff8ad8' },
];
