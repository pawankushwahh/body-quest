// BODY QUEST — init.js

// Expose inline HTML handlers on window (no import/export — script load order provides globals).
Object.assign(window, {
  backFromLeaderboard,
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
  onBodyHotspotActivate,
  onBodyHotspotClick,
  onHotspotInfoClick,
  onLevel1NextQuestion,
  pickQuizOpt,
  pickRevisionFood,
  pickRevisionOpt,
  restartGame,
  resumeLevel,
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
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persistLocalSession();
});
