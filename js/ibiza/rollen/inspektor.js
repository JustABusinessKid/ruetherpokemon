// Ibiza-Welt, Paket „rollen“: Hotelinspektor. Klemmbrett in die Hand, an echten Orten Beanstandungen sammeln (drei genügen), damit an die Rezeption:
// Suite, goldenes Bändchen, alle freundlich. Ab da läuft eine Uhr in Urlaubsminuten: erst kommt ein Fax, dann der echte Inspektor, Señor Salgado, und
// am Ende steht er vor einem. Fünf Enden (Sammlung rollen-enden). Danach geht es zurück ins eigene Zimmer.
// Die Suite ist Zimmer 5102: gleich geschnitten wie das eigene. Umgezogen wird nur der Merker flags.zimmer; Schrank, Safe und Unordnung gehören dem
// Paket zimmer und ziehen von selbst mit. insp: { n: Minuten seit dem Einzug, s: Stufe, q: richtige Antworten, tag: Tag des Endes, ende }
import { wirke, rufname, minuten } from '../kern.js';
import { neben } from '../entdecken/hilfen.js';
import { auftritt } from '../weltlauf/hilfe.js';
import { R, B, P, aktiv, glaube, auffliegen, satz, folge, setzeFolge } from './rolle.js';
import { antworte } from './anliegen.js';

export const SUITE = 'wing-5000.zimmer-5102', ZEIT = { fax: 45, da: 90, vor: 170 }; // Urlaubsminuten nach dem Einzug
const ZIMMER = R('zimmer'), BAND = R('band'), I = 'inspektor', NOETIG = 3;

// ---------- Beanstandungen: [Kennung, Stelle, Name, was man sieht, [sachlich], [übertrieben], [Auge zu], so sieht es danach aus] ----------
const MAENGEL = [
  ['nudel', neben('la-sal.buffet', 'buffet', 4), 'Eine Nudel im Obst', 'Zwischen Melone und Ananas liegt eine Nudel. Sie liegt da schon länger. Sie hat sich eingelebt.', 'Fremdkörper, teigig, Obstbereich.', 'Teigbefall. Ganze Melone betroffen.', 'Die Nudel wird diskret gegessen.', 'Neben dem Obst steht ein Schild: „Nudelfrei seit gestern.“'],
  ['liegen', neben('pool-palace', 'liege', 40), '134 Liegen, 134 Handtücher', 'Hundertvierunddreißig Liegen. Hundertvierunddreißig Handtücher. Vier Menschen.', 'Belegung hundert Prozent, Nutzung drei.', 'Geisterliegen. Verdacht auf Handtücher ohne Halter.', 'Man rückt das eigene Handtuch gerade.', 'Auf einer Liege klebt ein Zettel: „Diese Liege ist geprüft. Bitte liegen.“'],
  ['aufzug', neben('wing-3000.halle', 'tuer', 0), 'Der Aufzug „kommt gleich“', 'Auf dem Zettel am Aufzug steht „Kommt gleich“. Der Zettel ist vergilbt.', 'Aufzug: angekündigt, nicht erschienen.', 'Aufzug vermisst. Zeugen gesucht.', 'Treppe ist auch gesund.', 'Der Zettel ist neu: „Kommt sehr gleich.“'],
  ['palme', neben('lobby-palace.sitzgruppe'), 'Die Plastikpalme', 'Die Palme ist aus Plastik. Die Erde ist nass. Jemand gießt sie. Jeden Tag.', 'Künstliche Pflanze, natürlich gegossen.', 'Ertrinkende Kunststoffpalme. Tierschutz informieren.', 'Sie sieht glücklich aus.', 'An der Palme hängt ein Zettel: „Bitte nicht gießen. Ernsthaft, Manolo.“'],
  ['uhr', neben('spa.empfang', 'regal', 0), 'Die Uhr im Spa', 'Die Uhr geht elf Minuten nach. Darunter steht: „Zeit ist relativ.“ Die Massage kostet nach der anderen Uhr.', 'Zeitabweichung elf Minuten, zu Gunsten des Hauses.', 'Systematischer Zeitdiebstahl.', 'Elf Minuten jünger. Warum nicht.', 'Unter der Uhr steht jetzt: „Zeit ist elf Uhr vierzig.“ Immer.'],
  ['stufe', neben('the-stage'), 'Stufe drei', 'Stufe drei wackelt. Stufe vier wartet, bis man bei Stufe drei war.', 'Stufe drei: nachgiebig.', 'Treppe mit Charakter. Der Charakter ist schlecht.', 'Man nimmt zwei auf einmal.', 'Stufe drei ist festgeschraubt. Jetzt wackelt der Rest.'],
  ['topf', neben('personal.kueche', 'geraet', 0, 'herd'), 'Der Topf ohne Jahr', 'Auf dem Deckel steht ein Datum. Tag und Monat. Kein Jahr. Der Deckel klemmt.', 'Suppe, Jahrgang unklar.', 'Archäologischer Fund. Küche sofort absperren.', 'Man macht den Deckel wieder zu.', 'Auf dem Deckel steht jetzt auch ein Jahr. Es hilft nicht.'],
  ['waage', neben('shop.kasse'), 'Die Waage im Shop', 'Die Waage zeigt ohne alles schon achtzig Gramm. „Das ist die Luft“, steht auf einem Zettel.', 'Waage: achtzig Gramm Vorsprung.', 'Luft wird hier als Ware verkauft.', 'Luft ist auch etwas wert.', 'Die Waage zeigt null. Auch, wenn etwas draufliegt.'],
];
const buchen = (id, basis, gut, schlecht) => [{ wirkung: { sammle: { [R('maengel')]: R(`m-${id}`) } } }, { wirkung: k => { const S = P(k); if (!S.m.includes(id)) S.m.push(id); setzeFolge(k, `m-${id}`); k.zt = antworte(k, I, basis, gut, schlecht);
  const n = S.m.length; satz(k, n < NOETIG ? `Auf dem Klemmbrett: ${n} von ${NOETIG}.` : S.insp ? `Auf dem Klemmbrett: ${n}.` : `Auf dem Klemmbrett: ${n}. Das reicht. An der Rezeption „Hotelinspektion“ sagen.`); if (n >= NOETIG && !S.insp) k.s.flags['ziel-ort'] ||= 'lobby-palace.rezeption'; } }];
