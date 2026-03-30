import type {
  GradeFile,
  QuizQuestion,
  Unit,
  VocabItem,
  ListeningBlock,
  RoleplayScenario,
} from "../types/content";
import grade6 from "../../content/grades/6.json";
import grade7 from "../../content/grades/7.json";
import grade8 from "../../content/grades/8.json";
import grade6Pools from "../../content/pools/grade6-pools.json";
import grade7Pools from "../../content/pools/grade7-pools.json";
import grade8Pools from "../../content/pools/grade8-pools.json";
import stubs6 from "../../content/pools/stubs-6.json";
import stubs7 from "../../content/pools/stubs-7.json";
import stubs8 from "../../content/pools/stubs-8.json";
import lgsReviewPools from "../../content/pools/lgs-review-pools.json";
import weeklyExtraQuiz from "../../content/pools/weekly-extra-quiz.json";
import hangmanExtraWords from "../../content/pools/hangman-extra-words.json";
import hangmanByUnit from "../../content/pools/hangman-by-unit.json";

const grades: Record<string, GradeFile> = {
  "6": grade6 as GradeFile,
  "7": grade7 as GradeFile,
  "8": grade8 as GradeFile,
};

type UnitPool = {
  grammarNotes?: Unit["grammarNotes"];
  grammarQuizzesExtra?: QuizQuestion[];
  vocabularyExtra?: VocabItem[];
  vocabQuizzes?: QuizQuestion[];
  examQuestions?: QuizQuestion[];
  outcomesTr?: string[];
  grammarTopics?: string[];
  mebTheme?: Unit["mebTheme"];
  mebThemeTitle?: Unit["mebThemeTitle"];
  /** Stub ünite özetini müfredat odaklı metinle değiştirir. */
  summaryOverride?: string;
  /** Ünitede dinleme yoksa tam blok; varsa yalnızca listeningQuestionsExtra kullanılır. */
  listening?: ListeningBlock;
  listeningQuestionsExtra?: QuizQuestion[];
  roleplayScenarios?: RoleplayScenario[];
};

function poolHasContent(extra: UnitPool): boolean {
  const g = extra.grammarQuizzesExtra?.length ?? 0;
  const v = extra.vocabQuizzes?.length ?? 0;
  const e = extra.examQuestions?.length ?? 0;
  const notes = extra.grammarNotes?.length ?? 0;
  if (extra.listening) return true;
  if (notes > 0 && g + v >= 4) return true;
  return g + v + e >= 12;
}

const poolByGrade: Record<string, Record<string, UnitPool>> = {
  "6": { ...(grade6Pools as Record<string, UnitPool>), ...(stubs6 as Record<string, UnitPool>) },
  "7": { ...(grade7Pools as Record<string, UnitPool>), ...(stubs7 as Record<string, UnitPool>) },
  "8": { ...(grade8Pools as Record<string, UnitPool>), ...(stubs8 as Record<string, UnitPool>) },
};

function mergeListening(unit: Unit, extra: UnitPool): ListeningBlock | undefined {
  const base = unit.listening;
  const qx = extra.listeningQuestionsExtra ?? [];
  if (base && qx.length) {
    return { ...base, questions: [...base.questions, ...qx] };
  }
  if (base) return base;
  return extra.listening;
}

function mergeUnitPools(grade: string, unit: Unit): Unit {
  const extra = poolByGrade[grade]?.[unit.slug];
  if (!extra) return unit;
  const merged: Unit = {
    ...unit,
    summary: extra.summaryOverride ?? unit.summary,
    outcomesTr: extra.outcomesTr ?? unit.outcomesTr,
    grammarTopics: extra.grammarTopics ?? unit.grammarTopics,
    mebTheme: extra.mebTheme ?? unit.mebTheme,
    mebThemeTitle: extra.mebThemeTitle ?? unit.mebThemeTitle,
    grammarNotes: extra.grammarNotes ?? unit.grammarNotes,
    grammarQuizzes: [...(unit.grammarQuizzes ?? []), ...(extra.grammarQuizzesExtra ?? [])],
    vocabulary: [...(unit.vocabulary ?? []), ...(extra.vocabularyExtra ?? [])],
    vocabQuizzes: [...(unit.vocabQuizzes ?? []), ...(extra.vocabQuizzes ?? [])],
    examQuestions: [...(unit.examQuestions ?? []), ...(extra.examQuestions ?? [])],
    listening: mergeListening(unit, extra),
    roleplayScenarios: [...(unit.roleplayScenarios ?? []), ...(extra.roleplayScenarios ?? [])],
  };
  if (unit.stub && poolHasContent(extra)) {
    return { ...merged, stub: false };
  }
  return merged;
}

function sortUnitsByMebTheme<T extends { mebTheme?: number; slug: string }>(units: T[]): T[] {
  return [...units].sort((a, b) => {
    const ta = a.mebTheme ?? 99;
    const tb = b.mebTheme ?? 99;
    if (ta !== tb) return ta - tb;
    return a.slug.localeCompare(b.slug);
  });
}

export function getGrade(grade: string): GradeFile | undefined {
  const g = grades[grade];
  if (!g) return undefined;
  const units = sortUnitsByMebTheme(g.units).map((u) => mergeUnitPools(grade, u));
  return { ...g, units };
}

export function getUnit(grade: string, unitSlug: string): Unit | undefined {
  const g = grades[grade];
  const raw = g?.units.find((u) => u.slug === unitSlug);
  if (!raw) return undefined;
  return mergeUnitPools(grade, raw);
}

export function getAllGradePaths() {
  return Object.keys(grades).map((grade) => ({ params: { grade } }));
}

