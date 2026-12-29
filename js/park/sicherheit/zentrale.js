// Paket sicherheit: Sicherheitszentrale, Bereitschaftsräume, Sanitätsstationen, Drohnendach. Die Lagewand hängt zweimal: im Raum an der Wand (bild.js) und groß im Blatt, wenn man davorsteht.
// Jeder der fünf Plätze hat eigene Befehle; sie gehen an die Simulation und sind draußen zu sehen (geschlossene Tore, Streifen, stehende Bahnen, Durchsagen).
import { PARK } from '../daten.gen.js';
import { park, dichte, licht } from '../simwelt.js';
import { DURCHSAGEN, fahrgeschaefte } from '../sim/sicherheit/regeln.js';
import { faelle, fall, frageZu, fach, schicke, FELD } from './lage.js';
import { funke } from './funk.js';
import { PLAETZE, TOR } from './szene.js';
import { KLEID, NAMEN } from './figuren.js';
import { drohnen, fliegt, sieht } from './drohnen.js';

const Z = 'park-gaenge.sicherheitszentrale', lage = k => park(k)?.lies('sicherheit');
let antwort = '';
const gib = (k, b, satz) => { const r = park(k).befehl('sicherheit', b); antwort = r.ok ? satz || r.text : r.text; return r.ok; };
const knopf = (text, wenn, tu) => ({ text, wenn, wirkung: k => { tu(k); }, sagt: () => antwort });
const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const URTEIL = { sauber: 'sauber', holprig: 'holprig', verschleppt: 'zu langsam' };

