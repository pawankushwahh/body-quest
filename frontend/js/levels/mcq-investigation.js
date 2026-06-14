// BODY QUEST — levels/mcq-investigation.js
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
  if (!GS.level4Complete) return;
  gameComplete();
}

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
    showTryAgainButton('opt');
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
    showTryAgainButton('food');
  }
}

function showTryAgainButton(type) {
  const slot = $('next-btn-slot');
  if (!slot) return;
  slot.querySelector('#try-again-btn')?.remove();
  const btn = document.createElement('button');
  btn.id = 'try-again-btn';
  btn.className = 'try-again-btn';
  btn.textContent = '🔄 Try Again';
  btn.onclick = () => {
    btn.remove();
    clearFeedback();
    if (type === 'food') {
      $$('.food-card').forEach(e => { e.classList.remove('correct-food', 'wrong-food', 'selected'); e.style.pointerEvents = ''; });
      selFoods = [];
      const sb = $('submit-btn'); if (sb) sb.disabled = true;
    } else {
      $$('.option-item').forEach(e => { e.classList.remove('correct', 'wrong', 'selected'); e.style.pointerEvents = ''; });
      selOpt = -1;
      const sb = $('submit-btn'); if (sb) sb.disabled = true;
    }
  };
  slot.appendChild(btn);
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

function gameComplete(accuracyPct) {
  showScreen('complete');
  saveGameState({ completed: true });
  syncAllScores();
  syncLevelRunStatsUI();
  syncSessionScores();
  renderCompleteScreen(accuracyPct);
  confetti();
}

function renderCompleteScreen(accuracyPct) {
  const un = $('complete-username');  if (un) un.textContent = GS.username;
  const combined = getOverallScore();
  const fs = $('final-score-display'); if (fs) fs.textContent = combined;
  const l1 = $('l1-final-display'); if (l1) l1.textContent = GS.level1Score || 0;
  const l2 = $('l2-final-display'); if (l2) l2.textContent = GS.level2Score || 0;
  const l3 = $('l3-final-display'); if (l3) l3.textContent = GS.level3Score || 0;
  const l4 = $('l4-final-display'); if (l4) l4.textContent = GS.level4Score || 0;
  const oh = $('organs-healed-count'); if (oh) oh.textContent = GS.organsHealed.length;
  const tc = $('total-correct-display'); if (tc) tc.textContent = GS.totalCorrect;
  const tw = $('total-wrong-display');   if (tw) tw.textContent = GS.totalWrong;
  const total = GS.totalCorrect + GS.totalWrong;
  const acc   = accuracyPct != null ? accuracyPct : (total > 0 ? Math.round((GS.totalCorrect/total)*100) : 100);
  const accEl = $('final-acc-display'); if (accEl) accEl.textContent = acc + '%';
  const gr    = $('grade-display');
  if (gr) gr.textContent = gradeFromAccuracy(acc);
  const title = $('complete-main-title');
  if (title) title.textContent = '🏆 All Levels Complete!';
  const sub = document.querySelector('.complete-sub');
  if (sub) {
    sub.innerHTML = `Outstanding work, <strong id="complete-username">${GS.username}</strong>! You completed all four levels with a combined score of <strong>${combined}</strong>. Grade: <strong>${gradeFromAccuracy(acc)}</strong>.`;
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
