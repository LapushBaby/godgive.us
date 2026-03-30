import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LETTER_COLORS = [
  'bg-sky-400 hover:bg-sky-500 text-white shadow-sky-200/80',
  'bg-violet-400 hover:bg-violet-500 text-white shadow-violet-200/80',
  'bg-amber-400 hover:bg-amber-500 text-white shadow-amber-200/80',
  'bg-emerald-400 hover:bg-emerald-500 text-white shadow-emerald-200/80',
  'bg-rose-400 hover:bg-rose-500 text-white shadow-rose-200/80',
  'bg-cyan-400 hover:bg-cyan-500 text-white shadow-cyan-200/80',
];

type Props = {
  /** Bu sınıfın tüm ünite kelimeleri (karışık havuz). */
  words: string[];
  /** Ünite slug → kelime listesi (yalnızca bu sınıf). */
  unitPools?: Record<string, string[]>;
  /** Ünite slug → başlık (seçicide görünür). */
  unitTitles?: Record<string, string>;
  /** Zorunlu: 6 | 7 | 8 — kelimeler başka sınıfla karışmaz. */
  grade: string;
  gradeLabel: string;
  teamMode?: boolean;
};

function pickWord(words: string[]) {
  const clean = words.filter((w) => /^[a-zA-Z]+$/.test(w) && w.length >= 3 && w.length <= 14);
  const pool = clean.length ? clean : ['english', 'school', 'friend', 'study'];
  return pool[Math.floor(Math.random() * pool.length)].toUpperCase();
}

