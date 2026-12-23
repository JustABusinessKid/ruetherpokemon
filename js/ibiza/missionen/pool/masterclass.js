// „Masterclass Ibiza“ im Kongresszentrum, Saal Es Vedrà (bis zu drei Rüther). Rückbezug auf den März (js/jahr/m03-expo): Moshe hat „nur
// noch zwölf Plätze“, also bringen die Rüthers zwölf Leute. Eigene Mechanik: Gefolge.
//   Urlauber aus den kleinen Sälen laufen dem nächsten Rüther nach wie Enten, im Gänsemarsch: Kegelclub und Reisegruppe jedem, die Damen
//   der Wassergymnastik nur dem mit Kuchen, Engländer nur dem mit Dosenbier. Wer den Anschluss verliert, geht zurück.
//   Wer durch die Saaltür kommt, setzt sich und zählt. Closer greifen sich, wen sie sehen: den Rüther an der Spitze oder einen aus dem
//   Gefolge (der geht danach heim). Wer allein herumläuft, interessiert sie nicht.
//   Die letzten drei Plätze (ab LOCKER Leuten) spielen sich andersherum: Moshe wittert den Ausverkauf und zieht selbst los. Er läuft dem
//   nächsten Rüther nach („Sie sehen aus wie Nummer zehn!“), und sein Megafon hängt ihm jeden Urlauber in MEGA Feldern an die Kette, ganz
//   ohne Kuchen und Bier. Wer gerade einem Rüther folgte, bleibt stehen und guckt, wer da brüllt: Jetzt zählt nur noch die Kette.
//   Solange der Chef selbst verkauft, halten sich die Closer raus. Man läuft also vor Moshe her, an den Sälen vorbei und zurück
//   in den Saal (das Megafon geht erst draußen an): zu weit weg, und er bleibt stehen; zu nah, und er lässt einen unterschreiben.
//   Sitzen zwölf, fehlt noch die Durchsage am Rednerpult, und jetzt passt Moshe auf (außer er dreht sich gerade zur Leinwand).
//   Oben läuft die Uhr: Im Saal wird unterschrieben. Weggenommene Kugelschreiber bringen Zeit.
import { buehne } from '../buehne.js';
import { A, BASIS, sagt, melde, start, nachschub } from './gemeinsam.js';
import { ansage, bei, nah } from '../ansage.js';

export const GEFOLGE = { 'iw-kegler': null, 'iw-busgast': null, 'iw-dame': 'kuchen', 'iw-englaender': 'bier' }; // was der Anführer tragen muss
const CLOSER = new Set(['iw-closer', 'iw-einlass']), RUHIG = new Set(['patrol', 'suspicious', 'investigate', 'distracted']);
const ZEIT = { 1: 2.4, 2: 1.4 }; // allein oder zu zweit läuft die Uhr der Unterschriften langsamer
export const LEUTE = 12, LOCKER = 9, MEGA = 7, KOEDER = 7;
const BUEHNE = [[5, 5, 5000, 90], [11, 5, 5000, 90]], KAMERA = { a: 7000, b: 5500, dir: 270 }, M_TEMPO = 2, KETTE = 2.8;
const AN = 2.3, AB = 7, GEDULD = 4000, BERATEN = 5000, GREIF = 800;
const imSaal = (x, y) => x < 16 && y < 15; // wer auf der Türschwelle steht (Reihe 13 und 14), ist drin
export const gefolgeVon = (st, u) => st.enemies.filter(e => e.fg?.chef === u.i && !e.fg.da);
// Freie Plätze: zwischen und neben den Stuhlblöcken, von vorn nach hinten
const PLAETZE = [[2, 6], [4, 6], [6, 6], [10, 6], [12, 6], [14, 6], [3, 8], [5, 8], [7, 8], [10, 8], [12, 8], [14, 8], [2, 10], [5, 10], [11, 10], [13, 10]];
const ZAHLWORT = ['ausverkauft', 'einen Platz', 'zwei Plätze', 'drei Plätze', 'vier Plätze', 'fünf Plätze', 'sechs Plätze', 'sieben Plätze', 'acht Plätze', 'neun Plätze', 'zehn Plätze', 'elf Plätze'];

