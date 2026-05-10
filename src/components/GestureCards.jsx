import React from 'react';
import { GESTURE_CATALOG } from '../utils/gestureRecognition.js';

const ICONS = {
  HELLO: HelloIcon,
  THANK_YOU: ThankYouIcon,
  BYE: ByeIcon,
  I_LOVE_YOU: ILoveYouIcon,
  YES: YesIcon,
  NO: NoIcon,
};

export function GestureCards({ activeId }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {GESTURE_CATALOG.map((g) => {
        const Icon = ICONS[g.id] ?? DotIcon;
        const isActive = activeId === g.id;
        return (
          <div
            key={g.id}
            className={`group rounded-2xl border bg-white p-4 transition-all duration-300 ${
              isActive
                ? 'border-ink-900 shadow-card -translate-y-0.5'
                : 'border-ink-200/70 shadow-soft hover:-translate-y-0.5 hover:border-ink-300'
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                isActive ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-700'
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-3 text-sm font-semibold text-ink-900">
              {g.label}
            </div>
            <div className="mt-1 text-xs leading-relaxed text-ink-500">
              {g.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DotIcon(props) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
      <circle cx="10" cy="10" r="3" />
    </svg>
  );
}

const baseStroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function HelloIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M9 4v9" />
      <path d="M12 3v10" />
      <path d="M15 4v9" />
      <path d="M18 6v7" />
      <path d="M6 9v4a6 6 0 0 0 6 6 6 6 0 0 0 6-6" />
      <path d="M3.5 8c.8-.8 1.7-.8 2.5 0" />
      <path d="M18 8c.8-.8 1.7-.8 2.5 0" />
    </svg>
  );
}

function ThankYouIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M8 6v6" />
      <path d="M11 5v7" />
      <path d="M14 5v7" />
      <path d="M17 7v5" />
      <path d="M5 9v3a6 6 0 0 0 6 6h2" />
      <path d="M14 18l3-2" />
      <path d="M17 16l3 1" />
    </svg>
  );
}

function ByeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M9 5v8" />
      <path d="M12 4v9" />
      <path d="M15 4v9" />
      <path d="M18 6v7" />
      <path d="M6 9v4a6 6 0 0 0 6 6 6 6 0 0 0 6-6" />
      <path d="M3 6c1.4 1.2 1.4 2.8 0 4" />
      <path d="M21 6c-1.4 1.2-1.4 2.8 0 4" />
    </svg>
  );
}

function ILoveYouIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M8 4v9" />
      <path d="M11 8c0 1 .5 1.5 1.5 1.5S14 9 14 8" />
      <path d="M14 8c0 1 .5 1.5 1.5 1.5S17 9 17 8" />
      <path d="M19 5v8" />
      <path d="M5 9c-.6.6-.6 1.4 0 2" />
      <path d="M6 11v2a6 6 0 0 0 6 6 6 6 0 0 0 6-6" />
    </svg>
  );
}

function YesIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M7 11c0-2 1-3 3-3h4c2 0 3 1 3 3v3a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z" />
      <path d="M10 8V6" />
      <path d="M13 8V6" />
      <path d="M12 3v2" />
      <path d="M9 19l1 2" />
      <path d="M14 19l-1 2" />
    </svg>
  );
}

function NoIcon(props) {
  return (
    <svg viewBox="0 0 24 24" {...baseStroke} {...props}>
      <path d="M9 4v9" />
      <path d="M12 3v10" />
      <path d="M15 7v6" />
      <path d="M18 8v5" />
      <path d="M6 10v3a6 6 0 0 0 6 6h2" />
      <path d="M4 5l16 14" />
    </svg>
  );
}
