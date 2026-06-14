// BODY QUEST — helpers.js
function isTouchLikeUI() {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

function isLevel1MobileLayout() {
  return window.matchMedia('(max-width: 768px)').matches;
}

function useCompactBodyMapLayout() {
  return isLevel1MobileLayout() || isTouchLikeUI() || window.innerWidth <= 600;
}

const $  = id  => document.getElementById(id);

const $$ = sel => document.querySelectorAll(sel);

function wasLevelComplete(levelId) {
  if (levelId === 1) return !!GS.level1Complete;
  if (levelId === 2) return !!GS.level2Complete;
  if (levelId === 3) return !!GS.level3Complete;
  if (levelId === 4) return !!GS.level4Complete;
  return false;
}

function isLevelCompletedOnAccount(levelId) {
  const lv = USER_LEVELS_CACHE.find(l => l.id === levelId);
  return lv?.status === 'completed';
}

function isLevelReplay() {
  return !!GS.levelReplay;
}

function applyUserLevelsFromApi(levels) {
  if (!levels?.length) return;
  for (const lv of levels) {
    if (lv.status !== 'completed') continue;
    const pts = lv.quiz_score != null && lv.quiz_score !== ''
      ? Number(lv.quiz_score)
      : null;
    if (lv.id === 1) {
      GS.level1Complete = true;
      if (Number.isFinite(pts)) GS.level1Score = Math.max(GS.level1Score || 0, pts);
    } else if (lv.id === 2) {
      GS.level2Complete = true;
      if (Number.isFinite(pts)) GS.level2Score = Math.max(GS.level2Score || 0, pts);
    } else if (lv.id === 3) {
      GS.level3Complete = true;
      if (Number.isFinite(pts)) GS.level3Score = Math.max(GS.level3Score || 0, pts);
    } else if (lv.id === 4) {
      GS.level4Complete = true;
      if (Number.isFinite(pts)) GS.level4Score = Math.max(GS.level4Score || 0, pts);
    }
  }
  syncAllScores();
}

function usesOrganProgressHealth(level = GS.currentLevel) {
  return level === 2 || level === 3;
}

const HEALTH_GAIN_PER_ORGAN = GAME_CONFIG.limits.healthGainPerOrgan;

function getHealthGainPerOrgan(level = GS.currentLevel) {
  return usesOrganProgressHealth(level) ? HEALTH_GAIN_PER_ORGAN : 0;
}

function getInitialPatientHealth(level = GS.currentLevel) {
  return usesOrganProgressHealth(level) ? 0 : 0;
}

function getHealthBarMin(level = GS.currentLevel) {
  return usesOrganProgressHealth(level) ? 0 : 0;
}

function recalcPatientHealth(level = GS.currentLevel) {
  if (!usesOrganProgressHealth(level)) return;
  GS.patientHealth = Math.min(GAME_CONFIG.limits.maxPatientHealth, GS.organsHealed.length * HEALTH_GAIN_PER_ORGAN);
}

function isMapClickLevel() {
  return GAME_DATA?.level?.mode === 'identify';
}

function getMapClickPromptType() {
  return GAME_DATA?.level?.promptType || 'symptom';
}

function getMapClickPromptMeta() {
  return MAP_CLICK_PROMPT_META[getMapClickPromptType()] || MAP_CLICK_PROMPT_META.symptom;
}

function isLevel1Identify() {
  return isMapClickLevel();
}

function usesSplitInvestigateLayout() {
  const mode = GAME_DATA?.level?.mode;
  return (GS.currentLevel === 2 && mode === 'investigate')
    || (GS.currentLevel === 3 && mode === 'advanced');
}

function isLevel2Investigate() {
  return GS.currentLevel === 2 && GAME_DATA?.level?.mode === 'investigate';
}

function isLevel3Advanced() {
  return GS.currentLevel === 3 && GAME_DATA?.level?.mode === 'advanced';
}

function resetLevelPlayState(levelId) {
  GS.score = 0;
  GS.patientHealth = getInitialPatientHealth(levelId);
  GS.organsHealed = [];
  GS.currentOrgan = null;
  GS.currentStep = 0;
  GS.stepFirstAttempt = true;
  GS.totalCorrect = 0;
  GS.totalWrong = 0;
  GS.wrongTopics = [];
  GS.organStats = {};
  GS.level1Streak = 0;
  GS.level1MaxStreak = 0;
  GS.level1Identified = [];
  GS.level1TargetOrgan = null;
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;
  GS.level1LastSymptomText = null;
  GS.level1UsedSymptoms = {};
  GS.level1RunScore = 0;
  GS.level1AttemptCount = 0;
  if (levelId === 2) { GS.level2Streak = 0; GS.level2MaxStreak = 0; }
  if (levelId === 3) { GS.level3Streak = 0; GS.level3MaxStreak = 0; }
  if (levelId === 4) { GS.level4Streak = 0; GS.level4MaxStreak = 0; }
  GS.currentLevel = levelId;
}

function getLevelRunStreak(level = GS.currentLevel) {
  if (level === 2) return GS.level2Streak || 0;
  if (level === 3) return GS.level3Streak || 0;
  if (level === 4) return GS.level4Streak || 0;
  return 0;
}

function recordLevelMaxStreak(level) {
  if (level === 1) {
    GS.level1MaxStreak = Math.max(GS.level1MaxStreak || 0, GS.level1Streak || 0);
  } else if (level === 2) {
    GS.level2MaxStreak = Math.max(GS.level2MaxStreak || 0, GS.level2Streak || 0);
  } else if (level === 3) {
    GS.level3MaxStreak = Math.max(GS.level3MaxStreak || 0, GS.level3Streak || 0);
  } else if (level === 4) {
    GS.level4MaxStreak = Math.max(GS.level4MaxStreak || 0, GS.level4Streak || 0);
  }
}

function getLevelMaxStreak(level) {
  if (level === 1) return GS.level1MaxStreak || 0;
  if (level === 2) return GS.level2MaxStreak || 0;
  if (level === 3) return GS.level3MaxStreak || 0;
  if (level === 4) return GS.level4MaxStreak || 0;
  return 0;
}

function syncLevelEndMaxStreak(prefix) {
  const el = $(`${prefix}-max-streak-display`);
  if (!el) return;
  const levelMap = { l1: 1, l2: 2, l3: 3, l4: 4 };
  const level = levelMap[prefix] || 1;
  recordLevelMaxStreak(level);
  el.textContent = getLevelMaxStreak(level);
}

function adjustLevelRunStreak(correct) {
  if (!usesOrganProgressHealth()) return;
  if (GS.currentLevel === 2) {
    GS.level2Streak = correct
      ? GS.level2Streak + 1
      : Math.max(0, GS.level2Streak - 1);
    recordLevelMaxStreak(2);
  } else if (GS.currentLevel === 3) {
    GS.level3Streak = correct
      ? GS.level3Streak + 1
      : Math.max(0, GS.level3Streak - 1);
    recordLevelMaxStreak(3);
  }
  syncLevelRunStatsUI();
}

function getCommittedLevelsScore() {
  let total = 0;
  if (GS.level1Complete) total += GS.level1Score || 0;
  if (GS.level2Complete) total += GS.level2Score || 0;
  if (GS.level3Complete) total += GS.level3Score || 0;
  if (GS.level4Complete) total += GS.level4Score || 0;
  return total;
}

function getLevelRunScore() {
  if (isMapClickLevel()) return GS.level1RunScore || 0;
  if (GS.currentLevel === 1) return GS.level1RunScore || 0;
  if (GS.currentLevel === 2 || GS.currentLevel === 3) return Math.max(0, GS.score || 0);
  return 0;
}

function shouldIncludeLevelRunInOverall() {
  if (isLevelReplay()) return false;
  if (LEVEL_END_SCREENS.has(GS.screen)) return false;
  if (isMapClickLevel() && GS.screen === 'patient') return true;
  if (GS.currentLevel === 2 && !GS.level2Complete) {
    return GS.screen === 'game' || GS.screen === 'patient' || GS.screen === 'healed';
  }
  if (GS.currentLevel === 3 && !GS.level3Complete) {
    return GS.screen === 'game' || GS.screen === 'patient' || GS.screen === 'healed';
  }
  if (GS.currentLevel === 4 && !GS.level4Complete) {
    return GS.screen === 'patient';
  }
  return false;
}

function getOverallScore() {
  let total = getCommittedLevelsScore();
  if (shouldIncludeLevelRunInOverall()) total += getLevelRunScore();
  return total;
}

function getLiveScorePayload(overrides = {}) {
  return {
    session_id:      GS.sessionId,
    score:           getOverallScore(),
    organs_healed:   GS.organsHealed.length,
    correct_answers: GS.totalCorrect,
    wrong_answers:   GS.totalWrong,
    level1Score:     GS.level1Score || 0,
    level2Score:     GS.level2Score || 0,
    level3Score:     GS.level3Score || 0,
    level4Score:     GS.level4Score || 0,
    ...overrides
  };
}

function commitLevelScore(level, passed = true) {
  if (!passed || isLevelReplay()) return;
  if (level === 1) GS.level1Score = GS.level1RunScore || 0;
  else if (level === 2) GS.level2Score = isMapClickLevel() ? (GS.level1RunScore || 0) : getLevelRunScore();
  else if (level === 3) GS.level3Score = isMapClickLevel() ? (GS.level1RunScore || 0) : getLevelRunScore();
  else if (level === 4) GS.level4Score = GS.level1RunScore || 0;
  syncAllScores();
}

function syncLevelRunStatsUI() {
  if (!usesSplitInvestigateLayout()) return;

  const streak = getLevelRunStreak();
  const score = getLevelRunScore().toLocaleString();
  const streakEl = $('level-run-streak');
  const scoreEl = $('level-run-score');
  const accEl = $('level-run-acc');
  const titleEl = $('level-run-stats-title');
  if (titleEl) {
    const practice = isLevelReplay() ? ' (practice)' : '';
    titleEl.textContent = GS.currentLevel === 3
      ? `Level 3 Progress${practice}`
      : `Level 2 Progress${practice}`;
  }
  if (streakEl) streakEl.textContent = streak;
  if (scoreEl) scoreEl.textContent = score;
  if (accEl) {
    const total = GS.totalCorrect + GS.totalWrong;
    accEl.textContent = total > 0
      ? Math.round((GS.totalCorrect / total) * 100) + '%'
      : '—';
  }
}

function formatLevelReward(lv) {
  if (lv.quiz_score == null || lv.quiz_score === '') return null;
  const n = Number(lv.quiz_score);
  if (!Number.isFinite(n)) return null;
  if (lv.id >= 1 && lv.id <= 4) return { label: 'Best Score', value: String(n), icon: '🌟' };
  if (n <= 100) return { label: 'Accuracy', value: `${n}%`, icon: '🎯' };
  return { label: 'High Score', value: n.toLocaleString(), icon: '⭐' };
}

function getOrganRecord(organId) {
  return GAME_DATA?.organs?.find(o => o.id === organId)
    || (typeof ORGANS_BY_ID !== 'undefined' ? ORGANS_BY_ID[organId] : null);
}

function organImageSrc(organ) {
  if (typeof getOrganVisualSrc === 'function') {
    const src = getOrganVisualSrc(organ);
    if (src) return src;
  }
  return organ.image || organ.image_url || `images/${organ.id}.png`;
}

function calcAnswerAccuracy() {
  const total = GS.totalCorrect + GS.totalWrong;
  return total > 0 ? Math.round((GS.totalCorrect / total) * 100) : 0;
}

function gradeFromAccuracy(acc) {
  if (acc >= 90) return 'A+';
  if (acc >= 75) return 'A';
  if (acc >= 60) return 'B+';
  if (acc >= 45) return 'B';
  return 'C';
}

function addScore(pts) {
  GS.score += pts;
  syncAllScores();
  syncAllHealthBars();
  syncLevelRunStatsUI();
  popup(`+${pts}`, false);
  if (GS.currentLevel >= 2) saveGameState({ completed: false });
  if (GS.sessionId && !isLevelReplay()) apiPost('/score/update', getLiveScorePayload());
}

function syncAllScores() {
  const overall = getOverallScore().toLocaleString();
  $$('.score-display').forEach(el => { el.textContent = overall; });
}

const HEALTH_BAR_FILL_IDS = [
  'health-bar-fill-p', 'health-bar-fill-s', 'health-bar-fill-g',
  'health-bar-fill-m-p', 'health-bar-fill-m-g'
];
const HEALTH_BAR_PCT_IDS = [
  'health-percent-p', 'health-percent-s', 'health-percent-g',
  'health-percent-m-p', 'health-percent-m-g'
];

function getHealthGlowColor(health) {
  if (health < 30) return '#00FF88';
  if (health < 70) return '#32F5FF';
  return '#00BFFF';
}

function syncAllHealthBars() {
  const minH = getHealthBarMin();
  const defaultH = getInitialPatientHealth();
  const raw = Number(GS.patientHealth);
  const health = Math.min(GAME_CONFIG.limits.maxPatientHealth, Math.max(minH, Number.isFinite(raw) ? raw : defaultH));
  const pct = health + '%';
  HEALTH_BAR_FILL_IDS.forEach(id => {
    const el = $(id); if (el) el.style.width = pct;
  });
  HEALTH_BAR_PCT_IDS.forEach(id => {
    const el = $(id); if (el) el.textContent = pct;
  });
  const topbarHealth = $('game-topbar-health');
  if (topbarHealth) {
    topbarHealth.classList.toggle('health-low', health < 30);
    topbarHealth.style.setProperty('--health-glow', getHealthGlowColor(health));
  }
}

function popup(txt, isDeduct = false) {
  const el = document.createElement('div');
  el.className  = 'score-popup' + (isDeduct ? ' score-popup-deduct' : '');
  el.textContent = txt;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), GAME_CONFIG.timing.pointsPopupMs);
}