// Was jetzt dran ist, immer für den nächsten Rüther, der gerade nichts tut: eine Gruppe abholen (erst die, die nichts dafür wollen), in den Saal führen,
// vor Moshe herlaufen, ans Pult
const WER = { 'iw-kegler': 'Kegelclub', 'iw-busgast': 'Reisegruppe', 'iw-dame': 'Damen', 'iw-englaender': 'Engländer' }, HOLT = { kuchen: ['k', 'Kuchen für die Damen holen: Buffet'], bier: ['b', 'Bier für die Engländer holen: Empfang'] };
const SAAL = { x: 8, y: 7, art: 'q-mikro' }, STEHT = new Set(['folgt', 'patrol']);
const fuer = (st, u, leute) => {
  const S = st.iw, zug = gefolgeVon(st, u), offen = leute.filter(e => e.fg.chef == null), an = e => ({ ...bei(e, { art: A('gast') }), wer: u.i });
  const neben = zug.length && offen.find(e => e.type === zug[0].type && Math.hypot(e.x - u.x, e.y - u.y) < 5);
  if (neben) return { text: `${WER[neben.type]}: den Rest auch noch mitnehmen`, zu: [an(neben)] };
  if (zug.length) return { text: `${WER[zug[0].type]} mitnehmen: Saal Es Vedrà`, zu: [{ ...SAAL, wer: u.i }] };
  if (!offen.some(e => e.type === S.plan[u.i])) S.plan[u.i] = nah(st, u, offen.filter(e => !S.plan.some((p, i) => p === e.type && i !== u.i))).sort((a, b) => !!GEFOLGE[a.type] - !!GEFOLGE[b.type])[0]?.type;
  const typ = S.plan[u.i], brauch = GEFOLGE[typ];
  if (!typ) return null;
  if (brauch && u.thing !== brauch) return { text: HOLT[brauch][1], zu: st.objs.filter(o => o.ch === HOLT[brauch][0]).map(o => ({ ...o, wer: u.i })) };
  return { text: `${WER[typ]} abholen: danebenstellen`, zu: nah(st, u, offen.filter(e => e.type === typ)).slice(0, 1).map(an) };
};
const zeigt = st => {
  const S = st.iw, frei = st.units.filter(x => !x.busy && !x.intent && !x.path.length && !x.held && !x.down), m = st.enemies.find(e => e.type === 'iw-moshe');
  const leute = st.enemies.filter(e => e.fg && !e.gone && !e.fg.da && !e.fg.bis && STEHT.has(e.state)), pult = st.objs.find(o => o.ch === 'm');
  if (S.voll) return st.regie.kegel.has(pult.y * st.w + pult.x + 1) ? { text: 'Warten, bis Moshe zur Leinwand schaut', zu: [{ x: 1, y: 8 }] } : { text: 'Durchsage: Mikrofon am Rednerpult', zu: [pult] };
  if (S.zieht) {
    const [u] = nah(st, m, st.units.filter(x => !x.held)), rest = leute.filter(e => e.fg.chef !== 'moshe');
    if (!u) return { text: 'Moshe lässt unterschreiben' };
    if (!rest.length || leute.length - rest.length + st.brought >= LEUTE) return { text: leute.length ? 'Moshe bringt sie rein: Platz machen' : 'Kurz warten: Gleich hält ein Reisebus', zu: [{ ...SAAL, wer: u.i }] };
    return { text: 'Vor Moshe herlaufen: zu den Urlaubern', zu: nah(st, u, rest).slice(0, 1).map(e => ({ x: Math.floor(e.x), y: 16, wer: u.i, art: A('gast') })) };
  }
  for (const u of frei.length ? frei : [st.units[st.regie.wer]]) { const w = fuer(st, u, leute); if (w) return w; }
  return { text: 'Die anderen sind schon unterwegs' };
};
const leuteFuer = (st, ding) => st.enemies.some(e => GEFOLGE[e.type] === ding && !e.gone && !e.fg?.da);
const regie = {
  sieht(st, e, u) {
    if (st.time < st.iw?.satt[e.i]) return false; // hat gerade erst jemanden festgequatscht
    if (e.type === 'iw-moshe' && (st.iw?.voll || !st.mission.flyer)) return !!st.iw?.voll; // auf der Bühne freut er sich über jeden Teilnehmer, bis der Saal voll ist
    if (e.type in GEFOLGE || (st.iw?.zieht && CLOSER.has(e.type))) return false; // verkauft der Chef selbst, halten sich die Closer raus
    return CLOSER.has(e.type) || e.type === 'iw-moshe' ? gefolgeVon(st, u).length > 0 : true;
  },
  // Geworfener Kuchen, geworfenes Bier: Der nächste Closer kümmert sich darum (und man hat die Hände wieder frei)
  wurf(st, p, ev, K) {
    const c = st.enemies.filter(e => (CLOSER.has(e.type) || (e.type === 'iw-moshe' && st.mission.flyer)) && RUHIG.has(e.state) && K.dist(e, p) <= p.r).sort((a, b) => K.dist(a, p) - K.dist(b, p))[0];
    ev.push({ type: 'noise', kind: 'fizz', x: p.x, y: p.y, r: p.r, enemies: c ? [c.i] : [] });
    if (c) K.setTask(st, c, { kind: 'imbiss', to: { x: p.x, y: p.y }, near: 1, ms: p.ms }, ev, 'Verpflegung! Endlich!');
    return true;
  },
  vorab(st, dt, ev, K) {
    const S = start(st, () => { const mehr = ZEIT[st.units.length] || 1; st.oven.ms *= mehr; st.oven.until *= mehr; for (const e of st.enemies) if (e.type in GEFOLGE) e.opt = { ...e.opt, ansprechbar: true }, e.fg = { chef: null, heim: { x: Math.floor(e.x), y: Math.floor(e.y) }, weg: 0, seh: 0, bis: 0, da: false, ko: 0, neu: 0 }; return { reihe: [], platz: 0, plan: [], satt: {} }; });
    for (const u of st.units) if (u.thing && !leuteFuer(st, u.thing)) u.thing = null; // keiner mehr da, der Kuchen oder Bier will: aufgegessen, Hände frei
    for (const u of st.units) u.slowK = gefolgeVon(st, u).length ? 0.85 : 1; // mit Gefolge so, dass alle mitkommen
    for (const e of st.enemies) if (e.state === 'talk') S.satt[e.i] = e.type === 'christian' ? 1e9 : st.time + 40_000;
    nachschub(st, ev);
    const pult = st.objs.find(o => o.ch === 'm');
    if (!S.voll && st.brought >= LEUTE) { S.voll = true; melde(ev, 'Zwölf sitzen. Einer ans Rednerpult: Schaut Moshe zur Leinwand, ist der Weg frei.'); }
    const moshe = st.enemies.find(e => e.type === 'iw-moshe'), jagt = mosheZieht(st, S, moshe, dt, ev, K);
    pult.cdUntil = S.voll ? 0 : st.time + 1000; // vorher ist das Mikrofon besetzt: Moshe redet
    if (S.voll && pult.count) { st.brought = st.mission.objective.n; return; }
    const leute = st.enemies.filter(e => e.fg && !e.gone), wachen = st.enemies.filter(e => CLOSER.has(e.type) && RUHIG.has(e.state) && !e.away && !(e.calmUntil > st.time));
    S.reihe = S.reihe.filter(e => e.fg.chef != null && !e.fg.da);
    for (const e of leute) {
      const F = e.fg, speed = K.enemySpeed(st, e), geh = (x, y, nah = 0) => { if (st.time >= F.neu) { F.neu = st.time + 350; e.path = K.pathTo(st, e, x, y, nah) || []; } if (e.path.length) K.walk(e, (F.chef === 'moshe' ? KETTE : speed) * (F.weg ? 1.25 : 1), dt); };
      if (e.state === 'ko') { if ((F.ko += dt) > 9000) Object.assign(e, { state: 'folgt', tied: false, hp: e.maxHp }), F.ko = 0; continue; } // niemand bleibt liegen, sonst fehlt er am Ende
      if (e.state === 'patrol') Object.assign(e, { state: 'folgt', path: [], goal: null });
      if (e.state !== 'folgt') continue;
      if (F.da) { if (F.sitz) geh(...F.sitz); continue; }
      if (jagt && F.chef !== 'moshe' && !imSaal(moshe.x, moshe.y) && K.dist(e, moshe) <= MEGA) { S.reihe = S.reihe.filter(x => x !== e); S.reihe.push(e); Object.assign(F, { chef: 'moshe', weg: 0, bis: 0, seh: 0 }); sagt(ev, e, K.line(st, e, 'mega')); }
      else if (!jagt && F.chef === 'moshe') F.chef = null;
      if (F.bis) { // wird gerade beraten
        if (st.time < F.bis) { K.turnTo(e, K.angTo(e, F.bei), dt * 2); continue; }
        F.bis = 0; F.weg = 0; // fertig beraten: läuft der Gruppe wieder nach
      }
      const brauch = GEFOLGE[e.type], taugt = u => !u.down && (!brauch || u.thing === brauch);
      if (F.chef == null) {
        const u = !jagt && st.units.filter(x => taugt(x) && K.dist(x, e) <= AN + (brauch ? 1 : 0)).sort((a, b) => K.dist(a, e) - K.dist(b, e))[0];
        if (u) { // einer kommt mit, also kommt die ganze Gruppe mit
          for (const x of leute) if (x === e || (x.type === e.type && x.fg.chef == null && !x.fg.da && !x.fg.bis && x.state === 'folgt' && K.dist(x, e) < 6)) { Object.assign(x.fg, { chef: u.i, weg: 0 }); S.reihe.push(x); }
          sagt(ev, e, K.line(st, e, 'mit'));
        }
        else { if (Math.floor(e.x) !== F.heim.x || Math.floor(e.y) !== F.heim.y) geh(F.heim.x, F.heim.y); continue; }
      }
      const u = F.chef === 'moshe' ? moshe : st.units[F.chef], zug = S.reihe.filter(x => x.fg.chef === F.chef && !x.fg.bis), vorn = zug[zug.indexOf(e) - 1] || u, w = K.dist(e, vorn);
      const hin = F.chef === 'moshe' || taugt(u);
      if (!hin || w > (F.chef === 'moshe' ? AB + 4 : AB)) { if ((F.weg += dt) > (hin ? GEDULD : 1200)) { F.chef = null; F.weg = 0; e.path = []; sagt(ev, e, K.line(st, e, hin ? 'verloren' : 'leer')); continue; } } else F.weg = 0;
      if (w > 1.05) geh(Math.floor(vorn.x), Math.floor(vorn.y), 1); else { e.path = []; K.turnTo(e, K.angTo(e, vorn), dt); }
      if (imSaal(e.x, e.y)) { // durch die Tür: zählt
        F.da = true; F.chef = null; F.sitz = PLAETZE[S.platz++ % PLAETZE.length]; F.neu = 0; if (st.brought < LEUTE) st.brought++;
        const rest = LEUTE - st.brought, m = moshe;
        ev.push({ type: 'bring', unit: u === moshe ? 0 : u.i, thing: 'gast', total: st.brought, x: e.x, y: e.y });
        sagt(ev, e, K.line(st, e, 'da'));
        if (m && m.state !== 'ko') sagt(ev, m, rest ? `Nur noch ${ZAHLWORT[rest]}!` : 'Aus… ausverkauft?');
        continue;
      }
      // Closer: wen sie lange genug sehen, den beraten sie
      const c = F.chef !== 'moshe' && wachen.find(x => x.state !== 'talk' && K.sieht(st, x, e.x, e.y));
      F.seh = c ? F.seh + dt : Math.max(0, F.seh - dt);
      if (c && F.seh >= GREIF) {
        F.seh = 0; F.bis = st.time + BERATEN; F.bei = { x: c.x, y: c.y }; e.path = [];
        Object.assign(c, { state: 'talk', reason: null, until: F.bis, target: { x: e.x, y: e.y }, suspicion: 0, path: [], goal: null, seen: -1 });
        ev.push({ type: 'zoneHit', unit: u.i, x: e.x, y: e.y, text: 'Einer wird beraten!' });
        sagt(ev, c, K.line(st, c, 'greift'));
      }
    }
  },
};

