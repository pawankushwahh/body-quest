// BODY QUEST — organ data loader (merges per-level question files)
// Edit questions in:
//   data/level1-organs.js  — Level 1 symptoms & hover cards
//   data/level2-organs.js  — Level 2 five-step Q&A
//   data/level3-organs.js  — Level 3 scenarios & advanced Q&A
// Shared metadata: data/organs-shared.js

function buildOrganForLevel(organId, level) {
  const core = ORGANS_CORE[organId];
  if (!core) return null;

  const base = JSON.parse(JSON.stringify(core));
  const l1 = ORGANS_LEVEL1[organId] || {};
  const l2 = ORGANS_LEVEL2[organId] || {};
  const l3 = ORGANS_LEVEL3[organId] || {};

  if (level === 1) {
    return {
      ...base,
      symptoms: l1.symptoms ? [...l1.symptoms] : [],
      challengeSymptoms: l1.challengeSymptoms ? [...l1.challengeSymptoms] : [],
      hoverInfo: l1.hoverInfo ? JSON.parse(JSON.stringify(l1.hoverInfo)) : null
    };
  }

  if (level === 2) {
    return {
      ...base,
      symptoms: l1.symptoms ? [...l1.symptoms] : [],
      hoverInfo: l1.hoverInfo ? JSON.parse(JSON.stringify(l1.hoverInfo)) : null,
      steps: l2.steps ? JSON.parse(JSON.stringify(l2.steps)) : []
    };
  }

  if (level === 3) {
    return {
      ...base,
      symptoms: l1.symptoms ? [...l1.symptoms] : [],
      hoverInfo: l1.hoverInfo ? JSON.parse(JSON.stringify(l1.hoverInfo)) : null,
      level3Scenario: l3.level3Scenario
        ? JSON.parse(JSON.stringify(l3.level3Scenario))
        : null,
      steps: l3.steps ? JSON.parse(JSON.stringify(l3.steps)) : []
    };
  }

  return base;
}

/** Full organ records (all levels) — used by body map, resume, summaries */
const ORGANS_BY_ID = {};
ALL_ORGAN_IDS.forEach(id => {
  const core = ORGANS_CORE[id];
  const l1 = ORGANS_LEVEL1[id] || {};
  const l2 = ORGANS_LEVEL2[id] || {};
  const l3 = ORGANS_LEVEL3[id] || {};
  ORGANS_BY_ID[id] = {
    ...JSON.parse(JSON.stringify(core)),
    symptoms: l1.symptoms ? [...l1.symptoms] : [],
    challengeSymptoms: l1.challengeSymptoms ? [...l1.challengeSymptoms] : [],
    hoverInfo: l1.hoverInfo ? JSON.parse(JSON.stringify(l1.hoverInfo)) : null,
    steps: l2.steps ? JSON.parse(JSON.stringify(l2.steps)) : [],
    level3Scenario: l3.level3Scenario
      ? JSON.parse(JSON.stringify(l3.level3Scenario))
      : null,
    stepsLevel3: l3.steps ? JSON.parse(JSON.stringify(l3.steps)) : []
  };
});
