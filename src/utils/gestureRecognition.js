// Gesture recognition built on MediaPipe Hands landmarks.
// Each gesture has explicit rules over finger extension, hand orientation,
// and motion features computed from a sliding window of recent positions.

const RAD2DEG = 180 / Math.PI;

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

// Angle (degrees) at vertex b between segments b->a and b->c, using x/y only.
function angleAt(a, b, c) {
  const bax = a.x - b.x;
  const bay = a.y - b.y;
  const bcx = c.x - b.x;
  const bcy = c.y - b.y;
  const dot = bax * bcx + bay * bcy;
  const magBA = Math.hypot(bax, bay);
  const magBC = Math.hypot(bcx, bcy);
  if (magBA === 0 || magBC === 0) return 0;
  const cos = Math.max(-1, Math.min(1, dot / (magBA * magBC)));
  return Math.acos(cos) * RAD2DEG;
}

// Returns booleans indicating which fingers are extended.
export function getFingerStates(landmarks) {
  // Non-thumb: angle at PIP between MCP and TIP. Straight finger ~= 180°.
  const indexAngle = angleAt(landmarks[5], landmarks[6], landmarks[8]);
  const middleAngle = angleAt(landmarks[9], landmarks[10], landmarks[12]);
  const ringAngle = angleAt(landmarks[13], landmarks[14], landmarks[16]);
  const pinkyAngle = angleAt(landmarks[17], landmarks[18], landmarks[20]);

  // Thumb: angle at IP between MCP and TIP. Wider tolerance because the thumb
  // moves in a different plane.
  const thumbAngle = angleAt(landmarks[2], landmarks[3], landmarks[4]);

  const FINGER_THRESHOLD = 160;
  const THUMB_THRESHOLD = 150;

  return {
    thumb: thumbAngle > THUMB_THRESHOLD,
    index: indexAngle > FINGER_THRESHOLD,
    middle: middleAngle > FINGER_THRESHOLD,
    ring: ringAngle > FINGER_THRESHOLD,
    pinky: pinkyAngle > FINGER_THRESHOLD,
    angles: {
      thumb: thumbAngle,
      index: indexAngle,
      middle: middleAngle,
      ring: ringAngle,
      pinky: pinkyAngle,
    },
  };
}

// Approximate palm size, used for normalizing motion thresholds across distance
// from the camera. We use distance from wrist to middle finger MCP.
export function palmSize(landmarks) {
  return distance(landmarks[0], landmarks[9]);
}

// Append a new wrist sample to the motion buffer. Buffer holds normalized
// (image-space) coordinates plus timestamps.
export function pushMotionSample(buffer, sample, maxAge = 1200) {
  buffer.push(sample);
  const cutoff = sample.t - maxAge;
  while (buffer.length > 1 && buffer[0].t < cutoff) buffer.shift();
}

