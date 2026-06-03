# Body Quest — Developer Documentation

**Body Quest** is an NCERT Class 9–10 biology learning game for the UTMT Learning Games Portal. Students help patient **Rohan** by identifying organs, diagnosing nutrient-related diseases, and answering syllabus-aligned questions across three progressive levels.

This guide is for engineers who will maintain, extend, or deploy the project.

---

## Table of contents

1. [Architecture overview](#architecture-overview)
2. [Repository structure](#repository-structure)
3. [Tech stack](#tech-stack)
4. [Local development](#local-development)
5. [Game design (three levels)](#game-design-three-levels)
6. [Frontend deep dive](#frontend-deep-dive)
7. [Editing game content](#editing-game-content)
8. [Backend & API](#backend--api)
9. [Database](#database)
10. [Persistence & resume](#persistence--resume)
11. [Deployment](#deployment)
12. [Common development tasks](#common-development-tasks)
13. [Legacy & unused code](#legacy--unused-code)
14. [Troubleshooting](#troubleshooting)

---

## Architecture overview

The app is a **static frontend** plus an optional **Flask + PostgreSQL backend**. Gameplay content lives in **JavaScript files** under `frontend/data/` (not in the database). The backend handles sessions, progress snapshots, scores, level unlock flags, and the leaderboard.

```mermaid
flowchart LR
  subgraph browser [Browser]
    HTML[index.html]
    Data[data/*.js + organs.js]
    Logic[game.js]
    HTML --> Data --> Logic
  end
  subgraph server [Flask backend]
    API[app.py routes]
    DB[(PostgreSQL)]
    API --> DB
  end
  Logic -->|session progress scores| API
  Data -->|buildOrganForLevel| Logic
```

| Layer | Responsibility |
|--------|----------------|
| `frontend/data/*.js` | Organs, questions, symptoms, hover cards (source of truth for gameplay) |
| `frontend/organs.js` | Merges per-level data into full organ records |
| `frontend/game.js` | UI, game state (`GS`), level flow, scoring, API calls |
| `frontend/style.css` | Dark medical theme, layouts, animations |
| `backend/app.py` | REST API, level unlock, leaderboard |
| `backend/gamedata.py` | **Legacy duplicate** of content; used only by `/api/gamedata` (frontend does not call this in normal play) |

---

## Repository structure

```
body-quest/
├── docs/
│   └── DEVELOPER.md          ← This file
├── frontend/
│   ├── index.html            ← All screens (single-page app)
│   ├── style.css             ← Global styles
│   ├── game.js               ← Game logic & state (large file — search by section headers)
│   ├── api-config.js         ← window.API_BASE for backend URL
│   ├── organs.js             ← buildOrganForLevel() + ORGANS_BY_ID merger
│   ├── organs_pause.js       ← WIP / not loaded — do not use
│   ├── data/
│   │   ├── README.md         ← Short content-editing pointer
│   │   ├── organs-shared.js  ← Patient, hotspots, LEVELS_CONFIG, ORGANS_CORE
│   │   ├── level1-organs.js  ← L1 symptoms, challengeSymptoms, hoverInfo
│   │   ├── level2-organs.js  ← L2 five-step Q&A per organ
│   │   └── level3-organs.js  ← L3 scenarios + harder Q&A
│   └── images/               ← Organ & food PNGs
├── backend/
│   ├── app.py                ← Flask routes
│   ├── db.py                 ← Pool + schema + migrations
│   ├── gamedata.py           ← Static Python content (legacy API)
│   ├── requirements.txt
│   ├── render.yaml           ← Render deployment template
│   ├── .env.example
│   └── .env                  ← Secrets (never commit)
└── README.md                 ← Quick start & links
```

### Script load order (required)

In `index.html`, scripts **must** load in this order:

1. `api-config.js`
2. `data/organs-shared.js`
3. `data/level1-organs.js`
4. `data/level2-organs.js`
5. `data/level3-organs.js`
6. `organs.js`
7. `game.js`

If order changes, `LEVELS_CONFIG`, `ORGANS_LEVEL1`, etc. will be undefined and the game will not start.

---

## Tech stack

| Component | Technology |
|-----------|------------|
| Frontend | HTML5, CSS3, vanilla JavaScript (no bundler) |
| Fonts | Orbitron (headings), Exo 2 (body) via Google Fonts |
| Backend | Python 3.12+, Flask, Flask-CORS |
| Database | PostgreSQL, `psycopg2` with `ThreadedConnectionPool` |
| Production server | Gunicorn (`render.yaml`) |
| Hosting | Render / Railway (backend), any static host (frontend) |

---

## Local development

### Frontend only (fastest)

No database required. Open the frontend with any static server or Live Server.

```bash
cd frontend
# macOS
open index.html
# Or: python -m http.server 5500
```

- Gameplay works fully.
- Sessions, progress, and leaderboard **will not persist** without the backend.
- Set `window.API_BASE` in `api-config.js` if you later connect a local API.

### Full stack

1. **PostgreSQL**

```bash
createdb bodyquest
# or: psql -c "CREATE DATABASE bodyquest;"
```

2. **Backend env**

```bash
cp backend/.env.example backend/.env
# Edit DATABASE_URL, FRONTEND_URL, PORT
```

Example `.env`:

```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/bodyquest
FRONTEND_URL=http://localhost:5500
FLASK_DEBUG=true
PORT=5001
```

3. **Install & run**

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Tables are created automatically on startup (`db.create_tables()`).

4. **Point frontend at API**

In `frontend/api-config.js`:

```javascript
window.API_BASE = 'http://127.0.0.1:5001';
```

5. **Serve frontend** on a origin allowed by CORS (e.g. `http://localhost:5500`).

6. **Hard-refresh** the browser after editing any `data/*.js` file.

---

## Game design (three levels)

All three levels use the **same 10 organs** (see `ALL_ORGAN_IDS` in `organs-shared.js`).

| Level | Mode (`LEVELS_CONFIG`) | Screen flow | Pass / complete |
|-------|------------------------|-------------|-----------------|
| **1** | `identify` | Patient body map | Identify all 10 organs; streak saved as `level1Score` |
| **2** | `investigate` | Split layout: organ visual + 5-step Q&A | Heal all 10 organs; accuracy ≥ 70% unlocks L3 |
| **3** | `advanced` | Same split + scenario card | Heal all 10; accuracy ≥ 80%; final game complete |

### Level 1 — Organ identification

- **UI:** `data-screen="patient"` (body map with hotspots).
- **Challenge:** One symptom at a time from `challengeSymptoms` (disease-specific, one organ only).
- **Action:** Click the matching hotspot.
- **Streak:** +1 correct, −1 wrong (floor 0). Shown in `#level1-streak-bar`.
- **Hover card:** `showOrganHoverCard()` — NCERT info from `hoverInfo` (desktop/tablet hover; ✕ close for touch).
- **Complete:** `GS.level1Complete = true`, `GS.level1Score = GS.level1Streak`, screen `level1-complete`.

Key functions in `game.js`: `initLevel1`, `pickNextLevel1Target`, `onBodyHotspotClick`, `completeLevel1`.

### Level 2 — Organ investigation

- **UI:** `data-screen="game"` with CSS class `level-split-play` (1/3 organ visual, 2/3 questions).
- **Flow:** `startAutoOrganQueue()` processes organs in `LEVELS_CONFIG[2].organIds` order.
- **Steps per organ** (from `level2-organs.js` → `steps` array):

| Step | `type` | Interaction |
|------|--------|-------------|
| 1 | `identify` | MCQ — name the disease |
| 2 | `food` | Pick correct food card(s) |
| 3 | `reason` | MCQ — why that food helps |
| 4 | `prevent` | MCQ — prevention |
| 5 | `concept` | MCQ — NCERT concept |

- **Health bar:** Starts at **0%**, +**10%** per organ healed (max 100%). Shown on patient sidebar (desktop) and mobile topbar / game patient card.
- **Pass to unlock L3:** All 10 organs healed **and** `accuracy >= 70%` (`LEVEL_PASS_MIN[2]`). Otherwise retry screen; `level2Complete` stays `false`.
- **Complete:** `showLevel2Complete()` → `level2-complete` screen (pass or fail UI).

### Level 3 — Advanced diagnosis

- Same split layout and 5 step types as Level 2.
- Adds **`level3Scenario`** per organ (2–3 sentence mixed clue + hint) shown in the Q&A panel.
- Questions are harder / more integrative (edit in `level3-organs.js`).
- **Health bar:** Same as Level 2 (0% → +10% per organ).
- **Pass:** All 10 organs healed **and** `accuracy >= 80%`. Sets `level3Complete`; then **View Final Results** → `gameComplete()`.
- **Fail:** `level3-complete` screen with retry; Level 3 not marked complete on server.

### Scoring (Levels 2 & 3)

Defined in `game.js` (`DEDUCT = 30`, `submitOpt`, `submitFood`, `healOrgan`):

| Event | Points |
|--------|--------|
| Correct answer | +100 |
| First attempt on that step | +50 bonus |
| Wrong answer | −30 (session score cannot go below 0) |
| Organ fully healed (after step 5) | +200 |
| All of Level 3 finished | +500 bonus |

**Level 1** does not use the point system above; final **`level1Score`** equals the **streak** at completion.

Leaderboard / level cards may show L2/L3 as points; L1 as streak.

---

## Frontend deep dive

### Global state: `GS`

All runtime state lives in the `GS` object at the top of `game.js`. Important fields:

| Field | Purpose |
|--------|---------|
| `sessionId`, `userId`, `username` | Backend session |
| `currentLevel` | 1, 2, or 3 |
| `currentOrgan`, `currentStep` | Active L2/L3 organ and step index |
| `score` | Running points (L2/L3) |
| `patientHealth`, `organsHealed` | L2/L3 health progression |
| `level1Streak`, `level1Identified`, `level1TargetOrgan` | L1 identification |
| `level1Complete`, `level2Complete`, `level3Complete` | Unlock flags |
| `level1Score`, `level2Score`, `level3Score` | Persisted level totals |

`buildGameState()` serializes `GS` for `localStorage` and `/api/progress/save`.

### Loading level data

```javascript
loadGameData(levelId)
```

- Reads `LEVELS_CONFIG[levelId].organIds`.
- Calls `buildOrganForLevel(id, levelId)` from `organs.js`.
- Sets `GAME_DATA = { patient, organs, level, quiz: [] }`.
- Does **not** fetch `/api/gamedata` in production flow.

### Screens (`data-screen` in `index.html`)

| Screen | When shown |
|--------|------------|
| `menu` | Start / username |
| `level-select` | Choose level after login |
| `patient` | L1 body map (also L2/L3 organ picker when not in auto-queue) |
| `game` | L2/L3 investigation |
| `healed` | Per-organ celebration (L2/L3) |
| `level1-complete` | L1 finished |
| `level2-complete` | L2 finished |
| `complete` | Full game finished (L3) |
| `leaderboard` | Top scores |
| `howtoplay` | Rules |
| `level-quiz` | **Legacy** — not used in current unlock flow |

Navigation: `showScreen(name)` toggles `.active` on `.screen` elements.

### Body map hotspots

`ORGAN_HOTSPOTS` in `organs-shared.js` defines `top`, `left` (%), and `side` (`left` | `right`) for hover-card positioning.

`renderBodyMap()` builds hotspot buttons; L1 adds class `identified` for completed organs.

### Organ images

`ORGAN_VISUAL_ASSETS` in `game.js` maps organ IDs to image paths when `ORGANS_CORE.image` is missing or placeholder. Update this map when adding new image files.

### Level badge

`syncLevelBadge()` updates `#level-badge-patient` and `#level-badge-game` from `LEVEL_BADGE_META`.

---

## Editing game content

See also `frontend/data/README.md`.

### Shared metadata — `organs-shared.js`

- `GAME_DATA_ROOT.patient` — Rohan’s name, age, generic symptoms.
- `ORGAN_HOTSPOTS` — Body map positions.
- `LEVELS_CONFIG` — Level titles, `mode`, `organIds` order.
- `ORGANS_CORE` — Per-organ `id`, `name`, `icon`, `disease`, `nutrient`, `color`, `description`, `image`.

### Level 1 — `level1-organs.js`

Per organ key (e.g. `"blood"`):

```javascript
{
  "symptoms": ["..."],           // General clues (sidebar / legacy)
  "challengeSymptoms": ["..."],  // One-at-a-time L1 clues (USE THESE for gameplay)
  "hoverInfo": {
    "definition": "...",
    "location": "...",
    "functions": ["...", "..."],
    "nutrientDisplay": "🥬 Iron — ...",
    "funFact": "...",
    "ncertChapter": "📘 Ch 6 — Life Processes"
  }
}
```

After edits: hard-refresh browser. No backend restart needed.

### Level 2 — `level2-organs.js`

Each organ has a `steps` array of **5 objects**. Step shape:

**MCQ steps** (`identify`, `reason`, `prevent`, `concept`):

```javascript
{
  "type": "identify",
  "question": "...",
  "options": ["A", "B", "C", "D"],
  "correct": 0,
  "explanation": "..."
}
```

**Food step** (`food`):

```javascript
{
  "type": "food",
  "question": "...",
  "options": [
    { "name": "Spinach", "emoji": "🥬", "image": "images/spinach.png", "correct": true },
    { "name": "Burger", "emoji": "🍔", "image": "images/burger.png", "correct": false }
  ],
  "correct": 0,
  "explanation": "..."
}
```

`correct` is the **index** into `options`.

### Level 3 — `level3-organs.js`

Same `steps` format as Level 2, plus:

```javascript
"level3Scenario": {
  "text": "Multi-sentence scenario ...",
  "hint": "One-line hint without naming the organ"
}
```

### Merger — `organs.js`

- `buildOrganForLevel(organId, level)` — Returns organ object for active level only.
- `ORGANS_BY_ID` — Full records for body map / resume (includes L1 `challengeSymptoms` + L2 `steps` + L3 `stepsLevel3`).

When adding a new organ:

1. Add to `ALL_ORGAN_IDS` and `ORGANS_CORE`.
2. Add hotspot in `ORGAN_HOTSPOTS`.
3. Add entries in `level1-organs.js`, `level2-organs.js`, `level3-organs.js`.
4. Add to each level’s `organIds` in `LEVELS_CONFIG`.
5. Add hotspot rendering asset in `ORGAN_VISUAL_ASSETS` and PNG under `images/`.
6. Update `renderBodyMap` / game logic only if count ≠ 10 (today UI assumes 10 organs).

---

## Backend & API

Base URL: `{API_BASE}/api/...` (see `api-config.js`).

### Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/username/check` | Validate & check username availability |
| `POST` | `/session/start` | Create user/session; returns `prior_session_id` for resume |
| `POST` | `/score/update` | Live score row (`organ='LIVE'`) |
| `POST` | `/score/save` | Per-organ score snapshot |
| `POST` | `/progress/save` | Upsert full `gameState` JSON |
| `GET` | `/progress/<session_id>` | Load progress |
| `GET` | `/levels/<user_id>` | Level cards: locked / available / completed + best scores |
| `POST` | `/level/unlock` | Record level completion score; compute next unlock |
| `GET` | `/leaderboard` | Top sessions |
| `GET` | `/gamedata?level=N` | **Legacy** cached content from `gamedata.py` |
| `GET` | `/health` | Health + DB ping |

### Level unlock rules (`/level/unlock`)

- **Level 1:** `quiz_score` = streak; pass if `> 0`.
- **Level 2:** Pass if `quiz_score >= 70` (frontend sends **real** accuracy %).
- **Level 3:** Pass if `quiz_score >= 80` (real accuracy %).

`/api/levels/<user_id>` reads `level1Complete` / `level2Complete` from saved `progress.game_state_json` to set card status.

### CORS

Allowed origins include `localhost:5500` and `FRONTEND_URL` from `.env`.

---

## Database

### Tables (`db.py`)

| Table | Purpose |
|--------|---------|
| `users` | Unique username (case-insensitive index) |
| `sessions` | One row per play attempt (`UUID`) |
| `scores` | Multiple rows per session — see `organ` column below |
| `progress` | One JSON snapshot per session (`game_state_json`) |

### `scores.organ` values

| Value | Meaning |
|--------|---------|
| `LIVE` | Current run — leaderboard & level score columns |
| `FINAL` | Written on full game completion |
| `blood`, `eyes`, … | Per-organ snapshot when healed |

Columns `level1_score`, `level2_score`, `level3_score` on `LIVE` rows store best per-level metrics.

### Migrations

`MIGRATE_TABLES_SQL` runs on every startup (idempotent `ADD COLUMN IF NOT EXISTS`). Add new migrations there when schema changes.

---

## Persistence & resume

### Local (browser)

- Key: `bodyquest_session` in `localStorage`.
- Written by `persistLocalSession()` on screen changes and saves.
- Stores `sessionId`, `screen`, `currentLevel`, and `snapshot` from `buildGameState()`.

### Server

- `saveGameState()` → `POST /api/progress/save` with full `gameState`.
- On load: `restoreFromSessionId()` merges snapshot into `GS`, then `restoreToScreen()` or `restoreInferredScreen()`.

### User flows

| Action | Behavior |
|--------|----------|
| **Play Level N** (level select) | `selectLevel()` → `resetLevelPlayState()` → fresh run for that level |
| **Resume** (level card) | `resumeGame()` → restore snapshot **without** reset |
| **Restart** (confirm) | `confirmRestart()` → reset level fields, keep session |

---

## Deployment

### Backend (Render / Railway)

1. Deploy `backend/` with `DATABASE_URL` set by host.
2. Set `FRONTEND_URL` to your static site URL.
3. `render.yaml` uses `gunicorn app:app` from `backend/`.
4. Optional: cron ping `/api/health` every 14 minutes on free tier to reduce cold starts.

### Frontend

Deploy `frontend/` as static files (Vercel, Netlify, S3, etc.). Update `api-config.js`:

```javascript
window.API_BASE = 'https://your-backend.onrender.com';
```

No build step required.

---

## Common development tasks

### Change API URL

Edit `frontend/api-config.js` only (or inject at deploy time).

### Tune L2/L3 scoring

Edit constants and logic in `game.js`: `DEDUCT`, `submitOpt`, `submitFood`, `healOrgan`, `gameComplete`.

### Tune health bars

`getInitialPatientHealth`, `getHealthGainPerOrgan`, `getHealthBarMin`, `recalcPatientHealth` in `game.js`.

### Add a new food image

1. Place PNG in `frontend/images/`.
2. Reference path in step `options[].image`.

### Sync Python `gamedata.py` with JS content

Only needed if external clients use `/api/gamedata`. Normal gameplay uses `frontend/data/*.js`. Keeping both in sync is manual today.

### Run without committing secrets

- Never commit `backend/.env`.
- Use `backend/.env.example` as template.

---

## Legacy & unused code

| Item | Notes |
|------|--------|
| `backend/gamedata.py` | Duplicate organ/quiz data for `/api/gamedata`; not used by `loadGameData()` |
| `showLevelQuiz()` / `level-quiz` screen | Old end-of-level quiz unlock; replaced by in-game completion + `levelNComplete` flags |
| `frontend/organs_pause.js` | Not included in `index.html`; experimental — ignore unless integrating deliberately |
| `GAME_DATA.quiz` | Always `[]` in current loader |

---

## Troubleshooting

| Problem | Likely cause | Fix |
|---------|----------------|-----|
| “Game data missing” toast | Script order or missing `data/*.js` | Check `index.html` script tags |
| Could not connect to server | Backend down or wrong `API_BASE` | Start Flask; fix `api-config.js` |
| CORS error | Frontend origin not allowed | Set `FRONTEND_URL` in `.env` |
| Changes to questions not visible | Browser cache | Hard refresh (Cmd+Shift+R) |
| Level 2 still locked | No `level1Complete` in saved progress | Finish L1 or clear progress for test user |
| Broken organ image on map | Missing PNG | Add file or update `ORGAN_VISUAL_ASSETS` / `ORGANS_CORE.image` |
| `DATABASE_URL is not set` | Missing `.env` | Copy `.env.example` |

---

## Code map (`game.js` sections)

Search for these banner comments:

- `LOAD GAME DATA` — `loadGameData`, health helpers
- `LEVEL SELECT` — cards, `selectLevel`, `renderLevelCard`
- `LEVEL 1 — ORGAN IDENTIFICATION` — body map, hover card, streak
- `LEVEL 2/3 — AUTO ORGAN QUEUE` — investigation flow
- `LEVEL QUIZ (legacy)` — unused quiz UI
- Session restore — `restoreFromSessionId`, `resumeGame`
- `PATIENT SCREEN` — `showPatientScreen`, sidebar
- Game screen / steps — `renderGameScreen`, `submitOpt`, `submitFood`
- Complete screens — `completeLevel1`, `showLevel2Complete`, `finishLevel3`

---

## NCERT & content guidelines

- Target **Class 9–10** biology (Life Processes, Why Do We Fall Ill, Control & Coordination).
- Keep language simple; one clear idea per question.
- L1 symptoms must map to **one organ’s disease** only (use `challengeSymptoms`).
- L3 scenarios may combine clues but the answer set must still be unambiguous for that organ.
- Tag chapters in `hoverInfo.ncertChapter` for teacher alignment.

---

## Contact & product context

Built for **UTMT — Under The Mango Tree** (utmt.org learning games). For product questions (scoring rules, syllabus scope), confirm with curriculum owners before large content changes.

When in doubt: **edit `frontend/data/`**, **test in browser**, **use backend only for persistence and leaderboard**.
