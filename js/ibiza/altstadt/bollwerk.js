// Ibiza-Welt, Paket „altstadt“: die Bollwerke. Kanonen (anfassen, hineinschauen, etwas hineinstecken und wiederfinden), Aussicht als Aktivität, die zeigt, was
// unten gerade wirklich los ist, Fernrohr gegen Münze, und der Sonnenuntergang auf dem Baluard de Sant Pere (Ereignis altstadt-sonnenuntergang).
import { wirke, hat, gilt, REG, WT } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { erreichbar } from '../entdecken/hilfen.js';
import { A, B, ST, KAT, KA, FOTOS, DURST, KAMERA, WEITER, BOLLWERKE, an, am, punkt, hoehe, mein, laeuft, zeit, stellen } from './hilfe.js';

const SONNE = A('sonnenuntergang'), KLATSCH = A('klatschen'), PLATZ = A('mauerplatz'), PERE = ST('bastion-sant-pere'), KUGEL = A('kugel');
const TROCKEN = { nicht: { wetter: ['regen', 'flut'] } };
// Die Mauerkrone nach Westen: ein Gang zwischen zwei Brüstungen, außen sitzt man mit den Füßen über der Kante. Feste Felder, damit die Leute auf der Mauer
// sitzen und nicht irgendwo im Rechteck des Bollwerks stehen
const KANTE = [[385, 129], [386, 130], [387, 131], [387, 132], [388, 133], [389, 134], [390, 135], [391, 136], [391, 138]], HINTEN = [[385, 132]];

