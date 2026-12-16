// A1 notebook sequence with original examples. Page ranges refer to the private source scan.
import { notebookWorkshops } from './a1_notebook_workshops.mjs';

const fill = (question, answer, hint) => ({ type: 'fill', question, answers: Array.isArray(answer) ? answer : [answer], hint });
const choose = (question, options, answer, hint) => ({ type: 'choice', question, options, answer, hint });
const order = (question, sentence, hint) => ({ type: 'order', question, words: sentence.split(' '), answers: [sentence], hint });
const write = (question, modelAnswer) => ({ type: 'write', question, modelAnswer });
const table = (title, head, rows) => ({ title, head, rows });
const examples = rows => rows.map(([de, en]) => ({ de, en }));
const vocabulary = rows => rows.map(([de, en, pl]) => ({ de, en, ...(pl ? { pl } : {}) }));

const newLessons = [
  [33, 'Greetings and polite phrases', 'Begrüßungen und Höflichkeit',
    'Greet someone at different times of day, thank them and reply politely.',
    table('Everyday greetings', ['German', 'Use'], [
      ['Hallo / Guten Tag', 'Hello / Good day'], ['Guten Morgen / Guten Abend', 'Good morning / Good evening'],
      ['Gute Nacht', 'Good night, when saying goodbye'], ['Danke / Vielen Dank', 'Thanks / Thank you very much'],
      ['Bitte / Bitte schön', 'Please / You’re welcome'], ['Schönes Wochenende! / Gleichfalls!', 'Have a nice weekend! / Same to you!'],
      ['Ja / Nein / Noch nicht', 'Yes / No / Not yet'], ['Fertig!', 'Done!'],
    ]),
    ['Use Gute Nacht when parting at night. Use Guten Abend to greet someone in the evening.', 'Bitte can make a request polite or answer Danke.'],
    [['Guten Morgen! Vielen Dank.', 'Good morning! Thank you very much.'], ['Schönes Wochenende! Gleichfalls!', 'Have a nice weekend! Same to you!']],
    [['Guten Tag', 'good day'], ['noch nicht', 'not yet'], ['fertig', 'done'], ['gleichfalls', 'same to you']],
    [choose('Which greeting fits when you arrive in the evening?', ['Guten Abend!', 'Gute Nacht!', 'Guten Morgen!'], 0, 'Guten Abend is an evening greeting.'), fill('Vielen ___. (Thank you very much.)', 'Dank', 'The noun is Dank.'), fill('Schönes Wochenende! — ___! (Same to you!)', 'Gleichfalls', 'Use the same reply for a good wish.'), write('Write an evening greeting and a polite response to a thank-you.', 'Guten Abend! Danke! Bitte schön!')]],
  [34, 'Months, weekdays and seasons', 'Monate, Wochentage und Jahreszeiten',
    'Learn the calendar words, then use am and im in short time phrases.',
    table('The calendar', ['Group', 'German'], [
      ['Weekdays', 'Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag (Sonnabend), Sonntag'],
      ['Winter (der Winter)', 'Dezember, Januar, Februar'], ['Spring (der Frühling)', 'März, April, Mai'],
      ['Summer (der Sommer)', 'Juni, Juli, August'], ['Autumn (der Herbst)', 'September, Oktober, November'],
    ]),
    ['Use am with weekdays and the weekend: am Dienstag, am Wochenende.', 'Use im with months and seasons: im April, im Frühling. Capitalise each name.'],
    [['Am Donnerstag lerne ich Deutsch.', 'I study German on Thursday.'], ['Im Herbst ist es kühl.', 'It is cool in autumn.']],
    [['die Woche','week','Wochen'], ['der Tag','day','Tage'], ['der Monat','month','Monate'], ['das Wochenende','weekend','Wochenenden'],
      ...['Montag Monday','Dienstag Tuesday','Mittwoch Wednesday','Donnerstag Thursday','Freitag Friday','Samstag Saturday','Sonnabend Saturday','Sonntag Sunday','Januar January','Februar February','März March','April April','Mai May','Juni June','Juli July','August August','September September','Oktober October','November November','Dezember December','Winter winter','Frühling spring','Sommer summer','Herbst autumn'].map(item => {
        const [de, en] = item.split(' ');
        return [`der ${de}`, en];
      })],
    [fill('___ Freitag (on Friday)', 'am', 'Weekdays use am.'), fill('___ Sommer (in summer)', 'im', 'Seasons use im.'), choose('Which month comes after April?', ['März', 'Mai', 'Juni'], 1, 'März, April, Mai.'), write('Write one phrase with a weekday and another with a month.', 'Am Dienstag. Im November.')]],
  [35, 'First W-questions and countries', 'Erste W-Fragen und Länder',
    'Ask what someone does, where they live and where they come from.',
    table('Question words', ['Word', 'What it asks for'], [
      ['wer / was', 'who / what'], ['wo / woher / wohin', 'where / from where / where to'], ['wie / wann / warum', 'how / when / why'],
      ['wie viel / wie viele', 'how much / how many'], ['Woher kommst du?', 'Where are you from?'],
      ['Wo wohnst du?', 'Where do you live?'], ['Was machst du?', 'What do you do?'],
    ]),
    ['In a W-question, put the question phrase first, then the conjugated verb and the subject: Woher kommen Sie?', 'Use aus for origin, in for where you live: Ich komme aus Spanien. Ich wohne in Graz.', 'Use wie viel for an amount or price and wie viele before a countable plural.'],
    [['Woher kommen Sie? Ich komme aus Portugal.', 'Where are you from? I’m from Portugal.'], ['Wo wohnst du? Ich wohne in Graz.', 'Where do you live? I live in Graz.'], ['Was machst du? Ich lerne Deutsch.', 'What do you do? I’m learning German.']],
    [['Deutschland','Germany'], ['Frankreich','France'], ['Österreich','Austria'], ['Schweden','Sweden'], ['Spanien','Spain'], ['Japan','Japan'], ['Indien','India'], ['die USA','the USA','pl'], ['Portugal','Portugal'], ['woher','from where'], ['wohin','where to']],
    [fill('___ kommst du? — Aus Spanien.', 'Woher', 'Aus shows origin.'), fill('Ich wohne ___ Graz.', 'in', 'Use in for the city you live in.'), order('Ask formally: Where do you live?', 'Wo wohnen Sie', 'Use the question word, then the verb.'), fill('___ Stifte brauchst du? (How many pens?)', 'Wie viele', 'Stifte is a countable plural.'), write('Write a question about origin and answer it for a fictional learner.', 'Woher kommst du? Ich komme aus Portugal.')]],
  [36, 'Accusative pronouns and common verbs', 'Akkusativpronomen und Verben',
    'Replace a direct object with a pronoun and use familiar verbs that take the accusative.',
    table('Direct-object pronouns', ['Subject', 'Accusative'], [
      ['ich / du','mich / dich'], ['er / sie / es','ihn / sie / es'], ['wir / ihr','uns / euch'], ['sie / Sie','sie / Sie'],
    ]),
    ['Choose the pronoun by the person or noun it replaces: den Schlüssel → ihn, die Zeitung → sie, das Buch → es.', 'Common accusative verbs include sehen, hören, suchen, finden, brauchen, fragen, besuchen, treffen, anrufen, verstehen and vergessen.'],
    [['Ich suche den Schlüssel. Ich suche ihn.', 'I’m looking for the key. I’m looking for it.'], ['Rufst du mich morgen an?', 'Will you call me tomorrow?'], ['Wir besuchen euch am Samstag.', 'We’ll visit you on Saturday.']],
    [['suchen','to look for'], ['treffen','to meet'], ['vergessen','to forget'], ['verstehen','to understand'], ['brauchen','to need']],
    [fill('Ich sehe den Hund. Ich sehe ___.', 'ihn', 'Hund is masculine.'), fill('Kannst du ___ hören? (me)', 'mich', 'Hören takes the accusative.'), order('Say: We are visiting you all tomorrow.', 'Wir besuchen euch morgen', 'Use euch for the plural informal object.'), write('Replace die Zeitung and das Heft with pronouns in two short sentences.', 'Ich lese sie. Ich brauche es.')]],
  [37, 'Prepositions that take the accusative', 'Präpositionen mit Akkusativ',
    'Learn which prepositions take an accusative object and practise them in complete phrases.',
    table('Common accusative phrases', ['Preposition', 'Example'], [
      ['für (for)','für den Kurs'], ['um (around / at)','um den Tisch / um acht Uhr'], ['durch (through)','durch den Park'],
      ['ohne (without)','ohne einen Mantel'], ['gegen (against / around)','gegen die Wand / gegen neun Uhr'],
      ['entlang (along)','den Fluss entlang'], ['bis (until / as far as)','bis Montag / bis zum Bahnhof'],
    ]),
    ['Use the accusative when für, um, durch, ohne and gegen govern a noun phrase. Use an accusative pronoun in phrases such as ohne mich.', 'In den Fluss entlang the noun comes before entlang. Bis often stands before bare times or places. In bis zum Bahnhof, zu governs the dative.'],
    [['Wir gehen durch den Park.', 'We walk through the park.'], ['Das Geschenk ist für dich.', 'The gift is for you.'], ['Wir laufen den Fluss entlang.', 'We walk along the river.']],
    [['für','for'], ['durch','through'], ['ohne','without'], ['gegen','against; around'], ['entlang','along'], ['bis','until; as far as']],
    [fill('Wir gehen durch ___ Park.', 'den', 'Durch takes the accusative.'), fill('Wir kommen ohne ___. (without him)', 'ihn', 'Use the accusative pronoun.'), order('Say: We walk along the river.', 'Wir laufen den Fluss entlang', 'Put entlang after den Fluss.'), write('Use für and ohne in two short phrases.', 'Für den Deutschkurs. Ohne meinen Stift.')]],
  [38, 'Dative pronouns, articles and dieser', 'Dativpronomen, Artikel und dieser',
    'Use the dative with verbs like helfen and gefallen, then compare it with the nominative and accusative.',
    table('Dative forms', ['Group', 'Examples'], [
      ['Pronouns','mir, dir, ihm, ihr, ihm, uns, euch, ihnen, Ihnen'],
      ['Definite article','dem Mann / der Frau / dem Kind / den Kindern'],
      ['Indefinite article','einem Mann / einer Frau / einem Kind'],
      ['dies- (nom.)','dieser / diese / dieses / diese'], ['dies- (acc.)','diesen / diese / dieses / diese'],
      ['dies- (dat.)','diesem / dieser / diesem / diesen'],
    ]),
    ['Common verbs with a dative person include helfen, danken, antworten, gefallen, gehören, passen, fehlen and schmecken. In Das Buch gefällt mir, das Buch is the subject and mir is the person who likes it.', 'Most dative plural nouns add -n unless they already end in -n or -s: den Kindern, den Frauen, den Autos.'],
    [['Die Suppe schmeckt mir.', 'I like the taste of the soup.'], ['Das Fahrrad gehört dieser Frau.', 'The bicycle belongs to this woman.'], ['Ich helfe den Kindern.', 'I help the children.']],
    [['helfen','to help'], ['danken','to thank'], ['antworten','to answer'], ['gefallen','to be pleasing'], ['gehören','to belong'], ['schmecken','to taste']],
    [fill('Kannst du ___ helfen? (me)', 'mir', 'Helfen takes the dative.'), fill('Die Tasche gehört ___ Frau. (this)', 'dieser', 'Use dieser in the feminine dative.'), choose('Which is correct?', ['Die Suppe schmeckt mir.', 'Die Suppe schmeckt mich.', 'Die Suppe schmecken mir.'], 0, 'The soup is the singular subject and mir is dative.'), write('Write one sentence with gefallen and one with helfen.', 'Das Buch gefällt mir. Ich helfe meinem Bruder.')]],
  [39, 'Dative prepositions, transport and travel', 'Dativpräpositionen und Verkehr',
    'Say where you are going, where you come from, how you travel and how long something has been true.',
    table('Common dative phrases', ['Preposition', 'Example'], [
      ['von / zu','vom Bahnhof / zum Arzt / zur Schule'], ['mit','mit dem Zug / mit der Straßenbahn'], ['bei','beim Arzt / bei einer Freundin'],
      ['aus','aus der Schweiz / aus dem Haus'], ['nach','nach Wien / nach der Arbeit'], ['gegenüber','dem Bahnhof gegenüber'],
      ['seit','seit einer Woche'],
    ]),
    ['Learn contractions as pairs: von dem → vom, zu dem → zum, zu der → zur, bei dem → beim.', 'Use nach for destinations without an article, as in nach Wien or nach Spanien. Learn destinations with articles as complete phrases: in die Schweiz, in die Türkei, in die USA, in den Iran. For origin, use aus der Schweiz, aus der Türkei, aus den USA, aus dem Iran.', 'Say nach Hause when going home and zu Hause when there. Use mit with transport and zu Fuß for going on foot.', 'Seit with the present tense can describe a situation that started earlier and continues now.'],
    [['Ich fahre mit der Bahn zur Arbeit.', 'I go to work by train.'], ['Die Post ist dem Bahnhof gegenüber.', 'The post office is opposite the station.'], ['Ich wohne seit einem Jahr hier.', 'I have lived here for a year.']],
    [['die Straßenbahn','tram','Straßenbahnen'], ['die U-Bahn','underground train','U-Bahnen'], ['die S-Bahn','suburban train','S-Bahnen'], ['zu Fuß','on foot'], ['gegenüber','opposite'], ['seit','since; for']],
    [fill('Ich fahre mit ___ Zug.', 'dem', 'Mit takes dative and Zug is masculine.'), fill('Ich komme aus ___ Schweiz.', 'der', 'Aus takes dative.'), fill('Ich bin schon ___ Hause.', 'zu', 'Use zu Hause for being at home.'), fill('Die Bank ist dem Bahnhof ___. (opposite)', 'gegenüber', 'Gegenüber can follow the noun phrase.'), write('Say how you travel, where you are going and how long you have lived in a place.', 'Ich fahre mit dem Bus zur Schule. Ich wohne seit einem Jahr hier.')]],
  [40, 'Two objects and their word order', 'Akkusativ und Dativ im Satz',
    'Say who receives an item and what they receive. Change one or both objects into pronouns.',
    table('Usual order in a neutral sentence', ['Objects', 'Example'], [
      ['Two noun phrases: dative before accusative','Ich gebe dem Kind das Buch.'],
      ['One pronoun: pronoun before noun','Ich gebe ihm das Buch. / Ich gebe es dem Kind.'],
      ['Two unstressed pronouns: accusative before dative','Ich gebe es ihm.'],
    ]),
    ['The subject answers wer?, the recipient answers wem?, and the thing often answers was?.', 'Common two-object verbs include geben, bringen, schenken, schicken, zeigen, erklären, leihen, empfehlen and anbieten.'],
    [['Ich schicke der Freundin eine Karte.', 'I send the friend a card.'], ['Ich zeige sie der Freundin.', 'I show it to the friend.'], ['Ich zeige sie ihr.', 'I show it to her.']],
    [['schenken','to give as a gift'], ['schicken','to send'], ['zeigen','to show'], ['erklären','to explain'], ['leihen','to lend'], ['empfehlen','to recommend'], ['anbieten','to offer']],
    [fill('Ich gebe ___ Kind das Buch.', 'dem', 'The recipient of geben is dative.'), order('Use the neutral order: I give it to him.', 'Ich gebe es ihm', 'Two unstressed pronouns: accusative, then dative.'), choose('Which question asks who receives the book?', ['Wer?', 'Wem?', 'Was?'], 1, 'Wem? asks for the dative person.'), write('Write a sentence with schenken and then replace both objects with pronouns.', 'Ich schenke meiner Schwester eine Tasche. Ich schenke sie ihr.')]],
  [41, 'Ordinal numbers, dates, birthdays and years', 'Ordnungszahlen und Daten',
    'Read a date and answer questions about today, a birthday or a birth year using fictional details.',
    table('Dates in use', ['Written or question', 'Spoken answer'], [
      ['1., 2., 3., 7., 8.','erste, zweite, dritte, siebte, achte'], ['19. / 20. / 21.','neunzehnte / zwanzigste / einundzwanzigste'],
      ['Welches Datum haben wir heute?','Heute ist der dritte Mai.'], ['Wann hast du Geburtstag?','Am dritten Mai.'],
      ['Wann bist du geboren?','Ich bin am elften Oktober zweitausendvier geboren.'], ['1998 / 2024','neunzehnhundertachtundneunzig / zweitausendvierundzwanzig'],
    ]),
    ['Use a dot for a written ordinal. Most ordinals below 20 use -te, and from 20 use -ste. Learn the irregular early forms in the table.', 'In dates, der dritte follows Heute ist. After am use -n: am dritten Mai. With months and seasons alone, use im.'],
    [['Heute ist der siebte Juni.', 'Today is the seventh of June.'], ['Ich habe am zwanzigsten August Geburtstag.', 'My birthday is on the twentieth of August.']],
    [['das Datum','date','Daten'], ['der Geburtstag','birthday','Geburtstage'], ['geboren','born'], ['das Jahr','year','Jahre']],
    [fill('Heute ist der ___. (3rd)', 'dritte', 'Use der dritte after Heute ist.'), fill('Mein Geburtstag ist am ___ Juni. (7th)', 'siebten', 'After am use siebten.'), choose('Which is 1998?', ['neunzehnhundertachtundneunzig', 'neunzehnhundertachtzig', 'zweitausendachtzehn'], 0, 'Say 19 hundred, then 98.'), write('Write a fictional birth date in full words.', 'Ich bin am elften Oktober zweitausendvier geboren.')]],
  [42, 'Compass directions and regions', 'Himmelsrichtungen und Regionen',
    'Find north, south, east and west on a map and describe where a region or a town is.',
    table('Compass points', ['German noun', 'Location phrase'], [
      ['der Norden','im Norden'], ['der Süden','im Süden'], ['der Osten','im Osten'], ['der Westen','im Westen'],
    ]),
    ['Use im for location: im Norden Deutschlands. Use nach for a compass direction of travel: nach Norden.', 'Compass words also occur in names such as Norddeutschland, Südfrankreich, Ostösterreich and Westdeutschland.'],
    [['Kiel liegt im Norden Deutschlands.', 'Kiel is in the north of Germany.'], ['Wir fahren nach Westen.', 'We are travelling west.'], ['Bordeaux liegt in Südwestfrankreich.', 'Bordeaux is in southwestern France.']],
    [['der Norden','north'], ['der Süden','south'], ['der Osten','east'], ['der Westen','west'], ['die Himmelsrichtung','compass direction','Himmelsrichtungen']],
    [fill('Die Stadt liegt im ___. (in the east)', 'Osten', 'Osten is the German noun for east.'), fill('Wir fahren ___ Süden. (southward)', 'nach', 'Use nach with a compass direction of travel.'), choose('What does in Norddeutschland mean?', ['In northern Germany', 'In southern Germany', 'In eastern Germany'], 0, 'Nord means north.'), write('Describe where two places are using different compass points.', 'Die Stadt liegt im Norden. Das Dorf liegt im Westen.')]],
];

