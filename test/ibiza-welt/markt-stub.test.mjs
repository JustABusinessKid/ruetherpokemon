// Ibiza-Welt, Paket „markt“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/markt-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket markt: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('markt'));
