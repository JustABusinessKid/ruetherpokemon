// Rüther GO × Wall Street: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m01-wallstreet-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m01-wallstreet B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m01-wallstreet'));
