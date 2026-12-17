document.addEventListener('DOMContentLoaded', () => {
  const moreDifficult = document.getElementById('more-difficulty-button');
  const startButton = document.getElementById('start-button');
  const lessDifficult = document.getElementById('less-difficulty-button');
  const grid = document.getElementById('invaders-grid');
  const resultsDisplay = document.getElementById('score');
  const speedDisplay = document.getElementById('speed');
  const leftTouch = document.getElementById('touch-left');
  const rightTouch = document.getElementById('touch-right');
  const shootTouch = document.getElementById('touch-shoot');
  const bestScoreDisplay = document.getElementById('best-score');
  const shareButton = document.getElementById('share-button');

  const width = 15;
  const totalCells = width * width;
  const initialShooterIndex = 202;
  const alienStart = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
    15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
    30, 31, 32, 33, 34, 35, 36, 37, 38, 39
  ];
  const minSpeed = 150;
  const maxSpeed = 1500;
  const speedStep = 50;
  const gameOverRow = 13; // si les envahisseurs descendent jusqu'à cette ligne, c'est perdu

  // Création des cases de la grille
  for (let i = 0; i < totalCells; i++) {
    const square = document.createElement('div');
    grid.appendChild(square);
  }
  const squares = Array.from(grid.children);

  let currentShooterIndex = initialShooterIndex;
  let goingRight = true;
  let direction = 1;
  let invaderPositions = [...alienStart];
  let aliensRemoved = new Set();
  let invadersId = null;
  let laserIds = new Set();
  let results = 0;
  let invadersSpeed = 500;
  let state = 'idle'; // idle, running, paused, gameover, win

  function updateSpeedDisplay() {
    speedDisplay.textContent = invadersSpeed + ' ms';
  }

  function updateScoreDisplay() {
    resultsDisplay.textContent = String(results);
  }

  function updateBestDisplay() {
    const best = Site.getRecord('space-invaders').best;
    bestScoreDisplay.textContent = best === null ? '0' : String(best);
  }

  function updateStartButton() {
    if (state === 'running') {
      startButton.textContent = 'Pause';
    } else if (state === 'paused') {
      startButton.textContent = 'Reprendre';
    } else if (state === 'gameover' || state === 'win') {
      startButton.textContent = 'Rejouer';
    } else {
      startButton.textContent = 'Démarrer';
    }
  }

  function alivePositions() {
    return invaderPositions.filter((position, index) => !aliensRemoved.has(index));
  }

  function drawAliens() {
    squares.forEach(square => square.classList.remove('invader'));
    alivePositions().forEach(position => {
      if (squares[position]) squares[position].classList.add('invader');
    });
  }

  function drawShooter() {
    squares.forEach(square => square.classList.remove('shooter'));
    squares[currentShooterIndex].classList.add('shooter');
  }

  function stopInvaderTimer() {
    if (invadersId !== null) {
      clearInterval(invadersId);
      invadersId = null;
    }
  }

  function stopLasers() {
    laserIds.forEach(id => clearInterval(id));
    laserIds.clear();
    squares.forEach(square => square.classList.remove('laser', 'boom'));
  }

  function startInvaderTimer() {
    stopInvaderTimer();
    invadersId = setInterval(moveInvaders, invadersSpeed);
  }

  function resetGame() {
    stopInvaderTimer();
    stopLasers();
    squares.forEach(square => square.classList.remove('invader', 'shooter', 'laser', 'boom'));
    invaderPositions = [...alienStart];
    aliensRemoved = new Set();
    currentShooterIndex = initialShooterIndex;
    goingRight = true;
    direction = 1;
    results = 0;
    state = 'idle';
    if (shareButton) shareButton.classList.add('hidden');
    updateScoreDisplay();
    updateBestDisplay();
    drawAliens();
    drawShooter();
    updateStartButton();
  }

  function startNewGame() {
    resetGame();
    state = 'running';
    updateStartButton();
    startInvaderTimer();
  }

  function endGame(result) {
    stopInvaderTimer();
    stopLasers();
    state = result;
    Site.saveScore('space-invaders', results);
    updateBestDisplay();
    if (result === 'win') {
      Site.recordWin('space-invaders');
      Site.unlockAchievement('invaders-win');
      Site.sound.play('win');
    } else {
      Site.recordPlay('space-invaders');
      Site.sound.play('lose');
    }
    updateStartButton();
    resultsDisplay.textContent = result === 'win' ? 'Victoire !' : 'Game Over';
    if (shareButton) shareButton.classList.remove('hidden');
  }

  function toggleStartPause() {
    if (state === 'running') {
      stopInvaderTimer();
      stopLasers();
      state = 'paused';
      updateStartButton();
    } else if (state === 'paused') {
      state = 'running';
      updateStartButton();
      startInvaderTimer();
    } else {
      // Partie pas encore lancée ou terminée : nouvelle partie.
      startNewGame();
    }
  }

  function moveInvaders() {
    if (state !== 'running') return;

    const alive = alivePositions();
    if (alive.length === 0) {
      endGame('win');
      return;
    }

    const atRightEdge = alive.some(position => position % width === width - 1);
    const atLeftEdge = alive.some(position => position % width === 0);

    if (atRightEdge && goingRight) {
      invaderPositions = invaderPositions.map(position => position + width + 1);
      goingRight = false;
      direction = -1;
    } else if (atLeftEdge && !goingRight) {
      invaderPositions = invaderPositions.map(position => position + width - 1);
      goingRight = true;
      direction = 1;
    }

    invaderPositions = invaderPositions.map(position => position + direction);
    drawAliens();

    const aliveAfter = alivePositions();
    if (aliveAfter.some(position => position >= width * gameOverRow)) {
      endGame('gameover');
      return;
    }

    if (squares[currentShooterIndex].classList.contains('invader')) {
      endGame('gameover');
    }
  }

  function shoot() {
    if (state !== 'running') return;

    Site.sound.play('shoot');
    let currentLaserIndex = currentShooterIndex;

    const laserId = setInterval(() => {
      if (currentLaserIndex >= 0 && currentLaserIndex < totalCells) {
        squares[currentLaserIndex].classList.remove('laser');
      }
      currentLaserIndex -= width;

      if (currentLaserIndex < 0) {
        clearInterval(laserId);
        laserIds.delete(laserId);
        return;
      }

      squares[currentLaserIndex].classList.add('laser');

      if (squares[currentLaserIndex].classList.contains('invader')) {
        squares[currentLaserIndex].classList.remove('laser');
        squares[currentLaserIndex].classList.remove('invader');
        squares[currentLaserIndex].classList.add('boom');

        const boomIndex = currentLaserIndex;
        setTimeout(() => squares[boomIndex].classList.remove('boom'), 300);
        clearInterval(laserId);
        laserIds.delete(laserId);

        const removedIndex = invaderPositions.findIndex(
          (position, index) => !aliensRemoved.has(index) && position === currentLaserIndex
        );

        if (removedIndex !== -1) {
          aliensRemoved.add(removedIndex);
          if (state === 'running') {
            results++;
            updateScoreDisplay();
            if (results === 1) Site.unlockAchievement('invaders-first');
            Site.sound.play('boom');
          }
          if (aliensRemoved.size === invaderPositions.length) {
            endGame('win');
          }
        }
      }
    }, 90);

    laserIds.add(laserId);
  }

  function moveShooter(step) {
    if (state !== 'running') return;

    const nextIndex = currentShooterIndex + step;
    if (step === -1 && currentShooterIndex % width === 0) return;
    if (step === 1 && currentShooterIndex % width === width - 1) return;
    if (nextIndex < 0 || nextIndex >= totalCells) return;

    squares[currentShooterIndex].classList.remove('shooter');
    currentShooterIndex = nextIndex;
    squares[currentShooterIndex].classList.add('shooter');
  }

  // === CLAVIER ===
  function handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      toggleStartPause();
      return;
    }

    if (key === 'enter' && (state === 'gameover' || state === 'win')) {
      event.preventDefault();
      startNewGame();
      return;
    }

    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
      event.preventDefault();
    }

    if (key === 'arrowleft') {
      moveShooter(-1);
    } else if (key === 'arrowright') {
      moveShooter(1);
    } else if (key === 'arrowup') {
      shoot();
    }
  }

  document.addEventListener('keydown', handleKeyDown);

  // === BOUTONS TACTILES ===
  function bindHold(button, action) {
    let holdId = null;
    let startTimeout = null;

    function start() {
      action();
      startTimeout = setTimeout(() => {
        holdId = setInterval(action, 110);
      }, 250);
    }

    function stop() {
      clearTimeout(startTimeout);
      if (holdId !== null) {
        clearInterval(holdId);
        holdId = null;
      }
    }

    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      start();
    });
    button.addEventListener('pointerup', stop);
    button.addEventListener('pointerleave', stop);
    button.addEventListener('pointercancel', stop);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
    // Accessibilité clavier : la touche Entrée déclenche un clic sans pointerdown.
    button.addEventListener('click', (event) => {
      if (event.detail === 0) action();
    });
  }

  bindHold(leftTouch, () => moveShooter(-1));
  bindHold(rightTouch, () => moveShooter(1));
  shootTouch.addEventListener('click', shoot);

  // === BOUTONS ===
  lessDifficult.addEventListener('click', () => {
    if (invadersSpeed < maxSpeed) {
      invadersSpeed += speedStep;
      updateSpeedDisplay();
      if (state === 'running') startInvaderTimer();
    }
  });

  moreDifficult.addEventListener('click', () => {
    if (invadersSpeed > minSpeed) {
      invadersSpeed -= speedStep;
      updateSpeedDisplay();
      if (state === 'running') startInvaderTimer();
    }
  });

  startButton.addEventListener('click', toggleStartPause);

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Space-Invaders', "J'ai détruit " + results + ' envahisseurs à Space-Invaders sur Guillaume Becker Games !');
    });
  }

  // Pause automatique (onglet caché ou menu ouvert).
  document.addEventListener('site:pause', () => {
    if (state === 'running') toggleStartPause();
  });

  // === INITIALISATION ===
  updateSpeedDisplay();
  resetGame();
});
