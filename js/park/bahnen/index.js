// Park-Paket „bahnen“: alle 14 Fahrgeschäfte zum Zusehen und Mitfahren. Anstehen (oder als Eigentümer vorgehen, mit Folgen in der Schlange), einsteigen, mitfahren mit Tempo,
// Höhe und g-Kraft, Stillstand mit dem Team auf dem Steg, Mitfahr-Pass mit Onride-Foto. Teile: plan.js (wo), lauf.js (wann), malen.js (Fahrzeuge), szenen.js (was an der
// Strecke passiert), foto.js (Bild), worte.js (Personal), ../bild/bahnen.js (Bildschicht). Übergabe: docs/park/bahnen.md
import { REG, hashStr, hhmm, rnd, wirke } from '../../ibiza/kern.js';
import { offen, park, schlange, schluss } from '../simwelt.js';
import bild, { spritze, strahl, tablett, versorge } from '../bild/bahnen.js';
import { ALLE, dauer, fahrzeit, sekBeiMeter } from './plan.js';
import * as Lauf from './lauf.js';
import { maleFoto } from './foto.js';
import { ANSAGE } from './szenen.js';
import { platz } from './kulisse.js';
import { BUH, DANKE, GAST, NEIN_VIKTOR, RAUS, STATION } from './worte.js';

const N = s => `bahnen-${s}`, PASS = N('pass'), RUF = N('schlange'), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), zahl = (v, a, z) => (Number.isFinite(v) ? Math.max(a, Math.min(z, Math.round(v * 10) / 10)) : a);
export const leer = () => ({ v: 1, fahrten: 0, bild: {} });
const NAMEN = ['christian', 'hildegard', 'viktor', 'micha', 'ramona'];
export function clean(raw) { // bild[x]: was die Kameras von der letzten Fahrt gemerkt haben, daraus zeichnet foto.js das Onride-Foto
  const o = leer(); if (!plain(raw)) return o; o.fahrten = zahl(raw.fahrten, 0, 1e6) | 0;
  for (const b of ALLE) { const f = plain(raw.bild) && raw.bild[b.x]; if (!plain(f) || !Array.isArray(f.wer) || !Array.isArray(f.fotos)) continue; const wer = f.wer.filter(id => NAMEN.includes(id)).slice(0, 3), fotos = f.fotos.filter(plain).slice(0, 2).map(q => ({ nr: zahl(q.nr, 0, 1) | 0, tempo: zahl(q.tempo, 0, 200), h: zahl(q.h, -20, 100), g: zahl(q.g, -5, 9) })); if (wer.length && fotos.length) o.bild[b.x] = { wer, sitz: f.sitz ? 1 : 0, wahl: Math.min(fotos.length - 1, zahl(f.wahl, 0, 1) | 0), tag: zahl(f.tag, 0, 1e6) | 0, min: zahl(f.min, 0, 1739) | 0, fotos }; }
  return o;
}
const fach = k => (plain(k.s.pakete.bahnen) && k.s.pakete.bahnen.bild ? k.s.pakete.bahnen : (k.s.pakete.bahnen = clean(k.s.pakete.bahnen)));
const kurzName = b => b.name.replace(/^(Der|Die|Das) /, ''), hatViktor = k => k.team.includes('viktor'), mitFahrt = (k, b) => k.team.filter(id => !(b.wasser && id === 'viktor' && !k.s.einmal[N(`viktor-${b.x}`)]));
const imPass = (k, x) => k.s.alben[PASS]?.[x] != null, imGang = k => k.gerade?.().map(t => t.akt?.fahrt).find(Boolean) || null;
const nachtfahrt = (k, b) => b.x === 'turm' && k.l.min >= schluss(k.s) + 30 && k.l.min < 1380 && !k.l.wetter?.gewitter; // für Hotelgäste fährt der Turm nachts außer der Reihe, und die Rüthers wohnen im Hafenhotel
const zu = (k, b) => { if (nachtfahrt(k, b)) return null; const o = offen(k, b.id); if (o && !o.offen) return o.grund || 'Gerade geschlossen.'; return Lauf.faehrt(k, b) ? null : k.l.ereignisse.includes(Lauf.stopp(b.x)) ? 'Die Bahn steht. Die Technik ist dran.' : `Gefahren wird, solange der Park offen hat, heute bis ${hhmm(schluss(k.s))} Uhr.`; };
const wartet = (k, b) => { const q = schlange(k, b.id); return q && q.wartende > 0 ? `Wartezeit rund ${Math.max(1, Math.round(q.minuten))} Minuten, ${q.wartende} Leute stehen an.` : 'Gerade ist fast nichts los.'; };
const wuerfel = (k, salz, l) => l[Math.floor(rnd(k.l.tag, Math.floor(k.l.min), salz) * l.length) % l.length];

