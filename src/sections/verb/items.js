import { P } from '../../core/prep.js';

// Sentence items (gap model from core/prep.js). `h` is the verb shown as a hint next to the gap.
// Wrong options are vetted by hand; `wn` explains wrong options that are real Swedish with another meaning.
// Ids are positional: append new items at the end of a topic.

export const RULES = {
  pretTime: 'Preteritum när något hände vid en bestämd tidpunkt i det förflutna: i går, i lördags, förra året, 2015, när jag var liten.',
  perfExp: 'Perfekt (har + supinum) utan tidpunkt – erfarenhet eller något som är klart nu: Har du någonsin varit i Japan? Jag har redan läst den.',
  perfDuration: 'har + supinum + i/sedan för något som började förr och fortfarande pågår: Jag har bott här i tre år.',
  plusq: 'Pluskvamperfekt (hade + supinum) för något som hände före en annan händelse i det förflutna.',
  supAfterHa: 'Efter har/hade kommer supinum (har skrivit, har ätit) – inte preteritum eller presens.',
  modal: 'Modala hjälpverb följs av infinitiv utan «att»: kan, vill, ska, måste, får, bör, behöver, skulle vilja – och brukar.',
  verka: 'verka och tänka (= ha tänkt sig, planera) följs också av infinitiv utan «att»: Hon verkar vara trött.',
  att: 'Vanliga verb (tycka om, älska, planera) och uttryck som «det är roligt» följs av att + infinitiv.',
  attPrep: 'Efter en preposition kommer att + infinitiv: trött på att vänta, bestämma sig för att sluta.',
};

const PERF_NOT_WITH_TIME = 'Med en bestämd tidpunkt i det förflutna används preteritum, inte perfekt.';

