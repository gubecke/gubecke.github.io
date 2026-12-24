document.addEventListener('DOMContentLoaded', () => {
  // === JEU 2048 ===
  const boardElement = document.getElementById('board');
  const scoreDisplay = document.getElementById('score');
  const bestScoreDisplay = document.getElementById('best-score');
  const messageDisplay = document.getElementById('game-message');
  const newGameButton = document.getElementById('new-game-button');
  const shareButton = document.getElementById('share-button');
  const directionButtons = document.querySelectorAll('.dpad-2048 button');
  const sizeSelect = document.getElementById('size-select');

  const VALID_SIZES = [4, 5, 6];
  const cells = [];
  let size = 4;

  let grid = [];
  let score = 0;
  let bestScore = null; // null = aucun record enregistré
  let gameOver = false;
  let winAnnounced = false;
  let newTile = null; // position de la tuile qui vient d'apparaître
  let mergedTiles = []; // positions des tuiles fusionnées à ce tour
  let dailyMode = null; // date du défi du jour, ou null
  let dailyLocked = false;
  let dailyWon = false;
  let random = Math.random;

  function loadBestScore() {
    const record = window.Site ? Site.getRecord('2048') : null;
    bestScore = record && typeof record.best === 'number' ? record.best : null;
  }

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function updateScoreDisplay() {
    scoreDisplay.textContent = score;
    const bestToShow = bestScore === null ? (score > 0 ? score : null) : Math.max(bestScore, score);
    bestScoreDisplay.textContent = bestToShow === null ? '–' : bestToShow;
  }

  function saveBestIfNeeded() {
    if (score <= 0 || !window.Site) return;
    if (bestScore === null || score > bestScore) {
      const result = Site.saveScore('2048', score);
      if (typeof result.best === 'number') bestScore = result.best;
    }
  }

  function setGridSize(value) {
    size = value;
    boardElement.dataset.size = String(size);
    boardElement.style.setProperty('--size', String(size));
    if (sizeSelect) sizeSelect.value = String(size);
  }

  function buildBoard() {
    boardElement.innerHTML = '';
    cells.length = 0;
    boardElement.dataset.size = String(size);
    boardElement.style.setProperty('--size', String(size));
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const cell = document.createElement('div');
        cell.className = 'cell-2048';
        cell.setAttribute('role', 'gridcell');
        boardElement.appendChild(cell);
        cells.push(cell);
      }
    }
  }

  function addRandomTile() {
    const empty = [];
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (grid[row][col] === 0) empty.push({ row: row, col: col });
      }
    }
    if (empty.length === 0) return;

    const spot = empty[Math.floor(random() * empty.length)];
    grid[spot.row][spot.col] = random() < 0.9 ? 2 : 4;
    newTile = spot;
  }

  function render() {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const cell = cells[row * size + col];
        const value = grid[row][col];

        let className = 'cell-2048';
        if (value > 0) {
          className += ' tile tile-' + (value > 2048 ? 'super' : value);
          if (value >= 10000) className += ' tile-xsmall';
        }
        cell.className = className;
        cell.textContent = value > 0 ? String(value) : '';
        cell.setAttribute(
          'aria-label',
          'Ligne ' + (row + 1) + ', colonne ' + (col + 1) + ' : ' + (value > 0 ? value : 'vide')
        );

        if (value > 0 && newTile && newTile.row === row && newTile.col === col) {
          cell.classList.add('tile-new');
        }
        if (value > 0 && mergedTiles.some(tile => tile.row === row && tile.col === col)) {
          cell.classList.add('tile-merged');
        }
      }
    }
  }

  // Décale une ligne de size valeurs vers son début et fusionne les valeurs égales.
  function slideLine(values) {
    const numbers = values.filter(value => value !== 0);
    const result = [];
    const mergedIndexes = [];
    let gained = 0;

    for (let i = 0; i < numbers.length; i++) {
      if (i + 1 < numbers.length && numbers[i] === numbers[i + 1]) {
        const mergedValue = numbers[i] * 2;
        mergedIndexes.push(result.length);
        result.push(mergedValue);
        gained += mergedValue;
        i++;
      } else {
        result.push(numbers[i]);
      }
    }

    while (result.length < size) result.push(0);
    return { values: result, gained: gained, mergedIndexes: mergedIndexes };
  }

  // Retourne les lignes de coordonnées, prises du bord vers lequel on déplace.
  function getLines(direction) {
    const lines = [];
    if (direction === 'left' || direction === 'right') {
      for (let row = 0; row < size; row++) {
        const line = [];
        for (let step = 0; step < size; step++) {
          const col = direction === 'left' ? step : size - 1 - step;
          line.push({ row: row, col: col });
        }
        lines.push(line);
      }
    } else {
      for (let col = 0; col < size; col++) {
        const line = [];
        for (let step = 0; step < size; step++) {
          const row = direction === 'up' ? step : size - 1 - step;
          line.push({ row: row, col: col });
        }
        lines.push(line);
      }
    }
    return lines;
  }

  function hasTileAtLeast(value) {
    return grid.some(row => row.some(cell => cell >= value));
  }

  function canMove() {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        if (grid[row][col] === 0) return true;
        if (col + 1 < size && grid[row][col] === grid[row][col + 1]) return true;
        if (row + 1 < size && grid[row][col] === grid[row + 1][col]) return true;
      }
    }
    return false;
  }

  function endGame() {
    gameOver = true;
    if (window.Site) Site.clearSave('2048');
    saveBestIfNeeded();
    if (window.Site) Site.recordPlay('2048', score, 'points');
    updateScoreDisplay();
    if (dailyMode) {
      dailyLocked = true;
      if (dailyWon) {
        setMessage('Game Over ! Score : ' + score + ' — Défi du jour réussi !', '');
      } else {
        if (window.Site) Site.saveDailyResult(dailyMode, '2048', false, score);
        setMessage('Game Over ! Score : ' + score + ' — Défi du jour perdu. Reviens demain !', 'error');
      }
    } else {
      setMessage('Game Over ! Score : ' + score, 'error');
    }
    shareButton.classList.remove('hidden');
    if (window.Site) Site.sound.play('lose');
  }

  function move(direction) {
    if (gameOver || dailyLocked) return;

    let moved = false;
    let gained = 0;
    const merged = [];
    newTile = null;

    const lines = getLines(direction);
    lines.forEach(line => {
      const oldValues = line.map(({ row, col }) => grid[row][col]);
      const slid = slideLine(oldValues);

      if (slid.gained > 0) gained += slid.gained;

      line.forEach(({ row, col }, index) => {
        if (grid[row][col] !== slid.values[index]) moved = true;
        grid[row][col] = slid.values[index];
      });

      slid.mergedIndexes.forEach(index => merged.push(line[index]));
    });

    if (!moved) return; // déplacement invalide : rien ne change

    score += gained;
    mergedTiles = merged;
    addRandomTile();
    saveBestIfNeeded();
    updateScoreDisplay();

    if (window.Site) {
      Site.sound.play(gained > 0 ? 'merge' : 'move');
    }

    if (!winAnnounced && hasTileAtLeast(2048)) {
      winAnnounced = true;
      let winText = 'Bravo ! Tu as atteint 2048 ! Continue pour battre ton score.';
      if (window.Site) {
        Site.unlockAchievement('2048-tile');
        if (size === 6) Site.unlockAchievement('2048-6x6');
        Site.sound.play('win');
        Site.celebrate();
        if (dailyMode && !dailyWon) {
          dailyWon = true;
          const saved = Site.saveDailyResult(dailyMode, '2048', true, score);
          const current = saved.streak ? saved.streak.current : 0;
          winText = 'Bravo ! Défi du jour réussi avec ' + score + ' points ! Série : ' + current + ' jour' + (current > 1 ? 's' : '') + '. Continue pour battre ton score.';
          Site.showToast('📅 Défi du jour réussi ! Série : ' + current + ' jour' + (current > 1 ? 's' : ''));
        }
      }
      setMessage(winText, '');
    }

    render();

    if (!canMove()) {
      endGame();
    } else if (!dailyMode && window.Site) {
      Site.saveGame('2048', { size: size, grid: grid, score: score, winAnnounced: winAnnounced });
    }
  }

  // === PARTAGE D'UNE GRILLE ===
  function encodeBoardState() {
    const data = { v: 1, size: size, grid: grid, score: score, won: winAnnounced };
    return btoa(JSON.stringify(data)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBoardState(text) {
    if (typeof text !== 'string' || text.length === 0 || text.length > 2500) return null;
    let parsed;
    try {
      let base64 = text.replace(/-/g, '+').replace(/_/g, '/');
      while (base64.length % 4 !== 0) base64 += '=';
      parsed = JSON.parse(atob(base64));
    } catch (error) {
      return null;
    }
    if (!parsed || typeof parsed !== 'object') return null;
    const savedSize = Number(parsed.size);
    if (!Number.isInteger(savedSize) || !VALID_SIZES.includes(savedSize)) return null;
    if (!Array.isArray(parsed.grid) || parsed.grid.length !== savedSize) return null;
    for (const row of parsed.grid) {
      if (!Array.isArray(row) || row.length !== savedSize) return null;
      for (const value of row) {
        if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 1073741824) return null;
        if (value !== 0 && (value & (value - 1)) !== 0) return null; // puissance de 2
      }
    }
    const savedScore = Number(parsed.score);
    if (!Number.isInteger(savedScore) || savedScore < 0) return null;
    return { size: savedSize, grid: parsed.grid.map(row => row.slice()), score: savedScore, won: !!parsed.won };
  }

  function getShareUrl() {
    return window.location.origin + window.location.pathname + '?state=' + encodeBoardState();
  }

  function loadSharedState(text) {
    const shared = decodeBoardState(text);
    if (!shared || dailyMode) return false;
    setGridSize(shared.size);
    buildBoard();
    grid = shared.grid;
    score = shared.score;
    newTile = null;
    mergedTiles = [];
    dailyLocked = false;
    dailyWon = false;
    random = Math.random;
    winAnnounced = shared.won || hasTileAtLeast(2048);
    loadBestScore();
    updateScoreDisplay();
    shareButton.classList.remove('hidden');
    if (!canMove()) {
      gameOver = true;
      if (window.Site) Site.clearSave('2048');
      setMessage('Partie partagée chargée : grille terminée, score ' + score + '.', 'neutral');
    } else {
      gameOver = false;
      setMessage('Partie partagée chargée. Continue ou clique sur « Nouvelle partie ».', 'neutral');
    }
    render();
    return true;
  }

  // Reprend la partie sauvegardée, si elle est valide.
  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object' || !Array.isArray(saved.grid)) return false;
    const savedSize = saved.size === undefined ? 4 : Number(saved.size);
    if (!Number.isInteger(savedSize) || !VALID_SIZES.includes(savedSize)) return false;
    if (saved.grid.length !== savedSize) return false;
    for (const row of saved.grid) {
      if (!Array.isArray(row) || row.length !== savedSize) return false;
      for (const value of row) {
        if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 1073741824) return false;
        if (value !== 0 && (value & (value - 1)) !== 0) return false; // puissance de 2
      }
    }
    setGridSize(savedSize);
    buildBoard();
    grid = saved.grid.map(row => row.slice());
    if (!canMove()) return false;

    score = typeof saved.score === 'number' && saved.score >= 0 ? saved.score : 0;
    winAnnounced = !!saved.winAnnounced;
    gameOver = false;
    dailyLocked = false;
    dailyWon = false;
    newTile = null;
    mergedTiles = [];
    random = Math.random;

    loadBestScore();
    updateScoreDisplay();
    shareButton.classList.add('hidden');
    setMessage('Partie précédente reprise. Clique sur « Nouvelle partie » pour recommencer.', 'neutral');
    render();
    return true;
  }

  function newGame(options) {
    const fresh = !!(options && options.fresh);
    if (dailyMode) {
      if (sizeSelect) sizeSelect.disabled = true;
      if (size !== 4 || !sizeSelect || sizeSelect.value !== '4') {
        setGridSize(4);
        buildBoard();
      }
    } else if (sizeSelect && !sizeSelect.disabled) {
      const chosen = Number(sizeSelect.value);
      if (VALID_SIZES.includes(chosen) && chosen !== size) {
        setGridSize(chosen);
        buildBoard();
      }
    }
    if (!dailyMode && !fresh && window.Site) {
      const saved = Site.getSave('2048');
      if (saved && restoreGame(saved)) return;
    }
    if (window.Site) Site.clearSave('2048');

    grid = Array.from({ length: size }, () => Array(size).fill(0));
    score = 0;
    gameOver = false;
    winAnnounced = false;
    newTile = null;
    mergedTiles = [];
    dailyLocked = false;
    dailyWon = false;
    random = dailyMode && window.Site ? Site.createRandom('2048-' + dailyMode) : Math.random;

    loadBestScore();
    addRandomTile();
    addRandomTile();
    updateScoreDisplay();

    shareButton.classList.add('hidden');
    setMessage('Fusionne les tuiles pour atteindre 2048 !', 'neutral');

    if (dailyMode && window.Site) {
      const existing = Site.getDailyResult(dailyMode, '2048');
      if (existing) {
        dailyLocked = true;
        if (existing.won) {
          dailyWon = true;
          setMessage('Défi du jour réussi avec ' + (existing.score || 0) + ' points ! Reviens demain pour une nouvelle grille.', '');
          shareButton.classList.remove('hidden');
        } else {
          setMessage('Défi du jour terminé (perdu). Reviens demain pour une nouvelle grille !', 'error');
        }
      } else {
        setMessage('Défi du jour : fusionne les tuiles et atteins 2048 ! Bonne chance !', 'neutral');
      }
    }

    if (window.Site) Site.sound.play('click');
    render();
  }

  // === CLAVIER ===
  const keyDirections = {
    arrowup: 'up',
    arrowdown: 'down',
    arrowleft: 'left',
    arrowright: 'right',
    z: 'up',
    w: 'up',
    q: 'left',
    a: 'left',
    s: 'down',
    d: 'right'
  };

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    const direction = keyDirections[key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  }

  document.addEventListener('keydown', handleKeyDown);

  // === TACTILE (glissement sur le plateau) ===
  let touchStart = null;

  boardElement.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  boardElement.addEventListener('touchend', (event) => {
    if (!touchStart) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    touchStart = null;

    if (Math.abs(deltaX) < 24 && Math.abs(deltaY) < 24) return;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      move(deltaX > 0 ? 'right' : 'left');
    } else {
      move(deltaY > 0 ? 'down' : 'up');
    }
  }, { passive: true });

  // === BOUTONS ===
  directionButtons.forEach(button => {
    button.addEventListener('click', () => move(button.dataset.dir));
  });

  newGameButton.addEventListener('click', () => {
    if (dailyMode) {
      window.location.href = 'index-daily.html';
      return;
    }
    newGame({ fresh: true });
  });

  shareButton.addEventListener('click', () => {
    if (!window.Site) return;
    const text = "J'ai marqué " + score + ' points au 2048 sur Guillaume Becker Games !';
    if (dailyMode) {
      Site.shareScore('2048', text);
    } else {
      Site.shareScore('2048', text, { url: getShareUrl() });
    }
  });

  if (sizeSelect) {
    sizeSelect.addEventListener('change', () => {
      if (dailyMode) {
        sizeSelect.value = String(size);
        return;
      }
      const chosen = Number(sizeSelect.value);
      if (!VALID_SIZES.includes(chosen)) {
        sizeSelect.value = String(size);
        return;
      }
      setGridSize(chosen);
      buildBoard();
      newGame({ fresh: true });
    });
  }

  // === INITIALISATION ===
  if (window.Site) {
    dailyMode = Site.setupDailyBanner('2048');
    if (dailyMode) {
      newGameButton.textContent = 'Retour au défi du jour';
      if (sizeSelect) {
        sizeSelect.value = '4';
        sizeSelect.disabled = true;
      }
      setGridSize(4);
    }
  }
  buildBoard();
  if (dailyMode) {
    newGame();
  } else {
    let sharedParam = null;
    try {
      sharedParam = new URLSearchParams(window.location.search).get('state');
    } catch (error) {
      sharedParam = null;
    }
    if (!(sharedParam && loadSharedState(sharedParam))) {
      if (sharedParam && window.Site) Site.showToast('Lien de partie invalide.');
      newGame();
    }
  }
});
