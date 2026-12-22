// Alaaf & Ahoi, Agent B: „Krawatten abschneiden“, das einzige Minispiel des Monats (Weiberfastnacht, ab 4.2.).
// Hildegard und Ramona schneiden abwechselnd, Christians Vice-President-Krawatte pendelt. Schnipp trifft, wenn die Krawatte gerade
// in der Mitte hängt. Elf Krawatten (jede schneller und knapper), drei Fehlschnitte, 45 Sekunden.
// Oben die Regeln ohne DOM (Test: test/jahr/m02-alaaf-b-system.test.mjs), unten die Ansicht für den Screen des Systems.

export const KRAWATTE = { n: 11, ms: 45_000, fehl: 3, sats: 111 };
export const periode = k => Math.max(1000, 1800 - 80 * k);          // ms für einmal hin und her, Krawatte k (0 = die erste)
export const zone = k => Math.max(0.26, 0.42 - 0.016 * k);         // so nah an der Mitte muss sie hängen (Ausschlag −1 bis 1)
export const pendel = (k, t) => Math.sin((2 * Math.PI * t) / periode(k));
export const wer = s => ((s.ab + s.fehl) % 2 ? 'ramona' : 'hildegard'); // wer als Nächste schneidet
export const neuesSpiel = () => ({ ab: 0, fehl: 0, over: false, grund: '' });
// Schnitt zum Zeitpunkt t (ms seit Start). Liefert { hit, wer } oder null, wenn das Spiel vorbei ist.
export function schnipp(s, t) {
  if (uhr(s, t)) return null;
  const w = wer(s), hit = Math.abs(pendel(s.ab, t)) <= zone(s.ab);
  if (hit) s.ab++; else s.fehl++;
  if (s.ab >= KRAWATTE.n) Object.assign(s, { over: true, grund: 'alle' });
  else if (s.fehl >= KRAWATTE.fehl) Object.assign(s, { over: true, grund: 'stumpf' });
  return { hit, wer: w };
}
// Zeit abgelaufen? Setzt das Ende und liefert, ob das Spiel vorbei ist.
export function uhr(s, t) {
  if (!s.over && t >= KRAWATTE.ms) Object.assign(s, { over: true, grund: 'zeit' });
  return s.over;
}
// Belohnung: 111 Sats je Krawatte über dem alten Bestwert (nichts zu holen durch Wiederholen)
export const lohn = (best, ab) => KRAWATTE.sats * Math.max(0, ab - best);

const SAGT = {
  hit: ['Die war von der Deutschen Bank!', 'Ich hab noch 70 Prozent mehr davon.', 'Die war Seide. Gefühlt.', 'Als Vice-President trägt man Ersatz.', 'Das setz ich ab.'],
  miss: ['Daneben. Der Kurs der Krawatte steigt.', 'Knapp. Wie mein Einstieg bei 60.000.', 'Die bleibt dran.'],
  ende: { alle: 'Elf Krawatten. Ich geh dann ohne.', stumpf: 'Die Scheren sind stumpf. Ich behalte den Rest.', zeit: 'Feierabend. Die Krawatte bleibt.' },
};
const pick = a => a[Math.floor(Math.random() * a.length)];

// Ansicht: mount baut das Gerüst einmal, start zeigt den Anfang. Läuft nur im Browser (aufgerufen vom Screen des Systems).
export function krawatteScreen(el, api, ART) {
  el.innerHTML = `<div class="m02b-kw">
    <p class="m02b-kw-info"></p>
    <div class="m02b-kw-buehne">
      <div class="frame r-normal m02b-kw-chef"><img src="sprites/christian.png" alt="Christian"></div>
      <div class="m02b-kw-ziel"></div>
      <div class="m02b-kw-tie"><i></i><b></b></div>
      <img class="m02b-kw-schere" src="${ART}schere.png" alt="">
    </div>
    <p class="m02b-kw-sagt"></p>
    <div class="m02b-kw-duo">
      <div class="frame r-normal" data-wer="hildegard"><img src="sprites/hildegard.png" alt="Hildegard"></div>
      <span class="m02b-kw-stand"></span>
      <div class="frame r-normal" data-wer="ramona"><img src="sprites/ramona.png" alt="Ramona"></div>
    </div>
    <button class="primary m02b-kw-go"></button>
  </div>`;
  const $ = q => el.querySelector(q), tie = $('.m02b-kw-tie'), go = $('.m02b-kw-go');
  let s = null, t0 = 0, raf = 0;
  const jetzt = () => performance.now() - t0;
  const stand = () => {
    $('.m02b-kw-stand').textContent = s ? `${s.ab} von ${KRAWATTE.n} · Fehlschnitte ${s.fehl}/${KRAWATTE.fehl} · ${Math.max(0, Math.ceil((KRAWATTE.ms - jetzt()) / 1000))} s` : `Bestwert ${api.state.krawatte} von ${KRAWATTE.n}`;
    for (const f of el.querySelectorAll('.m02b-kw-duo .frame')) f.classList.toggle('dran', !!s && !s.over && f.dataset.wer === wer(s));
  };
  function ende() {
    cancelAnimationFrame(raf);
    const sats = lohn(api.state.krawatte, s.ab);
    api.state.krawatte = Math.max(api.state.krawatte, s.ab);
    if (sats) { api.sats.add(sats); api.sfx('coin'); api.toast(`Weiberfastnacht: ${s.ab} Krawatten, +${sats.toLocaleString('de-DE')} Sats`, { icon: 'coin', kind: 'sats' }); }
    api.save();
    $('.m02b-kw-sagt').textContent = `Christian: „${SAGT.ende[s.grund]}“`;
    tie.style.transform = '';
    go.textContent = 'Nochmal';
    s = null; stand();
  }
  function bild() {
    if (!s) return;
    if (uhr(s, jetzt())) return ende();
    tie.style.transform = `translateX(${Math.round(pendel(s.ab, jetzt()) * 84)}px)`;
    stand();
    raf = requestAnimationFrame(bild);
  }
  go.addEventListener('click', () => {
    if (!s) { // Start
      s = neuesSpiel(); t0 = performance.now();
      go.textContent = 'Schnipp!'; $('.m02b-kw-sagt').textContent = 'Christian: „Finger weg von der Krawatte.“';
      el.style.setProperty('--m02b-zone', `${Math.round(zone(0) * 84)}px`);
      return bild();
    }
    const r = schnipp(s, jetzt());
    if (!r) return;
    api.sfx(r.hit ? 'glas' : 'breakout'); api.haptic(r.hit ? [30] : [80]);
    $('.m02b-kw-sagt').textContent = r.hit ? `${r.wer === 'ramona' ? 'Ramona' : 'Hildegard'} schneidet. Christian: „${pick(SAGT.hit)}“` : `Christian: „${pick(SAGT.miss)}“`;
    tie.classList.remove('ab'); void tie.offsetWidth; if (r.hit) tie.classList.add('ab');
    el.style.setProperty('--m02b-zone', `${Math.round(zone(s.ab) * 84)}px`);
    if (s.over) ende();
  });
  return {
    start() {
      cancelAnimationFrame(raf); s = null; tie.style.transform = '';
      $('.m02b-kw-info').textContent = `Weiberfastnacht: Hildegard und Ramona schneiden abwechselnd. Drück „Schnipp!“, wenn die Krawatte in der Mitte hängt. ${KRAWATTE.sats} Sats je Krawatte über deinem Bestwert.`;
      $('.m02b-kw-sagt').textContent = 'Christian: „Das ist meine Vice-President-Krawatte.“';
      go.textContent = 'Los'; stand();
    },
  };
}
