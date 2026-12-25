// Ibiza-Welt, Paket „strand“, Punkt 17 (erster Teil): Strandverkäufer mit Runde, Masche und Handeln (Würfel in Stufen, Ware mit Nutzen
// oder Reinfall), die Strandstreife, die sie vertreibt, und Michas Stand vom Handtuch aus (Karte, Kundschaft, Nachschub, Schmiere stehen,
// Verpfeifen). Die Figur familie-micha gehört dem Paket „familie“: Der Stand liegt immer neben ihm, wo er am Strand sitzt.
import { stellen, wirke } from '../kern.js';
import { BILD, DRAUSSEN, DRINNEN } from './hilfe.js';

const BASAR = 'strand-basar', KATALOG = 'strand-katalog', MICHA = 'familie-micha', STREIFE = { ereignis: 'strand-streife' };
const HAENDLER = ['brillenmann', 'tuchfrau', 'obstmann', 'masseurin', 'zopffrau', 'luftmann'].map(x => `strand-${x}`);
const ALLEN = m => ({ merkeBei: Object.fromEntries(HAENDLER.map(h => [h, m])) }); // Verkäufer reden miteinander: Was einer weiß, wissen alle

// ---------- Handeln ----------
// Eine Ware: { id, name, preis, sagt (Anpreisung), wirkung, gekauft (Text), tun }. Das Gespräch läuft in Stufen: voller Preis → „Die Hälfte!“ →
// „Noch weniger“; weggehen ist auch ein Angebot. Wer zu dreist ist (merk sauer), bekommt an dem Stand nichts mehr, bis ein Bier fließt.
const HANDEL = { zustand: { betrunken: -0.2, sonnenbrand: -0.1, 'strand-zoepfe': 0.1, 'strand-motiviert': 0.15 }, traegt: { 'strand-tuch': 0.05 }, hat: { 'strand-uhr': 0.05 } };
const rund = n => Math.max(10, Math.round(n / 10) * 10);
function waren(liste) {
  return liste.flatMap(w => {
    const kauf = (text, preis, sagt = w.gekauft, extra = {}) => ({ text: `${text} (${rund(preis)} Sats)`, kostet: { sats: rund(preis) }, pleite: 'So viel hast du nicht dabei.', zeige: 'immer', sagt,
      wirkung: [{ wirkung: { ...w.wirkung, zaehle: 'strand-gekauft', merke: { gekauft: '+1', ...extra }, sammle: { [BASAR]: `strand-b-${w.id}` } } }, ...(w.danach || [])], ...(w.tun && { tun: w.tun }) });
    const weg = { text: 'Doch nicht.', sagt: 'Morgen ist es teurer. Oder billiger. Komm wieder.' };
    return [
      { id: w.id, nur: true, sagt: w.sagt, wahl: [
        kauf('Kaufen', w.preis, undefined, { voll: '+1' }),
        { text: 'Die Hälfte!', dauert: 3, chance: { kunst: 'handeln', basis: 0.45, ...HANDEL }, gut: { sagt: 'Du ruinierst mich.', weiter: `${w.id}-halb` }, schlecht: { sagt: 'Die Hälfte? Dafür bekommst du die Tüte.', weiter: `${w.id}-fest` } },
        { text: 'Kopf schütteln und weggehen', chance: { basis: 0.4, zustand: { betrunken: -0.15, nass: -0.1 } }, gut: { sagt: 'Schritte im Sand. „Warte! Für dich, letzter Preis!“', weiter: `${w.id}-klein` }, schlecht: { sagt: 'Hinter dir bleibt es still. Der Trick ist hier bekannt.', wirkung: { laune: -1 } } },
        { text: 'Ramona handeln lassen', dauert: 3, wenn: { team: 'ramona', einmal: 'strand-ramona-handel' }, wirkung: { einmal: 'strand-ramona-handel' }, sagt: 'Ramona sagt nichts. Ramona hebt eine Augenbraue und eine Kundenkarte. Der Preis fällt von allein.', weiter: `${w.id}-klein` },
        weg] },
      { id: `${w.id}-halb`, nur: true, sagt: 'Halber Preis. Aber erzähl es keinem.', wahl: [
        kauf('Nehmen', w.preis / 2),
        { text: 'Noch weniger.', dauert: 3, chance: { kunst: 'handeln', basis: 0.3, ...HANDEL }, gut: { sagt: 'Meine Kinder weinen. Ich habe keine Kinder. Trotzdem.', weiter: `${w.id}-klein` }, schlecht: { sagt: 'Jetzt ist er beleidigt. Die Ware auch.', wirkung: { merke: { sauer: '+1' }, laune: -2 } } }, weg] },
      { id: `${w.id}-klein`, nur: true, sagt: 'Letzter Preis. Wirklich. Wie vorhin, nur ehrlich.', wahl: [kauf('Nehmen', w.preis * 0.3), weg] },
      { id: `${w.id}-fest`, nur: true, sagt: 'Der Preis steht. Wie die Sonne.', wahl: [
        kauf('Dann eben voll', w.preis, undefined, { voll: '+1' }),
        { ...kauf('Dosenbier drauflegen', w.preis * 0.6), kostet: { sats: rund(w.preis * 0.6), dosenbier: 1 }, pleite: 'Dafür brauchst du die Sats und ein Dosenbier.' }, weg] },
    ];
  });
}
const RUNDE = ['strand-palace', 'wassersport', 'strand-mitte', 'strand-nassau', 'strand-ost'], VERSTECK = ['volleyball', 'strand-beachouse', 'strand-tanit'];
const dreh = (l, n) => [...l.slice(n), ...l.slice(0, n)];
function haendler({ id, name, bild, start = 0, von = '10:00', bis = '18:00', takt = 25, ruft, masche, liste, regen, vorweg = [], extra = [], nah = [], look }) {
  const kauf = liste.map(w => ({ text: `${w.name} (${w.preis} Sats)`, wenn: w.wenn, weiter: w.id }));
  return { id: `strand-${id}`, name, bild: BILD(bild), zeigName: true, tags: ['strand-haendler'], look,
    // Bei der Streife liegt ein Handtuch im Sand, wo eben noch ein Verkäufer stand (als.form: nur das Ding ist zu sehen)
    tag: [{ von: '05:30', weg: true }, { von, runde: dreh(VERSTECK, start % 3), takt, wenn: { ...STREIFE, ...DRAUSSEN }, als: { form: 'handtuch', farbe: '#F2C94C' }, tut: 'liegt unter einem Handtuch' },
      { von, runde: dreh(RUNDE, start % 5), platz: 'verkauf', takt, wenn: DRAUSSEN, tut: 'zieht über den Strand' }, regen ? { von, ...regen } : { von, weg: true }, { von: bis, weg: true }],
    nah: [{ wenn: { tut: 'liegt unter einem Handtuch' }, r: 3, sagt: 'Pst. Ich bin ein Handtuch.', einmal: 'besuch' }, { wenn: { merk: { sauer: 2 } }, r: 3, sagt: '*schaut aufs Meer*', einmal: 'tag' }, ...nah,
      { wenn: { tut: 'zieht über den Strand' }, r: 5, kommt: true, sagt: ruft, einmal: 'tag' }, { r: 3, sagt: ruft, einmal: 'besuch' }],
    plausch: [['Streife?', 'Noch nicht.'], ['Wie läuft es?', 'Engländer kaufen nichts. Die haben schon alles auf der Liege.'], ['Der da handelt hart.', 'Der da zahlt am Ende immer.']],
    rede: [
      { wenn: { tut: 'liegt unter einem Handtuch' }, sagt: 'Unter dem Handtuch atmet jemand. „Geh weiter. Ich bin Deko.“', wahl: [
        { text: 'Dazulegen und unauffällig aussehen', dauert: 5, chance: { basis: 0.6, zustand: { betrunken: -0.2 }, hat: { handtuch: 0.2 }, traegt: { sonnenbrille: 0.1 } }, wenn: { einmal: 'strand-gedeckt' }, zeige: 'immer', sperre: 'Heute hast du schon jemanden gedeckt.',
          gut: { sagt: 'Die Streife geht vorbei. Unter dem Tuch streckt sich eine Hand heraus und schüttelt deine. So etwas spricht sich herum.', wirkung: { einmal: 'strand-gedeckt', ...ALLEN({ freund: '+1', sauer: 0 }), laune: 5, zaehle: 'strand-gedeckt', tagebuch: 'Einen Strandverkäufer vor der Streife gedeckt.' } },
          schlecht: { sagt: 'Ihr liegt auffällig unauffällig. Die Streife notiert zwei Handtücher.', wirkung: { einmal: 'strand-gedeckt', ruf: { personal: -2 }, ...ALLEN({ freund: '+1' }), laune: -2 } } },
        { text: 'Der Streife winken', sagt: 'Das Handtuch steht auf und rennt. Die Streife hinterher. Es wird dich nicht vergessen.', wirkung: { ruf: { personal: 2 }, merke: { sauer: 3 }, zaehle: 'strand-verpfiffen', komm: ['strand-streife'], tagebuch: 'Einen Strandverkäufer verpfiffen. Der Strand schaut jetzt weg.' } },
        { text: 'Weitergehen' }] },
      ...vorweg,
      { wenn: { merk: { sauer: 2 } }, sagt: 'Für dich heute nicht. Ich habe Stolz. Und ein Gedächtnis.', wahl: [
        { text: 'Dosenbier geben', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Stolz ist relativ. Was brauchst du?', wirkung: { merke: { sauer: 0 } } }, { text: 'Dann nicht.' }] },
      { sagt: k => ((k.s.merk[`strand-${id}`]?.freund || 0) > 0 ? 'Mein Freund mit dem Handtuch! Für dich: Freundschaftspreis.' : (k.s.merk[`strand-${id}`]?.voll || 0) > 1 ? 'Mein bester Kunde! Der ohne Handeln!' : Array.isArray(masche) ? masche[(k.l.tag + (k.s.merk[`strand-${id}`]?.n || 0)) % masche.length] : masche), wahl: [
        ...liste.map(w => ({ text: `${w.name} zum Freundschaftspreis`, wenn: [{ eins: [{ merk: { freund: 1 } }, { flag: 'strand-ehrenhaendler' }] }, w.wenn || {}], weiter: `${w.id}-klein` })),
        ...kauf.map(o => ({ ...o, wenn: [{ nicht: { eins: [{ merk: { freund: 1 } }, { flag: 'strand-ehrenhaendler' }] } }, o.wenn || {}] })), ...extra, { text: 'Nein danke.', sagt: ['Nein heißt morgen.', 'Kein Problem. Ich komme alle zwei Stunden wieder.'] }] },
      ...waren(liste)] };
}

const figuren = [
  haendler({ id: 'brillenmann', name: 'Ray', bild: 'brillenmann', start: 0, ruft: 'Brille, Brille! Gute Brille!', masche: ['Original. Fast. Der Buchstabe hinten ist nur umgefallen.', 'Heute Brille, morgen auch Brille. Ich bin spezialisiert.'],
    liste: [
      { id: 'brille', name: 'Designerbrille', preis: 400, sagt: 'Italienisches Design. Chinesische Ausführung. Spanische Sonne. Die Brille ist weit gereist.', gekauft: 'Sitzt. Ein Bügel ist länger. Das ist die Linie.', wirkung: { gib: { 'strand-brille': 1 }, trage: 'strand-brille', laune: 4 } },
      { id: 'uhr', name: 'Taucheruhr', preis: 900, wenn: { nicht: { hat: 'strand-uhr' } }, sagt: 'Wasserdicht bis zum ersten Wasser. Der Sekundenzeiger ist aufgemalt, dafür geht er nie nach.', gekauft: 'Schwer am Handgelenk. Man sieht dir an, dass du wichtig bist oder reingefallen.', wirkung: { gib: { 'strand-uhr': 1 }, laune: 5 } },
      { id: 'schirm', name: 'Regenschirm', preis: 300, wenn: DRINNEN, sagt: 'Eben waren es noch Sonnenschirme. Der Markt ist beweglich.', gekauft: 'Er geht auf. Er geht nicht mehr zu. Für heute reicht das.', wirkung: { gib: { 'strand-schirm': 1 }, trage: 'strand-schirm' } }],
    regen: { ort: 'vorfahrt-palace', platz: 'treff', tut: 'verkauft Regenschirme' },
    nah: [{ wenn: { traegt: { tag: 'sonnenbrille' } }, r: 4, sagt: 'Die Brille da? Gefälscht! Meine ist echt gefälscht.', einmal: 'tag' }],
    vorweg: [{ wenn: { hat: 'strand-brille-kaputt' }, sagt: 'Ich sehe, du hast jetzt ein Monokel. Sehr elegant. Reklamation? Wort kenne ich nicht.', wahl: [
      { text: 'Umtausch! Sofort!', dauert: 3, kostet: { 'strand-brille-kaputt': 1 }, chance: { kunst: 'handeln', basis: 0.45, zustand: { 'strand-motiviert': 0.2, betrunken: -0.1 }, ruf: { personal: 0.01 } },
        gut: { sagt: 'Gut, gut. Leise. Die Kundschaft hört zu. Hier, neue Brille. Garantie bis zum Abendessen.', wirkung: { gib: { 'strand-brille': 1 }, laune: 5 } }, schlecht: { sagt: 'Er nimmt die kaputte zurück und verkauft sie vor deinen Augen einem Engländer. Als Monokel.', wirkung: { laune: -4 } } },
      { text: 'Zeig, was du sonst hast.', wirkung: { nimm: { 'strand-brille-kaputt': 1 } }, sagt: 'So ist es richtig. Alte Brille weg, neue Chance.' }] }] }),
  haendler({ id: 'tuchfrau', name: 'Amparo', bild: 'tuchfrau', start: 1, ruft: 'Tücher! Schöne Tücher!', masche: ['Ein Tuch ist Rock, Decke, Vorhang und Ausrede. Alles in einem.', 'Fühl mal. Nicht so fest, dann geht die Farbe ab.'],
    liste: [
      { id: 'tuch', name: 'Wickeltuch', preis: 350, sagt: 'Damit kommst du in jedes Restaurant. Zweimal gewickelt ist es eine lange Hose, sagt der Kellner. Einmal gewickelt ist es Mut.', gekauft: 'Gewickelt. Es gilt als lange Hose, solange du nicht tief atmest.', wirkung: { gib: { 'strand-tuch': 1 }, trage: 'strand-tuch', laune: 3 } },
      { id: 'handtuch', name: 'Strandhandtuch', preis: 250, sagt: 'Mit Inselkarte. Die Insel stimmt nicht, aber das Meer ist richtig.', gekauft: 'Ein Handtuch mehr. In dieser Anlage ist das Grundbesitz.', wirkung: { gib: { handtuch: 1 }, laune: 1 } }],
    vorweg: [{ wenn: { zustand: 'strand-abgefaerbt' }, einmal: 'tag', sagt: 'Oh. Blaue Beine. Das Tuch war nur für trockene Menschen. Steht aber nicht dran.', wahl: [
      { text: 'Geld zurück!', dauert: 3, chance: { kunst: 'handeln', basis: 0.35, zustand: { 'strand-motiviert': 0.2 } }, gut: { sagt: 'Halb Geld, halb Freundschaft. Hier, 150.', wirkung: { sats: 150, laune: 3 } }, schlecht: { sagt: 'Blau ist die Farbe des Meeres. Andere zahlen extra.', wirkung: { laune: -2 } } },
      { text: 'Steht mir.', sagt: 'Endlich ein Kunde mit Stil.', wirkung: { laune: 2, merke: { freund: '+1' } } }] }] }),
  haendler({ id: 'obstmann', name: 'Ximo', bild: 'obstmann', start: 2, ruft: 'Melone! Coco! Melone!', masche: ['Heute geschnitten. Oder gestern. Auf jeden Fall geschnitten.', 'Vitamine! Der Rest der Anlage hat nur Schirmchen.'],
    liste: [
      { id: 'melone', name: 'Melone im Becher', preis: 120, sagt: 'Süß, kalt, gesund. Zwei von drei garantiert.', gekauft: 'Der Saft läuft bis zum Ellbogen. So muss das.', wirkung: { satt: 14, kater: -10, laune: 3, zaehle: 'strand-obst', dauert: 10 }, danach: [{ wirkung: { zufall: [{ p: 0.22, wirkung: { zustand: { 'strand-magen': 90 }, tagebuch: 'Die Melone vom Strand war von gestern. Von welchem Gestern, ist offen.' } }] } }] },
      { id: 'kokos', name: 'Kokosnuss mit Schuss', preis: 220, sagt: 'Mit Strohhalm. Der Schuss ist aus eigener Herstellung. Keine Fragen.', gekauft: 'Schmeckt nach Urlaub und ein wenig nach Lack.', wirkung: { pegel: 20, satt: 6, laune: 5, zaehle: 'strand-obst', dauert: 10 } }],
    extra: [{ text: 'Machete ausleihen?', wenn: { zustand: 'betrunken' }, sagt: 'Nein. Dir gebe ich nicht mal den Löffel.', wirkung: { laune: -1 } }] }),
  haendler({ id: 'masseurin', name: 'Lien', bild: 'masseurin', start: 3, takt: 30, ruft: 'Massage? Schulter ist wie Beton.', masche: ['Du sitzt schief. Du stehst schief. Du schaust schief. Leg dich hin.', 'Zehn Minuten, und du weißt wieder, wo dein Rücken wohnt.'],
    liste: [
      { id: 'massage', name: 'Rückenmassage', preis: 500, sagt: 'Mit Öl, mit Ellbogen, mit Verantwortung. Tut es weh, wirkt es. Tut es nicht weh, war es das falsche Bein.', gekauft: 'Hinlegen. Gesicht ins Handtuch. Nicht reden.', wirkung: { laune: 1 }, tun: { aktivitaet: 'strand-massage' } },
      { id: 'aloe', name: 'Aloe gegen Sonnenbrand', preis: 200, wenn: { zustand: 'sonnenbrand' }, sagt: 'Von der Pflanze hinter dem Volleyballfeld. Die Pflanze weiß es noch nicht.', gekauft: 'Kalt. So kalt. Du sagst ein Wort, das die Möwen verstehen.', wirkung: { sonne: -35, laune: 4, dauert: 3 } }],
    nah: [{ wenn: { zustand: 'sonnenbrand' }, r: 5, kommt: true, sagt: 'Oh. Oh oh. Ich habe Aloe.', einmal: 'tag' }] }),
  haendler({ id: 'zopffrau', name: 'Awa', bild: 'zopffrau', start: 4, takt: 30, ruft: 'Zöpfe! Mit Perlen!', masche: ['Zöpfe gehen bei jedem. Bei dir dauert es nur kürzer.', 'Drei Tage hält es. Das Foto hält länger.'],
    liste: [{ id: 'zoepfe', name: 'Zöpfe mit Perlen', preis: 300, wenn: { ohne: 'strand-zoepfe' }, sagt: 'Setz dich. Nicht zappeln. Bei wenig Haar nehme ich weniger Perlen, aber mehr Geduld.', gekauft: 'Es ziept. Es klimpert. Du bist jetzt offiziell im Urlaub.', wirkung: { flag: { 'strand-zopf': 3 }, laune: 8, dauert: 40, tagebuch: 'Zöpfe mit Perlen flechten lassen. Freiwillig und nüchtern. Fast.' } }],
    extra: [{ text: 'Ein paar Perlen gegen Muscheln tauschen', dauert: 10, wenn: { zustand: 'strand-zoepfe' }, kostet: { 'strand-muschel': 2 }, zeige: 'immer', sperre: 'Erst brauchst du Zöpfe.', pleite: 'Dafür nimmt sie zwei Muscheln.', sagt: 'Neue Perlen, hält noch einen Tag länger. Die Muscheln verkauft sie weiter. Als antik.', wirkung: { flag: { 'strand-zopf': '+1' }, laune: 4 } }] }),
  haendler({ id: 'luftmann', name: 'Benno', bild: 'luftmann', start: 5, ruft: 'Luft! Ich verkaufe Luft!', masche: ['Ehrliches Geschäft: Ich verkaufe Luft mit Plastik drumherum.', 'Aufgeblasen wird vor Ort. Von mir. Seit elf Jahren. Mir ist oft schwindelig.'],
    liste: [
      { id: 'matratze', name: 'Luftmatratze', preis: 500, wenn: { nicht: { hat: 'strand-matratze' } }, sagt: 'Rosa, zwei Kammern, eine Seele. Trägt bis hundert Kilo oder bis zum ersten Seeigel.', gekauft: 'Sie liegt vorn am Wasser vor dem Palace bereit. Schau vorher auf die Flagge. Der Wind nimmt dich mit.', wirkung: { gib: { 'strand-matratze': 1 }, laune: 5, tagebuch: 'Eine Luftmatratze gekauft. Was soll passieren.' } },
      { id: 'ball', name: 'Wasserball', preis: 180, wenn: { nicht: { hat: { 'strand-ball': 3 } } }, sagt: 'Rund. Das ist das ganze Verkaufsgespräch.', gekauft: 'Ein Ball. Ab jetzt schauen dich Kinder an.', wirkung: { gib: { 'strand-ball': 1 }, laune: 3 } }] }),
  // Streife: sitzt sonst am Rettungsturm; während des Ereignisses geht sie die Verkaufsstellen ab
  { id: 'strand-streifengang', name: 'Strandstreife', n: 2, zusammen: true, zeigName: true, look: { hemd: '#28282F', hose: '#28282F', hut: 'kappe', brille: true, hand: 'klemmbrett' }, tags: ['personal', 'security', 'strand-streife'],
    tag: [{ von: '05:30', weg: true }, { von: '10:00', runde: ['strand-palace', 'wassersport', 'strand-mitte', 'strand-ost'], platz: 'verkauf', takt: 7, wenn: { ...STREIFE, ...DRAUSSEN }, tut: 'geht Streife' },
      { von: '10:00', ort: 'rettungsturm', wenn: DRAUSSEN, tut: 'trinkt Kaffee am Turm' }, { von: '10:00', ort: 'haus-beachouse', tut: 'stellt sich unter' }, { von: '18:30', weg: true }],
    nah: [{ wenn: { hat: { 'strand-scheibe': 3 } }, r: 4, sagt: 'Was klappert da in der Tasche?', einmal: 'tag' }, { wenn: { tut: 'geht Streife' }, r: 4, sagt: 'Haben Sie hier Verkäufer gesehen?', einmal: 'tag' }],
    plausch: [['Siehst du einen?', 'Nur Handtücher. Sehr viele Handtücher.'], ['Eins davon hat geniest.', 'Der Wind.']],
    rede: [
      { wenn: [{ zeit: ['15:00', '17:00'], einmal: 'strand-micha-zu', ...DRAUSSEN }], sagt: 'Es soll hier jemand gebrannte Scheiben verkaufen. Vom Handtuch aus. Wissen Sie etwas?', wahl: [
        { text: 'Der da. Mit dem blauen Handtuch.', sagt: 'Danke. Vorbildlich. Dafür gibt es einen Verzehrgutschein über 300 Sats. Und einen Onkel weniger.', wirkung: { sats: 300, ruf: { personal: 4, familie: -8 }, einmal: 'strand-micha-zu', flag: 'strand-micha-sauer', merkeBei: { [MICHA]: { verpfiffen: '+1' } }, zaehle: 'strand-verpfiffen', tagebuch: 'Den eigenen Onkel verpfiffen. Für 300 Sats. Der Stand ist zu.' } },
        { text: 'Die sind alle in die andere Richtung.', chance: { kunst: 'bluff', basis: 0.55, zustand: { betrunken: -0.2 }, traegt: { sonnenbrille: 0.1 }, ruf: { personal: 0.02 } },
          gut: { sagt: 'In die andere Richtung. Natürlich. Los, Kollege.', wirkung: { ruf: { familie: 2 }, ...ALLEN({ freund: '+1' }), merkeBei: { ...ALLEN({ freund: '+1' }).merkeBei, [MICHA]: { gedeckt: '+1' } }, zaehle: 'strand-gedeckt' } },
          schlecht: { sagt: 'Da ist das Meer.', wirkung: { ruf: { personal: -2 } } } },
        { text: 'Ich habe Urlaub.', sagt: 'Den hätten wir auch gern.' }] },
      { sagt: ['Verkaufen am Strand ist verboten. Kaufen auch. Fotografieren von uns auch.', 'Gestern haben wir vier Handtücher kontrolliert. Eins hatte Papiere.'], wahl: [
        { text: 'Dosenbier anbieten', kostet: { dosenbier: 1 }, zeige: 'immer', pleite: 'Du hast kein Dosenbier.', sagt: 'Im Dienst nicht. Ich stelle es hier in den Schatten. Zur Beweissicherung.', wirkung: { ruf: { personal: 2 }, einmal: 'strand-streife-bier' } }, { text: 'Weitermachen.' }] }] },
  // Michas Kundschaft: steht am Handtuch an, wird bedient, zieht mit der Scheibe weiter
  { id: 'strand-kundschaft', name: 'Kunde', n: 5, versatz: 70, tags: ['strand-kunde'],
    tag: [{ von: '05:30', weg: true }, { von: '15:00', schlange: 'strand-micha-kunden', wenn: { ...DRAUSSEN, nicht: STREIFE }, tut: 'steht bei Micha an' }, { von: '15:00', weg: true }, { von: '17:00', ort: 'strand-mitte', als: { hand: 'teller', handFarbe: '#A0DCE6' }, wenn: DRAUSSEN, tut: 'hält eine Scheibe gegen die Sonne' }, { von: '17:00', weg: true }, { von: '18:30', weg: true }],
    plausch: [['Läuft das auf jedem Gerät?', 'Er sagt: auf keinem, aber da sehr gut.'], ['Ist das legal?', 'Es ist ein Handtuch.']],
    rede: [{ wenn: { tut: 'steht bei Micha an' }, sagt: ['Ich will nur schauen. Seit drei Tagen.', 'Der Film von gestern hatte einen Schatten, der aufs Klo ging.'], wahl: [
      { text: 'Gute Wahl. Kaufen.', chance: { basis: 0.5, zustand: { 'strand-motiviert': 0.2, betrunken: -0.1 } }, wenn: { einmal: 'strand-empfehlung' }, zeige: 'immer', sperre: 'Einmal Werbung am Tag reicht.',
        gut: { sagt: 'Überzeugt. Er nimmt drei. Micha nickt dir zu.', wirkung: { einmal: 'strand-empfehlung', merkeBei: { [MICHA]: { geholfen: '+1' } }, laune: 3 } }, schlecht: { sagt: 'Jetzt ist er misstrauisch und geht.', wirkung: { einmal: 'strand-empfehlung', laune: -1 } } }, { text: 'Weitergehen' }] },
      { sagt: 'Disc-Fehler, sagt mein Gerät. Aber die Hülle ist schön.', wahl: [{ text: 'Umtausch ist da vorn.', sagt: 'Da war gerade nur noch ein Handtuch.', wirkung: { laune: 2 } }] }] },
];

// ---------- Michas Stand ----------
// Der Stand liegt neben Micha: Jede Urlaubsminute wird nachgesehen, auf welchem Handtuchplatz er sitzt (das Paket „familie“ schickt ihn von
// 15 bis 17 Uhr an den Strand vor dem Palace). Ist er nicht da, liegt der Stand an seinem Stammplatz und ist unbewacht.
const STAMMPLATZ = [41.6, 196.1], STAND_AT = [...STAMMPLATZ], VERKAUF = { zeit: ['15:00', '17:00'], ...DRAUSSEN };
export function michaPlatz(k) {
  const p = stellen('strand-palace', 'handtuch').find((_, i) => k.besetzt?.('strand-palace', 'handtuch', i)?.id === MICHA) || null;
  const [x, y] = p ? [p[0] + 0.6, p[1] - 0.4] : STAMMPLATZ;
  STAND_AT[0] = x; STAND_AT[1] = y;
  return p;
}
const da = k => !!michaPlatz(k), M = (key, n = 1) => ({ merk: { [`${MICHA}.${key}`]: n } }), OFFEN = [VERKAUF, { einmal: 'strand-micha-zu' }];
const stand = (id, wenn, rede, extra = {}) => ({ id, ort: '@strand-stand', karte: 'out', at: STAND_AT, bild: BILD('stand'), ohneZeichen: true, name: 'Michas Stand', gesicht: 'micha', wenn: [...OFFEN, ...wenn], rede, ...extra });
const NACHSCHUB = { einmal: 'strand-nachschub' };
const punkte = [
  stand('strand-micha-streife', [STREIFE], [
    { wenn: { nicht: { einmal: 'strand-micha-gewarnt' } }, sagt: 'Micha liegt noch auf den Scheiben. Eine drückt. Er sagt nichts. Er ist Profi.', wahl: [{ text: 'Weitergehen' }] },
    { sagt: 'Die Streife ist am Strand. Micha hat das Handtuch umgeklappt und liegt auf den Scheiben. „Tu so, als wär ich Hildegard.“', wahl: [
      { text: 'Davorstellen und Schatten werfen', dauert: 5, chance: { basis: 0.6, zustand: { betrunken: -0.2, voll: -0.3 }, hat: { handtuch: 0.15 }, traegt: { sonnenbrille: 0.1 } },
        gut: { sagt: 'Die Streife sieht dich, einen Strand und keinen Micha. Er schiebt dir eine Scheibe zu. „Vom Haus.“', wirkung: { einmal: 'strand-micha-gewarnt', gib: { 'strand-scheibe': 1 }, ruf: { familie: 4 }, merkeBei: { [MICHA]: { gedeckt: '+1' } }, zaehle: 'strand-gedeckt', tagebuch: 'Micha vor der Strandstreife gedeckt.' } },
        schlecht: { sagt: 'Eine Scheibe rollt aus dem Handtuch. Sie rollt lange. Bis vor die Schuhe der Streife.', wirkung: { einmal: ['strand-micha-gewarnt', 'strand-micha-zu'], ruf: { personal: -3 }, merkeBei: { [MICHA]: { gedeckt: '+1' } }, laune: -4, tagebuch: 'Michas Stand ist aufgeflogen. Wegen einer Scheibe, die rollte.' } } },
      { text: 'Sand draufschaufeln', dauert: 5, chance: { basis: 0.45, zustand: { gutdrauf: 0.1 } }, gut: { sagt: 'Micha ist jetzt eine Sandburg. Die Streife lobt den Turm.', wirkung: { einmal: 'strand-micha-gewarnt', laune: 8, ruf: { familie: 3 }, merkeBei: { [MICHA]: { gedeckt: '+1' } }, zaehle: 'strand-gedeckt' } },
        schlecht: { sagt: 'Die Burg niest. Die Scheiben haben jetzt Sand in der Rille. „Das erhöht den Raumklang“, sagt Micha.', wirkung: { einmal: 'strand-micha-gewarnt', laune: 2 } } },
      { text: 'Nicht zuständig.', wirkung: { ruf: { familie: -1 } } }] }], {}),
  stand('strand-micha-leer', [{ nicht: STREIFE }, k => !da(k)], [
    { wenn: { nicht: { einmal: 'strand-kasse' } }, sagt: 'Das Pappschild: „Bin gleich wieder da. WLAN suchen.“ In der Kasse des Vertrauens liegt jetzt dein schlechtes oder gutes Gewissen.', wahl: [{ text: 'Weitergehen' }] },
    { sagt: 'Ein blaues Handtuch voller Scheiben, kein Micha. Das Pappschild: „Bin gleich wieder da. WLAN suchen. Kasse des Vertrauens.“ Es ist eine Brotdose.', wahl: [
      { text: '150 Sats einwerfen, Scheibe nehmen', kostet: { sats: 150 }, pleite: 'Das Vertrauen reicht, die Sats nicht.', sagt: 'Es klimpert in der Brotdose. Irgendwo hebt Micha den Kopf.', wirkung: { einmal: 'strand-kasse', gib: { 'strand-scheibe': 1 }, ruf: { familie: 1 }, merkeBei: { [MICHA]: { gekauft: '+1' } } } },
      { text: 'Einfach eine einstecken', chance: { basis: 0.6, zustand: { betrunken: -0.2 } }, gut: { sagt: 'Eine Raubkopie geklaut. Irgendwo hebt sich das auf.', wirkung: { einmal: 'strand-kasse', gib: { 'strand-scheibe': 1 }, laune: 2, zaehle: 'strand-geklaut' } },
        schlecht: { sagt: 'Aus dem Pappschild schaut eine Linse. Micha hat eine Kamera eingebaut. Aus einer PS3.', wirkung: { einmal: 'strand-kasse', ruf: { familie: -4 }, merkeBei: { [MICHA]: { geklaut: '+1' } }, laune: -3 } } },
      { text: 'Kurz auf den Stand aufpassen', tun: { aktivitaet: 'strand-standdienst' } }, { text: 'Weitergehen' }] }]),
  stand('strand-michas-stand', [{ nicht: STREIFE }, da], [
    { wenn: { flag: 'strand-micha-sauer' }, sagt: 'Die Streife wusste genau, welches Handtuch. Blau, haben sie gesagt. Weißt du, wie viele das wussten? Einer.', wahl: [
      { text: 'Entschuldigung. Hier sind 400 Sats.', kostet: { sats: 400 }, pleite: 'Nicht einmal zum Entschuldigen reicht es.', sagt: 'Vierhundert. Du hast dreihundert bekommen. Das rechnet sich für mich. Familie.', wirkung: { flagWeg: 'strand-micha-sauer', ruf: { familie: 6 }, laune: 2 } },
      { text: 'Zwei Dosenbier als Friedenspfeife', dauert: 10, kostet: { dosenbier: 2 }, zeige: 'immer', pleite: 'Dafür brauchst du zwei Dosenbier.', sagt: 'Warm. Aber zwei. Setz dich.', wirkung: { flagWeg: 'strand-micha-sauer', ruf: { familie: 6 } } },
      { text: 'Das war Viktor.', chance: { basis: 0.25, zustand: { betrunken: -0.1 } }, gut: { sagt: 'Viktor. Das passt. Der argumentiert mit jedem. Gut, kauf was.', wirkung: { flagWeg: 'strand-micha-sauer', merkeBei: { 'familie-viktor': { beschuldigt: '+1' } } } }, schlecht: { sagt: 'Viktor war den ganzen Tag weg vom Wasser. Das ist hier der Strand. Denk nach.', wirkung: { ruf: { familie: -2 } } } },
      { text: 'Später.' }] },
    { wenn: { merk: { [`${MICHA}.geklaut`]: 1 } }, einmal: 'tag', sagt: 'Ich hab dich auf Video. In 480p, aber man erkennt dich. An der Haltung.', wahl: [{ text: '200 Sats für die Kaffeekasse', kostet: { sats: 200 }, pleite: 'Die Kaffeekasse bleibt leer.', sagt: 'Gelöscht. Also verschoben. In einen Ordner.', wirkung: { merkeBei: { [MICHA]: { geklaut: 0 } }, ruf: { familie: 3 } } }, { text: 'Das war ein Test deiner Sicherheit.', sagt: 'Bestanden. Ich. Nicht du.', wirkung: { laune: 1 } }] },
    { sagt: k => ((k.s.merk[MICHA]?.gedeckt || 0) > 0 ? 'Mein Mann am Strand. Für dich liegt immer was unterm Handtuch.' : k.s.zaehler['karte:strand-micha'] > 3 ? 'Stammkunde. Ich hab dir was zurückgelegt. Gebrannt, aber zurückgelegt.' : 'PC Sale, Außenstelle Strand. Alles selbst gebrannt, alles selbst beschriftet. Nicht so laut.'), wahl: [
      { text: 'Zeig, was du hast.', tun: { karte: 'strand-micha' } },
      { text: 'Reklamation: läuft nicht.', wenn: { nicht: { einmal: 'strand-scheibe-kaputt' } }, wirkung: { einmal: 'strand-reklamiert' }, chance: { basis: 0.5, ruf: { familie: 0.03 } }, gut: { sagt: 'Falsches Gerät. Hier, die läuft auf allem, was Strom hat.', wirkung: { gib: { 'strand-scheibe': 1 }, laune: 2 } }, schlecht: { sagt: 'Hast du sie mit der beschrifteten Seite nach oben eingelegt? Nein? Doch? Dann liegt es am Fernseher.', wirkung: { laune: -1 } } },
      { text: 'Kann ich helfen?', wenn: NACHSCHUB, sagt: 'Der Nachschub steht im Kombi an der Strandzufahrt. Ein Karton. Bring ihn her, aber nicht an der Streife vorbei. Wer fragt: Es sind Liegestuhlbezüge.', wirkung: { einmal: 'strand-nachschub', tagebuch: 'Micha braucht Nachschub. Der Karton steht an der Strandzufahrt.' } },
      { text: 'Ich pass auf den Stand auf.', wenn: { einmal: 'strand-standdienst' }, tun: { aktivitaet: 'strand-standdienst' } },
      { text: 'Alte PS3-Geschichten hören', dauert: 10, wenn: { einmal: 'strand-ps3' }, sagt: ['2006 hab ich eine aufgeschraubt. Da war Platz drin. Da wusste ich: Das wird eine Wallet.', 'Die PS3 hatte sieben Kerne. Sechs für Spiele, einen für mich.', 'Weißt du, warum die Sonne hier so gut ist? Lüfter. Die PS3 braucht nur Schatten und Liebe.'], wirkung: { einmal: 'strand-ps3', laune: 3, erholung: 3, ruf: { familie: 1 } } },
      { text: 'Später.' }] }]),
  // Nachschub: der Karton steht im Kombi an der Strandzufahrt, sobald Micha darum gebeten hat
  { id: 'strand-karton', ort: 'zufahrt-strand', platz: 'treff', name: 'Michas Karton', bild: BILD('karton'), wenn: { nicht: NACHSCHUB, einmal: 'strand-karton' }, rede: [{ sagt: 'Ein Karton im Kofferraum eines Kombis. „Liegestuhlbezüge“ steht drauf. Darunter, durchgestrichen: „Filme A bis K“.', wahl: [
    { text: 'Zum Strand tragen', tun: { aktivitaet: 'strand-nachschub' } },
    { text: 'Reinschauen', wenn: { einmal: 'strand-karton-auf' }, sagt: 'Dreimal derselbe Film, viermal beschriftet. Eine Scheibe fällt dir in die Tasche. Fast von allein.', wirkung: { einmal: 'strand-karton-auf', gib: { 'strand-scheibe': 1 }, zaehle: 'strand-geklaut' } }, { text: 'Stehen lassen' }] }] },
];
const posten = (id, name, text, preis, wirkung, sagt, extra = {}) => ({ id: `strand-m-${id}`, name, text, preis, wirkung: { gib: { 'strand-scheibe': 1 }, merkeBei: { [MICHA]: { gekauft: '+1' } }, ...wirkung }, sagt, bild: BILD('scheibe'), pleite: 'Familie zahlt auch.', ...extra });
const karten = { 'strand-micha': { name: 'PC Sale, Außenstelle Strand', ort: 'strand-palace', text: 'Mit Filzstift beschriftet. Umtausch bei Sonnenuntergang ausgeschlossen.', warte: 0.5, sammlung: KATALOG, art: 'raubkopie', warteText: 'Er sucht im Handtuch. Er findet erst eine andere, dann die richtige.', posten: [
  posten('hai', 'Der mit dem Fisch', 'Großer Fisch, kleines Boot. Untertitel auf Finnisch.', 150, { laune: 4, erholung: -2 }, 'Danach gehst du nicht mehr so weit raus. Oder du kaufst Teil zwei.'),
  posten('rennen', 'Rennspiel 4 (Teil 3)', 'Alle Autos blau. Sind so gebrannt.', 180, { laune: 5 }, 'Die Bremse ist nicht mit drauf. Brauchst du nicht.'),
  posten('fussball', 'Fußball 2009', 'Mit dem Kader von 2007 und dem Wetter von heute.', 160, { laune: 3, ruf: { englaender: 1 } }, 'Die Engländer gewinnen da. Deshalb verkauft es sich hier.'),
  posten('sommer', 'Sommerhits 2009', 'Zwölf Lieder, elf davon dasselbe.', 120, { laune: 3, zustand: { 'strand-ohrwurm': 120 } }, 'Track vier springt. Das ist jetzt Rhythmus.'),
  posten('schanze', 'Schanze 1998 (privat)', 'Familienvideo. Hildegard weiß nichts davon.', 300, { laune: 8, ruf: { familie: 2 }, merkeBei: { [MICHA]: { gekauft: '+1' }, 'familie-hildegard': { video: '+1' } } }, 'Minute vierzehn: Mutter schreit einen Schiedsrichter an. Es war kein Spiel.'),
  posten('fitness', 'In acht Minuten breit', 'Trainingsvideo. Es fehlen sechs Minuten.', 140, { erholung: -4, laune: 2, satt: -6 }, 'Stefan hat drei gekauft. Für jeden Arm eine.'),
  posten('firmware', 'Firmware 9.9', 'Selbst geschrieben. Für alles mit Lüfter.', 250, { laune: 2, flag: 'strand-firmware' }, 'Nicht am Wasser installieren. Nicht am Strom. Am besten gar nicht, aber haben muss man sie.'),
  posten('blind', 'Überraschungsscheibe', 'Unbeschriftet. Der Filzstift war leer.', 90, { zufall: [{ p: 0.3, wirkung: { gib: { 'strand-scheibe': 1 }, sagt: 'Es sind zwei aneinandergeklebt.' } }, { p: 0.3, wirkung: { laune: -3, sagt: 'Drauf ist eine Steuererklärung. Nicht deine.' } }] }, 'Ich weiß es auch nicht. Das ist der Reiz.'),
  posten('unterm', 'Die unterm Handtuch', 'Nur für Leute, die schon mal Schatten geworfen haben.', 400, { laune: 10, erholung: 4 }, 'Direkt vom Band. Das Band gehörte jemand anderem.', { wenn: { eins: [M('gedeckt'), M('geholfen', 2)] }, sperre: 'Micha schaut dich an. „Kenn ich dich? Ja. Vertrau ich dir? Hilf mir mal.“' }),
] } };

export default {
  figuren, punkte, karten,
  schlangen: { 'strand-micha-kunden': { kopf: { at: [43, 196] }, ort: 'strand-palace', richtung: [1, 0], ab: ['15:10', '17:00'], takt: 14, laenge: 6, abstand: 1.1 } },
  dinge: {
    'strand-brille': { name: 'Designerbrille', text: 'Ein Bügel länger als der andere. Handarbeit.', platz: 'augen', tags: ['sonnenbrille'], stapel: 1, bild: BILD('brille'), zeichne: { form: 'brille', farbe: '#F2C94C' } },
    'strand-brille-kaputt': { name: 'Kaputte Brille', text: 'Jetzt ein Monokel. Der Verkäufer steht auf Umtausch wie andere auf Regen.', stapel: 1, bild: BILD('brille') },
    'strand-uhr': { name: 'Taucheruhr', text: 'Zeigt immer dieselbe Zeit. Zweimal am Tag beeindruckend.', stapel: 1, bild: BILD('uhr'), benutzen: { bleibt: true, wirkung: { laune: 1 }, sagt: 'Zehn nach zwei. Wie gestern. Wie immer. Eigentlich beruhigend.' } },
    'strand-schirm': { name: 'Regenschirm', text: 'Geht auf. Mehr war nicht vereinbart.', platz: 'hand', stapel: 1, schutz: { nass: 0.3 }, zeichne: { form: 'schirm', farbe: '#E0634C' } },
    'strand-tuch': { name: 'Wickeltuch', text: 'Zweimal gewickelt gilt es als lange Hose. Nicht nass werden.', platz: 'beine', tags: ['lange-hose'], stapel: 1, bild: BILD('tuch'), schutz: { sonne: 0.8 }, zeichne: { form: 'hose', farbe: '#3FC1B0' } },
    'strand-matratze': { name: 'Luftmatratze', text: 'Liegt vorn am Wasser vor dem Palace. Rosa.', stapel: 1, bild: BILD('matratze') },
    'strand-ball': { name: 'Wasserball', text: 'Für das Volleyballfeld, das Meer und fremde Köpfe.', stapel: 3, bild: BILD('ball') },
    'strand-scheibe': { name: 'Gebrannte Scheibe', text: 'Mit Filzstift beschriftet. Läuft auf der Konsole im Kinderclub oder am Fernseher im Zimmer. Vielleicht.', stapel: 9, bild: BILD('scheibe'),
      benutzen: { wenn: { ort: '@zimmer' }, sperre: 'Dafür brauchst du ein Gerät: den Fernseher im eigenen Zimmer oder die Konsole im Kinderclub.', wirkung: { zufall: [{ p: 0.55, wirkung: { laune: 12, erholung: 14, dauert: 90, zaehle: 'strand-scheibe-lief', sagt: 'Sie läuft. Jemand hustet im Bild. Trotzdem ein schöner Abend.' } }, { p: 0.45, wirkung: { laune: -4, dauert: 5, einmal: 'strand-scheibe-kaputt', sagt: 'Disc-Fehler. Der Fernseher zeigt jetzt Finnisch. Micha nimmt Reklamationen an. Theoretisch.' } }] } } },
  },
  zustaende: {
    'strand-zoepfe': { name: 'Zöpfe', art: 'gut', wenn: { flag: 'strand-zopf' }, wirkt: { laune: 2 }, mal: { sonne: 1.15 }, sprueche: { alle: ['Es klimpert, wenn ich den Kopf drehe.'], hildegard: ['Hast du nichts Ordentliches mit den Haaren?'], christian: ['Perlen im Haar, Sats im Kopf.'], viktor: ['Ungeschlagene Frisurenlogik.'] } },
    'strand-magen': { name: 'Magen grummelt', art: 'schlecht', wirkt: { satt: -14, laune: -5, erholung: -4 }, tempo: 1.1, sprueche: { alle: ['Ich muss mal. Schnell.', 'Die Melone war ein Fehler.'], hildegard: ['Junge, vom Strand isst man nicht.'] } },
    'strand-abgefaerbt': { name: 'Blaue Beine', art: 'schlecht', wenn: [{ traegt: 'strand-tuch' }, { wert: { nass: 40 } }], wirkt: { laune: -3 }, tagebuch: 'Das Wickeltuch hat abgefärbt. Die Beine sind jetzt blau. Beide.', sprueche: { alle: ['Das geht beim Duschen raus. Sagt sie.'], micha: ['Blau wie das Handtuch. Zufall.'] } },
    'strand-geschmeidig': { name: 'Durchgeknetet', art: 'gut', wirkt: { erholung: 8, laune: 2 }, tempo: 1.15, sprueche: { alle: ['Ich spüre Muskeln, von denen ich nichts wusste.'] } },
    'strand-verspannt': { name: 'Verknackst', art: 'schlecht', wirkt: { erholung: -4 }, tempo: 0.82, sprueche: { alle: ['Ich kann nur noch nach links schauen.'] } },
  },
  nacht: [
    { wenn: { traegt: 'strand-brille', zufall: [0.4, 'strand-brille'] }, wirkung: { nimm: { 'strand-brille': 1 }, gib: { 'strand-brille-kaputt': 1 }, tagebuch: 'Die Designerbrille ist über Nacht zerfallen. In zwei Designs.' } },
    { wenn: { flag: { 'strand-zopf': { ab: 1, bis: 1 } } }, wirkung: { flagWeg: 'strand-zopf', tagebuch: 'Die Zöpfe sind rausgefallen. Die Perlen liegen im Bett.' } },
    { wenn: { flag: { 'strand-zopf': 2 } }, wirkung: { flag: { 'strand-zopf': '-1' } } },
    { wenn: k => HAENDLER.some(h => (k.s.merk[h]?.sauer || 0) > 0), wirkung: k => { for (const h of HAENDLER) if (k.s.merk[h]?.sauer > 0) k.s.merk[h].sauer--; } }, // über Nacht legt sich der Ärger ein wenig
  ],
  sprueche: [
    { wenn: { ort: 'tag:strand', zeit: ['10:00', '18:00'], wetter: 'schoen' }, wer: 'hildegard', sagt: ['Vom Strand kauft man nichts. Was kostet das Tuch?'] },
    { wenn: { ort: 'strand-palace', zeit: ['15:00', '17:00'], wetter: 'schoen' }, wer: 'micha', sagt: ['Der Stand da drüben ist gut sortiert. Der Mann hat Geschmack.'] },
    { wenn: { ort: 'tag:strand', wetter: 'schoen' }, wer: 'christian', sagt: ['Eine Taucheruhr für 900 Sats? Die steigt noch.'] },
    { wenn: { hat: { 'strand-scheibe': 4 } }, sagt: ['In der Tasche klappert ein ganzes Filmarchiv.'] },
  ],
  sammlungen: {
    [BASAR]: { name: 'Strandbasar', text: 'Alles, was man am Strand gekauft hat und nicht brauchte.', bild: BILD('brille'), eintraege: [
      ['brille', 'Designerbrille', 'Bei Ray.'], ['uhr', 'Taucheruhr', 'Bei Ray.'], ['schirm', 'Regenschirm', 'Bei Ray, aber nur wenn es regnet.'], ['tuch', 'Wickeltuch', 'Bei Amparo.'], ['handtuch', 'Strandhandtuch', 'Bei Amparo.'], ['melone', 'Melone im Becher', 'Bei Ximo.'], ['kokos', 'Kokosnuss mit Schuss', 'Bei Ximo.'],
      ['massage', 'Rückenmassage', 'Bei Lien.'], ['aloe', 'Aloe', 'Bei Lien. Man muss rot genug sein.'], ['zoepfe', 'Zöpfe mit Perlen', 'Bei Awa.'], ['matratze', 'Luftmatratze', 'Bei Benno.'], ['ball', 'Wasserball', 'Bei Benno.']].map(([id, name, hinweis]) => ({ id: `strand-b-${id}`, name, hinweis })),
      belohnung: [{ ab: 5, text: 'Fünf Reinfälle', wirkung: { gib: { dosenbier: 2 } } }, { ab: 9, text: 'Ehrenhändler: überall Freundschaftspreis', wirkung: { flag: 'strand-ehrenhaendler' } }, { alle: true, text: 'Der ganze Basar', wirkung: { sats: 2500 } }] },
    [KATALOG]: { name: 'Michas Katalog', text: 'Selbst gebrannt, selbst beschriftet, selbst schuld.', bild: BILD('scheibe'), eintraege: [], belohnung: [{ ab: 4, text: 'Vier Scheiben', wirkung: { ruf: { familie: 3 } } }, { alle: true, text: 'Der ganze Katalog', wirkung: { sats: 2000, ruf: { familie: 5 } } }] },
  },
  aktivitaeten: {
    'strand-massage': { form: 'dauer', name: 'Massage im Sand', text: 'Es knackt. Das warst du.', haltung: 'liegt', min: 25, sek: 8, wirkt: { erholung: 70, laune: 10 }, ende: { zaehle: 'strand-massage', tagebuch: 'Massage am Strand. Etwas hat geknackt.', zufall: [{ p: 0.75, wirkung: { zustand: { 'strand-geschmeidig': 180 }, sagt: 'Du stehst auf und bist zwei Zentimeter größer.' } }, { p: 0.25, wirkung: { zustand: { 'strand-verspannt': 90 }, sagt: 'Das Knacken war nicht geplant, sagt ihr Gesicht.' } }] } },
    // Schmiere stehen und verkaufen: Kommt währenddessen die Streife, war es das (die Streife ist ein Ereignis der Welt)
    'strand-standdienst': { form: 'dauer', name: 'Standdienst', text: 'Du sitzt am Handtuch. „Alles selbst gebrannt“, hörst du dich sagen.', ort: 'strand-palace', haltung: 'sitzt', min: 40, sek: 10, wenn: [...OFFEN, { nicht: STREIFE, einmal: 'strand-standdienst' }], sperre: 'Gerade nicht. Einmal am Tag, zwischen drei und fünf, ohne Streife in Sicht.', wirkt: { sonne: 12, laune: 6 },
      ende: [{ wenn: STREIFE, wirkung: { einmal: ['strand-standdienst', 'strand-micha-zu'], sats: -200, ruf: { personal: -4 }, merkeBei: { [MICHA]: { geholfen: '+1' } }, zaehle: 'strand-erwischt', sagt: '„Ihre Scheiben?“ Die Streife steht im Licht. Du zahlst 200 Sats und sagst nicht, wessen Handtuch das ist.', tagebuch: 'Beim Verkaufen von Michas Scheiben erwischt worden. Nichts gesagt.' } },
        { wenn: { nicht: STREIFE }, wirkung: { einmal: 'strand-standdienst', sats: 250, ruf: { familie: 3 }, merkeBei: { [MICHA]: { geholfen: '+1' } }, zaehle: 'strand-standdienst', sagt: 'Sechs Scheiben verkauft, eine davon zweimal. Dein Anteil: 250 Sats.', tagebuch: 'Auf Michas Stand aufgepasst. Sechs Scheiben verkauft.' } }], abbruch: { ruf: { familie: -1 } } },
    'strand-nachschub': { form: 'weg', name: 'Nachschub für Micha', text: 'Ein Karton „Liegestuhlbezüge“. Zum Strand vor dem Palace, nicht an Security vorbei.', ziel: 'strand-palace', waechter: ['security'], r: 4, tempo: 0.8, traegt: { form: 'koffer', farbe: '#C9A24A' },
      erwischt: { einmal: 'strand-karton', ruf: { personal: -4 }, laune: -4, merkeBei: { [MICHA]: { verloren: '+1' } }, tagebuch: 'Mit Michas Karton erwischt worden. Die Liegestuhlbezüge hatten Untertitel.' }, erwischtText: '„Liegestuhlbezüge? Mit Untertiteln?“ Der Karton bleibt hier.',
      geschafft: { einmal: 'strand-karton', sats: 400, ruf: { familie: 4 }, gib: { 'strand-scheibe': 1 }, merkeBei: { [MICHA]: { geholfen: '+1' } }, zaehle: 'strand-nachschub', tagebuch: 'Michas Nachschub an den Strand geschmuggelt.' }, geschafftText: 'Der Karton ist da. 400 Sats, eine Scheibe und ein Nicken. Das Nicken ist selten.', abbruch: { laune: -1 } },
  },
  ereignisse: [{ id: 'strand-streife', name: 'Strandstreife', chance: 0.8, von: ['11:00', '17:40'], mal: 2, dauer: 28, wenn: DRAUSSEN, text: 'Am Strand ist Streife. Die Verkäufer sind plötzlich alle Handtücher.' }],
  wachen: [{ id: 'strand-kontrolle', tags: ['strand-streife'], orte: ['tag:strand'], wenn: { hat: { 'strand-scheibe': 3 }, einmal: 'strand-kontrolle' }, r: 6, frist: 1.5, ruft: 'Moment. Taschenkontrolle.', folge: { wirkung: { einmal: 'strand-kontrolle' }, rede: [{ sagt: 'Drei Scheiben oder mehr. Ab drei ist es Handel. Wem gehören die?', wahl: [
    { text: 'Eigenbedarf.', chance: { basis: 0.4, zustand: { betrunken: -0.15 }, ruf: { personal: 0.03 } }, gut: { sagt: 'So viel Geschmack kann einer allein nicht haben. Aber gut.', wirkung: { laune: 2 } }, schlecht: { sagt: 'Dreimal derselbe Film? Eingezogen.', wirkung: { nimm: { 'strand-scheibe': 3 }, laune: -4 } } },
    { text: 'Dem Herrn auf dem blauen Handtuch.', sagt: 'Aha. Danke. Sie können gehen. Er nicht.', wirkung: { einmal: 'strand-micha-zu', flag: 'strand-micha-sauer', ruf: { personal: 3, familie: -8 }, merkeBei: { [MICHA]: { verpfiffen: '+1' } }, zaehle: 'strand-verpfiffen', tagebuch: 'Unter Druck Michas Handtuch beschrieben.' } },
    { text: '200 Sats Bußgeld', kostet: { sats: 200 }, pleite: 'Dafür reicht es nicht.', sagt: 'Quittung? Nein? Umso besser.', wirkung: { laune: -1 } }] }] } }],
  on: { minute(k) { michaPlatz(k); } },
};
