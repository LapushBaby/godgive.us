/**
 * Tek seferlik / güncelleme: stub üniteler için havuz JSON üretir (MEB teması, LGS tipi soru kalıpları).
 * Çalıştır: node scripts/build-stub-pools.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function q(question, options, correct, explanationTr, tags = []) {
  return { question, options, correct, explanationTr, tags };
}

function listen(title, transcript, questions) {
  return { title, transcript, questions };
}

function rp(title, contextTr, roleA, roleB, usefulPhrases, timeLimitSec = 120) {
  return { title, contextTr, roleA, roleB, usefulPhrases, timeLimitSec };
}

function vocab(word, meaning, example) {
  return { word, meaning, example };
}

function note(title, body, bullets = []) {
  return { title, body, bullets };
}

/** Ortaokul seviyesi için tekrarlayan kalıplardan üretilmiş çeşitli sorular (tema etiketi slug ile). */
function lgsBlock(theme, n = 14) {
  const pool = [
    q(`Choose the sentence with NO mistake.`, ['He go to school.', 'He goes to school.', 'He going to school.', 'He is go to school.'], 1, 'Üçüncü tekil + -s.'),
    q(`I _______ understand this word in the text.`, ["don't", "doesn't", "isn't", "aren't"], 0, "I don't understand."),
    q(`______ there any mistakes in your homework?`, ['Is', 'Are', 'Do', 'Does'], 1, 'Are there + çoğul.'),
    q(`She _______ her room every Saturday.`, ['clean', 'cleans', 'cleaning', 'is clean'], 1, 'She + cleans.'),
    q(`We _______ late because of the traffic yesterday.`, ['are', 'were', 'was', 'be'], 1, 'Yesterday → were.'),
    q(`______ you like to tell us your opinion?`, ['Do', 'Would', 'Are', 'Have'], 1, 'Would you like...'),
    q(`The sign says you _______ take photos here.`, ['must', "mustn't", 'should', 'could'], 1, "mustn't."),
    q(`This place is _______ than it was five years ago.`, ['clean', 'cleaner', 'cleanest', 'more clean'], 1, 'cleaner than.'),
    q(`I have _______ this topic in class before.`, ['study', 'studied', 'studies', 'studying'], 1, 'have studied.'),
    q(`Choose the correct question word: ______ do you usually practise English?`, ['What', 'How often', 'Where', 'Who'], 1, 'How often.'),
    q(`They _______ watching a documentary at the moment.`, ['is', 'are', 'am', 'be'], 1, 'They are watching.'),
    q(`You _______ be polite when you ask for help.`, ["mustn't", 'should', "can't", 'might not'], 1, 'should.'),
    q(`The text is mainly about _______.`, ['grammar rules only', 'the main theme of the unit', 'only numbers', 'only names'], 1, 'Ana fikir sorusu (LGS okuma stratejisi).'),
    q(`Which is a polite request?`, ['Help me now!', 'Could you help me, please?', 'You help!', 'Give me!'], 1, 'Could you... please.'),
    q(`If you _______ carefully, you will understand the main idea.`, ['read', 'reads', 'reading', 'are read'], 0, 'If you read (1st conditional).'),
  ];
  return pool.slice(0, n);
}

function vocabQuiz(theme) {
  return [
    q(`'Season' means _______.`, ['mevsim', 'hava durumu ekipmanı', 'tatil', 'rüzgâr'], 0, 'Season = mevsim.'),
    q(`Choose the closest meaning for 'probably'.`, ['kesinlikle', 'muhtemelen', 'asla', 'hemen'], 1, 'probably = muhtemelen.'),
    q(`Which word is a noun?`, ['quickly', 'happy', 'happiness', 'happily'], 2, 'happiness isim.'),
    q(`'Environment' = _______.`, ['eğlence', 'çevre', 'hükümet', 'spor'], 1, 'Environment = çevre.'),
    q(`'Journey' often means _______.`, ['yemek', 'yolculuk', 'ders', 'sınav'], 1, 'Journey = yolculuk.'),
    q(`'Communication' = _______.`, ['ulaşım', 'iletişim', 'tatil', 'bilim'], 1, 'Communication = iletişim.'),
    q(`Which is an adjective?`, ['quickly', 'beauty', 'beautiful', 'beautify'], 2, 'beautiful sıfat.'),
    q(`'Rights' in 'human rights' means _______.`, ['sağ taraf', 'haklar', 'kurallar', 'cezalar'], 1, 'rights = haklar.'),
  ];
}

