// Park-Welt, Paket „nacht“: Bahnen im Dunkeln fahren. Jede Bahn wird nachts einmal geprüft; Swantje zieht mit dem Prüfplan von Station zu Station und nimmt mit,
// wer sich traut. Die Gruppe sitzt wirklich im Zug: Ort, Höhe, Tempo und g-Kräfte kommen aus dem Fahrgesetz der Simulation (js/park/sim/bahnen/ fahrt), der Zug
// läuft über die gemalten Schienen, die Kamera folgt. „Alles aus“ schaltet für die Fahrt die Lampen des ganzen Parks ab.
import { wirke, gilt, minuten } from '../../ibiza/kern.js';
import { fahrt } from '../sim/bahnen/index.js';
import { park } from '../simwelt.js';
import { N, FAHRTEN, nur, merk, spur, KEIN_GEWITTER, NOCH_NICHT, SPAET, TSCHUESS, zurueck, imBild } from './nacht.js';

const FELD = 1.28, SW = N('swantje');
// um: von bis an der Station · los: dann geht Swantje dorthin los · bahn: Kennung im Fahrgesetz · von, bis: Ausschnitt der Fahrt in Sekunden (Halle und Warten fehlen) · f: Zeitraffer · wagen: so viele hat der Zug
export const BAHNEN = {
  sturz: { bahn: 'bahn-dive', name: 'Der Sturz der Maschine', ort: 'park.giesshalle', um: ['20:15', '21:20'], von: 27, bis: 90, f: 1, wagen: 3, breit: 46, lang: 64, farbe: '#C8452E', text: 'Sechs Sekunden hängt ihr über der Kante. Unten ist nichts zu sehen. Es ist aber da.' },
  volldampf: { bahn: 'bahn-mlc', name: 'Volldampf', ort: 'park.turbinenhalle', los: '21:22', um: ['21:45', '22:35'], von: 18, bis: 76, f: 1, wagen: 5, breit: 40, lang: 50, farbe: '#B8862F', text: 'Zwei Starts. Der zweite geht über die Dächer.' },
  inka: { bahn: 'bahn-inka', name: 'Die Rache der Inka', ort: 'park.inka-station', los: '22:37', um: ['23:15', '00:20'], von: 22, bis: 78, f: 1, wagen: 7, breit: 38, lang: 40, farbe: '#3E9C54', text: 'Die Füße hängen frei. Darunter hängt der Dschungel.' },
  familie: { bahn: 'bahn-familie', name: 'Familienachterbahn', ort: 'park.familien-station', los: '00:22', um: ['00:45', '01:45'], von: 5, bis: 53, f: 1, wagen: 10, breit: 34, lang: 32, farbe: '#F2C94C', text: 'Klein, sagen alle. Im Dunkeln sagt das keiner.' },
  kanal: { bahn: 'hafenrundfahrt', name: 'Nachtbarkasse', ort: 'park.kontorhaus', los: '01:47', um: ['02:15', '04:30'], von: 6, bis: 440, f: 7, wagen: 1, breit: 58, lang: 150, boot: true, farbe: '#7A4A2A', text: 'Das Wasser ist so still, dass das Boot zweimal da ist.' },
};
const SCHREI = {
  hildegard: ['Christian! Wer hat das genehmigt?', 'Ich habe noch die Handtasche auf!'], viktor: ['Schneller!', 'Das merkt mein Rücken morgen.'], ramona: ['Meine Schuhe!', 'Ich filme! Ich filme nicht mehr!'], micha: ['Oh nein. Oh nein. Oh ja.', 'Das ist nur Physik. Das ist nur Physik.'],
  christian: ['MEIN! PARK!', 'Das kostet morgen siebzig Prozent mehr!'],
};
let Z = null; // die laufende Fahrt: { b, s (Sekunde im Fahrgesetz), ids, dunkel, max, g, los }
export const laeuft = () => Z;
const steht = (k, b) => ['stoerung', 'stillstand', 'evakuierung', 'notstopp'].includes(park(k)?.lies('bahnen')?.fahrgeschaefte?.[BAHNEN[b].bahn]?.status); // ohne Simulation steht nichts

