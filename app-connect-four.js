document.addEventListener('DOMContentLoaded', () => {
  const squares = document.querySelectorAll('.connect-grid div');
  const result = document.getElementById('result');
  const turnInfo = document.getElementById('turn-info');
  const displayCurrentPlayer = document.getElementById('current-player');
  const playerColor = document.getElementById('player-color');
  const restartButton = document.getElementById('restart-button');

  let currentPlayer = 1;
  let gameOver = false;

  const winningArrays = [
    [0, 1, 2, 3], [41, 40, 39, 38], [7, 8, 9, 10], [34, 33, 32, 31],
    [14, 15, 16, 17], [27, 26, 25, 24], [21, 22, 23, 24], [20, 19, 18, 17],
    [28, 29, 30, 31], [13, 12, 11, 10], [35, 36, 37, 38], [6, 5, 4, 3],
    [0, 7, 14, 21], [41, 34, 27, 20], [1, 8, 15, 22], [40, 33, 26, 19],
    [2, 9, 16, 23], [39, 32, 25, 18], [3, 10, 17, 24], [38, 31, 24, 17],
    [4, 11, 18, 25], [37, 30, 23, 16], [5, 12, 19, 26], [36, 29, 22, 15],
    [6, 13, 20, 27], [35, 28, 21, 14], [0, 8, 16, 24], [41, 33, 25, 17],
    [7, 15, 23, 31], [34, 26, 18, 10], [14, 22, 30, 38], [27, 19, 11, 3],
    [35, 29, 23, 17], [6, 12, 18, 24], [28, 22, 16, 10], [13, 19, 25, 31],
    [21, 15, 9, 3], [20, 26, 32, 38], [36, 30, 24, 18], [5, 11, 17, 23],
    [37, 31, 25, 19], [4, 10, 16, 22], [2, 10, 18, 26], [39, 31, 23, 15],
    [1, 9, 17, 25], [40, 32, 24, 16], [9, 17, 25, 33], [8, 16, 24, 32],
    [11, 17, 23, 29], [12, 18, 24, 30], [1, 2, 3, 4], [5, 4, 3, 2],
    [8, 9, 10, 11], [12, 11, 10, 9], [15, 16, 17, 18], [19, 18, 17, 16],
    [22, 23, 24, 25], [26, 25, 24, 23], [29, 30, 31, 32], [33, 32, 31, 30],
    [36, 37, 38, 39], [40, 39, 38, 37], [7, 14, 21, 28], [8, 15, 22, 29],
    [9, 16, 23, 30], [10, 17, 24, 31], [11, 18, 25, 32], [12, 19, 26, 33],
    [13, 20, 27, 34]
  ];

  function finishGame(message) {
    gameOver = true;
    result.textContent = message;
    turnInfo.classList.add('hidden');
  }

  function checkBoard() {
    for (const idxs of winningArrays) {
      const cells = idxs.map(index => squares[index]);
      if (cells.some(cell => !cell)) continue;

      if (cells.every(cell => cell.classList.contains('player-one'))) {
        finishGame('Le joueur 1 gagne !');
        return;
      }
      if (cells.every(cell => cell.classList.contains('player-two'))) {
        finishGame('Le joueur 2 gagne !');
        return;
      }
    }

    const allTaken = Array.from(squares).every(square => square.classList.contains('taken'));
    if (allTaken) {
      finishGame('Match nul !');
    }
  }

  squares.forEach((square, index) => {
    square.addEventListener('click', () => {
      if (gameOver) return;
      if (square.classList.contains('taken')) return;

      // Le jeton descend : la case juste en dessous doit être prise (ou être le bas de la grille).
      const below = index + 7;
      if (below < squares.length && !squares[below].classList.contains('taken')) return;

      square.classList.add('taken', currentPlayer === 1 ? 'player-one' : 'player-two');

      checkBoard();

      if (!gameOver) {
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        displayCurrentPlayer.textContent = currentPlayer;
        playerColor.textContent = currentPlayer === 1 ? '(jetons rouges)' : '(jetons jaunes)';
      }
    });
  });

  function resetGame() {
    squares.forEach(square => square.classList.remove('taken', 'player-one', 'player-two'));
    currentPlayer = 1;
    gameOver = false;
    result.textContent = '';
    turnInfo.classList.remove('hidden');
    displayCurrentPlayer.textContent = '1';
    playerColor.textContent = '(jetons rouges)';
  }

  restartButton.addEventListener('click', resetGame);
  resetGame();
});
