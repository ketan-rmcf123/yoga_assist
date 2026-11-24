import { Auth } from './auth.js';
import { AsanaRepository } from './asanaRepository.js';
import { PoseEngine } from './poseEngine.js';
import { compare, getLandmarkByName } from './keypointMatcher.js';

export const UI = (() => {
  let videoEl, canvasEl, ctx;
  let asanaSelect, guidancePre, btnTogglePose, poseStatus;
  let trackFlagEl, guideFlagEl;
  let selectedAsana = null;
  let goodFrames = 0; // consecutive frames where pose matches

  function initDom() {
    videoEl = document.getElementById('camera');
    canvasEl = document.getElementById('overlay');
    ctx = canvasEl.getContext('2d');
    asanaSelect = document.getElementById('asanaSelect');
    guidancePre = document.getElementById('guidance');
    btnTogglePose = document.getElementById('btnTogglePose');
    poseStatus = document.getElementById('poseStatus');
  trackFlagEl = document.getElementById('trackFlag');
  guideFlagEl = document.getElementById('guideFlag');

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    btnTogglePose.addEventListener('click', async () => {
      if (btnTogglePose.dataset.running === '1') {
        stopPose();
      } else {
        await startPose();
      }
    });
  }

  function resizeCanvas() {
    if (!videoEl) return;
    const rect = videoEl.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    // Set backing store size for crisp drawing on high-DPI screens
    canvasEl.width = Math.round(rect.width * dpr);
    canvasEl.height = Math.round(rect.height * dpr);
    // Keep CSS size to layout dimensions
    canvasEl.style.width = `${rect.width}px`;
    canvasEl.style.height = `${rect.height}px`;
    // Scale drawing operations so 1 unit = 1 CSS pixel
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  async function loadAsanas() {
    const list = await AsanaRepository.getAll();
    asanaSelect.innerHTML = '';
    list.forEach(a => {
      const opt = document.createElement('option');
      opt.value = a.id; opt.textContent = a.name; asanaSelect.appendChild(opt);
    });
    if (list.length) {
      selectedAsana = list[0];
      asanaSelect.value = selectedAsana.id;
      guidancePre.textContent = selectedAsana.prompt || selectedAsana.description || 'No prompt';
    }

    asanaSelect.addEventListener('change', () => {
      const id = asanaSelect.value;
      selectedAsana = list.find(x => x.id === id);
      guidancePre.textContent = selectedAsana.prompt || selectedAsana.description;
    });
  }

  async function startPose() {
    btnTogglePose.dataset.running = '1';
    btnTogglePose.textContent = 'Stop Pose';
    poseStatus.textContent = 'starting...';

    await PoseEngine.ensureCamera();
    PoseEngine.onResults(onPoseResults);
    PoseEngine.start();
    poseStatus.textContent = 'running';
  }

  function stopPose() {
    btnTogglePose.dataset.running = '0';
    btnTogglePose.textContent = 'Start Pose';
    poseStatus.textContent = 'idle';
    PoseEngine.stop();
  }

  function onPoseResults(results) {
    // ensure canvas matches video display size
    resizeCanvas();
    const rect = videoEl.getBoundingClientRect();
    const w = rect.width; const h = rect.height;
    // draw video into canvas background for alignment
    ctx.clearRect(0, 0, w, h);
    try { ctx.drawImage(videoEl, 0, 0, w, h); } catch (e) { /* ignore if video not ready */ }

    const landmarks = results.poseLandmarks || [];

    // If asana has referenceKeypoints, compare
    if (selectedAsana && selectedAsana.referenceKeypoints) {
      const out = compare(selectedAsana.referenceKeypoints, landmarks, { threshold: 0.12 });
      renderMatch(out, landmarks);
      guidancePre.textContent = `Score: ${(out.overall * 100).toFixed(0)}%\n` +
        out.perKeypoint.map(k => `${k.name}: ${k.ok ? 'OK' : 'fix'} ${k.distance ? '(' + k.distance.toFixed(3) + ')' : ''}`).join('\n');
      // show green flag when overall score is high for a few consecutive frames
      const threshold = 0.85;
      if (out.overall >= threshold) {
        goodFrames += 1;
      } else {
        goodFrames = 0;
      }
      if (goodFrames >= 8) {
        // show flags
        if (trackFlagEl) {
          trackFlagEl.classList.add('flag--show', 'flag--wave');
        }
        if (guideFlagEl) {
          guideFlagEl.classList.add('flag--show', 'flag--wave');
        }
      } else {
        if (trackFlagEl) trackFlagEl.classList.remove('flag--show', 'flag--wave');
        if (guideFlagEl) guideFlagEl.classList.remove('flag--show', 'flag--wave');
      }
    } else {
      // draw landmarks
      if (landmarks && landmarks.length) {
        // Prefer MediaPipe drawing utilities if present (they use the same normalized coordinates)
        if (window.drawConnectors && window.drawLandmarks) {
          try {
            // Resolve POSE_CONNECTIONS from possible globals
            const connections = window.POSE_CONNECTIONS || (window.Pose && window.Pose.POSE_CONNECTIONS) || (typeof Pose !== 'undefined' && Pose.POSE_CONNECTIONS) || null;
            if (connections) {
              drawConnectors(ctx, landmarks, connections, { color: '#00FF88', lineWidth: 3 });
            }
            drawLandmarks(ctx, landmarks, { color: '#FF3366', lineWidth: 2, radius: 3 });
          } catch (e) {
            drawLandmarks(landmarks);
          }
        } else {
          drawLandmarks(landmarks);
        }
      }
    }
  }

  function drawLandmarks(landmarks) {
    ctx.fillStyle = '#FF3366';
    // use CSS pixel sizes for drawing coordinates (ctx is scaled to dpr)
    const w = canvasEl.width / (window.devicePixelRatio || 1);
    const h = canvasEl.height / (window.devicePixelRatio || 1);
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = lm.x * w;
      const y = lm.y * h;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  function renderMatch(out, landmarks) {
    const w = canvasEl.width / (window.devicePixelRatio || 1); const h = canvasEl.height / (window.devicePixelRatio || 1);
    // draw per keypoint colored markers
    out.perKeypoint.forEach(k => {
      const lm = getLandmarkByName(landmarks, k.name);
      if (!lm) return;
      const x = lm.x * w; const y = lm.y * h;
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = k.ok ? 'rgba(0,200,80,0.8)' : 'rgba(220,40,60,0.9)';
      ctx.fill();
      ctx.font = '12px sans-serif';
      ctx.fillStyle = 'white';
      ctx.fillText(k.name, x + 8, y - 8);
    });
  }

  async function init() {
    await Auth.init();
    initDom();
    await loadAsanas();
    // initialize PoseEngine with our video element
    PoseEngine.setup(document.getElementById('camera'));
  }

  return { init };
})();
