// Ibiza-Welt, Paket „entdecken“, Punkt 18: das Fotoalbum. Motive sieht man nur mit der Kamera in der Hand (Leihkamera von Tomás oder
// Einwegkamera aus dem Shop). Abdrücken blitzt, und wer daneben steht, reagiert und merkt es sich. Das Album hat Kapitel (jedes Kapitel ist
// selbst ein Eintrag, der sich füllt, wenn alle seine Motive da sind, mit Belohnung). Fehlende Motive stehen nur als „???“ im Album:
// Hinweise geben Figuren, Schilder und Aushänge (HINWEISE.tipp), und das Tagebuch merkt sie sich.
import { wirke, gilt, rnd, hashStr } from '../kern.js';
import { KAPITEL } from './motive.js';
import { E, B, KAMERA, TELE, FOTOS, und, neben, nichtErwischt, HINWEISE } from './hilfen.js';

const M = m => E(`m-${m}`), da = (k, id) => k.s.alben[FOTOS]?.[id] != null, herz = { art: 'steigt', was: 'herz', n: 2 };
const KLICK = [{ f: 1800, t: 0.03 }, { f: 900, t: 0.05 }];
// Alle Motive in einer Liste: { kurz, kap, name, wenn, text, tipp, stelle | figur, ruft, freund }
export const MOTIVE = KAPITEL.flatMap(K => [
  ...(K.motive || []).map(([kurz, name, stelle, wenn, text, tipp]) => ({ kurz, kap: K.id, name, stelle, wenn, text, tipp })),
  ...(K.portraets || []).map(([kurz, name, figur, wenn, text, tipp, ruft, freund]) => ({ kurz, kap: K.id, name, figur, wenn, text, tipp, ruft, freund }))]);
const vonKap = id => MOTIVE.filter(m => m.kap === id);

// ---------- Kapitel ----------
const LOHN = Object.fromEntries(KAPITEL.map(K => [K.id, { sammle: { [FOTOS]: E(`k-${K.id}`) }, effekt: { art: 'ruft', gruppe: true, text: `Kapitel voll: ${K.name}!`, ms: 4200 }, ton: 'levelup', ...K.lohn }]));
export const kapitelPruefen = k => { for (const K of KAPITEL) if (!da(k, E(`k-${K.id}`)) && vonKap(K.id).every(m => da(k, M(m.kurz)))) wirke(LOHN[K.id], k); };

// ---------- Tipps: ein fehlendes Motiv in den Worten einer Figur ----------
// kapitel: nur aus diesen; heute: zuerst, was gerade jetzt geht (Wetter, Uhrzeit, Ereignis). Innerhalb einer halben Stunde immer derselbe.
export function tippFuer(k, kapitel = null, salz = '', heute = false) {
  const fehlt = MOTIVE.filter(m => !da(k, M(m.kurz)) && (!kapitel || kapitel.includes(m.kap)));
  const jetzt = heute ? fehlt.filter(m => m.wenn && m.stelle && gilt(m.wenn, k)) : [], l = jetzt.length ? jetzt : fehlt;
  return l.length ? l[Math.floor(rnd(k.l.tag, hashStr(salz), Math.floor(k.l.min / 30)) * l.length)] : null;
}
HINWEISE.tipp = (k, kapitel, salz, heute) => tippFuer(k, kapitel, salz, heute)?.tipp || '';
// Antwort „Was lohnt sich?“ für ein Gespräch: sagt den Tipp und schreibt ihn ins Tagebuch
export const tippWahl = (salz, kapitel = null, text = 'Was lohnt sich zu fotografieren?', leer = 'Dir fehlt nichts mehr. Jedenfalls keins, das ich kenne.', heute = false) => ({ text, wenn: { hat: KAMERA }, sagt: k => tippFuer(k, kapitel, salz, heute)?.tipp || leer,
  wirkung: k => { const t = tippFuer(k, kapitel, salz, heute); if (t) wirke({ tagebuch: `Tipp: ${t.tipp}`, zaehle: E('tipp') }, k); } });

