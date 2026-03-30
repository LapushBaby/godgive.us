import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Unit } from '../../types/content';
import FlashcardDeck from './FlashcardDeck.tsx';
import ListeningExercise from './ListeningExercise.tsx';
import QuizPool from './QuizPool.tsx';
import { IconBookStub, IconBridge, IconHangman, IconTabooCard } from './GameCardIcons.tsx';

type TabId = 'konu' | 'kelimeler' | 'dinleme' | 'oyunlar' | 'roleplay' | 'cikmis' | 'test';
type TestSub = 'grammar' | 'vocab' | 'mixed';

type Props = {
  unit: Unit;
  grade: string;
  gradeTitle: string;
};

const TAB_LABELS: Record<TabId, string> = {
  konu: 'Konu anlatımı',
  kelimeler: 'Kelime kartları',
  dinleme: 'Dinleme',
  oyunlar: 'Oyunlar',
  roleplay: 'Roleplay',
  cikmis: 'Çıkmış / format',
  test: 'Testler',
};

const UNIT_TEST_COUNT = 40;

export default function UnitView({ unit, grade, gradeTitle }: Props) {
  const [tab, setTab] = useState<TabId>('konu');
  const [testSub, setTestSub] = useState<TestSub>('grammar');
  const [testSetId, setTestSetId] = useState(1);

  const isStub = !!unit.stub;

  const tabs = useMemo(() => {
    const base: TabId[] = ['konu', 'kelimeler', 'dinleme', 'oyunlar', 'roleplay', 'cikmis', 'test'];
    if (!unit.listening) return base.filter((t) => t !== 'dinleme');
    return base;
  }, [unit.listening]);

  const grammarPool = unit.grammarQuizzes ?? [];
  const vocabPool = unit.vocabQuizzes ?? [];
  const mixedPool = useMemo(() => [...grammarPool, ...vocabPool], [grammarPool, vocabPool]);

  const flashCards = useMemo(
    () =>
      (unit.vocabulary ?? []).map((v) => ({
        front: v.word,
        back: v.meaning,
        hint: v.example,
      })),
    [unit.vocabulary]
  );

  const gameLinks = {
    hangman: `/oyunlar/adam-asmaca/${grade}${unit.slug ? `?unite=${unit.slug}` : ''}`,
    taboo: `/oyunlar/taboo?sinif=${grade}`,
    match: `/oyunlar/kelime-oyunlari?sinif=${grade}${unit.slug ? `&unite=${unit.slug}` : ''}`,
  };

  if (isStub) {
    return (
      <div className="touch-pad rounded-3xl border-4 border-dashed border-amber-300 bg-amber-50/90 p-10 text-center dark:border-amber-700/50 dark:bg-amber-950/40 md:p-14">
        <IconBookStub />
        <p className="mt-4 text-lg text-amber-900 dark:text-amber-100">{unit.summary}</p>
        <a
          href={`/sinif/${grade}`}
          className="mt-10 inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-amber-900 px-10 py-3 text-lg font-bold text-white touch-manipulation"
        >
          Ünite listesine dön
        </a>
      </div>
    );
  }

  return (
    <div className="touch-pad">
      <div className="sticky top-0 z-20 -mx-2 mb-8 overflow-x-auto rounded-2xl border border-slate-200/80 bg-gradient-to-r from-indigo-500/10 via-fuchsia-500/10 to-amber-500/10 px-2 py-3 shadow-lg backdrop-blur-md dark:border-slate-700/80 dark:from-indigo-500/25 dark:via-fuchsia-500/15 dark:to-amber-500/15 md:mx-0">
        <div className="flex min-w-max gap-2 px-1 md:flex-wrap md:justify-center">
          {tabs.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={[
                'min-h-[48px] shrink-0 rounded-2xl px-5 py-3 text-sm font-bold transition touch-manipulation md:min-h-[52px] md:text-base',
                tab === id
                  ? 'bg-slate-900 text-white shadow-lg dark:bg-indigo-600'
                  : 'bg-white/90 text-slate-700 hover:bg-white dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-800',
              ].join(' ')}
            >
              {TAB_LABELS[id]}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="min-h-[320px]">
          {tab === 'konu' && (
            <div className="space-y-6">
              {unit.outcomesTr && unit.outcomesTr.length > 0 && (
                <div className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 shadow-inner">
                  <h3 className="font-display text-xl font-bold text-emerald-950 md:text-2xl">Kazanım odakları</h3>
                  <ul className="mt-4 list-inside list-disc space-y-2 text-base text-emerald-900 md:text-lg">
                    {unit.outcomesTr.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
              )}
              {unit.grammarNotes && unit.grammarNotes.length > 0 ? (
                unit.grammarNotes.map((section, i) => (
                  <article key={i} className="rounded-3xl border-2 border-indigo-100 bg-white/95 p-6 shadow-xl md:p-8">
                    <h3 className="font-display text-xl font-bold text-indigo-950 md:text-2xl">{section.title}</h3>
                    <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-800 md:text-lg">{section.body}</p>
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-4 space-y-2 rounded-2xl bg-indigo-50/80 p-4 text-base text-indigo-950 md:text-lg">
                        {section.bullets.map((b) => (
                          <li key={b} className="flex gap-2">
                            <span className="text-indigo-500">▸</span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))
              ) : (
                <p className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-slate-700">Bu ünite için konu notları yakında genişletilecek.</p>
              )}
              {unit.grammarTopics && unit.grammarTopics.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {unit.grammarTopics.map((t) => (
                    <span key={t} className="rounded-full bg-fuchsia-100 px-4 py-2 text-sm font-bold text-fuchsia-900">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'kelimeler' && (
            <div className="space-y-8">
              {flashCards.length > 0 ? (
                <FlashcardDeck cards={flashCards} title={`${unit.title} — kelime kartları`} />
              ) : (
                <p className="text-slate-600">Kelime listesi yakında.</p>
              )}
              {unit.vocabulary && unit.vocabulary.length > 0 && (
                <div className="overflow-hidden rounded-3xl border-2 border-slate-200 shadow-lg">
                  <table className="w-full text-left text-base">
                    <thead className="bg-slate-100 text-sm font-bold uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-4">Kelime</th>
                        <th className="px-4 py-4">Anlam</th>
                        <th className="hidden px-4 py-4 md:table-cell">Örnek</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {unit.vocabulary.map((v) => (
                        <tr key={v.word}>
                          <td className="px-4 py-4 font-bold text-indigo-900">{v.word}</td>
                          <td className="px-4 py-4 text-slate-800">{v.meaning}</td>
                          <td className="hidden px-4 py-4 text-slate-600 md:table-cell">{v.example ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'dinleme' && unit.listening && <ListeningExercise block={unit.listening} />}

          {tab === 'oyunlar' && (
            <div className="grid gap-6 md:grid-cols-3">
              <a
                href={gameLinks.hangman}
                className="flex min-h-[140px] flex-col items-center justify-center rounded-3xl border-4 border-sky-300 bg-gradient-to-br from-sky-100 to-blue-200 p-6 text-center font-bold text-slate-900 shadow-xl transition hover:scale-[1.02] touch-manipulation dark:border-sky-700 dark:from-slate-900 dark:to-slate-950 dark:text-slate-100"
              >
                <IconHangman />
                <span className="mt-2 text-lg">Adam asmaca</span>
                <span className="mt-1 text-xs font-normal text-slate-600 dark:text-slate-400">Bu ünite kelimeleriyle</span>
              </a>
              <a
                href={gameLinks.taboo}
                className="flex min-h-[140px] flex-col items-center justify-center rounded-3xl border-4 border-fuchsia-300 bg-gradient-to-br from-fuchsia-100 to-violet-200 p-6 text-center font-bold text-slate-900 shadow-xl transition hover:scale-[1.02] touch-manipulation dark:border-fuchsia-800 dark:from-slate-900 dark:to-slate-950 dark:text-slate-100"
              >
                <IconTabooCard />
                <span className="mt-2 text-lg">Taboo</span>
                <span className="mt-1 text-xs font-normal text-slate-600 dark:text-slate-400">Sınıf kelime havuzu</span>
              </a>
              <a
                href={gameLinks.match}
                className="flex min-h-[140px] flex-col items-center justify-center rounded-3xl border-4 border-teal-300 bg-gradient-to-br from-teal-100 to-emerald-200 p-6 text-center font-bold text-slate-900 shadow-xl transition hover:scale-[1.02] touch-manipulation dark:border-teal-800 dark:from-slate-900 dark:to-slate-950 dark:text-slate-100"
              >
                <IconBridge />
                <span className="mt-2 text-lg">Kelime köprüsü</span>
                <span className="mt-1 text-xs font-normal text-slate-600 dark:text-slate-400">Eşleştirme</span>
              </a>
            </div>
          )}

          {tab === 'roleplay' && (!unit.roleplayScenarios || unit.roleplayScenarios.length === 0) && (
            <p className="rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center text-lg text-slate-600">
              Bu ünite için roleplay senaryosu henüz eklenmedi.
            </p>
          )}

          {tab === 'roleplay' && unit.roleplayScenarios && unit.roleplayScenarios.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2">
              {unit.roleplayScenarios.map((r) => (
                <article key={r.title} className="rounded-3xl border-4 border-teal-200 bg-gradient-to-br from-white to-teal-50 p-6 shadow-xl md:p-8">
                  <h3 className="font-display text-xl font-bold text-teal-950 md:text-2xl">{r.title}</h3>
                  <p className="mt-3 text-base text-slate-700">{r.contextTr}</p>
                  <div className="mt-6 space-y-4 rounded-2xl bg-white/80 p-4 text-base">
                    <p>
                      <span className="font-black text-indigo-700">A:</span> {r.roleA}
                    </p>
                    <p>
                      <span className="font-black text-violet-700">B:</span> {r.roleB}
                    </p>
                  </div>
                  {r.usefulPhrases.length > 0 && (
                    <ul className="mt-4 list-inside list-disc space-y-1 text-base text-slate-800">
                      {r.usefulPhrases.map((ph) => (
                        <li key={ph}>{ph}</li>
                      ))}
                    </ul>
                  )}
                  {r.timeLimitSec && <p className="mt-4 text-sm font-semibold text-slate-500">Süre önerisi: ~{r.timeLimitSec} sn</p>}
                </article>
              ))}
            </div>
          )}

          {tab === 'cikmis' && (
            <div>
              <p className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 md:text-base">
                Aşağıdakiler <strong>LGS tipi özgün örnek sorulardır</strong>; gerçek sınav kopyası değildir. &quot;Yeni tur&quot; ile havuz karışır.
              </p>
              <QuizPool pool={unit.examQuestions ?? []} title="Parça / format soruları" pickCount={8} />
            </div>
          )}

          {tab === 'test' && (
            <div className="space-y-6">
              <p className="rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-sm text-indigo-950 md:text-base">
                Her test numarası bu ünite için <strong>10 soruluk sabit bir set</strong> seçer (aynı numarayı seçince aynı sorular). Havuz: gramer, kelime veya
                karışık. Havuz küçükse otomatik olarak mevcut tüm sorular kullanılır.
              </p>
              <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-2">
                {(
                  [
                    ['grammar', 'Gramer'],
                    ['vocab', 'Kelime'],
                    ['mixed', 'Karışık'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTestSub(id)}
                    className={[
                      'min-h-[48px] flex-1 rounded-xl px-4 py-3 text-sm font-bold touch-manipulation md:text-base',
                      testSub === id ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-700',
                    ].join(' ')}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div>
                <p className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Ünite testi (1–40)</p>
                <div className="flex max-h-[200px] flex-wrap gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 md:max-h-none">
                  {Array.from({ length: UNIT_TEST_COUNT }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTestSetId(n)}
                      className={[
                        'min-h-[44px] min-w-[44px] rounded-lg px-2 py-1 text-sm font-bold touch-manipulation',
                        testSetId === n ? 'bg-slate-900 text-white shadow' : 'border border-slate-200 bg-slate-50 text-slate-800',
                      ].join(' ')}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              {testSub === 'grammar' && (
                <QuizPool
                  key={`g-${testSetId}`}
                  pool={grammarPool}
                  title={`Gramer · Test ${testSetId}`}
                  pickCount={10}
                  seedKey={`${grade}-${unit.slug}-gram-${testSetId}`}
                />
              )}
              {testSub === 'vocab' && (
                <QuizPool
                  key={`v-${testSetId}`}
                  pool={vocabPool}
                  title={`Kelime · Test ${testSetId}`}
                  pickCount={10}
                  seedKey={`${grade}-${unit.slug}-vocab-${testSetId}`}
                />
              )}
              {testSub === 'mixed' && (
                <QuizPool
                  key={`m-${testSetId}`}
                  pool={mixedPool}
                  title={`Karışık · Test ${testSetId}`}
                  pickCount={10}
                  seedKey={`${grade}-${unit.slug}-mix-${testSetId}`}
                />
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="mt-10 text-center text-xs text-slate-500">{gradeTitle} · {unit.title}</p>
    </div>
  );
}