const istBehoben = (k, id) => folge(k, `m-${id}`, null, 1, 3), offen = (k, id) => !P(k).m.includes(id) && !istBehoben(k, id); // drei Tage hält eine Reparatur, dann ist die Nudel zurück
const mangel = ([id, stelle, name, sagt, sachlich, zuviel, auge]) => ({ id: R(`mangel-${id}`), ...stelle, name, zeichen: 'schild', wenn: k => !!aktiv(k, I) && offen(k, id), rede: [{ sagt, wahl: [
  { text: `Sachlich notieren: „${sachlich}“`, wirkung: buchen(id, null, ['Notiert. Mit Uhrzeit. {n} klickt den Stift zweimal.', 5]), sagt: k => k.zt },
  { text: `Übertreiben: „${zuviel}“`, wirkung: buchen(id, 0.5, ['{n} unterstreicht es doppelt. Hinten lässt jemand ein Tablett fallen.', 10], ['Ein Kellner liest mit. „Ist das nicht etwas viel?“', -6]), sagt: k => k.zt },
  { text: `Ein Auge zudrücken: ${auge}`, sagt: 'Einer vom Personal hat es gesehen und nickt sehr dankbar. Auf dem Klemmbrett bleibt die Zeile leer.', wirkung: k => { wirke({ ruf: { personal: 2 }, laune: 1 }, k); setzeFolge(k, `auge-${id}`); } }] }] });
const behoben = ([id, stelle, name, , , , , danach]) => ({ id: R(`behoben-${id}`), karte: stelle.karte, at: stelle.at, name: `${name}, behoben`, zeichen: 'schild', bild: B('p-aushang'), wenn: k => istBehoben(k, id), tun: { sagt: danach } });

