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
  priorSessionId:   null,       // incomplete session from previous login
  currentOrgan:     null,
  currentStep:      0,
  score:            0,
  patientHealth:    40,
  organsHealed:     [],
  stepFirstAttempt: true,
  totalCorrect:     0,
  totalWrong:       0,
  wrongTopics:      [],
  organStats:       {}
};

// ─── GAME_DATA loaded from DB at runtime ──────────────────────
// Replaces organs.js — shape is identical so all existing
// render functions work without changes.
let GAME_DATA = null;

// ─── Helpers ──────────────────────────────────────────────────
const $  = id  => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const showScreen = name => {
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.querySelector(`.screen[data-screen="${name}"]`)?.classList.add('active');
  GS.screen = name;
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
//  LOAD GAME DATA FROM DB
// ═══════════════════════════════════════════════════════════════
async function loadGameData(level = 1) {
  const res = await apiGet(`/gamedata?level=${level}`);
  if (!res || res.error) {
    showToast('Could not load game data. Check your connection.', 'error');
    return false;
  }
  // Shape matches the old GAME_DATA exactly
  GAME_DATA = {
    patient: res.patient,
    organs:  res.organs,
    quiz:    res.quiz,
    level:   res.level,
  };
  GS.currentLevel = level;
  return true;
}

// ─── MENU ─────────────────────────────────────────────────────
function initMenu() {
  GS.currentOrgan     = null;
  GS.currentStep      = 0;
  GS.stepFirstAttempt = true;
  showScreen('menu');
  spawnParticles();
  setupUsernameInput();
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

  // Reset state
  GS.username = name; GS.score = 0; GS.patientHealth = 40;
  GS.organsHealed = []; GS.currentOrgan = null; GS.currentStep = 0;
  GS.stepFirstAttempt = true; GS.totalCorrect = 0; GS.totalWrong = 0;
  GS.wrongTopics = []; GS.organStats = {};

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

  // Always go to level select — resume option shown on the level card
  await goToLevelSelect();
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL SELECT SCREEN
// ═══════════════════════════════════════════════════════════════
async function goToLevelSelect() {
  showScreen('level-select');
  const container = $('level-cards');
  if (container) container.innerHTML = '<div style="color:#aaa;padding:20px">Loading levels…</div>';

  const res = await apiGet(`/levels/${GS.userId}`);
  if (!res?.levels?.length) {
    if (container) container.innerHTML = '<div style="color:#aaa">No levels found.</div>';
    return;
  }

  // Find which level the prior incomplete session belongs to
  // We do this by checking progress for the prior session
  let resumeLevelId = null;
  if (GS.priorSessionId) {
    const prog = await apiGet(`/progress/${GS.priorSessionId}`);
    resumeLevelId = prog?.progress?.currentLevel || 1;
  }

  if (!container) return;
  container.innerHTML = res.levels.map(lv => {
    const locked    = lv.status === 'locked';
    const completed = lv.status === 'completed';
    const hasResume = !locked && !completed && resumeLevelId === lv.id && GS.priorSessionId;

    // Status badge
    const badge = completed
      ? `<span style="color:#27ae60;font-size:.8rem">✅ Completed${lv.quiz_score ? ' · Quiz: ' + lv.quiz_score + '%' : ''}</span>`
      : locked
        ? `<span style="color:#666;font-size:.8rem">🔒 Complete previous level to unlock</span>`
        : hasResume
          ? `<span style="color:#f39c12;font-size:.8rem">⚡ In progress — resume or restart</span>`
          : `<span style="color:#3498db;font-size:.8rem">▶ Ready to play</span>`;

    // Action buttons
    let actions = '';
    if (!locked) {
      if (hasResume) {
        actions = `
          <div style="display:flex;gap:10px;margin-top:14px">
            <button onclick="resumeGame('${GS.priorSessionId}')"
              style="flex:1;padding:10px;border-radius:8px;border:none;
                     background:linear-gradient(135deg,#27ae60,#1e8449);
                     color:#fff;cursor:pointer;font-weight:600;font-size:.9rem">
              ▶ Resume
            </button>
            <button onclick="confirmRestart(${lv.id})"
              style="flex:1;padding:10px;border-radius:8px;
                     border:1px solid #555;background:transparent;
                     color:#aaa;cursor:pointer;font-size:.9rem">
              🔄 Restart
            </button>
          </div>`;
      } else if (!completed) {
        actions = `
          <div style="margin-top:14px">
            <button onclick="selectLevel(${lv.id})"
              style="width:100%;padding:10px;border-radius:8px;border:none;
                     background:linear-gradient(135deg,#3498db,#2980b9);
                     color:#fff;cursor:pointer;font-weight:600;font-size:.9rem">
              ▶ Play Level ${lv.sort_order}
            </button>
          </div>`;
      } else {
        actions = `
          <div style="display:flex;gap:10px;margin-top:14px">
            <button onclick="selectLevel(${lv.id})"
              style="flex:1;padding:10px;border-radius:8px;border:none;
                     background:linear-gradient(135deg,#27ae60,#1e8449);
                     color:#fff;cursor:pointer;font-size:.9rem">
              🔁 Play Again
            </button>
          </div>`;
      }
    }

    return `
    <div style="border:1px solid ${completed?'#27ae60':locked?'#333':'#2a4a6b'};
                border-radius:14px;padding:20px;margin-bottom:14px;
                background:${completed?'rgba(39,174,96,.06)':locked?'rgba(255,255,255,.01)':'rgba(52,152,219,.05)'};
                opacity:${locked?'.5':'1'}">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-size:2rem">${completed?'✅':locked?'🔒':'🎮'}</span>
        <div style="flex:1">
          <div style="font-weight:700;font-size:1rem;margin-bottom:3px">
            Level ${lv.sort_order}: ${lv.title}
          </div>
          <div style="color:#888;font-size:.83rem;margin-bottom:5px">${lv.description||''}</div>
          ${badge}
        </div>
      </div>
      ${actions}
    </div>`;
  }).join('');
}

async function selectLevel(levelId) {
  showToast('Loading level…', 'info');
  const ok = await loadGameData(levelId);
  if (!ok) return;

  // Reset game state for new level
  GS.score = 0; GS.patientHealth = 40; GS.organsHealed = [];
  GS.currentOrgan = null; GS.currentStep = 0; GS.stepFirstAttempt = true;
  GS.totalCorrect = 0; GS.totalWrong = 0; GS.wrongTopics = []; GS.organStats = {};

  showPatientScreen();
}

// ═══════════════════════════════════════════════════════════════
//  LEVEL QUIZ (shown after all 5 organs healed)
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
  const minScore  = GAME_DATA.level?.min_pass_score || 70;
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
    gameState: {
      score: GS.score, organsHealed: GS.organsHealed, completed: false,
      totalCorrect: GS.totalCorrect, totalWrong: GS.totalWrong,
      wrongTopics: GS.wrongTopics, organStats: GS.organStats,
      currentLevel: GS.currentLevel,
      level1Score: GS.level1Score || 0,
      level2Score: GS.level2Score || 0,
      level3Score: GS.level3Score || 0,
    }
  });
  }

  // Show result after short delay so user sees highlighted answers
  setTimeout(() => {
    showLevelQuizResult(passed, scorePct, minScore, unlockRes?.next_level_id);
  }, 1500);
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

