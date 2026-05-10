import React, { useEffect, useRef } from 'react';
import { useHandTracking } from './hooks/useHandTracking.js';
import { useSpeech } from './hooks/useSpeech.js';
import { WebcamView } from './components/WebcamView.jsx';
import { TranslationDisplay } from './components/TranslationDisplay.jsx';
import { GestureCards } from './components/GestureCards.jsx';
import { StatusPill } from './components/StatusPill.jsx';
import { GESTURE_CATALOG } from './utils/gestureRecognition.js';

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const { status, error, gesture, handPresent } = useHandTracking({
    videoRef,
    canvasRef,
    enabled: true,
  });
  const speech = useSpeech();

  useEffect(() => {
    if (!gesture) return;
    const entry = GESTURE_CATALOG.find((g) => g.id === gesture.id);
    if (entry) speech.speak(entry.speech);
  }, [gesture, speech]);

  return (
    <div className="min-h-full">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <Header status={status} speech={speech} />

        <main className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="flex flex-col gap-4">
            <WebcamView
              ref={videoRef}
              canvasRef={canvasRef}
              status={status}
              gesture={gesture}
              error={error}
            />
            <Hint status={status} handPresent={handPresent} />
          </section>

          <aside className="flex flex-col gap-4">
            <TranslationDisplay gesture={gesture} />
            <SpeechCard speech={speech} gesture={gesture} />
          </aside>
        </main>

        <section className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-ink-900">
                Supported gestures
              </h2>
              <p className="text-sm text-ink-500">
                Six common signs, recognized from MediaPipe hand landmarks.
              </p>
            </div>
          </div>
          <GestureCards activeId={gesture?.id} />
        </section>

        <Footer />
      </div>
    </div>
  );
}

function Header({ status, speech }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Logo />
        <div>
          <div className="text-sm font-semibold tracking-tight text-ink-900">
            Sign Translator
          </div>
          <div className="text-xs text-ink-500">
            Real-time gesture to text & speech
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <StatusPill status={status} />
        <button
          onClick={speech.toggle}
          disabled={!speech.supported}
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors ${
            speech.enabled
              ? 'bg-ink-900 text-white ring-ink-900'
              : 'bg-white text-ink-700 ring-ink-200 hover:bg-ink-50'
          } ${!speech.supported ? 'opacity-50' : ''}`}
          title={
            speech.supported
              ? 'Toggle voice output'
              : 'Speech synthesis not supported in this browser'
          }
        >
          <SpeakerIcon muted={!speech.enabled} className="h-3.5 w-3.5" />
          {speech.enabled ? 'Voice on' : 'Voice off'}
        </button>
      </div>
    </header>
  );
}

function Hint({ status, handPresent }) {
  let text;
  if (status === 'permission-denied') {
    text = 'Enable camera permissions and refresh to continue.';
  } else if (status === 'initializing') {
    text = 'Loading the hand tracking model — this only happens once.';
  } else if (!handPresent) {
    text = 'Hold one hand up to the camera, palm visible, well lit.';
  } else {
    text = 'Hold a gesture steady for a moment to confirm the translation.';
  }
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm text-ink-500 shadow-soft ring-1 ring-ink-200/60">
      <InfoIcon className="h-4 w-4 text-ink-400" />
      <span>{text}</span>
    </div>
  );
}

function SpeechCard({ speech, gesture }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-soft ring-1 ring-ink-200/60">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-400">
            Voice output
          </div>
          <div className="mt-1 text-sm text-ink-700">
            {speech.supported
              ? speech.enabled
                ? 'Speaking each recognized gesture aloud.'
                : 'Voice is muted. Recognition continues silently.'
              : 'Speech synthesis is not supported in this browser.'}
          </div>
        </div>
        <span
          className={`mt-1 inline-flex h-2 w-2 flex-shrink-0 rounded-full ${
            speech.enabled && speech.supported
              ? 'bg-emerald-500'
              : 'bg-ink-300'
          }`}
        />
      </div>
      <div className="mt-4 rounded-2xl bg-ink-50 px-4 py-3 text-sm text-ink-600">
        Last spoken:{' '}
        <span className="font-medium text-ink-900">
          {gesture
            ? GESTURE_CATALOG.find((g) => g.id === gesture.id)?.speech ?? '—'
            : '—'}
        </span>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-2 text-center text-xs text-ink-400">
      Built with MediaPipe Hands · Web Speech API · runs entirely in your browser
    </footer>
  );
}

function Logo() {
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-ink-900 text-white shadow-soft">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 4v9" />
        <path d="M12 3v10" />
        <path d="M15 4v9" />
        <path d="M18 6v7" />
        <path d="M6 9v4a6 6 0 0 0 6 6 6 6 0 0 0 6-6" />
      </svg>
    </div>
  );
}

function SpeakerIcon({ muted, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      {muted ? (
        <>
          <path d="M22 9l-6 6" />
          <path d="M16 9l6 6" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

function InfoIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8h.01" />
      <path d="M11 12h1v4h1" />
    </svg>
  );
}