const zahl = (n, d = 0) => n.toFixed(d).replace('.', ',');
function stand() {
  if (!Z) return '';
  const B = BAHNEN[Z.b], q = fahrt(B.bahn, Z.s);
  return B.boot ? `${q.abschnitt}` : `${zahl(q.tempo)} km/h · ${zahl(Math.max(0, q.ort[2]))} m hoch · ${zahl(q.g.vertikal, 1)} g`;
}
const heim = b => ({ versetze: { ort: BAHNEN[b].ort, platz: 'treff' } });
function ende(b, k) {
  const B = BAHNEN[b], z = Z, dunkel = z?.dunkel; Z = null;
  const m = (k.s.merk[SW] ||= {}); m.fahrten = (m.fahrten || 0) + 1; m.zuletzt = b;
  wirke({ ...heim(b), laune: B.boot ? 9 : 14, erholung: B.boot ? 12 : -3, sammle: { [FAHRTEN]: N(`f-${b}`) }, zaehle: N('fahrt') }, k);
  if (dunkel) wirke(nur('dunkel'), k);
  wirke({ tagebuch: B.boot ? 'Nachts mit der Barkasse gefahren. Oben Sterne, unten auch.' : `${B.name} im Dunkeln gefahren: ${zahl(z?.max || 0)} km/h${dunkel ? ', ohne eine einzige Lampe im Park' : ''}.`,
    sagt: B.boot ? 'Angelegt. Keiner sagt etwas. Das ist hier ein Kompliment.' : `Geprüft. ${zahl(z?.max || 0)} km/h, ${zahl(z?.g || 1, 1)} g. Swantje schreibt: „Fährt. Gäste laut.“` }, k);
}
const abbruch = b => k => { Z = null; wirke({ ...heim(b), laune: -1, sagt: BAHNEN[b].boot ? 'Swantje dreht um. Ohne ein Wort.' : 'Swantje drückt den Halt. Ihr geht den Steg hinunter, zu Fuß, im Dunkeln.' }, k); };

const aktivitaeten = Object.fromEntries(Object.entries(BAHNEN).map(([b, B]) => [N(`fahrt-${b}`), {
  form: 'dauer', name: B.name, text: B.text, min: (B.bis - B.von) / B.f / 5, sek: (B.bis - B.von) / B.f, wenn: KEIN_GEWITTER, sperre: 'Bei Gewitter fährt nichts. Auch nicht für den Chef.',
  merke: k => { Z = { b, s: B.von, ids: [...k.team], dunkel: !!k.s.flags[N('alles-aus')], max: 0, g: 1, los: 0, rest: 0 }; return b; }, stand, ende: k => ende(b, k), abbruch: abbruch(b),
}]));

