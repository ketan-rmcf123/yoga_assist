// Compares detected MediaPipe pose landmarks with a reference set.
// Reference uses names like 'left_shoulder', 'right_shoulder' with normalized [x,y].

// Mapping of common names to MediaPipe Pose landmark indices
const LANDMARK_INDEX = {
  nose: 0,
  left_eye_inner: 1,
  left_eye: 2,
  left_eye_outer: 3,
  right_eye_inner: 4,
  right_eye: 5,
  right_eye_outer: 6,
  left_ear: 7,
  right_ear: 8,
  left_shoulder: 11,
  right_shoulder: 12,
  left_elbow: 13,
  right_elbow: 14,
  left_wrist: 15,
  right_wrist: 16,
  left_hip: 23,
  right_hip: 24,
  left_knee: 25,
  right_knee: 26,
  left_ankle: 27,
  right_ankle: 28
};

export function getLandmarkByName(landmarks, name) {
  const idx = LANDMARK_INDEX[name];
  if (idx === undefined || !landmarks || !landmarks[idx]) return null;
  const lm = landmarks[idx];
  return { x: lm.x, y: lm.y, z: lm.z, visibility: lm.visibility };
}

// Compute score: 1.0 is perfect, 0 worst. Uses normalized coordinates (0..1).
export function compare(referencePoints, landmarks, options = {}) {
  const threshold = options.threshold || 0.15; // distance threshold to be considered good
  const results = [];
  let total = 0;
  let matched = 0;

  for (const [name, ref] of Object.entries(referencePoints || {})) {
    const detected = getLandmarkByName(landmarks, name);
    if (!detected) {
      results.push({ name, ok: false, reason: 'not-detected' });
      continue;
    }
    const dx = detected.x - ref[0];
    const dy = detected.y - ref[1];
    const dist = Math.sqrt(dx * dx + dy * dy);
    const score = Math.max(0, 1 - dist / (threshold * 2));
    results.push({ name, ok: dist <= threshold, distance: dist, score });
    total += 1;
    if (dist <= threshold) matched += 1;
  }

  const overall = total === 0 ? 0 : matched / total;
  return { overall, total, matched, perKeypoint: results };
}

export { LANDMARK_INDEX };