// ---------- Lagewand ----------
const FARBE = { 1: '#F2C94C', 2: '#F2C94C', 3: '#F2994A', 4: '#FF5A4A' }, TEAMFARBE = { bereitschaft: '#8FC4FF', praevention: '#9BD48A', standard: '#6FA0D8', sanitaeter: '#FF8A80', notfall: '#F2994A' };
const WELTFARBE = ['#A8623A', '#3A6E9E', '#3C7E4E', '#7FA6BC', '#A8904A']; // Maschinen, Hafen, Dschungel, Polar, Eingang
let plan = null;
/** Was auf der Wand steht: Stufe, Störfälle, Teams, Tore, Drohnen, Gäste. Koordinaten in Feldern der Karte park. */
export function wand(k) {
  const L = lage(k); if (!L) return null;
  return { stufe: L.alarmstufe, gaeste: L.technik.zaehlung.gesamt, faelle: faelle(k).map(f => ({ x: f.ort.x, y: f.ort.y, schwere: f.schwere, name: f.name, ort: f.ort.name, nr: f.nr, von: f.von, frage: !!frageZu(k, f)?.offen })),
    teams: L.teams.filter(t => t.imDienst && TEAMFARBE[t.art]).map(t => ({ x: t.ort.x / FELD, y: t.ort.y / FELD, art: t.art, fort: !!t.ablauf })), tore: L.tore.map(t => ({ x: t.at[0] / FELD, y: t.at[1] / FELD, zu: t.zu })), drohnen: drohnen.stand.map(d => ({ x: d.x, y: d.y, oben: d.oben })) };
}
const RAND = { x0: 60, y0: 30, x1: 500, y1: 430 }; // Ausschnitt in Feldern: der Park mit Ringstraße
/** Malt die Wand in ein Rechteck. Die Wege liegen als fertiges Bild bereit, bewegt sind nur Punkte. */
export function maleWand(g, D, x, y, b, h, t = 0, schrift = false) {
  const R = (c, X, Y, B, H) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), Math.max(1, Math.round(B)), Math.max(1, Math.round(H))); }, oben = schrift ? 40 : 0, unten = schrift ? 66 : 0, my = (h - oben - unten) / (RAND.y1 - RAND.y0), mx = b / (RAND.x1 - RAND.x0), m = Math.min(mx, my), P = o => [x + (o.x - RAND.x0) * mx, y + oben + (o.y - RAND.y0) * my]; // der Plan füllt die Fläche, an der Wand in die Breite gezogen
  R('#0B1420', x, y, b, h); if (!D) return;
  const w = { gruen: '#2F9E62', gelb: '#E0B02E', rot: '#D8402E' }[D.stufe]; R(w, x, y, b, schrift ? 4 : 2);
  g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip(); g.lineCap = 'round';
  plan ??= PARK.wege.map(q => { const l = q.linie.map(([X, Y]) => ({ x: X / FELD, y: Y / FELD })), a = l[l.length >> 1], d = [...PLAETZE, TOR].map(p => Math.hypot(p.x - a.x, p.y - a.y)); return { b: q.breite / FELD, l, c: WELTFARBE[d.indexOf(Math.min(...d))] }; });
  for (const q of plan) { g.strokeStyle = q.c; g.lineWidth = Math.max(1, q.b * m * (schrift ? 1.6 : 1)); g.beginPath(); q.l.forEach((o, i) => g[i ? 'lineTo' : 'moveTo'](...P(o))); g.stroke(); }
  const e = schrift ? 9 : 1.6, puls = 0.5 + 0.5 * Math.sin(t / 320);
  for (const o of D.tore) { const [X, Y] = P(o); R(o.zu ? '#FF5A4A' : '#4E7A5E', X - e, Y - e / 2, 2 * e, e); }
  for (const o of D.teams) { const [X, Y] = P(o); R(TEAMFARBE[o.art], X - e / 2, Y - e / 2, e, e); if (o.fort) { g.strokeStyle = TEAMFARBE[o.art]; g.lineWidth = 1; g.strokeRect(X - e, Y - e, 2 * e, 2 * e); } }
  for (const o of D.drohnen) if (o.oben) { const [X, Y] = P(o); g.strokeStyle = '#E8F4FF'; g.lineWidth = 1; g.beginPath(); g.moveTo(X - e, Y - e); g.lineTo(X + e, Y + e); g.moveTo(X + e, Y - e); g.lineTo(X - e, Y + e); g.stroke(); }
  D.faelle.forEach((o, i) => { const [X, Y] = P(o), c = FARBE[o.schwere] ?? '#F2C94C'; g.strokeStyle = c; g.lineWidth = schrift ? 2 : 1.4; g.beginPath(); g.arc(X, Y, e * (1.6 + 1.6 * puls), 0, 7); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(X, Y, e * 1.1, 0, 7); g.fill(); if (schrift) { g.fillStyle = '#0B1420'; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), X, Y + 6); } });
  if (schrift) {
    g.textAlign = 'left'; g.font = 'bold 22px sans-serif'; g.fillStyle = w; g.fillText({ gruen: 'GRÜN', gelb: 'GELB', rot: 'ROT' }[D.stufe], x + 14, y + 30); g.fillStyle = '#C9DCEB'; g.textAlign = 'right'; g.fillText(`${zahl(D.gaeste)} Gäste`, x + b - 14, y + 30); g.textAlign = 'left'; g.font = '19px sans-serif';
    let i = 0; for (const [c, n] of [['#8FC4FF', 'Bereitschaft'], ['#9BD48A', 'Prävention'], ['#6FA0D8', 'Standard'], ['#FF8A80', 'Sanitäter'], ['#4E7A5E', 'Tor offen'], ['#FF5A4A', 'Tor zu']]) { const X = x + 16 + (i % 3) * (b / 3), Y = y + h - 40 + Math.floor(i++ / 3) * 27; R(c, X, Y - 13, 14, 14); g.fillStyle = '#C9DCEB'; g.fillText(n, X + 22, Y); }
  }
  g.restore();
}
let kWand = null;
function maleBlatt(canvas) { // im Blatt lebt sie weiter, solange es offen ist
  if (!canvas) return; canvas.classList?.add('pw-sicherheit-wand'); canvas.width = 640; canvas.height = 470; const g = canvas.getContext('2d'), los = performance.now();
  const bild = () => { maleWand(g, wand(kWand), 0, 0, 640, 470, performance.now() - los, true); if (canvas.isConnected) setTimeout(bild, 120); }; bild();
}
const bericht = k => { const h = lage(k)?.heute; if (!h?.faelle.length) return 'Heute war noch nichts. Klopfen Sie auf Holz.'; const l = h.faelle.slice(-4).map(f => `${f.name}, ${Math.round(f.dauerMin)} Minuten, ${URTEIL[f.urteil] ?? f.urteil}.`); return `Heute: ${l.join(' ')}`; };
const gesternText = k => { const l = lage(k)?.folgen ?? []; return l.length ? `Von gestern übrig: ${l.map(f => f.text).join(' ')}` : 'Von gestern ist nichts übrig. Das ist die beste Zeile auf dieser Wand.'; };
export const punkte = [{ id: 'sicherheit-lagewand', name: 'Lagewand', ort: Z, platz: 'bildschirm', wichtig: true, ohneMerk: true, male: maleBlatt, rede: [
  { id: 'wand', sagt: k => { kWand = k; const l = faelle(k); return `${lage(k)?.alarmText ?? ''}. ${l.length ? l.slice(0, 3).map((f, i) => `${i + 1}: ${f.name}, ${f.ort.name}, Schritt ${f.nr} von ${f.von}.`).join(' ') : 'Kein Störfall. Jeder Punkt, der sich nicht bewegt, trinkt Kaffee.'}`; },
    wahl: [...[0, 1, 2].map(i => ({ text: k => `${faelle(k)[i].name}: entscheiden`, wenn: k => !!frageZu(k, faelle(k)[i]), wirkung: k => funke(k, faelle(k)[i].id) })), { text: 'Was war heute?', sagt: bericht, weiter: 'mehr' }, { text: 'Was ist von gestern übrig?', sagt: gesternText, weiter: 'mehr' }, { text: 'Nichts, danke.' }] },
  { id: 'mehr', nur: true, sagt: '', wahl: [{ text: 'Zurück zur Wand', weiter: 'wand' }, { text: 'Danke.' }] }] }];

