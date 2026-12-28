// Ostern und Frühjahrsputz (2027-03-26 bis 2027-04-30): die Welt des Monats. Gehört Agent B (Welt).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m04-ostern/b/.
// Teil 1 Ostern (26.3.–5.4.): Eiersuche, Osterfrühschoppen am Ostersonntag, Arena Osterinsel, am 1.4. der Aprilscherz.
// Teil 2 Frühjahrsputz (6.–30.4.): Sperrmüllhaufen statt Dosenbier-Stops, Trödelalbum, Arena Viktors Wohnung.
import { now } from '../../clock.js';
import { von } from '../kern.js';
import { screen, sortiere, melde, anzahl, tagVon, N, SEITEN, HAUFEN_JE_FUND, FUND_AM_TAG } from './b/troedel.js';

const B = 'art/jahr/m04-ostern/b/';
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, max = 1e9) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0);
const fmt = n => n.toLocaleString('de-DE');
export const APRIL_BONUS = 1000; // „April, April“: Aufpreise und Gebühren zurück, dazu so viel
export const EIER_ZIEL = 20;     // Erfolg „Eiersucher“
export const HAUFEN_ZIEL = 30;   // Erfolg „Sperrmüll-König“

const UEBERNAHME = '<div class="m04b-ceo"><img src="sprites/moshe.png" alt=""><p><b>Rabino Empire</b> hat Rüther GO gekauft. Neuer CEO: <b>Moshe Hillel</b>.</p></div>'
  + '<p>Ab sofort gilt das Premium-Modell:</p><ul class="m04b-liste"><li>alle Shop-Preise +50 %</li><li>Power-Ups und Fähigkeiten +50 %</li><li>10 Sats Servicegebühr an jedem Dosenbier-Stop</li><li>alle 2 Minuten eine Botschaft des CEO</li></ul>'
  + '<p class="sub">Die finanzielle Wahrheit: Der Preis war vorher einfach zu niedrig.</p>';

// Erfolge. „Schokohase geschmolzen“ gibt es nicht mehr (der Boss ist jetzt der Ur-Moai): dafür „Stein erweicht“. ab = sichtbar und prüfbar ab diesem Tag
// (Osterfrühschoppen ab Ostersonntag, Frühjahrsputz ab 6.4., „Lüften bei Viktor“ ab seinem Termin am 20.4.).
const ERFOLGE = [
  { id: 'm04-fruehschoppen', ab: '2027-03-28', name: 'Osterfrühschoppen', desc: 'Gewinne am Ostersonntag einen Arenakampf mit Christian im Team', icon: 'beer', when: (save, c) => !!c.sys?.schoppen },
  { id: 'm04-eiersucher', name: 'Eiersucher', desc: `Fange ${EIER_ZIEL} Ostereier`, icon: 'star', when: (save, c) => (c.sys?.eier || 0) >= EIER_ZIEL },
  { id: 'm04-moai', name: 'Stein erweicht', desc: 'Besiege den Ur-Moai auf der Osterinsel', icon: 'trophy', when: (save, c) => c.arena('m04-osterinsel').level > 1 || c.arena('m04-osterinsel').mastered },
  { id: 'm04-sperrmuell', ab: '2027-04-06', name: 'Sperrmüll-König', desc: `Durchwühle ${HAUFEN_ZIEL} Sperrmüllhaufen`, icon: 'bag', when: (save, c) => (c.sys?.haufen || 0) >= HAUFEN_ZIEL },
  { id: 'm04-fenster', ab: '2027-04-20', name: 'Viktors Fenster offen', desc: 'Schaffe die Mission „Lüften bei Viktor“', icon: 'quest', when: (save, c) => c.done('m04-lueften') },
  { id: 'm04-album', ab: '2027-04-06', name: 'Trödelalbum voll', desc: `Klebe alle ${N} Trödel-Stücke ein`, icon: 'trophy', when: (save, c) => !!c.sys && anzahl(c.sys) >= N },
];

