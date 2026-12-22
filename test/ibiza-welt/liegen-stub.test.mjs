// Ibiza-Welt, Paket „liegen“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/liegen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket liegen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('liegen'));