// ─── RESUME ───────────────────────────────────────────────────
// showResumePrompt removed — resume/restart now shown on level cards in goToLevelSelect()

async function resumeGame(priorSessionId) {
  showToast('Loading your progress…', 'info');

  const res = await apiGet(`/progress/${priorSessionId}`);

  if (!res?.progress) {
    showToast('No saved progress found — starting fresh!', 'info');
    await goToLevelSelect();
    return;
  }

  const p = res.progress;
  GS.sessionId     = priorSessionId;
// UPDATED — add 3 lines
  GS.score         = p.score        || 0;
  GS.organsHealed  = p.organsHealed || [];
  GS.totalCorrect  = p.totalCorrect || 0;
  GS.totalWrong    = p.totalWrong   || 0;
  GS.wrongTopics   = p.wrongTopics  || [];
  GS.organStats    = p.organStats   || {};
  GS.level1Score   = p.level1Score  || 0;
  GS.level2Score   = p.level2Score  || 0;
  GS.level3Score   = p.level3Score  || 0;
  GS.patientHealth = 40 + (GS.organsHealed.length * 12);
  const savedLevel = p.currentLevel || 1;

  // Load the right level's game data before deciding where to go
  const ok = await loadGameData(savedLevel);
  if (!ok) { await goToLevelSelect(); return; }

  apiPost('/score/update', {
    session_id:      GS.sessionId,
    score:           GS.score,
    organs_healed:   GS.organsHealed.length,
    correct_answers: GS.totalCorrect,
    wrong_answers:   GS.totalWrong,
  });

  // ── Decide where to resume based on saved state ────────────
  const allOrgansHealed = GAME_DATA?.organs &&
    GS.organsHealed.length >= GAME_DATA.organs.length;

  if (p.completed) {
    // Level was fully completed (organs + quiz passed)
    // Just go to level select so they can pick next level
    showToast(`Level ${savedLevel} already completed! Pick your next challenge. 🏆`, 'success');
    await goToLevelSelect();

  } else if (allOrgansHealed) {
    // All organs healed but quiz not done yet — go straight to quiz
    showToast(`All organs healed! Complete the level quiz to unlock the next level. 🎓`, 'info');
    showLevelQuiz();

  } else {
    // Mid-level resume — go to patient screen as before
    showToast(`Resumed! ${GS.organsHealed.length}/5 organs healed, ${GS.score} pts restored. 💪`, 'success');
    showPatientScreen();
  }
}