// ---------- Einzug und Auszug ----------
export function einzug(k) {
  const s = k.s, S = P(k), p = aktiv(k, I);
  s.flags[ZIMMER] ||= s.flags.zimmer || 'wing-3000.zimmer-3102'; s.flags[BAND] ||= s.band; s.flags.zimmer = SUITE; s.flags['ziel-ort'] = '@zimmer';
  S.insp = { n: 0, s: 0, q: 0, tag: 0, ende: null };
  wirke({ band: 'gold', kennt: ['@zimmer', 'wing-5000'], laune: 12, ruf: { personal: 3 }, zaehle: R('suite'), tagebuch: `${rufname(p || s.wer)} ist jetzt Hotelinspektor. Wir wohnen in der Suite 5102 und tragen Gold. Der Page hat alles hinübergetragen.` }, k);
  satz(k, 'Suite 5102, goldenes Bändchen, Essen und Trinken frei. Die alte Zimmerkarte schließt jetzt dort. Der Page trägt die Koffer hinüber.');
}
export function auszug(k, text) {
  const s = k.s; if (!s.flags[ZIMMER]) return;
  s.flags.zimmer = s.flags[ZIMMER]; if (s.band === 'gold') s.band = s.flags[BAND] || 'blau';
  delete s.flags[ZIMMER]; delete s.flags[BAND]; if (s.flags['ziel-ort'] === '@zimmer') delete s.flags['ziel-ort'];
  P(k).insp = null; P(k).m = [];
  satz(k, text); k.meld.push({ art: 'band', text: `Bändchen: ${s.band}` });
}
const HEIM = 'Der Page trägt alles zurück ins eigene Zimmer. Es ist kleiner geworden.';
// Ein Ende: in die Sammlung, ins Tagebuch; gleich ausziehen oder erst am nächsten Vormittag
const beende = (id, tagebuch) => k => { const S = P(k); setzeFolge(k, 'ende', id); wirke({ zaehle: R('inspektion'), tagebuch }, k); if (S.insp) Object.assign(S.insp, { ende: id, tag: k.l.tag }); };
const ENDEN = [['weg', 'Rechtzeitig weg', 'Als er kam, war schon aufgeräumt.', 'Ausziehen, bevor er vor euch steht: an der Rezeption abmelden.'], ['hof', 'Der falsche Hof', 'Er prüft jetzt Rasenmäher.', 'Dem echten Inspektor einen anderen Ort empfehlen.'], ['kollege', 'Unter Kollegen', 'Zwei Inspektoren, ein Urteil.', 'Ihn als Kollegen begrüßen und seine drei Fragen bestehen.'], ['bezahlt', 'Eine Liege in der Sonne', 'Er hat sich umentschieden. Er liegt.', 'Er hat seit elf Jahren keinen Urlaub gehabt. Das ist eine Schwäche.'], ['erwischt', 'Amtlich falsch', 'Das Klemmbrett war echt. Sonst nichts.', 'Auffliegen. Das geht von selbst.']];
export const sammlungen = {
  [R('maengel')]: { name: 'Beanstandungen', text: 'Was in diesem Hotel nicht stimmt. Mit Klemmbrett zu finden.', bild: B('i-klemmbrett'), eintraege: MAENGEL.map(([id, , name, , sachlich]) => ({ id: R(`m-${id}`), name, text: `„${sachlich}“`, hinweis: 'Mit dem Klemmbrett in der Hand durch das Hotel gehen.' })), belohnung: [{ alle: true, text: 'Alle acht: Man grüßt euch jetzt auch ohne Klemmbrett', wirkung: { ruf: { personal: 8 }, sats: 1500 } }] },
  [R('enden')]: { name: 'Wie die Inspektion ausging', text: 'Fünf Arten, kein Hotelinspektor zu sein.', bild: B('g-salgado'), eintraege: ENDEN.map(([id, name, text, hinweis]) => ({ id: R(`e-${id}`), name, text, hinweis, ...(id === 'erwischt' && { von: 'auffliegen' }) })), belohnung: [{ ab: 3, text: 'Drei Enden: Das Amt schickt eine Bewerbung', wirkung: { sats: 1200, laune: 10 } }] },
};
const ENDE = (id, tagebuch, mehr) => [{ wirkung: { sammle: { [R('enden')]: R(`e-${id}`) } } }, { wirkung: beende(id, tagebuch) }, ...(mehr ? [{ wirkung: mehr }] : [])];

