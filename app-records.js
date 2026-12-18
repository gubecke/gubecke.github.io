// === PAGE MES RECORDS ===
(function () {
  'use strict';

  const GAME_RECORD_INFO = {
    snake: { bestLabel: 'Meilleur score', unit: 'fruits' },
    '2048': { bestLabel: 'Meilleur score', unit: 'points' },
    memory: { bestLabel: 'Meilleur score', unit: 'coups' },
    minesweeper: { bestLabel: 'Meilleur temps', unit: 'secondes' },
    sudoku: { bestLabel: 'Meilleur temps', unit: 'secondes' },
    'wack-a-mole': { bestLabel: 'Meilleur score', unit: 'points' },
    breakout: { bestLabel: 'Meilleur score', unit: 'points' },
    frogger: { hasWins: true },
    'space-invaders': { bestLabel: 'Meilleur score', unit: 'envahisseurs' },
    pong: { hasWins: true },
    checkers: { hasWins: true },
    'connect-four': { hasWins: true },
    'tic-tac-toe': { hasWins: true },
    'rock-paper-scissors': { hasWins: true }
  };

  let confirmReset = false;
  let confirmTimer = null;

  function render() {
    const grid = document.getElementById('records-grid');
    const summary = document.getElementById('records-summary');
    if (!grid || !window.Site) return;

    grid.innerHTML = '';

    let playedGames = 0;
    let totalPlays = 0;
    let totalWins = 0;

    Site.GAMES.forEach(game => {
      const info = GAME_RECORD_INFO[game.id] || {};
      const record = Site.getRecord(game.id);
      const hasPlayed = record.plays > 0 || record.best !== null || record.wins > 0;

      if (hasPlayed) playedGames++;
      totalPlays += record.plays;
      totalWins += record.wins;

      const card = document.createElement('article');
      card.className = 'record-card';

      const title = document.createElement('h2');
      const link = document.createElement('a');
      link.href = game.href;
      link.textContent = game.title;
      title.appendChild(link);
      card.appendChild(title);

      if (info.bestLabel) {
        const bestLine = document.createElement('p');
        bestLine.appendChild(document.createTextNode(info.bestLabel + ' : '));
        const strong = document.createElement('strong');
        if (record.best === null) {
          strong.textContent = '–';
        } else {
          strong.textContent = record.best + ' ' + info.unit;
        }
        bestLine.appendChild(strong);
        card.appendChild(bestLine);
      }

      if (info.hasWins) {
        const winsLine = document.createElement('p');
        winsLine.appendChild(document.createTextNode('Victoires : '));
        const strong = document.createElement('strong');
        strong.textContent = String(record.wins);
        winsLine.appendChild(strong);
        card.appendChild(winsLine);
      }

      const playsLine = document.createElement('p');
      playsLine.appendChild(document.createTextNode('Parties jouées : '));
      const playsStrong = document.createElement('strong');
      playsStrong.textContent = String(record.plays);
      playsLine.appendChild(playsStrong);
      card.appendChild(playsLine);

      if (!hasPlayed) {
        const empty = document.createElement('p');
        empty.className = 'record-empty';
        empty.textContent = 'Pas encore joué';
        card.appendChild(empty);
      }

      grid.appendChild(card);
    });

    if (summary) {
      summary.textContent = playedGames + ' jeu' + (playedGames > 1 ? 'x' : '') + ' sur ' + Site.GAMES.length +
        ' déjà essayé' + (playedGames > 1 ? 's' : '') + ' · ' + totalPlays + ' partie' + (totalPlays > 1 ? 's' : '') +
        ' jouée' + (totalPlays > 1 ? 's' : '') + ' · ' + totalWins + ' victoire' + (totalWins > 1 ? 's' : '');
    }
  }

  function resetConfirmState() {
    const button = document.getElementById('reset-records');
    confirmReset = false;
    clearTimeout(confirmTimer);
    if (button) {
      button.textContent = 'Effacer mes records';
      button.classList.remove('danger');
      button.removeAttribute('data-confirm');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('reset-records');
    if (!window.Site) return;

    render();

    if (button) {
      button.addEventListener('click', () => {
        if (!confirmReset) {
          confirmReset = true;
          button.textContent = 'Clique à nouveau pour confirmer';
          button.classList.add('danger');
          confirmTimer = setTimeout(resetConfirmState, 5000);
          return;
        }

        Site.resetAll();
        resetConfirmState();
        render();
        Site.showToast('Records et succès effacés.');
      });
    }
  });
})();
