// Park-Welt, Paket „dschungel“: die Leute. Expedition im Forscherlager (Professorin, Kartograf, Koch, Trägerin), die Trommler, der Nebelmeister, die Figurentechnikerin der
// Nachtschicht, die beiden an den Toren, die Vogelbeobachterin und ein Kind, das den blauen Frosch sucht. Wo sie stehen: ORTE_DER_LEUTE (Anhang ohne von, siehe gemein.js)
import { SEITEN, schritt, chef, hatte, zahl, gestern, tagZu, parkName, zeigSchritt, spurZu, weckbar, weiterZu, ziel, steht, DA, TROCKEN, zeremonien, Gross, LAGER, rhythmus } from './gemein.js';
import { heutezeit, uhrwort } from '../oeffnung.js';
import { FUNDE } from './funde.js';

const LEINEN = { hemd: '#D8C49A', hose: '#8A7448', kurz: false, hut: 'stroh' }, CAFE = { ort: 'park-expeditionscafe.gastraum', platz: 'sitz' };
const beiGewitter = (von, bis, ort, platz) => [{ von: '05:30', weg: true }, { von, ...CAFE, wenn: { wetter: 'gewitter' }, tut: 'wartet das Gewitter ab' }, { von, ort, platz }, { von: bis, weg: true }];
const GEWITTER = sagt => ({ wenn: { tut: 'wartet das Gewitter ab' }, sagt });
const WACH = sagt => ({ wenn: { ereignis: 'dschungel-erwacht' }, sagt });
const spur = n => ({ text: 'Wo war das noch mal?', wenn: k => schritt(k) === n, wirkung: ziel(n), sagt: `Den goldenen Punkten nach, ${SEITEN[n].wo}.` });

// Der nächste Fund, den die Gruppe noch nicht hat: Lindwurm und die Ameisen verraten ihn
export const naechsterFund = k => FUNDE.find(f => !hatte(k, 'dschungel-funde', f.id)) || null;
export const fundTipp = { wirkung: k => { const f = naechsterFund(k); if (f) { k.s.flags['ziel-ort'] = f.weg; } }, sagt: k => { const f = naechsterFund(k); return f ? `${f.hinweis} Folgt den Punkten.` : 'Nichts mehr. Meine Karte ist fertig. Ich weiß gar nicht, was ich morgen mache.'; } };

export const naechsteZeremonie = k => { const z = zeremonien(k.l.tag).find(min => k.l.min < min); return z ? `Um ${uhrwort(z)} wieder am Tempelplatz.` : `Morgen um ${uhrwort(zeremonien(k.l.tag + 1)[0])} wieder am Tempelplatz.`; };

