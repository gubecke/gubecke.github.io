document.addEventListener('DOMContentLoaded', () => {
  const squares = document.querySelectorAll('.square');
  const scoreDisplay = document.getElementById('score');
  const timeLeftDisplay = document.getElementById('time-left');
  const startButton = document.getElementById('start-button');
  const messageDisplay = document.getElementById('game-message');

  const gameDuration = 60; // secondes
  const moleInterval = 900; // millisecondes entre deux apparitions

  let score = 0;
  let timeLeft = gameDuration;
  let hitPosition = null;
  let moleTimerId = null;
  let countdownTimerId = null;

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function isRunning() {
    return moleTimerId !== null;
  }

  function clearMole() {
    squares.forEach(square => square.classList.remove('mole'));
    hitPosition = null;
  }

  function showMole() {
    clearMole();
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

  function countDown() {
    timeLeft--;
    timeLeftDisplay.textContent = timeLeft;

    if (timeLeft <= 0) {
      endGame();
    }
  }

  function endGame() {
    stopTimers();
    clearMole();
    startButton.disabled = false;
    startButton.textContent = 'Rejouer';
    setMessage('Partie terminée ! Ton score est de ' + score + ' sur ' + gameDuration + ' secondes.', '');
  }

  function startGame() {
    stopTimers();
    score = 0;
    timeLeft = gameDuration;
    scoreDisplay.textContent = '0';
    timeLeftDisplay.textContent = String(gameDuration);
    clearMole();

    startButton.disabled = true;
    startButton.textContent = 'Partie en cours…';
    setMessage('Tape sur les taupes !', 'neutral');

    showMole();
    moleTimerId = setInterval(showMole, moleInterval);
    countdownTimerId = setInterval(countDown, 1000);
  }

  startButton.addEventListener('click', startGame);
  setMessage('Appuie sur Démarrer pour jouer.', 'neutral');
});
