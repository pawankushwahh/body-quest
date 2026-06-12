// ═══════════════════════════════════════════════════════════════
//  BODY QUEST — game.js  (DB-driven, level system)
// ═══════════════════════════════════════════════════════════════

// ─── Game State ───────────────────────────────────────────────
const GS = {
  screen:           'menu',
  sessionId:        null,
  userId:           null,
  username:         '',
  currentLevel:     1,
  priorSessionId:   null,
  currentOrgan:     null,
  currentStep:      0,
  score:            0,
  patientHealth:    0,
  organsHealed:     [],
  stepFirstAttempt: true,
  totalCorrect:     0,
  totalWrong:       0,
  wrongTopics:      [],
  organStats:       {},
  level1Score:      0,
  level2Score:      0,
  level3Score:      0,
  level1Complete:   false,
  level2Complete:   false,
  level3Complete:   false,
  level1Streak:     0,
  level2Streak:     0,
  level3Streak:     0,
  level1MaxStreak:  0,
  level2MaxStreak:  0,
  level3MaxStreak:  0,
  level1Identified: [],
  level1CorrectCount: 0,
  level1TargetOrgan:  null,
  level1AwaitingNext: false,
  level1LastAnswerCorrect: false,
  level1LastSymptomText: null,
  /** organId → symptom texts consumed by wrong answers (identified organs skip pool) */
  level1UsedSymptoms: {},
  level1RunScore:     0,
  level1AttemptCount: 0,
  /** True when replaying an already-completed level — overall/banked scores stay fixed */
  levelReplay:        false
};

const LEVEL1_POINTS_CORRECT = GAME_CONFIG.scoring.level1.pointsCorrect;
const LEVEL1_POINTS_WRONG = GAME_CONFIG.scoring.level1.pointsWrong;
const LEVEL1_MAX_ATTEMPTS = GAME_CONFIG.limits.level1MaxAttempts;
const LEVEL1_REQUIRED_STREAK = GAME_CONFIG.limits.level1RequiredStreak;

let GAME_DATA = null;
let _hoverCardOrganId = null;
let _bodyMapResizeBound = false;
let _l1MobileMqBound = false;
let _hotspotLayoutOverrides = null;
let _bodyMapLayoutObserver = null;
let _bodyMapLayoutTimer = null;

function isTouchLikeUI() {
  return window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

function isLevel1MobileLayout() {
  return window.matchMedia('(max-width: 768px)').matches;
}

function useCompactBodyMapLayout() {
  return isLevel1MobileLayout() || isTouchLikeUI() || window.innerWidth <= 600;
}

function reparentL1MobileProgress(mobile) {
  const wrap = $('l1-organ-progress-wrap');
  const chrome = $('l1-mobile-chrome');
  const psRight = document.querySelector('.ps-right');
  const listTitle = $('ps-organ-list-title');
  if (!wrap || !psRight) return;
  if (mobile && chrome) {
    if (wrap.parentElement !== chrome) chrome.appendChild(wrap);
  } else if (listTitle && wrap.parentElement !== psRight) {
    psRight.insertBefore(wrap, listTitle.nextSibling);
  }
}

function reparentL1MobileQuestionAbove(mobile) {
  const stack = $('l1-mobile-question-above');
  const psLeft = document.querySelector('.ps-left');
  const patientCard = psLeft?.querySelector('.ps-patient-card');
  const challenge = $('level1-challenge');
  const header = $('l1-mobile-left-header');
  const guidelines = $('level1-guidelines-wrap');
  if (!stack || !psLeft || !patientCard || !challenge) return;
  if (mobile) {
    if (patientCard.parentElement !== stack) stack.appendChild(patientCard);
    if (challenge.parentElement !== stack) stack.appendChild(challenge);
  } else {
    if (patientCard.parentElement !== psLeft) {
      psLeft.insertBefore(patientCard, header?.nextSibling || psLeft.firstChild);
    }
    if (challenge.parentElement !== psLeft) {
      psLeft.insertBefore(challenge, guidelines || null);
    }
  }
}

function scrollL1MobileQuestionIntoView(focusFeedback) {
  const stack = $('l1-mobile-question-above');
  if (!stack) return;
  if (focusFeedback) {
    const fb = $('level1-answer-feedback');
    const btn = $('level1-next-btn');
    requestAnimationFrame(() => {
      fb?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      btn?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return;
  }
  stack.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function syncL1MobileNavActive(panel) {
  document.querySelectorAll('.l1-mobile-nav-btn').forEach(btn => {
    btn.classList.toggle('l1-mobile-nav-btn--active', panel && btn.dataset.l1Panel === panel);
  });
}

function closeL1MobilePanels() {
  const screen = $('screen-patient');
  if (!screen?.classList.contains('level-1-mobile')) return;
  screen.classList.remove('l1-mobile-show-clue', 'l1-mobile-show-progress', 'l1-mobile-show-help');
  syncL1MobileNavActive(null);
}

function syncL1MobileSheetHeaders() {
  const screen = $('screen-patient');
  const title = $('l1-mobile-left-title');
  if (!screen?.classList.contains('level-1-mobile') || !title) return;
  if (screen.classList.contains('l1-mobile-show-help')) title.textContent = 'Help';
  else if (screen.classList.contains('l1-mobile-show-clue')) title.textContent = 'Symptom clue';
}

function syncL1MobileBackdrop() {
  const screen = $('screen-patient');
  const backdrop = $('l1-mobile-backdrop');
  if (!backdrop) return;
  const mobile = screen?.classList.contains('level-1-mobile');
  const card = $('organ-hover-card');
  const organOpen = card && !card.classList.contains('hidden');
  const sheetOpen = mobile && (
    screen.classList.contains('l1-mobile-show-clue')
    || screen.classList.contains('l1-mobile-show-progress')
    || screen.classList.contains('l1-mobile-show-help')
  );
  const open = mobile && (sheetOpen || organOpen);
  backdrop.classList.toggle('hidden', !open);
  backdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
}

/** Close any open Level 1 mobile popup (sheet or organ info) — backdrop and ✕ use this. */
function closeL1MobilePopups() {
  hideOrganHoverCard();
  closeL1MobilePanels();
  syncL1MobileBackdrop();
}

/** Open a bottom sheet without toggle-off behavior (used after answer feedback). */
function openL1MobilePanel(panel) {
  const screen = $('screen-patient');
  if (!screen?.classList.contains('level-1-mobile') || !panel) return;
  if (panel === 'clue') {
    scrollL1MobileQuestionIntoView(GS.level1AwaitingNext);
    return;
  }
  screen.classList.remove('l1-mobile-show-clue', 'l1-mobile-show-progress', 'l1-mobile-show-help');
  screen.classList.add(`l1-mobile-show-${panel}`);
  syncL1MobileNavActive(panel);
  if (panel === 'help') {
    const guidelines = $('level1-guidelines');
    const toggle = $('level1-guidelines-toggle');
    if (guidelines) {
      guidelines.classList.remove('hidden');
      guidelines.classList.add('is-open');
    }
    if (toggle) {
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }
  } else if (panel !== 'clue') {
    collapseLevel1Guidelines();
  }
  syncL1MobileSheetHeaders();
  syncL1MobileBackdrop();
}

function setL1MobilePanel(panel) {
  const screen = $('screen-patient');
  if (!screen?.classList.contains('level-1-mobile')) return;
  if (panel === 'clue') {
    closeL1MobilePanels();
    scrollL1MobileQuestionIntoView(GS.level1AwaitingNext);
    syncL1MobileNavActive(null);
    syncL1MobileBackdrop();
    return;
  }
  const wasOpen = panel && screen.classList.contains(`l1-mobile-show-${panel}`);
  screen.classList.remove('l1-mobile-show-clue', 'l1-mobile-show-progress', 'l1-mobile-show-help');
  if (panel && !wasOpen) screen.classList.add(`l1-mobile-show-${panel}`);
  syncL1MobileNavActive(panel && !wasOpen ? panel : null);
  if (panel === 'help' && !wasOpen) {
    const guidelines = $('level1-guidelines');
    const toggle = $('level1-guidelines-toggle');
    if (guidelines) {
      guidelines.classList.remove('hidden');
      guidelines.classList.add('is-open');
    }
    if (toggle) {
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    }
  } else if (!wasOpen) {
    collapseLevel1Guidelines();
  }
  syncL1MobileSheetHeaders();
  syncL1MobileBackdrop();
}

function syncLevel1MobileUI(isL1) {
  const screen = $('screen-patient');
  const nav = $('l1-mobile-nav');
  const chrome = $('l1-mobile-chrome');
  const mobile = isL1 && isLevel1MobileLayout();
  if (screen) screen.classList.toggle('level-1-mobile', mobile);
  if (nav) nav.classList.toggle('hidden', !mobile);
  if (chrome) chrome.classList.toggle('hidden', !mobile);
  reparentL1MobileProgress(mobile);
  reparentL1MobileQuestionAbove(mobile);
  if (mobile) {
    syncLevel1MobileClueStrip();
    syncLevel1MobileStats();
  } else {
    screen?.classList.remove(
      'l1-mobile-show-clue', 'l1-mobile-show-progress', 'l1-mobile-show-help', 'l1-organ-sheet-open'
    );
  }
}
/** Last `/api/levels/:userId` payload — used for Play Again / banked scores */
let USER_LEVELS_CACHE = [];

const SESSION_STORAGE_KEY = 'bodyquest_session';

// ─── Helpers ──────────────────────────────────────────────────
const $  = id  => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

function getLocalSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function persistLocalSession() {
  if (!GS.sessionId) return;
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      sessionId:      GS.sessionId,
      userId:         GS.userId,
      username:       GS.username,
      screen:         GS.screen,
      currentLevel:   GS.currentLevel,
      priorSessionId: GS.priorSessionId,
      savedAt:        Date.now(),
      snapshot:       buildGameState()
    }));
  } catch { /* quota / private mode */ }
}

function clearLocalSession() {
  try { localStorage.removeItem(SESSION_STORAGE_KEY); } catch { /* ignore */ }
}

const showScreen = name => {
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.querySelector(`.screen[data-screen="${name}"]`)?.classList.add('active');
  GS.screen = name;
  persistLocalSession();
};

// ─── API ──────────────────────────────────────────────────────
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

// ═══════════════════════════════════════════════════════════════
//  LOAD GAME DATA (frontend/data/*.js + organs.js)
// ═══════════════════════════════════════════════════════════════
async function loadGameData(level = 1) {
  if (typeof LEVELS_CONFIG === 'undefined' || typeof ORGANS_CORE === 'undefined') {
    showToast('Game data missing. Ensure data/*.js and organs.js are loaded.', 'error');
    return false;
  }
  const cfg = LEVELS_CONFIG[level] || LEVELS_CONFIG[1];
  const organs = cfg.organIds.map(id => buildOrganForLevel(id, level)).filter(Boolean);
  GAME_DATA = {
    patient: GAME_DATA_ROOT.patient,
    organs,
    quiz:    [],
    level:   { id: level, title: cfg.title, mode: cfg.mode, description: cfg.description }
  };
  GS.currentLevel = level;
  syncLevelBadge(level);
  return true;
}

const LEVEL_BADGE_META = {
  1: { emoji: '🟢', short: 'Level 1', name: 'Organ Identification', cls: 'level-badge--1' },
  2: { emoji: '🟡', short: 'Level 2', name: 'Organ Investigation', cls: 'level-badge--2' },
  3: { emoji: '🔴', short: 'Level 3', name: 'Advanced Diagnosis', cls: 'level-badge--3' }
};

function syncLevelBadge(level = GS.currentLevel) {
  const meta = LEVEL_BADGE_META[level] || LEVEL_BADGE_META[1];
  const subtitle = GAME_DATA?.level?.title || meta.name;
  const html = `<span class="level-badge-main ${meta.cls}">${meta.emoji} ${meta.short}</span><span class="level-badge-name">${subtitle}</span>`;
  ['level-badge-patient', 'level-badge-game'].forEach(id => {
    const el = $(id);
    if (!el) return;
    el.innerHTML = html;
    el.className = `level-play-badge ${meta.cls}`;
  });
}

function buildGameState(extra = {}) {
  return {
    screen: GS.screen,
    score: GS.score,
    overallScore: getOverallScore(),
    levelRunScore: getLevelRunScore(),
    patientHealth: GS.patientHealth,
    organsHealed: GS.organsHealed,
    totalCorrect: GS.totalCorrect,
    totalWrong: GS.totalWrong,
    wrongTopics: GS.wrongTopics,
    organStats: GS.organStats,
    currentLevel: GS.currentLevel,
    currentOrganId: GS.currentOrgan?.id || null,
    currentStep: GS.currentStep,
    stepFirstAttempt: GS.stepFirstAttempt,
    level1Score: GS.level1Score || 0,
    level2Score: GS.level2Score || 0,
    level3Score: GS.level3Score || 0,
    level1Complete: !!GS.level1Complete,
    level2Complete: !!GS.level2Complete,
    level3Complete: !!GS.level3Complete,
    level1Streak: GS.level1Streak || 0,
    level2Streak: GS.level2Streak || 0,
    level3Streak: GS.level3Streak || 0,
    level1MaxStreak: GS.level1MaxStreak || 0,
    level2MaxStreak: GS.level2MaxStreak || 0,
    level3MaxStreak: GS.level3MaxStreak || 0,
    level1Identified: GS.level1Identified || [],
    level1CorrectCount: GS.level1CorrectCount || 0,
    level1TargetOrgan: GS.level1TargetOrgan || null,
    level1UsedSymptoms: GS.level1UsedSymptoms || {},
    level1RunScore: GS.level1RunScore || 0,
    level1AttemptCount: GS.level1AttemptCount || 0,
    levelReplay: !!GS.levelReplay,
    ...extra
  };
}

function wasLevelComplete(levelId) {
  if (levelId === 1) return !!GS.level1Complete;
  if (levelId === 2) return !!GS.level2Complete;
  if (levelId === 3) return !!GS.level3Complete;
  return false;
}

function isLevelCompletedOnAccount(levelId) {
  const lv = USER_LEVELS_CACHE.find(l => l.id === levelId);
  return lv?.status === 'completed';
}

function isLevelReplay() {
  return !!GS.levelReplay;
}

/** Restore banked level flags/scores from account (new session or level select). */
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
  GS.level1CorrectCount = 0;
  GS.level1TargetOrgan = null;
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;
  GS.level1LastSymptomText = null;
  GS.level1UsedSymptoms = {};
  GS.level1RunScore = 0;
  GS.level1AttemptCount = 0;
  if (levelId === 2) { GS.level2Streak = 0; GS.level2MaxStreak = 0; }
  if (levelId === 3) { GS.level3Streak = 0; GS.level3MaxStreak = 0; }
  GS.currentLevel = levelId;
}

function getLevelRunStreak(level = GS.currentLevel) {
  if (level === 2) return GS.level2Streak || 0;
  if (level === 3) return GS.level3Streak || 0;
  return 0;
}

function recordLevelMaxStreak(level) {
  if (level === 1) {
    GS.level1MaxStreak = Math.max(GS.level1MaxStreak || 0, GS.level1Streak || 0);
  } else if (level === 2) {
    GS.level2MaxStreak = Math.max(GS.level2MaxStreak || 0, GS.level2Streak || 0);
  } else if (level === 3) {
    GS.level3MaxStreak = Math.max(GS.level3MaxStreak || 0, GS.level3Streak || 0);
  }
}

function getLevelMaxStreak(level) {
  if (level === 1) return GS.level1MaxStreak || 0;
  if (level === 2) return GS.level2MaxStreak || 0;
  if (level === 3) return GS.level3MaxStreak || 0;
  return 0;
}

function syncLevelEndMaxStreak(prefix) {
  const el = $(`${prefix}-max-streak-display`);
  if (!el) return;
  const level = prefix === 'l1' ? 1 : prefix === 'l2' ? 2 : 3;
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

/** Points banked from finished levels only */
function getCommittedLevelsScore() {
  let total = 0;
  if (GS.level1Complete) total += GS.level1Score || 0;
  if (GS.level2Complete) total += GS.level2Score || 0;
  if (GS.level3Complete) total += GS.level3Score || 0;
  return total;
}

/** Score earned in the current level attempt */
function getLevelRunScore() {
  if (GS.currentLevel === 1) return GS.level1RunScore || 0;
  if (GS.currentLevel === 2 || GS.currentLevel === 3) return Math.max(0, GS.score || 0);
  return 0;
}

const LEVEL_END_SCREENS = new Set([
  'level1-complete', 'level1-gameover', 'level2-complete', 'level3-complete', 'complete'
]);

function shouldIncludeLevelRunInOverall() {
  if (isLevelReplay()) return false;
  if (LEVEL_END_SCREENS.has(GS.screen)) return false;
  if (GS.currentLevel === 2 && !GS.level2Complete) {
    return GS.screen === 'game' || GS.screen === 'patient' || GS.screen === 'healed';
  }
  if (GS.currentLevel === 3 && !GS.level3Complete) {
    return GS.screen === 'game' || GS.screen === 'patient' || GS.screen === 'healed';
  }
  return false;
}

/** Total for leaderboard / top bar — committed levels + active run (not failed end screens). */
function getOverallScore() {
  let total = getCommittedLevelsScore();
  if (shouldIncludeLevelRunInOverall()) total += getLevelRunScore();
  return total;
}

/** Payload for leaderboard LIVE row and /api/score/update (always overall total). */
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
    ...overrides
  };
}

function commitLevelScore(level, passed = true) {
  if (!passed || isLevelReplay()) return;
  if (level === 1) GS.level1Score = GS.level1RunScore || 0;
  else if (level === 2) GS.level2Score = getLevelRunScore();
  else if (level === 3) GS.level3Score = getLevelRunScore();
  syncAllScores();
}

