// Alaaf & Ahoi: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m02-alaaf-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m02-alaaf B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m02-alaaf'));