const workbook = [
  [1, 'Alphabet, greetings and the calendar', [9, 33, 34], ['Spell a name and exchange basic greetings.', 'Use am with weekdays and im with months and seasons.']],
  [3, 'Pronouns, present tense and first questions', [4, 2, 35], ['Place the conjugated verb correctly in a statement.', 'Ask about a person’s origin, home and activities.']],
  [2, 'Sein, yes/no questions and numbers', [1, 10], ['Use sein and heißen in short personal exchanges.', 'Understand and say ages, numbers and phone digits.']],
  [4, 'Work, languages, family and articles', [13, 12, 3, 11], ['Talk about work, languages and family.', 'Use possessives and articles and identify the fields in a form.']],
  [8, 'Question review, hobbies and the accusative', [25, 5], ['Ask about hobbies and preferences.', 'Choose the accusative article for a direct object.']],
  [7, 'Negation, meal times and restaurants', [6, 14, 15], ['Use nicht and kein in everyday phrases.', 'Describe a meal, order from a menu and ask for the bill.']],
  [5, 'Telling and confirming the time', [7], ['Understand informal and 24-hour time.', 'Confirm a time with um.']],
  [6, 'Separable verbs, routines and appointments', [8, 21], ['Describe a routine with separable verbs.', 'Make or change an appointment and give a reason with denn.']],
  [10, 'Housing and modal verbs', [20, 17], ['Describe rooms, furniture and floors.', 'Express ability, wishes, necessity, permission and advice.']],
  [11, 'Health, accusative pronouns and instructions', [22, 36, 37, 18], ['Describe symptoms and ask for a visit.', 'Use accusative forms and give instructions to du, ihr or Sie.']],
  [9, 'Dative forms and travel phrases', [38, 39], ['Use dative pronouns, articles and demonstratives.', 'Use fixed prepositions to talk about transport, origin and destination.']],
  [13, 'War, hatte and sentences with two objects', [28, 40], ['Describe a past state with war or hatte.', 'Put two noun objects or pronouns in their neutral order.']],
  [12, 'Location, clothing, dates and regions', [19, 16, 41, 42], ['Choose dative for location and accusative for destination with two-way prepositions.', 'Describe clothes and say dates, years and compass points.']],
  [14, 'Extra practice: travel, weather and the Perfekt', [23, 24, 26, 27]],
  [15, 'Exam preparation: reading and listening', [29, 30]],
  [16, 'Exam preparation: writing and speaking', [31, 32]],
];