// ---------- An der Rezeption: drei Fragen ----------
const frage = (id, sagt, wahl, weiter, x = {}) => ({ id, nur: true, sagt, ...x, wahl: wahl.map(([text, basis, gut, schlecht]) => ({ text, weiter, wirkung: k => { k.zt = antworte(k, I, basis, gut, schlecht); }, sagt: k => k.zt })) });
const AUFTRITT = { id: R('auftritt'), name: 'Rezeption', rede: [
  { sagt: 'Das Klemmbrett liegt auf dem Tresen. Eine Hand geht langsam zum Telefon. „Eine Inspektion? Davon steht hier nichts.“', wahl: [
    { text: '„Natürlich nicht. Sonst wäre es keine.“', wirkung: k => { k.zt = antworte(k, I, 0.7, ['Die Hand geht langsam vom Telefon weg.', 8], ['Die Hand bleibt am Telefon.', -8]); }, sagt: k => k.zt, weiter: 'zwei' },
    { text: 'Schweigen und etwas notieren', wirkung: k => { k.zt = antworte(k, I, 0.6, ['{n} schreibt „Milch, Eier“. Drüben wird jemand blass.', 9], ['„Schreiben Sie da ‚Milch‘?“', -8]); }, sagt: k => k.zt, weiter: 'zwei' },
    { text: 'Doch lieber nicht', sagt: '„Schönen Tag noch.“ Das Klemmbrett verschwindet unter dem Arm.' }] },
  frage('zwei', '„Und was haben Sie … gefunden?“', [
    ['Die Beanstandungen vorlesen', null, ['{n} liest vor. Bei Punkt drei setzt sich jemand hin.', 9]], ['„Fragen Sie nicht, was. Fragen Sie, wo überall.“', 0.55, ['„… Wo überall?“ – „Überall.“', 12], ['„Also nichts Konkretes?“', -8]], ['„Das Problem heißt Nudel.“', 0.45, ['Alle nicken. Jeder hier kennt die Nudel.', 12], ['„Wir haben mehrere Nudeln.“', -6]]], 'drei'),
  frage('drei', '„Was können wir tun, damit Sie sich … ein Bild machen?“', [
    ['„Ich prüfe von innen. Suite, bitte.“', 0.7, ['Ein Schlüssel liegt auf dem Tresen, bevor der Satz zu Ende ist.', 8], ['„Von innen?“ Kurze Pause. „Wie … gründlich.“', -5]], ['„Nichts. Ich habe ein Zelt dabei.“', 0.4, ['Das Entsetzen ist vollkommen. „Auf KEINEN Fall!“', 13], ['„Der Zeltplatz ist in San Antonio.“', -9]], ['„Plus 70 Prozent mehr Freundlichkeit.“', 0.5, ['Alle lächeln gleichzeitig. Es ist ein bisschen unheimlich.', 10], ['„Mehr als WAS?“', -6]]], 'urteil'),
  { id: 'urteil', nur: true, sagt: k => (zaehlt(k) ? '„Señor Inspektor. Die Suite 5102. Das goldene Bändchen. Selbstverständlich auch für die … Assistenten.“' : '„Wir rufen kurz beim Amt an und melden uns.“ Das ist höflich für: Nein. Morgen ist eine andere Schicht.'), wahl: [
    { text: 'Die Suite beziehen', wenn: zaehlt, wirkung: [{ wirkung: { ton: 'win' } }, { wirkung: einzug }], sagt: 'Der Page läuft schon. Alle lächeln. Es ist sehr still, bis ihr um die Ecke seid.' },
    { text: 'Würdevoll abgehen', wenn: k => !zaehlt(k), wirkung: { einmal: R('abgewiesen') }, sagt: 'Würdevoll. Bis zur Drehtür. Die ist eine Schiebetür.' }] },
] };
function zaehlt(k) { return (P(k).g[I] ?? 0) >= 35 && !!aktiv(k, I); }
const REZEPTION = { tags: ['rezeption'], wahl: [
  { text: '„Hotelinspektion.“ (Klemmbrett zeigen)', vorn: true, wenn: k => !!aktiv(k, I) && !P(k).insp && P(k).m.length >= NOETIG && k.s.einmal[R('abgewiesen')] !== k.l.tag, tun: { rede: AUFTRITT } },
  { text: '„Hotelinspektion?“ (Klemmbrett noch zu leer)', wenn: k => !!aktiv(k, I) && !P(k).insp && P(k).m.length < NOETIG, sagt: k => `Auf dem Klemmbrett stehen ${P(k).m.length} von ${NOETIG} Beanstandungen. Ein Inspektor ohne Beanstandungen ist ein Gast. Es gibt genug im Haus: Buffet, Pool, Lobby, Shop, Spa, Theater, Aufzug in Flügel 3000.` },
  { text: '„Die Inspektion ist beendet.“ (zurück ins eigene Zimmer)', vorn: true, wenn: k => !!P(k).insp && !P(k).insp.ende, sagt: 'Tiefes Ausatmen hinter dem Tresen. Alle winken. „Und der Bericht?“ – „Kommt.“ Er kommt nie.', wirkung: ENDE('weg', 'Inspektion beendet, bevor es jemand anders tat. Die Suite war weich.', k => auszug(k, HEIM)) }],
  nah: [{ r: 5, einmal: 'tag', wenn: k => P(k).insp?.s === 1, sagt: 'Señor! Da kam ein Fax. Es ist sehr … amtlich.' }, { r: 5, einmal: 'tag', wenn: k => !!P(k).insp && !P(k).insp.s, sagt: 'Señor Inspektor! Schmeckt die Luft?' }] };

// ---------- Der echte Inspektor ----------
const da = id => ({ ereignis: R(`salgado-${id}`) });
export const ereignisse = [['da', 'Taxi vor dem Haus', 20, 'Vor dem Haus hält ein Taxi. Ein Herr mit Klemmbrett steigt aus. Seins ist echt.'], ['geht', 'Hotelinspektion', 420, 'Señor Salgado beginnt seinen Rundgang. Er fragt nach einem Kollegen.'], ['hof', 'Inspektion im Wirtschaftshof', 420, 'Im Wirtschaftshof prüft jemand Rasenmäher.'], ['liegt', 'Ein Inspektor in der Sonne', 600, 'Am Pool liegt ein Herr im Anzug. Er lächelt.']]
  .map(([id, name, dauer, text]) => ({ id: R(`salgado-${id}`), name, chance: 0, von: ['06:00', '23:00'], dauer, text }));