// ---------- Abdrücken ----------
// Wer neben dem Motiv steht, merkt, dass er mit drauf ist (nach Tag der Figur, der erste Treffer gilt)
const REAKTION = [
  ['tier', ['…?', '(blinzelt)'], null, null],
  ['englaender', ['Cheeeese!', 'Send it to me mum!', 'Did I blink?'], { ruf: { englaender: 1 } }, 'Another one? You love us, mate!'],
  ['familie', ['Bin ich drauf?', 'Von links, bitte.', 'Das löschst du.'], { ruf: { familie: 1 } }, 'Junge, noch eins?'],
  ['kraemer', ['Wird das veröffentlicht?', 'Status-Update?'], { ruf: { kraemer: 1 } }, 'Dafür bekommen andere Geld.'],
  ['personal', ['Bitte keine Fotos.', 'Im Dienst?', 'Nicht den Fleck.'], { ruf: { personal: -1 } }, 'Schon wieder! Das sage ich der Rezeption.'],
  ['gast', ['Huch!', 'Hab ich geblinzelt?', 'Schicken Sie mir das?'], { laune: 1 }, 'Sie machen das beruflich, oder?'],
];
function reagiert(k) {
  const f = k.nahe?.(REAKTION.map(r => r[0]), 4);
  if (!f) return;
  const [, texte, w, genug] = REAKTION.find(r => f.tags?.includes(r[0])) || REAKTION[5], m = (k.s.merk[f.id] ||= {});
  m.foto = (m.foto || 0) + 1;
  const viel = genug && m.foto >= 3 && m.foto % 3 === 0;
  wirke({ effekt: { art: 'ruft', bei: f.id, text: viel ? genug : texte[(m.foto - 1) % texte.length] } }, k);
  if (w && k.s.einmal[E(`foto-${f.id}`)] !== k.l.tag) wirke({ einmal: E(`foto-${f.id}`), ...w }, k); // Ruf nur einmal am Tag
}
const klick = m => ({ sammle: { [FOTOS]: M(m.kurz) }, effekt: { art: 'blitzt' }, ton: KLICK, laune: 2, zaehle: [E('foto'), E(`foto-${m.kap}`)] });
const wennMotiv = m => und({ traegt: KAMERA }, { nicht: { gesammelt: { [FOTOS]: M(m.kurz) } } }, m.wenn);
const punkte = MOTIVE.filter(m => m.stelle).map(m => ({ id: M(m.kurz), ...(Array.isArray(m.stelle) ? neben(...m.stelle) : { karte: 'out', ...m.stelle }), name: 'Motiv', zeichen: 'kamera', wenn: wennMotiv(m),
  tun: { wirkung: [{ wirkung: klick(m) }, { wirkung: k => { reagiert(k); kapitelPruefen(k); } }], sagt: `Klick: ${m.name}. ${m.text}` } }));
