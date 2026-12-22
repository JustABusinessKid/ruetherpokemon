// Hagener Summer Splash: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m07-splash-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m07-splash A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m07-splash'));
