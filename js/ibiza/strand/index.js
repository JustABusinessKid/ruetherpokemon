// Ibiza-Welt, Paket „strand“ (Punkte 15, 16, 17): Kinderclub und Theater, Kongresszentrum, Strand. Übergabe: docs/ibiza/strand.md.
import { fuege } from './hilfe.js';
import theater from './theater.js';
import shows from './shows.js';
import kongress from './kongress.js';
import strand from './strand.js';
import wasser from './wasser.js';
import strandleben from './strandleben.js';

export default fuege('strand', theater, shows, kongress, strand, wasser, strandleben);
