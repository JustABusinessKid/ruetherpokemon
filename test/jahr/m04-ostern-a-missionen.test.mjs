// Ostern und Frühjahrsputz: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m04-ostern-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m04-ostern A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m04-ostern'));
