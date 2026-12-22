// Lichterkrieg mit den Rubberts: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m12-lichterkrieg-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m12-lichterkrieg A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m12-lichterkrieg'));
