// Park-Welt, Paket „hafenstadt“: wer hier lebt. Kapitän Sturmwind (Turm, Steg, Kneipe), die Information Hafen, der Kinderwarteraum, Hafenmeister, Netzflicker, Laternenanzünder,
// Taucherin, der Kater Bootsmann und die Robbe Frau Lüders. Der Kapitän erzählt seinen Sturm in vier Teilen, je Gespräch einen.
import { w, an, SHOW, SHOWAUS, H } from './hilfe.js';
import { KAPITAEN, STEG, LAEUFT } from './show.js';

const LOGBUCH = H('logbuch'), GEWITTER = { wetter: 'gewitter' }, WEITER = { merke: { teil: '+1' } };
const teil = (n, sagt, wahl) => ({ wenn: n ? { merk: { teil: n }, nicht: { merk: { teil: n + 1 } } } : { nicht: { merk: { teil: 1 } } }, sagt, wahl });
const kapitaen = {
  id: KAPITAEN, name: 'Kapitän Sturmwind', zeigName: true, bild: 'park/hafenstadt/sturmwind', versatz: 0, tags: ['personal', 'kapitaen-sturmwind'],
  tag: [
    { von: '05:30', ort: 'park-leuchtturm-og1.ausguck', platz: 'personal', was: 'kapitaen-sturmwind', tut: 'schreibt den Wind ins Logbuch' },
    { von: '09:45', ort: 'park-leuchtturm.einstieg', platz: 'sprachrohr', tut: 'spricht ins Sprachrohr' },
    { von: '12:30', ort: 'park.hafenbecken', platz: 'aussicht', reihe: 1, tut: 'schaut das Wasser streng an' },
    { von: '14:00', ort: 'park-leuchtturm.einstieg', platz: 'sprachrohr', tut: 'spricht ins Sprachrohr' },
    { von: '18:15', ort: 'park.hafenbecken', platz: 'aussicht', reihe: 1, tut: 'prüft den Wind mit dem Finger' },
    { von: '19:50', ort: 'park-hafenkneipe.shanty', platz: 'sitz', tut: 'taut auf' },
    { von: '22:30', ort: 'park-leuchtturm-og1.ausguck', platz: 'personal', was: 'kapitaen-sturmwind', tut: 'hält Nachtwache' },
    { von: '05:30', vorrang: true, wenn: { ereignis: SHOWAUS }, ort: 'park-hafenkneipe.shanty', platz: 'sitz', tut: 'schaut beleidigt aus dem Fenster' },
    { von: '05:30', vorrang: true, wenn: { ereignis: H('akt-finale') }, ort: 'park.leuchtturm', at: [STEG], tut: 'verbeugt sich', als: { bewegt: 'winkt' } },
    { von: '05:30', vorrang: true, wenn: { ereignis: [H('einlass'), SHOW] }, ort: 'park.leuchtturm', at: [STEG], tut: 'ruft den Sturm', als: { bewegt: 'jubelt' } },
  ],
  nah: [
    { wenn: { ereignis: H('einlass') }, r: 7, einmal: 'tag', sagt: 'Noch schläft er, der Sturm. Das machen wir gleich anders.' },
    { wenn: { wetter: 'gewitter' }, r: 5, einmal: 'tag', sagt: 'Den da oben hab ich nicht gerufen!' },
    { wenn: { tut: 'spricht ins Sprachrohr' }, r: 5, einmal: 'tag', sagt: 'Festhalten! Alle Mann! Auch die Frauen!' },
    { r: 4, einmal: 'tag', sagt: ['Moin. Wind aus Nordwest.', 'Moin. Das Wasser war heute schon hier.', 'Moin. Mütze festhalten.'] },
  ],
  rede: [
    { wenn: { ereignis: SHOWAUS }, sagt: 'Zwanzig Jahre ruf ich den Sturm. Einmal kommt er von allein, und dann heißt es: Schutzbereich! Ich hab ihm nichts getan!', wahl: [
      { text: 'Morgen wieder, Käpt’n.', sagt: 'Morgen. Er weiß, wo ich stehe.', wirkung: { laune: 2, merke: { trost: 1 } } }, { text: 'Ist er denn gut?', sagt: 'Er schaut lange hinaus. „Technisch sauber. Aber kein Gefühl.“', wirkung: { laune: 3 } }] },
    { wenn: LAEUFT, sagt: 'JETZT NICHT! ICH RUFE!', wahl: [{ text: 'Zusehen', tun: { aktivitaet: H('zuschauen') } }, { text: 'Weitergehen' }] },
    { wenn: { ereignis: H('einlass') }, sagt: 'Halb acht geht mein Turm aus. Ganz aus. Dann braucht der Sturm eine laute Stimme. Eine reicht nicht. Stellt euch ans Wasser.', wahl: [
      { text: 'Wir stehen vorn.', wirkung: { warte: { bis: '19:30' }, flag: { 'ziel-ort': 'park.hafenbecken' } }, sagt: 'Mutig. Oder ihr habt Wechselkleidung.' }, { text: 'Was, wenn keiner ruft?', sagt: 'Dann kommt er trotzdem. Er steht im Dienstplan. Aber er kommt beleidigt.' }] },
    { wenn: { merk: { gerufen: 1 }, nicht: { merk: { gelobt: 1 } } }, sagt: 'Ihr wart das. Mit dem Rufen. Ich erkenne jede Stimme wieder. Eure hat gewackelt, aber sie kam an.', wirkung: { merke: { gelobt: 1 }, laune: 5, ruf: { personal: 2 } } },
    { wenn: { flag: { [LOGBUCH]: 7 }, nicht: { merk: { dank: 1 } } }, sagt: 'Mein Logbuch! Alle fünf Seiten! Da steht drin, wo ich die Suppe hingestellt habe, damals! Kommt mit, ihr dürft nach oben. Da oben war noch keiner, der zahlt.', wahl: [
      { text: 'In den Lampenraum', wirkung: { merke: { dank: 1 }, laune: 6, versetze: 'park-leuchtturm-og1.ausguck', tagebuch: 'Der Kapitän hat uns in den Lampenraum mitgenommen.' }, sagt: 'Zweihundertelf Stufen. Er zählt sie laut mit. Er zählt sich nie.' },
      { text: 'Später', sagt: 'Der Turm läuft nicht weg. Er dreht sich nur.' }] },
    { wenn: { merk: { dank: 1 }, nicht: { zeit: ['09:45', '18:00'] } }, sagt: 'Ihr schon wieder. Soll ich euch hochnehmen?', wahl: [{ text: 'Hoch in den Lampenraum', wirkung: { versetze: 'park-leuchtturm-og1.ausguck' }, sagt: 'Zweihundertelf Stufen. Sie sind nicht weniger geworden.' }, { text: 'Heute nicht' }] },
    teil(0, 'Moin. Ihr wollt hoch? Dann hört zu. Wer mit diesem Turm fährt, fährt durch meinen Sturm. Er fing an wie jeder Sturm: Ich hatte gerade Suppe.', [
      { text: 'Was für Suppe?', sagt: 'Die richtige Frage. Erbsen. Mit Einlage. Ich stell sie ab, schau hoch, und der Himmel hat die Farbe der Suppe.', wirkung: w(WEITER, { laune: 4 }) }, { text: 'Und dann?', sagt: 'Dann war die Suppe weg. Das Nächste erzähl ich, wenn ihr wiederkommt. So bleibt man in Erinnerung.', wirkung: w(WEITER, { laune: 2 }) }] ),
    teil(1, 'Wo war ich. Suppe weg. Die Wellen so hoch wie das Kontorhaus, und an Bord nur ich, eine Laterne und dieser Kater. Er hat mich angeschaut. Ich wusste: Einer muss jetzt das Ruder nehmen.', [
      { text: 'Der Kater?', sagt: 'Natürlich der Kater. Ich musste die Laterne halten.', wirkung: w(WEITER, { laune: 6 }) }, { text: 'Sie natürlich!', sagt: 'Nett, dass ihr das denkt. Der Kater erzählt es übrigens auch so.', wirkung: w(WEITER, { laune: 3 }) }] ),
    teil(2, 'Dritte Nacht. Kein Land, kein Stern. Da seh ich ein Licht. Klein. Es blinkt. Ich denk: ein Leuchtturm! Was macht man da?', [
      { text: 'Hinfahren!', sagt: 'Genau. Es war ein Mann mit einer Taschenlampe. Auf einem Floß. Er dachte, wir sind der Leuchtturm.', wirkung: w(WEITER, { laune: 6 }) }, { text: 'Zurückblinken.', sagt: 'Ha! Hab ich. Er hat auch geblinkt. Wir haben die ganze Nacht geblinkt. Morgens standen wir zwei Meter auseinander.', wirkung: w(WEITER, { laune: 7 }) }] ),
    teil(3, 'Das Ende wollt ihr? Am vierten Morgen: Windstille. Ich geh an Land, dreh mich um, und mein Schiff fährt ohne mich weiter. Voll beleuchtet. Seitdem ruf ich es. Jeden Abend, halb acht.', [
      { text: 'Und kommt es?', sagt: 'Jeden Abend. Über die Dächer. Schaut hin. Der Kater steht am Ruder.', wirkung: w(WEITER, { laune: 8, sammle: { [H('entdeckungen')]: H('e-sturm') }, tagebuch: 'Kapitän Sturmwind hat seinen Sturm zu Ende erzählt. Der Kater war Steuermann.' }) }] ),
    { sagt: k => (k.l.wind?.kraft > 0.5 ? 'Der Wind ist gut heute. Er hat Haltung.' : 'Flaute. Der Wind hat frei, oder er sammelt sich.'), wahl: [
      { text: 'Erzähl das mit dem Licht noch mal.', sagt: 'Zwei Meter! Die ganze Nacht! Er hieß Erwin.', wirkung: { laune: 3 } },
      { text: 'Christian fragt nach der Miete', wenn: { team: 'christian' }, sagt: k => (k.s.flags['eigentuemer-umbenannt'] ? 'Du willst Miete für den Turm? Junge, ich hab den Turm MITGEBRACHT.' : 'Miete? Der Turm zahlt mir Miete. Ich rede mit ihm.'), wirkung: { laune: 4 } },
      { text: 'Mütze antippen und gehen', sagt: 'Er tippt zurück. Zwei Finger. Das bekommt nicht jeder.' }] },
  ],
  plausch: [['Kommt der Wind heute noch?', 'Der war schon da. Ihr habt ihn verpasst.']],
};
export const figuren = [kapitaen];
