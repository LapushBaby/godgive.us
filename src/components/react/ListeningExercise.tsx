import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { ListeningBlock } from '../../types/content';

type Props = {
  block: ListeningBlock;
};

function splitSentences(text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const parts = t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  return parts.length ? parts : [t];
}

function KidsWaveform({ active }: { active: boolean }) {
  return (
    <div className="flex h-12 items-end justify-center gap-1.5" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.div
          key={i}
          className="w-2 rounded-full bg-white/90 shadow-sm"
          animate={
            active
              ? { height: [10, 36, 14, 40, 12, 28, 10] }
              : { height: 10 }
          }
          transition={
            active
              ? { repeat: Infinity, duration: 1.1, ease: 'easeInOut', delay: i * 0.08 }
              : { duration: 0.2 }
          }
          style={{ height: 10 }}
        />
      ))}
    </div>
  );
}

function ThemedAudioFilePlayer({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [dur, setDur] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const onTime = () => setT(a.currentTime);
    const onMeta = () => setDur(Number.isFinite(a.duration) ? a.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('loadedmetadata', onMeta);
    a.addEventListener('durationchange', onMeta);
    a.addEventListener('play', onPlay);
    a.addEventListener('pause', onPause);
    a.addEventListener('ended', onEnded);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('loadedmetadata', onMeta);
      a.removeEventListener('durationchange', onMeta);
      a.removeEventListener('play', onPlay);
      a.removeEventListener('pause', onPause);
      a.removeEventListener('ended', onEnded);
    };
  }, [src]);

  const progress = dur > 0 ? Math.min(1, t / dur) : 0;

  const seek = (ratio: number) => {
    const a = ref.current;
    if (!a || !dur) return;
    a.currentTime = ratio * dur;
  };

  const skip = (sec: number) => {
    const a = ref.current;
    if (!a) return;
    const next = Math.max(0, Math.min(dur || a.duration || 0, a.currentTime + sec));
    a.currentTime = next;
  };

  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    void (a.paused ? a.play() : a.pause());
  };

  const fmt = (s: number) => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className="touch-manipulation overflow-hidden rounded-[2rem] border-4 border-white/90 bg-gradient-to-br from-sky-400 via-indigo-400 to-violet-500 p-6 shadow-2xl shadow-indigo-500/30 md:p-8"
      role="region"
      aria-label="Ses dosyası oynatıcı"
    >
      <audio ref={ref} src={src} preload="metadata" className="sr-only" />
      <div className="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/25 shadow-inner backdrop-blur-sm">
            <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H2v6h4l5 4V5z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-white/90">Ses kaydı</p>
            <p className="mt-1 text-xs text-white/80">Durdur, geri sar veya 10 saniye atla — tahtaya dokun.</p>
          </div>
        </div>
        <KidsWaveform active={playing} />
      </div>

      <div className="mt-6">
        <div
          className="relative h-4 cursor-pointer rounded-full bg-black/20 touch-manipulation"
          role="slider"
          tabIndex={0}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="İlerleme"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') skip(5);
            if (e.key === 'ArrowLeft') skip(-5);
          }}
          onClick={(e) => {
            const el = e.currentTarget;
            const r = el.getBoundingClientRect();
            const ratio = (e.clientX - r.left) / r.width;
            seek(ratio);
          }}
        >
          <motion.div
            className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-amber-300 to-white"
            style={{ width: `${progress * 100}%` }}
            layout
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-semibold text-white/90">
          <span>{fmt(t)}</span>
          <span>{fmt(dur)}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:gap-4">
        <button
          type="button"
          onClick={() => skip(-10)}
          className="touch-pad flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-white/40 bg-white/20 px-4 text-2xl font-bold text-white shadow-lg transition hover:bg-white/30 active:scale-95"
          aria-label="On saniye geri sar"
          title="10 sn geri"
        >
          ⏪
        </button>
        <button
          type="button"
          onClick={toggle}
          className="touch-pad flex min-h-[72px] min-w-[72px] items-center justify-center rounded-full border-4 border-amber-200 bg-gradient-to-b from-amber-300 to-orange-400 text-4xl shadow-xl transition hover:brightness-105 active:scale-95"
          aria-label={playing ? 'Duraklat' : 'Oynat'}
        >
          {playing ? '⏸' : '▶'}
        </button>
        <button
          type="button"
          onClick={() => skip(10)}
          className="touch-pad flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-white/40 bg-white/20 px-4 text-2xl font-bold text-white shadow-lg transition hover:bg-white/30 active:scale-95"
          aria-label="On saniye ileri sar"
          title="10 sn ileri"
        >
          ⏩
        </button>
        <button
          type="button"
          onClick={() => {
            const a = ref.current;
            if (!a) return;
            a.pause();
            a.currentTime = 0;
          }}
          className="touch-pad flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-white/50 bg-rose-500/90 px-5 text-base font-bold text-white shadow-lg transition hover:bg-rose-600 active:scale-95"
        >
          ⏹ Durdur
        </button>
      </div>
    </div>
  );
}

