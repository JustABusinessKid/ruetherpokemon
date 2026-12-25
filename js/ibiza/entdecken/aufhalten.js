// Ibiza-Welt, Paket „entdecken“: Festquatschen. Einer redet mit jemandem vom Personal, der bleibt stehen und schaut nur noch ihn an; hinter dem Rücken
// gehen die anderen vorbei (figuren.js imBlick). Jeder macht es auf seine Art. Auf denselben fällt einer am selben Tag nur einmal herein, am nächsten
// Tag wird er darauf angesprochen. Wird währenddessen einer erwischt, fliegt es auf (aufgeflogen). welt.js haltAuf hält die Figur und lässt beide reden:
// zeilen = abwechselnd der Rüther und die Figur.
import { MIN_MS, wirke } from '../kern.js';
import { E, GEDULDET, HINWEISE } from './hilfen.js';
import { sitzt } from './rezeption.js';

const bei = (k, m) => wirke({ merkeBei: { [k.f.merke]: m } }, k); // k.f.merke: die Figur, mit der geredet wird (Lauf der Aktivität)
const einmalAmTag = (k, key, w) => { if (k.s.einmal[E(key)] !== k.l.tag) wirke({ einmal: E(key), ...w }, k); };
export const ART = {
  viktor: { min: 12, name: 'Viktor diskutiert', stil: ', danach ist dicke Luft', morgen: 'Nein. Heute wird nicht diskutiert.',
    zeilen: ['Darf ich da kurz einhaken?', 'Eigentlich nicht.', 'Rein rechtlich ist das ja strittig.', 'Was ist strittig?', 'Genau das ist die Frage.', 'Ich habe um elf Pause.', 'Nehmen wir an, der Markt wäre ein Pool.', 'Dann gehen Sie doch baden.', 'Ich bade nicht. Ich investiere.', 'Dauert das noch lange?', 'Drittens. Erstens kommt am Schluss.', 'Er zählt rückwärts. Hilfe.'],
    ende: k => { bei(k, { 'auf-sauer': k.l.tag }); wirke({ ruf: { personal: -1 }, sagt: 'Viktor hat gewonnen. Worum es ging, weiß keiner. Reden will hier heute niemand mehr.' }, k); } },
  hildegard: { min: 4, name: 'Hildegard fragt nach dem Essen', stil: ', macht beliebt', morgen: 'Ich habe heute gegessen! Im Sitzen!',
    zeilen: ['Kind, hast du heute schon gegessen?', 'Ein Brötchen. Im Stehen.', 'Im Stehen! Davon wird man krank.', 'Das sagt meine Mutter auch.', 'Kluge Frau. Zieh dir was über.', 'Es sind 31 Grad.'],
    ende: { ruf: { personal: 2 }, laune: 2, sagt: 'Hildegard hat einen Apfel dagelassen. Das spricht sich herum.' } },
  christian: { min: 8, name: 'Christian verkauft Bitcoin', stil: ', manchmal klappt es', morgen: 'Steht der Kurs besser? Ich frage für jemanden.',
    zeilen: ['Weißt du, was ein Bitcoin ist?', 'So eine Münze?', 'Keine Münze. Eine Haltung.', 'Und was kostet die Haltung?', 'Das ist die falsche Frage. Kauf.', 'Geht das auch in bar?', 'Früher war ich Vice President.', 'Und jetzt?', 'Jetzt bin ich früh dran.', 'Aha. Wofür?'],
    ende: k => (k.rng() < 0.5 ? einmalAmTag(k, 'auf-verkauft', { sats: 80, laune: 3, sagt: 'Verkauft. Der erste Kunde seit 2021.' }) : wirke({ sagt: '„Ich überlege es mir.“ Das hört Christian seit 2013.' }, k)) },
  ramona: { min: 9, name: 'Ramona lässt sich alle Preise nennen', stil: '', morgen: 'Der Stuhl ist immer noch nicht zu verkaufen.',
    zeilen: ['Was kostet der Stuhl da?', 'Der ist nicht zu verkaufen.', 'Und wenn ich zwei nehme?', 'Auch zwei nicht.', 'Das Tablett. Letzter Preis?', 'Das gehört dem Hotel.', 'Fünfzig, und ich trage es selbst.', 'Da müsste ich nachfragen.', 'Dann frag. Ich habe Urlaub.', 'Der Chef lacht nur.'],
    ende: k => einmalAmTag(k, 'auf-rabatt', { gib: { dosenbier: 1 }, laune: 2, sagt: 'Kein Stuhl. Aber ein Dosenbier als Mengenrabatt.' }) },
  micha: { min: 6, name: 'Micha fragt nach dem WLAN', stil: ', und liest dann mit', morgen: 'Das Passwort ist neu. Schönen Urlaub.',
    zeilen: ['Sag mal, WLAN. Nur so als Wort.', 'Gästenetz. Steht auf der Karte.', 'Und das andere? Das schnelle?', 'Es gibt kein anderes.', 'Ich seh es. Es heißt „NICHT_GAESTE“.', 'Das ist der Drucker.', 'Drucker haben keine fünf Balken.', 'Der schon.'],
    ende: k => wirke({ laune: 3, tagebuch: `Micha liest beim Personal mit. ${HINWEISE.funk(k)}`, sagt: 'Micha ist im Netz vom Personal. Wer wo steht, steht im Tagebuch.' }, k) },
};
const merk = k => k.s.merk[k.f?.id] || {};
export const kann = k => !k.s.in && k.team.some(w => ART[w]) && (k.alle || []).length - sitzt(k.s, k.l).length > 1; // allein gibt es niemanden, der die Zeit nutzt
const durch = (k, wer) => { const m = merk(k); return m['auf-flog'] >= k.l.tag - 1 ? 'Ihr zwei? Der eine redet, der andere läuft. Nicht mit mir.' : m['auf-sauer'] === k.l.tag ? 'Heute bitte keine Gespräche mehr. Ich hatte schon eins.' : m[`auf-${wer}`] === k.l.tag ? 'Das hatten wir heute schon.' : ''; };
const wahl = Object.entries(ART).flatMap(([wer, a]) => [
  { text: `${a.name} (${a.min} Min.${a.stil})`, wenn: k => k.team.includes(wer) && !durch(k, wer), wirkung: k => wirke({ merke: { [`auf-${wer}`]: k.l.tag } }, k), tun: { aktivitaet: E(`auf-${wer}`), haelt: wer } },
  { text: `${a.name.split(' ')[0]}: noch einmal versuchen`, ohneRuf: true, wenn: k => k.team.includes(wer) && !!durch(k, wer), sagt: k => durch(k, wer) }]);
