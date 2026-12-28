// Jahresplan 2027: Nachfrist in der Oberfläche (js/jahr/ui.js), mit einer Attrappe statt Browser. Es stehen zwei Banner und zwei
// Einträge im Quests-Tab nebeneinander (laufender Monat, Nachfrist des Finales davor), jeder öffnet seinen eigenen Event-Screen.
// Beispiel ist die Ostsee-Kur in Zingst (m05-zingst, 11.–28.5.): Sie läuft neben dem Mai, ihr Finale steht bis zum 31.5. in der Nachfrist. Eigene Datei, weil die Attrappe ein globales document setzt (die Monate fragen sonst danach, ob es ein DOM gibt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../js/clock.js';
import { RUETHERS } from '../../js/data.js';
import { emptySaveV3, catchReward } from '../../js/progress.js';

function fakeEl() {
  const el = { cls: {}, style: {}, dataset: {}, innerHTML: '', textContent: '', kinder: {}, hoerer: {}, kopien: [], danach: null,
    classList: { toggle(k, an) { el.cls[k] = an; }, add(k) { el.cls[k] = true; }, remove(k) { el.cls[k] = false; }, contains: k => !!el.cls[k] },
    querySelector: sel => (el.kinder[sel] ||= fakeEl()), querySelectorAll: () => [], addEventListener(typ, f) { el.hoerer[typ] = f; }, removeAttribute(k) { delete el[k]; },
    cloneNode() { const k = fakeEl(); k.cls = { ...el.cls }; el.kopien.push(k); return k; }, after(k) { el.danach = k; }, click() { el.hoerer.click?.({}); }, appendChild() {}, remove() {} };
  return el;
}
const popupEl = fakeEl(); popupEl.cls.hidden = true;
globalThis.document = { body: fakeEl(), getElementById: id => (id === 'popup' ? popupEl : fakeEl()), querySelector: () => fakeEl(), querySelectorAll: () => [], createElement: () => fakeEl(), addEventListener() {}, hidden: false };
const { createJahr } = await import('../../js/jahr/ui.js');
await import('../../js/jahr/index.js');

