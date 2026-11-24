# Yoga Assist Web (KISS)

Minimal static web app mirroring the Android features:
- Tabs: Login (stub), Track (camera preview + placeholder keypoints), Guide (server-backed guidance)
- Asanas loaded from `assets/asanas/asanas.json`

## Run locally (Windows PowerShell)
- Option A (Node): `npx --yes serve web` then open the printed URL
- Option B (Python 3):
  - `cd web`
  - `python -m http.server 8000`
  - Open http://localhost:8000/

## Configure
- Guidance server: edit `main.js` and set `SERVER_URL` to your Qwen wrapper endpoint.
- For real pose keypoints: integrate MediaPipe Tasks Web (Pose) and draw onto `overlay` canvas.

## Notes
- Camera requires HTTPS on most browsers; localhost is allowed.
- Keep it simple: no bundler, no framework, plain HTML/CSS/JS.
