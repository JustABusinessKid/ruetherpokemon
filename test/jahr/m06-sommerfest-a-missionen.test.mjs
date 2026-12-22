// Sommerfest auf der Schanze: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m06-sommerfest-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m06-sommerfest A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m06-sommerfest'));