// Porträts: Wer die Kamera in der Hand hat und jemandem nahe kommt, wird gefragt. Posieren lassen kostet Zeit, heimlich kostet manchmal Ruf.
const KREIS = f => (/familie-(maita|joerg|jana|finn)/.test(f) ? 'kraemer' : f.startsWith('familie-') ? 'familie' : f === 'gaeste-englaender' ? 'englaender' : 'personal');
const portraets = MOTIVE.filter(m => m.figur).map(m => {
  const tier = m.kap === 'tiere', w = { wirkung: klick(m) }, rest = { wirkung: k => { const x = (k.s.merk[m.figur] ||= {}); x.foto = (x.foto || 0) + 1; x.fototag = k.l.tag; kapitelPruefen(k); } };
  return { id: E(`po-${m.kurz.slice(2)}`), nebenbei: true, figur: m.figur, tags: [m.figur], wenn: und(wennMotiv(m), m.freund && { merk: { [`${m.figur}.freund`]: m.freund } }), r: 3.2, frist: 0.7, pause: 180, ruft: m.ruft, // drei Minuten Ruhe: Mit der Kamera in der Hand soll nicht jeder Schritt ein Gespräch sein
    folge: { wirkung: [nichtErwischt], rede: [{ sagt: m.ruft, wahl: [
      { text: tier ? 'Ganz ruhig … abdrücken' : 'Abdrücken', sagt: `Klick: ${m.name}. ${m.text}`, wirkung: [w, rest, { wirkung: tier ? { effekt: herz } : { ruf: { [KREIS(m.figur)]: 1 } } }] },
      ...(tier ? [] : [{ text: 'So tun, als wäre es ein Selfie', chance: { basis: 0.6, zustand: { betrunken: -0.25, voll: -0.4 } }, gut: { sagt: `Klick: ${m.name}. ${m.text} Niemand hat etwas gemerkt. Das Bild ist dadurch besser.`, wirkung: [w, rest, { wirkung: { laune: 4 } }] }, schlecht: { sagt: 'Der Blitz war an.', wirkung: { ruf: { [KREIS(m.figur)]: -2 }, effekt: { art: 'blitzt' }, laune: -1 } } }]),
      { text: 'Später' }] }] } };
});
// Was aus einem Porträt wird: An einem späteren Urlaubstag kommt der Fotografierte darauf zurück
const NACH = [
  ['familie-viktor', 'p-viktor', 'Wegen dem Bild.', 'Da ist Wasser drauf. Hinter mir. Wenn das wer sieht, denkt der, ich bade. Lösch das.', [
    { text: 'Für 400 Sats vielleicht.', sagt: 'Viktor zahlt. In Münzen. Sie riechen nach Schokolade.', wirkung: { sats: 400, ruf: { familie: -2 }, zaehle: E('erpresst'), tagebuch: 'Viktor hat für das Bild am Wasser bezahlt. Gelöscht ist es natürlich nicht.' } }, { text: 'Schon gelöscht.', sagt: 'Gut. Du bist ein Freund. Willst du ein M&M?', wirkung: { ruf: { familie: 2 }, satt: 2 } }]],
  ['familie-christian', 'p-christian', 'Dein Bild von mir!', 'Das Foto ist im Wert gestiegen. Plus 70 Prozent. Ich kaufe es zurück. Oder du hältst.', [
    { text: 'Verkaufen', sagt: 'Weise. Morgen wäre es mehr wert gewesen.', wirkung: { sats: 510, ruf: { familie: 1 } } }, { text: 'Halten', sagt: 'Endlich einer, der es versteht.', wirkung: { ruf: { familie: 3 }, laune: 3, zufall: [{ p: 0.5, wirkung: { sats: 867, sagt: 'Eine Minute später kauft er es doch. Plus 70 Prozent.' } }] } }]],
  ['familie-joerg', 'p-joerg', 'Kurz zu dem Foto.', 'So ein Porträt kostet normalerweise 800. Ich gebe dir 300. Das ist Mengenrabatt.', [
    { text: '800, wie normalerweise.', chance: { basis: 0.4, ruf: { kraemer: 0.02 } }, gut: { sagt: 'Er zahlt. Er erzählt es jedem. Er ist stolz auf den Preis.', wirkung: { sats: 800, ruf: { kraemer: 2 } } }, schlecht: { sagt: '„Dann warte ich auf die Nebensaison.“', wirkung: { ruf: { kraemer: -1 } } } }, { text: '300 sind gut.', sagt: 'Siehst du. Man muss nur fragen.', wirkung: { sats: 300, ruf: { kraemer: 1 } } }]],
  ['familie-moshe', 'p-moshe', 'Mein Lieblingsfotograf!', 'Dein Bild ist auf Seite eins der Broschüre. Exklusiv. Dafür bekommst du etwas Einmaliges: Geld.', [{ text: 'Danke, Moshe.', wirkung: { sats: 350, laune: 3, tagebuch: 'Das Foto von Moshe ist jetzt auf der Broschüre für Ferienwohnrechte.' } }]],
  ['familie-hildegard', 'p-hildegard', 'Ist das Bild fertig?', 'Zeig. … Hm. Das Haar sitzt. Das hänge ich in den Flur. Neben den Viktor von hinten.', [{ text: 'Gern, Hildegard.', wirkung: { satt: 20, ruf: { familie: 4 }, laune: 4 }, sagt: 'Und jetzt iss was. Du bist ja nur noch Kamera.' }]],
  ['familie-joerg', null, 'Sie waren am Automaten.', 'In der Savina. Da lag etwas von mir. Ein … Beleg. Haben Sie die Zahl gesehen?', [
    { text: 'Zweistellig.', sagt: 'Das ist das Spielgeld. Das richtige arbeitet. … 500, und Sie haben nichts gesehen.', wirkung: { sats: 500, ruf: { kraemer: -2 }, zaehle: E('erpresst') } }, { text: 'Welche Zahl?', sagt: 'Er sieht dich lange an. Dann erzählt er dir, was die Suite normalerweise kostet. Leiser als sonst.', wirkung: { ruf: { kraemer: 5 }, laune: 3 } }], { flag: E('joerg-konto') }],
  ['gaeste-englaender', 'p-englaender', 'The photo guy!', 'Mate, me mum has it on the fridge. Hier, für die Familie der Kunst.', [{ text: 'Cheers!', wirkung: { gib: { dosenbier: 2 }, ruf: { englaender: 3 } } }]],
  ['gaeste-security', 'p-security', 'Sie. Mit der Kamera.', 'Das Bild. Man sieht meine Hand. Die Hand ist jetzt bekannt.', [
    { text: 'Ich gebe es Ihnen.', sagt: 'Anständig. Ich habe Sie ab jetzt eine Weile nicht gesehen.', wirkung: { zustand: { [E('geduldet')]: 180 }, ruf: { personal: 2 } } }, { text: 'Kunstfreiheit.', sagt: 'Die gilt hier bis 23 Uhr.', wirkung: { ruf: { personal: -3 }, laune: 3 } }]],
].map(([figur, motiv, ruft, sagt, wahl, wenn]) => ({ id: E(`po-nach-${motiv ? motiv.slice(2) : 'konto'}`), nebenbei: true, figur, tags: [figur], wenn: wenn ? und(wenn, { nie: E(`nach-${motiv || 'konto'}`) }) : und({ gesammelt: { [FOTOS]: M(motiv) } }, k => k.s.merk[figur]?.fototag < k.l.tag, { nie: E(`nach-${motiv || 'konto'}`) }), r: 3, frist: 0.8, pause: 30, ruft,
  folge: { wirkung: [nichtErwischt, { nie: E(`nach-${motiv || 'konto'}`) }], rede: [{ sagt, wahl }] } }));

