// April 2027, Seite B: das Trödelalbum. 24 Trödel-Stücke auf vier Seiten (je Wohnung des Frühjahrsputzes eine), dazu der Screen.
// Woher die Stücke kommen: Missionen von A legen „troedel“ ins Inventar des Monats (give: { troedel: n }), jeder dritte
// Sperrmüllhaufen (Stop im Frühjahrsputz) ebenfalls, höchstens zwei am Tag. Jedes Fundstück wird ein Stück, das im Album noch fehlt.
// Volle Seite = Sats, volles Album = legendärer Oster-Rüther nach Wahl. Kaufen kann man nichts davon.
// Reihenfolge der Stücke = Reihenfolge im Bild art/jahr/m04-ostern/b/troedel.png (6 Spalten, 4 Zeilen).
export const SEITEN = [
  { titel: 'Michas PS3-Lager', face: 'micha' },
  { titel: 'Ramonas Vorrat', face: 'ramona' },
  { titel: 'Viktors Wohnung', face: 'viktor' },
  { titel: 'Keller der Schanze', face: 'christian' },
];
export const STUECKE = [
  { name: 'PS3-Controller ohne Kabel', text: 'Micha: „Das Kabel hab ich noch. Irgendwo.“' },
  { name: 'Blu-ray ohne Hülle', text: 'Läuft noch. Nur nicht mehr rund.' },
  { name: 'PS3-Netzteil, brummt', text: 'Micha: „Die ist noch gut.“' },
  { name: 'Hardware-Wallet (war mal eine PS3)', text: 'Der Private Key steht auf einem Zettel. Der Zettel ist weg.' },
  { name: 'Kabelsalat, sortenrein', text: 'Nur Scart. Braucht man immer.' },
  { name: 'Preisschild „Alles muss raus“', text: 'Hängt seit 2019 im PC Sale. Es ging nichts raus.' },
  { name: 'M&M-Dose von 2019', text: 'Ramona: „Die sind noch gut. Das Datum ist nur eine Empfehlung.“' },
  { name: 'Kunden\u00ADkarte, abgelaufen', text: 'Punkte: 4. Für die Prämie fehlen 9.996.' },
  { name: 'Tüte voller Tüten', text: 'Ramona: „Die kann man noch brauchen.“' },
  { name: 'Gutschein „Unlimited Credits“', text: 'Gilt nur bei Trollkids. Gilt für immer.' },
  { name: 'Kassenbon, zwei Meter', text: 'Christian hat ihn nie gesehen. So soll es bleiben.' },
  { name: 'Einzelner Kinder\u00ADhandschuh', text: 'Der andere liegt beim Sale.' },
  { name: 'Viktors Deo, ungeöffnet', text: 'Ein Geschenk von 2021. Die Folie ist noch drauf.' },
  { name: 'Socke, steht von allein', text: 'Viktor: „Die hat Charakter.“' },
  { name: 'Duschgel, original versiegelt', text: 'Viktor: „Duschen wird überschätzt.“' },
  { name: 'Foto vor der Börse', text: 'New York. Er stand davor. Rein kam er nicht.' },
  { name: 'Duftbaum, aufgegeben', text: 'Er hat es versucht. Drei Tage lang.' },
  { name: 'Fenster\u00ADputzmittel, nie benutzt', text: 'Die Fenster waren ja immer zu.' },
  { name: 'Dosenbier-Pyramide, ein Stockwerk', text: 'Christian: „Das ist eine Anlageklasse.“' },
  { name: 'Visiten\u00ADkarte „Vice President“', text: 'Deutsche Bank. Ist kein Geringverdiener.' },
  { name: 'Zettel „Plus 70 Prozent“', text: 'Handgeschrieben. Ohne Datum, ohne Quelle.' },
  { name: 'Staubflusen aus der Bitcoin-Heizung', text: 'Hashrate: null. Brennwert: hoch.' },
  { name: 'Hildegards weißer Handschuh', text: 'Hildegard: „Junge, das nennst du sauber?“' },
  { name: 'Handtasche, schwer', text: 'Nicht nur zum Tragen da.' },
];
export const N = STUECKE.length, JE_SEITE = 6;
export const SEITE_SATS = 3000;   // jede volle Seite
export const REST_SATS = 250;     // Fundstück, wenn das Album schon voll ist: Micha kauft es an
export const HAUFEN_JE_FUND = 3;  // jeder dritte Sperrmüllhaufen hat ein Trödelstück
export const FUND_AM_TAG = 2;     // höchstens so viele Funde an Stops je Tag

