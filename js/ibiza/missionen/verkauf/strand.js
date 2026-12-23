// „Strandverkauf“ (Micha solo): PS3-Hardware-Wallets am Strand vor dem Portofino verkaufen, auf der echten Außenkarte.
// Mechanik: Menschenkenntnis und Schmuggel. Jeder Gast ist je Runde etwas anderes (kauft, petzt, bringt zurück); Ansprechen verrät es.
// Die Streife sieht nur Ware, also muss die Ware verschwinden: überall im Sand vergraben, in der Strandmuschel verstecken. Wer
// zurückgeben will, läuft Micha nach und lässt sich nur von Christian umstimmen. Engländer kaufen im Dreierpack, aber erst nach Dosenbier.
// Regeln und Bild über den Haken mission.regie (js/quest/engine.js, js/quest/view.js): regeln und bild unten, zusammengesetzt in der Mission.
import { buehne } from '../buehne.js';
import { seeded } from '../../../quest/missions.js';
import { visibleCone } from '../../../quest/engine.js';
import { ansage, bei, nah } from '../ansage.js';

export const A = n => `ibiza-welt/missionen/verkauf/${n}`;
export const HANDEL = { lager: 21, trage: 5, ziel: 10, haufen: 3, petzR: 4.2, petzMs: 1600, petzCd: 14_000, ruf: 26, rueck: [16_000, 26_000], frist: 40_000, beratR: 3 };
const H = HANDEL;

// Je Gast drei Sätze: so redet er, wenn er kauft, petzt oder die Ware zurückbringt.
const GAESTE = {
  A: ['gast-raetsel', 'Frau mit Kreuzworträtsel', 'Geldbörse auf Englisch, sechs Buchstaben. Nehm ich.', 'Gewerbeschein. Dreizehn Buchstaben. Haben Sie einen?', 'Umtausch, acht Buchstaben. Geht das bei Ihnen?'],
  B: ['gast-vater', 'Vater mit Eimerchen', 'Sind die Kinder dann zwei Stunden ruhig? Gekauft.', 'Ich frag mal den Herrn in Uniform, ob das kindersicher ist.', 'Meine Frau darf das nicht sehen. Sonst steh ich gleich wieder hier.'],
  C: ['gast-kegel', 'Herr vom Kegelclub', 'Bitcoin? Hab ich 2011 gegen eine Kugel getauscht. Gib her.', 'Im Verein bin ich der Kassenprüfer. Nur dass Sie das wissen.', 'Ich nehm eine. Wenn sie nicht rollt, komm ich wieder.'],
  E: ['gast-selfie', 'Frau mit Selfiestange', 'Retro! Das passt genau zu meinem Handtuch.', 'Ich bin gerade live. Sag deinen Namen mal in die Kamera.', 'Ich brauch die nur fürs Foto. Danach kriegst du sie wieder.'],
  F: ['gast-student', 'Student mit Hängematte', 'Selbstverwahrung, Bruder. Ich hab nur auf dich gewartet.', 'Ich mach hier Praktikum. Beim Ordnungsamt.', 'Das ist mein Essensgeld. Wenn das nichts wird, find ich dich.'],
  G: ['gast-banker', 'Bankberater im Urlaub', 'Bei uns heißt das Zertifikat und kostet mehr. Gekauft.', 'Das ist eine unerlaubte Finanzdienstleistung. Ich müsste das melden.', 'Vierzehn Tage Widerrufsrecht. Das wissen Sie, oder?'],
  H: ['gast-braeutigam', 'Bräutigam auf Abschied', 'Ich heirate Samstag. Ich unterschreib gerade alles.', 'Mein Trauzeuge ist Polizist. Der steht da hinten.', 'Super Idee. Das entscheidet dann nachher meine Verlobte.'],
  J: ['gast-lehrer', 'Lehrer mit Reiseführer', 'Firmware 3.55? Da kennt sich einer aus. Setzen, gekauft.', 'Ohne Quittung? Das gibt einen Eintrag.', 'Ich korrigiere das in Ruhe. Und dann reden wir noch mal.'],
  K: ['gast-thermos', 'Frau mit Thermoskanne', 'Passt die in die Kühltasche? Dann nehm ich sie.', 'Ich seh von hier den ganzen Strand. Den ganzen.', 'Ich hab im Leben noch alles umgetauscht bekommen.'],
  N: ['../../../q-joerg', 'Jörg Krämer', 'Ich hab ja meine eigene Apotheke. Das zahl ich aus der Portokasse.', 'Händler? In unserem Resort? Ich ruf den Direktor an. Wir duzen uns.', 'Ich nehm die mal mit. Die Maita guckt drüber, dann sehen wir weiter.'],
  R: ['gast-surfer', 'Surflehrer', 'Ist die wasserdicht? Egal. Ich bin es auch nicht.', 'Die Streife surft dienstags bei mir. Nette Jungs. Ich wink mal.', 'Wenn die nicht schwimmt, bring ich sie zurück.'],
  U: ['gast-fernglas', 'Herr mit Fernglas', 'Ich beobachte Sie seit zehn Minuten. Sie haben mich überzeugt.', 'Ich beobachte Sie seit zehn Minuten. Ich hab alles notiert.', 'Ich beobachte Sie seit zehn Minuten. Ich finde Sie auch später wieder.'],
};
const bildVon = n => (n.startsWith('../') ? n.slice(9) : A(n));
export const TYPEN = ['kauft', 'petzt', 'zurueck'];
export const satz = (ch, typ) => GAESTE[ch][2 + TYPEN.indexOf(typ)];

