// Weinlese an der Mosel: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m09-mosel-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m09-mosel A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m09-mosel'));