const at = s => setClock(new Date(s));
const save = emptySaveV3();
save.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
for (const r of RUETHERS) catchReward(save, r.id, 'normal', 1);
for (const id of ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert']) save.questLog[id] = { done: true, best: 1 };

test('Kur und Mai, dann Nachfrist 29.–31.5.: zwei Banner und zwei Einträge, jeder öffnet seinen eigenen Event-Screen; am 1.6. ist die Nachfrist weg', () => {
  const el = fakeEl(), sysEl = fakeEl(), banner = fakeEl(), entry = fakeEl(), gezeigt = [], gestartet = [];
  banner.id = 'jahr-banner';
  let screen = 'screen-map';
  const jahr = createJahr({ el, sysEl, banner, entry, getSave: () => save, persist() {}, toast() {}, sfx: { play() {} }, haptic() {}, show: id => { screen = id; gezeigt.push(id); }, current: () => screen, xp() {},
    busy: () => false, online: null, pos: () => null, onMission: id => gestartet.push(id), onArena: id => gestartet.push(id), changed() {}, kurs: () => null, gebBanner: fakeEl(), gebProfil: fakeEl() });
  const body = el.kinder['.jahr-scroll'], titel = () => el.kinder['.jahr-title'].textContent;

  // vor der Kur: nur der Mai, ein Banner, ein Eintrag
  at('2027-05-05T12:00');
  jahr.applyLook();
  assert.deepEqual([banner.cls.hidden, banner.dataset.monat, entry.dataset.monat, banner.kopien.length, entry.kopien.length], [false, 'm05-mai', 'm05-mai', 0, 0], 'vor der Kur: ein Banner, ein Eintrag');

  // im Fenster der Kur laufen zwei Monate: die Kur vorn (sie steht in der Registry vor dem Mai), der Mai dahinter
  at('2027-05-28T12:00');
  jahr.applyLook();
  const [b2] = banner.kopien, [e2] = entry.kopien;
  assert.deepEqual([banner.dataset.monat, entry.dataset.monat, b2.dataset.monat, e2.dataset.monat], ['m05-zingst', 'm05-zingst', 'm05-mai', 'm05-mai']);
  assert.deepEqual([banner.cls.hidden, entry.cls.hidden, b2.cls.hidden, e2.cls.hidden, banner.danach, entry.danach, b2.id], [false, false, false, false, b2, e2, undefined], 'die Kopie steht direkt hinter dem Original und trägt keine id');
  assert.match(banner.innerHTML, /art\/boss-stefan\.png[\s\S]*<b>Ostsee-Kur in Zingst<\/b><span>Neu: Das Abschiedsessen<\/span>/);
  assert.match(b2.innerHTML, /<b>Bollerwagen &amp; Maibaum<\/b>/);
  assert.equal(document.body.dataset.jahr, 'm05-zingst m05-mai ostsee', 'body[data-jahr] trägt beide Monate und den Look der Kur');

  // Nachfrist: der laufende Mai steht vorn, die Kur dahinter
  at('2027-05-30T12:00');
  jahr.applyLook();
  assert.deepEqual([banner.dataset.monat, entry.dataset.monat, b2.dataset.monat, e2.dataset.monat], ['m05-mai', 'm05-mai', 'm05-zingst', 'm05-zingst'], 'der laufende Monat steht vorn, die Nachfrist dahinter');
  assert.match(banner.innerHTML, /<b>Bollerwagen &amp; Maibaum<\/b>/);
  for (const k of [b2, e2]) assert.match(k.innerHTML, /sprites\/viktor\.png[\s\S]*<b>Ostsee-Kur in Zingst<\/b><span>Nur noch bis 31\.5\.: Das Abschiedsessen<\/span>/);
  assert.equal(document.body.dataset.jahr, 'm05-mai', 'der Look der Kur ist aus');
  jahr.applyLook();
  assert.equal(banner.kopien.length, 1, 'jeder Takt nutzt dasselbe Paar weiter');

  // Tipp auf den Banner der Nachfrist: eigener Screen mit genau dem Finale
  b2.click();
  assert.deepEqual([gezeigt.at(-1), titel()], ['screen-jahr', 'Ostsee-Kur in Zingst']);
  assert.match(body.innerHTML, /<p class="hint">Die Kur ist vorbei\. Das hier geht noch bis 31\.5\.<\/p>/, 'der Mai läuft noch: Hier steht nicht „Der Monat ist vorbei“ (Registry: vorbei)');
  assert.match(body.innerHTML, /data-mission="m02-abschied" >Spielen/);
  assert.match(body.innerHTML, /nur noch bis 31\.5\./);
  assert.match(body.innerHTML, /Alles geschafft: Rüther nach Wahl \(Legendär, Ostsee\)/, 'die Abschlussbelohnung steht dabei');
  assert.deepEqual(body.innerHTML.match(/data-(mission|arena|section|charter)="[^"]+"/g), ['data-mission="m02-abschied"'], 'sonst nichts von der Kur und nichts aus dem Mai');
  body.hoerer.click({ target: { closest: () => ({ disabled: false, dataset: { mission: 'm02-abschied' } }) } });
  assert.deepEqual(gestartet, ['m02-abschied']);
  // Rückweg aus Mission, Arena oder System (open ohne Monat) führt wieder in diesen Screen
  screen = 'screen-quest'; jahr.open();
  assert.equal(titel(), 'Ostsee-Kur in Zingst');
  // Tipp auf den Eintrag des laufenden Monats: der Screen des Mai, ohne das Abschiedsessen
  entry.click();
  assert.equal(titel(), 'Mai: Vatertag und Bollerwagen');
  assert.equal(/m02-|ist vorbei/.test(body.innerHTML), false);
  assert.match(body.innerHTML, /data-mission="m05-maibaum"/);
  jahr.open();
  assert.equal(titel(), 'Mai: Vatertag und Bollerwagen', 'bleibt beim zuletzt geöffneten Monat');

  // nach der Nachfrist: zweites Paar verborgen; ein offener Screen der Nachfrist fällt auf den laufenden Monat zurück
  e2.click();
  assert.equal(titel(), 'Ostsee-Kur in Zingst');
  at('2027-06-01T00:00');
  jahr.applyLook(); jahr.refresh();
  assert.deepEqual([banner.cls.hidden, banner.dataset.monat, b2.cls.hidden, e2.cls.hidden, b2.innerHTML, b2.dataset.monat, titel()], [false, 'm06-sommerfest', true, true, '', '', 'Sommerfest auf der Schanze']);
  setClock(null);
});

test('Nachfrist eines ganzen Monats: Der Hinweis im Event-Screen heißt weiter „Der Monat ist vorbei“', () => {
  const el = fakeEl(), banner = fakeEl(), entry = fakeEl();
  let screen = 'screen-map';
  const sp = emptySaveV3();
  sp.profile = { nickname: 'Adolf', avatar: 'micha', token: 't' };
  for (const id of ['m03-lambo', 'm03-teilnehmer', 'm03-zypern', 'm03-paketflut', 'm03-bot', 'm03-insider', 'm03-kulisse']) sp.questLog[id] = { done: true, best: 1 };
  const jahr = createJahr({ el, sysEl: fakeEl(), banner, entry, getSave: () => sp, persist() {}, toast() {}, sfx: { play() {} }, haptic() {}, show: id => { screen = id; }, current: () => screen, xp() {},
    busy: () => false, online: null, pos: () => null, onMission() {}, onArena() {}, changed() {}, kurs: () => null, gebBanner: fakeEl(), gebProfil: fakeEl() });
  at('2027-03-27T12:00');
  jahr.applyLook(); jahr.open('m03-expo');
  assert.equal(el.kinder['.jahr-title'].textContent, 'Rabino Expo');
  assert.match(el.kinder['.jahr-scroll'].innerHTML, /<p class="hint">Der Monat ist vorbei\. Das hier geht noch bis 28\.3\.<\/p>/);
  setClock(null);
});
