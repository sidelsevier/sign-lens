import React from 'react';

const STATUS_COPY = {
  initializing: { label: 'Starting camera', tone: 'warn' },
  ready: { label: 'Camera ready', tone: 'idle' },
  detecting: { label: 'Detecting gesture', tone: 'live' },
  'no-hand': { label: 'No hand detected', tone: 'warn' },
  'permission-denied': { label: 'Camera blocked', tone: 'error' },
  error: { label: 'Camera error', tone: 'error' },
};

const TONE_STYLES = {
  idle: 'bg-ink-100 text-ink-700',
  live: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  warn: 'bg-amber-50 text-amber-700 ring-amber-200/70',
  error: 'bg-rose-50 text-rose-700 ring-rose-200/70',
};

const DOT_STYLES = {
  idle: 'bg-ink-400',
  live: 'bg-emerald-500 animate-pulse-dot',
  warn: 'bg-amber-500',
  error: 'bg-rose-500',
};

export function StatusPill({ status }) {
  const { label, tone } = STATUS_COPY[status] ?? STATUS_COPY.initializing;
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset ring-ink-200/70 transition-colors ${TONE_STYLES[tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[tone]}`} />
      {label}
    </div>
  );
}