// Moshe zieht selbst los (siehe oben). true = er ist gerade unterwegs. Ist der Saal voll, geht er zurück auf die Bühne.
function mosheZieht(st, S, m, dt, ev, K) {
  if (!m) return false;
  if (S.voll) { if (S.zieht) { S.zieht = false; Object.assign(m, { state: 'patrol', path: [], goal: null, patrol: BUEHNE.map(([x, y, wait, d]) => ({ x, y, wait, dir: d * Math.PI / 180 })), wp: 0 }); m.opt.takt = KAMERA; } return false; }
  if (st.brought < LOCKER) return false;
  if (!S.zieht) {
    S.zieht = true; S.wo = 0; S.ruft = 0; S.hat = {}; m.calmUntil = st.time + 3500; // erst das Megafon suchen, niemand steht sofort in der Falle
    m.opt.takt = null; m.away = false;
    melde(ev, 'Nur noch drei Plätze: Moshe sucht jetzt selbst. Lauft vor ihm her, an den Leuten vorbei. Den Rest macht er selbst!');
    for (const e of st.enemies) if (e.fg && !e.fg.da && e.fg.chef != null) { Object.assign(e.fg, { chef: null, weg: 0, bis: 0, heim: { x: Math.floor(e.x), y: Math.floor(e.y) } }); e.path = []; }
    S.reihe = [];
    sagt(ev, m, 'Drei noch! Sie da! Sie sehen aus wie Nummer zehn!');
  }
  if (m.state === 'patrol' || RUHIG.has(m.state)) Object.assign(m, { state: 'zieht', path: [], goal: null, suspicion: 0 });
  if (m.state !== 'zieht' || m.calmUntil > st.time) return m.state !== 'ko';
  const offen = st.enemies.filter(e => e.fg && !e.gone && !e.fg.da), kette = offen.filter(e => e.fg.chef === 'moshe').length;
  if (kette && (kette === offen.length || kette + st.brought >= LEUTE)) { // es reicht, oder alle hängen an ihm: Den Rest des Wegs geht er von selbst
    if (st.time >= S.wo) { S.wo = st.time + 500; m.path = K.pathTo(st, m, 8, 8, 1) || []; }
    if (m.path.length) K.walk(m, M_TEMPO, dt);
    return true;
  }
  const u = st.units.filter(x => !x.down && !x.held && !(x.immuneUntil > st.time) && K.dist(x, m) <= KOEDER)
    .sort((a, b) => (S.hat[a.i] > st.time) - (S.hat[b.i] > st.time) || K.dist(a, m) - K.dist(b, m))[0]; // wer gerade unterschrieben hat, ist als Letzter wieder dran
  if (st.time >= S.ruft) { S.ruft = st.time + 5000; sagt(ev, m, K.line(st, m, u ? 'zieht' : 'wartet')); }
  if (!u) { // abgehängt: Er kommt nach, bis er wieder jemanden vor sich hat (gegriffen wird erst aus der Nähe)
    const v = st.units.filter(x => !x.down).sort((a, b) => K.dist(a, m) - K.dist(b, m))[0];
    if (v && K.dist(v, m) > KOEDER - 1 && st.time >= S.wo) { S.wo = st.time + 500; m.path = K.pathTo(st, m, Math.floor(v.x), Math.floor(v.y), 1) || []; }
    if (v && K.dist(v, m) <= KOEDER - 1) m.path = []; // steht nur noch jemand da, der gerade Ruhe hat: warten
    if (m.path.length) K.walk(m, M_TEMPO, dt);
    return true;
  }
  if (K.dist(u, m) < 1.25 && S.hat[u.i] > st.time) { m.path = []; return true; } // hat schon unterschrieben: bleibt Köder, aber in Ruhe
  if (K.dist(u, m) < 1.25) { S.hat[u.i] = st.time + 30_000; K.confront(st, m, u, ev); return true; }
  if (st.time >= S.wo) { S.wo = st.time + 300; m.path = K.pathTo(st, m, Math.floor(u.x), Math.floor(u.y)) || []; }
  if (m.path.length) K.walk(m, M_TEMPO, dt);
  return true;
}

