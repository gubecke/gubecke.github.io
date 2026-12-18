document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // === JEU SUDOKU ===
  const boardElement = document.getElementById('sudoku-board');
  const difficultySelect = document.getElementById('difficulty');
  const timerDisplay = document.getElementById('timer');
  const bestTimeDisplay = document.getElementById('best-time');
  const messageDisplay = document.getElementById('game-message');
  const notesToggle = document.getElementById('notes-toggle');
  const eraseButton = document.getElementById('erase-button');
  const undoButton = document.getElementById('undo-button');
  const hintButton = document.getElementById('hint-button');
  const newGameButton = document.getElementById('new-game-button');
  const shareButton = document.getElementById('share-button');
  const numpadButtons = document.querySelectorAll('.sudoku-numpad button');

  const LEVELS = {
    easy: { label: 'Facile', clues: 40 },
    medium: { label: 'Moyen', clues: 34 },
    hard: { label: 'Difficile', clues: 29 },
    expert: { label: 'Expert', clues: 25 }
  };

  const MAX_HINTS = 3; // nombre d'indices par grille
  const ALL_DIGITS_MASK = 0x3FE; // bits 1 à 9
  const BOX_INDEX = [];
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9);
    const c = i % 9;
    BOX_INDEX[i] = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  }

  let puzzle = []; // grille de départ : 0 = case vide
  let solution = [];
  let values = [];
  let notes = []; // masque de bits par case (bit 1 = chiffre 1, etc.)
  let history = [];
  let cells = [];
  let selectedIndex = null;
  let notesMode = false;
  let difficultyKey = 'easy';
  let seconds = 0;
  let timerId = null;
  let gameOver = false;
  let shareText = '';
  let dailyMode = null;
  let dailyLocked = false;
  let hintsLeft = MAX_HINTS;

  // === OUTILS DE GÉNÉRATION ===

  function shuffle(array, random) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function popcount(value) {
    let count = 0;
    let x = value;
    while (x) {
      x &= x - 1;
      count++;
    }
    return count;
  }

  function digitFromBit(bit) {
    for (let d = 1; d <= 9; d++) {
      if (bit === (1 << d)) return d;
    }
    return 0;
  }

  // Remplit une grille complète valide, au hasard.
  function generateSolution(random) {
    const board = new Array(81).fill(0);
    const rows = new Array(9).fill(0);
    const cols = new Array(9).fill(0);
    const boxes = new Array(9).fill(0);
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

    function fill(position) {
      if (position === 81) return true;
      const row = Math.floor(position / 9);
      const col = position % 9;
      const box = BOX_INDEX[position];
      shuffle(digits, random);
      for (let k = 0; k < 9; k++) {
        const digit = digits[k];
        const bit = 1 << digit;
        if ((rows[row] & bit) || (cols[col] & bit) || (boxes[box] & bit)) continue;
        board[position] = digit;
        rows[row] |= bit;
        cols[col] |= bit;
        boxes[box] |= bit;
        if (fill(position + 1)) return true;
        board[position] = 0;
        rows[row] &= ~bit;
        cols[col] &= ~bit;
        boxes[box] &= ~bit;
      }
      return false;
    }

    fill(0);
    return board;
  }

  // Compte les solutions (s'arrête à limit). Grille avec 0 pour les cases vides.
  function countSolutions(board, limit) {
    const grid = board.slice();
    const rows = new Array(9).fill(0);
    const cols = new Array(9).fill(0);
    const boxes = new Array(9).fill(0);

    for (let i = 0; i < 81; i++) {
      const digit = grid[i];
      if (!digit) continue;
      const bit = 1 << digit;
      rows[Math.floor(i / 9)] |= bit;
      cols[i % 9] |= bit;
      boxes[BOX_INDEX[i]] |= bit;
    }

    let count = 0;

    function search() {
      let bestIndex = -1;
      let bestMask = 0;
      let bestCount = 10;

      for (let i = 0; i < 81; i++) {
        if (grid[i]) continue;
        const used = rows[Math.floor(i / 9)] | cols[i % 9] | boxes[BOX_INDEX[i]];
        const mask = (~used) & ALL_DIGITS_MASK;
        if (mask === 0) return; // impasse
        const countBits = popcount(mask);
        if (countBits < bestCount) {
          bestCount = countBits;
          bestIndex = i;
          bestMask = mask;
          if (countBits === 1) break;
        }
      }

      if (bestIndex === -1) {
        count++;
        return;
      }

      const row = Math.floor(bestIndex / 9);
      const col = bestIndex % 9;
      const box = BOX_INDEX[bestIndex];
      let mask = bestMask;
      while (mask) {
        const bit = mask & -mask;
        mask -= bit;
        const digit = digitFromBit(bit);
        grid[bestIndex] = digit;
        rows[row] |= bit;
        cols[col] |= bit;
        boxes[box] |= bit;
        search();
        grid[bestIndex] = 0;
        rows[row] &= ~bit;
        cols[col] &= ~bit;
        boxes[box] &= ~bit;
        if (count >= limit) return;
      }
    }

    search();
    return count;
  }

  // Retire des cases par paires symétriques en gardant une solution unique.
  function generatePuzzle(levelKey, random) {
    const solved = generateSolution(random);
    const grid = solved.slice();
    const targetClues = (LEVELS[levelKey] || LEVELS.easy).clues;
    let clues = 81;

    const order = [];
    for (let i = 0; i < 81; i++) order.push(i);
    shuffle(order, random);

    for (let k = 0; k < order.length && clues > targetClues; k++) {
      const index = order[k];
      if (grid[index] === 0) continue;
      const mirror = 80 - index;
      const removed = [index];
      if (mirror !== index && grid[mirror] !== 0) removed.push(mirror);

      if (clues - removed.length < targetClues) {
        // Il reste une seule case à retirer : on enlève seulement celle-ci.
        if (clues - 1 < targetClues) continue;
        const backup = grid[index];
        grid[index] = 0;
        if (countSolutions(grid, 2) === 1) {
          clues -= 1;
        } else {
          grid[index] = backup;
        }
        continue;
      }

      const backups = removed.map(idx => grid[idx]);
      removed.forEach(idx => { grid[idx] = 0; });
      if (countSolutions(grid, 2) === 1) {
        clues -= removed.length;
      } else {
        removed.forEach((idx, n) => { grid[idx] = backups[n]; });
      }
    }

    return { puzzle: grid, solution: solved };
  }

  // === AFFICHAGE ===

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerDisplay() {
    timerDisplay.textContent = Site.formatDuration(seconds);
  }

  function startTimer(startFrom) {
    stopTimer();
    seconds = typeof startFrom === 'number' ? startFrom : 0;
    updateTimerDisplay();
    timerId = setInterval(() => {
      seconds++;
      updateTimerDisplay();
    }, 1000);
  }

  function updateBestDisplay() {
    const best = window.Site ? Site.getRecord('sudoku').best : null;
    bestTimeDisplay.textContent = best === null ? '–' : Site.formatDuration(best);
  }

  function updateNotesToggle() {
    notesToggle.classList.toggle('active', notesMode);
    notesToggle.setAttribute('aria-pressed', String(notesMode));
    notesToggle.textContent = notesMode ? '✏️ Notes : activées' : '✏️ Notes : coupées';
  }

  function updateUndoButton() {
    undoButton.disabled = history.length === 0;
  }

  function updateHintButton() {
    hintButton.textContent = '💡 Indice (' + hintsLeft + ')';
    hintButton.disabled = hintsLeft <= 0 || gameOver || dailyLocked;
  }

  function buildBoard() {
    boardElement.innerHTML = '';
    cells = [];
    for (let index = 0; index < 81; index++) {
      const row = Math.floor(index / 9);
      const col = index % 9;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'sudoku-cell no-bounce';
      if (col === 2 || col === 5) cell.classList.add('box-right');
      if (row === 2 || row === 5) cell.classList.add('box-bottom');
      cell.dataset.index = index;
      cell.addEventListener('click', () => {
        if (gameOver || dailyLocked) return;
        selectCell(index, false);
      });
      boardElement.appendChild(cell);
      cells.push(cell);
    }
  }

  function cellAriaLabel(index) {
    const row = Math.floor(index / 9) + 1;
    const col = (index % 9) + 1;
    let text = 'Ligne ' + row + ', colonne ' + col + ' : ';
    if (puzzle[index]) {
      text += values[index] + ', fixe';
    } else if (values[index]) {
      text += values[index];
      if (values[index] !== solution[index]) text += ', erreur';
    } else {
      text += 'vide';
    }
    if (!values[index] && notes[index]) {
      const list = [];
      for (let d = 1; d <= 9; d++) {
        if (notes[index] & (1 << d)) list.push(d);
      }
      if (list.length) text += ', notes : ' + list.join(', ');
    }
    return text;
  }

  function isPeer(a, b) {
    if (a === b) return false;
    const ra = Math.floor(a / 9);
    const ca = a % 9;
    const rb = Math.floor(b / 9);
    const cb = b % 9;
    return ra === rb || ca === cb || (Math.floor(ra / 3) === Math.floor(rb / 3) && Math.floor(ca / 3) === Math.floor(cb / 3));
  }

  function renderCell(index) {
    const cell = cells[index];
    if (!cell) return;
    const value = values[index];
    const given = puzzle[index] !== 0;
    const selectedValue = selectedIndex !== null ? values[selectedIndex] : 0;

    const row = Math.floor(index / 9);
    const col = index % 9;
    let className = 'sudoku-cell no-bounce';
    if (col === 2 || col === 5) className += ' box-right';
    if (row === 2 || row === 5) className += ' box-bottom';
    if (given) className += ' given';
    else if (value) className += ' user';
    if (!given && value && value !== solution[index]) className += ' wrong';
    if (selectedIndex === index) className += ' selected';
    else if (selectedIndex !== null && isPeer(selectedIndex, index)) className += ' peer';
    if (selectedValue && value === selectedValue && selectedIndex !== index) className += ' same-value';

    cell.className = className;
    cell.textContent = '';

    if (value) {
      cell.textContent = String(value);
    } else if (notes[index]) {
      const noteGrid = document.createElement('span');
      noteGrid.className = 'sudoku-notes';
      for (let d = 1; d <= 9; d++) {
        const noteDigit = document.createElement('span');
        noteDigit.textContent = (notes[index] & (1 << d)) ? String(d) : '';
        noteGrid.appendChild(noteDigit);
      }
      cell.appendChild(noteGrid);
    }

    cell.setAttribute('aria-label', cellAriaLabel(index));
    cell.setAttribute('aria-pressed', selectedIndex === index ? 'true' : 'false');
  }

  function renderBoard() {
    for (let index = 0; index < 81; index++) renderCell(index);
  }

  function selectCell(index, focus) {
    if (index < 0 || index > 80) return;
    selectedIndex = index;
    renderBoard();
    if (focus && cells[index]) cells[index].focus();
  }

  // === SAUVEGARDE ===

  function persistSave() {
    if (dailyMode || gameOver || !window.Site) return;
    Site.saveGame('sudoku', {
      difficulty: difficultyKey,
      puzzle: puzzle.slice(),
      solution: solution.slice(),
      values: values.slice(),
      notes: notes.slice(),
      seconds: seconds,
      hintsLeft: hintsLeft
    });
  }

  function pushHistory() {
    history.push({ values: values.slice(), notes: notes.slice() });
    if (history.length > 200) history.shift();
    updateUndoButton();
  }

  // === ACTIONS DU JOUEUR ===

  function clearPeerNotes(index, digit) {
    const bit = 1 << digit;
    for (let other = 0; other < 81; other++) {
      if (other !== index && isPeer(index, other) && !values[other] && (notes[other] & bit)) {
        notes[other] &= ~bit;
      }
    }
  }

  function checkWin() {
    for (let i = 0; i < 81; i++) {
      if (values[i] !== solution[i]) return false;
    }
    winGame();
    return true;
  }

  function winGame() {
    gameOver = true;
    stopTimer();
    updateHintButton();
    const finalSeconds = seconds;
    if (window.Site) Site.clearSave('sudoku');

    const levelLabel = (LEVELS[difficultyKey] || LEVELS.easy).label;
    let messageText = 'Bravo ! Grille terminée en ' + Site.formatDuration(finalSeconds) + ' !';

    if (window.Site) {
      Site.saveScore('sudoku', finalSeconds, true);
      Site.recordWin('sudoku');
      Site.unlockAchievement('sudoku-win');
      if (difficultyKey === 'hard' || difficultyKey === 'expert') {
        Site.unlockAchievement('sudoku-hard');
      }
      if (difficultyKey === 'expert') {
        Site.unlockAchievement('sudoku-expert');
      }
      Site.sound.play('win');
    }

    if (dailyMode) {
      dailyLocked = true;
      const saved = Site.saveDailyResult(dailyMode, 'sudoku', true, finalSeconds);
      const current = saved.streak ? saved.streak.current : 0;
      messageText = 'Défi du jour réussi en ' + Site.formatDuration(finalSeconds) + ' ! Série : ' + current + ' jour' + (current > 1 ? 's' : '') + '.';
    }

    setMessage(messageText, '');
    updateBestDisplay();
    shareText = dailyMode
      ? "J'ai réussi le défi du jour au Sudoku en " + Site.formatDuration(finalSeconds) + ' sur Guillaume Becker Games !'
      : "J'ai terminé une grille de Sudoku niveau " + levelLabel + ' en ' + Site.formatDuration(finalSeconds) + ' sur Guillaume Becker Games !';
    shareButton.classList.remove('hidden');
    renderBoard();
  }

  function inputDigit(digit) {
    if (gameOver || dailyLocked || selectedIndex === null) return;
    const index = selectedIndex;
    if (puzzle[index]) {
      setMessage('Cette case est fixe : choisis une case vide.', 'neutral');
      return;
    }

    if (notesMode) {
      if (values[index]) return;
      pushHistory();
      notes[index] ^= (1 << digit);
      if (window.Site) Site.sound.play('flip');
      persistSave();
      renderBoard();
      return;
    }

    pushHistory();
    if (values[index] === digit) {
      values[index] = 0;
      if (window.Site) Site.sound.play('click');
    } else {
      values[index] = digit;
      notes[index] = 0;
      clearPeerNotes(index, digit);
      if (window.Site) {
        Site.sound.play(digit === solution[index] ? 'move' : 'hit');
      }
    }
    renderBoard();
    if (!checkWin()) {
      persistSave();
      setMessage('Continue ! Les erreurs sont en rouge.', 'neutral');
    }
  }

  function eraseCell() {
    if (gameOver || dailyLocked || selectedIndex === null) return;
    const index = selectedIndex;
    if (puzzle[index]) {
      setMessage('Cette case est fixe : impossible de l’effacer.', 'neutral');
      return;
    }
    if (!values[index] && !notes[index]) return;
    pushHistory();
    values[index] = 0;
    notes[index] = 0;
    if (window.Site) Site.sound.play('click');
    persistSave();
    renderBoard();
  }

  function undo() {
    if (gameOver || dailyLocked || history.length === 0) return;
    const previous = history.pop();
    values = previous.values.slice();
    notes = previous.notes.slice();
    updateUndoButton();
    if (window.Site) Site.sound.play('click');
    persistSave();
    renderBoard();
  }

  function giveHint() {
    if (gameOver || dailyLocked) return;
    if (hintsLeft <= 0) {
      updateHintButton();
      setMessage('Tu as utilisé tous tes indices pour cette grille.', 'neutral');
      return;
    }
    let index = -1;
    if (selectedIndex !== null && !puzzle[selectedIndex] && values[selectedIndex] !== solution[selectedIndex]) {
      index = selectedIndex;
    } else {
      for (let i = 0; i < 81; i++) {
        if (!puzzle[i] && values[i] !== solution[i]) {
          index = i;
          break;
        }
      }
    }
    if (index === -1) {
      setMessage('La grille est déjà correcte !', 'neutral');
      return;
    }
    pushHistory();
    hintsLeft--;
    updateHintButton();
    values[index] = solution[index];
    notes[index] = 0;
    clearPeerNotes(index, solution[index]);
    selectedIndex = index;
    if (window.Site) Site.sound.play('score');
    renderBoard();
    if (!checkWin()) {
      persistSave();
      const rest = hintsLeft > 0
        ? ' Il te reste ' + hintsLeft + ' indice' + (hintsLeft > 1 ? 's' : '') + '.'
        : ' Tu as utilisé tous tes indices.';
      setMessage('Indice placé en ligne ' + (Math.floor(index / 9) + 1) + ', colonne ' + (index % 9 + 1) + '.' + rest, 'neutral');
    }
  }

  function toggleNotesMode() {
    if (gameOver || dailyLocked) return;
    notesMode = !notesMode;
    updateNotesToggle();
    if (window.Site) Site.sound.play('click');
  }

  // === REPRISE D'UNE PARTIE ===

  function isIntArray(value, length) {
    return Array.isArray(value) && value.length === length && value.every(n => Number.isInteger(n));
  }

  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object') return false;
    if (!LEVELS[saved.difficulty]) return false;
    if (!isIntArray(saved.puzzle, 81) || !isIntArray(saved.solution, 81) || !isIntArray(saved.values, 81) || !isIntArray(saved.notes, 81)) return false;
    if (typeof saved.seconds !== 'number' || saved.seconds < 0) return false;

    let complete = true;
    for (let i = 0; i < 81; i++) {
      if (saved.solution[i] < 1 || saved.solution[i] > 9) return false;
      if (saved.puzzle[i] !== 0 && saved.puzzle[i] !== saved.solution[i]) return false;
      if (saved.values[i] < 0 || saved.values[i] > 9) return false;
      if (saved.puzzle[i] !== 0 && saved.values[i] !== saved.puzzle[i]) return false;
      if (saved.values[i] !== saved.solution[i]) complete = false;
      if (saved.notes[i] < 0 || saved.notes[i] > ALL_DIGITS_MASK) return false;
    }
    if (complete) return false;

    difficultyKey = saved.difficulty;
    if (difficultySelect) difficultySelect.value = saved.difficulty;
    puzzle = saved.puzzle.slice();
    solution = saved.solution.slice();
    values = saved.values.slice();
    notes = saved.notes.slice();
    hintsLeft = Number.isInteger(saved.hintsLeft) ? Math.min(MAX_HINTS, Math.max(0, saved.hintsLeft)) : MAX_HINTS;
    history = [];
    updateUndoButton();
    updateHintButton();
    selectedIndex = null;
    notesMode = false;
    updateNotesToggle();
    gameOver = false;
    dailyLocked = false;
    shareButton.classList.add('hidden');
    shareText = '';
    buildBoard();
    updateBestDisplay();
    renderBoard();
    setMessage('Partie précédente reprise. Clique sur « Nouvelle partie » pour recommencer.', 'neutral');
    startTimer(Math.floor(saved.seconds));
    return true;
  }

  // === NOUVELLE PARTIE ===

  function newGame(options) {
    const fresh = !!(options && options.fresh);
    stopTimer();
    gameOver = false;
    dailyLocked = false;
    hintsLeft = MAX_HINTS;
    selectedIndex = null;
    notesMode = false;
    history = [];
    shareText = '';
    shareButton.classList.add('hidden');
    updateNotesToggle();
    updateUndoButton();
    updateHintButton();
    if (difficultySelect) difficultySelect.disabled = false;

    if (dailyMode && window.Site) {
      difficultyKey = 'medium';
      difficultySelect.value = 'medium';
      difficultySelect.disabled = true;
      const generated = generatePuzzle('medium', Site.createRandom('sudoku-' + dailyMode));
      puzzle = generated.puzzle;
      solution = generated.solution;
      values = puzzle.slice();
      notes = new Array(81).fill(0);
      buildBoard();
      updateBestDisplay();
      updateTimerDisplay();

      const existing = Site.getDailyResult(dailyMode, 'sudoku');
      if (existing) {
        dailyLocked = true;
        updateHintButton();
        if (existing.won) {
          shareText = "J'ai réussi le défi du jour au Sudoku en " + Site.formatDuration(existing.score) + ' sur Guillaume Becker Games !';
          shareButton.classList.remove('hidden');
          setMessage('Défi du jour réussi en ' + Site.formatDuration(existing.score) + ' ! Reviens demain pour une nouvelle grille.', '');
        } else {
          setMessage('Défi du jour terminé (perdu). Reviens demain pour une nouvelle grille !', 'error');
        }
        renderBoard();
        return;
      }

      if (window.Site) Site.sound.play('click');
      setMessage('Défi du jour : remplis la grille de niveau moyen. Bonne chance !', 'neutral');
      renderBoard();
      startTimer(0);
      return;
    }

    if (!fresh && window.Site) {
      const saved = Site.getSave('sudoku');
      if (saved && restoreGame(saved)) return;
    }
    if (window.Site) Site.clearSave('sudoku');

    const selectedLevel = difficultySelect ? difficultySelect.value : 'easy';
    difficultyKey = LEVELS[selectedLevel] ? selectedLevel : 'easy';
    const generated = generatePuzzle(difficultyKey, Math.random);
    puzzle = generated.puzzle;
    solution = generated.solution;
    values = puzzle.slice();
    notes = new Array(81).fill(0);
    buildBoard();
    updateBestDisplay();
    renderBoard();
    if (window.Site) Site.sound.play('click');
    setMessage('Remplis les cases vides : un seul chiffre de 1 à 9 par ligne, colonne et carré.', 'neutral');
    startTimer(0);
  }

  // === CLAVIER ===
  document.addEventListener('keydown', (event) => {
    if (gameOver || dailyLocked) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
    const key = event.key;

    if (/^[1-9]$/.test(key)) {
      if (selectedIndex === null) return;
      event.preventDefault();
      inputDigit(Number(key));
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      if (selectedIndex === null) return;
      event.preventDefault();
      eraseCell();
      return;
    }
    if (key === 'n' || key === 'N') {
      event.preventDefault();
      toggleNotesMode();
      return;
    }
    if (key === 'z' || key === 'Z') {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        undo();
      }
      return;
    }

    const moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
    if (moves[key] !== undefined) {
      if (selectedIndex === null) {
        event.preventDefault();
        selectCell(0, true);
        return;
      }
      event.preventDefault();
      let next = selectedIndex;
      if (key === 'ArrowUp' && Math.floor(next / 9) > 0) next -= 9;
      else if (key === 'ArrowDown' && Math.floor(next / 9) < 8) next += 9;
      else if (key === 'ArrowLeft' && next % 9 > 0) next -= 1;
      else if (key === 'ArrowRight' && next % 9 < 8) next += 1;
      selectCell(next, true);
    }
  });

  // === BOUTONS ===
  numpadButtons.forEach(button => {
    button.addEventListener('click', () => inputDigit(Number(button.dataset.number)));
  });
  notesToggle.addEventListener('click', toggleNotesMode);
  eraseButton.addEventListener('click', eraseCell);
  undoButton.addEventListener('click', undo);
  hintButton.addEventListener('click', giveHint);
  shareButton.addEventListener('click', () => {
    if (shareText && window.Site) Site.shareScore('Sudoku', shareText);
  });
  newGameButton.addEventListener('click', () => {
    if (dailyMode) {
      window.location.href = 'index-daily.html';
      return;
    }
    newGame({ fresh: true });
  });
  if (difficultySelect) {
    difficultySelect.addEventListener('change', () => {
      if (dailyMode) return;
      newGame({ fresh: true });
    });
  }

  // Garde la sauvegarde à jour quand la page est quittée.
  window.addEventListener('pagehide', persistSave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persistSave();
  });

  // === INITIALISATION ===
  if (window.Site) {
    dailyMode = Site.setupDailyBanner('sudoku');
    if (dailyMode) newGameButton.textContent = 'Retour au défi du jour';
  }
  buildBoard();
  updateBestDisplay();
  updateNotesToggle();
  updateUndoButton();
  updateHintButton();
  newGame();
});
