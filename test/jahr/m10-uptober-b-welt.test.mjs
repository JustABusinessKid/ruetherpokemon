// Uptober und Halloween: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m10-uptober-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m10-uptober B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m10-uptober'));
