// === PAGE D'ACCUEIL : cartes des jeux, filtres, jeu au hasard ===
(function () {
  'use strict';

  const GAME_INFO = {
    'rock-paper-scissors': {
      description: "Défie l'ordinateur au pierre-feuille-ciseaux.",
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#eef2ff"/><g font-size="26" text-anchor="middle"><text x="36" y="54">🪨</text><text x="80" y="54">📄</text><text x="124" y="54">✂️</text></g><rect x="18" y="64" width="36" height="8" rx="4" fill="#c0392b"/><rect x="62" y="64" width="36" height="8" rx="4" fill="#2f6f9f"/><rect x="106" y="64" width="36" height="8" rx="4" fill="#2e7d32"/></svg>'
    },
    memory: {
      description: 'Retrouve les paires de cartes cachées en un minimum de coups.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#fff7ed"/><g stroke="#f59e0b" stroke-width="2"><rect x="22" y="18" width="28" height="38" rx="5" fill="#ffffff"/><rect x="56" y="18" width="28" height="38" rx="5" fill="#ffffff"/><rect x="90" y="18" width="28" height="38" rx="5" fill="#ffedd5"/></g><text x="36" y="43" text-anchor="middle" font-size="18" fill="#b45309">?</text><text x="70" y="43" text-anchor="middle" font-size="18" fill="#b45309">?</text><text x="104" y="45" text-anchor="middle" font-size="22">🍕</text><circle cx="134" cy="30" r="9" fill="#4CAF50"/><path d="M130 30 l3 3 l5 -6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    },
    'wack-a-mole': {
      description: 'Tape sur les taupes le plus vite possible en 60 secondes.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#dff0d8"/><ellipse cx="44" cy="62" rx="24" ry="14" fill="#8b5a2b"/><ellipse cx="44" cy="60" rx="19" ry="11" fill="#3f2a14"/><ellipse cx="80" cy="62" rx="24" ry="14" fill="#8b5a2b"/><ellipse cx="80" cy="60" rx="19" ry="11" fill="#3f2a14"/><ellipse cx="116" cy="62" rx="24" ry="14" fill="#8b5a2b"/><ellipse cx="116" cy="60" rx="19" ry="11" fill="#3f2a14"/><ellipse cx="80" cy="45" rx="14" ry="17" fill="#8d6e63"/><circle cx="75" cy="41" r="2.5" fill="#1f2937"/><circle cx="85" cy="41" r="2.5" fill="#1f2937"/><ellipse cx="80" cy="49" rx="5" ry="3.5" fill="#f8b4a0"/><g transform="rotate(-25 116 30)"><rect x="108" y="10" width="6" height="28" rx="2" fill="#a16207"/><rect x="99" y="6" width="24" height="11" rx="3" fill="#6b7280"/></g></svg>'
    },
    breakout: {
      description: 'Casse toutes les briques avec la balle et la raquette.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#0f172a"/><rect x="26" y="12" width="20" height="9" rx="2" fill="#ef4444"/><rect x="50" y="12" width="20" height="9" rx="2" fill="#ef4444"/><rect x="74" y="12" width="20" height="9" rx="2" fill="#ef4444"/><rect x="98" y="12" width="20" height="9" rx="2" fill="#ef4444"/><rect x="122" y="12" width="20" height="9" rx="2" fill="#ef4444"/><rect x="38" y="25" width="20" height="9" rx="2" fill="#f59e0b"/><rect x="62" y="25" width="20" height="9" rx="2" fill="#f59e0b"/><rect x="86" y="25" width="20" height="9" rx="2" fill="#f59e0b"/><rect x="110" y="25" width="20" height="9" rx="2" fill="#f59e0b"/><rect x="50" y="38" width="20" height="9" rx="2" fill="#22c55e"/><rect x="74" y="38" width="20" height="9" rx="2" fill="#22c55e"/><rect x="98" y="38" width="20" height="9" rx="2" fill="#22c55e"/><rect x="58" y="78" width="44" height="6" rx="3" fill="#e2e8f0"/><circle cx="104" cy="62" r="4" fill="#f8fafc"/></svg>'
    },
    frogger: {
      description: 'Traverse la route et la rivière sans te faire écraser.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#1f2937"/><rect width="160" height="16" fill="#7c3aed"/><rect y="16" width="160" height="14" fill="#166534"/><rect y="30" width="160" height="16" fill="#1d4ed8"/><rect y="46" width="160" height="18" fill="#111827"/><rect y="64" width="160" height="26" fill="#4b5563"/><rect x="70" y="0" width="20" height="5" fill="#ef4444"/><rect x="86" y="4" width="34" height="9" rx="3" fill="#8b5a2b"/><rect x="24" y="34" width="34" height="9" rx="3" fill="#8b5a2b"/><rect x="112" y="50" width="26" height="10" rx="3" fill="#dc2626"/><rect x="28" y="50" width="26" height="10" rx="3" fill="#f59e0b"/><rect x="20" y="70" width="26" height="10" rx="3" fill="#cbd5e1"/><rect x="104" y="70" width="26" height="10" rx="3" fill="#cbd5e1"/><rect x="73" y="61" width="12" height="12" rx="3" fill="#22c55e"/></svg>'
    },
    'connect-four': {
      description: 'Aligne quatre jetons avant ton adversaire, seul ou à deux.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#1e3a8a"/><rect x="8" y="6" width="144" height="78" rx="8" fill="#1d4ed8"/><g fill="#bfdbfe"><circle cx="26" cy="20" r="8"/><circle cx="47" cy="20" r="8"/><circle cx="68" cy="20" r="8"/><circle cx="89" cy="20" r="8"/><circle cx="110" cy="20" r="8"/><circle cx="131" cy="20" r="8"/><circle cx="26" cy="41" r="8"/><circle cx="68" cy="41" r="8"/><circle cx="110" cy="41" r="8"/><circle cx="131" cy="41" r="8"/><circle cx="26" cy="62" r="8"/><circle cx="68" cy="62" r="8"/><circle cx="89" cy="62" r="8"/><circle cx="131" cy="62" r="8"/></g><circle cx="47" cy="62" r="8" fill="#facc15"/><circle cx="68" cy="62" r="8" fill="#ef4444"/><circle cx="110" cy="62" r="8" fill="#ef4444"/><circle cx="47" cy="41" r="8" fill="#ef4444"/><circle cx="89" cy="62" r="8" fill="#facc15"/><circle cx="89" cy="41" r="8" fill="#facc15"/><circle cx="110" cy="41" r="8" fill="#facc15"/><circle cx="68" cy="41" r="8" fill="#ef4444"/></svg>'
    },
    'space-invaders': {
      description: "Élimine les envahisseurs avant qu'ils n'atteignent le bas de la grille.",
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#000000"/><image href="invader-space-invaders.png" x="24" y="10" width="22" height="22"/><image href="invader-space-invaders.png" x="56" y="10" width="22" height="22"/><image href="invader-space-invaders.png" x="88" y="10" width="22" height="22"/><image href="invader-space-invaders.png" x="120" y="10" width="22" height="22"/><image href="invader-space-invaders.png" x="40" y="36" width="22" height="22"/><image href="invader-space-invaders.png" x="72" y="36" width="22" height="22"/><image href="invader-space-invaders.png" x="104" y="36" width="22" height="22"/><rect x="77" y="30" width="4" height="14" fill="#f87171"/><image href="tireur-space-invaders.png" x="70" y="66" width="20" height="20"/></svg>'
    },
    checkers: {
      description: "Joue aux dames contre l'ordinateur, du niveau facile à difficile.",
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#f0d9b5"/><g fill="#b58863"><rect x="24" y="9" width="18" height="18"/><rect x="60" y="9" width="18" height="18"/><rect x="96" y="9" width="18" height="18"/><rect x="132" y="9" width="18" height="18"/><rect x="42" y="27" width="18" height="18"/><rect x="78" y="27" width="18" height="18"/><rect x="114" y="27" width="18" height="18"/><rect x="24" y="45" width="18" height="18"/><rect x="60" y="45" width="18" height="18"/><rect x="96" y="45" width="18" height="18"/><rect x="132" y="45" width="18" height="18"/><rect x="42" y="63" width="18" height="18"/><rect x="78" y="63" width="18" height="18"/><rect x="114" y="63" width="18" height="18"/></g><g stroke-width="1.5"><circle cx="51" cy="36" r="7" fill="#f8fafc" stroke="#cbd5e1"/><circle cx="69" cy="54" r="7" fill="#f8fafc" stroke="#cbd5e1"/><circle cx="87" cy="36" r="7" fill="#1f2937" stroke="#475569"/><circle cx="105" cy="54" r="7" fill="#1f2937" stroke="#475569"/><circle cx="105" cy="54" r="2.5" fill="#facc15"/><circle cx="123" cy="72" r="7" fill="#f8fafc" stroke="#cbd5e1"/></g></svg>'
    },
    'tic-tac-toe': {
      description: 'Aligne trois symboles et gagne la partie, seul ou à deux.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#ffffff"/><g stroke="#94a3b8" stroke-width="3" stroke-linecap="round"><line x1="66" y1="10" x2="66" y2="80"/><line x1="94" y1="10" x2="94" y2="80"/><line x1="40" y1="33" x2="120" y2="33"/><line x1="40" y1="57" x2="120" y2="57"/></g><g fill="none" stroke-width="4" stroke-linecap="round"><path d="M46 14 l14 14 M60 14 l-14 14" stroke="#e11d48"/><path d="M73 38 l14 14 M87 38 l-14 14" stroke="#e11d48"/><path d="M100 61 l14 14 M114 61 l-14 14" stroke="#e11d48"/><circle cx="107" cy="21" r="9" stroke="#2563eb"/><circle cx="53" cy="68" r="9" stroke="#2563eb"/></g></svg>'
    },
    snake: {
      description: 'Mange les fruits, grandis et ne te mords pas la queue.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#0f172a"/><g fill="#4CAF50"><rect x="34" y="48" width="16" height="16" rx="4"/><rect x="48" y="48" width="16" height="16" rx="4"/><rect x="62" y="48" width="16" height="16" rx="4"/><rect x="76" y="48" width="16" height="16" rx="4"/><rect x="76" y="34" width="16" height="16" rx="4"/><rect x="90" y="34" width="16" height="16" rx="4"/></g><rect x="104" y="34" width="16" height="16" rx="4" fill="#86efac"/><circle cx="112" cy="40" r="2" fill="#0f172a"/><circle cx="119" cy="40" r="2" fill="#0f172a"/><circle cx="122" cy="62" r="6" fill="#ef4444"/><circle cx="30" cy="24" r="2" fill="#334155"/><circle cx="130" cy="16" r="2" fill="#334155"/><circle cx="52" cy="72" r="2" fill="#334155"/></svg>'
    },
    '2048': {
      description: 'Fais glisser les tuiles et combine-les pour atteindre 2048.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#bbada0"/><g font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle" font-size="16"><rect x="18" y="10" width="38" height="34" rx="5" fill="#eee4da"/><text x="37" y="33" fill="#776e65">2</text><rect x="61" y="10" width="38" height="34" rx="5" fill="#ede0c8"/><text x="80" y="33" fill="#776e65">8</text><rect x="18" y="48" width="38" height="34" rx="5" fill="#f2b179"/><text x="37" y="71" fill="#f9f6f2">64</text><rect x="61" y="48" width="80" height="34" rx="5" fill="#edc22e"/><text x="101" y="71" fill="#f9f6f2" font-size="18">2048</text></g><rect x="108" y="10" width="34" height="34" rx="5" fill="#cdc1b4" opacity="0.55"/></svg>'
    },
    minesweeper: {
      description: 'Découvre toutes les cases sans toucher une mine.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#cbd5e1"/><g font-family="Arial, sans-serif" font-weight="bold" font-size="14" text-anchor="middle"><rect x="38" y="8" width="26" height="24" rx="3" fill="#93c5fd"/><text x="51" y="25" fill="#1d4ed8">1</text><rect x="66" y="8" width="26" height="24" rx="3" fill="#e2e8f0"/><text x="79" y="25" font-size="17">🚩</text><rect x="94" y="8" width="26" height="24" rx="3" fill="#93c5fd"/><text x="107" y="25" fill="#b91c1c">2</text><rect x="38" y="34" width="26" height="24" rx="3" fill="#e2e8f0"/><text x="51" y="51" font-size="16">💣</text><rect x="66" y="34" width="26" height="24" rx="3" fill="#e2e8f0"/><rect x="94" y="34" width="26" height="24" rx="3" fill="#e2e8f0"/><text x="107" y="51" fill="#15803d">3</text><rect x="38" y="60" width="26" height="24" rx="3" fill="#93c5fd"/><text x="51" y="77" fill="#15803d">1</text><rect x="66" y="60" width="26" height="24" rx="3" fill="#93c5fd"/><text x="79" y="77" fill="#15803d">1</text><rect x="94" y="60" width="26" height="24" rx="3" fill="#e2e8f0"/><text x="107" y="77" font-size="17">🚩</text></g></svg>'
    },
    pong: {
      description: "Renvoie la balle et bats l'ordinateur ou un ami au Pong.",
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#0f172a"/><line x1="80" y1="4" x2="80" y2="86" stroke="#334155" stroke-width="2" stroke-dasharray="5 5"/><rect x="10" y="28" width="6" height="28" rx="3" fill="#e2e8f0"/><rect x="144" y="42" width="6" height="28" rx="3" fill="#e2e8f0"/><circle cx="92" cy="36" r="5" fill="#f8fafc"/><text x="44" y="20" fill="#94a3b8" font-family="Arial, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">2</text><text x="116" y="20" fill="#94a3b8" font-family="Arial, sans-serif" font-size="12" font-weight="bold" text-anchor="middle">3</text></svg>'
    },
    sudoku: {
      description: 'Remplis la grille avec les chiffres de 1 à 9, avec 4 niveaux de difficulté.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#eef2ff"/><g transform="translate(44 9)"><rect width="72" height="72" fill="#f8fafc" stroke="#334155" stroke-width="2"/><g stroke="#94a3b8" stroke-width="0.7"><line x1="8" y1="0" x2="8" y2="72"/><line x1="16" y1="0" x2="16" y2="72"/><line x1="32" y1="0" x2="32" y2="72"/><line x1="40" y1="0" x2="40" y2="72"/><line x1="56" y1="0" x2="56" y2="72"/><line x1="64" y1="0" x2="64" y2="72"/><line x1="0" y1="8" x2="72" y2="8"/><line x1="0" y1="16" x2="72" y2="16"/><line x1="0" y1="32" x2="72" y2="32"/><line x1="0" y1="40" x2="72" y2="40"/><line x1="0" y1="56" x2="72" y2="56"/><line x1="0" y1="64" x2="72" y2="64"/></g><g stroke="#334155" stroke-width="1.6"><line x1="24" y1="0" x2="24" y2="72"/><line x1="48" y1="0" x2="48" y2="72"/><line x1="0" y1="24" x2="72" y2="24"/><line x1="0" y1="48" x2="72" y2="48"/></g><rect x="25" y="25" width="22" height="22" fill="#fde68a"/><g font-family="Arial, sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0f172a"><text x="12" y="14">5</text><text x="36" y="14">3</text><text x="60" y="14">7</text><text x="4" y="22">6</text><text x="20" y="46">8</text><text x="52" y="46">4</text><text x="4" y="54">3</text><text x="68" y="54">1</text><text x="36" y="70">6</text></g><text x="36" y="41" font-family="Arial, sans-serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#1d4ed8">9</text><g font-family="Arial, sans-serif" font-size="3" fill="#64748b"><text x="37" y="51">1 4</text><text x="37" y="56">7 9</text></g></g></svg>'
    },
    mastermind: {
      description: 'Trouve le code secret de 4 pions de couleur en un minimum d’essais.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#f5f3ff"/><rect x="12" y="12" width="136" height="66" rx="10" fill="#ffffff" stroke="#c4b5fd" stroke-width="2"/><g font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle" font-size="16"><circle cx="38" cy="34" r="11" fill="#dc2626"/><text x="38" y="39" fill="#ffffff">●</text><circle cx="68" cy="34" r="11" fill="#2563eb"/><text x="68" y="39" fill="#ffffff">▲</text><circle cx="98" cy="34" r="11" fill="#16a34a"/><text x="98" y="39" fill="#ffffff">■</text><circle cx="128" cy="34" r="11" fill="#facc15"/><text x="128" y="39" fill="#3f2a00">★</text></g><g font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle"><text x="38" y="65" fill="#111827">●</text><text x="54" y="65" fill="#111827">●</text><text x="78" y="65" fill="#6b7280">○</text><text x="94" y="65" fill="#6b7280">○</text><text x="124" y="65" fill="#4b5563" font-size="11">2 bien placés</text></g></svg>'
    },
    solitaire: {
      description: 'Range les cartes par couleur, de l’As au Roi, dans les 4 fondations.',
      preview: '<svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#166534"/><rect x="18" y="14" width="34" height="48" rx="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/><text x="25" y="31" font-size="11" font-weight="bold" fill="#dc2626" font-family="Arial, sans-serif">A♥</text><rect x="36" y="24" width="34" height="48" rx="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/><text x="43" y="41" font-size="11" font-weight="bold" fill="#dc2626" font-family="Arial, sans-serif">7♦</text><rect x="104" y="14" width="34" height="48" rx="5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/><text x="111" y="31" font-size="11" font-weight="bold" fill="#111827" font-family="Arial, sans-serif">K♣</text><rect x="96" y="40" width="48" height="34" rx="6" fill="#facc15"/><text x="120" y="62" font-size="15" text-anchor="middle" font-weight="bold" fill="#3f2a00" font-family="Arial, sans-serif">A♠</text></svg>'
    }
  };

  function getRecordText(game, record) {
    const info = GAME_INFO[game.id] || {};
    const hasPlayed = record.plays > 0 || record.best !== null || record.wins > 0;

    if (!hasPlayed) return 'Pas encore joué';

    if (record.best !== null && game.id !== 'frogger' && !['pong', 'checkers', 'connect-four', 'tic-tac-toe', 'rock-paper-scissors'].includes(game.id)) {
      let unit = 'points';
      if (game.id === 'snake') unit = record.best > 1 ? 'fruits' : 'fruit';
      else if (game.id === 'memory') unit = 'coups';
      else if (game.id === 'minesweeper') unit = 's';
      else if (game.id === 'sudoku') unit = 's';
      else if (game.id === 'space-invaders') unit = 'éliminés';
      else if (game.id === 'mastermind') unit = 'essais';
      else if (game.id === 'solitaire') unit = 's';
      return '🏆 Record : ' + record.best + ' ' + unit;
    }

    if (record.wins > 0) {
      return '🏆 ' + record.wins + (record.wins > 1 ? ' victoires' : ' victoire');
    }

    if (record.best !== null) {
      return '🏆 Record : ' + record.best;
    }

    return 'Déjà joué';
  }

  function renderCards() {
    const grid = document.getElementById('games-grid');
    if (!grid || !window.Site) return;

    grid.innerHTML = '';

    Site.GAMES.forEach(game => {
      const info = GAME_INFO[game.id] || { description: '', preview: '' };
      const record = Site.getRecord(game.id);

      const card = document.createElement('a');
      card.className = 'game-card';
      card.href = game.href;
      card.dataset.categories = game.categories.join(' ');
      card.setAttribute('aria-label', game.title + ' : ' + info.description);

      const preview = document.createElement('div');
      preview.className = 'game-preview';
      preview.innerHTML = info.preview;

      const body = document.createElement('div');
      body.className = 'game-body';

      const title = document.createElement('h2');
      title.textContent = game.title;

      const desc = document.createElement('p');
      desc.className = 'game-desc';
      desc.textContent = info.description;

      const recordLine = document.createElement('p');
      recordLine.className = 'game-record';
      recordLine.textContent = getRecordText(game, record);

      const play = document.createElement('span');
      play.className = 'game-play';
      play.textContent = 'Jouer';

      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(recordLine);
      body.appendChild(play);

      card.appendChild(preview);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function initFilters() {
    const buttons = document.querySelectorAll('.filter-button');
    const cards = document.querySelectorAll('.game-card');

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        buttons.forEach(other => {
          const isActive = other === button;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });

        cards.forEach(card => {
          const categories = (card.dataset.categories || '').split(' ');
          const show = filter === 'all' || categories.includes(filter);
          card.classList.toggle('hidden', !show);
        });
      });
    });
  }

  function initRandomButton() {
    const button = document.getElementById('random-game-button');
    if (!button) return;

    button.addEventListener('click', () => {
      const games = Site.GAMES;
      const randomGame = games[Math.floor(Math.random() * games.length)];
      window.location.href = randomGame.href;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!window.Site) return;
    renderCards();
    initFilters();
    initRandomButton();
  });
})();
