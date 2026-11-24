# 🧘 Yoga Assist: Cross-Platform AI Rehabilitation & Alignment System

[![Android SDK](https://img.shields.io/badge/Android-SDK%2034-green.svg)](https://developer.android.com)
[![Kotlin](https://img.shields.io/badge/Kotlin-1.9+-7F52FF.svg)](https://kotlinlang.org)
[![Node.js Backend](https://img.shields.io/badge/Backend-Node.js%20Express-339933.svg)](https://nodejs.org)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Pose%20Tracking-00897B.svg)](https://developers.google.com/mediapipe)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> An end-to-end multi-platform yoga posture guidance system featuring an **Android native application (Kotlin + CameraX)**, a **lightweight REST backend (Node.js + Express + SQLite)**, and a **zero-install Web interface (HTML5 + MediaPipe)**.

---

## 🌟 Key Architecture & Capabilities

```
                       +----------------------------------+
                       |       Yoga Assist System         |
                       +-----------------+----------------+
                                         |
          +------------------------------+------------------------------+
          |                                                             |
+---------v---------+                                         +---------v---------+
|   Android App     |                                         |    Web Client     |
| (Kotlin, CameraX) |                                         | (HTML5, Canvas)   |
| - Google Sign-In  |                                         | - MediaPipe JS    |
| - MediaPipe Pose  |                                         | - Real-time Match |
| - Asana Catalog   |                                         | - Calendar Logins |
+---------+---------+                                         +---------+---------+
          |                                                             |
          +------------------------------+------------------------------+
                                         | HTTP / JSON REST
                               +---------v---------+
                               |  Backend Server   |
                               | (Express, SQLite) |
                               | - User Auth/Bcrypt|
                               | - Session Tracker |
                               | - Guidance Hooks  |
                               +-------------------+
```

### 1. 📱 Native Android App (`app/`)
- **CameraX Video Pipeline**: Hardware-accelerated camera preview with lifecycle awareness.
- **MediaPipe Pose Landmarker**: Real-time extraction of 33 body keypoints on-device.
- **Dynamic Asana Catalog**: Config-driven asana definitions (`asanas.json`) with sample reference videos.
- **Google Sign-In**: Integrated OAuth 2.0 authentication flow.
- **Visual Skeleton Overlay**: Custom `PoseOverlayView` rendering color-coded joint feedback.

### 2. 🌐 Web Browser Interface (`web/`)
- Browser-based yoga posture tracking utilizing `@mediapipe/camera_utils` and Canvas 2D overlay.
- Visual alignment gauge with joint-angle threshold detection.
- Monthly workout streak calendar and historical login tracker.

### 3. ⚡ REST Backend (`backend/`)
- High-performance API built with Express and `better-sqlite3`.
- User registration and authentication using salted `bcrypt` hashing.
- Activity metrics API tracking timestamps, monthly attendance, and avatar catalogs.

---

## 🚀 Getting Started

### 1. Backend Server Setup

```bash
cd backend
npm install
npm start
```
The server will start on `http://localhost:4000`.

#### Key API Endpoints:
- `POST /api/signup`: Register user with `{ username, password }`.
- `POST /api/login`: Authenticate user and record session timestamp.
- `GET /api/profile/:id`: Retrieve user statistics and total completed sessions.
- `GET /api/profile/:id/logins?month=YYYY-MM`: Retrieve monthly attendance data.
- `GET /api/avatars`: List available profile avatar SVGs.

### 2. Web Interface Launch

Open `web/index.html` in any modern web browser or serve via:

```bash
cd web
npx serve .
```

### 3. Android App Compilation

1. Open Android Studio (Giraffe or newer).
2. Select **Open an Existing Project** and choose `yoga_assist/`.
3. Let Gradle sync dependencies (`SDK 34`, `JDK 17`).
4. (Optional) Download `pose_landmarker_full.task` from Google MediaPipe Tasks into `app/src/main/assets/`.
5. Connect your Android device with USB debugging enabled and click **Run ▶**.

---

## 📁 Repository Structure

```
yoga_assist/
├── app/                        # Android Native Application
│   ├── src/main/java/com/yoga/assist/
│   │   ├── MainActivity.kt
│   │   ├── LoginFragment.kt
│   │   ├── TrackFragment.kt
│   │   ├── GuideFragment.kt
│   │   ├── AsanaRepository.kt
│   │   ├── KeypointMatcher.kt
│   │   └── ui/PoseOverlayView.kt
│   ├── src/main/assets/asanas/asanas.json
│   ├── src/main/res/layout/
│   └── build.gradle.kts
├── backend/                    # Node.js Authentication & Metrics API
│   ├── server.js               # Express application & SQLite schema
│   ├── package.json
│   ├── README.md
│   └── public/avatars/         # SVG Avatar assets
├── web/                        # Web Browser Client
│   ├── index.html              # Single-page web dashboard
│   ├── styles.css
│   ├── main.js                 # App coordinator
│   ├── poseEngine.js           # MediaPipe camera integration
│   ├── keypointMatcher.js      # Joint alignment evaluator
│   ├── asanaRepository.js      # Web posture database
│   └── auth.js                 # Backend authentication bridge
├── build.gradle.kts            # Root Gradle configuration
├── settings.gradle.kts         # Root Gradle settings
└── README.md
```

---

## 📜 License

MIT License. Open for educational and health-tech development.
