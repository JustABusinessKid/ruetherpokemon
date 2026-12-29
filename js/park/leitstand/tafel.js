// Park-Welt, Paket „leitstand“: die Oberfläche (tun: { tafel: TAFEL }, js/ibiza/welt.js tafel). Hier steht, wie eine Seite aussieht; was darauf steht, liefert seiten.js.
// Eine Seite ist { titel, text?, zeilen: [Z], knoepfe?: [B] }.
//   Z = { n: Name, t: kleiner Text, w: Wert, f: 'rot' | 'gelb' | 'gruen', tu, minus, plus, neben: B }   tu, minus, plus: fn(c) · ohne tu nur zum Lesen
//   B = { n: Aufschrift, tu, f: 'gold' | 'rot', an }
// Höchstens ZEILEN Zeilen und KNOEPFE Knöpfe je Seite, der Rest liegt hinter „Weiter“. Das Dringende sortiert die Seite selbst nach oben.
// zu (Zustand des Blatts) = { weg: [[Seite, …Angaben, ab]], sagt: letzte Antwort, tasten: Funktionen der gezeichneten Knöpfe }
import { park, vorfaelle } from '../simwelt.js';
import { SPRUECHE, WER } from '../sim/leitung/sprueche.js';
import { satsJeEuro } from '../../ibiza/kern.js';
import { SEITEN, klar } from './seiten.js';

export const ZEILEN = 7, KNOEPFE = 6;
export const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MODULNAME = { leitung: 'Leitung', bahnen: 'Fahrbetrieb', betrieb: 'Personal und Lager', gaeste: 'Gästezählung', netze: 'Energie und Wasser', sicherheit: 'Sicherheitszentrale' };

export const spruch = v => (v.art === 'leitung-spruch' ? SPRUECHE.find(q => q.text === v.text) : null); // Meldung → { wer, text }: Ein Rüther kommentiert, was die Leitung tut
// Was eine Seite in der Hand hat: lies(modul) → Lage oder null · tu(modul, befehl) gibt ihn und merkt sich die Antwort · geh(seite, …) öffnet eine Seite, zurueck() die vorige
export function hand(k, zu) {
  zu.weg ||= [['start']];
  const S = park(k), c = { k, S, zu, lies: m => S?.lies(m) ?? null,
    tu(modul, b, sagt) { // sagt = die Antwort der Tafel, wenn der Kern ihn annimmt; abgelehnt wird immer mit seinen Worten
      const vor = vorfaelle(k).at(-1), r = S?.befehl(modul, b) ?? { ok: false, text: 'Die Leitung ist tot.' }, neu = vorfaelle(k); // was der Befehl gemeldet hat, steht hinter dem bisher Letzten
      const frisch = neu.slice(neu.lastIndexOf(vor) + 1), s = frisch.map(spruch).find(Boolean), ruf = r.ok && b.art === 'durchsage' && frisch.find(v => /-durchsage$/.test(v.art));
      zu.sagt = { ok: !!r.ok, t: ruf ? `Durchsage: „${ruf.text}“` : r.ok && sagt ? sagt : klar(r.text), spruch: s ? `${WER[s.wer]}: „${s.text}“` : '' };
      k.meld.push({ art: 'auftrag', was: 'ton', v: r.ok ? 'ui' : 'warn' });
      return r;
    },
    geh: (...seite) => { zu.weg.push(seite); zu.sagt = null; }, zurueck: () => { if (zu.weg.length > 1) zu.weg.pop(); zu.sagt = null; } };
  return c;
}
const fehlt = m => ({ titel: 'Keine Meldung', text: `${MODULNAME[m] ?? 'Die Zentrale'} meldet sich nicht. Der Park läuft trotzdem weiter.`, zeilen: [] });
export function seite(c) {
  const [name, ...an] = c.zu.weg.at(-1), D = SEITEN[name], lagen = D[0].map(m => c.lies(m)), i = lagen.findIndex(l => !l);
  return i >= 0 ? fehlt(D[0][i]) : D[1](c, ...lagen, ...an);
}

