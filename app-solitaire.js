document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // === JEU SOLITAIRE (KLONDIKE) ===
  const timerDisplay = document.getElementById('timer');
  const bestTimeDisplay = document.getElementById('best-time');
  const winsDisplay = document.getElementById('wins');
  const drawModeSelect = document.getElementById('draw-mode');
  const messageDisplay = document.getElementById('game-message');
  const stockPile = document.getElementById('stock-pile');
  const wastePile = document.getElementById('waste-pile');
  const tableauElement = document.getElementById('tableau');
  const foundationWrappers = Array.from(document.querySelectorAll('.foundation-wrap'));
  const newGameButton = document.getElementById('new-game-button');
  const undoButton = document.getElementById('undo-button');
  const shareButton = document.getElementById('share-button');

  const SUITS = ['S', 'H', 'D', 'C'];
  const SUIT_SYMBOLS = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const SUIT_NAMES = { S: 'pique', H: 'cœur', D: 'carreau', C: 'trèfle' };
  const RANK_LABELS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const RANK_NAMES = { 1: 'As', 11: 'Valet', 12: 'Dame', 13: 'Roi' };
  const MAX_HISTORY = 50;

  let stock = [];
  let waste = [];
  let tableau = [[], [], [], [], [], [], []];
  let foundations = [[], [], [], []];
  let drawCount = 1;
  let seconds = 0;
  let timerId = null;
  let started = false;
  let gameOver = false;
  let history = [];
  let selection = null; // { zone: 'waste' } | { zone: 'tableau', col, index } | { zone: 'foundation', pile }
  let shareText = '';
  let lastClick = { key: '', time: 0 };

  // === OUTILS ===

  function isRed(card) {
    return card.suit === 'H' || card.suit === 'D';
  }

  function rankLabel(rank) {
    return RANK_LABELS[rank] || String(rank);
  }

  function rankName(rank) {
    return RANK_NAMES[rank] || String(rank);
  }

  function cardLabel(card) {
    return rankName(card.rank) + ' de ' + SUIT_NAMES[card.suit];
  }

  function cloneCard(card) {
    return { suit: card.suit, rank: card.rank, faceUp: card.faceUp };
  }

  function cloneZones(zones) {
    return {
      stock: zones.stock.map(cloneCard),
      waste: zones.waste.map(cloneCard),
      tableau: zones.tableau.map(col => col.map(cloneCard)),
      foundations: zones.foundations.map(pile => pile.map(cloneCard))
    };
  }

  function zonesSnapshot() {
    return cloneZones({ stock: stock, waste: waste, tableau: tableau, foundations: foundations });
  }

  function setMessage(text, type) {
    messageDisplay.textContent = text || '';
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  // Détecte un double-clic (ou double-tap) même si le plateau est redessiné entre les deux clics.
  function isDoubleClick(key) {
    const now = Date.now();
    const isDouble = lastClick.key === key && (now - lastClick.time) <= 450;
    if (isDouble) {
      lastClick = { key: '', time: 0 };
      return true;
    }
    lastClick = { key: key, time: now };
    return false;
  }

  function formatSeconds(total) {
    if (window.Site && Site.formatDuration) return Site.formatDuration(total);
    const safe = Math.max(0, Math.floor(Number(total) || 0));
    return Math.floor(safe / 60) + ':' + String(safe % 60).padStart(2, '0');
  }

  // === CHRONOMMÈTRE ET AFFICHAGE ===

  function updateTimerDisplay() {
    timerDisplay.textContent = formatSeconds(seconds);
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer(fromSeconds) {
    stopTimer();
    seconds = Math.max(0, Math.floor(Number(fromSeconds) || 0));
    updateTimerDisplay();
    timerId = setInterval(() => {
      seconds++;
      updateTimerDisplay();
    }, 1000);
  }

  function beginAction() {
    if (!started) {
      started = true;
      startTimer(seconds);
    }
  }

  function updateBestDisplay() {
    const record = window.Site ? Site.getRecord('solitaire') : { best: null, wins: 0 };
    bestTimeDisplay.textContent = record.best === null ? '–' : formatSeconds(record.best);
    if (winsDisplay) winsDisplay.textContent = String(record.wins || 0);
  }

  function updateUndoButton() {
    undoButton.disabled = gameOver || history.length === 0;
  }

  // === VALIDATION D'UN ÉTAT SAUVEGARDÉ ===

  function isValidCard(card) {
    return !!card && typeof card === 'object' &&
      SUITS.indexOf(card.suit) !== -1 &&
      Number.isInteger(card.rank) && card.rank >= 1 && card.rank <= 13 &&
      typeof card.faceUp === 'boolean';
  }

  function validateZones(zones) {
    if (!zones || typeof zones !== 'object') return false;
    const zStock = zones.stock;
    const zWaste = zones.waste;
    const zTableau = zones.tableau;
    const zFoundations = zones.foundations;
    if (!Array.isArray(zStock) || !Array.isArray(zWaste) || !Array.isArray(zTableau) ||
        zTableau.length !== 7 || !Array.isArray(zFoundations) || zFoundations.length !== 4) {
      return false;
    }

    const seen = new Set();
    function addCard(card) {
      if (!isValidCard(card)) return false;
      const key = card.suit + ':' + card.rank;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }

    for (const card of zStock) {
      if (!addCard(card) || card.faceUp) return false;
    }
    for (const card of zWaste) {
      if (!addCard(card) || !card.faceUp) return false;
    }

    for (let col = 0; col < 7; col++) {
      const pile = zTableau[col];
      if (!Array.isArray(pile)) return false;
      let seenFaceUp = false;
      for (let i = 0; i < pile.length; i++) {
        const card = pile[i];
        if (!addCard(card)) return false;
        if (card.faceUp) seenFaceUp = true;
        else if (seenFaceUp) return false;
        if (i > 0) {
          const prev = pile[i - 1];
          if (prev.faceUp && card.faceUp) {
            if (prev.rank !== card.rank + 1 || isRed(prev) === isRed(card)) return false;
          }
        }
      }
      if (pile.length > 0 && !pile[pile.length - 1].faceUp) return false;
    }

    for (let f = 0; f < 4; f++) {
      const pile = zFoundations[f];
      if (!Array.isArray(pile)) return false;
      for (let i = 0; i < pile.length; i++) {
        const card = pile[i];
        if (!addCard(card) || !card.faceUp || card.suit !== SUITS[f] || card.rank !== i + 1) return false;
      }
    }

    return seen.size === 52;
  }

  function restoreGame(saved) {
    if (!saved || typeof saved !== 'object') return false;
    if (saved.drawCount !== 1 && saved.drawCount !== 3) return false;
    if (!validateZones(saved)) return false;
    if (typeof saved.seconds !== 'number' || !Number.isFinite(saved.seconds) || saved.seconds < 0) return false;
    if (typeof saved.started !== 'boolean') return false;
    if (!Array.isArray(saved.history)) return false;

    const restoredHistory = [];
    const first = Math.max(0, saved.history.length - MAX_HISTORY);
    for (let i = first; i < saved.history.length; i++) {
      const snap = saved.history[i];
      if (validateZones(snap)) restoredHistory.push(cloneZones(snap));
    }

    drawCount = saved.drawCount;
    drawModeSelect.value = String(drawCount);
    const zones = cloneZones(saved);
    stock = zones.stock;
    waste = zones.waste;
    tableau = zones.tableau;
    foundations = zones.foundations;
    seconds = Math.floor(saved.seconds);
    started = saved.started;
    gameOver = false;
    history = restoredHistory;
    selection = null;
    lastClick = { key: '', time: 0 };
    shareText = '';
    shareButton.classList.add('hidden');
    updateUndoButton();
    updateBestDisplay();
    updateTimerDisplay();
    render();
    setMessage('Partie précédente reprise. Clique sur « Nouvelle partie » pour recommencer.', 'neutral');
    if (started) startTimer(seconds);
    else stopTimer();
    return true;
  }

  function persistSave() {
    if (!window.Site || gameOver || !started) return;
    Site.saveGame('solitaire', {
      drawCount: drawCount,
      stock: stock.map(cloneCard),
      waste: waste.map(cloneCard),
      tableau: tableau.map(col => col.map(cloneCard)),
      foundations: foundations.map(pile => pile.map(cloneCard)),
      seconds: seconds,
      started: started,
      history: history.map(cloneZones)
    });
  }

  // === NOUVELLE PARTIE ===

  function newGame() {
    if (started && !gameOver && window.Site) Site.recordPlay('solitaire');
    stopTimer();
    drawCount = Number(drawModeSelect.value) === 3 ? 3 : 1;
    seconds = 0;
    started = false;
    gameOver = false;
    history = [];
    selection = null;
    lastClick = { key: '', time: 0 };
    shareText = '';
    if (window.Site) Site.clearSave('solitaire');
    shareButton.classList.add('hidden');

    const deck = [];
    SUITS.forEach(suit => {
      for (let rank = 1; rank <= 13; rank++) deck.push({ suit: suit, rank: rank, faceUp: false });
    });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }

    tableau = [[], [], [], [], [], [], []];
    let index = 0;
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row <= col; row++) {
        const card = deck[index++];
        card.faceUp = row === col;
        tableau[col].push(card);
      }
    }
    stock = deck.slice(index).map(cloneCard);
    waste = [];
    foundations = [[], [], [], []];

    updateTimerDisplay();
    updateUndoButton();
    updateBestDisplay();
    render();
    if (window.Site) Site.sound.play('click');
    setMessage('Clique sur le talon pour piocher une carte.', 'neutral');
  }

  // === RENDU ===

  function createCardButton(card, options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card ' + (card.faceUp ? (isRed(card) ? 'red' : 'black') : 'back') + (options.selected ? ' selected' : '');
    if (options.focusKey) button.dataset.focusKey = options.focusKey;
    if (options.ariaLabel) button.setAttribute('aria-label', options.ariaLabel);

    if (card.faceUp) {
      const corner = document.createElement('span');
      corner.className = 'card-corner';
      corner.setAttribute('aria-hidden', 'true');
      const rankSpan = document.createElement('span');
      rankSpan.className = 'card-rank';
      rankSpan.textContent = rankLabel(card.rank);
      const suitSpan = document.createElement('span');
      suitSpan.className = 'card-suit';
      suitSpan.textContent = SUIT_SYMBOLS[card.suit];
      corner.appendChild(rankSpan);
      corner.appendChild(suitSpan);

      const center = document.createElement('span');
      center.className = 'card-center';
      center.setAttribute('aria-hidden', 'true');
      center.textContent = SUIT_SYMBOLS[card.suit];

      button.appendChild(corner);
      button.appendChild(center);
    }

    if (options.onClick) button.addEventListener('click', options.onClick);
    return button;
  }

  function renderStock() {
    stockPile.innerHTML = '';
    if (stock.length > 0) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card back';
      button.dataset.focusKey = 'stock';
      button.setAttribute('aria-label', 'Talon, ' + stock.length + ' carte' + (stock.length > 1 ? 's' : '') + '. Clique pour piocher.');
      button.addEventListener('click', drawFromStock);
      stockPile.appendChild(button);
    } else {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card-empty stock-empty';
      button.dataset.focusKey = 'stock';
      button.textContent = '↻';
      button.setAttribute('aria-label', waste.length > 0 ? 'Talon vide. Clique pour retourner la défausse.' : 'Talon et défausse vides.');
      button.addEventListener('click', drawFromStock);
      stockPile.appendChild(button);
    }
  }

  function renderWaste() {
    wastePile.innerHTML = '';
    if (waste.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'card-empty waste-empty';
      empty.setAttribute('aria-hidden', 'true');
      empty.textContent = '♦';
      wastePile.appendChild(empty);
      return;
    }
    const card = waste[waste.length - 1];
    const selected = !!(selection && selection.zone === 'waste');
    const button = createCardButton(card, {
      selected: selected,
      focusKey: 'waste',
      ariaLabel: cardLabel(card) + ', défausse' + (selected ? ', sélectionnée' : ''),
      onClick: onWasteClick
    });
    wastePile.appendChild(button);
  }

  function renderFoundations() {
    foundationWrappers.forEach((wrapper, fIndex) => {
      wrapper.innerHTML = '';
      const pile = foundations[fIndex];
      const selected = !!(selection && selection.zone === 'foundation' && selection.pile === fIndex);
      if (pile.length === 0) {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.className = 'card-empty foundation-empty';
        empty.dataset.focusKey = 'foundation-' + fIndex;
        empty.textContent = SUIT_SYMBOLS[SUITS[fIndex]];
        empty.setAttribute('aria-label', 'Fondation ' + SUIT_NAMES[SUITS[fIndex]] + ' vide');
        empty.addEventListener('click', () => onFoundationClick(fIndex, false));
        wrapper.appendChild(empty);
      } else {
        const top = pile[pile.length - 1];
        const button = createCardButton(top, {
          selected: selected,
          focusKey: 'foundation-' + fIndex,
          ariaLabel: 'Fondation ' + SUIT_NAMES[SUITS[fIndex]] + ', ' + cardLabel(top) + (selected ? ', sélectionnée' : ''),
          onClick: () => onFoundationClick(fIndex, true)
        });
        wrapper.appendChild(button);
      }
    });
  }

  function renderTableau() {
    tableauElement.innerHTML = '';
    for (let col = 0; col < 7; col++) {
      const column = document.createElement('div');
      column.className = 'solitaire-column';
      column.dataset.col = String(col);
      const pile = tableau[col];

      if (pile.length === 0) {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.className = 'card-empty column-empty';
        empty.dataset.focusKey = 'col-' + col;
        empty.setAttribute('aria-label', 'Colonne ' + (col + 1) + ' vide');
        empty.addEventListener('click', () => onColumnClick(col));
        column.appendChild(empty);
      } else {
        pile.forEach((card, index) => {
          const selected = !!(selection && selection.zone === 'tableau' && selection.col === col && index >= selection.index);
          const button = createCardButton(card, {
            selected: selected,
            focusKey: 'tab-' + col + '-' + index,
            ariaLabel: (card.faceUp ? cardLabel(card) : 'Carte face cachée') + ', colonne ' + (col + 1) + ', position ' + (index + 1) + (selected ? ', sélectionnée' : ''),
            onClick: () => onTableauCardClick(col, index)
          });
          column.appendChild(button);
        });
      }
      tableauElement.appendChild(column);
    }
  }

  function render() {
    const active = document.activeElement;
    const focusKey = active && active.dataset ? active.dataset.focusKey : null;

    renderStock();
    renderWaste();
    renderFoundations();
    renderTableau();

    if (focusKey) {
      const target = document.querySelector('[data-focus-key="' + focusKey + '"]');
      if (target && target.focus) target.focus({ preventScroll: true });
    }
  }

  // === RÈGLES ET DÉPLACEMENTS ===

  function topOf(pile) {
    return pile.length > 0 ? pile[pile.length - 1] : null;
  }

  function canPlaceOnFoundation(card, fIndex) {
    if (!card || card.suit !== SUITS[fIndex]) return false;
    const pile = foundations[fIndex];
    if (pile.length === 0) return card.rank === 1;
    return pile.length < 13 && card.rank === pile[pile.length - 1].rank + 1;
  }

  function canPlaceOnTableau(card, col) {
    const pile = tableau[col];
    if (pile.length === 0) return card.rank === 13;
    const top = pile[pile.length - 1];
    return top.faceUp && top.rank === card.rank + 1 && isRed(top) !== isRed(card);
  }

  function isSequence(col, index) {
    const pile = tableau[col];
    if (index < 0 || index >= pile.length || !pile[index].faceUp) return false;
    for (let i = index; i < pile.length; i++) {
      if (!pile[i].faceUp) return false;
      if (i > index) {
        const prev = pile[i - 1];
        const cur = pile[i];
        if (prev.rank !== cur.rank + 1 || isRed(prev) === isRed(cur)) return false;
      }
    }
    return true;
  }

  function selectionCards() {
    if (!selection) return null;
    if (selection.zone === 'waste') {
      return waste.length > 0 ? waste.slice(-1) : null;
    }
    if (selection.zone === 'foundation') {
      const pile = foundations[selection.pile];
      return pile && pile.length > 0 ? pile.slice(-1) : null;
    }
    if (selection.zone === 'tableau') {
      const pile = tableau[selection.col];
      if (!pile || selection.index < 0 || selection.index >= pile.length) return null;
      if (!isSequence(selection.col, selection.index)) return null;
      return pile.slice(selection.index);
    }
    return null;
  }

  function pushHistory() {
    history.push(zonesSnapshot());
    if (history.length > MAX_HISTORY) history.shift();
    updateUndoButton();
  }

  function flipTableauTop(col) {
    const pile = tableau[col];
    if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
      pile[pile.length - 1].faceUp = true;
    }
  }

  function checkWin() {
    const won = foundations.every(pile => pile.length === 13);
    if (won) winGame();
    return won;
  }

  function winGame() {
    gameOver = true;
    stopTimer();
    selection = null;
    if (window.Site) Site.clearSave('solitaire');

    const timeText = formatSeconds(seconds);
    if (window.Site) {
      Site.saveScore('solitaire', seconds, true);
      Site.recordWin('solitaire');
      Site.unlockAchievement('solitaire-win');
      if (drawCount === 3) Site.unlockAchievement('solitaire-draw3');
      Site.sound.play('win');
    }

    shareText = "J'ai réussi une partie de Solitaire en " + timeText + ' sur Guillaume Becker Games !';
    shareButton.classList.remove('hidden');
    setMessage('Bravo ! Partie terminée en ' + timeText + ' !', '');
    updateBestDisplay();
    updateUndoButton();
  }

  function drawFromStock() {
    if (gameOver) return;
    if (stock.length === 0 && waste.length === 0) {
      setMessage('Le talon et la défausse sont vides.', 'neutral');
      return;
    }

    pushHistory();
    beginAction();
    selection = null;
    lastClick = { key: '', time: 0 };

    if (stock.length > 0) {
      const count = Math.min(drawCount, stock.length);
      const drawn = stock.splice(stock.length - count, count);
      drawn.forEach(card => {
        card.faceUp = true;
        waste.push(card);
      });
      if (window.Site) Site.sound.play('flip');
      setMessage(count > 1 ? 'Cartes piochées.' : 'Carte piochée.', 'neutral');
    } else {
      stock = waste.slice().reverse().map(card => ({ suit: card.suit, rank: card.rank, faceUp: false }));
      waste = [];
      if (window.Site) Site.sound.play('flip');
      setMessage('Talon retourné.', 'neutral');
    }

    updateUndoButton();
    render();
    persistSave();
  }

  function tryMoveSelectionToColumn(col) {
    if (!selection) return false;
    const cards = selectionCards();
    if (!cards || cards.length === 0) return false;
    if (selection.zone === 'tableau' && selection.col === col) return false;
    if (!canPlaceOnTableau(cards[0], col)) return false;

    pushHistory();
    beginAction();

    if (selection.zone === 'waste') {
      waste.pop();
    } else if (selection.zone === 'foundation') {
      foundations[selection.pile].pop();
    } else {
      const source = tableau[selection.col];
      source.splice(selection.index, cards.length);
      flipTableauTop(selection.col);
    }
    cards.forEach(card => tableau[col].push(card));

    selection = null;
    lastClick = { key: '', time: 0 };
    if (window.Site) Site.sound.play('move');
    setMessage('', 'neutral');
    updateUndoButton();
    render();
    if (!checkWin()) persistSave();
    return true;
  }

  function tryMoveSelectionToFoundation(fIndex) {
    if (!selection) return false;
    const cards = selectionCards();
    if (!cards || cards.length !== 1) return false;
    const card = cards[0];
    if (!canPlaceOnFoundation(card, fIndex)) return false;
    if (selection.zone === 'foundation' && selection.pile === fIndex) return false;

    pushHistory();
    beginAction();

    if (selection.zone === 'waste') {
      waste.pop();
    } else if (selection.zone === 'foundation') {
      foundations[selection.pile].pop();
    } else {
      const source = tableau[selection.col];
      source.splice(selection.index, 1);
      flipTableauTop(selection.col);
    }
    foundations[fIndex].push(card);

    selection = null;
    lastClick = { key: '', time: 0 };
    if (window.Site) Site.sound.play('drop');
    setMessage('', 'neutral');
    updateUndoButton();
    render();
    if (!checkWin()) persistSave();
    return true;
  }

  function autoFoundationFrom(zone, col) {
    if (gameOver) return;
    let card = null;
    if (zone === 'waste') {
      card = topOf(waste);
    } else if (zone === 'tableau') {
      const pile = tableau[col];
      const top = topOf(pile);
      card = top && top.faceUp ? top : null;
    }
    if (!card) return;

    const fIndex = SUITS.indexOf(card.suit);
    if (fIndex === -1 || !canPlaceOnFoundation(card, fIndex)) {
      setMessage('Cette carte ne peut pas aller sur sa fondation pour le moment.', 'neutral');
      return;
    }

    pushHistory();
    beginAction();
    if (zone === 'waste') {
      waste.pop();
    } else {
      tableau[col].pop();
      flipTableauTop(col);
    }
    foundations[fIndex].push(card);

    selection = null;
    lastClick = { key: '', time: 0 };
    if (window.Site) Site.sound.play('drop');
    setMessage('', 'neutral');
    updateUndoButton();
    render();
    if (!checkWin()) persistSave();
  }

  // === CLICS DU JOUEUR ===

  function selectTableauCard(col, index) {
    if (!isSequence(col, index)) {
      setMessage('Cette carte ne peut pas être déplacée.', 'neutral');
      return;
    }
    selection = { zone: 'tableau', col: col, index: index };
    if (window.Site) Site.sound.play('click');
    setMessage('Carte sélectionnée. Choisis une destination.', 'neutral');
    render();
  }

  function onTableauCardClick(col, index) {
    if (gameOver) return;
    const card = tableau[col][index];

    if (card.faceUp && index === tableau[col].length - 1) {
      const clickKey = 'tab-' + col + '-' + index + '-' + card.suit + card.rank;
      if (isDoubleClick(clickKey)) {
        autoFoundationFrom('tableau', col);
        return;
      }
    }

    if (selection) {
      if (selection.zone === 'tableau' && selection.col === col && selection.index === index) {
        selection = null;
        setMessage('Sélection annulée.', 'neutral');
        render();
        return;
      }
      if (tryMoveSelectionToColumn(col)) return;
      if (card.faceUp) {
        selectTableauCard(col, index);
      } else {
        setMessage('Ce déplacement n\'est pas possible.', 'neutral');
      }
      return;
    }

    if (card.faceUp) selectTableauCard(col, index);
  }

  function onColumnClick(col) {
    if (gameOver) return;
    if (!selection) return;
    if (!tryMoveSelectionToColumn(col)) {
      setMessage('Ce déplacement n\'est pas possible.', 'neutral');
    }
  }

  function onWasteClick() {
    if (gameOver || waste.length === 0) return;
    const top = waste[waste.length - 1];
    if (isDoubleClick('waste-' + top.suit + top.rank)) {
      autoFoundationFrom('waste');
      return;
    }
    if (selection && selection.zone === 'waste') {
      selection = null;
      setMessage('Sélection annulée.', 'neutral');
      render();
      return;
    }
    selection = { zone: 'waste' };
    if (window.Site) Site.sound.play('click');
    setMessage('Carte sélectionnée. Choisis une destination.', 'neutral');
    render();
  }

  function onFoundationClick(fIndex, hasCard) {
    if (gameOver) return;

    if (selection) {
      if (tryMoveSelectionToFoundation(fIndex)) return;

      if (selection.zone === 'foundation' && selection.pile === fIndex) {
        selection = null;
        setMessage('Sélection annulée.', 'neutral');
        render();
        return;
      }
      if (hasCard) {
        selection = { zone: 'foundation', pile: fIndex };
        if (window.Site) Site.sound.play('click');
        setMessage('Carte sélectionnée. Choisis une colonne.', 'neutral');
        render();
        return;
      }
      setMessage('Ce déplacement n\'est pas possible.', 'neutral');
      return;
    }

    if (hasCard) {
      selection = { zone: 'foundation', pile: fIndex };
      if (window.Site) Site.sound.play('click');
      setMessage('Carte sélectionnée. Choisis une colonne.', 'neutral');
      render();
    }
  }

  // === ANNULER ===

  function undo() {
    if (gameOver || history.length === 0) return;
    const snap = history.pop();
    stock = snap.stock.map(cloneCard);
    waste = snap.waste.map(cloneCard);
    tableau = snap.tableau.map(col => col.map(cloneCard));
    foundations = snap.foundations.map(pile => pile.map(cloneCard));
    selection = null;
    lastClick = { key: '', time: 0 };
    if (window.Site) Site.sound.play('click');
    setMessage('Coup annulé.', 'neutral');
    updateUndoButton();
    render();
    persistSave();
  }

  // === BOUTONS ===

  drawModeSelect.addEventListener('change', newGame);
  newGameButton.addEventListener('click', newGame);
  undoButton.addEventListener('click', undo);
  shareButton.addEventListener('click', () => {
    if (shareText && window.Site) {
      Site.shareScore('Solitaire', shareText, { url: window.location.origin + window.location.pathname });
    }
  });

  // Garde la sauvegarde à jour quand la page est quittée.
  window.addEventListener('pagehide', persistSave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persistSave();
  });

  // === INITIALISATION ===
  updateBestDisplay();
  updateTimerDisplay();
  updateUndoButton();
  let restored = false;
  if (window.Site) {
    const saved = Site.getSave('solitaire');
    if (saved && restoreGame(saved)) restored = true;
  }
  if (!restored) newGame();
});
