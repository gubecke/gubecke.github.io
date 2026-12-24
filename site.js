// === CODE COMMUN À TOUTES LES PAGES ===
(function () {
  'use strict';

  // === LISTE DES JEUX ===
  const GAMES = [
    { id: 'rock-paper-scissors', href: 'index-rock-paper-scissors.html', title: 'Rock-Paper-Scissors', categories: ['reflexion'] },
    { id: 'memory', href: 'index-memory.html', title: 'Memory', categories: ['reflexion'] },
    { id: 'wack-a-mole', href: 'index-wack-a-mole.html', title: 'Wack-A-Mole', categories: ['arcade'] },
    { id: 'breakout', href: 'index-break-out.html', title: 'Break-out', categories: ['arcade'] },
    { id: 'frogger', href: 'index-frogger.html', title: 'Frogger', categories: ['arcade'] },
    { id: 'connect-four', href: 'index-connect-four.html', title: 'Connect-four', categories: ['reflexion', 'deux-joueurs'] },
    { id: 'space-invaders', href: 'index-space-invaders.html', title: 'Space-Invaders', categories: ['arcade'] },
    { id: 'checkers', href: 'index-checkers.html', title: 'Checkers', categories: ['reflexion'] },
    { id: 'tic-tac-toe', href: 'index-tic-tac-toe.html', title: 'Tic-Tac-Toe', categories: ['reflexion', 'deux-joueurs'] },
    { id: 'snake', href: 'index-snake.html', title: 'Snake', categories: ['arcade'] },
    { id: '2048', href: 'index-2048.html', title: '2048', categories: ['reflexion'] },
    { id: 'minesweeper', href: 'index-minesweeper.html', title: 'Démineur', categories: ['reflexion'] },
    { id: 'pong', href: 'index-pong.html', title: 'Pong', categories: ['arcade', 'deux-joueurs'] },
    { id: 'sudoku', href: 'index-sudoku.html', title: 'Sudoku', categories: ['reflexion'] },
    { id: 'mastermind', href: 'index-mastermind.html', title: 'Mastermind', categories: ['reflexion'] },
    { id: 'solitaire', href: 'index-solitaire.html', title: 'Solitaire', categories: ['reflexion'] }
  ];

  // Jeux du défi du jour (même partie pour tout le monde chaque jour).
  const DAILY_GAMES = ['2048', 'minesweeper', 'sudoku'];

  // === LISTE DES SUCCÈS ===
  const ACHIEVEMENTS = [
    { id: 'snake-first', title: 'Premier fruit', description: 'Manger un fruit à Snake.' },
    { id: 'snake-10', title: 'Appétit', description: 'Manger 10 fruits dans une partie de Snake.' },
    { id: 'snake-25', title: 'Serpent géant', description: 'Manger 25 fruits dans une partie de Snake.' },
    { id: 'memory-win', title: 'Bonne mémoire', description: 'Terminer une partie de Memory.' },
    { id: 'memory-15', title: 'Mémoire éclair', description: 'Terminer Memory en 15 coups ou moins.' },
    { id: 'mole-10', title: 'Marteleur', description: 'Taper 10 taupes dans une partie de Wack-A-Mole.' },
    { id: 'mole-25', title: 'Champion des taupes', description: 'Taper 25 taupes dans une partie de Wack-A-Mole.' },
    { id: 'invaders-first', title: 'Premier envahisseur', description: 'Détruire un envahisseur à Space-Invaders.' },
    { id: 'invaders-win', title: "Vainqueur de l'espace", description: 'Gagner une partie de Space-Invaders.' },
    { id: 'breakout-first', title: 'Première brique', description: 'Casser une brique à Break-out.' },
    { id: 'breakout-win', title: 'Tout casser', description: 'Gagner une partie de Break-out.' },
    { id: 'frogger-win', title: 'Traversée réussie', description: 'Gagner une partie de Frogger.' },
    { id: 'checkers-win', title: 'Roi des dames', description: "Battre l'ordinateur à Checkers." },
    { id: 'checkers-hard', title: 'Imbattable aux dames', description: "Battre l'ordinateur à Checkers en mode Difficile." },
    { id: 'connect4-win', title: 'Quatre alignés', description: "Battre l'ordinateur à Connect-four." },
    { id: 'connect4-hard', title: 'Stratège', description: "Battre l'ordinateur à Connect-four en mode Difficile." },
    { id: 'ttt-win', title: 'Trois de suite', description: "Battre l'ordinateur au Tic-Tac-Toe." },
    { id: 'ttt-unbeatable', title: 'Invincible', description: "Faire match nul contre l'ordinateur Impossible au Tic-Tac-Toe." },
    { id: 'rps-win', title: 'Bonne pioche', description: 'Gagner une manche à Rock-Paper-Scissors.' },
    { id: 'rps-5', title: 'Main chaude', description: 'Gagner 5 manches à Rock-Paper-Scissors.' },
    { id: '2048-tile', title: 'Case 2048', description: 'Atteindre la case 2048.' },
    { id: 'minesweeper-win', title: 'Démineur', description: 'Gagner une partie de Démineur.' },
    { id: 'pong-win', title: 'Roi de la raquette', description: "Battre l'ordinateur au Pong." },
    { id: 'explorer', title: 'Explorateur', description: 'Jouer à au moins 5 jeux différents.' },
    { id: 'daily-first', title: 'Défi relevé', description: 'Réussir un défi du jour.' },
    { id: 'daily-3', title: 'Trois jours de suite', description: 'Réussir le défi du jour 3 jours de suite.' },
    { id: 'daily-7', title: 'Une semaine de défis', description: 'Réussir le défi du jour 7 jours de suite.' },
    { id: 'daily-all', title: 'Sans faute', description: 'Réussir les 3 jeux du défi du jour le même jour.' },
    { id: 'sudoku-win', title: 'Première grille', description: 'Terminer une grille de Sudoku.' },
    { id: 'sudoku-hard', title: 'As du Sudoku', description: 'Terminer une grille de Sudoku en mode Difficile ou Expert.' },
    { id: 'sudoku-expert', title: 'Maître du Sudoku', description: 'Terminer une grille de Sudoku en mode Expert.' },
    { id: 'solitaire-win', title: 'Réussite', description: 'Gagner une partie de Solitaire.' },
    { id: 'solitaire-draw3', title: 'Sans filet', description: 'Gagner une partie de Solitaire en tirant 3 cartes.' },
    { id: 'mastermind-win', title: 'Code percé', description: 'Trouver le code secret au Mastermind.' },
    { id: 'mastermind-5', title: 'Cinq sur cinq', description: 'Gagner 5 parties de Mastermind.' },
    { id: 'mastermind-fast', title: 'Limite', description: 'Trouver le code du Mastermind en 5 essais ou moins.' },
    { id: '2048-6x6', title: 'Grande grille', description: 'Atteindre la tuile 2048 en mode 6 × 6 au 2048.' },
    { id: 'minesweeper-custom', title: 'Sur mesure', description: 'Gagner une partie de Démineur personnalisée.' },
    { id: 'snake-fast', title: 'Serpent rapide', description: 'Manger 10 fruits en vitesse rapide à Snake.' },
    { id: 'pong-4', title: 'Quatre raquettes', description: "Battre l'ordinateur au Pong en mode 4 raquettes." }
  ];

  // === TUTORIELS (3 étapes, montrés à la première ouverture de chaque jeu) ===
  const TUTORIALS = {
    'rock-paper-scissors': [
      { title: 'Choisis ta main', text: 'Choisis pierre, feuille ou ciseaux, puis valide.' },
      { title: 'L’ordinateur répond', text: 'L’ordinateur choisit une main en même temps que toi.' },
      { title: 'Qui gagne ?', text: 'La pierre bat les ciseaux, les ciseaux battent la feuille et la feuille bat la pierre.' }
    ],
    memory: [
      { title: 'Retourne deux cartes', text: 'Clique sur une carte pour la retourner, puis sur une deuxième.' },
      { title: 'Trouve les paires', text: 'Si les deux cartes sont identiques, elles restent visibles.' },
      { title: 'Termine le plateau', text: 'Retrouve toutes les paires en un minimum de coups.' }
    ],
    'wack-a-mole': [
      { title: 'Tape sur les taupes', text: 'Tape sur les taupes dès qu’elles sortent de leur trou.' },
      { title: '60 secondes', text: 'Tu as 60 secondes pour en taper le plus possible.' },
      { title: 'Marque des points', text: 'Chaque taupe touchée rapporte un point.' }
    ],
    breakout: [
      { title: 'Bouge la raquette', text: 'Déplace la raquette avec les flèches, ZQSD / WASD ou le doigt.' },
      { title: 'Casse les briques', text: 'Renvoie la balle pour casser toutes les briques en haut.' },
      { title: 'Reste en jeu', text: 'Ne laisse pas la balle tomber sous la raquette.' }
    ],
    frogger: [
      { title: 'Traverse la route', text: 'Avance avec les flèches ou en glissant sur le plateau, sans toucher les voitures.' },
      { title: 'Passe la rivière', text: 'Saute sur les troncs pour ne pas tomber à l’eau.' },
      { title: 'Atteins le haut', text: 'Rejoins les cases vertes en haut du plateau.' }
    ],
    'connect-four': [
      { title: 'Choisis une colonne', text: 'Clique sur une colonne pour y faire tomber un jeton.' },
      { title: 'Aligne quatre jetons', text: 'Quatre jetons de ta couleur en ligne, en colonne ou en diagonale : tu gagnes.' },
      { title: 'Pense à bloquer', text: 'Contre l’ordinateur, surveille aussi ses alignements.' }
    ],
    'space-invaders': [
      { title: 'Déplace ton vaisseau', text: 'Utilise les flèches ou glisse ton doigt sur le plateau.' },
      { title: 'Tire sur les envahisseurs', text: 'Appuie pour tirer et éliminer les envahisseurs.' },
      { title: 'Protège le bas', text: 'Ne les laisse pas atteindre le bas de la grille.' }
    ],
    checkers: [
      { title: 'Avance en diagonale', text: 'Déplace un pion en diagonale vers l’avant.' },
      { title: 'Les prises sont obligatoires', text: 'Si une prise est possible, tu dois la faire. Enchaîne plusieurs prises si tu peux.' },
      { title: 'Deviens roi', text: 'Atteins la dernière rangée pour transformer ton pion en roi.' }
    ],
    'tic-tac-toe': [
      { title: 'Pose ton symbole', text: 'Choisis une case libre pour poser X ou O.' },
      { title: 'Aligne trois symboles', text: 'Trois symboles en ligne, en colonne ou en diagonale : c’est gagné.' },
      { title: 'Bloque l’adversaire', text: 'Contre l’ordinateur, pense aussi à bloquer ses alignements.' }
    ],
    snake: [
      { title: 'Dirige le serpent', text: 'Utilise les flèches ou glisse ton doigt sur le plateau.' },
      { title: 'Mange les fruits', text: 'Chaque fruit te fait grandir et rapporte un point.' },
      { title: 'Évite les obstacles', text: 'Ne touche ni les murs ni ta propre queue.' }
    ],
    '2048': [
      { title: 'Fais glisser les tuiles', text: 'Utilise les flèches, ZQSD / WASD ou glisse ton doigt sur le plateau.' },
      { title: 'Fusionne les tuiles', text: 'Deux tuiles identiques qui se rencontrent fusionnent et s’additionnent.' },
      { title: 'Atteins 2048', text: 'Continue jusqu’à créer la tuile 2048, ou essaie les grilles 5 × 5 et 6 × 6.' }
    ],
    minesweeper: [
      { title: 'Découvre une case', text: 'Clique sur une case pour la découvrir. La première est toujours sûre.' },
      { title: 'Lis les chiffres', text: 'Un chiffre indique le nombre de mines dans les cases voisines.' },
      { title: 'Pose des drapeaux', text: 'Utilise un clic droit, la touche F ou le mode drapeau pour marquer une mine.' }
    ],
    pong: [
      { title: 'Renvoie la balle', text: 'Bouge ta raquette pour renvoyer la balle.' },
      { title: 'Commandes', text: 'Solo : W/S ou flèches. À deux : W/S à gauche et flèches à droite. Espace pour la pause.' },
      { title: 'Premier à 5 points', text: 'Le premier joueur à marquer 5 points gagne la partie.' }
    ],
    sudoku: [
      { title: 'Remplis les cases vides', text: 'Chaque case vide reçoit un chiffre de 1 à 9.' },
      { title: 'Une seule règle', text: 'Chaque ligne, chaque colonne et chaque carré de 3 × 3 contient chaque chiffre une seule fois.' },
      { title: 'Indices et notes', text: 'Tu disposes de 3 indices maximum par grille et tu peux écrire des notes au crayon.' }
    ],
    mastermind: [
      { title: 'Compose un code', text: 'Choisis 4 pions de couleur, puis valide ta proposition.' },
      { title: 'Lis les indices', text: '● = pion bien placé. ○ = bonne couleur, mais mal placée.' },
      { title: 'Trouve le code', text: 'Déduis le code secret avant la fin des essais.' }
    ],
    solitaire: [
      { title: 'Déplace les cartes', text: 'Clique sur une carte puis sur sa destination. Double-clique pour l’envoyer à sa fondation.' },
      { title: 'Range par couleur', text: 'Monte les fondations de l’As jusqu’au Roi, une couleur par fondation.' },
      { title: 'Pioche dans le talon', text: 'Clique sur le talon pour piocher ; quand il est vide, clique pour retourner la défausse.' }
    ]
  };

  // === PROFILS LOCAUX ===
  const DEFAULT_PROFILE = { id: 'default', name: 'Joueur 1' };

  function getProfiles() {
    let profiles = readStorage('gbg:profiles', null);
    if (!Array.isArray(profiles)) profiles = [];
    profiles = profiles.filter(profile => profile && typeof profile.id === 'string' && typeof profile.name === 'string');
    if (!profiles.some(profile => profile.id === DEFAULT_PROFILE.id)) {
      profiles.unshift({ id: DEFAULT_PROFILE.id, name: DEFAULT_PROFILE.name });
    }
    return profiles;
  }

  function getCurrentProfileId() {
    const id = readStorage('gbg:current-profile', DEFAULT_PROFILE.id);
    return getProfiles().some(profile => profile.id === id) ? id : DEFAULT_PROFILE.id;
  }

  function getCurrentProfile() {
    const id = getCurrentProfileId();
    return getProfiles().find(profile => profile.id === id) || { id: DEFAULT_PROFILE.id, name: DEFAULT_PROFILE.name };
  }

  function profileDataKey(key) {
    const id = getCurrentProfileId();
    return id === DEFAULT_PROFILE.id ? 'gbg:' + key : 'gbg:p:' + id + ':' + key;
  }

  function readData(key, fallback) {
    return readStorage(profileDataKey(key), fallback);
  }

  function writeData(key, value) {
    writeStorage(profileDataKey(key), value);
  }

  function removeData(key) {
    try {
      localStorage.removeItem(profileDataKey(key));
    } catch (error) {
      // Rien à effacer si le stockage est bloqué.
    }
  }

  function switchProfile(id) {
    if (!getProfiles().some(profile => profile.id === id)) return false;
    if (id === getCurrentProfileId()) return true;
    writeStorage('gbg:current-profile', id);
    window.location.reload();
    return true;
  }

  function createProfile(name) {
    const clean = String(name || '').trim().slice(0, 20);
    if (!clean) return null;
    const profiles = getProfiles();
    if (profiles.length >= 8) return null;
    if (profiles.some(profile => profile.name.toLowerCase() === clean.toLowerCase())) return null;
    const id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
    profiles.push({ id: id, name: clean });
    writeStorage('gbg:profiles', profiles);
    writeStorage('gbg:current-profile', id);
    window.location.reload();
    return id;
  }

  // === STOCKAGE LOCAL (records, succès, préférences) ===
  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Stockage bloqué (navigation privée, etc.) : le site marche sans.
    }
  }

  function getRecord(gameId) {
    const record = readData('record:' + gameId, null);
    if (!record || typeof record !== 'object') {
      return { best: null, wins: 0, plays: 0 };
    }
    return {
      best: typeof record.best === 'number' ? record.best : null,
      wins: record.wins || 0,
      plays: record.plays || 0
    };
  }

  function writeRecord(gameId, record) {
    writeData('record:' + gameId, record);
  }

  const SCORE_UNITS = {
    snake: 'fruits',
    '2048': 'points',
    memory: 'coups',
    minesweeper: 'secondes',
    sudoku: 'secondes',
    'wack-a-mole': 'points',
    breakout: 'points',
    'space-invaders': 'envahisseurs',
    mastermind: 'essais',
    solitaire: 'secondes'
  };
  const pendingScores = {};

  function rememberScore(gameId, score) {
    pendingScores[gameId] = { score: score, at: Date.now() };
  }

  // Enregistre un score. lowerIsBetter = true pour les jeux où le plus petit score gagne (Memory, Démineur).
  function saveScore(gameId, value, lowerIsBetter) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return { best: getRecord(gameId).best, isBest: false };
    }
    rememberScore(gameId, value);
    const record = getRecord(gameId);
    let isBest = false;
    if (record.best === null || (lowerIsBetter ? value < record.best : value > record.best)) {
      record.best = value;
      isBest = true;
      writeRecord(gameId, record);
    }
    return { best: record.best, isBest: isBest };
  }

  // === STATISTIQUES ET HISTORIQUE DES 20 DERNIÈRES PARTIES ===
  function getStats() {
    const stored = readData('stats', null);
    if (!stored || typeof stored !== 'object') return { games: {}, history: [] };
    return {
      games: stored.games && typeof stored.games === 'object' ? stored.games : {},
      history: Array.isArray(stored.history) ? stored.history : []
    };
  }

  function getGameStats(gameId) {
    const gameStats = getStats().games[gameId];
    if (!gameStats || typeof gameStats !== 'object') return { winStreak: 0, bestStreak: 0 };
    return {
      winStreak: typeof gameStats.winStreak === 'number' ? gameStats.winStreak : 0,
      bestStreak: typeof gameStats.bestStreak === 'number' ? gameStats.bestStreak : 0
    };
  }

  function getHistory() {
    return getStats().history.slice().sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  function addHistoryEntry(gameId, won, score, unit) {
    let finalScore = typeof score === 'number' && Number.isFinite(score) ? score : null;
    let finalUnit = typeof unit === 'string' ? unit : (SCORE_UNITS[gameId] || '');
    const pending = pendingScores[gameId];
    if (finalScore === null && pending && Date.now() - pending.at < 5000) {
      finalScore = pending.score;
      finalUnit = SCORE_UNITS[gameId] || finalUnit;
    }
    delete pendingScores[gameId];

    const stats = getStats();
    const entry = { game: gameId, won: !!won, at: Date.now() };
    if (finalScore !== null) {
      entry.score = finalScore;
      entry.unit = finalUnit;
    }
    stats.history.push(entry);
    if (stats.history.length > 20) stats.history = stats.history.slice(-20);

    const gameStats = stats.games[gameId] || { winStreak: 0, bestStreak: 0 };
    if (won) {
      gameStats.winStreak = (gameStats.winStreak || 0) + 1;
      if (gameStats.winStreak > (gameStats.bestStreak || 0)) gameStats.bestStreak = gameStats.winStreak;
    } else {
      gameStats.winStreak = 0;
    }
    stats.games[gameId] = { winStreak: gameStats.winStreak || 0, bestStreak: gameStats.bestStreak || 0 };
    writeData('stats', stats);
  }

  // === TEMPS DE JEU ===
  function getPlaytime() {
    const stored = readData('playtime', null);
    if (!stored || typeof stored !== 'object') return { total: 0, byGame: {}, days: {} };
    return {
      total: typeof stored.total === 'number' ? stored.total : 0,
      byGame: stored.byGame && typeof stored.byGame === 'object' ? stored.byGame : {},
      days: stored.days && typeof stored.days === 'object' ? stored.days : {}
    };
  }

  function addPlaytime(seconds, gameId) {
    if (!gameId || !(seconds > 0)) return;
    const playtime = getPlaytime();
    playtime.total += seconds;
    playtime.byGame[gameId] = (playtime.byGame[gameId] || 0) + seconds;
    const today = todayKey();
    playtime.days[today] = (playtime.days[today] || 0) + seconds;
    const days = Object.keys(playtime.days).sort();
    while (days.length > 30) delete playtime.days[days.shift()];
    writeData('playtime', playtime);
  }

  function getCurrentGameId() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    const game = GAMES.find(item => item.href === page);
    return game ? game.id : null;
  }

  function initPlaytimeTracker() {
    const gameId = getCurrentGameId();
    if (!gameId) return;
    let pending = 0;
    let lastTick = Date.now();

    function addElapsed() {
      const now = Date.now();
      if (document.visibilityState === 'visible') {
        const delta = Math.min(30, Math.max(0, Math.floor((now - lastTick) / 1000)));
        pending += delta;
      }
      lastTick = now;
    }

    function flush() {
      addElapsed();
      if (pending <= 0) return;
      const seconds = pending;
      pending = 0;
      addPlaytime(seconds, gameId);
    }

    setInterval(() => {
      addElapsed();
      if (pending >= 5) flush();
    }, 1000);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) flush();
      lastTick = Date.now();
    });
  }

  function checkExplorerAchievement() {
    const played = GAMES.filter(game => getRecord(game.id).plays > 0).length;
    if (played >= 5) {
      unlockAchievement('explorer');
    }
  }

  function recordPlay(gameId, score, unit) {
    const record = getRecord(gameId);
    record.plays += 1;
    writeRecord(gameId, record);
    addHistoryEntry(gameId, false, score, unit);
    checkExplorerAchievement();
    return record;
  }

  function recordWin(gameId, score, unit) {
    const record = getRecord(gameId);
    record.plays += 1;
    record.wins += 1;
    writeRecord(gameId, record);
    addHistoryEntry(gameId, true, score, unit);
    checkExplorerAchievement();
    // Petite pluie de confettis pour fêter la victoire (pas à chaque manche de RPS).
    if (gameId !== 'rock-paper-scissors') celebrate();
    return record;
  }

  // === SUCCÈS ===
  function getUnlockedAchievements() {
    const unlocked = readData('achievements', []);
    return Array.isArray(unlocked) ? unlocked : [];
  }

  function hasAchievement(id) {
    return getUnlockedAchievements().includes(id);
  }

  function unlockAchievement(id) {
    const definition = ACHIEVEMENTS.find(achievement => achievement.id === id);
    if (!definition) return false;

    const unlocked = getUnlockedAchievements();
    if (unlocked.includes(id)) return false;

    unlocked.push(id);
    writeData('achievements', unlocked);
    showToast('🏆 Succès débloqué : ' + definition.title);
    return true;
  }

  // Efface records, succès, défi du jour et parties sauvegardées du joueur actif (garde les préférences).
  function resetAll() {
    try {
      const id = getCurrentProfileId();
      const base = id === DEFAULT_PROFILE.id ? 'gbg:' : 'gbg:p:' + id + ':';
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || key.indexOf(base) !== 0) continue;
        const rest = key.slice(base.length);
        if (rest.indexOf('record:') === 0 || rest.indexOf('save:') === 0 || rest === 'achievements' || rest === 'daily' || rest === 'stats' || rest === 'playtime') {
          keys.push(key);
        }
      }
      keys.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      // Rien à effacer si le stockage est bloqué.
    }
  }

  // === DÉFI DU JOUR ===
  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function todayKey(date) {
    const current = date || new Date();
    return current.getFullYear() + '-' + pad2(current.getMonth() + 1) + '-' + pad2(current.getDate());
  }

  function dateFromKey(key) {
    const parts = String(key).split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2], 12);
  }

  function formatDateKey(key) {
    try {
      return dateFromKey(key).toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch (error) {
      return key;
    }
  }

  function shiftDateKey(key, days) {
    const date = dateFromKey(key);
    date.setDate(date.getDate() + days);
    return todayKey(date);
  }

  function getDailyData() {
    const data = readData('daily', null);
    if (!data || typeof data !== 'object' || !data.results || typeof data.results !== 'object') {
      return { results: {} };
    }
    return data;
  }

  function getDailyResult(dateKey, gameId) {
    const day = getDailyData().results[dateKey];
    if (!day || typeof day !== 'object') return null;
    const result = day[gameId];
    return result && typeof result === 'object' ? result : null;
  }

  function isDailyDayWon(dateKey) {
    const day = getDailyData().results[dateKey];
    if (!day || typeof day !== 'object') return false;
    return DAILY_GAMES.some(gameId => day[gameId] && day[gameId].won === true);
  }

  function isDailyDayPlayed(dateKey) {
    const day = getDailyData().results[dateKey];
    if (!day || typeof day !== 'object') return false;
    return DAILY_GAMES.some(gameId => day[gameId]);
  }

  // Série : jours consécutifs avec au moins un jeu du défi réussi.
  // La série reste active tant que le défi d'aujourd'hui n'est pas encore joué.
  function getDailyStreak() {
    const data = getDailyData();
    const today = todayKey();
    let current = 0;
    let cursor = isDailyDayWon(today) ? today : shiftDateKey(today, -1);
    while (isDailyDayWon(cursor)) {
      current++;
      cursor = shiftDateKey(cursor, -1);
    }

    const days = Object.keys(data.results).filter(isDailyDayWon).sort();
    let best = 0;
    let run = 0;
    let previous = null;
    days.forEach(day => {
      run = previous !== null && shiftDateKey(previous, 1) === day ? run + 1 : 1;
      if (run > best) best = run;
      previous = day;
    });
    if (typeof data.bestStreak === 'number' && data.bestStreak > best) best = data.bestStreak;
    if (current > best) best = current;
    return { current: current, best: best };
  }

  function saveDailyResult(dateKey, gameId, won, score) {
    const data = getDailyData();
    if (!data.results[dateKey] || typeof data.results[dateKey] !== 'object') {
      data.results[dateKey] = {};
    }
    const previous = data.results[dateKey][gameId];
    // Un seul essai par jeu et par jour : le premier résultat est gardé.
    if (previous) {
      return { result: previous, alreadyPlayed: true, streak: getDailyStreak() };
    }

    const result = {
      won: !!won,
      score: typeof score === 'number' && Number.isFinite(score) ? score : null,
      at: Date.now()
    };
    data.results[dateKey][gameId] = result;

    // On garde les 60 derniers jours.
    const keys = Object.keys(data.results).sort();
    while (keys.length > 60) {
      delete data.results[keys.shift()];
    }

    writeData('daily', data);
    let streak = getDailyStreak();
    if (streak.current > (data.bestStreak || 0)) {
      data.bestStreak = streak.current;
      writeData('daily', data);
      streak = getDailyStreak();
    }

    if (won) {
      unlockAchievement('daily-first');
      if (streak.current >= 3) unlockAchievement('daily-3');
      if (streak.current >= 7) unlockAchievement('daily-7');
      const day = data.results[dateKey];
      if (DAILY_GAMES.every(id => day[id] && day[id].won === true)) {
        unlockAchievement('daily-all');
      }
    }

    return { result: result, alreadyPlayed: false, streak: streak };
  }

  function getDailyGameInfo(gameId) {
    return GAMES.find(game => game.id === gameId) || null;
  }

  // Affiche le bandeau du défi du jour dans un jeu. Renvoie la date du défi, ou null.
  function setupDailyBanner() {
    let requested = null;
    try {
      requested = new URLSearchParams(window.location.search).get('daily');
    } catch (error) {
      return null;
    }
    if (!requested || requested !== todayKey()) return null;

    const banner = document.getElementById('daily-banner');
    if (banner) {
      banner.classList.remove('hidden');
      banner.innerHTML = '';
      const text = document.createElement('span');
      text.textContent = '📅 Défi du jour — ' + formatDateKey(requested);
      const link = document.createElement('a');
      link.href = 'index-daily.html';
      link.textContent = 'Voir le défi';
      const note = document.createElement('span');
      note.className = 'daily-banner-note';
      note.textContent = 'Un seul essai par jour. La partie est la même pour tout le monde.';
      banner.appendChild(text);
      banner.appendChild(link);
      banner.appendChild(note);
    }
    return requested;
  }

  // === NOMBRE ALÉATOIRE REPRODUCTIBLE (même graine = même partie) ===
  function hashString(text) {
    let hash = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function createRandom(seed) {
    let state = hashString(String(seed));
    return function () {
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // === REPRENDRE UNE PARTIE ===
  function getSave(gameId) {
    const save = readData('save:' + gameId, null);
    if (!save || typeof save !== 'object' || !save.state) return null;
    return save.state;
  }

  function saveGame(gameId, state) {
    writeData('save:' + gameId, { v: 1, updatedAt: Date.now(), state: state });
  }

  function clearSave(gameId) {
    removeData('save:' + gameId);
  }

  function formatDuration(totalSeconds) {
    const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return minutes + ':' + pad2(seconds);
  }

  // === MESSAGES À L'ÉCRAN ===
  let toastTimer = null;

  function showToast(message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'site-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // === PARTAGE ===
  function copyShareText(fullText) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText)
        .then(() => showToast('Score copié ! Colle-le où tu veux.'))
        .catch(() => showToast(fullText));
    } else {
      showToast(fullText);
    }
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach(word => {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width <= maxWidth || !line) {
        line = test;
      } else if (lines.length < maxLines - 1) {
        lines.push(line);
        line = word;
      } else if (!line.endsWith('…')) {
        line += '…';
      }
    });
    if (line) lines.push(line);
    return lines.slice(0, maxLines);
  }

  // Crée une image PNG du score (600 × 400) pour le partage.
  function buildShareImage(title, text, url) {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Canvas indisponible')); return; }

        const gradient = ctx.createLinearGradient(0, 0, 600, 400);
        gradient.addColorStop(0, '#14532d');
        gradient.addColorStop(1, '#4CAF50');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 600, 400);

        const x = 28, y = 28, w = 544, h = 344, r = 24;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#166534';
        ctx.font = 'bold 22px Arial, sans-serif';
        ctx.fillText('Guillaume Becker Games', 300, 82);

        let titleSize = 42;
        ctx.font = 'bold ' + titleSize + 'px Arial, sans-serif';
        while (titleSize > 24 && ctx.measureText(title).width > 480) {
          titleSize -= 2;
          ctx.font = 'bold ' + titleSize + 'px Arial, sans-serif';
        }
        ctx.fillStyle = '#111827';
        ctx.fillText(String(title).slice(0, 40), 300, 146);

        ctx.font = '24px Arial, sans-serif';
        ctx.fillStyle = '#1f2937';
        const lines = wrapCanvasText(ctx, text, 470, 4);
        const startY = 200 - (lines.length - 1) * 16;
        lines.forEach((line, index) => ctx.fillText(line, 300, startY + index * 34));

        ctx.font = '15px Arial, sans-serif';
        ctx.fillStyle = '#4b5563';
        const dateText = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        const siteText = String(url || 'gubecke.github.io').replace(/^https?:\/\//, '');
        ctx.fillText(dateText + ' · ' + siteText, 300, 338);

        if (canvas.toBlob) {
          canvas.toBlob(blob => {
            if (blob) resolve(blob);
            else reject(new Error('Image impossible'));
          }, 'image/png');
        } else {
          reject(new Error('Image impossible'));
        }
      } catch (error) {
        reject(error);
      }
    });
  }

  function downloadBlob(blob, fileName) {
    const link = document.createElement('a');
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    link.download = fileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
  }

  async function shareScore(title, text, options) {
    const opts = options || {};
    const url = opts.url || (window.location.origin + window.location.pathname);
    const fullText = text + ' — ' + url;

    let file = null;
    if (opts.image !== false) {
      try {
        const blob = await buildShareImage(title, text, url);
        file = new File([blob], 'score-guillaume-becker-games.png', { type: 'image/png' });
      } catch (error) {
        file = null;
      }
    }

    if (navigator.share) {
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ title: title, text: fullText, files: [file] });
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return;
        }
      }
      try {
        await navigator.share({ title: title, text: text, url: url });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
      copyShareText(fullText);
      return;
    }

    if (file) {
      downloadBlob(file, 'score-guillaume-becker-games.png');
      copyShareText(fullText);
      setTimeout(() => showToast('Image du score téléchargée. Texte copié !'), 50);
      return;
    }

    copyShareText(fullText);
  }

  // === ANIMATION DE VICTOIRE (confettis) ===
  let celebrateLayer = null;
  let celebrateTimer = null;

  function celebrate() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (!celebrateLayer) {
      celebrateLayer = document.createElement('div');
      celebrateLayer.className = 'confetti-layer';
      celebrateLayer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(celebrateLayer);
    }

    clearTimeout(celebrateTimer);
    celebrateLayer.innerHTML = '';
    const colors = ['#4CAF50', '#f59e0b', '#3b82f6', '#ef4444', '#a855f7', '#facc15'];

    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.25) + 's';
      piece.style.animationDuration = (1 + Math.random() * 0.7) + 's';
      if (i % 3 === 0) piece.style.borderRadius = '50%';
      celebrateLayer.appendChild(piece);
    }

    celebrateTimer = setTimeout(() => {
      if (celebrateLayer) celebrateLayer.innerHTML = '';
    }, 2200);
  }

  // === SONS (courts, générés par le navigateur, coupés par défaut) ===
  const sound = (function () {
    let audioContext = null;

    const presets = {
      click: [{ f: 600, d: 0.05, type: 'square', v: 0.04 }],
      flip: [{ f: 440, d: 0.06, type: 'sine', v: 0.08 }],
      move: [{ f: 330, d: 0.05, type: 'triangle', v: 0.08 }],
      drop: [{ f: 260, d: 0.08, type: 'triangle', v: 0.09 }],
      eat: [{ f: 660, d: 0.07, type: 'square', v: 0.05 }, { f: 880, d: 0.08, type: 'square', v: 0.05, delay: 0.06 }],
      match: [{ f: 523, d: 0.1, type: 'sine', v: 0.09 }, { f: 784, d: 0.14, type: 'sine', v: 0.09, delay: 0.1 }],
      hit: [{ f: 180, d: 0.08, type: 'square', v: 0.08 }],
      brick: [{ f: 520, d: 0.06, type: 'square', v: 0.06 }],
      paddle: [{ f: 300, d: 0.05, type: 'triangle', v: 0.08 }],
      shoot: [{ f: 900, d: 0.05, type: 'sawtooth', v: 0.035 }],
      boom: [{ f: 160, d: 0.12, type: 'sawtooth', v: 0.07 }],
      capture: [{ f: 300, d: 0.08, type: 'square', v: 0.06 }, { f: 500, d: 0.08, type: 'square', v: 0.06, delay: 0.07 }],
      flag: [{ f: 700, d: 0.05, type: 'triangle', v: 0.07 }],
      merge: [{ f: 480, d: 0.07, type: 'triangle', v: 0.07 }],
      score: [{ f: 660, d: 0.1, type: 'triangle', v: 0.09 }],
      win: [{ f: 523, d: 0.12, type: 'sine', v: 0.09 }, { f: 659, d: 0.12, type: 'sine', v: 0.09, delay: 0.12 }, { f: 784, d: 0.2, type: 'sine', v: 0.09, delay: 0.24 }],
      lose: [{ f: 330, d: 0.15, type: 'sawtooth', v: 0.06 }, { f: 220, d: 0.25, type: 'sawtooth', v: 0.06, delay: 0.15 }],
      draw: [{ f: 440, d: 0.12, type: 'sine', v: 0.08 }]
    };

    function getEnabled() {
      return readStorage('gbg:sound', false) === true;
    }

    function setEnabled(enabled) {
      writeStorage('gbg:sound', !!enabled);
      updateMenuControls();
      if (enabled) play('click');
    }

    function play(name) {
      if (!getEnabled()) return;
      const notes = presets[name] || presets.click;
      try {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!audioContext) audioContext = new AudioCtor();
        if (audioContext.state === 'suspended') audioContext.resume();
        const now = audioContext.currentTime;
        notes.forEach(note => {
          const oscillator = audioContext.createOscillator();
          const gain = audioContext.createGain();
          oscillator.type = note.type || 'sine';
          oscillator.frequency.value = note.f;
          const start = now + (note.delay || 0);
          const end = start + note.d;
          gain.gain.setValueAtTime(note.v || 0.07, start);
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          oscillator.connect(gain);
          gain.connect(audioContext.destination);
          oscillator.start(start);
          oscillator.stop(end + 0.02);
        });
      } catch (error) {
        // Si le navigateur bloque le son, le jeu continue sans bruit.
      }
    }

    return { getEnabled: getEnabled, setEnabled: setEnabled, play: play };
  })();

  // === THÈME (clair / sombre) ===
  function getTheme() {
    return readStorage('gbg:theme', 'light') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    writeStorage('gbg:theme', theme);
    updateMenuControls();
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  // === ACCESSIBILITÉ (contraste élevé, grande taille du texte) ===
  function ensureAccessibilityStyles() {
    if (document.querySelector('link[data-accessibility]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'accessibility.css';
    link.dataset.accessibility = 'true';
    document.head.appendChild(link);
  }

  function getContrast() {
    return readStorage('gbg:contrast', false) === true;
  }

  function setContrast(enabled) {
    writeStorage('gbg:contrast', !!enabled);
    applyAccessibilityPrefs();
    updateMenuControls();
  }

  function getLargeText() {
    return readStorage('gbg:textsize', false) === true;
  }

  function setLargeText(enabled) {
    writeStorage('gbg:textsize', !!enabled);
    applyAccessibilityPrefs();
    updateMenuControls();
  }

  function applyAccessibilityPrefs() {
    const root = document.documentElement;
    if (getContrast()) root.dataset.contrast = 'high';
    else delete root.dataset.contrast;
    if (getLargeText()) root.dataset.textsize = 'large';
    else delete root.dataset.textsize;
  }

  // === TUTORIELS ===
  let tutorialOverlay = null;
  let tutorialPreviousFocus = null;

  function showTutorial(gameId) {
    const steps = TUTORIALS[gameId];
    if (!steps || !steps.length) return;
    if (tutorialOverlay) tutorialOverlay.remove();
    tutorialPreviousFocus = document.activeElement;
    let stepIndex = 0;

    const overlay = document.createElement('div');
    overlay.id = 'site-tutorial';
    overlay.className = 'tutorial-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'site-tutorial-title');
    const card = document.createElement('div');
    card.className = 'tutorial-card';
    overlay.appendChild(card);
    tutorialOverlay = overlay;

    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeTutorial();
      }
    }

    function closeTutorial() {
      if (tutorialOverlay) {
        tutorialOverlay.remove();
        tutorialOverlay = null;
      }
      document.removeEventListener('keydown', onKey);
      const done = readStorage('gbg:tutorials', {});
      const map = done && typeof done === 'object' ? done : {};
      map[gameId] = true;
      writeStorage('gbg:tutorials', map);
      if (tutorialPreviousFocus && typeof tutorialPreviousFocus.focus === 'function') {
        tutorialPreviousFocus.focus();
      }
    }

    function renderStep() {
      card.innerHTML = '';
      const counter = document.createElement('p');
      counter.className = 'tutorial-counter';
      counter.textContent = 'Étape ' + (stepIndex + 1) + ' sur ' + steps.length;

      const title = document.createElement('h2');
      title.id = 'site-tutorial-title';
      title.textContent = steps[stepIndex].title;

      const text = document.createElement('p');
      text.className = 'tutorial-text';
      text.textContent = steps[stepIndex].text;

      const dots = document.createElement('div');
      dots.className = 'tutorial-dots';
      dots.setAttribute('aria-hidden', 'true');
      steps.forEach((step, index) => {
        const dot = document.createElement('span');
        dot.className = 'tutorial-dot' + (index === stepIndex ? ' active' : '');
        dots.appendChild(dot);
      });

      const actions = document.createElement('div');
      actions.className = 'tutorial-actions';
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'tutorial-skip no-bounce';
      skip.textContent = 'Passer';
      skip.addEventListener('click', closeTutorial);
      actions.appendChild(skip);

      if (stepIndex > 0) {
        const previous = document.createElement('button');
        previous.type = 'button';
        previous.className = 'tutorial-prev no-bounce';
        previous.textContent = 'Précédent';
        previous.addEventListener('click', () => {
          stepIndex--;
          renderStep();
        });
        actions.appendChild(previous);
      }

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'tutorial-next no-bounce';
      next.textContent = stepIndex === steps.length - 1 ? 'Terminer' : 'Suivant';
      next.addEventListener('click', () => {
        if (stepIndex === steps.length - 1) {
          closeTutorial();
        } else {
          stepIndex++;
          renderStep();
        }
      });
      actions.appendChild(next);

      card.appendChild(counter);
      card.appendChild(title);
      card.appendChild(text);
      card.appendChild(dots);
      card.appendChild(actions);
      next.focus();
    }

    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    renderStep();
  }

  function initTutorial() {
    const gameId = getCurrentGameId();
    if (!gameId || !TUTORIALS[gameId]) return;
    const done = readStorage('gbg:tutorials', {});
    if (done && typeof done === 'object' && done[gameId]) return;
    showTutorial(gameId);
  }

  // === PLEIN ÉCRAN ===
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  // === PAUSE AUTOMATIQUE ===
  function requestPause() {
    document.dispatchEvent(new CustomEvent('site:pause'));
  }

  // === MENU ===
  let menuToggle = null;
  let sideMenu = null;
  let menuBackdrop = null;

  function buildMenu() {
    sideMenu = document.getElementById('side-menu');
    if (!sideMenu) return;

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    sideMenu.innerHTML = '';

    function makeMenuLink(item, extraClass) {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      if (extraClass) link.className = extraClass;
      if (item.href === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
      return link;
    }

    // 1. Accueil, Défi du jour et règles du jeu en cours.
    const topList = document.createElement('ul');
    topList.className = 'menu-main';
    [
      { href: 'index.html', label: '🏠 Accueil' },
      { href: 'index-daily.html', label: '📅 Défi du jour' }
    ].forEach(item => {
      const li = document.createElement('li');
      li.appendChild(makeMenuLink(item));
      topList.appendChild(li);
    });
    const currentGameId = getCurrentGameId();
    if (currentGameId && TUTORIALS[currentGameId]) {
      const rulesItem = document.createElement('li');
      const rulesButton = document.createElement('button');
      rulesButton.type = 'button';
      rulesButton.id = 'rules-button';
      rulesButton.className = 'menu-link-button no-bounce';
      rulesButton.textContent = '❔ Règles du jeu';
      rulesButton.addEventListener('click', () => {
        setMenu(false);
        showTutorial(currentGameId);
      });
      rulesItem.appendChild(rulesButton);
      topList.appendChild(rulesItem);
    }
    sideMenu.appendChild(topList);

    // 2. Les jeux, en grille de deux colonnes.
    const gamesSection = document.createElement('section');
    gamesSection.className = 'menu-section';
    const gamesTitle = document.createElement('h2');
    gamesTitle.className = 'menu-title';
    gamesTitle.textContent = 'Jeux';
    const gamesGrid = document.createElement('div');
    gamesGrid.className = 'menu-games';
    GAMES.forEach(game => {
      gamesGrid.appendChild(makeMenuLink({ href: game.href, label: game.title }));
    });
    gamesSection.appendChild(gamesTitle);
    gamesSection.appendChild(gamesGrid);
    sideMenu.appendChild(gamesSection);

    // 3. Mon espace.
    const spaceSection = document.createElement('section');
    spaceSection.className = 'menu-section';
    const spaceTitle = document.createElement('h2');
    spaceTitle.className = 'menu-title';
    spaceTitle.textContent = 'Mon espace';
    const spaceList = document.createElement('ul');
    spaceList.className = 'menu-main menu-compact';
    [
      { href: 'index-records.html', label: '🏆 Mes records' },
      { href: 'index-achievements.html', label: '🏅 Succès' }
    ].forEach(item => {
      const li = document.createElement('li');
      li.appendChild(makeMenuLink(item));
      spaceList.appendChild(li);
    });
    spaceSection.appendChild(spaceTitle);
    spaceSection.appendChild(spaceList);
    sideMenu.appendChild(spaceSection);

    // 4. Joueur actif.
    const profileItem = document.createElement('section');
    profileItem.className = 'menu-profile';

    const profileLabel = document.createElement('label');
    profileLabel.htmlFor = 'profile-select';
    profileLabel.textContent = 'Joueur';

    const profileRow = document.createElement('div');
    profileRow.className = 'menu-profile-row';

    const profileSelect = document.createElement('select');
    profileSelect.id = 'profile-select';
    profileSelect.className = 'menu-select no-bounce';
    const profiles = getProfiles();
    const currentProfileId = getCurrentProfileId();
    profiles.forEach(profile => {
      const option = document.createElement('option');
      option.value = profile.id;
      option.textContent = profile.name;
      if (profile.id === currentProfileId) option.selected = true;
      profileSelect.appendChild(option);
    });
    profileSelect.addEventListener('change', () => switchProfile(profileSelect.value));

    const addProfileButton = document.createElement('button');
    addProfileButton.type = 'button';
    addProfileButton.id = 'new-profile-toggle';
    addProfileButton.className = 'menu-small-button no-bounce';
    addProfileButton.textContent = '＋ Nouveau';
    addProfileButton.setAttribute('aria-label', 'Nouveau joueur');
    addProfileButton.title = 'Ajouter un joueur';

    const profileForm = document.createElement('div');
    profileForm.id = 'new-profile-form';
    profileForm.className = 'new-profile-form hidden';
    const profileInput = document.createElement('input');
    profileInput.type = 'text';
    profileInput.id = 'new-profile-name';
    profileInput.maxLength = 20;
    profileInput.placeholder = 'Prénom ou pseudo';
    profileInput.setAttribute('aria-label', 'Nom du nouveau joueur');
    const profileCreate = document.createElement('button');
    profileCreate.type = 'button';
    profileCreate.id = 'create-profile-button';
    profileCreate.className = 'menu-action no-bounce';
    profileCreate.textContent = 'Créer';
    profileCreate.addEventListener('click', () => {
      const name = profileInput.value.trim();
      if (!name) {
        showToast('Écris un nom pour le nouveau joueur.');
        profileInput.focus();
        return;
      }
      if (profiles.some(profile => profile.name.toLowerCase() === name.toLowerCase())) {
        showToast('Ce nom de joueur existe déjà.');
        profileInput.focus();
        return;
      }
      if (!createProfile(name)) {
        showToast('Impossible de créer ce joueur (8 joueurs maximum).');
      }
    });
    const profileCancel = document.createElement('button');
    profileCancel.type = 'button';
    profileCancel.className = 'menu-action no-bounce';
    profileCancel.textContent = 'Annuler';
    profileCancel.addEventListener('click', () => {
      profileForm.classList.add('hidden');
      addProfileButton.classList.remove('hidden');
    });
    addProfileButton.addEventListener('click', () => {
      addProfileButton.classList.add('hidden');
      profileForm.classList.remove('hidden');
      profileInput.value = '';
      profileInput.focus();
    });
    profileInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        profileCreate.click();
      }
    });
    profileForm.appendChild(profileInput);
    profileForm.appendChild(profileCreate);
    profileForm.appendChild(profileCancel);

    profileRow.appendChild(profileSelect);
    profileRow.appendChild(addProfileButton);
    profileItem.appendChild(profileLabel);
    profileItem.appendChild(profileRow);
    profileItem.appendChild(profileForm);
    sideMenu.appendChild(profileItem);

    // 5. Réglages (repliés par défaut pour garder le menu simple).
    const settings = document.createElement('details');
    settings.className = 'menu-settings';
    const settingsSummary = document.createElement('summary');
    settingsSummary.textContent = '⚙️ Réglages';
    settings.appendChild(settingsSummary);

    const actionsItem = document.createElement('div');
    actionsItem.className = 'menu-actions';

    function makeToggleButton(id, labelText, onClick) {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = id;
      button.className = 'menu-action menu-toggle-row no-bounce';
      const label = document.createElement('span');
      label.className = 'menu-action-label';
      label.textContent = labelText;
      const state = document.createElement('span');
      state.className = 'menu-action-state';
      button.appendChild(label);
      button.appendChild(state);
      button.addEventListener('click', onClick);
      return button;
    }

    const soundButton = makeToggleButton('sound-toggle', '🔊 Sons', () => sound.setEnabled(!sound.getEnabled()));
    const themeButton = makeToggleButton('theme-toggle', '🌙 Mode sombre', toggleTheme);
    const contrastButton = makeToggleButton('contrast-toggle', '🔳 Contraste élevé', () => setContrast(!getContrast()));
    const largeTextButton = makeToggleButton('textsize-toggle', '🔠 Grand texte', () => setLargeText(!getLargeText()));
    const fullscreenButton = makeToggleButton('fullscreen-toggle', '⛶ Plein écran', toggleFullscreen);

    actionsItem.appendChild(soundButton);
    actionsItem.appendChild(themeButton);
    actionsItem.appendChild(contrastButton);
    actionsItem.appendChild(largeTextButton);
    if (document.documentElement.requestFullscreen) {
      actionsItem.appendChild(fullscreenButton);
    }
    settings.appendChild(actionsItem);
    sideMenu.appendChild(settings);

    // 6. Contact.
    const contactLink = makeMenuLink({ href: 'mailto:guillaume.becker2013@gmail.com?subject=Guillaume%20Becker%20Games', label: '✉️ Signaler un problème' }, 'menu-contact');
    sideMenu.appendChild(contactLink);

    updateMenuControls();
  }

  function updateMenuControls() {
    function setRowState(button, labelText, stateText, pressed) {
      if (!button) return;
      const label = button.querySelector('.menu-action-label');
      const state = button.querySelector('.menu-action-state');
      if (label) label.textContent = labelText;
      if (state) state.textContent = stateText;
      if (!state) button.textContent = labelText + ' : ' + stateText;
      if (typeof pressed === 'boolean') button.setAttribute('aria-pressed', String(pressed));
    }

    const soundOn = sound.getEnabled();
    setRowState(document.getElementById('sound-toggle'), soundOn ? '🔊 Sons' : '🔇 Sons', soundOn ? 'Activés' : 'Coupés', soundOn);

    const isDark = getTheme() === 'dark';
    setRowState(document.getElementById('theme-toggle'), '🌙 Mode sombre', isDark ? 'Oui' : 'Non', isDark);

    const highContrast = getContrast();
    setRowState(document.getElementById('contrast-toggle'), '🔳 Contraste élevé', highContrast ? 'Oui' : 'Non', highContrast);

    const largeText = getLargeText();
    setRowState(document.getElementById('textsize-toggle'), '🔠 Grand texte', largeText ? 'Oui' : 'Non', largeText);

    const fullscreenButton = document.getElementById('fullscreen-toggle');
    if (fullscreenButton) {
      const isFull = !!document.fullscreenElement;
      setRowState(fullscreenButton, '⛶ Plein écran', isFull ? 'Quitter' : 'Ouvrir');
      fullscreenButton.setAttribute('aria-pressed', String(isFull));
    }
  }

  function setMenu(open) {
    if (!sideMenu || !menuToggle) return;
    sideMenu.classList.toggle('open', open);
    if (menuBackdrop) menuBackdrop.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    if (open) requestPause();
  }

  function initMenu() {
    menuToggle = document.getElementById('menu-toggle');
    sideMenu = document.getElementById('side-menu');
    if (!menuToggle || !sideMenu) return;

    buildMenu();

    menuBackdrop = document.createElement('div');
    menuBackdrop.className = 'menu-backdrop';
    document.body.appendChild(menuBackdrop);

    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.addEventListener('click', () => {
      setMenu(!sideMenu.classList.contains('open'));
    });
    menuBackdrop.addEventListener('click', () => setMenu(false));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sideMenu.classList.contains('open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('fullscreenchange', updateMenuControls);
  }

  // === ANIMATION DES BOUTONS ===
  function initButtonAnimation() {
    const allButtons = document.querySelectorAll('button');
    allButtons.forEach(button => {
      if (button.classList.contains('no-bounce')) return;
      button.addEventListener('click', () => {
        button.classList.remove('clicked'); // reset si déjà cliqué
        void button.offsetWidth; // force le reflow pour relancer l'animation
        button.classList.add('clicked');
      });
    });
  }

  // === BOUTON D'INSTALLATION DE L'APPLICATION ===
  let deferredInstallPrompt = null;

  function hideInstallButton() {
    const button = document.getElementById('install-app-button');
    if (button) button.classList.add('hidden');
  }

  function initInstallButton() {
    const button = document.getElementById('install-app-button');
    if (!button) return;
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      button.classList.add('hidden');
      return;
    }
    button.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      promptEvent.prompt();
      try {
        await promptEvent.userChoice;
      } catch (error) {
        // L'utilisateur a fermé la fenêtre d'installation.
      }
      hideInstallButton();
    });
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const button = document.getElementById('install-app-button');
    if (button) button.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallButton();
    showToast('Application installée !');
  });

  // === SERVICE WORKER (jeu hors ligne et mises à jour) ===
  function showUpdateBanner(registration) {
    if (document.getElementById('site-update-banner')) return;
    const banner = document.createElement('div');
    banner.id = 'site-update-banner';
    banner.className = 'update-banner';
    banner.setAttribute('role', 'status');

    const text = document.createElement('span');
    text.textContent = '🔄 Une nouvelle version est prête.';

    const reloadButton = document.createElement('button');
    reloadButton.type = 'button';
    reloadButton.id = 'update-reload-button';
    reloadButton.className = 'no-bounce';
    reloadButton.textContent = 'Recharger';
    reloadButton.addEventListener('click', () => {
      let reloaded = false;
      const reload = () => {
        if (reloaded) return;
        reloaded = true;
        window.location.reload();
      };
      if (navigator.serviceWorker) {
        navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
      }
      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        setTimeout(reload, 1500);
      } else {
        reload();
      }
    });

    banner.appendChild(text);
    banner.appendChild(reloadButton);
    document.body.appendChild(banner);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          showUpdateBanner(registration);
        }
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(registration);
            }
          });
        });
      }).catch(() => {});
    });
  }

  function init() {
    ensureAccessibilityStyles();
    applyAccessibilityPrefs();
    document.documentElement.dataset.theme = getTheme();
    initMenu();
    initButtonAnimation();
    initInstallButton();
    initPlaytimeTracker();
    registerServiceWorker();
    initTutorial();
  }

  // Pause automatique quand l'onglet passe en arrière-plan.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) requestPause();
  });

  // === API PUBLIQUE ===
  window.Site = {
    GAMES: GAMES,
    ACHIEVEMENTS: ACHIEVEMENTS,
    getRecord: getRecord,
    saveScore: saveScore,
    recordPlay: recordPlay,
    recordWin: recordWin,
    unlockAchievement: unlockAchievement,
    hasAchievement: hasAchievement,
    getUnlockedAchievements: getUnlockedAchievements,
    getGameStats: getGameStats,
    getHistory: getHistory,
    getPlaytime: getPlaytime,
    getProfiles: getProfiles,
    getCurrentProfile: getCurrentProfile,
    createProfile: createProfile,
    switchProfile: switchProfile,
    resetAll: resetAll,
    DAILY_GAMES: DAILY_GAMES,
    todayKey: todayKey,
    shiftDateKey: shiftDateKey,
    formatDateKey: formatDateKey,
    getDailyResult: getDailyResult,
    saveDailyResult: saveDailyResult,
    getDailyStreak: getDailyStreak,
    isDailyDayWon: isDailyDayWon,
    isDailyDayPlayed: isDailyDayPlayed,
    getDailyGameInfo: getDailyGameInfo,
    setupDailyBanner: setupDailyBanner,
    createRandom: createRandom,
    getSave: getSave,
    saveGame: saveGame,
    clearSave: clearSave,
    formatDuration: formatDuration,
    showToast: showToast,
    shareScore: shareScore,
    buildShareImage: buildShareImage,
    showTutorial: showTutorial,
    celebrate: celebrate,
    sound: sound,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    getContrast: getContrast,
    setContrast: setContrast,
    getLargeText: getLargeText,
    setLargeText: setLargeText
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
