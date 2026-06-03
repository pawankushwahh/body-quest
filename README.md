# Body Quest 🫀
**Journey Inside the Human Body — NCERT Biology Learning Game**

Built for UTMT Learning Games Portal (utmt.org/learning_games)

---

## Project Structure

```
body-quest/
├── frontend/
│   ├── index.html          ← All game screens
│   ├── style.css           ← Complete styling (dark medical theme)
│   ├── game.js             ← All game logic & state management
│   ├── api-config.js       ← API base URL configuration
│   ├── organs_pause.js     ← Organ pause/resume logic
│   └── images/             ← Food & organ images
├── backend/
│   ├── app.py              ← Flask API server
│   ├── db.py               ← Database connection pool & schema
│   ├── gamedata.py         ← All organ data, questions & quizzes (static)
│   ├── render.yaml         ← Render / Railway deployment config
│   ├── requirements.txt    ← Python dependencies
│   └── .env                ← Environment variables (never commit this)
└── README.md
```

---

## Game Content

All organ data, questions, and quizzes live in **`gamedata.py`** — no database needed for content. To add or edit questions, update that file and redeploy.

### 10 Organs across 3 Levels

| Level | Organs | Pass Score |
|-------|--------|------------|
| 1 — The Sick Patient | Blood, Eyes, Bones, Lungs, Stomach | 60% |
| 2 — Advanced Diagnosis | Brain, Skin, Heart, Small Intestine, Large Intestine | 70% |
| 3 — Master Healer | All 10 organs (harder questions) | 80% |

### Nutrient–Disease Map

| Organ | Disease | Nutrient |
|-------|---------|----------|
| Blood | Anemia | Iron |
| Eyes | Night Blindness | Vitamin A |
| Bones | Rickets | Vitamin D |
| Lungs | Breathing Issues | Vitamin C |
| Stomach | Indigestion | Fiber |
| Brain | Lack of Concentration | Omega-3 |
| Skin | Dermatitis | Vitamin E |
| Heart | Poor Cardiovascular Health | Potassium |
| Small Intestine | Malabsorption Syndrome | Zinc |
| Large Intestine | Constipation | Dietary Fiber |

### 5 Tasks Per Organ

1. **Identify the disease** — MCQ diagnosis
2. **Choose the right food** — Food card selection
3. **Why this food?** — Reasoning MCQ
4. **How to prevent?** — Prevention MCQ
5. **Conceptual question** — NCERT Class 9–10 biology concept

### Scoring

| Action | Points |
|--------|--------|
| Correct answer | +100 |
| Reasoning / Concept question | +150 |
| First attempt bonus | +50 |
| Organ healed | +200 |
| All organs healed | +500 |
| **Max score** | **~5,000** |

---

## Setup Instructions

### Option A — Frontend Only (Simplest)

No backend or database needed. Just open the file.

```bash
cd body-quest/frontend
# Open index.html in your browser
# Mac:    open index.html
# Windows: start index.html
# Or use Live Server in VS Code
```

All gameplay works. Scores and leaderboard won't save without the backend.

---

### Option B — Full Stack (With Backend + Database)

#### Step 1 — Install PostgreSQL

```sql
psql -U postgres
CREATE DATABASE bodyquest;
\q
```

#### Step 2 — Set up Python environment

```bash
cd body-quest/backend
pip install -r requirements.txt
```

#### Step 3 — Configure environment

Create `backend/.env`:

```
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/bodyquest
FRONTEND_URL=http://localhost:5500
FLASK_DEBUG=true
PORT=5001
```

#### Step 4 — Run the Flask server

```bash
cd body-quest/backend
python app.py
```

Server starts at: `http://localhost:5001`

Tables are created automatically on first run.

---

## Deployment (Railway / Render)

1. Push the `backend/` folder to a GitHub repo
2. Create a new project on [Railway](https://railway.app) or [Render](https://render.com)
3. Add a PostgreSQL plugin — the `DATABASE_URL` env var is set automatically
4. Set `FRONTEND_URL` to your frontend's domain
5. Railway/Render uses `render.yaml` or detects `app.py` automatically

**Keep-alive (Railway free tier):** Railway sleeps after ~15 min of inactivity causing a 3–8 second cold start. To prevent this, add a free cron job at [cron-job.org](https://cron-job.org) pinging `https://your-app.up.railway.app/api/health` every 14 minutes.

---

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/session/start` | Start new game session |
| POST | `/api/score/update` | Update live score |
| POST | `/api/score/save` | Save per-organ score |
| POST | `/api/progress/save` | Save full game state |
| POST | `/api/level/unlock` | Submit quiz score, unlock next level |
| GET | `/api/gamedata?level=1` | Get organs + questions for a level |
| GET | `/api/levels/<user_id>` | Get all levels with lock/unlock status |
| GET | `/api/leaderboard` | Get top 10 scores |
| GET | `/api/progress/<session_id>` | Get saved progress |
| POST | `/api/username/check` | Check username availability |
| GET | `/api/health` | Health check |

---

## Database Tables

```sql
-- One row per unique player
CREATE TABLE users (id, username, created_at);

-- One row per game attempt
CREATE TABLE sessions (id, user_id, completed, created_at);

-- Multiple rows per session:
--   organ = 'LIVE'  → live leaderboard row
--   organ = 'FINAL' → saved on game complete
--   organ = 'blood' etc → saved per organ healed
CREATE TABLE scores (
    id, session_id, user_id, organ,
    total_score, organs_healed,
    correct_answers, wrong_answers, total_questions,
    revision_topics,
    level1_score, level2_score, level3_score,
    created_at, updated_at
);

-- Full game-state JSON snapshot, upserted on every save
CREATE TABLE progress (id, session_id, user_id, game_state_json, created_at, updated_at);
```

Tables are auto-created on first run via `db.py → create_tables()`.

---

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python 3.12, Flask, Flask-CORS
- **Database**: PostgreSQL + psycopg2 (connection pooling via `ThreadedConnectionPool`)
- **Game content**: Static Python (`gamedata.py`) — cached in memory at startup
- **Hosting**: Railway / Render (backend), any static host (frontend)

---

## Screens

1. **Main Menu** — Game intro, username input, start
2. **Patient Introduction** — Body map, symptom list, organ selection
3. **Organ Investigation** — 5-step gameplay per organ
4. **Organ Healed** — Celebration, fun fact, continue
5. **Level Complete / Quiz** — End-of-level quiz to unlock next level
6. **Game Complete** — Final score, grade, recovery animation
7. **Leaderboard** — Top 10 players
8. **How to Play** — Rules and scoring guide

---

Built for UTMT — Under The Mango Tree | Learn to Build AI Products