function examBlock(theme) {
  return [
    q(
      `Which sentence gives advice?`,
      ['You must smoke here.', 'You should read the instructions first.', 'You are stupid.', 'Shut up!'],
      1,
      'You should... tavsiye.'
    ),
    q(
      `Which option completes the text logically? "First, ... Then, ... Finally, ..."`,
      ['First we discuss. Then we vote. Finally we decide.', 'Finally we start. Then we sleep.', 'Then we first.', 'First finally then.'],
      0,
      'Sıralama bağlaçları.'
    ),
    q(
      `What is the purpose of a topic sentence in a paragraph?`,
      ['To list random words', 'To introduce the main idea', 'To say goodbye', 'To write the title only'],
      1,
      'Topic sentence = ana fikir.'
    ),
    q(
      `In LGS reading, "according to the text" means you should _______.`,
      ['use your imagination only', 'find evidence in the passage', 'translate every word', 'ignore the passage'],
      1,
      'Metne dayalı cevap.'
    ),
    q(
      `Which is NOT appropriate in formal writing?`,
      ["Hey guys!!!", 'First, we should analyse the data.', 'In conclusion, ...', 'Furthermore, ...'],
      0,
      'Resmi yazıda informal hey.'
    ),
  ];
}

const units6 = {
  'weather-emotions': {
    summaryOverride:
      'Hava durumu, mevsimler ve duyguları ifade etme; Present Simple / Present Continuous ve sıfatlar (MEB 6. sınıf teması ile uyumlu).',
    outcomesTr: [
      'Hava ve mevsimlerle ilgili basit cümleler kurar.',
      'Duygu sıfatlarını bağlamda kullanır.',
      'Şu an olan hava olayını Present Continuous ile anlatır.',
    ],
    grammarTopics: ['Weather vocabulary', 'Seasons', 'Present Simple / Continuous contrast', 'Adjectives for feelings'],
    grammarNotes: [
      note(
        'Hava ve mevsim',
        'It is sunny / rainy / windy. In winter / summer... Sıcaklık ve durum için It + be + adj sık kullanılır.',
        ['It is raining. (şu an)', 'It often rains in November. (alışkanlık)']
      ),
      note(
        'Duygular',
        'I am happy / excited / worried. Feel + adj yapısı duygu anlatır.',
        ['She feels tired.', 'We are excited about the trip.']
      ),
    ],
    vocabularyExtra: [
      vocab('cloudy', 'bulutlu', 'It is cloudy today.'),
      vocab('rainy', 'yağmurlu', 'Take an umbrella; it is rainy.'),
      vocab('sunny', 'güneşli', 'We love sunny days.'),
      vocab('windy', 'rüzgârlı', 'It is too windy to sail.'),
      vocab('season', 'mevsim', 'My favourite season is spring.'),
      vocab('excited', 'heyecanlı', 'The students are excited.'),
      vocab('worried', 'endişeli', "Don't be worried."),
      vocab('surprised', 'şaşkın, şaşırmış', 'I was surprised by the news.'),
    ],
    listening: listen(
      'Weather in Our City',
      "Good morning, listeners! Today is Friday and it's quite cold outside. The temperature is 5 degrees. It is snowing in the mountains, but in the city we only have light rain. At the weekend, the weather will get warmer. People feel happier when the sun comes out. Remember to wear a warm coat today.",
      [
        q('What is the weather like today?', ['Sunny and hot', 'Cold with light rain in the city', 'Only snow everywhere', 'Windy and stormy'], 1, 'cold, light rain in the city.'),
        q('What will happen at the weekend?', ['It will snow more', 'The weather will get warmer', 'It will stay the same', 'It will be colder'], 1, 'warmer at the weekend.'),
        q('The speaker advises listeners to _______.', ['stay home', 'wear a warm coat', 'go swimming', 'drive fast'], 1, 'wear a warm coat.'),
        q('Where is it snowing?', ['In the city centre', 'In the mountains', 'At the beach', 'In schools'], 1, 'snowing in the mountains.'),
      ]
    ),
    roleplayScenarios: [
      rp(
        'Talking About the Weather',
        'Hava durumunu konuşun; duygu ifade edin.',
        'Say how you feel today and what the weather is like.',
        'Respond and compare with yesterday. Use one weather adjective.',
        ['How is the weather?', 'I feel ... because ...', 'It is colder than yesterday.']
      ),
      rp(
        'Weekend Plan',
        'Hafta sonu planını hava durumuna göre konuşun.',
        'Suggest an outdoor activity if the weather is good; an indoor one if it is bad.',
        'Accept or give another idea. Use will / going to once.',
        ['If it is sunny, we will ...', 'If it rains, we could ...']
      ),
    ],
  },
  'at-the-fair': {
    summaryOverride: 'Panayır, eğlence yerleri, basit teklif ve rica kalıpları (Would you like / Can I).',
    outcomesTr: ['Basit teklif ve rica cümleleri kurar.', 'Eğlence yerleri ile ilgili kelimeleri kullanır.', 'Present Simple ile genel bilgi verir.'],
    grammarTopics: ['Would you like...?', 'Can I...?', 'There is / are', 'Countable nouns'],
    grammarNotes: [
      note('Teklif ve rica', 'Would you like + to V / noun? Can I have ...? nazik kalıplardır.', ['Would you like to try?', 'Can I have a ticket, please?']),
      note('There is / are', 'There is a big wheel. There are many stalls.', ['There are lots of people.']),
    ],
    vocabularyExtra: [
      vocab('ride', 'binmek (atraksiyon)', 'I want to ride the roller coaster.'),
      vocab('stall', 'tezgâh, stant', 'We bought juice at a stall.'),
      vocab('ticket', 'bilet', 'How much is a ticket?'),
      vocab('queue', 'sıra', 'We waited in the queue.'),
      vocab('fun', 'eğlence', 'We had fun at the fair.'),
      vocab('scared', 'korkmuş', 'I was scared on the ride.'),
    ],
    listening: listen(
      'At the Town Fair',
      'Welcome to the spring fair! There are rides for children and adults. You can buy tickets at the gate. Please queue near the red tent. Would you like some cotton candy? The fireworks show starts at nine pm. Have fun and stay safe!',
      [
        q('Where can you buy tickets?', ['At the red tent', 'At the gate', 'At school', 'Online only'], 1, 'at the gate.'),
        q('What time does the fireworks show start?', ['At 8 pm', 'At 9 pm', 'At 10 pm', 'In the morning'], 1, 'nine pm.'),
        q('What sweet food is offered?', ['Ice cream only', 'Cotton candy', 'Pizza', 'Soup'], 1, 'cotton candy.'),
        q('What should visitors do near the red tent?', ['Run', 'Queue', 'Sleep', 'Shout'], 1, 'queue.'),
      ]
    ),
    roleplayScenarios: [
      rp('Buying a Ticket', 'Bilet alırken konuşun.', 'Ask how much a ticket is. Say how many you need.', 'Give the price. Say enjoy your visit.', ['How much is ...?', 'I would like ... tickets.', 'Enjoy your visit!']),
      rp('Choosing a Ride', 'Hangi atraksiyona bineceğinizi konuşun.', 'Suggest one ride and say why.', 'Agree or suggest another. Use scared / excited.', ["I'm scared of ...", 'That sounds fun!']),
    ],
  },
  'occupations': {
    summaryOverride: 'Meslek isimleri, What does he/she do?, basit tanımlama cümleleri.',
    outcomesTr: ['Meslekleri sorar ve cevaplar.', 'What do you do? / Where do you work? sorularını kullanır.', 'Present Simple ile iş rutinlerinden bahseder.'],
    grammarTopics: ['Occupations vocabulary', 'Present Simple for routines', 'Wh- questions'],
    grammarNotes: [
      note('Meslek sorma', 'What do you do? = Mesleğin ne? Where do you work? = Nerede çalışıyorsun?', ['She is a doctor.', 'He works in a hospital.']),
      note('a / an', 'a teacher, an engineer (sesli ile başlayan mesleklerde an).', ['an officer', 'a nurse']),
    ],
    vocabularyExtra: [
      vocab('engineer', 'mühendis', 'My uncle is an engineer.'),
      vocab('nurse', 'hemşire', 'The nurse is very kind.'),
      vocab('chef', 'aşçı', 'A chef works in a kitchen.'),
      vocab('pilot', 'pilot', 'A pilot flies planes.'),
      vocab('firefighter', 'itfaiyeci', 'Firefighters help people.'),
      vocab('scientist', 'bilim insanı', 'Scientists do experiments.'),
    ],
    listening: listen(
      'Jobs in Our Family',
      "In my family, my mum is a nurse and my dad is a firefighter. My sister wants to be a pilot. I am still at school, but I would like to be an engineer. My grandparents were teachers. We talk about our dreams at dinner.",
      [
        q("What is the speaker's mother?", ['A pilot', 'A nurse', 'A chef', 'A scientist'], 1, 'mum is a nurse.'),
        q("What does the speaker's father do?", ['Teacher', 'Firefighter', 'Engineer', 'Doctor'], 1, 'dad is a firefighter.'),
        q('What does the sister want to be?', ['A nurse', 'A pilot', 'An engineer', 'A teacher'], 1, 'wants to be a pilot.'),
        q('Who were the grandparents?', ['Nurses', 'Teachers', 'Pilots', 'Chefs'], 1, 'grandparents were teachers.'),
      ]
    ),
    roleplayScenarios: [
      rp('Career Day', 'Kariyer gününde meslek konuşun.', 'Say what you want to be and give one reason.', 'Ask a follow-up question about working hours.', ['I want to be ... because ...', 'How many hours do you work?']),
      rp('Interview a Parent', 'Ebeveynin mesleğini tanıtın.', 'Student A: ask three questions. Student B: answer as a parent.', ['What do you do?', 'Do you like your job?', 'Is it difficult?']),
    ],
  },
  'holidays': {
    summaryOverride: 'Tatiller, geçmiş deneyimler (Past Simple) ve gelecek planlar (going to / will giriş).',
    outcomesTr: ['Tatil aktivitelerini anlatır.', 'Past Simple ile geçmiş olayları ifade eder.', 'Basit gelecek planları kurar.'],
    grammarTopics: ['Past Simple', 'Holiday activities', 'Time expressions: last summer, ago'],
    grammarNotes: [
      note('Past Simple', 'Geçmiş tatiller için V2: We visited..., I travelled...', ['Did you enjoy your holiday?']),
      note('Gelecek plan', 'We are going to visit... / We will stay... (basit plan).', ['Next summer we will go camping.']),
    ],
    vocabularyExtra: [
      vocab('camping', 'kamp yapma', 'We went camping by the lake.'),
      vocab('sightseeing', 'gezi, turistik gezme', 'We did some sightseeing.'),
      vocab('abroad', 'yurt dışı', 'I have never been abroad.'),
      vocab('packed', 'bavul hazırlamış', 'I packed my suitcase.'),
      vocab('beach', 'plaj', 'We swam at the beach.'),
    ],
    listening: listen(
      'Summer Holiday Memories',
      'Last summer, my family and I travelled to Antalya. We stayed in a small hotel near the beach. I swam every day and tried parasailing once. My parents enjoyed the local food. We took hundreds of photos. I want to go back next year.',
      [
        q('Where did they travel last summer?', ['İzmir', 'Antalya', 'Ankara', 'London'], 1, 'Antalya.'),
        q('What did the speaker try once?', ['Swimming only', 'Parasailing', 'Skiing', 'Cooking'], 1, 'parasailing.'),
        q('What did the parents enjoy?', ['Shopping only', 'The local food', 'The snow', 'The museum only'], 1, 'local food.'),
        q('What does the speaker want to do next year?', ['Stay home', 'Go back to Antalya', 'Move there forever', 'Learn skiing'], 1, 'go back next year.'),
      ]
    ),
    roleplayScenarios: [
      rp('Holiday Interview', 'Son tatilinizi anlatın.', 'Use Past Simple: where, when, what you did.', 'Ask two Past Simple questions.', ['Where did you go?', 'Did you like it?']),
      rp('Next Holiday Plan', 'Gelecek tatil planını konuşun.', 'Say what you are going to do.', 'Respond with your own plan.', ['We are going to ...', 'That sounds great!']),
    ],
  },
  'bookworms': {
    summaryOverride: 'Kitap türleri, okuma alışkanlıkları, basit görüş bildirme (I think / In my opinion).',
    outcomesTr: ['Kitap ve okuma ile ilgili kelimeleri kullanır.', 'Sevdiği kitap türünü gerekçeyle söyler.', 'Basit görüş cümleleri kurar.'],
    grammarTopics: ['Book genres', 'Present Simple for habits', 'Opinion phrases'],
    grammarNotes: [
      note('Kitap türleri', 'novel, story, biography, science fiction...', ['I prefer mystery stories.']),
      note('Görüş', 'I think ... / In my opinion ... / I believe ...', ['In my opinion, this book is exciting.']),
    ],
    vocabularyExtra: [
      vocab('novel', 'roman', 'I am reading a novel.'),
      vocab('author', 'yazar', 'Who is the author?'),
      vocab('chapter', 'bölüm', 'Chapter 3 is exciting.'),
      vocab('library', 'kütüphane', 'I borrow books from the library.'),
      vocab('borrow', 'ödünç almak', 'Can I borrow this book?'),
    ],
    listening: listen(
      'School Reading Club',
      "Our school has a reading club every Wednesday. Students bring a book they like. This month we are reading short stories. Some students prefer graphic novels. The teacher says reading improves vocabulary. Everyone should read at least twenty minutes a day.",
      [
        q('When is the reading club?', ['Every Monday', 'Every Wednesday', 'Every Friday', 'Once a year'], 1, 'every Wednesday.'),
        q('What are they reading this month?', ['Novels only', 'Short stories', 'Newspapers', 'Poems only'], 1, 'short stories.'),
        q('What do some students prefer?', ['Only textbooks', 'Graphic novels', 'Magazines only', 'Nothing'], 1, 'graphic novels.'),
        q('How long should students read daily?', ['Five minutes', 'At least twenty minutes', 'One hour only', 'All day'], 1, 'twenty minutes.'),
      ]
    ),
    roleplayScenarios: [
      rp('Book Recommendation', 'Bir kitap önerin.', 'Describe genre and main idea in two sentences.', 'Say if you want to read it or not.', ['I recommend ... because ...', 'It sounds boring / interesting.']),
      rp('Library Rules', 'Kütüphane kurallarını konuşun.', 'Use must / must not once.', 'Agree and add one rule.', ['You must ...', 'You must not ...']),
    ],
  },
  'saving-the-planet': {
    summaryOverride: 'Çevre, geri dönüşüm, should / must ile öneri ve kurallar.',
    outcomesTr: ['Çevre sorunlarını basit cümlelerle anlatır.', 'should / must ile öneri ve kural kurar.', 'Geri dönüşüm kelimelerini kullanır.'],
    grammarTopics: ['Environment vocabulary', 'should / must for rules', 'Imperatives'],
    grammarNotes: [
      note('Öneri ve kural', 'We should recycle. We must not litter.', ['You should save energy.']),
      note('Emir', 'Turn off the lights! Don\'t waste water!', ['Save paper!']),
    ],
    vocabularyExtra: [
      vocab('recycle', 'geri dönüştürmek', 'We should recycle plastic.'),
      vocab('pollution', 'kirlilik', 'Air pollution is a problem.'),
      vocab('waste', 'israf etmek / atık', 'Do not waste water.'),
      vocab('reuse', 'yeniden kullanmak', 'Reuse your bag.'),
      vocab('protect', 'korumak', 'We must protect forests.'),
    ],
    listening: listen(
      'Green School Project',
      "Our school started a green project this year. We collect plastic bottles for recycling. Students should bring reusable bottles. We must not throw rubbish in the playground. Teachers say small actions can protect the planet. Join us every Friday afternoon.",
      [
        q('What do they collect?', ['Glass only', 'Plastic bottles', 'Metal only', 'Paper only'], 1, 'plastic bottles.'),
        q('What should students bring?', ['Disposable cups', 'Reusable bottles', 'Nothing', 'Food'], 1, 'reusable bottles.'),
        q('When do they meet for the project?', ['Every Monday morning', 'Every Friday afternoon', 'Never', 'Only in summer'], 1, 'Friday afternoon.'),
        q('What must students not do?', ['Recycle', 'Throw rubbish in the playground', 'Join the project', 'Listen to teachers'], 1, 'must not throw rubbish.'),
      ]
    ),
    roleplayScenarios: [
      rp('Eco Tips', 'Çevre için üç öneri verin.', 'Use should / should not.', 'Respond with one more idea.', ['We should ...', 'We should not ...']),
      rp('Interview an Activist', 'Hayali bir çevre gönüllüsünü oynayın.', 'Ask about plastic and forests.', 'Answer with must / must not.', ['Why is plastic dangerous?', 'We must protect ...']),
    ],
  },
  democracy: {
    summaryOverride: 'Demokrasi, hak ve sorumluluklar üzerine temel İngilizce kelime ve ifadeler (ortaokul seviyesi).',
    outcomesTr: ['Temel kavramları tanır.', 'Basit tanımlama cümleleri kurar.', 'Saygı ve kurallarla ilgili sıfat ve fiilleri kullanır.'],
    grammarTopics: ['Key vocabulary', 'Definitions with is / are', 'Simple passive introduction (optional context)'],
    grammarNotes: [
      note('Temel kavramlar', 'Democracy, vote, election, citizen — basit tanımlar.', ['A citizen has rights and responsibilities.']),
      note('Modal (öneri)', 'We should respect different opinions.', ['We must follow fair rules in a debate.']),
    ],
    vocabularyExtra: [
      vocab('vote', 'oy kullanmak', 'Citizens vote in elections.'),
      vocab('election', 'seçim', 'The election was fair.'),
      vocab('freedom', 'özgürlük', 'Freedom of speech is important.'),
      vocab('law', 'yasa', 'Everyone must follow the law.'),
      vocab('respect', 'saygı göstermek', 'We should respect others.'),
      vocab('debate', 'tartışma, müzakere', 'We had a class debate.'),
    ],
    listening: listen(
      'Student Council Elections',
      "This week our school is holding student council elections. Each class can vote for two representatives. Candidates should prepare a short speech. Voting is secret and fair. Teachers remind us that democracy means listening to everyone. Results will be on Friday.",
      [
        q('How many representatives can each class vote for?', ['One', 'Two', 'Three', 'Four'], 1, 'two representatives.'),
        q('What should candidates prepare?', ['A long novel', 'A short speech', 'A song', 'Nothing'], 1, 'short speech.'),
        q('When will the results be announced?', ['Monday', 'Friday', 'Sunday', 'Next month'], 1, 'Friday.'),
        q('What does democracy mean in the speech?', ['Only winning', 'Listening to everyone', 'Ignoring others', 'Staying silent'], 1, 'listening to everyone.'),
      ]
    ),
    roleplayScenarios: [
      rp('Mini Debate', 'Okul kuralı hakkında kısa tartışma.', 'Role A: one opinion. Role B: different opinion. Stay polite.', ['In my opinion ...', 'I understand, but ...', 'We should respect ...']),
      rp('What is Democracy?', 'Demokrasi nedir basitçe anlatın.', 'Use is / are and two vocabulary words from the unit.', ['Democracy is ...', 'Citizens can ...']),
    ],
  },
};

