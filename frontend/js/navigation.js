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
  initSessionUsername();
  showScreen('menu');
  spawnParticles();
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

function backFromLeaderboard() {
  if (GS.sessionId) goToLevelSelect();
  else initMenu();
}

function backToPatient() {
  if (isMapClickLevel()) showPatientScreen();
  else startAutoOrganQueue();
}

function showHowToPlay() { showScreen('howtoplay'); }

async function showLeaderboard() {
  showScreen('leaderboard');
  const el = $('leaderboard-list');
  if (el) el.innerHTML = renderSessionLeaderboardHtml();
}

function restartGame() {
  clearLocalSession();
  GS.sessionId = null;
  resetGameSessionState();
  initSessionUsername();
  initMenu();
}
