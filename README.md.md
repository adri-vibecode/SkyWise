# 🌌 SkyWise — Explore the Sky Engine

Real-time celestial tracking and atmospheric intelligence dashboard powered by React and modern web APIs, bringing the cosmos straight to your browser.

---

## ✨ Overview

**SkyWise** is a responsive, browser-based atmospheric and astronomical exploration dashboard. Using advanced data visualization and sleek, futuristic design paradigms, it allows users to track celestial objects, monitor real-time weather analytics, map constellations, and observe satellite orbits—all rendered seamlessly within a high-performance web interface.

No complex setups. Optimized via Vite. Just open and explore.

---

## 🎬 Demo

1. Open the application via your local development server (see [SkyWise](https://sky-wiseadri.vercel.app/)).
2. Allow geolocation access when prompted.
3. Start tracking the stars and monitoring real-time atmospheric shifts! 🔭

---

## 🎬 Credits
1. Instagram-[@i_am.adri11](https://www.instagram.com/i_am.adri11/#)
2. GitHub-[adri-vibecode](https://github.com/adri-vibecode)

---

## 📊 Dashboard Modules

| Module | Feature | Description |
| :--- | :--- | :--- |
| **🌤️ Weather Engine** | Real-Time Analytics | Deep-dive tracking of cloud density, humidity metrics, UV indexes, and localized wind vectors. |
| **✨ Constellation Map** | Interactive Star Chart | Real-time vector rendering of celestial bodies and active constellations relative to your positioning. |
| **🛰️ Orbit Tracker** | Satellite Radar | Live orbital tracking array for major orbital payloads, including the International Space Station (ISS). |
| **👁️ Visibility Index** | Astrophotography Guide | Predictive visibility forecasting based on local light pollution indexes and atmospheric distortion. |

---

## 🎨 Visual & Technical Features

### 🌤️ Real-Time Atmospheric Analytics
* **Dynamic Weather Data:** Multi-layered monitoring of global and hyper-local barometric pressures and air currents.
* **UV & Solar Radiation Mapping:** Live color-graded hazards indicators fluctuating across a safe-to-critical spectrum.
* **Adaptive HUD Elements:** Smooth visual updates utilizing the sleek, tech-centric `Iceland` monospace font typography.

### ✨ Interactive Celestial Charting
* **Hierarchical Geometry:** Multi-concentric projection fields plotting star locations based on precise mathematical coordinate matrices.
* **Vector Constellation Linework:** Sharp, low-latency line connections mapping classical astrological boundaries dynamically.
* **Real-time Ascension Tracking:** Coordinates continuously recalculate on cross-axes relative to the viewer's absolute coordinate tracking.

### 🛰️ Live Orbital Radar Vectoring
* **Trajectory Tracking Overlays:** Curving path interpolation nodes demonstrating past and projectable orbits for overhead satellites.
* **Proximity Alert HUD:** Flash notification indicators firing directly when historical telemetry streams match field-of-view thresholds.

### 🌌 Background & UI Architecture
* **Glassmorphic Control Layouts:** Beautifully layered HUD components with frosted-glass backdrops (`backdrop-filter`) for a premium sci-fi feel.
* **Responsive Grid Array:** Seamless flex and grid reflow layers adapting instantly across clean ultra-wide layouts down to mobile screens.
* **High-Contrast Dark Aesthetic:** Deep space colors paired with neon-cyan accents to preserve night vision during actual stargazing sessions.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **React 18** | High-performance modular component rendering and UI state synchronization. |
| **Vite** | Next-generation frontend tooling providing lightning-fast Hot Module Replacement (HMR). |
| **HTML5 Canvas / SVG** | Precise, hardware-accelerated rendering of vector starcharts and graph nodes. |
| **Google Fonts (Iceland)** | Monospace, cyber-inspired typography formatting for telemetry text readouts. |

---

## 📐 Architecture

```text
SkyWise/
├── public/
│   └── icon.jpg          # Application branding assets
├── src/
│   ├── components/       # Reusable UI modules (Weather, Radar, Map)
│   ├── hooks/            # Custom React hooks tracking Geolocation & API states
│   ├── assets/           # Global design stylesheets and static graphics
│   ├── App.jsx           # Master application dashboard router
│   └── main.jsx          # StrictMode runtime initializer and DOM injection point
├── index.html            # Core HTML5 entry Shell and CDN stylesheet links
├── package.json          # Dependency manifestations and execution scripts
└── vite.config.js        # Build pipeline optimization and server port routing