const PITCH = ['Original PS3. Da passen 21 Millionen drauf.', 'Nie updaten. Wirklich nie.', 'Das Passwort steht auf dem Klebeband. Nicht abziehen.', 'Läuft seit 2006. Einmal an, nie wieder aus.', 'Offline. Hacken kann die nur der Lüfter.', 'Seed aufschreiben. Nicht in den Sand.'];
const REKLA = ['Da ist ja gar kein Spiel drin!', 'Die will ein Update. Seit einer Stunde.', 'Meine Bitcoin sind weg! Ich hatte keine, aber trotzdem.', 'Der Lüfter ist lauter als das Meer.'];

const los = (st, u, n) => { u.stapel = Math.max(0, (u.stapel || 0) - n); if (!u.stapel) { u.thing = null; u.thingFrom = -1; } };
const nimmt = (u, n) => { u.thing = 'wallet'; u.stapel = (u.thing === 'wallet' && u.stapel || 0) + n; };
const traegt = u => (u.thing === 'wallet' ? u.stapel || 0 : 0);
const gaeste = st => st.objs.filter(o => o.gast);
const verkauft = st => st.hv.extra + st.objs.reduce((s, o) => s + (o.gast || o.ch === 'e' ? o.count : 0), 0);
// Was noch verkauft werden könnte: reicht es nicht mehr fürs Ziel, ist die Runde verloren (mit klarem Grund, statt endlos weiterzulaufen)
const uebrig = st => st.hv.lager + st.units.reduce((s, u) => s + traegt(u), 0) + st.objs.reduce((s, o) => s + (o.gone ? 0 : o.drin || 0), 0);
function pruefe(st, ev, E) { if (!st.over && verkauft(st) + uebrig(st) < H.ziel) { E.updateObjective(st); E.end(st, 'fail', 'leer', ev); } }
const melde = (ev, was, o, extra) => ev.push({ type: 'hv', was, x: o.x + (o.ch ? 0.5 : 0), y: o.y + (o.ch ? 0.5 : 0), ...extra });

