// Lichterkrieg mit den Rubberts: das System „Lichterduell“ am Spiel (Spielstand, Ereignisse, Online-Welt, Stefan). Agent B.
// Die Rechnung selbst steht in duell.js. Hier: woher die Deko kommt, wann gewertet wird, was gesendet wird, die Stromrechnung.
// tick läuft ab dem 28.11.2027 für immer: Er liest den Stand zuerst mit api.peek() und fasst api.state nur an, wenn der Spieler im
// Dezember dabei ist oder aus dem Dezember noch etwas aussteht (Ergebnis vom 23.12., Stromrechnung vom 2.1.).
import * as D from './duell.js';
import { von } from '../../kern.js';

export const ARENA = 'm12-vorgarten';
const P = 'art/jahr/m12-lichterkrieg/b/';
const fmt = n => n.toLocaleString('de-DE');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Online zählen die Zeitstempel der Nachrichten (echte Zeit, js/online.js); ohne Online-Welt die Uhr des Spiels (auch die Test-Uhr)
export const ZEIT = { echt: () => Date.now() }; // Tests stellen die echte Uhr
const uhr = api => (api.online.live ? ZEIT.echt() : +api.now());
const LEER = D.clean(null);
// Eigener Stand nur zum Lesen: legt nichts an (Spieler, die im Dezember nie da waren, behalten einen unberührten Spielstand)
export const lese = api => api.peek()?.sys || LEER;
// Das Haus, wie es jetzt steht: { live, da (Stand geladen), t, ich (eigene Kennung im Fach), F (Fach), jetzt (Stand des laufenden
// Lichtertags), offen (es darf noch aufgehängt werden) }. Wer das Haus der Online-Welt schon gesehen hat, rechnet nie mit dem lokalen.
export function sicht(api, st = lese(api)) {
  const live = api.online.live, roh = live ? api.online.fach(D.ART) : st.netz ? null : st.lokal, t = uhr(api), F = D.ladeFach(roh);
  return { live, da: !!roh, t, ich: live ? api.online.players().find(p => p.me)?.id || '' : 'ich', F, jetzt: D.stand(F, D.ltag(t)), offen: D.laeuft(t) };
}
export const namen = api => (api.online.live ? Object.fromEntries(api.online.players().map(p => [p.id, p.nickname])) : { ich: api.nickname() || 'Du' });

// ---------- Deko: nur durch Spielen, nie für Sats, nie an Ort oder Uhrzeit gebunden ----------
const dabei = api => api.z.aktiv && D.laeuft(uhr(api));
function rein(api, was) { const st = api.state; st.lager = D.plus(st.lager, was); return `+${D.zeile(was)}`; }
export const on = {
  stop(e, api) { if (dabei(api)) api.toast(`Für Hildegards Haus: ${rein(api, D.QUELLE.stop)}`, { icon: 'bag' }); },
  catch(e, api) {
    if (!dabei(api)) return;
    const st = api.state;
    st.faenge++;
    if (st.faenge % D.QUELLE.fang === 0) api.toast(`Für Hildegards Haus: ${rein(api, { rentier: 1 })}`, { icon: 'bag' });
  },
  arenaWin(e, api) { if (dabei(api)) api.toast(`Für Hildegards Haus: ${rein(api, { stern: e.arena === ARENA ? D.QUELLE.vorgarten : D.QUELLE.sieg })}`, { icon: 'bag' }); },
};

