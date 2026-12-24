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
  const customOptions = document.getElementById('custom-options');
  const customColsInput = document.getElementById('custom-cols');
  const customRowsInput = document.getElementById('custom-rows');
  const customMinesInput = document.getElementById('custom-mines');
  const customApplyButton = document.getElementById('custom-apply');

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
  let dailyMode = null; // date du défi du jour, ou null
  let dailyLocked = false;

  const CUSTOM_LIMITS = { minSide: 5, maxSide: 20, maxMines: 60 };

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

  function clampInt(value, min, max, fallback) {
    const number = Math.floor(Number(value));
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }

  function updateCustomLimits() {
    if (!customMinesInput) return;
    const cols = clampInt(customColsInput ? customColsInput.value : 10, CUSTOM_LIMITS.minSide, CUSTOM_LIMITS.maxSide, 10);
    const rows = clampInt(customRowsInput ? customRowsInput.value : 10, CUSTOM_LIMITS.minSide, CUSTOM_LIMITS.maxSide, 10);
    customMinesInput.max = String(Math.max(1, Math.min(CUSTOM_LIMITS.maxMines, cols * rows - 9)));
  }

  function updateCustomVisibility() {
    if (!customOptions) return;
    customOptions.classList.toggle('hidden', !!dailyMode || difficultySelect.value !== 'custom');
  }

  function readCustomOptions() {
    const cols = Number(customColsInput ? customColsInput.value : NaN);
    const rows = Number(customRowsInput ? customRowsInput.value : NaN);
    const mines = Number(customMinesInput ? customMinesInput.value : NaN);
    if (!Number.isInteger(cols) || cols < CUSTOM_LIMITS.minSide || cols > CUSTOM_LIMITS.maxSide ||
        !Number.isInteger(rows) || rows < CUSTOM_LIMITS.minSide || rows > CUSTOM_LIMITS.maxSide) {
      return { ok: false, error: 'Largeur et hauteur : choisis un nombre entier entre 5 et 20.' };
    }
    const maxMines = Math.min(CUSTOM_LIMITS.maxMines, cols * rows - 9);
    if (!Number.isInteger(mines) || mines < 1 || mines > maxMines) {
      return { ok: false, error: 'Mines : choisis un nombre entier entre 1 et ' + maxMines + ' pour cette grille.' };
    }
    return { ok: true, cols: cols, rows: rows, mines: mines };
  }

  function updateBoardSize() {
    if (!boardElement || !level) return;
    const maxBoard = Math.min(460, window.innerWidth * 0.92);
    const padding = 12; // 6 px de chaque côté
    const gap = 2;
    const available = maxBoard - padding - (level.cols - 1) * gap;
    const cell = Math.max(20, Math.min(46, Math.floor(available / level.cols)));
    boardElement.style.setProperty('--ms-cols', String(level.cols));
    boardElement.style.setProperty('--ms-rows', String(level.rows));
    boardElement.style.setProperty('--ms-cell', cell + 'px');
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer(startFrom) {
    stopTimer();
    seconds = typeof startFrom === 'number' ? startFrom : 0;
    timerDisplay.textContent = String(seconds);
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
    const random = dailyMode && window.Site ? Site.createRandom('minesweeper-' + dailyMode) : Math.random;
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
      const j = Math.floor(random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }

    positions.slice(0, Math.min(level.mines, positions.length)).forEach(position => {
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

  function buildBoard() {
    boardElement.innerHTML = '';
    updateBoardSize();
    grid = [];
    cells = [];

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
  }

  function persistSave() {
    if (dailyMode || !window.Site) return;
    if (state === 'won' || state === 'lost' || state === 'done') return;
    if (!minesPlaced && flagsUsed === 0) return;
    Site.saveGame('minesweeper', {
      level: level.custom ? 'custom' : difficultySelect.value,
      custom: level.custom ? { rows: level.rows, cols: level.cols, mines: level.mines } : null,
      mines: grid.map(row => row.map(cell => (cell.mine ? 1 : 0))),
      revealed: grid.map(row => row.map(cell => (cell.revealed ? 1 : 0))),
      flagged: grid.map(row => row.map(cell => (cell.flagged ? 1 : 0))),
      minesPlaced: minesPlaced,
      flagsUsed: flagsUsed,
      revealedCount: revealedCount,
      seconds: seconds,
      state: state
    });
  }

  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object' || !saved.level) return false;
    if (saved.state !== 'idle' && saved.state !== 'playing') return false;
    let levelDef = null;
    if (saved.level === 'custom') {
      const custom = saved.custom;
      if (!custom || typeof custom !== 'object') return false;
      const rows = Number(custom.rows);
      const cols = Number(custom.cols);
      const mines = Number(custom.mines);
      if (!Number.isInteger(rows) || rows < CUSTOM_LIMITS.minSide || rows > CUSTOM_LIMITS.maxSide ||
          !Number.isInteger(cols) || cols < CUSTOM_LIMITS.minSide || cols > CUSTOM_LIMITS.maxSide) return false;
      if (!Number.isInteger(mines) || mines < 1 || mines > Math.min(CUSTOM_LIMITS.maxMines, rows * cols - 9)) return false;
      levelDef = { rows: rows, cols: cols, mines: mines, custom: true };
    } else if (LEVELS[saved.level]) {
      levelDef = LEVELS[saved.level];
    } else {
      return false;
    }
    const isGrid = (value) => Array.isArray(value) && value.length === levelDef.rows &&
      value.every(row => Array.isArray(row) && row.length === levelDef.cols && row.every(n => n === 0 || n === 1));
    if (!isGrid(saved.mines) || !isGrid(saved.revealed) || !isGrid(saved.flagged)) return false;
    if (typeof saved.seconds !== 'number' || saved.seconds < 0) return false;

    stopTimer();
    setFlagMode(false);
    difficultySelect.value = levelDef.custom ? 'custom' : saved.level;
    if (levelDef.custom) {
      if (customColsInput) customColsInput.value = String(levelDef.cols);
      if (customRowsInput) customRowsInput.value = String(levelDef.rows);
      if (customMinesInput) customMinesInput.value = String(levelDef.mines);
      updateCustomLimits();
    }
    updateCustomVisibility();
    level = levelDef;
    buildBoard();

    grid.forEach(row => row.forEach(cell => {
      cell.mine = saved.mines[cell.row][cell.col] === 1;
      cell.revealed = saved.revealed[cell.row][cell.col] === 1;
      cell.flagged = saved.flagged[cell.row][cell.col] === 1;
    }));
    grid.forEach(row => row.forEach(cell => {
      if (cell.mine) return;
      let count = 0;
      forEachNeighbor(cell.row, cell.col, (nr, nc) => {
        if (grid[nr][nc].mine) count++;
      });
      cell.adjacent = count;
    }));

    minesPlaced = !!saved.minesPlaced;
    flagsUsed = typeof saved.flagsUsed === 'number' ? saved.flagsUsed : 0;
    revealedCount = typeof saved.revealedCount === 'number' ? saved.revealedCount : 0;
    seconds = Math.floor(saved.seconds);
    finalSeconds = 0;
    state = saved.state;

    grid.forEach(row => row.forEach(cell => renderCell(cell)));
    updateCounters();
    updateBestDisplay();
    timerDisplay.textContent = String(seconds);
    shareButton.classList.add('hidden');
    setMessage('Partie précédente reprise. Clique sur « Nouvelle partie » pour recommencer.', 'neutral');
    if (state === 'playing') startTimer(seconds);
    return true;
  }

  function newGame(options) {
    const fresh = !!(options && options.fresh);
    let custom = null;
    if (!dailyMode && difficultySelect.value === 'custom') {
      custom = readCustomOptions();
      if (!custom.ok) {
        updateCustomVisibility();
        setMessage(custom.error, 'error');
        return;
      }
    }
    stopTimer();
    setFlagMode(false);
    dailyLocked = false;
    const levelKey = dailyMode ? 'medium' : (difficultySelect.value || 'easy');
    if (custom) {
      level = { rows: custom.rows, cols: custom.cols, mines: custom.mines, custom: true };
    } else {
      level = LEVELS[levelKey] || LEVELS.easy;
    }
    grid = [];
    cells = [];
    minesPlaced = false;
    flagsUsed = 0;
    revealedCount = 0;
    seconds = 0;
    finalSeconds = 0;
    state = 'idle';

    shareButton.classList.add('hidden');
    buildBoard();
    updateCounters();
    updateBestDisplay();

    if (dailyMode && window.Site) {
      difficultySelect.value = 'medium';
      difficultySelect.disabled = true;
      updateCustomVisibility();
      // Plateau identique pour tout le monde : mines placées avec la graine du jour.
      placeMines(5, 5);
      const existing = Site.getDailyResult(dailyMode, 'minesweeper');
      if (existing) {
        dailyLocked = true;
        state = 'done';
        if (existing.won) {
          finalSeconds = existing.score || 0;
          setMessage('Défi du jour réussi en ' + finalSeconds + ' secondes ! Reviens demain pour une nouvelle grille.', '');
          shareButton.classList.remove('hidden');
        } else {
          setMessage('Défi du jour terminé (perdu). Reviens demain pour une nouvelle grille !', 'error');
        }
      } else {
        setMessage('Défi du jour : clique sur une case pour commencer. Attention aux mines !', 'neutral');
      }
      return;
    }

    if (!fresh && window.Site) {
      const saved = Site.getSave('minesweeper');
      if (saved && restoreGame(saved)) return;
    }
    if (window.Site) Site.clearSave('minesweeper');
    setMessage('Clique sur une case pour commencer.', 'neutral');
  }

  function toggleFlag(cell) {
    if (dailyLocked) return;
    if (state === 'won' || state === 'lost' || state === 'done') return;
    if (cell.revealed) return;
    if (!cell.flagged && flagsUsed >= level.mines) return;

    cell.flagged = !cell.flagged;
    flagsUsed += cell.flagged ? 1 : -1;
    renderCell(cell);
    updateCounters();
    Site.sound.play('flag');
    persistSave();
  }

  function handleCellClick(cell) {
    if (dailyLocked) return;
    if (state === 'won' || state === 'lost' || state === 'done') return;

    if (flagMode) {
      toggleFlag(cell);
      return;
    }

    revealCell(cell);
  }

  function revealCell(cell) {
    if (dailyLocked) return;
    if (state === 'won' || state === 'lost' || state === 'done') return;
    if (cell.revealed || cell.flagged) return;

    if (!minesPlaced) {
      placeMines(cell.row, cell.col);
      state = 'playing';
      setMessage('Attention aux mines !', 'neutral');
      startTimer();
    } else if (state === 'idle') {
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
    persistSave();
  }

  function checkWin() {
    if (state !== 'playing') return;
    if (revealedCount !== level.rows * level.cols - level.mines) return;

    stopTimer();
    state = 'won';
    if (window.Site) Site.clearSave('minesweeper');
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
    if (!level.custom) {
      Site.saveScore('minesweeper', finalSeconds, true);
    }
    Site.recordWin('minesweeper');
    Site.unlockAchievement('minesweeper-win');
    if (level.custom) Site.unlockAchievement('minesweeper-custom');
    Site.sound.play('win');
    updateBestDisplay();
    if (dailyMode) {
      dailyLocked = true;
      const saved = Site.saveDailyResult(dailyMode, 'minesweeper', true, finalSeconds);
      const current = saved.streak ? saved.streak.current : 0;
      setMessage('Défi du jour réussi en ' + finalSeconds + ' secondes ! Série : ' + current + ' jour' + (current > 1 ? 's' : '') + '.', '');
    } else if (level.custom) {
      setMessage('Gagné en ' + finalSeconds + ' secondes ! Niveau personnalisé réussi.', '');
    } else {
      setMessage('Gagné en ' + finalSeconds + ' secondes !', '');
    }
    shareButton.classList.remove('hidden');
  }

  function loseGame(explodedCell) {
    stopTimer();
    state = 'lost';
    if (window.Site) Site.clearSave('minesweeper');

    grid.forEach(row => row.forEach(cell => {
      if (cell.mine && !cell.flagged) {
        cell.revealed = true;
        renderCell(cell);
      }
    }));

    const explodedButton = getButton(explodedCell);
    if (explodedButton) explodedButton.classList.add('exploded');

    Site.recordPlay('minesweeper', seconds, 'secondes');
    Site.sound.play('boom');
    if (dailyMode) {
      dailyLocked = true;
      Site.saveDailyResult(dailyMode, 'minesweeper', false, seconds);
      setMessage('Perdu ! Tu as touché une mine. Défi du jour perdu : reviens demain !', 'error');
    } else {
      setMessage('Perdu ! Tu as touché une mine.', 'error');
    }
  }

  // Garde le temps à jour si la page est quittée entre deux actions.
  window.addEventListener('pagehide', persistSave);
  window.addEventListener('resize', () => {
    if (grid.length) updateBoardSize();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persistSave();
  });

  // === BOUTONS ===
  flagToggle.addEventListener('click', () => setFlagMode(!flagMode));

  restartButton.addEventListener('click', () => {
    if (dailyMode) {
      window.location.href = 'index-daily.html';
      return;
    }
    newGame({ fresh: true });
  });

  function applyCustomSettings() {
    if (dailyMode) return;
    const custom = readCustomOptions();
    if (!custom.ok) {
      setMessage(custom.error, 'error');
      return;
    }
    newGame({ fresh: true });
  }

  if (customApplyButton) {
    customApplyButton.addEventListener('click', applyCustomSettings);
  }
  [customColsInput, customRowsInput].forEach(input => {
    if (!input) return;
    input.addEventListener('input', updateCustomLimits);
  });
  [customColsInput, customRowsInput, customMinesInput].forEach(input => {
    if (!input) return;
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        applyCustomSettings();
      }
    });
  });

  difficultySelect.addEventListener('change', () => {
    if (dailyMode) return;
    updateCustomVisibility();
    newGame({ fresh: true });
  });

  shareButton.addEventListener('click', () => {
    Site.shareScore('Démineur', "J'ai gagné au Démineur en " + finalSeconds + ' secondes sur Guillaume Becker Games !');
  });

  // === INITIALISATION ===
  if (window.Site) {
    dailyMode = Site.setupDailyBanner('minesweeper');
    if (dailyMode) restartButton.textContent = 'Retour au défi du jour';
  }
  updateCustomLimits();
  updateCustomVisibility();
  newGame();
});
