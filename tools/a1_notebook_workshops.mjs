// Checkpoint texts and prompts for the revised scope of existing A1 modules.
// All learners, addresses and situations in these examples are invented.
const rows = {
  1: [
    'Guten Morgen! Der Deutschkurs ist am Dienstag. Im April ist der Kurs am Abend. Vielen Dank!',
    [['Which greeting do you hear?', 'Guten Morgen', 'Guten Abend', 'Gute Nacht'], ['Which weekday is the course?', 'Tuesday', 'Thursday', 'Sunday'], ['Which month is mentioned?', 'April', 'May', 'June']],
    'Guten Abend! Der Kurs ist am Freitag. Im Sommer ist er im Juni. Schönes Wochenende!',
    [['Which greeting starts the note?', 'Good evening', 'Good morning', 'Good night'], ['Which weekday is the course?', 'Friday', 'Saturday', 'Tuesday'], ['Which month is given?', 'June', 'July', 'August']],
    'Write a greeting, a phrase with a weekday and a polite goodbye.', 'Guten Tag! Bis Montag. Schönes Wochenende!',
    'Spell Bonn aloud, greet your partner, and say a day and month.', 'Bonn: B, O, N, N. Guten Tag! Am Montag. Im März.',
  ],
  3: [
    'Ich lerne Deutsch. Wir wohnen in Wien. Wir kommen aus Portugal.',
    [['What does the speaker learn?', 'German', 'French', 'English'], ['Where do they live?', 'Vienna', 'Bern', 'Bonn'], ['Where are they from?', 'Portugal', 'Spain', 'France']],
    'Ich wohne in Graz. Ich komme aus Italien. Heute höre ich Musik.',
    [['Where does the speaker live?', 'Graz', 'Vienna', 'Berlin'], ['Where is the speaker from?', 'Italy', 'Spain', 'Austria'], ['What does the speaker do today?', 'Listens to music', 'Reads a book', 'Writes a letter']],
    'Invent a town and country for a learner. Write a question and two short answers.', 'Wo wohnst du? Ich wohne in Graz. Ich komme aus Italien.',
    'Ask a partner what they do, where they live and where they come from.', 'Was machst du? Ich lerne Deutsch. Wo wohnst du? In Graz. Woher kommst du? Aus Italien.',
  ],
  2: [
    'Hallo. Ich heiße Nela. Ich bin vierundzwanzig Jahre alt. Ja, ich bin neu hier.',
    [['What is the name?', 'Nela', 'Lina', 'Mila'], ['How old is the speaker?', '24', '42', '14'], ['Is the speaker new here?', 'Yes', 'No', 'It is unclear']],
    'Ich heiße Emil. Ich bin einunddreißig Jahre alt. Ich bin ledig.',
    [['What is the name?', 'Emil', 'Leo', 'Erik'], ['How old is the writer?', '31', '30', '13'], ['What is the writer’s marital status?', 'Single', 'Married', 'Widowed']],
    'Invent a name, age and a yes/no answer for a course participant.', 'Ich heiße Emil. Ich bin einunddreißig Jahre alt. Ja, ich bin neu hier.',
    'Ask a fictional partner their name and age and whether they are new.', 'Wie heißen Sie? Ich heiße Nela. Wie alt sind Sie? Vierundzwanzig. Sind Sie neu hier? Ja.',
  ],
  4: [
    'Meine Schwester ist Lehrerin. Sie spricht Französisch. Mein Bruder arbeitet in einem Café.',
    [['What is the sister’s job?', 'Teacher', 'Doctor', 'Cook'], ['Which language does she speak?', 'French', 'English', 'Spanish'], ['Where does the brother work?', 'In a café', 'In a school', 'At home']],
    'Vorname: Nora. Nachname: Blum. Straße: Beispielweg 9. Wohnort: Musterstadt.',
    [['What is the first name?', 'Nora', 'Blum', 'Musterstadt'], ['Which is the surname?', 'Blum', 'Nora', 'Beispielweg'], ['Which is the house number?', '9', '3', '19']],
    'Invent two relatives. Give their jobs and a language one speaks.', 'Meine Schwester ist Lehrerin. Sie spricht Französisch. Mein Bruder ist Koch.',
    'Ask which languages your partner speaks and what a fictional relative does for work.', 'Welche Sprachen sprichst du? Deutsch und Englisch. Was ist deine Schwester von Beruf? Sie ist Lehrerin.',
  ],
  8: [
    'Ich schwimme gern. Am Samstag kaufe ich einen Bleistift und ein Heft.',
    [['What does the speaker like doing?', 'Swimming', 'Jogging', 'Reading'], ['When does the speaker shop?', 'Saturday', 'Friday', 'Monday'], ['What does the speaker buy with the notebook?', 'A pencil', 'A pen', 'An eraser']],
    'Jona liest gern. Er sucht ein Wörterbuch. Er kauft einen Kugelschreiber.',
    [['What does Jona enjoy?', 'Reading', 'Swimming', 'Travelling'], ['What is he looking for?', 'A dictionary', 'A magazine', 'A newspaper'], ['What does he buy?', 'A ballpoint pen', 'A pencil', 'A book']],
    'Write what you enjoy doing and what you buy in a stationery shop.', 'Ich lese gern. Ich kaufe einen Kugelschreiber und ein Heft.',
    'Ask what your partner enjoys and what they need for a course.', 'Was machst du gern? Ich schwimme gern. Was brauchst du für den Kurs? Einen Stift und ein Heft.',
  ],
  5: [
    'Der Termin ist am Freitag um halb elf. Der Kurs beginnt um Viertel nach zwölf. Jetzt ist es zehn Uhr.',
    [['When is the appointment?', '10:30', '11:30', '10:00'], ['When does the course start?', '12:15', '11:45', '12:45'], ['What time is it now?', '10:00', '11:00', '12:00']],
    'Die Bibliothek ist am Montag von 9:00 bis 16:30 geöffnet. Die Pause beginnt um 12:15. Am Dienstag öffnet sie um 10:00.',
    [['When does the library close on Monday?', '16:30', '15:30', '16:00'], ['When does the break start?', '12:15', '12:45', '10:00'], ['When does it open on Tuesday?', '10:00', '9:00', '12:15']],
    'Confirm a fictional appointment using a weekday and a clock time.', 'Der Termin ist am Freitag um halb elf.',
    'Ask for a time in words and repeat it as a digital time.', 'Wie spät ist es? Halb elf. Also zehn Uhr dreißig? Ja.',
  ],
  9: [
    'Ich fahre mit dem Zug zum Bahnhof. Die Post ist dem Bahnhof gegenüber. Dieses Buch gehört mir.',
    [['How does the speaker travel?', 'By train', 'By bus', 'By bike'], ['Where is the post office?', 'Opposite the station', 'Inside the station', 'Behind the station'], ['Who owns the book?', 'The speaker', 'A friend', 'Nobody mentioned']],
    'Ich wohne seit einem Jahr in Bonn. Heute fahre ich mit der Straßenbahn zur Schule. Das Fahrrad gehört meiner Schwester.',
    [['How long has the writer lived in Bonn?', 'One year', 'A week', 'Two years'], ['How does the writer travel today?', 'By tram', 'By bicycle', 'On foot'], ['Whose bicycle is it?', 'The sister’s', 'The writer’s', 'A teacher’s']],
    'Say how you travel and use gehört to say who owns something.', 'Ich fahre mit dem Zug. Das Fahrrad gehört meiner Schwester.',
    'Ask how your partner travels and who owns a fictional object.', 'Wie fährst du zur Schule? Mit dem Bus. Wem gehört dieser Stift? Er gehört mir.',
  ],
  10: [
    'Die Wohnung liegt im zweiten Stock. Sie hat einen Balkon. Ich möchte den Balkon sehen.',
    [['Which floor?', 'Second floor', 'First floor', 'Ground floor'], ['What feature does the flat have?', 'A balcony', 'A garden', 'A garage'], ['What does the speaker want to see?', 'The balcony', 'The kitchen', 'The cellar']],
    'Die Küche ist klein. Im Wohnzimmer steht ein Sofa. Sie dürfen hier nicht rauchen.',
    [['How big is the kitchen?', 'Small', 'Large', 'Medium-sized'], ['What is in the living room?', 'A sofa', 'A bed', 'A desk'], ['What is prohibited?', 'Smoking', 'Visiting', 'Cooking']],
    'Describe two features of a fictional home and give one rule with dürfen.', 'Die Küche ist klein. Die Wohnung ist hell. Hier darf man nicht rauchen.',
    'Ask about a room and whether you are allowed to see it.', 'Wie ist das Wohnzimmer? Es ist groß. Darf ich es sehen? Ja, gern.',
  ],
  11: [
    'Mein Rücken tut weh. Rufen Sie bitte den Arzt an. Gehen Sie ohne mich zum Kurs.',
    [['What hurts?', 'Back', 'Knee', 'Foot'], ['Who should be called?', 'The doctor', 'A teacher', 'A classmate'], ['Who should go to class?', 'The listener without the speaker', 'Both people', 'The speaker alone']],
    'Lies bitte den Text für Mathe. Such das Heft. Ich brauche es morgen.',
    [['Which school subject?', 'Maths', 'History', 'Geography'], ['What should you look for?', 'The notebook', 'A pen', 'A ruler'], ['When is it needed?', 'Tomorrow', 'Today', 'Next week']],
    'Write an instruction with du and a sentence using an accusative pronoun.', 'Lies bitte das Buch. Ich brauche es morgen.',
    'Say what hurts and ask a friend to call somebody. Repeat the request formally.', 'Mein Fuß tut weh. Ruf bitte den Arzt an. Rufen Sie bitte den Arzt an.',
  ],
  13: [
    'Gestern war ich krank. Ich hatte keine Zeit. Heute bringe ich der Lehrerin das Heft.',
    [['How was the speaker yesterday?', 'Ill', 'Fine', 'Hungry'], ['What did the speaker lack?', 'Time', 'A book', 'A ticket'], ['Who receives the notebook?', 'The teacher', 'A friend', 'A doctor']],
    'Der Kurs war am Montag. Ich hatte das Buch. Heute gebe ich es dem Schüler.',
    [['When was the course?', 'Monday', 'Tuesday', 'Friday'], ['What did the writer have?', 'The book', 'The key', 'The ticket'], ['What does the student get?', 'The book', 'The key', 'The ticket']],
    'Write a sentence with war and one with geben. Replace both objects in the second sentence with pronouns.', 'Ich war zu Hause. Ich gebe der Lehrerin das Heft. Ich gebe es ihr.',
    'Say who gets a book and repeat using two pronouns.', 'Ich gebe dem Kind das Buch. Ich gebe es ihm.',
  ],
  12: [
    'Der rote Mantel hängt an der Tür. Ich hänge ihn in den Schrank. Heute ist der dritte Mai.',
    [['What colour is the coat?', 'Red', 'Blue', 'Green'], ['Where is the coat going?', 'Into the wardrobe', 'Onto the door', 'Under the bed'], ['What is today’s date?', '3 May', '13 May', '3 March']],
    'Die Stadt liegt im Norden. Am siebten Juni fahre ich dorthin. Ich trage eine blaue Jacke.',
    [['Where is the town?', 'In the north', 'In the south', 'In the west'], ['When does the writer travel?', '7 June', '7 July', '17 June'], ['What colour is the jacket?', 'Blue', 'Black', 'Red']],
    'Describe a piece of clothing, say where it is and give a fictional date.', 'Der rote Mantel hängt im Schrank. Heute ist der dritte Mai.',
    'Ask when a fictional birthday is and describe where a town is.', 'Wann hast du Geburtstag? Am siebten Juni. Wo liegt die Stadt? Im Norden.',
  ],
};

const questions = (items, evidence) => items.map(([question, ...options], index) => {
  const answer = index % options.length;
  [options[0], options[answer]] = [options[answer], options[0]];
  return { question, options, answer, evidence };
});

export const notebookWorkshops = Object.fromEntries(Object.entries(rows).map(([id, row]) => {
  const [audioText, listen, text, read, writingTask, writingModel, speakingTask, speakingModel] = row;
  return [id, { id: Number(id), listening: { audioText, questions: questions(listen, audioText) }, reading: { text, questions: questions(read, text) },
    writing: { task: writingTask, modelAnswer: writingModel, wordGoal: 15 }, speaking: { task: speakingTask, modelAnswer: speakingModel } }];
}));