export const regeln = {
  start(st, E) {
    const rnd = seeded((st.setup.seed ^ 0x5A17) >>> 0), mix = st.variant.mix;
    st.hv = { lager: H.lager, extra: 0, weg: 0, hilde: false, haufen: 0 };
    const typen = TYPEN.flatMap((t, i) => Array(mix[i]).fill(t));
    const G = st.objs.filter(o => GAESTE[o.ch]);
    if (G.length !== typen.length) throw new Error(`Strandverkauf: ${G.length} Gäste, ${typen.length} Typen`);
    G.map(o => [rnd(), o]).sort((p, q) => p[0] - q[0]).forEach(([, o], i) => Object.assign(o, { gast: true, typ: typen[i], bekannt: false, unterwegs: false, zurueckAt: 0, merkt: 0, petztAt: 0 }));
    for (const o of st.objs) if (o.ch === 'v') o.drin = 0;
    E.updateObjective(st);
  },
  ziel: st => ({ done: verkauft(st), total: H.ziel, min: H.ziel }),

  // Eingraben: nur im Sand, nur wenn keine Streife gerade hinsieht
  befehl(st, u, c, ev, E) {
    if (c.was !== 'graben' || !traegt(u)) return E.fail(ev, u, 'regel', 'target');
    const x = Math.floor(u.x), y = Math.floor(u.y), nein = text => E.fail(ev, u, 'regel', 'target', { text });
    if (E.tileAt(st, x, y) !== ':') return nein('Hier ist kein Sand zum Eingraben.');
    if (st.enemies.some(e => e.type === 'iw-streife' && e.state === 'suspicious' && e.seen === u.i)) return nein('Die Streife guckt gerade genau hin!');
    if (st.objs.filter(o => o.ch === 'h' && !o.gone).length >= H.haufen) return nein('Drei Verstecke reichen. Mehr merkt sich Micha nicht.');
    if (st.objs.some(o => o.ch === 'h' && !o.gone && o.x === x && o.y === y)) return nein('Hier liegt schon was.');
    let o = st.objs.find(q => q.ch === 'h' && q.gone);
    if (!o) st.objs.push(o = { id: st.objs.length, kind: 'obj', ch: 'h', count: 0, done: false, doneAt: 0, open: false, content: null, cdUntil: 0, free: false });
    Object.assign(o, { x, y, gone: false, drin: traegt(u) });
    E.cancelBusy(u, 'befehl', ev); u.path = []; u.intent = null; u.goal = null;
    los(st, u, o.drin);
    melde(ev, 'graben', o, { unit: u.i, n: o.drin });
  },

  // Hardware-Wallet-Umbau: Tresore und Drohnen gibt es am Strand nicht. Micha bastelt aus dem Rucksack eine Wallet aus dem Lager fertig,
  // ohne zum Bollerwagen zu laufen (Stufe 3: zwei). Getragen wird sie trotzdem, die Streife sieht sie also
  faehigkeit(st, u, id, stufe, p, ev, E) {
    if (id !== 'wallet') return null;
    const n = traegt(u), k = Math.min(stufe >= 3 ? 2 : 1, H.trage - n, st.hv.lager), nein = text => E.fail(ev, u, 'ability', 'target', { ability: id, text });
    if (u.thing && !n) return nein('Erst die Hände frei machen.');
    if (k <= 0) return nein(st.hv.lager ? 'Mehr als fünf trägt er nicht.' : 'Das Lager ist leer.');
    st.hv.lager -= k; nimmt(u, k); u.cd[id] = st.time + p.cd;
    for (const o of st.objs) if (o.ch === 'd') o.done = !st.hv.lager;
    melde(ev, 'umbau', u, { unit: u.i, n: k });
    return true;
  },

  darf(st, u, o, ev, E) {
    const nein = (text, grund = 'needs') => E.fail(ev, u, 'interact', grund, { obj: o.id, text }), n = traegt(u);
    if (o.gone) return nein('Da ist nichts mehr.', 'done');
    if (o.ch === 'd') return u.thing && !n ? nein('Erst die Hände frei machen.') : n >= H.trage ? nein('Mehr als fünf trägt er nicht.') : st.hv.lager > 0 ? true : nein('Der Bollerwagen ist leer.', 'done');
    if (o.ch === 'h' || o.ch === 'v') {
      if (u.thing && !n) return nein('Erst die Hände frei machen.');
      if (n && o.drin + n > H.trage) return nein(o.ch === 'v' && !o.drin ? 'Passt nicht.' : 'Zusammen wären das zu viele.');
      return n || o.drin ? true : nein('Leer. Hier passen fünf Wallets rein.');
    }
    if (o.ch === 'e') {
      if (!o.durst0) return u.thing === 'bier' ? true : nein('„Beer first, mate!“ Christian hat eine Kühlbox.');
      return o.count >= 3 || n ? true : nein('Die nehmen drei Stück. Erst Ware holen.');
    }
    if (!o.gast) return null;
    if (!o.bekannt) return true;
    if (o.typ === 'petzt') return u.thing === 'eis' ? true : nein('Der petzt. Mit einem Eis im Mund könnte er das nicht.');
    if (o.typ === 'still') return nein('Der schleckt. Der sagt nichts mehr.', 'done');
    if (o.unterwegs) return nein('Der ist gerade unterwegs und sucht jemanden.', 'done');
    if (o.count) return nein('Der hat schon eine.', 'done');
    return n ? true : nein('Der wartet auf Ware. Der Bollerwagen steht oben am Sand.');
  },

  fertig(st, u, o, ev, E) {
    const n = traegt(u), HV = st.hv;
    if (o.ch === 'd') {
      const k = Math.min(H.trage - n, HV.lager);
      if (k <= 0) return true;
      HV.lager -= k; nimmt(u, k); o.done = !HV.lager;
      melde(ev, 'lager', o, { unit: u.i, n: k }); return true;
    }
    if (o.ch === 'h' || o.ch === 'v') {
      if (n) { o.drin += n; los(st, u, n); melde(ev, 'rein', o, { unit: u.i, n }); }
      else if (o.drin) { const k = o.drin; nimmt(u, k); o.drin = 0; if (o.ch === 'h') o.gone = true; melde(ev, 'raus', o, { unit: u.i, n: k }); }
      return true;
    }
    if (o.ch === 'e') {
      if (!o.durst0) { if (u.thing !== 'bier') return true; bier(st, u, o, ev); return true; }
      if (o.count < 3) { const k = Math.min(n, 3 - o.count); if (!k) return true; o.count += k; los(st, u, k); melde(ev, 'verkauft', o, { unit: u.i, n: k, sagt: 'Three PlayStations for the lads! Cheers!', pitch: 'Three. Drei. Tres. Danke.' }); }
      else { E.noise(st, o.x + 0.5, o.y + 0.5, 16, 'gesang', ev, null, true, 7000); o.cdUntil = st.time + 22_000; melde(ev, 'gesang', o, { unit: u.i, sagt: '♪ It’s coming hooome … ♪' }); }
      return true;
    }
    if (!o.gast) return false;
    if (!o.bekannt) { o.bekannt = true; o.done = o.typ === 'petzt'; melde(ev, 'fragt', o, { unit: u.i, typ: o.typ, sagt: satz(o.ch, o.typ) }); return true; }
    if (o.typ === 'petzt') { if (u.thing !== 'eis') return true; u.thing = null; u.thingFrom = -1; o.typ = 'still'; melde(ev, 'still', o, { unit: u.i, sagt: 'Mmmh. Was wollte ich gerade sagen?' }); return true; }
    if (!n || o.count || o.unterwegs) return true;
    los(st, u, 1); o.count = 1; o.done = true;
    if (o.typ === 'zurueck') { const [a, b] = H.rueck; o.zurueckAt = st.time + a + st.rng() * (b - a); }
    melde(ev, 'verkauft', o, { unit: u.i, n: 1, pitch: PITCH[Math.floor(st.rng() * PITCH.length) % PITCH.length] });
    return true;
  },

  // Wer Micha gerade festgequatscht hat, hat erst mal genug (die Streife nicht)
  sieht: (st, e) => !(st.time < e.satt),
  vorab(st, dt, ev, E) {
    for (const e of st.enemies) if (e.state === 'talk' && e.type !== 'iw-streife') e.satt = st.time + 90_000;
    const m = st.units[0], n = traegt(m);
    for (const o of st.objs) {
      if (!o.gast) continue;
      // Petze: sieht Ware in der Nähe, wird unruhig, ruft die Streife. Eis macht still.
      if (o.typ === 'petzt') {
        const at = E.mid(o), nah = n && st.time >= o.petztAt && E.dist(m, at) <= H.petzR && E.sicht(st, m, at);
        if (nah && !o.merkt) melde(ev, 'moment', o, { sagt: 'Moment mal. Was haben Sie da?' });
        o.merkt = nah ? o.merkt + dt : Math.max(0, o.merkt - dt * 0.7);
        if (o.merkt >= H.petzMs) {
          Object.assign(o, { merkt: 0, petztAt: st.time + H.petzCd, bekannt: true, done: true });
          melde(ev, 'petzt', o, { sagt: 'HALLO! WACHTMEISTER! HIER!' });
          E.noise(st, m.x, m.y, H.ruf, 'petze', ev, null, true, 5000);
        }
      } else if (o.typ === 'zurueck' && o.count && o.zurueckAt && st.time >= o.zurueckAt) {
        // Reklamation: der Gast steht auf und sucht Micha
        const f = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].map(([dx, dy]) => [o.x + dx, o.y + dy]).find(([x, y]) => E.frei(st, x, y));
        o.zurueckAt = 0;
        if (!f) continue;
        o.unterwegs = true;
        const e = E.addEnemy(st, { type: `iw-umtausch-${o.ch}`, at: f });
        Object.assign(e, { obj: o.id, bis: st.time + H.frist });
        melde(ev, 'reklamiert', o, { enemy: e.i, sagt: REKLA[Math.floor(st.rng() * REKLA.length) % REKLA.length] });
      }
    }
  },

  gegner(st, e, dt, ev, E) {
    if (e.obj != null && e.state !== 'talk') {
      const o = st.objs[e.obj], C = st.enemies.find(x => x.type === 'christian');
      if (C && E.dist(e, C) <= H.beratR) { // Christian übernimmt: Beratungsgespräch ohne Ende, der Verkauf steht
        o.unterwegs = false; o.beraten = true; e.obj = null;
        E.setTask(st, e, { kind: 'beratung', ms: Infinity, face: { x: C.x, y: C.y } }, ev, 'Plus 70 Prozent, sagen Sie? Erzählen Sie mal.');
        melde(ev, 'beraten', e, { enemy: C.i, sagt: 'Zurückgeben? Jetzt? Setzen Sie sich. Ich war Vice President.' });
        return true;
      }
      if (st.time >= e.bis) { o.unterwegs = false; e.obj = null; E.vanish(st, e, ev, null); melde(ev, 'frist', e, { sagt: 'Dann behalt ich sie halt. Als Türstopper.' }); return true; }
    }
    if (e.type === 'iw-sonde') { // Sondengänger: buddelt aus, was im Sand liegt, eins nach dem anderen
      if (e.graebt != null && e.state === 'patrol') {
        const o = st.objs[e.graebt]; e.graebt = null;
        if (!o.gone && E.dist(e, E.mid(o)) < 2.2) { st.hv.weg++; o.gone = !--o.drin; e.genug = st.time + 25_000; melde(ev, 'gefunden', o, { enemy: e.i, n: 1, sagt: 'Eine PlayStation! Römisch, schätze ich.' }); pruefe(st, ev, E); }
      }
      if (e.state !== 'patrol' || st.time < e.genug) return false;
      const o = st.objs.filter(q => q.ch === 'h' && !q.gone && E.dist(e, E.mid(q)) <= 7).sort((p, q) => E.dist(e, E.mid(p)) - E.dist(e, E.mid(q)))[0];
      if (o && E.pathTo(st, e, o.x, o.y, E.REACH)) { e.graebt = o.id; E.setTask(st, e, { kind: 'sonde', to: E.mid(o), near: E.REACH, ms: 2500, face: E.mid(o) }, ev, 'Piep. Piep. PIEPPIEPPIEP!'); return true; }
    }
    return false;
  },

  gestellt(st, e, u, ev, E) {
    const n = traegt(u), HV = st.hv;
    if (e.type === 'iw-streife') {
      if (!n) return false;
      const k = Math.min(n, 3); // drei passen in seine Tasche
      los(st, u, k); HV.weg += k;
      E.rede(st, e, u, 4000, ev, E.line(st, e, 'take'), { beschlag: k });
      pruefe(st, ev, E);
      return true;
    }
    if (e.obj != null) { // Reklamation angekommen: Geld zurück, die Ware kommt wieder ins Lager; beim nächsten Mal behält er sie
      const o = st.objs[e.obj];
      Object.assign(o, { count: 0, done: false, unterwegs: false, typ: 'kauft' });
      HV.lager++; e.obj = null;
      E.rede(st, e, u, 2600, ev, 'Umtausch! Und zwar sofort!', { umtausch: true });
      E.vanish(st, e, ev, null);
      for (const d of st.objs) if (d.ch === 'd') d.done = false;
      return true;
    }
    if (e.type === 'hildegard' && n && !HV.hilde) { // Hildegard hält auf, verkauft aber selbst eine
      HV.hilde = true; HV.extra++; los(st, u, 1);
      E.rede(st, e, u, 4500, ev, 'Junge, gib mal her. Die Frau Schmidt braucht so was. Weiß sie nur noch nicht.', { hilde: true });
      return true;
    }
    if (e.type === 'iw-tommy' && u.thing === 'bier') { const o = st.objs.find(q => q.ch === 'e'); if (!o.durst0) { bier(st, u, o, ev); return true; } }
    return false;
  },
};
function bier(st, u, o, ev) {
  u.thing = null; u.thingFrom = -1; o.durst0 = true;
  for (const e of st.enemies) if (e.type === 'iw-tommy') Object.assign(e, { state: 'patrol', suspicion: 0, calmUntil: Infinity, path: [], goal: null });
  melde(ev, 'bier', o, { unit: u.i, sagt: 'LEGEND! What are you selling, mate?' });
}

