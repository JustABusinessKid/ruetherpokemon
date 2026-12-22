// Rabino Expo, Modul 1 (ab 1.3.2027): der Lambo-Guru. Missionen „Lambo-Fotoshooting“ und „Teilnehmer retten“.
import { plan, BASIS, A } from './karte.js';

// ---------- Lambo-Fotoshooting (40×26, bis zu drei Rüther, Christian steht im Weg) ----------
// Drei Leasingverträge aus dem gemieteten Lambo holen (einer je Gang) und an die Infotafel hängen. Closer nehmen den Vertrag wieder ab
// (er liegt dann wieder im Handschuhfach). Wenn der Fotograf blitzt, posieren alle am Podest und sehen nichts.
const lambo = {
  ...BASIS, id: 'm03-lambo', name: 'Lambo-Fotoshooting', place: 'Rabino Expo, Halle 1', theme: 'm03-messe', finish: 'goal',
  takt: { a: 12000, b: 6000, at: [33, 12], label: 'Blitzlicht' },
  objective: { type: 'do', label: 'Leasingverträge an die Infotafel hängen', art: A('q-vertrag') },
  intro: 'Modul 1: „Mein erster Lambo“. Der Lambo-Guru posiert vor einem gelben Sportwagen, der ihm gehört, sagt er. Im Handschuhfach liegen drei Leasingverträge, und keiner läuft auf seinen Namen. Holt sie heraus und hängt sie an die Infotafel, wo alle Teilnehmer sie lesen können. Christian steht am Podest und ist begeistert.',
  hint: 'Jeder trägt einen Vertrag. Closer nehmen ihn wieder ab, dann liegt er wieder im Lambo. Zum Podest führen drei Wege: vorn an Christian vorbei, hinten durch den Lieferantengang oder unten am Südausgang entlang. Wenn der Fotograf blitzt, posieren am Podest alle und sehen nichts. Der Gong am Glücksrad lockt alle in Hörweite an.',
  texts: {
    success: 'Drei Verträge an der Infotafel: Tagesmiete, Kilometerbegrenzung, Rückgabe bis 18 Uhr. Die Teilnehmer lesen. Der Lambo-Guru erklärt, das sei eine Steuersache. Christian fragt, ob man den Wagen auch in Bitcoin leasen kann. Um 18 Uhr holt ihn der Verleih ab.',
    fail: 'Die Verträge bleiben im Handschuhfach. Der Lambo gehört weiter dem Guru. Sagt der Guru.',
  },
  lines: {
    christian: { sus: ['Moment. Interessierst du dich auch für den Lambo?'], talk: ['Plus 70 Prozent mit Lambo!', 'Das ist kein Auto, das ist ein Asset.', 'Leasing ist praktisch geschenkt. Hab ich durchgerechnet.', 'Ich war Vice President. Ich erkenne ein gutes Geschäft.'], calm: ['Der kauft noch. Später. Teurer.'] },
  },
  things: { vertrag: { art: A('q-vertrag'), label: 'Leasingvertrag' } },
  legend: {
    a: { art: A('q-lambo'), name: 'Der gemietete Lambo', ms: 3500, quiet: true, gives: 'vertrag', done: 'Ein Leasingvertrag!', say: 'Laufzeit: heute. Kilometer: zwölf. Vollkasko: nein.' },
    i: { art: 'q-infotafel', name: 'Infotafel', ms: 3000, quiet: true, needs: 'vertrag', goal: true, n: 3, done: 'Hängt!', say: 'Mieter: Event-Agentur. Fahrer: „der mit der Sonnenbrille“.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-knopf'), name: 'Gong am Glücksrad', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'GONG! HAUPTGEWINN!' }, done: 'Gleich gongt es.', say: 'Hauptgewinn: ein E-Book. Trostpreis: zwei E-Books.' },
    p: { art: A('q-schild'), name: 'Preisliste am Stand', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Gratis-Webinar: 0 Euro. Parkplatz: 40. Wasser: 9. Luft: auf Anfrage.' },
    k: { art: A('q-koffer'), name: 'Koffer hinter dem Podest', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Ein zweites Hemd, Haargel, ein Bahnticket. Zweite Klasse.' },
  },
  layouts: [{
    id: 'halle', name: 'Halle 1', gate: [6, 22],
    map: plan(40, 26)
      .room(1, 1, 38, 24)
      .block(4, 4, 9, 6).block(13, 4, 18, 6).block(22, 4, 27, 6)        // obere Standreihe, dahinter der Lieferantengang
      .block(8, 11, 13, 14).block(18, 11, 23, 14)                       // mittlere Stände
      .block(10, 19, 15, 21).block(20, 19, 25, 21)                      // untere Stände
      .v('T', 28, 8, 10).v('T', 28, 14, 17).h('T', 8, 29, 34).h('T', 17, 29, 34) // Roll-ups rund ums Podest: offen vorn, hinten rechts, unten rechts
      .room(2, 21, 4, 23, 'P')
      .put('a', [33, 12]).put('i', [14, 12]).put('g', [16, 22]).put('p', [19, 10]).put('k', [37, 12])
      .put('~', [11, 8], [12, 8], [20, 8], [21, 8], [16, 16], [17, 16], [25, 16], [26, 13], [5, 16], [6, 16], [30, 20], [31, 20], [34, 5], [35, 5], [31, 10], [31, 15], [2, 9], [3, 9], [28, 22], [18, 2], [19, 2], [29, 2], [9, 2])
      .rows(),
    variants: [{
      id: 'shooting', name: 'Fotoshooting', desc: 'Der Lambo-Guru posiert am Podest, der Fotograf blitzt alle paar Sekunden. Christian steht vorn am Durchgang und erklärt jedem die Rendite. Zwei Closer laufen die Gänge ab.',
      enemies: [
        { type: 'christian', at: [30, 12], dir: 180, look: [180, 135, 225] },
        { type: 'm03-lambo-guru', at: [35, 10], dir: 180, patrol: [[35, 10, 4000, 180], [35, 15, 4000, 180]], takt: true },
        { type: 'm03-crew', at: [31, 14], dir: 315, look: [315, 0], takt: true },
        { type: 'm03-closer', at: [4, 9], dir: 0, confiscate: true, patrol: [[4, 9, 1500], [26, 9, 1500]] },
        { type: 'm03-closer', at: [16, 17], dir: 0, confiscate: true, patrol: [[16, 17, 2000], [26, 17, 2000], [26, 23, 2000], [17, 23, 2000]] },
        { type: 'm03-teilnehmer', at: [6, 2], dir: 0, patrol: [[6, 2, 3000], [30, 2, 3000]] },
        { type: 'm03-teilnehmer', at: [15, 9], dir: 90, look: [90, 180] },
        { type: 'security', at: [36, 21], dir: 180, look: [180, 270] },
      ],
    }, {
      id: 'umgeparkt', name: 'Umgeparkt', desc: 'Der Verleih hat angerufen: Der Lambo steht jetzt abholbereit am Südausgang. Das Podest ist leer, der Guru dreht davor trotzdem seine Story. Christian ist mit umgezogen.',
      over: { takt: null },
      patch: [[33, 12, '.'], [35, 22, 'a']],
      enemies: [
        { type: 'christian', at: [32, 22], dir: 180, look: [180, 225, 135] },
        { type: 'm03-lambo-guru', at: [32, 12], dir: 180, patrol: [[32, 12, 5000, 180], [36, 12, 5000, 270]] },
        { type: 'm03-crew', at: [30, 13], dir: 0, look: [0, 90] },
        { type: 'm03-closer', at: [26, 9], dir: 180, confiscate: true, patrol: [[26, 9, 1500], [4, 9, 1500]] },
        { type: 'm03-closer', at: [27, 18], dir: 90, confiscate: true, patrol: [[27, 18, 2500], [27, 23, 2500]] },
        { type: 'm03-closer', at: [20, 2], dir: 0, confiscate: true, patrol: [[20, 2, 2500], [36, 2, 2500], [36, 6, 2500]] },
        { type: 'm03-teilnehmer', at: [15, 9], dir: 90, look: [90, 180] },
        { type: 'm03-teilnehmer', at: [7, 17], dir: 0, patrol: [[7, 17, 3000], [7, 10, 3000]] },
      ],
    }],
  }],
};

