// Jahresplan 2027: Nachfrist in der Oberfläche (js/jahr/ui.js), mit einer Attrappe statt Browser. An einer Monatsgrenze stehen zwei
// Banner und zwei Einträge im Quests-Tab nebeneinander (laufender Monat, Nachfrist des Finales davor), jeder öffnet seinen eigenen
// Event-Screen. Eigene Datei, weil die Attrappe ein globales document setzt (die Monate fragen sonst danach, ob es ein DOM gibt).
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

test('Monatsgrenze 1.–3.3.: zwei Banner und zwei Einträge, jeder öffnet seinen eigenen Event-Screen; am 4.3. ist die Nachfrist weg', () => {
  const el = fakeEl(), sysEl = fakeEl(), banner = fakeEl(), entry = fakeEl(), gezeigt = [], gestartet = [];
  banner.id = 'jahr-banner';
  let screen = 'screen-map';
  const jahr = createJahr({ el, sysEl, banner, entry, getSave: () => save, persist() {}, toast() {}, sfx: { play() {} }, haptic() {}, show: id => { screen = id; gezeigt.push(id); }, current: () => screen, xp() {},
    busy: () => false, online: null, pos: () => null, onMission: id => gestartet.push(id), onArena: id => gestartet.push(id), changed() {}, kurs: () => null, gebBanner: fakeEl(), gebProfil: fakeEl() });
  const body = el.kinder['.jahr-scroll'], titel = () => el.kinder['.jahr-title'].textContent;

  at('2027-02-28T12:00');
  jahr.applyLook();
  assert.deepEqual([banner.cls.hidden, banner.dataset.monat, entry.dataset.monat, banner.kopien.length, entry.kopien.length], [false, 'm02-alaaf', 'm02-alaaf', 0, 0], 'im Monat: ein Banner, ein Eintrag');
  assert.match(banner.innerHTML, /<b>Alaaf &amp; Ahoi<\/b><span>Neu: Das Abschiedsessen<\/span>/);

  at('2027-03-02T12:00');
  jahr.applyLook();
  const [b2] = banner.kopien, [e2] = entry.kopien;
  assert.deepEqual([banner.dataset.monat, entry.dataset.monat, b2.dataset.monat, e2.dataset.monat], ['m03-expo', 'm03-expo', 'm02-alaaf', 'm02-alaaf'], 'der laufende Monat steht vorn, die Nachfrist dahinter');
  assert.deepEqual([banner.cls.hidden, entry.cls.hidden, b2.cls.hidden, e2.cls.hidden, banner.danach, entry.danach, b2.id], [false, false, false, false, b2, e2, undefined], 'die Kopie steht direkt hinter dem Original und trägt keine id');
  assert.match(banner.innerHTML, /<b>Rabino Empire Masterclass<\/b>/);
  for (const k of [b2, e2]) assert.match(k.innerHTML, /sprites\/viktor\.png[\s\S]*<b>Alaaf &amp; Ahoi<\/b><span>Nur noch bis 3\.3\.: Das Abschiedsessen<\/span>/);
  jahr.applyLook();
  assert.equal(banner.kopien.length, 1, 'jeder Takt nutzt dasselbe Paar weiter');

  // Tipp auf den Banner der Nachfrist: eigener Screen mit genau dem Finale
  b2.click();
  assert.deepEqual([gezeigt.at(-1), titel()], ['screen-jahr', 'Alaaf & Ahoi']);
  assert.match(body.innerHTML, /Der Monat ist vorbei\. Das hier geht noch bis 3\.3\./);
  assert.match(body.innerHTML, /data-mission="m02-abschied" >Spielen/);
  assert.match(body.innerHTML, /nur noch bis 3\.3\./);
  assert.match(body.innerHTML, /Alles geschafft: Rüther nach Wahl \(Legendär, Ostsee\)/, 'die Abschlussbelohnung steht dabei');
  assert.deepEqual(body.innerHTML.match(/data-(mission|arena|section|charter)="[^"]+"/g), ['data-mission="m02-abschied"'], 'sonst nichts aus dem Februar und nichts aus dem März');
  body.hoerer.click({ target: { closest: () => ({ disabled: false, dataset: { mission: 'm02-abschied' } }) } });
  assert.deepEqual(gestartet, ['m02-abschied']);
  // Rückweg aus Mission, Arena oder System (open ohne Monat) führt wieder in diesen Screen
  screen = 'screen-quest'; jahr.open();
  assert.equal(titel(), 'Alaaf & Ahoi');
  // Tipp auf den Eintrag des laufenden Monats: der Screen des März, ohne das Abschiedsessen
  entry.click();
  assert.equal(titel(), 'Rabino Expo');
  assert.equal(/m02-|Der Monat ist vorbei/.test(body.innerHTML), false);
  assert.match(body.innerHTML, /data-mission="m03-lambo"/);
  jahr.open();
  assert.equal(titel(), 'Rabino Expo', 'bleibt beim zuletzt geöffneten Monat');

  // nach der Nachfrist: zweites Paar verborgen; ein offener Screen der Nachfrist fällt auf den laufenden Monat zurück
  e2.click();
  assert.equal(titel(), 'Alaaf & Ahoi');
  at('2027-03-04T00:00');
  jahr.applyLook(); jahr.refresh();
  assert.deepEqual([banner.cls.hidden, banner.dataset.monat, b2.cls.hidden, e2.cls.hidden, b2.innerHTML, b2.dataset.monat, titel()], [false, 'm03-expo', true, true, '', '', 'Rabino Expo']);
  setClock(null);
});
