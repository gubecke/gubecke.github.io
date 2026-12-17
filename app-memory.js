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

  const grid = document.getElementById('memory-grid');
  const resultDisplay = document.getElementById('result');
  const messageDisplay = document.getElementById('game-message');
  const restartButton = document.getElementById('restart-button');

  let cardsChosen = [];
  let cardsChosenId = [];
  let cardsWon = [];
  let lockBoard = false;

  function setMessage(text, type) {
    messageDisplay.textContent = text;
    messageDisplay.className = 'game-message' + (type ? ' ' + type : '');
  }

  function createBoard() {
    cardsChosen = [];
    cardsChosenId = [];
    cardsWon = [];
    lockBoard = false;
    resultDisplay.textContent = '0';
    setMessage('Retourne deux cartes pour trouver une paire.', 'neutral');

    cardArray.sort(() => 0.5 - Math.random());
    grid.innerHTML = '';

    cardArray.forEach((card, index) => {
      const img = document.createElement('img');
      img.src = 'images/blank.png';
      img.alt = 'Carte cachée';
      img.dataset.id = index;
      img.addEventListener('click', flipCard);
      grid.appendChild(img);
    });
  }

  function flipCard() {
    if (lockBoard) return;

    const card = this;
    const cardId = card.dataset.id;

    // Ignore les cartes déjà retournées ou déjà trouvées.
    if (cardsChosenId.includes(cardId)) return;
    if (card.classList.contains('matched')) return;

    const cardData = cardArray[cardId];
    card.src = cardData.img;
    card.alt = cardData.name;

    cardsChosen.push(cardData.name);
    cardsChosenId.push(cardId);

    if (cardsChosen.length === 2) {
      lockBoard = true;
      setTimeout(checkForMatch, 600);
    }
  }

  function checkForMatch() {
    const firstCard = grid.querySelector(`img[data-id="${cardsChosenId[0]}"]`);
    const secondCard = grid.querySelector(`img[data-id="${cardsChosenId[1]}"]`);

    if (cardsChosen[0] === cardsChosen[1]) {
      [firstCard, secondCard].forEach(card => {
        card.classList.add('matched');
        card.alt = 'Paire trouvée';
      });
      cardsWon.push(...cardsChosenId);
      resultDisplay.textContent = cardsWon.length / 2;

      if (cardsWon.length === cardArray.length) {
        setMessage('Bravo ! Tu as trouvé toutes les paires !', '');
      } else {
        setMessage('Bravo, une paire trouvée !', '');
      }
    } else {
      [firstCard, secondCard].forEach(card => {
        card.src = 'images/blank.png';
        card.alt = 'Carte cachée';
      });
      setMessage("Ce n'est pas une paire. Réessaie !", 'neutral');
    }

    cardsChosen = [];
    cardsChosenId = [];
    lockBoard = false;
  }

  restartButton.addEventListener('click', createBoard);
  createBoard();
});
