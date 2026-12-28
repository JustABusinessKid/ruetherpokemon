// Ostsee-Kur in Zingst (m05-zingst): Missionen. Weitere Dateien: test/jahr/m05-zingst-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m05-zingst A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig (Kennungen mit dem Kürzel m02)', () => pruefeA('m05-zingst'));
