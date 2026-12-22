// Mai: Vatertag und Bollerwagen: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m05-mai-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m05-mai B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m05-mai'));
