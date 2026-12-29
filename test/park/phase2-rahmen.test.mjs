// Rahmen-Ergänzung, die das Paket phase2 braucht (dieselbe Zeile haben die Pakete hafenstadt und parkapp)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Rahmen: blick().zoom wählt den Ausschnitt, in Grenzen (gleiche Zeile wie in den Paketen hafenstadt und parkapp)', () => assert.match(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), /if \(q\.zoom\) zoom = clamp\(q\.zoom, 0\.1, ZOOM_MAX\)/));
