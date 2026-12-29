// Belegschaft: Bau der benannten Mitarbeiter. Jeder hat einen Arbeitsplatz im Plan, Sätze über Arbeit und Leben, ein Gedächtnis (s.merk['belegschaft-<id>'])
// und ein Anliegen an die neuen Eigentümer. Wer entscheidet, bekommt Tage später zu hören und zu sehen, was daraus wurde. Die Leute selbst: vorn.js (Park), hinten.js (Betrieb).
import { gilt, minuten, rnd, hashStr } from '../../ibiza/kern.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { anzug } from './kleidung.js';
import { lage as auskunft } from './reden.js';
import { chef } from './stand.js';

export const NAMEN = 'belegschaft-namen';
export const id = kurz => `belegschaft-${kurz}`;
export const merk = (k, kurz) => (k.s.merk[id(kurz)] ||= {});
export const wahl = (k, kurz) => k.s.merk[id(kurz)]?.wahl ?? null;
/** Wie viele Urlaubstage die Entscheidung her ist (-1: noch keine) */
export const seit = (k, kurz) => (wahl(k, kurz) ? k.l.tag - (k.s.merk[id(kurz)].seit ?? k.l.tag) : -1);
export const ruf = (k, n) => { k.s.ruf.personal = Math.max(-50, Math.min(100, (k.s.ruf.personal || 0) + n)); };
export function entscheide(k, kurz, was, n = 3) { const m = merk(k, kurz); m.wahl = was; m.seit = k.l.tag; if (n) ruf(k, n); }
const text = (t, k) => (typeof t === 'function' ? t(k) : t);

// Wer gerade nicht da ist, obwohl sein Plan es sagt (Ines fährt mit): Kennung → bis wann (ms der Urlaubsuhr). bild.js nimmt die Figur so lange von der Karte
export const FORT = new Map();
export const fort = (kurz, k, minuten) => FORT.set(id(kurz), k.l.ms + minuten * 5000);

/**
 * m: { id, name, station (zählt dort mit), kleid, rolle, look, tag (Tagesplan, Einträge ohne als), satz: [Alltag …], ueber: [Leben, der Reihe nach …], gruss,
 *   anliegen: { kurz (steht am Schwarzen Brett), wenn, sagt, wahl: [{ text, was, sagt, ruf, wirkung, wenn, zeige, sperre }] },
 *   danach: { was: [{ nach (Tage), sagt, wahl, wirkung }] }, extra: [Redeeinträge davor], optionen: [Antworten, die immer dabei sind], nah }
 */
