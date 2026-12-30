// Park-Welt, Paket „hafenstadt“: wer hier lebt. Kapitän Sturmwind (Turm, Steg, Kneipe), die Information Hafen, der Kinderwarteraum, Hafenmeister, Netzflicker, Laternenanzünder,
// Taucherin, der Kater Bootsmann und die Robbe Frau Lüders. Der Kapitän erzählt seinen Sturm in vier Teilen, je Gespräch einen.
import { w, SHOW, SHOWAUS, RAEUM, ZU, MARKT, WINTER, TRACHT, davor, H } from './hilfe.js';
import { KAPITAEN, STEG, LAEUFT } from './show.js';
import { FAHREN } from '../bild/hafenstadt.js';
import { fund } from './funde.js';
import { beginn, RAETSEL } from './schatz.js';
import { schalter } from './winter.js';

const LOGBUCH = H('logbuch'), GEWITTER = { wetter: 'gewitter' }, WEITER = { merke: { teil: '+1' } };
const teil = (n, sagt, wahl) => ({ wenn: n ? { merk: { teil: n }, nicht: { merk: { teil: n + 1 } } } : { nicht: { merk: { teil: 1 } } }, sagt, wahl });
const kapitaen = {
  id: KAPITAEN, name: 'Kapitän Sturmwind', zeigName: true, bild: 'park/hafenstadt/sturmwind', bilder: { winter: 'park/hafenstadt/sturmwind-winter' }, versatz: 0, tags: ['personal', 'kapitaen-sturmwind'], vor: davor(['park', STEG, [181, 212]], ['park', [183, 177], [185, 177]], ['park-leuchtturm', [5, 8], [5, 10]], ['park-leuchtturm-og1', [3, 3], [5, 3]]),
  tag: [
    { von: '05:30', ort: 'park-leuchtturm-og1.ausguck', platz: 'personal', was: 'kapitaen-sturmwind', tut: 'schreibt den Wind ins Logbuch' },
    { von: '09:45', ort: 'park-leuchtturm.einstieg', platz: 'sprachrohr', tut: 'spricht ins Sprachrohr' },
    { von: '12:30', ort: 'park.hafenbecken', platz: 'aussicht', reihe: 1, tut: 'schaut das Wasser streng an' },
    { von: '14:00', ort: 'park-leuchtturm.einstieg', platz: 'sprachrohr', tut: 'spricht ins Sprachrohr' },
    { von: '18:15', ort: 'park.hafenbecken', platz: 'aussicht', reihe: 1, tut: 'prüft den Wind mit dem Finger' },
    { von: '19:50', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', nr: 22 /* am Tisch vor dem Chor */, tut: 'taut auf' },
    { von: '22:30', ort: 'park-leuchtturm-og1.ausguck', platz: 'personal', was: 'kapitaen-sturmwind', tut: 'hält Nachtwache' },
    { von: '05:30', vorrang: true, wenn: { ereignis: SHOWAUS }, ort: 'park-hafenkneipe.gastraum', platz: 'sitz', nr: 22, tut: 'schaut beleidigt aus dem Fenster' },
    { von: '05:30', vorrang: true, wenn: { ereignis: [RAEUM, ZU] }, ort: 'park.leuchtturm', at: [STEG], tut: 'zählt, ob alle von Bord sind' },
    { von: '05:30', vorrang: true, wenn: { ereignis: H('akt-finale') }, ort: 'park.leuchtturm', at: [STEG], tut: 'verbeugt sich', als: { bewegt: 'winkt' } },
    { von: '05:30', vorrang: true, wenn: { alle: [{ ereignis: WINTER }, { ereignis: [H('einlass'), SHOW] }] }, ort: 'park.leuchtturm', at: [STEG], tut: 'ruft den Sturm', als: { bewegt: 'jubelt', ansicht: 'winter' } },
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
    { wenn: { ereignis: RAEUM }, sagt: 'Alle Mann von Bord, heißt es. Dann gibt es heute keine Show. Ich gehe zuletzt. Das steht nirgends, das weiß man.', wahl: [
      { text: 'Und der Sturm?', sagt: 'Dem hab ich Bescheid gesagt. Er kommt morgen. Und ihr geht jetzt raus, ruhig und hintereinander.', wirkung: { laune: 2 } }, { text: 'Zum Ausgang' }] },
    { wenn: { ereignis: ZU }, sagt: 'Der Park hat schon zu. Für leere Bänke ruf ich keinen Sturm. Der hat auch seinen Stolz.' },
    { wenn: LAEUFT, sagt: 'JETZT NICHT! ICH RUFE!', wahl: [{ text: 'Zusehen', tun: { aktivitaet: H('zuschauen') } }, { text: 'Weitergehen' }] },
    { wenn: { ereignis: H('einlass') }, sagt: 'Halb acht geht mein Turm aus. Ganz aus. Dann braucht der Sturm eine laute Stimme. Eine reicht nicht. Stellt euch ans Wasser.', wahl: [
      { text: 'Wir stehen vorn.', wirkung: { warte: { bis: '19:30' }, flag: { 'ziel-ort': 'park.hafenbecken' } }, sagt: 'Mutig. Oder ihr habt Wechselkleidung.' }, { text: 'Was, wenn keiner ruft?', sagt: 'Dann kommt er trotzdem. Er steht im Dienstplan. Aber er kommt beleidigt.' }] },
    { wenn: { merk: { gerufen: 1 }, nicht: { merk: { gelobt: 1 } } }, sagt: 'Ihr wart das. Mit dem Rufen. Ich erkenne jede Stimme wieder. Eure hat gewackelt, aber sie kam an.', wirkung: { merke: { gelobt: 1 }, laune: 5, ruf: { personal: 2 } } },
    { wenn: { flag: { [LOGBUCH]: 7 }, nicht: { merk: { dank: 1 } } }, sagt: 'Mein Logbuch! Alle fünf Seiten! Da steht drin, wo ich die Suppe hingestellt habe, damals! Kommt mit, ihr dürft nach oben. Da oben war noch keiner, der zahlt.', wahl: [
      { text: 'In den Lampenraum', wirkung: { merke: { dank: 1 }, laune: 6, versetze: 'park-leuchtturm-og1.ausguck', tagebuch: 'Der Kapitän hat uns in den Lampenraum mitgenommen.' }, sagt: 'Zweihundertelf Stufen. Er zählt sie laut mit. Er zählt sich nie.' },
      { text: 'Später', sagt: 'Der Turm läuft nicht weg. Er dreht sich nur.' }] },
    { wenn: { merk: { dank: 1 }, nicht: { zeit: ['09:45', '18:00'] } }, sagt: 'Ihr schon wieder. Soll ich euch hochnehmen?', wahl: [{ text: 'Hoch in den Lampenraum', wirkung: { versetze: 'park-leuchtturm-og1.ausguck' }, sagt: 'Zweihundertelf Stufen. Sie sind nicht weniger geworden.' }, { text: 'Heute nicht' }] },
    { wenn: [{ tut: 'spricht ins Sprachrohr' }, { merk: { teil: 1 } }, { einmal: H('rohr') }], sagt: 'Das Sprachrohr geht hoch bis in die Gondel. Und raus auf den Hafen, wenn man den Hebel umlegt. Ich leg jetzt mal den Hebel um. Einen Satz.', wahl: [
      { text: '„HIER SPRECHEN DIE BESITZER!“', wenn: { team: 'christian' }, sagt: 'Draußen bleiben zweihundert Leute stehen. Eine Möwe fällt vom Poller, sie wollte sowieso los. Christian hat Gänsehaut.', wirkung: w({ sammle: { [H('entdeckungen')]: H('e-sprachrohr') } }, { einmal: H('rohr'), laune: 10, tagebuch: 'Christian hat durch das Sprachrohr des Leuchtturms zum Hafen gesprochen.' }) },
      { text: '„MOIN.“', sagt: 'Stille. Dann kommt es von überall zurück, vom Kai, aus der Kneipe, vom Wasser: „MOIN.“ Der Kapitän muss sich setzen.', wirkung: w({ sammle: { [H('entdeckungen')]: H('e-sprachrohr') } }, { einmal: H('rohr'), laune: 9, ruf: { personal: 4 } }) },
      { text: '„SUPPE IST FERTIG!“', sagt: 'Fünf Türen gehen auf. Der Kapitän legt den Hebel sehr schnell zurück. „Damit macht man keine Scherze“, sagt er.', wirkung: w({ sammle: { [H('entdeckungen')]: H('e-sprachrohr') } }, { einmal: H('rohr'), laune: 7, ruf: { personal: -1 } }) }] },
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

const WEG = von => ({ von, weg: true }), F = (id, name, look, tag, rest) => ({ id: H(id), name, zeigName: true, versatz: 0, tags: ['personal'], look, tag, ...rest }), bild = n => `park/hafenstadt/${n}`;
const hering = (sagt, ...mehr) => ({ text: 'Einen Hering hinhalten', wenn: { hat: H('hering') }, zeige: 'immer', sperre: 'Dafür bräuchtet ihr einen Hering. Den gibt es am Fischstand.', kostet: { [H('hering')]: 1 }, sagt, wirkung: w(...mehr) });
const einmal = id => ({ einmal: H(id) });

const TRESEN = x => p => (p.karte === 'park-info-ha' ? [x, 3] : null); // Kunden stehen vor dem Tresen, nicht dahinter
const petersen = F('petersen', 'Frau Petersen', { ...TRACHT(), haar: '#D8D2C4', kurz: false, brille: true }, [WEG('05:30'), { von: '08:30', ort: 'park-info-ha.info', platz: 'personal', was: 'info', tut: 'gibt Auskunft' }, { von: '20:15', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', tut: 'gibt keine Auskunft mehr' }, WEG('22:00')], {
  vor: TRESEN(5), nah: [{ wenn: k => !k.s.flags[LOGBUCH], r: 4.5, einmal: 'tag', sagt: 'Ihr da! Ihr seht aus, als könntet ihr lesen!' }],
  rede: [{ wenn: { tut: 'gibt keine Auskunft mehr' }, sagt: 'Ich hab Feierabend. Wo die Toiletten sind, weiß ich jetzt auch nicht mehr.' }, ...beginn, ...RAETSEL,
    { sagt: 'Der Kapitän hat sein Logbuch wieder. Er liest es laut vor. Man hört es bis hierher. Danke auch.', wahl: [{ text: 'Noch eine Auskunft', weiter: 'auskunft' }, { text: 'Gern geschehen' }] },
    { id: 'auskunft', nur: true, sagt: 'Also. Was fehlt euch? Pflaster, Sonnencreme, Poncho, Orientierung? Kostet nichts. Das glaubt mir nie einer.', wahl: [
      { text: 'Regenponchos für alle', wenn: k => !k.s.tasche[H('poncho')], zeige: 'immer', sperre: 'Ihr habt schon welche. Mehr als anziehen kann man sie nicht.', wirkung: { gib: { [H('poncho')]: 5 }, trage: H('poncho') }, sagt: 'Fünf Stück, durchsichtig. Ihr seht jetzt aus wie Resteessen. Aber bei der Abendshow lacht ihr zuletzt.' },
      { text: 'Ein Pflaster', wenn: einmal('pflaster'), wirkung: { einmal: H('pflaster'), erholung: 4, laune: 2 }, sagt: 'Mit Anker drauf. Sie klebt es fest, pustet und sagt: „Bis zur Hochzeit.“ Zu wessen, sagt sie nicht.' },
      { text: 'Sonnencreme', wenn: einmal('creme'), wirkung: { einmal: H('creme'), laune: 3 }, sagt: 'Faktor fünfzig, im Februar. „Wasser blendet“, sagt sie. „Der Kapitän hat Sonnenbrand auf den Ohren. Seit 1998.“ Ihr glänzt jetzt.' },
      { text: 'Wohin mit dem Kinderwagen?', sagt: 'Gleich südlich der Tür, blaues Schild, sechs Plätze. Wagen 14 quietscht, der gehört aber keinem.', wirkung: { flag: { 'ziel-ort': H('f-wagen') } } },
      { text: 'Sitzen Sie nicht auch im Hotel?', sagt: '„Das ist meine Schwester. Sie hat die Schlüssel, ich habe die Pflaster. Wir sehen uns ähnlich. Sie sagt das nicht gern.“' },
      { text: 'Wann ist die Abendshow?', sagt: '19:30 Uhr am Hafenbecken, 15 Minuten. Ab fünf nach sieben stehen die Leute. Ganz vorn steht man nass.', wirkung: { kennt: 'park.hafenbecken', flag: { 'ziel-ort': 'park.hafenbecken' } } }, ...schalter] }] });

// Der Zweite an der Information: Fundsachen und Ladekabel. Er redet leise und findet alles, nur nicht sein eigenes Telefon
const soenke = F('soenke', 'Sönke', { ...TRACHT(), haar: '#C98A3C', kurz: false }, [WEG('05:30'), { von: '08:45', ort: 'park-info-ha.info', platz: 'personal', was: 'info', tut: 'sortiert Fundsachen' }, WEG('20:15')], {
  vor: TRESEN(6), nah: [{ wenn: { flag: { [LOGBUCH]: 7 } }, r: 3, einmal: 'tag', sagt: 'Das sind die mit dem Logbuch. Nicht hinschauen. Winken.' }],
  rede: [{ sagt: ['Fundsachen und Strom, das bin ich. Frau Petersen macht den Rest. Der Rest ist viel.', 'Heute abgegeben: drei Schirme, ein Schuh, ein Opa. Der Opa ist schon wieder abgeholt.', 'Wer hier etwas verliert, bekommt es wieder. Nur die Würde nicht, die nehmen die Möwen.'], wahl: [
    { text: 'Ladekabel ausleihen', wenn: einmal('kabel'), zeige: 'immer', sperre: 'Das Kabel ist heute schon einmal bei euch gewesen. Es muss sich erholen.', wirkung: { einmal: H('kabel'), dauert: 15, erholung: 6, laune: 4 }, sagt: k => `Ein Kabel, acht Stecker, einer passt immer. Eine Viertelstunde am Tresen, dann 64 Prozent.${k.team.includes('micha') ? ' Micha steht daneben, als würde er ein Lamm füttern.' : ' Kostet nichts. Nur Geduld.'}` },
    { text: 'Ist hier ein Schuh abgegeben worden?', wenn: einmal('schuh'), sagt: 'Ein linker, Größe 46. Er wartet seit Dienstag. Einmal am Tag stellt Sönke ihn ans Fenster, damit er etwas sieht.', wirkung: { einmal: H('schuh'), laune: 3 } },
    { text: 'Danke, wir haben alles.' }] }] });

const gesa = F('gesa', 'Gesa, Kinderwarteraum', { ...TRACHT('#C79A1E', ['#F2C94C', '#C79A1E']), haar: '#7A4A2A', kurz: false }, [WEG('05:30'), { von: '08:45', ort: 'park-info-ha-og1.kinderwarteraum', platz: 'personal', was: 'betreuung', tut: 'behält den Überblick' }, WEG('20:00')], {
  vor: davor(['park-info-ha-og1', [4, 4], [5, 2]]),
  rede: [{ wenn: { nicht: { zeit: ['09:30', '19:30'] } }, sagt: 'Gerade ist keiner da. Drei Schiffe, kein Streit. Ich räume auf, das hält eine Viertelstunde.', wahl: [{ text: 'Leise wieder gehen' }] }, { sagt: ['Vier Kinder, drei Schiffe, ein Streit. Eltern verlaufen sich hier ständig. Die Kinder warten sehr geduldig, dass sie gefunden werden.', 'Psst. Zwei schlafen, einer tut so.'], wahl: [
    { text: 'Den Kindern vom Sturm erzählen', wenn: einmal('vorlesen'), zeige: 'immer', sperre: 'Einmal am Tag. Sonst schlafen sie nachts nicht.', wirkung: { einmal: H('vorlesen'), dauert: 10, laune: 8, ruf: { gaeste: 4 }, tagebuch: 'Im Kinderwarteraum vom Sturm erzählt. Am Ende wollten alle der Kater sein.' }, sagt: 'Suppe, Sturm, Kater am Ruder. Zehn Minuten kein Mucks. Dann die einzige Frage: „Was für Suppe?“' },
    { text: 'Beim Basteln helfen', wenn: einmal('basteln'), wirkung: { einmal: H('basteln'), dauert: 8, laune: 5 }, sagt: 'Ihr klebt eine Möwe. Sie hat drei Flügel. „So fliegt die nie weg“, sagt ein Mädchen zufrieden.' },
    { text: 'Leise wieder gehen' }] }] });
const kind = (n, a, tut) => ({ id: H(`kind-${n}`), name: 'Kind', n: 2, versatz: 0 /* Gesa zählt mit */, bild: `ibiza-welt/strand/kind-${a}`, tags: ['kind'], tag: [WEG('05:30'), { von: '09:30', ort: 'park-info-ha-og1.kinderwarteraum', platz: n === 1 ? 'sitz' : 'warten', tut }, WEG('19:30')],
  rede: [{ sagt: n === 1 ? ['Meine Eltern haben sich verlaufen. Ich hab hier aufgepasst, dass ich dableibe.', 'Das Schiff da hab ich gebaut. Es kann alles außer schwimmen.'] : ['Bist du der Kapitän? Nein? Dann such weiter.', 'Mein Papa sagt, er kennt den Weg. Das hat er gestern auch gesagt.'] }] });

// Boote zählen: Gefragt wird nach denen, die in diesem Augenblick fahren (../bild/hafenstadt.js zählt mit). Die Zahl gilt vom Aufschlagen der Frage an; zur Wahl stehen drei verschiedene, eine davon stimmt
let gefragt = 0;
export const bootZahl = (i, tag) => Math.max(0, gefragt - 1) + (i + tag) % 3;
const brarens = F('hafenmeister', 'Herr Brarens, Hafenmeister', { ...TRACHT('#2B4C7E', ['#27405F', '#4C6C94']), haar: '#8A8178', hand: 'klemmbrett' }, [WEG('05:30'), { von: '07:00', ort: 'park.kontorhaus', platz: 'treff', tut: 'zählt Boote' }, { von: '19:05', ort: 'park.hafenbecken', platz: 'aussicht', tut: 'prüft die Leinen' }, { von: '21:00', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', tut: 'zählt Krüge' }, WEG('22:45')], {
  vor: davor(['park', [200, 178], [200, 181]], ['park', [181, 217], [181, 219]]), nah: [{ wenn: { tut: 'zählt Boote' }, r: 4, einmal: 'tag', sagt: 'Nicht reden. Ich bin bei … jetzt bin ich wieder bei null.' }],
  rede: [{ wenn: { nicht: { tut: 'zählt Boote' } }, sagt: 'Alle Leinen fest. Alle Boote da. Eins zu viel. Ich sag nichts.' }, { wenn: einmal('boote'), sagt: () => { gefragt = FAHREN.n; return 'Moment. Ihr habt zwei Augen und nichts zu tun. Wie viele Boote fahren gerade im Hafen, auf Kanal und Becken? Die an der Leine zählen nicht.'; }, wahl: [0, 1, 2].map(i => ({
    text: k => `${bootZahl(i, k.l.tag)}`, wirkung: w(fund('boote'), einmal('boote'), k => { if (bootZahl(i, k.l.tag) === gefragt) { k.s.zaehler[H('boote-richtig')] = (k.s.zaehler[H('boote-richtig')] || 0) + 1; k.s.ruf.personal = Math.min(100, (k.s.ruf.personal || 0) + 4); } }, { laune: 4 }),
    sagt: k => (bootZahl(i, k.l.tag) === gefragt ? 'Er zählt nach. Zweimal. „Stimmt.“ Er macht einen Haken, so gerade, dass ihr stolz seid.' : `Er zählt nach. „${gefragt}.“ Er schreibt eure Zahl trotzdem auf, in eine eigene Spalte. Die Spalte heißt „Gäste“.`) })) },
    { sagt: ['Elf Festmacher, siebzehn Poller, null Unfälle. Seit heute Morgen.', 'Das Becken ist eins sechzig tief. Ich schreibe trotzdem jeden Tag „keine Untiefen“.', 'Wer die Glocke läutet, steht bei mir auf Seite zwei.'], wahl: [{ text: 'Was steht auf Seite eins?', sagt: 'Der Kapitän. Die ganze Seite.', wirkung: { laune: 3 } }, { text: 'Weiterzählen lassen' }] }] });

const hein = F('netzflicker', 'Opa Hein', { ...TRACHT('#5B6B7A', ['#5B6B7A', '#8494A2']), haar: '#F4F1E8', kurz: false }, [WEG('05:30'), { von: '08:15', ort: 'park.weg-netzmachergasse', platz: 'treff', tut: 'flickt Netze', als: { bewegt: 'wippt' } }, { von: '18:00', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', tut: 'erzählt vom Flicken' }, WEG('21:30')], {
  vor: davor(['park', [227, 174], [227, 176]]),
  rede: [{ sagt: ['Früher hatte ich hier Fische drin. Jetzt Touristen. Die schmecken nach nix, zappeln aber genauso.', 'Ein Netz ist nie fertig. Es hört nur kurz auf, kaputt zu sein.', 'Mein Enkel sagt, das geht auch mit Kabelbinder. Ich hab keinen Enkel mehr. Also, heute nicht.'], wahl: [
    { text: 'Eine Weile zusehen', wenn: einmal('hein'), wirkung: { einmal: H('hein'), dauert: 10, erholung: 9 }, sagt: 'Durch, rum, fest. Durch, rum, fest. Nach zehn Minuten atmet ihr im gleichen Takt.' }, { text: 'Weitergehen' }] }] });

const GASSEN = ['park.weg-schmugglertor-3', 'park.weg-teergasse-1', 'park.weg-teergasse-3', 'park.weg-teergasse-5', 'park.hansaplatz', 'park.weg-ankergasse-4', 'park.weg-ankergasse-1', 'park.weg-seitengasse-hafenstadt-1-3'];
const fiete = F('laternenmann', 'Fiete, Laternenanzünder', { ...TRACHT('#28282F', ['#28282F', '#55555F']), haar: '#7A4A2A', kurz: false, hand: 'lampe', handFarbe: '#F2C94C' }, [WEG('05:30'), { von: '17:00', runde: GASSEN, takt: 8, tut: 'zündet die Laternen an' }, { von: '19:05', ort: 'park.hansaplatz', platz: 'sitz', tut: 'schaut, ob alle brennen' }, { von: '21:30', runde: [...GASSEN].reverse(), takt: 10, tut: 'dreht die Laternen kleiner' }, WEG('23:30')], {
  nah: [{ wenn: { tut: 'zündet die Laternen an' }, r: 4, einmal: 'tag', sagt: 'Achtung, es wird Abend. Ich fang hier an.' }],
  rede: [{ wenn: [{ tut: 'zündet die Laternen an' }, einmal('laterne-an')], sagt: '214 Laternen, eine Stange, ein Fiete. Für die hier hab ich keinen Arm mehr. Wollt ihr?', wahl: [
    { text: 'Selbst anzünden', sagt: 'Ein Klick, ein Zischen, dann ein kleiner gelber Mond. Fiete nickt. „Eure. Ich schreib’s mir auf.“', wirkung: w(fund('laterne'), einmal('laterne-an'), { laune: 8, ruf: { personal: 3 }, ton: 'gas', tagebuch: 'Eine der 214 Laternen in der Hafenstadt haben wir angezündet.' }, { effekt: { art: 'steigt', gruppe: true, was: 'stern', farbe: '#FFD98A', n: 10 } }) },
    { text: 'Die eigene Laterne danebenhalten', wenn: { traegt: H('laterne') }, sagt: '„Ach“, sagt Fiete. „Kollegen.“ Er geht einen Schritt langsamer, damit ihr mitkommt.', wirkung: w(fund('laterne'), einmal('laterne-an'), { laune: 9, ruf: { personal: 5 } }) }, { text: 'Zuschauen' }] },
    { sagt: ['Morgens geh ich denselben Weg und mach sie wieder aus. Die Leute fragen, warum. Na, damit ich abends was habe.', 'Die an der Ecke zur Teergasse flackert. Das macht sie, seit sie mal im Theater hing.'] }] });

const rike = F('taucherin', 'Rike, Taucherin', { hemd: '#28282F', hose: '#28282F', haar: '#C98A3C', kurz: true, brille: true }, [WEG('05:30'), { von: '08:00', ort: 'park.hafenbecken', at: [184, 222] /* am Südkai neben dem Steg, nicht vor der Turmtür */, tut: 'prüft die Düsen' }, { von: '16:30', ort: 'park-hafenkneipe.gastraum', platz: 'sitz', tut: 'wärmt sich auf' }, WEG('19:00')], {
  vor: davor(['park', [184, 222], [184, 224]]),
  rede: [{ wenn: { tut: 'wärmt sich auf' }, sagt: 'Vier Grad. Das Wasser, nicht ich. Bei mir sind es drei.' }, { wenn: einmal('rike'), sagt: '„Zwölf Düsen, alle frei. Das da lag unten.“ Sie kippt eine Kiste aus: vierzehn Telefone, ein Gebiss, ein Pokal. „Gehört davon was euch?“', wahl: [
    { text: 'Micha sucht sein Telefon', wenn: { team: 'micha' }, sagt: 'Es ist dabei. Es war gar nicht weg, sagt Micha. Es hat nur woanders gelegen. Es zeigt noch 4 Prozent.', wirkung: w(fund('taucherin'), einmal('rike'), { laune: 9, tagebuch: 'Michas Telefon lag im Hafenbecken. Akku: 4 Prozent.' }) },
    { text: 'Den Pokal', sagt: '„Erster Platz im Tieftauchen“. Er lag eins sechzig tief. Rike stellt ihn zurück ins Wasser. Da gehört er hin.', wirkung: w(fund('taucherin'), einmal('rike'), { laune: 6 }) },
    { text: 'Eins davon klingelt', sagt: 'Ihr geht ran. „Mama“ will wissen, ob ihr warm angezogen seid. Rike hält den Daumen hoch. Ihr sagt ja.', wirkung: w(fund('taucherin'), einmal('rike'), { laune: 7 }) }] },
    { sagt: ['Um halb acht drückt die Pumpe auf neun Meter. Wer dann über der Düse schwimmt, ist auch auf neun Metern.', 'Unten wohnt übrigens einer. Kapsel. Er winkt jeden Morgen.'] }] });

const kater = { id: H('kater'), name: 'Bootsmann', zeigName: true, bild: bild('kater'), versatz: 0, tags: ['tier'], tag: [{ von: '05:30', ort: 'park.hafenkneipe', platz: 'treff', tut: 'schläft offiziell nicht' }, { von: '19:50', ort: 'park-hafenkneipe.gastraum', at: [9, 12], tut: 'sitzt beim Kapitän' }, { von: '05:30', vorrang: true, wenn: { ereignis: MARKT }, ort: 'park.hafenbecken', at: [[209, 203]], tut: 'prüft die Ware' }],
  vor: davor(['park', [209, 203], [209, 205]], ['park', [154, 182], [156, 184]]), nah: [{ wenn: { hat: H('hering') }, r: 5, kommt: true, einmal: 'tag', sagt: 'Mrrau. (Er hat den Hering gesehen, bevor ihr ihn hattet.)' }, { r: 2, einmal: 'tag', sagt: 'Mrr.' }],
  rede: [{ sagt: k => (k.s.merk[H('kater')]?.freund ? 'Bootsmann hebt das Kinn. Für andere tut er das nicht.' : 'Ein Kater mit Augenklappe. Laut Kapitän hat er schon ein Schiff durch einen Sturm gebracht. Er widerspricht nicht.'), wahl: [
    hering('Er nimmt ihn, trägt ihn drei Schritte weg und frisst mit dem Rücken zu euch. Dann kommt er zurück und setzt sich auf euren Fuß. Das ist ein Vertrag.', fund('kater'), { merke: { freund: 1 }, laune: 9, tagebuch: 'Der Kater Bootsmann hat sich auf unseren Fuß gesetzt. Man steht dann eben.' }, { effekt: { art: 'steigt', was: 'herz', n: 5 } }),
    { text: 'Unter der Augenklappe nachsehen', sagt: 'Darunter ist ein völlig gesundes Auge. Es zwinkert. Er weiß jetzt, dass ihr es wisst.', wirkung: w(fund('kater'), { laune: 6, merke: { klappe: 1 } }) },
    { text: 'Streicheln', chance: { basis: 0.4, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Er schnurrt wie ein Dieselmotor. Zwei Leute drehen sich nach einem Boot um.', wirkung: w(fund('kater'), { laune: 7, erholung: 3 }) }, schlecht: { sagt: 'Ein Hieb, präzise, ohne Hass. Frau Petersen hat Pflaster.', wirkung: w(fund('kater'), { laune: 1, erholung: -2 }) } }] }] };
const robbe = { id: H('robbe'), name: 'Frau Lüders', zeigName: true, bild: bild('robbe'), versatz: 0, tags: ['tier'], tag: [WEG('05:30'), { von: '09:30', ort: 'park.leuchtturm', platz: 'treff', tut: 'liegt im Weg' }, { von: '18:30', ort: 'park.eiskiosk', platz: 'treff', tut: 'steht an' }, WEG('20:30'), { von: '05:30', vorrang: true, wenn: { ereignis: MARKT }, ort: 'park.leuchtturm', at: [[181, 214]], tut: 'liegt im Weg' }],
  vor: davor(['park', [181, 214], [181, 216]]), nah: [{ r: 3, einmal: 'tag', sagt: 'Öörk.' }],
  rede: [{ sagt: 'Eine Robbe, quer auf dem Steg. Auf ihrer Marke steht „Frau Lüders“. Sie macht nicht Platz. Sie überlegt, ob ihr es tut.', wahl: [
    hering('Schnapp. Weg. Sie klatscht. Hinter euch klatschen Leute, die gar nichts gesehen haben.', fund('robbe'), { laune: 9, ruf: { gaeste: 3 }, tagebuch: 'Frau Lüders gefüttert. Sie ist eine Robbe. Sie hat applaudiert.' }, { effekt: { art: 'jubelt', gruppe: true, r: 7, ms: 2200 } }),
    { text: 'Den Ball balancieren lassen', sagt: 'Sie balanciert ihn. Dann gibt sie ihn euch. Es ist sehr still. Alle warten. Er fällt runter. Sie schaut weg, aus Höflichkeit.', wirkung: w(fund('robbe'), { laune: 7 }, { effekt: { art: 'fliegt', gruppe: true, was: 'ball', farbe: '#E0442E', n: 1, r: 1.5 } }) },
    { text: 'Drübersteigen', chance: { basis: 0.55 }, gut: { sagt: 'Ein Bein, noch ein Bein. Sie bewertet es mit einem Schnauben. Es klang nach sieben von zehn.', wirkung: { laune: 3 } }, schlecht: { sagt: 'Genau dabei steht sie auf. Ihr reitet anderthalb Meter. Es gibt Fotos.', wirkung: w(fund('robbe'), { laune: 8, nass: 15, tagebuch: 'Auf einer Robbe geritten. Anderthalb Meter, beide überrascht.' }) } }] }] };
export const figuren = [kapitaen, petersen, soenke, gesa, kind(1, 'a', 'baut ein Schiff'), kind(2, 'b', 'wartet auf Papa'), brarens, hein, fiete, rike, kater, robbe];
export const dinge = { [H('poncho')]: { name: 'Regenponcho', stapel: 5, platz: 'oben', zeichne: { form: 'hemd', farbe: '#BFE3EE' }, schutz: { nass: 0.25 }, text: 'Durchsichtig, gratis, mit Anker. Von der Information Hafen.' } };
export const eintraege = [
  ['boote', 'Boote zählen', 'Herr Brarens hat eine Spalte für Gäste.', 'Der Hafenmeister am Kontorhaus kommt beim Zählen nicht weiter.'], ['laterne', 'Laterne Nummer 214', 'Ein kleiner gelber Mond, eigenhändig.', 'Um fünf geht einer mit einer Lampe durch die Gassen. Ihm fehlt ein Arm.'],
  ['taucherin', 'Was unten lag', 'Vierzehn Telefone, ein Gebiss, ein Pokal.', 'Tagsüber steht am Südkai neben dem Steg jemand, der sehr nass ist.'], ['kater', 'Steuermann Bootsmann', 'Augenklappe. Gesundes Auge. Vertrag.', 'Am Fischstand prüft jemand auf vier Beinen die Ware.'],
  ['sprachrohr', 'Ein Satz für den ganzen Hafen', 'Moin kommt immer zurück.', 'Der Kapitän teilt sein Sprachrohr. Aber nur mit Leuten, die ihm schon mal zugehört haben.'],
  ['robbe', 'Frau Lüders', 'Liegt quer. Klatscht richtig.', 'Tagsüber liegt auf dem Steg jemand im Weg, der hier wohnt.'], ['moewen', 'Neun Möwen, ein Hering', 'Der Hering kam nicht mal bis zum Mund.', 'Am Fischstand kaufen, in die Luft halten, Mütze festhalten.'],
];
