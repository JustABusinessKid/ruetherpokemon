// Blackout: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m11-blackout-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m11-blackout B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m11-blackout'));