// ---------- Anzeige ----------
const MARKE = { kauft: ['kauft', 'GREEN'], petzt: ['petzt', 'RED'], zurueck: ['bringt zurück', 'AMBER'], still: ['schleckt Eis', 'PINK'] };
export const bild = {
  sofort: ['wallet'],
  tippbar: o => !(o.gast && (o.count || o.typ === 'still' || o.unterwegs)), // Erledigte fangen keine Tipps auf den Sand daneben ab
  bilder: [A('wallet'), A('haufen'), A('eis'), 'q-dose', ...Object.values(GAESTE).map(g => bildVon(g[0]))],
  leiste: st => ({ text: `Lager ${st.hv.lager} · Beschlagnahmt ${st.hv.weg}`, k: st.hv.lager / H.lager, low: H.lager - st.hv.weg - H.ziel < H.trage }),
  knopf: (st, u) => (traegt(u) ? { text: `Eingraben (${traegt(u)})`, cmd: { was: 'graben' } } : null),
  objekt(o, x, y, V) {
    const D = V.st.legend[o.ch];
    if (o.ch === 'h') { V.objArt(A('haufen'), x, y - 2, 30); V.label(x, y + 20, `${o.drin}`, V.GOLD, 13); return true; }
    if (o.ch === 'v') { V.shadow(x, y + 13, 34); V.objArt(D.art, x, y - 6, 46); V.label(x, y + 24, o.drin ? `${o.drin} versteckt` : 'Versteck', o.drin ? V.GOLD : V.PAPER, 11); return true; }
    if (o.ch === 'd') { V.shadow(x, y + 14, 34); V.objArt(D.art, x, y - 6, 46, { dim: !V.st.hv.lager }); V.label(x, y + 24, `Lager ${V.st.hv.lager}`, V.GOLD, 12); return true; }
    if (o.ch === 'e') { V.shadow(x, y + 14, 38); V.objArt(D.art, x, y - 6, 48); V.label(x, y + 24, !o.durst0 ? 'Durst' : o.count < 3 ? `kaufen ${o.count}/3` : o.cdUntil > V.st.time ? 'singen' : 'Singen lassen', !o.durst0 ? V.AMBER : V.GREEN, 12); return true; }
    if (!o.gast) return false;
    if (o.unterwegs || o.beraten) return true;
    const an = V.st.units.some(u => u.busy?.obj === o.id), wackel = an || o.merkt > 0 ? Math.round(Math.sin(V.rt / 60)) : 0;
    V.shadow(x, y + 14, 24);
    V.objArt(D.art, x + wackel, y - 6, 42);
    if (o.count) V.objArt(A('wallet'), x + 13, y + 7, 18);
    if (o.typ === 'still') V.objArt(A('eis'), x + 13, y + 4, 18);
    if (!o.bekannt) V.label(x, y - 28, '?', V.PAPER, 18);
    else if (o.count) V.label(x, y + 24, 'verkauft', V.GOLD, 11);
    else V.label(x, y + 24, MARKE[o.typ][0], V[MARKE[o.typ][1]], 12);
    if (o.merkt > 0) V.bar(x, y - 32, 30, o.merkt / H.petzMs, V.RED, 4);
    return true;
  },
  male(ebene, st, V) {
    if (ebene === 'gruppe') { const u = V.st.units[0], n = traegt(u); if (n) { const p = V.upos(u); V.label(p.x * V.TILE + 20, p.y * V.TILE - 40, `×${n}`, V.GOLD, 14); } }
    if (ebene !== 'boden') return;
    // Blick der Streife kräftiger als sonst: Auf hellem Sand geht der normale Sichtkegel unter. Rot, sobald Micha Ware trägt
    const heiss = traegt(V.st.units[0]) > 0, g = V.g;
    for (const e of V.st.enemies) if (e.type === 'iw-streife') {
      const p = visibleCone(V.st, e.i); if (!p.length) continue;
      g.beginPath(); p.forEach((q, i) => (i ? g.lineTo : g.moveTo).call(g, q.x * V.TILE, q.y * V.TILE)); g.closePath();
      g.fillStyle = heiss ? 'rgba(224,99,76,.30)' : 'rgba(22,58,44,.16)'; g.fill();
    }
    for (const o of V.st.objs) if (o.gast && o.typ === 'petzt' && o.bekannt) V.circle((o.x + 0.5) * V.TILE, (o.y + 0.5) * V.TILE, H.petzR * V.TILE, V.st.time < o.petztAt ? V.PAPER : V.RED, 0.06);
  },
  ereignis(e, V) {
    if (e.type === 'gone' && V.st.enemies[e.enemy]?.type.startsWith('iw-umtausch')) return true; // geht still, statt „Weg ist sie.“
    if (e.type === 'talk' && (e.beschlag || e.umtausch || e.hilde)) {
      V.say({ e: e.enemy }, e.say, 4200);
      V.text({ u: e.unit }, e.beschlag ? `${e.beschlag} beschlagnahmt!` : e.umtausch ? 'Verkauf rückgängig' : 'Hildegard verkauft eine!', e.hilde ? V.GOLD : V.RED, 15, 2200);
      V.ton(e.hilde ? 'catch' : 'lose'); if (!e.hilde) { V.puls(); V.haptic([80, 40, 80]); }
      return true;
    }
    if (e.type === 'noise' && (e.kind === 'petze' || e.kind === 'gesang')) { V.ring(e.x, e.y, 5, e.kind === 'petze' ? V.RED : V.GOLD, 900); return true; }
    if (e.type !== 'hv') return false;
    const at = { x: e.x, y: e.y - 1 }, sagt = ms => V.say({ x: e.x, y: e.y - 0.6 }, e.sagt, ms);
    switch (e.was) {
      case 'fragt': sagt(4200); V.ton('tap'); break;
      case 'verkauft': V.text(at, e.n > 1 ? `${e.n} verkauft!` : 'Verkauft!', V.GOLD, 17, 1500); V.wurf(`art/${A('wallet')}.png`, V.st.units[e.unit].x, V.st.units[e.unit].y - 0.4, e.x, e.y, 350, { size: 20, spin: 0 }); V.burst(e.x, e.y - 0.4, 10, { colors: [V.GOLD, V.PAPER], up: 50 }); V.say({ u: e.unit }, e.pitch, 2600); if (e.sagt) sagt(3000); V.ton('coin'); break;
      case 'lager': case 'raus': V.text({ u: e.unit }, `+${e.n} Wallets`, V.GOLD, 14, 1200); V.ton('catch'); break;
      case 'umbau': V.text({ u: e.unit }, `+${e.n} aus dem Rucksack`, V.GOLD, 14, 1400); V.say({ u: e.unit }, 'Klebeband drauf. Fertig ist das Wallet.', 2200); V.ton('catch'); break;
      case 'graben': case 'rein': V.text(at, e.was === 'graben' ? 'Vergraben' : 'Versteckt', V.TEAL, 15, 1200); V.burst(e.x, e.y, 14, { colors: ['#e2c482', '#f0d698', '#c9a86a'], up: 60, size: 4 }); V.ton('step'); break;
      case 'moment': sagt(1800); V.text(at, 'Petze!', V.RED, 14, 1200); V.ton('warn'); break;
      case 'petzt': sagt(3000); V.msg('Verpfiffen! Die Streife kommt. Ware weg oder Beine in die Hand.', 2800); V.ton('alarm'); V.puls(); break;
      case 'still': sagt(3000); V.ton('quest'); break;
      case 'reklamiert': V.say({ e: e.enemy }, e.sagt, 3600); V.msg('Reklamation! Zu Christian lotsen oder abhängen.', 2800); V.ton('warn'); break;
      case 'beraten': V.say({ e: e.enemy }, e.sagt, 4200); V.text(at, 'Christian übernimmt', V.GOLD, 16, 1800); V.ton('win'); break;
      case 'frist': V.text(at, 'Umtauschfrist vorbei', V.TEAL, 14, 1800); sagt(2600); V.ton('quest'); break;
      case 'gefunden': V.say({ e: e.enemy }, e.sagt, 3600); V.text(at, 'Eine Wallet weg!', V.RED, 16, 2000); V.ton('lose'); V.puls(); break;
      case 'bier': sagt(3200); V.text(at, 'Die Engländer kaufen', V.GREEN, 15, 1800); V.ton('glas'); break;
      case 'gesang': sagt(4200); V.ton('pfeifen'); break;
    }
    return true;
  },
};