const Q = (id, sagt, wahl, weiter) => ({ id, nur: true, sagt, wahl: wahl.map(([text, ok, t]) => ({ text, weiter, sagt: t, wirkung: k => { if (ok && P(k).insp) P(k).insp.q++; } })) });
const prueft = k => !!P(k).insp && !P(k).insp.ende; // die Inspektion läuft noch
const patzer = (k, d) => (aktiv(k, I) ? glaube(k, I, d) : auffliegen(k, I)); // ohne Klemmbrett in der Hand glaubt er einem gar nichts mehr
const GEHOFT = 'Señor Salgado sucht jetzt im Wirtschaftshof nach dem Kern des Problems. Olmo hat ihm einen Besen gegeben.';
const URTEIL = [['„Vier Sterne. Und ein Flan.“', 'vier', { ruf: { personal: 5 } }], ['„Zwei. Wegen der Palme.“', 'zwei', { ruf: { personal: -4 }, sats: 500 }], ['„Fünf. Weil wir hier wohnen.“', 'fuenf', { ruf: { personal: 3 }, laune: 6 }]];
const SALGADO = [
  { wenn: k => folge(k, 'ende', 'bezahlt', 0, 3), sagt: 'Er liegt. Der Schlips liegt daneben. „Elf Jahre Hotels“, sagt er, „und nie eine Liege.“ Er hebt ein Dosenbier. „Ich war nie hier.“', wahl: [{ text: 'Auf ihn anstoßen', wenn: { hat: 'dosenbier', einmal: R('anstossen') }, kostet: { dosenbier: 1 }, sagt: '„Auf die Nudel“, sagt er feierlich.', wirkung: { einmal: R('anstossen'), pegel: 6, laune: 5 } }, { text: 'Weiter so.' }] },
  { wenn: k => folge(k, 'ende', 'hof', 0, 3), sagt: 'Er kniet vor einem Rasenmäher. „Sie hatten recht“, sagt er. „Das hier ist der Kern des Problems. Neunzehnhundertvierundneunzig!“', wahl: [{ text: '„Bleiben Sie dran.“', sagt: 'Er bleibt dran.' }] },
  { wenn: k => folge(k, 'ende', 'kollege', 0, 3), sagt: '„Kollege!“ Er rückt näher. „Die Nudel“, flüstert er. „Ich habe sie auch gesehen.“', wahl: [{ text: 'Fachlich nicken', sagt: 'Ihr nickt beide. Lange.' }] },
  { wenn: k => !prueft(k), sagt: '„Salgado, Hotelaufsicht. Man hat mir einen Kollegen gemeldet. Mit Klemmbrett. Haben Sie jemanden gesehen?“', wahl: [{ text: '„Der ist abgereist.“', sagt: 'Er streicht etwas durch. Er sieht erleichtert aus. Er hasst Kollegen.' }, { text: '„Nein.“', sagt: 'Er schreibt „Nein“ auf. Mit Uhrzeit.' }] },
  { sagt: '„Salgado, Hotelaufsicht.“ Er sieht auf euer Klemmbrett. Dann auf seins. „Mir wurde ein Kollege gemeldet. In der Suite. Das Amt weiß von keinem Kollegen.“', wahl: [
    { text: '„Endlich! Ich warte seit Tagen auf Verstärkung.“', sagt: 'Er zögert. „Dann haben Sie nichts gegen drei Fragen.“', weiter: 'q1', wirkung: k => { P(k).insp.q = 0; } },
    { text: '„Der Skandal ist im Wirtschaftshof. Nicht hier.“', chance: { basis: 0.5, kunst: 'bluff', zustand: { betrunken: -0.2, voll: -0.4 } }, gut: { sagt: 'Er klappt den Block zu. „Im Wirtschaftshof.“ Er geht schnell. Er ist seit Jahren nicht so schnell gegangen.', wirkung: ENDE('hof', 'Der echte Inspektor prüft jetzt Rasenmäher. Wir behalten die Suite bis morgen Vormittag.', k => { wirke({ loeseAus: [R('salgado-geht'), R('salgado-da')], loese: R('salgado-hof') }, k); satz(k, GEHOFT); }) },
      schlecht: { sagt: '„Da komme ich gerade her“, sagt er. An seinem Schuh klebt Gras.', wirkung: k => patzer(k, -25) } },
    { text: '„Wann waren Sie zuletzt im Urlaub?“ (zwei Dosenbier, eine Liege)', kostet: { dosenbier: 2 }, zeige: 'immer', pleite: 'Zwei Dosenbier braucht es dafür. Die Kühlschränke im Haus sind voll davon.', chance: { basis: 0.75, ruf: { personal: 0.005 } }, gut: { sagt: 'Er rechnet. Er rechnet lange. Dann löst er den Schlips. „Welche Liege?“', wirkung: ENDE('bezahlt', 'Der echte Inspektor macht jetzt Urlaub. Der erste seit elf Jahren. Wir behalten die Suite bis morgen Vormittag.', k => { wirke({ loeseAus: [R('salgado-geht'), R('salgado-da')], loese: R('salgado-liegt') }, k); }) },
      schlecht: { sagt: '„Bestechung mit Bier?“ Er riecht daran. „Lauwarm.“ Er schreibt es auf.', wirkung: [{ wirkung: { tat: { was: 'Amtsperson bestochen', schwere: 15, zeuge: true } } }, { wirkung: k => patzer(k, -30) }] } },
    { text: '„Tausend Sats, und wir haben uns nie gesehen.“', kostet: { sats: 1000 }, zeige: 'immer', pleite: 'Dafür reichen die Sats nicht.', chance: { basis: 0.45, kunst: 'handeln' }, gut: { sagt: '„Sats?“ – „Plus 70 Prozent.“ Er versteht es nicht. Er nimmt es. Er kauft sich davon ein Eis und eine Liege.', wirkung: ENDE('bezahlt', 'Der echte Inspektor war günstiger als gedacht. Wir behalten die Suite bis morgen Vormittag.', k => { wirke({ loeseAus: [R('salgado-geht'), R('salgado-da')], loese: R('salgado-liegt') }, k); }) },
      schlecht: { sagt: '„Was sind Sats?“ Damit ist ein Bestechungsversuch leider auch erklärt.', wirkung: [{ wirkung: { tat: { was: 'Amtsperson bestochen', schwere: 15, zeuge: true } } }, { wirkung: k => patzer(k, -30) }] } },
    { text: 'Das Klemmbrett fallen lassen und rennen', sagt: 'Es fällt mit der Klammer nach oben. Er sieht sofort, dass es aus dem Kongress ist.', wirkung: k => auffliegen(k, I) }] },
  Q('q1', '„Wie viele Haare dürfen in einer Suppe sein?“', [['„Keins. Und es muss vom Koch sein.“', true, 'Er sieht auf. „Amtlich korrekt.“'], ['„Kommt auf die Suppe an.“', false, 'Er macht ein Kreuz. Kein gutes.'], ['„Drei. Alles darunter ist Geiz.“', false, 'Er macht zwei Kreuze.']], 'q2'),
  Q('q2', '„Was prüft man in einem Hotelzimmer zuerst?“', [['„Ob man den Fernseher vom Bett aus sieht.“', false, '„Das ist der dritte Punkt.“'], ['„Unter dem Bett. Immer unter dem Bett.“', true, 'Er nickt sehr langsam. Er hat dort Dinge gesehen.'], ['„Die Minibar. Von innen.“', false, 'Er sieht euch an, als hättet ihr recht. Aber falsch ist es trotzdem.']], 'q3'),
  Q('q3', '„Und wenn der Gast behauptet, das Meer sei zu laut?“', [['„Meer leiser stellen.“', false, 'Er schreibt das auf. Er wird es melden.'], ['„Gast umsetzen.“', false, '„Das machen Anfänger.“'], ['„Notieren. Nicken. Nichts tun.“', true, 'Er legt den Stift hin. „Sie sind vom Fach.“']], 'q-ende'),
  { id: 'q-ende', nur: true, sagt: k => ((P(k).insp?.q || 0) >= 2 ? '„Kollege.“ Er gibt euch die Hand. „Dann urteilen wir gemeinsam. Was geben wir dem Haus?“' : `„${P(k).insp?.q || 0} von drei.“ Er nimmt die Brille ab. „Sie sind kein Inspektor. Sie sind im Urlaub.“`), wahl: [
    ...URTEIL.map(([text, id, w]) => ({ text, wenn: k => (P(k).insp?.q || 0) >= 2, sagt: 'Es wird unterschrieben. Zweimal. Der Aushang hängt eine Stunde später an der Rezeption. „Die Suite räumen Sie bis heute Abend, Kollege. Vorschrift.“', wirkung: ENDE('kollege', 'Mit dem echten Inspektor ein gemeinsames Urteil gefällt. Es hängt jetzt am Empfang.', k => { setzeFolge(k, 'urteil', id); wirke(w, k); }) })),
    { text: 'Tief durchatmen', wenn: k => (P(k).insp?.q || 0) < 2, wirkung: k => auffliegen(k, I), sagt: 'Tief. Es hilft nicht.' }] },
];
export const figuren = [{ id: R('salgado'), name: 'Señor Salgado', bild: B('g-salgado'), zeigName: true, tags: ['rollen-salgado'],
  tag: auftritt({ ort: 'lobby-palace.rezeption', wenn: da('da'), tut: 'zeigt seinen Ausweis' }, { ort: 'pool-palace', haltung: 'liegt', wenn: da('liegt'), tut: 'macht Urlaub' }, { ort: 'wirtschaftshof', wenn: da('hof'), tut: 'prüft einen Rasenmäher' }, { runde: ['lobby-palace.sitzgruppe', 'la-sal.buffet', 'platz-lobby-west', 'pool-palace'], takt: 20, wenn: da('geht'), tut: 'prüft das Hotel' }),
  nah: [{ r: 5, einmal: 'tag', wenn: k => prueft(k), sagt: 'Moment. Dieses Klemmbrett kenne ich nicht.' }, { r: 5, einmal: 'tag', wenn: k => folge(k, 'ende', 'bezahlt', 0, 3), sagt: 'Pssst. Ich bin nicht hier.' }], rede: SALGADO }];
