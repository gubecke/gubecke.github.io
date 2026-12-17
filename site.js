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
    { id: 'pong', href: 'index-pong.html', title: 'Pong', categories: ['arcade', 'deux-joueurs'] }
  ];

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
    { id: 'explorer', title: 'Explorateur', description: 'Jouer à au moins 5 jeux différents.' }
  ];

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
    const record = readStorage('gbg:record:' + gameId, null);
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
    writeStorage('gbg:record:' + gameId, record);
  }

  // Enregistre un score. lowerIsBetter = true pour les jeux où le plus petit score gagne (Memory, Démineur).
  function saveScore(gameId, value, lowerIsBetter) {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return { best: getRecord(gameId).best, isBest: false };
    }
    const record = getRecord(gameId);
    let isBest = false;
    if (record.best === null || (lowerIsBetter ? value < record.best : value > record.best)) {
      record.best = value;
      isBest = true;
      writeRecord(gameId, record);
    }
    return { best: record.best, isBest: isBest };
  }

  function checkExplorerAchievement() {
    const played = GAMES.filter(game => getRecord(game.id).plays > 0).length;
    if (played >= 5) {
      unlockAchievement('explorer');
    }
  }

  function recordPlay(gameId) {
    const record = getRecord(gameId);
    record.plays += 1;
    writeRecord(gameId, record);
    checkExplorerAchievement();
    return record;
  }

  function recordWin(gameId) {
    const record = getRecord(gameId);
    record.plays += 1;
    record.wins += 1;
    writeRecord(gameId, record);
    checkExplorerAchievement();
    // Petite pluie de confettis pour fêter la victoire (pas à chaque manche de RPS).
    if (gameId !== 'rock-paper-scissors') celebrate();
    return record;
  }

  // === SUCCÈS ===
  function getUnlockedAchievements() {
    const unlocked = readStorage('gbg:achievements', []);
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
    writeStorage('gbg:achievements', unlocked);
    showToast('🏆 Succès débloqué : ' + definition.title);
    return true;
  }

  // Efface records et succès (garde les préférences sons et thème).
  function resetAll() {
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.indexOf('gbg:record:') === 0 || key === 'gbg:achievements')) {
          keys.push(key);
        }
      }
      keys.forEach(key => localStorage.removeItem(key));
    } catch (error) {
      // Rien à effacer si le stockage est bloqué.
    }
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

  function shareScore(title, text) {
    const url = window.location.origin + window.location.pathname;
    const fullText = text + ' — ' + url;

    if (navigator.share) {
      navigator.share({ title: title, text: text, url: url }).catch((error) => {
        if (error && error.name === 'AbortError') return;
        copyShareText(fullText);
      });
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
    const items = [{ href: 'index.html', label: 'Accueil' }]
      .concat(GAMES.map(game => ({ href: game.href, label: game.title })))
      .concat([
        { href: 'index-records.html', label: 'Mes records' },
        { href: 'index-achievements.html', label: 'Succès' }
      ]);

    sideMenu.innerHTML = '';

    const list = document.createElement('ul');
    items.forEach(item => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      if (item.href === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
      li.appendChild(link);
      list.appendChild(li);
    });

    const actionsItem = document.createElement('li');
    actionsItem.className = 'menu-actions';

    const soundButton = document.createElement('button');
    soundButton.type = 'button';
    soundButton.id = 'sound-toggle';
    soundButton.className = 'menu-action no-bounce';
    soundButton.addEventListener('click', () => sound.setEnabled(!sound.getEnabled()));

    const themeButton = document.createElement('button');
    themeButton.type = 'button';
    themeButton.id = 'theme-toggle';
    themeButton.className = 'menu-action no-bounce';
    themeButton.addEventListener('click', toggleTheme);

    const fullscreenButton = document.createElement('button');
    fullscreenButton.type = 'button';
    fullscreenButton.id = 'fullscreen-toggle';
    fullscreenButton.className = 'menu-action no-bounce';
    fullscreenButton.addEventListener('click', toggleFullscreen);

    actionsItem.appendChild(soundButton);
    actionsItem.appendChild(themeButton);
    if (document.documentElement.requestFullscreen) {
      actionsItem.appendChild(fullscreenButton);
    }
    list.appendChild(actionsItem);
    sideMenu.appendChild(list);
    updateMenuControls();
  }

  function updateMenuControls() {
    const soundButton = document.getElementById('sound-toggle');
    if (soundButton) {
      soundButton.textContent = sound.getEnabled() ? '🔊 Sons : activés' : '🔇 Sons : coupés';
      soundButton.setAttribute('aria-pressed', String(sound.getEnabled()));
    }
    const themeButton = document.getElementById('theme-toggle');
    if (themeButton) {
      const isDark = getTheme() === 'dark';
      themeButton.textContent = isDark ? '☀️ Mode clair' : '🌙 Mode sombre';
      themeButton.setAttribute('aria-pressed', String(isDark));
    }
    const fullscreenButton = document.getElementById('fullscreen-toggle');
    if (fullscreenButton) {
      fullscreenButton.textContent = document.fullscreenElement ? '✕ Quitter le plein écran' : '⛶ Plein écran';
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

  // === SERVICE WORKER (jeu hors ligne) ===
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  function init() {
    document.documentElement.dataset.theme = getTheme();
    initMenu();
    initButtonAnimation();
    registerServiceWorker();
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
    resetAll: resetAll,
    showToast: showToast,
    shareScore: shareScore,
    celebrate: celebrate,
    sound: sound,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
