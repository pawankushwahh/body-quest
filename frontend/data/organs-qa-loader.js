// BODY QUEST — loads all level Q&A from a single JSON file
// Edit content in: data/organs-qa.json

let ORGANS_LEVEL1 = {};
let ORGANS_LEVEL2 = {};
let ORGANS_LEVEL3 = {};

let _organsQaPromise = null;

async function loadOrgansQA() {
  if (_organsQaPromise) return _organsQaPromise;

  _organsQaPromise = fetch('data/organs-qa.json')
    .then(res => {
      if (!res.ok) throw new Error(`Failed to load organs-qa.json (${res.status})`);
      return res.json();
    })
    .then(data => {
      ORGANS_LEVEL1 = data.level1 || {};
      ORGANS_LEVEL2 = data.level2 || {};
      ORGANS_LEVEL3 = data.level3 || {};
      if (typeof buildOrgansById === 'function') buildOrgansById();
      return data;
    })
    .catch(err => {
      _organsQaPromise = null;
      throw err;
    });

  return _organsQaPromise;
}