function confirmRestart(levelId) {
  // Show a simple confirm — no overlay needed, just browser confirm
  const ok = confirm('Start fresh? Your progress on this level will be lost.');
  if (ok) selectLevel(levelId);
}

function freshStart() {
  // Kept for backwards compat — just goes to level select
  document.getElementById('resume-overlay')?.remove();
  goToLevelSelect();
}

// ─── PATIENT SCREEN ───────────────────────────────────────────
function showPatientScreen() {
  GS.currentOrgan = null; GS.currentStep = 0; GS.stepFirstAttempt = true;
  showScreen('patient');
  renderSymptoms();
  renderOrganSidebar();
  syncAllHealthBars();
  syncAllScores();
}

function renderSymptoms() {
  const el = $('symptom-list');
  if (!el || !GAME_DATA) return;
  el.innerHTML = GAME_DATA.patient.symptoms
    .map(s => `<li><span class="symptom-dot"></span>${s}</li>`).join('');
}

function renderOrganSidebar() {
  const el = $('organ-sidebar');
  if (!el || !GAME_DATA) return;
  el.innerHTML = GAME_DATA.organs.map(o => {
    const healed = GS.organsHealed.includes(o.id);
    return `
    <div class="ps-organ-card ${healed ? 'healed' : ''}"
         onclick="selectOrgan('${o.id}')"
         style="border-color:${healed ? 'var(--green)' : o.color}">
      <div class="ps-organ-icon"
           style="background:${healed ? 'rgba(46,213,115,.15)' : o.color + '22'};
                  border-color:${healed ? 'var(--green)' : o.color}">
        <span style="font-size:22px">${o.icon}</span>
      </div>
      <div class="ps-organ-info">
        <div class="ps-organ-name">${o.name.toUpperCase()}</div>
        <div class="ps-organ-disease" style="color:${healed ? 'var(--green)' : o.color}">
          ${healed ? '✓ Healed' : o.disease}
        </div>
      </div>
      <div class="ps-organ-arrow" style="color:${healed ? 'var(--green)' : o.color}">
        ${healed ? '✓' : '›'}
      </div>
    </div>`;
  }).join('');
  // UPDATED
if (cc) cc.textContent = `${GS.organsHealed.length} / ${GAME_DATA?.organs?.length || 5}`;
}