// Was jetzt dran ist: ein paar Leute ansprechen, Ware holen, verkaufen. Kommt die Streife, verschwindet die Ware im Sand; Reklamationen gehen zu Christian
const zeigt = st => {
  const u = st.units[0], n = traegt(u), G = gaeste(st), will = G.filter(o => o.bekannt && !o.count && !o.unterwegs && ['kauft', 'zurueck'].includes(o.typ)), neu = G.filter(o => !o.bekannt);
  const naht = p => st.enemies.some(e => { const w = Math.hypot(e.x - p.x, e.y - p.y); return e.type === 'iw-streife' && !['talk', 'ko', 'sleep'].includes(e.state) && (w < 4 || (w < 8.5 && Math.cos(e.dir - Math.atan2(p.y - e.y, p.x - e.x)) > 0.2)); }), streife = naht(u), sand = st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === ':';
  const C = st.enemies.find(e => e.type === 'christian'), rekla = st.enemies.some(e => e.obj != null && e.state !== 'ko' && Math.hypot(e.x - u.x, e.y - u.y) < 14), ware = st.objs.filter(o => (o.ch === 'h' && !o.gone) || (o.ch === 'v' && o.drin)), E = st.objs.find(o => o.ch === 'e');
  const zu = (l, wort) => { const [o] = nah(st, u, l); return { text: `${wort}: ${st.legend[o.ch].name}`, zu: [o] }; };
  if (n && streife && sand) return { text: 'Streife! Knopf „Eingraben“ drücken' };
  if (rekla) return { text: 'Reklamation! Zu Christian laufen', zu: [bei({ x: C.x, y: C.y - 2 }, { art: '../sprites/christian' })] };
  if (u.thing === 'bier') return { text: 'Dosenbier bringen: Drei Engländer', zu: [E] };
  if (u.thing === 'eis') return { text: 'Eis bringen: einem, der petzt', zu: G.filter(o => o.bekannt && o.typ === 'petzt') };
  if (n && E.durst0 && E.count < 3) return { text: 'Verkaufen: Drei Engländer', zu: [E] };
  if (n && will.length) return zu(will, 'Verkaufen');
  if (!will.length && !neu.length && !E.durst0) return n ? { text: 'Hände frei machen: Knopf „Eingraben“' } : { text: 'Bier für die Engländer: Kühlbox', zu: st.objs.filter(o => o.ch === 'k') };
  if (!n && ware.length && !ware.every(naht)) return { text: 'Ware wieder holen: Versteck', zu: ware.filter(o => !naht(o)) };
  if (!n && ware.length && !neu.length) return { text: 'Warten, bis die Streife vorbei ist' };
  if (!n && !ware.length && (will.length >= 3 || (E.durst0 && E.count < 3))) return { text: 'Ware holen: Bollerwagen', zu: st.objs.filter(o => o.ch === 'd') };
  if (neu.length) return zu(neu, 'Ansprechen');
  if (will.length) return { text: 'Ware holen: Bollerwagen', zu: st.objs.filter(o => o.ch === 'd') };
  return { text: 'Warten: Gleich will wieder einer eine' };
};

