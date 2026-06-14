"""
db.py — Database connection and schema setup
Uses psycopg2 to connect to Railway PostgreSQL (or any PostgreSQL server)

CONNECTION FLOW:
    get_conn()     →  borrows a connection from the shared pool
    release_conn() →  returns the connection back to the pool
    Every route calls get_conn() at the top and release_conn() in its finally block.
    The pool is created once at module import — no reconnect overhead per request.

SCHEMA:
    create_tables()  →  run once on startup to create all 4 tables if they don't exist
    migrate_tables() →  run once on startup to safely add new columns to existing tables
"""

import os
import psycopg2
import psycopg2.extras   # RealDictCursor — rows as dicts, not tuples
import psycopg2.pool
from dotenv import load_dotenv

load_dotenv()

# ─── Connection Pool ──────────────────────────────────────────────────────────
# Created once at module load. minconn=2 keeps two connections permanently open
# (fast for the first two concurrent requests). maxconn=10 caps total connections
# so Railway's free-tier PostgreSQL (max 25 connections) is never exhausted.

_pool: psycopg2.pool.ThreadedConnectionPool | None = None


def _get_pool() -> psycopg2.pool.ThreadedConnectionPool:
    global _pool
    if _pool is None:
        url = os.getenv('DATABASE_URL')
        if not url:
            raise RuntimeError("DATABASE_URL is not set in .env")
        _pool = psycopg2.pool.ThreadedConnectionPool(minconn=2, maxconn=10, dsn=url)
    return _pool


def get_conn():
    """Borrow a connection from the pool. Always pair with release_conn() in a finally block."""
    return _get_pool().getconn()


def release_conn(conn):
    """Return a connection to the pool. Pass close=True only if the connection is broken."""
    if conn:
        _get_pool().putconn(conn)


def get_cursor(conn):
    """
    Return a RealDictCursor so rows come back as dicts:
        {'id': 1, 'username': 'Alice'}
    instead of plain tuples.
    """
    return conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)


# ─── Schema ───────────────────────────────────────────────────────────────────

CREATE_TABLES_SQL = """

-- Table 1: users
-- One row per unique username.
CREATE TABLE IF NOT EXISTS users (
    id         SERIAL PRIMARY KEY,
    username   TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Case-insensitive unique index — prevents "Alice" and "alice" coexisting.
CREATE UNIQUE INDEX IF NOT EXISTS users_username_ci
    ON users (LOWER(username));


-- Table 2: sessions
-- One row per game attempt. A user can have many sessions.
CREATE TABLE IF NOT EXISTS sessions (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    INTEGER NOT NULL REFERENCES users(id),
    completed  BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- Table 3: scores
-- Multiple rows per session:
--   organ = 'LIVE'       → updated on every score change, powers leaderboard
--   organ = 'FINAL'      → saved when all 10 organs are healed
--   organ = 'blood' etc  → saved when that organ is healed
CREATE TABLE IF NOT EXISTS scores (
    id              SERIAL PRIMARY KEY,
    session_id      UUID NOT NULL REFERENCES sessions(id),
    user_id         INTEGER NOT NULL REFERENCES users(id),
    organ           TEXT NOT NULL,
    total_score     INTEGER DEFAULT 0,
    organs_healed   INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    wrong_answers   INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    revision_topics TEXT DEFAULT '[]',
    level1_score    INTEGER DEFAULT 0,
    level2_score    INTEGER DEFAULT 0,
    level3_score    INTEGER DEFAULT 0,
    level4_score    INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (session_id, organ)
);


-- Table 4: progress
-- Full game-state JSON snapshot. One row per session, upserted on every save.
CREATE TABLE IF NOT EXISTS progress (
    id              SERIAL PRIMARY KEY,
    session_id      UUID NOT NULL REFERENCES sessions(id) UNIQUE,
    user_id         INTEGER NOT NULL REFERENCES users(id),
    game_state_json TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

"""

# ─── Migration SQL ────────────────────────────────────────────────────────────
# ADD COLUMN IF NOT EXISTS is idempotent — safe to run on every startup.

MIGRATE_TABLES_SQL = """
ALTER TABLE scores ADD COLUMN IF NOT EXISTS level1_score INTEGER DEFAULT 0;
ALTER TABLE scores ADD COLUMN IF NOT EXISTS level2_score INTEGER DEFAULT 0;
ALTER TABLE scores ADD COLUMN IF NOT EXISTS level3_score INTEGER DEFAULT 0;
ALTER TABLE scores ADD COLUMN IF NOT EXISTS level4_score INTEGER DEFAULT 0;
"""


def create_tables():
    """
    Run once at server startup.
    Creates all 4 tables and runs any pending column migrations.
    Uses a raw connection (not the pool) so the pool doesn't need to exist yet.
    """
    conn = None
    try:
        url = os.getenv('DATABASE_URL')
        if not url:
            raise RuntimeError("DATABASE_URL is not set in .env")
        conn = psycopg2.connect(url)
        cur  = conn.cursor()
        cur.execute(CREATE_TABLES_SQL)
        cur.execute(MIGRATE_TABLES_SQL)
        conn.commit()
        print("✅ Database tables ready.")
    except Exception as e:
        print(f"❌ create_tables error: {e}")
        raise
    finally:
        if conn:
            conn.close()