export function getAllUnitPaths() {
  const paths: { params: { grade: string; unit: string } }[] = [];
  for (const [grade, data] of Object.entries(grades)) {
    for (const u of data.units) {
      paths.push({ params: { grade, unit: u.slug } });
    }
  }
  return paths;
}

function dedupeQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const seen = new Set<string>();
  const out: QuizQuestion[] = [];
  for (const q of list) {
    const k = q.question.trim();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(q);
  }
  return out;
}

/** Tüm ünitelerden (stub temizlenmiş havuzlar dahil) gramer + kelime + LGS tipi parça soruları + ek LGS havuzu. */
export function getFullReviewQuestionPool(grade: string): QuizQuestion[] {
  const g = grades[grade];
  if (!g) return [];
  const all: QuizQuestion[] = [];
  for (const u of g.units) {
    const merged = mergeUnitPools(grade, u);
    if (merged.stub) continue;
    all.push(...(merged.grammarQuizzes ?? []));
    all.push(...(merged.vocabQuizzes ?? []));
    all.push(...(merged.examQuestions ?? []));
  }
  const extra = (lgsReviewPools as Record<string, QuizQuestion[]>)[grade] ?? [];
  all.push(...extra);
  const weekly = (weeklyExtraQuiz as Record<string, QuizQuestion[]>)[grade] ?? [];
  all.push(...weekly);
  return dedupeQuestions(all);
}

/** Eski API — rastgele alt küme (ör. önizleme). */
export function collectReviewQuestions(grade: string, limit = 15): QuizQuestion[] {
  const pool = getFullReviewQuestionPool(grade);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(limit, shuffled.length));
}

/** 10 dk’lık deneme sınavı — tüm ünite havuzları + LGS ek paketi (tekrar testi ile aynı kaynak). */
export function getDenemeQuestionPool(grade: string): QuizQuestion[] {
  return getFullReviewQuestionPool(grade);
}

export function getVocabPairsForGrade(grade: string): { word: string; meaning: string }[] {
  const g = grades[grade];
  if (!g) return [];
  const pairs: { word: string; meaning: string }[] = [];
  for (const u of g.units) {
    const merged = mergeUnitPools(grade, u);
    if (merged.stub) continue;
    for (const v of merged.vocabulary ?? []) {
      pairs.push({ word: v.word, meaning: v.meaning });
    }
  }
  return pairs;
}

export function getAllVocabPairs(): { word: string; meaning: string }[] {
  return ["6", "7", "8"].flatMap((g) => getVocabPairsForGrade(g));
}

export function getVocabularyWordsForGames(grade?: string): string[] {
  const words: string[] = [];
  const list = grade ? [grades[grade]].filter(Boolean) : Object.values(grades);
  const hangExtra = hangmanExtraWords as Record<string, string[]>;
  for (const g of list) {
    if (!g) continue;
    const gKey = String(g.grade);
    for (const u of g.units) {
      const merged = mergeUnitPools(gKey, u);
      if (merged.stub) continue;
      words.push(...getVocabularyWordsForUnit(gKey, u.slug));
    }
    const hx = hangExtra[gKey] ?? [];
    for (const w of hx) {
      const t = w.replace(/\s.*/, "").trim();
      if (/^[a-zA-Z]+$/.test(t)) words.push(t);
    }
  }
  return [...new Set(words)].filter((w) => w.length >= 3 && w.length <= 16);
}

export function getVocabularyWordsForUnit(grade: string, unitSlug: string): string[] {
  const u = getUnit(grade, unitSlug);
  const byUnit = hangmanByUnit as Record<string, Record<string, string[]>>;
  const fromVocab = u?.vocabulary
    ? u.vocabulary
        .map((v) => v.word.replace(/\s.*/, "").trim())
        .filter((w) => /^[a-zA-Z]+$/.test(w) && w.length >= 3 && w.length <= 16)
    : [];
  const extra = byUnit[grade]?.[unitSlug] ?? [];
  const fromExtra = extra
    .map((w) => w.replace(/\s.*/, "").trim())
    .filter((w) => /^[a-zA-Z]+$/.test(w) && w.length >= 3 && w.length <= 16);
  return [...new Set([...fromVocab, ...fromExtra])];
}

export type UnitWordPools = Record<string, Record<string, string[]>>;

export type VocabPair = { word: string; meaning: string };

export function getUnitVocabPairMap(): Record<string, Record<string, VocabPair[]>> {
  const out: Record<string, Record<string, VocabPair[]>> = {};
  for (const [grade, data] of Object.entries(grades)) {
    out[grade] = {};
    for (const u of data.units) {
      const merged = mergeUnitPools(grade, u);
      if (merged.stub) continue;
      out[grade][u.slug] = (merged.vocabulary ?? []).map((v) => ({ word: v.word, meaning: v.meaning }));
    }
  }
  return out;
}

export function getUnitWordPools(): UnitWordPools {
  const out: UnitWordPools = {};
  for (const [grade, data] of Object.entries(grades)) {
    out[grade] = {};
    for (const u of data.units) {
      const merged = mergeUnitPools(grade, u);
      if (merged.stub) continue;
      const words = getVocabularyWordsForUnit(grade, u.slug);
      if (words.length) out[grade][u.slug] = words;
    }
  }
  return out;
}

/** Tek sınıf için ünite → kelime (adam asmaca); stub havuzları birleşik üniteyle gelir. */
export function getUnitWordPoolsForGrade(grade: string): Record<string, string[]> {
  const all = getUnitWordPools();
  return all[grade] ?? {};
}

export function getUnitTitlesForGrade(grade: string): Record<string, string> {
  const g = getGrade(grade);
  if (!g) return {};
  const out: Record<string, string> = {};
  for (const u of g.units) {
    if (!u.stub) out[u.slug] = u.title;
  }
  return out;
}
