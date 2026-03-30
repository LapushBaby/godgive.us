import { useState } from 'react';

type Item = {
  prompt: string;
  options: string[];
  correct: number;
  explanationTr?: string;
};

type Block = {
  passage: string;
  items: Item[];
};

type Props = {
  blocks: Block[];
};

export default function LgsReading({ blocks }: Props) {
  const [b, setB] = useState(0);
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);

  const block = blocks[b];
  const item = block?.items[i];

  const check = () => {
    if (choice === null || !item) return;
    if (choice === item.correct) setScore((s) => s + 1);
    setRevealed(true);
  };

  const next = () => {
    if (i + 1 < block.items.length) {
      setI((k) => k + 1);
      setChoice(null);
      setRevealed(false);
    } else if (b + 1 < blocks.length) {
      setB((k) => k + 1);
      setI(0);
      setChoice(null);
      setRevealed(false);
    }
  };

  if (!block || !item) return null;

  const totalItems = blocks.reduce((acc, bl) => acc + bl.items.length, 0);
  const done = b === blocks.length - 1 && i === block.items.length - 1 && revealed;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
        <p className="text-xs font-semibold uppercase text-slate-500">
          Parça {b + 1}/{blocks.length} · Soru {i + 1}/{block.items.length}
        </p>
        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">{block.passage}</p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
        <p className="text-base font-medium text-slate-900">{item.prompt}</p>
        <div className="mt-4 space-y-2">
          {item.options.map((opt, k) => (
            <button
              key={opt}
              type="button"
              disabled={revealed}
              onClick={() => !revealed && setChoice(k)}
              className={[
                'w-full rounded-xl border px-4 py-3 text-left text-sm transition',
                revealed
                  ? k === item.correct
                    ? 'border-emerald-500 bg-emerald-50'
                    : choice === k
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-slate-200 opacity-60'
                  : choice === k
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-slate-300',
              ].join(' ')}
            >
              {opt}
            </button>
          ))}
        </div>
        {!revealed ? (
          <button
            type="button"
            disabled={choice === null}
            onClick={check}
            className="mt-4 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            Kontrol et
          </button>
        ) : (
          <div className="mt-4 space-y-3">
            {item.explanationTr && <p className="text-sm text-slate-600">{item.explanationTr}</p>}
            {done ? (
              <p className="font-semibold text-emerald-800">
                Toplam doğru: {score} / {totalItems}
              </p>
            ) : (
              <button type="button" onClick={next} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white">
                Sonraki soru
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