function selectOrgan(id) {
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
function showGameScreen() { showScreen('game'); renderGameScreen(); }

function renderGameScreen() {
  const organ = GS.currentOrgan;
  if (!organ) return;
  const ho = $('header-organ-name');
  if (ho) ho.textContent = `${organ.icon} ${organ.name.toUpperCase()} — ${organ.disease}`;
  syncAllHealthBars(); syncAllScores();
  renderPatientPanel(); renderOrganVisual();
  renderStatusPanel(); renderStepTabs();
  renderOrganFooter(); renderCurrentStep();
}

function renderPatientPanel() {
  const el = $('game-symptoms');
  if (el && GAME_DATA) el.innerHTML = GAME_DATA.patient.symptoms.slice(0,4)
    .map(s => `<li>${s}</li>`).join('');
  const hints = {
    blood:'Look for signs of anemia — fatigue and pale skin are key clues.',
    eyes:'Poor vision especially at night is a classic Vitamin A deficiency sign.',
    bones:'Bone pain and weakness — think about calcium and Vitamin D.',
    lungs:'Breathing difficulty — antioxidants protect lung tissue from damage.',
    stomach:'Indigestion and gut problems — fiber and hydration are the solution.'
  };
  const hint = $('game-hint-text');
  if (hint && GS.currentOrgan) hint.textContent = hints[GS.currentOrgan.id] || 'Inspect this organ carefully.';
}

const ORGAN_SVGS = {
  blood: `<div style="text-align:center;width:100%;"><img src="images/blood_cells.png" alt="Red Blood Cells" style="width:100%;height:220px;border-radius:12px;object-fit:cover;border:3px solid #e74c3c;box-shadow:0 0 24px #e74c3c88;"/><div style="margin-top:8px;font-size:11px;color:#e74c3c;font-weight:bold;letter-spacing:1px;">Red Blood Cells</div></div>`,
  eyes:  `<div style="text-align:center;width:100%;"><img src="images/eye.png" alt="Eyes" style="width:100%;max-height:220px;border-radius:12px;object-fit:contain;border:3px solid #3498db;box-shadow:0 0 24px #3498db88;"/><div style="margin-top:8px;font-size:11px;color:#3498db;font-weight:bold;letter-spacing:1px;">Human Eye</div></div>`,
  bones: `<div style="text-align:center;width:100%;"><img src="images/bones.png" alt="Bones" style="width:100%;height:300px;border-radius:12px;object-fit:cover;border:3px solid #f39c12;box-shadow:0 0 24px #f39c1288;"/><div style="margin-top:8px;font-size:11px;color:#f39c12;font-weight:bold;letter-spacing:1px;">Bone Structure</div></div>`,
  lungs: `<div style="text-align:center;width:100%;"><img src="images/lungs.png" alt="Lungs" style="width:100%;max-height:220px;border-radius:12px;object-fit:contain;border:3px solid #9b59b6;box-shadow:0 0 24px #9b59b688;"/><div style="margin-top:8px;font-size:11px;color:#9b59b6;font-weight:bold;letter-spacing:1px;">Lungs</div></div>`,
  stomach:`<div style="text-align:center;width:100%;"><img src="images/stomach.png" alt="Stomach" style="width:100%;max-height:220px;border-radius:12px;object-fit:contain;border:3px solid #1abc9c;box-shadow:0 0 24px #1abc9c88;"/><div style="margin-top:8px;font-size:11px;color:#1abc9c;font-weight:bold;letter-spacing:1px;">Stomach</div></div>`
};

function renderOrganVisual() {
  const el = $('organ-visual');
  if (!el) return;
  const organ  = GS.currentOrgan;
  const healed = GS.organsHealed.includes(organ.id);
  // Use image_url from DB if available, otherwise fall back to local SVG map
  const imgHtml = organ.image_url
    ? `<div style="text-align:center;width:100%;"><img src="${organ.image_url}" alt="${organ.name}" style="width:100%;max-height:240px;border-radius:12px;object-fit:contain;border:3px solid ${organ.color};box-shadow:0 0 24px ${organ.color}88;"/></div>`
    : (ORGAN_SVGS[organ.id] || `<div style="font-size:80px;text-align:center;padding:30px">${organ.icon}</div>`);
  el.innerHTML = `
    <div class="organ-svg-container ${healed ? 'healed-glow' : 'problem-pulse'}" style="--oc:${organ.color}">
      ${imgHtml}
    </div>
    <div class="organ-label" style="color:${organ.color}">${organ.icon} ${organ.name} — ${organ.disease}</div>`;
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
      <span>${o.icon}</span>${healed ? '<span class="f-check">✓</span>' : ''}
    </div>`;
  }).join('');
}

// ─── Question Rendering ───────────────────────────────────────
let selOpt = -1, selFoods = [], nextStepLocked = false;

function renderCurrentStep() {
  const organ = GS.currentOrgan;
  const step  = organ.steps[GS.currentStep];
  const el    = $('question-area');
  if (!el || !step) return;
  selOpt = -1; selFoods = []; nextStepLocked = false;

  if (step.type === 'food') {
    el.innerHTML = `
      <div class="question-text">${step.question}</div>
      <div class="food-grid">
        ${step.options.map((f,i) => `
          <div class="food-card" onclick="clickFood(this,${i})">
            <div class="food-emoji">
              ${f.image ? `<img src="${f.image}" alt="${f.name}" style="width:65px;height:65px;object-fit:contain;border-radius:8px;">` : f.emoji}
            </div>
            <div class="food-name">${f.name}</div>
          </div>`).join('')}
      </div>
      <button class="submit-btn" id="submit-btn" onclick="submitFood()" disabled>Submit Answer</button>
      <div class="answer-feedback hidden" id="answer-feedback"></div>`;
  } else {
    el.innerHTML = `
      <div class="question-text">${step.question}</div>
      <div class="options-list">
        ${step.options.map((opt,i) => `
          <div class="option-item" onclick="clickOpt(this,${i})">
            <span class="option-letter">${String.fromCharCode(65+i)}</span>
            <span>${opt}</span>
          </div>`).join('')}
      </div>
      <button class="submit-btn" id="submit-btn" onclick="submitOpt()" disabled>Submit Answer</button>
      <div class="answer-feedback hidden" id="answer-feedback"></div>`;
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
const DEDUCT = 30;

function recordAnswer(correct) {
  const organ = GS.currentOrgan;
  const step  = organ.steps[GS.currentStep];
  if (!GS.organStats[organ.id]) GS.organStats[organ.id] = { correct: 0, wrong: 0 };
  if (correct) { GS.totalCorrect++; GS.organStats[organ.id].correct++; }
  else {
    GS.totalWrong++; GS.organStats[organ.id].wrong++;
    const alreadyLogged = GS.wrongTopics.some(t => t.organId === organ.id && t.stepIndex === GS.currentStep);
    if (!alreadyLogged) GS.wrongTopics.push({
      organId: organ.id, organName: organ.name, organIcon: organ.icon,
      stepIndex: GS.currentStep, stepType: step.type, question: step.question
    });
    GS.score = Math.max(0, GS.score - DEDUCT);
    syncAllScores(); popup(`−${DEDUCT}`, true);
  }
}

function submitOpt() {
  if (selOpt === -1) return;
  const step = GS.currentOrgan.steps[GS.currentStep];
  const ok   = selOpt === step.correct;
  const clicked = selOpt;
  $$('.option-item').forEach((el,i) => {
    if (i === step.correct) el.classList.add('correct');
    else if (i === clicked && !ok) el.classList.add('wrong');
    el.style.pointerEvents = 'none';
  });
  const btn = $('submit-btn'); if (btn) btn.disabled = true;
  showFeedback(ok, step.explanation);
  if (ok) {
    recordAnswer(true);
    let pts = [2,3].includes(GS.currentStep) ? 150 : 100;
    if (GS.stepFirstAttempt) pts += 50;
    addScore(pts); showNextButton();
  } else {
    recordAnswer(false); GS.stepFirstAttempt = false;
    setTimeout(() => {
      $$('.option-item').forEach(e => { e.classList.remove('correct','wrong'); e.style.pointerEvents = ''; });
      selOpt = -1;
      if (btn) btn.disabled = true;
      const fb = $('answer-feedback'); if (fb) fb.className = 'answer-feedback hidden';
    }, 2200);
  }
}

function submitFood() {
  if (selFoods.length === 0) return;
  const step  = GS.currentOrgan.steps[GS.currentStep];
  const ok    = selFoods.includes(step.correct);
  const picked = [...selFoods];
  $$('.food-card').forEach((el,i) => {
    if (step.options[i].correct) el.classList.add('correct-food');
    else if (picked.includes(i) && !step.options[i].correct) el.classList.add('wrong-food');
    el.style.pointerEvents = 'none';
  });
  const btn = $('submit-btn'); if (btn) btn.disabled = true;
  showFeedback(ok, step.explanation);
  if (ok) {
    recordAnswer(true);
    let pts = 100; if (GS.stepFirstAttempt) pts += 50;
    addScore(pts); showNextButton();
  } else {
    recordAnswer(false); GS.stepFirstAttempt = false;
    setTimeout(() => {
      $$('.food-card').forEach(e => { e.classList.remove('correct-food','wrong-food','selected'); e.style.pointerEvents = ''; });
      selFoods = [];
      if (btn) btn.disabled = true;
      const fb = $('answer-feedback'); if (fb) fb.className = 'answer-feedback hidden';
    }, 2200);
  }
}

function showNextButton() {
  $('next-btn')?.remove();
  const isLast = GS.currentStep >= GS.currentOrgan.steps.length - 1;
  const btn = document.createElement('button');
  btn.id = 'next-btn'; btn.className = 'next-btn';
  btn.textContent = isLast ? '🏥 Heal Organ →' : 'Next Question →';
  btn.onclick = () => { if (nextStepLocked) return; nextStepLocked = true; btn.disabled = true; nextStep(); };
  const qa = $('question-area'); if (qa) qa.appendChild(btn);
}

function showFeedback(ok, explanation) {
  const fb = $('answer-feedback'); if (!fb) return;
  fb.className = `answer-feedback ${ok ? 'correct-fb' : 'wrong-fb'}`;
  fb.innerHTML = `
    <span class="fb-icon">${ok ? '✅' : '❌'}</span>
    <span><strong>${ok ? 'Correct!' : 'Not quite!'}</strong>
    ${!ok ? `<span style="color:var(--red);font-size:.8rem"> −${DEDUCT} pts</span> ` : ''}
    ${explanation}</span>`;
}

function nextStep() {
  GS.currentStep++; selOpt = -1; selFoods = []; nextStepLocked = false;
  GS.stepFirstAttempt = true;
  if (GS.currentStep >= GS.currentOrgan.steps.length) healOrgan();
  else renderGameScreen();
}

// ─── Organ Healing ────────────────────────────────────────────
const ORGAN_FACTS = {
  blood:   "The human body has about 5 liters of blood. Red blood cells live for about 120 days!",
  eyes:    "The human eye can distinguish about 10 million different colors!",
  bones:   "The human body has 206 bones. The femur is the longest and strongest bone!",
  lungs:   "Your lungs inhale about 11,000 liters of air per day!",
  stomach: "Your stomach produces a new lining every 3–4 days to protect itself from acid!"
};

function healOrgan() {
  const organ = GS.currentOrgan;
  GS.organsHealed.push(organ.id);
  GS.patientHealth = Math.min(100, GS.patientHealth + 12);
  addScore(200);
  apiPost('/score/save', { session_id: GS.sessionId, organ: organ.id, score: GS.score });
  // UPDATED
  apiPost('/progress/save', {
    session_id: GS.sessionId,
    gameState: {
      score: GS.score, organsHealed: GS.organsHealed, completed: true,
      totalCorrect: GS.totalCorrect, totalWrong: GS.totalWrong,
      wrongTopics: GS.wrongTopics, currentLevel: GS.currentLevel,
      level1Score: GS.level1Score || 0,
      level2Score: GS.level2Score || 0,
      level3Score: GS.level3Score || 0,
    }
  });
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
  if (score)  score.textContent  = '+200 points';
  if (fact)   fact.textContent   = ORGAN_FACTS[organ.id] || '';
  if (health) health.textContent = `Patient health: ${GS.patientHealth}% (+12%)`;
  confetti();
}

function continueAfterHeal() {
  const remaining = GAME_DATA.organs.filter(o => !GS.organsHealed.includes(o.id));
  if (remaining.length === 0) {
    // All organs healed — show level quiz before game complete screen
    showLevelQuiz();
  } else {
    showPatientScreen();
  }
}

// ─── Game Complete ────────────────────────────────────────────
function gameComplete() {
  GS.patientHealth = 100; syncAllHealthBars(); addScore(500);
  // UPDATED
    apiPost('/progress/save', {
      session_id: GS.sessionId,
      gameState: {
        score:        GS.score,
        organsHealed: GS.organsHealed,
        completed:    true,
        totalCorrect: GS.totalCorrect,
        totalWrong:   GS.totalWrong,
        wrongTopics:  GS.wrongTopics,
        currentLevel: GS.currentLevel,
        level1Score: GS.level1Score || 0,
        level2Score: GS.level2Score || 0,
        level3Score: GS.level3Score || 0,
      }
    });
  showScreen('complete');
  renderCompleteScreen();
  confetti();
}

function renderCompleteScreen() {
  const un = $('complete-username');  if (un) un.textContent = GS.username;
  const fs = $('final-score-display'); if (fs) fs.textContent = GS.score;
  const oh = $('organs-healed-count'); if (oh) oh.textContent = GS.organsHealed.length;
  const tc = $('total-correct-display'); if (tc) tc.textContent = GS.totalCorrect;
  const tw = $('total-wrong-display');   if (tw) tw.textContent = GS.totalWrong;
  const total = GS.totalCorrect + GS.totalWrong;
  const acc   = total > 0 ? Math.round((GS.totalCorrect/total)*100) : 0;
  const gr    = $('grade-display');
  if (gr) gr.textContent = acc>=90?'A+':acc>=75?'A':acc>=60?'B+':acc>=45?'B':'C';
  const os = $('organs-summary');
  if (os && GAME_DATA) os.innerHTML = GAME_DATA.organs.map(o =>
    `<div class="organ-summary-chip">${o.icon} ${o.name} — ${o.disease} ✓</div>`).join('');
  renderRevisionTopics();
}

function renderRevisionTopics() {
  const el = $('revision-topics-box'); if (!el) return;
  const stepLabels = ['Disease Identification','Food Selection','Why This Food?','Prevention Method','Conceptual Biology'];
  if (!GS.wrongTopics.length) {
    el.innerHTML = `<div class="rev-topic-empty">🌟 Perfect! No topics need revision.</div>`; return;
  }
  el.innerHTML = GS.wrongTopics.map(t => `
    <div class="rev-topic-card">
      <span class="rev-topic-icon">${t.organIcon}</span>
      <div class="rev-topic-info">
        <div class="rev-topic-organ">${t.organName} — <span class="rev-topic-type">${stepLabels[t.stepIndex]||''}</span></div>
        <div class="rev-topic-q">${t.question}</div>
      </div>
    </div>`).join('');
}

// ─── Score & Health ───────────────────────────────────────────
// UPDATED
function addScore(pts) {
  GS.score += pts; syncAllScores(); syncAllHealthBars(); popup(`+${pts}`, false);
  apiPost('/score/update', {
    session_id: GS.sessionId, score: GS.score,
    organs_healed: GS.organsHealed.length,
    correct_answers: GS.totalCorrect, wrong_answers: GS.totalWrong,
    level1Score: GS.level1Score || 0,
    level2Score: GS.level2Score || 0,
    level3Score: GS.level3Score || 0,
  });
}

function syncAllScores() { $$('.score-display').forEach(el => el.textContent = GS.score); }

function syncAllHealthBars() {
  const pct = GS.patientHealth + '%';
  ['health-bar-fill-p','health-bar-fill-s','health-bar-fill-g'].forEach(id => {
    const el = $(id); if (el) el.style.width = pct;
  });
  ['health-percent-p','health-percent-s','health-percent-g'].forEach(id => {
    const el = $(id); if (el) el.textContent = pct;
  });
}

function popup(txt, isDeduct = false) {
  const el = document.createElement('div');
  el.className  = 'score-popup' + (isDeduct ? ' score-popup-deduct' : '');
  el.textContent = txt;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ─── Navigation ───────────────────────────────────────────────
function backToMenu()    { initMenu(); }
function backToPatient() { showPatientScreen(); }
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
      // UPDATED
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
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 3000);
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
document.addEventListener('DOMContentLoaded', () => { initMenu(); });

function restartGame() {
  GS.score=0; GS.patientHealth=40; GS.organsHealed=[]; GS.currentOrgan=null;
  GS.currentStep=0; GS.stepFirstAttempt=true; GS.totalCorrect=0;
  GS.totalWrong=0; GS.wrongTopics=[]; GS.organStats={}; GS.sessionId=null;
  GS.priorSessionId=null;
  GAME_DATA = null;
  initMenu();
}