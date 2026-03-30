import { useState } from 'react';

type Gap = {
  id: number;
  options: string[];
  correct: number;
  explanationTr?: string;
};

type ClozeSet = {
  title: string;
  text: string;
  gaps: Gap[];
};

type Props = {
  set: ClozeSet;
};

export default function ClozeLgs({ set: cloze }: Props) {
  const [selections, setSelections] = useState<Record<number, number | null>>({});
  const [checked, setChecked] = useState(false);

  const setGap = (id: number, optIdx: number) => {
    if (checked) return;
    setSelections((s) => ({ ...s, [id]: optIdx }));
  };

  const verify = () => {
    setChecked(true);
  };

  const correctCount = cloze.gaps.filter((g) => selections[g.id] === g.correct).length;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
      <h3 className="text-lg font-semibold text-slate-900">{cloze.title}</h3>
      <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-800">{cloze.text}</p>

      <div className="mt-6 space-y-6">
        {cloze.gaps.map((g) => (
          <div key={g.id}>
            <p className="text-sm font-semibold text-slate-700">Boşluk ({g.id})</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {g.options.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  onClick={() => setGap(g.id, i)}
                  className={[
                    'rounded-lg border px-3 py-1 text-sm font-medium transition',
                    checked
                      ? i === g.correct
                        ? 'border-emerald-500 bg-emerald-50'
                        : selections[g.id] === i
                          ? 'border-rose-400 bg-rose-50'
                          : 'border-slate-200 opacity-60'
                      : selections[g.id] === i
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300',
                  ].join(' ')}
                >
                  {opt}
                </button>
              ))}
            </div>
            {checked && g.explanationTr && <p className="mt-2 text-xs text-slate-600">{g.explanationTr}</p>}
          </div>
        ))}
      </div>

      {!checked ? (
        <button
          type="button"
          onClick={verify}
          disabled={cloze.gaps.some((g) => selections[g.id] === undefined || selections[g.id] === null)}
          className="mt-6 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Kontrol et
        </button>
      ) : (
        <p className="mt-6 font-semibold text-emerald-800">
          Sonuç: {correctCount}/{cloze.gaps.length} doğru
        </p>
      )}
    </div>
  );
}