export const anzahl = st => (st?.album || []).reduce((n, x) => n + (x ? 1 : 0), 0); // st darf fehlen (noch kein Stand)
export const seiteVoll = (st, s) => st.album.slice(s * JE_SEITE, (s + 1) * JE_SEITE).every(Boolean);
const fmt = n => n.toLocaleString('de-DE');

// Fundstücke aus dem Inventar ins Album sortieren. Liefert, was passiert ist: [{ stueck } | { seite } | { voll } | { rest }].
// rng wählt unter den fehlenden Stücken. Belohnungen werden hier gebucht (Sats sofort, der Rüther als „Rüther nach Wahl“).
export function sortiere(api, rng = Math.random) {
  const st = api.state, out = [];
  while (api.inv.get('troedel') > 0 && api.inv.take('troedel')) {
    const fehlt = st.album.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
    if (!fehlt.length) { api.sats.add(REST_SATS); out.push({ rest: REST_SATS }); continue; }
    const i = fehlt[Math.floor(rng() * fehlt.length) % fehlt.length], s = Math.floor(i / JE_SEITE);
    st.album[i] = 1;
    out.push({ stueck: i });
    if (seiteVoll(st, s) && !st.seiten[s]) { st.seiten[s] = 1; api.sats.add(SEITE_SATS); out.push({ seite: s }); }
    if (anzahl(st) === N && !st.voll) { st.voll = true; api.pick('legendaer', 'oster', 'Trödelalbum voll'); out.push({ voll: true }); }
  }
  return out;
}
// … und dem Spieler sagen, was er gefunden hat
export function melde(api, was) {
  for (const w of was) {
    if (w.stueck != null) api.toast(`Trödel: ${STUECKE[w.stueck].name}`, { icon: 'bag' });
    else if (w.seite != null) api.toast(`Seite voll: ${SEITEN[w.seite].titel}. +${fmt(SEITE_SATS)} Sats`, { icon: 'coin', kind: 'sats' });
    else if (w.voll) { api.sfx('levelup'); api.toast('Trödelalbum voll! Ein legendärer Oster-Rüther wartet auf dich.', { icon: 'star', kind: 'achievement' }); }
    else if (w.rest) api.toast(`Doppelt. Micha kauft es an: +${fmt(w.rest)} Sats`, { icon: 'coin', kind: 'sats' });
  }
}

// ---------- Screen (DOM nur hier) ----------
const zelle = (st, i) => {
  const da = !!st.album[i], x = (i % JE_SEITE) * 20, y = Math.floor(i / JE_SEITE) * (100 / 3);
  return `<div class="m04b-stueck${da ? ' da' : ''}"><span class="m04b-bild" style="background-position:${x}% ${y}%"></span>`
    + `<b>${da ? STUECKE[i].name : '???'}</b><span class="sub">${da ? STUECKE[i].text : 'Fehlt noch.'}</span></div>`;
};
let root = null;
export const screen = {
  title: 'Trödelalbum',
  mount(el) { el.innerHTML = '<div class="m04b-album"></div>'; root = el.firstElementChild; },
  show(api) {
    const el = root, st = api.state;
    if (!el) return;
    const heute = st.fund.tag === tagVon(api.now()) ? st.fund.n : 0, bis = Math.max(1, HAUFEN_JE_FUND - st.seit);
    el.innerHTML = `<div class="m04b-kopf panel"><img src="sprites/hildegard.png" alt=""><div><b>${anzahl(st)} von ${N} Stücken</b>`
      + `<span class="sub">Hildegard: „Was beim Frühjahrsputz auftaucht, wird eingeklebt.“</span>`
      + `<span class="sub">${api.z.teil.putz ? `Jeder dritte Sperrmüllhaufen hat ein Stück (${heute >= FUND_AM_TAG ? 'morgen wieder' : `noch ${bis}`}), heute ${heute} von ${FUND_AM_TAG}. Mehr gibt es in den Missionen.` : 'Trödel gibt es in den Missionen.'}</span>`
      + `<span class="sub">Volle Seite: ${fmt(SEITE_SATS)} Sats. Volles Album: ein legendärer Oster-Rüther nach Wahl.</span></div></div>`
      + SEITEN.map((S, s) => `<h3 class="section-title m04b-seite${st.seiten[s] ? ' voll' : ''}"><img src="sprites/${S.face}.png" alt="">${S.titel}<span>${st.seiten[s] ? `+${fmt(SEITE_SATS)} Sats abgeholt` : `${st.album.slice(s * JE_SEITE, (s + 1) * JE_SEITE).filter(Boolean).length} von ${JE_SEITE}`}</span></h3>`
        + `<div class="m04b-raster">${Array.from({ length: JE_SEITE }, (_, k) => zelle(st, s * JE_SEITE + k)).join('')}</div>`).join('');
  },
};
export const tagVon = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
