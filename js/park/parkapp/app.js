// Park-Welt, Paket „parkapp“: die App selbst als Blatt der Welt (kern.js blaetter). baue rechnet je Seite ein Modell aus reinen Daten, html zeichnet es, tu führt aus,
// was man antippt. Seiten: start, zeiten, bahn, tickets, essen, lokal, tisch, schatz, fotos, foto, chat, zettel. Dazu die Blätter der Infokarte und der Kamerafahrt.
import { wirke } from '../../ibiza/kern.js';
import { BAHNEN, bahn, bahnLage, LOKALE, lokal, lokalLage, speisen, WELTEN, FENSTER, st, sim, jetzt, uhr, und, euro, sag, hatKarte, gibKarte, anschreiben, parkname, parkzeiten } from './daten.js';
import * as V from '../kueche/vor.js';
import * as Z from '../kueche/zettel.js';
import * as F from './fenster.js';
import * as E from './essen.js';
import * as S from './schatz.js';
import * as C from './chat.js';
import * as P from './fotos.js';
import { maleFoto } from '../bahnen/foto.js';
import * as FL from './flug.js';
import * as H from './haus.js';
import { zeichen, code } from './zeichen.js';

const zahl = n => (+n || 0).toLocaleString('de-DE'), in_ = (k, um) => { const d = um - jetzt(k); return d <= 0 ? 'jetzt' : d < 60 ? `in ${d} Min.` : `in ${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')} Std.`; };

