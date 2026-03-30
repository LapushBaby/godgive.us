/**
 * Builds content/pools/hangman-by-unit.json — extra words per unit so adam asmaca
 * has at least 30 unique words per unit (with merged grade + pool vocabulary).
 * Run: node scripts/build-hangman-by-unit.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function load(p) {
  return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
}

function wordsFromVocab(arr) {
  if (!arr) return [];
  const out = [];
  for (const v of arr) {
    const w = String(v.word).replace(/\s.*/, '').trim();
    if (/^[a-zA-Z]+$/.test(w) && w.length >= 3 && w.length <= 16) out.push(w);
  }
  return [...new Set(out)];
}

function poolHasContent(extra) {
  const g = extra.grammarQuizzesExtra?.length ?? 0;
  const v = extra.vocabQuizzes?.length ?? 0;
  const e = extra.examQuestions?.length ?? 0;
  const notes = extra.grammarNotes?.length ?? 0;
  if (extra.listening) return true;
  if (notes > 0 && g + v >= 4) return true;
  return g + v + e >= 12;
}

function mergeUnitPools(grade, unit, poolByGrade) {
  const extra = poolByGrade[grade]?.[unit.slug];
  if (!extra) return unit;
  const merged = {
    ...unit,
    vocabulary: [...(unit.vocabulary ?? []), ...(extra.vocabularyExtra ?? [])],
  };
  if (unit.stub && poolHasContent(extra)) return { ...merged, stub: false };
  return merged;
}

function okWord(w) {
  const t = String(w).trim().toLowerCase();
  return /^[a-z]+$/.test(t) && t.length >= 3 && t.length <= 16;
}