// Wo sitzt wer? Zwei nebeneinander, von vorn nach hinten
const q1 = (B, s, w) => fahrt(B.bahn, Math.max(0, s), w);
function sitz(B, s, i, n) {
  const w = B.boot ? 0 : n > B.wagen ? Math.floor(i / 2) % B.wagen : i, q = B.boot ? q1(B, s) : q1(B, s, w), [rx, ry] = q.richtung, l = Math.hypot(rx, ry) || 1, quer = B.boot ? (i % 2 ? 0.55 : -0.55) : n > B.wagen ? (i % 2 ? 0.45 : -0.45) : 0, laengs = B.boot ? 0.9 - Math.floor(i / 2) * 1.2 : 0;
  return [q.ort[0] / FELD - ry / l * quer + rx / l * laengs, q.ort[1] / FELD + rx / l * quer + ry / l * laengs];
}
function zug(g, c) {
  const B = BAHNEN[Z.b], T = c.TILE;
  for (let w = B.wagen - 1; w >= 0; w--) {
    const q = B.boot ? q1(B, Z.s) : q1(B, Z.s, w), x = q.ort[0] / FELD, y = q.ort[1] / FELD; if (!imBild(c.view, x, y, 8)) continue;
    const a = Math.atan2(q.richtung[1], q.richtung[0]), L = B.lang, H = B.breit, R = (f, p, r, b, h) => { g.fillStyle = f; g.fillRect(p, r, b, h); }, h = Math.min(30, Math.max(0, q.ort[2]) * 0.8);
    if (!B.boot) { g.save(); g.translate(Math.round(x * T + h * 0.7), Math.round(y * T + h)); g.rotate(a); R(`rgba(4,8,14,${0.4 - h * 0.008})`, -L / 2, -H / 2, L, H); g.restore(); } // Schatten: je höher, desto weiter weg
    g.save(); g.translate(Math.round(x * T), Math.round(y * T)); g.rotate(a);
    if (B.boot) {
      R('#14202A', -L / 2, -H / 2 + 6, L - 22, H - 12); R('#14202A', L / 2 - 22, -H / 2 + 14, 14, H - 28); R('#14202A', L / 2 - 8, -8, 8, 16); R(B.farbe, -L / 2 + 4, -H / 2 + 10, L - 30, H - 20); R('#A8703F', -L / 2 + 8, -H / 2 + 14, L - 40, H - 28); for (let i = 0; i < 5; i++) R('#5E3A20', -L / 2 + 18 + i * 22, -H / 2 + 14, 4, H - 28); R('#E9E4D2', -L / 2 + 10, -9, 18, 18);
    } else {
      if (w < B.wagen - 1) R('#0E1418', -L / 2 - 6, -3, 8, 6); // Kupplung
      R('#0A0F14', -L / 2, -H / 2, L, H); R(B.farbe, -L / 2 + 2, -H / 2 + 2, L - 4, H - 4); R('#20262D', -L / 2 + 6, -H / 2 + 6, L - 12, H - 12); R('rgba(255,255,255,.4)', -L / 2 + 3, -H / 2 + 2, L - 6, 2);
      for (const r of [-H / 2 + 7, H / 2 - 12]) R('#3FC1B0', -L / 2 + 8, r, 6, 5); // Wasserkanister auf den freien Sitzen
      if (!w) { R('#0A0F14', L / 2, -H / 2 + 5, 8, H - 10); R(B.farbe, L / 2, -H / 2 + 7, 5, H - 14); if (!Z.dunkel) { R('#FFF3C4', L / 2 + 5, -H / 2 + 6, 4, 6); R('#FFF3C4', L / 2 + 5, H / 2 - 12, 4, 6); } }
      if (w === B.wagen - 1) { R('#E0344C', -L / 2 - 3, -H / 2 + 6, 3, 5); R('#E0344C', -L / 2 - 3, H / 2 - 11, 3, 5); }
      if (Z.dunkel) R('rgba(6,10,24,.5)', -L / 2 - 3, -H / 2, L + 12, H);
    }
    g.restore();
  }
}
export const schicht = {
  id: 'nacht-fahrten', karten: ['park'],
  geht() { Z = null; },
  takt(c, dt) {
    if (!Z) return;
    const B = BAHNEN[Z.b], ende = Z.s >= B.bis; Z.s = Math.min(B.bis, Z.s + dt / 1000 * B.f);
    if (ende && (Z.rest += dt) > 4000) { Z = null; return; } // die Aktivität ist weg, ohne ende zu melden
    const us = c.v.st.units.filter(u => Z.ids.includes(u.id)), q = q1(B, Z.s);
    Z.max = Math.max(Z.max, q.tempo); Z.g = Math.max(Z.g, q.g.vertikal);
    us.forEach((u, i) => { const [x, y] = sitz(B, Z.s, i, us.length); u.x = x; u.y = y; u.path = []; u.goal = null; u.intent = null; });
    if (!B.boot && us.length && c.echt >= Z.los && (q.tempo > 62 || q.oben?.[2] < 0)) { Z.los = c.echt + 9000; const u = us[Math.floor(Z.s) % us.length], l = SCHREI[u.id] || ['Aaah!']; c.v.sagt?.(c.v.st.units.indexOf(u), l[Math.floor(Z.s / 7) % l.length], 2200); }
  },
  figuren(g, c) { if (Z && BAHNEN[Z.b].boot) zug(g, c); }, // die Barkasse liegt unter den Gesichtern
  kronen(g, c) { // Schienen sind Teil der oberen Ebene: Der Zug liegt darüber und nimmt die Gesichter mit
    if (!Z || BAHNEN[Z.b].boot) return;
    zug(g, c); const B = BAHNEN[Z.b], us = c.v.st.units.filter(u => Z.ids.includes(u.id));
    us.forEach((u, i) => { const [x, y] = sitz(B, Z.s, i, us.length), src = `sprites/${u.id}.png`; g.save(); g.translate(Math.round(x * c.TILE), Math.round(y * c.TILE)); c.v.faceFrame?.(g, c.v.img(src), 0, 0, 28, null, { color: '#F2C94C', src }); g.restore(); });
  },
  licht(c) {
    if (!Z) return [];
    const B = BAHNEN[Z.b], q = q1(B, Z.s), x = q.ort[0] / FELD, y = q.ort[1] / FELD, l = Math.hypot(q.richtung[0], q.richtung[1]) || 1, rx = q.richtung[0] / l, ry = q.richtung[1] / l;
    if (B.boot) return [[x + rx * 3, y + ry * 3, 4.5, [1, 0.82, 0.5], 0.9], [x - rx * 2, y - ry * 2, 3, [1, 0.82, 0.5], 0.7]];
    return Z.dunkel ? [] : [[x + rx * 3, y + ry * 3, 3.6, [1, 0.95, 0.8], 0.95], [x + rx * 6.5, y + ry * 6.5, 4.4, [1, 0.95, 0.8], 0.6]];
  },
  hell: l => (Z?.dunkel ? { ...l, lampen: 0, fenster: 0, feuer: 0 } : l), // alles aus: nur noch Sterne
};