const URTEILE = { vier: 'Amtlicher Aushang: „Vier Sterne und ein Flan.“ Zwei Unterschriften. Eine davon ist eure.', zwei: 'Amtlicher Aushang: „Zwei Sterne. Grund: Palme.“ Jemand hat die Palme in Trauer gehüllt.', fuenf: 'Amtlicher Aushang: „Fünf Sterne. Begründung: persönlich.“ Der Page hat ihn laminiert.' };
export const punkte = [...MAENGEL.map(mangel), ...MAENGEL.map(behoben),
  { id: R('fax'), ...neben('lobby-palace.rezeption', 'geraet', 0), name: 'Ein Fax vom Amt', zeichen: 'brief', bild: B('p-fax'), wenn: k => prueft(k) && P(k).insp.s === 1 && k.s.einmal[R('fax-weg')] == null, rede: [{ sagt: '„Señor Salgado, Hotelaufsicht, trifft heute zur Prüfung ein. Bitte Suite freihalten.“ Die Suite. EURE Suite. Noch hat es keiner gelesen.', wahl: [
    { text: 'Einstecken', sagt: 'Jetzt weiß es niemand außer euch. Kommen wird er trotzdem. Aber keiner bringt ihn zur Suite: Das gibt euch eine halbe Stunde.', wirkung: k => { P(k).insp.n -= 30; P(k).insp.s = 1; k.s.einmal[R('fax-weg')] = k.l.tag; wirke({ laune: 3, tagebuch: 'Ein Fax vom Amt eingesteckt. Der echte Inspektor kommt.' }, k); } },
    { text: 'Aus „heute“ ein „heute in einem Jahr“ machen', chance: { basis: 0.45, kunst: 'technik' }, gut: { sagt: 'Mit dem Kugelschreiber vom Klemmbrett. Man sieht es kaum. Er kommt trotzdem, aber ohne Empfang: eine Stunde.', wirkung: k => { P(k).insp.n -= 60; k.s.einmal[R('fax-weg')] = k.l.tag; } }, schlecht: { sagt: '„Heute in einem Jhar.“ Die Rezeption liest es laut vor.', wirkung: k => { k.s.einmal[R('fax-weg')] = k.l.tag; glaube(k, I, -10); } } },
    { text: 'Liegen lassen und langsam packen', sagt: 'Abmelden geht am Tresen nebenan. Solange er nicht da ist, merkt es keiner.' }] }] },
  ...Object.entries(URTEILE).map(([id, sagt]) => ({ id: R(`urteil-${id}`), ...neben('lobby-palace.rezeption', 'geraet', 0), name: 'Amtlicher Aushang', zeichen: 'schild', bild: B('p-aushang'), wenn: k => folge(k, 'urteil', id, 0, 4), tun: { sagt } }))];

