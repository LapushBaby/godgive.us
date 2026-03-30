import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type Pair = { word: string; meaning: string };

type PairMap = Record<string, Record<string, Pair[]>>;

type Props = {
  pairs: Pair[];
  pairMap?: PairMap;
};

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function VocabMatch({ pairs, pairMap }: Props) {
  const [round, setRound] = useState(0);
  const [activePairs, setActivePairs] = useState(pairs);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const sinif = p.get('sinif');
    const unite = p.get('unite');
    if (sinif && unite && pairMap?.[sinif]?.[unite]?.length) {
      setActivePairs(pairMap[sinif][unite]);
    } else {
      setActivePairs(pairs);
    }
  }, [pairs, pairMap]);

  const subset = useMemo(
    () => shuffle(activePairs).slice(0, Math.min(6, activePairs.length)),
    [activePairs, round]
  );
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [selectedMean, setSelectedMean] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(false);
  const [celebrate, setCelebrate] = useState(false);

  const meanings = useMemo(() => shuffle(subset.map((p) => p.meaning)), [subset]);

  useEffect(() => {
    if (!selectedWord || !selectedMean) return;
    const pair = subset.find((p) => p.word === selectedWord);
    if (pair && pair.meaning === selectedMean) {
      setMatched((m) => {
        const next = new Set(m).add(selectedWord);
        if (next.size === subset.length) {
          setCelebrate(true);
          window.setTimeout(() => setCelebrate(false), 2200);
        }
        return next;
      });
      setSelectedWord(null);
      setSelectedMean(null);
    } else {
      setWrong(true);
      const t = window.setTimeout(() => {
        setWrong(false);
        setSelectedWord(null);
        setSelectedMean(null);
      }, 500);
      return () => window.clearTimeout(t);
    }
  }, [selectedWord, selectedMean, subset]);

  const reset = () => {
    setMatched(new Set());
    setSelectedWord(null);
    setSelectedMean(null);
    setRound((r) => r + 1);
  };

  const progress = subset.length ? Math.round((matched.size / subset.length) * 100) : 0;

  if (!activePairs.length || !subset.length) {
    return <p className="touch-pad rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-base text-amber-900">Bu filtre için yeterli kelime yok. Sınıf/ünite parametrelerini kontrol edin.</p>;
  }

  return (
    <div className="relative overflow-hidden rounded-[2rem] border-4 border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-amber-50 p-1 shadow-[0_24px_60px_-15px_rgba(6,182,212,0.35)]">
      <AnimatePresence>
        {celebrate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-cyan-500/10 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="rounded-3xl bg-gradient-to-r from-amber-400 to-orange-500 px-10 py-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                </svg>
              </div>
              <p className="mt-2 font-display text-2xl font-black text-white">Harika iş!</p>
              <p className="text-sm font-bold text-amber-100">Tüm çiftler tamam</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative rounded-[1.75rem] bg-white/95 p-6 backdrop-blur-sm md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-wider text-cyan-600">Kelime köprüsü</p>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-900">İngilizce ↔ Türkçe</h3>
          </div>
          <motion.button
            type="button"
            onClick={reset}
            whileTap={{ scale: 0.95 }}
            className="rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg"
          >
            Yeni tur
          </motion.button>
        </div>

        <div className="mb-6">
          <div className="mb-2 flex justify-between text-xs font-bold text-slate-600">
            <span>İlerleme</span>
            <span>
              {matched.size}/{subset.length}
            </span>
          </div>
          <div className="h-4 overflow-hidden rounded-full bg-slate-200 shadow-inner">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 120 }}
            />
          </div>
        </div>

        <p className="mb-6 text-sm font-medium text-slate-600">
          Önce soldan bir kelimeye, sonra sağdan doğru anlamına dokun. Eşleşince ilerleme artar.
        </p>

        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-black text-white shadow-md">
              <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs tracking-wider" aria-hidden="true">EN</span>
              English
            </div>
            <div className="space-y-3">
              {subset.map((p) => {
                const done = matched.has(p.word);
                const active = selectedWord === p.word;
                return (
                  <motion.button
                    key={p.word}
                    type="button"
                    disabled={done}
                    onClick={() => !done && setSelectedWord(p.word)}
                    whileTap={{ scale: 0.97 }}
                    animate={wrong && active ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className={[
                      'w-full rounded-2xl border-4 px-4 py-4 text-left text-base font-black shadow-md transition',
                      done
                        ? 'border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-900'
                        : active
                          ? 'border-amber-400 bg-amber-50 text-amber-950 ring-2 ring-amber-300'
                          : 'border-blue-100 bg-gradient-to-br from-blue-50 to-white hover:border-blue-300',
                    ].join(' ')}
                  >
                    {done && (
                      <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">✓</span>
                    )}
                    {p.word}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2 text-sm font-black text-white shadow-md">
              <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs tracking-wider" aria-hidden="true">TR</span>
              Anlam
            </div>
            <div className="space-y-3">
              {meanings.map((m) => {
                const pair = subset.find((p) => p.meaning === m);
                const done = pair ? matched.has(pair.word) : false;
                const active = selectedMean === m;
                return (
                  <motion.button
                    key={m}
                    type="button"
                    disabled={done}
                    onClick={() => !done && setSelectedMean(m)}
                    whileTap={{ scale: 0.97 }}
                    className={[
                      'w-full rounded-2xl border-4 px-4 py-4 text-left text-sm font-bold leading-snug shadow-md transition md:text-base',
                      done
                        ? 'border-emerald-400 bg-gradient-to-br from-emerald-50 to-lime-50 text-emerald-900'
                        : active
                          ? 'border-amber-400 bg-amber-50 text-amber-950 ring-2 ring-amber-300'
                          : 'border-orange-100 bg-gradient-to-br from-orange-50/80 to-white hover:border-orange-300',
                    ].join(' ')}
                  >
                    {done && (
                      <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs text-white">✓</span>
                    )}
                    {m}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
