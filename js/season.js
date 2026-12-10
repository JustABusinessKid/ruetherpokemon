// Event-Uhr für das Weihnachts- und Neujahrsupdate (Spec v18 §2). Rein: Gerätezeit rein, Schalter raus.
// Alles im Spiel fragt nur season(); jedes Jahr gilt derselbe Kalender (1.12. bis 6.1.).
export function season(now = new Date()) {
  const m = now.getMonth() + 1, d = now.getDate(), h = now.getHours();
  const md = m * 100 + d, dec = m === 12, jan = m === 1 && d <= 6;
  const from = a => (dec && md >= a) || jan; // ab Tag a bis zum Ende am 6.1.
  const xmas = md >= 1224 && md <= 1229;
  return {
    active: dec || jan,
    look: !dec && !jan ? 'normal' : dec && d <= 23 ? 'advent' : xmas ? 'fest' : 'silvester',
    doorMax: dec ? Math.min(d, 24) : jan ? 24 : 0, // höchste Tür, die schon aufgeht
    today: dec && d <= 24 ? d : 0,                  // die Tür von heute
    wichteln: md >= 1220 && md <= 1223,
    xmas,
    giftDay: xmas ? d : 0,                          // Bescherung: Tage 24..giftDay sind auspackbar
    heiligabend: from(1224), stilleNacht: from(1225),
    festive: dec && d <= 29, festiveDouble: xmas,
    wrapped: md >= 1227 && md <= 1231,
    rallyPct: md >= 1227 && md <= 1231 ? 10 * (d - 26) : md === 101 ? 60 : 0, // Santa Rally: +10 % je Tag
    crash: md === 102,
    moon: md === 1230 || md === 1231,
    silvester: md === 1231,
    fireworks: (md === 1231 && h >= 23) || (md === 101 && h < 3),
    blei: md === 1230 || md === 1231 || md === 101,
    vows: jan,
    kieser: jan && d >= 2,
    newYear: now.getFullYear() + (dec ? 1 : 0),     // die Jahreszahl fürs Feuerwerk
  };
}