// ---------- Tomás: Leihkamera, Tipps, Auftrag des Tages, Ausstellung ----------
export const auftrag = k => { const offen = KAPITEL.filter(K => vonKap(K.id).some(m => !da(k, M(m.kurz)))); return offen.length ? offen[Math.floor(rnd(k.l.tag, hashStr('auftrag')) * offen.length)] : null; };
const GESPRAECH = [
  { text: k => `Dein Auftrag heute: „${auftrag(k)?.name}“. Hier ist eins.`, wenn: und({ hat: KAMERA }, { einmal: E('auftrag-tag') }, k => { const A = auftrag(k); return !!A && (k.s.heute.n[E(`foto-${A.id}`)] || 0) > 0; }), sagt: 'Schärfe: ja. Bildaufbau: Zufall. Licht: Glück. Ich nehme es.', wirkung: { einmal: E('auftrag-tag'), sats: 450, merke: { auftrag: '+1' }, tagebuch: 'Tomás hat ein Bild gekauft. 450 Sats.', effekt: herz } },
  { text: 'Was suchst du heute?', wenn: { hat: KAMERA, einmal: E('auftrag-tag') }, sagt: k => { const A = auftrag(k); return A ? `Heute brauche ich etwas für „${A.name}“. Bring mir ein neues Bild daraus, ich zahle 450 Sats. ${tippFuer(k, [A.id], 'auftrag')?.tipp || ''}` : 'Nichts. Du hast alles. Ich gehe in Rente.'; }, wirkung: k => { const A = auftrag(k); if (A) wirke({ tagebuch: `Auftrag von Tomás: ein neues Bild für „${A.name}“.` }, k); } },
  tippWahl('tomas', null, 'Was lohnt sich gerade jetzt?', 'Du hast alles. Wirklich alles. Darf ich deine Hand schütteln?', true),
  { text: 'Leihst du mir dein Tele?', wenn: { hat: KAMERA, nicht: { hat: TELE }, gesammelt: { [FOTOS]: 12 } }, sagt: 'Wer zwölf Bilder macht, macht keinen Unsinn. Meistens. Nimm es. Damit holst du ran, was weit draußen fährt.', wirkung: { gib: { [TELE]: 1 }, tagebuch: 'Tomás hat uns sein Tele geliehen.' } },
  { text: 'Bis später.' }];