export const WER = { id: E('auf-wer'), nur: true, sagt: '(Wer von euch redet? So lange schaut diese Person nur ihn an. Rote Punkte am Boden: Da sieht sie euch noch. Dahinter nicht.)', wahl: [...wahl, { text: 'Doch nicht' }] };

export default {
  anhang: [{ tags: ['personal', 'security'],
    wahl: [{ text: 'Aufhalten, damit die anderen ungesehen vorbeikommen', wenn: kann, weiter: E('auf-wer') }],
    rede: [WER],
    nah: [{ wenn: k => k.team.some(w => merk(k)[`auf-${w}`] === k.l.tag - 1), sagt: k => (merk(k)['auf-flog'] === k.l.tag - 1 ? 'Gestern abgelenkt. Heute schaue ich nach hinten.' : ART[k.team.find(w => merk(k)[`auf-${w}`] === k.l.tag - 1)].morgen) }] }],
  aktivitaeten: Object.fromEntries(Object.entries(ART).map(([wer, a]) => [E(`auf-${wer}`), {
    form: 'dauer', name: a.name, text: 'Der Rücken ist frei. Tippe rechts auf ein anderes Gesicht und geh vorbei, solange geredet wird.', haltung: 'steht', min: a.min, sek: a.min * MIN_MS / 1000 /* kein Zeitraffer: Die Zeit brauchen die anderen */, zeilen: a.zeilen,
    ende: k => { wirke(a.ende, k); if (a !== ART.viktor) wirke({ zustand: { [GEDULDET]: 10 } }, k); /* wer nett war, darf in Ruhe hinausgehen */ },
    aufgeflogen: k => { bei(k, { 'auf-flog': k.l.tag }); wirke({ ruf: { personal: -2 }, laune: -2, zaehle: E('aufgeflogen'), tagebuch: 'Ablenkung aufgeflogen. Das Personal weiß jetzt, wer zusammengehört.', sagt: 'Aufgeflogen: Man weiß jetzt, dass ihr zusammengehört.' }, k); } }])),
};