// ---------- Eigentümer gehen vor ----------
const STUFE = k => { const n = k.s.ruf[RUF] || 0; return n <= -8 ? 2 : n <= -3 ? 1 : 0; };
const vorbei = b => k => { const s = STUFE(k); // jeder Gang nach vorn ärgert mehr als der letzte, und die Schlange sagt es
  wirke({ ruf: { [RUF]: -2 - s }, laune: -1 - s, zaehle: N('vorgelassen'), sagt: wuerfel(k, hashStr(b.x), BUH[s]), effekt: { art: 'ruft', text: s ? 'BUUUH!' : 'Tss.', karte: b.halle, at: b.reihe[1], ms: 2600 }, ton: s ? [{ f: 190, f2: 140, type: 'sawtooth', t: 1.1, g: 0.05 }, { f: 150, f2: 110, type: 'sawtooth', t: 1.2, g: 0.05 }] : 'tap' }, k); };
const sperrt = b => ({ sagt: '„Tut mir leid, Chef. Die lassen Sie nicht durch.“ Die ersten zehn haben sich untergehakt.', wirkung: { ruf: { [RUF]: -1 }, effekt: { art: 'ruft', text: 'HIER NICHT!', karte: b.halle, at: b.reihe[1], ms: 2800 }, ton: 'warn' }, weiter: N(`stur-${b.x}`) });

// ---------- Gespräch an der Station ----------
const einsteigen = (b, sitz) => ({ wirkung: k => { fach(k).sitz = sitz; }, tun: { aktivitaet: `${b.id}-fahrt` } });
const rede = b => { const S = STATION[b.x], schiene = b.art === 'schiene', PLATZ = N(`platz-${b.x}`), WARTE = { text: 'Hinten anstellen', wirkung: { effekt: { art: 'blende', gruppe: true, ms: 500 } }, tun: { aktivitaet: `${b.id}-anstehen` } }, SPAETER = { text: 'Später' };
  return [
    ...(b.x === 'turm' ? [{ wenn: k => nachtfahrt(k, b), sagt: '„Nachtfahrt. Nur für Hotelgäste, außer der Reihe. Der ganze Park unter euch, und keiner drängelt. Aye?“', wahl: [{ text: 'Aye. Einsteigen', ...einsteigen(b, 0) }, SPAETER] }] : []),
    { wenn: k => !!zu(k, b), sagt: k => `${S.gruss} Im Moment fährt nichts: ${zu(k, b)}`, wahl: [{ text: 'Was ist das hier?', weiter: N(`was-${b.x}`) }, SPAETER] },
    { sagt: k => `${S.gruss} ${wartet(k, b)}${imPass(k, b.x) ? '' : ' Im Mitfahr-Pass fehlt sie noch.'}`, wahl: [WARTE,
      { text: 'Als Eigentümer nach vorn gehen', wenn: { ruf: { [RUF]: { ab: -11 } } }, wirkung: vorbei(b), weiter: PLATZ },
      { text: 'Als Eigentümer nach vorn gehen', wenn: { nicht: { ruf: { [RUF]: { ab: -11 } } } }, ...sperrt(b) },
      { text: 'Den Wartenden Kakao ausgeben', wenn: k => (k.s.ruf[RUF] || 0) < 0 && k.s.einmal[N('kakao')] !== k.l.tag, sagt: 'Ein Wagen kommt durch die Reihe, für jeden ein Becher. Ganz vorn klatscht einer, dann noch einer.', wirkung: k => { versorge(b.x); wirke({ einmal: N('kakao'), ruf: { [RUF]: 6 }, laune: 3, effekt: { art: 'jubelt', karte: b.halle, at: b.reihe[1], r: 8 }, tagebuch: 'Der Schlange Kakao ausgegeben. Sie klatscht wieder.' }, k); } },
      { text: 'Was erwartet uns?', weiter: N(`was-${b.x}`) }, SPAETER] },
    { id: N(`stur-${b.x}`), nur: true, sagt: '„Hinten ist Platz. Oder Sie geben einen aus.“', wahl: [WARTE, SPAETER] },
    { id: N(`was-${b.x}`), nur: true, sagt: `„${S.kurz} ${S.mut}“`, wahl: [{ ...WARTE, wenn: k => !zu(k, b) }, SPAETER] },
    { id: PLATZ, nur: true, wenn: k => !zu(k, b), sagt: k => (b.wasser && hatViktor(k) && mitFahrt(k, b).length < k.team.length ? `Ihr steht vorn, das Boot liegt da. ${wuerfel(k, 5, NEIN_VIKTOR)}` : schiene ? 'Ihr steht vorn. Die Bügel gehen auf. Welche Reihe?' : b.art === 'turm' ? 'Die Türen der Gondel stehen offen. „Festhalten ist freiwillig. Aye.“' : 'Ihr steht vorn. Einsteigen, solange es wackelt.'), wahl: [
      ...(b.wasser ? [
        { text: 'Ohne Viktor einsteigen', wenn: k => hatViktor(k) && k.team.length > 1 && mitFahrt(k, b).length < k.team.length, ...einsteigen(b, 0) },
        { text: 'Viktor unterhaken und hineinsetzen', wenn: k => hatViktor(k) && mitFahrt(k, b).length < k.team.length && k.team.length > 1, wirkung: k => { fach(k).sitz = 0; wirke({ einmal: N(`viktor-${b.x}`), laune: -4, zaehle: N('viktor-nass') }, k); }, sagt: '„Das ist Freiheitsberaubung.“ Er sitzt. Er hält sich an allem fest.', tun: { aktivitaet: `${b.id}-fahrt` } },
        { text: 'Viktor allein? Niemals.', wenn: k => hatViktor(k) && k.team.length === 1, sagt: 'Viktor tritt einen Schritt zurück. Dann noch einen.' },
        { text: 'Einsteigen', wenn: k => mitFahrt(k, b).length === k.team.length, ...einsteigen(b, 0) },
      ] : schiene ? [{ text: 'Erste Reihe', ...einsteigen(b, 0) }, { text: 'Letzte Reihe', ...einsteigen(b, 1) }] : [{ text: 'Einsteigen', ...einsteigen(b, 0) }]),
      { text: 'Doch nicht' }] },
  ]; };

