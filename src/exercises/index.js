import bygg from './bygg.js';
import rattFel from './ratt-fel.js';
import valj from './valj.js';
import placera from './placera.js';
import omvandla from './omvandla.js';
import schema from './schema.js';
import skriv from './skriv.js';

// Sentence-based exercises that "Blandat" can pick from for each item.
const MIXABLE = [bygg, rattFel, valj, placera, schema, skriv];

const blandat = {
  id: 'blandat',
  title: 'Blandat',
  en: 'Mixed',
  desc: 'A different exercise type for every sentence – the best way to review.',
  mixed: true,
  supports: () => true,
};

export const EXERCISES = Object.fromEntries([bygg, rattFel, valj, placera, omvandla, schema, skriv, blandat].map((e) => [e.id, e]));
export { MIXABLE };