// Eigene Deko ans Haus hängen (arten = welche Sorten): eine einzige Nachricht. { ok, lichter, text | grund }
export async function haengen(api, arten = D.IDS) {
  const v = sicht(api, api.state);
  if (!v.offen) return { ok: false, grund: v.t >= D.ENDE ? 'Der Lichterkrieg ist entschieden. Es bleibt hängen, was hängt.' : 'Die Rubberts sind noch nicht eingezogen.' };
  if (!v.da) return { ok: false, grund: 'Hildegards Haus lädt noch.' };
  const m = D.cleanAkt(Object.fromEntries(arten.filter(k => D.DEKO[k]).map(k => [k, Math.min(api.state.lager[k], D.DEKO[k].max)])));
  if (!m) return { ok: false, grund: 'Du hast nichts zum Aufhängen. Deko gibt es für Fänge, Stops und Arenasiege.' };
  const minus = Object.fromEntries(Object.entries(m).map(([k, n]) => [k, -n]));
  api.state.lager = D.plus(api.state.lager, minus); // sofort raus: ein Doppeltipp hängt nicht zweimal auf
  let ok = false;
  try {
    if (v.live) ok = !!(await api.online.send(D.ART, m));
    else { D.anwenden(api.state.lokal, { id: 'ich', t: v.t, d: m }); ok = true; }
  } catch { /* nicht angekommen */ }
  const st = api.state; // nach dem Senden neu holen: der Spielstand kann inzwischen aus einem anderen Tab übernommen sein
  if (ok) st.eigen = D.plus(st.eigen, m, 99_999); else st.lager = D.plus(st.lager, m); // nicht angekommen: zurück ins eigene Lager
  api.save();
  return ok ? { ok: true, lichter: D.lichter(m), text: `Aufgehängt: ${D.zeile(m)}. Das sind ${fmt(D.lichter(m))} Lichter mehr an Hildegards Haus.` } : { ok: false, grund: 'Hildegards Haus ist gerade nicht zu erreichen.' };
}

// ---------- Szenen ----------
const kopf = (src, cls = '') => `<img class="m12b-fig ${cls}" src="${src}" alt="">`;
const satz = (wer, text) => `<p><b>${wer}:</b> ${esc(text)}</p>`;
export const auftaktHtml = () => `<div class="m12b-szene"><div class="m12b-reihe">${kopf('art/boss-mutter-rubbert.png')}${kopf('art/boss-vater-rubbert.png')}${kopf('sprites/hildegard.png', 'echt')}${kopf(`${P}deko-stefan.png`)}</div>
  ${satz('Mutter Rubbert', 'Huhu! Wir wohnen jetzt nebenan. Nur für den Dezember.')}
  ${satz('Vater Rubbert', 'Ich hab 4.000 Lämpchen dabei. Für den Anfang.')}
  ${satz('Hildegard', 'Junge, komm mal her! Bei mir war es immer am hellsten. Das bleibt so.')}
  ${satz('Stefan', 'Lichter sind Klassenkampf.')}
  <p class="sub">Lichterduell: Schmück mit dem anderen Spieler Hildegards Haus. Lichterketten, Rentiere und Sterne gibt es nur für Stops, Fänge und Arenasiege, nie für Sats. Jeden Abend um 18 Uhr wird gezählt.</p></div>`;
export const endeHtml = e => (e.sieger === 'h'
  ? `<div class="m12b-szene"><div class="m12b-reihe">${kopf(`${P}haus-h-5.png`, 'an')}${kopf('sprites/hildegard.png', 'echt')}${kopf('art/boss-vater-rubbert.png')}</div>
  ${satz('Hildegard', 'Junge, wir sind heller. Das bleibt jetzt alles hängen.')}
  ${satz('Vater Rubbert', 'Nächstes Jahr bringe ich 8.000 mit.')}
  <p class="sub">Hildegards Haus ${fmt(e.h)} Lichter, die Rubberts ${fmt(e.r)}. Das Haus leuchtet ab jetzt das ganze Jahr auf der Karte.</p></div>`
  : `<div class="m12b-szene"><div class="m12b-reihe">${kopf(`${P}haus-r-5.png`, 'an')}${kopf('art/boss-mutter-rubbert.png')}${kopf('sprites/hildegard.png', 'echt')}</div>
  ${satz('Mutter Rubbert', 'Ihr dürft gern rüberschauen. Bei uns ist es ja hell genug.')}
  ${satz('Hildegard', 'Nächstes Jahr fangen wir im Oktober an.')}
  <p class="sub">Hildegards Haus ${fmt(e.h)} Lichter, die Rubberts ${fmt(e.r)}. Hildegards Deko kommt wieder in den Keller.</p></div>`);
