// Mai: Vatertag und Bollerwagen: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m05-mai-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m05-mai A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m05-mai'));
