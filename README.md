# CosmiX AI — The Universe, Explained. Live.

A next-generation real-time sky intelligence platform built with Three.js, Next.js, and AI-powered explanations.

## Features

- **Real-time 3D Sky Map** — 9,000+ stars rendered with custom GLSL shaders, accurate B-V color mapping, and twinkle effects
- **Planet Tracking** — All solar system bodies computed in real-time using `astronomy-engine`
- **Constellation Lines** — IAU 88 constellation stick figures with mythology
- **Satellite Tracking** — ISS and satellite positions via TLE data from CelesTrak
- **AI Explanations** — Scientific & Gen Z modes powered by Claude (Anthropic)
- **Sky Image ID** — Upload a photo → AI identifies celestial objects
- **Time Travel** — View the sky from 1000 BCE to 3000 CE
- **Gamification** — XP, levels, achievements, and discovery tracking
- **Pass Predictions** — Satellite pass forecasts with browser notifications

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ (App Router) |
| 3D Engine | Three.js with custom WebGL shaders |
| State | Zustand |
| Styling | Tailwind CSS + CSS variables |
| Animation | Framer Motion |
| Astronomy | astronomy-engine |
| Satellites | satellite.js |
| Search | Fuse.js |
| AI | Anthropic Claude API |

## Setup

```bash
# Install dependencies
npm install

# Generate star catalog (uses synthetic data if Hipparcos not available)
node scripts/parse-hipparcos.js

# Create .env.local from example
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | For AI features | Claude API key |
| `NEXT_PUBLIC_APP_URL` | Optional | Deployment URL for share links |
| `TLE_CACHE_DURATION_MS` | Optional | TLE cache duration (default: 7200000 = 2h) |

> AI explanations work without the API key — the app uses rich built-in fallback explanations.

## Data Sources

- **Stars**: Hipparcos catalog (118,218 stars) or synthetic fallback (~9,000 stars)
- **Planets**: astronomy-engine (client-side, no API needed)
- **Satellites**: CelesTrak (free, non-commercial)
- **Constellations**: IAU 88 standard patterns

## Architecture

```
app/               Next.js App Router pages & API routes
components/        React UI components (HUD, Panels, Modals)
lib/astronomy/     Star catalog, planets, coordinates, constellations
lib/satellites/    TLE parsing, propagation, pass prediction
lib/three/         Three.js renderers and GLSL shaders
lib/gamification/  XP system and achievements
lib/ai/            AI client and prompt builders
store/             Zustand stores (skyStore, userStore)
public/data/       Binary star catalog and constellation data
scripts/           Build-time data processing
```

## License

MIT
