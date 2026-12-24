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

  let selectedDate = null;

  function isValidDateKey(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const parts = key.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2], 12);
    return date.getFullYear() === parts[0] && date.getMonth() === parts[1] - 1 && date.getDate() === parts[2];
  }

  function pickSelectedDate() {
    const today = Site.todayKey();
    let requested = null;
    try {
      requested = new URLSearchParams(window.location.search).get('date');
    } catch (error) {
      requested = null;
    }
    if (requested && isValidDateKey(requested) && requested <= today) {
      return requested;
    }
    return today;
  }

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

  function renderCards(today, isToday) {
    const container = document.getElementById('daily-cards');
    if (!container || !window.Site) return;
    container.innerHTML = '';

    Site.DAILY_GAMES.forEach(gameId => {
      const game = Site.getDailyGameInfo(gameId);
      const details = GAME_DETAILS[gameId];
      if (!game || !details) return;

      const result = Site.getDailyResult(today, gameId);
      const card = document.createElement('article');
      card.className = 'daily-card' + (result ? (result.won ? ' won' : ' lost') : '') + (isToday ? '' : ' past');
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
        status.textContent = isToday ? '⏳ Pas encore joué' : '➖ Pas joué ce jour-là';
      }

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(status);

      if (result) {
        const done = document.createElement('span');
        done.className = 'daily-done';
        done.textContent = isToday ? 'Terminé pour aujourd’hui' : 'Terminé ce jour-là';
        card.appendChild(done);
      } else if (isToday) {
        const link = document.createElement('a');
        link.className = 'button-link';
        link.href = game.href + '?daily=' + encodeURIComponent(today);
        link.textContent = 'Jouer';
        link.setAttribute('aria-label', 'Jouer au défi du jour : ' + details.title);
        card.appendChild(link);
      } else {
        const missed = document.createElement('span');
        missed.className = 'daily-done';
        missed.textContent = 'Non joué';
        card.appendChild(missed);
      }

      container.appendChild(card);
    });
  }

  function renderHistory(endDate) {
    const container = document.getElementById('daily-history');
    if (!container || !window.Site) return;
    container.innerHTML = '';

    for (let offset = 13; offset >= 0; offset--) {
      const day = Site.shiftDateKey(endDate, -offset);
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
      item.className = 'daily-day' + stateClass + (day === Site.todayKey() ? ' today' : '') + (day === selectedDate ? ' selected' : '');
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

  function renderShareLink() {
    const button = document.getElementById('share-daily-button');
    if (!button || !window.Site) return;
    button.onclick = () => {
      const link = window.location.origin + window.location.pathname + '?date=' + encodeURIComponent(selectedDate);
      const text = 'Défi du jour du ' + Site.formatDateKey(selectedDate) + ' sur Guillaume Becker Games ! Joue la même partie que moi.';
      Site.shareScore('Défi du jour', text, { url: link, image: false });
    };
  }

  function render() {
    if (!window.Site) return;
    const today = Site.todayKey();
    selectedDate = pickSelectedDate();
    const isToday = selectedDate === today;
    const streak = Site.getDailyStreak();

    const dateLine = document.getElementById('daily-date');
    if (dateLine) {
      dateLine.textContent = Site.formatDateKey(selectedDate) + (isToday ? '' : ' (archive)');
    }

    const backLine = document.getElementById('daily-back');
    if (backLine) backLine.classList.toggle('hidden', isToday);

    const streakDisplay = document.getElementById('daily-streak');
    if (streakDisplay) {
      streakDisplay.textContent = streak.current + (streak.current > 1 ? ' jours' : ' jour');
    }
    const bestDisplay = document.getElementById('daily-best');
    if (bestDisplay) {
      bestDisplay.textContent = streak.best + (streak.best > 1 ? ' jours' : ' jour');
    }

    renderCards(selectedDate, isToday);
    renderHistory(selectedDate);
    renderShareLink();
  }

  document.addEventListener('DOMContentLoaded', render);
})();