// ---------- Anstehen ----------
// Die Simulation sagt, wie viele anstehen und wie lange es dauert. Die Gruppe beginnt am Ende dieser Menge und rückt in dieser Zeit nach vorn (akt.reihe: n, dauer in Parkminuten, rest 1 … 0);
// die fünf echten Gäste des Rahmens begleiten sie nur (kulisse.js platz), k.schlange zieht deren Zählung nach. Steht die Bahn, geht auch hier nichts voran
const imStehen = (k, b) => k.gerade?.().map(t => t.akt).find(a => a?.id === `${b.id}-anstehen`)?.reihe || null;
const ruecke = (k, b, n) => { const R = imStehen(k, b); if (R) R.rest = Math.max(0, Math.min(1, R.rest - n / R.n)); };
const aufruecken = { id: N('reihe'), takt: c => { const k = c.kx(), A = k.gerade?.().map(t => t.akt).find(a => a?.form === 'anstehen' && a.id.startsWith('bahnen-')), b = A && ALLE.find(q => A.id === `${q.id}-anstehen`); if (!b || A.vorne == null) return; // jeden Takt, auch wenn gerade ein anderes Blatt offen ist
  const q = schlange(k, b.id), R = A.reihe ||= { x: b.x, n: Math.max(A.vorne, q?.wartende || 0), dauer: Math.max(2, Math.min(q ? q.minuten : 99, TAKT * (A.vorne - 1))), rest: 1, min: k.l.min }, steht = zu(k, b);
  if (!steht) R.rest = Math.max(0, R.rest - Math.max(0, k.l.min - R.min) / R.dauer); R.min = k.l.min;
  const soll = Math.ceil(R.rest * A.von); if (steht ? A.vorne <= 1 : A.vorne > soll) k.schlange(b.id, steht ? -1 : A.vorne - soll); } };
const vorn = (k, b) => { const R = imStehen(k, b); if (!R) return ''; const n = Math.ceil(R.n * R.rest), steht = zu(k, b); return steht ? `Noch ${Math.max(1, n)} vor dir, und es geht nicht weiter: ${steht}` : n > 0 ? `Noch ${n} vor dir, rund ${Math.max(1, Math.ceil(R.rest * R.dauer))} Min.` : 'Gleich dran.'; };
const mogel = (k, b) => Math.max(3, Math.round((imStehen(k, b)?.n || 0) * (0.1 + 0.15 * rnd(k.l.tag, Math.floor(k.l.min), 21)))); // so viele Plätze bringt Vordrängeln

