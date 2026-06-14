// BODY QUEST — screens/level-select.js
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
  GS.level1Score = 0; GS.level2Score = 0; GS.level3Score = 0; GS.level4Score = 0;
  GS.level1Complete = false; GS.level2Complete = false; GS.level3Complete = false; GS.level4Complete = false;
  GS.level1Streak = 0; GS.level2Streak = 0; GS.level3Streak = 0; GS.level4Streak = 0;
  GS.level1MaxStreak = 0; GS.level2MaxStreak = 0; GS.level3MaxStreak = 0; GS.level4MaxStreak = 0;
  GS.level1Identified = []; GS.level1TargetOrgan = null;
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

function startLevelAfterComplete(levelId) {
  selectLevel(levelId);
}

function renderLevelInfoBadges(lv, { completed }) {
  if (!completed) return '';
  const reward = formatLevelReward(lv);
  let scoreChip = '';
  if (reward) {
    const display = `Score ${reward.value}`;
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
