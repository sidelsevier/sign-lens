import React from 'react';
import { GESTURE_CATALOG } from '../utils/gestureRecognition.js';

const labelFor = (id) => GESTURE_CATALOG.find((g) => g.id === id)?.label ?? '';

export const WebcamView = React.forwardRef(function WebcamView(
  { canvasRef, status, gesture, error },
  videoRef
) {
  const overlayMessage = (() => {
    if (status === 'permission-denied') {
      return {
        title: 'Camera access denied',
        body: 'Allow camera access in your browser to start translating gestures.',
      };
    }
    if (status === 'error') {
      return {
        title: 'Camera unavailable',
        body: error?.message ?? 'We couldn’t start the camera. Please retry.',
      };
    }
    if (status === 'initializing') {
      return { title: 'Starting camera…', body: 'Preparing hand tracking model.' };
    }
    return null;
  })();

  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-ink-900 shadow-card ring-1 ring-ink-200/60">
      <div className="relative aspect-video w-full">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 h-full w-full -scale-x-100 object-cover"
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100"
        />

        {/* corner brackets */}
        <CornerBrackets />

        {/* gesture label */}
        {gesture && (
          <div
            key={gesture.t}
            className="absolute left-1/2 top-6 -translate-x-1/2 animate-fade-up"
          >
            <div className="rounded-full bg-white/95 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-ink-700 shadow-soft ring-1 ring-ink-200/70">
              {labelFor(gesture.id)}
            </div>
          </div>
        )}

        {overlayMessage && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink-900/70 backdrop-blur-sm">
            <div className="mx-6 max-w-sm rounded-2xl bg-white p-6 text-center shadow-card">
              <div className="text-sm font-semibold text-ink-900">
                {overlayMessage.title}
              </div>
              <div className="mt-1 text-sm text-ink-500">
                {overlayMessage.body}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

function CornerBrackets() {
  const corner =
    'absolute h-6 w-6 border-white/70 transition-opacity duration-300';
  return (
    <>
      <div className={`${corner} left-4 top-4 border-l-2 border-t-2 rounded-tl-md`} />
      <div className={`${corner} right-4 top-4 border-r-2 border-t-2 rounded-tr-md`} />
      <div className={`${corner} bottom-4 left-4 border-b-2 border-l-2 rounded-bl-md`} />
      <div className={`${corner} bottom-4 right-4 border-b-2 border-r-2 rounded-br-md`} />
    </>
  );
}
