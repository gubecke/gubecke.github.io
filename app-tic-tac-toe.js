document.addEventListener('DOMContentLoaded', () => {
  const boardContainer = document.getElementById('board');
  const statusDisplay = document.getElementById('status');
  const restartButton = document.getElementById('restart-button');
  const shareButton = document.getElementById('share-button');
  const modeSelect = document.getElementById('mode');
  const difficultySelect = document.getElementById('difficulty');
  const difficultyLabel = document.getElementById('difficulty-label');

  const HUMAN = 'X';
  const COMPUTER = 'O';
  const AI_DELAY = 350; // millisecondes avant le coup de l'ordinateur

  const winningLines = [
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]]
  ];

  let board = emptyBoard();
  let currentPlayer = HUMAN;
  let gameOver = false;
  let aiThinking = false;
  let aiTimeout = null;
  let shareText = '';

  function emptyBoard() {
    return [
      ['', '', ''],
      ['', '', ''],
      ['', '', '']
    ];
  }

  function isSolo() {
    return modeSelect.value === 'solo';
  }

  function setStatus(text, type) {
    statusDisplay.textContent = text;
    statusDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function checkWinOn(grid, player) {
    for (const line of winningLines) {
      if (line.every(([row, col]) => grid[row][col] === player)) {
        return line;
      }
    }
    return null;
  }

  function checkDrawOn(grid) {
    return grid.every(row => row.every(cell => cell !== ''));
  }

  function availableMoves(grid) {
    const moves = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        if (grid[row][col] === '') moves.push({ row: row, col: col });
      }
    }
    return moves;
  }

  // === INTELLIGENCE ARTIFICIELLE ===

  function movePriority(move) {
    if (move.row === 1 && move.col === 1) return 2; // centre
    if (move.row !== 1 && move.col !== 1) return 1; // coin
    return 0; // bord
  }

  function findWinningMove(grid, player) {
    for (const move of availableMoves(grid)) {
      grid[move.row][move.col] = player;
      const wins = checkWinOn(grid, player);
      grid[move.row][move.col] = '';
      if (wins) return move;
    }
    return null;
  }

  // Minimax : renvoie { score } du point de vue de l'ordinateur (O).
  function minimax(grid, player, depth) {
    if (checkWinOn(grid, COMPUTER)) return { score: 10 - depth };
    if (checkWinOn(grid, HUMAN)) return { score: depth - 10 };

    const moves = availableMoves(grid);
    if (moves.length === 0) return { score: 0 };

    let best = null;
    for (const move of moves) {
      grid[move.row][move.col] = player;
      const result = minimax(grid, player === COMPUTER ? HUMAN : COMPUTER, depth + 1);
      grid[move.row][move.col] = '';

      if (!best ||
          (player === COMPUTER && result.score > best.score) ||
          (player === HUMAN && result.score < best.score)) {
        best = { row: move.row, col: move.col, score: result.score };
      }
    }
    return best;
  }

  function chooseImpossibleMove(grid) {
    // Ordre : centre, coins, bords (pour départager les coups de même valeur).
    const moves = availableMoves(grid).sort((a, b) => movePriority(b) - movePriority(a));
    let best = null;

    for (const move of moves) {
      grid[move.row][move.col] = COMPUTER;
      const result = minimax(grid, HUMAN, 1);
      grid[move.row][move.col] = '';

      if (!best || result.score > best.score) {
        best = { row: move.row, col: move.col, score: result.score };
      }
    }
    return best ? { row: best.row, col: best.col } : null;
  }

  function chooseComputerMove() {
    const grid = board.map(row => row.slice());
    const moves = availableMoves(grid);
    if (moves.length === 0) return null;

    const difficulty = difficultySelect.value;

    if (difficulty === 'easy') {
      return moves[Math.floor(Math.random() * moves.length)];
    }

    if (difficulty === 'normal') {
      const winMove = findWinningMove(grid, COMPUTER);
      if (winMove) return winMove;

      const blockMove = findWinningMove(grid, HUMAN);
      if (blockMove) return blockMove;

      const center = moves.find(move => move.row === 1 && move.col === 1);
      if (center) return center;

      const corners = moves.filter(move => move.row !== 1 && move.col !== 1);
      if (corners.length > 0) {
        return corners[Math.floor(Math.random() * corners.length)];
      }
      return moves[Math.floor(Math.random() * moves.length)];
    }

    // Mode Impossible : minimax parfait.
    return chooseImpossibleMove(grid);
  }

  // === DÉROULEMENT DE LA PARTIE ===

  function updateTurnStatus() {
    if (!isSolo()) {
      setStatus('Au tour de ' + currentPlayer, 'neutral');
      return;
    }
    if (currentPlayer === HUMAN) {
      setStatus('Au tour de X', 'neutral');
    } else {
      setStatus("L'ordinateur réfléchit…", 'neutral');
    }
  }

  function scheduleComputerMove() {
    aiThinking = true;
    clearTimeout(aiTimeout);
    aiTimeout = setTimeout(() => {
      aiThinking = false;
      if (gameOver || !isSolo() || currentPlayer !== COMPUTER) return;
      const move = chooseComputerMove();
      if (move) makeMove(move.row, move.col, COMPUTER);
    }, AI_DELAY);
  }

  function handleCellClick(row, col) {
    if (gameOver || aiThinking) return;
    if (isSolo() && currentPlayer !== HUMAN) return;
    if (board[row][col] !== '') return;
    makeMove(row, col, currentPlayer);
  }

  function makeMove(row, col, player) {
    if (gameOver || board[row][col] !== '') return;

    board[row][col] = player;
    Site.sound.play('move');

    const winningCells = checkWinOn(board, player);
    if (winningCells) {
      finishGame(player, winningCells);
      return;
    }

    if (checkDrawOn(board)) {
      finishGame(null);
      return;
    }

    currentPlayer = player === HUMAN ? COMPUTER : HUMAN;
    displayBoard();
    updateTurnStatus();

    if (isSolo() && currentPlayer === COMPUTER) {
      scheduleComputerMove();
    }
  }

  function finishGame(winner, winningCells = []) {
    gameOver = true;
    aiThinking = false;
    clearTimeout(aiTimeout);

    displayBoard(winningCells);
    shareText = '';
    shareButton.classList.add('hidden');

    if (isSolo()) {
      if (winner === HUMAN) {
        setStatus('X a gagné !', '');
        Site.recordWin('tic-tac-toe');
        Site.unlockAchievement('ttt-win');
        Site.sound.play('win');
        shareText = "J'ai battu l'ordinateur au Tic-Tac-Toe sur Guillaume Becker Games !";
        shareButton.classList.remove('hidden');
      } else if (winner === COMPUTER) {
        setStatus("L'ordinateur gagne !", 'error');
        Site.recordPlay('tic-tac-toe');
        Site.sound.play('lose');
      } else {
        setStatus('Match nul !', 'neutral');
        Site.recordPlay('tic-tac-toe');
        Site.sound.play('draw');
        if (difficultySelect.value === 'impossible') {
          Site.unlockAchievement('ttt-unbeatable');
          Site.celebrate();
          shareText = "J'ai fait match nul contre l'ordinateur Impossible au Tic-Tac-Toe sur Guillaume Becker Games !";
          shareButton.classList.remove('hidden');
        }
      }
    } else if (winner) {
      setStatus(winner + ' a gagné !', '');
      Site.sound.play('win');
    } else {
      setStatus('Match nul !', 'neutral');
      Site.sound.play('draw');
    }
  }

  function displayBoard(winningCells = []) {
    boardContainer.innerHTML = '';

    const isWinningCell = (row, col) => winningCells.some(([r, c]) => r === row && c === col);

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cell no-bounce';

        const value = board[row][col];
        cell.textContent = value;
        cell.setAttribute(
          'aria-label',
          'Ligne ' + (row + 1) + ', colonne ' + (col + 1) + ' : ' + (value === '' ? 'vide' : value)
        );

        if (value === 'X') cell.classList.add('x');
        if (value === 'O') cell.classList.add('o');
        if (isWinningCell(row, col)) cell.classList.add('win');

        cell.addEventListener('click', () => handleCellClick(row, col));
        boardContainer.appendChild(cell);
      }
    }
  }

  function resetGame() {
    clearTimeout(aiTimeout);
    aiThinking = false;
    gameOver = false;
    board = emptyBoard();
    currentPlayer = HUMAN;
    shareText = '';
    shareButton.classList.add('hidden');

    const solo = isSolo();
    difficultySelect.classList.toggle('hidden', !solo);
    difficultyLabel.classList.toggle('hidden', !solo);

    displayBoard();
    updateTurnStatus();
  }

  restartButton.addEventListener('click', resetGame);
  modeSelect.addEventListener('change', resetGame);
  difficultySelect.addEventListener('change', resetGame);
  shareButton.addEventListener('click', () => {
    if (shareText) Site.shareScore('Tic-Tac-Toe', shareText);
  });

  resetGame();
});
