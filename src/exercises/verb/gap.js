import valjPrep from '../prepositioner/valj-prep.js';
import prepLucka from '../prepositioner/prep-lucka.js';
import prepRattfel from '../prepositioner/prep-rattfel.js';

// The gap exercises only use generic gap-item fields (answers, wrong, h, rule, wn), so the verb section
// reuses them under its own names.
export const verbValj = {
  ...valjPrep,
  id: 'verb-valj',
  title: 'Välj verbform',
  en: 'Choose the verb form',
  desc: 'Pick the right form in a sentence: preteritum or perfekt, with or without att.',
};

export const verbLucka = {
  ...prepLucka,
  id: 'verb-lucka',
  title: 'Lucktext',
  en: 'Fill the gap',
  desc: 'Type the right form of the verb in brackets. Recall from memory – the strongest drill.',
};

export const verbRattfel = {
  ...prepRattfel,
  id: 'verb-rattfel',
  title: 'Rätt eller fel?',
  en: 'Right or wrong?',
  desc: 'Decide whether the verb form in the sentence is right – e.g. “har sett … i går”.',
};