export function mensch(m) {
  const F = id(m.id), da = { sammle: { [NAMEN]: id(`n-${m.id}`) } }, A = m.anliegen, look = { ...anzug(m.kleid, F, m.rolle), ...m.look };
  const offen = k => !!A && chef(k) && !wahl(k, m.id) && (!A.wenn || gilt(A.wenn, k)), spaeter = k => merk(k, m.id).spaeter === k.l.tag;
  const treffer = Object.entries(m.danach || {}).flatMap(([was, l]) => l.map((x, i) => ({
    id: `${was}-${i}`, einmal: 'immer', wenn: k => wahl(k, m.id) === was && seit(k, m.id) >= (x.nach ?? 1) && (!x.wenn || gilt(x.wenn, k)), sagt: x.sagt, wahl: x.wahl || [{ text: 'Gern.' }], wirkung: [da, x.wirkung].flat().filter(Boolean) })));
  const wahlen = [
    ...(A ? [{ text: 'Noch einmal wegen Ihrer Sache.', wenn: k => offen(k), weiter: 'anliegen' }] : []),
    ...(m.optionen || []),
    { text: 'Wie läuft es hier?', wenn: () => !!m.station, sagt: k => auskunft(k, m.station), weiter: 'mehr' },
    { text: 'Und sonst so?', wenn: k => (merk(k, m.id).ueber || 0) < m.ueber.length, sagt: k => text(m.ueber[Math.min(m.ueber.length, merk(k, m.id).ueber || 1) - 1], k), wirkung: k => { merk(k, m.id).ueber = (merk(k, m.id).ueber || 0) + 1; }, weiter: 'mehr' },
    { text: 'Gute Arbeit.', wenn: k => merk(k, m.id).lob !== k.l.tag, sagt: k => (merk(k, m.id).lobe > 1 ? 'Sie sagen das jetzt öfter. Ich fange an, es zu glauben.' : 'Danke. Das hört man hier selten von vorn.'), wirkung: k => { const x = merk(k, m.id); x.lob = k.l.tag; x.lobe = (x.lobe || 0) + 1; ruf(k, 1); }, weiter: 'mehr' },
    { text: 'Bis später.' },
  ];
  const wieder = k => { const x = merk(k, m.id); return !x.n ? m.gruss || `${m.name}.` : x.tag === k.l.tag ? '' : x.lobe && rnd(k.l.tag, hashStr(F), 3) < 0.4 ? 'Ah. Einer, der Danke sagen kann.' : ''; };
  return {
    id: F, name: m.name, kurz: m.id, station: m.station, tags: ['personal', 'belegschaft', ...(m.tags || [])], nachts: true, zeigName: true, look,
    tag: m.tag.map(e => (e.kleid ? (({ kleid, ...r }) => ({ ...r, als: anzug(kleid, F, m.rolle) }))(e) : e)),
    rede: [...(m.extra || []).map(e => ({ ...e, wirkung: [da, e.wirkung].flat().filter(Boolean) })), ...treffer,
      ...(A ? [{ id: 'anliegen', wenn: k => offen(k) && !spaeter(k), sagt: k => [wieder(k), text(A.sagt, k)].filter(Boolean).join(' '), wirkung: da,
        wahl: [...A.wahl.map(o => ({ ...o, wirkung: [k => entscheide(k, m.id, o.was, o.ruf ?? 3), o.wirkung].flat().filter(Boolean) })), { text: 'Darüber muss ich nachdenken.', sagt: 'Tun Sie das. Ich bin ja hier.', wirkung: k => { merk(k, m.id).spaeter = k.l.tag; } }] }] : []),
      { sagt: k => [wieder(k), text(m.satz[Math.floor(rnd(k.l.tag, hashStr(F), merk(k, m.id).n || 0) * m.satz.length)], k)].filter(Boolean).join(' '), wirkung: da, wahl: wahlen },
      { id: 'mehr', nur: true, sagt: '', wahl: wahlen }],
    nah: m.nah || [{ r: 2.8, wenn: k => (merk(k, m.id).n || 0) > 0, sagt: k => (chef(k) ? 'Chef! Ganz kurz?' : 'Ach, Sie.') }, { r: 2.4, sagt: m.ruft || 'Moin.' }],
    anliegen: A ? { kurz: A.kurz, offen } : null, eintrag: { id: id(`n-${m.id}`), name: m.name, text: m.wer, hinweis: m.hinweis },
  };
}

/** Wo jemand nach seinem Plan jetzt ist: { ort, ab } (ort null: noch nicht da, ab = 'HH:MM', wann er wiederkommt) */
export function woJetzt(f, k) {
  const l = f.tag.filter(e => !e.wenn || gilt(e.wenn, k)), jetzt = l.filter(e => minuten(e.von) <= k.l.min).at(-1), ort = e => e.ort || e.runde?.[0] || null;
  if (jetzt && ort(jetzt)) return { ort: ort(jetzt), ab: null };
  const n = l.find(e => minuten(e.von) > k.l.min && ort(e)) || l.find(ort); return { ort: null, ab: n?.von ?? null, spaeter: ort(n || {}) };
}
export const ortName = ort => { const o = ORTE[ort], h = ORTE[ort.split('.')[0]]; return !o ? '' : o.map === 'park' || !h || h === o ? o.name : `${h.name}, ${o.name}`; };
