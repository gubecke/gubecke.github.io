document.addEventListener('DOMContentLoaded', () => {
  // === JEU DÉMINEUR ===
  const boardElement = document.getElementById('board');
  const minesLeftDisplay = document.getElementById('mines-left');
  const timerDisplay = document.getElementById('timer');
  const bestTimeDisplay = document.getElementById('best-time');
  const messageDisplay = document.getElementById('game-message');
  const difficultySelect = document.getElementById('difficulty');
  const flagToggle = document.getElementById('flag-toggle');
  const restartButton = document.getElementById('restart-button');
  const shareButton = document.getElementById('share-button');

  const LEVELS = {
    easy: { rows: 9, cols: 9, mines: 10 },
    medium: { rows: 12, cols: 12, mines: 22 },
    hard: { rows: 14, cols: 14, mines: 34 }
  };

  let level = LEVELS.easy;
  let grid = []; // grid[row][col] = { row, col, mine, revealed, flagged, adjacent }
  let cells = []; // boutons du plateau, dans l'ordre de lecture
  let state = 'idle'; // idle, playing, won, lost
  let minesPlaced = false;
  let flagsUsed = 0;
  let revealedCount = 0;
  let seconds = 0;
  let finalSeconds = 0;
  let timerId = null;
  let flagMode = false;

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function updateBestDisplay() {
    const best = Site.getRecord('minesweeper').best;
    bestTimeDisplay.textContent = best === null ? '–' : best + ' s';
  }

  function updateCounters() {
    minesLeftDisplay.textContent = String(Math.max(0, level.mines - flagsUsed));
    timerDisplay.textContent = String(seconds);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    seconds = 0;
    timerDisplay.textContent = '0';
    timerId = setInterval(() => {
      seconds++;
      timerDisplay.textContent = String(seconds);
    }, 1000);
  }

  function setFlagMode(enabled) {
    flagMode = enabled;
    flagToggle.classList.toggle('active', flagMode);
    flagToggle.setAttribute('aria-pressed', String(flagMode));
    flagToggle.textContent = flagMode ? '🚩 Mode drapeau : activé' : '🚩 Mode drapeau';
  }

  function getButton(cell) {
    return cells[cell.row * level.cols + cell.col];
  }

  function forEachNeighbor(row, col, callback) {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;
        if (nr >= 0 && nr < level.rows && nc >= 0 && nc < level.cols) {
          callback(nr, nc);
        }
      }
    }
  }

  function renderCell(cell) {
    const button = getButton(cell);
    if (!button) return;

    const baseClass = 'ms-cell no-bounce';
    let label = 'Case ligne ' + (cell.row + 1) + ', colonne ' + (cell.col + 1) + ' : ';

    if (cell.revealed) {
      button.className = baseClass + ' revealed' + (cell.mine ? ' mine' : '');
      if (cell.mine) {
        button.textContent = '💣';
        label += 'mine';
      } else if (cell.adjacent > 0) {
        button.textContent = String(cell.adjacent);
        button.classList.add('n' + cell.adjacent);
        label += cell.adjacent + ' mine' + (cell.adjacent > 1 ? 's' : '') + ' autour';
      } else {
        button.textContent = '';
        label += 'vide';
      }
    } else if (cell.flagged) {
      button.className = baseClass + ' flagged';
      button.textContent = '🚩';
      label += 'drapeau';
    } else {
      button.className = baseClass;
      button.textContent = '';
      label += 'cachée';
    }

    button.setAttribute('aria-label', label);
  }

  function placeMines(safeRow, safeCol) {
    const positions = [];

    for (let row = 0; row < level.rows; row++) {
      for (let col = 0; col < level.cols; col++) {
        // La case cliquée et ses 8 voisines ne contiennent jamais de mine.
        if (Math.abs(row - safeRow) <= 1 && Math.abs(col - safeCol) <= 1) continue;
        positions.push({ row, col });
      }
    }

    // Mélange aléatoire (Fisher-Yates)
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }

    positions.slice(0, level.mines).forEach(position => {
      grid[position.row][position.col].mine = true;
    });

    // Calcul des nombres autour des mines
    for (let row = 0; row < level.rows; row++) {
      for (let col = 0; col < level.cols; col++) {
        if (grid[row][col].mine) continue;
        let count = 0;
        forEachNeighbor(row, col, (nr, nc) => {
          if (grid[nr][nc].mine) count++;
        });
        grid[row][col].adjacent = count;
      }
    }

    minesPlaced = true;
  }

  function newGame() {
    stopTimer();
    setFlagMode(false);
    level = LEVELS[difficultySelect.value] || LEVELS.easy;
    grid = [];
    cells = [];
    minesPlaced = false;
    flagsUsed = 0;
    revealedCount = 0;
    seconds = 0;
    finalSeconds = 0;
    state = 'idle';

    shareButton.classList.add('hidden');
    boardElement.innerHTML = '';
    boardElement.style.gridTemplateColumns = 'repeat(' + level.cols + ', 1fr)';
    boardElement.style.gridTemplateRows = 'repeat(' + level.rows + ', 1fr)';

    for (let row = 0; row < level.rows; row++) {
      grid[row] = [];
      for (let col = 0; col < level.cols; col++) {
        const cell = { row: row, col: col, mine: false, revealed: false, flagged: false, adjacent: 0 };
        grid[row][col] = cell;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ms-cell no-bounce';
        button.setAttribute('aria-label', 'Case ligne ' + (row + 1) + ', colonne ' + (col + 1) + ' : cachée');
        button.addEventListener('click', () => handleCellClick(cell));
        button.addEventListener('contextmenu', (event) => {
          event.preventDefault();
          toggleFlag(cell);
        });
        button.addEventListener('keydown', (event) => {
          if (event.key.toLowerCase() === 'f') {
            event.preventDefault();
            toggleFlag(cell);
          }
        });

        cells.push(button);
        boardElement.appendChild(button);
      }
    }

    updateCounters();
    updateBestDisplay();
    setMessage('Clique sur une case pour commencer.', 'neutral');
  }

  function toggleFlag(cell) {
    if (state === 'won' || state === 'lost') return;
    if (cell.revealed) return;
    if (!cell.flagged && flagsUsed >= level.mines) return;

    cell.flagged = !cell.flagged;
    flagsUsed += cell.flagged ? 1 : -1;
    renderCell(cell);
    updateCounters();
    Site.sound.play('flag');
  }

  function handleCellClick(cell) {
    if (state === 'won' || state === 'lost') return;

    if (flagMode) {
      toggleFlag(cell);
      return;
    }

    revealCell(cell);
  }

  function revealCell(cell) {
    if (state === 'won' || state === 'lost') return;
    if (cell.revealed || cell.flagged) return;

    if (!minesPlaced) {
      placeMines(cell.row, cell.col);
      state = 'playing';
      setMessage('Attention aux mines !', 'neutral');
      startTimer();
    }

    if (cell.mine) {
      cell.revealed = true;
      renderCell(cell);
      loseGame(cell);
      return;
    }

    // Révélation en cascade des cases vides
    const queue = [cell];
    let anyRevealed = false;

    while (queue.length > 0) {
      const current = queue.shift();
      if (current.revealed || current.flagged || current.mine) continue;

      current.revealed = true;
      revealedCount++;
      anyRevealed = true;
      renderCell(current);

      if (current.adjacent === 0) {
        forEachNeighbor(current.row, current.col, (nr, nc) => {
          const neighbor = grid[nr][nc];
          if (!neighbor.revealed && !neighbor.flagged && !neighbor.mine) {
            queue.push(neighbor);
          }
        });
      }
    }

    if (anyRevealed) Site.sound.play('flip');
    checkWin();
  }

  function checkWin() {
    if (state !== 'playing') return;
    if (revealedCount !== level.rows * level.cols - level.mines) return;

    stopTimer();
    state = 'won';
    finalSeconds = seconds;

    // Toutes les mines restantes sont marquées d'un drapeau.
    grid.forEach(row => row.forEach(cell => {
      if (cell.mine && !cell.flagged) {
        cell.flagged = true;
        flagsUsed++;
        renderCell(cell);
      }
    }));

    updateCounters();
    Site.saveScore('minesweeper', finalSeconds, true);
    Site.recordWin('minesweeper');
    Site.unlockAchievement('minesweeper-win');
    Site.sound.play('win');
    updateBestDisplay();
    setMessage('Gagné en ' + finalSeconds + ' secondes !', '');
    shareButton.classList.remove('hidden');
  }

  function loseGame(explodedCell) {
    stopTimer();
    state = 'lost';

    grid.forEach(row => row.forEach(cell => {
      if (cell.mine && !cell.flagged) {
        cell.revealed = true;
        renderCell(cell);
      }
    }));

    const explodedButton = getButton(explodedCell);
    if (explodedButton) explodedButton.classList.add('exploded');

    Site.recordPlay('minesweeper');
    Site.sound.play('boom');
    setMessage('Perdu ! Tu as touché une mine.', 'error');
  }

  // === BOUTONS ===
  flagToggle.addEventListener('click', () => setFlagMode(!flagMode));

  restartButton.addEventListener('click', newGame);

  difficultySelect.addEventListener('change', newGame);

  shareButton.addEventListener('click', () => {
    Site.shareScore('Démineur', "J'ai gagné au Démineur en " + finalSeconds + ' secondes sur Guillaume Becker Games !');
  });

  // === INITIALISATION ===
  newGame();
});
