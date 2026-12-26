// Ibiza-Welt, Paket „tauchen“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/tauchen-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket tauchen: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('tauchen'));