function male(k, zu) {
  const c = hand(k, zu);
  if (!zu.neu) { zu.neu = true; const L = c.lies('leitung'), kurs = satsJeEuro(k); if (L?.satsJeEuro > 0 && Math.abs(L.satsJeEuro / kurs - 1) > 0.002) c.S.befehl('leitung', { art: 'kurs', satsJeEuro: kurs }); } // Sats zum Tageskurs des Spiels
  const P = seite(c), weg = zu.weg.at(-1), ab = zu.ab?.weg === weg ? Math.min(zu.ab.n, Math.max(0, Math.ceil(P.zeilen.length / ZEILEN) - 1) * ZEILEN) : 0, tasten = zu.tasten = [];
  const taste = (tu, innen, art = '', mehr = '') => `<button data-a="tafel" data-id="${tasten.push(tu) - 1}" class="${art}"${mehr}>${innen}</button>`;
  const licht = f => (f ? `<i class="pw-leitstand-licht ${f}"></i>` : '');
  const zeile = z => { const innen = `${licht(z.f)}<span><b>${esc(z.n)}</b>${z.t ? `<small>${esc(z.t)}</small>` : ''}</span>${z.w != null ? `<em>${esc(z.w)}</em>` : ''}`;
    return `<li class="${z.f || ''}">${z.minus ? taste(z.minus, '−', 'pw-leitstand-schritt', ` aria-label="${esc(z.n)}: weniger"`) : ''}${z.tu ? taste(z.tu, innen, 'pw-leitstand-zeile') : `<div class="pw-leitstand-zeile">${innen}</div>`}${z.plus ? taste(z.plus, '+', 'pw-leitstand-schritt', ` aria-label="${esc(z.n)}: mehr"`) : ''}${z.neben ? taste(z.neben.tu, esc(z.neben.n), `pw-leitstand-neben ${z.neben.f || ''}`) : ''}</li>`; };
  const n = P.zeilen.length, blaettern = n > ZEILEN, s = zu.sagt, eng = s && n > 4 /* die Antwort steht dort, wo sonst die Kopfangaben stehen: So bleibt „Zurück“ auf dem Schirm */, weiter = () => { zu.ab = { weg, n: ab + ZEILEN < n ? ab + ZEILEN : 0 }; };
  return { titel: P.titel, neben: c.lies('leitung') ? `<span class="iw-ruf">${esc(k.l.zeit)}</span>` : '',
    html: `${P.chips && !eng ? `<div class="pw-leitstand-chips">${P.chips.map(q => `<span class="${q.f || ''}">${esc(q.n)}</span>`).join('')}</div>` : ''}${P.text && !eng ? `<p class="iw-text">${esc(P.text)}</p>` : ''}${s ? `<p class="pw-leitstand-sagt ${s.ok ? 'gut' : 'schlecht'}" role="status">${esc(s.t)}${s.spruch ? `<small>${esc(s.spruch)}</small>` : ''}</p>` : ''}
      ${n ? `<ul class="pw-leitstand-liste">${P.zeilen.slice(ab, ab + ZEILEN).map(zeile).join('')}</ul>` : ''}
      ${P.knoepfe?.length ? `<div class="pw-leitstand-knoepfe">${P.knoepfe.filter(Boolean).slice(0, KNOEPFE).map(b => taste(b.tu, esc(b.n), b.f || '')).join('')}</div>` : ''}
      ${zu.weg.length > 1 || blaettern ? `<div class="pw-leitstand-fuss">${zu.weg.length > 1 ? taste(() => c.zurueck(), 'Zurück') : ''}${blaettern ? taste(weiter, `Weiter (${ab / ZEILEN + 1} von ${Math.ceil(n / ZEILEN)})`) : ''}</div>` : ''}` };
}
function tipp(k, zu, id) {
  const f = zu.tasten?.[+id]; if (!f) return;
  const c = hand(k, zu), schon = zu.sagt; const r = f(c);
  if (zu.sagt === schon) zu.sagt = null; // die Antwort auf den vorigen Knopf ist gelesen
  return r;
}
export const TAFEL = { male, tipp };
// Dieselbe Tafel, gleich auf einer Seite: tun: { tafel: aufSeite('bericht') }
export const aufSeite = (...weg) => ({ ...TAFEL, male: (k, zu) => { zu.weg ||= [['start'], weg]; return male(k, zu); } });
