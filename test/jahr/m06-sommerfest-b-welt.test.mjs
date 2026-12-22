// Sommerfest auf der Schanze: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m06-sommerfest-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m06-sommerfest B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m06-sommerfest'));