export const TOMAS = [
  { wenn: { nicht: { hat: KAMERA } }, sagt: 'Ich fotografiere hier alles, was wartet. Mir fehlen zwei Augen. Ich verleihe eine Kamera, 200 Sats Pfand. Nimm sie in die Hand, dann siehst du, was ich sehe.', wahl: [
    { text: 'Kamera leihen (200 Sats)', kostet: { sats: 200 }, pleite: 'Ohne Pfand keine Kamera. Der Letzte ist damit geschwommen.', zeige: 'immer', sagt: 'Du siehst jetzt überall Motive. Das geht nicht mehr weg. Wenn du etwas nicht findest: Frag die Leute. Die wissen, wann hier was passiert.', wirkung: { gib: { [KAMERA]: 1 }, trage: KAMERA, tagebuch: 'Eine Kamera geliehen. Mit der Kamera in der Hand sieht man die Motive.' } }, { text: 'Ich gucke lieber selbst.' }] },
  { wenn: { gesammelt: { [FOTOS]: 30 }, nie: E('ausstellung') }, sagt: 'Dreißig Bilder. Weißt du, was man mit dreißig Bildern macht? Man hängt sie auf. In der Lobby, neben dem Shop. Ich habe schon mit der Rezeption gesprochen. Sie weiß es noch nicht.', wahl: [{ text: 'Aufhängen!', wirkung: { nie: E('ausstellung'), flag: E('ausstellung'), laune: 15, ruf: { personal: 3 }, sats: 1000, tagebuch: 'Unsere Fotos hängen in der Lobby. Mit Schild und falsch geschriebenem Namen.' }, sagt: 'Es hängt. Dein Name steht drunter. Mit einem Buchstaben zu viel, aber er steht.' }] },
  { sagt: ['Licht ist überall. Gutes Licht ist woanders.', 'Heute habe ich vier Stunden auf eine Möwe gewartet. Dann kam sie. Von hinten.', 'Alle fotografieren das Meer. Das Meer hält still. Fotografier, was nicht stillhält.'], wahl: GESPRAECH }];