export default {
  teile: { ostern: ['2027-03-26', '2027-04-05'], putz: ['2027-04-06', '2027-04-30'] },
  tage: { ostersonntag: '2027-03-28', aprilscherz: '2027-04-01' },

  // ---------- Arenen und Bosse ----------
  bosses: {
    // Hildegards Gesicht in Stein, Herrscherin der Schanze seit 1.000 Jahren. Lade-Attacken werden als Ausruf gezeigt (Name + „!“).
    'm04-moai': { name: 'Der Ur-Moai', btc: 700, art: `${B}boss-moai.png`,
      fast: { name: 'Steinblick', damage: 16, every: 2400, warn: 800, show: { src: `${B}fx-stein.png`, path: 'arc-to-me', ms: 500 } },
      charged: [
        { name: 'Junge, komm mal her', damage: 12, warn: 1200, stun: 2500, show: { src: 'art/ab-junge.png', path: 'arc-to-me', ms: 800 } },   // zieht heran: Betäubung
        { name: 'Familientreffen der Köpfe', damage: 0, warn: 1200, summonMs: 10_000,                                                         // wie Hildegards Familientreffen, nur andersherum
          summon: [{ id: 'm04-moai-christian', name: 'Christian-Moai', damage: 4, art: `${B}boss-moai-christian.png` }, { id: 'm04-moai-micha', name: 'Micha-Moai', damage: 4, art: `${B}boss-moai-micha.png` }] },
        { name: 'Sonntagsbraten', damage: 0, warn: 1200, heal: 55, show: { src: `${B}fx-braten.png`, path: 'rise-at-enemy', ms: 800 } },
      ],
      rage: { name: 'Der Stein reißt', art: `${B}boss-moai-wut.png` },              // unter den Rissen kommt das echte Gesicht zum Vorschein
      rules: [{ ruether: 'hildegard', immune: ['Junge, komm mal her'] }] },          // ihren eigenen Spruch hört Hildegard nicht
    // Viktors Geruch mit Eigenleben: eine grüne Wolke mit seinem Umriss
    'm04-mief': { name: 'Der Mief', btc: 560, art: `${B}boss-mief.png`,
      fast: { name: 'Sockenstapel', damage: 13, every: 2300, warn: 800, show: { src: `${B}fx-socke.png`, path: 'arc-to-me', ms: 500 } },
      charged: [
        { name: 'Atme ruhig tief ein', damage: 8, warn: 1200, poison: { perSec: 5, ms: 7000 }, show: { prop: 'gas', path: 'arc-to-me', ms: 800 } },
        { name: 'Ungeschlagene Argumentationslogik', damage: 10, warn: 1200, stun: 3000, show: { prop: 'speech', path: 'arc-to-me', ms: 800 } },   // Viktors Spruch als Ausruf
        { name: 'Deobombe', damage: 0, warn: 1200, heal: 50, show: { src: 'art/ab-deo.png', path: 'rise-at-enemy', ms: 800 } },                    // Deo macht ihn stärker
      ],
      rules: [{ ruether: 'viktor', dealt: 0.5 }] },                                  // Viktor hat sich an sich selbst gewöhnt: halber Schaden
  },
  lines: {
    'm04-moai': { appear: ['Auf der Schanze bestimme ich. Seit 1.000 Jahren.', 'Junge, du kommst spät. Das Essen wird kalt.'],
      fight: ['Familientreffen. Auch in Stein.', 'Sitz gerade.', 'Sonntags wird gegessen, was auf den Tisch kommt.'], rage: ['Jetzt reißt mir aber der Stein!'], defeat: ['Na gut. Aber sonntags bist du pünktlich.'] },
    'm04-mief': { appear: ['Riechst du das? Das bin ich.', 'Die Fenster bleiben zu.'],
      fight: ['Deutsche Bank ist kein Geringverdiener.', 'Duschen wird überschätzt.', 'Ich stand vor der Börse. Die Börse ist weggegangen.'], rage: ['Wer hat hier gelüftet?'], defeat: ['Ich verziehe mich. Der Geruch bleibt.'] },
  },
  arenas: [
    // bleibt als Haunebu-Ziel wie Neuschwabenland; der Gratis-Charter gilt nur zu Ostern (charter unten, deshalb hier kein charter: true)
    { id: 'm04-osterinsel', name: 'Osterinsel', address: 'Rapa Nui, Pazifik', boss: 'm04-moai', bg: `${B}bg-osterinsel.png`, bleibt: true, lat: -27.1258, lon: -109.2769,
      levels: ['Landung', 'Steinbruch', 'Die sieben Köpfe', 'Sonntagsessen', 'Herrscherin seit 1.000 Jahren'], text: 'Die Steinköpfe tragen bekannte Gesichter. Du musst nirgends hin.' },
    { id: 'm04-wohnung', name: 'Viktors Wohnung', address: 'Viktors Wohnung, Hagen', boss: 'm04-mief', bg: `${B}bg-wohnung.png`, bleibt: true, from: '2027-04-06', lat: 51.3449710, lon: 7.4877959,
      levels: ['Flur', 'Wohnzimmer', 'Küche', 'Bad (unbenutzt)', 'Schlafzimmer'], text: 'Die Fenster sind zu. Du musst nirgends hin, du riechst es von hier.' },
  ],
  charter: z => (z.teil.ostern ? [{ id: 'm04-osterflug', name: 'Osterinsel', arena: 'm04-osterinsel', text: 'Zu Ostern gratis: Die Charter-Haunebu fliegt dich zur Osterinsel und zurück.' }] : []),
  // Wer bei Viktor gelüftet hat, kämpft gegen einen Mief mit 20 % weniger HP
  battle: ({ arena, done }) => (arena.id === 'm04-wohnung' && done('m04-lueften') ? { hp: 0.8 } : null),
  // Christians Osterfrühschoppen: am Ostersonntag 24 Stunden doppelter Schaden
  staerken: [{ kampf: ['Werfen mit Dosenbier'], faktor: 2, from: '2027-03-28', to: '2027-03-28', grund: 'Osterfrühschoppen' }],

  // ---------- Varianten ----------
  skins: [
    { id: 'oster', name: 'Oster-Rüther', share: 0.1, teil: 'ostern' },   // in jedem zehnten Ei: Hasenohren über dem echten Gesicht
    { id: 'putz', name: 'Putz-Rüther', share: 0.15, teil: 'putz' },      // Kopftuch und Gummihandschuhe
  ],

  // ---------- Deko im Fenster (Bilder an Markern, Arenen und Stops: css/jahr/m04-ostern-b.css) ----------
  look: z => [z.teil.ostern && 'ostern', z.teil.putz && 'putz', z.tag.ostersonntag && 'ostersonntag', z.tag.aprilscherz && 'aprilscherz'].filter(Boolean).join(' '),
  banner: (z, api) => (z.tag.aprilscherz ? { title: 'Rabino Empire', line: 'Moshe hat Rüther GO übernommen. Alles 50 % teurer.', face: 'moshe' }
    : z.tag.ostersonntag ? { title: 'Osterfrühschoppen', line: 'Christian hat Dosenbier im Osternest gefunden. Heute doppelter Schaden.', face: 'christian' }
    : z.teil.ostern ? { title: 'Eiersuche', line: `${api.peek()?.sys?.eier || 0} Eier gefunden. In jedem zehnten steckt ein Oster-Rüther.`, face: 'hildegard' }
    : { title: 'Frühjahrsputz', line: `Trödelalbum: ${anzahl(api.peek()?.sys)} von ${N} Stücken.`, face: 'hildegard' }),
  stops: z => (z.tag.aprilscherz ? { name: 'Dosenbier-Stop', icon: 'art/icon-beer.png', cooling: 'Dieser Stop kühlt noch ab. Die Servicegebühr nicht.', fee: 10, feeText: 'Servicegebühr',
    say: ['Servicegebühr. Steht im Kleingedruckten.', 'Rabino Empire dankt für Ihren Besuch.'] }
    : z.teil.putz ? { name: 'Sperrmüllhaufen', icon: `${B}icon-sperrmuell.png`, cooling: 'Hier ist schon alles durchwühlt.', say: ['Die ist noch gut.', 'Das kann man noch brauchen.', 'Hildegard: „Das kommt alles weg.“'] } : null),
  // Aprilscherz: Rabino Empire übernimmt wirklich. Shop +50 %, Power-Ups und Fähigkeiten +50 % (kern.js aufpreis), Gebühr je Stop, Clip im Takt
  price: z => (z.tag.aprilscherz ? 1.5 : 1),
  band: z => (z.tag.aprilscherz ? { face: 'moshe', title: 'Moshe hat übernommen', text: 'Premium-Modell: alles 50 % teurer.' } : null),
  clip: z => (z.tag.aprilscherz ? { jede: 120_000, skipAb: 20_000, videos: 'moshe', titel: 'Rabino Empire präsentiert', text: 'Eine Botschaft Ihres neuen CEO.' } : null),
  news: z => [
    ...(z.tag.aprilscherz ? ['Rabino Empire übernimmt Rüther GO. Alle Preise plus 50 Prozent.', 'Neuer CEO Moshe Hillel: „Der Preis war vorher zu niedrig.“'] : []),
    ...(z.tag.ostersonntag ? ['Osterfrühschoppen: Dosenbier-Aktie plus 70 Prozent.'] : []),
    ...(z.teil.ostern ? ['Eiersuche: In jedem zehnten Ei steckt ein Oster-Rüther.'] : []),
    ...(z.teil.putz ? ['Frühjahrsputz: Hildegard kontrolliert mit weißem Handschuh.', 'Sperrmüll in ganz Hagen. Micha trägt alles wieder rein.'] : []),
  ],
  mix: z => (z.tag.aprilscherz ? { christian: { fight: ['Feindliche Übernahme? Ich hätte mehr verlangt.'] }, hildegard: { appear: ['Junge, wer ist dieser Moshe?'] } }
    : z.tag.ostersonntag ? { christian: { appear: ['Dosenbier im Osternest. Hab ich vorher gesagt.'], fight: ['Osterfrühschoppen. Plus 70 Prozent Schaum.'] } }
    : z.teil.ostern ? { hildegard: { appear: ['Junge, such die Eier. Aber ordentlich.'] }, ramona: { appear: ['Die Eier sind noch gut. Die sind von letztem Jahr.'] }, viktor: { appear: ['Faule Eier? Das bin ich nicht.'] } }
    : { hildegard: { appear: ['Frühjahrsputz. Jeder eine Wohnung.'], fight: ['Junge, das nennst du sauber?'] }, micha: { appear: ['Die ist noch gut. Die bleibt.'] }, ramona: { appear: ['Die M&Ms bleiben. Die sind noch gut.'] }, viktor: { appear: ['Lüften wird überschätzt.'] } }),
  board: z => (z.teil.putz ? [row => (row.x?.troedel > 0 ? `Trödel ${row.x.troedel}/${N}` : '')] : []),
  wrapped: c => [
    { id: 'm04-troedel', label: 'Trödelalbum', value: anzahl(c.sys), unit: `von ${N} Stücken`, note: 'Hildegard hat nachgezählt.', face: 'hildegard' },
    { id: 'm04-eier', label: 'Ostereier gefunden', value: c.sys?.eier || 0, unit: 'Eier', note: `${c.sys?.hasen || 0} davon mit Hasenohren.`, face: 'hildegard' },
  ],

  // ---------- Erfolge: jeder erst ab seinem Tag sichtbar (ERFOLGE oben), damit das Profil am Karfreitag nichts vom Frühjahrsputz verrät ----------
  get achievements() { const t = +now(); return ERFOLGE.filter(a => !a.ab || t >= von(a.ab)).map(({ ab, ...a }) => a); },

  // ---------- System: Eiersuche, Osterfrühschoppen, Aprilscherz, Trödelalbum ----------
  system: {
    // eier/hasen: gefangene Ostereier und Oster-Rüther; schoppen: Erfolg „Osterfrühschoppen“; scherz: Übernahme gesehen, „April, April“ steht aus; zuviel: Aufpreise
    // und Gebühren des 1.4.; haufen: durchwühlte Sperrmüllhaufen; seit: Haufen seit dem letzten Fund; fund: Funde an Stops heute;
    // album: 24 Stücke (0/1); seiten: bezahlte Seiten; voll: Rüther fürs volle Album vergeben
    clean(raw) {
      const r = obj(raw), f = obj(r.fund), bits = (a, n) => Array.from({ length: n }, (_, i) => (Array.isArray(a) && a[i] ? 1 : 0));
      return { eier: int(r.eier), hasen: int(r.hasen), schoppen: r.schoppen === true, scherz: r.scherz === true, zuviel: int(r.zuviel), haufen: int(r.haufen), seit: int(r.seit, HAUFEN_JE_FUND),
        fund: { tag: typeof f.tag === 'string' && /^\d{4}-\d\d-\d\d$/.test(f.tag) ? f.tag : '', n: int(f.n, FUND_AM_TAG) }, album: bits(r.album, N), seiten: bits(r.seiten, SEITEN.length), voll: r.voll === true };
    },
    tick(api) {
      // läuft ab Karfreitag für immer: ohne Anlass (besonderer Tag, offene Rückzahlung, Trödel im Inventar) bleibt der Spielstand unberührt
      const z = api.z, p = api.peek();
      if (!z.tag.aprilscherz && !z.tag.ostersonntag && !(p && (p.sys?.scherz || p.sys?.zuviel > 0 || p.inv.troedel > 0))) return;
      const st = api.state;
      if (z.tag.aprilscherz) { // beim Öffnen: der Übernahme-Screen mit Moshe als CEO
        if (api.einmalAmTag('uebernahme')) { st.scherz = true; api.save(); api.sfx('warn'); api.popup({ title: 'Rüther GO wurde übernommen', html: UEBERNAHME, buttons: [{ label: 'Na toll', primary: true }] }); }
      } else if (st.scherz || st.zuviel > 0) { // Mitternacht: alle Aufpreise und Gebühren zurück, dazu 1.000 Sats
        const zurueck = st.zuviel;
        st.zuviel = 0; st.scherz = false;
        api.sats.add(zurueck + APRIL_BONUS); api.save(); api.sfx('win');
        api.popup({ title: 'April, April!', icon: 'coin', html: `<p>Rabino Empire hat Rüther GO nie gekauft. Moshe verkauft weiter nur sein Buch.</p><p>Aufpreise und Gebühren von gestern zurück: <b>${fmt(zurueck)} Sats</b><br>Schmerzensgeld: <b>${fmt(APRIL_BONUS)} Sats</b></p>`, buttons: [{ label: 'Sehr witzig', primary: true }] });
      }
      if (z.tag.ostersonntag && api.einmalAmTag('fanfare')) { api.sfx('win'); api.haptic([40, 60, 40, 60, 120]); api.toast('Osterfrühschoppen! Christian hat Dosenbier im Osternest gefunden: heute doppelter Schaden.', { icon: 'beer', kind: 'achievement' }); api.save(); }
      if (api.inv.get('troedel') > 0) { melde(api, sortiere(api)); api.save(); } // Trödel aus den Missionen (Belohnung von A) einkleben
    },
    sections: api => { const st = api.peek()?.sys; return api.z.teil.putz || anzahl(st) > 0 ? [{ id: 'album', title: 'Trödelalbum', text: `${anzahl(st)} von ${N} Stücken eingeklebt.`, go: 'Aufschlagen', face: 'hildegard', done: !!st?.voll }] : []; },
    onSection(id, api) { if (id === 'album') api.open(); },
    screen,
    on: {
      catch(e, api) { if (api.z.teil.ostern) { api.state.eier++; if (e.skin === 'oster') api.state.hasen++; } }, // jeder Fang zu Ostern ist ein Ei
      arenaWin(e, api) {
        if (!api.z.tag.ostersonntag) return;
        const box = api.box();
        if (api.team().some(uid => box.find(i => i.uid === uid)?.id === 'christian')) api.state.schoppen = true;
      },
      stop(e, api) {
        const z = api.z;
        if (!z.tag.aprilscherz && !z.teil.putz) return; // sonst bleibt der Spielstand unberührt
        const st = api.state;
        if (z.tag.aprilscherz) st.zuviel += int(e.fee);
        if (!z.teil.putz) return;
        st.haufen++; st.seit = Math.min(HAUFEN_JE_FUND, st.seit + 1);
        const tag = tagVon(api.now());
        if (st.fund.tag !== tag) st.fund = { tag, n: 0 };
        if (st.seit >= HAUFEN_JE_FUND && st.fund.n < FUND_AM_TAG) { st.seit = 0; st.fund.n++; api.inv.add('troedel'); melde(api, sortiere(api)); }
      },
      buy(e, api) { // was der Scherz gekostet hat: Differenz zum Preis ohne Aufschlag
        const auf = int(e.cost) - int(e.base);
        if (!api.z.tag.aprilscherz || auf <= 0) return;
        api.state.zuviel += auf;
        if (e.id === 'powerup' || String(e.id).startsWith('ability:')) api.toast(`Rabino-Aufschlag: −${fmt(auf)} Sats`, { icon: 'coin' });
      },
    },
    sync: api => { const n = anzahl(api.peek()?.sys); return n ? { troedel: n } : {}; }, // erst ab dem ersten Stück, vorher verrät die Rangliste nichts
  },
  online: { kinds: {}, sync: { troedel: v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(N, Math.floor(v)) : null) } },
};