function showNameError(msg) {
  const errEl = $('name-error');
  if (errEl) { errEl.textContent = '⚠ '+msg; errEl.style.display='block'; errEl.style.color='var(--red,#e74c3c)'; }
  const inp = $('player-name'); if (inp) inp.style.borderColor = 'var(--red,#e74c3c)';
}

function showNameSuccess(msg) {
  const errEl = $('name-error');
  if (errEl) { errEl.textContent = '✓ '+msg; errEl.style.display='block'; errEl.style.color='var(--green,#27ae60)'; }
  const inp = $('player-name'); if (inp) inp.style.borderColor = 'var(--green,#27ae60)';
}

function hideNameError() {
  const errEl = $('name-error'); if (errEl) errEl.style.display='none';
  const inp = $('player-name'); if (inp) inp.style.borderColor='';
}

function getClientUsernameError(name) {
  if (name.length < 3)  return 'At least 3 characters required.';
  if (name.length > 30) return 'Maximum 30 characters.';
  if (/\s/.test(name))  return 'No spaces — use _ or - instead.';
  if (!/^[a-zA-Z0-9_\-]+$/.test(name)) return 'Only letters, numbers, _ and - allowed.';
  if (name[0]==='_'||name[0]==='-') return 'Cannot start with _ or -.';
  if (name[name.length-1]==='_'||name[name.length-1]==='-') return 'Cannot end with _ or -.';
  return null;
}
