import { useState } from 'react';
import type { QuizQuestion } from '../../types/content';
import QuizQuestionStem from './QuizQuestionStem.tsx';

type Props = {
  questions: QuizQuestion[];
  title?: string;
};

export default function GrammarQuiz({ questions, title = 'Gramer testi' }: Props) {
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = questions[idx];

  const submit = () => {
    if (choice === null || !q) return;
    if (choice === q.correct) setScore((s) => s + 1);
    if (idx + 1 >= questions.length) setFinished(true);
    else {
      setIdx((i) => i + 1);
      setChoice(null);
    }
  };

  if (!questions.length) return <p className="text-sm text-slate-600">Soru bulunamadı.</p>;

  if (finished) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 text-center">
        <p className="font-display text-2xl font-bold text-emerald-900">Sonuç</p>
        <p className="mt-2 text-lg text-emerald-800">
          {score} / {questions.length} doğru
        </p>
        <button
          type="button"
          onClick={() => {
            setIdx(0);
            setChoice(null);
            setScore(0);
            setFinished(false);
          }}
          className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Yeniden başla
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <span className="text-sm text-slate-500">
          {idx + 1}/{questions.length}
        </span>
      </div>
      <QuizQuestionStem q={q} />
      <p className="text-base font-medium text-slate-800">{q.question}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            onClick={() => setChoice(i)}
            className={[
              'w-full rounded-xl border px-4 py-3 text-left text-sm transition',
              choice === i ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300',
            ].join(' ')}
          >
            <span className="font-semibold text-indigo-600">{String.fromCharCode(65 + i)}.</span> {opt}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={choice === null}
        onClick={submit}
        className="mt-6 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        {idx + 1 >= questions.length ? 'Bitir' : 'Sonraki'}
      </button>
    </div>
  );
}