export const rechnungHtml = (q, bescheide) => `<div class="m12b-szene"><div class="m12b-reihe">${kopf('sprites/hildegard.png', 'echt')}${kopf(`${P}icon-bescheid.png`)}${kopf(`${P}deko-stefan.png`)}</div>
  ${satz('Hildegard', 'Junge, die Stromrechnung ist da. Jeder zahlt, was er aufgehängt hat.')}
  <p class="m12b-posten"><span>${fmt(q.lichter)} Lichter, je ${D.STROM.jeLicht} Sat</span><b>${fmt(q.brutto)} Sats</b></p>
  ${q.absetzbar ? `<p class="m12b-posten"><span>${bescheide} ${bescheide === 1 ? 'Steuerbescheid' : 'Steuerbescheide'} von Stefan, abgesetzt</span><b>−${fmt(q.absetzbar)} Sats</b></p>` : ''}
  <p class="m12b-posten summe"><span>Bezahlt</span><b>${fmt(q.bezahlt)} Sats</b></p>
  ${q.bezahlt < q.sats ? '<p class="sub">Mehr war nicht auf dem Konto. Den Rest schreibt Hildegard an.</p>' : ''}
  ${satz('Stefan', 'Hab ich doch gesagt. Lichter sind Klassenkampf.')}</div>`;

// ---------- Sekundentakt ----------
const wertungText = w => `Hildegards Haus ${fmt(w.h)} Lichter, die Rubberts ${fmt(w.r)}. ${w.vorn === 'h' ? 'Hildegard führt.' : w.vorn === 'r' ? 'Die Rubberts führen.' : 'Gleichstand.'}`;
const szene = p => Promise.resolve(p).catch(() => {});
export function tick(api) {
  const z = api.z, alt = api.peek()?.sys;
  const rechnungFaellig = s => !s.rechnung && +api.now() >= von(D.STROM.ab);
  // nach dem Fenster (oder nie dabei gewesen): nur weiter, wenn aus dem Dezember noch etwas aussteht
  if (!z.aktiv && !(alt && (!alt.ende || rechnungFaellig(alt)))) return;
  const st = api.state;
  let neu = false;
  if (z.aktiv && !st.auftakt) { // die Rubberts ziehen ein
    st.auftakt = neu = true;
    api.sfx('quest');
    szene(api.popup({ title: 'Die Rubberts sind da', html: auftaktHtml(), buttons: [{ label: 'Zum Haus', primary: true }] }).then(i => { if (i != null) api.open(); }));
  }
  if (api.online.live && !st.netz) st.netz = neu = true;
  const v = sicht(api, st);
  // Deko-Kisten aus den Missionen (Inventar von Agent A). Zusammenführung: Nach der letzten Wertung lässt sich nichts mehr aufhängen;
  // eine Kiste aus einer Mission, die erst dann gespielt wird, ginge ins Leere. Sie wird 1:1 gegen eine Super-Münze getauscht.
  const kisten = v.offen || v.t >= D.ENDE ? api.peek()?.inv.deko || 0 : 0;
  if (kisten && api.inv.take('deko', kisten)) {
    if (v.offen) api.toast(`Deko-Kiste für Hildegards Haus: ${rein(api, Object.fromEntries(D.IDS.map(k => [k, kisten * D.QUELLE.kiste[k]])))}`, { icon: 'bag' });
    else { api.coins.add(kisten); api.toast(`Der Lichterkrieg ist entschieden, für Deko ist es zu spät. Hildegard tauscht um: +${kisten} ${kisten === 1 ? 'Super-Münze' : 'Super-Münzen'}.`, { icon: 'bag' }); }
    neu = true;
  }
  // Lichtwertung: die letzte, die schon fällig war (18 Uhr). Wer später öffnet, sieht sie dann. Feed: einmal für die ganze Online-Welt
  const d = Math.min(D.ltag(v.t) - 1, D.L1);
  if (v.da && d >= D.L0 && d > st.gewertet) {
    const w = D.stand(v.F, d);
    st.gewertet = d; neu = true;
    if (z.aktiv) {
      api.toast(`Lichtwertung vom ${D.datumOf(d)} ${wertungText(w)}`, { icon: 'star', kind: 'achievement' });
      api.online.feedEinmal(`w${d}`, `meldet die Lichtwertung vom ${D.datumOf(d)} ${wertungText(w)}`);
    }
  }
  // Ergebnis vom 23.12.: online erst nach der Karenz, damit die letzten Nachrichten vom Bus mitzählen
  if (!st.ende && v.da && v.t >= D.ENDE + (v.live ? D.KARENZ : 0)) {
    st.ende = D.ergebnis(v.F); neu = true;
    if (st.ende.sieger === 'h') { api.sfx('levelup'); api.fx.feuerwerk({ farben: [1, 2, 8], n: 14 }); } else api.sfx('breakout');
    szene(api.popup({ title: st.ende.sieger === 'h' ? 'Lichterkrieg gewonnen' : 'Die Rubberts sind heller', icon: 'star', html: endeHtml(st.ende), buttons: [{ label: 'Weiter', primary: true }] }));
  }
  // Stromrechnung am 2.1. (wer später öffnet, bekommt sie dann): 1 Sat je selbst aufgehängtem Licht, höchstens, was auf dem Konto ist
  if (rechnungFaellig(st)) {
    const q = D.rechnung(st.eigen, st.bescheide), bezahlt = Math.min(q.sats, api.sats.get());
    api.sats.take(bezahlt);
    st.rechnung = { lichter: q.lichter, sats: q.sats, bezahlt }; neu = true;
    if (q.lichter > 0) { api.sfx('breakout'); szene(api.popup({ title: 'Stromrechnung', icon: 'coin', html: rechnungHtml({ ...q, bezahlt }, st.bescheide), buttons: [{ label: 'Bezahlt', primary: true }] })); }
  }
  if (neu) api.save();
}

