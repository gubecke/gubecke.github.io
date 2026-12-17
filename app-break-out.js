document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreDisplay = document.getElementById('score');
  const startButton = document.getElementById('start-button');
  const bestScoreDisplay = document.getElementById('best-score');
  const shareButton = document.getElementById('share-button');

  const W = canvas.width;   // 560
  const H = canvas.height;  // 340

  const paddle = { w: 100, h: 14, x: (W - 100) / 2, y: H - 28, speed: 430 };
  const ball = { x: 0, y: 0, r: 7, vx: 0, vy: 0, speed: 330 };

  const brickCols = 5;
  const brickRows = 3;
  const brickW = 96;
  const brickH = 22;
  const gapX = 8;
  const gapY = 8;
  const brickTop = 44;
  const brickOffsetX = (W - (brickCols * brickW + (brickCols - 1) * gapX)) / 2;
  const brickColors = ['#ef4444', '#f59e0b', '#22c55e'];

  let bricks = [];
  let score = 0;
  let state = 'idle'; // idle, running, paused, gameover, win
  const keys = { left: false, right: false };
  let lastTime = 0;

  function createBricks() {
    bricks = [];
    for (let row = 0; row < brickRows; row++) {
      for (let col = 0; col < brickCols; col++) {
        bricks.push({
          x: brickOffsetX + col * (brickW + gapX),
          y: brickTop + row * (brickH + gapY),
          w: brickW,
          h: brickH,
          color: brickColors[row % brickColors.length],
          alive: true
        });
      }
    }
  }

  function resetBall() {
    ball.x = paddle.x + paddle.w / 2;
    ball.y = paddle.y - ball.r - 1;
    ball.vx = 0;
    ball.vy = 0;
  }

  function launchBall() {
    const angle = (Math.random() - 0.5) * 0.6; // petit angle aléatoire au départ
    ball.vx = ball.speed * Math.sin(angle);
    ball.vy = -ball.speed * Math.cos(angle);
  }

  function updateBestDisplay() {
    const best = Site.getRecord('breakout').best;
    bestScoreDisplay.textContent = best === null ? '0' : String(best);
  }

  function updateButton() {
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

  function resetGame() {
    score = 0;
    scoreDisplay.textContent = '0';
    if (shareButton) shareButton.classList.add('hidden');
    updateBestDisplay();
    paddle.x = (W - paddle.w) / 2;
    createBricks();
    resetBall();
    state = 'idle';
    updateButton();
    draw();
  }

  function toggleStart() {
    if (state === 'running') {
      state = 'paused';
      updateButton();
      draw();
    } else if (state === 'paused') {
      state = 'running';
      updateButton();
    } else if (state === 'idle') {
      state = 'running';
      launchBall();
      updateButton();
    } else {
      resetGame();
      state = 'running';
      launchBall();
      updateButton();
    }
  }

  function endGame(result) {
    state = result;
    keys.left = false;
    keys.right = false;
    Site.saveScore('breakout', score);
    updateBestDisplay();
    if (result === 'win') {
      Site.recordWin('breakout');
      Site.unlockAchievement('breakout-win');
      Site.sound.play('win');
    } else {
      Site.recordPlay('breakout');
      Site.sound.play('lose');
    }
    updateButton();
    if (shareButton) shareButton.classList.remove('hidden');
    draw();
  }

  function updatePaddle(dt) {
    if (keys.left) paddle.x -= paddle.speed * dt;
    if (keys.right) paddle.x += paddle.speed * dt;
    paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));
  }

  function updateBall(dt) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // Murs
    if (ball.x - ball.r < 0) {
      ball.x = ball.r;
      ball.vx = Math.abs(ball.vx);
    }
    if (ball.x + ball.r > W) {
      ball.x = W - ball.r;
      ball.vx = -Math.abs(ball.vx);
    }
    if (ball.y - ball.r < 0) {
      ball.y = ball.r;
      ball.vy = Math.abs(ball.vy);
    }

    // La balle tombe sous le plateau : défaite
    if (ball.y - ball.r > H) {
      endGame('gameover');
      return;
    }

    // Raquette
    if (
      ball.vy > 0 &&
      ball.y + ball.r >= paddle.y &&
      ball.y - ball.r <= paddle.y + paddle.h &&
      ball.x + ball.r >= paddle.x &&
      ball.x - ball.r <= paddle.x + paddle.w
    ) {
      ball.y = paddle.y - ball.r;
      const relative = Math.max(-1, Math.min(1, (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2)));
      const maxAngle = Math.PI / 3; // 60 degrés maximum
      const angle = relative * maxAngle;
      ball.vx = ball.speed * Math.sin(angle);
      ball.vy = -ball.speed * Math.cos(angle);
      Site.sound.play('paddle');
    }

    // Briques
    for (const brick of bricks) {
      if (!brick.alive) continue;

      const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.w));
      const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.h));
      const dx = ball.x - closestX;
      const dy = ball.y - closestY;

      if (dx * dx + dy * dy <= ball.r * ball.r) {
        brick.alive = false;
        score++;
        scoreDisplay.textContent = score;
        Site.sound.play('brick');
        if (score === 1) Site.unlockAchievement('breakout-first');

        const withinX = ball.x > brick.x && ball.x < brick.x + brick.w;
        const withinY = ball.y > brick.y && ball.y < brick.y + brick.h;

        if (withinX && !withinY) {
          ball.vy = -ball.vy;
        } else if (withinY && !withinX) {
          ball.vx = -ball.vx;
        } else {
          ball.vx = -ball.vx;
          ball.vy = -ball.vy;
        }
        break;
      }
    }

    if (bricks.every(brick => !brick.alive)) {
      endGame('win');
    }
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

    // Briques
    bricks.forEach(brick => {
      if (!brick.alive) return;
      ctx.fillStyle = brick.color;
      drawRoundedRect(brick.x, brick.y, brick.w, brick.h, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(brick.x + 4, brick.y + 3, brick.w - 8, 3);
    });

    // Raquette
    ctx.fillStyle = '#e2e8f0';
    drawRoundedRect(paddle.x, paddle.y, paddle.w, paddle.h, 7);
    ctx.fill();

    // Balle
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fill();

    // Messages selon l'état du jeu
    if (state === 'idle') {
      drawOverlay('Break-out', 'Appuie sur Démarrer pour jouer');
    } else if (state === 'paused') {
      drawOverlay('Pause', 'Appuie sur Espace pour reprendre');
    } else if (state === 'gameover') {
      drawOverlay('Game Over', 'Score : ' + score + ' · Appuie sur Rejouer');
    } else if (state === 'win') {
      drawOverlay('Bravo !', 'Toutes les briques sont cassées · Score : ' + score);
    }
  }

  function loop(timestamp) {
    if (lastTime === 0) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    if (state === 'running') {
      updatePaddle(dt);
      updateBall(dt);
      if (state === 'running') draw();
    }

    requestAnimationFrame(loop);
  }

  // === CLAVIER ===
  function handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key === ' ' || event.code === 'Space') {
      event.preventDefault();
      toggleStart();
      return;
    }

    if (key === 'enter' && (state === 'gameover' || state === 'win')) {
      event.preventDefault();
      toggleStart();
      return;
    }

    if (key === 'arrowleft' || key === 'a' || key === 'q') {
      event.preventDefault();
      keys.left = true;
    } else if (key === 'arrowright' || key === 'd') {
      event.preventDefault();
      keys.right = true;
    }
  }

  function handleKeyUp(event) {
    const key = event.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a' || key === 'q') keys.left = false;
    if (key === 'arrowright' || key === 'd') keys.right = false;
  }

  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
  });

  // === SOURIS ET TACTILE ===
  function movePaddleToClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (W / rect.width);
    paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));

    if (state === 'idle') {
      resetBall();
      draw();
    } else if (state === 'paused') {
      draw();
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    movePaddleToClientX(event.clientX);
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (state === 'idle' || state === 'gameover' || state === 'win') {
      toggleStart();
    } else if (state === 'running') {
      movePaddleToClientX(event.clientX);
    }
  });

  // === BOUTON ===
  startButton.addEventListener('click', toggleStart);

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Break-out', "J'ai marqué " + score + ' points à Break-out sur Guillaume Becker Games !');
    });
  }

  // Pause automatique (onglet caché ou menu ouvert).
  document.addEventListener('site:pause', () => {
    if (state === 'running') toggleStart();
  });

  // === INITIALISATION ===
  resetGame();
  requestAnimationFrame(loop);
});
