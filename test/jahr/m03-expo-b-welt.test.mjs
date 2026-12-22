// Rabino Expo: Tests von Agent B (Welt). Weitere Dateien: test/jahr/m03-expo-b-*.test.mjs
import test from 'node:test';
import { pruefeB } from './hilfe.mjs';

test('m03-expo B: Arenen, Bosse, Varianten, Erfolge, System und Online-Arten sind eingehängt und stimmig', () => pruefeB('m03-expo'));
