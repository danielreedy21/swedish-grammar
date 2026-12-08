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
import valjPrep from './prepositioner/valj-prep.js';
import prepLucka from './prepositioner/prep-lucka.js';
import prepRattfel from './prepositioner/prep-rattfel.js';
import prepPar from './prepositioner/prep-par.js';
import verbBojning from './verb/bojning.js';
import verbForm from './verb/form.js';
import verbGrupp from './verb/grupp.js';
import { verbValj, verbLucka, verbRattfel } from './verb/gap.js';
import esConjugar from './es-verbos/conjugar.js';

const blandat = {
  id: 'blandat',
  title: 'Blandat',
  en: 'Mixed',
  desc: 'A different exercise type for every item – the best way to review.',
  mixed: true,
  supports: () => true,
};

export const EXERCISES = Object.fromEntries([bygg, rattFel, valj, placera, omvandla, schema, skriv, enEtt, bojning, valjForm, lucktext, grupp, valjPrep, prepLucka, prepRattfel, prepPar, verbBojning, verbForm, verbGrupp, verbValj, verbLucka, verbRattfel, esConjugar, blandat].map((e) => [e.id, e]));