// ---------- Mitfahren ----------
let zuletzt = null; // die eben beendete Fahrt: weit() setzt sie, ende liest sie im selben Augenblick
const heimat = b => ({ versetze: { ort: b.aus[0], platz: b.aus[1] || (b.x === 'turm' ? 'einstieg' : 'ausstieg') } });
function merkeFoto(k, F) { if (!F.fotos.length) return; const A = fach(k), alt = A.bild[F.b.x]; A.bild[F.b.x] = { wer: [...F.wer], sitz: F.sitz, wahl: 0, tag: k.l.tag, min: Math.floor(k.l.min), fotos: F.fotos.map(q => ({ ...q })).sort((a, b) => a.nr - b.nr) }; return !alt; }
function weit(b) { return (k, ms, lauf) => {
  const F = lauf.fahrt ||= Object.assign(Lauf.neueFahrt(b, mitFahrt(k, b), fach(k).sitz || 0), { nr: Lauf.naechsteAbfahrt(b), texte: ANSAGE[b.x] });
  const w = Lauf.fahre(F, ms, { karte: k.karte, art: Lauf.artVon(k, b) });
  if (F.plan == null) F.plan = klemmt(k, b) ? haltBei(b, rnd(k.l.tag, hashStr(b.x), 9)) : 0;
  if (F.plan && F.sek > F.plan && F.stand === 'faehrt') { F.plan = 0; park(k)?.befehl('bahnen', { art: 'notstopp', bahn: b.sim }); } // die Anlage hält sich selbst an, wie im Betrieb auch: Zentrale, Technik und Schlange bekommen es mit
  if (F.fertig) zuletzt = F;
  return w;
}; }
// Im Mittel bleibt jede zwölfte Fahrt stehen, nie die erste
const klemmt = (k, b) => (fach(k).fahrten || 0) > 0 && b.art !== 'turm' && rnd(k.l.tag, Math.floor(k.l.min), hashStr(b.x)) < 1 / 12;
const haltBei = (b, z) => { const l = b.art === 'schiene' ? Lauf.haltepunkte(b).filter(m => m < b.mess.laenge * 0.9) : []; return l.length ? Math.max(3, sekBeiMeter(b, l[Math.floor(z * l.length)]) - 6) : dauer(b) * (0.3 + 0.3 * z); }; // Züge kurz vor einem Haltepunkt: Dann steht man dort, bis das Team kommt
const nachher = b => k => { const F = zuletzt; if (!F) return; const A = fach(k); A.fahrten++; const neu = merkeFoto(k, F), fuer = { ...k, fuer: F.wer };
  if (b.wasser && ['rafting', 'wildwasser'].includes(b.x)) wirke({ nass: 85 }, fuer); else if (b.x === 'grotte') wirke({ nass: 30 }, fuer);
  if (F.stand0 > 6) wirke({ zaehle: N('stillstand') }, k);
  wirke({ sagt: F.fertig === 'steg' ? 'Unten. Mit Helm. Der Zug kommt ohne euch nach.' : F.fertig === 'not' ? 'Zurück in der Station, ganz langsam und ohne Strom.' : `${RAUS[b.x]}${!F.fotos.length ? '' : !b.druck ? ' Das Foto klebt im Mitfahr-Pass.' : neu ? ' Euer Foto hängt am Fotodruck.' : ' Am Fotodruck hängt ein neues Bild von euch.'}`,
    tagebuch: F.fertig === 'steg' ? `${b.name}: stehen geblieben. Zu Fuß über den Steg zurück.` : `Mitgefahren: ${b.name}.${F.wer.includes('viktor') && b.wasser ? ' Viktor auch. Er redet nicht darüber.' : ''}` }, k);
  k.s.einmal[N(`viktor-${b.x}`)] = null; };
