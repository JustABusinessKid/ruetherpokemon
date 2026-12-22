// Hagener Summer Splash: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m07-splash-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m07-splash B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m07-splash'));
