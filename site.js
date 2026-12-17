// === CODE COMMUN À TOUTES LES PAGES ===
(function () {
  function initMenu() {
    const menuToggle = document.getElementById('menu-toggle');
    const sideMenu = document.getElementById('side-menu');
    if (!menuToggle || !sideMenu) return;

    // Met en évidence le lien de la page en cours.
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    sideMenu.querySelectorAll('a').forEach(link => {
      if (link.getAttribute('href') === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });

    // Fond sombre derrière le menu ouvert.
    const backdrop = document.createElement('div');
    backdrop.className = 'menu-backdrop';
    document.body.appendChild(backdrop);

    function setMenu(open) {
      sideMenu.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    }

    menuToggle.setAttribute('aria-expanded', 'false');

    menuToggle.addEventListener('click', () => {
      setMenu(!sideMenu.classList.contains('open'));
    });

    backdrop.addEventListener('click', () => setMenu(false));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sideMenu.classList.contains('open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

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

  function init() {
    initMenu();
    initButtonAnimation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
