// BODY QUEST — navigation.js
const showScreen = name => {
  $$('.screen').forEach(s => s.classList.remove('active'));
  document.querySelector(`.screen[data-screen="${name}"]`)?.classList.add('active');
  GS.screen = name;
  persistLocalSession();
};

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

function showPatientScreen() {
  syncLevelBadge();
  GS.currentOrgan = null; GS.currentStep = 0; GS.stepFirstAttempt = true;
  showScreen('patient');
  const isMapClick = isMapClickLevel();
  syncLevel1PatientUI(isMapClick);
  const title = $('ps-screen-title');
  if (title) title.textContent = isMapClick ? getMapClickPromptMeta().title : 'SELECT ORGAN';
  renderSymptoms();
  renderOrganSidebar();
  if (isMapClick) { renderBodyMap(); syncLevel1StreakUI(); }
  syncAllHealthBars();
  syncAllScores();
}

function backToMenu()    { initMenu(); }

function backToPatient() {
  if (isMapClickLevel()) showPatientScreen();
  else startAutoOrganQueue();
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
        <span class="lb-stat" style="color:#a29bfe">L4: ${e.level4_score||0}</span>
      </div>
    </div>`;
  }).join('');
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

function restartGame() {
  clearLocalSession();
  GS.score=0; GS.patientHealth=0; GS.organsHealed=[]; GS.currentOrgan=null;
  GS.currentStep=0; GS.stepFirstAttempt=true; GS.totalCorrect=0;
  GS.totalWrong=0; GS.wrongTopics=[]; GS.organStats={}; GS.sessionId=null;
  GS.userId=null;
  GS.priorSessionId=null;
  GS.level1Score=0; GS.level2Score=0; GS.level3Score=0; GS.level4Score=0;
  GS.level1Complete=false; GS.level2Complete=false; GS.level3Complete=false; GS.level4Complete=false;
  GS.level1Streak=0; GS.level2Streak=0; GS.level3Streak=0; GS.level4Streak=0;
  GS.level1MaxStreak=0; GS.level2MaxStreak=0; GS.level3MaxStreak=0; GS.level4MaxStreak=0;
  GS.level1Identified=[]; GS.level1TargetOrgan=null;
  GS.level1AwaitingNext=false;
  GS.level1LastAnswerCorrect=false;
  GS.level1LastSymptomText=null;
  GS.level1UsedSymptoms={};
  GS.level1RunScore=0;
  GS.level1AttemptCount=0;
  GAME_DATA = null;
  initMenu();
}
