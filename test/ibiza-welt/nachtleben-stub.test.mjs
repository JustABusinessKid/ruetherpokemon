// Ibiza-Welt, Paket „nachtleben“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/nachtleben-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';
import './nachtleben-hilfe.mjs';

test('Paket nachtleben: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('nachtleben'));