// ---------- Figuren ----------
const reklamant = ch => ({ name: 'Kunde mit Reklamation', sight: 0, angle: 0, speed: 2.35, hp: 60, dps: 1, sprite: bildVon(GAESTE[ch][0]), opt: { stalks: true, talks: 2600 }, lines: { talk: ['Umtausch! Und zwar sofort!'] } });
export const enemies = {
  'iw-streife': { name: 'Strandstreife', sight: 7, angle: 70, speed: 2.2, hp: 90, dps: 4, sprite: A('streife'), opt: { confiscate: 'wallet', talks: 5000 }, lines: {
    sus: ['Moment. Ist das ein Bauchladen?', 'Was glänzt da so orange?'], take: ['Elektronik ohne Lizenz. Beschlagnahmt. Quittung gibt es im November.', 'Eine PlayStation 3? Die hab ich gesucht. Beschlagnahmt.', 'Das ist kein Sandspielzeug. Das nehm ich mit.'],
    calm: ['Nur ein Tourist. Ein sehr blasser.', 'Wohl doch nur eine Brotdose.'], wake: ['Dienst ist Dienst.'], heard: ['Da ruft jemand.'] } },
  'iw-sonde': { name: 'Sondengänger', sight: 0, angle: 0, speed: 1.7, hp: 60, dps: 1, sprite: A('sonde'), opt: { blind: true }, lines: { taskEnd: ['Weiter geht’s. Irgendwo liegt noch ein Kronkorken.'], sonde: ['Piep. Piep. PIEPPIEPPIEP!'] } },
  'iw-tommy': { name: 'Engländer', sight: 4, angle: 100, speed: 1.6, hp: 80, dps: 2, sprite: A('englaender'), opt: { torkel: true, talks: 3500 }, lines: {
    sus: ['Oi oi! Is that a PlayStation?'], talk: ['Mate! MATE! Where’s the beer?', 'You look like you need a pint, mate.', 'Is this Benidorm?'], calm: ['Where’s me towel?'], wake: ['Is it breakfast?'] } },
  ...Object.fromEntries(Object.keys(GAESTE).map(ch => [`iw-umtausch-${ch}`, reklamant(ch)])),
};

