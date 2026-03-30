import { useState } from 'react';
import type { QuizQuestion } from '../../types/content';
import QuizPool from './QuizPool.tsx';
const TOTAL_TESTS = 40;

type Props = {
  grade: string;
  pool: QuizQuestion[];
};

export default function ReviewTestPage({ grade, pool }: Props) {
  const [testId, setTestId] = useState(1);
  const seedKey = `lgs-sinif-${grade}-test-${testId}`;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border-2 border-indigo-100 bg-gradient-to-br from-indigo-50/90 to-white p-5 text-slate-800 shadow-inner md:p-6">
        <p className="font-display text-lg font-bold text-indigo-950 md:text-xl">LGS tipi tekrar — 40 test × 10 soru</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 md:text-base">
          Her numara <strong>sabit bir 10&apos;lu set</strong> üretir (aynı testi seçince aynı sorular gelir; tahtada tekrarlanabilir). Sorular ünite
          havuzlarından ve LGS formatı ek paketinden gelir: gramer, kelime bilgisi, kısa parça / bağlam.
        </p>
      </div>

      <div>
        <p className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Test seç (1–40)</p>
        <div className="flex max-h-[220px] flex-wrap gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 md:max-h-none">
          {Array.from({ length: TOTAL_TESTS }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setTestId(n)}
              className={[
                'min-h-[48px] min-w-[48px] rounded-xl px-2 py-2 text-sm font-black touch-manipulation md:min-h-[52px] md:min-w-[52px] md:text-base',
                testId === n ? 'bg-slate-900 text-white shadow-lg' : 'border-2 border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300',
              ].join(' ')}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <p className="text-base text-slate-600">
        Seçili: <strong className="text-slate-900">Test {testId}</strong>
        <span className="mx-2 text-slate-400">·</span>
        Havuzda <strong>{pool.length}</strong> benzersiz soru
      </p>

      {pool.length < 10 ? (
        <p className="touch-pad rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
          Tekrar testi için havuzda en az 10 soru gerekir. Ünite içerikleri ve LGS paketi genişletiliyor.
        </p>
      ) : (
        <QuizPool key={testId} pool={pool} pickCount={10} seedKey={seedKey} title={`Tekrar testi — Test ${testId}`} />
      )}
    </div>
  );
}