// ---------- Modelle ----------
const meinTisch = k => { const T = V.tisch(k), l = T && !T.da && !T.weg && lokal(T.l); return l ? { ...T, name: l.name, ort: l.tischOrt || l.theke } : null; };
// Alles, was als Nächstes ansteht, das Früheste zuerst: { art, um, name, text, ort }
function naechstes(k) {
  const s = st(k), m = jetzt(k), T = meinTisch(k);
  return [
    ...s.fenster.map(f => { const b = bahn(f.bahn); return { art: 'zeiten', um: f.um, name: b.name, wann: in_(k, f.um), text: f.zu ? 'Steht gerade. Euer Zeitfenster rückt mit.' : m >= f.um ? `Offen bis ${uhr(f.um + FENSTER)} Uhr, App-Einlass in der Station` : `Zeitfenster ${uhr(f.um)} bis ${uhr(f.um + FENSTER)} Uhr`, ort: b.einlass, da: m >= f.um && !f.zu, weg: `f${f.nr}` }; }),
    ...V.laufend(k).filter(b => lokal(b.l)).map(b => { const l = lokal(b.l); return { art: 'essen', um: b.um, name: l.name, wann: b.da ? 'fertig' : in_(k, b.um), text: V.heisst(b), ort: l.holt, da: b.da }; }),
    ...(T ? [{ art: 'tische', um: T.um, name: T.name, wann: in_(k, T.um), text: `Tisch für ${T.n}, ${uhr(T.um)} Uhr, am Empfang melden`, ort: T.ort, da: V.amTisch(k), weg: 't' }] : []),
    ...(S.stufe(k) === 8 ? [{ art: 'schatz', um: 2000, name: 'Schatz am Leuchtturm', wann: '', text: 'Alle sieben Siegel gefunden. Tjark wartet mit der Kiste.', ort: S.KISTE, da: true }] : []),
  ].sort((a, b) => a.um - b.um);
}
const gedraenge = k => (sim(k, 'gaeste')?.abschnitte ?? []).filter(a => a.ampel === 'rot' || a.ampel === 'gelb').sort((a, b) => (b.ampel === 'rot') - (a.ampel === 'rot') || b.dichte - a.dichte).slice(0, 2).map(a => ({ name: a.name, rot: a.ampel === 'rot' }));
const zeilen = k => BAHNEN.map(b => ({ id: b.id, name: b.name, welt: b.welt, ...bahnLage(k, b), um: st(k).fenster.find(f => f.bahn === b.id)?.um ?? null }));
// Was die Kasse noch hat (Rechenkern „leitung“: plaetze, verkauft), abzüglich der eigenen Karte. Ist für heute Schluss, verkauft die App für morgen
const kontingent = (k, art) => { const L = sim(k, 'leitung'), q = L?.kontingent?.[art], c = st(k).karte, frei = q ? Math.max(0, q.plaetze - q.verkauft - (c?.tag === k.l.tag && c.art === art ? 1 : 0)) : null; return { euro: L?.preise?.[art] ?? { premium: 45, vip: 200 }[art], frei, morgen: frei === 0 || jetzt(k) >= parkzeiten(k)[1] }; };
const SEITEN = {
  start: k => {
    const s = st(k), [auf, zu] = parkzeiten(k), m = jetzt(k), G = sim(k, 'gaeste'), z = zeilen(k).filter(q => q.offen && q.min != null).sort((a, b) => a.min - b.min);
    return { titel: parkname(k), offen: m >= auf && m < zu, bis: uhr(zu), ab: uhr(auf), gaeste: G?.imPark ?? G?.personen ?? null, dran: naechstes(k), voll: gedraenge(k), tipp: m >= auf && m < zu ? z[0] ?? null : null, karte: s.karte?.tag === k.l.tag ? s.karte.art : '', neu: s.neu, fotos: P.alle(k).length, siegel: S.stufe(k), zettel: Z.summe(k) };
  },
  zeiten: (k, x) => { const l = zeilen(k); return { titel: 'Wartezeiten', nach: x.nach || 'welt', zeilen: x.nach === 'kurz' ? [...l].sort((a, b) => (b.offen - a.offen) || (a.min ?? 999) - (b.min ?? 999)) : l, voll: gedraenge(k) }; },
  bahn: (k, x) => { const b = bahn(x.bahn) || BAHNEN[0], s = st(k), f = s.fenster.find(q => q.bahn === b.id); return { titel: b.name, id: b.id, welt: b.welt, text: b.text, nass: !!b.nass, kam: b.kam, ort: b.einlass, ...bahnLage(k, b), fenster: f ? { nr: f.nr, um: uhr(f.um), bis: uhr(f.um + FENSTER), wann: in_(k, f.um) } : null, slots: f ? [] : F.plaetze(k, b).map(um => ({ um, zeit: uhr(um) })), voll: s.fenster.length >= F.hoechstens(k), hoechstens: F.hoechstens(k), fragt: x.sagt || '' }; },
  tickets: (k, x) => ({ titel: 'Tickets', park: parkname(k), wer: k.alle.length, code: `${k.l.tag}-${parkname(k)}-eigentuemer`, karte: st(k).karte?.tag === k.l.tag ? st(k).karte.art : '', vor: st(k).vor, premium: kontingent(k, 'premium'), vip: kontingent(k, 'vip'), preise: Object.entries({ erwachsene: 'Erwachsene', kinder: 'Kinder von 3 bis 11, darunter frei', familie: 'Familie', jahreskarte: 'Jahreskarte', parken: 'Parken' }).map(([id, n]) => [n, sim(k, 'leitung')?.preise?.[id]]).filter(q => q[1] != null), sagt: x.sagt || '' }),
  essen: k => ({ titel: 'Essen', lokale: LOKALE.map(l => ({ id: l.id, name: l.name, welt: l.welt, ...lokalLage(k, l) })).map(l => ({ ...l, wann: l.zeiten.map(([a, b]) => `${uhr(a)} bis ${uhr(b)}`).join(', ') })).sort((a, b) => b.offen - a.offen || b.heute - a.heute), dran: naechstes(k).filter(q => q.art === 'essen' || q.art === 'tische') }),
  lokal: (k, x) => {
    const l = lokal(x.lokal) || LOKALE[1], korb = x.korb || {}, A = l.holt ? V.abholzeiten(k, l) : [], q = lokalLage(k, l), S_ = speisen(k, l), um = A.includes(x.um) ? x.um : A[0] ?? 0;
    return { titel: l.name, id: l.id, welt: l.welt, ort: l.ort, offen: q.offen, grund: q.grund, frei: q.frei, tisch: !!l.tisch, holt: !!l.holt, wann: und(q.zeiten.map(([a, b]) => `${uhr(a)} bis ${uhr(b)}`)), nurVeg: !!x.veg, posten: S_.filter(p => !x.veg || p.veg).map(p => ({ id: p.id, name: p.name, euro: p.euro, text: p.text, veg: p.veg, drin: p.drin, aus: p.aus, n: korb[p.id] || 0 })), zeiten: A.map(t => ({ um: t, zeit: uhr(t), an: t === um })), summe: S_.reduce((n, p) => n + p.euro * (korb[p.id] || 0), 0), sagt: x.sagt || '' };
  },
  tisch: (k, x) => { const l = lokal(x.lokal)?.tisch ? lokal(x.lokal) : E.TISCHE[0], T = meinTisch(k), n = x.n || Math.max(2, k.alle.length); return { titel: 'Tisch reservieren', id: l.id, name: l.name, welt: l.welt, text: l.text, schick: !!l.schick, n, lokale: E.TISCHE.map(q => ({ id: q.id, name: q.name, an: q === l })), zeiten: V.tischzeiten(k, l).map(t => ({ ...t, zeit: uhr(t.um) })), mein: T ? { name: T.name, um: uhr(T.um), n: T.n } : null, premium: hatKarte(k, 'premium'), sagt: x.sagt || '' }; },
  schatz: (k, x) => { const n = S.stufe(k), q = S.SIEGEL[n - 1]; return { titel: 'Schatzsuche', n, raetsel: q?.raetsel || '', tipps: q ? q.tipps.slice(0, x.stufe === n ? x.tipps || 0 : 0) : [], mehr: !!q && (x.stufe === n ? x.tipps || 0 : 0) < 2, warm: q ? S.waerme(k) : null, siegel: S.SIEGEL.map((z, i) => ({ da: n > i + 1, name: z.name })) }; },
  fotos: k => ({ titel: 'Onride-Fotos', fotos: P.alle(k).map(f => ({ ...f, zeit: uhr(f.bild.min), heute: f.bild.tag === k.l.tag })) }),
  foto: (k, x) => { const l = P.alle(k), f = l.find(q => q.x === x.bahn) || l[0]; return { titel: 'Onride-Foto', foto: f ? { ...f, zeit: uhr(f.bild.min), von: f.bild.fotos.length, chat: P.geteilt(k, f), spruch: P.spruch(f) } : null }; },
  chat: k => { st(k).neu = 0; return { titel: 'Familienchat', unten: true, posts: st(k).chat.slice(-24).map(c => ({ nr: c.nr, wer: c.wer, name: C.NAME[c.wer], text: c.text, zeit: uhr(c.min), alt: c.tag !== k.l.tag, foto: c.foto, wahl: C.antworten(k, c) })) }; },
  zettel: k => { const H = Z.heute(k), g = H.tage.at(-1); return { titel: 'Eigentümerzettel', posten: H.posten.map(p => ({ was: `${p.z > 1 ? `${p.z} × ` : ''}${p.n}`, wo: p.w, um: uhr(p.m), euro: p.e * p.z })), rest: H.rest || 0, summe: Z.summe(k), gestern: g?.tag === k.l.tag - 1 ? euro(g.summe) : '' }; },
};
const zurueck = { bahn: 'zeiten', lokal: 'essen', tisch: 'essen', foto: 'fotos' };
export const baue = (k, x) => { const seite = SEITEN[x.seite] ? x.seite : 'start'; return { seite, zeit: uhr(jetzt(k)), ...SEITEN[seite](k, x) }; };