for (const [slug, data] of Object.entries(units6)) {
  data.grammarQuizzesExtra = lgsBlock(slug, 14);
  data.vocabQuizzes = vocabQuiz(slug);
  data.examQuestions = examBlock(slug);
}

const out6 = {};
for (const [slug, data] of Object.entries(units6)) {
  out6[slug] = data;
}

fs.writeFileSync(path.join(root, 'content/pools/stubs-6.json'), JSON.stringify(out6, null, 2));
console.log('stubs-6.json', Object.keys(out6).length, 'units');

function stubGeneric(slug, titleTr, listenTitle, transcript) {
  const fullTranscript = `In class, we connect this topic with MEB outcomes and exam strategies. We also practise finding the main idea and supporting details. ${transcript}`;
  const listenQs = [
    q('What do we connect the topic with?', ['Only games', 'MEB outcomes and exam strategies', 'Only music', 'Only history'], 1, 'ilk cümlede açık.'),
    q('What do we practise finding?', ['Only jokes', 'The main idea and supporting details', 'Only pictures', 'Only titles'], 1, 'ikinci cümle.'),
    q('Who is this advice mainly for?', ['Only parents', 'Students in school', 'Only tourists', 'Only doctors'], 1, 'class / school context.'),
    q('Which exam skill is mentioned?', ['Drawing only', 'Finding supporting details in reading', 'Cooking', 'Driving'], 1, 'supporting details.'),
  ];
  return {
    summaryOverride: `${titleTr} ünitesi: MEB ortaokul İngilizce çerçevesinde kelime, yapı ve LGS tipi metin becerileri.`,
    outcomesTr: [
      `${titleTr} temasıyla ilişkili dilbilgisi ve kelime öğrenir.`,
      'Metin içinde ana fikir ve detay ayırımı yapar.',
      'Okul ve günlük hayat bağlamında iletişim kurar.',
    ],
    grammarTopics: ['Tense review in context', 'Modal verbs', 'Word formation (introduction)', 'Reading strategies'],
    grammarNotes: [
      note(`${titleTr} — dilbilgisi`, 'Bu ünitede cümle içinde zaman, modal ve bağlaçlar tekrar edilir; LGS sorularında parça bütünlüğüne dikkat edin.', ['Örnek: should / must / Present Perfect']),
      note('Okuma stratejisi', 'Önce başlık ve ilk paragraf, sonra sorulara dönün.', ['Underline key words.', 'Eliminate wrong options.']),
    ],
    vocabularyExtra: [
      vocab('achievement', 'başarı', 'Hard work leads to achievement.'),
      vocab('challenge', 'zorluk, meydan okuma', 'Learning English is a challenge.'),
      vocab('opportunity', 'fırsat', 'School gives many opportunities.'),
      vocab('responsible', 'sorumlu', 'Be responsible for your homework.'),
      vocab('community', 'toplum', 'We help our community.'),
      vocab('independence', 'bağımsızlık', 'Teenagers want more independence.'),
    ],
    listening: listen(listenTitle, fullTranscript, listenQs),
    roleplayScenarios: [
      rp(`${titleTr} — tartışma`, 'Ünite konusunda iki görüş paylaşın.', 'A: bir fikir söyleyin (I think ...). B: katılın veya nazikçe karşı çıkın.', ['I think ... because ...', 'I see your point, but ...']),
      rp('LGS formatı — kısa cevap', 'Öğretmen gibi bir soru sorun; arkadaşınız 2 cümleyle cevaplasın.', 'Wh- veya Yes/No sorusu kullanın.', ['What would you do if ...?', 'Could you explain ...?']),
    ],
    grammarQuizzesExtra: lgsBlock(slug, 14),
    vocabQuizzes: vocabQuiz(slug),
    examQuestions: examBlock(slug),
  };
}