export const LEUTE = [
  { id: 'dschungel-amalia', name: 'Prof. Morgenthau', zeigName: true, tags: ['expedition'], look: { ...LEINEN, haut: '#E8BE96', haar: '#B9B4AA', brille: true, hand: 'klemmbrett' }, tag: beiGewitter('08:30', '20:30', 'park.tempelpfad', 'treff'),
    nah: [
      { wenn: k => !schritt(k), r: 5, sagt: 'Sie da! Können Sie lesen? Dann brauche ich Sie.', einmal: 'tag' },
      { wenn: k => schritt(k) === 5 && weckbar(k), r: 5, sagt: 'Vier Zeichen! Vier! Zum Idol, schnell!', einmal: 'tag' },
      { wenn: { ereignis: 'dschungel-erwacht' }, r: 6, sagt: 'Es ist wach. Notieren! Wer hat einen Stift?', einmal: 'tag' },
      { wenn: { zustand: 'betrunken' }, r: 4, sagt: 'Tropenfieber. Ganz klarer Fall.', einmal: 'tag' },
      { r: 3, sagt: ['Nicht auf die Karte treten.', 'Das ist kein Zelt. Das ist ein Institut.', 'Haben Sie das gehört? Eben. Nichts.'], einmal: 'tag' }],
    plausch: [{ mit: 'dschungel-ottokar', zeilen: ['Ottokar, was gibt es heute?', 'Linsen.', 'Und gestern?', 'Auch.'] }, { mit: 'dschungel-ottokar', zeilen: ['Der Antrag ist noch nicht zurück.', 'Welcher?', 'Alle.'] }, { mit: 'dschungel-ottokar', wenn: { wetter: 'regen' }, zeilen: ['Regenzeit. Endlich echte Bedingungen.', 'Mein Zelt ist undicht.', 'Eben.'] }],
    rede: [
      GEWITTER('Ein Forscher fürchtet kein Gewitter. Ein Forscher sitzt nur gern im Café.'),
      WACH('Sehen Sie das Gold? Das ist kein Scheinwerfer. Also doch. Aber was für einer!'),
      { id: 'hut', einmal: 'immer', wenn: k => schritt(k) > 5 && !k.s.flags['dschungel-hut'], sagt: k => `Sie haben es geweckt. Zwei Jahre Zelt, und dann kommen Sie an einem Nachmittag. Hier, der Hut. Damit gehören Sie zur Expedition, ${k.team.length > 1 ? 'alle zusammen' : 'offiziell'}.`,
        wirkung: { gib: { 'dschungel-hut': 1 }, flag: { 'dschungel-hut': true }, ton: 'levelup', effekt: { art: 'steigt', was: 'stern', farbe: '#FFD75E', n: 8 }, tagebuch: 'Ehrenmitglied der Expedition Morgenthau. Mit Hut.' },
        wahl: [{ text: 'Was macht ihr jetzt?', sagt: 'Das Idol schläft jeden Abend wieder ein. Wir haben also zu tun. Für immer, wenn der Antrag durchgeht.', weiter: 'antrag' }, { text: 'Danke' }] },
      { id: 'buch', wenn: k => !schritt(k), sagt: ['Da sind Sie ja. Die Verstärkung. Drei Wochen zu spät.', 'Professorin Amalia Morgenthau, Expeditionsleitung. Sie sind die Neuen.'],
        wahl: [
          { text: 'Was sucht ihr hier?', sagt: 'Das goldene Idol steht gleich da drüben in der Nische. Gefunden ist es. Es schläft nur. Vier Zeichen wecken es, sagt die Inschrift.', weiter: 'buch2' },
          { text: 'Wir sind nur Gäste', sagt: 'Das sagen alle am ersten Tag.', weiter: 'buch2' },
          { text: 'Später' }] },
      { id: 'buch2', nur: true, sagt: 'Ich habe das Buch, den Koch und ein kaputtes Knie. Mir fehlt nur jemand, der hingeht.',
        wahl: [{ text: 'Wir machen das', sagt: k => `Vorbildlich. Hier, das Forscherbuch, es liegt in eurer Tasche. ${zeigSchritt(k)} Folgt den goldenen Punkten.`, wirkung: { gib: { 'dschungel-forscherbuch': 1 }, ...weiterZu(1), ton: 'quest', tagebuch: 'Wir gehören jetzt zu einer Expedition. Keiner weiß, wie das passiert ist.' } }, { text: 'Lieber nicht', sagt: 'Dann gehen Sie. Aber leise.' }] },
      { wenn: k => schritt(k) >= 1 && schritt(k) <= 4, sagt: k => `${['', 'Noch kein Zeichen? Gut Ding.', 'Die Sonne steht richtig, ich sehe das Licht bis hierher.', 'Der Frosch spuckt! Man hört es am Lager.', 'Die Katze hat geblinzelt. Haben Sie sie angefasst? Nein? Vorbildlich.'][schritt(k)]} ${zeigSchritt(k)}`,
        wahl: [{ text: 'Wie geht das?', sagt: k => SEITEN[schritt(k)]?.hilfe || '', wirkung: spurZu }, { text: 'Was, wenn es aufwacht?', sagt: 'Dann läuft der Dschungel golden an, und die Trommler verlieren die Beherrschung. So steht es im Prospekt. In der Inschrift, meine ich.' }, { text: 'Bis später' }] },
      { wenn: k => schritt(k) === 5 && !weckbar(k), sagt: () => `Alle vier Zeichen! Aber ohne Trommeln wacht es nicht auf. Ab ${uhrwort(heutezeit(540))} sind die Trommler da, dann in die Nische da drüben. Ich kann warten. Ich bin Forscherin.`, wahl: [{ text: 'Bis dann' }] },
      { wenn: k => schritt(k) === 5, sagt: 'Alle vier Zeichen. Jetzt nur noch die Hand auf die Stirn. Ich darf nicht, Kreislauf. Es steht da drüben in der Nische.', wahl: [spur(5), { text: 'Bis gleich' }] },
      { id: 'antrag', wenn: k => schritt(k) > 5 && !k.s.flags['dschungel-antrag'], sagt: k => `Ich habe Verlängerung beantragt. Bei der Leitung von ${parkName(k)}. Der Antrag liegt seit Montag in der Verwaltung.`,
        wahl: [
          { text: 'Bewilligt, zwei Jahre', wenn: chef, zeige: 'immer', sperre: 'Das entscheidet die Parkleitung.', sagt: 'Einfach so? Ohne Gutachten? Ottokar! Wir bleiben!', wirkung: [{ wirkung: { flag: { 'dschungel-antrag': 'ja' }, laune: 6, effekt: { art: 'jubelt', r: 8 }, ton: 'win', tagebuch: 'Zwei Jahre Expedition bewilligt. Kosten: ein Zelt und Linsen.' } }] },
          { text: 'Abgelehnt', wenn: chef, zeige: 'immer', sperre: 'Das entscheidet die Parkleitung.', sagt: 'Abgelehnt. Gut. Dann bleiben wir ohne Antrag. Das kennen wir.', wirkung: { flag: { 'dschungel-antrag': 'nein' }, laune: -2 } },
          { text: 'Viel Glück damit', sagt: 'Glück ist keine Methode.' }] },
      { wenn: k => gestern(k, 'dschungel-wort'), einmal: 'tag', sagt: k => `Der Papagei sagt seit gestern „${k.s.flags['dschungel-wort-text']}“. Zu jedem. Ich frage nicht, wer das war. Ich sehe es Ihnen an.` },
      { wenn: k => hatte(k, 'dschungel-funde', 'dschungel-f-zelt') && !k.s.flags['dschungel-konkurrenz'], sagt: 'Sie waren am zweiten Zelt? Das ist meine Schwester. Prof. Dr. Edelgard Morgenthau. Sie gräbt da seit März und findet nichts. Haben Sie ihr Buch gelesen?',
        wahl: [{ text: '„Konkurrenz führt“, steht drin', sagt: 'Mit wie viel?', wirkung: { flag: { 'dschungel-konkurrenz': 'wahr' }, effekt: { art: 'steigt', was: 'rauch', n: 5 } } }, { text: 'Kein Wort verstanden', sagt: 'Ihre Handschrift. Schon als Kind.', wirkung: { flag: { 'dschungel-konkurrenz': 'gelogen' }, laune: 2 } }] },
      { sagt: k => (k.s.flags['dschungel-antrag'] === 'ja' ? 'Zwei Jahre! Ich habe gleich ein zweites Zelt bestellt. Für die Akten.' : k.s.flags['dschungel-antrag'] === 'nein' ? 'Wir sind offiziell nicht hier. Sie haben mich nie gesehen. Grüßen Sie die Verwaltung.' : 'Das Idol schläft wieder. Einmal am Tag lässt es sich wecken.'),
        wahl: [{ text: 'Noch einmal wecken', wenn: k => weckbar(k) && k.s.flags['dschungel-wach'] !== k.l.tag, wirkung: ziel(5), sagt: 'Hand auf die Stirn. Sie kennen das.' }, { text: 'Was wir gefunden haben', tun: { album: 'dschungel-funde' } }, { text: 'Bis später' }] }] },

  { id: 'dschungel-ruprecht', name: 'Lindwurm, Kartograf', zeigName: true, tags: ['expedition'], look: { ...LEINEN, hemd: '#B8A07A', haut: '#D9A478', haar: '#7A4A24', hand: 'buch' }, tag: beiGewitter('09:00', '20:30', 'park.tempelplatz', 'sitz'),
    nah: [{ wenn: k => k.s.flags['dschungel-nebel'] === 2, r: 4, sagt: 'Wer ist da? Wo ist da?', einmal: 'tag' }, { wenn: k => zahl(k, 'dschungel-funde') >= FUNDE.length, r: 4, sagt: 'Die Kollegen! Meine Karte ist fertig. Dank euch.', einmal: 'tag' }, { r: 3.5, sagt: ['Halt. Ihr steht auf meinem Maßstab.', 'Norden ist da, wo ich hinzeige.', 'Drei Arme. Ich zähle seit Dienstag.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Auf der Karte ist das Café vier Zentimeter weg. Ich bin gerannt.'), WACH('Alles leuchtet. Ich trage „alles“ ein.'),
      { wenn: k => k.s.flags['dschungel-nebel'] === 2, sagt: 'Bei dem Nebel zeichne ich nach Gehör. Hier war eben noch ein Baum.', wahl: [{ text: 'Was gibt es noch zu finden?', ...fundTipp }, { text: 'Weiter so' }] },
      { sagt: k => `Lindwurm. Ich zeichne die erste vollständige Karte. ${zahl(k, 'dschungel-funde')} von ${FUNDE.length} versteckten Stellen habt ihr schon.`,
        wahl: [{ text: 'Was gibt es noch zu finden?', ...fundTipp }, { text: 'Zeig mal die Karte', tun: { album: 'dschungel-funde' } }, { text: 'Bist du verlaufen?', sagt: 'Ein Kartograf verläuft sich nicht. Die Gegend liegt nur manchmal falsch.' }, { text: 'Bis später' }] }] },

  { id: 'dschungel-ottokar', name: 'Ottokar', zeigName: true, tags: ['expedition'], look: { haut: '#C98B5E', haar: '#2A1E18', hemd: '#EFE6D0', hose: '#5B4632', hut: 'stroh', hand: 'krug', handFarbe: '#8A5D36' }, tag: beiGewitter('08:30', '20:30', 'park.tempelpfad', 'treff'),
    nah: [{ wenn: k => gestern(k, 'dschungel-dose'), r: 4, sagt: 'Ihr da! Fehlt euch eine Dose?', einmal: 'tag' }, { wenn: { zustand: 'hungrig' }, r: 4, sagt: 'Du siehst aus wie einer, der Linsen braucht.', einmal: 'tag' }, { r: 3, sagt: ['Linsen. Vom Feuer. Seit Tagen.', 'Umrühren hält jung.', 'Nicht pusten. Das ist Geschmack.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Der Topf ist draußen. Der bekommt jetzt endlich Brühe.'), WACH('Der Löffel ist golden! Ach so. Nur das Licht.'),
      { wenn: k => gestern(k, 'dschungel-dose'), sagt: 'Der Affe hat gestern eine Dose gebracht. Leer war sie nicht, warm schon. Ist das eure?', wahl: [{ text: 'Ja, danke', wirkung: { gib: { dosenbier: 1 }, flagWeg: 'dschungel-dose', laune: 3 }, sagt: 'Er klaut nur, was kalt ist. Merkt euch das.' }, { text: 'Behalt sie', wirkung: { flagWeg: 'dschungel-dose', merke: { bier: '+1' } }, sagt: 'Kommt in die Linsen. Danke.' }] },
      { wenn: k => gestern(k, 'dschungel-dose-leer'), sagt: 'Der Affe hat gestern eine Dose gebracht. Leer. Er wollte trotzdem Finderlohn.', wirkung: { flagWeg: 'dschungel-dose-leer' }, wahl: [{ text: 'Den Rest hatten wir', sagt: 'Auf dem Hemd. Ich rieche es.' }, { text: 'Kennen wir nicht' }] },
      { wenn: { ereignis: 'dschungel-lagerfeuer' }, sagt: 'Setzt euch. Am Feuer erzählt jeden Abend einer. Meistens dasselbe, aber jeden Abend besser.', wahl: [{ text: 'Ans Feuer setzen', tun: { aktivitaet: 'dschungel-feuer' } }, { text: 'Später' }] },
      { sagt: 'Kein Restaurant. Versorgung. Bezahlt wird mit Umrühren.',
        wahl: [
          { text: 'Einen Löffel probieren', wenn: { einmal: 'dschungel-linsen' }, zeige: 'immer', sperre: 'Ein Löffel am Tag. Der Topf muss bis Oktober reichen.', dauert: 3, sagt: k => ((k.s.merk['dschungel-ottokar']?.bier || 0) > 0 ? 'Mit Bier von euch. Man schmeckt es. Leider.' : 'Linsen. Rauch. Ein Blatt, das keiner kennt.'), wirkung: { einmal: 'dschungel-linsen', satt: 9, laune: 2, effekt: { art: 'steigt', was: 'rauch', n: 4 } } },
          { text: 'Umrühren', sagt: 'Linksherum. Rechtsherum war die letzte Expedition.', dauert: 5, wirkung: { laune: 3, erholung: 2, zaehle: 'dschungel-umgeruehrt' } },
          { text: 'Wo kriegt man richtiges Essen?', sagt: 'Expeditionscafé, die Treppe runter und rechts. Sagt nicht, dass ich euch schicke.', wirkung: { flag: { 'ziel-ort': 'park.expeditionscafe' }, kennt: 'park.expeditionscafe' } }, { text: 'Danke' }] }] },

  { id: 'dschungel-wanja', name: 'Wanja, Trägerin', zeigName: true, tags: ['expedition'], look: { ...LEINEN, hemd: '#7F9A5A', haut: '#8C5A3A', haar: '#1E1A1A', hut: null, hand: 'koffer' },
    tag: [{ von: '05:30', weg: true }, { von: '09:00', ...CAFE, wenn: { wetter: 'gewitter' }, tut: 'wartet das Gewitter ab' }, { von: '09:00', runde: ['park.weg-der-vergessene-tempel', 'park.tempelplatz', 'park.weg-schlucht', 'park.weg-pfad-der-ahnen'], takt: 22, tut: 'trägt Kisten' }, { von: '18:20', ort: 'park.tempelpfad', platz: 'treff' }, { von: '20:30', weg: true }],
    nah: [{ wenn: { flag: 'dschungel-getragen' }, r: 3.5, sagt: 'Die mit den Armen! Morgen wieder?', einmal: 'tag' }, { r: 3, sagt: ['Vorsicht, Institut!', 'Dreiundvierzig Kilo. Davon vierzig Klapptisch.', 'Links gehen, rechts tragen.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Die Kisten stehen unter dem Dach. Ich auch. Reihenfolge stimmt.'), WACH('Ich trage das Zeug seit Wochen dran vorbei. Und IHR fasst es an.'),
      { wenn: k => k.s.flags['dschungel-getragen'] === k.l.tag, sagt: 'Für heute ist oben, was nach oben muss.', wahl: [{ text: 'Was war in der Kiste?', sagt: 'Steine. Professorin Morgenthau nimmt sich immer welche mit nach Hause.' }, { text: 'Bis morgen' }] },
      { sagt: 'Die hier muss zum Tempelplatz. Ich habe zwei Arme und drei Kisten.', wahl: [{ text: 'Eine Kiste tragen', tun: { aktivitaet: 'dschungel-tragen' }, wenn: { nicht: { wetter: 'gewitter' } }, sagt: 'Zum Tempelplatz, neben den Sonnenstein. Nicht schütteln.' }, { text: 'Was ist da drin?', sagt: 'Ein Klapptisch. Wofür, sagt mir keiner.' }, { text: 'Viel Kraft' }] }] },

  { id: 'dschungel-trommler', n: 3, versatz: 0, name: 'Trommler', tags: ['personal', 'trommler'], look: { haut: '#8C5A3A', hemd: '#D8362B', hose: '#F4E8C8' }, tag: beiGewitter('09:00', '20:15', 'park.inka-station', 'treff'),
    nah: [{ wenn: { ereignis: 'dschungel-trommeln' }, r: 7, sagt: 'Hände her! Mitmachen!', einmal: 'tag' }, { wenn: { wetter: 'gewitter' }, r: 3, sagt: 'Bei Donner trommeln wir nicht. Zu viel Konkurrenz.', einmal: 'besuch' }, { r: 3, sagt: ['Kurz, kurz, lang.', 'Wir sind zu dritt. Klingt nach zwölf.', naechsteZeremonie], einmal: 'besuch' }],
    plausch: [{ mit: 'dschungel-trommler', zeilen: ['Du warst zu früh.', 'Du warst zu spät.', 'Dann war einer richtig.'] }, { mit: 'dschungel-trommler', zeilen: ['Dienstag ist Elternsprechtag.', 'Dann trommelt der Referendar.'] }],
    rede: [
      GEWITTER('Der Donner kommt immer eine Achtel zu spät. Unprofessionell.'), WACH('Wir hören erst auf, wenn es wieder einschläft!'),
      { wenn: { ereignis: 'dschungel-trommeln' }, sagt: 'Nicht reden. Trommeln. Da steht noch eine.', wahl: [{ text: 'Mittrommeln', tun: { aktivitaet: 'dschungel-kreis' } }, { text: 'Nur zuhören', sagt: 'Mit dem Fuß geht auch.', wirkung: { laune: 3 } }] },
      { sagt: 'Trommelgruppe Sonnenaufgang. Unter der Woche unterrichten wir Musik an der Gesamtschule. Hier hört wenigstens jemand zu.',
        wahl: [
          { text: 'Den Rhythmus vormachen', sagt: 'Kurz. Kurz. Lang. So klopft man auch an die Wurzeltür am Riesenbaum. Steht nur nirgends.', wirkung: { ton: rhythmus, flag: { 'dschungel-takt': true }, effekt: { art: 'steigt', was: 'note', farbe: '#F2C94C', n: 6 } } },
          { text: 'Wann ist die Zeremonie?', sagt: k => `${Gross(zeremonien(k.l.tag).map(uhrwort).join(', '))}. Am Tempelplatz, um den Sonnenstein.`, wirkung: { flag: { 'ziel-ort': 'park.tempelplatz' }, kennt: 'park.tempelplatz' } }, { text: 'Weitermachen' }] }] },

  { id: 'dschungel-tau', name: 'Herr Tau, Nebelmeister', zeigName: true, tags: ['personal'], look: { haut: '#F0CBA4', haar: '#E9E4D8', hemd: '#5E8F7A', hose: '#33433C', hut: 'kappe', hand: 'eimer', handFarbe: '#9ADBD0' }, tag: beiGewitter('07:00', '18:30', 'park.tempelpfad', 'treff'),
    nah: [{ wenn: { ereignis: 'dschungel-nebelstoss' }, r: 6, sagt: 'Ha! So muss das! Man sieht gar nichts!', einmal: 'tag' }, { wenn: { wetter: 'nebel' }, r: 4, sagt: 'Der hier ist nicht von mir. Amateurarbeit.', einmal: 'tag' }, { r: 3.5, sagt: ['Nicht auf die Düse treten.', 'Riechen Sie das? Nichts. Genau. Frisch gefiltert.', 'Nebel ist Handwerk.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Bei Gewitter macht es der Himmel selbst. Unbezahlt.'), WACH('Goldener Nebel. Ich wusste nicht, dass der das kann.'),
      { sagt: k => ['Ganz dünn heute, wie bestellt. Die Palmen gucken schon komisch.', 'Zweiundsechzig Düsen am Wegrand. Jede hat einen Namen.', 'Volle Pulle, wie bestellt. Einer hat sich schon bei mir vorgestellt. Zweimal.'][k.s.flags['dschungel-nebel'] ?? 1],
        wahl: [
          ...[['Weniger Nebel', 0, 'Dünn. Na gut. Man sieht dann halt alles.'], ['Nebel wie immer', 1, 'Normal. Die Mitte. Langweilig, aber sicher.'], ['Dichter Nebel', 2, 'Endlich ein Chef mit Geschmack.']].map(([text, n, sagt]) => ({ text, wenn: k => chef(k) && (k.s.flags['dschungel-nebel'] ?? 1) !== n, sagt, wirkung: { flag: { 'dschungel-nebel': n }, effekt: { art: 'steigt', was: 'rauch', n: 4 + 6 * n } } })),
          { text: 'Alle Düsen auf einmal', wenn: k => chef(k) && k.s.flags['dschungel-stoss'] !== k.l.tag, zeige: 'immer', sperre: 'Einmal am Tag. Danach ist der Tank leer.', sagt: 'Halten Sie sich fest. Bei Nässe kommt übrigens der blaue Frosch raus. Der hält das für Regen.', wirkung: [{ wirkung: tagZu('dschungel-stoss') }, { wirkung: { loese: { 'dschungel-nebelstoss': 12 }, ton: 'gas' } }] },
          { text: 'Schöne Arbeit' }] }] },

  { id: 'dschungel-doerte', name: 'Dörte Kranz, Figurentechnik', zeigName: true, tags: ['personal'], look: { haut: '#E8BE96', haar: '#C2452E', hemd: '#2E4A5C', hose: '#2E4A5C', hand: 'schluessel' },
    tag: [{ von: '05:30', weg: true }, { von: '20:30', runde: ['park.weg-der-vergessene-tempel', 'park.weg-pfad-der-ahnen', 'park.tempelplatz'], takt: 26, tut: 'ölt die Tiere' }, { von: '00:25', weg: true }],
    nah: [{ r: 4, sagt: ['Nicht erschrecken. Der Tukan ist aus.', 'Zu ist zu. Aber der Chef darf wohl.', 'Pst. Das Faultier läuft gerade seine Strecke.'], einmal: 'tag' }],
    rede: [{ sagt: 'Kranz, Figurentechnik, Nachtschicht. Zwölf Tiere, zwölf Motoren, ein Ölkännchen.',
      wahl: [
        { text: 'Die Taschenlampe halten', wenn: k => k.s.flags['dschungel-geoelt'] !== k.l.tag, dauert: 20, sagt: 'Danke. Zu zweit sieht man, wo es quietscht. Morgen verbeugt sich der Tukan wieder ganz.', wirkung: [{ wirkung: tagZu('dschungel-geoelt') }, { wirkung: { laune: 4, erholung: -3, zaehle: 'dschungel-geholfen', tagebuch: 'Nachts im Dschungel einen Tukan geölt. Er war sehr geduldig.' } }] },
        { text: 'Sind alle Vögel aus Blech?', sagt: 'Fast. Am Expeditionscafé wohnt ein Spatz. Der ist echt. Den bekomme ich nicht raus und will es auch nicht.', wirkung: { flag: { 'dschungel-spatz-tipp': true } } },
        { text: 'Wie bewegt sich das Faultier?', sagt: 'Gar nicht. Ich hänge es jede Nacht einen Meter weiter. Es hat schon einen Fanclub.' }, { text: 'Gute Nacht' }] }] },

  { id: 'dschungel-runa', name: 'Runa, Wegbegleitung', zeigName: true, tags: ['personal'], look: { ...LEINEN, hemd: '#3F7F5F', haut: '#F2C79E', haar: '#5B3524', hand: 'schild' }, tag: beiGewitter('09:00', '20:10', 'park.tor-dschungel', 'treff'),
    nah: [{ wenn: { nie: 'dschungel-runa-da' }, r: 5, sagt: 'Dreht euch um! Das ist der letzte Blick auf den Leuchtturm.', einmal: 'immer', wirkung: { nie: 'dschungel-runa-da' } }, { wenn: { wetter: 'schnee' }, r: 5, sagt: 'Schnee im Dschungel. Die Palmen sind auch überrascht.', einmal: 'tag' }, { r: 4, sagt: ['Ab hier wird es feucht.', 'Willkommen im Dschungel. Kopf einziehen, Wurzel.', 'Der Weg ist rechts. Links ist auch der Weg.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Der Tunnel ist aus Wurzeln und innen aus Stahl. Ich warte trotzdem lieber hier.'), WACH('Man sieht es bis hierher! Geradeaus, immer dem Gold nach!'),
      { sagt: 'Hafen hinter euch, Dschungel vor euch. Wo soll es hingehen?',
        wahl: [['Zum Forscherlager', LAGER, 'Beim Café links den Berg hoch. Fragt nach der Professorin. Sie fragt sonst nach euch.'], ['Dahin, wo man den Sturz sieht', 'park.weg-tempelring-3', 'Unten am See am Geländer stehen bleiben. Alle zwölf Minuten fällt ein Boot.'], ['Zur Pyramide', 'park.pyramide', 'Kann man nicht verfehlen. Man hört sie ja.'], ['Zu den Trommlern', 'park.inka-station', 'Immer dem Bauchgefühl nach. Das ist die Trommel.']]
          .map(([text, ort, sagt]) => ({ text, sagt, wirkung: { flag: { 'ziel-ort': ort }, ...(/^park\.(?!weg-)/.test(ort) && { kennt: ort }) } })).concat({ text: 'Nur mal gucken', sagt: 'Die beste Art.' }) }] },

  { id: 'dschungel-knut', name: 'Knut, Klimaschleuse', zeigName: true, tags: ['personal'], look: { haut: '#F6D3B4', haar: '#D9B45A', hemd: '#4FA3C7', hose: '#28405A', hut: 'kappe', hand: 'klemmbrett' }, tag: beiGewitter('09:00', '20:10', 'park.weg-eisspalte', 'treff'),
    nah: [{ wenn: { traegt: { tag: 'warm' } }, r: 5, sagt: 'Vorbildlich angezogen. Durchgehen.', einmal: 'tag' }, { wenn: { zustand: 'nass' }, r: 5, sagt: 'Nass in die Polarwelt? Mutig. Ihr werdet knistern.', einmal: 'tag' }, { r: 4, sagt: ['Dreißig Meter. Danach ist Winter.', 'Oben schwitzt die Palme, unten friert das Geländer.', 'Jacke zu. Danke. Weiter.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Im Café ist es warm und trocken. Kenne ich so nicht.'), WACH('Bei mir taut es golden. Das trage ich ein.'),
      { sagt: 'Klimaschleuse, dreißig Meter. Hinter mir ist Dschungel, vor mir Polarnacht. Dazwischen bin ich, mit Klemmbrett.',
        wahl: [
          { text: 'Warum dampfen hier alle?', sagt: 'Warm und feucht rein, kalt raus. Das macht jeder. Manche halten sich für verdampft und wollen zum Arzt.' },
          { text: 'Was schreibst du auf?', sagt: k => `Wer durchgeht. Heute ${(k.s.heute.n['dschungel-schleuse'] || 0) + 1 > 1 ? `ihr schon ${k.s.heute.n['dschungel-schleuse']} Mal` : 'ihr noch gar nicht'}. Gestern ein Hund mit Mütze.` },
          { text: 'Und die Kamera?', sagt: 'Beschlägt, wenn ihr aus der Kälte zurückkommt. Fünf Minuten warten, dann seht ihr wieder was.' }, { text: 'Weiter' }] }] },

  { id: 'dschungel-elster', name: 'Frau Elster', zeigName: true, tags: ['gast'], look: { haut: '#F2C79E', haar: '#EDEDED', hemd: '#9A6B4B', hose: '#4A5A3E', brille: true, hut: 'stroh', hand: 'kamera' }, tag: beiGewitter('09:30', '19:30', 'park.info-ds', 'treff'),
    nah: [{ wenn: k => k.s.flags['dschungel-nebel'] === 2, r: 4, sagt: 'Bei dem Nebel zähle ich nach Gehör. Null.', einmal: 'tag' }, { wenn: k => hatte(k, 'dschungel-tiere', 'dschungel-t-spatz'), r: 4, sagt: 'Die mit dem Spatz! Setzt euch. Leise.', einmal: 'tag' }, { r: 4, sagt: ['Psst. Ein Tukan. Aus Blech, aber schön.', 'Zwanzig Papageien. Alle verschraubt.', 'Nicht so stampfen.'], einmal: 'tag' }],
    rede: [
      GEWITTER('Drinnen sitzt auch einer. Unter Tisch drei. Nicht hinsehen!'), WACH('Alle Vögel gleichzeitig! Sogar die, die aus sind!'),
      { sagt: k => { const n = zahl(k, 'dschungel-tiere'); return hatte(k, 'dschungel-tiere', 'dschungel-t-spatz') ? `Ihr habt ihn auch gesehen. Den Spatz. Dann sind wir jetzt vier, die Bescheid wissen. ${n} von 13 Tieren, nicht schlecht.` : `Elster. Wie der Vogel, den es hier auch nicht gibt. Meine Liste von heute: Tukane drei, Papageien zwanzig, echte Vögel eins. ${n ? `Ihr habt ${n} von 13 Tieren.` : ''}`; },
        wahl: [
          { text: 'Welcher ist echt?', wenn: k => !hatte(k, 'dschungel-tiere', 'dschungel-t-spatz'), sagt: 'Vor dem Expeditionscafé, unter den Tischen. Nicht hinrennen. Krümel streuen und still sitzen.', wirkung: { flag: { 'dschungel-spatz-tipp': true, 'ziel-ort': 'park.expeditionscafe' }, kennt: 'park.expeditionscafe' } },
          { text: 'Welche Tiere fehlen uns?', tun: { album: 'dschungel-tiere' } }, { text: 'Weiter gutes Zählen' }] }] },

  { id: 'dschungel-holger', name: 'Holger', tags: ['gast'], look: { haut: '#F2C79E', haar: '#6B4A2B', hemd: '#C25B3F', hose: '#3B4A63', kurz: true, hand: 'tasche' }, tag: beiGewitter('10:00', '18:30', 'park.weg-pfad-der-ahnen', 'treff'),
    nah: [{ r: 3, sagt: ['Nein, Mats, der ist aus Stein. Der auch.', 'Zwei Stunden. Für einen Frosch.', 'Wir hätten auch ins Karussell gekonnt.'], einmal: 'besuch' }],
    rede: [GEWITTER('Er wollte draußen bleiben. Wegen des Froschs.'), { wenn: k => k.s.merk['dschungel-mats']?.frosch, sagt: 'Ihr habt ihm den Frosch gezeigt. Er hat seitdem zweihundert Fotos gemacht. Von einem Frosch. Danke, glaube ich.' }, { sagt: 'Mein Sohn sucht den blauen Frosch. Der steht im Prospekt. Im Prospekt steht nicht, dass er nur bei Nässe kommt.', wahl: [{ text: 'Wir halten die Augen auf', sagt: 'Haltet sie für mich mit auf. Meine sind müde.' }, { text: 'Nebelmeister Tau kann nachhelfen', sagt: 'Mats hat ihn schon elfmal gefragt. Er hört nur auf den Chef. Wer immer das ist.' }, { text: 'Viel Glück' }] }] },
  { id: 'dschungel-mats', name: 'Mats, 8', zeigName: true, tags: ['gast', 'kind'], bild: 'park/dschungel/kind', tag: beiGewitter('10:00', '18:30', 'park.weg-pfad-der-ahnen', 'treff'),
    nah: [{ wenn: k => hatte(k, 'dschungel-tiere', 'dschungel-t-frosch') && !k.s.merk['dschungel-mats']?.frosch, r: 4, sagt: 'Habt ihr ihn gesehen? HABT IHR IHN GESEHEN?', einmal: 'tag' }, { r: 3, sagt: ['Er ist blau. Mit Punkten.', 'Papa hat keine Geduld.', 'Pst, ich bin ein Farn.'], einmal: 'besuch' }],
    plausch: [{ mit: 'dschungel-holger', wenn: { nicht: { wetter: 'gewitter' } }, zeilen: ['Papa, da!', 'Das ist ein Gast mit grünem Pulli.'] }, { mit: 'dschungel-holger', wenn: k => !k.l.wetter.nass && !k.s.merk['dschungel-mats']?.frosch, zeilen: ['Kann es nicht mal regnen?', 'Es regnet nicht nach Wunsch, Mats.', 'Der Mann mit dem Eimer kann das.'] }],
    rede: [
      GEWITTER('Jetzt ist er bestimmt draußen. JETZT. Und wir sitzen hier.'), WACH('Alles ist golden! Sogar Papa!'),
      { wenn: k => k.s.merk['dschungel-mats']?.frosch, sagt: ['Guck! Zweihundertzwölf Bilder. Auf dem hier zwinkert er.', 'Papa schuldet mir ein Eis. Und euch ein halbes.'] },
      { wenn: k => hatte(k, 'dschungel-tiere', 'dschungel-t-frosch'), sagt: 'Ihr habt den Frosch gesehen? Wo?',
        wahl: [{ text: 'Vor dem Steinfrosch am Wasserfall, wenn es nass ist', sagt: 'ICH HAB ES GEWUSST. Papa! PAPA! Da, nehmt das. Das ist mein bestes Bild.', wirkung: { merke: { frosch: true }, sammle: { 'dschungel-fotos': 'dschungel-m-farn' }, laune: 6, effekt: { art: 'steigt', was: 'herz', n: 5 }, ton: 'win', tagebuch: 'Mats weiß jetzt, wo der Frosch wohnt. Sein Vater weiß es damit auch.' } }, { text: 'Das bleibt unser Geheimnis', sagt: 'Dann sucht ihr aber auch weiter. Ich seh euch.' }] },
      { sagt: 'Ich such den blauen Frosch. Der kommt nur, wenn es nass ist. Der Mann mit dem Eimer kann Nebel machen, aber der hört nur auf den Chef.', wahl: [{ text: 'Wir gucken mal', sagt: 'Leise! Nicht so wie Papa.' }] }] },
];

// Wer wo steht. Reihenfolge = Vorrang: Das Idol ist wach, dann das Lagerfeuer oder die Zeremonie, sonst der Stammplatz
const E = id => ({ ereignis: `dschungel-${id}` });
export const ORTE_DER_LEUTE = [
  steht('dschungel-amalia', { ort: 'park.tempelpfad', at: [[293, 109]], wenn: E('erwacht'), als: { bewegt: 'jubelt' }, tut: 'bestaunt das Idol' }, { ort: 'park.tempelpfad', at: [[279, 106]], wenn: E('abend'), tut: 'sitzt am Feuer' }, { ort: 'park.tempelpfad', at: [[280, 107]], wenn: TROCKEN, tut: 'liest die Inschrift' }),
  steht('dschungel-ottokar', { ort: 'park.tempelpfad', at: [[291, 109]], wenn: E('erwacht'), als: { bewegt: 'jubelt' }, tut: 'staunt' }, { ort: 'park.tempelpfad', at: [[278, 105]], wenn: E('abend'), tut: 'rührt um' }, { ort: 'park.tempelpfad', at: [[274, 105]], wenn: TROCKEN, tut: 'rührt um' }),
  steht('dschungel-ruprecht', { ort: 'park.tempelpfad', at: [[296, 110]], wenn: E('erwacht'), tut: 'zeichnet alles ein' }, { ort: 'park.tempelpfad', at: [[274, 105]], wenn: E('abend'), tut: 'sitzt am Feuer' }, { ort: 'park.tempelplatz', at: [[298, 180]], wenn: TROCKEN, tut: 'zeichnet die Karte' }),
  steht('dschungel-wanja', { ort: 'park.tempelpfad', at: [[273, 106]], wenn: E('abend'), als: { hand: 'krug' }, tut: 'sitzt am Feuer' }),
  steht('dschungel-trommler', { ort: 'park.tempelplatz', at: [[310, 182], [313, 184], [316, 184]], wenn: { eins: [E('aufzug'), E('erwacht')] }, als: { bewegt: 'wippt' }, tut: 'trommelt' }, { ort: 'park.inka-station', at: [[319, 95], [321, 95], [323, 95]], wenn: TROCKEN, als: { bewegt: 'wippt' }, tut: 'trommelt' }),
  steht('dschungel-tau', { ort: 'park.tempelpfad', at: [[269, 112]], wenn: TROCKEN, tut: 'stellt die Düsen' }),
  steht('dschungel-runa', { ort: 'park.tor-dschungel', at: [[254, 159]], wenn: TROCKEN, tut: 'weist den Weg' }),
  steht('dschungel-knut', { ort: 'park.weg-eisspalte', at: [[400, 206]], wenn: TROCKEN, tut: 'führt Buch' }),
  steht('dschungel-elster', { ort: 'park.info-ds', at: [[342, 197]], wenn: TROCKEN, tut: 'zählt Vögel' }),
  steht('dschungel-holger', { ort: 'park.weg-pfad-der-ahnen', at: [[272, 143]], wenn: TROCKEN, tut: 'wartet auf den Frosch' }),
  steht('dschungel-mats', { ort: 'park.weg-pfad-der-ahnen', at: [[270, 142]], wenn: TROCKEN, tut: 'sucht den Frosch' }),
];
