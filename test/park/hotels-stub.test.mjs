// Park-Welt, Paket „hotels“: Pflichtprüfung des Welt-Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/park/hotels-*.test.mjs.
import test from 'node:test';
import { pruefePaket } from './hilfe.mjs';

test('Park-Paket hotels: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('hotels'));