// ---------- Einstieg, Banner ----------
export function lage(api) {
  const st = lese(api), v = sicht(api, st), e = st.ende;
  if (e) return { text: e.sieger === 'h' ? 'Gewonnen. Hildegards Haus leuchtet das ganze Jahr.' : 'Verloren. Die Rubberts waren heller.', face: 'hildegard', done: true };
  if (!v.da) return { text: 'Hildegards Haus lädt noch.', face: 'hildegard', done: false };
  if (!v.offen) return { text: 'Die Lichter werden gezählt.', face: 'hildegard', done: false };
  const w = v.jetzt, diff = Math.abs(w.h - w.r);
  return { text: w.vorn === 'h' ? `Hildegards Haus liegt ${fmt(diff)} Lichter vorn.` : w.vorn === 'r' ? `Die Rubberts liegen ${fmt(diff)} Lichter vorn.` : 'Gleichstand mit den Rubberts.', face: w.vorn === 'r' ? 'hildegard' : 'christian', done: false };
}
export const sections = api => { const l = lage(api); return [{ id: 'duell', title: 'Lichterduell', text: l.text, go: 'Zum Haus', face: 'hildegard', done: l.done }]; };

// ---------- Auf der Karte: die beiden Häuser in Hagen, Stefan mit seinem Schild ----------
// Hildegards Haus steht an der Hüttenbergstraße (Arena huettenberg), das Nachbarhaus der Rubberts daneben, die Arena in ihrem Vorgarten.
// Abstände so, dass sich bei Zoom 16 (1 px ≈ 1,5 m) nichts deckt: Häuser 64 px nebeneinander über dem Schild der Hüttenbergstraße,
// das Schild der Arena rechts daneben unter dem Haus der Rubberts, Stefan links.
// Hildegards Haus steht links neben dem Schild von Viktors Wohnung (April, bleibt), das sonst genau davor hinge.
export const ORT = { h: { lat: 51.3449020, lon: 7.4865730 }, r: { lat: 51.3450050, lon: 7.4891619 }, arena: { lat: 51.3440710, lon: 7.4893349 }, stefan: { lat: 51.3441340, lon: 7.4865019 } };
// Stefan steht außerdem in der Nähe des Spielers: ein fester Platz je Rasterzelle (er wandert nicht mit jedem Schritt mit)
const ZELLE = 0.002, BREIT = 1.6;
export function stefanBei(pos) {
  if (!pos || !Number.isFinite(pos.lat) || !Number.isFinite(pos.lon)) return null;
  const y = Math.round(pos.lat / ZELLE), x = Math.round(pos.lon / (ZELLE * BREIT));
  return { id: `stefan-${x}-${y}`, lat: (y + 0.22) * ZELLE, lon: (x - 0.27) * ZELLE * BREIT };
}
const hausBild = (wer, n, an) => `<img class="m12b-haus${an ? ' an' : ''}" src="${P}haus-${wer}-${D.hausStufe(n)}.png" alt="">`;
const STEFAN_BILD = `<img class="m12b-stefan" src="${P}deko-stefan.png" alt="">`;
// im Fenster: beide Häuser mit dem Stand von jetzt (nach dem 23.12. mit dem Ergebnis), dazu Stefan
export function deko(pos, api) {
  const st = lese(api), v = sicht(api, st), w = st.ende || v.jetzt, s = stefanBei(pos);
  return [
    { id: 'haus-h', ...ORT.h, size: 64, tap: true, html: hausBild('h', w.h, w.h > 0) },
    { id: 'haus-r', ...ORT.r, size: 64, tap: true, html: hausBild('r', w.r, w.r > 0) },
    { id: 'stefan-haus', ...ORT.stefan, size: 44, tap: true, html: STEFAN_BILD },
    ...(s ? [{ ...s, size: 44, tap: true, html: STEFAN_BILD }] : []),
  ];
}
// nach dem Fenster: Hildegards Haus bleibt für immer, wenn der Lichterkrieg gewonnen ist (die Rubberts sind wieder ausgezogen)
export function dekoBleibt(api) {
  const e = api.peek()?.sys?.ende;
  return e?.sieger === 'h' ? [{ id: 'haus-h', ...ORT.h, size: 64, html: hausBild('h', e.h, true) }] : [];
}

