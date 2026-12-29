// Playa Rüther (2027-08-01 bis 2027-08-31, Nachfrist bis 3.9.): der August. Die Missionen, das Finale und alles, was man erlebt, stehen in der
// offenen Welt (js/ibiza/, docs/ibiza-welt.md); hier steht der Weg dorthin und was ein Monat des Jahresplans drumherum hat. Deshalb gibt es
// keine missionen.js und keine Arena. Stand des Urlaubs, Wetter und Belohnungen: urlaub.js. Übergabe: docs/jahr/m08-ibiza.md.
import { imFenster, von, datum } from '../kern.js';
import { now } from '../../clock.js';
import { ABREISE, SKIN, clean, stand, erlebt, belohne, besuch, safeLeeren, kopf, wetter, schauer } from './urlaub.js';

const A = 'art/jahr/m08-ibiza/';
const img = n => `<img src="${A}${n}.png" alt="">`;
const album = (save, id) => Object.keys(save?.ibiza?.alben?.[id] || {}).length;

// Kartendeko: Liegen mit Handtuch, fest im Gelände verankert. Antippen: Sie ist belegt.
const DY = 0.0012, DX = 0.0018;
const hash = (a, b, k) => { let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(k, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BELEGT = ['Das Handtuch liegt seit sechs. Der Engländer kommt um eins.', 'Reserviert. Mit einem Handtuch und einem Buch, das keiner liest.', '„Oi! That’s mine, mate.“ Es ist niemand zu sehen.', 'Unter dem Handtuch liegt noch ein Handtuch.', 'Hildegard sagt: Einfach wegräumen. Und dabei freundlich gucken.'];
export function deko(z, pos) {
  if (!Number.isFinite(pos?.lat) || !Number.isFinite(pos?.lon)) return [];
  const out = [], cy = Math.round(pos.lat / DY), cx = Math.round(pos.lon / DX);
  for (let a = cy - 2; a <= cy + 2; a++) for (let b = cx - 2; b <= cx + 2; b++) {
    const h = hash(a, b, 1);
    if (h < 0.3) out.push({ id: `m08-liege-${a}-${b}`, lat: (a + (hash(a, b, 2) - 0.5) * 0.6) * DY, lon: (b + (hash(a, b, 3) - 0.5) * 0.6) * DX, html: img(h < 0.15 ? 'deko-liege' : 'deko-schirm'), size: 40, tap: h < 0.15 });
  }
  return out;
}

// Erfolge. ab = vorher nirgends zu sehen: Dass man abreist, erfährt man am Termin. Die Texte verraten nicht, wo in der Welt es losgeht.
const ERFOLGE = [
  { id: 'm08-buffet', name: 'Pünktlich am Buffet', desc: 'Bring die ganze Familie rechtzeitig an den Nachtisch.', icon: 'star', when: save => erlebt(save.ibiza, 'buffet') },
  { id: 'm08-liegen', name: 'Liegen-Profi', desc: 'Gewinne den Kampf um die erste Reihe am Pool.', icon: 'trophy', when: save => erlebt(save.ibiza, 'liegenkrieg') },
  { id: 'm08-hose', name: 'Lange Hose', desc: 'Setz Viktor mit bedeckten Knien an einen gedeckten Tisch.', icon: 'profile', when: save => erlebt(save.ibiza, 'hose') },
  { id: 'm08-sauna', name: 'Ungeduscht in der Sauna', desc: 'Bring Viktor trocken ins Zentropia. Und trocken wieder heraus.', icon: 'lock', when: save => erlebt(save.ibiza, 'sauna') },
  { id: 'm08-landunter', name: 'Land unter', desc: 'Rette bei Regen das Gepäck aus der Lobby.', icon: 'bag', when: save => erlebt(save.ibiza, 'landunter') },
  { id: 'm08-abgereist', name: 'Abgereist', desc: 'Bring den Koffer aufs Dach und die Familie nach Hause.', icon: 'haunebu', ab: ABREISE, when: save => erlebt(save.ibiza, 'abreise-4') },
  { id: 'm08-lobbycup', name: 'Lobby-Cup', desc: 'Gewinne das Matratzenrennen durch die Hotelhalle.', icon: 'lightning', when: save => erlebt(save.ibiza, 'rafting') },
  { id: 'm08-buffetpass', name: 'Einmal alles', desc: 'Iss in jedem Restaurant der Anlage.', icon: 'gear', when: save => album(save, 'gastro-buffet') >= 15 },
  { id: 'm08-fotos', name: 'Diaabend', desc: 'Kleb sechzig Fotos ins Album. Die Familie muss alle ansehen.', icon: 'quest', when: save => album(save, 'entdecken-fotos') >= 60 },
  { id: 'm08-tiere', name: 'Handtuch-Zoo', desc: 'Finde zehn verschiedene Handtuch-Tiere auf dem Bett.', icon: 'star', when: save => album(save, 'zimmer-tiere') >= 10 },
];

export default {
  teile: {}, tage: { abreise: ABREISE },
  nach: 3,                                                                       // die Welt bleibt bis 3.9. offen (js/jahr/kern.js nachfrist)
  // Die Charter-Haunebu landet in der Welt statt auf der Karte (welt: true, js/app.js weltFlug), auch in der Nachfrist (nach: true)
  charter: () => [{ id: 'm08-playa', name: 'Playa Rüther', lat: 38.8868, lon: 1.4043, welt: true, nach: true, text: 'Direktflug nach Ibiza. Gratis, sooft ihr wollt. Zurück kommt ihr über „Mehr“ und „Abreisen“.' }],
  weltSperre: (z, start) => (start.startsWith('missionen-abreise') && +z.now < von(ABREISE) ? `Nach Hause geht es am ${datum(ABREISE)} Bis dahin bleibt der Koffer unter dem Bett.` : null),
  kopf: (z, api) => kopf(z, api.ibiza(), api.peek()?.sys),
  banner: (z, api) => {
    const s = stand(api.ibiza()), regen = schauer(z.now, 1).length > 0;
    return { title: 'Playa Rüther', face: 'hildegard', line: !s?.da ? 'Die Charter-Haunebu fliegt nach Ibiza. All inclusive.' : z.tag.abreise && !s.weg ? 'Heute geht es nach Hause. Theoretisch.' : regen ? wetter(z.now) : `Urlaubstag ${s.tag}. Die Liegen sind schon weg.` };
  },

  // ---------- Ibiza-Rüther: Sonnenbrand, Sonnenbrille, Hotelbändchen über dem echten Gesicht (css/jahr/m08-ibiza.css) ----------
  skins: [{ id: SKIN, name: 'Ibiza', share: 0.25 }],

  // ---------- Deko ----------
  stops: () => ({ name: 'Poolbar', icon: `${A}icon-poolbar.png`, cooling: 'Die Poolbar mixt noch.', say: ['Mit Schirmchen. Immer mit Schirmchen.', 'Ist inklusive. Das Trinkgeld nicht.', 'Dosenbier heißt hier Cerveza und kostet das Gleiche: nichts.', 'Barfuß an der Bar. Viktor sagt, das reicht als Wasserkontakt.'] }),
  deco: deko,
  onDeco: (d, api) => { if (d.id.startsWith('m08-liege-')) api.toast(BELEGT[Math.floor(+api.now() / 1000) % BELEGT.length], { icon: 'lock' }); },
  news: z => ['Playa Rüther: Liegen um 6:01 Uhr ausverkauft.', 'All inclusive: Christian rechnet mit plus 70 Prozent Hunger.', 'Sonnencreme Faktor 50 plus 70 Prozent.', 'Moshe verkauft Ferienwohnrechte. Das Wasser gehört nicht dazu.',
    ...(schauer(z.now, 1).length ? [`Playa Rüther: ${wetter(z.now)}`] : [])],
  shop: (z, api) => [{ id: 'm08-wohnrecht', name: 'Ferienwohnrecht, Playa Rüther', desc: 'Eine Woche Ibiza im Jahr, für immer. Welche Woche, steht im Vertrag. Der Vertrag steht im Kleingedruckten.', src: `${A}icon-wohnrecht.png`, cost: 4999,
    ...(api.peek()?.inv.wohnrecht ? { off: 'Unterschrieben', note: 'Ihre Woche: 30. Februar bis 5. März.' } : {}),
    buy: a => { a.inv.add('wohnrecht'); a.coins.add(1); return { ok: true, text: 'Glückwunsch! Ihre Woche beginnt am 30. Februar. Als Willkommensgeschenk: eine Super-Münze.' }; } }],
  mix: () => ({
    christian: { appear: ['All inclusive. Ich trinke mich in die Gewinnzone.'], fight: ['Ein Euro sind über tausend Sats. Die Limo kostet ein Vermögen.'], caught: ['Gut. Aber das Bändchen bleibt dran.'] },
    hildegard: { appear: ['Ich hab euch Brötchen eingesteckt. Zwanzig.'], fight: ['Das Handtuch liegt da seit sechs. Das ist meins.'], caught: ['Dann komm. Um sechs macht das Buffet auf.'] },
    micha: { appear: ['Hotel-WLAN: ein Balken. Die PS3 weint.'], fight: ['Raubkopien am Strand. Drei Stück, zehn Euro.'] },
    viktor: { appear: ['Drei Pools, ein Meer. Ich war in keinem.'], fight: ['Sonnencreme ersetzt die Dusche. Steht irgendwo.'] },
    ramona: { appear: ['Die Boutique macht um neun auf. Ich um acht.'], fight: ['Unlimited Credits. Auch in Euro.'] },
  }),
  board: () => [row => (row.x?.playa > 0 ? `${row.x.playa} Urlaubsfunde` : '')],

  // ---------- Erfolge und Jahresrückblick ----------
  get achievements() { const t = now(); return ERFOLGE.filter(a => !a.ab || imFenster([a.ab, null], t)); },
  wrapped: c => [{ id: 'm08-funde', label: 'Entdeckungen im Urlaub', value: Math.max(0, Math.floor(c.sys?.funde) || 0), unit: 'Funde', note: 'Zimmer 3102 riecht noch nach Sonnencreme.', face: 'hildegard' }],

  // ---------- Fortschritt: Etappen, Safe, Rangliste ----------
  system: {
    clean,
    tick(api) {
      const w = api.ibiza(), s = stand(w);
      if (!s) return;
      let dirty = belohne(api, s).length > 0;
      if (api.z.vorbei && !api.z.nach && safeLeeren(api)) dirty = true;
      if (dirty) api.save();
    },
    // beim Verlassen gleich, damit der Event-Screen es schon zeigt. Nur Ibiza: Das Ereignis kommt auch aus der zweiten Welt (e.welt 'park', js/app.js weltMelden)
    on: { welt(e, api) { if (e.welt && e.welt !== 'ibiza') return; besuch(api, e); if (!e.rein) belohne(api, stand(api.ibiza())); } },
    sync: api => { const n = stand(api.ibiza())?.funde; return n ? { playa: n } : null; },
  },
  online: { sync: { playa: v => (Number.isInteger(v) && v >= 0 && v <= 5000 ? v : null) } },
};
