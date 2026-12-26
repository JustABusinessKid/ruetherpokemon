// Ibiza-Welt, Paket „hafen“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/hafen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket hafen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('hafen'));
