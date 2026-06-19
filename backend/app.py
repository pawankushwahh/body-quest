"""
app.py — Body Quest Backend (OPTIONAL)

The frontend game runs fully offline using browser localStorage/sessionStorage.
No API or PostgreSQL connection is required for gameplay, progress, resume, or
level unlocks.

This backend is only for optional services:
  - Global leaderboard (/api/leaderboard, /api/score/update)
  - Admin analytics / legacy session storage (other /api/* routes)

Speed improvements applied:
  1. Connection pooling  — get_conn()/release_conn() via ThreadedConnectionPool
  2. Gamedata cache      — /api/gamedata built once at startup, zero recomputation
  3. Leaner /api/levels  — single DB query for quiz scores (no extra round trip)
"""

from fastapi import FastAPI, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os, json, re
from datetime import datetime
from dotenv import load_dotenv
from db import get_conn, get_cursor, release_conn, create_tables
from gamedata import STATIC_LEVELS, STATIC_ORGANS, STATIC_QUIZZES, STATIC_PATIENT

load_dotenv()

app = FastAPI()
FRONTEND_URL = os.getenv('FRONTEND_URL', '*')

if FRONTEND_URL != '*':
    cors_origins = [
        'http://127.0.0.1:5500',
        'http://localhost:5500',
        'http://127.0.0.1:3000',
        FRONTEND_URL,
    ]
    allow_credentials = True
else:
    cors_origins = ['*']
    allow_credentials = False

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=allow_credentials,
    allow_methods=['*'],
    allow_headers=['*'],
)


# ═══════════════════════════════════════════════════════════════════════════════
#  GAMEDATA CACHE  — built once at import time, never recomputed per request
# ═══════════════════════════════════════════════════════════════════════════════

_gamedata_cache: dict = {}

def _build_gamedata_cache():
    for lv in STATIC_LEVELS:
        lid      = lv['id']
        oids     = lv.get('organ_ids', [o['id'] for o in STATIC_ORGANS])
        order    = {oid: i for i, oid in enumerate(oids)}
        organs   = sorted(
            [o for o in STATIC_ORGANS if o['id'] in oids],
            key=lambda o: order.get(o['id'], 99)
        )
        _gamedata_cache[lid] = {
            'patient': STATIC_PATIENT,
            'organs':  organs,
            'quiz':    STATIC_QUIZZES.get(lid, []),
            'level': {
                'id':             lid,
                'title':          lv['title'],
                'min_pass_score': lv['min_pass_score'],
            }
        }

_build_gamedata_cache()   # runs once at startup — all levels pre-built in memory


# ─── Username validation ──────────────────────────────────────────────────────

def sanitize_username(raw: str) -> str:
    return raw.strip()

def validate_username(name: str):
    if not name:                                   return "Username is required."
    if len(name) < 3:                              return "Username must be at least 3 characters."
    if len(name) > 30:                             return "Username must be 30 characters or fewer."
    if ' ' in name:                                return "No spaces — use _ or - instead."
    if not re.match(r'^[a-zA-Z0-9_\-]+$', name):  return "Only letters, numbers, _ and - allowed."
    if name[0]  in ('_', '-'):                     return "Username cannot start with _ or -."
    if name[-1] in ('_', '-'):                     return "Username cannot end with _ or -."
    return None


def overall_score_from_game_state(gs: dict) -> int:
    """
    Leaderboard / LIVE row total_score — matches frontend getOverallScore().
    Uses overallScore when present; otherwise sums committed levels + active run.
    """
    if not gs:
        return 0
    if gs.get('overallScore') is not None:
        try:
            return max(0, int(gs['overallScore']))
        except (TypeError, ValueError):
            pass

    total = 0
    if gs.get('level1Complete'):
        total += max(0, int(gs.get('level1Score') or 0))
    if gs.get('level2Complete'):
        total += max(0, int(gs.get('level2Score') or 0))
    if gs.get('level3Complete'):
        total += max(0, int(gs.get('level3Score') or 0))
    if gs.get('level4Complete'):
        total += max(0, int(gs.get('level4Score') or 0))

    try:
        lvl = int(gs.get('currentLevel') or 1)
    except (TypeError, ValueError):
        lvl = 1

    screen = str(gs.get('screen') or '')
    end_screens = ('level1-complete', 'level2-complete', 'level3-complete', 'level4-complete', 'complete')
    if screen in end_screens or gs.get('levelReplay'):
        return max(0, total)

    run = max(0, int(gs.get('levelRunScore') or gs.get('score') or 0))
    if lvl == 1 and not gs.get('level1Complete'):
        total += run
    elif lvl == 2 and not gs.get('level2Complete'):
        total += run
    elif lvl == 3 and not gs.get('level3Complete'):
        total += run
    elif lvl == 4 and not gs.get('level4Complete'):
        total += run

    return max(0, total)