// ---------- Was die Knöpfe tun: tu(k, was, wert, x) → neues x | null (Blatt zu) ----------
const gehHin = (k, ort) => { wirke({ reise: ort }, k); return null; };
const TU = {
  seite: (k, w, x) => ({ ...(w === 'zeiten' && { nach: x.nach }), seite: w }),
  nach: (k, w, x) => ({ ...x, nach: w }),
  bahn: (k, w) => ({ seite: 'bahn', bahn: w }), lokal: (k, w) => ({ seite: 'lokal', lokal: w }), tisch: (k, w, x) => ({ seite: 'tisch', lokal: w, n: x.n }), foto: (k, w) => ({ seite: 'foto', bahn: w }),
  kamera: (k, w, x) => { const f = P.alle(k).find(q => q.x === w); if (f?.bild.fotos.length > 1) f.bild.wahl = 1 - f.bild.wahl; return x; }, pass: (k, w, x) => { wirke({ tun: { album: 'bahnen-pass' } }, k); return x; },
  weg: (k, w) => { wirke({ flag: { 'ziel-ort': w } }, k); sag(k, 'Die goldene Spur zeigt den Weg.'); return null; }, hin: gehHin,
  fenster: (k, w, x) => ({ ...x, sagt: F.buche(k, x.bahn, +w) }), storno: (k, w, x) => { if (w === 't') V.absagen(k); else F.storniere(k, +w.replace('f', '')); return { ...x, sagt: '' }; },
  kaufe: (k, v, x) => { // „vip“ = für heute, „vip:morgen“ = für morgen; nie das eine, wenn das andere auf dem Knopf stand
    const [w, morgen] = v.split(':'), q = kontingent(k, w), s = st(k); if (!['premium', 'vip'].includes(w) || hatKarte(k, w)) return x;
    if (q.morgen && !morgen) return { ...x, sagt: 'Gerade ist die letzte Karte für heute weg. Für morgen gibt es noch welche.' };
    if (morgen && s.vor) return { ...x, sagt: `Für morgen habt ihr schon ${s.vor === 'vip' ? 'VIP' : 'Premium'}.` };
    if (morgen) s.vor = w; else gibKarte(k, w);
    anschreiben(k, w === 'vip' ? 'VIP, ein Tag' : 'Premium Day', q.euro); wirke({ zaehle: `parkapp-${w}`, tagebuch: w === 'vip' ? 'VIP für einen Tag. Im eigenen Park.' : 'Premium Day gebucht.' }, k); C.schreibt(k, 'premium');
    return { ...x, sagt: morgen ? `${w === 'vip' ? 'VIP' : 'Premium'} ist für morgen gebucht und gilt, sobald der Tag anfängt.` : w === 'vip' ? 'VIP gilt den ganzen Tag. Eure Begleitung wartet am Verteilerplatz, gleich hinter dem Stahltor.' : 'Premium gilt den ganzen Tag: kurze Zeitfenster überall, Lounge am Kesselplatz, Vorrang bei Tischen.' };
  },
  plus: (k, w, x) => { const korb = { ...x.korb }; korb[w] = Math.min(9, (korb[w] || 0) + 1); return { ...x, korb, sagt: '' }; }, minus: (k, w, x) => { const korb = { ...x.korb }; if (korb[w] > 1) korb[w]--; else delete korb[w]; return { ...x, korb, sagt: '' }; },
  um: (k, w, x) => ({ ...x, um: +w }), veg: (k, w, x) => ({ ...x, veg: !x.veg }),
  bestelle: (k, w, x) => { const b = E.bestelle(k, x.lokal, x.korb, x.um || V.abholzeiten(k, lokal(x.lokal))[0]); return b.ok ? { seite: 'lokal', lokal: x.lokal, sagt: b.text } : { ...x, sagt: b.text }; },
  leute: (k, w, x) => ({ ...x, n: Math.max(1, Math.min(6, +w)) }), reserviere: (k, w, x) => ({ ...x, sagt: V.reserviere(k, lokal(x.lokal)?.tisch ? lokal(x.lokal) : E.TISCHE[0], +w, x.n || Math.max(2, k.alle.length)) }),
  schatzweg: (k, w) => (S.start(k), { seite: 'schatz' }), tipp: (k, w, x) => ({ seite: 'schatz', stufe: S.stufe(k), tipps: x.stufe === S.stufe(k) ? (x.tipps || 0) + 1 : 1 }),
  schicke: (k, w) => { const f = P.alle(k).find(q => q.x === w); if (f && !P.geteilt(k, f)) { C.post(k, 'ich', `Schaut mal: ${f.name}.`, { foto: { x: f.x, bild: structuredClone(f.bild) } }); C.schreibt(k, 'foto', { bahn: f.name }); wirke({ laune: 2, zaehle: 'parkapp-foto-geteilt' }, k); } return { seite: 'chat' }; },
  antwort: (k, w, x) => { const [nr, i] = w.split(':'); C.antworte(k, +nr, +i); return x; },
  flug: (k, w, x) => { const grund = FL.start(k); if (grund) { sag(k, grund); return x; } return { ...x }; }, flugaus: k => { FL.ende(k); return null; },
};
export const tu = (k, was, wert, x) => (Object.hasOwn(TU, was) ? TU[was](k, wert ?? '', x) : x);

