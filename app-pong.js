document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreLeftDisplay = document.getElementById('score-left');
  const scoreRightDisplay = document.getElementById('score-right');
  const rightLabel = document.getElementById('right-label');
  const modeSelect = document.getElementById('mode');
  const difficultySelect = document.getElementById('difficulty');
  const difficultyField = document.getElementById('difficulty-field');
  const startButton = document.getElementById('start-button');
  const shareButton = document.getElementById('share-button');
  const statusDisplay = document.getElementById('pong-status');

  const W = canvas.width;   // 640
  const H = canvas.height;  // 400
  const WIN_SCORE = 5;
  const PADDLE_W = 12;
  const PADDLE_H = 80;
  const FOUR_GAP = 70; // espace entre les deux raquettes d'un même côté en mode 4 raquettes
  const PADDLE_SPEED = 420;
  const BASE_SPEED = 340;
  const MAX_SPEED = 600;
  const SERVE_DELAY = 0.9; // secondes avant le service

  const AI_SETTINGS = {
    easy: { speed: 270, reaction: 0.28, error: 50, predict: false },
    normal: { speed: 370, reaction: 0.14, error: 24, predict: true },
    hard: { speed: 500, reaction: 0.06, error: 8, predict: true }
  };

  const leftPaddle = { x: 18, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H };
  const rightPaddle = { x: W - 18 - PADDLE_W, y: H / 2 - PADDLE_H / 2, w: PADDLE_W, h: PADDLE_H };
  const ball = { x: W / 2, y: H / 2, r: 8, vx: 0, vy: 0, speed: BASE_SPEED };

  function readMode() {
    const value = modeSelect.value;
    if (value === 'four' || value === 'four-two' || value === 'two') return value;
    return 'solo';
  }

  function isFourMode() {
    return mode === 'four' || mode === 'four-two';
  }

  function isAIMode() {
    return mode === 'solo' || mode === 'four';
  }

  function paddleHeight() {
    return isFourMode() ? PADDLE_H * 2 + FOUR_GAP : PADDLE_H;
  }

  function getPaddleRects(paddle) {
    if (!isFourMode()) return [paddle];
    return [
      { x: paddle.x, y: paddle.y, w: paddle.w, h: PADDLE_H },
      { x: paddle.x, y: paddle.y + PADDLE_H + FOUR_GAP, w: paddle.w, h: PADDLE_H }
    ];
  }

  let mode = readMode();
  let aiSettings = AI_SETTINGS[difficultySelect.value] || AI_SETTINGS.normal;
  let scoreLeft = 0;
  let scoreRight = 0;
  let state = 'idle'; // idle, running, paused, gameover
  let serveTimer = 0;
  let pendingServeDirection = 1;
  let lastTime = 0;
  let aiTimer = 0;
  let aiTargetY = H / 2;

  const keys = new Set();
  const pointerSides = new Map();

  // === AFFICHAGE ===
  function updateScoreDisplay() {
    scoreLeftDisplay.textContent = String(scoreLeft);
    scoreRightDisplay.textContent = String(scoreRight);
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

  function updateStatus(text) {
    statusDisplay.textContent = text;
  }

  function setShareVisible(visible) {
    shareButton.classList.toggle('hidden', !visible);
  }

  function updateModeUI() {
    rightLabel.textContent = isAIMode() ? 'Ordinateur' : 'Joueur 2';
    difficultyField.classList.toggle('hidden', !isAIMode());
  }

  // === PRÉPARATION DE LA PARTIE ===
  function resetBall() {
    ball.x = W / 2;
    ball.y = H / 2;
    ball.vx = 0;
    ball.vy = 0;
    ball.speed = BASE_SPEED;
    serveTimer = 0;
  }

  function prepareServe(direction) {
    resetBall();
    pendingServeDirection = direction;
    serveTimer = SERVE_DELAY;
  }

  function centerPaddles() {
    const offset = paddleHeight() / 2;
    leftPaddle.y = H / 2 - offset;
    rightPaddle.y = H / 2 - offset;
    aiTargetY = H / 2 - offset;
    aiTimer = 0;
  }

  function resetMatch() {
    scoreLeft = 0;
    scoreRight = 0;
    updateScoreDisplay();
    centerPaddles();
    resetBall();
    state = 'idle';
    keys.clear();
    pointerSides.clear();
    setShareVisible(false);
    updateButton();
    draw();
    updateStatus('Prêt ? Appuie sur Démarrer pour jouer.');
  }

  function launchBall() {
    const angle = (Math.random() * 2 - 1) * 0.55; // angle vertical maximum d'environ 31 degrés
    ball.vx = pendingServeDirection * ball.speed * Math.cos(angle);
    ball.vy = ball.speed * Math.sin(angle);
  }

  function toggleStart() {
    if (state === 'running') {
      state = 'paused';
      keys.clear();
      pointerSides.clear();
      updateButton();
      updateStatus('Partie en pause.');
      draw();
    } else if (state === 'paused') {
      state = 'running';
      updateButton();
      updateStatus('Reprise de la partie.');
    } else if (state === 'idle') {
      state = 'running';
      setShareVisible(false);
      prepareServe(Math.random() < 0.5 ? 1 : -1);
      updateButton();
      updateStatus("C'est parti !");
      draw();
    } else {
      // Fin de match : nouvelle partie
      resetMatch();
      state = 'running';
      prepareServe(Math.random() < 0.5 ? 1 : -1);
      updateButton();
      updateStatus("C'est parti !");
      draw();
    }
  }

  function endMatch() {
    state = 'gameover';
    keys.clear();
    pointerSides.clear();

    const leftWon = scoreLeft > scoreRight;

    if (isAIMode()) {
      if (leftWon) {
        Site.recordWin('pong');
        Site.unlockAchievement('pong-win');
        if (mode === 'four') Site.unlockAchievement('pong-4');
        Site.sound.play('win');
        setShareVisible(true);
        updateStatus("Bravo ! Tu as battu l'ordinateur " + scoreLeft + ' à ' + scoreRight + '.' + (mode === 'four' ? ' (4 raquettes)' : ''));
      } else {
        Site.recordPlay('pong');
        Site.sound.play('lose');
        updateStatus("Game Over. L'ordinateur gagne " + scoreRight + ' à ' + scoreLeft + '.' + (mode === 'four' ? ' (4 raquettes)' : ''));
      }
    } else {
      Site.sound.play('win');
      updateStatus('Le joueur ' + (leftWon ? 1 : 2) + ' gagne ' + Math.max(scoreLeft, scoreRight) + ' à ' + Math.min(scoreLeft, scoreRight) + '.' + (mode === 'four-two' ? ' (4 raquettes)' : ''));
    }

    updateButton();
    draw();
  }

  // === PHYSIQUE ===
  function clampPaddle(paddle) {
    paddle.y = Math.max(0, Math.min(H - paddleHeight(), paddle.y));
  }

  function predictBallY(targetX) {
    if (ball.vx <= 0) return ball.y;
    const time = (targetX - ball.x) / ball.vx;
    if (time <= 0) return ball.y;

    const y = ball.y + ball.vy * time;
    const minY = ball.r;
    const maxY = H - ball.r;
    const span = maxY - minY;
    let m = (y - minY) % (2 * span);
    if (m < 0) m += 2 * span;
    if (m > span) m = 2 * span - m;
    return minY + m;
  }

  function updateAI(dt) {
    aiTimer -= dt;

    if (aiTimer <= 0) {
      aiTimer = aiSettings.reaction;

      if (ball.vx > 0 && ball.x < rightPaddle.x) {
        const predicted = (aiSettings.predict
          ? predictBallY(rightPaddle.x - ball.r)
          : ball.y) + (Math.random() * 2 - 1) * aiSettings.error;
        if (mode === 'four') {
          // Vise la raquette du haut ou du bas selon la hauteur de la balle.
          aiTargetY = predicted <= H / 2
            ? predicted - PADDLE_H / 2
            : predicted - PADDLE_H - FOUR_GAP - PADDLE_H / 2;
        } else {
          aiTargetY = predicted - PADDLE_H / 2;
        }
      } else {
        aiTargetY = H / 2 - paddleHeight() / 2;
      }
    }

    const maxY = H - paddleHeight();
    const targetY = Math.max(0, Math.min(maxY, aiTargetY));
    const diff = targetY - rightPaddle.y;
    const maxStep = aiSettings.speed * dt;

    if (Math.abs(diff) > 4) {
      rightPaddle.y += Math.max(-maxStep, Math.min(maxStep, diff));
    }
    clampPaddle(rightPaddle);
  }

  function updatePaddles(dt) {
    const aiMode = isAIMode();
    const leftUp = keys.has('w') || keys.has('z') || (aiMode && keys.has('arrowup'));
    const leftDown = keys.has('s') || (aiMode && keys.has('arrowdown'));

    if (leftUp) leftPaddle.y -= PADDLE_SPEED * dt;
    if (leftDown) leftPaddle.y += PADDLE_SPEED * dt;
    clampPaddle(leftPaddle);

    if (!aiMode) {
      const rightUp = keys.has('arrowup');
      const rightDown = keys.has('arrowdown');
      if (rightUp) rightPaddle.y -= PADDLE_SPEED * dt;
      if (rightDown) rightPaddle.y += PADDLE_SPEED * dt;
      clampPaddle(rightPaddle);
    } else {
      updateAI(dt);
    }
  }

  function bounceFromPaddle(paddle, directionX) {
    const relative = Math.max(-1, Math.min(1, (ball.y - (paddle.y + paddle.h / 2)) / (paddle.h / 2)));
    const maxAngle = Math.PI / 3; // 60 degrés maximum
    const angle = relative * maxAngle;

    ball.speed = Math.min(MAX_SPEED, ball.speed * 1.06);
    ball.vx = directionX * ball.speed * Math.cos(angle);
    ball.vy = ball.speed * Math.sin(angle);
    Site.sound.play('paddle');
  }

  function scorePoint(side) {
    if (side === 'left') {
      scoreLeft++;
    } else {
      scoreRight++;
    }
    updateScoreDisplay();
    Site.sound.play('score');
    updateStatus('Score : ' + scoreLeft + ' à ' + scoreRight + '.');

    if (scoreLeft >= WIN_SCORE || scoreRight >= WIN_SCORE) {
      endMatch();
      return;
    }

    // La balle repart vers le joueur qui vient d'encaisser le point.
    prepareServe(side === 'left' ? 1 : -1);
  }

  function updateBall(dt) {
    if (serveTimer > 0) {
      serveTimer -= dt;
      if (serveTimer <= 0) {
        serveTimer = 0;
        launchBall();
      }
      return;
    }

    const previousX = ball.x;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Murs du haut et du bas
    if (ball.y - ball.r < 0) {
      ball.y = ball.r;
      ball.vy = Math.abs(ball.vy);
    } else if (ball.y + ball.r > H) {
      ball.y = H - ball.r;
      ball.vy = -Math.abs(ball.vy);
    }

    // Raquettes de gauche (une seule, ou deux en mode 4 raquettes)
    if (ball.vx < 0) {
      for (const rect of getPaddleRects(leftPaddle)) {
        if (
          previousX - ball.r >= rect.x + rect.w &&
          ball.x - ball.r <= rect.x + rect.w &&
          ball.y + ball.r >= rect.y &&
          ball.y - ball.r <= rect.y + rect.h
        ) {
          ball.x = rect.x + rect.w + ball.r;
          bounceFromPaddle(rect, 1);
          break;
        }
      }
    }

    // Raquettes de droite
    if (ball.vx > 0) {
      for (const rect of getPaddleRects(rightPaddle)) {
        if (
          previousX + ball.r <= rect.x &&
          ball.x + ball.r >= rect.x &&
          ball.y + ball.r >= rect.y &&
          ball.y - ball.r <= rect.y + rect.h
        ) {
          ball.x = rect.x - ball.r;
          bounceFromPaddle(rect, -1);
          break;
        }
      }
    }

    // Point marqué
    if (ball.x + ball.r < 0) {
      scorePoint('right');
      return;
    }
    if (ball.x - ball.r > W) {
      scorePoint('left');
    }
  }

  // === DESSIN ===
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
    const centerX = W / 2;
    const centerY = H / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText(title, centerX, centerY - 16);

    ctx.fillStyle = '#d1d5db';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText(subtitle, centerX, centerY + 24);
  }

  function draw() {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Scores géants en fond
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.font = 'bold 120px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(scoreLeft), W / 2 - 100, 120);
    ctx.fillText(String(scoreRight), W / 2 + 100, 120);

    // Ligne centrale
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 12]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 12);
    ctx.lineTo(W / 2, H - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Raquettes (deux par côté en mode 4 raquettes)
    const leftRects = getPaddleRects(leftPaddle);
    const rightRects = getPaddleRects(rightPaddle);
    const leftColors = leftRects.length > 1 ? ['#4ade80', '#22c55e'] : ['#4ade80'];
    const rightColors = rightRects.length > 1 ? ['#60a5fa', '#3b82f6'] : ['#60a5fa'];

    leftRects.forEach((rect, index) => {
      ctx.fillStyle = leftColors[index] || leftColors[0];
      drawRoundedRect(rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fill();
    });
    rightRects.forEach((rect, index) => {
      ctx.fillStyle = rightColors[index] || rightColors[0];
      drawRoundedRect(rect.x, rect.y, rect.w, rect.h, 6);
      ctx.fill();
    });

    // Balle
    ctx.save();
    ctx.shadowColor = 'rgba(248, 250, 252, 0.7)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Petit message avant le service
    if (state === 'running' && serveTimer > 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Prêt ?', W / 2, H / 2 - 46);
    }

    // Messages selon l'état du jeu
    if (state === 'idle') {
      drawOverlay('Pong', 'Appuie sur Démarrer pour jouer');
    } else if (state === 'paused') {
      drawOverlay('Pause', 'Appuie sur Espace pour reprendre');
    } else if (state === 'gameover') {
      const leftWon = scoreLeft > scoreRight;
      if (isAIMode()) {
        drawOverlay(
          leftWon ? 'Bravo !' : 'Game Over',
          'Score : ' + scoreLeft + ' - ' + scoreRight + ' · Appuie sur Rejouer'
        );
      } else {
        drawOverlay(
          leftWon ? 'Joueur 1 gagne !' : 'Joueur 2 gagne !',
          'Score : ' + scoreLeft + ' - ' + scoreRight + ' · Appuie sur Rejouer'
        );
      }
    }
  }

  function loop(timestamp) {
    if (lastTime === 0) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    if (state === 'running') {
      updatePaddles(dt);
      updateBall(dt);
      draw();
    }

    requestAnimationFrame(loop);
  }

  // === CLAVIER ===
  function handleKeyDown(event) {
    const targetTag = event.target && event.target.tagName;
    if (targetTag === 'SELECT' || targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

    const key = event.key.toLowerCase();

    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      toggleStart();
      return;
    }

    if (key === 'enter' && state === 'gameover') {
      event.preventDefault();
      toggleStart();
      return;
    }

    if (key === 'arrowup' || key === 'arrowdown' || key === 'w' || key === 'z' || key === 's') {
      event.preventDefault();
      keys.add(key);
    }
  }

  function handleKeyUp(event) {
    const key = event.key.toLowerCase();
    keys.delete(key);
  }

  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => {
    keys.clear();
    pointerSides.clear();
  });

  // === TACTILE ET SOURIS (glisser sur le plateau) ===
  function pointerSide(event) {
    if (isAIMode()) return 'left';
    const rect = canvas.getBoundingClientRect();
    return (event.clientX - rect.left) < rect.width / 2 ? 'left' : 'right';
  }

  function movePaddleWithPointer(side, clientY) {
    const rect = canvas.getBoundingClientRect();
    const y = (clientY - rect.top) * (H / rect.height);
    const paddle = side === 'left' ? leftPaddle : rightPaddle;
    const height = paddleHeight();
    paddle.y = Math.max(0, Math.min(H - height, y - height / 2));
    if (state !== 'running') draw();
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    const side = pointerSide(event);
    pointerSides.set(event.pointerId, side);
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (error) {
      // Certains navigateurs ne permettent pas la capture : le glissement marche quand même.
    }
    movePaddleWithPointer(side, event.clientY);
  });

  canvas.addEventListener('pointermove', (event) => {
    const side = pointerSides.get(event.pointerId);
    if (!side) return;
    event.preventDefault();
    movePaddleWithPointer(side, event.clientY);
  });

  function releasePointer(event) {
    pointerSides.delete(event.pointerId);
  }

  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('lostpointercapture', releasePointer);

  // === BOUTONS ET RÉGLAGES ===
  startButton.addEventListener('click', toggleStart);

  shareButton.addEventListener('click', () => {
    Site.shareScore(
      'Pong',
      "J'ai battu l'ordinateur au Pong " + scoreLeft + ' à ' + scoreRight +
        (mode === 'four' ? ' en mode 4 raquettes' : '') + ' sur Guillaume Becker Games !'
    );
  });

  modeSelect.addEventListener('change', () => {
    mode = readMode();
    updateModeUI();
    resetMatch();
  });

  difficultySelect.addEventListener('change', () => {
    aiSettings = AI_SETTINGS[difficultySelect.value] || AI_SETTINGS.normal;
    if (isAIMode()) {
      resetMatch();
    }
  });

  // Pause automatique quand l'onglet passe en arrière-plan ou que le menu s'ouvre.
  document.addEventListener('site:pause', () => {
    if (state === 'running') toggleStart();
  });

  // === INITIALISATION ===
  updateModeUI();
  resetMatch();
  requestAnimationFrame(loop);
});