const stand = b => k => { const F = imGang(k); if (!F) return ''; if (F.stand === 'steg') return `Auf dem Steg · noch ${Math.max(0, Math.round(Lauf.hoehe(F)))} m`; const h = `${Math.round(F.z.ort[2])} m`.replace('-', '−'); /* im Schacht des Sturzes geht es unter null */ return F.stand === 'steht' ? `Steht · ${h}${F.team ? '' : ' · Team kommt'}` : `${Math.round(F.tempo)} km/h · ${h}${b.art === 'schiene' || b.x === 'wildwasser' ? ` · ${F.z.g.vertikal.toFixed(1).replace('.', ',')} g` : ''}`; };

const aktivitaeten = Object.fromEntries(ALLE.flatMap(b => [
  [`${b.id}-anstehen`, { form: 'anstehen', name: `Anstehen: ${kurzName(b)}`, text: 'Hinten angestellt. Vorn wird eingestiegen, sobald ein Platz frei ist.', schlange: b.id, min: 3, ruf: RUF, stand: k => vorn(k, b),
    dran: { rede: { id: N(`einstieg-${b.x}`), name: STATION[b.x].wer, ohneMerk: true, rede: [{ ...rede(b).find(e => e.id === N(`platz-${b.x}`)), nur: false, wirkung: { ruf: { [RUF]: 1 } } }, { sagt: k => `Ihr steht vorn, und es geht nicht weiter: ${zu(k, b) || 'Gleich.'}`, wahl: [{ text: 'Später' }] }] } },
    vor: { plaetze: 0, chance: { basis: 0.45, ruf: { [RUF]: 0.03 } }, gut: { sagt: k => `${mogel(k, b)} Plätze weiter vorn. ${wuerfel(k, 3, DANKE)} Das galt dem vor euch.`, wirkung: k => { ruecke(k, b, mogel(k, b)); wirke({ ruf: { [RUF]: -1 } }, k); } }, schlecht: { sagt: '„Eigentümer oder nicht: hinten ist das Ende.“ Zurück ans Ende.', wirkung: k => { ruecke(k, b, -1e6); wirke({ ruf: { [RUF]: -2 }, laune: -2, effekt: { art: 'blende', gruppe: true, ms: 500 } }, k); } }, zurueck: 99 } }],
  [`${b.id}-fahrt`, { form: 'dauer', name: b.name, quer: true, haltung: 'steht', abKnopf: 'Zum Ausstieg', min: Math.ceil(fahrzeit(b) / 5), sek: Math.ceil(fahrzeit(b) / 5) * 5, stand: stand(b), weit: weit(b), darfAb: k => { const F = imGang(k), w = F && Lauf.bleibt(F); if (w) wirke(w, k); return !w; }, start: { zaehle: N(`start-${b.x}`), effekt: { art: 'blende', gruppe: true, ms: 700 } },
    ende: [{ wenn: k => zuletzt?.fertig !== 'steg' && zuletzt?.fotos.length > 0, wirkung: { sammle: { [PASS]: b.x }, zaehle: b.id, laune: 8 } }, { wenn: k => zuletzt?.fertig === 'steg', wirkung: { sammle: { [PASS]: 'steg' }, laune: 2, ruf: { [RUF]: 1 } } }, { wirkung: nachher(b) }, { wirkung: heimat(b) }],
    abbruch: [{ effekt: { art: 'blende', gruppe: true, ms: 700 }, sagt: 'Augen zu bis zum Schluss. Als ihr sie aufmacht, steht ihr am Ausstieg. Den Stempel gibt es nur fürs Hinsehen.' }, heimat(b)] }],
]));
aktivitaeten[N('trocknen')] = { form: 'dauer', name: 'Trockner', text: 'Ein Gebläse so groß wie eine Tür. Hemden flattern, Frisuren entstehen.', knopf: 'Hineinstellen', haltung: 'steht', min: 6, sek: 6, wirkt: { nass: -1000 }, start: { ton: [{ f: 110, f2: 240, type: 'sawtooth', t: 1.6, g: 0.05 }], effekt: { art: 'steigt', was: 'rauch', n: 6, gruppe: true } }, ende: { laune: 3, sagt: 'Trocken. Die Haare stehen jetzt in Fahrtrichtung.' } };

