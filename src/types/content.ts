export type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  tags?: string[];
  /** Okuma parçası (İngilizce); ana fikir / detay soruları için. */
  readingPassage?: string;
  readingPassageTitle?: string;
  /** Opsiyonel görsel (URL); yoksa gösterilmez. */
  imageUrl?: string;
  imageAltTr?: string;
  /** LGS tipi görsel soru: sahne metinle (resim dosyası yok). */
  sceneDescriptionTr?: string;
  sceneEmoji?: string;
  /** Doğru şıkkın kısa gerekçesi (Türkçe). */
  explanationTr?: string;
  /**
   * Her seçenek indeksi için yanlışsa neden yanlış (doğru indeks için null veya boş).
   * Cevap sonrası hem doğruyu hem seçilen yanlışı açıklamak için.
   */
  wrongExplanationTr?: (string | null)[];
};

export type VocabItem = {
  word: string;
  meaning: string;
  example?: string;
};

export type ListeningBlock = {
  title: string;
  transcript: string;
  /** İsteğe bağlı: MEB uyumlu kayıt veya öğretmen sesi; yoksa tarayıcı İngilizce sesli okuma kullanılır. */
  audioUrl?: string;
  questions: QuizQuestion[];
};

export type RoleplayScenario = {
  title: string;
  contextTr: string;
  roleA: string;
  roleB: string;
  usefulPhrases: string[];
  timeLimitSec?: number;
};

export type GrammarNoteSection = {
  title: string;
  body: string;
  bullets?: string[];
};

/** MEB TYMM İngilizce 8 — ünite temaları (öğretim programı çerçevesi). */
export type MebThemeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Unit = {
  slug: string;
  title: string;
  titleTr: string;
  summary: string;
  stub?: boolean;
  /** Resmi çerçeve teması (TYMM THEME 1–8). */
  mebTheme?: MebThemeId;
  /** Örn. THEME 7: LIFE IN NATURE & GLOBAL PROBLEMS */
  mebThemeTitle?: string;
  grammarTopics?: string[];
  outcomesTr?: string[];
  grammarNotes?: GrammarNoteSection[];
  vocabulary?: VocabItem[];
  grammarQuizzes?: QuizQuestion[];
  vocabQuizzes?: QuizQuestion[];
  examQuestions?: QuizQuestion[];
  listening?: ListeningBlock;
  roleplayScenarios?: RoleplayScenario[];
};

export type GradeFile = {
  grade: number;
  title: string;
  description: string;
  units: Unit[];
};

export type LgsWord = {
  word: string;
  type: string;
  meaningTr: string;
  example?: string;
};

export type OfficialLink = {
  title: string;
  url: string;
  descriptionTr: string;
};
