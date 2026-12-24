// Ibiza-Welt, Paket „gaeste“, Punkt 26: Mitmachen. Jede Animation hat an ihrem Ort einen Punkt, an dem man mitmacht: als Spiel in Runden
// (Bogenschießen, Boccia, Minigolf, Arschbombe, Dart, Volleyball), als Kurs (Gymnastik, Aquajogging, Tanz: die Gruppe macht sichtbar mit)
// oder mit eigener Regel (Bingo mit Karte und Ziehung, Quiz mit Fragen). Alles sind Gespräche mit Würfel und Aktivitäten der Form dauer.
import { rnd, hashStr, wirke } from '../kern.js';
import { heute } from './bau.js';

export const ANIM = 'gaeste-animateur';
const E = 'gaeste-englaender', RENTNER = 'gaeste-rentner', LESER = 'gaeste-leser';
export const MIT = kurz => `gaeste-mit-${kurz}`; // Tagesmerker: heute mitgemacht
const BILD = n => `ibiza-welt/gaeste/${n}`;
const ZUSCHAUEN = { text: 'Zuschauen und klatschen', tun: { aktivitaet: 'gaeste-zuschauen' } };
const NEIN = { text: 'Nein. Danke. Nein.', sagt: ['„Danke“ hab ich gehört. Den Rest hat die Musik verschluckt.', 'Nein? Steht nicht im Programm.', 'Ich schreibe dich als „vielleicht“ auf.'], wirkung: { merkeBei: { [ANIM]: { nein: '+1' } } } };
// Was jeden Würfel beim Mitmachen verschiebt: Nüchtern, erholt und beschwingt hilft; Schwimmflügel helfen niemandem außer beim Springen
const FORM = { betrunken: -0.22, voll: -0.4, verkatert: -0.1, urlaubsreif: -0.08, erholt: 0.1, 'gaeste-beschwingt': 0.08, 'gaeste-zerrung': -0.18 };
export const BLAMAGE = { zustand: { 'gaeste-blamiert': 90 }, laune: -4, zaehle: 'gaeste-blamage', merkeBei: { [ANIM]: { blamage: '+1' } }, sammle: { 'gaeste-stempel': 'gaeste-stempel-blamage' } };
const dabeiGewesen = (kurz, x = {}) => ({ sammle: { 'gaeste-stempel': `gaeste-stempel-${kurz}` }, gib: { 'gaeste-chip': 1 }, zaehle: 'gaeste-mitgemacht', merkeBei: { [ANIM]: { teil: '+1', nein: 0 } }, ...x });
const SIEG = { zaehle: 'gaeste-sieg', merkeBei: { [ANIM]: { sieg: '+1' } } };

// ---------- Spiel in Runden: je Runde eine Entscheidung (sicher oder riskant), am Ende zählen die Punkte ----------
// dauert: Urlaubsminuten je Runde · runden: [{ sagt, wahl: [{ text, p: Punkte, basis, gut, schlecht, x: { zusätzliche Würfelfaktoren }, w: Wirkung immer, gw, sw: Wirkung bei gut/schlecht, … }] }]
// wind: Spiel im Freien. Ab „windig“ trifft jeder Würfel schlechter; Optionen mit wind: true gibt es nur dann
const imWind = o => (o.wind ? [{ ...o, wind: undefined, wenn: { wind: 2 } }] : [{ ...o, wenn: [o.wenn, { wind: { bis: 1 } }].filter(Boolean) }, { ...o, text: `${o.text} (Gegenwind)`, basis: Math.max(0.08, o.basis - 0.12), wenn: [o.wenn, { wind: 2 }].filter(Boolean) }]);
const spiel = ({ kurz, name, bild, start, voll, runden, sieg, mitte, unten, anfang = {}, dauert = 5, wind }) => ({
  id: `gaeste-spiel-${kurz}`, name, bild: BILD(bild),
  rede: [
    { id: 'voll', wenn: { zustand: 'voll' }, sagt: voll, wahl: [ZUSCHAUEN, { text: 'Schade.', wirkung: { merkeBei: { [ANIM]: { abgelehnt: '+1' } } } }] },
    { id: 'weg', wenn: { ...heute(MIT(kurz)), merk: { fertig: { bis: 0 } } }, sagt: 'Du bist mittendrin gegangen. Dein Name steht noch auf der Tafel. Dahinter ein Fragezeichen.', wahl: [ZUSCHAUEN] },
    { id: 'schon', wenn: heute(MIT(kurz)), sagt: k => { const p = k.s.merk[`gaeste-spiel-${kurz}`]?.p || 0; return p >= sieg.ab ? `Du führst mit ${p} Punkten. Der Pokal ist aus Plastik, die Ehre nicht.` : p >= mitte.ab ? `Du hattest ${p} Punkte. Solides Mittelfeld. Wie im Büro.` : 'Man erinnert sich hier noch an dich. Leider.'; }, wahl: [ZUSCHAUEN] },
    { id: 'start', sagt: start, wahl: [{ text: 'Mitmachen', weiter: 'r1', wirkung: { ...anfang, einmal: MIT(kurz), merke: { p: 0, fertig: 0 } } }, ZUSCHAUEN, NEIN] },
    ...runden.map((R, i) => ({ id: `r${i + 1}`, nur: true, sagt: R.sagt, wahl: (wind ? R.wahl.flatMap(imWind) : R.wahl).map(({ text, p, basis, gut, schlecht, x = {}, w, gw = {}, sw = {}, ...rest }) => ({
      text, ...rest, wirkung: w, dauert, chance: { basis, zustand: { ...FORM, ...x.zustand }, ...(x.ruf && { ruf: x.ruf }), ...(x.traegt && { traegt: x.traegt }), ...(x.wert && { wert: x.wert }) },
      gut: { sagt: gut, wirkung: { merke: { p: `+${p}` }, ...gw }, weiter: i + 1 < runden.length ? `r${i + 2}` : 'ende' }, schlecht: { sagt: schlecht, wirkung: sw, weiter: i + 1 < runden.length ? `r${i + 2}` : 'ende' } })) })),
    { id: 'ende', nur: true, sagt: k => { const p = k.s.merk[`gaeste-spiel-${kurz}`]?.p || 0; return `${p} ${p === 1 ? 'Punkt' : 'Punkte'}. ${(p >= sieg.ab ? sieg : p >= mitte.ab ? mitte : unten).sagt}`; }, wirkung: [
      { wirkung: dabeiGewesen(kurz) }, { wirkung: { merke: { fertig: 1 } } },
      { wenn: { merk: { p: sieg.ab } }, wirkung: sieg.wirkung }, { wenn: { merk: { p: sieg.ab } }, wirkung: SIEG },
      { wenn: { merk: { p: { ab: mitte.ab, bis: sieg.ab - 1 } } }, wirkung: mitte.wirkung },
      { wenn: { merk: { p: { bis: mitte.ab - 1 } } }, wirkung: BLAMAGE }, { wenn: { merk: { p: { bis: mitte.ab - 1 } } }, wirkung: unten.wirkung }] },
  ] });