const STIFTE = { art: A('stifte'), ms: 3500, quiet: true, oven: true, n: 1, done: 'Eingesteckt!' };

export const masterclass = buehne('kongress', {
  ...BASIS, id: 'iw-masterclass', name: 'Masterclass Ibiza', place: 'Kongresszentrum, Saal Es Vedrà', timeMs: null, ohneUhr: 'Uhr läuft', caughtMs: 4500, regie: ansage(regie, zeigt),
  labels: [[9, 14.9, 'Saal Es Vedrà: hier rein'], [18.9, 11.9, 'Sa Conillera'], [23.9, 11.9, 'Tagomago'], [28.9, 11.9, "S'Espalmador"], [37.5, 3.6, 'Formentera']],
  oven: { ms: 330_000, add: 45_000, did: 'Ohne Stift keine Unterschrift!', labels: ['Unterschriften: noch keine', 'Unterschriften: die ersten', 'Unterschriften: fast alle', 'Unterschriften: letzte Seite!'] },
  objective: { type: 'bring', thing: 'gast', n: LEUTE + 1, label: 'Saal füllen, dann ans Pult', art: A('gast') },
  texts: {
    success: '„Liebe Teilnehmer: Das Mittagessen ist da, und es geht auf Moshe.“ Zwölf Leute stehen auf, dann der ganze Saal. Der Kegelclub fragt nach der Bahn, die Damen wickeln den Kuchen in die Verträge, die Engländer singen. Moshe steht vor leeren Stühlen und zählt. Es sind wieder zwölf Plätze frei. Die Anzeige läuft weiter: „Nächste Masterclass im September.“',
    fail: 'Die Masterclass läuft weiter. Nur noch zwölf Plätze.',
    burnt: 'Alle haben unterschrieben, zweifach, mit Durchschlag. Moshe bedankt sich bei „der tollen Energie im Raum“. Der Kegelclub steht noch im Foyer und wartet auf die Bahn.',
  },
  lines: {
    'iw-moshe': { sus: ['Moment. Sie waren doch im März schon da.'], talk: ['Nur noch zwölf Plätze. Im März waren es auch zwölf. Das nennt man Stabilität.', 'Ihre Gruppe bekommt Gruppenrabatt. Der Preis steigt nur um die Hälfte.', 'Nehmen Sie einen Flyer. Der Flyer ist gratis. Das Lesen kostet.'], coffee: ['Hallo Freunde, heute live von der Insel …'], buzz: ['Schnitt. Und weiter mit dem Reichtum!'], calm: ['Zurück zu Folie drei.'], zieht: ['Warten Sie! Ihr Platz läuft ja weg!', 'Nur noch drei! Bitte alle hinter mir her!', 'Nicht rennen, das ist eine exklusive Kette!'], wartet: ['Wer hat noch nicht, wer will noch mal?', 'Wo ist denn Nummer zehn hin?'] },
    christian: { sus: ['Ach, ihr auch hier? Setzt euch, der Mann hat recht.'], talk: ['Plus 70 Prozent sagt er. Das sag ich seit Jahren, und ich nehm keinen Eintritt.', 'Ich hab im März schon zwei Module gekauft. Das dritte war gratis, sagt die Rechnung.', 'Die Leute verstehen Rendite nicht. Moshe versteht wenigstens die Leute.'], calm: ['Pst. Folie drei ist die wichtige.'] },
  },
  things: { bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 5, r: 5, ms: 6000 } }, kuchen: { art: 'q-kuchen', label: 'Kuchen', throw: { range: 5, r: 5, ms: 6000 } }, gast: { art: A('gast'), label: 'Gast' } },
  legend: {
    b: { art: A('kuehlbox'), name: 'Kühlfach am Empfang', ms: 1500, quiet: true, gives: 'bier', say: 'Unter dem Tresen, hinter den Namensschildern. Gute Organisation.' },
    k: { art: 'q-kuchen', name: 'Kuchen vom Buffet', ms: 1500, quiet: true, gives: 'kuchen', say: 'Mandelkuchen. Dafür gehen die Damen überallhin.' },
    s: { ...STIFTE, name: 'Kugelschreiber am Empfang', say: 'Dreißig Stück, alle mit Aufdruck. Ab jetzt wird mit Kreide unterschrieben.' },
    t: { ...STIFTE, name: 'Kugelschreiber am Stehtisch', say: '„Unterschreib deinen Erfolg.“ Der schreibt nicht mal.' },
    u: { ...STIFTE, name: 'Kugelschreiber in Formentera', say: 'Die guten. Mit Kappe. Die bleiben in der Familie.' },
    g: { art: A('gong'), name: 'Gong am Buffet', ms: 1500, quiet: true, n: 99, cd: 32_000, fuse: { ms: 2500, r: 15, text: 'GONG! NETWORKING!' }, done: 'Gleich gongt es.', say: 'Networking. Da rennen die hin, da gibt es Visitenkarten.' },
    m: { art: 'q-mikro', name: 'Mikrofon am Rednerpult', ms: 5000, quiet: true, goal: true, done: 'Durchsage!', say: 'Liebe Teilnehmer: Das Mittagessen ist da. Es geht auf Moshe.' },
    q: { art: A('banner'), name: 'Banner', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Nur noch 12 Plätze.“ Unter der 12 klebt noch eine 12.' },
    v: { art: A('vertrag'), name: 'Vertrag auf dem Stehtisch', ms: 2500, quiet: true, done: 'Kleingedrucktes gelesen.', say: 'Seite neun: „Der Teilnehmer ist jetzt schon dankbar.“ Hildegard rahmt sich das.' },
  },
  start: [21, 17],
  setze: { m: [[2, 4]], b: [[7, 15]], s: [[4, 15]], k: [[33, 15]], g: [[42, 16]], t: [[15, 16]], u: [[41, 4]], q: [[12, 16]], v: [[27, 16]] },
  layoutId: 'kongress',
  variants: [{
    id: 'ausgebucht', name: 'Fast ausgebucht', desc: 'Vor der Saaltür steht der Einlass und schaut regelmäßig auf seine Liste. Closer drehen im Foyer ihre Runden. Nach einer Minute spült ein Reisebus eine Gruppe herein, die eigentlich nur aufs Klo wollte.',
    enemies: [
      { type: 'iw-moshe', at: [4, 5], dir: 90, takt: KAMERA, patrol: BUEHNE },
      { type: 'iw-einlass', at: [11, 15], dir: 90, takt: { a: 6500, b: 6000, dir: 0 }, look: [90, 180] },
      { type: 'iw-closer', at: [18, 16], dir: 0, patrol: [[17, 16, 3000, 0], [30, 17, 3000, 180]] },
      { type: 'iw-closer', at: [24, 15], dir: 180, gruppe: 3, patrol: [[26, 15, 3500, 180], [20, 18, 2500, 0]] },
      { type: 'iw-closer', at: [36, 17], dir: 180, patrol: [[36, 17, 3500, 180], [24, 18, 3000, 0], [40, 16, 3000, 180]] },
      ...[[18, 11], [19, 11], [19, 10]].map(at => ({ type: 'iw-kegler', at, dir: 90 })),
      ...[[28, 11], [29, 11], [29, 10], [29, 12]].map(at => ({ type: 'iw-dame', at, dir: 90 })),
      ...[[34, 12], [35, 12], [38, 10], [38, 12]].map(at => ({ type: 'iw-englaender', at, dir: 90 })),
      ...[[20, 15], [21, 15], [20, 16]].map((at, i) => ({ type: 'iw-busgast', at, dir: 180, ab: 60_000 + i, abText: i ? null : 'Ein Reisebus hält. Drei Leute suchen das Klo und finden euch.' })),
    ],
  }, {
    id: 'kaffeepause', name: 'Kaffeepause', desc: 'Moshe steht selbst im Foyer und verteilt Flyer, der Einlass hat sich in den Saal gesetzt und bewacht die Tür von innen. Dafür sitzt Christian im Publikum gleich hinter der Tür und möchte über Rendite reden. Die Engländer haben sich nach vorn in Sa Conillera gesetzt, der Kegelclub ganz nach hinten.',
    over: { flyer: true },
    enemies: [
      { type: 'iw-moshe', at: [20, 16], dir: 0, talks: 6000, patrol: [[20, 15, 4000, 0], [13, 18, 4500, 180], [26, 18, 4000, 0]] },
      { type: 'christian', at: [8, 5], dir: 90, talks: 5000, look: [90, 60, 120] },
      { type: 'iw-closer', at: [31, 17], dir: 180, patrol: [[33, 17, 4000, 270], [23, 17, 3000, 180]] },
      { type: 'iw-closer', at: [12, 18], dir: 0, patrol: [[5, 17, 4000, 0], [16, 17, 3000, 0]] },
      { type: 'iw-closer', at: [37, 11], dir: 90, gruppe: 2, look: [90, 180, 0] },
      { type: 'iw-closer', at: [10, 11], dir: 180, takt: { a: 6000, b: 5500, dir: 270 }, look: [180, 90] },
      ...[[18, 11], [19, 11], [19, 10], [18, 12]].map(at => ({ type: 'iw-englaender', at, dir: 90 })),
      ...[[23, 11], [24, 11], [24, 10], [24, 12]].map(at => ({ type: 'iw-dame', at, dir: 90 })),
      ...[[33, 12], [35, 12], [35, 10]].map(at => ({ type: 'iw-kegler', at, dir: 90 })),
      ...[[28, 11], [29, 11], [29, 10]].map(at => ({ type: 'iw-busgast', at, dir: 90 })),
    ],
  }],
});
