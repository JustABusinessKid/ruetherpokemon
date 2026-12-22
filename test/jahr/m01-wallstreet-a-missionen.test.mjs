// Rüther GO × Wall Street: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m01-wallstreet-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m01-wallstreet A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m01-wallstreet'));
