// Ibiza-Welt, Paket „laeden“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests stehen in test/ibiza-welt/laeden-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Paket laeden: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('laeden'));
