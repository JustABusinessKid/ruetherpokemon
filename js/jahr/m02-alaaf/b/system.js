// Alaaf & Ahoi, Agent B: das System des Monats, „Die Session“. Eigener Teil im Spielstand (save.jahr['m02-alaaf'].sys):
//   Kölschkranz (statt Glücksrad-Zugabe an den Kölsch-Buden), Krawatten-Minispiel (Weiberfastnacht), Büttenrede (Sitzung, nur ein Gag
//   mit Tusch), Kater-Bildschirm und Fischessen (Aschermittwoch), Sturz des Dreigestirns (legendärer Jeck nach Wahl) und dauerhaft
//   „Stefan ruft: Heute Abend Küstenbengel?“ nach Missionen.
// Regeln stehen als reine Funktionen oben (Tests: test/jahr/m02-alaaf-b-system.test.mjs), DOM nur in Funktionen, die die Oberfläche ruft.
import { von } from '../../kern.js';
import { ART } from './kampf.js';
import { KRAWATTE, krawatteScreen } from './krawatte.js';

export const KRANZ = { n: 11, ms: 3_600_000, sats: 11, wackel: 5 }; // elf Kölsch je Kranz, nach einer Stunde Pause räumt der Köbes ab
export const RUF = { ab: '2027-02-11', jede: 3, sats: 300 };        // Stefan ruft nach jeder dritten Mission, höchstens einmal am Tag
export const FISCH_SATS = 500;
export const CODE = { id: 'm02-kamellecode', inv: 'kamellecode', cost: 1111 };
const fmt = n => n.toLocaleString('de-DE');
const int = (v, min, max) => (Number.isFinite(+v) ? Math.max(min, Math.min(max, Math.floor(+v))) : min);

export function clean(raw) {
  const r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return {
    koelsch: int(r.koelsch, 0, 99_999), kranz: int(r.kranz, 0, KRANZ.n - 1), kranzAt: int(r.kranzAt, 0, 1e14), kraenze: int(r.kraenze, 0, 9999),
    krawatte: int(r.krawatte, 0, KRAWATTE.n), buette: r.buette === true, kater: r.kater === true, fisch: r.fisch === true, sturz: r.sturz === true,
    rufZ: int(r.rufZ, 0, 1e9), zusagen: int(r.zusagen, 0, 1e6),
  };
}

// Ein Kölsch an der Bude zum Zeitpunkt t: das n-te im Kranz bringt (n − 1) × 11 Sats dazu, ab dem fünften wackelt die Karte,
// das elfte leert den Kranz (ein Strüßjer). Wer länger als eine Stunde nichts trinkt, fängt einen neuen Kranz an.
export function koelsch(st, t) {
  if (st.kranz && t - st.kranzAt > KRANZ.ms) st.kranz = 0;
  const n = st.kranz + 1, voll = n >= KRANZ.n;
  st.koelsch++; st.kranzAt = t; st.kranz = voll ? 0 : n;
  if (voll) st.kraenze++;
  return { n, bonus: KRANZ.sats * (n - 1), wackelt: n >= KRANZ.wackel, voll };
}

let wackelT = 0;
function wackeln() { // die Karte schwankt, sobald man wieder draufschaut (wie beim dritten Glühwein)
  const w = typeof document === 'undefined' ? null : document.querySelector('.map-wrap');
  if (!w) return;
  w.classList.add('m02b-wackel');
  clearTimeout(wackelT); wackelT = setTimeout(() => w.classList.remove('m02b-wackel'), 9000);
}

const szene = (bild, text) => `<div class="m02b-szene"><img src="${bild}" alt=""><p>${text}</p></div>`;

// Sitzung: Christian in der Bütt. Nichts zu drücken außer „Tusch!“, keine Wertung.
export const BUETT = [
  'Leev Jecke! Ich war Vice-President der Deutschen Bank. Heute bin ich Bauer. Das ist ein Aufstieg von 70 Prozent.',
  'Meine Frau hat M&Ms, die sind älter als diese Session. Bei uns gelten die als Kamelle.',
  'Der Micha baut aus einer PS3 eine Hardware-Wallet. Der Prinz hat sie schon gekauft. Als Kurs.',
  'Der Viktor geht als Wunderbaum. Hildegard sagt, das ist kein Kostüm, das ist eine Maßnahme.',
  'Und wenn die Mutter ruft: Junge, komm mal her! Dann kommt der Bauer. Auch mit Dreschflegel.',
];
export async function buettenrede(api) {
  for (const text of BUETT) {
    await api.popup({ title: 'Büttenrede', html: szene('sprites/christian.png', `„${text}“`), buttons: [{ label: 'Tusch!', primary: true }] });
    api.sfx('win'); api.haptic([40, 40, 120]);
  }
  await api.popup({ title: 'Büttenrede', html: szene('sprites/hildegard.png', '„Dreimol Kölle Alaaf! Und jetzt runter von der Bütt, Junge.“') });
  api.state.buette = true;
  api.save();
}