// ---------- Teilnehmer retten (40×26, Hildegard) ----------
// Vier Teilnehmer sitzen mit gezücktem Stift am Tisch. Hildegard holt sie einzeln ab („Junge, komm mal her!“) und bringt sie vor die Tür.
// Oben läuft die Uhr bis zur Unterschrift; jeder Abgeholte bringt Zeit zurück. Closer bringen den Teilnehmer wieder an seinen Tisch.
const WEG = { art: A('q-teilnehmer'), ms: 3000, quiet: true, gives: 'teilnehmer', n: 1, oven: true, done: 'Kommt mit!' };
const teilnehmer = {
  ...BASIS, id: 'm03-teilnehmer', name: 'Teilnehmer retten', place: 'Rabino Expo, Seminarsaal', theme: 'm03-messe', solo: 'hildegard', finish: 'goal',
  takt: { a: 14000, b: 7000, at: [15, 2], label: 'Kontoauszug-Show' },
  oven: { ms: 130_000, add: 40_000, did: 'Einer weniger am Tisch!', labels: ['Teilnehmer: hören zu', 'Teilnehmer: nicken', 'Teilnehmer: zücken den Stift', 'Teilnehmer: unterschreiben!'] },
  objective: { type: 'bring', thing: 'teilnehmer', n: 4, label: 'Teilnehmer vor die Tür bringen', art: A('q-teilnehmer') },
  intro: 'Das Gratis-Webinar ist vorbei, jetzt kommt der Teil mit dem Kugelschreiber. Vier Teilnehmer sitzen im Saal vor einem Vertrag über das „Lambo-Mindset-Paket“. Hildegard holt sie raus, bevor sie unterschreiben: einen nach dem anderen, am Ohr, bis vor die Tür.',
  hint: 'Hildegard bringt immer nur einen. Sieht ein Closer sie mit einem Teilnehmer, sitzt der gleich wieder an seinem Tisch. Jeder Abgeholte bringt Zeit zurück. Während der Kontoauszug-Show schauen die Closer zur Bühne. „Junge, komm mal her!“ zieht auch einen Closer vom Tisch weg, und die Kaffeeglocke im Catering lockt alle in Hörweite an. Durchs Catering führt ein zweiter Weg ins Foyer.',
  texts: {
    success: 'Vier Teilnehmer stehen vor der Tür und haben noch ihr Geld. Hildegard verteilt Plätzchen und eine Standpauke. Drinnen sucht ein Closer vier Kugelschreiber.',
    fail: 'Im Saal wird unterschrieben.',
    burnt: 'Vier Unterschriften. „Herzlichen Glückwunsch zum Lambo-Mindset-Paket!“ Die erste Rate ist heute fällig, die anderen auch.',
  },
  things: { teilnehmer: { art: A('q-teilnehmer'), label: 'Teilnehmer', slow: 0.8 } },
  legend: {
    t: { ...WEG, name: 'Teilnehmer mit Kugelschreiber', say: 'Junge, komm mal her! Leg den Stift weg.' },
    u: { ...WEG, name: 'Teilnehmerin mit Kreditantrag', say: 'Mädchen, komm mal her! Dein Erspartes bleibt, wo es ist.' },
    v: { ...WEG, name: 'Teilnehmer mit Sparbuch', say: 'Junge, komm mal her! Das Sparbuch hat dir die Oma geschenkt.' },
    w: { ...WEG, name: 'Teilnehmer in der ersten Reihe', say: 'Junge, komm mal her! Millionär wirst du auch morgen nicht.' },
    // Ablenkung und Fundstücke
    g: { art: A('q-knopf'), name: 'Kaffeeglocke im Catering', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 12, text: 'KLINGELING! KAFFEE!' }, done: 'Gleich klingelt es.', say: 'Kaffee ist fertig! Da rennen sie. Wie bei mir sonntags.' },
    f: { art: A('q-schild'), name: 'Flipchart', ms: 2000, quiet: true, done: 'Gelesen.', say: '„In 4 Wochen zum Millionär.“ Woche fünf steht nicht drauf.' },
    z: { art: 'q-zettel', name: 'Das Kleingedruckte', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Junge, das ist so klein, das haben die mit Absicht gemacht.' },
  },
  layouts: [{
    id: 'saal', name: 'Seminarsaal', gate: [6, 22],
    map: plan(40, 26)
      .room(1, 1, 30, 17).room(32, 1, 38, 17).room(1, 19, 38, 24)
      .put('D', [6, 18], [24, 18], [35, 18], [31, 5], [31, 14])
      .block(10, 1, 20, 2)                                              // Bühne
      .room(2, 21, 4, 23, 'P')
      .put('t', [5, 7]).put('u', [13, 10]).put('v', [21, 7]).put('w', [26, 12])
      .put('g', [37, 2]).put('f', [3, 1]).put('z', [29, 1])
      .h('~', 6, 8, 18, 2).h('~', 9, 4, 10, 2).h('~', 9, 16, 26, 2).h('~', 13, 6, 22, 2).h('~', 15, 3, 27, 3)  // Stehtische im Saal
      .put('~', [2, 12], [28, 5], [28, 15], [33, 8], [34, 8], [36, 12], [37, 12], [34, 15], [10, 20], [11, 20], [18, 23], [19, 23], [27, 20], [28, 20], [33, 22], [14, 16], [22, 16])
      .put('T', [9, 3], [21, 3], [16, 21], [22, 21])
      .rows(),
    variants: [{
      id: 'vortrag', name: 'Verkaufsvortrag', desc: 'Der Lambo-Guru läuft vor der Bühne auf und ab und zeigt Kontoauszüge. Zwei Closer gehen durch die Reihen, einer steht im Foyer und fängt ab, wer gehen will.',
      enemies: [
        { type: 'm03-lambo-guru', at: [11, 4], dir: 90, patrol: [[11, 4, 5000, 90], [19, 4, 5000, 90]] },
        { type: 'm03-closer', at: [4, 11], dir: 0, confiscate: true, takt: true, patrol: [[4, 11, 2500], [27, 11, 2500]] },
        { type: 'm03-closer', at: [24, 4], dir: 90, confiscate: true, takt: true, patrol: [[24, 4, 3000], [24, 16, 3000]] },
        { type: 'm03-closer', at: [14, 21], dir: 0, confiscate: true, patrol: [[14, 21, 3000], [30, 21, 3000]] },
        { type: 'm03-teilnehmer', at: [8, 14], dir: 270, look: [270, 315], takt: true },
        { type: 'm03-teilnehmer', at: [17, 8], dir: 270, look: [270, 225], takt: true },
        { type: 'm03-teilnehmer', at: [35, 5], dir: 90, patrol: [[35, 5, 4000], [35, 14, 4000]] },
      ],
    }, {
      id: 'pause', name: 'Kaffeepause', desc: 'Pause. Zwei Teilnehmer stehen mit dem Vertrag im Catering, ein Closer pendelt zwischen Kaffee und Saal und redet vom Preis, der nur heute gilt. Der Guru signiert im Foyer.',
      over: { takt: null },
      patch: [[21, 7, '.'], [36, 9, 'v'], [26, 12, '.'], [33, 15, 'w'], [34, 15, '.']],
      enemies: [
        { type: 'm03-lambo-guru', at: [20, 22], dir: 180, patrol: [[20, 22, 6000, 180], [30, 22, 6000, 180]] },
        { type: 'm03-closer', at: [34, 4], dir: 180, confiscate: true, patrol: [[34, 4, 4000], [24, 5, 4000]] },
        { type: 'm03-closer', at: [27, 8], dir: 180, confiscate: true, patrol: [[27, 8, 2500], [3, 8, 2500]] },
        { type: 'm03-closer', at: [12, 16], dir: 0, confiscate: true, patrol: [[12, 16, 3000], [26, 16, 3000]] },
        { type: 'm03-teilnehmer', at: [36, 15], dir: 270, look: [270, 180] },
        { type: 'm03-teilnehmer', at: [10, 22], dir: 0, patrol: [[10, 22, 4000], [15, 20, 4000]] },
        { type: 'm03-teilnehmer', at: [17, 8], dir: 270, look: [270, 225] },
      ],
    }],
  }],
};

export default [lambo, teilnehmer];
