import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { QuizQuestion } from '../../types/content';
import { hashString, seededShuffle } from '../../lib/seed';
import QuizQuestionStem from './QuizQuestionStem.tsx';

type Props = {
  grade: string;
  pool: QuizQuestion[];
  durationSec?: number;
  questionCount?: number;
};

function wrongHint(q: QuizQuestion, optionIndex: number): string | null {
  if (optionIndex === q.correct) return null;
  const w = q.wrongExplanationTr?.[optionIndex];
  if (w && w.trim()) return w;
  return null;
}

function formatMmSs(sec: number) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function TimedExam({ grade, pool, durationSec = 600, questionCount = 15 }: Props) {
  const [started, setStarted] = useState(false);
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);

  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(durationSec);
  const [examOver, setExamOver] = useState(false);
  const [correctN, setCorrectN] = useState(0);
  const [blankN, setBlankN] = useState(0);
  const [wrongN, setWrongN] = useState(0);
  const stateRef = useRef({ idx: 0, revealed: false, skipped: false, choice: null as number | null });
  stateRef.current = { idx, revealed, skipped, choice };

  const questions = sessionQuestions;
  const q = questions[idx];

  const startExam = () => {
    const n = Math.min(questionCount, pool.length);
    const picked = seededShuffle(pool, hashString(`deneme-${grade}-${Date.now()}`)).slice(0, n);
    setSessionQuestions(picked);
    setStarted(true);
    setTimeLeft(durationSec);
    setIdx(0);
    setChoice(null);
    setRevealed(false);
    setSkipped(false);
    setCorrectN(0);
    setBlankN(0);
    setWrongN(0);
    setExamOver(false);
  };

  useEffect(() => {
    if (!started || examOver || !questions.length) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t <= 0 ? 0 : t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, examOver, questions.length]);

  const applyTimeoutScoring = useCallback(() => {
    const { idx: i, revealed: rev, skipped: sk, choice: ch } = stateRef.current;
    let c = 0,
      w = 0,
      b = 0;
    if (!rev) {
      b += questions.length - i;
    } else if (sk) {
      b += questions.length - i - 1;
    } else if (ch !== null) {
      if (ch === questions[i]?.correct) c += 1;
      else w += 1;
      b += questions.length - i - 1;
    } else {
      b += questions.length - i;
    }
    setCorrectN((x) => x + c);
    setWrongN((x) => x + w);
    setBlankN((x) => x + b);
  }, [questions]);

  useEffect(() => {
    if (timeLeft === 0 && !examOver && questions.length && started) {
      applyTimeoutScoring();
      setExamOver(true);
    }
  }, [timeLeft, examOver, questions.length, applyTimeoutScoring, started]);

  const pickOption = (optionIdx: number) => {
    if (revealed || examOver) return;
    setChoice(optionIdx);
    setRevealed(true);
    setSkipped(false);
  };

  const skipBlank = () => {
    if (revealed || examOver) return;
    setSkipped(true);
    setChoice(null);
    setRevealed(true);
    setBlankN((b) => b + 1);
  };

  const goNext = () => {
    if (!revealed) return;
    if (!skipped && choice !== null && q) {
      if (choice === q.correct) setCorrectN((c) => c + 1);
      else setWrongN((w) => w + 1);
    }

    if (idx + 1 >= questions.length) {
      setExamOver(true);
      return;
    }
    setIdx((i) => i + 1);
    setChoice(null);
    setRevealed(false);
    setSkipped(false);
  };

  const reset = () => {
    setStarted(false);
    setSessionQuestions([]);
    setIdx(0);
    setChoice(null);
    setRevealed(false);
    setSkipped(false);
    setTimeLeft(durationSec);
    setExamOver(false);
    setCorrectN(0);
    setBlankN(0);
    setWrongN(0);
  };

  if (!pool.length) {
    return (
      <p className="touch-pad rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        Bu sınıf için deneme havuzunda yeterli soru yok.
      </p>
    );
  }

  if (!started && !examOver) {
    const n = Math.min(questionCount, pool.length);
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="touch-pad rounded-3xl border-4 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-indigo-50 p-8 shadow-xl dark:border-violet-800 dark:from-violet-950/50 dark:via-slate-950 dark:to-indigo-950/50 md:p-10"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-600/15 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300"
            aria-hidden="true"
          >
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </span>
          <div>
            <h3 className="font-display text-2xl font-black text-violet-950 dark:text-violet-100 md:text-3xl">Sınavı başlat</h3>
            <p className="mt-2 text-slate-700 dark:text-slate-300">
              {grade}. sınıf için <strong>{n} soru</strong>, süre <strong>{durationSec / 60} dakika</strong>. Havuzda toplam{' '}
              <strong>{pool.length}</strong> benzersiz soru var.
            </p>
          </div>
        </div>
        <ul className="mt-6 space-y-2 rounded-2xl border border-violet-100 bg-white/80 p-5 text-sm text-slate-700 dark:border-violet-500/20 dark:bg-slate-900/50 dark:text-slate-300 md:text-base">
          <li className="flex gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
            Süre, sadece “Başlat”a bastıktan sonra işler.
          </li>
          <li className="flex gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
            İstemediğiniz soruyu Boş bırak ile geçebilirsiniz.
          </li>
          <li className="flex gap-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
            Cevaptan sonra doğru şık ve (varsa) yanlış şık gerekçesi gösterilir.
          </li>
        </ul>
        <button
          type="button"
          onClick={startExam}
          className="mt-8 min-h-[56px] w-full rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-4 text-lg font-black text-white shadow-lg shadow-violet-500/30 touch-manipulation hover:brightness-105 active:scale-[0.99] md:w-auto md:px-14"
        >
          Sınavı başlat
        </button>
      </motion.div>
    );
  }

  if (examOver) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="touch-pad rounded-3xl border-4 border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-8 shadow-xl"
      >
        <p className="font-display text-2xl font-black text-violet-950 md:text-3xl">Deneme bitti</p>
        <p className="mt-2 text-slate-700">
          {timeLeft === 0 ? 'Süre doldu.' : 'Tüm sorular işlendi.'}
        </p>
        <ul className="mt-6 space-y-2 text-lg text-slate-800">
          <li>
            <strong className="text-emerald-800">Doğru:</strong> {correctN}
          </li>
          <li>
            <strong className="text-rose-800">Yanlış:</strong> {wrongN}
          </li>
          <li>
            <strong className="text-slate-600">Boş:</strong> {blankN}
          </li>
        </ul>
        <p className="mt-4 text-sm text-slate-600">Toplam soru: {questions.length}</p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 min-h-[52px] rounded-2xl bg-slate-900 px-8 py-3 text-lg font-bold text-white touch-manipulation"
        >
          Başlangıca dön
        </button>
      </motion.div>
    );
  }

  if (!questions.length) {
    return (
      <p className="touch-pad rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        Soru hazırlanıyor… Sayfayı yenileyin.
      </p>
    );
  }

  return (
    <div className="touch-pad rounded-3xl border-2 border-violet-200 bg-white/95 p-6 shadow-xl md:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900 md:text-2xl">LGS tarzı deneme</h3>
          <p className="mt-1 text-sm text-slate-600">Karışık gramer ve kelime — {questions.length} soru · {durationSec / 60} dk</p>
        </div>
        <div
          className={[
            'rounded-2xl px-5 py-3 font-mono text-2xl font-black tabular-nums',
            timeLeft <= 60 ? 'bg-rose-100 text-rose-900 ring-2 ring-rose-400' : 'bg-violet-100 text-violet-900',
          ].join(' ')}
          aria-live="polite"
        >
          {formatMmSs(timeLeft)}
        </div>
      </div>

      <p className="mb-4 text-sm font-medium text-slate-500">
        Soru {idx + 1} / {questions.length}
      </p>

      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.15 }}>
          <QuizQuestionStem q={q} />
          <p className="text-lg font-semibold leading-snug text-slate-900 md:text-xl">{q.question}</p>

          <div className="mt-6 flex flex-col gap-3">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isWrongPick = revealed && !skipped && choice === i && i !== q.correct;
              const showCorrect = revealed && !skipped && isCorrect;
              return (
                <button
                  key={`${idx}-${i}`}
                  type="button"
                  onClick={() => pickOption(i)}
                  disabled={revealed || examOver}
                  className={[
                    'min-h-[52px] rounded-2xl border-4 px-5 py-3 text-left text-base font-semibold transition touch-manipulation md:text-lg',
                    skipped
                      ? 'border-slate-200 bg-slate-50 opacity-60'
                      : revealed
                        ? showCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : isWrongPick
                            ? 'border-rose-400 bg-rose-50 text-rose-950'
                            : 'border-slate-200 bg-slate-50/80 text-slate-500'
                        : 'border-slate-200 bg-slate-50 hover:border-violet-400',
                  ].join(' ')}
                >
                  <span className="font-black text-violet-600">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>

          {!revealed && (
            <button
              type="button"
              onClick={skipBlank}
              className="mt-4 w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-3 text-base font-bold text-slate-600 touch-manipulation hover:bg-slate-100"
            >
              Boş bırak
            </button>
          )}

          {revealed && skipped && (
            <div className="mt-6 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-700">Boş bıraktınız — doğru cevap:</p>
              <p className="mt-2 text-base text-slate-900">
                <span className="font-black text-emerald-700">{String.fromCharCode(65 + q.correct)}.</span> {q.options[q.correct]}
              </p>
              {q.explanationTr && <p className="mt-2 text-sm text-slate-600">{q.explanationTr}</p>}
            </div>
          )}

          {revealed && !skipped && (
            <div className="mt-6 space-y-3 rounded-2xl border-2 border-slate-200 bg-slate-50/90 p-4 text-left">
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-800">Doğru cevap</p>
              <p className="text-base text-slate-800">
                <span className="font-black text-emerald-700">{String.fromCharCode(65 + q.correct)}.</span> {q.options[q.correct]}
                {q.explanationTr ? <span className="mt-2 block text-sm font-normal text-slate-700">{q.explanationTr}</span> : null}
              </p>
              {choice !== null && choice !== q.correct && (
                <div className="border-t border-slate-200 pt-3">
                  <p className="text-sm font-bold uppercase tracking-wide text-rose-800">Seçtiğiniz şık</p>
                  <p className="mt-1 text-base text-slate-800">{wrongHint(q, choice) ?? 'Bu şık doğru cevaba uymuyor.'}</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        disabled={!revealed}
        onClick={goNext}
        className="mt-8 min-h-[52px] w-full rounded-2xl bg-violet-700 px-6 py-3 text-lg font-bold text-white shadow-lg touch-manipulation disabled:opacity-40"
      >
        {idx + 1 >= questions.length ? 'Sonucu gör' : 'Sonraki soru'}
      </button>
    </div>
  );
}
