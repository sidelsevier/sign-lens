import React from 'react';
import { GESTURE_CATALOG } from '../utils/gestureRecognition.js';

export function TranslationDisplay({ gesture }) {
  const entry = gesture
    ? GESTURE_CATALOG.find((g) => g.id === gesture.id)
    : null;

  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-card ring-1 ring-ink-200/60">
      <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink-400">
        Translation
      </div>
      <div className="mt-3 min-h-[64px] flex items-center justify-center">
        {entry ? (
          <div
            key={gesture.t}
            className="animate-fade-up text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl"
          >
            {entry.label}
          </div>
        ) : (
          <div className="text-2xl font-medium text-ink-300 sm:text-3xl">
            Show a gesture to translate
          </div>
        )}
      </div>
      {entry && (
        <div className="mt-2 text-sm text-ink-500">{entry.description}</div>
      )}
    </div>
  );
}
