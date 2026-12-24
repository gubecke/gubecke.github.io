document.addEventListener('DOMContentLoaded', () => {
  // === JEU SNAKE ===
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreDisplay = document.getElementById('score');
  const bestScoreDisplay = document.getElementById('best-score');
  const speedDisplay = document.getElementById('speed');
  const startPauseButton = document.getElementById('start-pause-button');
  const restartButton = document.getElementById('restart-button');
  const shareButton = document.getElementById('share-button');
  const speedSelect = document.getElementById('speed-select');

  const gridSize = 20; // 20 x 20 cases
  const cellSize = canvas.width / gridSize;
  const SPEED_MODES = {
    slow: { initial: 210, min: 110, step: 7 },
    normal: { initial: 150, min: 70, step: 8 },
    fast: { initial: 105, min: 55, step: 7 }
  };
  const SPEED_STORAGE_KEY = 'snake-speed';
  let speedMode = 'normal';
  let initialSpeed = SPEED_MODES.normal.initial; // millisecondes entre deux déplacements
  let minSpeed = SPEED_MODES.normal.min; // vitesse maximale
  let speedStep = SPEED_MODES.normal.step; // accélération à chaque fruit mangé

  let snake = [];
  let direction = { x: 1, y: 0 };
  let directionQueue = [];
  let food = null;
  let score = 0;
  let speed = initialSpeed;
  let bestScore = readBestScore();
  let state = 'idle'; // idle, running, paused, gameover, win
  let timerId = null;

  function readBestScore() {
    const record = Site.getRecord('snake');
    if (record.best !== null) return record.best;
    // Reprend l'ancien record enregistré avant les records communs.
    try {
      const oldBest = Number(localStorage.getItem('snake-best-score')) || 0;
      if (oldBest > 0) {
        Site.saveScore('snake', oldBest);
        return oldBest;
      }
    } catch (error) {
      // stockage local bloqué : le jeu marche sans
    }
    return 0;
  }

  function updateSpeedDisplay() {
    speedDisplay.textContent = speed + ' ms';
  }

  function updateScoreDisplay() {
    scoreDisplay.textContent = score;
    bestScoreDisplay.textContent = bestScore;
  }

  function updateStartPauseButton() {
    if (state === 'running') {
      startPauseButton.textContent = 'Pause';
    } else if (state === 'paused') {
      startPauseButton.textContent = 'Reprendre';
    } else if (state === 'gameover' || state === 'win') {
      startPauseButton.textContent = 'Nouvelle partie';
    } else {
      startPauseButton.textContent = 'Démarrer';
    }
  }

  function stopTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function placeFood() {
    const freeCells = [];

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        if (!snake.some(segment => segment.x === x && segment.y === y)) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length === 0) {
      food = null;
      return;
    }

    food = freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  function readSpeedPreference() {
    try {
      const saved = localStorage.getItem(SPEED_STORAGE_KEY);
      if (saved && SPEED_MODES[saved]) return saved;
    } catch (error) {
      // stockage local bloqué : vitesse normale par défaut
    }
    return 'normal';
  }

  function saveSpeedPreference() {
    const chosen = speedSelect && SPEED_MODES[speedSelect.value] ? speedSelect.value : 'normal';
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, chosen);
    } catch (error) {
      // stockage local bloqué : le choix reste actif pour la session
    }
  }

  function applySpeedMode() {
    const chosen = speedSelect && SPEED_MODES[speedSelect.value] ? speedSelect.value : speedMode;
    speedMode = SPEED_MODES[chosen] ? chosen : 'normal';
    const config = SPEED_MODES[speedMode];
    initialSpeed = config.initial;
    minSpeed = config.min;
    speedStep = config.step;
  }

  function handleSpeedChange() {
    if (!speedSelect) return;
    saveSpeedPreference();
    // En cours de partie, le nouveau réglage s'appliquera à la partie suivante.
    if (state === 'idle') resetGame();
  }

  function resetGame() {
    stopTimer();
    applySpeedMode();
    snake = [
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 }
    ];
    direction = { x: 1, y: 0 };
    directionQueue = [];
    score = 0;
    speed = initialSpeed;
    state = 'idle';
    if (shareButton) shareButton.classList.add('hidden');
    placeFood();
    updateScoreDisplay();
    updateSpeedDisplay();
    updateStartPauseButton();
    draw();
  }

  function scheduleTick() {
    stopTimer();
    timerId = setTimeout(() => {
      timerId = null;
      if (state !== 'running') return;
      step();
      if (state === 'running') scheduleTick();
    }, speed);
  }

  function startGame() {
    resetGame();
    state = 'running';
    updateStartPauseButton();
    draw();
    scheduleTick();
  }

  function toggleStartPause() {
    if (state === 'running') {
      stopTimer();
      state = 'paused';
      updateStartPauseButton();
      draw();
    } else if (state === 'paused') {
      state = 'running';
      updateStartPauseButton();
      draw();
      scheduleTick();
    } else {
      // Partie pas encore lancée, ou terminée : on démarre une nouvelle partie.
      startGame();
    }
  }

  function endGame(result) {
    stopTimer();
    state = result;
    Site.recordPlay('snake', score, 'fruits');
    Site.sound.play(result === 'win' ? 'win' : 'lose');
    if (shareButton) shareButton.classList.remove('hidden');
    updateStartPauseButton();
    draw();
  }

  function queueDirection(x, y) {
    if (state === 'paused' || state === 'gameover' || state === 'win') return;

    const last = directionQueue.length > 0 ? directionQueue[directionQueue.length - 1] : direction;

    // Interdit le demi-tour et les doublons.
    if (x === last.x && y === last.y) return;
    if (x === -last.x && y === -last.y) return;
    if (directionQueue.length >= 2) return;

    directionQueue.push({ x, y });
  }

  function step() {
    if (directionQueue.length > 0) {
      direction = directionQueue.shift();
    }

    const head = {
      x: snake[0].x + direction.x,
      y: snake[0].y + direction.y
    };

    const hitsWall = head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
    const grows = food !== null && head.x === food.x && head.y === food.y;
    // La queue avance : la dernière case est libérée si le serpent ne grandit pas.
    const bodyToCheck = grows ? snake : snake.slice(0, -1);
    const hitsBody = bodyToCheck.some(segment => segment.x === head.x && segment.y === head.y);

    if (hitsWall || hitsBody) {
      endGame('gameover');
      return;
    }

    snake.unshift(head);

    if (grows) {
      score++;

      const saved = Site.saveScore('snake', score);
      bestScore = saved.best;
      Site.sound.play('eat');
      if (score === 1) Site.unlockAchievement('snake-first');
      if (score === 10) {
        Site.unlockAchievement('snake-10');
        if (speedMode === 'fast') Site.unlockAchievement('snake-fast');
      }
      if (score === 25) Site.unlockAchievement('snake-25');

      speed = Math.max(minSpeed, initialSpeed - score * speedStep);
      updateScoreDisplay();
      updateSpeedDisplay();
      placeFood();

      if (food === null) {
        endGame('win');
        return;
      }
    } else {
      snake.pop();
    }

    draw();
  }

  function drawRoundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function drawOverlay(title, subtitle) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText(title, centerX, centerY - 16);

    ctx.fillStyle = '#d1d5db';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText(subtitle, centerX, centerY + 24);
  }

  function draw() {
    // Plateau en damier discret
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#0f172a' : '#131e33';
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }

    // Fruit
    if (food) {
      const fruitX = food.x * cellSize + cellSize / 2;
      const fruitY = food.y * cellSize + cellSize / 2;
      const radius = cellSize * 0.34;

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(fruitX, fruitY, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(fruitX - radius * 0.3, fruitY - radius * 0.3, radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Serpent (de la queue vers la tête)
    for (let i = snake.length - 1; i >= 0; i--) {
      const segment = snake[i];
      const isHead = i === 0;
      const inset = isHead ? 1 : 2;
      const x = segment.x * cellSize + inset;
      const y = segment.y * cellSize + inset;
      const size = cellSize - inset * 2;

      ctx.fillStyle = isHead ? '#86efac' : (i % 2 === 0 ? '#4CAF50' : '#3f9e44');
      drawRoundedRect(x, y, size, size, isHead ? 6 : 5);
      ctx.fill();
    }

    // Yeux de la tête
    if (snake.length > 0) {
      const headSegment = snake[0];
      const headX = headSegment.x * cellSize;
      const headY = headSegment.y * cellSize;
      const eyeOffset = cellSize * 0.3;
      const eyeRadius = cellSize * 0.1;
      let eye1;
      let eye2;

      if (direction.x === 1) {
        eye1 = { x: headX + cellSize - eyeOffset, y: headY + eyeOffset };
        eye2 = { x: headX + cellSize - eyeOffset, y: headY + cellSize - eyeOffset };
      } else if (direction.x === -1) {
        eye1 = { x: headX + eyeOffset, y: headY + eyeOffset };
        eye2 = { x: headX + eyeOffset, y: headY + cellSize - eyeOffset };
      } else if (direction.y === -1) {
        eye1 = { x: headX + eyeOffset, y: headY + eyeOffset };
        eye2 = { x: headX + cellSize - eyeOffset, y: headY + eyeOffset };
      } else {
        eye1 = { x: headX + eyeOffset, y: headY + cellSize - eyeOffset };
        eye2 = { x: headX + cellSize - eyeOffset, y: headY + cellSize - eyeOffset };
      }

      ctx.fillStyle = '#0f172a';
      [eye1, eye2].forEach(eye => {
        ctx.beginPath();
        ctx.arc(eye.x, eye.y, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Messages selon l'état du jeu
    if (state === 'idle') {
      drawOverlay('Snake', 'Appuie sur Démarrer pour jouer');
    } else if (state === 'paused') {
      drawOverlay('Pause', 'Appuie sur Espace pour reprendre');
    } else if (state === 'gameover') {
      drawOverlay('Game Over', 'Score : ' + score + ' · Appuie sur Rejouer');
    } else if (state === 'win') {
      drawOverlay('Bravo !', 'Plateau rempli · Score : ' + score);
    }
  }

  // === CLAVIER ===
  const keyDirections = {
    arrowup: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 },
    z: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    q: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    s: { x: 0, y: 1 },
    d: { x: 1, y: 0 }
  };

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      toggleStartPause();
      return;
    }

    if (key === 'enter' && (state === 'gameover' || state === 'win')) {
      event.preventDefault();
      startGame();
      return;
    }

    const nextDirection = keyDirections[key];

    if (!nextDirection) return;

    event.preventDefault();
    queueDirection(nextDirection.x, nextDirection.y);
  }

  document.addEventListener('keydown', handleKeyDown);

  // === TACTILE (glisser sur le plateau) ===
  let touchStart = null;

  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  canvas.addEventListener('touchend', (event) => {
    if (!touchStart) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(deltaX) < 20 && Math.abs(deltaY) < 20) return;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      queueDirection(deltaX > 0 ? 1 : -1, 0);
    } else {
      queueDirection(0, deltaY > 0 ? 1 : -1);
    }
  }, { passive: true });

  // === BOUTONS ===
  startPauseButton.addEventListener('click', toggleStartPause);

  restartButton.addEventListener('click', startGame);

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Snake', "J'ai mangé " + score + ' fruits au Snake sur Guillaume Becker Games !');
    });
  }

  // Pause automatique (onglet caché ou menu ouvert).
  document.addEventListener('site:pause', () => {
    if (state === 'running') toggleStartPause();
  });

  // === INITIALISATION ===
  if (speedSelect) {
    speedSelect.value = readSpeedPreference();
    if (!SPEED_MODES[speedSelect.value]) speedSelect.value = 'normal';
    speedSelect.addEventListener('change', handleSpeedChange);
  }
  resetGame();
});