// Wo die Gäste liegen: mittags auf ihren Handtüchern am Wasser (die Plätze der gebackenen Karte), zur Siesta im Schatten der Büsche
const PLATZ = {
  mittag: { A: [[55, 193]], B: [[62, 191]], C: [[69, 188]], E: [[73, 186]], F: [[49, 194]], G: [[81, 186]], H: [[89, 190]], J: [[92, 184]], K: [[96, 188]], N: [[101, 186]], R: [[107, 187]], U: [[55, 180]] },
  siesta: { A: [[55, 193]], B: [[63, 180]], C: [[69, 174]], E: [[73, 186]], F: [[56, 184]], G: [[84, 173]], H: [[89, 190]], J: [[92, 172]], K: [[76, 176]], N: [[101, 186]], R: [[107, 181]], U: [[81, 166]] },
};
const umzug = (von, nach) => Object.keys(von).flatMap(ch => { const [a] = von[ch], [b] = nach[ch]; return a[0] === b[0] && a[1] === b[1] ? [] : [[...a, ':'], [...b, ch]]; });

const GAST = ch => ({ art: bildVon(GAESTE[ch][0]), name: GAESTE[ch][1], ms: 1000, quiet: true, n: 99 });
const FUND = (art, name, done, say) => ({ art, name, ms: 1500, quiet: true, done, say });

