import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Thin wrapper around the Web Speech API. Prevents queueing duplicate
 * utterances and exposes a single `speak` function plus a toggle.
 */
export function useSpeech() {
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [enabled, setEnabled] = useState(true);
  const lastRef = useRef({ text: null, t: 0 });

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = useCallback(
    (text) => {
      if (!supported || !enabled || !text) return;
      const now = performance.now();
      // Avoid replaying the same phrase within 1.5s.
      if (lastRef.current.text === text && now - lastRef.current.t < 1500) {
        return;
      }
      lastRef.current = { text, t: now };
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1;
      u.pitch = 1;
      u.volume = 1;
      synth.speak(u);
    },
    [enabled, supported]
  );

  const toggle = useCallback(() => {
    setEnabled((v) => {
      if (v && supported) window.speechSynthesis.cancel();
      return !v;
    });
  }, [supported]);

  return { speak, enabled, toggle, supported };
}