// ---------- Mitfahr-Pass und Fotodruck ----------
const druckRede = b => [
  { wenn: k => !fach(k).bild[b.x], sagt: `Lauter fremde Gesichter mit offenem Mund. Von euch hängt hier noch keins. Erst mitfahren: ${b.name}.`, wahl: [{ text: 'Später' }] },
  { sagt: k => { const f = fach(k).bild[b.x], a = f.fotos[f.wahl]; return `Da seid ihr. ${a.tempo} km/h, ${String(a.g).replace('.', ',')} g, und keiner guckt in die Kamera. Das Bild klebt im Mitfahr-Pass.`; }, wahl: [
    { text: 'Größer ansehen', tun: { wirkung: k => wirke({ tun: { rede: gross(k, b) } }, k) } },
    { text: 'Das Bild der anderen Kamera nehmen', wenn: k => fach(k).bild[b.x]?.fotos.length > 1, wirkung: k => { const f = fach(k).bild[b.x]; f.wahl = 1 - f.wahl; }, sagt: 'Schlimmer. Also besser.', tun: { wirkung: k => wirke({ tun: { rede: gross(k, b) } }, k) } },
    { text: 'Mitfahr-Pass aufschlagen', tun: { album: PASS } }, { text: 'Später' }] },
];
const gross = (k, b) => { const f = fach(k).bild[b.x]; return { id: N(`bild-${b.x}`), name: b.name, ohneMerk: true, breit: true, male: cv => maleFoto(cv, b.x, f), rede: [{ sagt: `${f.wer.length > 1 ? 'Alle zusammen' : 'Allein'} auf einem Bild. Geht aufs Haus.`, wahl: [{ text: 'Mitfahr-Pass aufschlagen', tun: { album: PASS } }, { text: 'Später' }] }] }; };
const sammlungen = [{ id: PASS, name: 'Mitfahr-Pass', text: 'Jede Bahn einmal. Eingeklebt wird, was die Kamera an der Strecke gesehen hat.',
  eintraege: [...ALLE.map(b => ({ id: b.x, name: b.name, text: STATION[b.x].kurz, hinweis: `Einmal mitfahren. Steht hier: ${STATION[b.x].wo}.`, male: (cv, k) => maleFoto(cv, b.x, fach(k).bild[b.x]) })), { id: 'steg', name: 'Über den Steg', geheim: true, text: 'Bahn stand, Helm auf, zu Fuß hinunter. Dafür gibt es keinen Fotodruck.', hinweis: 'Das sucht man sich nicht aus.' }],
  belohnung: [{ ab: 5, text: 'Fünf Bahnen: Die Beine haben sich gewöhnt', wirkung: { laune: 6 } }, { ab: 10, text: 'Zehn Bahnen: An den Stationen kennt man euch beim Vornamen', wirkung: { laune: 8, ruf: { [RUF]: 5 } } }, { ab: 14, text: 'Vierzehn Bahnen: Der Pass ist voll, und ihr geht leicht schief', wirkung: { laune: 15, tagebuch: 'Der Mitfahr-Pass ist voll. Alle vierzehn.' } }] }];