function syncLevelRunStatsUI() {
  const split = usesSplitInvestigateLayout();
  const runBadges = $('game-run-badges');
  if (runBadges) runBadges.style.display = split ? 'flex' : 'none';

  const streak = getLevelRunStreak();
  const score = getLevelRunScore().toLocaleString();
  const topStreak = $('game-topbar-streak');
  const topScore = $('game-topbar-level-score');
  if (topStreak) topStreak.textContent = streak;
  if (topScore) topScore.textContent = score;

  if (!split) return;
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

function saveGameState(extra = {}) {
  if (!GS.sessionId) return;
  persistLocalSession();
  apiPost('/progress/save', {
    session_id: GS.sessionId,
    gameState: buildGameState(extra)
  });
}

// ─── MENU ─────────────────────────────────────────────────────
function initMenu() {
  GS.currentOrgan     = null;
  GS.currentStep      = 0;
  GS.stepFirstAttempt = true;
  showScreen('menu');
  spawnParticles();
  setupUsernameInput();
  const inp = $('player-name');
  if (inp && GS.username) inp.value = GS.username;
}

function spawnParticles() {
  const c = $('particle-container');
  if (!c) return;
  const emojis = ['🩸','👁️','🦴','🫁','🫃','❤️','🧬','💊','🔬','🩺','⚕️','🧪'];
  c.innerHTML = '';
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;
      animation-delay:${Math.random()*7}s;animation-duration:${5+Math.random()*5}s;
      font-size:${12+Math.random()*18}px;opacity:${.08+Math.random()*.2}`;
    c.appendChild(p);
  }
}

async function startGame() {
  const nameInput = $('player-name');
  const name = (nameInput?.value || '').trim();

  if (!name) { showNameError('Please enter a username to begin.'); nameInput?.focus(); return; }
  if (name.length < 3) { showNameError('Username must be at least 3 characters.'); nameInput?.focus(); return; }
  if (name.length > 30) { showNameError('Username must be 30 characters or fewer.'); nameInput?.focus(); return; }
  if (/\s/.test(name)) { showNameError('No spaces allowed. Use _ or - instead.'); nameInput?.focus(); return; }
  if (!/^[a-zA-Z0-9_\-]+$/.test(name)) { showNameError('Only letters, numbers, _ and - are allowed.'); nameInput?.focus(); return; }
  if (name[0] === '_' || name[0] === '-') { showNameError('Username cannot start with _ or -.'); nameInput?.focus(); return; }
  if (name[name.length-1] === '_' || name[name.length-1] === '-') { showNameError('Username cannot end with _ or -.'); nameInput?.focus(); return; }

  hideNameError();

  clearLocalSession();

  // Reset state
  GS.username = name; GS.score = 0; GS.patientHealth = 0;
  GS.organsHealed = []; GS.currentOrgan = null; GS.currentStep = 0;
  GS.stepFirstAttempt = true; GS.totalCorrect = 0; GS.totalWrong = 0;
  GS.wrongTopics = []; GS.organStats = {};
  GS.level1Score = 0; GS.level2Score = 0; GS.level3Score = 0;
  GS.level1Complete = false; GS.level2Complete = false; GS.level3Complete = false;
  GS.level1Streak = 0; GS.level2Streak = 0; GS.level3Streak = 0;
  GS.level1MaxStreak = 0; GS.level2MaxStreak = 0; GS.level3MaxStreak = 0;
  GS.level1Identified = []; GS.level1CorrectCount = 0;
  GS.level1TargetOrgan = null;
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;
  GS.level1LastSymptomText = null;
  GS.level1UsedSymptoms = {};
  GS.level1RunScore = 0;
  GS.level1AttemptCount = 0;

  const btn = document.querySelector('.start-btn, button[onclick="startGame()"]');
  if (btn) { btn.disabled = true; btn.textContent = 'Starting…'; }

  const res = await apiPost('/session/start', { username: name });

  if (btn) { btn.disabled = false; btn.textContent = 'Start Game'; }

  if (!res) { showNameError('Could not connect to server. Is the backend running?'); return; }
  if (res.error) { showNameError(res.error); nameInput?.focus(); return; }

  GS.sessionId        = res.session_id;
  GS.userId           = res.user_id;
  GS.username         = res.username;
  GS.priorSessionId   = res.prior_session_id || null;  // store for level select
  persistLocalSession();

  // Always go to level select — resume option shown on the level card
  await goToLevelSelect();
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL SELECT SCREEN
// ═══════════════════════════════════════════════════════════════
function startLevelAfterComplete(levelId) {
  selectLevel(levelId);
}

const LEVEL_CARD_UI = {
  1: {
    icon: '🟢',
    cardClass: 'level-card--1',
    hint: 'Match symptoms to organs on the body map',
    visual: 'images/level-cards/level-1-card.png',
    visualFile: 'level-1-card.png',
    visualAlt: 'Level 1 — organ identification artwork',
    tag: 'Body Map'
  },
  2: {
    icon: '🟡',
    cardClass: 'level-card--2',
    hint: '5-step diagnosis · 10 organs in sequence',
    visual: 'images/level-cards/level-2-card.png',
    visualFile: 'level-2-card.png',
    visualAlt: 'Level 2 — step-by-step diagnosis artwork',
    tag: 'Diagnosis'
  },
  3: {
    icon: '🔴',
    cardClass: 'level-card--3',
    hint: 'Mixed scenarios · harder NCERT questions',
    visual: 'images/level-cards/level-3-card.png',
    visualFile: 'level-3-card.png',
    visualAlt: 'Level 3 — critical care scenarios artwork',
    tag: 'Critical Care'
  }
};

function formatLevelReward(lv) {
  if (lv.quiz_score == null || lv.quiz_score === '') return null;
  const n = Number(lv.quiz_score);
  if (!Number.isFinite(n)) return null;
  if (lv.id === 1) return { label: 'Best Score', value: String(n), icon: '🌟' };
  if (n <= 100) return { label: 'Accuracy', value: `${n}%`, icon: '🎯' };
  return { label: 'High Score', value: n.toLocaleString(), icon: '⭐' };
}

function renderLevelInfoBadges(lv, { completed }) {
  if (!completed) return '';
  const reward = formatLevelReward(lv);
  let scoreChip = '';
  if (reward) {
    const display = lv.id === 1
      ? `Score ${reward.value}`
      : Number(lv.quiz_score) <= 100
        ? `${reward.value} accuracy`
        : `${reward.value} pts`;
    scoreChip = `<span class="level-card-chip level-card-chip--score">⭐ ${display}</span>`;
  }
  return `
    <div class="level-card-badges">
      <span class="level-card-chip level-card-chip--done">✅ Completed</span>
      ${scoreChip}
    </div>`;
}

function renderLevelPanelBadge(locked, completed, inProgress) {
  if (locked) {
    return '<span class="level-card-panel-badge level-card-panel-badge--locked">🔒 Locked</span>';
  }
  if (inProgress) {
    return '<span class="level-card-panel-badge level-card-panel-badge--progress">⚡ In progress</span>';
  }
  if (completed) {
    return '<span class="level-card-panel-badge level-card-panel-badge--done">✅ Completed</span>';
  }
  return '<span class="level-card-panel-badge level-card-panel-badge--ready">▶ Ready</span>';
}

function renderLevelPanelBody(locked, completed, inProgress) {
  if (locked) {
    return `
      <div class="level-card-panel-lock" aria-hidden="true">🔒</div>
      <div class="level-card-panel-meta">
        <span class="level-card-panel-label">Progress</span>
        <span class="level-card-panel-text">Complete previous level</span>
      </div>`;
  }
  if (inProgress) {
    return `
      <div class="level-card-panel-meta">
        <span class="level-card-panel-label">💾 Session</span>
        <span class="level-card-panel-text">Resume to continue</span>
      </div>`;
  }
  if (completed) {
    return `
      <div class="level-card-panel-meta">
        <span class="level-card-panel-label">🏆 Score saved</span>
        <span class="level-card-panel-text">Replay anytime</span>
      </div>`;
  }
  return `
    <div class="level-card-panel-meta">
      <span class="level-card-panel-label">▶ Mission</span>
      <span class="level-card-panel-text">Ready to start</span>
    </div>`;
}

function renderLevelPanelActions(lv, { locked, completed, inProgress, resumeSessionId }) {
  if (locked) return '';
  if (inProgress) {
    return `
      <div class="level-card-panel-actions">
        <button type="button" class="btn-level-play btn-level-play--success btn-level-play--panel"
          onclick="resumeGame('${resumeSessionId}')">▶ Resume</button>
        <button type="button" class="btn-level-play btn-level-play--outline btn-level-play--panel"
          onclick="confirmRestart(${lv.id})">🔄 Restart</button>
      </div>`;
  }
  if (completed) {
    return `
      <div class="level-card-panel-actions">
        <button type="button" class="btn-level-play btn-level-play--success btn-level-play--panel"
          onclick="selectLevel(${lv.id})">🔁 Play Again</button>
      </div>`;
  }
  return `
    <div class="level-card-panel-actions">
      <button type="button" class="btn-level-play btn-level-play--primary btn-level-play--panel"
        onclick="selectLevel(${lv.id})">▶ Play Level ${lv.sort_order}</button>
    </div>`;
}

function renderLevelCard(lv, { hasResume, resumeSessionId }) {
  const locked    = lv.status === 'locked';
  const completed = lv.status === 'completed';
  const inProgress = !locked && !completed && hasResume;
  const ui = LEVEL_CARD_UI[lv.id] || LEVEL_CARD_UI[1];
  const stateClass = locked ? 'level-card--locked'
    : completed ? 'level-card--completed'
    : inProgress ? 'level-card--progress'
    : 'level-card--ready';

  const desc = lv.description || ui.hint;
  return `
    <article class="level-card ${ui.cardClass} ${stateClass}" data-level-id="${lv.id}">
      <span class="level-card-corner level-card-corner--tl" aria-hidden="true"></span>
      <span class="level-card-corner level-card-corner--tr" aria-hidden="true"></span>
      <span class="level-card-corner level-card-corner--bl" aria-hidden="true"></span>
      <span class="level-card-corner level-card-corner--br" aria-hidden="true"></span>
      <div class="level-card-glow" aria-hidden="true"></div>
      <div class="level-card-inner">
        <div class="level-card-visual" aria-hidden="true">
          <div class="level-card-visual-bg"></div>
          <div class="level-card-visual-grid"></div>
          <img class="level-card-visual-img" src="${ui.visual}" alt="${ui.visualAlt}"
            data-replace-with="${ui.visualFile || ''}" loading="lazy">
          <div class="level-card-visual-scan"></div>
        </div>
        <div class="level-card-info">
          <span class="level-card-level">Level ${lv.sort_order}</span>
          <h2 class="level-card-title">${lv.title}</h2>
          <p class="level-card-desc">${desc}</p>
          ${renderLevelInfoBadges(lv, { completed })}
        </div>
        <div class="level-card-panel">
          <div class="level-card-panel-top">
            ${renderLevelPanelBadge(locked, completed, inProgress)}
          </div>
          <div class="level-card-panel-body">
            ${renderLevelPanelBody(locked, completed, inProgress)}
          </div>
          ${renderLevelPanelActions(lv, { locked, completed, inProgress, resumeSessionId })}
        </div>
      </div>
    </article>`;
}

async function goToLevelSelect() {
  GS.levelReplay = false;
  showScreen('level-select');
  const userEl = $('level-select-username');
  if (userEl) {
    userEl.innerHTML = GS.username
      ? `<span class="level-select-user-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>
          </svg>
        </span>
        <span class="level-select-user-name">${GS.username}</span>`
      : '';
  }

  const container = $('level-cards');
  if (container) container.innerHTML = '<div class="level-cards-loading">Loading levels…</div>';

  const res = await apiGet(`/levels/${GS.userId}`);
  if (!res?.levels?.length) {
    if (container) container.innerHTML = '<div class="level-cards-loading">No levels found.</div>';
    return;
  }

  USER_LEVELS_CACHE = res.levels;
  applyUserLevelsFromApi(res.levels);

  let resumeLevelId = null;
  if (GS.priorSessionId) {
    const prog = await apiGet(`/progress/${GS.priorSessionId}`);
    resumeLevelId = prog?.progress?.currentLevel || 1;
  }

  if (!container) return;
  container.innerHTML = res.levels.map(lv => renderLevelCard(lv, {
    hasResume: lv.status !== 'locked' && lv.status !== 'completed'
      && resumeLevelId === lv.id && !!GS.priorSessionId,
    resumeSessionId: GS.priorSessionId
  })).join('');
}

async function selectLevel(levelId) {
  showToast('Loading level…', 'info');
  const ok = await loadGameData(levelId);
  if (!ok) return;

  GS.levelReplay = wasLevelComplete(levelId) || isLevelCompletedOnAccount(levelId);
  resetLevelPlayState(levelId);
  saveGameState({ completed: false });

  const mode = GAME_DATA.level?.mode;
  if (mode === 'identify') {
    showPatientScreen();
    initLevel1();
  } else {
    startAutoOrganQueue();
  }
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL 1 — ORGAN IDENTIFICATION
// ═══════════════════════════════════════════════════════════════
function isLevel1Identify() {
  return GS.currentLevel === 1 && GAME_DATA?.level?.mode === 'identify';
}

function applyGameLayoutMode() {
  const screen = $('screen-game');
  if (screen) {
    screen.classList.toggle('level-split-play', usesSplitInvestigateLayout());
    screen.classList.toggle('level-2-play', isLevel2Investigate());
    screen.classList.toggle('level-3-play', isLevel3Advanced());
  }
  const back = $('game-back-btn');
  if (back) {
    if (usesSplitInvestigateLayout()) {
      back.style.display = 'none';
    } else {
      back.style.display = '';
      back.textContent = '← Organs';
    }
  }
  syncLevelRunStatsUI();
}

function syncLevel1PatientUI(isL1) {
  const symBox = $('ps-symptoms-box');
  const hint = $('ps-general-hint');
  const health = $('ps-health-wrap');
  const topbarHealth = $('ps-topbar-health');
  const patientScreen = $('screen-patient');
  const scoreBadge = document.querySelector('.ps-topbar .score-badge');
  const listTitle = $('ps-organ-list-title');
  const clearedLabel = $('organs-cleared-label');
  const left = document.querySelector('.ps-left');
  const patientCard = left?.querySelector('.ps-patient-card');
  const challenge = $('level1-challenge');
  const guidelinesWrap = $('level1-guidelines-wrap');
  const streakBar = $('level1-streak-bar');
  const statsRow = $('level1-run-stats-row');
  const bodyHint = $('ps-body-hint');
  const showHealth = !isL1;

  if (patientScreen) {
    patientScreen.classList.toggle('show-patient-health', showHealth);
    patientScreen.classList.toggle('level-1-play', isL1);
  }
  if (symBox) symBox.style.display = isL1 ? 'none' : '';
  if (hint) hint.style.display = isL1 ? 'none' : '';
  if (health) health.style.display = showHealth ? '' : 'none';
  if (scoreBadge) scoreBadge.style.display = isL1 ? 'none' : '';
  if (listTitle) listTitle.textContent = isL1 ? 'ORGAN PROGRESS' : 'SELECT ORGAN';
  if (clearedLabel) clearedLabel.textContent = isL1 ? 'Identified:' : 'Organs cleared:';
  if (left) left.classList.toggle('l1-active', isL1);
  if (patientCard) patientCard.style.display = '';
  if (challenge) challenge.style.display = isL1 ? 'block' : 'none';
  if (guidelinesWrap) guidelinesWrap.style.display = isL1 ? '' : 'none';
  if (!isL1) collapseLevel1Guidelines();
  if (streakBar) streakBar.style.display = 'none';
  if (statsRow) statsRow.style.display = isL1 ? 'flex' : 'none';
  if (bodyHint) {
    bodyHint.textContent = isL1
      ? (isTouchLikeUI()
        ? 'Tap ℹ on an organ to read facts · tap ✓ to submit your answer'
        : 'Hover an organ to learn · click it to submit your answer')
      : 'Click a highlighted organ to begin';
  }
  const l1Hint = document.querySelector('.level1-challenge-hint');
  if (l1Hint && isL1) {
    l1Hint.textContent = isLevel1MobileLayout()
      ? 'Tap ℹ on an organ for facts · tap ✓ to answer'
      : isTouchLikeUI()
        ? 'Tap ℹ to open the info card · tap ✓ to select that organ as your answer'
        : 'Hover hotspots to learn · click the matching organ';
  }
  syncLevel1MobileUI(isL1);
}

function initLevel1() {
  const title = $('ps-screen-title');
  if (title) title.textContent = 'IDENTIFY ORGANS';
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;
  hideLevel1AnswerUI();
  collapseLevel1Guidelines();
  syncLevel1PatientUI(true);
  restoreLevel1LeftPanel();
  renderBodyMap();
  syncLevel1StreakUI();
  if (!_bodyMapResizeBound) {
    _bodyMapResizeBound = true;
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const hoverCard = $('organ-hover-card');
        if (hoverCard?.classList.contains('visible')) positionHoverCard(hoverCard, null);
        if (GS.screen === 'patient') {
          if (GS.currentLevel === 1) {
            syncLevel1PatientUI(true);
            renderBodyMap();
            renderOrganSidebar();
          } else {
            renderBodyMap();
          }
        }
      }, 150);
    });
    window.visualViewport?.addEventListener('resize', () => {
      const hoverCard = $('organ-hover-card');
      if (hoverCard?.classList.contains('visible')) positionHoverCard(hoverCard, null);
      if (GS.screen === 'patient') scheduleBodyMapLayout();
    });
  }
  if (!_l1MobileMqBound) {
    _l1MobileMqBound = true;
    window.matchMedia('(max-width: 768px)').addEventListener('change', () => {
      if (GS.currentLevel === 1 && GS.screen === 'patient') {
        syncLevel1PatientUI(true);
        renderBodyMap();
        renderOrganSidebar();
      }
    });
  }
  if (level1Passed()) {
    completeLevel1();
  } else if (level1AttemptsExhausted()) {
    failLevel1();
  } else {
    const hasActiveTarget = GS.level1TargetOrgan
      && !GS.level1Identified.includes(GS.level1TargetOrgan);
    pickNextLevel1Target(!hasActiveTarget);
  }
}

function syncLevel1MobileStats() {
  if (!isLevel1MobileLayout()) return;
  const streakEl = $('l1-mobile-streak-val');
  if (streakEl) streakEl.textContent = GS.level1Streak;
  const scoreEl = $('l1-mobile-score-val');
  if (scoreEl) scoreEl.textContent = GS.level1RunScore || 0;
  const identifiedEl = $('l1-mobile-identified-val');
  if (identifiedEl && GAME_DATA?.organs) {
    identifiedEl.textContent = `${GS.level1Identified.length} / ${GAME_DATA.organs.length}`;
  }
}

function syncLevel1StreakUI() {
  const streak = GS.level1Streak;
  const score = GS.level1RunScore || 0;
  const el = $('level1-streak-count');
  if (el) el.textContent = streak;
  const big = $('level1-big-streak-count');
  if (big) big.textContent = streak;
  const scoreBig = $('level1-big-score-count');
  if (scoreBig) scoreBig.textContent = score;
  const bar = $('level1-streak-bar');
  if (bar) bar.setAttribute('aria-label', `Current streak: ${streak}`);
  const bigBar = $('level1-big-streak');
  if (bigBar) bigBar.setAttribute('aria-label', `Current streak: ${streak}`);
  const scoreBar = $('level1-big-score');
  if (scoreBar) scoreBar.setAttribute('aria-label', `Total score: ${score}`);
  syncLevel1MobileStats();
}

function getLevel1OrganRecord(organId) {
  return GAME_DATA?.organs?.find(o => o.id === organId) || null;
}

const LEVEL1_QUESTIONS_PER_ORGAN = 5;

function getLevel1QuestionsPerOrgan() {
  return LEVEL1_QUESTIONS_PER_ORGAN;
}

function getLevel1TotalQuestions() {
  return (GAME_DATA?.organs?.length || 10) * getLevel1QuestionsPerOrgan();
}

function getLevel1QuestionPool(organ) {
  const pool = [...(organ?.challengeSymptoms || [])];
  const extras = organ?.symptoms || [];
  let i = 0;
  while (pool.length < getLevel1QuestionsPerOrgan() && extras.length && i < extras.length * 2) {
    const candidate = extras[i % extras.length];
    if (!pool.includes(candidate)) pool.push(candidate);
    i++;
  }
  return pool.slice(0, getLevel1QuestionsPerOrgan());
}

function ensureLevel1UsedSymptoms() {
  if (!GS.level1UsedSymptoms || typeof GS.level1UsedSymptoms !== 'object') {
    GS.level1UsedSymptoms = {};
  }
}

function getLevel1UsedSymptomsList(organId) {
  ensureLevel1UsedSymptoms();
  return GS.level1UsedSymptoms[organId] || [];
}

function markLevel1SymptomUsed(organId, symptomText) {
  if (!organId || !symptomText) return;
  ensureLevel1UsedSymptoms();
  const used = getLevel1UsedSymptomsList(organId);
  if (!used.includes(symptomText)) {
    GS.level1UsedSymptoms[organId] = [...used, symptomText];
  }
}

function getLevel1UnusedSymptoms(organId) {
  const organ = getLevel1OrganRecord(organId);
  if (!organ) return [];
  const pool = getLevel1QuestionPool(organ);
  const used = getLevel1UsedSymptomsList(organId);
  return pool.filter(s => !used.includes(s));
}

function getLevel1AttemptsRemaining() {
  return Math.max(0, LEVEL1_MAX_ATTEMPTS - (GS.level1AttemptCount || 0));
}

function level1Passed() {
  return level1AllOrgansIdentified() && (GS.level1Streak || 0) >= LEVEL1_REQUIRED_STREAK;
}

function level1AttemptsExhausted() {
  return (GS.level1AttemptCount || 0) >= LEVEL1_MAX_ATTEMPTS && !level1Passed();
}

function buildLevel1AvailableQuestions() {
  const available = [];
  const organs = GAME_DATA?.organs || [];
  for (const o of organs) {
    if (GS.level1Identified.includes(o.id)) continue;
    const unused = getLevel1UnusedSymptoms(o.id);
    for (const symptom of unused) {
      available.push({ organId: o.id, symptom });
    }
  }
  return available;
}

function level1AllOrgansIdentified() {
  const organTotal = GAME_DATA?.organs?.length || 10;
  return GS.level1Identified.length >= organTotal;
}

function pickRandomLevel1Question() {
  if (level1AttemptsExhausted()) return null;
  let available = buildLevel1AvailableQuestions();
  if (!available.length) {
    const unidentified = (GAME_DATA?.organs || []).filter(o => !GS.level1Identified.includes(o.id));
    for (const o of unidentified) {
      if (getLevel1UnusedSymptoms(o.id).length === 0) {
        ensureLevel1UsedSymptoms();
        delete GS.level1UsedSymptoms[o.id];
      }
    }
    available = buildLevel1AvailableQuestions();
  }
  if (!available.length) return null;
  return available[Math.floor(Math.random() * available.length)];
}

function restoreLevel1LeftPanel() {
  const left = document.querySelector('#screen-patient .ps-left');
  const panel = $('level1-guidelines');
  if (left) left.scrollTop = 0;
  if (panel) panel.scrollTop = 0;
}

function collapseLevel1AnswerPanel() {
  const fb = $('level1-answer-feedback');
  const btn = $('level1-next-btn');
  if (fb) fb.classList.add('level1-panel-collapsed');
  if (btn) btn.classList.add('level1-panel-collapsed');
}

function expandLevel1AnswerPanel() {
  if (!GS.level1AwaitingNext) return;
  const fb = $('level1-answer-feedback');
  const btn = $('level1-next-btn');
  if (fb) fb.classList.remove('level1-panel-collapsed');
  if (btn) {
    btn.classList.remove('level1-panel-collapsed');
    if (btn.textContent) btn.style.display = 'block';
  }
}

function collapseLevel1Guidelines() {
  const panel = $('level1-guidelines');
  const btn = $('level1-guidelines-toggle');
  const wrap = $('level1-guidelines-wrap');
  if (panel) {
    panel.classList.add('hidden');
    panel.classList.remove('is-open');
    panel.scrollTop = 0;
  }
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    btn.classList.remove('is-open');
  }
  if (wrap) wrap.classList.remove('is-open');
  restoreLevel1LeftPanel();
}

function toggleLevel1Guidelines() {
  const panel = $('level1-guidelines');
  const btn = $('level1-guidelines-toggle');
  const wrap = $('level1-guidelines-wrap');
  if (!panel || !btn) return;
  const willOpen = panel.classList.contains('hidden');
  if (willOpen) {
    collapseLevel1AnswerPanel();
    panel.classList.remove('hidden');
    panel.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    btn.classList.add('is-open');
    if (wrap) wrap.classList.add('is-open');
  } else {
    collapseLevel1Guidelines();
    expandLevel1AnswerPanel();
  }
}

function syncLevel1QuestionsRemainingUI() {
  const attempts = GS.level1AttemptCount || 0;
  const remaining = getLevel1AttemptsRemaining();
  const el = $('level1-questions-remaining');
  const badge = $('l1-mobile-questions-badge');
  const text = `${remaining} left`;
  if (el) {
    el.textContent = `${attempts}/${LEVEL1_MAX_ATTEMPTS} attempts · need ${LEVEL1_REQUIRED_STREAK} streak`;
  }
  if (badge) badge.textContent = text;
}

function syncLevel1MobileClueStrip() {
  const preview = $('l1-mobile-clue-preview');
  const symptomEl = $('level1-symptom-text');
  if (preview && symptomEl) preview.textContent = symptomEl.textContent || GS.level1LastSymptomText || '';
  syncLevel1QuestionsRemainingUI();
}

function updateLevel1ChallengeUI(symptomText) {
  const el = $('level1-symptom-text');
  if (el) el.textContent = symptomText;
  syncLevel1QuestionsRemainingUI();
  syncLevel1MobileClueStrip();
}

function hideLevel1AnswerUI() {
  const fb = $('level1-answer-feedback');
  const btn = $('level1-next-btn');
  const screen = $('screen-patient');
  if (fb) {
    fb.className = 'level1-answer-feedback';
    fb.innerHTML = '';
    fb.classList.remove('level1-panel-collapsed');
  }
  if (btn) {
    btn.style.display = 'none';
    btn.classList.remove('level1-panel-collapsed');
  }
  if (screen?.classList.contains('level-1-mobile')) {
    screen.classList.remove('l1-mobile-awaiting-next');
    closeL1MobilePanels();
    syncL1MobileBackdrop();
  }
}

function showLevel1AnswerFeedback(correct, pickedOrganId) {
  const fb = $('level1-answer-feedback');
  const btn = $('level1-next-btn');
  const targetOrgan = getLevel1OrganRecord(GS.level1TargetOrgan);
  const pickedOrgan = getLevel1OrganRecord(pickedOrganId);
  GS.level1LastAnswerCorrect = correct;
  collapseLevel1Guidelines();

  const shouldComplete = correct && level1Passed();
  const shouldFail = level1AttemptsExhausted();

  if (fb) {
    fb.className = `level1-answer-feedback ${correct ? 'level1-answer-feedback--correct' : 'level1-answer-feedback--wrong'} is-visible`;
    fb.classList.remove('level1-panel-collapsed');
    if (shouldComplete) {
      fb.innerHTML = `<span class="level1-fb-icon" aria-hidden="true">✅</span><span>Correct! That was the <strong>${targetOrgan?.name || 'organ'}</strong>. All organs identified with a ${LEVEL1_REQUIRED_STREAK} streak!</span>`;
    } else if (shouldFail) {
      fb.innerHTML = correct
        ? `<span class="level1-fb-icon" aria-hidden="true">✅</span><span>Correct — <strong>${targetOrgan?.name || 'organ'}</strong>. You used all ${LEVEL1_MAX_ATTEMPTS} attempts without reaching a ${LEVEL1_REQUIRED_STREAK} streak.</span>`
        : `<span class="level1-fb-icon" aria-hidden="true">❌</span><span>Not quite — you picked <strong>${pickedOrgan?.name || 'that organ'}</strong>. You used all ${LEVEL1_MAX_ATTEMPTS} attempts without reaching a ${LEVEL1_REQUIRED_STREAK} streak.</span>`;
    } else {
      fb.innerHTML = correct
        ? `<span class="level1-fb-icon" aria-hidden="true">✅</span><span>Correct! That was the <strong>${targetOrgan?.name || 'organ'}</strong>. Streak: <strong>${GS.level1Streak}</strong> · Score: <strong>${GS.level1RunScore || 0}</strong></span>`
        : `<span class="level1-fb-icon" aria-hidden="true">❌</span><span>Not quite — you picked <strong>${pickedOrgan?.name || 'that organ'}</strong>. Streak reset to 0 and all organs must be identified again. Score: <strong>${GS.level1RunScore || 0}</strong>. Tap <strong>Next Question</strong> to continue.</span>`;
    }
  }

  syncLevel1QuestionsRemainingUI();
  syncLevel1StreakUI();
  renderBodyMap();
  renderOrganSidebar();
  scheduleBodyMapLayout();

  if (shouldComplete || shouldFail) {
    GS.level1AwaitingNext = false;
    if (btn) btn.style.display = 'none';
    setTimeout(() => {
      if (GS.currentLevel !== 1) return;
      hideLevel1AnswerUI();
      if (shouldComplete) completeLevel1();
      else failLevel1();
    }, 1200);
    return;
  }

  GS.level1AwaitingNext = true;
  if (btn) {
    btn.style.display = 'block';
    btn.textContent = 'Next Question →';
    btn.classList.remove('level1-panel-collapsed');
  }
  if (isLevel1MobileLayout()) {
    const screen = $('screen-patient');
    if (screen) screen.classList.add('l1-mobile-awaiting-next');
    scrollL1MobileQuestionIntoView(true);
  }
}

function onLevel1NextQuestion() {
  if (!GS.level1AwaitingNext || GS.currentLevel !== 1) return;
  hideLevel1AnswerUI();
  GS.level1AwaitingNext = false;

  if (GS.level1LastAnswerCorrect && level1Passed()) {
    completeLevel1();
    return;
  }

  if (level1AttemptsExhausted()) {
    failLevel1();
    return;
  }

  pickNextLevel1Target(true);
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

function getRawOrganHotspot(organId) {
  const pos = ORGAN_HOTSPOTS[organId];
  if (!pos) {
    return { side: 'right', iconTop: 50, iconLeft: 91.5, anchorTop: 50, anchorLeft: 50, bendX: 70 };
  }
  const sideCfg = ORGAN_HOTSPOT_SIDES[pos.side] || ORGAN_HOTSPOT_SIDES.right;
  const compact = useCompactBodyMapLayout();
  if (pos.iconTop != null && pos.anchorTop != null) {
    const bendX = compact
      ? (pos.mobileBendX != null ? pos.mobileBendX : sideCfg.mobileBendX)
      : (pos.bendX != null ? pos.bendX : sideCfg.bendX);
    const side = pos.side || 'right';
    let iconLeft = compact ? sideCfg.mobileIconLeft : sideCfg.iconLeft;
    if (isLevel1MobileLayout()) {
      iconLeft = side === 'left' ? Math.min(iconLeft + 4, 24) : Math.max(iconLeft - 4, 76);
    }
    return {
      side,
      iconTop: compact && ORGAN_HOTSPOT_MOBILE_TOP[organId] != null
        ? ORGAN_HOTSPOT_MOBILE_TOP[organId]
        : pos.iconTop,
      iconLeft,
      anchorTop: pos.anchorTop,
      anchorLeft: pos.anchorLeft,
      bendX
    };
  }
  const legacyTop = pos.top ?? 50;
  const legacyLeft = pos.left ?? 50;
  return {
    side: pos.side || 'right',
    iconTop: legacyTop,
    iconLeft: legacyLeft,
    anchorTop: legacyTop,
    anchorLeft: legacyLeft,
    bendX: sideCfg.bendX
  };
}

function resolveOrganHotspot(organId) {
  const base = getRawOrganHotspot(organId);
  const ov = _hotspotLayoutOverrides?.[organId];
  return ov ? { ...base, ...ov } : base;
}

/** Minimum center-to-center spacing so circles never overlap (px). */
function measureHotspotNodeSize(map) {
  const scale = parseFloat(getComputedStyle(map).getPropertyValue('--body-hotspot-fit-scale')) || 1;
  const wrap = map.querySelector('.body-hotspot-wrap');
  const btn = map.querySelector('button.body-hotspot');
  const el = wrap || btn;
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.width > 0) {
      return { height: r.height / scale, width: r.width / scale };
    }
  }
  const compact = useCompactBodyMapLayout();
  const l1 = GS.currentLevel === 1;
  const touch = isTouchLikeUI();
  let circle = compact ? 56 : 68;
  if (l1 && !compact) circle = 76;
  if (l1 && isLevel1MobileLayout()) {
    const headRow = 44;
    const actionRow = 48;
    const stackGap = 6;
    return { height: headRow + stackGap + actionRow, width: 112 };
  }
  if (l1 && compact) circle = touch ? 56 : 62;
  const actionRow = touch && l1 ? 26 : 0;
  const stackGap = touch && l1 ? 3 : 0;
  return { height: circle + actionRow + stackGap, width: touch && l1 ? 76 : circle };
}

function distributeVerticalCenters(desiredYs, minDist, minY, maxY, nodeH) {
  const n = desiredYs.length;
  if (n === 0) return [];
  const order = desiredYs.map((y, i) => i).sort((a, b) => desiredYs[a] - desiredYs[b]);
  const centers = order.map(i => Math.max(minY, Math.min(maxY, desiredYs[i])));

  const avail = maxY - minY;
  let minSep = minDist;
  if (n > 1 && (n - 1) * minSep > avail) {
    minSep = avail / (n - 1);
  }
  if (nodeH && minSep < nodeH && n > 1) {
    minSep = Math.max(nodeH, avail / (n - 1));
  }

  const relax = () => {
    for (let i = 1; i < n; i++) {
      if (centers[i] - centers[i - 1] < minSep) centers[i] = centers[i - 1] + minSep;
    }
    for (let i = n - 2; i >= 0; i--) {
      if (centers[i + 1] - centers[i] < minSep) centers[i] = centers[i + 1] - minSep;
    }
    if (centers[0] < minY) {
      const d = minY - centers[0];
      for (let i = 0; i < n; i++) centers[i] += d;
    }
    if (centers[n - 1] > maxY) {
      const d = centers[n - 1] - maxY;
      for (let i = 0; i < n; i++) centers[i] -= d;
    }
  };

  relax();
  if (n > 1 && centers[n - 1] - centers[0] > avail) {
    for (let i = 0; i < n; i++) centers[i] = minY + (i / (n - 1)) * avail;
  }
  relax();

  const result = [];
  order.forEach((origIdx, sortedIdx) => {
    result[origIdx] = centers[sortedIdx];
  });
  return result;
}

/** Fixed safe margin between yellow clue card and organ groups (px). */
const L1_MOBILE_CLUE_GAP = 16;

/** Pixels from #body-map top where organ wrap tops may begin (below clue card + gap). */
function getL1MobileClueGuardTopPx(map) {
  const challenge = $('level1-challenge');
  if (!challenge || !map) return L1_MOBILE_CLUE_GAP;
  const mapTop = map.getBoundingClientRect().top;
  return challenge.getBoundingClientRect().bottom + L1_MOBILE_CLUE_GAP - mapTop;
}

/** How far the organ wrap extends above its anchor center (transform + half height). */
function getL1MobileWrapRisePx(scaledNodeH, fitScale) {
  const shiftPx = parseFloat(getComputedStyle($('body-map') || document.body)
    .getPropertyValue('--l1-mobile-wrap-shift')) || 27;
  return scaledNodeH / 2 + shiftPx * fitScale;
}

/** Min organ-center Y (px from map top) keeping full wrap below clue guard line. */
function getL1MobileClueGuardCenterY(map, scaledNodeH, fitScale) {
  if (!map) return scaledNodeH / 2 + 4;
  const guardTop = getL1MobileClueGuardTopPx(map);
  const rise = getL1MobileWrapRisePx(scaledNodeH, fitScale);
  return Math.max(scaledNodeH / 2 + 4, guardTop + rise);
}

/** After layout, push all organ groups down if any still overlap the clue card. */
function enforceL1MobileClueGuard(map) {
  if (!isLevel1MobileLayout() || GS.currentLevel !== 1 || !map) return false;
  const challenge = $('level1-challenge');
  if (!challenge) return false;
  const clueLine = challenge.getBoundingClientRect().bottom + L1_MOBILE_CLUE_GAP;
  const wraps = map.querySelectorAll('.body-hotspot-wrap--mobile');
  let pushPx = 0;
  wraps.forEach(wrap => {
    const overlap = clueLine - wrap.getBoundingClientRect().top;
    if (overlap > pushPx) pushPx = overlap;
  });
  if (pushPx <= 0.5) return false;
  const mapH = map.clientHeight;
  if (mapH < 48) return false;
  const pushPct = (pushPx / mapH) * 100;
  GAME_DATA.organs.forEach(o => {
    const raw = getRawOrganHotspot(o.id);
    const prev = _hotspotLayoutOverrides?.[o.id]?.iconTop ?? raw.iconTop;
    if (!_hotspotLayoutOverrides) _hotspotLayoutOverrides = {};
    _hotspotLayoutOverrides[o.id] = {
      ...(_hotspotLayoutOverrides[o.id] || {}),
      iconTop: prev + pushPct
    };
  });
  return true;
}

function computeHotspotLayoutOverrides() {
  const map = $('body-map');
  if (!map || !GAME_DATA?.organs?.length) return null;

  const mapH = map.clientHeight;
  const mapW = map.clientWidth;
  if (mapH < 48 || mapW < 48) return null;

  const { height: rawNodeH } = measureHotspotNodeSize(map);
  const mobileL1 = isLevel1MobileLayout() && GS.currentLevel === 1;
  const safeGap = mobileL1
    ? Math.max(8, Math.min(12, mapH * 0.018))
    : Math.max(4, Math.min(8, mapH * 0.012));
  const rawPadY = rawNodeH / 2 + 4;
  let rawMinY = rawPadY;
  if (mobileL1) {
    rawMinY = Math.max(rawPadY, getL1MobileClueGuardCenterY(map, rawNodeH, 1));
  }
  const rawMaxY = mapH - rawPadY;
  const rawAvailSpan = rawMaxY - rawMinY;
  const rawMinDist = rawNodeH + safeGap;

  let fitScale = 1;
  ['left', 'right'].forEach(side => {
    const count = GAME_DATA.organs.filter(o => getRawOrganHotspot(o.id).side === side).length;
    if (count > 1) {
      const needed = (count - 1) * rawMinDist;
      if (needed > rawAvailSpan) fitScale = Math.min(fitScale, rawAvailSpan / needed);
    }
  });
  fitScale = Math.max(0.72, Math.min(1, fitScale));
  map.style.setProperty('--body-hotspot-fit-scale', fitScale.toFixed(3));

  const nodeH = rawNodeH * fitScale;
  const minDist = nodeH + safeGap;
  const padY = nodeH / 2 + 4;
  let minY = padY;
  if (mobileL1) {
    minY = Math.max(padY, getL1MobileClueGuardCenterY(map, nodeH, fitScale));
  }
  const maxY = mapH - padY;

  const overrides = {};
  const sides = ['left', 'right'];

  sides.forEach(side => {
    const organs = GAME_DATA.organs.filter(o => getRawOrganHotspot(o.id).side === side);
    if (!organs.length) return;

    const desiredYs = organs.map(o => (getRawOrganHotspot(o.id).iconTop / 100) * mapH);
    const adjustedYs = distributeVerticalCenters(desiredYs, minDist, minY, maxY, nodeH);

    organs.forEach((o, i) => {
      const rawTop = getRawOrganHotspot(o.id).iconTop;
      const newTop = (adjustedYs[i] / mapH) * 100;
      if (Math.abs(newTop - rawTop) > 0.12) {
        overrides[o.id] = { iconTop: newTop };
      }
    });
  });

  return overrides;
}

function getHotspotPositionElement(map, organId) {
  const inner = map.querySelector(`.hotspot-organ-head[data-organ-id="${organId}"]`)
    || map.querySelector(`.body-hotspot[data-organ-id="${organId}"]`);
  if (inner?.closest('.body-hotspot-wrap')) return inner.closest('.body-hotspot-wrap');
  return map.querySelector(`button.body-hotspot[data-organ-id="${organId}"]`);
}

function applyHotspotLayoutToDOM() {
  const map = $('body-map');
  if (!map || !GAME_DATA?.organs) return;

  GAME_DATA.organs.forEach(o => {
    const pos = resolveOrganHotspot(o.id);
    const el = getHotspotPositionElement(map, o.id);
    if (el) {
      el.style.top = `${pos.iconTop}%`;
      el.style.left = `${pos.iconLeft}%`;
    }
    const line = map.querySelector(`.body-map-line[data-organ-id="${o.id}"]`);
    if (line) line.setAttribute('points', buildOrganConnectorPoints(pos));
  });
}

function scheduleBodyMapLayout() {
  clearTimeout(_bodyMapLayoutTimer);
  _bodyMapLayoutTimer = setTimeout(() => {
    const map = $('body-map');
    if (!map || !$('screen-patient')?.classList.contains('active')) return;
    const overrides = computeHotspotLayoutOverrides();
    _hotspotLayoutOverrides = overrides || {};
    applyHotspotLayoutToDOM();
    if (isLevel1MobileLayout() && GS.currentLevel === 1) {
      for (let i = 0; i < 5; i++) {
        if (!enforceL1MobileClueGuard(map)) break;
        applyHotspotLayoutToDOM();
      }
    }
  }, 40);
}

function initBodyMapLayoutObserver() {
  if (_bodyMapLayoutObserver) return;
  const wrap = document.querySelector('.ps-body-wrap');
  if (!wrap || typeof ResizeObserver === 'undefined') return;
  _bodyMapLayoutObserver = new ResizeObserver(() => scheduleBodyMapLayout());
  _bodyMapLayoutObserver.observe(wrap);
  const questionStack = $('l1-mobile-question-above');
  const challenge = $('level1-challenge');
  if (questionStack) _bodyMapLayoutObserver.observe(questionStack);
  if (challenge) _bodyMapLayoutObserver.observe(challenge);
}

/** Shorten connector polylines without moving hotspots or anchors (viewBox 0–100). */
function buildOrganConnectorPoints(pos) {
  const { iconLeft, iconTop, anchorLeft, anchorTop, bendX, side } = pos;
  const inset = 3.6;
  const bendPull = 0.5;
  const startX = side === 'left' ? iconLeft + inset : iconLeft - inset;
  const pulledBendX = bendX + (anchorLeft - bendX) * bendPull;
  const elbowX = side === 'left'
    ? Math.max(startX + 1.5, Math.min(pulledBendX, anchorLeft - 1))
    : Math.min(startX - 1.5, Math.max(pulledBendX, anchorLeft + 1));
  return `${startX},${iconTop} ${elbowX},${iconTop} ${elbowX},${anchorTop} ${anchorLeft},${anchorTop}`;
}

function buildBodyHotspotButton(o, pos, identified, isTarget, displayLabel, touchUI) {
  const borderColor = identified ? 'var(--green)' : o.color;
  const mobileL1 = GS.currentLevel === 1 && isLevel1MobileLayout();
  const classes = `body-hotspot ${identified ? 'identified' : ''} ${isTarget ? 'l1-target' : ''}${touchUI && !mobileL1 ? ' body-hotspot--readonly' : ''}`;
  const labelHtml = `<span class="hotspot-label">${displayLabel}</span>`;

  if (mobileL1) {
    const alreadyDone = GS.level1Identified.includes(o.id) && o.id !== GS.level1TargetOrgan;
    const awaitingNext = GS.level1AwaitingNext;
    const selectDisabled = alreadyDone || awaitingNext;
    const infoBtn = `<button type="button" class="hotspot-side-btn hotspot-side-btn--info hotspot-side-btn--mobile"
      aria-label="Info about ${o.name}"
      onclick="onHotspotInfoClick('${o.id}', event)">
      <span class="hotspot-btn-glyph" aria-hidden="true">ℹ</span>
      <span class="hotspot-btn-label">Info</span></button>`;
    const selectBtn = `<button type="button" class="hotspot-side-btn hotspot-side-btn--select hotspot-side-btn--mobile"
      aria-label="Select ${o.name} as your answer"
      onclick="submitLevel1OrganAnswer('${o.id}')"
      ${selectDisabled ? 'disabled' : ''}>
      <span class="hotspot-btn-glyph" aria-hidden="true">✓</span>
      <span class="hotspot-btn-label">Select</span></button>`;
    const organHead = `<div class="${classes} body-hotspot--readonly hotspot-organ-head"
      data-organ-id="${o.id}" data-side="${pos.side}"
      style="border-color:${borderColor};--organ-color:${o.color}">
      <span class="hotspot-organ-icon" aria-hidden="true">${identified ? '✓' : (o.icon || '●')}</span>
      <span class="hotspot-name-mobile">${o.name}</span>
    </div>`;
    return `<div class="body-hotspot-wrap body-hotspot-wrap--stack body-hotspot-wrap--mobile" data-side="${pos.side}"
      style="top:${pos.iconTop}%;left:${pos.iconLeft}%">
      ${organHead}
      <div class="hotspot-action-row hotspot-action-row--mobile">${infoBtn}${selectBtn}</div>
    </div>`;
  }

  const organBadge = `<div class="${classes}"
      data-organ-id="${o.id}" data-side="${pos.side}"
      style="border-color:${borderColor};--organ-color:${o.color}">${labelHtml}</div>`;

  if (!touchUI || GS.currentLevel !== 1) {
    const hoverHandlers = !touchUI
      ? `onmouseenter="showOrganHoverCard('${o.id}', event)" onmouseleave="scheduleHideHoverCard()"`
      : '';
    return `<button type="button" class="${classes}"
      data-organ-id="${o.id}" data-side="${pos.side}"
      aria-label="${o.name}"
      style="top:${pos.iconTop}%;left:${pos.iconLeft}%;border-color:${borderColor};--organ-color:${o.color}"
      onclick="onBodyHotspotClick('${o.id}', event)"
      ${hoverHandlers}
      >${labelHtml}</button>`;
  }

  const infoBtn = `<button type="button" class="hotspot-side-btn hotspot-side-btn--info"
    aria-label="Learn about ${o.name}"
    onclick="onHotspotInfoClick('${o.id}', event)"><span aria-hidden="true">ℹ</span><span class="hotspot-btn-label">Info</span></button>`;
  const selectBtn = `<button type="button" class="hotspot-side-btn hotspot-side-btn--select"
    aria-label="Select ${o.name} as your answer"
    onclick="submitLevel1OrganAnswer('${o.id}')"><span aria-hidden="true">✓</span><span class="hotspot-btn-label">Pick</span></button>`;
  const stackClass = ' body-hotspot-wrap--stack';

  return `<div class="body-hotspot-wrap${stackClass}" data-side="${pos.side}"
    style="top:${pos.iconTop}%;left:${pos.iconLeft}%">
    ${organBadge}
    <div class="hotspot-action-row">${infoBtn}${selectBtn}</div>
  </div>`;
}

function renderBodyMap() {
  const map = $('body-map');
  if (!map || !GAME_DATA) return;
  _hotspotLayoutOverrides = null;
  const organs = GAME_DATA.organs;

  const lines = organs.map(o => {
    const pos = resolveOrganHotspot(o.id);
    const identified = GS.level1Identified.includes(o.id);
    const stroke = identified ? '#2ed573' : o.color;
    const points = buildOrganConnectorPoints(pos);
    return `<polyline class="body-map-line${identified ? ' identified' : ''}" points="${points}"
      stroke="${stroke}" data-organ-id="${o.id}"/>`;
  }).join('');

  const dots = organs.map(o => {
    const pos = resolveOrganHotspot(o.id);
    const identified = GS.level1Identified.includes(o.id);
    const fill = identified ? '#2ed573' : o.color;
    return `<circle class="body-map-anchor${identified ? ' identified' : ''}" cx="${pos.anchorLeft}" cy="${pos.anchorTop}" r="0.85"
      fill="${fill}" data-organ-id="${o.id}"/>`;
  }).join('');

  const mobileL1 = GS.currentLevel === 1 && isLevel1MobileLayout();
  const touchUI = isTouchLikeUI() && !mobileL1;

  const buttons = organs.map(o => {
    const pos = resolveOrganHotspot(o.id);
    const identified = GS.level1Identified.includes(o.id);
    const isTarget = GS.level1TargetOrgan === o.id;
    const arrowEmoji = isTarget ? ' ➜' : '';
    const displayLabel = identified
      ? `<span style="font-size:1rem">✓</span>`
      : `<span style="font-size:.85rem;line-height:1">${o.icon || ''}</span><span class="hotspot-name">${o.name}${arrowEmoji}</span>`;
    return buildBodyHotspotButton(o, pos, identified, isTarget, displayLabel, touchUI);
  }).join('');

  map.innerHTML = `
    <svg class="body-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <marker id="organ-line-arrow" viewBox="0 0 10 10" refX="8.5" refY="5"
          markerWidth="3.5" markerHeight="3.5" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L10,5 L0,10 Z" fill="context-stroke"/>
        </marker>
      </defs>
      ${lines}
      ${dots}
    </svg>
    ${buttons}`;

  initBodyMapLayoutObserver();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const overrides = computeHotspotLayoutOverrides();
      _hotspotLayoutOverrides = overrides || {};
      applyHotspotLayoutToDOM();
    });
  });
}

function showOrganHoverCard(organId, evt) {
  const organ = getOrganRecord(organId);
  const card = $('organ-hover-card');
  if (!organ || !card) return;
  clearHoverHideTimer();
  _hoverCardOrganId = organId;
  const h = organ.hoverInfo || {};
  const funcs = (h.functions || []).map(f => `<li>${f}</li>`).join('');
  const mobileL1 = isLevel1MobileLayout() && GS.currentLevel === 1;
  const showL1Select = GS.currentLevel === 1 && (mobileL1 || isTouchLikeUI());
  const alreadyDone = GS.level1Identified.includes(organId) && organId !== GS.level1TargetOrgan;
  const awaitingNext = GS.level1AwaitingNext;
  card.style.setProperty('--ohc-color', organ.color);
  const closeBtn = mobileL1
    ? `<div class="ohc-header">
      <h3 class="ohc-name">${organ.icon} ${organ.name}</h3>
      <button type="button" class="ohc-close" onclick="closeL1MobilePopups()" aria-label="Close popup">✕</button>
    </div>`
    : `<button type="button" class="ohc-close" onclick="hideOrganHoverCard()" aria-label="Close">✕</button>
    <h3 class="ohc-name">${organ.icon} ${organ.name}</h3>`;
  const selectActions = showL1Select ? `
    <div class="ohc-actions">
      <button type="button" class="ohc-select-btn${mobileL1 ? ' ohc-select-btn--mobile' : ''}" onclick="submitLevel1OrganAnswer('${organId}')"
        ${alreadyDone || awaitingNext ? 'disabled' : ''}>${mobileL1 ? 'Select This Organ' : '✓ Select as my answer'}</button>
      <p class="ohc-actions-hint">${mobileL1 ? 'Tap above to read NCERT facts, then confirm your answer.' : 'Read the facts above, then confirm your choice.'}</p>
    </div>` : '';
  card.innerHTML = `
    ${closeBtn}
    <img class="ohc-img" src="${organImageSrc(organ)}" alt="${organ.name}"/>
    <div class="ohc-section"><strong>What is it?</strong><p>${h.definition || organ.description || ''}</p></div>
    <div class="ohc-section"><strong>Location in body</strong><p>${h.location || ''}</p></div>
    <div class="ohc-section"><strong>Main functions</strong><ul class="ohc-funcs">${funcs}</ul></div>
    <div class="ohc-section ohc-nutrient"><strong>Key nutrient needed</strong><p>${h.nutrientDisplay || organ.nutrient || ''}</p></div>
    <div class="ohc-section ohc-fact"><strong>Did You Know?</strong><p>${h.funFact || ''}</p></div>
    <span class="ohc-badge">${h.ncertChapter || ''}</span>
    ${selectActions}`;
  card.classList.remove('hidden');
  card.classList.add('visible');
  card.setAttribute('aria-hidden', 'false');
  if (mobileL1) {
    $('screen-patient')?.classList.add('l1-organ-sheet-open');
    syncL1MobileBackdrop();
  }
  card.onmouseenter = clearHoverHideTimer;
  card.onmouseleave = scheduleHideHoverCard;
  requestAnimationFrame(() => {
    positionHoverCard(card, evt);
    requestAnimationFrame(() => positionHoverCard(card, evt));
  });
}

function getViewportSize() {
  const vv = window.visualViewport;
  return {
    width: vv?.width ?? window.innerWidth,
    height: vv?.height ?? window.innerHeight,
    offsetTop: vv?.offsetTop ?? 0,
    offsetLeft: vv?.offsetLeft ?? 0,
  };
}

function positionHoverCard(card, evt) {
  const pad = 12;
  const vp = getViewportSize();
  const maxW = Math.min(320, vp.width - pad * 2);
  const maxH = Math.max(120, vp.height - pad * 2);
  card.style.maxWidth = `${maxW}px`;
  card.style.maxHeight = `${maxH}px`;
  card.style.right = '';
  card.style.bottom = '';

  if (isLevel1MobileLayout() && GS.currentLevel === 1) {
    card.style.left = '';
    card.style.top = '';
    card.style.maxWidth = '';
    return;
  }

  if (isTouchLikeUI()) {
    card.style.left = `${vp.offsetLeft + pad}px`;
    card.style.top = 'auto';
    card.style.bottom = `${pad}px`;
    card.style.maxWidth = `calc(100vw - ${pad * 2}px)`;
    card.style.maxHeight = `${Math.min(vp.height * 0.58, maxH)}px`;
    return;
  }

  const rect = card.getBoundingClientRect();
  const w = rect.width || maxW;
  const h = rect.height || Math.min(400, maxH);
  const organId = _hoverCardOrganId;
  const side = resolveOrganHotspot(organId).side || 'right';
  const clientX = evt?.clientX ?? vp.offsetLeft + vp.width / 2;
  const clientY = evt?.clientY ?? vp.offsetTop + 120;
  const viewRight = vp.offsetLeft + vp.width;
  const viewBottom = vp.offsetTop + vp.height;

  let left = side === 'left' ? clientX - w - 18 : clientX + 18;
  if (left + w > viewRight - pad) left = viewRight - w - pad;
  if (left < vp.offsetLeft + pad) left = vp.offsetLeft + pad;

  let top = clientY - 24;
  if (top + h > viewBottom - pad) top = viewBottom - h - pad;
  if (top < vp.offsetTop + pad) top = vp.offsetTop + pad;

  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
}

let _hoverHideTimer = null;
function clearHoverHideTimer() {
  clearTimeout(_hoverHideTimer);
  _hoverHideTimer = null;
}

function scheduleHideHoverCard() {
  clearHoverHideTimer();
  _hoverHideTimer = setTimeout(() => {
    if (!$('organ-hover-card')?.matches(':hover')) hideOrganHoverCard();
  }, 280);
}

function hideOrganHoverCard() {
  const card = $('organ-hover-card');
  if (!card) return;
  card.classList.remove('visible');
  card.classList.add('hidden');
  card.setAttribute('aria-hidden', 'true');
  _hoverCardOrganId = null;
  $('screen-patient')?.classList.remove('l1-organ-sheet-open');
  syncL1MobileBackdrop();
}

document.addEventListener('click', e => {
  const card = $('organ-hover-card');
  if (!card || card.classList.contains('hidden')) return;
  if (card.contains(e.target) || e.target.closest('.hotspot-side-btn')) return;
  if (e.target.closest('.l1-mobile-sheet-close') || e.target.id === 'l1-mobile-backdrop') return;
  if (isLevel1MobileLayout() && GS.currentLevel === 1) {
    if (!e.target.closest('.body-hotspot') && !e.target.closest('.body-hotspot-wrap')) {
      closeL1MobilePopups();
    }
    return;
  }
  if (!e.target.closest('.body-hotspot') && !e.target.closest('.hotspot-side-btn')) {
    hideOrganHoverCard();
  }
});

function pickNextLevel1Target() {
  hideLevel1AnswerUI();
  collapseLevel1Guidelines();
  restoreLevel1LeftPanel();
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;

  if (level1Passed()) {
    completeLevel1();
    return;
  }

  if (level1AttemptsExhausted()) {
    failLevel1();
    return;
  }

  const pick = pickRandomLevel1Question();
  if (!pick) {
    if (level1Passed()) completeLevel1();
    else failLevel1();
    return;
  }

  GS.level1TargetOrgan = pick.organId;
  GS.level1LastSymptomText = pick.symptom;
  updateLevel1ChallengeUI(pick.symptom);
  renderBodyMap();
  renderOrganSidebar();
}

function onHotspotInfoClick(organId, evt) {
  if (evt) evt.stopPropagation();
  showOrganHoverCard(organId, evt);
}

function onBodyHotspotClick(organId, evt) {
  if (GS.currentLevel !== 1) {
    if (evt) showOrganHoverCard(organId, evt);
    return;
  }
  if (GS.level1AwaitingNext) {
    showToast('Tap Next Question to continue', 'info');
    return;
  }
  if (isTouchLikeUI()) {
    onHotspotInfoClick(organId, evt);
    return;
  }
  submitLevel1OrganAnswer(organId);
}

function submitLevel1OrganAnswer(organId) {
  if (GS.currentLevel !== 1 || !GS.level1TargetOrgan) return;
  if (GS.level1AwaitingNext) return;
  if (GS.level1Identified.includes(organId) && organId !== GS.level1TargetOrgan) {
    showToast('That organ is already identified — find the one matching the symptom', 'info');
    return;
  }
  hideOrganHoverCard();
  GS.level1AttemptCount = (GS.level1AttemptCount || 0) + 1;

  if (organId === GS.level1TargetOrgan) {
    GS.level1Streak++;
    recordLevelMaxStreak(1);
    GS.level1CorrectCount++;
    GS.level1RunScore = (GS.level1RunScore || 0) + LEVEL1_POINTS_CORRECT;
    if (!GS.level1Identified.includes(organId)) GS.level1Identified.push(organId);
    syncLevel1StreakUI();
    saveGameState({ completed: false });
    showLevel1AnswerFeedback(true, organId);
  } else {
    GS.level1RunScore = (GS.level1RunScore || 0) + LEVEL1_POINTS_WRONG;
    GS.level1Streak = 0;
    GS.level1Identified = [];
    syncLevel1StreakUI();
    saveGameState({ completed: false });
    showLevel1AnswerFeedback(false, organId);
  }
}

function renderLevel1CompleteScreen() {
  const organTotal = GAME_DATA?.organs?.length || 10;
  const msg = $('l1-complete-msg');
  const req = $('l1-pass-requirement');
  const organsFound = $('l1-organs-found-display');

  if (msg) {
    msg.textContent = GS.level1Streak >= LEVEL1_REQUIRED_STREAK
      ? `Outstanding! You identified all ${organTotal} organs with a streak of ${GS.level1Streak} and scored ${GS.level1RunScore || 0} points!`
      : `Well done! You found all ${organTotal} organs. Keep practising to reach a ${LEVEL1_REQUIRED_STREAK} streak next time!`;
  }
  if (req) {
    req.textContent = `✅ All ${organTotal} organs identified · ${LEVEL1_REQUIRED_STREAK} streak achieved`;
  }
  if (organsFound) organsFound.textContent = organTotal;
  renderLevel1OrganSummary(true, 'l1-organs-summary');
}

function renderLevel1GameOverScreen() {
  const organTotal = GAME_DATA?.organs?.length || 10;
  const found = GS.level1Identified.length;
  const missed = organTotal - found;
  const msg = $('l1go-msg');
  const status = $('l1go-status');

  if (msg) {
    msg.textContent = `You used all ${LEVEL1_MAX_ATTEMPTS} attempts without reaching a ${LEVEL1_REQUIRED_STREAK} streak. Study the organ clues and try again!`;
  }
  if (status) {
    status.textContent = missed === 1
      ? `❌ 1 organ still unidentified · need ${LEVEL1_REQUIRED_STREAK} streak`
      : `❌ ${missed} organs still unidentified · need ${LEVEL1_REQUIRED_STREAK} streak`;
  }

  const streakEl = $('l1go-streak-display');
  const scoreEl = $('l1go-score-display');
  const maxStreakEl = $('l1go-max-streak-display');
  const correctEl = $('l1go-correct-display');
  const organsEl = $('l1go-organs-display');
  const questionsEl = $('l1go-questions-display');
  const missedEl = $('l1go-missed-display');

  if (streakEl) streakEl.textContent = GS.level1Streak;
  if (scoreEl) scoreEl.textContent = GS.level1RunScore || 0;
  recordLevelMaxStreak(1);
  if (maxStreakEl) maxStreakEl.textContent = GS.level1MaxStreak || 0;
  if (correctEl) correctEl.textContent = GS.level1CorrectCount;
  if (organsEl) organsEl.textContent = `${found} / ${organTotal}`;
  if (questionsEl) questionsEl.textContent = GS.level1AttemptCount || 0;
  if (missedEl) missedEl.textContent = missed;

  renderLevel1OrganSummary(false, 'l1go-organs-summary');
}

async function completeLevel1() {
  if (!isLevelReplay()) {
    GS.level1Complete = true;
    commitLevelScore(1, true);
    await apiPost('/level/unlock', {
      user_id: GS.userId,
      level_id: 1,
      quiz_score: GS.level1RunScore || 0
    });
  }
  saveGameState({ completed: false });
  syncSessionScores();
  recordLevelMaxStreak(1);
  const s = $('l1-streak-display'); if (s) s.textContent = GS.level1Streak;
  const sc = $('l1-score-display'); if (sc) sc.textContent = GS.level1RunScore || 0;
  syncLevelEndMaxStreak('l1');
  const c = $('l1-correct-display'); if (c) c.textContent = GS.level1CorrectCount;
  renderLevel1CompleteScreen();
  showScreen('level1-complete');
  confetti();
}

async function failLevel1() {
  saveGameState({ completed: false });
  syncSessionScores();
  renderLevel1GameOverScreen();
  showScreen('level1-gameover');
}

function renderLevel1OrganSummary(passed = true, containerId = 'l1-organs-summary') {
  const el = $(containerId);
  if (!el || typeof ORGANS_BY_ID === 'undefined') return;
  el.innerHTML = ALL_ORGAN_IDS.map(id => {
    const o = ORGANS_BY_ID[id];
    if (!o) return '';
    const identified = GS.level1Identified.includes(id);
    const mark = identified ? '✓' : (passed ? '✓' : '✗');
    const cls = identified ? 'organ-summary-chip' : 'organ-summary-chip organ-summary-chip--miss';
    return `<div class="${cls}">${o.icon} ${o.name} ${mark}</div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL 2/3 — PASS RULES (completion + accuracy)
// ═══════════════════════════════════════════════════════════════
const LEVEL_PASS_MIN = GAME_CONFIG.thresholds.levelPassAccuracy;

function calcAnswerAccuracy() {
  const total = GS.totalCorrect + GS.totalWrong;
  return total > 0 ? Math.round((GS.totalCorrect / total) * 100) : 0;
}

function levelAccuracyPassed(level) {
  const min = LEVEL_PASS_MIN[level] ?? GAME_CONFIG.thresholds.defaultPassAccuracy;
  return calcAnswerAccuracy() >= min;
}

function allOrgansHealedForLevel() {
  const organTotal = GAME_DATA?.organs?.length || GAME_CONFIG.limits.defaultOrganTotal;
  return GS.organsHealed.length >= organTotal;
}

function levelRunPassed(level) {
  return allOrgansHealedForLevel() && levelAccuracyPassed(level);
}

function syncLevelEndStats(prefix) {
  const acc = calcAnswerAccuracy();
  const scoreEl = $(`${prefix}-score-display`) || $(`${prefix}-end-score-display`);
  const organsEl = $(`${prefix}-organs-display`) || $(`${prefix}-end-organs-display`);
  const accEl = $(`${prefix}-acc-display`) || $(`${prefix}-end-acc-display`);
  const cwEl = $(`${prefix}-cw-display`) || $(`${prefix}-end-cw-display`);
  if (scoreEl) {
    const levelPts = isLevelReplay()
      ? getLevelRunScore()
      : prefix === 'l2'
        ? (GS.level2Score || getLevelRunScore())
        : prefix === 'l3'
          ? (GS.level3Score || getLevelRunScore())
          : getLevelRunScore();
    scoreEl.textContent = levelPts;
  }
  if (organsEl) organsEl.textContent = GS.organsHealed.length;
  if (accEl) accEl.textContent = acc + '%';
  const correctEl = $(`${prefix}-correct-display`);
  const wrongEl   = $(`${prefix}-wrong-display`);
  if (correctEl) correctEl.textContent = GS.totalCorrect;
  if (wrongEl) wrongEl.textContent = GS.totalWrong;
  if (cwEl) cwEl.textContent = `${GS.totalCorrect} / ${GS.totalWrong}`;
  syncLevelEndMaxStreak(prefix);
  return acc;
}

function renderLevel2EndScreen(passed, acc) {
  const min = LEVEL_PASS_MIN[2];
  const title = $('l2-complete-title');
  const msg = $('l2-complete-msg');
  const req = $('l2-pass-requirement');
  const passActions = $('l2-pass-actions');
  const failActions = $('l2-fail-actions');

  if (title) {
    title.textContent = passed ? '🎉 Level 2 Complete!' : '📚 Level 2 — Try Again';
  }
  if (msg) {
    msg.textContent = passed
      ? `Great work! You healed all organs with ${acc}% accuracy (need ${min}% to pass).`
      : `You healed all 10 organs, but your accuracy was ${acc}%. You need at least ${min}% to unlock Level 3.`;
  }
  if (req) {
    req.textContent = passed
      ? `✅ Passed — ${min}% accuracy required`
      : `Need ${min}% accuracy — you scored ${acc}%`;
    req.className = passed ? 'level-pass-banner pass-met' : 'level-pass-banner pass-miss';
  }
  if (passActions) passActions.classList.toggle('hidden', !passed);
  if (failActions) failActions.classList.toggle('hidden', passed);
  renderLevelRevision('l2');
}

function renderLevel3EndScreen(passed, acc) {
  const min = LEVEL_PASS_MIN[3];
  const title = $('l3-complete-title');
  const msg = $('l3-complete-msg');
  const req = $('l3-pass-requirement');
  const passActions = $('l3-pass-actions');
  const failActions = $('l3-fail-actions');

  if (title) {
    title.textContent = passed ? '🎉 Level 3 Complete!' : '📚 Level 3 — Try Again';
  }
  if (msg) {
    msg.textContent = passed
      ? `Outstanding! ${acc}% accuracy — you passed the final level (need ${min}%).`
      : `You finished all organs, but accuracy was ${acc}%. Score at least ${min}% to complete the game.`;
  }
  if (req) {
    req.textContent = passed
      ? `✅ Passed — ${min}% accuracy required`
      : `Need ${min}% accuracy — you scored ${acc}%`;
    req.className = passed ? 'level-pass-banner pass-met' : 'level-pass-banner pass-miss';
  }
  if (passActions) passActions.classList.toggle('hidden', !passed);
  if (failActions) failActions.classList.toggle('hidden', passed);
  renderLevelRevision('l3');
}

function retryCurrentLevel() {
  selectLevel(GS.currentLevel);
}

function goToFinalComplete() {
  if (!GS.level3Complete) return;
  gameComplete(calcAnswerAccuracy());
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL 2/3 — AUTO ORGAN QUEUE
// ═══════════════════════════════════════════════════════════════
function startAutoOrganQueue() {
  const next = GAME_DATA.organs.find(o => !GS.organsHealed.includes(o.id));
  if (!next) {
    if (GS.currentLevel === 2) showLevel2Complete();
    else if (GS.currentLevel === 3) finishLevel3();
    return;
  }
  GS.currentOrgan = next;
  GS.currentStep = 0;
  GS.stepFirstAttempt = true;
  if (!GS.organStats[next.id]) GS.organStats[next.id] = { correct: 0, wrong: 0 };
  showGameScreen();
}

async function showLevel2Complete() {
  const passed = levelRunPassed(2);
  if (!isLevelReplay()) {
    GS.level2Complete = passed;
    commitLevelScore(2, passed);
  }
  const acc = syncLevelEndStats('l2');

  renderLevel2EndScreen(passed, acc);
  showScreen('level2-complete');
  saveGameState({ completed: false });
  syncAllScores();
  syncSessionScores();

  let unlockRes = null;
  if (!isLevelReplay()) {
    unlockRes = await apiPost('/level/unlock', {
      user_id: GS.userId,
      level_id: 2,
      quiz_score: acc
    });
  }

  if (passed) confetti();
  else if (!isLevelReplay() && unlockRes && !unlockRes.passed) {
    showToast(`Need ${LEVEL_PASS_MIN[2]}% accuracy to unlock Level 3`, 'info');
  }
}

async function finishLevel3() {
  const passed = levelRunPassed(3);
  if (passed && !isLevelReplay()) GS.score += GAME_CONFIG.scoring.investigation.levelCompleteBonus;
  if (!isLevelReplay()) {
    GS.level3Complete = passed;
    commitLevelScore(3, passed);
  }
  const acc = syncLevelEndStats('l3');

  renderLevel3EndScreen(passed, acc);
  showScreen('level3-complete');
  saveGameState({ completed: isLevelReplay() ? !!GS.level3Complete : passed });
  syncAllScores();
  syncSessionScores();

  if (!isLevelReplay()) {
    await apiPost('/level/unlock', {
      user_id: GS.userId,
      level_id: 3,
      quiz_score: acc
    });
  }

  if (passed) confetti();
  else if (!isLevelReplay()) {
    showToast(`Need ${LEVEL_PASS_MIN[3]}% accuracy to complete the game`, 'info');
  }
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL QUIZ (legacy — unused in new flow)
// ═══════════════════════════════════════════════════════════════
let quizAnswers = []; // selected option index per question

function showLevelQuiz() {
  showScreen('level-quiz');
  quizAnswers = new Array(GAME_DATA.quiz.length).fill(-1);
  renderLevelQuiz();
}

function renderLevelQuiz() {
  const el = $('quiz-questions');
  if (!el || !GAME_DATA?.quiz) return;

  const levelTitle = GAME_DATA.level?.title || `Level ${GS.currentLevel}`;
  el.innerHTML = `
    <h2 style="margin:0 0 8px;font-size:1.2rem">🎓 Level Quiz — ${levelTitle}</h2>
    <p style="color:#aaa;margin:0 0 24px;font-size:.9rem">
      Answer all 5 questions correctly to unlock the next level!
    </p>
    ${GAME_DATA.quiz.map((q, qi) => `
      <div class="quiz-q" style="margin-bottom:24px">
        <div style="font-weight:600;margin-bottom:10px">${qi + 1}. ${q.question}</div>
        <div>
          ${q.options.map((opt, oi) => `
            <div class="quiz-opt" id="qopt-${qi}-${oi}"
                 onclick="pickQuizOpt(${qi},${oi})"
                 style="padding:10px 14px;border-radius:8px;border:1px solid #444;
                        margin-bottom:6px;cursor:pointer;transition:all .2s">
              <span style="margin-right:8px">${String.fromCharCode(65+oi)}.</span>${opt}
            </div>`).join('')}
        </div>
      </div>`).join('')}
    <button onclick="submitLevelQuiz()"
      style="width:100%;padding:14px;border-radius:10px;border:none;
             background:linear-gradient(135deg,#27ae60,#1e8449);
             color:#fff;font-size:1rem;font-weight:600;cursor:pointer;margin-top:8px">
      Submit Quiz
    </button>`;
}

function pickQuizOpt(qi, oi) {
  // Deselect previous for this question
  GAME_DATA.quiz[qi].options.forEach((_, i) => {
    const el = $(`qopt-${qi}-${i}`);
    if (el) el.style.background = '';
  });
  quizAnswers[qi] = oi;
  const sel = $(`qopt-${qi}-${oi}`);
  if (sel) sel.style.background = 'rgba(52,152,219,.25)';
}

async function submitLevelQuiz() {
  // Check all answered
  if (quizAnswers.includes(-1)) {
    showToast('Please answer all questions before submitting!', 'error');
    return;
  }

  // Score it
  let correct = 0;
  GAME_DATA.quiz.forEach((q, qi) => {
    const el = $(`qopt-${qi}-${quizAnswers[qi]}`);
    const correctEl = $(`qopt-${qi}-${q.correct}`);
    if (quizAnswers[qi] === q.correct) {
      correct++;
      if (el) el.style.background = 'rgba(39,174,96,.3)';
    } else {
      if (el) el.style.background = 'rgba(231,76,60,.25)';
      if (correctEl) correctEl.style.background = 'rgba(39,174,96,.2)';
    }
    // Disable all options
    q.options.forEach((_, i) => {
      const opt = $(`qopt-${qi}-${i}`);
      if (opt) opt.style.pointerEvents = 'none';
    });
  });

  const total     = GAME_DATA.quiz.length;
  const scorePct  = Math.round((correct / total) * 100);
  const minScore  = GAME_DATA.level?.min_pass_score || GAME_CONFIG.thresholds.defaultPassAccuracy;
  const passed    = scorePct >= minScore;

  // Call backend to unlock next level
  const unlockRes = await apiPost('/level/unlock', {
    user_id:    GS.userId,
    level_id:   GS.currentLevel,
    quiz_score: scorePct,
  });

  // If passed, mark this session as completed in progress too
  if (passed) {
    // UPDATED
  apiPost('/progress/save', {
    session_id: GS.sessionId,
    gameState: buildGameState({ completed: false })
  });
  }

  // Show result after short delay so user sees highlighted answers
  setTimeout(() => {
    showLevelQuizResult(passed, scorePct, minScore, unlockRes?.next_level_id);
  }, GAME_CONFIG.timing.quizResultDelayMs);
}

function showLevelQuizResult(passed, scorePct, minScore, nextLevelId) {
  const el = $('quiz-questions');
  if (!el) return;

  el.innerHTML = `
    <div style="text-align:center;padding:20px 0">
      <div style="font-size:3rem;margin-bottom:16px">${passed ? '🎉' : '😅'}</div>
      <h2 style="margin:0 0 8px">${passed ? 'Level Complete!' : 'Not quite!'}</h2>
      <p style="color:#aaa;margin:0 0 20px">
        You scored <strong style="color:${passed?'#27ae60':'#e74c3c'}">${scorePct}%</strong>
        (minimum: ${minScore}%)
      </p>
      ${passed && nextLevelId ? `
        <p style="color:#27ae60;margin-bottom:24px">
          🔓 Level ${GS.currentLevel + 1} unlocked!
        </p>
        <button onclick="selectLevel(${nextLevelId})"
          style="padding:12px 28px;border-radius:10px;border:none;
                 background:linear-gradient(135deg,#27ae60,#1e8449);
                 color:#fff;font-size:1rem;cursor:pointer;margin-right:12px">
          Play Level ${GS.currentLevel + 1} →
        </button>` : ''}
      ${!passed ? `
        <button onclick="showLevelQuiz()"
          style="padding:12px 28px;border-radius:10px;border:none;
                 background:linear-gradient(135deg,#e67e22,#ca6f1e);
                 color:#fff;font-size:1rem;cursor:pointer;margin-right:12px">
          Retry Quiz
        </button>` : ''}
      <button onclick="goToLevelSelect()"
        style="padding:12px 28px;border-radius:10px;
               border:1px solid #555;background:transparent;
               color:#ccc;font-size:1rem;cursor:pointer">
        Level Select
      </button>
    </div>`;

  if (passed) confetti();
}

// ─── RESUME / PERSISTENCE ─────────────────────────────────────
function applyProgressState(p, localSnapshot) {
  const s = localSnapshot && typeof localSnapshot === 'object' ? localSnapshot : {};
  const merged = { ...p, ...s };

  GS.score            = merged.levelRunScore ?? merged.score ?? 0;
  GS.organsHealed     = merged.organsHealed || [];
  GS.totalCorrect     = merged.totalCorrect || 0;
  GS.totalWrong       = merged.totalWrong || 0;
  GS.wrongTopics      = merged.wrongTopics || [];
  GS.organStats       = merged.organStats || {};
  GS.level1Score      = merged.level1Score || 0;
  GS.level2Score      = merged.level2Score || 0;
  GS.level3Score      = merged.level3Score || 0;
  GS.level1Complete   = !!merged.level1Complete;
  GS.level2Complete   = !!merged.level2Complete;
  GS.level3Complete   = !!merged.level3Complete;
  GS.level1Streak     = merged.level1Streak || 0;
  GS.level2Streak     = merged.level2Streak || 0;
  GS.level3Streak     = merged.level3Streak || 0;
  GS.level1MaxStreak  = merged.level1MaxStreak || 0;
  GS.level2MaxStreak  = merged.level2MaxStreak || 0;
  GS.level3MaxStreak  = merged.level3MaxStreak || 0;
  GS.level1Identified = merged.level1Identified || [];
  GS.level1CorrectCount = merged.level1CorrectCount || 0;
  GS.level1TargetOrgan  = merged.level1TargetOrgan || null;
  GS.level1AwaitingNext = false;
  GS.level1LastAnswerCorrect = false;
  GS.level1LastSymptomText = null;
  GS.level1UsedSymptoms = merged.level1UsedSymptoms || {};
  GS.level1RunScore = merged.level1RunScore || 0;
  GS.level1AttemptCount = merged.level1AttemptCount || 0;
  GS.currentStep      = merged.currentStep ?? 0;
  GS.stepFirstAttempt = merged.stepFirstAttempt !== false;
  GS.currentLevel     = merged.currentLevel || 1;
  const lvl = merged.currentLevel || 1;
  if (usesOrganProgressHealth(lvl)) recalcPatientHealth(lvl);
  else if (typeof merged.patientHealth === 'number') GS.patientHealth = merged.patientHealth;
  else GS.patientHealth = getInitialPatientHealth(lvl);
  if (merged.screen) GS.screen = merged.screen;
  GS.levelReplay = !!merged.levelReplay;
  syncAllScores();
  syncLevelRunStatsUI();
}

function resolveCurrentOrgan(organId) {
  if (!organId) return null;
  const fromLevel = GAME_DATA?.organs?.find(o => o.id === organId);
  if (fromLevel) return fromLevel;
  if (typeof buildOrganForLevel === 'function' && GS.currentLevel) {
    return buildOrganForLevel(organId, GS.currentLevel);
  }
  if (typeof ORGANS_BY_ID === 'undefined') return null;
  const cached = ORGANS_BY_ID[organId];
  if (!cached) return null;
  const organ = JSON.parse(JSON.stringify(cached));
  if (GS.currentLevel === 3 && organ.stepsLevel3?.length) {
    organ.steps = organ.stepsLevel3;
  }
  return organ;
}

function syncSessionScores() {
  if (!GS.sessionId || isLevelReplay()) return;
  apiPost('/score/update', getLiveScorePayload());
}

async function restoreInferredScreen(p) {
  const savedLevel = GS.currentLevel;
  const allOrgansHealed = GAME_DATA?.organs &&
    GS.organsHealed.length >= GAME_DATA.organs.length;
  const mode = GAME_DATA?.level?.mode;
  const organTotal = GAME_DATA?.organs?.length || 10;

  if (p.completed && savedLevel === 3) {
    await goToLevelSelect();
    return;
  }

  if (mode === 'identify') {
    if (GS.level1Complete || level1Passed()) {
      await goToLevelSelect();
      return;
    }
    showPatientScreen();
    initLevel1();
    return;
  }

  if (allOrgansHealed) {
    if (savedLevel === 2) {
      await showLevel2Complete();
      return;
    }
    if (savedLevel === 3) {
      await finishLevel3();
      return;
    }
    await goToLevelSelect();
    return;
  }

  if (mode === 'investigate' || mode === 'advanced') {
    if (GS.currentOrgan && !GS.organsHealed.includes(GS.currentOrgan.id)) {
      showGameScreen();
    } else {
      startAutoOrganQueue();
    }
    return;
  }

  await goToLevelSelect();
}

async function restoreToScreen(screen, p) {
  if (screen === 'menu') {
    initMenu();
    const inp = $('player-name');
    if (inp && GS.username) inp.value = GS.username;
    return;
  }
  if (screen === 'howtoplay') {
    showScreen('howtoplay');
    return;
  }
  if (screen === 'leaderboard') {
    await showLeaderboard();
    return;
  }
  if (screen === 'level-select') {
    await goToLevelSelect();
    return;
  }

  const savedLevel = GS.currentLevel;
  if (!GAME_DATA) {
    const ok = await loadGameData(savedLevel);
    if (!ok) { await goToLevelSelect(); return; }
  }

  const mode = GAME_DATA.level?.mode;
  const organTotal = GAME_DATA.organs?.length || 10;

  switch (screen) {
    case 'patient':
      if (mode === 'identify') {
        showPatientScreen();
        initLevel1();
      } else {
        showPatientScreen();
      }
      break;
    case 'game':
      applyGameLayoutMode();
      if (GS.currentOrgan && !GS.organsHealed.includes(GS.currentOrgan.id)) {
        showGameScreen();
      } else {
        await restoreInferredScreen(p);
      }
      break;
    case 'healed':
      if (GS.currentOrgan) showHealedScreen(GS.currentOrgan);
      else await restoreInferredScreen(p);
      break;
    case 'level1-complete':
      if ($('l1-streak-display')) $('l1-streak-display').textContent = GS.level1Streak;
      if ($('l1-score-display')) $('l1-score-display').textContent = GS.level1RunScore || GS.level1Score || 0;
      syncLevelEndMaxStreak('l1');
      if ($('l1-correct-display')) $('l1-correct-display').textContent = GS.level1CorrectCount;
      renderLevel1CompleteScreen();
      showScreen('level1-complete');
      break;
    case 'level1-gameover':
      renderLevel1GameOverScreen();
      showScreen('level1-gameover');
      break;
    case 'level2-complete': {
      const acc = syncLevelEndStats('l2');
      renderLevel2EndScreen(levelRunPassed(2), acc);
      showScreen('level2-complete');
      break;
    }
    case 'level3-complete': {
      const acc = syncLevelEndStats('l3');
      renderLevel3EndScreen(levelRunPassed(3), acc);
      showScreen('level3-complete');
      break;
    }
    case 'complete': {
      const total = GS.totalCorrect + GS.totalWrong;
      const acc = total > 0 ? Math.round((GS.totalCorrect / total) * 100) : 0;
      showScreen('complete');
      renderCompleteScreen(acc);
      break;
    }
    case 'level-quiz':
      showLevelQuiz();
      break;
    default:
      await restoreInferredScreen(p);
  }
}

async function restoreFromSessionId(sessionId, preferredScreen, options = {}) {
  const { silent = false } = options;
  const local = getLocalSession();
  const res = await apiGet(`/progress/${sessionId}`);

  if (!res?.progress) {
    if (GS.userId) {
      if (!silent) showToast('Session found — opening level select', 'info');
      await goToLevelSelect();
      return true;
    }
    if (!silent) showToast('No saved progress found — starting fresh!', 'info');
    return false;
  }

  const p = res.progress;
  GS.sessionId = sessionId;
  if (local?.sessionId === sessionId) {
    if (local.userId) GS.userId = local.userId;
    if (local.username) GS.username = local.username;
  }
  applyProgressState(p, local?.snapshot);
  syncAllScores();
  const savedLevel = GS.currentLevel || 1;

  const ok = await loadGameData(savedLevel);
  if (!ok) {
    await goToLevelSelect();
    return true;
  }

  const organId = local?.snapshot?.currentOrganId || p.currentOrganId;
  GS.currentOrgan = resolveCurrentOrgan(organId);
  syncSessionScores();

  const screen = preferredScreen || p.screen || GS.screen;
  if (screen && screen !== 'menu') {
    await restoreToScreen(screen, p);
  } else {
    await restoreInferredScreen(p);
  }

  persistLocalSession();
  if (!silent) showToast('Welcome back — progress restored', 'success');
  return true;
}

async function resumeGame(priorSessionId) {
  showToast('Loading your progress…', 'info');
  GS.sessionId = priorSessionId;
  GS.priorSessionId = null;
  const ok = await restoreFromSessionId(priorSessionId, null);
  if (!ok) await goToLevelSelect();
}

async function restoreSessionOnLoad() {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const local = getLocalSession();
  if (!local?.sessionId) {
    initMenu();
    return;
  }

  GS.sessionId      = local.sessionId;
  GS.userId         = local.userId || null;
  GS.username       = local.username || '';
  GS.priorSessionId = local.priorSessionId || null;
  GS.currentLevel   = local.currentLevel || local.snapshot?.currentLevel || 1;

  const ok = await restoreFromSessionId(local.sessionId, local.screen, { silent: true });
  if (!ok) {
    clearLocalSession();
    initMenu();
  }
}

async function confirmRestart(levelId) {
  const ok = confirm('Start fresh? Your progress on this level will be lost.');
  if (!ok) return;
  if (GS.sessionId) {
    GS.levelReplay = false;
    GS.priorSessionId = null;
    resetLevelPlayState(levelId);
    await loadGameData(levelId);
    saveGameState({ completed: false });
    apiPost('/score/update', getLiveScorePayload({
      organs_healed: 0,
      correct_answers: 0,
      wrong_answers: 0,
    }));
  }
  const mode = GAME_DATA?.level?.mode;
  if (mode === 'identify') {
    showPatientScreen();
    initLevel1();
  } else {
    startAutoOrganQueue();
  }
}

function freshStart() {
  // Kept for backwards compat — just goes to level select
  document.getElementById('resume-overlay')?.remove();
  goToLevelSelect();
}

// ─── PATIENT SCREEN ───────────────────────────────────────────
function showPatientScreen() {
  syncLevelBadge();
  GS.currentOrgan = null; GS.currentStep = 0; GS.stepFirstAttempt = true;
  showScreen('patient');
  const isL1 = isLevel1Identify();
  syncLevel1PatientUI(isL1);
  const title = $('ps-screen-title');
  if (title) title.textContent = isL1 ? 'IDENTIFY ORGANS' : 'SELECT ORGAN';
  renderSymptoms();
  renderOrganSidebar();
  if (isL1) { renderBodyMap(); syncLevel1StreakUI(); }
  syncAllHealthBars();
  syncAllScores();
}

function renderSymptoms() {
  if (isLevel1Identify()) return;
  const el = $('symptom-list');
  if (!el || !GAME_DATA) return;
  const generic = GAME_DATA.patient.genericSymptoms || [];
  el.innerHTML = generic
    .slice(0, 3)
    .map(s => `<li><span class="symptom-dot"></span>${s}</li>`).join('');
  const hint = $('ps-general-hint');
  if (hint) hint.textContent = 'Multiple systems affected — select an organ to investigate';
}

function renderOrganSidebar() {
  const el = $('organ-sidebar');
  if (!el || !GAME_DATA) return;
  const isL1 = isLevel1Identify();
  el.innerHTML = GAME_DATA.organs.map(o => {
    const healed = GS.organsHealed.includes(o.id);
    const identified = GS.level1Identified.includes(o.id);
    const done = isL1 ? identified : healed;
    const click = isL1 ? '' : `onclick="selectOrgan('${o.id}')"`;
    const status = isL1
      ? (identified ? '✓ Found' : '')
      : (healed ? '✓ Healed' : '');
    if (isL1) {
      if (isLevel1MobileLayout()) {
        const stateClass = identified ? 'l1-progress-organ--found' : 'l1-progress-organ--pending';
        return `
    <div class="l1-progress-organ ${stateClass}"${identified ? ` title="${o.name}"` : ''}>
      <span class="l1-progress-organ-icon">${identified ? '✓' : o.icon}</span>
      ${identified ? `<span class="l1-progress-organ-name">${o.name}</span>` : ''}
    </div>`;
      }
      return `
    <div class="ps-organ-card ps-organ-card--l1 ${done ? 'healed' : ''}"
         style="border-color:${done ? 'var(--green)' : o.color};cursor:default">
      <div class="ps-organ-icon" style="background:${done ? 'rgba(46,213,115,.15)' : o.color + '18'};border-color:${done ? 'var(--green)' : o.color}">${done ? '✓' : o.icon}</div>
      <div class="ps-organ-info">
        <div class="ps-organ-name">${o.name.toUpperCase()}</div>
      </div>
      <div class="ps-organ-arrow" style="color:${done ? 'var(--green)' : o.color}">${done ? '✓' : ''}</div>
    </div>`;
    }
    return `
    <div class="ps-organ-card ${done ? 'healed' : ''}" ${click}
         style="border-color:${done ? 'var(--green)' : o.color}">
      <div class="ps-organ-icon"
           style="background:${done ? 'rgba(46,213,115,.15)' : o.color + '22'};
                  border-color:${done ? 'var(--green)' : o.color}">
        <span style="font-size:22px">${o.icon}</span>
      </div>
      <div class="ps-organ-info">
        <div class="ps-organ-name">${o.name.toUpperCase()}</div>
        ${status ? `<div class="ps-organ-disease" style="color:var(--green)">${status}</div>` : ''}
      </div>
      <div class="ps-organ-arrow" style="color:${done ? 'var(--green)' : o.color}">
        ${done ? '✓' : '›'}
      </div>
    </div>`;
  }).join('');
  const cc = $('organs-cleared-count');
  if (cc) {
    const n = isL1 ? GS.level1Identified.length : GS.organsHealed.length;
    cc.textContent = `${n} / ${GAME_DATA.organs.length}`;
  }
  if (isL1 && isLevel1MobileLayout()) {
    syncLevel1MobileStats();
  }
}

function selectOrgan(id) {
  if (isLevel1Identify()) return;
  const organ = GAME_DATA?.organs.find(o => o.id === id);
  if (!organ) return;
  if (GS.organsHealed.includes(id)) {
    showToast(`${organ.name} is already healed! 🎉`, 'success'); return;
  }
  GS.currentOrgan = organ; GS.currentStep = 0; GS.stepFirstAttempt = true;
  if (!GS.organStats[id]) GS.organStats[id] = { correct: 0, wrong: 0 };
  showGameScreen();
}

// ─── GAME SCREEN ──────────────────────────────────────────────
function showGameScreen() {
  const screen = $('screen-game');
  if (screen) screen.classList.toggle('show-game-health', usesOrganProgressHealth());
  showScreen('game');
  applyGameLayoutMode();
  syncAllHealthBars();
  syncLevelRunStatsUI();
  renderGameScreen();
}

function renderGameScreen() {
  const organ = GS.currentOrgan;
  if (!organ) return;
  syncLevelBadge();
  applyGameLayoutMode();
  const ho = $('header-organ-name');
  if (ho) ho.textContent = `${organ.icon} ${organ.name.toUpperCase()} — ${organ.disease}`;
  syncAllHealthBars(); syncAllScores();
  if (!usesSplitInvestigateLayout()) {
    renderPatientPanel();
    renderStatusPanel();
  }
  renderOrganVisual();
  renderStepTabs();
  renderOrganFooter();
  renderCurrentStep();
  syncLevelRunStatsUI();
}

function renderPatientPanel() {
  const el = $('game-symptoms');
  if (el && GS.currentOrgan) {
    el.innerHTML = (GS.currentOrgan.symptoms || [])
      .map(s => `<li><span class="symptom-dot"></span>${s}</li>`).join('');
  }
  let scenarioBox = $('level3-scenario-box');
  if (GS.currentLevel === 3 && GS.currentOrgan?.level3Scenario) {
    if (!scenarioBox) {
      const panel = document.querySelector('.patient-panel');
      if (panel) {
        scenarioBox = document.createElement('div');
        scenarioBox.id = 'level3-scenario-box';
        panel.insertBefore(scenarioBox, $('game-symptoms'));
      }
    }
    if (scenarioBox) {
      const sc = GS.currentOrgan.level3Scenario;
      scenarioBox.innerHTML = `<strong style="font-family:Orbitron,sans-serif;font-size:.65rem;color:var(--blue)">CLINICAL SCENARIO</strong><p>${sc.text}</p><p class="l3-hint">💡 Hint: ${sc.hint}</p>`;
      scenarioBox.style.display = 'block';
    }
  } else if (scenarioBox) {
    scenarioBox.style.display = 'none';
  }
  const hints = {
    blood:'Look for signs of anemia — fatigue and pale skin are key clues.',
    eyes:'Poor vision especially at night is a classic Vitamin A deficiency sign.',
    bones:'Bone pain and weakness — think about calcium and Vitamin D.',
    lungs:'Breathing difficulty — antioxidants protect lung tissue from damage.',
    stomach:'Indigestion and gut problems — fiber and hydration are the solution.',
    brain:'Focus and memory issues — Omega-3 and B vitamins support the brain.',
    skin:'Dry itchy skin — Vitamin E and zinc protect skin cells.',
    heart:'Irregular heartbeat — potassium and Omega-3 help the heart.',
    small_intestine:'Weak despite eating — probiotics and fiber help absorption.',
    large_intestine:'Constipation — fiber and water keep the large intestine healthy.'
  };
  const hint = $('game-hint-text');
  if (hint && GS.currentOrgan) {
    hint.textContent = GS.currentLevel === 3 && GS.currentOrgan.level3Scenario
      ? GS.currentOrgan.level3Scenario.hint
      : (hints[GS.currentOrgan.id] || 'Inspect this organ carefully.');
  }
}

/** Canonical 3D/visual asset per organ (all 10). Used when DB has no image_url. */
const ORGAN_VISUAL_ASSETS = {
  blood:            { src: 'images/blood_cells.png',      caption: 'Red Blood Cells',        fit: 'contain' },
  eyes:             { src: 'images/eye.png',              caption: 'Human Eye',              fit: 'contain' },
  bones:            { src: 'images/bones.png',            caption: 'Bone Structure',         fit: 'contain' },
  lungs:            { src: 'images/lungs.png',            caption: 'Lungs',                  fit: 'contain' },
  stomach:          { src: 'images/stomach.png',          caption: 'Stomach',                fit: 'contain' },
  brain:            { src: 'images/brain.png',            caption: 'Brain & Nervous System', fit: 'contain' },
  skin:             { src: 'images/skin.png',             caption: 'Skin & Body Surface',    fit: 'contain' },
  heart:            { src: 'images/heart.png',            caption: 'Heart & Circulation',    fit: 'contain' },
  small_intestine:  { src: 'images/smallintestine.png',   caption: 'Small Intestine',        fit: 'contain' },
  large_intestine:  { src: 'images/largeIntestine.png',   caption: 'Large Intestine',        fit: 'contain' }
};

function getOrganVisualSrc(organ) {
  if (organ.image_url) return organ.image_url;
  const asset = ORGAN_VISUAL_ASSETS[organ.id];
  if (asset) return asset.src;
  return organ.image || null;
}

function renderOrganVisual() {
  const el = $('organ-visual');
  if (!el) return;
  const organ  = GS.currentOrgan;
  el.style.setProperty('--oc', organ.color || '#00b8ff');
  const healed = GS.organsHealed.includes(organ.id);
  const asset  = ORGAN_VISUAL_ASSETS[organ.id];
  const imgSrc = getOrganVisualSrc(organ);
  const fit    = asset?.fit || 'contain';
  const caption = asset?.caption || organ.name;

  const imgHtml = imgSrc
    ? `<div class="organ-visual-media">
        <img class="organ-visual-img organ-visual-img--${fit}" src="${imgSrc}" alt="${organ.name}"
             onerror="this.style.display='none';this.nextElementSibling?.classList.remove('hidden')"/>
        <div class="organ-visual-fallback hidden">${organ.icon}</div>
        <div class="organ-visual-caption">${caption}</div>
       </div>`
    : `<div class="organ-visual-fallback organ-visual-fallback--solo">${organ.icon}</div>`;

  el.innerHTML = `
    <div class="organ-svg-container ${healed ? 'healed-glow' : 'problem-pulse'}" style="--oc:${organ.color}">
      ${imgHtml}
    </div>
    <div class="organ-label organ-label--title">${organ.icon} ${organ.name}</div>
    <div class="organ-label organ-label--disease">${organ.disease}</div>`;
}

function renderStatusPanel() {
  const organ = GS.currentOrgan;
  const pd = $('organ-problem-desc');
  if (pd) pd.textContent = organ.description;
  const tl = $('task-checklist');
  if (tl) {
    const labels = ['Identify the disease','Choose the right food','Why this food?','How to prevent?','Conceptual question'];
    tl.innerHTML = labels.map((lbl,i) => `
      <li class="task-item ${i < GS.currentStep ? 'done' : i === GS.currentStep ? 'active' : ''}">
        <span class="task-check">${i < GS.currentStep ? '✓' : i === GS.currentStep ? '▶' : '○'}</span>${lbl}
      </li>`).join('');
  }
  const ni = $('nutrient-info-box');
  if (ni) ni.innerHTML = `<div class="nutrient-chip">🧬 Key Nutrient: <strong>${organ.nutrient}</strong></div>`;
}

function renderStepTabs() {
  const el = $('step-tabs');
  if (!el) return;
  const labels = ['1.Identify','2.Food','3.Why?','4.Prevent','5.Concept'];
  el.innerHTML = labels.map((l,i) =>
    `<div class="step-tab ${i === GS.currentStep ? 'active' : ''} ${i < GS.currentStep ? 'done' : ''}">
      ${i < GS.currentStep ? '✓ ' : ''}${l}
    </div>`).join('');
}

function renderOrganFooter() {
  const el = $('organ-footer');
  if (!el || !GAME_DATA) return;
  el.innerHTML = GAME_DATA.organs.map(o => {
    const healed  = GS.organsHealed.includes(o.id);
    const current = GS.currentOrgan?.id === o.id;
    return `<div class="footer-organ ${healed?'f-healed':''} ${current?'f-current':''}" title="${o.name}">
      <span class="f-icon">${o.icon}</span>${healed ? '<span class="f-check">✓</span>' : ''}
      <span class="f-name">${o.name}</span>
    </div>`;
  }).join('');
}

// ─── Question Rendering ───────────────────────────────────────
let selOpt = -1, selFoods = [], nextStepLocked = false;
let presentedStep = null;

function isOptionShuffleEnabled() {
  return (GS.currentLevel === 2 || GS.currentLevel === 3)
    && typeof GAME_FEATURES !== 'undefined'
    && GAME_FEATURES.shuffleOptions === true;
}

function shuffleIndices(length) {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function cloneStepOption(opt) {
  return typeof opt === 'object' && opt !== null
    ? JSON.parse(JSON.stringify(opt))
    : opt;
}

/** Build a display copy of a step with shuffled options; source data files stay unchanged. */
function buildPresentedStep(sourceStep) {
  if (!sourceStep?.options?.length || !isOptionShuffleEnabled()) {
    presentedStep = sourceStep;
    return sourceStep;
  }
  const order = shuffleIndices(sourceStep.options.length);
  const options = order.map(i => cloneStepOption(sourceStep.options[i]));
  let correct = sourceStep.correct;
  if (typeof correct === 'number') {
    correct = order.indexOf(sourceStep.correct);
  }
  presentedStep = { ...sourceStep, options, correct };
  return presentedStep;
}

function refreshPresentedStep() {
  const source = GS.currentOrgan?.steps?.[GS.currentStep];
  if (!source) {
    presentedStep = null;
    return null;
  }
  return buildPresentedStep(source);
}

function getPresentedStep() {
  return presentedStep || GS.currentOrgan?.steps?.[GS.currentStep] || null;
}

function buildLevel3ScenarioHtml(organ) {
  if (!isLevel3Advanced() || !organ?.level3Scenario) return '';
  const sc = organ.level3Scenario;
  const symHtml = (organ.symptoms || []).slice(0, 3)
    .map(s => `<li>${s}</li>`).join('');
  return `
    <div class="level3-scenario-card" id="level3-scenario-card">
      <div class="l3-scenario-label">🔬 Clinical Scenario — ${organ.name} only</div>
      <p class="l3-scenario-text">${sc.text}</p>
      ${symHtml ? `<ul class="l3-organ-symptoms">${symHtml}</ul>` : ''}
      <p class="l3-hint">💡 Hint: ${sc.hint}</p>
    </div>`;
}

function renderCurrentStep() {
  const organ = GS.currentOrgan;
  const step  = refreshPresentedStep();
  const el    = $('question-area');
  if (!el || !step) return;
  selOpt = -1; selFoods = []; nextStepLocked = false;
  const scenarioHtml = buildLevel3ScenarioHtml(organ);

  const actionsHtml = `
      <div class="question-actions" id="question-actions">
        <button class="submit-btn" id="submit-btn" onclick="${step.type === 'food' ? 'submitFood()' : 'submitOpt()'}" disabled>Submit Answer</button>
        <div class="answer-feedback-slot">
          <div class="answer-feedback" id="answer-feedback" aria-live="polite"></div>
        </div>
        <div class="next-btn-slot" id="next-btn-slot"></div>
      </div>`;

  const bodyStart = `<div class="question-body">`;
  const bodyEnd = `</div>`;

  if (step.type === 'food') {
    el.className = 'question-stack';
    el.innerHTML = `${bodyStart}${scenarioHtml}
      <div class="question-text">${step.question}</div>
      <div class="food-grid">
        ${step.options.map((f,i) => `
          <div class="food-card" onclick="clickFood(this,${i})">
            <div class="food-emoji">
              ${f.image ? `<img src="${f.image}" alt="${f.name}" data-fallback="${f.emoji}" onerror="this.outerHTML=this.dataset.fallback">` : f.emoji}
            </div>
            <div class="food-name">${f.name}</div>
          </div>`).join('')}
      </div>${bodyEnd}
      ${actionsHtml}`;
  } else {
    el.className = 'question-stack';
    el.innerHTML = `${bodyStart}${scenarioHtml}
      <div class="question-text">${step.question}</div>
      <div class="options-list">
        ${step.options.map((opt,i) => `
          <div class="option-item" onclick="clickOpt(this,${i})">
            <span class="option-letter">${String.fromCharCode(65+i)}</span>
            <span class="option-text">${opt}</span>
          </div>`).join('')}
      </div>${bodyEnd}
      ${actionsHtml}`;
  }
}

function clickOpt(el, idx) {
  $$('.option-item').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected'); selOpt = idx;
  const btn = $('submit-btn'); if (btn) btn.disabled = false;
}

function clickFood(el, idx) {
  el.classList.toggle('selected');
  if (el.classList.contains('selected')) { if (!selFoods.includes(idx)) selFoods.push(idx); }
  else { selFoods = selFoods.filter(i => i !== idx); }
  const btn = $('submit-btn'); if (btn) btn.disabled = selFoods.length === 0;
}

// ─── Points & Answers ─────────────────────────────────────────
const DEDUCT = GAME_CONFIG.scoring.investigation.wrongPenalty;

function recordAnswer(correct) {
  const organ = GS.currentOrgan;
  const step  = getPresentedStep();
  if (!GS.organStats[organ.id]) GS.organStats[organ.id] = { correct: 0, wrong: 0 };
  if (correct) {
    GS.totalCorrect++;
    GS.organStats[organ.id].correct++;
    adjustLevelRunStreak(true);
  } else {
    GS.totalWrong++; GS.organStats[organ.id].wrong++;
    const alreadyLogged = GS.wrongTopics.some(t => t.organId === organ.id && t.stepIndex === GS.currentStep);
    if (!alreadyLogged) GS.wrongTopics.push({
      organId: organ.id, organName: organ.name, organIcon: organ.icon,
      stepIndex: GS.currentStep, stepType: step.type, question: step.question,
      levelId: GS.currentLevel
    });
    GS.score = Math.max(0, GS.score - DEDUCT);
    adjustLevelRunStreak(false);
    syncAllScores();
    syncLevelRunStatsUI();
    popup(`−${DEDUCT}`, true);
  }
}

function getCorrectFoodIndices(step) {
  return step.options.reduce((acc, opt, i) => (opt.correct ? acc.concat(i) : acc), []);
}

function isFoodSelectionCorrect(step, selected) {
  const correct = getCorrectFoodIndices(step);
  if (selected.length !== correct.length) return false;
  return correct.every(i => selected.includes(i));
}

function submitOpt() {
  if (selOpt === -1) return;
  const step = getPresentedStep();
  if (!step) return;
  const ok   = selOpt === step.correct;
  const clicked = selOpt;
  $$('.option-item').forEach((el, i) => {
    if (!ok && i === clicked) el.classList.add('wrong');
    else if (ok && i === clicked) el.classList.add('correct');
    el.style.pointerEvents = 'none';
  });
  const btn = $('submit-btn'); if (btn) btn.disabled = true;
  showFeedback(ok, step.explanation, false);
  if (ok) {
    recordAnswer(true);
    let pts = GAME_CONFIG.scoring.investigation.pointsCorrect;
    if (GS.stepFirstAttempt) pts += GAME_CONFIG.scoring.investigation.firstTryBonus;
    addScore(pts); showNextButton();
  } else {
    recordAnswer(false); GS.stepFirstAttempt = false;
    setTimeout(() => {
      $$('.option-item').forEach(e => { e.classList.remove('correct', 'wrong'); e.style.pointerEvents = ''; });
      selOpt = -1;
      if (btn) btn.disabled = true;
      clearFeedback();
    }, GAME_CONFIG.timing.answerFeedbackResetMs);
  }
}

function submitFood() {
  if (selFoods.length === 0) return;
  const step  = getPresentedStep();
  if (!step) return;
  const ok    = isFoodSelectionCorrect(step, selFoods);
  const picked = [...selFoods];
  $$('.food-card').forEach((el, i) => {
    if (ok && picked.includes(i) && step.options[i].correct) el.classList.add('correct-food');
    else if (!ok && picked.includes(i) && !step.options[i].correct) el.classList.add('wrong-food');
    el.style.pointerEvents = 'none';
  });
  const btn = $('submit-btn'); if (btn) btn.disabled = true;
  showFeedback(ok, step.explanation, true);
  if (ok) {
    recordAnswer(true);
    let pts = GAME_CONFIG.scoring.investigation.pointsCorrect;
    if (GS.stepFirstAttempt) pts += GAME_CONFIG.scoring.investigation.firstTryBonus;
    addScore(pts); showNextButton();
  } else {
    recordAnswer(false); GS.stepFirstAttempt = false;
    setTimeout(() => {
      $$('.food-card').forEach(e => { e.classList.remove('correct-food', 'wrong-food', 'selected'); e.style.pointerEvents = ''; });
      selFoods = [];
      if (btn) btn.disabled = true;
      clearFeedback();
    }, GAME_CONFIG.timing.answerFeedbackResetMs);
  }
}

function showNextButton() {
  const slot = $('next-btn-slot');
  slot?.querySelector('#next-btn')?.remove();
  const isLast = GS.currentStep >= GS.currentOrgan.steps.length - 1;
  const btn = document.createElement('button');
  btn.id = 'next-btn'; btn.className = 'next-btn';
  btn.textContent = isLast ? '🏥 Heal Organ →' : 'Next Question →';
  btn.onclick = () => { if (nextStepLocked) return; nextStepLocked = true; btn.disabled = true; nextStep(); };
  if (slot) slot.appendChild(btn);
}

function clearFeedback() {
  const fb = $('answer-feedback');
  if (!fb) return;
  fb.className = 'answer-feedback';
  fb.innerHTML = '';
  $('question-actions')?.classList.remove('has-feedback');
}

function showFeedback(ok, explanation, multiSelect = false) {
  const fb = $('answer-feedback'); if (!fb) return;
  fb.className = `answer-feedback is-visible ${ok ? 'correct-fb' : 'wrong-fb'}`;
  if (ok) {
    fb.innerHTML = `
      <span class="fb-icon">✅</span>
      <span class="fb-text"><strong>Correct!</strong> ${explanation}</span>`;
  } else {
    const retryHint = multiSelect
      ? 'Try again — select all correct options (and no incorrect ones), then submit again.'
      : 'Try again — select the correct answer and submit again.';
    fb.innerHTML = `
      <span class="fb-icon">❌</span>
      <span class="fb-text"><strong>Wrong Answer</strong>
      <span style="color:var(--red);font-size:.8rem"> −${DEDUCT} pts</span><br>
      ${retryHint}</span>`;
  }
  $('question-actions')?.classList.add('has-feedback');
}

function nextStep() {
  GS.currentStep++; selOpt = -1; selFoods = []; nextStepLocked = false;
  presentedStep = null;
  GS.stepFirstAttempt = true;
  if (GS.currentStep >= GS.currentOrgan.steps.length) healOrgan();
  else renderGameScreen();
}

// ─── Organ Healing ────────────────────────────────────────────
function getOrganFunFact(organ) {
  return organ.hoverInfo?.funFact || '';
}

function healOrgan() {
  const organ = GS.currentOrgan;
  const gain = getHealthGainPerOrgan();
  GS.organsHealed.push(organ.id);
  recalcPatientHealth();
  addScore(GAME_CONFIG.scoring.investigation.organHealBonus);
  syncLevelRunStatsUI();
  apiPost('/score/save', {
    session_id: GS.sessionId,
    organ: organ.id,
    score: getOverallScore()
  });
  saveGameState({ completed: false });
  showHealedScreen(organ);
}

function showHealedScreen(organ) {
  showScreen('healed');
  const title  = $('healed-title');
  const msg    = $('healed-message');
  const icon   = $('healed-organ-icon');
  const score  = $('healed-score');
  const fact   = $('healed-fact-text');
  const health = $('healed-health-update');
  if (title)  title.textContent  = `${organ.icon} ${organ.name} Healed!`;
  if (msg)    msg.textContent    = `Great job! You fixed the ${organ.name} problem!`;
  if (icon)   icon.textContent   = organ.icon;
  if (score)  score.textContent  = `+${GAME_CONFIG.scoring.investigation.organHealBonus} points`;
  if (fact)   fact.textContent   = getOrganFunFact(organ);
  const gain = getHealthGainPerOrgan();
  if (health) health.textContent = `Patient health: ${GS.patientHealth}% (+${gain}%)`;
  confetti();
}

function continueAfterHeal() {
  if (GS.currentLevel === 1) {
    showPatientScreen();
    return;
  }
  const remaining = GAME_DATA.organs.filter(o => !GS.organsHealed.includes(o.id));
  if (remaining.length === 0) {
    if (GS.currentLevel === 2) showLevel2Complete();
    else if (GS.currentLevel === 3) finishLevel3();
  } else {
    startAutoOrganQueue();
  }
}

// ─── Game Complete ────────────────────────────────────────────
function gameComplete(accuracyPct) {
  if (GS.level3Complete && !isLevelReplay()) GS.level3Score = getLevelRunScore();
  showScreen('complete');
  saveGameState({ completed: true });
  syncAllScores();
  syncLevelRunStatsUI();
  syncSessionScores();
  renderCompleteScreen(accuracyPct);
  confetti();
}

function gradeFromAccuracy(acc) {
  if (acc >= 90) return 'A+';
  if (acc >= 75) return 'A';
  if (acc >= 60) return 'B+';
  if (acc >= 45) return 'B';
  return 'C';
}

function renderCompleteScreen(accuracyPct) {
  const un = $('complete-username');  if (un) un.textContent = GS.username;
  const combined = getOverallScore();
  const fs = $('final-score-display'); if (fs) fs.textContent = combined;
  const l1 = $('l1-final-display'); if (l1) l1.textContent = GS.level1Score || 0;
  const l2 = $('l2-final-display'); if (l2) l2.textContent = GS.level2Score || 0;
  const l3 = $('l3-final-display'); if (l3) l3.textContent = GS.level3Score || 0;
  const oh = $('organs-healed-count'); if (oh) oh.textContent = GS.organsHealed.length;
  const tc = $('total-correct-display'); if (tc) tc.textContent = GS.totalCorrect;
  const tw = $('total-wrong-display');   if (tw) tw.textContent = GS.totalWrong;
  const total = GS.totalCorrect + GS.totalWrong;
  const acc   = accuracyPct != null ? accuracyPct : (total > 0 ? Math.round((GS.totalCorrect/total)*100) : 0);
  const accEl = $('final-acc-display'); if (accEl) accEl.textContent = acc + '%';
  const gr    = $('grade-display');
  if (gr) gr.textContent = gradeFromAccuracy(acc);
  const title = $('complete-main-title');
  if (title) title.textContent = '🏆 All Levels Complete!';
  const sub = document.querySelector('.complete-sub');
  if (sub) {
    sub.innerHTML = `Outstanding work, <strong id="complete-username">${GS.username}</strong>! You completed all three levels. Grade: <strong>${gradeFromAccuracy(acc)}</strong> (${acc}% accuracy on Level 3).`;
  }
  const os = $('organs-summary');
  if (os && typeof ORGANS_BY_ID !== 'undefined') {
    os.innerHTML = ALL_ORGAN_IDS.map(id => {
      const o = ORGANS_BY_ID[id];
      return `<div class="organ-summary-chip">${o.icon} ${o.name} — ${o.disease} ✓</div>`;
    }).join('');
  }
  renderLevelRevision('final');
}

const revisionSessions = {};

function revisionKey(prefix) {
  return prefix && prefix !== 'final' ? prefix : 'final';
}

function revisionTopicsElId(prefix) {
  return revisionKey(prefix) === 'final' ? 'revision-topics-box' : `${prefix}-revision-topics-box`;
}

function revisionQuizElId(prefix) {
  return revisionKey(prefix) === 'final' ? 'revision-quiz' : `${prefix}-revision-quiz`;
}

function revisionBtnElId(prefix) {
  return revisionKey(prefix) === 'final' ? 'check-revision-btn' : `${prefix}-check-revision-btn`;
}

function revOptId(prefix, qi, oi) {
  return `rev-opt-${revisionKey(prefix)}-${qi}-${oi}`;
}

function revFbId(prefix, qi) {
  return `rev-fb-${revisionKey(prefix)}-${qi}`;
}

function getRevisionSession(prefix) {
  const key = revisionKey(prefix);
  if (!revisionSessions[key]) revisionSessions[key] = { checked: false, answers: [] };
  return revisionSessions[key];
}

function renderLevelRevision(prefix) {
  renderRevisionTopics(prefix);
  renderRevisionQuiz(prefix);
}

function getRevisionStepForTopic(topic) {
  const level = topic.levelId || 3;
  const bank = level === 3 ? (typeof ORGANS_LEVEL3 !== 'undefined' ? ORGANS_LEVEL3 : null)
    : (typeof ORGANS_LEVEL2 !== 'undefined' ? ORGANS_LEVEL2 : null);
  const steps = bank?.[topic.organId]?.steps;
  if (!steps || topic.stepIndex == null) return null;
  const step = steps[topic.stepIndex];
  if (!step) return null;
  return JSON.parse(JSON.stringify(step));
}

function getRevisionQuestions() {
  return GS.wrongTopics.map(topic => {
    const step = getRevisionStepForTopic(topic);
    return step ? { topic, step } : null;
  }).filter(Boolean);
}

function renderRevisionQuiz(prefix = 'final') {
  const el = $(revisionQuizElId(prefix));
  const btn = $(revisionBtnElId(prefix));
  if (!el) return;

  const session = getRevisionSession(prefix);
  session.checked = false;
  const questions = getRevisionQuestions();
  session.answers = questions.map(q => (q.step.type === 'food' ? [] : -1));

  if (!questions.length) {
    el.innerHTML = `<p class="revision-empty">🌟 You answered everything correctly — no revision quiz needed!</p>`;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Check My Answers ✓';
      btn.style.opacity = '0.45';
      btn.style.cursor = 'not-allowed';
    }
    return;
  }

  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Check My Answers ✓';
    btn.style.opacity = '';
    btn.style.cursor = '';
  }

  const p = revisionKey(prefix);
  el.innerHTML = questions.map((q, qi) => {
    const { topic, step } = q;
    const organLabel = `${topic.organIcon} ${topic.organName}`;
    const hint = step.type === 'food'
      ? '<div class="revision-hint">Select all correct foods (if more than one).</div>'
      : '';
    const optionsHtml = step.type === 'food'
      ? step.options.map((opt, oi) => `
          <div class="revision-option" id="${revOptId(prefix, qi, oi)}"
            onclick="pickRevisionFood('${p}',${qi},${oi},this)">${opt.name}</div>`).join('')
      : step.options.map((opt, oi) => `
          <div class="revision-option" id="${revOptId(prefix, qi, oi)}"
            onclick="pickRevisionOpt('${p}',${qi},${oi},this)">${opt}</div>`).join('');

    return `<div class="revision-card" data-rev-qi="${qi}">
      <div class="revision-organ">${organLabel}</div>
      <div class="revision-question">${step.question}</div>
      ${hint}
      <div class="revision-options">${optionsHtml}</div>
      <div class="revision-feedback" id="${revFbId(prefix, qi)}" aria-live="polite"></div>
    </div>`;
  }).join('');
}

function pickRevisionOpt(prefix, qi, oi, el) {
  const session = getRevisionSession(prefix);
  if (session.checked) return;
  session.answers[qi] = oi;
  const card = el.closest('.revision-card');
  card?.querySelectorAll('.revision-option').forEach(o => o.classList.remove('rev-selected'));
  el.classList.add('rev-selected');
}

function pickRevisionFood(prefix, qi, oi, el) {
  const session = getRevisionSession(prefix);
  if (session.checked) return;
  el.classList.toggle('rev-selected');
  const picked = session.answers[qi] || [];
  if (el.classList.contains('rev-selected')) {
    if (!picked.includes(oi)) picked.push(oi);
  } else {
    session.answers[qi] = picked.filter(i => i !== oi);
    return;
  }
  session.answers[qi] = picked;
}

function revisionAllAnswered(questions, answers) {
  return questions.every((q, qi) => {
    if (q.step.type === 'food') return (answers[qi] || []).length > 0;
    return answers[qi] !== -1;
  });
}

function checkRevision(prefix = 'final') {
  const session = getRevisionSession(prefix);
  const questions = getRevisionQuestions();
  if (!questions.length || session.checked) return;

  if (!revisionAllAnswered(questions, session.answers)) {
    showToast('Please answer all revision questions before checking.', 'error');
    return;
  }

  session.checked = true;
  let correct = 0;

  questions.forEach((q, qi) => {
    const { step } = q;
    const fb = $(revFbId(prefix, qi));
    let ok = false;

    if (step.type === 'food') {
      ok = isFoodSelectionCorrect(step, session.answers[qi] || []);
      step.options.forEach((opt, oi) => {
        const el = $(revOptId(prefix, qi, oi));
        if (!el) return;
        const picked = (session.answers[qi] || []).includes(oi);
        el.classList.remove('rev-selected');
        if (opt.correct) el.classList.add('rev-correct');
        else if (picked) el.classList.add('rev-wrong');
        el.style.pointerEvents = 'none';
      });
    } else {
      const sel = session.answers[qi];
      ok = sel === step.correct;
      step.options.forEach((_, oi) => {
        const el = $(revOptId(prefix, qi, oi));
        if (!el) return;
        el.classList.remove('rev-selected');
        if (oi === step.correct) el.classList.add('rev-correct');
        else if (oi === sel) el.classList.add('rev-wrong');
        el.style.pointerEvents = 'none';
      });
    }

    if (ok) correct++;
    if (fb) {
      fb.className = `revision-feedback ${ok ? 'revision-feedback--ok' : 'revision-feedback--miss'}`;
      fb.innerHTML = ok
        ? `✅ Correct! ${step.explanation || ''}`
        : `❌ Review: ${step.explanation || 'See the highlighted correct answer(s) above.'}`;
    }
  });

  const btn = $(revisionBtnElId(prefix));
  if (btn) {
    btn.disabled = true;
    btn.textContent = `Revision Score: ${correct} / ${questions.length}`;
    btn.style.opacity = '0.85';
  }
  showToast(
    correct === questions.length
      ? `Perfect revision — ${correct}/${questions.length}!`
      : `Revision: ${correct}/${questions.length} correct. Review the explanations below.`,
    correct === questions.length ? 'success' : 'info'
  );
}

function renderRevisionTopics(prefix = 'final') {
  const el = $(revisionTopicsElId(prefix));
  if (!el) return;
  const stepLabels = ['Disease Identification','Food Selection','Why This Food?','Prevention Method','Conceptual Biology'];
  if (!GS.wrongTopics.length) {
    el.innerHTML = `<div class="rev-topic-empty">🌟 Perfect! No topics need revision.</div>`;
    return;
  }
  el.innerHTML = GS.wrongTopics.map(t => `
    <div class="rev-topic-card">
      <span class="rev-topic-icon">${t.organIcon}</span>
      <div class="rev-topic-info">
        <div class="rev-topic-organ">${t.organName} — <span class="rev-topic-type">${stepLabels[t.stepIndex] || ''}</span></div>
        <div class="rev-topic-q">${t.question}</div>
      </div>
    </div>`).join('');
}

// ─── Score & Health ───────────────────────────────────────────
// UPDATED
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

// ─── Navigation ───────────────────────────────────────────────
function backToMenu()    { initMenu(); }
function backToPatient() {
  if (GS.currentLevel >= 2) startAutoOrganQueue();
  else showPatientScreen();
}
function showHowToPlay() { showScreen('howtoplay'); }

async function showLeaderboard() {
  showScreen('leaderboard');
  const el = $('leaderboard-list');
  if (el) el.innerHTML = '<div class="lb-loading">Loading scores…</div>';
  const data = await apiGet('/leaderboard');
  if (!el) return;
  if (!data?.leaderboard?.length) {
    el.innerHTML = `<div class="lb-loading">No games yet — be the first! 🏆</div>`; return;
  }
  el.innerHTML = data.leaderboard.map((e,i) => {
    const pct = e.total_questions > 0 ? Math.round((e.correct_answers/e.total_questions)*100) : 0;
    const badge = e.completed
      ? `<span class="lb-badge-complete">🏆 Complete</span>`
      : `<span class="lb-badge-playing">⚡ Playing</span>`;
    return `
    <div class="lb-entry ${i===0?'lb-first':i===1?'lb-second':i===2?'lb-third':''}">
      <div class="lb-entry-top">
        <span class="lb-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1)}</span>
        <span class="lb-name">${e.username}</span>
        ${badge}
        <span class="lb-score">${e.total_score} pts</span>
        <span class="lb-organs">${e.organs_healed}/10 🫀</span>
      </div>
      <div class="lb-entry-stats">
        <span class="lb-stat lb-stat-correct">✅ ${e.correct_answers||0} correct</span>
        <span class="lb-stat lb-stat-wrong">❌ ${e.wrong_answers||0} wrong</span>
        <span class="lb-stat lb-stat-acc">${pct}% accuracy</span>
        <span class="lb-stat" style="color:#f39c12">L1: ${e.level1_score||0}</span>
        <span class="lb-stat" style="color:#3498db">L2: ${e.level2_score||0}</span>
        <span class="lb-stat" style="color:#9b59b6">L3: ${e.level3_score||0}</span>
      </div>
    </div>`;
  }).join('');
}

// ─── Toast ────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className  = `toast toast-${type}`; el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('show'), 10);
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, GAME_CONFIG.timing.toastDurationMs);
}

// ─── Confetti ─────────────────────────────────────────────────
function confetti() {
  const colors = ['#f39c12','#e74c3c','#27ae60','#3498db','#9b59b6','#1abc9c','#ffd700'];
  for (let i = 0; i < 70; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.cssText = `left:${Math.random()*100}vw;background:${colors[i%colors.length]};
      animation-delay:${Math.random()*.8}s;animation-duration:${1.5+Math.random()*1.5}s;
      width:${5+Math.random()*8}px;height:${5+Math.random()*8}px;
      border-radius:${Math.random()>.5?'50%':'2px'};transform:rotate(${Math.random()*360}deg)`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
}

// ─── Username helpers ─────────────────────────────────────────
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
function setupUsernameInput() {
  const inp = $('player-name'); if (!inp) return;
  inp.placeholder = 'e.g. cool_player99'; inp.maxLength = 30;
  let debounceTimer = null;
  inp.addEventListener('keypress', e => { if (e.key==='Enter') startGame(); });
  inp.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const val = inp.value.trim();
    if (!val) { hideNameError(); return; }
    const clientErr = getClientUsernameError(val);
    if (clientErr) { showNameError(clientErr); return; }
    debounceTimer = setTimeout(async () => {
      const res = await apiPost('/username/check', { username: val });
      if (!res) return;
      if (res.error) showNameError(res.error);
      else if (res.exists) showNameSuccess(`"${val}" exists — you can resume your game.`);
      else showNameSuccess(`"${val}" is available!`);
    }, 400);
  });
}

// ─── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => { restoreSessionOnLoad(); });

window.addEventListener('beforeunload', () => {
  persistLocalSession();
  if (!GS.sessionId) return;
  try {
    const payload = JSON.stringify({
      session_id: GS.sessionId,
      gameState: buildGameState()
    });
    navigator.sendBeacon?.(
      `${window.API_BASE}/api/progress/save`,
      new Blob([payload], { type: 'application/json' })
    );
  } catch { /* ignore */ }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persistLocalSession();
});

function restartGame() {
  clearLocalSession();
  GS.score=0; GS.patientHealth=0; GS.organsHealed=[]; GS.currentOrgan=null;
  GS.currentStep=0; GS.stepFirstAttempt=true; GS.totalCorrect=0;
  GS.totalWrong=0; GS.wrongTopics=[]; GS.organStats={}; GS.sessionId=null;
  GS.userId=null;
  GS.priorSessionId=null;
  GS.level1Score=0; GS.level2Score=0; GS.level3Score=0;
  GS.level1Complete=false; GS.level2Complete=false; GS.level3Complete=false;
  GS.level1Streak=0; GS.level2Streak=0; GS.level3Streak=0;
  GS.level1MaxStreak=0; GS.level2MaxStreak=0; GS.level3MaxStreak=0;
  GS.level1Identified=[]; GS.level1CorrectCount=0;
  GS.level1TargetOrgan=null;
  GS.level1AwaitingNext=false;
  GS.level1LastAnswerCorrect=false;
  GS.level1LastSymptomText=null;
  GS.level1UsedSymptoms={};
  GS.level1RunScore=0;
  GS.level1AttemptCount=0;
  GAME_DATA = null;
  initMenu();
}