// Lichterkrieg mit den Rubberts: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m12-lichterkrieg-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m12-lichterkrieg B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m12-lichterkrieg'));
