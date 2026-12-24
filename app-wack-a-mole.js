document.addEventListener('DOMContentLoaded', () => {
  const squares = document.querySelectorAll('.square');
  const scoreDisplay = document.getElementById('score');
  const bestScoreDisplay = document.getElementById('best-score');
  const timeLeftDisplay = document.getElementById('time-left');
  const startButton = document.getElementById('start-button');
  const shareButton = document.getElementById('share-button');
  const messageDisplay = document.getElementById('game-message');

  const gameDuration = 60; // secondes
  const moleInterval = 900; // millisecondes entre deux apparitions

  let score = 0;
  let timeLeft = gameDuration;
  let hitPosition = null;
  let moleTimerId = null;
  let countdownTimerId = null;
  let state = 'idle'; // idle, running, paused, gameover

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function updateBestDisplay() {
    const best = Site.getRecord('wack-a-mole').best;
    bestScoreDisplay.textContent = best === null ? '0' : String(best);
  }

  function updateButton() {
    if (state === 'running') {
      startButton.textContent = 'Pause';
    } else if (state === 'paused') {
      startButton.textContent = 'Reprendre';
    } else if (state === 'gameover') {
      startButton.textContent = 'Rejouer';
    } else {
      startButton.textContent = 'Démarrer';
    }
  }

  function isRunning() {
    return state === 'running';
  }

  function clearMole() {
    squares.forEach(square => square.classList.remove('mole'));
    hitPosition = null;
  }

  function showMole() {
    clearMole();
    if (!isRunning()) return;
    const square = squares[Math.floor(Math.random() * squares.length)];
    square.classList.add('mole');
    hitPosition = square.id;
  }

  squares.forEach(square => {
    square.addEventListener('click', () => {
      if (!isRunning()) return;
      if (square.id === hitPosition) {
        score++;
        scoreDisplay.textContent = score;
        Site.sound.play('hit');
        clearMole();
      }
    });
  });

  function stopTimers() {
    if (moleTimerId !== null) {
      clearInterval(moleTimerId);
      moleTimerId = null;
    }
    if (countdownTimerId !== null) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
  }

  function startTimers() {
    stopTimers();
    moleTimerId = setInterval(showMole, moleInterval);
    countdownTimerId = setInterval(countDown, 1000);
  }

  function countDown() {
    if (state !== 'running') return;
    timeLeft--;
    timeLeftDisplay.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }

  function endGame() {
    stopTimers();
    clearMole();
    state = 'gameover';
    updateButton();

    const saved = Site.saveScore('wack-a-mole', score);
    Site.recordPlay('wack-a-mole', score, 'points');
    if (score >= 10) Site.unlockAchievement('mole-10');
    if (score >= 25) Site.unlockAchievement('mole-25');
    updateBestDisplay();
    Site.sound.play('score');

    let text = 'Partie terminée ! Ton score est de ' + score + ' sur ' + gameDuration + ' secondes.';
    if (saved.isBest && score > 0) text += ' Nouveau record !';
    setMessage(text, '');
    if (shareButton) shareButton.classList.remove('hidden');
  }

  function startGame() {
    stopTimers();
    score = 0;
    timeLeft = gameDuration;
    scoreDisplay.textContent = '0';
    timeLeftDisplay.textContent = String(gameDuration);
    clearMole();
    if (shareButton) shareButton.classList.add('hidden');
    state = 'running';
    updateButton();
    setMessage('Tape sur les taupes !', 'neutral');
    showMole();
    startTimers();
  }

  function pauseGame() {
    if (state !== 'running') return;
    stopTimers();
    clearMole();
    state = 'paused';
    updateButton();
    setMessage('Pause. Appuie sur Reprendre pour continuer.', 'neutral');
  }

  function resumeGame() {
    if (state !== 'paused') return;
    state = 'running';
    updateButton();
    setMessage('Tape sur les taupes !', 'neutral');
    showMole();
    startTimers();
  }

  function toggleGame() {
    if (state === 'running') {
      pauseGame();
    } else if (state === 'paused') {
      resumeGame();
    } else {
      startGame();
    }
  }

  startButton.addEventListener('click', toggleGame);

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Wack-A-Mole', "J'ai tapé " + score + ' taupes au Wack-A-Mole sur Guillaume Becker Games !');
    });
  }

  // Pause automatique (onglet caché ou menu ouvert).
  document.addEventListener('site:pause', pauseGame);

  updateBestDisplay();
  updateButton();
  setMessage('Appuie sur Démarrer pour jouer.', 'neutral');
});
