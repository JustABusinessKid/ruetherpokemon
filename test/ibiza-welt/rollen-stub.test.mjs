// Ibiza-Welt, Paket „rollen“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/rollen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket rollen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('rollen'));