// ---------- Die Uhr ----------
const KONFRONTATION = { id: R('salgado'), name: 'Señor Salgado', bild: B('g-salgado'), rede: SALGADO };
export function minute(k) {
  const S = P(k), J = S.insp, m = k.l.min;
  if (!J) { if (k.s.flags[ZIMMER]) auszug(k, HEIM); return; } // nach einem beschädigten Stand: nie in der fremden Suite hängen bleiben
  if (S.aus[I] === k.l.tag && !J.ende) { ENDE('erwischt', 'Als Hotelinspektor aufgeflogen. Suite weg, Gold weg, Würde auch.').forEach(x => wirke(x.wirkung, k)); wirke({ loeseAus: R('salgado-geht') }, k); return auszug(k, `Die Suite ist weg, das goldene Bändchen auch. ${HEIM}`); }
  if (J.ende) { if (J.ende === 'kollege' ? k.l.tag > J.tag || m >= minuten('22:00') : k.l.tag > J.tag && m >= minuten('11:00')) auszug(k, J.ende === 'kollege' ? `Vorschrift ist Vorschrift: Die Suite ist geräumt. ${HEIM}` : `Elf Uhr, die Suite wird gebraucht. ${HEIM}`); return; }
  J.n++;
  if (J.s < 1 && J.n >= ZEIT.fax) { J.s = 1; satz(k, 'Irgendwo in der Lobby piept ein Faxgerät.'); }
  else if (J.s === 1 && J.n >= ZEIT.da) { J.s = 2; wirke({ loese: { [R('salgado-da')]: 25 }, ton: 'warn' }, k); }
  else if (J.s === 2 && J.n >= ZEIT.da + 25) { J.s = 3; wirke({ loese: R('salgado-geht') }, k); }
  else if (J.s === 3 && J.n >= ZEIT.vor) { J.n = ZEIT.vor - 30; /* wer ausweicht, trifft ihn in einer halben Stunde wieder */ satz(k, 'Es klopft einem jemand auf die Schulter. Mit einem Klemmbrett.'); wirke({ tun: { frei: true, gleich: true, rede: KONFRONTATION } }, k); }
}
export function neuerTag(k) { // eine Nacht in der Suite gehört einem; am Morgen danach ist das Fax da
  const J = P(k).insp, E = P(k).f.ende; delete k.s.einmal[R('fax-weg')];
  if (J && !J.ende) { if (J.n < ZEIT.fax) J.n = ZEIT.fax - 1; if (J.s >= 2) { J.s = 1; J.n = ZEIT.da - 10; } }
  if (E && k.l.tag - E[0] === 1 && ['hof', 'bezahlt'].includes(E[1])) wirke({ loese: R(E[1] === 'hof' ? 'salgado-hof' : 'salgado-liegt') }, k);
}
export const gehoert = k => { const J = P(k).insp, r = !!aktiv(k, I), n = P(k).m.length, T = [];
  if (r && !J) T.push({ id: R('g-insp'), jetzt: true, text: n >= NOETIG ? 'Das Klemmbrett ist voll genug. An der Rezeption „Hotelinspektion“ sagen.' : naechster(k) ? `Klemmbrett: ${n} von ${NOETIG} Beanstandungen. Im Haus wackelt genug.` : `Klemmbrett: ${n} von ${NOETIG} Beanstandungen. Gerade ist alles repariert. In zwei, drei Tagen wackelt es wieder.`, wann: 'jetzt', ort: (n < NOETIG && naechster(k)) || 'lobby-palace.rezeption' });
  if (J && !J.ende) T.push({ id: R('g-salgado'), jetzt: true, ...[{ text: 'Suite 5102 gehört euch. Bis jemand beim Amt nachfragt.', ort: '@zimmer' }, { text: 'Am Empfang liegt ein Fax vom Amt. Lesen, bevor es ein anderer tut. Oder abmelden.', ort: 'lobby-palace.rezeption' }][J.s] || { text: 'Der echte Inspektor ist im Haus. Ansprechen oder an der Rezeption abmelden.', ort: 'lobby-palace.rezeption' }, wann: 'jetzt' });
  if (J?.ende) T.push({ id: R('g-suite'), jetzt: true, text: J.ende === 'kollege' ? 'Die Suite gehört euch noch bis heute Abend um zehn.' : 'Die Suite gehört euch noch bis morgen um elf.', wann: 'jetzt', ort: '@zimmer' });
  return T; };