const POKAL = { gib: { 'gaeste-pokal': 1 }, trage: 'gaeste-pokal' };
const pfeil = (n, extra = []) => ({ sagt: n, wahl: [
  { text: 'Auf Gold zielen', p: 3, basis: 0.28, x: { traegt: { sonnenbrille: 0.08 } }, gut: 'Gold. Mitten ins Gold. Der Animateur lässt das Megafon fallen.', schlecht: 'Zaun. Der Zaun ist versichert.' },
  { text: 'Irgendwo auf die Scheibe', p: 1, basis: 0.72, gut: 'Blau. Die Scheibe hat gewackelt. Das zählt.', schlecht: 'Knapp daneben. Also: der Rasen.' }, ...extra,
  { text: 'Danebenzielen, der Wind erledigt den Rest', wind: true, p: 3, basis: 0.38, gut: 'Der Pfeil biegt ab. Gold. Der Wind verbeugt sich nicht, du schon.', schlecht: 'Der Wind hatte andere Pläne. Der Gärtner jetzt auch.' }] });
const BOGEN = spiel({ kurz: 'bogenschiessen', wind: true, name: 'Bogenschießen', bild: 'zielscheibe', voll: 'Du bekommst keinen Bogen. Du bekommst einen Stuhl. Der Stuhl ist weit weg vom Bogen.',
  start: ['Drei Pfeile, eine Scheibe, vierzig Zeugen. Der gelbe Punkt ist die Mitte. Der Gärtner ist nicht die Mitte.', 'Ziehen, zielen, loslassen. In der Reihenfolge. Gestern hat einer mit Loslassen angefangen.'],
  runden: [pfeil(k => `Erster Pfeil. ${k.l.wind.st ? `Der Wind kommt aus ${k.l.wind.aus}.` : 'Kein Wind, keine Ausrede.'} Der Rat kommt von hinten: „Höher! Tiefer! Anders!“`),
    pfeil('Zweiter Pfeil. Der Sportler neben dir hat Gold geschossen und erzählt es gerade allen.', [{ text: 'Auf die Melone, die jemand auf den Zaun gestellt hat', p: 2, basis: 0.35, gut: 'Melone! In zwei Hälften! Es gibt spontan Obst.', schlecht: 'Die Melone steht noch. Sie sieht zufrieden aus.', gw: { satt: 6, laune: 3, effekt: { art: 'spritzt', farbe: '#E0634C', gruppe: true } } }]),
    pfeil('Letzter Pfeil. Alle gucken. Auch die, die vorhin nicht geguckt haben.', [{ text: 'Mit geschlossenen Augen', p: 4, basis: 0.14, gut: 'Gold. Blind. Drei Leute behaupten sofort, sie hätten es gefilmt.', schlecht: 'Du öffnest die Augen. Im Sonnenschirm steckt ein Pfeil. Der Schirm gehört dem Poolboy.', sw: { ruf: { personal: -2 } } }])],
  sieg: { ab: 6, sagt: 'Tagesbester! Der Sportler sagt, es war der Wind.', wirkung: { ...POKAL, 'laune': 12, tagebuch: 'Beim Bogenschießen gewonnen. Der Pokal ist aus Plastik. Wir tragen ihn trotzdem.' } },
  mitte: { ab: 2, sagt: 'Kein Verletzter. Das ist hier die eigentliche Wertung.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 4 } },
  unten: { sagt: 'Alle drei Pfeile stecken. Nur eben nicht dort.', wirkung: { tagebuch: 'Beim Bogenschießen die Scheibe verschont. Alle drei Male.' } } });

const kugel = (sagt, extra = []) => ({ sagt, wahl: [
  { text: 'Sanft legen', p: 1, basis: 0.68, gut: 'Rollt. Rollt. Liegt. Daneben passt ein Bierdeckel.', schlecht: 'Rollt. Rollt. Rollt immer noch. Da hinten ist das Meer.' },
  { text: 'Wegschießen', p: 3, basis: 0.3, gut: 'Klack! Seine Kugel ist jetzt am Volleyballnetz. Er atmet hörbar ein.', schlecht: 'Du hast deine eigene Kugel weggeschossen. Die gute.' }, ...extra] });
const BOCCIA = spiel({ kurz: 'boccia', name: 'Boccia', bild: 'boccia', dauert: 10, voll: 'Die Kugeln sind schwer und du siehst zwei davon. Heute nicht.',
  start: ['Boccia gegen das Rentnerpaar. Die sehen harmlos aus. Sie haben eigene Kugeln dabei. In einem Koffer.', 'Er misst mit einem Maßband nach. Er hat das Maßband immer dabei.'],
  runden: [kugel('Erste Kugel. Sie sagt: „Ganz locker.“ Er sagt nichts. Er wischt seine Kugel ab.'), kugel('Zweite Kugel. Seine liegt einen Daumen neben der kleinen. Er lächelt zum ersten Mal in diesem Urlaub.', [{ text: 'Ihn ablenken: „Ist das Buffet schon offen?“', p: 2, basis: 0.4, x: { ruf: { familie: 0.01 } }, gut: 'Er dreht sich um. Seine Kugel rollt ihm vom Fuß. Es ist unwürdig. Es zählt.', schlecht: '„Um halb sieben“, sagt er, ohne hinzusehen. Und wirft perfekt.', sw: { merkeBei: { [RENTNER]: { trick: '+1' } } } }]),
    kugel('Letzte Kugel. Er holt das Maßband schon einmal raus.', [{ text: 'Auf Nachmessen bestehen', p: 2, basis: 0.45, x: { ruf: { personal: 0.02 } }, gut: 'Zwei Millimeter. Für dich. Er misst noch einmal. Und noch einmal.', schlecht: 'Zwei Zentimeter. Für ihn. Er lässt das Maßband langsam zuschnappen.' }])],
  sieg: { ab: 6, sagt: 'Gewonnen! Gegen Leute, die das seit zwölf Jahren jeden Tag machen.', wirkung: { ...POKAL, laune: 10, merkeBei: { [RENTNER]: { niederlage: '+1' } }, tagebuch: 'Das Rentnerpaar beim Boccia geschlagen. Er spricht nicht mehr. Sie zwinkert.' } },
  mitte: { ab: 2, sagt: 'Knapp verloren. „Für einen Anfänger“, sagt er. Es ist das größte Lob, das er hat.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 4, merkeBei: { [RENTNER]: { spiel: '+1' } } } },
  unten: { sagt: 'Sie tätschelt dir den Arm. „Nicht jeder hat das im Handgelenk.“', wirkung: { tagebuch: 'Beim Boccia untergegangen. Trost von einer Achtzigjährigen.' } } });

const MINIGOLF = spiel({ kurz: 'minigolf', wind: true, name: 'Minigolf-Turnier', bild: 'minigolf', dauert: 10, voll: 'Du hältst den Schläger am falschen Ende. Setz dich an Bahn drei auf die Bank.',
  start: 'Sechs Bahnen, wir werten drei: die Brücke, den Vulkan und die mit dem Loch, das wandert. Glauben alle.',
  runden: [
    { sagt: 'Bahn zwei, die Brücke. Sie ist zwei Bälle breit. Dein Ball ist einer. Es müsste gehen.', wahl: [{ text: 'Vorsichtig über die Brücke', p: 1, basis: 0.7, gut: 'Zwei Schläge. Der Vater der Familie hinter dir pfeift leise.', schlecht: 'Runter. Ins Beet. Zum Glück ist der Gärtner in der Pause.' }, { text: 'Über die Bande', p: 3, basis: 0.3, gut: 'Bande, Bande, Loch. Du guckst, als war das so geplant.', schlecht: 'Bande, Bande, Parkplatz.' }] },
    { sagt: 'Bahn vier, der Vulkan. Er raucht. Seit Montag stecken zwei Bälle drin.', wahl: [{ text: 'Dosiert den Hang hoch', p: 1, basis: 0.6, gut: 'Oben. Kurz. Und dann doch drin.', schlecht: 'Er kommt zurück. Der Ball kommt immer zurück. Das ist der Vulkan.' }, { text: 'Mit voller Kraft in den Krater', p: 4, basis: 0.24, gut: 'Der Vulkan spuckt drei Bälle aus. Zwei davon sind von Montag. Applaus auf der ganzen Anlage.', schlecht: 'Über den Vulkan hinweg. Es war ein schöner Bogen. Er endete im Pool von White Island.', gw: { effekt: { art: 'fliegt', was: 'ball', n: 3, pfuetze: false } }, sw: { effekt: { art: 'fliegt', was: 'ball', n: 1, r: 5, pfuetze: false } } }] },
    { sagt: 'Letzte Bahn. Ein Kind steht am Loch und sagt: „Da passt nie einer rein.“', wahl: [{ text: 'Genau zielen', p: 2, basis: 0.55, gut: 'Drin. Das Kind sagt: „Zufall.“', schlecht: 'Daneben. Das Kind sagt nichts. Es nickt nur.' }, { text: 'Das Kind schießen lassen', p: 3, basis: 0.5, gut: 'Das Kind trifft. Mit einer Hand. Mit Eis in der anderen.', schlecht: 'Das Kind haut drei Meter vorbei und zeigt auf dich.', gw: { merkeBei: { 'gaeste-familie': { golf: '+1' } } } }] }],
  sieg: { ab: 6, sagt: 'Turniersieg! Der Pokal ist größer als der Ball. Nur knapp.', wirkung: { ...POKAL, laune: 12, sats: 300, tagebuch: 'Das Minigolf-Turnier gewonnen. Vor drei Familien und einem Kind, das es für Zufall hält.' } },
  mitte: { ab: 3, sagt: 'Dritter Platz. Hinter einer Sechsjährigen und ihrem Bruder.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 4 } },
  unten: { sagt: 'Du hast die Bahnen kennengelernt. Von allen Seiten.', wirkung: { tagebuch: 'Beim Minigolf-Turnier hinter einem Kindergarten gelandet.' } } });

const PLATSCH = (n, r) => ({ effekt: [{ art: 'spritzt', gruppe: true, n, r, ton: 'wave' }, { art: 'bebt', gruppe: true }] });
const sprung = (sagt, extra = []) => ({ sagt, wahl: [
  { text: 'Der Klassiker: Knie ran, Augen zu', p: 1, basis: 0.75, x: { zustand: { pappsatt: 0.15 }, traegt: { 'gaeste-fluegel': 0.05 } }, w: { nass: 100 }, gw: PLATSCH(26, 3), gut: 'Platsch! Reihe eins hat nasse Handtücher. Reihe eins protestiert.', schlecht: 'Das war ein Kopfsprung. Aus Versehen. Die Jury gibt eine Vier.' },
  { text: 'Rückwärts, mit Winken', p: 3, basis: 0.32, x: { zustand: { pappsatt: 0.2, angeheitert: 0.08 } }, w: { nass: 100 }, gw: PLATSCH(40, 4.5), gut: 'Eine Welle. Eine echte Welle. Die Luftmatratzen liegen jetzt auf der Wiese.', schlecht: 'Rücken. Flach. Man hat es bis zur Rezeption gehört.', sw: { erholung: -6 } }, ...extra] });
const BOMBE = spiel({ kurz: 'arschbombe', name: 'Arschbomben-Wettbewerb', bild: 'jury', voll: 'Du springst heute nirgends mehr rein. Du kommst ja kaum geradeaus.',
  start: ['Zwei Sprünge, eine Jury: der Animateur, eine Rentnerin und ein Engländer mit Bier. Gewertet werden Welle, Schrei und Würde.', 'Vorn steht England. Hinten steht England. Dazwischen wärst du.'],
  runden: [sprung('Erster Sprung. Kev ist gerade raus. Das Becken hat zehn Zentimeter weniger Wasser.'), sprung('Zweiter Sprung. Die Rentnerin hält schon eine Neun hoch. Vorsichtshalber.', [
    { text: 'Mit Anlauf, Schrei und Drehung', p: 5, basis: 0.2, x: { zustand: { pappsatt: 0.2, angeheitert: 0.1 } }, w: { nass: 100 }, gw: { ...PLATSCH(60, 6), ruf: { englaender: 3 } }, gut: 'Stille. Dann Wasser. Überall Wasser. Dave weint. „Beautiful“, sagt er.', schlecht: 'Der Anlauf war gut. Dann kam die nasse Stelle.', sw: { erholung: -8, zustand: { 'gaeste-zerrung': 90 } } },
    { text: 'Viktor vorschicken', wenn: { team: 'viktor' }, p: 2, basis: 0.05, gut: 'Er springt. Er springt wirklich. Niemand wird es uns glauben.', schlecht: 'Viktor sagt, er hat ein Attest. Er zeigt es sogar. Es ist laminiert.', gw: { tagebuch: 'Viktor ist gesprungen. Ins Wasser. Es gibt keine Fotos.' } }])],
  sieg: { ab: 5, sagt: 'Neun, neun, zehn! Der Engländer hat sein Bier als Punktzahl hochgehalten.', wirkung: { ...POKAL, laune: 12, ruf: { englaender: 4 }, tagebuch: 'Den Arschbomben-Wettbewerb gewonnen. England hat gratuliert. Einzeln.' } },
  mitte: { ab: 1, sagt: 'Sechs, sieben, Bier. Respektables Mittelfeld.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 5, ruf: { englaender: 1 } } },
  unten: { sagt: 'Die Jury schaut betreten aufs Wasser. Es hat sich kaum bewegt.', wirkung: { tagebuch: 'Beim Arschbomben-Wettbewerb das Wasser kaum gestört.' } } });

const wurf = (sagt, extra = []) => ({ sagt, wahl: [
  { text: 'Auf die Zwanzig', p: 1, basis: 0.62, x: { zustand: { angeheitert: 0.1 } }, gut: 'Zwanzig! „Steady hand“, sagt Kev.', schlecht: 'Die Eins. Direkt daneben. Dafür ist sie da.' },
  { text: 'Auf die Mitte', p: 3, basis: 0.26, x: { zustand: { angeheitert: 0.08 } }, gut: 'BULLSEYE! Drei Männer umarmen dich. Einer davon ist nass.', schlecht: 'Der Pfeil steckt. Im Kicker.', gw: { effekt: { art: 'jubelt', gruppe: true, r: 7 }, ruf: { englaender: 2 } } }, ...extra] });
const DART = spiel({ kurz: 'dart', name: 'Dartturnier', bild: 'dart', voll: 'Keine spitzen Sachen für dich. Kev sagt das. KEV sagt das.',
  start: ['Dartturnier gegen England. Drei Pfeile. Hinter der Scheibe hängt ein Fernseher. Hing.', 'Die Regeln sind auf Englisch. Die Flüche auch.'],
  runden: [wurf('Erster Pfeil. Dave stellt sich neben die Scheibe. „I trust you, mate.“'), wurf('Zweiter Pfeil. Jemand fängt an zu singen. Es hat mit dir zu tun.', [{ text: 'Erst eine Runde Dosenbier hinstellen', wenn: { hat: 'dosenbier' }, kostet: { dosenbier: 1 }, p: 2, basis: 0.9, gut: 'Sie zählen großzügig. Sehr großzügig. „One hundred and eighty!“', schlecht: 'Sie trinken es. Dann zählen sie wieder normal.', w: { ruf: { englaender: 3 }, merkeBei: { [E]: { bier: '+1' } } } }]),
    wurf('Letzter Pfeil. Es ist still. In einer Sportsbar. Das ist noch nie vorgekommen.', [{ text: 'Mit links', p: 4, basis: 0.15, gut: 'Mit links! In die Mitte! Sie tragen dich einmal um den Billardtisch.', schlecht: 'Der Kellner hat ein neues Loch im Tablett. Er sagt nichts. Er zeigt es dir nur.', sw: { ruf: { personal: -1 } }, gw: { ruf: { englaender: 5 } } }])],
  sieg: { ab: 5, sagt: '„And the winner is … the GERMAN!“ Kurze Pause. Dann Jubel. Ehrlicher Jubel.', wirkung: { ...POKAL, gib: { 'gaeste-pokal': 1, dosenbier: 2 }, laune: 10, ruf: { englaender: 6 }, tagebuch: 'Das Dartturnier gegen England gewonnen. Beim Elfmeterschießen hätte es keiner gewundert.' } },
  mitte: { ab: 2, sagt: 'Ordentlich. Du darfst dich setzen. An ihren Tisch.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 5, ruf: { englaender: 2 }, pegel: 8 } },
  unten: { sagt: 'Der Kicker hat drei Löcher. Du hast null Punkte. Einer singt für dich. Es ist kein nettes Lied.', wirkung: { ruf: { englaender: 1 }, tagebuch: 'Beim Dart nur den Kicker getroffen. Die Engländer lieben uns dafür.' } } });

const ball = (sagt, extra = []) => ({ sagt, wahl: [
  { text: 'Baggern', p: 1, basis: 0.68, gut: 'Hoch, sauber, zum Mitspieler. Er ist so überrascht, dass er trifft.', schlecht: 'Der Ball geht senkrecht nach oben. Er bleibt lange weg.' },
  { text: 'Schmettern', p: 3, basis: 0.3, x: { zustand: { pappsatt: -0.1 } }, gut: 'Bumm. Der Ball steckt im Sand. Der Gegner auch.', schlecht: 'Du springst, der Ball nicht. Sand im Mund.' }, ...extra] });
const VOLLEY = spiel({ kurz: 'volleyball', wind: true, name: 'Beachvolleyball', bild: 'volleyball', dauert: 12, voll: 'Du hältst das Netz für eine Hängematte. Such dir eine echte.',
  start: ['Wir sind fünf. Wir brauchen sechs. Du hast zwei Arme. Du bist qualifiziert.', 'Sportler gegen Junggesellen. Du stehst dazwischen. Such dir eine Seite.'], anfang: { satt: -6 },
  runden: [ball('Erster Ball. Von drüben ruft jemand „MEIN!“. Es ist nicht seiner. Es ist deiner.'), ball('Zweiter Ball. Er kommt aus der Sonne. Man hört ihn nur.', [{ text: 'Mit dem Kopf', p: 2, basis: 0.42, gut: 'Kopfball! Die Junggesellen knien im Sand. „He’s one of us!“', schlecht: 'Mit dem Gesicht. Der Animateur sagt: „Zählt.“ Er meint es nett.', gw: { ruf: { englaender: 2 } }, sw: { erholung: -4 } }]),
    ball('Matchball. Der Animateur zählt falsch. Zu euren Gunsten. Keiner sagt etwas.', [{ text: 'Hechten', p: 4, basis: 0.2, gut: 'Du fliegst. Du FLIEGST. Der Ball lebt. Das Spiel ist aus. Der Sand ist überall.', schlecht: 'Du bist gehechtet. Der Ball war auf der anderen Seite.', sw: { zustand: { 'gaeste-zerrung': 90 } } }])],
  sieg: { ab: 5, sagt: 'Sieg! Sechs Leute, die sich nicht kennen, liegen sich in den Armen.', wirkung: { gib: { 'gaeste-chip': 3 }, laune: 12, erholung: -4, merkeBei: { 'gaeste-sportler': { spiel: '+1' } }, zustand: { 'gaeste-beschwingt': 120 }, tagebuch: 'Beachvolleyball gewonnen. Den Sand finden wir an Weihnachten noch.' } },
  mitte: { ab: 2, sagt: 'Verloren, aber mit Haltung. Und mit Sand.', wirkung: { gib: { 'gaeste-chip': 1 }, laune: 5, merkeBei: { 'gaeste-sportler': { spiel: '+1' } } } },
  unten: { sagt: 'Die Sportler bedanken sich höflich und fragen, ob du morgen vielleicht Schiedsrichter sein möchtest.', wirkung: { tagebuch: 'Beim Volleyball zum Schiedsrichter befördert worden. Für morgen.' } } });

// ---------- Kurse: Man stellt sich nach vorn (Würfel) oder nach hinten (sicher), dann macht die Gruppe sichtbar mit ----------
const kurs = ({ kurz, id = kurz, name, bild, akt = `gaeste-kurs-${kurz}`, start, vorn, extra = [], voll = 'Im Stehen? Du? Setz dich. Die Animateurin winkt dir nachher einzeln zu.' }) => ({
  id: `gaeste-spiel-${id}`, name, bild: BILD(bild), rede: [
    { id: 'voll', wenn: { zustand: 'voll' }, sagt: voll, wahl: [ZUSCHAUEN] },
    { id: 'schon', wenn: heute(MIT(kurz)), sagt: ['Einmal am Tag reicht. Das sagen auch deine Knie.', 'Du hast deinen Stempel. Lass den anderen auch etwas Schweiß.'], wahl: [ZUSCHAUEN] },
    { id: 'start', sagt: start, wahl: [
      { text: vorn.text, wenn: { einmal: `gaeste-vorn-${kurz}` }, wirkung: { einmal: `gaeste-vorn-${kurz}` }, chance: { basis: vorn.basis, zustand: FORM, ...vorn.x }, gut: { sagt: vorn.gut, wirkung: { laune: 6, gib: { 'gaeste-chip': 1 }, ...vorn.gw }, tun: { aktivitaet: akt } }, schlecht: { sagt: vorn.schlecht, wirkung: BLAMAGE, tun: { aktivitaet: akt } } },
      ...extra.map(o => ({ ...o, tun: { aktivitaet: akt } })),
      { text: 'Hinten mitmachen', sagt: ['Hinten sieht dich keiner. Das denken alle, die hinten stehen.', 'Hinten ist Platz. Hinten ist immer Platz.'], tun: { aktivitaet: akt } }, ZUSCHAUEN, NEIN] }] });
const KURSE = [
  kurs({ kurz: 'fruehsport', name: 'Strandgymnastik', bild: 'fruehsport', start: ['Viertel nach acht. Arme kreisen, Hüfte kreisen, Blick zum Meer. Wer umfällt, liegt am Strand. Auch schön.', 'Der Frühschwimmer hat schon vierzig Bahnen. Er dehnt sich mitleidig.'],
    vorn: { text: 'Nach vorn, Übungen vormachen', basis: 0.5, gut: 'Alle machen dir nach. Auch das Niesen.', schlecht: 'Beim Standfußball mit dem eigenen Gleichgewicht verlierst du klar. Vierzehn Rentner stehen noch.', gw: { erholung: 4 } } }),
  kurs({ kurz: 'wassergymnastik', name: 'Wassergymnastik', bild: 'nudel', start: ['Rein, die Damen und Herren! Arme hoch! Das Wasser macht die Arbeit, ihr macht das Gesicht dazu!', 'Vierzehn Badekappen und eine Schaumstoffnudel zu wenig. Um die Nudel wird diskutiert.'],
    vorn: { text: 'In die erste Reihe, neben die Animateurin', basis: 0.45, gut: 'Du bist im Takt. Du bist als Einziger im Takt. Die Badekappen folgen dir.', schlecht: 'Links ist bei dir rechts. Zwei Rentnerinnen gehen unter. Kurz. Mit Haltung.', gw: { merkeBei: { [RENTNER]: { takt: '+1' } } } },
    extra: [{ text: 'Die Nudel an die Rentnerin abtreten', sagt: 'Sie klemmt sie sich unter den Arm und sagt: „Der ist erzogen.“ Das ganze Becken hat es gehört.', wirkung: { merkeBei: { [RENTNER]: { hilfe: '+1' } }, laune: 3 } }] }),
  kurs({ kurz: 'trockengym', name: 'Gymnastik ohne Wasser', bild: 'fruehsport', start: ['Dieselben Übungen, kein Wasser. Jetzt merkt man, was das Wasser alles gemacht hat.', 'Zwischen den Sofas ist Platz für zwölf. Es sind zwanzig. Vorsicht mit den Armen.'],
    vorn: { text: 'Auf die Bühne, neben das Klavier', basis: 0.42, gut: 'Der Barkeeper klatscht im Takt. Es ist der falsche, aber er meint es gut.', schlecht: 'Du triffst das Klavier. Mit dem Ellbogen. Es ist ein Akkord. Kein schöner.', gw: { effekt: { art: 'steigt', was: 'note', n: 4 } } } }),
  kurs({ kurz: 'aquajogging', name: 'Aquajogging', bild: 'nudel', start: ['Laufen, ohne anzukommen. Dreißig Minuten. Der Beckenrand bleibt, wo er ist.', 'Die Füße dürfen den Boden nicht berühren. Alle berühren den Boden. Keiner sagt es.'],
    vorn: { text: 'Den Frühschwimmer überholen', basis: 0.25, gut: 'Du ziehst vorbei. In Zeitlupe. Er guckt. In Zeitlupe.', schlecht: 'Du schluckst Wasser, drehst dich um die eigene Achse und kommst als Letzter dort an, wo du losgelaufen bist.', gw: { merkeBei: { 'gaeste-fruehschwimmer': { sieg: '+1' } } } } }),
  ...['tanzkurs', 'tanzkurs-halle'].map(id => kurs({ kurz: 'tanzkurs', id, akt: `gaeste-kurs-${id}`, name: 'Tanzkurs', bild: 'tanz', start: ['Eins, zwei, drei, Hüfte. Auf vier kommt nichts. Auf vier fällt immer einer um.', 'Es fehlt ein Partner. Es fehlt immer ein Partner. Alle gucken dich an.'],
    vorn: { text: 'Mit der Animateurin vortanzen', basis: 0.4, x: { traegt: { schick: 0.15 } }, gut: 'Drehung, Hüfte, Drehung. Jemand ruft „Olé!“. Es ist der Kellner. Er lässt den Kaffee stehen.', schlecht: 'Eins, zwei, Fuß. Ihr Fuß. Vor hundert Leuten. Sie lächelt weiter. Beruflich.', gw: { ruf: { personal: 1 }, effekt: { art: 'steigt', was: 'note', n: 6 } } },
    extra: [{ text: 'Eine Rentnerin auffordern', sagt: 'Sie führt. Sie hat immer geführt. Foxtrott, zu Salsa, ohne Diskussion.', wirkung: { merkeBei: { [RENTNER]: { tanz: '+1', hilfe: '+1' } }, laune: 5, effekt: { art: 'steigt', was: 'herz' } } }] })),
];
const uebung = (kurz, name, ort, x, id = kurz, wetter = null) => [`gaeste-kurs-${id}`, { form: 'dauer', name, ort, min: 25, sek: 8, wenn: { ereignis: `gaeste-${kurz}`, ...(wetter && { wetter }) }, sperre: 'Der Kurs ist vorbei. Du hast dich genau richtig verspätet.', ...x,
  ende: [{ wirkung: dabeiGewesen(kurz) }, { wirkung: { einmal: MIT(kurz), ...x.ende } }], abbruch: { laune: -2, merkeBei: { [ANIM]: { abgehauen: '+1' } } } }];

// ---------- Bingo: drei Zahlen je Karte, acht werden gezogen; man muss selbst aufpassen ----------
const ZAHLEN = { 3: 'aller guten Dinge', 7: 'sieben Junggesellen, einer fehlt', 11: 'zwei Strohhalme', 13: 'die Zimmernummer, die es nicht gibt', 21: 'Christians Grenze, mal eine Million', 34: 'Grad im Schatten, es gibt keinen Schatten', 42: 'die Antwort, die Frage kennt keiner',
  50: 'der Sonnenschutz, den keiner kauft', 64: 'das Alter, in dem man Reihe zwei bevorzugt', 70: 'plus siebzig Prozent', 77: 'zwei Angelhaken', 99: 'Luftballons, einer ist im Pool' };
const ALLE = Object.keys(ZAHLEN).map(Number);
const mische = (tag, salz) => ALLE.map((z, i) => [rnd(tag, hashStr(salz), i), z]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const ziehung = tag => mische(tag, 'bingo-trommel').slice(0, 8);
export const bingoKarte = (tag, nr) => mische(tag, `bingo-karte-${nr}`).slice(0, 3).sort((a, b) => a - b);
const BI = 'gaeste-spiel-bingo';
const bm = k => (k.s.merk[BI] ||= {});
const karten = k => (bm(k).zwei ? [0, 1] : [0]).map(nr => bingoKarte(k.l.tag, nr));
const hatAb = (k, nr, i) => !!((bm(k)[`ab${nr}`] || 0) & (1 << i));
export const bingoVoll = k => karten(k).some((_, nr) => (bm(k)[`ab${nr}`] || 0) === 7);
const zeigeKarten = k => karten(k).map((K, nr) => K.map((z, i) => (hatAb(k, nr, i) ? `[${z}]` : z)).join(' · ')).join('   und   ');
const kreuze = (k, z) => { let n = 0; karten(k).forEach((K, nr) => { const i = K.indexOf(z); if (i >= 0) { bm(k)[`ab${nr}`] = (bm(k)[`ab${nr}`] || 0) | (1 << i); n++; } }); return n; };
const RUF = { text: 'BINGO!', weiter: 'bingo' };
const BINGO = { id: BI, name: 'Bingo', bild: BILD('bingotrommel'), rede: [
  { id: 'voll', wenn: { zustand: 'voll' }, sagt: 'Du siehst jede Zahl doppelt. Das wäre ein Vorteil. Deshalb nicht.', wahl: [ZUSCHAUEN] },
  { id: 'schon', wenn: heute(MIT('bingo')), sagt: ['Eine Runde pro Tag. Sonst gewinnt die Dame aus der ersten Reihe nur viermal die Woche.', 'Die Trommel ruht. Die erste Reihe nicht.'], wahl: [ZUSCHAUEN] },
  { id: 'start', sagt: ['Drei Zahlen auf der Karte, acht aus der Trommel. Wer drei hat, ruft. Wer ruft und keine drei hat, wird hier nicht alt.', 'Die erste Reihe sitzt seit vier. Mit eigenen Stiften. In verschiedenen Farben.'], wahl: [
    { text: 'Eine Karte nehmen', wirkung: { einmal: MIT('bingo'), merke: { zwei: 0, ab0: 0, ab1: 0, patzer: 0, r: 0 } }, weiter: 'z1' },
    { text: 'Zwei Karten nehmen (100 Sats)', kostet: { sats: 100 }, pleite: 'Für zwei Karten reichen die Sats nicht.', zeige: 'immer', wirkung: { einmal: MIT('bingo'), merke: { zwei: 1, ab0: 0, ab1: 0, patzer: 0, r: 0 } }, weiter: 'z1' }, ZUSCHAUEN, NEIN] },
  ...Array.from({ length: 8 }, (_, i) => ({ id: `z${i + 1}`, nur: true, wirkung: { merke: { r: i + 1 } }, sagt: k => { const z = ziehung(k.l.tag)[i]; return `Zahl ${i + 1} von 8: die ${z}, ${ZAHLEN[z]}. ${bm(k).zwei ? 'Deine Karten' : 'Deine Karte'}: ${zeigeKarten(k)}`; }, wahl: [
    { text: 'Habe ich!', dauert: 3, wirkung: k => { if (!kreuze(k, ziehung(k.l.tag)[i])) { bm(k).patzer = (bm(k).patzer || 0) + 1; wirke({ laune: -1 }, k); } }, sagt: k => (karten(k).some(K => K.includes(ziehung(k.l.tag)[i])) ? 'Angekreuzt.' : 'Von links kommt ein Blick. „Das ist eine andere Zahl, junger Mann.“'), weiter: i < 7 ? `z${i + 2}` : 'letzte' },
    { text: 'Nicht dabei', dauert: 3, wirkung: k => { const z = ziehung(k.l.tag)[i]; if (karten(k).some((K, nr) => K.includes(z) && !hatAb(k, nr, K.indexOf(z)))) { if (k.s.merk[RENTNER]?.hilfe) { kreuze(k, z); bm(k).half = i + 1; } else bm(k).patzer = (bm(k).patzer || 0) + 1; } },
      sagt: k => { const z = ziehung(k.l.tag)[i]; return !karten(k).some(K => K.includes(z)) ? 'Weiter.' : bm(k).half === i + 1 ? 'Die Rentnerin beugt sich herüber und kreuzt für dich an. „Sie haben uns geholfen. Jetzt passen Sie auf.“' : 'Weiter. Hinter dir zieht jemand scharf die Luft ein.'; }, weiter: i < 7 ? `z${i + 2}` : 'letzte' }, RUF] })),
  { id: 'letzte', nur: true, sagt: k => `Die Trommel ist leer. ${bm(k).zwei ? 'Deine Karten' : 'Deine Karte'}: ${zeigeKarten(k)}`, wahl: [RUF, { text: 'Karte zurückgeben', weiter: 'trost' }] },
  { id: 'bingo', nur: true, sagt: k => (bingoVoll(k) ? 'BINGO! Es stimmt. Die erste Reihe prüft nach. Es stimmt immer noch. Du bekommst den Bademantel. Er passt keinem. Er passt dir.' : `Stille. „Zeigen Sie mal.“ ${zeigeKarten(k)}. Das ist kein Bingo. Das ist ein Hilferuf.`), wirkung: [
    { wirkung: dabeiGewesen('bingo') },
    { wenn: k => bingoVoll(k) && k.s.einmal['gaeste-bademantel'] == null, wirkung: { gib: { 'gaeste-bademantel': 1 }, nie: 'gaeste-bademantel' } },
    { wenn: k => bingoVoll(k), wirkung: { ...SIEG, gib: { 'gaeste-chip': 4 }, laune: 14, ruf: { personal: 1 }, merke: { gewonnen: '+1' }, effekt: [{ art: 'ruft', gruppe: true, text: 'BINGO!' }, { art: 'jubelt', gruppe: true, r: 8 }], tagebuch: 'BINGO. Vor der gesamten ersten Reihe. Sie grüßt jetzt nicht mehr.' } },
    { wenn: k => !bingoVoll(k), wirkung: BLAMAGE }, { wenn: k => !bingoVoll(k), wirkung: { tagebuch: 'Beim Bingo falsch gerufen. In der ersten Reihe wurde nach der Hausordnung verlangt.' } }] },
  { id: 'trost', nur: true, sagt: k => (bingoVoll(k) ? 'Die Rentnerin nimmt deine Karte, guckt, guckt noch einmal. „Das war Bingo.“ Pause. „War.“' : 'Die Dame aus der ersten Reihe hat gewonnen. Wieder. Es gibt einen Trostchip und einen Blick.'), wirkung: [{ wirkung: dabeiGewesen('bingo') }, { wenn: k => bingoVoll(k), wirkung: { laune: -6, tagebuch: 'Bingo gehabt und nicht gerufen.' } }] },
] };

// ---------- Quiz: drei Fragen am Abend, je Urlaubstag andere. Die Antworten erfährt man tagsüber von den Leuten ----------
export const FRAGEN = [ // die erste Antwort stimmt
  ['Wann liegen die ersten Handtücher auf Reihe eins?', ['Um sechs', 'Um acht', 'Um zehn']], ['Wie viele Bahnen hat der Minigolfplatz?', ['Sechs', 'Neun', 'Achtzehn']], ['Welche Minigolfbahn hat einen Vulkan?', ['Bahn vier', 'Bahn eins', 'Keine, das ist der Grill']],
  ['Womit besticht man einen Engländer?', ['Mit Dosenbier', 'Mit Tee', 'Mit Argumenten']], ['Welches Tier faltet die Putzkolonne am Montag?', ['Einen Schwan', 'Einen Elefanten', 'Einen Animateur']], ['Wann macht das Frühstück auf?', ['Um sieben', 'Um sechs', 'Wenn Hildegard klopft']],
  ['Was steht seit 2019 in Viktors Schrank?', ['Eine Tüte M&Ms', 'Ein Pokal', 'Ein Duschgel']], ['Um wie viel geht laut Christian alles nach oben?', ['Plus 70 Prozent', 'Plus 7 Prozent', 'Nach unten, sagt er nie']], ['Wo gibt es hier WLAN?', ['Nur in der Lobby', 'Am Strand', 'Im Zimmer, sagt der Prospekt']],
  ['Wer steht an den Salinen den ganzen Tag auf einem Bein?', ['Die Flamingos', 'Die Yogagruppe', 'Der Techniker']], ['Wie heißt der große Saal im Kongresszentrum?', ['Es Vedrà', 'Es Regnet', 'Tagomago']], ['Wie heißt der Junggeselle, der immer fehlt?', ['Gary', 'Dave', 'Kev']],
  ['Welchen Sonnenschutz kaufen die Engländer?', ['Faktor vier', 'Faktor fünfzig', 'Ein Hemd']], ['Wie viele Bitcoin gibt es höchstens?', ['21 Millionen', '70 Prozent mehr', 'Frag den DJ']], ['Was heißt „Nur für Personal“?', ['Du nicht', 'Du schon', 'Heute Buffet']],
];
export const quizFrage = (tag, n) => { const l = FRAGEN.map((f, i) => [rnd(tag, 4711, i), f]).sort((a, b) => a[0] - b[0])[n][1], start = Math.floor(rnd(tag, 815, n) * 3); return { frage: l[0], antworten: [0, 1, 2].map(i => l[1][(i + start) % 3]), richtig: (3 - start) % 3 }; };
const QU = 'gaeste-spiel-quiz', nachQuiz = n => (n < 2 ? `f${n + 2}` : 'ende');
const punkt = k => { const m = (k.s.merk[QU] ||= {}); m.p = (m.p || 0) + 1; };
const QUIZ = { id: QU, name: 'Quizabend', bild: BILD('quiz'), rede: [
  { id: 'voll', wenn: { zustand: 'voll' }, sagt: 'Du hast gerade „Lissabon“ gerufen. Es kam noch keine Frage.', wahl: [ZUSCHAUEN] },
  { id: 'schon', wenn: heute(MIT('quiz')), sagt: 'Morgen gibt es neue Fragen. Die Antworten liegen tagsüber überall herum. Man muss nur mit den Leuten reden.', wahl: [ZUSCHAUEN] },
  { id: 'start', sagt: ['Drei Fragen, alles über die Anlage. Wer tagsüber zugehört hat, gewinnt. Wer tagsüber gelegen hat, rät.', 'Am Nebentisch: England. Dahinter: das Paar, das sich streitet. In der Ecke: einer mit Buch. Der gewinnt immer.'], wahl: [{ text: 'Mitraten', wirkung: { einmal: MIT('quiz'), merke: { p: 0, betrug: 0 } }, weiter: 'f1' }, ZUSCHAUEN, NEIN] },
  ...[0, 1, 2].map(n => ({ id: `f${n + 1}`, nur: true, sagt: k => `Frage ${n + 1}: ${quizFrage(k.l.tag, n).frage}`, wahl: [
    ...[0, 1, 2].map(i => ({ text: k => quizFrage(k.l.tag, n).antworten[i], wirkung: k => { if (quizFrage(k.l.tag, n).richtig === i) punkt(k); }, sagt: k => { const f = quizFrage(k.l.tag, n); return f.richtig === i ? 'Richtig!' : `Falsch. Richtig wäre: ${f.antworten[f.richtig]}.`; }, weiter: nachQuiz(n) })),
    { text: 'Zum Mann mit dem Buch schielen', wenn: { merk: { [`${LESER}.buch`]: 1 } }, wirkung: k => punkt(k), sagt: 'Er dreht seinen Zettel ein Stück zu dir. Ohne aufzusehen. „Sie haben den Krimi gelesen. Das respektiere ich.“', weiter: nachQuiz(n) },
    { text: 'Bei den Engländern abschreiben', wenn: { ruf: { englaender: 3 } }, wirkung: k => { if (rnd(k.l.tag, 99, n) < 0.3) punkt(k); }, sagt: k => (rnd(k.l.tag, 99, n) < 0.3 ? 'Da steht die richtige Antwort. Sie wissen selbst nicht, warum.' : 'Da steht „Geoff Hurst“. Da steht immer „Geoff Hurst“.'), weiter: nachQuiz(n) },
    { text: 'Das Handy unter dem Tisch', chance: { kunst: 'technik', basis: 0.35, zustand: { betrunken: -0.2 }, traegt: { sonnenbrille: 0.1 } }, gut: { sagt: 'Ein Balken WLAN. Er reicht.', wirkung: k => punkt(k), weiter: nachQuiz(n) }, schlecht: { sagt: 'Der Ton ist an. Es ist eine Sprachnachricht. Laut. Du bist raus.', wirkung: { merke: { p: 0, betrug: 1 }, ruf: { personal: -1 } }, weiter: 'ende' } }].map(o => ({ ...o, dauert: 10 })) })),
  { id: 'ende', nur: true, sagt: k => { const m = k.s.merk[QU] || {}; return m.betrug ? 'Disqualifiziert. Dein Name wird vorgelesen. Zweimal.' : m.p >= 3 ? 'Drei von drei! Der Mann mit dem Buch klappt es zu. Zum ersten Mal in dieser Woche.' : m.p ? `${m.p} von drei. England hat eine. Das reicht für Platz zwei.` : 'Null von drei. England hat eine. England singt.'; }, wirkung: [
    { wirkung: dabeiGewesen('quiz') }, { wenn: { merk: { p: 3 } }, wirkung: { ...SIEG, ...POKAL, gib: { 'gaeste-pokal': 1, 'gaeste-chip': 3 }, laune: 12, ruf: { personal: 2 }, merkeBei: { [LESER]: { quiz: '+1' }, [ANIM]: { sieg: '+1' } }, tagebuch: 'Das Quiz gewonnen. Drei von drei. Weil wir tagsüber mit den Leuten reden.' } },
    { wenn: { merk: { p: [1, 2] } }, wirkung: { gib: { 'gaeste-chip': 1 }, laune: 4 } }, { wenn: { merk: { p: { bis: 0 } } }, wirkung: BLAMAGE }, { wenn: { merk: { p: { bis: 0 } } }, wirkung: { ruf: { englaender: 1 }, tagebuch: 'Beim Quiz hinter England gelandet. Es gibt keinen Rang dahinter.' } }] },
] };

// Punkte an den Orten: nur da, solange die Animation läuft
const an = (S, laeuft, stelle, wenn = {}) => ({ ...S, ...stelle, zeichen: 'stern', wenn: { ereignis: laeuft, ...wenn } });
export const punkteVon = programm => [...[BOGEN, BOCCIA, MINIGOLF, BOMBE, DART, VOLLEY, BINGO, QUIZ, ...KURSE].map(S => {
  const kurz = S.id.slice('gaeste-spiel-'.length), halle = kurz === 'tanzkurs-halle', p = programm.find(x => x.kurz === (halle ? 'tanzkurs' : kurz));
  return an(S, p.id, halle ? { ort: 'lobby-palace.buehne', platz: 'buehne' } : p.stelle, kurz === 'tanzkurs' ? { wetter: 'schoen' } : halle ? { nicht: { wetter: 'schoen' } } : {});
})];

export const aktivitaeten = Object.fromEntries([
  uebung('fruehsport', 'Strandgymnastik', 'volleyball', { text: 'Arme kreisen. Hüfte kreisen. Die Möwe kreist auch.', haltung: 'steht', wirkt: { erholung: 24, kater: -50, laune: 14, satt: -12, sonne: 6 }, ende: { zustand: { 'gaeste-beschwingt': 120 }, tagebuch: 'Vor dem zweiten Kaffee schon Arme gekreist.' } }),
  uebung('wassergymnastik', 'Wassergymnastik', 'pool-palace', { text: 'Und hoch! Und runter! Und lächeln!', im: 'wasser', wirkt: { erholung: 36, nass: 220, laune: 20, satt: -15, kater: -20, sonne: 10 }, ende: { zustand: { 'gaeste-beschwingt': 90 }, effekt: { art: 'spritzt', gruppe: true }, tagebuch: 'Wassergymnastik mit vierzehn Badekappen. Wir waren die ohne.' } }),
  uebung('trockengym', 'Gymnastik ohne Wasser', 'lobby-palace', { text: 'Und hoch! Und runter! Vorsicht, die Lampe!', haltung: 'steht', wirkt: { erholung: 18, laune: 16, satt: -16, kater: -20 }, ende: { zustand: { 'gaeste-beschwingt': 90 }, tagebuch: 'Wassergymnastik ohne Wasser. Die Lampe schwingt noch.' } }),
  uebung('aquajogging', 'Aquajogging', 'pool-ovalada', { text: 'Du läufst. Du bleibst. Du läufst.', im: 'wasser', min: 30, wirkt: { erholung: 21.7, nass: 183.3, laune: 8.3, satt: -20, kater: -25 }, ende: { zustand: { 'gaeste-beschwingt': 120 }, tagebuch: 'Eine halbe Stunde gelaufen. Strecke: null Meter.' } }),
  uebung('tanzkurs', 'Tanzkurs', 'the-stage', { text: 'Eins, zwei, drei, Hüfte.', haltung: 'steht', wirkt: { laune: 36, erholung: -6, satt: -14 }, ende: { zustand: { 'gaeste-beschwingt': 150 }, effekt: { art: 'steigt', was: 'note', n: 6, gruppe: true }, tagebuch: 'Tanzkurs. Die Hüfte kommt auf vier. Bei uns kam sie auf sieben.' } }),
  uebung('tanzkurs', 'Tanzkurs', 'lobby-palace', { text: 'Eins, zwei, drei, Klavier.', haltung: 'steht', wirkt: { laune: 36, erholung: -6, satt: -14 }, ende: { zustand: { 'gaeste-beschwingt': 150 }, effekt: { art: 'steigt', was: 'note', n: 6, gruppe: true }, tagebuch: 'Tanzkurs in der Halle, draußen Regen. Fast romantisch. Bis auf die Füße.' } }, 'tanzkurs-halle'),
  ['gaeste-zuschauen', { form: 'dauer', name: 'Zuschauen', text: 'Klatschen ist auch Sport.', haltung: 'steht', min: 15, sek: 5, wirkt: { laune: 20, erholung: 10 }, ende: { zaehle: 'gaeste-publikum', merkeBei: { [ANIM]: { publikum: '+1' } }, ruf: { personal: 1 }, effekt: { art: 'jubelt', gruppe: true, r: 7 } }, abbruch: {} }],
]);