// ---------- Die fünf Plätze ----------
const WELT = [['pr-maschinen', 'Kesselplatz'], ['pr-hafen', 'Hansaplatz'], ['pr-dschungel', 'Tempelplatz'], ['pr-polar', 'Dorfplatz']];
const vollste = k => WELT.map(([, n], i) => ({ n, i, d: dichte(k, `park.${n.toLowerCase()}`)?.dichte ?? 0 })).sort((a, b) => b.d - a.d)[0];
const BAHNEN = [...new Set(fahrgeschaefte(PARK).filter(f => f.id).map(f => f.name))], steht = (k, n) => lage(k)?.gestoppt.some(g => g.bahn === n);
const PULT = {
  schichtleitung: { name: 'Schichtleitung', tut: ['schaut auf die Wand und trinkt etwas Schwarzes', 'hält das Haus wach'], rede: [
    { id: 'start', sagt: k => `${lage(k)?.alarmText}. ${faelle(k).length ? `${faelle(k).length === 1 ? 'Offen ist ein Störfall' : `Offen sind ${faelle(k).length} Störfälle`}.` : 'Sonst nichts. Das Wort, das keiner sagen darf, sage ich nicht.'}`, wahl: [
      knopf('Alarmstufe Gelb.', k => lage(k)?.alarmstufe === 'gruen', k => gib(k, { art: 'alarm', stufe: 'gelb', grund: 'Anordnung der Familie' }, 'Gelb. Zwanzig Leute mehr, die Polizei weiß Bescheid. Die Gäste sehen nur, dass überall jemand steht.')),
      knopf('Zurück auf Grün.', k => lage(k)?.alarmstufe === 'gelb', k => gib(k, { art: 'alarm', stufe: 'gruen' }, 'Grün. Zwanzig Leute setzen sich wieder hin.')),
      { text: 'Wie lief es heute?', sagt: bericht }, { text: 'Den ganzen Park räumen.', wenn: k => !fall(k, 'raeumung'), weiter: 'rot' }, { text: 'Weiter so.' }] },
    { id: 'rot', nur: true, sagt: k => `Das sind ${zahl(lage(k)?.technik.zaehlung.gesamt ?? 0)} Leute. Alle hinaus, alle zählen, alle wieder herein. Ohne Grund steht es morgen in der Zeitung. Wirklich?`, wahl: [knopf('Ja. Alarmstufe Rot.', null, k => gib(k, { art: 'raeumung', grund: 'Anordnung der Parkleitung' }, 'Rot. Alle Bahnen halten, alle Tore gehen auf. Jetzt hört man es.')), { text: 'Nein. War nur eine Frage.', sagt: 'Solche Fragen stellt man hier leise.' }] }] },
  kamera: { name: 'Kameraplatz', tut: ['sieht achtzig Bilder zugleich', 'sieht achtzig leere Wege'], rede: [
    { id: 'start', sagt: k => { const m = lage(k)?.technik.meldungen.at(-1), v = vollste(k); return `${m?.text ? `Letzte Meldung: ${m.text} ` : ''}Die Kameras melden Stürze, Gedränge und Koffer ohne Besitzer. Entscheiden muss ein Mensch. ${v.d > 0.02 ? `Am vollsten ist es gerade hier: ${v.n}.` : 'Gerade ist es überall leer.'}`; },
      wahl: [...WELT.map(([team, n], i) => knopf(`Streife zum ${n}.`, null, k => { const r = schicke(k, team, PLAETZE[i], n); antwort = r.ok ? `Sind unterwegs zum ${n}. Eine Stunde, dann gehen sie wieder ihre Runde.` : r.text; })), { text: 'Danke.' }] }] },
  funk: { name: 'Funkplatz', tut: ['spricht in zwei Hörer und meint beide', 'hört dem Rauschen zu'], rede: [
    { id: 'start', sagt: k => (fall(k, 'kind') ? 'Ein Kind wird gesucht. Darum geht kein freier Satz über die Lautsprecher, nur die vier festen. Sonst ruft einer den Namen, und der Falsche hört zu.' : 'Vier Durchsagen sind fertig gesprochen. Die Stimme gehört einer Frau, die nie hier war.'), wahl: [
      ...[['show', 'Durchsage: Abendshow'], ['wetter', 'Durchsage: Wetter'], ['ponchos', 'Durchsage: Ponchos'], ['schluss', 'Durchsage: Parkschluss']].map(([id, t]) => knopf(t, null, k => { if (gib(k, { art: 'durchsage', text: id }, 'Ist raus. Oben hören es alle, zuhören tun drei.')) k.meld.push({ art: 'text', text: `Durchsage: ${DURCHSAGEN[id]}` }); })),
      knopf('Hubschrauber vorsorglich anfordern.', k => { const f = fall(k, 'medizin'); return !!f && !f.wahl.transport; }, k => gib(k, { art: 'luftrettung' }, 'Angefordert. Lieber einmal umsonst geflogen als einmal zu spät.')), { text: 'Danke.' }] }] },
  attraktionen: { name: 'Attraktionsplatz', tut: ['zählt Züge, die ankommen', 'schaut stehenden Bahnen beim Stehen zu'], rede: [
    { id: 'start', sagt: k => { const n = lage(k)?.gestoppt.length ?? 0; return n ? `${n === 1 ? 'Eine Bahn steht' : `${n} Bahnen stehen`} auf Anordnung. Von hier halte ich alles an. Anschieben müssen sie es vor Ort.` : 'Alles, was fahren soll, fährt. Ein roter Knopf, und es fährt nichts mehr. Ich habe ihn abgeklebt.'; }, wahl: [
      knopf('Alles im Freien anhalten.', null, k => gib(k, { art: 'fernstopp', bahn: 'aussen' }, 'Letzte Züge laufen ein, dann steht alles draußen.')), knopf('Alles wieder freigeben.', k => (lage(k)?.gestoppt.length ?? 0) > 0, k => gib(k, { art: 'freigabe', bahn: 'alle' }, 'Freigegeben. Eine Leerfahrt, dann wieder mit Geschrei.')), { text: 'Eine bestimmte Bahn.', weiter: 'eine' }, { text: 'Danke.' }] },
    { id: 'eine', nur: true, sagt: 'Welche?', wahl: [...BAHNEN.map(n => knopf(k => `${n}: ${steht(k, n) ? 'freigeben' : 'anhalten'}`, null, k => { const s = steht(k, n); gib(k, { art: s ? 'freigabe' : 'fernstopp', bahn: n }, s ? `${n} darf wieder.` : `${n} hält. Die Station weiß Bescheid, die Schlange noch nicht.`); })), { text: 'Doch nicht.' }] }] },
  eingaenge: { name: 'Eingangsplatz', tut: ['zählt Menschen', 'zählt nichts und schreibt es auf'], rede: [
    { id: 'start', sagt: k => { const L = lage(k), n = L?.tore.filter(t => t.zu).length; return `${zahl(L?.technik.zaehlung.gesamt ?? 0)} Gäste im Park. ${n ? `${n === 1 ? 'Ein Tor ist' : `${n} Tore sind`} zu.` : 'Alle sechs Sektortore stehen offen.'} In acht Sekunden sind sie zu. Die Fluchttüren darin gehen immer auf.`; }, wahl: [
      ...PARK.sicherheit.sektortore.map((t, i) => knopf(k => `${lage(k)?.tore[i].name.replace(' – ', ' und ')}: ${lage(k)?.tore[i].zu ? 'auf' : 'zu'}`, null, k => { const zu = !lage(k)?.tore[i].zu; gib(k, { art: 'tor', tor: i, zu }, zu ? 'Geht zu. Acht Sekunden. Davor stehen gleich zwei von uns und viele Fragen.' : 'Geht auf.'); })),
      knopf('Alle Tore auf.', k => lage(k)?.tore.some(t => t.zu), k => gib(k, { art: 'tor', tor: 'alle', zu: false }, 'Alle auf.')), { text: 'Danke.' }] }] },
};
const an = (ort, platz, was, i) => ({ ort, platz, was, ...(i != null && { i }) });
const schicht = (id, def, tags, tagsueber, nachts) => [ // Ablösung um 6 und um 18 Uhr: Der Platz ist nie leer
  { ...def, id: `sicherheit-${id}`, tag: [{ von: '05:30', weg: true }, { von: '06:00', ...tags, tut: tagsueber }, { von: '18:00', weg: true }] }, { ...def, id: `sicherheit-${id}-nacht`, nachts: true, tag: [{ von: '05:30', ...tags, tut: nachts }, { von: '06:00', weg: true }, { von: '18:00', ...tags, tut: nachts }] }];
