import bygg from './bygg.js';
import rattFel from './ratt-fel.js';
import valj from './valj.js';
import placera from './placera.js';
import omvandla from './omvandla.js';
import schema from './schema.js';
import skriv from './skriv.js';
import enEtt from './substantiv/en-ett.js';
import bojning from './substantiv/bojning.js';
import valjForm from './substantiv/valj-form.js';
import lucktext from './substantiv/lucktext.js';
import grupp from './substantiv/grupp.js';

const blandat = {
  id: 'blandat',
  title: 'Blandat',
  en: 'Mixed',
  desc: 'A different exercise type for every item – the best way to review.',
  mixed: true,
  supports: () => true,
};

export const EXERCISES = Object.fromEntries([bygg, rattFel, valj, placera, omvandla, schema, skriv, enEtt, bojning, valjForm, lucktext, grupp, blandat].map((e) => [e.id, e]));
