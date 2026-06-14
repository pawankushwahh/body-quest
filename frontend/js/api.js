// BODY QUEST — api.js
async function apiPost(ep, data) {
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
  try { return await (await fetch(`${window.API_BASE}/api${ep}`)).json(); }
  catch { return null; }
}
