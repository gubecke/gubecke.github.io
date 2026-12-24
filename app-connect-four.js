document.addEventListener('DOMContentLoaded', () => {
  const gridContainer = document.getElementById('connect-grid');
  const result = document.getElementById('result');
  const turnInfo = document.getElementById('turn-info');
  const restartButton = document.getElementById('restart-button');
  const undoButton = document.getElementById('undo-button');
  const hintButton = document.getElementById('hint-button');
  const shareButton = document.getElementById('share-button');
  const modeSelect = document.getElementById('mode');
  const difficultySelect = document.getElementById('difficulty');
  const difficultyLabel = document.getElementById('difficulty-label');

  const ROWS = 6;
  const COLS = 7;
  const HUMAN = 1;
  const COMPUTER = 2;
  const AI_DELAY = 450; // millisecondes avant le coup de l'ordinateur
  const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];

  let squares = [];
  let currentPlayer = HUMAN;
  let gameOver = false;
  let aiThinking = false;
  let aiTimeout = null;
  let shareText = '';
  let history = [];
  let hintColumn = null;
  const HISTORY_LIMIT = 20;

  // === GRILLE ET DOM ===

  function buildGrid() {
    gridContainer.innerHTML = '';
    squares = [];

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'connect-cell no-bounce';
        cell.dataset.col = col;
        cell.dataset.row = row;
        cell.setAttribute('aria-label', 'Colonne ' + (col + 1) + ', ligne ' + (row + 1) + ' : vide');
        cell.addEventListener('click', () => handleColumnClick(col));
        gridContainer.appendChild(cell);
        squares.push(cell);
      }
    }
  }

  function cellAt(row, col) {
    return squares[row * COLS + col];
  }

  function getDropRow(col) {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (!cellAt(row, col).classList.contains('taken')) return row;
    }
    return -1;
  }

  function dropPiece(col, player) {
    const row = getDropRow(col);
    if (row === -1) return false;
    const cell = cellAt(row, col);
    cell.classList.add('taken', player === HUMAN ? 'player-one' : 'player-two');
    cell.setAttribute('aria-label', 'Colonne ' + (col + 1) + ', ligne ' + (row + 1) + ' : jeton ' + (player === HUMAN ? 'rouge' : 'jaune'));
    return true;
  }

  function isSolo() {
    return modeSelect.value === 'solo';
  }

  function readGrid() {
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const cell = cellAt(row, col);
        if (cell.classList.contains('player-one')) grid[row][col] = HUMAN;
        else if (cell.classList.contains('player-two')) grid[row][col] = COMPUTER;
      }
    }
    return grid;
  }

  function cloneGrid(grid) {
    return grid.map(row => row.slice());
  }

  // === RÈGLES ===

  function checkWinnerOn(grid) {
    // Horizontales
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col <= COLS - 4; col++) {
        const player = grid[row][col];
        if (player &&
            player === grid[row][col + 1] &&
            player === grid[row][col + 2] &&
            player === grid[row][col + 3]) {
          return player;
        }
      }
    }
    // Verticales
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row <= ROWS - 4; row++) {
        const player = grid[row][col];
        if (player &&
            player === grid[row + 1][col] &&
            player === grid[row + 2][col] &&
            player === grid[row + 3][col]) {
          return player;
        }
      }
    }
    // Diagonales descendantes (haut gauche vers bas droite)
    for (let row = 0; row <= ROWS - 4; row++) {
      for (let col = 0; col <= COLS - 4; col++) {
        const player = grid[row][col];
        if (player &&
            player === grid[row + 1][col + 1] &&
            player === grid[row + 2][col + 2] &&
            player === grid[row + 3][col + 3]) {
          return player;
        }
      }
    }
    // Diagonales montantes (haut droite vers bas gauche)
    for (let row = 0; row <= ROWS - 4; row++) {
      for (let col = 3; col < COLS; col++) {
        const player = grid[row][col];
        if (player &&
            player === grid[row + 1][col - 1] &&
            player === grid[row + 2][col - 2] &&
            player === grid[row + 3][col - 3]) {
          return player;
        }
      }
    }
    return 0;
  }

  function validColumns(grid) {
    const cols = [];
    for (let col = 0; col < COLS; col++) {
      if (grid[0][col] === 0) cols.push(col);
    }
    return cols;
  }

  function nextOpenRow(grid, col) {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (grid[row][col] === 0) return row;
    }
    return -1;
  }

  function orderColumns(cols) {
    return cols.slice().sort((a, b) => COLUMN_ORDER.indexOf(a) - COLUMN_ORDER.indexOf(b));
  }

  // === INTELLIGENCE ARTIFICIELLE ===

  // Toutes les fenêtres de 4 cases alignées.
  function forEachWindow(callback) {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col <= COLS - 4; col++) {
        callback([grid4(row, col), grid4(row, col + 1), grid4(row, col + 2), grid4(row, col + 3)]);
      }
    }
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row <= ROWS - 4; row++) {
        callback([grid4(row, col), grid4(row + 1, col), grid4(row + 2, col), grid4(row + 3, col)]);
      }
    }
    for (let row = 0; row <= ROWS - 4; row++) {
      for (let col = 0; col <= COLS - 4; col++) {
        callback([grid4(row, col), grid4(row + 1, col + 1), grid4(row + 2, col + 2), grid4(row + 3, col + 3)]);
      }
    }
    for (let row = 0; row <= ROWS - 4; row++) {
      for (let col = 3; col < COLS; col++) {
        callback([grid4(row, col), grid4(row + 1, col - 1), grid4(row + 2, col - 2), grid4(row + 3, col - 3)]);
      }
    }
  }

  // Fonction remplacée dynamiquement pendant l'évaluation (grille courante).
  let currentEvalGrid = null;

  function grid4(row, col) {
    return currentEvalGrid[row][col];
  }

  function evaluateGrid(grid) {
    let score = 0;

    // Bonus pour le centre.
    for (let row = 0; row < ROWS; row++) {
      if (grid[row][3] === COMPUTER) score += 3;
      else if (grid[row][3] === HUMAN) score -= 3;
    }

    currentEvalGrid = grid;
    forEachWindow(windowCells => {
      let mine = 0;
      let theirs = 0;
      let empty = 0;
      windowCells.forEach(value => {
        if (value === COMPUTER) mine++;
        else if (value === HUMAN) theirs++;
        else empty++;
      });

      if (mine === 4) score += 1000000;
      else if (theirs === 4) score -= 1000000;
      else if (mine === 3 && empty === 1) score += 100;
      else if (mine === 2 && empty === 2) score += 8;
      else if (theirs === 3 && empty === 1) score -= 150;
      else if (theirs === 2 && empty === 2) score -= 8;
    });
    currentEvalGrid = null;

    return score;
  }

  function minimax(grid, depth, alpha, beta, maximizing) {
    const winner = checkWinnerOn(grid);
    if (winner === COMPUTER) return 1000000 + depth; // gagne le plus vite possible
    if (winner === HUMAN) return -1000000 - depth;

    const cols = orderColumns(validColumns(grid));
    if (depth === 0 || cols.length === 0) return evaluateGrid(grid);

    if (maximizing) {
      let best = -Infinity;
      for (const col of cols) {
        const row = nextOpenRow(grid, col);
        grid[row][col] = COMPUTER;
        best = Math.max(best, minimax(grid, depth - 1, alpha, beta, false));
        grid[row][col] = 0;
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    }

    let best = Infinity;
    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = HUMAN;
      best = Math.min(best, minimax(grid, depth - 1, alpha, beta, true));
      grid[row][col] = 0;
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  function chooseEasyMove(grid) {
    const cols = validColumns(grid);
    return cols[Math.floor(Math.random() * cols.length)];
  }

  function chooseNormalMove(grid) {
    const cols = validColumns(grid);

    // 1. Gagner si possible.
    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = COMPUTER;
      const wins = checkWinnerOn(grid) === COMPUTER;
      grid[row][col] = 0;
      if (wins) return col;
    }

    // 2. Bloquer l'adversaire s'il peut gagner.
    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = HUMAN;
      const blocks = checkWinnerOn(grid) === HUMAN;
      grid[row][col] = 0;
      if (blocks) return col;
    }

    // 3. Sinon, préférer le centre et une heuristique simple.
    let bestScore = -Infinity;
    let bestCols = [];
    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = COMPUTER;
      let score = evaluateGrid(grid);
      if (col === 3) score += 6;
      else if (col === 2 || col === 4) score += 3;
      grid[row][col] = 0;

      if (score > bestScore) {
        bestScore = score;
        bestCols = [col];
      } else if (score === bestScore) {
        bestCols.push(col);
      }
    }
    return bestCols[Math.floor(Math.random() * bestCols.length)];
  }

  function chooseHardMove(grid) {
    const cols = orderColumns(validColumns(grid));
    let bestScore = -Infinity;
    let bestCols = [];

    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = COMPUTER;
      // Profondeur totale de 4 coups (celui-ci compris).
      const score = minimax(grid, 3, -Infinity, Infinity, false);
      grid[row][col] = 0;

      if (score > bestScore) {
        bestScore = score;
        bestCols = [col];
      } else if (score === bestScore) {
        bestCols.push(col);
      }
    }

    if (bestCols.length === 0) return null;
    return bestCols[Math.floor(Math.random() * bestCols.length)];
  }

  function chooseComputerColumn() {
    const grid = readGrid();
    if (validColumns(grid).length === 0) return null;

    const difficulty = difficultySelect.value;
    if (difficulty === 'easy') return chooseEasyMove(grid);
    if (difficulty === 'normal') return chooseNormalMove(grid);
    return chooseHardMove(grid);
  }

  // === ANNULER, INDICE ET SAUVEGARDE ===

  function clearHint() {
    hintColumn = null;
    squares.forEach(cell => cell.classList.remove('hint-column', 'hint-target'));
  }

  function applyHintClasses() {
    if (hintColumn === null) return;
    const targetRow = getDropRow(hintColumn);
    for (let row = 0; row < ROWS; row++) {
      const cell = cellAt(row, hintColumn);
      cell.classList.add('hint-column');
      if (row === targetRow) cell.classList.add('hint-target');
    }
  }

  function canUseHint() {
    if (gameOver || aiThinking) return false;
    if (isSolo() && currentPlayer !== HUMAN) return false;
    return validColumns(readGrid()).length > 0;
  }

  function updateButtons() {
    if (undoButton) undoButton.disabled = history.length === 0 || gameOver;
    if (hintButton) hintButton.disabled = !canUseHint();
  }

  function persistSave() {
    if (!window.Site) return;
    if (gameOver) {
      Site.clearSave('connect-four');
      return;
    }
    const cells = readGrid().flat();
    if (cells.every(value => value === 0)) {
      Site.clearSave('connect-four');
      return;
    }
    Site.saveGame('connect-four', {
      mode: modeSelect.value,
      difficulty: difficultySelect.value,
      cells: cells,
      currentPlayer: currentPlayer
    });
  }

  function wouldWin(grid, col, player) {
    const row = nextOpenRow(grid, col);
    if (row < 0) return false;
    grid[row][col] = player;
    const wins = checkWinnerOn(grid) === player;
    grid[row][col] = 0;
    return wins;
  }

  function chooseHintColumn() {
    const grid = cloneGrid(readGrid());
    const cols = validColumns(grid);
    if (cols.length === 0) return null;
    const player = currentPlayer;
    const opponent = player === HUMAN ? COMPUTER : HUMAN;

    // 1. Colonne gagnante immédiate.
    for (const col of cols) {
      if (wouldWin(grid, col, player)) return col;
    }

    // 2. Bloquer une victoire immédiate de l'adversaire.
    for (const col of cols) {
      if (wouldWin(grid, col, opponent)) return col;
    }

    // 3. Éviter les colonnes qui donnent une victoire immédiate à l'adversaire.
    const safeCols = [];
    for (const col of cols) {
      const row = nextOpenRow(grid, col);
      grid[row][col] = player;
      let givesWin = false;
      for (const other of validColumns(grid)) {
        const otherRow = nextOpenRow(grid, other);
        grid[otherRow][other] = opponent;
        if (checkWinnerOn(grid) === opponent) givesWin = true;
        grid[otherRow][other] = 0;
        if (givesWin) break;
      }
      grid[row][col] = 0;
      if (!givesWin) safeCols.push(col);
    }

    // 4. Colonne centrale, sinon la première colonne non pleine.
    const pool = safeCols.length > 0 ? safeCols : cols;
    if (pool.includes(3)) return 3;
    return pool[0];
  }

  function showHint() {
    if (!canUseHint()) return;
    const col = chooseHintColumn();
    if (col === null) return;
    clearHint();
    hintColumn = col;
    applyHintClasses();
    result.textContent = 'Indice : joue dans la colonne ' + (col + 1) + '.';
    Site.sound.play('click');
    updateButtons();
  }

  function undoMove() {
    if (history.length === 0 || gameOver) return;
    clearTimeout(aiTimeout);
    aiThinking = false;
    const previous = history.pop();

    clearHint();
    result.textContent = '';
    turnInfo.classList.remove('hidden');
    shareText = '';
    shareButton.classList.add('hidden');
    gameOver = false;

    squares.forEach((cell, index) => {
      const row = Math.floor(index / COLS);
      const col = index % COLS;
      const value = previous.cells[index];
      cell.classList.remove('taken', 'player-one', 'player-two');
      let label = 'vide';
      if (value === HUMAN) {
        cell.classList.add('taken', 'player-one');
        label = 'jeton rouge';
      } else if (value === COMPUTER) {
        cell.classList.add('taken', 'player-two');
        label = 'jeton jaune';
      }
      cell.setAttribute('aria-label', 'Colonne ' + (col + 1) + ', ligne ' + (row + 1) + ' : ' + label);
    });

    currentPlayer = previous.currentPlayer;
    updateTurnDisplay();
    persistSave();
    updateButtons();
    Site.sound.play('click');
  }

  // === AFFICHAGE ===

  function setTurnInfo(html) {
    turnInfo.innerHTML = html;
  }

  function updateTurnDisplay() {
    if (currentPlayer === HUMAN) {
      setTurnInfo('Au tour du joueur <strong id="current-player">1</strong> <span id="player-color">(jetons rouges)</span>');
    } else if (isSolo()) {
      setTurnInfo("L'ordinateur réfléchit… <strong id=\"current-player\" class=\"hidden\">2</strong> <span id=\"player-color\">(jetons jaunes)</span>");
    } else {
      setTurnInfo('Au tour du joueur <strong id="current-player">2</strong> <span id="player-color">(jetons jaunes)</span>');
    }
  }

  // === DÉROULEMENT DE LA PARTIE ===

  function handleColumnClick(col) {
    if (gameOver || aiThinking) return;
    if (isSolo() && currentPlayer !== HUMAN) return;
    makeMove(col, currentPlayer);
  }

  function makeMove(col, player) {
    if (getDropRow(col) === -1) return;

    clearHint();
    if (result.textContent.indexOf('Indice :') === 0) result.textContent = '';
    if (!isSolo() || player === HUMAN) {
      history.push({ cells: readGrid().flat(), currentPlayer: currentPlayer });
      if (history.length > HISTORY_LIMIT) history.shift();
    }

    dropPiece(col, player);
    Site.sound.play('drop');

    const winner = checkWinnerOn(readGrid());
    if (winner) {
      finishGame(winner);
      return;
    }

    if (squares.every(cell => cell.classList.contains('taken'))) {
      finishGame(0);
      return;
    }

    currentPlayer = player === HUMAN ? COMPUTER : HUMAN;
    updateTurnDisplay();
    persistSave();

    if (isSolo() && currentPlayer === COMPUTER) {
      scheduleComputerMove();
    }
    updateButtons();
  }

  function scheduleComputerMove() {
    aiThinking = true;
    clearTimeout(aiTimeout);
    updateButtons();
    aiTimeout = setTimeout(() => {
      aiThinking = false;
      if (gameOver || !isSolo() || currentPlayer !== COMPUTER) {
        updateButtons();
        return;
      }
      const col = chooseComputerColumn();
      if (col !== null && col !== undefined) makeMove(col, COMPUTER);
      else updateButtons();
    }, AI_DELAY);
  }

  function finishGame(winner) {
    gameOver = true;
    aiThinking = false;
    clearTimeout(aiTimeout);
    clearHint();
    if (window.Site) Site.clearSave('connect-four');
    turnInfo.classList.add('hidden');
    shareText = '';
    shareButton.classList.add('hidden');

    if (isSolo()) {
      if (winner === HUMAN) {
        result.textContent = 'Le joueur 1 gagne !';
        Site.recordWin('connect-four');
        Site.unlockAchievement('connect4-win');
        const hard = difficultySelect.value === 'hard';
        if (hard) Site.unlockAchievement('connect4-hard');
        Site.sound.play('win');
        shareText = hard
          ? "J'ai battu l'ordinateur à Connect-four en mode Difficile sur Guillaume Becker Games !"
          : "J'ai battu l'ordinateur à Connect-four sur Guillaume Becker Games !";
        shareButton.classList.remove('hidden');
      } else if (winner === COMPUTER) {
        result.textContent = "L'ordinateur gagne !";
        Site.recordPlay('connect-four');
        Site.sound.play('lose');
      } else {
        result.textContent = 'Match nul !';
        Site.recordPlay('connect-four');
        Site.sound.play('draw');
      }
    } else if (winner === HUMAN) {
      result.textContent = 'Le joueur 1 gagne !';
      Site.sound.play('win');
    } else if (winner === COMPUTER) {
      result.textContent = 'Le joueur 2 gagne !';
      Site.sound.play('win');
    } else {
      result.textContent = 'Match nul !';
      Site.sound.play('draw');
    }
    updateButtons();
  }

  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object') return false;
    if (saved.mode !== 'solo' && saved.mode !== 'two') return false;
    if (!['easy', 'normal', 'hard'].includes(saved.difficulty)) return false;
    if (!Array.isArray(saved.cells) || saved.cells.length !== ROWS * COLS) return false;
    if (saved.currentPlayer !== HUMAN && saved.currentPlayer !== COMPUTER) return false;

    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let hasPiece = false;
    for (let index = 0; index < saved.cells.length; index++) {
      const value = saved.cells[index];
      if (value !== 0 && value !== HUMAN && value !== COMPUTER) return false;
      grid[Math.floor(index / COLS)][index % COLS] = value;
      if (value !== 0) hasPiece = true;
    }
    if (!hasPiece) return false;
    if (checkWinnerOn(grid) !== 0) return false;
    if (saved.mode === 'solo' && grid[0].every(value => value !== 0)) return false; // grille pleine

    modeSelect.value = saved.mode;
    difficultySelect.value = saved.difficulty;
    const solo = saved.mode === 'solo';
    difficultySelect.classList.toggle('hidden', !solo);
    difficultyLabel.classList.toggle('hidden', !solo);

    squares.forEach((cell, index) => {
      const row = Math.floor(index / COLS);
      const col = index % COLS;
      const value = saved.cells[index];
      if (value === HUMAN) {
        cell.classList.add('taken', 'player-one');
        cell.setAttribute('aria-label', 'Colonne ' + (col + 1) + ', ligne ' + (row + 1) + ' : jeton rouge');
      } else if (value === COMPUTER) {
        cell.classList.add('taken', 'player-two');
        cell.setAttribute('aria-label', 'Colonne ' + (col + 1) + ', ligne ' + (row + 1) + ' : jeton jaune');
      }
    });

    currentPlayer = saved.currentPlayer;
    gameOver = false;
    aiThinking = false;
    history = [];
    clearHint();
    shareText = '';
    shareButton.classList.add('hidden');
    result.textContent = '';
    turnInfo.classList.remove('hidden');
    updateTurnDisplay();
    updateButtons();
    if (window.Site) Site.showToast('Partie précédente reprise.');
    if (solo && currentPlayer === COMPUTER) scheduleComputerMove();
    return true;
  }

  function resetGame(fresh) {
    clearTimeout(aiTimeout);
    aiThinking = false;
    gameOver = false;
    currentPlayer = HUMAN;
    shareText = '';
    history = [];
    clearHint();
    shareButton.classList.add('hidden');
    result.textContent = '';

    squares.forEach(cell => {
      cell.classList.remove('taken', 'player-one', 'player-two');
      cell.setAttribute('aria-label', 'Colonne ' + (Number(cell.dataset.col) + 1) + ', ligne ' + (Number(cell.dataset.row) + 1) + ' : vide');
    });

    turnInfo.classList.remove('hidden');

    const solo = isSolo();
    difficultySelect.classList.toggle('hidden', !solo);
    difficultyLabel.classList.toggle('hidden', !solo);

    updateTurnDisplay();

    if (!fresh && window.Site) {
      const saved = Site.getSave('connect-four');
      if (saved && restoreGame(saved)) return;
    }
    if (window.Site) Site.clearSave('connect-four');
    updateButtons();
  }

  buildGrid();

  restartButton.addEventListener('click', () => resetGame(true));
  modeSelect.addEventListener('change', () => resetGame(true));
  difficultySelect.addEventListener('change', () => resetGame(true));
  if (undoButton) undoButton.addEventListener('click', undoMove);
  if (hintButton) hintButton.addEventListener('click', showHint);
  shareButton.addEventListener('click', () => {
    if (shareText) Site.shareScore('Connect-four', shareText);
  });

  resetGame();
});
