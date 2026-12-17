document.addEventListener('DOMContentLoaded', () => {
  // Liste des cartes (chaque image est en double).
  const cardArray = [
    { name: 'fries', img: 'images/fries.png' },
    { name: 'cheeseburger', img: 'images/cheeseburger.png' },
    { name: 'ice-cream', img: 'images/ice-cream.png' },
    { name: 'pizza', img: 'images/pizza.png' },
    { name: 'milkshake', img: 'images/milkshake.png' },
    { name: 'hotdog', img: 'images/hotdog.png' },
    { name: 'fries', img: 'images/fries.png' },
    { name: 'cheeseburger', img: 'images/cheeseburger.png' },
    { name: 'ice-cream', img: 'images/ice-cream.png' },
    { name: 'pizza', img: 'images/pizza.png' },
    { name: 'milkshake', img: 'images/milkshake.png' },
    { name: 'hotdog', img: 'images/hotdog.png' }
  ];

  const labels = {
    fries: 'Frites',
    cheeseburger: 'Cheeseburger',
    'ice-cream': 'Glace',
    pizza: 'Pizza',
    milkshake: 'Milkshake',
    hotdog: 'Hot Dog'
  };

  const grid = document.getElementById('memory-grid');
  const resultDisplay = document.getElementById('result');
  const movesDisplay = document.getElementById('moves');
  const bestScoreDisplay = document.getElementById('best-score');
  const messageDisplay = document.getElementById('game-message');
  const restartButton = document.getElementById('restart-button');
  const shareButton = document.getElementById('share-button');

  let cardsChosen = [];
  let cardsChosenId = [];
  let cardsWon = [];
  let moves = 0;
  let lockBoard = false;

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function updateBestDisplay() {
    const best = Site.getRecord('memory').best;
    bestScoreDisplay.textContent = best === null ? '–' : best + ' coups';
  }

  function createBoard() {
    cardsChosen = [];
    cardsChosenId = [];
    cardsWon = [];
    moves = 0;
    lockBoard = false;
    resultDisplay.textContent = '0';
    movesDisplay.textContent = '0';
    if (shareButton) shareButton.classList.add('hidden');
    updateBestDisplay();
    setMessage('Retourne deux cartes pour trouver une paire.', 'neutral');

    cardArray.sort(() => 0.5 - Math.random());
    grid.innerHTML = '';

    cardArray.forEach((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'memory-card no-bounce';
      button.dataset.id = String(index);
      button.setAttribute('aria-label', 'Carte cachée');

      const img = document.createElement('img');
      img.src = 'images/blank.png';
      img.alt = '';
      img.draggable = false;

      button.appendChild(img);
      button.addEventListener('click', flipCard);
      grid.appendChild(button);
    });
  }

  function flipCard(event) {
    if (lockBoard) return;

    const card = event.currentTarget;
    const cardId = card.dataset.id;

    // Ignore les cartes déjà retournées ou déjà trouvées.
    if (cardsChosenId.includes(cardId)) return;
    if (card.classList.contains('matched')) return;

    const cardData = cardArray[cardId];
    const img = card.querySelector('img');
    const label = labels[cardData.name] || cardData.name;
    img.src = cardData.img;
    img.alt = label;
    card.setAttribute('aria-label', label + ', carte retournée');
    Site.sound.play('flip');

    cardsChosen.push(cardData.name);
    cardsChosenId.push(cardId);

    if (cardsChosen.length === 2) {
      lockBoard = true;
      moves++;
      movesDisplay.textContent = String(moves);
      setTimeout(checkForMatch, 600);
    }
  }

  function checkForMatch() {
    const firstCard = grid.querySelector(`button[data-id="${cardsChosenId[0]}"]`);
    const secondCard = grid.querySelector(`button[data-id="${cardsChosenId[1]}"]`);

    if (cardsChosen[0] === cardsChosen[1]) {
      [firstCard, secondCard].forEach(card => {
        card.classList.add('matched');
        card.setAttribute('aria-label', 'Paire trouvée');
        const img = card.querySelector('img');
        img.alt = 'Paire trouvée';
      });
      cardsWon.push(...cardsChosenId);
      resultDisplay.textContent = String(cardsWon.length / 2);
      Site.sound.play('match');

      if (cardsWon.length === cardArray.length) {
        finishGame();
      } else {
        setMessage('Bravo, une paire trouvée !', '');
      }
    } else {
      [firstCard, secondCard].forEach(card => {
        const img = card.querySelector('img');
        img.src = 'images/blank.png';
        img.alt = '';
        card.setAttribute('aria-label', 'Carte cachée');
      });
      setMessage("Ce n'est pas une paire. Réessaie !", 'neutral');
    }

    cardsChosen = [];
    cardsChosenId = [];
    lockBoard = false;
  }

  function finishGame() {
    const saved = Site.saveScore('memory', moves, true);
    Site.recordWin('memory');
    Site.unlockAchievement('memory-win');
    if (moves <= 15) Site.unlockAchievement('memory-15');
    updateBestDisplay();
    Site.sound.play('win');

    let text = 'Bravo ! Tu as trouvé toutes les paires en ' + moves + ' coups !';
    if (saved.isBest) text += ' Nouveau record !';
    setMessage(text, '');
    if (shareButton) shareButton.classList.remove('hidden');
  }

  restartButton.addEventListener('click', createBoard);

  if (shareButton) {
    shareButton.addEventListener('click', () => {
      Site.shareScore('Memory', "J'ai terminé le Memory en " + moves + ' coups sur Guillaume Becker Games !');
    });
  }

  createBoard();
});
