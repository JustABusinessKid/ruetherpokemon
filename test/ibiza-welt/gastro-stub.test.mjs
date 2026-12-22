// Ibiza-Welt, Paket „gastro“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/gastro-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket gastro: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('gastro'));