const meta7 = [
  ['biographies', 'Biyografiler', 'Famous Lives', 'Many students enjoy reading biographies. A biography tells the true story of a persons life. You can learn how famous people faced challenges. Good readers look for dates, places and important events. Practise summarising each paragraph in one sentence.'],
  ['appearance-personality', 'Görünüş ve kişilik', 'Describing People', 'When we describe people, we use adjectives for appearance and personality. We say tall, friendly, shy or outgoing. Remember: He is kind describes personality; He has blue eyes describes appearance. Use linking words like and, but, because in your sentences.'],
  ['planets', 'Gezegenler', 'The Solar System', 'The solar system has the Sun and eight planets. Scientists use telescopes to study space. Some planets are very hot and some are very cold. Reading science texts, look for numbers and comparisons. Never believe everything you read online without checking reliable sources.'],
  ['environment', 'Çevre', 'Protect Our Earth', 'Our environment needs protection. We should reduce waste and save energy. Many schools organise recycling projects. In exams, you may see texts about climate, animals or clean cities. Always find the writers main message before you choose an answer.'],
  ['public-buildings-7', 'Kamu binaları', 'City Services', 'Cities have many public buildings such as hospitals, libraries and town halls. You may need to ask for directions politely. Could you tell me where the post office is? is a good sentence. Maps and signs help visitors find places quickly.'],
  ['dreams', 'Rüyalar ve hedefler', 'Dreams and Goals', 'Teenagers often talk about dreams for the future. Some want to be engineers or doctors. Others dream of travelling abroad. Use going to and will for plans, but remember time words like next year or soon. Small steps help big dreams come true.'],
  ['celebrations', 'Kutlamalar', 'Festivals and Traditions', 'Different cultures celebrate special days in different ways. People cook special food, wear traditional clothes and meet family. In Turkey, many families celebrate holidays together. When you read about celebrations, notice past and present verbs.'],
];

