// Ibiza-Welt, Paket „weltlauf“: der Morgen nach einem gewürfelten Ereignis. Bedingung gestern (Rahmen, uhr.js): Beide Spieler sehen dasselbe, auch wer
// gestern nicht dabei war. Die Figuren stehen in pannen.js; hier bekommen sie ihren Vormittag danach und den Spruch dazu.
const STROM = 'weltlauf-stromausfall', STREIK = 'weltlauf-streik', MAGEN = 'weltlauf-magen', LOTSEN = 'weltlauf-fluglotsen';
const DANACH = {
  'weltlauf-elektriker': { gestern: STROM, von: '09:00', bis: '12:00', e: { ort: 'lobby-palace.rezeption', als: { hand: 'klemmbrett' }, tut: 'schreibt den Bericht über gestern' },
    rede: { sagt: 'Der Bericht über gestern. Ursache: vierhundert Föhne. Maßnahme: neue Sicherung. Kosten: siehe Anlage. Ich bin die Anlage.', wahl: [
      { text: 'Ich habe nicht geföhnt.', wenn: { einmal: 'weltlauf-zeuge' }, chance: { basis: 0.6, zustand: { nass: -0.4 } }, wirkung: { einmal: 'weltlauf-zeuge' }, gut: { sagt: 'Endlich ein Zeuge. Hier unterschreiben. Dafür gibt es einen Gutschein, den ich gestern im Dunkeln gefunden habe.', wirkung: { gib: { 'weltlauf-gutschein': 1 }, ruf: { personal: 1 } } }, schlecht: { sagt: 'Zimmer 3102. Laut Zähler: zweimal. Mit Kaltstufe.', wirkung: { laune: -1 } } },
      { text: 'Weitermachen.' }] } },
  'weltlauf-streikposten': { gestern: STREIK, von: '08:30', bis: '10:30', e: { ort: 'platz-lobby-west', als: { bewegt: 'tanzt', hand: null }, tut: 'tanzt sich wieder ein' },
    rede: { sagt: 'Wir haben gewonnen. Acht Cent mehr, und der Ententanz nur noch bis vier. Heute üben wir ihn wieder ein. Aus Trotz.', wahl: [
      { text: 'Mittanzen', wenn: { einmal: 'weltlauf-trotztanz' }, wirkung: { einmal: 'weltlauf-trotztanz', laune: 6, dauert: 10, erholung: -3, zaehle: 'nett', effekt: { art: 'steigt', was: 'note', gruppe: true }, tagebuch: 'Den Ententanz mitgetanzt. Aus Solidarität. Acht Uhr dreißig.' }, sagt: 'Sechs Animateure und ihr. Um die Uhrzeit. Ein Rentner filmt.' }, { text: 'Glückwunsch.' }] } },
  'weltlauf-arzt': { gestern: MAGEN, von: '08:30', bis: '11:00', e: { ort: 'lobby-palace.lounge', tut: 'zählt die Genesenen' },
    rede: { sagt: 'Einundvierzig waren es gestern. Vierzig sitzen wieder am Buffet. Einer sucht noch den Ausgang vom Bad.', wahl: [
      { text: 'War es der Eiersalat?', wenn: { einmal: 'weltlauf-eiersalat' }, wirkung: { einmal: 'weltlauf-eiersalat', kater: -10, satt: 4 }, sagt: 'Ich darf es nicht sagen. Hier, Zwieback. Und nehmen Sie heute die Nudeln.' }, { text: 'Gute Besserung.' }] } },
  'weltlauf-gestrandet': { gestern: LOTSEN, von: '08:30', bis: '11:00', e: { ort: 'vorfahrt-palace', tut: 'fliegt heute wirklich' },
    rede: { sagt: ['Heute fliegen wir. Steht auf der Tafel. Gestern stand das auch auf der Tafel.', 'Eine Nacht auf dem Koffer. Mein Rücken ist jetzt Handgepäck.'], wahl: [{ text: 'Guten Flug!', wenn: { einmal: 'weltlauf-gutenflug' }, wirkung: { einmal: 'weltlauf-gutenflug', gib: { dosenbier: 1 }, laune: 2 }, sagt: 'Danke. Hier, das darf nicht durch die Kontrolle.' }, { text: 'Bleibt doch noch.' }] } },
};
export const mitDanach = f => {
  const D = DANACH[f.id];
  if (!D) return f;
  const wenn = { gestern: D.gestern, nicht: { ereignis: D.gestern } };
  return { ...f, tag: [...f.tag, { von: D.von, ...D.e, wenn }, { von: D.bis, weg: true, wenn }], rede: [{ wenn: { tut: D.e.tut }, ...D.rede }, ...(f.rede || [{ sagt: 'Gerade nicht.' }])] };
};
