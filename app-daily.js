// === PAGE DÉFI DU JOUR ===
(function () {
  'use strict';

  const GAME_DETAILS = {
    '2048': {
      title: '2048',
      description: "Atteins la tuile 2048 avec la grille du jour. Les tuiles qui apparaissent sont les mêmes pour tout le monde.",
      winText: 'Réussi avec {score} points',
      loseText: 'Perdu ({score} points)'
    },
    minesweeper: {
      title: 'Démineur',
      description: 'Démineur de niveau moyen (12 × 12, 22 mines). Les mines sont identiques pour tout le monde.',
      winText: 'Réussi en {score} secondes',
      loseText: 'Perdu'
    },
    sudoku: {
      title: 'Sudoku',
      description: 'Grille de Sudoku de niveau moyen. La même grille pour tout le monde.',
      winText: 'Réussi en {score}',
      loseText: 'Perdu'
    }
  };

  function scoreText(gameId, result) {
    const details = GAME_DETAILS[gameId] || {};
    let score = '';
    if (result.score !== null && result.score !== undefined) {
      score = gameId === 'sudoku' && window.Site
        ? Site.formatDuration(result.score)
        : String(result.score);
    }
    const template = result.won ? (details.winText || 'Réussi') : (details.loseText || 'Perdu');
    return (result.won ? '✅ ' : '❌ ') + template.replace('{score}', score);
  }

  function renderCards(today) {
    const container = document.getElementById('daily-cards');
    if (!container || !window.Site) return;
    container.innerHTML = '';

    Site.DAILY_GAMES.forEach(gameId => {
      const game = Site.getDailyGameInfo(gameId);
      const details = GAME_DETAILS[gameId];
      if (!game || !details) return;

      const result = Site.getDailyResult(today, gameId);
      const card = document.createElement('article');
      card.className = 'daily-card' + (result ? (result.won ? ' won' : ' lost') : '');
      card.dataset.game = gameId;

      const title = document.createElement('h2');
      title.textContent = details.title;

      const desc = document.createElement('p');
      desc.className = 'daily-card-desc';
      desc.textContent = details.description;

      const status = document.createElement('p');
      status.className = 'daily-status';
      if (result) {
        status.textContent = scoreText(gameId, result);
      } else {
        status.textContent = '⏳ Pas encore joué';
      }

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(status);

      if (result) {
        const done = document.createElement('span');
        done.className = 'daily-done';
        done.textContent = 'Terminé pour aujourd’hui';
        card.appendChild(done);
      } else {
        const link = document.createElement('a');
        link.className = 'button-link';
        link.href = game.href + '?daily=' + encodeURIComponent(today);
        link.textContent = 'Jouer';
        link.setAttribute('aria-label', 'Jouer au défi du jour : ' + details.title);
        card.appendChild(link);
      }

      container.appendChild(card);
    });
  }

  function renderHistory(today) {
    const container = document.getElementById('daily-history');
    if (!container || !window.Site) return;
    container.innerHTML = '';

    for (let offset = 13; offset >= 0; offset--) {
      const day = Site.shiftDateKey(today, -offset);
      const parts = day.split('-');
      const label = Number(parts[2]) + '/' + Number(parts[1]);

      const item = document.createElement('div');
      let stateClass = '';
      let icon = '·';
      let stateLabel = 'rien joué';
      if (Site.isDailyDayWon(day)) {
        stateClass = ' won';
        icon = '✓';
        stateLabel = 'réussi';
      } else if (Site.isDailyDayPlayed(day)) {
        stateClass = ' lost';
        icon = '✗';
        stateLabel = 'perdu';
      }
      item.className = 'daily-day' + stateClass + (offset === 0 ? ' today' : '');
      item.setAttribute('role', 'listitem');
      item.setAttribute('aria-label', 'Le ' + label + ' : ' + stateLabel);
      item.title = label + ' : ' + stateLabel;

      const dateLabel = document.createElement('span');
      dateLabel.textContent = label;
      const symbol = document.createElement('strong');
      symbol.textContent = icon;
      symbol.setAttribute('aria-hidden', 'true');

      item.appendChild(dateLabel);
      item.appendChild(symbol);
      container.appendChild(item);
    }
  }

  function render() {
    if (!window.Site) return;
    const today = Site.todayKey();
    const streak = Site.getDailyStreak();

    const dateLine = document.getElementById('daily-date');
    if (dateLine) dateLine.textContent = Site.formatDateKey(today);

    const streakDisplay = document.getElementById('daily-streak');
    if (streakDisplay) {
      streakDisplay.textContent = streak.current + (streak.current > 1 ? ' jours' : ' jour');
    }
    const bestDisplay = document.getElementById('daily-best');
    if (bestDisplay) {
      bestDisplay.textContent = streak.best + (streak.best > 1 ? ' jours' : ' jour');
    }

    renderCards(today);
    renderHistory(today);
  }

  document.addEventListener('DOMContentLoaded', render);
})();