export const strandverkauf = buehne('out', {
  id: 'iw-strandverkauf', name: 'Strandverkauf', place: 'Strand vor dem Portofino', solo: 'micha', nofight: true, finish: 'goal', timeMs: 600_000, zoom: 0.5, unitScale: 1.6,
  regie: ansage({ ...regeln, ...bild }, zeigt), meter: { label: 'Lager' },
  // Dauer kürzer als Abklingzeit: Ein Controllerwurf verschafft Luft, schaltet die Streife aber nicht für die ganze Mission ab
  faehigkeiten: {
    wallet: { target: 'self', cd: 25_000, texts: ['Eine Wallet aus dem Rucksack, ohne zum Bollerwagen zu laufen.', 'Wie Stufe 1.', 'Gleich zwei.'] },
    controller: { ms: 6000, cd: 26_000, texts: ['Wer ihn abbekommt, liegt am Strand 6 s flach. Danach sieht er sich um.', 'Wirft weiter.', 'Trifft noch einen Zweiten daneben.'] },
    vibra: { ms: 4000, cd: 16_000, texts: ['Einer bleibt 4 s stehen und schaut aufs Handy. Am Strand ist der Empfang schlecht, das klappt nur alle 16 s.', 'Wie Stufe 1.', 'Der Nächste daneben schaut auch.'] },
  }, padArt: A('schild'),
  objective: { type: 'regie', label: '10 Hardware-Wallets verkaufen', art: A('wallet') },
  texts: {
    success: 'Zehn PS3 verkauft, kein Kassenbon, kein Rückruf. Micha zählt die Scheine, da ist auch Monopolygeld dabei. Egal: „Die halten ewig. Außer man schaltet sie an.“ Am Strand surren zehn Lüfter gegen die Brandung an.',
    fail: 'Am Bollerwagen klebt noch zu viel Ware.',
    time: 'Die Sonne ist weg, die Handtücher auch. Micha sitzt neben dem Bollerwagen und spielt gegen sich selbst. Er verliert.',
    leer: 'Zu viel beschlagnahmt, der Rest reicht nicht mehr. In der Wache spielen sie jetzt zu viert. Einer fragt nach dem Passwort.',
  },
  lines: {
    hildegard: { sus: ['Junge? Was hast du da?'], talk: ['Bist du eingecremt? Hinter den Ohren auch?', 'Setz dich in den Schatten. Du bist ja schon ganz rosa.', 'Die Frau Schmidt ist begeistert. Sie sucht noch den Einschaltknopf.'], calm: ['Der Junge hat ja nie Zeit.'] },
    christian: { sus: ['Micha! Was nimmst du pro Stück?'], talk: ['Nimm Sats, keine Scheine. Plus 70 Prozent.', 'Ich hätte das über die Deutsche Bank abgewickelt.', 'Schick mir die Unzufriedenen. Ich hab Zeit und einen Klappstuhl.'], calm: ['Der kommt noch. Später. Teurer.'] },
  },
  things: { wallet: { art: A('wallet'), label: 'Hardware-Wallet' }, eis: { art: A('eis'), label: 'Eis' }, bier: { art: 'q-dose', label: 'Dosenbier' } },
  legend: {
    ...Object.fromEntries(Object.keys(GAESTE).map(ch => [ch, GAST(ch)])),
    d: { art: A('bollerwagen'), name: 'Bollerwagen', ms: 900, quiet: true, n: 999 },
    h: { art: A('haufen'), name: 'Vergrabene Ware', ms: 700, quiet: true, n: 999 },
    v: { art: A('muschel'), name: 'Strandmuschel', ms: 700, quiet: true, n: 999 },
    e: { art: A('trio'), name: 'Drei Engländer', ms: 1000, quiet: true, n: 999 },
    i: { art: A('eisfahrrad'), name: 'Eisverkäufer', ms: 900, quiet: true, gives: 'eis', say: 'Drei Kugeln. Für jemanden, der zu viel redet.' },
    k: { art: A('kuehlbox'), name: 'Christians Kühlbox', ms: 900, quiet: true, gives: 'bier', say: 'Christians Reserve. Er zählt nach. In Sats.' },
    y: { art: A('volleyball'), name: 'Volleyball', ms: 700, quiet: true, n: 99, cd: 24_000, fuse: { ms: 1800, r: 15, text: 'BALL! VORSICHT!' }, done: 'Weggekickt.', say: 'Elfmeter. Ach nee, Volleyball.' },
    s: FUND(A('sandburg'), 'Sandburg', 'Laufwerk eingebaut.', 'Das ist keine Burg. Das ist eine PS3 im Maßstab drei zu eins.'),
    m: FUND(A('mms'), 'Tüte im Sand', 'Probiert.', 'M&Ms von 2019. Knirscht. Kann auch der Sand sein.'),
    f: FUND('jahr/m09-mosel/a/q-flaschenpost', 'Flaschenpost', 'Gelesen.', 'Da steht: Firmware-Update verfügbar. Die kriegen mich nicht.'),
  },
  start: [68, 160],
  setze: { d: [[74, 170]], v: [[64, 184], [98, 181]], i: [[86, 163]], k: [[86, 181]], y: [[90, 179]], e: [[78, 190]], s: [[84, 188]], m: [[52, 186]], f: [[71, 191]], ...PLATZ.mittag },
  layoutId: 'strand', layout: { name: 'Strand vor dem Portofino' },
  variants: [{
    id: 'mittag', name: 'Hochbetrieb', mix: [5, 3, 4], desc: 'Eine Streife läuft den ganzen Strand ab, und drei Petzen winken ihr. Hildegard sitzt mitten im Weg, zwei Engländer suchen Bier.',
    enemies: [
      { type: 'iw-streife', at: [56, 187], dir: 0, patrol: [[56, 187, 2500, 90], [72, 183, 1500, 90], [96, 180, 2500, 90], [100, 187, 1500, 180], [74, 189, 1500, 180]] },
      { type: 'christian', at: [84, 181], dir: 90, look: [90, 45, 135], talks: 4000 },
      { type: 'hildegard', at: [75, 183], dir: 90, look: [90, 180, 0], talks: 4500 },
      { type: 'iw-tommy', at: [76, 190], dir: 0, patrol: [[76, 190, 3000], [84, 186, 3000]] },
      { type: 'iw-tommy', at: [86, 189], dir: 180, patrol: [[86, 189, 3000], [73, 189, 3000]] },
    ],
  }, {
    id: 'siesta', name: 'Siesta mit Sondengänger', mix: [4, 3, 5], patch: umzug(PLATZ.mittag, PLATZ.siesta),
    desc: 'Nur eine Streife, dafür mehr Reklamationen. Und ein Sondengänger gräbt alles aus, was im Sand liegt. Sicher sind nur die Strandmuscheln.',
    enemies: [
      { type: 'iw-streife', at: [70, 184], dir: 0, patrol: [[70, 184, 2500, 90], [102, 183, 2500, 180], [92, 189, 2000, 180], [56, 190, 2500, 0]] },
      { type: 'iw-sonde', at: [90, 186], dir: 180, patrol: [[90, 186, 1500], [74, 182, 1500], [58, 186, 1500], [74, 189, 1500], [100, 184, 1500]] },
      { type: 'christian', at: [84, 181], dir: 90, look: [90, 45, 135], talks: 4000 },
      { type: 'hildegard', at: [68, 180], dir: 90, patrol: [[68, 180, 5000, 90], [79, 183, 5000, 90]], talks: 4500 },
      { type: 'iw-tommy', at: [80, 188], dir: 180, patrol: [[80, 188, 4000], [73, 187, 4000]] },
    ],
  }],
});
