// Ibiza-Welt, Paket „gastro“: Baukasten. Kleine Helfer, aus denen die Dateien dieses Ordners Karten, Stellen und Personal bauen.
// Nichts hier kennt ein bestimmtes Lokal. Stellen zählt der Baukasten selbst aus orte.gen.js (kern.js kennt das Verzeichnis beim Laden noch nicht).
import { gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';

export const BILD = 'ibiza-welt/gastro/';
// Zugangsregeln, die an vielen Orten gelten
export const ALARM = { wenn: { nicht: { ereignis: 'weltlauf-feueralarm' } }, sonst: 'Feueralarm. Bedient wird, wenn alle wieder da sind.' };
export const TROCKEN = wer => ({ wenn: { ohne: 'nass' }, sonst: 'So tropfnass kommst du hier nicht rein.', ...(wer && { wer }) });
export const HOSE = (text, wer) => ({ wenn: { eins: [{ zeit: ['05:30', '18:00'] }, { traegt: { tag: 'lange-hose' } }] }, sonst: text, ...(wer && { wer }) });
export const DRAUSSEN = { wenn: { nicht: { wetter: ['regen', 'flut'] } }, sonst: 'Draußen wird bei dem Wetter nicht serviert.' };
export const NUECHTERN = text => ({ wenn: { ohne: 'voll' }, sonst: text });

// Stellen wie kern.stellen: eigene zuerst, dann die der Bereiche in der Reihenfolge der Datei
const alle = (ort, art) => [...(ORTE[ort]?.spots?.[art] || []), ...Object.values(ORTE).filter(o => o.teil === ort).flatMap(o => o.spots?.[art] || [])];
// Nummer der n-ten Stelle dieser Art, auf der im Grundbild niemand sitzt (in der Zählung des Rahmens)
export function freiNr(ort, art, n = 0, was = null) {
  const l = alle(ort, art).filter(p => was == null || p[2] === was), bel = new Set(alle(ort, 'belegt').map(p => `${p[0]},${p[1]}`));
  const frei = l.map((p, i) => i).filter(i => !bel.has(`${l[i][0]},${l[i][1]}`));
  return frei[Math.min(n, frei.length - 1)] ?? 0;
}

// Posten einer Karte: po('mojito', 'Name', 'Text', { pegel: 20 }, { g: 'g-long', wenn, sperre, euro, preis, … })
// Wer keinen eigenen Satz zum Servieren hat, bekommt einen der üblichen (Glas oder Teller)
const PROST = ['Zum Wohl.', 'Bitte sehr. Der Untersetzer bleibt hier.', 'Einmal, frisch und voll bis zum Rand.', 'Steht. Noch.', 'Auf das Buffet, das wir noch vor uns haben.', 'Prost. Auf plus 70 Prozent.'], MAHLZEIT = ['Guten Appetit.', 'Der Teller ist heiß. Das sagen sie erst jetzt.', 'Bitte sehr. Einmal für den Tisch mit dem Blick.', 'Es dampft. Du auch.', 'Lass es dir schmecken. Hildegard schaut.'];
export function po(id, name, text, wirkung, x = {}) { const { g, ...r } = x, kurz = name.replace(/^\w+: /, ''); return { id: `gastro-${id}`, name, text, ...(g && { bild: BILD + g }), sagt: (g?.[0] === 'e' ? MAHLZEIT : PROST).map(t => `${kurz}. ${t}`), wirkung, ...r }; }
// Alkohol zählt als Drink des Tages; wer voll ist, bekommt keinen mehr
const VOLL = 'Für dich nur noch Wasser. Sagt die Theke. Freundlich. Zweimal.';
export const trank = p => (p.wirkung && typeof p.wirkung === 'object' && !Array.isArray(p.wirkung) && p.wirkung.pegel >= 10
  ? { ...p, wirkung: { ...p.wirkung, zaehle: 'gastro-drink' }, wenn: p.wenn ? { alle: [p.wenn, { ohne: 'voll' }] } : { ohne: 'voll' }, sperre: p.sperre || VOLL } : p);

// Dieselben Posten an mehreren Ausschänken eines Lokals (Theke, Tische, Terrasse): je Ausschank eine Karte an ihrem Ort und eine Stelle
// (oder an jedem Tisch eine). an: [{ k: 'tisch', ort, platz: 'theke' | 'tisch' | null (Mitte des Orts), jede, n, name, zeichen, sitz, bringt, text }]
export function ausschank(id, basis, posten, an) {
  const karten = {}, punkte = [];
  for (const a of an) {
    const kid = `gastro-${id}${a.k ? `-${a.k}` : ''}`, sitz = a.sitz === undefined ? (a.platz === 'theke' ? 'theke' : a.platz ? 'sitz' : null) : a.sitz;
    karten[kid] = { ...basis, ort: a.ort, ...(sitz && { platz: sitz }), ...(a.bringt && { bringt: a.bringt }), ...(a.text && { text: a.text }), posten };
    if (a.ohnePunkt) continue;
    punkte.push({ id: `${kid}-p`, ort: a.ort, ...(a.platz && { platz: a.platz }), ...(a.was && { was: a.was }), ...(a.jede ? { jede: true, klein: true } : a.platz ? { i: a.i ?? freiNr(a.ort, a.platz, a.n ?? 1, a.was) } : {}),
      name: a.name || basis.name, zeichen: a.zeichen || (a.platz === 'theke' ? 'glas' : 'teller'), ...(a.wenn && { wenn: a.wenn }), tun: { karte: kid } });
  }
  return { karten, punkte };
}

// Wer hinter der Theke steht: eine Figur mit Schicht, eigenem Ton und denselben Reaktionen auf den Zustand der Gruppe
const NAH = [
  { wenn: { zustand: 'voll' }, r: 3, sagt: 'Wasser? Ich frag nur. Wasser.', einmal: 'besuch' },
  { wenn: { zustand: 'gastro-bierdusche' }, r: 3, sagt: 'Tor gefallen, was?', einmal: 'tag' },
  { wenn: { traegt: 'gastro-leihhose' }, r: 3, sagt: 'Schicke Hose. Leihgabe?', einmal: 'tag' },
  { wenn: { zustand: 'gastro-eimertraeger' }, r: 3, sagt: 'Den Eimer füll ich nicht nach. Hausregel.', einmal: 'tag' },
  { wenn: { ruf: { personal: 8 } }, r: 3, sagt: 'Das Übliche?', einmal: 'tag' },
  { wenn: { zustand: 'sonnenbrand' }, r: 3, sagt: 'Du leuchtest. Ich mach was Kaltes.', einmal: 'tag' },
];
const TRINKGELD = { text: 'Trinkgeld über den Tresen schieben (200 Sats)', kostet: { sats: 200 }, pleite: 'Dafür reicht es gerade nicht.', zeige: 'immer',
  wirkung: { ruf: { personal: 2 }, zaehle: 'trinkgeld', merke: { tip: '+1' }, laune: 2 }, sagt: ['Das merkt man sich hier.', 'Danke. Ab jetzt kenne ich dein Gesicht.', 'Sehr freundlich. Die nächste Runde kommt schneller.'] };
// wirt('bossa', 'Name', look, { ort, platz, was }, ['10:00', '18:30'], { karte, haus: [Sprüche], tipp: [Empfehlungen], nah, wahl, rede, schoen, regen, flag, plausch, tags })
export function wirt(id, name, look, stand, [von, bis], x = {}) {
  const da = { von, ...stand, tut: 'steht hinter der Theke' };
  return { id: `gastro-${id}`, name, zeigName: true, tags: ['personal', 'barkeeper', ...(x.tags || [])], look: { hemd: '#28282F', ...look },
    tag: [...(x.frueh ? [{ ...da, von: '05:30' }, { von: x.frueh, weg: true }] /* frueh: steht nach der Nacht noch bis dahin am Tresen */ : [{ von: '05:30', weg: true }]), ...(x.schoen ? [{ ...da, wenn: { nicht: { wetter: ['regen', 'flut'] } } }, x.regen ? { von, ...x.regen, tut: 'hilft drinnen aus', als: { hand: 'tablett' } } : { von, weg: true }] : [da]), ...(bis === '00:30' ? [] : [{ von: bis, weg: true }])],
    nah: [...(x.nah || []), ...NAH], ...(x.plausch && { plausch: x.plausch }),
    rede: [...(x.rede || []),
      { wenn: { tut: 'hilft drinnen aus' }, sagt: 'Draußen regnet es in die Gläser. Ich helfe hier aus. Die Karte hat die Theke drüben.' },
      { wenn: { zustand: 'voll' }, einmal: 'tag', sagt: 'Ein großes Wasser. Geht aufs Haus. Und dann ist für heute gut.', wirkung: { pegel: -8, kater: -4, zaehle: 'gastro-wasser', dauert: 10 } },
      ...(x.flag ? [{ wenn: { flag: x.flag }, einmal: 'tag', sagt: 'Die ganze Karte hast du durch. Der erste heute geht aufs Haus. Ungefragt.', wirkung: { pegel: 9, laune: 6, dauert: 10 } }] : []),
      { sagt: x.haus, wahl: [{ text: 'Die Karte, bitte.', tun: { karte: x.karte } }, ...(x.wahl || []), { text: 'Was empfiehlst du?', sagt: x.tipp }, TRINKGELD, { text: 'Nichts, danke.' }] }] };
}
// Bedienung am Tisch: eine kleine Gruppe mit Runde durch die Bereiche des Lokals (Tag „kellner“: bringt Bestellungen, sagt Zugangsregeln)
export function service(id, name, orte, zeiten, x = {}) {
  const frei = x.ruhetag ? { nicht: { tag: x.ruhetag } } : null, drin = x.schoen ? { nicht: { wetter: ['regen', 'flut'] } } : null, wenn = frei && drin ? { alle: [frei, drin] } : frei || drin;
  return { id: `gastro-kellner-${id}`, name, n: x.n || 2, versatz: 4, tags: ['personal', 'kellner', `kellner-${id}`], look: { hemd: x.hemd || '#28282F', hose: '#28282F', hand: 'tablett' },
    tag: [{ von: '05:30', weg: true }, ...zeiten.flatMap(([a, b]) => [{ von: a, runde: orte, takt: x.takt || 12, tut: 'bedient', ...(wenn && { wenn }) }, ...(wenn ? [{ von: a, weg: true }] : []), ...(b === '00:30' ? [] : [{ von: b, weg: true }])])],
    ...(x.nah && { nah: x.nah }), ...(x.plausch && { plausch: x.plausch }),
    rede: [{ wenn: { zustand: 'nass' }, sagt: 'Sie tropfen. Auf den Teppich. Der Teppich ist älter als ich.' }, ...(x.rede || []), { sagt: x.sagt || ['Kommt sofort.', 'Einen Moment, ich bin gleich bei Ihnen.'] }] };
}

// Teile eines Pakets zusammensetzen: Listen hängen aneinander, Orte mischen ihre Regeln, alles andere darf es nur einmal geben
export function mische(...teile) {
  const out = {};
  for (const t of teile) for (const [k, v] of Object.entries(t)) {
    if (Array.isArray(v)) (out[k] ||= []).push(...v);
    else if (k === 'orte') { out.orte ||= {}; for (const [o, r] of Object.entries(v)) { const alt = out.orte[o]; out.orte[o] = alt ? { ...alt, ...r, zugang: [...(alt.zugang || []), ...(r.zugang || [])], klang: [...(alt.klang || []), ...(r.klang || [])] } : r; } }
    else { out[k] ||= {}; for (const [id, x] of Object.entries(v)) { if (out[k][id]) throw new Error(`gastro: ${k} ${id} doppelt`); out[k][id] = x; } }
  }
  return out;
}

// Ein ganzes Lokal: Karte an allen Ausschänken, Regeln am Ort, Wirt, Belohnung für die ganze Karte (abschluss: wertet index.js jede Urlaubsminute aus)
export function lokal(id, { karte, posten, an, orte = {}, runde, ...rest }) {
  const { karten, punkte } = ausschank(id, { ai: true, warte: 1.3, ruf: 'personal', art: 'bar', sammlung: 'gastro-cocktails', ...karte }, posten.map(trank), an);
  return mische({ karten, punkte, orte, ...(runde && { abschluss: [{ karte: Object.keys(karten)[0], flag: `gastro-karte-${id}`, wirkung: { flag: { [`gastro-karte-${id}`]: true }, sammle: { 'gastro-hausrunde': `gastro-runde-${id}` }, effekt: { art: 'steigt', was: 'stern', gruppe: true, n: 8 }, ton: 'levelup', ...runde } }] }) }, rest);
}
// Stempel im Buffet-Pass
export const stempel = id => ({ sammle: { 'gastro-buffet': `gastro-pass-${id}` } });
// Ein Fernseher zum Hinsehen: erst sagt das Programm, was läuft (einmal am Tag hebt das die Laune), dann die Auswahl
export const schauRede = (programm, wahl) => [{ sagt: k => { const t = programm.find(e => gilt(e.wenn, k)).text; return typeof t === 'function' ? t(k) : t; }, wirkung: [{ wenn: { einmal: 'gastro-hingesehen' }, wirkung: { einmal: 'gastro-hingesehen', laune: 2 } }], wahl: [...wahl, { text: 'Weitergehen' }] }];
