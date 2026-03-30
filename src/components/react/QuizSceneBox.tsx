import type { QuizQuestion } from '../../types/content';

function SceneIcon() {
  return (
    <svg
      className="h-8 w-8 shrink-0 text-indigo-500 dark:text-indigo-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3A1.5 1.5 0 001.5 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
      />
    </svg>
  );
}

/** LGS tipi bağlam kutusu: metinle betimlenmiş sahne (emoji yerine ikon). */
export default function QuizSceneBox({ q }: { q: QuizQuestion }) {
  if (!q.sceneDescriptionTr?.trim()) return null;
  return (
    <div className="mb-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 to-sky-50/50 p-4 shadow-inner dark:border-indigo-500/30 dark:from-indigo-950/40 dark:to-slate-900/50 md:p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-indigo-800 dark:text-indigo-300/90">Bağlam</p>
      <div className="mt-2 flex flex-wrap items-start gap-3">
        <SceneIcon />
        <p className="min-w-0 flex-1 text-base font-medium leading-relaxed text-slate-800 dark:text-slate-200 md:text-lg">
          {q.sceneDescriptionTr}
        </p>
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
        Metin tabanlı bağlam; sınavdaki görsel kutusu gibi düşünün.
      </p>
    </div>
  );
}
