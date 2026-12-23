# ORB CLASH: CHAIN REACTION
> **PLACE. EXPLODE. CAPTURE. DOMINATE.**

A premium, production-grade turn-based strategy game built with **Phaser 3** and **TypeScript**, specifically architected for the **YouTube Playables** HTML5 platform, with full support for web browsers and Android via Capacitor.

---

## 🌟 Overview & Key Features

- **Strict Decoupled Architecture**: The TypeScript core game engine runs completely independently of Phaser rendering objects. Game state is the single source of truth; animations never mutate game state directly.
- **Deterministic 6×6 Board Engine**: Queue-based explosion resolver with orthogonal propagation, critical mass calculations (Corner: 2, Edge: 3, Centre: 4), simultaneous wave resolution, and safety limits.
- **Player Modes**:
  - **Local Multiplayer**: 2, 3, or 4 players (Red, Blue, Green, Yellow) pass-and-play.
  - **Play vs AI**: 3 distinct difficulty tiers (Easy, Medium, Hard).
- **Hard AI Heuristic Engine**: Strategic evaluator based on \(V = 5C + 3E + 2S - 4R\) (Captures, Explosions, Positioning, Risk) with cloned state simulation and zero board mutation.
- **Signature Visuals & Web Audio Design**: Expanding shockwaves, glowing energy orbs with geometric formations (1–4 orbs), traveling particle tweens, and fully procedural Web Audio synthesis (zero external audio file dependencies or 404s).
- **Official YouTube Playables SDK Integration**:
  - Early lifecycle: `firstFrameReady()` on initial splash render.
  - Interactive readiness: `gameReady()` only after save/asset loading completes.
  - Cloud Saves: Mandatory `loadData()` before `saveData()`, versioned schema, and corruption recovery.
  - Platform Audio: `isAudioEnabled()` and `onAudioEnabledChange()`.
  - Pause & Resume: `onPause()` freezes AI/timers, `onResume()` restores cleanly.
  - Engagement: `sendScore({ value: number })`.

---

## 🏗️ Architecture

```
orb-clash/
├── public/
│   ├── favicon.svg
│   └── assets/
├── src/
│   ├── app/                # GameApp & Phaser configuration
│   ├── core/               # Pure TypeScript engine (Board, Cell, Player, GameEngine, TurnManager)
│   ├── systems/            # MoveValidator, ExplosionResolver, Elimination, WinCondition, Stats
│   ├── ai/                 # AIController, BoardSimulator, MoveEvaluator, DifficultyConfig
│   ├── scenes/             # BootScene, LoadingScene, MenuScene, SetupScene, GameScene, ResultScene
│   ├── rendering/          # BoardRenderer, OrbRenderer, ExplosionRenderer, AnimationController
│   ├── ui/                 # HUD, PlayerIndicator, DialogManager (Pause, Settings, Rules, Stats)
│   ├── platform/           # YouTubePlayablesAdapter, WebDevelopmentAdapter, AndroidAdapter
│   ├── storage/            # SaveManager, SaveSchema (Version 1 Cloud Save)
│   ├── config/             # gameConfig, playerConfig
│   └── types/              # Game & SDK typings
├── tests/
│   ├── engine/             # Unit tests for board, rules, turn manager, eliminations
│   ├── explosions/         # Critical mass & cascading chain reaction tests
│   ├── ai/                 # Heuristic engine & move evaluation tests
│   ├── platform/           # YouTube Playables SDK compliance test suite
│   ├── integration/        # Full user journey integration tests
│   └── e2e/                # Playwright E2E browser tests
├── capacitor.config.ts     # Capacitor Android configuration
├── index.html              # HTML5 entry with YouTube Playables SDK script tag
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or later (v20+ recommended)
- **pnpm** (or npm / yarn)

### Installation

```bash
# Clone or navigate to the project directory
cd "ORB CLASH CHAIN REACTION GAME"

