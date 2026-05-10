import { useEffect, useRef, useState } from 'react';
import {
  pushMotionSample,
  recognizeGesture,
} from '../utils/gestureRecognition.js';

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/';

// Number of consecutive frames a gesture must be seen before being emitted.
const STABILITY_FRAMES = 6;

/**
 * Connects a video element + canvas overlay to MediaPipe Hands.
 * Returns the live status, the most-recent stable gesture, and refs.
 */
export function useHandTracking({ videoRef, canvasRef, enabled }) {
  const [status, setStatus] = useState('initializing');
  const [error, setError] = useState(null);
  const [gesture, setGesture] = useState(null);
  const [handPresent, setHandPresent] = useState(false);

  const handsRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const motionBufferRef = useRef([]);
  const candidateRef = useRef({ id: null, count: 0 });
  const lastEmittedRef = useRef({ id: null, t: 0 });

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;

    async function loadHands() {
      const mod = await import('@mediapipe/hands');
      const HandsCtor = mod.Hands || mod.default?.Hands || mod.default;
      const hands = new HandsCtor({
        locateFile: (file) => `${MEDIAPIPE_CDN}${file}`,
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });
      hands.onResults(handleResults);
      return hands;
    }

    function handleResults(results) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;

      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const hasHand =
        results.multiHandLandmarks && results.multiHandLandmarks.length > 0;

      if (hasHand) {
        const landmarks = results.multiHandLandmarks[0];
        drawLandmarks(ctx, landmarks, w, h);

        const wrist = landmarks[0];
        pushMotionSample(motionBufferRef.current, {
          x: wrist.x,
          y: wrist.y,
          t: performance.now(),
        });

        const detected = recognizeGesture(landmarks, motionBufferRef.current);
        applyStability(detected);
        setHandPresent(true);
        setStatus('detecting');
      } else {
        motionBufferRef.current.length = 0;
        candidateRef.current = { id: null, count: 0 };
        setHandPresent(false);
        setStatus('no-hand');
      }
    }

    function applyStability(detected) {
      const id = detected?.id ?? null;
      const now = performance.now();
      const candidate = candidateRef.current;

      if (id === candidate.id) {
        candidate.count += 1;
      } else {
        candidate.id = id;
        candidate.count = 1;
      }

      if (!id) return;
      if (candidate.count < STABILITY_FRAMES) return;

      const last = lastEmittedRef.current;
      const sameAsLast = last.id === id;
      const recentlyEmitted = now - last.t < 2200;
      if (sameAsLast && recentlyEmitted) return;

      lastEmittedRef.current = { id, t: now };
      setGesture({ id, confidence: detected.confidence, t: now });
    }

    async function start() {
      try {
        setStatus('initializing');
        const hands = await loadHands();
        if (cancelled) return;
        handsRef.current = hands;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();

        sizeCanvasToVideo(video, canvasRef.current);
        setStatus('ready');

        const tick = async () => {
          if (cancelled) return;
          const v = videoRef.current;
          if (v && v.readyState >= 2) {
            try {
              await hands.send({ image: v });
            } catch (e) {
              // swallow transient frame errors
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (cancelled) return;
        setError(err);
        if (
          err?.name === 'NotAllowedError' ||
          err?.name === 'PermissionDeniedError'
        ) {
          setStatus('permission-denied');
        } else {
          setStatus('error');
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch (_) {
          /* noop */
        }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return { status, error, gesture, handPresent };
}

function sizeCanvasToVideo(video, canvas) {
  if (!canvas) return;
  const w = video.videoWidth || 1280;
  const h = video.videoHeight || 720;
  canvas.width = w;
  canvas.height = h;
}

// Connections between landmarks for a hand skeleton.
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

// The canvas is CSS-mirrored to match the video preview, so we draw landmarks
// at their native coords.
function drawLandmarks(ctx, landmarks, w, h) {
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(15, 15, 18, 0.55)';
  ctx.beginPath();
  for (const [a, b] of HAND_CONNECTIONS) {
    const p1 = landmarks[a];
    const p2 = landmarks[b];
    ctx.moveTo(p1.x * w, p1.y * h);
    ctx.lineTo(p2.x * w, p2.y * h);
  }
  ctx.stroke();

  for (let i = 0; i < landmarks.length; i++) {
    const p = landmarks[i];
    const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, isTip ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isTip ? '#0f0f12' : 'rgba(15,15,18,0.7)';
    ctx.fill();
    if (isTip) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}