# ─── API: Check username availability ────────────────────────────────────────

@app.post('/api/username/check')
def check_username(data: dict = Body(default={})):
    data     = data or {}
    username = sanitize_username(str(data.get('username', '')))
    err = validate_username(username)
    if err:
        return {'available': False, 'error': err}
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("SELECT id FROM users WHERE LOWER(username) = LOWER(%s)", (username,))
        row = cur.fetchone()
        if row:
            return {'available': False, 'error': None, 'exists': True}
        return {'available': True, 'error': None, 'exists': False}
    except Exception as e:
        return JSONResponse({'available': None, 'error': str(e)}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Start Session ───────────────────────────────────────────────────────

@app.post('/api/session/start')
def start_session(data: dict = Body(default={})):
    data     = data or {}
    username = sanitize_username(str(data.get('username', '')))
    err = validate_username(username)
    if err:
        return JSONResponse({'error': err}, status_code=400)

    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)

        cur.execute(
            "SELECT id, username FROM users WHERE LOWER(username) = LOWER(%s)",
            (username,)
        )
        user = cur.fetchone()

        if user:
            user_id     = user['id']
            is_new_user = False
            username    = user['username']
        else:
            cur.execute("INSERT INTO users (username) VALUES (%s) RETURNING id", (username,))
            user_id     = cur.fetchone()['id']
            is_new_user = True

        cur.execute("INSERT INTO sessions (user_id) VALUES (%s) RETURNING id", (user_id,))
        session_id = cur.fetchone()['id']

        cur.execute("""
            INSERT INTO scores
                (session_id, user_id, organ, total_score,
                 organs_healed, correct_answers, wrong_answers,
                 total_questions, revision_topics,
                 level1_score, level2_score, level3_score, level4_score)
            VALUES (%s, %s, 'LIVE', 0, 0, 0, 0, 0, '[]', 0, 0, 0, 0)
            ON CONFLICT (session_id, organ) DO NOTHING
        """, (str(session_id), user_id))

        conn.commit()

        prior_session_id = None
        if not is_new_user:
            cur.execute("""
                SELECT id FROM sessions
                WHERE user_id = %s
                  AND id != %s
                  AND (completed = FALSE OR completed IS NULL)
                ORDER BY created_at DESC
                LIMIT 1
            """, (user_id, str(session_id)))
            row = cur.fetchone()
            prior_session_id = str(row['id']) if row else None

        return {
            'session_id':       str(session_id),
            'user_id':          user_id,
            'username':         username,
            'is_new_user':      is_new_user,
            'is_returning':     not is_new_user,
            'prior_session_id': prior_session_id,
        }

    except Exception as e:
        if conn: conn.rollback()
        print(f"start_session error: {e}")
        return JSONResponse({'error': 'Could not start session.'}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Update Live Score ───────────────────────────────────────────────────

@app.post('/api/score/update')
def update_score(data: dict = Body(default={})):
    """Body score field = overall total (all completed levels + current run)."""
    data          = data or {}
    session_id    = str(data.get('session_id', '')).strip()
    total_score   = max(0, int(data.get('score', 0)))
    organs_healed = int(data.get('organs_healed', 0))
    correct       = int(data.get('correct_answers', 0))
    wrong         = int(data.get('wrong_answers', 0))
    level1_score  = max(0, int(data.get('level1Score', 0)))
    level2_score  = max(0, int(data.get('level2Score', 0)))
    level3_score  = max(0, int(data.get('level3Score', 0)))
    level4_score  = max(0, int(data.get('level4Score', 0)))

    if not session_id:
        return JSONResponse({'error': 'session_id required'}, status_code=400)

    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("SELECT user_id FROM sessions WHERE id = %s", (session_id,))
        row = cur.fetchone()
        if not row:
            return JSONResponse({'error': 'Session not found'}, status_code=404)
        user_id = row['user_id']

        cur.execute("""
            INSERT INTO scores
                (session_id, user_id, organ, total_score,
                 organs_healed, correct_answers, wrong_answers,
                 total_questions, updated_at,
                 level1_score, level2_score, level3_score, level4_score)
            VALUES (%s, %s, 'LIVE', %s, %s, %s, %s, %s, NOW(), %s, %s, %s, %s)
            ON CONFLICT (session_id, organ)
            DO UPDATE SET
                total_score     = EXCLUDED.total_score,
                organs_healed   = EXCLUDED.organs_healed,
                correct_answers = EXCLUDED.correct_answers,
                wrong_answers   = EXCLUDED.wrong_answers,
                total_questions = EXCLUDED.total_questions,
                level1_score    = EXCLUDED.level1_score,
                level2_score    = EXCLUDED.level2_score,
                level3_score    = EXCLUDED.level3_score,
                level4_score    = EXCLUDED.level4_score,
                updated_at      = NOW()
        """, (session_id, user_id, total_score, organs_healed,
              correct, wrong, correct + wrong,
              level1_score, level2_score, level3_score, level4_score))

        conn.commit()
        return {'success': True}

    except Exception as e:
        if conn: conn.rollback()
        print(f"update_score error: {e}")
        return JSONResponse({'error': 'Could not update score.'}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Save Per-Organ Score ────────────────────────────────────────────────

@app.post('/api/score/save')
def save_score(data: dict = Body(default={})):
    data       = data or {}
    session_id = str(data.get('session_id', '')).strip()
    organ      = str(data.get('organ', ''))[:50]
    score      = max(0, int(data.get('score', 0)))

    if not session_id:
        return JSONResponse({'error': 'session_id required'}, status_code=400)

    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("SELECT user_id FROM sessions WHERE id = %s", (session_id,))
        row = cur.fetchone()
        if not row:
            return JSONResponse({'error': 'Session not found'}, status_code=404)
        user_id = row['user_id']

        cur.execute("""
            INSERT INTO scores (session_id, user_id, organ, total_score)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (session_id, organ)
            DO UPDATE SET total_score = EXCLUDED.total_score, updated_at = NOW()
        """, (session_id, user_id, organ, score))

        conn.commit()
        return {'success': True, 'score': score}

    except Exception as e:
        if conn: conn.rollback()
        print(f"save_score error: {e}")
        return JSONResponse({'error': 'Could not save score.'}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Save Progress ───────────────────────────────────────────────────────

@app.post('/api/progress/save')
def save_progress(data: dict = Body(default={})):
    data       = data or {}
    session_id = str(data.get('session_id', '')).strip()
    game_state = data.get('gameState', {})

    if not session_id:
        return JSONResponse({'error': 'session_id required'}, status_code=400)

    organs_healed   = len(game_state.get('organsHealed', []))
    total_score     = overall_score_from_game_state(game_state)
    correct_answers = max(0, int(game_state.get('totalCorrect', 0)))
    wrong_answers   = max(0, int(game_state.get('totalWrong', 0)))
    is_completed    = bool(game_state.get('completed', False))
    level1_score    = max(0, int(game_state.get('level1Score', 0)))
    level2_score    = max(0, int(game_state.get('level2Score', 0)))
    level3_score    = max(0, int(game_state.get('level3Score', 0)))
    level4_score    = max(0, int(game_state.get('level4Score', 0)))

    seen, revision_list = set(), []
    for t in game_state.get('wrongTopics', []):
        q   = t.get('question', '')
        key = f"{t.get('organName','')}||{q}"
        if key not in seen:
            seen.add(key)
            revision_list.append(
                f"{t.get('organName','')} — {q[:77]}{'…' if len(q) > 77 else ''}"
            )

    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("SELECT user_id FROM sessions WHERE id = %s", (session_id,))
        row = cur.fetchone()
        if not row:
            return JSONResponse({'error': 'Session not found'}, status_code=404)
        user_id       = row['user_id']
        revision_json = json.dumps(revision_list)

        score_upsert = """
            INSERT INTO scores
                (session_id, user_id, organ, total_score, organs_healed,
                 correct_answers, wrong_answers, total_questions,
                 revision_topics, updated_at,
                 level1_score, level2_score, level3_score, level4_score)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), %s, %s, %s, %s)
            ON CONFLICT (session_id, organ)
            DO UPDATE SET
                total_score     = EXCLUDED.total_score,
                organs_healed   = EXCLUDED.organs_healed,
                correct_answers = EXCLUDED.correct_answers,
                wrong_answers   = EXCLUDED.wrong_answers,
                total_questions = EXCLUDED.total_questions,
                revision_topics = EXCLUDED.revision_topics,
                level1_score    = EXCLUDED.level1_score,
                level2_score    = EXCLUDED.level2_score,
                level3_score    = EXCLUDED.level3_score,
                level4_score    = EXCLUDED.level4_score,
                updated_at      = NOW()
        """
        args = (session_id, user_id, None, total_score, organs_healed,
                correct_answers, wrong_answers,
                correct_answers + wrong_answers, revision_json,
                level1_score, level2_score, level3_score, level4_score)

        cur.execute(score_upsert, args[:2] + ('FINAL',) + args[3:])
        cur.execute(score_upsert, args[:2] + ('LIVE',)  + args[3:])

        cur.execute("""
            INSERT INTO progress (session_id, user_id, game_state_json, updated_at)
            VALUES (%s, %s, %s, NOW())
            ON CONFLICT (session_id)
            DO UPDATE SET game_state_json = EXCLUDED.game_state_json, updated_at = NOW()
        """, (session_id, user_id, json.dumps(game_state)))

        if is_completed and organs_healed >= 10:
            cur.execute(
                "UPDATE sessions SET completed = TRUE WHERE id = %s", (session_id,)
            )

        conn.commit()
        return {'success': True}

    except Exception as e:
        if conn: conn.rollback()
        print(f"save_progress error: {e}")
        return JSONResponse({'error': 'Could not save progress.'}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Get Progress ────────────────────────────────────────────────────────

@app.get('/api/progress/{session_id}')
def get_progress(session_id: str):
    if not re.match(r'^[a-f0-9\-]{36}$', session_id):
        return JSONResponse({'progress': None}, status_code=400)
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute(
            "SELECT game_state_json FROM progress WHERE session_id = %s", (session_id,)
        )
        row = cur.fetchone()
        if not row:
            return {'progress': None}
        return {'progress': json.loads(row['game_state_json'])}
    except Exception as e:
        return JSONResponse({'progress': None, 'error': str(e)}, status_code=500)
    finally:
        release_conn(conn)


# ─── API: Leaderboard ─────────────────────────────────────────────────────────

@app.get('/api/leaderboard')
def get_leaderboard():
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("""
            WITH best_per_user AS (
                SELECT DISTINCT ON (sc.user_id)
                    sc.session_id, sc.user_id,
                    sc.total_score, sc.organs_healed,
                    sc.correct_answers, sc.wrong_answers, sc.total_questions,
                    sc.level1_score, sc.level2_score, sc.level3_score, sc.level4_score
                FROM scores sc
                WHERE sc.organ = 'LIVE'
                ORDER BY sc.user_id, sc.total_score DESC
            )
            SELECT
                u.username,
                b.total_score, b.organs_healed,
                b.correct_answers, b.wrong_answers, b.total_questions,
                b.level1_score, b.level2_score, b.level3_score, b.level4_score,
                COALESCE(se.completed, FALSE) AS completed,
                CASE WHEN COALESCE(se.completed, FALSE)
                     THEN COALESCE(f.revision_topics, '[]')
                     ELSE '[]'
                END AS revision_topics
            FROM best_per_user b
            JOIN users    u  ON u.id  = b.user_id
            JOIN sessions se ON se.id = b.session_id
            LEFT JOIN scores f ON f.session_id = b.session_id AND f.organ = 'FINAL'
            ORDER BY b.total_score DESC
            LIMIT 10
        """)
        rows = []
        for row in cur.fetchall():
            try:
                topics = json.loads(row['revision_topics'] or '[]')
            except Exception:
                topics = []
            rows.append({
                'username':        row['username'],
                'total_score':     row['total_score'],
                'organs_healed':   row['organs_healed'],
                'correct_answers': row['correct_answers'],
                'wrong_answers':   row['wrong_answers'],
                'total_questions': row['total_questions'],
                'level1_score':    row['level1_score'],
                'level2_score':    row['level2_score'],
                'level3_score':    row['level3_score'],
                'level4_score':    row['level4_score'],
                'completed':       row['completed'],
                'status':          'COMPLETE' if row['completed'] else 'LIVE',
                'revision_topics': topics,
            })
        return {'leaderboard': rows}

    except Exception as e:
        print(f"leaderboard error: {e}")
        return JSONResponse({'leaderboard': [], 'error': str(e)}, status_code=500)
    finally:
        release_conn(conn)


# ═══════════════════════════════════════════════════════════════════════════════
#  STATIC CONTENT ENDPOINTS  (data comes from gamedata.py — no DB involved)
# ═══════════════════════════════════════════════════════════════════════════════

def get_user_level_statuses(user_id):
    """
    Returns { level_id: 'locked' | 'available' | 'completed' } for every level.
    Level 1 is always available. Unlock L2/L3 via level1Complete / level2Complete
    in saved progress (or legacy completed-session currentLevel).
    """
    statuses = {}
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("""
            SELECT p.game_state_json, s.completed
            FROM progress p
            JOIN sessions s ON s.id = p.session_id
            WHERE p.user_id = %s
            ORDER BY p.updated_at DESC
        """, (user_id,))
        rows = cur.fetchall()

        completed_levels = set()
        level1_complete = False
        level2_complete = False
        level3_complete = False
        for row in rows:
            try:
                gs = json.loads(row['game_state_json'] or '{}')
                if gs.get('level1Complete'):
                    level1_complete = True
                    completed_levels.add(1)
                if gs.get('level2Complete'):
                    level2_complete = True
                    completed_levels.add(2)
                if gs.get('level3Complete'):
                    level3_complete = True
                    completed_levels.add(3)
                if gs.get('level4Complete') or (row['completed'] and gs.get('currentLevel') == 4):
                    completed_levels.add(4)
                lv = gs.get('currentLevel')
                if row['completed'] and lv:
                    completed_levels.add(int(lv))
            except Exception:
                pass

        for i, lv in enumerate(STATIC_LEVELS):
            lid = lv['id']
            if lid in completed_levels:
                statuses[lid] = 'completed'
            elif lid == 1:
                statuses[lid] = 'available'
            elif lid == 2 and level1_complete:
                statuses[lid] = 'available'
            elif lid == 3 and level2_complete:
                statuses[lid] = 'available'
            elif lid == 4 and level3_complete:
                statuses[lid] = 'available'
            elif i > 0 and STATIC_LEVELS[i - 1]['id'] in completed_levels:
                statuses[lid] = 'available'
            else:
                statuses[lid] = 'locked'

    except Exception as e:
        print(f"get_user_level_statuses error: {e}")
        for i, lv in enumerate(STATIC_LEVELS):
            statuses[lv['id']] = 'available' if i == 0 else 'locked'
    finally:
        release_conn(conn)

    return statuses


@app.get('/api/levels/{user_id}')
def get_levels(user_id: int):
    """
    Returns all levels with lock/unlock/completed status + saved quiz scores.
    Single DB query for quiz scores — no extra round trip.
    """
    statuses    = get_user_level_statuses(user_id)
    quiz_scores = {1: None, 2: None, 3: None, 4: None}
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("""
            SELECT level1_score, level2_score, level3_score, level4_score
            FROM scores
            WHERE user_id = %s AND organ = 'LIVE'
            ORDER BY total_score DESC
            LIMIT 1
        """, (user_id,))
        row = cur.fetchone()
        if row:
            quiz_scores = {
                1: row['level1_score'] or None,
                2: row['level2_score'] or None,
                3: row['level3_score'] or None,
                4: row['level4_score'] or None,
            }
    except Exception:
        pass
    finally:
        release_conn(conn)

    return {'levels': [
        {
            'id':          lv['id'],
            'sort_order':  lv['sort_order'],
            'title':       lv['title'],
            'description': lv['description'],
            'status':      statuses.get(lv['id'], 'locked'),
            'quiz_score':  quiz_scores.get(lv['id']),
        }
        for lv in STATIC_LEVELS
    ]}


@app.get('/api/gamedata')
def get_gamedata(level: int = Query(default=1)):
    """
    Returns organ + patient + quiz data for the requested level.
    Served from in-memory cache — zero DB calls, zero recomputation.
    Query param: ?level=<level_id>  (integer, default 1)
    """
    try:
        level_id = int(level)
    except (ValueError, TypeError):
        level_id = 1

    data = _gamedata_cache.get(level_id) or _gamedata_cache.get(1)
    return data


@app.post('/api/level/unlock')
def level_unlock(data: dict = Body(default={})):
    """
    Called after the end-of-level quiz. Saves quiz % to levelN_score column
    and returns next_level_id if the student passed.
    Body: { user_id, level_id, quiz_score }
    """
    data       = data or {}
    user_id    = int(data.get('user_id', 0))
    level_id   = int(data.get('level_id', 1))
    quiz_score = int(data.get('quiz_score', 0))

    if not user_id:
        return JSONResponse({'error': 'user_id required'}, status_code=400)

    current_level = next((lv for lv in STATIC_LEVELS if lv['id'] == level_id), None)
    if not current_level:
        return JSONResponse({'error': 'Level not found'}, status_code=404)

    min_pass = current_level.get('min_pass_score', 60)
    # All levels use map-click run score (not accuracy %)
    passed = quiz_score > 0
    current_idx   = next((i for i, lv in enumerate(STATIC_LEVELS) if lv['id'] == level_id), 0)
    next_level    = STATIC_LEVELS[current_idx + 1] if current_idx + 1 < len(STATIC_LEVELS) else None
    next_level_id = next_level['id'] if (next_level and passed) else None

    score_col_map = {1: 'level1_score', 2: 'level2_score', 3: 'level3_score', 4: 'level4_score'}
    score_col     = score_col_map.get(level_id)

    if score_col and passed:
        conn = None
        try:
            conn = get_conn()
            cur  = get_cursor(conn)
            cur.execute(f"""
                UPDATE scores
                SET {score_col} = GREATEST({score_col}, %s), updated_at = NOW()
                WHERE user_id = %s
                  AND organ = 'LIVE'
                  AND id = (
                    SELECT id FROM scores
                    WHERE user_id = %s AND organ = 'LIVE'
                    ORDER BY updated_at DESC LIMIT 1
                  )
            """, (quiz_score, user_id, user_id))
            conn.commit()
        except Exception as e:
            if conn: conn.rollback()
            print(f"level_unlock score save error: {e}")
        finally:
            release_conn(conn)

    return {
        'success':       True,
        'passed':        passed,
        'quiz_score':    quiz_score,
        'min_pass':      min_pass,
        'next_level_id': next_level_id,
        'message':       '🎉 Level unlocked!' if passed else f'Need {min_pass}% to pass. Try again!'
    }


# ─── API: Health Check ────────────────────────────────────────────────────────

@app.get('/api/health')
def health():
    status = {'status': 'ok', 'timestamp': datetime.utcnow().isoformat()}
    conn = None
    try:
        conn = get_conn()
        cur  = get_cursor(conn)
        cur.execute("SELECT 1")
        status['database'] = 'connected'
    except Exception as e:
        status['database'] = 'offline'
        status['note']     = str(e)
    finally:
        release_conn(conn)
    return status


# ─── Run ──────────────────────────────────────────────────────────────────────

if __name__ == '__main__':
    import uvicorn

    print("🔧 Setting up database tables...")
    create_tables()

    missing = [v for v in ('DATABASE_URL',) if not os.getenv(v)]
    if missing:
        print(f"⚠️  Missing env vars: {missing}")
    else:
        print("✅ DATABASE_URL found.")

    debug = os.getenv('FLASK_DEBUG', os.getenv('APP_DEBUG', 'false')).lower() == 'true'
    uvicorn.run(
        'app:app',
        host='0.0.0.0',
        port=int(os.getenv('PORT', 5001)),
        reload=debug,
    )
