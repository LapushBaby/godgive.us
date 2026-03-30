import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export type Card = {
  front: string;
  back: string;
  hint?: string;
};

type Props = {
  cards: Card[];
  title?: string;
};

export default function FlashcardDeck({ cards, title = 'Kartlar' }: Props) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const c = cards[i];

  const next = () => {
    setFlipped(false);
    setI((k) => (k + 1) % cards.length);
  };

  const prev = () => {
    setFlipped(false);
    setI((k) => (k - 1 + cards.length) % cards.length);
  };

  if (!cards.length) return <p className="text-sm text-slate-600">Kart yok.</p>;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <span className="text-sm text-slate-500">
          {i + 1}/{cards.length}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="relative min-h-[160px] w-full rounded-2xl border border-indigo-200 bg-gradient-to-br from-white to-indigo-50 p-6 text-left shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${i}-${flipped ? 'b' : 'a'}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {!flipped ? (
              <>
                <p className="text-xs font-semibold uppercase text-indigo-600">Kelime</p>
                <p className="mt-2 font-display text-3xl font-bold text-slate-900">{c.front}</p>
                {c.hint && <p className="mt-3 text-sm text-slate-500">{c.hint}</p>}
                <p className="mt-6 text-xs text-slate-500">Kartı çevirmek için tıklayın</p>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase text-teal-700">Anlam</p>
                <p className="mt-2 text-lg text-slate-800">{c.back}</p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </button>
      <div className="mt-4 flex justify-between gap-3">
        <button type="button" onClick={prev} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800">
          Önceki
        </button>
        <button type="button" onClick={next} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Sonraki
        </button>
      </div>
    </div>
  );
}