const pult = Object.entries(PULT).flatMap(([was, p]) => schicht(`pult-${was}`, { name: p.name, ohneMerk: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.dienst, hut: '' }, rede: p.rede }, an(Z, 'personal', was), ...p.tut));

// ---------- Bereitschaft: 4 + 3 + 3, dazu Sanitäter und die Pilotin ----------
const raumTeams = n => k => lage(k)?.teams.filter(t => t.id.startsWith(`b${n}`)) ?? [];
const ANDERS = ['Karte, Kaffee, Kart. In der Reihenfolge, die der Funk erlaubt.', 'Wir tragen Zivil, damit keiner merkt, dass etwas ist. Merkt doch einer, dass etwas ist, tragen wir trotzdem Zivil.', 'In sechzig Sekunden sind wir überall im Park. Vierundvierzig, wenn keiner im Gang steht.', 'Das Kart schafft fünfundvierzig. An den Türen fahren wir Schritt. Dahinter stehen immer Kinder.'];
const TRUPP = [['Herr Franke', 'Frau Arslan', 'Herr Wieck', 'Frau Weiß'], ['Herr Mertens', 'Frau Köster', 'Herr Bui'], ['Frau Rosin', 'Herr Eckert', 'Frau Dorn']];
const bereit = [1, 2, 3].flatMap(n => Array.from({ length: n === 1 ? 4 : 3 }, (_, i) => ({ id: `sicherheit-raum${n}-${i}`, name: TRUPP[n - 1][i], ohneMerk: true, nachts: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.bereit, hemd: ['#4A5568', '#6B5B4B', '#3F6B5C', '#7A4B4B'][i] },
  tag: [{ von: '05:30', ort: `park-gaenge.bereitschaft-${n}`, platz: 'personal', i, tut: ['prüft das Kart', 'liest Karten, legt keine', 'schnürt die Schuhe neu', 'hört Funk'][i] }, { von: '05:30', weg: true, wenn: { ereignis: i < 2 ? ['sicherheit-raeumung'] : ['sicherheit-raeumung', 'sicherheit-gedraenge'] } }],
  rede: [{ id: 'start', sagt: k => { const T = raumTeams(n)(k), fort = T.filter(t => t.ablauf || !/^Bereitschaft am Kart/.test(t.aufgabe)); return `${fort.length ? `Ein Trupp ist draußen: ${fort[0].aufgabe}.` : 'Beide Karts geladen, beide Trupps da.'} ${ANDERS[(n + i) % 4]}`; }, wahl: [{ text: 'Was ist gerade los?', wenn: k => faelle(k).length > 0, wirkung: k => funke(k) }, { text: 'Danke, dass ihr da seid.', sagt: 'Dafür sitzen wir hier. Sitzen ist der schwere Teil.' }, { text: 'Schon gut.' }] }] })));