// ---------- Bild ----------
const kn = (esc, was, wert, text, cls = '') => `<button data-a="eigen" data-id="${was}" data-w="${esc(String(wert ?? ''))}"${cls ? ` class="${cls}"` : ''}>${text}</button>`;
const farbe = w => WELTEN[w]?.[1] || '#5A5A62';
const ampel = q => (!q.offen ? 'zu' : q.min == null ? '' : q.min <= 10 ? 'kurz' : q.min <= 25 ? 'mittel' : 'lang');
const minuten = q => (!q.offen ? 'zu' : q.min == null ? '–' : `<b>${q.min}</b> Min.`);
const hinweis = (esc, t) => (t ? `<p class="pw-parkapp-sagt" role="status">${esc(t)}</p>` : '');
const dranListe = (l, esc, leer) => (l.length ? `<ul class="pw-parkapp-dran">${l.map(q => `<li class="${q.da ? 'da' : ''}">${zeichen(q.art)}<span><b>${esc(q.name)}</b><small>${esc(q.text)}</small></span><em>${esc(q.wann)}</em>${kn(esc, 'weg', q.ort, 'Weg')}</li>`).join('')}</ul>` : leer);
const HTML = {
  start: (b, { esc, fmt }) => `
    <div class="pw-parkapp-lage ${b.offen ? 'offen' : 'zu'}"><b>${b.offen ? `Geöffnet bis ${b.bis} Uhr` : `Geschlossen, ab ${b.ab} Uhr offen`}</b>${b.gaeste != null ? `<span>${fmt(b.gaeste)} Gäste im Park</span>` : ''}${b.karte ? `<i>${b.karte === 'vip' ? 'VIP' : 'Premium'}</i>` : ''}</div>
    <h4>Als Nächstes</h4>${dranListe(b.dran, esc, b.tipp ? `<div class="pw-parkapp-tipp"><span><b>${esc(b.tipp.name)}</b><small>Kürzeste Schlange im Park: ${b.tipp.min} ${b.tipp.min === 1 ? 'Minute' : 'Minuten'}</small></span>${kn(esc, 'bahn', b.tipp.id, 'Ansehen', 'gold')}</div>` : `<p class="iw-text">Nichts geplant. ${b.offen ? 'Der Park ist groß genug.' : 'Essen und Tische für später gehen trotzdem.'}</p>`)}
    ${b.voll.map(v => `<p class="pw-parkapp-voll ${v.rot ? 'rot' : ''}">${esc(v.name)}: ${v.rot ? 'sehr voll. Das Personal leitet um.' : 'gerade eng. Nebenan ist mehr Platz.'}</p>`).join('')}
    <div class="pw-parkapp-kacheln">${[['zeiten', 'Wartezeiten'], ['plan', 'Plan'], ['tickets', 'Tickets'], ['essen', 'Essen'], ['tisch', 'Tische', 'tische'], ['schatz', 'Schatzsuche', 'schatz', b.siegel > 0 && b.siegel < 9 ? `${Math.min(7, b.siegel - 1)}/7` : ''], ['fotos', 'Fotos', 'fotos', b.fotos || ''], ['chat', 'Familie', 'chat', b.neu || '', 'neu'], ['flug', 'Kamerafahrt'], ['zettel', 'Zettel', 'rechnung', b.zettel ? euro(b.zettel) : '']]
    .map(([id, n, z = id, zahl_ = '', cls = '']) => (id === 'plan' ? `<button data-a="plan">${zeichen(z)}<span>${n}</span></button>` : kn(esc, id === 'flug' ? 'flug' : 'seite', id, `${zeichen(z)}<span>${n}</span>${zahl_ ? `<i class="${cls}">${zahl_}</i>` : ''}`))).join('')}</div>`,
  zeiten: (b, { esc }) => { let w = ''; return `<div class="pw-parkapp-reiter">${kn(esc, 'nach', 'welt', 'Nach Welt', b.nach === 'welt' ? 'gold' : '')}${kn(esc, 'nach', 'kurz', 'Kürzeste zuerst', b.nach === 'kurz' ? 'gold' : '')}</div>
    <ul class="pw-parkapp-zeilen">${b.zeilen.map(q => { const h = b.nach === 'welt' && q.welt !== w ? `<li class="welt" style="--f:${farbe(q.welt)}">${esc(WELTEN[q.welt][0])}</li>` : ''; w = q.welt; return `${h}<li style="--f:${farbe(q.welt)}">${kn(esc, 'bahn', q.id, `<span><b>${esc(q.name)}</b><small>${q.um != null ? `Euer Zeitfenster: ${uhr(q.um)} Uhr` : esc(q.offen ? (q.app ? `${zahl(q.app)} Gäste mit Zeitfenster` : 'Ohne Anmeldung') : q.grund)}</small></span><em class="${ampel(q)}">${minuten(q)}</em>`)}</li>`; }).join('')}</ul>`; },
  bahn: (b, { esc }) => `<div class="pw-parkapp-streif" style="--f:${farbe(b.welt)}">${esc(WELTEN[b.welt][0])}</div><p class="iw-text">${esc(b.text)}</p>
    <div class="pw-parkapp-werte"><span class="${ampel(b)}"><small>Schlange</small>${minuten(b)}</span><span><small>Größe</small><b>${esc(b.groesse ? `ab ${b.groesse}` : 'für alle')}</b></span><span><small>${b.nass ? 'Nass?' : 'Kameras'}</small><b>${b.nass ? 'Ja' : b.kam || 'keine'}</b></span></div>
    ${b.offen ? '' : `<p class="pw-parkapp-voll">${esc(b.grund)}</p>`}${hinweis(esc, b.fragt)}
    ${b.fenster ? `<div class="pw-parkapp-tipp da"><span><b>Euer Zeitfenster: ${b.fenster.um} Uhr</b><small>${esc(b.fenster.wann)}, offen bis ${b.fenster.bis} Uhr. Beim App-Einlass in der Station melden.</small></span>${kn(esc, 'storno', `f${b.fenster.nr}`, 'Abgeben')}</div>`
    : `<h4>Zeitfenster buchen</h4><p class="iw-text">Kostet nichts. ${b.voll ? `Mehr als ${b.hoechstens} zugleich gehen nicht, gebt erst eins ab.` : b.slots.length ? 'Ihr geht an der Schlange vorbei.' : 'Für heute ist keins mehr frei.'}</p>${b.voll ? '' : `<div class="pw-parkapp-slots">${b.slots.map(q => kn(esc, 'fenster', q.um, q.zeit)).join('')}</div>`}`}
    <div class="iw-fuss">${kn(esc, 'hin', b.ort, 'Hinlaufen', 'primary')}${kn(esc, 'weg', b.ort, 'Weg zeigen')}</div>`,
  tickets: (b, { esc }) => `<div class="pw-parkapp-karte"><div><small>${esc(b.park)}</small><b>Eigentümerkarte</b><span>${b.wer} ${b.wer === 1 ? 'Person' : 'Personen'} · alle Tage · alle Türen</span></div>${code(b.code)}</div>${hinweis(esc, b.sagt)}
    ${[['premium', 'Premium Day', 'Zeitfenster in höchstens einer Viertelstunde, fünf statt drei zugleich, Premium-Lounge, Vorrang bei Tischen.'], ['vip', 'VIP', 'Persönliche Begleitung, Sofortzugang ohne Zeitfenster, Tour durch Servicegänge und Zentrale.']].map(([id, n, t]) => { const q = b[id], an = b.karte === id || (id === 'premium' && b.karte === 'vip'); return `<div class="pw-parkapp-tipp ${an ? 'da' : ''}"><span><b>${n} · ${euro(q.euro)}</b><small>${t}${an ? '' : q.frei === 0 ? ' Für heute ausverkauft.' : q.morgen ? ' Für heute ist Schluss.' : q.frei != null ? ` Heute noch ${zahl(q.frei)} frei.` : ''}</small></span>${an ? '<em>gilt heute</em>' : b.vor === id ? '<em>ab morgen</em>' : kn(esc, 'kaufe', q.morgen ? `${id}:morgen` : id, q.morgen ? 'Für morgen' : 'Buchen', 'gold')}</div>`; }).join('')}
    ${b.preise.length ? `<h4>Was die anderen zahlen</h4><table class="pw-parkapp-preise">${b.preise.map(([n, p]) => `<tr><td>${esc(n)}</td><td>${euro(p)}</td></tr>`).join('')}</table>` : ''}`,
  essen: (b, { esc }) => `${b.dran.length ? `<h4>Unterwegs</h4>${dranListe(b.dran, esc, '')}` : ''}<p class="iw-text">Vorbestellen, zur festen Zeit am Fenster abholen. Bezahlt wird nie einzeln, alles steht auf dem Zettel.</p><ul class="pw-parkapp-zeilen">${b.lokale.map(l => `<li style="--f:${farbe(l.welt)}">${kn(esc, 'lokal', l.id, `<span><b>${esc(l.name)}</b><small>${esc(l.offen ? `Offen${l.frei != null ? `, ${zahl(l.frei)} Plätze frei` : ''}` : l.grund || l.wann)}</small></span><em class="${l.offen ? 'kurz' : 'zu'}">${l.offen ? 'offen' : l.heute ? 'später' : 'zu'}</em>`)}</li>`).join('')}</ul>`,
  lokal: (b, { esc }) => `<div class="pw-parkapp-streif" style="--f:${farbe(b.welt)}">${esc(WELTEN[b.welt][0])} · ${esc(b.offen ? `offen${b.frei != null ? `, ${zahl(b.frei)} Plätze frei` : ''}` : b.grund)}</div>${hinweis(esc, b.sagt)}
    <div class="pw-parkapp-reiter">${kn(esc, 'veg', '', 'Nur vegetarisch', b.nurVeg ? 'gold' : '')}${b.tisch ? kn(esc, 'tisch', b.id, 'Tisch reservieren') : ''}</div>
    <ul class="pw-parkapp-korb">${b.posten.map(p => `<li class="${p.aus ? 'aus' : ''}"><span><b>${esc(p.name)}${p.veg ? '<i>veg</i>' : ''}</b><small>${esc(p.aus || p.text)}</small><small class="drin">${p.drin.length ? `Enthält: ${esc(p.drin.join(', '))}` : 'Keine Allergene'}</small></span><em>${euro(p.euro)}</em><span class="zahl">${p.n ? `${kn(esc, 'minus', p.id, '−')}<b>${p.n}</b>` : ''}${p.aus || !b.zeiten.length ? '' : kn(esc, 'plus', p.id, '+')}</span></li>`).join('')}</ul>
    ${b.zeiten.length ? `<h4>Abholzeit</h4><div class="pw-parkapp-slots">${b.zeiten.map(t => kn(esc, 'um', t.um, t.zeit, t.an ? 'gold' : '')).join('')}</div>` : `<p class="pw-parkapp-voll">${b.holt ? 'Für heute nimmt die Küche nichts mehr an.' : `Hier wird nur am Platz bestellt, von ${esc(b.wann)} Uhr.`}</p>`}
    <div class="iw-fuss klebt">${b.summe && b.zeiten.length ? kn(esc, 'bestelle', '', `Bestellen · ${euro(b.summe)}`, 'primary') : `<span class="iw-text">${b.zeiten.length ? 'Mit + in den Korb legen.' : ''}</span>`}${kn(esc, 'weg', b.ort, 'Weg zeigen')}</div>`,
  tisch: (b, { esc }) => `${b.mein ? `<div class="pw-parkapp-tipp da"><span><b>${esc(b.mein.name)}, ${b.mein.um} Uhr</b><small>Tisch für ${b.mein.n}. Am Empfang melden, die App erinnert euch.</small></span>${kn(esc, 'storno', 't', 'Absagen')}</div>` : ''}${hinweis(esc, b.sagt)}
    <div class="pw-parkapp-reiter">${b.lokale.map(l => kn(esc, 'tisch', l.id, esc(l.name), l.an ? 'gold' : '')).join('')}</div><p class="iw-text">${esc(b.text)}${b.schick ? ' Wer nicht schick genug ist, bekommt am Empfang ein Leihsakko.' : ''}</p>
    <div class="pw-parkapp-anzahl"><span>Personen</span>${kn(esc, 'leute', b.n - 1, '−')}<b>${b.n}</b>${kn(esc, 'leute', b.n + 1, '+')}</div>
    <h4>Heute Abend</h4>${b.zeiten.length ? `<div class="pw-parkapp-slots">${b.zeiten.map(t => (t.voll ? `<button class="aus" disabled>${t.zeit}<small>voll</small></button>` : kn(esc, 'reserviere', t.um, t.zeit))).join('')}</div>${b.premium ? '<p class="iw-text">Premium: Für euch ist nichts voll.</p>' : ''}` : '<p class="pw-parkapp-voll">Heute ist kein Tisch mehr zu haben.</p>'}`,
  schatz: (b, { esc }) => `<div class="pw-parkapp-siegel">${b.siegel.map((q, i) => `<i class="${q.da ? 'da' : i === b.n - 1 ? 'dran' : ''}" title="${esc(q.da ? q.name : '')}">${q.da ? '' : i + 1}</i>`).join('')}</div>
    ${b.n === 0 ? `<p class="iw-text">Sieben Siegel, vier Welten, ein Schatz. Die Schatzkarte gibt es an der Information im Hafen.</p><div class="iw-fuss">${kn(esc, 'weg', 'park-info-ha.schatzsuche', 'Weg zeigen', 'primary')}${kn(esc, 'schatzweg', '', 'Gleich hier anfangen')}</div>`
    : b.n < 8 ? `<div class="pw-parkapp-raetsel"><small>Rätsel ${b.n} von 7</small><p>${esc(b.raetsel)}</p>${b.tipps.map((t, i) => `<p class="tipp"><b>Tipp ${i + 1}:</b> ${esc(t)}</p>`).join('')}</div>${b.warm ? `<div class="pw-parkapp-warm s${b.warm.stufe}"><i></i><i></i><i></i><i></i><i></i><span>${esc(b.warm.text)}</span></div>` : ''}<div class="iw-fuss">${b.mehr ? kn(esc, 'tipp', '', b.tipps.length ? 'Noch ein Tipp' : 'Einen Tipp bitte') : ''}</div><p class="iw-text">Ganz nah am Siegel glitzert es. Antippen.</p>`
    : b.n === 8 ? `<p class="iw-text"><b>Alle sieben.</b> Tjark wartet mit der Kiste im Hafen, am Fuß des Leuchtturms.</p><div class="iw-fuss">${kn(esc, 'weg', S.KISTE, 'Weg zeigen', 'primary')}</div>` : '<p class="iw-text"><b>Schatz gehoben.</b> Die Siegel liegen im Album, die Mütze in der Tasche.</p>'}`,
  fotos: (b, { esc }) => (b.fotos.length ? `<div class="pw-parkapp-fotos">${b.fotos.map(f => kn(esc, 'foto', f.x, `<canvas width="384" height="288" data-foto="${f.x}"></canvas><span><b>${esc(f.name)}</b><small>${f.heute ? `heute, ${f.zeit}` : `früher, ${f.zeit}`}</small></span>`)).join('')}</div><div class="iw-fuss">${kn(esc, 'pass', '', 'Mitfahr-Pass aufschlagen')}</div>` : `<p class="iw-text">Noch kein Foto. An jeder Bahn hängt eine Kamera, an den großen zwei. Nach der Fahrt liegt das Bild hier und klebt im Mitfahr-Pass.</p><div class="iw-fuss">${kn(esc, 'seite', 'zeiten', 'Bahn aussuchen', 'primary')}</div>`),
  foto: (b, { esc }) => (b.foto ? `<figure class="pw-parkapp-abzug"><canvas width="768" height="576" data-foto="${b.foto.x}"></canvas><figcaption><b>${esc(b.foto.name)}</b><span>${b.foto.zeit} Uhr · Kamera ${b.foto.bild.wahl + 1}${b.foto.von > 1 ? ` von ${b.foto.von}` : ''}</span></figcaption></figure><p class="iw-text">${esc(b.foto.spruch)}</p><div class="iw-fuss">${b.foto.chat ? '<span class="iw-text">Hängt schon im Familienchat.</span>' : kn(esc, 'schicke', b.foto.x, 'In den Familienchat', 'primary')}${b.foto.von > 1 ? kn(esc, 'kamera', b.foto.x, 'Andere Kamera') : ''}</div>` : '<p class="iw-text">Das Foto ist weg.</p>'),
  chat: (b, { esc }) => (b.posts.length ? `<ol class="pw-parkapp-chat">${b.posts.map(c => `<li class="${c.wer === 'ich' ? 'ich' : ''}${c.alt ? ' alt' : ''}">${c.wer === 'ich' ? '' : c.wer === 'park' ? '<i class="funk">Funk</i>' : `<img src="sprites/${esc(c.wer)}.png" alt="">`}<div><b>${esc(c.name)}</b><p>${esc(c.text)}</p>${c.foto ? `<canvas width="384" height="288" data-foto="${c.nr}"></canvas>` : ''}<small>${c.alt ? 'früher, ' : ''}${c.zeit}</small>${c.wahl.length ? `<div class="wahl">${c.wahl.map((t, i) => kn(esc, 'antwort', `${c.nr}:${i}`, esc(t), 'gold')).join('')}</div>` : ''}</div></li>`).join('')}</ol>` : '<p class="iw-text">Noch ist es still. Das hält in dieser Familie nie lange.</p>'),
  zettel: (b, { esc }) => `${b.posten.length ? `<table class="pw-parkapp-preise bon">${b.rest ? `<tr><td>Übertrag</td><td>${euro(b.rest)}</td></tr>` : ''}${b.posten.map(p => `<tr><td>${esc(p.was)}<small>${p.um} · ${esc(p.wo)}</small></td><td>${euro(p.euro)}</td></tr>`).join('')}<tr class="summe"><td>Heute zusammen</td><td>${euro(b.summe)}</td></tr></table>` : '<p class="iw-text">Heute noch leer. Ein seltener Zustand.</p>'}<p class="iw-text">Alles, was ihr esst, trinkt und bucht, steht auf einem Zettel. Bezahlt wird nie einzeln, abends gegen Viertel vor zehn bringt ihn Frau Quittek.${b.gestern ? ` Gestern waren es ${b.gestern}.` : ''}</p>`,
};
export const html = (b, H_) => `<div class="pw-parkapp" data-seite="${b.seite}"><div class="pw-parkapp-status"><span>${b.zeit}</span><span>Familie Rüther</span><i></i></div><div class="pw-parkapp-kopf">${b.seite === 'start' ? '' : kn(H_.esc, 'seite', zurueck[b.seite] || 'start', '<span aria-hidden="true">‹</span>', 'rueck').replace('<button', '<button aria-label="Zurück"')}<b>${H_.esc(b.titel)}</b><button data-a="zu" aria-label="Schließen">×</button></div><div class="pw-parkapp-innen">${HTML[b.seite](b, H_)}</div></div>`;
function male(el, b) {
  const l = b.seite === 'fotos' ? b.fotos : b.seite === 'foto' ? [b.foto].filter(Boolean) : b.seite === 'chat' ? b.posts.filter(c => c.foto).map(c => ({ id: c.nr, ...c.foto })) : [];
  for (const cv of el.querySelectorAll('canvas[data-foto]')) { const f = l.find(q => String(q.id ?? q.x) === cv.dataset.foto); if (f) maleFoto(cv, f.x, f.bild); }
  if (b.unten) queueMicrotask(() => { if (!el.dataset.chat || el.dataset.chat !== String(b.posts.at(-1)?.nr)) { el.dataset.chat = String(b.posts.at(-1)?.nr); el.scrollTop = 1e6; } }); else delete el.dataset.chat;
}

