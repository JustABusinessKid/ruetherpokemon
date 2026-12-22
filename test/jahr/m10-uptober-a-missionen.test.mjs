// Uptober und Halloween: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m10-uptober-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m10-uptober A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m10-uptober'));
