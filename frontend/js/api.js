// BODY QUEST — optional backend (global leaderboard / admin only; never required for gameplay)

function isBackendEnabled() {
  const base = window.API_BASE;
  return !!(base && String(base).trim() && String(base).trim() !== 'null');
}

async function apiPost(ep, data) {
  if (!isBackendEnabled()) return null;
  try {
    const r = await fetch(`${window.API_BASE}/api${ep}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(data)
    });
    return await r.json();
  } catch { return null; }
}

async function apiGet(ep) {
  if (!isBackendEnabled()) return null;
  try { return await (await fetch(`${window.API_BASE}/api${ep}`)).json(); }
  catch { return null; }
}

/** Optional global leaderboard submit — fails silently when backend is unavailable. */
async function submitGlobalLeaderboardEntry(payload) {
  if (!isBackendEnabled()) return false;
  const res = await apiPost('/score/update', payload);
  return !!res && !res.error;
}
