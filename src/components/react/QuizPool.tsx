import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { QuizQuestion } from '../../types/content';
import { hashString, seededShuffle } from '../../lib/seed';
import QuizQuestionStem from './QuizQuestionStem.tsx';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

type Props = {
  pool: QuizQuestion[];
  title: string;
  pickCount?: number;
  emptyMessage?: string;
  /** Verilirse soru seti bu anahtara göre deterministik seçilir (ör. Test 1–40). */
  seedKey?: string;
};

function wrongHint(q: QuizQuestion, optionIndex: number): string | null {
  if (optionIndex === q.correct) return null;
  const w = q.wrongExplanationTr?.[optionIndex];
  if (w && w.trim()) return w;
  return null;
}

export default function QuizPool({
  pool,
  title,
  pickCount = 10,
  emptyMessage = 'Bu bölüm için soru henüz eklenmedi.',
  seedKey,
}: Props) {
  const [round, setRound] = useState(0);
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const questions = useMemo(() => {
    if (!pool.length) return [];
    const n = Math.min(pickCount, pool.length);
    if (seedKey !== undefined) {
      return seededShuffle(pool, hashString(seedKey)).slice(0, n);
    }
    return shuffle(pool).slice(0, n);
  }, [pool, pickCount, round, seedKey]);

  useEffect(() => {
    setIdx(0);
    setChoice(null);
    setRevealed(false);
    setDone(false);
    setScore(0);
  }, [round, pool, seedKey]);

  const q = questions[idx];

  const pickOption = (i: number) => {
    if (revealed) return;
    setChoice(i);
    setRevealed(true);
  };

  const next = useCallback(() => {
    if (!revealed || choice === null || !q) return;
    if (choice === q.correct) setScore((s) => s + 1);
    if (idx + 1 >= questions.length) setDone(true);
    else {
      setIdx((i) => i + 1);
      setChoice(null);
      setRevealed(false);
    }
  }, [revealed, choice, idx, q, questions.length]);

  const newRound = () => {
    setRound((r) => r + 1);
    setIdx(0);
    setChoice(null);
    setRevealed(false);
    setScore(0);
    setDone(false);
  };

  if (!pool.length) {
    return (
      <p className="touch-pad rounded-2xl border border-dashed border-amber-300 bg-amber-50/80 p-6 text-center text-base text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/40 dark:text-amber-100">
        {emptyMessage}
      </p>
    );
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="touch-pad rounded-3xl border-4 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-8 text-center shadow-xl dark:border-emerald-800 dark:from-emerald-950/50 dark:to-teal-950/50"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300" aria-hidden="true">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="mt-2 font-display text-3xl font-black text-emerald-900 dark:text-emerald-100">Tur bitti!</p>
        <p className="mt-2 text-xl font-bold text-emerald-800 dark:text-emerald-200">
          {score} / {questions.length} doğru
        </p>
        <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-300/90">
          {seedKey !== undefined ? 'Aynı testi tekrar etmek veya üstten başka test seçmek için kullanın.' : 'Her yeni turda sorular karışır — tekrar dene!'}
        </p>
        <button
          type="button"
          onClick={newRound}
          className="mt-8 min-h-[52px] w-full max-w-xs rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-3 text-lg font-bold text-white shadow-lg touch-manipulation hover:opacity-95 md:w-auto"
        >
          {seedKey !== undefined ? 'Baştan al' : 'Yeni tur'}
        </button>
      </motion.div>
    );
  }

  if (!q) {
    return null;
  }

  return (
    <div className="touch-pad rounded-3xl border-2 border-slate-200/90 bg-white/95 p-6 shadow-xl dark:border-slate-700 dark:bg-slate-900/90 md:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 md:text-2xl">{title}</h3>
        <span className="rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-bold text-indigo-800 dark:bg-indigo-500/30 dark:text-indigo-100">
          {idx + 1} / {questions.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={idx + round} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
          <QuizQuestionStem q={q} />
          <p className="text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 md:text-xl">{q.question}</p>
          <div className="mt-6 flex flex-col gap-3">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isWrongPick = revealed && choice === i && i !== q.correct;
              const showCorrect = revealed && isCorrect;
              return (
                <button
                  key={`${idx}-${i}`}
                  type="button"
                  onClick={() => pickOption(i)}
                  disabled={revealed}
                  className={[
                    'min-h-[52px] rounded-2xl border-4 px-5 py-3 text-left text-base font-semibold transition touch-manipulation md:text-lg',
                    revealed
                      ? showCorrect
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                        : isWrongPick
                          ? 'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100'
                          : 'border-slate-200 bg-slate-50/80 text-slate-500 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-500'
                      : choice === i
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-100'
                        : 'border-slate-200 bg-slate-50 hover:border-indigo-300 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-indigo-500',
                  ].join(' ')}
                >
                  <span className="font-black text-indigo-600 dark:text-indigo-400">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="mt-6 space-y-3 rounded-2xl border-2 border-slate-200 bg-slate-50/90 p-4 text-left dark:border-slate-600 dark:bg-slate-800/80">
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">Doğru cevap</p>
              <p className="text-base text-slate-800 dark:text-slate-200">
                <span className="font-black text-emerald-700 dark:text-emerald-400">{String.fromCharCode(65 + q.correct)}.</span>{' '}
                {q.options[q.correct]}
                {q.explanationTr ? (
                  <span className="mt-2 block text-sm font-normal leading-relaxed text-slate-700 dark:text-slate-400">{q.explanationTr}</span>
                ) : null}
              </p>
              {choice !== null && choice !== q.correct && (
                <div className="border-t border-slate-200 pt-3 dark:border-slate-600">
                  <p className="text-sm font-bold uppercase tracking-wide text-rose-800 dark:text-rose-300">Seçtiğiniz şık neden uygun değil?</p>
                  <p className="mt-1 text-base text-slate-800 dark:text-slate-200">
                    {wrongHint(q, choice) ?? (
                      <span className="text-slate-600 dark:text-slate-400">
                        Bu soruda diğer şıklar doğru cevaba göre uyumsuz; doğru şıkkı yukarıda görebilirsiniz.
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <button
        type="button"
        disabled={!revealed}
        onClick={next}
        className="mt-8 min-h-[52px] w-full rounded-2xl bg-slate-900 px-6 py-3 text-lg font-bold text-white shadow-lg touch-manipulation disabled:opacity-40 dark:bg-indigo-600 dark:hover:bg-indigo-500"
      >
        {idx + 1 >= questions.length ? 'Bitir' : 'Sonraki soru'}
      </button>
    </div>
  );
}