export async function stefanRuft(api) {
  const ja = (await api.popup({ title: 'Stefan ruft', html: szene('art/boss-stefan.png', '„Heute Abend Küstenbengel? Die Rubberts haben schon reserviert.“'), buttons: [{ label: 'Ja', primary: true }, { label: 'Nein' }] })) === 0;
  if (ja) { api.state.zusagen++; api.sats.add(RUF.sats); api.sfx('coin'); api.toast(`Stefan: „Stark. Ich bestell für alle die Empfehlung des Hauses.“ +${RUF.sats} Sats`, { icon: 'coin', kind: 'sats' }); }
  else api.toast('Stefan: „Schade. Dann nehm ich deine Portion mit.“');
  api.save();
  return ja;
}

// Moshe läuft als Händler über die Karte (Kartendeko, welt.js): derselbe Kurs wie im Shop, er kostet Sats und bringt nichts.
export const codeText = 'Danke für Ihren Einkauf. Modul 1 startet am 11.11. Alle anderen auch.';
export async function haendler(api) {
  if (api.inv.get(CODE.inv)) return api.toast('Moshe: „Sie haben schon gebucht. Empfehlen Sie mich weiter.“');
  const i = await api.popup({ title: 'Der Kamelle-Code', html: szene('sprites/moshe.png', `„In elf Modulen zur eigenen Kamelle. Nur in dieser Session, nur noch elf Plätze.“ Der Kurs kostet ${fmt(CODE.cost)} Sats.`), buttons: [{ label: `Buchen (${fmt(CODE.cost)} Sats)`, primary: true }, { label: 'Kein Interesse' }] });
  if (i !== 0) return;
  if (!api.sats.take(CODE.cost)) return api.toast('Moshe: „Dann eben Ratenzahlung.“ Zu wenig Sats.');
  api.inv.add(CODE.inv); api.sfx('coin'); api.toast(codeText);
  api.save();
}

const kranzStand = (api, st) => api.popup({ title: 'Kölschkranz', icon: 'beer', html: `<p class="sub">Der Köbes fragt nicht, er stellt nach. Jede Kölsch-Bude ist ein Kölsch: Das zweite bringt ${KRANZ.sats} Sats dazu, das dritte ${KRANZ.sats * 2}, das elfte ${KRANZ.sats * (KRANZ.n - 1)} und ein Strüßjer. Ab dem fünften wackelt die Karte. Eine Stunde ohne Kölsch, und der Köbes räumt den Kranz ab.</p>
  <p class="m02b-kranz">${Array.from({ length: KRANZ.n }, (_, i) => `<i class="${i < st.kranz ? 'voll' : ''}"></i>`).join('')}</p>
  <p class="sub">Im Kranz: ${st.kranz} von ${KRANZ.n} · Kölsch insgesamt: ${fmt(st.koelsch)} · Kränze geleert: ${st.kraenze}</p>` });

// Screen des Systems: an Aschermittwoch der Kater-Bildschirm mit Fischessen, sonst das Krawatten-Minispiel
const KATER = ['christian', 'hildegard', 'micha', 'viktor', 'ramona'];
function katerHtml(st) {
  return `<div class="m02b-kater${st.fisch ? ' satt' : ''}">
    <h3>Aschermittwoch</h3>
    <div class="m02b-kater-reihe">${KATER.map(id => `<div class="frame r-normal"><img src="sprites/${id}.png" alt=""></div>`).join('')}</div>
    ${st.fisch
    ? `<img class="m02b-kater-fisch" src="${ART}fx-fischplatte.png" alt=""><p>Hildegard: „Hering. Der hilft gegen alles. Junge, iss!“</p><p>Der Kater ist weg. Die Session auch.</p><button class="primary m02b-kater-go">Zurück</button>`
    : `<p>Am Aschermittwoch ist alles vorbei. Das Konfetti ist gekehrt, die Kölsch-Buden sind zu, die Karte dreht sich noch.</p>
       <p>Christian: „Ich faste. Kein Dosenbier bis Ostern. Plus 70 Prozent Disziplin.“</p><p>Viktor: „Den Duftbaum behalte ich an.“</p>
       <button class="primary m02b-kater-go">Zum Fischessen</button>`}
  </div>`;
}