export const ITEMS = {
  tempus: [
    P('Jag [såg] filmen i går.', 'I saw the film yesterday.', { h: 'se', w: ['har sett', 'ser'], r: 'pretTime', wn: { 'har sett': PERF_NOT_WITH_TIME } }),
    P('Vi [flyttade] hit 2015.', 'We moved here in 2015.', { h: 'flytta', w: ['har flyttat', 'flyttar'], r: 'pretTime', wn: { 'har flyttat': PERF_NOT_WITH_TIME } }),
    P('Hon [kom] hem klockan tio i går kväll.', 'She came home at ten last night.', { h: 'komma', w: ['har kommit', 'kommer'], r: 'pretTime', wn: { 'har kommit': PERF_NOT_WITH_TIME } }),
    P('Vi [bodde] i Umeå när jag var liten.', 'We lived in Umeå when I was little.', { h: 'bo', w: ['har bott', 'bor'], r: 'pretTime', wn: { 'har bott': PERF_NOT_WITH_TIME } }),
    P('Vi [åkte] till Grekland förra sommaren.', 'We went to Greece last summer.', { h: 'åka', w: ['har åkt', 'åker'], r: 'pretTime', wn: { 'har åkt': PERF_NOT_WITH_TIME } }),
    P('Jag [städade] hela lägenheten i lördags.', 'I cleaned the whole flat last Saturday.', { h: 'städa', w: ['har städat', 'städar'], r: 'pretTime', wn: { 'har städat': PERF_NOT_WITH_TIME } }),
    P('Jag [vaknade] klockan sex i går.', 'I woke up at six yesterday.', { h: 'vakna', w: ['har vaknat', 'vaknar'], r: 'pretTime', wn: { 'har vaknat': PERF_NOT_WITH_TIME } }),
    P('Jag [började] plugga svenska för två år sedan.', 'I started studying Swedish two years ago.', { h: 'börja', w: ['har börjat', 'börjar'], r: 'pretTime', wn: { 'har börjat': 'för två år sedan är en bestämd tidpunkt – då används preteritum.' } }),
    P('Jag [har bott] här i tre år.', 'I have lived here for three years.', { h: 'bo', w: ['bodde', 'bor'], r: 'perfDuration', wn: { bodde: '«bodde» betyder att du inte bor här längre.', bor: 'Presens + «i tre år» säger inte att det började förr och fortfarande pågår – använd perfekt.' } }),
    P('Vi [har känt] varandra sedan 2010.', 'We have known each other since 2010.', { h: 'känna', w: ['kände', 'känt'], r: 'perfDuration', wn: { känt: 'Supinum står aldrig ensamt i en huvudsats – det behöver «har».', kände: '«kände» betyder att det är över nu – för något som fortfarande gäller används perfekt.' } }),
    P('Har du någonsin [varit] i Japan?', 'Have you ever been to Japan?', { h: 'vara', w: ['var', 'är'], r: 'supAfterHa' }),
    P('Jag har aldrig [ätit] sushi.', 'I have never eaten sushi.', { h: 'äta', w: ['åt', 'ätat'], r: 'supAfterHa' }),
    P('Jag har redan [läst] boken.', 'I have already read the book.', { h: 'läsa', w: ['läste', 'läsit'], r: 'supAfterHa' }),
    P('Har ni [ätit] middag än?', 'Have you had dinner yet?', { h: 'äta', w: ['åt', 'äter'], r: 'supAfterHa' }),
    P('Jag har [skrivit] tre mejl i dag.', 'I have written three emails today.', { h: 'skriva', w: ['skrev', 'skrivat'], r: 'supAfterHa' }),
    P('Han har [sagt] att han kommer.', 'He has said that he is coming.', { h: 'säga', w: ['sa', 'sägt'], r: 'supAfterHa' }),
    P('Vi har [bott] i Malmö sedan 2018.', 'We have lived in Malmö since 2018.', { h: 'bo', w: ['bodde', 'boat'], r: 'supAfterHa' }),
    P('Har du [träffat] min syster?', 'Have you met my sister?', { h: 'träffa', w: ['träffade', 'träffar'], r: 'supAfterHa' }),
    P('Vi har [haft] tur med vädret.', "We've been lucky with the weather.", { h: 'ha', w: ['hade', 'havt'], r: 'supAfterHa' }),
    P('Hon har [blivit] sjuk.', 'She has become ill.', { h: 'bli', w: ['blev', 'blivt'], r: 'supAfterHa' }),
    P('Har du [druckit] kaffe i dag?', 'Have you had coffee today?', { h: 'dricka', w: ['drack', 'drickit'], r: 'supAfterHa' }),
    P('Tåget har redan [gått].', 'The train has already left.', { h: 'gå', w: ['gick', 'gåt'], r: 'supAfterHa' }),
    P('Jag [hade somnat] när du ringde.', 'I had fallen asleep when you called.', { h: 'somna', w: ['har somnat', 'somnar'], r: 'plusq' }),
    P('Hon var trött eftersom hon inte [hade sovit] på hela natten.', "She was tired because she hadn't slept all night.", { h: 'sova', w: ['har sovit', 'sover'], r: 'plusq' }),
    P('När vi kom fram [hade] filmen redan börjat.', 'When we arrived the film had already started.', { h: 'ha', w: ['har', 'hadde'], r: 'plusq' }),
  ],
  infinitiv: [
    P('Jag vill [åka] hem.', 'I want to go home.', { h: 'åka', w: ['att åka', 'åker'], r: 'modal' }),
    P('Du måste [äta] något.', 'You must eat something.', { h: 'äta', w: ['att äta', 'äter'], r: 'modal' }),
    P('Kan du [hjälpa] mig?', 'Can you help me?', { h: 'hjälpa', w: ['att hjälpa', 'hjälper'], r: 'modal' }),
    P('Hon brukar [dricka] te på morgonen.', 'She usually drinks tea in the morning.', { h: 'dricka', w: ['att dricka', 'dricker'], r: 'modal' }),
    P('Får jag [låna] din penna?', 'May I borrow your pen?', { h: 'låna', w: ['att låna', 'lånar'], r: 'modal' }),
    P('Du bör [vila] lite.', 'You should rest a bit.', { h: 'vila', w: ['att vila', 'vilar'], r: 'modal' }),
    P('Jag ska [ringa] dig i kväll.', "I'll call you tonight.", { h: 'ringa', w: ['att ringa', 'ringer'], r: 'modal' }),
    P('Jag skulle vilja [beställa] en kaffe.', "I'd like to order a coffee.", { h: 'beställa', w: ['att beställa', 'beställer'], r: 'modal' }),
    P('Jag behöver [sova].', 'I need to sleep.', { h: 'sova', w: ['att sova', 'sover'], r: 'modal' }),
    P('Hon verkar [vara] trött.', 'She seems to be tired.', { h: 'vara', w: ['att vara', 'är'], r: 'verka' }),
    P('Jag tänker [åka] till Spanien i sommar.', "I'm planning to go to Spain this summer.", { h: 'åka', w: ['att åka', 'åker'], r: 'verka' }),
    P('Jag tycker om [att läsa].', 'I like reading.', { h: 'läsa', w: ['läsa', 'läser'], r: 'att' }),
    P('Jag älskar [att resa].', 'I love travelling.', { h: 'resa', w: ['resa', 'reser'], r: 'att' }),
    P('Jag planerar [att flytta] nästa år.', "I'm planning to move next year.", { h: 'flytta', w: ['flytta', 'flyttar'], r: 'att' }),
    P('Det är roligt [att dansa].', "It's fun to dance.", { h: 'dansa', w: ['dansa', 'dansar'], r: 'att' }),
    P('Det är svårt [att förstå] svenska.', "It's hard to understand Swedish.", { h: 'förstå', w: ['förstå', 'förstår'], r: 'att' }),
    P('Vi är trötta på [att vänta].', "We're tired of waiting.", { h: 'vänta', w: ['vänta', 'väntar'], r: 'attPrep' }),
    P('Jag har bestämt mig för [att sluta] röka.', "I've decided to stop smoking.", { h: 'sluta', w: ['sluta', 'slutar'], r: 'attPrep' }),
  ],
};
