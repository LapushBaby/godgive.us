import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export type TabooCard = {
  word: string;
  forbidden: string[];
};

type Props = {
  cards: TabooCard[];
};

export default function TabooGame({ cards }: Props) {
  const [index, setIndex] = useState(0);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [team, setTeam] = useState<'A' | 'B'>('A');

  const next = () => setIndex((i) => (i + 1) % Math.max(cards.length, 1));

  const correct = () => {
    if (team === 'A') setScoreA((s) => s + 1);
    else setScoreB((s) => s + 1);
    next();
  };

  const skip = () => next();

  const switchTeam = () => setTeam((t) => (t === 'A' ? 'B' : 'A'));

  const safeCards = useMemo(() => (cards.length ? cards : [{ word: 'school', forbidden: ['student', 'class'] }]), [cards]);

  const current = safeCards[index % safeCards.length];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border-4 border-fuchsia-200 bg-gradient-to-br from-fuchsia-100 via-violet-100 to-cyan-100 p-1 shadow-[0_24px_70px_-12px_rgba(192,38,211,0.35)] dark:border-fuchsia-900/50 dark:from-fuchsia-950/40 dark:via-violet-950/40 dark:to-cyan-950/40">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-500/10" aria-hidden="true" />

      <div className="relative rounded-[1.75rem] bg-white/90 p-6 backdrop-blur-md dark:bg-slate-900/95 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <motion.div
              layout
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-xs font-black" aria-hidden="true">
                A
              </span>
              Takım A: {scoreA}
            </motion.div>
            <motion.div
              layout
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-xs font-black" aria-hidden="true">
                B
              </span>
              Takım B: {scoreB}
            </motion.div>
          </div>
          <motion.button
            type="button"
            onClick={switchTeam}
            whileTap={{ scale: 0.96 }}
            className="rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-100 to-orange-100 px-4 py-2 text-sm font-bold text-amber-950 shadow-md dark:border-amber-700 dark:from-amber-950/50 dark:to-orange-950/50 dark:text-amber-100"
          >
            Sıra: Takım {team}
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.word + index}
            initial={{ opacity: 0, y: 20, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -16, rotate: 2 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            className="relative overflow-hidden rounded-3xl border-4 border-violet-300 bg-gradient-to-b from-white to-violet-50 p-8 shadow-inner dark:border-violet-700 dark:from-slate-900 dark:to-violet-950/50"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(167,139,250,0.15),transparent_50%)]" />
            <p className="text-center text-xs font-black uppercase tracking-[0.25em] text-violet-600">Ana kelime</p>
            <p className="mt-3 text-center font-display text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-700 via-fuchsia-600 to-cyan-600 md:text-5xl">
              {current.word}
            </p>
            <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-fuchsia-300 to-transparent" />
            <p className="text-center text-xs font-black uppercase tracking-[0.2em] text-rose-500">Yasaklı kelimeler</p>
            <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {current.forbidden.map((w, i) => (
                <motion.li
                  key={w}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl border-2 border-rose-200 bg-gradient-to-br from-rose-50 to-orange-50 px-3 py-2 text-center text-sm font-bold text-rose-800 shadow-sm dark:border-rose-900/50 dark:from-rose-950/40 dark:to-orange-950/30 dark:text-rose-200"
                >
                  {w}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

        <p className="mt-6 text-center text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
          Ana kelimeyi <span className="font-bold text-violet-700">İngilizce</span> anlat — yasaklıları söyleme! Tahmin eden takım puan alır.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <motion.button
            type="button"
            onClick={correct}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-8 py-3.5 text-sm font-black text-white shadow-xl shadow-emerald-400/40"
          >
            Doğru tahmin (+1)
          </motion.button>
          <motion.button
            type="button"
            onClick={skip}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-2xl border-2 border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-md"
          >
            Pas · sonraki kart
          </motion.button>
        </div>
      </div>
    </div>
  );
}