const SANI = [['park-medizin-1.anmeldung', 0, 1], ['park-medizin-1.notfall', 0, 1], ['park-medizin-2.bereitschaft', 0, 2], ['park-medizin-2.bereitschaft', 1, 2]];
const sani = SANI.map(([ort, i, n], j) => ({ id: `sicherheit-station${n}-${j % 2}`, name: NAMEN.sani, ohneMerk: true, nachts: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.sani },
  tag: (d => [{ von: '05:30', ...d }, ...(j === 1 ? [{ von: '08:50', weg: true }, { von: '18:00', ...d }] : []) /* tagsüber steht dort Hatun (belegschaft) */])({ ort, platz: 'personal', was: 'sanitaeter', i, tut: j % 2 ? 'zählt Verbandpäckchen' : 'desinfiziert, was schon sauber ist' }), rede: [{ id: 'start', sagt: k => { const f = fall(k, 'medizin'), s = lage(k)?.teams.find(t => t.id === `s${n}`); return f && s?.ablauf ? `Der Kollege ist draußen: ${f.ort.name}. ${f.text}` : ['Heute bisher: elf Blasen, ein Wespenstich im Februar, eine Splitterangst.', 'Unter drei Minuten sind wir überall. Meistens reicht dann ein Pflaster. Manchmal reicht Zuhören.', 'Achtzehn Defibrillatoren hängen im Park. Aufmachen darf sie jeder. Sie reden mit einem und sagen, was zu tun ist.', 'Wer hier liegt, bekommt eine Decke und seine Ruhe. In der Reihenfolge.'][j]; },
    wahl: [{ text: 'Wie geht es weiter?', wenn: k => !!fall(k, 'medizin'), wirkung: k => funke(k, fall(k, 'medizin').id) }, { text: 'Kennt ihr den nächsten Rettungspunkt?', sagt: 'Steht auf jedem blauen Schild. Am Telefon die Nummer sagen, dann findet der Wagen euch, auch wenn ihr euch nicht findet.' }, { text: 'Danke.' }] }] }));