// ---------- Infokarte und Kamerafahrt ----------
const hausHtml = (b, { esc }) => `<div class="iw-kopfzeile"><b>${esc(b.name)}</b><button data-a="zu" aria-label="Schließen">×</button></div><div class="pw-parkapp-streif" style="--f:${farbe(b.welt)}">${esc(b.bereich)}${b.offen == null ? '' : ` · ${b.offen ? 'offen' : 'zu'}`}${b.hoehe ? ` · ${String(b.hoehe).replace('.', ',')} m hoch` : ''}</div>
  <p class="iw-text">${esc(b.satz)}${b.personen ? ` Gerade ${b.personen === 1 ? 'ist einer' : `sind ${zahl(b.personen)} Leute`} drin.` : ''}${b.zu ? ` ${esc(b.zu)}` : ''}</p>${b.offen === false && b.grund ? `<p class="pw-parkapp-voll">${esc(b.grund)}</p>` : ''}
  ${b.bahnen.map(q => `<div class="pw-parkapp-tipp"><em class="${ampel(q)}">${minuten(q)}</em><span><b>${esc(q.name)}</b><small>${esc(q.offen ? (q.hat != null ? `Euer Zeitfenster: ${uhr(q.hat)} Uhr` : `${q.groesse ? `Ab ${q.groesse}` : 'Für alle'}${q.app ? `, ${zahl(q.app)} mit Zeitfenster` : ''}`) : q.grund)}</small></span>${kn(esc, 'app', `bahn:${q.id}`, 'Zeitfenster')}</div>`).join('')}
  ${b.lokale.map(q => `<div class="pw-parkapp-tipp"><em class="${q.offen ? 'kurz' : 'zu'}">${q.offen ? 'offen' : 'zu'}</em><span><b>${esc(q.name)}</b><small>${esc(q.offen ? (q.frei != null ? `${zahl(q.frei)} Plätze frei` : 'Kommt rein') : q.grund)}</small></span>${kn(esc, 'app', `${q.tisch ? 'tisch' : 'lokal'}:${q.id}`, q.tisch ? 'Tisch' : 'Vorbestellen')}</div>`).join('')}
  ${b.nah ? `<p class="iw-text">Gleich nebenan:</p><div class="iw-fuss">${b.nah.map(q => kn(esc, 'haus', q.id, esc(q.name))).join('')}</div>` : `<div class="iw-fuss">${kn(esc, 'hinein', b.ort, b.enter ? 'Hineingehen' : 'Hingehen', 'primary')}${kn(esc, 'weg', b.weg, 'Weg zeigen')}</div>`}`;
