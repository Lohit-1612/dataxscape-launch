# DATAXSCAPE 2K26 — National Hackathon Website

[![Live Deployment](https://img.shields.io/badge/Vercel-Live_Website-00D2FF?style=for-the-badge&logo=vercel&logoColor=white)](https://dataxscape-launch.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Lohit-1612/dataxscape-launch)
[![Framework](https://img.shields.io/badge/React_18-Vite_6-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

Official website for **DataXscape 2k26**, a 24-hour national-level data science and AI hackathon organized by the **Department of Artificial Intelligence and Data Science at Panimalar Engineering College, Chennai**.

🔗 **Live Website:** [https://dataxscape-launch.vercel.app](https://dataxscape-launch.vercel.app)  
📦 **GitHub Repository:** [https://github.com/Lohit-1612/dataxscape-launch](https://github.com/Lohit-1612/dataxscape-launch)

---

## ✨ Key Features & Architecture

### 1. 🌌 Vapor Particle Canvas Countdown
- High-performance HTML5 Canvas 2D physics engine simulating cosmic dust transitions.
- Each second, outgoing digits sublimate into drifting grains on curl-noise wind, while incoming digits condense into their new glyph homes.
- Fully synchronized across network devices with zero drift.

### 2. 📅 Real-Time Dynamic Target Date & Hours Synchronization
- Admin can modify the target hackathon date and time at any moment.
- The website immediately updates both the **Event Date Badge** (e.g., `THU, JAN 21, 2027 • 09:00 AM`) and the **Countdown Hours & Days** in real time.
- Uses **Cloud MQTT (`broker.emqx.io`)**, **BroadcastChannel**, and persistent local storage for instantaneous cross-tab, cross-device, and cross-screen updates.

### 3. 🖼 3D Picture Rail Sponsors & Innovation Partners
- Interactive 3D museum-rail perspective layout featuring Title Sponsor (Google Cloud), Dev Platform (GitHub), Cloud Deployment (Vercel), and API Innovation (Postman).
- Dynamic tier filter pills (`All`, `Title`, `Cloud & AI`, `Dev Platforms`).
- Interactive detail dossier modal with sponsor offerings and hackathon tracks.

### 4. 🪐 Orbital Event Timeline & 3D Centerpiece
- Interactive radial orbital roadmap with phase nodes (`Registration Opens`, `Team Shortlisting`, `24-Hour Kick-off`, `Judging & Demos`, `Grand Finale`).
- Integrated 3D Spline interactive sphere centerpiece with full pointer interaction and orbit rotation.

### 5. 📱 Smartphone Wireless Remote (`/#remote`)
- Mobile-optimized stage controller with QR code scanner.
- Organizers can launch or freeze the stage countdown from a smartphone with zero buttons visible to the audience.

### 6. 🎵 Immersive Background Music
- High-energy hackathon audio player with play/pause controls, volume sliders, and autoplay safety policies.

---

## 🔐 Admin Management Portal

> **Privacy Notice:** There is no visible admin button on the public landing page to maintain a clean audience experience.

### Accessing the Portal
- **Direct Route:** Navigate to [`https://dataxscape-launch.vercel.app/#admin`](https://dataxscape-launch.vercel.app/#admin) or [`/#admin`](http://localhost:3000/#admin).
- **Keyboard Shortcut:** Press **`Ctrl + Shift + Alt + A`** on any page to open the admin gate.
- **Master Passcode:** `admin123`

### Admin Capabilities
- **Target Date & Time:** Select target date/time with instant auto-apply, preset buttons (`+1 Day`, `+7 Days`, `+30 Days`, `Jan 21, 2027`), and live countdown status.
- **Stage Direct Controls:** Start countdown, Pause/Freeze countdown, Re-arm stage display.
- **3D Gallery Manager:** Upload new photos, reorder images, and adjust transition intervals.
- **About Slideshow:** Multi-file photo uploader and interval configuration.
- **Sponsors Manager:** Edit card details, upload partner logos, adjust frame styles, and reorder picture rail cards.

---

## 🚀 Development & Deployment

### Local Setup
```bash
# Clone the repository
git clone https://github.com/Lohit-1612/dataxscape-launch.git
cd dataxscape-launch

# Install dependencies
npm install

# Start local dev server (port 3000)
npm run dev

# Run TypeScript build verification
npm run build
```

### Vercel Deployment
```bash
# Deploy to production
npx vercel --prod
```

---

## 🛠 Tech Stack

- **Frontend:** React 18, Vite 6, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, GSAP
- **3D & Canvas:** Spline 3D Web Component, HTML5 Canvas 2D Particle Engine
- **Cloud Real-Time Sync:** MQTT over WebSocket (`wss://broker.emqx.io:8084/mqtt`), BroadcastChannel API
- **Icons:** Lucide React
- **Hosting & CI/CD:** Vercel Production, GitHub

---

## 🏛 Institution & Department

**Department of Artificial Intelligence and Data Science**  
Panimalar Engineering College, Chennai, Tamil Nadu, India.  
*© 2026 Data Science Club. All rights reserved.*
