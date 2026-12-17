document.addEventListener('DOMContentLoaded', () => {
  const boardContainer = document.getElementById('board');
  const statusDisplay = document.getElementById('status');
  const restartButton = document.getElementById('restart-button');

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

  let board = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
  ];
  let currentPlayer = 'X';
  let gameOver = false;

  function setStatus(text, type) {
    statusDisplay.textContent = text;
    statusDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function checkWin(player) {
    for (const line of winningLines) {
      if (line.every(([row, col]) => board[row][col] === player)) {
        return line;
      }
    }
    return null;
  }

  function checkDraw() {
    return board.every(row => row.every(cell => cell !== ''));
  }

  function makeMove(row, col) {
    if (gameOver || board[row][col] !== '') return;

    board[row][col] = currentPlayer;

    const winningCells = checkWin(currentPlayer);
    if (winningCells) {
      gameOver = true;
      displayBoard(winningCells);
      setStatus(currentPlayer + ' a gagné !', '');
      return;
    }

    if (checkDraw()) {
      gameOver = true;
      displayBoard();
      setStatus('Match nul !', 'neutral');
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    displayBoard();
    setStatus('Au tour de ' + currentPlayer, 'neutral');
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

        cell.addEventListener('click', () => makeMove(row, col));
        boardContainer.appendChild(cell);
      }
    }
  }

  function resetGame() {
    board = [
      ['', '', ''],
      ['', '', ''],
      ['', '', '']
    ];
    currentPlayer = 'X';
    gameOver = false;
    displayBoard();
    setStatus('Au tour de X', 'neutral');
  }

  restartButton.addEventListener('click', resetGame);
  resetGame();
});
