import { useCallback, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { QuizQuestion } from '../../types/content';
import { hashString, seededShuffle } from '../../lib/seed';
import QuizQuestionStem from './QuizQuestionStem.tsx';

type Props = {
  grade: string;
  pool: QuizQuestion[];
  pickCount?: number;
};

function wrongHint(q: QuizQuestion, optionIndex: number): string | null {
  if (optionIndex === q.correct) return null;
  const w = q.wrongExplanationTr?.[optionIndex];
  if (w && w.trim()) return w;
  return null;
}

export default function TeamQuizRace({ grade, pool, pickCount = 12 }: Props) {
  const seedKey = `takim-yaris-sinif-${grade}`;
  const questions = useMemo(() => {
    if (!pool.length) return [];
    const n = Math.min(pickCount, pool.length);
    return seededShuffle(pool, hashString(seedKey)).slice(0, n);
  }, [pool, pickCount, seedKey]);

  const [teamA, setTeamA] = useState('Takım A');
  const [teamB, setTeamB] = useState('Takım B');
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [done, setDone] = useState(false);

  const turnTeamA = idx % 2 === 0;
  const activeName = turnTeamA ? teamA : teamB;
  const q = questions[idx];

  const pickOption = (i: number) => {
    if (revealed) return;
    setChoice(i);
    setRevealed(true);
    if (i === q.correct) {
      if (turnTeamA) setScoreA((s) => s + 1);
      else setScoreB((s) => s + 1);
    }
  };

  const next = useCallback(() => {
    if (!revealed) return;
    if (idx + 1 >= questions.length) {
      setDone(true);
      return;
    }
    setIdx((i) => i + 1);
    setChoice(null);
    setRevealed(false);
  }, [revealed, idx, questions.length]);

  const reset = () => {
    setIdx(0);
    setChoice(null);
    setRevealed(false);
    setScoreA(0);
    setScoreB(0);
    setDone(false);
  };

  if (!pool.length || questions.length < 2) {
    return (
      <p className="touch-pad rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        Yarış için havuzda yeterli soru yok.
      </p>
    );
  }

  if (done) {
    const winner = scoreA === scoreB ? null : scoreA > scoreB ? teamA : teamB;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="touch-pad rounded-3xl border-4 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-8 text-center shadow-xl"
      >
        <p className="font-display text-3xl font-black text-amber-950">Yarış bitti!</p>
        <p className="mt-4 text-xl text-slate-800">
          {teamA}: <strong>{scoreA}</strong>
          <span className="mx-2 text-slate-400">·</span>
          {teamB}: <strong>{scoreB}</strong>
        </p>
        {winner ? <p className="mt-4 text-2xl font-bold text-emerald-800">{winner} önde!</p> : <p className="mt-4 text-xl font-bold text-slate-700">Berabere!</p>}
        <button
          type="button"
          onClick={reset}
          className="mt-8 min-h-[52px] rounded-2xl bg-slate-900 px-8 py-3 text-lg font-bold text-white touch-manipulation"
        >
          Yeni yarış
        </button>
      </motion.div>
    );
  }

  return (
    <div className="touch-pad rounded-3xl border-2 border-amber-200 bg-white/95 p-6 shadow-xl md:p-8">
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-xs font-bold uppercase text-slate-500">Takım 1</span>
          <input
            value={teamA}
            onChange={(e) => setTeamA(e.target.value || 'Takım A')}
            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-lg font-bold text-slate-900"
          />
        </label>
        <label className="block">
          <span className="text-xs font-bold uppercase text-slate-500">Takım 2</span>
          <input
            value={teamB}
            onChange={(e) => setTeamB(e.target.value || 'Takım B')}
            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2 text-lg font-bold text-slate-900"
          />
        </label>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-100 to-orange-100 px-4 py-3">
        <span className="text-sm font-bold text-amber-950">
          Sıra: <strong>{activeName}</strong>
        </span>
        <span className="rounded-full bg-white px-4 py-1.5 text-sm font-black text-slate-800 shadow">
          {teamA} {scoreA} — {scoreB} {teamB}
        </span>
        <span className="text-sm font-bold text-slate-600">
          {idx + 1} / {questions.length}
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.15 }}>
          <QuizQuestionStem q={q} />
          <p className="text-lg font-semibold text-slate-900 md:text-xl">{q.question}</p>
          <div className="mt-6 flex flex-col gap-3">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.correct;
              const isWrongPick = revealed && choice === i && i !== q.correct;
              const showCorrect = revealed && isCorrect;
              return (
                <button
                  key={`${idx}-${i}`}
                  type="button"
                  disabled={revealed}
                  onClick={() => pickOption(i)}
                  className={[
                    'min-h-[52px] rounded-2xl border-4 px-5 py-3 text-left text-base font-semibold touch-manipulation md:text-lg',
                    revealed
                      ? showCorrect
                        ? 'border-emerald-500 bg-emerald-50'
                        : isWrongPick
                          ? 'border-rose-400 bg-rose-50'
                          : 'border-slate-200 bg-slate-50 opacity-70'
                      : 'border-slate-200 bg-slate-50 hover:border-amber-400',
                  ].join(' ')}
                >
                  <span className="font-black text-amber-700">{String.fromCharCode(65 + i)}.</span> {opt}
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className="mt-6 space-y-2 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-left text-sm text-slate-800">
              <p>
                <strong className="text-emerald-800">Doğru:</strong> {String.fromCharCode(65 + q.correct)} — {q.explanationTr ?? '—'}
              </p>
              {choice !== null && choice !== q.correct && (
                <p>
                  <strong className="text-rose-800">Seçilen şık:</strong> {wrongHint(q, choice) ?? 'Yanlış.'}
                </p>
              )}
              {choice === q.correct && <p className="font-bold text-emerald-800">{activeName} +1 puan</p>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        disabled={!revealed}
        onClick={next}
        className="mt-8 min-h-[52px] w-full rounded-2xl bg-amber-700 px-6 py-3 text-lg font-bold text-white shadow-lg disabled:opacity-40 touch-manipulation"
      >
        {idx + 1 >= questions.length ? 'Sonuç' : 'Sonraki soru'}
      </button>
    </div>
  );
}
