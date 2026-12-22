// Weinlese an der Mosel: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m09-mosel-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m09-mosel B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m09-mosel'));
