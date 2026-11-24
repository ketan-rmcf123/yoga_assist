// Small wrapper around MediaPipe Pose + camera utils to provide an event-driven API
export const PoseEngine = (() => {
  let pose = null;
  let camera = null;
  let running = false;
  let onResultsCb = null;
  let videoEl = null;

  function setup(videoElement, options = {}) {
    videoEl = videoElement;
    // Ensure MediaPipe script loaded
    if (typeof Pose === 'undefined') {
      console.error('MediaPipe Pose is not available. Make sure the <script src="https://cdn.jsdelivr.net/npm/@mediapipe/pose"></script> is present and loaded before this module.');
      throw new Error('MediaPipe Pose not loaded');
    }
    // MediaPipe exposes a global `Pose` constructor
    pose = new Pose({
      locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
    });
    pose.setOptions(Object.assign({
      modelComplexity: 1,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    }, options));

    pose.onResults(results => {
      if (onResultsCb) onResultsCb(results);
    });
  }

  async function ensureCamera(videoConstraints = { video: { facingMode: 'user' }, audio: false }) {
    if (!videoEl) throw new Error('setup must be called with a video element');
    if (videoEl.srcObject) return;
    const stream = await navigator.mediaDevices.getUserMedia(videoConstraints);
    videoEl.srcObject = stream;
    await videoEl.play();
  }

  function start() {
    if (!pose || !videoEl) throw new Error('Call setup first');
    running = true;
    // use requestAnimationFrame loop to feed images to pose
    async function loop() {
      if (!running) return;
      await pose.send({ image: videoEl });
      requestAnimationFrame(loop);
    }
    loop();
  }

  function stop() {
    running = false;
  }

  function onResults(cb) { onResultsCb = cb; }

  return { setup, ensureCamera, start, stop, onResults };
})();
