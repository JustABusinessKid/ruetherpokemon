// Blackout: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m11-blackout-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m11-blackout A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m11-blackout'));