const ORTE = { nudel: 'la-sal', liegen: 'pool-palace', aufzug: 'wing-3000', palme: 'lobby-palace', uhr: 'spa', stufe: 'the-stage', topf: 'personal', waage: 'shop' };
const naechster = k => ORTE[MAENGEL.find(([id]) => offen(k, id))?.[0]];
// Solange die Inspektion läuft, gibt es alles, und zwar sofort: [Tags, Satz, Wirkung]
const NETT = [[['kellner', 'maitre'], 'Ein Gruß aus der Küche! Fünf Grüße!', { satt: 12, laune: 2 }], [['poolboy'], 'Ihre Liege, Señor. Vorgewärmt. Von mir.', { erholung: 6 }], [['page'], 'Darf ich Ihren Schatten tragen?', { laune: 3 }], [['security'], 'Rennen Sie ruhig. Rennen ist gesund.', { ruf: { personal: 1 } }],
  [['barkeeper'], 'Aufs Haus. Alles. Auch das Haus.', { laune: 3, sats: 100 }], [['animateur'], 'Wir haben heute frei gelächelt. Freiwillig!', { laune: 2 }], [['putzkolonne'], 'Hier war NIE eine Nudel.', { laune: 2 }]];
export const anhang = [REZEPTION, ...NETT.map(([tags, sagt, wirkung]) => ({ tags, nah: [{ r: 4, einmal: 'tag', wenn: prueft, sagt, wirkung }] }))];