export default {
  dinge: {
    [KAMERA]: { name: 'Kamera', text: 'In der Hand zeigt sie Motive. In der Tasche zeigt sie nichts.', platz: 'hand', stapel: 1, zeichne: { form: 'kamera', farbe: '#28282F' }, bild: B('d-kamera') },
    [TELE]: { name: 'Teleobjektiv', text: 'Schwer, lang, geliehen. Holt heran, was weit draußen fährt.', stapel: 1, bild: B('d-tele') },
  },
  sammlungen: { [FOTOS]: { wenn: { eins: [{ hat: KAMERA }, { gesammelt: { [FOTOS]: 1 } }] }, name: 'Fotoalbum', text: 'Was es hier zu sehen gibt, wenn man hinsieht. Die Leute wissen, wann und wo.', bild: B('d-kamera'),
    eintraege: KAPITEL.flatMap((K, i) => [{ id: E(`k-${K.id}`), name: `Kapitel ${i + 1}: ${K.name}`, text: `Voll. ${vonKap(K.id).length} Motive.`, hinweis: `${vonKap(K.id).length} Motive. Voll: ${K.lohnText}.`, bild: B(`k-${K.id}`) }, ...vonKap(K.id).map(m => ({ id: M(m.kurz), name: m.name, text: m.text, geheim: true, bild: B(`m-${m.kurz}`) }))]),
    belohnung: [{ ab: 10, text: 'Zehn Bilder: 600 Sats', wirkung: { sats: 600 } }, { ab: 30, text: 'Dreißig Bilder: Tomás hat eine Idee', wirkung: { laune: 6, tagebuch: 'Dreißig Bilder im Album. Tomás will mit uns reden.' } }, { ab: 70, text: 'Siebzig Bilder: 3.000 Sats', wirkung: { sats: 3000 } }, { ab: 120, text: 'Hundertzwanzig Bilder: goldenes Bändchen', wirkung: { band: 'gold', tagebuch: 'Für hundertzwanzig Bilder gab es das goldene Bändchen. Die Rezeption druckt eins davon als Postkarte.' } },
      { alle: true, text: 'Album voll: 15.000 Sats und ein Rahmen', wirkung: { sats: 15000, laune: 30, tagebuch: 'Das Album ist voll. Tomás hat geweint. Er sagt, es war der Wind.' } }] } },
  kapitel: Object.values(LOHN), // liest der Rahmen nicht; so sieht die Pflichtprüfung, woher die Kapitel-Einträge kommen
  punkte: [...punkte,
    { id: E('einwegkamera'), ...neben('shop.kasse', 'theke', 1), name: 'Einwegkamera', zeichen: 'kamera', wenn: { nicht: { hat: KAMERA } }, rede: [{ sagt: 'Eine Kamera aus Pappe, 300 Sats. „Auch unter Wasser“, steht drauf. Kleiner: „nicht“.', wahl: [{ text: 'Kaufen (300 Sats)', kostet: { sats: 300 }, pleite: 'Zu teuer für Pappe.', zeige: 'immer', sagt: 'Sie macht ein Geräusch wie eine richtige.', wirkung: { gib: { [KAMERA]: 1 }, trage: KAMERA } }, { text: 'Ich habe Augen.' }] }] },
    { id: E('ausstellung'), ...neben('lobby-palace.rueckwand', 'regal', 0), name: 'Ausstellung: deine Bilder', zeichen: 'kamera', wenn: { flag: E('ausstellung') }, rede: [
      { wenn: { einmal: E('ausstellung-tag') }, sagt: k => `Deine Bilder, gerahmt. Davor steht jemand und nickt. ${['Er sucht die Toilette.', 'Er sagt „mutig“.', 'Sie hat sich selbst entdeckt und ruft ihren Mann.', 'Er fragt, was die Möwe kostet.'][Math.abs(k.l.tag) % 4]}`, wahl: [
        { text: 'Einen Abzug verkaufen', sagt: 'Die Möwe geht zuerst. Die Möwe geht immer zuerst.', wirkung: { einmal: E('ausstellung-tag'), sats: 220, zaehle: E('abzug'), laune: 3 } }, { text: 'Signieren', sagt: 'Du schreibst deinen Namen richtig darunter. Zweimal, damit er gewinnt.', wirkung: { einmal: E('ausstellung-tag'), ruf: { personal: 1 }, laune: 6 } }] },
      { sagt: 'Deine Bilder. Eins hängt schief. Es war Absicht, sagst du.' }] }],
  wachen: [...portraets, ...NACH],
  on: { minute: kapitelPruefen }, // auch Motive, die man geschenkt bekommt (Eselgrinsen), füllen Kapitel
};
export const FIGUREN_MIT_TIPP = { // wer welche Kapitel kennt (index.js hängt die Antwort in ihre Gespräche)
  [E('petersen')]: ['tiere', 'licht'], [E('brinkmann')]: ['wetter', 'innen'], [E('emil')]: ['wasser', 'flure'], [E('okafor')]: ['teller', 'boot'], [E('solveig')]: ['wasser', 'licht'], [E('seidel')]: ['innen', 'feste'], [E('hein')]: ['boot', 'licht'],
  [E('iker')]: ['verboten'], [E('montse')]: ['verboten', 'flure'], [E('paco')]: ['verboten', 'tiere'], [E('olmo')]: ['tiere', 'wetter'], [E('luz')]: ['feste', 'gruppe'], [E('ortega')]: ['leute', 'selbst'], [E('ferrer')]: ['leute', 'feste'] };