# Install dependencies
pnpm install
```

---

## 🛠️ Development & Build Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start local Vite development server at `http://localhost:3000` |
| `pnpm build` | Run strict TypeScript checks (`tsc --noEmit`) and build production bundle |
| `pnpm run package:playable` | One-step build & package into official `orb-clash-playable.zip` for YouTube Playables |
| `pnpm preview` | Preview production build locally |
| `pnpm typecheck` | Run TypeScript compiler checks without emitting code |
| `pnpm test` | Run all 39 unit, explosion, AI, and platform compliance tests with Vitest |
| `pnpm test:coverage` | Run Vitest with coverage report |
| `pnpm test:e2e` | Run Playwright end-to-end browser tests |
| `pnpm cap:sync` | Sync production build with Capacitor native platforms |

---

## 🧪 Testing & Compliance

All test suites run in Vitest:

```bash
pnpm test
```

### Verified Test Suites (47 tests passing):
1. **Board Tests**: 6x6 dimensions, corner/edge/centre critical mass, strictly orthogonal neighbours (no diagonal leaks).
2. **Move Validator Tests**: Empty cell placement, self-owned cell placement, opponent cell rejection, out-of-bounds protection.
3. **Turn Manager Tests**: Turn rotation, skipping eliminated players, preventing consecutive turns.
4. **Explosion Tests**: Corner (2), edge (3), centre (4), cascading chain reactions, multi-incoming orbs, ownership conversions, safety loop limits.
5. **Elimination & Victory Tests**: First-turn protection, elimination upon losing all cells, victory when 1 player remains.
6. **AI Engine Tests**: Legal move generation, Easy randomness, Medium expansion, Hard strategic victory detection, state simulation isolation.
7. **Platform & Cloud Save Tests**: SaveManager fallback on corrupted JSON, statistics updates, development adapter fallback.
8. **YouTube Playables SDK Compliance Tests**: `firstFrameReady()`, `gameReady()`, `loadData()` before `saveData()`, audio change listeners, `onPause()` / `onResume()`, and `sendScore()`.
9. **Rules & Calculation Audit Tests**: Full simulation audit of both `vs_ai` and `local_multiplayer` (Pass & Play) game rules and calculation integrity.
10. **User Journey Tests**: 2-player match to victory, 3-player progressive elimination, AI gameplay, and 4-player color roster.

---

## 📱 YouTube Playables SDK Compliance

The game integrates directly with the official YouTube Playables SDK (`window.ytgame`):

```html
<!-- index.html -->
<script src="https://www.youtube.com/game_api/v1"></script>
```

### Key YouTube Requirements Implemented:
- **`firstFrameReady()`**: Called in `BootScene` as soon as the first frame renders to remove YouTube's loading cover.
- **`gameReady()`**: Called in `LoadingScene` strictly after cloud saves and configurations have loaded and the game is interactive.
- **Cloud Saves**: `SaveManager` enforces that `loadData()` is always completed before calling `saveData()`, preventing overwriting cloud progress.
- **Audio Control**: `isAudioEnabled()` and `onAudioEnabledChange()` automatically sync with the platform mute/unmute state.
- **Pause & Resume**: `onPause()` safely suspends AI thinking, game timers, and input locks; `onResume()` safely resumes gameplay.
- **Score Reporting**: Submits victory points to YouTube via `ytgame.engagement.sendScore({ value })`.

---

## 📦 Deployment Instructions

### YouTube Playables (Production)
1. Run `pnpm build` to generate the production bundle in `dist/`.
2. Package the contents of `dist/` into a ZIP archive per YouTube Playables submission guidelines.
3. Validate using the official Google YouTube Playables Test Suite.

### Web Deployment (Static Hosting)
1. Run `pnpm build`.
2. Deploy the `dist/` folder to any static hosting provider (e.g. Netlify, Vercel, Firebase Hosting, GitHub Pages).

### Android Deployment (Capacitor)
```bash
# Build web bundle
pnpm build

# Add Android platform (if not already added)
npx cap add android

# Sync web assets to Android project
pnpm cap:sync

# Open in Android Studio to build APK / AAB
npx cap open android
```

---

## 📜 License

Private commercial repository. All rights reserved.