export default function Hangman({
  words,
  unitPools = {},
  unitTitles = {},
  grade,
  gradeLabel,
  teamMode: teamModeProp = false,
}: Props) {
  const [teamMode, setTeamMode] = useState(teamModeProp);
  const [selectedUnit, setSelectedUnit] = useState<'all' | string>('all');
  const [pool, setPool] = useState<string[]>(words);
  const [secret, setSecret] = useState(() => pickWord(words));
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState(0);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [activeTeam, setActiveTeam] = useState<0 | 1>(0);
  const winAwardedRef = useRef(false);
  const maxWrong = 6;

  const unitSlugs = useMemo(() => Object.keys(unitPools).sort((a, b) => (unitTitles[a] ?? a).localeCompare(unitTitles[b] ?? b)), [unitPools, unitTitles]);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('takim') === '1' || p.get('team') === '1') setTeamMode(true);
    const u = p.get('unite');
    if (u && unitPools[u]?.length) setSelectedUnit(u);
  }, [unitPools]);

  useEffect(() => {
    let next = words;
    if (selectedUnit !== 'all' && unitPools[selectedUnit]?.length) {
      next = unitPools[selectedUnit];
    }
    setPool(next);
    setSecret(pickWord(next));
    setGuessed(new Set());
    setWrong(0);
    winAwardedRef.current = false;
  }, [words, unitPools, selectedUnit]);

  const syncUrl = useCallback(
    (unit: 'all' | string) => {
      if (typeof window === 'undefined') return;
      const path = `/oyunlar/adam-asmaca/${grade}`;
      const url = new URL(window.location.href);
      url.pathname = path;
      if (unit === 'all') url.searchParams.delete('unite');
      else url.searchParams.set('unite', unit);
      window.history.replaceState({}, '', url.pathname + url.search);
    },
    [grade]
  );

  const onUnitChange = (slug: string) => {
    const u = slug === 'all' ? 'all' : slug;
    setSelectedUnit(u);
    syncUrl(u);
    setScoreA(0);
    setScoreB(0);
    setActiveTeam(0);
  };

  const masked = useMemo(() => {
    return secret
      .split('')
      .map((ch) => (ch === ' ' ? ' ' : guessed.has(ch) ? ch : '_'))
      .join(' ');
  }, [secret, guessed]);

  const won = useMemo(() => secret.split('').every((ch) => ch === ' ' || guessed.has(ch)), [secret, guessed]);
  const lost = wrong >= maxWrong;

  useEffect(() => {
    if (!won || !teamMode) {
      winAwardedRef.current = false;
      return;
    }
    if (winAwardedRef.current) return;
    winAwardedRef.current = true;
    if (activeTeam === 0) setScoreA((s) => s + 1);
    else setScoreB((s) => s + 1);
  }, [won, teamMode, activeTeam]);

  const guess = useCallback(
    (letter: string) => {
      const L = letter.toUpperCase();
      if (lost || won || guessed.has(L)) return;
      const next = new Set(guessed);
      next.add(L);
      setGuessed(next);
      if (!secret.includes(L)) setWrong((w) => w + 1);
    },
    [guessed, lost, won, secret]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lost || won) return;
      const k = e.key.toUpperCase();
      if (k.length === 1 && k >= 'A' && k <= 'Z') guess(k);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guess, lost, won]);

  const newGame = () => {
    setSecret(pickWord(pool));
    setGuessed(new Set());
    setWrong(0);
    winAwardedRef.current = false;
    if (teamMode) setActiveTeam((t) => (t === 0 ? 1 : 0));
  };

  const parts = ['kafa', 'gövde', 'kol', 'kol', 'bacak', 'bacak'];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-br from-sky-100 via-amber-50 to-emerald-100 p-1 shadow-[0_20px_60px_-15px_rgba(59,130,246,0.35)] dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 dark:shadow-black/40">
      <div className="games-card-shimmer pointer-events-none absolute inset-0 rounded-[1.85rem] opacity-40 dark:opacity-25" />
      <div className="relative rounded-[1.75rem] bg-white/85 p-6 backdrop-blur-sm dark:bg-slate-950/90 md:p-8">
        <div className="mb-4 rounded-2xl border border-sky-200/90 bg-sky-50/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/80">
          <p className="text-sm font-bold text-sky-900 dark:text-sky-200">
            Sınıf: <span className="text-indigo-700 dark:text-indigo-300">{gradeLabel}</span>
            {selectedUnit !== 'all' && (
              <span className="ml-2 text-slate-700 dark:text-slate-300">
                · Ünite: {unitTitles[selectedUnit] ?? selectedUnit}
              </span>
            )}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Bu sayfada yalnızca bu sınıfın kelimeleri kullanılır; başka sınıfla karışmaz.
          </p>
          {unitSlugs.length > 0 && (
            <label className="mt-3 block">
              <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-500">Kelime havuzu</span>
              <select
                value={selectedUnit}
                onChange={(e) => onUnitChange(e.target.value)}
                className="mt-1 min-h-[48px] w-full max-w-md rounded-xl border-2 border-sky-300 bg-white px-3 py-2 text-base font-semibold text-slate-900 touch-manipulation dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="all">Tüm üniteler (bu sınıf, karışık)</option>
                {unitSlugs.map((slug) => (
                  <option key={slug} value={slug}>
                    {unitTitles[slug] ?? slug} ({unitPools[slug]?.length ?? 0} kelime)
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">Kelime avcısı</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Harf seç veya klavyeden yazın</p>
            <button
              type="button"
              onClick={() => {
                setTeamMode((t) => !t);
                setScoreA(0);
                setScoreB(0);
                setActiveTeam(0);
                winAwardedRef.current = false;
              }}
              className="mt-2 rounded-xl border-2 border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 touch-manipulation hover:bg-sky-100"
            >
              {teamMode ? 'Takım modu: Açık' : 'Takım modu: Kapalı'}
            </button>
          </div>
          <div className="flex flex-col items-end gap-2">
            {teamMode && (
              <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-bold">
                <span
                  className={[
                    'rounded-full px-3 py-1.5',
                    activeTeam === 0 ? 'bg-emerald-500 text-white ring-2 ring-emerald-700' : 'bg-emerald-100 text-emerald-900',
                  ].join(' ')}
                >
                  Takım A: {scoreA}
                </span>
                <span
                  className={[
                    'rounded-full px-3 py-1.5',
                    activeTeam === 1 ? 'bg-violet-500 text-white ring-2 ring-violet-700' : 'bg-violet-100 text-violet-900',
                  ].join(' ')}
                >
                  Takım B: {scoreB}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-900 shadow-inner dark:bg-amber-950/60 dark:text-amber-100">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 21s-8-4.5-8-11a5 5 0 0110 0 5 5 0 0110 0c0 6.5-8 11-8 11z" />
              </svg>
              Can: {maxWrong - wrong}/{maxWrong}
            </div>
          </div>
        </div>
        {teamMode && (
          <p className="mb-4 text-center text-sm font-semibold text-slate-700">
            Sıra: <strong>{activeTeam === 0 ? 'Takım A' : 'Takım B'}</strong> — kelimeyi bilen takım puan alır; yeni kelimede sıra diğer takımda.
          </p>
        )}

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-1 flex-col items-center">
            <svg viewBox="0 0 220 260" className="h-64 w-full max-w-[260px] drop-shadow-lg" aria-hidden="true">
              <defs>
                <linearGradient id="hang-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
                <linearGradient id="hang-grass" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#86efac" />
                  <stop offset="100%" stopColor="#4ade80" />
                </linearGradient>
              </defs>
              <rect width="220" height="200" fill="url(#hang-sky)" rx="12" />
              <circle cx="175" cy="45" r="22" fill="#fde047" opacity="0.95" />
              <ellipse cx="40" cy="55" rx="28" ry="14" fill="white" opacity="0.9" />
              <ellipse cx="65" cy="48" rx="22" ry="11" fill="white" opacity="0.85" />
              <rect y="195" width="220" height="65" fill="url(#hang-grass)" rx="8" />
              <line x1="25" y1="235" x2="195" y2="235" stroke="#166534" strokeWidth="5" strokeLinecap="round" />
              <line x1="50" y1="235" x2="50" y2="35" stroke="#854d0e" strokeWidth="6" strokeLinecap="round" />
              <line x1="50" y1="35" x2="140" y2="35" stroke="#854d0e" strokeWidth="5" strokeLinecap="round" />
              <line x1="140" y1="35" x2="140" y2="58" stroke="#854d0e" strokeWidth="4" />
              {wrong > 0 && (
                <motion.circle
                  cx="140"
                  cy="78"
                  r="18"
                  fill="#fef3c7"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                />
              )}
              {wrong > 0 && (
                <>
                  <circle cx="133" cy="74" r="2.5" fill="#1e293b" />
                  <circle cx="147" cy="74" r="2.5" fill="#1e293b" />
                  <path d="M 132 86 Q 140 92 148 86" stroke="#1e293b" strokeWidth="2" fill="none" strokeLinecap="round" />
                </>
              )}
              {wrong > 1 && (
                <motion.line
                  x1="140"
                  y1="96"
                  x2="140"
                  y2="155"
                  stroke="#3b82f6"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                />
              )}
              {wrong > 2 && (
                <line x1="140" y1="115" x2="105" y2="95" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
              )}
              {wrong > 3 && (
                <line x1="140" y1="115" x2="175" y2="95" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
              )}
              {wrong > 4 && (
                <line x1="140" y1="155" x2="115" y2="195" stroke="#1e40af" strokeWidth="7" strokeLinecap="round" />
              )}
              {wrong > 5 && (
                <line x1="140" y1="155" x2="165" y2="195" stroke="#1e40af" strokeWidth="7" strokeLinecap="round" />
              )}
            </svg>
            <p className="mt-2 text-center text-xs font-medium text-slate-500 dark:text-slate-500">
              {wrong === 0 ? 'İpucu: Her yanlış harfte parça eklenir.' : `Parça: ${parts[Math.min(wrong - 1, 5)]}`}
            </p>
          </div>

          <div className="flex-1 space-y-5">
            <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/80 px-4 py-5 text-center dark:border-slate-600 dark:bg-slate-900/50">
              <p className="font-mono text-2xl font-black tracking-[0.35em] text-slate-800 dark:text-slate-100 md:text-3xl">{masked}</p>
            </div>

            <AnimatePresence mode="wait">
              {won && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="games-pop flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-3 text-white shadow-lg"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20" aria-hidden="true">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-bold">Süper! Bildin!</p>
                    <p className="text-sm text-emerald-50">Kelime: {secret}</p>
                  </div>
                </motion.div>
              )}
              {lost && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-rose-400 to-orange-400 px-4 py-3 text-white shadow-lg"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20" aria-hidden="true">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-bold">Bir dahaki sefere!</p>
                    <p className="text-sm text-rose-50">Doğru kelime: {secret}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {ALPHABET.map((L, idx) => {
                const used = guessed.has(L);
                const isWrong = used && !secret.includes(L);
                const colorClass = LETTER_COLORS[idx % LETTER_COLORS.length];
                return (
                  <motion.button
                    key={L}
                    type="button"
                    disabled={used || lost || won}
                    onClick={() => guess(L)}
                    whileTap={{ scale: 0.9 }}
                    className={[
                      'h-11 min-w-[2.5rem] rounded-2xl text-sm font-black shadow-md transition',
                      used
                        ? isWrong
                          ? 'bg-slate-200 text-slate-400 line-through shadow-none'
                          : 'bg-emerald-500 text-white shadow-emerald-300/50'
                        : `${colorClass} shadow-lg`,
                    ].join(' ')}
                  >
                    {L}
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              type="button"
              onClick={newGame}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-300/50 md:w-auto md:px-10"
            >
              Yeni kelime — tekrar oyna
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
