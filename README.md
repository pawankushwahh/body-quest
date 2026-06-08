# Body Quest 🫀

**Journey Inside the Human Body** — an NCERT Class 9–10 biology learning game for the [UTMT Learning Games Portal](https://utmt.org).

Students help patient **Rohan** across three levels: identify organs on a body map, investigate nutrient-related diseases, and complete advanced clinical diagnosis challenges.

**Status:** Content and assets are finalized for all three levels (10 organs × 5 steps in L2/L3, full L1 body map, 80 food/organ images in `frontend/images/`).

---

## Documentation

| Guide | Audience |
|--------|----------|
| **[docs/DEVELOPER.md](docs/DEVELOPER.md)** | Engineers — architecture, API, state, deployment, code map |
| **[docs/CONTENT.md](docs/CONTENT.md)** | Writers / teachers — editing questions & NCERT content |
| **[frontend/data/README.md](frontend/data/README.md)** | Quick pointer to per-level data files |

---

## Quick start

### Frontend only (no database)

```bash
cd frontend
open index.html
# Or use Live Server / python -m http.server 5500
```

Gameplay works; scores and leaderboard need the backend.

### Full stack

```bash
# 1. PostgreSQL
createdb bodyquest

# 2. Backend
cd backend
cp .env.example .env   # set DATABASE_URL (macOS: use your username, not "postgres")
pip install -r requirements.txt
python app.py          # http://127.0.0.1:5001

# 3. Frontend — set API in frontend/api-config.js
window.API_BASE = 'http://127.0.0.1:5001';

# 4. Serve frontend on http://localhost:5500 (or similar)
```

Tables are created automatically on first backend run.

---

## Project structure

```
body-quest/
├── docs/                 ← Developer & content documentation
├── frontend/
│   ├── index.html        ← All screens (SPA)
│   ├── game.js           ← Game logic & GS state
│   ├── style.css
│   ├── organs.js         ← Merges data/*.js per level
│   ├── data/             ← Game content (source of truth)
│   └── images/
└── backend/
    ├── app.py            ← Flask API
    ├── db.py             ← PostgreSQL schema
    └── gamedata.py       ← Legacy duplicate (API only)
```

---

## Three levels (summary)

| Level | Mode | What players do |
|-------|------|-----------------|
| **1** | Organ identification | Match symptoms to body-map organs (5 left / 5 right); 5 clues per organ; answer feedback + **Next Question**; wrong → new random question from remaining organs; build a streak |
| **2** | Investigation | 5 steps × 10 organs; health 0% → +10%/organ (max 100%); 70% accuracy to pass |
| **3** | Advanced | Same flow + **scenario cards**; clinical, integrative questions (no L2 repeat); health 0% → +10%/organ; pass at **80%** accuracy |

**Scoring (L2/L3):** +100 correct, +50 first try, −30 wrong, +200 per organ healed, +500 on full completion. **L1** saves final **streak** as `level1Score`.

**Answer rules (L2/L3):** Wrong answers do not reveal the correct option; players retry until correct. Food steps require **all** correct foods and **no** incorrect selections.

**Option randomization (L2/L3):** MCQ and food options are shuffled at runtime. Toggle with `GAME_FEATURES.shuffleOptions` in `organs-shared.js` (see [docs/DEVELOPER.md](docs/DEVELOPER.md#option-randomization-l2--l3)).

**Level complete screens:** Scrollable results panels with stats, topics-to-revise, and an optional **Revision Quiz** (L2, L3, and final results). See [docs/DEVELOPER.md](docs/DEVELOPER.md#level-completion--revision-quiz).

**Content:** Edit `frontend/data/level1-organs.js`, `level2-organs.js`, `level3-organs.js` — see [docs/CONTENT.md](docs/CONTENT.md).

**Food images:** Level 2 uses 40 base food PNGs; Level 3 adds 18 more (10 single foods + 8 composite combos). Paths in data look like `images/spinach.png`. Missing files show the option emoji (not a broken image). Full catalog: [docs/CONTENT.md#images](docs/CONTENT.md#images).

---

## API (backend)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/session/start` | Start session |
| POST | `/api/progress/save` | Save game state JSON |
| GET | `/api/progress/<session_id>` | Load progress |
| GET | `/api/levels/<user_id>` | Level lock/unlock + scores |
| POST | `/api/level/unlock` | Record level completion |
| POST | `/api/score/update` | Live leaderboard row |
| GET | `/api/leaderboard` | Top scores |
| GET | `/api/health` | Health check |

Full reference: [docs/DEVELOPER.md#backend--api](docs/DEVELOPER.md#backend--api).

---

## Deployment

- **Backend:** Deploy `backend/` to Render/Railway; set `DATABASE_URL` and `FRONTEND_URL`. See `backend/render.yaml`.
- **Frontend:** Static host; set `frontend/api-config.js` → production API URL.

Details: [docs/DEVELOPER.md#deployment](docs/DEVELOPER.md#deployment).

---

## Tech stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Python 3.12+, Flask, PostgreSQL (`psycopg2` pool)
- Fonts: Orbitron + Exo 2

---

Built for **UTMT — Under The Mango Tree** | Learn to Build AI Products
