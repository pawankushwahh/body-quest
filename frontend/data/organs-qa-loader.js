// BODY QUEST — loads all level Q&A from organs-qa-data.js (synced from organs-qa.json)
// Edit content in: data/organs-qa.json
// After editing JSON, run: node scripts/sync-organs-qa.mjs

let ORGANS_LEVEL1 = {};
let ORGANS_LEVEL2 = {};
let ORGANS_LEVEL3 = {};

let _organsQaLoaded = false;

function applyOrgansQAData(data) {
  ORGANS_LEVEL1 = data.level1 || {};
  ORGANS_LEVEL2 = data.level2 || {};
  ORGANS_LEVEL3 = data.level3 || {};
  if (typeof buildOrgansById === 'function') buildOrgansById();
  _organsQaLoaded = true;
}

async function loadOrgansQA() {
  if (_organsQaLoaded) return;

  if (typeof ORGANS_QA_DATA !== 'undefined') {
    applyOrgansQAData(ORGANS_QA_DATA);
    return;
  }

  // HTTP fallback when data script is missing (e.g. dev server only)
  const url = new URL('data/organs-qa.json', document.baseURI || window.location.href);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load organs-qa.json (${res.status})`);
  applyOrgansQAData(await res.json());
}