const notebookPages = {
  9: '1', 33: '2', 34: '3–4', 4: '5', 2: '6, 8–10', 35: '6–7', 1: '11, 16', 10: '12–16',
  13: '17–23', 12: '24–28', 3: '29–35', 11: '29–36', 25: '37–41', 5: '42–47', 6: '48–49',
  14: '50', 15: '50–53', 7: '54–55', 8: '55–63', 21: '56–63', 20: '64–67', 17: '68–75',
  22: '76–78', 36: '79–82', 37: '83–85', 18: '86–89', 38: '90–94', 39: '95–103', 28: '104–106',
  40: '107–112', 19: '113–117', 16: '118–121', 41: '121–122', 42: '123',
};

const notebookDrills = {
  1: fill('Complete the yes/no answer: Ja, wir ___ neu hier.', 'sind', 'Wir uses sind.'),
  4: choose('Which pronoun means formal “you” for one or more people?', ['sie', 'ihr', 'Sie'], 2, 'Formal Sie is capitalised.'),
  6: fill('Ich trinke ___ Milch. (no milk)', 'keine', 'Use keine with the feminine noun Milch.'),
  8: fill('Ich mache das Fenster ___. (close it)', 'zu', 'Zumachen splits into mache … zu.'),
  11: order('Ask informally for a postcode.', 'Wie ist deine Postleitzahl', 'Use deine with the feminine noun Postleitzahl.'),
  13: fill('Drei ___ vier ist zwölf. (times)', 'mal', 'Use mal for multiplication.'),
  14: order('Start with Zuerst: First I eat breakfast.', 'Zuerst frühstücke ich', 'Zuerst takes the first position, followed by the verb.'),
  18: fill('___ bitte dein Buch! (Read, informal singular)', 'Lies', 'The du command for lesen is lies.'),
  20: fill('Wir wohnen im zweiten ___. (on the second floor)', 'Stock', 'Im zweiten Stock describes the floor.'),
  21: fill('Ich kann nicht kommen, ___ ich arbeite. (because)', 'denn', 'Denn connects two main clauses.'),
  22: fill('Meine Zähne ___ weh. (tun)', 'tun', 'Zähne is plural.'),
};