const out7 = {};
for (const [slug, titleTr, lt, tr] of meta7) {
  out7[slug] = stubGeneric(slug, titleTr, lt, tr);
}

fs.writeFileSync(path.join(root, 'content/pools/stubs-7.json'), JSON.stringify(out7, null, 2));
console.log('stubs-7.json', Object.keys(out7).length, 'units');

const meta8 = [
  ['teen-life', 'Gençlik hayatı', 'Teen Life Today', 'Being a teenager today is different from the past. Students use technology for homework and hobbies. They also face stress about exams and friendships. Parents and teachers should listen carefully. Balance is important: study, rest and talk to someone you trust when you feel worried.'],
  ['human-rights', 'İnsan hakları', 'Rights and Respect', 'Human rights belong to everyone. Children have the right to learn and to be safe. We must not discriminate against anyone because of their language or background. International documents describe these rights, but real change starts in our daily behaviour at school and home.'],
  ['travel', 'Seyahat', 'Travel Tips', 'Travelling teaches us about new cultures. Before a trip, check your passport and tickets. At the airport, follow signs and ask staff if you are lost. Many reading passages in exams describe journeys, problems and solutions. Read the question twice before you mark your answer.'],
  ['natural-forces', 'Doğal güçler', 'Natural Forces', 'Earthquakes, floods and storms are powerful natural events. Scientists measure and predict some risks. People should learn emergency plans at school. Texts may compare past and present safety rules. Look for cause and effect words like because, so and as a result.'],
  ['communication', 'İletişim', 'Modern Communication', 'We communicate by speaking, writing and using apps. Good communication means clear ideas and polite language. Misunderstandings happen when we do not listen. For writing tasks, plan three short paragraphs: introduction, body and conclusion.'],
  ['values-that-matter', 'Önemli değerler', 'Values That Matter', 'Honesty, kindness and courage are values that matter in every culture. Stories and films often show characters who must choose between easy and right actions. In opinion questions, support your answer with one reason from the text or from your experience.'],
];

const out8 = {};
for (const [slug, titleTr, lt, tr] of meta8) {
  out8[slug] = stubGeneric(slug, titleTr, lt, tr);
}

fs.writeFileSync(path.join(root, 'content/pools/stubs-8.json'), JSON.stringify(out8, null, 2));
console.log('stubs-8.json', Object.keys(out8).length, 'units');