// ---------- Figuren, Schlangen, Punkte ----------
const uhr = min => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const FOTOMANN = { dive: 'foto', mlc: 'foto', flug: 'fotodruck', eis: 'fotodruck', nordlicht: 'fotodruck', grotte: 'fotostand' }; // Rolle der Stelle neben der Fotokasse
const DRAUSSEN = new Set(['dive', 'mlc', 'inka', 'familie', 'schweber', 'turm', 'rafting', 'rundfahrt', 'wildwasser']);
// Fünf Gäste je Bahn stehen reihum an: Alle TAKT Parkminuten kommt einer hinten dazu und einer steigt vorn ein, so stehen immer drei bis fünf da. Wer dahinter noch wartet, malt die Bildschicht (kulisse.js).
const TAKT = 3, REIHE = (b, i) => { const t = [{ von: '05:30', weg: true }], wenn = DRAUSSEN.has(b.x) ? { nicht: { wetter: 'gewitter' } } : null; for (let m = 528 + i * TAKT; m < 1190; m += 5 * TAKT) t.push({ von: uhr(m), schlange: b.id, tut: 'steht an', ...(wenn && { wenn }) }, { von: uhr(m + 5 * TAKT - 1), weg: true, tut: 'fährt mit' }); return t; };
const gastRede = (b, i) => [{ sagt: k => { const s = STUFE(k), l = stehtStill(b)(k) ? GAST.steht : s && i % 2 ? BUH[s] : i < 2 ? GAST[b.x] : GAST.alle; return l[(i + hashStr(b.x) % 97 + Math.floor(k.l.min / 9)) % l.length]; } }];
const figuren = ALLE.flatMap(b => { const S = STATION[b.x], [ort, platz, was] = S.stelle; return [
  { id: N(`${b.x}-personal`), name: S.wer, tags: ['personal'], look: S.look, tag: [{ von: '05:30', weg: true }, { von: '08:30', ort, platz, ...(was && { was }), tut: S.tut }, { von: b.x === 'turm' ? '23:05' : '20:15', weg: true }], rede: rede(b) },
  ...(b.druck ? [{ id: N(`${b.x}-fotodruck`), name: 'Fotodruck', tags: ['personal'], look: { hemd: '#28282F', hose: '#2B3440', hut: 'kappe', kurz: false }, tag: [{ von: '05:30', weg: true }, { von: '08:45', ort: b.druck[0], platz: 'personal', ...(FOTOMANN[b.x] && { was: FOTOMANN[b.x] }), tut: 'hängt Bilder auf' }, { von: '20:15', weg: true }], rede: druckRede(b) }] : []),
  ...[0, 1, 2, 3, 4].map(i => ({ id: N(`${b.x}-gast-${'abcde'[i]}`), name: 'Gast in der Schlange', look: { kurz: false }, tag: REIHE(b, i), rede: gastRede(b, i) })),
]; });
const schlangen = Object.fromEntries(ALLE.map(b => [b.id, { kopf: { karte: b.halle, at: b.reihe[1] }, ort: b.reihe[0], richtung: b.reihe[2], ab: ['09:00', '20:00'], takt: TAKT, laenge: 12, abstand: 0.9, platz: (i, gast) => platz(b.x, b.halle, i, gast) }]));
const punkte = ALLE.flatMap(b => [
  { id: b.id, ort: b.ein[0], platz: 'einstieg', i: 0, name: b.name, zeichen: 'fahren', rede: rede(b) },
  ...(b.druck ? [{ id: N(`foto-${b.x}`), ort: b.druck[0], platz: b.druck[1], ...(b.druck[2] && { was: b.druck[2] }), i: 0, name: 'Fotodruck', zeichen: 'kamera', rede: druckRede(b) }] : []),
]).concat([['rafting', 'park-rafting-station.trockner'], ['wildwasser', 'park-pyramide.grabkanal-ausstieg']].map(([x, ort]) => ({ id: N(`trockner-${x}`), ort, platz: 'geraet', was: 'trockner', i: 0, name: 'Trockner', zeichen: 'machen', tun: { aktivitaet: N('trocknen') } })));
// Mitspritzen: Wer am Ufer der Sturmbucht auf den Knopf drückt, trifft das nächste Boot. Manchmal zielt eines zurück
const KANONE = { a: [153.2, 246.6], b: [138.7, 259.7] };
for (const [x, at] of [['a', [154, 249]], ['b', [139, 262]]]) punkte.push({ id: N(`spritze-${x}`), karte: 'park', at, name: 'Wasserkanone', zeichen: 'machen', wenn: { zeit: ['09:00', '20:00'] }, tun: { wirkung: k => {
  const n = (k.s.zaehler[N('getroffen')] || 0) + 1, traf = spritze(KANONE[x]), zurueck = traf && n % 3 === 0; if (zurueck) strahl([KANONE[x][0] - 3, KANONE[x][1] + 2], at);
  wirke({ ton: [{ f: 95, f2: 40, t: 0.5, type: 'sine', g: 0.35 }, { f: 900, f2: 180, t: 0.6, type: 'sawtooth', g: 0.04 }], ...(traf ? { zaehle: N('getroffen'), laune: 2 } : {}), ...(zurueck ? { nass: 35, laune: -2 } : {}),
    sagt: zurueck ? 'Treffer. Aber an Bord haben sie auch eine Kanone. Jetzt seid ihr nass.' : traf ? wuerfel(k, 11, ['Treffer! Sechs Leute kreischen, einer winkt.', 'Volle Breitseite. Die hatten sich gerade getrocknet.', 'Getroffen. Einer ruft nach dem Parkleiter.']) : 'Daneben. Das nächste Boot kommt gleich um die Ecke.' }, k); } } });
