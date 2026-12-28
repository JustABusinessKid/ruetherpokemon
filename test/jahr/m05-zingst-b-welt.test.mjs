// Ostsee-Kur in Zingst (m05-zingst): Welt. Weitere Dateien: test/jahr/m05-zingst-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m05-zingst B: Arena, Boss, Variante, Erfolge und System sind eingehängt und stimmig (Kennungen mit dem Kürzel m02)', () => pruefeB('m05-zingst'));