// ---------- Kanonen ----------
const nr = k => { const m = /kanone-([lj])#(\d)/.exec(k.f?.id || ''); return m ? m[1] + m[2] : 'l0'; };
const drin = k => mein(k).rohr[nr(k)] || null;
const beute = k => [...REG.dinge.values()].filter(D => D.tags?.includes('diebesgut') && hat(k.s, D.id) > 0).slice(0, 6);
const liste = d => Object.entries(d).map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${REG.dinge.get(id)?.name || 'etwas'}`).join(', ');
const stecke = (k, dinge) => { const d = Object.fromEntries(dinge.map(id => [id, hat(k.s, id)]).filter(x => x[1] > 0)); mein(k).rohr[nr(k)] = { d, tag: k.l.tag }; wirke({ nimm: d }, k); return d; };
const FUND = [
  k => ({ gib: { dosenbier: 1 }, sagt: 'Im Rohr liegt ein Dosenbier. Jemand hatte dieselbe Idee wie alle. Es ist lauwarm und gehört jetzt euch.' }),
  k => ({ sats: 150, sagt: 'Im Rohr klemmt eine Plastiktüte mit Münzen: 150 Sats. Kein Zettel. Die Kanone schweigt.' }),
  k => ({ laune: 4, sagt: 'Im Rohr sitzt eine Taube auf zwei Eiern und sieht euch an, wie man einen Vertreter ansieht.' }),
  k => ({ sagt: 'Dunkel. Es riecht nach Rost und nach 1750.' }),
  k => ({ laune: 2, sagt: 'Ein zusammengerollter Zettel: „Montags wird geputzt. Was drin ist, kommt ins Museum.“ Unterschrift: ein Besen, gezeichnet.' }),
];
const KANONE = [
  { sagt: k => { const d = drin(k); return `Eine Bronzekanone, auf den Hafen gerichtet. Seit zweihundert Jahren wartet sie auf einen Befehl.${d ? ` Im Rohr steckt etwas: ${liste(d.d)}.` : ''}`; }, wahl: [
    { text: 'Anfassen', sagt: k => (gilt({ zeit: ['12:00', '17:30'], wetter: 'schoen' }, k) ? 'Heiß wie ein Bügeleisen. Die Hand weiß es vor dem Kopf.' : 'Kühl und glatt. Auf dem Rohr ein Wappen, abgegriffen von tausend Händen, die auch nicht durften.'), wirkung: [{ wenn: { zeit: ['12:00', '17:30'], wetter: 'schoen' }, wirkung: { erholung: -1 } }, { wenn: { nicht: { zeit: ['12:00', '17:30'] } }, wirkung: { laune: 1 } }] },
    { text: 'Hineinschauen', wenn: k => !drin(k), wirkung: k => { const key = A(`rohr-${nr(k)}`); if (k.s.einmal[key] === k.l.tag) return wirke({ sagt: 'Leer. Ihr habt heute schon nachgesehen. Die Kanone auch.' }, k); wirke({ einmal: key, ...FUND[Math.abs(k.l.tag * 7 + nr(k).charCodeAt(1) * 3 + nr(k).charCodeAt(0)) % FUND.length](k) }, k); } },
    { text: 'Herausholen', wenn: k => !!drin(k), wirkung: k => { const d = drin(k); delete mein(k).rohr[nr(k)]; wirke({ gib: d.d, sagt: `Arm bis zur Schulter im Rohr. Alles noch da: ${liste(d.d)}.${d.d.dosenbier && gilt({ zeit: ['11:00', '18:00'], wetter: 'schoen' }, k) ? ' Das Bier hat Kanonentemperatur.' : ''}` }, k); } },
    { text: 'Beute im Rohr verstecken', wenn: k => !drin(k) && beute(k).length > 0, wirkung: k => { const d = stecke(k, beute(k).map(D => D.id)); wirke({ laune: 3, sagt: `Tief hinein damit: ${liste(d)}. Hier sucht keiner. Außer montags der Mann mit dem Besen.`, tagebuch: 'Beute in einer Kanone auf dem Bollwerk versteckt. Montags wird geputzt.' }, k); } },
    { text: 'Dosenbier kaltstellen', wenn: k => !drin(k) && hat(k.s, 'dosenbier') > 0, wirkung: k => { stecke(k, ['dosenbier']); wirke({ sagt: 'Im Rohr ist Schatten. Kalt wird es dort nicht, aber es ist weg, und was weg ist, trinkt keiner.' }, k); } },
    { text: 'Die Kanonenkugel einlegen', wenn: [{ hat: KUGEL }, k => !drin(k)], wirkung: { nimm: { [KUGEL]: 1 }, flag: { [A('geladen')]: true }, laune: 8, tat: { was: 'Eine Kanone von Dalt Vila geladen', schwere: 6, r: 10 }, tagebuch: 'Die Kanonenkugel aus dem Museumsladen passt in die echte Kanone. Sie ist jetzt geladen. Zum ersten Mal seit 1800.' }, sagt: 'Sie rollt hinein und macht am Ende ein Geräusch, das Kanonen sehr mögen. Sie passt. Natürlich passt sie.' },
    { text: 'Viktor: Draufsetzen', wenn: { team: 'viktor' }, dauert: 5, sagt: 'Viktor sitzt auf der Kanone wie auf einer Parkbank. „Bronze. Trägt.“ Ein Kind fragt, ob er dazugehört.', wirkung: { erholung: 6, laune: 3 } },
    { text: 'Micha: Das Zündloch prüfen', wenn: { team: 'micha' }, sagt: 'Micha leuchtet mit dem Handy hinein. „Verstopft. Kaugummi, schätzungsweise 1987. Die Hardware wäre sonst einsatzbereit. Ich sage nicht, dass wir sollten.“', wirkung: { laune: 3 } }, WEITER] }];
// Montags putzt die Stadt die Kanonen: Was drinsteckt, liegt danach im Museum. Eine geladene Kanone wird am nächsten Morgen entschärft.
export function tag(k) {
  const p = mein(k), voll = Object.values(p.rohr);
  if (WT[k.l.wt] === 'mo' && voll.length) { p.fund = liste(voll[0].d).slice(0, 60); p.rohr = {}; wirke({ tagebuch: `Montag: In Dalt Vila wurden die Kanonen geputzt. Was drin war (${p.fund}), steht jetzt in einer Vitrine im Museum.` }, k); }
  if (k.s.flags[A('geladen')]) wirke({ flagWeg: A('geladen'), flag: { [A('entschaerft')]: k.l.tag }, tagebuch: 'Die Stadt hat eine geladene Kanone gemeldet. Sie wurde entschärft. Mit einem Besenstiel und vier Feuerwehrleuten.' }, k);
}

// ---------- Aussicht: was unten gerade los ist ----------
const UNTEN = {
  'hafen-kreuzfahrt': 'Am Kai liegt ein Kreuzfahrtschiff, höher als alles außer euch. Durch drei Gassen schieben sich viertausend Leute.',
  'nachtleben-parade': 'Unten zieht die Parade durch La Marina: Federn, Trommeln, ein Mann auf Stelzen. Von hier oben ein sehr langsamer Unfall mit Glitzer.',
  'stadtleute-siesta': 'Siesta. Die Läden sind zu, die Gassen leer. Unten bewegt sich eine Katze, und die überlegt es sich noch.',
  'ausflug-letzter-bus': 'Am Hafen steht der letzte Bus mit laufendem Motor. Von hier sind es zwanzig Minuten. Bergab.',
  [A('hochzeit')]: 'Vor der Kathedrale stehen Leute in zu engen Schuhen: Hochzeit.',
  [A('fuehrung')]: 'Ein gelber Schirm wandert durch die Gassen, dahinter sieben Hüte: die Stadtführung.',
  [SONNE]: 'Im Westen steht die Sonne eine Handbreit über den Hügeln. Auf dem Baluard de Sant Pere wird es voll.',
  [A('gelaeut')]: 'Die Glocke der Kathedrale schlägt zu einer Zeit, die es nicht gibt. Überall gehen Fensterläden auf.',
};
export function unten(k) {
  const z = [], l = k.l;
  for (const id of l.ereignisse) {
    const E = REG.ereignisse.get(id);
    if (UNTEN[id]) z.push(UNTEN[id]);
    else if (E && !E.in && !id.startsWith('altstadt-') && String(E.ort || '').startsWith('stadt')) z.push(`Unten: ${E.name}${ORTE[E.ort] ? ` (${ORTE[E.ort].name})` : ''}.`);
  }
  const kai = k.zaehle(ST('kai-west')) + k.zaehle(ST('kai-ost')) + k.zaehle(ST('faehrterminal')), markt = k.zaehle(ST('hippiemarkt')) + k.zaehle(ST('mercat-vell')) + k.zaehle(ST('placa-constitucio'));
  z.push(kai ? `Am Kai ${kai === 1 ? 'steht ein Einzelner' : `stehen ${kai} Leute`}.` : 'Der Kai ist leer bis auf die Möwen.');
  if (markt) z.push(`Am Markt unter dem Tor ${markt === 1 ? 'einer' : `${markt} Leute`}.`);
  if (gilt({ wetter: ['regen', 'flut'] }, k)) z.push('Der Regen zieht in Streifen über den Hafen. Die Schirme unten gehen der Reihe nach auf.');
  else if (gilt({ zeit: ['05:30', '08:00'] }, k)) z.push('Die Fischer kommen herein, dahinter eine Wolke Möwen.');
  else if (gilt({ zeit: ['21:30', '05:00'] }, k)) z.push('Die Stadt leuchtet gelb, der Hafen blau. Das Leuchtfeuer auf der Mole blinkt alle fünf Sekunden.');
  if (mein(k).fahne != null) z.push('Auf dem Gerüst der Burg weht ein Handtuch. Eures.');
  return z;
}
const schau = k => { const m = k.karte === KAT ? 96 : hoehe(k); wirke({ laune: Math.min(12, Math.round(m / 8)), sagt: `${m} Meter über dem Hafen. ${unten(k).slice(0, 3).join(' ')}` }, k); };
const BLICK = [...BOLLWERKE.filter(b => b !== 'sant-pere').map(b => `bastion-${b}`), 'es-revelli', 'rathausplatz', 'kathedralplatz', 'placa-sol', 'mauergang'];
const HAFEN = ['kai-west', 'kai-ost', 'faehrterminal', 'obelisk', 'mole', 'hippiemarkt', 'anleger', 'bushalt', 'taxistand', 'yachtsteg-1', 'yachtsteg-2', 'yachtsteg-3', 'fischerkai', 'vara-de-rey', 'mercat-vell', 'placa-riba', 'sa-penya'].map(ST);
const fernrohr = (id, wo) => punkt(`fernrohr-${id}`, wo, 'Fernrohr', 'lupe', [{ sagt: 'Ein Münzfernrohr auf einem Eisenfuß. „100 Sats, 3 Minuten.“ Es zeigt nach unten, weil dort alles ist.', wahl: [
  { text: 'Münze einwerfen (100 Sats)', kostet: { sats: 100 }, pleite: 'Das Fernrohr nimmt nur, was man hat.', dauert: 3, wirkung: k => wirke({ kennt: HAFEN, laune: 4, sagt: `Klack. Drei Minuten. ${unten(k).join(' ')} Den Hafen kennt ihr jetzt: Er steht im Plan.` }, k) },
  { text: 'Micha: Münze am Faden', wenn: { team: 'micha' }, chance: { basis: 0.45, kunst: 'technik' }, gut: { wirkung: k => wirke({ dauert: 3, kennt: HAFEN, laune: 6, tat: { was: 'Münzfernrohr mit einer Münze am Faden betrogen', schwere: 3, r: 6 }, sagt: `Rein, klack, raus. Micha wickelt den Faden auf. ${unten(k).join(' ')}` }, k) }, schlecht: { sagt: 'Der Faden reißt. Die Münze ist drin, das Fernrohr bleibt dunkel. „Das ist ein Hardwarefehler“, sagt Micha.', wirkung: { sats: -100, laune: -2 } } },
  { text: 'Christian: Nachrechnen', wenn: { team: 'christian' }, sagt: 'Christian rechnet: 100 Sats für drei Minuten, 2.000 die Stunde, rund um die Uhr, kein Personal. „Das Fernrohr verdient mehr als ich. Und es zahlt keine Steuern.“', wirkung: { laune: 2 } },
  { text: 'Ramona: Die Zeit stoppen', wenn: [{ team: 'ramona' }, { einmal: A('gestoppt') }], kostet: { sats: 100 }, dauert: 3, sagt: 'Zwei Minuten vierzig. Ramona schreibt es auf die Rückseite der Turmkarte. Im Rathaus zahlt man ihr den Unterschied zurück, aufgerundet. Aus Respekt.', wirkung: { einmal: A('gestoppt'), sats: 150, kennt: HAFEN } }, WEITER] }], { art: 'ansehen' });
// Gezeichnet ist das Münzfernrohr an der ersten Aussicht eines Orts (tools/stadt/render.py), dort liegt auch der Punkt „Aussicht“. Der Punkt des Fernrohrs
// liegt ein Feld daneben: Näher als ein Feld zeigt die Ansicht nur eins der beiden Zeichen. Offen als „Ansehen“, kein Glitzern: Das Fernrohr steht ja da
const amRohr = ort => { const [x, y] = stellen(ST(ort), 'aussicht')[0], N = erreichbar('stadt'); let at = null, d = 9; for (let b = Math.floor(y) - 2; b <= y + 2; b++) for (let a = Math.floor(x) - 2; a <= x + 2; a++) { const e = Math.hypot(a + 0.5 - x, b + 0.5 - y); if (e >= 1 && e < d && N.frei(a, b)) { at = [a, b]; d = e; } } return { karte: 'stadt', at }; };

export default {
  ereignisse: [
    { id: SONNE, name: 'Sonnenuntergang auf dem Bollwerk', text: 'In Dalt Vila geht gleich die Sonne unter. Auf dem Baluard de Sant Pere sind die Plätze auf der Mauer begehrt.', um: '19:05', dauer: 75, ort: PERE, wenn: TROCKEN,
      darin: [{ id: KLATSCH, name: 'Einer klatscht', text: 'Die Sonne ist weg. Einer klatscht.', ab: 67, dauer: 4, wirkung: [{ wenn: { ort: PERE }, wirkung: { laune: 6, effekt: { art: 'jubelt', ort: PERE, r: 14 }, ton: 'win' } }] }] },
    { id: A('gelaeut'), name: 'Die Glocke schlägt falsch', text: 'Über der Stadt schlägt die Glocke der Kathedrale. Die Uhrzeit dazu gibt es nicht.', chance: 0, still: true, dauer: 15, ort: ST('kathedralplatz') },
  ],
  aktivitaeten: {
    [A('aussicht')]: { form: 'dauer', name: 'Aussicht', knopf: 'Hinunterschauen', text: 'Von hier oben sieht man, was unten gerade los ist.', haltung: 'steht', min: 8, sek: 5, wirkt: { laune: 30, erholung: 20 }, ende: schau },
    [A('sonne')]: { form: 'dauer', name: 'Sonnenuntergang', knopf: 'Zusehen', text: 'Die Sonne macht das jeden Abend. Heute vor euch.', haltung: 'sitzt', min: 28, sek: 8, wirkt: { laune: 36, erholung: 16 },
      ende: k => { const platz = k.s.einmal[PLATZ] === k.l.tag; wirke([{ wenn: { ereignis: SONNE }, wirkung: { einmal: A('sonne-gesehen'), laune: platz ? 12 : 4, tagebuch: platz ? 'Sonnenuntergang auf dem Baluard de Sant Pere, von der Mauer aus, erste Reihe. Einer hat geklatscht.' : 'Sonnenuntergang auf dem Baluard de Sant Pere, über vierzig Hinterköpfe hinweg.', sagt: platz ? 'Die Sonne rutscht hinter die Hügel. Ihr sitzt vorn, die Füße über der Kante. Hinter euch klatscht einer. Dann alle.' : 'Zwischen zwei Sonnenhüten seht ihr ein Stück Rot. Es reicht. Fast.' } }, { wenn: [{ ereignis: SONNE }, { traegt: KAMERA }], wirkung: { sammle: { [FOTOS]: A('m-sonne') }, effekt: { art: 'blitzt' } } }, { wenn: { nicht: { ereignis: SONNE } }, wirkung: { sagt: 'Die Mauer ist warm, der Blick weit. Die Sonne geht gegen halb acht.' } }], k); } },
  },
  anhang: [{ figur: A('publikum'), tag: [{ ort: PERE, at: KANTE, wenn: { ereignis: SONNE }, als: { hand: 'kamera' }, tut: 'wartet auf die Sonne' }] },
    { figur: A('klatscher'), tag: [{ ort: PERE, at: HINTEN, wenn: { ereignis: KLATSCH }, als: { bewegt: 'jubelt' }, tut: 'klatscht' }, { ort: PERE, at: [HINTEN[0]], wenn: { ereignis: SONNE }, tut: 'wartet auf den Einsatz' }] }],
  figuren: [
    { id: A('publikum'), name: 'Leute auf der Mauer', n: 9, versatz: 3, tags: ['tourist'],
      tag: [{ von: '05:30', weg: true }, { von: '19:05', ort: PERE, platz: 'aussicht', wenn: TROCKEN, als: { hand: 'kamera' }, tut: 'wartet auf die Sonne' }, { von: '19:05', weg: true }, { von: '20:25', weg: true }],
      plausch: [['Gleich.', 'Das sagst du seit sieben.'], ['Gestern war sie röter.', 'Gestern hattest du die Sonnenbrille auf.'], { wenn: { ereignis: KLATSCH }, zeilen: ['Wer klatscht da?', 'Immer derselbe. Seit Jahren.'] }],
      nah: [{ wenn: { traegt: A('ruestung') }, r: 4, sagt: ['Ein Ritter! Foto! FOTO!', 'Darf mein Sohn mal den Helm?'], einmal: 'besuch', wirkung: { sats: 60, laune: 3 } }, { wenn: { nicht: { einmal: PLATZ } }, r: 3, sagt: ['Ein Handtuch. Auf einer Stadtmauer.', 'Gilt das hier auch?'], einmal: 'tag' }, { r: 2.5, sagt: ['Hier ist besetzt.', 'Wir waren zuerst da.'], einmal: 'besuch' }],
      rede: [{ sagt: ['Wir stehen seit sechs hier. Wegen der Plätze. Die Sonne kommt um halb acht.', 'Mein Mann sagt, gestern war sie besser. Er meint die Sonne.'], wahl: [
        { text: 'Einen Platz gegen ein Dosenbier tauschen', wenn: [{ hat: 'dosenbier' }, { einmal: PLATZ }], kostet: { dosenbier: 1 }, sagt: '„Deal.“ Er rutscht. Vierzig Zentimeter Mauer gehören jetzt euch.', wirkung: { einmal: PLATZ, merke: { bier: '+1' } } }, WEITER] }] },
    { id: A('klatscher'), name: 'Der Mann, der klatscht', tags: ['tourist'], look: { hemd: '#E0634C', hut: 'stroh', kurz: true }, zeigName: true,
      tag: [{ von: '05:30', weg: true }, { von: '19:15', ort: PERE, platz: 'treff', wenn: { ereignis: KLATSCH }, als: { bewegt: 'jubelt' }, tut: 'klatscht' }, { von: '19:15', ort: PERE, platz: 'treff', wenn: TROCKEN, tut: 'wartet auf den Einsatz' }, { von: '19:15', weg: true }, { von: '20:25', weg: true }],
      rede: [{ wenn: { tut: 'klatscht' }, sagt: '„BRAVO!“ Er klatscht über dem Kopf, damit es alle sehen.', wahl: [{ text: 'Mitklatschen', sagt: 'Jetzt klatschen alle. Er nickt euch zu: Ihr seid aufgenommen.', wirkung: { laune: 6, merke: { geklatscht: '+1' }, effekt: { art: 'jubelt', r: 10 } } }, { text: 'Fragen, wem er applaudiert', sagt: '„Der Sonne. Sie macht das jeden Tag, pünktlich, und keiner sagt Danke.“', wirkung: { laune: 3 } }] },
        { wenn: { merk: { geklatscht: 1 } }, sagt: 'Ah, ihr. Heute klatscht ihr vor, ich komme dazu. Auf drei. Nach der Sonne.' },
        { sagt: 'Ich klatsche hier seit 1998. Jeden Abend. Einer muss. Sonst denkt sie, es interessiert keinen.' }] },
  ],
  punkte: [
    { id: A('kanone-l'), ort: ST('bastion-santa-llucia'), platz: 'kanone', jede: true, name: 'Kanone', zeichen: 'hand', ohneMerk: true, rede: KANONE },
    { id: A('kanone-j'), ort: ST('bastion-sant-jaume'), platz: 'kanone', jede: true, name: 'Kanone', zeichen: 'hand', ohneMerk: true, rede: KANONE },
    ...BLICK.map(o => ({ id: A(`blick-${o}`), ort: ST(o), platz: 'aussicht', jede: true, name: 'Aussicht', zeichen: 'stern', tun: { aktivitaet: A('aussicht') } })),
    fernrohr('llucia', amRohr('bastion-santa-llucia')), fernrohr('platz', amRohr('kathedralplatz')), fernrohr('bernat', amRohr('bastion-sant-bernat')),
    punkt('mauerplatz', am(PERE, 'aussicht', 1), 'Platz auf der Mauer', 'stern', [
      { wenn: [{ zeit: ['19:05', '20:25'] }, TROCKEN], sagt: k => (k.s.einmal[PLATZ] === k.l.tag ? 'Euer Platz auf der Mauer ist frei geblieben. Zwei Australier stehen davor und diskutieren, ob ein Handtuch hier gilt. Es gilt.' : 'Die Mauer ist voll, Schulter an Schulter, alle Rücken schon rot. Wer jetzt kommt, steht.'), wahl: [
        { text: 'Hinsetzen, auf euren Platz', wenn: { nicht: { einmal: PLATZ } }, tun: { aktivitaet: A('sonne') } },
        { text: 'Dazwischenquetschen', wenn: { einmal: PLATZ }, chance: { basis: 0.3, kunst: 'ausdauer' }, gut: { sagt: 'Es geht, wenn alle einatmen. Ihr sitzt.', wirkung: { einmal: PLATZ, laune: 3 } }, schlecht: { sagt: 'Ein Ellbogen, höflich, aber aus Stein.', wirkung: { laune: -2 } } },
        { text: 'Von hinten zusehen', wenn: { einmal: PLATZ }, tun: { aktivitaet: A('sonne') } }, WEITER] },
      { sagt: 'Die Mauer nach Westen, breit genug zum Sitzen, die Füße über zwanzig Metern Luft. Abends ist hier kein Platz mehr.', wahl: [
        { text: 'Ein Handtuch drauflegen', wenn: [{ hat: 'handtuch' }, { einmal: PLATZ }], kostet: { handtuch: 1 }, sagt: k => (k.team.includes('hildegard') ? 'Hildegard streicht es glatt und legt einen Stein auf jede Ecke. „Wie am Pool. Nur mit Aussicht.“' : 'Ein Hotelhandtuch auf einer Stadtmauer von 1585. Es sieht aus, als hätte es das schon immer gewollt.'), wirkung: { einmal: PLATZ, laune: 4, tagebuch: 'Auf dem Baluard de Sant Pere einen Platz für den Sonnenuntergang reserviert. Mit Handtuch.' } },
        { text: 'Hinunterschauen', tun: { aktivitaet: A('aussicht') } }, WEITER] }]),
    punkt('toga', am(ST('bastion-santa-tecla'), 'fahne', 0), 'Fahnenmast', 'frage', [{ sagt: 'Die Fahne der Stadt, ausgeblichen, am höchsten Mast der Mauer. Das Seil ist mit einem Seemannsknoten festgemacht. Ihr kennt keinen Seemannsknoten.', wahl: [{ text: 'Salutieren', sagt: 'Keiner sieht es. Die Fahne schon.', wirkung: { laune: 2 } }, WEITER] }]),
  ],
};
