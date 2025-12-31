
# VR 360° Video Player

A modern, open-source 360° video player built with [Vite](https://vitejs.dev/), [React](https://react.dev/), and [A-Frame](https://aframe.io/).

## 🎬 Features

- **360° Equirectangular Video Playback** (mp4)
- **Drag to Look Around** (mouse/touch)
- **Multi-file Playlist** with thumbnails
- **Full Video Controls** (Play/Pause, Seek, Volume, Mute, Fullscreen)
- **Auto-play Next Video**
- **Remembers Last Played Video** (localStorage)
- **Loading Indicator**
- **VR Button (UI only, disabled for now)**

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/MajidsaffarianZadeh/vr360-player.git
cd vr360-player
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🛠️ Usage

- Click **Add Videos** and select one or more 360° mp4 files (equirectangular projection)
- Use the playlist to switch or remove videos
- Drag with mouse/touch to look around
- Use the control bar for play/pause, seek, volume, mute, and fullscreen
- The VR button is present for future use (currently disabled)

## 📁 Project Structure

```
├── src/
│   ├── components/         # React components (Video360Player, Playlist, VideoControls, AFrameScene)
│   ├── types/              # TypeScript types
│   ├── App.tsx             # App entry
│   └── main.tsx            # Vite entry
├── public/                 # Static assets
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🧩 Tech Stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [A-Frame](https://aframe.io/) for 360° rendering

## ⚠️ Notes

- Only equirectangular 360° mp4 videos are supported.
- VR mode is not implemented yet (button is disabled).
- Tested on latest Chrome/Edge/Firefox.

## 📄 License

MIT
