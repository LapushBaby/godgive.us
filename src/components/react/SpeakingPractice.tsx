import { useEffect, useMemo, useRef, useState } from 'react';

type Scenario = {
  title: string;
  prompt: string;
  targetPhrases: string[];
};

const DEFAULTS: Scenario[] = [
  {
    title: 'Tanışma',
    prompt: 'Kendinizi tanıtın: isim, yaş, iki hobiniz.',
    targetPhrases: ['My name is', 'I am', 'years old', 'I like'],
  },
  {
    title: 'Okul günü',
    prompt: 'Tipik bir okul gününüzü anlatın (3–4 cümle).',
    targetPhrases: ['I usually', 'After school', 'In the evening'],
  },
  {
    title: 'Davet',
    prompt: 'Arkadaşınızı hafta sonu bir etkinliğe davet edin.',
    targetPhrases: ['Would you like', 'How about', "I'm sorry, I can't"],
  },
];

type Props = {
  scenarios?: Scenario[];
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: { 0: { 0: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  abort: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export default function SpeakingPractice({ scenarios = DEFAULTS }: Props) {
  const [i, setI] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const sc = scenarios[i] ?? scenarios[0] ?? DEFAULTS[0];

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
    };
  }, []);

  const start = () => {
    if (typeof window === 'undefined') return;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    try {
      recognitionRef.current?.abort();
    } catch {
      /* ignore */
    }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = 'en-GB';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev: { results: { 0: { 0: { transcript: string } } } }) => {
      const text = ev.results[0][0].transcript;
      setTranscript(text);
    };
    rec.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    rec.onerror = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    setTranscript('');
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setSupported(false);
      recognitionRef.current = null;
    }
  };

  const hints = useMemo(() => sc.targetPhrases.join(' · '), [sc]);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-slate-900">Konuşma pratiği</h3>
        <div className="flex gap-2">
          {scenarios.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setI(k);
                setTranscript('');
              }}
              className={[
                'rounded-lg px-3 py-1 text-xs font-semibold',
                k === i ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700',
              ].join(' ')}
            >
              {k + 1}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 font-medium text-indigo-900">{sc.title}</p>
      <p className="mt-2 text-sm text-slate-700">{sc.prompt}</p>
      <p className="mt-3 text-xs text-slate-500">
        İpucu kelimeleri: <span className="font-medium text-slate-700">{hints}</span>
      </p>

      {!supported && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Tarayıcınız konuşma tanımayı desteklemiyor. Yine de sesli prova için yüksek sesle okuyun; öğretmeninizle çalışın.
        </p>
      )}

      <button
        type="button"
        onClick={start}
        disabled={listening}
        className="mt-4 rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-teal-700 disabled:opacity-60"
      >
        {listening ? 'Dinleniyor… (İngilizce konuşun)' : 'Mikrofon: İngilizce konuş'}
      </button>

      {transcript && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-500">Algılanan metin</p>
          <p className="mt-1 text-sm text-slate-800">{transcript}</p>
          <p className="mt-2 text-xs text-slate-500">
            Not: Tanıma hataları olabilir. Amaç telaffuz ve akıcılık pratiğidir.
          </p>
        </div>
      )}
    </div>
  );
}