// Derive motion features from the buffer, normalized by palm size.
export function motionFeatures(buffer, scale) {
  if (buffer.length < 4 || scale <= 0) {
    return {
      horizontalRange: 0,
      verticalRange: 0,
      horizontalVelocity: 0,
      verticalVelocity: 0,
      directionChanges: 0,
      avgY: buffer.length ? buffer[buffer.length - 1].y : 0.5,
    };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let sumY = 0;
  let totalDx = 0;
  let totalDy = 0;
  let lastSign = 0;
  let directionChanges = 0;

  for (let i = 0; i < buffer.length; i++) {
    const p = buffer[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
    sumY += p.y;
    if (i > 0) {
      const dx = p.x - buffer[i - 1].x;
      const dy = p.y - buffer[i - 1].y;
      totalDx += Math.abs(dx);
      totalDy += Math.abs(dy);
      // Only count meaningful direction changes (ignore jitter).
      if (Math.abs(dx) > scale * 0.04) {
        const sign = Math.sign(dx);
        if (sign !== 0 && lastSign !== 0 && sign !== lastSign) {
          directionChanges += 1;
        }
        if (sign !== 0) lastSign = sign;
      }
    }
  }

  const dt = (buffer[buffer.length - 1].t - buffer[0].t) / 1000 || 1;
  return {
    horizontalRange: (maxX - minX) / scale,
    verticalRange: (maxY - minY) / scale,
    horizontalVelocity: totalDx / scale / dt,
    verticalVelocity: totalDy / scale / dt,
    directionChanges,
    avgY: sumY / buffer.length,
  };
}

// Map an internal gesture id to display + speech text.
export const GESTURE_CATALOG = [
  {
    id: 'HELLO',
    label: 'Hello',
    speech: 'Hello',
    description: 'Open palm held up',
  },
  {
    id: 'THANK_YOU',
    label: 'Thank You',
    speech: 'Thank you',
    description: 'Flat hand from chin moving outward',
  },
  {
    id: 'BYE',
    label: 'Bye',
    speech: 'Bye',
    description: 'Open hand waving side to side',
  },
  {
    id: 'I_LOVE_YOU',
    label: 'I Love You',
    speech: 'I love you',
    description: 'Thumb, index, and pinky extended',
  },
  {
    id: 'YES',
    label: 'Yes',
    speech: 'Yes',
    description: 'Closed fist nodding up and down',
  },
  {
    id: 'NO',
    label: 'No',
    speech: 'No',
    description: 'Index and middle finger extended',
  },
];

// Recognize a gesture given the landmarks of the most confident hand and the
// current motion buffer. Returns { id, confidence } or null.
export function recognizeGesture(landmarks, motionBuffer) {
  if (!landmarks || landmarks.length < 21) return null;

  const fingers = getFingerStates(landmarks);
  const scale = palmSize(landmarks);
  const motion = motionFeatures(motionBuffer, scale);

  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];
  const middleTip = landmarks[12];

  const allOpen =
    fingers.thumb &&
    fingers.index &&
    fingers.middle &&
    fingers.ring &&
    fingers.pinky;

  const fourOpen =
    fingers.index && fingers.middle && fingers.ring && fingers.pinky;

  const closedFist =
    !fingers.index && !fingers.middle && !fingers.ring && !fingers.pinky;

  // I LOVE YOU: thumb + index + pinky extended, middle + ring curled.
  if (
    fingers.thumb &&
    fingers.index &&
    !fingers.middle &&
    !fingers.ring &&
    fingers.pinky
  ) {
    return { id: 'I_LOVE_YOU', confidence: 0.95 };
  }

  // NO: index + middle extended, ring + pinky curled (peace-style). Thumb
  // position is allowed to vary because users tuck or extend it differently.
  if (
    fingers.index &&
    fingers.middle &&
    !fingers.ring &&
    !fingers.pinky
  ) {
    return { id: 'NO', confidence: 0.9 };
  }

  // YES: closed fist with vertical nod (more vertical motion than horizontal,
  // and at least one direction change to imply oscillation).
  if (closedFist) {
    if (
      motion.verticalRange > 0.3 &&
      motion.verticalVelocity > motion.horizontalVelocity * 1.1
    ) {
      return { id: 'YES', confidence: 0.85 };
    }
    return null;
  }

  // The remaining gestures all rely on an open / mostly-open hand.
  if (!fourOpen) return null;

  // BYE: open hand with strong side-to-side oscillation.
  if (
    motion.horizontalRange > 0.6 &&
    motion.directionChanges >= 2 &&
    motion.horizontalVelocity > motion.verticalVelocity * 0.9
  ) {
    return { id: 'BYE', confidence: 0.9 };
  }

  // THANK YOU: open hand starting near the upper portion of the frame
  // (around face/chin) with predominantly downward / outward motion and few
  // direction reversals.
  const handIsHigh = wrist.y < 0.55;
  const movingDownward = motion.verticalVelocity > 0.4;
  const notWaving = motion.directionChanges <= 1;
  if (
    allOpen &&
    handIsHigh &&
    movingDownward &&
    notWaving &&
    motion.verticalRange > 0.25
  ) {
    return { id: 'THANK_YOU', confidence: 0.8 };
  }

  // HELLO: open palm, fingers up (tips above wrist), relatively still or
  // gently moving. This is the fallback open-hand pose.
  const fingersPointUp = middleTip.y < wrist.y - scale * 0.3;
  const palmFacingCamera =
    Math.abs(indexMcp.x - pinkyMcp.x) > scale * 0.4; // knuckles spread across the frame
  if (allOpen && fingersPointUp && palmFacingCamera) {
    return { id: 'HELLO', confidence: 0.75 };
  }

  return null;
}
