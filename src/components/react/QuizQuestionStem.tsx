import type { QuizQuestion } from '../../types/content';
import QuizSceneBox from './QuizSceneBox.tsx';

/**
 * Soru kökünden önce: isteğe bağlı görsel URL, sahne, okuma parçası.
 * Sıra: image → scene → reading → (soru parent’ta).
 */
export default function QuizQuestionStem({ q }: { q: QuizQuestion }) {
  const hasReading = Boolean(q.readingPassage?.trim());

  return (
    <>
      {q.imageUrl ? (
        <figure className="mb-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3 shadow-inner dark:border-slate-700 dark:bg-slate-900/80">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">Görsel</p>
          <img
            src={q.imageUrl}
            alt={q.imageAltTr ?? 'Soru görseli'}
            className="mx-auto max-h-56 w-auto max-w-full rounded-lg object-contain"
            loading="lazy"
            decoding="async"
          />
          {q.imageAltTr ? (
            <figcaption className="mt-2 text-center text-xs text-slate-600 dark:text-slate-400">{q.imageAltTr}</figcaption>
          ) : null}
        </figure>
      ) : null}

      <QuizSceneBox q={q} />

      {hasReading ? (
        <div className="mb-5 rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50/95 to-white p-4 shadow-inner dark:border-slate-700 dark:from-slate-900/60 dark:to-slate-950/80 md:p-6">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400">
            {q.readingPassageTitle?.trim() ?? 'Read the text below.'}
          </p>
          <div className="mt-3 max-h-[min(320px,50vh)] overflow-y-auto rounded-xl border border-slate-100 bg-white/90 p-4 text-base leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 md:text-lg">
            <p className="whitespace-pre-line">{q.readingPassage}</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
