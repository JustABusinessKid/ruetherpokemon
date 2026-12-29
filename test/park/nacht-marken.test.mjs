// nacht, jahreszeit und phase2: In keinem Satz steckt ein Markenname, auch keiner, der im Alltag als Wort durchgeht (das Schreiben mit dem dicken Stift, das Suchen im Netz)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const MARKEN = /edding|goog(?:le|el)|\btesa|zewa|labello|post-?it|\blego\b|playmobil|whats-?app|instagram|tik-?tok|youtube|facebook|netflix|disney|coca|pepsi|\bfanta\b|red bull|nutella|haribo|mcdonald|\bbmw\b|mercedes|\bvw\b|porsche|\bopel\b|\bjeep\b|\bvespa\b|kärcher|\bhilti\b|\bflex\b|\bbosch\b|thermomix|tupper|walkman|i-?pad|i-?phone|\bandroid|\bnike\b|adidas|plexiglas|styropor|inbus|teflon|ohropax|aspirin|pampers|jacuzzi|bobby-?car|dixi|aldi|\blidl\b|ikea|\bm&m\b(?!s)|europa-?park|phantasialand|heide-?park|zippo|maglite|swarovski|bacardi|jägermeister/i;
test('Keine Marken in den Texten von nacht, jahreszeit und phase2', () => {
  let n = 0;
  for (const p of ['nacht', 'jahreszeit', 'phase2']) for (const f of readdirSync(new URL(`../../js/park/${p}/`, import.meta.url))) { n++; readFileSync(new URL(`../../js/park/${p}/${f}`, import.meta.url), 'utf8').split('\n').forEach((z, i) => assert.doesNotMatch(z, MARKEN, `js/park/${p}/${f}:${i + 1} ${MARKEN.exec(z)?.[0]}`)); }
  assert.ok(n >= 12); assert.match('mit Edding', MARKEN); assert.match('gegoogelt', MARKEN);
});
