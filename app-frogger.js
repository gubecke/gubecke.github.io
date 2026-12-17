document.addEventListener('DOMContentLoaded', () => {
  const resultDisplay = document.getElementById('result');
  const timeLeftDisplay = document.getElementById('time-left');
  const startPauseButton = document.getElementById('start-pause-button');
  const squares = document.querySelectorAll('.frogger-grid div');
  const logsLeft = document.querySelectorAll('.log-left');
  const logsRight = document.querySelectorAll('.log-right');
  const carsLeft = document.querySelectorAll('.car-left');
  const carsRight = document.querySelectorAll('.car-right');
  const moveButtons = document.querySelectorAll('.dpad button');
  const winsDisplay = document.getElementById('wins');
  const shareButton = document.getElementById('share-button');

  const width = 9;
  const totalTime = 20;
  const initialClasses = Array.from(squares).map(square => square.className);

  let currentIndex = 76;
  let currentTime = totalTime;
  let timerId = null;
  let outcomeTimerId = null;
  let state = 'idle'; // idle, running, paused, gameover, win

  function updateWinsDisplay() {
    winsDisplay.textContent = String(Site.getRecord('frogger').wins);
  }

  function updateButton() {
    if (state === 'running') {
      startPauseButton.textContent = 'Pause';
    } else if (state === 'paused') {
      startPauseButton.textContent = 'Reprendre';
    } else if (state === 'gameover' || state === 'win') {
      startPauseButton.textContent = 'Rejouer';
    } else {
      startPauseButton.textContent = 'Démarrer';
    }
  }

  function stopTimers() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    if (outcomeTimerId !== null) {
      clearInterval(outcomeTimerId);
      outcomeTimerId = null;
    }
  }

  function startTimers() {
    stopTimers();
    timerId = setInterval(autoMoveElements, 1000);
    outcomeTimerId = setInterval(checkOutComes, 50);
  }

  function resetGame() {
    stopTimers();
    squares.forEach((square, index) => {
      square.className = initialClasses[index];
    });
    currentIndex = 76;
    currentTime = totalTime;
    timeLeftDisplay.textContent = currentTime;
    resultDisplay.textContent = '–';
    state = 'idle';
    if (shareButton) shareButton.classList.add('hidden');
    updateWinsDisplay();
    updateButton();
  }

  function startGame() {
    resetGame();
    state = 'running';
    updateButton();
    resultDisplay.textContent = 'En cours…';
    startTimers();
  }

  function moveFrog(direction) {
    if (state !== 'running') return;

    squares[currentIndex].classList.remove('frog');

    switch (direction) {
      case 'left':
        if (currentIndex % width !== 0) currentIndex -= 1;
        break;
      case 'right':
        if (currentIndex % width < width - 1) currentIndex += 1;
        break;
      case 'up':
        if (currentIndex - width >= 0) currentIndex -= width;
        break;
      case 'down':
        if (currentIndex + width < width * width) currentIndex += width;
        break;
    }

    squares[currentIndex].classList.add('frog');
    Site.sound.play('move');
  }

  function autoMoveElements() {
    currentTime--;
    timeLeftDisplay.textContent = currentTime;
    logsLeft.forEach(logLeft => moveLogLeft(logLeft));
    logsRight.forEach(logRight => moveLogRight(logRight));
    carsLeft.forEach(carLeft => moveCarLeft(carLeft));
    carsRight.forEach(carRight => moveCarRight(carRight));
  }

  function moveLogLeft(logLeft) {
    switch (true) {
      case logLeft.classList.contains('l1'):
        logLeft.classList.remove('l1');
        logLeft.classList.add('l2');
        break;
      case logLeft.classList.contains('l2'):
        logLeft.classList.remove('l2');
        logLeft.classList.add('l3');
        break;
      case logLeft.classList.contains('l3'):
        logLeft.classList.remove('l3');
        logLeft.classList.add('l4');
        break;
      case logLeft.classList.contains('l4'):
        logLeft.classList.remove('l4');
        logLeft.classList.add('l5');
        break;
      case logLeft.classList.contains('l5'):
        logLeft.classList.remove('l5');
        logLeft.classList.add('l1');
        break;
    }
  }

  function moveLogRight(logRight) {
    switch (true) {
      case logRight.classList.contains('l1'):
        logRight.classList.remove('l1');
        logRight.classList.add('l5');
        break;
      case logRight.classList.contains('l2'):
        logRight.classList.remove('l2');
        logRight.classList.add('l1');
        break;
      case logRight.classList.contains('l3'):
        logRight.classList.remove('l3');
        logRight.classList.add('l2');
        break;
      case logRight.classList.contains('l4'):
        logRight.classList.remove('l4');
        logRight.classList.add('l3');
        break;
      case logRight.classList.contains('l5'):
        logRight.classList.remove('l5');
        logRight.classList.add('l4');
        break;
    }
  }

  function moveCarLeft(carLeft) {
    switch (true) {
      case carLeft.classList.contains('c1'):
        carLeft.classList.remove('c1');
        carLeft.classList.add('c2');
        break;
      case carLeft.classList.contains('c2'):
        carLeft.classList.remove('c2');
        carLeft.classList.add('c3');
        break;
      case carLeft.classList.contains('c3'):
        carLeft.classList.remove('c3');
        carLeft.classList.add('c1');
        break;
    }
  }

  function moveCarRight(carRight) {
    switch (true) {
      case carRight.classList.contains('c1'):
        carRight.classList.remove('c1');
        carRight.classList.add('c3');
        break;
      case carRight.classList.contains('c2'):
        carRight.classList.remove('c2');
        carRight.classList.add('c1');
        break;
      case carRight.classList.contains('c3'):
        carRight.classList.remove('c3');
        carRight.classList.add('c2');
        break;
    }
  }

  function endGame(result) {
    stopTimers();
    state = result;
    if (result === 'win') {
      Site.recordWin('frogger');
      Site.unlockAchievement('frogger-win');
      Site.sound.play('win');
      if (shareButton) shareButton.classList.remove('hidden');
    } else {
      Site.recordPlay('frogger');
      Site.sound.play('lose');
    }
    updateWinsDisplay();
    updateButton();
    resultDisplay.textContent = result === 'win' ? 'Gagné !' : 'Perdu !';
  }

  function lose() {
    if (
      squares[currentIndex].classList.contains('c1') ||
      squares[currentIndex].classList.contains('l4') ||
      squares[currentIndex].classList.contains('l5') ||
      currentTime <= 0
    ) {
      endGame('gameover');
    }
  }

  function win() {
    if (squares[currentIndex].classList.contains('ending-block')) {
      endGame('win');
    }
  }

  function checkOutComes() {
    if (state !== 'running') return;
    lose();
    if (state === 'running') win();
  }

  function handleKeyDown(event) {
    const keys = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down'
    };

    if (keys[event.key]) {
      event.preventDefault();
      moveFrog(keys[event.key]);
    }
  }

  document.addEventListener('keydown', handleKeyDown);

  moveButtons.forEach(button => {
    button.addEventListener('click', () => moveFrog(button.dataset.move));
  });

  function pauseGame() {
    if (state !== 'running') return;
    stopTimers();
    state = 'paused';
    updateButton();
    resultDisplay.textContent = 'En pause';
  }

  function resumeGame() {
    if (state !== 'paused') return;
    state = 'running';
    updateButton();
    resultDisplay.textContent = 'En cours…';
    startTimers();
  }

  startPauseButton.addEventListener('click', () => {
    if (state === 'running') {
      pauseGame();
    } else if (state === 'paused') {
      resumeGame();
    } else {
      // Partie pas encore lancée ou terminée : nouvelle partie.
      startGame();
    }
  });

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Frogger', "J'ai réussi à traverser à Frogger sur Guillaume Becker Games !");
    });
  }

  // Pause automatique (onglet caché ou menu ouvert).
  document.addEventListener('site:pause', pauseGame);

  resetGame();
});