const stehtStill = b => k => ['steht', 'raeumt'].includes(Lauf.artVon(k, b)), ALLE_IDS = ALLE.map(b => b.id), eigner = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
const vorfaelle = [ // was in der Schlange passiert (Rahmen: höchstens dreimal je Anstehen)
  ...ALLE.map(b => ({ id: N(`versorgung-${b.x}`), schlange: b.id, wer: 'vor', wenn: stehtStill(b), name: 'Von vorn durchgereicht', sagt: '„Hier, weiterreichen: Wasser und Salzstangen, geht aufs Haus.“ Die Bahn steht, und das Personal kommt mit Bechern durch die Reihe.', wahl: [
    { text: 'Nehmen und weiterreichen', wirkung: { satt: 8, laune: 3, ruf: { [RUF]: 2 } } }, { text: 'Selbst mit austeilen', sagt: 'Ihr nehmt ein Tablett. Vorn klatscht einer: „Der Chef trägt selbst!“', wirkung: k => { tablett(); wirke({ laune: 4, ruf: { [RUF]: 5 }, zaehle: N('ausgeteilt') }, k); } }] })),
  { id: N('erkannt'), schlange: ALLE_IDS, name: 'Der vor euch', wer: 'vor', ab: 2, ruft: 'Moment. Sie sind doch …', sagt: k => `„Moment. Sie sind doch die, denen ${eigner(k)} gehört. Und Sie stehen hier an?“`, wahl: [
    { text: 'Wie alle anderen auch', sagt: '„Respekt.“ Es spricht sich bis nach vorn herum.', wirkung: { ruf: { [RUF]: 4 }, laune: 2 } }, { text: 'Nur zur Kontrolle', sagt: '„Und?“ – „Es dauert.“ – „Aha.“', wirkung: { ruf: { [RUF]: 1 } } }, { text: 'Verwechslung', sagt: '„Schade. Ich hätte da eine Liste gehabt.“' }] },
  { id: N('mutprobe'), schlange: ALLE_IDS, name: 'Die hinter euch', wer: 'hinter', ab: 1, sagt: '„Ist das schlimm? Sagen Sie ehrlich. Ich habe meiner Enkelin schon zugesagt.“', wahl: [
    { text: 'Augen zu, dann geht es', sagt: '„Das sagt mein Zahnarzt auch.“', wirkung: { ruf: { [RUF]: 1 } } }, { text: 'Tauschen wir die Plätze, dann ist es schneller vorbei', sagt: '„Das ist … nett. Glaube ich.“', wirkung: k => { ALLE.forEach(b => ruecke(k, b, -1)); wirke({ ruf: { [RUF]: 3 } }, k); } }, { text: 'Wir wissen es selbst nicht', sagt: '„Dann sterben wir wenigstens in Gesellschaft.“ Sie lacht zuerst.', wirkung: { laune: 2 } }] },
  { id: N('draengler'), schlange: ALLE_IDS, name: 'Der vor euch', wer: 'vor', ab: 2, sagt: '„Hält mir hier wer den Platz frei? Ich habe die Jacke im Schließfach.“ Er ist schon halb weg.', wahl: [
    { text: 'Klar, wir halten ihn', sagt: 'Drei Leute nicken anerkennend. Er kommt wirklich zurück.', wirkung: { ruf: { [RUF]: 3 } } }, { text: 'Aufrücken', sagt: 'Ein Platz gewonnen. Hinter euch räuspert sich jemand.', wirkung: k => { ALLE.forEach(b => ruecke(k, b, 1)); wirke({ ruf: { [RUF]: -2 } }, k); } }] },
];
const ereignisse = ALLE.map(b => ({ id: Lauf.stopp(b.x), name: `Stillstand: ${b.name}`, ort: b.ein[0], dauer: 10, chance: 0, wirkung: k => { park(k)?.befehl('bahnen', { art: 'notstopp', bahn: b.sim }); } }));

export default {
  id: 'bahnen', clean, figuren, schlangen, aktivitaeten, punkte, sammlungen, ereignisse, vorfaelle, schichten: [aufruecken, bild],
  rufworte: { [RUF]: { name: 'In der Schlange', stufen: [[8, 'einer von uns'], [0, 'geht so'], [-3, 'Vordrängler'], [-8, 'Buh-Rufe'], [-50, 'untergehakt']] } },
  gehoert: k => { if (k.l.min < 540 || k.l.min >= 1170) return []; const l = ALLE.filter(b => !imPass(k, b.x) && !zu(k, b)).map(b => ({ b, m: schlange(k, b.id)?.minuten ?? 0 })).sort((a, b) => a.m - b.m)[0]; return l ? [{ jetzt: true, text: `Fehlt noch im Mitfahr-Pass: ${l.b.name}. Wartezeit ${Math.max(1, Math.round(l.m))} Minuten.`, ort: l.b.ein[0] }] : []; },
};
