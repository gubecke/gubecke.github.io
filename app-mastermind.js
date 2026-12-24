document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // === JEU MASTERMIND ===
  const attemptsDisplay = document.getElementById('attempts-display');
  const bestScoreDisplay = document.getElementById('best-score');
  const winsDisplay = document.getElementById('wins-display');
  const difficultySelect = document.getElementById('difficulty');
  const messageDisplay = document.getElementById('game-message');
  const currentGuessDisplay = document.getElementById('current-guess');
  const paletteDisplay = document.getElementById('palette');
  const eraseButton = document.getElementById('erase-button');
  const guessButton = document.getElementById('guess-button');
  const historyDisplay = document.getElementById('history');
  const newGameButton = document.getElementById('new-game-button');
  const shareButton = document.getElementById('share-button');
  const codeRevealed = document.getElementById('code-revealed');
  const secretPegsDisplay = document.getElementById('secret-pegs');

  const CODE_LENGTH = 4;

  // Chaque couleur a une forme en plus de sa couleur (accessibilité).
  const COLORS = [
    { id: 'red', label: 'Rouge', shape: '●', symbolLabel: 'cercle' },
    { id: 'blue', label: 'Bleu', shape: '▲', symbolLabel: 'triangle' },
    { id: 'green', label: 'Vert', shape: '■', symbolLabel: 'carré' },
    { id: 'yellow', label: 'Jaune', shape: '★', symbolLabel: 'étoile' },
    { id: 'orange', label: 'Orange', shape: '◆', symbolLabel: 'losange' },
    { id: 'purple', label: 'Violet', shape: '✚', symbolLabel: 'croix' }
  ];

  const DIFFICULTIES = {
    easy: { colorCount: 4, allowRepeats: false, maxAttempts: 10 },
    normal: { colorCount: 6, allowRepeats: false, maxAttempts: 10 },
    hard: { colorCount: 6, allowRepeats: true, maxAttempts: 12 }
  };

  let difficultyKey = 'easy';
  let secret = [];
  let history = []; // { guess: [0..5], exact, misplaced }
  let currentGuess = [];
  let attempts = 0;
  let maxAttempts = 10;
  let gameOver = false;
  let shareText = '';

  // === OUTILS ===

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function plural(count, singular, pluralText) {
    return count > 1 ? pluralText : singular;
  }

  function generateSecret(key, random) {
    const config = DIFFICULTIES[key] || DIFFICULTIES.easy;
    const rng = typeof random === 'function' ? random : Math.random;
    if (config.allowRepeats) {
      const result = [];
      for (let i = 0; i < CODE_LENGTH; i++) {
        result.push(Math.floor(rng() * config.colorCount));
      }
      return result;
    }
    const pool = [];
    for (let i = 0; i < config.colorCount; i++) pool.push(i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, CODE_LENGTH);
  }

  // Feedback : pions bien placés puis pions de la bonne couleur mal placés.
  function computeFeedback(secretCode, guess) {
    let exact = 0;
    const secretCount = new Array(COLORS.length).fill(0);
    const guessCount = new Array(COLORS.length).fill(0);
    for (let i = 0; i < secretCode.length; i++) {
      if (secretCode[i] === guess[i]) {
        exact++;
      } else {
        secretCount[secretCode[i]]++;
        guessCount[guess[i]]++;
      }
    }
    let misplaced = 0;
    for (let c = 0; c < COLORS.length; c++) {
      misplaced += Math.min(secretCount[c], guessCount[c]);
    }
    return { exact: exact, misplaced: misplaced };
  }

  function isValidColorIndex(value, key) {
    const config = DIFFICULTIES[key] || DIFFICULTIES.easy;
    return Number.isInteger(value) && value >= 0 && value < config.colorCount;
  }

  function codeToText(code) {
    return code.map(index => COLORS[index].label).join(', ');
  }

  function createPeg(colorIndex, extraClass) {
    const color = COLORS[colorIndex];
    const peg = document.createElement('span');
    peg.className = 'peg color-' + color.id + (extraClass ? ' ' + extraClass : '');
    peg.dataset.color = color.id;
    peg.textContent = color.shape;
    peg.setAttribute('role', 'img');
    peg.setAttribute('aria-label', color.label);
    peg.title = color.label;
    return peg;
  }

  // === AFFICHAGE ===

  function updateHud() {
    attemptsDisplay.textContent = attempts + ' / ' + maxAttempts;
    if (window.Site) {
      const record = Site.getRecord('mastermind');
      bestScoreDisplay.textContent = record.best === null
        ? '–'
        : record.best + ' ' + plural(record.best, 'essai', 'essais');
      winsDisplay.textContent = String(record.wins);
    }
  }

  function updateControls() {
    eraseButton.disabled = gameOver || currentGuess.length === 0;
    guessButton.disabled = gameOver || currentGuess.length !== CODE_LENGTH;
    const buttons = paletteDisplay.querySelectorAll('button');
    buttons.forEach(button => { button.disabled = gameOver; });
  }

  function renderPalette() {
    const config = DIFFICULTIES[difficultyKey] || DIFFICULTIES.easy;
    paletteDisplay.innerHTML = '';
    paletteDisplay.style.gridTemplateColumns = 'repeat(' + config.colorCount + ', minmax(0, 1fr))';
    paletteDisplay.style.maxWidth = config.colorCount <= 4 ? '260px' : '380px';
    for (let i = 0; i < config.colorCount; i++) {
      const color = COLORS[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'palette-button color-' + color.id;
      button.dataset.index = String(i);
      button.setAttribute('aria-label', 'Ajouter ' + color.label + ' (' + color.symbolLabel + ' ' + color.shape + ')');
      button.title = color.label;
      const shape = document.createElement('span');
      shape.className = 'palette-shape';
      shape.setAttribute('aria-hidden', 'true');
      shape.textContent = color.shape;
      button.appendChild(shape);
      paletteDisplay.appendChild(button);
    }
    updateControls();
  }

  function renderCurrentGuess() {
    currentGuessDisplay.innerHTML = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      const slot = document.createElement('div');
      slot.className = 'guess-slot';
      if (i < currentGuess.length) {
        const peg = createPeg(currentGuess[i]);
        slot.appendChild(peg);
        slot.setAttribute('aria-label', 'Case ' + (i + 1) + ' : ' + COLORS[currentGuess[i]].label);
      } else {
        const empty = document.createElement('span');
        empty.className = 'guess-empty';
        empty.setAttribute('aria-hidden', 'true');
        empty.textContent = '·';
        slot.appendChild(empty);
        slot.setAttribute('aria-label', 'Case ' + (i + 1) + ' : vide');
      }
      currentGuessDisplay.appendChild(slot);
    }
  }

  function renderHistory() {
    historyDisplay.innerHTML = '';
    if (history.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = 'Aucun essai pour l’instant.';
      historyDisplay.appendChild(empty);
      return;
    }

    history.forEach((entry, index) => {
      const row = document.createElement('li');
      row.className = 'history-row';
      const number = document.createElement('span');
      number.className = 'history-number';
      number.textContent = (index + 1) + '.';

      const pegs = document.createElement('div');
      pegs.className = 'history-pegs';
      entry.guess.forEach(colorIndex => {
        pegs.appendChild(createPeg(colorIndex, 'mini'));
      });

      const feedback = document.createElement('div');
      feedback.className = 'feedback';

      const exact = document.createElement('span');
      exact.className = 'fb-exact' + (entry.exact === 0 ? ' zero' : '');
      exact.textContent = '● ' + entry.exact + ' ' + plural(entry.exact, 'bien placé', 'bien placés');

      const misplaced = document.createElement('span');
      misplaced.className = 'fb-misplaced' + (entry.misplaced === 0 ? ' zero' : '');
      misplaced.textContent = '○ ' + entry.misplaced + ' ' + plural(entry.misplaced, 'mal placé', 'mal placés');

      feedback.appendChild(exact);
      feedback.appendChild(misplaced);

      row.setAttribute(
        'aria-label',
        'Essai ' + (index + 1) + ' : ' + codeToText(entry.guess) + '. ' +
        entry.exact + ' ' + plural(entry.exact, 'bien placé', 'bien placés') + ', ' +
        entry.misplaced + ' ' + plural(entry.misplaced, 'mal placé', 'mal placés') + '.'
      );

      row.appendChild(number);
      row.appendChild(pegs);
      row.appendChild(feedback);
      historyDisplay.appendChild(row);
    });
  }

  function renderSecret(show) {
    codeRevealed.classList.toggle('hidden', !show);
    secretPegsDisplay.innerHTML = '';
    if (!show) return;
    secret.forEach(colorIndex => {
      secretPegsDisplay.appendChild(createPeg(colorIndex));
    });
    secretPegsDisplay.setAttribute('aria-label', 'Code secret : ' + codeToText(secret));
  }

  function renderShare(visible) {
    shareButton.classList.toggle('hidden', !visible);
  }

  function render() {
    updateHud();
    renderCurrentGuess();
    renderHistory();
    updateControls();
  }

  // === SAUVEGARDE ===

  function persistSave() {
    if (gameOver || !window.Site) return;
    Site.saveGame('mastermind', {
      difficulty: difficultyKey,
      secret: secret.slice(),
      history: history.map(entry => ({
        guess: entry.guess.slice(),
        exact: entry.exact,
        misplaced: entry.misplaced
      })),
      currentGuess: currentGuess.slice()
    });
  }

  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object') return false;
    const config = DIFFICULTIES[saved.difficulty];
    if (!config) return false;
    if (!Array.isArray(saved.secret) || saved.secret.length !== CODE_LENGTH) return false;
    if (!saved.secret.every(value => isValidColorIndex(value, saved.difficulty))) return false;
    if (!config.allowRepeats) {
      const unique = new Set(saved.secret);
      if (unique.size !== CODE_LENGTH) return false;
    }
    if (!Array.isArray(saved.history) || saved.history.length >= config.maxAttempts) return false;
    if (!Array.isArray(saved.currentGuess) || saved.currentGuess.length > CODE_LENGTH) return false;
    if (!saved.currentGuess.every(value => isValidColorIndex(value, saved.difficulty))) return false;

    const restoredHistory = [];
    for (let i = 0; i < saved.history.length; i++) {
      const entry = saved.history[i];
      if (!entry || typeof entry !== 'object') return false;
      if (!Array.isArray(entry.guess) || entry.guess.length !== CODE_LENGTH) return false;
      if (!entry.guess.every(value => isValidColorIndex(value, saved.difficulty))) return false;
      const computed = computeFeedback(saved.secret, entry.guess);
      if (computed.exact === CODE_LENGTH) return false; // partie déjà gagnée
      if (entry.exact !== computed.exact || entry.misplaced !== computed.misplaced) return false;
      restoredHistory.push({ guess: entry.guess.slice(), exact: computed.exact, misplaced: computed.misplaced });
    }

    difficultyKey = saved.difficulty;
    if (difficultySelect) difficultySelect.value = difficultyKey;
    secret = saved.secret.slice();
    history = restoredHistory;
    currentGuess = saved.currentGuess.slice();
    attempts = history.length;
    maxAttempts = config.maxAttempts;
    gameOver = false;
    shareText = '';
    renderShare(false);
    renderSecret(false);
    renderPalette();
    render();
    setMessage('Partie précédente reprise. Clique sur « Nouvelle partie » pour recommencer.', 'neutral');
    return true;
  }

  // === ACTIONS DU JOUEUR ===

  function addColor(index) {
    if (gameOver) return;
    const config = DIFFICULTIES[difficultyKey] || DIFFICULTIES.easy;
    if (!Number.isInteger(index) || index < 0 || index >= config.colorCount) return;
    if (currentGuess.length >= CODE_LENGTH) {
      setMessage('Ta proposition est complète : valide-la ou efface un pion.', 'neutral');
      return;
    }
    currentGuess.push(index);
    if (window.Site) Site.sound.play('click');
    setMessage('Choisis 4 couleurs puis valide ta proposition.', 'neutral');
    renderCurrentGuess();
    updateControls();
    persistSave();
  }

  function eraseLast() {
    if (gameOver || currentGuess.length === 0) return;
    currentGuess.pop();
    if (window.Site) Site.sound.play('click');
    renderCurrentGuess();
    updateControls();
    persistSave();
  }

  function winGame() {
    gameOver = true;
    if (window.Site) Site.clearSave('mastermind');
    let wins = 0;
    if (window.Site) {
      Site.saveScore('mastermind', attempts, true);
      const record = Site.recordWin('mastermind');
      wins = record ? record.wins : 0;
      Site.unlockAchievement('mastermind-win');
      if (attempts <= 5) Site.unlockAchievement('mastermind-fast');
      if (wins >= 5) Site.unlockAchievement('mastermind-5');
      Site.sound.play('win');
    }
    setMessage('Bravo ! Code trouvé en ' + attempts + ' ' + plural(attempts, 'essai', 'essais') + ' !', '');
    shareText = "J'ai trouvé le code du Mastermind en " + attempts + ' ' + plural(attempts, 'essai', 'essais') + ' sur Guillaume Becker Games !';
    renderShare(true);
    renderSecret(false);
    render();
    renderPalette();
  }

  function loseGame() {
    gameOver = true;
    if (window.Site) {
      Site.clearSave('mastermind');
      Site.recordPlay('mastermind');
      Site.sound.play('lose');
    }
    setMessage('Perdu ! Le code secret était : ' + codeToText(secret) + '.', 'error');
    renderShare(false);
    renderSecret(true);
    render();
    renderPalette();
  }

  function validateGuess() {
    if (gameOver) return;
    if (currentGuess.length !== CODE_LENGTH) {
      setMessage('Choisis 4 couleurs avant de valider.', 'neutral');
      return;
    }
    const guess = currentGuess.slice();
    const result = computeFeedback(secret, guess);
    history.push({ guess: guess, exact: result.exact, misplaced: result.misplaced });
    attempts = history.length;
    currentGuess = [];

    if (result.exact === CODE_LENGTH) {
      if (window.Site) Site.sound.play('match');
      winGame();
      return;
    }

    if (window.Site) Site.sound.play('flip');

    if (attempts >= maxAttempts) {
      renderHistory();
      loseGame();
      return;
    }

    const remaining = maxAttempts - attempts;
    setMessage(
      result.exact + ' ' + plural(result.exact, 'bien placé', 'bien placés') + ', ' +
      result.misplaced + ' ' + plural(result.misplaced, 'mal placé', 'mal placés') + '. ' +
      'Il te reste ' + remaining + ' ' + plural(remaining, 'essai', 'essais') + '.',
      'neutral'
    );
    render();
    persistSave();
  }

  // === NOUVELLE PARTIE ===

  function newGame(options) {
    const fresh = !!(options && options.fresh);
    if (!fresh && window.Site) {
      const saved = Site.getSave('mastermind');
      if (saved && restoreGame(saved)) return;
    }
    if (window.Site) Site.clearSave('mastermind');

    const selected = difficultySelect ? difficultySelect.value : 'easy';
    difficultyKey = DIFFICULTIES[selected] ? selected : 'easy';
    if (difficultySelect) difficultySelect.value = difficultyKey;
    const config = DIFFICULTIES[difficultyKey];
    maxAttempts = config.maxAttempts;
    secret = generateSecret(difficultyKey, Math.random);
    history = [];
    currentGuess = [];
    attempts = 0;
    gameOver = false;
    shareText = '';

    renderShare(false);
    renderSecret(false);
    renderPalette();
    render();
    if (window.Site) Site.sound.play('click');
    setMessage('Choisis 4 couleurs puis valide ta proposition.', 'neutral');
    persistSave();
  }

  // === ÉVÉNEMENTS ===

  paletteDisplay.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-index]');
    if (!button) return;
    addColor(Number(button.dataset.index));
  });

  eraseButton.addEventListener('click', eraseLast);
  guessButton.addEventListener('click', validateGuess);

  shareButton.addEventListener('click', () => {
    if (!shareText || !window.Site) return;
    Site.shareScore('Mastermind', shareText, { url: window.location.origin + window.location.pathname });
  });

  newGameButton.addEventListener('click', () => newGame({ fresh: true }));

  if (difficultySelect) {
    difficultySelect.addEventListener('change', () => newGame({ fresh: true }));
  }

  document.addEventListener('keydown', (event) => {
    const tag = event.target && event.target.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (/^[1-6]$/.test(event.key)) {
      event.preventDefault();
      addColor(Number(event.key) - 1);
      return;
    }
    if (event.key === 'Backspace') {
      if (gameOver || currentGuess.length === 0) return;
      event.preventDefault();
      eraseLast();
      return;
    }
    if (event.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A') {
      event.preventDefault();
      validateGuess();
    }
  });

  // Garde la sauvegarde à jour quand la page est quittée.
  window.addEventListener('pagehide', persistSave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persistSave();
  });

  // === INITIALISATION ===
  newGame();

  // Pour les tests automatisés uniquement (fonctions pures).
  window.SiteMastermind = {
    computeFeedback: computeFeedback,
    generateSecret: generateSecret,
    DIFFICULTIES: DIFFICULTIES,
    COLORS: COLORS
  };
});
