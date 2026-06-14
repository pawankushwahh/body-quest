// BODY QUEST — map-click challenge prompts (5 per organ per prompt type)
// Built from level1/level2 organ data at load time.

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
  return uniquePrompts([
    diseaseName,
    `Condition: ${diseaseName}`,
    identify?.question,
    symptoms[0],
    symptoms[1],
    symptoms[2],
    symptoms[3],
    symptoms[4]
  ]).slice(0, 5);
}

function buildFoodChallengePool(l2, core) {
  const foodStep = l2?.steps?.find(s => s.type === 'food');
  const food = foodStep?.options?.find(o => o.correct);
  const name = food?.name || core?.nutrient || 'Healthy food';
  const emoji = food?.emoji || '';
  const organName = (core?.name || 'organ').toLowerCase();
  return uniquePrompts([
    name,
    emoji ? `${emoji} ${name}` : name,
    foodStep?.question,
    `Healing food: ${name}`,
    `${name} — helps the ${organName}`
  ]).slice(0, 5);
}

function buildSymptomChallengePool(l1) {
  return uniquePrompts(l1?.challengeSymptoms || l1?.symptoms || []).slice(0, 5);
}

function getMapClickChallengePool(organId, promptType) {
  const l1 = ORGANS_LEVEL1[organId] || {};
  const l2 = ORGANS_LEVEL2[organId] || {};
  const core = ORGANS_CORE[organId] || {};

  if (promptType === 'function') return buildFunctionChallengePool(l1, core);
  if (promptType === 'disease') return buildDiseaseChallengePool(l1, l2, core);
  if (promptType === 'food') return buildFoodChallengePool(l2, core);
  if (promptType === 'symptom') return buildSymptomChallengePool(l1);
  return [];
}
