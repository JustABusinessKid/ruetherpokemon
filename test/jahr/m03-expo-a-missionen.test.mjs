// Rabino Expo: Tests von Agent A (Missionen). Weitere Dateien: test/jahr/m03-expo-a-*.test.mjs
import test from 'node:test';
import { pruefeA } from './hilfe.mjs';

test('m03-expo A: Missionen, Gegnertypen, Schauplätze und Events sind eingehängt und stimmig', () => pruefeA('m03-expo'));
