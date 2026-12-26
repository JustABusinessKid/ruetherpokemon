// Ibiza-Welt, Paket „stadtleute“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/stadtleute-*.test.mjs.
import test from 'node:test';
import './stadtleute-hilfe.mjs';
import { pruefePaket } from './hilfe.mjs';

test('Paket stadtleute: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('stadtleute'));
