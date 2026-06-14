// BODY QUEST — init.js

// Expose inline HTML handlers on window (no import/export — script load order provides globals).
Object.assign(window, {
  backToMenu,
  backToPatient,
  checkRevision,
  clickFood,
  clickOpt,
  closeL1MobilePopups,
  confirmRestart,
  continueAfterHeal,
  goToFinalComplete,
  goToLevelSelect,
  hideOrganHoverCard,
  onBodyHotspotClick,
  onHotspotInfoClick,
  onLevel1NextQuestion,
  pickQuizOpt,
  pickRevisionFood,
  pickRevisionOpt,
  restartGame,
  resumeGame,
  retryCurrentLevel,
  selectLevel,
  selectOrgan,
  setL1MobilePanel,
  showHowToPlay,
  showLeaderboard,
  showLevelQuiz,
  showOrganHoverCard,
  scheduleHideHoverCard,
  startGame,
  startLevelAfterComplete,
  submitFood,
  submitLevel1OrganAnswer,
  submitLevelQuiz,
  submitOpt,
  toggleLevel1Guidelines
});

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
