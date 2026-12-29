// Imaginelane (2027-02-01 bis 2027-02-28): der Februar. Was man dort erlebt, steht in der zweiten offenen Welt (js/park/, docs/park/); hier
// steht nur der Weg dorthin: Name, Charter-Ziel, Banner, Kopf des Event-Screens. Eingehängt mit einer eigenen Zeile in js/jahr/index.js (kein
// Ordner, keine Missionen, keine Arena). Diese Datei importiert nichts aus js/park/ oder js/ibiza/: tools/online-sync.mjs lädt das Jahr und
// Ibiza im selben Prozess, und zwei Füllungen der Welt-Laufzeit vertragen sich dort nicht (docs/park/rahmen-entwurf.md, Leitentscheidung).
// Vor dem 1.2.2027 zeigt das Spiel nichts davon: Jeder Haken hier läuft nur im Fenster des Monats (js/jahr/kern.js).
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Beide lesen den Stand der Welt (save.park), ohne sie zu laden. Er kann alles sein: nie besucht, alt, kaputt.
const da = w => plain(w) && (plain(w.einmal) && w.einmal['ankunft-da'] != null || plain(w.ort)); // schon einmal da gewesen?
// Gewonnen wird „Imaginelane“. Nach der Übernahme tauft Christian ihn um: Die Welt setzt dann den Merker eigentuemer-umbenannt (Paket eigentuemer)
const parkname = w => (plain(w) && plain(w.flags) && w.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');

export default {
  name: api => parkname(api.park()), // Titel des Event-Screens (js/jahr/kern.js installMonth)
  // Die Charter-Haunebu landet in der Welt statt auf der Karte (welt: 'park' wählt die Füllung, js/app.js weltArtVon). Der Park ist erfunden;
  // lat/lon sind nur das Ziel des Flugs auf der Karte: ein Acker in Hessen, eine Stunde hinter dem Flughafen.
  charter: (z, api) => [{ id: 'm02-imaginelane', name: parkname(api.park()), lat: 50.62, lon: 9.05, welt: 'park', text: 'Direktflug in den eigenen Freizeitpark. Gratis, sooft ihr wollt. Zurück kommt ihr über „Mehr“ und „Abreisen“.' }],
  kopf: (z, api) => ({ face: 'christian', title: parkname(api.park()), text: da(api.park())
    ? 'Der Park gehört euch, den ganzen Februar. Er läuft weiter, auch wenn keiner von euch hinsieht.'
    : 'Hauptgewinn: ein Freizeitpark. Ein ganzer. Er gehört den Rüthers, den ganzen Februar.' }),
  banner: (z, api) => ({ title: parkname(api.park()), face: 'christian', line: da(api.park()) ? 'Der Park läuft. Christian zählt die Drehkreuze.' : 'Die Charter-Haunebu fliegt in den eigenen Freizeitpark.' }),
};