export function applyNotebookSequence(course, original) {
  const baseLessons = structuredClone(original.lessons);
  const lessons = new Map([...baseLessons, ...course.lessons].map(item => [item.id, item]));
  course.lessons.push(...baseLessons);
  for (const [id, title, germanTitle, intro, reference, rules, lines, words, tasks] of newLessons) {
    const { title: section, ...mainTable } = reference;
    tasks.at(-2).notebookPractice = true;
    const lesson = { id, title, germanTitle, intro, table: mainTable, rules, examples: examples(lines), vocab: vocabulary(words), tasks };
    const spoken = tasks.at(-1);
    course.support[id] = { outcomes: [intro], pronunciation: 'Say each phrase aloud in short groups.',
      pronunciationDrills: [{ label: section, text: lines[0][0], instruction: 'Listen and then repeat without reading.' }],
      speaking: [{ task: spoken.question, modelAnswer: spoken.modelAnswer, checklist: ['I used the target form.', 'My partner understood me.'] }] };
    course.lessons.push(lesson);
    lessons.set(id, lesson);
  }
  applyNotebookCoverage(lessons, course.support);
  for (const [id, task] of Object.entries(notebookDrills)) {
    const { tasks } = lessons.get(Number(id));
    const index = tasks.findIndex(item => item.notebookPractice);
    tasks[index] = { ...task, notebookPractice: true };
  }

  const byId = new Map(course.modules.map(module => [module.id, module]));
  if (byId.size !== workbook.length || new Set(workbook.map(([id]) => id)).size !== workbook.length) {
    throw new Error('The notebook roadmap must include every existing A1 module once.');
  }
  course.modules = workbook.map(([id, title, lessonIds, goals], index) => {
    const module = byId.get(id);
    lessonIds.forEach(lessonId => {
      lessons.get(lessonId).module = index + 1;
      course.support[lessonId].module = index + 1;
    });
    if (!goals) return { ...module, title, lessonIds, section: id === 14 ? 'extra' : 'exam' };
    const last = course.support[lessonIds.at(-1)];
    const practice = last.speaking[0];
    return {
      ...module, title, lessonIds, goals, section: 'notebook',
      workshop: notebookWorkshops[id] ?? module.workshop,
      pronunciation: last.pronunciation, pronunciationDrills: last.pronunciationDrills,
      listening: 'Listen to the lesson examples and repeat the details you heard.',
      reading: 'Read the lesson examples and vocabulary and identify the key information.',
      writing: 'Write short new examples with the forms covered in this module.',
      speaking: practice.task,
      checkpoint: 'Review the lesson exercises, then apply the material aloud or in writing.',
      transfer: { lessonIds, task: practice.task, checklist: practice.checklist, retry: 'Review the last lesson’s model before trying again with a new detail.' },
    };
  });
  course.lessonOrder = course.modules.flatMap(module => module.lessonIds);
  if (course.lessonOrder.length !== lessons.size || new Set(course.lessonOrder).size !== lessons.size) {
    throw new Error('The notebook roadmap must include every A1 lesson once.');
  }
  course.notebookPages = notebookPages;
  course.sequenceVersion = 2;
  course.updated = '2026-11-14';
  course.title = 'A1 German in notebook order';
  course.introduction = 'Follow the A1 notebook from the alphabet and greetings through compass directions. Extra practice and exam preparation follow the notebook lessons.';
}

