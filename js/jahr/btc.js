// Echter BTC-Kurs im Spiel (Jahr 2027, ab 1.1.): die Effekte. Kein Monat des Plans, sondern ein Dauer-Baustein des Fundaments, der über
// dieselben Haken läuft wie ein Monat (js/jahr/index.js hängt ihn mit intern: true ein). Der Kurs kommt aus der Online-Welt
// (state.json, js/kurs.js); z.kurs ist null, solange keiner da ist (lokal, offline, Ticker ausgefallen): dann passiert hier nichts.
// Monate lesen den Kurs über api.kurs() bzw. z.kurs und bauen an dieser Datei nichts.
export const BTC = {
  christian: 1.15,  // grüner Tag: Christian ist im Kampf 15 % stärker
  viktor: 3,        // roter Tag: Viktor taucht dreimal so oft auf („Crash-Gerücht“)
  steuer: 2,        // grüner Tag: Stefans Übergewinnsteuer in der Kieser-Arena 20 % statt 10 %
  regen: 2100,      // Allzeithoch: Sats-Regen, einmal je Tag
  hp: [0.75, 1.5],  // Tachionenbitcoin: HP × (Kurs / Kurs vom 1.1.), in diesen Grenzen
};
const pct = n => `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} %`;
const clamp = (n, [a, b]) => Math.min(b, Math.max(a, n));
// HP-Faktor des Tachionenbitcoin aus dem Kurs (1 = ohne Kurs)
export const tachionenHp = k => (k?.start > 0 ? Math.round(clamp(k.eur / k.start, BTC.hp) * 100) / 100 : 1);

export default {
  battle({ z, arena, team }) {
    const k = z.kurs;
    if (!k) return null;
    return {
      ...(k.gruen && team.includes('christian') && { units: { christian: BTC.christian } }),
      ...(k.gruen && arena.id === 'kieser' && { tax: BTC.steuer }),
      ...(arena.boss === 'tachionen' && { hp: tachionenHp(k) }),
    };
  },
  price: z => (z.kurs?.rabatt ? 1 - z.kurs.rabatt / 100 : 1), // ab −10 % am Tag: Shop-Rabatt in Höhe des Kursverlusts, höchstens 30 %
  band: z => (z.kurs?.rabatt ? { face: 'christian', title: `Kurs ${pct(z.kurs.change)}: Shop −${z.kurs.rabatt} %`, text: 'Christian kauft den Dip. Du auch?' } : null),
  spawn: z => (z.kurs?.rot ? { weights: { viktor: BTC.viktor } } : null),
  news(z) {
    const k = z.kurs;
    if (!k) return [];
    return [
      ...(k.ath ? ['Allzeithoch! Sats-Regen für alle.'] : []),
      ...(k.gruen ? [`Grüner Tag (${pct(k.change)}): Christian ist heute stärker.`] : []),
      ...(k.rot ? [`Crash-Gerücht (${pct(k.change)}): Viktor steht wieder vor der Börse.`] : []),
      ...(k.rabatt ? [`Kurs ${pct(k.change)}: im Shop alles ${k.rabatt} % billiger.`] : []),
    ];
  },
  mix(z) {
    const k = z.kurs;
    if (k?.rot) return { viktor: { appear: ['Ich hab da ein Crash-Gerücht gehört.', 'Morgen ist alles weg. Sagt einer, der einen kennt.'], fight: ['Das Gerücht stimmt. Ich stand vor der Börse.'] }, christian: { fight: ['Rot ist nur eine Farbe. Ich kaufe nach.'] } };
    if (k?.gruen) return { christian: { appear: ['Grüner Tag. Hab ich gesagt.'], fight: ['Der Kurs gibt mir recht.'] } };
    return null;
  },
  system: {
    clean(raw) { const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; return { regen: typeof r.regen === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.regen) ? r.regen : '' }; },
    // Allzeithoch: einmal je Tag Sats-Regen (die Feed-Meldung schreibt die GitHub Action). Ohne Kurs wird der Spielstand nicht angefasst.
    tick(api) {
      const k = api.kurs();
      if (!k?.ath || api.busy() || api.state.regen === k.tag) return;
      api.state.regen = k.tag;
      api.sats.add(BTC.regen);
      api.fx.regen(21);
      api.sfx('coin');
      api.toast(`Allzeithoch! Sats-Regen: +${BTC.regen.toLocaleString('de-DE')} Sats`, { icon: 'coin', kind: 'sats' });
      api.save();
    },
  },
};
