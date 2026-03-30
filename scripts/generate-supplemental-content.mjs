/**
 * content/pools/weekly-extra-quiz.json ve hangman-extra-words.json üretir.
 * Çalıştır: node scripts/generate-supplemental-content.mjs
 */
import { writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outQuiz = join(root, 'content/pools/weekly-extra-quiz.json');
const outHang = join(root, 'content/pools/hangman-extra-words.json');

function q(question, options, correct, explanationTr) {
  return {
    question,
    options,
    correct,
    explanationTr,
    tags: ['weekly_extra'],
  };
}

/** Satır: soru|şık1|şık2|şık3|şık4|doğruİndeks|açıklamaTr */
function parseLines(block) {
  const out = [];
  for (const line of block.trim().split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const parts = line.split('|');
    if (parts.length < 7) continue;
    const [question, a, b, c, d, ci, ...exRest] = parts;
    out.push(q(question.trim(), [a, b, c, d].map((s) => s.trim()), Number(ci), exRest.join('|').trim()));
  }
  return out;
}

const G6 = `
She _______ breakfast at seven.|eats|eat|eating|is eat|0|Present Simple üçüncü tekil.
They _______ football after school.|play|plays|playing|is play|0|Çoğul özne + V1.
He _______ not like carrots.|do|does|is|are|1|does not like.
It _______ raining now.|is|are|was|be|0|It is raining.
We _______ watching a film.|is|are|am|be|1|We are watching.
I _______ from Turkey.|am|is|are|be|0|I am.
You _______ very kind.|is|are|am|be|1|You are.
The children _______ tired.|is|are|am|be|1|Çoğul → are.
There _______ a problem.|is|are|be|have|0|There is.
There _______ two doors.|is|are|be|have|1|There are.
______ there any milk?|Is|Are|Do|Does|0|Is there + sayılamayan.
How _______ students are there?|many|much|long|often|0|How many + sayılabilen.
How _______ water do you need?|many|much|long|often|1|How much.
I have _______ friends.|much|many|a little|a few|3|sayılabilen → a few.
I need _______ advice.|a few|a little|many|much|1|advice sayılamaz → a little.
This bag is _______ than that one.|heavy|heavier|heaviest|more heavy|1|karşılaştırma -er.
She is the _______ student.|tall|taller|tallest|more tall|2|the tallest.
He runs _______ than me.|fast|faster|fastest|more fast|1|faster than.
I _______ to school yesterday.|walk|walked|walking|have walked|1|Past Simple.
She _______ her leg last week.|hurt|hurts|hurting|is hurting|0|hurt/hurt.
We _______ a great time.|have|had|having|has|1|had a great time.
Did you _______ your homework?|finish|finished|finishing|finishes|0|Did + V1.
______ you see the email?|Did|Do|Have|Are|0|Did you see.
I _______ not go to the party.|do|did|does|have|1|did not.
They were _______ when I arrived.|happy|happily|happiness|more happy|0|were + sıfat.
While I _______, the phone rang.|cook|cooked|was cooking|am cooking|2|Past Continuous.
I have _______ this book before.|read|reads|reading|have read|3|Present Perfect.
She has _______ lived here.|never|ever|yet|already|0|never.
Have you _______ breakfast?|eat|ate|eaten|eating|2|Have you eaten.
I _______ English for two years.|study|studied|have studied|am studying|2|for two years.
By next week, I _______ the project.|finish|will finish|finished|finishes|1|Future.
If it rains, we _______ inside.|stay|stayed|will stay|staying|2|1st conditional.
You _______ wear a helmet.|must|must not|can|may|0|must = zorunlu.
You _______ eat in the lab.|must|must not|should|can|1|yasak → must not.
______ I borrow your pen?|May|Must|Should|Have|0|May I borrow.
Birds _______ fly.|can|must|should|have|0|ability.
Could you _______ me the salt?|pass|passing|to pass|passed|0|Could you + V1.
Would you like _______ tea?|some|any|many|much|0|teklif → some.
Let's _______ to the park.|go|going|to go|went|0|Let's + V1.
Why _______ you late?|are|is|do|does|0|Why are you.
______ bag is this?|Who|Whose|Whom|Which|1|Whose bag.
______ do you usually get up?|What time|How long|How often|How much|0|What time.
The cat is _______ the table.|under|on|at|to|0|under the table.
The picture is _______ the wall.|in|on|at|by|1|on the wall.
We travel _______ train.|by|on|in|with|0|by train.
See you _______ the morning.|in|on|at|by|0|in the morning.
______ Monday, I have maths.|In|On|At|By|1|On Monday.
I was born _______ 2011.|in|on|at|by|0|in + yıl.
Choose the correct spelling.|beautiful|beautifull|beutiful|beautyful|0|beautiful.
Which is a month?|Monday|March|Morning|Minute|1|March.
Which is a job?|kitchen|teacher|breakfast|window|1|teacher.
'Cheap' means not _______.|big|expensive|small|heavy|1|cheap ↔ expensive.
'Start' is similar to _______.|finish|begin|stop|close|1|start ≈ begin.
The weather is _______ today.|nice|nicely|badly|worse|0|is + sıfat.
My shoes are _______ the bed.|under|on|in|at|0|under the bed.
Turn _______ at the corner.|left|the left|to left|on left|0|Turn left.
Excuse _______, where is the bank?|me|I|my|mine|0|Excuse me.
______ me to call you later.|Remember|Remind|Say|Tell|1|Remind me to.
Don't forget _______ your ticket.|bring|to bring|bringing|brought|1|forget to + V1.
I enjoy _______ to music.|listen|listening|to listen|listens|1|enjoy + -ing.
She is good _______ maths.|in|at|on|for|1|good at.
We're proud _______ our school.|of|for|with|about|0|proud of.
It's _______ to help people.|kind|kindly|kindness|kinder|0|It's + sıfat.
There isn't _______ sugar.|some|any|many|much|1|isn't any.
I'd like _______ apple juice.|an|a|some|any|2|some juice.
How _______ does the lesson last?|long|much|many|often|0|How long.
______ students are in your class?|How many|How much|How long|How often|0|How many.
He speaks English _______.|good|well|better|best|1|speak well (zarf).
She runs very _______.|quick|quickly|quickness|quicker|1|runs quickly.
The exam was _______ difficult.|very|too|enough|such|0|very + sıfat.
I'm _______ tired to walk.|so|too|very|enough|1|too tired to.
She has _______ hair than her sister.|long|longer|longest|more long|1|longer than.
This is the _______ day of my life.|happy|happier|happiest|most happy|2|the happiest.
______ you help me carry this?|Can|Must|Should|Have|0|Can you help.
You _______ be joking!|must|can't|should|may|1|can't believe (tahmin).
______ you like to join us?|Would|Do|Are|Will|0|Would you like.
I _______ playing football now.|like|likes|am liking|liked|0|like + -ing (genel).
______ does your father do?|What|Who|Where|How|0|What do you do? iş.
My birthday is _______ May.|in|on|at|by|0|in May.
We meet _______ Fridays.|in|on|at|by|1|on Fridays.
The bus leaves _______ five past eight.|at|on|in|by|0|at + saat.
I'm _______ in science.|interesting|interested|interest|interests|1|interested in.
She is afraid _______ dogs.|of|from|for|about|0|afraid of.
Let's _______ a pizza.|order|ordering|to order|ordered|0|Let's + V1.
______ about going to the cinema?|How|What|When|Why|0|How about…
I _______ up at six every day.|get|gets|getting|got|0|Present Simple.
He _______ his teeth every morning.|brush|brushes|brushing|brushed|1|He + brushes.
They _______ live here anymore.|don't|doesn't|isn't|aren't|0|don't live anymore.
______ you know the answer?|Do|Does|Are|Is|0|Do you know.
The children _______ playing outside.|is|are|am|be|1|children are.
Each student _______ a notebook.|have|has|having|haves|1|Each + tekil fiil.
Every day _______ a new chance.|is|are|be|were|0|Every day is.
`;

const G7 = `
She _______ in London since 2020.|lives|lived|has lived|is living|2|since → Present Perfect.
I _______ my phone. I can't find it.|lose|lost|have lost|am losing|2|have lost.
______ you ever _______ to Rome?|Have / been|Did / go|Are / going|Do / go|0|Have you been.
By the time we arrived, the film _______.|starts|started|had started|was starting|2|Past Perfect.
While she _______ dinner, the lights went out.|cooked|was cooking|cooks|is cooking|1|While + Past Cont.
The bridge _______ in 1999.|built|was built|is built|builds|1|was built passive.
English _______ in many countries.|speaks|is spoken|spoke|speaking|1|is spoken.
The homework must _______ tomorrow.|finish|finishes|be finished|finished|2|must be finished.
If I _______ you, I would rest.|am|was|were|had been|2|If I were you.
I wish I _______ speak German.|can|could|will|should|1|wish + could.
You'd better _______ now.|leave|to leave|leaving|left|0|had better + V1.
It's time we _______ home.|go|went|gone|going|1|It's time + past.
I'd rather _______ at home.|stay|to stay|staying|stayed|0|rather + V1.
The room was _______ dark _______ I couldn't see.|so / that|such / that|too / to|enough / to|0|so… that.
He is old _______ drive.|so|such|enough|too|3|too… to.
______ interesting book!|What|What an|How|Such|1|What a/an.
Neither answer _______ correct.|is|are|were|be|0|Neither + tekil.
Both answers _______ wrong.|is|are|was|were|1|Both + çoğul.
The news _______ shocking.|is|are|were|be|0|news tekil.
The police _______ here.|is|are|was|were|1|police çoğul.
She suggested _______ a taxi.|take|taking|to take|took|1|suggest + -ing.
I look forward to _______ you.|see|seeing|saw|seen|1|to + -ing.
He apologized for _______ late.|be|being|been|to be|1|for + -ing.
Although it was cold, _______.|but we went|we went|we go|went we|1|Although without but.
Unless you study, you _______.|fail|will fail|failed|failing|1|Unless… will.
I used to _______ cartoons.|watch|watching|watched|watches|0|used to + V1.
I'm used to _______ early.|get up|getting up|got up|gets up|1|be used to + -ing.
The letter _______ yesterday.|sends|sent|was sent|is sending|2|was sent.
Someone _______ my umbrella.|takes|took|has taken|taking|2|has taken.
This time next week I _______ on holiday.|sit|will sit|will be sitting|sat|2|Future Continuous.
She _______ her leg while she was skiing.|breaks|broke|has broken|was breaking|1|Past while Past Cont.
Hardly _______ sat down when the phone rang.|I had|had I|I have|have I|1|Hardly had I…
Not only _______ late, but he forgot the book.|he was|was he|he is|is he|1|Not only was he…
______ you mind waiting?|Would|Could|Should|Do|0|Would you mind.
I'd appreciate it if you _______ quiet.|are|were|will be|would be|1|if + past.
It's important that he _______ there.|is|be|will be|being|1|subjunctive be.
The more you read, _______ you learn.|much|more|the more|most|2|the more… the more.
She is _______ intelligent _______ kind.|both / and|either / or|neither / nor|not only / but also|3|not only… but also.
Neither Tom nor his parents _______ ready.|is|are|was|were|1|nor + plural nearest.
Either the teacher or the students _______ wrong.|is|are|was|were|1|students plural.
The number of errors _______ small.|is|are|were|be|0|the number of → is.
A number of problems _______ reported.|was|were|is|be|1|a number of → were.
Despite _______ tired, she continued.|feel|feeling|felt|to feel|1|Despite + -ing.
I prefer tea _______ coffee.|than|to|over|from|1|prefer X to Y.
She is keen _______ learning English.|in|on|at|for|1|keen on.
We're planning _______ Izmir next month.|visit|to visit|visiting|visited|1|plan to.
He stopped _______ because he was tired.|work|working|to work|worked|1|stop + -ing.
`;

const G8 = `
I _______ working here for five years by June.|will have been|have been|am|was|0|Future Perfect Cont.
The report _______ by Friday.|must finish|must be finished|must finishing|must finished|1|passive modal.
She denied _______ the letter.|open|opening|to open|opened|1|deny + -ing.
He is said _______ a millionaire.|be|to be|being|been|1|said to be.
It is believed that the story _______ true.|is|was|were|be|0|reporting.
Had I known, I _______ helped.|will|would|would have|had|2|third mixed.
No sooner _______ left _______ it started.|had I / than|I had / when|did I / than|I have / when|0|No sooner had I… than.
So loudly _______ that everyone turned.|he spoke|did he speak|he speaks|spoke he|1|inversion.
Under no circumstances _______ smoke here.|you must|must you|you should|should you|1|inversion.
Little _______ that she had won.|she knew|did she know|she knows|knew she|1|Little did she know.
Not until yesterday _______ the truth.|I knew|did I know|I know|knew I|1|Not until… did I.
The committee _______ divided on the issue.|is|are|were|be|1|collective plural verb.
The data _______ analysed carefully.|was|were|is|are|1|data plural in science.
The phenomenon _______ studied for years.|has been|have been|is|are|0|tekil phenomenon.
He insisted on _______ immediately.|pay|paying|to pay|paid|1|insist on + -ing.
I'd sooner _______ home than argue.|go|to go|going|went|0|sooner + V1.
Were I you, I _______ accept.|will|would|would have|had|1|Were I you.
______ had the speech ended _______ applause began.|No sooner / than|Hardly / when|Scarcely / than|Not only / but|1|Hardly… when.
Such _______ noise that we couldn't sleep.|was|was there|there was|there were|2|Such + there was.
So _______ was the storm that flights stopped.|severe|severely|severity|severer|0|So + adjective.
The proposal _______ rejected.|was|were|is|are|0|proposal passive.
Little progress _______ made.|has|have|is|are|1|progress uncount → has.
He _______ rather not discuss it.|would|had|could|should|0|would rather not.
It's high time we _______ action.|take|took|taken|taking|1|high time + past.
I'd rather you _______ not smoke here.|do|did|don't|doesn't|1|rather you + past.
The building _______ demolished next year.|will|will be|is|was|1|will be demolished.
She _______ have left her keys at home.|must|might|must|should|1|might have (tahmin).
You _______ have told me earlier!|could|should|must|may|1|should have.
The project _______ have been finished by now.|should|must|might|can|0|should have been.
Rarely _______ such honesty.|I see|do I see|I saw|saw I|1|Rarely do I…
Only after reading _______ I understand.|did|I did|I do|do I|0|Only after… did I.
Not only _______ late, but he also lied.|was he|he was|is he|he is|0|Not only was he…
The findings _______ published in May.|were|was|are|is|0|findings plural.
The research _______ ongoing.|is|are|were|be|0|research often singular.
He _______ to have been ill.|claims|is claimed|claimed|claiming|0|claims to have.
The report is worth _______.|read|reading|to read|reads|1|worth + -ing.
Little _______ known about the cause.|is|it is|is it|does|0|Little is known.
Hardly _______ the door opened.|had I touched|I had touched|did I touch|I touched|0|Hardly had I…
`;

const G7_MORE = `
She _______ here for years before she moved to Izmir.|had lived|has lived|lived|lives|0|Past Perfect önce, sonra Past.
I _______ the film if I had known it was boring.|wouldn't watch|won't watch|didn't watch|haven't watched|0|third conditional.
The car _______ repaired by a mechanic.|is|was|has been|is being|2|has been repaired.
You _______ see a doctor.|ought|ought to|should to|must to|1|ought to.
It's no use _______ about it.|complain|complaining|to complain|complained|1|no use + -ing.
She _______ me that she was busy.|told|said|spoke|talked|0|tell + kişi + that.
He said he _______ help us.|will|would|can|could|1|reported speech would.
By 2025, robots _______ more common.|will become|will have become|became|become|0|simple future prediction.
The more you practise, _______ you get.|confident|more confident|the more confident|most confident|2|the more confident.
Neither the teacher nor the students _______ ready.|was|were|is|are|1|nor + plural.
I’d prefer _______ at home tonight.|stay|to stay|staying|stayed|1|prefer to.
She accused him of _______ her idea.|steal|stealing|to steal|stole|1|accuse of + -ing.
The project _______ on time if we work together.|will finish|will be finished|finishes|is finishing|1|passive future.
I _______ rather you didn’t smoke here.|would|had|could|should|0|would rather you + past.
Despite _______ hard, he failed.|try|trying|to try|tried|1|Despite + -ing.
As soon as I _______, I’ll call you.|arrive|will arrive|arrived|am arriving|0|as soon as + Present.
Until you _______ sorry, I won’t talk.|say|will say|said|saying|0|until + Present.
This is the _______ interesting book I’ve read.|more|most|much|very|1|the most interesting.
She is _______ taller than her brother.|much|many|more|most|0|much taller.
I’m looking forward to _______ you.|see|seeing|saw|seen|1|to + -ing.
He’s capable _______ solving it.|of|for|in|at|0|capable of.
`;

const G8_MORE = `
The report suggests _______ the budget.|increase|increasing|to increase|increased|1|suggest + -ing.
She _______ have stolen the money — I don’t believe it.|must|can’t|should|might|1|can’t have (imkânsız tahmin).
You _______ have warned me!|could|should|must|may|1|should have warned.
The evidence _______ carefully examined.|has|have|is|are|1|evidence + has been.
Were it not for her help, we _______.|fail|would fail|would have failed|failed|2|Were it not… would have.
Scarcely _______ spoken _______ the alarm rang.|had I / when|I had / than|did I / when|I spoke / than|0|Scarcely had I… when.
At no time _______ the rules.|we broke|did we break|we did break|broke we|1|inversion.
Only with practice _______ improve.|you can|can you|you will|will you|1|Only with… can you.
The results _______ misleading.|may be|maybe|may|are maybe|0|may be + sıfat.
The media _______ the story widely.|cover|covers|have covered|has covered|2|Present Perfect emphasis.
He _______ to have resigned.|is said|said|says|is saying|0|is said to have.
The contract _______ signed by both parties.|must|must be|must to be|must be being|1|must be signed.
Little _______ that it would rain.|did we expect|we expected|we did expect|expected we|0|Little did we expect.
She _______ rather die than give up.|would|had|could|should|0|would rather.
It’s essential that he _______ on time.|be|is|will be|being|0|subjunctive (AmE/BrE).
The data _______ consistent with theory.|is|are|were|be|0|data singular in formal writing.
The criteria _______ updated.|was|were|is|are|1|criteria plural.
The phenomenon _______ rare.|is|are|was|were|0|phenomenon singular.
He _______ no intention of leaving.|has|have|is having|has had|0|has no intention.
The proposal _______ rejected.|was|were|is|are|0|proposal passive.
`;

function buildHangman() {
  const g6 = `apple,chair,table,house,school,teacher,student,english,lesson,library,
morning,evening,weekend,holiday,weather,sunny,rainy,cloudy,winter,summer,
spring,autumn,animal,horse,monkey,parrot,tiger,forest,river,bridge,
street,corner,market,station,hospital,hotel,police,doctor,nurse,family,
friend,brother,sister,cousin,parent,child,basketball,football,tennis,
music,colour,yellow,purple,orange,banana,orange,bread,butter,cheese,
chicken,water,juice,healthy,strong,tired,angry,happy,sorry,wrong,
right,answer,question,number,letter,second,minute,hour,today,tomorrow,
yesterday,clock,calendar,subject,science,art,music,class,exam,grade,
homework,notebook,pencil,rubber,eraser,window,door,floor,garden,kitchen,
bedroom,bathroom,shirt,trousers,shoes,socks,hobby,travel,visit,country,
city,village,island,beach,mountain,castle,museum,church,queue,traffic,
light,signal,zebra,crossing,passenger,station,ticket,platform,airport,
flight,luggage,passport`.split(/[\s,]+/).filter(Boolean);

  const g7 = `adventure,volunteer,protect,species,endangered,habitat,fence,guide,
wildlife,nature,reserve,climate,compare,prefer,instead,although,however,
although,despite,unless,although,while,during,between,among,through,
towards,forward,backward,borrow,lend,return,choose,decision,perhaps,
probably,certainly,definitely,perhaps,suggest,explain,describe,reason,
opinion,agree,disagree,argue,conversation,interrupt,translate,meaning,
dictionary,paragraph,headline,article,channel,viewer,episode,series,
documentary,subtitle,remote,viewer,character,plot,scene,audience,
director,actor,actress,stage,award,competition,medal,tournament,referee,
teamwork,training,injury,score,result,defeat,victory,celebrate,tradition,
custom,decorate,invitation,guest,neighbour,community,population,public,
government,service,building,entrance,exit,elevator,escalator,underground,
directions`.split(/[\s,]+/).filter(Boolean);

  const g8 = `friendship,relationship,trust,honesty,respect,courage,justice,freedom,
equality,rights,duty,society,culture,global,climate,renewable,pollution,
resource,consumer,waste,recycle,energy,earthquake,flood,tornado,
volcano,gravity,pressure,experiment,observe,conclusion,technology,
device,software,download,upload,password,message,communication,signal,
network,device,screen,keyboard,virtual,reality,debate,negotiate,
compromise,resolve,conflict,peace,treaty,refugee,immigrant,
citizenship,parliament,election,democracy,dictatorship,revolution,
heritage,monument,architect,structure,design,engineer,concrete,
foundation,skyscraper,bridge,tunnel,highway,transport,vehicle,engine,
brake,accelerate,passenger,schedule,departure,arrival,destination,
journey, luggage, delay, cancel, reserve, budget, expense, income, profit,
charity, donate, volunteer, campaign, influence, persuade, evidence,
fact, opinion, bias, source, reliable, accurate, data, analyse, survey,
hypothesis, theory, method, result, variable`.split(/[\s,]+/).filter(Boolean);

  const clean = (arr) =>
    [...new Set(arr.map((w) => w.toLowerCase().replace(/[^a-z]/g, '')))].filter((w) => w.length >= 3 && w.length <= 14);

  return {
    '6': clean(g6),
    '7': clean(g7),
    '8': clean(g8),
  };
}

function main() {
  const quiz = {
    '6': parseLines(G6),
    '7': [...parseLines(G7), ...parseLines(G7_MORE)],
    '8': [...parseLines(G8), ...parseLines(G8_MORE)],
  };
  const hang = buildHangman();

  writeFileSync(outQuiz, JSON.stringify(quiz, null, 2), 'utf8');
  writeFileSync(outHang, JSON.stringify(hang, null, 2), 'utf8');

  console.log(
    'weekly-extra-quiz:',
    quiz['6'].length,
    quiz['7'].length,
    quiz['8'].length,
    'questions',
  );
  console.log('hangman-extra-words:', hang['6'].length, hang['7'].length, hang['8'].length, 'words');
}

main();