/** Large themed pools; script picks until merged count >= 30 per unit */
const POOL = {
  '6': {
    life: 'always usually often never sometimes wake sleep shower dinner lunch clock cousin picnic cycle jogging exercise daily habit evening midnight alarm mirror kitchen bedroom wallet pocket weekday visit relax garden noise calendar mirror dishes napkin yoghurt cereal alarm brush teeth pocket weekday'.split(
      /\s+/
    ),
    'yummy-breakfast': 'butter cheese yoghurt cereal honey jam toast boiled fried scrambled omelette pancake waffle muffin croissant biscuit cracker grape melon cherry pepper tomato cucumber olive lettuce spinach recipe tasty salty bitter sour spicy sweet boiling cookery pepper tomato boiling'.split(
      /\s+/
    ),
    downtown:
      'corner bridge square avenue boulevard pavement sidewalk crossing junction roundabout subway tramway railway platform ticket tourist luggage map compass journey distance nearby straight turning opposite between beside behind beyond towards forward landmark statue fountain bench kiosk bakery butcher pharmacy florist grocer zebra signal'.split(
        /\s+/
      ),
    'weather-emotions':
      'stormy windy foggy frosty mild humid chilly freezing boiling lightning thunder rainbow snowflake puddle forecast temperature degree season climate worried nervous proud shy brave calm noisy lonely bored excited pleased relaxed stressed confused curious jealous grateful careful polite rude selfish kind gentle strict patient cheerful miserable'.split(
        /\s+/
      ),
    'at-the-fair':
      'balloon carousel roller ferris cotton candy popcorn donut pretzel magician clown juggler acrobat parade firework lantern streamer confetti costume mask helmet safety queue crowd stall booth prize trophy medal ribbon badge souvenir camera bounce merry streamer ribbon'.split(
        /\s+/
      ),
    occupations:
      'waiter waitress cashier barber tailor mechanic painter plumber electrician carpenter gardener cleaner reception secretary manager director engineer architect surgeon dentist chemist baker farmer fisher pilot captain sailor soldier officer lawyer judge reporter editor designer musician dancer coach trainer referee scientist inventor journalist'.split(
        /\s+/
      ),
    holidays:
      'passport visa suitcase packing resort cottage cruise airline runway boarding customs postcard sunbathe sunblock sandals shorts swimsuit goggles surfing camping tent backpack hostel booking cancel delay arrival departure itinerary excursion guided scenery waterfall canyon valley harbour voyage abroad native local snorkel'.split(
        /\s+/
      ),
    bookworms:
      'chapter author novel fiction fantasy mystery horror romance biography poetry fable legend myth fairy sequel series volume hardback paperback bookmark bookshelf librarian borrow return renew fine review bestseller classic modern reader plot hero villain ending publisher edition preface index dialogue narrator genre anthology'.split(
        /\s+/
      ),
    'saving-the-planet':
      'recycle reuse reduce organic compost litter landfill emission carbon solar turbine biodiesel drought erosion species habitat jungle reef coral whale dolphin turtle volunteer cleanup campaign petition awareness sustainable renewable biodiversity ecosystem pesticide fertilizer sewage smog wetland meadow organic wildfire glacier'.split(
        /\s+/
      ),
    democracy:
      'ballot vote voter polling mayor council debate speech proposal majority minority rights freedom justice equality law citizen constitution assembly committee parliament senate ministry budget policy reform protest petition campaign candidate opinion survey poll neutral biased objective liberty tolerance respect diversity inclusion dialogue mediation negotiate compromise'.split(
        /\s+/
      ),
  },
  '7': {
    television:
      'episode channel viewer broadcast streaming series season reality sitcom soap subtitle dubbing remote antenna screenplay scriptwriter producer host panel debate rating reviewer spoiler trailer premiere finale binge clip replay montage footage studio microphone headset lighting soundtrack headline documentary cartoon network satellite'.split(
        /\s+/
      ),
    'wild-animals':
      'jaguar leopard cheetah hyena buffalo rhino hippo crocodile alligator vulture eagle falcon hawk owl raven cobra python lizard gecko squirrel beaver otter badger weasel mole hedgehog raccoon skunk deer moose reindeer bison antelope gazelle prairie savannah meadow wetland marsh swamp delta oasis predator prey carnivore herbivore omnivore'.split(
        /\s+/
      ),
    sports:
      'badminton volleyball handball hockey curling bowling archery fencing judo karate wrestling boxing rowing sailing skating skiing snowboard cycling marathon sprint relay hurdle stadium locker whistle offside penalty tournament champion runner coach fitness warmup stretch injury sprain muscle diet protein hydrate medalist fairplay sportsmanship'.split(
        /\s+/
      ),
    biographies:
      'childhood memoir diary journal legacy achievement struggle success failure inspire influence breakthrough milestone honour award nomination speech tribute obituary portrait sculpture monument founder pioneer inventor explorer activist philanthropy charity orphanage scholarship hardship ambition curiosity discipline determination courage wisdom humility generosity perseverance'.split(
        /\s+/
      ),
    'appearance-personality':
      'slim plump curly straight blonde freckle wrinkle dimple beard moustache elegant messy neat stylish casual formal outfit jewellery bracelet necklace earring perfume lipstick mascara sociable outgoing introvert extrovert sensible reliable creative imaginative honest loyal stubborn optimistic pessimistic mature wise'.split(
        /\s+/
      ),
    planets:
      'mercury venus earth mars jupiter saturn uranus neptune pluto asteroid comet meteor orbit revolve rotate gravity crater galaxy nebula telescope astronaut capsule rocket launch satellite probe mission spacecraft oxygen hydrogen helium nitrogen atmosphere lunar eclipse constellation equator latitude longitude hemisphere axis tide phase'.split(
        /\s+/
      ),
    environment:
      'deforest reforest irrigation fertilizer pesticide organic compost landfill recycle emission pollution acid smog ozone greenhouse carbon footprint renewable turbine wetland mangrove conservation sanctuary reserve wildfire drought flood tsunami earthquake volcano lava magma tectonic plate continent glacier iceberg thaw meltdown erosion biodiversity'.split(
        /\s+/
      ),
    'public-buildings-7':
      'courthouse townhall embassy consulate cathedral mosque synagogue chapel monastery convent fortress citadel dungeon gallery archives registry notary customs terminal concourse departure arrival baggage checkpoint escalator elevator turnstile cloakroom auditorium pavilion atrium corridor staircase balcony mezzanine basement penthouse skyscraper rotunda'.split(
        /\s+/
      ),
    dreams:
      'dreamer nightmare daydream vision fantasy imagine illusion symbol metaphor subconscious therapy sleepwalk insomnia pillow blanket lullaby midnight dawn moonlight starlight horizon cloudy rainbow butterfly feather wish desire hope destiny fate omen prophecy myth legend fairytale magic wizard crystal mirror portal journey adventure awaken recall'.split(
        /\s+/
      ),
    celebrations:
      'anniversary ceremony procession carnival parade firework sparkler confetti costume mask masquerade banquet buffet toast speech bride groom bouquet honeymoon christening calendar tradition custom ritual blessing gratitude reunion feast festive merry jolly cheer carol balloon streamer ribbon wrapping gift holiday lantern'.split(
        /\s+/
      ),
  },
  '8': {
    friendship:
      'loyalty betrayal forgive apology trustworthy supportive faithful sincere empathy sympathy compassion gratitude bond closeness distance conflict reconcile mediation respectful tolerant acceptance judgement gossip rumour secret private honest deceive manipulate influence peer classmate roommate sibling acquaintance stranger rival mentor patience'.split(
        /\s+/
      ),
    science:
      'hypothesis variable control measurement precision accuracy microscope petri pipette beaker flask reagent catalyst molecule atom electron proton neutron isotope fusion fission velocity momentum friction inertia circuit voltage current resistor genome mutation cell tissue organ enzyme hormone virus bacteria fungus parasite vaccine antibody'.split(
        /\s+/
      ),
    'public-buildings':
      'courthouse townhall embassy consulate cathedral mosque synagogue chapel monastery convent fortress citadel dungeon gallery archives registry notary customs terminal concourse departure arrival baggage checkpoint escalator elevator turnstile cloakroom auditorium pavilion atrium corridor staircase balcony mezzanine basement penthouse skyscraper rotunda'.split(
        /\s+/
      ),
    'teen-life':
      'smartphone headphones charger download upload hashtag profile follower influencer podcast deadline homework revision semester timetable peer pressure bullying anxiety mood identity independence curfew parttime budget allowance savings debit credit volunteer internship career ambition hobby passion talent creativity motivation discipline balance wellbeing'.split(
        /\s+/
      ),
    'human-rights':
      'dignity equality justice liberty privacy asylum refugee migrant citizen minority discrimination harassment exploit torture censorship activist advocate petition verdict appeal treaty charter clause amendment sanction embargo boycott solidarity empower oppress liberate reform abolish mandate voluntary consent custody juvenile welfare freedom speech assembly petition'.split(
        /\s+/
      ),
    travel:
      'itinerary excursion guided hostel booking cancel delay layover transit visa passport boarding runway turbulence altitude cockpit steward cabin baggage carousel duty currency exchange budget expense souvenir postcard landmark scenery harbour cruise ferry yacht sailboat backpack trekking camping resort suite concierge buffet cuisine luggage platform'.split(
        /\s+/
      ),
    'natural-forces':
      'earthquake aftershock magnitude seismic tsunami hurricane cyclone typhoon tornado lightning thunder hailstorm blizzard avalanche landslide drought wildfire smog flood surge tide current whirlpool vortex crater lava magma tectonic faultline aftermath evacuate shelter warning siren rescue relief donation volunteer rebuild forecast barometer'.split(
        /\s+/
      ),
    communication:
      'signal bandwidth router modem firewall encryption password username spam phishing malware backup cloud server browser attachment newsletter bulletin editorial headline caption hashtag podcast webinar forum feedback comment thread reply forward mute block report verify credible download upload profile network channel'.split(
        /\s+/
      ),
    'values-that-matter':
      'integrity humility generosity gratitude compassion empathy courage resilience wisdom patience discipline moderation mindfulness purpose vision mission principle conscience guilt remorse forgive reconcile harmony unity diversity inclusion equity fairness accountability transparency leadership service sacrifice volunteer mentor legacy heritage tradition honesty loyalty'.split(
        /\s+/
      ),
  },
};

