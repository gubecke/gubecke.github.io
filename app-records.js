// === PAGE MES RECORDS ===
(function () {
  'use strict';

  const GAME_RECORD_INFO = {
    snake: { bestLabel: 'Meilleur score', unit: 'fruits' },
    '2048': { bestLabel: 'Meilleur score', unit: 'points' },
    memory: { bestLabel: 'Meilleur score', unit: 'coups' },
    minesweeper: { bestLabel: 'Meilleur temps', unit: 'secondes' },
    sudoku: { bestLabel: 'Meilleur temps', unit: 'secondes' },
    solitaire: { bestLabel: 'Meilleur temps', unit: 'secondes' },
    mastermind: { bestLabel: 'Meilleur score', unit: 'essais' },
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

  // Jeux sans condition de victoire : un score ou une fin de partie seulement.
  const SCORE_ONLY_GAMES = ['snake', '2048', 'wack-a-mole'];

  let confirmReset = false;
  let confirmTimer = null;

  function formatLongDuration(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    if (safe < 60) return safe + ' s';
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = safe % 60;
    if (hours > 0) return hours + ' h ' + String(minutes).padStart(2, '0') + ' min';
    return minutes + ' min ' + String(seconds).padStart(2, '0') + ' s';
  }

  function gameTitle(gameId) {
    const game = Site.GAMES.find(item => item.id === gameId);
    return game ? game.title : gameId;
  }

  function formatHistoryScore(entry) {
    if (typeof entry.score !== 'number' || !Number.isFinite(entry.score)) return '';
    if (entry.game === 'solitaire' || entry.game === 'sudoku') {
      return Site.formatDuration(entry.score);
    }
    return entry.score + (entry.unit ? ' ' + entry.unit : '');
  }

  function renderStats(playedGames, totalPlays, totalWins) {
    const container = document.getElementById('records-stats');
    if (!container) return;
    container.innerHTML = '';
    const playtime = Site.getPlaytime();

    const items = [
      { label: 'Jeux essayés', value: playedGames + ' sur ' + Site.GAMES.length },
      { label: 'Parties jouées', value: String(totalPlays) },
      { label: 'Victoires', value: String(totalWins) },
      { label: 'Temps de jeu total', value: formatLongDuration(playtime.total) }
    ];

    items.forEach(item => {
      const stat = document.createElement('div');
      stat.className = 'stat';
      const label = document.createElement('span');
      label.className = 'stat-label';
      label.textContent = item.label;
      const value = document.createElement('strong');
      value.textContent = item.value;
      stat.appendChild(label);
      stat.appendChild(value);
      container.appendChild(stat);
    });
  }

  function renderChart() {
    const container = document.getElementById('records-chart');
    if (!container) return;
    container.innerHTML = '';
    const playtime = Site.getPlaytime();
    const today = Site.todayKey();
    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
      const key = Site.shiftDateKey(today, -offset);
      const parts = key.split('-');
      days.push({
        key: key,
        label: Number(parts[2]) + '/' + Number(parts[1]),
        seconds: playtime.days[key] || 0
      });
    }
    const max = Math.max.apply(null, days.map(day => day.seconds).concat([1]));

    const title = document.createElement('h2');
    title.textContent = 'Temps de jeu des 7 derniers jours';
    container.appendChild(title);

    const chart = document.createElement('div');
    chart.className = 'playtime-chart';
    chart.setAttribute('role', 'img');
    chart.setAttribute('aria-label', 'Temps de jeu des 7 derniers jours : ' +
      days.map(day => day.label + ' ' + formatLongDuration(day.seconds)).join(', '));

    days.forEach(day => {
      const column = document.createElement('div');
      column.className = 'playtime-day';
      column.title = day.label + ' : ' + formatLongDuration(day.seconds);

      const value = document.createElement('span');
      value.className = 'playtime-value';
      value.textContent = day.seconds > 0 ? formatLongDuration(day.seconds) : '';

      const barWrap = document.createElement('div');
      barWrap.className = 'playtime-bar-wrap';
      const bar = document.createElement('div');
      bar.className = 'playtime-bar' + (day.seconds > 0 ? ' filled' : '');
      bar.style.height = day.seconds > 0 ? Math.max(6, Math.round((day.seconds / max) * 100)) + '%' : '0%';
      barWrap.appendChild(bar);

      const label = document.createElement('span');
      label.className = 'playtime-label';
      label.textContent = day.label;

      column.appendChild(value);
      column.appendChild(barWrap);
      column.appendChild(label);
      chart.appendChild(column);
    });

    container.appendChild(chart);
    if (playtime.total === 0) {
      const note = document.createElement('p');
      note.className = 'record-empty';
      note.textContent = 'Pas encore de temps de jeu enregistré. Le temps est compté quand tu joues à un jeu.';
      container.appendChild(note);
    }
  }

  function renderHistory() {
    const container = document.getElementById('records-history');
    if (!container) return;
    container.innerHTML = '';
    const history = Site.getHistory().slice(0, 20);

    const title = document.createElement('h2');
    title.textContent = 'Les 20 dernières parties';
    container.appendChild(title);

    if (history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'record-empty';
      empty.textContent = 'Aucune partie enregistrée pour le moment.';
      container.appendChild(empty);
      return;
    }

    const list = document.createElement('ol');
    list.className = 'history-list';
    history.forEach(entry => {
      const li = document.createElement('li');
      const scoreOnly = SCORE_ONLY_GAMES.includes(entry.game);

      const gameName = document.createElement('strong');
      gameName.textContent = gameTitle(entry.game);

      const result = document.createElement('span');
      result.className = 'history-result ' + (scoreOnly ? 'neutral' : (entry.won ? 'won' : 'lost'));
      const resultText = scoreOnly ? '🎮 Partie terminée' : (entry.won ? '✅ Victoire' : '❌ Perdu ou nul');
      result.textContent = resultText;

      const score = document.createElement('span');
      score.className = 'history-score';
      score.textContent = formatHistoryScore(entry);

      const date = document.createElement('time');
      date.className = 'history-date';
      const when = new Date(entry.at || 0);
      date.dateTime = when.toISOString();
      date.textContent = when.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) +
        ' à ' + when.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

      li.appendChild(gameName);
      li.appendChild(result);
      li.appendChild(score);
      li.appendChild(date);
      list.appendChild(li);
    });
    container.appendChild(list);
  }

  function render() {
    const grid = document.getElementById('records-grid');
    const summary = document.getElementById('records-summary');
    if (!grid || !window.Site) return;

    grid.innerHTML = '';

    let playedGames = 0;
    let totalPlays = 0;
    let totalWins = 0;
    const playtime = Site.getPlaytime();

    Site.GAMES.forEach(game => {
      const info = GAME_RECORD_INFO[game.id] || {};
      const record = Site.getRecord(game.id);
      const gameStats = Site.getGameStats(game.id);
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

      if (gameStats.winStreak > 0 || gameStats.bestStreak > 0) {
        const streakLine = document.createElement('p');
        streakLine.appendChild(document.createTextNode('Série de victoires : '));
        const strong = document.createElement('strong');
        strong.textContent = gameStats.winStreak + ' (record : ' + gameStats.bestStreak + ')';
        streakLine.appendChild(strong);
        card.appendChild(streakLine);
      }

      const gameSeconds = playtime.byGame[game.id] || 0;
      if (gameSeconds > 0) {
        const timeLine = document.createElement('p');
        timeLine.appendChild(document.createTextNode('Temps de jeu : '));
        const strong = document.createElement('strong');
        strong.textContent = formatLongDuration(gameSeconds);
        timeLine.appendChild(strong);
        card.appendChild(timeLine);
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

    renderStats(playedGames, totalPlays, totalWins);
    renderChart();
    renderHistory();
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
