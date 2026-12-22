// Jahresplan 2027: fertige Muster für die Online-Arten der Monate (welt.js online.kinds). Rein, ohne Imports.
// Eine Art ist { clean(d) → d | null, apply(fach, { id, t, d }, { players }) }. Der Rahmen (js/online-merge.js) nimmt nur signierte
// Nachrichten bekannter Spieler, je Spieler nur neuere (jede Nachricht wirkt genau einmal, auch beim erneuten Mergen) und deckelt das
// Fach bei EXT_MAX Zeichen. Senden im Spiel: api.online.send('m07-bombe', { … }), lesen: api.online.fach('m07-bombe').
// Jede Nachricht kostet ntfy-Kontingent (250 am Tag je IP): gebündelt und selten senden, nie im Sekundentakt.
const ID = /^[\w-]{43}$/;
const int = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min; };
// Tag in fester Zeit UTC+1 (wie beim Wichteln), damit Geräte und Action gleich zählen
export const tagOf = t => Math.floor((t + 3_600_000) / 86_400_000);

// 1) Ein Wert je Spieler, der letzte gewinnt (Rangliste: Depotwert, Kilometer der Woche): fach[id] = { ...d, t }
export const jeSpieler = clean => ({ clean, apply(fach, { id, t, d }) { fach[id] = { ...d, t }; } });

// 2) Gemeinsame Summe (gemeinsamer Bau, gemeinsames Schmücken): Nachricht { feld: n, … } zählt dazu.
//    felder = { name: Höchstwert je Nachricht }; fach = { sum: { feld: n }, von: { id: { feld: n } } } (von = Beitrag je Spieler, für die
//    Beitrags-Rangliste). max = Deckel der Summe je Feld. zeit: true = dazu fach.zeit = { feld: Zeitpunkt des letzten Beitrags }
//    (Pflege und Verfall: der Monat rechnet aus Summe und vergangener Zeit, was noch steht).
export function summe(felder, { max = 1e9, zeit = false } = {}) {
  const names = Object.keys(felder);
  return {
    clean(d) { const o = {}; for (const k of names) { const n = int(d?.[k], 0, felder[k]); if (n > 0) o[k] = n; } return Object.keys(o).length ? o : null; },
    apply(fach, { id, t, d }) {
      const sum = (fach.sum ||= {}), mine = ((fach.von ||= {})[id] ||= {});
      for (const k of names) { const n = Math.min(d[k] || 0, max - (sum[k] || 0)); if (n > 0) { sum[k] = (sum[k] || 0) + n; mine[k] = (mine[k] || 0) + n; if (zeit) (fach.zeit ||= {})[k] = Math.max(fach.zeit[k] || 0, t); } }
    },
  };
}

// 3) Gemeinsame Merker, einmal gesetzt bleiben sie (Stadtteil am Netz, Bauplan freigeschaltet): Nachricht { k: 'haspe' };
//    fach = { haspe: { von: id, t } }. erlaubt = Liste der Namen.
export const merker = erlaubt => ({
  clean: d => (erlaubt.includes(d?.k) ? { k: d.k } : null),
  apply(fach, { id, t, d }) { fach[d.k] ||= { von: id, t }; },
});

// 4) Postfach: Geschenk an einen anderen Spieler (Wasserbombe, Postkarte, Gratulation). Nachricht { to: Kennung, ...inhalt };
//    fach = { box: { [to]: [{ from, t, ...inhalt }] }, n: { [from]: [tag, anzahl] } }. cleanInhalt(d) → Inhalt | null,
//    max = so viele hebt das Fach je Empfänger auf (die ältesten fallen raus), proTag = Limit je Absender und Tag.
//    Der Empfänger merkt sich in seinem Spielstand, bis zu welchem t er ausgepackt hat (neu = alle mit größerem t).
export function postfach(cleanInhalt, { max = 20, proTag = 1e9 } = {}) {
  return {
    clean(d) { const c = ID.test(d?.to) ? cleanInhalt(d) : null; return c ? { ...c, to: d.to } : null; },
    apply(fach, { id, t, d }, { players }) {
      if (d.to === id || !Object.hasOwn(players, d.to)) return; // nur an andere, bekannte Spieler
      const n = (fach.n ||= {}), day = tagOf(t), mine = n[id]?.[0] === day ? n[id][1] : 0;
      if (mine >= proTag) return;
      n[id] = [day, mine + 1];
      const { to, ...inhalt } = d, box = ((fach.box ||= {})[to] ||= []);
      box.push({ ...inhalt, from: id, t });
      box.splice(0, box.length - max);
    },
  };
}
// Was im Postfach für mich liegt und neuer ist als seit (Zeitpunkt der zuletzt ausgepackten Nachricht)
export const post = (fach, me, seit = 0) => (fach?.box?.[me] || []).filter(x => x.t > seit);

// 5) Wochen-Rangliste (Fundament 2): ein Wert je Spieler und Woche, der letzte gewinnt: fach = { [woche]: { [id]: { ...d, t } } }.
//    Wochen beginnen montags (feste Zeit UTC+1); das Fach hebt die letzten `wochen` Wochen auf. Lesen: fach[wocheOf(Date.now())].
export const wocheOf = t => Math.floor((tagOf(t) + 3) / 7); // der 1.1.1970 war ein Donnerstag
export const jeWoche = (clean, { wochen = 8 } = {}) => ({
  clean,
  apply(fach, { id, t, d }) {
    (fach[wocheOf(t)] ||= {})[id] = { ...d, t };
    for (const w of Object.keys(fach).map(Number).sort((a, b) => a - b).slice(0, -wochen)) delete fach[w];
  },
});
// Rangliste einer Woche aus dem Fach: [{ id, nickname, ...d }] absteigend nach feld (players = api.online.players())
export const wochenRang = (fach, woche, feld, players = []) => Object.entries(fach?.[woche] || {})
  .map(([id, d]) => ({ ...d, id, nickname: players.find(p => p.id === id)?.nickname || '?' })).sort((a, b) => (b[feld] || 0) - (a[feld] || 0));