type TtsMode = 'full' | 'sentence';

function SpeechPlayer({ transcript }: { transcript: string }) {
  const sentences = useMemo(() => splitSentences(transcript), [transcript]);
  const [mode, setMode] = useState<TtsMode>('full');
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ttsState, setTtsState] = useState<'idle' | 'playing' | 'paused'>('idle');

  const canTts = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const speakText = useCallback((text: string) => {
    if (!canTts || !text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    u.rate = 0.92;
    setProgress(0);

    u.onstart = () => {
      setTtsState('playing');
    };
    u.onboundary = (e) => {
      const len = text.length || 1;
      const at = Math.min(len, (e.charIndex || 0) + (e.charLength || 0));
      setProgress(at / len);
    };
    u.onend = () => {
      setTtsState('idle');
      setProgress(1);
    };
    u.onerror = () => {
      setTtsState('idle');
    };

    window.speechSynthesis.speak(u);
  }, [canTts]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentSentence = sentences[sentenceIdx] ?? '';

  const startOrResume = useCallback(() => {
    if (!canTts) return;
    if (ttsState === 'playing') {
      try {
        window.speechSynthesis.pause();
        setTtsState('paused');
      } catch {
        window.speechSynthesis.cancel();
        setTtsState('idle');
        setProgress(0);
      }
      return;
    }
    if (ttsState === 'paused') {
      try {
        window.speechSynthesis.resume();
        setTtsState('playing');
      } catch {
        const text = mode === 'full' ? transcript : currentSentence;
        speakText(text);
      }
      return;
    }
    const text = mode === 'full' ? transcript : currentSentence;
    speakText(text);
  }, [canTts, ttsState, mode, transcript, currentSentence, speakText]);

  const rewindToStart = useCallback(() => {
    if (!canTts) return;
    window.speechSynthesis.cancel();
    setTtsState('idle');
    setProgress(0);
  }, [canTts]);

  const stopFull = useCallback(() => {
    if (!canTts) return;
    window.speechSynthesis.cancel();
    setTtsState('idle');
    setProgress(0);
  }, [canTts]);

  const prevSentence = useCallback(() => {
    if (sentenceIdx <= 0) return;
    window.speechSynthesis.cancel();
    setTtsState('idle');
    setSentenceIdx((i) => i - 1);
    setProgress(0);
  }, [sentenceIdx]);

  const nextSentence = useCallback(() => {
    if (sentenceIdx >= sentences.length - 1) return;
    window.speechSynthesis.cancel();
    setTtsState('idle');
    setSentenceIdx((i) => i + 1);
    setProgress(0);
  }, [sentenceIdx, sentences.length]);

  const showPulseBar = ttsState === 'playing' && progress < 0.04;
  const barWidth = `${Math.min(100, progress * 100)}%`;

  if (!canTts) {
    return (
      <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Bu tarayıcıda sesli okuma desteklenmiyor. Metni aşağıdan okuyabilirsiniz.
      </p>
    );
  }

  return (
    <div
      className="touch-manipulation overflow-hidden rounded-[2rem] border-4 border-white/90 bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 p-6 shadow-2xl shadow-teal-500/30 md:p-8"
      role="region"
      aria-label="İngilizce sesli dinleme"
    >
      <div className="flex flex-col items-center gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/25 shadow-inner backdrop-blur-sm">
            <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 18v-6a9 9 0 0118 0v6" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h1a2 2 0 012 2v3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H5a2 2 0 00-2 2v3z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-white/95">Sesli dinleme</p>
            <p className="mt-1 text-xs leading-snug text-white/85">
              İngilizce ses (cihaz sesi açık olsun). Duraklat, başa sar veya cümle cümle dinle.
            </p>
          </div>
        </div>
        <KidsWaveform active={ttsState === 'playing'} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('full');
            rewindToStart();
          }}
          className={`touch-pad rounded-xl px-4 py-2 text-sm font-bold shadow-md transition ${
            mode === 'full' ? 'bg-white text-teal-800' : 'bg-white/20 text-white hover:bg-white/30'
          }`}
        >
          Tüm metin
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('sentence');
            setSentenceIdx(0);
            rewindToStart();
          }}
          className={`touch-pad rounded-xl px-4 py-2 text-sm font-bold shadow-md transition ${
            mode === 'sentence' ? 'bg-white text-teal-800' : 'bg-white/20 text-white hover:bg-white/30'
          }`}
        >
          Cümle cümle
        </button>
      </div>

      {mode === 'sentence' && sentences.length > 1 && (
        <p className="mt-3 text-center text-sm font-semibold text-white/95">
          Cümle {sentenceIdx + 1} / {sentences.length}
        </p>
      )}

      <div className="mt-4">
        <div className="relative h-4 overflow-hidden rounded-full bg-black/20">
          {showPulseBar ? (
            <motion.div
              className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-amber-300/80 to-white/90"
              animate={{ x: ['-30%', '130%'] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
            />
          ) : (
            <motion.div
              className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-amber-300 to-white"
              style={{ width: barWidth }}
              layout
            />
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:gap-4">
        <button
          type="button"
          onClick={rewindToStart}
          className="touch-pad flex min-h-[56px] min-w-[56px] items-center justify-center rounded-2xl border-2 border-white/40 bg-white/20 px-3 text-white shadow-lg transition hover:bg-white/30 active:scale-95"
          aria-label="Başa sar"
          title="Başa sar"
        >
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 6h2v12H6V6zm3.5 6l8.5-6v12l-8.5-6z" />
          </svg>
        </button>

        {mode === 'sentence' && (
          <button
            type="button"
            onClick={prevSentence}
            disabled={sentenceIdx <= 0}
            className="touch-pad min-h-[52px] rounded-2xl border-2 border-white/35 bg-white/15 px-4 text-sm font-bold text-white disabled:opacity-40"
          >
            ◀ Önceki cümle
          </button>
        )}

        <button
          type="button"
          onClick={startOrResume}
          className="touch-pad flex min-h-[72px] min-w-[72px] items-center justify-center rounded-full border-4 border-amber-200 bg-gradient-to-b from-amber-300 to-orange-400 text-4xl shadow-xl transition hover:brightness-105 active:scale-95"
          aria-label={ttsState === 'playing' ? 'Duraklat' : ttsState === 'paused' ? 'Sürdür' : 'Oynat'}
        >
          {ttsState === 'playing' ? '⏸' : '▶'}
        </button>

        {mode === 'sentence' && (
          <button
            type="button"
            onClick={nextSentence}
            disabled={sentenceIdx >= sentences.length - 1}
            className="touch-pad min-h-[52px] rounded-2xl border-2 border-white/35 bg-white/15 px-4 text-sm font-bold text-white disabled:opacity-40"
          >
            Sonraki cümle ▶
          </button>
        )}

        <button
          type="button"
          onClick={stopFull}
          className="touch-pad flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-white/50 bg-rose-500/90 px-5 text-base font-bold text-white shadow-lg transition hover:bg-rose-600 active:scale-95"
        >
          ⏹ Durdur
        </button>
      </div>
    </div>
  );
}

export default function ListeningExercise({ block }: Props) {
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);

  const q = block.questions[idx];

  const check = () => {
    if (choice === null || !q) return;
    if (choice === q.correct) setScore((s) => s + 1);
    setRevealed(true);
  };

  const next = () => {
    if (idx + 1 < block.questions.length) {
      setIdx((i) => i + 1);
      setChoice(null);
      setRevealed(false);
    }
  };

  if (!block.questions.length) return null;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
        <h3 className="text-xl font-bold text-slate-900 md:text-2xl">{block.title}</h3>
        <p className="mt-2 text-sm text-slate-600">
          Önce dinleyin; isterseniz metni transcript kutusundan sonra açın. Sorular altta.
        </p>

        <div className="mt-6">
          {block.audioUrl ? (
            <ThemedAudioFilePlayer src={block.audioUrl} />
          ) : (
            <SpeechPlayer transcript={block.transcript} />
          )}
        </div>

        <details className="mt-8 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/90 p-5">
          <summary className="cursor-pointer text-base font-bold text-slate-800 touch-manipulation">
            Metni göster (transcript)
          </summary>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-700">{block.transcript}</p>
        </details>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/90 p-6 shadow-[var(--shadow-soft)] md:p-8">
        <p className="text-sm font-bold uppercase tracking-wide text-indigo-600">Anlama soruları</p>
        <p className="mt-1 text-sm text-slate-500">
          Soru {idx + 1} / {block.questions.length}
        </p>
        <p className="mt-4 text-lg font-semibold text-slate-900 md:text-xl">{q?.question}</p>
        <div className="mt-4 space-y-3">
          {q?.options.map((opt, i) => (
            <button
              key={`${idx}-${opt}`}
              type="button"
              disabled={revealed}
              onClick={() => !revealed && setChoice(i)}
              className={[
                'touch-pad w-full rounded-2xl border-2 px-5 py-4 text-left text-base transition md:text-lg',
                revealed
                  ? i === q.correct
                    ? 'border-emerald-500 bg-emerald-50'
                    : choice === i
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-slate-200 opacity-70'
                  : choice === i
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
            className="touch-pad mt-6 min-h-[52px] rounded-2xl bg-slate-900 px-8 text-base font-bold text-white disabled:opacity-40"
          >
            Kontrol et
          </button>
        ) : (
          <div className="mt-6 space-y-4">
            {q?.explanationTr && (
              <div>
                <p className="text-sm font-bold text-emerald-800">Doğru cevap gerekçesi</p>
                <p className="mt-1 text-base text-slate-700">{q.explanationTr}</p>
              </div>
            )}
            {choice !== null && choice !== q?.correct && q && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/90 p-3">
                <p className="text-sm font-bold text-rose-900">Seçtiğiniz şık</p>
                <p className="mt-1 text-base text-slate-800">
                  {q.wrongExplanationTr?.[choice]?.trim()
                    ? q.wrongExplanationTr[choice]
                    : 'Bu şık metin veya dilbilgisi açısından doğru cevaba uymuyor; yukarıdaki gerekçeye bakın.'}
                </p>
              </div>
            )}
            {idx + 1 < block.questions.length ? (
              <button
                type="button"
                onClick={next}
                className="touch-pad min-h-[52px] rounded-2xl bg-indigo-600 px-8 text-base font-bold text-white shadow-lg"
              >
                Sonraki soru
              </button>
            ) : (
              <p className="text-xl font-bold text-emerald-800">
                Skor: {score} / {block.questions.length}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