// ---------- Swantje, Fahrdienst Nacht ----------
const wahl = b => { const B = BAHNEN[b], akt = { aktivitaet: N(`fahrt-${b}`) }, geht = [KEIN_GEWITTER, k => !steht(k, b)], sperre = 'Heute Nacht nicht. Entweder steht sie, oder es blitzt. Beides ist mir zu spannend.';
  return B.boot
    ? [{ text: 'Einsteigen', wenn: geht, zeige: 'immer', sperre, sagt: 'Hinsetzen, Finger nicht ins Wasser. Es ist Februar.', wirkung: { flagWeg: N('alles-aus') }, tun: akt }, { text: 'Einsteigen, und alles aus', wenn: geht, sperre, sagt: 'Sie spricht in den Funk. Hinter euch geht der Park aus, Welt für Welt.', wirkung: { flag: N('alles-aus') }, tun: akt }]
    : [{ text: 'Mitfahren, mit Scheinwerfer', wenn: geht, zeige: 'immer', sperre, sagt: 'Bügel runter. Der Kanister neben euch ist Wasser, der war gestern auch schon tapfer.', wirkung: { flagWeg: N('alles-aus') }, tun: akt },
      { text: 'Mitfahren, und alles aus', wenn: geht, sperre, sagt: 'Sie spricht in den Funk. „Einmal dunkel, bitte.“ Der ganze Park geht aus. Bügel runter.', wirkung: { flag: N('alles-aus') }, tun: akt }]; };
