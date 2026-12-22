// Ostern und Frühjahrsputz: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m04-ostern-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m04-ostern B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m04-ostern'));
