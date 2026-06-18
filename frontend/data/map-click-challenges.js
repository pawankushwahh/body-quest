// BODY QUEST — map-click challenge prompts (5 per organ per prompt type)
// Level 3 food prompts: food item + organ-related hint (see organs-qa.json → level3.challengeFoodPrompts).

function uniquePrompts(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const text = (item || '').trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Remove the target organ name from map-click clues so the answer is not given away. */
function sanitizeMapClickPrompt(text, organId, core) {
  if (!text) return '';
  let out = text.trim();
  const labels = [...new Set([
    core?.name,
    (organId || '').replace(/_/g, ' ')
  ].filter(Boolean))];

  for (const label of labels) {
    const esc = escapeRegExp(label);
    out = out
      .replace(new RegExp(`(affecting|pointing to|linked to)\\s+(his|her|the\\s+)?${esc}\\??`, 'gi'), '')
      .replace(new RegExp(`\\b(his|her)\\s+${esc}\\b`, 'gi'), 'he')
      .replace(new RegExp(`\\b(the|this|that)\\s+${esc}\\b`, 'gi'), 'this system')
      .replace(new RegExp(`\\b${esc}\\s+may\\b`, 'gi'), 'this may')
      .replace(new RegExp(`\\b${esc}\\s+needs\\b`, 'gi'), 'support may')
      .replace(new RegExp(`\\b${esc}\\s+health\\b`, 'gi'), 'health')
      .replace(new RegExp(`\\b${esc}\\s+barrier\\b`, 'gi'), 'protective barrier')
      .replace(new RegExp(`\\b${esc}\\s+nutrition\\b`, 'gi'), 'outer-layer nutrition')
      .replace(new RegExp(`\\b${esc}\\s+acid\\b`, 'gi'), 'digestive acid')
      .replace(new RegExp(`\\b${esc}\\s+beating\\b`, 'gi'), 'pounding')
      .replace(new RegExp(`\\b${esc}'s\\b`, 'gi'), "Rohan's")
      .replace(new RegExp(`\\b${esc}\\b`, 'gi'), '');
  }

  return out
    .replace(/\s+([,.!?;:—])/g, '$1')
    .replace(/(^|[.!?]\s*)—\s*/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+—\s+/g, ' — ')
    .trim();
}

function sanitizePromptList(list, organId, core) {
  return uniquePrompts(
    list.map(item => sanitizeMapClickPrompt(item, organId, core)).filter(Boolean)
  );
}

const MAP_CLICK_FUNCTION_EXTRAS = {
  blood: [
    'Makes hemoglobin to carry oxygen in red blood cells',
    'Keeps oxygen flowing to every part of the body'
  ],
  eyes: [
    'Uses light to form images we can see',
    'Helps the brain understand what we are looking at'
  ],
  bones: [
    'Works with muscles to help you move',
    'Stores minerals the body needs'
  ],
  lungs: [
    'Brings fresh oxygen into the body when you inhale',
    'Protects airways while exchanging gases'
  ],
  stomach: [
    'Breaks food into smaller pieces for digestion',
    'Mixes food with digestive juices'
  ],
  brain: [
    'Sends messages to control muscles and organs',
    'Stores memories and helps you learn'
  ],
  skin: [
    'Covers the body and keeps germs out',
    'Helps you feel touch, heat, and pain'
  ],
  heart: [
    'Pushes blood through arteries and veins',
    'Keeps blood circulating non-stop'
  ],
  small_intestine: [
    'Has tiny villi to absorb digested nutrients',
    'Receives partly digested food from the stomach'
  ],
  large_intestine: [
    'Removes water from waste before it leaves the body',
    'Supports helpful bacteria in the gut'
  ]
};

function buildFunctionChallengePool(l1, core) {
  const base = [...(l1?.hoverInfo?.functions || [])];
  const extras = MAP_CLICK_FUNCTION_EXTRAS[core?.id] || [];
  return uniquePrompts([...base, ...extras]).slice(0, 5);
}

function buildDiseaseChallengePool(l1, l2, core) {
  const identify = l2?.steps?.find(s => s.type === 'identify');
  const diseaseName = identify?.options?.[identify.correct] || core?.disease || 'Unknown';
  const symptoms = l1?.challengeSymptoms || l1?.symptoms || [];
  return sanitizePromptList([
    diseaseName,
    `Condition: ${diseaseName}`,
    ...symptoms
  ], core?.id, core).slice(0, 5);
}

function formatFoodChallengePrompt(entry) {
  if (typeof entry === 'string') return entry.trim();
  if (!entry || typeof entry !== 'object') return '';
  const emoji = entry.emoji ? `${entry.emoji} ` : '';
  const food = (entry.food || entry.name || '').trim();
  const hint = (entry.hint || '').trim();
  if (!food) return hint;
  if (!hint) return `${emoji}${food}`.trim();
  return `${emoji}${food} — Hint: ${hint}`;
}

function buildFoodChallengePool(l3, core) {
  const curated = (l3?.challengeFoodPrompts || []).map(formatFoodChallengePrompt);
  if (curated.length) return uniquePrompts(curated).slice(0, 5);

  const foodStep = l3?.steps?.find(s => s.type === 'food')
    || (typeof ORGANS_LEVEL2 !== 'undefined' ? ORGANS_LEVEL2[core?.id] : null)?.steps?.find(s => s.type === 'food');
  const food = foodStep?.options?.find(o => o.correct);
  const name = food?.name || core?.nutrient || 'Healthy food';
  const emoji = food?.emoji || '';
  const hint = l3?.level3Scenario?.hint || `Rich in ${core?.nutrient || 'key nutrients'} that this system needs.`;
  return uniquePrompts([
    formatFoodChallengePrompt({ food: name, emoji, hint })
  ]).slice(0, 5);
}

function buildSymptomChallengePool(l1, core) {
  return sanitizePromptList(l1?.challengeSymptoms || l1?.symptoms || [], core?.id, core).slice(0, 5);
}

function getMapClickChallengePool(organId, promptType) {
  const l1 = ORGANS_LEVEL1[organId] || {};
  const l2 = ORGANS_LEVEL2[organId] || {};
  const l3 = ORGANS_LEVEL3[organId] || {};
  const core = ORGANS_CORE[organId] || {};

  if (promptType === 'function') return buildFunctionChallengePool(l1, core);
  if (promptType === 'disease') return buildDiseaseChallengePool(l1, l2, core);
  if (promptType === 'food') return buildFoodChallengePool(l3, core);
  if (promptType === 'symptom') return buildSymptomChallengePool(l1, core);
  return [];
}