const swantje = {
  id: SW, name: 'Swantje', zeigName: true, look: { hemd: '#F2994A', hose: '#28282F', haar: '#C9A24A', hut: 'kappe', hand: 'lampe', kurz: false }, tags: ['personal', 'nachtschicht'], nachts: true,
  tag: [{ von: '05:30', weg: true }, ...Object.entries(BAHNEN).flatMap(([b, B]) => [...(B.los ? [{ von: B.los, ort: B.ort, platz: 'treff', tut: 'unterwegs' }] : []), { von: B.um[0], ort: B.ort, platz: 'treff', tut: b }]), { von: '04:30', weg: true }, NOCH_NICHT],
  nah: [{ r: 4, sagt: ['Prüffahrt. Wer mit will, sagt es jetzt.', 'Vorsicht, nachts sind die Schienen kalt. Ich auch.'], einmal: 'tag' }],
  rede: [
    ...Object.entries(BAHNEN).map(([b, B]) => ({ wenn: { tut: b }, sagt: k => { const m = merk(k, 'swantje');
      return steht(k, b) ? `${B.name} steht. Die Technik hat etwas ausgebaut und schaut es an.` : m.zuletzt === b ? 'Noch einmal? Einmal ist Prüfung. Zweimal ist Vergnügen. Steht in keinem Plan, also geht es.' : (m.fahrten || 0) > 3 ? `Meine Freiwilligen. ${B.name} wartet. ${B.boot ? 'Die Kanister lasse ich hier.' : 'Ich habe zwei Kanister ausgeladen.'}`
        : B.boot ? 'Die letzte Runde ist immer der Kanal. Kein Lift, kein Geschrei. Ich brauche das.' : `Jede Bahn fährt nachts einmal leer. ${B.name} ist dran. Leer heißt: mit Wasserkanistern. Oder mit euch.`; },
      wahl: [zurueck('swantje'), ...wahl(b), { text: 'Was kommt danach?', sagt: k => `Halle, Turbine, Inka, Familie, Kanal. In der Reihenfolge, jede Nacht. ${gilt({ ereignis: SPAET }, k) ? 'Heute war lange auf. Was vor dem Schluss dran gewesen wäre, prüft die Frühschicht.' : 'Um halb fünf bin ich weg und die Bahnen sind heil.'}` }, TSCHUESS] })),
    { sagt: k => { const B = Object.values(BAHNEN).find(x => x.ort === k.bei); return B ? `Die eine ist geprüft, die nächste wartet: ${B.name}, ab ${B.um[0]}. Ich gehe zu Fuß. Von oben kenne ich den Park ja.` : 'Sie schreibt etwas auf und sieht dabei nicht auf das Blatt.'; }, wahl: [zurueck('swantje'), { text: 'Wir kommen hin', wenn: k => !!k.bei, wirkung: k => spur(k, k.bei), sagt: 'Dann bis gleich. Zieht euch etwas an die Ohren.' }, TSCHUESS] }],
};
export default {
  figuren: [swantje], aktivitaeten, schichten: [schicht],
  daten: [...Object.keys(BAHNEN).map(b => ({ sammle: { [FAHRTEN]: N(`f-${b}`) } })), nur('dunkel')],
  sammlungen: { [FAHRTEN]: { name: 'Nachts gefahren', text: 'Fünf Bahnen, fünf Prüfstempel. Swantje stempelt sehr gerade.', eintraege: Object.entries(BAHNEN).map(([b, B]) => ({ id: N(`f-${b}`), name: B.name, text: B.text, hinweis: `${B.um[0]} bis ${B.um[1]} an der Station.${minuten(B.um[1]) <= 1380 ? ' Hat der Park dann noch auf, fällt die Prüfung aus.' : ''}` })),
    belohnung: [{ ab: 3, text: 'Prüffahrer', wirkung: { sats: 600, laune: 4 } }, { alle: true, text: 'Prüfplan voll', wirkung: { sats: 2000, gib: { [N('jacke')]: 1 }, tagebuch: 'Alle fünf Bahnen im Dunkeln gefahren. Swantje hat uns eine Jacke gegeben. Sie leuchtet.' } }] } },
};
