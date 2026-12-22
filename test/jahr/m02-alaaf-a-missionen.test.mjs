// Alaaf & Ahoi: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m02-alaaf-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m02-alaaf A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m02-alaaf'));