function dedupeList(arr) {
  const seen = new Set();
  const out = [];
  for (const w of arr) {
    const t = w.toLowerCase();
    if (!okWord(t) || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

const finalOut = { 6: {}, 7: {}, 8: {} };

for (const g of ['6', '7', '8']) {
  const gradeFile = load(`content/grades/${g}.json`);
  const pools = { ...load(`content/pools/grade${g}-pools.json`), ...load(`content/pools/stubs-${g}.json`) };
  const poolByGrade = { [g]: pools };

  for (const u of gradeFile.units) {
    const m = mergeUnitPools(g, u, poolByGrade);
    if (m.stub) continue;

    const baseWords = wordsFromVocab(m.vocabulary);
    const base = new Set(baseWords.map((w) => w.toLowerCase()));

    const rawPool = POOL[g][u.slug];
    if (!rawPool) {
      console.error('Missing POOL for', g, u.slug);
      process.exit(1);
    }
    const pool = dedupeList(rawPool);

    const extras = [];
    for (const w of pool) {
      if (base.has(w)) continue;
      extras.push(w);
      const merged = new Set([...base, ...extras]);
      if (merged.size >= 30) break;
    }
    const merged = new Set([...base, ...extras]);
    if (merged.size < 30) {
      console.error('Pool too small for unit', g, u.slug, 'merged', merged.size, 'base', base.size);
      process.exit(1);
    }

    finalOut[g][u.slug] = dedupeList(extras);
  }
}

fs.writeFileSync(path.join(root, 'content/pools/hangman-by-unit.json'), JSON.stringify(finalOut, null, 2) + '\n');
console.log('Wrote content/pools/hangman-by-unit.json');

// Verify
const hb = JSON.parse(fs.readFileSync(path.join(root, 'content/pools/hangman-by-unit.json'), 'utf8'));
for (const g of ['6', '7', '8']) {
  const gradeFile = load(`content/grades/${g}.json`);
  const pools = { ...load(`content/pools/grade${g}-pools.json`), ...load(`content/pools/stubs-${g}.json`) };
  const poolByGrade = { [g]: pools };
  for (const u of gradeFile.units) {
    const m = mergeUnitPools(g, u, poolByGrade);
    if (m.stub) continue;
    const base = new Set(wordsFromVocab(m.vocabulary).map((w) => w.toLowerCase()));
    const ex = (hb[g][u.slug] ?? []).map((w) => w.toLowerCase());
    const all = new Set([...base, ...ex]);
    if (all.size < 30) console.error('VERIFY FAIL', g, u.slug, all.size);
  }
}
console.log('OK: each unit >= 30 unique words when merged.');