let kw = null, kwEl = null, katerEl = null, rufOffen = false; // rufOffen: Stefan will fragen, sobald Ruhe ist (nur im Speicher)
export const system = {
  clean,
  // Fasst den Spielstand nur an, wenn etwas zu tun ist (nach dem Monat läuft der Takt weiter, für „Stefan ruft“)
  tick(api) {
    if (api.z.tag.aschermittwoch && !api.state.kater) { api.state.kater = true; api.save(); api.open(); return; } // einmal: Kater-Bildschirm
    if (rufOffen) { rufOffen = false; stefanRuft(api); }
  },
  sections(api) {
    const st = api.state, t = api.z.teil, out = [];
    if (t.karneval) out.push({ id: 'kranz', title: 'Kölschkranz', text: `${st.kranz} von ${KRANZ.n} Kölsch im Kranz. Jede Kölsch-Bude zählt, der Köbes stellt nach.`, go: 'Stand', face: 'christian' });
    if (t.weiber) out.push({ id: 'krawatte', title: 'Weiberfastnacht: Krawatten abschneiden', face: 'hildegard', go: 'Schnippeln', done: st.krawatte >= KRAWATTE.n,
      text: st.krawatte ? `Bestwert: ${st.krawatte} von ${KRAWATTE.n} Krawatten.` : 'Hildegard und Ramona gegen Christians Vice-President-Krawatte.' });
    if (t.sitzung) out.push({ id: 'buette', title: 'Sitzung: Büttenrede', face: 'christian', go: 'Zuhören', done: st.buette, text: st.buette ? 'Gehört. Der Tusch sitzt.' : 'Christian steigt in die Bütt. Mit Tusch.' });
    if (api.z.tag.aschermittwoch) out.push({ id: 'kater', title: 'Aschermittwoch', face: 'hildegard', go: st.fisch ? 'Ansehen' : 'Zum Fischessen', done: st.fisch, text: st.fisch ? 'Hering gegessen. Alles vorbei.' : 'Kater. Hildegard hat Fisch gemacht.' });
    return out;
  },
  onSection(id, api) {
    if (id === 'kranz') kranzStand(api, api.state);
    else if (id === 'buette') buettenrede(api);
    else api.open();
  },
  screen: {
    mount(el, api) {
      el.innerHTML = '<div class="m02b-view-kw"></div><div class="m02b-view-kater"></div>';
      kwEl = el.firstChild; katerEl = el.lastChild;
      kw = krawatteScreen(kwEl, api, ART);
      katerEl.addEventListener('click', e => {
        if (!e.target.closest('.m02b-kater-go')) return;
        const st = api.state;
        if (st.fisch) return api.back();
        st.fisch = true; api.sats.add(FISCH_SATS); api.sfx('coin'); api.save();
        api.toast(`Fischessen bei Hildegard: +${FISCH_SATS} Sats`, { icon: 'coin', kind: 'sats' });
        katerEl.innerHTML = katerHtml(st);
      });
    },
    show(api) {
      const kater = api.z.tag.aschermittwoch;
      kwEl.hidden = kater; katerEl.hidden = !kater;
      if (kater) katerEl.innerHTML = katerHtml(api.state); else kw.start();
    },
  },
  on: {
    stop(e, api) { // Kölsch-Bude: der Köbes stellt nach
      if (!api.z.teil.karneval) return;
      const k = koelsch(api.state, +api.now());
      api.sats.add(k.bonus);
      if (k.voll) api.coins.add(1);
      api.toast(k.voll ? `Kranz leer! Das elfte Kölsch: +${k.bonus} Sats und ein Strüßjer.` : k.n === 1 ? 'Der Köbes stellt dir ein Kölsch hin. Ungefragt.' : `Der Köbes stellt nach: ${k.n}. Kölsch, +${k.bonus} Sats.`, { icon: 'beer' });
      if (k.wackelt) wackeln();
    },
    arenaWin(e, api) { // erster Sieg über alle drei: legendärer Jeck nach Wahl
      if (e.arena !== 'm02-altermarkt' || api.state.sturz) return;
      api.state.sturz = true;
      api.pick('legendaer', 'jeck', 'Dreigestirn gestürzt');
      api.toast('Dreigestirn gestürzt: ein legendärer Jeck nach Wahl.', { icon: 'trophy', kind: 'achievement' });
      api.online.feed('hat das Dreigestirn gestürzt!');
    },
    quest(e, api) { // dauerhaft ab der Ostsee-Kur: nach jeder dritten Mission ruft Stefan (die Frage kommt, sobald Ruhe ist)
      if (+api.now() < von(RUF.ab)) return;
      const st = api.state;
      st.rufZ++;
      if (st.rufZ % RUF.jede === 0 && api.einmalAmTag('ruf')) rufOffen = true;
    },
  },
  sync: api => (api.state.koelsch ? { koelsch: api.state.koelsch } : {}),
};