// Stefan verteilt Steuerbescheide statt Geschenke: einmal am Tag einen (kostet eine Kleinigkeit, lässt sich am 2.1. absetzen),
// sonst protestiert er. Über Viktors Geruch sagt er nie etwas.
export const PROTEST = ['Lichter sind Klassenkampf.', 'Jede Lichterkette ist ein Symptom des Spätkapitalismus.', 'Meine Eltern beleuchten das Privateigentum. Ich stehe hier aus Prinzip.',
  'Konsum macht nicht hell. Bulletproof Coffee schon.', 'Das Rentier ist aufgeblasen. Wie das ganze System.', 'Früher an der Mosel hatten wir eine Kerze. Für alle.'];
export const BESCHEIDE = ['Festsetzung der Lichtersteuer. Rechtsbehelf: keiner.', 'Solidaritätszuschlag auf Lichterketten, zahlbar an das Kollektiv.', 'Vergnügungssteuer nach Paragraph 4 EStG. Den hab ich zweimal gelernt.',
  'Übergewinnsteuer auf Weihnachtsstimmung. Wer leuchtet, zahlt.', 'Luxussteuer auf das Aufblas-Rentier. Es gehört meinen Eltern, aber du stehst näher.'];
const RUBBERT_RUFT = ['Huhu! Schon gesehen? Bei uns blinkt es in sieben Programmen.', 'Das Rentier bläst sich von selbst wieder auf. Praktisch, oder?', 'Kommt doch rüber! Es gibt Fischplatte. Wie jedes Jahr.', 'Der Stefan steht draußen mit seinem Schild. Er meint das nicht so.'];
let spruch = 0;
export function tipp(d, api) {
  if (d.id === 'haus-h') return api.open();
  if (d.id === 'haus-r') return api.toast(`Mutter Rubbert: „${RUBBERT_RUFT[spruch++ % RUBBERT_RUFT.length]}“`, { icon: 'profile' });
  if (!String(d.id).startsWith('stefan')) return;
  // nach der Stromrechnung gibt es nichts mehr abzusetzen: Dann protestiert er nur noch
  if (lese(api).rechnung || !api.einmalAmTag('bescheid')) return api.toast(`Stefan: „${PROTEST[spruch++ % PROTEST.length]}“`, { icon: 'profile' });
  const st = api.state, n = Math.min(D.STROM.bescheid, api.sats.get());
  api.sats.take(n);
  st.bescheide = Math.min(999, st.bescheide + 1);
  api.sfx('breakout');
  api.toast(`Stefan gibt dir statt eines Geschenks einen Steuerbescheid: ${BESCHEIDE[(st.bescheide - 1) % BESCHEIDE.length]} −${n} Sats.`, { icon: 'coin' });
}
