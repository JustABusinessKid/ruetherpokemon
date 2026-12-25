// Ibiza-Welt, Paket „rollen“: Falsche Identitäten. Koch, Bademeister, Arzt, Animateur und Hotelinspektor: Kleidung besorgen, für echt gehalten werden,
// gefragt werden, durchhalten oder auffliegen. rolle.js (Glaubwürdigkeit, Auffliegen, Lohn), kleidung.js (woher, Rollenbuch), anliegen.js (was die
// Leute wollen), folgen.js (was daraus wird), kollegen.js (die Echten, die Familie), inspektor.js (Suite und Señor Salgado). Übergabe: docs/ibiza/rollen.md.
import { vereine } from '../weltlauf/hilfe.js';
import * as rolle from './rolle.js';
import * as kleidung from './kleidung.js';
import * as anliegen from './anliegen.js';
import * as folgen from './folgen.js';
import * as kollegen from './kollegen.js';
import * as inspektor from './inspektor.js';

const TEILE = [rolle, kleidung, anliegen, folgen, kollegen, inspektor], { ende, puls, wetterlage, post, ...daten } = vereine(...TEILE);
export default {
  id: 'rollen', ...daten, clean: rolle.clean, anhang: TEILE.flatMap(t => t.anhang || []),
  gehoert: k => [...inspektor.gehoert(k), ...kleidung.gehoert(k)],
  on: { ort: rolle.ort, minute: k => { rolle.minute(k); inspektor.minute(k); }, tag: k => { rolle.neuerTag(k); folgen.neuerTag(k); inspektor.neuerTag(k); } },
};
