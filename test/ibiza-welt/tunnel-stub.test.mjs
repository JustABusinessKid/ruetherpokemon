// Ibiza-Welt, Paket „tunnel“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/tunnel-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket tunnel: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('tunnel'));
