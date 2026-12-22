// Ibiza-Welt, Paket „missionen“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/missionen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket missionen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('missionen'));