const dachStrom = k => licht(k, 'park.zentrale')?.strom ?? true;
const pilotin = { id: 'sicherheit-drohnenpilotin', name: 'Drohnenpilotin', ohneMerk: true, tags: ['personal', 'sicherheit'], look: { kurz: false, ...KLEID.dienst, hemd: '#4E7A9E', brille: true }, tag: [{ von: '05:30', weg: true }, { von: '08:00', ort: 'park-zentrale-og2.drohnenstation', platz: 'personal', tut: 'schaut in den Himmel und auf einen Bildschirm, abwechselnd', als: { hand: 'handy' } }, { von: '20:30', weg: true }],
  rede: [{ id: 'start', sagt: k => (!dachStrom(k) ? 'Kein Strom, kein Start. Wer oben war, ist schon wieder da.' : fliegt(k.l) ? drohnen.stand.map(d => `Drohne ${d.nr}: ${d.fall ? `über dem Einsatz, ${d.wo}` : d.wo}.`).join(' ') : 'Beide stehen. Bei Gewitter, dichtem Schnee und Nebel bleiben sie unten. Ich eigentlich auch.'), wahl: [{ text: 'Was können die?', sagt: 'Sehen und melden. Mehr nicht. Sie halten keinen auf, sie rufen keinem etwas zu, und Gesichter erkennen sie auch nicht. Dafür sind Menschen da.' }, { text: 'Was sehen sie gerade?', sagt: k => { const m = drohnen.stand.filter(d => d.fall && d.da).map(d => [d, fall(k, d.fall)]).filter(([, f]) => f && sieht(f)).map(([d, f]) => `Drohne ${d.nr}, ${f.name}: ${sieht(f)}`), v = vollste(k); return m.length ? m.join(' ') : `Dächer, Tauben und ${v.n}. Da ist am meisten los.`; } }, { text: 'Danke.' }] }] };
export const besatzung = [...pult, ...bereit, ...sani, pilotin];

// ---------- Ebenen auf dem Parkplan ----------
const meter = l => l.map(o => { const [x, y] = Array.isArray(o) ? o : o.at; return [x / FELD, y / FELD]; }), S = PARK.sicherheit;
// Nur solange etwas los ist: Dann braucht man sie, sonst stehen sie auf dem Plan im Weg (test/park/rahmen.test.mjs erwartet ihn an ruhigen Tagen ohne Ebenen dieses Pakets)
export const planEbenen = (karte, k) => { const F = karte === 'park' || karte === 'out' ? faelle(k) : [], l = F.filter(f => f.ort.karte === 'park'); return !F.length ? [] : [
  ...(l.length ? [{ id: 'sicherheit-jetzt', name: 'Störfälle', farbe: '#FF5A4A', linien: [], punkte: l.map(f => [f.ort.x, f.ort.y]) }] : []),
  { id: 'sicherheit-hilfe', name: 'Defis', farbe: '#3BE08A', linien: [], punkte: meter(S.defibrillatoren) }, { id: 'sicherheit-sammel', name: 'Sammelplätze', farbe: '#F2C94C', linien: [], punkte: meter(S.sammelplaetze) }]; };