// Hinein geht es immer durch die Tür dieses Hauses. Alle Toiletten sind dieselbe Karte: Erst zu diesem Häuschen, dann ist seine Tür die nächste
function hinein(k, ort) { const { enter } = H.baue(k, { ort }); wirke(enter === 'park-wc' ? [{ reise: ort }, { tun: { frei: true, wirkung: { reise: enter } } }] : { reise: enter || ort }, k); return null; }
export const BLAETTER = {
  'parkapp-app': { baue, html, tu, male },
  'parkapp-haus': { baue: H.baue, html: hausHtml, tu: (k, was, w, x) => { if (was === 'app') { const [seite, id] = w.split(':'); wirke({ blatt: { id: 'parkapp-app', seite, [seite === 'bahn' ? 'bahn' : 'lokal']: id } }, k); return x; } return was === 'haus' ? { ort: w } : was === 'hinein' ? hinein(k, w) : tu(k, was, w, x); } },
  'parkapp-flug': {
    baue: (k, x) => (x.zu ? { seite: 'ende', text: 'Das war der ganze Park. Sieht von oben fast aufgeräumt aus.' } : { seite: 'flug', text: FL.KAPITEL[x.n]?.[1](k) ?? '', n: x.n, von: FL.KAPITEL.length }),
    html: (b, { esc }) => `<p class="pw-parkapp-text" aria-live="polite">${esc(b.text)}</p>${b.seite === 'flug' ? `<div class="pw-parkapp-weit"><i style="width:${Math.round((b.n + 1) / b.von * 100)}%"></i></div>` : ''}<div class="iw-fuss">${b.seite === 'flug' ? kn(esc, 'flugaus', '', 'Beenden') : `${kn(esc, 'flug', '', 'Noch einmal')}<button data-a="zu">Schließen</button>`}</div>`,
    tu,
  },
};