function applyNotebookCoverage(lessons, support) {
  const get = id => lessons.get(id);
  const retitle = (id, title, germanTitle, intro) => Object.assign(get(id), { title, germanTitle, intro });
  const drillTable = (id, title, headers, rows) => (get(id).tables ??= []).push(table(title, headers, rows));
  const addRules = (id, ...rules) => get(id).rules.push(...rules);
  const editTask = (id, index, task) => { get(id).tasks[index] = task; };
  function addVocabulary(id, rows) {
    const lesson = get(id);
    const known = new Set(lesson.vocab.map(item => item.de.toLowerCase()));
    lesson.vocab.push(...vocabulary(rows).filter(item => !known.has(item.de.toLowerCase())));
  }
  function teaching(id, outcomes, text, task, modelAnswer) {
    support[id] = { ...support[id], outcomes, pronunciation: 'Say each phrase aloud in short groups.', pronunciationDrills: [
      { label: 'Listen and repeat', text, instruction: 'Repeat each example aloud, paying attention to how the words sound.' },
    ], speaking: [{ task, modelAnswer, checklist: ['I answered each part.', 'My partner understood me.', 'I checked the target form.'] }] };
  }

  addRules(9, 'German uses ä, ö and ü in spelling. ß is called Eszett and represents a sharp s, as in Straße.');
  support[9].pronunciationDrills = [
    {
      label: 'Hear the sounds in sentences',
      instruction: 'Listen for ie in wie and ei in mein. Then compare the two ch sounds in ich and Buch.',
      samples: [
        { text: 'Wie heißt du?', natural: true },
        { text: 'Mein Name ist Lina.', natural: true },
        { text: 'Ich lese ein Buch.', natural: true },
      ],
    },
  ];
  editTask(9, 5, choose('Which letter is called Eszett?', ['ß', 'ö', 'z'], 0, 'ß represents a sharp s.'));

  retitle(4, 'Personal pronouns and the verb in statements', 'Personalpronomen und Satzbau',
    'Choose the subject pronoun, then see how the subject and conjugated verb work together in a statement.');
  get(4).table = table('Personal pronouns', ['Person', 'Singular', 'Plural'], [
    ['First','ich (I)','wir (we)'], ['Second, informal','du (you)','ihr (you all)'], ['Second, formal','Sie (you)','Sie (you all)'],
    ['Third','er / sie / es (he / she / it)','sie (they)'],
  ]);
  get(4).rules = ['The subject determines the form of the verb: ich lerne, wir lernen.', 'The conjugated verb is second in a statement. A subject can come before it or immediately after a phrase in first position: Ich lerne heute. Heute lerne ich.', 'Use du with one person informally, ihr with several people informally, and Sie formally.'];
  editTask(4, 2, choose('Which subject means informal plural “you”?', ['du', 'ihr', 'wir'], 1, 'Ihr is used when speaking informally to a group.'));
  editTask(4, 3, fill('Heute ___ ich Deutsch. (lernen)', 'lerne', 'The conjugated verb comes after Heute.'));
  teaching(4, ['Distinguish du, ihr and Sie.', 'Put the conjugated verb second in a statement.'],
    'Ich lerne heute. Heute lerne ich. Wir lernen heute.', 'Say one statement about yourself and one about a group.', 'Ich lerne Deutsch. Wir lernen Deutsch.');

  retitle(2, 'Present-tense verb conjugation', 'Verben im Präsens',
    'Conjugate regular verbs like wohnen and lernen and practise the full set of personal endings.');
  get(2).table.head = ['Subject', 'lernen', 'wohnen'];
  get(2).table.rows.forEach((row, index) => { row[2] = ['wohne', 'wohnst', 'wohnt', 'wohnen', 'wohnt', 'wohnen'][index]; });
  drillTable(2, 'Regular practice verbs', ['Infinitive', 'Meaning'], [
    ['wohnen / leben','to live'], ['kommen','to come'], ['lernen / studieren','to learn / study'],
    ['machen','to do or make'], ['hören','to hear or listen'], ['schreiben','to write'], ['spielen','to play'],
  ]);
  get(2).rules = ['Use the endings -e, -st, -t, -en, -t, -en with the personal pronouns in order.',
    'The wir, sie (they) and formal Sie forms usually match the infinitive: wir wohnen, sie wohnen, Sie wohnen.'];
  editTask(2, 1, fill('Sie (she) ___ in Köln. (wohnen)', 'wohnt', 'Use -t for sie in the singular.'));
  editTask(2, 4, fill('Du ___ heute einen Brief. (schreiben)', 'schreibst', 'Use -st after schreib-.'));

  retitle(1, 'Sein, yes/no questions and introductions', 'Sein und Ja/Nein-Fragen',
    'Use sein to say who someone is or describe their status. Then practise yes/no questions and short introductions.');
  get(1).rules[1] = 'Use kommen aus for a country of origin and wohnen in for where someone lives.';
  addRules(1, 'For a yes/no question, start with the conjugated verb: Bist du neu hier? — Ja, ich bin neu hier. Nein, ich bin nicht neu hier.',
    'Use sein with status words: ledig, verheiratet, geschieden, verwitwet, verlobt. Heißen gives a name: Ich heiße Lina.');
  addVocabulary(1, [['ledig','single'], ['verheiratet','married'], ['geschieden','divorced'], ['verwitwet','widowed'], ['verlobt','engaged']]);

  retitle(10, 'Numbers, phone numbers, age and names', 'Zahlen, Alter und Namen',
    'Distinguish teens from tens, use numbers for ages and phone digits, and ask for a name with heißen.');
  get(10).table.rows = get(10).table.rows.filter(row => !row[0].includes('€'));
  get(10).rules = get(10).rules.filter(rule => !rule.includes('prices'));
  get(10).rules = get(10).rules.map(rule => rule.replace(' and postcodes', ''));
  drillTable(10, 'Cardinal numbers', ['Range', 'German'], [
    ['0–10','null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn'],
    ['11–19','elf, zwölf, dreizehn, vierzehn, fünfzehn, sechzehn, siebzehn, achtzehn, neunzehn'],
    ['20–90','zwanzig, dreißig, vierzig, fünfzig, sechzig, siebzig, achtzig, neunzig'], ['100 / 101 / 200','hundert / hunderteins / zweihundert'],
  ]);
  addRules(10, 'Ask Wie heißt du? or Wie heißen Sie? Ask Wie alt bist du? or Wie alt sind Sie? Use invented details in practice profiles.');
  editTask(10, 3, { type: 'listen', audioText: 'Guten Tag. Ich heiße Jule. Ich bin achtundzwanzig Jahre alt.', question: 'How old is the speaker?', options: ['18', '28', '82'], answer: 1, hint: 'Achtundzwanzig means 28.' });
  editTask(10, 4, write('Invent a name and age. Write one sentence for each.', 'Ich heiße Jule. Ich bin achtundzwanzig Jahre alt.'));
  editTask(10, 5, { ...choose('What is the fictional learner’s name?', ['Nela', 'Jule', 'Lina'], 1, 'The name follows heiße.'), readingText: 'Hallo! Ich heiße Jule. Ich bin achtundzwanzig Jahre alt.' });
  teaching(10, ['Say ages and telephone digits clearly.', 'Ask for a name and age.'], 'Dreizehn, dreißig. Sechzehn, sechzig.',
    'Use a fictional name and age and ask for your partner’s details.', 'Wie heißen Sie? Ich heiße Jule. Wie alt sind Sie? Ich bin achtundzwanzig Jahre alt.');

  retitle(13, 'Jobs, verb changes, opinions and languages', 'Berufe, Verbwechsel und Sprachen',
    'Ask about work and languages, say what you think and practise changes such as sprechen → du sprichst.');
  get(13).table = table('Work, opinions and languages', ['Question', 'Possible answer'], [
    ['Was bist du von Beruf?','Ich bin Köchin.'], ['Wo arbeitest du?','Ich arbeite bei einer Firma.'],
    ['Wie findest du Deutsch?','Ich finde Deutsch interessant.'], ['Welche Sprachen sprichst du?','Ich spreche Französisch und ein bisschen Deutsch.'],
    ['Wie geht es dir / Ihnen / euch?','Sehr gut, danke. / Es geht. / Nicht so gut.'],
  ]);
  get(13).tables = [table('Extra -e and vowel changes', ['Infinitive','du','er / sie / es'], [
    ['arbeiten','arbeitest','arbeitet'], ['finden','findest','findet'], ['unterrichten','unterrichtest','unterrichtet'], ['warten','wartest','wartet'],
    ['sprechen','sprichst','spricht'], ['geben','gibst','gibt'], ['helfen','hilfst','hilft'], ['treffen','triffst','trifft'],
  ]), table('Arithmetic in German', ['Sign','Read aloud'], [['+','plus'], ['−','minus'], ['×','mal'], ['÷','durch'], ['=','ist / gleich']])];
  get(13).rules = ['A stem ending in -d or -t often needs an extra e: du findest, er arbeitet, ihr wartet.', 'Some verbs change the vowel for du and er/sie/es, as in sprichst / spricht. Compare wir sprechen.',
    'Use als for a role and bei for the employer: Ich arbeite als Koch bei einer Firma. Use ich finde + an adjective to give an opinion.',
    'Use welche Sprache for one language and welche Sprachen for several. Ask about wellbeing with Wie geht es dir? or the formal Wie geht es Ihnen?'];
  addVocabulary(13, [['der Beruf','profession','Berufe'], ['die Ärztin','doctor','Ärztinnen'], ['der Lehrer','teacher','Lehrer'], ['die Verkäuferin','sales assistant','Verkäuferinnen'], ['der Ingenieur','engineer','Ingenieure'], ['die Köchin','cook','Köchinnen'], ['die Firma','company','Firmen'], ['die Fremdsprache','foreign language','Fremdsprachen'], ['die Muttersprache','first language','Muttersprachen'], ['leicht','easy'], ['schwer','difficult'], ['langweilig','boring'], ['interessant','interesting'], ['ein bisschen','a little']]);
  editTask(13, 1, choose('Which question asks for an opinion?', ['Wie findest du Deutsch?', 'Wo wohnst du?', 'Wie alt bist du?'], 0, 'Wie findest du …? asks what you think.'));
  editTask(13, 2, order('Ask: Which languages do you speak?', 'Welche Sprachen sprichst du', 'Keep welche and Sprachen together.'));
  editTask(13, 3, { type: 'listen', audioText: 'Ich arbeite als Köchin. Ich spreche Französisch und ein bisschen Deutsch.', question: 'What is the speaker’s job?', options: ['Cook', 'Teacher', 'Doctor'], answer: 0, englishOptions: true, hint: 'Köchin means cook.' });
  editTask(13, 5, { ...choose('How does the speaker find German?', ['Easy', 'Interesting', 'Boring'], 1, 'Interessant means interesting.'), englishOptions: true, readingText: 'Ich lerne Deutsch. Ich finde Deutsch sehr interessant.' });
  teaching(13, ['Ask what someone does for work.', 'Give an opinion and say which languages you speak.'],
    'Ich arbeite. Du arbeitest. Ich spreche. Du sprichst.', 'Ask about a job, an opinion and a language.',
    'Wo arbeitest du? In einer Schule. Wie findest du Deutsch? Interessant. Welche Sprachen sprichst du? Deutsch und Französisch.');

  drillTable(12, 'Haben in the present', ['Subject','Form'], [
    ['ich','habe'], ['du','hast'], ['er / sie / es','hat'], ['wir / sie / Sie','haben'], ['ihr','habt'],
  ]);
  drillTable(12, 'Relative days', ['German','English'], [
    ['vorgestern','the day before yesterday'], ['gestern','yesterday'], ['heute','today'], ['morgen','tomorrow'], ['übermorgen','the day after tomorrow'],
  ]);
  editTask(12, 6, { ...fill('Heute, morgen, ___. (the day after tomorrow)', 'übermorgen', 'Übermorgen means the day after tomorrow.'), notebookPractice: true });
  addVocabulary(12, [['die Großmutter','grandmother','Großmütter'], ['der Großvater','grandfather','Großväter'], ['die Enkelin','granddaughter','Enkelinnen'], ['der Enkel','grandson','Enkel'], ['die Tante','aunt','Tanten'], ['der Onkel','uncle','Onkel'], ['die Nichte','niece','Nichten'], ['der Neffe','nephew','Neffen'], ['vorgestern','the day before yesterday'], ['übermorgen','the day after tomorrow']]);

  retitle(3, 'Noun articles, household objects and opposites', 'Artikel, Gegenstände und Gegensätze',
    'Learn the article with each noun and use household words and simple adjectives to describe everyday things.');
  drillTable(3, 'Household items and opposites', ['Group','Examples'], [
    ['Appliances','der Kühlschrank, die Waschmaschine, der Herd'], ['Everyday items','das Geschirr, der Topf, die Steckdose, das Waschbecken'],
    ['Condition','voll ↔ leer, kaputt ↔ in Ordnung'], ['Description','groß ↔ klein, laut ↔ leise, bequem ↔ unbequem, teuer ↔ billig'],
  ]);
  drillTable(3, 'More present-tense changes', ['Infinitive','du','er / sie / es'], [
    ['fahren','fährst','fährt'], ['schlafen','schläfst','schläft'], ['laufen','läufst','läuft'], ['waschen','wäschst','wäscht'],
  ]);
  addRules(3, 'Use sein to describe an object and kosten to give its price: Der Stuhl ist bequem. Er kostet dreißig Euro.');
  addRules(3, 'Use a decimal comma in written prices: 2,50 Euro. You can say zwei Euro fünfzig.');
  addVocabulary(3, [['die Steckdose','socket','Steckdosen'], ['das Waschbecken','washbasin','Waschbecken'], ['der Topf','pot','Töpfe'], ['das Geschirr','dishes','-'], ['voll','full'], ['leer','empty'], ['kaputt','broken'], ['bequem','comfortable'], ['billig','inexpensive']]);

  retitle(11, 'Names, addresses and registration fields', 'Namen, Adressen und Anmeldung',
    'Identify each field on a form and ask for a first name, surname, street, house number, telephone number and postcode.');
  get(11).table = table('Contact fields', ['Field','What you write'], [
    ['Vorname / Nachname / Familienname','first name / surname / family name'], ['Straße und Hausnummer','street and house number'],
    ['Postleitzahl (PLZ) / Wohnort','postcode / town of residence'], ['Telefonnummer / Handynummer','phone number / mobile phone number'],
    ['Familienstand / Unterschrift','marital status / signature'],
  ]);
  delete get(11).tables;
  get(11).rules = ['Use Wie ist …? for these contact questions: Wie ist Ihr Nachname? Wie ist deine Postleitzahl?',
    'When spelling a postcode or phone number, say one digit at a time as needed.', 'Use Herr and Frau with a surname in formal address. Complete the form with the invented details supplied.'];
  editTask(11, 1, fill('Wie ist ___ Handynummer? (your, formal)', 'Ihre', 'Handynummer is feminine and the address is formal.'));
  editTask(11, 5, { ...choose('Which line contains the postcode?', ['Zeile 1', 'Zeile 2', 'Zeile 3'], 2, 'The postcode comes before the town.'), readingText: 'Zeile 1: Jule Sommer. Zeile 2: Beispielweg 9. Zeile 3: 00000 Musterstadt.' });
  teaching(11, ['Separate first name, surname, street and postcode.', 'Confirm a contact field in a formal exchange.'],
    'Familienname. Handynummer. Postleitzahl.', 'Request a fictional surname and house number. Read both back.',
    'Wie ist Ihr Familienname? Sommer. Wie ist Ihre Hausnummer? Neun. Sommer, Nummer neun? Ja, genau.');

  retitle(25, 'W-question review, hobbies and preferences', 'W-Fragen, Hobbys und gern',
    'Review question words, ask what people like doing and practise vowel-changing verbs through hobbies.');
  get(25).table = table('Ask for the right detail', ['Question word','Example'], [
    ['wie viel / wie viele','Wie viel kostet das? / Wie viele Sprachen sprichst du?'],
    ['wie lange / wie oft','Wie lange liest du? / Wie oft gehst du schwimmen?'],
    ['um wie viel Uhr / von wann bis wann','Um wie viel Uhr beginnt der Kurs? / Von wann bis wann arbeitest du?'],
    ['welcher / welche / welches / welche (plural)','Welcher Sport? Welche Musik? Welches Buch? Welche Hobbys?'],
    ['wer / wen','Wer liest? Wen besuchst du?'], ['wo / woher / wohin','Wo wohnst du? Woher kommst du? Wohin fährst du?'],
  ]);
  get(25).rules = ['In a W-question the question phrase comes first, followed by the conjugated verb. Yes/no questions start with the verb.',
    'Gern and gerne say that you enjoy an activity: Ich schwimme gern. Ask Was sind deine Hobbys? or Was machst du gern?',
    'Practise the changes du siehst, isst, liest and nimmst. Reisen is regular: du reist.'];
  drillTable(25, 'Hobbies', ['Activity','Examples'], [
    ['Sport','schwimmen, joggen, Fußball oder Tennis spielen'], ['Music','Musik hören, tanzen, Gitarre spielen'], ['Other hobbies','lesen, kochen, zeichnen, reisen, Filme sehen'],
  ]);
  editTask(25, 1, choose('Which question asks how often?', ['Wie oft schwimmst du?', 'Wie lange schwimmst du?', 'Wann schwimmst du?'], 0, 'Wie oft asks for frequency.'));
  editTask(25, 2, order('Ask: Which book are you reading?', 'Welches Buch liest du', 'Buch is neuter, so use welches.'));
  teaching(25, ['Ask about hobbies using a suitable W-question.', 'Say how often you do an activity.'], 'Wie oft liest du? Welches Buch liest du gern?',
    'Ask about one hobby and how often your partner does it.', 'Was machst du gern? Ich schwimme gern. Wie oft schwimmst du? Zweimal in der Woche.');

  retitle(5, 'Shops, food and accusative articles', 'Geschäfte, Lebensmittel und Akkusativ',
    'Learn shop, stationery and food vocabulary and use the accusative for what you buy, need, take or order.');
  get(5).rules = get(5).rules.filter((_, index) => index !== 2);
  addRules(5, 'The nominative marks the subject and the accusative marks the direct object: Der Kunde kauft den Apfel.');
  drillTable(5, 'Shops and things to buy', ['Place or group','Examples'], [
    ['die Bäckerei / die Metzgerei','bread and rolls / meat and sausage'], ['der Supermarkt / die Drogerie','groceries / toiletries'],
    ['der Schreibwarenladen','der Kugelschreiber, der Bleistift, das Heft, der Radiergummi, das Wörterbuch'],
    ['die Lebensmittel','der Reis, die Kartoffel, das Gemüse, der Käse, das Fleisch, der Fisch, die Milch, der Saft'],
  ]);
  addVocabulary(5, [['die Bäckerei','bakery','Bäckereien'], ['die Metzgerei','butcher’s shop','Metzgereien'], ['die Drogerie','drugstore','Drogerien'], ['das Wörterbuch','dictionary','Wörterbücher'], ['der Radiergummi','eraser','Radiergummis'], ['der Kugelschreiber','ballpoint pen','Kugelschreiber'], ['der Käse','cheese','-'], ['der Saft','juice','Säfte'], ['der Reis','rice','-']]);
  editTask(5, 2, choose('Sie bestellt ___ Kaffee.', ['ein', 'eine', 'einen'], 2, 'Kaffee is masculine and the direct object.'));
  editTask(5, 5, write('Write a shopping list as two sentences with brauchen and kaufen.', 'Ich brauche einen Kugelschreiber. Ich kaufe einen Apfel.'));
  teaching(6, ['Choose between nicht and kein.', 'Decline food or say that a product is unavailable.'],
    'Ich trinke keine Milch. Das ist nicht teuer. Wir haben keinen Saft.',
    'Think of two menu items. Say what you do not want and what is unavailable.', 'Ich möchte keinen Kaffee. Heute gibt es keinen Tee.');

  retitle(14, 'Frequency, parts of the day and sequencing', 'Häufigkeit, Tageszeiten und Reihenfolge',
    'Say how often and in what order things happen, using meals and daily habits.');
  get(14).table = table('Habits and their order', ['Use','Expressions'], [
    ['Frequency','immer, meistens, oft, manchmal, selten, nie'], ['Daytime','am Morgen, am Vormittag, am Mittag, am Nachmittag, am Abend, in der Nacht'],
    ['Meals','zum Frühstück, zum Mittagessen, zum Abendessen'], ['Sequence','zuerst, dann, danach, nachher, zuletzt'],
  ]);
  get(14).rules = ['Use am with most parts of the day and in der Nacht for at night. Morgens and nachts describe recurring times.',
    'Use zuerst, dann, danach and zuletzt to order events. When one of these starts the sentence, the conjugated verb follows.'];
  editTask(14, 0, fill('Ich esse ___ Morgen Brot. (in the morning)', 'am', 'Use am Morgen.'));
  editTask(14, 3, { type: 'listen', audioText: 'Zuerst frühstücke ich. Danach lese ich. Am Nachmittag spiele ich Tennis.', question: 'What does the speaker do after breakfast?', options: ['Reads', 'Plays tennis', 'Cooks'], answer: 0, englishOptions: true, hint: 'Danach introduces the next action.' });
  editTask(14, 4, write('Describe two meals using zuerst and danach.', 'Zuerst esse ich Brot. Danach trinke ich Tee.'));
  editTask(14, 5, { ...choose('When does the café serve soup?', ['In the morning', 'At lunchtime', 'At night'], 1, 'Zum Mittagessen means for lunch.'), englishOptions: true, readingText: 'Zum Frühstück gibt es Brot. Zum Mittagessen gibt es Suppe. Am Abend gibt es Salat.' });
  get(14).previousExamples = get(14).examples;
  get(14).examples = get(14).examples.map((example, index) => index === 2
    ? { de: 'Zuerst esse ich. Danach trinke ich Tee.', en: 'First I eat. Afterwards I drink tea.' } : example);
  teaching(14, ['Use frequency words with familiar actions.', 'Put two actions in order.'], 'Am Vormittag. Am Nachmittag. Zuerst esse ich. Danach trinke ich Tee.',
    'Describe when you eat breakfast and how often you drink tea.', 'Am Morgen frühstücke ich. Ich trinke oft Tee.');
  drillTable(15, 'A restaurant menu', ['Category','Examples'], [
    ['Vorspeise','Tomatensuppe, Salat'], ['Hauptgericht / Hauptspeise','Fisch mit Kartoffeln, Reis mit Gemüse'],
    ['Nachspeise / Nachtisch / Dessert','Apfelkuchen, Eis mit Sahne'], ['Getränke','Wasser, Saft, Limonade, Wein'],
    ['Taste','süß, salzig, sauer, bitter, scharf, mild'], ['Service','bestellen, servieren, bezahlen, die Rechnung, das Trinkgeld'],
  ]);
  addRules(15, 'Use schmecken to describe how something tastes: Die Suppe schmeckt gut. Stimmt so tells the server to keep the change.');
  addVocabulary(15, [['die Vorspeise','starter','Vorspeisen'], ['das Hauptgericht','main course','Hauptgerichte'], ['der Nachtisch','dessert','-'], ['das Trinkgeld','tip','Trinkgelder'], ['salzig','salty'], ['sauer','sour'], ['scharf','spicy'], ['Stimmt so','keep the change']]);

  retitle(7, 'Telling and confirming the time', 'Uhrzeit und Zeitangaben',
    'Read clock times and ask Wie spät ist es? or Wie viel Uhr ist es? Use um to say when something happens.');
  addRules(7, 'Um wie viel Uhr? asks at what time an event happens.');

  drillTable(8, 'Separable verb pairs', ['Action','Related action'], [
    ['einsteigen (get on)','aussteigen (get off)'], ['aufwachen (wake up)','einschlafen (fall asleep)'],
    ['aufmachen (open)','zumachen (close)'], ['einschalten (switch on)','ausschalten (switch off)'],
    ['ankommen (arrive)','abfahren (depart)'], ['anfangen (begin)','aufhören (stop)'], ['anziehen (put on)','ausziehen (take off)'],
  ]);
  drillTable(8, 'More routine verbs', ['Verb','Example'], [
    ['aufräumen','Ich räume mein Zimmer auf.'], ['mitbringen','Ich bringe Wasser mit.'], ['einladen','Ich lade dich ein.'],
    ['vorbereiten','Ich bereite das Essen vor.'], ['stattfinden','Der Kurs findet heute statt.'], ['zurückkommen','Wir kommen am Sonntag zurück.'],
    ['ausgeben','Ich gebe zehn Euro aus.'], ['umziehen','Sie zieht nächste Woche um.'], ['aussehen','Das sieht gut aus.'],
  ]);
  drillTable(8, 'Review common present-tense changes', ['Infinitive','ich','du','er / sie / es'], [
    ['nehmen','nehme','nimmst','nimmt'], ['essen','esse','isst','isst'], ['sehen','sehe','siehst','sieht'],
    ['werden','werde','wirst','wird'], ['wissen','weiß','weißt','weiß'], ['tun','tue','tust','tut'],
  ]);
  get(8).rules[4] = 'In Rufst du mich morgen an?, the separable prefix an closes the question. You will practise object pronouns later.';
  retitle(21, 'Making appointments and giving reasons', 'Termine machen und Gründe nennen',
    'Make or change an appointment and give a simple reason with denn.');
  addRules(21, 'Einen Termin ausmachen means to arrange an appointment. A request can be as simple as: Haben Sie am Mittwoch um elf Uhr Zeit?');
  addVocabulary(21, [['einen Termin ausmachen','to make an appointment']]);

  retitle(20, 'Homes, furniture and floors', 'Wohnung, Möbel und Stockwerke',
    'Name rooms and furniture, compare simple apartment descriptions and say which floor a flat is on.');
  get(20).table = table('Describing a home', ['Topic','Examples'], [
    ['Rooms','das Wohnzimmer, das Schlafzimmer, die Küche, das Bad, der Flur'],
    ['Other spaces','der Keller, der Balkon, der Garten, die Garage, das Gästezimmer'],
    ['Furniture','das Bett, der Schrank, das Sofa, der Teppich, die Lampe, der Schreibtisch'],
    ['Floors','im Erdgeschoss, im ersten Stock, im zweiten Stock'],
    ['Descriptions','möbliert, unmöbliert, hell, dunkel, ruhig, laut, groß, klein'],
  ]);
  get(20).rules = ['Use es gibt with the accusative: Es gibt einen Balkon. Use sein with a description: Das Zimmer ist hell.',
    'Learn floor phrases as units: im Erdgeschoss, im ersten Stock, im zweiten Stock.', 'Liegen can describe where a home is situated: Die Wohnung liegt zentral.'];
  get(20).previousExamples = get(20).examples;
  get(20).examples = examples([['Die Wohnung ist hell und ruhig.', 'The apartment is bright and quiet.'], ['Die Küche ist klein.', 'The kitchen is small.'],
    ['Die Wohnung liegt im zweiten Stock.', 'The apartment is on the second floor.'], ['Die Wohnung hat einen Balkon.', 'The apartment has a balcony.']]);
  editTask(20, 1, choose('Which means on the ground floor?', ['im Erdgeschoss', 'im zweiten Stock', 'im Keller'], 0, 'Erdgeschoss means ground floor.'));
  editTask(20, 2, order('Say: The apartment is bright.', 'Die Wohnung ist hell', 'Use the unchanged adjective after ist.'));
  addVocabulary(20, [['der Flur','hallway','Flure'], ['das Gästezimmer','guest room','Gästezimmer'], ['der Teppich','rug','Teppiche'], ['der Schrank','wardrobe','Schränke'], ['die Tiefgarage','underground garage','Tiefgaragen'], ['das Erdgeschoss','ground floor','Erdgeschosse'], ['möbliert','furnished']]);
  teaching(20, ['Name rooms and furniture.', 'Describe an apartment and its floor.'], 'Die Wohnung. Der Flur. Die Küche. Im zweiten Stock.',
    'Describe three features of a fictional flat.', 'Die Wohnung ist hell. Sie hat zwei Zimmer. Sie liegt im zweiten Stock.');

  get(17).table.rows.push(['mögen','mag','magst','mag','mögen','mögt']);
  addRules(17, 'Use mögen with a noun to say what you like: Ich mag Schokolade. Use möchten for a polite wish: Ich möchte Wasser.');

  drillTable(22, 'Body and symptoms', ['Group','Examples'], [
    ['Head','der Kopf, das Auge, das Ohr, die Nase, der Mund, der Zahn'], ['Body','der Hals, die Schulter, der Rücken, der Arm, der Bauch, das Bein, der Fuß'],
    ['Symptoms','Kopfschmerzen, Bauchschmerzen, Fieber, Husten, Schnupfen, eine Erkältung'], ['Help','der Arzt / die Ärztin, die Praxis, die Apotheke'],
  ]);
  addRules(22, 'The hurting body part determines the form: Mein Zahn tut weh. Meine Zähne tun weh.');
  get(22).rules[2] = 'Learn Können Sie mir helfen? as a complete request. The dative lesson explains the form mir.';
  addVocabulary(22, [['der Zahn','tooth','Zähne'], ['die Schulter','shoulder','Schultern'], ['der Rücken','back','Rücken'], ['der Fuß','foot','Füße'], ['der Schnupfen','runny nose','-'], ['die Erkältung','cold','Erkältungen']]);

  retitle(18, 'Imperative, requests and school subjects', 'Imperativ, Bitten und Schulfächer',
    'Give an instruction to one person, a group or someone you address formally. Practise with short classroom instructions.');
  get(18).table = table('Commands', ['Verb','du','ihr','Sie'], [
    ['kommen','Komm!','Kommt!','Kommen Sie!'], ['lesen','Lies!','Lest!','Lesen Sie!'],
    ['nehmen','Nimm!','Nehmt!','Nehmen Sie!'], ['geben','Gib!','Gebt!','Geben Sie!'],
    ['sein','Sei!','Seid!','Seien Sie!'], ['aufmachen','Mach auf!','Macht auf!','Machen Sie auf!'],
  ]);
  get(18).tables = [table('School subjects', ['German','English'], [
    ['Mathe, Physik, Chemie, Biologie','maths, physics, chemistry, biology'], ['Geschichte, Erdkunde, Sozialkunde','history, geography, social studies'],
    ['Kunst, Sport, Religion, Informatik','art, PE, religion, computing'], ['Deutsch, Englisch, Französisch','German, English, French'],
  ])];
  get(18).rules = [get(18).rules[0], 'The imperative can give instructions or make requests. Bitte makes a short instruction more polite.', 'A separable prefix stays at the end: Mach die Tür bitte zu.'];
  editTask(18, 0, fill('___ bitte herein! (kommen, speaking to a group)', 'Kommt', 'Use the ihr form without ihr.'));
  editTask(18, 2, order('Give a formal instruction: Open the door, please.', 'Öffnen Sie bitte die Tür', 'Use the verb then Sie in a formal instruction.'));
  addVocabulary(18, [['das Fach','school subject','Fächer'], ['die Erdkunde','geography','-'], ['die Geschichte','history','-'], ['die Informatik','computing','-'], ['die Sozialkunde','social studies','-']]);
  teaching(18, ['Give an instruction with du, ihr or Sie.', 'Recognise school subjects.'], 'Lies bitte. Lest bitte. Lesen Sie bitte.',
    'Ask one person, a group and a teacher to open a book.', 'Mach das Buch bitte auf. Macht das Buch bitte auf. Machen Sie das Buch bitte auf.');

  retitle(19, 'Two-way prepositions, location and direction', 'Wechselpräpositionen und Richtung',
    'Choose the case by asking whether you are describing a location or a destination. Compare the verbs that go with each.');
  get(19).table = table('Location and destination', ['Wo? with dative','Wohin? with accusative'], [
    ['Das Buch liegt auf dem Tisch.','Ich lege das Buch auf den Tisch.'],
    ['Die Lampe steht neben dem Bett.','Ich stelle die Lampe neben das Bett.'],
    ['Das Bild hängt an der Wand.','Ich hänge das Bild an die Wand.'],
    ['Das Kind sitzt auf dem Stuhl.','Das Kind setzt sich auf den Stuhl.'],
  ]);
  get(19).tables = [table('Common contractions and phrases', ['Form','Meaning or expansion'], [
    ['am / ans','an dem / an das'], ['im / ins','in dem / in das'], ['aufs','auf das'],
    ['eine Pause machen','take a break'], ['einen Ausflug machen','go on an outing'], ['eine Reise machen','take a trip'],
    ['Urlaub machen','go on holiday'], ['ein Foto machen','take a photo'], ['das Bett machen','make the bed'], ['Frühstück machen','make breakfast'],
  ])];
  get(19).rules = ['The nine two-way prepositions are an, auf, hinter, in, neben, über, unter, vor and zwischen.',
    'Use dative for a location, even if there is movement within it: Das Kind läuft im Garten. Use accusative for a destination: Das Kind läuft in den Garten.',
    'Compare stehen and stellen, liegen and legen, sitzen and sich setzen. Hängen can describe position or the act of putting something in place.'];
  editTask(19, 0, fill('Ich stelle das Glas auf ___ Tisch. (onto the table)', 'den', 'A destination uses the accusative here.'));
  editTask(19, 1, choose('Which describes movement within a location?', ['Das Kind läuft im Garten.', 'Das Kind läuft in den Garten.', 'Das Kind legt den Ball in den Garten.'], 0, 'Im Garten tells you where the running happens.'));
  editTask(19, 2, order('Say: The picture hangs on the wall.', 'Das Bild hängt an der Wand', 'Use an der Wand for position.'));
  editTask(19, 3, { type: 'listen', audioText: 'Das Glas steht auf dem Tisch. Ich stelle es jetzt in den Schrank.', question: 'Where does the speaker put the glass?', options: ['In the cupboard', 'On the table', 'On a chair'], answer: 0, englishOptions: true, hint: 'In den Schrank is the destination.' });
  editTask(19, 4, write('Say where a bag is, then say where you put it.', 'Die Tasche steht neben dem Bett. Ich stelle sie in den Schrank.'));
  editTask(19, 5, { ...choose('What does the second sentence describe?', ['A destination', 'A location', 'A price'], 0, 'An die Wand answers Wohin?'), englishOptions: true, readingText: 'Das Bild liegt auf dem Tisch. Jetzt hänge ich es an die Wand.' });
  teaching(19, ['Distinguish where something is from where it is put.', 'Use common contractions in place phrases.'],
    'Auf dem Tisch. Auf den Tisch. An der Wand. An die Wand.', 'Point out two objects. Say where they are and where you would put them.',
    'Das Buch liegt auf dem Tisch. Ich lege es ins Regal. Das Bild hängt an der Wand.');

  retitle(16, 'Colours, clothing and adjective endings', 'Farben, Kleidung und Adjektivendungen',
    'Name colours and clothing, use tragen and anhaben, and choose adjective endings for typical descriptions.');
  get(16).rules = ['After sein, adjectives and colours stay unchanged: Die Jacke ist blau. A colour used as a noun after in has a capital: in Blau.',
    'Before a noun the adjective takes an ending. Compare der rote Mantel, ein roter Mantel and roter Stoff.',
    'Use die warmen Schuhe with a definite plural article and warme Schuhe without an article. Remember the article and case when choosing the ending.',
    'Tragen changes a to ä for du and er/sie/es: du trägst, sie trägt. Anhaben is separable: Sie hat eine Jacke an.'];
  get(16).tables = [table('Adjective endings in the nominative', ['Pattern','Masculine','Feminine','Neuter','Plural'], [
    ['Definite','der rote Mantel','die rote Jacke','das rote Hemd','die roten Schuhe'],
    ['Indefinite','ein roter Mantel','eine rote Jacke','ein rotes Hemd','keine roten Schuhe'],
    ['No article','roter Stoff','rote Wolle','rotes Leder','rote Schuhe'],
  ]), table('Accusative and dative with clothing', ['Case','Definite article','Indefinite article','No article'], [
    ['Accusative masculine','den roten Mantel','einen roten Mantel','roten Stoff'],
    ['Accusative feminine / neuter','die rote Jacke / das rote Hemd','eine rote Jacke / ein rotes Hemd','rote Wolle / rotes Leder'],
    ['Dative','mit dem roten Mantel / mit den roten Schuhen','mit einer roten Jacke / mit einem roten Hemd','mit rotem Stoff / mit roten Schuhen'],
  ]), table('Colours and clothing words', ['Group','Examples'], [
    ['Colours','blau, rot, grün, lila, rosa, gelb, schwarz, weiß, orange, silber, braun'],
    ['Clothes','das Hemd, das T-Shirt, die Bluse, die Mütze, die Hose, die Jeans, der Rock, der Mantel, die Jacke, der Pullover'],
    ['Accessories','die Socken, die Strümpfe, die Schuhe, die Stiefel, der Gürtel, der Schal, die Krawatte'],
  ])];
  addVocabulary(16, [['lila','purple'], ['rosa','pink'], ['braun','brown'], ['die Mütze','cap','Mützen'], ['die Socken','socks','pl'], ['der Gürtel','belt','Gürtel'], ['der Schal','scarf','Schals'], ['die Krawatte','tie','Krawatten']]);
  teaching(16, ['Name common clothing and colours.', 'Use adjective endings before clothing nouns.'],
    'Der rote Mantel. Ein roter Mantel. Ich trage einen roten Mantel.', 'Describe the clothing of a fictional person.',
    'Die Person trägt einen blauen Mantel, eine weiße Bluse und schwarze Schuhe.');

  get(13).tasks[4] = write('Write a simple calculation in words and ask what your partner thinks of German.',
    'Drei mal vier ist zwölf. Wie findest du Deutsch?');
}
